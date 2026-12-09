/**
 * Single entry point for all vegetable knowledge. Every profile lives in ./vegetables/<id>.ts.
 * UI and chat code read facts from here — never hard-code facts elsewhere.
 */
import type { CharacterId } from '../vegetables/types'
import type { VeggieProfile } from './types'
import { profile as tomato } from './vegetables/tomato'
import { profile as carrot } from './vegetables/carrot'
import { profile as broccoli } from './vegetables/broccoli'
import { profile as potato } from './vegetables/potato'
import { profile as onion } from './vegetables/onion'
import { profile as spinach } from './vegetables/spinach'
import { profile as cucumber } from './vegetables/cucumber'
import { profile as eggplant } from './vegetables/eggplant'
import { profile as pumpkin } from './vegetables/pumpkin'
import { profile as pepper } from './vegetables/pepper'
import { profile as cauliflower } from './vegetables/cauliflower'
import { profile as peas } from './vegetables/peas'
import { profile as chili } from './vegetables/chili'

export const PROFILES: Record<CharacterId, VeggieProfile> = {
  tomato, carrot, broccoli, potato, onion, spinach,
  cucumber, eggplant, pumpkin, pepper, cauliflower, peas, chili,
}

export const PROFILE_LIST: VeggieProfile[] = Object.values(PROFILES)

export function getProfile(id: CharacterId): VeggieProfile {
  return PROFILES[id]
}

export function isCharacterId(x: unknown): x is CharacterId {
  return typeof x === 'string' && x in PROFILES
}

/** short friendly name for buttons: "Tommy", "Cara"… ("The Pea Pod Trio" → "Peas") */
export function shortName(p: { name: string; charName: string }): string {
  return p.charName.startsWith('The ') ? p.name : p.charName.split(' ')[0]
}
