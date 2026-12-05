/** 展开账号后仅展示其接入方式支持的管理操作。 */
import type { DirectoryRow } from '../hooks/useChannelDirectory'
import { CheckCircle2, ChevronDown, CircleAlert } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { useTransClient } from '@/app/i18n/client'
import { useChannelManagerStore } from '@/components/ChannelManager/channelManagerStore'
import { PlatformIcon } from '@/components/common/PlatformIcon'
import { Button } from '@/components/ui/button'
import { isPlatType } from '@/store/platformMetadata/utils'
import { cn } from '@/utils/className'

export function DirectoryAccountRow({ row, platformName, onRemove }: { row: DirectoryRow, platformName: string, onRemove: () => void }) {
  const { t } = useTransClient('account')
  const [expanded, setExpanded] = useState(false)
  const pathname = usePathname()
  const local = row.connection.kind === 'local'
  function reconnect() {
    const manager = useChannelManagerStore.getState()
    if (row.connection.kind === 'local') {
      manager.openLocalConnection(row.connection.channelId, row.id)
    }
    else {
      manager.openAndAuth(row.connection.type, row.connection.groupId, { origin: 'directory', platform: row.connection.type })
    }
  }
  const Status = row.ready ? CheckCircle2 : CircleAlert
  const douyin = row.platform === 'douyin'
  const summary = (
    <>
      <span className="flex min-w-0 items-center gap-3">
        {isPlatType(row.platform) && <PlatformIcon platform={row.platform} width={30} height={30} className="shrink-0 rounded-lg" />}
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold">{row.name}</span>
          <span className="block text-xs text-muted-foreground">
            {platformName}
            <span className="sm:hidden">
              {' '}
              ·
              {t(local ? 'directory.local' : 'directory.native')}
            </span>
          </span>
        </span>
      </span>
      <span className="hidden text-sm text-muted-foreground sm:block">{t(local ? 'directory.local' : 'directory.native')}</span>
      <span className={cn('flex items-center gap-1 text-xs', row.ready ? 'text-success' : 'text-warning')}>
        <Status className="size-3.5" />
        {t(row.ready ? 'directory.ready' : local ? 'directory.needsLogin' : 'directory.needsAuth')}
      </span>
    </>
  )
  const rowClass = 'grid w-full min-w-0 cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-md px-2 py-3 text-left hover:bg-muted/40 sm:grid-cols-[minmax(0,1.5fr)_1fr_1fr] sm:px-3'
  return (
    <li className="border-b border-border/70">
      {douyin ? (
        <div className="flex items-center">
          <Link className={rowClass} href={{ pathname, query: { platform: 'douyin', account: row.key } }}>{summary}</Link>
          <Button size="icon" variant="ghost" aria-expanded={expanded} aria-label={t('douyinLocal:detail.manage', { name: row.name })} onClick={() => setExpanded(!expanded)}>
            <ChevronDown className={cn('size-4', expanded && 'rotate-180')} />
          </Button>
        </div>
      ) : (
        <button type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)} className={cn(rowClass, 'sm:grid-cols-[minmax(0,1.5fr)_1fr_1fr_1rem]')}>
          {summary}
          <ChevronDown className={cn('hidden size-4 text-muted-foreground sm:block', expanded && 'rotate-180')} />
        </button>
      )}
      {expanded && (
        <div className="flex flex-wrap gap-2 bg-muted/25 px-3 py-2">
          {!row.ready && <Button size="sm" variant="outline" onClick={reconnect}>{t(local ? 'socialLocal:relogin' : 'channelManager.reauth')}</Button>}
          <Button size="sm" variant="ghost" className="text-destructive" onClick={onRemove}>{t('directory.remove')}</Button>
        </div>
      )}
    </li>
  )
}
