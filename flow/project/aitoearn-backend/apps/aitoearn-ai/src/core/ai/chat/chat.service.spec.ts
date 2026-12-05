import { UserType } from '@yikart/common'
import { describe, expect, it, vi } from 'vitest'
import { config } from '../../../config'
import { ChatService } from './chat.service'

describe('chat provider routing', () => {
  it('sends each catalog model to its own provider endpoint', async () => {
    const createRawStream = vi.fn().mockResolvedValue([])
    const service: ChatService = Object.assign(Object.create(ChatService.prototype), {
      openaiService: { createRawStream },
      modelsConfigService: { config: config.ai.models },
    })
    const endpoints = {
      openai: config.ai.openai.baseUrl,
      deepseek: config.ai.deepseek.baseUrl,
      gemini: config.ai.gemini.baseUrl + '/v1beta/openai',
      anthropic: config.ai.anthropic.baseUrl + '/v1',
    }
    for (const { name, channel } of config.ai.models.chat) {
      await service.proxyChatStream({
        userId: 'user', userType: UserType.User, model: name,
        messages: [{ role: 'user', content: 'test' }],
      })
      expect(createRawStream).toHaveBeenLastCalledWith(
        expect.objectContaining({ model: name }),
        expect.objectContaining({ baseUrl: endpoints[channel], apiKey: config.ai[channel].apiKey }),
      )
    }
  })
})
