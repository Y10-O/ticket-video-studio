'use client'

import type { LocalPublishRow } from '@/api/accounts/douyin-local.api'
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileVideo,
  HelpCircle,
  Loader2,
  RefreshCw,
  SearchCheck,
  User,
} from 'lucide-react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { getLocalPublishHistory, localDouyin } from '@/api/accounts/douyin-local.api'
import { useTransClient } from '@/app/i18n/client'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Pagination } from '@/components/ui/pagination'
import { Skeleton } from '@/components/ui/skeleton'
import { useUserStore } from '@/store/user'
import { cn } from '@/utils/className'

function getLocalStateStyle(state: string) {
  switch (state) {
    case 'submitted':
      return {
        badgeClass: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
        Icon: CheckCircle2,
        spin: false,
      }
    case 'receiving':
    case 'uploading':
    case 'submitting':
      return {
        badgeClass: 'border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-400',
        Icon: Loader2,
        spin: true,
      }
    case 'unknown':
    case 'interrupted':
      return {
        badgeClass: 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300',
        Icon: HelpCircle,
        spin: false,
      }
    case 'failed':
    case 'expired':
      return {
        badgeClass: 'border-destructive/30 bg-destructive/10 text-destructive',
        Icon: AlertCircle,
        spin: false,
      }
    default:
      return {
        badgeClass: 'border-border bg-muted text-muted-foreground',
        Icon: Clock,
        spin: false,
      }
  }
}

function getPlatformStateStyle(platformState: string) {
  switch (platformState) {
    case 'listed':
      return 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
    case 'reviewing':
      return 'border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-400'
    case 'restricted':
    case 'deleted':
      return 'border-destructive/30 bg-destructive/10 text-destructive'
    case 'private':
    default:
      return 'border-border bg-muted/60 text-muted-foreground'
  }
}

export function LocalPublishHistory() {
  const token = useUserStore(state => state.token)
  const { t } = useTransClient('douyinLocal')
  return token ? (
    <HistoryList key={token} />
  ) : (
    <div className="mx-auto w-full max-w-6xl px-4 py-12">
      <div role="status" className="flex items-center gap-2 rounded-lg border bg-card p-4 text-sm text-muted-foreground">
        <AlertCircle className="h-4 w-4 shrink-0" />
        <span>{t('errors.401')}</span>
      </div>
    </div>
  )
}

function HistoryList() {
  const { t, i18n } = useTransClient('douyinLocal')
  const { t: ts } = useTransClient('socialLocal')
  const { lng } = useParams<{ lng: string }>()
  const [page, setPage] = useState(1)
  const [revision, setRevision] = useState(0)
  const [data, setData] = useState<{ items: LocalPublishRow[], total: number, legacy: boolean }>()
  const [error, setError] = useState('')
  const [checking, setChecking] = useState('')
  const [isRefreshing, setIsRefreshing] = useState(false)
  const checkLock = useRef(false)

  useEffect(() => {
    const controller = new AbortController()
    let timer: ReturnType<typeof setTimeout>
    async function load() {
      try {
        const next = await getLocalPublishHistory(page, controller.signal)
        if (controller.signal.aborted)
          return
        if (page > 1 && !next.items.length)
          setPage(Math.max(1, Math.ceil(next.total / 20)))
        setData(next)
        setError('')
      }
      catch {
        if (!controller.signal.aborted)
          setError('errors.offline')
      }
      finally {
        if (!controller.signal.aborted) {
          setIsRefreshing(false)
          timer = setTimeout(load, 5000)
        }
      }
    }
    void load()
    return () => {
      controller.abort()
      clearTimeout(timer)
    }
  }, [page, revision])

  const [checkError, setCheckError] = useState('')

  async function check(id: string) {
    if (checkLock.current)
      return
    checkLock.current = true
    setChecking(id)
    setCheckError('')
    try {
      await localDouyin(`/publish-history/${id}/check`, { method: 'POST' })
      setRevision(n => n + 1)
    }
    catch (e) {
      setCheckError(e instanceof Error && e.message === '409' ? 'history.busy' : 'errors.network')
    }
    finally {
      checkLock.current = false
      setChecking('')
    }
  }

  function handleManualRefresh() {
    setIsRefreshing(true)
    setRevision(n => n + 1)
  }

  function getStateShortLabel(state: string) {
    if (state === 'submitted' || state === 'unknown')
      return ts(`calendar.state.${state}`)
    return state
  }

  const date = (seconds: number) => new Date(seconds * 1000).toLocaleString(i18n.language)
  const douyinLocalHref = `/${lng}/accounts/douyin-local`

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 space-y-5 px-4 py-6">
      {/* 顶部概览与操作栏 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h2 className="text-lg font-semibold text-foreground">{t('history.title')}</h2>
          {typeof data?.total === 'number' && (
            <Badge variant="secondary" className="font-normal">
              {data.total}
            </Badge>
          )}
          {!error && data && (
            <span
              className="inline-block h-2 w-2 rounded-full bg-emerald-500 animate-pulse"
              aria-hidden="true"
            />
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleManualRefresh}
            disabled={isRefreshing}
            className="h-8 w-8 p-0"
          >
            <RefreshCw className={cn('h-3.5 w-3.5', isRefreshing && 'animate-spin')} />
          </Button>
          <Button asChild variant="default" size="sm" className="gap-1.5">
            <Link href={douyinLocalHref}>
              <FileVideo className="h-3.5 w-3.5" />
              <span>{t('nav')}</span>
            </Link>
          </Button>
        </div>
      </div>

      {/* 旧版服务重启提示 */}
      {data?.legacy && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-300"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{t('history.restart')}</p>
        </div>
      )}

      {/* 离线或查询异常提示 */}
      {(error || checkError) && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{t(error || checkError)}</p>
        </div>
      )}

      {/* 加载骨架屏 */}
      {!data && !error && (
        <div role="status" aria-label={t('history.loading')} className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="space-y-3 rounded-xl border bg-card p-4 sm:p-5">
              <div className="flex items-start justify-between gap-4">
                <Skeleton className="h-5 w-2/5" />
                <Skeleton className="h-5 w-24 rounded-full" />
              </div>
              <Skeleton className="h-4 w-3/5" />
              <div className="flex items-center gap-4 pt-1">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-3.5 w-36" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 空状态 */}
      {data?.total === 0 && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed bg-card/50 px-6 py-16 text-center">
          <FileVideo className="mb-3 h-12 w-12 text-muted-foreground/40" />
          <p className="mb-4 text-sm text-muted-foreground">{t('history.empty')}</p>
          <Button asChild size="sm">
            <Link href={douyinLocalHref}>{t('nav')}</Link>
          </Button>
        </div>
      )}

      {/* 发布记录列表 */}
      {!!data?.items.length && (
        <div className="space-y-3">
          {data.items.map((row) => {
            const stateStyle = getLocalStateStyle(row.state)
            const StateIcon = stateStyle.Icon
            const hasValidWorkId = Boolean(row.work_id && /^\d{1,30}$/.test(row.work_id))
            const canCheck = !data.legacy && ['submitted', 'unknown'].includes(row.state)
            const statusText = t(row.state === 'unknown' && row.work_id ? 'history.noAck' : `status.${row.state}`)

            return (
              <article
                key={row.id}
                className="rounded-xl border bg-card p-4 transition-colors hover:border-border/80 sm:p-5"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  {/* 左侧主信息 */}
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="break-words text-base font-semibold text-foreground">
                        {row.title}
                      </h3>
                      <Badge
                        variant="outline"
                        className={cn('gap-1 font-normal', stateStyle.badgeClass)}
                      >
                        <StateIcon className={cn('h-3 w-3', stateStyle.spin && 'animate-spin')} />
                        <span>{getStateShortLabel(row.state)}</span>
                      </Badge>
                      {row.platform_state && (
                        <Badge
                          variant="outline"
                          className={cn('font-normal', getPlatformStateStyle(row.platform_state))}
                        >
                          {ts(`calendar.state.${row.platform_state}`, {
                            defaultValue: t(`history.platform.${row.platform_state}`),
                          })}
                        </Badge>
                      )}
                    </div>

                    <p className="text-sm text-muted-foreground">
                      {statusText}
                      {row.platform_state ? ` · ${t(`history.platform.${row.platform_state}`)}` : ''}
                    </p>

                    {row.check_result && row.check_result !== 'matched' && (
                      <div
                        role="status"
                        className="inline-flex items-center gap-1.5 rounded-md bg-amber-500/10 px-2.5 py-1 text-xs text-amber-700 dark:text-amber-300"
                      >
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                        <span>{t(`history.result.${row.check_result}`)}</span>
                      </div>
                    )}

                    {/* 元信息 */}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <User className="h-3.5 w-3.5" />
                        <span>{row.alias || '-'}</span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        <span>{date(row.created)}</span>
                      </span>
                      {row.checked_at && (
                        <span className="inline-flex items-center gap-1">
                          <SearchCheck className="h-3.5 w-3.5" />
                          <span>{t('history.checked', { time: date(row.checked_at) })}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* 右侧操作按钮 */}
                  {(hasValidWorkId || canCheck) && (
                    <div className="flex shrink-0 flex-wrap items-center gap-2 sm:pt-0.5">
                      {hasValidWorkId && (
                        <Button asChild size="sm" variant="secondary" className="gap-1.5">
                          <a
                            href={`https://www.douyin.com/video/${row.work_id}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <span>{t('history.work')}</span>
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </Button>
                      )}
                      {canCheck && (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={!!checking}
                          onClick={() => check(row.id)}
                          className="gap-1.5"
                        >
                          {checking === row.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <SearchCheck className="h-3.5 w-3.5" />
                          )}
                          <span>{t(checking === row.id ? 'history.checking' : 'history.check')}</span>
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}

      {data && data.total > 20 && (
        <div className="pt-2">
          <Pagination current={page} total={data.total} pageSize={20} onChange={setPage} />
        </div>
      )}
    </main>
  )
}
