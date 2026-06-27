// 591 real item IDs from RE + emoji mapping for visual display
// Full set extracted from level JSONs via UnityPy

export const ITEM_EMOJI: Record<string, string> = {
  // Fruits
  new_apple: '🍎', new_apple1: '🍏', new_apple2: '🍎', new_apple3: '🍎', new_apple4: '🍏',
  new_banana: '🍌', new_grape: '🍇', new_watermelon: '🍉', new_cherry: '🍒',
  new_kiwi: '🥝', new_lemon: '🍋', new_orange: '🍊', new_pumpkin: '🎃',
  new_tomato: '🍅', new_pea: '🫛', new_carrot: '🥕', new_garlic: '🧄',
  new_onion: '🧅', new_acorn: '🌰', new_yam: '🍠', new_corn: '🌽',
  // Food
  new_pizza: '🍕', new_hamburger: '🍔', new_hotdog: '🌭', new_taco: '🌮',
  new_bread: '🍞', new_croissant: '🥐', new_pretzel: '🥨', new_donut: '🍩',
  new_donut1: '🍩', new_donut2: '🍩', new_donut3: '🍩', new_cake: '🎂',
  new_cupCake: '🧁', new_icecream: '🍦', new_icecream2: '🍨', new_icecream3: '🍧',
  new_waffle: '🧇', new_pancakes: '🥞', new_egg: '🥚', new_friedEgg: '🍳',
  new_cheese: '🧀', new_bacon: '🥓', new_ham: '🍖', new_chickenLeg: '🍗',
  new_sandwich: '🥪', new_ramen: '🍜', new_bolognese: '🍝', new_sushi: '🍣',
  new_cookie: '🍪', new_candy: '🍬', new_candy1: '🍭', new_lollipop: '🍭',
  new_chocolate: '🍫', new_honeyJar: '🍯', new_honey: '🍯',
  // Drinks
  new_juice: '🧃', new_can: '🥫', new_can1: '🥫', new_can2: '🥫',
  new_milk: '🥛', new_tea: '🍵', new_cup: '☕', new_smoothie: '🥤',
  // Animals
  new_cat: '🐱', new_dog: '🐶', new_rabbit: '🐰', new_panda: '🐼',
  new_monkey: '🐵', new_elephant: '🐘', new_giraffe: '🦒', new_lion: '🦁',
  new_tiger: '🐯', new_hippo: '🦛', new_cow: '🐄', new_pig: '🐷',
  new_horse: '🐴', new_frog: '🐸', new_duck: '🦆', new_owl: '🦉',
  new_eagle: '🦅', new_fish: '🐟', new_fish1: '🐠', new_fish2: '🐡',
  new_shark: '🦈', new_whale: '🐳', new_octopus: '🐙', new_lobster: '🦞',
  new_butterfly: '🦋', new_butterfly1: '🦋', new_ladybug: '🐞',
  new_bee1: '🐝', new_dinosaur: '🦕', new_dinosaurEgg: '🥚',
  new_fox: '🦊', new_wolf: '🐺', new_bear: '🐻', new_bunny: '🐇',
  new_zebra: '🦓', new_crocodile: '🐊', new_turtle1: '🐢',
  // Objects
  new_book: '📚', new_book1: '📖', new_book2: '📙', new_book3: '📘',
  new_backpack: '🎒', new_backpack1: '🎒', new_airplane: '✈️', new_airplane1: '🛩️',
  new_car: '🚗', new_car1: '🏎️', new_ship: '🚢', new_rocket: '🚀',
  new_bicycle: '🚲', new_scooter: '🛴', new_balloon: '🎈', new_balloon2: '🎈',
  new_giftbox: '🎁', new_giftbox2: '🎁', new_star: '⭐', new_moon: '🌙',
  new_earth: '🌍', new_planet: '🪐', new_ufo: '🛸', new_cloud: '☁️',
  new_ball: '⚽', new_ball1: '🏀', new_ball2: '🎾', new_basketball: '🏀',
  new_guitar: '🎸', new_piano: '🎹', new_drum: '🥁', new_trumpet: '🎺',
  new_radio: '📻', new_note: '🎵', new_diamond1: '💎', new_diamond2: '💎',
  new_key: '🔑', new_lock: '🔒', new_ring: '💍', new_crown: '👑',
  new_pencil: '✏️', new_pen: '🖊️', new_ink: '🖋️', new_scissors: '✂️',
  new_magnifyingGlass: '🔍', new_microscope: '🔬', new_telescope: '🔭',
  new_rocket1: '🚀', new_lamp: '💡', new_candle: '🕯️', new_bell: '🔔',
  new_letter: '✉️', new_newspaper: '📰', new_scroll: '📜',
  new_dice: '🎲', new_chess: '♟️', new_gamepad: '🎮', new_joystick: '🕹️',
  new_hat: '🎩', new_cylinderHat1: '🎩', new_umbrella: '☂️',
  new_bucket: '🪣', new_wood: '🪵', new_log: '🪵', new_leaf: '🍃',
  new_tree: '🌲', new_flower: '🌸', new_rose: '🌹', new_fan: '🪭',
  new_jar: '🫙', new_ink1: '🖋️', new_house: '🏠', new_castle: '🏰',
  new_globe: '🌐', new_ice: '🧊', new_snowflake: '❄️',
  new_exclamationMark: '❗', new_questionMark: '❓',
  // Hats/Costumes
  new_astronautHelmet1: '👨‍🚀', new_firefighterHat1: '🪖', new_chefHat1: '👨‍🍳',
  new_detectiveHat1: '🕵️', new_beerHat1: '🎩',
  // Gems/special
  new_potionBlue: '🧪', new_potionRed: '🧪', new_pearl: '🫧',
  // Text characters
  new_textA: '🅰️', new_textB: '🅱️', new_textO: '🅾️',
  new_number1: '1️⃣', new_number2: '2️⃣', new_number3: '3️⃣', new_number7: '7️⃣',
};

// Default emoji for unmapped items
export const getEmoji = (id: string): string => {
  if (ITEM_EMOJI[id]) return ITEM_EMOJI[id];
  // Fallback by category
  if (id.startsWith('new_candy')) return '🍬';
  if (id.startsWith('new_donut')) return '🍩';
  if (id.startsWith('new_apple')) return '🍎';
  if (id.startsWith('new_banana')) return '🍌';
  if (id.startsWith('new_balloon')) return '🎈';
  if (id.startsWith('new_car')) return '🚗';
  if (id.startsWith('new_book')) return '📖';
  if (id.startsWith('new_backpack')) return '🎒';
  if (id.startsWith('new_airplane')) return '✈️';
  if (id.startsWith('new_chair')) return '🪑';
  if (id.startsWith('new_cup')) return '☕';
  if (id.startsWith('new_driver')) return '🏎️';
  if (id.startsWith('new_butterfly')) return '🦋';
  if (id.startsWith('new_dinosaur')) return '🦕';
  if (id.startsWith('new_giftbox')) return '🎁';
  if (id.startsWith('new_pencil')) return '✏️';
  if (id.startsWith('new_can')) return '🥫';
  if (id.startsWith('new_basket')) return '🧺';
  if (id.startsWith('new_pillow')) return '🛏️';
  if (id.startsWith('new_bubble')) return '🫧';
  if (id.startsWith('new_diamond')) return '💎';
  if (id.startsWith('new_hat')) return '🎩';
  if (id.startsWith('new_text')) return '🔤';
  if (id.startsWith('new_number')) return '🔢';
  if (id.includes('Chest') || id.includes('chest')) return '📦';
  if (id.includes('Ball') || id.includes('ball')) return '⚽';
  if (id.includes('Hat') || id.includes('hat')) return '🎩';
  if (id.includes('Cookie') || id.includes('cookie')) return '🍪';
  if (id.includes('Cake') || id.includes('cake')) return '🎂';
  return '🎲';
};

// Item color for slot highlighting (match detection)
export const ITEM_COLORS: Record<string, string> = {
  new_apple: '#FF4136', new_apple1: '#2ECC40', new_banana: '#FFDC00',
  new_grape: '#B10DC9', new_watermelon: '#FF4136', new_cherry: '#85144b',
  new_kiwi: '#3D9970', new_orange: '#FF851B', new_lemon: '#FFDC00',
  new_pizza: '#FF851B', new_hamburger: '#B45309', new_donut: '#FF69B4',
  new_icecream: '#87CEEB', new_cake: '#FFB6C1',
  new_cat: '#FFA500', new_dog: '#8B6914', new_star: '#FFD700',
  new_diamond1: '#00BFFF', new_potionBlue: '#4169E1', new_potionRed: '#DC143C',
};

export const getColor = (id: string): string => {
  if (ITEM_COLORS[id]) return ITEM_COLORS[id];
  // Hash-based color for consistency
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = id.charCodeAt(i) + ((hash << 5) - hash);
  const hue = ((hash % 360) + 360) % 360;
  return `hsl(${hue}, 65%, 55%)`;
};
