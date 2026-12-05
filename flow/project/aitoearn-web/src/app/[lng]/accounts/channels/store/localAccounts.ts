/** 本机发布账号的只读快照，供当前页面和导航计数共用。 */
import type { LocalAccount } from '@/api/accounts/douyin-local.api'
import { create } from 'zustand'
import { combine } from 'zustand/middleware'
import { getLocalChannelAccounts } from '@/api/accounts/douyin-local.api'

interface LocalSnapshot {
  owner: string
  accounts: (LocalAccount & { platform: string })[]
  status: 'idle' | 'loading' | 'ready' | 'error'
}
const empty: LocalSnapshot = { owner: '', accounts: [], status: 'idle' }
export const useLocalAccounts = create(combine(empty, set => ({
  clear: () => set(empty),
  async load(owner: string, signal: AbortSignal) {
    set(state => ({ owner, accounts: owner === state.owner ? state.accounts : [], status: 'loading' }))
    try {
      const accounts = await getLocalChannelAccounts(signal)
      if (!signal.aborted)
        set({ owner, accounts, status: 'ready' })
    }
    catch {
      if (!signal.aborted)
        set({ owner, accounts: [], status: 'error' })
    }
  },
})))
