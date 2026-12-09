/**
 * "Ask any vegetable" chat panel — a floating, playful card (bottom sheet on phones).
 * The 3D character stays in the scene; this panel shows an emoji avatar and talks via chatBus.
 */
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useId, useRef, useState, type CSSProperties, type FormEvent, type KeyboardEvent } from 'react'
import type { CharacterId } from '../vegetables/types'
import { PROFILE_LIST, getProfile } from '../data/vegetableKnowledge'
import { useChat, type ChatMessage } from '../hooks/useChat'
import { shortName } from '../chat/PersonalitySystem'
import './chat.css'

export interface ChatPanelProps {
  veggie: CharacterId | null
  onClose(): void
  onSwitch?(id: CharacterId): void
}

const MAX_LEN = 500

export function ChatPanel({ veggie, onClose, onSwitch }: ChatPanelProps) {
  return <AnimatePresence>{veggie && <PanelInner key={veggie} veggie={veggie} onClose={onClose} onSwitch={onSwitch} />}</AnimatePresence>
}
export default ChatPanel

function PanelInner({ veggie, onClose, onSwitch }: { veggie: CharacterId; onClose(): void; onSwitch?(id: CharacterId): void }) {
  const p = getProfile(veggie)
  const chat = useChat(veggie)
  const reduce = useReducedMotion()
  const [draft, setDraft] = useState('')
  const [showSwitch, setShowSwitch] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLOListElement>(null)
  const titleId = useId()
  const tipId = useId()
  const [liveText, setLiveText] = useState('')

  const style = {
    '--vv-main': p.colors.main,
    '--vv-accent': p.colors.accent,
    '--vv-bg': p.colors.bg,
    '--vv-ink': p.colors.ink,
  } as CSSProperties

  // focus the input when opening; restore focus to whatever opened us on close
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    const t = setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 120)
    return () => { clearTimeout(t); prev?.focus?.({ preventScroll: true }) }
  }, [])

  // autoscroll + announce the newest answer
  const count = chat.messages.length
  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reduce ? 'auto' : 'smooth' })
    const last = chat.messages[count - 1]
    if (last?.role === 'veggie' && count > 1) setLiveText(`${p.charName} says: ${last.text}`)
  }, [count, chat.typing, reduce, p.charName, chat.messages])

  const submit = (e?: FormEvent) => {
    e?.preventDefault()
    if (!draft.trim() || chat.typing) return
    chat.send(draft)
    setDraft('')
  }

  const ask = (q: string) => {
    if (chat.typing) return
    chat.send(q)
    inputRef.current?.focus({ preventScroll: true })
  }

  // Esc closes; Tab cycles inside the panel (focus trap-lite)
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.stopPropagation()
      if (showSwitch) setShowSwitch(false)
      else onClose()
      return
    }
    if (e.key !== 'Tab' || !panelRef.current) return
    const f = [...panelRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), [tabindex="0"]')].filter((el) => el.offsetParent !== null)
    if (!f.length) return
    const first = f[0]
    const last = f[f.length - 1]
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
  }

  const spring = reduce ? { duration: 0 } : { type: 'spring' as const, stiffness: 380, damping: 30, mass: 0.8 }
  const modeLabel = chat.aiActive ? 'AI mode' : 'Offline knowledge mode'
  const modeTip = chat.aiActive
    ? 'AI mode: answers are written live by an AI that is given this vegetable’s checked facts and strict safety rules. If the AI is unavailable, the offline knowledge base answers instead. Click to switch to offline mode.'
    : chat.aiAvailable
      ? 'Offline knowledge mode: answers come from a hand-checked knowledge base (USDA, NIH and encyclopedia sources) — it is a smart question matcher, not a full AI. Click to switch AI mode on.'
      : 'Offline knowledge mode: answers come from a hand-checked knowledge base (USDA, NIH and encyclopedia sources). It is a smart question matcher, not a full AI, so it says so when it doesn’t know. AI mode switches on when the site’s server has an AI key.'

  return (
    <motion.div
      ref={panelRef}
      className="vv-chat" data-lenis-prevent
      style={style}
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
      onKeyDown={onKeyDown}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 48, scale: 0.92, rotate: -1.5 }}
      animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, y: 36, scale: 0.94 }}
      transition={spring}
    >
      <div className="vv-chat__grab" aria-hidden />
      <header className="vv-chat__head">
        <div className="vv-chat__avatar" aria-hidden>
          <span>{p.emoji}</span>
        </div>
        <div className="vv-chat__who">
          <h2 id={titleId} className="vv-chat__name">{p.charName}</h2>
          <p className="vv-chat__title">{p.personality.title}</p>
        </div>
        <div className="vv-chat__tools">
          {onSwitch && (
            <button type="button" className="vv-chat__icon" aria-label="Ask a different vegetable" aria-expanded={showSwitch} onClick={() => setShowSwitch((s) => !s)} title="Ask someone else">
              <svg viewBox="0 0 24 24" aria-hidden><path d="M7 7h11l-3-3M17 17H6l3 3" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          )}
          <button type="button" className="vv-chat__icon" aria-label="Clear conversation" title="Clear conversation" onClick={chat.clear} disabled={chat.typing || count <= 1}>
            <svg viewBox="0 0 24 24" aria-hidden><path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <button type="button" className="vv-chat__icon vv-chat__close" aria-label={`Close chat with ${p.charName}`} title="Close (Esc)" onClick={onClose}>
            <svg viewBox="0 0 24 24" aria-hidden><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /></svg>
          </button>
        </div>
      </header>

      <div className="vv-chat__bar">
        <button
          type="button"
          className={`vv-chat__mode ${chat.aiActive ? 'is-ai' : ''}`}
          aria-describedby={tipId}
          onClick={() => chat.aiAvailable && chat.setMode(chat.mode === 'auto' ? 'offline' : 'auto')}
          aria-label={`${modeLabel}${chat.aiAvailable ? ' — click to switch' : ''}`}
        >
          <span className="vv-chat__mode-dot" aria-hidden />
          {chat.aiActive ? '✨ AI mode' : '📚 Offline knowledge mode'}
          <span role="tooltip" id={tipId} className="vv-chat__tip">{modeTip}</span>
        </button>
        <span className="vv-chat__traits" aria-hidden>{p.personality.traits.join(' · ')}</span>
      </div>

      <AnimatePresence initial={false}>
        {showSwitch && onSwitch && (
          <motion.div className="vv-chat__switch" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: reduce ? 0 : 0.22 }}>
            <p>Ask someone else:</p>
            <div className="vv-chat__switch-row">
              {PROFILE_LIST.filter((x) => x.id !== veggie).map((x) => (
                <button key={x.id} type="button" className="vv-chat__switch-btn" style={{ '--c': x.colors.main } as CSSProperties} onClick={() => { setShowSwitch(false); onSwitch(x.id) }} aria-label={`Chat with ${x.charName}`} title={x.charName}>
                  {x.emoji}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <ol ref={listRef} className="vv-chat__log" role="log" aria-live="off" aria-label={`Conversation with ${p.charName}`} tabIndex={0}>
        <AnimatePresence initial={false}>
          {chat.messages.map((m) => (
            <Bubble key={m.id} m={m} emoji={p.emoji} reduce={!!reduce} onSwitch={onSwitch} />
          ))}
          {chat.typing && (
            <motion.li key="typing" className="vv-msg vv-msg--veggie vv-msg--typing" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} aria-label={`${p.charName} is thinking`}>
              <span className="vv-msg__mini" aria-hidden>{p.emoji}</span>
              <div className="vv-dots" aria-hidden><i /><i /><i /></div>
            </motion.li>
          )}
        </AnimatePresence>
      </ol>
      <div className="vv-sr" aria-live="polite" aria-atomic="true">{liveText}</div>

      {chat.suggestions.length > 0 && (
        <div className="vv-chat__chips" aria-label="Suggested questions">
          {chat.suggestions.slice(0, 4).map((q) => (
            <button key={q} type="button" className="vv-chip" onClick={() => ask(q)} disabled={chat.typing}>
              {q}
            </button>
          ))}
        </div>
      )}

      <form className="vv-chat__form" onSubmit={submit}>
        <label htmlFor={`${titleId}-in`} className="vv-sr">Ask {p.charName} a question</label>
        <input
          ref={inputRef}
          id={`${titleId}-in`}
          className="vv-chat__input"
          value={draft}
          maxLength={MAX_LEN}
          placeholder={`Ask ${shortName(p)} anything…`}
          autoComplete="off"
          enterKeyHint="send"
          onChange={(e) => setDraft(e.target.value)}
        />
        <button type="submit" className="vv-chat__send" disabled={!draft.trim() || chat.typing} aria-label="Send question">
          <svg viewBox="0 0 24 24" aria-hidden><path d="M4 12l15-7-5 15-3-6-7-2z" fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /></svg>
        </button>
      </form>
    </motion.div>
  )
}

function Bubble({ m, emoji, reduce, onSwitch }: { m: ChatMessage; emoji: string; reduce: boolean; onSwitch?(id: CharacterId): void }) {
  const mine = m.role === 'user'
  const routed = m.routedTo ? getProfile(m.routedTo) : null
  return (
    <motion.li
      layout={reduce ? false : 'position'}
      className={`vv-msg ${mine ? 'vv-msg--user' : 'vv-msg--veggie'} ${m.reaction ? `is-${m.reaction}` : ''}`}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.94, x: mine ? 12 : -12 }}
      animate={{ opacity: 1, y: 0, scale: 1, x: 0 }}
      transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 28 }}
    >
      {!mine && <span className="vv-msg__mini" aria-hidden>{emoji}</span>}
      <div className="vv-msg__bubble">
        <span className="vv-sr">{mine ? 'You: ' : ''}</span>
        {m.text}
        {!mine && m.source === 'ai' && <span className="vv-msg__src" title="Written by AI from the checked facts">✨ AI</span>}
        {routed && onSwitch && (
          <button type="button" className="vv-msg__route" onClick={() => onSwitch(routed.id)}>
            Chat with {shortName(routed)} {routed.emoji} →
          </button>
        )}
      </div>
    </motion.li>
  )
}
