/**
 * "From Plate to Body" — a simplified, accurate journey of vegetable food through digestion,
 * plus general, established roles of key nutrients (NIH Office of Dietary Supplements fact sheets).
 * These describe normal body functions only — not health claims or medical advice.
 */

export interface DigestionStep {
  id: 'mouth' | 'stomach' | 'small-intestine' | 'large-intestine' | 'body'
  title: string
  text: string
  nutrientFocus: string
}

export const DIGESTION_STEPS: DigestionStep[] = [
  {
    id: 'mouth',
    title: 'Mouth — chop & chew',
    text: 'Your teeth crush vegetables into small pieces and break open their tough plant cell walls. Saliva wets the food and contains an enzyme (amylase) that starts breaking down starch.',
    nutrientFocus: 'Chewing releases nutrients trapped inside plant cells.',
  },
  {
    id: 'stomach',
    title: 'Stomach — the mixer',
    text: 'Muscles in the stomach squeeze and churn the food with acid and enzymes. This turns it into a soft mix called chyme, which moves on a little at a time.',
    nutrientFocus: 'Stomach acid helps release minerals like iron from food.',
  },
  {
    id: 'small-intestine',
    title: 'Small intestine — absorption',
    text: 'This long, folded tube is where most nutrients are absorbed. Tiny finger-like villi soak up vitamins, minerals and sugars into the blood; fat-soluble nutrients such as beta-carotene and vitamin K are absorbed better when a meal contains some fat.',
    nutrientFocus: 'Vitamins, minerals, carotenoids and natural sugars are absorbed here.',
  },
  {
    id: 'large-intestine',
    title: 'Large intestine — fiber & gut bacteria',
    text: 'Fiber that we cannot digest reaches the large intestine. Trillions of helpful gut bacteria ferment some of it, and fiber also helps keep waste soft and moving so digestion stays regular. Water is absorbed here too.',
    nutrientFocus: 'Fiber feeds gut bacteria and helps keep you regular.',
  },
  {
    id: 'body',
    title: 'Bloodstream — delivery to the body',
    text: 'Absorbed nutrients travel in the blood to cells all over the body. There they help build tissues, carry oxygen, keep nerves and muscles working, and much more.',
    nutrientFocus: 'Nutrients reach your cells, bones, muscles, eyes and skin.',
  },
]

export interface NutrientRole {
  id: 'fiber' | 'vitamin-a' | 'vitamin-c' | 'vitamin-k' | 'folate' | 'potassium' | 'iron' | 'magnesium'
  name: string
  role: string
  foundIn: string[] // VeggieVerse characters that are good sources
  color: string
  source: string
}

export const NUTRIENT_ROLES: NutrientRole[] = [
  {
    id: 'fiber',
    name: 'Fiber',
    role: 'Fiber is the part of plant foods we cannot fully digest. It helps keep bowel movements regular, feeds helpful gut bacteria and helps you feel full.',
    foundIn: ['peas', 'eggplant', 'carrot', 'broccoli', 'spinach'],
    color: '#c58b4a',
    source: 'Dietary Guidelines for Americans; Harvard T.H. Chan School of Public Health — Fiber',
  },
  {
    id: 'vitamin-a',
    name: 'Vitamin A (from beta-carotene)',
    role: 'The body turns beta-carotene from orange and dark-green vegetables into vitamin A, which is needed for normal vision (especially in dim light), the immune system and growth.',
    foundIn: ['carrot', 'pumpkin', 'spinach', 'pepper'],
    color: '#ff8a1f',
    source: 'NIH Office of Dietary Supplements — Vitamin A and Carotenoids fact sheet',
  },
  {
    id: 'vitamin-c',
    name: 'Vitamin C',
    role: 'Vitamin C helps the body make collagen for skin and wound healing, acts as an antioxidant, supports the immune system and improves absorption of iron from plant foods.',
    foundIn: ['pepper', 'chili', 'broccoli', 'cauliflower', 'peas'],
    color: '#ffb02e',
    source: 'NIH Office of Dietary Supplements — Vitamin C fact sheet',
  },
  {
    id: 'vitamin-k',
    name: 'Vitamin K',
    role: 'Vitamin K helps blood clot normally and plays a role in healthy bones.',
    foundIn: ['spinach', 'broccoli', 'peas', 'cucumber'],
    color: '#3fae49',
    source: 'NIH Office of Dietary Supplements — Vitamin K fact sheet',
  },
  {
    id: 'folate',
    name: 'Folate',
    role: 'Folate (vitamin B9) helps the body make DNA and form healthy red blood cells; it is especially important during periods of fast growth.',
    foundIn: ['spinach', 'broccoli', 'peas', 'cauliflower'],
    color: '#7bd389',
    source: 'NIH Office of Dietary Supplements — Folate fact sheet',
  },
  {
    id: 'potassium',
    name: 'Potassium',
    role: 'Potassium helps nerves send signals and muscles (including the heart) contract, and helps keep fluid balance and blood pressure in a healthy range.',
    foundIn: ['spinach', 'potato', 'pumpkin', 'carrot'],
    color: '#9b6bff',
    source: 'NIH Office of Dietary Supplements — Potassium fact sheet',
  },
  {
    id: 'iron',
    name: 'Iron',
    role: 'Iron is part of haemoglobin, the protein in red blood cells that carries oxygen around the body. Iron from plants is absorbed better when eaten with vitamin C.',
    foundIn: ['spinach', 'peas'],
    color: '#b5473a',
    source: 'NIH Office of Dietary Supplements — Iron fact sheet',
  },
  {
    id: 'magnesium',
    name: 'Magnesium',
    role: 'Magnesium helps hundreds of enzymes work, and is involved in muscle and nerve function, energy production and building bones.',
    foundIn: ['spinach', 'peas', 'potato'],
    color: '#4fb3d9',
    source: 'NIH Office of Dietary Supplements — Magnesium fact sheet',
  },
]
