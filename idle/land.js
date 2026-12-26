// Idle Hands - what stands where: camps, groves, open ground. Loaded after px.js and town.js.

// ---------- new buildings ----------
Object.assign(PROPS, {
  arena: [176, 118, p => {
    p.shadow(88, 108, 82, 10); p.oval(88, 78, 80, 30, '#7a5a38'); p.oval(88, 74, 72, 24, '#d8b878'); p.oval(88, 74, 60, 18, '#c8a464');
    for (let i = 0; i <= 14; i++) { const t = Math.PI * (1 + i / 14), x = 88 + Math.cos(t) * 78, y = 76 + Math.sin(t) * 26; p.poly([[x - 5, y + 4], [x - 5, y - 26], [x, y - 32], [x + 5, y - 26], [x + 5, y + 4]], i % 2 ? '#8a6238' : '#9a7044'); }
    for (let i = 0; i <= 14; i++) { const t = Math.PI * i / 14, x = 88 + Math.cos(t) * 78, y = 78 + Math.sin(t) * 28; if (Math.abs(x - 88) < 18) continue; p.poly([[x - 5, y + 4], [x - 5, y - 18], [x, y - 24], [x + 5, y - 18], [x + 5, y + 4]], i % 2 ? '#8a6238' : '#a87a4a'); }
    [[66, '#c8342a'], [110, '#3a6ab0']].forEach(([x, c]) => { p.line(x, 110, x, 44, 4, '#3a2418'); p.poly([[x, 46], [x + 18, 50], [x + 14, 58], [x + 18, 66], [x, 68]], c); }); p.line(62, 48, 114, 48, 4, '#5a3a22');
  }],
  well: [40, 48, p => { p.shadow(20, 43, 15, 4); p.oval(20, 38, 14, 7, '#8a8494'); p.oval(20, 36, 10, 4.4, '#2a4a5a'); p.line(8, 38, 8, 12, 3, '#5a3a22'); p.line(32, 38, 32, 12, 3, '#5a3a22'); p.poly([[2, 14], [20, 3], [38, 14]], '#8a4a34'); p.line(20, 12, 20, 28, 1.2, '#d8c8a0'); }],
  kilnp: [66, 74, p => { p.shadow(33, 68, 27, 6); p.poly([[8, 68], [10, 40, 6, 52], [24, 16, 12, 24], [42, 16], [56, 40, 54, 24], [58, 68, 60, 52]], '#a8705a'); [30, 42, 54].forEach(y => p.line(12, y, 54, y, .9, '#6a4030')); p.poly([[24, 68], [24, 54], [33, 46], [42, 54], [42, 68]], '#2a1410'); p.glow(33, 62, 14, '#ff8a2a', .9); p.oval(33, 16, 9, 3.4, '#4a2a22'); }],
});

// A cave mouth in a slope of the stone its ore comes out of, held up with timber.
const digArt = t => [196, 132, p => {
  const s = STONE[t], c = ITEMS[NODES[t].item].c, g = p.g; p.shadow(98, 124, 88, 9);
  p.poly([[8, 124], [14, 92], [34, 62], [58, 34], [92, 16], [126, 24], [152, 46], [172, 78], [188, 124]], shade(s, .82)); p.poly([[30, 112], [44, 66], [74, 32], [96, 22], [90, 58], [62, 84]], shade(s, 1.12), 0); p.poly([[136, 40], [160, 72], [176, 112], [146, 104], [132, 70]], shade(s, .6), 0);
  if (PX.on) { const R = [['all', s]]; [[24, 122, 1.7], [172, 122, 1.7], [48, 84, 1.2], [150, 82, 1.2], [98, 48, 1.3]].forEach(([x, y, k]) => cel(g, 'rkA', 0, x, y, k, R)); [[42, 124, 1.8], [156, 125, 1.8], [72, 52, 1.5], [124, 54, 1.5]].forEach(([x, y, k]) => cel(g, 'rkB', 0, x, y, k, R)); [[34, 100], [54, 70], [80, 42], [112, 38], [142, 62], [166, 98], [60, 104], [138, 100]].forEach(([x, y], i) => cel(g, ['bitA', 'bitB', 'bitC'][i % 3], 0, x, y, 1.9, [['grey', c]])); }
  p.poly([[68, 125], [68, 92], [78, 72], [98, 64], [118, 72], [128, 92], [128, 125]], '#0d0912'); g.fillStyle = 'rgba(255,170,80,.16)'; g.beginPath(); g.ellipse(98, 112, 22, 12, 0, 0, 7); g.fill();
  [[70, 126, 72, 74], [126, 126, 124, 74]].forEach(q => { p.line(...q, 8, INK); p.line(...q, 5.6, '#7a5230'); }); p.line(60, 74, 136, 74, 9, INK); p.line(60, 74, 136, 74, 6.4, '#94683e'); p.line(82, 126, 90, 104, 1.8, '#8a8a98'); p.line(114, 126, 106, 104, 1.8, '#8a8a98'); [108, 114, 121].forEach(y => p.line(82, y, 114, y, 1.6, '#5a3a22'));
  p.line(118, 78, 118, 88, 1.2, '#3a2418'); p.dot(118, 91, 3.4, '#ffd27a'); p.glow(118, 91, 24, '#ffb04a', .55);
}];
for (const t in STONE) PROPS['dig_' + t] = digArt(t);

// ---------- things put there on purpose: a camp for each quest giver, landmarks, farms ----------
Object.assign(SET, {
  fields: [['hay', 414, 470], ['hay', 226, 474], ['fence', 440, 470], ['tent', 1660, 440], ['well', 480, 700]],
  gorge: [['tent', 250, 742], ['tent', 330, 780], ['crate', 212, 752], ['fire', 290, 806], ['logs', 390, 742]],
  veil: [['tent', 262, 474], ['fire', 296, 516], ['stone', 1060, 330], ['stone', 1110, 306], ['stone', 1160, 332], ['stone', 1110, 362]],
  stair: [['tent', 236, 742], ['fire', 280, 748], ['column', 900, 380], ['column', 980, 380], ['column', 900, 470], ['broken', 980, 470]],
  shore: [['tent', 1390, 474], ['crate', 1434, 488], ['barrel', 1358, 486], ['fire', 1362, 524], ['logs', 420, 930]],
  orchard: [['barrel', 1140, 470], ['stall', 930, 468], ['hay', 880, 480], ['well', 1190, 480]],
  fen: [['tent', 1200, 466], ['crate', 1244, 478], ['fire', 1176, 506]],
  moor: [['tent', 324, 466], ['fire', 352, 506], ['stone', 1380, 330], ['stone', 1430, 306], ['stone', 1484, 328], ['stone', 1432, 362]],
  kiln: [['kilnp', 700, 470], ['logs', 750, 480], ['kilnp', 1290, 420], ['logs', 1340, 432]],
  mere: [['tent', 1200, 466], ['barrel', 1162, 480], ['fire', 1178, 508]],
  waste: [['tent', 330, 470], ['fire', 366, 508], ['kilnp', 1180, 380], ['broken', 760, 350]],
  port: [['beacon', 1180, 446], ['stall', 940, 470], ['crate', 1056, 482], ['barrel', 1080, 492], ['barrel', 712, 482], ['crate', 736, 490], ['barrel', 1470, 486], ['well', 1060, 770], ['stall', 960, 800], ['crate', 1008, 812], ['fire', 1560, 520], ['crate', 900, 960], ['barrel', 924, 970], ['barrel', 742, 968]],
  flats: [['tent', 836, 470], ['fire', 800, 512], ['crate', 712, 478], ['shard', 1060, 340], ['shard2', 1104, 352], ['shard', 260, 860], ['shard2', 210, 868], ['shard2', 1760, 330], ['shard', 1800, 820]],
  steppe: [['tent', 1160, 470], ['fire', 1120, 510], ['logs', 1010, 480], ['ribs', 420, 380], ['ribs', 1560, 860], ['skull', 640, 384], ['ribs', 1580, 330]],
  paper: [['tent', 400, 470], ['crate', 440, 482], ['fire', 520, 508], ['papers', 354, 486], ['papers', 980, 380], ['papers', 1620, 860], ['papers', 760, 830]],
  vault: [], candle: [], barn: [], furnace: [], pit: [], light: [], ship: [],
});
SET.town.push(['house', 300, 452], ['house', 210, 800], ['house', 640, 990], ['house', 1420, 1000], ['house', 1640, 860], ['hay', 1700, 876], ['well', 300, 700], ['barrel', 1500, 540], ['crate', 1522, 548]);

// Trees keep together in groves away from the road, so open ground stays open. Not a scatter of single things.
// g: groves, n: trees in each, t: which trees, s: small things at the feet of a grove, l: loose rocks and the like
const LAND = {
  town: { g: 5, n: 6, t: ['tree', 'tree2'], s: ['bush'], l: [] }, fields: { g: 5, n: 6, t: ['tree', 'autumn'], s: ['bush'], l: ['rock2', 3] }, gorge: { g: 5, n: 5, t: ['redrock', 'redrock2'], s: [], l: ['dead', 4] },
  veil: { g: 10, n: 7, t: ['veil', 'veil2'], s: ['shroom'], l: ['crystal', 4] }, stair: { g: 5, n: 4, t: ['column', 'broken'], s: ['moss'], l: [] }, shore: { g: 3, n: 5, t: ['tree2', 'pine2'], s: ['bush2'], l: ['rock2', 3] },
  orchard: { rows: 1, t: ['red', 'autumn'], g: 3, n: 5, s: [], l: [] }, fen: { g: 5, n: 5, t: ['bare', 'dead2'], s: ['reed'], l: ['moss', 4] }, moor: { g: 4, n: 4, t: ['pine', 'pine2'], s: ['rock2'], l: ['rock2', 5] },
  kiln: { g: 5, n: 6, t: ['pine', 'pine2'], s: ['bush'], l: ['rock2', 4] }, mere: { g: 4, n: 5, t: ['tree', 'pine2'], s: ['reed'], l: [] }, waste: { g: 5, n: 4, t: ['dead', 'dead2'], s: [], l: ['redrock2', 5] },
  port: { g: 3, n: 5, t: ['tree2', 'ptree'], s: ['bush2'], l: ['rock2', 3] }, flats: { g: 5, n: 4, t: ['shard', 'shard2'], s: ['shard2'], l: ['shard2', 5] }, steppe: { g: 4, n: 4, t: ['dry', 'dead2'], s: ['bush3'], l: ['rib', 6] }, paper: { g: 9, n: 7, t: ['ptree', 'ptree2'], s: ['papers'], l: ['ink', 4] },
};
Object.assign(EDGE, { port: [['tree2', 'ptree', 'tree2'], ['reed']], flats: [['shard', 'shard2', 'shard'], ['shard2']], steppe: [['dry', 'dead2', 'dry'], ['bush3', 'rib']], paper: [['ptree', 'ptree2', 'ptree'], ['papers', 'ptree2']], kiln: [['pine', 'pine2', 'tree'], ['bush', 'bush2']], mere: [['tree', 'pine2', 'tree2'], ['bush', 'reed']], waste: [['redrock', 'dead', 'redrock2'], ['redrock2', 'dead2']], moor: [['pine', 'pine2', 'dead'], ['rock2', 'bush3']], fen: [['bare', 'dead2', 'pine2', 'tree2'], ['reed', 'bush']], veil: [['veil', 'veil2', 'veil'], ['vbush']] });
Object.assign(SOIL, { port: ['tSand', '#cdbb8e', 'tDirt', '#a8906a'], flats: ['tSand', '#a6cfc6', 'tCob', '#8fb0a8'], steppe: ['tGrass', '#a89a48', 'tDirt', '#a08a5c'], paper: ['tGrass', '#c2bca0', 'tDirt', '#9a8c70'], light: ['tCob', '#5a6680'], ship: ['tDirt', '#8a6238'], kiln: ['tGrass', '#86904e', 'tDirt', '#a08a62'], mere: ['tGrass', '#5c8a6c', 'tDirt', '#8a8670'], waste: ['tSand', '#6a4640', 'tDirt', '#8a6456'], barn: ['tDirt', '#8a6a42'], furnace: ['tBrick', '#6a4034'], pit: ['tSand', '#c8a86c'] });
Object.assign(LITTER, { port: ['peb', 'peb2'], flats: ['peb', 'peb2', 'bitB'], steppe: ['peb', 'peb2', 'f2'], paper: ['peb2', 'f4', 'f4'], town: ['f1', 'f4', 'peb2'], fields: ['f1', 'f4', 'f2', 'peb2'], gorge: ['peb', 'peb2'], veil: ['f3', 'peb2', 'mshS'], stair: ['peb', 'peb2'], shore: ['peb', 'peb2'], orchard: ['f1', 'f3', 'f4'], fen: ['f3', 'peb2', 'mshS'], moor: ['f2', 'peb', 'peb2'], kiln: ['f2', 'peb2', 'f4'], mere: ['f3', 'peb2', 'f1'], waste: ['peb', 'peb2'] });
Object.assign(CRITTERS, { port: ['bird', 'bird', 'bird'], flats: ['bird'], steppe: ['stag', 'deer', 'fox', 'bird'], paper: ['bunny', 'bird', 'fox'], fields: ['deer', 'stag', 'bunny', 'bunny', 'fox', 'bird'], kiln: ['deer', 'bunny', 'bird'], mere: ['deer', 'stag', 'bird', 'bunny'], waste: ['fox'] });

propsOf = k => {
  if (propCache[k]) return propCache[k]; const d = ZONES[k], r = seeded('land' + k), L = SET[k].map(([t, x, y]) => ({ t, x, y })), M = LAND[k];
  if (d.dungeon) L.push({ t: d.dungeon === 'barn' ? 'barn' : 'door', x: DX, y: DY }); lampsOf(k).forEach(([x, y]) => L.push({ t: d.inst && !d.sea ? 'brazier' : 'lamp', x, y }));
  if (typeof plProps === 'function' && !d.inst) L.push(...plProps(k)); (DIGS[k] || []).forEach(c => L.push({ t: 'dig_' + c.t, x: c.x, y: c.y }));
  if (M) {
    const z = Z[k], busy = [...z.nodes, ...z.mobs.map(m => ({ x: m.hx, y: m.hy })), ...Object.keys(GIVERS).filter(n => GIVERS[n][0] === k).map(giverDay), ...(k === 'town' ? Object.values(TOWN_SPOTS) : [])], fixed = L.slice();
    const roadNear = (x, y, p) => onRoad(k, x, y, p) || onRoad(k, x, y - 40, p) || (d.dungeon && Math.abs(x - DX) < 90 && y < RY), town = (x, y) => k === 'town' && x > 150 && x < 1540 && y > TY + 10 && y < TY + 660;
    const free = (t, x, y) => { const [w, h] = PROPS[t]; return x > 24 && x < ZW - 24 && y > 100 && y < ZH - 6 && !roadNear(x, y, 46) && !nearCamp(k, x, y, 40) && !inWater(k, x, y, 26) && !steepAt(k, x, y, 16) && !(k === 'town' && x < IW + 50 && y < IH + 90) && !town(x, y) && !builtUp(k, x, y, w / 2 + 4) && !(k === 'fields' && inWheat(x, y)) && !busy.some(n => Math.abs(n.x - x) < w / 2 + 12 && n.y < y + 16 && n.y > y - h - 6) && !fixed.some(q => Math.abs(q.x - x) < (PROPS[q.t][0] + w) / 2 && Math.abs(q.y - y) < 70) && !L.some(q => Math.abs(q.x - x) < (PROPS[q.t][0] + w) * .3 && Math.abs(q.y - y) < 20); };
    const far = (t, x, y, A) => { const o = landHere(k, x, y); if (o === k || !LAND[o]) return t; const L = LAND[o][A]; return L && L.length ? L[r() * L.length | 0] : t; };
    (LAIRS[k] || []).forEach(q => lairProps(q).forEach(o => { if (!inWater(k, o.x, o.y, 6) && !steepAt(k, o.x, o.y, 6)) { L.push(o); fixed.push(o); } }));
    // Woods: thick in the middle, ragged at the edges, with room to walk between the trunks. Nothing grows alone in a field.
    const lair = [...(LAIRS[k] || []), ...(typeof placesOf === 'function' ? placesOf(k) : [])], gx = 52, gy = 42, W0 = L.length; for (let y = 150; y < ZH - 30; y += gy) for (let x = 40; x < ZW - 30; x += gx) { const X = x + (r() - .5) * 40, Y = y + (r() - .5) * 30, w = woodMu(k, X, Y), u = r(), v = r(); if (w < .06 || u > .34 + w * .56 || (DIGS[k] || []).some(q => Math.abs(q.x - X) < 160 && Math.abs(q.y + 50 - Y) < 110) || lair.some(q => Math.abs(q.x - X) < 128 && Math.abs(q.y - 10 - Y) < 92)) continue; const small = w < .16 && M.s.length && v < .5, t = small ? far(M.s[0], X, Y, 's') : far(M.t[v * M.t.length | 0], X, Y, 't'); if (free(t, X, Y)) L.push({ t, x: X, y: Y }); }
    { const T = L.splice(W0); L.push(...T.filter(p => { let n = 0; for (const q of T) if (Math.abs(q.x - p.x) < 105 && Math.abs(q.y - p.y) < 80 && ++n > 3) return true; return false; })); }
    if (M.rows) for (const [x0, y0, nx, ny] of [[200, 210, 5, 3], [1230, 210, 5, 3], [180, 820, 5, 3], [2080, 250, 6, 3], [2120, 1050, 6, 4], [900, 1240, 6, 4]]) for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const x = x0 + i * 84, y = y0 + j * 84, t = M.t[(i + j) % 2]; if (free(t, x, y)) L.push({ t, x, y }); }
    // Loose stones have come off something, so they lie at the foot of a cliff or by the water.
    if (M.l.length) for (let i = 0; i < M.l[1] * 3; i++) for (let j = 0; j < 60; j++) { const x = 60 + r() * (ZW - 120), y = 130 + r() * (ZH - 190); if ((steepAt(k, x, y - 40, 22) || inWater(k, x, y, 60)) && free(M.l[0], x, y)) { L.push({ t: M.l[0], x, y }); break; } }
    const gate = (x, s) => ROADS[k].v.some(v => (s === 'n') === v[1] < 0 && Math.abs(x - v[0]) < 52), [hi, lo] = EDGE[k];
    for (let x = k === 'town' ? IW + 40 : 14; x < ZW; x += 38 + r() * 16) { if (!(d.dungeon && Math.abs(x - DX) < 86) && !gate(x, 'n') && !inWater(k, x, 70, 16)) { const w = Math.max(0, chNoise(x / 130 + k.length * 9, k.charCodeAt(0)) - .32) * 96, y = 62 + r() * 12; if (w > 14 && !L.some(q => q.t.startsWith('dig_') && Math.abs(q.x - x) < 120) && !roadNear(x, y + w, 50) && !busy.some(n => Math.abs(n.x - x) < 44 && n.y > y && n.y < y + w + 26) && !inWater(k, x + 12, y + w, 20)) L.push({ t: hi[r() * hi.length | 0], x: x + 12, y: y + w }); L.push({ t: hi[r() * hi.length | 0], x, y }); } if (!gate(x + 9, 's') && !inWater(k, x + 9, ZH - 6, 12) && r() > .35) L.push({ t: lo[r() * lo.length | 0], x: x + 9, y: ZH + 8 + r() * 10 }); }
  }
  return propCache[k] = L.sort((a, b) => a.y - b.y);
};
