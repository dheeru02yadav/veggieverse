import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { prebuild } from '../utils/rigPool'
import { app, useApp } from '../utils/appState'
import { availableCharacters } from '../vegetables'

/** Pre-builds every character (procedural geometry) while showing a playful loader. */
export default function LoadingScreen() {
  const ready = useApp((s) => s.ready)
  const [f, setF] = useState(0)
  useEffect(() => {
    let alive = true
    const start = performance.now()
    document.fonts.ready.then(() => prebuild(availableCharacters(), (x) => alive && setF(x))).then(() => {
      const wait = Math.max(0, 900 - (performance.now() - start))
      setTimeout(() => alive && app.set({ ready: true, introStart: performance.now() }), wait)
    })
    return () => { alive = false }
  }, [])
  return (
    <AnimatePresence>
      {!ready && (
        <motion.div className="loader" exit={{ clipPath: 'circle(0% at 50% 50%)' }} initial={{ clipPath: 'circle(150% at 50% 50%)' }} transition={{ duration: 0.9, ease: [0.7, 0, 0.3, 1] }}>
          <div>
            <div className="seeds">{['🍅', '🥕', '🥦', '🥔', '🧅', '🎃'].map((e, i) => <span key={e} style={{ animationDelay: `${i * 0.1}s` }}>{e}</span>)}</div>
            <div className="bar"><i style={{ width: `${Math.round(f * 100)}%` }} /></div>
            <div className="display" style={{ fontWeight: 600 }}>Growing your vegetables… {Math.round(f * 100)}%</div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
