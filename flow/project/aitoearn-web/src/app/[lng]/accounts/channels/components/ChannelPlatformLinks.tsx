/** 桌面侧栏与移动端平台抽屉使用同一组链接。 */
'use client'

import { ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { Fragment } from 'react'
import { useTransClient } from '@/app/i18n/client'
import { PlatformIcon } from '@/components/common/PlatformIcon'
import { isPlatType } from '@/store/platformMetadata/utils'
import { cn } from '@/utils/className'
import { useChannelDirectory } from '../hooks/useChannelDirectory'

export function ChannelPlatformLinks({ onSelect }: { onSelect?: () => void }) {
  const { t } = useTransClient('account')
  const { names, counts, rows, platform } = useChannelDirectory()
  const pathname = usePathname()
  const search = useSearchParams()
  const account = search.get('account')
  const selectedTab = search.get('tab') ?? (account?.startsWith('native:') ? 'tasks' : 'works')
  const sorted = [...names.entries()].sort(([a], [b]) => (counts.get(b) ?? 0) - (counts.get(a) ?? 0))
  const visible = sorted.filter(([id], index) => index < 4 || counts.has(id) || platform === id)
  const more = sorted.filter(entry => !visible.includes(entry))
  function link(label: string, count: number, id?: string) {
    const isCurrentPlatform = platform === id
    const isExactActive = isCurrentPlatform && !account
    const isParentActive = isCurrentPlatform && !!account
    return (
      <Link
        key={id ?? 'all'}
        href={{ pathname, query: id ? { platform: id } : {} }}
        onClick={onSelect}
        aria-current={isExactActive ? 'page' : undefined}
        className={cn(
          'flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-[13px] transition-colors',
          isExactActive
            ? 'bg-brand-cyan/10 font-semibold text-foreground ring-1 ring-inset ring-brand-cyan/20'
            : isParentActive
              ? 'font-semibold text-foreground hover:bg-sidebar-accent/70'
              : 'text-muted-foreground hover:bg-sidebar-accent/70 hover:text-foreground',
        )}
      >
        <span className="flex min-w-0 items-center gap-2">
          {id && isPlatType(id) && (
            <PlatformIcon platform={id} width={16} height={16} className="size-4 shrink-0 rounded-[4px]" />
          )}
          <span className="truncate">{label}</span>
        </span>
        <span
          className={cn(
            'shrink-0 rounded-full px-1.5 py-0.5 text-[11px] leading-none tabular-nums',
            count > 0
              ? isExactActive
                ? 'bg-brand-cyan/15 font-medium text-brand-cyan'
                : 'bg-muted text-foreground/80'
              : 'text-muted-foreground/70',
          )}
        >
          {count}
        </span>
      </Link>
    )
  }
  return (
    <nav className="my-1 ml-4 space-y-0.5 border-l border-sidebar-border/70 pl-2.5" aria-label={t('directory.platforms')}>
      {link(t('directory.all'), rows.length)}
      {visible.map(([id, name]) => {
        const subRows = id === 'douyin' && platform === id ? rows.filter(row => row.platform === id) : []
        return (
          <Fragment key={id}>
            {link(name, counts.get(id) ?? 0, id)}
            {subRows.length > 0 && (
              <div className="space-y-0.5 pb-1 pl-3 pt-0.5">
                {subRows.map((row) => {
                  const isAccountActive = account === row.key
                  const sourceLabel = t(row.connection.kind === 'local' ? 'directory.local' : 'directory.native')
                  const statusLabel = t(row.ready ? 'directory.ready' : row.connection.kind === 'local' ? 'directory.needsLogin' : 'directory.needsAuth')
                  return (
                    <Link
                      key={row.key}
                      href={{ pathname, query: { platform: id, account: row.key, ...(selectedTab === 'tasks' ? { tab: 'tasks' } : {}) } }}
                      onClick={onSelect}
                      aria-current={isAccountActive ? 'page' : undefined}
                      className={cn(
                        'group relative flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs transition-colors',
                        isAccountActive
                          ? 'bg-brand-cyan/10 font-medium text-foreground ring-1 ring-inset ring-brand-cyan/25'
                          : 'text-muted-foreground hover:bg-sidebar-accent/70 hover:text-foreground',
                      )}
                      title={`${row.name} · ${sourceLabel} · ${statusLabel}`}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          'size-1.5 shrink-0 rounded-full',
                          row.ready ? 'bg-success' : 'bg-warning',
                        )}
                      />
                      <span className="min-w-0 flex-1 truncate">{row.name}</span>
                      <span className="shrink-0 rounded bg-muted/80 px-1 py-0.5 text-[10px] leading-none text-muted-foreground">
                        {sourceLabel}
                      </span>
                    </Link>
                  )
                })}
              </div>
            )}
          </Fragment>
        )
      })}
      {more.length > 0 && (
        <details className="group pt-0.5">
          <summary className="flex cursor-pointer list-none items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-sidebar-accent/70 hover:text-foreground [&::-webkit-details-marker]:hidden">
            <ChevronRight className="size-3.5 shrink-0 transition-transform group-open:rotate-90" />
            <span>{t('route:sidebar.more')}</span>
          </summary>
          <div className="mt-0.5 space-y-0.5">
            {more.map(([id, name]) => link(name, 0, id))}
          </div>
        </details>
      )}
    </nav>
  )
}
