import { View } from '@react-three/drei'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { registerSection, gsap } from '../utils/scroll'

/** fixed layer above the WebGL canvas, for sections whose UI must never be covered by 3D */
function uiLayer() {
  let el = document.getElementById('ui-layer')
  if (!el) {
    el = document.createElement('div')
    el.id = 'ui-layer'
    document.body.appendChild(el)
  }
  return el
}

/**
 * A tall scroll track with a sticky full-screen stage. The stage holds:
 *  - a background layer, a drei <View> (this section's own 3D scene, rendered by the one shared
 *    canvas, scissored to the stage so it scrolls with the page), and the DOM UI on top.
 * 3D content mounts only while the section is near the viewport (bounded memory, infinite page).
 * uiOnTop: the UI is portalled into a fixed layer above the canvas and follows the stage each frame
 * (the canvas otherwise paints over in-page DOM).
 */
export function Section({ id, vh, bg, scene, children, className = '', label, uiOnTop = false }: {
  id: string
  vh: number // track height in screens
  bg?: ReactNode
  scene?: ReactNode
  children?: ReactNode
  className?: string
  label?: string
  uiOnTop?: boolean
}) {
  const ref = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)
  const [host, setHost] = useState<HTMLDivElement | null>(null)
  useEffect(() => registerSection(id, ref.current!, setNear), [id])
  useLayoutEffect(() => {
    if (!uiOnTop) return
    const d = document.createElement('div')
    d.className = `stage-ui floating ${className}`
    d.dataset.section = id
    uiLayer().appendChild(d)
    setHost(d)
    const follow = () => {
      const r = stage.current?.getBoundingClientRect()
      if (!r) return
      const vis = r.bottom > 0 && r.top < window.innerHeight
      d.style.display = vis ? '' : 'none'
      if (vis) d.style.transform = `translate3d(0, ${r.top}px, 0)`
    }
    follow()
    gsap.ticker.add(follow)
    return () => { gsap.ticker.remove(follow); d.remove(); setHost(null) }
  }, [uiOnTop, id, className])
  return (
    <section ref={ref} id={id} className={`track ${className}`} style={{ height: `${vh * 100}vh` }} aria-label={label}>
      <div ref={stage} className="stage">
        {bg && <div className="bgfill">{bg}</div>}
        {scene && <View className="stage-3d">{near ? scene : null}</View>}
        {uiOnTop ? (host && createPortal(children, host)) : <div className="stage-ui">{children}</div>}
      </div>
    </section>
  )
}

/** splits text into per-letter spans for kinetic typography */
export function Split({ text, className = '' }: { text: string; className?: string }) {
  return (
    <span className={`split ${className}`} aria-label={text}>
      {[...text].map((c, i) => <span key={i} className="ch" aria-hidden>{c === ' ' ? ' ' : c}</span>)}
    </span>
  )
}
