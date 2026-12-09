/**
 * 3D stages for the late interlude sections:
 *  - SpotlightScene: one featured character on a little theatre stage (Personalities)
 *  - LineupScene: a row of characters who react when their card is hovered (Ask)
 *  - GardenScene: the whole cast comes home to a garden island and celebrates (finale)
 */
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useThree } from '@react-three/fiber'
import { useRigs } from '../utils/rigPool'
import { getProfile } from '../data/vegetableKnowledge'
import { StageCamera, StudioLights, clay, propGeo, Island, useSectionFrame } from './common'
import { rand } from '../vegetables/noise'
import { range, smooth } from '../utils/scroll'
import type { Action, CharacterId, Expression, VeggieRig } from '../vegetables/types'

export interface SpotShared { trigger: number; action: Action | null; expression: Expression | null }

const fitScale = (rig: VeggieRig, h: number) => h / Math.max(0.6, rig.height)
const boxCache = new WeakMap<VeggieRig, THREE.Vector3>()
/** scale so the character fits inside maxH tall and maxW wide (arms and leaves included) */
function fitBox(rig: VeggieRig, maxH: number, maxW: number) {
  let sz = boxCache.get(rig)
  if (!sz) {
    const sc = rig.root.scale.x, ry = rig.root.rotation.y
    rig.root.scale.setScalar(1); rig.root.rotation.y = 0; rig.root.updateMatrixWorld(true)
    sz = new THREE.Box3().setFromObject(rig.root).getSize(new THREE.Vector3())
    rig.root.scale.setScalar(sc); rig.root.rotation.y = ry
    boxCache.set(rig, sz)
  }
  return Math.min(maxH / Math.max(0.3, sz.y), maxW / Math.max(0.3, sz.x))
}
/** half the visible width/height at distance d from a perspective camera */
function viewHalf(cam: THREE.Camera, d: number) {
  const c = cam as THREE.PerspectiveCamera
  const h = d * Math.tan(THREE.MathUtils.degToRad(c.fov / 2))
  return { h, w: h * c.aspect }
}

/** the featured character: pops up through the stage floor, then idles facing the camera */
function Featured({ id, section, shared }: { id: CharacterId; section: string; shared: SpotShared }) {
  const [rig] = useRigs([id])
  const born = useRef(-1)
  const seen = useRef(shared.trigger)
  const camera = useThree((s) => s.camera)
  useSectionFrame(section, (_p, t, dt) => {
    const V = viewHalf(camera, 6.6)
    const s = fitBox(rig, Math.min(2.0, V.h * 1.0), Math.min(V.w * 0.48, 1.7))
    if (born.current < 0) {
      born.current = t
      const pr = getProfile(id)
      rig.setExpression(pr.personality.expression, 3)
      setTimeout(() => rig.play(pr.personality.signatureAction), 350)
    }
    const k = Math.min(1, (t - born.current) / 0.55)
    const pop = k < 1 ? Math.sin(k * Math.PI * 0.5) * (1 + 0.18 * Math.sin(k * Math.PI)) : 1
    rig.root.scale.setScalar(s * Math.max(0.01, pop))
    rig.root.position.set(0, 0, 0)
    rig.root.rotation.y = Math.sin(t * 0.5) * 0.25
    rig.state.lookAt = camera.position
    rig.state.lookWeight = 0.6
    if (shared.trigger !== seen.current) {
      seen.current = shared.trigger
      if (shared.expression) rig.setExpression(shared.expression, 2.5)
      if (shared.action) rig.play(shared.action)
    }
    rig.update(t, dt)
  })
  return <primitive object={rig.root} />
}

export function SpotlightScene({ section, id, shared }: { section: string; id: CharacterId; shared: SpotShared }) {
  const pr = getProfile(id)
  const ring = useRef<THREE.Group>(null)
  const size = useThree((s) => s.size)
  const portrait = size.width < size.height
  useSectionFrame(section, (_p, t) => { if (ring.current) ring.current.rotation.y = t * 0.3 })
  return (
    <>
      <StageCamera pos={[0, 1.5, 6.6]} target={[0, 1.0, 0]} fov={34} />
      <StudioLights rim={pr.colors.accent} />
      <spotLight position={[0, 6, 2]} angle={0.45} penumbra={0.8} intensity={30} color="#fff6e0" />
      <group position-y={portrait ? 0.75 : -0.02} scale={portrait ? 0.95 : 1}>
        <mesh material={clay('#ffffff', { roughness: 0.4 })} position-y={-0.16} scale={[1.6, 0.8, 1.6]} geometry={propGeo.disc()} />
        <mesh material={clay(pr.colors.main, { roughness: 0.35, clearcoat: 0.6 })} position-y={-0.06} scale={[1.45, 0.4, 1.45]} geometry={propGeo.disc()} />
        <group ref={ring}>
          {Array.from({ length: 10 }, (_, i) => {
            const a = (i / 10) * Math.PI * 2
            return <mesh key={i} position={[Math.cos(a) * 1.55, 0.02, Math.sin(a) * 1.55]} scale={0.09} geometry={propGeo.blob()} material={clay(i % 2 ? '#ffe27a' : '#ffffff', { emissive: i % 2 ? '#ffb000' : '#ffffff', emissiveIntensity: 0.5 })} />
          })}
        </group>
        <Featured key={id} id={id} section={section} shared={shared} />
      </group>
    </>
  )
}

// ───────────────────────────── lineup (Ask) ─────────────────────────────

export interface LineupShared { hover: CharacterId | null; lastHover: CharacterId | null }

export function LineupScene({ section, ids, shared }: { section: string; ids: CharacterId[]; shared: LineupShared }) {
  const rigs = useRigs(ids)
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const portrait = size.width < size.height
  useSectionFrame(section, (p, t, dt) => {
    const n = rigs.length
    const V = viewHalf(camera, 7.5)
    const span = V.w * 2 * 0.8
    const cell = span / n
    const enter = smooth(range(p, -0.1, 0.25))
    if (shared.hover !== shared.lastHover) {
      shared.lastHover = shared.hover
      const r = rigs.find((x) => x.id === shared.hover)
      if (r) { r.play('jump'); r.setExpression('excited', 1.5) }
    }
    rigs.forEach((r, i) => {
      const x = -span / 2 + cell * (i + 0.5)
      const k = smooth(range(enter, i * 0.08, 0.6 + i * 0.08))
      r.root.position.set(x, (portrait ? 0.55 : 0) + (1 - k) * -2.5, -Math.abs(x) * 0.15)
      r.root.scale.setScalar(fitBox(r, portrait ? 0.95 : 1.3, cell * 0.92))
      r.root.rotation.y = -x * 0.08 + Math.sin(t * 0.7 + i) * 0.1
      r.state.lookAt = camera.position
      r.state.lookWeight = 0.5
      r.state.energy = r.id === shared.hover ? 2 : 1
      r.update(t, dt)
    })
  })
  return (
    <>
      <StageCamera pos={[0, 1.0, 7.5]} target={[0, 0.25, 0]} fov={30} />
      <StudioLights />
      {rigs.map((r, i) => <primitive key={i} object={r.root} />)}
    </>
  )
}

// ───────────────────────────── garden finale ─────────────────────────────

function Flower({ p, c, s = 1 }: { p: [number, number, number]; c: string; s?: number }) {
  return (
    <group position={p} scale={s}>
      <mesh position-y={0.2} material={clay('#4fae3f')}><cylinderGeometry args={[0.025, 0.03, 0.4, 6]} /></mesh>
      {Array.from({ length: 6 }, (_, i) => (
        <mesh key={i} position={[Math.cos(i * 1.047) * 0.09, 0.42, Math.sin(i * 1.047) * 0.09]} scale={[0.09, 0.04, 0.09]} geometry={propGeo.blob()} material={clay(c)} />
      ))}
      <mesh position-y={0.43} scale={0.07} geometry={propGeo.blob()} material={clay('#ffd23a')} />
    </group>
  )
}

const DANCE: Action[] = ['dance', 'cheer', 'jump', 'spin', 'bounce', 'wave']

export function GardenScene({ section, ids }: { section: string; ids: CharacterId[] }) {
  const rigs = useRigs(ids)
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const portrait = size.width < size.height
  const next = useRef(ids.map((_, i) => 1 + i * 0.35))
  const look = useMemo(() => new THREE.Vector3(), [])
  const flowers = useMemo(() => Array.from({ length: 34 }, (_, i) => {
    const a = rand(i) * Math.PI * 2, r = 1.2 + rand(i + 40) * 3.4
    return { p: [Math.cos(a) * r, 0, Math.sin(a) * r - 0.6] as [number, number, number], c: ['#ff7aa2', '#ffffff', '#b98cff', '#ff9a3c', '#6fc3ff'][i % 5], s: 0.7 + rand(i + 9) * 0.6 }
  }), [])
  useSectionFrame(section, (p, t, dt) => {
    const n = rigs.length
    // characters walk in from both sides and settle in two curved rows
    const arrive = smooth(range(p, 0.0, 0.45))
    const zoom = smooth(range(p, 0.35, 0.8))
    camera.position.set(0, THREE.MathUtils.lerp(2.2, 3.4, zoom), THREE.MathUtils.lerp(8.5, portrait ? 15 : 11.5, zoom))
    camera.lookAt(0, THREE.MathUtils.lerp(0.9, 2.4, zoom), 0)
    look.copy(camera.position)
    rigs.forEach((r, i) => {
      const row = i % 2, j = Math.floor(i / 2), per = Math.ceil(n / 2)
      const u = per === 1 ? 0.5 : j / (per - 1)
      const ang = THREE.MathUtils.lerp(-1, 1, u) * (row ? 0.95 : 1.1)
      const rad = row ? 3.0 : 2.2
      const hx = Math.sin(ang) * rad * (portrait ? 0.7 : 1), hz = -Math.cos(ang) * rad * 0.6 + (row ? -0.6 : 0.8)
      const side = i % 2 ? 1 : -1
      const k = smooth(range(arrive, (i / n) * 0.55, (i / n) * 0.55 + 0.45))
      const sx = side * 9
      r.root.position.set(THREE.MathUtils.lerp(sx, hx, k), k < 1 ? Math.abs(Math.sin(k * Math.PI * 6)) * 0.25 : 0, THREE.MathUtils.lerp(hz + 1, hz, k))
      r.root.rotation.y = k < 1 ? -side * 1.2 * (1 - k) : Math.sin(t * 0.6 + i) * 0.15 - hx * 0.06
      r.root.scale.setScalar(fitScale(r, 1.35))
      r.state.lookAt = look
      r.state.lookWeight = k
      if (k >= 1 && t > next.current[i]) {
        next.current[i] = t + 2.4 + rand(i + Math.floor(t)) * 3
        r.play(DANCE[(i + Math.floor(t)) % DANCE.length])
        r.setExpression(i % 3 ? 'happy' : 'excited', 2)
      }
      r.update(t, dt)
    })
  })
  return (
    <>
      <StageCamera pos={[0, 2.2, 8.5]} target={[0, 0.9, 0]} fov={36} />
      <StudioLights warm="#fff3d6" />
      <Island radius={5.2} color="#a8e07f" side="#d9a86c" position={[0, 0, -0.4]} />
      {flowers.map((f, i) => <Flower key={i} {...f} />)}
      {[[-3.6, -2.6], [3.8, -2.2], [-4.4, 0.6], [4.4, 1]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position-y={0.5} material={clay('#9a6a45')}><cylinderGeometry args={[0.12, 0.16, 1, 8]} /></mesh>
          <mesh position-y={1.35} scale={[0.9, 0.8, 0.9]} geometry={propGeo.blob()} material={clay(i % 2 ? '#5fbf4a' : '#4aa83c')} />
          <mesh position={[0.3, 1.1, 0.2]} scale={0.55} geometry={propGeo.blob()} material={clay('#6cc25a')} />
        </group>
      ))}
      {rigs.map((r, i) => <primitive key={i} object={r.root} />)}
    </>
  )
}
