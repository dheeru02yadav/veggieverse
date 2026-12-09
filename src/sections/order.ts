import type { VeggieId } from '../vegetables/types'

/** The journey, top to bottom. After the garden the page wraps back to the hero (infinite loop). */
export type Chapter =
  | { kind: 'veggie'; id: string; veggie: VeggieId }
  | { kind: 'digestion' | 'globe' | 'personalities' | 'facts' | 'ask' | 'garden'; id: string; title: string; sub: string; emoji: string; bg: string }

const v = (veggie: VeggieId): Chapter => ({ kind: 'veggie', id: `ch-${veggie}`, veggie })

export const CHAPTERS: Chapter[] = [
  v('tomato'), v('carrot'), v('broccoli'),
  { kind: 'digestion', id: 'plate-to-body', title: 'From Plate to Body', sub: 'What happens when we eat veggies', emoji: '🍽️', bg: '#ffd0d6' },
  v('potato'), v('onion'), v('spinach'),
  { kind: 'globe', id: 'origin-map', title: 'Origin Map', sub: 'Where every veggie began', emoji: '🌍', bg: '#a8dcff' },
  v('cucumber'), v('eggplant'), v('pumpkin'),
  { kind: 'personalities', id: 'personalities', title: 'Personalities', sub: 'If veggies had personalities', emoji: '🎭', bg: '#e3d4ff' },
  v('pepper'), v('cauliflower'), v('peas'),
  { kind: 'facts', id: 'fun-facts', title: 'Facts That Sound Fake', sub: 'True, we promise', emoji: '🤯', bg: '#ffe27a' },
  { kind: 'ask', id: 'ask', title: 'Ask Any Vegetable', sub: 'Chat with the whole cast', emoji: '💬', bg: '#bff0d4' },
  { kind: 'garden', id: 'garden', title: 'The Garden', sub: 'Everyone comes home', emoji: '🌻', bg: '#d9f5b8' },
]

export const VEGGIE_ORDER = CHAPTERS.filter((c): c is Extract<Chapter, { kind: 'veggie' }> => c.kind === 'veggie').map((c) => c.veggie)
