/**
 * "Ask any vegetable" answer engine.
 *  - Offline: intent detection + fuzzy FAQ search over the curated knowledge base. Never invents facts:
 *    every factual sentence comes from a profile; when unsure it says so and suggests questions.
 *  - AI (optional): if the backend reports an AI key, questions go to /api/chat; any failure → offline.
 */
import type { Action, CharacterId } from '../vegetables/types'
import type { Nutrient, VeggieProfile } from '../data/types'
import { PROFILES, getProfile } from '../data/vegetableKnowledge'
import {
  addLexicon, contentTokens, correctTypos, findVeggies, getIndex, normalize, searchFAQs, VOCAB,
  type IndexedFAQ,
} from './OfflineKnowledge'
import * as Persona from './PersonalitySystem'
import { askAI, isAIAvailable } from './AIProvider'
import type { ChatAnswer, ChatMode, HistoryTurn, Intent } from './types'

export type { ChatAnswer, ChatMode, HistoryTurn, Intent } from './types'

// ---------------------------------------------------------------- intent patterns

type Rule = [Intent, RegExp]

/** Order matters: first match wins (after medical / off-topic / nutrient / comparison checks). */
const RULES: Rule[] = [
  ['rawcooked', /\b(raw|uncooked)\b|\bcook(ed|ing)? (vs|or|versus)\b|\bcooking (destroy|change|kill|ruin|reduce|affect|remove)|\b(better|healthier) cooked\b/],
  ['everyday', /\b(every ?day|daily|each day|every single day|every morning|every night)\b/],
  ['toomuch', /\b(too (much|many)|a lot of|lots of|over ?eat|eat so much|so many|side effects?|bad for|harmful|unhealthy|a ton of|eat only)\b/],
  ['storage', /\b(store|storing|storage|keep (you|it|them|\w+)? ?fresh|fridge|freez\w*|shelf|last longer|go bad|goes bad|spoil|rot|ripen)\b/],
  ['pairing', /\b(pair|pairs|pairing|go(es)? (well |good |great |best |nicely )?with|combine|combo|eat (you|it|them|\w+) with|match(es)? with|best (food )?friends?|partner|tastes? good with)\b/],
  ['fruitveg', /\b(fruit or (a )?vegetable|vegetable or (a )?fruit|berry|botanic\w*|technically (a )?(fruit|vegetable)|really a (fruit|vegetable)|(is|are) (a |an |the )?(\w+ )?(a |an )?(fruit|vegetable)|(considered|count as|classed as|called) a (fruit|vegetable)|actually a (fruit|vegetable))\b/],
  ['color', /\bwhy (are|is) (you|it|they|\w+) (so )?(red|orange|green|purple|white|yellow|black)\b|\bwhat (gives|makes) (you|it|them|\w+) (your |its |their |so )?(colou?r|red|orange|green|purple|white)\b/],
  ['name', /\b(why (are|is) (you|it|they|\w+) called|name (mean|come)|meaning of (your|the) name|where does (your|the|its) name|how did (you|it) get (your|its) name)\b/],
  ['origin', /\b(where (are|do|did|were|was|is) (you|it|they|\w+) ?(originally |first )?(from|come from|originate|grown|found|native)|origin\w*|native|come from|comes from|came from|birthplace|homeland|which country|what country|where .* from)\b/],
  ['history', /\b(history|historic\w*|ancient|how old|how long have|first (eaten|grown|discovered|used|cultivated)|when did (people|humans)|discovered|invent\w*|domesticat\w*|your story|in the past|aztecs?|egypt\w*|romans?|explorers?|columbus|famine)\b/],
  ['surprising', /\b(surpris\w*|weird\w*|strange\w*|craz\w*|shock\w*|unbelievable|mind ?blow\w*|did you know|unusual|bizarre|secret)\b/],
  ['funfact', /\b(fun ?facts?|cool facts?|interesting|trivia|random facts?|tell me something|something cool|a fact|facts? about)\b/],
  ['fiber', /\b(fiber|roughage)\b/],
  ['cook', /\b(how (do|should|can|to|would) (i |you |we )?(cook|prepare|make|eat|use|serve)|best way to (cook|eat|prepare|enjoy|serve)|recipes?|dish(es)?|meals?|cook\w*|bake|roast|fry|boil|steam|salad|soup)\b/],
  ['safety', /\b(safe|poison\w*|toxic|danger\w*|deadly|solanine|green (skin|potato|bits))\b/],
  ['varieties', /\b(colou?rs?|varieties|variety|types?|kinds?|sorts?|different (ones|versions))\b/],
  ['grow', /\b(grow|grows|grown|growing|plant(ed|ing)?|garden\w*|seeds?|farm\w*|harvest\w*|soil|sprout\w*|seasons?|vines?|underground|pollinat\w*|flowers?)\b/],
  ['body', /\b(help (my|the|your|our)? ?body|good for (me|you|my|the|your|us|health|kids)|benefits?|why (should|do|would) (i|we|people|kids) eat|how (do|does|can|will) (you|it|they) help|healthy|health|nutritious|help me)\b/],
  ['nutrients', /\b(vitamins?|nutrients?|nutrition\w*|minerals?|what (is|are|s) in (you|it|them)|what do you (have|contain)|contain\w*|good stuff|superfood|made of)\b/],
  ['joke', /\b(jokes?|make me laugh|puns?|something funny|be funny)\b/],
  ['whoami', /^(who|what) are you$|\b(who are you|your name|introduce yourself|about yourself|what is your name|whats your name)\b/],
  ['more', /^(tell me )?(more|another( one| fact)?|one more|what else|anything else|go on|and then|keep going|again)$/],
]

const GREETING = /^(hi+|hello+|hey+|heya|hiya|yo|hola|namaste|howdy|sup|greetings|good (morning|afternoon|evening)|hey there|hi there|hello there)\b/
const HOW_ARE_YOU = /\b(how are you|how r you|hows it going|how is it going|how do you feel|whats up)\b/
const THANKS = /\b(thanks?|thank you|thx|ty|cheers|appreciate it|awesome|great answer|cool thanks|nice)\b/
const BYE = /\b(bye|goodbye|see you|see ya|good night|gotta go|got to go|cya)\b/

const MEDICAL = /\b(disease\w*|cure\w*|curing|cancer|tumou?r|diabet\w*|heart (attack|disease|problem)|blood pressure|hypertension|cholesterol|allerg\w*|symptoms?|pregnan\w*|breastfeed\w*|medication\w*|medicines?|meds|pills?|drugs?|warfarin|blood thinners?|doctor|sick|illness|ill|treatment|treat (my|a|an|the)|kidney stones?|kidney|ibs|gout|arthritis|acne|lose weight|weight loss|diet plan|infection|covid|flu|fever|my baby|infant|toddler|eczema|asthma|anaemi\w*|anemi\w*|migraine|stomach ?ache|constipat\w*|diarrh\w*|prevent\w*|immunity boost\w*|detox\w*)\b/

const OFFTOPIC = /\b(spaceships?|crayons?|homework|maths?|equation|algebra|football|soccer|cricket|basketball|minecraft|fortnite|roblox|video games?|movies?|weather|president|prime minister|capital of|bitcoin|crypto|youtube|tiktok|instagram|songs?|music|singer|cars?|planets?|dinosaurs?|computers?|coding|python|javascript|girlfriend|boyfriend|marry|phone|iphone|android|pokemon|anime|superhero|space ?ship|rocket|money|stock)\b/

/** add intent vocabulary to the typo-correction dictionary */
addLexicon([
  'where', 'come', 'from', 'origin', 'history', 'vitamin', 'vitamins', 'nutrients', 'nutrition', 'mineral', 'minerals',
  'every', 'daily', 'raw', 'cooked', 'cook', 'cooking', 'better', 'fiber', 'healthy', 'body', 'help', 'eat', 'eating',
  'fruit', 'vegetable', 'grow', 'growing', 'plant', 'pair', 'pairs', 'combine', 'fun', 'fact', 'facts', 'surprising',
  'interesting', 'store', 'storage', 'fridge', 'colors', 'color', 'varieties', 'types', 'too', 'much', 'many',
  'potassium', 'iron', 'magnesium', 'folate', 'calcium', 'protein', 'lycopene', 'betacarotene', 'antioxidant',
  'calories', 'water', 'sugar', 'safe', 'poisonous', 'allergy', 'allergic', 'pregnant', 'medicine', 'disease',
  'recipe', 'best', 'way', 'happens', 'what', 'which', 'why', 'how', 'when', 'tell', 'about', 'joke', 'hello',
  'thanks', 'thank', 'native', 'ancient', 'healthier', 'compare', 'versus', 'than', 'related', 'family', 'cousin',
])

// ---------------------------------------------------------------- nutrient matching

interface NutrientQuery { label: string; re: RegExp; match: (n: Nutrient) => boolean }
const lc = (n: Nutrient) => normalize(n.name)
const NUTRIENT_QUERIES: NutrientQuery[] = [
  { label: 'vitamin C', re: /\bvitamin c\b|\bascorbic\b/, match: (n) => lc(n).includes('vitamin c') },
  { label: 'vitamin A', re: /\bvitamin a\b|\bbetacarotene\b|\bcarotene\b|\bcarotenoids?\b|\bretinol\b/, match: (n) => /vitamin a|betacarotene|carotene/.test(lc(n)) },
  { label: 'vitamin K', re: /\bvitamin k\b/, match: (n) => lc(n).includes('vitamin k') },
  { label: 'vitamin B6', re: /\bvitamin b6\b|\bb6\b/, match: (n) => lc(n).includes('b6') },
  { label: 'vitamin E', re: /\bvitamin e\b/, match: (n) => lc(n).includes('vitamin e') },
  { label: 'folate', re: /\bfolate\b|\bfolic\b/, match: (n) => lc(n).includes('folate') },
  { label: 'potassium', re: /\bpotassium\b/, match: (n) => lc(n).includes('potassium') },
  { label: 'iron', re: /\biron\b/, match: (n) => lc(n) === 'iron' || lc(n).startsWith('iron') },
  { label: 'magnesium', re: /\bmagnesium\b/, match: (n) => lc(n).includes('magnesium') },
  { label: 'calcium', re: /\bcalcium\b/, match: (n) => lc(n).includes('calcium') },
  { label: 'manganese', re: /\bmanganese\b/, match: (n) => lc(n).includes('manganese') },
  { label: 'protein', re: /\bproteins?\b/, match: (n) => lc(n).includes('protein') },
  { label: 'thiamin', re: /\bthiamine?\b|\bvitamin b1\b/, match: (n) => lc(n).includes('thiamin') },
  { label: 'choline', re: /\bcholine\b/, match: (n) => lc(n).includes('choline') },
  { label: 'lycopene', re: /\blycopene\b/, match: (n) => lc(n).includes('lycopene') },
  { label: 'quercetin', re: /\bquercetin\b/, match: (n) => lc(n).includes('quercetin') },
  { label: 'capsaicin', re: /\bcapsaicin\b/, match: (n) => lc(n).includes('capsaicin') },
  { label: 'lutein', re: /\blutein\b|\bzeaxanthin\b/, match: (n) => lc(n).includes('lutein') },
  { label: 'antioxidants', re: /\bantioxidants?\b|\bphytonutrients?\b/, match: (n) => n.group === 'phytonutrient' },
]

function detectNutrient(t: string): NutrientQuery | null {
  const known = NUTRIENT_QUERIES.find((q) => q.re.test(t))
  if (known) return known
  // any other vitamin ("vitamin b12", "vitamin d") — we can still answer honestly
  const m = /\bvitamin (b\d{1,2}|[a-z])\b/.exec(t)
  if (m) {
    const label = `vitamin ${m[1].toUpperCase()}`
    return { label, re: new RegExp(`\\bvitamin ${m[1]}\\b`), match: (n) => lc(n).includes(`vitamin ${m[1]}`) }
  }
  return null
}

/** parse "13.7 mg" → { v: 13.7, unit: 'mg' } */
function parseAmount(s: string): { v: number; unit: string } | null {
  const m = /([\d,.]+)\s*(mg|µg|ug|mcg|g)\b/.exec(s)
  if (!m) return null
  return { v: parseFloat(m[1].replace(/,/g, '')), unit: m[2].replace(/ug|mcg/, 'µg') }
}

/** "Vitamin C" → "vitamin C", "Iron" → "iron" (keeps letters like C/K/B6) */
export const nice = (s: string) => (/^[A-Z][a-z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s)
const article = (level: string) => (/^[aeiou]/i.test(level) ? 'an' : 'a')

const levelPhrase = (n: Nutrient, who: 'I' | string) => {
  const name = nice(n.name)
  if (who === 'I') return n.level === 'contains' ? `I contain some ${name}` : `I'm ${n.level === 'excellent source' ? 'an excellent' : 'a good'} source of ${name}`
  return n.level === 'contains' ? `${who} contains some ${name}` : `${who} is ${n.level === 'excellent source' ? 'an excellent' : 'a good'} source of ${name}`
}

const amountPhrase = (n: Nutrient) =>
  n.amount ? ` USDA FoodData Central lists about ${n.amount.value} per ${n.amount.per}.` : ''

// ---------------------------------------------------------------- helpers

const TAG: Partial<Record<Intent, string[]>> = {
  origin: ['#origin'], history: ['#history', '#origin'], nutrients: ['#nutrients'], body: ['#body', '#nutrients'],
  fiber: ['#fiber'], rawcooked: ['#rawcooked'], cook: ['#cook', '#rawcooked'], everyday: ['#everyday'],
  toomuch: ['#toomuch'], funfact: ['#funfact'], surprising: ['#surprising', '#funfact'], pairing: ['#pairing'],
  fruitveg: ['#fruitveg'], grow: ['#grow'], varieties: ['#varieties', '#color'], storage: ['#storage'],
  safety: ['#safety', '#toomuch'], name: ['#name', '#history'], color: ['#color', '#varieties'],
}

function alreadySaid(history: HistoryTurn[], text: string): boolean {
  const probe = text.slice(0, 48)
  return history.some((h) => h.role === 'assistant' && h.text.includes(probe))
}

/** cheap topic label for a question (used to avoid suggesting what was just answered) */
function topicOf(q: string): string {
  const t = normalize(q)
  const nq = detectNutrient(t)
  if (nq) return 'nutrient:' + nq.label
  for (const [intent, re] of RULES) if (re.test(t)) return intent
  return t
}

function relatedQuestions(p: VeggieProfile, history: HistoryTurn[], exclude: string[] = [], n = 3): string[] {
  const askedTopics = new Set([...history.filter((h) => h.role === 'user').map((h) => h.text), ...exclude].filter(Boolean).map(topicOf))
  const pool = [...p.suggested, ...p.faqs.map((f) => f.q)]
  const out: string[] = []
  const used = new Set<string>()
  for (const q of pool) {
    const topic = topicOf(q)
    if (askedTopics.has(topic) || used.has(topic)) continue
    used.add(topic)
    out.push(q)
    if (out.length >= n) break
  }
  return out
}

function fieldAnswer(p: VeggieProfile, intent: Intent): string | null {
  switch (intent) {
    case 'origin': return p.origin.note
    case 'history': return p.history.slice(0, 3).map((h) => `${h.era}: ${h.text}`).join(' ')
    case 'nutrients': return p.nutrientSummary
    case 'body': return p.nutrients.slice(0, 3).map((n) => n.role).join(' ')
    case 'fiber': {
      const f = p.nutrients.find((n) => n.group === 'fiber')
      return f ? `${levelPhrase(f, 'I')}.${amountPhrase(f)} ${f.role}` : null
    }
    case 'rawcooked': return [p.cooking.rawNote, ...p.cooking.changes.map((c) => c.text)].filter(Boolean).slice(0, 3).join(' ')
    case 'cook': return `My favourite ways to be cooked: ${p.cooking.bestWays.join('; ')}.`
    case 'everyday': return p.everyDay
    case 'toomuch': return p.tooMuch
    case 'funfact': return p.funFacts[0] ?? null
    case 'pairing': return `I pair perfectly with ${listify(p.pairings)}!`
    case 'fruitveg': return p.botanical.explanation
    case 'grow': return `${p.growing.how} ${p.growing.season}`
    case 'varieties': case 'color': return p.varieties
    case 'safety': return p.cooking.rawNote ?? p.allergyNote ?? null
    default: return null
  }
}

function listify(items: string[]): string {
  const xs = items.map(nice)
  return xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`
}

function actionFor(p: VeggieProfile, intent: Intent): Action | undefined {
  switch (intent) {
    case 'greeting': return p.personality.signatureAction === 'cry' ? 'wave' : (p.personality.signatureAction as Action)
    case 'whoami': return p.personality.signatureAction as Action
    case 'bye': return 'wave'
    case 'thanks': return 'nod'
    case 'joke': return p.id === 'onion' ? 'cry' : 'bounce'
    case 'funfact': case 'surprising': case 'fruitveg': return 'surprise'
    case 'nutrients': case 'nutrient': case 'body': case 'fiber': return 'flex'
    case 'unknown': case 'medical': case 'compare': return 'think'
    case 'offtopic': return 'shake'
    case 'pairing': case 'cook': return 'eat'
    case 'history': case 'origin': return p.id === 'onion' ? 'cry' : 'talk'
    default: return 'talk'
  }
}

// ---------------------------------------------------------------- core

interface Core { text: string; intent: Intent; confidence: number; faq?: IndexedFAQ; related?: string[] }

function pickTagged(p: VeggieProfile, intent: Intent, question: string, history: HistoryTurn[]): Core | null {
  const ix = getIndex(p.id)
  const hits = searchFAQs(p.id, question)
  const scoreOf = (f: IndexedFAQ) => hits.find((h) => h.item === f)?.score ?? 0
  const best = hits[0]
  for (const tag of TAG[intent] ?? []) {
    const tagged = ix.byTag.get(tag)
    if (!tagged?.length) continue
    let chosen = tagged.reduce((a, b) => (scoreOf(b) > scoreOf(a) ? b : a))
    // a different FAQ that matches the words much better wins (e.g. "can I eat pumpkin seeds?" vs #grow)
    if (best && best.score >= 0.75 && best.item.tag !== tag && best.score > scoreOf(chosen) + 0.3) chosen = best.item
    // for repeat fun facts, rotate to something not said yet
    if ((intent === 'funfact' || intent === 'surprising') && alreadySaid(history, chosen.faq.a)) return null
    return { text: chosen.faq.a, intent, confidence: 0.92, faq: chosen }
  }
  const fa = fieldAnswer(p, intent)
  return fa ? { text: fa, intent, confidence: 0.8 } : null
}

function funFactRotation(p: VeggieProfile, history: HistoryTurn[], seed: string): Core {
  const ix = getIndex(p.id)
  const pool = [
    ...(ix.byTag.get('#funfact') ?? []).map((f) => f.faq.a),
    ...(ix.byTag.get('#surprising') ?? []).map((f) => f.faq.a),
    ...p.funFacts,
  ]
  const fresh = pool.filter((t) => !alreadySaid(history, t))
  if (fresh.length) {
    const lead = pool.length - fresh.length > 0 ? 'Here’s another one: ' : ''
    return { text: lead + fresh[0], intent: 'funfact', confidence: 0.9 }
  }
  const r = Persona.seeded(seed)
  return { text: `You've heard all my best facts! Here's a favourite again: ${pool[Math.floor(r() * pool.length)]}`, intent: 'funfact', confidence: 0.85 }
}

function nutrientAnswer(p: VeggieProfile, nq: NutrientQuery, question: string): Core {
  const n = p.nutrients.find(nq.match)
  if (n) return { text: `${levelPhrase(n, 'I')}!${amountPhrase(n)} ${n.role}`, intent: 'nutrient', confidence: 0.92 }
  // maybe an FAQ covers it (e.g. "#protein", "#iron")
  const hit = searchFAQs(p.id, question)[0]
  if (hit && hit.score >= 0.6 && contentTokens(hit.item.faq.q + ' ' + hit.item.faq.keys.join(' ')).some((t) => nq.re.test(t))) {
    return { text: hit.item.faq.a, intent: 'nutrient', confidence: 0.85, faq: hit.item }
  }
  const stars = p.nutrients.filter((x) => x.level !== 'contains').map((x) => x.name)
  const top = stars.length ? stars : p.nutrients.slice(0, 3).map((x) => x.name)
  return {
    text: `${capital(nq.label)} isn't one of my headline nutrients, so I don't have a trusted number to share for it. What I'm known for: ${listify(top)}.`,
    intent: 'nutrient',
    confidence: 0.75,
  }
}

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const first = (p: VeggieProfile) => Persona.shortName(p)

function rankNutrient(nq: NutrientQuery): Core | null {
  const rows: { p: VeggieProfile; n: Nutrient; v: number; unit: string }[] = []
  for (const p of Object.values(PROFILES)) {
    const n = p.nutrients.find(nq.match)
    const a = n?.amount && parseAmount(n.amount.value)
    if (n && a && /100 g/.test(n.amount!.per)) rows.push({ p, n, v: a.v, unit: a.unit })
  }
  if (rows.length < 2) return null
  const unit = rows[0].unit
  const same = rows.filter((r) => r.unit === unit).sort((a, b) => b.v - a.v).slice(0, 3)
  const list = same.map((r) => `${r.p.charName} ${r.p.emoji} (${r.n.amount!.value})`).join(', then ')
  const chiliNote = same[0].p.id === 'chili' ? ' (Chilli wins per gram, but people usually eat only a little chili at a time!)' : ''
  return {
    text: `Great question! Among us VeggieVerse friends, per 100 g raw (USDA FoodData Central), the most ${nq.label} goes to: ${list}.${chiliNote} Eating lots of different veggies is the best way to cover everything!`,
    intent: 'compare',
    confidence: 0.85,
  }
}

function compare(self: VeggieProfile, other: VeggieProfile, nq: NutrientQuery | null): Core {
  if (nq) {
    const a = self.nutrients.find(nq.match)
    const b = other.nutrients.find(nq.match)
    const pa = a?.amount && parseAmount(a.amount.value)
    const pb = b?.amount && parseAmount(b.amount.value)
    if (a && b && pa && pb && pa.unit === pb.unit && a.amount!.per === b.amount!.per) {
      const winner = pa.v === pb.v ? 'We tie' : pa.v > pb.v ? 'I have more' : `${capital(first(other))} has more`
      return {
        text: `Per ${a.amount!.per} (USDA FoodData Central): I have about ${a.amount!.value} of ${nq.label}, and ${other.charName} has about ${b.amount!.value}. ${winner}! But every veggie brings different nutrients, so eating both is the real win.`,
        intent: 'compare',
        confidence: 0.9,
      }
    }
    const mine = a ? levelPhrase(a, 'I') : `${capital(nq.label)} isn't one of my headline nutrients`
    const theirs = b ? levelPhrase(b, other.charName) : `${nq.label} isn't one of ${first(other)}'s headline nutrients`
    return { text: `${mine}, and ${theirs}. Different veggies shine at different things — that's why a colourful plate is best!`, intent: 'compare', confidence: 0.8 }
  }
  const stars = (p: VeggieProfile) => {
    const s = p.nutrients.filter((n) => n.level !== 'contains').map((n) => n.name)
    return listify((s.length ? s : p.nutrients.map((n) => n.name)).slice(0, 3))
  }
  return {
    text: `There's no single "best" vegetable — we're a team! I'm known for ${stars(self)}, while ${other.charName} ${other.emoji} is known for ${stars(other)}. Eating a rainbow of different veggies gives your body the widest mix of nutrients.`,
    intent: 'compare',
    confidence: 0.85,
  }
}

function relation(self: VeggieProfile, other: VeggieProfile): Core {
  const genus = (p: VeggieProfile) => p.scientificName.split(' ')[0]
  const binomial = (p: VeggieProfile) => p.scientificName.split(/[ (,;]+/).slice(0, 2).join(' ')
  if (self.id === other.id) return { text: `That's me!`, intent: 'compare', confidence: 0.6 }
  if (binomial(self) === binomial(other))
    return { text: `Yes — ${other.charName} and I are the very same species, ${binomial(self)}! Farmers bred different varieties over time to grow different parts of the plant.`, intent: 'compare', confidence: 0.9 }
  if (genus(self) === genus(other) && (self.scientificName.includes(binomial(other)) || other.scientificName.includes(binomial(self))))
    return { text: `Yes! ${other.charName} and I are super close — many of us are even the same species, ${self.scientificName.includes(binomial(other)) ? binomial(other) : binomial(self)}, in the ${self.family}.`, intent: 'compare', confidence: 0.9 }
  if (genus(self) === genus(other))
    return { text: `Yes! ${other.charName} and I are close cousins — we're both in the genus ${genus(self)}, part of the ${self.family}.`, intent: 'compare', confidence: 0.9 }
  if (self.family === other.family)
    return { text: `Yes! ${other.charName} and I are in the same plant family: the ${self.family}.`, intent: 'compare', confidence: 0.9 }
  return { text: `Not closely! I'm in the ${self.family}, while ${other.charName} is in the ${other.family}. We're still great friends on a plate, though!`, intent: 'compare', confidence: 0.88 }
}

function medical(p: VeggieProfile, t: string): Core {
  const ix = getIndex(p.id)
  const tagText = (tag: string) => ix.byTag.get(tag)?.[0]?.faq.a
  let info: string
  if (/allerg/.test(t)) {
    info = tagText('#allergy') ?? p.allergyNote ?? `I don't have specific allergy information about ${p.name.toLowerCase()}s, but any food can cause a reaction in some people.`
  } else if (/warfarin|blood thinner|medication|medicine|meds|pills?|drugs?/.test(t)) {
    const k = p.nutrients.find((n) => /vitamin k/i.test(n.name) && n.level !== 'contains')
    info = k
      ? `I'm ${article(k.level)} ${k.level} of vitamin K, and vitamin K matters for people taking certain blood-thinning medicines — they're usually advised to keep their vitamin K intake steady rather than suddenly changing it.`
      : 'Some foods can affect how certain medicines work, so it is always worth checking.'
    info += ' A doctor or pharmacist can tell you what is right with your medicine.'
  } else if (/kidney/.test(t)) {
    info = tagText('#oxalate') ?? tagText('#safety') ?? 'People with kidney problems sometimes get special food advice.'
  } else if (/pregnan|breastfeed|my baby|infant|toddler/.test(t)) {
    info = 'Vegetables are usually part of healthy eating at every stage of life, and washing them well before eating is always a good idea. But needs during pregnancy and for babies are special.'
  } else if (/lose weight|weight loss|diet plan/.test(t)) {
    info = `${p.nutrientSummary} A healthy weight depends on your whole eating pattern, sleep and activity — not one food.`
  } else {
    info = `No single food can cure or prevent a disease on its own. What I can tell you is what's inside me: ${p.nutrientSummary}`
  }
  return { text: `${info} ${Persona.MEDICAL_DISCLAIMER}`, intent: 'medical', confidence: 0.8 }
}

function looksOffTopic(t: string): boolean {
  if (OFFTOPIC.test(t)) return true
  const toks = contentTokens(t)
  if (!toks.length) return false
  // nothing in the question is a word we know from the vegetable world
  return toks.every((w) => !VOCAB.has(w) && !VOCAB.has(w + 's'))
}

/** Answer as `p` (no routing). */
function core(p: VeggieProfile, t: string, t0: string, history: HistoryTurn[], seed: string): Core {
  // 1. nutrient-specific
  const nq = detectNutrient(t)
  if (nq && !/\bfiber\b/.test(t)) {
    if (/\b(which|what|who)\b.*\b(vegetable|veggie|one|of you|friend)\b.*\b(most|highest|best|richest|more)\b|\b(most|highest|richest)\b.*\b(vegetable|veggie)\b/.test(t)) {
      const r = rankNutrient(nq)
      if (r) return r
    }
    return nutrientAnswer(p, nq, t)
  }
  // 2. rule-based intents
  for (const [intent, re] of RULES) {
    if (!re.test(t) && !(t0 && re.test(t0))) continue
    if (intent === 'joke') return { text: Persona.joke(p, seed), intent, confidence: 0.9 }
    if (intent === 'whoami') return { text: Persona.whoAmI(p), intent, confidence: 0.95 }
    if (intent === 'more') return funFactRotation(p, history, seed)
    if (intent === 'funfact' || intent === 'surprising') {
      const c = pickTagged(p, intent, t, history)
      return c ?? funFactRotation(p, history, seed)
    }
    const c = pickTagged(p, intent, t, history)
    if (c) return c
  }
  // 3. free search over FAQs
  const hits = searchFAQs(p.id, t)
  const best = hits[0]
  if (best && best.score >= 0.55) return { text: best.item.faq.a, intent: 'search', confidence: Math.min(0.88, best.score), faq: best.item }
  // 4. honest fallback
  return { text: '', intent: 'unknown', confidence: Math.max(0.1, best?.score ?? 0) }
}

const COMPARE_WORDS = /\b(vs|versus|compare\w*|than|better|healthier|best|difference|differ|or|beat|winner|more)\b/
const RELATION_WORDS = /\b(related|relative|cousins?|family|same (family|species|plant|genus))\b/

export function answerOffline(id: CharacterId, question: string, history: HistoryTurn[] = []): ChatAnswer {
  const p = getProfile(id)
  const raw = question.slice(0, 500)
  const seed = normalize(raw) + history.length
  const t0 = normalize(raw)
  const t = correctTypos(t0)

  const done = (c: Core, prof: VeggieProfile = p, extra: Partial<ChatAnswer> = {}): ChatAnswer => {
    const text = c.intent === 'unknown' || extra.routedTo ? c.text : Persona.wrap(prof, c.text, c.intent, seed)
    return {
      text,
      source: 'offline',
      reaction: Persona.reactionFor(p, c.intent),
      action: actionFor(p, c.intent),
      confidence: c.confidence,
      related: c.related ?? relatedQuestions(prof, history, [raw, c.faq?.faq.q ?? '']),
      intent: c.intent,
      ...extra,
    }
  }

  if (!t) return done({ text: `${p.personality.greeting}`, intent: 'greeting', confidence: 0.5 })

  const words = t.split(' ')
  const short = words.length <= 6

  // greetings / small talk
  if (HOW_ARE_YOU.test(t) && short) return done({ text: `I'm feeling fresh and happy, thanks for asking! ${p.emoji} What would you like to know about me?`, intent: 'greeting', confidence: 0.9 })
  if (GREETING.test(t) && words.length <= 4) return done({ text: Persona.greeting(p), intent: 'greeting', confidence: 0.95 })
  if (THANKS.test(t) && short && !/\?/.test(raw)) return done({ text: Persona.thanks(p, seed), intent: 'thanks', confidence: 0.9 })
  if (BYE.test(t) && short) return done({ text: Persona.bye(p), intent: 'bye', confidence: 0.9 })

  // medical / health-advice questions → general info + see a professional
  if (MEDICAL.test(t0) || MEDICAL.test(t)) return done(medical(p, MEDICAL.test(t0) ? t0 : t))

  // comparisons / other veggies
  const mentioned = findVeggies(t)
  const others = mentioned.filter((m) => m !== id)
  if (others.length) {
    const other = getProfile(others[0])
    const nq = detectNutrient(t)
    if (RELATION_WORDS.test(t)) return done(relation(p, other))
    const selfMentioned = /\b(you|your|yours|yourself)\b/.test(t) || mentioned.includes(id)
    if (COMPARE_WORDS.test(t) && (selfMentioned || others.length >= 2) && !RULES.find(([i]) => i === 'pairing')![1].test(t)) {
      const a = selfMentioned ? p : getProfile(others[0])
      const b = selfMentioned ? other : getProfile(others[1])
      if (a.id === p.id) return done(compare(p, b, nq))
      // comparing two other veggies: answer from the first one's perspective but say so
      const c = compare(a, b, nq)
      return done({ ...c, text: `${Persona.routedIntro(p, a)} “${c.text}”` }, p, { routedTo: a.id })
    }
    if (RULES.find(([i]) => i === 'pairing')![1].test(t)) {
      const inList = p.pairings.some((x) => findVeggies(x).includes(other.id))
      const txt = inList
        ? `Yes! ${other.charName} ${other.emoji} is one of my favourite partners. I also pair perfectly with ${listify(p.pairings)}.`
        : `We can share a plate in lots of recipes! My classic partners are ${listify(p.pairings)}.`
      return done({ text: txt, intent: 'pairing', confidence: 0.85 })
    }
    if (!selfMentioned) {
      // question is about another veggie → route to their knowledge, in their words
      const c = core(other, t, t0, history, seed)
      if (c.intent !== 'unknown') {
        const inner = Persona.wrap(other, c.text, c.intent, seed + 'r')
        return done({ ...c, text: `${Persona.routedIntro(p, other)} “${inner}”`, related: relatedQuestions(p, history, [raw]) }, p, { routedTo: other.id })
      }
    }
  }

  // off-topic
  if ((OFFTOPIC.test(t0) || OFFTOPIC.test(t)) && !mentioned.length) {
    return done({ text: Persona.offTopic(p, seed), intent: 'offtopic', confidence: 0.7, related: relatedQuestions(p, history) })
  }

  const c = core(p, t, t0, history, seed)
  if (c.intent === 'unknown') {
    if ((looksOffTopic(t0) || OFFTOPIC.test(t)) && !mentioned.length) {
      return done({ text: Persona.offTopic(p, seed), intent: 'offtopic', confidence: 0.6, related: relatedQuestions(p, history) })
    }
    return done({ text: Persona.dontKnow(p, seed), intent: 'unknown', confidence: c.confidence, related: relatedQuestions(p, history) })
  }
  // greeting + real question ("hi! where are you from?")
  if (GREETING.test(t)) c.text = `Hi there! ${c.text}`
  return done(c)
}

/**
 * Main entry. In 'auto' mode it uses the AI backend when available (falls back to offline on any error);
 * in 'offline' mode it only uses the curated knowledge base.
 */
export async function answer(id: CharacterId, question: string, history: HistoryTurn[] = [], mode: ChatMode = 'auto'): Promise<ChatAnswer> {
  const offline = answerOffline(id, question, history)
  if (mode === 'offline') return offline
  // never spend AI calls on small talk; the curated reply is perfect for these
  if (offline.intent && ['greeting', 'thanks', 'bye', 'joke'].includes(offline.intent)) return offline
  try {
    if (!(await isAIAvailable())) return offline
    const text = await askAI(id, question, history)
    if (!text) return offline
    return {
      text,
      source: 'ai',
      reaction: offline.reaction,
      action: offline.action,
      confidence: 0.85,
      related: offline.related,
      intent: offline.intent,
    }
  } catch {
    return offline
  }
}

/** Starter chips for a fresh conversation. */
export function suggestionsFor(id: CharacterId, history: HistoryTurn[] = []): string[] {
  return relatedQuestions(getProfile(id), history, [], 4)
}
