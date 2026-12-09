import { useEffect, useRef, type CSSProperties } from 'react'
import { Section } from '../components/Section'
import { FUN_FACTS } from '../data/funFacts'
import { PROFILES, shortName } from '../data/vegetableKnowledge'
import { openChat } from '../utils/appState'
import { sfx } from '../hooks/useSound'
import { range, smooth, subscribe } from '../utils/scroll'
import './sections.css'

/** FACTS THAT SOUND FAKE — a deck of true-but-unbelievable cards that flips with the scroll */
export default function FunFacts({ id }: { id: string }) {
  const ui = useRef<HTMLDivElement>(null)
  const last = useRef(-1)
  const N = FUN_FACTS.length
  useEffect(() => subscribe(id, (s) => {
    const el = ui.current; if (!el) return
    const u = range(s.p, 0.03, 0.97) * (N - 0.001) // fractional card index
    const cur = Math.floor(u)
    if (cur !== last.current) { last.current = cur; sfx('flutter') }
    el.querySelectorAll<HTMLElement>('.ff-card').forEach((c, i) => {
      const d = i - u // <0: already flipped away, 0..1 current, >0 waiting in the stack
      let tf: string, op: number
      if (d < -0.4) { tf = 'translate(-120%, -10%) rotate(-24deg)'; op = 0 }
      else if (d < 0) {
        const k = smooth(Math.min(1, -d * 2.5))
        tf = `translate(${-k * 120}%, ${-k * 10}%) rotate(${-k * 24}deg)`; op = Math.max(0, 1 - k * 1.8)
      } else {
        const depth = Math.min(d, 3)
        tf = `translateY(${depth * 18}px) scale(${1 - depth * 0.05}) rotate(${(i % 2 ? 1 : -1) * depth * 1.8}deg)`
        op = d > 3 ? 0 : 1
      }
      c.style.transform = tf; c.style.opacity = String(op)
      c.style.zIndex = String(N - i)
      c.style.visibility = op < 0.01 ? 'hidden' : 'visible'
      c.classList.toggle('live', i === cur)
      c.style.pointerEvents = i === cur ? 'auto' : 'none'
    })
    el.querySelector<HTMLElement>('.ff-count')!.textContent = `${String(cur + 1).padStart(2, '0')}/${N}`
    el.querySelector<HTMLElement>('.ff-bar i')!.style.width = `${((cur + 1) / N) * 100}%`
  }), [id, N])
  return (
    <Section uiOnTop id={id} vh={N * 0.42 + 1} label="Facts that sound fake"
      bg={<div className="ff-bg"><div className="rays" /></div>}>
      <div ref={ui} className="ff-ui">
        <div className="ff-head passive">
          <div className="kicker">Every single one is true</div>
          <h2 className="huge">Facts that<br />sound fake 🤯</h2>
        </div>
        <div className="ff-count passive">01/{N}</div>
        <div className="ff-stack">
          {FUN_FACTS.map((f) => {
            const pr = PROFILES[f.veggie]
            return (
              <article key={f.id} className="ff-card" style={{ '--fc': pr.colors.main } as CSSProperties}>
                <div className="kick"><span className="em">{pr.emoji}</span>{f.headline}</div>
                <h3 className="big">{f.big}</h3>
                <p>{f.text}</p>
                <button className="btn ask" onClick={() => openChat(f.veggie)}>💬 Ask {shortName(pr)} about it</button>
                <div className="src">Source: {f.source}</div>
                <div className="stamp">TRUE ✓</div>
              </article>
            )
          })}
        </div>
        <div className="ff-bar passive"><i /></div>
      </div>
    </Section>
  )
}
