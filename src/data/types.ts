/**
 * Knowledge schema for every vegetable. Rendering code never hard-codes facts — it reads these.
 * Accuracy rules: no invented dates or nutrient quantities. Quantities only where they come from
 * USDA FoodData Central (cite `source`). Uncertain history is flagged with `certainty`.
 */
import type { CharacterId, Expression, VeggieId } from '../vegetables/types'

export type Certainty = 'established' | 'likely' | 'debated'

export interface HistoryStep {
  era: string // e.g. "c. 7,000 years ago" or "1500s" — only as precise as sources allow
  title: string // short headline
  text: string // 1–2 kid-friendly sentences
  scene: 'wild' | 'ancient-garden' | 'market' | 'voyage' | 'farm' | 'modern'
  certainty: Certainty
}

export interface Origin {
  region: string // e.g. "Western South America (Andes)"
  lat: number // approximate centre of the origin region, for the globe
  lon: number
  certainty: Certainty
  note: string // what is known vs uncertain
  /** major spread routes for the globe arcs: [label, lat, lon] in order */
  spread: { label: string; lat: number; lon: number; era: string }[]
}

export interface Nutrient {
  name: string // "Vitamin C"
  group: 'vitamin' | 'mineral' | 'fiber' | 'phytonutrient' | 'macronutrient'
  /** qualitative level relative to a typical serving: e.g. "good source", "contains" */
  level: 'excellent source' | 'good source' | 'contains'
  /** optional quantity, ONLY if taken from USDA FoodData Central */
  amount?: { value: string; per: string; source: string }
  /** what this nutrient does in the body (general, established role — not a health claim) */
  role: string
  color: string // particle colour for the nutrient explorer
}

export interface CookingInfo {
  methods: { name: 'raw' | 'steamed' | 'boiled' | 'roasted' | 'sautéed' | 'baked' | 'fried'; note: string }[]
  /** how cooking changes texture / digestibility / nutrients (balanced, no "always healthier") */
  changes: { aspect: 'texture' | 'digestibility' | 'nutrient retention' | 'nutrient availability' | 'flavour' | 'safety'; text: string }[]
  rawColor: string
  cookedColor: string
  bestWays: string[]
  /** some vegetables should not be eaten raw (e.g. potato) */
  rawNote?: string
}

export interface FAQ {
  q: string
  /** extra phrasings / keywords that should match this entry */
  keys: string[]
  a: string
}

export interface Personality {
  title: string // "The Smart One"
  traits: string[] // 3 adjectives
  intro: string // first-person 1–2 sentence intro, in character
  greeting: string // chat greeting, e.g. "Hey! I'm Tommy the Tomato! 🍅 Curious about me? Ask me anything!"
  voice: string // style guide for answers, e.g. "friendly, energetic, punny"
  catchphrases: string[] // short in-character openers / sign-offs
  signatureAction: 'wave' | 'jump' | 'bounce' | 'spin' | 'think' | 'dance' | 'flex' | 'cry' | 'sneeze' | 'shy' | 'cheer'
  expression: Expression
}

export interface VeggieProfile {
  id: CharacterId
  name: string // "Tomato"
  charName: string // "Tommy the Tomato"
  emoji: string
  scientificName: string
  family: string // "Nightshade family (Solanaceae)"
  botanical: { isFruit: boolean; partEaten: string; explanation: string }
  colors: { main: string; accent: string; bg: string; ink: string }
  personality: Personality
  origin: Origin
  history: HistoryStep[] // 4–6 steps, chronological
  cultures: string[] // role in different food cultures (2–4 short lines)
  varieties: string // how varieties changed over time
  nutrients: Nutrient[] // 4–6
  nutrientSummary: string
  cooking: CookingInfo
  growing: { how: string; season: string; partOfPlant: string; funGrowFact: string }
  pairings: string[]
  funFacts: string[] // 3–5, true and checkable
  tooMuch: string // balanced "what if I eat too much" answer
  everyDay: string // balanced "what if I eat you every day" answer
  allergyNote?: string
  faqs: FAQ[] // 12+ entries
  suggested: string[] // 5–6 suggested questions for the chat
  sources: string[] // reference names/URLs used
}

export type ProfileMap = Partial<Record<CharacterId, VeggieProfile>>
export type { VeggieId }
