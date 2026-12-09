/** scroll beats of a vegetable chapter (fractions of the chapter's sticky scroll) */
export const BEATS = {
  enter: [-0.06, 0.07] as [number, number],
  meet: [0.06, 0.2] as [number, number],
  history: [0.2, 0.46] as [number, number],
  inside: [0.46, 0.65] as [number, number],
  cook: [0.65, 0.83] as [number, number],
  fact: [0.83, 0.95] as [number, number],
  exit: [0.95, 1.07] as [number, number],
}

/** mutable state shared between a chapter's DOM UI and its 3D scene (no React renders per frame) */
export interface ChapterShared {
  focusGroup: string | null
  method: string
  cookAmount: number
  historyIndex: number
  labels: { x: number; y: number; vis: number }[]
}

export const COOK_AMOUNT: Record<string, number> = { raw: 0, steamed: 0.45, boiled: 0.6, 'sautéed': 0.75, baked: 0.85, roasted: 1, fried: 1 }
