import { createZodDto } from '@yikart/common'
import { z } from 'zod'

export enum LiveMode { Rehearsal = 'rehearsal', Stream = 'stream' }
export enum LivePhase {
  Queued = 'queued', Starting = 'starting', Running = 'running', Stopping = 'stopping',
  Uncertain = 'uncertain', Verify = 'verify', Ended = 'ended', Failed = 'failed',
}
export enum LiveCatalog { Products = 'products', Tickets = 'tickets', Badminton = 'badminton', Workroom = 'workroom' }

export const voiceSchema = z.union([
  z.string().regex(/^zh-[A-Z]{2}-(?:[A-Za-z0-9]+-)*[A-Za-z0-9]+Neural$/).max(80),
  z.string().regex(/^kokoro:(?:\d|[1-9]\d|10[0-2])$/),
  z.literal('windows'),
])
export const presenterSchema = z.object({
  endpoint: z.string().max(512),
  model: z.string().max(128),
  defaultVoice: voiceSchema,
})
export class PresenterInputDto extends createZodDto(presenterSchema.extend({
  endpoint: z.url().max(512).refine(value => {
    if (!URL.canParse(value)) return false
    const url = new URL(value)
    const localHttp = url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
    return (url.protocol === 'https:' || localHttp) && !url.username && !url.password && !url.search && !url.hash
  }),
  model: z.string().trim().min(1).max(128),
  apiKey: z.string().regex(/^[!-~]{1,4096}$/).optional().meta({ writeOnly: true }),
  version: z.number().int().nonnegative(),
})) {
  // Unlike the generic DTO helper, a validation failure must never retain the submitted body.
  static override create(input: unknown) { return this.schema.parse(input) }
}
export class PresenterVo extends createZodDto(presenterSchema.extend({
  configured: z.boolean(),
  version: z.number().int(),
})) {}

export const profileSchema = z.object({
  catalog: z.enum(LiveCatalog).describe('直播场景，纯聊天工位仅支持排练'),
  hostName: z.string().trim().min(1).max(50).describe('主播显示名'),
  voice: voiceSchema.nullable().optional().describe('Edge 音色、kokoro:编号或 windows，留空沿用主播设置'),
  obaPort: z.number().int().min(1).max(65535).nullable().optional().describe('本账号的本机 OBA 评论端口'),
})
export class LiveProfileDto extends createZodDto(profileSchema) {}
export class LiveStartDto extends createZodDto(z.object({
  requestId: z.uuid().describe('客户端生成的幂等编号'),
  mode: z.enum(LiveMode).describe('排练或本机专属 OBS 推流'),
})) {}
