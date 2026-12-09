/**
 * Shared geometry helpers for the "B" cast (eggplant, pumpkin, pepper, chili, cauliflower, peas).
 * Kept outside kit.ts so the builders can share code without touching the common kit.
 */
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { fixSphereSeam } from '../kit'

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
export const smoothstep = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t) }
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)

/** move every vertex with fn, then rebuild smooth normals (and weld seam normals) */
export function deform(g: THREE.BufferGeometry, fn: (p: THREE.Vector3, i: number) => void, seam = true) {
  const pos = g.attributes.position as THREE.BufferAttribute
  const v = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i)
    fn(v, i)
    pos.setXYZ(i, v.x, v.y, v.z)
  }
  pos.needsUpdate = true
  g.computeVertexNormals()
  if (seam) fixSphereSeam(g)
  return g
}

/** write a per-vertex colour attribute */
export function paint(g: THREE.BufferGeometry, fn: (p: THREE.Vector3, i: number, c: THREE.Color) => void) {
  const pos = g.attributes.position as THREE.BufferAttribute
  const cols = new Float32Array(pos.count * 3)
  const v = new THREE.Vector3(), c = new THREE.Color()
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i)
    c.setRGB(1, 1, 1)
    fn(v, i, c)
    cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b
  }
  g.setAttribute('color', new THREE.BufferAttribute(cols, 3))
  return g
}

/** merge geometries (normalised to indexed position/normal/uv[/color]) into one draw call */
export function merge(geos: THREE.BufferGeometry[]) {
  const withColor = geos.every((g) => !!g.attributes.color)
  const norm = geos.map((g0) => {
    const g = g0.index ? g0 : g0.toNonIndexed()
    let h = g
    if (!g.index) {
      const n = (g.attributes.position as THREE.BufferAttribute).count
      h = g.clone(); h.setIndex([...Array(n).keys()])
    }
    for (const k of Object.keys(h.attributes)) {
      if (k !== 'position' && k !== 'normal' && k !== 'uv' && !(withColor && k === 'color')) h.deleteAttribute(k)
    }
    if (!h.attributes.uv) h.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(h.attributes.position.count * 2), 2))
    return h
  })
  const m = mergeGeometries(norm, false)
  if (!m) throw new Error('merge failed')
  return m
}

/**
 * Tube along a smooth spine with a radius function r(t, a) (t 0..1 along, a 0..2π around).
 * r → 0 at an end closes it to a point. Normals are rebuilt and seam-welded.
 */
export function spineTube(points: THREE.Vector3[], rFn: (t: number, a: number) => number, radial = 24, tubular = 64) {
  const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal')
  const g = new THREE.TubeGeometry(curve, tubular, 1, radial, false)
  const p = g.attributes.position as THREE.BufferAttribute
  const n = g.attributes.normal as THREE.BufferAttribute
  const c = new THREE.Vector3()
  for (let i = 0; i <= tubular; i++) {
    const t = i / tubular
    curve.getPointAt(t, c)
    for (let j = 0; j <= radial; j++) {
      const k = i * (radial + 1) + j
      const r = rFn(t, (j / radial) * Math.PI * 2)
      p.setXYZ(k, c.x + n.getX(k) * r, c.y + n.getY(k) * r, c.z + n.getZ(k) * r)
    }
  }
  p.needsUpdate = true
  g.computeVertexNormals()
  fixSphereSeam(g)
  return g
}

/** tapered tube with rounded (sphere) caps at both ends — stems, petioles, tendrils */
export function cappedTube(points: THREE.Vector3[], r0: number, r1: number, radial = 10, tubular = 24) {
  const t = spineTube(points, (u) => r0 + (r1 - r0) * u, radial, tubular)
  const a = new THREE.SphereGeometry(r0, radial, Math.max(6, radial >> 1)); a.translate(points[0].x, points[0].y, points[0].z)
  const e = points[points.length - 1]
  const b = new THREE.SphereGeometry(r1, radial, Math.max(6, radial >> 1)); b.translate(e.x, e.y, e.z)
  return merge([t, a, b])
}

/** points of a flat spiral (curly tendril): starts at origin heading +x, coils inward in the xy plane */
export function spiralPoints(turns: number, r0: number, r1: number, n = 40, rise = 0) {
  const pts: THREE.Vector3[] = []
  for (let i = 0; i <= n; i++) {
    const u = i / n
    const a = u * turns * Math.PI * 2
    const r = r0 + (r1 - r0) * u
    pts.push(new THREE.Vector3(Math.sin(a) * r, r0 - Math.cos(a) * r, u * rise))
  }
  return pts
}

export interface GridOpts {
  wrapU?: boolean
  /** rows/columns that collapse to one point: their normals get averaged */
  poleU0?: boolean; poleU1?: boolean; poleV0?: boolean; poleV1?: boolean
  rimU0?: boolean; rimU1?: boolean; rimV0?: boolean; rimV1?: boolean
}

/**
 * Thick shell surface from a parametric function. f(u, v, inner, out) writes the outer (inner=false)
 * and inner (inner=true) layer positions; rims join the layers along the chosen open edges.
 * Used for calyx caps with pointed sepals and the pea-pod half shells.
 */
export function thickGrid(nu: number, nv: number, f: (u: number, v: number, inner: boolean, out: THREE.Vector3) => void, o: GridOpts = {}) {
  const pos: number[] = [], uv: number[] = [], idx: number[] = []
  const v3 = new THREE.Vector3()
  const W = nv + 1
  const layer = (inner: boolean) => {
    const base = pos.length / 3
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
      f(i / nu, j / nv, inner, v3)
      pos.push(v3.x, v3.y, v3.z); uv.push(i / nu * 2, j / nv)
    }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const a = base + i * W + j, b = base + (i + 1) * W + j, c = a + 1, d = b + 1
      if (!inner) idx.push(a, b, c, b, d, c)
      else idx.push(a, c, b, b, c, d)
    }
    return base
  }
  const ob = layer(false), ib = layer(true)
  // rims (own vertices → crisp edge)
  const rim = (edge: [number, number][], flip: boolean) => {
    const base = pos.length / 3
    for (const [i, j] of edge) {
      for (const b of [ob, ib]) {
        const k = (b + i * W + j) * 3
        pos.push(pos[k], pos[k + 1], pos[k + 2]); uv.push(i / nu, b === ob ? 0 : 0.05)
      }
    }
    for (let s = 0; s < edge.length - 1; s++) {
      const a = base + s * 2, b = a + 1, c = a + 2, d = a + 3
      if (flip) idx.push(a, b, c, b, d, c)
      else idx.push(a, c, b, b, c, d)
    }
  }
  const rowU = (i: number) => Array.from({ length: nv + 1 }, (_, j) => [i, j] as [number, number])
  const rowV = (j: number) => Array.from({ length: nu + 1 }, (_, i) => [i, j] as [number, number])
  if (o.rimV1) rim(rowV(nv), true)
  if (o.rimV0) rim(rowV(0), false)
  if (o.rimU0) rim(rowU(0), true)
  if (o.rimU1) rim(rowU(nu), false)
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  // weld normals across the wrap seam and at poles, per layer
  const n = g.attributes.normal as THREE.BufferAttribute
  const avg = (ids: number[]) => {
    const s = new THREE.Vector3()
    for (const k of ids) s.x += n.getX(k), s.y += n.getY(k), s.z += n.getZ(k)
    s.normalize()
    for (const k of ids) n.setXYZ(k, s.x, s.y, s.z)
  }
  for (const b of [ob, ib]) {
    if (o.wrapU) for (let j = 0; j <= nv; j++) avg([b + j, b + nu * W + j])
    if (o.poleV0) avg(Array.from({ length: nu + 1 }, (_, i) => b + i * W))
    if (o.poleV1) avg(Array.from({ length: nu + 1 }, (_, i) => b + i * W + nv))
    if (o.poleU0) avg(Array.from({ length: nv + 1 }, (_, j) => b + j))
    if (o.poleU1) avg(Array.from({ length: nv + 1 }, (_, j) => b + nu * W + j))
  }
  n.needsUpdate = true
  return g
}

/** triangle wave 0..1..0 with n peaks around the circle (u in 0..1) */
export const sepalWave = (u: number, n: number) => {
  const x = (u * n) % 1
  return 1 - Math.abs(x * 2 - 1)
}

/**
 * Calyx cap with pointed sepals draping over a body of revolution.
 * surfR(y) = body radius at height y; the cap starts at the apex yTop and runs down to yTop-len(u).
 */
export function calyxGeometry(o: {
  surfR: (y: number) => number
  yTop: number
  sepals: number
  minLen: number
  maxLen: number
  lift?: number
  thick?: number
  flare?: number
  sharp?: number
  twist?: number
  nu?: number
  nv?: number
  /** optional extra transform of the final point (e.g. bend) */
  post?: (p: THREE.Vector3) => void
}) {
  const lift = o.lift ?? 0.012, th = o.thick ?? 0.022, flare = o.flare ?? 0.08
  const nu = o.nu ?? 120, nv = o.nv ?? 14
  return thickGrid(nu, nv, (u, v, inner, out) => {
    const a = u * Math.PI * 2 + (o.twist ?? 0) * v
    // sepal length: pointed tips (sharp > 1 makes the sepals narrower)
    const w = Math.pow(sepalWave(u + 0.5 / o.sepals, o.sepals), o.sharp ?? 1.6)
    const L = o.minLen + (o.maxLen - o.minLen) * w
    const y = o.yTop - v * L
    let r = o.surfR(y) + lift + flare * v * v * (0.4 + 0.6 * w) + (inner ? 0 : th * (1 - 0.6 * v))
    // dome over the apex
    const yy = y + (inner ? 0 : th * 0.8 * (1 - v))
    if (v === 0) r = 0
    out.set(Math.sin(a) * r, yy, Math.cos(a) * r)
    o.post?.(out)
  }, { wrapU: true, poleV0: true, rimV1: true })
}

/** sample a smoothProfile ([r, y] bottom→top) as a radius-at-height function */
export function profileRadius(profile: [number, number][]) {
  return (y: number) => {
    // take the largest radius whose segment spans y (works for monotone-ish profiles)
    let best = 0
    for (let i = 0; i < profile.length - 1; i++) {
      const [r0, y0] = profile[i], [r1, y1] = profile[i + 1]
      const lo = Math.min(y0, y1), hi = Math.max(y0, y1)
      if (y >= lo && y <= hi && hi > lo) {
        const t = (y - y0) / (y1 - y0)
        best = Math.max(best, r0 + (r1 - r0) * t)
      }
    }
    return best
  }
}

/** palmate (pumpkin/squash) leaf in the xy plane, pointing +y, cupped toward -z; vertex-coloured veins */
export function palmateLeaf(len: number, o: { lobes?: number; cup?: number; wave?: number; base?: THREE.ColorRepresentation; vein?: THREE.ColorRepresentation; nr?: number; na?: number } = {}) {
  const lobes = o.lobes ?? 5
  const nr = o.nr ?? 14, na = o.na ?? 48
  const amax = Math.PI * 0.82
  const g = thickGrid(na, nr, (u, v, inner, out) => {
    const k = u * 2 - 1
    const a = k * amax
    const f = (lobes - 1) / 2 / 0.8 // peaks at k = 0, ±0.8/((lobes-1)/2)…
    const lobe = Math.pow(Math.abs(Math.cos(k * Math.PI * f)), 1.4)
    const R = len * (0.58 + 0.42 * lobe) * (1 - 0.32 * k * k)
    const r = v * R
    let z = -(o.cup ?? 0.28) * (r * r) / len + (o.wave ?? 0.03) * Math.sin(k * 23) * v * v * v
    z += -0.06 * len * Math.abs(Math.sin(a * 0.5)) * v // fold along the middle
    if (inner) z -= 0.008
    out.set(Math.sin(a) * r, Math.cos(a) * r * 0.92 + 0.04 * len, z)
  }, { poleV0: true, rimV1: true, rimU0: true, rimU1: true })
  // veins: main ribs along each lobe centre + faint cross veins
  const uvA = g.attributes.uv as THREE.BufferAttribute
  const base = new THREE.Color(o.base ?? 0x3f8a2e), vein = new THREE.Color(o.vein ?? 0xc9e6a2)
  const f = (lobes - 1) / 2 / 0.8
  paint(g, (_p, i, c) => {
    const u = uvA.getX(i) / 2, v = uvA.getY(i)
    const k = u * 2 - 1
    const rib = Math.pow(Math.abs(Math.cos(k * Math.PI * f)), 160) * (1 - v * 0.7)
    const sub = Math.pow(Math.abs(Math.cos(k * Math.PI * f * 2 + 1.57)), 200) * 0.5 * v
    const vv = Math.min(1, rib + sub)
    c.copy(base).offsetHSL(0, 0, (v - 0.5) * 0.06).lerp(vein, vv * 0.85)
  })
  return g
}

/**
 * Same idea as the kit's auto face fit, but with a configurable inset (the kit buries the face by
 * 0.012·scale, which hides the lips on flat fronts like the pepper's). Returns face opts with a
 * negative z, which tells the rig to skip its own fit. Meshes with userData.noFace are ignored.
 */
export function fitFace<T extends { y: number; z: number; x?: number; scale?: number; eyeSpacing?: number; mouthY?: number; wrap?: number; tiltX?: number }>(
  body: THREE.Object3D, face: T, inset = 0.004, only?: THREE.Object3D[],
): T {
  body.updateMatrixWorld(true)
  const meshes: THREE.Object3D[] = only ?? []
  if (!only) body.traverse((o) => { if ((o as THREE.Mesh).isMesh && !o.userData.noFace) meshes.push(o) })
  const rc = new THREE.Raycaster()
  const x0 = face.x ?? 0
  const hit = (x: number, y: number) => {
    rc.set(new THREE.Vector3(x0 + x, y, 10), new THREE.Vector3(0, 0, -1))
    const h = rc.intersectObjects(meshes, false)[0]
    return h ? h.point.z : null
  }
  const sc = face.scale ?? 1
  const z0 = hit(0, face.y)
  if (z0 === null) return face
  const ex = (face.eyeSpacing ?? 0.13) * sc
  const zs = [hit(-ex, face.y), hit(ex, face.y)].filter((v): v is number => v !== null)
  const z1 = zs.length ? Math.min(...zs) : z0
  const xl = ex / sc
  const wrap = face.wrap ?? Math.min(3, Math.max(0, (z0 - z1) / sc / (2 * xl * xl)))
  const dy = Math.abs(face.mouthY ?? -0.12) * sc
  const zm = hit(0, face.y - dy), zt = hit(0, face.y + dy)
  const tiltX = face.tiltX ?? (zm !== null && zt !== null ? Math.atan2(zt - zm, 2 * dy) * 0.9 : 0)
  return { ...face, wrap, tiltX, z: -(z0 - inset * sc) }
}
