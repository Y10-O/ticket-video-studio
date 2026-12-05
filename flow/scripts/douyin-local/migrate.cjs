'use strict'

const fs = require('node:fs')
const path = require('node:path')
const { createRequire } = require('node:module')
const { randomBytes, randomUUID, createHash } = require('node:crypto')
const { DatabaseSync } = require('node:sqlite')
const { exportLegacy } = require('./rollback.cjs')
const net = require('node:net')
const backend = process.env.AITO_LOCAL_BACKEND || path.resolve(__dirname, '../../project/aitoearn-backend')
const dep = createRequire(path.join(backend, 'package.json'))
const { MongoClient, ObjectId } = dep('mongodb')
const { parse } = dep('yaml')
const core = path.join(backend, 'apps/aitoearn-server/src/core/local-channel')
const { LocalStore, active, channels, bindingFields, date, requireState } = require(
  path.join(core, 'store.cjs'),
)

function snapshot(file) {
  const db = new DatabaseSync(file, { readOnly: true })
  try {
    db.exec('BEGIN')
    requireState(
      db.prepare('PRAGMA integrity_check').get().integrity_check === 'ok' &&
        !db.prepare('PRAGMA foreign_key_check').get(),
    )
    const data = {}
    for (const name of ['accounts', 'jobs', 'job_products', 'douyin_receipts'])
      data[name] = db.prepare('SELECT * FROM ' + name + ' ORDER BY rowid').all()
    requireState(
      data.jobs.every((j) => !active.includes(j.state)),
      409,
    )
    for (const a of data.accounts) {
      requireState(Object.hasOwn(channels, a.platform) && a.owner && a.id)
      if (a.session) requireState(typeof JSON.parse(a.session) === 'object')
    }
    data.digest = createHash('sha256').update(JSON.stringify(data)).digest('hex')
    return data
  } finally {
    db.close()
  }
}
async function owners(db, data) {
  for (const id of new Set(data.accounts.map((a) => a.owner))) {
    const filter = {
      _id: { $in: [id, ...(ObjectId.isValid(id) ? [new ObjectId(id)] : [])] },
      isDelete: { $ne: true },
    }
    requireState(await db.collection('user').findOne(filter, { projection: { _id: 1 } }), 409)
  }
}
async function importSnapshot(store, data) {
  const batch = 'sqlite-v1'
  const journal = store.db.collection('localChannelMigration')
  const applied = await journal.findOne({ _id: batch })
  if (applied) {
    requireState(applied.digest === data.digest)
    return
  }
  await store.transaction(async (opt) => {
    await journal.insertOne({ _id: batch, batch, digest: data.digest, createdAt: new Date() }, opt)
    const accounts = new Map()
    for (const a of data.accounts) {
      const item = { platform: a.platform, alias: a.alias, nativeId: null }
      if (!a.pending_profile) {
        requireState(!(await store.binding(a.owner, a.id, opt)))
        if (a.douyin_uid)
          requireState(
            !(await store.accounts.findOne({ type: channels[a.platform], uid: a.douyin_uid }, opt)),
          )
        const group = await store.group(a.owner, opt)
        item.nativeId = new ObjectId().toHexString()
        const created = date(
          data.jobs.find((j) => j.account === a.id)?.created || Math.floor(Date.now() / 1000),
        )
        await store.accounts.insertOne(
          {
            _id: item.nativeId,
            createdAt: created,
            ...bindingFields(
              a.id,
              a.owner,
              a.platform,
              a.alias,
              a.douyin_uid,
              group,
              !a.session || a.expired,
              created,
            ),
          },
          opt,
        )
        if (a.session) await store.saveSecret(a.owner, a.id, a.session, opt)
      }
      accounts.set(a.id, { ...item, owner: a.owner })
    }
    const products = new Map(data.job_products.map((p) => [p.job, p]))
    const receipts = new Map(data.douyin_receipts.map((r) => [r.job, r]))
    for (const j of data.jobs) {
      requireState(!(await store.job(j.id, opt)))
      const account = accounts.get(j.account)
      requireState(account && (j.kind === 'login' || account.nativeId))
      const product = products.get(j.id)
      const raw = receipts.get(j.id)
      const receipt = raw
        ? Object.fromEntries(Object.entries(raw).filter(([k, v]) => k !== 'job' && v != null))
        : null
      await store.insertJob(account.owner, { ...j, historical: true }, account, product, receipt, opt)
    }
    // Verify references and decryption inside the same transaction as the import.
    for (const a of data.accounts) {
      requireState(!!(await store.binding(a.owner, a.id, opt)) === !a.pending_profile)
      if (a.session) requireState((await store.secret(a.owner, a.id, opt)) === a.session)
    }
    for (const j of data.jobs) {
      const entry = await store.job(j.id, opt)
      requireState(entry?.row.localJob.state === j.state && entry.row.localJob.account === j.account)
      const receipt = receipts.get(j.id)
      if (receipt?.work_id)
        requireState(
          entry.row.dataId === receipt.work_id &&
            entry.row.localJob.receipt.platform_state === receipt.platform_state,
        )
    }
  })
}
function counts(data) {
  return {
    accounts: data.accounts.filter((a) => !a.pending_profile).length,
    sessions: data.accounts.filter((a) => a.session).length,
    logins: data.jobs.filter((j) => j.kind === 'login').length,
    posts: data.jobs.filter((j) => j.kind !== 'login').length,
    receipts: data.douyin_receipts.length,
    products: data.job_products.length,
  }
}
async function main() {
  const action = process.argv[2]
  requireState(['check', 'rehearse', 'apply', 'rollback'].includes(action), 400)
  const root = process.env.AITO_DOUYIN_DATA
  requireState(root)
  const pointer = path.join(root, 'legacy-storage.v1')
  const legacyName = fs.existsSync(pointer) ? fs.readFileSync(pointer, 'utf8').trim() : 'accounts.sqlite3'
  requireState(/^accounts(?:-rollback-[0-9]+)?\.sqlite3$/.test(legacyName))
  const source = path.join(root, legacyName)
  const config = parse(
    fs.readFileSync(path.join(backend, 'apps/aitoearn-server/config/local.config.yaml'), 'utf8'),
  ).mongodb
  const client = new MongoClient(config.uri, { serverSelectionTimeoutMS: 12000 })
  const target = client.db(config.dbName)
  const data = snapshot(source)
  const sandbox = 'aitoearn_local_rehearsal_' + randomUUID().replaceAll('-', '')
  const rollbackPending = path.join(root, 'rollback-pending.v1')
  const guards = []
  try {
    if (['apply', 'rollback'].includes(action)) {
      for (const port of [3002, 3086]) {
        const guard = net.createServer()
        await new Promise((resolve, reject) => guard.once('error', reject).listen(port, '127.0.0.1', resolve))
        guards.push(guard)
      }
    }
    await owners(target, data)
    const hello = await target.admin().command({ hello: 1 })
    requireState(hello.isWritablePrimary && hello.setName)
    if (action === 'check') {
      console.log(JSON.stringify(counts(data)))
      return
    }
    const db = action === 'rehearse' ? client.db(sandbox) : target
    const key =
      action === 'rehearse' ? randomBytes(32) : Buffer.from(process.env.AITO_LOCAL_DATA_KEY || '', 'base64')
    const store = new LocalStore(db, client, key, randomUUID())
    const dir = path.join(root, 'migration-backups')
    if (action === 'rollback') {
      if (fs.existsSync(rollbackPending)) {
        const previous = fs.readFileSync(rollbackPending, 'utf8').trim()
        requireState(/^accounts-rollback-[0-9]+\.sqlite3$/.test(previous))
        if (
          await target
            .collection('localChannelArchive')
            .findOne({ batch: previous, collection: 'localChannelMigration' })
        ) {
          requireState(fs.existsSync(path.join(root, previous)))
          snapshot(path.join(root, previous))
          fs.writeFileSync(pointer, previous)
          if (fs.existsSync(path.join(root, 'mongo-storage.v1')))
            fs.renameSync(
              path.join(root, 'mongo-storage.v1'),
              path.join(root, 'mongo-retired-' + Date.now() + '.v1'),
            )
          fs.unlinkSync(rollbackPending)
          console.log('Rollback resumed and verified')
          return
        }
      }
      const name = 'accounts-rollback-' + Date.now() + '.sqlite3'
      requireState(fs.existsSync(path.join(root, 'mongo-storage.v1')))
      const result = await exportLegacy(store, source, path.join(root, name))
      const verify = snapshot(path.join(root, name))
      requireState(verify.jobs.length === result.jobs)
      fs.writeFileSync(rollbackPending, name, { mode: 0o600 })
      fs.writeFileSync(pointer, name, { mode: 0o600 })
      // Hide only this integration's documents from native account and publish lists.
      // Keep an encrypted Mongo archive so fields without a legacy equivalent survive.
      await store.transaction(async (opt) => {
        for (const [collection, filter] of [
          [store.accounts, { 'localBinding.id': { $exists: true } }],
          [store.records, { 'localJob.id': { $exists: true } }],
          [store.tasks, {}],
          [store.secrets, {}],
          [store.db.collection('localChannelMigration'), { _id: 'sqlite-v1' }],
        ]) {
          const rows = await collection.find(filter, opt).toArray()
          if (rows.length)
            await db.collection('localChannelArchive').insertMany(
              rows.map((document) => ({ batch: name, collection: collection.collectionName, document })),
              opt,
            )
          await collection.deleteMany(filter, opt)
        }
      })
      fs.renameSync(
        path.join(root, 'mongo-storage.v1'),
        path.join(root, 'mongo-retired-' + Date.now() + '.v1'),
      )
      fs.unlinkSync(rollbackPending)
      console.log(JSON.stringify({ action, ...result }))
      return
    }
    if (action === 'apply') {
      const marker = await target.collection('localChannelMigration').findOne({ _id: 'sqlite-v1' })
      if (!marker) {
        fs.mkdirSync(dir, { recursive: true })
        const backup = path.join(dir, 'accounts-' + Date.now() + '.sqlite3')
        const original = new DatabaseSync(source, { readOnly: true })
        try {
          original.prepare('VACUUM INTO ?').run(backup)
        } finally {
          original.close()
        }
        requireState(snapshot(backup).digest === data.digest)
        fs.copyFileSync(
          path.join(root, 'mongo-key.dpapi'),
          path.join(dir, 'key-' + Date.now() + '.dpapi'),
          fs.constants.COPYFILE_EXCL,
        )
      }
    }
    const pending = path.join(root, 'migration-pending.v1')
    if (action === 'apply' && !fs.existsSync(path.join(root, 'mongo-storage.v1')) && !fs.existsSync(pending))
      fs.writeFileSync(pending, data.digest, { flag: 'wx' })
    if (action === 'apply' && fs.existsSync(pending))
      requireState(fs.readFileSync(pending, 'utf8').trim() === data.digest)
    await store.prepare()
    await importSnapshot(store, data)
    await importSnapshot(store, data)
    if (action === 'rehearse') {
      const directory = fs.mkdtempSync(path.join(root, 'rehearsal-'))
      try {
        const before = path.join(directory, 'before.sqlite3')
        await exportLegacy(store, source, before)
        requireState(snapshot(before).jobs.length === data.jobs.length)
        const { testStore } = require('./store-smoke.cjs')
        await testStore(store, core)
        const after = path.join(directory, 'after.sqlite3')
        await exportLegacy(store, source, after)
        requireState(snapshot(after).jobs.length === data.jobs.length + 36)
      } finally {
        for (const file of ['before.sqlite3', 'after.sqlite3'])
          fs.rmSync(path.join(directory, file), { force: true })
        fs.rmdirSync(directory)
      }
    }
    if (action === 'apply') {
      const marker = path.join(root, 'mongo-storage.v1')
      if (!fs.existsSync(marker)) fs.writeFileSync(marker, data.digest, { flag: 'wx', mode: 0o600 })
      fs.rmSync(pending, { force: true })
    }
    console.log(JSON.stringify({ action, ...counts(data), repeatImport: 'ok' }))
  } finally {
    for (const guard of guards) guard.close()
    if (action === 'rehearse') await client.db(sandbox).dropDatabase()
    await client.close()
  }
}
if (require.main === module)
  main().catch((e) => {
    console.error('Migration failed:', e.name, e.status || e.code || 'invariant')
    process.exitCode = 1
  })
module.exports = { snapshot, importSnapshot, counts }
