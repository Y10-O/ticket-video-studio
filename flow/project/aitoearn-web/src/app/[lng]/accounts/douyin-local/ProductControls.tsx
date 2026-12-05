'use client'

import type { LocalJob } from '@/api/accounts/douyin-local.api'
import { TicketReceipt } from '@/components/PublishDialog/TicketFields/TicketReceipt'
import type { ProductDraft } from '@/api/accounts/douyin-product.types'
import { useState } from 'react'
import { localDouyin } from '@/api/accounts/douyin-local.api'
import { validProduct } from '@/api/accounts/douyin-product.validation'
import { useTransClient } from '@/app/i18n/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'

export { validProduct } from '@/api/accounts/douyin-product.validation'

export function ProductFields({ draft, onChange, required }: {
  draft?: ProductDraft
  onChange: (value?: ProductDraft) => void
  required?: boolean
}) {
  const { t } = useTransClient('douyinLocal')
  return (
    <div className="space-y-2">
      <label className="flex items-center gap-2 text-sm">
        {!required && <Switch checked={!!draft} onCheckedChange={on => onChange(on ? { link: '', title: '' } : undefined)} />}
        {t('product.enable')}
      </label>
      {draft && (
        <>
          <Input aria-label={t('product.link')} placeholder={t('product.link')} type="url" maxLength={2048} value={draft.link} onChange={e => onChange({ ...draft, link: e.target.value })} />
          <Input aria-label={t('product.title')} placeholder={t('product.title')} value={draft.title} onChange={e => onChange({ ...draft, title: e.target.value })} />
          {!validProduct(draft) && <p className="text-sm text-muted-foreground">{t('product.format')}</p>}
        </>
      )}
    </div>
  )
}

export function ProductResult({ job, disabled, perform }: {
  job: LocalJob
  disabled: boolean
  perform: (action: () => Promise<void>) => Promise<void>
}) {
  const { t } = useTransClient('douyinLocal')
  const [workUrl, setWorkUrl] = useState('')
  if (job.product_kind) return <TicketReceipt job={job} />
  if (!job.product_stage)
    return null
  function review(action: 'approve' | 'reject' | 'verify_live') {
    return perform(async () => {
      await localDouyin(`/jobs/${job.id}/product-review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, workUrl: workUrl.trim() }),
      })
    })
  }
  return (
    <div className="space-y-2">
      <p className="break-all">{[t('product.item'), job.product_title, job.product_link].join(' · ')}</p>
      <p>{t(`product.stages.${job.product_stage}`)}</p>
      {job.product_observed && <p className="break-words text-muted-foreground">{[t('product.observed'), job.product_observed].join(' · ')}</p>}
      {job.state === 'uploading' && job.product_stage === 'needs_review' && (
        <div className="flex flex-wrap gap-2">
          <Button size="sm" disabled={disabled} onClick={() => review('approve')}>{t('product.approve')}</Button>
          <Button size="sm" variant="outline" disabled={disabled} onClick={() => review('reject')}>{t('product.reject')}</Button>
        </div>
      )}
      {['submitted', 'unknown'].includes(job.state) && job.product_stage === 'attached' && (
        <div className="flex flex-wrap gap-2">
          <Input aria-label={t('product.workUrl')} placeholder={t('product.workUrl')} value={workUrl} onChange={e => setWorkUrl(e.target.value)} />
          <Button size="sm" variant="outline" disabled={disabled || !/^https:\/\/(?:www\.)?douyin\.com\/video\/\d{1,30}\/?$/.test(workUrl.trim())} onClick={() => review('verify_live')}>{t('product.verify')}</Button>
        </div>
      )}
      {job.product_work_url && <a className="underline" href={job.product_work_url} target="_blank" rel="noreferrer">{t('product.viewWork')}</a>}
    </div>
  )
}
