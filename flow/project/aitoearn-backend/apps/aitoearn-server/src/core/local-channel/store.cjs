'use strict'

const {
  createCipheriv,
  createDecipheriv,
  randomBytes,
  randomUUID,
  createHmac,
  timingSafeEqual,
} = require('node:crypto')
const { ObjectId } = require('mongodb')

const channels = {
  douyin: 'douyin',
  kuaishou: 'KWAI',
  xiaohongshu: 'xhs',
  tencent: 'wxSph',
  wechat: 'wxGzh',
  bilibili: 'bilibili',
  baijiahao: 'baijiahao',
  alipay: 'alipay',
  weibo: 'weibo',
  hupu: 'hupu',
  dayu: 'dayu',
  zhihu: 'zhihu',
  xueqiu: 'xueqiu',
  youtube: 'youtube',
  instagram: 'instagram',
  facebook: 'facebook',
  'facebook-page': 'facebook-page',
  tiktok: 'tiktok',
}
const active = [
  'starting',
  'scan',
  'identifying',
  'review',
  'confirmed',
  'receiving',
  'uploading',
  'submitting',
]
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
function requireState(condition, status = 409) {
  if (!condition) throw Object.assign(new Error('Local channel request rejected'), { status })
}
const now = () => Math.floor(Date.now() / 1000)
const date = (seconds) => new Date(seconds * 1000)
function encodeSession(key, account, value) {
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', key, iv)
  cipher.setAAD(Buffer.from(account))
  return {
    iv: iv.toString('base64'),
    data: Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]).toString('base64'),
    tag: cipher.getAuthTag().toString('base64'),
  }
}
function decodeSession(key, account, value) {
  const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(value.iv, 'base64'))
  decipher.setAAD(Buffer.from(account))
  decipher.setAuthTag(Buffer.from(value.tag, 'base64'))
  return Buffer.concat([decipher.update(Buffer.from(value.data, 'base64')), decipher.final()]).toString(
    'utf8',
  )
}
function marker(state) {
  return new Set(
    (state.cookies || [])
      .filter(
        (c) =>
          ['uid_tt', 'uid_tt_ss'].includes(c.name) &&
          /(^|\.)douyin\.com$/i.test(c.domain || '') &&
          typeof c.value === 'string' &&
          c.value,
      )
      .map((c) => c.value),
  )
}
function bindingFields(id, owner, platform, alias, uid, groupId, expired, createdAt) {
  return {
    userId: owner,
    groupId,
    type: channels[platform],
    nickname: alias,
    uid: uid || 'local:' + id,
    account: 'local:' + id,
    localBinding: { id, platform, uid: uid || null },
    status: expired ? 0 : 1,
    clientType: 'web',
    relayAccountRef: null,
    rank: 1,
    updatedAt: createdAt,
    loginTime: createdAt,
  }
}
function jobFields(j, receipt) {
  const r = receipt || {}
  const settled = j.state === 'submitted' || j.state === 'unknown'
  return {
    title: j.title || '',
    status: r.work_id ? 1 : settled ? 8 : j.state === 'scheduled' ? 0 : j.state === 'canceled' ? 9 : active.includes(j.state) ? 2 : -1,
    dataId: r.work_id || '',
    workLink: r.work_id ? 'https://www.douyin.com/video/' + r.work_id : '',
    workStatus:
      r.platform_state === 'deleted' ? 'deleted' : r.platform_state === 'listed' ? 'normal' : 'unknown',
    publishTime: date(r.published_at || j.submitted_at || r.submit_time || j.scheduled_at || j.created),
  }
}
class LocalStore {
  constructor(db, client, key, token) {
    requireState(Buffer.isBuffer(key) && key.length === 32 && token, 503)
    Object.assign(this, { db, client, key, token })
    this.accounts = db.collection('account')
    this.records = db.collection('publishRecord')
    this.tasks = db.collection('localChannelTask')
    this.secrets = db.collection('localChannelCredential')
    this.locks = db.collection('localChannelLease')
  }
  async prepare() {
    const partial = (field) => ({ unique: true, partialFilterExpression: { [field]: { $type: 'string' } } })
    await this.accounts.createIndex({ 'localBinding.id': 1 }, partial('localBinding.id'))
    await this.accounts.createIndex(
      { userId: 1, 'localBinding.platform': 1, 'localBinding.uid': 1 },
      partial('localBinding.uid'),
    )
    for (const col of [this.tasks, this.records]) {
      await col.createIndex({ 'localJob.id': 1 }, partial('localJob.id'))
      await col.createIndex({ userId: 1, 'localJob.platform': 1, createdAt: -1 })
    }
    await this.records.createIndex(
      { accountId: 1, 'localJob.receipt.work_id': 1 },
      partial('localJob.receipt.work_id'),
    )
    await this.records.createIndex({ 'localJob.state': 1, 'localJob.scheduled_at': 1 })
    await this.secrets.createIndex({ userId: 1, accountId: 1 }, { unique: true })
    await this.db.collection('localChannelMigration').createIndex({ batch: 1 })
    await this.locks.createIndex({ job: 1 })
  }
  async transaction(fn) {
    const session = this.client.startSession()
    try {
      return await session.withTransaction(() => fn({ session }))
    } finally {
      await session.endSession()
    }
  }
  async group(owner, opt) {
    const row = await this.db
      .collection('accountGroup')
      .findOneAndUpdate(
        { userId: owner, isDefault: true },
        { $setOnInsert: { name: 'default', rank: 1, createdAt: new Date(), updatedAt: new Date() } },
        { ...opt, upsert: true, returnDocument: 'after', includeResultMetadata: false },
      )
    return String(row._id)
  }
  async binding(owner, id, opt = {}) {
    requireState(typeof id === 'string' && uuid.test(id), 400)
    return this.accounts.findOne({ userId: owner, 'localBinding.id': id }, opt)
  }
  async secret(owner, id, opt = {}) {
    const row = await this.secrets.findOne({ userId: owner, accountId: id }, opt)
    return row ? decodeSession(this.key, owner + '/' + id, row.value) : null
  }
  async saveSecret(owner, id, state, opt) {
    const value = encodeSession(this.key, owner + '/' + id, state)
    await this.secrets.updateOne(
      { userId: owner, accountId: id },
      { $set: { value, updatedAt: new Date() } },
      { ...opt, upsert: true },
    )
  }
  async job(id, opt = {}) {
    requireState(typeof id === 'string' && uuid.test(id), 400)
    for (const col of [this.records, this.tasks]) {
      const row = await col.findOne({ 'localJob.id': id }, opt)
      if (row) return { row, col }
    }
    return null
  }
  async insertJob(owner, j, account, product, receipt, opt) {
    const time = date(j.created)
    const localJob = {
      ...j,
      alias: account.alias,
      platform: account.platform,
      product: product || null,
      receipt: receipt || null,
    }
    const common = { userId: owner, createdAt: time, updatedAt: time, localJob }
    if (j.kind === 'login' || product?.preview) return this.tasks.insertOne(common, opt)
    return this.records.insertOne(
      {
        ...common,
        accountId: account.nativeId,
        accountType: channels[account.platform],
        type: j.kind === 'note' ? 'article' : j.kind,
        source: 'local_browser',
        flowId: j.id,
        topics: [],
        inQueue: false,
        queued: false,
        ...jobFields(j, receipt),
      },
      opt,
    )
  }
  async update(job, patch, opt) {
    const j = { ...job.row.localJob, ...patch }
    const fields = { localJob: j, updatedAt: new Date() }
    if (job.col === this.records) Object.assign(fields, jobFields(j, j.receipt))
    await job.col.updateOne({ _id: job.row._id }, { $set: fields }, opt)
    if (!active.includes(j.state)) await this.locks.deleteMany({ job: j.id }, opt)
  }
  ticket(id, expires = now() + 3600) {
    const signature = createHmac('sha256', this.token)
      .update('job/' + id + '/' + expires)
      .digest('hex')
    return String(expires) + '.' + signature
  }
  checkTicket(id, token) {
    requireState(typeof token === 'string' && /^\d{10}\.[a-f0-9]{64}$/.test(token), 403)
    const expires = Number(token.split('.')[0])
    requireState(
      expires >= now() && timingSafeEqual(Buffer.from(this.ticket(id, expires)), Buffer.from(token)),
      403,
    )
  }
  async accountsFor(owner, platform) {
    const filter = { userId: owner, 'localBinding.id': { $exists: true } }
    if (platform) filter['localBinding.platform'] = platform
    const rows = await this.accounts
      .find(filter, { projection: { localBinding: 1, nickname: 1, status: 1 } })
      .sort({ nickname: 1, _id: 1 })
      .toArray()
    return rows.map((a) => ({
      id: a.localBinding.id,
      nativeId: String(a._id),
      alias: a.nickname,
      platform: a.localBinding.platform,
      ready: Number(a.status === 1),
    }))
  }
  publicJob(row) {
    const { id, account, kind, state, title, created, platform, alias, receipt, product } = row.localJob
    const item = { id, account, kind, state, title, created, platform, alias, ...receipt }
    for (const k of ['kind', 'date', 'link', 'title', 'stage', 'observed', 'work_url'])
      if (product) item['product_' + k] = product[k]
    return item
  }
  async douyinAccount(owner, account, opt = {}) {
    requireState(typeof owner === 'string' && owner.length > 0, 401)
    const binding = await this.binding(owner, account, opt)
    requireState(binding?.localBinding.platform === 'douyin', 404)
    return binding
  }
  videoTask(row) {
    const { id, title, state, created, submitted_at, receipt } = row.localJob
    return { id, title, state, created, submitted_at, ...receipt }
  }
  async read(owner, kind, { platform = 'douyin', page = 1, start, end, account, state, space, job } = {}) {
    requireState(typeof owner === 'string' && owner, 401)
    if (kind === 'accounts') return { accounts: await this.accountsFor(owner) }
    if (kind === 'job') {
      const entry = await this.job(job)
      requireState(entry?.row.userId === owner, 404)
      return this.publicJob(entry.row)
    }
    const base = { userId: owner, 'localJob.id': { $exists: true } }
    if (kind === 'account-video-tasks') {
      requireState(Number.isInteger(page) && page >= 1 && page <= 1000000, 400)
      requireState(!state || ['submitted', 'unknown', 'failed'].includes(state), 400)
      const binding = await this.douyinAccount(owner, account)
      const filter = { ...base, accountId: String(binding._id), 'localJob.kind': 'video' }
      if (state) filter['localJob.state'] = state
      const [result] = await this.records
        .aggregate([
          { $match: filter },
          { $sort: { createdAt: -1, _id: -1 } },
          {
            $facet: {
              items: [{ $skip: (page - 1) * 20 }, { $limit: 20 }, { $project: { localJob: 1 } }],
              total: [{ $count: 'n' }],
            },
          },
        ])
        .toArray()
      return { items: result.items.map((row) => this.videoTask(row)), total: result.total[0]?.n || 0 }
    }
    if (kind === 'state') {
      requireState(Object.hasOwn(channels, platform), 400)
      const filter = { ...base, 'localJob.platform': platform }
      const rows = (
        await Promise.all(
          [this.records, this.tasks].map((c) =>
            c.find(filter).sort({ createdAt: -1, _id: -1 }).limit(100).toArray(),
          ),
        )
      ).flat()
      rows.sort(
        (a, b) =>
          Number(active.includes(b.localJob.state)) - Number(active.includes(a.localJob.state)) ||
          b.localJob.created - a.localJob.created ||
          String(b._id).localeCompare(String(a._id)),
      )
      return {
        accounts: await this.accountsFor(owner, platform),
        jobs: rows.slice(0, 100).map((r) => this.publicJob(r)),
      }
    }
    if (kind === 'publish-history') {
      requireState(Number.isInteger(page) && page >= 1 && page <= 1000000, 400)
      const rows = await this.records
        .find(base)
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * 20)
        .limit(20)
        .toArray()
      return { items: rows.map((r) => this.publicJob(r)), total: await this.records.countDocuments(base) }
    }
    if (kind === 'calendar-records') {
      requireState(
        Number.isSafeInteger(start) &&
          Number.isSafeInteger(end) &&
          start >= 0 &&
          end > start &&
          end - start <= 62 * 86400,
        400,
      )
      const filter = {
        ...base,
        publishTime: { $gte: date(start), $lt: date(end) },
        'localJob.state': { $in: ['scheduled', 'submitted', 'unknown'] },
      }
      if (account) filter.accountId = account
      if (space) {
        const accounts = await this.accounts.find({ userId: owner, groupId: space, 'localBinding.id': { $exists: true } }, { projection: { _id: 1 } }).toArray()
        const ids = accounts.map(({ _id }) => String(_id))
        filter.accountId = { $in: account ? ids.filter(id => id === account) : ids }
      }
      const rows = await this.records.find(filter).sort({ publishTime: 1, _id: 1 }).toArray()
      return {
        items: rows.map((r) => ({
          ...this.publicJob(r),
          publish_time: Math.floor(+r.publishTime / 1000),
          time_source: r.localJob.state === 'scheduled'
            ? 'schedule'
            : r.localJob.receipt?.published_at
            ? 'platform'
            : r.localJob.submitted_at || r.localJob.receipt?.submit_time
              ? 'submission'
              : 'created',
        })),
      }
    }
    requireState(false, 404)
  }
}
module.exports = {
  LocalStore,
  channels,
  active,
  uuid,
  now,
  date,
  requireState,
  marker,
  bindingFields,
  jobFields,
}
