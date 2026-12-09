import * as THREE from 'three'
import { createRig, fbm3, lathe, limbMats, segs, shapedSphere, skin, smoothProfile } from './kit'
import type { Quality } from './types'
import { cappedTube, deform, paint, palmateLeaf, smoothstep, spiralPoints, V } from './parts/b-helpers'

/** Pumpkin Pete — the friendly giant: wide, squat, deeply ribbed, wearing his leaf like a jaunty cap. */
export function buildPumpkin(q: Quality) {
  const body = new THREE.Group()
  const R = 1.04
  const N = 11 // ribs
  const ribOf = (a: number) => 1 - Math.pow(Math.abs(Math.cos((a * N) / 2)), 0.45) // 0 on a lobe, 1 in a groove
  const yOf = (lat: number) => 0.6 * lat - 0.34 * Math.pow(Math.max(0, lat), 8) + 0.12 * Math.pow(Math.max(0, -lat), 6)
  // smooth "face patch" on the front lobe so the big face sits on a calm surface
  const faceMask = (a: number, lat: number) => Math.exp(-((a / 0.42) ** 2)) * Math.exp(-(((lat - 0.0) / 0.55) ** 2))
  const geo = shapedSphere(R, segs(q, 160), segs(q, 96), (d, o) => {
    const a = Math.atan2(d.x, d.z)
    const lat = d.y
    const horiz = Math.sqrt(Math.max(0, 1 - lat * lat))
    const groove = ribOf(a) * 0.12 * Math.pow(horiz, 0.6) * (1 - 0.82 * faceMask(a, lat))
    const n = fbm3(d.x * 2.5, d.y * 2.5, d.z * 2.5, 3) * 0.015
    const r = R * (1 - groove + n)
    o.set(d.x * r, R * yOf(lat) * (1 - groove * 0.35), d.z * r * 0.97)
  })
  const bottom = -0.482 * R
  geo.translate(0, -bottom, 0)
  const cY = -bottom // body centre height
  // vertex colours: glowing orange lobes, darker burnt grooves, olive-brown near the stem
  const lobeC = new THREE.Color(0xff8c1a), baseC = new THREE.Color(0xec6a08), grooveC = new THREE.Color(0x8f3404)
  const stemC = new THREE.Color(0x9b6a1f), bottomC = new THREE.Color(0xc65e10)
  paint(geo, (p, _i, c) => {
    const a = Math.atan2(p.x, p.z)
    const ly = (p.y - cY) / (R * 0.6)
    const g = ribOf(a) * (1 - 0.6 * faceMask(a, ly * 0.6))
    const hr = Math.hypot(p.x, p.z) / R
    c.copy(baseC).lerp(lobeC, (1 - g) * 0.45 * smoothstep(-0.6, 0.4, ly))
    c.lerp(grooveC, Math.pow(g, 2.2) * 0.85 * smoothstep(0.05, 0.5, hr))
    c.lerp(stemC, (1 - smoothstep(0.08, 0.42, hr)) * (ly > 0 ? 0.85 : 0.3))
    c.lerp(bottomC, smoothstep(0.1, 0.9, -ly) * 0.35)
    const m = fbm3(p.x * 4, p.y * 4, p.z * 4, 3)
    c.multiplyScalar(0.95 + m * 0.12)
  })
  const skinMat = skin(0xffffff, { roughness: 0.6, clearcoat: 0.3, clearcoatRoughness: 0.4, sheen: 0.2, sheenColor: 0xffc080, vertexColors: true, detail: 0.14, rim: 0.26, cooked: 0xbd7a5a })
  const ball = new THREE.Mesh(geo, skinMat)
  body.add(ball)
  const topY = cY + R * (0.6 - 0.34) // dimple centre

  // thick twisted woody stem, bent over to one side, cut flat on top
  const stemProfile = smoothProfile([[0.2, 0], [0.15, 0.05], [0.11, 0.13], [0.095, 0.24], [0.1, 0.31], [0.07, 0.325], [0, 0.33]], 24)
  const stemGeo = lathe(stemProfile, segs(q, 36), (a, y, r) => r * (1 + 0.16 * Math.pow(Math.abs(Math.cos(3 * (a + y * 3.2))), 0.6) - 0.08))
  deform(stemGeo, (p) => { const k = p.y / 0.33; p.x += 0.1 * k * k; p.z -= 0.03 * k * k })
  paint(stemGeo, (p, _i, c) => {
    const a = Math.atan2(p.x, p.z)
    const ridge = Math.pow(Math.abs(Math.cos(3 * (a + p.y * 3.2))), 0.6)
    c.set(0x5f7a2a).lerp(new THREE.Color(0x9b8150), smoothstep(0.05, 0.3, p.y)).multiplyScalar(0.7 + 0.35 * ridge)
    if (p.y > 0.315) c.set(0xd8c08a) // fresh cut face
  })
  const woodMat = skin(0xffffff, { roughness: 0.85, vertexColors: true, detail: 0.3, rim: 0.2, cooked: 0x6a5a40 })
  const stemPivot = new THREE.Group()
  stemPivot.position.set(0, topY - 0.06, 0)
  const stem = new THREE.Mesh(stemGeo, woodMat)
  stem.userData.noFace = true
  stemPivot.add(stem)
  body.add(stemPivot)

  // leafy greens (shared material): curly tendril + the leaf cap
  const vine = skin(0x5f9a35, { roughness: 0.5, sheen: 0.5, sheenColor: 0xe0ffc0, detail: 0.1, cooked: 0x6e6a34 })
  const tendrilPivot = new THREE.Group()
  tendrilPivot.position.set(0.12, topY + 0.02, 0.1)
  const runner = [V(0, 0, 0), V(0.12, 0.05, 0.08), V(0.22, 0.09, 0.14)]
  const coil = spiralPoints(2.3, 0.07, 0.015, 46, 0.06).map((p) => V(0.22 + p.x * 0.9, 0.09 + p.y, 0.14 + p.z))
  const tendril = new THREE.Mesh(cappedTube([...runner, ...coil.slice(2)], 0.02, 0.008, 8, 90), vine)
  tendril.userData.noFace = true
  tendrilPivot.rotation.y = 0.5
  tendrilPivot.add(tendril)
  body.add(tendrilPivot)

  // the leaf cap: a big palmate pumpkin leaf worn tilted over one side of the head
  const leafGeo = palmateLeaf(0.64, { cup: 0.24, wave: 0.035, base: 0x4a9a32, vein: 0xd2efa6, nr: segs(q, 16), na: segs(q, 56) })
  const leafMat = skin(0xffffff, { roughness: 0.55, sheen: 0.8, sheenColor: 0xe6ffcc, vertexColors: true, detail: 0.12, side: THREE.DoubleSide, cooked: 0x9a8a50 })
  const leafPivot = new THREE.Group()
  leafPivot.position.set(-0.04, topY + 0.2, 0.02)
  const leafYaw = new THREE.Group(); leafYaw.rotation.y = 2.25
  const leaf = new THREE.Mesh(leafGeo, leafMat)
  leaf.rotation.x = -Math.PI / 2 + 0.32
  leaf.userData.noFace = true
  // small petiole joining leaf to stem
  const petiole = new THREE.Mesh(cappedTube([V(0, -0.17, 0.02), V(0, -0.06, -0.02), V(0, 0.02, -0.07)], 0.024, 0.016, 8, 8), vine)
  petiole.userData.noFace = true
  leafYaw.add(leaf, petiole)
  leafPivot.add(leafYaw)
  body.add(leafPivot)

  const L = limbMats(0x5d9432, 0x2f6b34)
  const rig = createRig({
    id: 'pumpkin', q, body, bodyHeight: R * 1.08 + 0.25,
    face: {
      y: cY + 0.04, z: 0, scale: 1.75, eyeSpacing: 0.15, eyeSize: 0.088, eyeShape: [1.04, 1.16],
      iris: 0x5a3312, brow: 0x6b3410, browThickness: 0.015, cheek: 0xff6f5a, cheekOpacity: 0.42,
      lips: 0x9c3a14, mouthWidth: 0.12, mouthY: -0.13,
    },
    lidColor: 0xf08a1f,
    arms: { y: cY - 0.04, x: R * 0.98, z: 0.02, len: 0.44, r: 0.05, mat: L.limb, handMat: L.hand, rest: 0.42 },
    legs: { x: 0.36, len: 0.24, r: 0.066, mat: L.limb, shoeMat: L.shoe },
    cookable: [skinMat, woodMat, vine, leafMat],
    idle: { bob: 0.014, speed: 1.25, sway: 0.022, squash: 0.045, armSwing: 0.1 },
    springy: [{ obj: leafPivot, strength: 0.55 }, { obj: tendrilPivot, strength: 1.4 }, { obj: stemPivot, strength: 0.25 }],
    onUpdate: (_r, t) => {
      // slow heavy breathing: the tendril coils and uncoils a touch
      tendril.scale.setScalar(1 + Math.sin(t * 1.25) * 0.04)
    },
    onCooked: (k) => {
      // roasted: the leaf wilts and flops down
      leaf.rotation.x = -Math.PI / 2 + 0.32 - k * 0.45
    },
  })
  return rig
}

export { buildPumpkin as build }
