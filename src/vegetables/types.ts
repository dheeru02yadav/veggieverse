import type * as THREE from 'three'

export const VEGGIE_IDS = [
  'tomato', 'carrot', 'broccoli', 'potato', 'onion', 'spinach',
  'cucumber', 'eggplant', 'pumpkin', 'pepper', 'cauliflower', 'peas',
] as const
export type VeggieId = (typeof VEGGIE_IDS)[number]
/** Bonus character used in the personalities section (built from the pepper builder). */
export type CharacterId = VeggieId | 'chili'

export type Expression =
  | 'smile' | 'happy' | 'surprised' | 'thinking' | 'talking' | 'sad'
  | 'wink' | 'sleepy' | 'excited' | 'determined' | 'dramatic' | 'mischief'

export type Action =
  | 'wave' | 'jump' | 'bounce' | 'spin' | 'think' | 'talk' | 'surprise'
  | 'eat' | 'cheer' | 'shy' | 'nod' | 'shake' | 'dance' | 'flex' | 'cry' | 'sneeze'

export type Quality = 'low' | 'medium' | 'high'

export interface RigState {
  /** world-space point the character looks at (null = straight ahead) */
  lookAt: THREE.Vector3 | null
  /** 0..1 how strongly the head/eyes follow lookAt */
  lookWeight: number
  /** 0..1 extra energy multiplier for idle motion */
  energy: number
  /** true while the character is speaking in chat */
  talking: boolean
}

export interface VeggieRig {
  id: CharacterId
  /** root group: feet at y=0, facing +z */
  root: THREE.Group
  /** approximate height in world units (for framing & labels) */
  height: number
  /** local y of the face centre (for speech bubbles / framing) */
  faceY: number
  state: RigState
  setExpression(e: Expression, holdSeconds?: number): void
  /** plays a one-shot action; returns its duration in seconds */
  play(a: Action): number
  /** call every frame */
  update(t: number, dt: number): void
  /** 0 = raw, 1 = fully cooked look (colour shift, softer, glossier) */
  setCooked(amount: number): void
  dispose(): void
}

export type RigBuilder = (q: Quality) => VeggieRig
