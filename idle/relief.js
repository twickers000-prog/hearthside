// Idle Hands - hills, ledges and mountains. The same ranges make the cliffs you walk round and the peaks on the world map. No drawing here: that's in ground.js.

// ---------- where the high ground is ----------
// Ranges, in map units: how wide, how high, and the line they follow. A height of .5 is a ledge, .71 a second one on top, .92 a mountain nobody climbs.
const RANGES = [
  ['The Teeth', 34, 1.25, [[150, 322], [210, 282], [300, 262], [390, 250], [462, 226], [470, 160], [452, 118]]], ['The Teeth', 26, .9, [[470, 236], [520, 262], [590, 270]]],
  ['The Spine', 30, 1.15, [[742, 96], [770, 150], [764, 214], [776, 268], [768, 320]]], ['The Spine', 30, 1.1, [[772, 398], [778, 440], [800, 470], [860, 462]]], ['The Spine', 24, .85, [[766, 566], [792, 612], [770, 640], [736, 662]]],
  ['The White Shoulder', 28, 1.1, [[830, 100], [890, 92], [950, 104], [1004, 92]]], ['The White Shoulder', 28, 1.05, [[930, 240], [980, 262], [1036, 250], [1060, 214]]],
  ['Highmoor', 30, .86, [[990, 330], [1030, 380], [1040, 430], [1000, 452]]], ['Highmoor', 22, .8, [[830, 330], [860, 300], [900, 300]]],
  ['The Stairhead', 28, 1.05, [[1180, 330], [1220, 420], [1270, 446], [1330, 430]]], ['The Stairhead', 22, .8, [[1280, 320], [1330, 330]]],
  ['The Cinders', 30, 1.15, [[1096, 640], [1140, 650], [1156, 640]]], ['The Cinders', 32, 1.2, [[1204, 640], [1262, 650], [1330, 628]]], ['The Cinders', 28, 1.05, [[1240, 790], [1300, 770], [1340, 740]]], ['The Cinders', 22, .8, [[1090, 780], [1120, 806], [1160, 800]]],
  ['The Downs', 26, .78, [[660, 520], [700, 500], [744, 512]]], ['The Downs', 26, .8, [[600, 620], [650, 616], [690, 636], [742, 610]]], ['The Downs', 24, .76, [[500, 618], [540, 632]]],
  ['Kiln Tops', 26, .95, [[196, 330], [236, 318]]], ['Kiln Tops', 28, 1, [[400, 320], [446, 340], [444, 396], [420, 430]]], ['Kiln Tops', 24, .82, [[200, 420], [250, 440], [330, 436]]], ['The Teeth', 24, .85, [[500, 410], [540, 440], [590, 436]]],
  ['Lampwatch', 24, .85, [[420, 520], [446, 560], [440, 610]]], ['Strand Cliffs', 24, .84, [[370, 690], [430, 700], [440, 752]]], ['Strand Cliffs', 20, .74, [[214, 740], [262, 752], [300, 744]]],
  ['Orchard Rise', 24, .82, [[690, 700], [740, 712], [742, 770]]], ['Orchard Rise', 24, .78, [[500, 800], [560, 806]]], ['Merrow Head', 24, .82, [[700, 860], [744, 880], [736, 930]]],
  ['Veil Rise', 26, .88, [[1300, 494], [1340, 520], [1330, 570]]], ['Veil Rise', 24, .82, [[1180, 566], [1220, 588], [1270, 580]]], ['Glass Hills', 24, .78, [[960, 690], [1030, 700], [1056, 740]]], ['Glass Hills', 22, .76, [[820, 790], [880, 806]]],
  ['The Long Ribs', 32, 1.15, [[1920, 540], [1990, 548], [2060, 530], [2130, 552]]], ['The Long Ribs', 26, .86, [[2090, 640], [2140, 660], [2160, 610]]], ['The Paper Hills', 28, .92, [[2400, 540], [2450, 570], [2452, 640]]], ['The Paper Hills', 24, .82, [[2240, 660], [2300, 676]]], ['Lamp Head', 26, .9, [[2040, 740], [2090, 780], [2080, 850]]], ['Glasscut', 24, .84, [[2350, 740], [2390, 780], [2360, 850]]], ['Glasscut', 22, .78, [[2150, 850], [2220, 862]]],
];
// How broken the ground is in between.
const ROUGH = { town: .18, fields: .42, gorge: .72, veil: .56, stair: .6, shore: .4, orchard: .42, fen: .3, moor: .68, kiln: .62, mere: .42, waste: .7, hold: .5, frost: .7, merrow: .3, isles: .5, port: .5, flats: .5, steppe: .6, paper: .56 };
const lineD = (P, x, y) => { let d = 1e9; for (let i = 0; i + 1 < P.length; i++) { const [a, b] = P[i], u = P[i + 1][0] - a, v = P[i + 1][1] - b, t = clamp(((x - a) * u + (y - b) * v) / (u * u + v * v || 1), 0, 1); d = Math.min(d, Math.hypot(a + u * t - x, b + v * t - y)); } return d; };
const rangeH = (x, y, L = RANGES) => { let h = 0; for (const [, w, t, P] of L) { const a = P[0]; if (Math.abs(a[0] - x) > 260 || Math.abs(a[1] - y) > 260) continue; const d = lineD(P, x, y); if (d < w * 2.4) h = Math.max(h, t * Math.exp(-(d / w) * (d / w) * .8)); } return h; };
function roughAt(x, y) { let s = 0, v = 0; for (const z in WLD) { const [a, b] = WLD[z], u = Math.max(0, Math.abs(x - a) - 110), w = Math.max(0, Math.abs(y - b) - 60); if (u > 240 || w > 240) continue; const k = 1 / (u * u + w * w + 300) ** 2; s += k; v += k * ROUGH[z]; } return s ? v / s : .5; }
// Height anywhere on the map, before anybody has settled there.
const hillMu = (x, y, L) => rangeH(x + (nz(x / 22, y / 22 + 40) - .5) * 26, y + (nz(x / 22 + 60, y / 22) - .5) * 26, L) * (.74 + nz(x / 17 + 5, y / 17 + 77) * .52) + Math.max(0, nz(x / 25 + 19, y / 25 + 23) - .4) * 2.1 * roughAt(x, y);

// ---------- one land at a time ----------
const LEDGE = [.5, .71, .92], CLIFF = 34, reliefC = {}, lvlH = h => h > .92 ? 3 : h > .71 ? 2 : h > .5 ? 1 : 0;
// { H: heights every 10 steps, B: one mark per 8 by 8 square (1 a cliff, 2 a peak), stairs: [x, top, bottom] }
function reliefOf(z) {
  if (reliefC[z]) return reliefC[z]; const H = new Float32Array(QN * QM), R = reliefC[z] = { H, B: null, stairs: [], tops: [] }; if (!WLD[z] || ZONES[z].inst) return R; const X0 = WLD[z][0] - 150, Y0 = WLD[z][1] - 93.75, S = seaOf(z), V = rivD(z), P = new Float32Array(QN * QM).fill(999);
  // how near the nearest thing is that has to stay level
  for (let o = 0; o < P.length; o++) P[o] = Math.min(999, -S[o] - 30, -V[o] - 34); for (const [x, y, r] of calmOf(z)) stampR(P, x, y, r + 260, (v, d) => Math.min(v, d - r)); for (const [a, b, c, d] of (WATER[z] || {}).ponds || []) for (let j = 0; j < QM; j++) for (let i = 0; i < QN; i++) { const q = Math.hypot((i * 10 - a) / c, (j * 10 - b) / d) || .01; if (q < 3.4) P[j * QN + i] = Math.min(P[j * QN + i], (q - 1.16) * Math.min(c, d) - 30); } if (z === 'gorge') for (let j = 0; j < QM; j++) for (let i = 0; i < QN; i++) P[j * QN + i] = Math.min(P[j * QN + i], Math.abs(i * 10 - riverX(j * 10)) - 74);
  // The height itself is worked out every 20 steps, and only where it matters.
  const hw = (QN >> 1) + 1, T = new Float32Array(hw * ((QM >> 1) + 1)).fill(-1), near = RANGES.filter(q => q[3].some(([x, y]) => Math.abs(x - X0 - 150) < 260 && Math.abs(y - Y0 - 93.75) < 210)), hAt = (i, j) => { const o = j * hw + i; return T[o] < 0 ? T[o] = hillMu(X0 + i * 20 * CS, Y0 + j * 20 * CS, near) : T[o]; };
  for (let j = 0; j < QM; j++) for (let i = 0; i < QN; i++) { const o = j * QN + i, p = P[o]; if (p <= 0) continue; const a = i >> 1, b = j >> 1, h = i & 1 ? j & 1 ? (hAt(a, b) + hAt(a + 1, b) + hAt(a, b + 1) + hAt(a + 1, b + 1)) / 4 : (hAt(a, b) + hAt(a + 1, b)) / 2 : j & 1 ? (hAt(a, b) + hAt(a, b + 1)) / 2 : hAt(a, b); H[o] = Math.min(h, p < 40 ? p / 80 : .5 + (p - 40) * .0021); }
  const lv = o => lvlH(H[o]), next = (o, i) => [i ? o - 1 : -1, i < QN - 1 ? o + 1 : -1, o - QN, o + QN];
  // pieces of one height that belong together. Small ones are levelled out.
  const parts = f => { const T = new Int32Array(H.length), L = []; for (let s = 0; s < H.length; s++) { if (T[s] || !f(s)) continue; const Q = [s], C = []; T[s] = L.length + 1; while (Q.length) { const o = Q.pop(); C.push(o); for (const n of next(o, o % QN)) if (n >= 0 && n < H.length && !T[n] && f(n)) { T[n] = L.length + 1; Q.push(n); } } L.push(C); } return L; };
  for (let l = 3; l > 0; l--) for (const C of parts(o => lv(o) >= l)) if (C.length < [0, 110, 90, 60][l]) C.forEach(o => { H[o] = Math.min(H[o], LEDGE[l - 1] - .02); });
  for (let l = 1; l < 4; l++) for (const C of parts(o => lv(o) < l)) if (C.length < 260 && C.every(o => o % QN && o % QN < QN - 1 && o >= QN && o < H.length - QN)) C.forEach(o => { H[o] = LEDGE[l - 1] + .03; });
  // steps cut into the south side of every ledge, or two if it's long. A ledge with nowhere to put them is levelled.
  const r = seeded('steps' + z), wet = (x, y) => inWater(z, x, y, 14); for (let l = 1; l < 3; l++) for (const C of parts(o => lv(o) >= l)) {
    if (!C.some(o => lv(o) === l)) continue; const IN = new Set(C), O = []; for (const o of C) { const i = o % QN, j = o / QN | 0; if (i < 4 || i > QN - 6 || j < 5 || j > QM - 12 || lv(o) !== l) continue; let ok = true; for (let u = -2; ok && u < 4; u++) { for (let d = -3; ok && d < 1; d++) if (lv(o + u + (d - 1) * QN) !== l) ok = false; let e = 0; for (let d = 0; d < 3; d++) if (IN.has(o + u + d * QN)) e = d; for (let d = e + 1; ok && d < 9; d++) if (lv(o + u + d * QN) !== l - 1) ok = false; if (e > 1) ok = false; } if (!ok || IN.has(o + QN)) continue; const x = i * 10 + 5, y = j * 10; if (wet(x, y + 60) || wet(x, y + 90)) continue; O.push([x, y, r()]); }
    if (!O.length) { C.forEach(o => { H[o] = Math.min(H[o], LEDGE[l - 1] - .02); }); continue; } O.sort((p, q) => p[2] - q[2]); const N = [O[0]]; if (C.length > 1100) { const q = O.find(q => Math.hypot(q[0] - N[0][0], q[1] - N[0][1]) > 420); if (q) N.push(q); } for (const [x, y] of N) R.stairs.push([x, y, l]);
    const top = C.filter(o => lv(o) === l && P[o] > 90); if (top.length > 40) { const n = R.stairs[R.stairs.length - 1]; R.tops.push(top.map(o => [o % QN * 10, (o / QN | 0) * 10]).sort((a, b) => Math.hypot(b[0] - n[0], b[1] - n[1]) - Math.hypot(a[0] - n[0], a[1] - n[1]))[Math.floor(top.length * .12)].concat(l)); }
  }
  const at = (x, y) => lvlH(readR(H, x, y)), W = ZW / 8, B = R.B = new Uint8Array(W * ZH / 8); for (let j = 0; j < ZH / 8; j++) for (let i = 0; i < W; i++) { const x = i * 8 + 4, y = j * 8 + 4, l = at(x, y); let b = l === 3 ? 2 : 0; if (!b) { if (at(x, y + 9) < l || at(x - 9, y) !== l || at(x + 9, y) !== l || at(x, y - 9) !== l) b = 1; else for (let d = 8; !b && d <= CLIFF + 4; d += 8) if (y > d && at(x, y - d) > l) b = 1; } B[j * W + i] = b; }
  for (const [x, y] of R.stairs) for (let j = Math.floor((y - 14) / 8); j <= (y + CLIFF + 22) / 8; j++) for (let i = Math.floor((x - 20) / 8); i < (x + 20) / 8; i++) B[j * W + i] = 0; return R;
}
const steepAt = (z, x, y, pad = 0) => { const B = WLD[z] && !ZONES[z].inst && y < ZH ? reliefOf(z).B : null; if (!B) return false; const W = ZW / 8; for (let j = Math.max(0, (y - pad) / 8 | 0); j <= Math.min(ZH / 8 - 1, (y + pad) / 8 | 0); j++) for (let i = Math.max(0, (x - pad) / 8 | 0); i <= Math.min(W - 1, (x + pad) / 8 | 0); i++) if (B[j * W + i]) return true; return false; };
const heightAt = (z, x, y) => WLD[z] && !ZONES[z].inst && y < ZH ? lvlH(readR(reliefOf(z).H, x, y)) : 0;

// ---------- where things belong ----------
// Woods grow in one piece, along the hills and the wild edges, and thin out toward roads and doors. 0 is open ground, 1 is the middle of the trees.
const WOODY = { town: .6, fields: .6, gorge: .66, veil: .45, stair: .7, shore: .64, orchard: .62, fen: .55, moor: .64, kiln: .56, mere: .57, waste: .66, frost: .57, hold: .66, merrow: .68, isles: .62, port: .64, flats: .64, steppe: .68, paper: .46 };
const woodMu = (z, x, y) => { const w = WLD[z]; if (!w || y > ZH) return 0; const X = w[0] - 150 + x * CS, Y = w[1] - 93.75 + y * CS, e = Math.max(0, 1 - Math.min(x, ZW - x, y - 40, ZH - y) / 260); return clamp((nz(X / 21 + 31, Y / 17 + 9) * .8 + nz(X / 8 + 3, Y / 7 + 51) * .2 + e * .14 - WOODY[z]) * 5, 0, 1); };
// What each kind of creature would call home. camp: tents round a fire, near enough to the road to be a nuisance. den: rocks at the edge of the trees. shore, wood, stones and ruin are what they sound like.
const HAB = { rat: 'burrow', jelly: 'meadow', boar: 'den', bandit: 'camp', ogre: 'ocamp', troll: 'stones', wolf: 'den', cultist: 'circle', shriek: 'wood', eye: 'stones', knight: 'ruin', tidecaller: 'circle', slime: 'shore', swamp: 'shore', brine: 'shore', wrecker: 'wreckers', pig: 'grove', crow: 'field', bogcap: 'wood', lurker: 'shore', hound: 'den', giant: 'stones', soot: 'meadow', burner: 'kilns', kogre: 'ocamp', glass: 'shore', walker: 'shore', moonlet: 'shore', cinder: 'den', ashen: 'ruin', slag: 'stones', glint: 'meadow', prism: 'stones', gleaner: 'camp', marrow: 'den', ribman: 'bcamp', washed: 'stones', blot: 'wood', clerk: 'papers', folded: 'wood', drift: 'den', rime: 'stones', clan: 'bcamp', snowg: 'stones', rockj: 'shore', salt: 'wreckers', barn2: 'shore' };
// The furniture: [prop, x, y] round the middle. A name with a slash picks by country.
const LAIRSET = {
  camp: [['tent', -78, -46], ['tent', 74, -40], ['fire', 0, 6], ['crate', -112, -18], ['barrel', 112, -14], ['logs', 34, 44]], bcamp: [['tent', -74, -48], ['tent', 80, -34], ['fire', 0, 8], ['rack', 10, -66], ['ribs', -118, 8]],
  ocamp: [['fire', 0, 4], ['ribs', -84, -22], ['logs', 70, -30], ['tent', 0, -76], ['skull', 96, 20]], wreckers: [['tent', -80, -44], ['cart', 82, -36], ['fire', 0, 8], ['crate', 116, -8], ['barrel', -116, -6]],
  kilns: [['kilnp', -66, -40], ['kilnp', 72, -44], ['logs', 8, -30], ['fire', 0, 22]], circle: [['stone', -84, -26], ['stone', -42, -58], ['stone', 42, -58], ['stone', 84, -26], ['stone', 0, -72], ['brazier', 0, 4]],
  ruin: [['column', -90, -38], ['broken', -36, -62], ['column', 44, -60], ['broken', 96, -30], ['broken', -70, 40]], stones: [['ROCK', -92, -30], ['ROCK2', -52, -54], ['ROCK', 78, -46], ['ROCK2', 108, -14]], den: [['ROCK', -48, -44], ['ROCK2', 6, -58], ['ROCK', 56, -40], ['ribs', 88, -4]],
  burrow: [['hay', -58, -40], ['sack', 30, -46], ['hay', 72, -34]], papers: [['tent', -76, -44], ['table', 24, -40], ['papers', 60, -14], ['papers', -30, 30], ['brazier', 0, 2]],
};
const ROCKS = { gorge: ['redrock', 'redrock2'], waste: ['redrock', 'redrock2'], flats: ['shard', 'shard2'], frost: ['srock', 'srock2'], hold: ['srock', 'srock2'] };
const lairProps = L => (LAIRSET[L.h] || []).map(([t, x, y]) => ({ t: t === 'ROCK' ? (ROCKS[L.z] || ['rock2'])[0] : t === 'ROCK2' ? (ROCKS[L.z] || ['rock2', 'rock2'])[1] : t, x: L.x + x, y: L.y + y }));
const LAIRS = {};
