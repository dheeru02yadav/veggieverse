import * as THREE from 'three'
import { createRig, fixSphereSeam, lathe, limbMats, noise3, rand, segs, skin, smoothProfile, taperTube } from './kit'
import { basis, bend, blade, C, mergeAll, paint, placed, smooth, tint, V3 } from './parts/a-helpers'
import type { Quality } from './types'

/** Cara the Carrot — curious little adventurer with a teal explorer bandana and a feathery frond top. */
export function buildCarrot(q: Quality) {
  const body = new THREE.Group()

  // ── root: long tapered cone, tip dangles between the legs ──
  const ctrl: [number, number][] = [
    [0.004, -0.27], [0.03, -0.22], [0.075, -0.1], [0.135, 0.08], [0.195, 0.32], [0.25, 0.6],
    [0.295, 0.88], [0.315, 1.06], [0.302, 1.2], [0.25, 1.32], [0.15, 1.4], [0.045, 1.428], [0, 1.432],
  ]
  const prof = smoothProfile(ctrl, segs(q, 200))
  const rAt = (y: number) => {
    for (let i = 1; i < prof.length; i++) {
      const [r0, y0] = prof[i - 1], [r1, y1] = prof[i]
      if ((y >= y0 && y <= y1) || (y <= y0 && y >= y1)) return r0 + (r1 - r0) * ((y - y0) / (y1 - y0 || 1))
    }
    return 0
  }
  const bx = (y: number) => 0.075 * Math.pow(Math.max(0, (0.85 - y) / 1.12), 2)
  // horizontal growth rings: partial grooves at irregular heights, kept off the face
  const rings = Array.from({ length: 17 }, (_, k) => ({
    y: -0.18 + k * 0.088 + (rand(k + 3) - 0.5) * 0.035,
    d: 0.028 + rand(k + 20) * 0.03, w: 0.011 + rand(k + 40) * 0.008,
    ph: rand(k + 60) * 6.28, span: 0.45 + rand(k + 80) * 0.5,
  }))
  const groove = (a: number, y: number) => {
    let g = 0
    const faceDamp = 1 - 0.9 * smooth(0.25, 0.75, Math.cos(a)) * smooth(0.68, 0.78, y) * (1 - smooth(1.1, 1.16, y))
    for (const R of rings) {
      const dy = (y - R.y) / R.w
      if (Math.abs(dy) > 3) continue
      const cover = smooth(1 - R.span, 1.25 - R.span, 0.5 + 0.5 * Math.cos(a - R.ph))
      g += R.d * Math.exp(-dy * dy) * cover
    }
    return g * faceDamp
  }
  const geo = lathe(prof, segs(q, 56), (a, y, r) => r * (1 - groove(a, y) + 0.012 * noise3(Math.sin(a) * 2, y * 4, Math.cos(a) * 2)))
  const cTop = C(0xe85d0c), cMid = C(0xf57a14), cTip = C(0xffa646), cGroove = C(0xb84506), cCrown = C(0x9a6a14)
  paint(geo, (p, _i, c) => {
    const a = Math.atan2(p.x, p.z)
    c.copy(cMid)
    if (p.y > 0.7) c.lerp(cTop, smooth(0.7, 1.3, p.y) * 0.7)
    if (p.y < 0.5) c.lerp(cTip, smooth(0.5, -0.25, p.y) * 0.75)
    c.lerp(cGroove, Math.min(1, groove(a, p.y) / 0.045) * 0.8)
    c.multiplyScalar(1 + 0.05 * noise3(p.x * 9, p.y * 9, p.z * 9))
    if (p.y > 1.36) c.lerp(cCrown, smooth(1.36, 1.43, p.y) * 0.75)
  })
  bend(geo, (y) => [bx(y), 0.25 * bx(y)])
  geo.computeVertexNormals(); fixSphereSeam(geo)
  const skinMat = skin(0xffffff, {
    roughness: 0.33, clearcoat: 0.7, clearcoatRoughness: 0.18, vertexColors: true, detail: 0.1,
    sheen: 0.25, sheenColor: 0xffd0a0, rim: 0.3, cooked: 0xd88a6a,
  })
  const root = new THREE.Mesh(geo, skinMat)
  body.add(root)

  // ── frond top: many feathery, finely divided fronds in three springy clumps ──
  const leafletVariants = [0x3c9a2a, 0x48a830, 0x2f8624].map((col) => {
    const g = blade(1, 0.36, { segL: 4, segW: 2, fold: 0.45, curl: 0.5, outline: (v) => Math.pow(Math.sin(Math.PI * Math.pow(v, 0.7)), 0.8) }).geo
    const base = C(col).multiplyScalar(0.8), tip = C(col).offsetHSL(0.02, 0.05, 0.08)
    return paint(g, (p, _i, c) => c.copy(base).lerp(tip, Math.min(1, p.y)))
  })
  const UP = V3(0, 1, 0)
  const crownY = 1.395
  const frondGeos: THREE.BufferGeometry[][] = [[], [], []]
  const nFronds = q === 'low' ? 7 : 10
  for (let i = 0; i < nFronds; i++) {
    const az = (i / nFronds) * Math.PI * 2 + (rand(i + 5) - 0.5) * 0.5
    const D = V3(Math.sin(az), 0, Math.cos(az) * 0.75)
    const lean = 0.35 + rand(i + 9) * 0.35
    const len = 0.42 + rand(i + 11) * 0.2 + (Math.abs(D.x) < 0.5 ? 0.1 : 0)
    const b = D.clone().multiplyScalar(0.035)
    const pts = [0, 0.25, 0.5, 0.75, 1].map((t) => b.clone()
      .addScaledVector(D, lean * len * Math.pow(t, 1.25))
      .add(V3(0, len * t * (1 - 0.22 * t * t * lean), 0)))
    const curve = new THREE.CatmullRomCurve3(pts)
    const parts: THREE.BufferGeometry[] = [tint(taperTube(pts, 0.017, 0.005, 5, 14), 0x86bf3e)]
    const L = new THREE.Vector3().crossVectors(UP, D).normalize()
    const nb = q === 'low' ? 5 : 7
    for (let k = 0; k < nb; k++) {
      const t = 0.26 + (k / nb) * 0.68
      const side = k % 2 ? 1 : -1
      const s = curve.getPointAt(t), T = curve.getTangentAt(t)
      const dir = T.clone().multiplyScalar(0.55).addScaledVector(L, side).addScaledVector(UP, 0.18).normalize()
      const bl = len * 0.3 * (1 - 0.62 * (t - 0.26) / 0.68)
      const e = s.clone().addScaledVector(dir, bl)
      const mid = s.clone().addScaledVector(dir, bl * 0.5).addScaledVector(UP, bl * 0.12)
      parts.push(tint(taperTube([s, mid, e], 0.006, 0.0025, 4, 5), 0x7fb83a))
      const S2 = new THREE.Vector3().crossVectors(dir, UP).normalize()
      const sz = 0.075 * (1 - 0.35 * (t - 0.26) / 0.68)
      for (const f of [0.3, 0.55, 0.8]) {
        const qp = s.clone().addScaledVector(dir, bl * f).addScaledVector(UP, bl * 0.1 * Math.sin(Math.PI * f))
        for (const sg of [-1, 1]) {
          const ld = dir.clone().addScaledVector(S2, sg * 0.95).addScaledVector(UP, 0.3).normalize()
          const v = leafletVariants[(i + k + (sg > 0 ? 1 : 0)) % 3]
          parts.push(placed(v, basis(qp, ld, V3(0, 1, 0.6), sz * 0.85, sz * 0.85, sz * 0.85)))
        }
      }
      parts.push(placed(leafletVariants[(i + k) % 3], basis(e, dir.clone().addScaledVector(UP, 0.2), V3(0, 1, 0.6), sz, sz, sz)))
    }
    // tip cluster
    const tp = curve.getPointAt(1), tt = curve.getTangentAt(1)
    for (const sg of [-1, 0, 1]) {
      const ld = tt.clone().addScaledVector(L, sg * 0.7).normalize()
      parts.push(placed(leafletVariants[(i + sg + 3) % 3], basis(tp, ld, V3(0, 1, 0.6), 0.075, 0.075, 0.075)))
    }
    const grp = D.x < -0.35 ? 0 : D.x > 0.35 ? 2 : 1
    frondGeos[grp].push(mergeAll(parts))
  }
  const frondMat = skin(0xffffff, {
    roughness: 0.5, vertexColors: true, sheen: 0.6, sheenColor: 0xd8ffb0, detail: 0, rim: 0.22,
    side: THREE.DoubleSide, cooked: 0x8a8a50,
  })
  const frondSway: THREE.Group[] = []
  const springy: { obj: THREE.Object3D; strength: number }[] = []
  frondGeos.forEach((gs, gi) => {
    if (!gs.length) return
    const outer = new THREE.Group(); outer.position.set(0, crownY, 0)
    const inner = new THREE.Group()
    const m = new THREE.Mesh(mergeAll(gs), frondMat)
    m.userData.noFace = true
    inner.add(m); outer.add(inner); body.add(outer)
    inner.userData.side = gi - 1
    frondSway.push(inner)
    springy.push({ obj: outer, strength: 0.9 })
  })

  // ── misc: crown collar + fine root hairs (one mesh) ──
  const misc: THREE.BufferGeometry[] = []
  const collar = lathe(smoothProfile([[0.075, 1.34], [0.085, 1.4], [0.06, 1.46], [0.035, 1.5], [0.0, 1.505]], 12), 16)
  misc.push(paint(collar, (p, _i, c) => c.copy(C(0x6aa832)).lerp(C(0x9a7a2a), smooth(1.42, 1.36, p.y))))
  const hairCol = C(0xf0b070)
  for (let i = 0; i < 16; i++) {
    const y = -0.2 + rand(i + 100) * 0.5
    const a = rand(i + 130) * Math.PI * 2
    const r = rAt(y) * 0.97
    const s = V3(Math.sin(a) * r + bx(y), y, Math.cos(a) * r + 0.25 * bx(y))
    const out = V3(Math.sin(a), -0.6, Math.cos(a)).normalize()
    const l = 0.04 + rand(i + 150) * 0.06
    const m1 = s.clone().addScaledVector(out, l * 0.5).add(V3(0, -l * 0.1, 0))
    misc.push(tint(taperTube([s, m1, s.clone().addScaledVector(out, l).add(V3(0, -l * 0.35, 0))], 0.0045, 0.0012, 3, 5), hairCol))
  }
  const tipP = V3(bx(-0.27), -0.268, 0.25 * bx(-0.27))
  misc.push(tint(taperTube([tipP, tipP.clone().add(V3(0.01, -0.04, 0.005)), tipP.clone().add(V3(0.03, -0.075, 0.01))], 0.005, 0.0012, 4, 6), hairCol))
  const miscMat = skin(0xffffff, { roughness: 0.55, vertexColors: true, sheen: 0.4, sheenColor: 0xfff0c0, detail: 0, rim: 0.2, cooked: 0xa08a60 })
  const miscMesh = new THREE.Mesh(mergeAll(misc), miscMat)
  miscMesh.userData.noFace = true
  body.add(miscMesh)

  // ── accent: teal explorer bandana tied on the side, with springy tails ──
  const by0 = 1.13, by1 = 1.255
  const band = lathe(smoothProfile([
    [rAt(by0) + 0.003, by0], [rAt(by0 + 0.015) + 0.017, by0 + 0.015], [rAt((by0 + by1) / 2) + 0.022, (by0 + by1) / 2],
    [rAt(by1 - 0.015) + 0.017, by1 - 0.015], [rAt(by1) + 0.003, by1],
  ], 14), segs(q, 56), (a, y, r) => r * (1 + 0.012 * Math.sin(a * 7 + y * 30)))
  const teal = C(0x14a39b), tealDark = C(0x0b6f6a), dot = C(0xfff4d6)
  paint(band, (p, _i, c) => {
    const a = Math.atan2(p.x, p.z), v = (p.y - by0) / (by1 - by0)
    c.copy(teal).lerp(tealDark, smooth(0.25, 0, v) * 0.6 + smooth(0.75, 1, v) * 0.6)
    // tiny cream polka dots
    const da = ((a / (Math.PI * 2)) * 18 + (v > 0.5 ? 0.5 : 0)) % 1
    const dd = Math.hypot((da - 0.5) * 2.2, (((v * 2) % 1) - 0.5) * 2.6)
    c.lerp(dot, smooth(0.55, 0.35, dd) * 0.9)
  })
  bend(band, (y) => [bx(y), 0.25 * bx(y)])
  band.computeVertexNormals()
  const knotA = -2.15
  const kr = rAt(1.19) + 0.02
  const knotP = V3(Math.sin(knotA) * kr, 1.19, Math.cos(knotA) * kr)
  const knot = tint(new THREE.SphereGeometry(0.045, 14, 10), 0x14a39b)
  knot.scale(1, 0.8, 0.8)
  const bandMat = skin(0xffffff, { roughness: 0.7, vertexColors: true, sheen: 1, sheenColor: 0xbff5ee, detail: 0.15, rim: 0.25 })
  const bandMesh = new THREE.Mesh(mergeAll([band, placed(knot, new THREE.Matrix4().makeTranslation(knotP.x, knotP.y, knotP.z))]), bandMat)
  bandMesh.userData.noFace = true
  body.add(bandMesh)
  const tailOut = V3(Math.sin(knotA), 0, Math.cos(knotA))
  const tails: THREE.BufferGeometry[] = []
  for (const [k, dy] of [[0, -0.6], [1, -0.15]] as [number, number][]) {
    const t = blade(0.17 - k * 0.03, 0.08, { segL: 8, segW: 4, curl: 0.5, fold: 0.2, wave: 0.3, waveFreq: 8, seed: k, outline: (v) => 0.7 + 0.3 * Math.sin(Math.PI * v) - 0.35 * v })
    paint(t.geo, (_p, _i, c) => c.copy(teal))
    tails.push(placed(t.geo, basis(V3(), tailOut.clone().add(V3(k ? 0.4 : -0.3, dy, 0)).normalize(), V3(0, 1, 0).add(tailOut.clone().multiplyScalar(-0.5)))))
  }
  const tailPiv = new THREE.Group(); tailPiv.position.copy(knotP)
  const tailMesh = new THREE.Mesh(mergeAll(tails), (() => { const m = bandMat.clone(); m.side = THREE.DoubleSide; return m })())
  tailMesh.userData.noFace = true
  tailPiv.add(tailMesh); body.add(tailPiv)
  springy.push({ obj: tailPiv, strength: 1.3 })

  const S = 0.9 // overall body scale (keeps the tall frond top in frame)
  body.scale.setScalar(S)
  const L = limbMats(0x4ea83a, 0x0f8a82)
  let cooked = 0
  const peek = { next: 4 + rand(7) * 3, t0: -10 }
  const rig = createRig({
    id: 'carrot', q, body, bodyHeight: (1.43 + 0.55) * S,
    face: {
      y: 0.9 * S, z: 0, scale: 1.08, eyeSpacing: 0.125, eyeSize: 0.084, eyeShape: [0.98, 1.22], iris: 0x2a7cd0,
      brow: 0x7a3010, browThickness: 0.013, lips: 0xb8400c, cheek: 0xff8a78, cheekOpacity: 0.55, mouthY: -0.125, mouthWidth: 0.095,
    },
    lidColor: 0xf2761a,
    arms: { y: 0.7 * S, x: (rAt(0.7) - 0.03) * S, z: 0.02, len: 0.42, r: 0.036, mat: L.limb, handMat: L.hand },
    legs: { x: 0.11, len: 0.28, r: 0.044, mat: L.limb, shoeMat: L.shoe },
    cookable: [skinMat, frondMat, miscMat],
    springy,
    idle: { bob: 0.032, speed: 2.5, sway: 0.045, armSwing: 0.14 },
    onUpdate: (r, t) => {
      frondSway.forEach((g, i) => {
        const s = g.userData.side as number
        g.rotation.z = Math.sin(t * 1.9 + i * 1.7) * 0.06 - s * cooked * 0.5
        g.rotation.x = Math.sin(t * 1.4 + i * 2.3) * 0.045 + (s === 0 ? -cooked * 0.45 : 0)
        g.scale.y = 1 - cooked * 0.2
      })
      // curious peek: every few seconds tilt the head and glance to the side
      if (t > peek.next && !r.playing) { peek.t0 = t; peek.next = t + 6 + rand(Math.floor(t)) * 4 }
      const u = (t - peek.t0) / 1.6
      if (u >= 0 && u <= 1) {
        const k = Math.sin(Math.PI * u)
        r.pivot.rotation.z += 0.11 * k
        r.pivot.rotation.y += 0.28 * k
      }
    },
    onCooked: (a) => { cooked = a },
  })
  return rig
}

export { buildCarrot as build }
