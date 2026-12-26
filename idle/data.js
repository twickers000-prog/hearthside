// Idle Hands - game data. Plain globals so the game runs by opening index.html.
const HOUR = 60, DAY = 1440, WEEK = 10080;      // game minutes
const MIN_PER_SEC = .75;                         // 1 real second = 45 game seconds at 1x, so a day takes 32 minutes
const secs = s => s * MIN_PER_SEC, BOTPACE = 1.5;  // secs: how much game time passes in so many real seconds. BOTPACE: bots take their time, so that a long day doesn't make them rich
const START_DOW = 3;                             // day 0 is a Thursday (0 = Monday)

const ITEMS = {
  // raw materials            base price, market depth (units before price falls a lot)
  tin_ore:   { n: 'Tin Ore', p: 4, d: 500, c: '#ebe4c8', t: 'raw' },
  iron_ore:  { n: 'Iron Ore', p: 10, d: 380, c: '#66748c', t: 'raw' },
  dusk_ore:  { n: 'Duskite Ore', p: 22, d: 260, c: '#8a63c9', t: 'raw' },
  star_ore:  { n: 'Starmetal Ore', p: 44, d: 170, c: '#7fe0e6', t: 'raw' },
  feverleaf: { n: 'Feverleaf', p: 5, d: 420, c: '#86c45a', t: 'raw' },
  ghostcap:  { n: 'Ghostcap', p: 12, d: 330, c: '#d9e6ef', t: 'raw' },
  emberbloom:{ n: 'Emberbloom', p: 27, d: 220, c: '#f0793a', t: 'raw' },
  alder:     { n: 'Alder Log', p: 4, d: 480, c: '#a9794a', t: 'raw' },
  ironbark:  { n: 'Ironbark Log', p: 13, d: 320, c: '#6d5a4c', t: 'raw' },
  silverfin: { n: 'Silverfin', p: 5, d: 420, c: '#a8c8dc', t: 'raw' },
  rust_eel:  { n: 'Rust Eel', p: 13, d: 300, c: '#c2743c', t: 'raw' },
  rough_hide:{ n: 'Rough Hide', p: 6, d: 400, c: '#a5815c', t: 'raw' },
  boar_hide: { n: 'Boar Hide', p: 14, d: 300, c: '#7d5340', t: 'raw' },
  veil_silk: { n: 'Veil Silk', p: 26, d: 220, c: '#c9a6e8', t: 'raw' },
  drowned_sigil:{ n: 'Drowned Sigil', p: 48, d: 150, c: '#5fb8a0', t: 'raw' },
  toll_seal: { n: 'Tollkeeper Seal', p: 160, d: 60, c: '#e8c25a', t: 'raw' },
  // refined
  tin_bar:   { n: 'Tin Bar', p: 11, d: 330, c: '#f2ecd6', t: 'refined' },
  iron_bar:  { n: 'Iron Bar', p: 27, d: 240, c: '#7f8da3', t: 'refined' },
  dusk_bar:  { n: 'Duskite Bar', p: 58, d: 160, c: '#a57fe0', t: 'refined' },
  star_bar:  { n: 'Starmetal Bar', p: 114, d: 100, c: '#a5f1f5', t: 'refined' },
  // from over the water (far.js keeps these out of every list until the expansion is installed)
  sun_glass: { n: 'Sunglass', p: 82, d: 120, c: '#ffe9a0', t: 'raw', exp: 1 }, salt_lily: { n: 'Salt Lily', p: 56, d: 140, c: '#e6ecff', t: 'raw', exp: 1 }, paperbark: { n: 'Paperbark Log', p: 34, d: 200, c: '#efe6cf', t: 'raw', exp: 1 }, lampfish: { n: 'Lampfish', p: 36, d: 190, c: '#ffc25a', t: 'raw', exp: 1 },
  whalebone: { n: 'Whalebone', p: 70, d: 130, c: '#f0ead8', t: 'raw', exp: 1 }, ink_stone: { n: 'Inkstone', p: 96, d: 110, c: '#4a4668', t: 'raw', exp: 1 }, glass_bar: { n: 'Sunglass Pane', p: 212, d: 70, c: '#fff0b8', t: 'refined', exp: 1 },
  lamp_stew: { n: 'Lampfish Stew', p: 92, d: 130, c: '#ffb04a', t: 'food', heal: 420, exp: 1 }, lily_cordial: { n: 'Lily Cordial', p: 182, d: 80, c: '#dfe6ff', t: 'potion', exp: 1 },
  far_lance: { n: 'Sunglass Lance', p: 2350, d: 14, c: '#ffe9a0', t: 'gear', slot: 'w', pow: 46, exp: 1 }, bone_harness: { n: 'Whalebone Harness', p: 2200, d: 14, c: '#f0ead8', t: 'gear', slot: 'a', pow: 54, exp: 1 },
  // consumables
  fried_fin: { n: 'Fried Silverfin', p: 8, d: 300, c: '#e0b070', t: 'food', heal: 60 },
  eel_pie:   { n: 'Eel Pie', p: 33, d: 200, c: '#d08a4a', t: 'food', heal: 170 },
  mend_draught:{ n: 'Mending Draught', p: 14, d: 260, c: '#e05a6a', t: 'potion' },
  ghost_tonic: { n: 'Ghost Tonic', p: 45, d: 170, c: '#cfe4ff', t: 'potion' },
  ember_elixir:{ n: 'Ember Elixir', p: 86, d: 120, c: '#ff8f4a', t: 'potion' },
  // grown, caught and carved (nw: nobody puts out an order for it)
  wheat: { n: 'Wheat Sheaf', p: 4, d: 380, c: '#e8c04a', t: 'raw', nw: 1 }, tomato: { n: 'Tomato', p: 7, d: 320, c: '#e0483a', t: 'raw', nw: 1 }, potato: { n: 'Potato', p: 11, d: 300, c: '#c89a50', t: 'raw', nw: 1 }, pumpkin: { n: 'Pumpkin', p: 24, d: 200, c: '#f08a2a', t: 'raw', nw: 1 },
  perch: { n: 'River Perch', p: 9, d: 260, c: '#b8a060', t: 'raw', nw: 1 }, strand_crab: { n: 'Strand Crab', p: 15, d: 220, c: '#e0604a', t: 'raw', nw: 1 }, gold_carp: { n: 'Gold Carp', p: 85, d: 60, c: '#ffc23a', t: 'raw', nw: 1 }, bog_puffer: { n: 'Bog Puffer', p: 30, d: 150, c: '#f0d040', t: 'raw', nw: 1 }, moon_angel: { n: 'Moon Angelfish', p: 110, d: 60, c: '#fff0a0', t: 'raw', nw: 1, exp: 1 },
  raw_meat: { n: 'Raw Haunch', p: 5, d: 320, c: '#d8505a', t: 'raw', nw: 1 }, wolf_pelt: { n: 'Wolf Pelt', p: 19, d: 220, c: '#b8c0cc', t: 'raw', nw: 1 }, scale_hide: { n: 'Scaled Hide', p: 26, d: 180, c: '#4a7a5a', t: 'raw', nw: 1 },
  farm_loaf: { n: 'Farm Loaf', p: 11, d: 240, c: '#e0a050', t: 'food', heal: 80, nw: 1 }, steak_dinner: { n: 'Griddled Steak', p: 14, d: 240, c: '#a85a3a', t: 'food', heal: 110, nw: 1 }, perch_dinner: { n: 'Perch and Potatoes', p: 32, d: 200, c: '#f0905a', t: 'food', heal: 180, nw: 1 }, farm_stew: { n: 'Dunn\'s Stew', p: 42, d: 180, c: '#c0603a', t: 'food', heal: 230, nw: 1 }, crab_supper: { n: 'Crab Supper', p: 44, d: 170, c: '#e8583a', t: 'food', heal: 260, nw: 1 }, pump_pie: { n: 'Pumpkin Pie', p: 46, d: 160, c: '#f0983a', t: 'food', heal: 320, nw: 1 },
  pelt_cloak: { n: 'Wolfskin Cloak', p: 300, d: 40, c: '#b8c0cc', t: 'gear', slot: 'k', pow: 17 }, scale_boots: { n: 'Scaled Boots', p: 420, d: 34, c: '#4a7a5a', t: 'gear', slot: 'b', pow: 23 },
  // crafted gear for the market
  hide_bag: { n: 'Rough Hide Bag', p: 60, d: 80, c: '#a5815c', t: 'gear', slot: 'bg', pow: 4 }, soft_bag: { n: 'Soft Leather Bag', p: 190, d: 60, c: '#c89a70', t: 'gear', slot: 'bg', pow: 6 }, boar_bag: { n: 'Boar Leather Pack', p: 520, d: 44, c: '#9a6448', t: 'gear', slot: 'bg', pow: 8 }, silk_bag: { n: 'Veil Silk Bag', p: 1300, d: 30, c: '#8a68c8', t: 'gear', slot: 'bg', pow: 10 }, far_bag: { n: 'Bottomless Whalehide Bag', p: 3200, d: 18, c: '#6a8a9a', t: 'gear', slot: 'bg', pow: 14, exp: 1 },
  hide_gloves: { n: 'Hide Gloves', p: 38, d: 70, c: '#a5815c', t: 'gear', slot: 'g', pow: 5 }, hide_legs: { n: 'Hide Leggings', p: 52, d: 70, c: '#a5815c', t: 'gear', slot: 'l', pow: 5 }, tin_ring: { n: 'Tin Ring', p: 44, d: 70, c: '#f2ecd6', t: 'gear', slot: 'r', pow: 5 },
  boar_shoulders: { n: 'Boarhide Shoulders', p: 170, d: 48, c: '#9a6448', t: 'gear', slot: 's', pow: 12 }, boar_belt: { n: 'Boarhide Belt', p: 110, d: 48, c: '#9a6448', t: 'gear', slot: 'e', pow: 12 }, iron_gloves: { n: 'Iron Gauntlets', p: 160, d: 48, c: '#7f8da3', t: 'gear', slot: 'g', pow: 13 },
  veil_cloak: { n: 'Veilsilk Cloak', p: 380, d: 34, c: '#c9a6e8', t: 'gear', slot: 'k', pow: 22 }, dusk_legs: { n: 'Duskite Legguards', p: 440, d: 34, c: '#a57fe0', t: 'gear', slot: 'l', pow: 22 }, star_ring: { n: 'Starmetal Ring', p: 620, d: 22, c: '#a5f1f5', t: 'gear', slot: 'r', pow: 34 }, star_shoulders: { n: 'Starmetal Pauldrons', p: 900, d: 22, c: '#a5f1f5', t: 'gear', slot: 's', pow: 36 },
  tin_sword: { n: 'Tin Shortsword', p: 62, d: 70, c: '#f2ecd6', t: 'gear', slot: 'w', pow: 4 },
  iron_maul: { n: 'Iron Maul', p: 205, d: 48, c: '#7f8da3', t: 'gear', slot: 'w', pow: 11 },
  dusk_glaive:{ n: 'Duskite Glaive', p: 465, d: 34, c: '#a57fe0', t: 'gear', slot: 'w', pow: 20 },
  star_blade:{ n: 'Starmetal Blade', p: 1050, d: 22, c: '#a5f1f5', t: 'gear', slot: 'w', pow: 32 },
  hide_jerkin:{ n: 'Hide Jerkin', p: 48, d: 70, c: '#a5815c', t: 'gear', slot: 'a', pow: 5 },
  boar_mail: { n: 'Boarhide Mail', p: 185, d: 48, c: '#7d5340', t: 'gear', slot: 'a', pow: 13 },
  veil_robe: { n: 'Veilsilk Coat', p: 430, d: 34, c: '#c9a6e8', t: 'gear', slot: 'a', pow: 23 },
  tide_plate:{ n: 'Tideworn Plate', p: 980, d: 22, c: '#5fb8a0', t: 'gear', slot: 'a', pow: 37 },
};

const RECIPES = {
  farm_loaf: { in: { wheat: 2 }, sk: 2, t: 1, m: 'refine', pr: 'cook' }, steak_dinner: { in: { raw_meat: 2 }, sk: 8, t: 1, m: 'refine', pr: 'cook' }, perch_dinner: { in: { perch: 2, potato: 1 }, sk: 18, t: 1.4, m: 'refine', pr: 'cook' }, farm_stew: { in: { potato: 2, tomato: 1, raw_meat: 1 }, sk: 26, t: 1.6, m: 'refine', pr: 'cook' }, crab_supper: { in: { strand_crab: 2 }, sk: 34, t: 1.6, m: 'refine', pr: 'cook' }, pump_pie: { in: { pumpkin: 1, wheat: 2 }, sk: 42, t: 1.8, m: 'refine', pr: 'cook' },
  pelt_cloak: { in: { wolf_pelt: 8, soft_leather: 2 }, sk: 42, t: 4, m: 'smith', pr: 'leather' }, scale_boots: { in: { scale_hide: 7, boar_leather: 2 }, sk: 54, t: 4, m: 'smith', pr: 'leather' },
  hide_bag: { in: { rough_hide: 8 }, sk: 3, t: 3, m: 'smith', pr: 'leather' }, soft_bag: { in: { soft_leather: 9 }, sk: 16, t: 4, m: 'smith', pr: 'leather' }, boar_bag: { in: { boar_leather: 10, soft_leather: 4 }, sk: 36, t: 5, m: 'smith', pr: 'leather' }, silk_bag: { in: { veil_silk: 12, boar_leather: 6 }, sk: 60, t: 6, m: 'smith', pr: 'leather' }, far_bag: { in: { whalebone: 10, veil_silk: 16, boar_leather: 10 }, sk: 91, t: 7, m: 'smith', pr: 'leather', exp: 1 },
  hide_gloves: { in: { rough_hide: 4 }, sk: 5, t: 2.4, m: 'smith', pr: 'leather' }, hide_legs: { in: { rough_hide: 7 }, sk: 12, t: 3, m: 'smith', pr: 'leather' }, boar_belt: { in: { boar_hide: 4, tin_bar: 1 }, sk: 22, t: 3, m: 'smith', pr: 'leather' }, boar_shoulders: { in: { boar_hide: 7, iron_bar: 1 }, sk: 30, t: 4, m: 'smith', pr: 'leather' }, veil_cloak: { in: { veil_silk: 9 }, sk: 54, t: 5, m: 'smith', pr: 'leather' },
  tin_ring: { in: { tin_bar: 3 }, sk: 5, t: 2.4, m: 'smith', pr: 'smith' }, iron_gloves: { in: { iron_bar: 5 }, sk: 30, t: 4, m: 'smith', pr: 'smith' }, dusk_legs: { in: { dusk_bar: 6, boar_hide: 2 }, sk: 56, t: 5, m: 'smith', pr: 'smith' }, star_ring: { in: { star_bar: 4 }, sk: 72, t: 5, m: 'smith', pr: 'smith' }, star_shoulders: { in: { star_bar: 6, veil_silk: 4 }, sk: 80, t: 6, m: 'smith', pr: 'smith' },
  tin_bar:   { in: { tin_ore: 2 }, sk: 1, t: 1.0, m: 'refine' },
  iron_bar:  { in: { iron_ore: 2 }, sk: 15, t: 1.2, m: 'refine' },
  dusk_bar:  { in: { dusk_ore: 2 }, sk: 40, t: 1.4, m: 'refine' },
  star_bar:  { in: { star_ore: 2 }, sk: 65, t: 1.8, m: 'refine' },
  fried_fin: { in: { silverfin: 1 }, sk: 1, t: 0.8, m: 'refine' },
  eel_pie:   { in: { rust_eel: 2 }, sk: 20, t: 1.4, m: 'refine' },
  mend_draught:{ in: { feverleaf: 2 }, sk: 5, t: 1.0, m: 'refine' },
  ghost_tonic: { in: { ghostcap: 3 }, sk: 30, t: 1.4, m: 'refine' },
  ember_elixir:{ in: { emberbloom: 2, ghostcap: 1 }, sk: 55, t: 1.8, m: 'refine' },
  tin_sword: { in: { tin_bar: 4, alder: 2 }, sk: 8, t: 3, m: 'smith' },
  hide_jerkin:{ in: { rough_hide: 6 }, sk: 8, t: 3, m: 'smith' },
  iron_maul: { in: { iron_bar: 6, alder: 3 }, sk: 25, t: 4, m: 'smith' },
  boar_mail: { in: { boar_hide: 8, iron_bar: 2 }, sk: 25, t: 4, m: 'smith' },
  dusk_glaive:{ in: { dusk_bar: 6, ironbark: 3 }, sk: 50, t: 5, m: 'smith' },
  veil_robe: { in: { veil_silk: 10, boar_hide: 4 }, sk: 50, t: 5, m: 'smith' },
  star_blade:{ in: { star_bar: 6, dusk_bar: 2, ironbark: 4 }, sk: 75, t: 6, m: 'smith' },
  tide_plate:{ in: { drowned_sigil: 12, star_bar: 2 }, sk: 75, t: 6, m: 'smith' },
  glass_bar: { in: { sun_glass: 2 }, sk: 82, t: 2, m: 'refine', pr: 'smith', exp: 1 }, lamp_stew: { in: { lampfish: 2 }, sk: 55, t: 1.8, m: 'refine', pr: 'cook', exp: 1 }, lily_cordial: { in: { salt_lily: 3 }, sk: 72, t: 2, m: 'refine', pr: 'alch', exp: 1 },
  far_lance: { in: { glass_bar: 8, paperbark: 6 }, sk: 92, t: 7, m: 'smith', pr: 'smith', exp: 1 }, bone_harness: { in: { whalebone: 20, glass_bar: 3 }, sk: 90, t: 7, m: 'smith', pr: 'leather', exp: 1 },
};

const NODES = {
  tin:   { item: 'tin_ore', skill: 'mining', sk: 1, n: 'Tin Vein', xp: 4, look: 'rock' },
  iron:  { item: 'iron_ore', skill: 'mining', sk: 20, n: 'Iron Vein', xp: 12, look: 'rock' },
  dusk:  { item: 'dusk_ore', skill: 'mining', sk: 45, n: 'Duskite Vein', xp: 26, look: 'rock' },
  star:  { item: 'star_ore', skill: 'mining', sk: 70, n: 'Starmetal Vein', xp: 45, look: 'rock' },
  fever: { item: 'feverleaf', skill: 'herbs', sk: 1, n: 'Feverleaf', xp: 4, look: 'herb' },
  ghost: { item: 'ghostcap', skill: 'herbs', sk: 20, n: 'Ghostcap', xp: 12, look: 'herb' },
  ember: { item: 'emberbloom', skill: 'herbs', sk: 45, n: 'Emberbloom', xp: 26, look: 'herb' },
  aldr:  { item: 'alder', skill: 'wood', sk: 1, n: 'Alder', xp: 4, look: 'tree' },
  bark:  { item: 'ironbark', skill: 'wood', sk: 25, n: 'Ironbark', xp: 14, look: 'tree' },
  fin:   { item: 'silverfin', skill: 'fishing', sk: 1, n: 'Silverfin Shoal', xp: 4, look: 'fish' },
  eel:   { item: 'rust_eel', skill: 'fishing', sk: 25, n: 'Eel Run', xp: 14, look: 'fish' },
  sun:   { item: 'sun_glass', skill: 'mining', sk: 82, n: 'Sunglass Vein', xp: 70, look: 'rock', exp: 1 },
  lily:  { item: 'salt_lily', skill: 'herbs', sk: 68, n: 'Salt Lily', xp: 50, look: 'herb', exp: 1 },
  pbark: { item: 'paperbark', skill: 'wood', sk: 52, n: 'Paperbark', xp: 34, look: 'tree', exp: 1 },
  lampf: { item: 'lampfish', skill: 'fishing', sk: 52, n: 'Lampfish Shoal', xp: 34, look: 'fish', exp: 1 },
};
const SKILLS = { mining: 'Mining', herbs: 'Herbalism', wood: 'Woodcutting', fishing: 'Fishing', craft: 'Crafting' };

const MOBS = {
  rat:    { n: 'Burrow Rat', lv: 1, drop: 'rough_hide', dc: .6, look: 'beast', c: '#8d7a68' },
  crow:   { n: 'Walking Scarecrow', lv: 4, drop: 'rough_hide', dc: .85, look: 'human', c: '#c9a04e' },
  boar:   { n: 'Gorge Boar', lv: 7, drop: 'boar_hide', dc: .75, look: 'beast', c: '#8a4b35' },
  bandit: { n: 'Rustwater Bandit', lv: 10, drop: 'boar_hide', dc: .5, look: 'human', c: '#a34a3a', gold: 2 },
  wolf:   { n: 'Veil Wolf', lv: 14, drop: 'veil_silk', dc: .55, look: 'beast', c: '#7a6aa6' },
  cultist:{ n: 'Veil Cultist', lv: 18, drop: 'veil_silk', dc: .85, look: 'human', c: '#6d3f8f' },
  knight: { n: 'Drowned Knight', lv: 23, drop: 'drowned_sigil', dc: .7, look: 'human', c: '#3f8f86' },
  tidecaller:{ n: 'Tidecaller', lv: 27, drop: 'drowned_sigil', dc: .95, look: 'human', c: '#4aa8c9' },
  jelly:  { n: 'Barley Jelly', lv: 3, drop: 'feverleaf', dc: .6, look: 'mon', px: 'jelly', c: '#f0b83a' },
  ogre:   { n: 'Ditch Ogre', lv: 9, drop: 'boar_hide', dc: .8, look: 'mon', px: 'ogre', c: '#e0a890', gold: 3, k: 1.25 },
  troll:  { n: 'Scree Troll', lv: 12, drop: 'iron_ore', dc: .85, look: 'mon', px: 'troll', c: '#8a8a8a', k: 1.35 },
  shriek: { n: 'Hollering Cap', lv: 15, drop: 'ghostcap', dc: .8, look: 'mon', px: 'fungus', c: '#9a8ac8' },
  eye:    { n: 'Lidless', lv: 17, drop: 'veil_silk', dc: .6, look: 'mon', px: 'eye', c: '#e8e0e0', fly: 1 },
  brine:  { n: 'Brine Jelly', lv: 4, drop: 'silverfin', dc: .75, look: 'mon', px: 'jelly', c: '#5ab0d8', tint: [['all', '#5ab0d8']] },
  pig:    { n: 'Windfall Pig', lv: 5, drop: 'rough_hide', dc: .9, look: 'beast', c: '#c08a6a' },
  wrecker:{ n: 'Strand Wrecker', lv: 6, drop: 'rough_hide', dc: .8, look: 'human', c: '#4a6a7a', gold: 2 },
  bogcap: { n: 'Choir Cap', lv: 11, drop: 'ghostcap', dc: .8, look: 'mon', px: 'fungus', c: '#7ac08a', tint: [['all', '#7ac08a']] },
  lurker: { n: 'Reed Lurker', lv: 13, drop: 'rust_eel', dc: .9, look: 'mon', px: 'swamp', c: '#7a9a4a', k: 1.2, tint: [['all', '#8aa050']] },
  hound:  { n: 'Moor Hound', lv: 18, drop: 'boar_hide', dc: .9, look: 'beast', c: '#7a7468' },
  giant:  { n: 'Weather Giant', lv: 20, drop: 'dusk_ore', dc: .9, look: 'mon', px: 'troll', c: '#6a7a9a', k: 1.6, gold: 2, tint: [['all', '#7a8ab0']] },
  slime:  { n: 'Bell Slime', lv: 22, drop: 'star_ore', dc: .35, look: 'mon', px: 'slime', c: '#5a7a4a' },
  swamp:  { n: 'Silt Troll', lv: 25, drop: 'drowned_sigil', dc: .85, look: 'mon', px: 'swamp', c: '#3aa8a0', k: 1.35 },
  soot:   { n: 'Soot Jelly', lv: 8, drop: 'iron_ore', dc: .5, look: 'mon', px: 'jelly', c: '#5a5460', tint: [['all', '#6a6470']] },
  burner: { n: 'Lapsed Burner', lv: 10, drop: 'boar_hide', dc: .55, look: 'human', c: '#6a4a3a', gold: 2, kind: 'burner' },
  kogre:  { n: 'Kiln Ogre', lv: 12, drop: 'iron_ore', dc: .9, look: 'mon', px: 'ogre', c: '#c08060', gold: 3, k: 1.35, tint: [['all', '#c0805c']] },
  glass:  { n: 'Glass Jelly', lv: 14, drop: 'ghostcap', dc: .7, look: 'mon', px: 'jelly', c: '#b8f0ff', tint: [['all', '#a8e4f4']] },
  walker: { n: 'Mere Walker', lv: 16, drop: 'rust_eel', dc: .9, look: 'mon', px: 'swamp', c: '#5a8ab0', k: 1.25, tint: [['all', '#6a9ac0']] },
  moonlet:{ n: 'Moon on the Water', lv: 18, drop: 'veil_silk', dc: .7, look: 'mon', px: 'eye', c: '#f0f0d0', fly: 1, tint: [['all', '#f0ecc0']] },
  cinder: { n: 'Cinder Hound', lv: 26, drop: 'emberbloom', dc: .8, look: 'beast', c: '#c04a2a' },
  ashen:  { n: 'Ashen Pilgrim', lv: 28, drop: 'star_ore', dc: .5, look: 'human', c: '#6a5a5a', kind: 'ashen', gold: 2 },
  slag:   { n: 'Slag Giant', lv: 29, drop: 'star_ore', dc: .9, look: 'mon', px: 'troll', c: '#e07030', k: 1.6, gold: 2, tint: [['all', '#d8703a']] },
  straw:  { n: 'Barn Straw-man', lv: 9, drop: 'rough_hide', dc: .9, look: 'human', c: '#c9a04e', kind: 'crow', elite: 1 },
  sow:    { n: 'Dame Truffle', lv: 10, drop: 'boar_hide', dc: 1, look: 'beast', c: '#d09a78', elite: 1, boss: 1, hpx: 3, moves: ['charge', 'slam'] },
  reeve:  { n: 'The Reeve', lv: 11, drop: 'toll_seal', dc: 1, look: 'human', c: '#7a3a2a', kind: 'crow', elite: 1, boss: 1, hpx: 3.4, moves: ['ring', 'slam', 'adds'], add: 'rat', last: 1 },
  stoker: { n: 'Furnace Stoker', lv: 27, drop: 'star_bar', dc: .6, look: 'human', c: '#8a3a2a', kind: 'warden', elite: 1 },
  bellows:{ n: 'Old Bellows', lv: 28, drop: 'toll_seal', dc: 1, look: 'mon', px: 'ogre', c: '#d06040', k: 1.3, elite: 1, boss: 1, hpx: 4, tint: [['all', '#d06a48']], moves: ['ring', 'slam'] },
  abbess: { n: 'Abbess Cinder', lv: 29, drop: 'toll_seal', dc: 1, look: 'human', c: '#c0a090', kind: 'ashen', elite: 1, boss: 1, hpx: 4, moves: ['rain', 'adds', 'slam'], add: 'cinder' },
  ninth:  { n: 'The Ninth', lv: 30, drop: 'toll_seal', dc: 1, look: 'mon', px: 'troll', c: '#ff8a3a', k: 1.5, elite: 1, boss: 1, hpx: 3.2, tint: [['all', '#ff8a3a']], moves: ['rain', 'ring', 'charge', 'slam'], last: 1 },
  wbCrow: { n: 'Harvest Home', lv: 8, drop: 'toll_seal', dc: 1, look: 'human', c: '#d8b04a', kind: 'crow', elite: 1, boss: 1, hpx: 12, wb: 'fields', moves: ['ring', 'slam', 'adds'], add: 'crow' },
  wbReed: { n: 'The Bailiff of Reeds', lv: 15, drop: 'toll_seal', dc: 1, look: 'mon', px: 'swamp', c: '#8ab04a', k: 1.5, elite: 1, boss: 1, hpx: 12, wb: 'fen', tint: [['all', '#8ab04a']], moves: ['rain', 'slam', 'charge'] },
  wbRain: { n: 'The Worst Tuesday', lv: 22, drop: 'toll_seal', dc: 1, look: 'mon', px: 'troll', c: '#5a6ab0', k: 1.7, elite: 1, boss: 1, hpx: 12, wb: 'moor', tint: [['all', '#6a7ac8']], moves: ['rain', 'ring', 'slam'] },
  wbFire: { n: 'What the Fire Kept', lv: 29, drop: 'toll_seal', dc: 1, look: 'mon', px: 'slime', c: '#ff7a3a', k: 1.9, elite: 1, boss: 1, hpx: 12, wb: 'waste', tint: [['all', '#ff7a3a']], moves: ['ring', 'rain', 'adds', 'slam'], add: 'cinder' },
  glint:  { n: 'Glint', lv: 30, drop: 'sun_glass', dc: .5, look: 'mon', px: 'jelly', c: '#ffe9a0', tint: [['all', '#f0dc90']], exp: 1 },
  prism:  { n: 'Prism', lv: 31, drop: 'salt_lily', dc: .7, look: 'mon', px: 'eye', c: '#bff0ec', fly: 1, tint: [['all', '#a8ece4']], exp: 1 },
  gleaner:{ n: 'Glass Gleaner', lv: 32, drop: 'sun_glass', dc: .7, look: 'human', c: '#5a8a88', gold: 3, exp: 1 },
  marrow: { n: 'Marrowhound', lv: 33, drop: 'whalebone', dc: .75, look: 'beast', c: '#e0d6bc', exp: 1 },
  ribman: { n: 'Rib Raider', lv: 35, drop: 'whalebone', dc: .7, look: 'human', c: '#a88a5a', gold: 3, exp: 1 },
  washed: { n: 'Washed-up Giant', lv: 36, drop: 'whalebone', dc: .95, look: 'mon', px: 'troll', c: '#b0a890', k: 1.7, gold: 2, tint: [['all', '#b8ae94']], exp: 1 },
  blot:   { n: 'Blot', lv: 36, drop: 'ink_stone', dc: .5, look: 'mon', px: 'slime', c: '#3a3658', tint: [['all', '#4a4470']], exp: 1 },
  clerk:  { n: 'Lost Clerk', lv: 38, drop: 'ink_stone', dc: .8, look: 'human', c: '#d8d0bc', kind: 'cultist', gold: 3, exp: 1 },
  folded: { n: 'Something Folded', lv: 39, drop: 'ink_stone', dc: .8, look: 'mon', px: 'fungus', c: '#f0ead8', k: 1.2, tint: [['all', '#efe8d4']], exp: 1 },
  relief: { n: 'Relief Keeper', lv: 39, drop: 'glass_bar', dc: .5, look: 'human', c: '#c8a04a', kind: 'warden', elite: 1, exp: 1 },
  foghorn:{ n: 'Old Foghorn', lv: 40, drop: 'toll_seal', dc: 1, look: 'mon', px: 'ogre', c: '#8aa0b0', k: 1.4, elite: 1, boss: 1, hpx: 4, tint: [['all', '#8aa4b8']], moves: ['ring', 'charge', 'slam'], exp: 1 },
  widow:  { n: 'The Keeper\'s Widow', lv: 41, drop: 'toll_seal', dc: 1, look: 'human', c: '#d8dcf0', kind: 'cultist', elite: 1, boss: 1, hpx: 4, moves: ['rain', 'adds', 'slam'], add: 'blot', exp: 1 },
  lastlight:{ n: 'The Last Light', lv: 42, drop: 'toll_seal', dc: 1, look: 'mon', px: 'eye', c: '#ffe27a', k: 2, fly: 1, elite: 1, boss: 1, hpx: 3.4, tint: [['all', '#ffdc6a']], moves: ['rain', 'ring', 'charge', 'slam'], last: 1, exp: 1 },
  duelist:{ n: 'Duelist', lv: 1, drop: 'toll_seal', dc: 0, look: 'human', c: '#8a8a9a', elite: 1, pvp: 1 },
  guard:  { n: 'Vault Guard', lv: 13, drop: 'iron_bar', dc: .9, look: 'human', c: '#b08a3a', elite: 1 },
  toll:   { n: 'The Tollkeeper', lv: 15, drop: 'toll_seal', dc: 1, look: 'human', c: '#e8c25a', elite: 1, boss: 1, moves: ['slam', 'ring'], last: 1 },
  // The white country
  drift:  { n: 'Drift Wolf', lv: 14, drop: 'boar_hide', dc: .85, look: 'beast', c: '#dfe8f4' },
  rime:   { n: 'Rime', lv: 15, drop: 'dusk_ore', dc: .5, look: 'mon', px: 'jelly', c: '#bfe0ff', tint: [['all', '#b4dcff']] },
  clan:   { n: 'Pale Clansman', lv: 16, drop: 'boar_hide', dc: .5, look: 'human', c: '#8aa0c0', kind: 'clan', gold: 3 },
  snowg:  { n: 'Old Snow', lv: 17, drop: 'dusk_ore', dc: .8, look: 'mon', px: 'troll', c: '#e4ecf6', k: 1.5, gold: 2, tint: [['all', '#dfe9f6']] },
  // The islands
  rockj:  { n: 'Rockpool Jelly', lv: 10, drop: 'silverfin', dc: .8, look: 'mon', px: 'jelly', c: '#f09a90', tint: [['all', '#f0a094']] },
  salt:   { n: 'Saltblood Raider', lv: 11, drop: 'boar_hide', dc: .5, look: 'human', c: '#2f7a86', kind: 'wrecker', gold: 3 },
  barn2:  { n: 'Barnacle Ogre', lv: 12, drop: 'rust_eel', dc: .9, look: 'mon', px: 'ogre', c: '#7ab0a0', k: 1.3, gold: 3, tint: [['all', '#86b8a8']] },
  // The Crownless: an army that still marches for a king it hasn't got. Then who leads each camp of it, and of the other two.
  crA:    { n: 'Crownless Deserter', lv: 6, drop: 'rough_hide', dc: .5, look: 'human', c: '#6a4a6a', kind: 'crown', gold: 2, march: 1 },
  crB:    { n: 'Crownless Pikeman', lv: 13, drop: 'boar_hide', dc: .5, look: 'human', c: '#6a4a7a', kind: 'crown', gold: 3, march: 1 },
  crC:    { n: 'Crownless Knight', lv: 19, drop: 'iron_bar', dc: .5, look: 'human', c: '#5a4a80', kind: 'crown', gold: 3, march: 1 },
  capA:   { n: 'Sergeant Mould', lv: 7, drop: 'toll_seal', dc: 1, look: 'human', c: '#8a3a4a', kind: 'crown', elite: 1, boss: 1, hpx: .55, moves: ['slam', 'charge'], cap: 'orchard' },
  capB:   { n: 'Captain Roe', lv: 14, drop: 'toll_seal', dc: 1, look: 'human', c: '#a83a4a', kind: 'crown', elite: 1, boss: 1, hpx: .6, moves: ['charge', 'ring', 'slam'], cap: 'fen' },
  capC:   { n: 'Marshal Quince', lv: 20, drop: 'toll_seal', dc: 1, look: 'human', c: '#b8343a', kind: 'crown', elite: 1, boss: 1, hpx: .65, moves: ['slam', 'rain', 'charge'], cap: 'moor' },
  capS:   { n: 'Red Nettle', lv: 13, drop: 'toll_seal', dc: 1, look: 'human', c: '#c8483a', kind: 'wrecker', elite: 1, boss: 1, hpx: .6, moves: ['charge', 'slam', 'ring'], cap: 'isles' },
  capF:   { n: 'Hersir Unn', lv: 18, drop: 'toll_seal', dc: 1, look: 'human', c: '#5a80b8', kind: 'clan', elite: 1, boss: 1, hpx: .65, moves: ['ring', 'slam', 'charge'], cap: 'frost' },
  // Under the orchard, inside a ship, under the snow, and in the keep on the moor
  cooper: { n: 'Cellar Cooper', lv: 6, drop: 'rough_hide', dc: .8, look: 'human', c: '#8a5a2a', kind: 'burner', elite: 1 },
  vat:    { n: 'The Big Vat', lv: 7, drop: 'feverleaf', dc: 1, look: 'mon', px: 'jelly', c: '#e8a030', k: 1.8, elite: 1, boss: 1, hpx: 2.4, tint: [['all', '#e8a030']], moves: ['ring', 'slam'] },
  scrump: { n: 'Old Scrumpy', lv: 8, drop: 'toll_seal', dc: 1, look: 'mon', px: 'ogre', c: '#c07048', k: 1.5, elite: 1, boss: 1, hpx: 2.8, tint: [['all', '#c8764c']], moves: ['charge', 'slam', 'ring'], last: 1 },
  hand:   { n: 'Drowned Deckhand', lv: 12, drop: 'silverfin', dc: .8, look: 'human', c: '#3f7f86', kind: 'knight', elite: 1 },
  galley: { n: 'The Ship\'s Cook', lv: 13, drop: 'rust_eel', dc: 1, look: 'human', c: '#e8e0d0', kind: 'burner', elite: 1, boss: 1, hpx: 3, moves: ['rain', 'slam'] },
  almost: { n: 'Captain Almost', lv: 14, drop: 'toll_seal', dc: 1, look: 'human', c: '#2a5a9a', kind: 'tidecaller', elite: 1, boss: 1, hpx: 3.4, moves: ['charge', 'adds', 'rain'], add: 'rockj', last: 1 },
  thrall: { n: 'Frozen Thrall', lv: 17, drop: 'boar_hide', dc: .8, look: 'human', c: '#a8c8e8', kind: 'clan', elite: 1 },
  skald:  { n: 'The Skald', lv: 18, drop: 'veil_silk', dc: 1, look: 'human', c: '#6a7ac0', kind: 'cultist', elite: 1, boss: 1, hpx: 3.2, moves: ['ring', 'rain'] },
  jarl:   { n: 'The Jarl Under the Ice', lv: 19, drop: 'toll_seal', dc: 1, look: 'mon', px: 'troll', c: '#9ac8f0', k: 1.7, elite: 1, boss: 1, hpx: 3.4, tint: [['all', '#a0ccf4']], moves: ['slam', 'adds', 'ring'], add: 'rime', last: 1 },
  crguard:{ n: 'Crownless Guard', lv: 21, drop: 'iron_bar', dc: .8, look: 'human', c: '#5a4a80', kind: 'crown', elite: 1 },
  herald: { n: 'The Herald', lv: 21, drop: 'toll_seal', dc: 1, look: 'human', c: '#d8b04a', kind: 'crown', elite: 1, boss: 1, hpx: 3, moves: ['ring', 'adds'], add: 'crC' },
  regent: { n: 'The Lady Regent', lv: 22, drop: 'toll_seal', dc: 1, look: 'human', c: '#8a3a6a', kind: 'cultist', elite: 1, boss: 1, hpx: 3.2, moves: ['rain', 'slam'] },
  kingw:  { n: 'The King Without', lv: 23, drop: 'toll_seal', dc: 1, look: 'human', c: '#e8d8a0', kind: 'toll', elite: 1, boss: 1, hpx: 3.6, moves: ['slam', 'charge', 'rain', 'ring'], last: 1 },
  warden: { n: 'Lantern Warden', lv: 25, drop: 'star_bar', dc: .7, look: 'human', c: '#d07a3a', elite: 1 },
  wick:   { n: 'Mother Tallow', lv: 28, drop: 'toll_seal', dc: 1, look: 'human', c: '#ffb45a', elite: 1, boss: 1, moves: ['rain', 'slam', 'adds'], add: 'cultist', last: 1 },
};

// Zones join up on a grid. `ex` says which side leads where, and how far along that side the road is.
const STATION = { smith: 'anvil', carp: 'bench', leather: 'rack', cook: 'cook', alch: 'alch' };
const ZONES = {
  town:   { n: 'Lowmere', lv: 1, ex: { e: ['fields'], s: ['shore', 742], n: ['kiln', 875] }, nodes: {}, mobs: {}, npc: 11, g: ['#4a5148', '#535b50', '#3f463e'], road: '#7a6a58' },
  fields: { n: 'Hollow Fields', lv: 1, ex: { w: ['town'], e: ['fen'], n: ['gorge', 740], s: ['orchard', 580] }, nodes: { tin: 11, fever: 9, aldr: 9, fin: 6 }, mobs: { rat: 9, crow: 7, jelly: 5 }, npc: 4, g: ['#5d6b3a', '#69783f', '#4f5c33'], road: '#8d774f', dungeon: 'barn' },
  gorge:  { n: 'Rustwater Gorge', lv: 6, ex: { s: ['fields', 740], e: ['moor'], w: ['kiln'], n: ['hold', 500] }, nodes: { iron: 10, ghost: 8, bark: 8, eel: 6 }, mobs: { boar: 8, bandit: 7, ogre: 4, troll: 4 }, npc: 3, g: ['#6e4c38', '#7b5740', '#5e402f'], road: '#94714f', dungeon: 'vault' },
  veil:   { n: 'Veilwood', lv: 14, ex: { w: ['fen'], n: ['stair', 1280], s: ['waste', 1000] }, nodes: { dusk: 9, ember: 8, bark: 5 }, mobs: { wolf: 8, cultist: 8, shriek: 5, eye: 4 }, npc: 2, g: ['#363459', '#3f3c66', '#2d2b4b'], road: '#5d5378' },
  stair:  { n: 'The Sunken Stair', lv: 22, ex: { w: ['moor'], s: ['veil', 1280] }, nodes: { star: 9 }, mobs: { knight: 8, tidecaller: 7, slime: 4, swamp: 4 }, npc: 2, g: ['#24504f', '#2b5c5a', '#1d4342'], road: '#4b7470', opens: 3, dungeon: 'candle' },
  shore:  { n: 'Saltmere Strand', lv: 3, ex: { n: ['town', 742], e: ['orchard'], s: ['ship', 1100] }, nodes: { fin: 9, aldr: 6, tin: 5 }, mobs: { brine: 8, wrecker: 6 }, npc: 2, g: ['#b09a68', '#bca674', '#a08c5c'], road: '#8d774f' },
  orchard:{ n: 'Old Orchard', lv: 3, ex: { w: ['shore'], n: ['fields', 580], e: ['mere'], s: ['merrow', 760] }, nodes: { aldr: 9, fever: 9, tin: 4 }, mobs: { pig: 8, crow: 6 }, npc: 2, g: ['#5d6b3a', '#69783f', '#4f5c33'], road: '#8d774f', dungeon: 'cellar' },
  fen:    { n: 'Candlefen', lv: 10, ex: { w: ['fields'], e: ['veil'], n: ['moor', 960], s: ['mere', 960] }, nodes: { ghost: 7, eel: 8, bark: 5, fever: 4 }, mobs: { bogcap: 7, lurker: 6 }, npc: 2, g: ['#4a5a3c', '#526444', '#3e4c32'], road: '#6a6a48' },
  moor:   { n: 'Highmoor', lv: 17, ex: { w: ['gorge'], e: ['stair'], s: ['fen', 960], n: ['frost', 960] }, nodes: { dusk: 8, iron: 7, ember: 6 }, mobs: { hound: 7, giant: 5 }, npc: 2, g: ['#6a6a5a', '#747464', '#5c5c4e'], road: '#8a8272', opens: 1, dungeon: 'crown' },
  kiln:   { n: 'Kilnwick Hills', lv: 8, ex: { s: ['town', 875], e: ['gorge'] }, nodes: { iron: 7, aldr: 8, ghost: 5 }, mobs: { soot: 7, burner: 7, kogre: 4 }, npc: 2, g: ['#6a6048', '#746a50', '#5a523e'], road: '#8a7458' },
  mere:   { n: 'Glasswater', lv: 13, ex: { w: ['orchard'], e: ['waste'], n: ['fen', 960], s: ['isles', 960] }, nodes: { eel: 9, ghost: 7, dusk: 5 }, mobs: { glass: 7, walker: 7, moonlet: 4 }, npc: 2, g: ['#4a6a60', '#527468', '#3e5c52'], road: '#7a7a68' },
  waste:  { n: 'The Emberwaste', lv: 26, ex: { w: ['mere'], n: ['veil', 1000] }, nodes: { star: 8, ember: 9 }, mobs: { cinder: 8, ashen: 8, slag: 5 }, npc: 2, g: ['#4a3230', '#563a36', '#3c2826'], road: '#7a5a4c', opens: 4, dungeon: 'furnace' },
  // The Far Lamp. The ship is a place like any other, so anybody can sail, bots too: it just takes a while to reach the other end.
  ship:   { n: 'The Patient Gull', lv: 1, ex: { w: ['shore'], e: ['port'] }, inst: 1, arena: 1, sea: 1, half: 104, x0: 640, x1: 1270, nodes: {}, mobs: {}, seq: [], npc: 0, g: ['#8a6238', '#966c40', '#7a5630'], road: '#8a6238', opens: 6, exp: 1 },
  port:   { n: 'Farlamp Harbor', lv: 28, ex: { e: ['flats'], n: ['steppe', 1300], s: ['ship', 820] }, nodes: { lampf: 7, pbark: 5 }, mobs: {}, npc: 4, g: ['#b09a68', '#bca674', '#a08c5c'], road: '#8d774f', opens: 6, exp: 1 },
  flats:  { n: 'The Glass Flats', lv: 30, ex: { w: ['port'], n: ['paper', 1280] }, nodes: { sun: 7, lily: 8 }, mobs: { glint: 8, prism: 6, gleaner: 7 }, npc: 2, g: ['#a8c8c2', '#b8d6d0', '#90b0aa'], road: '#8aa8a2', opens: 6, exp: 1 },
  steppe: { n: 'Whalebone Steppe', lv: 33, ex: { s: ['port', 700], e: ['paper'] }, nodes: { lily: 6, sun: 5, lampf: 4 }, mobs: { marrow: 8, ribman: 7, washed: 4 }, npc: 2, g: ['#a09048', '#ae9c50', '#8c7e40'], road: '#94804e', opens: 6, exp: 1 },
  paper:  { n: 'Paperwood', lv: 36, ex: { w: ['steppe'], s: ['flats', 700] }, nodes: { pbark: 9, sun: 6 }, mobs: { blot: 7, clerk: 8, folded: 5 }, npc: 2, g: ['#b8b298', '#c6c0a4', '#a49e86'], road: '#94886c', opens: 6, exp: 1, dungeon: 'light' },
  light:  { n: 'The Last Lighthouse', lv: 40, ex: { w: ['paper'] }, inst: 1, raid: 8, half: 250, nodes: {}, mobs: { relief: 9, foghorn: 1, widow: 1, lastlight: 1 }, seq: ['relief', 'relief', 'relief', 'foghorn', 'relief', 'relief', 'relief', 'widow', 'relief', 'relief', 'relief', 'lastlight'], npc: 0, g: ['#4a5264', '#565e72', '#3c4454'], road: '#5a6478', opens: 6, exp: 1 },
  vault:  { n: "Tollkeeper's Vault", lv: 12, ex: { w: ['gorge'] }, inst: 1, nodes: {}, mobs: { guard: 4, toll: 1 }, seq: ['guard', 'guard', 'guard', 'guard', 'toll'], npc: 0, g: ['#40382f', '#4a4137', '#352e26'], road: '#5a4e3e', opens: 1 },
  candle: { n: 'The Candle Below', lv: 24, ex: { w: ['stair'] }, inst: 1, nodes: {}, mobs: { warden: 5, wick: 1 }, seq: ['warden', 'warden', 'warden', 'warden', 'warden', 'wick'], npc: 0, g: ['#3b2630', '#472d39', '#2f1e27'], road: '#5e3d45', opens: 5 },
  barn:   { n: 'The Long Barn', lv: 9, ex: { w: ['fields'] }, inst: 1, raid: 5, half: 250, nodes: {}, mobs: { straw: 6, sow: 1, reeve: 1 }, seq: ['straw', 'straw', 'straw', 'sow', 'straw', 'straw', 'straw', 'reeve'], npc: 0, g: ['#5a4630', '#665038', '#4a3826'], road: '#6a5236' },
  furnace:{ n: 'The Ninth Furnace', lv: 27, ex: { w: ['waste'] }, inst: 1, raid: 8, half: 250, nodes: {}, mobs: { stoker: 9, bellows: 1, abbess: 1, ninth: 1 }, seq: ['stoker', 'stoker', 'stoker', 'bellows', 'stoker', 'stoker', 'stoker', 'abbess', 'stoker', 'stoker', 'stoker', 'ninth'], npc: 0, g: ['#4a2a22', '#563228', '#38201a'], road: '#6a3a2a', opens: 4 },
  pit:    { n: 'The Sandpit', lv: 5, ex: { w: ['town'] }, inst: 1, arena: 1, half: 210, x0: 620, x1: 1300, nodes: {}, mobs: {}, seq: [], npc: 0, g: ['#8a7450', '#967e58', '#766244'], road: '#8a7450' },
  // The other two kingdoms, and the wild country each of them minds. `city` keeps the streets straight.
  hold:   { n: 'Hearnhold', lv: 6, ex: { s: ['gorge', 500], e: ['frost'] }, city: 1, nodes: {}, mobs: {}, npc: 6, g: ['#c8d4e2', '#d4deea', '#b4c2d2'], road: '#8a8c98' },
  frost:  { n: 'The White Shoulder', lv: 14, ex: { w: ['hold'], s: ['moor', 960] }, nodes: { dusk: 6, iron: 6, bark: 7 }, mobs: { drift: 8, rime: 6, clan: 6, snowg: 4 }, npc: 2, g: ['#c8d4e2', '#d4deea', '#b4c2d2'], road: '#9a94a0', dungeon: 'hush' },
  merrow: { n: 'Merrowby', lv: 3, ex: { n: ['orchard', 760], e: ['isles'] }, city: 1, nodes: { fin: 6 }, mobs: {}, npc: 6, g: ['#b8a888', '#c4b494', '#a49474'], road: '#b0a088' },
  isles:  { n: 'The Hundred Isles', lv: 10, ex: { w: ['merrow'], n: ['mere', 960] }, nodes: { eel: 7, fin: 5, ghost: 5, bark: 5 }, mobs: { rockj: 7, salt: 6, barn2: 4 }, npc: 2, g: ['#a8a468', '#b4b072', '#949058'], road: '#a89468', dungeon: 'wreck' },
  cellar: { n: 'The Cider Cellars', lv: 6, ex: { w: ['orchard'] }, inst: 1, raid: 5, half: 230, nodes: {}, mobs: { cooper: 5, vat: 1, scrump: 1 }, seq: ['cooper', 'cooper', 'cooper', 'vat', 'cooper', 'cooper', 'scrump'], npc: 0, g: ['#4a3828', '#564230', '#3c2e20'], road: '#6a4c30' },
  wreck:  { n: 'The Merry Widow', lv: 12, ex: { w: ['isles'] }, inst: 1, raid: 5, half: 230, nodes: {}, mobs: { hand: 6, galley: 1, almost: 1 }, seq: ['hand', 'hand', 'hand', 'galley', 'hand', 'hand', 'hand', 'almost'], npc: 0, g: ['#4a4438', '#565042', '#3c382e'], road: '#6a5c44' },
  hush:   { n: 'The Hall Under Snow', lv: 17, ex: { w: ['frost'] }, inst: 1, raid: 5, half: 240, nodes: {}, mobs: { thrall: 6, skald: 1, jarl: 1 }, seq: ['thrall', 'thrall', 'thrall', 'skald', 'thrall', 'thrall', 'thrall', 'jarl'], npc: 0, g: ['#4a5a70', '#56667e', '#3c4a5e'], road: '#6a7a90' },
  crown:  { n: 'Crownless Keep', lv: 21, ex: { w: ['moor'] }, inst: 1, raid: 5, half: 250, nodes: {}, mobs: { crguard: 6, herald: 1, regent: 1, kingw: 1 }, seq: ['crguard', 'crguard', 'herald', 'crguard', 'crguard', 'regent', 'crguard', 'crguard', 'kingw'], npc: 0, g: ['#40404a', '#4c4c58', '#34343e'], road: '#5a5a68', opens: 1 },
};
// Where each zone sits on the world map, in columns and rows.
const WPOS = { kiln: [0, 0], gorge: [1, 0], moor: [2, 0], stair: [3, 0], town: [0, 1], fields: [1, 1], fen: [2, 1], veil: [3, 1], shore: [0, 2], orchard: [1, 2], mere: [2, 2], waste: [3, 2], port: [4, 1], flats: [5, 2], steppe: [4, 0], paper: [5, 1], hold: [1, -1], frost: [2, -1], merrow: [1, 3], isles: [2, 3] };
const ZW = 2880, ZH = 1800, RY = 600, DX = 1400, DY = 150;   // zone size, road height, dungeon door
const IW = 1920, IH = 1200, zoneW = z => ZONES[z].inst ? IW : ZW, zoneH = z => ZONES[z].inst ? IH : ZH;   // indoors is smaller, and so are the walls of the three cities
const TX = 480, TY = 300;                          // where the middle of Lowmere starts inside its zone
const halfOf = z => ZONES[z].half || 170;
// How far you can walk: [left, right, top, bottom].
const bnd = z => { const d = ZONES[z]; return d.inst ? [d.x0 || 16, d.x1 || ZW - 16, RY - halfOf(z) + 16, RY + halfOf(z) + 12] : [8, ZW - 8, 60, ZH - 14]; };
const GATES = {};
for (const z in ZONES) { const d = ZONES[z], L = GATES[z] = []; for (const s in d.ex) { const [to, at] = d.ex[s]; L.push({ to, s, x: s === 'e' ? ZW - 14 : s === 'w' ? 14 : at, y: s === 'n' ? 80 : s === 's' ? ZH - 18 : RY }); } if (d.arena) L[0].x = d.x0 + 6; if (d.dungeon) L.push({ to: d.dungeon, s: 'd', x: DX, y: DY + 6 }); }
// The roads in a zone: one across, and one up or down to each gate in the north and south.
const ROADS = {};
for (const z in ZONES) { const E = ZONES[z].ex, xs = Object.values(E).filter(e => e[1]).map(e => e[1]).concat(ZONES[z].dungeon ? [DX] : []); ROADS[z] = { x0: E.w || z === 'town' ? -20 : Math.min(...xs), x1: E.e ? ZW + 20 : Math.max(...xs, E.w ? 1400 : 0), v: Object.keys(E).filter(s => E[s][1]).map(s => [E[s][1], s === 'n' ? -20 : RY, s === 'n' ? RY : ZH + 20]) }; }
ROADS.hold.x0 = 180; ROADS.merrow.x0 = 200; ROADS.port.x0 = 250; ROADS.kiln.x0 = 540;   // the village street, and the lane to the brickmaker
// Roads wander. How far a road is off its straight line, worked out once for each zone so that it bends around camps, people, fields and water.
const wob = (s, x) => Math.sin(x / 173 + s) * .5 + Math.sin(x / 97 + s * 2.3) * .32 + Math.sin(x / 311 + s * 4.1) * .42, bends = {};
function bendOf(z) {
  if (bends[z]) return bends[z]; const d = ZONES[z], B = bends[z] = { h: null, v: {} }; if (d.inst || z === 'town' || d.city) return B; let seed = 0; for (const c of z) seed = (seed * 31 + c.charCodeAt(0)) % 628; seed /= 100;
  const O = []; if (typeof SET !== 'undefined') for (const [, x, y] of SET[z] || []) O.push([x - 62, y - 74, x + 62, y + 8]); if (typeof HOMES !== 'undefined') for (const h of HOMES[z] || []) O.push([h.x0 - 8, roofTop(h), h.x1 + 8, h.y + 10]); if (typeof GIVERS !== 'undefined') for (const n in GIVERS) if (GIVERS[n][0] === z) O.push([GIVERS[n][1] - 34, GIVERS[n][2] - 44, GIVERS[n][1] + 34, GIVERS[n][2] + 8]);
  for (const [x, y, a, b] of (WATER[z] || {}).ponds || []) O.push([x - a * 1.2, y - b * 1.25, x + a * 1.2, y + b * 1.25]); if (z === 'fields' && typeof WHEAT !== 'undefined') WHEAT.forEach(w => O.push([w[0] - 12, w[1] - 22, w[2] + 12, w[3] + 12]));
  // u runs along the road, w across it. `ends` are the places it has to pass through exactly.
  const lay = (n, mid, ends, amp, at, s) => { const T = new Float32Array(n + 1), lo = new Float32Array(n + 1).fill(-amp), hi = new Float32Array(n + 1).fill(amp); for (let i = 0; i <= n; i++) { const u = i * 10; for (const o of O) { const [a, b, c, e] = at(o); if (u < a - 24 || u > c + 24) continue; if ((b + e) / 2 < mid) lo[i] = Math.max(lo[i], Math.min(0, e - mid + 34)); else hi[i] = Math.min(hi[i], Math.max(0, b - mid - 34)); } let k = 1; for (const q of ends) k = Math.min(k, clamp((Math.abs(u - q) - 34) / 190, 0, 1)); T[i] = clamp(wob(s, u) * amp * 1.15, lo[i], hi[i]) * k * k * (3 - 2 * k); }
    for (let r = 0; r < 14; r++) { let p = T[0]; for (let i = 1; i < n; i++) { const q = T[i]; T[i] = clamp((p + q * 2 + T[i + 1]) / 4, lo[i], hi[i]); p = q; } } return T; };
  const R = ROADS[z]; B.h = lay(ZW / 10, RY, [0, ZW, ...(z === 'gorge' ? [1140, 1200, 1260, DX] : []), ...R.v.map(v => v[0])], 118, o => o, seed); for (const v of R.v) B.v[v[0]] = lay(ZH / 10, v[0], [RY, 60, ZH - 40], 104, o => [o[1], o[0], o[3], o[2]], seed + v[0]); if (d.ex.s && ZONES[d.ex.s[0]].sea) B.v[d.ex.s[1]].fill(0); return B;
}
const along = (T, u) => { if (!T) return 0; u = clamp(u / 10, 0, T.length - 1.001); const i = u | 0; return T[i] + (T[i + 1] - T[i]) * (u - i); };
const roadY = (z, x) => RY + along(bendOf(z).h, x), roadX = (z, v, y) => v + along(bendOf(z).v[v], y);
const onRoad = (z, x, y, p = 0) => { const R = ROADS[z]; return (x > R.x0 - p && x < R.x1 + p && Math.abs(y - roadY(z, x)) < p) || R.v.some(v => y > v[1] - p && y < v[2] + p && Math.abs(x - roadX(z, v[0], y)) < p); };
// Water, so fish have somewhere to live. Ponds are [x, y, rx, ry]; a river runs top to bottom near x.
const WATER = {
  fields: { ponds: [[2240, 1430, 260, 110], [1290, 950, 240, 96]] }, gorge: { river: 1200, ponds: [[2280, 1380, 180, 74]] }, veil: { ponds: [[2330, 1220, 260, 110], [560, 950, 180, 76], [1590, 300, 150, 60]] }, orchard: { ponds: [[420, 1560, 190, 84], [1440, 930, 160, 72]] },
  fen: { ponds: [[2360, 1180, 300, 130], [700, 1520, 240, 96], [430, 320, 200, 80], [1450, 930, 280, 104], [430, 950, 200, 90], [1540, 300, 150, 60]] }, moor: { ponds: [[2300, 1330, 230, 90], [480, 930, 150, 64]] }, stair: { ponds: [[2300, 860, 260, 110], [460, 290, 210, 84], [720, 940, 260, 98], [1720, 330, 100, 54]] },
  kiln: { ponds: [[2280, 1330, 210, 90], [400, 900, 140, 60]] }, mere: { ponds: [[2300, 1240, 340, 140], [760, 1480, 260, 110], [480, 310, 330, 116], [1470, 930, 340, 130], [430, 960, 230, 92], [1480, 270, 200, 74]] }, waste: { ponds: [[2260, 1500, 200, 80], [480, 910, 190, 72], [1500, 950, 170, 64]] },
  flats: { ponds: [[2400, 1240, 240, 96], [1560, 930, 210, 74], [420, 300, 170, 62]] }, steppe: { ponds: [[2360, 1220, 240, 96], [1320, 930, 180, 70]] }, paper: { ponds: [[2300, 1420, 230, 90], [1180, 930, 190, 72], [420, 950, 150, 60]] },
  frost: { ponds: [[2250, 1450, 260, 100], [430, 900, 210, 84], [1500, 860, 190, 80]] }, isles: { ponds: [[2560, 900, 150, 66], [470, 330, 150, 60]] },
};
const riverX = y => 1200 + Math.sin(y / 88) * 46 + Math.sin(y / 31) * 9;
// ---------- the shape of the world ----------
// One drawing of the whole world, in map units: where each land lies, the coast, the mountains and the rivers. The world map is drawn from it, and so is
// the ground you walk on, so the two can't disagree. The lands lie against each other without gaps, 300 by 187.5 units each.
const CS = 300 / ZW, GC = c => 320 + 300 * c, GR = r => 361.5 + 187.5 * r;
const WLD = {
  hold: [GC(1), GR(-1)], frost: [GC(2), GR(-1)], kiln: [GC(0), GR(0)], gorge: [GC(1), GR(0)], moor: [GC(2), GR(0)], stair: [GC(3), GR(0)], town: [GC(0), GR(1)], fields: [GC(1), GR(1)], fen: [GC(2), GR(1)], veil: [GC(3), GR(1)],
  shore: [GC(0), GR(2)], orchard: [GC(1), GR(2)], mere: [GC(2), GR(2)], waste: [GC(3), GR(2)], merrow: [GC(1), GR(3)], isles: [GC(2), GR(3)], port: [1960, 800], flats: [2260, 800], steppe: [2022.5, 612.5], paper: [2322.5, 612.5],
};
// The coast, going round. The small ones are islands nobody lives on.
const COASTS = [
  [[140, 600], [128, 540], [150, 480], [136, 440], [178, 428], [222, 410], [226, 388], [190, 368], [150, 372], [118, 340], [108, 296], [140, 262], [196, 268], [250, 246], [306, 262], [352, 280], [400, 262], [438, 282], [470, 264], [498, 240], [474, 204], [466, 150], [452, 104], [476, 70], [530, 50], [574, 66], [640, 48], [700, 66], [738, 98], [770, 118], [800, 84], [850, 52], [920, 60], [980, 40], [1046, 62], [1078, 104], [1052, 150], [1084, 186], [1058, 226], [1000, 240], [950, 234], [900, 246], [898, 266], [950, 278], [1000, 292], [1050, 302], [1100, 286], [1150, 292], [1200, 262], [1262, 250], [1310, 214], [1372, 190], [1440, 170], [1478, 200], [1452, 250], [1402, 280], [1418, 330], [1384, 372], [1400, 420], [1352, 440], [1290, 434], [1236, 450], [1246, 474], [1300, 480], [1366, 468], [1404, 500], [1420, 556], [1378, 590], [1330, 598], [1270, 604], [1218, 624], [1236, 650], [1300, 642], [1352, 652], [1396, 700], [1384, 760], [1430, 810], [1470, 870], [1440, 910], [1384, 884], [1320, 862], [1262, 836], [1190, 846], [1130, 818], [1098, 770], [1072, 730], [1050, 760], [1038, 806], [1066, 850], [1050, 888], [1084, 930], [1060, 984], [1000, 1006], [930, 1020], [864, 990], [806, 1018], [776, 968], [764, 914], [738, 966], [712, 1020], [650, 1040], [600, 1080], [530, 1110], [450, 1128], [390, 1120], [372, 1090], [430, 1076], [476, 1040], [470, 980], [456, 920], [476, 860], [470, 800], [452, 744], [424, 726], [396, 762], [372, 810], [320, 836], [262, 806], [206, 820], [164, 776], [176, 728], [150, 690], [176, 660], [218, 650], [226, 628], [190, 612]],
  [[70, 690], [92, 676], [108, 700], [96, 728], [74, 720]], [[1150, 130], [1190, 108], [1226, 132], [1214, 172], [1168, 178]], [[1262, 160], [1284, 150], [1292, 172], [1270, 182]], [[1128, 930], [1176, 912], [1212, 944], [1190, 984], [1144, 976]], [[1240, 980], [1276, 966], [1300, 996], [1262, 1016]], [[1336, 960], [1358, 952], [1366, 974], [1344, 984]], [[46, 470], [72, 462], [76, 498], [50, 504]], [[848, 1050], [888, 1040], [902, 1066], [860, 1080]], [[290, 1088], [322, 1076], [336, 1104], [300, 1116]], [[226, 1060], [246, 1052], [254, 1074], [232, 1080]], [[960, 1056], [984, 1050], [990, 1072], [966, 1076]], [[330, 170], [368, 150], [396, 176], [372, 206], [338, 200]],
  [[1800, 806], [1822, 744], [1862, 712], [1842, 650], [1878, 596], [1858, 540], [1916, 514], [1986, 526], [2042, 498], [2112, 520], [2180, 494], [2252, 516], [2330, 492], [2404, 512], [2470, 498], [2506, 548], [2482, 606], [2512, 668], [2466, 710], [2436, 762], [2456, 818], [2410, 866], [2342, 902], [2262, 888], [2190, 914], [2120, 884], [2068, 906], [2006, 872], [1938, 884], [1886, 856], [1830, 862]],
];
// Seas with land all the way round. The roads between them are the only way through.
const INSEA = [
  [[545, 208], [600, 198], [660, 206], [720, 190], [780, 204], [826, 200], [850, 222], [846, 256], [806, 278], [750, 262], [690, 284], [640, 264], [590, 286], [548, 262]],
  [[600, 588], [640, 564], [690, 576], [736, 558], [790, 578], [836, 606], [828, 648], [780, 664], [742, 642], [700, 674], [650, 656], [606, 640]],
  [[285, 612], [340, 604], [400, 612], [450, 600], [488, 628], [470, 664], [410, 650], [350, 676], [290, 668], [266, 640]],
  [[960, 446], [1010, 428], [1070, 440], [1130, 428], [1154, 456], [1104, 478], [1040, 468], [985, 480]],
];
// Rivers: how wide from the middle to the bank, then the points they run through. One that reaches the edge of a land goes on in the next.
const RIV = {
  fields: [[24, [1256, -10], [1236, 150], [1180, 300], [1216, 450], [1196, 640], [1250, 780], [1290, 900]], [17, [1500, 940], [1640, 985], [1780, 930], [1960, 975], [2200, 900], [2480, 760], [2640, 560], [2760, 420], [2890, 370]]],
  orchard: [[17, [1440, 960], [1400, 1040], [1450, 1110], [1420, 1210], [1500, 1400], [1380, 1560], [1300, 1680], [1238, 1810]], [18, [2890, 1040], [2700, 1100], [2480, 1040], [2260, 1160], [2020, 1230], [1780, 1380], [1500, 1420]]],
  moor: [[18, [380, -10], [420, 190], [350, 400], [430, 600], [420, 780], [480, 900]], [20, [500, 960], [560, 1040], [520, 1120], [600, 1240], [800, 1400], [1080, 1560], [1200, 1690], [1230, 1810]]], kiln: [[16, [340, 900], [220, 930], [120, 890], [-10, 920]]],
  fen: [[24, [1230, -10], [1190, 130], [1260, 280], [1210, 430], [1250, 600], [1220, 720], [1320, 840], [1420, 930]], [22, [1500, 960], [1560, 1060], [1500, 1140], [1530, 1240], [1660, 1400], [1600, 1580], [1500, 1700], [1530, 1810]], [18, [320, 330], [180, 380], [90, 340], [-10, 370]]],
  mere: [[22, [1530, -10], [1500, 80], [1520, 190], [1480, 270]], [22, [1480, 990], [1540, 1090], [1500, 1210], [1580, 1400], [1420, 1580], [1340, 1700], [1300, 1810]], [18, [360, 990], [240, 1030], [120, 1000], [-10, 1040]]],
  veil: [[20, [1640, 290], [1760, 330], [1850, 280], [2060, 330], [2300, 250], [2560, 330], [2900, 280]]], stair: [[24, [740, 960], [800, 1080], [760, 1230], [900, 1420], [1500, 1500], [2100, 1400], [2500, 1540], [2900, 1500]]], waste: [[22, [500, 930], [560, 1040], [530, 1240], [660, 1440], [600, 1640], [680, 1820]], [20, [1540, 960], [1700, 1010], [1820, 960], [2080, 1040], [2340, 960], [2620, 1060], [2900, 1000]]],
  // Merrowby's canals, and the rivers of the north
  merrow: [[17, [496, -10], [498, 300], [494, 600], [498, 900], [496, 1240], [540, 1440], [500, 1640], [520, 1820]], [17, [1238, -10], [1242, 300], [1238, 600], [1242, 900], [1238, 1240], [1300, 1440], [1240, 1640], [1270, 1820]]], frost: [[20, [1500, 880], [1620, 960], [1760, 900], [1960, 950], [2220, 880], [2520, 980], [2900, 900]], [18, [430, 920], [360, 1030], [420, 1120], [380, 1240], [460, 1420], [360, 1600], [380, 1810]]],
  isles: [[26, [700, -10], [660, 160], [720, 330], [670, 480], [700, 600], [640, 760], [700, 930], [660, 1240], [740, 1440], [680, 1820]], [26, [1300, -10], [1250, 180], [1180, 330], [1240, 480], [1210, 600], [1260, 780], [1200, 960], [1240, 1240], [1320, 1440], [1260, 1820]], [24, [2060, -10], [2120, 240], [2040, 480], [2130, 760], [2050, 1060], [2160, 1360], [2080, 1820]], [22, [660, 1300], [900, 1340], [1260, 1290], [1640, 1350], [2080, 1290], [2900, 1340]]],
  paper: [[20, [1240, 930], [1420, 980], [1620, 930], [1960, 990], [2300, 900], [2600, 1000], [2900, 940]]], steppe: [[18, [1300, 960], [1240, 1060], [1290, 1240], [1400, 1460], [1320, 1640], [1260, 1810]]], flats: [[18, [1600, 950], [1700, 1060], [1660, 1240], [1760, 1440], [1700, 1820]]],
};
// A river as a line of close points, with a slow curve through the ones above and a width that changes a little.
const rivP = {}; function rivOf(z) {
  return rivP[z] || (rivP[z] = (RIV[z] || []).map(([w, ...P], n) => { const L = []; for (let i = 0; i + 1 < P.length; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], m = Math.max(2, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / 16)); for (let j = i ? 1 : 0; j <= m; j++) { const t = j / m, u = t * t, v = u * t, f = q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * v); L.push([f(0), f(1), w * (1 + Math.sin(L.length * .55 + n) * .1 + Math.sin(L.length * .21 + n * 2) * .12)]); } } return L; }));
}
// Smooth noise, the same every time and for everybody.
const lat = (i, j) => { let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; }, vn = (x, y) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v); return (lat(a, b) * (1 - s) + lat(a + 1, b) * s) * (1 - t) + (lat(a, b + 1) * (1 - s) + lat(a + 1, b + 1) * s) * t; }, nz = (x, y) => vn(x, y) * .55 + vn(x * 2.1 + 31, y * 2.1 + 7) * .29 + vn(x * 4.3 + 11, y * 4.3 + 53) * .16;
// How far out to sea a place on the map is, in map units. Below zero is land.
function shoreD(P, x, y) { let d = 1e9, inn = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [c, e] = P[j], u = c - a, v = e - b, t = clamp(((x - a) * u + (y - b) * v) / (u * u + v * v), 0, 1), p = a + u * t - x, q = b + v * t - y; d = Math.min(d, p * p + q * q); if ((b > y) !== (e > y) && x < (c - a) * (y - b) / (e - b) + a) inn = !inn; } return inn ? -Math.sqrt(d) : Math.sqrt(d); }
const coastD = (x, y) => { let m = 1e9; for (const P of COASTS) m = Math.min(m, shoreD(P, x, y)); for (const P of INSEA) m = Math.max(m, -shoreD(P, x, y)); return m; }, coastN = (x, y) => (nz(x / 34 + 3, y / 34 + 9) - .5) * 40 + (vn(x / 8, y / 8) - .5) * 8 + clamp(2.2 - Math.hypot((x - 925) / 150, (y - 935) / 95) * 1.4, 0, 1) * Math.max(0, (nz(x / 26 + 9, y / 26 + 2) - .47) * 420), seaMu = (x, y) => coastD(x, y) + coastN(x, y);
// Where somebody lives, works or walks, the ground is dry and level: [x, y, how far round].
const calmC = {}; function calmOf(z) {
  if (calmC[z]) return calmC[z]; const L = [], d = ZONES[z], R = ROADS[z]; if (d.dungeon) L.push([DX, 150, 170], [DX + 30, 320, 90], [DX + 20, 460, 80]); if (typeof HOMES !== 'undefined') for (const h of HOMES[z] || []) for (let x = h.x0; ; x = Math.min(h.x1, x + 90)) { L.push([x, h.y, 86], [x, h.y - 120, 86]); if (x >= h.x1) break; }
  if (typeof GIVERS !== 'undefined') for (const g in GIVERS) if (GIVERS[g][0] === z && GIVERS[g][2] < ZH) L.push([GIVERS[g][1], GIVERS[g][2], 96]); if (typeof SET !== 'undefined') for (const [t, x, y] of SET[z] || []) if (t !== 'gull') L.push([x, y, 74]); if (typeof LOOKS !== 'undefined') for (const k in LOOKS) if (LOOKS[k].z === z && LOOKS[k].at) for (const [x, y] of LOOKS[k].at) L.push([x, y, 70]);
  if (STRONG[z]) L.push([STRONG[z][0], STRONG[z][1], 230]); if (z === 'fields' && typeof WHEAT !== 'undefined') for (const [a, b, c, e] of WHEAT) for (let x = a; x <= c; x += 80) for (let y = b; y <= e; y += 80) L.push([x, y, 90]); L.push([1000, 740, 190], [960, RY, 120]);
  if (d.city) for (let x = 180; x <= IW - 60; x += 120) for (let y = 200; y <= 1100; y += 120) L.push([x, y, 60]); if (z === 'town') for (let x = 0; x <= IW + 60; x += 100) for (let y = 0; y <= IH + 100; y += 100) L.push([x, y, 120]);
  for (let x = Math.max(0, R.x0); x <= Math.min(ZW, R.x1); x += 40) L.push([x, z === 'town' ? RY : roadY(z, x), 62]); for (const v of R.v) { const S = v[1] > 0 && d.ex.s; const sea = S && ZONES[S[0]].sea; for (let y = Math.max(0, v[1]); y <= Math.min(sea ? 1150 : ZH, v[2]); y += 40) L.push([z === 'town' ? v[0] : roadX(z, v[0], y), y, 62]); } return calmC[z] = L;
}
// The sea round one land, every 10 steps: how many steps out from the shore, or below zero how far inland.
const QN = ZW / 10 + 1, QM = ZH / 10 + 1, seaR = {}, rivR = {};
const readR = (T, x, y) => { x = clamp(x / 10, 0, QN - 1.001); y = clamp(y / 10, 0, QM - 1.001); const i = x | 0, j = y | 0, u = x - i, v = y - j, o = j * QN + i; return (T[o] * (1 - u) + T[o + 1] * u) * (1 - v) + (T[o + QN] * (1 - u) + T[o + QN + 1] * u) * v; };
const stampR = (T, x, y, r, f) => { for (let j = Math.max(0, Math.ceil((y - r) / 10)); j < QM && j * 10 <= y + r; j++) for (let i = Math.max(0, Math.ceil((x - r) / 10)); i < QN && i * 10 <= x + r; i++) { const o = j * QN + i; T[o] = f(T[o], Math.hypot(i * 10 - x, j * 10 - y)); } };
function seaOf(z) {
  if (seaR[z]) return seaR[z]; const T = new Float32Array(QN * QM), X0 = WLD[z][0] - 150, Y0 = WLD[z][1] - 93.75, n = Math.ceil(QN / 5) + 1, C = []; for (let j = 0; j * 5 < QM + 5; j++) for (let i = 0; i < n; i++) C.push(coastD(X0 + i * 50 * CS, Y0 + j * 50 * CS));
  for (let j = 0; j < QM; j++) for (let i = 0; i < QN; i++) { const a = i / 5 | 0, b = j / 5 | 0, u = i / 5 - a, v = j / 5 - b, o = b * n + a; T[j * QN + i] = ((C[o] * (1 - u) + C[o + 1] * u) * (1 - v) + (C[o + n] * (1 - u) + C[o + n + 1] * u) * v + coastN(X0 + i * 10 * CS, Y0 + j * 10 * CS)) / CS; }
  for (const [x, y, r] of calmOf(z)) stampR(T, x, y, r + 150, (v, d) => Math.min(v, d - r - 26 + vn(x / 40 + d / 70, y / 40 + d / 90) * 60)); return seaR[z] = T;
}
function rivD(z) { if (rivR[z]) return rivR[z]; const T = new Float32Array(QN * QM).fill(-999); for (const L of rivOf(z)) for (const [x, y, r] of L) stampR(T, x, y, r + 90, (v, d) => Math.max(v, r - d)); return rivR[z] = T; }
const seaIn = (z, x, y) => readR(seaOf(z), x, y), hasSea = {}, seaside = z => hasSea[z] === undefined ? hasSea[z] = !!WLD[z] && seaOf(z).some(v => v > 30) : hasSea[z];
// Sea and rivers: too deep to wade. `pad` counts from the water's edge outwards.
function deepAt(k, x, y, pad = 0) { return !!WLD[k] && y <= ZH + 40 && (seaIn(k, x, y) > -pad || readR(rivD(k), x, y) > -pad || (k === 'gorge' && Math.abs(x - riverX(y)) < 34 + pad)); }
const inPond = (k, x, y, pad = 0) => ((WATER[k] || {}).ponds || []).some(q => { const [a, b, c, d] = q, m = pondR(q, Math.atan2((y - b) / d, (x - a) / c)); return ((x - a) / (c * m + pad)) ** 2 + ((y - b) / (d * m + pad)) ** 2 < 1; });
// Footbridges, away from the roads: one wherever a river has run on for a while without anybody being able to cross it. [x, y, across x, across y, half its length]
const brdg = {}; function bridgesOf(z) {
  if (brdg[z]) return brdg[z]; const B = brdg[z] = []; if (!WLD[z]) return B; const R = rivOf(z).slice(); if (z === 'gorge') R.push(Array.from({ length: 113 }, (_, i) => [riverX(i * 16), i * 16, 34]));
  for (const L of R) { let run = 250; for (let i = 4; i < L.length - 4; i++) { const [x, y, w] = L[i], [a, b] = L[i - 2], [c, d] = L[i + 2], l = Math.hypot(c - a, d - b) || 1, nx = -(d - b) / l, ny = (c - a) / l; run += 16; if (onRoad(z, x, y, 70)) { run = 0; continue; } if (run < 520 || x < 130 || x > ZW - 130 || y < 150 || y > ZH - 130 || Math.max(Math.abs(nx), Math.abs(ny)) < .93 || (Math.abs(ny) > .5 && w > 24)) continue; const e = w + 24, dry = s => { const X = x + nx * s * e, Y = y + ny * s * e; return !deepAt(z, X, Y, 4) && !inPond(z, X, Y, 12) && !deepAt(z, X + nx * s * 40, Y + ny * s * 40, 4); }; if (!dry(1) || !dry(-1) || inPond(z, x, y, 30) || B.some(q => Math.hypot(q[0] - x, q[1] - y) < 300)) continue; B.push(Math.abs(nx) > Math.abs(ny) ? [x, y, 1, 0, w + 14] : [x, y, 0, 1, w + 14]); run = 0; } } return B;
}
const onBridge = (z, x, y, p = 0) => bridgesOf(z).some(([a, b, u, v, l]) => Math.abs(u ? x - a : y - b) < l + 12 && Math.abs(u ? y - b : x - a) < 15 + p);
function inWater(k, x, y, pad = 0) {
  const w = WATER[k]; if (y > ZH + 40 || !w && !WLD[k]) return false; if (w && w.ponds && w.ponds.some(q => { const [a, b, c, d] = q, k = pondR(q, Math.atan2((y - b) / d, (x - a) / c)); return ((x - a) / (c * k + pad)) ** 2 + ((y - b) / (d * k + pad)) ** 2 < 1; })) return true;
  return deepAt(k, x, y, pad) && !onRoad(k, x, y, 24) && !onBridge(k, x, y);   // a road over water is a bridge
}
// The line round everything above zero in one of these tables, as closed loops. Anything at the edge of the table is closed off 60 steps beyond it.
function contour(at, n = QN, m = QM, s = 10) {
  const X = i => i < 0 ? -60 : i >= n ? (n - 1) * s + 60 : i * s, Y = j => j < 0 ? -60 : j >= m ? (m - 1) * s + 60 : j * s, W = n + 2, V = new Float32Array(W * (m + 2)).fill(-1); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) V[(j + 1) * W + i + 1] = at(j * n + i, i, j); const N = new Map(), P = new Map();
  const cut = (i, j, h) => { const k = ((j + 1) * W + i + 1) * 2 + h; if (!P.has(k)) { const a = V[(j + 1) * W + i + 1], b = h ? V[(j + 2) * W + i + 1] : V[(j + 1) * W + i + 2], t = a / (a - b || 1e-6); P.set(k, h ? [X(i), Y(j) + (Y(j + 1) - Y(j)) * t] : [X(i) + (X(i + 1) - X(i)) * t, Y(j)]); } return k; };
  for (let j = -1; j < m; j++) for (let i = -1; i < n; i++) { const o = (j + 1) * W + i + 1, a = V[o] > 0, b = V[o + 1] > 0, c = V[o + W + 1] > 0, d = V[o + W] > 0; if (a === b && b === c && c === d) continue; const E = []; if (a !== b) E.push([b, cut(i, j, 0)]); if (b !== c) E.push([c, cut(i + 1, j, 1)]); if (c !== d) E.push([d, cut(i, j + 1, 0)]); if (d !== a) E.push([a, cut(i, j, 1)]); for (let q = 0; q < E.length; q++) if (E[q][0]) N.set(E[q][1], E[(q + 1) % E.length][1]); }
  const L = [], seen = new Set(); for (const k of N.keys()) { if (seen.has(k)) continue; const R = []; let c = k; while (c !== undefined && !seen.has(c)) { seen.add(c); R.push(P.get(c)); c = N.get(c); } if (R.length > 5) L.push(R); } return L;
}
// Everything wet in a land as closed shapes, for whoever draws it. The sea is one shape made of several loops.
const shapePath = (P, f = q => q) => { const p = new Path2D(); for (const L of P.loops || [P]) { L.forEach((q, i) => i ? p.lineTo(...f(q)) : p.moveTo(...f(q))); p.closePath(); } return p; };
const wetSh = {}; function wetShapes(z) {
  if (wetSh[z]) return wetSh[z]; const L = []; if (seaside(z)) { const T = seaOf(z), P = []; P.loops = contour(o => T[o]); P.sea = 1; if (P.loops.length) L.push(P); }
  const W = WATER[z] || {}, R = rivOf(z).slice(); if (W.river) { const P = []; for (let y = -10; y <= ZH + 10; y += 6) P.push([riverX(y), y, 34]); R.push(P); }
  for (const Q of R) { const A = [], B = []; Q.forEach((p, i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; A.push([p[0] + nx * p[2], p[1] + ny * p[2]]); B.unshift([p[0] - nx * p[2], p[1] - ny * p[2]]); }); const P = A.concat(B); P.riv = 1; L.push(P); }
  for (const q of W.ponds || []) { const [x, y, a, b] = q, P = [], n = a > 900 ? 420 : 110; for (let i = 0; i < n; i++) { const t = i / n * 6.283, w = pondR(q, t); P.push([x + Math.cos(t) * a * w, y + Math.sin(t) * b * w]); } L.push(P); } return wetSh[z] = L;
}
// ---------- whose country is it ----------
// Lands run into each other along a crooked line, not a straight one: how far a place is inside the country of land o, in map units, wherever the line of the grid is.
const warpXY = (x, y) => [x + (nz(x / 46 + 71, y / 46 + 13) - .5) * 190 + (vn(x / 7, y / 7) - .5) * 9, y + (nz(x / 46 + 17, y / 46 + 91) - .5) * 175 + (vn(x / 7 + 50, y / 7 + 9) - .5) * 9], inLand = (o, u, v) => Math.min(150 - Math.abs(u - WLD[o][0]), 93.75 - Math.abs(v - WLD[o][1]));
const nextTo = z => Object.keys(WLD).filter(o => o !== z && Math.abs(WLD[o][0] - WLD[z][0]) < 330 && Math.abs(WLD[o][1] - WLD[z][1]) < 210);
// The edge of a lake at an angle: coves and points, never an oval. The sea has a longer edge, so it gets smaller, closer bays.
function pondR([a, b, c], t) { const s = a * .013 + b * .029; return c > 900 ? 1 + Math.sin(t * 9 + s) * .05 + Math.sin(t * 17 + s * 2) * .055 + Math.sin(t * 31 + s) * .03 + Math.sin(t * 53) * .015 : .94 + Math.sin(t * 2 + s) * .11 + Math.sin(t * 3 + s * 2.1) * .12 + Math.sin(t * 5 + s * 3.7) * .075 + Math.sin(t * 8 + s * 1.3) * .035 + Math.sin(t * 13 + s) * .018; }
// Camps that somebody has taken and means to keep: [x, y, who stands about, who leads them, who they are, what they fly]. While the leader is down the place is yours.
const STRONG = {
  orchard: [420, 900, 'crA', 'capA', 'crown', 'The Mouldy Camp'], fen: [1660, 760, 'crB', 'capB', 'crown', 'Roe\'s Ditch'], moor: [1000, 330, 'crC', 'capC', 'crown', 'Quince\'s Field'],
  isles: [1560, 830, 'salt', 'capS', 'salt', 'Nettle\'s Landing'], frost: [1640, 540, 'clan', 'capF', 'clan', 'The Long Fires'],
};
const nearCamp = (z, x, y, p = 0) => { const c = STRONG[z]; return !!c && Math.abs(x - c[0]) < 150 + p && Math.abs(y - c[1]) < 104 + p; };
const TOWN_SPOTS = {
  bank: { n: 'Bank', x: 690, y: 522 }, stable: { n: 'Stable', x: 480, y: 520 }, post: { n: 'Mailbox', x: 932, y: 545 }, forge: { n: 'Forge', x: 1024, y: 520 }, shop: { n: 'Timber Yard', x: 1340, y: 520 },
  kitchen: { n: 'The Dented Ladle', x: 575, y: 848 }, ah: { n: 'Auction Hall', x: 960, y: 908 }, store: { n: 'Outfitter', x: 1335, y: 850 }, board: { n: 'Guild Board', x: 1080, y: 690 }, reg: { n: 'Guild Registrar', x: 766, y: 716 }, arena: { n: 'The Sandpit', x: 1650, y: 528 }, gbk: { n: 'Guild Bank', x: 1238, y: 854 },
  // Things are made at these, beside the buildings.
  anvil: { n: 'Anvil', x: 1112, y: 536 }, bench: { n: 'Workbench', x: 1440, y: 536 }, rack: { n: 'Tanning Rack', x: 1512, y: 540 }, cook: { n: 'Cooking Fire', x: 418, y: 850 }, alch: { n: 'Alchemy Table', x: 360, y: 846 },
};

// The people you talk to in Lowmere: name, what they are, how far they stand from the middle of the building, a number for hair and face, and what they wear.
const KEEPERS = {
  bank: ['Corrin Vale', 'Banker', 98, 1, '#6a4a8a'], ah: ['Hesk', 'Auctioneer', -26, 2, '#8a3a3a'], forge: ['Odda', 'Blacksmith', 32, 4, '#5a4a44'], shop: ['Wil Tarrow', 'Timber Merchant', 32, 0, '#5a7a4a'],
  kitchen: ['Bessamy', 'Innkeeper', 82, 5, '#a8743a'], store: ['Pell Sutter', 'Bags & Loot Buyer', 80, 1, '#4a6a8a'], stable: ['Joss', 'Stable Master', 34, 4, '#8a5a3a'], arena: ['Registrar Quill', 'Arena Master', 34, 2, '#7a4a7a'], reg: ['Maud Tally', 'Guild Registrar', -38, 5, '#3a5a8a'],
};
let keeperPos = k => ({ x: TOWN_SPOTS[k].x + KEEPERS[k][2], y: TOWN_SPOTS[k].y + 12 });
// Where a customer stops: in front of the keeper, or at the bench or box itself.
let standAt = k => KEEPERS[k] ? { x: keeperPos(k).x, y: keeperPos(k).y + 24 } : { x: TOWN_SPOTS[k].x, y: TOWN_SPOTS[k].y + 22 };
const STN = { anvil: 1, bench: 1, rack: 1, cook: 1, alch: 1 };
const CLASSES = {
  bulward: { n: 'Pikeward', d: 'Heavy armor. Soaks hits for a party.', hp: 1.3, atk: .92, arm: 1.3, range: 18, ab: 'Brace', abd: 'Halves damage taken for 6 s', cd: 14, c: '#c98a3a' },
  hexer:   { n: 'Hexer', d: 'Fights from range. Kills fast, breaks easily.', hp: .82, atk: 1.25, arm: .8, range: 90, ab: 'Withering Bolt', abd: 'One hit for 3x damage', cd: 9, c: '#8b5fd0' },
  mender:  { n: 'Mender', d: 'Heals itself and your characters nearby.', hp: 1, atk: .95, arm: 1, range: 60, ab: 'Kindle', abd: 'Heals nearby allies for 35%', cd: 12, c: '#5fb089' },
};
// Abilities 2 and 3 open at levels 4 and 9. Keys 1, 2 and 3 in the game.
const ABIL = {
  bulward: [['Shove', 'Double damage, and the target staggers for 2 s', 8, 4], ['Rally', 'You and your group get back 20% health', 20, 9]],
  hexer: [['Cinder Ring', 'Burns everything around your target', 12, 4], ['Step Aside', 'Flicker away from danger and lose your pursuers', 16, 9]],
  mender: [['Scald', 'Hot oil. Double damage', 8, 4], ['Long Light', 'Your group heals steadily for 10 s', 24, 9]],
};
const RARES = { rat: 'Old Whiskers', crow: 'The Sunday Coat', boar: 'Mudmother', bandit: 'Exact Change', wolf: 'Pale Ansel', cultist: 'The Soloist', knight: 'Captain Harl', tidecaller: 'Low Bell', jelly: 'Second Helping', ogre: 'Uncle Culvert', troll: 'Landslip', shriek: 'The Understudy', eye: 'Old Vigil', slime: 'Bronze Tongue', swamp: 'Grandfather Silt', brine: 'Salt Aunt', pig: 'The Last Apple', wrecker: 'Finders Keith', bogcap: 'Choirmaster', lurker: 'Old Soak', hound: 'Grey Margaret', giant: 'Bad Tuesday', soot: 'Aunt Clinker', burner: 'Foreman Ash', kogre: 'The Old Flue', glass: 'Best Window', walker: 'Deep Margery', moonlet: 'Second Moon', cinder: 'Good Boy', ashen: 'Brother Last', slag: 'Uncle Grate', glint: 'Best China', prism: 'Second Opinion', gleaner: 'Aunt Shard', marrow: 'Good Boy', ribman: 'Slats', washed: 'High Tide Harold', blot: 'The Signature', clerk: 'Form Nine', folded: 'Unread Letter' };
const RAR = [{ n: 'Common', c: '#d8d4dc', m: 1 }, { n: 'Uncommon', c: '#4fd860', m: 1.18 }, { n: 'Rare', c: '#4a9cff', m: 1.4 }, { n: 'Epic', c: '#c46bff', m: 1.75 }, { n: 'Legendary', c: '#ff9a2e', m: 2.2 }];
const GEAR_WORDS = { w: ['Hook', 'Cleaver', 'Pike', 'Wand', 'Censer', 'Hatchet'], a: ['Coat', 'Hauberk', 'Wraps', 'Cuirass', 'Mantle'], h: ['Hood', 'Helm', 'Cap', 'Visor'], b: ['Boots', 'Treads', 'Clogs', 'Greaves'], c: ['Locket', 'Pendant', 'Lantern Charm', 'Knucklebone'],
  s: ['Shoulders', 'Pauldrons', 'Spaulders'], k: ['Cloak', 'Cape', 'Shawl'], g: ['Gloves', 'Mitts', 'Gauntlets'], e: ['Belt', 'Sash', 'Girdle'], l: ['Leggings', 'Trousers', 'Legguards'], r: ['Ring', 'Band', 'Signet'] };
// Everything you can put on, in the order it's shown. t and u are both for trinkets. The small pieces add a share of their power as armor (and rings to attack as well).
const WEARS = ['w', 'h', 's', 'k', 'a', 'g', 'e', 'l', 'b', 'c', 'r', 't', 'u', 'q'], WARM = { a: 1, c: .4, h: .3, b: .22, l: .16, s: .12, r: .12, q: .12, g: .09, k: .07, e: .07 }, WATK = { c: .4, r: .12, q: .12 }, BAGK = ['b1', 'b2', 'b3', 'b4'];   // two rings (r and q), and four places to hang a bag
// Trinkets each do one thing of their own. [name, from level, what it does, plain bonuses, icon color]
const SLOTN0 = { w: 'Weapon', h: 'Head', s: 'Shoulders', k: 'Back', a: 'Chest', g: 'Hands', e: 'Waist', l: 'Legs', b: 'Feet', c: 'Neck', r: 'Finger', t: 'Trinket', u: 'Trinket', q: 'Finger', bg: 'Bag', b1: 'Bag', b2: 'Bag', b3: 'Bag', b4: 'Bag' };
const TRK = {
  jar: ['Jar of Fireflies', 1, 'Lights the ground around you in the dark.', { regen: .3 }, '#c8f060'],
  pebble: ['Lucky Pebble', 2, 'It was in your boot. You kept it.', { luck: .15 }, '#8ab0d8'],
  match: ['Burnt Matchbook', 3, '12% chance to burn what you hit for 60% extra damage.', 0, '#ff8a3a'],
  button: ['Old Soldier\'s Button', 4, 'Heals a quarter of your health when you drop below a third. Rests for 2 minutes.', 0, '#e0c060'],
  dice: ['Loaded Dice', 5, 'One hit in ten lands twice.', 0, '#f0ece0'],
  thimble: ['Widow\'s Thimble', 6, 'The first blow of every fight does half as much to you.', 0, '#b8c4d8'],
  candle: ['Candle End', 7, '10% more damage underground.', 0, '#ffe08a'],
  goose: ['Pocket Goose', 8, 'Honks at whatever you hit first, which stops it for a moment.', { move: .03 }, '#ffffff'],
  moth: ['Moth in a Bottle', 9, '10% more damage at night.', 0, '#b89af0'],
  hour: ['Cracked Hourglass', 10, 'Every kill takes 3 seconds off all your cooldowns.', 0, '#7ad8e8'],
  coin: ['Ferryman\'s Coin', 12, 'When you would die, you don\'t. Once every 8 hours.', 0, '#ffc928'],
  tooth: ['Eel Tooth', 14, 'It is still hungry.', { leech: .02 }, '#8fd0a8'],
  bell: ['Cat Bell', 16, 'Coins come when it rings.', { gold: .15 }, '#ffd040'],
};
const GEAR_PRE = ['Miller\'s', 'Rustbitten', 'Gravedigger\'s', 'Moth-Eaten', 'Watchman\'s', 'Veiled', 'Saltworn', 'Tallow', 'Orphan\'s', 'Lowmere'];

// Detection: each signal has a weight (Lanternworks' attention) that patches raise.
const SIGNALS = { timing: 'Click timing', path: 'Movement paths', chat: 'Player reports', session: 'Session length', trade: 'Trade graph', exploit: 'Impossible actions' };

// hrs = dev hours, usd = cost, cred = LowTide standing needed
const MODULES = {
  gather:  { n: 'Gather loop', g: 'Jobs', hrs: 2, d: 'Walks to a zone, works one kind of node, returns to the bank when the bag fills.' },
  combat:  { n: 'Combat loop', g: 'Jobs', hrs: 5, req: ['gather'], d: 'Hunts one kind of monster for hides, gold and experience.' },
  refine:  { n: 'Auto-refine', g: 'Jobs', hrs: 5, req: ['gather'], d: 'Turns bank materials into bars, food and potions.' },
  smith:   { n: 'Auto-smith', g: 'Jobs', hrs: 10, usd: 20, req: ['refine', 'chain2'], d: 'Crafts weapons and armor from bank materials.' },
  sell:    { n: 'Auction runner', g: 'Jobs', hrs: 6, req: ['gather'], d: 'Sells bank stock at the Auction Hall, with a price floor you set.' },
  party:   { n: 'Party sync', g: 'Jobs', hrs: 16, usd: 60, req: ['combat', 'ability', 'food'], d: 'Bots regroup, enter dungeons together and focus one target.' },
  chain2:  { n: 'Two-step plans', g: 'Plans', hrs: 4, req: ['gather'], d: 'Plans can hold two steps and repeat.' },
  chain4:  { n: 'Four-step plans', g: 'Plans', hrs: 9, req: ['chain2'], d: 'Plans can hold four steps.' },
  chain8:  { n: 'Eight-step plans', g: 'Plans', hrs: 20, usd: 90, req: ['chain4'], d: 'Plans can hold eight steps.' },
  profiles:{ n: 'Saved profiles', g: 'Plans', hrs: 4, req: ['chain2'], d: 'Save a plan and load it on any account.' },
  remote:  { n: 'Companion hook', g: 'Plans', hrs: 8, req: ['sell'], d: 'Use the bank, forge and auction from anywhere, not only in Lowmere.' },
  food:    { n: 'Eats when hurt', g: 'Combat', hrs: 4, req: ['combat'], d: 'Takes cooked food out of the bank and eats it below half health.' },
  ability: { n: 'Uses abilities', g: 'Combat', hrs: 6, req: ['combat'], d: 'Fires the class ability on cooldown.' },
  spec:    { n: 'Auto-specialize', g: 'Combat', hrs: 5, req: ['combat'], d: 'Spends skill points for you, filling the tree you pick first.' },
  quest:   { n: 'Quest runner', g: 'Jobs', hrs: 12, usd: 15, req: ['combat', 'chain2'], d: 'Takes quests, does them and hands them in. The fastest way to raise a character.' },
  equip:   { n: 'Auto-equip', g: 'Combat', hrs: 5, req: ['combat'], d: 'Wears any looted upgrade right away.' },
  rhythm1: { n: 'Rhythm v1', g: 'Humanizers', hrs: 4, req: ['gather'], sig: 'timing', m: .4, slow: .05, d: 'Random pauses between clicks.' },
  rhythm2: { n: 'Rhythm v2', g: 'Humanizers', hrs: 12, usd: 40, req: ['rhythm1'], sig: 'timing', m: .65, slow: .07, d: 'Pauses modelled on your own recorded clicks.' },
  rhythm3: { n: 'Rhythm v3', g: 'Humanizers', hrs: 28, usd: 180, cred: 30, req: ['rhythm2'], sig: 'timing', m: .8, slow: .08, d: 'Gets tired, gets distracted, misclicks.' },
  path1:   { n: 'Drift v1', g: 'Humanizers', hrs: 4, req: ['gather'], sig: 'path', m: .4, slow: .04, d: 'Wobbles off the straight line.' },
  path2:   { n: 'Drift v2', g: 'Humanizers', hrs: 12, usd: 40, req: ['path1'], sig: 'path', m: .65, slow: .06, d: 'Takes different routes and second-best nodes.' },
  path3:   { n: 'Drift v3', g: 'Humanizers', hrs: 28, usd: 180, cred: 30, req: ['path2'], sig: 'path', m: .8, slow: .07, d: 'Wanders off to look at things.' },
  chat1:   { n: 'Smalltalk v1', g: 'Humanizers', hrs: 6, req: ['gather'], sig: 'chat', m: .45, slow: 0, d: 'Answers whispers with "lol" and "brb".' },
  chat2:   { n: 'Smalltalk v2', g: 'Humanizers', hrs: 14, usd: 50, req: ['chat1'], sig: 'chat', m: .75, slow: .01, d: 'Holds a short conversation about the weather.' },
  sched1:  { n: 'Bedtime', g: 'Humanizers', hrs: 6, req: ['rhythm1'], sig: 'session', m: .6, slow: 0, d: 'Logs off from 02:00 to 07:00, like a person.' },
  sched2:  { n: 'Shift work', g: 'Humanizers', hrs: 14, usd: 60, req: ['sched1'], sig: 'session', m: .85, slow: 0, d: 'Several short breaks a day in place of one long sleep.' },
  mule1:   { n: 'Quiet transfers', g: 'Humanizers', hrs: 8, usd: 20, req: ['sell'], sig: 'trade', m: .45, slow: 0, d: 'Splits bank deposits into ordinary-looking amounts.' },
  mule2:   { n: 'Shell guilds', g: 'Humanizers', hrs: 20, usd: 120, cred: 15, req: ['mule1'], sig: 'trade', m: .8, slow: 0, d: 'Routes goods through six fake guilds.' },
  heatmon: { n: 'Heat monitor', g: 'Instruments', hrs: 2, req: ['gather'], d: 'Estimates how suspicious each account looks to Lanternworks. Adds a heat gauge to your bot.' },
  heatlog: { n: 'Heat breakdown', g: 'Instruments', hrs: 4, req: ['heatmon'], d: 'Splits heat into the habits that cause it.' },
  profit:  { n: 'Profit tracker', g: 'Instruments', hrs: 4, req: ['gather'], d: 'Shows gold value per day for each bot.' },
  market:  { n: 'Market scanner', g: 'Instruments', hrs: 8, usd: 15, req: ['sell'], d: 'Adds trend arrows and price history to the Auction Hall.' },
  sight:   { n: 'Node sight', g: 'Exploits', hrs: 10, cred: 8, req: ['gather'], d: 'Reads node positions from memory. Gathers 25% faster. Adds a little heat.' },
  speed:   { n: 'Quickstep', g: 'Exploits', hrs: 12, cred: 14, req: ['path1'], d: 'Moves 60% faster than the game allows. Adds a lot of heat.' },
  blink:   { n: 'Doorstep', g: 'Exploits', hrs: 24, usd: 100, cred: 25, req: ['speed'], d: 'Teleports between zones. Lanternworks looks for this first.' },
};
const HUMANIZER_FAMS = { rhythm: ['rhythm3', 'rhythm2', 'rhythm1'], path: ['path3', 'path2', 'path1'], chat: ['chat2', 'chat1'], sched: ['sched2', 'sched1'], mule: ['mule2', 'mule1'] };
const FAM_LABEL = { rhythm: 'Rhythm', path: 'Drift', chat: 'Smalltalk', sched: 'Sleep schedule', mule: 'Quiet transfers' };

const NAMES = ['Tamsin', 'Orrick', 'Pellow', 'Briarly', 'Cudworth', 'Maeven', 'Dunstan', 'Isolde', 'Fennick', 'Wrenna', 'Garrow', 'Lysa', 'Hobb', 'Quillon', 'Sorrel', 'Tobiah', 'Ansel', 'Merrit', 'Yarrow', 'Corvin'];
const PLAYERS = ['xXdarkpikeXx', 'Bramblewine', 'legolaz_04', 'SirLootsAlot', 'mira', 'Pancakes', 'HealzPlz', 'Thornwick', 'noodle', 'Grandpa_Joe', 'Ashfall', 'kikiB', 'Dreadmuffin', 'Oswin', 'zugzug', 'tallowgirl', 'RustyPete', 'Venn', 'moonpie77', 'Brother Hank'];
const CHATTER = [
  'anyone selling bars? ah is crazy today', 'LF1M tollkeeper need pikeward', 'how do i get out of lowmere', 'WTS fine lantern charm pst',
  'my mom needs the phone brb', 'did they nerf boars again', 'gz', 'who keeps taking all the ore', 'is veilwood worth it at 13',
  'selling cooked fish by the stack', 'servers felt laggy last night', 'hexer is so broken lol', 'the music in the gorge slaps',
  'first char ever, hi everyone!!', 'why is everyone named Legolas', 'lost my hatchet in a lake', 'just hit 20!!!', 'patch notes are up',
  'soup kitchen guild is recruiting, nice people only', 'i miss beta', 'bank alt named bank', 'does anyone actually read quests',
];

// Maintenance patches. sz: x an expansion, big new content, small everything else. dl: small, but there is something to download. The number comes from nextVer().
// w = detection weights added, price = item demand shift. was: the number it had before v25, for old saves.
const PATCHES = [
  { was: '1.1', sz: 'big', t: 'Highmoor', notes: ['New zone: Highmoor, with Crownless Keep on top of it.', 'New dungeon: The Tollkeeper\'s Vault. Bring friends.', 'Added a server-side log of time between clicks.', 'Boars are slightly less upset.'], w: { timing: .25 }, price: { iron_bar: 1.25, mend_draught: 1.2 } },
  { was: '1.2', sz: 'small', t: 'Small fixes', notes: ['Game Masters can now view movement trails.', 'Feverleaf potions sell for more at the hospital quest.', 'Fixed a door.'], w: { path: .3, exploit: .2 }, price: { mend_draught: 1.4, tin_ore: .85 } },
  { was: '1.3', sz: 'big', t: 'The Sunken Stair', notes: ['New zone: The Sunken Stair, for levels 22 and up.', 'Starmetal has been discovered.', 'Reporting a player now takes one click.'], w: { chat: .4, timing: .1 }, price: { star_ore: 1.3, dusk_bar: 1.2 } },
  { was: '1.4', sz: 'big', t: 'The Emberwaste', notes: ['New zone: The Emberwaste, for levels 26 and up, and a raid under it: The Ninth Furnace.', 'Characters now earn rested bonuses for logging off.', 'We are reviewing accounts with unusually long sessions.', 'Iron supply adjusted.'], w: { session: .45 }, price: { iron_ore: .8, ghost_tonic: 1.3 } },
  { was: '1.5', sz: 'big', t: 'The Candle Below', notes: ['New dungeon: The Candle Below.', 'Our economy team can now follow items between characters.', 'Mother Tallow is waiting.'], w: { trade: .5, path: .1 }, price: { star_bar: 1.3, ember_elixir: 1.25 } },
  { was: '2.0', sz: 'x', t: 'The Far Lamp', notes: ['The Far Lamp, the first Everdusk expansion, is here. The Patient Gull sails from the pier on Saltmere Strand.', 'Four new lands over the water, for levels 28 to 40, and a raid: The Last Lighthouse.', 'The level cap is now 40 for everybody who has the expansion.', 'Improved the sea.'], w: { path: .1, trade: .1 }, price: { star_bar: 1.2, eel_pie: 1.2 } },
  { was: '2.1', sz: 'small', dl: 1, t: 'Small fixes', notes: ['Improved detection across every system.', 'Thank you to the players who wrote in.'], w: { timing: .2, path: .2, chat: .1, session: .1, trade: .1, exploit: .4 }, price: { star_blade: 1.2 } },
  { was: '2.2', sz: 'small', t: 'Harvest', notes: ['It is harvest time in Lowmere. Food is in demand.', 'Click timing models retrained.'], w: { timing: .25 }, price: { eel_pie: 1.6, fried_fin: 1.8 } },
  { was: '2.3', sz: 'small', dl: 1, t: 'Small fixes', notes: ['Movement data is now kept for ninety days.', 'Duskite weapons rebalanced upward.'], w: { path: .25, session: .1 }, price: { dusk_glaive: 1.4 } },
];
const mobName = m => m.rare ? RARES[m.type] : m.name || MOBS[m.type].n;
