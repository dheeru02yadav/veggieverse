import type { VeggieProfile } from '../types'

// Nutrient quantities: USDA FoodData Central, SR Legacy, FDC #168462
// "Spinach, raw" (values per 100 g, verified via the FDC API).
// Levels are approximate per 100 g against US FDA Daily Values (excellent >= 20% DV, good 10–19%).
const FDC = "USDA FoodData Central, SR Legacy FDC #168462 'Spinach, raw'"

export const profile: VeggieProfile = {
  id: 'spinach',
  name: 'Spinach',
  charName: 'Spina the Spinach',
  emoji: '🥬',
  scientificName: 'Spinacia oleracea',
  family: 'Amaranth family (Amaranthaceae)',
  botanical: {
    isFruit: false,
    partEaten: 'the leaves (and tender stems)',
    explanation:
      'Spinach is a true leafy vegetable — we eat its leaves, not a fruit or a root. It belongs to the amaranth family, together with beets, chard and quinoa.',
  },
  colors: { main: '#2f8f3a', accent: '#8fd16a', bg: '#e3f5dc', ink: '#13381a' },
  personality: {
    title: 'The Gentle Gardener',
    traits: ['gentle', 'helpful', 'nature-loving'],
    intro: "I'm Spina the Spinach — a soft, leafy friend who loves sunshine, cool mornings and helping you learn.",
    greeting: "Hi there! I'm Spina the Spinach! 🥬 Curious about me? Ask me anything!",
    voice: 'gentle, warm, encouraging, nature imagery (leaves, sunshine, gardens), calm and kind',
    catchphrases: ['Leaf it to me!', 'What a lovely question.', 'Let me unfold that for you.', 'Grow gently!', 'Stay green and kind!'],
    signatureAction: 'wave',
    expression: 'smile',
  },
  origin: {
    region: 'Ancient Persia (modern Iran and nearby Central/West Asia)',
    lat: 32,
    lon: 53,
    certainty: 'likely',
    note:
      'Most historians think spinach was first grown in ancient Persia (around modern Iran). The exact place and time are not certain, because early records are rare and its wild relatives grow across West and Central Asia.',
    spread: [
      { label: 'Persia (Iran)', lat: 32, lon: 53, era: 'ancient times' },
      { label: 'Nepal', lat: 28, lon: 84, era: 'by the 600s CE' },
      { label: 'China', lat: 34, lon: 108, era: 'around the 600s CE' },
      { label: 'Moorish Spain', lat: 37.4, lon: -4.8, era: 'Middle Ages' },
      { label: 'England and the rest of Europe', lat: 51.5, lon: -0.1, era: 'later Middle Ages' },
      { label: 'The Americas', lat: 39, lon: -77, era: 'after the 1500s' },
    ],
  },
  history: [
    {
      era: 'Ancient times',
      title: 'Leaves of Persia',
      text: 'Spinach was most likely first grown in ancient Persia. Our word "spinach" traces back to an old Persian name for the plant.',
      scene: 'ancient-garden',
      certainty: 'likely',
    },
    {
      era: 'Around the 600s CE',
      title: 'A royal gift to China',
      text: 'Chinese records say spinach arrived in China around the 600s, sent as a gift from Nepal. In Chinese it was called the "Persian vegetable".',
      scene: 'voyage',
      certainty: 'likely',
    },
    {
      era: 'Middle Ages',
      title: 'Into Spain and Europe',
      text: 'The Moors brought spinach to Spain, and from there it spread across Europe. It was popular because it grows in cool spring weather when few other greens are ready.',
      scene: 'market',
      certainty: 'established',
    },
    {
      era: '1930s',
      title: 'Popeye power',
      text: 'The cartoon sailor Popeye, who gained super strength from canned spinach, helped make spinach popular with children in the USA.',
      scene: 'farm',
      certainty: 'established',
    },
    {
      era: 'Today',
      title: 'Baby leaves everywhere',
      text: 'Spinach is grown all over the world, and China grows by far the most. Bags of tender baby spinach are now a salad favourite.',
      scene: 'modern',
      certainty: 'established',
    },
  ],
  cultures: [
    'India: palak paneer and palak dal, with spinach cooked into a smooth sauce.',
    'Greece: spanakopita, a flaky pie filled with spinach and feta cheese.',
    'Italy and France: dishes "alla fiorentina" / "à la florentine" are made with spinach.',
    'East Asia: quickly blanched or stir-fried spinach with sesame or garlic.',
  ],
  varieties:
    'Spinach comes in savoy (very crinkly leaves), semi-savoy and flat, smooth-leaf types. Farmers also pick young plants early as tender "baby spinach". Some varieties have reddish stems.',
  nutrients: [
    {
      name: 'Vitamin K',
      group: 'vitamin',
      level: 'excellent source',
      amount: { value: '482.9 µg', per: '100 g raw', source: FDC },
      role: 'Vitamin K helps blood clot normally and plays a part in healthy bones.',
      color: '#3fae49',
    },
    {
      name: 'Vitamin A (from beta-carotene)',
      group: 'vitamin',
      level: 'excellent source',
      amount: { value: '469 µg RAE', per: '100 g raw', source: FDC },
      role: 'The body turns beta-carotene into vitamin A, which helps eyes see in dim light and supports the immune system and skin.',
      color: '#ff9a1f',
    },
    {
      name: 'Folate',
      group: 'vitamin',
      level: 'excellent source',
      amount: { value: '194 µg', per: '100 g raw', source: FDC },
      role: 'Folate (vitamin B9) helps the body make DNA and new cells, including red blood cells.',
      color: '#7ed957',
    },
    {
      name: 'Vitamin C',
      group: 'vitamin',
      level: 'excellent source',
      amount: { value: '28.1 mg', per: '100 g raw', source: FDC },
      role: 'Vitamin C helps the body make collagen, supports the immune system and helps absorb iron from plant foods.',
      color: '#ffb02e',
    },
    {
      name: 'Iron',
      group: 'mineral',
      level: 'good source',
      amount: { value: '2.71 mg', per: '100 g raw', source: FDC },
      role: 'Iron helps red blood cells carry oxygen around the body. Spinach has plant (non-heme) iron, which the body absorbs less easily, partly because of natural oxalates.',
      color: '#b5523b',
    },
    {
      name: 'Magnesium',
      group: 'mineral',
      level: 'good source',
      amount: { value: '79 mg', per: '100 g raw', source: FDC },
      role: 'Magnesium helps muscles and nerves work, keeps the heartbeat steady and helps build bones.',
      color: '#9b6bff',
    },
  ],
  nutrientSummary:
    'Spinach is low in calories and about 91% water, but rich in vitamin K, vitamin A (from beta-carotene), folate and vitamin C. It also has iron, magnesium, potassium and some fiber — though its natural oxalates mean the body absorbs only part of its iron and calcium.',
  cooking: {
    methods: [
      { name: 'raw', note: 'Tender baby leaves in salads and smoothies — keeps the most vitamin C and folate.' },
      { name: 'steamed', note: 'Gently wilted in a few minutes; loses less vitamin C than boiling.' },
      { name: 'boiled', note: 'Quick blanching lowers oxalates, which leach into the water (along with some vitamins).' },
      { name: 'sautéed', note: 'Wilted with a little oil and garlic.' },
      { name: 'baked', note: 'Folded into pies, lasagne or omelettes.' },
    ],
    changes: [
      { aspect: 'texture', text: 'Spinach shrinks dramatically when cooked — a big pile of leaves wilts into a small spoonful.' },
      { aspect: 'nutrient retention', text: 'Heat and water reduce some vitamin C and folate, especially with long boiling.' },
      { aspect: 'nutrient availability', text: 'Boiling or blanching lowers oxalates, which can make some minerals a little easier to absorb. And because cooked spinach is so compact, a cooked portion contains many more leaves — and more minerals — than the same spoonful of raw.' },
      { aspect: 'flavour', text: 'Cooking softens the slightly bitter, "squeaky" feeling some people notice from raw spinach.' },
    ],
    rawColor: '#2f8f3a',
    cookedColor: '#1f5e26',
    bestWays: ['Raw baby leaves in a salad for vitamin C and folate', 'Quickly steamed or blanched', 'Sautéed with garlic and a squeeze of lemon'],
  },
  growing: {
    how: 'Spinach grows from seed into a low rosette of leaves. Farmers pick the leaves or cut the whole plant before it flowers.',
    season: 'A cool-season crop: best in spring and autumn. It can handle light frost.',
    partOfPlant: 'The leaves.',
    funGrowFact: 'When days get long and hot, spinach "bolts" — it shoots up a flower stalk and the leaves turn bitter. That is why gardeners grow it in cool weather.',
  },
  pairings: ['Garlic', 'Lemon', 'Eggs', 'Paneer or feta cheese', 'Chickpeas', 'Strawberries (in salads)'],
  funFacts: [
    'The cartoon sailor Popeye helped make spinach popular with kids in the USA in the 1930s.',
    'A famous story says a misplaced decimal point made spinach look ten times richer in iron — but historians have found that story is itself mostly a myth!',
    'Spinach plants are usually either male or female.',
    'Spinach is related to beets, chard and quinoa.',
    'A big bag of fresh spinach can wilt down to just a small bowlful when cooked.',
  ],
  tooMuch:
    'Spinach is very healthy, but it is high in oxalates, so people who are prone to kidney stones may be advised by their doctor to limit high-oxalate foods. It is also very high in vitamin K, which matters for people taking certain blood-thinning medicines. For most people, the best plan is to enjoy spinach along with lots of other vegetables.',
  everyDay:
    'For most people, eating spinach every day is a healthy habit as part of a varied diet. People on blood thinners such as warfarin, or with a history of kidney stones, should ask their doctor or a registered dietitian — everyone\'s needs differ.',
  faqs: [
    {
      q: 'Where does spinach come from?',
      keys: ['#origin', 'where are you from', 'origin', 'native', 'come from', 'birthplace', 'which country', 'persia'],
      a: "My roots go back to ancient Persia — around modern Iran. Historians think I was first grown there, though early records are rare, so nobody knows the exact spot.",
    },
    {
      q: 'What vitamins and nutrients does spinach have?',
      keys: ['#nutrients', 'vitamins', 'nutrients', 'nutrition', 'what is in you', 'healthy'],
      a: "Let me unfold that for you: I'm rich in vitamin K, vitamin A (from beta-carotene), folate and vitamin C, and I also have iron and magnesium. USDA data shows 100 g of raw spinach has about 483 µg of vitamin K — that's a lot of leafy goodness!",
    },
    {
      q: 'What happens if I eat spinach every day?',
      keys: ['#everyday', 'every day', 'daily', 'each day', 'everyday'],
      a: "For most people, a daily handful of me is a lovely habit as part of a varied diet. If you take a blood thinner or have had kidney stones, please check with a doctor or dietitian first — everyone's needs differ.",
    },
    {
      q: 'Is it better to eat spinach raw or cooked?',
      keys: ['#rawcooked', 'raw or cooked', 'raw', 'cooked', 'better raw', 'cooking changes'],
      a: "Both are good in different ways! Raw leaves keep more vitamin C and folate. Cooking — especially quick boiling — lowers my oxalates, which can help with some minerals, and because I shrink so much, a cooked spoonful holds many more leaves.",
    },
    {
      q: 'How does spinach help my body?',
      keys: ['#body', 'help my body', 'good for', 'benefits', 'why eat'],
      a: "My vitamin K helps your blood clot normally, vitamin A helps your eyes see in dim light, and folate helps your body make new cells. Magnesium helps your muscles and nerves work — like sunshine for your insides!",
    },
    {
      q: 'Does spinach have fiber?',
      keys: ['#fiber', 'fiber', 'fibre', 'roughage'],
      a: "I do — about 2.2 g per 100 g raw, according to USDA data. Fiber helps keep digestion regular and feeds the helpful bacteria in your gut.",
    },
    {
      q: 'What is the best way to cook spinach?',
      keys: ['#cook', 'best way to cook', 'how to cook', 'recipe', 'prepare'],
      a: "Gently, please! Wilt me for a minute or two with garlic and a little oil, steam me briefly, or fold me into an omelette. A squeeze of lemon at the end is lovely.",
    },
    {
      q: 'What happens if I eat too much spinach?',
      keys: ['#toomuch', 'too much', 'too many', 'overeat', 'side effects', 'kidney stones'],
      a: "I'm high in oxalates, so people prone to kidney stones may be told by their doctor to go easy on me. I'm also very high in vitamin K, which matters for some blood-thinning medicines. For most people, enjoying me with lots of other veggies is perfect.",
    },
    {
      q: 'Tell me a fun fact about spinach!',
      keys: ['#funfact', 'fun fact', 'cool fact', 'something interesting', 'trivia', 'popeye'],
      a: "The cartoon sailor Popeye ate canned spinach for super strength, and he helped make me popular with kids in the USA in the 1930s! I can't give you instant muscles, though — that part is cartoon magic.",
    },
    {
      q: 'What foods go well with spinach?',
      keys: ['#pairing', 'pair', 'goes well with', 'best friends', 'combine', 'eat with'],
      a: "I love garlic, lemon, eggs, paneer or feta, and chickpeas. Foods rich in vitamin C, like lemon or peppers, also help your body absorb the iron in my leaves.",
    },
    {
      q: 'Is spinach a fruit or a vegetable?',
      keys: ['#fruitveg', 'fruit or vegetable', 'are you a fruit', 'are you a vegetable', 'fruit', 'leaf'],
      a: "I'm a true vegetable — you eat my leaves! I'm in the amaranth family, so beets, chard and quinoa are my cousins.",
    },
    {
      q: 'How does spinach grow?',
      keys: ['#grow', 'how do you grow', 'grow', 'plant', 'garden', 'seeds'],
      a: "I grow from small seeds into a low rosette of leaves. I love cool spring and autumn weather, and I can even handle a light frost.",
    },
    {
      q: 'What is the history of spinach?',
      keys: ['#history', 'history', 'how old', 'ancient', 'china', 'europe'],
      a: "I started out in ancient Persia. Around the 600s I travelled to China as a gift from Nepal, and in the Middle Ages the Moors brought me to Spain, where I spread across Europe.",
    },
    {
      q: 'What is the most surprising fact about spinach?',
      keys: ['#surprising', 'surprising', 'weird', 'crazy fact', 'did you know', 'decimal', 'myth'],
      a: "There's a famous story that a misplaced decimal point made my iron look ten times bigger. But historians found that story is itself mostly a myth — a myth about a myth! Nature is full of surprises.",
    },
    {
      q: 'What kinds of spinach are there?',
      keys: ['#varieties', 'colours', 'colors', 'varieties', 'types', 'kinds', 'baby spinach'],
      a: "There's savoy spinach with crinkly leaves, flat smooth-leaf spinach, semi-savoy in between, and tender baby spinach picked young. Some kinds even have pretty reddish stems.",
    },
    {
      q: 'How should I store spinach?',
      keys: ['#storage', 'store', 'keep fresh', 'fridge', 'refrigerator'],
      a: "Keep me in the fridge, dry, in a bag or container, and enjoy me within several days. Wash my leaves well just before eating — I grow close to the soil.",
    },
    {
      q: 'Does spinach have a lot of iron?',
      keys: ['#iron', 'iron', 'strong', 'blood', 'anemia'],
      a: "I contain iron — about 2.71 mg per 100 g raw, says USDA data — but it's plant (non-heme) iron, and my oxalates hold onto some of it, so your body absorbs only part. Eating me with vitamin C foods like peppers or lemon helps!",
    },
    {
      q: 'Is spinach safe with blood thinners?',
      keys: ['#safety', 'blood thinner', 'warfarin', 'medicine', 'medication', 'safe'],
      a: "I'm very high in vitamin K, which affects how some blood thinners such as warfarin work. People on those medicines are usually advised to keep their vitamin K intake steady — they should always follow their doctor's advice.",
    },
    {
      q: 'Does spinach have calcium?',
      keys: ['#calcium', 'calcium', 'bones', 'milk'],
      a: "I do contain calcium, but my natural oxalates bind most of it, so your body absorbs only a small part. Other foods are better calcium sources — I'm better at vitamin K!",
    },
  ],
  suggested: [
    'Where do you come from?',
    'Do you really have lots of iron?',
    'Raw or cooked — which is better?',
    'What vitamins do you have?',
    'Tell me a fun fact!',
    'What happens if I eat you every day?',
  ],
  sources: [
    'USDA FoodData Central, SR Legacy FDC #168462 — Spinach, raw (fdc.nal.usda.gov)',
    'NIH Office of Dietary Supplements — Vitamin K, Vitamin A, Folate, Iron, Magnesium fact sheets (ods.od.nih.gov)',
    'Encyclopaedia Britannica — Spinach',
    'Sutton, M. (2010), "Spinach, Iron and Popeye: Ironic lessons from biochemistry and history", Internet Journal of Criminology',
    'Harvard T.H. Chan School of Public Health — oxalate and kidney stones',
    'FAOSTAT — world spinach production',
  ],
}
