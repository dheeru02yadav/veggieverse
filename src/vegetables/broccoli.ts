import * as THREE from 'three'
import { createRig, lathe, limbMats, noise3, rand, segs, shapedSphere, skin, smoothProfile, taperTube } from './kit'
import { basis, C, fib, mergeAll, paint, smooth, V3 } from './parts/a-helpers'
import type { Quality } from './types'

/** Brock the Broccoli — smart, slightly nerdy, big bushy floret crown and round navy glasses. */
export function buildBroccoli(q: Quality) {
  const body = new THREE.Group()

  // ── thick pale stalk with fibrous ridges ──
  const prof = smoothProfile([
    [0.0, 0.0], [0.24, 0.0], [0.285, 0.025], [0.3, 0.075], [0.29, 0.2], [0.282, 0.45], [0.295, 0.64],
    [0.33, 0.78], [0.38, 0.88], [0.3, 0.96], [0.0, 0.99],
  ], segs(q, 60))
  const stalkGeo = lathe(prof, segs(q, 56), (a, y, r) => r * (1 + 0.016 * Math.pow(Math.abs(Math.cos(a * 7)), 3) * smooth(0.02, 0.15, y) - 0.012 + 0.012 * noise3(Math.sin(a) * 2, y * 3, Math.cos(a) * 2)))
  const sLow = C(0xcfe2a0), sMid = C(0xa6cc72), sTop = C(0x6fa548), cut = C(0xe8efc0)
  paint(stalkGeo, (p, _i, c, n) => {
    const a = Math.atan2(p.x, p.z)
    c.copy(sLow).lerp(sMid, smooth(0.05, 0.5, p.y)).lerp(sTop, smooth(0.55, 0.9, p.y))
    c.multiplyScalar(1 + 0.06 * Math.cos(a * 14) * smooth(0.05, 0.2, p.y))
    if (n.y < -0.7) c.copy(cut)
  })
  const stalkParts: THREE.BufferGeometry[] = [stalkGeo]

  // ── crown: florets (bumpy domes) on branching sub-stalks ──
  type Floret = { c: THREE.Vector3; R: number; seed: number }
  const florets: Floret[] = [{ c: V3(0, 1.43, -0.04), R: 0.3, seed: 0 }]
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + Math.PI / 6
    florets.push({ c: V3(Math.sin(a) * 0.39, 1.24 + (rand(k) - 0.5) * 0.05, Math.cos(a) * 0.36), R: 0.255 + rand(k + 4) * 0.03, seed: k + 1 })
  }
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2
    florets.push({ c: V3(Math.sin(a) * 0.44, 1.02 + (rand(k + 9) - 0.5) * 0.04, Math.cos(a) * 0.4), R: 0.19 + rand(k + 12) * 0.03, seed: k + 10 })
  }
  const frad = (F: Floret, d: THREE.Vector3) => {
    let r = F.R * (1 + 0.09 * noise3(d.x * 2.6 + F.seed * 3.1, d.y * 2.6, d.z * 2.6 + F.seed))
    if (d.y < -0.15) r *= 1 + (d.y + 0.15) * 0.45
    return r
  }
  const dark = C(0x1d4a24), under = C(0x5d9440)
  const domeGeos = florets.map((F) => {
    const g = shapedSphere(1, segs(q, 26), segs(q, 18), (d, o) => o.copy(d).multiplyScalar(frad(F, d)))
    paint(g, (p, _i, c) => c.copy(dark).lerp(under, smooth(-0.05 * F.R / 0.3, -0.7 * F.R, p.y)))
    g.translate(F.c.x, F.c.y, F.c.z)
    return g
  })
  // sub-stalks from the top of the main stalk into every floret
  florets.forEach((F, i) => {
    const out = V3(F.c.x, 0, F.c.z)
    const start = i === 0 ? V3(0, 0.86, 0) : V3(out.x * 0.32, 0.82 + (F.c.y > 1.1 ? 0.06 : 0), out.z * 0.32)
    const end = F.c.clone().add(V3(0, -F.R * 0.45, 0)).addScaledVector(out.clone().normalize(), -F.R * 0.25)
    const mid = start.clone().lerp(end, 0.5).add(V3(0, -0.03, 0))
    const g = taperTube([start, mid, end], 0.085 * (F.R / 0.26), 0.05 * (F.R / 0.26), 8, 8)
    stalkParts.push(paint(g, (p, _i, c) => c.copy(sTop).lerp(C(0x4f8a38), smooth(0.85, 1.2, p.y))))
  })
  const stalkMat = skin(0xffffff, {
    roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.3, vertexColors: true, sheen: 0.35, sheenColor: 0xf0ffd0,
    detail: 0.12, rim: 0.3, cooked: 0xd8e8a8,
  })
  const stalk = new THREE.Mesh(mergeAll(stalkParts), stalkMat)
  body.add(stalk)
  const crownMat = skin(0xffffff, { roughness: 0.6, vertexColors: true, sheen: 0.4, sheenColor: 0x9fd8a8, detail: 0.15, rim: 0.2, cooked: 0xc8d89a })
  const domes = new THREE.Mesh(mergeAll(domeGeos), crownMat)
  domes.userData.noFace = true
  body.add(domes)

  // tiny bud bumps: one instanced mesh over every floret
  const budsPer = (F: Floret) => Math.round((q === 'low' ? 80 : q === 'medium' ? 115 : 150) * Math.pow(F.R / 0.3, 2))
  const total = florets.reduce((s, F) => s + budsPer(F), 0)
  const budGeo = new THREE.IcosahedronGeometry(1, 1)
  const budMat = skin(0xffffff, { roughness: 0.48, sheen: 0.6, sheenColor: 0xb8f0c0, detail: 0, rim: 0.28, cooked: 0xc8d89a })
  const buds = new THREE.InstancedMesh(budGeo, budMat, total)
  buds.userData.noFace = true
  const palette = [0x2f6e2f, 0x2a6440, 0x37772d, 0x3f8236, 0x26593c, 0x4a8c3a].map((x) => C(x))
  let bi = 0
  florets.forEach((F) => {
    const n = budsPer(F)
    const cand = Math.round(n / 0.6)
    let made = 0
    for (let i = 0; i < cand && made < n; i++) {
      const d = fib(i, cand)
      if (d.y < -0.22) continue
      d.x += (rand(bi * 3 + 1) - 0.5) * 0.08; d.z += (rand(bi * 3 + 2) - 0.5) * 0.08; d.normalize()
      const rb = F.R * (0.125 + rand(bi + 77) * 0.07)
      const pos = F.c.clone().addScaledVector(d, frad(F, d) * 0.97)
      buds.setMatrixAt(bi, basis(pos, d, V3(0, 0, 1), rb, rb * 0.8, rb))
      const col = palette[Math.floor(rand(bi + 5) * palette.length)].clone()
      if (d.y > 0.5 && rand(bi + 9) > 0.7) col.offsetHSL(0, 0, 0.05)
      buds.setColorAt(bi, col)
      bi++; made++
    }
  })
  buds.count = bi
  buds.instanceMatrix.needsUpdate = true
  if (buds.instanceColor) buds.instanceColor.needsUpdate = true
  buds.computeBoundingSphere()
  body.add(buds)

  const L = limbMats(0x93c060, 0x2b5f35)
  const rig = createRig({
    id: 'broccoli', q, body, bodyHeight: 1.78,
    face: {
      y: 0.5, z: 0, scale: 1.0, eyeSpacing: 0.13, eyeSize: 0.074, eyeShape: [1, 1.08], iris: 0x5a3a1c,
      brow: 0x2a4a1c, browThickness: 0.014, lips: 0x34521e, cheek: 0xff9a8a, cheekOpacity: 0.42, mouthY: -0.13, mouthWidth: 0.085,
    },
    lidColor: 0xa6cc72,
    arms: { y: 0.34, x: 0.27, z: 0.02, len: 0.4, r: 0.036, mat: L.limb, handMat: L.hand },
    legs: { x: 0.14, len: 0.24, r: 0.046, mat: L.limb, shoeMat: L.shoe },
    cookable: [stalkMat, crownMat, budMat],
    idle: { bob: 0.022, speed: 2.0, sway: 0.03, armSwing: 0.08 },
    onUpdate: (r, t) => {
      // nerdy habit: every few seconds push the glasses back up the nose
      const u = ((t + 2) % 7.5) / 0.6
      glasses.position.y = gBase.y + (u < 1 ? Math.sin(Math.PI * u) * 0.018 : 0)
      // thoughtful little head tilt
      r.pivot.rotation.z += Math.sin(t * 0.7) * 0.015
    },
  })

  // ── accent: round navy glasses, built in face space so they wrap with the face ──
  const f = rig.face
  const eyeR = 0.074 * 1.42
  const frameParts: THREE.BufferGeometry[] = []
  const lensParts: THREE.BufferGeometry[] = []
  const shineParts: THREE.BufferGeometry[] = []
  const zf = 0.07
  const ends: THREE.Vector3[] = []
  f.eyes.forEach((eye, i) => {
    const side = i === 0 ? -1 : 1
    const m = new THREE.Matrix4().compose(
      eye.position.clone().add(V3(0, 0.005, zf)), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, eye.rotation.y, 0)), V3(1, 1, 1))
    frameParts.push(new THREE.TorusGeometry(eyeR, 0.011, 10, 40).applyMatrix4(m))
    lensParts.push(new THREE.CircleGeometry(eyeR * 0.98, 36).applyMatrix4(m))
    const sh = new THREE.PlaneGeometry(eyeR * 0.22, eyeR * 1.1)
    sh.rotateZ(-0.6); sh.translate(eyeR * 0.28, eyeR * 0.22, 0.002)
    shineParts.push(sh.applyMatrix4(m))
    const inner = V3(-side * eyeR, 0, 0).applyMatrix4(m)
    const outer = V3(side * eyeR, 0.01, 0).applyMatrix4(m)
    ends.push(inner)
    frameParts.push(taperTube([outer, outer.clone().add(V3(side * 0.02, 0.01, -0.06)), outer.clone().add(V3(side * 0.03, 0.0, -0.22))], 0.009, 0.008, 6, 8))
  })
  const mid = ends[0].clone().lerp(ends[1], 0.5).add(V3(0, 0.022, 0.01))
  frameParts.push(taperTube([ends[0], mid, ends[1]], 0.01, 0.01, 6, 10))
  const glasses = new THREE.Group()
  const frameMat = skin(0x1f2f6e, { roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05, detail: 0, rim: 0.2 })
  const lensMat = new THREE.MeshPhysicalMaterial({ color: 0xdaf2ff, transparent: true, opacity: 0.16, roughness: 0.05, clearcoat: 1, depthWrite: false })
  const shineMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, depthWrite: false })
  glasses.add(new THREE.Mesh(mergeAll(frameParts), frameMat), new THREE.Mesh(mergeAll(lensParts), lensMat), new THREE.Mesh(mergeAll(shineParts), shineMat))
  f.group.add(glasses)
  // the stalk is nearly flat vertically: bring the face forward a hair so the open mouth isn't buried
  f.group.position.z += 0.01
  const gBase = glasses.position.clone()
  return rig
}

export { buildBroccoli as build }
