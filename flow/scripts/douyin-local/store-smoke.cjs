'use strict'
const assert = require('node:assert/strict')
const { randomUUID } = require('node:crypto')
async function testStore(store, core) {
  const { execute } = require(core + '/execution.cjs')
  const { listHistory } = require(core + '/history.cjs')
  const { channels } = require(core + '/store.cjs')
  const owner = 'test-' + randomUUID()
  for (const platform of Object.keys(channels)) {
    const login = await execute(store, 'start', { owner, kind: 'login', platform, alias: 'fixture' })
    const step = (action, input = {}) =>
      execute(store, 'step', { id: login.id, ticket: login.ticket, action, ...input })
    await assert.rejects(() =>
      execute(store, 'step', { id: login.id, ticket: 'invalid', action: 'state', state: 'scan' }),
    )
    await step('state', { state: 'scan' })
    if (platform === 'douyin') {
      await step('state', { state: 'identifying' })
      await step('bind', { uid: '100011112222', nickname: '测试', session: { cookies: [] } })
    } else {
      await step('state', { state: 'review' })
      await execute(store, 'confirm', { id: login.id, owner })
      await step('bind', { session: { state: { cookies: [] }, identity: { fixture: true } } })
    }
    assert.equal((await store.read(owner, 'state', { platform })).accounts.length, 1)
    const id = randomUUID(),
      input = { owner, id, account: login.account, platform, kind: 'video' }
    const task = await execute(store, 'start', input)
    assert.equal((await execute(store, 'start', input)).existing, true)
    await assert.rejects(() => execute(store, 'remove', { owner, account: login.account }))
    const advance = (action, data = {}) =>
      execute(store, 'step', { id, ticket: task.ticket, action, ...data })
    await advance('title', { title: '回归样本' })
    await advance('state', { state: 'uploading' })
    await advance('submit')
    if (platform === 'douyin') {
      await execute(store, 'recover', {})
      await assert.rejects(() => advance('submit'))
      const row = await execute(store, 'lookup', { id, owner })
      await execute(store, 'receipt', {
        id,
        ticket: row.ticket,
        previous: null,
        result: 'matched',
        match: ['123456789', 'listed', Math.floor(Date.now() / 1000)],
      })
      assert.equal((await store.job(id)).row.dataId, '123456789')
      const session = await execute(store, 'creator-session', { owner, account: login.account })
      assert.equal(session.douyin_uid, '100011112222')
      assert.equal(session.expired, false)
      const links = await execute(store, 'creator-receipts', { owner, account: login.account, ids: ['123456789', '999'] })
      assert.deepEqual(links.items.map(item => item.id), [id])
      assert(!('session' in links.items[0]))
      assert.equal((await store.read(owner, 'account-video-tasks', { account: login.account })).total, 1)
      assert.equal((await store.read(owner, 'account-video-tasks', { account: login.account, state: 'failed' })).total, 0)
      assert.equal((await store.read(owner, 'account-video-tasks', { account: login.account, page: 2 })).items.length, 0)
      await assert.rejects(() => store.read('other', 'account-video-tasks', { account: login.account }), { status: 404 })
      await assert.rejects(() => execute(store, 'creator-session', { owner: 'other', account: login.account }), { status: 404 })
    } else await advance('submitted')
    await execute(store, 'remove', { owner, account: login.account })
    assert.equal(await store.secret(owner, login.account), null)
  }
  assert.equal((await listHistory(store.db, owner, { view: 'all' })).total, 18)
  assert.equal((await store.accountsFor(owner)).length, 0)
  assert.equal((await listHistory(store.db, 'stranger', {})).total, 0)
  console.log(
    '18 channel bindings, task isolation, lost acknowledgements, idempotence, disconnect and retained history: OK',
  )
}
module.exports = { testStore }
