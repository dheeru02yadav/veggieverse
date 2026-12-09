/**
 * Chat state for "Ask any vegetable": one conversation per veggie, typing state with a natural
 * thinking delay, suggested questions, offline/AI mode, and chatBus events for the 3D character.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Action, CharacterId } from '../vegetables/types'
import { getProfile } from '../data/vegetableKnowledge'
import { answer, suggestionsFor } from '../chat/AnswerEngine'
import { isAIAvailable, loadMode, saveMode } from '../chat/AIProvider'
import { chatBus } from '../chat/chatBus'
import type { ChatMode, HistoryTurn, Reaction } from '../chat/types'

export interface ChatMessage {
  id: string
  role: 'user' | 'veggie'
  text: string
  source?: 'offline' | 'ai'
  reaction?: Reaction
  related?: string[]
  /** answer came from another character's knowledge */
  routedTo?: CharacterId
  at: number
}

export interface UseChatOptions {
  onReaction?: (reaction: Reaction, action?: Action) => void
  /** minimum "thinking" time in ms (randomised up to +300 ms) */
  minDelay?: number
}

let seq = 0
const uid = () => `m${Date.now().toString(36)}${(seq++).toString(36)}`
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

function greetingFor(id: CharacterId): ChatMessage {
  const p = getProfile(id)
  return { id: uid(), role: 'veggie', text: p.personality.greeting, reaction: 'happy', source: 'offline', at: Date.now() }
}

/** conversations survive closing/reopening the panel (module scope, per page load) */
const store = new Map<CharacterId, ChatMessage[]>()

export function useChat(veggie: CharacterId | null, opts: UseChatOptions = {}) {
  const [, force] = useState(0)
  const [typing, setTyping] = useState(false)
  const [mode, setModeState] = useState<ChatMode>(() => loadMode())
  const [aiAvailable, setAiAvailable] = useState(false)
  const busy = useRef(false)
  const onReaction = useRef(opts.onReaction)
  onReaction.current = opts.onReaction
  const minDelay = opts.minDelay ?? 650

  if (veggie && !store.has(veggie)) store.set(veggie, [greetingFor(veggie)])
  const messages = veggie ? store.get(veggie)! : []

  // backend health (cached inside AIProvider)
  useEffect(() => {
    let live = true
    isAIAvailable().then((ok) => live && setAiAvailable(ok))
    return () => { live = false }
  }, [veggie])

  // open / close events for the 3D scene
  useEffect(() => {
    if (!veggie) return
    chatBus.emit({ type: 'open', veggie, reaction: 'happy', action: 'wave' })
    return () => chatBus.emit({ type: 'close', veggie })
  }, [veggie])

  const history = useMemo<HistoryTurn[]>(
    () => messages.slice(1).map((m) => ({ role: m.role === 'user' ? 'user' : 'assistant', text: m.text })),
    [messages.length, veggie],
  )

  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim().slice(0, 500)
      if (!veggie || !text || busy.current) return
      busy.current = true
      const list = store.get(veggie)!
      const hist = list.slice(1).map<HistoryTurn>((m) => ({ role: m.role === 'user' ? 'user' : 'assistant', text: m.text }))
      list.push({ id: uid(), role: 'user', text, at: Date.now() })
      force((n) => n + 1)
      setTyping(true)
      chatBus.emit({ type: 'thinking', veggie, reaction: 'thinking', action: 'think' })
      const started = performance.now()
      try {
        const a = await answer(veggie, text, hist, mode)
        const elapsed = performance.now() - started
        await wait(Math.max(0, minDelay + Math.random() * 300 - elapsed))
        list.push({ id: uid(), role: 'veggie', text: a.text, source: a.source, reaction: a.reaction, related: a.related, routedTo: a.routedTo, at: Date.now() })
        const duration = Math.min(8, 1 + a.text.split(/\s+/).length / 3.2)
        chatBus.emit({ type: 'reaction', veggie, reaction: a.reaction, action: a.action })
        chatBus.emit({ type: 'talking', veggie, duration })
        onReaction.current?.(a.reaction, a.action)
        setTimeout(() => chatBus.emit({ type: 'idle', veggie }), duration * 1000)
      } catch {
        list.push({ id: uid(), role: 'veggie', text: "Oops — my leaves got tangled! Could you ask that again?", reaction: 'sad', source: 'offline', at: Date.now() })
        chatBus.emit({ type: 'reaction', veggie, reaction: 'sad' })
      } finally {
        busy.current = false
        setTyping(false)
        force((n) => n + 1)
      }
    },
    [veggie, mode, minDelay],
  )

  const clear = useCallback(() => {
    if (!veggie) return
    store.set(veggie, [greetingFor(veggie)])
    force((n) => n + 1)
    chatBus.emit({ type: 'reaction', veggie, reaction: 'smile', action: 'wave' })
  }, [veggie])

  const setMode = useCallback((m: ChatMode) => {
    saveMode(m)
    setModeState(m)
  }, [])

  const last = messages[messages.length - 1]
  const suggestions = useMemo(() => {
    if (!veggie) return []
    if (last?.role === 'veggie' && last.related?.length) return last.related
    return suggestionsFor(veggie, history)
  }, [veggie, last, history])

  return {
    messages,
    typing,
    send,
    clear,
    suggestions,
    mode,
    setMode,
    /** true when the backend has an AI key AND mode is 'auto' */
    aiActive: aiAvailable && mode === 'auto',
    aiAvailable,
  }
}
