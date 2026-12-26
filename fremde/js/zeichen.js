// Der Fremde am Main - the signs: ! and ? over people, and the arrow that shows the way. Drawn pixel by pixel, so they stay whole at any angle.
const ZBILD = {
  '!': ['..###..', '.#####.', '.#####.', '.#####.', '.#####.', '.#####.', '..###..', '..###..', '..###..', '...#...', '.......', '..###..', '.#####.', '.#####.', '..###..'],
  '?': ['..######..', '.########.', '####..####', '###....###', '###....###', '......####', '.....####.', '....####..', '....###...', '....###...', '..........', '....###...', '...#####..', '...#####..', '....###...'],
};
const ZGOLD = ['#fff6c0', '#ffdc4a', '#f2b21c', '#b8740c'], ZBLAU = ['#e6f6ff', '#8accff', '#3f94ea', '#1f5cae'], zeC = {};
// fills a shape given as a test per pixel: dark line round it, light from above left
function zeichne(w, h, drin, F) { const c = mk(w + 2, h + 2), g = c.getContext('2d'), d = (x, y) => x >= 0 && y >= 0 && x < w && y < h && drin(x, y); for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) { if (d(x, y)) { const k = y / h; g.fillStyle = !d(x - 1, y) || !d(x, y - 1) ? F[0] : !d(x + 1, y) || !d(x, y + 1) ? F[3] : F[k < .45 ? 1 : 2]; } else if (d(x - 1, y) || d(x + 1, y) || d(x, y - 1) || d(x, y + 1) || d(x - 1, y - 1) || d(x + 1, y - 1) || d(x - 1, y + 1) || d(x + 1, y + 1)) g.fillStyle = '#1c1008'; else continue; g.fillRect(x + 1, y + 1, 1, 1); } return c; }
const zeichenBild = (q, blau) => zeC[q + !!blau] || (zeC[q + !!blau] = zeichne(ZBILD[q][0].length, 15, (x, y) => ZBILD[q][y][x] === '#', blau ? ZBLAU : ZGOLD));
// the arrow, pointing down at 0; 8 directions, because only straight and diagonal lines stay clean in pixels
const PF = 17; function pfeilBild(a, blau) { const i = ((Math.round(a / Math.PI * 4) % 8) + 8) % 8, k = 'p' + i + !!blau; if (zeC[k]) return zeC[k]; const w = i * Math.PI / 4, co = Math.cos(w), si = Math.sin(w), m = (PF - 1) / 2; return zeC[k] = zeichne(PF, PF, (x, y) => { const X = x - m, Y = y - m, u = X * co + Y * si, v = -X * si + Y * co; return v >= -.6 ? Math.abs(u) <= 6.6 - v && v < 7.2 : Math.abs(u) <= 2.2 && v >= -6.6; }, blau ? ZBLAU : ZGOLD); }
mark = (g, q, x, y, now, blau) => { const c = zeichenBild(q, blau); g.drawImage(c, Math.round(x - c.width / 2), Math.round(y - c.height + 1 - Math.abs(Math.sin(now / 420)) * 3)); };
marks = (g, m, now) => {
  const an = []; if (!E.busy) for (const n of m.npcs) if (shown(n) && !schlaeft(n) && !n.feind) { const q = n.mark && n.mark(), s = q ? 0 : n.who && sagMark(n.who); if (q || s) { mark(g, q || s, n.x, n.y - (n === E.near ? 60 : 42), now, s); an.push(n); } }
  for (const T of goalSpots()) if (!imBild(T) || !an.some(n => Math.hypot(n.x - T.x, n.y - T.y) < 8)) pfeil(g, T, now);
};
// what the windows of the screen cover, in game pixels
const imBild = T => { const x = T.x - E.cam.x, y = T.y - (T.h ?? 48) - E.cam.y; return x > 10 + (E.rand || 0) / Z && x < VW - 10 && y > 8 && y < VH - 40 && !(x < 98 && y < 38) && !(x > VW - 94 && y < 108); };
pfeil = (g, T, now) => {
  const b = Math.round(Math.abs(Math.sin(now / 320)) * 4), malen = (x, y, a) => { const c = pfeilBild(a, T.sage); g.drawImage(c, Math.round(x - c.width / 2), Math.round(y - c.height / 2)); };
  if (imBild(T) || T.schwelle && T.x - E.cam.x > 10) { let y = T.y - (T.h ?? 48) - 6; if (!T.schwelle && Math.abs(S.x - T.x) < 16 && y > S.y - 46 && y < S.y + 6) y = S.y - 52; malen(T.x, y - b, 0); return; }
  const l = 16 + (E.rand || 0) / Z, x = T.x - E.cam.x, y = T.y - (T.h ?? 48) - E.cam.y, mx = clamp(S.x - E.cam.x, l, VW - 16), my = clamp(S.y - 18 - E.cam.y, 44, VH - 56), a = Math.atan2(y - my, x - mx), R = [l, 16, VW - 16, VH - 48], co = Math.cos(a), si = Math.sin(a);
  // out from the player until something is in the way: the edge, the health box, the small map, the goals
  let r = 34, px = mx, py = my; for (; r < 700; r += 2) { const u = mx + co * r, v = my + si * r; if (u < R[0] || u > R[2] || v < R[1] || v > R[3] || u < 104 && v < 44 || u > VW - 104 && v < 114) break; px = u; py = v; } const zu = Math.sin(now / 320) * 2; malen(px + co * zu + E.cam.x, py + si * zu + E.cam.y, a - Math.PI / 2);
};
