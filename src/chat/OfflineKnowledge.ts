/**
 * Searchable offline index built from the vegetable profiles (FAQs + structured fields).
 * Pure functions, no DOM — safe to import from node (tests, export scripts).
 */
import type { CharacterId } from '../vegetables/types'
import type { FAQ, VeggieProfile } from '../data/types'
import { PROFILES } from '../data/vegetableKnowledge'

// ---------- text utils ----------

const SPELLING: [RegExp, string][] = [
  [/\bfibre\b/g, 'fiber'],
  [/\bcolours?\b/g, 'color'],
  [/\bflavou?rs?\b/g, 'flavor'],
  [/\bvitamine?s?\b/g, 'vitamin'],
  [/\bvit\.?\s*(?=[a-k]\b|b6\b|b12\b)/g, 'vitamin '],
  [/\bvitamin\s*b\s*-?\s*6\b/g, 'vitamin b6'],
  [/\bvitamin\s*b\s*-?\s*9\b/g, 'folate'],
  [/\bfolic acid\b/g, 'folate'],
  [/\bbeta\s*-?\s*carotene\b/g, 'betacarotene'],
  [/\bchillies\b|\bchilis\b|\bchiles\b/g, 'chili'],
  [/\bchilli\b|\bchile\b/g, 'chili'],
  [/\btomatos\b|\btomatoe\b/g, 'tomato'],
  [/\bpotatos\b|\bpotatoe\b/g, 'potato'],
  [/\bu\b|\byu\b|\byuo\b|\bya\b/g, 'you'],
  [/\bfrm\b|\bfom\b/g, 'from'],
  [/\bcri\b|\bcrie\b/g, 'cry'],
  [/\bhw\b/g, 'how'],
  [/\bppl\b/g, 'people'],
  [/\bwanna\b/g, 'want to'],
  [/\bwhats\b|\bwhat's\b/g, 'what is'],
  [/\bur\b/g, 'your'],
  [/\br\b/g, 'are'],
  [/\bplz\b|\bpls\b/g, 'please'],
  [/\bwat\b|\bwht\b/g, 'what'],
  [/\bveggies?\b|\bvegetables\b|\bveg\b/g, 'vegetable'],
  [/\bfruits\b/g, 'fruit'],
  [/\brefrigerator\b|\brefrigerate\b/g, 'fridge'],
]

export function normalize(text: string): string {
  let t = text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '') // strip accents
    .replace(/[’‘`]/g, "'")
    .replace(/[^a-z0-9'\s-]/g, ' ')
    .replace(/(^|\s)'|'(\s|$)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  for (const [re, rep] of SPELLING) t = t.replace(re, rep)
  return t.replace(/\s+/g, ' ').trim()
}

export const STOPWORDS = new Set(
  ('a an the is are am was were be been being do does did i me my you your yours we us our it its this that these those ' +
    'of in on at to for from with and or but so if then than too very can could would should will shall may might must ' +
    'what which who whom whose how when where why there here about into over under again just really please tell know ' +
    'hey hi hello any some much many more most one ones thing things like get got im youre dont does doesnt').split(' '),
)

export function tokenize(text: string): string[] {
  return normalize(text)
    .split(/[\s-]+/)
    .map((w) => w.replace(/'s$/, '').replace(/'/g, ''))
    .filter(Boolean)
}

export function contentTokens(text: string): string[] {
  return tokenize(text).filter((w) => !STOPWORDS.has(w)).map(stem)
}

/** very light stemmer: plural/verb endings so "grows"/"growing"/"grow" meet */
export function stem(w: string): string {
  if (w.length <= 3) return w
  if (w.endsWith('ies') && w.length > 4) return w.slice(0, -3) + 'y'
  if (w.endsWith('oes') && w.length > 4) return w.slice(0, -2)
  if (w.endsWith('ing') && w.length > 5) return w.slice(0, -3)
  if (w.endsWith('ed') && w.length > 4) return w.slice(0, -2)
  if (w.endsWith('es') && /(sh|ch|x|ss)es$/.test(w)) return w.slice(0, -2)
  if (w.endsWith('s') && !w.endsWith('ss') && !w.endsWith('us')) return w.slice(0, -1)
  return w
}

export function levenshtein(a: string, b: string, max = 3): number {
  if (a === b) return 0
  if (Math.abs(a.length - b.length) > max) return max + 1
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    let rowMin = i
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost)
      // transposition (Damerau)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cur[j] = Math.min(cur[j], (prev[j - 2] ?? 0) + 1)
      rowMin = Math.min(rowMin, cur[j])
    }
    if (rowMin > max) return max + 1
    prev = cur
  }
  return prev[b.length]
}

/** allowed edit distance for a word of this length */
export function fuzzBudget(len: number): number {
  return len >= 8 ? 2 : len >= 4 ? 1 : 0
}

// ---------- veggie name detection ----------

/** aliases → character. Longest phrases are matched first. */
const ALIASES: [string, CharacterId][] = [
  ['hot pepper', 'chili'], ['chili pepper', 'chili'], ['jalapeno', 'chili'], ['chili', 'chili'], ['chilli the chili', 'chili'],
  ['bell pepper', 'pepper'], ['sweet pepper', 'pepper'], ['capsicum', 'pepper'], ['pepper', 'pepper'], ['bella', 'pepper'],
  ['tomato', 'tomato'], ['tommy', 'tomato'],
  ['carrot', 'carrot'], ['cara', 'carrot'],
  ['broccoli', 'broccoli'], ['brocoli', 'broccoli'], ['brock', 'broccoli'], ['romanesco', 'broccoli'],
  ['potato', 'potato'], ['spud', 'potato'], ['tater', 'potato'],
  ['onion', 'onion'], ['oni', 'onion'],
  ['spinach', 'spinach'], ['spina', 'spinach'],
  ['cucumber', 'cucumber'], ['cuke', 'cucumber'], ['pickle', 'cucumber'],
  ['eggplant', 'eggplant'], ['aubergine', 'eggplant'], ['brinjal', 'eggplant'], ['aubrey', 'eggplant'],
  ['pumpkin', 'pumpkin'], ['pete', 'pumpkin'],
  ['cauliflower', 'cauliflower'], ['callie', 'cauliflower'],
  ['green peas', 'peas'], ['pea pod', 'peas'], ['peas', 'peas'], ['pea', 'peas'], ['pip', 'peas'],
].sort((a, b) => b[0].length - a[0].length) as [string, CharacterId][]

/** every single-word alias (used to strip veggie names out of search tokens) */
const ALIAS_WORDS = new Map<string, CharacterId>()
for (const [alias, id] of ALIASES) if (!alias.includes(' ')) ALIAS_WORDS.set(alias, id)
/** real vegetable names that may be fuzzy-matched for typos (not character names: "brick" ≠ "brock") */
const FUZZY_NAMES: [string, CharacterId][] = [
  ['tomato', 'tomato'], ['carrot', 'carrot'], ['broccoli', 'broccoli'], ['potato', 'potato'], ['spinach', 'spinach'],
  ['cucumber', 'cucumber'], ['eggplant', 'eggplant'], ['aubergine', 'eggplant'], ['brinjal', 'eggplant'],
  ['pumpkin', 'pumpkin'], ['capsicum', 'pepper'], ['cauliflower', 'cauliflower'], ['onion', 'onion'],
]
/** real words that are one typo away from a veggie name */
const NOT_VEGGIES = new Set(['union', 'unions', 'parrot', 'parrots', 'potion', 'potions', 'carrots'])

/** Find every veggie mentioned in a (normalised) question, in order of appearance. */
export function findVeggies(text: string): CharacterId[] {
  let t = ' ' + normalize(text) + ' '
  const found: { id: CharacterId; at: number }[] = []
  for (const [alias, id] of ALIASES) {
    const re = new RegExp(`(?<=\\s)${alias}(?:e?s)?(?=\\s)`)
    const m = re.exec(t)
    if (m) {
      found.push({ id, at: m.index })
      t = t.slice(0, m.index) + ' '.repeat(m[0].length) + t.slice(m.index + m[0].length) // consume
    }
  }
  // fuzzy pass for typos ("brocolli", "cucmber", "tomatoe")
  for (const w of t.split(/\s+/)) {
    if (w.length < 5 || NOT_VEGGIES.has(w)) continue
    for (const [alias, id] of FUZZY_NAMES) {
      const close = (a: string) => Math.abs(a.length - w.length) <= 2 && levenshtein(w, a, 2) <= fuzzBudget(alias.length)
      if (w[0] === alias[0] && (close(alias) || close(alias + 's'))) {
        found.push({ id, at: t.indexOf(w) })
        break
      }
    }
  }
  const seen = new Set<CharacterId>()
  return found.sort((a, b) => a.at - b.at).map((f) => f.id).filter((id) => (seen.has(id) ? false : (seen.add(id), true)))
}

// ---------- FAQ index ----------

export interface IndexedFAQ {
  veggie: CharacterId
  tag: string // '#origin' etc. ('' if the FAQ has no tag)
  faq: FAQ
  /** stemmed content tokens of question + keys */
  tokens: Set<string>
  /** normalised key phrases (multi-word) for containment bonus */
  phrases: string[]
}

export interface VeggieIndex {
  profile: VeggieProfile
  faqs: IndexedFAQ[]
  byTag: Map<string, IndexedFAQ[]>
}

const INDEX = new Map<CharacterId, VeggieIndex>()
/** document frequency of each token across all FAQs (for IDF weighting) */
const DF = new Map<string, number>()
let DOCS = 0
function idf(t: string): number {
  return Math.log(1 + (DOCS + 1) / (1 + (DF.get(t) ?? 0)))
}
/** global vocabulary (word → frequency) for typo correction */
export const VOCAB = new Map<string, number>()

function addVocab(text: string, weight = 1) {
  for (const w of tokenize(text)) if (w.length >= 2 && !/^\d+$/.test(w)) VOCAB.set(w, (VOCAB.get(w) ?? 0) + weight)
}

function build() {
  for (const p of Object.values(PROFILES)) {
    const faqs: IndexedFAQ[] = p.faqs.map((faq) => {
      const tag = faq.keys[0]?.startsWith('#') ? faq.keys[0] : ''
      const keys = faq.keys.filter((k) => !k.startsWith('#'))
      addVocab(faq.q, 2)
      for (const k of keys) addVocab(k, 3)
      addVocab(faq.a)
      return {
        veggie: p.id,
        tag,
        faq,
        tokens: new Set(contentTokens([faq.q, ...keys].join(' '))),
        phrases: keys.map(normalize).filter((k) => k.length > 2),
      }
    })
    for (const f of faqs) { DOCS++; for (const t of f.tokens) DF.set(t, (DF.get(t) ?? 0) + 1) }
    const byTag = new Map<string, IndexedFAQ[]>()
    for (const f of faqs) if (f.tag) byTag.set(f.tag, [...(byTag.get(f.tag) ?? []), f])
    INDEX.set(p.id, { profile: p, faqs, byTag })
    addVocab([p.name, p.charName, p.family, p.nutrientSummary].join(' '))
    for (const n of p.nutrients) addVocab(n.name, 3)
  }
}
build()

export function getIndex(id: CharacterId): VeggieIndex {
  const ix = INDEX.get(id)
  if (!ix) throw new Error(`No knowledge for ${id}`)
  return ix
}

/** Extra intent words so typo correction can reach them even if no FAQ uses the word. */
export function addLexicon(words: string[]) {
  for (const w of words) VOCAB.set(w, Math.max(VOCAB.get(w) ?? 0, 50))
}

/**
 * Correct obvious typos word-by-word against the vocabulary ("whre do you com from" → "where do you come from").
 * Words already in the vocabulary, stop-words and short words are left untouched.
 */
export function correctTypos(text: string): string {
  const words = normalize(text).split(' ')
  return words
    .map((w) => {
      if (w.length < 4 || VOCAB.has(w) || STOPWORDS.has(w) || /\d/.test(w)) return w
      if (VOCAB.has(stem(w))) return w
      const budget = fuzzBudget(w.length)
      let best = w
      let bestScore = Infinity
      for (const [v, freq] of VOCAB) {
        if (v[0] !== w[0] || Math.abs(v.length - w.length) > budget) continue
        const d = levenshtein(w, v, budget)
        if (d > budget) continue
        // prefer smaller distance, same first letter, then higher frequency
        const score = d * 1000 - Math.min(freq, 400)
        if (score < bestScore) { bestScore = score; best = v }
      }
      return best
    })
    .join(' ')
}

/** token similarity with fuzzy tolerance: 1 exact, 0.7 fuzzy, 0 none */
function tokenMatch(q: string, set: Set<string>): number {
  if (set.has(q)) return 1
  const budget = fuzzBudget(q.length)
  if (!budget) return 0
  for (const t of set) if (Math.abs(t.length - q.length) <= budget && levenshtein(q, t, budget) <= budget) return 0.7
  return 0
}

export interface SearchHit {
  item: IndexedFAQ
  score: number // 0..1
}

/** Rank one veggie's FAQs against a question. */
export function searchFAQs(id: CharacterId, question: string): SearchHit[] {
  const ix = getIndex(id)
  const norm = normalize(question)
  const qTokens = [...new Set(contentTokens(question))].filter((t) => !ALIAS_WORDS.has(t) && !ALIAS_WORDS.has(t + 's'))
  if (!qTokens.length) return []
  const hits: SearchHit[] = ix.faqs.map((item) => {
    let s = 0
    let total = 0
    for (const t of qTokens) {
      const w = idf(t)
      total += w
      s += w * tokenMatch(t, item.tokens)
    }
    let score = total ? s / total : 0 // IDF-weighted coverage of the question
    const phrase = item.phrases.find((p) => p.includes(' ') && norm.includes(p))
    if (phrase) score += 0.35
    return { item, score: Math.min(1, score) }
  })
  return hits.sort((a, b) => b.score - a.score)
}
