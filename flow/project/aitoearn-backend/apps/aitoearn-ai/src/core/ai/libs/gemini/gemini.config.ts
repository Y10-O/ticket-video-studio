import { createZodDto } from '@yikart/common'
import { z } from 'zod'

export const geminiConfigSchema = z.object({
  apiKey: z.string().describe('Gemini Image Generation API Key'),
  baseUrl: z.string().describe('Gemini Image Generation Base URL'),
})

export class GeminiConfig extends createZodDto(geminiConfigSchema) { }
