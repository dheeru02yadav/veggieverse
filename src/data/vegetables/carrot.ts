import type { VeggieProfile } from '../types'

// Nutrient quantities: USDA FoodData Central, SR Legacy, FDC #170393
// "Carrots, raw" (values per 100 g, verified via the FDC API).
// Levels are approximate per 100 g against US FDA Daily Values (excellent >= 20% DV, good 10–19%).
const FDC = "USDA FoodData Central, SR Legacy FDC #170393 'Carrots, raw'"

export const profile: VeggieProfile = {
  id: 'carrot',
  name: 'Carrot',
  charName: 'Cara the Carrot',
  emoji: '🥕',
  scientificName: 'Daucus carota subsp. sativus',
  family: 'Carrot / parsley family (Apiaceae)',
  botanical: {
    isFruit: false,
    partEaten: 'the root (a thick taproot)',
    explanation:
      'A carrot is a true vegetable: we eat its thick taproot, which stores food for the plant. Its leafy tops are edible too.',
  },
  colors: { main: '#ff8a1f', accent: '#3fae49', bg: '#fff0dc', ink: '#6b3200' },
  personality: {
    title: 'The Energetic Adventurer',
    traits: ['curious', 'adventurous', 'enthusiastic'],
    intro: "I'm Cara the Carrot — I've travelled from Central Asia all the way around the world, and I'm ready for the next adventure!",
    greeting: "Hi there! I'm Cara the Carrot! 🥕 Ready for an adventure? Ask me anything!",
    voice: 'curious, adventurous, enthusiastic, explorer and journey metaphors, lots of exclamation marks',
    catchphrases: ['Adventure time!', 'Ooh, great question!', "Let's dig in!", 'Onward, explorer!', 'Root for you!'],
    signatureAction: 'jump',
    expression: 'excited',
  },
  origin: {
    region: 'Central Asia (Afghanistan and Iran region)',
    lat: 34,
    lon: 66,
    certainty: 'likely',
    note:
      'Wild carrots grow across Europe and Southwest Asia, but the first carrots grown for their roots most likely came from Central Asia, around today\'s Afghanistan and Iran. Those early carrots were purple and yellow, not orange. The exact time and place of domestication is not known for certain.',
    spread: [
      { label: 'Central Asia (Afghanistan region)', lat: 34, lon: 66, era: 'about 1,000 or more years ago' },
      { label: 'Persia and the Middle East', lat: 33, lon: 52, era: 'about 1,000 years ago' },
      { label: 'Spain and southern Europe', lat: 38, lon: -4, era: 'about 1100s–1300s' },
      { label: 'China (via trade routes)', lat: 35, lon: 105, era: 'about 1300s' },
      { label: 'Netherlands (orange carrots)', lat: 52, lon: 5, era: '1600s' },
      { label: 'North America', lat: 40, lon: -74, era: '1600s and later' },
    ],
  },
  history: [
    {
      era: 'Thousands of years ago',
      title: 'Wild and bitter',
      text: 'Wild carrot (also called Queen Anne\'s lace) has a thin, tough, white root. Long before carrots were farmed for their roots, people used wild carrot seeds and leaves as herbs.',
      scene: 'wild',
      certainty: 'likely',
    },
    {
      era: 'About 1,000+ years ago',
      title: 'Purple and yellow roots',
      text: 'In Central Asia, farmers grew carrots with bigger, sweeter roots. These first farmed carrots were purple and yellow!',
      scene: 'ancient-garden',
      certainty: 'likely',
    },
    {
      era: 'About 1100s–1300s',
      title: 'Into Europe',
      text: 'Carrots travelled west through the Middle East and North Africa and into Spain and the rest of Europe.',
      scene: 'voyage',
      certainty: 'likely',
    },
    {
      era: '1600s',
      title: 'Orange takes over',
      text: 'Dutch farmers developed the orange carrots most people know today. A popular story says they did it to honour William of Orange — but that is a legend with no real proof.',
      scene: 'farm',
      certainty: 'likely',
    },
    {
      era: '1940s',
      title: 'A wartime story',
      text: 'During World War II, Britain spread the idea that carrots gave pilots super night vision. Carrots do have vitamin A for normal eyesight, but no food gives you superpowers!',
      scene: 'market',
      certainty: 'established',
    },
    {
      era: 'Today',
      title: 'Every colour again',
      text: 'Carrots are grown all over the world, with China growing the most. Purple, yellow, white and red carrots are popular again.',
      scene: 'modern',
      certainty: 'established',
    },
  ],
  cultures: [
    'India: gajar ka halwa, a sweet carrot pudding cooked with milk.',
    'France: carottes râpées, a simple grated carrot salad.',
    'Morocco and the Middle East: carrots spiced with cumin and cinnamon in salads and tagines.',
    'Around the world: carrot cake, soups and crunchy snack sticks.',
  ],
  varieties:
    'The first farmed carrots were purple and yellow. Orange carrots were developed in Europe around the 1600s, and today there are many shapes and colours — long Imperator, stubby Chantenay, round Paris Market, and purple, yellow, white and red carrots.',
  nutrients: [
    {
      name: 'Vitamin A (from beta-carotene)',
      group: 'vitamin',
      level: 'excellent source',
      amount: { value: '835 µg RAE', per: '100 g raw', source: FDC },
      role: 'Vitamin A is needed for normal vision (especially in dim light), a healthy immune system and healthy skin. The body makes it from beta-carotene.',
      color: '#ff8a1f',
    },
    {
      name: 'Beta-carotene',
      group: 'phytonutrient',
      level: 'excellent source',
      amount: { value: '8,285 µg', per: '100 g raw', source: FDC },
      role: 'Beta-carotene is the orange pigment in carrots. The body can turn it into vitamin A, and it also acts as an antioxidant.',
      color: '#ffa23a',
    },
    {
      name: 'Fiber',
      group: 'fiber',
      level: 'good source',
      amount: { value: '2.8 g', per: '100 g raw', source: FDC },
      role: 'Fiber helps keep digestion regular and feeds helpful gut bacteria.',
      color: '#c58b4a',
    },
    {
      name: 'Vitamin K',
      group: 'vitamin',
      level: 'good source',
      amount: { value: '13.2 µg', per: '100 g raw', source: FDC },
      role: 'Vitamin K helps blood clot normally and plays a part in healthy bones.',
      color: '#3fae49',
    },
    {
      name: 'Potassium',
      group: 'mineral',
      level: 'contains',
      amount: { value: '320 mg', per: '100 g raw', source: FDC },
      role: 'Potassium helps muscles and nerves work and helps keep blood pressure in a healthy range.',
      color: '#9b6bff',
    },
  ],
  nutrientSummary:
    'Carrots are famous for beta-carotene, which the body turns into vitamin A. USDA data shows 100 g of raw carrot has about 835 µg RAE of vitamin A — more than 90% of the Daily Value. They also give fiber, vitamin K and potassium, and they are about 88% water.',
  cooking: {
    methods: [
      { name: 'raw', note: 'Crunchy sticks, grated into salads or slaws.' },
      { name: 'steamed', note: 'Soft and bright; keeps more nutrients than long boiling.' },
      { name: 'roasted', note: 'Roasting brings out natural sweetness.' },
      { name: 'boiled', note: 'Good for soups and mash; some nutrients move into the water.' },
      { name: 'sautéed', note: 'Quick-cooked with a little oil in stir-fries.' },
    ],
    changes: [
      { aspect: 'nutrient availability', text: 'Cooking softens cell walls, so the body can absorb more beta-carotene — especially with a little fat or oil.' },
      { aspect: 'nutrient retention', text: 'Some water-soluble vitamins, like vitamin C, are lost when carrots are boiled for a long time.' },
      { aspect: 'texture', text: 'Raw carrots are hard and crunchy; cooked carrots turn soft and tender.' },
      { aspect: 'flavour', text: 'Cooking, especially roasting, makes carrots taste sweeter.' },
    ],
    rawColor: '#ff8a1f',
    cookedColor: '#e86a10',
    bestWays: ['Raw sticks with a dip for crunch', 'Roasted with a little olive oil for sweetness and beta-carotene', 'Steamed lightly so they stay bright'],
  },
  growing: {
    how: 'Carrots grow from tiny seeds sown straight into loose, stone-free soil. The leafy tops grow above ground while the root swells underground.',
    season: 'A cool-season crop: often sown in spring or late summer and harvested a few months later.',
    partOfPlant: 'The taproot, which stores sugar and water for the plant.',
    funGrowFact: 'Carrots are biennial: in their first year they grow the root, and if left in the ground they flower in their second year with lacy white flower umbrellas.',
  },
  pairings: ['Hummus', 'Ginger', 'Orange', 'Cumin', 'Peas', 'Olive oil'],
  funFacts: [
    'The first farmed carrots were purple and yellow — orange carrots came much later.',
    'Orange carrots were developed in Europe, especially the Netherlands, around the 1600s.',
    'The story that orange carrots were bred to honour William of Orange is a legend, not proven history.',
    "Wild carrot is the same species as garden carrot and is also called Queen Anne's lace.",
    'Carrots give vitamin A for normal eyesight, but the "night vision superpower" idea was spread as a WWII story.',
  ],
  tooMuch:
    'Eating very large amounts of carrots for a long time can turn your skin a bit yellow-orange, especially on the palms. This is called carotenemia — it is harmless and fades when you eat fewer. Variety is the best plan.',
  everyDay:
    'For most people, eating carrots every day is a great habit as part of a varied diet. Everyone is different, though — if carrots give you any reaction, talk to a doctor.',
  allergyNote:
    'Carrot allergy is uncommon. Some people with birch pollen allergy get an itchy mouth from raw carrots (oral allergy syndrome). Anyone with a reaction should talk to a doctor.',
  faqs: [
    {
      q: 'Where do carrots come from?',
      keys: ['#origin', 'where are you from', 'origin', 'native', 'come from', 'birthplace', 'which country'],
      a: "My adventure started in Central Asia, around today's Afghanistan and Iran! That's most likely where people first grew carrots for their roots — though the exact spot isn't known for sure.",
    },
    {
      q: 'What vitamins and nutrients do carrots have?',
      keys: ['#nutrients', 'vitamins', 'nutrients', 'nutrition', 'what is in you', 'healthy'],
      a: "Ooh, I'm loaded with beta-carotene, which your body turns into vitamin A! USDA data shows 100 g of raw carrot has about 835 µg RAE of vitamin A — over 90% of the Daily Value. I've also got fiber, vitamin K and potassium!",
    },
    {
      q: 'What happens if I eat carrots every day?',
      keys: ['#everyday', 'every day', 'daily', 'each day', 'everyday'],
      a: "For most people, a daily carrot is a fantastic habit as part of a varied diet! Just keep exploring other veggies too — and if I ever give you a reaction, check with a doctor, because everyone's different.",
    },
    {
      q: 'Is it better to eat carrots raw or cooked?',
      keys: ['#rawcooked', 'raw or cooked', 'raw', 'cooked', 'better raw', 'cooking changes'],
      a: "Both are awesome! Cooking me — especially with a little oil — helps your body absorb more beta-carotene. Raw carrots keep a bit more vitamin C and give you that amazing crunch!",
    },
    {
      q: 'How do carrots help my body?',
      keys: ['#body', 'help my body', 'good for', 'benefits', 'why eat'],
      a: "The vitamin A your body makes from my beta-carotene is needed for normal vision, a healthy immune system and healthy skin. My fiber helps keep digestion moving, too. Onward, explorer!",
    },
    {
      q: 'Do carrots have fiber?',
      keys: ['#fiber', 'fiber', 'fibre', 'roughage'],
      a: "Yes! I have about 2.8 g of fiber per 100 g, says USDA data. Fiber helps keep digestion regular and feeds the helpful bacteria in your gut.",
    },
    {
      q: 'What is the best way to cook carrots?',
      keys: ['#cook', 'best way to cook', 'how to cook', 'recipe', 'prepare'],
      a: "Roast me with a little olive oil until I'm sweet and golden, or steam me lightly so I stay bright and tender. Or skip the cooking and crunch me raw with hummus — adventure time!",
    },
    {
      q: 'What happens if I eat too many carrots?',
      keys: ['#toomuch', 'too much', 'too many', 'overeat', 'side effects', 'turn orange'],
      a: "If you eat LOTS of carrots for a long time, your skin can turn a little yellow-orange — it's called carotenemia! It's harmless and fades when you eat fewer. Mixing me with other foods is the best plan.",
    },
    {
      q: 'Tell me a fun fact about carrots!',
      keys: ['#funfact', 'fun fact', 'cool fact', 'something interesting', 'trivia'],
      a: "The first farmed carrots were purple and yellow, not orange! Orange carrots were developed in Europe, especially the Netherlands, around the 1600s.",
    },
    {
      q: 'What foods go well with carrots?',
      keys: ['#pairing', 'pair', 'goes well with', 'best friends', 'combine', 'eat with'],
      a: "My travel buddies are hummus, ginger, orange, cumin and peas! A splash of olive oil is great too, because it helps you absorb my beta-carotene.",
    },
    {
      q: 'Is a carrot a fruit or a vegetable?',
      keys: ['#fruitveg', 'fruit or vegetable', 'are you a fruit', 'are you a vegetable', 'fruit', 'root vegetable'],
      a: "I'm a true vegetable! You eat my root — a thick taproot that stores food for my plant. My leafy green tops are edible too!",
    },
    {
      q: 'How do carrots grow?',
      keys: ['#grow', 'how do you grow', 'grow', 'plant', 'garden', 'seeds'],
      a: "I start as a teeny seed in loose soil! My feathery leaves grow up into the sun while my root grows down and swells underground. If you leave me in the ground, I flower in my second year!",
    },
    {
      q: 'What is the history of carrots?',
      keys: ['#history', 'history', 'how old', 'ancient', 'william of orange', 'netherlands', 'dutch'],
      a: "Farmers in Central Asia grew purple and yellow carrots over a thousand years ago, then I travelled through the Middle East into Europe. Dutch farmers made orange carrots popular in the 1600s — the story that they did it for William of Orange is just a legend!",
    },
    {
      q: 'What is the most surprising fact about carrots?',
      keys: ['#surprising', 'surprising', 'weird', 'crazy fact', 'did you know'],
      a: "The pretty wildflower called Queen Anne's lace is actually a wild carrot — the same species as me! Its root is thin and tough, though. What a family adventure!",
    },
    {
      q: 'What colours and varieties of carrots are there?',
      keys: ['#varieties', 'colours', 'colors', 'varieties', 'types', 'kinds', 'purple carrot'],
      a: "Carrots come in orange, purple, yellow, white and red! There are long ones, stubby ones and even little round ones like Paris Market.",
    },
    {
      q: 'How should I store carrots?',
      keys: ['#storage', 'store', 'keep fresh', 'fridge', 'refrigerator'],
      a: "Twist off my leafy tops, then keep me in the fridge in a bag or container — I can stay crunchy for weeks! If I go bendy, I've lost water, but I'm still fine for soups.",
    },
    {
      q: 'Do carrots help you see in the dark?',
      keys: ['#eyes', 'see in the dark', 'night vision', 'eyesight', 'eyes', 'vision'],
      a: "Here's the real story! Your body needs vitamin A for normal vision in dim light, and my beta-carotene helps provide it. But carrots don't give super night vision — that idea was spread in Britain during World War II.",
    },
    {
      q: 'Why are carrots orange?',
      keys: ['#color', 'why orange', 'orange colour', 'orange color', 'beta-carotene'],
      a: "My orange colour comes from beta-carotene, a natural pigment! Purple carrots get their colour from different pigments called anthocyanins.",
    },
    {
      q: 'Are carrots safe for little kids?',
      keys: ['#safety', 'safe', 'choking', 'toddler', 'baby'],
      a: "Absolutely — but raw carrot pieces are hard, so for very young kids they're best cooked soft or grated finely to avoid choking. Safe adventures only!",
    },
  ],
  suggested: [
    'Where do you come from?',
    'Were carrots always orange?',
    'Do carrots help you see in the dark?',
    'Raw or cooked — which is better?',
    'What vitamins do you have?',
    'Tell me a fun fact!',
  ],
  sources: [
    'USDA FoodData Central, SR Legacy FDC #170393 — Carrots, raw (fdc.nal.usda.gov)',
    'NIH Office of Dietary Supplements — Vitamin A and Carotenoids, Vitamin K, Potassium fact sheets (ods.od.nih.gov)',
    'Encyclopaedia Britannica — Carrot',
    'Iorizzo et al. (2013), American Journal of Botany — genetic evidence on carrot domestication in Central Asia',
    'Stolarczyk & Janick (2011), Chronica Horticulturae — "Carrot: History and Iconography"',
    'Smithsonian Magazine / Science History Institute — WWII carrot and night-vision propaganda',
  ],
}
