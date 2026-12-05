import { ModelTestDto, ModelTestProvider as Provider, ModelTestPurpose as Purpose } from './model-test.dto'

interface ProbeRequest {
  path: string
  body: Record<string, unknown> | FormData
  headers?: Record<string, string>
}

export function buildModelTestRequest(input: ModelTestDto): ProbeRequest | undefined {
  const { purpose, provider, model, resolution, duration, referenceImage } = input
  if (purpose === Purpose.Agent && provider === Provider.Anthropic) {
    return {
      path: '/v1/messages',
      headers: { 'x-api-key': input.apiKey, 'anthropic-version': '2023-06-01' },
      body: { model, max_tokens: 16, messages: [{ role: 'user', content: 'Reply OK.' }] },
    }
  }

  if (purpose === Purpose.Chat && [Provider.OpenAI, Provider.DeepSeek, Provider.Anthropic, Provider.Gemini].includes(provider)) {
    // Match the OpenAI-compatible endpoint used by ChatService for each channel.
    const prefix = provider === Provider.Gemini ? '/v1beta/openai' : provider === Provider.Anthropic ? '/v1' : ''
    return { path: `${prefix}/chat/completions`, body: { model, messages: [{ role: 'user', content: 'Reply OK.' }] } }
  }

  const prompt = 'A blue circle on a white background.'
  if (purpose === Purpose.Image && provider === Provider.OpenAI)
    return { path: '/images/generations', body: { model, prompt, n: 1 } }
  if (purpose === Purpose.Image && provider === Provider.Gemini) {
    return {
      path: `/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      headers: { 'x-goog-api-key': input.apiKey },
      body: { contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseModalities: ['IMAGE'] } },
    }
  }

  if (purpose !== Purpose.Video)
    return undefined
  switch (provider) {
    case Provider.Dashscope:
      return {
        path: '/api/v1/services/aigc/video-generation/video-synthesis',
        headers: { 'Authorization': `Bearer ${input.apiKey}`, 'X-DashScope-Async': 'enable' },
        body: { model, input: { prompt, media: referenceImage ? [{ type: 'first_frame', url: referenceImage }] : undefined }, parameters: { resolution, duration } },
      }
    case Provider.Grok:
      return { path: '/v1/videos/generations', body: { model, prompt, duration, resolution, image: referenceImage ? { url: referenceImage } : undefined } }
    case Provider.Volcengine:
      return {
        path: '/api/v3/contents/generations/tasks',
        body: { model, resolution, duration, content: [{ type: 'text', text: prompt }, ...(referenceImage ? [{ type: 'image_url', image_url: { url: referenceImage }, role: 'first_frame' }] : [])] },
      }
    case Provider.OpenAI: {
      const body = new FormData()
      body.set('prompt', prompt)
      body.set('model', model)
      if (duration)
        body.set('seconds', String(duration))
      return { path: '/videos', body }
    }
    default:
      return undefined
  }
}
