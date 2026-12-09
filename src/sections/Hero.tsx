import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { Section, Split } from '../components/Section'
import HeroScene from '../scenes/HeroScene'
import { range, scrollToId, subscribe } from '../utils/scroll'
import { useApp } from '../utils/appState'
import { sfx } from '../hooks/useSound'
import './hero.css'

/** id lets the page put an identical copy at the very end, so the infinite loop is seamless */
export default function Hero({ id = 'hero', clone = false }: { id?: string; clone?: boolean }) {
  const ready = useApp((s) => s.ready)
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!ready || !root.current) return
    const q = gsap.utils.selector(root.current)
    const tl = gsap.timeline({ delay: clone ? 0 : 2.3 })
    if (clone) { gsap.set(q('.ch, .hero-sub, .hero-cta, .scroll-hint, .hero-kicker'), { opacity: 1, y: 0, rotate: 0, scale: 1 }); return }
    tl.fromTo(q('.hero-kicker'), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'back.out(2)' })
      .fromTo(q('.hero-title .ch'), { yPercent: 120, rotate: (i) => (i % 2 ? 14 : -14), opacity: 0, scale: 0.6 },
        { yPercent: 0, rotate: 0, opacity: 1, scale: 1, duration: 0.9, stagger: 0.05, ease: 'back.out(2.2)' }, '-=0.2')
      .fromTo(q('.hero-sub'), { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6 }, '+=0.9')
      .fromTo(q('.hero-cta'), { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.7, ease: 'elastic.out(1, 0.5)' }, '+=0.1')
      .fromTo(q('.scroll-hint'), { y: -10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6 }, '+=0.3')
    return () => { tl.kill() }
  }, [ready, clone])
  // scroll: the title lifts and spreads apart as Tommy hops away
  useEffect(() => subscribe(id, (s) => {
    const el = root.current
    if (!el) return
    const k = range(s.p, 0.1, 0.8)
    const t = el.querySelector<HTMLElement>('.hero-copy')
    if (t) { t.style.transform = `translateY(${-k * 40}vh) scale(${1 + k * 0.25})`; t.style.opacity = String(1 - k * 1.2) }
    el.querySelectorAll<HTMLElement>('.hero-title .ch').forEach((c, i, all) => {
      const d = i - (all.length - 1) / 2
      c.style.translate = `${d * k * 3}vw ${Math.abs(d) * k * -2}vh`
    })
  }), [id])
  return (
    <Section id={id} vh={2.2} label="Welcome to VEGGIEVERSE"
      bg={<div className="hero-bg"><i className="b1" /><i className="b2" /><i className="b3" /></div>}
      scene={<HeroScene key={id} />}>
      <div ref={root} className="hero-ui">
        <div className="hero-copy passive">
          <div className="hero-kicker">✦ The infinite 3D vegetable world ✦</div>
          <h1 className="hero-title">
            <span className="small"><Split text="WELCOME TO" /></span>
            <span className="big"><Split text="VEGGIEVERSE" /></span>
          </h1>
          <p className="hero-sub">Meet 12 living vegetables. Discover their stories, what's inside them — and ask them anything.</p>
        </div>
        <button className="btn big hero-cta" onClick={() => { sfx('pop'); scrollToId('ch-tomato') }}>LET'S EXPLORE ↓</button>
        <div className="scroll-hint passive"><span className="mouse"><i /></span>scroll to explore</div>
      </div>
    </Section>
  )
}
