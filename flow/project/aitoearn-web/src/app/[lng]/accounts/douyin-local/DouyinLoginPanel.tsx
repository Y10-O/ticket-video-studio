'use client'

import type { LocalDashboard } from '@/api/accounts/douyin-local.api'
import { useEffect } from 'react'
import { useTransClient } from '@/app/i18n/client'
import { Button } from '@/components/ui/button'

export function DouyinLoginPanel({ data, jobId, disabled, onScan, onConnected }: {
  data: LocalDashboard
  jobId: string
  disabled: boolean
  onScan: () => void
  onConnected: (account: string) => void
}) {
  const { t } = useTransClient('douyinLocal')
  const job = data.jobs.find(item => item.id === jobId && item.kind === 'login')
  const account = job?.state === 'connected' ? data.accounts.find(item => item.id === job.account) : undefined
  const connected = account?.id
  useEffect(() => {
    if (connected)
      onConnected(connected)
  }, [connected, jobId, onConnected])
  return (
    <>
      <Button type="button" disabled={disabled} onClick={onScan}>{t('add')}</Button>
      <p role="status" className="text-sm">
        {account ? t('connectedAs', { name: account.alias }) : job ? t(job.state === 'failed' ? 'loginFailed' : `status.${job.state}`) : t(jobId ? 'loginRequested' : 'scanHint')}
      </p>
    </>
  )
}
