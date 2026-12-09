import { Canvas } from '@react-three/fiber'
import { View } from '@react-three/drei'
import { lazy, Suspense, useEffect } from 'react'
import * as THREE from 'three'
import Header from './components/Header'
import LoadingScreen from './components/LoadingScreen'
import Hero from './sections/Hero'
import Chapter from './sections/Chapter'
import { CHAPTERS } from './sections/order'
import { initScroll } from './utils/scroll'
import { dprFor, useSettings } from './hooks/useQualitySettings'
import { app, useApp } from './utils/appState'
import { chatBus } from './chat/chatBus'
import type { CharacterId } from './vegetables/types'

const Digestion = lazy(() => import('./sections/Digestion'))
const OriginMap = lazy(() => import('./sections/OriginMap'))
const Personalities = lazy(() => import('./sections/Personalities'))
const FunFacts = lazy(() => import('./sections/FunFacts'))
const AskSection = lazy(() => import('./sections/AskSection'))
const Garden = lazy(() => import('./sections/Garden'))
// the chat panel is code-split; it loads the first time a chat opens
const chatMod = import.meta.glob<{ default: React.ComponentType<{ veggie: CharacterId | null; onClose(): void; onSwitch?(id: CharacterId): void }> }>('./components/ChatPanel.tsx')
const ChatPanel = lazy(() => (chatMod['./components/ChatPanel.tsx']?.() ?? Promise.resolve({ default: () => null })))

export default function App() {
  const st = useSettings()
  const chat = useApp((s) => s.chat)
  useEffect(() => { initScroll() }, [])
  // the chat panel carries data-lenis-prevent, so the wheel scrolls the chat and not the page.
  // (lenis.stop() would set overflow:hidden on <html>, which knocks every sticky stage out of place)
  return (
    <>
      <LoadingScreen />
      <Header />
      <main>
        <Hero />
        {CHAPTERS.map((c) => {
          switch (c.kind) {
            case 'veggie': return <Chapter key={c.id} id={c.id} veggie={c.veggie} />
            case 'digestion': return <Suspense key={c.id}><Digestion id={c.id} /></Suspense>
            case 'globe': return <Suspense key={c.id}><OriginMap id={c.id} /></Suspense>
            case 'personalities': return <Suspense key={c.id}><Personalities id={c.id} /></Suspense>
            case 'facts': return <Suspense key={c.id}><FunFacts id={c.id} /></Suspense>
            case 'ask': return <Suspense key={c.id}><AskSection id={c.id} /></Suspense>
            case 'garden': return <Suspense key={c.id}><Garden id={c.id} /></Suspense>
          }
        })}
        {/* identical copy of the opening: when the scroll wraps to the top, nothing jumps */}
        <Hero id="hero-loop" clone />
      </main>
      <Canvas
        className="gl"
        eventSource={document.getElementById('root')!}
        eventPrefix="client"
        dpr={dprFor(st.quality)}
        shadows={false}
        gl={{ antialias: st.quality !== 'low', powerPreference: 'high-performance', alpha: true }}
        onCreated={({ gl }) => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0 }}
      >
        <View.Port />
      </Canvas>
      <Suspense>
        <ChatPanel veggie={chat} onClose={() => { if (chat) chatBus.emit({ type: 'close', veggie: chat }); app.set({ chat: null }) }} onSwitch={(id) => app.set({ chat: id })} />
      </Suspense>
    </>
  )
}
