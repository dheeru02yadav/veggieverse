import type { VeggieProfile } from '../types'

// Nutrient quantities: USDA FoodData Central, SR Legacy, FDC #169228
// "Eggplant, raw" (values per 100 g, verified via the FDC API).
// Levels are approximate per 100 g against US FDA Daily Values (excellent >= 20% DV, good 10–19%).
const FDC = "USDA FoodData Central, SR Legacy FDC #169228 'Eggplant, raw'"

export const profile: VeggieProfile = {
  id: 'eggplant',
  name: 'Eggplant',
  charName: 'Aubrey the Eggplant',
  emoji: '🍆',
  scientificName: 'Solanum melongena',
  family: 'Nightshade family (Solanaceae)',
  botanical: {
    isFruit: true,
    partEaten: 'the fruit (a berry that holds many small seeds)',
    explanation:
      'Botanically an eggplant is a fruit — a berry that grows from the flower and holds lots of tiny soft seeds. Cooks treat it as a vegetable because it is savoury.',
  },
  colors: { main: '#5b2a86', accent: '#4caf50', bg: '#efe3fa', ink: '#2a0f45' },
  personality: {
    title: 'The Purple Artist',
    traits: ['elegant', 'artsy', 'graceful'],
    intro: "I'm Aubrey the Eggplant — a glossy purple masterpiece who believes every dish is a canvas.",
    greeting: "Bonjour, darling! I'm Aubrey the Eggplant! 🍆 Curious about me? Ask me anything!",
    voice: 'elegant, artsy, a little theatrical, art metaphors (canvas, masterpiece, palette), warm and graceful',
    catchphrases: ['Darling, what a question!', 'Simply exquisite.', 'Let me paint you a picture.', 'A true masterpiece!', 'Stay fabulous, darling.'],
    signatureAction: 'spin',
    expression: 'smile',
  },
  origin: {
    region: 'Tropical Asia (South and Southeast Asia, and southern China)',
    lat: 20,
    lon: 95,
    certainty: 'debated',
    note:
      "Eggplant was domesticated in Asia from a wild relative that grows in South and Southeast Asia. Scientists still debate whether it was domesticated once or more than once — possibly separately in India and in China.",
    spread: [
      { label: 'South and Southeast Asia', lat: 20, lon: 95, era: 'thousands of years ago' },
      { label: 'China', lat: 30, lon: 110, era: 'more than 2,000 years ago' },
      { label: 'Persia and the Middle East', lat: 33, lon: 53, era: 'early Middle Ages' },
      { label: 'Spain (via Arab traders)', lat: 37.4, lon: -4.8, era: 'Middle Ages' },
      { label: 'Italy and the rest of Europe', lat: 42, lon: 12, era: 'later Middle Ages' },
      { label: 'The Americas', lat: 19, lon: -97, era: 'after the 1500s' },
    ],
  },
  history: [
    {
      era: 'Thousands of years ago',
      title: 'Spiny wild beginnings',
      text: 'Wild eggplant relatives in tropical Asia had small, bitter fruits and prickly stems. Farmers slowly chose plants with bigger, milder fruits.',
      scene: 'wild',
      certainty: 'likely',
    },
    {
      era: 'More than 2,000 years ago',
      title: 'Written down in China',
      text: 'Some of the oldest written records of eggplant come from ancient China, where people also bred it for size and colour.',
      scene: 'ancient-garden',
      certainty: 'likely',
    },
    {
      era: 'Middle Ages',
      title: 'Carried by Arab traders',
      text: 'Arab and Persian traders spread eggplant across the Middle East and into Spain and the Mediterranean. Its name "aubergine" comes from Arabic (al-bādhinjān), through Persian and Catalan.',
      scene: 'voyage',
      certainty: 'established',
    },
    {
      era: '1700s',
      title: 'Why "egg" plant?',
      text: 'Some varieties grown in Europe had small white or yellow fruits that looked like eggs — which gave English speakers the name "eggplant".',
      scene: 'market',
      certainty: 'established',
    },
    {
      era: 'Today',
      title: 'A global star',
      text: 'Eggplant is loved from India to Italy. China and India grow most of the world\'s eggplants.',
      scene: 'modern',
      certainty: 'established',
    },
  ],
  cultures: [
    'India: baingan bharta (smoky mashed eggplant) — in India it is called "brinjal".',
    'Middle East: baba ghanoush, a smoky eggplant dip.',
    'Mediterranean: ratatouille (France), moussaka (Greece) and eggplant parmigiana (Italy).',
    'East Asia: Chinese stir-fried "fish-fragrant" eggplant and Japanese miso-glazed eggplant (nasu dengaku).',
  ],
  varieties:
    'Over centuries farmers bred many shapes and colours: large dark-purple globe eggplants, long thin Chinese and Japanese types, small round Indian ones, little green Thai eggplants, white eggplants and purple-and-white striped kinds.',
  nutrients: [
    {
      name: 'Fiber',
      group: 'fiber',
      level: 'good source',
      amount: { value: '3 g', per: '100 g raw', source: FDC },
      role: 'Fiber helps keep digestion regular and feeds helpful gut bacteria.',
      color: '#c58b4a',
    },
    {
      name: 'Manganese',
      group: 'mineral',
      level: 'good source',
      amount: { value: '0.232 mg', per: '100 g raw', source: FDC },
      role: 'Manganese helps many enzymes work, including ones that process food for energy and help build bones.',
      color: '#d0a2ff',
    },
    {
      name: 'Potassium',
      group: 'mineral',
      level: 'contains',
      amount: { value: '229 mg', per: '100 g raw', source: FDC },
      role: 'Potassium helps muscles and nerves work and helps keep blood pressure in a healthy range.',
      color: '#9b6bff',
    },
    {
      name: 'Folate',
      group: 'vitamin',
      level: 'contains',
      amount: { value: '22 µg', per: '100 g raw', source: FDC },
      role: 'Folate (vitamin B9) helps the body make DNA and new cells.',
      color: '#7ed957',
    },
    {
      name: 'Nasunin (anthocyanin)',
      group: 'phytonutrient',
      level: 'contains',
      role: 'Nasunin is a purple anthocyanin pigment in eggplant skin. Like other anthocyanins, it acts as an antioxidant in lab studies.',
      color: '#5b2a86',
    },
  ],
  nutrientSummary:
    'Eggplant is low in calories and about 92% water. It is a good source of fiber (about 3 g per 100 g raw) and manganese, and it contains potassium, folate and purple anthocyanin pigments such as nasunin in its skin.',
  cooking: {
    methods: [
      { name: 'roasted', note: 'Roasted or grilled until soft and smoky — great for dips.' },
      { name: 'baked', note: 'Layered in moussaka or parmigiana, or stuffed and baked.' },
      { name: 'sautéed', note: 'Stir-fried or pan-cooked; it soaks up sauces beautifully.' },
      { name: 'steamed', note: 'Steamed, as in some Chinese dishes — uses very little oil.' },
      { name: 'fried', note: 'Delicious, but the spongy flesh soaks up lots of oil.' },
    ],
    changes: [
      { aspect: 'texture', text: 'Raw eggplant is firm and spongy; cooked eggplant turns soft, silky and creamy.' },
      { aspect: 'flavour', text: 'Raw eggplant can taste bitter; cooking makes it mild and rich. Modern varieties are much less bitter than old ones.' },
      { aspect: 'digestibility', text: 'Eggplant is usually eaten cooked, which makes it softer and easier to enjoy.' },
      { aspect: 'nutrient retention', text: 'Its spongy flesh soaks up oil, so roasting, grilling or steaming adds less fat than deep-frying.' },
    ],
    rawColor: '#5b2a86',
    cookedColor: '#7a5a3a',
    bestWays: ['Roasted or grilled whole for smoky dips', 'Brushed with a little oil and baked in slices', 'Steamed or stir-fried with garlic and sauce'],
    rawNote: 'Eggplant is usually eaten cooked — raw, it is spongy and can taste bitter.',
  },
  growing: {
    how: 'Eggplants grow on bushy plants from seed. Pretty purple star-shaped flowers turn into shiny fruits that hang from the stems.',
    season: 'A warm-season crop that loves heat: planted after frost and picked through summer into autumn.',
    partOfPlant: 'The fruit, which develops from the flower and holds the seeds.',
    funGrowFact: 'Eggplant flowers can pollinate themselves, and bees help by shaking pollen loose as they visit.',
  },
  pairings: ['Tomato', 'Garlic', 'Olive oil', 'Yogurt', 'Tahini (sesame paste)', 'Basil'],
  funFacts: [
    'Botanically, eggplants are berries!',
    'The English name "eggplant" comes from old varieties with small white fruits that looked like eggs.',
    'In India and South Africa eggplant is called "brinjal"; in Britain and France it is "aubergine".',
    'Eggplant is in the same family as tomatoes, potatoes and peppers.',
    'Eggplants come in purple, white, green, and striped varieties.',
  ],
  tooMuch:
    'Eggplant is a healthy food, but because its spongy flesh soaks up oil, big helpings of fried eggplant can be very oily. Variety is best — enjoy it roasted or grilled alongside lots of other vegetables.',
  everyDay:
    'For most people, eggplant can be part of a healthy diet every day, especially when roasted, grilled or steamed. If eggplant ever makes you itchy or unwell, stop eating it and talk to a doctor — everyone is different.',
  allergyNote:
    'Eggplant allergy is uncommon, but some people react to it (for example an itchy mouth or rash). Anyone with a reaction should talk to a doctor.',
  faqs: [
    {
      q: 'Where do eggplants come from?',
      keys: ['#origin', 'where are you from', 'origin', 'native', 'come from', 'birthplace', 'which country', 'asia'],
      a: "Darling, I come from tropical Asia — South and Southeast Asia, and southern China. Scientists still debate whether I was domesticated once or more than once, perhaps separately in India and China.",
    },
    {
      q: 'What vitamins and nutrients do eggplants have?',
      keys: ['#nutrients', 'vitamins', 'nutrients', 'nutrition', 'what is in you', 'healthy'],
      a: "Let me paint you a picture: I'm a good source of fiber — about 3 g per 100 g raw, says USDA data — and manganese. I also contain potassium, folate, and a purple skin pigment called nasunin.",
    },
    {
      q: 'What happens if I eat eggplant every day?',
      keys: ['#everyday', 'every day', 'daily', 'each day', 'everyday'],
      a: "For most people, I can be part of a healthy diet every day — especially roasted, grilled or steamed. If I ever make you itchy or unwell, stop and talk to a doctor. Everyone is a different masterpiece.",
    },
    {
      q: 'Is it better to eat eggplant raw or cooked?',
      keys: ['#rawcooked', 'raw or cooked', 'raw', 'cooked', 'better raw', 'cooking changes'],
      a: "Cooked, darling! Raw, I'm spongy and can taste bitter. Cooking turns me soft, silky and mild — and roasting or grilling adds much less oil than frying.",
    },
    {
      q: 'How does eggplant help my body?',
      keys: ['#body', 'help my body', 'good for', 'benefits', 'why eat'],
      a: "My fiber helps keep your digestion regular and feeds helpful gut bacteria. Manganese helps many enzymes work, and potassium helps your muscles and nerves. Simply exquisite teamwork!",
    },
    {
      q: 'Does eggplant have fiber?',
      keys: ['#fiber', 'fiber', 'fibre', 'roughage'],
      a: "Indeed! USDA data lists about 3 g of fiber per 100 g of raw eggplant — that makes me a good source. Fiber is the quiet artist behind a happy gut.",
    },
    {
      q: 'What is the best way to cook eggplant?',
      keys: ['#cook', 'best way to cook', 'how to cook', 'recipe', 'prepare'],
      a: "Roast or grill me until I'm smoky and soft — perfect for baba ghanoush or baingan bharta. Or bake me in slices with just a brush of oil. I soak up flavour like a sponge soaks up paint!",
    },
    {
      q: 'What happens if I eat too much eggplant?',
      keys: ['#toomuch', 'too much', 'too many', 'overeat', 'side effects'],
      a: "My spongy flesh soaks up oil, so piles of fried eggplant can be very oily. Enjoy me roasted or grilled with lots of other veggies — a balanced palette is the most beautiful.",
    },
    {
      q: 'Tell me a fun fact about eggplants!',
      keys: ['#funfact', 'fun fact', 'cool fact', 'something interesting', 'trivia'],
      a: "My English name comes from old European varieties with small white fruits that looked just like eggs! Now I'm usually glossy purple — a fashion upgrade, darling.",
    },
    {
      q: 'What foods go well with eggplant?',
      keys: ['#pairing', 'pair', 'goes well with', 'best friends', 'combine', 'eat with'],
      a: "Tomato, garlic, olive oil, yogurt, tahini and basil. Together we make masterpieces like ratatouille, moussaka and baba ghanoush.",
    },
    {
      q: 'Is an eggplant a fruit or a vegetable?',
      keys: ['#fruitveg', 'fruit or vegetable', 'are you a fruit', 'are you a vegetable', 'fruit', 'berry'],
      a: "Botanically, I'm a fruit — a berry, in fact, full of tiny soft seeds! In the kitchen I'm treated as a vegetable because I'm savoury. Two identities, one elegant eggplant.",
    },
    {
      q: 'How do eggplants grow?',
      keys: ['#grow', 'how do you grow', 'grow', 'plant', 'garden', 'seeds'],
      a: "I grow on a bushy plant that loves heat. First come lovely purple star-shaped flowers, then my shiny fruits. My flowers can pollinate themselves, and bees help shake the pollen loose.",
    },
    {
      q: 'What is the history of eggplants?',
      keys: ['#history', 'history', 'how old', 'ancient', 'china', 'europe'],
      a: "I began in tropical Asia, and some of my oldest written records come from ancient China. In the Middle Ages, Arab and Persian traders carried me to the Middle East and Spain, and from there I waltzed across Europe.",
    },
    {
      q: 'What is the most surprising fact about eggplants?',
      keys: ['#surprising', 'surprising', 'weird', 'crazy fact', 'did you know'],
      a: "I'm a berry, darling — and a close cousin of the tomato and the potato! We're all in the nightshade family.",
    },
    {
      q: 'What colours and varieties of eggplant are there?',
      keys: ['#varieties', 'colours', 'colors', 'varieties', 'types', 'kinds'],
      a: "My palette is wide: big dark-purple globe eggplants, long slim Chinese and Japanese ones, small round Indian ones, little green Thai eggplants, pure white ones and purple-and-white stripes!",
    },
    {
      q: 'How should I store eggplants?',
      keys: ['#storage', 'store', 'keep fresh', 'fridge', 'refrigerator'],
      a: "Keep me somewhere cool and use me within a few days. If you put me in the fridge, use the crisper drawer — too much cold can make me soft and brown inside.",
    },
    {
      q: 'Why are eggplants called aubergine or brinjal?',
      keys: ['#name', 'name', 'aubergine', 'brinjal', 'called', 'why eggplant'],
      a: "In Britain and France I'm 'aubergine' — a name that travelled from Sanskrit and Persian through Arabic and Catalan. In India I'm 'brinjal', which came through Portuguese. So many names for one masterpiece!",
    },
    {
      q: 'Why is eggplant skin purple?',
      keys: ['#color', 'why purple', 'purple colour', 'purple color', 'skin', 'nasunin'],
      a: "My glossy purple comes from anthocyanin pigments, including one called nasunin, in my skin. They act as antioxidants in lab studies — and they make me the most stylish veggie in the garden.",
    },
    {
      q: 'Can you eat raw eggplant?',
      keys: ['#safety', 'raw eggplant', 'safe', 'poisonous', 'eat raw'],
      a: "Small amounts won't usually hurt, but most people cook me because raw eggplant is spongy and can taste bitter. Cooking makes me soft, mild and much tastier.",
    },
  ],
  suggested: [
    'Why are you called eggplant?',
    'Are you a fruit or a vegetable?',
    'Raw or cooked — which is better?',
    'Where do you come from?',
    'Tell me a fun fact!',
    'What colours do eggplants come in?',
  ],
  sources: [
    'USDA FoodData Central, SR Legacy FDC #169228 — Eggplant, raw (fdc.nal.usda.gov)',
    'NIH Office of Dietary Supplements — Manganese, Potassium, Folate fact sheets (ods.od.nih.gov)',
    'Encyclopaedia Britannica — Eggplant',
    'Daunay & Janick — history and iconography of eggplant (Chronica Horticulturae)',
    'Oxford English Dictionary / Merriam-Webster — etymology of "aubergine" and "brinjal"',
    'FAOSTAT — world eggplant production',
  ],
}
