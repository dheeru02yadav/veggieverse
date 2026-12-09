/**
 * "Facts that sound fake" — every entry is true and checkable via its `source`.
 * Nutrient numbers come from USDA FoodData Central (SR Legacy), per 100 g raw.
 */
import type { CharacterId } from '../vegetables/types'

export interface FunFact {
  id: string
  veggie: CharacterId
  /** short kicker shown above the giant text */
  headline: string
  /** 1–4 word giant headline */
  big: string
  text: string
  source: string
}

export const FUN_FACTS: FunFact[] = [
  {
    id: 'carrot-purple',
    veggie: 'carrot',
    headline: 'Carrots used to be…',
    big: 'PURPLE & YELLOW',
    text: 'The first cultivated carrots, grown in Central Asia, were purple and yellow. Orange carrots were developed later in Europe, especially by Dutch growers around the 1600s.',
    source: 'Encyclopaedia Britannica — Carrot; Iorizzo et al. (2013), "Genetic structure and domestication of carrot", American Journal of Botany',
  },
  {
    id: 'tomato-court',
    veggie: 'tomato',
    headline: 'A court decided…',
    big: 'LEGALLY A VEGGIE',
    text: 'Botanically a tomato is a fruit (a berry). But in 1893 the US Supreme Court case Nix v. Hedden ruled it counts as a vegetable for import tax purposes, because people cook it like one.',
    source: 'Nix v. Hedden, 149 U.S. 304 (1893)',
  },
  {
    id: 'pumpkin-fruit',
    veggie: 'pumpkin',
    headline: 'Pumpkins are actually…',
    big: 'GIANT FRUITS',
    text: 'A pumpkin grows from a flower and holds seeds, so botanically it is a fruit — a kind of berry called a pepo, just like cucumbers and watermelons.',
    source: 'Encyclopaedia Britannica — Pumpkin; Pepo (botany)',
  },
  {
    id: 'pumpkin-ancient',
    veggie: 'pumpkin',
    headline: 'Squash seeds found in a Mexican cave are about',
    big: '10,000 YEARS OLD',
    text: 'Squash seeds from Guilá Naquitz cave in Oaxaca, Mexico, were dated to roughly 8,000–10,000 years ago, making squash one of the earliest plants people domesticated in the Americas.',
    source: 'Smith, B. D. (1997), "The initial domestication of Cucurbita pepo in the Americas 10,000 years ago", Science 276',
  },
  {
    id: 'pumpkin-turnip',
    veggie: 'pumpkin',
    headline: 'The first jack-o\'-lanterns were',
    big: 'CARVED TURNIPS',
    text: "In Ireland and Britain, people carved lanterns from turnips and other root vegetables. Immigrants to North America switched to pumpkins, which are bigger and easier to carve.",
    source: "Encyclopaedia Britannica — Jack-o'-lantern",
  },
  {
    id: 'chili-birds',
    veggie: 'chili',
    headline: 'Chili heat doesn\'t work on',
    big: 'BIRDS',
    text: "Capsaicin, the chemical that makes chilies hot, triggers a heat-sensing receptor in mammals. Birds' version of that receptor doesn't react to it, so birds eat chilies happily and spread the seeds.",
    source: 'Tewksbury & Nabhan (2001), "Directed deterrence by capsaicin in chilies", Nature 412; Jordt & Julius (2002), Cell 108',
  },
  {
    id: 'chili-pith',
    veggie: 'chili',
    headline: 'Most of the fire is NOT in the',
    big: 'SEEDS',
    text: 'Capsaicin is made mainly in the pale inner ribs (the placenta) that hold the seeds. Seeds taste hot mostly because they touch those ribs.',
    source: 'New Mexico State University, Chile Pepper Institute',
  },
  {
    id: 'onion-tears',
    veggie: 'onion',
    headline: 'Onions make you cry with',
    big: 'CHEMICAL TEARS',
    text: 'Cutting an onion breaks its cells, and an enzyme (lachrymatory-factor synthase) makes a gas called syn-propanethial-S-oxide. It reaches your eyes and triggers tears.',
    source: 'Imai et al. (2002), "An onion enzyme that makes the eyes water", Nature 419',
  },
  {
    id: 'onion-pharaoh',
    veggie: 'onion',
    headline: 'A pharaoh was buried with',
    big: 'ONION EYES',
    text: 'Ancient Egyptians valued onions. The mummy of Pharaoh Ramesses IV was found with small onions placed in its eye sockets.',
    source: 'Encyclopaedia Britannica — Onion; Smithsonian Magazine coverage of Egyptian mummification',
  },
  {
    id: 'broccoli-fractal',
    veggie: 'broccoli',
    headline: 'Romanesco broccoli grows in',
    big: 'FRACTAL SPIRALS',
    text: 'Each cone of Romanesco is made of smaller cones, which are made of even smaller cones. They spiral in patterns linked to Fibonacci numbers.',
    source: 'Azpeitia et al. (2021), "Cauliflower fractal forms arise from perturbations of floral gene networks", Science 373',
  },
  {
    id: 'broccoli-species',
    veggie: 'broccoli',
    headline: 'Broccoli, cabbage, kale and cauliflower are',
    big: 'ONE SPECIES',
    text: 'All of them — plus Brussels sprouts and kohlrabi — are varieties of one plant species, Brassica oleracea, bred by farmers to grow big flowers, leaves, buds or stems.',
    source: 'Encyclopaedia Britannica — Brassica oleracea / Cabbage',
  },
  {
    id: 'cucumber-water',
    veggie: 'cucumber',
    headline: 'A cucumber is about',
    big: '95% WATER',
    text: 'USDA data shows 100 g of raw cucumber with peel contains about 95.2 g of water. That is why cucumbers taste so crisp and refreshing.',
    source: "USDA FoodData Central, SR Legacy FDC #168409 'Cucumber, with peel, raw'",
  },
  {
    id: 'potato-space',
    veggie: 'potato',
    headline: 'In 1995, NASA grew a',
    big: 'SPACE POTATO',
    text: 'In 1995, potato plants were grown aboard NASA\'s Space Shuttle Columbia, making small tubers from leaf cuttings. It is often described as the first food crop grown in space.',
    source: 'NASA / University of Wisconsin–Madison Wisconsin Center for Space Automation and Robotics (Astroculture experiment, 1995)',
  },
  {
    id: 'potato-stem',
    veggie: 'potato',
    headline: 'A potato is not a root — it\'s a',
    big: 'SWOLLEN STEM',
    text: "Potatoes are tubers: swollen underground stems that store starch. The 'eyes' are buds that can sprout into new plants.",
    source: 'Encyclopaedia Britannica — Potato; Tuber',
  },
  {
    id: 'peas-genetics',
    veggie: 'peas',
    headline: 'Peas helped invent',
    big: 'GENETICS',
    text: 'In the mid-1800s the monk Gregor Mendel bred thousands of pea plants and discovered the basic rules of how traits are inherited.',
    source: 'Encyclopaedia Britannica — Gregor Mendel',
  },
  {
    id: 'peas-nitrogen',
    veggie: 'peas',
    headline: 'Pea roots team up with',
    big: 'AIR BACTERIA',
    text: 'Pea roots host rhizobia bacteria in little bumps called nodules. The bacteria turn nitrogen from the air into a form the plant can use as fertilizer.',
    source: 'Encyclopaedia Britannica — Nitrogen fixation; Legume',
  },
  {
    id: 'pepper-green',
    veggie: 'pepper',
    headline: 'Green bell peppers are just',
    big: 'UNRIPE',
    text: 'Left on the plant, a green bell pepper ripens to red, yellow or orange depending on its variety. Ripe red ones have more vitamin C: about 128 mg vs 80 mg per 100 g (USDA).',
    source: "USDA FoodData Central, SR Legacy FDC #170108 'Peppers, sweet, red, raw' and #170427 'Peppers, sweet, green, raw'",
  },
  {
    id: 'pepper-orange',
    veggie: 'pepper',
    headline: 'Gram for gram, a red bell pepper',
    big: 'BEATS AN ORANGE',
    text: 'USDA data shows about 128 mg of vitamin C in 100 g of raw red bell pepper — more than twice the roughly 53 mg in 100 g of raw orange.',
    source: "USDA FoodData Central, SR Legacy FDC #170108 'Peppers, sweet, red, raw' and #169097 'Oranges, raw, all commercial varieties'",
  },
  {
    id: 'eggplant-egg',
    veggie: 'eggplant',
    headline: 'Eggplants got their name from',
    big: 'WHITE EGGS',
    text: "The English name comes from varieties with small, white, egg-shaped fruits. Purple ones are the most common today, but white eggplants still exist.",
    source: 'Encyclopaedia Britannica — Eggplant; Oxford English Dictionary — eggplant',
  },
  {
    id: 'spinach-myth',
    veggie: 'spinach',
    headline: 'The famous spinach iron "decimal error" is',
    big: 'A MYTH',
    text: "Spinach does contain iron, but the popular story that its iron was exaggerated by a misplaced decimal point has never been backed by evidence. Its iron is also harder to absorb because of oxalates.",
    source: 'Sutton, M. (2010), "Spinach, Iron and Popeye", Internet Journal of Criminology; NIH ODS — Iron fact sheet',
  },
  {
    id: 'cauliflower-orange',
    veggie: 'cauliflower',
    headline: 'Orange cauliflower started as a',
    big: 'LUCKY MUTANT',
    text: 'Orange cauliflower traces back to a natural mutant plant found in a field in Canada in the 1970s. Its orange colour comes from beta-carotene.',
    source: 'Li et al. (2001), The Plant Journal 26 (the Or mutation in cauliflower); Lu et al. (2006), The Plant Cell 18; Cornell University breeding reports',
  },
  {
    id: 'carrot-skin',
    veggie: 'carrot',
    headline: 'Eat a mountain of carrots and your skin can turn',
    big: 'ORANGE',
    text: 'Eating very large amounts of beta-carotene for a long time can cause carotenemia — a harmless yellow-orange tint, often on the palms, that fades when you eat less.',
    source: 'MedlinePlus / StatPearls — Carotenemia',
  },
  {
    id: 'tomato-nightshade',
    veggie: 'tomato',
    headline: 'Tomatoes, potatoes, eggplants and peppers are',
    big: 'COUSINS',
    text: 'They all belong to the nightshade family, Solanaceae. Tomatoes, potatoes and eggplants are even in the same genus, Solanum.',
    source: 'Encyclopaedia Britannica — Solanaceae',
  },
]
