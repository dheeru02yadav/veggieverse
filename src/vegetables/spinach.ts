import * as THREE from 'three'
import { createRig, fixSphereSeam, lathe, limbMats, noise3, rand, segs, skin, smoothProfile } from './kit'
import { basis, blade, C, paint, smooth, V3 } from './parts/a-helpers'
import { cappedTube, fitFace, profileRadius } from './parts/b-helpers'
import type { Quality } from './types'

/** Spina the Spinach — a gentle gardener: a plump crinkly leaf body framed by a fan of big savoy leaves, with a ladybug friend. */
export function buildSpinach(q: Quality) {
  const body = new THREE.Group()

  // ── body: a puffy, flattened leaf (rounded belly, pointed tip curling forward) ──
  const H = 1.36
  const prof = smoothProfile([
    [0, -0.02], [0.2, -0.005], [0.36, 0.07], [0.455, 0.24], [0.475, 0.44], [0.45, 0.66],
    [0.38, 0.88], [0.27, 1.06], [0.15, 1.21], [0.05, 1.32], [0, H],
  ], segs(q, 100))
  const rAt = profileRadius(prof)
  const ZS = 0.66 // front-to-back flattening
  const faceY = 0.64
  const faceZone = (x: number, y: number) => (1 - smooth(0.2, 0.3, Math.abs(x))) * smooth(faceY - 0.27, faceY - 0.19, y) * (1 - smooth(faceY + 0.17, faceY + 0.25, y))
  // leaf veins on the body: a midrib plus side veins sweeping up and out
  const veinAt = (x: number, y: number) => {
    const ax = Math.abs(x)
    const mid = Math.exp(-(ax * ax) / (0.012 * 0.012)) * smooth(0.02, 0.12, y)
    const side = Math.pow(0.5 + 0.5 * Math.cos((y - ax * 0.85) * 13), 26) * smooth(0.03, 0.08, ax) * (1 - smooth(0.3, 0.46, ax))
    return Math.min(1, mid + side)
  }
  const geo = lathe(prof, segs(q, 112), (a, _y, r) => r / Math.sqrt(Math.sin(a) ** 2 + (Math.cos(a) / ZS) ** 2))
  // crinkle (savoy puffs between the veins) + sunken veins, kept off the face; then curl the tip forward
  {
    const p = geo.attributes.position as THREE.BufferAttribute
    const v = new THREE.Vector3()
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i)
      const front = smooth(-0.05, 0.12, v.z)
      const fz = faceZone(v.x, v.y) * front
      const end = smooth(0.0, 0.1, v.y) * (1 - smooth(1.2, 1.33, v.y))
      const puff = (noise3(v.x * 7, v.y * 7, v.z * 7) * 0.012 - veinAt(v.x, v.y) * 0.008 * front) * (1 - fz) * end
      const n = Math.hypot(v.x, v.z / ZS) || 1
      v.x += (v.x / n) * puff; v.z += (v.z / n) * puff * ZS
      const k = smooth(0.9, H, v.y)
      v.z += 0.2 * k * k
      v.x += 0.05 * k * k * k
      p.setXYZ(i, v.x, v.y, v.z)
    }
    geo.computeVertexNormals(); fixSphereSeam(geo)
  }
  const cMain = C(0x1c6e2a), cDeep = C(0x0e3f18), cVein = C(0x8fd16a), cBase = C(0x6cb048), cHi = C(0x2f8a36)
  paint(geo, (p, _i, c) => {
    const front = smooth(-0.1, 0.15, p.z)
    c.copy(cMain).lerp(cHi, smooth(0.3, 1.0, p.y) * 0.25 * front)
    c.lerp(cDeep, (1 - front) * 0.45 + smooth(0.32, 0.47, Math.abs(p.x)) * 0.3)
    c.lerp(cBase, smooth(0.14, 0.0, p.y) * 0.7)
    c.lerp(cVein, veinAt(p.x, p.y) * 0.8 * (1 - faceZone(p.x, p.y)) * front)
    c.multiplyScalar(1 + 0.05 * noise3(p.x * 9, p.y * 9, p.z * 9))
  })
  const leafSkin = skin(0xffffff, {
    roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.16, vertexColors: true, sheen: 0.25, sheenColor: 0xc8f0b0,
    detail: 0.12, rim: 0.32, cooked: 0x5a6a30,
  })
  const torso = new THREE.Mesh(geo, leafSkin)
  body.add(torso)

  // ── a fan of big savoy spinach leaves rising behind her, each on its own petiole ──
  const leafMat = skin(0xffffff, {
    roughness: 0.36, clearcoat: 0.5, clearcoatRoughness: 0.2, vertexColors: true, sheen: 0.3, sheenColor: 0xc8f0b0,
    detail: 0.1, rim: 0.28, side: THREE.DoubleSide, cooked: 0x55602c,
  })
  const stemMat = skin(0x8fcf62, { roughness: 0.4, clearcoat: 0.4, sheen: 0.4, sheenColor: 0xf0ffd8, detail: 0.08, cooked: 0x8a8a4a })
  const fan: THREE.Group[] = []
  const springy: { obj: THREE.Object3D; strength: number }[] = []
  const defs = [-1.15, -0.72, -0.3, 0.12, 0.52, 0.95, 1.3]
  let bugLeaf: { piv: THREE.Group; at: (u: number, v: number, lift?: number) => THREE.Vector3 } | null = null
  defs.forEach((ang, i) => {
    const center = 1 - Math.abs(ang) / 1.4
    const len = 0.62 + 0.36 * center + (rand(i + 3) - 0.5) * 0.06
    const wid = len * 0.62
    const b = blade(len, wid, {
      segL: segs(q, 36), segW: segs(q, 18), curl: 0.55, fold: 0.22, cup: 0.12, wave: 0.12, waveFreq: 9, crinkle: 0.18, seed: i * 1.7,
      outline: (v) => Math.pow(Math.sin(Math.PI * Math.min(1, Math.pow(v, 0.8) * 0.985 + 0.015)), 0.5) * (1 - 0.12 * v) + 0.05 * (1 - v),
    })
    const uv = b.geo.attributes.uv as THREE.BufferAttribute
    const base = C(i % 2 ? 0x17652a : 0x1d7030), edge = C(0x0d3d17), vein = C(0x8fd16a), tipC = C(0x2a8436)
    paint(b.geo, (_p, k, c) => {
      const u = uv.getX(k), v = uv.getY(k), d = Math.abs(u - 0.5) * 2
      const mid = Math.exp(-((u - 0.5) ** 2) / (0.03 * 0.03)) * (1 - 0.6 * v)
      const side = Math.pow(0.5 + 0.5 * Math.cos((v - d * 0.45) * 15), 7) * smooth(0.1, 0.25, d) * (1 - smooth(0.6, 0.9, d)) * 0.45
      c.copy(base).lerp(tipC, v * 0.4).lerp(edge, smooth(0.6, 1, d) * 0.55).lerp(vein, Math.min(1, mid + side) * 0.85)
    })
    const outer = new THREE.Group()
    outer.position.set(Math.sin(ang) * 0.16, 0.42 + 0.06 * center, -0.13 + 0.05 * (1 - center))
    // side leaves swing forward so the fan cups around her like a bouquet
    outer.rotation.set(-0.22 - 0.12 * center, -ang * 0.42, -ang)
    const piv = new THREE.Group()
    const petLen = 0.22 + 0.06 * center
    const pet = new THREE.Mesh(cappedTube([V3(0, -0.04, 0.02), V3(0, petLen * 0.5, 0), V3(0, petLen, -0.02)], 0.026, 0.018, 8, 10), stemMat)
    const leaf = new THREE.Mesh(b.geo, leafMat)
    leaf.position.set(0, petLen - 0.02, -0.02)
    pet.userData.noFace = leaf.userData.noFace = true
    piv.add(pet, leaf)
    outer.add(piv)
    body.add(outer)
    fan.push(piv)
    piv.userData.ang = ang
    springy.push({ obj: outer, strength: 0.55 + 0.35 * (1 - center) })
    if (i === 4) bugLeaf = { piv: leaf as unknown as THREE.Group, at: b.at }
  })

  // ── accent: Spina's ladybug friend sitting on a leaf (the only bug in the cast) ──
  const bug = new THREE.Group()
  const shellGeo = new THREE.SphereGeometry(1, segs(q, 24), segs(q, 12), 0, Math.PI * 2, 0, Math.PI / 2)
  shellGeo.rotateX(Math.PI / 2) // dome toward +z
  shellGeo.scale(0.06, 0.07, 0.05)
  const spots = [[0.028, 0.02], [-0.028, 0.02], [0.034, -0.025], [-0.034, -0.025], [0.014, -0.05], [-0.014, -0.05]]
  const red = C(0xe8231e), redHi = C(0xff5a3a), black = C(0x150c0c)
  paint(shellGeo, (p, _i, c) => {
    c.copy(red).lerp(redHi, smooth(0.02, 0.05, p.z) * 0.35)
    let s = Math.abs(p.x) < 0.0035 && p.z > 0.01 ? 1 : 0
    for (const [sx, sy] of spots) s = Math.max(s, smooth(0.014, 0.01, Math.hypot(p.x - sx, p.y - sy)))
    c.lerp(black, s)
    if (p.y > 0.055) c.lerp(black, 1) // little black collar at the front
  })
  const shellMat = skin(0xffffff, { roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.04, vertexColors: true, detail: 0, rim: 0.25 })
  const darkMat = skin(0x1a1010, { roughness: 0.3, clearcoat: 0.8, detail: 0, rim: 0.2 })
  const shell = new THREE.Mesh(shellGeo, shellMat)
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 12), darkMat)
  head.scale.set(1.15, 0.85, 0.8); head.position.set(0, 0.07, 0.012)
  const eyeW = new THREE.MeshBasicMaterial({ color: 0xffffff })
  const bugEyes = [-1, 1].map((s) => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 10, 8), eyeW); e.position.set(s * 0.013, 0.088, 0.024); return e })
  const antennae = [-1, 1].map((s) => {
    const g = new THREE.Group(); g.position.set(s * 0.012, 0.09, 0.02)
    const m = new THREE.Mesh(cappedTube([V3(0, 0, 0), V3(s * 0.012, 0.025, 0.012), V3(s * 0.03, 0.04, 0.02)], 0.0035, 0.006, 6, 8), darkMat)
    g.add(m); return g
  })
  bug.add(shell, head, ...bugEyes, ...antennae)
  bug.traverse((o) => { o.userData.noFace = true })
  if (bugLeaf) {
    const { piv, at } = bugLeaf as { piv: THREE.Group; at: (u: number, v: number, lift?: number) => THREE.Vector3 }
    const pos = at(0.42, 0.5, 0.012)
    const nrm = at(0.42, 0.5, 1).sub(at(0.42, 0.5, 0)).normalize()
    const dir = at(0.4, 0.62, 0).sub(at(0.42, 0.5, 0)).normalize()
    bug.applyMatrix4(basis(pos, dir, nrm))
    bug.scale.setScalar(1.25)
    piv.add(bug)
  }

  const armY = 0.46
  const L = limbMats(0x3a9a3c, 0xf2c14e)
  const crawl = { t0: -10, next: 3 }
  const rig = createRig({
    id: 'spinach', q, body, bodyHeight: 1.62,
    face: fitFace(body, {
      y: faceY, z: 0, scale: 1.16, eyeSpacing: 0.138, eyeSize: 0.083, eyeShape: [0.92, 1.24],
      iris: 0x9a6418, lashes: true, brow: 0x1b4a20, browThickness: 0.009, cheek: 0xff8fa8, cheekOpacity: 0.62,
      lips: 0xc8496a, mouthWidth: 0.082, mouthY: -0.125, tongue: 0xff8aa0,
    }, 0.004, [torso]),
    lidColor: 0x3a9a40,
    arms: { y: armY, x: rAt(armY) - 0.03, z: 0.03, len: 0.42, r: 0.036, mat: L.limb, handMat: L.hand, rest: 0.38 },
    legs: { x: 0.17, len: 0.26, r: 0.046, mat: L.limb, shoeMat: L.shoe },
    cookable: [leafSkin, leafMat, stemMat],
    springy,
    idle: { bob: 0.02, speed: 1.9, sway: 0.04, squash: 0.025, armSwing: 0.1 },
    onUpdate: (_r, t) => {
      // gentle breathing: the leaf fan opens and closes like a slow sigh
      for (const p of fan) p.rotation.z = -(p.userData.ang as number) * 0.06 * Math.sin(t * 0.95)
      // ladybug: antennae twitch, and every few seconds it shuffles around on its leaf
      antennae.forEach((a, i) => { a.rotation.x = Math.sin(t * 7 + i * 2) * 0.25; a.rotation.z = Math.sin(t * 5.3 + i) * 0.2 })
      if (t > crawl.next) { crawl.t0 = t; crawl.next = t + 4 + rand(Math.floor(t)) * 3 }
      const u = (t - crawl.t0) / 1.2
      shell.rotation.z = head.rotation.z = u >= 0 && u <= 1 ? Math.sin(u * Math.PI * 2) * 0.35 : 0
    },
    onCooked: (k) => {
      // wilted spinach: the fan droops and shrinks
      fan.forEach((p) => { p.rotation.x = k * 0.5; p.scale.setScalar(1 - k * 0.25) })
    },
  })
  return rig
}

export { buildSpinach as build }
