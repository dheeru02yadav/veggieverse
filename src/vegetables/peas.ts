import * as THREE from 'three'
import { createRig, Face, leafGeometry, limbMats, rand, segs, shapedSphere, skin, noise3 } from './kit'
import type { Expression, Quality } from './types'
import { cappedTube, fitFace, merge, paint, smoothstep, spiralPoints, thickGrid, V } from './parts/b-helpers'

/**
 * The Pea Pod Trio — an open, smiling pea pod with three round peas peeking out. Pip (the big one in
 * the middle) talks for the team and wears a propeller beanie; the two podmates giggle and hop along.
 */
export function buildPeas(q: Quality) {
  const body = new THREE.Group()

  // ── the pod: an open boat-shaped shell, ends curving up like a smile; back valve high, front valve low ──
  const LEN = 1.64, W0 = 0.34, H0 = 0.3, YC = 0.3
  const spineY = (v: number) => YC + 0.17 * (2 * v - 1) ** 2 + 0.07 * (2 * v - 1) ** 10
  const prof = (v: number) => Math.pow(Math.sin(Math.PI * v), 0.55)
  const PHI_B = 2.75, PHI_F = 1.28, TH = 0.026
  const nu = segs(q, 40), nv = segs(q, 90)
  const podGeo = thickGrid(nu, nv, (u, v, inner, out) => {
    const phi = -PHI_B + u * (PHI_B + PHI_F)
    const k = prof(v)
    const w = Math.max(0, W0 * k - (inner ? TH : 0)), h = Math.max(0, H0 * k - (inner ? TH : 0))
    let z = Math.sin(phi) * w
    const y = -Math.cos(phi) * h
    // valves splay open: the back one leans back, the front one folds forward
    if (phi < -Math.PI / 2) z -= (-phi - Math.PI / 2) * 0.32 * w
    if (phi > Math.PI / 2) z += (phi - Math.PI / 2) * 0.5 * w
    out.set((v - 0.5) * LEN, spineY(v) + y, z)
  }, { poleV0: true, poleV1: true, rimU0: true, rimU1: true })
  const outerCount = (nu + 1) * (nv + 1)
  const podOut = new THREE.Color(0x4fae32), podDeep = new THREE.Color(0x2f7f24), podIn = new THREE.Color(0x9fd870), podSeam = new THREE.Color(0x8fd060)
  paint(podGeo, (p, i, c) => {
    if (i >= outerCount && i < outerCount * 2) { c.copy(podIn).multiplyScalar(0.94 + 0.08 * noise3(p.x * 6, p.y * 6, p.z * 6)); return }
    c.copy(podOut).lerp(podDeep, smoothstep(YC + 0.05, YC - 0.3, p.y) * 0.5)
    c.lerp(podSeam, smoothstep(0.05, 0.0, Math.abs(p.y - (YC - H0 * 0.98))) * 0.4)
    c.multiplyScalar(1 + 0.05 * noise3(p.x * 7, p.y * 7, p.z * 7))
  })
  const podMat = skin(0xffffff, {
    roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.12, vertexColors: true, sheen: 0.3, sheenColor: 0xeaffd0,
    detail: 0.06, rim: 0.28, side: THREE.DoubleSide, cooked: 0x7a9a50,
  })
  const pod = new THREE.Mesh(podGeo, podMat)
  pod.userData.noFace = true
  body.add(pod)

  // ── calyx + curly stem at the left tip, springy tendril at the right tip ──
  const vine = skin(0x3f9a2c, { roughness: 0.45, clearcoat: 0.4, sheen: 0.5, sheenColor: 0xe0ffc0, detail: 0.08, side: THREE.DoubleSide, cooked: 0x6e7a34 })
  const tipL = V(-LEN / 2, spineY(0), 0), tipR = V(LEN / 2, spineY(1), 0)
  const stemPivot = new THREE.Group(); stemPivot.position.copy(tipL).add(V(0.02, 0, 0))
  const sepals: THREE.BufferGeometry[] = []
  for (let k = 0; k < 5; k++) {
    const g = leafGeometry(0.16, 0.07, { curl: 0.5, fold: 0.4, tipSharp: 1.3, segL: 8, segW: 4 })
    g.rotateX(-0.5) // fold back over the pod
    g.rotateZ(-Math.PI / 2) // point along +x (onto the pod)
    g.rotateX((k / 5) * Math.PI * 2)
    sepals.push(g)
  }
  const calyx = new THREE.Mesh(merge([...sepals, cappedTube([V(0, 0, 0), V(-0.07, 0.03, 0), V(-0.12, 0.1, 0), V(-0.1, 0.17, 0.02)], 0.03, 0.02, 10, 16)]), vine)
  stemPivot.add(calyx)
  const tendrilPivot = new THREE.Group(); tendrilPivot.position.copy(tipR)
  const runner = [V(0, 0, 0), V(0.06, 0.06, 0), V(0.1, 0.14, 0.01)]
  const coil = spiralPoints(2.4, 0.06, 0.012, 46, 0.04).map((p) => V(0.1 + p.x * 0.9, 0.14 + p.y, 0.01 + p.z))
  const tendril = new THREE.Mesh(cappedTube([...runner, ...coil.slice(2)], 0.016, 0.006, 8, 90), vine)
  tendrilPivot.add(tendril)
  calyx.userData.noFace = tendril.userData.noFace = true
  body.add(stemPivot, tendrilPivot)

  // ── the three peas ──
  const peaGreen = 0x7ccf4a
  const peaMat = skin(0xffffff, { roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08, vertexColors: true, detail: 0.04, rim: 0.32, cooked: 0x9ab860 })
  const makePea = (r: number, seed: number) => {
    const g = shapedSphere(r, segs(q, 48), segs(q, 36), (d, o) => o.copy(d).multiplyScalar(r * (1 + 0.012 * noise3(d.x * 2 + seed, d.y * 2, d.z * 2))))
    const lo = new THREE.Color(0x3f9a28), hi = new THREE.Color(0xa6e070), mid = new THREE.Color(peaGreen)
    paint(g, (p, _i, c) => { const y = p.y / r; c.copy(mid).lerp(hi, smoothstep(0.2, 1, y) * 0.35).lerp(lo, smoothstep(0.0, -1, y) * 0.5) })
    return new THREE.Mesh(g, peaMat)
  }
  const RP = 0.3, RS = 0.235
  const pipY = YC + 0.085
  const pip = makePea(RP, 0)
  pip.position.set(0, pipY, 0.0)
  body.add(pip)
  const sideX = 0.485
  const sides = [-1, 1].map((s, i) => {
    const g = new THREE.Group()
    const v = 0.5 + (s * sideX) / LEN
    g.position.set(s * sideX, spineY(v) + 0.075, 0.0)
    const m = makePea(RS, 3 + i * 5)
    g.add(m)
    body.add(g)
    return { g, m, base: g.position.clone(), s }
  })

  // podmate faces: each its own little Face with different eyes (Pea on the left has lashes, Pod on the right big brows)
  body.updateMatrixWorld(true)
  const sideFaces = sides.map(({ g, m, s }) => {
    const opts = fitFace(body, {
      x: g.position.x, y: g.position.y + 0.03, z: 0, scale: 0.62, tiltX: undefined as number | undefined,
      eyeSpacing: s < 0 ? 0.135 : 0.125, eyeSize: s < 0 ? 0.085 : 0.078, eyeShape: (s < 0 ? [0.95, 1.2] : [1.08, 1.05]) as [number, number],
      iris: s < 0 ? 0x2f6fd8 : 0x8a4a1a, lashes: s < 0, brow: s < 0 ? 0x2a5a1a : 0x1f4012, browThickness: s < 0 ? 0.011 : 0.018,
      cheek: 0xff7f96, cheekOpacity: 0.6, lips: 0x2f6a1e, mouthWidth: s < 0 ? 0.09 : 0.11, mouthY: -0.125,
    }, 0.004, [m])
    const f = new Face(opts)
    f.setLidColor(peaGreen)
    f.group.position.set(0, opts.y - g.position.y, -opts.z)
    f.group.rotation.x = opts.tiltX ?? 0
    g.add(f.group)
    return f
  })

  // ── accent: Pip's propeller beanie (no one else in the cast has one) ──
  const hat = new THREE.Group()
  const capGeo = new THREE.SphereGeometry(RP * 1.035, segs(q, 36), segs(q, 14), 0, Math.PI * 2, 0, Math.PI * 0.3)
  const yel = new THREE.Color(0xffc414), blu = new THREE.Color(0x2f7dff)
  paint(capGeo, (p, _i, c) => {
    const a = Math.atan2(p.x, p.z) + Math.PI
    c.copy(Math.floor((a / (Math.PI * 2)) * 6 + 0.5) % 2 ? yel : blu)
  })
  const capMat = skin(0xffffff, { roughness: 0.45, sheen: 0.6, sheenColor: 0xffffff, vertexColors: true, detail: 0.15, rim: 0.3 })
  const cap = new THREE.Mesh(capGeo, capMat)
  const brim = new THREE.Mesh(new THREE.TorusGeometry(RP * 1.035 * Math.sin(Math.PI * 0.3), 0.016, 8, segs(q, 40)), skin(0x3a8dff, { roughness: 0.4, detail: 0, rim: 0.3 }))
  brim.rotation.x = Math.PI / 2; brim.position.y = RP * 1.035 * Math.cos(Math.PI * 0.3)
  const redMat = skin(0xff4a3d, { roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08, detail: 0, rim: 0.3 })
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.07, 10), redMat)
  post.position.y = RP * 1.035 + 0.03
  const prop = new THREE.Group(); prop.position.y = RP * 1.035 + 0.07
  const hub = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10), redMat)
  const blades = new THREE.Mesh(merge([-1, 1].map((s) => {
    const b = new THREE.SphereGeometry(1, 14, 8); b.scale(0.11, 0.012, 0.035); b.rotateX(s * 0.35); b.translate(s * 0.1, 0, 0)
    return b
  })), redMat)
  prop.add(hub, blades)
  hat.add(cap, brim, post, prop)
  hat.position.set(0, pipY, 0)
  hat.rotation.set(-0.12, 0, 0.18)
  hat.traverse((o) => { o.userData.noFace = true })
  body.add(hat)

  const S = 1.12
  body.scale.setScalar(S)
  const L = limbMats(0x4f9e34, 0x2f6a2a)
  const blinks = sideFaces.map((_, i) => ({ next: 1.2 + i * 1.7, t: -1 }))
  let spin = 0
  const rig = createRig({
    id: 'peas', q, body, bodyHeight: (pipY + RP + 0.12) * S,
    face: fitFace(body, {
      y: (pipY + 0.035) * S, z: 0, scale: 0.84, eyeSpacing: 0.132, eyeSize: 0.092, eyeShape: [1, 1.14],
      iris: 0x3a2a10, brow: 0x234a14, browThickness: 0.013, cheek: 0xff6f86, cheekOpacity: 0.62,
      lips: 0x2a5e1a, mouthWidth: 0.1, mouthY: -0.12, tongue: 0xff7f9a,
    }, 0.004, [pip]),
    lidColor: peaGreen,
    arms: { y: (YC + 0.06) * S, x: 0.6 * S, z: 0.06, len: 0.42, r: 0.038, mat: L.limb, handMat: L.hand, rest: 0.5 },
    legs: { x: 0.24, len: 0.27, r: 0.048, mat: L.limb, shoeMat: L.shoe },
    cookable: [podMat, peaMat, vine],
    idle: { bob: 0.05, speed: 3.2, sway: 0.035, squash: 0.045, armSwing: 0.2 },
    springy: [{ obj: tendrilPivot, strength: 1.5 }, { obj: stemPivot, strength: 0.6 }],
    onUpdate: (r, t, dt) => {
      // giggly podmates hop out of sync with each other
      sides.forEach(({ g, base, s }, i) => {
        const hop = Math.max(0, Math.sin(t * 3.6 + i * 2.1)) ** 2
        g.position.y = base.y + hop * 0.03
        g.rotation.z = Math.sin(t * 2.3 + i * 1.3) * 0.08 - s * hop * 0.05
      })
      // propeller: idles lazily, whirs when the team gets excited
      const fast = r.playing === 'jump' || r.playing === 'bounce' || r.playing === 'cheer' || r.playing === 'dance' || r.playing === 'spin'
      spin += dt * (fast ? 26 : 3 + 2 * Math.sin(t * 0.7))
      prop.rotation.y = spin
      // podmate faces: follow Pip's gaze, chatter along, blink on their own
      sideFaces.forEach((f, i) => {
        f.lookT.copy(r.face.lookT)
        f.talk = r.face.talk * 0.8
        const b = blinks[i]
        if (b.t < 0 && t > b.next) b.t = 0
        if (b.t >= 0) {
          b.t += dt
          f.blink = Math.sin(Math.PI * Math.min(1, b.t / 0.16))
          if (b.t > 0.16) { b.t = -1; f.blink = 0; b.next = t + 1.8 + rand(Math.floor(t * 10) + i) * 3 }
        }
        f.update(dt, t)
      })
    },
    onCooked: (k) => { tendril.scale.setScalar(1 - k * 0.3) },
  })
  // the podmates copy Pip's expressions and tears
  const mainSet = rig.face.setExpression.bind(rig.face)
  rig.face.setExpression = (e: Expression) => { mainSet(e); sideFaces.forEach((f) => f.setExpression(e)) }
  const mainCry = rig.face.cry.bind(rig.face)
  rig.face.cry = (on: boolean) => { mainCry(on); sideFaces.forEach((f) => f.cry(on)) }
  rig.setExpression('happy')
  return rig
}

export { buildPeas as build }
