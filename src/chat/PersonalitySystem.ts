/**
 * Personality wrapper: adds in-character flavour around an answer. It NEVER changes the factual
 * text it wraps — it only prepends an opener / appends a closer, both fact-free.
 */
import type { CharacterId } from '../vegetables/types'
import type { VeggieProfile } from '../data/types'
import type { Intent, Reaction } from './types'

/** Fact-free openers per character (style only). */
const OPENERS: Record<CharacterId, string[]> = {
  tomato: ['Ooh, juicy question!', "Let's ketchup on that!", 'Tomato-tastic question!', 'Ha, I love this one!'],
  carrot: ['Ooh, an adventure question!', "Let's dig in!", 'Great question, explorer!', 'Ready for this?'],
  broccoli: ['*pushes glasses up* Excellent question.', 'Ah, a scientific inquiry!', 'Fascinating question!', 'Let me consult my brain florets…'],
  potato: ['Ahh, good one, buddy.', 'No rush — here’s the scoop.', 'Easy-peasy, my friend.', 'Chill question, I like it.'],
  onion: ['*gasp* What a question!', 'Oh, this one gets me right in the layers!', 'Prepare yourself…', 'Sniff… such a beautiful question!'],
  spinach: ['What a lovely question!', 'Happy to help, friend.', 'Let’s grow your knowledge!', 'Oh, I like this one.'],
  cucumber: ['Cool question.', 'Stay chill — here’s the deal.', 'Easy, my friend.', 'Nice and calm: here goes.'],
  eggplant: ['Ah, darling, what a question.', 'How delightfully curious!', 'Let me paint you a picture…', 'Exquisite question!'],
  pumpkin: ['HO HO, great question, little friend!', 'Big question for a big pumpkin!', 'Ah, I love that one!', 'Gather round!'],
  pepper: ['Yay, colourful question!', 'Ooh, fun one!', 'Brilliant question!', 'Hooray, I know this!'],
  cauliflower: ['What a kind question!', 'Oh, happy to help!', 'Lovely question, friend.', 'Let me tell you softly…'],
  peas: ['Pea-ople, assemble!', 'Team huddle — great question!', 'All three of us know this one!', 'Pod squad, go!'],
  chili: ['Heh heh, spicy question!', 'Ooh, you’re playing with fire!', 'Buckle up, it’s getting hot!', 'Mwa-ha-ha, I know this one!'],
}

/** Clean, classic veggie jokes — wordplay only, no claims. */
const JOKES: Record<CharacterId, string[]> = {
  tomato: ['Why did the tomato turn red? Because it saw the salad dressing! 🍅', 'How do you fix a broken tomato? With tomato paste!'],
  carrot: ['What’s orange and sounds like a parrot? A carrot! 🥕', 'Why did the carrot win the race? It was just a-head of lettuce!'],
  broccoli: ['What did the broccoli say to the celery? Quit stalking me! 🥦', '*adjusts glasses* Why do I study so hard? I want to be the top of my stalk. …I’ll see myself out.'],
  potato: ['What do you call a lazy potato? A couch potato — hey, that’s me! 🥔', 'What do you call a potato that watches sports? A spec-tater!'],
  onion: ['Why did the onion cry at the party? Everyone kept peeling off early! 🧅', 'What did the onion say to its friend? You make me feel layered!'],
  spinach: ['Why is spinach so polite? It always turns over a new leaf! 🥬', 'What did the spinach say in the garden? Let’s stick together, we’re a bunch!'],
  cucumber: ['What did one cucumber say to the other? Stay cool — we’re kind of a big dill. 🥒', 'Why do cucumbers make great friends? They never get in a pickle… okay, sometimes.'],
  eggplant: ['Why did the eggplant become an artist? It had a real flair for purple. 🍆', 'What does an eggplant say at the gallery? Simply aubergeous!'],
  pumpkin: ['What do you call a pumpkin that guards the patch? A security gourd! 🎃', 'Why are pumpkins round? Because they’re a-gourd-able!'],
  pepper: ['Why did the bell pepper get a medal? It was outstanding in its field! 🫑', 'Why am I never late? Because I always ring my own bell! 🫑'],
  cauliflower: ['The writer Mark Twain joked that cauliflower is “nothing but cabbage with a college education.” I’ll take that as a compliment! 🤍', 'What do you call a sleepy cauliflower? A snoozy floret!'],
  peas: ['What do peas say when they leave? Peas out! 🫛', 'Why are we so peaceful? We’re all about world peas!'],
  chili: ['Why did the chili pepper wear a jacket? It wanted to be a little less hot! 🌶️', 'What do you call a stolen chili? A hot pepper! Heh heh.'],
}

/** Tiny deterministic RNG so the same question gives the same flavour (handy for tests). */
export function seeded(seed: string): () => number {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619)
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    h ^= h >>> 16
    return (h >>> 0) / 4294967296
  }
}

/** "Tommy the Tomato" → "Tommy", "Pumpkin Pete" → "Pete", "The Pea Pod Trio" → "the Pea Pod Trio" */
export function shortName(p: VeggieProfile): string {
  const n = p.charName
  if (/^the /i.test(n)) return 'the ' + n.slice(4)
  if (n.includes(' the ')) return n.split(' the ')[0]
  return n.split(' ').slice(-1)[0]
}

/** answers that must stay serious (safety / health) get no jokey opener or closer */
const SERIOUS = /toxic|poison|never (eat|share|touch)|doctor|dietitian|danger|serious|solanine|blood thinn|allerg|kidney|choking|touch your eyes|in your eyes|wash your hands/i

const pick = <T,>(arr: T[], r: () => number): T => arr[Math.floor(r() * arr.length) % arr.length]

/** Intents whose FAQ text is already fully in character — only occasionally add flavour. */
const NO_OPENER: Intent[] = ['greeting', 'thanks', 'bye', 'whoami', 'joke', 'medical', 'offtopic', 'unknown']

/** does the answer already open with an interjection ("Ho ho!", "Darling, …", "Fascinating question!")? */
function hasOwnOpener(text: string): boolean {
  const firstSentence = text.split(/(?<=[.!?…])\s/)[0] ?? ''
  return /question|^\*|^(oh|ooh|ah|ahh|ha|heh|ho|yay|hooray|darling|yes|no|yep|nope|well|hmm|wow|whoa|sniff|uh|okay|ok)\b/i.test(firstSentence) || firstSentence.split(' ').length <= 3
}

/** catchphrases that read well at the END of an answer */
function closers(p: VeggieProfile): string[] {
  return p.personality.catchphrases.filter((c) => !/…$|\.\.\.$|incoming|^let me|^let's|^here|^ready|question/i.test(c))
}

export function wrap(p: VeggieProfile, text: string, intent: Intent, seed: string): string {
  if (NO_OPENER.includes(intent) || SERIOUS.test(text)) return text
  const r = seeded(seed + p.id)
  let out = text
  if (r() < 0.4 && !hasOwnOpener(text)) out = `${pick(OPENERS[p.id], r)} ${out}`
  const cs = closers(p)
  if (r() < 0.22 && cs.length) {
    const closer = pick(cs, r)
    if (!out.includes(closer) && !/[?]$/.test(out)) out = `${out} ${closer}`
  }
  return out
}

/** "a tomato" / "an onion" / "a pea pod" */
export function kind(p: VeggieProfile): { one: string; many: string } {
  const special: Partial<Record<CharacterId, { one: string; many: string }>> = {
    peas: { one: 'a pea pod', many: 'peas' },
    pepper: { one: 'a bell pepper', many: 'bell peppers' },
    chili: { one: 'a chili pepper', many: 'chilies' },
    tomato: { one: 'a tomato', many: 'tomatoes' },
    potato: { one: 'a potato', many: 'potatoes' },
    spinach: { one: 'a spinach plant', many: 'spinach' },
    broccoli: { one: 'a broccoli', many: 'broccoli' },
    cauliflower: { one: 'a cauliflower', many: 'cauliflowers' },
  }
  const n = p.name.toLowerCase()
  return special[p.id] ?? { one: `${/^[aeiou]/.test(n) ? 'an' : 'a'} ${n}`, many: `${n}s` }
}

export function joke(p: VeggieProfile, seed: string): string {
  return pick(JOKES[p.id], seeded(seed))
}

export function greeting(p: VeggieProfile): string {
  return p.personality.greeting
}

export function whoAmI(p: VeggieProfile): string {
  return `${p.personality.intro} They call me “${p.personality.title}”. Ask me about my origins, nutrients, cooking, history or fun facts!`
}

export function thanks(p: VeggieProfile, seed: string): string {
  const r = seeded(seed)
  const lines = [
    `You're welcome! Got another question for ${shortName(p)}? ${p.emoji}`,
    `Anytime! Asking questions is the best way to learn. ${p.emoji}`,
    `Happy to help! Want to hear a fun fact next? ${p.emoji}`,
  ]
  return pick(lines, r)
}

export function bye(p: VeggieProfile): string {
  return `Bye for now! Come back anytime — ${p.charName} will be right here. ${p.emoji}`
}

export function offTopic(p: VeggieProfile, seed: string): string {
  const k = kind(p)
  const lines = [
    `Ha! That's outside my garden, friend — I'm ${k.one}, not a search engine! But ask me anything about ${k.many}.`,
    `Hmm, that's a question for someone without leaves! I only know about ${k.many} — history, nutrients, cooking and fun facts.`,
    `Whoa, I'd love to help, but I'm just ${k.one}! Let's talk veggies instead.`,
  ]
  return pick(lines, seeded(seed)) + ' Try one of these:'
}

export function dontKnow(p: VeggieProfile, seed: string): string {
  const lines = [
    `Hmm, I'm not sure about that one — and I don't want to make something up! Maybe try asking it another way, or pick one of these:`,
    `Good question, but that one's not in my knowledge patch, so I won't guess. Here's what I can tell you about:`,
    `Ooh, I honestly don't know that one. I only share facts I'm sure of! How about one of these?`,
  ]
  return pick(lines, seeded(seed + p.id))
}

export function routedIntro(_from: VeggieProfile, to: VeggieProfile): string {
  const who = shortName(to)
  return `That's a question for my pal ${to.charName} ${to.emoji}! Here's what ${who} ${who.startsWith('the ') ? 'say' : 'says'}:`
}

export const MEDICAL_DISCLAIMER =
  "I'm a vegetable, not a doctor! For anything about your own health, talk to a doctor or a registered dietitian — everyone's needs are different."

export function reactionFor(p: VeggieProfile, intent: Intent): Reaction {
  const dramaQueen = p.id === 'onion'
  switch (intent) {
    case 'greeting': case 'whoami': return 'happy'
    case 'thanks': case 'bye': return 'smile'
    case 'joke': return 'excited'
    case 'funfact': case 'surprising': case 'fruitveg': return dramaQueen ? 'dramatic' : 'surprised'
    case 'nutrients': case 'nutrient': case 'body': case 'fiber': return 'excited'
    case 'origin': case 'history': return dramaQueen ? 'dramatic' : 'happy'
    case 'toomuch': case 'medical': case 'safety': return 'thinking'
    case 'unknown': return 'sad'
    case 'offtopic': return 'smile'
    case 'compare': return 'thinking'
    default: return dramaQueen ? 'dramatic' : 'happy'
  }
}
