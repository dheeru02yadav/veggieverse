import * as THREE from 'three'
import { createRig, fbm3, limbMats, noise3, rand, segs, shapedSphere, skin } from './kit'
import { C, smooth, surfaceHit, V3 } from './parts/a-helpers'
import type { Quality } from './types'

/** Spud the Potato — relaxed, easygoing, a bit sleepy; lumpy and matte with cosy blue slippers. */
export function buildPotato(q: Quality) {
  const body = new THREE.Group()

  // shallow potato "eyes" scattered away from the face
  const dimples: { e: THREE.Vector3; w: number; d: number }[] = []
  for (let i = 0; dimples.length < 12 && i < 200; i++) {
    const e = V3(rand(i * 3 + 1) * 2 - 1, rand(i * 3 + 2) * 2 - 1, rand(i * 3 + 3) * 2 - 1)
    if (e.lengthSq() > 1 || e.lengthSq() < 0.05) continue
    e.normalize()
    if (e.z > 0.45 && e.y > -0.45 && e.y < 0.62 && Math.abs(e.x) < 0.75) continue
    if (dimples.some((o) => o.e.dot(e) > 0.8)) continue
    dimples.push({ e, w: 0.14 + rand(i + 50) * 0.07, d: 0.04 + rand(i + 70) * 0.025 })
  }
  const dimpleAt = (d: THREE.Vector3) => {
    let s = 0, dark = 0
    for (const D of dimples) {
      const ang = Math.acos(Math.min(1, d.dot(D.e)))
      if (ang > D.w * 2) continue
      const u = ang / D.w
      if (u < 1) { s -= D.d * Math.pow(1 - u * u, 2); dark = Math.max(dark, 1 - u) }
      s += D.d * 0.3 * Math.exp(-Math.pow((u - 1) / 0.35, 2))
    }
    return { s, dark }
  }
  const geo = shapedSphere(1, segs(q, 144), segs(q, 108), (d, o) => {
    // smoother where the face sits, lumpier everywhere else
    const faceZone = smooth(0.55, 0.85, d.z) * smooth(-0.35, -0.1, d.y) * (1 - smooth(0.45, 0.65, d.y))
    let r = 1 + (0.1 - 0.06 * faceZone) * fbm3(d.x * 1.4 + 5, d.y * 1.4, d.z * 1.4, 3) + (0.026 - 0.016 * faceZone) * fbm3(d.x * 4, d.y * 4 + 2, d.z * 4, 2)
    r += dimpleAt(d).s
    if (d.y < -0.6) r *= 1 + (d.y + 0.6) * 0.18
    const kidney = 0.05 * (d.y * d.y - 0.3)
    o.set(d.x * 0.57 * r + kidney, d.y * 0.72 * r, d.z * 0.5 * r)
  })
  geo.computeBoundingBox()
  geo.translate(0, -geo.boundingBox!.min.y, 0)
  const H = geo.boundingBox!.max.y - geo.boundingBox!.min.y
  const pos = geo.attributes.position as THREE.BufferAttribute
  const cols = new Float32Array(pos.count * 3)
  const cA = C(0xae783f), cB = C(0xd6a464), spk = C(0x7a5432), dimpleC = C(0x6e4626), dirt = C(0x957044), blush = C(0xd89a78)
  const c = new THREE.Color(), p = V3(), d = V3()
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i)
    d.set(p.x / 0.57, (p.y - H / 2) / 0.72, p.z / 0.5).normalize()
    c.copy(cA).lerp(cB, smooth(-0.25, 0.3, fbm3(p.x * 3, p.y * 3, p.z * 3, 3)))
    // faint speckles and freckle clusters
    const sp = noise3(p.x * 30, p.y * 30, p.z * 30) + 0.4 * noise3(p.x * 6, p.y * 6, p.z * 6)
    c.lerp(spk, smooth(0.38, 0.6, sp) * 0.55)
    c.lerp(dimpleC, Math.min(1, dimpleAt(d).dark * 1.6) * 0.85)
    c.lerp(dirt, smooth(0.25, 0.02, p.y) * 0.5)
    c.lerp(blush, smooth(0.5, 0.9, -d.x) * smooth(0.0, 0.6, d.z) * 0.15)
    cols.set([c.r, c.g, c.b], i * 3)
  }
  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3))
  const skinMat = skin(0xffffff, {
    roughness: 0.74, vertexColors: true, sheen: 0.55, sheenColor: 0xffe8c8, detail: 0.22, detailRepeat: 2,
    rim: 0.32, cooked: 0xffcf6a,
  })
  const spud = new THREE.Mesh(geo, skinMat)
  body.add(spud)

  const armY = H * 0.46
  const hit = surfaceHit(spud, V3(2, armY, 0.02), V3(0, armY, 0.02))
  const armX = hit ? hit.p.x - 0.03 : 0.52

  const L = limbMats(0xc99a62, 0x5f86d6)
  const doze = { t0: 3 }
  const rig = createRig({
    id: 'potato', q, body, bodyHeight: H + 0.1,
    face: {
      y: H * 0.6, z: 0, scale: 1.25, eyeSpacing: 0.14, eyeSize: 0.068, eyeShape: [1.12, 1.0], iris: 0x5b3a1e,
      brow: 0x5e3a1c, browThickness: 0.016, lips: 0x8a4628, cheek: 0xf08a70, cheekOpacity: 0.5, mouthY: -0.125, mouthWidth: 0.11,
    },
    lidColor: 0xcf9f62,
    arms: { y: armY, x: armX, z: 0.03, len: 0.4, r: 0.04, mat: L.limb, handMat: L.hand, rest: 0.45 },
    legs: { x: 0.2, len: 0.22, r: 0.05, mat: L.limb, shoeMat: L.shoe },
    cookable: [skinMat],
    hair: { y: H - 0.03, z: -0.04, count: 4, length: 0.15, color: 0x9cc25e, thickness: 0.017, curl: 0.9, spread: 1.4 },
    idle: { bob: 0.014, speed: 1.3, sway: 0.065, squash: 0.04, armSwing: 0.06 },
    onUpdate: (r, t) => {
      // dozing off: slowly nods forward, then snaps awake
      if (r.playing) { doze.t0 = t + 2; return }
      const u = (t - doze.t0) % 9
      const k = u < 3.2 ? smooth(0, 3.2, u) : u < 3.5 ? 1 - smooth(3.2, 3.5, u) : 0
      r.pivot.rotation.x += 0.07 * k
      r.pivot.rotation.z += 0.03 * k
    },
  })
  rig.setExpression('smile')
  // heavy, relaxed eyelids (his signature look); they lift whenever he does something
  const lidMat = skin(0xcf9f62, { roughness: 0.7, sheen: 0.4, sheenColor: 0xffe8c8, detail: 0, rim: 0.25, cooked: 0xe8b860 })
  const lids = rig.face.eyes.map((eye) => {
    const lid = new THREE.Mesh(new THREE.SphereGeometry(0.068 * 1.07, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), lidMat)
    lid.scale.set(1.12, 1.0, 0.72)
    lid.rotation.x = -0.32
    eye.add(lid)
    return lid
  })
  let open = 0
  const baseUpdate = rig.cfg.onUpdate!
  rig.cfg.onUpdate = (r, t, dt) => {
    baseUpdate(r, t, dt)
    open += ((r.playing || r.state.talking ? 1 : 0) - open) * (1 - Math.exp(-dt * 6))
    for (const l of lids) { l.visible = open < 0.97; l.rotation.x = -0.32 - open * 1.2 }
  }
  ;(rig.cfg.cookable ??= []).push(lidMat)
  rig.face.group.position.z += 0.012
  return rig
}

export { buildPotato as build }
