/**
 * Shared 3D pieces used by every section stage: studio lights, a cached environment map,
 * per-section frame loop (runs only while its section is on screen), rig mounting, soft-clay props.
 */
import { useFrame, useThree, type ThreeElements } from '@react-three/fiber'
import { PerspectiveCamera } from '@react-three/drei'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { getSection, type SectionState } from '../utils/scroll'
import type { VeggieRig } from '../vegetables/types'
import { skin, shapedSphere, lathe, smoothProfile, leafGeometry } from '../vegetables/kit'

let envTex: THREE.Texture | null = null
/** soft studio environment generated locally (works offline — no HDR download) */
export function StudioEnv({ intensity = 0.8 }: { intensity?: number }) {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  useLayoutEffect(() => {
    if (!envTex) {
      const pm = new THREE.PMREMGenerator(gl)
      envTex = pm.fromScene(new RoomEnvironment(), 0.04).texture
      pm.dispose()
    }
    scene.environment = envTex
    scene.environmentIntensity = intensity
  }, [gl, scene, intensity])
  return null
}

/** key / fill / rim — the Glossy-Toy + Soft-Clay light card from STYLE.md */
export function StudioLights({ warm = '#fff1dc', rim = '#bfe3ff', keyLight = 2.4, shadows = false }: { warm?: string; rim?: string; keyLight?: number; shadows?: boolean }) {
  return (
    <>
      <hemisphereLight args={['#fffaf0', '#f5d7b5', 0.55]} />
      <directionalLight position={[3.5, 5, 4]} intensity={keyLight} color={warm} castShadow={shadows} shadow-mapSize={[1024, 1024]} shadow-bias={-0.0005} />
      <directionalLight position={[-4, 2.5, 2]} intensity={0.7} color="#ffe2c4" />
      <directionalLight position={[0, 3, -5]} intensity={1.6} color={rim} />
      <StudioEnv />
    </>
  )
}

/**
 * Runs cb every frame while the section is visible, with its scroll progress.
 * (Views keep their useFrame subscriptions alive off-screen, so this gate saves a lot of work.)
 */
export function useSectionFrame(id: string, cb: (p: number, t: number, dt: number, s: SectionState) => void, always = false) {
  const ref = useRef(cb)
  ref.current = cb
  useFrame((st, dt) => {
    const s = getSection(id)
    if (!s || (!s.visible && !always)) return
    ref.current(s.p, st.clock.elapsedTime, Math.min(dt, 1 / 20), s)
  })
}

/** mounts a rig and updates it every frame while its section is visible */
export function Rig({ rig, section, ...props }: { rig: VeggieRig; section: string } & ThreeElements['group']) {
  useSectionFrame(section, (_p, t, dt) => rig.update(t, dt))
  return <group {...props}><primitive object={rig.root} /></group>
}

/** camera for a stage; fov tuned for portrait screens */
export function StageCamera({ pos = [0, 1.3, 6] as [number, number, number], fov = 35, target = [0, 1, 0] as [number, number, number], cameraRef }: { pos?: [number, number, number]; fov?: number; target?: [number, number, number]; cameraRef?: React.MutableRefObject<THREE.PerspectiveCamera | null> }) {
  const cam = useRef<THREE.PerspectiveCamera>(null)
  const size = useThree((s) => s.size)
  const portrait = size.width < size.height
  useEffect(() => { if (cameraRef) cameraRef.current = cam.current })
  useLayoutEffect(() => { cam.current?.lookAt(...target) })
  return <PerspectiveCamera ref={cam} makeDefault position={pos} fov={portrait ? fov * 1.45 : fov} near={0.1} far={200} />
}

// ───────────── soft-clay props (shared geometry, cached) ─────────────

const geoCache = new Map<string, THREE.BufferGeometry>()
const cached = (k: string, f: () => THREE.BufferGeometry) => { let g = geoCache.get(k); if (!g) { g = f(); geoCache.set(k, g) } return g }

export const propGeo = {
  tomato: () => cached('tomato', () => shapedSphere(0.5, 32, 24, (d, o) => { const a = Math.atan2(d.x, d.z); const l = Math.pow(Math.abs(Math.cos(a * 2.5)), 0.6) * 0.06 * (1 - Math.abs(d.y)); o.multiplyScalar(1 + l); o.y *= 0.85 })),
  pea: () => cached('pea', () => new THREE.SphereGeometry(0.5, 20, 16)),
  carrot: () => cached('carrot', () => lathe(smoothProfile([[0.001, -1], [0.12, -0.6], [0.22, 0], [0.26, 0.35], [0.22, 0.5], [0.001, 0.52]], 20), 16)),
  leaf: () => cached('leaf', () => leafGeometry(1, 0.5, { curl: 0.6, fold: 0.4, segL: 10, segW: 5 })),
  blob: () => cached('blob', () => new THREE.IcosahedronGeometry(0.5, 3)),
  disc: () => cached('disc', () => new THREE.CylinderGeometry(1, 1, 0.2, 64, 1)),
}

const matCache = new Map<string, THREE.Material>()
export function clay(color: string, opts: Parameters<typeof skin>[1] = {}) {
  const k = color + JSON.stringify(opts)
  let m = matCache.get(k)
  if (!m) { m = skin(color, { roughness: 0.55, detail: 0.05, rim: 0.25, ...opts }); matCache.set(k, m) }
  return m
}

/** a soft clay island platform with a rounded rim */
export function Island({ color = '#bfe8a8', side = '#e8c79a', radius = 2.6, ...props }: { color?: string; side?: string; radius?: number } & ThreeElements['group']) {
  const top = useMemo(() => skin(color, { roughness: 0.7, detail: 0.05, rim: 0.2 }), [color]) // own material (tinted per scene)
  const sid = useMemo(() => clay(side, { roughness: 0.75 }), [side])
  return (
    <group {...props}>
      <mesh geometry={propGeo.disc()} material={sid} scale={[radius, 2.2, radius]} position-y={-0.23} receiveShadow />
      <mesh material={top} position-y={-0.01} receiveShadow>
        <cylinderGeometry args={[radius * 1.01, radius * 1.01, 0.06, 64]} />
      </mesh>
    </group>
  )
}
