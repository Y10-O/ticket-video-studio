/**
 * ChannelManager - 频道管理弹窗组件（按需懒加载入口）
 *
 * 功能描述：
 * - 三页面视图：主页、连接频道列表、授权loading页
 * - 左侧频道类型侧边栏 + 右侧空间和账号管理
 * - 支持外部调用 openModal、openAndAuth 等方法
 * - 全局单例，挂载在根布局，仅首次打开时才加载内部视图代码
 */

'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import { useChannelManagerStore } from './channelManagerStore'

const LazyChannelManagerDialog = dynamic(() => import('./ChannelManagerDialog'), {
  ssr: false,
})

export function ChannelManager() {
  const open = useChannelManagerStore(state => state.open)
  const [hasOpened, setHasOpened] = useState(false)

  useEffect(() => {
    if (open) {
      setHasOpened(true)
    }
  }, [open])

  if (!open && !hasOpened) {
    return null
  }

  return <LazyChannelManagerDialog />
}

// 导出store hook
export { useChannelManagerStore } from './channelManagerStore'

// 导出类型
export * from './types'

// 默认导出
export default ChannelManager
