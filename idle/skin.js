// Idle Hands - making your bot look the way you want: its colors, the bar it puts over the game, its mouse and its name.
// A scheme is [name, window, words, highlight, control bar].
const BSKINS = [['Windoze Gray', '#d4d0c8', '#000000', '#0a246a', '#46e0ff'], ['Midnight', '#23283a', '#dfe6f5', '#5a78d8', '#7aa0ff'], ['Terminal', '#0c140c', '#8cff88', '#1f6b2a', '#4aff6a'], ['Cherry', '#4a1820', '#ffe4dc', '#c83a3a', '#ff6a5a'], ['Bubblegum', '#f6c8dc', '#4a1030', '#c8307e', '#ff8ad0'],
  ['Deep Sea', '#123a44', '#d8f4f0', '#1f8a8a', '#3ae0c8'], ['Gold Leaf', '#e9dab6', '#2c2116', '#8a5a10', '#ffc83a'], ['Grape Soda', '#2c1f3c', '#eadcff', '#7a40c0', '#c08aff'], ['Traffic Cone', '#e8e4dc', '#241408', '#c84a08', '#ff9a2a']];
const SWATCH = ['#000000', '#404040', '#808080', '#c0c0c0', '#d4d0c8', '#ffffff', '#ff9ab0', '#ff6a5a', '#c83a3a', '#801818', '#4a1820', '#ffb46a', '#ff9a2a', '#c86a14', '#7a4414', '#ffe884', '#ffc83a', '#b08a10', '#c8ff7a', '#4aff6a', '#2a9a3a', '#14501e', '#0c140c', '#8affe0', '#3ae0c8', '#1f8a8a', '#123a44', '#46e0ff', '#7aa0ff', '#3a6ad8', '#0a246a', '#23283a', '#c08aff', '#7a40c0', '#2c1f3c', '#ff8ad0', '#c8307e', '#5a1040'];
const CURS = { arrow: ['Arrow', [[0, 0], [0, 12], [3, 9.4], [5, 14], [7, 13], [5, 8.6], [9, 8.6]]], claw: ['Claw', [[0, 0], [2, 7], [0, 6], [3, 12], [2, 13], [8, 14], [12, 9], [11, 4], [9, 8], [8, 2], [6, 7]]], cross: ['Cross hair', null], bolt: ['Lightning', [[0, 0], [2, 8], [5, 7], [5, 14], [11, 5], [7, 6], [8, 1]]], heart: ['Heart', [[0, 1], [3, -1], [5.5, 1.5], [8, -1], [11, 1], [11, 5], [5.5, 11], [0, 5]]], skull: ['Skull', [[1, 0], [10, 0], [12, 3], [12, 7], [9, 9], [9, 12], [2, 12], [2, 9], [-1, 7], [-1, 3]]] };
const STARTS = { none: 'Nothing', beep: 'One beep', fan: 'A small fanfare', modem: 'A modem', evil: 'Something evil', cat: 'A cat, more or less' }, BARSAY = 'HAS CONTROL';
const SKIN0 = { face: '#d4d0c8', ink: '#000000', sel: '#0a246a', bar: '#46e0ff', ic: '', say: BARSAY, cur: 'arrow', log: 1, line: 1, frame: 1, pulse: 1, snd: 'none', motto: '' }, skinOf = () => ({ ...SKIN0, ...(G && G.skin) }), setSkin = o => { G.skin = { ...(G.skin || {}), ...o }; wearSkin(); };
const rgbH = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hexOf = a => '#' + a.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join(''), blendH = (a, b, t) => { const p = rgbH(a), q = rgbH(b); return hexOf(p.map((v, i) => v + (q[i] - v) * t)); };
const lumH = h => { const [r, g, b] = rgbH(h).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; }, ratioH = (a, b) => { const p = lumH(a), q = lumH(b); return (Math.max(p, q) + .05) / (Math.min(p, q) + .05); };
// Words you can't read go black or white instead.
const readOn = (ink, bg) => ratioH(ink, bg) >= 3.6 ? ink : lumH(bg) > .2 ? '#000000' : '#ffffff';

// ---------- wearing it ----------
const isPlain = s => s.face === SKIN0.face && s.ink === SKIN0.ink && s.sel === SKIN0.sel;
function skinVars(s) {
  const lt = lumH(s.face) > .3, ink = readOn(s.ink, s.face), sel = s.sel, V = { face: s.face, ink, hi: blendH(s.face, '#ffffff', lt ? .75 : .22), lo: blendH(s.face, '#000000', .4), dk: blendH(s.face, '#000000', .72), sf: lt ? blendH(s.face, '#ffffff', .72) : blendH(s.face, '#000000', .3), cd: blendH(s.face, '#ffffff', lt ? .42 : .07), cur: blendH(s.face, sel, .3), sel, selk: readOn('#ffffff', sel), soft: blendH(ink, s.face, .28), good: lt ? '#1c6b2c' : '#7fe08f', warn: lt ? '#8a5200' : '#ffc05a', bad: lt ? '#b01818' : '#ff9a8a', t1: blendH(sel, '#000000', .25), t2: blendH(sel, '#ffffff', .35) };
  return V;
}
const skPic = s => (s.ic || '') + (s.pic || 0);
function wearSkin() {
  const s = skinOf(), w = wins.puppet; if (w) { const on = !isPlain(s), V = skinVars(s); w.el.classList.toggle('skd', on); for (const k in V) on ? w.el.style.setProperty('--' + k, V[k]) : w.el.style.removeProperty('--' + k); }
  const ic = skPic(s); if (wearSkin.ic !== ic) { wearSkin.ic = ic; delete iconCache.puppet; if (typeof buildIcons === 'function') buildIcons(); tasks(); } for (const k of ['puppet']) { const im = wins[k] && wins[k].el.querySelector('.tb img'), src = icon('puppet', 16).match(/src="([^"]+)/)[1]; if (im && im.src !== src) im.src = src; }
}
const PUP0 = ICONS.puppet;
{ const p0 = ICONS.puppet, B = { '#b8c4d4': 0, '#eef4fc': .55, '#7c8ca0': -.35, '#8c9cb4': -.18 }; ICONS.puppet = p => { const c = G && G.skin && G.skin.ic; if (G && G.skin && G.skin.pic > 0) return oPaint(p, G.skin.pic, c || '#3a6ad8'); if (!c) return p0(p); const q = Object.create(p); q.r = (x, y, w, h, k) => p.r(x, y, w, h, k in B ? B[k] < 0 ? blendH(c, '#000000', -B[k]) : blendH(c, '#ffffff', B[k]) : k); q.disc = (...a) => p.disc(...a); p0(q); }; }
{ const t0 = botTag; botTag = a => { const T = t0(a); if (!has('gather')) return { ...T, say: BARSAY, cur: 'arrow', log: 1, line: 1, frame: 1, pulse: 1 }; const s = skinOf(); return { ...T, c: (a && a.bcol) || s.bar, say: s.say || BARSAY, cur: s.cur, log: s.log, line: s.line, frame: s.frame, pulse: s.pulse }; }; }
function botCur(g, T, x, y) {
  const P = (CURS[T.cur] || CURS.arrow)[1]; if (!P) { for (const [c, w] of [['#000', 3], [T.c, 1.4]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, 6, 0, 7); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { g.moveTo(x + i * 3, y + j * 3); g.lineTo(x + i * 10, y + j * 10); } g.stroke(); } return; }
  g.beginPath(); P.forEach(([i, j], n) => g[n ? 'lineTo' : 'moveTo'](x + i, y + j)); g.closePath(); g.fillStyle = T.c; g.fill(); g.strokeStyle = '#000'; g.lineWidth = 1; g.stroke(); if (T.cur === 'skull') { g.fillStyle = '#000'; g.fillRect(x + 1.5, y + 4, 3, 3); g.fillRect(x + 6.5, y + 4, 3, 3); g.fillRect(x + 4, y + 9.5, 1, 2.5); g.fillRect(x + 6.5, y + 9.5, 1, 2.5); }
}
{ const o0 = openWin; openWin = (k, o) => { const w = o0(k, o); if (k === 'puppet') wearSkin(); return w; }; }
APPS.puppet.menus = ['File', 'View', 'Help']; { const T = Object.getOwnPropertyDescriptor(APPS.puppet, 'n').get; APPS.puppet.title = () => { const m = G && G.skin && G.skin.motto; return T() + (m ? ` - ${m}` : ''); }; }
const startSound = () => { const s = skinOf().snd, b = (f, d, t, v, w) => beep(f, d, t, v, w); if (s === 'beep') b(980, .1, 'square', .05); if (s === 'fan') [523, 659, 784, 1046].forEach((f, i) => b(f, .13, 'square', .045, i * .1)); if (s === 'modem') [1400, 2100, 980, 2400, 1180, 1800, 2225].forEach((f, i) => b(f, .11, i % 2 ? 'sawtooth' : 'square', .025, i * .1)); if (s === 'evil') [220, 208, 196, 131].forEach((f, i) => b(f, .24, 'sawtooth', .05, i * .2)); if (s === 'cat') [700, 860, 620].forEach((f, i) => b(f, .14, 'triangle', .09, i * .11)); };
{ const s0 = startBot; startBot = a => { const on = a.bot.on, e = s0(a); if (!e && !on && !ui.skip && has('gather')) startSound(); return e; }; }

// The colors themselves are picked in Tinkerbox (progs.js). A bar color of its own for one character is still set next to that character.
const skGet = k => k.startsWith('a:') ? (acc(k.slice(2)) || {}).bcol || skinOf().bar : skinOf()[k];
const skPut = (k, v) => { if (!/^#[0-9a-f]{6}$/i.test(v)) return; if (k.startsWith('a:')) { const a = acc(k.slice(2)); if (a) a.bcol = v; } else setSkin({ [k]: v }); };
listeners.push(t => { if (t === 'load' || t === 'start') setTimeout(wearSkin, 0); });
setInterval(() => { if (G && wearSkin.ic !== skPic(skinOf())) wearSkin(); document.querySelectorAll('.skg canvas').forEach(c => { const k = c.dataset.cur; if (c._k === k) return; c._k = k; const [q, col] = k.split('|'), g = c.getContext('2d'); g.clearRect(0, 0, 60, 48); g.save(); g.scale(2, 2); botCur(g, { cur: q, c: col }, 12, 9); g.restore(); }); }, 250);
Object.assign(A, { skc: x => { const [k, c] = x.split('|'); skPut(k, c); beep(900, .03, 'triangle', .05); }, skdef: x => { const a = acc(x.slice(2)); if (a) delete a.bcol; } });
C.skcol = (x, v) => skPut(x, v);
