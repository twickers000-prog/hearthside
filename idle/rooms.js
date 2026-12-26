// Idle Hands - what buildings look like, outside and in. All of it is put together from one set, Pixel Crawler, at one scale, so nothing clashes. homes.js says where they stand.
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
  const z = mk(c.width * 3, c.height * 3), q = z.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(c, 0, 0, z.width, z.height); z.w = c.width * U; z.h = c.height * U; z.bx = L * U; z.by = B * U; return outC[key] = z;
}
// Lanternhold
function keepOut(g, L, B, N, D, H, cx, lit, col) {
  const blue = col, Y = B - H; g.drawImage(roofH(N - 28, D - 4, blue), L + 10, Y - D + 2); tower(g, cx - 38, Y - 6, 28, 62, blue, { cap: 38, win: [14], flag: '#e8b23a' }); tower(g, cx + 38, Y - 6, 28, 62, blue, { cap: 38, win: [14], flag: '#e8b23a' });
  rc(g, L, Y, N, H, OUT); bricks(g, L + 1, Y, N - 2, H - 1); battle(g, L + 4, Y, N - 8); for (const s of [-1, 1]) { for (const q of [40, 66]) windowAt(g, 'wnB', cx + s * q, B - 16, lit); piece(g, 'bnB', cx + s * 53, B - 28); }
  tower(g, cx, B, 58, H + 26, 0, {}); for (const s of [-1, 1]) piece(g, 'bnB', cx + s * 20, B - 50); { const X = cx - 9, q = B - H - 6; rc(g, X, q, 18, 20, OUT); rc(g, X + 1, q + 1, 16, 18, lit ? '#ffd76a' : '#7fb8d8'); rc(g, X + 8, q, 2, 20, OUT); rc(g, X, q + 9, 18, 2, OUT); }
  piece(g, 'dfS', cx, B); for (const s of [-1, 1]) tower(g, cx + s * (N / 2 - 16), B, 38, H + 34, blue, { cap: 46, win: [16, 46], flag: '#c8342a' });
}

// ---------- the inside ----------
const inC = {}, WH = 52, LIP = { ls: ['#cfc4b2', '#9c8f7e'], lst: ['#a8643a', '#7c4a26'], st: ['#8a8a80', '#5c5c55'], stt: ['#8a8a80', '#5c5c55'], hk: ['#8a8a80', '#5c5c55'], wd: ['#a86236', '#7c4a26'], pl: ['#a86236', '#7c4a26'], log: ['#caa06a', '#8f6a40'] };
function inside(h) {
  if (inC[h.id]) return inC[h.id]; const R = roomOf(h), Q = h.rm, N = Math.round(Q.w / U), D = Math.round(Q.d / U), c = mk(N + 2, WH + D + 2), g = c.getContext('2d'), F = pxSheet('fl_' + R.fl), W = pxSheet('iw_' + R.wall), [l1, l2] = LIP[R.wall]; g.imageSmoothingEnabled = false; rc(g, 0, 0, N + 2, WH + D + 2, OUT); g.translate(1, 0);
  for (let y = WH; y < WH + D; y += 48) for (let x = 0; x < N; x += 48) g.drawImage(F, x, y); g.save(); g.beginPath(); g.rect(0, 0, N, WH); g.clip(); const post = R.wall === 'stt' || R.wall === 'lst', a = post ? 0 : 6, w = post ? 64 : 52; for (let x = 0; x < N; x += w) g.drawImage(W, a, 12, w, 48, x, WH - 48, w, 48); g.restore();
  rc(g, 0, WH, N, 1, OUT); rc(g, 0, WH + 1, N, 3, 'rgba(12,6,14,.42)'); rc(g, 0, WH + 4, N, 3, 'rgba(12,6,14,.2)');
  for (const p of pieces(h)) if (p.wall || p.t.startsWith('rug') || p.t === 'trap') { const X = (p.x - Q.x0) / U, Y = WH + (p.y - Q.y0) / U; CUSTOM[p.t] ? CUSTOM[p.t](g, Math.round(X), Math.round(Y)) : piece(g, p.t, X, Y, p.f); if (p.t.startsWith('iwin')) { g.globalAlpha = .16; piece(g, 'sun', X, WH + 40); g.globalAlpha = 1; } }
  rc(g, 0, 0, N, 5, l1); rc(g, 0, 3, N, 2, l2); rc(g, 0, 5, N, 1, OUT); for (const x of [0, N - 6]) { rc(g, x, 0, 6, WH + D, l1); rc(g, x ? x + 4 : x, 0, 2, WH + D, l2); rc(g, x ? x - 1 : 6, 5, 1, WH + D, OUT); } rc(g, 7, WH + 1, 3, D, 'rgba(12,6,14,.3)');
  return inC[h.id] = big(c);
}
const big = c => { const z = mk(c.width * 3, c.height * 3), q = z.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(c, 0, 0, z.width, z.height); z.w = c.width * U; z.h = c.height * U; return z; };
// The bottom of the front wall stays, so you can see where you are and where the door is.
function sill(h) { const k = h.id + '_s'; if (inC[k]) return inC[k]; const N = Math.round(h.rm.w / U), c = mk(N + 2, 12), g = c.getContext('2d'), [l1, l2] = LIP[roomOf(h).wall], q = h.wide ? 18 : 11, d = N / 2 + 1; rc(g, 0, 0, N + 2, 12, OUT); rc(g, 1, 1, N, 4, l1); rc(g, 1, 4, N, 1, l2); rc(g, 1, 6, N, 5, shade(l2, .72)); g.clearRect(d - q, 0, q * 2, 12); rc(g, d - q, 2, q * 2, 9, '#5a4636'); rc(g, d - q + 2, 3, q * 2 - 4, 7, '#8a3f34'); rc(g, d - q + 3, 4, q * 2 - 6, 5, '#a8503f'); return inC[k] = big(c); }
const CUSTOM = {
  rugR: (g, x, y) => { const h = y > 150 ? 146 : y > 100 ? 74 : 56; rc(g, x - 14, y - h, 28, h, OUT); rc(g, x - 13, y - h, 26, h - 1, '#d8a83a'); rc(g, x - 11, y - h, 22, h - 1, '#a8322e'); rc(g, x - 8, y - h, 16, h - 1, '#b83c34'); for (let i = 6; i < h - 4; i += 12) rc(g, x - 2, y - h + i, 4, 4, '#d8a83a'); },
  throne: (g, x, y) => { rc(g, x - 14, y - 46, 28, 46, OUT); rc(g, x - 13, y - 45, 26, 44, '#c8963a'); rc(g, x - 13, y - 45, 26, 2, '#f0c860'); rc(g, x - 9, y - 41, 18, 24, OUT); rc(g, x - 8, y - 40, 16, 22, '#8a2a30'); rc(g, x - 8, y - 40, 16, 3, '#b03c40'); rc(g, x - 9, y - 17, 18, 8, '#a8343a'); rc(g, x - 13, y - 20, 5, 14, '#e0ac48'); rc(g, x + 8, y - 20, 5, 14, '#a87a2c'); for (const q of [-12, 0, 12]) { rc(g, x + q - 3, y - 51, 6, 6, OUT); rc(g, x + q - 2, y - 50, 4, 4, '#ffe08a'); } },
  altar: (g, x, y) => { rc(g, x - 20, y - 20, 40, 20, OUT); rc(g, x - 19, y - 19, 38, 18, '#d8d0c6'); rc(g, x - 19, y - 12, 38, 11, '#a89f95'); rc(g, x - 8, y - 19, 16, 18, '#3f62a8'); rc(g, x - 2, y - 12, 4, 6, '#ffe08a'); for (const q of [-15, 13]) { rc(g, x + q - 1, y - 28, 4, 9, OUT); rc(g, x + q, y - 27, 2, 8, '#f4ecd8'); rc(g, x + q, y - 30, 2, 3, '#ffc04a'); } rc(g, x - 5, y - 34, 10, 15, OUT); rc(g, x - 4, y - 33, 8, 13, '#ffcf5a'); rc(g, x - 2, y - 30, 4, 7, '#fff0b8'); },
};
const pcC = {}, TALL = { hearth: 60, hearth2: 60, oven: 60 };
function pieceImg(p) { const k = p.t + (p.f ? 'f' : ''); if (pcC[k]) return pcC[k]; const s = CUSTOM[p.t] ? 0 : pxSheet(p.t), W = s ? s.width : 48, H = s ? Math.min(s.height, TALL[p.t] || 999) : 60, c = mk(W, H), g = c.getContext('2d'); s ? piece(g, p.t, W / 2, H, p.f, TALL[p.t]) : CUSTOM[p.t](g, W / 2, H); return pcC[k] = big(c); }
const FIRES = { hearth: [0, 20, '#ff9a3a'], hearth2: [-18, 18, '#ff9a3a'], oven: [0, 30, '#ff8a2a'], forg: [0, 18, '#ff7a2a'], altar: [0, 34, '#ffd76a'] };
function fireOf(g, x, y, i, now, c) { for (let k = 0; k < 5; k++) { const t = (now / 620 + k / 5 + i * .37) % 1, s = Math.round((1 - t) * 5) * U; g.fillStyle = t < .35 ? '#fff0b0' : t < .7 ? '#ffb03a' : '#e8562a'; g.globalAlpha = .9 * (1 - t * .6); g.fillRect(Math.round((x + Math.sin(k * 2.4 + now / 300) * 6 - s / 2) / U) * U, Math.round((y - t * 15) / U) * U, s, s); } g.globalAlpha = 1; const r = 26 + Math.sin(now / 90 + i) * 2, q = g.createRadialGradient(x, y, 1, x, y, r); q.addColorStop(0, 'rgba(255,170,70,.42)'); q.addColorStop(1, 'rgba(255,140,50,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }

const LBARN = { id: 'lbarn', x: 0, y: 0, w: 180, d: 72, h: 56, i: 'stable', dr: 0, wall: 1, col: 'red', roof: 'v', wide: 1 };
PROPS.barn = [208, 230, p => { p.g.canvas.keep = 1; if (!PX.on) return; const c = outside(LBARN); p.g.imageSmoothingEnabled = false; p.g.drawImage(c, 104 - c.w / 2, 225 - c.by, c.w, c.h); p.g.imageSmoothingEnabled = true; }];

// ---------- putting them in the world ----------
// The room you're standing in. Nothing else of the zone is drawn then.
function roomIn(g, h, a, now, L) {
  const q = h.rm; L.push([q.y0 - 3, () => { const c = inside(h); g.drawImage(c, q.x0 - U, q.y0 - WH * U, c.w, c.h); }]);
  pieces(h).forEach((p, i) => { if (p.wall || p.t.startsWith('rug') || p.t === 'trap') return; const Y = FLAT[p.t] && !p.w && p.t !== 'bagO' ? p.y + 30 : p.y; L.push([Y, () => { const c = pieceImg(p); g.fillStyle = 'rgba(8,4,14,.26)'; if (p.w) g.fillRect(p.x - p.w / 2, p.y - 2, p.w + 3, 4); g.drawImage(c, p.x - c.w / 2, p.y - c.h, c.w, c.h); const f = FIRES[p.t]; if (f) fireOf(g, p.x + (p.f ? -f[0] : f[0]) * U, p.y - f[1] * U + 8, i, now, f[2]); }]); });
  L.push([q.y1 - .5, () => { const c = sill(h); g.drawImage(c, q.x0 - U, q.y1 - c.h + U, c.w, c.h); }]);
}
{ const p0 = paintThings; paintThings = (g, a, z, now, vis, L) => {
  p0(g, a, z, now, vis, L); if (!PX.on || !HOMES[a.zone]) return; const cam = camOf(a), me = roomAt(a.zone, a.x, a.y); if (me) return roomIn(g, me, a, now, L); if (below(a)) return; const lit = night(hourOf()) > .2;
  for (const h of HOMES[a.zone]) {
    if (h.x1 < cam.x - 30 || h.x0 > cam.x + VW + 30 || h.y < cam.y - 10 || roofTop(h) - 70 > cam.y + VH) { continue; }
    const o = 0;
    if (o < 1) L.push([h.y, () => {
      const c = outside(h, lit), back = !o && a.y < h.y0 && a.y > roofTop(h) + 6 && a.x > h.x0 - 14 && a.x < h.x1 + 14; g.globalAlpha = (1 - o) * (back ? .5 : 1); g.drawImage(c, h.x0 - c.bx, h.y - c.by, c.w, c.h);
      if (!h.wide) { const dx = h.x + h.dr, near = [a, ...z.npcs].some(p => Math.abs(p.x - dx) < 20 && Math.abs(p.y - h.y) < 26); if (!near) { const st = BRICK[h.wall], d = pieceImg({ t: st ? 'drC' : h.h < 56 ? 'drA' : 'drB' }); g.drawImage(d, dx - d.w / 2, h.y - d.h - 1, d.w, d.h); } }
      if (h.sails) { g.save(); g.translate(h.x, h.y - h.h * U - 34); g.rotate(now / 1900); for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); rc(g, -2.5, -62, 5, 62, OUT); rc(g, -1, -61, 2, 60, TRIM); rc(g, 1, -60, 14, 45, OUT); rc(g, 2.5, -58.5, 11, 42, '#e8dcc0'); for (let j = 0; j < 5; j++) rc(g, 2.5, -51 + j * 8.4, 11, 1.5, '#b09a72'); } g.restore(); rc(g, h.x - 6, h.y - h.h * U - 40, 12, 12, OUT); rc(g, h.x - 4.5, h.y - h.h * U - 38.5, 9, 9, BEAM); }
      for (const q of h.chim || []) for (let i = 0; i < 4; i++) { const t = (now / 3600 + i / 4 + q + 1000) % 1; g.fillStyle = `rgba(200,192,200,${.34 * (1 - t) * (1 - o)})`; g.beginPath(); g.arc(h.x + q + Math.sin(t * 5 + i) * 4 + t * 9, h.y0 - h.h * U - 44 - t * 32, 3 + t * 7, 0, 7); g.fill(); }
      g.globalAlpha = 1;
    }]);
  }
}; }
// For the small map and anything else that wants a picture of the place
const homesPic = (g, z) => { if (PX.on) for (const h of (HOMES[z] || []).slice().sort((p, q) => p.y - q.y)) { const c = outside(h); g.drawImage(c, h.x0 - c.bx, h.y - c.by, c.w, c.h); } };
// Windows and doors shine at night. The room you're in is lit by its own fire.
function homeLight(l, glow, z, a, cam) {
  const me = roomAt(z, a.x, a.y); if (!below(a)) for (const h of HOMES[z] || []) { glow(h.x + h.dr - cam.x, h.y - 24 - cam.y, 70, .8); if (h.w > 150) { glow(h.x0 + 30 - cam.x, h.y - 40 - cam.y, 54, .55); glow(h.x1 - 30 - cam.x, h.y - 40 - cam.y, 54, .55); } }
  if (me) { const q = me.rm; l.fillStyle = 'rgba(0,0,0,.5)'; l.fillRect(q.x0 - cam.x, q.y0 - WH * U - cam.y, q.w, q.d + WH * U + 4); for (const p of pieces(me)) if (FIRES[p.t]) glow(p.x - cam.x, p.y - 26 - cam.y, 150, .95); for (const x of [q.x0 + q.w * .22, q.x0 + q.w * .78]) glow(x - cam.x, q.y0 + q.d * .5 - cam.y, 130, .6); return; }
}
// No rain or leaves indoors
{ const w0 = weather; weather = (g, a, d, cam, now) => { if (!below(a)) w0(g, a, d, cam, now); }; }

// ---------- pointing at things ----------
// Somebody under a roof can't be clicked from the street.
const hidden = (v, q) => !!v && (HOMES[v.zone] || []).some(h => covered(h, q.x, q.y) && h !== roomAt(v.zone, v.x, v.y));
const homeHit = (v, p) => { if (below(v)) return null; const me = null; return (HOMES[v.zone] || []).slice().sort((a, b) => b.y - a.y).find(h => h !== me && p.x > h.x0 - 4 && p.x < h.x1 + 4 && p.y > roofTop(h) && p.y < h.y + 3) || null; };
bldAt = (z, p) => {
  if (z !== 'town') return null; const v = p.b && p.b.zone === z ? p.b : null, me = v && roomAt(z, v.x, v.y), h = homeHit(v || { zone: z, x: -99, y: -99 }, p); if (h) return KEEPERS[h.id] ? h.id : null;
  return Object.keys(TOWN_SPOTS).find(k => { if (HOME[k]) return false; const s = TOWN_SPOTS[k], r = roomAt(z, s.x, s.y); if (r && r !== me) return false; const q = PROPS[k]; return Math.abs(p.x - s.x) < q[0] * .46 && p.y > s.y - q[1] * .9 && p.y < s.y + 8; }) || null;
};
