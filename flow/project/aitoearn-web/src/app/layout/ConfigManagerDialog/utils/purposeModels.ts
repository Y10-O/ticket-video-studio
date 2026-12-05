import type { ModelTestInput, ModelTestPurpose } from '@/api/config-editor/config-editor.types'
import { getValueAtPath, isRecord } from './configPath'

interface PurposeModel {
  name: string
  provider: ModelTestInput['provider']
  runtime: string
  referenceRequired?: boolean
  resolution?: string
  duration?: number
}

function objects(value: unknown) {
  return Array.isArray(value) ? value.filter(isRecord) : []
}

function strings(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
}

export function getPurposeModels(config: Record<string, unknown>, purpose: ModelTestPurpose): PurposeModel[] {
  const models = (path: string[]) => objects(getValueAtPath(config, ['ai', 'models', ...path]))
  if (purpose === 'agent') {
    return strings(getValueAtPath(config, ['agent', 'models'])).map(name => ({ name, provider: 'anthropic', runtime: name }))
  }
  if (purpose === 'image') {
    return [
      ...models(['image', 'generation']).flatMap(item => typeof item.name === 'string'
        ? [{ name: item.name, provider: 'openai' as const, runtime: typeof item.runtimeModel === 'string' ? item.runtimeModel : item.name }] : []),
      ...models(['chat']).flatMap(item => typeof item.name === 'string' && item.channel === 'gemini' && strings(item.outputModalities).includes('image')
        ? [{ name: item.name, provider: 'gemini' as const, runtime: item.name }] : []),
    ]
  }
  if (purpose === 'chat') {
    return models(['chat']).flatMap(({ name, channel, outputModalities }) => {
      if (typeof name !== 'string' || !strings(outputModalities).includes('text'))
        return []
      if (channel !== 'openai' && channel !== 'deepseek' && channel !== 'gemini' && channel !== 'anthropic')
        return []
      return [{ name, provider: channel, runtime: name }]
    })
  }
  return models(['video', 'generation']).flatMap((item) => {
    const { name, channel } = item
    if (typeof name !== 'string' || (channel !== 'grok' && channel !== 'volcengine' && channel !== 'openai' && channel !== 'dashscope'))
      return []
    const modes = strings(item.modes)
    const referenceRequired = !modes.includes('text2video')
    if (referenceRequired && (!modes.includes('image2video') || channel === 'openai'))
      return []
    const defaults = isRecord(item.defaults) ? item.defaults : {}
    const resolution = typeof defaults.resolution === 'string' ? defaults.resolution : strings(item.resolutions)[0]
    const durations = Array.isArray(item.durations) ? item.durations.filter((v): v is number => typeof v === 'number' && v > 0) : []
    const duration = durations.length ? Math.min(...durations) : undefined
    const mode = referenceRequired ? 'image2video' : 'text2video'
    const mapping = objects(item.runtimeModels)
      .filter(row => (!row.mode || row.mode === mode) && (!row.resolution || row.resolution === resolution))
      .sort((a, b) => Number(!!b.mode) + Number(!!b.resolution) - Number(!!a.mode) - Number(!!a.resolution))[0]
    if (channel === 'dashscope' && typeof mapping?.model !== 'string')
      return []
    return [{ name, provider: channel, runtime: channel === 'dashscope' ? String(mapping.model) : name, referenceRequired, duration, resolution }]
  })
}
