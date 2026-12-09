import { createServer } from 'vite'
const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' })
const { PROFILES } = await vite.ssrLoadModule('/src/data/vegetableKnowledge.ts')
const ids = process.argv.slice(2)
for (const id of ids) {
  const p = PROFILES[id]
  console.log(`\n##### ${p.charName} | ${p.scientificName} | ${p.family} | fruit=${p.botanical.isFruit} part=${p.botanical.partEaten}`)
  console.log('BOT:', p.botanical.explanation)
  console.log('ORIGIN:', p.origin.region, `[${p.origin.certainty}]`, p.origin.note, '| spread:', p.origin.spread.map(s => `${s.label}(${s.era})`).join(' > '))
  for (const h of p.history) console.log(`H ${h.era} [${h.certainty}] ${h.title}: ${h.text}`)
  console.log('CULT:', p.cultures.join(' / ')); console.log('VAR:', p.varieties)
  for (const n of p.nutrients) console.log(`N ${n.name} ${n.level} ${n.amount ? n.amount.value + '/' + n.amount.per : '-'} :: ${n.role}`)
  console.log('SUM:', p.nutrientSummary)
  console.log('COOK:', p.cooking.changes.map(c => c.text).join(' | '), '| raw:', p.cooking.rawNote ?? '-')
  console.log('GROW:', Object.values(p.growing).join(' | '))
  console.log('FF:', p.funFacts.join(' | '))
  console.log('TOO:', p.tooMuch); console.log('EVERY:', p.everyDay); console.log('ALLERGY:', p.allergyNote ?? '-')
  for (const f of p.faqs) console.log(`Q[${f.keys[0]}] ${f.a}`)
  console.log('SRC:', p.sources.join(' ; '))
}
await vite.close()
