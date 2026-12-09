/**
 * Character pool: rigs are expensive to build (procedural geometry), so scenes borrow them while
 * they're on screen and give them back afterwards. The loading screen pre-builds one of each.
 * Memory stays bounded however long the visitor scrolls (the page loops forever).
 */
import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { buildCharacter } from '../vegetables'
import type { CharacterId, Quality, VeggieRig } from '../vegetables/types'
import { settings } from '../hooks/useQualitySettings'

const free = new Map<CharacterId, VeggieRig[]>()
const live = new Set<VeggieRig>()
let builtQuality: Quality | null = null

function q() { return settings.get().quality }

export function acquire(id: CharacterId): VeggieRig {
  if (builtQuality && builtQuality !== q()) { free.clear(); builtQuality = q() }
  builtQuality ??= q()
  const list = free.get(id)
  const rig = list?.pop() ?? buildCharacter(id, q())
  live.add(rig)
  reset(rig)
  return rig
}

export function release(rig: VeggieRig) {
  if (!live.has(rig)) return
  live.delete(rig)
  rig.root.removeFromParent()
  reset(rig)
  const list = free.get(rig.id) ?? []
  if (list.length < 3) { list.push(rig); free.set(rig.id, list) } else rig.dispose()
}

/** put a rig back to neutral: transforms, cooked look, x-ray opacity, state */
export function reset(rig: VeggieRig) {
  rig.root.position.set(0, 0, 0)
  rig.root.rotation.set(0, 0, 0)
  rig.root.scale.setScalar(1)
  rig.root.visible = true
  rig.setCooked(0)
  setXray(rig, 0)
  rig.state.lookAt = null
  rig.state.talking = false
  rig.state.energy = 1
  rig.setExpression('smile')
}

/** stylised "cutaway": the skin turns glassy so the nutrient particles inside are visible */
export function setXray(rig: VeggieRig, amount: number) {
  const body = (rig as unknown as { body?: THREE.Object3D }).body
  if (!body) return
  body.traverse((o) => {
    const m = o as THREE.Mesh
    if (!m.isMesh) return
    const mats = Array.isArray(m.material) ? m.material : [m.material]
    for (const mat of mats as THREE.MeshPhysicalMaterial[]) {
      const ud = mat.userData as { baseOpacity?: number; baseTransparent?: boolean }
      if (ud.baseOpacity === undefined) { ud.baseOpacity = mat.opacity; ud.baseTransparent = mat.transparent }
      const want = amount > 0.01
      if (mat.transparent !== (want || !!ud.baseTransparent)) { mat.transparent = want || !!ud.baseTransparent; mat.needsUpdate = true }
      mat.opacity = (ud.baseOpacity ?? 1) * (1 - amount * 0.72)
      mat.depthWrite = !want
    }
  })
}

/** pre-build one of each character over several frames, reporting progress */
export async function prebuild(ids: CharacterId[], onProgress: (f: number) => void) {
  for (let i = 0; i < ids.length; i++) {
    // two of each: chapters show the raw and the cooked version side by side
    const a = acquire(ids[i]), b = acquire(ids[i])
    release(a); release(b)
    onProgress((i + 1) / ids.length)
    await new Promise((res) => requestAnimationFrame(() => res(null)))
  }
}

/** React helper: borrow rigs for the lifetime of a component */
export function useRigs(ids: CharacterId[]) {
  const key = ids.join(',')
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const rigs = useMemo(() => ids.map((id) => acquire(id)), [key])
  useEffect(() => () => rigs.forEach(release), [rigs])
  return rigs
}
