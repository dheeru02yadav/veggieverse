// Offline answer-engine test: loads the TS engine through Vite's SSR loader (no extra deps).
// Usage: node scripts/test-chat.mjs [--quiet]
import { createServer } from 'vite'

const quiet = process.argv.includes('--quiet')
const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' })
const { answerOffline } = await vite.ssrLoadModule('/src/chat/AnswerEngine.ts')
const { PROFILES } = await vite.ssrLoadModule('/src/data/vegetableKnowledge.ts')

/** [veggie, question, expected intent(s) | null, extra check?] */
const BRIEF = [
  ['Where do you come from?', 'origin'],
  ['What vitamins do you have?', 'nutrients'],
  ['What happens if I eat you every day?', 'everyday'],
  ['Should I eat you raw or cooked?', 'rawcooked'],
  ['How do you help my body?', 'body'],
  ['Do you have fiber?', 'fiber'],
  ["What's the best way to cook you?", 'cook'],
  ['What happens if I eat too much of you?', 'toomuch'],
  ['Tell me a fun fact!', 'funfact'],
  ['What foods go well with you?', 'pairing'],
  ['Are you a fruit or a vegetable?', 'fruitveg'],
  ['How do you grow?', 'grow'],
  ["What's your history?", 'history'],
  ["What's the most surprising thing about you?", 'surprising'],
  ['What colours and varieties do you come in?', 'varieties'],
  ['How should I store you?', 'storage'],
]

const CASES = []
// all 16 brief questions for 5 veggies
for (const v of ['tomato', 'broccoli', 'potato', 'spinach', 'chili']) for (const [q, i] of BRIEF) CASES.push([v, q, i])
// a few brief questions for every other veggie
for (const v of ['carrot', 'onion', 'cucumber', 'eggplant', 'pumpkin', 'pepper', 'cauliflower', 'peas'])
  for (const k of [0, 3, 10, 8, 15]) CASES.push([v, BRIEF[k][0], BRIEF[k][1]])

const mustInclude = (re) => (a) => re.test(a.text)
const mustNotInclude = (re) => (a) => !re.test(a.text)

CASES.push(
  // specific nutrients
  ['broccoli', 'How much vitamin C do you have?', 'nutrient', mustInclude(/89\.2 mg/)],
  ['carrot', 'do you have vitamin a', 'nutrient', mustInclude(/835/)],
  ['spinach', 'Do you have iron?', 'nutrient', mustInclude(/iron/i)],
  ['tomato', 'do you have any vitamin b12?', 'nutrient', mustInclude(/isn't one of my headline nutrients/)],
  ['peas', 'how much protein do you have', 'nutrient', mustInclude(/protein/i)],
  ['pepper', 'how much vitamin c is in you', 'nutrient', mustInclude(/127\.7/)],
  ['tomato', 'which vegetable has the most vitamin C?', 'compare', mustInclude(/Chilli/)],
  // typos
  ['tomato', 'wher do yu come frm', 'origin'],
  ['carrot', 'wat vitamens do u have', 'nutrients'],
  ['potato', 'can i eat u raww', 'rawcooked', mustInclude(/cook/i)],
  ['onion', 'why do onoins make me cri', null, mustInclude(/propanethial|tears|cry/i)],
  ['broccoli', 'tel me a fun fakt', 'funfact'],
  ['cucumber', 'how much watr is in you', null, mustInclude(/95/)],
  ['pumpkin', 'are pumkins fruits', 'fruitveg'],
  // other veggies / comparison / relations
  ['tomato', 'Where do carrots come from?', 'origin', (a) => a.routedTo === 'carrot' && /Cara/.test(a.text)],
  ['tomato', 'Are you healthier than broccoli?', 'compare', mustInclude(/no single "best"/i)],
  ['spinach', 'Who has more vitamin K, you or broccoli?', 'compare', mustInclude(/482\.9/)],
  ['tomato', 'Are you related to potatoes?', 'compare', mustInclude(/Solanum/)],
  ['broccoli', 'are you related to cauliflower', 'compare', mustInclude(/same species/i)],
  ['pepper', 'is chili your cousin?', 'compare', mustInclude(/Capsicum annuum|Capsicum/)],
  ['tomato', 'is a cucumber a fruit?', 'fruitveg', (a) => a.routedTo === 'cucumber'],
  // medical
  ['spinach', 'Can spinach cure anemia?', 'medical', mustInclude(/doctor or a registered dietitian/)],
  ['broccoli', 'I take warfarin, should I eat broccoli?', 'medical', mustInclude(/vitamin K/)],
  ['tomato', "I'm allergic to tomatoes, what are the symptoms?", 'medical', mustInclude(/doctor/)],
  ['carrot', 'Can I eat carrots while pregnant?', 'medical', mustInclude(/doctor/)],
  ['potato', 'will potatoes help me lose weight', 'medical', mustInclude(/dietitian/)],
  ['pumpkin', 'does pumpkin prevent cancer?', 'medical', mustNotInclude(/\b(prevents|cures)\b/)],
  // off-topic
  ['tomato', 'Who won the football world cup?', 'offtopic'],
  ['carrot', "what's the capital of France?", 'offtopic'],
  ['onion', 'can you help with my math homework', 'offtopic'],
  ['peas', 'xyzzy plugh frobnicate', 'offtopic'],
  // unknown / honest fallback
  ['tomato', 'How many tomatoes did Napoleon eat?', 'unknown'],
  ['broccoli', 'What is your favourite colour of crayon to draw spaceships with on Tuesdays?', null, (a) => a.confidence < 0.9],
  ['cauliflower', 'what is the price of you in the shop', ['unknown', 'offtopic']],
  // small talk
  ['tomato', 'hi', 'greeting', mustInclude(/Tommy/)],
  ['onion', 'thanks!', 'thanks'],
  ['chili', 'who are you?', 'whoami', mustInclude(/Chilli/)],
  ['potato', 'tell me a joke', 'joke'],
  ['cucumber', 'how are you', 'greeting'],
  ['carrot', 'bye', 'bye'],
  // safety & special
  ['potato', 'are green potatoes safe?', 'safety', mustInclude(/solanine|green/i)],
  ['onion', 'can my dog eat onions?', null, mustInclude(/dog/i)],
  ['chili', 'what helps when chili is too hot?', null, mustInclude(/milk/i)],
  ['carrot', 'do carrots help you see in the dark?', null, mustInclude(/vitamin A|myth|vision/i)],
  ['tomato', 'another one', 'funfact'],
)

let pass = 0
let fail = 0
const failures = []
for (const [v, q, want, check] of CASES) {
  const a = answerOffline(v, q, [])
  const intentOk = !want || (Array.isArray(want) ? want.includes(a.intent) : a.intent === want)
  const checkOk = !check || check(a)
  const nonEmpty = a.text && a.text.length > 10
  const ok = intentOk && checkOk && nonEmpty
  ok ? pass++ : fail++
  if (!ok) failures.push({ v, q, want, got: a.intent, text: a.text })
  if (!quiet || !ok) {
    console.log(`${ok ? '✔' : '✘'} [${v}] ${q}\n   → (${a.intent}, ${a.reaction}/${a.action}, conf ${a.confidence.toFixed(2)}${a.routedTo ? ', via ' + a.routedTo : ''}) ${a.text}\n     related: ${(a.related || []).join(' | ')}`)
  }
}

// structural checks on every profile
let structFail = 0
const REQUIRED = ['#origin', '#nutrients', '#everyday', '#rawcooked', '#body', '#fiber', '#cook', '#toomuch', '#funfact', '#pairing', '#fruitveg', '#grow', '#history', '#surprising', '#varieties', '#storage']
for (const p of Object.values(PROFILES)) {
  const tags = new Set(p.faqs.map((f) => f.keys[0]))
  const missing = REQUIRED.filter((t) => !tags.has(t))
  const problems = []
  if (missing.length) problems.push('missing tags ' + missing.join(','))
  if (p.faqs.length < 12) problems.push('fewer than 12 FAQs')
  if (p.nutrients.some((n) => n.amount && !/FoodData Central/.test(n.amount.source))) problems.push('amount without FDC source')
  if (p.history.length < 4) problems.push('history < 4 steps')
  if (problems.length) { structFail++; console.log(`✘ profile ${p.id}: ${problems.join('; ')}`) }
}

// history-aware: fun facts should not repeat
const h = []
const seen = new Set()
let repeat = false
for (let i = 0; i < 4; i++) {
  const a = answerOffline('tomato', i ? 'another fun fact' : 'tell me a fun fact', h)
  const key = a.text.replace(/^.*?(Here’s another one: )?/, '').slice(0, 60)
  if (seen.has(key)) repeat = true
  seen.add(key)
  h.push({ role: 'user', text: 'fun fact' }, { role: 'assistant', text: a.text })
}
if (repeat) { fail++; console.log('✘ fun facts repeated within 4 asks') } else pass++

console.log(`\n${pass} passed, ${fail} failed (${CASES.length + 1} checks) · profile structure: ${Object.keys(PROFILES).length - structFail}/${Object.keys(PROFILES).length} ok`)
if (failures.length) console.log('FAILURES:\n' + failures.map((f) => `  [${f.v}] "${f.q}" want ${f.want} got ${f.got}: ${f.text.slice(0, 140)}`).join('\n'))
await vite.close()
process.exit(fail || structFail ? 1 : 0)
