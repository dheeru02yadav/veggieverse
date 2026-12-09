/**
 * Stand-alone preview of the chat panel: renders it for ?chat=<veggie> (default tomato).
 * Not wired into the app — mount it from an entry file when you want to preview/test the chat alone.
 */
import { useState } from 'react'
import type { CharacterId } from '../vegetables/types'
import { PROFILE_LIST, isCharacterId } from '../data/vegetableKnowledge'
import ChatPanel from './ChatPanel'

function initial(): CharacterId | null {
  const q = new URLSearchParams(location.search).get('chat')
  return isCharacterId(q) ? q : q === 'none' ? null : 'tomato'
}

export default function ChatPreview() {
  const [veggie, setVeggie] = useState<CharacterId | null>(initial)
  const go = (id: CharacterId | null) => {
    setVeggie(id)
    const u = new URL(location.href)
    u.searchParams.set('chat', id ?? 'none')
    history.replaceState(null, '', u)
  }
  return (
    <div style={{ minHeight: '100dvh', padding: 'clamp(20px, 5vw, 64px)', background: 'radial-gradient(circle at 20% 20%, #ffe3c2, #fff4e0 60%)' }}>
      <h1 style={{ margin: 0, fontSize: 'clamp(34px, 6vw, 72px)', lineHeight: 1 }}>VEGGIEVERSE · Ask any vegetable</h1>
      <p style={{ maxWidth: 520, fontSize: 17 }}>Chat preview. Pick a character — the panel answers from the offline knowledge base, or the AI backend when one is configured.</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, maxWidth: 560 }}>
        {PROFILE_LIST.map((p) => (
          <button key={p.id} onClick={() => go(p.id)} style={{ padding: '10px 14px', borderRadius: 16, border: '2.5px solid #2b1d14', background: p.colors.bg, color: p.colors.ink, fontSize: 15, cursor: 'pointer' }}>
            {p.emoji} {p.charName}
          </button>
        ))}
      </div>
      <ChatPanel veggie={veggie} onClose={() => go(null)} onSwitch={(id) => go(id)} />
    </div>
  )
}
