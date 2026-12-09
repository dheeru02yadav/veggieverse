/**
 * Unique, scroll-scrubbed entrance & exit for every vegetable (no two alike).
 * k = 0 → off stage, k = 1 → in place. Each mover writes position/rotation/scale offsets onto an
 * "anim" group that wraps the rig, so scrolling backwards replays the move in reverse.
 */
import * as THREE from 'three'
import type { VeggieId } from '../vegetables/types'
import type { Sfx } from '../hooks/useSound'

export type Mover = (k: number, g: THREE.Object3D, t: number) => void

const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
export const E = {
  outCubic: (x: number) => 1 - Math.pow(1 - x, 3),
  outBack: (x: number, s = 1.70158) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2),
  outElastic: (x: number) => (x === 0 || x === 1 ? x : Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1),
  outBounce: (x: number) => {
    const n = 7.5625, d = 2.75
    if (x < 1 / d) return n * x * x
    if (x < 2 / d) return n * (x -= 1.5 / d) * x + 0.75
    if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + 0.9375
    return n * (x -= 2.625 / d) * x + 0.984375
  },
  inOut: (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
}

function reset(g: THREE.Object3D) { g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.scale.set(1, 1, 1) }

export const ENTER: Record<VeggieId, Mover> = {
  // bounces in from above, squashing on each landing
  tomato: (k, g) => {
    reset(g)
    const b = E.outBounce(clamp01(k))
    g.position.y = (1 - b) * 6
    const land = k > 0.36 && k < 1 ? Math.max(0, 1 - Math.abs(b - 1) * 18) : 0
    g.scale.set(1 + land * 0.18, 1 - land * 0.22, 1 + land * 0.18)
  },
  // slides in diagonally, spinning gently
  carrot: (k, g) => {
    reset(g)
    const e = E.outCubic(clamp01(k))
    g.position.set(-(1 - e) * 7, (1 - e) * 4.5, -(1 - e) * 2)
    g.rotation.set(0, -(1 - e) * Math.PI * 3, (1 - e) * -0.9)
  },
  // grows from a tiny sprout into the full character
  broccoli: (k, g) => {
    reset(g)
    const e = clamp01(k)
    const s = Math.max(0.0001, E.outElastic(e) * 0.96 + 0.04 * e)
    g.scale.set(s * (0.6 + 0.4 * e), s, s * (0.6 + 0.4 * e))
    g.rotation.y = (1 - E.outCubic(e)) * 2.5
  },
  // rolls across the screen
  potato: (k, g) => {
    reset(g)
    const e = E.outCubic(clamp01(k))
    g.position.x = (1 - e) * 8
    g.rotation.z = (1 - e) * 8 / 0.8
    g.position.y = Math.abs(Math.sin((1 - e) * 10)) * 0.15 * (1 - e)
  },
  // onion: appears through its layers (handled with shells in the scene) + a gentle unfold
  onion: (k, g) => {
    reset(g)
    const e = clamp01(k)
    const s = Math.max(0.0001, 0.3 + 0.7 * E.outBack(e, 2.2))
    g.scale.set(s, s, s)
    g.rotation.y = (1 - e) * -1.2
  },
  // rolls in heavily and stops dramatically, rocking
  pumpkin: (k, g) => {
    reset(g)
    const e = E.outCubic(clamp01(k / 0.75))
    g.position.x = -(1 - e) * 9
    g.rotation.z = (1 - e) * 9 / 1.0
    if (k > 0.75) { const r = (k - 0.75) / 0.25; g.rotation.z = -Math.sin(r * Math.PI * 3) * 0.18 * (1 - r) }
  },
  // flutters down like a leaf
  spinach: (k, g) => {
    reset(g)
    const e = clamp01(k), u = 1 - E.outCubic(e)
    g.position.set(Math.sin(e * 11) * u * 1.6, u * 6.5, 0)
    g.rotation.set(Math.sin(e * 9) * u * 0.5, 0, Math.sin(e * 11 + 1) * u * 0.9)
  },
  // surfs in from the right, leaning back
  cucumber: (k, g) => {
    reset(g)
    const e = E.outCubic(clamp01(k))
    g.position.set((1 - e) * 9, Math.sin(e * Math.PI) * 0.4 * (1 - e) + (1 - e) * 0.3, 0)
    g.rotation.z = (1 - e) * 0.55
    g.rotation.y = (1 - e) * -0.6
  },
  // rises in an elegant twirl
  eggplant: (k, g) => {
    reset(g)
    const e = E.inOut(clamp01(k))
    g.position.y = -(1 - e) * 3.5
    g.rotation.y = (1 - e) * Math.PI * 4
    const s = 0.4 + 0.6 * e
    g.scale.set(s, s, s)
  },
  // springs up out of the ground
  pepper: (k, g) => {
    reset(g)
    const e = clamp01(k)
    const s = Math.max(0.0001, E.outElastic(e))
    g.scale.set(1 / Math.max(0.6, s) * (s > 0.01 ? 1 : 0.0001), s, 1 / Math.max(0.6, s) * (s > 0.01 ? 1 : 0.0001))
    g.position.y = -(1 - Math.min(1, e * 3)) * 1.5
  },
  // blooms open like a flower
  cauliflower: (k, g) => {
    reset(g)
    const e = clamp01(k)
    const s = Math.max(0.0001, E.outBack(e, 2.6))
    g.scale.set(s * (1 + (1 - e) * 0.3), s, s * (1 + (1 - e) * 0.3))
    g.rotation.y = (1 - e) * Math.PI
  },
  // three hops in from the right
  peas: (k, g) => {
    reset(g)
    const e = clamp01(k)
    g.position.x = (1 - e) * 6.5
    g.position.y = Math.abs(Math.sin(e * Math.PI * 3)) * (1 - e * 0.6) * 1.1
    const land = Math.abs(Math.sin(e * Math.PI * 3)) < 0.15 && e < 1 ? 0.15 : 0
    g.scale.set(1 + land, 1 - land, 1 + land)
  },
}

export const EXIT: Record<VeggieId, Mover> = {
  tomato: (k, g) => { reset(g); g.position.y = Math.sin(k * Math.PI * 0.5) * 7 + (k < 0.15 ? -k * 0.8 : 0); g.scale.set(1 - Math.min(k, 0.15), 1 + k * 0.3, 1) },
  carrot: (k, g) => { reset(g); const e = k * k; g.position.set(e * 8, e * 5, -e * 3); g.rotation.set(0, e * Math.PI * 3, -e * 0.8) },
  broccoli: (k, g) => { reset(g); const s = Math.max(0.0001, 1 - E.inOut(k)); g.scale.set(s, s, s); g.rotation.y = k * 3 },
  potato: (k, g) => { reset(g); const e = k * k; g.position.x = -e * 9; g.rotation.z = e * 9 / 0.8 },
  onion: (k, g) => { reset(g); const s = Math.max(0.0001, 1 - E.inOut(k)); g.scale.set(s, s, s); g.rotation.y = k * 4 },
  pumpkin: (k, g) => { reset(g); const e = k * k; g.position.x = e * 10; g.rotation.z = -e * 10 },
  spinach: (k, g) => { reset(g); g.position.set(Math.sin(k * 10) * k * 1.5, k * k * 7, 0); g.rotation.z = Math.sin(k * 12) * k },
  cucumber: (k, g) => { reset(g); const e = k * k; g.position.x = -e * 10; g.rotation.z = -e * 0.5 },
  eggplant: (k, g) => { reset(g); const e = E.inOut(k); g.position.y = -e * 4; g.rotation.y = e * Math.PI * 4 },
  pepper: (k, g) => { reset(g); g.position.y = k * k * 8; g.scale.set(1 - k * 0.3, 1 + k * 0.5, 1 - k * 0.3) },
  cauliflower: (k, g) => { reset(g); const s = Math.max(0.0001, 1 - E.inOut(k)); g.scale.set(s * (1 + k * 0.4), s, s * (1 + k * 0.4)); g.rotation.y = -k * Math.PI },
  peas: (k, g) => { reset(g); g.position.x = -k * 7; g.position.y = Math.abs(Math.sin(k * Math.PI * 3)) * 1.1 },
}

/** the sound that goes with each entrance */
export const ENTER_SFX: Record<VeggieId, Sfx> = {
  tomato: 'boing', carrot: 'whoosh', broccoli: 'sparkle', potato: 'roll', onion: 'sparkle', pumpkin: 'thud',
  spinach: 'flutter', cucumber: 'whoosh', eggplant: 'chime', pepper: 'boing', cauliflower: 'sparkle', peas: 'pop',
}
