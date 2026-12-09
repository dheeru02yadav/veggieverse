/**
 * Smooth scrolling (Lenis) + a tiny section-progress registry.
 * Every tall section registers its element; one ticker reads all rects once per frame and writes
 * progress into plain objects, so animations never trigger React renders.
 */
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
gsap.config({ nullTargetWarn: false })

export const prefersReduced = typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

export interface SectionState {
  id: string
  el: HTMLElement
  /** 0 when the section's top reaches the viewport top, 1 when its bottom reaches the viewport bottom */
  p: number
  /** true while any part is on screen */
  visible: boolean
  /** true within ~1.5 screens (mount 3D content) */
  near: boolean
  onNear?: (near: boolean) => void
  /** listeners called every frame while visible */
  subs: Set<(s: SectionState) => void>
}

const sections = new Map<string, SectionState>()
export const scrollInfo = { y: 0, velocity: 0, vh: 1, lap: 0, total: 1, direction: 1 }

let lenis: Lenis | null = null

export function initScroll() {
  if (lenis) return lenis
  lenis = new Lenis({
    duration: prefersReduced ? 0.4 : 1.2,
    easing: (t) => 1 - Math.pow(1 - t, 4),
    smoothWheel: true,
    touchMultiplier: 1.3,
    infinite: true,
    syncTouch: true,
  })
  let lastY = 0
  lenis.on('scroll', (l: Lenis) => {
    scrollInfo.velocity = l.velocity
    scrollInfo.direction = l.direction || 1
    // count laps: a big jump back to the top while moving down = wrapped around
    if (l.scroll < lastY - window.innerHeight * 3 && scrollInfo.direction > 0) scrollInfo.lap++
    if (l.scroll > lastY + window.innerHeight * 3 && scrollInfo.direction < 0) scrollInfo.lap = Math.max(0, scrollInfo.lap - 1)
    lastY = l.scroll
    ScrollTrigger.update()
  })
  gsap.ticker.add((t) => { lenis!.raf(t * 1000); tick() })
  gsap.ticker.lagSmoothing(0)
  ;(window as unknown as { __lenis: Lenis }).__lenis = lenis
  return lenis
}
export const getLenis = () => lenis

function tick() {
  const vh = window.innerHeight
  scrollInfo.vh = vh
  scrollInfo.y = window.scrollY
  scrollInfo.total = document.documentElement.scrollHeight
  for (const s of sections.values()) {
    const r = s.el.getBoundingClientRect()
    const span = Math.max(1, r.height - vh)
    s.p = -r.top / span
    s.visible = r.bottom > 0 && r.top < vh
    const near = r.bottom > -vh * 1.5 && r.top < vh * 2.5
    if (near !== s.near) { s.near = near; s.onNear?.(near) }
    if (s.visible) for (const f of s.subs) f(s)
  }
}

export function registerSection(id: string, el: HTMLElement, onNear?: (n: boolean) => void) {
  const s: SectionState = sections.get(id) ?? { id, el, p: 0, visible: false, near: false, subs: new Set() }
  s.el = el; s.onNear = onNear
  sections.set(id, s)
  // compute immediately so the first render knows if it's near
  const r = el.getBoundingClientRect(), vh = window.innerHeight
  s.near = r.bottom > -vh * 1.5 && r.top < vh * 2.5
  onNear?.(s.near)
  return () => { if (sections.get(id) === s) sections.delete(id) }
}
export const getSection = (id: string) => sections.get(id)

export function subscribe(id: string, f: (s: SectionState) => void) {
  const s = sections.get(id)
  if (!s) return () => {}
  s.subs.add(f)
  return () => s.subs.delete(f)
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
export function scrollToId(id: string, offsetScreens = 0) {
  const el = document.getElementById(id)
  if (!el) return
  const y = el.getBoundingClientRect().top + window.scrollY + offsetScreens * window.innerHeight
  if (lenis) lenis.scrollTo(y, { duration: prefersReduced ? 0.6 : 2, easing: easeInOut })
  else window.scrollTo({ top: y, behavior: 'smooth' })
}

/** remap helpers used everywhere in scroll choreography */
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
export const range = (p: number, a: number, b: number) => clamp01((p - a) / (b - a))
export const smooth = (x: number) => x * x * (3 - 2 * x)
export { gsap, ScrollTrigger }
