import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Section } from '../components/Section'
import { SpotlightScene, type SpotShared } from '../scenes/CastScenes'
import { PROFILES, shortName } from '../data/vegetableKnowledge'
import { VEGGIE_ORDER } from './order'
import { openChat } from '../utils/appState'
import { sfx } from '../hooks/useSound'
import { getSection, range, smooth, subscribe } from '../utils/scroll'
import type { Action, CharacterId, Expression } from '../vegetables/types'
import './sections.css'

const CAST: CharacterId[] = [...VEGGIE_ORDER, 'chili']
const FUN_ACTS: { label: string; action: Action; expr: Expression }[] = [
  { label: '💃 Dance', action: 'dance', expr: 'happy' },
  { label: '💪 Flex', action: 'flex', expr: 'determined' },
  { label: '🤧 Sneeze', action: 'sneeze', expr: 'surprised' },
]

/** IF VEGGIES HAD PERSONALITIES — scroll (or tap) through the cast on a little theatre stage */
export default function Personalities({ id }: { id: string }) {
  const [idx, setIdx] = useState(0)
  const manual = useRef(-1) // scroll progress when the visitor last picked by hand
  const shared = useMemo<SpotShared>(() => ({ trigger: 0, action: null, expression: null }), [])
  const ui = useRef<HTMLDivElement>(null)
  const idxRef = useRef(0)
  const vid = CAST[idx]
  const pr = PROFILES[vid]

  const go = (i: number) => {
    const n = (i + CAST.length) % CAST.length
    if (n === idxRef.current) return
    idxRef.current = n; setIdx(n); sfx('pop')
  }
  useEffect(() => subscribe(id, (s) => {
    const el = ui.current; if (!el) return
    el.style.setProperty('--in', String(smooth(range(s.p, -0.08, 0.06))))
    // scrolling walks through the cast; a hand-pick holds until the visitor scrolls a bit further
    const i = Math.min(CAST.length - 1, Math.max(0, Math.floor(range(s.p, 0.04, 0.96) * CAST.length)))
    if (manual.current >= 0 && Math.abs(s.p - manual.current) < 0.04) return
    manual.current = -1
    if (i !== idxRef.current) { idxRef.current = i; setIdx(i); sfx('pop') }
  }), [id])
  const pick = (i: number) => { manual.current = getSection(id)?.p ?? 0; go(i) }
  const act = (a: Action, e: SpotShared['expression']) => { shared.action = a; shared.expression = e; shared.trigger++; sfx('boing') }

  const vars = { '--pc-bg': pr.colors.bg, '--pc-main': pr.colors.main } as CSSProperties
  return (
    <Section uiOnTop id={id} vh={CAST.length * 0.55 + 1} label="If vegetables had personalities"
      bg={<div className="ps-bg" style={vars}><div className="spot" /><div className="curtain l" /><div className="curtain r" /></div>}
      scene={<SpotlightScene section={id} id={vid} shared={shared} />}>
      <div ref={ui} className="ps-ui" style={{ ...vars, opacity: 'var(--in, 1)' } as CSSProperties}>
        <div className="ps-head passive">
          <div className="kicker">The cast · {idx + 1} / {CAST.length}</div>
          <h2 className="huge">If veggies had personalities</h2>
        </div>
        <div className="ps-left passive" key={`l${vid}`} style={{ animation: 'pop .45s cubic-bezier(.3,1.5,.5,1)' }}>
          <div className="kicker" style={{ color: pr.colors.main }}>{pr.emoji} Meet</div>
          <h3 className="name" style={{ color: pr.colors.ink }}>{pr.charName}</h3>
          <p className="quote">“{pr.personality.catchphrases[0]}”</p>
        </div>
        <div className="ps-card card" key={vid}>
          <div className="kicker" style={{ color: pr.colors.main }}>{pr.emoji} {pr.charName}</div>
          <div className="title" style={{ color: pr.colors.ink }}>{pr.personality.title}</div>
          <div className="traits">{pr.personality.traits.map((t) => <span key={t} style={{ background: pr.colors.bg }}>{t}</span>)}</div>
          <p className="intro">“{pr.personality.intro}”</p>
          <div className="acts">
            <button className="btn" style={{ background: pr.colors.main }} onClick={() => act(pr.personality.signatureAction, pr.personality.expression)}>⭐ Signature move</button>
            {FUN_ACTS.map((f) => <button key={f.label} className="btn ghost" onClick={() => act(f.action, f.expr)}>{f.label}</button>)}
            <button className="btn light" onClick={() => openChat(vid)}>💬 Chat</button>
          </div>
        </div>
        <button className="ps-nav prev" aria-label="Previous character" onClick={() => pick(idx - 1)}>‹</button>
        <button className="ps-nav next" aria-label="Next character" onClick={() => pick(idx + 1)}>›</button>
        <div className="ps-picker">
          {CAST.map((c, i) => <button key={c} className={`chip ${i === idx ? 'on' : ''}`} onClick={() => pick(i)}>{PROFILES[c].emoji} {shortName(PROFILES[c])}</button>)}
        </div>
      </div>
    </Section>
  )
}
