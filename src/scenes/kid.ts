import * as THREE from 'three'
import { createRig, limbMats, segs, shapedSphere, skin } from '../vegetables/kit'
import type { Quality } from '../vegetables/types'

/** "Mo" — a round, friendly little eater (not a vegetable) for the From Plate to Body story. */
export function buildKid(q: Quality) {
  const body = new THREE.Group()
  const R = 0.62
  const geo = shapedSphere(R, segs(q, 64), segs(q, 48), (d, o) => { o.y *= d.y < 0 ? 0.92 : 1.05; o.x *= 1.02 })
  const mat = skin(0xffc9a3, { roughness: 0.55, sheen: 0.6, sheenColor: 0xffe9dc, detail: 0.04, rim: 0.35 })
  const ball = new THREE.Mesh(geo, mat)
  ball.position.y = R
  body.add(ball)
  // little striped shirt band + bib
  const shirt = new THREE.Mesh(new THREE.SphereGeometry(R * 1.015, segs(q, 64), 16, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38), skin(0x7fc8f8, { roughness: 0.6, detail: 0.05 }))
  shirt.position.y = R
  shirt.userData.noFace = true
  body.add(shirt)
  const L = limbMats(0xffc9a3, 0xff8a6b)
  return createRig({
    id: 'tomato', q, body, bodyHeight: R * 2.1,
    face: { y: R * 1.05, z: 0, scale: 1.25, eyeSpacing: 0.13, eyeSize: 0.08, iris: 0x3a2a1a, brow: 0x5a3a22, lips: 0xc8505a, cheek: 0xff9a9a, cheekOpacity: 0.55, lashes: true },
    lidColor: 0xffc9a3,
    arms: { y: R * 0.95, x: R * 0.96, len: 0.4, r: 0.045, mat: L.limb, handMat: L.hand },
    legs: { x: 0.2, len: 0.24, r: 0.05, mat: L.limb, shoeMat: L.shoe },
    hair: { y: R * 2.02, count: 7, length: 0.24, color: 0x5a3a22, thickness: 0.03, curl: 0.9, spread: 1.4 },
    idle: { bob: 0.03, speed: 2.4 },
  })
}
