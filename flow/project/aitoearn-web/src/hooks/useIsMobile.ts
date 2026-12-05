/**
 * useIsMobile Hook
 *
 * 功能描述: 检测当前设备是否为移动端（屏幕宽度 < 768px）
 * 用于移动端适配，如禁用拖拽、切换弹窗类型等
 */
import { useSyncExternalStore } from 'react'

const query = '(max-width: 767px)'

function subscribe(onChange: () => void) {
  const media = window.matchMedia(query)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

function getSnapshot() {
  return window.matchMedia(query).matches
}

function getServerSnapshot() {
  return false
}

/**
 * 检测当前是否为移动端设备
 * @returns boolean - true 表示移动端，false 表示桌面端
 */
export function useIsMobile() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
