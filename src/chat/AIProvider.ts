/**
 * Optional AI answers via the local backend (server/index.mjs). API keys never reach the browser:
 * the browser only talks to /api/*, and the server holds the key.
 */
import type { CharacterId } from '../vegetables/types'
import type { ChatMode, HistoryTurn } from './types'

const HEALTH_TTL_MS = 60_000
const TIMEOUT_MS = 8_000
const MODE_KEY = 'veggieverse-chat-mode'

let healthCache: { at: number; value: Promise<boolean> } | null = null

function hasFetch(): boolean {
  return typeof fetch === 'function' && typeof window !== 'undefined'
}

/** GET /api/health → { ai: boolean }. Cached for a minute; any failure means "no AI". */
export function isAIAvailable(force = false): Promise<boolean> {
  if (!hasFetch()) return Promise.resolve(false)
  const now = Date.now()
  if (!force && healthCache && now - healthCache.at < HEALTH_TTL_MS) return healthCache.value
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 3000)
  const value = fetch('/api/health', { signal: ctrl.signal, headers: { accept: 'application/json' } })
    .then(async (r) => (r.ok ? Boolean((await r.json())?.ai) : false))
    .catch(() => false)
    .finally(() => clearTimeout(timer))
  healthCache = { at: now, value }
  return value
}

/** POST /api/chat. Returns the answer text, or throws on any error / timeout (caller falls back to offline). */
export async function askAI(veggie: CharacterId, question: string, history: HistoryTurn[]): Promise<string> {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS)
  try {
    const r = await fetch('/api/chat', {
      method: 'POST',
      signal: ctrl.signal,
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({ veggie, question: question.slice(0, 500), history: history.slice(-8) }),
    })
    if (!r.ok) {
      if (r.status === 503) healthCache = { at: Date.now(), value: Promise.resolve(false) }
      throw new Error(`AI HTTP ${r.status}`)
    }
    const j = (await r.json()) as { answer?: unknown }
    if (typeof j.answer !== 'string' || !j.answer.trim()) throw new Error('empty AI answer')
    return j.answer.trim()
  } finally {
    clearTimeout(timer)
  }
}

export function loadMode(): ChatMode {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(MODE_KEY) === 'offline' ? 'offline' : 'auto'
  } catch {
    return 'auto'
  }
}

export function saveMode(m: ChatMode): void {
  try { localStorage.setItem(MODE_KEY, m) } catch { /* private mode etc. */ }
}
