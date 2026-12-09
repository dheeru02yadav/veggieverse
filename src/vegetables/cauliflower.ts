import * as THREE from 'three'
import { createRig, lathe, leafGeometry, limbMats, rand, segs, shapedSphere, skin, smoothProfile } from './kit'
import type { Quality } from './types'
import { fitFace, merge, paint, smoothstep } from './parts/b-helpers'

/** fibonacci-sphere seed directions with a little jitter */
function seeds(n: number, jitter: number, salt: number) {
  const out: THREE.Vector3[] = []
  const ga = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < n; i++) {
    const y = 1 - (i + 0.5) / n * 2
    const r = Math.sqrt(1 - y * y)
    const a = i * ga + (rand(i + salt) - 0.5) * jitter
    out.push(new THREE.Vector3(Math.cos(a) * r, y + (rand(i * 3 + salt) - 0.5) * jitter * 0.3, Math.sin(a) * r).normalize())
  }
  return out
}
/** rounded cellular bump: 1 in the middle of a floret, 0 in the crease between florets */
function cellBump(d: THREE.Vector3, pts: THREE.Vector3[], w: number) {
  let b1 = -2, b2 = -2
  for (const p of pts) {
    const k = d.dot(p)
    if (k > b1) { b2 = b1; b1 = k } else if (k > b2) b2 = k
  }
  const f1 = Math.acos(Math.min(1, b1)), f2 = Math.acos(Math.min(1, b2))
  return Math.sqrt(smoothstep(0, w, f2 - f1))
}

/** Callie the Cauliflower — a soft creamy cloud of florets hugged by big curling leaves. */
export function buildCauliflower(q: Quality) {
  const body = new THREE.Group()
  const R = 0.62
  const cY = 0.74 // curd centre
  const big = seeds(30, 0.5, 11), small = seeds(190, 0.6, 97)
  const faceLat = 0.08
  const bumps: number[] = []
  const curdGeo = shapedSphere(R, segs(q, 150), segs(q, 110), (d, o) => {
    // calm, smoother patch where the face sits
    const fm = Math.exp(-((Math.atan2(d.x, d.z) / 0.62) ** 2)) * Math.exp(-(((d.y - faceLat) / 0.42) ** 2)) * smoothstep(-0.2, 0.3, d.z)
    const B = cellBump(d, big, 0.34), S = cellBump(d, small, 0.14)
    const bump = B * (1 - 0.65 * fm) * 0.075 + S * (1 - 0.7 * fm) * 0.03
    bumps.push(B * 0.6 + S * 0.4)
    const flat = d.y < -0.35 ? (d.y + 0.35) * 0.35 : 0 // flatter underside
    const r = R * (1 + bump - 0.07 + flat)
    o.set(d.x * r * 1.04, d.y * r * 0.88, d.z * r)
  })
  curdGeo.translate(0, cY, 0)
  const cream = new THREE.Color(0xfbf3dc), crease = new THREE.Color(0xc9ad7c), under = new THREE.Color(0xe2dba8)
  paint(curdGeo, (p, i, c) => {
    const k = bumps[i] ?? 0.5
    c.copy(crease).lerp(cream, smoothstep(0.1, 0.75, k))
    c.lerp(under, smoothstep(cY - 0.1, cY - 0.5, p.y) * 0.6)
  })
  const curdMat = skin(0xffffff, { roughness: 0.72, sheen: 0.55, sheenColor: 0xfff2d0, vertexColors: true, detail: 0.18, detailRepeat: 3, rim: 0.3, cooked: 0xe0a35a })
  const curd = new THREE.Mesh(curdGeo, curdMat)
  body.add(curd)

  // short thick pale stalk under everything
  const stalkMat = skin(0xe6ecc4, { roughness: 0.55, sheen: 0.4, sheenColor: 0xffffff, detail: 0.15, cooked: 0xc8a060 })
  const stalk = new THREE.Mesh(lathe(smoothProfile([[0, 0], [0.14, 0.0], [0.17, 0.05], [0.15, 0.16], [0.2, 0.28], [0, 0.3]], 16), segs(q, 28)), stalkMat)
  stalk.userData.noFace = true
  body.add(stalk)

  // big leaves curling up around the curd (vertex-coloured veins, sheen, pale base)
  const leafMat = skin(0xffffff, { roughness: 0.5, sheen: 0.45, sheenColor: 0xd8ffc0, vertexColors: true, detail: 0.12, side: THREE.DoubleSide, rim: 0.18, cooked: 0x9a9a52 })
  const leafBase = new THREE.Color(0xc2df9c), leafBody = new THREE.Color(0x3b8c38), leafEdge = new THREE.Color(0x2a6a2c), vein = new THREE.Color(0xc8e6a6)
  const makeLeaf = (len: number, wid: number, curl: number) => {
    const g = leafGeometry(len, wid, { curl, fold: 0.3, wave: 0.07, waveFreq: 16, tipSharp: 0.7, base: 0.3, segL: segs(q, 22), segW: segs(q, 12) })
    const uv = g.attributes.uv as THREE.BufferAttribute
    return paint(g, (_p, i, c) => {
      const u = uv.getX(i), v = uv.getY(i)
      const off = Math.abs(u - 0.5)
      c.copy(leafBody).lerp(leafEdge, smoothstep(0.25, 0.5, off) * 0.6).lerp(leafBase, 1 - smoothstep(0.0, 0.2, v))
      const mid = 1 - smoothstep(0.015, 0.05, off)
      const lat = (v * 6 - off * 3.2) % 1
      const lv = (1 - smoothstep(0.0, 0.09, Math.min(lat, 1 - lat))) * (1 - smoothstep(0.1, 0.42, off)) * smoothstep(0.1, 0.25, v)
      c.lerp(vein, Math.min(1, mid * 0.9 + lv * 0.6))
    })
  }
  const leaves: THREE.Group[] = []
  const specs = [
    // [angle around (0 = front), length, width, lean outward, curl]
    [0.52 * Math.PI, 1.08, 0.66, 0.55, 0.7], [-0.52 * Math.PI, 1.08, 0.66, 0.55, 0.7],
    [0.78 * Math.PI, 1.12, 0.7, 0.5, 0.6], [-0.78 * Math.PI, 1.12, 0.7, 0.5, 0.6],
    [Math.PI, 1.1, 0.7, 0.48, 0.55],
    [0.26 * Math.PI, 0.66, 0.52, 0.8, 1.0], [-0.26 * Math.PI, 0.66, 0.52, 0.8, 1.0],
    [0.02, 0.5, 0.46, 0.95, 1.1],
  ]
  specs.forEach(([ang, len, wid, lean, curl], i) => {
    const yaw = new THREE.Group(); yaw.rotation.y = ang
    const piv = new THREE.Group()
    piv.position.set(0, 0.12, 0.4)
    piv.rotation.x = lean + (rand(i) - 0.5) * 0.08
    const leaf = new THREE.Mesh(makeLeaf(len, wid, curl), leafMat)
    leaf.userData.noFace = true
    piv.add(leaf)
    yaw.add(piv)
    body.add(yaw)
    leaves.push(piv)
  })

  // Callie's accent: a little pink daisy tucked into her florets
  const petalMat = skin(0xff8fbf, { roughness: 0.4, sheen: 0.6, sheenColor: 0xffe0f0, detail: 0, rim: 0.3 })
  const centreMat = skin(0xffcf3a, { roughness: 0.5, detail: 0.2 })
  const petals: THREE.BufferGeometry[] = []
  for (let k = 0; k < 7; k++) {
    const g = new THREE.SphereGeometry(0.05, 12, 8)
    g.scale(0.55, 1, 0.25); g.translate(0, 0.055, 0); g.rotateZ((k / 7) * Math.PI * 2)
    petals.push(g)
  }
  const daisy = new THREE.Group()
  const pm = new THREE.Mesh(merge(petals), petalMat)
  const cm = new THREE.Mesh(new THREE.SphereGeometry(0.034, 14, 10).scale(1, 1, 0.55), centreMat)
  cm.position.z = 0.012
  daisy.add(pm, cm)
  const dd = new THREE.Vector3(-0.58, 0.62, 0.5).normalize()
  daisy.position.set(dd.x * R * 1.02, cY + dd.y * R * 0.88, dd.z * R * 1.0)
  daisy.lookAt(daisy.position.clone().add(dd.clone().multiplyScalar(2)))
  daisy.scale.setScalar(1.3)
  pm.userData.noFace = cm.userData.noFace = true
  body.add(daisy)

  const L = limbMats(0x86b860, 0xb48ae0)
  return createRig({
    id: 'cauliflower', q, body, bodyHeight: cY + R * 0.9 + 0.05,
    face: fitFace(body, {
      y: cY + 0.05, z: 0, scale: 1.2, eyeSpacing: 0.138, eyeSize: 0.08, eyeShape: [1, 1.08],
      iris: 0x6b4426, brow: 0xa07a52, browThickness: 0.01, cheek: 0xff8a9e, cheekOpacity: 0.6,
      lips: 0xd25d6c, mouthWidth: 0.09, mouthY: -0.13,
    }, 0.006, [curd]),
    lidColor: 0xf3ead0,
    arms: { y: cY - 0.22, x: 0.56, z: 0.08, len: 0.42, r: 0.036, mat: L.limb, handMat: L.hand, rest: 0.42 },
    legs: { x: 0.17, len: 0.26, r: 0.05, mat: L.limb, shoeMat: L.shoe },
    cookable: [curdMat, leafMat, stalkMat],
    idle: { bob: 0.022, speed: 1.8, sway: 0.035, squash: 0.03, armSwing: 0.1 },
    springy: leaves.map((obj) => ({ obj, strength: 0.7 })),
    onUpdate: (_r, t) => {
      // soft breathing: the leaves open and close a touch, like a gentle hug
      leaves.forEach((l, i) => { l.scale.setScalar(1 + Math.sin(t * 1.8 + i * 0.9) * 0.015) })
      daisy.rotation.z = Math.sin(t * 1.4) * 0.12
    },
    onCooked: (k) => { leaves.forEach((l) => { l.scale.y = 1 - k * 0.15 }) },
  })
}

export { buildCauliflower as build }
