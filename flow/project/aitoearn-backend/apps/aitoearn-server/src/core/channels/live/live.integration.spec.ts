import { randomUUID } from 'node:crypto'
import { createConnection, Schema } from 'mongoose'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { LiveCatalog, LiveMode, LivePhase } from './live.dto'
import { LiveRepository } from './live.repository'

// Vitest does not emit Nest decorator metadata. Exercise the real MongoDB collections
// and transactions with only the account fields the repository reads or locks.
vi.mock('@yikart/mongodb', () => ({ Account: class Account {} }))

// Always allocate a new database. The URI selects the test MongoDB replica set only.
describe.skipIf(!process.env['LIVE_TEST_MONGO'])('MongoDB live sessions', () => {
  const name = 'matrix_test_' + randomUUID().replaceAll('-', '')
  const db = createConnection()
  const repo = new LiveRepository(db)
  beforeAll(async () => {
    await db.openUri(process.env['LIVE_TEST_MONGO']!, { dbName: name })
    const accounts = db.model('Account', new Schema({
      _id: String, type: String, userId: String, nickname: String, uid: String, liveSessionId: String,
    }, { collection: 'account' }))
    await accounts.collection.insertMany(['A', 'B'].map(id => ({ _id: id, type: 'douyin', userId: 'owner', nickname: id, uid: id })))
    await repo.onModuleInit()
  })
  afterAll(async () => {
    if (db.name === name) await db.dropDatabase()
    await db.close()
  })
  it('rejects a workroom stream without reserving the account or creating a session', async () => {
    const accounts = db.model('Account')
    await accounts.create({ _id: 'W', type: 'douyin', userId: 'work-owner', nickname: '工位', uid: 'W' })
    await repo.updateByAccount('work-owner', 'W', { hostName: '小鱼', catalog: LiveCatalog.Workroom })
    const input = { requestId: randomUUID(), mode: LiveMode.Stream }
    await expect(repo.create('work-owner', 'W', input, 'test')).rejects.toThrow('Workroom sessions only support rehearsal')
    expect((await repo.listByUser('work-owner')).sessions).toHaveLength(0)
    expect(await accounts.exists({ _id: 'W', liveSessionId: { $ne: null } })).toBeNull()
    const room = await repo.create('work-owner', 'W', { ...input, mode: LiveMode.Rehearsal }, 'test')
    expect(room.profile).toMatchObject({ hostName: '小鱼', catalog: LiveCatalog.Workroom })
  })
  it('keeps per-account ownership and makes retries and stale stops harmless', async () => {
    await repo.updateByAccount('owner', 'A', { hostName: '甲', catalog: LiveCatalog.Products })
    const input = { requestId: randomUUID(), mode: LiveMode.Rehearsal }
    const [a, retry] = await Promise.all([repo.create('owner', 'A', input, 'test'), repo.create('owner', 'A', input, 'test')])
    expect(a._id).toBe(retry._id)
    expect(a.profile.hostName).toBe('甲')
    await expect(repo.create('owner', 'A', { ...input, requestId: randomUUID() }, 'test')).rejects.toThrow()
    await expect(repo.getByOwner('other', 'A', a._id)).rejects.toThrow()
    const other = await repo.create('owner', 'B', input, 'test')
    expect(await repo.updateByPhase(a, LivePhase.Ended)).toBe(true)
    const reopened = await repo.create('owner', 'A', { ...input, requestId: randomUUID() }, 'test')
    expect(await repo.updateByPhase(a, LivePhase.Ended)).toBe(false)
    expect((await repo.getByOwner('owner', 'A', reopened._id)).active).toBe(true)
    expect((await repo.getByOwner('owner', 'B', other._id)).active).toBe(true)
    expect((await repo.listByUser('owner')).sessions).toHaveLength(3)
  })

  it('persists voice and reserves each configured OBA input for one account', async () => {
    const config = { catalog: LiveCatalog.Workroom, hostName: '工位', voice: 'zh-CN-XiaoxiaoNeural', obaPort: 20011 }
    await repo.updateByAccount('owner', 'A', config)
    await expect(repo.updateByAccount('owner', 'B', config)).rejects.toThrow('already assigned')
    const saved = (await repo.listByUser('owner')).profiles.find(p => p.accountId === 'A')
    expect(saved).toMatchObject(config)
    await repo.updateByAccount('owner', 'A', { ...config, obaPort: null })
    await repo.updateByAccount('owner', 'B', config)
    expect((await repo.listByUser('owner')).profiles.find(p => p.accountId === 'B')).toMatchObject(config)
  })
})
