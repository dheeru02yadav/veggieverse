/**
 * "Every veggie has a story" miniature world. A soft-clay island whose props morph through eras:
 * wild land → ancient garden → market → voyage → farm → modern. Each era pops in/out with
 * squash-and-stretch as the history timeline advances.
 */
import { forwardRef, useImperativeHandle, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { HistoryStep } from '../data/types'
import { clay, Island } from './common'
import { rand } from '../vegetables/noise'
import { lathe, smoothProfile } from '../vegetables/kit'

export type Era = HistoryStep['scene']
export const ERAS: Era[] = ['wild', 'ancient-garden', 'market', 'voyage', 'farm', 'modern']

export interface DioramaHandle {
  /** weights per era (0 hidden … 1 shown) */
  set(weights: Partial<Record<Era, number>>, t: number): void
}

const ground: Record<Era, string> = {
  wild: '#a9dc8c', 'ancient-garden': '#c9d98a', market: '#f3d9a4', voyage: '#8fd3f4', farm: '#b4e08f', modern: '#d9e7ef',
}

function Tuft({ p, c = '#5fbf4a', s = 1 }: { p: [number, number, number]; c?: string; s?: number }) {
  return (
    <group position={p} scale={s}>
      {[-0.08, 0, 0.08].map((x, i) => (
        <mesh key={i} position={[x, 0.12, 0]} rotation-z={x * -3} material={clay(c)}>
          <coneGeometry args={[0.05, 0.28, 6]} />
        </mesh>
      ))}
    </group>
  )
}

function Wild() {
  return (
    <group>
      {[[-1.9, -0.9], [1.6, -1.4], [-0.4, -2], [2.1, 0.6], [-2.2, 0.8]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.12, z]} scale={[0.3 + rand(i) * 0.2, 0.22, 0.3]} material={clay('#cbbfae')}>
          <icosahedronGeometry args={[1, 1]} />
        </mesh>
      ))}
      {Array.from({ length: 12 }, (_, i) => <Tuft key={i} p={[Math.cos(i * 2.4) * (1.2 + rand(i) * 1.2), 0, Math.sin(i * 2.4) * (1 + rand(i + 4)) - 0.4]} s={0.8 + rand(i + 2) * 0.6} />)}
      {/* distant mountains */}
      {[[-1.6, '#b7a6d9', 2.2], [0.2, '#c9b8e8', 2.8], [1.9, '#a996cf', 2]].map(([x, c, h], i) => (
        <mesh key={i} position={[x as number, (h as number) / 2, -2.2]} material={clay(c as string)}>
          <coneGeometry args={[1.1, h as number, 7]} />
        </mesh>
      ))}
      <mesh position={[0.2, 2.62, -2.2]} material={clay('#ffffff')}><coneGeometry args={[0.3, 0.4, 7]} /></mesh>
    </group>
  )
}

function Pot({ p, s = 1 }: { p: [number, number, number]; s?: number }) {
  const g = useMemo(() => lathe(smoothProfile([[0.001, 0], [0.14, 0.02], [0.2, 0.15], [0.16, 0.3], [0.1, 0.36], [0.13, 0.4]], 16), 20), [])
  return <mesh geometry={g} position={p} scale={s} material={clay('#d9824e')} />
}

function AncientGarden() {
  return (
    <group>
      {/* furrows with sprouts */}
      {[-0.6, 0, 0.6].map((z, i) => (
        <group key={i} position={[1.1, 0, z - 0.6]}>
          <mesh rotation-z={Math.PI / 2} material={clay('#9a6a45')}><capsuleGeometry args={[0.09, 1.3, 4, 8]} /></mesh>
          {[-0.5, -0.1, 0.3, 0.7].map((x) => <Tuft key={x} p={[x - 0.1, 0.05, 0]} s={0.6} c="#6fcf4f" />)}
        </group>
      ))}
      {/* low stone wall */}
      {Array.from({ length: 9 }, (_, i) => (
        <mesh key={i} position={[-2.2 + i * 0.36, 0.12, -1.9]} rotation-y={rand(i) * 0.3} material={clay(i % 2 ? '#d8cbb5' : '#cdbfa8')}>
          <boxGeometry args={[0.32, 0.24, 0.26]} />
        </mesh>
      ))}
      {/* thatched hut */}
      <group position={[-1.7, 0, -0.9]}>
        <mesh position-y={0.32} material={clay('#e9c99a')}><cylinderGeometry args={[0.42, 0.45, 0.64, 16]} /></mesh>
        <mesh position-y={0.86} material={clay('#d4a648')}><coneGeometry args={[0.62, 0.55, 16]} /></mesh>
        <mesh position={[0, 0.22, 0.43]} material={clay('#7a4f33')}><boxGeometry args={[0.2, 0.38, 0.04]} /></mesh>
      </group>
      <Pot p={[-0.9, 0, 0.9]} /><Pot p={[-0.6, 0, 1.15]} s={0.7} /><Pot p={[2, 0, 0.8]} s={0.9} />
    </group>
  )
}

function Stall({ p, stripe }: { p: [number, number, number]; stripe: string }) {
  return (
    <group position={p}>
      <mesh position-y={0.36} material={clay('#c9905c')}><boxGeometry args={[1.1, 0.08, 0.6]} /></mesh>
      {[[-0.5, -0.25], [0.5, -0.25], [-0.5, 0.25], [0.5, 0.25]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.45, z]} material={clay('#a8754a')}><cylinderGeometry args={[0.03, 0.03, 0.9, 6]} /></mesh>
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <mesh key={i} position={[-0.46 + i * 0.184, 0.95, 0]} rotation-x={-0.3} material={clay(i % 2 ? '#fff6e8' : stripe)}>
          <boxGeometry args={[0.185, 0.03, 0.75]} />
        </mesh>
      ))}
      {Array.from({ length: 7 }, (_, i) => (
        <mesh key={i} position={[-0.42 + (i % 4) * 0.27, 0.47, -0.12 + Math.floor(i / 4) * 0.22]} material={clay(['#ef3b2d', '#ff8a1f', '#7cc84a', '#7b4fd6'][i % 4], { clearcoat: 0.8, roughness: 0.3 })}>
          <sphereGeometry args={[0.09, 14, 10]} />
        </mesh>
      ))}
    </group>
  )
}

function Market() {
  return (
    <group>
      <Stall p={[-1.4, 0, -0.9]} stripe="#ef3b2d" />
      <Stall p={[1.4, 0, -1]} stripe="#3fae49" />
      {[[1.9, 0.9], [2.2, 0.4], [-2.1, 0.7]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.15, z]} rotation-y={i} material={clay('#d9a86a')}><boxGeometry args={[0.36, 0.3, 0.36]} /></mesh>
      ))}
      {/* bunting */}
      {Array.from({ length: 9 }, (_, i) => (
        <mesh key={i} position={[-2 + i * 0.5, 1.9 - Math.sin((i / 8) * Math.PI) * 0.25, -1.9]} rotation-z={Math.PI} material={clay(['#ffe27a', '#ff8a1f', '#a8dcff', '#ffd0d6'][i % 4])}>
          <coneGeometry args={[0.12, 0.24, 3]} />
        </mesh>
      ))}
    </group>
  )
}

function Voyage() {
  const ship = useRef<THREE.Group>(null)
  return (
    <group>
      <mesh position-y={0.02} rotation-x={-Math.PI / 2} material={clay('#6cc3ef', { clearcoat: 1, roughness: 0.15 })}><circleGeometry args={[2.62, 64]} /></mesh>
      {Array.from({ length: 10 }, (_, i) => (
        <mesh key={i} position={[Math.cos(i * 1.9) * 1.9, 0.04, Math.sin(i * 1.9) * 1.6]} rotation-z={Math.PI / 2} material={clay('#e8f7ff')}><capsuleGeometry args={[0.03, 0.3, 3, 6]} /></mesh>
      ))}
      <group ref={ship} position={[1.3, 0.05, -0.8]} rotation-y={-0.5} name="ship">
        <mesh position-y={0.18} scale={[1, 0.45, 0.42]} material={clay('#9b6a43')}><sphereGeometry args={[0.7, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /></mesh>
        <mesh position-y={0.2} rotation-x={-Math.PI / 2} scale={[1, 0.42, 1]} material={clay('#c69463')}><circleGeometry args={[0.7, 24]} /></mesh>
        <mesh position-y={0.9} material={clay('#7a4f33')}><cylinderGeometry args={[0.035, 0.04, 1.4, 8]} /></mesh>
        <mesh position={[0.02, 1.0, 0]} rotation-y={Math.PI / 2} material={clay('#fff6e8', { side: THREE.DoubleSide })}><planeGeometry args={[0.7, 0.8, 4, 4]} /></mesh>
        <mesh position={[0, 1.62, 0]} rotation-y={Math.PI / 2} material={clay('#ef3b2d', { side: THREE.DoubleSide })}><planeGeometry args={[0.24, 0.14]} /></mesh>
      </group>
    </group>
  )
}

function Farm() {
  const rows = useMemo(() => {
    const m: [number, number][] = []
    for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) m.push([0.2 + c * 0.3, -1.6 + r * 0.45])
    return m
  }, [])
  return (
    <group>
      {rows.map(([x, z], i) => (
        <mesh key={i} position={[x, 0.12, z]} scale={[1, 0.8 + rand(i) * 0.4, 1]} material={clay(i % 2 ? '#4fb548' : '#5cc455')}><sphereGeometry args={[0.13, 10, 8]} /></mesh>
      ))}
      {/* red barn */}
      <group position={[-1.6, 0, -1.1]} rotation-y={0.4}>
        <mesh position-y={0.4} material={clay('#d9473b')}><boxGeometry args={[0.9, 0.8, 0.8]} /></mesh>
        <mesh position-y={0.98} rotation-z={Math.PI / 4} scale={[1, 1, 1.05]} material={clay('#7a3a30')}><boxGeometry args={[0.66, 0.66, 0.8]} /></mesh>
        <mesh position={[0, 0.3, 0.41]} material={clay('#fff6e8')}><boxGeometry args={[0.36, 0.5, 0.02]} /></mesh>
      </group>
      {/* fence */}
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={i} position={[-0.5 + i * 0.35, 0.18, 1.6]} material={clay('#f2e2c8')}><boxGeometry args={[0.06, 0.36, 0.06]} /></mesh>
      ))}
      <mesh position={[0.72, 0.26, 1.6]} material={clay('#f2e2c8')}><boxGeometry args={[2.5, 0.05, 0.04]} /></mesh>
      {/* tractor */}
      <group position={[1.9, 0, 0.6]} rotation-y={-0.8} scale={0.8}>
        <mesh position-y={0.32} material={clay('#3fae49', { clearcoat: 0.8 })}><boxGeometry args={[0.6, 0.3, 0.4]} /></mesh>
        <mesh position={[-0.12, 0.58, 0]} material={clay('#3fae49', { clearcoat: 0.8 })}><boxGeometry args={[0.3, 0.3, 0.36]} /></mesh>
        {[[-0.2, 0.22, 0.22, 0.22], [-0.2, 0.22, -0.22, 0.22], [0.22, 0.13, 0.2, 0.13], [0.22, 0.13, -0.2, 0.13]].map(([x, y, z, r], i) => (
          <mesh key={i} position={[x, y, z]} rotation-x={Math.PI / 2} material={clay('#3a2a20')}><cylinderGeometry args={[r, r, 0.1, 16]} /></mesh>
        ))}
      </group>
    </group>
  )
}

function Modern() {
  return (
    <group>
      {/* greenhouse */}
      <group position={[-1.5, 0, -0.9]}>
        <mesh position-y={0.42} material={clay('#dff5ff', { transmission: 0.6, roughness: 0.05, clearcoat: 1, rim: 0.5 })}><boxGeometry args={[1.1, 0.84, 0.9]} /></mesh>
        <mesh position-y={0.84} rotation-z={Math.PI / 4} material={clay('#dff5ff', { transmission: 0.6, roughness: 0.05, clearcoat: 1 })}><boxGeometry args={[0.78, 0.78, 0.9]} /></mesh>
        {[-0.3, 0, 0.3].map((x) => <Tuft key={x} p={[x, 0, 0.1]} c="#3fae49" s={1.1} />)}
      </group>
      {/* shop shelf with crates */}
      <group position={[1.4, 0, -1.2]}>
        <mesh position-y={0.6} material={clay('#ffffff')}><boxGeometry args={[1.2, 1.2, 0.35]} /></mesh>
        {[0.32, 0.72].map((y) => [-0.38, 0, 0.38].map((x, i) => (
          <mesh key={`${x}${y}`} position={[x, y, 0.16]} material={clay(['#ef3b2d', '#ff8a1f', '#7cc84a'][i], { clearcoat: 0.7 })}><sphereGeometry args={[0.11, 12, 10]} /></mesh>
        )))}
      </group>
      {/* little pastel city */}
      {[[-0.4, 1.4, '#ffd0d6'], [0.3, 1.9, '#a8dcff'], [0.9, 1.2, '#e3d4ff'], [-1, 1.1, '#ffe27a']].map(([x, h, c], i) => (
        <mesh key={i} position={[x as number, (h as number) / 2, -2.1]} material={clay(c as string)}><boxGeometry args={[0.5, h as number, 0.4]} /></mesh>
      ))}
    </group>
  )
}

const Diorama = forwardRef<DioramaHandle, { islandRadius?: number }>(function Diorama({ islandRadius = 2.6 }, ref) {
  const groups = useRef<Partial<Record<Era, THREE.Group | null>>>({})
  const island = useRef<THREE.Group>(null)
  const col = useMemo(() => new THREE.Color(), [])
  useImperativeHandle(ref, () => ({
    set(w, t) {
      let best: Era = 'wild', bw = -1
      for (const e of ERAS) {
        const g = groups.current[e]; if (!g) continue
        const k = w[e] ?? 0
        if (k > bw) { bw = k; best = e }
        // pop with overshoot: 0 → 1.08 → 1
        const s = k <= 0 ? 0.0001 : k < 1 ? Math.sin(k * Math.PI * 0.62) * 1.13 : 1
        g.scale.set(s, s * (1 + (1 - k) * 0.4), s)
        g.visible = k > 0.001
        g.position.y = Math.sin(t * 1.3 + ERAS.indexOf(e)) * 0.01
        if (e === 'voyage') { const ship = g.getObjectByName('ship'); if (ship) { ship.rotation.z = Math.sin(t * 1.6) * 0.08; ship.position.y = 0.05 + Math.sin(t * 2) * 0.03 } }
      }
      // tint the island's top toward the dominant era's ground colour
      const top = island.current?.children[1] as THREE.Mesh | undefined
      if (top) (top.material as THREE.MeshPhysicalMaterial).color.lerp(col.set(ground[best]), 0.08)
    },
  }), [col])
  return (
    <group>
      <group ref={island}><Island radius={islandRadius} color="#bfe8a8" /></group>
      <group ref={(g) => { groups.current.wild = g }}><Wild /></group>
      <group ref={(g) => { groups.current['ancient-garden'] = g }}><AncientGarden /></group>
      <group ref={(g) => { groups.current.market = g }}><Market /></group>
      <group ref={(g) => { groups.current.voyage = g }}><Voyage /></group>
      <group ref={(g) => { groups.current.farm = g }}><Farm /></group>
      <group ref={(g) => { groups.current.modern = g }}><Modern /></group>
    </group>
  )
})
export default Diorama
