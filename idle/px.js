// Idle Hands - pixel art. Draws people, monsters, plants, rocks and ground from the sheet in pack.js.
// One art pixel is 1.5 world units. Whatever art.js still draws itself is snapped to the same pixels.
const PX = { on: false, sh: {} }, U = 1.5;
const hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const x = Math.max(r, g, b), n = Math.min(r, g, b), l = (x + n) / 2, d = x - n; if (!d) return [0, 0, l]; const h = x === r ? ((g - b) / d + 6) % 6 : x === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, d / (1 - Math.abs(2 * l - 1)), l]; };
// One strip from the sheet, with some hues swapped for others. A rule is [from hue, to hue, color], or ['all', color], or ['grey', color].
// Named parts of the houses, told apart by how strong their colors are.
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
// Draw one frame, standing on (x, y). k is world units per art pixel.
function cel(g, n, f, x, y, k = U, rules) { const s = pxSheet(n, rules), w = s.fw; g.imageSmoothingEnabled = false; g.drawImage(s, (f % s.f) * w, 0, w, s.height, Math.round((x - w * k / 2) / U * 2) / 2 * U, y - s.height * k, w * k, s.height * k); g.imageSmoothingEnabled = true; }
// Snap a finished drawing to art pixels. Glows and shadows keep a few steps of transparency.
function pixelate(c, cell = SS * U) {
  const w = Math.ceil(c.width / cell), h = Math.ceil(c.height / cell), t = mk(w, h), q = t.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(c, 0, 0, w * cell, h * cell, 0, 0, w, h); const im = q.getImageData(0, 0, w, h), d = im.data;
  for (let i = 0; i < d.length; i += 4) { const a = d[i + 3]; d[i + 3] = a > 150 ? 255 : a < 26 ? 0 : Math.round(a / 32) * 32; if (a > 150) for (let j = 0; j < 3; j++) d[i + j] = Math.min(255, Math.round(d[i + j] / 14) * 14); }
  q.putImageData(im, 0, 0); const g = c.getContext('2d'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.imageSmoothingEnabled = false; g.drawImage(t, 0, 0, w * cell, h * cell); g.restore(); return c;
}
const rawSprite = sprite; sprite = (key, w, h, draw) => { const old = spriteCache[key], c = rawSprite(key, w, h, draw); return old || !PX.on || c.keep ? c : pixelate(c); };
// A sprite built straight from art pixels, w x h of them, with its foot at (ax, ay).
function pxSprite(key, w, h, ax, ay, draw) { if (spriteCache[key]) return spriteCache[key]; const b = mk(w, h), g = b.getContext('2d'); draw(g); const c = mk(w * 6, h * 6), q = c.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(b, 0, 0, w * 6, h * 6); c.w = w * U; c.h = h * U; c.ax = ax * U; c.ay = ay * U; return spriteCache[key] = c; }
const pxShadow = (g, x, y, a, b) => { g.fillStyle = 'rgba(8,4,14,.3)'; for (let i = -b; i <= b; i++) { const w = Math.round(a * Math.sqrt(1 - (i / (b + .5)) ** 2)); g.fillRect(x - w, y + i, w * 2, 1); } };

// ---------- things held in the hand ----------
// Strokes are [along0, side0, along1, side1, color, width], measured from the hand.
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

// Any other weapon: its picture, turned over so the grip sits in the hand. At rest nothing is stretched or turned, so it stays as sharp as in the bag.
const POLES = { '10,0': 1, '10,1': 1, '10,2': 1, '10,4': 1, '10,5': 1, '10,6': 1, '8,0': 1, '8,1': 1, '8,2': 1, '8,3': 1, '8,4': 1 };
function holdIco(g, s, hx, hy, ang) { const c = icoCv(s), n = c.width, p = POLES[s.split(',').slice(0, 2).join()] ? .62 : .8, q = Math.round(n * p); g.save(); g.translate(Math.round(hx), Math.round(hy)); if (Math.abs(ang - Math.PI / 4) > .01) g.rotate(ang - Math.PI / 4); g.scale(-1, 1); g.imageSmoothingEnabled = false; g.drawImage(c, -q, -q); g.restore(); }


// One 16x16 picture from the Raven icon sheet, by row and column, as an image address.
const ravIcon = (r, c, tint) => { const k = 'rv' + r + '_' + c + (tint || ''); if (figCache[k]) return figCache[k]; if (!PX.img4) return art('home', '#7ac8e8'); const o = mk(32, 32), g = o.getContext('2d'); g.imageSmoothingEnabled = false; if (tint) { g.fillStyle = tint; g.fillRect(0, 0, 32, 32); } g.drawImage(PX.img4, c * 16, r * 16, 16, 16, 0, 0, 32, 32); return figCache[k] = o.toDataURL(); };

// ---------- people ----------
const METALS = ['#a58a6c', '#a9b4c4', '#86bfe8', '#a78cf4', '#f4c84a'];
const BODY = { bulward: ['knight', 'pike'], hexer: ['wizard', 'staff'], mender: ['wizard', 'lantern'], cutpurse: ['rogue', 'dagger'], bellringer: ['ringer', 'hammer'], bandit: ['orcr', 'sword'], cultist: ['skm', 'dagger'], knight: ['skw', 'sword'], tidecaller: ['orcs', 'trident'], wrecker: ['orcr', 'dagger'], guard: ['knight', 'sword'], toll: ['knight', 'hammer'], warden: ['skr', 'torch'], burner: ['orcr', 'torch'], ashen: ['skm', 'torch'], poacher: ['peasant', 'bow'], giver: ['tavA', ''] };
const FOLK = ['peasant', 'tavA', 'tavB', 'wizard', 'peasant', 'tavA'], CLOTH = ['#8a5a3a', '#4a6a8a', '#7a4a7a', '#5a7a4a', '#a8743a', '#8a3a3a'];
function garb(o) {
  const c = o.c, t = o.tier || 0, k = o.kind; if (k === 'bulward') return [[175, 235, METALS[t]]]; if (k === 'hexer') return [[265, 335, c]]; if (k === 'mender') return [[42, 75, c], [265, 335, METALS[t]]]; if (k === 'cutpurse') return [[42, 75, shade(c, .62)], [265, 335, METALS[t]]];
  if (k === 'bandit' || k === 'wrecker') return [[18, 38, c]]; if (k === 'cultist') return [[340, 361, c], [0, 14, c]]; if (k === 'knight') return [[175, 235, '#4aa898']]; if (k === 'tidecaller') return [[340, 361, c], [0, 16, c], [70, 140, '#5f9aa8']]; if (k === 'guard' || k === 'toll') return [[175, 235, c]]; if (k === 'burner') return [[18, 38, c]]; if (k === 'poacher') return [[40, 75, c], ['hair', o.hair], [300, 345, METALS[t]]]; if (k === 'warden' || k === 'ashen') return [[340, 361, c], [0, 14, c]];
  if (k === 'giver') { const i = HAIR.indexOf(o.hair), q = c && c !== '#6a5a8a' ? c : CLOTH[(i + 6) % 6]; return i === 3 ? [[265, 335, q]] : [[40, 75, q], ['hair', o.hair], [300, 345, shade(q, .8)]]; }
}
// Robed people. They share the poacher's face and size, with a robe, a hat or a beard drawn on top. Cells are 40 by 44: eight rows of room above the head for the hat.
const ROBEDY = [0, 1, 2, 1, 0, 0, -1, 0, 0, -1];
function robeSheet(c, hair, trim, v) {
  const old = v === 1, key = 'robe' + [c, hair, trim, v].join('|'); if (PX.sh[key]) return PX.sh[key]; const s = mk(400, 44), G2 = s.getContext('2d'), base = pxSheet('peasant', [['hair', old ? '#a8a49c' : hair]]), D = shade(c, .42), M = shade(c, .72), B = c, H = shade(c, 1.4), T = shade(trim, .7);
  for (let f = 0; f < 10; f++) {
    const X = f * 40, d = ROBEDY[f], w = f > 3 ? f - 4 : -1, st = w < 0 ? 0 : Math.sin(w / 6 * 6.283), P = new Map(), put = (x0, x1, y, k) => { for (let x = Math.round(x0); x <= Math.round(x1); x++) P.set(x + ',' + y, k); };
    const ink = () => { G2.fillStyle = INK; for (const p of P.keys()) { const [x, y] = p.split(',').map(Number); G2.fillRect(X + x - 1, y + 8, 3, 1); G2.fillRect(X + x, y + 7, 1, 3); } for (const [p, k] of P) { const [x, y] = p.split(',').map(Number); G2.fillStyle = k; G2.fillRect(X + x, y + 8, 1, 1); } P.clear(); };
    const a = w < 0 ? 16 : 18.5 + st * 4, b = w < 0 ? 23 : 21.5 - st * 4, la = w < 0 ? 0 : Math.max(0, Math.cos(w / 6 * 6.283) * 1.6) | 0, lb = w < 0 ? 0 : Math.max(0, -Math.cos(w / 6 * 6.283) * 1.6) | 0; const hem = old ? 31 : 33;
    for (const [q, l] of [[a, la], [b, lb]]) { if (old) for (let y = 31; y < 34 - l; y++) put(q, q + 2, y, '#4a3a30'); put(q, q + 3, 34 - l, '#3a2820'); put(q + 1, q + 3, 33 - l, '#5a4030'); } ink();
    const y0 = 20 + d, tail = w < 0 ? 0 : -1 - Math.abs(st) * 1.4;
    for (let y = y0; y <= hem; y++) { const k = (y - y0) / (hem - y0), l = 16.4 - k * 3 + tail * k * k, r = 24.6 + k * 2.6 + (w < 0 ? 0 : Math.abs(st) * k), n = r - l; put(l, r, y, B); put(l, l + n * .3, y, M); put(l, l + 1, y, D); put(r - 1, r, y, H); if (k > .5) { put(l + n * .45, l + n * .45, y, M); put(l + n * .72, l + n * .72, y, M); } if (!old && y === hem - 1) put(l, r, y, trim); if (!old && y === hem) put(l, r, y, T); }
    if (old) for (let y = y0 + 3; y <= hem; y++) put(21, 22, y, D);
    put(16, 25, 26 + d, '#4a3020'); put(20, 22, 26 + d, trim); ink();
    const hy = 27 + (w < 0 ? d : 0); for (let y = 21 + d; y < hy; y++) { const k = (y - 21 - d) / (hy - 21 - d); put(21.5 + k * 3, 24 + k * 3, y, B); put(21.5 + k * 3, 22 + k * 3, y, M); } put(24, 27, hy - 1, old ? H : trim); ink();
    if (!old) { for (let y = 19 + d; y < 23 + d; y++) { const k = y - 19 - d; put(17 - k, 24 + k * .7, y, M); put(17 - k, 18 - k, y, D); put(23, 24 + k * .7, y, B); } put(21, 22, 20 + d, trim); put(21, 22, 21 + d, trim); ink(); }
    G2.drawImage(base, X, 0, 40, 20 + d, X, 8, 40, 20 + d);
    if (old) { [[19, 25, 17], [19, 25, 18], [19, 25, 19], [20, 25, 20], [21, 24, 21]].forEach(([p, q, y], i) => { put(p, q, y + d, '#e6e2da'); put(p, p + 1, y + d, '#b8b2a8'); if (!i) put(22, 23, y + d, '#8a5a48'); }); ink(); continue; }
    if (v === 2) { for (let y = 5; y < 7; y++) put(13, 25, y + d, y === 5 ? trim : T); put(24, 25, 5 + d, '#fff0a0'); ink(); continue; }
    const hr = (r, p, q, k = B) => { const y = 6 + r + d; put(p, q, y, k); if (k === B) { put(p, p + (q - p) * .28, y, M); put(q - 1, q, y, H); } };
    [[-8, 8, 10], [-7, 9, 14], [-6, 11, 17], [-5, 12, 19], [-4, 13, 21], [-3, 13, 22], [-2, 13, 23], [-1, 13, 24], [0, 13, 25]].forEach(q => hr(...q)); hr(1, 13, 26, trim); hr(2, 13, 26, T); hr(3, 10, 28); hr(4, 8, 30); put(10, 29, 11 + d, D); put(11, 13, 0 + d, D); ink();
  }
  s.fw = 40; s.f = 10; return PX.sh[key] = s;
}
// The Bellringer: a knight's armor in bronze, no helmet, and a cloth over the front in the color of whatever the armor is made of.
const topRow = (s, f) => { const d = s.getContext('2d').getImageData(f * 40, 0, 40, 36).data; for (let y = 0; y < 36; y++) for (let x = 0; x < 40; x++) if (d[(y * 40 + x) * 4 + 3] > 200) return y; return 0; };
function ringerSheet(c, hair, trim) {
  const key = 'ring' + c + hair + trim; if (PX.sh[key]) return PX.sh[key]; const s = mk(400, 36), q = s.getContext('2d'), K = pxSheet('knight', [[175, 235, c]]), H = pxSheet('peasant', [['hair', hair]]);
  for (let f = 0; f < 10; f++) { const X = f * 40, k = topRow(K, f), h = topRow(H, f), y = k + 12; q.drawImage(K, X, y, 40, 36 - y, X, y, 40, 36 - y); q.fillStyle = INK; q.fillRect(X + 16, y + 3, 7, 10); q.fillStyle = trim; q.fillRect(X + 17, y + 3, 5, 9); q.fillStyle = shade(trim, .7); q.fillRect(X + 17, y + 3, 1, 9); q.fillStyle = shade(c, .55); q.fillRect(X + 19, y + 5, 2, 3); q.drawImage(H, X, h, 40, 14, X, y - 12, 40, 14); }
  s.fw = 40; s.f = 10; return PX.sh[key] = s;
}
const SWING = [[-.75, -1, 0], [-1.05, -1, 0], [-.2, 0, 0], [1, 1, 0], [1.75, 2, 1], [1.6, 2, 1], [.7, 1, 0], [-.3, 0, 0]];
// Sitting: everything above the hips, and legs bent the way you're sitting. 1 on a seat, 2 in the saddle, 3 on the ground.
function seated(g, s, fr, bx, by, x, y, how, L, bob) {
  const up = how === 3 ? 4 : -2, robe = L && (L.o === 'robe' || L.o === 'dress'), T = lkRamp(L ? robe ? L.c : L.o === 'plate' ? METALS[Math.max(0, L.m - 1)] || METALS[1] : L.t : '#54422c'), BT = L && L.bt || '#5c3e28', hip = y - 9 + (how === 3 ? 6 : 0);
  g.drawImage(s, fr * 40, 0, 40, 37, bx, by - 8 + up, 40, 37); const r = (X, Y, w, h, c) => { g.fillStyle = c; g.fillRect(X, Y, w, h); }, X = Math.round(x);
  if (how === 3) { r(X - 4, hip - 1, 15, 5, INK); r(X - 3, hip, 11, 3, T[1]); r(X - 3, hip, 11, 1, T[0]); r(X - 3, hip + 2, 11, 1, T[2]); r(X + 8, hip - 2, 3, 5, INK); r(X + 8, hip - 1, 2, 4, BT); return; }
  if (how === 2) { r(X - 3, hip - 1, 9, 5, INK); r(X - 2, hip, 7, 3, T[1]); r(X - 2, hip, 7, 1, T[0]); r(X + 1, hip + 3, 6, 8, INK); r(X + 2, hip + 3, 4, 6, T[1]); r(X + 5, hip + 3, 1, 6, T[0]); r(X + 2, hip + 3, 1, 6, T[2]); r(X + 1, hip + 8, 8, 4, INK); r(X + 2, hip + 9, 6, 2, BT); return; }
  r(X - 4, hip - 1, 12, 5, INK); r(X - 3, hip, 10, 3, T[1]); r(X - 3, hip, 10, 1, T[0]); r(X - 3, hip + 2, 7, 1, T[2]); r(X + 3, hip + 3, 6, 6, INK); r(X + 4, hip + 2, 4, 5, T[1]); r(X + 7, hip + 2, 1, 5, T[0]); r(X + 4, hip + 3, 1, 4, T[2]); r(X + 3, hip + 6, 7, 4, INK); r(X + 4, hip + 7, 5, 2, BT);
}
const rawPerson = personSprite; personSprite = o => {
  const b = BODY[o.kind]; if (!PX.on || !b) return rawPerson({ ...o, frame: o.frame > 0 ? 1 + (o.frame - 1) % 4 : 0 });
  const LK = lookFor(o), f = o.frame || 0, fr = f > 0 ? 4 + (f - 1) % 6 : -f % 4, sw = o.swing || 0, T = o.tool, name = LK ? 'look' : o.kind === 'giver' ? FOLK[Math.max(0, HAIR.indexOf(o.hair))] : b[0], R = garb(o), wide = sw || T, robe = LK || name === 'wizard', W = wide ? 66 : LK && LK.wi ? 56 : 30, H = wide ? 52 : LK || robe && o.kind === 'hexer' ? 44 : 34, x = W / 2, y = H - 3;
  return pxSprite([LK ? LK.key : 'P', o.sit || 0, o.kind, o.c, o.hair, o.tier, fr, sw, T ? T.k + T.c + T.ph : ''].join('|'), W, H, x, y, g => {
    if (o.sit !== 2) pxShadow(g, x, y - .5 | 0, 9, 2); const s = LK ? folkSheet(LK) : robe ? robeSheet(o.kind === 'hexer' ? o.c : R[0][2], o.hair, METALS[o.tier || 0], o.kind === 'hexer' ? 0 : o.kind === 'mender' ? 2 : 1) : name === 'ringer' ? ringerSheet(o.c, o.hair, METALS[o.tier || 0]) : pxSheet(name, R), S = T ? SWING[T.ph] : [0, sw === 1 ? -1 : sw ? 2 : 0, 0], bx = x - 20 + (T && T.k === 'rod' ? 0 : S[1]), by = y - 36 + (T && T.k === 'rod' ? 0 : S[2]), bob = [0, 1, 1, 0, 0, -1, 0, 0, -1, 0][fr];
    let k = b[1], col = METALS[o.tier || 0]; if (LK && LK.wk !== undefined && !T) { k = LK.wk; col = LK.wc; } const WI = LK && LK.wi && !T && !(LK.bow && sw) && icoCv(LK.wi) ? LK.wi : ''; if (LK && LK.bow && sw && !T) k = 'bow'; let a = WI ? Math.PI / 4 : k === 'sword' ? .6 : k === 'dagger' ? .9 : .12, hx = x + 7, hy = y - 9 + bob; if (sw) { a = (WI ? [0, -.25, 1.25, 1] : [0, -.8, 1.1, 1.5])[sw] * (WI ? Math.PI / 2 : 1); if (WI && sw === 1) a = -Math.PI / 4; hx = x + (sw === 1 ? 2 : 10); hy = y - (sw === 1 ? 15 : 11); }
    if (T) { k = T.k; col = T.c; if (k === 'rod') { a = [1, 1, 1.05, 1.05, 1, .8, .55, .8][T.ph]; hx = x + 8; hy = y - 11; } else { a = S[0]; hx = x + (a < -.5 ? -4 : a < 0 ? 1 : 8) + S[1]; hy = y - (a < -.5 ? 23 : a < .5 ? 17 : 11); } if (k === 'sickle') { a = [.4, .2, .8, 1.4, 1.9, 2.1, 1.6, 1][T.ph]; hx = x + 9; hy = y - 7; } }
    if (o.kind === 'knight') col = '#8fd8cc'; const back = a < -.3, HO = WI ? () => holdIco(g, WI, hx, hy, a) : () => hold(g, k, col, hx, hy, a); if (o.sit) k = ''; if (k && back) HO(); if (o.sit && robe) seated(g, s, fr, bx, by, x, y, o.sit, LK, bob); else if (robe) g.drawImage(s, fr * 40, 0, 40, 44, bx, by - 8, 40, 44); else g.drawImage(s, fr * 40, 0, 40, 36, bx, by, 40, 36); if (k && !back) HO();
    if (k === 'rod' && T && typeof fishLine === 'undefined') { g.fillStyle = 'rgba(235,245,255,.8)'; const tx = Math.round(hx + 19 * Math.sin(a)), ty = Math.round(hy - 19 * Math.cos(a)); for (let i = ty; i < y + 1; i++) g.fillRect(tx, i, 1, 1); g.fillStyle = '#e0503a'; g.fillRect(tx - 1, y, 2, 2); }
    if (k) { g.fillStyle = INK; g.fillRect(hx - 2, hy - 1, 4, 4); g.fillStyle = o.kind === 'knight' || o.kind === 'cultist' || o.kind === 'warden' ? '#e8c8a0' : name === 'knight' || name === 'ringer' ? shade(col === METALS[o.tier || 0] ? col : METALS[o.tier || 0], .9) : name === 'orcr' ? '#5aa83a' : LK && LK.o !== 'plate' ? LK.s : '#e09a5a'; g.fillRect(hx - 1, hy, 2, 2); }
    if (o.kind === 'bulward' && !LK) { g.fillStyle = INK; g.fillRect(bx + 12, by + 8 + bob, 7, 4); g.fillStyle = o.c; g.fillRect(bx + 13, by + 9 + bob, 5, 2); g.fillStyle = shade(o.c, 1.35); g.fillRect(bx + 14, by + 9 + bob, 3, 1); }
    if (o.kind === 'toll') { g.fillStyle = INK; g.fillRect(bx + 14, by + 3 + bob, 13, 5); g.fillStyle = '#ffe08a'; g.fillRect(bx + 15, by + 6 + bob, 11, 1); [15, 20, 25].forEach(q => g.fillRect(bx + q, by + 4 + bob, 1, 2)); }
  });
};

// ---------- monsters and animals ----------
const BEAST = { boar: ['boar', 0], wolf: ['wolf', [['all', '#9a86d0']]], pig: ['boar', [['all', '#d09a78']]], hound: ['wolf', [['all', '#8a8478']]], cinder: ['wolf', [['all', '#d85a34']]], sow: ['boar', [['all', '#e0a88a']]] };
const rawMob = mobSprite; mobSprite = (m, f, sw) => {
  const t = MOBS[m.type], q = BEAST[m.type], n = t.px || (q && q[0]); if (!PX.on || !n) return rawMob(m, f, sw); const fr = t.px ? Math.abs(f) % 4 : f > 0 ? 4 + (f - 1) % 4 : -f % 4, R = m.rare ? [['all', '#f0c860']] : (q && q[1]) || t.tint || 0, k = 2;
  const c = rawSprite('M' + m.type + (m.rare ? 'r' : '') + fr, 46, 36, p => { p.shadow(22, 32, t.px ? 12 : 15, 4); cel(p.g, n, fr, 22, 33 - (t.fly ? 5 : 0), k, R || undefined); }); return c;
};

// ---------- rocks, plants, trees ----------
const STONE = { tin: '#9a8a74', iron: '#5c6474', dusk: '#6a5a94', star: '#4c8488', sun: '#b8a878' };
nodeSprite = (type, rich) => {
  const n = NODES[type], c = type === 'ghost' ? '#a8c4d8' : ITEMS[n.item].c, L = n.look, at = (g, s, x, y, R) => { const q = pxSheet(s, R); g.drawImage(q, 0, 0, q.fw, q.height, Math.round(x - q.fw / 2), y - q.height, q.fw, q.height); };
  if (L === 'tree') return pxSprite('N' + type + (rich ? 'r' : ''), 40, 82, 20, 79, g => { pxShadow(g, 20, 78, 13, 3); at(g, type === 'bark' ? 'asR' : 'asA', 20, 79, type === 'bark' ? [[25, 50, '#8a7c78']] : type === 'pbark' ? [['all', '#ece2c8']] : 0); if (rich) { g.fillStyle = '#ffe08a'; [[12, 14], [27, 22], [14, 44], [28, 52]].forEach(([x, y]) => { g.fillRect(x, y - 1, 1, 3); g.fillRect(x - 1, y, 3, 1); }); } });
  return pxSprite('N' + type + (rich ? 'r' : ''), 48, 40, 24, 36, g => {
    if (rich) { const q = g.createRadialGradient(24, 26, 1, 24, 26, 20); q.addColorStop(0, 'rgba(255,224,138,.6)'); q.addColorStop(1, 'rgba(255,224,138,0)'); g.fillStyle = q; g.fillRect(0, 0, 48, 40); }
    if (L === 'rock') {
      const R = [['all', STONE[type]]], v = [['grey', c]]; pxShadow(g, 25, 35, 17, 3); at(g, 'rkB', 26, 36, R); at(g, 'rkD', 12, 37, R); at(g, 'rkS', 36, 38, R); [['bitA', 20, 18], ['bitB', 26, 24], ['bitC', 19, 29], ['bitA', 31, 31], ['bitB', 11, 31], ['bitC', 36, 34], ['bitA', 28, 15]].forEach(([s, x, y]) => at(g, s, x, y, v));
      if (type === 'star' || type === 'dusk' || type === 'sun') { at(g, 'cryC', 39, 34, [[180, 250, c]]); at(g, 'cryB', 9, 28, [[180, 250, c]]); } g.fillStyle = '#fff'; [[19, 15], [27, 21], [32, 28]].forEach(([x, y]) => g.fillRect(x, y, 1, 1));
    } else if (type === 'ghost') { pxShadow(g, 24, 35, 12, 2); at(g, 'mshA', 25, 36, [[15, 50, c]]); at(g, 'mshS', 15, 37, [[15, 50, c]]); at(g, 'mshS', 35, 37, [[15, 50, c]]); at(g, 'mshB', 19, 30, [[15, 50, c]]); }
    else if (type === 'lily') { pxShadow(g, 24, 35, 13, 2); at(g, 'reed2', 24, 36, [['all', '#7ab0a0']]); [['f4', 24, 17], ['f4', 14, 24], ['f4', 34, 23], ['f4', 20, 30], ['f4', 31, 32]].forEach(([s, x, y]) => at(g, s, x, y, [['all', '#e6ecff']])); }
    else if (type === 'ember') { pxShadow(g, 24, 35, 11, 2); [['flB', 24, 34], ['flC', 15, 36], ['flC', 33, 36], ['flB', 29, 37]].forEach(([s, x, y]) => at(g, s, x, y, [[270, 330, c]])); }
    else { pxShadow(g, 24, 35, 14, 2); at(g, 'plA', 24, 36, [[60, 150, '#5a9a3a']]); [['f4', 24, 14], ['f4', 14, 21], ['f4', 34, 20]].forEach(([s, x, y]) => at(g, s, x, y)); at(g, 'plB', 24, 27, [[60, 150, c]]); }
  });
};
stumpSprite = look => pxSprite('S' + look, 48, 40, 24, 36, g => { const at = (s, x, y) => { const q = pxSheet(s); g.drawImage(q, 0, 0, q.fw, q.height, Math.round(x - q.fw / 2), y - q.height, q.fw, q.height); }; if (look === 'rock') { at('rkT', 19, 36); at('rkS', 29, 37); at('bitB', 23, 38); } if (look === 'herb') { at('g1', 21, 36); at('g1', 28, 37); } if (look === 'tree') { pxShadow(g, 24, 35, 7, 2); const q = pxSheet('stump'); g.drawImage(q, 0, 0, q.fw, q.height, 17, 22, 12, 15); } });

// ---------- scenery ----------
const cut = (n, R, k = U, sh = .34) => { const [, , w, h] = PACK[n], W = w * k + 6, H = h * k + 8; return [W, H, p => { if (!PX.on) return; if (sh) p.shadow(W / 2, H - 6, W * sh, 5); cel(p.g, n, 0, W / 2, H - 5, k, R); }]; };
Object.assign(PROPS, {
  tree: cut('trA'), tree2: cut('trB'), autumn: cut('trO'), red: cut('trR'), pine: cut('piG'), pine2: cut('piC'), sap: cut('sapA'), dead: cut('dead1'), dead2: cut('dead2'), bare: cut('trD'), veil: cut('piA', [[140, 220, '#5a4aa8']]), veil2: cut('piB', [[140, 220, '#43509a']]), vdead: cut('piD', [[0, 40, '#5a4a78']]),
  bush: cut('bushA'), bush2: cut('bushB'), bush3: cut('bushA', [[50, 140, '#a07c3a']]), vbush: cut('bushA', [[50, 140, '#5a4a9a']]), fern: cut('fern'), reed: cut('reed'), vfern: cut('fern', [[50, 140, '#4a6aa8']]), rock: cut('rkA', 0, U * .8), rock2: cut('rkC'), redrock: cut('brA', [[0, 60, '#b0603a']], U * 1.4), redrock2: cut('brB', [[0, 60, '#b0603a']], U * 1.2), moss: cut('rkA', [['all', '#5f8f86']]),
  shroom: [30, 32, p => { if (!PX.on) return; p.shadow(15, 27, 11, 3); p.glow(15, 14, 15, '#6affff', .4); cel(p.g, 'mshU', 0, 11, 27); cel(p.g, 'mshS', 0, 22, 28, U, [[15, 50, '#4ac8d8']]); }], shroom2: cut('mshR'), crystal: cut('cryA', [[180, 250, '#8a6af0']]), rack: [58, 50, p => { p.shadow(29, 45, 25, 4); [[8, 46, 13, 6], [50, 46, 45, 6]].forEach(q => { p.line(...q, 4.4, INK); p.line(...q, 2.8, '#7a5230'); }); p.line(7, 8, 51, 8, 4.4, INK); p.line(7, 8, 51, 8, 2.8, '#9a6a40'); p.poly([[16, 11], [42, 11], [45, 18], [40, 24], [44, 38], [33, 34], [29, 41], [25, 34], [14, 38], [18, 24], [13, 18]], '#b98a5a'); p.poly([[21, 15], [37, 15], [35, 28], [29, 33], [23, 28]], '#d0a474', .5); [[17, 10], [25, 10], [33, 10], [41, 10]].forEach(([x, y]) => p.line(x, 7, x, y + 3, 1.2, '#f0e4c8')); }], anvil: cut('anvil'), bench: cut('bench1'), alch: cut('alch'), cook: cut('cook'), fire: cut('fire'), furnace: cut('furn'), logs: cut('stk', 0, U * 1.4),
});


const EDGE = { town: [['tree', 'pine', 'autumn', 'tree2'], ['bush', 'bush2']], fields: [['pine', 'tree', 'pine2', 'tree2'], ['bush', 'bush2']], gorge: [['redrock', 'redrock2', 'redrock'], ['redrock2', 'bush3']], veil: [['veil', 'veil2', 'veil'], ['vbush', 'vfern']], stair: [['column', 'broken', 'moss'], ['moss', 'reed']], shore: [['pine2', 'tree2', 'bush2'], ['reed']], orchard: [['tree', 'autumn', 'red', 'pine'], ['bush', 'bush2']], fen: [['bare', 'dead2', 'pine2', 'tree2'], ['reed', 'fern']], moor: [['rock2', 'pine', 'pine2', 'dead'], ['rock2', 'fern', 'bush3']] };

// ---------- ground ----------
const SOIL = { town: ['tGrass', '#5c8a3c', 'tDirt', '#9a7a56'], fields: ['tGrass', '#6d963a', 'tDirt', '#b08a58'], gorge: ['tSand', '#b06a42', 'tDirt', '#c89460'], veil: ['tGrass', '#403c78', 'tDirt', '#6a5a8c'], stair: ['tCob', '#33706c', 'tCob', '#5f9088'], shore: ['tSand', '#d0b880', 'tDirt', '#b0905c'], orchard: ['tGrass', '#7a9a40', 'tDirt', '#a8845a'], fen: ['tGrass', '#526a40', 'tDirt', '#76704c'], moor: ['tGrass', '#868a62', 'tDirt', '#8c8270'], vault: ['tBrick', '#6a5a46'], candle: ['tBrick', '#64404c'] };
function tilePat(g, n, col, con = 1) { const s = pxSheet(n), c = mk(s.width * 3, s.height * 3), q = c.getContext('2d'); const t = mk(s.width, s.height), e = t.getContext('2d'); e.drawImage(s, 0, 0); const im = e.getImageData(0, 0, t.width, t.height), d = im.data, T = toRgb(col); let m = 0; for (let i = 0; i < d.length; i += 4) m += d[i] + d[i + 1] + d[i + 2]; m /= d.length / 4; for (let i = 0; i < d.length; i += 4) { const k = 1 + ((d[i] + d[i + 1] + d[i + 2]) / m - 1) * con; for (let j = 0; j < 3; j++) d[i + j] = T[j] * k; d[i + 3] = 255; } e.putImageData(im, 0, 0); q.imageSmoothingEnabled = false; q.drawImage(t, 0, 0, c.width, c.height); const p = g.createPattern(c, 'repeat'); p.setTransform(new DOMMatrix().scale(.5)); return p; }
const LITTER = { town: ['g1', 'g2', 'f1', 'f4', 'peb2', 'g1'], fields: ['f1', 'f4', 'peb2'], gorge: ['peb', 'peb2', 'rkT', 'peb2', 'stk'], veil: ['g1', 'g2', 'f3', 'mshS', 'peb2'], stair: ['peb', 'peb2', 'g1'], shore: ['peb', 'peb2', 'g3', 'stk', 'peb2'], orchard: ['g1', 'g2', 'f1', 'f3', 'f4', 'f1', 'g3', 'stk'], fen: ['g1', 'g2', 'g3', 'mshS', 'peb2', 'f3'], moor: ['g1', 'g3', 'peb', 'peb2', 'f2', 'g2'] };
const LTINT = { g1: '#b4e060', g2: '#a8d858', g3: '#a8d858' };
// Trodden, stony ground in front of a cave mouth.
function digGround(g, k) {
  const soil = toRgb(SOIL[k][3]), mix = c => { const s = toRgb(STONE[c.t]); return `rgb(${s.map((v, i) => Math.round(v * .38 + soil[i] * .62)).join(',')})`; };
  for (const c of DIGS[k] || []) { const r = seeded('dg' + k + c.x), P = []; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, q = .86 + r() * .26; P.push([c.x + Math.cos(a) * 205 * q, c.y + 62 + Math.sin(a) * 96 * q]); }
    const path = m => { g.beginPath(); P.forEach(([x, y], i) => { const X = c.x + (x - c.x) * m, Y = c.y + 62 + (y - c.y - 62) * m; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); }; g.save(); g.globalAlpha = .45; g.fillStyle = tilePat(g, 'tDirt', shade(mix(c), .85)); path(1.07); g.fill(); g.globalAlpha = 1; g.fillStyle = tilePat(g, 'tDirt', mix(c)); path(.94); g.fill(); g.restore();
    for (let i = 0; i < 26; i++) { const a = r() * 6.283, q = Math.sqrt(r()) * .9, x = c.x + Math.cos(a) * 200 * q, y = c.y + 62 + Math.sin(a) * 92 * q; cel(g, ['peb', 'peb2', 'rkT', 'peb2'][i % 4], 0, Math.round(x / U) * U, Math.round(y / U) * U, U, [['all', shade(mix(c), .8 + r() * .3)]]); } }
}
function litter(g, k, r) { digGround(g, k); const L = LITTER[k]; for (let i = 0; i < 80; i++) { const n = L[r() * L.length | 0], x = r() * ZW, y = 74 + r() * (ZH - 80); if (onRoad(k, x, y, 30) || inWater(k, x, y, 12) || (k === 'fields' && inWheat(x, y)) || (k === 'town' && Math.abs(x - 960) < 500 && Math.abs(y - 640) < 180)) continue; const R = LTINT[n] ? [[50, 150, k === 'veil' ? '#9a86f0' : k === 'stair' ? '#70d0b0' : LTINT[n]]] : k === 'gorge' && n !== 'stk' ? [['all', '#a8623c']] : n[0] === 'p' && (k === 'veil' || k === 'stair') ? [['all', k === 'veil' ? '#5e5890' : '#4a7c78']] : (k === 'hold' || k === 'frost') ? [['all', '#a9b7c8']] : k === 'veil' && n === 'mshS' ? [[15, 50, '#5ad0e0']] : undefined; cel(g, n, 0, Math.round(x / U) * U, Math.round(y / U) * U, U, R); } }

// ---------- small animals that mind their own business ----------
const CRITTERS = { town: ['bird', 'bird', 'bird', 'bunny'], fields: ['deer', 'deer', 'stag', 'bunny', 'bunny', 'bunny', 'fox', 'bird', 'bird'], gorge: ['fox', 'bird', 'bird'], veil: ['stag', 'fox', 'bunny'], stair: [], shore: ['bird', 'bird', 'bird', 'bunny'], orchard: ['deer', 'bunny', 'bunny', 'bird', 'fox', 'bird'], fen: ['fox', 'bird', 'bunny'], moor: ['stag', 'stag', 'deer', 'bird'] }, critC = {};
function critters(g, k, now, vis, L) {
  if (!PX.on || !CRITTERS[k]) return; const C = critC[k] || (critC[k] = (() => { const r = seeded('crit' + k); return CRITTERS[k].map(n => { for (let i = 0; i < 40; i++) { const x = 90 + r() * (ZW - 180), y = 110 + r() * (ZH - 170); if (!onRoad(k, x, y, 40) && !inWater(k, x, y, 50) && !(k === 'town' && Math.abs(x - 960) > 420)) return { n, x, y, p: r() * 9000, s: 8000 + r() * 6000 }; } return { n, x: 960, y: 660, p: r() * 9000, s: 9000 }; }); })());
  for (const c of C) { const t = ((now + c.p) % c.s) / c.s, a = t < .3 ? 0 : t < .5 ? (t - .3) / .2 : t < .8 ? 1 : 1 - (t - .8) / .2, go = (t >= .3 && t < .5) || t >= .8, x = c.x + (a - .5) * 56, y = c.y + Math.sin(a * 3.1) * 5; if (vis({ x, y })) L.push([y, () => { const f = go ? 4 + Math.floor(now / 110) % 4 : Math.floor(now / 260 + c.p) % 4, k = c.n === 'bird' ? 1.5 : 1.8; g.save(); g.translate(x, y); g.scale(t >= .8 ? -1 : 1, 1); g.fillStyle = 'rgba(8,4,14,.25)'; g.beginPath(); g.ellipse(0, -1, c.n === 'deer' || c.n === 'stag' ? 9 : 5, 2, 0, 0, 7); g.fill(); cel(g, c.n, f, 0, 0, k); g.restore(); }]); }
}

// Runs once every script on the page is there.
const whenLoaded = f => document.readyState === 'loading' ? addEventListener('DOMContentLoaded', () => f(), { once: true }) : f();
(() => { const S = [PACK_IMG, PACK_IMG2, PACK_IMG3, PACK_IMG4, PACK_IMG5, PACK_IMG6, PACK_IMG7, PACK_IMG8], I = S.map(() => new Image()); let left = S.length; const got = () => { if (--left) return; whenLoaded(() => { I.forEach((q, n) => { PX['img' + (n ? n + 1 : '')] = q; }); PX.on = true; if (typeof packReady === 'function') packReady(); if (typeof buildIcons === 'function') for (const k in wins) { const w = wins[k]; if (w.host) w.host._h = ''; } for (const q of [spriteCache, bgCache, propCache]) for (const k in q) delete q[k]; if (typeof figCache !== 'undefined') for (const k in figCache) delete figCache[k]; if (typeof miniCache !== 'undefined') for (const k in miniCache) delete miniCache[k]; if (typeof refresh === 'function' && typeof G !== 'undefined' && G) refresh(); }); }; I.forEach((q, n) => { q.onload = got; q.src = S[n]; }); })();
