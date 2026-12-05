import { AccountType } from './account-type.enum'

/** Content targets handled by the local publisher without a native channel provider. */
export const LocalDraftPlatform = {
  Baijiahao: AccountType.Baijiahao,
  Alipay: AccountType.Alipay,
  Weibo: AccountType.Weibo,
  Hupu: AccountType.Hupu,
  Dayu: AccountType.Dayu,
  Zhihu: AccountType.Zhihu,
  Xueqiu: AccountType.Xueqiu,
  FacebookPage: AccountType.FacebookPage,
} as const

export type LocalDraftPlatform = (typeof LocalDraftPlatform)[keyof typeof LocalDraftPlatform]
export type DraftPlatform = AccountType
// AccountType includes the local channels. Give Zod one enum member per platform ID.
export const draftPlatformValues = Object.values(AccountType)
