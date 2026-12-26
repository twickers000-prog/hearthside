// Idle Hands - buildings you can walk into, and walls you can't walk through. No drawing here: that's in rooms.js. Loaded right after data.js.

// ---------- places under the map ----------
// A room or a cave is bigger inside than its door looks. Each one is a piece of ground of its own, far below the last row of the zone you see, and doors lead there and back.
// A pocket: { id, z, kind, x0, y0, x1, y1, doors: [{ x, y, s: which way you walk through it, to: the pocket behind it or '' for outside, tx, ty: where you come out }] }
const ZFULL = 4640, POCK = {}, PKS = {}, shelfAt = {};
function pocket(z, id, kind, w, d, o = {}) { const S = shelfAt[z] || (shelfAt[z] = { x: 40, y: ZH + 160, h: 0 }); if (S.x + w > IW - 40) { S.x = 40; S.y += S.h + 150; S.h = 0; } const p = { id, z, kind, x0: S.x, y0: S.y, x1: S.x + w, y1: S.y + d, w, d, x: S.x + w / 2, y: S.y + d, doors: [], ...o }; S.x += w + 60; S.h = Math.max(S.h, d); (POCK[z] || (POCK[z] = [])).push(p); return PKS[id] = p; }
const below = o => o.y > ZH + 40, pockAt = (z, x, y) => y < ZH + 40 ? null : (POCK[z] || []).find(p => x >= p.x0 - 4 && x <= p.x1 + 4 && y >= p.y0 - 90 && y <= p.y1 + 24) || null, pockId = (z, x, y) => { const p = pockAt(z, x, y); return p ? p.id : ''; };
const outDoors = {}, doorsIn = (z, id) => id ? (PKS[id] || { doors: [] }).doors : outDoors[z] || [];
// A way through, both ends of it. s: 'n' you walk up into it, 's' down.
function link(z, a, ax, ay, as, b, bx, by, bs) { const L = i => i ? PKS[i].doors : outDoors[z] || (outDoors[z] = []), gap = s => s === 'n' ? 15 : -15; L(a).push({ x: ax, y: ay, s: as, to: b, tx: bx, ty: by + gap(bs) }); L(b).push({ x: bx, y: by, s: bs, to: a, tx: ax, ty: ay + gap(as) }); }
// The first door on the way from one pocket to another
const hopC = {}; function hop(z, a, b) { const k = z + '|' + a + '|' + b; if (hopC[k] !== undefined) return hopC[k]; const Q = [[a, null]], seen = new Set([a]); while (Q.length) { const [p, f] = Q.shift(); for (const d of doorsIn(z, p)) { if (seen.has(d.to)) continue; const g = f || d; if (d.to === b) return hopC[k] = g; seen.add(d.to); Q.push([d.to, g]); } } return hopC[k] = null; }
// Where somebody is on the map outside: at the door they went in by.
function onMap(o, z = o.zone) { let p = pockId(z, o.x, o.y), n = 0, q = o; while (p && n++ < 9) { const d = doorsIn(z, p)[0]; if (!d) break; q = { x: d.tx, y: d.ty }; p = d.to; } return q === o ? o : { x: q.x, y: q.y }; }

// How far it really is from one to the other, when one of them may be under the ground.
const reachDist = (z, a, p) => a.y < ZH + 40 && p.y < ZH + 40 || pockId(z, a.x, a.y) === pockId(z, p.x, p.y) ? Math.hypot(a.x - p.x, a.y - p.y) : (([u, v]) => 260 + Math.hypot(u.x - v.x, u.y - v.y))([onMap(a, z), onMap(p, z)]);

// ---------- what stands where ----------
// x: the middle, y: the foot of the front wall, w: width, d: how deep the room is, dr: the door, measured from the middle, o: what it's made of, r: roof, i: the room.
const HOMES = {}, HOME = {};
const home = (z, id, n, x, y, w, d, i, o = {}) => { const h = { z, id, n, x, y, w, d, i, dr: 0, wall: 3, col: 'red', roof: 'v', h: w > 150 ? 56 : 46, ...o }; Object.assign(h, { x0: x - w / 2, x1: x + w / 2, y0: y - d }); (HOMES[z] || (HOMES[z] = [])).push(h); return HOME[id] = h; };
{ // Lowmere. The front row and the shops first.
  const T = (id, n, x, y, w, d, i, o) => home('town', id, n, x, y, w, d, i, { ...o, h: 56, shop: 1 });
  // North of the main road, all facing it: what you come to town for.
  T('stable', 'Stable', 150, 548, 168, 90, 'stable', { wall: 2, col: 'brown', roof: 'h', wide: 1, sign: 'shoe', dr: -16 });
  T('forge', 'Forge', 402, 548, 210, 90, 'forge', { wall: 'k', col: 'slate', roof: 'h', chim: [58, 72], sign: 'anvil', dr: -40 });
  T('bank', 'Bank', 690, 548, 204, 90, 'bank', { wall: 's', col: 'blue', roof: 'h', porch: 1, sign: 'coin' });
  T('ah', 'Auction Hall', 1090, 548, 258, 90, 'ah', { wall: 3, col: 'red', roof: 'h', porch: 1, sign: 'gavel' });
  T('shop', 'Timber Yard', 1500, 548, 204, 90, 'shop', { wall: 1, col: 'green', roof: 'h', sign: 'saw', dr: -30 });
  T('reg', 'Guildhall', 1740, 330, 222, 96, 'reg', { wall: 's', col: 'blue', roof: 'h', sign: 'shield', porch: 1 });
  T('alchs', 'The Stoppered Bottle', 166, 872, 168, 84, 'alch', { wall: 4, col: 'plum', roof: 'h', sign: 'flask', dr: -20 });
  T('kitchen', 'The Dented Ladle', 510, 872, 246, 132, 'inn', { wall: 3, col: 'red', roof: 'h', porch: 1, chim: [-84], sign: 'mug', dr: 24 });
  T('store', 'Outfitter', 1590, 868, 168, 84, 'store', { wall: 5, col: 'plum', roof: 'h', sign: 'bag', dr: -24 });
  home('town', 'keep', 'Lanternhold', 1320, 356, 336, 120, 'keep', { wall: 's', col: 'blue', roof: 'keep', h: 68 });
  home('town', 'church', 'Chapel of the First Lamp', 1790, 868, 150, 102, 'church', { wall: 's', col: 'blue', roof: 'v', h: 56, spire: 1 });
  // Where people live, with room to breathe. [x, y, width, what it's made of, roof, which way round]
  let n = 0; for (const [x, y, w, wall, col, roof, f, dr] of [
    [140, 326, 120, 3, 'blue', 'v'], [390, 326, 126, 4, 'blue', 'h', 1, 24], [640, 326, 120, 5, 'red', 'v', 1],
    [140, 1124, 120, 3, 'red', 'v'], [370, 1124, 126, 5, 'brown', 'h', 1, 24], [590, 1124, 120, 4, 'green', 'v', 1],
    [900, 1124, 126, 3, 'brown', 'h', 1, 24], [1130, 1124, 120, 5, 'blue', 'v', 1], [1480, 1124, 126, 4, 'red', 'h', 0, -24], [1760, 1124, 120, 3, 'green', 'v', 1]])
    home('town', 't' + n, 'House', x, y, w, roof === 'v' ? 63 : 72, 'cot' + n++ % 5, { wall, col, roof, f, dr: dr || 0 });
}
// Out in the country, and over the sea
home('fields', 'mill', 'Windmill', 540, 452, 102, 60, 'mill', { wall: 4, col: 'red', roof: 'v', sails: 1 }); home('fields', 'fbarn', "Dunn's Barn", 320, 456, 156, 84, 'stable', { wall: 1, col: 'red', roof: 'h', wide: 1 }); home('fields', 'fhouse', 'House', 1080, 470, 126, 72, 'cot1', { wall: 0, col: 'brown', roof: 'v', d: 63 });
home('orchard', 'ohouse', "Colley's House", 1064, 462, 126, 63, 'cot2', { wall: 5, col: 'green', roof: 'v' }); home('kiln', 'khouse', "Etta's House", 560, 466, 126, 72, 'cot4', { wall: 5, col: 'red', roof: 'h', dr: 24 });
{ let n = 0; for (const [x, y, w, wall, col, roof, f, dr] of [[322, 446, 120, 2, 'teal', 'v'], [472, 450, 126, 4, 'red', 'h', 1, 24], [824, 446, 120, 5, 'teal', 'v', 1], [1628, 446, 120, 4, 'red', 'v'], [1780, 450, 126, 2, 'teal', 'h', 0, -24], [290, 812, 120, 5, 'red', 'v', 1], [440, 818, 126, 4, 'teal', 'h', 0, -24], [600, 812, 120, 2, 'red', 'v']]) home('port', 'p' + n, 'House', x, y, w, roof === 'v' ? 63 : 72, 'cot' + (n++ + 2) % 5, { wall, col, roof, f, dr: dr || 0 }); }

// Inns on the road. Whoever runs one can give you a home there: [name of the inn, zone, x, y, roof, wall]
const INNS = { 'Barra Flint': ['The Rusty Kettle', 'gorge', 850, 474, 'red', 1], 'Tobias Reed': ['The Dry Sock', 'fen', 770, 474, 'teal', 2], 'Hester Moth': ['The Ninth Candle', 'veil', 760, 474, 'plum', 5], 'Old Gethin': ['The Last Cold Drink', 'waste', 810, 474, 'brown', 1], 'Mother Quill': ['The Patient Pint', 'port', 1180, 474, 'blue', 3], 'Runa Ribs': ['The Whale Room', 'steppe', 700, 474, 'brown', 2], 'Big Tove': ['The Thawed Boot', 'hold', 780, 872, 'snow', 'k'], 'Salt Annie': ['The Wet Hem', 'merrow', 900, 872, 'coral', 4] };
for (const w in INNS) { const [n, z, x, y, col, wall] = INNS[w]; home(z, 'inn_' + z, n, x, y, 246, 132, 'inn', { wall, col, roof: 'h', h: 56, porch: 1, chim: [-84], sign: 'bed', dr: 24 }); }

// Hearnhold: stone under snow. Merrowby: plaster and painted roofs, with the water between.
{ const T = (z, id, n, x, y, w, d, i, o) => home(z, z + '_' + id, n, x, y, w, d, i, { h: 56, shop: 1, ...o }), H = (z, L) => L.forEach(([x, y, w, wall, col, roof, f, dr], n) => home(z, z[0] + 'h' + n, 'House', x, y, w, roof === 'v' ? 63 : 72, 'cot' + (n + 1) % 5, { wall, col, roof, f, dr: dr || 0 }));
  home('hold', 'hold_keep', 'The Underhall', 1010, 390, 336, 120, 'keep', { wall: 'k', col: 'snow', roof: 'keep', h: 68 });
  T('hold', 'forge', 'The Deep Forge', 316, 548, 210, 90, 'forge', { wall: 'k', col: 'slate', roof: 'h', chim: [58, 72], sign: 'anvil', dr: -40 }); T('hold', 'bank', 'Bank', 690, 548, 204, 90, 'bank', { wall: 'k', col: 'snow', roof: 'h', porch: 1, sign: 'coin' });
  T('hold', 'ah', 'Auction Hall', 1400, 548, 258, 90, 'ah', { wall: 'k', col: 'slate', roof: 'h', porch: 1, sign: 'gavel' }); T('hold', 'church', 'The Hall of Names', 1500, 868, 150, 102, 'church', { wall: 'k', col: 'snow', roof: 'v', spire: 1 });
  H('hold', [[1690, 548, 126, 'k', 'snow', 'h', 1, 24], [330, 868, 126, 'k', 'snow', 'h', 0, -24], [1290, 868, 126, 'k', 'snow', 'h', 1, 24], [1720, 868, 120, 'k', 'snow', 'v', 1]]);
  home('merrow', 'merrow_keep', 'The Tidewater Palace', 1010, 400, 336, 120, 'keep', { wall: 's', col: 'teal', roof: 'keep', h: 68 });
  T('merrow', 'bank', 'Bank', 340, 548, 204, 90, 'bank', { wall: 's', col: 'teal', roof: 'h', porch: 1, sign: 'coin' }); T('merrow', 'forge', 'Harrow\'s Forge', 630, 548, 168, 90, 'forge', { wall: 5, col: 'coral', roof: 'h', chim: [50], sign: 'anvil', dr: -24 }); T('merrow', 'ah', 'Auction Hall', 1500, 548, 258, 90, 'ah', { wall: 4, col: 'coral', roof: 'h', porch: 1, sign: 'gavel' });
  H('merrow', [[300, 868, 120, 4, 'coral', 'v'], [660, 868, 126, 5, 'teal', 'h', 1, 24], [1390, 868, 126, 5, 'coral', 'h', 0, -24], [1590, 868, 120, 4, 'teal', 'v', 1]]); }

// ---------- what's in the rooms ----------
// [piece, across from the middle, out from the back wall, width of the part you bump into, its depth]. Less than nothing means it hangs on the wall. `b` is built of these pieces, and `v` is where people serve you.
const ROOMSET = {
  bank: { w: 340, d: 178, wall: 'ls', fl: 'st', f: [['rugD', 0, 146], ['bnB', -150, -26], ['bnB', 150, -26], ['crest', 0, -36], ['bnB', -26, -30], ['bnB', 26, -30], ['lock', -118, 16, 70], ['lock', -46, 16, 70], ['fchest', 40, 14, 24], ['fchestO', 68, 14, 24], ['fchest', 96, 14, 24], ['chst', 136, 16, 36], ['tlong', -84, 82, 96, 12], ['tlong', 84, 82, 96, 12], ['till', 58, 56], ['book', -70, 56], ['bnch', -118, 140, 70, 8], ['bnch', 118, 140, 70, 8], ['potA', -156, 24], ['potA', -158, 166], ['potA', 158, 166]] },
  stable: { w: 350, d: 190, wall: 'wd', fl: 'wd', f: [['horseA', -132, 52, 50, 14], ['horseB', -58, 52, 50, 14], ['post2', -170, 72, 10], ['post2', -96, 72, 10], ['post2', -20, 72, 10], ['pcfen', -132, 72, 60], ['pcfen', -58, 72, 60], ['fcrate2', 16, 16, 24], ['fbar', 44, 14, 22], ['crCar', 134, 18, 22, 14], ['crCab', 158, 18, 22, 14], ['bagO', 148, 50], ['buck', -4, 82], ['sackA', 146, 150, 44], ['broom', 100, 18], ['sackA', -128, 150, 44], ['brl', -156, 172, 20]] },
  forge: { w: 350, d: 184, wall: 'stt', fl: 'st', f: [['wsword', -124, -40], ['wgun', -124, -20], ['wsword', 130, -34], ['forg', -40, 20, 72, 12], ['forgB', 36, 20, 60, 12], ['fbar', -152, 14, 22], ['crIr', -126, 14, 22], ['crIr', -102, 14, 22], ['coalp', 102, 26, 50, 10], ['bell', 148, 26, 26], ['anvT', 146, 120, 38], ['fcrate', -154, 120, 22], ['brl', -154, 156, 20]] },
  shop: { w: 350, d: 184, wall: 'wd', fl: 'wd', f: [['planks', -118, -22], ['planks', 20, -30], ['sawS', -106, 76, 104, 14], ['fcnt', 4, 78, 70, 10], ['fcrate2', 156, 16, 22], ['fcrate', 130, 16, 22], ['brl', 104, 14, 20], ['tplain', 70, 12, 48], ['fbar', -160, 160, 22], ['bagO', 60, 170]] },
  inn: { w: 470, d: 244, wall: 'pl', fl: 'pq', f: [['rugD', 118, 98], ['rugT', -60, 222], ['chalk', -26, -20], ['wolfh', 34, -30], ['bearh', 190, -30], ['hutch', -192, 14, 70], ['hutch', -118, 14, 70], ['fbar', -68, 16, 22], ['tlong', -180, 82, 96, 12], ['tlong', -86, 82, 94, 12], ['mug', -200, 54], ['mug', -150, 54], ['mug', -96, 54], ['stoo', -160, 104], ['stoo', -100, 104], ['hearth2', 118, 12, 94, 8], ['couch', 40, 62, 60, 8], ['bed1', 208, 92, 42, 40], ['smcab', 178, 14, 22], ['bed1', 208, 200, 42, 40], ['tround', 100, 172, 36, 12], ['stoo', 72, 172], ['stooR', 128, 174], ['tround', -60, 186, 36, 12], ['stooR', -88, 188], ['stoo', -32, 186], ['potB', -220, 232], ['potB', 34, 22]] },
  alch: { w: 290, d: 166, wall: 'st', fl: 'st', f: [['alcB', -72, 68, 112, 14], ['jars', 66, -12], ['btlP', 66, -36], ['cab', 44, 14, 44], ['cab', 92, 14, 44], ['smcab', 126, 14, 22], ['rugG', -20, 146], ['potF', -130, 156], ['potF', 130, 156]] },
  ah: { w: 430, d: 214, wall: 'pl', fl: 'pq', f: [['rugG', 0, 164], ['bnR', -190, -26], ['bnR', 190, -26], ['bnR', -46, -28], ['bnR', 46, -28], ['chalk', -118, -20], ['chalk', 118, -20], ['desk', -14, 66, 34, 10], ['book', -14, 42], ['fchest', -196, 14, 24], ['trunk', -160, 14, 38], ['fchest', -122, 14, 24], ['chst', 120, 16, 36], ['fcrate2', 158, 14, 24], ['fbar', 184, 16, 22], ['bnch', -120, 120, 70, 8], ['bnch', 120, 120, 70, 8], ['bnch', -120, 166, 70, 8], ['bnch', 120, 166, 70, 8], ['potA', -202, 202], ['potA', 202, 202]] },
  reg: { w: 460, d: 230, wall: 'lst', fl: 'br', f: [['rugG', 0, 190], ['bnR', -200, -26], ['bnG', -76, -26], ['bnB', 76, -26], ['bnR', 200, -26], ['crest', 0, -34], ['desk', -20, 66, 34, 10], ['book', -20, 42], ['trunk', 62, 14, 38], ['lock', 196, 16, 50], ['tlong', -150, 130, 90, 10], ['stoo', -180, 150], ['stoo', -150, 152], ['stoo', -120, 150], ['bnch', 150, 168, 70, 8], ['cab', -196, 14, 44], ['potA', 214, 216], ['potA', -214, 216]] },
  store: { w: 350, d: 184, wall: 'wd', fl: 'wd', f: [['hutch', -134, 14, 68], ['ward2', -76, 14, 46], ['cab', -28, 14, 44], ['bearh', 12, -28], ['iwin', 62, -16], ['fchest', 40, 14, 24], ['trunk', 78, 14, 38], ['sackA', 142, 18, 44], ['tlong', -84, 82, 96, 12], ['bagO', -110, 54], ['bagO', -70, 54], ['fcrate2', 152, 90, 24, 12], ['fcrate', 152, 124, 24, 12], ['tblu', 92, 150, 48], ['potB', -164, 172]] },
  keep: { w: 580, d: 276, wall: 'ls', fl: 'st', f: [['bnB', -256, -32], ['bnB', -196, -32], ['bnB', -136, -32], ['bnB', 136, -32], ['bnB', 196, -32], ['bnB', 256, -32], ['crest', -58, -38], ['crest', 58, -38], ['rugR', 0, 246], ['throne', 0, 26, 40, 12], ['post1', -84, 104, 18], ['post1', 84, 104, 18], ['post1', -84, 218, 18], ['post1', 84, 218, 18], ['bnch', -160, 112, 70, 8], ['bnch', -160, 160, 70, 8], ['bnch', 160, 112, 70, 8], ['bnch', 160, 160, 70, 8], ['tlong', -210, 40, 90, 10], ['book', -220, 14], ['lock', -140, 16, 70], ['hearth2', 200, 12, 94, 8], ['potA', -270, 262], ['potA', 270, 262]] },
  church: { w: 340, d: 270, wall: 'ls', fl: 'st', f: [['iwinS', -120, -12], ['iwinS', -66, -12], ['iwinS', 66, -12], ['iwinS', 120, -12], ['rugR', 0, 240], ['altar', 0, 36, 60, 10], ['potF', -44, 26], ['potF', 44, 26], ['bnch', -90, 104, 70, 8], ['bnch', 90, 104, 70, 8], ['bnch', -90, 146, 70, 8], ['bnch', 90, 146, 70, 8], ['bnch', -90, 188, 70, 8], ['bnch', 90, 188, 70, 8], ['potA', -156, 256], ['potA', 156, 256]] },
  mill: { w: 230, d: 156, wall: 'wd', fl: 'wd', f: [['sackA', -78, 16, 44], ['sackA', -28, 16, 44], ['fcrate2', 18, 14, 24], ['fcrate', 46, 14, 24], ['wnG', 80, -20], ['bagO', -88, 60], ['bagO', -70, 72], ['broom', 92, 24], ['brl', 94, 130, 20], ['trap', 20, 100]] },
  cot0: { w: 250, d: 150, wall: 'pl', fl: 'wd', f: [['rugT', 6, 138], ['hearth', 10, 8, 68, 6], ['iwin', -48, -16], ['bed1', -94, 86, 42, 40], ['tround', 74, 100, 36, 12], ['stoo', 48, 100], ['chB', 102, 88], ['cab', 88, 14, 44], ['potA', -110, 140]] },
  cot1: { w: 260, d: 150, wall: 'wd', fl: 'pq', f: [['rugG', 6, 126], ['iwin', 28, -14], ['iwin', -20, -14], ['bed2', -88, 86, 64, 38], ['desk', 28, 16, 34], ['chB', 28, 38], ['hutch', 88, 14, 68], ['trunk', -20, 14, 38], ['potA', -116, 140], ['couch', 86, 110, 60, 8]] },
  cot2: { w: 250, d: 150, wall: 'pl', fl: 'br', f: [['oven', -78, 8, 66, 6], ['cab', -14, 14, 44], ['paint', 26, -26], ['tround', -10, 104, 36, 12], ['stoo', -38, 104], ['chB', 18, 92], ['basket', -40, 22], ['bed1', 94, 88, 42, 40], ['smcab', 58, 12, 22], ['potB', 112, 140]] },
  cot3: { w: 260, d: 150, wall: 'log', fl: 'wd', f: [['rugT', 0, 138], ['ward2', -98, 14, 46], ['cab', -50, 14, 44], ['couch', 10, 20, 62, 8], ['smcab', 58, 12, 22], ['bearh', 10, -28], ['iwin', 58, -26], ['bed1', 100, 88, 42, 40], ['trunk', -98, 96, 38, 10], ['potB', -114, 140]] },
  cot4: { w: 250, d: 150, wall: 'pl', fl: 'pq', f: [['hutch', -82, 12, 68], ['iwin', -10, -14], ['iwin', 40, -14], ['bed1', 98, 88, 42, 40], ['bed1', 48, 88, 42, 40], ['tround', -46, 104, 36, 12], ['stoo', -74, 104], ['stooR', -18, 104], ['fpot', -28, 14], ['potA', -112, 140]] },
};
// Every building gets its room: as big as it needs to be, whatever the outside looks like.
for (const z in HOMES) for (const h of HOMES[z]) { const R = ROOMSET[h.i]; h.rm = pocket(z, h.id, 'room', R.w, R.d, { h }); link(z, '', h.x + h.dr, h.y + 5, 'n', h.id, h.rm.x, h.rm.y1 - 5, 's'); }
const FLAT = { rugD: 1, rugG: 1, rugT: 1, rugR: 1, btlG: 1, btlP: 1, mug: 1, bagO: 1, till: 1, book: 1, trap: 1 };
const roomOf = h => ROOMSET[h.i], pieces = h => h.pcs || (h.pcs = roomOf(h).f.map(([t, x, y, w = 0, d = 12]) => ({ t, x: h.rm.x + (h.f ? -x : x), y: h.rm.y0 + y, w, d, f: h.f, wall: y < 0 })));

// ---------- where the shopkeepers and the benches are ----------
{ const S = TOWN_SPOTS, at = (k, id, x, y) => { S[k].x = HOME[id].rm.x + x; S[k].y = HOME[id].rm.y0 + y; }, door = k => { const h = HOME[k]; S[k].x = h.x + h.dr; S[k].y = h.y; }; for (const k in KEEPERS) if (HOME[k]) door(k);
  at('anvil', 'forge', -60, 112); at('bench', 'shop', 110, 84); at('rack', 'shop', -128, 138); at('cook', 'kitchen', -196, 156); at('alch', 'alchs', 74, 92); at('gbk', 'reg', 140, 84); at('board', 'reg', -118, 60); S.reg.n = 'Guildhall';
  Object.assign(S.post, { x: 822, y: 556 }); Object.assign(S.arena, { x: 1752, y: 548 }); }
// [across, out from the back wall] of the keeper, then of whoever they're serving
const SERVE = { bank: [0, 66, 0, 114], stable: [60, 62, 60, 108], forge: [46, 72, 46, 118], shop: [-54, 104, -14, 126], kitchen: [-18, 66, -18, 112], ah: [22, 62, 22, 108], reg: [18, 62, 18, 108], store: [-12, 66, -12, 112] };
keeperPos = k => { const h = HOME[k], s = SERVE[k]; return h && s ? { x: h.rm.x + s[0], y: h.rm.y0 + s[1] } : { x: TOWN_SPOTS[k].x + KEEPERS[k][2], y: TOWN_SPOTS[k].y + 12 }; };
standAt = k => { const h = HOME[k], s = SERVE[k]; return h && s ? { x: h.rm.x + s[2], y: h.rm.y0 + s[3] } : KEEPERS[k] ? { x: keeperPos(k).x, y: keeperPos(k).y + 24 } : { x: TOWN_SPOTS[k].x, y: TOWN_SPOTS[k].y + (k === 'bench' || k === 'cook' || k === 'alch' ? 20 : 18) }; };

// Mailboxes: by the Bank, on the market, outside the Ladle, and one beside every inn door on the road. MAILS[0] is the one the shopkeepers' list means.
const MAILS = [['town', TOWN_SPOTS.post.x, TOWN_SPOTS.post.y], ['town', 1140, 950], ['town', 660, 892], ...Object.values(INNS).map(([, z]) => { const h = HOME['inn_' + z]; return [z, h.x + h.dr + 88, h.y + 14]; })];
const mailAt = (z, p) => MAILS.findIndex(([q, x, y]) => q === z && Math.abs(p.x - x) < 17 && p.y > y - 48 && p.y < y + 6), nearMail = a => MAILS.findIndex(([z, x, y]) => z === a.zone && Math.hypot(a.x - x, a.y - y) < 80);
{ const s0 = standAt; standAt = k => { const m = /^post(\d+)$/.exec(k); return m ? { x: MAILS[m[1]][1], y: MAILS[m[1]][2] + 18 } : s0(k); }; }
// Somewhere for people to drift to in Lowmere: mostly the streets, and now and then a shop or the inn.
const STREETSPOT = [[60, 1840, 566, 634], [820, 1460, 700, 950], [820, 1460, 700, 950], [712, 772, 650, 1120], [846, 904, 180, 560], [1284, 1356, 372, 556], [60, 820, 344, 360], [60, 690, 910, 940], [1500, 1860, 910, 940]], INDOORS = ['kitchen', 'kitchen', 'kitchen', 'ah', 'ah', 'bank', 'forge', 'store', 'reg', 'church', 'keep'];
let inHere = h => { const r = h.rm; return freeSpot(h.z, rnd(r.x0 + 24, r.x1 - 24), rnd(r.y0 + r.d * .45, r.y1 - 26)); };
const townWalk = () => { if (Math.random() < (lateNow() ? .82 : .34)) { return inHere(HOME[pick(INDOORS)]); } const [a, b, c, d] = Math.random() < .3 ? STREETSPOT[0] : pick(STREETSPOT); return freeSpot('town', rnd(a, b), rnd(c, d)); };

// ---------- inside or out ----------
const inRoom = (h, x, y) => x > h.rm.x0 - 2 && x < h.rm.x1 + 2 && y > h.rm.y0 - 4 && y < h.rm.y1 + 4;
const roomAt = (z, x, y) => { const p = pockAt(z, x, y); return p && p.h || null; };
// Under a roof, or behind one, seen from outside
const roofTop = h => h.y0 - h.h * 1.5 - (h.roof === 'v' ? h.w * .27 : h.roof === 'keep' ? 60 : 6);
const covered = (h, x, y) => x > h.x0 - 4 && x < h.x1 + 4 && y > roofTop(h) + 40 && y < h.y - 1;
const builtUp = (z, x, y, pad = 14) => (HOMES[z] || []).some(h => x > h.x0 - pad && x < h.x1 + pad && y > roofTop(h) - 4 && y < h.y + pad + 8) || (z === 'town' && y < 172);
const doorOf = h => ({ x: h.x + h.dr, y: h.y + 14 }), hallOf = h => ({ x: h.rm.x, y: h.rm.y1 - 26 });

// ---------- walls ----------
// One mark for every 8 by 8 square of a zone: 1 if you can't stand there.
const CELL = 8, GRW = ZW / CELL, GRH = ZFULL / CELL, grids = {};
const SOLID = { gbk: [30, 10], fountain: [140, 40], well: [22, 10], stall: [58, 14], stall2: [58, 14], stall3: [58, 14], table: [78, 14], barrel: [16, 8], crate: [22, 10], crateL: [34, 12], sack: [16, 7], cart: [52, 14], hay: [36, 14], woodpile: [32, 10], trough: [40, 10], fence: [58, 4], washing: [80, 4], planter: [34, 7], logs: [24, 9], board: [40, 8], post: [16, 6], tent: [64, 18], kilnp: [46, 16], beacon: [52, 16], tower: [92, 40], towerL: [64, 26], stone: [26, 10], column: [22, 9], lamp: [6, 5], bench1: [58, 8], anvil: [70, 12], bench: [68, 10], rack: [50, 8], cook: [44, 10], alch: [96, 14], cbench: [66, 7] };
function gridOf(z) {
  if (grids[z]) return grids[z]; const B = new Uint8Array(GRW * GRH), H = HOMES[z] || [];
  const mark = (x0, y0, x1, y1, v = 1) => { for (let j = Math.max(0, Math.ceil((y0 - 4) / CELL)); j < GRH && j * CELL + 4 < y1; j++) for (let i = Math.max(0, Math.ceil((x0 - 4) / CELL)); i < GRW && i * CELL + 4 < x1; i++) B[j * GRW + i] = v; };
  for (const h of H) { mark(h.x0 - 4, h.y0 - 12, h.x1 + 4, h.y + 3); const a = h.x + h.dr, q = h.wide ? 26 : 13; mark(a - q, h.y - 6, a + q, h.y + 4, 0); }
  mark(0, ZH, ZW, ZFULL); for (const p of POCK[z] || []) { if (p.cut) p.cut(mark, B); else { mark(p.x0 + 9, p.y0 + 5, p.x1 - 9, p.y1 - 8, 0); for (const f of pieces(HOME[p.id])) if (f.w) mark(f.x - f.w / 2 - 3, f.y - f.d - 2, f.x + f.w / 2 + 3, f.y + 3); for (const d of p.doors) mark(d.x - 14, d.y - 14, d.x + 14, d.y + 6, 0); } }
  if (WLD[z]) for (let j = 0; j < ZH / CELL; j++) for (let i = 0; i < GRW; i++) { const x = i * CELL + 4, y = j * CELL + 4; if (deepAt(z, x, y, -20) && !onRoad(z, x, y, 23) && !onBridge(z, x, y, 3)) B[j * GRW + i] = 1; }
  if (WLD[z] && !ZONES[z].inst) { const C = reliefOf(z).B; for (let i = 0; i < C.length; i++) if (C[i]) B[i] = 1; }
  if (ZONES[z].dungeon) mark(DX - 50, 60, DX + 50, DY - 2); const put = (t, x, y) => { const s = SOLID[t]; if (s) mark(x - s[0] / 2 - 2, y - s[1], x + s[0] / 2 + 2, y + 3); };
  if (z === 'town') { for (const k in TOWN_SPOTS) if (!HOME[k] && k !== 'arena') put(k, TOWN_SPOTS[k].x, TOWN_SPOTS[k].y); mark(0, 0, 836, 152); mark(914, 0, ZW, 152); mark(0, 0, 34, IH); mark(IW - 34, 0, IW, 552); mark(IW - 34, 650, IW, IH); mark(0, IH - 34, 704, IH); mark(782, IH - 34, IW, IH); { const A = TOWN_SPOTS.arena; for (let i = 0; i < 40; i++) { const t = i / 40 * 6.283; if (Math.abs(Math.cos(t)) < .26 && Math.sin(t) > 0) continue; mark(A.x + Math.cos(t) * 78 - 5, A.y - 32 + Math.sin(t) * 28 - 4, A.x + Math.cos(t) * 78 + 5, A.y - 32 + Math.sin(t) * 28 + 4); } } }
  if (typeof SET !== 'undefined') for (const [t, x, y] of SET[z] || []) put(t, x, y);
  // Anywhere you couldn't get out of, like behind the Bank counter, counts as solid too. Only the biggest open stretch stays open.
  const T = new Int32Array(B.length); let n = 0; const top = {}; for (let s = 0; s < B.length; s++) { if (B[s] || T[s]) continue; const Q = [s], pk = pockId(z, gx(s), gy(s)); T[s] = ++n; let c = 0; while (Q.length) { const i = Q.pop(), X = i % GRW; c++; for (const j of [X ? i - 1 : -1, X < GRW - 1 ? i + 1 : -1, i - GRW, i + GRW]) if (j >= 0 && j < B.length && !B[j] && !T[j]) { T[j] = n; Q.push(j); } } if (!top[pk] || c > top[pk][0]) top[pk] = [c, n]; }
  const keep = new Set(Object.values(top).map(q => q[1])); for (let i = 0; i < B.length; i++) if (!keep.has(T[i])) B[i] = 1; return grids[z] = B;
}
const gi = (x, y) => clamp(y / CELL | 0, 0, GRH - 1) * GRW + clamp(x / CELL | 0, 0, GRW - 1), gx = i => i % GRW * CELL + 4, gy = i => (i / GRW | 0) * CELL + 4;
const blocked = (z, x, y) => gridOf(z)[gi(x, y)] === 1, walled = z => !!HOMES[z] || !!POCK[z] || !!(typeof SET !== 'undefined' && SET[z] && SET[z].length);
// The nearest square you can stand on.
function freeCell(z, x, y) { const B = gridOf(z), c = gi(x, y); if (!B[c]) return c; const X = c % GRW, Y = c / GRW | 0; let best = -1, bd = 1e9; for (let r = 1; r < 30; r++) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i += Math.abs(j) === r ? 1 : r * 2) { const u = X + i, v = Y + j; if (u < 0 || v < 0 || u >= GRW || v >= GRH || B[v * GRW + u]) continue; const d = (gx(v * GRW + u) - x) ** 2 + (gy(v * GRW + u) - y) ** 2; if (d < bd) { bd = d; best = v * GRW + u; } } if (best >= 0 && bd < (r * CELL) ** 2) break; } return best < 0 ? c : best; }
const freeSpot = (z, x, y) => { if (!blocked(z, x, y)) return { x, y }; const c = freeCell(z, x, y); return { x: gx(c), y: gy(c) }; };
// Nothing in the way between two points? If you start inside something, you may leave it.
function clearLine(z, x0, y0, x1, y1) { const B = gridOf(z), n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 3)); let out = !B[gi(x0, y0)]; for (let i = 1; i <= n; i++) { const b = B[gi(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n)]; if (b && out) return false; if (!b) out = true; } return out; }
// The way round. A* over the squares, then the corners are cut wherever you can see past them.
const gCost = new Float32Array(GRW * GRH), gFrom = new Int32Array(GRW * GRH), gSeen = new Uint32Array(GRW * GRH); let gRun = 0;
function findWay(z, x0, y0, x1, y1) {
  const B = gridOf(z), s = freeCell(z, x0, y0), e = freeCell(z, x1, y1), run = ++gRun, H = [], ex = e % GRW, ey = e / GRW | 0, est = c => { const a = Math.abs(c % GRW - ex), b = Math.abs((c / GRW | 0) - ey); return Math.max(a, b) + .414 * Math.min(a, b); };
  const push = (c, f) => { let i = H.length; H.push([f, c]); while (i) { const p = i - 1 >> 1; if (H[p][0] <= H[i][0]) break; [H[p], H[i]] = [H[i], H[p]]; i = p; } }, pop = () => { const t = H[0], l = H.pop(); if (H.length) { H[0] = l; let i = 0; for (;;) { let m = i; const a = i * 2 + 1, b = a + 1; if (a < H.length && H[a][0] < H[m][0]) m = a; if (b < H.length && H[b][0] < H[m][0]) m = b; if (m === i) break; [H[m], H[i]] = [H[i], H[m]]; i = m; } } return t[1]; };
  gCost[s] = 0; gFrom[s] = -1; gSeen[s] = run; push(s, est(s)); const done = new Set(); let hit = false;
  while (H.length) { const c = pop(); if (done.has(c)) continue; done.add(c); if (c === e) { hit = true; break; } const X = c % GRW, Y = c / GRW | 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { if (!i && !j) continue; const u = X + i, v = Y + j; if (u < 0 || v < 0 || u >= GRW || v >= GRH) continue; const n = v * GRW + u; if (B[n] || (i && j && (B[Y * GRW + u] || B[v * GRW + X]))) continue; const k = gCost[c] + (i && j ? 1.414 : 1); if (gSeen[n] !== run || k < gCost[n] - 1e-4) { gSeen[n] = run; gCost[n] = k; gFrom[n] = c; push(n, k + est(n)); } } }
  if (!hit) return null; const L = []; for (let c = e; c >= 0; c = gFrom[c]) L.push([gx(c), gy(c)]); L.reverse(); if (!B[gi(x1, y1)]) L.push([x1, y1]); const P = []; let i = 0; if (B[gi(x0, y0)]) P.push(L[0]); let at = B[gi(x0, y0)] ? L[0] : [x0, y0];
  while (i < L.length - 1) { let j = L.length - 1; while (j > i + 1 && !clearLine(z, at[0], at[1], L[j][0], L[j][1])) j = j - i > 24 ? j - 8 : j - 1; P.push(L[j]); at = L[j]; i = j; } return P.length ? P : [L[L.length - 1]];
}
const ways = new WeakMap(), through = (o, D) => { ways.delete(o); o.x = D.tx; o.y = D.ty; o.thru = (o.thru || 0) + 1; };
// Moves somebody up to `s` towards a point, round anything solid. True once they're as near as they can get.
function walk(o, z, x, y, s) {
  { const A = pockId(z, o.x, o.y), B = pockId(z, x, y); if (A !== B) { const D = hop(z, A, B); if (!D) return true; if (Math.hypot(D.x - o.x, D.y - o.y) < 7 || walk(o, z, D.x, D.y, s)) through(o, D); return false; } }
  const dx = x - o.x, dy = y - o.y, d = Math.hypot(dx, dy); if (d < .5) return true; const go = (X, Y, q) => { const a = X - o.x, b = Y - o.y, e = Math.hypot(a, b) || 1, k = Math.min(1, q / e); o.x += a * k; o.y += b * k; if (Math.abs(a) > 1) o.face = a > 0 ? 1 : -1; return Math.max(0, q - e); };
  if (!walled(z) || clearLine(z, o.x, o.y, x, y)) { ways.delete(o); go(x, y, s); return d <= s; }
  let w = ways.get(o); if (!w || w.z !== z || Math.hypot(w.x - x, w.y - y) > 14 || Math.hypot(w.ox - o.x, w.oy - o.y) > 40) { const P = findWay(z, o.x, o.y, x, y); w = { z, x, y, P, i: 0, end: blocked(z, x, y) || !P }; ways.set(o, w); if (!P) return true; }
  if (!w.P) return true; while (s > 0 && w.i < w.P.length) { const p = w.P[w.i]; s = go(p[0], p[1], s); if (Math.hypot(p[0] - o.x, p[1] - o.y) < .5) w.i++; else break; } w.ox = o.x; w.oy = o.y; return w.i >= w.P.length;
}
// For steering by hand: no cleverness, you slide along the wall.
function nudge(o, z, dx, dy) { for (const D of doorsIn(z, pockId(z, o.x, o.y))) if (Math.abs(D.x - o.x) < 15 && Math.abs(D.y - o.y) < 9 && (D.s === 'n' ? dy < 0 : dy > 0)) return through(o, D); const x = o.x + dx, y = o.y + dy, stuck = blocked(z, o.x, o.y); if (stuck || !blocked(z, x, y)) { o.x = x; o.y = y; return; } if (dx && !blocked(z, x, o.y)) o.x = x; else if (dy && !blocked(z, o.x, y)) o.y = y; else if (dy) { for (const q of [6, -6, 12, -12]) if (!blocked(z, o.x + q, y) && !blocked(z, o.x + q, o.y)) { o.x += Math.sign(q) * Math.abs(dy); return; } } }
