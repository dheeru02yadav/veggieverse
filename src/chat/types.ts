import type { Action, CharacterId } from '../vegetables/types'

export type Reaction = 'happy' | 'thinking' | 'surprised' | 'excited' | 'dramatic' | 'smile' | 'sad'

export type Intent =
  | 'greeting' | 'thanks' | 'bye' | 'whoami' | 'joke' | 'more'
  | 'origin' | 'history' | 'nutrients' | 'nutrient' | 'body' | 'fiber'
  | 'rawcooked' | 'cook' | 'everyday' | 'toomuch' | 'funfact' | 'surprising'
  | 'pairing' | 'fruitveg' | 'grow' | 'varieties' | 'storage' | 'safety' | 'name' | 'color'
  | 'compare' | 'medical' | 'offtopic' | 'search' | 'unknown'

export interface ChatAnswer {
  text: string
  source: 'offline' | 'ai'
  reaction: Reaction
  action?: Action
  /** 0..1 how sure the answerer is that this addresses the question */
  confidence: number
  /** follow-up questions to offer as chips */
  related?: string[]
  /** detected intent (offline engine) — handy for tests/analytics */
  intent?: Intent
  /** if the answer came from another character's knowledge */
  routedTo?: CharacterId
}

export interface HistoryTurn {
  role: 'user' | 'assistant'
  text: string
}

export type ChatMode = 'auto' | 'offline'
