import { ResponseCode } from '@yikart/common'
import { expect, it } from 'vitest'
import { AgentRuntimeService } from './agent-runtime.service'

it('requires an Agent API key before spawning Claude', () => {
  const service: AgentRuntimeService = Object.create(AgentRuntimeService.prototype)
  expect(() => service.claudeQuery([], [], new AbortController(), {})).toThrow(expect.objectContaining({ code: ResponseCode.AiCallFailed }))
})
