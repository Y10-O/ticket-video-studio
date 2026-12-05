import type { LiveDashboard, LiveMode, LiveProfile, LiveSession, PresenterSettings } from './live.types'
import http from '@/utils/request'

const base = 'v2/channels/live'
export function getPresenterSettings() { return http.get<PresenterSettings>(`${base}/presenter`, undefined, true) }
export function savePresenterSettings(input: Omit<PresenterSettings, 'configured'> & { apiKey?: string }) {
  return http.put<PresenterSettings>(`${base}/presenter`, input)
}
export function getLiveDashboard() { return http.get<LiveDashboard>(base, undefined, true) }
export function saveLiveProfile(id: string, profile: LiveProfile) {
  return http.put<LiveProfile>(`${base}/${encodeURIComponent(id)}/profile`, profile)
}
export function startLiveSession(id: string, mode: LiveMode, requestId: string) {
  return http.post<LiveSession>(`${base}/${encodeURIComponent(id)}/sessions`, { requestId, mode })
}
export function updateLiveSession(id: string, session: string, action: 'stop' | 'confirm-ended') {
  return http.post<LiveSession>(`${base}/${encodeURIComponent(id)}/sessions/${session}/${action}`, {})
}
