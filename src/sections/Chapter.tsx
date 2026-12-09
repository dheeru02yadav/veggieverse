import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Section, Split } from '../components/Section'
import ChapterScene from '../scenes/ChapterScene'
import type { VeggieId } from '../vegetables/types'
import { getProfile, shortName } from '../data/vegetableKnowledge'
import { range, scrollInfo, smooth, subscribe } from '../utils/scroll'
import { openChat } from '../utils/appState'
import { sfx } from '../hooks/useSound'
import { BEATS, COOK_AMOUNT, type ChapterShared } from './chapterBeats'
import { VEGGIE_ORDER } from './order'
import './chapter.css'

const CERTAINTY: Record<string, string> = { established: 'Well established', likely: 'Likely — strong evidence', debated: 'Debated — historians disagree' }

/** fade/slide a beat panel in and out by scroll progress */
function beatK(p: number, a: number, b: number) {
  return smooth(range(p, a - 0.015, a + 0.025)) * (1 - smooth(range(p, b - 0.025, b + 0.01)))
}

export default function Chapter({ id, veggie }: { id: string; veggie: VeggieId }) {
  const pr = getProfile(veggie)
  const shared = useMemo<ChapterShared>(() => ({ focusGroup: null, method: pr.cooking.methods.find((m) => m.name !== 'raw')?.name ?? 'steamed', cookAmount: 0.5, historyIndex: 0, labels: [] }), [pr])
  const [focus, setFocus] = useState<string | null>(null)
  const [method, setMethod] = useState(shared.method)
  const [lap, setLap] = useState(0)
  const ui = useRef<HTMLDivElement>(null)
  const num = VEGGIE_ORDER.indexOf(veggie) + 1
  useEffect(() => { shared.cookAmount = COOK_AMOUNT[method] ?? 0.6; shared.method = method }, [method, shared])
  useEffect(() => { shared.focusGroup = focus }, [focus, shared])

  useEffect(() => subscribe(id, (s) => {
    const el = ui.current
    if (!el) return
    const p = s.p
    el.querySelectorAll<HTMLElement>('[data-in]').forEach((b) => {
      const k = beatK(p, +b.dataset.in!, +b.dataset.out!)
      b.style.opacity = String(k)
      b.style.transform = `translateY(${(1 - k) * 36}px) scale(${0.97 + k * 0.03})`
      b.style.visibility = k < 0.01 ? 'hidden' : 'visible'
      b.style.pointerEvents = k > 0.6 ? 'auto' : 'none'
    })
    // giant name: letters rise in with the entrance, then retreat behind the character
    const kIn = range(p, BEATS.enter[0] + 0.02, BEATS.enter[1] + 0.03)
    const kBack = smooth(range(p, BEATS.meet[0], BEATS.meet[0] + 0.05))
    const kOut = smooth(range(p, BEATS.exit[0] - 0.02, BEATS.exit[1]))
    const name = el.querySelector<HTMLElement>('.ch-name')
    if (name) {
      name.style.transform = `translate(-50%, ${-kBack * 4}vh) scale(${1 - kBack * 0.12})`
      name.style.opacity = String((1 - kBack * 0.84) * (1 - kOut))
      name.querySelectorAll<HTMLElement>('.ch').forEach((c, i, all) => {
        const k = smooth(range(kIn, i / all.length * 0.5, 0.5 + i / all.length * 0.5))
        c.style.transform = `translateY(${(1 - k) * 110}%) rotate(${(1 - k) * (i % 2 ? 12 : -12)}deg)`
      })
    }
    // history timeline: highlight the active step
    el.querySelectorAll<HTMLElement>('.tl-step').forEach((st, i) => st.classList.toggle('on', i === shared.historyIndex))
    el.querySelectorAll<HTMLElement>('.tl-detail').forEach((st, i) => st.classList.toggle('on', i === shared.historyIndex))
    // floating nutrient labels follow the particles
    el.querySelectorAll<HTMLElement>('.nlabel').forEach((lb, i) => {
      const L = shared.labels[i]
      if (!L) return
      lb.style.transform = `translate(${(L.x * 0.5 + 0.5) * 100}vw, ${(-L.y * 0.5 + 0.5) * 100}vh) translate(-50%, -50%)`
      lb.style.opacity = String(Math.max(0, L.vis - 0.2) * 1.25)
    })
    if (scrollInfo.lap !== lap) setLap(scrollInfo.lap)
  }), [id, shared, lap])

  const groups = [...new Set(pr.nutrients.map((n) => n.group))]
  const fact = pr.funFacts[lap % pr.funFacts.length]
  const style = { '--c-main': pr.colors.main, '--c-accent': pr.colors.accent, '--c-bg': pr.colors.bg, '--c-ink': pr.colors.ink } as CSSProperties
  const ask = () => { sfx('pop'); openChat(veggie) }

  return (
    <Section id={id} vh={8} label={`${pr.name} chapter`} className="chapter"
      bg={<div className="ch-bg" style={style}><i /><i /><i /></div>}
      scene={<ChapterScene veggie={veggie} profile={pr} shared={shared} section={id} />}>
      <div ref={ui} className="ch-ui" style={style}>
        <div className="ch-name passive" aria-hidden><Split text={pr.name.toUpperCase()} /></div>
        <div className="ch-count passive" data-in={BEATS.meet[0]} data-out={BEATS.exit[0]}>{String(num).padStart(2, '0')} / {VEGGIE_ORDER.length} · {pr.emoji} {pr.name}</div>

        {/* MEET */}
        <div className="panel right" data-in={BEATS.meet[0]} data-out={BEATS.meet[1]}>
          <div className="kicker">{pr.personality.title}</div>
          <h2 className="huge">{pr.charName}</h2>
          <p className="intro">“{pr.personality.intro}”</p>
          <div className="row">{pr.personality.traits.map((t) => <span key={t} className="tag">{t}</span>)}</div>
          <div className="facts-mini">
            <div><b>Scientific name</b><i>{pr.scientificName}</i></div>
            <div><b>Family</b>{pr.family}</div>
            <div><b>Botanically</b>{pr.botanical.isFruit ? 'a fruit 🍎' : 'a vegetable 🌿'} — we eat the {pr.botanical.partEaten}</div>
          </div>
          <button className="btn" style={{ background: 'var(--c-main)' }} onClick={ask}>💬 Ask {shortName(pr)} anything</button>
        </div>

        {/* HISTORY */}
        <div className="panel left hist" data-in={BEATS.history[0]} data-out={BEATS.history[1]}>
          <div className="kicker">Every veggie has a story</div>
          <h2 className="huge sm">Where {shortName(pr)} comes from</h2>
          <div className="origin">📍 <b>{pr.origin.region}</b> <span className={`cert ${pr.origin.certainty}`}>{CERTAINTY[pr.origin.certainty]}</span></div>
          <p className="note">{pr.origin.note}</p>
          {pr.history.map((h, i) => (
            <div key={i} className="tl-detail">
              <div className="era">{h.era}</div>
              <h3>{h.title}</h3>
              <p>{h.text}</p>
              {h.certainty !== 'established' && <span className={`cert ${h.certainty}`}>{CERTAINTY[h.certainty]}</span>}
            </div>
          ))}
        </div>
        <div className="timeline" data-in={BEATS.history[0]} data-out={BEATS.history[1]}>
          {pr.history.map((h, i) => <div key={i} className="tl-step"><i />{h.era}</div>)}
        </div>

        {/* WHAT'S INSIDE */}
        <div className="panel right inside" data-in={BEATS.inside[0]} data-out={BEATS.inside[1]}>
          <div className="kicker">Nutrient explorer</div>
          <h2 className="huge sm">What's inside?</h2>
          <div className="row">
            <button className={`chip ${!focus ? 'on' : ''}`} onClick={() => { setFocus(null); sfx('tick') }}>All</button>
            {groups.map((g) => <button key={g} className={`chip ${focus === g ? 'on' : ''}`} onClick={() => { setFocus(g); sfx('tick') }}>{g}</button>)}
          </div>
          <div className="nlist">
            {pr.nutrients.filter((n) => !focus || n.group === focus).map((n) => (
              <div key={n.name} className="nut">
                <i style={{ background: n.color }} />
                <div>
                  <b>{n.name}</b> <span className="lvl">{n.level}</span>
                  {n.amount && <span className="amt">{n.amount.value} per {n.amount.per}</span>}
                  <p>{n.role}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="disclaimer">ℹ️ Nutrient <em>content</em> is not the same as a guaranteed health effect. Everyone's needs are different.</p>
        </div>
        {pr.nutrients.map((n) => <div key={n.name} className="nlabel passive" style={{ borderColor: n.color }}><i style={{ background: n.color }} />{n.name}</div>)}

        {/* RAW OR COOKED */}
        <div className="panel right cook" data-in={BEATS.cook[0]} data-out={BEATS.cook[1]}>
          <div className="kicker">Kitchen lab</div>
          <h2 className="huge sm">Raw or cooked?</h2>
          <div className="row">
            {pr.cooking.methods.filter((m) => m.name !== 'raw').map((m) => (
              <button key={m.name} className={`chip ${method === m.name ? 'on' : ''}`} onClick={() => { setMethod(m.name); sfx('tick') }}>{m.name}</button>
            ))}
          </div>
          <p className="mnote">{pr.cooking.methods.find((m) => m.name === method)?.note}</p>
          {pr.cooking.rawNote && <p className="warn">⚠️ {pr.cooking.rawNote}</p>}
          <ul className="changes">
            {pr.cooking.changes.map((c, i) => <li key={i}><b>{c.aspect}</b> {c.text}</li>)}
          </ul>
          <p className="disclaimer">Neither raw nor cooked is always "healthier" — each way keeps some things and changes others.</p>
        </div>
        <div className="cook-tags passive" data-in={BEATS.cook[0] + 0.02} data-out={BEATS.cook[1]}>
          <span>RAW</span><span>{method.toUpperCase()}</span>
        </div>

        {/* FUN FACT + ASK */}
        <div className="panel left fact" data-in={BEATS.fact[0]} data-out={BEATS.fact[1]}>
          <div className="kicker">{lap > 0 ? `Lap ${lap + 1} · a new fact` : 'Did you know?'}</div>
          <p className="bigfact">{fact}</p>
          <div className="pairs"><b>Best friends on a plate:</b> {pr.pairings.slice(0, 4).join(' · ')}</div>
          <div className="row">
            {pr.suggested.slice(0, 3).map((q) => <button key={q} className="chip" onClick={ask}>{q}</button>)}
          </div>
          <button className="btn big" style={{ background: 'var(--c-main)' }} onClick={ask}>💬 Ask {pr.charName}</button>
        </div>

        <button className="askpill" data-in={BEATS.meet[1]} data-out={BEATS.fact[0]} onClick={ask}>
          <span>{pr.emoji}</span> Ask {shortName(pr)}
        </button>
      </div>
    </Section>
  )
}
