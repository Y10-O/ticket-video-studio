import { Injectable } from '@nestjs/common'
import axios from 'axios'
import { z } from 'zod'
import { config } from '../../config'
import { ModelTestDto, ModelTestProvider, ModelTestPurpose } from './model-test.dto'
import { buildModelTestRequest } from './model-test.request'
import { resolveModelTestAddress } from './model-test.transport'
import { ModelTestVo, ModelTestOutcome as Outcome } from './model-test.vo'

const text = z.string().min(1)
const reply = z.object({ choices: z.array(z.object({ message: z.object({ content: text }) })).min(1) })
const agentTextBlock = z.object({ type: z.literal('text'), text })
const agentReply = z.object({
  content: z.array(z.unknown()).refine(parts => parts.some(part => agentTextBlock.safeParse(part).success)),
})
const imageReply = z.object({ data: z.array(z.union([z.object({ b64_json: text }), z.object({ url: text })])).min(1) })
const geminiReply = z.object({ candidates: z.array(z.object({ content: z.object({ parts: z.array(z.unknown()) }) })) })
const task = z.object({ id: text.optional(), request_id: text.optional(), status: text.optional(), output: z.object({ task_id: text, task_status: text.optional() }).optional() })

const upstreamError = z.object({
  code: z.string().optional(),
  error: z.object({
    code: z.union([z.string(), z.number()]).optional(),
    type: z.string().optional(),
    details: z.array(z.object({ reason: z.string().optional() })).optional(),
  }).optional(),
})

function rejection(status: number, body: unknown): Outcome {
  const data = upstreamError.safeParse(body).data
  const codes = [data?.code, data?.error?.code, data?.error?.type, ...(data?.error?.details ?? []).map(detail => detail.reason)]
  if (status === 401 || codes.includes('API_KEY_INVALID') || codes.includes('invalid_api_key'))
    return Outcome.Credentials
  if (status === 402 || status === 429 || codes.includes('insufficient_quota'))
    return Outcome.Quota
  if (status === 403)
    return Outcome.Permission
  if (status === 404 || codes.includes('model_not_found'))
    return Outcome.Model
  return Outcome.Rejected
}

function readResult(input: ModelTestDto, body: unknown): ModelTestVo {
  if (input.purpose === ModelTestPurpose.Video) {
    const data = task.safeParse(body).data
    if (['FAILED', 'CANCELED', 'CANCELLED', 'EXPIRED'].includes((data?.status ?? data?.output?.task_status ?? '').toUpperCase()))
      return { outcome: Outcome.Rejected }
    const taskId = data?.id ?? data?.request_id ?? data?.output?.task_id
    return taskId ? { outcome: Outcome.Accepted, taskId } : { outcome: Outcome.Rejected }
  }
  if (input.purpose === ModelTestPurpose.Image && input.provider === ModelTestProvider.Gemini) {
    const data = geminiReply.safeParse(body).data
    const image = z.object({ inlineData: z.object({ mimeType: z.string().startsWith('image/'), data: text }) })
    const ok = data?.candidates.some(candidate => candidate.content.parts.some(part => image.safeParse(part).success))
    return { outcome: ok ? Outcome.Completed : Outcome.Rejected }
  }
  const schema = input.purpose === ModelTestPurpose.Chat ? reply : input.purpose === ModelTestPurpose.Image ? imageReply : agentReply
  return { outcome: schema.safeParse(body).success ? Outcome.Completed : Outcome.Rejected }
}

@Injectable()
export class ModelTestService {
  async test(input: ModelTestDto): Promise<ModelTestVo> {
    const request = buildModelTestRequest(input)
    if (!request)
      return { outcome: Outcome.Model }
    const agent = input.purpose === ModelTestPurpose.Agent
    const configuredBase = agent ? config.agent.baseUrl : config.ai[input.provider].baseUrl
    try {
      const address = await resolveModelTestAddress(input.baseUrl, configuredBase ?? '')
      if (!address)
        return { outcome: Outcome.Address }
      const baseURL = agent ? address.baseURL.replace(/\/v1\/messages\/?$/, '') : address.baseURL
      const response = await axios.post<unknown>(request.path, request.body, {
        ...address,
        baseURL,
        headers: request.headers ?? { Authorization: `Bearer ${input.apiKey}` },
        timeout: 120000,
        signal: AbortSignal.timeout(120000),
        maxRedirects: 0,
        maxContentLength: 32 * 1024 * 1024,
        proxy: false,
        validateStatus: () => true,
      })
      if (response.status < 200 || response.status >= 300)
        return { outcome: rejection(response.status, response.data) }
      return readResult(input, response.data)
    }
    catch (error) {
      const timeout = axios.isAxiosError(error) && ['ECONNABORTED', 'ETIMEDOUT', 'ERR_CANCELED'].includes(error.code ?? '')
      return { outcome: timeout ? Outcome.Timeout : Outcome.Network }
    }
  }
}
