'use client'

import type { DirectoryRow } from '../hooks/useChannelDirectory'
import type { AccountVideo, AccountVideoTask, WorkFilter } from '@/api/accounts/douyin-video.api'
import {
  ChevronRight,
  ExternalLink,
  Film,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Play,
  QrCode,
  RefreshCw,
  Share2,
  Trash2,
  Upload,
} from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { localDouyin } from '@/api/accounts/douyin-local.api'
import { readAccountWorks, readLocalAccountTasks, readNativeAccountTasks } from '@/api/accounts/douyin-video.api'
import { useTransClient } from '@/app/i18n/client'
import { useChannelManagerStore } from '@/components/ChannelManager/channelManagerStore'
import { OssImage } from '@/components/common/OssImage'
import { PlatformIcon } from '@/components/common/PlatformIcon'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useGetClientLng } from '@/hooks/useSystem'
import { isPlatType } from '@/store/platformMetadata/utils'
import { cn } from '@/utils/className'
import { formatDate } from '@/utils/format'

function getWorkStateStyle(state: string) {
  switch (state) {
    case 'published':
      return 'border-success/25 bg-success/10 text-success'
    case 'reviewing':
    case 'scheduled':
      return 'border-warning/25 bg-warning/10 text-warning'
    case 'restricted':
    case 'deleted':
      return 'border-destructive/25 bg-destructive/10 text-destructive'
    default:
      return 'border-border bg-muted text-muted-foreground'
  }
}

function getTaskStateStyle(state: string) {
  if (['submitted', 'native_1'].includes(state))
    return 'border-success/25 bg-success/10 text-success'
  if (['failed', 'expired', 'interrupted', 'native_5', 'native_-1'].includes(state))
    return 'border-destructive/25 bg-destructive/10 text-destructive'
  if (['scheduled', 'uploading', 'submitting', 'receiving', 'starting', 'native_0', 'native_2', 'native_4', 'native_6', 'native_7', 'native_8'].includes(state))
    return 'border-warning/25 bg-warning/10 text-warning'
  return 'border-border bg-muted text-muted-foreground'
}

function WorkLink({ url, compact = false }: { url: string, compact?: boolean }) {
  const { t } = useTransClient('douyinLocal')
  return (
    <Button asChild size="sm" variant={compact ? 'link' : 'outline'} className={cn(compact ? 'h-auto px-0 text-xs' : 'h-8 gap-1.5 text-xs')}>
      <a href={url} target="_blank" rel="noreferrer">
        {t('history.work')}
        <ExternalLink className="size-3.5" />
      </a>
    </Button>
  )
}

function TaskDetail({ task, local, onChecked }: { task: AccountVideoTask, local: boolean, onChecked?: () => void }) {
  const { t } = useTransClient('douyinLocal')
  const [checking, setChecking] = useState(false)
  const [feedback, setFeedback] = useState('')
  const submitted = task.submitted_at || task.submit_time
  const link = task.workUrl || (task.work_id && /^\d{1,30}$/.test(task.work_id) && ['listed', 'published'].includes(task.platform_state || '') ? `https://www.douyin.com/video/${task.work_id}` : '')
  async function check() {
    setChecking(true)
    setFeedback('')
    try {
      const response = await localDouyin(`/publish-history/${encodeURIComponent(task.id)}/check`, { method: 'POST' })
      const { result } = await response.json()
      setFeedback(result === 'matched' ? 'detail.matched' : `history.result.${result}`)
      onChecked?.()
    }
    catch (error) {
      setFeedback(error instanceof Error && error.message === '409' ? 'history.busy' : 'errors.offline')
    }
    finally { setChecking(false) }
  }
  return (
    <div className="mt-2 space-y-2.5 rounded-lg border border-border/60 bg-muted/35 p-3 text-xs">
      <dl className="grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
        <div className="flex flex-wrap items-baseline gap-1.5">
          <dt className="shrink-0 text-muted-foreground">
            {t('detail.taskId')}
            :
          </dt>
          <dd className="break-all font-mono text-[11px] text-foreground/90">{task.id}</dd>
        </div>
        {task.work_id && (
          <div className="flex flex-wrap items-baseline gap-1.5">
            <dt className="shrink-0 text-muted-foreground">
              {t('detail.workId')}
              :
            </dt>
            <dd className="break-all font-mono text-[11px] text-foreground/90">{task.work_id}</dd>
          </div>
        )}
        {task.created > 0 && (
          <div className="flex flex-wrap items-baseline gap-1.5">
            <dt className="shrink-0 text-muted-foreground">
              {t('detail.created')}
              :
            </dt>
            <dd className="tabular-nums text-foreground/90">{formatDate(task.created * 1000)}</dd>
          </div>
        )}
        {submitted && (
          <div className="flex flex-wrap items-baseline gap-1.5">
            <dt className="shrink-0 text-muted-foreground">
              {t('detail.submittedAt')}
              :
            </dt>
            <dd className="tabular-nums text-foreground/90">{formatDate(submitted * 1000)}</dd>
          </div>
        )}
      </dl>
      {(task.platform_state || task.checked_at) && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border/50 pt-2 text-muted-foreground">
          {task.platform_state && <span className="text-foreground/85">{t(`history.platform.${task.platform_state}`, { defaultValue: t('detail.state.unknown') })}</span>}
          {task.checked_at && <span className="tabular-nums">{t('history.checked', { time: formatDate(task.checked_at * 1000) })}</span>}
        </div>
      )}
      {task.error && <p className="rounded-md bg-destructive/10 px-2.5 py-1.5 text-destructive">{task.error}</p>}
      {(link || (local && onChecked && ['submitted', 'unknown'].includes(task.state))) && (
        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          {link && <WorkLink url={link} compact />}
          {local && onChecked && ['submitted', 'unknown'].includes(task.state) && (
            <Button size="sm" variant="outline" className="h-7 text-xs" onClick={check} disabled={checking}>
              {t(checking ? 'history.checking' : 'history.check')}
            </Button>
          )}
        </div>
      )}
      {feedback && <p role="status" className="text-muted-foreground">{t(feedback)}</p>}
    </div>
  )
}

function StateFilter<T extends string>({ values, value, onChange, group }: { values: readonly T[], value: T, onChange: (v: T) => void, group: string }) {
  const { t } = useTransClient('douyinLocal')
  return (
    <Select
      value={value}
      onValueChange={(v) => {
        const selected = values.find(option => option === v)
        if (selected)
          onChange(selected)
      }}
    >
      <SelectTrigger className="h-9 w-auto min-w-[7rem] gap-2 text-xs sm:text-sm" aria-label={t('detail.filter')}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {values.map(v => (
          <SelectItem key={v} value={v}>
            {t(v === 'all' ? 'unified.all' : `detail.${group}.${v}`)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

function WorksPage({
  account,
  filter,
  refreshVersion,
  reconnect,
  onLoginRequired,
  onStatusChange,
}: {
  account: DirectoryRow
  filter: WorkFilter
  refreshVersion: number
  reconnect: () => void
  onLoginRequired: (expired: boolean) => void
  onStatusChange: (status: { loading: boolean, checked: number }) => void
}) {
  const { t } = useTransClient('douyinLocal')
  const [items, setItems] = useState<AccountVideo[]>([])
  const [next, setNext] = useState<string | null>(null)
  const [request, setRequest] = useState({ cursor: '0', version: refreshVersion })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const cursors = useRef(new Set<string>())
  const dialogOpen = useChannelManagerStore(s => s.open)

  useEffect(() => {
    setRequest(prev => (prev.version === refreshVersion ? prev : { cursor: '0', version: refreshVersion }))
  }, [refreshVersion])

  useEffect(() => {
    if (dialogOpen)
      return
    const ctrl = new AbortController()
    setLoading(true)
    onStatusChange({ loading: true, checked: 0 })
    setError('')
    if (!account.ready) {
      setError('login_required')
      setLoading(false)
      onStatusChange({ loading: false, checked: 0 })
      return
    }
    readAccountWorks(account.id, filter, request.cursor, ctrl.signal).then((page) => {
      if (ctrl.signal.aborted)
        return
      if (page.result !== 'ok') {
        if (page.result === 'login_required')
          onLoginRequired(true)
        setError(page.result)
        return
      }
      onLoginRequired(false)
      if (request.cursor === '0')
        cursors.current.clear()
      cursors.current.add(request.cursor)
      if (page.nextCursor && cursors.current.has(page.nextCursor)) {
        setNext(null)
        setError('unavailable')
        return
      }
      setItems(previous => [...new Map([...(request.cursor === '0' ? [] : previous), ...page.items].map(work => [work.id, work])).values()]
        .sort((a, b) => (b.time ?? 0) - (a.time ?? 0) || b.id.localeCompare(a.id)))
      setNext(page.nextCursor)
      const now = Date.now()
      onStatusChange({ loading: false, checked: now })
    }).catch((err) => {
      if (!ctrl.signal.aborted)
        setError(err instanceof TypeError ? 'offline' : 'unavailable')
    }).finally(() => {
      if (!ctrl.signal.aborted) {
        setLoading(false)
      }
    })
    return () => ctrl.abort()
  }, [account.id, account.ready, filter, request, dialogOpen, onLoginRequired, onStatusChange])

  return (
    <div className="space-y-3">
      {loading && !items.length && (
        <div role="status" className="rounded-xl border border-border/60 bg-card/60 px-4 py-8 text-center text-sm text-muted-foreground">
          {t('detail.loading')}
        </div>
      )}
      {error && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/25 bg-destructive/5 px-4 py-3 text-sm">
          <p className="text-foreground/90">{t(error === 'offline' ? 'errors.offline' : `history.result.${error}`)}</p>
          {error === 'login_required'
            ? <Button size="sm" onClick={reconnect}>{t('scanAgain')}</Button>
            : <Button size="sm" variant="outline" onClick={() => setRequest({ ...request })}>{t('detail.retry')}</Button>}
        </div>
      )}
      {!loading && !error && !items.length && !next && (
        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border/80 bg-muted/20 px-4 py-12 text-center">
          <Film className="size-8 text-muted-foreground/50" aria-hidden="true" />
          <p className="text-sm text-muted-foreground">{t(filter === 'published' ? 'detail.noPublished' : 'detail.empty')}</p>
        </div>
      )}
      {items.length > 0 && (
        <ul className="space-y-2.5">
          {items.map((work) => {
            const workUrl = work.state === 'published' ? `https://www.douyin.com/video/${work.id}` : ''
            const metrics = [
              { key: 'plays', icon: Play, label: t('detail.plays'), value: work.plays?.toLocaleString() ?? '—' },
              { key: 'likes', icon: Heart, label: t('detail.likes'), value: work.likes?.toLocaleString() ?? '—' },
              { key: 'comments', icon: MessageCircle, label: t('detail.comments'), value: work.comments?.toLocaleString() ?? '—' },
              { key: 'shares', icon: Share2, label: t('detail.shares'), value: work.shares?.toLocaleString() ?? '—' },
            ]
            return (
              <li
                key={work.id}
                className="rounded-xl border border-border/70 bg-card p-3.5 transition-colors hover:border-border sm:p-4"
              >
                <div className="flex items-start gap-3.5 sm:gap-4">
                  {work.cover ? (
                    workUrl ? (
                      <a href={workUrl} target="_blank" rel="noreferrer" className="group relative block shrink-0 overflow-hidden rounded-lg border border-border/50 shadow-xs">
                        <OssImage src={work.cover} alt="" width={68} height={90} unoptimized className="h-[90px] w-[68px] object-cover transition-transform duration-200 group-hover:scale-105" />
                        <span className="absolute inset-0 flex items-center justify-center bg-black/0 text-white opacity-0 transition-all group-hover:bg-black/30 group-hover:opacity-100">
                          <ExternalLink className="size-4" />
                        </span>
                      </a>
                    ) : (
                      <OssImage src={work.cover} alt="" width={68} height={90} unoptimized className="h-[90px] w-[68px] shrink-0 rounded-lg border border-border/50 object-cover shadow-xs" />
                    )
                  ) : (
                    <div aria-hidden="true" className="grid h-[90px] w-[68px] shrink-0 place-items-center rounded-lg border border-border/50 bg-muted text-muted-foreground">
                      <Film size={20} />
                    </div>
                  )}

                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 space-y-1">
                        <h3 className="line-clamp-2 break-words text-[15px] font-semibold leading-snug text-foreground">
                          {work.title || t('detail.untitled')}
                        </h3>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          <Badge variant="outline" className={cn('h-5 rounded-full px-2 py-0 text-[11px] font-medium', getWorkStateStyle(work.state))}>
                            {t(`detail.state.${work.state}`)}
                          </Badge>
                          {work.time && (
                            <span className="tabular-nums">
                              {work.state === 'scheduled' ? `${t('detail.planned')} ` : ''}
                              {formatDate(work.time * 1000)}
                            </span>
                          )}
                        </div>
                      </div>
                      {workUrl && (
                        <div className="shrink-0">
                          <WorkLink url={workUrl} />
                        </div>
                      )}
                    </div>

                    <div
                      className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5 text-xs text-muted-foreground"
                      aria-label={t('detail.stats', {
                        plays: work.plays?.toLocaleString() ?? '—',
                        likes: work.likes?.toLocaleString() ?? '—',
                        comments: work.comments?.toLocaleString() ?? '—',
                        shares: work.shares?.toLocaleString() ?? '—',
                      })}
                    >
                      {metrics.map(({ key, icon: Icon, label, value }) => (
                        <span key={key} className="inline-flex items-center gap-1" title={label}>
                          <Icon className="size-3.5 text-muted-foreground/75" aria-hidden="true" />
                          <span>{label}</span>
                          <strong className="font-medium tabular-nums text-foreground/90">{value}</strong>
                        </span>
                      ))}
                    </div>

                    <div className="pt-0.5">
                      {work.task ? (
                        <details className="group">
                          <summary className="inline-flex cursor-pointer list-none items-center gap-1 rounded-md py-0.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground [&::-webkit-details-marker]:hidden">
                            <ChevronRight className="size-3.5 shrink-0 transition-transform group-open:rotate-90" />
                            <span>{t('detail.linkedTask')}</span>
                            <Badge variant="outline" className={cn('ml-1 h-4 rounded px-1.5 py-0 text-[10px] font-normal', getTaskStateStyle(work.task.state))}>
                              {t(`detail.task.${work.task.state}`, { defaultValue: work.task.state })}
                            </Badge>
                          </summary>
                          <TaskDetail task={work.task} local />
                        </details>
                      ) : (
                        <span className="text-xs text-muted-foreground/75">{t('detail.unlinked')}</span>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
      {next && !error && (
        <div className="flex justify-center pt-1">
          <Button size="sm" variant="outline" disabled={loading} onClick={() => setRequest({ cursor: next, version: refreshVersion })}>
            {t('detail.more')}
          </Button>
        </div>
      )}
    </div>
  )
}

function AccountTasks({
  account,
  filter,
  page,
  setPage,
  refreshVersion,
  onRefresh,
}: {
  account: DirectoryRow
  filter: string
  page: number
  setPage: (updater: (p: number) => number) => void
  refreshVersion: number
  onRefresh: () => void
}) {
  const { t } = useTransClient('douyinLocal')
  const local = account.connection.kind === 'local'
  const [result, setResult] = useState<{ items: AccountVideoTask[], total: number }>()
  const [error, setError] = useState(false)
  const queryPage = local ? page : 1
  const [resultKey, setResultKey] = useState('')
  const queryKey = `${queryPage}/${filter}/${refreshVersion}`
  useEffect(() => {
    const ctrl = new AbortController()
    setError(false)
    const load = local ? readLocalAccountTasks(account.id, queryPage, filter, ctrl.signal)
      : readNativeAccountTasks(account.id).then(items => ({ items, total: items.length }))
    load.then((data) => {
      if (!ctrl.signal.aborted) {
        setResult(data)
        setResultKey(queryKey)
      }
    }).catch(() => {
      if (!ctrl.signal.aborted)
        setError(true)
    })
    return () => ctrl.abort()
  }, [account.id, local, queryPage, queryKey, filter, refreshVersion])
  const current = resultKey === queryKey ? result : undefined
  const items = local ? current?.items : current?.items.slice((page - 1) * 20, page * 20)
  return (
    <div className="space-y-3">
      {error ? (
        <div role="alert" className="rounded-xl border border-destructive/25 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {t(local ? 'errors.offline' : 'detail.taskError')}
        </div>
      ) : !current ? (
        <div role="status" className="rounded-xl border border-border/60 bg-card/60 px-4 py-8 text-center text-sm text-muted-foreground">
          {t('history.loading')}
        </div>
      ) : !current.total ? (
        <div className="rounded-xl border border-dashed border-border/80 bg-muted/20 px-4 py-12 text-center text-sm text-muted-foreground">
          {t('detail.noTasks')}
        </div>
      ) : null}
      {items && items.length > 0 && (
        <ul className="space-y-2">
          {items.map(task => (
            <li key={task.id} className="rounded-xl border border-border/70 bg-card px-4 py-3 transition-colors hover:border-border">
              <details className="group">
                <summary className="flex cursor-pointer list-none flex-wrap items-center gap-2 py-0.5 [&::-webkit-details-marker]:hidden">
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-90" />
                  <strong className="min-w-0 flex-1 break-words text-sm font-medium text-foreground">
                    {task.title || t('detail.untitled')}
                  </strong>
                  <Badge variant="outline" className={cn('h-5 rounded-full px-2 py-0 text-[11px] font-medium', getTaskStateStyle(task.state))}>
                    {t(`detail.task.${task.state}`, { defaultValue: task.state })}
                  </Badge>
                  {task.platform_state && (
                    <span className="text-xs text-muted-foreground">
                      {t(`history.platform.${task.platform_state}`, { defaultValue: t('detail.state.unknown') })}
                    </span>
                  )}
                  {!!task.created && (
                    <time className="text-xs tabular-nums text-muted-foreground">{formatDate(task.created * 1000)}</time>
                  )}
                </summary>
                <div className="pl-6">
                  <TaskDetail task={task} local={local} onChecked={onRefresh} />
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}
      {!!current && (page > 1 || current.total > 20) && (
        <div className="flex items-center justify-center gap-2 pt-1 text-sm">
          <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>{t('detail.prev')}</Button>
          <span className="px-2 text-xs tabular-nums text-muted-foreground">
            {page}
            {' / '}
            {Math.max(1, Math.ceil(current.total / 20))}
          </span>
          <Button size="sm" variant="outline" disabled={page * 20 >= current.total} onClick={() => setPage(p => p + 1)}>{t('detail.next')}</Button>
        </div>
      )}
    </div>
  )
}

export function DouyinAccountDetail({ account, onRemove }: { account: DirectoryRow, onRemove?: () => void }) {
  const { t } = useTransClient(['douyinLocal', 'account', 'socialLocal'])
  const lng = useGetClientLng()
  const pathname = usePathname()
  const router = useRouter()
  const search = useSearchParams()
  const [workFilter, setWorkFilter] = useState<WorkFilter>('published')
  const [taskFilter, setTaskFilter] = useState('all')
  const [taskPage, setTaskPage] = useState(1)
  const [worksVersion, setWorksVersion] = useState(0)
  const [tasksVersion, setTasksVersion] = useState(0)
  const [worksMeta, setWorksMeta] = useState({ loading: false, checked: 0 })
  const [loginRequired, setLoginRequired] = useState(false)
  const local = account.connection.kind === 'local'
  const activeTab = (search.get('tab') || (local ? 'works' : 'tasks')) === 'tasks' ? 'tasks' : 'works'
  const isReady = account.ready && !loginRequired

  function reconnect() {
    const manager = useChannelManagerStore.getState()
    if (account.connection.kind === 'local') {
      manager.openLocalConnection('douyin', account.id)
    }
    else {
      manager.openAndAuth(account.connection.type, account.connection.groupId, { origin: 'directory', platform: account.connection.type })
    }
  }

  function selectTab(value: string) {
    const params = new URLSearchParams(search)
    params.set('tab', value)
    router.replace(`${pathname}?${params}`, { scroll: false })
  }

  const publishHref = local ? `/${lng}/accounts/douyin-local` : `/${lng}/accounts`

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border/70 bg-card p-4 sm:px-5 sm:py-4">
        <div className="flex min-w-0 items-center gap-3.5">
          {isPlatType(account.platform) && (
            <PlatformIcon platform={account.platform} width={44} height={44} className="size-11 shrink-0 rounded-xl border border-border/40 shadow-xs" />
          )}
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-xl font-semibold tracking-tight text-foreground sm:text-2xl">{account.name}</h1>
              <Badge
                variant="outline"
                className={cn(
                  'gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium',
                  isReady ? 'border-success/30 bg-success/10 text-success' : 'border-warning/30 bg-warning/10 text-warning',
                )}
              >
                <span className={cn('size-1.5 rounded-full', isReady ? 'bg-success' : 'bg-warning')} aria-hidden="true" />
                {t(isReady ? 'account:directory.ready' : local ? 'account:directory.needsLogin' : 'account:directory.needsAuth')}
              </Badge>
              <Badge variant="secondary" className="rounded-full px-2.5 py-0.5 text-xs font-normal text-muted-foreground">
                {t(local ? 'account:directory.local' : 'account:directory.native')}
              </Badge>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isReady && (
            <Button size="sm" variant="outline" onClick={reconnect}>
              <QrCode className="size-4" />
              {t(local ? 'douyinLocal:scanAgain' : 'account:channelManager.reauth')}
            </Button>
          )}
          <Button asChild size="sm">
            <Link href={publishHref}>
              <Upload className="size-4" />
              {t('douyinLocal:publish')}
            </Link>
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="icon" variant="outline" className="size-8" aria-label={t('douyinLocal:detail.manage', { name: account.name })}>
                <MoreHorizontal className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuItem onSelect={reconnect}>
                <QrCode className="size-4" />
                {t(local ? 'douyinLocal:scanAgain' : 'account:channelManager.reauth')}
              </DropdownMenuItem>
              {onRemove && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="text-destructive focus:text-destructive" onSelect={onRemove}>
                    <Trash2 className="size-4" />
                    {t('account:directory.remove')}
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <Tabs value={activeTab} onValueChange={selectTab} className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TabsList className="h-9">
            <TabsTrigger value="works" className="text-xs sm:text-sm">{t('douyinLocal:detail.works')}</TabsTrigger>
            <TabsTrigger value="tasks" className="text-xs sm:text-sm">{t('douyinLocal:detail.tasks')}</TabsTrigger>
          </TabsList>

          {activeTab === 'works' && local && (
            <div className="flex flex-wrap items-center gap-2">
              {worksMeta.checked > 0 && (
                <span className="hidden text-xs tabular-nums text-muted-foreground sm:inline">
                  {t('douyinLocal:history.checked', { time: formatDate(worksMeta.checked) })}
                </span>
              )}
              <StateFilter values={['published', 'reviewing', 'scheduled', 'all'] as const} value={workFilter} onChange={setWorkFilter} group="state" />
              <Button
                size="sm"
                variant="outline"
                className="h-9 gap-1.5"
                disabled={worksMeta.loading}
                onClick={() => setWorksVersion(v => v + 1)}
              >
                <RefreshCw className={cn('size-3.5', worksMeta.loading && 'animate-spin')} />
                {t('douyinLocal:unified.refresh')}
              </Button>
            </div>
          )}

          {activeTab === 'tasks' && (
            <div className="flex flex-wrap items-center gap-2">
              {local && (
                <StateFilter
                  values={['all', 'submitted', 'unknown', 'failed']}
                  value={taskFilter}
                  onChange={(v) => {
                    setTaskFilter(v)
                    setTaskPage(1)
                  }}
                  group="task"
                />
              )}
              <Button size="sm" variant="outline" className="h-9 gap-1.5" onClick={() => setTasksVersion(v => v + 1)}>
                <RefreshCw className="size-3.5" />
                {t('douyinLocal:unified.refresh')}
              </Button>
            </div>
          )}
        </div>

        {activeTab === 'works' && local && worksMeta.checked > 0 && (
          <p className="text-xs tabular-nums text-muted-foreground sm:hidden">
            {t('douyinLocal:history.checked', { time: formatDate(worksMeta.checked) })}
          </p>
        )}

        <TabsContent value="works" className="mt-0">
          {local
            ? (
                <WorksPage
                  key={workFilter}
                  account={account}
                  filter={workFilter}
                  refreshVersion={worksVersion}
                  reconnect={reconnect}
                  onLoginRequired={setLoginRequired}
                  onStatusChange={setWorksMeta}
                />
              )
            : (
                <div className="rounded-xl border border-border/60 bg-muted/20 px-4 py-6 text-sm text-muted-foreground">
                  {t('douyinLocal:detail.nativeHint')}
                </div>
              )}
        </TabsContent>
        <TabsContent value="tasks" className="mt-0">
          <AccountTasks
            account={account}
            filter={taskFilter}
            page={taskPage}
            setPage={setTaskPage}
            refreshVersion={tasksVersion}
            onRefresh={() => setTasksVersion(v => v + 1)}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
