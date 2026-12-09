/**
 * Interactive origin globe: a soft pastel Earth (Natural Earth land via world-atlas, drawn into a
 * canvas texture locally), veggie pins at their origin regions, and animated spread routes for the
 * selected vegetable. Drag to spin; selecting a veggie turns the globe to its origin.
 */
import { useEffect, useMemo, useRef } from 'react'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { feature } from 'topojson-client'
import type { Topology, GeometryCollection } from 'topojson-specification'
import land110 from 'world-atlas/land-110m.json'
import { StageCamera, StudioLights, useSectionFrame } from './common'
import type { VeggieProfile } from '../data/types'
import { range, smooth } from '../utils/scroll'

export const R = 2
export function ll2v(lat: number, lon: number, r = R, out = new THREE.Vector3()) {
  const phi = (90 - lat) * THREE.MathUtils.DEG2RAD
  const th = (lon + 180) * THREE.MathUtils.DEG2RAD
  return out.set(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th))
}

let landTex: THREE.CanvasTexture | null = null
function landTexture() {
  if (landTex) return landTex
  const W = 2048, H = 1024
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const g = c.getContext('2d')!
  const grad = g.createLinearGradient(0, 0, 0, H)
  grad.addColorStop(0, '#bfe6ff'); grad.addColorStop(0.5, '#8fd0f7'); grad.addColorStop(1, '#bfe6ff')
  g.fillStyle = grad; g.fillRect(0, 0, W, H)
  const topo = land110 as unknown as Topology<{ land: GeometryCollection }>
  const fc = feature(topo, topo.objects.land) as unknown as GeoJSON.FeatureCollection
  const X = (lon: number) => ((lon + 180) / 360) * W, Y = (lat: number) => ((90 - lat) / 180) * H
  g.fillStyle = '#bfe8a0'; g.strokeStyle = '#8fcf73'; g.lineWidth = 3; g.lineJoin = 'round'
  for (const f of fc.features) {
    const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates : []
    for (const poly of polys) {
      for (const ring of poly) {
        if (ring.every(([, la]) => la < -60)) continue // Antarctica handled below
        g.beginPath()
        let prev = ring[0][0]
        ring.forEach(([lo, la], i) => {
          if (i === 0 || Math.abs(lo - prev) > 180) g.moveTo(X(lo), Y(la)); else g.lineTo(X(lo), Y(la))
          prev = lo
        })
        g.closePath(); g.fill(); g.stroke()
      }
    }
  }
  g.fillStyle = '#f4fbff'; g.fillRect(0, Y(-66), W, H - Y(-66))
  // a soft dotted texture over land for a crafted, toy-globe feel
  const img = g.getImageData(0, 0, W, H)
  g.fillStyle = 'rgba(255,255,255,.35)'
  for (let y = 8; y < H; y += 16) for (let x = (y / 16) % 2 ? 8 : 0; x < W; x += 16) {
    const i = (y * W + x) * 4
    if (img.data[i + 1] > 220 && img.data[i] > 170 && img.data[i] < 200) { g.beginPath(); g.arc(x, y, 2.2, 0, 7); g.fill() }
  }
  landTex = new THREE.CanvasTexture(c)
  landTex.colorSpace = THREE.SRGBColorSpace
  landTex.anisotropy = 4
  return landTex
}

export interface GlobeShared {
  selected: number
  drag: { yaw: number; pitch: number; vy: number }
  pins: { x: number; y: number; vis: number }[]
  routes: { x: number; y: number; vis: number }[]
}

export default function GlobeScene({ section, profiles, shared }: { section: string; profiles: VeggieProfile[]; shared: GlobeShared }) {
  const globe = useRef<THREE.Group>(null)
  const arcs = useRef<THREE.Group>(null)
  const camRef = useRef<THREE.PerspectiveCamera | null>(null)
  const size = useThree((s) => s.size)
  const tex = useMemo(() => landTexture(), [])
  const tmp = useMemo(() => ({ v: new THREE.Vector3(), w: new THREE.Vector3(), q: new THREE.Quaternion(), e: new THREE.Euler(), n: new THREE.Vector3() }), [])
  const yawT = useRef(0)
  const lastSel = useRef(-1)

  // arcs for the selected veggie: origin → each spread point, lifted above the surface
  const arcGeos = useMemo(() => profiles.map((pr) => {
    const o = pr.origin
    const pts = [{ lat: o.lat, lon: o.lon }, ...o.spread]
    const out: THREE.BufferGeometry[] = []
    for (let i = 1; i < pts.length; i++) {
      const a = ll2v(pts[i - 1].lat, pts[i - 1].lon), b = ll2v(pts[i].lat, pts[i].lon)
      const mid = a.clone().add(b).multiplyScalar(0.5)
      const lift = R + 0.15 + a.distanceTo(b) * 0.35
      mid.setLength(lift)
      const curve = new THREE.QuadraticBezierCurve3(a.setLength(R + 0.02), mid, b.setLength(R + 0.02))
      out.push(new THREE.TubeGeometry(curve, 48, 0.018, 6, false))
    }
    return out
  }), [profiles])

  useEffect(() => () => arcGeos.flat().forEach((g) => g.dispose()), [arcGeos])

  useSectionFrame(section, (p, t, dt) => {
    const G = globe.current
    if (!G) return
    const sel = shared.selected
    const pr = profiles[sel]
    if (sel !== lastSel.current) {
      lastSel.current = sel
      // turn the globe so the origin faces the camera
      yawT.current = Math.PI / 2 - (pr.origin.lon + 180) * THREE.MathUtils.DEG2RAD
      shared.drag.yaw = yawT.current
    }
    const D = shared.drag
    D.yaw += D.vy * dt; D.vy *= Math.exp(-dt * 2.5)
    const intro = smooth(range(p, -0.1, 0.12))
    G.rotation.y += (D.yaw - G.rotation.y) * (1 - Math.exp(-dt * 4))
    G.rotation.x += (THREE.MathUtils.clamp(pr.origin.lat * 0.012 + D.pitch, -0.6, 0.6) - G.rotation.x) * (1 - Math.exp(-dt * 3))
    // keep the globe clear of the DOM: heading top-left, info card right (landscape) / bottom (portrait)
    const aspect = size.width / size.height
    const portrait = aspect < 1
    const base = portrait ? 0.62 : aspect < 1.4 ? 0.66 : 0.82
    G.scale.setScalar(base * (0.6 + intro * 0.4))
    G.position.x = portrait ? 0 : aspect < 1.4 ? -0.6 : -0.35
    G.position.y = (portrait ? 0.75 : -0.15) + (1 - intro) * -1

    // route draw-on animation
    arcs.current?.children.forEach((grp, i) => {
      grp.visible = i === sel
      if (i !== sel) return
      grp.children.forEach((m, j) => {
        const geo = (m as THREE.Mesh).geometry
        const total = geo.index ? geo.index.count : 0
        const k = THREE.MathUtils.clamp((t - (grp.userData.t0 ?? t)) * 1.2 - j * 0.45, 0, 1)
        geo.setDrawRange(0, Math.floor(total * k))
      })
    })
    if (arcs.current) {
      const grp = arcs.current.children[sel]
      if (grp && grp.userData.sel !== sel + 1) { grp.userData.sel = sel + 1; grp.userData.t0 = t }
      arcs.current.children.forEach((g2, i) => { if (i !== sel) g2.userData.sel = 0 })
    }

    // project pins & route labels to screen for the DOM layer
    const cam = camRef.current
    if (cam) {
      G.updateMatrixWorld()
      profiles.forEach((pr2, i) => {
        ll2v(pr2.origin.lat, pr2.origin.lon, R + 0.05, tmp.v)
        tmp.w.copy(tmp.v).applyMatrix4(G.matrixWorld)
        tmp.n.copy(tmp.w).sub(G.position).normalize()
        const facing = tmp.n.dot(tmp.v.copy(cam.position).sub(tmp.w).normalize())
        tmp.w.project(cam)
        shared.pins[i] = { x: tmp.w.x, y: tmp.w.y, vis: smooth(THREE.MathUtils.clamp(facing * 3, 0, 1)) * intro }
      })
      pr.origin.spread.forEach((s, j) => {
        ll2v(s.lat, s.lon, R + 0.05, tmp.v)
        tmp.w.copy(tmp.v).applyMatrix4(G.matrixWorld)
        tmp.n.copy(tmp.w).sub(G.position).normalize()
        const facing = tmp.n.dot(tmp.v.copy(cam.position).sub(tmp.w).normalize())
        tmp.w.project(cam)
        shared.routes[j] = { x: tmp.w.x, y: tmp.w.y, vis: smooth(THREE.MathUtils.clamp(facing * 3, 0, 1)) * intro }
      })
      shared.routes.length = pr.origin.spread.length
    }
  })

  return (
    <>
      <StageCamera pos={[0, 0.2, 7]} fov={34} target={[0, 0, 0]} cameraRef={camRef} />
      <StudioLights key={1} />
      <group ref={globe}>
        <mesh>
          <sphereGeometry args={[R, 96, 64]} />
          <meshPhysicalMaterial map={tex} roughness={0.55} clearcoat={0.4} clearcoatRoughness={0.4} sheen={0.4} sheenColor="#ffffff" />
        </mesh>
        {/* atmosphere glow */}
        <mesh scale={1.06}>
          <sphereGeometry args={[R, 48, 32]} />
          <meshBasicMaterial color="#cfeeff" transparent opacity={0.22} side={THREE.BackSide} />
        </mesh>
        <group ref={arcs}>
          {arcGeos.map((geos, i) => (
            <group key={i} visible={false}>
              {geos.map((g, j) => <mesh key={j} geometry={g}><meshBasicMaterial color={profiles[i].colors.main} toneMapped={false} /></mesh>)}
            </group>
          ))}
        </group>
      </group>
    </>
  )
}
