// Der Fremde am Main - the rooms in the same hand as the houses outside: painted furniture, ox-red timber, limewash, oak and limestone.
// Every piece takes the place of the older one with the same name in MOEBEL, so the lists of rooms stay as they are.
const TUCHROT = (r, g, b) => r > 70 && r > g * 1.7 && r > b * 1.5;
// a picture from the pack at its own size; T: red cloth takes the colour of the house
function stueck(n, T, spiegeln) {
  const s = pxSheet(n), w = s.fw || s.width, c = mk(w, s.height), g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false; if (spiegeln) { g.translate(w, 0); g.scale(-1, 1); } g.drawImage(s, 0, 0, w, s.height, 0, 0, w, s.height); if (!T || T === ROT) return c;
  const d = g.getImageData(0, 0, w, s.height), p = d.data, z = [1, 3, 5].map(i => parseInt(T.slice(i, i + 2), 16)); for (let i = 0; i < p.length; i += 4) if (p[i + 3] && TUCHROT(p[i], p[i + 1], p[i + 2])) { const k = p[i] / 150; for (let j = 0; j < 3; j++) p[i + j] = Math.min(255, z[j] * k + 4); } g.putImageData(d, 0, 0); return c;
}
// old name: [picture, how deep it stands, 1 flat on the floor or 2 on the wall, cloth takes the colour of the house, turned round]
const NEUBAU = {
  tisch: ['f_tischlein', 13], tischB: ['tlong', 24], tischK: ['f_tischlein', 13], tafel: ['tlong', 24], tafelL: ['f_tafel', 14], bank: ['f_bank', 7], hocker: ['f_hocker', 5], truhe: ['f_truhe', 11], schrank: ['f_schrank', 11], bett: ['bed1', 38, 0, 1], bettB: ['f_bettH', 40, 0, 1],
  ofen: ['oven', 15], herd: ['hearth2', 14], backofen: ['f_ofenB', 18], esse: ['forg', 16], balg: ['bell', 9], amboss: ['anvT', 11], trog: ['f_trog', 11], werkbank: ['werkbank', 15], fass: ['f_fass', 10], fassL: ['weinfass', 14], sack: ['f_saecke', 10], korb: ['f_apfel', 8], kiste: ['g_crate', 9],
  regal: ['kregal', 9], brotreg: ['f_brot', 9], buecher: ['regal', 9], pult: ['desk', 13], theke: ['theke', 15], daube: ['f_daube', 10], spinnrad: ['f_spinnr', 9], webstuhl: ['f_webst', 14], krauttisch: ['f_kraut', 12], kessel: ['f_kessel', 12], altar: ['altar', 14], kbank: ['bnch', 9], kerze: ['f_leucht', 6], saeule: ['f_saeule', 11], taufe: ['f_taufe', 12], waffen: ['f_waffen', 9],
  matte: ['f_matte', 0, 1, 1], stroh: ['f_stroh', 0, 1], fenster: ['f_fens', 0, 2], fensterK: ['f_fensK', 0, 2], brett: ['f_brett', 0, 2], haken: ['f_brett', 0, 2], kreuzW: ['f_kreuz', 0, 2], kraeuterW: ['f_kraeut', 0, 2], werkzeugW: ['f_werkz', 0, 2], wappenW: ['f_wapp', 0, 2], tuchW: ['f_tepp', 0, 2, 1], tafelW: ['f_brett', 0, 2],
  scheibe: ['f_scheib', 12], topfreg: ['f_topfr', 9], apoth: ['f_apoth', 10], schuhreg: ['f_schuh', 9], kelter: ['f_kelter', 16], bottich: ['f_kuepe', 15], tuchW2: ['f_leine', 0, 2], netzW: ['f_netz', 0, 2], rueben: ['f_rueb', 10], zuber: ['f_zuber', 16], mahlwerk: ['f_muehl', 16], lesepult: ['f_pult', 9],
};
for (const k in NEUBAU) { const [n, d, art, tuch, um] = NEUBAU[k]; if (PACK[n]) MOEBEL[k] = [PACK[n][2], PACK[n][3], d, (g, T) => g.drawImage(stueck(n, tuch ? T : 0, um), 0, 0), art]; }
// the runner in a church: a carpet turned round, its middle laid on again and again
const laeufer = H => [PACK.f_matte[3], H, 0, (g, T) => { const s = stueck('f_matte', T), w = s.width, h = s.height, e = 9, L = w - 2 * e; const teil = (a, b, y) => { g.save(); g.translate(h, y); g.rotate(Math.PI / 2); g.drawImage(s, a, 0, b, h, 0, 0, b, h); g.restore(); }; teil(0, e, 0); for (let y = e; y < H - e; y += L) teil(e, Math.min(L, H - e - y), y); teil(w - e, e, H - e); }, 1];
if (PACK.f_matte) { MOEBEL.laeufer = laeufer(150); MOEBEL.laeuferL = laeufer(238); }
// where the light of each fire sits, and nothing flickers twice: the flames are in the pictures now
Object.assign(FIRES, { ofen: [0, 14, '#ff8a2a'], herd: [0, 16, '#ff9a3a'], backofen: [0, 28, '#ff8a2a'], esse: [0, 26, '#ff7a2a'], kessel: [0, 8, '#ff9a3a'], altar: [0, 36, '#ffd76a'], kerze: [0, 36, '#ffd76a'], tisch: [-6, 30, '#ffd76a'], tischK: [-6, 30, '#ffd76a'] }); delete FIRES.tafel; delete FIRES.theke;
Object.assign(FLACKERT, { herd: 1, kessel: 1 }); delete FLACKERT.esse;

// ---------- walls and floors ----------
// A tile laid mirrored next to itself, so that no seam shows.
const legC = {}; function gelegt(n, g) { const c = legC[n] || (legC[n] = (() => { const s = pxSheet(n), w = s.fw || s.width, h = s.height, c = mk(w * 2, h * 2), q = c.getContext('2d'); q.imageSmoothingEnabled = false; for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { q.setTransform(x ? -1 : 1, 0, 0, y ? -1 : 1, x ? 2 * w : 0, y ? 2 * h : 0); q.drawImage(s, 0, 0, w, h, 0, 0, w, h); } return c; })()); return g.createPattern(c, 'repeat'); }
const BALK = ['#4b211d', '#6d302a', '#8a4137', '#a5574a'], BRUCH = ['#7a6a4e', '#a8946c', '#c9b68c', '#dfcfa8'];
if (PACK.w_fach) {
  wandMalen = (g, N, art, id) => { const n = art === 'stein' ? 'w_stein' : art === 'bohlen' ? 'w_bohlen' : 'w_fach', w = PACK[n][2], h = PACK[n][3]; g.save(); if (n === 'w_fach') { const k = Math.max(1, Math.round(N / w)), b = N / k, s = pxSheet(n); // whole fields only: the posts stand at even distances, the plaster between them gives way
      const P = 13; for (let i = 0; i < k; i++) { const x0 = Math.round(i * b), x1 = Math.round((i + 1) * b), W = x1 - x0; if (Math.abs(W - w) < 2) g.drawImage(s, 0, 0, w, h, x0, WH - h, w, h); else { const m = w >> 1, l = Math.min(m, W >> 1), r = Math.min(w - m, W - l); g.drawImage(s, m, 0, 4, h, x0 + l - 1, WH - h, Math.max(4, W - l - r + 2), h); g.drawImage(s, 0, 0, l, h, x0, WH - h, l, h); g.drawImage(s, w - r, 0, r, h, x1 - r, WH - h, r, h); } } }
    else { g.fillStyle = gelegt(n, g); g.translate(0, WH - h); g.fillRect(0, -(WH - h), N, WH); } g.restore();
    const K = art === 'stein' ? BRUCH : art === 'bohlen' ? HOLZ : BALK; rc(g, 0, 5, N, 7, OUT); rc(g, 0, 5, N, 6, K[1]); rc(g, 0, 5, N, 2, K[2]); rc(g, 0, 11, N, 5, 'rgba(20,10,16,.22)'); rc(g, 0, WH - 5, N, 5, OUT); rc(g, 0, WH - 5, N, 4, K[1]); rc(g, 0, WH - 5, N, 1, K[3]); };
  bodenMalen = (g, N, D, art, id) => { g.save(); g.fillStyle = gelegt(art === 'stein' ? 'b_stein' : art === 'lehm' ? 'b_lehm' : 'b_diele', g); const v = Math.floor(seeded(id + 'v')() * 100); g.translate(-v, WH); g.fillRect(v, 0, N, D); g.restore(); rc(g, 0, WH, N, D, art === 'stein' ? 'rgba(52,34,30,.2)' : 'rgba(44,22,18,.2)'); };
  trennMalen = (g, p) => { const x = Math.round(p.x - 4), y = Math.round(p.y); rc(g, x, y - WH - p.L + 6, 8, p.L + WH - 6, OUT); rc(g, x + 1, y - WH - p.L + 6, 6, p.L, BALK[1]); rc(g, x + 1, y - WH - p.L + 6, 2, p.L, BALK[3]); rc(g, x + 1, y - WH + 6, 6, WH - 7, '#e4d6b4'); rc(g, x + 1, y - WH + 6, 6, 5, BALK[1]); rc(g, x + 1, y - (WH >> 1), 6, 4, BALK[1]); rc(g, x + 1, y - 6, 6, 5, BALK[1]); rc(g, x + 5, y - WH + 11, 2, WH - 17, 'rgba(60,30,24,.28)'); };
}
// the frame of the room: the thick outer walls, seen from above
const RAHMF = R => R.wand === 'stein' || R.boden === 'stein' && R.wand !== 'bohlen' ? [BRUCH[3], BRUCH[2], BRUCH[0]] : R.wand === 'bohlen' ? [HOLZ[3], HOLZ[2], HOLZ[0]] : [BALK[3], BALK[2], BALK[0]];
paintRoom = m => {
  const { N, D, room: R, tx } = m, c = mk(m.w, m.h), g = c.getContext('2d'), Y = WH + D, K = RAHMF(R); g.imageSmoothingEnabled = false; rc(g, 0, 0, m.w, Y + 1, OUT); g.save(); g.translate(1, 0); g.beginPath(); g.rect(0, 0, N, Y); g.clip(); bodenMalen(g, N, D, R.boden, m.id); wandMalen(g, N, R.wand, m.id); for (let i = 0; i < 4; i++) rc(g, 0, WH + i * 3, N, 3, `rgba(30,14,16,${.3 - i * .07})`); g.restore();
  for (const p of m.pcs) if (p.flach) g.drawImage(furn(p.t, p.T), Math.round(p.x - p.w / 2), Math.round(p.y - MOEBEL[p.t][1])); for (const p of m.pcs) if (p.wall) { const f = furn(p.t, p.T), x = Math.round(p.x - p.w / 2), y = Math.round(clamp(p.y - f.height, 13, WH - 7 - f.height)); g.save(); g.shadowColor = 'rgba(30,12,10,.45)'; g.shadowOffsetX = 2; g.shadowOffsetY = 2; g.drawImage(f, x, y); g.restore(); }
  for (const x of [0, N - 5]) { rc(g, x + 1, 0, 6, Y, K[1]); rc(g, x + 1, 0, 2, Y, K[0]); rc(g, x + 5, 0, 1, Y, K[2]); rc(g, x ? x : x + 7, 6, 1, Y, OUT); } rc(g, 1, 0, N, 6, K[1]); rc(g, 1, 0, N, 2, K[0]); rc(g, 1, 5, N, 1, OUT); rc(g, 8, WH, 4, D, 'rgba(30,12,14,.24)');
  rc(g, 0, Y, N + 2, 12, OUT); rc(g, 1, Y + 1, N, 7, K[1]); rc(g, 1, Y + 1, N, 2, K[0]); rc(g, 1, Y + 8, N, 3, K[2]); rc(g, tx - 15, Y, 30, 12, OUT); rc(g, tx - 13, Y - 1, 26, 13, BRUCH[2]); rc(g, tx - 13, Y - 1, 26, 2, BRUCH[3]); rc(g, tx - 13, Y + 6, 26, 1, BRUCH[0]); return c;
};
// ---------- what you see round the room: the street you came from, in the dark ----------
function merkeDraussen() { if (!E.m || E.m.inside || !S.name) return; const c = E.vor || (E.vor = mk(cv.width, cv.height)); if (c.width !== cv.width || c.height !== cv.height) { c.width = cv.width; c.height = cv.height; } c.getContext('2d').drawImage(cv, 0, 0); E.vorAn = 1; }
// ---------- order in the rooms, by rule ----------
// The long table has its own bench. Things on the wall hang where nothing stands in front of them, or not at all.
function aufraeumen() {
  for (const k of ['faerb', 'badstube', 'netz']) STUBEN[k].f = STUBEN[k].f.map(p => p[0] === 'korb' ? ['fass', p[1], p[2] + 2] : p);
  for (const id in STUBEN) {
    const R = STUBEN[id], N = R.w, lang = R.f.filter(p => p[0] === 'tafel' || p[0] === 'tischB'); R.f = R.f.filter(p => !(/^(bank|hocker)$/.test(p[0]) && lang.some(t => Math.abs(t[1] - p[1]) < 46 && p[2] - t[2] > 0 && p[2] - t[2] < 26)));
    // on the floor: off the walls, off each other; of two sacks or barrels that do not fit side by side, one goes
    if (id === 'dom') R.f = R.f.filter(p => p[0] !== 'laeufer' || p[2] > 200).map(p => p[0] === 'laeufer' ? ['laeuferL', p[1], p[2]] : p);
    if (id === 'cooper') R.f = R.f.map(p => p[0] === 'stroh' ? ['stroh', -20, 130] : p);
    const fest = p => !MOEBEL[p[0]][4], rand = p => { const g = N / 2 - 8 - MOEBEL[p[0]][0] / 2; if (MOEBEL[p[0]][4] !== 2) p[1] = clamp(p[1], -g, g); }, klein = /^(sack|fass|korb|hocker|kiste|truhe|balg)$/; R.f = R.f.map(p => [...p]); R.f.forEach(rand);
    for (let n = 0; n < 6; n++) for (const p of R.f) if (fest(p)) for (const q of [...R.f, ...(R.trenn || []).map(t => ['trenn', t[0], t[1]])]) { if (q === p || q[0] !== 'trenn' && !fest(q)) continue; const W = q[0] === 'trenn' ? 8 : MOEBEL[q[0]][0], T = q[0] === 'trenn' ? q[2] : MOEBEL[q[0]][2], ox = (W + MOEBEL[p[0]][0]) / 2 + 1 - Math.abs(p[1] - q[1]), oy = Math.min(p[2], q[2]) - Math.max(p[2] - MOEBEL[p[0]][2], q[2] - T); if (ox <= 0 || oy <= 0) continue; if (q[0] === p[0] && klein.test(p[0]) && n > 1) { q.weg = 1; continue; } const v = q[0] !== 'trenn' && klein.test(q[0]) && !klein.test(p[0]) ? q : p, a = v === p ? q : p; v[1] += (v[1] >= a[1] ? 1 : -1) * ox; rand(v); }
    R.f = R.f.filter(p => !p.weg);
    const steht = [], haengt = [], frei = (x, w, y0, y1, L) => x - w / 2 > -N / 2 + 9 && x + w / 2 < N / 2 - 9 && !L.some(q => x + w / 2 + 2 > q[0] && x - w / 2 - 2 < q[1] && y1 > q[2] && y0 < q[3]);
    for (const [t, x, y] of R.f) { const M = MOEBEL[t]; if (!M[4]) steht.push([x - M[0] / 2, x + M[0] / 2, WH + y - M[1], WH + y]); } for (const [x] of R.trenn || []) steht.push([x - 5, x + 5, 0, WH]);
    R.f = R.f.filter(p => { const M = MOEBEL[p[0]]; if (M[4] !== 2) return true; const y0 = clamp(WH - p[2] + 14 - M[1], 13, WH - 7 - M[1]), L = [...steht, ...haengt]; for (let d = 0; d < 90; d += 2) for (const s of [1, -1]) if (frei(p[1] + d * s, M[0], y0, y0 + M[1], L)) { p[1] += d * s; haengt.push([p[1] - M[0] / 2, p[1] + M[0] / 2, y0, y0 + M[1]]); return true; } return false; });
  }
}
if (PACK.f_matte) aufraeumen();
