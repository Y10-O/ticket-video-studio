/**
 * 路由/导航数据配置
 * 包含开源版保留导航项的图标、路径、翻译键等信息。
 */

import {
  Bot,
  History,
  Home,
  PanelsTopLeft,
  Radio,
  Sparkles,
  Upload,
} from 'lucide-react'
import sidebarMenu from './sidebar-menu.json'

export interface IRouterDataItem {
  // 导航标题
  name: string
  // 翻译键
  translationKey: string
  // 跳转链接
  path?: string
  // 图标
  icon?: React.ReactNode
  // 子导航
  children?: IRouterDataItem[]
}

const menuIcons: Record<string, React.ReactNode> = {
  'header.draftBox': <Home size={20} />,
  'aiSocial': <Sparkles size={20} />,
  'tasksHistory': <History size={20} />,
  'publishingChannels': <PanelsTopLeft size={20} />,
  'liveMatrix': <Radio size={20} />,
  'accounts': <Upload size={20} />,
  'header.agentAssets': <Bot size={20} />,
}

function withMenuIcons(item: IRouterDataItem): IRouterDataItem {
  return { ...item, icon: menuIcons[item.translationKey], children: item.children?.map(withMenuIcons) }
}

export const routerData = sidebarMenu.map(withMenuIcons)
export const visibleRouterData = routerData
