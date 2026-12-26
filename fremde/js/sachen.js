// Der Fremde am Main - every thing in one hand: the last old pictures give way to the painted set.
Object.assign(ICO, {
  t_rot: { n: 'i_heiltrank' }, t_blau: TINT('i_heiltrank', '#7a86e8'), t_gelb: TINT('i_heiltrank', '#f0d060'), t_gruen: TINT('i_heiltrank', '#6ac070'), langschwert: TINT('i_schwert', '#b8d0f0'), leder: TINT('i_tuch', '#a8703e'),
  streithammer: TINT('i_hammer', '#a9b4c4'), wassereimer: { n: 'i_eimer' }, eier: { n: 'i_ei' }, wetzstein: { n: 'i_wetz' }, pfeffer: TINT('i_sack', '#8a7466'), pilgerhut: { n: 'i_hut' }, schleier: { n: 'i_tuch' }, hadeltuch: { n: 'i_tuch' }, krone: { n: 'i_koenigsreif' }, becher: { n: 'i_silberbecher' }, truhe: { n: 'i_kiste' },
  m_char: { n: 'i_helm' }, m_tal: { n: 'i_k_schwerter' }, m_wort: { n: 'i_feder' }, m_quest: { n: 'i_schriftrolle' }, m_karte: 'karteneu', fass: 'f_fass', m_bag: { n: 'i_sack' }, m_menu: { n: 'i_schluessel' }, m_buch: 'buchneu', buch: 'buchneu',
});
delete DRAWN.m_buch;
DRAWN.buchneu = g => {
  g.canvas.width = g.canvas.height = 48; const P = (L, c) => { g.fillStyle = c; g.beginPath(); L.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
  P([[9, 6], [33, 3], [42, 35], [43, 41], [17, 46], [13, 42], [5, 11]], '#1c1008'); P([[17, 40], [40, 35], [41, 39], [18, 44]], '#e8d6a8'); P([[18, 41], [40, 36.5], [40, 37.5], [18, 42]], '#b59a66'); P([[11, 8], [32, 5], [40, 34], [17, 39]], '#8a2f22'); P([[11, 8], [15, 7.5], [21, 38], [17, 39]], '#5f1c14'); P([[15, 7.5], [32, 5], [32.4, 6.6], [15.4, 9.2]], '#b8503a'); P([[7, 11], [11, 8], [17, 39], [16, 43], [14, 41]], '#6e241a');
  for (const [x, y] of [[17, 9], [29.5, 7.2], [35.5, 31], [22.5, 34]]) { P([[x - 1, y], [x + 2, y - 1], [x + 3, y + 2], [x, y + 3]], '#e0b04a'); } P([[25, 15], [30, 20], [27.5, 27], [22, 22]], '#1c1008'); P([[25, 16.6], [28.6, 20.2], [27, 25.2], [23.3, 21.6]], '#e0b04a'); P([[25, 16.6], [28.6, 20.2], [26, 21]], '#ffe9a0'); P([[37, 19], [40, 18], [42, 24], [38.5, 25]], '#e0b04a');
};
DRAWN.karteneu = g => {
  g.canvas.width = g.canvas.height = 48; const P = (L, c) => { g.fillStyle = c; g.beginPath(); L.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
  P([[3, 9], [16, 5], [32, 10], [45, 5], [45, 38], [32, 43], [16, 38], [3, 43]], '#1c1008'); P([[5, 11], [16, 7.5], [16, 35.5], [5, 39.5]], '#ecd9a6'); P([[16, 7.5], [32, 12.5], [32, 40], [16, 35.5]], '#cfb478'); P([[32, 12.5], [43, 8], [43, 36], [32, 40]], '#ecd9a6');
  P([[5, 25], [16, 20], [32, 29], [43, 23], [43, 28], [32, 34], [16, 25], [5, 30]], '#5f93a8'); for (const [x, y] of [[8, 35], [12, 31.5], [17, 30], [22, 27], [25, 22], [29, 19]]) { g.fillStyle = '#a8281c'; g.fillRect(x, y, 3, 2.4); } for (const [a, b] of [[-3.5, -3.5], [3.5, -3.5]]) { g.strokeStyle = '#a8281c'; g.lineWidth = 3; g.beginPath(); g.moveTo(37 + a, 16 + b); g.lineTo(37 - a, 16 - b); g.stroke(); } P([[8, 16], [11, 12], [14, 16]], '#6f7f45'); P([[7, 21], [10, 16], [13, 21]], '#56683a');
};
for (const k in icoC) delete icoC[k]; for (const k in urlC) delete urlC[k];
ICO.kater = TINT('t_katze0', '#34303e');
// A browser short of memory may throw a finished picture away. Then the ground would be black: look now and then, and paint it again.
const prC = mk(8, 8), prG = prC.getContext('2d', { willReadFrequently: true }); let prN = 0;
const leer = c => { prG.clearRect(0, 0, 8, 8); prG.drawImage(c, 0, 0, 8, 8); const d = prG.getImageData(0, 0, 8, 8).data; for (let i = 3; i < 256; i += 4) if (d[i]) return false; return true; };
function bilderPruefen() { const m = E.m; if (!m || !m.img || prN > 6) return; if (leer(m.img)) { prN++; m.mini = m.karte = null; m.img = m.grid ? paintHoehle(m) : m.inside ? paintRoom(m) : paintGround(m); } else if (m.mini && leer(m.mini)) { prN++; m.mini = null; } else if (m.karte && leer(m.karte)) { prN++; m.karte = null; } else prN = 0; }
setInterval(bilderPruefen, 1500);
