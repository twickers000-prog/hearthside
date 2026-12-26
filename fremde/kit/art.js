// Drawing code taken from Idle Hands (art.js, px.js, looks.js, rooms.js, city.js, homes.js, ride.js), cut down to what this game uses.
// Everything here works in art pixels: U is 1, and nothing is enlarged until it reaches the screen.
const U = 1, PX = { sh: {} }, PROPS = {}, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const seeded = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ h >>> 15, 2246822519); h = Math.imul(h ^ h >>> 13, 3266489917); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; };
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const toRgb = c => c[0] === '#' ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) : c.match(/[\d.]+/g).slice(0, 3).map(Number);
function shade(c, f) { return `rgb(${toRgb(c).map(v => clamp(Math.round(v * f), 0, 255)).join(',')})`; }
const INK = '#1b1420';
const hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const x = Math.max(r, g, b), n = Math.min(r, g, b), l = (x + n) / 2, d = x - n; if (!d) return [0, 0, l]; const h = x === r ? ((g - b) / d + 6) % 6 : x === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, d / (1 - Math.abs(2 * l - 1)), l]; };
const PART = { hair: [(H, S, L) => H > 140 && H < 200 && S > .1 && L < .5, .26], roof: [(H, S) => S > .62 && H > 18 && H < 64, .64], cloth: [(H, S, L) => L > .77 && S < .6, .93], stone: [(H, S, L) => S < .24 && H > 42 && H < 92 && L < .78 && L > .4, .63] };
function pxSheet(n, rules) {
  const key = n + (rules ? JSON.stringify(rules) : ''); if (PX.sh[key]) return PX.sh[key]; const [x, y, w, h, f = 1, sheet] = PACK[n], c = mk(w * f, h), g = c.getContext('2d'); g.drawImage(PX['img' + (sheet || '')], x, y, w * f, h, 0, 0, w * f, h); c.fw = w; c.f = f;
  if (rules) {
    const im = g.getImageData(0, 0, w * f, h), d = im.data; for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 20) continue; const [H, S, L] = hsl(d[i], d[i + 1], d[i + 2]); for (const q of rules) {
        const pt = PART[q[0]]; if (pt) { if (L < .11 || !pt[0](H, S, L)) continue; const t = toRgb(q[1]), k = L / pt[1]; for (let j = 0; j < 3; j++) d[i + j] = clamp(k > 1 ? t[j] + (255 - t[j]) * (k - 1) * 1.6 : t[j] * k * k, 0, 255); break; }
        const all = q[0] === 'all', grey = q[0] === 'grey'; if (L < .11 || !(all || (grey ? S < .3 : S > .16 && H >= q[0] && H <= q[1]))) continue; const t = toRgb(q[q.length - 1]), k = L / (q[3] && !all && !grey ? .4 : all ? .5 : grey ? .52 : .42); for (let j = 0; j < 3; j++) { const v = t[j] * Math.min(k, 1.15); d[i + j] = clamp(k > 1.15 ? v + (255 - v) * (k - 1.15) * .6 : v, 0, 255); } break;
      }
    } g.putImageData(im, 0, 0);
  } return PX.sh[key] = c;
}
const METALS = ['#a58a6c', '#a9b4c4', '#86bfe8', '#a78cf4', '#f4c84a'];
const WOOD = '#8a5a30', HELD = {
  pick: c => [[-3, 0, 12, 0, WOOD], [12, -7, 13, -4, c], [13, -4, 14, 0, c, 2], [14, 0, 13, 4, c, 2], [13, 4, 12, 7, c]],
  axe: c => [[-3, 0, 12, 0, WOOD], [9, 1, 9, 4, c, 2], [11, 1, 12, 5, c, 2], [8, 5, 13, 5, shade(c, 1.3)]],
  sickle: c => [[-1, 0, 3, 0, WOOD], [4, 0, 7, 1, c], [7, 1, 9, 3, c], [9, 3, 9, 6, c], [9, 6, 7, 8, shade(c, 1.3)]],
  rod: c => [[-3, 0, 6, 0, WOOD], [6, 0, 19, 0, c]],
  pike: c => [[-9, 0, 15, 0, WOOD], [15, 0, 19, 0, c, 2], [16, -1, 17, -1, c]],
  staff: c => [[-9, 0, 11, 0, '#5a4470'], [12, -1, 14, -1, c && !METALS.includes(c) ? c : '#b98aff', 2], [13, 0, 13, 1, '#e0c8ff', 1]],
  lantern: () => [[-9, 0, 11, 0, WOOD], [11, 0, 11, 4, WOOD], [7, 4, 9, 4, '#ffd76a', 2]],
  sword: c => [[-2, 0, 0, 0, '#5a3a26'], [0, -2, 0, 2, '#c8902a'], [1, 0, 11, 0, c, 1.6]],
  dagger: c => [[-1, 0, 0, 0, '#c8902a'], [1, 0, 7, 0, c]],
  hammer: c => [[-4, 0, 13, 0, WOOD], [14, -4, 14, 4, c && !METALS.includes(c) ? c : '#e8c25a', 4]],
  trident: () => [[-9, 0, 12, 0, '#c8dcd8'], [12, -3, 12, 3, '#9fe8ff'], [12, -3, 16, -3, '#9fe8ff'], [12, 0, 17, 0, '#9fe8ff'], [12, 3, 16, 3, '#9fe8ff']],
  bow: c => [[-8, 0, -6, 3, c && !METALS.includes(c) ? c : WOOD], [-6, 3, 0, 5, WOOD], [0, 5, 6, 3, WOOD], [6, 3, 8, 0, c && !METALS.includes(c) ? c : WOOD], [-8, 0, 8, 0, '#e8e0d0', 1]],
  torch: () => [[-7, 0, 10, 0, '#4a2a22'], [11, 0, 13, 0, '#ff9a3a', 3], [13, 0, 15, 0, '#ffe08a', 1]],
};
function hold(g, kind, col, hx, hy, ang) {
  const px = new Map(), s = Math.sin(ang), c = Math.cos(ang); for (const [u0, v0, u1, v1, k, w = 1] of HELD[kind](col)) { const n = Math.max(1, Math.ceil(Math.hypot(u1 - u0, v1 - v0) * 2)); for (let i = 0; i <= n; i++) for (let j = 0; j < w; j++) { const u = u0 + (u1 - u0) * i / n - (Math.abs(v1 - v0) > Math.abs(u1 - u0) ? j : 0), v = v0 + (v1 - v0) * i / n + (Math.abs(v1 - v0) > Math.abs(u1 - u0) ? 0 : j); px.set(Math.round(hx + u * s + v * c) + ',' + Math.round(hy - u * c + v * s), k); } }
  g.fillStyle = INK; for (const p of px.keys()) { const [x, y] = p.split(',').map(Number); g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); } for (const [p, k] of px) { const [x, y] = p.split(',').map(Number); g.fillStyle = k; g.fillRect(x, y, 1, 1); }
}

// ---------- people ----------
const ROBEDY = [0, 1, 2, 1, 0, 0, -1, 0, 0, -1];
const SKINS = ['#f2c69c', '#e0a470', '#c98a58', '#a56a40', '#7c4a2c', '#5a3420'], HAIRS = ['#2c2226', '#4a3022', '#7a4a26', '#a8642c', '#d8a448', '#ecd08a', '#a83c22', '#8c8c94', '#dcdce0', '#3c3a5c'], DYES = ['#a8443a', '#c8743a', '#c8a03c', '#6f8f3e', '#3f7a52', '#3f8088', '#4a6cae', '#6a56a0', '#94507e', '#8a6a48', '#5c6470', '#b8a88c'];
const LK_H = ['short', 'swept', 'long', 'tail', 'bun', 'bob', 'curls', 'braids', 'crest', 'bald', 'fringe'], LK_HAT = ['cap', 'straw', 'scarf', 'hood', 'feather', 'band'], LK_O = ['tunic', 'vest', 'coat', 'dress', 'apron', 'cloak', 'robe'], LK_B = ['stub', 'full', 'long', 'mous'];
const lkHash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }, lkMemo = {};
const DRESS = {};
function lookOf(id, x) {
  const k0 = id + (x ? JSON.stringify(x) : ''); if (lkMemo[k0]) return lkMemo[k0]; let h = lkHash(id); const nx = n => { h = Math.imul(h ^ h >>> 15, 2246822519) >>> 0; h = (h ^ h >>> 13) >>> 0; return h % n; }, Q = {};
  Q.s = SKINS[nx(6)]; Q.k = HAIRS[nx(10)]; Q.h = LK_H[nx(LK_H.length)]; Q.o = LK_O[nx(LK_O.length)]; Q.c = DYES[nx(12)]; Q.d = DYES[nx(12)]; Q.t = ['#4a3a34', '#5c4a34', '#3a3e50', '#6a5a48', '#54422c'][nx(5)]; Q.hat = nx(5) < 2 ? LK_HAT[nx(6)] : ''; Q.b = !['long', 'bun', 'braids', 'bob', 'tail'].includes(Q.h) && Q.o !== 'dress' && nx(5) < 3 ? LK_B[nx(4)] : ''; Q.w = nx(4) === 0 ? 1 : 0; Q.e = ['#3a6ab0', '#4a8a3a', '#6a4426', '#50606a'][nx(4)]; Q.m = 0;
  if (Q.d === Q.c) Q.d = '#d8ccb0'; Object.assign(Q, DRESS[id], x); Q.key = Object.values(Q).join('_'); return lkMemo[k0] = Q;
}
const lkRamp = c => [shade(c, 1.32), c, shade(c, .74), shade(c, .5)], lkRamps = {}, ramp4 = c => lkRamps[c] || (lkRamps[c] = lkRamp(c));


// ---------- buildings ----------
const rc = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const ROOFS = { red: '#b4523c', blue: '#4468b0', green: '#4f8f5c', brown: '#a0663a', slate: '#636b84', plum: '#80589c', teal: '#3f9698', snow: '#c6d6ea', coral: '#cf7a5e' }, OUT = '#17100f', BEAM = '#b0713c', BEAMD = '#7c4a26', TRIM = '#8f5830';
// One piece of the sheet, standing with its feet at x, y. `mh` cuts the top off anything taller, like a chimney that meets the ceiling.
function piece(g, n, x, y, flip, mh, R) { const s = pxSheet(n, R), h = Math.min(s.height, mh || 999), X = Math.round(x - s.width / 2), Y = Math.round(y - h); g.save(); if (flip) { g.translate(X * 2 + s.width, 0); g.scale(-1, 1); } g.drawImage(s, 0, s.height - h, s.width, h, X, Y, s.width, h); g.restore(); }
const at2 = (g, n, x, y, R) => { const s = pxSheet(n, R); g.drawImage(s, Math.round(x), Math.round(y)); };
const tint = (c, k) => toRgb(c).map(v => clamp(Math.round(v * k), 0, 255));
const grain = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); return ((h ^ h >>> 15) >>> 0) % 1000 / 1000; };

// ---------- roofs ----------
// A gable that faces you: two slopes and a ridge beam. Same tiles, same light from the left as the pack's own roofs.
function roofV(w, d, col, sl = .5) {
  const W = w + 10, c = W / 2, H = Math.ceil(c * sl) + d + 5, cv = mk(W, H), g = cv.getContext('2d'), im = g.createImageData(W, H), P = im.data, B = d + 5, set = (x, y, q) => { const i = (y * W + x) * 4; P[i] = q[0]; P[i + 1] = q[1]; P[i + 2] = q[2]; P[i + 3] = 255; }, O = toRgb(OUT);
  for (let x = 0; x < W; x++) { const dx = Math.abs(x + .5 - c), off = Math.floor(dx * sl), k = x < c ? 1 : .74; for (let v = 0; v < B; v++) { let q; const row = v / 7 | 0, u = dx + (row % 2) * 6; if (!v || v === B - 1 || !x || x === W - 1) q = O; else if (dx < 2) q = tint(BEAM, dx < 1 ? 1.2 : .95); else if (dx < 3) q = O; else if (v > B - 5) q = tint(TRIM, k * (v === B - 4 ? 1.25 : 1)); else if (v === B - 5) q = tint(col, .4); else if (v % 7 === 6) q = tint(col, k * .6); else if ((u | 0) % 12 === 0) q = tint(col, k * .66); else q = tint(col, k * (.92 + grain(row * 7 + (x < c ? 0 : 99), u / 12 | 0) * .16 + (v % 7 === 0 ? .14 : 0))); set(x, off + v, q); } }
  g.putImageData(im, 0, 0); return cv;
}
// A roof whose ridge runs along the street: you see its front slope.
function roofH(w, d, col) {
  const W = w + 8, H = d + 7, cv = mk(W, H), g = cv.getContext('2d'); rc(g, 0, 0, W, H, OUT); for (let y = 5; y < H - 5; y++) { const row = (y - 5) / 8 | 0, v = (y - 5) % 8; for (let x = 4; x < W - 4; x++) { const u = x + (row % 2) * 6, k = v === 7 ? .58 : u % 12 === 0 ? .66 : .84 + .2 * y / H + grain(row + 31, u / 12 | 0) * .16 + (v === 0 ? .14 : 0); const q = tint(col, k); g.fillStyle = `rgb(${q})`; g.fillRect(x, y, 1, 1); } }
  rc(g, 1, 1, W - 2, 3, BEAM); rc(g, 1, 1, W - 2, 1, '#d09050'); for (const x of [1, W - 4]) { rc(g, x, 4, 3, H - 6, BEAMD); rc(g, x, 4, 1, H - 6, TRIM); } rc(g, 1, H - 4, W - 2, 3, TRIM); rc(g, 1, H - 4, W - 2, 1, BEAM); return cv;
}
// A steep four-sided cap for a tower
function cap(g, cx, y, hw, h, col, flag) { for (let i = 0; i < h; i++) { const q = Math.max(1, Math.round((i + 1) / h * hw)), Y = y - h + i, row = i / 6 | 0; rc(g, cx - q - 1, Y, q * 2 + 2, 1, OUT); for (let x = -q; x < q; x++) { const k = (x < -q * .1 ? 1.08 : x < q * .4 ? .9 : .66) * (i % 6 === 5 ? .66 : (Math.abs(x) + row % 2 * 5) % 10 === 0 ? .78 : 1), t = tint(col, k); g.fillStyle = `rgb(${t})`; g.fillRect(cx + x, Y, 1, 1); } } rc(g, cx - hw - 3, y, hw * 2 + 6, 4, OUT); rc(g, cx - hw - 2, y + 1, hw * 2 + 4, 2, TRIM); if (flag) { rc(g, cx - 1, y - h - 13, 2, 14, OUT); rc(g, cx + 1, y - h - 13, 10, 6, OUT); rc(g, cx + 1, y - h - 12, 9, 4, flag); } }

// ---------- walls ----------
const BRICK = { s: 'iw_ls', k: 'iw_st' }, PALE = [['all', '#c4c2c6']];
function bricks(g, x, y, w, h, k = 's') { const s = pxSheet(BRICK[k]), y0 = k === 's' ? 14 : 13, sh = 46; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); for (let j = 0, r = 0; j < h; j += sh, r++) for (let i = -(r % 2) * 21; i < w; i += 60) g.drawImage(s, 2, y0, 60, sh, x + i, y + j, 60, sh); g.restore(); }
// The top of a stone wall
function battle(g, x, y, w, k = 's') { const c = k === 's' ? ['#8f8a86', '#cfc8bf', '#a89f95'] : ['#4a4a44', '#8a8a80', '#66665e'], n = Math.max(2, Math.round((w + 4) / 13)), st = (w - 9) / (n - 1); rc(g, x - 2, y, w + 4, 6, OUT); rc(g, x - 1, y + 1, w + 2, 4, c[2]); rc(g, x - 1, y + 1, w + 2, 1, c[1]); for (let i = 0; i < n; i++) { const u = Math.round(x + i * st); rc(g, u - 1, y - 8, 11, 9, OUT); rc(g, u, y - 7, 9, 8, c[2]); rc(g, u, y - 7, 9, 3, c[1]); rc(g, u + 7, y - 4, 2, 5, c[0]); } rc(g, x, y + 6, w, 3, 'rgba(24,16,20,.35)'); }
function tower(g, cx, foot, w, h, col, o = {}) { const x = Math.round(cx - w / 2), y = foot - h; rc(g, x - 1, y, w + 2, h, OUT); bricks(g, x, y, w, h - 1, o.k); rc(g, x, y, Math.max(2, w * .12 | 0), h - 1, 'rgba(255,250,235,.22)'); rc(g, x + w - (w * .3 | 0), y, w * .3 | 0, h - 1, 'rgba(30,18,40,.24)'); rc(g, x + w - (w * .13 | 0), y, w * .13 | 0, h - 1, 'rgba(30,18,40,.22)'); battle(g, x, y, w, o.k); if (col) cap(g, cx, y - 6, w / 2 - 2, o.cap || w, col, o.flag); (o.win || []).forEach(q => slit(g, cx, y + q)); rc(g, x - 1, foot - 5, w + 2, 5, OUT); rc(g, x, foot - 4, w, 3, o.k === 'k' ? '#66665e' : '#a89f95'); }
const slit = (g, x, y) => { rc(g, x - 3, y, 6, 14, OUT); rc(g, x - 2, y - 1, 4, 1, OUT); rc(g, x - 2, y + 1, 4, 12, '#3a3040'); rc(g, x - 4, y + 14, 8, 2, '#d8d0c6'); };
// The front of a house, w across and h high with its foot at y
function front(g, x, y, w, h, wall) {
  if (BRICK[wall]) { rc(g, x, y - h, w, h, OUT); bricks(g, x + 1, y - h, w - 2, h - 1, wall); for (let j = 0; j * 12 < h - 6; j++) for (const s of [0, 1]) { const q = j % 2 ? 6 : 9, X = s ? x + w - 1 - q : x + 1, Y = y - 12 - j * 12; if (Y < y - h) break; rc(g, X, Y, q, 11, wall === 's' ? '#d6cfc4' : '#7a7a70'); rc(g, X, Y + 9, q, 2, wall === 's' ? '#a89f95' : '#55554e'); rc(g, s ? X - 1 : X + q, Y, 1, 11, wall === 's' ? '#a89f95' : '#44443e'); } rc(g, x, y - 1, w, 1, OUT); return; }
  const s = pxSheet('wf' + wall), top = 56 - h, cut = (sx, sw, dx) => { if (!top) g.drawImage(s, sx, 0, sw, 56, dx, y - 56, sw, 56); else { g.drawImage(s, sx, 0, sw, 13, dx, y - h, sw, 13); g.drawImage(s, sx, 13 + top, sw, 43 - top, dx, y - h + 13, sw, 43 - top); } };
  for (let i = 8; i < w - 8; i += 48) cut(8, Math.min(48, w - 8 - i), x + i); cut(0, 8, x); cut(56, 8, x + w - 8);
}
const LITW = [[150, 235, '#ffc85a']];
function windowAt(g, n, x, foot, lit, box) { piece(g, n, x, foot, 0, 0, lit ? LITW : undefined); if (box) piece(g, 'plbox', x, foot + 7); }
// Signs over the street: a board on two chains, with a picture anybody can read. Each is drawn on 16 by 16.
const SIGNS = {
  coin: (r, d) => { d(8, 8, 6, '#8a5a10'); d(8, 8, 5, '#f0c040'); d(7, 7, 3, '#ffe890'); r(7, 5, 2, 7, '#b88018'); }, shoe: r => { for (const [x, y, w, h] of [[3, 3, 3, 8], [10, 3, 3, 8], [4, 10, 3, 3], [9, 10, 3, 3], [6, 12, 4, 2]]) r(x, y, w, h, '#4a5468'); for (const [x, y] of [[4, 4], [4, 7], [11, 4], [11, 7], [6, 11], [9, 11]]) r(x, y, 1, 1, '#e8ecf4'); },
  anvil: r => { r(2, 5, 12, 3, '#4a5468'); r(1, 5, 3, 2, '#4a5468'); r(3, 5, 11, 1, '#aab4c8'); r(6, 8, 5, 3, '#3a4254'); r(4, 11, 9, 2, '#4a5468'); r(8, 0, 6, 3, '#7a8498'); r(10, 2, 2, 3, '#8a5a30'); }, gavel: r => { r(3, 3, 8, 5, '#7a4824'); r(3, 3, 8, 1, '#b0743c'); r(2, 2, 2, 7, '#5a3218'); r(10, 2, 2, 7, '#5a3218'); r(6, 8, 2, 5, '#9a6234'); r(3, 13, 10, 2, '#5a3218'); },
  saw: r => { r(2, 5, 10, 5, '#c0c8d8'); r(2, 5, 10, 1, '#f0f4ff'); for (let i = 0; i < 5; i++) r(2 + i * 2, 10, 1, 2, '#c0c8d8'); r(11, 4, 4, 7, '#8a5a30'); r(12, 6, 2, 3, '#e0c79a'); }, shield: r => { for (const [y, x, w] of [[2, 3, 10], [3, 3, 10], [4, 3, 10], [5, 3, 10], [6, 3, 10], [7, 3, 10], [8, 4, 8], [9, 4, 8], [10, 5, 6], [11, 6, 4], [12, 7, 2]]) { r(x, y, w, 1, '#3a5aa8'); r(x + (w >> 1), y, w >> 1, 1, '#c84a3a'); } r(7, 2, 2, 10, '#f0d070'); r(3, 5, 10, 2, '#f0d070'); },
  flask: r => { r(6, 1, 4, 5, '#c8dce8'); r(6, 0, 4, 2, '#8a5a30'); for (const [y, x, w] of [[6, 5, 6], [7, 4, 8], [8, 3, 10], [9, 3, 10], [10, 3, 10], [11, 3, 10], [12, 4, 8]]) r(x, y, w, 1, y > 7 ? '#8a4ad0' : '#c8dce8'); r(5, 9, 2, 2, '#d0a0ff'); }, mug: r => { r(3, 4, 8, 10, '#a8703a'); r(3, 4, 8, 1, '#d09a58'); r(5, 5, 1, 9, '#7a4a20'); r(8, 5, 1, 9, '#7a4a20'); r(11, 6, 3, 1, '#a8703a'); r(13, 6, 1, 6, '#a8703a'); r(11, 11, 3, 1, '#a8703a'); r(2, 1, 10, 4, '#fff8e8'); r(3, 5, 2, 2, '#fff8e8'); },
  bag: r => { for (const [y, x, w] of [[5, 5, 6], [6, 4, 8], [7, 3, 10], [8, 3, 10], [9, 3, 10], [10, 3, 10], [11, 3, 10], [12, 4, 8]]) r(x, y, w, 1, '#a5713f'); r(5, 2, 1, 4, '#6a4426'); r(10, 2, 1, 4, '#6a4426'); r(5, 2, 6, 1, '#6a4426'); r(3, 7, 10, 2, '#c8905a'); r(7, 8, 2, 3, '#f0d070'); }, bed: r => { r(1, 5, 2, 8, '#6a4426'); r(3, 8, 11, 3, '#4a78c0'); r(3, 7, 4, 2, '#fff8e8'); r(13, 7, 2, 6, '#6a4426'); r(1, 11, 14, 1, '#6a4426'); },
};
function signAt(g, x, y, k) {
  x = Math.round(x); rc(g, x - 9, y - 16, 1, 5, OUT); rc(g, x + 8, y - 16, 1, 5, OUT); rc(g, x - 12, y - 17, 24, 2, OUT); rc(g, x - 11, y - 12, 22, 22, OUT); rc(g, x - 10, y - 11, 20, 20, BEAMD); rc(g, x - 9, y - 10, 18, 18, '#ecd9b0'); rc(g, x - 9, y + 7, 18, 1, '#c8ae7c');
  const S = SIGNS[k]; if (S) S((a, b, w, h, c) => rc(g, x - 8 + a, y - 9 + b, w, h, c), (a, b, q, c) => { g.fillStyle = c; g.beginPath(); g.arc(x - 8 + a, y - 9 + b, q, 0, 7); g.fill(); });
}

// ---------- the outside of a building ----------
const outC = {}, HMX = 14;   // room at each side of the picture
function outside(h, lit) {
  const key = h.id + (lit ? 'n' : ''); if (outC[key]) return outC[key]; const N = Math.round(h.w / U), D = Math.round(h.d / U), H = h.h, col = ROOFS[h.col], rise = Math.floor((N / 2 + 5) * .5), top = h.roof === 'keep' ? 118 : h.spire ? 96 : 44, W = N + HMX * 2, T = D + H + top, c = mk(W, T + 6), g = c.getContext('2d'), B = T, L = HMX, cx = HMX + N / 2, dx = cx + Math.round(h.dr / U); g.imageSmoothingEnabled = false;
  g.fillStyle = 'rgba(8,4,14,.28)'; g.fillRect(L + 2, B - 2, N + 5, 5); rc(g, L + N, B - H + 6, 5, H - 6, 'rgba(8,4,14,.22)');
  if (h.roof === 'keep') (typeof KEEPOUT !== 'undefined' && KEEPOUT[h.id] || keepOut)(g, L, B, N, D, H, cx, lit, col); else {
    front(g, L, B, N, H, h.wall);
    if (h.roof === 'v') { const R = roofV(N, D, col), y = B - H - rise + 4; g.save(); g.beginPath(); g.moveTo(L, B - H + 2); g.lineTo(cx, B - H - N * .25 - 1); g.lineTo(L + N, B - H + 2); g.closePath(); g.clip(); if (BRICK[h.wall]) bricks(g, L, B - H - 40, N, 44, h.wall); else for (let i = 0; i < N; i += 44) g.drawImage(pxSheet('wf2'), 10, 8, 44, 44, L + i, B - H - 40, 44, 44); g.restore(); rc(g, L, B - H + 1, N, 3, OUT); rc(g, L, B - H + 1, N, 1, BEAMD); if (!h.spire) windowAt(g, 'wnG', cx, B - H - 1, 0); rc(g, L + 1, B - H + 4, N - 2, 3, 'rgba(24,14,20,.3)'); g.drawImage(R, L - 5, y - D - 5 + 3); g.fillStyle = 'rgba(24,14,20,.35)'; }
    else { rc(g, L + 1, B - H + 5, N - 2, 5, 'rgba(24,14,20,.38)'); g.drawImage(roofH(N, D, col), L - 4, B - H - D); }
    // windows wherever the door and the sign aren't
    const st = BRICK[h.wall], wn = h.i === 'stable' || h.i === 'mill' ? 'wnG' : st ? 'wnB' : H < 56 ? 'wnH' : ['wnC', 'wnE', 'wnA'][h.id.length % 3], ww = pxSheet(wn).width, busy = [[dx, h.wide ? 26 : 19]]; const sgx = dx + (h.wide ? 38 : h.porch ? 42 : 32) * (dx > cx + 2 ? -1 : 1); if (h.sign) busy.push([sgx, 13]); if (h.spire) busy.push([cx, 22]);
    for (let x = L + 9 + ww / 2; x < L + N - 7 - ww / 2; x += 6) if (busy.every(b => Math.abs(b[0] - x) > b[1] + ww / 2)) { windowAt(g, wn, Math.round(x), B - (H < 56 ? 11 : 14), lit && wn !== 'wnG', !h.shop && !st && wn !== 'wnG'); busy.push([x, ww / 2 + (h.w > 180 ? 13 : 7)]); }
    if (h.porch) { const R = roofV(48, 15, col); g.save(); g.beginPath(); g.moveTo(dx - 24, B - H + 6); g.lineTo(dx, B - H - 7); g.lineTo(dx + 24, B - H + 6); g.closePath(); g.clip(); st ? bricks(g, dx - 25, B - H - 12, 50, 20, h.wall) : g.drawImage(pxSheet('wf2'), 10, 8, 44, 24, dx - 22, B - H - 14, 44, 24); g.restore(); g.drawImage(R, dx - 29, B - H - 25); }
    if (h.spire) { tower(g, cx, B, 40, H + D + 14, col, { cap: 40, win: [22, 52], flag: '#e8b23a' }); }
    if (h.wide) { rc(g, dx - 20, B - 42, 40, 42, OUT); rc(g, dx - 17, B - 38, 34, 38, '#0c0708'); for (const s of [-1, 1]) rc(g, dx + (s < 0 ? -20 : 17), B - 42, 3, 42, TRIM); rc(g, dx - 21, B - 44, 42, 5, OUT); rc(g, dx - 20, B - 43, 40, 3, BEAM); }
    else { piece(g, st ? 'dfS' : 'dfB', dx, B); }
    if (h.sign) signAt(g, sgx, B - 23, h.sign);
    for (const q of h.chim || (h.id.charCodeAt(1) % 2 && h.roof === 'h' && !h.shop ? [-24] : [])) piece(g, 'chim', cx + q / U, B - H - D + 26);
  }
  // twice the size, so it stays sharp when the view is stretched a little
  const z = c; z.w = c.width * U; z.h = c.height * U; z.bx = L * U; z.by = B * U; return outC[key] = z;
}
// Lanternhold
function keepOut(g, L, B, N, D, H, cx, lit, col) {
  const blue = col, Y = B - H; g.drawImage(roofH(N - 28, D - 4, blue), L + 10, Y - D + 2); tower(g, cx - 38, Y - 6, 28, 62, blue, { cap: 38, win: [14], flag: '#e8b23a' }); tower(g, cx + 38, Y - 6, 28, 62, blue, { cap: 38, win: [14], flag: '#e8b23a' });
  rc(g, L, Y, N, H, OUT); bricks(g, L + 1, Y, N - 2, H - 1); battle(g, L + 4, Y, N - 8); for (const s of [-1, 1]) { for (const q of [40, 66]) windowAt(g, 'wnB', cx + s * q, B - 16, lit); piece(g, 'bnB', cx + s * 53, B - 28); }
  tower(g, cx, B, 58, H + 26, 0, {}); for (const s of [-1, 1]) piece(g, 'bnB', cx + s * 20, B - 50); { const X = cx - 9, q = B - H - 6; rc(g, X, q, 18, 20, OUT); rc(g, X + 1, q + 1, 16, 18, lit ? '#ffd76a' : '#7fb8d8'); rc(g, X + 8, q, 2, 20, OUT); rc(g, X, q + 9, 18, 2, OUT); }
  piece(g, 'dfS', cx, B); for (const s of [-1, 1]) tower(g, cx + s * (N / 2 - 16), B, 38, H + 34, blue, { cap: 46, win: [16, 46], flag: '#c8342a' });
}


// ---------- rooms ----------
const FLAT = { rugD: 1, rugG: 1, rugT: 1, rugR: 1, btlG: 1, btlP: 1, mug: 1, bagO: 1, till: 1, book: 1, trap: 1 };
const ROOMSET = {
  bank: { w: 340, d: 178, wall: 'ls', fl: 'st', f: [['rugD', 0, 146], ['bnB', -150, -26], ['bnB', 150, -26], ['crest', 0, -36], ['bnB', -26, -30], ['bnB', 26, -30], ['lock', -118, 16, 70], ['lock', -46, 16, 70], ['fchest', 40, 14, 24], ['fchestO', 68, 14, 24], ['fchest', 96, 14, 24], ['chst', 136, 16, 36], ['tlong', -84, 82, 96, 12], ['tlong', 84, 82, 96, 12], ['till', 58, 56], ['book', -70, 56], ['bnch', -118, 140, 70, 8], ['bnch', 118, 140, 70, 8], ['potA', -156, 24], ['potA', -158, 166], ['potA', 158, 166]] },
  stable: { w: 350, d: 190, wall: 'wd', fl: 'wd', f: [['horseA', -132, 52, 50, 14], ['horseB', -58, 52, 50, 14], ['post2', -170, 72, 10], ['post2', -96, 72, 10], ['post2', -20, 72, 10], ['pcfen', -132, 72, 60], ['pcfen', -58, 72, 60], ['fcrate2', 16, 16, 24], ['fbar', 44, 14, 22], ['crCar', 134, 18, 22, 14], ['crCab', 158, 18, 22, 14], ['bagO', 148, 50], ['buck', -4, 82], ['sackA', 146, 150, 44], ['broom', 100, 18], ['sackA', -128, 150, 44], ['brl', -156, 172, 20]] },
  forge: { w: 350, d: 184, wall: 'stt', fl: 'st', f: [['wsword', -124, -40], ['wgun', -124, -20], ['wsword', 130, -34], ['forg', -36, 20, 76, 12], ['bell', 34, 24, 46, 10], ['fbar', -152, 14, 22], ['crIr', -126, 14, 22], ['crIr', -102, 14, 22], ['coalp', 102, 26, 50, 10], ['anvT', 146, 120, 38], ['fcrate', -154, 120, 22], ['brl', -154, 156, 20]] },
  shop: { w: 350, d: 184, wall: 'wd', fl: 'wd', f: [['planks', -118, -22], ['planks', 20, -30], ['werkbank', -106, 76, 90, 14], ['fcnt', 4, 78, 70, 10], ['fcrate2', 156, 16, 22], ['fcrate', 130, 16, 22], ['brl', 104, 14, 20], ['tplain', 70, 12, 48], ['fbar', -160, 160, 22], ['bagO', 60, 170]] },
  inn: { w: 470, d: 244, wall: 'pl', fl: 'pq', f: [['rugD', 118, 98], ['rugT', -60, 222], ['chalk', -26, -20], ['wolfh', 34, -30], ['bearh', 190, -30], ['hutch', -192, 14, 70], ['hutch', -118, 14, 70], ['fbar', -68, 16, 22], ['theke', -166, 82, 90, 12], ['tlong', -66, 86, 94, 12], ['stoo', -160, 104], ['stoo', -100, 104], ['hearth2', 118, 12, 94, 8], ['couch', 40, 62, 60, 8], ['bed1', 208, 92, 42, 40], ['smcab', 178, 14, 22], ['bed1', 208, 200, 42, 40], ['tround', 100, 172, 36, 12], ['stoo', 72, 172], ['stooR', 128, 174], ['tround', -60, 186, 36, 12], ['stooR', -88, 188], ['stoo', -32, 186], ['potB', -220, 232], ['potB', 34, 22]] },
  alch: { w: 290, d: 166, wall: 'st', fl: 'st', f: [['alcB', -72, 68, 112, 14], ['kregal', 48, 14, 62], ['cab', 106, 14, 44], ['rugG', -20, 146], ['potF', -130, 156], ['potF', 130, 156]] },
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
const inC = {}, WH = 62, LIP = { ls: ['#cfc4b2', '#9c8f7e'], lst: ['#a8643a', '#7c4a26'], st: ['#8a8a80', '#5c5c55'], stt: ['#8a8a80', '#5c5c55'], hk: ['#8a8a80', '#5c5c55'], wd: ['#a86236', '#7c4a26'], pl: ['#a86236', '#7c4a26'], log: ['#caa06a', '#8f6a40'] };
const CUSTOM = {
  rugR: (g, x, y) => { const h = y > 150 ? 146 : y > 100 ? 74 : 56; rc(g, x - 14, y - h, 28, h, OUT); rc(g, x - 13, y - h, 26, h - 1, '#d8a83a'); rc(g, x - 11, y - h, 22, h - 1, '#a8322e'); rc(g, x - 8, y - h, 16, h - 1, '#b83c34'); for (let i = 6; i < h - 4; i += 12) rc(g, x - 2, y - h + i, 4, 4, '#d8a83a'); },
  throne: (g, x, y) => { rc(g, x - 14, y - 46, 28, 46, OUT); rc(g, x - 13, y - 45, 26, 44, '#c8963a'); rc(g, x - 13, y - 45, 26, 2, '#f0c860'); rc(g, x - 9, y - 41, 18, 24, OUT); rc(g, x - 8, y - 40, 16, 22, '#8a2a30'); rc(g, x - 8, y - 40, 16, 3, '#b03c40'); rc(g, x - 9, y - 17, 18, 8, '#a8343a'); rc(g, x - 13, y - 20, 5, 14, '#e0ac48'); rc(g, x + 8, y - 20, 5, 14, '#a87a2c'); for (const q of [-12, 0, 12]) { rc(g, x + q - 3, y - 51, 6, 6, OUT); rc(g, x + q - 2, y - 50, 4, 4, '#ffe08a'); } },
  altar: (g, x, y) => { rc(g, x - 20, y - 20, 40, 20, OUT); rc(g, x - 19, y - 19, 38, 18, '#d8d0c6'); rc(g, x - 19, y - 12, 38, 11, '#a89f95'); rc(g, x - 8, y - 19, 16, 18, '#3f62a8'); rc(g, x - 2, y - 12, 4, 6, '#ffe08a'); for (const q of [-15, 13]) { rc(g, x + q - 1, y - 28, 4, 9, OUT); rc(g, x + q, y - 27, 2, 8, '#f4ecd8'); rc(g, x + q, y - 30, 2, 3, '#ffc04a'); } rc(g, x - 5, y - 34, 10, 15, OUT); rc(g, x - 4, y - 33, 8, 13, '#ffcf5a'); rc(g, x - 2, y - 30, 4, 7, '#fff0b8'); },
};
if (PACK.altar) delete CUSTOM.altar;
const FIRES = { hearth: [0, 20, '#ff9a3a'], hearth2: [-18, 18, '#ff9a3a'], oven: [0, 30, '#ff8a2a'], forg: [0, 18, '#ff7a2a'], altar: [0, 34, '#ffd76a'] };

// ---------- town things ----------
const cityArt = (w, h, draw) => ({ w, h, draw }), built = n => ({ n });
const footing = (g, x, y, w, h = 4) => { g.fillStyle = 'rgba(8,4,14,.26)'; g.beginPath(); g.ellipse(x, y, w, h, 0, 0, 7); g.fill(); };
Object.assign(PROPS, {
  wallN: cityArt(72, 56, g => { rc(g, 0, 10, 72, 46, OUT); bricks(g, 0, 10, 72, 45); battle(g, 1, 10, 70); slit(g, 36, 26); rc(g, 0, 51, 72, 4, '#a89f95'); }), wallS: cityArt(72, 24, g => { rc(g, 0, 10, 72, 14, OUT); bricks(g, 0, 10, 72, 14); battle(g, 1, 10, 70); }),
  tower: cityArt(54, 142, g => tower(g, 27, 141, 40, 78, ROOFS.blue, { cap: 40, win: [18, 46], flag: '#e8b23a' })),
  gateN: cityArt(132, 142, g => { rc(g, 36, 62, 60, 80, OUT); bricks(g, 37, 62, 58, 79); battle(g, 38, 62, 56); g.fillStyle = OUT; g.beginPath(); g.roundRect(45, 88, 42, 54, [20, 20, 0, 0]); g.fill(); const q = g.createLinearGradient(0, 100, 0, 142); q.addColorStop(0, 'rgba(154,154,168,0)'); q.addColorStop(1, 'rgba(154,154,168,.75)'); g.fillStyle = q; g.fillRect(47, 100, 38, 42); for (let i = 0; i < 6; i++) { rc(g, 49 + i * 7, 88, 2, 13, '#5c5a66'); rc(g, 49 + i * 7, 101, 2, 2, '#8a8896'); } piece(g, 'bnB', 66, 85); tower(g, 22, 141, 36, 84, ROOFS.blue, { cap: 38, win: [18, 48], flag: '#c8342a' }); tower(g, 110, 141, 36, 84, ROOFS.blue, { cap: 38, win: [18, 48], flag: '#c8342a' }); }),
  // Benches and boxes
  anvil: built('pcanvS'), bench: built('wbch'), cook: built('cpot', 0, { sh: .4 }), alch: built('alcB', 0, { sh: 0 }),
  rack: cityArt(40, 36, g => { footing(g, 20, 34, 17); for (const x of [4, 33]) { rc(g, x, 2, 4, 32, OUT); rc(g, x + 1, 3, 2, 30, BEAM); } rc(g, 2, 3, 37, 4, OUT); rc(g, 3, 4, 35, 2, '#c98a4c'); rc(g, 2, 27, 37, 4, OUT); rc(g, 3, 28, 35, 2, BEAM); g.fillStyle = OUT; g.beginPath(); g.moveTo(10, 7); g.lineTo(30, 7); g.lineTo(29, 13); g.lineTo(32, 17); g.lineTo(28, 20); g.lineTo(28, 26); g.lineTo(12, 26); g.lineTo(12, 20); g.lineTo(8, 17); g.lineTo(11, 13); g.fill(); rc(g, 12, 8, 16, 17, '#b98a5a'); rc(g, 10, 15, 20, 3, '#b98a5a'); rc(g, 12, 8, 4, 17, '#d0a474'); rc(g, 24, 8, 4, 17, '#96683e'); for (const x of [12, 18, 24]) rc(g, x, 5, 2, 4, '#f0e4c8'); }),
  board: cityArt(44, 42, g => { footing(g, 22, 40, 18); for (const x of [4, 36]) { rc(g, x, 8, 5, 33, OUT); rc(g, x + 1, 9, 3, 31, BEAMD); } rc(g, 0, 0, 44, 7, OUT); rc(g, 1, 1, 42, 5, TRIM); rc(g, 1, 1, 42, 2, BEAM); rc(g, 3, 8, 38, 23, OUT); rc(g, 4, 9, 36, 21, '#8a5a34'); rc(g, 4, 9, 36, 1, '#5a3820'); for (const [x, y, w, h, c] of [[6, 11, 8, 10, '#efe4c8'], [16, 12, 7, 8, '#e0cfa4'], [25, 10, 6, 9, '#f4ecd8'], [33, 13, 6, 9, '#e8d8b0'], [15, 22, 9, 6, '#f4ecd8'], [27, 21, 5, 7, '#e0cfa4']]) { rc(g, x, y, w, h, c); rc(g, x + 1, y + 2, w - 3, 1, '#8a7a68'); rc(g, x + 1, y + 4, w - 2, 1, '#a89a84'); rc(g, x + (w >> 1), y, 1, 1, '#c8342a'); } }),
  post: cityArt(20, 34, g => { footing(g, 10, 32, 8, 3); rc(g, 8, 16, 5, 17, OUT); rc(g, 9, 17, 3, 15, BEAMD); rc(g, 1, 4, 18, 14, OUT); rc(g, 2, 5, 16, 12, '#3f62a8'); rc(g, 2, 5, 16, 3, '#6a8ed0'); rc(g, 5, 11, 10, 2, '#16203a'); rc(g, 16, 0, 2, 7, OUT); rc(g, 17, 0, 3, 4, '#c8342a'); }),
  // A fence round some sand, a gate, and a banner for each corner
  arena: cityArt(118, 68, g => {
    const P = []; g.fillStyle = OUT; g.beginPath(); g.ellipse(59, 44, 56, 22, 0, 0, 7); g.fill(); g.fillStyle = '#d2b075'; g.beginPath(); g.ellipse(59, 44, 55, 21, 0, 0, 7); g.fill(); g.fillStyle = '#c29e64'; g.beginPath(); g.ellipse(59, 45, 44, 15, 0, 0, 7); g.fill(); for (let i = 0; i < 40; i++) rc(g, 59 + Math.cos(i * 2.4) * (i % 9) * 5 | 0, 44 + Math.sin(i * 2.4) * (i % 9) * 2 | 0, 2, 1, i % 2 ? '#e4c88e' : '#a8854e');
    for (let i = 0; i < 26; i++) { const t = -Math.PI / 2 + i / 26 * Math.PI * 2; if (Math.sin(t) > .97) continue; P.push([59 + Math.cos(t) * 53, 44 + Math.sin(t) * 20, i]); }
    for (let i = 0; i < P.length; i++) { const [x, y, a] = P[i], q = P[(i + 1) % P.length]; if (Math.abs((q[2] - a + 26) % 26) === 1) for (const h of [13, 7]) for (let k = 0; k < 12; k++) { const X = x + (q[0] - x) * k / 12, Y = y + (q[1] - y) * k / 12 - h; rc(g, X | 0, Y | 0, 3, 3, OUT); } } for (let i = 0; i < P.length; i++) { const [x, y, a] = P[i], q = P[(i + 1) % P.length]; if (Math.abs((q[2] - a + 26) % 26) === 1) for (const h of [13, 7]) for (let k = 0; k < 16; k++) rc(g, x + (q[0] - x) * k / 16 | 0, (y + (q[1] - y) * k / 16 - h | 0) + 1, 2, 1, BEAM); }
    P.sort((a, b) => a[1] - b[1]).forEach(([x, y]) => { x |= 0; y |= 0; rc(g, x - 2, y - 17, 5, 19, OUT); rc(g, x - 1, y - 16, 3, 17, BEAMD); rc(g, x - 1, y - 16, 1, 17, BEAM); rc(g, x - 1, y - 16, 3, 2, '#e0b070'); }); for (const [x, n] of [[46, 'bnR'], [72, 'bnB']]) { rc(g, x - 1, 26, 3, 40, OUT); rc(g, x, 27, 1, 38, BEAM); piece(g, n, x, 49); }
  }),
  stall: cityArt(70, 56, g => { footing(g, 35, 53, 32); for (const x of [4, 63]) { rc(g, x, 10, 4, 43, OUT); rc(g, x + 1, 11, 2, 41, BEAMD); } piece(g, 'bar2', 35, 54, 0, 34); for (const [n, x] of [['crCar', 12], ['crBee', 28], ['crCab', 44], ['crCau', 60]]) piece(g, n, x, 41, 0, 24); rc(g, 0, 0, 70, 17, OUT); for (let i = 0; i < 7; i++) { const c = i % 2 ? '#efe4c8' : '#c0483a'; rc(g, 1 + i * 10 - (i ? 0 : 0), 1, i === 6 ? 8 : 10, 12, c); rc(g, 2 + i * 10, 13, i === 6 ? 6 : 8, 3, shade(c, .82)); rc(g, 1 + i * 10, 1, i === 6 ? 8 : 10, 2, shade(c, 1.12)); } }),
  ...Object.fromEntries([['stall2', '#4a78b8', g => { for (const [n, x] of [['jars', 27], ['potB', 50], ['potB', 60]]) piece(g, n, x, 41, 0, 24); }], ['stall3', '#4a9a5a', g => { for (const [n, x] of [['bagO', 14], ['basket', 34], ['bagO', 56]]) piece(g, n, x, 41, 0, 24); }]].map(([k, col, put]) => [k, cityArt(70, 56, g => { footing(g, 35, 53, 32); for (const x of [4, 63]) { rc(g, x, 10, 4, 43, OUT); rc(g, x + 1, 11, 2, 41, BEAMD); } piece(g, 'bar2', 35, 54, 0, 34); put(g); rc(g, 0, 0, 70, 17, OUT); for (let i = 0; i < 7; i++) { const c = i % 2 ? '#efe4c8' : col; rc(g, 1 + i * 10, 1, i === 6 ? 8 : 10, 12, c); rc(g, 2 + i * 10, 13, i === 6 ? 6 : 8, 3, shade(c, .82)); rc(g, 1 + i * 10, 1, i === 6 ? 8 : 10, 2, shade(c, 1.12)); } })])),
  barrel: built('fbar', 0, { sh: .5 }), crate: built('fcrate2', 0, { sh: .5 }), crateL: cityArt(36, 40, g => { footing(g, 18, 38, 16); piece(g, 'fcrate', 9, 39); piece(g, 'fcrate2', 26, 39); piece(g, 'fcrate2', 17, 24); }), sack: built('sackA'), basket: built('basket', 0, { sh: .5 }), trough: cityArt(36, 18, g => { footing(g, 18, 16, 16); rc(g, 1, 4, 34, 12, OUT); rc(g, 2, 5, 32, 10, TRIM); rc(g, 2, 5, 32, 2, BEAM); rc(g, 4, 7, 28, 4, '#2f6a94'); rc(g, 6, 8, 10, 1, '#8ad0f0'); }),
  fence: built('pcfen', 0, { sh: 0 }), banner: cityArt(16, 52, g => { footing(g, 8, 50, 5, 2); rc(g, 6, 2, 4, 49, OUT); rc(g, 7, 3, 2, 47, BEAMD); piece(g, 'bnR', 8, 26); }), table: built('pcbench'), cbench: built('bnch'),
  fountain: cityArt(104, 92, g => {
    footing(g, 52, 78, 50, 13); const E = (x, y, a, b, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); };
    E(52, 74, 50, 17, OUT); rc(g, 2, 66, 100, 8, OUT); E(52, 73, 49, 16, '#8f8a86'); rc(g, 3, 65, 98, 8, '#a89f95'); for (let i = 0; i < 12; i++) rc(g, 7 + i * 8, 67 + Math.round(Math.sin(i / 11 * 3.14) * 13), 1, 6, '#6e6a68'); E(52, 65, 50, 16, OUT); E(52, 65, 49, 15, '#d6cfc4'); E(52, 65, 43, 12, OUT); E(52, 66, 42, 11, '#2f7ab0'); E(48, 64, 32, 7, '#4a9ad0'); E(44, 63, 18, 3.6, '#8ad0f0');
    rc(g, 45, 38, 14, 29, OUT); rc(g, 46, 38, 12, 28, '#a89f95'); rc(g, 46, 38, 4, 28, '#d6cfc4'); rc(g, 43, 62, 18, 5, OUT); rc(g, 44, 62, 16, 4, '#cfc8bf');
    E(52, 40, 26, 8, OUT); E(52, 39, 25, 7, '#a89f95'); E(52, 37, 25, 7, '#d6cfc4'); E(52, 37, 21, 5, '#2f7ab0'); E(49, 36, 14, 3, '#6ab8e4');
    rc(g, 48, 18, 8, 19, OUT); rc(g, 49, 18, 6, 18, '#bdb4a8'); rc(g, 49, 18, 2, 18, '#e8e2d8'); E(52, 19, 13, 4.5, OUT); E(52, 18, 12, 4, '#d6cfc4'); E(52, 18, 9, 2.6, '#4a9ad0');
    rc(g, 50, 7, 4, 11, OUT); rc(g, 51, 8, 2, 10, '#e8b23a'); E(52, 7, 5, 6, OUT); E(52, 7, 4, 5, '#ffd76a'); E(51, 5.5, 1.8, 2, '#fff6d0');
    for (const s of [-1, 1]) for (const [x0, y0, y1, d] of [[24, 38, 62, 7], [15, 39, 63, 5], [12, 19, 35, 5]]) for (let i = 0; i < 12; i++) { const t = i / 11; rc(g, Math.round(52 + s * (x0 + d * t)), Math.round(y0 + (y1 - y0) * t * t), 2, 3, i % 3 ? '#a8dcf4' : '#ffffff'); }
  }),
  well: cityArt(36, 46, g => { footing(g, 18, 43, 15); rc(g, 3, 27, 30, 17, OUT); bricks(g, 4, 28, 28, 15); rc(g, 3, 26, 30, 5, OUT); rc(g, 4, 27, 28, 3, '#cfc8bf'); rc(g, 8, 28, 20, 3, '#1c3a54'); for (const x of [4, 28]) { rc(g, x, 8, 4, 20, OUT); rc(g, x + 1, 9, 2, 18, BEAMD); } g.drawImage(roofV(28, 6, ROOFS.brown), -1, 0); rc(g, 17, 14, 2, 9, OUT); piece(g, 'buck', 18, 28); }),
  planter: cityArt(30, 18, (g, w, h) => { [['f1', 3], ['f2', 9], ['f4', 15], ['f1', 21]].forEach(([n, x], i) => { const s = pxSheet(n); rc(g, x + 2, 6, 2, 6, '#3f7a34'); g.drawImage(s, 0, 0, s.fw, s.height, x, i % 2 ? 1 : 3, s.fw, s.height); }); rc(g, 0, 10, 30, 8, '#3a2418'); rc(g, 1, 11, 28, 6, '#a8703e'); rc(g, 1, 11, 28, 1, '#cc9258'); rc(g, 10, 11, 1, 6, '#7a4c28'); rc(g, 20, 11, 1, 6, '#7a4c28'); }),
  woodpile: cityArt(34, 24, (g, w, h) => { for (const [x, y] of [[0, 15], [8, 15], [16, 15], [24, 15], [4, 8], [12, 8], [20, 8], [8, 1], [16, 1]]) { g.fillStyle = '#3a2418'; g.beginPath(); g.arc(x + 4.5, y + 4.5, 4.8, 0, 7); g.fill(); g.fillStyle = '#d8a868'; g.beginPath(); g.arc(x + 4.5, y + 4.5, 3.6, 0, 7); g.fill(); rc(g, x + 3, y + 4, 3, 1, '#a8743c'); rc(g, x + 4, y + 3, 1, 3, '#a8743c'); } }),
  washing: cityArt(66, 36, (g, w, h) => { for (const x of [1, 62]) { rc(g, x, 2, 4, 34, '#3a2418'); rc(g, x + 1, 3, 2, 32, '#a8743c'); } for (let x = 4; x < 63; x++) rc(g, x, 6 + Math.round(Math.sin((x - 4) / 59 * 3.14) * 3), 1, 1, '#efe4c8'); [['#e8e4da', 9, 12, 14], ['#c8584a', 25, 10, 11], ['#5a82c0', 39, 13, 15], ['#e8e4da', 55, 5, 9]].forEach(([c, x, a, b]) => { rc(g, x - 1, 8, a + 2, b + 1, '#3a3444'); rc(g, x, 8, a, b, c); rc(g, x, 8, a, 2, shade(c, 1.15)); rc(g, x + a - 2, 10, 2, b - 2, shade(c, .8)); }); }),
  cart: cityArt(56, 34, (g, w, h) => { rc(g, 0, 16, 12, 4, '#3a2418'); rc(g, 1, 17, 11, 2, '#a8743c'); rc(g, 10, 8, 44, 15, '#3a2418'); rc(g, 11, 9, 42, 13, '#a8703e'); rc(g, 11, 9, 42, 2, '#cc9258'); rc(g, 11, 15, 42, 1, '#7a4c28'); [[14, '#e0a83a'], [22, '#d8583a'], [30, '#e0a83a'], [38, '#7aa83a'], [46, '#d8583a']].forEach(([x, c]) => { rc(g, x - 1, 4, 7, 5, '#3a2418'); rc(g, x, 5, 5, 4, c); }); for (const x of [22, 44]) { g.fillStyle = '#3a2418'; g.beginPath(); g.arc(x, 25, 8, 0, 7); g.fill(); g.fillStyle = '#8a5c34'; g.beginPath(); g.arc(x, 25, 6, 0, 7); g.fill(); g.fillStyle = '#5a3a22'; g.fillRect(x - 6, 24, 12, 2); g.fillRect(x - 1, 19, 2, 12); rc(g, x - 1, 24, 2, 2, '#d8d0c0'); } }),
});

// ---------- horses ----------
const STEEDS = {
  mule: ['Old Mule', 1, 300, ['#b09a80', '#8e7860', '#6c5a48', '#4c3e34'], '#3c3028', { ear: 1 }, 8],
  mare: ['Chestnut Mare', 1, 450, ['#d08a50', '#aa6434', '#824624', '#5a2e18'], '#4a2414', { sock: 1 }, 10],
  grey: ['Dapple Gelding', 2, 2500, ['#e6e8ee', '#bcc2d0', '#8e96a8', '#626a80'], '#5a6078', { dap: 1 }, 18],
  black: ['Marsh Strider', 2, 2500, ['#6a6a80', '#46465a', '#30303f', '#1e1e2a'], '#14141c', { blaze: 1 }, 20],
  gold: ['Lamplighter\'s Palomino', 2, 5200, ['#ffe0a0', '#e8b860', '#c08e3c', '#8a6026'], '#fff4d8', { sock: 1, blaze: 1 }, 24],
  war: ['Lowmere Charger', 3, 8200, ['#c08858', '#96603a', '#6e4228', '#4a2a1a'], '#2c1c18', { blaze: 1, arm: ['#3a5aa8', '#c4ccd8'] }, 26],
  ember: ['Ninthborn Destrier', 3, 14000, ['#5a5058', '#3c343c', '#282228', '#181418'], '#141014', { arm: ['#9a2f34', '#5a5262'] }, 29],
  sun: ['Sunglass Courser', 3, 22000, ['#ffffff', '#e4e6ee', '#b8bccc', '#8a90a8'], '#e8d8b0', { arm: ['#f0e4c8', '#f0c040'], exp: 1 }, 36],
  ghost: ['The Pale Horse', 2, 0, ['#f4fbff', '#c8e4f4', '#94b8d8', '#6a86b4'], '#8ae0ff', { glow: 1 }],
};
const HW = 48, HH = 40, horseC = {};
// f: 0 stands still, 1 to 8 a gallop. tack: 1 saddled.
function horse(kind, f, tack) {
  const key = kind + f + (tack ? 't' : ''); if (horseC[key]) return horseC[key]; const [, , , C, M, O] = STEEDS[kind], c = mk(HW, HH), g = c.getContext('2d'), P = new Map(), put = (x, y, k) => { if (x >= 0 && y >= 0 && x < HW && y < HH) P.set(y * HW + x, k); };
  const run = f > 0, a = (f - 1) / 8 * 6.283, bob = run ? Math.round(Math.sin(a * 2) * 1.2) : 0, B = 21 + bob;
  const area = (inside, col) => { for (let y = 0; y < HH; y++) for (let x = 0; x < HW; x++) if (inside(x + .5, y + .5)) put(x, y, col(x, y)); }, limb = (x0, y0, x1, y1, r0, r1, col) => area((x, y) => { const dx = x1 - x0, dy = y1 - y0, t = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) < r0 + (r1 - r0) * t; }, col);
  const leg = (x, ph, far) => { const s = run ? Math.sin(a + ph) : 0, l = run ? Math.max(0, Math.cos(a + ph)) : 0, kx = x + s * 4, ky = B + 9 - l * 1.5, fx = x + s * 7 - l * 2.5, fy = 37 - l * 4, k = far ? 3 : 2; limb(x, B + 2, kx, ky, 2.7, 1.8, () => C[k]); limb(kx, ky, fx, fy, 1.7, 1.3, (px, py) => py > fy - 4 && O.sock ? '#f4ecdc' : C[k]); for (let i = -1; i < 2; i++) put(Math.round(fx + i), Math.round(fy) + 1, '#241a1c'); };
  // tail, far legs, body, neck, head, near legs
  const tw = run ? 4 : 0; limb(9, B - 4, 5 - tw * .5, B + 1 - tw * .4, 1.8, 2.2, () => M); limb(5 - tw * .5, B + 1 - tw * .4, 4 - tw, B + 8 - tw, 2.2, 1.1, (x, y) => (x + y) % 3 ? M : shade(M, .8)); leg(12, 2.2, 1); leg(28, 5.2, 1);
  area((x, y) => ((x - 19.5) / 12) ** 2 + ((y - B) / 6.4) ** 2 < 1 || Math.hypot(x - 12, y - B + 1) < 6 || Math.hypot(x - 28, y - B) < 5.8, (x, y) => { const v = y - B; if (O.dap && (x * 7 + y * 13) % 11 < 2 && v < 3) return C[0]; return v < -4 ? C[0] : v < 1 ? C[1] : v < 4 ? C[2] : C[3]; });
  const nx = run ? 1.5 : 0, hy = 7 + bob + (run ? 2 : 0); limb(29, B - 3, 35 + nx, hy + 3, 5, 3.1, (x, y) => x + y * .5 > 43 ? C[0] : x > 30 ? C[1] : C[2]); limb(35.5 + nx, hy + 1, 41 + nx, hy + 6, 3.2, 2.1, (x, y) => O.blaze && y < hy + 3 + (x - 36 - nx) * .5 && x > 36 + nx ? '#f8f4ea' : y < hy + 2 ? C[0] : y < hy + 5 ? C[1] : C[2]);
  const E = O.ear ? 6 : 3; for (let i = 0; i < E; i++) { put(34 + Math.round(nx) - (i >> 1), hy - 2 - i, C[1]); put(35 + Math.round(nx) - (i >> 1), hy - 2 - i, C[0]); } limb(33 + nx, hy, 27, B - 6, 1.6, 1.8, (x, y) => (x + y) % 3 ? M : shade(M, 1.25)); put(36 + Math.round(nx), hy - 1, M); put(37 + Math.round(nx), hy, M);
  put(38 + Math.round(nx), hy + 2, '#1a1218'); put(38 + Math.round(nx), hy + 1, '#ffffff'); put(42 + Math.round(nx), hy + 6, '#3a2628'); leg(15, 0, 0); leg(31, 3.4, 0);
  // armor: a cloth over the back down to the knees, plates along the neck and one for the face
  if (O.arm) { const [cl, me] = O.arm, ML = shade(me, 1.25), MD = shade(me, .62), hem = B + 8;
    area((x, y) => { const w = x < 9 ? 0 : x > 33 ? 0 : 1; return w && y > B - 6.2 + Math.abs(x - 20) * .06 && y < hem - (x + Math.floor(a * 1.3) & 3 ? 0 : 1); }, (x, y) => y > hem - 3 ? '#e8c050' : y > hem - 4 ? shade(cl, .55) : x < 13 ? shade(cl, .68) : (x + 2) % 8 < 1 ? shade(cl, .76) : y < B - 3 ? shade(cl, 1.24) : cl);
    for (const [ex, ey] of [[14, B + 1], [27, B + 1]]) for (const [u, v] of [[0, -2], [-1, -1], [0, -1], [1, -1], [-1, 0], [0, 0], [1, 0], [0, 1]]) put(ex + u, ey + v, '#f0d070');
    limb(30, B - 3, 34.5 + nx, hy + 4, 4.6, 2.8, (x, y) => (x + y) % 4 < 1 ? MD : x + y * .5 > 43 ? ML : me); limb(36 + nx, hy + 1, 40 + nx, hy + 4, 2.3, 1.5, (x, y) => y < hy + 2 ? ML : me); put(38 + Math.round(nx), hy + 2, '#1a1218'); for (let i = 0; i < 5; i++) put(36 + Math.round(nx) - (i >> 1), hy - 3 - i, i > 2 ? shade(cl, 1.3) : cl); }
  if (tack) { area((x, y) => Math.abs(x - 20) < 6 && y > B - 6.5 && y < B + 1.5 - Math.abs(x - 20) * .2, (x, y) => y < B - 4 ? '#8a3a34' : y < B - 1 ? '#a8463c' : '#d8a83a'); area((x, y) => Math.abs(x - 20) < 4 && y > B - 9 && y < B - 5, (x, y) => y < B - 7 ? '#9a6238' : '#6a3e22'); for (let i = 0; i < 7; i++) put(38 + Math.round(nx) - i * 2, hy + 5 + (i > 2 ? i - 2 : 0), '#6a3e22'); put(38 + Math.round(nx), hy + 4, '#d8a83a'); limb(20, B + 1, 20, B + 6, .8, .8, () => '#4a2c1a'); }
  const im = g.createImageData(HW, HH), D = im.data, set = (i, q) => { D[i * 4] = q[0]; D[i * 4 + 1] = q[1]; D[i * 4 + 2] = q[2]; D[i * 4 + 3] = 255; }, ink = O.glow ? [70, 96, 150] : [26, 16, 22]; for (let y = 0; y < HH; y++) for (let x = 0; x < HW; x++) { const i = y * HW + x; if (P.has(i)) set(i, toRgb(P.get(i))); else if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([u, v]) => x + u >= 0 && x + u < HW && y + v >= 0 && y + v < HH && P.has((y + v) * HW + x + u))) set(i, ink); }
  g.putImageData(im, 0, 0); return horseC[key] = c;
}
