/**
 * One vegetable's chapter, scrubbed by scroll:
 *  entrance → meet → history diorama → "what's inside" x-ray + nutrient particles → raw vs cooked
 *  (two characters, steam) → fun fact → exit. Camera, character and props all follow the beat.
 */
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useThree } from '@react-three/fiber'
import type { VeggieId } from '../vegetables/types'
import type { VeggieProfile } from '../data/types'
import { useRigs, setXray } from '../utils/rigPool'
import { ENTER, EXIT, ENTER_SFX } from '../animations/CharacterAnimations'
import { StageCamera, StudioLights, propGeo, useSectionFrame } from './common'
import Diorama, { ERAS, type DioramaHandle, type Era } from './Diorama'
import { range, smooth } from '../utils/scroll'
import { sfx } from '../hooks/useSound'
import { openChat } from '../utils/appState'
import { BEATS, type ChapterShared } from '../sections/chapterBeats'
import { chatBus } from '../chat/chatBus'

const PARTICLES = 54
const lerp = THREE.MathUtils.lerp

export default function ChapterScene({ veggie, profile, shared, section }: { veggie: VeggieId; profile: VeggieProfile; shared: ChapterShared; section: string }) {
  const [rig, cooked] = useRigs([veggie, veggie])
  const anim = useRef<THREE.Group>(null)
  const anim2 = useRef<THREE.Group>(null)
  const dio = useRef<DioramaHandle>(null)
  const dioGroup = useRef<THREE.Group>(null)
  const parts = useRef<THREE.InstancedMesh>(null)
  const steam = useRef<THREE.InstancedMesh>(null)
  const shells = useRef<THREE.Group>(null)
  const camRef = useRef<THREE.PerspectiveCamera | null>(null)
  const size = useThree((s) => s.size)
  const wide = size.width / size.height > 1.05
  // square-ish desktop window: the CSS already uses the side-panel layout (aspect > 1) but the 3D uses the stacked one
  const sq = !wide && size.width / size.height > 1
  const state = useRef({ entered: false, beat: '', lastCook: -1, spin0: 0, xr: 0, lastMethod: '' })
  const tmp = useMemo(() => ({ m: new THREE.Matrix4(), q: new THREE.Quaternion(), v: new THREE.Vector3(), s: new THREE.Vector3(), c: new THREE.Color(), look: new THREE.Vector3(), cam: new THREE.Vector3(), tgt: new THREE.Vector3() }), [])

  // nutrient particles: colour per nutrient, orbit radius/phase per particle
  const pdata = useMemo(() => Array.from({ length: PARTICLES }, (_, i) => {
    const n = profile.nutrients[i % profile.nutrients.length]
    return { n: i % profile.nutrients.length, color: new THREE.Color(n.color), r: 0.35 + ((i * 37) % 11) / 11 * 0.55, ph: i * 2.399, sp: 0.5 + ((i * 13) % 7) / 7 * 0.8, y: ((i * 29) % 17) / 17 }
  }), [profile])

  // map history steps to diorama eras along the history beat
  const steps = profile.history
  const era = (i: number): Era => (ERAS.includes(steps[i]?.scene as Era) ? (steps[i].scene as Era) : 'wild')

  const ch = rig.height
  // character is scaled so every veggie frames about the same
  const fit = 1.75 / Math.max(1.2, ch)

  useSectionFrame(section, (p, t, dt) => {
    const S = state.current
    const B = BEATS
    const g = anim.current!, g2 = anim2.current!
    // ── entrance / exit (unique per veggie) ──
    const kIn = range(p, B.enter[0], B.enter[1])
    const kOut = range(p, B.exit[0], B.exit[1])
    if (kOut > 0) EXIT[veggie](kOut, g, t)
    else ENTER[veggie](kIn, g, t)
    if (kIn >= 1 && !S.entered) { S.entered = true; rig.play(profile.personality.signatureAction); sfx(ENTER_SFX[veggie]) }
    if (kIn < 0.6) S.entered = false
    // onion appears through layered skins that peel away
    if (shells.current) {
      shells.current.visible = veggie === 'onion' && kIn < 1 && kIn > 0
      shells.current.children.forEach((sh, i) => {
        const k = range(kIn, 0.15 + i * 0.18, 0.55 + i * 0.18)
        sh.scale.setScalar(1.1 + i * 0.12 + k * 1.4)
        ;((sh as THREE.Mesh).material as THREE.MeshPhysicalMaterial).opacity = (1 - k) * 0.55
        sh.rotation.y = k * (i % 2 ? 1.5 : -1.5)
      })
    }

    // ── beat weights ──
    const wMeet = range(p, B.meet[0] - 0.02, B.meet[0] + 0.02) * (1 - range(p, B.history[0] - 0.02, B.history[0] + 0.03))
    const wHist = range(p, B.history[0] - 0.02, B.history[0] + 0.04) * (1 - range(p, B.inside[0] - 0.03, B.inside[0] + 0.02))
    const wIn = range(p, B.inside[0] - 0.02, B.inside[0] + 0.04) * (1 - range(p, B.cook[0] - 0.03, B.cook[0] + 0.02))
    const wCook = range(p, B.cook[0] - 0.02, B.cook[0] + 0.04) * (1 - range(p, B.fact[0] - 0.03, B.fact[0] + 0.02))
    const wFact = range(p, B.fact[0] - 0.02, B.fact[0] + 0.03)
    const beat = wCook > 0.5 ? 'cook' : wIn > 0.5 ? 'inside' : wHist > 0.5 ? 'history' : wFact > 0.5 ? 'fact' : 'meet'
    if (beat !== S.beat) {
      S.beat = beat
      if (beat === 'inside') { rig.play('surprise'); sfx('sparkle') }
      if (beat === 'history') { rig.play('think'); sfx('whoosh') }
      if (beat === 'fact') { rig.play('cheer') }
    }

    // ── character placement per beat ──
    const sx = wide ? 1 : 0
    const px = wMeet * -1.5 * sx + wHist * -0.2 * sx + wIn * -1.35 * sx + wCook * -1.7 * sx + wFact * 1.6 * sx
    const py = wide ? 0 : wMeet * 0.4 + wIn * 0.5 + wCook * 0.9 + wFact * 0.6 + wHist * 0.3
    const pz = wHist * 0 + wIn * 0.6 + wCook * -0.3
    const sc = fit * (1 + wIn * (wide ? 0.28 : sq ? 0 : 0.28) - wHist * 0.25 - wCook * (wide ? 0.15 : 0.3))
    const base = rig.root.parent!.parent as THREE.Group // the "place" group
    base.position.set(px + (wide ? 0 : wCook * -0.85), py, pz)
    base.scale.setScalar(sc)
    // inside: one full turn to show off, then face the camera
    const ins = range(p, B.inside[0], B.inside[0] + 0.07)
    base.rotation.y = smooth(ins) * Math.PI * 2 * (wIn > 0.1 ? 1 : 0) + (wide ? wMeet * 0.25 + wCook * 0.15 : 0)

    // ── x-ray cutaway ──
    const xr = wIn * smooth(range(p, B.inside[0] + 0.02, B.inside[0] + 0.07))
    if (Math.abs(xr - S.xr) > 0.01) { setXray(rig, xr); S.xr = xr }

    // ── nutrient particles ──
    const P = parts.current
    if (P) {
      P.visible = xr > 0.02
      const focus = shared.focusGroup
      for (let i = 0; i < PARTICLES; i++) {
        const d = pdata[i]
        const n = profile.nutrients[d.n]
        const on = !focus || n.group === focus
        const emerge = smooth(range(p, B.inside[0] + 0.03 + (i % 9) * 0.004, B.inside[0] + 0.09))
        const a = d.ph + t * d.sp
        const rr = d.r * (0.4 + emerge * 0.9) * (on ? 1 : 0.6)
        tmp.v.set(Math.cos(a) * rr, 0.25 + d.y * 1.1 + Math.sin(t * 1.4 + d.ph) * 0.06, Math.sin(a) * rr)
        const s = (on ? 0.06 : 0.03) * emerge * (1 + 0.25 * Math.sin(t * 4 + i))
        tmp.m.compose(tmp.v, tmp.q.identity(), tmp.s.set(s, s, s))
        P.setMatrixAt(i, tmp.m)
        tmp.c.copy(d.color).multiplyScalar(on ? 1.6 : 0.5)
        P.setColorAt(i, tmp.c)
      }
      P.instanceMatrix.needsUpdate = true
      if (P.instanceColor) P.instanceColor.needsUpdate = true
      // project a few anchor points for the DOM labels
      const cam = camRef.current
      if (cam) {
        profile.nutrients.forEach((_, j) => {
          const a = j / profile.nutrients.length * Math.PI * 2 + 0.6
          tmp.v.set(Math.cos(a) * 0.95, 0.45 + (j % 3) * 0.38, Math.sin(a) * 0.5 + 0.3)
          P.parent!.localToWorld(tmp.v)
          tmp.v.project(cam)
          shared.labels[j] = { x: tmp.v.x, y: tmp.v.y, vis: xr * (tmp.v.z < 1 ? 1 : 0) }
        })
      }
    }

    // ── raw vs cooked: second character + steam ──
    const showCook = wCook > 0.02
    g2.parent!.visible = showCook
    if (showCook) {
      const cIn = smooth(range(p, B.cook[0] - 0.01, B.cook[0] + 0.05))
      const place2 = g2.parent!
      place2.position.set(wide ? lerp(4, 0.4, cIn) : lerp(3, 0.85, cIn), py, -0.3)
      place2.scale.setScalar(fit * (wide ? 0.85 : 0.7) * Math.max(0.0001, cIn))
      place2.rotation.y = wide ? -0.2 : -0.1
      const target = shared.cookAmount
      const cur = S.lastCook < 0 ? target : lerp(S.lastCook, target, 1 - Math.exp(-dt * 3))
      if (Math.abs(cur - S.lastCook) > 0.003) { cooked.setCooked(cur); S.lastCook = cur }
      if (shared.method !== S.lastMethod) {
        if (S.lastMethod) { cooked.play(shared.method === 'raw' ? 'shy' : 'surprise'); sfx(shared.method === 'boiled' || shared.method === 'steamed' ? 'sizzle' : 'sizzle') }
        S.lastMethod = shared.method
      }
      cooked.update(t, dt)
      const st = steam.current
      if (st) {
        const heat = Math.min(1, target * 1.2) * cIn
        for (let i = 0; i < 18; i++) {
          const life = (t * 0.45 + i / 18) % 1
          tmp.v.set(Math.sin(i * 7.1 + t * 0.6) * 0.35 * (0.5 + life), 1.4 + life * 1.6, Math.cos(i * 3.3) * 0.25)
          const s = Math.sin(life * Math.PI) * 0.22 * heat * (0.7 + (i % 3) * 0.2)
          tmp.m.compose(tmp.v, tmp.q.identity(), tmp.s.set(s, s, s))
          st.setMatrixAt(i, tmp.m)
        }
        st.instanceMatrix.needsUpdate = true
        st.visible = heat > 0.02
      }
    }

    // ── history diorama ──
    if (dioGroup.current) {
      const hk = range(p, B.history[0], B.history[1])
      const vis = wHist
      dioGroup.current.visible = vis > 0.01
      dioGroup.current.scale.setScalar(Math.max(0.0001, smooth(vis)) * (wide ? 1 : 0.8))
      dioGroup.current.position.set(wide ? 0.9 : 0, wide ? 0 : -0.3, -0.6)
      dioGroup.current.rotation.y = -0.35 + hk * 0.7
      const n = Math.max(1, steps.length)
      const idx = Math.min(n - 1, Math.floor(hk * n))
      shared.historyIndex = idx
      const w: Partial<Record<Era, number>> = {}
      for (let i = 0; i < n; i++) {
        const c = (i + 0.5) / n
        const k = 1 - Math.min(1, Math.abs(hk - c) * n * 1.15)
        const e = era(i)
        w[e] = Math.max(w[e] ?? 0, smooth(Math.max(0, Math.min(1, k * 1.6))))
      }
      dio.current?.set(w, t)
    }

    // ── camera ──
    const cam = camRef.current
    if (cam) {
      tmp.cam.set(
        wHist * (wide ? 0.4 : 0) + wFact * (wide ? -0.6 : 0) + wIn * (sq ? 0.9 : 0),
        1.35 + wHist * 2.2 + wIn * -0.1 + (wide ? 0 : 0.8),
        7.4 + wHist * 2.2 - wIn * (sq ? 0.2 : 1.2) + wCook * 0.8 + (wide ? 0 : 3.2) - kIn * 0 + (1 - kIn) * 0.6,
      )
      tmp.tgt.set(wHist * (wide ? 0.4 : 0) + wIn * (sq ? 0.9 : 0), 0.95 + wHist * -0.2 + (wide ? 0 : wCook * 0.7 + 0.4), 0)
      cam.position.lerp(tmp.cam, 1 - Math.exp(-dt * 4))
      tmp.look.lerp(tmp.tgt, 1 - Math.exp(-dt * 4))
      cam.lookAt(tmp.look)
    }

    // ── life ──
    rig.state.lookAt = cam ? cam.position : null
    rig.state.lookWeight = wIn > 0.5 ? 0.3 : 1
    cooked.state.lookAt = cam ? cam.position : null
    rig.update(t, dt)
  })

  // chat reactions: the character reacts while its chat is open
  useEffect(() => chatBus.on((e) => {
    if (e.veggie !== veggie) return
    if (e.type === 'open') rig.play('wave')
    if (e.type === 'thinking') rig.play('think')
    if (e.type === 'talking') { rig.state.talking = true; setTimeout(() => { rig.state.talking = false }, (e.duration ?? 2) * 1000) }
    if (e.type === 'reaction' && e.action) rig.play(e.action)
    if (e.type === 'close') rig.state.talking = false
  }), [rig, veggie])

  return (
    <>
      <StageCamera pos={[0, 1.4, 8]} fov={34} cameraRef={camRef} />
      <StudioLights />
      <group>
        {/* place → anim → rig */}
        <group onClick={(e) => { e.stopPropagation(); sfx('squeak'); rig.play('jump'); openChat(veggie) }}
          onPointerOver={() => { document.body.style.cursor = 'pointer' }} onPointerOut={() => { document.body.style.cursor = '' }}>
          <group ref={anim}><primitive object={rig.root} /></group>
        </group>
        <group visible={false}>
          <group ref={anim2}><primitive object={cooked.root} /></group>
          <instancedMesh ref={steam} args={[propGeo.blob(), undefined, 18]} frustumCulled={false}>
            <meshStandardMaterial color="#ffffff" transparent opacity={0.55} roughness={1} />
          </instancedMesh>
        </group>
        <group ref={shells} visible={false} position-y={0.9}>
          {[0, 1, 2].map((i) => (
            <mesh key={i}>
              <sphereGeometry args={[0.8, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.85]} />
              <meshPhysicalMaterial color={['#e8b46a', '#d99a52', '#f1d29a'][i]} transparent opacity={0.5} side={THREE.DoubleSide} roughness={0.4} clearcoat={0.5} depthWrite={false} />
            </mesh>
          ))}
        </group>
        <group position-y={0.15}>
          <instancedMesh ref={parts} args={[propGeo.pea(), undefined, PARTICLES]} frustumCulled={false} visible={false}>
            <meshBasicMaterial toneMapped={false} />
          </instancedMesh>
        </group>
      </group>
      <group ref={dioGroup} visible={false}><Diorama ref={dio} /></group>
    </>
  )
}
