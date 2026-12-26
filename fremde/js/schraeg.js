// Der Fremde am Main - houses drawn by Gemini that do not face the street: some show their long side, some stand at an angle with one corner towards you.
// b, d, dr, win, smoke as in HOUSE. schraeg: the wall foot is a slanted line, taken from the picture itself.
Object.assign(HOUSE, {
  h_lang: { b: [-67, 68], d: 44, dr: -41, win: [[42, 62], [4, 25], [42, 25]], smoke: [35, 133] }, h_gaube: { b: [-85, 87], d: 44, dr: 0, win: [[-59, 24], [60, 24], [-41, 58], [41, 58]] },
  h_tor: { b: [-67, 68], d: 44, dr: 40, win: [[-42, 62], [42, 62], [-42, 25], [-8, 25]] }, h_kram: { b: [-67, 68], d: 44, dr: -38, win: [[-41, 62], [41, 62], [-12, 21]] },
  h_stiege: { b: [-56, 56], d: 44, dr: 0, win: [[-36, 29]] }, h_stadel: { b: [-72, 72], d: 40, dr: -34, win: [] },
  h_s1: { b: [-63, 64], d: 50, dr: -2, schraeg: 1, win: [[-48, 36], [-30, 28], [24, 40], [48, 52]] }, h_s2: { b: [-62, 65], d: 50, dr: -2, schraeg: 1, win: [[-50, 34], [-33, 25], [14, 34]], smoke: [24, 147] },
  h_s3: { b: [-60, 60], d: 44, dr: 3, schraeg: 1, win: [[-38, 32]] }, h_s4: { b: [-60, 61], d: 50, dr: 37, schraeg: 1, win: [[-43, 48], [-1, 28]] },
  h_s5: { b: [-63, 63], d: 50, dr: 24, schraeg: 1, win: [[-47, 38], [-28, 29], [1, 29], [46, 51], [3, 91]] }, h_s6: { b: [-68, 67], d: 50, dr: 27, schraeg: 1, win: [] },
  h_erker: { b: [-63, 63], d: 50, dr: 0, schraeg: 1, win: [[-17, 49], [29, 72], [33, 44]] }, h_kaufm: { b: [-65, 65], d: 50, dr: -41, schraeg: 1, win: [[-30, 54], [2, 55], [25, 66]] },
  h_faerb: { b: [-60, 61], d: 50, dr: 2, schraeg: 1, win: [[-38, 31], [25, 40], [44, 49]] }, h_alt: { b: [-60, 64], d: 50, dr: -29, schraeg: 1, win: [[-45, 47], [-9, 30]] },
  h_winkel: { b: [-78, 79], d: 54, dr: -17, schraeg: 1, win: [[-65, 36], [-47, 29], [57, 33], [19, 59]] }, h_topf: { b: [-68, 68], d: 50, dr: 3, schraeg: 1, win: [[-52, 39], [-29, 29]], smoke: [-29, 139] },
  h_patriz: { b: [-42, 42], d: 44, dr: 0, win: [[-18, 60], [18, 60], [0, 93]] }, h_gruen: { b: [-74, 74], d: 46, dr: 0, win: [[-53, 58], [-29, 58], [29, 58], [53, 24]] }, h_turm: { b: [-59, 58], d: 46, dr: -38, win: [[4, 65], [33, 65], [4, 29]] },
  h_krumm: { b: [-34, 34], d: 42, dr: 10, win: [[-17, 56], [16, 56]] }, h_rosen: { b: [-66, 66], d: 40, dr: -17, win: [[-45, 21], [15, 21]] }, h_gerb: { b: [-63, 64], d: 44, dr: -36, win: [[26, 22]] },
});
const STREIF = 8; // width of one upright slice of a slanted house
// how high above the nearest corner the wall stands, for every column of the picture
function fuss(h) {
  if (h.fuss) return h.fuss; const c = housePic(h), w = c.width, H = c.height, D = c.getContext('2d').getImageData(0, 0, w, H).data, X = Math.round(h.x - w / 2), a = h.x0 - X, b = h.x1 - X, F = [];
  for (let x = 0; x < w; x++) { let y = H - 1; while (y > 0 && D[(y * w + x) * 4 + 3] < 128) y--; F.push(H - 1 - y); }
  for (let x = 0; x < w; x++) if (x < a) F[x] = F[a]; else if (x > b) F[x] = F[b]; // under the eaves
  return h.fuss = F;
}
// Doors. In a slanted wall the threshold lies higher up than the nearest corner of the house.
const istSchraeg = h => !!(HOUSE[h.art] && HOUSE[h.art].schraeg);
const tuerY = h => istSchraeg(h) ? h.y - fuss(h)[clamp(Math.round(h.x + h.dr - Math.round(h.x - housePic(h).width / 2)), 0, housePic(h).width - 1)] : h.y;
const tuerR = h => { const x = h.x + h.dr, y = tuerY(h); return istSchraeg(h) ? [x - 9, y - 6, x + 9, y + 8] : [x - 9, y - 3, x + 9, y + 3]; };
const tuerVor = h => tuerY(h) + (istSchraeg(h) ? 21 : 14); // where you stand when you come out
// Every house you can enter has a way to its door: from the threshold to the nearest spot on a street or a square that can be reached in a straight line.
function hauswege() {
  for (const id in MAPS) {
    const m = MAPS[id]; if (m.inside || m.grid || !(m.roads || []).length) continue; const neu = [], Z = [];
    for (const p of m.roads) for (let i = 1; i < p.pts.length; i++) { const [a, b] = [p.pts[i - 1], p.pts[i]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 8); for (let k = 0; k <= n; k++) Z.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, p.w / 2, p.stone]); }
    for (const [cx, cy, a, b] of m.squares || []) for (let t = 0; t < 6.28; t += .1) Z.push([cx + Math.cos(t) * a * .86, cy + Math.sin(t) * b * .86, 6, 1]);
    for (const h of m.homes) {
      if (!h.to || !istSchraeg(h)) continue; const x = h.x + h.dr, y = tuerY(h) + 12; let best = null, bd = 260;
      for (const z of Z) { const d = Math.hypot(z[0] - x, z[1] - y) + (z[1] < y ? (y - z[1]) * .8 : 0); if (d >= bd) continue; const n = Math.ceil(d / 6); let ok = 1; for (let k = 1; k < n && ok; k++) if (!free(m, x + (z[0] - x) * k / n, y + 6 + (z[1] - y - 6) * k / n)) ok = 0; if (ok) { bd = d; best = z; } }
      if (best && bd > best[2]) neu.push({ pts: [[x, y - 6], [x + (best[0] - x) * .45, y + (best[1] - y) * .55 + 3], [best[0], best[1]]], w: 20, stone: best[3] });
    }
    m.roads.push(...neu);
  }
}
function schraegWand(h) { // the ground plan is a slanted block: its far side runs parallel to its near side
  const F = fuss(h), X = Math.round(h.x - housePic(h).width / 2), a = h.x0 - X, b = h.x1 - X, n = F.indexOf(Math.min(...F.slice(a, b)), a), l = F[a], r = F[b], bx = a + b - n, S = [];
  for (let x = a; x < b; x += STREIF) { const e = Math.min(b, x + STREIF), m = (x + e) / 2, back = m < bx ? l + r * (m - a) / (bx - a) : r + l * (b - m) / (b - bx), f = (F[x] + F[Math.min(e, b)]) / 2; S.push([X + x, h.y - Math.max(back, f + 10), X + e, h.y - f]); }
  return S;
}
function schraegMalen(g, L, h, c, X, now, lit, dark) {
  const F = fuss(h), hinter = S.x > X && S.x < X + c.width && S.y < h.y - F[clamp(Math.round(S.x - X), 0, c.width - 1)] - 6 && S.y > h.y - c.height;
  for (let x = 0; x < c.width; x += STREIF) { const w = Math.min(STREIF, c.width - x), f = F[Math.min(c.width - 1, x + (w >> 1))]; L.push([h.y - f, () => { g.fillStyle = 'rgba(8,4,14,.24)'; if (X + x >= h.x0 - 3 && X + x < h.x1 + 4) for (let i = 0; i < w; i += 2) g.fillRect(X + x + i, h.y - F[x + i], 2, 3); if (hinter) g.globalAlpha = .45; g.drawImage(c, x, 0, w, c.height, X + x, h.y - c.height + 1, w, c.height); g.globalAlpha = 1; }]); }
  if (lit) for (const q of h.win) L.push([h.y - F[clamp(Math.round(h.x + q[0] - X), 0, c.width - 1)] + .5, () => { g.globalAlpha = .5 * Math.min(1, dark * 1.3); g.fillStyle = '#ffb84a'; g.fillRect(h.x + q[0] - 4, h.y - q[1] - 5, 8, 10); g.globalAlpha = 1; }]);
  if (h.smoke) L.push([h.y, () => smoke(g, h.x + h.smoke[0], h.y - h.smoke[1], now, h.x % 7)]);
}
