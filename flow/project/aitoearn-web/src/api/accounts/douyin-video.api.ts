import type { LocalPublishRow } from './douyin-local.api'
import { getChannelPublishRecordsApi, getPublishRecordList } from '@/api/channels/channel.api'
import { PlatType } from '@/app/config/platConfig'
import { PubType } from '@/app/config/publishConfig'
import { localDouyin } from './douyin-local.api'

export type WorkFilter = 'published' | 'reviewing' | 'scheduled' | 'all'
export interface AccountVideoTask extends Omit<LocalPublishRow, 'alias'> {
  error?: string
  workUrl?: string
}
export interface AccountVideo {
  id: string
  title: string
  state: string
  time: number | null
  cover: string | null
  plays: number | null
  likes: number | null
  comments?: number | null
  shares?: number | null
  task: AccountVideoTask | null
}
type WorkPage = { result: 'ok', items: AccountVideo[], nextCursor: string | null }
  | { result: 'login_required' | 'unavailable' }

export async function readAccountWorks(account: string, status: WorkFilter, cursor: string, signal: AbortSignal): Promise<WorkPage> {
  const query = new URLSearchParams({ status, cursor })
  return (await localDouyin(`/accounts/${encodeURIComponent(account)}/works?${query}`, { signal })).json()
}

export async function readLocalAccountTasks(account: string, page: number, state: string, signal: AbortSignal): Promise<{ items: AccountVideoTask[], total: number }> {
  const query = new URLSearchParams({ account, page: String(page) })
  if (state !== 'all')
    query.set('state', state)
  return (await localDouyin(`/account-video-tasks?${query}`, { signal })).json()
}

export async function readNativeAccountTasks(accountId: string): Promise<AccountVideoTask[]> {
  const response = await getChannelPublishRecordsApi({ accountId, accountType: PlatType.Douyin })
  if (!response || response.code !== 0)
    throw new Error('unavailable')
  return getPublishRecordList(response.data)
    .filter(row => row.accountId === accountId && row.type === PubType.VIDEO)
    .map(row => ({
      id: row.id,
      title: row.title || row.desc || '',
      state: `native_${row.status}`,
      created: row.createdAt ? Date.parse(row.createdAt) / 1000 : 0,
      work_id: row.platformWorkId || row.dataId,
      error: row.errorMsg,
      workUrl: row.workLink && /^https:\/\/(?:www\.|v\.)?douyin\.com\//i.test(row.workLink) ? row.workLink : undefined,
    }))
    .sort((a, b) => b.created - a.created || b.id.localeCompare(a.id))
}
