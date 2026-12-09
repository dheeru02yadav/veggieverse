import * as THREE from 'three'
import { createRig, lathe, limbMats, segs, skin, smoothProfile } from './kit'
import type { Quality } from './types'
import { calyxGeometry, cappedTube, deform, fitFace, merge, paint, smoothstep, spineTube, V } from './parts/b-helpers'

/** Chilli the Chili — slim, glossy, curved red pod with a devilish curled tail and a flickering flame tuft. */
export function buildChili(q: Quality) {
  const body = new THREE.Group()
  // spine from the shoulder (top) down the pod and into a tail that curls back and up behind
  const TOP = 1.32
  const spine = [
    V(0, TOP, 0), V(0, 1.1, 0.01), V(-0.005, 0.84, 0.02), V(-0.025, 0.58, 0.01), V(0.0, 0.36, -0.02),
    V(0.01, 0.2, -0.13), V(0.0, 0.2, -0.3), V(-0.02, 0.32, -0.41), V(-0.03, 0.48, -0.43),
  ]
  const curve = new THREE.CatmullRomCurve3(spine, false, 'centripetal')
  const len = curve.getLength()
  const rProf = (t: number) => {
    const cap = t < 0.06 ? Math.sqrt(Math.max(0, 1 - (1 - t / 0.06) ** 2)) : 1
    const b = 0.27 - 0.03 * smoothstep(0.06, 0.4, t)
    const taper = Math.pow(1 - smoothstep(0.36, 1.0, t), 0.8)
    return b * taper * cap
  }
  const geo = spineTube(spine, (t, a) => rProf(t) * (1 + 0.045 * Math.cos(3 * a) * smoothstep(0.05, 0.2, t)), segs(q, 40), segs(q, 120))
  geo.computeBoundingBox()
  const lift = -geo.boundingBox!.min.y - 0.07 // pod bottom swallows the hips
  geo.translate(0, lift, 0)
  const topY = TOP + lift
  // glossy red: brighter shoulder, deeper wine toward the tip
  const red = new THREE.Color(0xe0180c), hi = new THREE.Color(0xff4a26), deep = new THREE.Color(0x8c0707)
  paint(geo, (p, _i, c) => {
    const h = (p.y - lift) / TOP
    c.copy(red).lerp(hi, smoothstep(0.65, 0.95, h) * 0.45)
    c.lerp(deep, (p.z < -0.05 ? smoothstep(-0.05, -0.35, p.z) : 0) * 0.65 + (1 - smoothstep(0.1, 0.45, h)) * 0.25)
  })
  const skinMat = skin(0xffffff, { roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.03, vertexColors: true, detail: 0.05, rim: 0.3, cooked: 0xa25a40 })
  const pod = new THREE.Mesh(geo, skinMat)
  body.add(pod)

  // green calyx cap + hooked stem
  const green = skin(0x3d8f2c, { roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.2, sheen: 0.4, sheenColor: 0xd8ffb0, detail: 0.08, side: THREE.DoubleSide, cooked: 0x5f6a2a })
  const surfR = (y: number) => rProf(Math.max(0, (topY - y) / len))
  const cal = new THREE.Mesh(calyxGeometry({ surfR, yTop: topY, sepals: 5, minLen: 0.07, maxLen: 0.19, lift: 0.014, thick: 0.024, flare: 0.05, sharp: 1.5, nu: segs(q, 100), nv: segs(q, 12) }), green)
  const stemPivot = new THREE.Group(); stemPivot.position.set(0, topY - 0.01, 0)
  const stem = new THREE.Mesh(cappedTube([V(0, 0, 0), V(0, 0.1, 0), V(0.04, 0.19, 0), V(0.13, 0.23, 0), V(0.19, 0.2, 0)], 0.052, 0.034, segs(q, 12), 24), green)
  stemPivot.add(stem)
  stemPivot.rotation.y = -0.6

  // Chilli's accent: a flickering candy-flame tuft on his head
  const flameGeo = (h: number, w: number, bend: number) => {
    const g = lathe(smoothProfile([[0, 0], [w * 0.85, h * 0.1], [w, h * 0.26], [w * 0.72, h * 0.5], [w * 0.36, h * 0.74], [w * 0.12, h * 0.92], [0, h]], 24), 20)
    // licking S-bend toward the tip
    return deform(g, (p) => { const k = p.y / h; p.x += bend * k * k * k + Math.sin(k * 5) * 0.012 * k })
  }
  const flameOuter = skin(0xff6a00, { roughness: 0.3, clearcoat: 0.6, emissive: 0xff3a00, emissiveIntensity: 0.45, detail: 0, rim: 0.6 })
  const flameInner = skin(0xffd23a, { roughness: 0.3, emissive: 0xffb800, emissiveIntensity: 1.0, detail: 0, rim: 0.5 })
  const flame = new THREE.Group()
  flame.position.set(-0.08, topY + 0.02, 0.02)
  const fo = merge([flameGeo(0.36, 0.07, -0.09), flameGeo(0.22, 0.05, -0.08).rotateZ(0.28).translate(-0.05, -0.01, -0.01), flameGeo(0.2, 0.048, 0.07).rotateZ(-0.24).translate(0.05, -0.01, -0.01)])
  // fire gradient: golden base → orange → red tips
  paint(fo, (p, _i, c) => { const k = p.y / 0.36; c.set(0xffc21a).lerp(new THREE.Color(0xff5a00), smoothstep(0.05, 0.5, k)).lerp(new THREE.Color(0xe8180a), smoothstep(0.55, 0.95, k)) })
  flameOuter.vertexColors = true; flameOuter.color.set(0xffffff)
  const f1 = new THREE.Mesh(fo, flameOuter)
  const f2 = new THREE.Mesh(flameGeo(0.18, 0.04, -0.05), flameInner)
  f2.position.set(-0.005, 0.0, 0.045)
  flame.add(f1, f2)
  for (const m of [cal, stem, f1, f2]) m.userData.noFace = true
  f1.castShadow = f2.castShadow = false
  body.add(cal, stemPivot, flame)

  const faceY = topY - 0.42
  const L = limbMats(0x3f9532, 0x1f1f2a)
  const rig = createRig({
    id: 'chili', q, body, bodyHeight: topY + 0.3,
    face: fitFace(body, {
      y: faceY, z: 0, scale: 0.98, eyeSpacing: 0.122, eyeSize: 0.074, eyeShape: [1.06, 1.0],
      iris: 0xf0a020, brow: 0x3a0603, browThickness: 0.016, cheek: 0xffa06a, cheekOpacity: 0.35,
      lips: 0x5a0507, mouthWidth: 0.1, mouthY: -0.125, tongue: 0xff8a5a,
    }),
    lidColor: 0xd8140a,
    arms: { y: faceY - 0.2, x: 0.255, z: 0.0, len: 0.42, r: 0.032, mat: L.limb, handMat: L.hand, rest: 0.38 },
    legs: { x: 0.085, len: 0.28, r: 0.042, mat: L.limb, shoeMat: L.shoe, z: 0.0 },
    cookable: [skinMat, green],
    idle: { bob: 0.045, speed: 3.4, sway: 0.07, squash: 0.03, armSwing: 0.2 },
    springy: [{ obj: stemPivot, strength: 1.2 }, { obj: flame, strength: 1.5 }],
    onUpdate: (r, t) => {
      // spicy heat bursts: every few seconds he shivers with heat and the flame flares up
      const cyc = t % 3.1
      const burst = cyc < 0.55 ? Math.sin((cyc / 0.55) * Math.PI) : 0
      r.body.position.x = Math.sin(t * 47) * 0.012 * burst + Math.sin(t * 23) * 0.002
      r.body.rotation.z = Math.sin(t * 39) * 0.02 * burst
      const fl = 1 + 0.08 * Math.sin(t * 17) + 0.05 * Math.sin(t * 29 + 1) + 0.45 * burst
      flame.scale.set(1 + 0.06 * Math.sin(t * 21), fl, 1)
      f2.scale.set(1, 1 + 0.12 * Math.sin(t * 25 + 2), 1)
      flameOuter.emissiveIntensity = 0.45 + 0.5 * burst + 0.1 * Math.sin(t * 31)
    },
    onCooked: (k) => { flame.visible = k < 0.5 },
  })
  rig.setExpression('mischief')
  return rig
}

export { buildChili as build }
