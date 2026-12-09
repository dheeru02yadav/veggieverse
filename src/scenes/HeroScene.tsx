/**
 * Opening shot: soft cream world → tiny veggie particles → small veggies fall in → Tommy rises
 * from below, bounces, looks at you, waves → Cara the Carrot hops in for a cameo. Scrolling then
 * sends Tommy hopping forward and the floating veggies drift up and away.
 */
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useThree } from '@react-three/fiber'
import { useRigs } from '../utils/rigPool'
import { introTime } from '../utils/appState'
import { sfx } from '../hooks/useSound'
import { StageCamera, StudioLights, clay, propGeo, useSectionFrame } from './common'
import { rand } from '../vegetables/noise'
import { range, smooth } from '../utils/scroll'

const FLOATERS = 26
const kinds = ['tomato', 'pea', 'carrot', 'leaf', 'blob'] as const
const colorsFor: Record<(typeof kinds)[number], string[]> = {
  tomato: ['#ef3b2d', '#ff6a3d'], pea: ['#7cc84a', '#9ad85c'], carrot: ['#ff8a1f'], leaf: ['#3fae49', '#6cc25a'], blob: ['#ffe27a', '#ffd0d6', '#a8dcff', '#e3d4ff'],
}

export default function HeroScene() {
  const [tommy, cara] = useRigs(['tomato', 'carrot'])
  const floaters = useRef<THREE.Group>(null)
  const dust = useRef<THREE.InstancedMesh>(null)
  const camera = useThree((s) => s.camera)
  const fired = useRef(new Set<string>())
  const look = useMemo(() => new THREE.Vector3(), [])

  const items = useMemo(() => Array.from({ length: FLOATERS }, (_, i) => {
    const kind = kinds[i % kinds.length]
    const cols = colorsFor[kind]
    const ang = rand(i) * Math.PI * 2
    const rad = 2.2 + rand(i + 50) * 3.2
    return {
      kind, color: cols[i % cols.length],
      home: new THREE.Vector3(Math.cos(ang) * rad * 1.3, 0.4 + rand(i + 9) * 3.4, -1.5 - rand(i + 3) * 4 + (Math.sin(ang) > 0 ? 0 : 1.2)),
      scale: (kind === 'leaf' ? 0.35 : kind === 'carrot' ? 0.45 : 0.28) * (0.7 + rand(i + 7) * 0.7),
      delay: 0.5 + rand(i + 21) * 1.1, spin: (rand(i + 5) - 0.5) * 2, phase: rand(i + 11) * 6.28,
    }
  }), [])

  const dustData = useMemo(() => Array.from({ length: 90 }, (_, i) => ({
    p: new THREE.Vector3((rand(i) - 0.5) * 14, rand(i + 99) * 7, -2 - rand(i + 7) * 6), s: 0.025 + rand(i + 3) * 0.05, c: new THREE.Color(['#ffb36b', '#ff7a6b', '#9ad85c', '#ffe27a', '#a8dcff'][i % 5]),
  })), [])
  const m4 = useMemo(() => new THREE.Matrix4(), [])

  useSectionFrame('hero', (p, t, dt) => {
    const it = introTime()
    const once = (k: string, at: number, f: () => void) => { if (it > at && !fired.current.has(k)) { fired.current.add(k); f() } }
    // 1-2: particles sparkle in, small veggies fall and settle into a slow float
    if (dust.current) {
      const a = smooth(range(it, 0.1, 1.2))
      dustData.forEach((d, i) => {
        const s = d.s * a * (1 + 0.3 * Math.sin(t * 2 + i))
        m4.makeScale(s, s, s).setPosition(d.p.x + Math.sin(t * 0.3 + i) * 0.2, d.p.y + Math.sin(t * 0.5 + i * 2) * 0.15 + p * 3, d.p.z)
        dust.current!.setMatrixAt(i, m4)
      })
      dust.current.instanceMatrix.needsUpdate = true
    }
    floaters.current?.children.forEach((g, i) => {
      const d = items[i]
      const k = range(it, d.delay, d.delay + 0.9)
      // fall with a little bounce, then float
      const fall = k < 1 ? (1 - Math.abs(Math.cos(k * Math.PI * 1.5)) * (1 - k)) : 1
      const fy = THREE.MathUtils.lerp(d.home.y + 8, d.home.y, k < 1 ? smooth(k) : 1) + (k < 1 ? (1 - fall) * 0.3 : 0)
      g.position.set(d.home.x * (1 + p * 0.6), fy + Math.sin(t * 0.9 + d.phase) * 0.15 + p * (2.5 + i % 3), d.home.z)
      g.rotation.set(t * 0.3 * d.spin + d.phase, t * 0.4 * d.spin, Math.sin(t + d.phase) * 0.3)
      g.visible = it > d.delay
    })
    once('fall', 0.6, () => sfx('pop'))

    // 4-6: Tommy rises from below with anticipation & overshoot, bounces, looks at the visitor
    const rise = range(it, 1.6, 2.5)
    const r = tommy.root
    const overshoot = rise < 1 ? Math.sin(rise * Math.PI * 0.5) * 1.12 - (rise > 0.8 ? (rise - 0.8) * 0.6 : 0) : 1
    r.position.set(0, THREE.MathUtils.lerp(-3.2, 0, Math.min(1, overshoot)), 0)
    once('rise', 1.6, () => sfx('whoosh'))
    once('land', 2.5, () => { tommy.play('bounce'); sfx('boing') })
    look.copy(camera.position)
    tommy.state.lookAt = it > 3 ? look : null
    // 8: wave
    once('wave', 3.9, () => { tommy.play('wave'); sfx('squeak') })
    // scroll: Tommy hops toward the camera and leaves the frame
    const ps = smooth(range(p, 0.15, 0.85))
    r.position.z = ps * 3.2
    r.position.y += Math.sin(ps * Math.PI) * 1.4
    r.position.x = -ps * 2.4
    r.rotation.y = ps * -0.8
    r.scale.setScalar(1 + ps * 0.3)
    once('scrollhop', 0, () => {})
    if (p > 0.15 && !fired.current.has('hop')) { fired.current.add('hop'); tommy.play('jump') }
    if (p < 0.05) fired.current.delete('hop')
    tommy.update(t, dt)

    // 9: carrot cameo — hops in from the right, waves, hops out
    const cIn = smooth(range(it, 4.6, 5.4)), cOut = smooth(range(it, 8.2, 9.2))
    const cr = cara.root
    cr.visible = it > 4.5 && it < 9.3
    const hop = Math.abs(Math.sin((it - 4.6) * 7)) * (cIn < 1 || cOut > 0 ? 0.35 : 0)
    cr.position.set(THREE.MathUtils.lerp(5.5, 2.3, cIn) + cOut * 4.5, hop, -0.6)
    cr.rotation.y = cOut > 0 ? 1.2 : THREE.MathUtils.lerp(-1.3, -0.45, cIn)
    cr.scale.setScalar(0.85)
    once('cara', 5.4, () => { cara.play('wave'); sfx('pop') })
    cara.state.lookAt = look
    if (cr.visible) cara.update(t, dt)
  })

  return (
    <>
      <StageCamera pos={[0, 1.9, 8.4]} fov={34} target={[0, 1.75, 0]} />
      <StudioLights />
      <fog attach="fog" args={['#fff1da', 9, 22]} />
      <primitive object={tommy.root} />
      <primitive object={cara.root} />
      <group ref={floaters}>
        {items.map((d, i) => (
          <group key={i} scale={d.scale}>
            <mesh geometry={propGeo[d.kind]()} material={clay(d.color, { clearcoat: d.kind === 'tomato' ? 1 : 0.3, roughness: 0.35 })} />
          </group>
        ))}
      </group>
      <instancedMesh ref={dust} args={[propGeo.pea(), undefined, dustData.length]} frustumCulled={false}>
        <meshBasicMaterial color="#ffcf8a" transparent opacity={0.75} />
      </instancedMesh>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.01} receiveShadow>
        <circleGeometry args={[2.2, 64]} />
        <meshBasicMaterial color="#f7dcb2" transparent opacity={0.4} />
      </mesh>
    </>
  )
}
