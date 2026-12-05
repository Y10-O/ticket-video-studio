import { z } from 'zod'

const shareUrl = z.url({ protocol: /^https$/, hostname: /^(?:[a-z0-9-]+\.)*(?:douyin|iesdouyin)\.com$/i })
  .max(2048).refine((link) => {
    if (!/^https:\/\//i.test(link) || !URL.canParse(link)) return false
    const url = new URL(link)
    return !url.username && !url.password && !url.port && !/[\s\\]/.test(link)
  })

const event = z.object({
  match: z.string().trim().min(1).max(100).describe('赛事或对阵名称'),
  date: z.iso.date().describe('比赛日期'),
})
export const douyinTicketSchema = z.discriminatedUnion('kind', [
  event.extend({ kind: z.literal('mini_program'), target: shareUrl.describe('小程序购票页分享链接') }),
  event.extend({ kind: z.literal('life_product'), target: z.union([shareUrl, z.string().regex(/^\d{1,30}$/)]).describe('生活服务票品链接或商品 ID') }),
]).nullable().describe('本地抖音视频赛事门票')
