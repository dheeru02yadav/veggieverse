import type { VeggieProfile } from '../types'

// Nutrient quantities: USDA FoodData Central, SR Legacy, FDC #170026
// "Potatoes, flesh and skin, raw" (values per 100 g, verified via the FDC API).
// Levels are approximate per 100 g against US FDA Daily Values (excellent >= 20% DV, good 10–19%).
// Note: potatoes are eaten cooked; cooking (especially boiling) lowers some vitamin C.
const FDC = "USDA FoodData Central, SR Legacy FDC #170026 'Potatoes, flesh and skin, raw'"

export const profile: VeggieProfile = {
  id: 'potato',
  name: 'Potato',
  charName: 'Spud the Potato',
  emoji: '🥔',
  scientificName: 'Solanum tuberosum',
  family: 'Nightshade family (Solanaceae)',
  botanical: {
    isFruit: false,
    partEaten: 'the tuber (a swollen underground stem)',
    explanation:
      'A potato is a vegetable — and not a root! It is a tuber, a swollen underground stem that stores starch. The "eyes" are buds that can sprout into new plants. Potato plants do make small green fruits, but those are poisonous and not eaten.',
  },
  colors: { main: '#c99a5b', accent: '#8a5a2b', bg: '#f8ecd8', ink: '#4a3018' },
  personality: {
    title: 'The Chill Couch Buddy',
    traits: ['relaxed', 'funny', 'easygoing'],
    intro: "Hey, I'm Spud the Potato. I'm pretty chill — I've been hanging out in the ground for thousands of years.",
    greeting: "Heyyy, I'm Spud the Potato! 🥔 No rush, no stress — ask me anything!",
    voice: 'relaxed, laid-back, funny, easygoing jokes and potato puns (spud, mash, chip off the old block)',
    catchphrases: ['No stress, no mess.', "Mash-ively good question!", 'Just chillin\'.', "That's a chip off the old block!", 'Keep it spud-tacular.'],
    signatureAction: 'wave',
    expression: 'smile',
  },
  origin: {
    region: 'The Andes of southern Peru and northwestern Bolivia (near Lake Titicaca)',
    lat: -15.8,
    lon: -69.4,
    certainty: 'likely',
    note:
      'Genetic studies point to the Andes of southern Peru and northwestern Bolivia, near Lake Titicaca, as the place where potatoes were first domesticated. This happened thousands of years ago — scientists often estimate around 7,000–10,000 years ago, but the exact timing is uncertain.',
    spread: [
      { label: 'Andes (Lake Titicaca region)', lat: -15.8, lon: -69.4, era: 'thousands of years ago' },
      { label: 'Spain', lat: 40, lon: -4, era: '1500s' },
      { label: 'Ireland and Britain', lat: 53, lon: -8, era: '1600s' },
      { label: 'Rest of Europe', lat: 52, lon: 13, era: '1600s–1700s' },
      { label: 'North America', lat: 40, lon: -75, era: '1700s' },
      { label: 'Asia (China and India now grow the most)', lat: 30, lon: 100, era: '1600s onward' },
    ],
  },
  history: [
    {
      era: 'Thousands of years ago',
      title: 'Born in the Andes',
      text: 'People living high in the Andes, near Lake Titicaca, began growing wild potatoes and slowly bred them into the potatoes we know.',
      scene: 'wild',
      certainty: 'likely',
    },
    {
      era: 'Centuries before the 1500s',
      title: 'Freeze-dried food',
      text: 'Andean peoples, including the Inca, made chuño — potatoes freeze-dried by cold mountain nights and sunny days — so they could be stored for years.',
      scene: 'ancient-garden',
      certainty: 'established',
    },
    {
      era: '1500s',
      title: 'Across the ocean',
      text: 'Spanish explorers brought potatoes from South America to Europe. At first, many Europeans were suspicious of this strange underground food.',
      scene: 'voyage',
      certainty: 'established',
    },
    {
      era: '1600s–1700s',
      title: 'A European staple',
      text: 'Potatoes grew well in cool, wet places and fed many people cheaply, so they became a main food in Ireland and much of Europe.',
      scene: 'farm',
      certainty: 'established',
    },
    {
      era: '1840s',
      title: 'The Great Famine',
      text: 'A plant disease called late blight destroyed potato crops in Ireland. About a million people died and many more left the country — one reason farmers today grow many different varieties.',
      scene: 'market',
      certainty: 'established',
    },
    {
      era: '1995 and today',
      title: 'Potatoes in space',
      text: 'In 1995, potato plants were grown aboard NASA\'s Space Shuttle Columbia — often described as the first food crop grown in space. Today potatoes are one of the world\'s most important food crops.',
      scene: 'modern',
      certainty: 'established',
    },
  ],
  cultures: [
    'Peru: home to thousands of native potato varieties and dishes like papa a la huancaína.',
    'India: aloo (potato) in curries, samosas and parathas.',
    'Ireland and Britain: mashed, boiled and baked potatoes, and fish and chips.',
    'Spain: tortilla española, a potato-and-egg omelette.',
  ],
  varieties:
    'The Andes still have thousands of native potato varieties in many colours and shapes. Around the world, farmers now grow floury potatoes (great for baking and mash), waxy potatoes (great for salads), and red, yellow, purple and even blue-fleshed kinds.',
  nutrients: [
    {
      name: 'Carbohydrate (starch)',
      group: 'macronutrient',
      level: 'contains',
      amount: { value: '17.5 g', per: '100 g raw', source: FDC },
      role: 'Carbohydrates, like the starch in potatoes, are the body\'s main source of energy, especially for the brain and muscles.',
      color: '#f2d18b',
    },
    {
      name: 'Vitamin C',
      group: 'vitamin',
      level: 'excellent source',
      amount: { value: '19.7 mg', per: '100 g raw', source: FDC },
      role: 'Vitamin C helps the body make collagen (for skin and healing), supports the immune system and helps absorb iron from plant foods. Some is lost when potatoes are cooked.',
      color: '#ffb02e',
    },
    {
      name: 'Vitamin B6',
      group: 'vitamin',
      level: 'good source',
      amount: { value: '0.298 mg', per: '100 g raw', source: FDC },
      role: 'Vitamin B6 helps the body use energy from food and helps the brain and nervous system work normally.',
      color: '#ff7ab6',
    },
    {
      name: 'Potassium',
      group: 'mineral',
      level: 'contains',
      amount: { value: '425 mg', per: '100 g raw', source: FDC },
      role: 'Potassium helps muscles and nerves work and helps keep blood pressure in a healthy range.',
      color: '#9b6bff',
    },
    {
      name: 'Fiber',
      group: 'fiber',
      level: 'contains',
      amount: { value: '2.1 g', per: '100 g raw', source: FDC },
      role: 'Fiber helps keep digestion regular and feeds helpful gut bacteria. Much of a potato\'s fiber is in and just under the skin.',
      color: '#c58b4a',
    },
  ],
  nutrientSummary:
    'Potatoes are a starchy vegetable that gives the body energy. USDA data for raw potato with skin shows about 17.5 g of carbohydrate, 19.7 mg of vitamin C and 425 mg of potassium per 100 g, plus vitamin B6 and fiber. Cooking lowers some of the vitamin C.',
  cooking: {
    methods: [
      { name: 'baked', note: 'Baked in the skin keeps the fiber in the skin and many nutrients inside.' },
      { name: 'boiled', note: 'Great for mash and salads; some vitamin C and potassium move into the water.' },
      { name: 'steamed', note: 'Keeps more nutrients than boiling in lots of water.' },
      { name: 'roasted', note: 'Crispy outside, fluffy inside; aim for golden, not burnt.' },
      { name: 'fried', note: 'Tasty, but frying adds a lot of fat — best as an occasional treat.' },
    ],
    changes: [
      { aspect: 'safety', text: 'Potatoes are meant to be eaten cooked. Never eat green parts or sprouts, because they contain solanine, a natural toxin.' },
      { aspect: 'digestibility', text: 'Cooking softens the starch so the body can digest it easily. Raw potato starch is hard to digest.' },
      { aspect: 'nutrient retention', text: 'Vitamin C and potassium can leak into cooking water, so steaming, baking or cooking with the skin on keeps more of them.' },
      { aspect: 'nutrient availability', text: 'When cooked potatoes are cooled, some of their starch turns into "resistant starch", which behaves a bit like fiber.' },
      { aspect: 'flavour', text: 'Roasting browns the outside for nutty flavour — golden brown is best, not dark or burnt.' },
    ],
    rawColor: '#efd9a7',
    cookedColor: '#e0b35e',
    bestWays: ['Baked in the skin', 'Steamed or boiled, then cooled for potato salad', 'Roasted with a little oil until golden'],
    rawNote:
      'Potatoes should be eaten cooked: raw potato starch is hard to digest, and cooking makes them soft and tasty. Always cut away green patches, sprouts and "eyes", and throw away potatoes that are very green or taste bitter.',
  },
  growing: {
    how: 'Potatoes are usually grown from "seed potatoes" — pieces of potato with eyes. The plant grows leaves above ground while underground stems swell into new potatoes.',
    season: 'Planted in spring in cool climates and dug up when the leaves start to die back in summer or autumn.',
    partOfPlant: 'The tuber, a swollen underground stem that stores starch.',
    funGrowFact: 'Farmers pile soil around potato plants ("hilling") so the growing potatoes stay in the dark — light turns their skin green.',
  },
  pairings: ['Butter or olive oil', 'Rosemary', 'Cheese', 'Peas', 'Onion', 'Sour cream and chives'],
  funFacts: [
    'A potato is not a root — it is a swollen underground stem called a tuber.',
    'In 1995, potato plants were grown aboard NASA\'s Space Shuttle Columbia — often described as the first food crop grown in space.',
    'The Andes are home to thousands of native potato varieties.',
    'Andean peoples have made chuño, a freeze-dried potato, for centuries.',
    'Potatoes are in the same genus (Solanum) as tomatoes and eggplants.',
  ],
  tooMuch:
    'Potatoes are a healthy food, but lots of fried potatoes (chips and fries) add plenty of fat and salt. Potatoes are also very starchy, so it is best to enjoy them alongside other colourful vegetables, not instead of them.',
  everyDay:
    'For most people, eating potatoes every day can be part of a balanced diet — especially baked, boiled or steamed rather than fried. Everyone\'s needs are different, so mix them with lots of other vegetables.',
  faqs: [
    {
      q: 'Where do potatoes come from?',
      keys: ['#origin', 'where are you from', 'origin', 'native', 'come from', 'birthplace', 'which country'],
      a: "I'm from the Andes mountains, dude — southern Peru and northwestern Bolivia, near Lake Titicaca. People there started growing potatoes thousands of years ago.",
    },
    {
      q: 'What vitamins and nutrients do potatoes have?',
      keys: ['#nutrients', 'vitamins', 'nutrients', 'nutrition', 'what is in you', 'healthy'],
      a: "I'm mostly starch for energy, but I've got perks too. USDA data for raw potato with skin shows about 19.7 mg of vitamin C and 425 mg of potassium per 100 g, plus vitamin B6 and fiber. Cooking does lower some of that vitamin C.",
    },
    {
      q: 'What happens if I eat potatoes every day?',
      keys: ['#everyday', 'every day', 'daily', 'each day', 'everyday'],
      a: "Totally fine for most people as part of a balanced diet — especially baked, boiled or steamed instead of fried. Just hang out with lots of other veggies too. Everyone's needs are different, no stress.",
    },
    {
      q: 'Is it better to eat potatoes raw or cooked?',
      keys: ['#rawcooked', 'raw or cooked', 'raw', 'cooked', 'better raw', 'cooking changes', 'eat raw'],
      a: "Cooked, my friend — always cooked. Raw potato starch is hard to digest, and cooking makes me soft and fluffy. And never eat my green bits or sprouts!",
    },
    {
      q: 'How do potatoes help my body?',
      keys: ['#body', 'help my body', 'good for', 'benefits', 'why eat'],
      a: "My starch gives your body energy for your brain and muscles. My vitamin C helps make collagen, potassium helps your muscles and nerves work, and B6 helps you use energy from food. Mash-ively useful!",
    },
    {
      q: 'Do potatoes have fiber?',
      keys: ['#fiber', 'fiber', 'fibre', 'roughage', 'skin'],
      a: "Yep — about 2.1 g per 100 g with the skin on, says USDA data. Much of my fiber is in and just under my skin, so eat it (scrubbed clean) when you can!",
    },
    {
      q: 'What is the best way to cook potatoes?',
      keys: ['#cook', 'best way to cook', 'how to cook', 'recipe', 'prepare'],
      a: "Bake me in my jacket, steam me, or roast me until I'm golden — not burnt. Fries are fun, but they're an occasional treat. Keep it chill and crispy.",
    },
    {
      q: 'What happens if I eat too many potatoes?',
      keys: ['#toomuch', 'too much', 'too many', 'overeat', 'side effects', 'fries', 'chips'],
      a: "I'm pretty starchy, and fried potatoes add lots of fat and salt. Too many chips every day isn't great — enjoy me with lots of other colourful veggies instead of replacing them.",
    },
    {
      q: 'Tell me a fun fact about potatoes!',
      keys: ['#funfact', 'fun fact', 'cool fact', 'something interesting', 'trivia', 'space'],
      a: "In 1995, potato plants were grown aboard NASA's Space Shuttle Columbia — often called the first food crop grown in space! I'm basically an astronaut. A very relaxed astronaut.",
    },
    {
      q: 'What foods go well with potatoes?',
      keys: ['#pairing', 'pair', 'goes well with', 'best friends', 'combine', 'eat with'],
      a: "My chill crew: butter or olive oil, rosemary, cheese, onion, peas, and sour cream with chives. Honestly, I get along with everybody.",
    },
    {
      q: 'Is a potato a fruit or a vegetable?',
      keys: ['#fruitveg', 'fruit or vegetable', 'are you a fruit', 'are you a vegetable', 'fruit', 'root', 'tuber'],
      a: "I'm a vegetable — but plot twist, I'm not a root! I'm a tuber, a swollen underground stem that stores starch. My 'eyes' are actually buds that can sprout new plants.",
    },
    {
      q: 'How do potatoes grow?',
      keys: ['#grow', 'how do you grow', 'grow', 'plant', 'garden', 'seeds'],
      a: "Farmers plant pieces of potato with 'eyes' in spring. My leafy plant grows up top while underground stems swell into new potatoes. Farmers pile soil around me to keep me in the dark — sunlight turns me green.",
    },
    {
      q: 'What is the history of potatoes?',
      keys: ['#history', 'history', 'how old', 'ancient', 'inca', 'ireland', 'famine'],
      a: "Andean peoples grew me for thousands of years and even freeze-dried me into chuño. Spanish explorers brought me to Europe in the 1500s. In the 1840s, a disease called late blight wiped out potato crops in Ireland and caused the Great Famine — a really sad chapter.",
    },
    {
      q: 'What is the most surprising fact about potatoes?',
      keys: ['#surprising', 'surprising', 'weird', 'crazy fact', 'did you know'],
      a: "Potato plants grow little green fruits that look like tiny tomatoes — but they're poisonous, so never eat them! Makes sense, since tomatoes are my cousins.",
    },
    {
      q: 'What colours and varieties of potatoes are there?',
      keys: ['#varieties', 'colours', 'colors', 'varieties', 'types', 'kinds', 'purple potato'],
      a: "There are thousands of varieties, especially in the Andes! Floury ones are great for baking and mash, waxy ones for salads — and they come in brown, red, yellow, purple and even blue.",
    },
    {
      q: 'How should I store potatoes?',
      keys: ['#storage', 'store', 'keep fresh', 'fridge', 'refrigerator'],
      a: "Keep me somewhere cool, dark and airy — not the fridge, because cold can make my starch turn sweet. And keep me out of the light, or I'll start turning green.",
    },
    {
      q: 'Are green potatoes safe to eat?',
      keys: ['#safety', 'green potato', 'green skin', 'solanine', 'sprouts', 'poisonous', 'safe'],
      a: "Important one, so no jokes: green skin and sprouts contain solanine, a natural toxin. Cut away green patches, sprouts and eyes, and throw away potatoes that are very green or taste bitter.",
    },
    {
      q: 'Why are potatoes called spuds?',
      keys: ['#name', 'spud', 'name', 'why called'],
      a: "'Spud' is an old English nickname for potatoes. It's often linked to a 'spud', a type of narrow spade used for digging — fitting, right?",
    },
  ],
  suggested: [
    'Where do you come from?',
    'Can I eat potatoes raw?',
    'Are green potatoes safe?',
    'Are you a root?',
    'Tell me a fun fact!',
    'How should I store you?',
  ],
  sources: [
    'USDA FoodData Central, SR Legacy FDC #170026 — Potatoes, flesh and skin, raw (fdc.nal.usda.gov)',
    'NIH Office of Dietary Supplements — Vitamin C, Vitamin B6, Potassium fact sheets (ods.od.nih.gov)',
    'Spooner et al. (2005), PNAS — a single domestication for potato in southern Peru',
    'International Potato Center (CIP) — potato facts and Andean varieties',
    'Encyclopaedia Britannica — Potato; Great Famine (Ireland)',
    'NASA / University of Wisconsin–Madison — potatoes grown on Space Shuttle Columbia, 1995',
    'European Food Safety Authority (EFSA, 2020) — scientific opinion on glycoalkaloids (solanine) in potatoes',
    'US FDA — acrylamide guidance (cook potatoes to golden, not dark brown)',
  ],
}
