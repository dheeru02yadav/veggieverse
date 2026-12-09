/** Tiny pub-sub so the 3D scene can react to the chat without coupling to React state. */
import type { Action, CharacterId } from '../vegetables/types'
import type { Reaction } from './types'

export type ChatEventType = 'open' | 'close' | 'thinking' | 'talking' | 'reaction' | 'idle'

export interface ChatEvent {
  type: ChatEventType
  veggie: CharacterId
  reaction?: Reaction
  action?: Action
  /** for 'talking': rough seconds the character should animate its mouth */
  duration?: number
}

type Listener = (e: ChatEvent) => void
const listeners = new Set<Listener>()

export const chatBus = {
  emit(e: ChatEvent): void {
    for (const fn of [...listeners]) {
      try { fn(e) } catch (err) { console.error('[chatBus] listener error', err) }
    }
  },
  on(fn: Listener): () => void {
    listeners.add(fn)
    return () => { listeners.delete(fn) }
  },
}
