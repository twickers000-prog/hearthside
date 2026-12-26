// Der Fremde am Main - pictures from Gemini (kit/pack11.js) that take the place of things drawn in code, as soon as they are there.
PROPS.bildstock = { n: 'm_stock' };
for (const k of [...Object.keys(PROPS), 'rkA']) if (PACK['g_' + k]) PROPS[k] = { n: 'g_' + k };
if (PACK.g_kohl) PROPS.m_beet = cityArt(46, 18, g => { rc(g, 0, 8, 46, 9, '#4a3222'); rc(g, 1, 9, 44, 7, '#6a4a30'); for (let i = 0; i < 9; i++) rc(g, 3 + i * 5, 13 + i % 2 * 2, 2, 1, '#86603e'); const k = pxSheet('g_kohl'); for (let i = 0; i < 5; i++) g.drawImage(k, i * 9, 4 - i % 2); });
if (PACK.g_rkA) PROPS.rkB = cityArt(22, 18, g => { const s = pxSheet('g_rkA'); g.translate(22, 0); g.scale(-1, 1); g.drawImage(s, 0, 0, s.fw, s.height, 0, 0, 22, 18); }); // the small one, turned round
if (PACK.g_m_haut) PROPS.rack = { n: 'g_m_haut' };
if (PACK.t_schaf0) PROPS.schaf = { n: 't_schaf0' };
if (PACK.g_muehle) { const q = NEID.find(q => q[1] === 'muehle'); q[2] = 7; q[3] = 35; } // the stone face hangs between door and window
// the crane's tower stands at the right of its picture, the boom reaches out over the water
function muehleBauen() { for (const p of MAPS.wue.props) if (p[0] === 'm_kran') MAPS.wue.solids.push(PACK.g_m_kran ? [p[1], p[2] - 16, p[1] + 50, p[2]] : [p[1] - 24, p[2] - 16, p[1] + 36, p[2]]); if (!PACK.g_muehle) return; const h = MAPS.kitz.homes.find(q => q.id === 'muehle'); h.art = 'g_muehle'; h.flip = 0; h.R = undefined; h.win = []; }
// An animal, looking to the right (the cat sits when it is still). Says whether there was a picture for it.
function tierBild(g, art, x, y, f, mv, now) {
  if (!PACK['t_' + art + '0']) return false; const s2 = mv && Math.floor(now / 150) % 2, s = pxSheet('t_' + art + (mv && (s2 || art === 'katze') ? 1 : 0)); g.save(); g.translate(Math.round(x), Math.round(y) - (art === 'katze' && s2 ? 1 : 0)); g.scale(f < 0 ? -1 : 1, 1); const h = s.height - (art === 'ente' ? 4 : 0); g.drawImage(s, 0, 0, s.fw, h, -(s.fw >> 1), 1 - h, s.fw, h); g.restore(); return true; // a duck's feet are under water
}
// The mill wheel is painted as a full circle, turned, and then pressed narrow, because it stands at an angle to us. 48 steps, each made once.
const radC = [];
function radBild(g, X, Y, now) {
  if (!PACK.g_rad) return false; const i = Math.floor(now / 190) % 48; if (!radC[i]) { const s = pxSheet('g_rad'), R = Math.ceil(Math.max(s.fw, s.height) / 2) + 1, a = mk(R * 2, R * 2), q = a.getContext('2d'); q.imageSmoothingEnabled = false; q.translate(R, R); q.rotate(i / 48 * Math.PI * 2); q.drawImage(s, -s.fw / 2, -s.height / 2); const c = radC[i] = mk(Math.round(R * 1.3), R * 2), z = c.getContext('2d'); z.imageSmoothingEnabled = false; z.drawImage(a, 0, 0, c.width, c.height); }
  const c = radC[i]; g.drawImage(c, Math.round(X - c.width / 2), Math.round(Y - c.height / 2)); return true;
}
