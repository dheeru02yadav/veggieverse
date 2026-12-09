import * as THREE from 'three'
import { createRig, leafGeometry, limbMats, segs, shapedSphere, skin, taperTube, fbm3 } from './kit'
import type { Quality } from './types'

/** Tommy the Tomato — glossy, lobed, friendly & energetic. */
export function buildTomato(q: Quality) {
  const body = new THREE.Group()
  const R = 0.72
  // lobed, slightly squashed tomato with a dimple on top and a soft shoulder
  const geo = shapedSphere(R, segs(q, 96), segs(q, 72), (d, o) => {
    const a = Math.atan2(d.x, d.z)
    const lat = d.y
    const lobes = Math.pow(Math.abs(Math.cos(a * 2.5)), 0.6) * 0.055 * (1 - Math.abs(lat)) // 5 lobes
    const dimple = lat > 0.82 ? -(lat - 0.82) * 0.9 : 0
    const bottom = lat < -0.5 ? (lat + 0.5) * 0.18 : 0
    const n = fbm3(d.x * 2.2, d.y * 2.2, d.z * 2.2, 3) * 0.018
    const r = R * (1 + lobes + dimple + bottom + n)
    o.set(d.x * r * 1.06, d.y * r * 0.86, d.z * r * 1.02)
  })
  // vertex colours: warm red with a faint orange flush toward the top & a deeper base
  const pos = geo.attributes.position as THREE.BufferAttribute
  const cols = new Float32Array(pos.count * 3)
  const c = new THREE.Color()
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / (R * 0.86)
    c.set(0xe3261b)
    if (y > 0.55) c.lerp(new THREE.Color(0xf2551c), (y - 0.55) * 0.9)
    if (y < -0.3) c.lerp(new THREE.Color(0xa8100e), (-0.3 - y) * 0.7)
    cols.set([c.r, c.g, c.b], i * 3)
  }
  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3))
  const skinMat = skin(0xffffff, { roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08, vertexColors: true, detail: 0.06, rim: 0.28, cooked: 0xd99070 })
  const ball = new THREE.Mesh(geo, skinMat)
  ball.position.y = R * 0.86
  body.add(ball)

  // calyx: 6 curled sepals + stem
  const green = skin(0x3e9b3a, { roughness: 0.5, sheen: 0.5, sheenColor: 0xc8ffb0, detail: 0.3, side: THREE.DoubleSide, cooked: 0x5f7a32 })
  const top = new THREE.Group()
  top.position.y = R * 0.86 * 2 - 0.06
  for (let i = 0; i < 6; i++) {
    const leaf = new THREE.Mesh(leafGeometry(0.42, 0.14, { curl: -0.9, fold: 0.5, tipSharp: 1.4, segL: 12, segW: 6 }), green)
    const piv = new THREE.Group()
    piv.rotation.y = (i / 6) * Math.PI * 2 + 0.3
    leaf.rotation.x = Math.PI / 2 - 0.25
    leaf.position.y = 0.02
    piv.add(leaf)
    top.add(piv)
  }
  const stem = new THREE.Mesh(
    taperTube([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.01, 0.1, 0), new THREE.Vector3(0.06, 0.18, 0.02)], 0.04, 0.025, 8, 10),
    green,
  )
  top.add(stem)
  body.add(top)
  const springy = top.children.filter((c) => c.type === 'Group').map((obj) => ({ obj, strength: 0.8 }))

  const L = limbMats(0x3e9b3a, 0x2a6a2a)
  return createRig({
    id: 'tomato', q, body, bodyHeight: R * 0.86 * 2 + 0.2,
    face: { y: R * 0.86 + 0.08, z: 0, scale: 1.35, eyeSpacing: 0.13, eyeSize: 0.075, wrap: 0.55, cheek: 0xffb3a8, cheekOpacity: 0.6, mouthY: -0.12, brow: 0x5a160e, lips: 0x9e1b17, iris: 0x4a2a12 },
    lidColor: 0xe0281c,
    arms: { y: R * 0.86, x: R * 1.0, z: 0.05, len: 0.44, r: 0.042, mat: L.limb, handMat: L.hand },
    legs: { x: 0.24, len: 0.26, r: 0.045, mat: L.limb, shoeMat: L.shoe },
    cookable: [skinMat, green],
    springy,
    idle: { bob: 0.035, speed: 2.6, sway: 0.05 },
  })
}

export { buildTomato as build }
