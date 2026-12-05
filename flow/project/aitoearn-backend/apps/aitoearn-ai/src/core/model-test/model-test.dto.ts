import { createZodDto } from '@yikart/common'
import { z } from 'zod'

export enum ModelTestPurpose {
  Chat = 'chat',
  Image = 'image',
  Video = 'video',
  Agent = 'agent',
}

export enum ModelTestProvider {
  OpenAI = 'openai',
  Gemini = 'gemini',
  DeepSeek = 'deepseek',
  Anthropic = 'anthropic',
  Volcengine = 'volcengine',
  Grok = 'grok',
  Dashscope = 'dashscope',
}

export class ModelTestDto extends createZodDto(z.object({
  purpose: z.enum(ModelTestPurpose).describe('配置用途'),
  provider: z.enum(ModelTestProvider).describe('模型服务商'),
  model: z.string().trim().min(1).max(256).describe('实际调用的模型 ID'),
  baseUrl: z.url({ protocol: /^https?$/ }).max(2048).describe('当前填写的服务地址'),
  apiKey: z.string().trim().min(1).max(8192).describe('当前填写的密钥'),
  referenceImage: z.url({ protocol: /^https$/ }).max(4096).optional().describe('图生视频测试的首帧图片地址'),
  resolution: z.string().max(32).optional().describe('视频测试规格'),
  duration: z.number().int().positive().max(60).optional().describe('视频测试秒数'),
}).strict()) {}
