import type { DouyinTicket } from './douyin-ticket'
import { ticketFormValue, validTicket } from './douyin-ticket'
import type { ProductDraft, ProductReceipt } from './douyin-product.types'
import channels from '@/app/config/social-channels.json'
import { localDraftPlatform } from '@/store/platformMetadata/draftPlatforms'
import { useUserStore } from '@/store/user'

export interface LocalAccount {
  id: string
  alias: string
  ready: number
}

export interface LocalJob extends ProductReceipt {
  id: string
  account: string
  kind: 'login' | 'video' | 'article' | 'note'
  state: string
  title: string
  created: number
  work_id?: string
}

export interface LocalDashboard {
  accounts: LocalAccount[]
  jobs: LocalJob[]
}

export interface LocalPublishRow {
  id: string
  title: string
  alias: string
  state: string
  created: number
  platform_state?: string
  work_id?: string
  check_result?: string
  checked_at?: number
  submitted_at?: number
  submit_time?: number
}

interface LocalCalendarRow {
  id: string
  title: string
  alias: string
  state: 'scheduled' | 'submitted' | 'unknown'
  platform: string
  platform_state: 'listed' | 'reviewing' | 'restricted' | 'private' | 'deleted' | null
  publish_time: number
  time_source: 'platform' | 'submission' | 'created' | 'schedule'
}

export interface LocalCalendarEntry extends Omit<LocalCalendarRow, 'platform' | 'publish_time'> {
  source: 'local'
  channel: typeof channels[number]
  publishTime: Date
}

export async function getLocalCalendarRecords(start: number, end: number, accountType?: string, accountId?: string, spaceId?: string): Promise<LocalCalendarEntry[]> {
  if (process.env.NEXT_PUBLIC_LOCAL_DOUYIN !== '1' || !useUserStore.getState().token)
    return []

  const params = new URLSearchParams({ start: String(start), end: String(end) })
  if (accountId) params.set('account', accountId)
  if (spaceId) params.set('space', spaceId)
  const response = await localDouyin(`/calendar-records?${params}`, { signal: AbortSignal.timeout(10000) })
  const { items }: { items: LocalCalendarRow[] } = await response.json()
  return items.flatMap(({ platform, publish_time, ...row }) => {
    const channel = channels.find(channel => channel.id === platform)
    if (!channel || (accountType && localDraftPlatform(channel) !== accountType))
      return []
    return [{ ...row, id: `local:${row.id}`, source: 'local', channel, publishTime: new Date(publish_time * 1000) }]
  })
}

export async function getLocalChannelAccounts(signal: AbortSignal): Promise<(LocalAccount & { platform: string })[]> {
  try {
    const response = await localDouyin('/accounts', { signal })
    return (await response.json()).accounts
  }
  catch (error) {
    if (!(error instanceof Error) || error.message !== '404')
      throw error
    // Already-running local workers may still expose only the per-platform dashboard.
    const groups = await Promise.all(channels.map(async (channel) => {
      const state: LocalDashboard = await (await localDouyin(`/state?platform=${channel.id}`, { signal })).json()
      return state.accounts.map(account => ({ ...account, platform: channel.id }))
    }))
    return groups.flat()
  }
}

export async function getLocalPublishHistory(page: number, signal: AbortSignal): Promise<{ items: LocalPublishRow[], total: number, legacy: boolean }> {
  try {
    const response = await localDouyin(`/publish-history?page=${page}`, { signal })
    return { ...await response.json(), legacy: false }
  }
  catch (error) {
    if (!(error instanceof Error) || error.message !== '404')
      throw error
    // An already-running debug worker still has the old routes until its next restart.
    const state: LocalDashboard = await (await localDouyin('/state?platform=douyin', { signal })).json()
    const videos = state.jobs.filter(j => j.kind === 'video' && j.state !== 'previewed' && !j.product_stage?.startsWith('preview_'))
    const items = videos.slice((page - 1) * 20, page * 20).map(j => ({
      ...j,
      alias: state.accounts.find(a => a.id === j.account)?.alias ?? '',
    }))
    return { items, total: videos.length, legacy: true }
  }
}

export async function localDouyin(path: string, options?: RequestInit) {
  const token = useUserStore.getState().token
  if (!token)
    throw new Error('401')
  const headers = new Headers(options?.headers)
  headers.set('Authorization', `Bearer ${token}`)
  const mainRead = process.env.NEXT_PUBLIC_LOCAL_CHANNEL_STORAGE === 'mongo'
    && (!options?.method || options.method === 'GET') && /^\/(accounts|state|publish-history|account-video-tasks|calendar-records|history|job)(?:\?|$)/.test(path)
  const url = mainRead ? `/api/local-channels${path}` : `http://127.0.0.1:${process.env.NEXT_PUBLIC_LOCAL_WORKER_PORT || '3086'}${path}`
  const response = await fetch(url, { ...options, headers, cache: 'no-store', redirect: 'error', credentials: 'omit' })
  if (response.ok && mainRead) {
    const body = await response.json()
    if (body.code !== 0)
      throw new Error(String(body.code))
    return Response.json(body.data)
  }
  if (!response.ok)
    throw new Error(String(response.status))
  return response
}

export async function getLocalPublishJob(id: string, platform: string, signal?: AbortSignal): Promise<LocalJob | undefined> {
  if (process.env.NEXT_PUBLIC_LOCAL_CHANNEL_STORAGE === 'mongo') {
    const response = await localDouyin(`/job?job=${encodeURIComponent(id)}`, { signal })
    return response.json()
  }
  const response = await localDouyin(`/state?platform=${encodeURIComponent(platform)}`, { signal })
  const state: LocalDashboard = await response.json()
  return state.jobs.find(job => job.id === id)
}

export async function cancelLocalSchedule(id: string) {
  await localDouyin(`/jobs/${encodeURIComponent(id)}/cancel-schedule`, { method: 'POST' })
}

export async function startLocalChannelLogin(platform: string, account?: string, alias?: string): Promise<string> {
  const response = await localDouyin('/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ platform, account, alias }),
  })
  return (await response.json()).id
}

export function startDouyinLogin(account?: string) {
  return startLocalChannelLogin('douyin', account)
}

export async function postLocalDouyinVideo(
  accountId: string,
  requestId: string,
  form: FormData,
  attachment?: ({ product: ProductDraft } | { ticket: DouyinTicket }) & { intent: 'preview' | 'publish' },
) {
  let route = 'videos'
  if (attachment && 'ticket' in attachment) {
    if (!validTicket(attachment.ticket)) throw new Error('400')
    route = 'ticket-videos'
    form.set('ticket', ticketFormValue(attachment.ticket))
  }
  else if (attachment && 'product' in attachment) {
    route = 'product-videos'
    form.set('productLink', attachment.product.link.trim())
    form.set('productTitle', attachment.product.title.trim())
  }
  if (attachment) form.set('intent', attachment.intent)
  const path = (form.has('scheduledAt') ? 'scheduled-' : '') + route
  try {
    return await localDouyin(`/accounts/${accountId}/${path}/${requestId}`, { method: 'POST', body: form })
  }
  catch (error) {
    if (attachment && error instanceof Error && error.message === '404')
      throw new Error('ticket' in attachment ? 'ticketEndpoint' : 'productEndpoint')
    throw error
  }
}
