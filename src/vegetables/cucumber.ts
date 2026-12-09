import * as THREE from 'three'
import { createRig, lathe, limbMats, noise3, rand, segs, skin, smoothProfile } from './kit'
import type { Quality } from './types'
import { cappedTube, fitFace, merge, paint, palmateLeaf, profileRadius, smoothstep, spiralPoints, V } from './parts/b-helpers'

/** Cuke the Cucumber — tall, slim, glossy and bumpy; the coolest in the crisper, grooving under coral headphones. */
export function buildCucumber(q: Quality) {
  const body = new THREE.Group()
  const H = 1.76
  const prof = smoothProfile([
    [0, -0.05], [0.12, -0.035], [0.215, 0.03], [0.272, 0.17], [0.292, 0.44], [0.298, 0.8],
    [0.293, 1.15], [0.278, 1.4], [0.24, 1.58], [0.165, 1.7], [0.07, 1.752], [0, H],
  ], segs(q, 110))
  const rAt = profileRadius(prof)
  const faceY = 0.98
  // where the face lives: kept smooth, no warts, faint stripes only
  const faceZone = (a: number, y: number) => smoothstep(0.3, 0.75, Math.cos(a)) * smoothstep(faceY - 0.3, faceY - 0.2, y) * (1 - smoothstep(faceY + 0.2, faceY + 0.3, y))
  // little cucumber warts (bumps with pale tips), scattered off the face
  const warts = Array.from({ length: q === 'low' ? 46 : 70 }, (_, k) => ({
    a: rand(k * 3 + 1) * Math.PI * 2, y: 0.08 + rand(k * 3 + 2) * 1.52, s: 0.016 + rand(k * 3 + 3) * 0.008,
  }))
  const wrapA = (d: number) => Math.atan2(Math.sin(d), Math.cos(d))
  const wartAt = (a: number, y: number, r: number) => {
    let w = 0
    for (const W of warts) {
      const dy = y - W.y
      if (Math.abs(dy) > W.s * 3) continue
      const dx = wrapA(a - W.a) * r
      w = Math.max(w, Math.exp(-(dx * dx + dy * dy) / (W.s * W.s)))
    }
    return w * (1 - faceZone(a, y))
  }
  // soft lengthwise ribs
  const rib = (a: number) => Math.pow(0.5 + 0.5 * Math.cos(a * 9), 2)
  const geo = lathe(prof, segs(q, 128), (a, y, r) => {
    const end = smoothstep(0.0, 0.15, y) * (1 - smoothstep(1.55, 1.72, y))
    return r * (1 + (0.014 * rib(a) * (1 - 0.7 * faceZone(a, y)) + 0.05 * wartAt(a, y, r) + 0.006 * noise3(Math.sin(a) * 2, y * 3, Math.cos(a) * 2)) * end)
  })
  // deep glossy green with pale stripes rising from the blossom end, a lighter belly, pale wart tips
  const deep = new THREE.Color(0x0f4a1c), main = new THREE.Color(0x1f7330), stripe = new THREE.Color(0x9ad874)
  const belly = new THREE.Color(0x3a9a40), tip = new THREE.Color(0xc8eb98), stemEnd = new THREE.Color(0x5a9a30)
  paint(geo, (p, _i, c) => {
    const a = Math.atan2(p.x, p.z), y = p.y, r = Math.hypot(p.x, p.z)
    c.copy(main).lerp(deep, rib(a) * 0.35 + smoothstep(0.2, -0.6, Math.cos(a)) * 0.35)
    // stripes: 6 pale bands fading out toward the top
    const st = Math.pow(0.5 + 0.5 * Math.cos(a * 6 + 0.4 * Math.sin(y * 3)), 5) * (1 - smoothstep(0.3, 1.35, y))
    c.lerp(stripe, st * 0.85 * (1 - 0.75 * faceZone(a, y)))
    c.lerp(belly, smoothstep(0.55, 1, Math.cos(a)) * 0.35)
    c.lerp(stemEnd, smoothstep(1.62, 1.75, y) * 0.6)
    c.lerp(tip, Math.pow(wartAt(a, y, Math.max(r, 0.05)), 2) * 0.6)
    c.multiplyScalar(1 + 0.04 * noise3(p.x * 8, y * 8, p.z * 8))
  })
  const skinMat = skin(0xffffff, {
    roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05, vertexColors: true, detail: 0.06, rim: 0.3, cooked: 0x9ab070,
  })
  const pod = new THREE.Mesh(geo, skinMat)
  body.add(pod)

  // ── stem end: short knobbly stem, a small leaf and a springy curly tendril ──
  const vine = skin(0x4e9a32, { roughness: 0.45, clearcoat: 0.4, sheen: 0.5, sheenColor: 0xe0ffc0, detail: 0.1, cooked: 0x7a7a3a })
  const stemPivot = new THREE.Group(); stemPivot.position.set(0, H - 0.015, 0)
  const stem = new THREE.Mesh(cappedTube([V(0, 0, 0), V(0, 0.05, 0), V(-0.02, 0.1, 0.01), V(-0.06, 0.13, 0.02)], 0.04, 0.028, segs(q, 12), 16), vine)
  stemPivot.add(stem)
  const tendrilPivot = new THREE.Group(); tendrilPivot.position.set(-0.05, H + 0.11, 0.02); tendrilPivot.rotation.z = 0.55
  const runner = [V(0, 0, 0), V(-0.08, 0.06, 0.02), V(-0.16, 0.13, 0.03)]
  const coil = spiralPoints(2.2, 0.06, 0.012, 44, 0.04).map((p) => V(-0.16 - p.x, 0.13 + p.y, 0.03 + p.z))
  const tendril = new THREE.Mesh(cappedTube([...runner, ...coil.slice(2)], 0.014, 0.006, 8, 90), vine)
  tendrilPivot.add(tendril)
  const leafPivot = new THREE.Group(); leafPivot.position.set(0.03, H + 0.05, 0.0)
  const leafGeo = palmateLeaf(0.3, { lobes: 5, cup: 0.3, wave: 0.02, base: 0x3f9a34, vein: 0xc8eca0, nr: segs(q, 12), na: segs(q, 40) })
  const leafMat = skin(0xffffff, { roughness: 0.5, sheen: 0.8, sheenColor: 0xe6ffcc, vertexColors: true, detail: 0.1, side: THREE.DoubleSide, cooked: 0x8a8a4a })
  const leaf = new THREE.Mesh(leafGeo, leafMat)
  const leafYaw = new THREE.Group(); leafYaw.rotation.set(0, 0.25, -1.05)
  leaf.rotation.x = -0.35
  leafYaw.add(leaf); leafPivot.add(leafYaw)
  for (const m of [stem, tendril, leaf]) m.userData.noFace = true
  body.add(stemPivot, tendrilPivot, leafPivot)

  // ── Cuke's accent: chunky coral headphones, band hugging the head, cups beside the eyes ──
  const yc = faceY + 0.13
  const off = 0.045
  const bandPts: THREE.Vector3[] = []
  const prof2 = prof.filter(([, y]) => y >= yc - 0.001)
  const step = Math.max(1, Math.floor(prof2.length / 10))
  const half: [number, number][] = []
  for (let i = 0; i < prof2.length; i += step) half.push(prof2[i])
  if (half[half.length - 1][1] < H) half.push([0, H])
  // offset each profile point outward along its normal
  const offs = half.map(([r, y], i) => {
    const [r0, y0] = half[Math.max(0, i - 1)], [r1, y1] = half[Math.min(half.length - 1, i + 1)]
    const tx = r1 - r0, ty = y1 - y0
    const l = Math.hypot(tx, ty) || 1
    return [r + (ty / l) * off, y - (tx / l) * off] as [number, number]
  })
  for (let i = 0; i < offs.length; i++) bandPts.push(V(offs[i][0], offs[i][1], 0))
  for (let i = offs.length - 2; i >= 0; i--) bandPts.push(V(-offs[i][0], offs[i][1], 0))
  bandPts[0].x = rAt(yc) + off; bandPts[bandPts.length - 1].x = -(rAt(yc) + off)
  const coral = 0xff6a4d
  const bandMat = skin(coral, { roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08, detail: 0, rim: 0.3 })
  const cushionMat = skin(0xfff1dc, { roughness: 0.65, sheen: 0.8, sheenColor: 0xffffff, detail: 0.15, rim: 0.25 })
  const band = new THREE.Mesh(cappedTube(bandPts, 0.03, 0.03, 10, 60), bandMat)
  band.scale.z = 1.25
  const phones = new THREE.Group()
  const cups: THREE.Group[] = []
  for (const s of [-1, 1]) {
    const cup = new THREE.Group()
    cup.position.set(s * (rAt(yc) + 0.03), yc, 0)
    const shell = new THREE.Mesh(merge([
      new THREE.CylinderGeometry(0.105, 0.105, 0.06, segs(q, 28)).translate(0, 0.045, 0),
      new THREE.SphereGeometry(0.105, segs(q, 28), 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.32, 1).translate(0, 0.075, 0),
    ]), bandMat)
    shell.rotation.z = -s * Math.PI / 2
    const cushion = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.03, 10, segs(q, 28)), cushionMat)
    cushion.rotation.y = Math.PI / 2
    cushion.position.x = s * 0.01
    // little cream dot logo on the outside of each cup
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.034, 20), cushionMat)
    dot.position.x = s * 0.1105; dot.rotation.y = s * Math.PI / 2
    cup.add(shell, cushion, dot)
    phones.add(cup)
    cups.push(cup)
  }
  phones.add(band)
  phones.traverse((o) => { o.userData.noFace = true })
  body.add(phones)

  const S = 0.82 // overall body scale (keeps the headphones and tendril in frame)
  body.scale.setScalar(S)
  const armY = 0.66 * S
  const L = limbMats(0x3f9a36, 0x1f4f7a)
  const rig = createRig({
    id: 'cucumber', q, body, bodyHeight: (H + 0.3) * S,
    face: fitFace(body, {
      y: faceY * S, z: 0, scale: 0.94, eyeSpacing: 0.118, eyeSize: 0.072, eyeShape: [1.1, 0.96],
      iris: 0x169c9a, brow: 0x123d1d, browThickness: 0.016, cheek: 0xffa080, cheekOpacity: 0.32,
      lips: 0x1f5a28, mouthWidth: 0.088, mouthY: -0.12, tongue: 0xff7f8f,
    }),
    lidColor: 0x3a9a46,
    arms: { y: armY, x: (rAt(0.66) - 0.035) * S, z: 0.02, len: 0.44, r: 0.035, mat: L.limb, handMat: L.hand, rest: 0.3 },
    legs: { x: 0.105, len: 0.29, r: 0.044, mat: L.limb, shoeMat: L.shoe },
    cookable: [skinMat, vine, leafMat],
    idle: { bob: 0.022, speed: 1.7, sway: 0.055, squash: 0.02, armSwing: 0.1 },
    springy: [{ obj: tendrilPivot, strength: 1.4 }, { obj: leafPivot, strength: 0.9 }, { obj: stemPivot, strength: 0.4 }],
    onUpdate: (r, t) => {
      // laid-back groove: a slow nod to the beat only he can hear, cups pulsing with the bass
      const beat = Math.max(0, Math.sin(t * 4.4))
      r.pivot.rotation.x += Math.pow(beat, 3) * 0.025
      r.pivot.rotation.z += Math.sin(t * 2.2) * 0.012
      for (const c of cups) c.scale.setScalar(1 + Math.pow(beat, 6) * 0.06)
    },
    onCooked: (k) => {
      // pickled & soft: the tendril droops
      tendril.rotation.z = k * 0.6
      leaf.rotation.x = -0.35 + k * 0.5
    },
  })
  return rig
}

export { buildCucumber as build }
