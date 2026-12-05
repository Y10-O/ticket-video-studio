// One-time local migration. No credential is accepted on the command line.
const fs = require('node:fs')
const path = require('node:path')
const { spawnSync } = require('node:child_process')
const { MongoClient } = require('mongodb')
const yaml = require('yaml')

async function main() {
  const [oldRoot, configPath, explicitOwner] = process.argv.slice(2)
  if (!oldRoot || !configPath) throw Error('Usage: node scripts/migrate-live-presenter.cjs OLD_STUDIO SERVER_CONFIG [ownerId]')
  const target = path.resolve(__dirname, '../../virtual-host')
  const read = file => JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''))
  const chat = read(path.join(oldRoot, 'runtime/chat-api.json'))
  const voice = read(path.join(oldRoot, 'resources/voice.json'))
  const origin = new URL(chat.base_url)
  const localHttp = origin.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname)
  if ((!localHttp && origin.protocol !== 'https:') || origin.username || origin.password || origin.search || origin.hash ||
      !chat.model || !/^[!-~]{1,4096}$/.test(chat.api_key || '')) throw Error('Invalid legacy provider')
  const defaultVoice = { windows: 'windows', kokoro: 'kokoro:' + (voice.speaker_id ?? 3), 'edge-tts': voice.voice || 'zh-CN-XiaoyiNeural' }[voice.engine]
  if (!defaultVoice) throw Error('Invalid legacy voice')
  const mongo = yaml.parse(fs.readFileSync(configPath, 'utf8')).mongodb
  const uri = new URL(mongo.uri)
  // The local launcher publishes the compose MongoDB port on loopback.
  if (['mongodb', 'mongo'].includes(uri.hostname)) uri.hostname = '127.0.0.1'
  const client = new MongoClient(uri.href, { serverSelectionTimeoutMS: 5000 })
  try {
    await client.connect()
    const db = client.db(mongo.dbName)
    const accounts = db.collection('account')
    const owners = await accounts.distinct('userId', { type: 'douyin' })
    const owner = explicitOwner || (owners.length === 1 && owners[0])
    if (!owner || !owners.includes(owner)) throw Error('Select the owner of the Douyin accounts')
    const py = path.join(target, '.venv/Scripts/python.exe')
    const sealed = spawnSync(py, ['-B', '-m', 'studio.windows_secret'], { cwd: target, windowsHide: true, encoding: 'utf8',
      input: JSON.stringify({ apiKey: chat.api_key, scope: owner + '|' + origin.origin }), stdio: ['pipe', 'pipe', 'ignore'] })
    if (sealed.status !== 0 || !/^[A-Za-z0-9+/]+=*$/.test(sealed.stdout)) throw Error('Windows credential storage unavailable')
    const oldRooms = path.join(path.resolve(oldRoot), 'runtime/live')
    const newRooms = path.join(target, 'runtime/live')
    fs.mkdirSync(newRooms, { recursive: true })
    // A worker already on air still observes its original heartbeat and stop files.
    for (const room of await db.collection('liveSession').find({ active: true, machine: require('node:os').hostname() }).toArray()) {
      if (!/^[a-f\d-]{36}$/i.test(room._id)) throw Error('Invalid session ID')
      const src = path.join(oldRooms, room._id), dst = path.join(newRooms, room._id)
      if (!fs.existsSync(dst) && fs.existsSync(path.join(src, 'setup.json')))
        fs.symlinkSync(src, dst, 'junction')
    }
    const portFile = path.join(oldRooms, 'oba.json')
    const ports = fs.existsSync(portFile) ? read(portFile) : {}
    const owned = await accounts.find({ type: 'douyin', userId: owner }).project({ _id: 1, nickname: 1 }).toArray()
    await client.withSession(s => s.withTransaction(async () => {
      await db.collection('livePresenter').updateOne({ _id: owner }, { $setOnInsert: {
        endpoint: chat.base_url, model: chat.model, defaultVoice,
        protectedKey: sealed.stdout, version: 1,
      } }, { upsert: true, session: s })
      for (const account of owned) {
        const port = ports[account._id]
        if (port === undefined) continue
        if (!Number.isInteger(port) || port < 1 || port > 65535 || Object.values(ports).filter(n => n === port).length !== 1)
          throw Error('Invalid legacy comment-source binding')
        const profiles = db.collection('liveProfile'), filter = { userId: owner, accountId: account._id }
        await profiles.updateOne(filter, { $setOnInsert: { hostName: account.nickname, catalog: 'products' } }, { upsert: true, session: s })
        await profiles.updateOne({ ...filter, obaPort: { $exists: false } }, { $set: { obaPort: port } }, { session: s })
      }
    }))
    const obs = path.join(oldRooms, 'obs.json')
    if (fs.existsSync(obs) && !fs.existsSync(path.join(newRooms, 'obs.json'))) fs.copyFileSync(obs, path.join(newRooms, 'obs.json'), fs.constants.COPYFILE_EXCL)
    console.log('Presenter migration complete. Existing settings preserved; stored credential is Windows-protected.')
  }
  finally { await client.close() }
}
main().catch(() => { console.error('Presenter migration failed. Check the local database, owner, bindings and Windows identity.'); process.exitCode = 1 })
