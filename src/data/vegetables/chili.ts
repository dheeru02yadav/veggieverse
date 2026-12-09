import type { VeggieProfile } from '../types'

// Nutrient quantities: USDA FoodData Central, SR Legacy, FDC #170106
// "Peppers, hot chili, red, raw" (values per 100 g, verified via the FDC API).
// Levels are approximate per 100 g against US FDA Daily Values (excellent >= 20% DV, good 10–19%).
// Note: people usually eat chilies in small amounts, so a typical portion gives much less than 100 g worth.
const FDC = "USDA FoodData Central, SR Legacy FDC #170106 'Peppers, hot chili, red, raw'"

export const profile: VeggieProfile = {
  id: 'chili',
  name: 'Chili Pepper',
  charName: 'Chilli the Chili',
  emoji: '🌶️',
  scientificName: 'Capsicum species (mostly Capsicum annuum; also C. chinense, C. frutescens and others)',
  family: 'Nightshade family (Solanaceae)',
  botanical: {
    isFruit: true,
    partEaten: 'the fruit (a berry that holds the seeds)',
    explanation:
      'Botanically a chili pepper is a fruit — a berry that grows from the flower and holds the seeds. In cooking it is used like a vegetable or a spice.',
  },
  colors: { main: '#d7191c', accent: '#2e8b3a', bg: '#ffe1d6', ink: '#4a0a08' },
  personality: {
    title: 'The Spicy Troublemaker',
    traits: ['mischievous', 'bold', 'cheeky'],
    intro: "I'm Chilli the Chili — small, red and full of trouble. Don't let my size fool you!",
    greeting: "Heh heh! I'm Chilli the Chili! 🌶️ Small but SPICY — ask me anything… if you can handle the heat!",
    voice: 'mischievous, cheeky, teasing, fiery puns (hot take, spicy, feel the burn), but always clear on safety',
    catchphrases: ['Hot take incoming!', 'Feeling the heat yet?', 'Spicy question!', 'Heh heh, trouble time!', 'Stay spicy!'],
    signatureAction: 'spin',
    expression: 'mischief',
  },
  origin: {
    region: 'The Americas — the Capsicum genus began in South America; the common chili (Capsicum annuum) was domesticated in Mexico',
    lat: 20,
    lon: -99,
    certainty: 'likely',
    note:
      'Wild Capsicum peppers first evolved in South America. The most widely grown chili species, Capsicum annuum, was domesticated in Mexico thousands of years ago; other species were domesticated separately in South America. Exact places and dates are still studied.',
    spread: [
      { label: 'South America (wild ancestors)', lat: -17, lon: -65, era: 'long before farming' },
      { label: 'Mexico (domestication)', lat: 20, lon: -99, era: 'thousands of years ago' },
      { label: 'Caribbean & Spain', lat: 40, lon: -4, era: 'late 1400s–1500s' },
      { label: 'India (via Portuguese trade)', lat: 15, lon: 74, era: '1500s' },
      { label: 'Southeast & East Asia', lat: 25, lon: 110, era: '1500s–1600s' },
    ],
  },
  history: [
    {
      era: 'Long before farming',
      title: 'Wild and fiery',
      text: 'Wild chili plants grew in South America. Their tiny fruits were spicy, and birds happily spread their seeds.',
      scene: 'wild',
      certainty: 'likely',
    },
    {
      era: 'Thousands of years ago',
      title: 'Farmed in Mexico',
      text: 'People in Mexico domesticated the chili, making it one of the earliest crops grown in the Americas.',
      scene: 'ancient-garden',
      certainty: 'likely',
    },
    {
      era: 'Late 1400s–1500s',
      title: 'A spicy voyage',
      text: 'After Columbus reached the Caribbean, chilies were carried to Spain. Europeans called them "peppers" after black pepper, an unrelated spice.',
      scene: 'voyage',
      certainty: 'established',
    },
    {
      era: '1500s',
      title: 'Hello, India and Asia!',
      text: 'Portuguese traders brought chilies to India, Africa and Asia, where they quickly became a key part of many cuisines.',
      scene: 'market',
      certainty: 'likely',
    },
    {
      era: '1912',
      title: 'Measuring the heat',
      text: 'An American pharmacist named Wilbur Scoville invented a test to measure chili heat — the Scoville scale.',
      scene: 'modern',
      certainty: 'established',
    },
    {
      era: 'Today',
      title: 'A global fire',
      text: 'Chilies are grown and loved worldwide, and India and China are among the biggest growers.',
      scene: 'farm',
      certainty: 'established',
    },
  ],
  cultures: [
    'India: green and red chilies in curries, chutneys and pickles; mild Kashmiri chili gives bright red colour.',
    'Mexico: jalapeños, poblanos and smoky chipotles (smoke-dried jalapeños) in salsas and moles.',
    'Thailand: small bird\'s eye chilies in curries and dipping sauces.',
    'Korea: gochugaru (chili flakes) in kimchi and gochujang paste.',
  ],
  varieties:
    'From tiny wild berries, farmers bred hundreds of chili types — from mild poblano and Kashmiri, to medium jalapeño and cayenne, to fiery habanero and the super-hot ghost pepper — in red, green, yellow, orange, purple and brown.',
  nutrients: [
    {
      name: 'Vitamin C',
      group: 'vitamin',
      level: 'excellent source',
      amount: { value: '143.7 mg', per: '100 g raw (but people usually eat much smaller amounts)', source: FDC },
      role: 'Vitamin C helps the body make collagen (for skin and healing), supports the immune system and helps absorb iron from plant foods.',
      color: '#ffb02e',
    },
    {
      name: 'Vitamin B6',
      group: 'vitamin',
      level: 'excellent source',
      amount: { value: '0.506 mg', per: '100 g raw', source: FDC },
      role: 'Vitamin B6 helps the body use energy from food and helps make chemical messengers for the brain and nerves.',
      color: '#ffd23f',
    },
    {
      name: 'Capsaicin',
      group: 'phytonutrient',
      level: 'contains',
      role: 'Capsaicin is the natural compound that makes chilies taste hot. It activates heat-sensing nerve receptors in your mouth, so you feel a burn even though nothing is actually hot.',
      color: '#e0241b',
    },
    {
      name: 'Vitamin A (from beta-carotene)',
      group: 'vitamin',
      level: 'contains',
      amount: { value: '48 µg RAE', per: '100 g raw', source: FDC },
      role: 'The body turns beta-carotene into vitamin A, which helps eyes see in dim light and supports skin and the immune system.',
      color: '#ff8a1f',
    },
    {
      name: 'Potassium',
      group: 'mineral',
      level: 'contains',
      amount: { value: '322 mg', per: '100 g raw', source: FDC },
      role: 'Potassium helps muscles and nerves work and helps keep blood pressure in a healthy range.',
      color: '#9b6bff',
    },
  ],
  nutrientSummary:
    'Per 100 g, raw red chilies are very high in vitamin C (143.7 mg, per USDA data) and vitamin B6 — but most people eat only a small amount at a time, so a typical portion gives much less. Their famous heat comes from capsaicin.',
  cooking: {
    methods: [
      { name: 'raw', note: 'Sliced fresh into salsas and chutneys — the sharpest, freshest heat.' },
      { name: 'roasted', note: 'Roasting adds smoky, sweet flavour (think roasted poblanos).' },
      { name: 'sautéed', note: 'Cooked gently in oil to spread flavour through a dish.' },
      { name: 'fried', note: 'Dried chilies are often briefly fried in oil for curries and stir-fries.' },
    ],
    changes: [
      { aspect: 'flavour', text: 'Capsaicin does not break down much with cooking, so cooked chilies stay spicy, but roasting adds smoky sweetness.' },
      { aspect: 'nutrient retention', text: 'Vitamin C is sensitive to heat, so raw chilies keep more of it than cooked or dried ones.' },
      { aspect: 'texture', text: 'Raw chilies are crisp; cooked ones turn soft, and dried ones become leathery or crumbly.' },
      { aspect: 'safety', text: 'Cutting or frying hot chilies can release capsaicin onto hands and into the air — wash hands well and keep them away from eyes.' },
    ],
    rawColor: '#d7191c',
    cookedColor: '#8e1410',
    bestWays: ['A little fresh chili in salsa', 'Roasted mild chilies, stuffed', 'Dried chili flakes in small pinches'],
    rawNote: 'Chilies can be eaten raw, but very hot ones can cause real pain — start tiny, and wash your hands after cutting them.',
  },
  growing: {
    how: 'Chili plants grow from seeds into bushy plants. Small white (sometimes purple) flowers become green fruits that ripen to red, yellow, orange or other colours.',
    season: 'A warm-season crop that loves heat and sunshine; in the tropics plants can keep growing for years.',
    partOfPlant: 'The fruit, which develops from the flower and holds the seeds.',
    funGrowFact: 'Birds do not feel the burn of capsaicin, so they eat chilies and spread the seeds — while mammals that would crush the seeds stay away.',
  },
  pairings: ['Garlic', 'Lime', 'Tomato', 'Onion', 'Coriander (cilantro)', 'Yoghurt'],
  funFacts: [
    'Botanically, chili peppers are fruits — berries!',
    'Birds do not feel the heat of capsaicin, so they happily eat chilies and spread the seeds.',
    'The heat is concentrated in the white pith (placenta) inside the chili, not mainly in the seeds.',
    'The Scoville scale for chili heat was invented by pharmacist Wilbur Scoville in 1912.',
    'Chilies only reached India and the rest of Asia in the 1500s, through Portuguese trade.',
  ],
  tooMuch:
    'Too much chili can cause a burning mouth, a runny nose, sweating, heartburn or an upset stomach. The burn usually passes, but very hot peppers can cause real pain, so kids should never do super-hot chili challenges.',
  everyDay:
    'Many people around the world eat a little chili every day as part of their normal food. It is fine for most people in amounts they find comfortable — but everyone is different, so if spicy food bothers your tummy, eat less and talk to a doctor if you have concerns.',
  allergyNote:
    'Chili allergy is rare; most reactions to chili are irritation from capsaicin, not allergy. Anyone with a worrying reaction should talk to a doctor.',
  faqs: [
    {
      q: 'Where do chili peppers come from?',
      keys: ['#origin', 'where are you from', 'origin', 'native', 'come from', 'birthplace', 'which country'],
      a: "Heh heh, I'm from the Americas! My wild family began in South America, and the most common chili, Capsicum annuum, was domesticated in Mexico thousands of years ago.",
    },
    {
      q: 'What vitamins and nutrients do chilies have?',
      keys: ['#nutrients', 'vitamins', 'nutrients', 'nutrition', 'what is in you', 'healthy'],
      a: "Hot take: per 100 g, raw red chilies have about 143.7 mg of vitamin C, says USDA data, plus vitamin B6! But nobody eats 100 g of me at once (I hope!), so a normal pinch gives much less.",
    },
    {
      q: 'What happens if I eat chili every day?',
      keys: ['#everyday', 'every day', 'daily', 'each day', 'everyday'],
      a: "Lots of people around the world eat a little of me every day! It's fine for most people in amounts they're comfy with — but if spice bothers your tummy, go easy and ask a doctor if you're worried.",
    },
    {
      q: 'Is it better to eat chilies raw or cooked?',
      keys: ['#rawcooked', 'raw or cooked', 'raw', 'cooked', 'better raw', 'cooking changes'],
      a: "Raw chilies keep more vitamin C, while roasting makes me smoky and sweet. Sneaky secret: cooking doesn't really tame my capsaicin, so I stay spicy either way!",
    },
    {
      q: 'How do chilies help my body?',
      keys: ['#body', 'help my body', 'good for', 'benefits', 'why eat'],
      a: "I bring vitamin C, which helps your body make collagen and absorb iron from plants, and vitamin B6, which helps you use energy from food. Mostly, though, I make food exciting!",
    },
    {
      q: 'Do chilies have fiber?',
      keys: ['#fiber', 'fiber', 'fibre', 'roughage'],
      a: "A little! About 1.5 g per 100 g of raw red chili, says USDA data — but since you only eat a tiny bit of me, I'm not your main fiber hero.",
    },
    {
      q: 'What is the best way to cook with chilies?',
      keys: ['#cook', 'best way to cook', 'how to cook', 'recipe', 'prepare'],
      a: "Start small! Add a little fresh chili to salsa, roast mild ones until smoky, or sizzle dried chilies in oil for curry. And ALWAYS wash your hands after chopping me — heh heh.",
    },
    {
      q: 'What happens if I eat too much chili?',
      keys: ['#toomuch', 'too much', 'too many', 'overeat', 'side effects'],
      a: "Uh-oh — burning mouth, runny nose, sweating and maybe a sore tummy! It usually passes, but super-hot peppers can cause real pain, so no extreme chili challenges for kids.",
    },
    {
      q: 'Tell me a fun fact about chilies!',
      keys: ['#funfact', 'fun fact', 'cool fact', 'something interesting', 'trivia', 'birds'],
      a: "Birds can't feel my burn! They munch chilies and spread my seeds, while mammals that would crush my seeds stay away. Pretty sneaky plan, huh?",
    },
    {
      q: 'What foods go well with chilies?',
      keys: ['#pairing', 'pair', 'goes well with', 'best friends', 'combine', 'eat with'],
      a: "My partners in crime are garlic, lime, tomato, onion and coriander. And cool yoghurt is great for calming me down!",
    },
    {
      q: 'Is a chili a fruit or a vegetable?',
      keys: ['#fruitveg', 'fruit or vegetable', 'are you a fruit', 'are you a vegetable', 'fruit', 'berry'],
      a: "Surprise — botanically I'm a fruit, a berry full of seeds! Cooks use me like a vegetable or a spice, though.",
    },
    {
      q: 'How do chilies grow?',
      keys: ['#grow', 'how do you grow', 'grow', 'plant', 'garden', 'seeds'],
      a: "I grow on a bushy plant that loves heat and sun! Little white flowers turn into green chilies that ripen to red, yellow or orange.",
    },
    {
      q: 'What is the history of chilies?',
      keys: ['#history', 'history', 'how old', 'ancient', 'columbus', 'india'],
      a: "People in Mexico farmed me thousands of years ago. After Columbus, I sailed to Europe, and in the 1500s Portuguese traders carried me to India and Asia — now I'm famous there!",
    },
    {
      q: 'What is the most surprising fact about chilies?',
      keys: ['#surprising', 'surprising', 'weird', 'crazy fact', 'did you know', 'india'],
      a: "Indian food had no chilies at all until the 1500s, when Portuguese traders brought me over from the Americas! Now India is one of the world's biggest chili growers.",
    },
    {
      q: 'What kinds of chilies are there?',
      keys: ['#varieties', 'colours', 'colors', 'varieties', 'types', 'kinds', 'jalapeno', 'habanero'],
      a: "Hundreds! Mild poblano and Kashmiri, medium jalapeño and cayenne, fiery habanero — and super-hot ones like the ghost pepper. We come in red, green, yellow, orange, purple and brown!",
    },
    {
      q: 'How should I store chilies?',
      keys: ['#storage', 'store', 'keep fresh', 'fridge', 'refrigerator', 'dried'],
      a: "Keep fresh chilies in the fridge, or freeze them. Dried chilies last for months in an airtight jar in a cool, dark place!",
    },
    {
      q: 'Why are chilies spicy?',
      keys: ['#spicy', 'why spicy', 'why hot', 'capsaicin', 'burn', 'heat'],
      a: "It's capsaicin! It triggers heat-sensing nerves in your mouth, so your brain thinks it's burning — even though nothing is actually hot. And most of it hides in my white inner pith, not mainly the seeds!",
    },
    {
      q: 'How is chili heat measured?',
      keys: ['#scoville', 'scoville', 'how hot', 'hottest', 'measure heat', 'ghost pepper'],
      a: "With the Scoville scale, invented by pharmacist Wilbur Scoville in 1912! Bell peppers score 0, jalapeños are in the thousands, and super-hots like the ghost pepper reach around a million.",
    },
    {
      q: 'What helps when chili is too spicy?',
      keys: ['#cooldown', 'too spicy', 'too hot', 'cool down', 'mouth burning', 'milk', 'water', 'stop the burn'],
      a: "Grab milk or yoghurt! Capsaicin doesn't dissolve in water, so water just swishes it around, but a protein in milk called casein helps wash it away.",
    },
    {
      q: 'Is it safe to touch chilies?',
      keys: ['#safety', 'safe', 'touch', 'eyes', 'hands', 'gloves'],
      a: "Careful, trouble alert! Wash your hands well after cutting chilies (or wear gloves), and never touch your eyes — capsaicin stings a lot. Grown-up help is a good idea with hot ones.",
    },
  ],
  suggested: [
    'Why are you so spicy?',
    'How is chili heat measured?',
    'What helps when it’s too spicy?',
    'Are you a fruit or a vegetable?',
    'Tell me a fun fact!',
    'Where do you come from?',
  ],
  sources: [
    'USDA FoodData Central, SR Legacy FDC #170106 — Peppers, hot chili, red, raw (fdc.nal.usda.gov)',
    'NIH Office of Dietary Supplements — Vitamin C, Vitamin B6 fact sheets (ods.od.nih.gov)',
    'Encyclopaedia Britannica — Chili pepper; Scoville scale',
    'Kraft et al. (2014), PNAS — origin of domesticated chili pepper in Mexico',
    'Tewksbury & Nabhan (2001), Nature — directed deterrence by capsaicin in chilies',
  ],
}
