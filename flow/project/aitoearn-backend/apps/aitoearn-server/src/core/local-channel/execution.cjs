'use strict'

const { randomUUID } = require('node:crypto')
const { ObjectId } = require('mongodb')
const { active, channels, uuid, marker, now, date, bindingFields, requireState } = require('./store.cjs')

async function start(store, owner, input, opt) {
  const login = input.kind === 'login'
  const platform = input.platform
  requireState(
    Object.hasOwn(channels, platform) && ['video', 'note', 'article', 'login'].includes(input.kind),
    400,
  )
  const id = input.id || randomUUID()
  const aid = input.account || randomUUID()
  requireState(uuid.test(aid) && uuid.test(id), 400)
  const a = await store.binding(owner, aid, opt)
  if (input.account) requireState(a && a.localBinding.platform === platform, 404)
  const existing = await store.job(id, opt)
  if (existing) {
    const j = existing.row.localJob
    requireState(
      existing.row.userId === owner &&
        j.account === aid &&
        j.kind === input.kind &&
        ['kind', 'link', 'title', 'date', 'preview'].every((k) => (input.product?.[k] ?? null) === (j.product?.[k] ?? null)),
    )
    return { id, existing: true }
  }
  const lockId = owner + '/account/' + aid
  if (login) {
    const lock = await store.locks.findOne({ _id: owner + '/login' }, opt)
    if (lock) {
      const entry = await store.job(lock.job, opt)
      requireState(
        platform === 'douyin' &&
          entry &&
          entry.row.localJob.platform === platform &&
          (entry.row.localJob.account === aid || (!input.account && entry.row.localJob.newAccount)),
      )
      return { id: lock.job, existing: true }
    }
  }
  let saved = null
  if (a) saved = await store.secret(owner, aid, opt)
  if (!login) requireState(a?.status === 1 && saved)
  const alias = a?.nickname || (platform === 'douyin' ? aid : input.alias?.trim())
  requireState(typeof alias === 'string' && alias.length > 0 && alias.length <= 100, 400)
  const j = {
    id,
    account: aid,
    kind: input.kind,
    state: login ? 'starting' : 'receiving',
    title: '',
    created: now(),
    newAccount: !a,
  }
  const product = input.product ? { ...input.product, stage: 'pending', work_url: '', observed: '' } : null
  if (a) await store.accounts.updateOne({ _id: a._id, userId: owner }, { $inc: { localRevision: 1 } }, opt)
  await store.locks.insertOne({ _id: lockId, job: id }, opt)
  if (login) await store.locks.insertOne({ _id: owner + '/login', job: id }, opt)
  await store.insertJob(owner, j, { platform, alias, nativeId: a?._id }, product, null, opt)
  return { id, account: aid, ticket: store.ticket(id), session: saved, existing: false }
}

async function bind(store, job, input, opt) {
  const { userId: owner, localJob: j } = job.row
  requireState(j.kind === 'login' && ['confirmed', 'identifying'].includes(j.state))
  const state = input.session
  requireState(state && typeof state === 'object' && !Array.isArray(state), 400)
  let a = await store.binding(owner, j.account, opt)
  let nickname = a?.nickname || j.alias
  let uid = null
  if (j.platform === 'douyin') {
    uid = input.uid
    nickname = input.nickname?.trim()
    requireState(typeof uid === 'string' && /^\d{1,40}$/.test(uid) && nickname && nickname.length <= 150, 400)
    const match = await store.accounts.findOne(
      { userId: owner, 'localBinding.platform': 'douyin', 'localBinding.uid': uid },
      opt,
    )
    const ids = marker(state)
    if (a) {
      let mismatch = !!((match && match._id !== a._id) || (a.localBinding.uid && a.localBinding.uid !== uid))
      if (!a.localBinding.uid && !mismatch) {
        const old = marker(JSON.parse((await store.secret(owner, j.account, opt)) || '{}'))
        mismatch = !(old.size && ids.size && [...old].some((x) => ids.has(x)))
      }
      if (mismatch) {
        await store.update(job, { state: 'account_mismatch' }, opt)
        return
      }
    } else if (match) a = match
    else if (ids.size) {
      const candidates = await store.accounts
        .find({ userId: owner, 'localBinding.platform': 'douyin', 'localBinding.uid': null }, opt)
        .toArray()
      const matches = []
      for (const c of candidates) {
        const prev = marker(JSON.parse((await store.secret(owner, c.localBinding.id, opt)) || '{}'))
        if ([...prev].some((x) => ids.has(x))) matches.push(c)
      }
      if (matches.length > 1) {
        await store.update(job, { state: 'account_mismatch' }, opt)
        return
      }
      a = matches[0]
    }
  }
  const target = a?.localBinding.id || j.account
  if (target !== j.account)
    requireState(!(await store.locks.findOne({ _id: owner + '/account/' + target }, opt)))
  let label = nickname
  for (
    let suffix = 2;
    await store.accounts.findOne(
      {
        userId: owner,
        'localBinding.platform': j.platform,
        nickname: label,
        'localBinding.id': { $ne: target },
      },
      opt,
    );
    suffix++
  )
    label = nickname + ' (' + suffix + ')'
  const group = a?.groupId || (await store.group(owner, opt))
  const fields = bindingFields(target, owner, j.platform, label, uid, group, false, new Date())
  if (a) await store.accounts.updateOne({ _id: a._id, userId: owner }, { $set: fields }, opt)
  else
    await store.accounts.insertOne(
      { _id: new ObjectId().toHexString(), createdAt: new Date(), ...fields },
      opt,
    )
  await store.saveSecret(owner, target, JSON.stringify(state), opt)
  await store.update(job, { state: 'connected', account: target, alias: label }, opt)
}
async function step(store, job, input, opt) {
  const { userId: owner, localJob: j } = job.row
  const action = input.action
  if (action === 'inspect') return { state: j.state, product: j.product }
  if (action === 'fail') {
    if (active.includes(j.state))
      await store.update(job, { state: j.state === 'submitting' ? 'unknown' : 'failed' }, opt)
    return
  }
  requireState(active.includes(j.state))
  if (action === 'bind') return bind(store, job, input, opt)
  if (action === 'expire') {
    await store.accounts.updateOne(
      { userId: owner, 'localBinding.id': j.account },
      { $set: { status: 0, updatedAt: new Date() } },
      opt,
    )
    return store.update(job, { state: 'expired' }, opt)
  }
  if (action === 'product') {
    requireState(j.product && j.state === 'uploading')
    return store.update(
      job,
      { product: { ...j.product, stage: input.stage, observed: input.observed || '' } },
      opt,
    )
  }
  if (action === 'title') {
    requireState(j.state === 'receiving' && typeof input.title === 'string' && input.title.length <= 150, 400)
    return store.update(job, { title: input.title }, opt)
  }
  if (action === 'submit') {
    requireState(
      j.state === 'uploading' &&
        (!j.product || (!j.product.preview && ['approved', 'matched'].includes(j.product.stage))),
    )
    return store.update(
      job,
      {
        state: 'submitting',
        product: j.product ? { ...j.product, stage: 'attached', observed: input.observed } : null,
        receipt: j.platform === 'douyin' && j.kind === 'video' ? { submit_time: now() } : null,
      },
      opt,
    )
  }
  if (action === 'submitted') {
    requireState(j.state === 'submitting')
    if (input.session) await store.saveSecret(owner, j.account, JSON.stringify(input.session), opt)
    return store.update(job, { state: 'submitted', submitted_at: now() }, opt)
  }
  const allowed = {
    starting: ['scan'],
    scan: ['identifying', 'review'],
    identifying: ['profile_failed'],
    receiving: ['uploading'],
    uploading: ['previewed'],
  }
  requireState(action === 'state' && allowed[j.state]?.includes(input.state))
  return store.update(job, { state: input.state }, opt)
}
async function checkWork(store, job, input, opt) {
  const { userId: owner, localJob: j } = job.row
  requireState(
    j.platform === 'douyin' &&
      j.kind === 'video' &&
      !j.product?.preview &&
      ['submitted', 'unknown'].includes(j.state),
  )
  const r = j.receipt || {}
  if (input.action === 'lookup') {
    const a = await store.binding(owner, j.account, opt)
    return {
      id: j.id,
      account: j.account,
      title: j.title,
      created: j.created,
      state: j.state,
      submit_time: r.submit_time || null,
      work_id: r.work_id || null,
      douyin_uid: a?.localBinding.uid || null,
      session: a ? await store.secret(owner, j.account, opt) : null,
      ticket: store.ticket(j.id),
    }
  }
  requireState(input.action === 'receipt', 400)
  if (r.work_id && r.work_id !== input.previous) return { result: 'matched' }
  let { result, match } = input
  if (match) {
    const [wid, state, stamp] = match
    requireState(
      typeof wid === 'string' &&
        /^\d{1,30}$/.test(wid) &&
        ['deleted', 'restricted', 'reviewing', 'private', 'listed'].includes(state) &&
        Number.isSafeInteger(stamp),
      400,
    )
    const others = await store.records
      .find(
        {
          accountId: job.row.accountId,
          _id: { $ne: job.row._id },
          $or: [
            { dataId: wid },
            { title: j.title, 'localJob.state': { $in: ['submitted', 'submitting', 'unknown'] } },
          ],
        },
        opt,
      )
      .toArray()
    if (
      others.some((other) => {
        if (other.dataId === wid) return true
        const x = other.localJob
        if (!x || r.work_id || other.dataId) return false
        const t = x.receipt?.submit_time
        return stamp >= (t ? t - 20 : x.created - 15) && stamp <= (t ? t + 180 : x.created + 600)
      })
    ) {
      result = 'ambiguous'
      match = null
    }
  }
  const receipt = { ...r, checked_at: now(), check_result: result }
  if (match)
    Object.assign(receipt, {
      work_id: match[0],
      platform_state: match[1],
      published_at: match[2] || r.published_at,
    })
  await store.update(job, { receipt }, opt)
  return { result }
}
async function execute(store, op, input) {
  if (op === 'due') {
    const rows = await store.records.find({ 'localJob.state': 'scheduled', 'localJob.scheduled_at': { $lte: now() } })
      .sort({ 'localJob.scheduled_at': 1 }).toArray()
    return { ids: rows.map(row => row.localJob.id) }
  }
  if (op === 'recover') {
    const rows = (
      await Promise.all(
        [store.records, store.tasks].map((col) =>
          col.find({ 'localJob.state': { $in: active } }, { projection: { 'localJob.id': 1 } }).toArray(),
        ),
      )
    ).flat()
    for (const row of rows)
      await store.transaction(async (opt) => {
        const job = await store.job(row.localJob.id, opt)
        if (job && active.includes(job.row.localJob.state))
          await store.update(
            job,
            { state: job.row.localJob.state === 'submitting' ? 'unknown' : 'interrupted' },
            opt,
          )
      })
    return {}
  }
  return store.transaction(async (opt) => {
    const owner = input.owner
    if (op === 'creator-session' || op === 'creator-receipts') {
      const binding = await store.douyinAccount(owner, input.account, opt)
      if (op === 'creator-session')
        return {
          douyin_uid: binding.localBinding.uid,
          expired: binding.status !== 1,
          session: binding.status === 1 ? await store.secret(owner, input.account, opt) : null,
        }
      requireState(
        Array.isArray(input.ids) &&
          input.ids.length <= 100 &&
          input.ids.every((id) => typeof id === 'string' && /^\d{1,30}$/.test(id)),
        400,
      )
      const rows = await store.records
        .find(
          {
            userId: owner,
            accountId: String(binding._id),
            'localJob.kind': 'video',
            'localJob.receipt.work_id': { $in: input.ids },
          },
          { ...opt, projection: { localJob: 1 } },
        )
        .toArray()
      return { items: rows.map((row) => store.videoTask(row)) }
    }
    if (['start', 'schedule', 'schedule-status', 'cancel-schedule', 'remove', 'confirm', 'review', 'lookup'].includes(op))
      requireState(typeof owner === 'string' && owner.length > 0, 401)
    if (op === 'platform') {
      const binding = await store.binding(owner, input.account, opt)
      requireState(binding, 404)
      return { platform: binding.localBinding.platform }
    }
    if (op === 'start') return start(store, owner, input, opt)
    if (op === 'schedule-status') {
      const job = await store.job(input.id, opt)
      const j = job?.row.localJob
      const exists = !!(j?.scheduled_at && job.row.userId === owner && j.account === input.account && j.scheduled_at === input.at)
      if (exists && (j.product?.kind || input.product?.kind))
        requireState(['kind', 'link', 'title', 'date'].every(key => input.product?.[key] === j.product?.[key]))
      return { exists }
    }
    if (op === 'schedule') {
      const a = await store.binding(owner, input.account, opt)
      requireState(a?.localBinding.platform === input.platform, 404)
      const existing = await store.job(input.id, opt)
      if (existing) {
        const j = existing.row.localJob
        requireState(existing.row.userId === owner && j.account === input.account
          && j.kind === input.kind && j.scheduled_at === input.at && j.title === input.title
          && ['kind', 'link', 'title', 'date'].every(key => (input.product?.[key] ?? null) === (j.product?.[key] ?? null)))
        return { id: j.id }
      }
      requireState(a.status === 1 && await store.secret(owner, input.account, opt), 409)
      requireState(['video', 'note', 'article'].includes(input.kind) && !input.product?.preview
        && Number.isSafeInteger(input.at) && input.at > now()
        && typeof input.title === 'string' && input.title.length > 0 && input.title.length <= 150, 400)
      const j = { id: input.id, account: input.account, kind: input.kind, state: 'scheduled', title: input.title, created: now(), scheduled_at: input.at }
      const product = input.product ? { ...input.product, stage: 'pending', work_url: '', observed: '' } : null
      await store.insertJob(owner, j, { platform: input.platform, alias: a.nickname, nativeId: String(a._id) }, product, null, opt)
      return { id: j.id }
    }
    if (op === 'remove') {
      const a = await store.binding(owner, input.account, opt)
      requireState(a, 404)
      requireState(!a.liveSessionId)
      requireState(!(await store.locks.findOne({ _id: owner + '/account/' + input.account }, opt)))
      await store.secrets.deleteOne({ userId: owner, accountId: input.account }, opt)
      await store.accounts.deleteOne({ _id: a._id, userId: owner }, opt)
      return {}
    }
    const job = await store.job(input.id, opt)
    requireState(job && (!owner || job.row.userId === owner), 404)
    const j = job.row.localJob
    if (op === 'cancel-schedule') {
      requireState(j.state === 'scheduled')
      await store.update(job, { state: 'canceled' }, opt)
      return {}
    }
    if (op === 'claim-schedule') {
      if (j.state !== 'scheduled' || j.scheduled_at > now()) return { state: j.state }
      const user = job.row.userId
      const lock = user + '/account/' + j.account
      if (await store.locks.findOne({ _id: lock }, opt)) return { state: 'scheduled' }
      const a = await store.binding(user, j.account, opt)
      const session = a?.status === 1 ? await store.secret(user, j.account, opt) : null
      if (!session || !input.mediaReady) {
        await store.update(job, { state: 'failed' }, opt)
        return { state: 'failed' }
      }
      await store.accounts.updateOne({ _id: a._id, userId: user }, { $inc: { localRevision: 1 } }, opt)
      await store.locks.insertOne({ _id: lock, job: j.id }, opt)
      await store.update(job, { state: 'receiving' }, opt)
      return { id: j.id, account: j.account, session, ticket: store.ticket(j.id), state: 'receiving' }
    }
    if (op === 'step' || op === 'receipt' || op === 'worker-lookup') store.checkTicket(input.id, input.ticket)
    if (op === 'worker-lookup') return checkWork(store, job, { action: 'lookup' }, opt)
    if (op === 'step') return (await step(store, job, input, opt)) || {}
    if (op === 'lookup' || op === 'receipt') return checkWork(store, job, { ...input, action: op }, opt)
    if (op === 'confirm') {
      requireState(j.state === 'review')
      await store.update(job, { state: 'confirmed' }, opt)
      return {}
    }
    requireState(op === 'review' && j.product, 400)
    if (input.action === 'verify_live') {
      requireState(['submitted', 'unknown'].includes(j.state) && j.product.stage === 'attached')
      requireState(
        typeof input.workUrl === 'string' &&
          /^https:\/\/(?:www\.)?douyin\.com\/video\/\d{1,30}\/?$/.test(input.workUrl),
        400,
      )
      await store.update(
        job,
        { state: 'submitted', product: { ...j.product, stage: 'verified_live', work_url: input.workUrl } },
        opt,
      )
    } else {
      requireState(
        j.state === 'uploading' &&
          j.product.stage === 'needs_review' &&
          ['approve', 'reject'].includes(input.action),
      )
      await store.update(
        job,
        { product: { ...j.product, stage: input.action === 'approve' ? 'approved' : 'rejected' } },
        opt,
      )
    }
    return {}
  })
}
module.exports = { execute }
