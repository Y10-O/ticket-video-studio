import type { LocalJob } from '@/api/accounts/douyin-local.api'
import { useTransClient } from '@/app/i18n/client'

export function TicketReceipt({ job }: { job: LocalJob }) {
  const { t } = useTransClient('douyinLocal')
  const stage = job.product_stage
  const message = stage === 'ticket_unavailable' ? 'ticket.unavailable'
    : stage === 'ticket_unverified' ? 'ticket.unverified'
      : stage === 'preview_matched' || stage === 'matched' ? 'ticket.matched'
        : stage ? `product.stages.${stage}` : `status.${job.state}`
  return <div role="status" className="space-y-1 break-words text-sm">
    <p>{[t(`ticket.${job.product_kind}`), job.product_title, job.product_date].filter(Boolean).join(' · ')}</p>
    <p>{t(message)}</p>
    {job.product_observed && <p className="whitespace-pre-line text-muted-foreground">{job.product_observed}</p>}
  </div>
}
