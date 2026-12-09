import type { VeggieProfile } from '../types'

// Nutrient quantities: USDA FoodData Central, SR Legacy, FDC #170000
// "Onions, raw" (values per 100 g, verified via the FDC API).
// Levels are approximate per 100 g against US FDA Daily Values (excellent >= 20% DV, good 10–19%).
const FDC = "USDA FoodData Central, SR Legacy FDC #170000 'Onions, raw'"

export const profile: VeggieProfile = {
  id: 'onion',
  name: 'Onion',
  charName: 'Oni the Onion',
  emoji: '🧅',
  scientificName: 'Allium cepa',
  family: 'Amaryllis family (Amaryllidaceae), onion genus Allium',
  botanical: {
    isFruit: false,
    partEaten: 'the bulb (layers of thick, modified leaves)',
    explanation:
      'An onion is a vegetable. The bulb is made of thick, juicy layers that are actually modified leaf bases, wrapped around a short stem at the bottom. Its relatives include garlic, leeks, shallots and chives.',
  },
  colors: { main: '#a8457f', accent: '#f2c6dc', bg: '#f8e6f0', ink: '#4a1838' },
  personality: {
    title: 'The Drama Queen of the Kitchen',
    traits: ['dramatic', 'emotional', 'humorous'],
    intro: "I am Oni the Onion — layered, misunderstood, and ALWAYS making someone cry. It's a gift. And a curse!",
    greeting: "Oh! A visitor! I'm Oni the Onion! 🧅 *dabs eyes* Ask me anything — I've got layers!",
    voice: 'dramatic, emotional, theatrical, self-aware humour about layers and making people cry',
    catchphrases: ['Oh, the drama!', "I've got layers!", "Don't cry for me!", '*dabs eyes*', 'What a tearjerker!'],
    signatureAction: 'cry',
    expression: 'dramatic',
  },
  origin: {
    region: 'Central and Southwest Asia (exact origin unknown)',
    lat: 38,
    lon: 65,
    certainty: 'debated',
    note:
      'Onions have been grown for so long that their wild ancestor is unknown and no truly wild onions exist today. Most experts think they were first grown somewhere in Central or Southwest Asia, thousands of years ago, but this is debated.',
    spread: [
      { label: 'Central / Southwest Asia', lat: 38, lon: 65, era: 'thousands of years ago' },
      { label: 'Ancient Egypt', lat: 26, lon: 32, era: 'thousands of years ago' },
      { label: 'Ancient Greece and Rome', lat: 41.9, lon: 12.5, era: 'over 2,000 years ago' },
      { label: 'Northern Europe', lat: 50, lon: 5, era: 'Middle Ages' },
      { label: 'The Americas (with European ships)', lat: 19, lon: -70, era: 'late 1400s–1500s' },
      { label: 'India and China (now the biggest growers)', lat: 22, lon: 79, era: 'today' },
    ],
  },
  history: [
    {
      era: 'Thousands of years ago',
      title: 'A mystery beginning',
      text: 'People in Central or Southwest Asia probably began growing onions long ago. Their wild ancestor has never been found!',
      scene: 'wild',
      certainty: 'debated',
    },
    {
      era: 'Ancient Egypt',
      title: 'Fit for a pharaoh',
      text: 'Egyptians painted onions in tomb art and placed them in burials. Pharaoh Ramesses IV was mummified with small onions in his eye sockets!',
      scene: 'ancient-garden',
      certainty: 'established',
    },
    {
      era: 'Over 2,000 years ago',
      title: 'Greek and Roman kitchens',
      text: 'Ancient Greeks and Romans ate onions, and the Romans helped spread them across their empire in Europe.',
      scene: 'market',
      certainty: 'likely',
    },
    {
      era: 'Middle Ages',
      title: 'Everyday food',
      text: 'Onions became a cheap, long-keeping everyday food across Europe, eaten by rich and poor alike.',
      scene: 'farm',
      certainty: 'likely',
    },
    {
      era: 'Late 1400s–1500s',
      title: 'To the Americas',
      text: 'European sailors carried onions across the Atlantic, and they were soon planted in the Americas.',
      scene: 'voyage',
      certainty: 'likely',
    },
    {
      era: 'Today',
      title: 'Cooked almost everywhere',
      text: 'Onions are used in cuisines all over the world. India and China grow the most.',
      scene: 'modern',
      certainty: 'established',
    },
  ],
  cultures: [
    'India: onions fried golden as the base of many curries, and raw in salads.',
    'France: French onion soup, made with slowly caramelised onions.',
    'Mexico: raw onion and coriander on tacos and in salsas.',
    'Middle East and Mediterranean: onions in stews, salads and stuffed vegetables.',
  ],
  varieties:
    'Onions come in yellow (the most common), red and white, plus mild "sweet" onions like Vidalia, small shallots, and green onions (scallions) picked young. Some modern varieties are even bred to make you cry less.',
  nutrients: [
    {
      name: 'Vitamin C',
      group: 'vitamin',
      level: 'contains',
      amount: { value: '7.4 mg', per: '100 g raw', source: FDC },
      role: 'Vitamin C helps the body make collagen (for skin and healing), supports the immune system and helps absorb iron from plant foods.',
      color: '#ffb02e',
    },
    {
      name: 'Vitamin B6',
      group: 'vitamin',
      level: 'contains',
      amount: { value: '0.12 mg', per: '100 g raw', source: FDC },
      role: 'Vitamin B6 helps the body use energy from food and helps the brain and nervous system work normally.',
      color: '#ff7ab6',
    },
    {
      name: 'Fiber (including fructans)',
      group: 'fiber',
      level: 'contains',
      amount: { value: '1.7 g', per: '100 g raw', source: FDC },
      role: 'Fiber helps keep digestion regular. Onions contain fructans, a type of fiber that feeds helpful gut bacteria.',
      color: '#c58b4a',
    },
    {
      name: 'Folate',
      group: 'vitamin',
      level: 'contains',
      amount: { value: '19 µg', per: '100 g raw', source: FDC },
      role: 'Folate (vitamin B9) helps the body make DNA and new cells, including red blood cells.',
      color: '#7ed957',
    },
    {
      name: 'Quercetin',
      group: 'phytonutrient',
      level: 'contains',
      role: 'Quercetin is a natural plant pigment (a flavonoid) found in onions, especially in red and yellow ones. Scientists study it as an antioxidant.',
      color: '#d36fb0',
    },
  ],
  nutrientSummary:
    'Onions are about 89% water and are mostly eaten in small amounts to add flavour. They contain a little vitamin C, vitamin B6, folate and fiber (including fructans), plus natural plant compounds like quercetin and the sulfur compounds that give them their sharp taste.',
  cooking: {
    methods: [
      { name: 'raw', note: 'Sharp and crunchy in salads, salsas and on burgers.' },
      { name: 'sautéed', note: 'Softened in oil as the flavour base of countless dishes.' },
      { name: 'roasted', note: 'Roasted wedges turn soft and sweet.' },
      { name: 'fried', note: 'Crispy fried onions — tasty but oily, so best as a topping.' },
      { name: 'baked', note: 'Baked whole until tender and sweet.' },
    ],
    changes: [
      { aspect: 'flavour', text: 'Cooking breaks down the sharp sulfur compounds and browns the natural sugars, so cooked onions taste sweet and mellow.' },
      { aspect: 'texture', text: 'Raw onions are crisp; slowly cooked onions become soft and jammy (caramelised).' },
      { aspect: 'nutrient retention', text: 'Some vitamin C is lost when onions are cooked, especially in water.' },
      { aspect: 'digestibility', text: 'Some people find cooked onions easier on the stomach than raw ones.' },
    ],
    rawColor: '#f3e3ec',
    cookedColor: '#c98a3e',
    bestWays: ['Slowly caramelised for sweetness', 'Thinly sliced raw in salads', 'Sautéed as the base of soups, sauces and curries'],
  },
  growing: {
    how: 'Onions grow from seeds or from small bulbs called "sets". Green leaves grow up, and the bulb swells at the base, just at the soil surface.',
    season: 'Usually planted in cool weather; the bulb forms as days get longer, and onions are harvested when their tops flop over.',
    partOfPlant: 'The bulb — layers of thick, modified leaf bases around a short stem.',
    funGrowFact: 'Onions use day length as a signal to make bulbs! "Short-day" and "long-day" varieties are grown in different parts of the world.',
  },
  pairings: ['Garlic', 'Tomato', 'Potato', 'Cheese', 'Peppers', 'Lentils'],
  funFacts: [
    'Cutting an onion releases a gas called syn-propanethial-S-oxide that makes your eyes water.',
    'Pharaoh Ramesses IV was mummified with small onions in his eye sockets.',
    'The onion bulb is made of layers of modified leaves.',
    'No truly wild onions are known today — their wild ancestor is a mystery.',
    'Some onion varieties are bred to make people cry less.',
  ],
  tooMuch:
    'Onions are healthy, but large amounts can cause gas, bloating or heartburn for some people, partly because of fructans (a type of fiber). They also cause onion breath! Eat them as part of a varied diet.',
  everyDay:
    'For most people, eating onions every day is completely fine — many cuisines use them daily. Everyone is different, though: if onions upset your stomach, eat less and talk to a doctor or registered dietitian.',
  allergyNote:
    'Onion allergy is rare, but onions can upset the stomach of people who are sensitive to fructans. Anyone with a reaction should talk to a doctor.',
  faqs: [
    {
      q: 'Where do onions come from?',
      keys: ['#origin', 'where are you from', 'origin', 'native', 'come from', 'birthplace', 'which country'],
      a: "Ah, my origins are shrouded in MYSTERY! Most experts think onions were first grown in Central or Southwest Asia thousands of years ago — but my wild ancestor has never been found. *dramatic sigh*",
    },
    {
      q: 'What vitamins and nutrients do onions have?',
      keys: ['#nutrients', 'vitamins', 'nutrients', 'nutrition', 'what is in you', 'healthy'],
      a: "I'm not a vitamin superstar, darling — I'm a flavour superstar! I have a little vitamin C (about 7.4 mg per 100 g, says USDA data), vitamin B6, folate and fiber, plus plant compounds like quercetin.",
    },
    {
      q: 'What happens if I eat onions every day?',
      keys: ['#everyday', 'every day', 'daily', 'each day', 'everyday'],
      a: "For most people, daily onions are perfectly fine — half the world's kitchens use me every day! But if I upset your tummy, eat less of me and check with a doctor or dietitian. Everyone is different!",
    },
    {
      q: 'Is it better to eat onions raw or cooked?',
      keys: ['#rawcooked', 'raw or cooked', 'raw', 'cooked', 'better raw', 'cooking changes'],
      a: "Both versions of me are fabulous! Raw, I'm sharp and crunchy and keep a bit more vitamin C. Cooked, my sharp sulfur compounds break down and I turn sweet and mellow — a total transformation!",
    },
    {
      q: 'How do onions help my body?',
      keys: ['#body', 'help my body', 'good for', 'benefits', 'why eat'],
      a: "My fructans are a type of fiber that feeds the helpful bacteria in your gut. I also bring a little vitamin C, B6 and folate — and I make healthy food taste amazing, which is my true calling!",
    },
    {
      q: 'Do onions have fiber?',
      keys: ['#fiber', 'fiber', 'fibre', 'roughage', 'prebiotic'],
      a: "Yes! About 1.7 g per 100 g, according to USDA data. Some of it is fructans, which feed your helpful gut bacteria — though they can make some people a little gassy. How embarrassing!",
    },
    {
      q: 'What is the best way to cook onions?',
      keys: ['#cook', 'best way to cook', 'how to cook', 'recipe', 'prepare', 'caramelise', 'caramelize'],
      a: "Cook me low and slow until I'm golden and jammy — caramelised onions are my most glamorous look! Or slice me thin and raw into a salad for drama and crunch.",
    },
    {
      q: 'What happens if I eat too many onions?',
      keys: ['#toomuch', 'too much', 'too many', 'overeat', 'side effects', 'gas', 'breath'],
      a: "Too much of me can cause gas, bloating or heartburn for some people — and, tragically, onion breath! Enjoy me as part of a varied diet.",
    },
    {
      q: 'Tell me a fun fact about onions!',
      keys: ['#funfact', 'fun fact', 'cool fact', 'something interesting', 'trivia'],
      a: "Pharaoh Ramesses IV of ancient Egypt was mummified with small onions in his eye sockets! Even in ancient times, I was part of the drama.",
    },
    {
      q: 'What foods go well with onions?',
      keys: ['#pairing', 'pair', 'goes well with', 'best friends', 'combine', 'eat with'],
      a: "My co-stars: garlic, tomato, potato, cheese, peppers and lentils. Honestly, I'm the opening act of half the recipes on Earth!",
    },
    {
      q: 'Is an onion a fruit or a vegetable?',
      keys: ['#fruitveg', 'fruit or vegetable', 'are you a fruit', 'are you a vegetable', 'fruit', 'bulb'],
      a: "I'm a vegetable! You eat my bulb, and my layers are actually thick, modified leaves wrapped around a short stem. So yes — I really do have layers!",
    },
    {
      q: 'How do onions grow?',
      keys: ['#grow', 'how do you grow', 'grow', 'plant', 'garden', 'seeds'],
      a: "I grow from a seed or a little bulb called a 'set'. My green leaves shoot up, and my bulb swells as the days get longer. When my tops flop over dramatically, I'm ready to harvest!",
    },
    {
      q: 'What is the history of onions?',
      keys: ['#history', 'history', 'how old', 'ancient', 'egypt', 'pharaoh'],
      a: "I have been on the world stage for thousands of years! Ancient Egyptians put me in tomb art and burials, Greeks and Romans ate me, and European sailors carried me to the Americas.",
    },
    {
      q: 'What is the most surprising fact about onions?',
      keys: ['#surprising', 'surprising', 'weird', 'crazy fact', 'did you know'],
      a: "No truly wild onions exist today — people have grown me for so long that my wild ancestor has vanished from the record. I'm a living mystery!",
    },
    {
      q: 'What colours and varieties of onions are there?',
      keys: ['#varieties', 'colours', 'colors', 'varieties', 'types', 'kinds', 'red onion', 'shallot'],
      a: "We come in yellow, red and white, plus mild sweet onions like Vidalia, tiny shallots and green onions (scallions). Some new varieties are even bred to make you cry less!",
    },
    {
      q: 'How should I store onions?',
      keys: ['#storage', 'store', 'keep fresh', 'fridge', 'refrigerator'],
      a: "Keep whole onions somewhere cool, dry, dark and airy — not in a plastic bag. Once I'm cut, wrap me up and put me in the fridge. Green onions belong in the fridge too!",
    },
    {
      q: 'Why do onions make you cry?',
      keys: ['#tears', 'cry', 'tears', 'eyes water', 'why do you make me cry', 'crying'],
      a: "*sniff* When you cut me, my cells break and an enzyme makes a gas called syn-propanethial-S-oxide. It floats up and irritates your eyes, so they make tears to wash it away. It's not personal — it's chemistry!",
    },
    {
      q: 'How can I cut onions without crying?',
      keys: ['#tips', 'without crying', 'stop crying', 'tips', 'how to not cry'],
      a: "Chill me in the fridge first, use a very sharp knife (it crushes fewer cells) and cut in a well-ventilated spot. Fewer tears for everyone!",
    },
    {
      q: 'Can dogs and cats eat onions?',
      keys: ['#safety', 'dog', 'cat', 'pet', 'pets', 'safe for dogs', 'toxic'],
      a: "No — and I'm SERIOUS about this! Onions (raw, cooked or powdered) are toxic to dogs and cats and can damage their red blood cells. Never share me with your pets.",
    },
  ],
  suggested: [
    'Why do you make me cry?',
    'Where do you come from?',
    'Raw or cooked — which is better?',
    'Can dogs eat onions?',
    'Tell me a fun fact!',
    'Are you a fruit or a vegetable?',
  ],
  sources: [
    'USDA FoodData Central, SR Legacy FDC #170000 — Onions, raw (fdc.nal.usda.gov)',
    'NIH Office of Dietary Supplements — Vitamin C, Vitamin B6, Folate fact sheets (ods.od.nih.gov)',
    'Encyclopaedia Britannica — Onion',
    'Imai et al. (2002), Nature — "An onion enzyme that makes the eyes water" (lachrymatory-factor synthase)',
    'National Onion Association — onion history and storage',
    'ASPCA Animal Poison Control — onions are toxic to dogs and cats',
    'FAOSTAT — world onion production',
  ],
}
