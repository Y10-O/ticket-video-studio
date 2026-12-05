/** 合并平台标识与账号显示数据，保留授权账号及本机账号各自的操作标识。 */
import type { PlatType } from '@/app/config/platConfig'
import { useSearchParams } from 'next/navigation'
import { useShallow } from 'zustand/react/shallow'
import { AccountStatus } from '@/app/config/accountConfig'
import socialChannels from '@/app/config/social-channels.json'
import { isChineseLanguage } from '@/app/i18n/languageConfig'
import { useRegionSortedPlatforms } from '@/hooks/usePlatformMetadata'
import { useGetClientLng } from '@/hooks/useSystem'
import { useAccountStore } from '@/store/account'
import { localDraftPlatform } from '@/store/platformMetadata/draftPlatforms'
import { useUserStore } from '@/store/user'
import { useLocalAccounts } from '../store/localAccounts'

export const localEnabled = process.env.NEXT_PUBLIC_LOCAL_DOUYIN === '1'
export interface DirectoryRow {
  key: string
  id: string
  name: string
  platform: string
  ready: boolean
  connection: { kind: 'native', type: PlatType, groupId: string } | { kind: 'local', channelId: string }
}

export function useChannelDirectory() {
  const lng = useGetClientLng()
  const token = useUserStore(s => s.token)
  const nativeAccounts = useAccountStore(s => s.accountList)
  const { owner, accounts } = useLocalAccounts(useShallow(s => ({ owner: s.owner, accounts: s.accounts })))
  const nativePlatforms = useRegionSortedPlatforms()
  const names = new Map<string, string>(nativePlatforms.map(([type, info]) => [type, info.name]))
  const channels = localEnabled ? socialChannels : []
  for (const channel of channels)
    names.set(localDraftPlatform(channel), isChineseLanguage(lng) ? channel.zh : channel.en)

  const rows: DirectoryRow[] = []
  if (token) {
    for (const account of nativeAccounts) {
      if (account.localBinding) {
        rows.push({ key: 'local:' + account.localBinding.id, id: account.localBinding.id, name: account.nickname,
          platform: account.type, ready: account.status === AccountStatus.USABLE,
          connection: { kind: 'local', channelId: account.localBinding.platform } })
        continue
      }
      if (!names.has(account.type))
        names.set(account.type, account.type)
      rows.push({
        key: `native:${account.id}`,
        id: account.id,
        name: account.nickname || account.uid,
        platform: account.type,
        ready: account.status === AccountStatus.USABLE,
        connection: { kind: 'native', type: account.type, groupId: account.groupId },
      })
    }
    if (process.env.NEXT_PUBLIC_LOCAL_CHANNEL_STORAGE !== 'mongo' && owner === token) {
      for (const account of accounts) {
        const channel = channels.find(c => c.id === account.platform)
        if (channel) {
          rows.push({
            key: `local:${account.id}`,
            id: account.id,
            name: account.alias,
            platform: localDraftPlatform(channel),
            ready: Boolean(account.ready),
            connection: { kind: 'local', channelId: channel.id },
          })
        }
      }
    }
  }
  const counts = new Map<string, number>()
  for (const row of rows)
    counts.set(row.platform, (counts.get(row.platform) ?? 0) + 1)
  const search = useSearchParams().get('platform')
  const platform = search && names.has(search) ? search : undefined
  return { names, counts, rows, platform }
}
