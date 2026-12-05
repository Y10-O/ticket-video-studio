// Run from the backend workspace with a built API and web app:
// node scripts/verify-live-presenter.cjs -c SERVER_CONFIG (LIVE_VERIFY_WEB can select an isolated web build)
const fs = require('node:fs')
const path = require('node:path')
const http = require('node:http')
const { randomUUID, createHash } = require('node:crypto')
const assert = require('node:assert/strict')
const ts = require('typescript')
const yaml = require('yaml')
require('reflect-metadata')
const aliases = ts.readConfigFile('tsconfig.base.json', ts.sys.readFile).config.compilerOptions.paths
aliases['@yikart/channel-db'] = ['libs/channel-db/src/index.ts']
require('tsconfig-paths').register({
  baseUrl: process.cwd(),
  paths: Object.fromEntries(Object.entries(aliases).map(([key, paths]) =>
    [key, paths.map(p => 'dist/' + p.replace(/\.ts$/, '.js'))])),
})
const studio = path.resolve('../virtual-host')
const web = path.resolve(process.env.LIVE_VERIFY_WEB || '../aitoearn-web')
const config = process.argv[process.argv.indexOf('-c') + 1]
const { chromium } = require(path.join(studio, '.venv/Lib/site-packages/playwright/driver/package'))
const { WebSocketServer } = require('ws')
const { NestFactory } = require('@nestjs/core')
const { Module, VersioningType } = require('@nestjs/common')
const { createConnection } = require('mongoose')
const { map } = require('rxjs')
const { Account, AccountSchema, AccountRepository } = require('@yikart/mongodb')
const next = require('../../aitoearn-web/node_modules/next')
const channels = path.resolve('dist/apps/aitoearn-server/src/core/channels')
const { LiveRepository } = require(path.join(channels, 'live/live.repository'))
const { LiveExecutorService } = require(path.join(channels, 'live/live-executor.service'))
const { LiveController } = require(path.join(channels, 'live/live.controller'))
const { LiveService } = require(path.join(channels, 'live/live.service'))
const { AccountService } = require(path.join(channels, 'accounts/account.service'))
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
async function until(action, timeout = 60000) {
  const end = Date.now() + timeout
  while (Date.now() < end) {
    const value = await action()
    if (value) return value
    await sleep(100)
  }
  throw Error('Timed out waiting for the rehearsal')
}
const dbName = 'presenter_qa_' + randomUUID().replaceAll('-', '')
const users = [
  { label: 'A', voice: 'zh-CN-XiaoyiNeural', topic: '猫咪奶茶店' },
  { label: 'B', voice: 'zh-CN-XiaoxiaoNeural', topic: '月亮电影院' },
].map(u => ({ ...u, id: randomUUID() }))
let step = 'initialization'
async function main() {
  let db, production, app, site, server, browser, service, owner, operator
  const dirs = []
  try {
    const mongo = yaml.parse(fs.readFileSync(config, 'utf8')).mongodb
    const uri = new URL(mongo.uri)
    uri.hostname = '127.0.0.1'
    production = await createConnection(uri.href, { dbName: mongo.dbName, serverSelectionTimeoutMS: 5000 }).asPromise()
    const candidates = await production.collection('livePresenter')
      .find(process.env.LIVE_VERIFY_OWNER ? { _id: process.env.LIVE_VERIFY_OWNER } : {}).limit(2).toArray()
    assert.equal(candidates.length, 1, 'Select a presenter with LIVE_VERIFY_OWNER')
    const imported = candidates[0]
    assert.ok(imported?.protectedKey)
    owner = imported._id
    await production.close()
    db = await createConnection(uri.href, { dbName, serverSelectionTimeoutMS: 5000 }).asPromise()
    const accounts = db.model(Account.name, AccountSchema)
    await accounts.collection.insertMany(users.map(u => ({ _id: u.id, uid: u.id, userId: owner, nickname: '排练号' + u.label, type: 'douyin' })))
    const repo = new LiveRepository(db)
    operator = new LiveExecutorService()
    assert.ok(operator.available)
    service = new LiveService(repo, new AccountService(new AccountRepository(accounts)), operator)
    class FixtureModule {}
    Module({ controllers: [LiveController], providers: [
      { provide: LiveService, useValue: service }, { provide: LiveRepository, useValue: repo },
    ] })(FixtureModule)
    app = await NestFactory.create(FixtureModule, { logger: false })
    app.setGlobalPrefix('api')
    app.enableVersioning({ type: VersioningType.URI })
    const token = randomUUID()
    app.use((req, res, next) => {
      if (req.headers.authorization !== 'Bearer ' + token) return res.sendStatus(401)
      req.user = { id: owner }
      next()
    })
    app.useGlobalPipes({ transform: (v, { metatype }) => metatype?.isZodDto ? metatype.create(v) : v })
    app.useGlobalInterceptors({ intercept: (_, handler) => handler.handle().pipe(map(data => ({ code: 0, data }))) })
    await app.listen(0, '127.0.0.1')
    const api = await app.getUrl()
    step = 'prepare AiToEarn web application'
    site = next({ dev: false, dir: web, hostname: '127.0.0.1' })
    await site.prepare()
    const handle = site.getRequestHandler()
    server = http.createServer((req, res) => {
      if (req.url.startsWith('/api/v2/channels/live')) {
        const proxy = http.request(api + req.url, { method: req.method, headers: req.headers }, response => {
          res.writeHead(response.statusCode, response.headers)
          response.pipe(res)
        })
        proxy.on('error', () => { res.writeHead(502); res.end() })
        req.pipe(proxy)
      }
      else if (req.url.startsWith('/api/')) {
        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ code: 0, data: {} }))
      }
      else handle(req, res)
    })
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
    const origin = 'http://127.0.0.1:' + server.address().port
    for (const u of users) {
      u.source = new WebSocketServer({ host: '127.0.0.1', port: 0 })
      await new Promise((ok, fail) => { u.source.once('listening', ok); u.source.once('error', fail) })
      u.port = u.source.address().port
    }
    browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--autoplay-policy=no-user-gesture-required'] })
    const context = await browser.newContext({ locale: 'zh-CN' })
    await context.addInitScript(({ origin, token, owner }) => {
      if (location.origin === origin) localStorage.setItem('User', JSON.stringify({ version: 0, state: { token, lang: 'zh-CN', userInfo: { id: owner, name: '排练' } } }))
    }, { origin, token, owner })
    const page = await context.newPage()
    await page.goto(origin + '/zh-CN/accounts/live', { waitUntil: 'domcontentloaded', timeout: 240000 })
    const form = page.locator('details').filter({ has: page.getByText('主播设置', { exact: true }) })
    const card = u => page.locator('article').filter({ has: page.getByRole('heading', { name: '排练号' + u.label }) })
    step = 'write-only settings form'
    await form.locator('summary').click()
    const pass = form.getByLabel('API Key')
    assert.equal(await pass.getAttribute('type'), 'password')
    const canary = randomUUID()
    await form.getByLabel(/模型接口地址/).fill(imported.endpoint)
    await form.getByLabel('模型名称').fill(imported.model)
    await pass.fill(canary)
    await form.getByRole('button', { name: '保存配置' }).click()
    await form.getByText('已保存', { exact: true }).waitFor()
    assert.equal(await pass.inputValue(), '')
    const readback = await fetch(api + '/api/v2/channels/live/presenter', { headers: { authorization: 'Bearer ' + token } }).then(r => r.json())
    assert.equal(readback.data.configured, true)
    assert.deepEqual(Object.keys(readback.data).sort(), ['configured', 'defaultVoice', 'endpoint', 'model', 'version'])
    const saved = await db.collection('livePresenter').findOne({ _id: owner })
    assert.ok(!JSON.stringify(saved).includes(canary))
    // Only the scratch database is changed. Use the migrated ciphertext for real model requests.
    await db.collection('livePresenter').replaceOne({ _id: owner }, { ...imported, version: saved.version + 1 })
    await page.reload({ waitUntil: 'domcontentloaded' })
    await form.locator('summary').click()
    assert.equal(await pass.inputValue(), '')
    await form.getByRole('button', { name: '保存配置' }).click()
    await form.getByText('已保存', { exact: true }).waitFor()
    assert.ok((await db.collection('livePresenter').findOne({ _id: owner })).protectedKey === imported.protectedKey)
    console.log('PASS saved settings mask the credential; empty input retained the migrated encrypted key')
    for (const u of users) {
      step = 'save account ' + u.label
      const c = card(u)
      await c.locator('select').selectOption('workroom')
      await c.getByLabel('主播名称').fill('晓伊' + u.label)
      await c.getByLabel('本账号音色').fill(u.voice)
      await c.getByLabel('本账号弹幕源（OBA 端口）').fill(String(u.port))
      await c.getByRole('button', { name: '保存配置' }).click()
      await c.getByText('已保存', { exact: true }).waitFor()
    }
    for (const round of [1, 2]) {
      step = 'account-card rehearsal ' + round
      await page.reload({ waitUntil: 'domcontentloaded' })
      for (const u of users) {
        const c = card(u)
        step = 'read saved profile and start ' + u.label + round
        assert.equal(await c.getByLabel('本账号音色').inputValue(), u.voice)
        assert.equal(await c.getByLabel('本账号弹幕源（OBA 端口）').inputValue(), String(u.port))
        assert.ok(await c.getByRole('button', { name: '开始推流' }).isDisabled())
        await c.getByRole('button', { name: '预热直播' }).click()
      }
      for (const u of users) {
        step = 'open stage ' + u.label + round
        const href = await card(u).getByRole('link', { name: '带声音的舞台', exact: true }).getAttribute('href', { timeout: 90000 })
        u.output = await context.newPage()
        await u.output.goto(href, { waitUntil: 'domcontentloaded' })
        await u.output.waitForFunction(() => document.documentElement.dataset.avatar === 'ready')
        u.state = () => u.output.evaluate(async () => (await fetch('/api/state')).json())
        u.room = await db.collection('liveSession').findOne({ active: true, accountId: u.id })
        assert.ok(u.room.mode === 'rehearsal')
        const folder = path.join(studio, 'runtime/live', u.room._id)
        dirs.push({ folder, account: u.id })
        const setup = JSON.parse(fs.readFileSync(path.join(folder, 'setup.json'), 'utf8'))
        assert.ok(setup.voice === u.voice && setup.obaPort === u.port && !setup.protectedKey && !setup.apiKey && !setup.api_key)
      }
      step = 'connect both OBA sources, round ' + round
      await until(() => users.every(u => u.source.clients.size === 1))
      for (const u of users) {
        u.question = round === 1 ? '给' + u.topic + '想句有趣的开场白吧！' : '如果' + u.topic + '办生日会，你会送什么礼物？'
        for (const socket of u.source.clients) socket.send(JSON.stringify({ msg_type: 'comment', msg_id: 'repeat-id', nick_name: '观众' + u.label, content: u.question }))
      }
      step = 'synthesize, play and resume drawing, round ' + round
      await Promise.all(users.map(async u => {
        const other = users.find(v => v !== u)
        const clip = await until(async () => {
          const s = await u.state()
          if (s.error || s.generation_note) throw Error('The configured model or voice failed')
          assert.ok(s.events.every(e => !e.text.includes(other.question)))
          return s.playing?.question === u.question && s.playing.start && !s.workroom.drawing && s.playing
        })
        await u.output.waitForFunction(({ start, text }) => stageAudio.currentTime > 0 && !stageAudio.paused && stageAudio.src.endsWith('start=' + start) && document.querySelector('#subtitle').textContent === text, { start: clip.start, text: clip.text })
        const cross = await other.output.evaluate(async start => (await fetch('/audio?start=' + start)).status, clip.start)
        assert.equal(cross, 404)
        const params = JSON.parse(fs.readFileSync(path.join(studio, 'resources/voice.json'), 'utf8').replace(/^\uFEFF/, ''))
        const cacheKey = createHash('sha256').update(['edge-tts-wav-v1', u.voice, params.rate || '+0%', params.volume || '+0%', clip.text].join(':')).digest('hex')
        const audio = path.join(studio, 'runtime/live', u.room._id, 'speech/generated', cacheKey + '.wav')
        assert.equal(fs.readFileSync(audio).subarray(0, 4).toString(), 'RIFF')
        await until(async () => { const s = await u.state(); return s.workroom.drawing && !s.playing })
        console.log(JSON.stringify({ round, account: u.label, voice: u.voice, source: u.port, reply: clip.text, seconds: +clip.duration.toFixed(2), otherRoomAudio: cross, resumedDrawing: true }))
      }))
      for (const u of users) {
        await card(u).getByRole('button', { name: '停止本场' }).click()
        await card(u).getByRole('button', { name: '预热直播' }).waitFor()
        await u.output.close()
      }
    }
    assert.equal(await db.collection('liveSession').countDocuments({ phase: 'ended' }), 4)
    console.log('PASS four rehearsals stopped; both accounts retained voice and OBA binding after reload and restart')
  }
  finally {
    if (browser) await browser.close()
    if (service && db) {
      const sessions = db.collection('liveSession')
      for (const s of await sessions.find({ active: true }).toArray()) await service.stop(owner, s.accountId, s._id)
      await until(async () => await sessions.countDocuments({ active: true }) === 0, 65000)
    }
    for (const u of users) if (u.source) { for (const socket of u.source.clients) socket.terminate(); await new Promise(done => u.source.close(done)) }
    if (server) { server.closeAllConnections(); await new Promise(done => server.close(done)) }
    if (site) await site.close()
    if (app) await app.close()
    if (db) { if (db.name === dbName) await db.dropDatabase(); await db.close() }
    if (production) await production.close()
    const root = fs.realpathSync(path.join(studio, 'runtime/live'))
    for (const { folder, account } of dirs) {
      assert.equal(path.dirname(fs.realpathSync(folder)), root)
      const setup = JSON.parse(fs.readFileSync(path.join(folder, 'setup.json'), 'utf8'))
      assert.ok(setup.session === path.basename(folder) && setup.mode === 'rehearsal' && setup.account === account)
      fs.rmSync(folder, { recursive: true, maxRetries: 15, retryDelay: 120 })
    }
  }
}
main().then(() => process.exit(0), e => {
  // Browser exceptions can include signed URLs. Only emit a diagnostic category.
  console.error('FAIL', step, e.name)
  process.exit(1)
})
