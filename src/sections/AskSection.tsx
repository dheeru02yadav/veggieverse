import { useEffect, useMemo, useRef, type CSSProperties } from 'react'
import { Section } from '../components/Section'
import { LineupScene, type LineupShared } from '../scenes/CastScenes'
import { PROFILES } from '../data/vegetableKnowledge'
import { VEGGIE_ORDER } from './order'
import { openChat } from '../utils/appState'
import { sfx } from '../hooks/useSound'
import { range, smooth, subscribe } from '../utils/scroll'
import type { CharacterId } from '../vegetables/types'
import './sections.css'

const CAST: CharacterId[] = [...VEGGIE_ORDER, 'chili']
const LINEUP: CharacterId[] = ['broccoli', 'tomato', 'onion', 'pumpkin', 'chili']
const DECOR = ['🍅', '🥕', '🥦', '🥔', '🧅', '🥬', '🥒', '🍆', '🎃', '🫑', '🫛', '🌶️']

/** ASK ANY VEGETABLE — the whole cast is waiting to chat */
export default function AskSection({ id }: { id: string }) {
  const shared = useMemo<LineupShared>(() => ({ hover: null, lastHover: null }), [])
  const ui = useRef<HTMLDivElement>(null)
  useEffect(() => subscribe(id, (s) => {
    const el = ui.current; if (!el) return
    const k = smooth(range(s.p, -0.25, 0.15))
    el.style.opacity = String(k)
    el.querySelectorAll<HTMLElement>('.ask-card').forEach((c, i) => {
      const kk = smooth(range(k, 0.3 + i * 0.03, 0.7 + i * 0.03))
      c.style.transform = `translateY(${(1 - kk) * 40}px)`
      c.style.opacity = String(kk)
    })
  }), [id])
  const hover = (v: CharacterId | null) => { shared.hover = v && LINEUP.includes(v) ? v : null }
  const randomQ = () => {
    const v = CAST[Math.floor(Math.random() * CAST.length)]
    sfx('sparkle'); openChat(v)
  }
  return (
    <Section uiOnTop id={id} vh={2.2} label="Ask any vegetable"
      bg={<div className="ask-bg">{DECOR.map((d, i) => <i key={i} style={{ left: `${(i * 37) % 95}%`, top: `${(i * 53) % 90}%`, animationDelay: `${-i}s` }}>{d}</i>)}</div>}
      scene={<LineupScene section={id} ids={LINEUP} shared={shared} />}>
      <div ref={ui} className="ask-ui">
        <div className="ask-head passive">
          <div className="kicker">Chat with the whole cast</div>
          <h2 className="huge">Ask any vegetable</h2>
          <p>Pick a veggie and ask anything: where it came from, what it does in your body, how to cook it, or just ask for a joke.</p>
        </div>
        <div className="ask-stage passive" />
        <div className="ask-grid">
          {CAST.map((v) => {
            const pr = PROFILES[v]
            return (
              <button key={v} className="ask-card" style={{ '--ac': pr.colors.main } as CSSProperties}
                onMouseEnter={() => hover(v)} onMouseLeave={() => hover(null)} onFocus={() => hover(v)}
                onClick={() => { sfx('pop'); openChat(v) }}>
                <span className="em">{pr.emoji}</span>
                <b>{pr.charName}</b>
                <small>{pr.personality.title}</small>
                <span className="q">“{pr.suggested[0]}”</span>
              </button>
            )
          })}
        </div>
        <div className="ask-try">
          <button className="chip" onClick={randomQ}>🎲 Surprise me</button>
          <button className="chip" onClick={() => openChat('tomato')}>🍅 Is a tomato a fruit?</button>
          <button className="chip" onClick={() => openChat('onion')}>🧅 Why do onions make you cry?</button>
          <button className="chip" onClick={() => openChat('chili')}>🌶️ Why is chili spicy?</button>
        </div>
      </div>
    </Section>
  )
}
