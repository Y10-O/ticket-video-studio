/**
 * 平台授权 Hook
 * 处理各平台的授权跳转逻辑
 */

import type { SocialAccount } from '@/api/accounts/account.types'

import { useCallback, useEffect } from 'react'
import { useChannelManagerStore } from '@/components/ChannelManager/channelManagerStore'
import { usePublishDialog } from '@/components/PublishDialog/usePublishDialog'
import { useAccountStore } from '@/store/account'

/**
 * 平台授权 Hook
 */
export function usePlatformAuth() {
  const onAuthorized = useCallback((account: SocialAccount) => {
    usePublishDialog.getState().selectAuthorizedAccount(account)
  }, [])

  useEffect(() => () => {
    const manager = useChannelManagerStore.getState()
    if (manager.onAuthSuccess === onAuthorized)
      manager.setOnAuthSuccess(null)
  }, [onAuthorized])

  const addChannel = useCallback(() => {
    const manager = useChannelManagerStore.getState()
    manager.setOnAuthSuccess(onAuthorized)
    manager.openConnectList(useAccountStore.getState().activeSpaceId, { origin: 'publisher' })
  }, [onAuthorized])

  const handleOfflineAvatarClick = useCallback((account: SocialAccount) => {
    const manager = useChannelManagerStore.getState()
    manager.openAndAuth(account.type, account.groupId, { origin: 'publisher', platform: account.type })
    if (useChannelManagerStore.getState().open)
      manager.setOnAuthSuccess(onAuthorized)
  }, [onAuthorized])

  return { handleOfflineAvatarClick, addChannel }
}
