export type LiveCatalog = 'products' | 'tickets' | 'badminton' | 'workroom'
export type LiveMode = 'rehearsal' | 'stream'
export type LivePhase = 'queued' | 'starting' | 'running' | 'stopping' | 'uncertain' | 'verify' | 'ended' | 'failed'
export interface LiveProfile { catalog: LiveCatalog, hostName: string, voice?: string | null, obaPort?: number | null }
export interface PresenterSettings { endpoint: string, model: string, defaultVoice: string, configured: boolean, version: number }
export interface LiveAccount { id: string, nickname: string, profile: LiveProfile, stream: boolean }
export interface LiveSession {
  id: string
  accountId: string
  nickname: string
  profile: LiveProfile
  mode: LiveMode
  phase: LivePhase
  active: boolean
  platformEnded: boolean
  detail: string
  updatedAt: string
  createdAt: string
  preview?: string
  output?: string
  desk?: string
}
export interface LiveDashboard { available: boolean, accounts: LiveAccount[], sessions: LiveSession[] }
