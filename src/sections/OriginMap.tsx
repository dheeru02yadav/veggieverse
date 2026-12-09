import { useEffect, useMemo, useRef, useState } from 'react'
import { Section } from '../components/Section'
import GlobeScene, { type GlobeShared } from '../scenes/GlobeScene'
import { PROFILES, shortName } from '../data/vegetableKnowledge'
import { VEGGIE_ORDER } from './order'
import { range, smooth, subscribe } from '../utils/scroll'
import { openChat } from '../utils/appState'
import { sfx } from '../hooks/useSound'
import './sections.css'

const CERT: Record<string, string> = { established: 'Well established', likely: 'Likely', debated: 'Debated' }

/** INTERACTIVE ORIGIN MAP — where each vegetable began and how it travelled */
export default function OriginMap({ id }: { id: string }) {
  const profiles = useMemo(() => VEGGIE_ORDER.map((v) => PROFILES[v]), [])
  const shared = useMemo<GlobeShared>(() => ({ selected: 0, drag: { yaw: 0, pitch: 0, vy: 0 }, pins: [], routes: [] }), [])
  const [sel, setSel] = useState(0)
  const ui = useRef<HTMLDivElement>(null)
  const pr = profiles[sel]
  const pick = (i: number) => { setSel(i); shared.selected = i; sfx('pop') }

  useEffect(() => subscribe(id, (s) => {
    const el = ui.current; if (!el) return
    const k = smooth(range(s.p, -0.05, 0.12))
    el.style.setProperty('--in', String(k))
    el.querySelectorAll<HTMLElement>('.pin').forEach((b, i) => {
      const P = shared.pins[i]; if (!P) return
      b.style.transform = `translate(${(P.x * 0.5 + 0.5) * 100}vw, ${(-P.y * 0.5 + 0.5) * 100}vh) translate(-50%, -100%) scale(${0.6 + P.vis * 0.4})`
      b.style.opacity = String(P.vis)
      b.style.pointerEvents = P.vis > 0.5 ? 'auto' : 'none'
    })
    el.querySelectorAll<HTMLElement>('.route').forEach((b, i) => {
      const P = shared.routes[i]; if (!P) { b.style.opacity = '0'; return }
      b.style.transform = `translate(${(P.x * 0.5 + 0.5) * 100}vw, ${(-P.y * 0.5 + 0.5) * 100}vh) translate(-50%, 8px)`
      b.style.opacity = String(P.vis)
    })
  }), [id, shared])

  // drag to spin the globe (pointer only — the wheel still scrolls the page)
  const drag = useRef<{ x: number; y: number; t: number } | null>(null)
  const onDown = (e: React.PointerEvent) => { drag.current = { x: e.clientX, y: e.clientY, t: performance.now() }; (e.target as HTMLElement).setPointerCapture(e.pointerId) }
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current; if (!d) return
    const dx = e.clientX - d.x, dy = e.clientY - d.y, dt = Math.max(1, performance.now() - d.t) / 1000
    shared.drag.yaw += dx * 0.008; shared.drag.pitch = Math.max(-0.5, Math.min(0.5, shared.drag.pitch + dy * 0.004))
    shared.drag.vy = (dx * 0.008) / dt * 0.3
    drag.current = { x: e.clientX, y: e.clientY, t: performance.now() }
  }
  const onUp = () => { drag.current = null }

  return (
    <Section uiOnTop id={id} vh={4} label="Interactive vegetable origin map"
      bg={<div className="globe-bg" />}
      scene={<GlobeScene section={id} profiles={profiles} shared={shared} />}>
      <div ref={ui} className="globe-ui">
        <div className="globe-drag" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} aria-hidden />
        <div className="globe-head passive">
          <div className="kicker">Interactive origin map</div>
          <h2 className="huge">Where veggies were born</h2>
          <p>Tap a veggie on the globe (or below). Drag to spin the world.</p>
        </div>
        {profiles.map((p, i) => (
          <button key={p.id} className={`pin ${i === sel ? 'on' : ''}`} style={{ background: p.colors.main }} onClick={() => pick(i)} aria-label={`${p.name}: ${p.origin.region}`}>
            <span>{p.emoji}</span>
          </button>
        ))}
        {pr.origin.spread.map((s, j) => <div key={`${pr.id}${j}`} className="route passive"><b>{s.label}</b><small>{s.era}</small></div>)}
        <div className="globe-card card" key={pr.id}>
          <div className="kicker" style={{ color: pr.colors.main }}>{pr.emoji} {pr.name} · origin</div>
          <h3>{pr.origin.region}</h3>
          <span className={`cert ${pr.origin.certainty}`}>{CERT[pr.origin.certainty]}</span>
          <p>{pr.origin.note}</p>
          <ol className="spread">
            {pr.origin.spread.map((s, j) => <li key={j}><b>{s.era}</b> {s.label}</li>)}
          </ol>
          <button className="btn" style={{ background: pr.colors.main }} onClick={() => openChat(pr.id)}>💬 Ask {shortName(pr)} about the journey</button>
        </div>
        <div className="globe-picker">
          {profiles.map((p, i) => <button key={p.id} className={`chip ${i === sel ? 'on' : ''}`} onClick={() => pick(i)}>{p.emoji} {p.name}</button>)}
        </div>
      </div>
    </Section>
  )
}
