import type { VeggieProfile } from '../types'

// Nutrient quantities: USDA FoodData Central, SR Legacy, FDC #169986
// "Cauliflower, raw" (values per 100 g, verified via the FDC API).
// Levels are approximate per 100 g against US FDA Daily Values (excellent >= 20% DV, good 10–19%).
const FDC = "USDA FoodData Central, SR Legacy FDC #169986 'Cauliflower, raw'"

export const profile: VeggieProfile = {
  id: 'cauliflower',
  name: 'Cauliflower',
  charName: 'Callie the Cauliflower',
  emoji: '🤍',
  scientificName: 'Brassica oleracea (Botrytis group)',
  family: 'Cabbage / mustard family (Brassicaceae)',
  botanical: {
    isFruit: false,
    partEaten: 'the "curd" — a tightly packed head of undeveloped flower buds and stems',
    explanation:
      'Cauliflower is a true vegetable. The white head (called the curd) is a crowd of flower parts that never finished developing — so you are really eating a bunch of baby flowers!',
  },
  colors: { main: '#f4ecd6', accent: '#5fa14a', bg: '#f3f7ee', ink: '#3d4a2c' },
  personality: {
    title: 'The Gentle Shape-Shifter',
    traits: ['kind', 'soft-spoken', 'versatile'],
    intro: "I'm Callie the Cauliflower — soft, gentle, and I can become rice, mash, pizza crust or a crunchy snack!",
    greeting: "Hello there, I'm Callie the Cauliflower! 🤍 I'm gentle and full of surprises — ask me anything!",
    voice: 'kind, warm, gentle encouragement, calm and caring, likes to reassure',
    catchphrases: ['What a lovely question!', 'Let me gently explain…', 'Soft but strong!', 'I can be anything!', 'Take care, friend!'],
    signatureAction: 'shy',
    expression: 'smile',
  },
  origin: {
    region: 'Eastern Mediterranean',
    lat: 35,
    lon: 33,
    certainty: 'likely',
    note:
      'Cauliflower was developed from wild cabbage (Brassica oleracea), which grows along Mediterranean and Atlantic coasts. Most historians think cauliflower itself first appeared in the eastern Mediterranean, but exactly where and when is not certain.',
    spread: [
      { label: 'Eastern Mediterranean', lat: 35, lon: 33, era: 'more than 1,000 years ago (uncertain)' },
      { label: 'Italy', lat: 42, lon: 12, era: 'by the 1500s' },
      { label: 'France & northern Europe', lat: 47, lon: 2, era: '1500s–1600s' },
      { label: 'India', lat: 28, lon: 77, era: '1800s' },
      { label: 'Worldwide', lat: 35, lon: 105, era: 'today' },
    ],
  },
  history: [
    {
      era: 'Long ago',
      title: 'A wild cabbage ancestor',
      text: 'Wild cabbage grew on Mediterranean and Atlantic coasts. Farmers picked plants with different traits, turning one species into cabbage, kale, broccoli and cauliflower.',
      scene: 'wild',
      certainty: 'established',
    },
    {
      era: 'Middle Ages',
      title: 'Flower heads in the east',
      text: 'Cauliflower-like plants were grown in the eastern Mediterranean, and Arab writers of the Middle Ages described them.',
      scene: 'ancient-garden',
      certainty: 'debated',
    },
    {
      era: 'By the 1500s',
      title: 'Arriving in Europe',
      text: 'Cauliflower was being grown in Italy and was spreading to other parts of Europe.',
      scene: 'market',
      certainty: 'likely',
    },
    {
      era: '1800s',
      title: 'A new home in India',
      text: 'Cauliflower was brought to India during British rule, and it became a much-loved part of Indian cooking.',
      scene: 'voyage',
      certainty: 'likely',
    },
    {
      era: '1970s',
      title: 'An orange surprise',
      text: 'An unusual orange cauliflower was found growing in a field in Canada. Breeders used it to develop orange cauliflowers rich in beta-carotene.',
      scene: 'farm',
      certainty: 'established',
    },
    {
      era: 'Today',
      title: 'The shape-shifter',
      text: 'Cauliflower is grown around the world, and people turn it into rice, mash, pizza crust and roasted "steaks".',
      scene: 'modern',
      certainty: 'established',
    },
  ],
  cultures: [
    'India: aloo gobi (potato and cauliflower) and gobi manchurian.',
    'Britain: cauliflower cheese, baked in a creamy cheese sauce.',
    'Middle East: fried or roasted cauliflower with tahini.',
    'Italy: roasted cauliflower and pasta dishes.',
  ],
  varieties:
    'Farmers turned wild cabbage into a plant with a big white flower head. Today there are white, orange, purple and green cauliflowers, plus Romanesco, a pointy green relative with spiral patterns.',
  nutrients: [
    {
      name: 'Vitamin C',
      group: 'vitamin',
      level: 'excellent source',
      amount: { value: '48.2 mg', per: '100 g raw', source: FDC },
      role: 'Vitamin C helps the body make collagen (for skin and healing), supports the immune system and helps absorb iron from plant foods.',
      color: '#ffb02e',
    },
    {
      name: 'Vitamin K',
      group: 'vitamin',
      level: 'good source',
      amount: { value: '15.5 µg', per: '100 g raw', source: FDC },
      role: 'Vitamin K helps blood clot normally and plays a part in healthy bones.',
      color: '#3fae49',
    },
    {
      name: 'Folate',
      group: 'vitamin',
      level: 'good source',
      amount: { value: '57 µg', per: '100 g raw', source: FDC },
      role: 'Folate helps the body make DNA and new cells, including red blood cells.',
      color: '#7fd16b',
    },
    {
      name: 'Vitamin B6',
      group: 'vitamin',
      level: 'good source',
      amount: { value: '0.184 mg', per: '100 g raw', source: FDC },
      role: 'Vitamin B6 helps the body use energy from food and helps make chemical messengers for the brain and nerves.',
      color: '#ffd23f',
    },
    {
      name: 'Choline',
      group: 'vitamin',
      level: 'contains',
      amount: { value: '44.3 mg', per: '100 g raw', source: FDC },
      role: 'Choline is an essential, vitamin-like nutrient the body uses to build cell membranes and to make a chemical messenger involved in memory and muscle control.',
      color: '#9b6bff',
    },
    {
      name: 'Fiber',
      group: 'fiber',
      level: 'contains',
      amount: { value: '2 g', per: '100 g raw', source: FDC },
      role: 'Fiber helps keep digestion regular and feeds helpful gut bacteria.',
      color: '#c58b4a',
    },
  ],
  nutrientSummary:
    'Cauliflower is about 92% water and low in calories. It gives you lots of vitamin C (48.2 mg per 100 g raw, per USDA data), plus vitamin K, folate, vitamin B6, choline and fiber.',
  cooking: {
    methods: [
      { name: 'raw', note: 'Crunchy florets for dipping — keeps the most vitamin C.' },
      { name: 'steamed', note: 'Gentle steaming keeps more vitamin C than boiling.' },
      { name: 'roasted', note: 'Roasting turns the edges golden, nutty and sweet.' },
      { name: 'boiled', note: 'Soft for mash — but some vitamin C leaks into the water.' },
      { name: 'baked', note: 'Cauliflower cheese, or blitzed into a pizza crust.' },
    ],
    changes: [
      { aspect: 'nutrient retention', text: 'Vitamin C dissolves in water and is sensitive to heat, so steaming or quick roasting keeps more of it than long boiling.' },
      { aspect: 'texture', text: 'Raw cauliflower is crisp; cooked cauliflower turns tender, then creamy when mashed.' },
      { aspect: 'digestibility', text: 'Cooking softens the fibers, which some people find easier on their tummy.' },
      { aspect: 'flavour', text: 'Like other cabbage-family vegetables it has natural sulfur compounds; overcooking makes the smell stronger, while roasting makes it nutty and sweet.' },
    ],
    rawColor: '#f4ecd6',
    cookedColor: '#e0b96a',
    bestWays: ['Steamed lightly to keep vitamin C', 'Roasted with a little oil until golden', 'Raw florets with a dip'],
  },
  growing: {
    how: 'Cauliflower grows from seed into a leafy plant. In the middle forms a tight white head of flower buds, protected by big green leaves.',
    season: 'A cool-season crop: it grows best in mild weather and can be fussy when it gets too hot.',
    partOfPlant: 'The immature flower head (the curd).',
    funGrowFact: 'Cauliflower stays white because its leaves shade the head from sunlight; farmers sometimes tie the leaves over it, which is called "blanching".',
  },
  pairings: ['Cheese', 'Potato', 'Turmeric and cumin', 'Garlic', 'Lemon', 'Peas'],
  funFacts: [
    'Cauliflower, broccoli, cabbage and kale are all the same plant species: Brassica oleracea.',
    'The white head is a mass of flower parts that never finished developing.',
    'Cauliflower stays white because its leaves shade it from the sun.',
    'Orange cauliflower traces back to a natural orange mutant found in a field in Canada in the 1970s.',
    'Purple cauliflower gets its colour from anthocyanins, the same kind of pigment found in red cabbage.',
  ],
  tooMuch:
    'Cauliflower is healthy, but eating a lot at once can cause gas or bloating for some people, because gut bacteria ferment its fiber and some natural sugars. Enjoy it with plenty of other foods — variety is kindest to your tummy.',
  everyDay:
    'For most people, eating cauliflower every day is a healthy choice as part of a varied diet. Everyone is different — if it gives you lots of gas or tummy trouble, eat smaller amounts, and talk to a doctor if you have concerns.',
  faqs: [
    {
      q: 'Where does cauliflower come from?',
      keys: ['#origin', 'where are you from', 'origin', 'native', 'come from', 'birthplace', 'which country'],
      a: "I come from wild cabbage, which grows along Mediterranean coasts. Most historians think cauliflower first appeared in the eastern Mediterranean — though exactly where and when isn't certain.",
    },
    {
      q: 'What vitamins and nutrients does cauliflower have?',
      keys: ['#nutrients', 'vitamins', 'nutrients', 'nutrition', 'what is in you', 'healthy'],
      a: "What a lovely question! USDA data shows 100 g of raw cauliflower has about 48.2 mg of vitamin C. I also gently bring vitamin K, folate, vitamin B6, choline and fiber.",
    },
    {
      q: 'What happens if I eat cauliflower every day?',
      keys: ['#everyday', 'every day', 'daily', 'each day', 'everyday'],
      a: "For most people, a little of me every day is a healthy habit as part of a varied diet. If I give you lots of gas or tummy trouble, have smaller amounts — everyone's body is different.",
    },
    {
      q: 'Is it better to eat cauliflower raw or cooked?',
      keys: ['#rawcooked', 'raw or cooked', 'raw', 'cooked', 'better raw', 'cooking changes'],
      a: "Both are wonderful! Raw florets keep the most vitamin C, and if you cook me, steaming keeps more vitamin C than boiling. Cooking also makes me softer, which some tummies find easier.",
    },
    {
      q: 'How does cauliflower help my body?',
      keys: ['#body', 'help my body', 'good for', 'benefits', 'why eat'],
      a: "My vitamin C helps your body make collagen for skin and healing, vitamin K helps blood clot normally, and folate helps make new cells. My fiber keeps digestion moving too!",
    },
    {
      q: 'Does cauliflower have fiber?',
      keys: ['#fiber', 'fiber', 'fibre', 'roughage'],
      a: "I do — about 2 g of fiber per 100 g, according to USDA data. It helps keep things regular and feeds your helpful gut bacteria.",
    },
    {
      q: 'What is the best way to cook cauliflower?',
      keys: ['#cook', 'best way to cook', 'how to cook', 'recipe', 'prepare'],
      a: "Roast me with a little oil until I'm golden and nutty, steam me gently, or blitz me into cauliflower rice or a pizza crust. I can be almost anything!",
    },
    {
      q: 'What happens if I eat too much cauliflower?',
      keys: ['#toomuch', 'too much', 'too many', 'overeat', 'side effects', 'gas', 'fart'],
      a: "A big pile of me can make some people gassy or bloated, because gut bacteria ferment my fiber and some natural sugars. Enjoy me alongside other foods — your tummy will thank you.",
    },
    {
      q: 'Tell me a fun fact about cauliflower!',
      keys: ['#funfact', 'fun fact', 'cool fact', 'something interesting', 'trivia'],
      a: "I stay white because my big leaves shade my head from the sun! Farmers sometimes tie my leaves over me to keep me pale — that's called blanching.",
    },
    {
      q: 'What foods go well with cauliflower?',
      keys: ['#pairing', 'pair', 'goes well with', 'best friends', 'combine', 'eat with'],
      a: "I love cheese, potatoes, peas, garlic and a squeeze of lemon. Spices like turmeric and cumin make me glow — just try aloo gobi!",
    },
    {
      q: 'Is cauliflower a fruit or a vegetable?',
      keys: ['#fruitveg', 'fruit or vegetable', 'are you a fruit', 'are you a vegetable', 'fruit', 'flower'],
      a: "I'm a true vegetable! The part you eat is my curd — a tight bunch of flower parts that never finished developing. So really, you're eating baby flowers!",
    },
    {
      q: 'How does cauliflower grow?',
      keys: ['#grow', 'how do you grow', 'grow', 'plant', 'garden', 'seeds'],
      a: "I grow from a seed into a leafy plant, and my white head forms in the middle, hugged by big green leaves. I like cool, mild weather — too much heat makes me fussy.",
    },
    {
      q: 'What is the history of cauliflower?',
      keys: ['#history', 'history', 'how old', 'ancient', 'europe', 'india'],
      a: "Farmers shaped me from wild cabbage long ago, probably in the eastern Mediterranean. I was grown in Italy by the 1500s, and I travelled to India in the 1800s, where I'm now much loved.",
    },
    {
      q: 'What is the most surprising fact about cauliflower?',
      keys: ['#surprising', 'surprising', 'weird', 'crazy fact', 'did you know'],
      a: "Broccoli, cabbage, kale and I are all the same plant species — Brassica oleracea! Farmers just chose different parts to grow big.",
    },
    {
      q: 'What colours and varieties of cauliflower are there?',
      keys: ['#varieties', 'colours', 'colors', 'varieties', 'types', 'kinds', 'orange', 'purple'],
      a: "I come in white, orange, purple and green! Orange ones have beta-carotene, purple ones have anthocyanins, and my pointy cousin Romanesco has amazing spiral patterns.",
    },
    {
      q: 'How should I store cauliflower?',
      keys: ['#storage', 'store', 'keep fresh', 'fridge', 'refrigerator'],
      a: "Keep me unwashed in a bag in the fridge and I'll stay fresh for several days. If I get a few small brown spots, you can gently trim them off.",
    },
    {
      q: 'Why is cauliflower white?',
      keys: ['#color', 'why white', 'white colour', 'white color', 'blanching'],
      a: "My leaves wrap around my head and shade it from sunlight, so I don't make much green chlorophyll there. That's why I stay creamy white!",
    },
    {
      q: 'What is cauliflower rice?',
      keys: ['#swap', 'cauliflower rice', 'pizza crust', 'substitute', 'low carb', 'mash'],
      a: "It's me, chopped into tiny rice-sized bits and cooked! People also turn me into mash, pizza crust and roasted 'steaks' — I'm a gentle shape-shifter.",
    },
  ],
  suggested: [
    'Why are you white?',
    'Are you related to broccoli?',
    'Raw or cooked — which is better?',
    'What vitamins do you have?',
    'What colours do you come in?',
    'Tell me a fun fact!',
  ],
  sources: [
    'USDA FoodData Central, SR Legacy FDC #169986 — Cauliflower, raw (fdc.nal.usda.gov)',
    'NIH Office of Dietary Supplements — Vitamin C, Vitamin K, Folate, Vitamin B6, Choline fact sheets (ods.od.nih.gov)',
    'Encyclopaedia Britannica — Cauliflower',
    'Lu et al. (2006), The Plant Cell — the cauliflower Or gene (orange curd mutant)',
    'University extension vegetable guides — growing and blanching cauliflower',
  ],
}
