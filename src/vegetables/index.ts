/**
 * Vegetable character registry. Every src/vegetables/<id>.ts exports `build(q)`.
 * Adding a vegetable = add its id to VEGGIE_IDS + a builder file + a knowledge profile.
 */
import type { CharacterId, Quality, RigBuilder, VeggieRig } from './types'

const mods = import.meta.glob<{ build: RigBuilder }>(['./*.ts', '!./index.ts', '!./kit.ts', '!./noise.ts', '!./types.ts'], { eager: true })
const builders: Partial<Record<CharacterId, RigBuilder>> = {}
for (const [path, m] of Object.entries(mods)) {
  const id = path.slice(2, -3) as CharacterId
  if (m && typeof m.build === 'function') builders[id] = m.build
}

export const hasBuilder = (id: CharacterId) => !!builders[id]
export const availableCharacters = () => Object.keys(builders) as CharacterId[]

export function buildCharacter(id: CharacterId, q: Quality): VeggieRig {
  const b = builders[id] ?? builders.tomato!
  return b(q)
}
