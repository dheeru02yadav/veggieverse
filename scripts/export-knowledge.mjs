// Exports the TS knowledge base to server/knowledge.json (used by the optional AI backend).
// Usage: node scripts/export-knowledge.mjs
import { createServer } from 'vite'
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' })
try {
  const { PROFILES } = await vite.ssrLoadModule('/src/data/vegetableKnowledge.ts')
  const out = fileURLToPath(new URL('../server/knowledge.json', import.meta.url))
  writeFileSync(out, JSON.stringify({ generatedAt: new Date().toISOString(), profiles: PROFILES }, null, 1))
  console.log(`wrote ${out} (${Object.keys(PROFILES).length} profiles)`)
} finally {
  await vite.close()
}
