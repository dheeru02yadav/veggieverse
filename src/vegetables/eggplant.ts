import * as THREE from 'three'
import { createRig, fbm3, lathe, limbMats, segs, skin, smoothProfile } from './kit'
import type { Quality } from './types'
import { calyxGeometry, cappedTube, deform, paint, profileRadius, smoothstep, spiralPoints, V } from './parts/b-helpers'

/** Aubrey the Eggplant — glossy midnight-purple teardrop, elegant and calm, with a draping spiky calyx. */
export function buildEggplant(q: Quality) {
  const body = new THREE.Group()
  const H = 1.5
  const sy = H / 1.74, sr = 0.93
  const profile = smoothProfile(([
    [0, 0], [0.26, 0.025], [0.5, 0.15], [0.61, 0.38], [0.6, 0.62], [0.52, 0.9],
    [0.4, 1.15], [0.31, 1.37], [0.25, 1.55], [0.18, 1.69], [0, 1.74],
  ] as [number, number][]).map(([r, y]) => [r * sr, y * sy] as [number, number]), segs(q, 72))
  const surfR = profileRadius(profile)
  // gentle artistic lean: the neck curves to one side
  const lean = (p: THREE.Vector3) => {
    const k = p.y / H
    p.x += 0.13 * k * k * k - 0.02 * k
    p.z += -0.04 * k * k
  }
  const geo = lathe(profile, segs(q, 72), (a, y, r) => {
    const n = fbm3(Math.sin(a) * 1.2, y * 1.6, Math.cos(a) * 1.2, 3) * 0.012
    return r * (1 + n)
  })
  deform(geo, lean)
  // deep aubergine with a lighter violet belly and a pale lilac flush right under the calyx
  const deep = new THREE.Color(0x1c0526), mid = new THREE.Color(0x3f1157), lilac = new THREE.Color(0xa77fc6)
  paint(geo, (p, _i, c) => {
    const k = p.y / H
    c.copy(deep).lerp(mid, smoothstep(0.05, 0.45, k) * (1 - smoothstep(0.55, 0.8, k)) * 0.8)
    c.lerp(lilac, smoothstep(0.8, 0.95, k) * 0.35)
    const streak = fbm3(p.x * 2, p.y * 7, p.z * 2, 2) * 0.5 + 0.5
    c.multiplyScalar(0.92 + streak * 0.16)
  })
  const skinMat = skin(0xffffff, { roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.03, vertexColors: true, detail: 0.06, rim: 0.4, cooked: 0x9a7a62 })
  const bodyMesh = new THREE.Mesh(geo, skinMat)
  body.add(bodyMesh)

  // calyx: thick green cap with five pointed sepals draping over the shoulders
  const green = skin(0x4b8a35, { roughness: 0.45, sheen: 0.6, sheenColor: 0xd8ffb8, detail: 0.15, clearcoat: 0.3, side: THREE.DoubleSide, cooked: 0x6b6a33 })
  const cal = calyxGeometry({ surfR, yTop: H, sepals: 5, minLen: 0.12, maxLen: 0.44, lift: 0.006, thick: 0.03, flare: 0.09, sharp: 1.8, twist: 0.25, nu: segs(q, 140), nv: segs(q, 16), post: lean })
  paint(cal, (p, _i, c) => {
    c.set(0x3f7f2d).lerp(new THREE.Color(0x8cc163), smoothstep(H - 0.05, H - 0.45, p.y) * 0.6)
  })
  const calMat = skin(0xffffff, { roughness: 0.42, sheen: 0.6, sheenColor: 0xe0ffc0, detail: 0.15, clearcoat: 0.35, vertexColors: true, side: THREE.DoubleSide, cooked: 0xa29a6a })
  const calyx = new THREE.Mesh(cal, calMat)
  calyx.userData.noFace = true
  body.add(calyx)

  // thick woody stem with an artsy curl at the tip (Aubrey's signature swirl)
  const stemTop = V(0, H, 0); lean(stemTop)
  const stemPivot = new THREE.Group()
  stemPivot.position.copy(stemTop).add(V(0, -0.04, 0))
  const stemGeo = cappedTube([V(0, 0, 0), V(0.0, 0.09, 0), V(0.03, 0.17, 0), V(0.1, 0.22, 0)], 0.08, 0.058, segs(q, 14), 20)
  const curlPts = spiralPoints(1.35, 0.07, 0.018, 30).map((p) => V(0.1 + p.x, 0.22 + p.y, p.z))
  const curl = cappedTube(curlPts, 0.026, 0.011, 8, 40)
  const stem = new THREE.Mesh(stemGeo, green)
  const curlMesh = new THREE.Mesh(curl, green)
  stem.userData.noFace = curlMesh.userData.noFace = true
  const curlPivot = new THREE.Group(); curlPivot.position.set(0.1, 0.22, 0); curlMesh.position.set(-0.1, -0.22, 0)
  curlPivot.add(curlMesh)
  stemPivot.add(stem, curlPivot)
  stemPivot.rotation.z = -0.15
  body.add(stemPivot)

  const L = limbMats(0x4f8f3a, 0x6a3f98)
  const rig = createRig({
    id: 'eggplant', q, body, bodyHeight: H + 0.3,
    face: {
      y: 0.62, z: 0, scale: 1.15, eyeSpacing: 0.145, eyeSize: 0.074, eyeShape: [0.9, 1.3],
      iris: 0x7b4fc8, lashes: true, brow: 0xd9bdf7, browThickness: 0.011,
      cheek: 0xff86c8, cheekOpacity: 0.42, lips: 0xff9bcf, mouthWidth: 0.085, mouthY: -0.125,
    },
    lidColor: 0x4a1563,
    arms: { y: 0.56, x: 0.54, z: 0.02, len: 0.44, r: 0.034, mat: L.limb, handMat: L.hand, rest: 0.3 },
    legs: { x: 0.22, len: 0.28, r: 0.046, mat: L.limb, shoeMat: L.shoe },
    cookable: [skinMat, green, calMat],
    idle: { bob: 0.018, speed: 1.55, sway: 0.065, squash: 0.02, armSwing: 0.08 },
    springy: [{ obj: stemPivot, strength: 0.8 }, { obj: curlPivot, strength: 1.3 }],
    onUpdate: (_r, t) => {
      // calm, graceful: the curl sways like a brush stroke
      curlPivot.rotation.y = Math.sin(t * 1.1) * 0.25
    },
    onCooked: (k) => { skinMat.clearcoatRoughness = 0.03 + k * 0.2 },
  })
  return rig
}

export { buildEggplant as build }
