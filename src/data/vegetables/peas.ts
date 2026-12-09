import type { VeggieProfile } from '../types'

// Nutrient quantities: USDA FoodData Central, SR Legacy, FDC #170419
// "Peas, green, raw" (values per 100 g, verified via the FDC API).
// Levels are approximate per 100 g against US FDA Daily Values (excellent >= 20% DV, good 10–19%).
const FDC = "USDA FoodData Central, SR Legacy FDC #170419 'Peas, green, raw'"

export const profile: VeggieProfile = {
  id: 'peas',
  name: 'Peas',
  charName: 'The Pea Pod Trio',
  emoji: '🫛',
  scientificName: 'Pisum sativum',
  family: 'Legume / pea family (Fabaceae)',
  botanical: {
    isFruit: true,
    partEaten: 'the seeds (peas) — and with snow peas and sugar snap peas, the whole pod',
    explanation:
      'Botanically the pea pod is a fruit (a legume) and each pea inside is a seed. In the kitchen, green peas are treated as a vegetable.',
  },
  colors: { main: '#6cc04a', accent: '#2f8a3b', bg: '#e9f8de', ink: '#1f4a17' },
  personality: {
    title: 'The Teamwork Trio',
    traits: ['playful', 'team-spirited', 'giggly'],
    intro: "I'm Pip the Pea, talking for the whole Pea Pod Trio — we're small, but together we're mighty!",
    greeting: "Hi! I'm Pip the Pea — and these are my podmates! 🫛 We're the Pea Pod Trio. Ask us anything!",
    voice: 'playful, speaks as "we" for the trio, teamwork jokes, pea puns (peas-ful, pea-nomenal), giggly',
    catchphrases: ['Pea-nomenal question!', 'Team pod, assemble!', 'Give peas a chance!', 'Together we pop!', 'Peas out!'],
    signatureAction: 'jump',
    expression: 'happy',
  },
  origin: {
    region: 'The Near East (Fertile Crescent)',
    lat: 37,
    lon: 40,
    certainty: 'established',
    note:
      'Peas were one of the first crops ever farmed, domesticated in the Fertile Crescent of the Near East around 10,000 years ago along with wheat, barley and lentils. The exact place and date within that region are not precisely known.',
    spread: [
      { label: 'Fertile Crescent', lat: 37, lon: 40, era: 'about 10,000 years ago' },
      { label: 'Mediterranean & Europe', lat: 41, lon: 22, era: 'thousands of years ago' },
      { label: 'South Asia', lat: 28, lon: 77, era: 'thousands of years ago' },
      { label: 'China', lat: 34, lon: 108, era: 'more than 1,000 years ago' },
      { label: 'The Americas', lat: 40, lon: -75, era: 'after the late 1400s' },
    ],
  },
  history: [
    {
      era: 'About 10,000 years ago',
      title: 'One of the first crops',
      text: 'Early farmers in the Fertile Crescent grew peas alongside wheat, barley and lentils — some of the very first farm crops.',
      scene: 'ancient-garden',
      certainty: 'established',
    },
    {
      era: 'Thousands of years ago',
      title: 'Dried for winter',
      text: 'Farmers spread peas across Europe and Asia. Most were dried, because dried peas keep for a long time and can be cooked into soups and porridge.',
      scene: 'farm',
      certainty: 'likely',
    },
    {
      era: '1600s',
      title: 'Fresh peas become fashionable',
      text: 'Eating sweet, fresh green peas became a fashionable treat in Europe, including at the French royal court.',
      scene: 'market',
      certainty: 'likely',
    },
    {
      era: 'Mid-1800s',
      title: "Mendel's pea garden",
      text: 'A monk named Gregor Mendel studied thousands of pea plants and discovered how traits are passed from parents to offspring — the start of genetics.',
      scene: 'ancient-garden',
      certainty: 'established',
    },
    {
      era: '1900s',
      title: 'The freezer age',
      text: 'Freezing technology let peas be frozen soon after picking, so people could eat them all year round.',
      scene: 'modern',
      certainty: 'established',
    },
  ],
  cultures: [
    'India: matar paneer and peas in pulao, samosas and curries.',
    'Britain: mushy peas with fish and chips, and pea soup.',
    'China: tender pea shoots stir-fried with garlic.',
    'East Asia: snow peas and sugar snap peas in stir-fries.',
  ],
  varieties:
    'Ancient peas were mostly grown to be dried. Later, farmers developed sweet garden peas, flat snow peas and plump sugar snap peas with edible pods, plus dried split peas in green and yellow.',
  nutrients: [
    {
      name: 'Fiber',
      group: 'fiber',
      level: 'excellent source',
      amount: { value: '5.7 g', per: '100 g raw', source: FDC },
      role: 'Fiber helps keep digestion regular and feeds helpful gut bacteria.',
      color: '#c58b4a',
    },
    {
      name: 'Vitamin C',
      group: 'vitamin',
      level: 'excellent source',
      amount: { value: '40 mg', per: '100 g raw', source: FDC },
      role: 'Vitamin C helps the body make collagen (for skin and healing), supports the immune system and helps absorb iron from plant foods.',
      color: '#ffb02e',
    },
    {
      name: 'Vitamin K',
      group: 'vitamin',
      level: 'excellent source',
      amount: { value: '24.8 µg', per: '100 g raw', source: FDC },
      role: 'Vitamin K helps blood clot normally and plays a part in healthy bones.',
      color: '#3fae49',
    },
    {
      name: 'Thiamin (Vitamin B1)',
      group: 'vitamin',
      level: 'excellent source',
      amount: { value: '0.266 mg', per: '100 g raw', source: FDC },
      role: 'Thiamin helps the body turn food into energy and helps nerves work properly.',
      color: '#ffd23f',
    },
    {
      name: 'Protein',
      group: 'macronutrient',
      level: 'good source',
      amount: { value: '5.42 g', per: '100 g raw', source: FDC },
      role: 'Protein provides building blocks (amino acids) for muscles, skin and many other parts of the body.',
      color: '#9b6bff',
    },
    {
      name: 'Folate',
      group: 'vitamin',
      level: 'good source',
      amount: { value: '65 µg', per: '100 g raw', source: FDC },
      role: 'Folate helps the body make DNA and new cells, including red blood cells.',
      color: '#7fd16b',
    },
  ],
  nutrientSummary:
    'For a vegetable, green peas are surprisingly hearty: USDA data shows 100 g of raw peas has about 5.4 g of protein and 5.7 g of fiber. They also give vitamin C, vitamin K, thiamin (B1) and folate.',
  cooking: {
    methods: [
      { name: 'raw', note: 'Fresh garden peas and snap peas are sweet and crunchy straight from the pod.' },
      { name: 'steamed', note: 'A few minutes of steaming keeps them bright green and sweet.' },
      { name: 'boiled', note: 'Quick boiling is classic — some vitamin C leaks into the water.' },
      { name: 'sautéed', note: 'Snow peas and snap peas are great in quick stir-fries.' },
    ],
    changes: [
      { aspect: 'nutrient retention', text: 'Vitamin C dissolves in water and breaks down with heat, so short steaming keeps more than long boiling.' },
      { aspect: 'texture', text: 'Raw peas are crisp; cooked peas turn soft and tender, and can be mashed.' },
      { aspect: 'digestibility', text: 'Dried peas are hard and must be soaked and/or cooked well before eating.' },
      { aspect: 'flavour', text: "Peas' natural sugar slowly turns to starch after picking, which is why fresh-picked or quickly frozen peas taste sweetest." },
    ],
    rawColor: '#6cc04a',
    cookedColor: '#4fa336',
    bestWays: ['Steamed briefly to stay sweet and green', 'Raw snap peas as a crunchy snack', 'Stirred into rice, pasta or curries'],
    rawNote: 'Fresh green peas and snap peas can be eaten raw, but dried peas must be cooked.',
  },
  growing: {
    how: 'Pea plants grow from seeds into climbing vines that grab supports with curly tendrils. White or purple flowers turn into pods, each holding a row of peas.',
    season: 'A cool-season crop: sown in early spring (or in mild winters) and picked before hot summer weather.',
    partOfPlant: 'The seeds inside the pod (the pod is the fruit).',
    funGrowFact: 'Pea roots team up with bacteria (rhizobia) in little root bumps called nodules, which turn nitrogen from the air into food for the plant.',
  },
  pairings: ['Mint', 'Carrots', 'Rice', 'Paneer or cheese', 'Potatoes', 'Butter or olive oil'],
  funFacts: [
    "Gregor Mendel's pea experiments in the mid-1800s laid the foundation for the science of genetics.",
    'Peas were one of the first crops ever farmed, around 10,000 years ago in the Fertile Crescent.',
    'Botanically, a pea pod is a fruit and each pea is a seed.',
    'Pea plants work with bacteria in their roots to turn nitrogen from the air into plant food.',
    'Frozen peas are frozen soon after picking, so they often keep their sweetness well.',
  ],
  tooMuch:
    'Peas are healthy, but eating a lot at once can cause gas or bloating for some people, because their fiber and some natural sugars are fermented by gut bacteria. Mix them with plenty of other foods.',
  everyDay:
    'For most people, eating peas every day is a great habit as part of a varied diet — they add fiber and some plant protein. Everyone is different, so if they upset your tummy, eat smaller portions.',
  allergyNote:
    'Pea allergy is uncommon, but it does happen, and peas are legumes like peanuts. Anyone who reacts to peas or other legumes should talk to a doctor.',
  faqs: [
    {
      q: 'Where do peas come from?',
      keys: ['#origin', 'where are you from', 'origin', 'native', 'come from', 'birthplace', 'which country'],
      a: "We come from the Fertile Crescent in the Near East! Peas were one of the very first crops people ever farmed, around 10,000 years ago — team pod goes WAY back!",
    },
    {
      q: 'What vitamins and nutrients do peas have?',
      keys: ['#nutrients', 'vitamins', 'nutrients', 'nutrition', 'what is in you', 'healthy'],
      a: "Pea-nomenal question! USDA data shows 100 g of raw peas has about 5.7 g of fiber and 5.4 g of protein. We also bring vitamin C, vitamin K, thiamin (B1) and folate — teamwork!",
    },
    {
      q: 'What happens if I eat peas every day?',
      keys: ['#everyday', 'every day', 'daily', 'each day', 'everyday'],
      a: "For most people, a daily scoop of us is a great habit as part of a varied diet — fiber and plant protein in tiny green packages! If we make your tummy grumble, just have a smaller portion.",
    },
    {
      q: 'Is it better to eat peas raw or cooked?',
      keys: ['#rawcooked', 'raw or cooked', 'raw', 'cooked', 'better raw', 'cooking changes'],
      a: "Fresh green peas and snap peas are yummy raw and keep the most vitamin C! Quick steaming keeps us sweet and bright, but dried peas must always be cooked.",
    },
    {
      q: 'How do peas help my body?',
      keys: ['#body', 'help my body', 'good for', 'benefits', 'why eat'],
      a: "Our fiber keeps digestion moving, our protein gives your body building blocks, and thiamin helps turn food into energy. Vitamin C and vitamin K join the team too!",
    },
    {
      q: 'Do peas have fiber?',
      keys: ['#fiber', 'fiber', 'fibre', 'roughage'],
      a: "Loads! About 5.7 g of fiber per 100 g of raw peas, according to USDA data — that's a lot for such tiny teammates!",
    },
    {
      q: 'What is the best way to cook peas?',
      keys: ['#cook', 'best way to cook', 'how to cook', 'recipe', 'prepare'],
      a: "Steam us for just a few minutes so we stay sweet and green, toss snap peas into a stir-fry, or stir us into rice, pasta or curry. Easy peasy!",
    },
    {
      q: 'What happens if I eat too many peas?',
      keys: ['#toomuch', 'too much', 'too many', 'overeat', 'side effects', 'gas', 'fart'],
      a: "A giant bowl of us might make some people gassy or bloated, because gut bacteria ferment our fiber and some natural sugars. Share the plate with other foods!",
    },
    {
      q: 'Tell me a fun fact about peas!',
      keys: ['#funfact', 'fun fact', 'cool fact', 'something interesting', 'trivia'],
      a: "A monk named Gregor Mendel studied thousands of pea plants in the mid-1800s and discovered how traits are passed down — the start of genetics! We're basically science celebrities.",
    },
    {
      q: 'What foods go well with peas?',
      keys: ['#pairing', 'pair', 'goes well with', 'best friends', 'combine', 'eat with'],
      a: "Our besties are mint, carrots, rice, potatoes and paneer — hello, matar paneer! A little butter or olive oil makes us shine.",
    },
    {
      q: 'Are peas a fruit or a vegetable?',
      keys: ['#fruitveg', 'fruit or vegetable', 'are you a fruit', 'are you a vegetable', 'fruit', 'seed', 'legume'],
      a: "Botanically, our pod is a fruit and each of us peas is a seed! In the kitchen, though, everyone calls us a vegetable.",
    },
    {
      q: 'How do peas grow?',
      keys: ['#grow', 'how do you grow', 'grow', 'plant', 'garden', 'seeds', 'tendrils'],
      a: "We grow on climbing vines that grab onto supports with curly tendrils! White or purple flowers turn into pods, and we grow side by side inside — the coziest team ever.",
    },
    {
      q: 'What is the history of peas?',
      keys: ['#history', 'history', 'how old', 'ancient', 'mendel'],
      a: "We were farmed about 10,000 years ago in the Fertile Crescent, mostly dried for soups and porridge. Fresh green peas became a fancy treat in Europe in the 1600s, and frozen peas arrived in the 1900s!",
    },
    {
      q: 'What is the most surprising fact about peas?',
      keys: ['#surprising', 'surprising', 'weird', 'crazy fact', 'did you know', 'nitrogen'],
      a: "Our roots team up with tiny bacteria that live in little bumps called nodules. Together they turn nitrogen from the air into plant food — teamwork, even underground!",
    },
    {
      q: 'What kinds of peas are there?',
      keys: ['#varieties', 'colours', 'colors', 'varieties', 'types', 'kinds', 'snow peas', 'snap peas'],
      a: "There are garden peas you shell, flat snow peas and plump sugar snap peas with pods you can eat, and dried split peas in green and yellow. Some varieties even have purple pods!",
    },
    {
      q: 'How should I store peas?',
      keys: ['#storage', 'store', 'keep fresh', 'fridge', 'refrigerator', 'frozen'],
      a: "Keep fresh peas in the fridge and eat us soon — our sugar slowly turns to starch after picking. Frozen peas are frozen soon after picking, so they stay sweet in the freezer for months!",
    },
    {
      q: 'Do peas have protein?',
      keys: ['#protein', 'protein', 'muscle', 'vegetarian'],
      a: "We do! USDA data shows about 5.4 g of protein per 100 g of raw green peas — pretty mighty for tiny teammates.",
    },
    {
      q: 'Are frozen peas as good as fresh?',
      keys: ['#frozen', 'frozen peas', 'fresh or frozen', 'freezer'],
      a: "Frozen peas are a great choice! They're frozen soon after picking, before much of their sugar turns to starch, so they often taste sweet and keep their nutrients well.",
    },
    {
      q: 'Who are the Pea Pod Trio?',
      keys: ['#name', 'trio', 'who are you', 'podmates', 'three peas'],
      a: "I'm Pip, and I talk for the whole pod! We're three peas who do everything together — because the best things come in pods.",
    },
  ],
  suggested: [
    'Where do you come from?',
    'Are you a fruit or a vegetable?',
    'Do peas have protein?',
    'Are frozen peas good?',
    'Tell me a fun fact!',
    'How do you grow?',
  ],
  sources: [
    'USDA FoodData Central, SR Legacy FDC #170419 — Peas, green, raw (fdc.nal.usda.gov)',
    'NIH Office of Dietary Supplements — Vitamin C, Vitamin K, Thiamin, Folate fact sheets (ods.od.nih.gov)',
    'Encyclopaedia Britannica — Pea; Gregor Mendel',
    'Zohary, Hopf & Weiss, Domestication of Plants in the Old World — Neolithic founder crops',
    'University extension vegetable guides — growing peas, legume nitrogen fixation',
  ],
}
