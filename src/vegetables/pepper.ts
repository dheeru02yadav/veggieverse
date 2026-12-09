import * as THREE from 'three'
import { createRig, lathe, limbMats, segs, skin, smoothProfile } from './kit'
import type { Quality } from './types'
import { cappedTube, deform, fitFace, merge, paint, smoothstep, V } from './parts/b-helpers'

export type PepperColor = 'yellow' | 'green' | 'red' | 'orange'
const PALETTE: Record<PepperColor, { base: number; groove: number; light: number; cooked: number; lid: number }> = {
  yellow: { base: 0xffb300, groove: 0xd97a00, light: 0xffd42a, cooked: 0xd9a060, lid: 0xffc21a },
  green: { base: 0x2f9e2a, groove: 0x166b18, light: 0x7fd65a, cooked: 0x7a8a40, lid: 0x2f9e2a },
  red: { base: 0xe0201a, groove: 0x8f0c0a, light: 0xff6a4a, cooked: 0xb06048, lid: 0xe0201a },
  orange: { base: 0xff8a12, groove: 0xc95200, light: 0xffc060, cooked: 0xc98050, lid: 0xff8a12 },
}

/** Bella the Bell Pepper — blocky, four-lobed and very glossy; cheerful, with a pink bow on her stem. */
export function buildPepper(q: Quality, color: PepperColor = 'yellow') {
  const C = PALETTE[color]
  const body = new THREE.Group()
  const H = 1.28
  const lobeOf = (a: number) => Math.pow(Math.abs(Math.cos(2 * a)), 0.55) // 1 on a lobe, 0 in a groove
  const profile = smoothProfile([
    [0, 0.07], [0.2, 0.025], [0.44, 0.05], [0.6, 0.17], [0.665, 0.42], [0.665, 0.74],
    [0.68, 1.0], [0.64, 1.17], [0.5, 1.275], [0.3, 1.285], [0.17, 1.22], [0, 1.19],
  ], segs(q, 72))
  const geo = lathe(profile, segs(q, 128), (a, y, r) => {
    const L = lobeOf(a)
    const top = smoothstep(0.95, 1.22, y)
    return r * (0.9 + 0.12 * L - 0.06 * top * (1 - L) + 0.03 * top * L)
  })
  // the four "feet" at the bottom: lobes bulge down, grooves tuck up
  deform(geo, (p) => {
    const a = Math.atan2(p.x, p.z)
    const L = lobeOf(a)
    const hr = Math.hypot(p.x, p.z)
    const bot = 1 - smoothstep(0.0, 0.3, p.y)
    p.y += bot * (0.07 * (1 - L) - 0.03 * L) * smoothstep(0.05, 0.4, hr)
  })
  const base = new THREE.Color(C.base), groove = new THREE.Color(C.groove), light = new THREE.Color(C.light), stemTint = new THREE.Color(0x9cbf2a)
  paint(geo, (p, _i, c) => {
    const L = lobeOf(Math.atan2(p.x, p.z))
    c.copy(base).lerp(groove, Math.pow(1 - L, 2.5) * 0.7).lerp(light, L * 0.25 * smoothstep(0.3, 0.9, p.y / H))
    if (color !== 'green') c.lerp(stemTint, (1 - smoothstep(0.08, 0.3, Math.hypot(p.x, p.z))) * smoothstep(1.1, 1.2, p.y) * 0.7)
  })
  const skinMat = skin(0xffffff, { roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.03, vertexColors: true, detail: 0.05, rim: 0.2, cooked: C.cooked })
  body.add(new THREE.Mesh(geo, skinMat))

  // green cap (five rounded lobes) nested in the top dimple + a thick curved stem
  const green = skin(0x2f8a2a, { roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.15, sheen: 0.3, sheenColor: 0xd8ffb0, detail: 0.08, cooked: 0x5f6a2a })
  const capGeo = lathe(smoothProfile([[0, 0.05], [0.12, 0.045], [0.2, 0.02], [0.235, -0.025], [0.2, -0.05], [0, -0.05]], 14), segs(q, 60),
    (a, _y, r) => r * (0.78 + 0.22 * Math.pow(Math.abs(Math.cos(2.5 * a)), 0.7)))
  const stemGeo = cappedTube([V(0, 0, 0), V(0, 0.1, 0), V(0.04, 0.19, 0.01), V(0.13, 0.24, 0.03)], 0.068, 0.048, segs(q, 14), 20)
  const top = new THREE.Group()
  top.position.y = 1.2
  const cap = new THREE.Mesh(capGeo, green)
  const stemPivot = new THREE.Group()
  const stem = new THREE.Mesh(stemGeo, green)
  stemPivot.add(stem)
  // Bella's accent: a pink polka-free bow tied round the stem
  const bowMat = skin(0xff5c93, { roughness: 0.35, clearcoat: 0.7, clearcoatRoughness: 0.2, sheen: 0.5, sheenColor: 0xffd0e0, detail: 0, rim: 0.3 })
  const loop = (side: number) => {
    const g = new THREE.SphereGeometry(0.075, 16, 12)
    g.scale(1.25, 0.8, 0.45)
    g.translate(side * 0.085, 0, 0)
    g.rotateZ(side * 0.25)
    return g
  }
  const tail = (side: number) => {
    const g = new THREE.CapsuleGeometry(0.022, 0.08, 3, 8)
    g.scale(1.4, 1, 0.5)
    g.translate(0, -0.05, 0); g.rotateZ(side * 0.5)
    return g
  }
  const bow = new THREE.Mesh(merge([loop(-1), loop(1), new THREE.SphereGeometry(0.035, 12, 10), tail(-1), tail(1)]), bowMat)
  bow.position.set(0, 0.12, 0.075)
  bow.rotation.x = -0.1
  bow.scale.setScalar(1.25)
  stemPivot.add(bow)
  for (const m of [cap, stem, bow]) m.userData.noFace = true
  top.add(cap, stemPivot)
  body.add(top)

  const L = limbMats(0x3f9a36, 0x2a6aa8)
  return createRig({
    id: 'pepper', q, body, bodyHeight: H + 0.25,
    face: fitFace(body, {
      y: 0.66, z: 0, scale: 1.22, eyeSpacing: 0.13, eyeSize: 0.08, eyeShape: [1, 1.12],
      iris: 0x2e7d32, lashes: true, brow: 0x8a4e00, browThickness: 0.011, cheek: 0xff6f6a, cheekOpacity: 0.5,
      lips: 0xe2483a, mouthWidth: 0.105, mouthY: -0.125,
    }),
    lidColor: C.lid,
    arms: { y: 0.66, x: 0.62, z: 0.02, len: 0.42, r: 0.036, mat: L.limb, handMat: L.hand, rest: 0.4 },
    legs: { x: 0.24, len: 0.27, r: 0.048, mat: L.limb, shoeMat: L.shoe },
    cookable: [skinMat, green],
    idle: { bob: 0.04, speed: 2.8, sway: 0.045, squash: 0.03, armSwing: 0.16 },
    springy: [{ obj: stemPivot, strength: 1.0 }],
    onUpdate: (_r, t) => {
      // cheerful: the bow perks up on the beat
      bow.scale.setScalar(1.25 * (1 + Math.max(0, Math.sin(t * 5.6)) * 0.06))
    },
  })
}

export { buildPepper as build }
