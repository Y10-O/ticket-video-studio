'use client'

import type { LocalDashboard, LocalJob } from '@/api/accounts/douyin-local.api'
import type channels from '@/app/config/social-channels.json'
import { useEffect, useRef, useState } from 'react'
import { localDouyin, startLocalChannelLogin } from '@/api/accounts/douyin-local.api'
import { useTransClient } from '@/app/i18n/client'
import { isChineseLanguage } from '@/app/i18n/languageConfig'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useGetClientLng } from '@/hooks/useSystem'

/** Connect one local account and identify the result by its login job, even when aliases match. */
export function LocalAccountConnection({ channel, accountId, onConnected }: {
  channel: typeof channels[number]
  accountId?: string
  onConnected: (id: string) => void
}) {
  const { t } = useTransClient('socialLocal')
  const { t: td } = useTransClient('douyinLocal')
  const lng = useGetClientLng()
  const [alias, setAlias] = useState('')
  const [jobId, setJobId] = useState('')
  const [job, setJob] = useState<LocalJob>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const locked = useRef(false)
  const isDouyin = channel.id === 'douyin'

  useEffect(() => {
    if (!jobId)
      return
    const controller = new AbortController()
    let timer: ReturnType<typeof setTimeout>
    async function refresh() {
      try {
        const response = await localDouyin(`/state?platform=${channel.id}`, { signal: controller.signal })
        const dashboard: LocalDashboard = await response.json()
        if (controller.signal.aborted)
          return
        const current = dashboard.jobs.find(item => item.id === jobId)
        setError('')
        setJob(current)
        if (current?.state === 'connected' && dashboard.accounts.some(a => a.id === current.account && a.ready)) {
          onConnected(current.account)
          return
        }
        if (!current || ['failed', 'expired', 'interrupted'].includes(current.state)) {
          setError('loginFailed')
          setJobId('')
          return
        }
      }
      catch {
        if (controller.signal.aborted)
          return
        setError('network')
      }
      timer = setTimeout(refresh, 2000)
    }
    void refresh()
    return () => { controller.abort(); clearTimeout(timer) }
  }, [channel.id, jobId, onConnected])

  async function submit(confirming = false) {
    if (locked.current || (!confirming && jobId))
      return
    locked.current = true
    setBusy(true)
    setError('')
    try {
      if (confirming) {
        await localDouyin(`/jobs/${jobId}/confirm`, { method: 'POST' })
        setJob(current => current && { ...current, state: 'confirmed' })
      }
      else {
        setJob(undefined)
        setJobId(await startLocalChannelLogin(channel.id, accountId, alias.trim()))
      }
    }
    catch (e) {
      setError(e instanceof Error && ['400', '401', '403', '404', '409'].includes(e.message) ? e.message : 'network')
    }
    finally {
      setBusy(false)
      locked.current = false
    }
  }

  return (
    <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); void submit() }}>
      <h3 className="font-semibold">
        {isChineseLanguage(lng) ? channel.zh : channel.en}
        {' '}
        ·
        {' '}
        {t('accounts')}
      </h3>
      <p className="text-sm text-muted-foreground">{t(`loginHint.${channel.login}`)}</p>
      {!isDouyin && !accountId && (
        <label className="grid gap-1 text-sm">
          {td('alias')}
          <Input required pattern={'.*\\S.*'} maxLength={60} value={alias} disabled={!!jobId} onChange={e => setAlias(e.target.value)} />
        </label>
      )}
      <Button type="submit" disabled={!!jobId} loading={busy}>{accountId ? t('relogin') : t('add')}</Button>
      {jobId && <p role="status" className="text-sm">{isDouyin ? td(`status.${job?.state || 'starting'}`) : t(`status.${job?.state || 'starting'}`, { defaultValue: td(`status.${job?.state || 'starting'}`) })}</p>}
      {job?.state === 'review' && <Button type="button" variant="outline" loading={busy} onClick={() => void submit(true)}>{t('confirm')}</Button>}
      {error && <p role="alert" className="text-sm text-destructive">{error === 'loginFailed' ? td('loginFailed') : td(`errors.${error}`)}</p>}
    </form>
  )
}
