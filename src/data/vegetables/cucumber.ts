import type { VeggieProfile } from '../types'

// Nutrient quantities: USDA FoodData Central, SR Legacy, FDC #168409
// "Cucumber, with peel, raw" (values per 100 g, verified via the FDC API).
// Levels are approximate per 100 g against US FDA Daily Values (excellent >= 20% DV, good 10–19%).
const FDC = "USDA FoodData Central, SR Legacy FDC #168409 'Cucumber, with peel, raw'"

export const profile: VeggieProfile = {
  id: 'cucumber',
  name: 'Cucumber',
  charName: 'Cuke the Cucumber',
  emoji: '🥒',
  scientificName: 'Cucumis sativus',
  family: 'Gourd family (Cucurbitaceae)',
  botanical: {
    isFruit: true,
    partEaten: 'the fruit (a pepo, a kind of berry with a firm rind)',
    explanation:
      'Botanically a cucumber is a fruit — it grows from the flower and holds the seeds. It is a "pepo", the same kind of fruit as pumpkins and melons. In the kitchen it is treated as a vegetable.',
  },
  colors: { main: '#3f9b4f', accent: '#b6e388', bg: '#e4f7e4', ink: '#123d1d' },
  personality: {
    title: 'The Coolest in the Crisper',
    traits: ['cool', 'calm', 'laid-back'],
    intro: "I'm Cuke the Cucumber — crisp, chill and about 95% water. No stress, just fresh.",
    greeting: "Hey. I'm Cuke the Cucumber! 🥒 Curious about me? Ask me anything — no rush.",
    voice: 'cool, calm, relaxed, short smooth sentences, chill slang (no stress, easy, fresh), never loud',
    catchphrases: ['Stay cool.', 'Chill question.', 'No stress — here it is.', 'Fresh.', 'Cool as a cucumber — literally.'],
    signatureAction: 'dance',
    expression: 'wink',
  },
  origin: {
    region: 'South Asia (India, near the Himalayan foothills)',
    lat: 28,
    lon: 80,
    certainty: 'likely',
    note:
      'Cucumbers were most likely first domesticated in India, where their wild relatives grow in the Himalayan foothills. They have been grown there for at least about 3,000 years, though the exact start is not known.',
    spread: [
      { label: 'India', lat: 28, lon: 80, era: 'at least about 3,000 years ago' },
      { label: 'West Asia (Mesopotamia)', lat: 33, lon: 44, era: 'ancient times' },
      { label: 'Mediterranean (Greece and Rome)', lat: 41.9, lon: 12.5, era: 'ancient times (debated)' },
      { label: 'China', lat: 34, lon: 108, era: 'about 2,000 years ago' },
      { label: 'Western Europe', lat: 48, lon: 2, era: 'Middle Ages' },
      { label: 'The Americas', lat: 19, lon: -72, era: 'late 1400s–1500s' },
    ],
  },
  history: [
    {
      era: 'At least about 3,000 years ago',
      title: 'Born in India',
      text: 'People in India were growing cucumbers thousands of years ago, from wild, bitter relatives in the Himalayan foothills.',
      scene: 'wild',
      certainty: 'likely',
    },
    {
      era: 'Ancient times',
      title: 'Travelling west',
      text: 'Cucumbers spread to West Asia and the Mediterranean. Old Greek and Roman texts mention "cucumbers", but some scientists think those may have been snake melons, a close cousin.',
      scene: 'ancient-garden',
      certainty: 'debated',
    },
    {
      era: 'About 2,000 years ago',
      title: "An emperor's snack",
      text: 'The Roman writer Pliny the Elder said Emperor Tiberius wanted "cucumbers" every day, grown in movable beds to catch the sun — though they may really have been snake melons.',
      scene: 'market',
      certainty: 'debated',
    },
    {
      era: 'Late 1400s–1500s',
      title: 'Across the ocean',
      text: 'Spanish explorers carried cucumbers to the Americas, where they spread quickly.',
      scene: 'voyage',
      certainty: 'likely',
    },
    {
      era: 'Today',
      title: 'Salads and pickles worldwide',
      text: 'Cucumbers are grown all over the world, in fields and greenhouses. China grows the most.',
      scene: 'modern',
      certainty: 'established',
    },
  ],
  cultures: [
    'India: cool raita with yogurt, and kachumber salad.',
    'Greece: tzatziki — yogurt, cucumber and garlic.',
    'Eastern Europe and the USA: dill pickles in brine or vinegar.',
    'Japan and Korea: thin cucumber rolls in sushi, and quick pickles like oi-sobagi (Korean stuffed cucumber kimchi).',
  ],
  varieties:
    'Farmers have bred long, smooth "English" (often seedless) cucumbers, small bumpy pickling cucumbers (gherkins), thin-skinned Persian cucumbers, and round yellow "lemon" cucumbers. Wild cucumbers were much more bitter.',
  nutrients: [
    {
      name: 'Water',
      group: 'macronutrient',
      level: 'excellent source',
      amount: { value: '95.23 g', per: '100 g raw', source: FDC },
      role: 'Water keeps every cell working and helps control body temperature. Watery foods like cucumbers provide part of the water you take in each day.',
      color: '#7fd3ff',
    },
    {
      name: 'Vitamin K',
      group: 'vitamin',
      level: 'good source',
      amount: { value: '16.4 µg', per: '100 g raw (with peel)', source: FDC },
      role: 'Vitamin K helps blood clot normally and plays a part in healthy bones.',
      color: '#3fae49',
    },
    {
      name: 'Potassium',
      group: 'mineral',
      level: 'contains',
      amount: { value: '147 mg', per: '100 g raw', source: FDC },
      role: 'Potassium helps muscles and nerves work and helps keep blood pressure in a healthy range.',
      color: '#9b6bff',
    },
    {
      name: 'Vitamin C',
      group: 'vitamin',
      level: 'contains',
      amount: { value: '2.8 mg', per: '100 g raw', source: FDC },
      role: 'Vitamin C helps the body make collagen, supports the immune system and helps absorb iron from plant foods.',
      color: '#ffb02e',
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
    'Cucumbers are about 95% water and very low in calories (about 15 kcal per 100 g). They give you some vitamin K (more when you eat the peel), a little potassium and vitamin C, and a small amount of fiber.',
  cooking: {
    methods: [
      { name: 'raw', note: 'Sliced into salads, sandwiches and dips, or pickled in brine or vinegar.' },
      { name: 'sautéed', note: 'Quickly stir-fried, as in some Chinese dishes — stays a little crunchy.' },
    ],
    changes: [
      { aspect: 'texture', text: 'Raw cucumbers are crisp; cooking makes them soft quickly because they are so watery.' },
      { aspect: 'nutrient retention', text: 'Cucumbers are almost always eaten raw, so they keep their small amount of vitamin C. Peeling removes some vitamin K.' },
      { aspect: 'flavour', text: 'Pickling turns cucumbers tangy and salty, so pickles can be high in salt.' },
    ],
    rawColor: '#3f9b4f',
    cookedColor: '#7aa84c',
    bestWays: ['Raw with the peel on (washed well)', 'In yogurt dips like raita or tzatziki', 'Quick-pickled with vinegar and dill'],
  },
  growing: {
    how: 'Cucumbers grow on climbing or sprawling vines that grab onto supports with curly tendrils. Yellow flowers turn into fruits, which grow quickly in warm weather.',
    season: 'A warm-season crop: planted after the last frost and picked in summer, often while still young and firm.',
    partOfPlant: 'The fruit, which develops from the flower and holds the seeds.',
    funGrowFact: 'Many cucumbers need bees to carry pollen between flowers — but some greenhouse varieties can make fruit without any pollination, which is why they are nearly seedless.',
  },
  pairings: ['Yogurt', 'Dill', 'Mint', 'Tomato', 'Lemon', 'Feta cheese'],
  funFacts: [
    'Cucumbers are about 95% water (USDA: 95.23 g per 100 g).',
    'Pickles are cucumbers soaked in brine or vinegar.',
    'Botanically, cucumbers are fruits — related to pumpkins and melons.',
    "Sea cucumbers aren't plants at all — they are sea animals related to starfish.",
    'Cucumber vines climb with curly tendrils that coil like springs.',
  ],
  tooMuch:
    'Cucumbers are gentle and watery, so for most people the main effect of eating lots of them is feeling full — some people may get a bit of gas or bloating. Pickles are a different story: they can be very salty. And if a cucumber tastes extremely bitter, spit it out and don\'t eat it.',
  everyDay:
    'For most people, eating cucumbers every day is an easy, refreshing habit as part of a varied diet. Since they are light on nutrients, enjoy them alongside more colourful vegetables too.',
  faqs: [
    {
      q: 'Where do cucumbers come from?',
      keys: ['#origin', 'where are you from', 'origin', 'native', 'come from', 'birthplace', 'which country', 'india'],
      a: "I come from India, near the Himalayan foothills, where my wild relatives still grow. People have been growing me there for at least about 3,000 years. Pretty chill history.",
    },
    {
      q: 'What vitamins and nutrients do cucumbers have?',
      keys: ['#nutrients', 'vitamins', 'nutrients', 'nutrition', 'what is in you', 'healthy'],
      a: "I'm mostly water — about 95%, says USDA data. I also bring some vitamin K (more in my peel), a little potassium and vitamin C, and a bit of fiber. Light and fresh.",
    },
    {
      q: 'What happens if I eat cucumbers every day?',
      keys: ['#everyday', 'every day', 'daily', 'each day', 'everyday'],
      a: "For most people, a daily cucumber is an easy, refreshing habit as part of a varied diet. I'm light on nutrients, though, so hang me out with colourful veggies too. Stay cool.",
    },
    {
      q: 'Is it better to eat cucumbers raw or cooked?',
      keys: ['#rawcooked', 'raw or cooked', 'raw', 'cooked', 'better raw', 'cooking changes'],
      a: "I'm almost always eaten raw — crisp is my thing. You can stir-fry me quickly, but I go soft fast because I'm so watery. Raw with the peel on keeps the most vitamin K.",
    },
    {
      q: 'How do cucumbers help my body?',
      keys: ['#body', 'help my body', 'good for', 'benefits', 'why eat'],
      a: "My water adds to the water you take in each day, which keeps your cells working and helps control body temperature. My vitamin K helps your blood clot normally. Easy.",
    },
    {
      q: 'Do cucumbers have fiber?',
      keys: ['#fiber', 'fiber', 'fibre', 'roughage'],
      a: "Just a little — about 0.5 g per 100 g, according to USDA data. I'm more about the crunch and the water. For lots of fiber, team me up with peas or broccoli.",
    },
    {
      q: 'What is the best way to eat cucumbers?',
      keys: ['#cook', 'best way to cook', 'how to cook', 'recipe', 'prepare', 'best way to eat'],
      a: "Slice me into a salad, mix me into yogurt for raita or tzatziki, or quick-pickle me with vinegar and dill. Wash me well and keep the peel on. No stress.",
    },
    {
      q: 'What happens if I eat too many cucumbers?',
      keys: ['#toomuch', 'too much', 'too many', 'overeat', 'side effects'],
      a: "Mostly you'll just feel full — some people get a little gas or bloating. Pickles can be really salty, so go easy on those. And if a cucumber tastes super bitter, spit it out.",
    },
    {
      q: 'Tell me a fun fact about cucumbers!',
      keys: ['#funfact', 'fun fact', 'cool fact', 'something interesting', 'trivia'],
      a: "Every pickle used to be a cucumber. Soak me in brine or vinegar and — boom — pickle. Same me, new vibe.",
    },
    {
      q: 'What foods go well with cucumbers?',
      keys: ['#pairing', 'pair', 'goes well with', 'best friends', 'combine', 'eat with'],
      a: "Yogurt, dill, mint, tomato, lemon and feta. Put us together and it's the freshest salad in town.",
    },
    {
      q: 'Is a cucumber a fruit or a vegetable?',
      keys: ['#fruitveg', 'fruit or vegetable', 'are you a fruit', 'are you a vegetable', 'fruit', 'berry'],
      a: "Botanically, I'm a fruit — I grow from a flower and hold seeds. I'm a type called a pepo, like pumpkins and melons. In the kitchen, though, everyone treats me like a vegetable. I'm cool with both.",
    },
    {
      q: 'How do cucumbers grow?',
      keys: ['#grow', 'how do you grow', 'grow', 'plant', 'garden', 'seeds', 'vine'],
      a: "I grow on a vine that climbs with curly tendrils. Bees carry pollen between my yellow flowers, and then I grow fast in warm summer weather.",
    },
    {
      q: 'What is the history of cucumbers?',
      keys: ['#history', 'history', 'how old', 'ancient', 'rome', 'romans'],
      a: "I started in India thousands of years ago, then travelled to West Asia and on to Europe. The Roman writer Pliny said Emperor Tiberius wanted 'cucumbers' every day — though historians debate whether those were really snake melons. Later, explorers took me to the Americas.",
    },
    {
      q: 'What is the most surprising fact about cucumbers?',
      keys: ['#surprising', 'surprising', 'weird', 'crazy fact', 'did you know', 'sea cucumber'],
      a: "Some greenhouse cucumbers grow fruit without any pollination — that's why they're nearly seedless. Also, sea cucumbers aren't my family at all. They're sea animals. Wild, right?",
    },
    {
      q: 'What kinds of cucumbers are there?',
      keys: ['#varieties', 'colours', 'colors', 'varieties', 'types', 'kinds', 'gherkin'],
      a: "There are long smooth English cucumbers, little bumpy pickling ones (gherkins), thin-skinned Persian cucumbers, and even round yellow lemon cucumbers. Same cool family.",
    },
    {
      q: 'How should I store cucumbers?',
      keys: ['#storage', 'store', 'keep fresh', 'fridge', 'refrigerator'],
      a: "Keep me in the fridge, in the warmer part like the crisper drawer — getting too cold can make me soft and watery. Eat me within about a week. Chill, but not too chill.",
    },
    {
      q: 'Why are cucumbers so watery?',
      keys: ['#water', 'water', 'hydrating', 'hydration', 'juicy'],
      a: "I'm about 95% water — USDA data says 95.23 g in every 100 g! That's why I'm so crisp and refreshing. Watery foods add to the water you take in each day.",
    },
    {
      q: 'Why do some cucumbers taste bitter?',
      keys: ['#safety', 'bitter', 'bitterness', 'safe', 'poisonous'],
      a: "Bitterness comes from natural compounds called cucurbitacins, often near the stem end and skin. A little bitterness is normal, but if a cucumber tastes extremely bitter, spit it out and don't eat it.",
    },
  ],
  suggested: [
    'Are you a fruit or a vegetable?',
    'How much water is in you?',
    'Where do you come from?',
    'Are pickles really cucumbers?',
    'Tell me a fun fact!',
    'How should I store you?',
  ],
  sources: [
    'USDA FoodData Central, SR Legacy FDC #168409 — Cucumber, with peel, raw (fdc.nal.usda.gov)',
    'NIH Office of Dietary Supplements — Vitamin K, Potassium, Vitamin C fact sheets (ods.od.nih.gov)',
    'Encyclopaedia Britannica — Cucumber',
    'Paris, Daunay & Janick (2012), "Occidental diffusion of cucumber (Cucumis sativus) 500–1300 CE", Annals of Botany',
    'Pliny the Elder, Natural History, Book 19',
    'FAOSTAT — world cucumber production',
  ],
}
