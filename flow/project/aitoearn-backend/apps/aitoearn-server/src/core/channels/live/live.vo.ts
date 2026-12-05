import { createZodDto } from '@yikart/common'
import { z } from 'zod'
import { LiveMode, LivePhase, profileSchema } from './live.dto'

export const sessionSchema = z.object({
  id: z.uuid().describe('场次编号'),
  accountId: z.string().describe('主账号编号'),
  nickname: z.string().describe('开场时的账号昵称'),
  profile: profileSchema.describe('本场主播配置快照'),
  mode: z.enum(LiveMode).describe('输出方式'),
  phase: z.enum(LivePhase).describe('本机执行状态'),
  active: z.boolean().describe('是否占用账号'),
  platformEnded: z.boolean().describe('操作员是否已确认平台关播'),
  updatedAt: z.coerce.date().describe('最近状态变更时间'),
  createdAt: z.coerce.date().describe('创建时间'),
  detail: z.string().describe('最近执行信息'),
  preview: z.string().optional().describe('本机预览入口'),
  output: z.string().optional().describe('本机带声音的浏览器源'),
  desk: z.string().optional().describe('本场操作台入口'),
})
export class LiveSessionVo extends createZodDto(sessionSchema) {}
export class LiveDashboardVo extends createZodDto(z.object({
  available: z.boolean().describe('本机是否已安装导播执行器'),
  accounts: z.array(z.object({
    id: z.string().describe('账号编号'), nickname: z.string().describe('账号昵称'),
    stream: z.boolean().describe('已配置专属 OBS 输出'),
    profile: profileSchema.describe('下场配置'),
  })).describe('用户的抖音账号'),
  sessions: z.array(sessionSchema).describe('活动场次及最近历史'),
})) {}
