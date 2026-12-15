// Twin Atlas catalogue: 36 worlds in 4 chapters, 88 object kinds,
// 12 achievements, 3 difficulty tiers. Pure data, no DOM access.

export const SCALE = { worlds: 36, differencesPerWorld: 15, totalDifferences: 540, objectKinds: 88, stars: 108, achievements: 12, chapters: 4, tricks: 10 };
export const TITLE_LINE = '36 WORLDS · 540 DIFFERENCES · 88 OBJECTS · 108 STARS · 12 ACHIEVEMENTS';

export const CHAPTERS = [
  { name: 'Verdant Realms', tagline: 'Forests, meadows and river villages', icon: '🌲' },
  { name: 'Salt & Sky', tagline: 'Coasts, harbours and high clouds', icon: '⛵' },
  { name: 'Ember Kingdoms', tagline: 'Deserts, volcanoes and old castles', icon: '🏰' },
  { name: 'Starlight Atlas', tagline: 'Night markets, auroras and orbit', icon: '✨' },
];

// Each world: name, sky gradient [top, horizon], ground, far silhouette,
// accent, landmark kind, terrain style, celestial body, ambient particle.
const W = (name, sky, ground, far, accent, landmark, terrain, celestial, particle) =>
  ({ name, sky, ground, far, accent, landmark, terrain, celestial, particle });

export const WORLDS = [
  // Chapter 1 — Verdant Realms
  W('Pinewood Hollow', ['#7ec8f7', '#dff6ff'], '#58b368', '#2e7d5b', '#ffcf4d', 'pine', 'hills', 'sun', 'pollen'),
  W('Sunflower Fields', ['#8fd3ff', '#fff3c4'], '#7ac74f', '#4e9a3d', '#ffb703', 'windmill', 'fields', 'sun', 'pollen'),
  W('Mushroom Glen', ['#a8e6cf', '#f4fff8'], '#4fae7a', '#2f7d5c', '#ff6b6b', 'mushroom', 'hills', 'sun', 'spore'),
  W('Riverbend Village', ['#6fc3ff', '#e8fbff'], '#66bb6a', '#3a8fb7', '#ff8c42', 'house', 'river', 'sun', 'pollen'),
  W('Bamboo Mist', ['#b8e6d9', '#f2fff9'], '#5da271', '#35705a', '#ffd166', 'pagoda', 'hills', 'sun', 'mist'),
  W('Apple Orchard', ['#90d7ff', '#fff8dc'], '#6abe30', '#478c2b', '#e63946', 'appleTree', 'fields', 'sun', 'pollen'),
  W('Fernwater Falls', ['#7fd1e8', '#eafffb'], '#3fa37c', '#256d5a', '#4dd0e1', 'waterfall', 'river', 'sun', 'spray'),
  W('Honeybee Meadow', ['#aee7ff', '#fffbe6'], '#8fd14f', '#5da23a', '#ffc300', 'beehive', 'fields', 'sun', 'pollen'),
  W('Old Oak Commons', ['#86c5f0', '#fef9e7'], '#5aa653', '#386641', '#f4a259', 'oak', 'hills', 'sun', 'leaf'),
  // Chapter 2 — Salt & Sky
  W('Coral Harbour', ['#5ec8e6', '#e0fbff'], '#f2d492', '#2a9d8f', '#ff6b6b', 'lighthouse', 'beach', 'sun', 'spray'),
  W('Gullwing Bay', ['#74c7ec', '#f0fbff'], '#eed9a4', '#3d8bfd', '#ffd166', 'sailboat', 'beach', 'sun', 'spray'),
  W('Cloudberry Peaks', ['#a5c8ff', '#ffffff'], '#dfeef5', '#7aa5c4', '#ff8fab', 'mountain', 'snow', 'sun', 'snow'),
  W('Kite Festival Shore', ['#6fd3e7', '#fff7e0'], '#f4e1a6', '#40916c', '#ef476f', 'kite', 'beach', 'sun', 'pollen'),
  W('Tidepool Gardens', ['#63d2c6', '#eafffa'], '#e9d8a6', '#168aad', '#ee6c4d', 'coral', 'beach', 'sun', 'bubble'),
  W('Balloon Vale', ['#93c5fd', '#fef3c7'], '#7ac74f', '#5b8e7d', '#e63946', 'balloon', 'hills', 'sun', 'pollen'),
  W('Ferry Crossing', ['#7cc7e8', '#e8fbff'], '#8ecae6', '#219ebc', '#ffb703', 'ferry', 'river', 'sun', 'spray'),
  W('Seashell Strand', ['#8fe3f0', '#fff8e7'], '#f6e3b4', '#2a9d8f', '#ff70a6', 'shell', 'beach', 'sun', 'spray'),
  W('Rainbow Cliffs', ['#a0d8ef', '#fff5e6'], '#c9a86a', '#8d6e63', '#ff5d8f', 'rainbow', 'cliffs', 'sun', 'spray'),
  // Chapter 3 — Ember Kingdoms
  W('Saffron Dunes', ['#ffd29d', '#fff3e0'], '#eab676', '#c97b3f', '#d90429', 'pyramid', 'dunes', 'sun', 'sand'),
  W('Cactus Canyon', ['#ffb4a2', '#fff1e6'], '#d9a05b', '#a85b2a', '#2a9d8f', 'cactus', 'cliffs', 'sun', 'sand'),
  W('Emberfall Volcano', ['#5a4a6a', '#ffb4a2'], '#6d4c41', '#3e2723', '#ff6d00', 'volcano', 'cliffs', 'sun', 'ember'),
  W('Castle Amber', ['#f9c784', '#fff8e7'], '#7fb069', '#588157', '#bc4749', 'castle', 'hills', 'sun', 'leaf'),
  W('Oasis of Lamps', ['#f4a261', '#fefae0'], '#e9c46a', '#bc6c25', '#2a9d8f', 'palm', 'dunes', 'sun', 'sand'),
  W('Copper Market', ['#ffd6a5', '#fff7ed'], '#d4a373', '#9c6644', '#e76f51', 'stall', 'town', 'sun', 'dust'),
  W('Dragonfruit Terraces', ['#ffc8dd', '#fff0f6'], '#80b918', '#558b2f', '#ff0a54', 'terrace', 'fields', 'sun', 'pollen'),
  W('Obsidian Fortress', ['#6a5a7a', '#e0c3fc'], '#5d4a66', '#35243f', '#ffd166', 'tower', 'cliffs', 'moon', 'ember'),
  W('Golden Savanna', ['#ffcf87', '#fff6db'], '#e0aa3e', '#b07d2b', '#e76f51', 'acacia', 'fields', 'sun', 'dust'),
  // Chapter 4 — Starlight Atlas
  W('Moonlit Bazaar', ['#1d2a5e', '#5a4a8a'], '#3d348b', '#241a4d', '#ffd166', 'lantern', 'town', 'moon', 'sparkle'),
  W('Aurora Fjord', ['#0b2a4a', '#1b6a6a'], '#dfeef5', '#123a5c', '#7bf1a8', 'auroraPeak', 'snow', 'moon', 'snow'),
  W('Firefly Hollow', ['#14213d', '#2a5a4a'], '#2d6a4f', '#17301f', '#ffe66d', 'oak', 'hills', 'moon', 'firefly'),
  W('Comet Observatory', ['#1a1a4e', '#4a3a8a'], '#4a4a7a', '#26264d', '#8ecae6', 'observatory', 'hills', 'moon', 'sparkle'),
  W('Neon Lantern Port', ['#221133', '#5e2a84'], '#3a2a5e', '#1d1033', '#ff70a6', 'pagoda', 'town', 'moon', 'sparkle'),
  W('Crystal Caverns', ['#2a1a5e', '#6a4ac8'], '#4a3a7a', '#2e1a4d', '#7bf1ff', 'crystal', 'cliffs', 'moon', 'sparkle'),
  W('Midnight Carnival', ['#2b1055', '#7597de'], '#5a3a7a', '#331a4d', '#ffd166', 'ferris', 'town', 'moon', 'sparkle'),
  W('Starfall Meadow', ['#0f2027', '#2c5364'], '#2d6a4f', '#17301f', '#ffe66d', 'telescope', 'hills', 'moon', 'firefly'),
  W('The Twin Atlas', ['#3a2a6a', '#f7b267'], '#5a4a8a', '#2e1a4d', '#ffd166', 'atlasGate', 'hills', 'moon', 'sparkle'),
];

// 88 object kinds. family = drawing routine in object-art.js;
// colors = palette variants; glyph = symbol shown on the object.
const K = (id, family, colors, glyph = '') => ({ id, family, colors, glyph });
export const OBJECT_KINDS = [
  K('pine', 'pine', ['#1b7a43', '#2a9d5c', '#14663a']), K('oak', 'tree', ['#3d9970', '#57a773', '#2e7d5b']),
  K('appleTree', 'tree', ['#4caf50', '#66bb6a'], '🍎'), K('cherryTree', 'tree', ['#ffb7c5', '#ff8fab'], '🌸'),
  K('palm', 'palm', ['#2a9d8f', '#43aa8b']), K('cactus', 'cactus', ['#40916c', '#52b788'], '🌵'),
  K('flower', 'flower', ['#ff5d8f', '#ffd166', '#c77dff', '#ff8c42']),
  K('sunflower', 'sunflower', ['#ffb703', '#fb8500']), K('mushroom', 'mushroom', ['#e63946', '#ff8c42', '#c77dff']),
  K('bush', 'bush', ['#40916c', '#74c69d']), K('fern', 'fern', ['#2d6a4f', '#40916c']),
  K('bamboo', 'bamboo', ['#74c69d', '#95d5b2']), K('coral', 'coral', ['#ff70a6', '#ff9770', '#c77dff']),
  K('crystal', 'crystal', ['#7bf1ff', '#c77dff', '#ffd166']), K('rock', 'rock', ['#8d99ae', '#a8b2c1']),
  K('house', 'house', ['#ff8c42', '#e63946', '#4dabf7', '#ffd166']), K('cottage', 'house', ['#f4a259', '#bc4749', '#588157']),
  K('castle', 'castle', ['#b8b8d0', '#d0c8e8']), K('tower', 'tower', ['#9d8fb8', '#b8a8d0']),
  K('lighthouse', 'lighthouse', ['#e63946', '#219ebc']), K('windmill', 'windmill', ['#f4f1de', '#e07a5f']),
  K('tent', 'tent', ['#ff8c42', '#2a9d8f', '#e63946']), K('pagoda', 'pagoda', ['#bc4749', '#386641']),
  K('observatory', 'observatory', ['#d0d8e8', '#8ecae6']), K('ferris', 'ferris', ['#ff70a6', '#ffd166']),
  K('stall', 'stall', ['#e76f51', '#2a9d8f', '#ffd166']), K('lantern', 'lantern', ['#ffd166', '#ff70a6', '#7bf1ff']),
  K('beehive', 'beehive', ['#ffb703', '#fb8500']), K('signpost', 'signpost', ['#a9714b', '#8d5a33'], '★'),
  K('fountain', 'fountain', ['#8ecae6', '#b8e0f0']), K('bridge', 'bridge', ['#bc4749', '#a9714b']),
  K('sailboat', 'sailboat', ['#ffffff', '#ffd166', '#ff8fab']), K('ferry', 'ferry', ['#4dabf7', '#ff8c42']),
  K('car', 'car', ['#e63946', '#4dabf7', '#ffd166', '#7bf1a8']),
  K('bus', 'bus', ['#ffb703', '#ff8c42']), K('train', 'train', ['#386641', '#bc4749', '#264653']),
  K('plane', 'plane', ['#ffffff', '#d0e8f8']), K('balloon', 'balloon', ['#e63946', '#c77dff', '#ff8c42', '#2a9d8f']),
  K('kite', 'kite', ['#ef476f', '#ffd166', '#06d6a0']), K('rocket', 'rocket', ['#f1faee', '#e63946']),
  K('bicycle', 'bicycle', ['#e63946', '#2a9d8f', '#ffd166']), K('tractor', 'tractor', ['#e63946', '#2a9d3f']),
  K('cat', 'cat', ['#f4a259', '#8d99ae', '#3a3a4a', '#ffffff']), K('dog', 'dog', ['#bc8a5f', '#8d5a33', '#e8d8c0']),
  K('fox', 'fox', ['#f4842c', '#e76f51']), K('bear', 'bear', ['#8d5a33', '#6f4518']),
  K('rabbit', 'rabbit', ['#f1faee', '#ffd6e0', '#c8c8d8']), K('frog', 'frog', ['#57cc99', '#38a3a5']),
  K('owl', 'owl', ['#a9714b', '#6a5a8a', '#386641']), K('penguin', 'penguin', ['#2b2d42', '#3a4a6a']),
  K('turtle', 'turtle', ['#40916c', '#74c69d']), K('fish', 'fish', ['#ff9770', '#4dabf7', '#ffd166']),
  K('octopus', 'octopus', ['#c77dff', '#ff70a6']), K('crab', 'crab', ['#e63946', '#ff8c42']),
  K('butterfly', 'butterfly', ['#c77dff', '#ff70a6', '#4dabf7']), K('bee', 'bee', ['#ffd166', '#ffb703']),
  K('snail', 'snail', ['#ff9770', '#c77dff']), K('bird', 'bird', ['#4dabf7', '#e63946', '#ffd166']),
  K('duck', 'duck', ['#ffd166', '#ffffff']), K('elephant', 'elephant', ['#a8b2c1', '#8d99ae']),
  K('apple', 'apple', ['#e63946', '#7ac74f', '#ffd166']), K('banana', 'banana', ['#ffd60a', '#ffe66d']),
  K('cake', 'cake', ['#ff8fab', '#c77dff', '#8ecae6']), K('icecream', 'icecream', ['#ff8fab', '#a8e6cf', '#ffd166']),
  K('donut', 'donut', ['#ff70a6', '#8d5a33', '#c77dff']), K('pizza', 'pizza', ['#ffb703', '#e76f51']),
  K('teapot', 'teapot', ['#2a9d8f', '#e63946', '#c77dff']),
  K('sun', 'sunFace', ['#ffd60a', '#ffb703']), K('moon', 'moonFace', ['#ffe66d', '#f4f1de']),
  K('star', 'starShape', ['#ffd166', '#ffe66d', '#ff9770']), K('cloud', 'cloudShape', ['#ffffff', '#e8f4ff']),
  K('rainbow', 'rainbow', ['#ff5d8f', '#ffd166']), K('snowman', 'snowman', ['#ffffff', '#e8f4ff']),
  K('umbrella', 'umbrella', ['#e63946', '#2a9d8f', '#c77dff', '#ffd166']), K('guitar', 'guitar', ['#bc6c25', '#e76f51']),
  K('camera', 'camera', ['#3a3a4a', '#6a6a8a']), K('clock', 'clock', ['#f4f1de', '#ffd166']),
  K('book', 'book', ['#bc4749', '#386641', '#264653'], 'A'), K('lamp', 'lamp', ['#ffd166', '#ff9770']),
  K('key', 'key', ['#ffd60a', '#ffb703']), K('gift', 'gift', ['#e63946', '#c77dff', '#2a9d8f']),
  K('shell', 'shell', ['#ffb7c5', '#ffd6a5']),
  K('telescope', 'telescope', ['#8d99ae', '#c77dff']), K('campfire', 'campfire', ['#ff8c42', '#e63946']),
  K('mountain', 'mountain', ['#7aa5c4', '#5a8ab0']), K('volcano', 'volcano', ['#6d4c41', '#8d6e63']),
  K('pyramid', 'pyramid', ['#e9c46a', '#d4a373']), K('waterfall', 'waterfall', ['#7fd1e8', '#4dabf7']),
];
export const KIND_BY_ID = Object.fromEntries(OBJECT_KINDS.map((k) => [k.id, k]));

export const TRICK_TYPES = [
  { id: 'missing', label: 'Vanished object' }, { id: 'added', label: 'Extra object' },
  { id: 'colour', label: 'Colour swap' }, { id: 'size', label: 'Size change' },
  { id: 'flip', label: 'Flipped / rotated' }, { id: 'moved', label: 'Moved object' },
  { id: 'pattern', label: 'Pattern change' }, { id: 'duplicate', label: 'Count change' },
  { id: 'symbol', label: 'Symbol change' }, { id: 'glow', label: 'Glow & shadow' },
];

export const ACHIEVEMENTS = [
  { id: 'first-find', icon: '🔍', name: 'First Glimpse', desc: 'Find your first difference' },
  { id: 'world-clear', icon: '🗺️', name: 'World Walker', desc: 'Clear any world' },
  { id: 'flawless', icon: '💎', name: 'Flawless Eye', desc: 'Clear a world with no mistakes' },
  { id: 'speedster', icon: '⚡', name: 'Speedster', desc: 'Clear a world in under 90 seconds' },
  { id: 'combo-5', icon: '🔥', name: 'On Fire', desc: 'Reach a 5-find combo streak' },
  { id: 'fever', icon: '🌋', name: 'Fever Pitch', desc: 'Trigger FEVER mode' },
  { id: 'chapter-1', icon: '🌲', name: 'Verdant Victor', desc: 'Clear all 9 Verdant Realms worlds' },
  { id: 'half-atlas', icon: '🧭', name: 'Half the Atlas', desc: 'Clear 18 of 36 worlds' },
  { id: 'full-atlas', icon: '👑', name: 'Twin Atlas Master', desc: 'Clear all 36 worlds — 540 differences' },
  { id: 'blitz-5', icon: '🌩️', name: 'Lightning Hands', desc: 'Survive 5 Blitz rounds' },
  { id: 'daily', icon: '📅', name: 'Daily Devotee', desc: 'Complete a Daily Challenge' },
  { id: 'star-54', icon: '⭐', name: 'Star Collector', desc: 'Earn 54 of 108 stars' },
];

export const DIFFICULTIES = [
  { id: 'cozy', name: 'Cozy', icon: '☕', timeBonus: 120, hints: 5, clickRadius: 1.25, mistakePenalty: 3, desc: '+2:00 · 5 hints · easy clicks' },
  { id: 'classic', name: 'Classic', icon: '🎯', timeBonus: 0, hints: 3, clickRadius: 1.0, mistakePenalty: 5, desc: 'The intended hunt · 3 hints' },
  { id: 'expert', name: 'Expert', icon: '🦅', timeBonus: -60, hints: 1, clickRadius: 0.78, mistakePenalty: 10, desc: '−1:00 · 1 hint · tight clicks' },
];

export const worldChapter = (i) => Math.floor(i / 9);
export const BASE_TIME = 300; // seconds per world before difficulty bonus
