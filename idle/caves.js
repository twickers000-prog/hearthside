// Idle Hands - what is under the ground. Every cave mouth leads somewhere: a gallery, a deeper one, and under the biggest of them something that lives there. Loaded before night.js.

// ---------- who is down there ----------
// Like the night's own, these stay off every list. You meet them by going down.
const CVMOB = {
  pit: { n: 'Pit Slime', lv: 4, drop: 'tin_ore', dc: .6, look: 'mon', px: 'slime', c: '#8a6a4a', tint: [['all', '#9a7a58']] },
  drip: { n: 'Dripping Thing', lv: 5, drop: 'silverfin', dc: .6, look: 'mon', px: 'jelly', c: '#4a90a0', tint: [['all', '#58a8b8']] },
  blind: { n: 'Blind Miner', lv: 10, drop: 'iron_ore', dc: .6, look: 'human', c: '#5a4a3a', kind: 'burner', gold: 2 },
  hush: { n: 'Hush', lv: 17, drop: 'dusk_ore', dc: .5, look: 'mon', px: 'eye', c: '#a88af0', fly: 1, tint: [['all', '#a88af0']] },
  bone: { n: 'Unpaid Digger', lv: 18, drop: 'dusk_ore', dc: .6, look: 'human', c: '#4a3a6a', kind: 'cultist', gold: 2 },
  deep: { n: 'Deep Slime', lv: 25, drop: 'star_ore', dc: .4, look: 'mon', px: 'slime', c: '#4c9aa0', k: 1.2, tint: [['all', '#4ca8b0']] },
  facet: { n: 'Facet', lv: 32, drop: 'sun_glass', dc: .5, look: 'mon', px: 'eye', c: '#ffe08a', fly: 1, tint: [['all', '#ffd870']] },
  cvFore: { n: 'The Foreman Below', lv: 6, drop: 'tin_ore', dc: 1, look: 'human', c: '#8a5a2a', kind: 'warden', elite: 1, boss: 1, hpx: .55, moves: ['slam', 'ring'], cv: 'fields' },
  cvJack: { n: 'Barnacle Jack', lv: 7, drop: 'silverfin', dc: 1, look: 'human', c: '#3a7a8a', kind: 'wrecker', elite: 1, boss: 1, hpx: .55, moves: ['charge', 'slam'], cv: 'shore' },
  cvRoot: { n: 'The Root of It', lv: 7, drop: 'feverleaf', dc: 1, look: 'mon', px: 'fungus', c: '#b08a4a', k: 1.3, elite: 1, boss: 1, hpx: .55, tint: [['all', '#b8904e']], moves: ['rain', 'slam'], cv: 'orchard' },
  cvTimb: { n: 'Old Timbers', lv: 11, drop: 'iron_ore', dc: 1, look: 'mon', px: 'troll', c: '#8a6a4a', k: 1.3, elite: 1, boss: 1, hpx: .6, tint: [['all', '#96744e']], moves: ['slam', 'ring', 'charge'], cv: 'gorge' },
  cvSoot: { n: 'Mother Soot', lv: 12, drop: 'iron_ore', dc: 1, look: 'mon', px: 'jelly', c: '#4a4450', k: 1.5, elite: 1, boss: 1, hpx: .6, tint: [['all', '#565060']], moves: ['adds', 'ring', 'slam'], add: 'soot', cv: 'kiln' },
  cvLich: { n: 'Queen Lichen', lv: 18, drop: 'ghostcap', dc: 1, look: 'mon', px: 'fungus', c: '#9a6ae0', k: 1.5, elite: 1, boss: 1, hpx: .65, tint: [['all', '#a070e8']], moves: ['rain', 'adds', 'slam'], add: 'shriek', cv: 'veil' },
  cvLake: { n: 'What Drank the Lake', lv: 18, drop: 'rust_eel', dc: 1, look: 'mon', px: 'swamp', c: '#4a8ac0', k: 1.4, elite: 1, boss: 1, hpx: .65, tint: [['all', '#5a98d0']], moves: ['charge', 'rain', 'ring'], cv: 'mere' },
  cvEcho: { n: 'The Long Echo', lv: 20, drop: 'dusk_ore', dc: 1, look: 'mon', px: 'eye', c: '#d8d0f0', k: 1.5, fly: 1, elite: 1, boss: 1, hpx: .65, moves: ['ring', 'rain', 'ring'], cv: 'moor' },
  cvThir: { n: 'The Thing That Counts', lv: 26, drop: 'star_ore', dc: 1, look: 'human', c: '#2a6a70', kind: 'knight', elite: 1, boss: 1, hpx: .7, moves: ['slam', 'charge', 'rain'], cv: 'stair' },
  cvHeld: { n: 'The Held Breath', lv: 29, drop: 'star_ore', dc: 1, look: 'mon', px: 'slime', c: '#e0603a', k: 1.5, elite: 1, boss: 1, hpx: .7, tint: [['all', '#e86a42']], moves: ['ring', 'slam', 'rain'], cv: 'waste' },
  floe: { n: 'Slow Ice', lv: 16, drop: 'dusk_ore', dc: .5, look: 'mon', px: 'slime', c: '#a8d8f8', tint: [['all', '#a8d8f8']] },
  cvWhite: { n: 'The Winter Before Last', lv: 19, drop: 'dusk_ore', dc: 1, look: 'mon', px: 'troll', c: '#d8ecff', k: 1.5, elite: 1, boss: 1, hpx: .65, tint: [['all', '#cfe6fb']], moves: ['ring', 'slam', 'rain'], cv: 'frost' },
  cvShar: { n: 'Shardmother', lv: 33, drop: 'sun_glass', dc: 1, look: 'mon', px: 'jelly', c: '#ffe9a0', k: 1.6, elite: 1, boss: 1, hpx: .7, tint: [['all', '#f8e08a']], moves: ['adds', 'rain', 'ring'], add: 'glint', cv: 'flats' },
  cvKing: { n: 'The Marrow King', lv: 36, drop: 'whalebone', dc: 1, look: 'human', c: '#d8ccb0', kind: 'cultist', elite: 1, boss: 1, hpx: .7, moves: ['slam', 'adds', 'charge'], add: 'marrow', cv: 'steppe' },
  cvDraf: { n: 'The Last Draft', lv: 39, drop: 'ink_stone', dc: 1, look: 'mon', px: 'fungus', c: '#f4ecd8', k: 1.5, elite: 1, boss: 1, hpx: .7, tint: [['all', '#f0e8d0']], moves: ['rain', 'slam', 'ring'], cv: 'paper' },
};
for (const k in CVMOB) Object.defineProperty(MOBS, k, { value: CVMOB[k], enumerable: false });
// zone: [who wanders the deeper parts, who is at the bottom, the caves' names, biggest first]
const CAVES = {
  fields: ['pit', 'cvFore', ["Dunn's Old Pit", 'The Short Pit']], shore: ['drip', 'cvJack', ["Smuggler's Drip", 'Gull Hole']], orchard: ['pit', 'cvRoot', ['The Root Cellar', 'Badger Works']], gorge: ['blind', 'cvTimb', ['Redwater Cut', 'Nobody\'s Claim']], kiln: ['blind', 'cvSoot', ['The Clay Stair', 'Potter\'s Hole']],
  veil: ['hush', 'cvLich', ['Violet Hollow', 'Moth Hole']], mere: ['bone', 'cvLake', ['The Drowned Shaft', 'The Damp']], moor: ['bone', 'cvEcho', ['Underlook', 'Windhole', 'Rook Mine', 'The Cold Seam']], stair: ['deep', 'cvThir', ['The Thirteenth Step', 'Lost Landing']], waste: ['deep', 'cvHeld', ['Cinder Lung', 'The Grate']],
  flats: ['facet', 'cvShar', ['The Glass Throat', 'Bright Hole']], steppe: ['facet', 'cvKing', ['The Ribcage', 'Knuckle Hole']], paper: ['facet', 'cvDraf', ['The Ink Cellar', 'The Margin']], frost: ['floe', 'cvWhite', ['Blue Throat', 'The Short Winter', 'Somebody\'s Larder', 'Cold Door']],
};

// ---------- digging them out ----------
// A cave is round rooms joined by passages. `open` says whether there is floor somewhere.
function digCave(z, id, w, d, o) {
  const r = seeded(id), p = pocket(z, id, 'cave', w, d, o), J = (v, q) => v + (r() - .5) * q, B = [], R = [], cx = p.x, X = u => p.x0 + w * u, Y = v => p.y0 + d * v, sd = r() * 50;
  const hub = [cx + J(0, 40), Y(.6), w * .2, d * .24], L = [X(.19), Y(J(.5, .16)), w * .15, d * .24], Rr = [X(.81), Y(J(.46, .16)), w * .15, d * .25], back = o.last ? [cx, Y(.34), w * .3, d * .27] : [X(J(.5, .3)), Y(.24), w * .17, d * .17]; B.push(hub, L, Rr, back);
  const run = (a, b, q) => { const m = [(a[0] + b[0]) / 2 + J(0, 50), (a[1] + b[1]) / 2 + J(0, 26)]; R.push([a[0], a[1], m[0], m[1], q], [m[0], m[1], b[0], b[1], q]); }; run(hub, L, 21); run(hub, Rr, 21); run(hub, back, 26); if (r() < .6) run(back, r() < .5 ? L : Rr, 17); R.push([cx, p.y1 - 4, cx, hub[1], 25]);
  p.nx = back[0]; p.ny = back[1] - back[3] + 10; const flat = [p.nx - 30, p.ny - 5, p.nx + 30, back[1]];
  p.open = (x, y) => { if (x < p.x0 + 8 || x > p.x1 - 8 || y < p.y0 + 6 || y > p.y1 - 1) return false; if (!o.last && x > flat[0] && x < flat[2] && y > flat[1] && y < flat[3]) return true; const n = Math.sin(x / 19 + sd) * .5 + Math.sin(y / 13 + sd * 2) * .4 + Math.sin((x + y) / 31 + sd) * .5; if (y < p.ny - 5 && !o.last && Math.abs(x - p.nx) < 40) return false;
    for (const b of B) if (((x - b[0]) / b[2]) ** 2 + ((y - b[1]) / b[3]) ** 2 < 1 + n * .16) return true; for (const [a, b, c, e, q] of R) { const dx = c - a, dy = e - b, t = clamp(((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1), 0, 1); if (Math.hypot(x - a - dx * t, y - b - dy * t) < q + n * 4) return true; } return false; };
  p.cut = (mark, G0) => { for (let j = Math.floor((p.y0 - 10) / CELL); j * CELL < p.y1 + 10; j++) for (let i = Math.floor(p.x0 / CELL); i * CELL < p.x1; i++) { const x = i * CELL + 4, y = j * CELL + 4; G0[j * GRW + i] = p.open(x, y) && p.open(x, y - 5) ? 0 : 1; } for (const D of p.doors) mark(D.x - 13, D.y - 6, D.x + 13, D.y + 8, 0); if (p.mouth) { const { x, y } = p.mouth; mark(x - 82, y - 46, x + 82, y - 1); mark(x - 13, y - 8, x + 13, y + 8, 0); } };
  p.r = r; p.at = (gap, wall, used, far) => { for (let i = 0; i < 400; i++) { const x = p.x0 + 20 + r() * (w - 40), y = p.y0 + 20 + r() * (d - 40); if (!p.open(x, y) || ![[-gap, 0], [gap, 0], [0, -gap * .7], [0, gap * .5]].every(([a, b]) => p.open(x + a, y + b))) continue; if (wall && i < 300 && [[-gap - 26, 0], [gap + 26, 0], [0, -gap - 20]].every(([a, b]) => p.open(x + a, y + b))) continue; if (Math.hypot(x - cx, y - p.y1) < far || (!o.last && Math.hypot(x - p.nx, y - p.ny) < 58) || used.some(u => Math.hypot(u.x - x, u.y - y) < 46)) continue; const s = { x, y }; used.push(s); return s; } return null; };
  return p;
}
{ const i0 = initZones; initZones = () => { i0(); let zi = 0; for (const z in CAVES) { const [deep, boss, names] = CAVES[z], base = 700000 + zi++ * 1000; let nid = 0; const d = ZONES[z], own = Object.keys(d.mobs).filter(t => t !== 'crow');
  const veins = z0 => Z[z].nodes.filter(n => n.type === z0), spare = {}; for (const c of DIGS[z]) (spare[c.t] = spare[c.t] || []);
  for (const t in spare) { const D = DIGS[z].filter(c => c.t === t), left = new Map(D.map(c => [c, 3])); for (const n of veins(t)) { const c = D.slice().sort((p, q) => dist(p, n) - dist(q, n))[0]; if (left.get(c) > 0) left.set(c, left.get(c) - 1); else spare[t].push(n); } }
  DIGS[z].forEach((c, ci) => { const main = ci === 0, id = `cave_${z}_${ci}`, lv = CVMOB[boss].lv; Object.assign(c, { cave: names[ci] || names[1], boss: main ? boss : '', lv, id });
    const S = main ? [[620, 330], [540, 320], [470, 330]] : [[500, 300], [450, 290]], P = S.map(([w, h], i) => PKS[id + 'abc'[i]] || digCave(z, id + 'abc'[i], w, h, { n: c.cave, t: c.t, lvl: i + 1, last: i === S.length - 1, end: main && i === 2, dig: c, mouth: i ? 0 : { x: c.x, y: c.y } }));
    if (!P[0].doors.length) { link(z, '', c.x, c.y + 2, 'n', P[0].id, P[0].x, P[0].y1 - 5, 's'); for (let i = 1; i < P.length; i++) link(z, P[i - 1].id, P[i - 1].nx, P[i - 1].ny, 'n', P[i].id, P[i].x, P[i].y1 - 5, 's'); }
    P.forEach((p, i) => { const r = seeded(p.id + 'in'); p.r = r; const used = [], want = i === 0 ? 5 : i === 1 ? 6 : 4; if (p.end) used.push({ x: p.x, y: p.y0 + p.d * .3 }, p.chest = { id: p.id, x: p.x + 74, y: p.y0 + p.d * .22 });
      if (!p.spots) { p.spots = []; for (let j = 0; j < want; j++) p.spots.push(p.at(15, 1, used, 70)); p.dens = []; for (let j = 0; j < (i ? 4 : 3); j++) p.dens.push(p.at(24, 0, used, 130)); p.mush = p.at(10, 1, used, 60); }
      p.spots.forEach(s => { if (!s) return; const n = spare[c.t].pop() || { id: base + nid, type: c.t, left: 3, resp: 0 }; nid++; n.x = s.x; n.y = s.y; n.cv = i + 1; if (!Z[z].nodes.includes(n)) Z[z].nodes.push(n); });
      p.dens.forEach((s, j) => { if (!s) return; const t = i && own.length ? deep : own[j % Math.max(1, own.length)]; if (!t) return; Z[z].mobs.push({ id: base + 500 + nid++, type: t, hx: s.x, hy: s.y, x: s.x, y: s.y, hp: mobHp(t), dead: 0, atkT: 0, wt: 0, tx: s.x, ty: s.y, cv: i + 1 }); });
      if (p.end) { const x = p.x, y = p.y0 + p.d * .3; Z[z].mobs.push({ id: base + 900, type: boss, hx: x, hy: y, x, y, hp: mobHp(boss), dead: 0, atkT: 0, wt: 0, tx: x, ty: y, cv: 9 }); } });
  });
  for (const t in spare) spare[t].forEach(n => { n.gone2 = 1; }); Z[z].nodes = Z[z].nodes.filter(n => !n.gone2); delete grids[z];
} }; }
const caveAt = a => { const p = pockAt(a.zone, a.x, a.y); return p && p.kind === 'cave' ? p : null; }, mouthAt = (z, p) => (DIGS[z] || []).map((c, i) => c.cave && Math.abs(p.x - c.x) < 34 && p.y > c.y - 62 && p.y < c.y + 8 ? doorsIn(z, '').find(D => D.to === c.id + 'a') : null).find(Boolean) || null;

// Deeper down they come to you. Something at the bottom takes its time coming back.
{ const t0 = tickZone; tickZone = (k, dt) => { if (CAVES[k]) for (const m of Z[k].mobs) { if (!(m.cv > 1) || m.dead > 0 || m.tgt || (m.lk = (m.lk || 0) - dt) > 0) continue; m.lk = .4; const a = G.accs.find(a => a.online && a.zone === k && !a.bot.on && !(a.dead > 0) && a.y > ZH && dist(a, m) < (m.cv > 8 ? 105 : 74) && !buffOf(a, 'hide') && pockId(k, a.x, a.y) === pockId(k, m.x, m.y)); if (a) m.tgt = a.id; } t0(k, dt); }; }
{ const k0 = killMob; killMob = (a, m) => { k0(a, m); if (m.cv && m.dead > 0) { m.dead = m.cv > 8 ? 600 : rnd(40, 70); if (m.cv > 8) tell(a, `${MOBS[m.type].n} is beaten`, 'The chest behind it is yours to open.', 'good'); } }; }
{ let last = {}; const t0 = tickAcc; tickAcc = (a, dt, dh) => { t0(a, dt, dh); const p = a.online && a.y > ZH ? caveAt(a) : null, id = p ? p.id : ''; if (last[a.id] === id) return; last[a.id] = id; if (!p) return; caveT[a.id] = { t: performance.now(), p }; if (!a.bot.on) emit('cave', { a, p }); }; }
const caveT = {};

// ---------- the chest at the bottom ----------
const campBox = z => { const c = STRONG[z]; return c ? { id: 'camp_' + z, x: c[0] - 34, y: c[1] - 60, camp: z } : null; }; let chestAt = (a, q) => { const p = caveAt(a), c = p ? p.chest : below(a) ? null : campBox(a.zone); return c && Math.abs(q.x - c.x) < 20 && q.y > c.y - 36 && q.y < c.y + 8 ? c : null; }; const chestDone = (a, c) => (a.chest || {})[c.id] === dayNo();
let chestFor = (a, id) => { const p = caveAt(a), c = p ? p.chest : campBox(a.zone); return c && c.id === id ? c : null; };
function openChest(a, c) {
  const m = Z[a.zone].mobs.find(m => c.camp ? m.cp > 8 : m.cv > 8 && pockId(a.zone, m.hx, m.hy) === c.id); if (chestDone(a, c)) return tell(a, 'Empty', 'Somebody fills it again overnight. Nobody knows who.'); if (m && !(m.dead > 0)) return tell(a, 'It\'s being watched', `${MOBS[m.type].n} is standing right there.`);
  const lv = m ? MOBS[m.type].lv : a.lvl, g = Math.round(lv * rnd(7, 11)); (a.chest = a.chest || {})[c.id] = dayNo(); a.gold += g; a.earn += g; fx(a, `+${cash(g)}`, '#ffd76a'); loot(a, makeGear(lv + 1, c.camp ? 1.6 : 2.6)); if (c.camp) standUp(a, ({ orchard: 'orchard', fen: 'fen', moor: 'moor', isles: 'merrow', frost: 'hold' })[c.camp], 60); if (Math.random() < .3) loot(a, makeTrinket(lv, 2)); if (Math.random() < .12) loot(a, makeBlade(lv)); beep(520, .09, 'triangle', .1); beep(780, .16, 'triangle', .1, .08); emit('chest', { a, id: c.id });
}
{ const s0 = stepOrder; stepOrder = (a, dt) => { const o = a.order; if (!o || o.k !== 'chest') return s0(a, dt); const c = chestFor(a, o.id); if (!c) { a.order = null; return; } if (moveTo(a, c.x, c.y + 12, dt, 10)) { a.order = null; a.moving = false; openChest(a, c); } }; }

// ---------- what it looks like ----------
const cvPic = {}, FACE = 42;
function caveArt(p) {
  if (cvPic[p.id]) return cvPic[p.id]; const W = Math.ceil(p.w / U) + 8, H = Math.ceil((p.d + 80) / U), c = mk(W, H), g = c.getContext('2d'), im = g.createImageData(W, H), P = im.data, s = toRgb(STONE[p.t]), ore = toRgb(ITEMS[NODES[p.t].item].c), dk = 1 - (p.lvl - 1) * .13, ox = p.x0 - 4 * U, oy = p.y0 - 60, set = (x, y, q, k) => { const i = (y * W + x) * 4; P[i] = q[0] * k; P[i + 1] = q[1] * k; P[i + 2] = q[2] * k; P[i + 3] = 255; }, F = FACE / U, lampX = {};
  const M = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) M[y * W + x] = p.open(ox + x * U, oy + y * U) ? 1 : 0; const top = {};
  for (let x = 0; x < W; x++) { let up = 999; for (let y = H - 1; y >= 0; y--) { const o = M[y * W + x]; if (o) { up = 0; const n = grain(x >> 2, y >> 2), m = grain(x, y), e = !M[Math.max(0, y - 1) * W + x] ? .55 : !M[Math.max(0, y - 4) * W + x] ? .75 : !M[y * W + Math.max(0, x - 2)] ? .8 : 1; set(x, y, s, (.5 + n * .1 + (m > .93 ? .1 : m < .05 ? -.09 : 0)) * e * dk); }
    else if (++up <= F) { const row = Math.floor(up / 7), ofs = (row % 2) * 6 + grain(row, x >> 5) * 4 | 0, seam = up % 7 === 0 || (x + ofs) % 13 === 0, n = grain((x + ofs) / 13 | 0, row + 90), sp = grain(x >> 1, (y >> 1) + 700) > .975; if (up === Math.floor(F)) top[x] = y; set(x, y, sp ? ore : s, (sp ? .95 : seam ? .34 : .62 + n * .2 + (up % 7 === 6 ? .1 : 0)) * (.62 + up / F * .42) * dk); }
    else { const nr = M[Math.min(H - 1, y + 3) * W + x] || M[y * W + Math.max(0, x - 3)] || M[y * W + Math.min(W - 1, x + 3)] || M[Math.max(0, y - 3) * W + x], q = up <= F + 2; set(x, y, s, q ? 1.02 * dk : nr ? .3 : .1); } } }
  g.putImageData(im, 0, 0); g.imageSmoothingEnabled = false; const T = [['all', shade(STONE[p.t], .8 * dk)]], r = seeded(p.id + 'art'), cry = ['dusk', 'star', 'sun'].includes(p.t), px = x => Math.round((x - ox) / U), py = y => Math.round((y - oy) / U);
  for (let i = 0, n = 0; i < 400 && n < 34; i++) { const x = p.x0 + r() * p.w, y = p.y0 + r() * p.d; if (!p.open(x, y) || !p.open(x, y - 9) || !p.open(x - 8, y) || !p.open(x + 8, y)) continue; const k = n % 7; n++; const near = !p.open(x - 26, y) || !p.open(x + 26, y) || !p.open(x, y - 26); piece(g, near && k === 1 ? 'rkD' : near && k === 3 ? (cry ? 'cryB' : 'mshS') : ['peb2', 'peb', 'rkT', 'peb2', 'peb', 'peb2', 'rkT'][k], px(x), py(y), n % 2, 0, near && k === 3 ? (cry ? [[180, 250, ITEMS[NODES[p.t].item].c]] : undefined) : T); }
  // timber round the way down, and props along the passage
  if (!p.last) { const x = px(p.nx), y = py(p.ny) + 1; rc(g, x - 13, y - 29, 26, 29, '#120c08'); rc(g, x - 10, y - 26, 20, 26, '#050307'); for (let i = 0; i < 4; i++) rc(g, x - 9 + i, y - 3 - i * 4, 18 - i * 2, 3, shade(STONE[p.t], .52 - i * .11)); for (const q of [-14, 10]) { rc(g, x + q, y - 30, 4, 30, OUT); rc(g, x + q + 1, y - 29, 2, 29, '#8a5c34'); } rc(g, x - 17, y - 34, 34, 6, OUT); rc(g, x - 16, y - 33, 32, 4, '#a8743e'); rc(g, x - 16, y - 33, 32, 1, '#c89458'); }
  p.lamps = []; for (let x = px(p.x0) + 24; x < W - 20; x += 46) { const t = top[x]; if (t === undefined || Math.abs(ox + x * U - p.nx) < 34 && !p.last) continue; let ok = 1; for (let q = -5; q < 6; q++) if (top[x + q] === undefined || Math.abs(top[x + q] - t) > 5) ok = 0; if (!ok) continue; rc(g, x - 1, t + 11, 3, 10, OUT); rc(g, x, t + 11, 1, 9, '#7a5230'); p.lamps.push([ox + x * U + .7, oy + (t + 10) * U]); }
  const z = big(c); z.ox = ox; z.oy = oy; return cvPic[p.id] = z;
}
{ const p0 = paintThings; paintThings = (g, a, z, now, vis, L) => { p0(g, a, z, now, vis, L);
  const p = caveAt(a); if (!p) { if (!below(a)) (DIGS[a.zone] || []).forEach(c => { if (c.cave && vis(c)) L.push([c.y + .5, () => label(g, c.cave, c.x, c.y - 78, '#ffe2a0', 8, 'Georgia,serif')]); }); return; }
  L.push([p.y0 - 400, () => { const c = caveArt(p); g.drawImage(c, c.ox, c.oy, c.w, c.h); const q = g.createRadialGradient(p.x, p.y1 + 6, 4, p.x, p.y1 + 6, 74); if (p.lvl === 1) { const day = 1 - night(hourOf()) / .7; q.addColorStop(0, `rgba(230,240,255,${.12 + .5 * day})`); q.addColorStop(1, 'rgba(230,240,255,0)'); g.fillStyle = q; g.fillRect(p.x - 40, p.y1 - 70, 80, 76); } (p.lamps || []).forEach(([x, y], i) => fireOf(g, x, y, i, now)); }]);
  const c = p.chest; if (c) L.push([c.y, () => { const s = pieceImg({ t: chestDone(a, c) ? 'fchestO' : 'fchest' }); g.fillStyle = 'rgba(8,4,14,.3)'; g.fillRect(c.x - 13, c.y - 2, 28, 4); g.drawImage(s, c.x - s.w / 2, c.y - s.h, s.w, s.h); if (!chestDone(a, c) && dist(a, c) < 130) label(g, 'Chest', c.x, c.y - 36, '#ffe2a0', 7); }]); }; }
{ const h0 = homeLight; homeLight = (l, glow, z, a, cam) => { h0(l, glow, z, a, cam); const p = caveAt(a); if (!p) return; (p.lamps || []).forEach(([x, y], i) => glow(x - cam.x, y + 8 - cam.y, 118 + Math.sin(performance.now() / 120 + i * 7) * 3, .9)); if (p.lvl === 1) glow(p.x - cam.x, p.y1 - 16 - cam.y, 90, .3 + .6 * (1 - night(hourOf()) / .7)); const cd = hasTrk(a, 'candle'); for (const b of G.accs) if (b === a || (b.online && b.zone === a.zone && caveAt(b) === p)) glow(b.x - cam.x, b.y - 18 - cam.y, cd && b === a ? 210 : 125, cd && b === a ? .95 : .62); const bo = Z[z].mobs.find(m => m.cv > 8 && !(m.dead > 0) && caveAt({ zone: z, x: m.x, y: m.y }) === p); if (bo) glow(bo.x - cam.x, bo.y - 20 - cam.y, 90, .55); if (['dusk', 'star', 'sun'].includes(p.t)) for (const n of Z[z].nodes) if (n.cv && n.left > 0) glow(n.x - cam.x, n.y - 14 - cam.y, 46, .6); if (p.chest) glow(p.chest.x - cam.x, p.chest.y - 12 - cam.y, 50, .5); }; }
{ const d0 = inDark; inDark = a => { const p = caveAt(a); return p ? .62 + p.lvl * .06 : d0(a); }; }
// The name, when you go in
{ const s0 = screen; screen = (g, a, z, d, sc, now) => { s0(g, a, z, d, sc, now); const q = caveT[a.id], t = q && caveAt(a) === q.p ? (now - q.t) / 1000 : 9; if (t > 3.4) return; g.globalAlpha = t < .4 ? t * 2.5 : t > 2.6 ? Math.max(0, (3.4 - t) / .8) : 1; label(g, q.p.n, VW / 2, 74, '#ffe2a0', 22, 'Georgia,serif'); label(g, q.p.end ? `The bottom, level ${q.p.dig.lv}` : q.p.lvl === 1 ? 'The first gallery' : 'Deeper down', VW / 2, 88, '#d8c8a8', 9); g.globalAlpha = 1; }; }
