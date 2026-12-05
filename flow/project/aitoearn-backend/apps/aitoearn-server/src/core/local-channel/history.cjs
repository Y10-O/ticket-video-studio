'use strict'

async function listHistory(db, userId, { view = 'all', page = 1 }) {
  const pipeline = [
    { $match: { userId } },
    {
      $project: {
        kind: { $literal: 'publish' },
        title: 1,
        status: 1,
        createdAt: 1,
        accountId: 1,
        accountType: 1,
        workLink: 1,
        dataId: 1,
        localId: '$localJob.id',
        alias: '$localJob.alias',
        platform: '$localJob.platform',
        state: '$localJob.state',
        platformState: '$localJob.receipt.platform_state',
        checkedAt: '$localJob.receipt.checked_at',
        workType: '$localJob.kind',
        localAccount: '$localJob.account',
        productKind: '$localJob.product.kind',
        productDate: '$localJob.product.date',
        productLink: '$localJob.product.link',
        productTitle: '$localJob.product.title',
        productStage: '$localJob.product.stage',
        productObserved: '$localJob.product.observed',
        productWorkUrl: '$localJob.product.work_url',
      },
    },
  ]
  if (view === 'all')
    pipeline.push({
      $unionWith: {
        coll: 'contentGenerationTask',
        pipeline: [
          { $match: { userId, deletedAt: null } },
          { $project: { kind: { $literal: 'ai' }, title: 1, status: 1, createdAt: 1 } },
        ],
      },
    })
  pipeline.push(
    { $sort: { createdAt: -1, _id: -1, kind: 1 } },
    { $facet: { items: [{ $skip: (page - 1) * 20 }, { $limit: 20 }], count: [{ $count: 'n' }] } },
  )
  const [data] = await db.collection('publishRecord').aggregate(pipeline).toArray()
  return {
    items: data.items.map(({ _id, ...v }) => ({ ...v, id: String(_id) })),
    total: data.count[0]?.n || 0,
  }
}
module.exports = { listHistory }
