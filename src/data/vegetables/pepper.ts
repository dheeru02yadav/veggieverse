import type { VeggieProfile } from '../types'

// Nutrient quantities: USDA FoodData Central, SR Legacy, FDC #170108
// "Peppers, sweet, red, raw" (values per 100 g, verified via the FDC API).
// Comparison value for green peppers: FDC #170427 "Peppers, sweet, green, raw".
// Levels are approximate per 100 g against US FDA Daily Values (excellent >= 20% DV, good 10–19%).
const FDC = "USDA FoodData Central, SR Legacy FDC #170108 'Peppers, sweet, red, raw'"
const FDC_GREEN = "USDA FoodData Central, SR Legacy FDC #170427 'Peppers, sweet, green, raw'"

export const profile: VeggieProfile = {
  id: 'pepper',
  name: 'Bell Pepper',
  charName: 'Bella the Bell Pepper',
  emoji: '🫑',
  scientificName: 'Capsicum annuum',
  family: 'Nightshade family (Solanaceae)',
  botanical: {
    isFruit: true,
    partEaten: 'the fruit (a hollow berry that holds the seeds)',
    explanation:
      'Botanically a bell pepper is a fruit — a hollow berry that grows from the flower and holds the seeds inside. Cooks treat it as a vegetable because it is used in savoury dishes.',
  },
  colors: { main: '#ff4d3a', accent: '#ffc21a', bg: '#fff1d6', ink: '#5c1a0f' },
  personality: {
    title: 'The Rainbow of the Garden',
    traits: ['cheerful', 'colourful', 'bubbly'],
    intro: "I'm Bella the Bell Pepper — I come in red, yellow, orange and green, and I'm sweet, never spicy!",
    greeting: "Hi hi! I'm Bella the Bell Pepper! 🫑 Red, yellow, orange or green — ask me anything!",
    voice: 'cheerful, bubbly, loves colours and rainbows, upbeat exclamations',
    catchphrases: ['Colour me curious!', 'Sweet question!', 'Rainbow fact incoming!', 'Bell-issimo!', 'Stay colourful!'],
    signatureAction: 'cheer',
    expression: 'excited',
  },
  origin: {
    region: 'Mexico and Central America',
    lat: 19,
    lon: -98,
    certainty: 'likely',
    note:
      'Peppers of the species Capsicum annuum were domesticated from wild chili plants in Mexico thousands of years ago. The big, sweet, blocky "bell" shape was developed by farmers and plant breeders much later.',
    spread: [
      { label: 'Mexico & Central America', lat: 19, lon: -98, era: 'thousands of years ago' },
      { label: 'Caribbean (met by Columbus)', lat: 19, lon: -71, era: 'late 1400s' },
      { label: 'Spain', lat: 40, lon: -4, era: '1500s' },
      { label: 'Europe & Mediterranean', lat: 45, lon: 15, era: '1500s–1600s' },
      { label: 'Africa & Asia (via trade routes)', lat: 20, lon: 78, era: '1500s–1600s' },
    ],
  },
  history: [
    {
      era: 'Thousands of years ago',
      title: 'Wild and spicy beginnings',
      text: 'My ancestors were small, spicy wild chili peppers. People in Mexico began growing and choosing them thousands of years ago.',
      scene: 'wild',
      certainty: 'likely',
    },
    {
      era: 'Before the 1500s',
      title: 'Garden favourite',
      text: 'Peoples of Mexico and Central America grew many kinds of Capsicum peppers in their gardens and cooking.',
      scene: 'ancient-garden',
      certainty: 'established',
    },
    {
      era: 'Late 1400s–1500s',
      title: 'A confusing name',
      text: 'When Columbus and other Europeans met these fruits, they called them "peppers" after black pepper — a totally unrelated spice. Ships soon carried them to Spain.',
      scene: 'voyage',
      certainty: 'established',
    },
    {
      era: '1500s–1600s',
      title: 'Around the world',
      text: 'Through trade routes, Capsicum peppers spread quickly across Europe, Africa and Asia.',
      scene: 'market',
      certainty: 'likely',
    },
    {
      era: 'Recent centuries',
      title: 'Sweet and blocky',
      text: 'Plant breeders developed large, sweet, blocky peppers with no heat — the bell peppers we know today.',
      scene: 'farm',
      certainty: 'likely',
    },
    {
      era: 'Today',
      title: 'A rainbow in every market',
      text: 'Bell peppers are grown worldwide, in fields and in big greenhouses, in a rainbow of colours.',
      scene: 'modern',
      certainty: 'established',
    },
  ],
  cultures: [
    'Hungary: paprika, a spice made from dried, ground Capsicum annuum peppers (some sweet, some hot).',
    'Mediterranean: roasted peppers, ratatouille and stuffed peppers.',
    'China: crunchy stir-fries with peppers and other vegetables.',
    'Mexico and the USA: fajitas, salsas and stuffed peppers.',
  ],
  varieties:
    'Bell peppers came from small spicy wild peppers. Breeders chose sweet, thick-walled, blocky fruits, giving us green, red, yellow and orange bells — plus rarer purple, white and brown ones.',
  nutrients: [
    {
      name: 'Vitamin C',
      group: 'vitamin',
      level: 'excellent source',
      amount: { value: '127.7 mg', per: '100 g raw (red)', source: FDC },
      role: 'Vitamin C helps the body make collagen (for skin and healing), supports the immune system and helps absorb iron from plant foods.',
      color: '#ffb02e',
    },
    {
      name: 'Vitamin A (from beta-carotene)',
      group: 'vitamin',
      level: 'good source',
      amount: { value: '157 µg RAE', per: '100 g raw (red)', source: FDC },
      role: 'The body turns beta-carotene into vitamin A, which helps eyes see in dim light and supports skin and the immune system.',
      color: '#ff8a1f',
    },
    {
      name: 'Vitamin B6',
      group: 'vitamin',
      level: 'good source',
      amount: { value: '0.291 mg', per: '100 g raw (red)', source: FDC },
      role: 'Vitamin B6 helps the body use energy from food and helps make chemical messengers for the brain and nerves.',
      color: '#ffd23f',
    },
    {
      name: 'Folate',
      group: 'vitamin',
      level: 'good source',
      amount: { value: '46 µg', per: '100 g raw (red)', source: FDC },
      role: 'Folate helps the body make DNA and new cells, including red blood cells.',
      color: '#3fae49',
    },
    {
      name: 'Fiber',
      group: 'fiber',
      level: 'contains',
      amount: { value: '2.1 g', per: '100 g raw (red)', source: FDC },
      role: 'Fiber helps keep digestion regular and feeds helpful gut bacteria.',
      color: '#c58b4a',
    },
  ],
  nutrientSummary:
    'Bell peppers are crunchy, juicy (about 92% water) and low in calories. Red ones are packed with vitamin C (127.7 mg per 100 g, versus 80.4 mg in green ones, per USDA data) and also give vitamin A from beta-carotene, vitamin B6, folate and fiber.',
  cooking: {
    methods: [
      { name: 'raw', note: 'Crunchy sticks for dipping or in salads — keeps the most vitamin C.' },
      { name: 'roasted', note: 'Roasting makes peppers soft, smoky and extra sweet.' },
      { name: 'sautéed', note: 'Quick stir-frying keeps some crunch and lots of colour.' },
      { name: 'baked', note: 'Stuffed with rice, beans or cheese and baked.' },
    ],
    changes: [
      { aspect: 'nutrient retention', text: 'Vitamin C is sensitive to heat and water, so raw or quickly cooked peppers keep more of it than long-cooked ones.' },
      { aspect: 'nutrient availability', text: 'Cooking with a little oil can help the body absorb carotenoids like beta-carotene.' },
      { aspect: 'texture', text: 'Raw peppers are crisp and crunchy; cooked peppers turn soft and silky.' },
      { aspect: 'flavour', text: 'Roasting brings out a deeper, sweeter, smoky flavour.' },
    ],
    rawColor: '#ff4d3a',
    cookedColor: '#c23a22',
    bestWays: ['Raw sticks with hummus for vitamin C', 'Quick stir-fry with a little oil', 'Roasted until soft and sweet'],
  },
  growing: {
    how: 'Bell peppers grow on bushy plants from seeds. Small white flowers become green fruits that ripen to red, yellow or orange, depending on the variety.',
    season: 'A warm-season crop: planted after frost and picked from summer to autumn. Peppers love heat and sunshine.',
    partOfPlant: 'The fruit, which develops from the flower and holds the seeds.',
    funGrowFact: 'Most green bell peppers are simply picked before they are ripe — left on the plant, they would change colour.',
  },
  pairings: ['Onion', 'Tomato', 'Hummus', 'Cheese', 'Rice', 'Eggs'],
  funFacts: [
    'Botanically, bell peppers are fruits — hollow berries full of seeds.',
    'Bell peppers score 0 on the Scoville heat scale because a gene change means they make (almost) no capsaicin.',
    'Most green bell peppers are unripe; they turn red, yellow or orange as they ripen.',
    'Europeans named them "peppers" after black pepper, which is a completely different plant.',
    'Gram for gram, a red bell pepper has more vitamin C than an orange.',
  ],
  tooMuch:
    'Bell peppers are a healthy food for most people, but eating a huge amount at once can cause gas or an upset stomach for some. Enjoy them with lots of other colourful foods — variety is best.',
  everyDay:
    'For most people, eating bell peppers every day is a great, colourful habit as part of a varied diet. Everyone is different — if peppers ever upset your tummy or cause a reaction, eat less and talk to a doctor.',
  allergyNote:
    'Bell pepper allergy is rare, but some people do react to peppers. Anyone who has a reaction should talk to a doctor.',
  faqs: [
    {
      q: 'Where do bell peppers come from?',
      keys: ['#origin', 'where are you from', 'origin', 'native', 'come from', 'birthplace', 'which country'],
      a: "My family comes from Mexico and Central America, where people grew Capsicum peppers thousands of years ago! The sweet, blocky bell shape came much later, thanks to farmers and plant breeders.",
    },
    {
      q: 'What vitamins and nutrients do bell peppers have?',
      keys: ['#nutrients', 'vitamins', 'nutrients', 'nutrition', 'what is in you', 'healthy'],
      a: "Colour me proud — I'm loaded with vitamin C! USDA data shows 100 g of raw red pepper has about 127.7 mg of it. I also bring vitamin A from beta-carotene, vitamin B6, folate and some fiber.",
    },
    {
      q: 'What happens if I eat bell peppers every day?',
      keys: ['#everyday', 'every day', 'daily', 'each day', 'everyday'],
      a: "For most people, a daily dose of me is a bright and tasty habit as part of a varied diet! If I ever upset your tummy or cause a reaction, eat less of me and check with a doctor — everyone's different.",
    },
    {
      q: 'Is it better to eat bell peppers raw or cooked?',
      keys: ['#rawcooked', 'raw or cooked', 'raw', 'cooked', 'better raw', 'cooking changes'],
      a: "Both are lovely! Raw or quickly cooked peppers keep more vitamin C, while cooking with a little oil helps your body absorb carotenoids like beta-carotene. Rainbow tip: mix it up!",
    },
    {
      q: 'How do bell peppers help my body?',
      keys: ['#body', 'help my body', 'good for', 'benefits', 'why eat'],
      a: "My vitamin C helps your body make collagen for skin and healing and helps you absorb iron from plant foods. My beta-carotene becomes vitamin A, which helps your eyes see in dim light!",
    },
    {
      q: 'Do bell peppers have fiber?',
      keys: ['#fiber', 'fiber', 'fibre', 'roughage'],
      a: "Yes! A red bell pepper has about 2.1 g of fiber per 100 g, says USDA data. That helps keep your digestion happy and your gut bacteria well fed!",
    },
    {
      q: 'What is the best way to cook bell peppers?',
      keys: ['#cook', 'best way to cook', 'how to cook', 'recipe', 'prepare'],
      a: "Slice me into crunchy sticks for dipping, toss me in a quick stir-fry, or roast me until I'm soft, smoky and sweet. Stuffed peppers are a party too!",
    },
    {
      q: 'What happens if I eat too many bell peppers?',
      keys: ['#toomuch', 'too much', 'too many', 'overeat', 'side effects'],
      a: "I'm a healthy pick, but a giant pile of me at once might give some people gas or a grumbly tummy. Share the plate with lots of other colourful foods!",
    },
    {
      q: 'Tell me a fun fact about bell peppers!',
      keys: ['#funfact', 'fun fact', 'cool fact', 'something interesting', 'trivia'],
      a: "Most green bell peppers are just unripe! If they stay on the plant longer, they change colour to red, yellow or orange, depending on the variety. Rainbow magic!",
    },
    {
      q: 'What foods go well with bell peppers?',
      keys: ['#pairing', 'pair', 'goes well with', 'best friends', 'combine', 'eat with'],
      a: "I adore onion and tomato, I'm amazing dipped in hummus, and I'm delicious with cheese, rice or eggs. Bell-issimo!",
    },
    {
      q: 'Is a bell pepper a fruit or a vegetable?',
      keys: ['#fruitveg', 'fruit or vegetable', 'are you a fruit', 'are you a vegetable', 'fruit', 'berry'],
      a: "Botanically I'm a fruit — a hollow berry full of seeds! But since I'm used in savoury dishes, cooks call me a vegetable.",
    },
    {
      q: 'How do bell peppers grow?',
      keys: ['#grow', 'how do you grow', 'grow', 'plant', 'garden', 'seeds'],
      a: "I grow on a bushy plant that loves heat and sunshine! Little white flowers turn into green peppers that ripen into red, yellow or orange.",
    },
    {
      q: 'What is the history of bell peppers?',
      keys: ['#history', 'history', 'how old', 'ancient', 'columbus', 'europe'],
      a: "People in Mexico grew my spicy ancestors thousands of years ago. After Columbus's voyages, Europeans carried peppers around the world in the 1500s, and breeders later created sweet bells like me!",
    },
    {
      q: 'What is the most surprising fact about bell peppers?',
      keys: ['#surprising', 'surprising', 'weird', 'crazy fact', 'did you know'],
      a: "Gram for gram, a red bell pepper has more vitamin C than an orange! Surprise — the citrus crown might be mine!",
    },
    {
      q: 'What colours and varieties of bell peppers are there?',
      keys: ['#varieties', 'colours', 'colors', 'varieties', 'types', 'kinds'],
      a: "I come in green, red, yellow and orange — and some rarer purple, white and brown ones too! The colour depends on the variety and how ripe I am.",
    },
    {
      q: 'How should I store bell peppers?',
      keys: ['#storage', 'store', 'keep fresh', 'fridge', 'refrigerator'],
      a: "Keep me unwashed in the fridge's veggie drawer and I'll stay crisp for several days. Once I'm cut, wrap me up and eat me soon!",
    },
    {
      q: 'Are bell peppers spicy?',
      keys: ['#spicy', 'spicy', 'hot', 'scoville', 'capsaicin', 'burn'],
      a: "Nope — I'm a sweetie! A gene change means bell peppers make (almost) no capsaicin, the compound that makes chilies hot, so I score 0 on the Scoville scale.",
    },
    {
      q: 'Why are red bell peppers different from green ones?',
      keys: ['#color', 'red vs green', 'green pepper', 'red pepper', 'why red', 'colour change'],
      a: "Green peppers are usually picked unripe, and red ones have had time to ripen. USDA data shows raw red peppers have about 127.7 mg of vitamin C per 100 g versus 80.4 mg in green ones — plus more beta-carotene!",
    },
    {
      q: 'Why are you called a pepper?',
      keys: ['#name', 'why called pepper', 'name', 'black pepper', 'named'],
      a: "When Europeans first met my family, they named us after black pepper, a spice they loved — but black pepper comes from a totally different plant! The name just stuck.",
    },
  ],
  suggested: [
    'Are you spicy?',
    'Why are some peppers green and some red?',
    'Are you a fruit or a vegetable?',
    'What vitamins do you have?',
    'Tell me a fun fact!',
    'Raw or cooked — which is better?',
  ],
  sources: [
    'USDA FoodData Central, SR Legacy FDC #170108 — Peppers, sweet, red, raw (fdc.nal.usda.gov)',
    `${FDC_GREEN} (fdc.nal.usda.gov)`,
    'NIH Office of Dietary Supplements — Vitamin C, Vitamin A, Vitamin B6, Folate fact sheets (ods.od.nih.gov)',
    'Encyclopaedia Britannica — Pepper (Capsicum)',
    'Kraft et al. (2014), PNAS — multiple lines of evidence for the origin of domesticated chili pepper in Mexico',
  ],
}
