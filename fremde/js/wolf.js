// Der Fremde am Main - a wolf, drawn for this game: 36 by 22, four pictures standing, four walking.
const WOLF = [
  '..........................K...K.....',
  '.........................KaK.KaK....',
  '.........................KabKabK....',
  '...................KKKKKKaabbbbKK...',
  '......KKKKKKKKKKKKKaaaaaaabbebbbbKK.',
  '....KKaaaaaaaaaaaaaaaaaaabbbbbbbbcnK',
  '..KKaaaaaaabbbbbbaaaaaaabbbbbbcccKK.',
  '.KaaaaabbbbbbbbbbbbbaaaabbbbccKKK...',
  'KaaabbbbbbbbbbbbbbbbbbbabbccKK......',
  'KabbKKbbbbbbbbbbbbbbbbbbbbcK........',
  'KabK.KbbbbbbbcccccbbbbbbbcK.........',
  'KcK..KbbbbKKKccccccKbbbbbK..........',
  '.K...KbbbK...KKKKKK..KbbbK..........'];
const wolfC = {};
function wolfBlatt(R) {
  const all = R && R[0] && R[0][0] === 'all' ? R[0][1] : '', key = all || 'x'; if (wolfC[key]) return wolfC[key]; const c = mk(36 * 8, 22), g = c.getContext('2d'), P = all ? { K: shade(all, .3), a: shade(all, .6), b: shade(all, .85), c: all, e: '#fff', n: shade(all, .3) } : { K: '#1c161c', a: '#48444a', b: '#77706a', c: '#b4a996', e: '#f0c040', n: '#1c161c' };
  for (let f = 0; f < 8; f++) {
    const X = f * 36, go = f > 3, y0 = go ? [0, 1, 0, 1][f - 4] : f === 2 ? 1 : 0, sw = go ? [[-3, 2], [-1, 0], [2, -3], [0, -1]][f - 4] : [0, 0];
    // legs: the far pair darker and behind the body
    const bein = (x, d, c1, hoch) => { for (let i = 0; i < 8; i++) { const q = X + x + Math.round(d * i / 7), y = 12 + i; if (y > 20 - hoch) break; rc(g, q - 1, y, 5, 1, P.K); rc(g, q, y, 3, 1, c1); } const q = X + x + d; rc(g, q - 1, 19 - hoch, 6, 2, P.K); rc(g, q, 19 - hoch, 4, 1, c1); };
    bein(9, sw[1], P.a, go && f === 5 ? 1 : 0); bein(18, sw[0], P.a, go && f === 7 ? 1 : 0); bein(6, sw[0], P.b, go && f === 7 ? 1 : 0); bein(22, sw[1], P.b, go && f === 5 ? 1 : 0);
    WOLF.forEach((row, y) => [...row].forEach((q, x) => { if (P[q]) rc(g, X + x, y + (x > 18 || !go ? y0 : 0), 1, 1, P[q]); }));
  }
  c.fw = 36; return wolfC[key] = c;
}
const tierBlatt = (n, R) => n === 'wolf' ? wolfBlatt(R) : n === 'eule' ? eulenBlatt() : n === 'wurm' ? wurmBlatt() : pxSheet(n, R);
