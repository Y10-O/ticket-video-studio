import type { AddressInfo } from 'node:net'
import { createServer } from 'node:http'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { ModelTestProvider as Provider, ModelTestPurpose as Purpose } from './model-test.dto'
import { ModelTestService } from './model-test.service'
import { resolveModelTestAddress } from './model-test.transport'

const settings = vi.hoisted(() => ({ apiKey: 'saved-fixture', baseUrl: '' }))
vi.mock('../../config', () => ({
  config: {
    agent: settings,
    ai: Object.fromEntries(['openai', 'anthropic', 'gemini', 'deepseek', 'volcengine', 'dashscope', 'grok'].map(key => [key, settings])),
  },
}))

describe('model test', () => {
  const service = new ModelTestService()
  let status = 200
  let response: unknown
  let seen: { path?: string, key?: string, body: string }
  const server = createServer(async (req, res) => {
    const chunks: Buffer[] = []
    for await (const data of req) chunks.push(data)
    seen = { path: req.url, key: String(req.headers.authorization ?? req.headers['x-api-key'] ?? req.headers['x-goog-api-key']), body: Buffer.concat(chunks).toString() }
    res.writeHead(status, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify(response))
  })

  beforeAll(async () => {
    await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))
    settings.baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  })
  afterAll(async () => {
    await new Promise<void>((resolve, reject) => server.close(err => err ? reject(err) : resolve()))
  })

  it.each([
    [Purpose.Chat, Provider.OpenAI, '/chat/completions', { choices: [{ message: { content: 'OK' } }] }],
    [Purpose.Chat, Provider.Gemini, '/v1beta/openai/chat/completions', { choices: [{ message: { content: 'OK' } }] }],
    [Purpose.Chat, Provider.Anthropic, '/v1/chat/completions', { choices: [{ message: { content: 'OK' } }] }],
    [Purpose.Chat, Provider.DeepSeek, '/chat/completions', { choices: [{ message: { content: 'OK' } }] }],
    [Purpose.Agent, Provider.Anthropic, '/v1/messages', { content: [{ type: 'text', text: 'OK' }] }],
    [Purpose.Image, Provider.OpenAI, '/images/generations', { data: [{ b64_json: 'test-image' }] }],
    [Purpose.Image, Provider.Gemini, '/v1beta/models/test-model:generateContent', { candidates: [{ content: { parts: [{ inlineData: { mimeType: 'image/png', data: 'test-image' } }] } }] }],
  ] as const)('tests %s using %s', async (purpose, provider, path, upstream) => {
    status = 200
    response = upstream
    const result = await service.test({ purpose, provider, model: 'test-model', baseUrl: settings.baseUrl, apiKey: 'draft-fixture' })
    expect(result).toEqual({ outcome: 'completed' })
    expect(seen.path).toBe(path)
    expect(seen.key).toContain('draft-fixture')
    expect(settings.apiKey).toBe('saved-fixture')
  })

  it.each([
    [Provider.Grok, '/v1/videos/generations', { request_id: 'task' }],
    [Provider.Volcengine, '/api/v3/contents/generations/tasks', { id: 'task' }],
    [Provider.Dashscope, '/api/v1/services/aigc/video-generation/video-synthesis', { output: { task_id: 'task' } }],
    [Provider.OpenAI, '/videos', { id: 'task' }],
  ] as const)('reports asynchronous acceptance for %s', async (provider, path, upstream) => {
    response = upstream
    status = 200
    const result = await service.test({ purpose: Purpose.Video, provider, model: 'test-model', baseUrl: settings.baseUrl, apiKey: 'fixture' })
    expect(result).toEqual({ outcome: 'accepted', taskId: 'task' })
    expect(seen.path).toBe(path)
    expect(seen.body).toContain('test-model')
  })

  it.each([[200, 'rejected'], [302, 'rejected'], [401, 'credentials'], [403, 'permission'], [404, 'model'], [429, 'quota']])('handles upstream status %s', async (code, outcome) => {
    status = Number(code)
    response = { error: 'must never reach the browser' }
    const result = await service.test({ purpose: Purpose.Chat, provider: Provider.OpenAI, model: 'test-model', baseUrl: settings.baseUrl, apiKey: 'fixture' })
    expect(result).toEqual({ outcome })
  })

  it('only permits a private endpoint when it matches the running provider address', async () => {
    await expect(resolveModelTestAddress(settings.baseUrl, settings.baseUrl)).resolves.toBeDefined()
    await expect(resolveModelTestAddress(settings.baseUrl, '')).resolves.toBeUndefined()
    await expect(resolveModelTestAddress('https://127.0.0.1', '')).resolves.toBeUndefined()
    await expect(resolveModelTestAddress('https://[::1]', '')).resolves.toBeUndefined()
  })

  it('recognizes credential errors in a provider-specific bad request', async () => {
    status = 400
    response = { error: { code: 400, details: [{ reason: 'API_KEY_INVALID' }] } }
    const result = await service.test({ purpose: Purpose.Image, provider: Provider.Gemini, model: 'test-model', baseUrl: settings.baseUrl, apiKey: 'fixture' })
    expect(result).toEqual({ outcome: 'credentials' })
  })

  it('reports an immediately failed video task even if it contains an ID', async () => {
    status = 200
    response = { output: { task_id: 'failed-task', task_status: 'FAILED' } }
    const result = await service.test({ purpose: Purpose.Video, provider: Provider.Dashscope, model: 'test-model', baseUrl: settings.baseUrl, apiKey: 'fixture' })
    expect(result).toEqual({ outcome: 'rejected' })
  })
})
