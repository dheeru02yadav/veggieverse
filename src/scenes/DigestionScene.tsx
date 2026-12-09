/**
 * From Plate to Body: Mo eats a broccoli floret, the camera dives into the tummy, then follows the
 * food through a friendly, simplified digestive tract. Nutrient particles travel with it; in the
 * small intestine some are absorbed into blood vessels; fiber reaches the large intestine where
 * cute gut bacteria munch on it.
 */
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { buildKid } from './kid'
import { StageCamera, StudioLights, clay, propGeo, useSectionFrame } from './common'
import { range, smooth } from '../utils/scroll'
import { sfx } from '../hooks/useSound'
import { settings } from '../hooks/useQualitySettings'
import { rand } from '../vegetables/noise'

export const DIG = { eat: [0, 0.14], dive: [0.14, 0.24], inside: [0.24, 0.97] }
/** where each step sits along the tract (0..1 of the path) */
export const STEP_U = [0.03, 0.2, 0.45, 0.75, 0.94]

const V = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z)
const TRACT = [
  V(0, 6.6), V(0, 5.6), V(0.05, 4.4), V(0.4, 3.5), V(1.25, 3.05), V(1.05, 2.3), V(0.2, 2.15), // mouth → stomach
  V(-0.85, 1.4), V(0.85, 1.1), V(-0.85, 0.6), V(0.85, 0.2), V(-0.85, -0.25), V(0.85, -0.7), V(0.2, -1.2), // small intestine
  V(1.6, -1.5), V(1.75, 0.2), V(1.4, 1.55), V(0, 1.75, -0.3), V(-1.4, 1.55), V(-1.75, 0.2), V(-1.65, -1.6), V(-0.9, -2.5), // large intestine
]
const VESSELS = [
  [V(-0.85, 1.4), V(-1.2, 2.4, 0.6), V(-2.6, 3.4, 0.4), V(-3.6, 5, 0)],
  [V(0.85, 0.2), V(1.3, 1.2, 0.7), V(2.8, 2.6, 0.5), V(3.8, 4.4, 0)],
  [V(-0.85, -0.25), V(-1.3, 0.6, 0.8), V(-3, 0.2, 0.4), V(-4, -1.2, 0)],
]

let kidRig: ReturnType<typeof buildKid> | null = null

export default function DigestionScene({ section }: { section: string }) {
  const kid = useMemo(() => (kidRig ??= buildKid(settings.get().quality)), [])
  const floret = useRef<THREE.Group>(null)
  const kidGroup = useRef<THREE.Group>(null)
  const inside = useRef<THREE.Group>(null)
  const parts = useRef<THREE.InstancedMesh>(null)
  const abs = useRef<THREE.InstancedMesh>(null)
  const bugs = useRef<THREE.Group>(null)
  const camRef = useRef<THREE.PerspectiveCamera | null>(null)
  const st = useRef({ ate: false, step: -1 })
  const curve = useMemo(() => new THREE.CatmullRomCurve3(TRACT, false, 'centripetal'), [])
  const tube = useMemo(() => new THREE.TubeGeometry(curve, 400, 0.2, 14, false), [curve])
  const vessels = useMemo(() => VESSELS.map((p) => new THREE.CatmullRomCurve3(p)), [])
  const tmp = useMemo(() => ({ m: new THREE.Matrix4(), q: new THREE.Quaternion(), v: new THREE.Vector3(), s: new THREE.Vector3(), c: new THREE.Color(), cam: new THREE.Vector3(), tgt: new THREE.Vector3(), look: new THREE.Vector3(0, 1, 0) }), [])
  const pcols = useMemo(() => ['#ff8a1f', '#ffd23f', '#3fae49', '#7b4fd6', '#ef3b2d', '#38b6ff'].map((c) => new THREE.Color(c)), [])

  useSectionFrame(section, (p, t, dt) => {
    const S = st.current
    // ── eating ──
    const eat = range(p, DIG.eat[0], DIG.eat[1])
    if (eat > 0.25 && !S.ate) { S.ate = true; kid.play('eat'); sfx('munch') }
    if (eat < 0.1) S.ate = false
    if (floret.current) {
      const toMouth = smooth(range(eat, 0.15, 0.45))
      floret.current.position.set(0.55 - toMouth * 0.5, 0.9 + toMouth * 0.45, 0.6 + toMouth * 0.1)
      floret.current.scale.setScalar(Math.max(0.0001, 1 - smooth(range(eat, 0.45, 0.6))))
      floret.current.rotation.z = Math.sin(t * 2) * 0.1
    }
    kid.state.lookAt = camRef.current?.position ?? null
    kid.update(t, dt)
    const dive = smooth(range(p, DIG.dive[0], DIG.dive[1]))
    if (kidGroup.current) kidGroup.current.visible = dive < 0.98
    if (inside.current) inside.current.visible = dive > 0.6

    // ── the journey through the tract ──
    const u = range(p, DIG.inside[0], DIG.inside[1])
    const step = STEP_U.reduce((a, su, i) => (u >= su - 0.02 ? i : a), 0)
    if (dive > 0.9 && step !== S.step) { S.step = step; sfx(step === 3 ? 'sparkle' : 'whoosh') }
    const uu = Math.min(0.999, u * 0.98)
    const pt = curve.getPointAt(uu)

    // nutrient particles flow along the tract around the camera's spot
    const P = parts.current
    if (P && dive > 0.6) {
      for (let i = 0; i < 70; i++) {
        const off = ((i / 70) - 0.5) * 0.16
        const pu = THREE.MathUtils.clamp(uu + off + Math.sin(t * 0.6 + i) * 0.01, 0, 0.999)
        const c = curve.getPointAt(pu)
        const fiber = i % 5 === 0
        // after the small intestine only fiber keeps going
        const keep = pu < 0.62 || fiber
        const s = keep ? (fiber ? 0.09 : 0.06) : 0.0001
        tmp.v.set(c.x + Math.sin(i * 3.1 + t * 2) * 0.09, c.y + Math.cos(i * 1.7 + t * 2.3) * 0.09, c.z + Math.sin(i * 2.3 + t) * 0.09)
        tmp.m.compose(tmp.v, tmp.q.identity(), tmp.s.set(s, fiber ? s * 1.6 : s, s))
        P.setMatrixAt(i, tmp.m)
        P.setColorAt(i, fiber ? pcols[2] : pcols[i % pcols.length])
      }
      P.instanceMatrix.needsUpdate = true
      if (P.instanceColor) P.instanceColor.needsUpdate = true
    }
    // absorption into the blood vessels during the small-intestine stretch
    const A = abs.current
    if (A) {
      const on = smooth(range(u, 0.36, 0.48)) * (1 - smooth(range(u, 0.9, 1)))
      for (let i = 0; i < 45; i++) {
        const vc = vessels[i % 3]
        const life = (t * 0.25 + i / 45) % 1
        const c = vc.getPointAt(life)
        const s = 0.07 * on * Math.sin(life * Math.PI)
        tmp.m.compose(c, tmp.q.identity(), tmp.s.set(s, s, s))
        A.setMatrixAt(i, tmp.m)
        A.setColorAt(i, pcols[i % pcols.length])
      }
      A.instanceMatrix.needsUpdate = true
      if (A.instanceColor) A.instanceColor.needsUpdate = true
    }
    // gut bacteria wiggle
    bugs.current?.children.forEach((b, i) => {
      b.position.y = b.userData.y + Math.sin(t * 2 + i) * 0.05
      b.rotation.z = Math.sin(t * 3 + i) * 0.3
      const s = 1 + Math.sin(t * 6 + i) * 0.08
      b.scale.set(s, 1 / s, 1)
    })

    // ── camera ──
    const cam = camRef.current
    if (cam) {
      if (dive < 0.6) {
        tmp.cam.set(0, 1.2 + dive * -0.2, 4.6 - dive * 4.0)
        tmp.tgt.set(0, 1.0 - dive * 0.2, 0)
      } else {
        tmp.cam.set(pt.x * 0.6 + 0.4, pt.y + 0.5, 4.2 + (step === 4 ? 4 : 0))
        tmp.tgt.copy(pt)
        if (step === 4) tmp.tgt.set(0, 2, 0)
      }
      const k = 1 - Math.exp(-dt * (dive > 0.55 && dive < 0.7 ? 30 : 3.5))
      cam.position.lerp(tmp.cam, k)
      tmp.look.lerp(tmp.tgt, k)
      cam.lookAt(tmp.look)
    }
  })

  const tractMat = useMemo(() => clay('#ff9fb1', { roughness: 0.35, clearcoat: 0.6, rim: 0.5, sheen: 0.6, sheenColor: '#ffe0e6' }), [])
  const vesselMat = useMemo(() => clay('#ff5a6e', { roughness: 0.4, rim: 0.3 }), [])
  return (
    <>
      <StageCamera pos={[0, 1.2, 4.6]} fov={38} target={[0, 1, 0]} cameraRef={camRef} />
      <StudioLights warm="#fff0ea" rim="#ffd0e0" />
      <group ref={kidGroup}>
        <primitive object={kid.root} />
        <group ref={floret}>
          <mesh position-y={-0.08} material={clay('#cfe9a8')}><cylinderGeometry args={[0.04, 0.06, 0.18, 10]} /></mesh>
          {[0, 1, 2, 3, 4].map((i) => (
            <mesh key={i} position={[Math.cos(i * 1.3) * 0.07, 0.05 + (i % 2) * 0.03, Math.sin(i * 1.3) * 0.07]} material={clay('#3f9f3a')}><sphereGeometry args={[0.07, 12, 10]} /></mesh>
          ))}
        </group>
      </group>
      <group ref={inside} visible={false} position={[0, 0, 0]}>
        {/* soft body silhouette behind the organs */}
        <mesh position={[0, 1.6, -1.2]} scale={[3.3, 5.4, 1]}><circleGeometry args={[1, 64]} /><meshBasicMaterial color="#ffe3e8" /></mesh>
        <mesh geometry={tube} material={tractMat} />
        {/* stomach sac */}
        <mesh position={[0.75, 2.75, -0.05]} rotation-z={-0.5} scale={[1.05, 0.7, 0.6]} material={tractMat}><sphereGeometry args={[0.85, 32, 24]} /></mesh>
        {/* villi bumps along the small intestine */}
        {vessels.map((c, i) => <mesh key={i} material={vesselMat}><tubeGeometry args={[c, 40, 0.06, 8, false]} /></mesh>)}
        <instancedMesh ref={parts} args={[propGeo.pea(), undefined, 70]} frustumCulled={false}><meshBasicMaterial toneMapped={false} /></instancedMesh>
        <instancedMesh ref={abs} args={[propGeo.pea(), undefined, 45]} frustumCulled={false}><meshBasicMaterial toneMapped={false} /></instancedMesh>
        <group ref={bugs}>
          {Array.from({ length: 9 }, (_, i) => {
            const c = curve.getPointAt(0.66 + i * 0.035)
            const x = c.x + (rand(i) - 0.5) * 0.7, y = c.y + (rand(i + 3) - 0.5) * 0.5
            return (
              <group key={i} position={[x, y, 0.35]} userData={{ y }}>
                <mesh material={clay(['#9be7c4', '#b9a6ff', '#ffd76b'][i % 3], { clearcoat: 0.6 })}><capsuleGeometry args={[0.07, 0.1, 4, 10]} /></mesh>
                <mesh position={[-0.03, 0.03, 0.065]}><sphereGeometry args={[0.016, 8, 6]} /><meshBasicMaterial color="#222" /></mesh>
                <mesh position={[0.03, 0.03, 0.065]}><sphereGeometry args={[0.016, 8, 6]} /><meshBasicMaterial color="#222" /></mesh>
              </group>
            )
          })}
        </group>
      </group>
    </>
  )
}
