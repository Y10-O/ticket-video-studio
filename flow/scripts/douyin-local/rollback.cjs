'use strict'

const fs = require('node:fs')
const { DatabaseSync } = require('node:sqlite')
// The old worker requires a parent row even after an account was unbound.
// Use hidden, credential-free parent rows for historical login and publish tasks.
async function exportLegacy(store, template, destination) {
  if (fs.existsSync(destination)) throw Error('Rollback destination already exists')
  const source = new DatabaseSync(template, { readOnly: true })
  try {
    source.prepare('VACUUM INTO ?').run(destination)
  } finally {
    source.close()
  }
  const sql = new DatabaseSync(destination)
  let committed = false
  try {
    const data = await store.transaction(async (opt) => {
      const accounts = await store.accounts.find({ 'localBinding.id': { $exists: true } }, opt).toArray()
      const jobs = []
      for (const col of [store.tasks, store.records])
        jobs.push(
          ...(await col
            .find({ 'localJob.id': { $exists: true } }, opt)
            .sort({ createdAt: 1, _id: 1 })
            .toArray()),
        )
      if (await store.locks.countDocuments({}, opt)) throw Error('Wait for active tasks')
      const rows = []
      for (const a of accounts)
        rows.push({
          id: a.localBinding.id,
          owner: a.userId,
          platform: a.localBinding.platform,
          alias: a.nickname,
          session: await store.secret(a.userId, a.localBinding.id, opt),
          expired: Number(a.status !== 1),
          uid: a.localBinding.uid,
          pending: 0,
        })
      return { rows, jobs }
    })
    sql.exec('PRAGMA foreign_keys=ON; BEGIN IMMEDIATE; DELETE FROM jobs; DELETE FROM accounts;')
    const insertAccount = sql.prepare(
      'INSERT INTO accounts(id,owner,platform,alias,session,expired,douyin_uid,pending_profile) VALUES(?,?,?,?,?,?,?,?)',
    )
    const known = new Set()
    for (const a of data.rows) {
      insertAccount.run(a.id, a.owner, a.platform, a.alias, a.session, a.expired, a.uid || null, 0)
      known.add(a.id)
    }
    const job = sql.prepare(
      'INSERT INTO jobs(id,account,kind,state,title,created,submitted_at) VALUES(?,?,?,?,?,?,?)',
    )
    const receipt = sql.prepare(
      'INSERT INTO douyin_receipts(job,submit_time,work_id,platform_state,checked_at,check_result,published_at) VALUES(?,?,?,?,?,?,?)',
    )
    const product = sql.prepare(
      'INSERT INTO job_products(job,link,title,stage,observed,work_url,preview) VALUES(?,?,?,?,?,?,?)',
    )
    for (const row of data.jobs) {
      const j = row.localJob
      if (!known.has(j.account)) {
        insertAccount.run(j.account, row.userId, j.platform, j.account, null, 1, null, 1)
        known.add(j.account)
      }
      job.run(j.id, j.account, j.kind, j.state, j.title || '', j.created, j.submitted_at || null)
      const r = j.receipt,
        p = j.product
      if (r)
        receipt.run(
          j.id,
          r.submit_time ?? null,
          r.work_id ?? null,
          r.platform_state ?? null,
          r.checked_at ?? null,
          r.check_result ?? null,
          r.published_at ?? null,
        )
      if (p)
        product.run(j.id, p.link, p.title, p.stage, p.observed || '', p.work_url || '', Number(p.preview))
    }
    if (
      sql.prepare('PRAGMA foreign_key_check').get() ||
      sql.prepare('SELECT COUNT(*) AS n FROM jobs').get().n !== data.jobs.length
    )
      throw Error('Rollback verification failed')
    sql.exec('COMMIT')
    committed = true
    return { jobs: data.jobs.length, accounts: data.rows.length }
  } finally {
    sql.close()
    if (!committed) fs.rmSync(destination, { force: true })
  }
}
module.exports = { exportLegacy }
