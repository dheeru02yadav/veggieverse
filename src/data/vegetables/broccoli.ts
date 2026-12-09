import type { VeggieProfile } from '../types'

// Nutrient quantities: USDA FoodData Central, SR Legacy, FDC #170379
// "Broccoli, raw" (values per 100 g, verified via the FDC API).
// Levels are approximate per 100 g against US FDA Daily Values (excellent >= 20% DV, good 10–19%).
const FDC = "USDA FoodData Central, SR Legacy FDC #170379 'Broccoli, raw'"

export const profile: VeggieProfile = {
  id: 'broccoli',
  name: 'Broccoli',
  charName: 'Brock the Broccoli',
  emoji: '🥦',
  scientificName: 'Brassica oleracea (Italica group)',
  family: 'Cabbage / mustard family (Brassicaceae)',
  botanical: {
    isFruit: false,
    partEaten: 'the flower buds (florets) and stalk',
    explanation:
      'Broccoli is a vegetable: we eat its tightly packed, unopened flower buds and the thick stalk that holds them. If it is left to grow, the buds open into small yellow flowers.',
  },
  colors: { main: '#2f8f3a', accent: '#8ccf5a', bg: '#e6f6dc', ink: '#173f1b' },
  personality: {
    title: 'The Smart One',
    traits: ['smart', 'informative', 'slightly nerdy'],
    intro: "Greetings! I'm Brock the Broccoli — part vegetable, part walking encyclopedia. *adjusts glasses*",
    greeting: "Greetings! I'm Brock the Broccoli! 🥦 *adjusts glasses* Ask me anything — I love a good question!",
    voice: 'smart, precise, slightly nerdy, enjoys science words but explains them simply, occasional *adjusts glasses*',
    catchphrases: ['*adjusts glasses*', 'Fascinating question!', 'Science fact incoming!', 'Technically speaking…', 'Knowledge is delicious!'],
    signatureAction: 'think',
    expression: 'thinking',
  },
  origin: {
    region: 'Italy and the Mediterranean (bred from wild cabbage)',
    lat: 41.9,
    lon: 12.5,
    certainty: 'likely',
    note:
      'Broccoli was bred from wild cabbage (Brassica oleracea), which grows along the coasts of the Mediterranean and western Europe. Broccoli itself was most likely developed in Italy, possibly in Roman times — but exactly when is not certain.',
    spread: [
      { label: 'Mediterranean coasts (wild cabbage)', lat: 38, lon: 15, era: 'thousands of years ago' },
      { label: 'Italy', lat: 41.9, lon: 12.5, era: 'possibly Roman times' },
      { label: 'France and England', lat: 51.5, lon: -0.1, era: '1500s–1700s' },
      { label: 'North America', lat: 40.7, lon: -74, era: '1700s, popular in the 1900s' },
      { label: 'Asia (now the biggest growers)', lat: 30, lon: 105, era: 'today' },
    ],
  },
  history: [
    {
      era: 'Thousands of years ago',
      title: 'Wild cabbage on the cliffs',
      text: 'Wild cabbage grew on rocky Mediterranean coasts. Farmers slowly bred it into many different vegetables.',
      scene: 'wild',
      certainty: 'established',
    },
    {
      era: 'Possibly Roman times',
      title: 'Italian invention',
      text: 'Farmers in Italy chose plants with big clusters of flower buds — the start of broccoli. The name comes from the Italian "broccolo", the flowering top of a cabbage.',
      scene: 'ancient-garden',
      certainty: 'likely',
    },
    {
      era: '1500s–1700s',
      title: 'Spreading through Europe',
      text: 'Broccoli travelled from Italy to France and England, where it was sometimes called "Italian asparagus".',
      scene: 'market',
      certainty: 'likely',
    },
    {
      era: '1700s',
      title: 'A president\'s garden',
      text: 'Broccoli reached North America. US President Thomas Jefferson grew it in his garden at Monticello.',
      scene: 'farm',
      certainty: 'likely',
    },
    {
      era: '1900s',
      title: 'Famous in America',
      text: 'Italian immigrants helped make broccoli popular in the United States, where farms began growing it in large amounts.',
      scene: 'voyage',
      certainty: 'likely',
    },
    {
      era: 'Today',
      title: 'Global green',
      text: 'Broccoli is eaten all over the world. China and India grow the most broccoli and cauliflower (world statistics count them together).',
      scene: 'modern',
      certainty: 'established',
    },
  ],
  cultures: [
    'Italy: broccoli tossed with pasta, garlic and olive oil.',
    'China: stir-fried broccoli and Chinese broccoli (gai lan) with garlic or oyster sauce.',
    'United States: steamed side dishes, broccoli cheese soup and salads.',
    'Around the world: roasted, steamed or added to curries and noodle dishes.',
  ],
  varieties:
    'All broccoli comes from wild cabbage. Today there is common green Calabrese broccoli, purple sprouting broccoli, and Romanesco with its spiky spiral florets. Broccolini is a hybrid of broccoli and Chinese broccoli (gai lan).',
  nutrients: [
    {
      name: 'Vitamin C',
      group: 'vitamin',
      level: 'excellent source',
      amount: { value: '89.2 mg', per: '100 g raw', source: FDC },
      role: 'Vitamin C helps the body make collagen (for skin and healing), supports the immune system and helps absorb iron from plant foods.',
      color: '#ffb02e',
    },
    {
      name: 'Vitamin K',
      group: 'vitamin',
      level: 'excellent source',
      amount: { value: '101.6 µg', per: '100 g raw', source: FDC },
      role: 'Vitamin K helps blood clot normally and plays a part in healthy bones.',
      color: '#3fae49',
    },
    {
      name: 'Folate',
      group: 'vitamin',
      level: 'good source',
      amount: { value: '63 µg', per: '100 g raw', source: FDC },
      role: 'Folate (vitamin B9) helps the body make DNA and new cells, including red blood cells.',
      color: '#7ed957',
    },
    {
      name: 'Fiber',
      group: 'fiber',
      level: 'contains',
      amount: { value: '2.6 g', per: '100 g raw', source: FDC },
      role: 'Fiber helps keep digestion regular and feeds helpful gut bacteria.',
      color: '#c58b4a',
    },
    {
      name: 'Potassium',
      group: 'mineral',
      level: 'contains',
      amount: { value: '316 mg', per: '100 g raw', source: FDC },
      role: 'Potassium helps muscles and nerves work and helps keep blood pressure in a healthy range.',
      color: '#9b6bff',
    },
    {
      name: 'Glucoraphanin',
      group: 'phytonutrient',
      level: 'contains',
      role: 'A natural plant compound. When broccoli is chopped or chewed, an enzyme turns it into sulforaphane, which scientists are actively studying.',
      color: '#b7e35a',
    },
  ],
  nutrientSummary:
    'Broccoli is a vitamin powerhouse: USDA data shows 100 g of raw broccoli has about 89.2 mg of vitamin C (about the whole Daily Value) and 101.6 µg of vitamin K. It also gives folate, fiber, potassium and a little protein (about 2.8 g per 100 g).',
  cooking: {
    methods: [
      { name: 'raw', note: 'Crunchy florets for dipping or salads.' },
      { name: 'steamed', note: 'A few minutes of steaming keeps it bright green and keeps more vitamin C than boiling.' },
      { name: 'roasted', note: 'Roasting gives crispy, nutty edges.' },
      { name: 'sautéed', note: 'Stir-fried quickly with garlic.' },
      { name: 'boiled', note: 'Quick, but some vitamin C leaks into the water.' },
    ],
    changes: [
      { aspect: 'nutrient retention', text: 'Vitamin C dissolves in water and is sensitive to heat, so steaming or quick cooking keeps more of it than long boiling.' },
      { aspect: 'nutrient availability', text: 'Raw or lightly cooked broccoli keeps the enzyme (myrosinase) that turns glucoraphanin into sulforaphane; long cooking deactivates it.' },
      { aspect: 'texture', text: 'Raw broccoli is crunchy; cooking makes it tender, and overcooking makes it mushy and olive-coloured.' },
      { aspect: 'flavour', text: 'Overcooked broccoli releases strong sulfur smells; quick cooking keeps it mild and sweet.' },
      { aspect: 'digestibility', text: 'Cooked broccoli is softer and can be easier on the stomach for some people than raw.' },
    ],
    rawColor: '#2f8f3a',
    cookedColor: '#3fae49',
    bestWays: ['Steamed for a few minutes until bright green', 'Roasted with olive oil for crispy edges', 'Raw florets with a yogurt dip'],
  },
  growing: {
    how: 'Broccoli grows from seed into a leafy plant. A big head of tight green flower buds forms in the centre and is cut before the buds open.',
    season: 'A cool-season crop: grown in spring or autumn because hot weather makes it flower too fast.',
    partOfPlant: 'The unopened flower buds and the stalk.',
    funGrowFact: 'After the main head is cut, many broccoli plants grow smaller side shoots you can harvest too!',
  },
  pairings: ['Garlic', 'Lemon', 'Cheese', 'Pasta', 'Sesame', 'Carrots'],
  funFacts: [
    'Broccoli, cabbage, kale, cauliflower, Brussels sprouts and kohlrabi are all the same species: Brassica oleracea.',
    'When you eat broccoli, you are eating a bunch of unopened flower buds.',
    'Romanesco, a relative from the same species, grows in natural fractal spirals.',
    'The name "broccoli" comes from Italian and refers to the flowering top of a cabbage.',
    'Thomas Jefferson grew broccoli in his garden at Monticello.',
  ],
  tooMuch:
    'Lots of broccoli at once can cause gas or bloating for some people, because of its fiber and natural sugars. It is also rich in vitamin K — people taking blood-thinning medicine (like warfarin) are often told to keep their vitamin K intake steady, so they should ask their doctor.',
  everyDay:
    'For most people, eating broccoli every day is a great habit as part of a varied diet. Everyone\'s needs differ — if you take blood-thinning medicine or broccoli upsets your stomach, talk to a doctor or registered dietitian.',
  faqs: [
    {
      q: 'Where does broccoli come from?',
      keys: ['#origin', 'where are you from', 'origin', 'native', 'come from', 'birthplace', 'which country'],
      a: "*adjusts glasses* I was bred from wild cabbage, which grows on Mediterranean coasts. Broccoli itself was most likely developed in Italy, possibly in Roman times — though historians aren't certain exactly when.",
    },
    {
      q: 'What vitamins and nutrients does broccoli have?',
      keys: ['#nutrients', 'vitamins', 'nutrients', 'nutrition', 'what is in you', 'healthy'],
      a: "Science fact incoming! USDA data shows 100 g of raw broccoli has about 89.2 mg of vitamin C — roughly a whole day's Daily Value — plus 101.6 µg of vitamin K. I also have folate, fiber, potassium and a little protein.",
    },
    {
      q: 'What happens if I eat broccoli every day?',
      keys: ['#everyday', 'every day', 'daily', 'each day', 'everyday'],
      a: "For most people, daily broccoli is an excellent habit within a varied diet. However, needs differ — if you take blood-thinning medicine or I upset your stomach, check with a doctor or registered dietitian.",
    },
    {
      q: 'Is it better to eat broccoli raw or cooked?',
      keys: ['#rawcooked', 'raw or cooked', 'raw', 'cooked', 'better raw', 'cooking changes'],
      a: "Both have advantages! Raw or lightly steamed broccoli keeps more vitamin C and the enzyme that makes sulforaphane, while cooked broccoli is softer and easier for some people to digest. Just avoid boiling me to mush!",
    },
    {
      q: 'How does broccoli help my body?',
      keys: ['#body', 'help my body', 'good for', 'benefits', 'why eat'],
      a: "Technically speaking: my vitamin C helps make collagen and supports your immune system, vitamin K helps blood clot normally, and folate helps your body make new cells. My fiber keeps digestion regular, too!",
    },
    {
      q: 'Does broccoli have fiber?',
      keys: ['#fiber', 'fiber', 'fibre', 'roughage'],
      a: "Indeed! About 2.6 g per 100 g, according to USDA data. Fiber helps digestion and feeds the trillions of helpful bacteria in your gut.",
    },
    {
      q: 'What is the best way to cook broccoli?',
      keys: ['#cook', 'best way to cook', 'how to cook', 'recipe', 'prepare', 'steam'],
      a: "My scientific recommendation: steam me for just a few minutes until I'm bright green. Roasting with olive oil gives crispy edges, too. Long boiling loses more vitamin C into the water.",
    },
    {
      q: 'What happens if I eat too much broccoli?',
      keys: ['#toomuch', 'too much', 'too many', 'overeat', 'side effects', 'gas'],
      a: "A big pile of broccoli can cause gas or bloating for some people — that's my fiber and natural sugars at work. And people on blood-thinning medicine should keep their vitamin K intake steady and ask their doctor.",
    },
    {
      q: 'Tell me a fun fact about broccoli!',
      keys: ['#funfact', 'fun fact', 'cool fact', 'something interesting', 'trivia'],
      a: "Fascinating question! Broccoli, cabbage, kale, cauliflower, Brussels sprouts and kohlrabi are all the SAME species — Brassica oleracea. Farmers bred them all from wild cabbage!",
    },
    {
      q: 'What foods go well with broccoli?',
      keys: ['#pairing', 'pair', 'goes well with', 'best friends', 'combine', 'eat with'],
      a: "My ideal lab partners: garlic, lemon, cheese, pasta and sesame. Carrots make a colourful team with me in stir-fries!",
    },
    {
      q: 'Is broccoli a fruit or a vegetable?',
      keys: ['#fruitveg', 'fruit or vegetable', 'are you a fruit', 'are you a vegetable', 'fruit', 'flower'],
      a: "I'm a vegetable — but here's the nerdy twist: you're eating my unopened flower buds! Leave me on the plant and those buds bloom into little yellow flowers.",
    },
    {
      q: 'How does broccoli grow?',
      keys: ['#grow', 'how do you grow', 'grow', 'plant', 'garden', 'seeds'],
      a: "I grow from a seed into a big leafy plant, and my head of flower buds forms in the middle. I like cool weather — heat makes me bolt into flowers too soon. After my main head is cut, I often grow bonus side shoots!",
    },
    {
      q: 'What is the history of broccoli?',
      keys: ['#history', 'history', 'how old', 'ancient', 'romans', 'italy'],
      a: "Italian farmers developed me from wild cabbage, possibly in Roman times. I later spread to France and England — once nicknamed 'Italian asparagus' — and Thomas Jefferson even grew me at Monticello!",
    },
    {
      q: 'What is the most surprising fact about broccoli?',
      keys: ['#surprising', 'surprising', 'weird', 'crazy fact', 'did you know', 'romanesco', 'fractal'],
      a: "*adjusts glasses* My cousin Romanesco grows in natural fractal spirals — each bump is made of smaller bumps in the same spiral pattern! It's mathematics you can eat.",
    },
    {
      q: 'What colours and varieties of broccoli are there?',
      keys: ['#varieties', 'colours', 'colors', 'varieties', 'types', 'kinds'],
      a: "There's classic green Calabrese, purple sprouting broccoli and spiral Romanesco. Broccolini is a hybrid of broccoli and Chinese broccoli (gai lan) — a very clever cross!",
    },
    {
      q: 'How should I store broccoli?',
      keys: ['#storage', 'store', 'keep fresh', 'fridge', 'refrigerator', 'yellow'],
      a: "Keep me unwashed in the fridge in a loosely closed bag and eat me within a few days. If my buds turn yellow, they're starting to flower — still safe, just more bitter.",
    },
    {
      q: 'Does broccoli have protein?',
      keys: ['#protein', 'protein', 'muscle'],
      a: "A little! USDA data shows about 2.8 g of protein per 100 g of raw broccoli. That's a nice bonus for a vegetable, but beans, lentils, eggs and dairy have much more.",
    },
    {
      q: 'Why does broccoli taste bitter to some people?',
      keys: ['#taste', 'bitter', 'taste', 'why yucky', 'dont like'],
      a: "Excellent question! Broccoli has natural bitter-tasting compounds, and some people have genes that make them taste bitterness more strongly. Roasting or adding cheese or lemon can make me taste milder.",
    },
    {
      q: 'Is broccoli safe if I take blood thinners?',
      keys: ['#safety', 'blood thinner', 'warfarin', 'medicine', 'medication'],
      a: "I'm rich in vitamin K, which helps blood clot. People taking blood thinners like warfarin are usually told to keep their vitamin K intake steady rather than avoid it — but they must follow their own doctor's advice.",
    },
  ],
  suggested: [
    'Where do you come from?',
    'What vitamins do you have?',
    'Raw or steamed — which is better?',
    'Are you really a flower?',
    'Tell me a fun fact!',
    'What is Romanesco?',
  ],
  sources: [
    'USDA FoodData Central, SR Legacy FDC #170379 — Broccoli, raw (fdc.nal.usda.gov)',
    'NIH Office of Dietary Supplements — Vitamin C, Vitamin K, Folate, Potassium fact sheets (ods.od.nih.gov)',
    'Encyclopaedia Britannica — Broccoli; Brassica oleracea',
    'Thomas Jefferson Foundation (Monticello) — broccoli in Jefferson\'s garden',
    'Linus Pauling Institute Micronutrient Information Center — Isothiocyanates (glucoraphanin and sulforaphane)',
    'FAOSTAT — cauliflowers and broccoli production',
  ],
}
