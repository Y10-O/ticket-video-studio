'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { localDouyin } from '@/api/accounts/douyin-local.api'
import { ProductResult } from '@/app/[lng]/accounts/douyin-local/ProductControls'
import { useTransClient } from '@/app/i18n/client'
import { Button } from '@/components/ui/button'
import { useUserStore } from '@/store/user'

interface HistoryItem {
  id: string
  kind: 'ai' | 'publish'
  createdAt: string
  title?: string
  alias?: string
  accountType?: string
  state?: string
  status?: number | string
  workLink?: string
  dataId?: string
  localId?: string
  platform?: string
  workType?: string
  platformState?: string
  checkedAt?: number
  localAccount?: string
  productKind?: 'mini_program' | 'life_product'
  productDate?: string
  productLink?: string
  productTitle?: string
  productStage?: string
  productObserved?: string
  productWorkUrl?: string
}

export function UnifiedHistory({ view }: { view: 'all' | 'publish' }) {
  const { lng } = useParams()
  const { t } = useTransClient('douyinLocal')
  const { t: chat } = useTransClient('chat')
  const token = useUserStore(s => s.token)
  const [page, setPage] = useState(1)
  const [version, setVersion] = useState(0)
  const [data, setData] = useState<{ items: HistoryItem[], total: number }>()
  const [error, setError] = useState('')
  const [checking, setChecking] = useState('')
  useEffect(() => setData(undefined), [page, token, view])

  useEffect(() => {
    const controller = new AbortController()
    if (!token) return
    setError('')
    localDouyin(`/history?view=${view}&page=${page}`, { signal: controller.signal })
      .then(r => r.json()).then(value => { if (!controller.signal.aborted) setData(value) })
      .catch(() => { if (!controller.signal.aborted) setError('errors.network') })
    return () => controller.abort()
  }, [page, view, version, token])
  const hasActiveLocalJobs = data?.items.some(item => ['scheduled', 'receiving', 'uploading', 'submitting'].includes(item.state || ''))
  useEffect(() => {
    if (!hasActiveLocalJobs) return
    const timer = setInterval(() => setVersion(v => v + 1), 5000)
    return () => clearInterval(timer)
  }, [hasActiveLocalJobs])

  async function check(id: string) {
    setChecking(id)
    try {
      const result = await (await localDouyin(`/publish-history/${id}/check`, { method: 'POST' })).json()
      if (result.result === 'matched') setVersion(v => v + 1)
      else setError(`history.result.${result.result}`)
    }
    catch { setError('errors.network') }
    finally { setChecking('') }
  }
  function statusLabel(item: HistoryItem) {
    if (item.kind === 'ai') {
      if (item.status === 'aborted') return t('detail.task.native_9')
      const key = item.status === 'error' ? 'failed' : item.status === 'requires_action' ? 'requiresAction' : item.status
      return key ? chat(`task.status.${key}`, { defaultValue: String(key) }) : ''
    }
    if (item.state) return t(`detail.task.${item.state}`, { defaultValue: item.state })
    return item.status != null ? t(`detail.task.native_${item.status}`, { defaultValue: String(item.status) }) : ''
  }
  return (
    <section className="mx-auto w-full max-w-5xl space-y-4 p-4">
      <Button variant="outline" onClick={() => setVersion(v => v + 1)}>{t('unified.refresh')}</Button>
      {error && <p role="alert">{t(error)}</p>}
      {!data && !error && <p role="status">{t('history.loading')}</p>}
      {data?.total === 0 && <p>{t('unified.empty')}</p>}
      <ul className="divide-y divide-border">
        {data?.items.map(item => (
          <li key={item.kind + item.id} className="space-y-1 py-3">
            <div className="flex flex-wrap justify-between gap-2">
              {item.kind === 'ai'
                ? <Link className="font-medium underline" href={`/${lng}/chat/${item.id}`}>{item.title || t('history.ai')}</Link>
                : <strong>{item.title || t('unified.publish')}</strong>}
              <time className="text-sm text-muted-foreground">{new Date(item.createdAt).toLocaleString(String(lng))}</time>
            </div>
            <p className="text-sm text-muted-foreground">
              {[item.kind === 'ai' ? t('history.ai') : t('unified.publish'), item.alias, item.platform || item.accountType,
                statusLabel(item), item.platformState && t(`history.platform.${item.platformState}`, { defaultValue: item.platformState })].filter(Boolean).join(' · ')}
            </p>
            {item.productStage && item.localId && item.localAccount && (
              <ProductResult job={{
                id: item.localId, account: item.localAccount, kind: 'video', state: item.state || '', title: item.title || '',
                created: Date.parse(item.createdAt) / 1000, product_link: item.productLink, product_title: item.productTitle,
                product_kind: item.productKind, product_date: item.productDate,
                product_stage: item.productStage, product_observed: item.productObserved, product_work_url: item.productWorkUrl,
              }} disabled={!!checking} perform={async (send) => {
                setChecking(item.localId!)
                try { await send(); setVersion(v => v + 1) }
                catch { setError('errors.network') }
                finally { setChecking('') }
              }} />
            )}
            {item.dataId && <p className="text-sm">ID {item.dataId}</p>}
            {item.checkedAt && <p className="text-sm">{t('history.checked', { time: new Date(item.checkedAt * 1000).toLocaleString(String(lng)) })}</p>}
            {item.workLink && /^https?:\/\//i.test(item.workLink) && <a className="mr-4 text-sm underline" href={item.workLink} target="_blank" rel="noreferrer">{t('unified.work')}</a>}
            {item.platform === 'douyin' && item.localId && item.workType === 'video' && ['submitted', 'unknown'].includes(item.state || '')
              && <Button variant="outline" size="sm" disabled={!!checking} onClick={() => check(item.localId!)}>{t(checking === item.localId ? 'history.checking' : 'history.check')}</Button>}
          </li>
        ))}
      </ul>
      {data && data.total > 20 && <div className="flex justify-center gap-3"><Button variant="outline" disabled={page === 1} onClick={() => setPage(p => p - 1)}>‹</Button><span>{page} / {Math.ceil(data.total / 20)}</span><Button variant="outline" disabled={page * 20 >= data.total} onClick={() => setPage(p => p + 1)}>›</Button></div>}
    </section>
  )
}
