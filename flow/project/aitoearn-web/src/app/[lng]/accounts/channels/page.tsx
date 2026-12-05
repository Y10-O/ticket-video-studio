/** 发布渠道目录。桌面通过主侧栏切换平台，窄屏通过左侧抽屉切换。 */
'use client'

import type { DirectoryRow } from './hooks/useChannelDirectory'
import { ArrowLeft, ChevronRight, PanelLeft, Plus } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { deleteAccountApi } from '@/api/accounts/account.api'
import { localDouyin } from '@/api/accounts/douyin-local.api'
import { useTransClient } from '@/app/i18n/client'
import { useChannelManagerStore } from '@/components/ChannelManager/channelManagerStore'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { useGetClientLng } from '@/hooks/useSystem'
import { useAccountStore } from '@/store/account'
import { useUserStore } from '@/store/user'
import { navigateToLogin } from '@/utils/auth'
import { confirm } from '@/utils/ui/confirm'
import { toast } from '@/utils/ui/toast'
import { ChannelPlatformLinks } from './components/ChannelPlatformLinks'
import { DirectoryAccountRow } from './components/DirectoryAccountRow'
import { DouyinAccountDetail } from './components/DouyinAccountDetail'
import { localEnabled, useChannelDirectory } from './hooks/useChannelDirectory'
import { useLocalAccounts } from './store/localAccounts'

export default function ChannelDirectoryPage() {
  const { t, ready } = useTransClient(['account', 'route', 'socialLocal', 'douyinLocal'])
  const { names, rows, platform } = useChannelDirectory()
  const lng = useGetClientLng()
  const search = useSearchParams()
  const pathname = usePathname()
  const router = useRouter()
  const selectedKey = platform === 'douyin' ? search.get('account') : null
  const selected = selectedKey && rows.find(row => row.key === selectedKey && row.platform === 'douyin')
  const { token, sidebarCollapsed } = useUserStore(useShallow(s => ({ token: s.token, sidebarCollapsed: s.sidebarCollapsed })))
  const { accountLoading, accountListInitialized, accountListError, getAccountList } = useAccountStore(useShallow(s => ({
    accountLoading: s.accountLoading,
    accountListInitialized: s.accountListInitialized,
    accountListError: s.accountListError,
    getAccountList: s.getAccountList,
  })))
  const dialogOpen = useChannelManagerStore(s => s.open)
  const status = useLocalAccounts(s => s.status)
  const [drawer, setDrawer] = useState(false)
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    if (token)
      void getAccountList()
  }, [token, getAccountList, revision])

  useEffect(() => {
    if (!token || !localEnabled || dialogOpen)
      return
    const controller = new AbortController()
    void useLocalAccounts.getState().load(token, controller.signal)
    return () => controller.abort()
  }, [token, dialogOpen, revision])
  useEffect(() => () => useLocalAccounts.getState().clear(), [token])

  async function remove(row: DirectoryRow) {
    if (!await confirm({
      title: t('channelManager.deleteConfirm'),
      content: row.connection.kind === 'local'
        ? `${t('douyinLocal:removeTitle', { alias: row.name })} ${t('douyinLocal:removeHint')}`
        : t('channelManager.deleteDialogContent', { type: t('channel'), name: row.name }),
      okType: 'destructive',
    })) {
      return
    }
    try {
      if (row.connection.kind === 'local')
        await localDouyin(`/accounts/${row.id}`, { method: 'DELETE' })
      else if ((await deleteAccountApi(row.id))?.code !== 0)
        throw new Error('Unable to remove the channel account')
      setRevision(v => v + 1)
      toast.success(t('channelManager.deleteChannelSuccess'))
      if (selectedKey === row.key)
        router.replace(`${pathname}?platform=${row.platform}`)
    }
    catch {
      toast.error(t('channelManager.deleteChannelFailed'))
    }
  }

  const filtered = platform ? rows.filter(row => row.platform === platform) : rows
  const loading = token && (!accountListInitialized || accountLoading || (localEnabled && (status === 'idle' || status === 'loading')))
  return (
    <section className="mx-auto w-full max-w-5xl space-y-5 px-4 py-5 md:px-8 md:py-7">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
        <Sheet open={drawer} onOpenChange={setDrawer}>
          <SheetTrigger asChild>
            <Button className={sidebarCollapsed ? 'mr-1' : 'mr-1 md:hidden'} size="sm" variant="outline">
              <PanelLeft />
              {t('directory.platforms')}
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72 overflow-y-auto p-4" aria-describedby={undefined}>
            <SheetTitle className="mb-4">{t('directory.platforms')}</SheetTitle>
            <ChannelPlatformLinks onSelect={() => setDrawer(false)} />
          </SheetContent>
        </Sheet>
        {selectedKey ? (
          <>
            <Link
              href={{ pathname, query: { platform: 'douyin' } }}
              aria-label={t('douyinLocal:back')}
              className="mr-0.5 inline-flex size-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <ArrowLeft className="size-3.5" />
            </Link>
            <Link href={{ pathname }} className="transition-colors hover:text-foreground">
              {t('route:publishingChannels')}
            </Link>
            <ChevronRight aria-hidden="true" className="size-3.5 text-muted-foreground/60" />
            <Link href={{ pathname, query: { platform: 'douyin' } }} className="transition-colors hover:text-foreground">
              {t('douyinLocal:channel')}
            </Link>
            {selected && (
              <>
                <ChevronRight aria-hidden="true" className="size-3.5 text-muted-foreground/60" />
                <span className="max-w-[16rem] truncate font-medium text-foreground">{selected.name}</span>
              </>
            )}
          </>
        ) : platform ? (
          <>
            <Link href={{ pathname }} className="transition-colors hover:text-foreground">
              {t('route:publishingChannels')}
            </Link>
            <ChevronRight aria-hidden="true" className="size-3.5 text-muted-foreground/60" />
            <span className="font-medium text-foreground">{names.get(platform) || platform}</span>
          </>
        ) : (
          <span>{t('route:publishingChannels')}</span>
        )}
      </nav>
      {token && selectedKey ? (
        !ready || (!selected && loading) ? (
          <div className="space-y-4">
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-11 rounded-lg" />
            <Skeleton className="h-32 rounded-xl" />
          </div>
        ) : selected ? (
          <DouyinAccountDetail key={token + selected.key} account={selected} onRemove={() => void remove(selected)} />
        ) : (
          <div role="alert" className="space-y-3 rounded-xl border bg-card p-5">
            <p className="text-sm text-muted-foreground">{t(status === 'error' || accountListError ? 'directory.unavailable' : 'douyinLocal:errors.404')}</p>
            <Button variant="outline" size="sm" onClick={() => setRevision(v => v + 1)}>{t('directory.retry')}</Button>
          </div>
        )
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-semibold">{(platform && names.get(platform)) || t('directory.all')}</h1>
              {token && !loading && <p className="mt-1 text-sm text-muted-foreground">{t('directory.summary', { total: filtered.length, attention: filtered.filter(r => !r.ready).length })}</p>}
            </div>
            {token && (
              <div className="flex flex-wrap gap-2">
                {(!platform || platform === 'douyin') && <Button asChild variant="outline"><Link href={`/${lng}/accounts/live`}>{t('route:liveMatrix')}</Link></Button>}
                <Button variant="ghost" onClick={() => useChannelManagerStore.getState().openModal('main')}>{t('directory.groups')}</Button>
                <Button onClick={() => useChannelManagerStore.getState().openConnectList(undefined, { origin: 'directory', platform })}>
                  <Plus />
                  {t('directory.add')}
                </Button>
              </div>
            )}
          </div>
          {!token
            ? (
                <div className="space-y-3 border-t py-6">
                  <p>{t('directory.signInHint')}</p>
                  <Button onClick={() => navigateToLogin()}>{t('directory.signIn')}</Button>
                </div>
              )
            : (
                <>
                  {(accountListError || (localEnabled && status === 'error')) && (
                    <div role="alert" className="flex flex-wrap items-center gap-3 text-sm">
                      {accountListError && <span>{t('directory.nativeUnavailable')}</span>}
                      {localEnabled && status === 'error' && <span>{t('directory.unavailable')}</span>}
                      <Button size="sm" variant="outline" onClick={() => setRevision(v => v + 1)}>{t('directory.retry')}</Button>
                    </div>
                  )}
                  <div className="hidden grid-cols-[minmax(0,1.5fr)_1fr_1fr_1rem] gap-2 border-b px-3 pb-2 text-xs text-muted-foreground sm:grid" aria-hidden="true">
                    <span>{t('directory.account')}</span>
                    <span>{t('directory.source')}</span>
                    <span>{t('directory.status')}</span>
                  </div>
                  {(!ready || (loading && filtered.length === 0)) ? <Skeleton className="h-14" /> : (
                    <ul>{filtered.map(row => <DirectoryAccountRow key={row.key} row={row} platformName={names.get(row.platform) || row.platform} onRemove={() => void remove(row)} />)}</ul>
                  )}
                  {!loading && !filtered.length && !accountListError && (!localEnabled || status !== 'error') && <p className="py-5 text-sm text-muted-foreground">{t('directory.empty')}</p>}
                </>
              )}
        </>
      )}
    </section>
  )
}
