import { useEffect, useRef } from 'react'
import { Section } from '../components/Section'
import { GardenScene } from '../scenes/CastScenes'
import { FUN_FACTS } from '../data/funFacts'
import { PROFILES } from '../data/vegetableKnowledge'
import { VEGGIE_ORDER } from './order'
import { app } from '../utils/appState'
import { sfx } from '../hooks/useSound'
import { range, scrollToId, smooth, subscribe } from '../utils/scroll'
import './sections.css'

const countries = new Set(VEGGIE_ORDER.map((v) => PROFILES[v].origin.region)).size

/** THE GARDEN — the whole cast comes home, celebrates, and the journey loops back to the start */
export default function Garden({ id }: { id: string }) {
  const ui = useRef<HTMLDivElement>(null)
  const cheered = useRef(false)
  useEffect(() => subscribe(id, (s) => {
    const el = ui.current; if (!el) return
    const head = smooth(range(s.p, -0.2, 0.15))
    const h = el.querySelector<HTMLElement>('.gd-head')!
    const end = smooth(range(s.p, 0.5, 0.75))
    h.style.opacity = String(head * (1 - smooth(range(s.p, 0.4, 0.55)))); h.style.transform = `translateY(${(1 - head) * 30 - (1 - (1 - end)) * 40}px)`
    const e = el.querySelector<HTMLElement>('.gd-end')!
    e.style.opacity = String(end); e.style.transform = `translateY(${(1 - end) * 40}px)`
    e.style.pointerEvents = end > 0.5 ? 'auto' : 'none'
    if (end > 0.9 && !cheered.current) { cheered.current = true; sfx('chime') }
    if (end < 0.1) cheered.current = false
  }), [id])
  return (
    <Section uiOnTop id={id} vh={3.2} label="The garden — everyone comes home"
      bg={<div className="gd-bg"><div className="sun" /><div className="cloud" style={{ left: '8vw', top: '14vh', width: '18vmin' }} /><div className="cloud" style={{ left: '40vw', top: '8vh', width: '12vmin', animationDelay: '-6s' }} /></div>}
      scene={<GardenScene section={id} ids={VEGGIE_ORDER} />}>
      <div ref={ui} className="gd-ui">
        <div className="gd-head passive">
          <div className="kicker">The end of the journey…</div>
          <h2 className="huge">Everyone comes home 🌻</h2>
          <p>All twelve friends, back in the garden where every vegetable starts.</p>
        </div>
        <div className="gd-end">
          <div className="card">
            <div className="kicker">You explored</div>
            <div className="gd-stats">
              <div><b>{VEGGIE_ORDER.length}</b><small>vegetables</small></div>
              <div><b>{countries}</b><small>homelands</small></div>
              <div><b>{FUN_FACTS.length}</b><small>fake-sounding facts</small></div>
              <div><b>1</b><small>colourful plate</small></div>
            </div>
            <p className="gd-tip">🌈 Tip from the cast: eat a rainbow. Different colours bring different nutrients, so mix them up!</p>
          </div>
          <div className="gd-btns">
            <button className="btn big" style={{ background: 'var(--green)' }} onClick={() => { sfx('whoosh'); scrollToId('hero') }}>🔁 Start the journey again</button>
            <button className="btn big light" onClick={() => app.set({ menu: true })}>🗺️ Jump to a veggie</button>
          </div>
          <div className="gd-credit">VEGGIEVERSE · a 3D vegetable adventure · facts checked against USDA FoodData Central and Encyclopaedia Britannica</div>
        </div>
      </div>
    </Section>
  )
}
