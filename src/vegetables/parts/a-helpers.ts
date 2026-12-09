/**
 * Shared helpers for the carrot / broccoli / potato / onion / spinach / cucumber builders.
 * (Geometry painting, merging, oriented placement, curved leaf blades and surface sampling.)
 */
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { noise3 } from '../noise'

export const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
export const C = (c: THREE.ColorRepresentation) => new THREE.Color(c)
export const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** writes a per-vertex colour attribute; fn gets the vertex position, index and a colour to set */
export function paint(
  geo: THREE.BufferGeometry,
  fn: (p: THREE.Vector3, i: number, c: THREE.Color, n: THREE.Vector3) => void,
) {
  const pos = geo.attributes.position as THREE.BufferAttribute
  const nor = geo.attributes.normal as THREE.BufferAttribute | undefined
  const cols = new Float32Array(pos.count * 3)
  const p = new THREE.Vector3(), c = new THREE.Color(), n = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i)
    if (nor) n.fromBufferAttribute(nor, i)
    c.setRGB(1, 1, 1)
    fn(p, i, c, n)
    cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b
  }
  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3))
  return geo
}

/** uniform vertex colour */
export const tint = (geo: THREE.BufferGeometry, color: THREE.ColorRepresentation) => {
  const k = C(color)
  return paint(geo, (_p, _i, c) => c.copy(k))
}

/** merges geometries even if some are indexed and others are not; keeps position/normal/uv/color */
export function mergeAll(geos: THREE.BufferGeometry[]) {
  const anyColor = geos.some((g) => g.attributes.color)
  const allIndexed = geos.every((g) => g.index)
  const list = geos.map((g) => {
    let x = g
    if (!allIndexed && x.index) x = x.toNonIndexed()
    if (anyColor && !x.attributes.color) tint(x, 0xffffff)
    if (!x.attributes.uv) x.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(x.attributes.position.count * 2), 2))
    for (const k of Object.keys(x.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) x.deleteAttribute(k)
    x.morphAttributes = {}
    return x
  })
  const m = mergeGeometries(list, false)
  if (!m) throw new Error('mergeAll failed')
  return m
}

/** matrix whose +y follows dir and +z leans toward normalHint */
export function basis(pos: THREE.Vector3, dir: THREE.Vector3, normalHint: THREE.Vector3, sx = 1, sy = 1, sz = 1) {
  const y = dir.clone().normalize()
  const z = normalHint.clone().sub(y.clone().multiplyScalar(normalHint.dot(y)))
  if (z.lengthSq() < 1e-8) z.set(y.y, -y.x, 0.3)
  z.normalize()
  const x = new THREE.Vector3().crossVectors(y, z).normalize()
  const m = new THREE.Matrix4().makeBasis(x.multiplyScalar(sx), y.multiplyScalar(sy), z.multiplyScalar(sz))
  m.setPosition(pos)
  return m
}

export const placed = (geo: THREE.BufferGeometry, m: THREE.Matrix4) => geo.clone().applyMatrix4(m)

export interface BladeOpts {
  /** half-width multiplier along the blade (v: 0 base → 1 tip) */
  outline?: (v: number) => number
  /** total bend angle of the spine (radians), positive bends the tip toward +z */
  curl?: number
  /** V fold: edges pushed back (-z) */
  fold?: number
  /** cup: edges pushed forward (+z) */
  cup?: number
  wave?: number
  waveFreq?: number
  crinkle?: number
  seed?: number
  segL?: number
  segW?: number
}

/**
 * Smoothly bent leaf blade along +y with its face toward +z. Returns the geometry plus `at(u,v,lift)`
 * which gives a point on the blade surface (u across 0..1, v along 0..1) offset along its normal,
 * so veins and details can follow the curved surface.
 */
export function blade(length: number, width: number, o: BladeOpts = {}) {
  const sl = o.segL ?? 16, sw = o.segW ?? 8
  const outline = o.outline ?? ((v: number) => Math.pow(Math.sin(Math.PI * Math.pow(v, 0.8)), 0.9) + 0.12 * (1 - v))
  const curl = o.curl ?? 0.3
  const seed = o.seed ?? 0
  // spine by integration
  const N = 64
  const spine: THREE.Vector3[] = [V3()]
  const ang = (v: number) => curl * Math.pow(v, 1.4)
  for (let i = 1; i <= N; i++) {
    const v = (i - 0.5) / N, a = ang(v)
    spine.push(spine[i - 1].clone().add(V3(0, Math.cos(a), Math.sin(a)).multiplyScalar(length / N)))
  }
  const f = (u: number, v: number, out: THREE.Vector3) => {
    const w = width * Math.max(0, outline(v)) * 0.5
    const s = u * 2 - 1
    const d = Math.abs(s)
    const x = s * w
    let z = -(o.fold ?? 0.25) * d * w + (o.cup ?? 0) * d * d * w
    z += (o.wave ?? 0) * Math.sin(v * (o.waveFreq ?? 9) + u * 3 + seed) * d * w
    if (o.crinkle) z += o.crinkle * noise3(u * 5 + seed, v * 8, seed * 1.7) * w * d
    const fi = Math.min(N, v * N), i0 = Math.floor(fi), i1 = Math.min(N, i0 + 1)
    const sp = spine[i0].clone().lerp(spine[i1], fi - i0)
    const a = ang(v)
    out.set(sp.x + x, sp.y - Math.sin(a) * z, sp.z + Math.cos(a) * z)
    return out
  }
  const g = new THREE.PlaneGeometry(1, 1, sw, sl)
  const p = g.attributes.position as THREE.BufferAttribute
  const uv = g.attributes.uv as THREE.BufferAttribute
  const t = V3()
  for (let i = 0; i < p.count; i++) {
    f(uv.getX(i), uv.getY(i), t)
    p.setXYZ(i, t.x, t.y, t.z)
  }
  g.computeVertexNormals()
  const a = V3(), b = V3(), c0 = V3(), du = V3(), dv = V3()
  const at = (u: number, v: number, lift = 0) => {
    const e = 0.01
    f(u, v, c0)
    f(Math.min(1, u + e), v, a); f(Math.max(0, u - e), v, b); du.subVectors(a, b)
    f(u, Math.min(1, v + e), a); f(u, Math.max(0, v - e), b); dv.subVectors(a, b)
    const n = new THREE.Vector3().crossVectors(du, dv).normalize()
    return c0.clone().addScaledVector(n, lift)
  }
  return { geo: g, at }
}

/** raycast a mesh toward a target, returns world-space-free local point + normal (mesh must be un-transformed or pass its matrix) */
export function surfaceHit(mesh: THREE.Mesh, from: THREE.Vector3, to: THREE.Vector3) {
  mesh.updateMatrixWorld(true)
  const rc = new THREE.Raycaster(from, to.clone().sub(from).normalize())
  const h = rc.intersectObject(mesh, false)[0]
  if (!h) return null
  const n = h.face ? h.face.normal.clone().transformDirection(mesh.matrixWorld) : to.clone().sub(from).negate().normalize()
  return { p: h.point.clone(), n }
}

/** bends geometry: offsets x/z as a function of y, then rebuilds normals */
export function bend(geo: THREE.BufferGeometry, fn: (y: number) => [number, number]) {
  const p = geo.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < p.count; i++) {
    const [dx, dz] = fn(p.getY(i))
    p.setX(i, p.getX(i) + dx); p.setZ(i, p.getZ(i) + dz)
  }
  p.needsUpdate = true
  return geo
}

/** fibonacci-sphere direction i of n */
export function fib(i: number, n: number) {
  const y = 1 - (2 * (i + 0.5)) / n
  const r = Math.sqrt(1 - y * y)
  const a = i * 2.399963229728653
  return V3(Math.cos(a) * r, y, Math.sin(a) * r)
}
