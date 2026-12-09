import { useEffect, useRef } from 'react'
import { Section } from '../components/Section'
import { DIGESTION_STEPS, NUTRIENT_ROLES } from '../data/digestion'
import DigestionScene, { DIG, STEP_U } from '../scenes/DigestionScene'
import { range, smooth, subscribe } from '../utils/scroll'
import { PROFILES } from '../data/vegetableKnowledge'
import type { CharacterId } from '../vegetables/types'
import './sections.css'


/** FROM PLATE TO BODY — a friendly trip through digestion (no graphic imagery, no health claims) */
export default function Digestion({ id }: { id: string }) {
  const ui = useRef<HTMLDivElement>(null)
  const bg = useRef<HTMLDivElement>(null)
  useEffect(() => subscribe(id, (s) => {
    const p = s.p
    const dive = smooth(range(p, DIG.dive[0], DIG.dive[1]))
    if (bg.current) bg.current.style.setProperty('--wipe', `${dive * 150}%`)
    const u = range(p, DIG.inside[0], DIG.inside[1])
    const step = STEP_U.reduce((a, su, i) => (u >= su - 0.02 ? i : a), 0)
    const el = ui.current; if (!el) return
    el.querySelector<HTMLElement>('.dg-intro')!.style.opacity = String(1 - smooth(range(p, 0.1, 0.16)))
    el.querySelectorAll<HTMLElement>('.dg-step').forEach((c, i) => c.classList.toggle('on', dive > 0.85 && i === step && p < 0.9))
    el.querySelectorAll<HTMLElement>('.dg-dot').forEach((c, i) => c.classList.toggle('on', i <= step))
    const dots = el.querySelector<HTMLElement>('.dg-dots')!
    dots.style.opacity = String(dive > 0.85 ? 1 : 0)
    const roles = el.querySelector<HTMLElement>('.dg-roles')!
    const k = smooth(range(p, 0.9, 0.95))
    roles.style.opacity = String(k); roles.style.transform = `translateY(${(1 - k) * 40}px)`; roles.style.pointerEvents = k > 0.5 ? 'auto' : 'none'
  }), [id])
  return (
    <Section uiOnTop id={id} vh={9} label="From plate to body"
      bg={<div ref={bg} className="dg-bg"><div className="dg-wipe" /></div>}
      scene={<DigestionScene section={id} />}>
      <div ref={ui} className="dg-ui">
        <div className="dg-intro passive">
          <div className="kicker">What happens when we eat vegetables?</div>
          <h2 className="giant dg-title">FROM PLATE<br />TO BODY</h2>
          <p>Meet Mo. Mo is about to munch some broccoli. Keep scrolling and we'll ride along with the food!</p>
        </div>
        {DIGESTION_STEPS.map((d, i) => (
          <div key={d.id} className="dg-step card passive">
            <div className="kicker">Step {i + 1} of {DIGESTION_STEPS.length}</div>
            <h3>{d.title}</h3>
            <p>{d.text}</p>
            <p className="focus">✨ {d.nutrientFocus}</p>
          </div>
        ))}
        <div className="dg-dots passive">{DIGESTION_STEPS.map((d) => <span key={d.id} className="dg-dot">{d.title.split(' — ')[0]}</span>)}</div>
        <div className="dg-roles card">
          <div className="kicker">What the nutrients do</div>
          <div className="roles-grid">
            {NUTRIENT_ROLES.map((r) => (
              <div key={r.id} className="role">
                <i style={{ background: r.color }} />
                <b>{r.name}</b>
                <p>{r.role}</p>
                <small>Found in: {r.foundIn.map((f) => PROFILES[f as CharacterId]?.emoji ?? f).join(' ')}</small>
              </div>
            ))}
          </div>
          <p className="disclaimer">These are normal body functions, explained simply. Vegetables don't "cure" diseases, and everyone's needs are different. For personal advice, ask a doctor or registered dietitian.</p>
        </div>
      </div>
    </Section>
  )
}
