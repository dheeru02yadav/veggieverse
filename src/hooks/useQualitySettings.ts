import { useSyncExternalStore } from 'react'
import type { Quality } from '../vegetables/types'
import { prefersReduced } from '../utils/scroll'

/** Adaptive quality: picked from the device, overridable in the settings panel. */
export interface Settings {
  quality: Quality
  auto: boolean
  reducedMotion: boolean
  sound: boolean
  volume: number
  music: boolean
}

function detect(): Quality {
  const mobile = matchMedia('(max-width: 760px)').matches || /Android|iPhone|iPad/i.test(navigator.userAgent)
  const cores = navigator.hardwareConcurrency ?? 4
  const mem = (navigator as unknown as { deviceMemory?: number }).deviceMemory ?? 8
  if (mobile || cores <= 4 || mem <= 4) return mobile ? 'low' : 'medium'
  return 'high'
}

const saved = (() => { try { return JSON.parse(localStorage.getItem('vv-settings') ?? '{}') as Partial<Settings> } catch { return {} } })()
let state: Settings = {
  quality: detect(),
  auto: true,
  reducedMotion: prefersReduced,
  sound: false, // sound always starts OFF until the visitor enables it
  volume: saved.volume ?? 0.6,
  music: saved.music ?? true,
}
if (saved.auto === false && saved.quality) { state.auto = false; state.quality = saved.quality }
if (saved.reducedMotion !== undefined) state.reducedMotion = saved.reducedMotion || prefersReduced

const subs = new Set<() => void>()
export const settings = { get: () => state }
export function setSettings(p: Partial<Settings>) {
  state = { ...state, ...p }
  if (p.auto) state.quality = detect()
  const { quality, auto, reducedMotion, volume, music } = state
  localStorage.setItem('vv-settings', JSON.stringify({ quality, auto, reducedMotion, volume, music }))
  subs.forEach((f) => f())
}
export function useSettings() {
  return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => state)
}
export const dprFor = (q: Quality): [number, number] => (q === 'high' ? [1, 2] : q === 'medium' ? [1, 1.5] : [0.75, 1])
