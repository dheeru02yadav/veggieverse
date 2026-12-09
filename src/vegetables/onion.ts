import * as THREE from 'three'
import { createRig, fixSphereSeam, lathe, limbMats, noise3, rand, segs, skin, smoothProfile, taperTube } from './kit'
import { bend, C, mergeAll, paint, placed, smooth, surfaceHit, V3 } from './parts/a-helpers'
import type { Quality } from './types'

/** Oni the Onion — dramatic, emotional, tear-prone golden onion with a pink diva bow. */
export function buildOnion(q: Quality) {
  const body = new THREE.Group()

  // ── bulb: teardrop lathe with fine vertical veins ──
  const ctrl: [number, number][] = [
    [0.0, 0.0], [0.09, 0.006], [0.24, 0.045], [0.44, 0.15], [0.575, 0.31], [0.615, 0.47], [0.588, 0.63],
    [0.48, 0.82], [0.31, 0.99], [0.16, 1.11], [0.09, 1.18], [0.072, 1.23],
  ]
  const prof = smoothProfile(ctrl, segs(q, 90))
  const rAt = (y: number) => {
    for (let i = 1; i < prof.length; i++) {
      const [r0, y0] = prof[i - 1], [r1, y1] = prof[i]
      if (y >= y0 && y <= y1) return r0 + (r1 - r0) * ((y - y0) / (y1 - y0 || 1))
    }
    return 0.07
  }
  const faceZone = (a: number, y: number) => smooth(0.35, 0.8, Math.cos(a)) * smooth(0.22, 0.32, y) * (1 - smooth(0.72, 0.8, y))
  const vein = (a: number, y: number) => Math.pow(0.5 + 0.5 * Math.cos(a * 13 + 0.35 * Math.sin(y * 5 + a * 2)), 10)
  const geo = lathe(prof, segs(q, 96), (a, y, r) => r * (1 - 0.009 * vein(a, y) * (1 - 0.7 * faceZone(a, y)) + 0.01 * noise3(Math.sin(a) * 1.5, y * 2.5, Math.cos(a) * 1.5)))
  const gold = C(0xc06a18), goldL = C(0xdc9030), copper = C(0x8a3e12), topC = C(0x8e5220), plate = C(0x6a4422), blush = C(0xd8708a)
  paint(geo, (p, _i, c) => {
    const a = Math.atan2(p.x, p.z), y = p.y
    c.copy(gold).lerp(goldL, smooth(0.1, 0.6, noise3(Math.sin(a) * 2, y * 2, Math.cos(a) * 2) + 0.3) * 0.5)
    c.lerp(copper, vein(a, y) * 0.75 * (1 - 0.5 * faceZone(a, y)))
    c.lerp(topC, smooth(0.85, 1.15, y) * 0.8)
    c.lerp(plate, smooth(0.06, 0.0, y))
    // pinkish-purple inner shimmer showing through on the cheeks of the bulb
    c.lerp(blush, smooth(0.3, 0.9, Math.abs(Math.sin(a))) * smooth(0.15, 0.4, y) * (1 - smooth(0.6, 0.9, y)) * 0.18)
  })
  const skinMat = skin(0xffffff, {
    roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.12, vertexColors: true, sheen: 0.25, sheenColor: 0xffb3d9,
    detail: 0.08, rim: 0.26, cooked: 0xb87a50,
  })
  skinMat.iridescence = 0.35
  skinMat.iridescenceIOR = 1.5
  skinMat.iridescenceThicknessRange = [250, 520]
  const bulb = new THREE.Mesh(geo, skinMat)
  body.add(bulb)

  // ── papery outer skin flakes peeling at the bottom (one mesh) ──
  const flakeDefs = [[-2.55, 1.4, 0.44], [1.95, 1.25, 0.38], [-1.05, 0.95, 0.27], [0.6, 0.85, 0.22], [3.05, 1.1, 0.5]]
  const flakeGeos = flakeDefs.map(([a0, span, top], fi) => {
    const nu = 14, nv = 10
    const verts: number[] = [], uvs: number[] = [], idx: number[] = []
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const u = i / nu, t = j / nv
      const phi = a0 + span * (u - 0.5)
      const y1 = top * (1 + 0.1 * noise3(phi * 3, fi, 0)) + 0.022 * Math.sin(phi * 19 + fi)
      const y = 0.02 + (y1 - 0.02) * t
      const edge = Math.abs(u - 0.5) * 2
      const r = rAt(y) * 1.012 + 0.004 + 0.06 * Math.pow(t, 2.6) + 0.018 * Math.pow(edge, 3) * t
      verts.push(Math.sin(phi) * r, y, Math.cos(phi) * r)
      uvs.push(u, t)
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1
      idx.push(a, c, b, b, c, d)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
    g.setIndex(idx)
    g.computeVertexNormals()
    const uv = g.attributes.uv as THREE.BufferAttribute
    const mid = C(0xd0903e), edgeC = C(0x8a4c1c)
    return paint(g, (_p, i, c) => {
      const u = uv.getX(i), t = uv.getY(i)
      c.copy(mid).lerp(edgeC, Math.max(smooth(0.7, 1, t), smooth(0.75, 1, Math.abs(u - 0.5) * 2)) * 0.8)
      c.multiplyScalar(0.92 + 0.12 * Math.sin(u * 40 + fi))
    })
  })
  const flakeMat = skin(0xffffff, { roughness: 0.62, vertexColors: true, side: THREE.DoubleSide, sheen: 0.7, sheenColor: 0xffc0dc, detail: 0.2, rim: 0.3, cooked: 0x8a5a3a })
  flakeMat.transparent = true; flakeMat.opacity = 0.86
  const flakes = new THREE.Mesh(mergeAll(flakeGeos), flakeMat)
  flakes.userData.noFace = true
  body.add(flakes)

  // ── dry twisted neck with a pointed curling tip + root tuft (one mesh) ──
  const neck = lathe(smoothProfile([[0.098, 1.13], [0.088, 1.22], [0.062, 1.32], [0.036, 1.42], [0.016, 1.5], [0.004, 1.56], [0, 1.565]], 30), 20,
    (a, y, r) => r * (1 + 0.16 * Math.cos(5 * a + y * 26)))
  paint(neck, (p, _i, c) => {
    const a = Math.atan2(p.x, p.z)
    c.copy(C(0xc0904e)).lerp(C(0x7a4e22), smooth(1.3, 1.55, p.y)).multiplyScalar(0.85 + 0.2 * (0.5 + 0.5 * Math.cos(5 * a + p.y * 26)))
  })
  bend(neck, (y) => [0.11 * Math.pow(Math.max(0, (y - 1.28) / 0.28), 2), -0.03 * Math.pow(Math.max(0, (y - 1.28) / 0.28), 2)])
  neck.computeVertexNormals(); fixSphereSeam(neck)
  const dry: THREE.BufferGeometry[] = [neck]
  for (let i = 0; i < 18; i++) {
    const a = rand(i + 200) * Math.PI * 2, rho = 0.015 + rand(i + 220) * 0.06
    const s = V3(Math.sin(a) * rho, 0.015, Math.cos(a) * rho)
    const out = V3(Math.sin(a), 0, Math.cos(a))
    const l = 0.07 + rand(i + 240) * 0.08
    const pts = [s, s.clone().addScaledVector(out, l * 0.3).add(V3(0, -l * 0.35, 0)),
      s.clone().addScaledVector(out, l * 0.55).add(V3((rand(i) - 0.5) * 0.03, -l * 0.7, 0)),
      s.clone().addScaledVector(out, l * 0.8).add(V3(0, -l * 0.95, (rand(i + 1) - 0.5) * 0.03))]
    const g = taperTube(pts, 0.0075, 0.002, 4, 8)
    dry.push(paint(g, (p, _i, c) => c.copy(C(0xe8d6ae)).lerp(C(0xa8885a), smooth(0, -0.12, p.y))))
  }
  const dryMat = skin(0xffffff, { roughness: 0.75, vertexColors: true, sheen: 0.4, sheenColor: 0xfff0d0, detail: 0.15, rim: 0.2, cooked: 0x8a6040 })
  const dryMesh = new THREE.Mesh(mergeAll(dry), dryMat)
  dryMesh.userData.noFace = true
  body.add(dryMesh)

  // ── accent: hot-pink diva bow at the base of the neck ──
  const bowParts: THREE.BufferGeometry[] = []
  for (const s of [-1, 1]) {
    const loop = new THREE.SphereGeometry(1, 18, 12)
    const lp = loop.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < lp.count; i++) { // pinch the loop toward the knot
      const x = lp.getX(i), k = 0.35 + 0.65 * Math.abs(x + 1) / 2
      lp.setY(i, lp.getY(i) * k); lp.setZ(i, lp.getZ(i) * k)
    }
    loop.computeVertexNormals()
    bowParts.push(placed(loop, new THREE.Matrix4().compose(V3(s * 0.062, 0.01, 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, s > 0 ? 0 : Math.PI, s * 0.3)), V3(0.065, 0.05, 0.026))))
    const tail = taperTube([V3(0, 0, 0.01), V3(s * 0.025, -0.04, 0.02), V3(s * 0.04, -0.085, 0.012)], 0.016, 0.01, 6, 8)
    tail.scale(1, 1, 0.45)
    bowParts.push(tail)
  }
  bowParts.push(new THREE.SphereGeometry(0.026, 14, 10))
  const bowMat = skin(0xff4f9a, { roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.15, sheen: 0.6, sheenColor: 0xffd0e8, detail: 0, rim: 0.3 })
  const bowPiv = new THREE.Group()
  bowPiv.position.set(0, 1.2, 0.085)
  bowPiv.rotation.set(-0.35, 0, 0.12)
  bowPiv.scale.setScalar(1.5)
  const bow = new THREE.Mesh(mergeAll(bowParts), bowMat)
  bow.userData.noFace = true
  bowPiv.add(bow); body.add(bowPiv)

  const armY = 0.5
  const hit = surfaceHit(bulb, V3(2, armY, 0.04), V3(0, armY, 0.04))
  const armX = hit ? hit.p.x - 0.03 : 0.58

  const L = limbMats(0x6fae48, 0x8a4fb0)
  const mood = { next: 5, t0: -10, crying: false }
  const rig = createRig({
    id: 'onion', q, body, bodyHeight: 1.56,
    face: {
      y: 0.5, z: 0, scale: 1.22, eyeSpacing: 0.13, eyeSize: 0.084, eyeShape: [0.95, 1.26], iris: 0x6a3fa8, lashes: true,
      brow: 0x5a2c10, browThickness: 0.013, lips: 0xa0283e, cheek: 0xff7fa6, cheekOpacity: 0.6, mouthY: -0.125, mouthWidth: 0.09,
    },
    lidColor: 0xd88d30,
    arms: { y: armY, x: armX, z: 0.04, len: 0.42, r: 0.037, mat: L.limb, handMat: L.hand },
    legs: { x: 0.17, len: 0.24, r: 0.046, mat: L.limb, shoeMat: L.shoe },
    cookable: [skinMat, flakeMat, dryMat],
    springy: [{ obj: bowPiv, strength: 1.1 }],
    idle: { bob: 0.02, speed: 2.8, sway: 0.03, armSwing: 0.1 },
    onUpdate: (r, t) => {
      // dramatic moments: every so often Oni is overcome with feelings (and a tear or two)
      if (t > mood.next && !r.playing && !r.state.talking) {
        mood.t0 = t; mood.next = t + 8 + rand(Math.floor(t)) * 5
        r.setExpression('dramatic', 2.4)
        r.face.cry(true); mood.crying = true
      }
      const u = (t - mood.t0) / 2.4
      if (mood.crying && u > 0.85) { mood.crying = false; if (r.playing !== 'cry') r.face.cry(false) }
      const k = u >= 0 && u <= 1 ? Math.sin(Math.PI * u) : 0
      // constant nervous tremble, stronger in a dramatic moment
      const tr = 0.0018 + 0.004 * k
      r.pivot.position.x = Math.sin(t * 47) * tr + Math.sin(t * 31 + 1) * tr * 0.6
      r.pivot.rotation.x += -0.06 * k
      r.pivot.rotation.z += Math.sin(t * 2.1) * 0.05 * k
    },
  })
  return rig
}

export { buildOnion as build }
