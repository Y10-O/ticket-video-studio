/** 抖音多账号直播工作台。 */
'use client'

import type { LiveDashboard } from '@/api/accounts/live.types'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { getLiveDashboard } from '@/api/accounts/live.api'
import { useTransClient } from '@/app/i18n/client'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useGetClientLng } from '@/hooks/useSystem'
import { useUserStore } from '@/store/user'
import { navigateToLogin } from '@/utils/auth'
import { LiveAccountCard } from './LiveAccountCard'
import { PresenterForm } from './components/PresenterForm'

export default function LiveDashboardPage() {
  const { t, ready } = useTransClient(['account', 'route'])
  const lng = useGetClientLng()
  const token = useUserStore(s => s.token)
  const [snapshot, setSnapshot] = useState<{ owner: string, data: LiveDashboard }>()
  const [revision, setRevision] = useState(0)
  const [failed, setFailed] = useState(false)
  const data = snapshot?.owner === token ? snapshot?.data : undefined
  useEffect(() => {
    let gone = false
    let timer: ReturnType<typeof setTimeout>
    async function refresh() {
      if (!token) return
      try {
        const res = await getLiveDashboard()
        if (res?.code !== 0 || !res.data) throw new Error()
        if (!gone) { setSnapshot({ owner: token, data: res.data }); setFailed(false) }
      }
      catch { if (!gone) setFailed(true) }
      finally { if (!gone) timer = setTimeout(refresh, 2500) }
    }
    void refresh()
    return () => { gone = true; clearTimeout(timer) }
  }, [token, revision])
  if (!ready) return <Skeleton className="m-6 h-24" />
  return (
    <section className="mx-auto max-w-5xl space-y-5 p-5 md:p-8">
      <h1 className="text-2xl font-semibold">{t('route:liveMatrix')}</h1>
      {!token && <div className="space-y-3">
        <p>{t('directory.signInHint')}</p>
        <Button onClick={() => navigateToLogin()}>{t('directory.signIn')}</Button>
      </div>}
      {failed && <p role="alert">{t('live.loadError')}</p>}
      {token && !data && !failed && <Skeleton className="h-28" />}
      {data && <>
        <PresenterForm key={token} />
        <datalist id="presenter-voices">
          <option value="zh-CN-XiaoyiNeural">晓伊</option>
          <option value="zh-CN-XiaoxiaoNeural">晓晓</option>
          <option value="zh-CN-YunxiNeural">云希</option>
          <option value="windows">Windows</option>
        </datalist>
        {!data.available && <p role="status">{t('live.unavailable')}</p>}
        {data.accounts.length > 0
          ? <p className="text-sm text-muted-foreground">{t('live.warmupHint')}</p>
          : <div className="space-y-3">
              <p>{t('live.noAccounts')}</p>
              <Button asChild variant="outline"><Link href={`/${lng}/accounts/channels?platform=douyin`}>{t('route:publishingChannels')}</Link></Button>
            </div>}
        <div className="grid gap-4 md:grid-cols-2">
          {data.accounts.map(account => <LiveAccountCard key={account.id} account={account}
            available={data.available} session={data.sessions.find(s => s.accountId === account.id && s.active)}
            refresh={() => setRevision(v => v + 1)} />)}
        </div>
        <h2 className="text-lg font-semibold">{t('live.history')}</h2>
        <ul className="divide-y rounded-md border px-4">
          {data.sessions.slice(0, 40).map(s => <li className="flex flex-wrap justify-between gap-2 py-3 text-sm" key={s.id}>
            <span>{s.nickname} · {s.mode === 'rehearsal' ? t('live.localOnly') : t('live.stream')} · {t(`live.${s.phase}`)}</span>
            <time dateTime={s.createdAt}>{new Date(s.createdAt).toLocaleString()}</time>
          </li>)}
          {!data.sessions.length && <li className="py-3 text-muted-foreground">{t('live.emptyHistory')}</li>}
        </ul>
      </>}
    </section>
  )
}
