// Idle Hands - what the other two kingdoms and the country round them are made of: snow, islands, streets, and the camps people fight over.

// ---------- things that stand there ----------
const SNOWED = [['all', '#c2d6e8']], CROWNC = '#6a4a86', FLYC = { crown: CROWNC, salt: '#2f7a86', clan: '#5a7ab0' };
Object.assign(PROPS, {
  spine: cut('piG', SNOWED), spine2: cut('piC', SNOWED), sbush: cut('bushA', SNOWED), srock: cut('rkA', [['all', '#cfdcea']]), srock2: cut('rkC', [['all', '#cfdcea']]), palm: cut('trB', [[40, 160, '#9ac04a']]),
  // Sharpened logs, and the pole somebody's colors hang on
  pali: [84, 50, p => { p.shadow(42, 45, 38, 4); for (let i = 0; i < 9; i++) { const x = 7 + i * 8.8, h = 33 + (i * 5 % 4) * 1.6; p.poly([[x - 4, 46], [x - 4, 46 - h + 6], [x, 46 - h - 2], [x + 4, 46 - h + 6], [x + 4, 46]], i % 2 ? '#8a6038' : '#7a5230', 1.2); p.line(x - 1.6, 44, x - 1.6, 46 - h + 8, .8, '#a87c4c'); } p.line(4, 26, 80, 26, 3.4, '#5a3a22'); p.line(4, 38, 80, 38, 3.4, '#5a3a22'); }],
  pole: [24, 92, p => { p.shadow(12, 88, 7, 2); p.line(12, 88, 12, 6, 3.6, INK); p.line(12, 88, 12, 6, 2, '#8a6238'); p.oval(12, 5, 2.6, 2.6, '#e8c25a'); }],
});
Object.assign(SET, {
  hold: [['stall', 980, 726], ['stall2', 1110, 726], ['well', 1048, 804], ['fire', 1164, 790], ['crate', 1158, 732], ['barrel', 420, 566], ['logs', 210, 566], ['logs', 226, 590], ['crate', 590, 552], ['barrel', 1546, 556], ['srock', 1870, 330], ['srock', 220, 300], ['barrel', 930, 882], ['stone', 1640, 700], ['stone', 1700, 690]],
  merrow: [['stall3', 1078, 722], ['stall2', 1172, 722], ['cbench', 1124, 800], ['well', 1400, 716], ['barrel', 440, 556], ['crate', 462, 562], ['barrel', 742, 552], ['crate', 1350, 556], ['crate', 1370, 564], ['tent', 1650, 706], ['barrel', 1700, 716], ['planter', 846, 556], ['planter', 1176, 556]],
  frost: [['tent', 640, 466], ['fire', 744, 512], ['crate', 602, 480], ['stone', 1120, 330], ['stone', 1170, 306], ['stone', 1224, 330]],
  isles: [['tent', 360, 466], ['barrel', 322, 480], ['crate', 474, 484], ['fire', 372, 512], ['logs', 980, 860], ['crate', 1010, 870]], cellar: [], wreck: [], hush: [], crown: [],
});
for (const z in STRONG) { const [x, y] = STRONG[z]; (SET[z] = SET[z] || []).push(['pali', x - 84, y - 86], ['pali', x, y - 92], ['pali', x + 84, y - 86], ['pali', x - 122, y + 74], ['pali', x + 122, y + 74], ['tent', x - 104, y - 26], ['tent', x + 104, y - 26], ['fire', x, y + 26], ['pole', x, y - 66], ['crate', x + 34, y - 62], ['barrel', x + 56, y - 56]); }
Object.assign(LAND, {
  hold: { g: 4, n: 4, t: ['spine', 'spine2'], s: ['sbush'], l: ['srock2', 3] }, frost: { g: 8, n: 7, t: ['spine', 'spine2'], s: ['sbush'], l: ['srock2', 7] }, merrow: { g: 3, n: 3, t: ['tree', 'tree2'], s: ['bush2'], l: [] }, isles: { g: 6, n: 5, t: ['palm', 'tree2'], s: ['bush2', 'reed'], l: ['rock2', 5] },
});
Object.assign(EDGE, { hold: [['spine', 'spine2', 'spine'], ['srock2', 'sbush']], frost: [['spine', 'spine2', 'spine'], ['srock2', 'sbush']], merrow: [['tree2', 'bush2', 'tree'], ['reed']], isles: [['palm', 'tree2', 'palm'], ['reed', 'bush2']] });
Object.assign(SOIL, { hold: ['tGrass', '#d3deea', 'tCob', '#8c90a0'], frost: ['tGrass', '#d3deea', 'tDirt', '#a49c9e'], merrow: ['tGrass', '#8aa858', 'tCob', '#bcaa8c'], isles: ['tGrass', '#94a452', 'tDirt', '#bca474'], cellar: ['tDirt', '#7a5836'], wreck: ['tDirt', '#6a6250'], hush: ['tCob', '#6a7e9c'], crown: ['tCob', '#5c5a6c'] });
Object.assign(LITTER, { hold: ['peb', 'peb2'], frost: ['peb', 'peb2', 'stk'], merrow: ['f1', 'f4', 'g1'], isles: ['peb', 'peb2', 'f2', 'g3'] });
Object.assign(CRITTERS, { hold: ['fox', 'bird'], frost: ['stag', 'deer', 'fox', 'bunny'], merrow: ['bird', 'bird', 'bird', 'bird'], isles: ['bird', 'bird', 'bunny', 'bird'] });
Object.assign(WETC, { hold: ['#3a6a8c', '#a8d0e8'], frost: ['#5a94b8', '#c4e4f4'], merrow: ['#1f7488', '#58b4c0'], isles: ['#1f7a94', '#5ac0cc'] }); Object.assign(SEAC, { hold: ['#2a5676', '#6a9cbc'], frost: ['#2a5676', '#6a9cbc'], merrow: ['#1c6c8c', '#48a8c0'], isles: ['#1c6c8c', '#48a8c0'] });
Object.assign(BODY, { crown: ['knight', 'pike'], clan: ['orcr', 'sword'] });
{ const g0 = garb; garb = o => o.kind === 'crown' ? [[175, 235, o.c]] : o.kind === 'clan' ? [[18, 38, o.c]] : g0(o); }

// ---------- what stands along the walls down there ----------
// Each is a few pieces on one patch of floor: [wide, high, [piece, across, down, turned round?]...]. Two rows of six, between the braziers.
const DGN = {
  cask1: [104, 46, [['fbar', 12, 26], ['fbar', 30, 26], ['fbar', 48, 26], ['fbar', 66, 26], ['fbar', 21, 44], ['fbar', 39, 44], ['fbar', 57, 44], ['brl', 80, 44], ['brl', 96, 44]]], cask2: [100, 44, [['tlong', 38, 42], ['mug', 22, 24], ['mug', 40, 23], ['mug', 52, 25], ['stoo', 80, 42], ['brl', 94, 30]]], cask3: [96, 44, [['crBee', 12, 42], ['crBee', 30, 42], ['crBee', 21, 24], ['crCar', 50, 42], ['sackA', 78, 42]]],
  mess1: [98, 46, [['tlong', 40, 44], ['pot0', 24, 26], ['bread', 48, 26], ['stoo', 80, 44], ['stoo', 92, 34]]], mess2: [100, 46, [['trunk', 16, 44], ['fcrate2', 40, 44], ['fcrate', 58, 44], ['fcrate2', 49, 26], ['fbar', 82, 44], ['buck', 95, 40]]], mess3: [96, 40, [['planks', 32, 38], ['chst', 74, 38], ['bagO', 90, 30]]],
  feast1: [112, 50, [['chB', 12, 34], ['chB', 100, 34], ['tlong', 36, 46], ['tlong', 78, 46], ['pot0', 24, 28], ['mug', 42, 27], ['bread', 70, 28], ['mug', 92, 27]]], feast2: [90, 62, [['hearth2', 45, 62]]], feast3: [104, 50, [['bnch', 28, 48], ['bnch', 76, 48], ['bnB', 28, 22], ['bnB', 76, 22], ['wolfh', 52, 24]]],
  court1: [104, 64, [['post1', 10, 62], ['bnch', 52, 62], ['bnR', 38, 34], ['bnR', 66, 34], ['post1', 94, 62]]], court2: [96, 50, [['hutch', 26, 48], ['desk', 64, 48], ['book', 64, 28], ['chS', 86, 48]]], court3: [92, 62, [['post1', 10, 60], ['crest', 34, 30], ['crest', 58, 30], ['trunk', 46, 58], ['post1', 82, 60]]],
  toll1: [96, 44, [['fchest', 12, 42], ['fchest', 32, 42], ['trunk', 58, 42], ['chst', 84, 42]]], toll2: [92, 48, [['desk', 22, 46], ['book', 22, 26], ['hutch', 64, 46]]], barn1a: [96, 44, [['hays', 18, 42], ['hays', 44, 42], ['hays', 31, 26], ['sackA', 78, 42]]], barn2a: [96, 44, [['pcfen', 20, 42], ['pcfen', 56, 42], ['hays', 38, 34], ['buck', 86, 42]]], coal1: [100, 60, [['forg', 28, 58], ['coalp', 76, 58], ['crIr', 92, 40]]], coal2: [92, 42, [['anvT', 18, 40], ['crIr', 44, 40], ['crIr', 60, 40], ['crCo', 80, 40]]], wax1: [96, 48, [['bnch', 26, 46], ['bnch', 74, 46], ['bnR', 50, 26]]],
};
// The same as cityArt, which hasn't been read yet when this file is.
const cityArt0 = (w, h, draw) => [w * U + 8, h * U + 8, p => { const g = p.g; g.canvas.keep = 1; if (!PX.on) return; g.save(); g.translate(4, 3); g.scale(U, U); g.imageSmoothingEnabled = false; draw(g, w, h); g.imageSmoothingEnabled = true; g.restore(); }];
for (const k in DGN) { const [w, h, L] = DGN[k]; PROPS['dg_' + k] = cityArt0(w, h, g => { g.fillStyle = 'rgba(6,3,12,.3)'; g.fillRect(3, h - 4, w - 6, 4); L.slice().sort((p, q) => p[2] - q[2]).forEach(([n, x, y, f]) => piece(g, n, x, y, f)); }); SOLID['dg_' + k] = [w * U - 8, 16]; }
const DGNIN = { cellar: ['cask1', 'cask2', 'cask3'], wreck: ['mess1', 'mess2', 'mess3'], hush: ['feast1', 'feast2', 'feast3'], crown: ['court1', 'court2', 'court3'], vault: ['toll1', 'toll2'], candle: ['wax1', 'court2'], barn: ['barn1a', 'barn2a', 'cask3'], furnace: ['coal1', 'coal2'] };
for (const z in DGNIN) { const L = DGNIN[z], H = halfOf(z); for (let i = 0; i < 6; i++) { const x = 340 + i * 280; SET[z].push(['dg_' + L[i % L.length], x, RY - H + 58], ['dg_' + L.filter(k => k !== 'feast2' && k !== 'coal1')[(i + 1) % L.filter(k => k !== 'feast2' && k !== 'coal1').length], x, RY + H - 4]); } }
