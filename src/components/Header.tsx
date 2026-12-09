import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { app, useApp } from '../utils/appState'
import { scrollInfo, scrollToId, gsap } from '../utils/scroll'
import { setSettings, useSettings } from '../hooks/useQualitySettings'
import { useSound } from '../hooks/useSound'
import { PROFILES } from '../data/vegetableKnowledge'
import { CHAPTERS } from '../sections/order'

/** fixed header: logo (back to top), sound toggle, settings, chapter menu + page progress bar */
export default function Header() {
  const menu = useApp((s) => s.menu)
  const showSettings = useApp((s) => s.settings)
  const st = useSettings()
  const snd = useSound()
  const bar = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const f = () => { if (bar.current) bar.current.style.transform = `scaleX(${scrollInfo.y / Math.max(1, scrollInfo.total - scrollInfo.vh)})` }
    gsap.ticker.add(f)
    return () => gsap.ticker.remove(f)
  }, [])
  const go = (id: string) => { app.set({ menu: false }); scrollToId(id) }
  return (
    <>
      <div ref={bar} className="progress" style={{ transform: 'scaleX(0)', width: '100%' }} />
      <header className="header">
        <button className="logo" onClick={() => go('hero')} aria-label="Back to the start">🍅 VEGGIE<b>VERSE</b></button>
        <div className="hdr-right">
          <button className={`icon-btn ${snd.enabled ? 'on' : ''}`} onClick={() => snd.enableSound(!snd.enabled)} aria-pressed={snd.enabled} aria-label={snd.enabled ? 'Turn sound off' : 'Turn sound on'} title="Sound">
            {snd.enabled ? '🔊' : '🔇'}
          </button>
          <button className={`icon-btn ${showSettings ? 'on' : ''}`} onClick={() => app.set({ settings: !showSettings, menu: false })} aria-label="Settings" title="Settings">⚙︎</button>
          <button className={`icon-btn ${menu ? 'on' : ''}`} onClick={() => app.set({ menu: !menu, settings: false })} aria-label="Jump to a vegetable" title="All chapters">{menu ? '✕' : '☰'}</button>
        </div>
      </header>
      <AnimatePresence>
        {showSettings && (
          <motion.div className="pop card" initial={{ opacity: 0, y: -12, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -12, scale: 0.96 }} transition={{ type: 'spring', stiffness: 380, damping: 28 }}>
            <h4>Settings</h4>
            <label>Sound <button className={`switch ${snd.enabled ? 'on' : ''}`} onClick={() => snd.enableSound(!snd.enabled)} aria-pressed={snd.enabled} aria-label="Sound" /></label>
            <label>Music <button className={`switch ${snd.music ? 'on' : ''}`} onClick={() => snd.setMusic(!snd.music)} aria-pressed={snd.music} aria-label="Music" /></label>
            <label>Volume <input type="range" min={0} max={1} step={0.01} value={snd.volume} onChange={(e) => snd.setVolume(+e.target.value)} aria-label="Volume" /></label>
            <label>3D quality
              <span className="seg">
                {(['auto', 'low', 'medium', 'high'] as const).map((q) => (
                  <button key={q} className={(q === 'auto' ? st.auto : !st.auto && st.quality === q) ? 'on' : ''} onClick={() => setSettings(q === 'auto' ? { auto: true } : { auto: false, quality: q })}>{q}</button>
                ))}
              </span>
            </label>
            <label>Reduced motion <button className={`switch ${st.reducedMotion ? 'on' : ''}`} onClick={() => setSettings({ reducedMotion: !st.reducedMotion })} aria-pressed={st.reducedMotion} aria-label="Reduced motion" /></label>
            <p style={{ fontSize: 13, opacity: 0.7, margin: '8px 0 0' }}>All sounds and music are generated live in your browser — nothing is recorded or copyrighted.</p>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {menu && (
          <motion.nav className="menu" initial={{ clipPath: 'circle(0% at 95% 4%)' }} animate={{ clipPath: 'circle(150% at 95% 4%)' }} exit={{ clipPath: 'circle(0% at 95% 4%)' }} transition={{ duration: 0.6, ease: [0.7, 0, 0.3, 1] }} aria-label="Chapters">
            <div className="menu-grid">
              <button style={{ background: '#fff' }} onClick={() => go('hero')}>🌱 Start<small>Welcome to Veggieverse</small></button>
              {CHAPTERS.map((c) => {
                if (c.kind === 'veggie') {
                  const pr = PROFILES[c.veggie]
                  return <button key={c.id} style={{ background: pr.colors.bg }} onClick={() => go(c.id)}>{pr.emoji} {pr.name}<small>{pr.personality.title}</small></button>
                }
                return <button key={c.id} style={{ background: c.bg }} onClick={() => go(c.id)}>{c.emoji} {c.title}<small>{c.sub}</small></button>
              })}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  )
}
