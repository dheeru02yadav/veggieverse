/**
 * VEGGIEVERSE character kit.
 * Shared building blocks for every vegetable character: materials, organic geometry helpers,
 * an expressive face, bendable noodle limbs and the rig (idle life, blinking, look-at, actions,
 * expressions, cooked look). Each vegetable file only builds its body and passes it to createRig().
 */
import * as THREE from 'three'
import { fbm3, noise3, rand } from './noise'
import type { Action, CharacterId, Expression, Quality, RigState, VeggieRig } from './types'

// ───────────────────────────────── textures ─────────────────────────────────

let _detailNormal: THREE.CanvasTexture | null = null
/** fine organic bump detail as a tangent-space normal map (generated once) */
export function detailNormal() {
  if (_detailNormal) return _detailNormal
  const S = 256
  const c = document.createElement('canvas'); c.width = c.height = S
  const g = c.getContext('2d')!
  const img = g.createImageData(S, S)
  const h = new Float32Array(S * S)
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    // tileable by sampling noise on a torus
    const a = (x / S) * Math.PI * 2, b = (y / S) * Math.PI * 2
    const nx = Math.cos(a) * 2, ny = Math.sin(a) * 2, nz = Math.cos(b) * 2 + Math.sin(b) * 1.3
    h[y * S + x] = fbm3(nx * 3 + 11, ny * 3, nz * 3, 4) + 0.35 * noise3(nx * 14, ny * 14, nz * 14)
  }
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const l = h[y * S + ((x - 1 + S) % S)], r = h[y * S + ((x + 1) % S)]
    const u = h[((y - 1 + S) % S) * S + x], d = h[((y + 1) % S) * S + x]
    const dx = (l - r) * 2.2, dy = (u - d) * 2.2
    const len = Math.hypot(dx, dy, 1)
    const i = (y * S + x) * 4
    img.data[i] = ((dx / len) * 0.5 + 0.5) * 255
    img.data[i + 1] = ((dy / len) * 0.5 + 0.5) * 255
    img.data[i + 2] = ((1 / len) * 0.5 + 0.5) * 255
    img.data[i + 3] = 255
  }
  g.putImageData(img, 0, 0)
  _detailNormal = new THREE.CanvasTexture(c)
  _detailNormal.wrapS = _detailNormal.wrapT = THREE.RepeatWrapping
  _detailNormal.colorSpace = THREE.NoColorSpace
  return _detailNormal
}

let _blob: THREE.CanvasTexture | null = null
export function blobShadowTexture() {
  if (_blob) return _blob
  const c = document.createElement('canvas'); c.width = c.height = 128
  const g = c.getContext('2d')!
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  gr.addColorStop(0, 'rgba(40,30,20,0.55)')
  gr.addColorStop(0.5, 'rgba(40,30,20,0.25)')
  gr.addColorStop(1, 'rgba(40,30,20,0)')
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128)
  _blob = new THREE.CanvasTexture(c)
  return _blob
}

// ───────────────────────────────── materials ─────────────────────────────────

export interface SkinOpts {
  roughness?: number
  clearcoat?: number
  clearcoatRoughness?: number
  sheen?: number
  sheenColor?: THREE.ColorRepresentation
  detail?: number // normal map strength
  detailRepeat?: number
  transmission?: number
  thickness?: number
  emissive?: THREE.ColorRepresentation
  emissiveIntensity?: number
  vertexColors?: boolean
  /** colour this material shifts toward when cooked */
  cooked?: THREE.ColorRepresentation
  side?: THREE.Side
  flatShading?: boolean
  /** soft fresnel rim glow that makes skins read smooth & velvety (0 = off, default 0.32) */
  rim?: number
}

export type CookableMaterial = THREE.MeshPhysicalMaterial & {
  userData: { raw: THREE.Color; cooked: THREE.Color; rawRough: number; rim: { value: number } }
}

export function skin(color: THREE.ColorRepresentation, o: SkinOpts = {}): CookableMaterial {
  const m = new THREE.MeshPhysicalMaterial({
    color,
    roughness: o.roughness ?? 0.45,
    clearcoat: o.clearcoat ?? 0,
    clearcoatRoughness: o.clearcoatRoughness ?? 0.25,
    sheen: o.sheen ?? 0,
    sheenColor: new THREE.Color(o.sheenColor ?? 0xffffff),
    sheenRoughness: 0.6,
    transmission: o.transmission ?? 0,
    thickness: o.thickness ?? 0,
    emissive: new THREE.Color(o.emissive ?? 0x000000),
    emissiveIntensity: o.emissiveIntensity ?? 1,
    vertexColors: !!o.vertexColors,
    side: o.side ?? THREE.FrontSide,
    flatShading: !!o.flatShading,
  }) as CookableMaterial
  if ((o.detail ?? 0.35) > 0) {
    const t = detailNormal()
    m.normalMap = t
    const s = o.detail ?? 0.35
    m.normalScale = new THREE.Vector2(s, s)
    if (o.detailRepeat) {
      // clone so repeat can differ per material without affecting others
      const tc = t.clone(); tc.needsUpdate = true
      tc.repeat.set(o.detailRepeat, o.detailRepeat)
      m.normalMap = tc
    }
  }
  const rim = { value: o.rim ?? 0.32 }
  if (rim.value > 0) {
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uRim = rim
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uRim;')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        {
          float fres = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 2.6);
          totalEmissiveRadiance += mix(diffuseColor.rgb, vec3(1.0, 0.97, 0.9), 0.55) * fres * uRim;
        }`)
    }
    m.customProgramCacheKey = () => 'veggie-rim'
  }
  m.userData = {
    rim,
    raw: new THREE.Color(color),
    cooked: new THREE.Color(o.cooked ?? color),
    rawRough: m.roughness,
  }
  return m
}

/** simple unlit-ish toon material for tiny details (eyes, highlights) */
export const basic = (color: THREE.ColorRepresentation, opacity = 1) =>
  new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1 })

// ───────────────────────────────── geometry helpers ─────────────────────────────────

export const segs = (q: Quality, high: number) => Math.max(8, Math.round(high * (q === 'high' ? 1 : q === 'medium' ? 0.72 : 0.5)))

/**
 * Sphere whose radius is shaped per-vertex. fn receives the unit direction (x,y,z) and returns a
 * Vector3 multiplier or new position. Use for tomatoes, potatoes, pumpkins, peas…
 */
export function shapedSphere(
  radius: number, w: number, h: number,
  fn: (dir: THREE.Vector3, out: THREE.Vector3) => void,
) {
  const g = new THREE.SphereGeometry(radius, w, h)
  const p = g.attributes.position as THREE.BufferAttribute
  const d = new THREE.Vector3(), o = new THREE.Vector3()
  for (let i = 0; i < p.count; i++) {
    d.set(p.getX(i), p.getY(i), p.getZ(i)).normalize()
    o.copy(d).multiplyScalar(radius)
    fn(d, o)
    p.setXYZ(i, o.x, o.y, o.z)
  }
  g.computeVertexNormals()
  fixSphereSeam(g)
  return g
}

/** re-averages normals along the UV seam of a SphereGeometry so shaded seams disappear */
export function fixSphereSeam(g: THREE.BufferGeometry) {
  const p = g.attributes.position as THREE.BufferAttribute
  const n = g.attributes.normal as THREE.BufferAttribute
  const map = new Map<string, number[]>()
  for (let i = 0; i < p.count; i++) {
    const k = `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`
    const a = map.get(k); if (a) a.push(i); else map.set(k, [i])
  }
  const v = new THREE.Vector3()
  for (const ids of map.values()) {
    if (ids.length < 2) continue
    v.set(0, 0, 0)
    for (const i of ids) v.add(new THREE.Vector3(n.getX(i), n.getY(i), n.getZ(i)))
    v.normalize()
    for (const i of ids) n.setXYZ(i, v.x, v.y, v.z)
  }
  n.needsUpdate = true
}

/** lathe from [radius, y] pairs (bottom → top) with optional per-vertex radial shaping */
export function lathe(
  profile: [number, number][], radial: number,
  shape?: (angle: number, y: number, r: number) => number,
) {
  const pts = profile.map(([r, y]) => new THREE.Vector2(Math.max(r, 0.0001), y))
  const g = new THREE.LatheGeometry(pts, radial)
  if (shape) {
    const p = g.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
      const r = Math.hypot(x, z)
      if (r < 1e-5) continue
      const a = Math.atan2(x, z)
      const k = shape(a, y, r) / r
      p.setXYZ(i, x * k, y, z * k)
    }
  }
  g.computeVertexNormals()
  fixSphereSeam(g)
  return g
}

/** smooth catmull-rom profile helper: turns a few control points into many lathe points */
export function smoothProfile(ctrl: [number, number][], n = 32): [number, number][] {
  const c = new THREE.CatmullRomCurve3(ctrl.map(([r, y]) => new THREE.Vector3(r, y, 0)), false, 'centripetal')
  return c.getPoints(n).map((v) => [v.x, v.y])
}

/**
 * Curved leaf blade (pointing +y), with a folded midrib and optional wavy edge.
 * length along y, width along x. curl bends the tip toward +z (positive) or -z.
 */
export function leafGeometry(
  length: number, width: number,
  o: { curl?: number; fold?: number; wave?: number; waveFreq?: number; tipSharp?: number; segL?: number; segW?: number; base?: number } = {},
) {
  const sl = o.segL ?? 18, sw = o.segW ?? 8
  const g = new THREE.PlaneGeometry(1, 1, sw, sl)
  const p = g.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) + 0.5 // 0..1 across
    const v = p.getY(i) + 0.5 // 0..1 along
    // leaf outline: wide in the middle, pointed tip, narrow base
    const base = o.base ?? 0.18
    const outline = Math.pow(Math.sin(Math.PI * Math.pow(v, 0.85)), o.tipSharp ?? 0.9) * (1 - base) + base * (1 - v)
    const xx = (u - 0.5) * width * outline
    let zz = -Math.abs(u - 0.5) * width * (o.fold ?? 0.35) * outline
    zz += (o.wave ?? 0) * Math.sin(v * (o.waveFreq ?? 9) + u * 3) * Math.abs(u - 0.5) * width * outline
    const curl = o.curl ?? 0.4
    const ang = curl * v * v
    const yy = v * length
    // bend along length around x axis
    const y2 = Math.sin(ang) * zz + Math.cos(ang) * yy * (1 - 0.15 * Math.abs(curl) * v)
    const z2 = Math.cos(ang) * zz + Math.sin(ang) * yy * 0.5 * Math.sign(curl || 1) * Math.min(1, Math.abs(curl))
    p.setXYZ(i, xx, y2, z2)
  }
  g.computeVertexNormals()
  return g
}

/** tube through points with tapered radius */
export function taperTube(points: THREE.Vector3[], r0: number, r1: number, radial = 8, tubular = 24) {
  const curve = new THREE.CatmullRomCurve3(points)
  const g = new THREE.TubeGeometry(curve, tubular, 1, radial, false)
  const p = g.attributes.position as THREE.BufferAttribute
  const n = g.attributes.normal as THREE.BufferAttribute
  // TubeGeometry builds rings in order; ring i has radial+1 verts
  for (let i = 0; i <= tubular; i++) {
    const t = i / tubular
    const r = r0 + (r1 - r0) * t
    const c = curve.getPointAt(t)
    for (let j = 0; j <= radial; j++) {
      const k = i * (radial + 1) + j
      p.setXYZ(k, c.x + n.getX(k) * r, c.y + n.getY(k) * r, c.z + n.getZ(k) * r)
    }
  }
  p.needsUpdate = true
  g.computeVertexNormals()
  return g
}

/** tube that is thick in the middle and thin at both ends (lips); closed = uniform loop */
export function lipTube(points: THREE.Vector3[], rMid: number, rEnd: number, closed = false) {
  const curve = new THREE.CatmullRomCurve3(points, closed)
  const tubular = closed ? 40 : 18, radial = 6
  const g = new THREE.TubeGeometry(curve, tubular, 1, radial, closed)
  const p = g.attributes.position as THREE.BufferAttribute
  const n = g.attributes.normal as THREE.BufferAttribute
  for (let i = 0; i <= tubular; i++) {
    const t = i / tubular
    const r = closed ? rMid : rEnd + (rMid - rEnd) * Math.sin(Math.PI * t)
    const c = curve.getPointAt(Math.min(t, 1))
    for (let j = 0; j <= radial; j++) {
      const k = i * (radial + 1) + j
      // flatten the tube toward the face so lips sit on the skin
      p.setXYZ(k, c.x + n.getX(k) * r, c.y + n.getY(k) * r, c.z + n.getZ(k) * r * 0.55)
    }
  }
  p.needsUpdate = true
  g.computeVertexNormals()
  return g
}

/** rounded capsule between y=0 and y=-len (for limbs) */
export function capsule(len: number, r: number, q: Quality = 'high') {
  const g = new THREE.CapsuleGeometry(r, len, 4, segs(q, 12))
  g.translate(0, -len / 2, 0)
  return g
}

export { fbm3, noise3, rand }

// ───────────────────────────────── face ─────────────────────────────────

export interface FaceOpts {
  /** overall face scale (1 = eyes ~0.16 units wide) */
  scale?: number
  eyeSpacing?: number
  eyeSize?: number
  eyeShape?: [number, number] // x/y stretch of eye whites
  iris?: THREE.ColorRepresentation
  brow?: THREE.ColorRepresentation | null
  browThickness?: number
  mouthY?: number
  mouthWidth?: number
  lips?: THREE.ColorRepresentation
  cheek?: THREE.ColorRepresentation | null
  cheekOpacity?: number
  /** how much the face wraps around a curved surface (0 = flat) */
  wrap?: number
  lashes?: boolean
  tongue?: THREE.ColorRepresentation
}

interface MouthPose { smile: number; open: number; width: number; o: number; tilt: number }

export class Face {
  group = new THREE.Group()
  eyes: THREE.Group[] = []
  pupils: THREE.Group[] = []
  brows: THREE.Mesh[] = []
  private lids: THREE.Mesh[] = []
  private mouthCurve: THREE.Mesh
  private mouthOpen: THREE.Group
  private mouthO: THREE.Mesh
  private mouthInside!: THREE.Mesh
  private mouthRim!: THREE.Mesh
  private mouthTongue!: THREE.Mesh
  private mouthTeeth!: THREE.Mesh
  private lipMat!: THREE.MeshPhysicalMaterial
  private dimples: THREE.Mesh[] = []
  private lastOpen = -1
  private lastOpenW = -1
  private tears: THREE.Mesh[] = []
  private cheeks: THREE.Mesh[] = []
  private opts: Required<Omit<FaceOpts, 'brow' | 'cheek' | 'lips' | 'tongue'>> & FaceOpts
  private curvePose: MouthPose = { smile: 0.6, open: 0, width: 1, o: 0, tilt: 0 }
  private target: MouthPose = { smile: 0.6, open: 0, width: 1, o: 0, tilt: 0 }
  private lastSmile = -99
  private lastWidth = -99
  private browTarget = [0, 0] // rotation z offsets (+ = angry/inner down)
  private browLift = 0
  private browLiftT = 0
  private lidTarget = 0 // 0 open .. 1 closed (expression lids)
  private lid = 0
  blink = 0
  wink = 0
  look = new THREE.Vector2()
  lookT = new THREE.Vector2()
  talk = 0
  private tearOn = 0

  constructor(o: FaceOpts = {}) {
    this.opts = {
      scale: 1, eyeSpacing: 0.13, eyeSize: 0.075, eyeShape: [1, 1.18], iris: 0x2b1a10, browThickness: 0.012,
      mouthY: -0.12, mouthWidth: 0.1, wrap: 0.6, lashes: false, cheekOpacity: 0.5, ...o,
    }
    const O = this.opts
    const eyeWhite = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05 })
    const irisMat = new THREE.MeshStandardMaterial({ color: O.iris, roughness: 0.3 })
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0b0705 })
    const hiMat = new THREE.MeshBasicMaterial({ color: 0xffffff })
    for (const side of [-1, 1]) {
      const eye = new THREE.Group()
      const ex = side * O.eyeSpacing
      eye.position.set(ex, 0, -O.wrap * ex * ex * 2)
      eye.rotation.y = side * O.wrap * 0.35
      const white = new THREE.Mesh(new THREE.SphereGeometry(O.eyeSize, 24, 18), eyeWhite)
      white.scale.set(O.eyeShape[0], O.eyeShape[1], 0.62)
      eye.add(white)
      const pg = new THREE.Group()
      pg.position.z = O.eyeSize * 0.62 * 0.92
      const irisM = new THREE.Mesh(new THREE.CircleGeometry(O.eyeSize * 0.64, 28), irisMat)
      irisM.scale.y = 1.08
      const pupil = new THREE.Mesh(new THREE.CircleGeometry(O.eyeSize * 0.4, 24), pupilMat)
      pupil.position.z = 0.0015; pupil.scale.y = 1.08
      const h1 = new THREE.Mesh(new THREE.CircleGeometry(O.eyeSize * 0.2, 16), hiMat)
      h1.position.set(O.eyeSize * 0.22, O.eyeSize * 0.26, 0.003)
      const h2 = new THREE.Mesh(new THREE.CircleGeometry(O.eyeSize * 0.09, 12), hiMat)
      h2.position.set(-O.eyeSize * 0.2, -O.eyeSize * 0.2, 0.003)
      pg.add(irisM, pupil, h1, h2)
      eye.add(pg)
      // eyelid: a hemisphere shell that rotates down over the eye
      const lid = new THREE.Mesh(
        new THREE.SphereGeometry(O.eyeSize * 1.06, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }),
      )
      lid.scale.set(O.eyeShape[0], O.eyeShape[1], 0.7)
      lid.rotation.x = -1.6
      lid.visible = false
      eye.add(lid)
      this.lids.push(lid)
      if (O.lashes) {
        const lashMat = new THREE.MeshBasicMaterial({ color: 0x1a0f0a })
        for (let k = 0; k < 3; k++) {
          const l = new THREE.Mesh(new THREE.CapsuleGeometry(0.004, O.eyeSize * 0.35, 2, 6), lashMat)
          const a = 0.5 + k * 0.32
          l.position.set(side * Math.cos(a) * O.eyeSize * 0.95, Math.sin(a) * O.eyeSize * 1.1, 0.01)
          l.rotation.z = side * (a - Math.PI / 2) * -1
          eye.add(l)
        }
      }
      // tear (cry action)
      const tear = new THREE.Mesh(new THREE.SphereGeometry(O.eyeSize * 0.28, 12, 10), new THREE.MeshPhysicalMaterial({ color: 0x9fdcff, transmission: 0.6, roughness: 0.05, transparent: true, opacity: 0.9 }))
      tear.scale.set(0.8, 1.25, 0.6)
      tear.position.set(side * O.eyeSize * 0.4, -O.eyeSize * 0.8, O.eyeSize * 0.5)
      tear.visible = false
      eye.add(tear)
      this.tears.push(tear)
      this.group.add(eye)
      this.eyes.push(eye)
      this.pupils.push(pg)
      if (O.brow !== null) {
        // arched, tapered brow (thicker toward the inner end), pivot at its centre
        const bw = O.eyeSize * 0.95
        const pts = [-1, -0.5, 0, 0.5, 1].map((u) => new THREE.Vector3(u * bw * side, (1 - u * u) * bw * 0.28, 0))
        const brow = new THREE.Mesh(
          taperTube(pts, O.browThickness * 1.25, O.browThickness * 0.55, 6, 14),
          new THREE.MeshStandardMaterial({ color: O.brow ?? 0x3a2414, roughness: 0.55 }),
        )
        brow.userData.side = side
        brow.position.set(ex, O.eyeSize * O.eyeShape[1] + 0.035, -O.wrap * ex * ex * 2 + O.eyeSize * 0.35)
        this.group.add(brow)
        this.brows.push(brow)
      }
      if (O.cheek !== null) {
        const ch = new THREE.Mesh(new THREE.CircleGeometry(O.eyeSize * 0.62, 20), basic(O.cheek ?? 0xff6f7d, O.cheekOpacity))
        const cx = side * (O.eyeSpacing + O.eyeSize * 0.6)
        ch.position.set(cx, -O.eyeSize * 1.25, -O.wrap * cx * cx * 2 + 0.012)
        ch.rotation.y = side * O.wrap * 0.4
        ch.scale.y = 0.62
        this.group.add(ch)
        this.cheeks.push(ch)
      }
    }
    // mouth: curved line (rebuilt when its curve changes enough)
    const lipMat = new THREE.MeshPhysicalMaterial({ color: O.lips ?? 0x8a2a2a, roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.2 })
    this.lipMat = lipMat
    this.mouthCurve = new THREE.Mesh(new THREE.BufferGeometry(), lipMat)
    this.mouthCurve.position.y = O.mouthY
    this.group.add(this.mouthCurve)
    for (const side of [-1, 1]) {
      const d = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), lipMat)
      d.scale.set(1, 1, 0.5)
      this.dimples.push(d)
      this.group.add(d)
      d.userData.side = side
    }
    // open mouth: dark D shape with tongue + teeth
    this.mouthOpen = new THREE.Group()
    this.mouthOpen.position.set(0, O.mouthY, 0.004)
    const w = O.mouthWidth
    const shp = new THREE.Shape()
    shp.moveTo(-w, 0)
    shp.quadraticCurveTo(0, 0.025, w, 0)
    shp.bezierCurveTo(w * 0.95, -w * 1.15, -w * 0.95, -w * 1.15, -w, 0)
    const inside = new THREE.Mesh(new THREE.ShapeGeometry(shp, 16), new THREE.MeshBasicMaterial({ color: 0x3b0d0d }))
    const tongue = new THREE.Mesh(new THREE.CircleGeometry(w * 0.5, 20), new THREE.MeshBasicMaterial({ color: O.tongue ?? 0xff6f86 }))
    tongue.scale.y = 0.55; tongue.position.set(0, -w * 0.62, 0.001)
    const teeth = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.1, w * 0.18), new THREE.MeshBasicMaterial({ color: 0xffffff }))
    teeth.position.set(0, -w * 0.07, 0.0012)
    this.mouthInside = inside
    this.mouthRim = new THREE.Mesh(new THREE.BufferGeometry(), lipMat)
    this.mouthTongue = tongue
    this.mouthTeeth = teeth
    this.mouthOpen.add(inside, tongue, teeth, this.mouthRim)
    this.mouthOpen.visible = false
    this.group.add(this.mouthOpen)
    // "o" mouth (surprise / whistle)
    this.mouthO = new THREE.Mesh(new THREE.TorusGeometry(w * 0.35, w * 0.12, 8, 20), lipMat)
    this.mouthO.position.set(0, O.mouthY - 0.01, 0.004)
    this.mouthO.visible = false
    this.group.add(this.mouthO)
    this.group.scale.setScalar(O.scale)
    this.rebuildMouth()
  }

  /** colour the eyelids to match the skin */
  setLidColor(c: THREE.ColorRepresentation) {
    for (const l of this.lids) (l.material as THREE.MeshStandardMaterial).color.set(c)
  }

  setLipColor(c: THREE.ColorRepresentation) { this.lipMat.color.set(c) }

  private rebuildMouth() {
    const p = this.curvePose
    const w = this.opts.mouthWidth * p.width
    const s = p.smile * w * 0.75
    const pts: THREE.Vector3[] = []
    for (let i = 0; i <= 12; i++) {
      const u = i / 12 * 2 - 1
      const x = u * w
      pts.push(new THREE.Vector3(x, -s * (1 - u * u) + p.tilt * u * w * 0.4, -this.opts.wrap * x * x * 2 + 0.006))
    }
    this.mouthCurve.geometry.dispose()
    // lip line: plump in the middle, thin at the corners
    this.mouthCurve.geometry = lipTube(pts, 0.013, 0.006)
    for (const d of this.dimples) {
      const sd = d.userData.side as number
      const end = pts[sd < 0 ? 0 : pts.length - 1]
      d.position.set(end.x + sd * 0.006, this.opts.mouthY + end.y + 0.006, end.z)
      d.visible = p.smile > 0.45
    }
    this.lastSmile = p.smile; this.lastWidth = p.width
  }

  /** rebuilds the open-mouth shape (dark inside + lip rim) for the current opening */
  private rebuildOpen(open: number, width: number) {
    const w = this.opts.mouthWidth * width * (0.85 + 0.15 * open)
    const depth = w * 1.15 * open
    const top = 0.02 * (1 - open * 0.5)
    const shp = new THREE.Shape()
    shp.moveTo(-w, 0)
    shp.quadraticCurveTo(0, top, w, 0)
    shp.bezierCurveTo(w * 0.95, -depth, -w * 0.95, -depth, -w, 0)
    this.mouthInside.geometry.dispose()
    this.mouthInside.geometry = new THREE.ShapeGeometry(shp, 14)
    const outline = shp.getSpacedPoints(36).map((v) => new THREE.Vector3(v.x, v.y, -this.opts.wrap * v.x * v.x * 2 + 0.004))
    this.mouthRim.geometry.dispose()
    this.mouthRim.geometry = lipTube(outline, 0.011, 0.011, true)
    this.mouthTongue.position.y = -depth * 0.62
    this.mouthTongue.scale.set(w / this.opts.mouthWidth, Math.max(0.2, open) * 0.55, 1)
    this.mouthTeeth.position.y = -Math.min(depth * 0.12, 0.01)
    this.mouthTeeth.scale.x = width
    this.lastOpen = open; this.lastOpenW = width
  }

  setExpression(e: Expression) {
    const T = this.target
    T.open = 0; T.o = 0; T.tilt = 0; T.width = 1
    this.browTarget = [0, 0]; this.browLiftT = 0; this.lidTarget = 0; this.wink = 0; this.tearOn = 0
    switch (e) {
      case 'smile': T.smile = 0.7; break
      case 'happy': T.smile = 1; T.open = 0.75; this.browLiftT = 0.012; break
      case 'excited': T.smile = 1; T.open = 1; T.width = 1.15; this.browLiftT = 0.02; break
      case 'surprised': T.smile = 0; T.o = 1; this.browLiftT = 0.03; break
      case 'thinking': T.smile = 0.1; T.width = 0.6; T.tilt = 0.8; this.browTarget = [0.25, -0.15]; this.lookT.set(0.6, 0.7); break
      case 'talking': T.smile = 0.6; break
      case 'sad': T.smile = -0.6; this.browTarget = [-0.35, -0.35]; this.lidTarget = 0.25; break
      case 'wink': T.smile = 0.9; T.tilt = 0.4; this.wink = 1; break
      case 'sleepy': T.smile = 0.2; T.width = 0.6; this.lidTarget = 0.55; break
      case 'determined': T.smile = 0.25; T.width = 0.85; this.browTarget = [0.35, 0.35]; this.lidTarget = 0.18; break
      case 'dramatic': T.smile = -0.4; T.open = 0.55; this.browTarget = [-0.45, -0.45]; this.browLiftT = 0.02; break
      case 'mischief': T.smile = 0.8; T.tilt = 1; this.browTarget = [0.35, -0.25]; this.lidTarget = 0.22; break
    }
  }

  cry(on: boolean) { this.tearOn = on ? 1 : 0 }

  update(dt: number, t: number) {
    const k = 1 - Math.exp(-dt * 12)
    const P = this.curvePose, T = this.target
    P.smile += (T.smile - P.smile) * k
    P.width += (T.width - P.width) * k
    P.tilt += (T.tilt - P.tilt) * k
    P.o += (T.o - P.o) * k
    // talking flaps the open mouth
    const talkOpen = this.talk > 0 ? (0.35 + 0.45 * Math.abs(Math.sin(t * 13.5) * Math.sin(t * 7.3 + 1))) * this.talk : 0
    P.open += (Math.max(T.open, talkOpen) - P.open) * (this.talk > 0 ? 0.5 : k)
    if (Math.abs(P.smile - this.lastSmile) > 0.03 || Math.abs(P.width - this.lastWidth) > 0.03) this.rebuildMouth()
    this.mouthOpen.visible = P.open > 0.06
    // talking: vary width too, so it reads as syllables rather than a flapping hinge
    const vis = this.talk > 0 ? 1 + 0.18 * Math.sin(t * 5.3) * this.talk : 1
    const ow = P.width * vis
    if (this.mouthOpen.visible && (Math.abs(P.open - this.lastOpen) > 0.025 || Math.abs(ow - this.lastOpenW) > 0.03)) this.rebuildOpen(P.open, ow)
    this.mouthCurve.visible = !this.mouthOpen.visible && P.o < 0.5
    this.mouthO.visible = P.o > 0.3
    this.mouthO.scale.setScalar(Math.max(0.01, P.o))
    // brows
    this.browLift += (this.browLiftT - this.browLift) * k
    // brows: angle per expression + lift; talking adds small emphatic raises
    const talkLift = this.talk > 0 ? Math.max(0, Math.sin(t * 4.3)) * 0.012 * this.talk : 0
    this.brows.forEach((b, i) => {
      const side = i === 0 ? -1 : 1
      const tz = side * this.browTarget[i]
      b.rotation.z += (tz - b.rotation.z) * k
      b.position.y = this.opts.eyeSize * this.opts.eyeShape[1] + 0.03 + this.browLift + talkLift - this.lid * 0.02 - this.blink * 0.01
    })
    // look
    this.look.lerp(this.lookT, k)
    const r = this.opts.eyeSize * 0.32
    for (const pg of this.pupils) pg.position.set(this.look.x * r, this.look.y * r * 0.9, pg.position.z)
    // lids & blink
    this.lid += (this.lidTarget - this.lid) * k
    this.eyes.forEach((eye, i) => {
      const winkClose = this.wink > 0 && i === 0 ? 1 : 0
      const close = Math.min(1, Math.max(this.blink, winkClose))
      eye.scale.y = 1 - close * 0.9
      const lid = this.lids[i]
      lid.visible = this.lid > 0.02
      lid.rotation.x = -1.6 + this.lid * 1.45
    })
    this.tears.forEach((tr, i) => {
      tr.visible = this.tearOn > 0
      if (tr.visible) {
        const ph = (t * 0.9 + i * 0.5) % 1
        tr.position.y = -this.opts.eyeSize * (0.8 + ph * 2.6)
        tr.scale.setScalar(0.6 + 0.6 * Math.sin(ph * Math.PI))
      }
    })
  }
}

// ───────────────────────────────── limbs ─────────────────────────────────

export interface Limb {
  root: THREE.Group // shoulder / hip pivot
  mid: THREE.Group // elbow / knee pivot
  end: THREE.Object3D // hand / foot
  /** finger base pivots (thumb last) — rotate x to curl */
  fingers?: THREE.Group[]
  grip?: number
}

/** 0 = open spread hand, 1 = fist. Thumb curls less. */
export function setGrip(limb: Limb, g: number, spread = 0) {
  if (!limb.fingers) return
  limb.grip = g
  const n = limb.fingers.length
  limb.fingers.forEach((f, i) => {
    const thumb = i === n - 1
    const curl = thumb ? g * 0.9 : g * 1.9
    f.rotation.x = curl
    const seg = f.children[1] as THREE.Object3D | undefined
    if (seg) seg.rotation.x = thumb ? g * 0.5 : g * 1.4
    if (!thumb) f.rotation.z = f.userData.baseZ * (1 + spread * 0.8 - g * 0.6)
  })
}

export function buildArm(len: number, r: number, mat: THREE.Material, handMat: THREE.Material, side: number, q: Quality): Limb {
  const root = new THREE.Group()
  const upper = new THREE.Mesh(capsule(len * 0.5, r, q), mat)
  root.add(upper)
  const mid = new THREE.Group(); mid.position.y = -len * 0.5
  root.add(mid)
  const lower = new THREE.Mesh(capsule(len * 0.5, r * 0.92, q), mat)
  mid.add(lower)
  const hand = new THREE.Group(); hand.position.y = -len * 0.5 - r * 0.3
  // cartoon hand: soft cupped palm, three chubby two-segment fingers and a thumb
  const palm = new THREE.Mesh(new THREE.SphereGeometry(r * 1.75, segs(q, 16), segs(q, 12)), handMat)
  palm.scale.set(1.05, 1.0, 0.72); palm.position.y = -r * 1.1
  hand.add(palm)
  const fingers: THREE.Group[] = []
  const fr = r * 0.58, fl = r * 1.0
  const fseg = (l: number, rr: number) => {
    const g = new THREE.CapsuleGeometry(rr, l, 3, segs(q, 8))
    g.translate(0, -l / 2, 0)
    return g
  }
  for (let i = 0; i < 4; i++) {
    const thumb = i === 3
    const f = new THREE.Group()
    if (thumb) {
      f.position.set(-side * r * 1.45, -r * 0.9, r * 0.55)
      f.rotation.set(0, 0, side * 0.75)
    } else {
      const x = (i - 1) * r * 1.05
      f.position.set(x * side, -r * 2.2, r * 0.12)
      f.userData.baseZ = (i - 1) * -0.16 * side
      f.rotation.z = f.userData.baseZ
    }
    const s1 = new THREE.Mesh(fseg(thumb ? fl * 0.7 : fl * (i === 1 ? 1.1 : 0.95), thumb ? fr * 1.1 : fr), handMat)
    f.add(s1)
    const j = new THREE.Group(); j.position.y = -(thumb ? fl * 0.7 : fl * (i === 1 ? 1.1 : 0.95))
    const s2 = new THREE.Mesh(fseg(fl * 0.6, (thumb ? fr * 1.05 : fr) * 0.95), handMat)
    j.add(s2)
    f.add(j)
    s1.castShadow = s2.castShadow = true
    hand.add(f)
    fingers.push(f)
  }
  hand.scale.setScalar(1.45)
  mid.add(hand)
  for (const m of [upper, lower, palm]) m.castShadow = true
  const limb: Limb = { root, mid, end: hand, fingers }
  setGrip(limb, 0.35)
  return limb
}

export function buildLeg(len: number, r: number, mat: THREE.Material, shoeMat: THREE.Material, q: Quality): Limb {
  const root = new THREE.Group()
  const upper = new THREE.Mesh(capsule(len * 0.5, r, q), mat)
  root.add(upper)
  const mid = new THREE.Group(); mid.position.y = -len * 0.5
  root.add(mid)
  const lower = new THREE.Mesh(capsule(len * 0.5, r * 0.95, q), mat)
  mid.add(lower)
  const foot = new THREE.Group(); foot.position.y = -len * 0.5
  // chunky cute sneaker: rounded upper, cream sole, ankle cuff and a toe cap
  const shoe = new THREE.Mesh(new THREE.SphereGeometry(r * 2.3, segs(q, 20), segs(q, 12), 0, Math.PI * 2, 0, Math.PI * 0.55), shoeMat)
  shoe.scale.set(1, 0.95, 1.5)
  shoe.position.set(0, -r * 0.55, r * 1.1)
  const soleMat = new THREE.MeshStandardMaterial({ color: 0xfff3dc, roughness: 0.6 })
  const sole = new THREE.Mesh(new THREE.CylinderGeometry(r * 2.38, r * 2.3, r * 0.6, segs(q, 20)), soleMat)
  sole.scale.set(1, 1, 1.5); sole.position.set(0, -r * 0.62, r * 1.1)
  const cuff = new THREE.Mesh(new THREE.TorusGeometry(r * 1.15, r * 0.38, 8, segs(q, 16)), soleMat)
  cuff.rotation.x = Math.PI / 2; cuff.position.y = r * 0.9
  const cap = new THREE.Mesh(new THREE.SphereGeometry(r * 1.2, segs(q, 12), 8, 0, Math.PI * 2, 0, Math.PI / 2), soleMat)
  cap.scale.set(1.2, 0.6, 0.9); cap.position.set(0, -r * 0.45, r * 2.8); cap.rotation.x = 0.5
  foot.add(shoe, sole, cuff, cap)
  mid.add(foot)
  for (const m of [upper, lower, shoe, sole]) m.castShadow = true
  return { root, mid, end: foot }
}

// ───────────────────────────────── rig ─────────────────────────────────

export interface RigConfig {
  id: CharacterId
  q: Quality
  /** body group, pivot at the bottom of the body, facing +z */
  body: THREE.Object3D
  /** total body height (excluding legs) */
  bodyHeight: number
  /** face placement relative to body pivot */
  face: FaceOpts & { y: number; z: number; tiltX?: number }
  lidColor: THREE.ColorRepresentation
  arms?: { y: number; x: number; z?: number; len: number; r: number; mat: THREE.Material; handMat?: THREE.Material; rest?: number } | null
  legs?: { x: number; len: number; r: number; mat: THREE.Material; shoeMat: THREE.Material; z?: number } | null
  /** materials that respond to setCooked */
  cookable?: CookableMaterial[]
  idle?: { bob?: number; speed?: number; sway?: number; squash?: number; armSwing?: number }
  /** personality hook run every frame after the base rig */
  onUpdate?: (rig: BaseRig, t: number, dt: number) => void
  /** extra per-character response to cooking (e.g. wilt leaves) */
  onCooked?: (amount: number) => void
  /** optional tuft of hair strands on top of the head (springy) */
  hair?: { y: number; z?: number; count?: number; length?: number; color?: THREE.ColorRepresentation; thickness?: number; curl?: number; spread?: number }
  /** objects (leaves, fronds, stems…) that get springy follow-through when the body moves; strength ~0.5–1.5 */
  springy?: { obj: THREE.Object3D; strength?: number }[]
}

type Pose = {
  y: number; squash: number; yaw: number; roll: number; pitch: number
  aL: [number, number, number]; aR: [number, number, number] // shoulder z, shoulder x, elbow
  lL: [number, number]; lR: [number, number] // hip x, knee
  /** hand grip (0 open … 1 fist), -1 = leave idle value; spread for waving */
  gL: number; gR: number; spread: number
}
const zeroPose = (): Pose => ({ y: 0, squash: 0, yaw: 0, roll: 0, pitch: 0, aL: [0, 0, 0], aR: [0, 0, 0], lL: [0, 0], lR: [0, 0], gL: -1, gR: -1, spread: 0 })

const ease = {
  out: (x: number) => 1 - Math.pow(1 - x, 3),
  inOut: (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  bell: (x: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, x))),
  /** fast rise, hold, fall (for raised arms etc.) */
  hold: (x: number, a = 0.18, b = 0.82) => (x < a ? ease.out(x / a) : x > b ? 1 - ease.inOut((x - b) / (1 - b)) : 1),
}
const clamp01 = (x: number) => Math.min(1, Math.max(0, x))

const ACTIONS: Record<Action, { dur: number; expr?: Expression; f: (u: number, p: Pose, rig: BaseRig) => void }> = {
  wave: {
    dur: 2.2, expr: 'happy',
    f: (u, p) => {
      const h = ease.hold(u, 0.15, 0.85)
      p.aR = [2.5 * h, 0.2 * h, 0.6 * h + Math.sin(u * 22) * 0.45 * h]
      p.roll = -0.06 * h; p.y = 0.02 * Math.sin(u * 22) * h
      p.gR = 0; p.spread = h;
    },
  },
  jump: {
    dur: 1.1, expr: 'excited',
    f: (u, p) => {
      // anticipation squash → stretch launch → air → land squash → settle
      if (u < 0.22) { const k = ease.out(u / 0.22); p.squash = -0.18 * k; p.y = -0.05 * k; p.aL = [0.3 * k, 0, 0.4 * k]; p.aR = [0.3 * k, 0, 0.4 * k]; p.lL = [-0.5 * k, 1 * k]; p.lR = [-0.5 * k, 1 * k] }
      else if (u < 0.72) { const k = (u - 0.22) / 0.5; p.y = Math.sin(Math.PI * k) * 0.75; p.squash = 0.16 * (1 - k) - 0.02; p.aL = [2.6, 0, 0.3]; p.aR = [2.6, 0, 0.3]; p.lL = [0.4, 0.7]; p.lR = [-0.3, 0.9] }
      else { const k = (u - 0.72) / 0.28; p.squash = -0.2 * Math.sin(Math.PI * Math.min(1, k * 1.3)) * (1 - k * 0.6); p.y = -0.04 * ease.bell(k); p.aL = [0.6 * (1 - k), 0, 0]; p.aR = [0.6 * (1 - k), 0, 0] }
      p.gL = 0.2; p.gR = 0.2; p.spread = 0.5;
    },
  },
  bounce: {
    dur: 1.6, expr: 'happy',
    f: (u, p) => {
      const b = Math.abs(Math.sin(u * Math.PI * 3)) * (1 - u * 0.5)
      p.y = b * 0.22; p.squash = (b < 0.15 ? -0.12 : 0.06) * (1 - u)
      p.aL = [0.8 + b * 0.6, 0, 0.2]; p.aR = [0.8 + b * 0.6, 0, 0.2]
    },
  },
  spin: {
    dur: 1.3, expr: 'excited',
    f: (u, p) => {
      p.yaw = ease.inOut(u) * Math.PI * 2; p.y = ease.bell(u) * 0.25
      p.aL = [1.4 * ease.bell(u), 0, 0]; p.aR = [1.4 * ease.bell(u), 0, 0]; p.squash = 0.06 * ease.bell(u)
    },
  },
  think: {
    dur: 2.4, expr: 'thinking',
    f: (u, p) => {
      const h = ease.hold(u)
      p.aR = [0.9 * h, -0.9 * h, 2.2 * h]; p.roll = 0.1 * h * Math.sin(u * 6)
      p.pitch = -0.08 * h
      p.gR = 0.75 * h;
    },
  },
  talk: {
    dur: 2.0, expr: 'talking',
    f: (u, p) => {
      const h = ease.hold(u, 0.1, 0.9)
      p.aR = [0.7 * h + Math.sin(u * 9) * 0.25 * h, 0.3 * h, 0.9 * h]
      p.aL = [0.3 * h + Math.sin(u * 7 + 1) * 0.15 * h, 0.2 * h, 0.6 * h]
      p.y = Math.abs(Math.sin(u * 9)) * 0.015
      p.gR = 0.15; p.spread = 0.4 * h;
    },
  },
  surprise: {
    dur: 1.2, expr: 'surprised',
    f: (u, p) => {
      const k = u < 0.15 ? ease.out(u / 0.15) : 1 - ease.inOut(clamp01((u - 0.6) / 0.4))
      p.y = 0.12 * (u < 0.3 ? ease.bell(u / 0.3) : 0); p.squash = 0.14 * k * (u < 0.3 ? 1 : 0.4)
      p.aL = [2.2 * k, 0.4 * k, 1.2 * k]; p.aR = [2.2 * k, 0.4 * k, 1.2 * k]; p.pitch = 0.1 * k
      p.gL = 0; p.gR = 0; p.spread = k;
    },
  },
  eat: {
    dur: 2.4, expr: 'happy',
    f: (u, p, rig) => {
      const h = ease.hold(u, 0.2, 0.8)
      p.aR = [0.7 * h, -1.2 * h, 2.4 * h]; p.aL = [0.5 * h, -1.0 * h, 2.2 * h]
      const chew = u > 0.3 && u < 0.85 ? Math.abs(Math.sin(u * 30)) : 0
      rig.face.talk = chew
      p.squash = -0.03 * chew
      p.gR = 0.85; p.gL = 0.7;
    },
  },
  cheer: {
    dur: 1.8, expr: 'excited',
    f: (u, p) => {
      const b = Math.abs(Math.sin(u * Math.PI * 2))
      p.aL = [2.8, 0, 0.2 + Math.sin(u * 18) * 0.2]; p.aR = [2.8, 0, 0.2 + Math.sin(u * 18 + 1) * 0.2]
      p.y = b * 0.2; p.squash = 0.05 * b
      const h = ease.hold(u, 0.1, 0.9)
      p.aL = p.aL.map((v) => v * h) as [number, number, number]; p.aR = p.aR.map((v) => v * h) as [number, number, number]
      p.gL = 0.05; p.gR = 0.05; p.spread = 0.8;
    },
  },
  shy: {
    dur: 2.2, expr: 'smile',
    f: (u, p) => {
      const h = ease.hold(u)
      p.aL = [0.6 * h, -0.7 * h, 2.0 * h]; p.aR = [0.6 * h, -0.7 * h, 2.0 * h]
      p.roll = 0.15 * h * Math.sin(u * 5); p.yaw = -0.3 * h; p.pitch = 0.1 * h
      p.gL = 0.6; p.gR = 0.6;
    },
  },
  nod: {
    dur: 1.0, expr: 'smile',
    f: (u, p) => { p.pitch = Math.sin(u * Math.PI * 4) * 0.12 * (1 - u) },
  },
  shake: {
    dur: 1.0, expr: 'determined',
    f: (u, p) => { p.yaw = Math.sin(u * Math.PI * 5) * 0.3 * (1 - u) },
  },
  dance: {
    dur: 3.0, expr: 'happy',
    f: (u, p) => {
      const b = u * Math.PI * 8
      p.roll = Math.sin(b * 0.5) * 0.15; p.y = Math.abs(Math.sin(b)) * 0.1
      p.aL = [1.6 + Math.sin(b) * 0.6, 0, 0.8]; p.aR = [1.6 - Math.sin(b) * 0.6, 0, 0.8]
      p.lL = [Math.max(0, Math.sin(b * 0.5)) * 0.6, Math.max(0, Math.sin(b * 0.5)) * 0.8]
      p.lR = [Math.max(0, -Math.sin(b * 0.5)) * 0.6, Math.max(0, -Math.sin(b * 0.5)) * 0.8]
      const h = ease.hold(u, 0.08, 0.92)
      p.aL = p.aL.map((v) => v * h) as [number, number, number]; p.aR = p.aR.map((v) => v * h) as [number, number, number]
    },
  },
  flex: {
    dur: 2.0, expr: 'determined',
    f: (u, p) => {
      const h = ease.hold(u)
      p.aL = [1.5 * h, 0.2 * h, 2.6 * h]; p.aR = [1.5 * h, 0.2 * h, 2.6 * h]
      p.squash = 0.06 * h + Math.sin(u * 20) * 0.01 * h
      p.gL = 1; p.gR = 1;
    },
  },
  cry: {
    dur: 2.6, expr: 'dramatic',
    f: (u, p, rig) => {
      const h = ease.hold(u)
      p.aL = [0.8 * h, -1.0 * h, 2.3 * h]; p.aR = [0.8 * h, -1.0 * h, 2.3 * h]
      p.roll = Math.sin(u * 20) * 0.03 * h; p.pitch = 0.08 * h
      rig.face.cry(u < 0.9)
      p.gL = 0.8; p.gR = 0.8;
    },
  },
  sneeze: {
    dur: 1.6, expr: 'surprised',
    f: (u, p) => {
      if (u < 0.6) { const k = ease.inOut(u / 0.6); p.pitch = -0.25 * k; p.squash = 0.1 * k }
      else { const k = (u - 0.6) / 0.4; p.pitch = 0.3 * ease.bell(k * 1.2) - 0.25 * (1 - Math.min(1, k * 4)); p.squash = -0.15 * ease.bell(k) }
    },
  },
}

export class BaseRig implements VeggieRig {
  id: CharacterId
  root = new THREE.Group()
  /** carries hips (vertical motion of the whole upper body) */
  hips = new THREE.Group()
  /** squash/stretch + rotations pivot (bottom of body) */
  pivot = new THREE.Group()
  body: THREE.Object3D
  face: Face
  arms: Limb[] = []
  legs: Limb[] = []
  height: number
  faceY: number
  state: RigState = { lookAt: null, lookWeight: 1, energy: 1, talking: false }
  shadow: THREE.Mesh
  /** extra pose offsets that personality code / scenes can write each frame */
  extra = zeroPose()
  cfg: RigConfig
  private action: { a: Action; t0: number; dur: number } | null = null
  private exprHold = 0
  private baseExpr: Expression = 'smile'
  private nextBlink = 1.5
  private blinkT = -1
  private time = 0
  private cooked = 0
  private yawSmoothed = 0
  private pitchSmoothed = 0
  private tmpV = new THREE.Vector3()
  private tmpQ = new THREE.Quaternion()
  /** springy follow-through objects: base rotation + spring state */
  private springs: { obj: THREE.Object3D; k: number; base: THREE.Euler; ax: number; az: number; vx: number; vz: number; ph: number }[] = []
  private prevY = 0
  private prevRoll = 0
  private prevYaw = 0
  private gripL = 0.35
  private gripR = 0.35

  constructor(cfg: RigConfig) {
    this.cfg = cfg
    this.id = cfg.id
    this.body = cfg.body
    const legLen = cfg.legs ? cfg.legs.len + cfg.legs.r * 1.2 : 0
    this.height = legLen + cfg.bodyHeight
    this.root.add(this.hips)
    this.hips.position.y = legLen
    this.hips.add(this.pivot)
    this.pivot.add(cfg.body)
    cfg.body.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true } })

    // auto-fit the face onto the body surface: raycast from the front at the face height
    fitFaceToBody(cfg)
    this.face = new Face(cfg.face)
    this.face.setLidColor(cfg.lidColor)
    this.face.group.position.set(0, cfg.face.y, cfg.face.z)
    this.face.group.rotation.x = cfg.face.tiltX ?? 0
    this.pivot.add(this.face.group)
    this.faceY = legLen + cfg.face.y

    if (cfg.arms) {
      const A = cfg.arms
      for (const side of [-1, 1]) {
        const arm = buildArm(A.len, A.r, A.mat, A.handMat ?? A.mat, side, cfg.q)
        arm.root.position.set(side * A.x, A.y, A.z ?? 0)
        this.pivot.add(arm.root)
        this.arms.push(arm)
      }
    }
    if (cfg.legs) {
      const L = cfg.legs
      for (const side of [-1, 1]) {
        const leg = buildLeg(L.len, L.r, L.mat, L.shoeMat, cfg.q)
        leg.root.position.set(side * L.x, legLen + L.r * 0.4, L.z ?? 0)
        this.root.add(leg.root)
        this.legs.push(leg)
      }
    }
    if (cfg.hair) this.buildHair(cfg.hair)
    for (const sp of cfg.springy ?? []) this.addSpringy(sp.obj, sp.strength)
    this.shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ map: blobShadowTexture(), transparent: true, depthWrite: false }),
    )
    this.shadow.rotation.x = -Math.PI / 2
    this.shadow.position.y = 0.005
    const sw = Math.max(cfg.bodyHeight * 0.9, 0.8)
    this.shadow.scale.set(sw, sw * 0.8, 1)
    this.shadow.renderOrder = -1
    this.root.add(this.shadow)
    this.setExpression('smile')
    this.nextBlink = 1 + rand(this.id.length) * 3
  }

  /** register an object for springy follow-through (leaves, fronds, hair, stems) */
  addSpringy(obj: THREE.Object3D, strength = 1) {
    this.springs.push({ obj, k: strength, base: obj.rotation.clone(), ax: 0, az: 0, vx: 0, vz: 0, ph: rand(this.springs.length + 3) * 6.28 })
  }

  private buildHair(h: NonNullable<RigConfig['hair']>) {
    const n = h.count ?? 5, L = h.length ?? 0.22, th = h.thickness ?? 0.018
    const mat = skin(h.color ?? 0x3b7d2c, { roughness: 0.55, sheen: 0.6, sheenColor: 0xeaffd0, detail: 0, rim: 0.25 })
    const tuft = new THREE.Group()
    tuft.position.set(0, h.y, h.z ?? 0)
    for (let i = 0; i < n; i++) {
      const a = (i / Math.max(1, n - 1) - 0.5) * (h.spread ?? 1.6)
      const len = L * (0.75 + 0.5 * rand(i + 7) ) * (1 - Math.abs(a) * 0.25)
      const c = h.curl ?? 0.6
      const pts = [0, 0.33, 0.66, 1].map((u) => new THREE.Vector3(
        Math.sin(a) * len * u + Math.sin(a) * c * len * u * u * 0.6,
        len * u - c * len * u * u * 0.45,
        Math.cos(a) * len * 0.15 * u + (rand(i) - 0.5) * 0.06 * u,
      ))
      const strand = new THREE.Mesh(taperTube(pts, th, th * 0.25, 6, 10), mat)
      const piv = new THREE.Group()
      piv.add(strand)
      tuft.add(piv)
      this.addSpringy(piv, 1.4)
    }
    this.pivot.add(tuft)
  }

  setExpression(e: Expression, hold = 0) {
    if (hold > 0) this.exprHold = hold
    else this.baseExpr = e
    this.face.setExpression(e)
  }

  play(a: Action) {
    const A = ACTIONS[a]
    this.action = { a, t0: this.time, dur: A.dur }
    if (A.expr) this.setExpression(A.expr, A.dur)
    return A.dur
  }

  get playing() { return this.action?.a ?? null }

  setCooked(amount: number) {
    this.cooked = amount
    for (const m of this.cfg.cookable ?? []) {
      m.color.copy(m.userData.raw).lerp(m.userData.cooked, amount)
      m.roughness = THREE.MathUtils.lerp(m.userData.rawRough, Math.max(0.15, m.userData.rawRough - 0.25), amount)
      m.clearcoat = Math.max(m.clearcoat, amount * 0.6)
    }
    this.cfg.onCooked?.(amount)
  }

  update(t: number, dt: number) {
    this.time = t
    const cfg = this.cfg
    const I = { bob: 0.025, speed: 2.2, sway: 0.04, squash: 0.025, armSwing: 0.12, ...cfg.idle }
    const E = this.state.energy
    const p = zeroPose()
    // idle life: breathing squash, gentle bob and sway, relaxed arms
    const ph = t * I.speed
    p.y = Math.max(0, Math.sin(ph)) * I.bob * E
    p.squash = Math.sin(ph * 2) * I.squash * E * 0.5
    p.roll = Math.sin(ph * 0.5) * I.sway * E
    const swing = Math.sin(ph * 0.5) * I.armSwing * E
    const rest = cfg.arms?.rest ?? 0.35
    p.aL = [rest + swing, 0.05, 0.25]
    p.aR = [rest - swing, 0.05, 0.25]
    // soft knees that give with the breathing bob
    const knee = Math.max(0, -Math.sin(ph)) * 0.12 * E
    p.lL = [knee * 0.6, knee]; p.lR = [knee * 0.6, knee]

    // action overlay
    if (this.action) {
      const u = (t - this.action.t0) / this.action.dur
      if (u >= 1) { this.action = null; this.face.talk = 0; this.face.cry(false) }
      else {
        const ap = zeroPose()
        ACTIONS[this.action.a].f(u, ap, this)
        // blend action pose over idle; arms replaced when action uses them
        p.y += ap.y; p.squash += ap.squash; p.yaw += ap.yaw; p.roll += ap.roll; p.pitch += ap.pitch
        if (ap.aL.some((v) => v !== 0)) p.aL = [rest * 0.3 + ap.aL[0], ap.aL[1], ap.aL[2]]
        if (ap.aR.some((v) => v !== 0)) p.aR = [rest * 0.3 + ap.aR[0], ap.aR[1], ap.aR[2]]
        if (ap.lL[0] || ap.lL[1] || ap.lR[0] || ap.lR[1]) { p.lL = ap.lL; p.lR = ap.lR }
        p.gL = ap.gL; p.gR = ap.gR; p.spread = ap.spread
      }
    }
    // expression hold timer
    if (this.exprHold > 0) {
      this.exprHold -= dt
      if (this.exprHold <= 0) this.face.setExpression(this.state.talking ? 'talking' : this.baseExpr)
    }
    // talking in chat
    if (this.state.talking) {
      this.face.talk = Math.max(this.face.talk, 1)
      if (!this.action) { p.aR = [0.6 + Math.sin(t * 5) * 0.2, 0.25, 0.8]; p.y += Math.abs(Math.sin(t * 9)) * 0.01 }
    } else if (!this.action || this.action.a !== 'eat') this.face.talk = 0

    // extra (scene-driven)
    const X = this.extra
    p.y += X.y; p.squash += X.squash; p.yaw += X.yaw; p.roll += X.roll; p.pitch += X.pitch
    for (let i = 0; i < 3; i++) { p.aL[i] += X.aL[i]; p.aR[i] += X.aR[i] }
    p.lL[0] += X.lL[0]; p.lL[1] += X.lL[1]; p.lR[0] += X.lR[0]; p.lR[1] += X.lR[1]

    // look-at: turn the body a little, eyes the rest
    let lookYaw = 0, lookPitch = 0
    const la = this.state.lookAt
    if (la) {
      this.root.updateWorldMatrix(true, false)
      const local = this.tmpV.copy(la)
      this.root.worldToLocal(local)
      local.y -= this.faceY
      lookYaw = Math.atan2(local.x, Math.max(0.3, local.z))
      lookPitch = -Math.atan2(local.y, Math.hypot(local.x, local.z))
      lookYaw = THREE.MathUtils.clamp(lookYaw, -1.2, 1.2) * this.state.lookWeight
      lookPitch = THREE.MathUtils.clamp(lookPitch, -0.6, 0.6) * this.state.lookWeight
    }
    const kk = 1 - Math.exp(-dt * 6)
    this.yawSmoothed += (lookYaw - this.yawSmoothed) * kk
    this.pitchSmoothed += (lookPitch - this.pitchSmoothed) * kk
    this.face.lookT.set(
      THREE.MathUtils.clamp(this.yawSmoothed * 1.6, -1, 1),
      THREE.MathUtils.clamp(-this.pitchSmoothed * 1.8, -1, 1),
    )

    // apply
    const cookedSag = this.cooked * 0.08
    this.hips.position.y = (cfg.legs ? cfg.legs.len + cfg.legs.r * 1.2 : 0) + p.y
    const sq = p.squash - cookedSag
    this.pivot.scale.set(1 - sq * 0.5, 1 + sq, 1 - sq * 0.5)
    this.pivot.rotation.set(p.pitch + this.pitchSmoothed * 0.25, p.yaw + this.yawSmoothed * 0.45, p.roll)
    this.arms.forEach((arm, i) => {
      const side = i === 0 ? -1 : 1
      const a = i === 0 ? p.aL : p.aR
      arm.root.rotation.set(-a[1], 0, side * a[0])
      arm.mid.rotation.set(-a[2] * 0.3, 0, side * a[2] * 0.6)
    })
    this.legs.forEach((leg, i) => {
      const l = i === 0 ? p.lL : p.lR
      leg.root.rotation.x = -l[0]
      leg.mid.rotation.x = l[1]
      // keep the foot flat-ish
      leg.end.rotation.x = -(l[1] - l[0]) * 0.6
    })
    // hands: ease toward the action grip (or a relaxed idle grip with a tiny breathing curl)
    const idleGrip = 0.35 + Math.sin(t * 1.3 + 1) * 0.05
    const gk = 1 - Math.exp(-dt * 14)
    this.gripL += ((p.gL >= 0 ? p.gL : idleGrip) - this.gripL) * gk
    this.gripR += ((p.gR >= 0 ? p.gR : idleGrip) - this.gripR) * gk
    if (this.arms[0]) setGrip(this.arms[0], this.gripL, p.gL >= 0 ? p.spread : 0)
    if (this.arms[1]) setGrip(this.arms[1], this.gripR, p.gR >= 0 ? p.spread : 0)
    // springy follow-through: driven by vertical velocity and roll/yaw changes
    if (this.springs.length && dt > 0) {
      const vy = (this.hips.position.y - this.prevY) / dt
      const vr = (this.pivot.rotation.z - this.prevRoll) / dt
      const vyaw = (this.pivot.rotation.y - this.prevYaw) / dt
      for (const sp of this.springs) {
        const fx = -vy * 0.9 * sp.k + Math.sin(t * 1.7 + sp.ph) * 0.4 * sp.k
        const fz = -vr * 0.6 * sp.k - vyaw * 0.25 * sp.k + Math.sin(t * 1.3 + sp.ph * 2) * 0.3 * sp.k
        sp.vx += (fx - sp.ax * 60) * dt - sp.vx * 7 * dt
        sp.vz += (fz - sp.az * 60) * dt - sp.vz * 7 * dt
        sp.ax = THREE.MathUtils.clamp(sp.ax + sp.vx * dt, -0.5, 0.5)
        sp.az = THREE.MathUtils.clamp(sp.az + sp.vz * dt, -0.5, 0.5)
        sp.obj.rotation.set(sp.base.x + sp.ax, sp.base.y, sp.base.z + sp.az)
      }
    }
    this.prevY = this.hips.position.y; this.prevRoll = this.pivot.rotation.z; this.prevYaw = this.pivot.rotation.y
    // shadow shrinks as the character leaves the ground
    const s = 1 / (1 + p.y * 1.5)
    this.shadow.scale.x = this.shadow.scale.y / 0.8 * 1
    const sw = Math.max(cfg.bodyHeight * 0.9, 0.8) * s
    this.shadow.scale.set(sw, sw * 0.8, 1)
    ;(this.shadow.material as THREE.MeshBasicMaterial).opacity = s

    // blink
    if (this.blinkT < 0 && t > this.nextBlink) this.blinkT = 0
    if (this.blinkT >= 0) {
      this.blinkT += dt
      this.face.blink = ease.bell(this.blinkT / 0.16)
      if (this.blinkT > 0.16) {
        this.blinkT = -1; this.face.blink = 0
        this.nextBlink = t + 1.6 + Math.random() * 3.4
        if (Math.random() < 0.18) this.nextBlink = t + 0.22 // double blink
      }
    }
    this.face.update(dt, t)
    cfg.onUpdate?.(this, t, dt)
    void this.tmpQ
  }

  dispose() {
    this.root.traverse((o) => {
      const m = o as THREE.Mesh
      if (m.isMesh) {
        m.geometry.dispose()
        const mats = Array.isArray(m.material) ? m.material : [m.material]
        mats.forEach((x) => x.dispose())
      }
    })
  }
}

/**
 * Raycasts the body from the front so the face sits ON the skin (z) and wraps with the
 * body's curvature, whatever the body shape. Set face.z to a number < 0 to skip fitting.
 */
function fitFaceToBody(cfg: RigConfig) {
  if (cfg.face.z < 0) { cfg.face.z = -cfg.face.z; return }
  cfg.body.updateMatrixWorld(true)
  const meshes: THREE.Object3D[] = []
  cfg.body.traverse((o) => { if ((o as THREE.Mesh).isMesh && !o.userData.noFace) meshes.push(o) })
  const rc = new THREE.Raycaster()
  const hit = (x: number, y: number) => {
    rc.set(new THREE.Vector3(x, y, 10), new THREE.Vector3(0, 0, -1))
    const h = rc.intersectObjects(meshes, false)[0]
    return h ? h.point.z : null
  }
  const y = cfg.face.y
  const z0 = hit(0, y)
  if (z0 === null) return
  const sc = cfg.face.scale ?? 1
  const ex = (cfg.face.eyeSpacing ?? 0.13) * sc
  const zs = [hit(-ex, y), hit(ex, y)].filter((v): v is number => v !== null)
  const z1 = zs.length ? Math.min(...zs) : z0
  // wrap in face-local units: z = -wrap * x^2 * 2  (x in local units = ex / sc)
  const xl = ex / sc
  const wrapLocal = Math.max(0, (z0 - z1) / sc / (2 * xl * xl))
  cfg.face.wrap = Math.min(3, wrapLocal)
  // vertical curvature: tilt the face so the mouth (below) and brows (above) stay on the skin
  const dy = Math.abs(cfg.face.mouthY ?? -0.12) * sc
  const zm = hit(0, y - dy), zt = hit(0, y + dy)
  if (cfg.face.tiltX === undefined && zm !== null && zt !== null) {
    cfg.face.tiltX = Math.atan2(zt - zm, 2 * dy) * 0.9
  }
  cfg.face.z = z0 - 0.012 * sc
}

export function createRig(cfg: RigConfig) {
  return new BaseRig(cfg)
}

/** convenience: shared stem-green limb + darker shoe materials */
export function limbMats(color: THREE.ColorRepresentation = 0x3e9b3a, shoe: THREE.ColorRepresentation = 0x2f6d2a) {
  return {
    limb: skin(color, { roughness: 0.55, detail: 0.15, sheen: 0.3, sheenColor: 0xd8ffc8 }),
    hand: skin(new THREE.Color(color).offsetHSL(0, 0, 0.04), { roughness: 0.5, detail: 0.1 }),
    shoe: skin(shoe, { roughness: 0.4, clearcoat: 0.6, detail: 0 }),
  }
}
