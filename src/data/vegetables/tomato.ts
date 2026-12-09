import type { VeggieProfile } from '../types'

// Nutrient quantities: USDA FoodData Central, SR Legacy, FDC #170457
// "Tomatoes, red, ripe, raw, year round average" (values per 100 g, verified via the FDC API).
// Levels are approximate per 100 g against US FDA Daily Values (excellent >= 20% DV, good 10–19%).
const FDC = "USDA FoodData Central, SR Legacy FDC #170457 'Tomatoes, red, ripe, raw, year round average'"

export const profile: VeggieProfile = {
  id: 'tomato',
  name: 'Tomato',
  charName: 'Tommy the Tomato',
  emoji: '🍅',
  scientificName: 'Solanum lycopersicum',
  family: 'Nightshade family (Solanaceae)',
  botanical: {
    isFruit: true,
    partEaten: 'the fruit (a berry that holds the seeds)',
    explanation:
      'Botanically a tomato is a fruit — a berry that grows from the flower and holds the seeds. In the kitchen it is usually treated as a vegetable because it is savoury, not sweet.',
  },
  colors: { main: '#ef3b2d', accent: '#3fae49', bg: '#ffe4dc', ink: '#5a1410' },
  personality: {
    title: 'The Life of the Salad',
    traits: ['friendly', 'energetic', 'funny'],
    intro: "I'm Tommy the Tomato — juicy, red and always ready to ketchup with you!",
    greeting: "Hey! I'm Tommy the Tomato! 🍅 Curious about me? Ask me anything!",
    voice: 'friendly, energetic, playful puns (ketchup, saucy, juicy), short exclamations',
    catchphrases: ["Let's ketchup!", 'Juicy question!', "That's saucy stuff!", 'Tomato-tastic!', 'Stay juicy!'],
    signatureAction: 'bounce',
    expression: 'happy',
  },
  origin: {
    region: 'Western South America (Andes of Ecuador and Peru), domesticated further in Mesoamerica (Mexico)',
    lat: -4,
    lon: -79,
    certainty: 'likely',
    note:
      "The tomato's wild relatives grow in western South America (Ecuador and Peru). Genetic studies suggest early, partly domesticated tomatoes appeared there, and the tomato was fully domesticated later in Mesoamerica (Mexico). Exactly where and when domestication began is still debated by scientists.",
    spread: [
      { label: 'Andes (wild relatives)', lat: -4, lon: -79, era: 'thousands of years ago' },
      { label: 'Mesoamerica (Mexico)', lat: 19, lon: -97, era: 'before the 1500s' },
      { label: 'Spain', lat: 40, lon: -4, era: '1500s' },
      { label: 'Italy', lat: 42, lon: 12, era: '1500s' },
      { label: 'Asia (via Spanish trade routes)', lat: 14, lon: 121, era: 'about 1600s' },
      { label: 'North America (colonies and the USA)', lat: 39, lon: -77, era: '1700s–1800s' },
    ],
  },
  history: [
    {
      era: 'Thousands of years ago',
      title: 'Tiny wild berries',
      text: 'Wild tomatoes in the Andes were pea-sized berries. People slowly picked plants with bigger fruits.',
      scene: 'wild',
      certainty: 'established',
    },
    {
      era: 'Before the 1500s',
      title: 'Grown in Mesoamerica',
      text: "Peoples of Mesoamerica, including the Aztecs, grew and ate tomatoes. Our word 'tomato' comes from the Nahuatl (Aztec) word 'tomatl'.",
      scene: 'ancient-garden',
      certainty: 'established',
    },
    {
      era: '1500s',
      title: 'Sailing to Europe',
      text: 'Spanish explorers carried tomatoes to Europe. In Italy they were nicknamed "golden apples" (pomi d\'oro) — the first ones there may have been yellow.',
      scene: 'voyage',
      certainty: 'likely',
    },
    {
      era: '1500s–1700s',
      title: 'Suspicious beauty',
      text: 'Many Europeans first grew tomatoes as decoration, partly because the plant is related to poisonous nightshades. Over time, people across Europe began cooking with them.',
      scene: 'market',
      certainty: 'likely',
    },
    {
      era: '1800s',
      title: 'Sauces, cans and a court case',
      text: 'Tomatoes became popular in sauces and canned foods. In 1893 the US Supreme Court (Nix v. Hedden) ruled tomatoes count as vegetables for import tax rules.',
      scene: 'farm',
      certainty: 'established',
    },
    {
      era: 'Today',
      title: 'A world favourite',
      text: 'There are thousands of tomato varieties grown around the world, and China grows the most.',
      scene: 'modern',
      certainty: 'established',
    },
  ],
  cultures: [
    'Italy: the heart of pasta sauces, pizza and caprese salad.',
    'Mexico: salsas such as pico de gallo and many cooked sauces.',
    'India: a base for many curries, chutneys and dals.',
    'Spain: gazpacho (a cold soup) and pan con tomate (bread rubbed with tomato).',
  ],
  varieties:
    'Wild tomatoes were tiny. Farmers chose bigger, juicier fruits over centuries, giving cherry, plum (Roma), beefsteak and heirloom tomatoes in red, yellow, orange, green-striped and deep purple colours.',
  nutrients: [
    {
      name: 'Vitamin C',
      group: 'vitamin',
      level: 'good source',
      amount: { value: '13.7 mg', per: '100 g raw', source: FDC },
      role: 'Vitamin C helps the body make collagen (for skin and healing), supports the immune system and helps absorb iron from plant foods.',
      color: '#ffb02e',
    },
    {
      name: 'Lycopene',
      group: 'phytonutrient',
      level: 'excellent source',
      amount: { value: '2,573 µg', per: '100 g raw', source: FDC },
      role: 'Lycopene is the red pigment in tomatoes. It is a carotenoid that acts as an antioxidant; tomatoes and tomato products are the main source of it in most diets.',
      color: '#e0241b',
    },
    {
      name: 'Potassium',
      group: 'mineral',
      level: 'contains',
      amount: { value: '237 mg', per: '100 g raw', source: FDC },
      role: 'Potassium helps muscles and nerves work and helps keep blood pressure in a healthy range.',
      color: '#9b6bff',
    },
    {
      name: 'Vitamin K',
      group: 'vitamin',
      level: 'contains',
      amount: { value: '7.9 µg', per: '100 g raw', source: FDC },
      role: 'Vitamin K helps blood clot normally and plays a part in healthy bones.',
      color: '#3fae49',
    },
    {
      name: 'Fiber',
      group: 'fiber',
      level: 'contains',
      amount: { value: '1.2 g', per: '100 g raw', source: FDC },
      role: 'Fiber helps keep digestion regular and feeds helpful gut bacteria.',
      color: '#c58b4a',
    },
  ],
  nutrientSummary:
    'Tomatoes are mostly water (about 94.5%) and low in calories. They give you vitamin C, lycopene (the red pigment), potassium, a little vitamin K and some fiber.',
  cooking: {
    methods: [
      { name: 'raw', note: 'Fresh in salads and salsas — keeps the most vitamin C.' },
      { name: 'roasted', note: 'Roasting concentrates sweetness and flavour.' },
      { name: 'sautéed', note: 'Cooked down with a little oil for sauces and curries.' },
      { name: 'baked', note: 'Stuffed or baked whole, or on pizza.' },
    ],
    changes: [
      { aspect: 'nutrient availability', text: 'Cooking breaks down cell walls, so the body can absorb more lycopene, especially when eaten with a little fat or oil.' },
      { aspect: 'nutrient retention', text: 'Vitamin C is sensitive to heat, so cooked tomatoes usually have less vitamin C than raw ones.' },
      { aspect: 'texture', text: 'Raw tomatoes are firm and juicy; cooked tomatoes become soft and saucy.' },
      { aspect: 'flavour', text: 'Cooking makes tomatoes taste sweeter and richer.' },
    ],
    rawColor: '#ef3b2d',
    cookedColor: '#b8261b',
    bestWays: ['Raw in a salad for vitamin C', 'Cooked into a sauce with a little olive oil for lycopene', 'Roasted for sweet, deep flavour'],
  },
  growing: {
    how: 'Tomatoes grow on leafy vines or bushes from seeds. Small yellow flowers turn into green fruits that ripen to red (or yellow, orange or purple).',
    season: 'A warm-season crop: planted after the last frost and picked in summer and early autumn.',
    partOfPlant: 'The fruit, which develops from the flower and holds the seeds.',
    funGrowFact: 'Tomato flowers release their pollen best when they are shaken — bumblebees do this by buzzing on the flowers ("buzz pollination").',
  },
  pairings: ['Basil', 'Mozzarella cheese', 'Olive oil', 'Garlic', 'Onion', 'Cucumber'],
  funFacts: [
    'Botanically, tomatoes are fruits — berries, in fact!',
    'In 1893 the US Supreme Court case Nix v. Hedden ruled tomatoes are vegetables for import tax purposes.',
    "The word 'tomato' comes from the Nahuatl (Aztec) word 'tomatl'.",
    'Tomatoes are in the same plant genus (Solanum) as potatoes and eggplants.',
    'Every year the town of Buñol in Spain holds La Tomatina, a giant tomato-throwing festival.',
  ],
  tooMuch:
    'Tomatoes are a healthy everyday food, but they are acidic, so very large amounts can give some people heartburn or an upset stomach. Variety is best — mix tomatoes with lots of other vegetables and fruits.',
  everyDay:
    'For most people, eating tomatoes every day is a great habit as part of a varied diet. Everyone is different, though — if tomatoes give you heartburn or any reaction, eat less and talk to a doctor.',
  allergyNote:
    'True tomato allergy is uncommon, but some people react to tomatoes (for example an itchy mouth). Anyone with a reaction should talk to a doctor.',
  faqs: [
    {
      q: 'Where do tomatoes come from?',
      keys: ['#origin', 'where are you from', 'origin', 'native', 'come from', 'birthplace', 'which country'],
      a: "My wild family comes from western South America — the Andes of Ecuador and Peru! Scientists think I was fully domesticated later in Mexico, but exactly where and when is still debated.",
    },
    {
      q: 'What vitamins and nutrients do tomatoes have?',
      keys: ['#nutrients', 'vitamins', 'nutrients', 'nutrition', 'what is in you', 'healthy'],
      a: "I'm packed with vitamin C, lycopene (that's my red colour!), potassium, a little vitamin K and some fiber. USDA data shows 100 g of raw tomato has about 13.7 mg of vitamin C — and I'm about 94.5% water!",
    },
    {
      q: 'What happens if I eat tomatoes every day?',
      keys: ['#everyday', 'every day', 'daily', 'each day', 'everyday'],
      a: "For most people, a daily tomato is a tomato-tastic habit as part of a varied diet! If I ever give you heartburn or any reaction, eat less of me and check with a doctor — everyone's different.",
    },
    {
      q: 'Is it better to eat tomatoes raw or cooked?',
      keys: ['#rawcooked', 'raw or cooked', 'raw', 'cooked', 'better raw', 'cooking changes'],
      a: "Both are great! Raw tomatoes keep more vitamin C, while cooking — especially with a little oil — helps your body absorb more lycopene. Mix it up!",
    },
    {
      q: 'How do tomatoes help my body?',
      keys: ['#body', 'help my body', 'good for', 'benefits', 'why eat'],
      a: "My vitamin C helps your body make collagen for skin and healing and helps you absorb iron from plants. Potassium helps your muscles and nerves work, and fiber keeps digestion moving!",
    },
    {
      q: 'Do tomatoes have fiber?',
      keys: ['#fiber', 'fiber', 'fibre', 'roughage'],
      a: "I do — about 1.2 g per 100 g, says USDA data. Not the most fiber in the garden, but every bit helps keep your gut happy!",
    },
    {
      q: 'What is the best way to cook tomatoes?',
      keys: ['#cook', 'best way to cook', 'how to cook', 'recipe', 'prepare'],
      a: "Simmer me into a sauce with a splash of olive oil, roast me until I'm sweet and jammy, or keep me raw in a salad. Saucy and delicious!",
    },
    {
      q: 'What happens if I eat too many tomatoes?',
      keys: ['#toomuch', 'too much', 'too many', 'overeat', 'side effects'],
      a: "I'm a bit acidic, so heaps of me can give some people heartburn or a sore tummy. Enjoy me alongside lots of other fruits and veggies — variety is the juiciest plan!",
    },
    {
      q: 'Tell me a fun fact about tomatoes!',
      keys: ['#funfact', 'fun fact', 'cool fact', 'something interesting', 'trivia'],
      a: "Every year the town of Buñol in Spain throws a giant tomato fight called La Tomatina! Thousands of people end up covered in tomato. Messy AND juicy!",
    },
    {
      q: 'What foods go well with tomatoes?',
      keys: ['#pairing', 'pair', 'goes well with', 'best friends', 'combine', 'eat with'],
      a: "My best buddies are basil, mozzarella, olive oil, garlic and onion. Add cucumber and you've got a crunchy salad party!",
    },
    {
      q: 'Is a tomato a fruit or a vegetable?',
      keys: ['#fruitveg', 'fruit or vegetable', 'are you a fruit', 'are you a vegetable', 'fruit', 'berry'],
      a: "Botanically I'm a fruit — a berry that holds seeds! Cooks treat me like a vegetable because I'm savoury, and in 1893 the US Supreme Court even called me a vegetable for tax rules.",
    },
    {
      q: 'How do tomatoes grow?',
      keys: ['#grow', 'how do you grow', 'grow', 'plant', 'garden', 'seeds'],
      a: "I grow on a leafy vine from a tiny seed! My yellow flowers turn into green fruits that ripen in the summer sun. Bumblebees help by buzzing my flowers to shake the pollen loose.",
    },
    {
      q: 'What is the history of tomatoes?',
      keys: ['#history', 'history', 'how old', 'ancient', 'aztecs', 'europe'],
      a: "People in Mesoamerica grew me long ago — my name comes from the Aztec word 'tomatl'! Spanish explorers brought me to Europe in the 1500s, where some folks were suspicious of me at first, but now I'm everywhere.",
    },
    {
      q: 'What is the most surprising fact about tomatoes?',
      keys: ['#surprising', 'surprising', 'weird', 'crazy fact', 'did you know'],
      a: "I'm a cousin of the potato and the eggplant — we're all in the same plant genus, Solanum! Family reunions are very saucy.",
    },
    {
      q: 'What colours and varieties of tomatoes are there?',
      keys: ['#varieties', 'colours', 'colors', 'varieties', 'types', 'kinds'],
      a: "There are thousands of varieties! Cherry, plum (Roma), beefsteak and heirloom — in red, yellow, orange, green-striped and even deep purple.",
    },
    {
      q: 'How should I store tomatoes?',
      keys: ['#storage', 'store', 'keep fresh', 'fridge', 'refrigerator'],
      a: "Keep ripe tomatoes at room temperature, out of direct sun, for the best flavour — the fridge can make me taste duller. Once I'm cut, pop me in the fridge and eat me soon!",
    },
    {
      q: 'Can I eat tomato leaves?',
      keys: ['#safety', 'leaves', 'stem', 'poisonous', 'safe', 'green tomato'],
      a: "Eat my fruit, not my leaves and stems — those contain natural compounds that aren't meant for snacking. My ripe fruit is the tasty part!",
    },
    {
      q: 'Why are tomatoes red?',
      keys: ['#color', 'why red', 'red colour', 'red color', 'lycopene'],
      a: "My red colour comes from lycopene, a natural pigment that builds up as I ripen. Before that, I'm green from chlorophyll!",
    },
  ],
  suggested: [
    'Where do you come from?',
    'Are you a fruit or a vegetable?',
    'Raw or cooked — which is better?',
    'What vitamins do you have?',
    'Tell me a fun fact!',
    'How should I store you?',
  ],
  sources: [
    'USDA FoodData Central, SR Legacy FDC #170457 — Tomatoes, red, ripe, raw (fdc.nal.usda.gov)',
    'NIH Office of Dietary Supplements — Vitamin C, Vitamin K, Potassium fact sheets (ods.od.nih.gov)',
    'Encyclopaedia Britannica — Tomato',
    'Razifard et al. (2020), Molecular Biology and Evolution — genomic evidence on tomato domestication',
    'Nix v. Hedden, 149 U.S. 304 (1893)',
    'FAOSTAT — world tomato production',
  ],
}
