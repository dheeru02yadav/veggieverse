import { useSyncExternalStore } from 'react'
import type { CharacterId } from '../vegetables/types'

/** tiny global UI store (no library): loading/intro, open chat, menus */
interface AppState {
  ready: boolean
  introStart: number // performance.now() when the hero intro began
  chat: CharacterId | null
  menu: boolean
  settings: boolean
}
let s: AppState = { ready: false, introStart: 0, chat: null, menu: false, settings: false }
const subs = new Set<() => void>()
export const app = {
  get: () => s,
  set(p: Partial<AppState>) { s = { ...s, ...p }; subs.forEach((f) => f()) },
}
export function useApp<T>(sel: (s: AppState) => T): T {
  return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => sel(s))
}
/** seconds since the hero intro started (0 before loading finishes) */
export const introTime = () => (s.ready ? (performance.now() - s.introStart) / 1000 : 0)
export const openChat = (id: CharacterId) => app.set({ chat: id })
