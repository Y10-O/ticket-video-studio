export enum ConfigFileFormat {
  Json = 'json',
  Yaml = 'yaml',
}

export enum ConfigEditorServiceTarget {
  Server = 'server',
  Ai = 'ai',
}

export interface ConfigEditorConfigVo {
  config: Record<string, unknown>
  format: ConfigFileFormat
}

export interface ConfigEditorConfigDto {
  config: Record<string, unknown>
}

export type ModelTestPurpose = 'chat' | 'image' | 'video' | 'agent'

export interface ModelTestInput {
  purpose: ModelTestPurpose
  provider: 'openai' | 'anthropic' | 'gemini' | 'deepseek' | 'dashscope' | 'grok' | 'volcengine'
  model: string
  apiKey: string
  baseUrl: string
  referenceImage?: string
  resolution?: string
  duration?: number
}

export interface ModelTestResult {
  outcome: 'completed' | 'accepted' | 'credentials' | 'permission' | 'quota' | 'model' | 'address' | 'timeout' | 'network' | 'rejected' | 'unavailable'
  taskId?: string
}
