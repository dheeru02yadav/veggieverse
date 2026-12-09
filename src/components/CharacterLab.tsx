/**
 * Character Lab — review page for the vegetable rigs (also the work-in-progress preview).
 * Click a character to play the next action; buttons switch expressions.
 */
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, OrbitControls } from '@react-three/drei'
import { useMemo, useState } from 'react'
import * as THREE from 'three'
import { availableCharacters, buildCharacter } from '../vegetables'
import type { CharacterId } from '../vegetables/types'
import type { Action, Expression, VeggieRig } from '../vegetables/types'

const ACTIONS: Action[] = ['wave', 'jump', 'bounce', 'spin', 'think', 'talk', 'surprise', 'eat', 'cheer', 'shy', 'nod', 'dance', 'flex', 'cry', 'sneeze']
const EXPRS: Expression[] = ['smile', 'happy', 'excited', 'surprised', 'thinking', 'sad', 'wink', 'sleepy', 'determined', 'dramatic', 'mischief']

function Rig({ rig, x = 0 }: { rig: VeggieRig; x?: number }) {
  const { camera, pointer } = useThree()
  const look = useMemo(() => new THREE.Vector3(), [])
  useFrame((s, dt) => {
    look.set(pointer.x * 3, 1 + pointer.y * 2, camera.position.z)
    rig.state.lookAt = look
    rig.update(s.clock.elapsedTime, Math.min(dt, 0.05))
  })
  return <primitive object={rig.root} position-x={x} />
}

const params = new URLSearchParams(location.search)

export default function CharacterLab() {
  const all = params.has('all')
  const id = (params.get('v') ?? 'tomato') as CharacterId
  const ids = useMemo(() => (all ? availableCharacters() : [id]), [all, id])
  const rigs = useMemo(() => ids.map((v) => buildCharacter(v, 'high')), [ids])
  const rig = rigs[0]
  const play = (a: Action) => rigs.forEach((r) => r.play(a))
  const expr = (e: Expression) => rigs.forEach((r) => r.setExpression(e))
  const spacing = 1.9
  const camZ = all ? 3 + ids.length * 1.25 : 4.2
  const [i, setI] = useState(0)
  const btn: React.CSSProperties = { border: 0, borderRadius: 999, padding: '6px 12px', background: '#fff', cursor: 'pointer', fontSize: 14, boxShadow: '0 2px 8px #0002' }
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'radial-gradient(circle at 50% 40%, #fff9ec, #ffd9a8)' }}>
      <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 1.1, camZ], fov: 35 }} onPointerDown={() => { play(ACTIONS[i % ACTIONS.length]); setI(i + 1) }}>
        <ambientLight intensity={0.4} />
        <directionalLight position={[3, 5, 4]} intensity={2.4} castShadow shadow-mapSize={[2048, 2048]} />
        <directionalLight position={[-4, 2, -3]} intensity={1.2} color="#ffd2a0" />
        <Environment preset="apartment" environmentIntensity={0.7} />
        {rigs.map((r, k) => <Rig key={r.id} rig={r} x={(k - (rigs.length - 1) / 2) * spacing} />)}
        <ContactShadows position={[0, 0.001, 0]} opacity={0.45} blur={2.5} scale={6 + rigs.length * 2} far={2} />
        <OrbitControls target={[0, 0.85, 0]} enablePan={false} />
      </Canvas>
      <div style={{ position: 'absolute', top: 16, left: 0, right: 0, textAlign: 'center', fontFamily: 'Fredoka', fontSize: 28, fontWeight: 700, color: '#2b1d14' }}>
        VEGGIEVERSE · Character Lab — {all ? `${ids.length} characters` : rig.id}
        <div style={{ fontSize: 14, fontWeight: 400 }}>Click the scene to play the next action (next: {ACTIONS[i % ACTIONS.length]}) · drag to orbit · eyes follow your cursor</div>
      </div>
      <div style={{ position: 'absolute', bottom: 16, left: 0, right: 0, display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', padding: '0 12px' }}>
        {EXPRS.map((e) => <button key={e} style={btn} onClick={() => expr(e)}>{e}</button>)}
        {ACTIONS.map((a) => <button key={a} style={{ ...btn, background: '#ffe27a' }} onClick={() => play(a)}>{a}</button>)}
      </div>
    </div>
  )
}
