import type { PlatformInfo } from '@/api/channels/channel.types'
import type { PlatType } from '@/app/config/platConfig'
import { PubType } from '@/app/config/publishConfig'
import channels from '@/app/config/social-channels.json'
import { isChineseLanguage } from '@/app/i18n/languageConfig'
import { getStaticPlatformIcon } from './staticIcons'
import { getTaskPlatformInfos, isPlatType } from './utils'

type DraftPlatformInfo = Pick<PlatformInfo, 'type' | 'name' | 'icon' | 'pubTypes' | 'commonPubParamsConfig'>

export function localDraftPlatform(channel: typeof channels[number]) {
  return channel.id === 'facebook-page' ? channel.id : channel.native || channel.id
}

export function buildDraftPlatformMap(list: PlatformInfo[], lng: string, includeLocal: boolean) {
  const map = new Map<PlatType, DraftPlatformInfo>(getTaskPlatformInfos(list).map(info => [info.type, info]))
  if (!includeLocal)
    return map

  for (const channel of channels) {
    const type = localDraftPlatform(channel)
    if (!isPlatType(type))
      continue

    const original = map.get(type)
    const pubTypes = new Set(original?.pubTypes)
    if (channel.modes.includes('video'))
      pubTypes.add(PubType.VIDEO)
    // An article can carry the draft body and illustrations.
    if (channel.modes.includes('note') || channel.modes.includes('article'))
      pubTypes.add(PubType.ImageText)
    if (channel.modes.includes('article'))
      pubTypes.add(PubType.Article)

    map.set(type, {
      type,
      name: isChineseLanguage(lng) ? channel.zh : channel.en,
      icon: original?.icon || getStaticPlatformIcon(type) || '',
      pubTypes,
      commonPubParamsConfig: {
        titleMax: type === 'douyin' ? 30 : 150,
        desMax: type === 'douyin' ? 2000 : 100000,
        ...original?.commonPubParamsConfig,
        imagesMax: original?.commonPubParamsConfig.imagesMax === 0 && pubTypes.has(PubType.ImageText)
          ? 18 : original?.commonPubParamsConfig.imagesMax ?? (pubTypes.has(PubType.ImageText) ? 18 : undefined),
      },
    })
  }
  return map
}
