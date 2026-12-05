import type { LocalJob } from '@/api/accounts/douyin-local.api'
import type { PubItem } from '../publishDialog.type'
import { useState } from 'react'
import { validTicket } from '@/api/accounts/douyin-ticket'
import { useTransClient } from '@/app/i18n/client'
import { Button } from '@/components/ui/button'
import { observeLocalPublish, submitLocalItem } from '../localPublish'

import { TicketReceipt } from './TicketReceipt'

export function TicketPreview({ item }: { item: PubItem }) {
  const { t } = useTransClient('douyinLocal')
  const [busy, setBusy] = useState(false)
  const [job, setJob] = useState<LocalJob>()
  const [error, setError] = useState('')
  async function preview() {
    setBusy(true)
    setJob(undefined)
    setError('')
    try {
      const id = await submitLocalItem(item, undefined, 'preview')
      const result = await observeLocalPublish(id, 'douyin', setJob)
      if (!result || result.state !== 'previewed') setError('ticket.failed')
    }
    catch (cause) {
      setError(cause instanceof Error && cause.message === 'ticketEndpoint' ? 'errors.ticketEndpoint' : 'ticket.failed')
    }
    finally { setBusy(false) }
  }
  return <>
    <Button type="button" variant="outline" disabled={busy || !item.params.localTicket || !validTicket(item.params.localTicket)} onClick={() => void preview()}>
      {t(busy ? 'ticket.previewing' : 'ticket.preview')}
    </Button>
    {job?.product_kind && <TicketReceipt job={job} />}
    {error && <p role="alert">{t(error)}</p>}
  </>
}
