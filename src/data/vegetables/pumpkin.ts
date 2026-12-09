import type { VeggieProfile } from '../types'

// Nutrient quantities: USDA FoodData Central, SR Legacy, FDC #168448
// "Pumpkin, raw" (values per 100 g, verified via the FDC API).
// Levels are approximate per 100 g against US FDA Daily Values (excellent >= 20% DV, good 10–19%).
const FDC = "USDA FoodData Central, SR Legacy FDC #168448 'Pumpkin, raw'"

export const profile: VeggieProfile = {
  id: 'pumpkin',
  name: 'Pumpkin',
  charName: 'Pumpkin Pete',
  emoji: '🎃',
  scientificName: 'Cucurbita pepo, C. maxima and C. moschata',
  family: 'Gourd family (Cucurbitaceae)',
  botanical: {
    isFruit: true,
    partEaten: 'the fruit (a pepo — a berry with a hard rind), plus the seeds and flowers',
    explanation:
      'Botanically a pumpkin is a fruit — it grows from a flower and is full of seeds. It is a "pepo", like cucumbers and melons. "Pumpkin" is a common name for several kinds of winter squash, not one single species.',
  },
  colors: { main: '#f28a1e', accent: '#4f8a2b', bg: '#ffeacc', ink: '#5a2a05' },
  personality: {
    title: 'The Friendly Giant',
    traits: ['friendly', 'big-hearted', 'jolly'],
    intro: "I'm Pumpkin Pete — the biggest softie in the patch, with a heart full of seeds and a smile as wide as my vines!",
    greeting: "Ho ho, hello there! I'm Pumpkin Pete! 🎃 Curious about me? Ask me anything!",
    voice: 'warm, jolly, booming but gentle giant, big-hearted, cosy autumn imagery, uses "ho ho" and "little friend"',
    catchphrases: ['Ho ho, great question!', 'Gather round, little friend!', 'That\'s a big one — just like me!', 'Patch-tastic!', 'Stay cosy, little friend!'],
    signatureAction: 'cheer',
    expression: 'happy',
  },
  origin: {
    region: 'Mexico and Mesoamerica (with other squashes domesticated across the Americas)',
    lat: 17,
    lon: -96.7,
    certainty: 'established',
    note:
      "Squash seeds found in Guilá Naquitz Cave in Oaxaca, Mexico, are about 8,000–10,000 years old, making squash one of the earliest domesticated plants in the Americas. Different pumpkin species were domesticated in different parts of the Americas — C. pepo in Mexico, and C. maxima in South America.",
    spread: [
      { label: 'Oaxaca, Mexico', lat: 17, lon: -96.7, era: 'about 8,000–10,000 years ago' },
      { label: 'North America (Three Sisters gardens)', lat: 40, lon: -85, era: 'hundreds of years before Europeans arrived' },
      { label: 'Europe', lat: 40, lon: -4, era: '1500s' },
      { label: 'Africa and Asia', lat: 22, lon: 79, era: '1500s–1600s' },
      { label: 'Worldwide', lat: 35, lon: 105, era: 'today' },
    ],
  },
  history: [
    {
      era: 'About 8,000–10,000 years ago',
      title: 'Seeds in a cave',
      text: 'Squash seeds found in Guilá Naquitz Cave in Oaxaca, Mexico, show people were growing squash thousands of years ago — one of the earliest farmed plants in the Americas.',
      scene: 'wild',
      certainty: 'established',
    },
    {
      era: 'Long before Europeans arrived',
      title: 'The Three Sisters',
      text: 'Many Indigenous peoples of North America grew squash with corn and beans — the "Three Sisters". Squash leaves shaded the soil and kept weeds down.',
      scene: 'ancient-garden',
      certainty: 'established',
    },
    {
      era: '1500s',
      title: 'Across the Atlantic',
      text: 'After 1492, explorers carried pumpkins and squashes to Europe, and they soon spread to Africa and Asia.',
      scene: 'voyage',
      certainty: 'established',
    },
    {
      era: '1800s',
      title: 'Jack-o\'-lanterns',
      text: 'In Ireland and Britain, people carved scary faces into turnips and other root vegetables. Immigrants in North America found pumpkins bigger and easier to carve!',
      scene: 'farm',
      certainty: 'likely',
    },
    {
      era: 'Today',
      title: 'Giants and pies',
      text: 'Pumpkins are grown worldwide for soups, pies and curries — and giant varieties are grown for contests, some weighing over 1,000 kg.',
      scene: 'modern',
      certainty: 'established',
    },
  ],
  cultures: [
    'North America: pumpkin pie and jack-o\'-lanterns in autumn.',
    'Mexico: squash blossoms (flor de calabaza) and roasted pumpkin seeds (pepitas).',
    'India: kaddu (pumpkin) curries and sweet-sour pumpkin dishes.',
    'Japan and Southeast Asia: kabocha squash simmered or in tempura, and pumpkin in coconut curries.',
  ],
  varieties:
    'Farmers have bred small, sweet "pie" pumpkins, big carving pumpkins, giant contest pumpkins, and many winter squashes. Pumpkins can be orange, white, green, blue-grey, yellow and even striped.',
  nutrients: [
    {
      name: 'Vitamin A (from beta-carotene)',
      group: 'vitamin',
      level: 'excellent source',
      amount: { value: '426 µg RAE', per: '100 g raw', source: FDC },
      role: 'The body turns beta-carotene into vitamin A, which helps eyes see in dim light and supports the immune system and skin.',
      color: '#ff9a1f',
    },
    {
      name: 'Beta-carotene',
      group: 'phytonutrient',
      level: 'excellent source',
      amount: { value: '3,100 µg', per: '100 g raw', source: FDC },
      role: 'Beta-carotene is the orange pigment in pumpkin. It is a carotenoid that the body can turn into vitamin A.',
      color: '#f28a1e',
    },
    {
      name: 'Vitamin C',
      group: 'vitamin',
      level: 'good source',
      amount: { value: '9 mg', per: '100 g raw', source: FDC },
      role: 'Vitamin C helps the body make collagen, supports the immune system and helps absorb iron from plant foods.',
      color: '#ffb02e',
    },
    {
      name: 'Potassium',
      group: 'mineral',
      level: 'contains',
      amount: { value: '340 mg', per: '100 g raw', source: FDC },
      role: 'Potassium helps muscles and nerves work and helps keep blood pressure in a healthy range.',
      color: '#9b6bff',
    },
    {
      name: 'Lutein + zeaxanthin',
      group: 'phytonutrient',
      level: 'contains',
      amount: { value: '1,500 µg', per: '100 g raw', source: FDC },
      role: 'Lutein and zeaxanthin are yellow carotenoid pigments that collect in the retina of the eye.',
      color: '#ffd23f',
    },
    {
      name: 'Fiber',
      group: 'fiber',
      level: 'contains',
      amount: { value: '0.5 g', per: '100 g raw', source: FDC },
      role: 'Fiber helps keep digestion regular and feeds helpful gut bacteria.',
      color: '#c58b4a',
    },
  ],
  nutrientSummary:
    'Pumpkin flesh is about 92% water and low in calories. Its orange colour comes from beta-carotene, which the body turns into vitamin A, so pumpkin is an excellent source of vitamin A. It also has vitamin C, potassium, lutein and a little fiber.',
  cooking: {
    methods: [
      { name: 'roasted', note: 'Roasted in chunks until sweet and caramelised; seeds roasted too.' },
      { name: 'steamed', note: 'Steamed until soft for mash or purée.' },
      { name: 'boiled', note: 'Simmered into soups and curries.' },
      { name: 'baked', note: 'Puréed and baked into pies, breads and muffins.' },
      { name: 'raw', note: 'Can be grated raw into salads, but it is hard and usually cooked.' },
    ],
    changes: [
      { aspect: 'texture', text: 'Raw pumpkin is hard and crunchy; cooking makes it soft, smooth and easy to mash.' },
      { aspect: 'flavour', text: 'Roasting brings out its natural sweetness.' },
      { aspect: 'nutrient availability', text: 'Beta-carotene is fat-soluble, so eating pumpkin with a little fat or oil helps the body absorb it.' },
      { aspect: 'nutrient retention', text: 'Some vitamin C is lost when pumpkin is cooked, especially when boiled for a long time.' },
    ],
    rawColor: '#f28a1e',
    cookedColor: '#d8661a',
    bestWays: ['Roasted in chunks with a little oil', 'Blended into a creamy soup', 'Seeds (pepitas) roasted as a crunchy snack'],
  },
  growing: {
    how: 'Pumpkins grow on long, sprawling vines with huge leaves. Each plant has separate male and female flowers, and bees carry pollen between them. A tiny pumpkin sits at the base of every female flower.',
    season: 'A warm-season crop: planted in late spring after frost and harvested in autumn.',
    partOfPlant: 'The fruit, which develops from the female flower and holds the seeds.',
    funGrowFact: 'Look closely at a female pumpkin flower — there is already a baby pumpkin at its base, waiting for a bee to bring pollen!',
  },
  pairings: ['Cinnamon', 'Ginger', 'Coconut milk', 'Sage', 'Onion', 'Lentils'],
  funFacts: [
    'Botanically, pumpkins are fruits — a type of berry called a pepo.',
    'Squash seeds about 8,000–10,000 years old were found in a cave in Oaxaca, Mexico.',
    'The first jack-o\'-lanterns in Ireland and Britain were carved from turnips and other root vegetables.',
    'Giant contest pumpkins have weighed over 1,000 kg — about as heavy as a small car!',
    'Pumpkin flowers and seeds are edible too.',
  ],
  tooMuch:
    'Pumpkin is a healthy food. Eating very large amounts of beta-carotene-rich foods for a long time can turn skin slightly yellow-orange (called carotenemia) — it is harmless and fades when you eat less. Sweet treats like pumpkin pie are a different story because of added sugar, so enjoy those now and then.',
  everyDay:
    'For most people, eating pumpkin every day can be part of a healthy, varied diet — roasted, in soup or in curry. Everyone\'s needs differ, so mix it with lots of other colourful foods.',
  faqs: [
    {
      q: 'Where do pumpkins come from?',
      keys: ['#origin', 'where are you from', 'origin', 'native', 'come from', 'birthplace', 'which country', 'mexico'],
      a: "Ho ho! My family comes from the Americas, especially Mexico. Squash seeds found in a cave in Oaxaca are about 8,000–10,000 years old — I'm one of the oldest farmed plants in the Americas!",
    },
    {
      q: 'What vitamins and nutrients do pumpkins have?',
      keys: ['#nutrients', 'vitamins', 'nutrients', 'nutrition', 'what is in you', 'healthy'],
      a: "Gather round, little friend! My orange colour is beta-carotene, which your body turns into vitamin A — USDA data lists about 426 µg of vitamin A (RAE) in 100 g of raw pumpkin. I also have vitamin C, potassium and lutein.",
    },
    {
      q: 'What happens if I eat pumpkin every day?',
      keys: ['#everyday', 'every day', 'daily', 'each day', 'everyday'],
      a: "For most people, a bit of pumpkin every day can be part of a healthy, varied diet — roasted, in soup or in curry. Just mix me with lots of other colourful foods. Everyone's needs differ!",
    },
    {
      q: 'Is it better to eat pumpkin raw or cooked?',
      keys: ['#rawcooked', 'raw or cooked', 'raw', 'cooked', 'better raw', 'cooking changes'],
      a: "I can be grated raw, but I'm hard, so most people cook me. Cooking makes me soft and sweet, though long boiling loses some vitamin C. A little oil helps your body absorb my beta-carotene.",
    },
    {
      q: 'How does pumpkin help my body?',
      keys: ['#body', 'help my body', 'good for', 'benefits', 'why eat'],
      a: "My beta-carotene becomes vitamin A, which helps your eyes see in dim light and supports your immune system and skin. Vitamin C helps your body make collagen, and potassium helps your muscles and nerves work. Big help from a big friend!",
    },
    {
      q: 'Does pumpkin have fiber?',
      keys: ['#fiber', 'fiber', 'fibre', 'roughage'],
      a: "A little! USDA data lists about 0.5 g of fiber per 100 g of raw pumpkin flesh. My roasted seeds are a crunchy snack too!",
    },
    {
      q: 'What is the best way to cook pumpkin?',
      keys: ['#cook', 'best way to cook', 'how to cook', 'recipe', 'prepare'],
      a: "Roast me in chunks with a little oil until I'm sweet and golden, blend me into a cosy soup, or simmer me in a curry. And don't throw away my seeds — roast them!",
    },
    {
      q: 'What happens if I eat too much pumpkin?',
      keys: ['#toomuch', 'too much', 'too many', 'overeat', 'side effects', 'orange skin'],
      a: "Eat loads of beta-carotene foods for a long time and your skin can turn a bit yellow-orange — it's called carotenemia, it's harmless, and it fades when you eat less. Pumpkin pie has added sugar, so that's a now-and-then treat!",
    },
    {
      q: 'Tell me a fun fact about pumpkins!',
      keys: ['#funfact', 'fun fact', 'cool fact', 'something interesting', 'trivia'],
      a: "Giant contest pumpkins have weighed over 1,000 kg — about as heavy as a small car! Ho ho, and I thought I was big.",
    },
    {
      q: 'What foods go well with pumpkin?',
      keys: ['#pairing', 'pair', 'goes well with', 'best friends', 'combine', 'eat with'],
      a: "My best pals are cinnamon, ginger, coconut milk, sage, onion and lentils. Pumpkin-lentil curry? Patch-tastic!",
    },
    {
      q: 'Is a pumpkin a fruit or a vegetable?',
      keys: ['#fruitveg', 'fruit or vegetable', 'are you a fruit', 'are you a vegetable', 'fruit', 'berry'],
      a: "Botanically, I'm a fruit — a big berry called a pepo, full of seeds! In the kitchen I'm usually treated as a vegetable. A giant with two jobs!",
    },
    {
      q: 'How do pumpkins grow?',
      keys: ['#grow', 'how do you grow', 'grow', 'plant', 'garden', 'seeds', 'vine'],
      a: "I grow on long vines with huge leaves. I have separate male and female flowers, and bees carry pollen between them. Then I swell up all summer and I'm ready in autumn!",
    },
    {
      q: 'What is the history of pumpkins?',
      keys: ['#history', 'history', 'how old', 'ancient', 'three sisters'],
      a: "People in Mexico grew squash thousands of years ago. Many Indigenous peoples of North America grew me with corn and beans — the Three Sisters. After 1492, I sailed to Europe and then around the world.",
    },
    {
      q: 'What is the most surprising fact about pumpkins?',
      keys: ['#surprising', 'surprising', 'weird', 'crazy fact', 'did you know'],
      a: "A female pumpkin flower already has a tiny baby pumpkin at its base before a bee even visits! If it gets pollinated, that little bump grows into a pumpkin like me.",
    },
    {
      q: 'What colours and varieties of pumpkins are there?',
      keys: ['#varieties', 'colours', 'colors', 'varieties', 'types', 'kinds'],
      a: "There are small sweet pie pumpkins, big carving pumpkins and giant contest pumpkins. We come in orange, white, green, blue-grey, yellow and even stripes!",
    },
    {
      q: 'How should I store pumpkins?',
      keys: ['#storage', 'store', 'keep fresh', 'fridge', 'refrigerator'],
      a: "A whole pumpkin can keep for weeks — even a couple of months — in a cool, dry place. Once I'm cut, wrap me up, pop me in the fridge and use me within a few days.",
    },
    {
      q: 'Where do jack-o\'-lanterns come from?',
      keys: ['#halloween', 'halloween', 'jack o lantern', 'jack-o-lantern', 'carve', 'carving'],
      a: "In Ireland and Britain, people used to carve faces into turnips and other root vegetables! Immigrants in North America found pumpkins bigger and easier to carve, and a spooky tradition was born.",
    },
    {
      q: 'Can you eat pumpkin seeds?',
      keys: ['#seeds', 'seeds', 'pepitas', 'flowers', 'blossoms'],
      a: "Yes! Roasted pumpkin seeds, called pepitas, are a crunchy snack. My flowers are edible too — in Mexico, squash blossoms are cooked in quesadillas and soups.",
    },
    {
      q: 'Where does the word pumpkin come from?',
      keys: ['#name', 'name', 'word', 'called', 'why pumpkin'],
      a: "My name comes from the Greek word 'pepon', meaning a large melon. It changed through French and old English ('pumpion') until it became 'pumpkin'!",
    },
  ],
  suggested: [
    'Are you a fruit or a vegetable?',
    'Where do you come from?',
    'How big can pumpkins grow?',
    'Where do jack-o\'-lanterns come from?',
    'What vitamins do you have?',
    'Can I eat your seeds?',
  ],
  sources: [
    'USDA FoodData Central, SR Legacy FDC #168448 — Pumpkin, raw (fdc.nal.usda.gov)',
    'NIH Office of Dietary Supplements — Vitamin A and Carotenoids, Vitamin C, Potassium fact sheets (ods.od.nih.gov)',
    'Smith, B. D. (1997), "The Initial Domestication of Cucurbita pepo in the Americas 10,000 Years Ago", Science',
    'Encyclopaedia Britannica — Pumpkin; Jack-o\'-lantern',
    'Great Pumpkin Commonwealth — giant pumpkin weigh-off records',
    'Oxford English Dictionary — etymology of "pumpkin"',
  ],
}
