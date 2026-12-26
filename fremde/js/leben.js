// Der Fremde am Main - how the town lives: work, evenings at the inn, sleep. And what you can do while nobody is looking.
Object.assign(PEOPLE, {
  ratsherr: { n: 'Ratsherr Wolfram', r: ['Ratsherr', 'town councillor'], pi: .74, look: { o: 'coat', c: '#7a2f3a', d: '#c8a03c', h: 'short', k: '#dcdce0', hat: 'feather', b: 'full', s: '#f2c69c', w: 1 } },
  domherr: { n: 'Domherr Friedrich', r: ['Domherr', 'canon of the cathedral'], pi: .82, look: { o: 'robe', c: '#6a2f56', d: '#e6dcc8', h: 'fringe', k: '#8c8c94', hat: '', b: '', s: '#f2c69c', w: 1 } },
  agnes: { n: 'Agnes', r: ['Witwe', 'widow'], f: 1, pi: .84, vi: 1, look: { o: 'cloak', c: '#3a3440', d: '#5c6470', h: 'long', k: '#dcdce0', hat: 'hood', b: '', s: '#f2c69c' } },
  utz: { n: 'Utz', r: ['Nachtwächter', 'night watchman'], pi: .7, look: { o: 'coat', c: '#3a4a5c', d: '#8a6a48', h: 'short', k: '#8c8c94', hat: 'cap', b: 'full', s: '#e0a470', w: 1 } },
  veitl: { n: 'Heinz', r: ['Nachtwächter', 'night watchman'], pi: .9, look: { o: 'coat', c: '#5c3a34', d: '#8a6a48', h: 'short', k: '#4a3022', hat: 'cap', b: 'mous', s: '#e0a470' } },
  kraehe: { n: 'Die Krähe', r: ['Hehlerin', 'buyer of stolen goods'], f: 1, pi: .78, look: { o: 'cloak', c: '#26232e', d: '#4a3a34', h: 'swept', k: '#2c2226', hat: 'hood', b: '', s: '#e0a470' } },
  buerger: { n: 'Bürger', r: ['Bürger', 'townsman'], pi: .95, look: { o: 'tunic', c: '#6f8f3e', h: 'short', k: '#4a3022', hat: '', b: '', s: '#e0a470' } },
});

// ---------- who is where at what hour ----------
// tag: hours of work in minutes. abend: [map, x, y] after work. bett: the room they sleep in and which bed. nacht: another place for the night. zu: when they go to bed.
const PLAN = {
  else_: { tag: [320, 1080], abend: ['in_back', 26, 66], bett: ['in_back', 0] }, lena: { tag: [420, 1090], abend: ['in_back', -14, 80], bett: ['in_back', 1], zu: 1230 },
  endres: { tag: [330, 1110], abend: ['in_inn', -116, 82], bett: ['in_k1', 0] }, lorenz: { tag: [360, 1140], abend: ['in_inn', 42, 130], bett: ['in_k2', 0] }, barbel: { tag: [340, 1110], abend: ['in_inn', -14, 138], bett: ['in_k7', 0] },
  tilman: { tag: [420, 1140], abend: ['in_inn', 94, 132], bett: ['in_k4', 0], zu: 1290 }, pfarrer: { tag: [310, 1230], bett: ['in_k3', 0], zu: 1230 }, bauer: { tag: [330, 1080], abend: ['in_inn', -66, 140], bett: ['in_k6', 0] },
  gundel: { tag: [310, 1500], bett: ['in_inn', 1], zu: 1500 }, veit: { tag: [320, 1290], nacht: ['ufer', 512, 306, { liegt: 1 }], zu: 1290 }, kunz: { tag: [330, 1350], nacht: ['ufer', 920, 186, { nickt: 1, tool: 'spear' }], zu: 1350 },
  walburga: { tag: [300, 1330], nacht: ['in_hut', -58, 112, { liegt: 1 }], zu: 1330 }, jobst: { tag: [330, 1290], nacht: ['strasse', 690, 292, { liegt: 1 }], zu: 1290 },
  richmut: { tag: [330, 1110], abend: ['in_inn2', 122, 84], bett: ['in_w8', 0] }, kilian: { tag: [360, 1140], abend: ['in_inn2', -40, 134], bett: ['in_w7', 0] }, marktfrau: { tag: [340, 1090], abend: ['in_inn2', 70, 128], bett: ['in_w6', 0] }, ursel: { tag: [310, 1500], bett: ['in_inn2', 1], zu: 1500 },
  ratsherr: { tag: [480, 1140], bett: ['in_k5', 0], zu: 1140 }, domherr: { tag: [470, 1170], bett: ['in_w3', 0], zu: 1170 }, agnes: { tag: [430, 1160], bett: ['in_k9', 0], zu: 1160 },
};
const spaet = m => (m - 300 + 1440) % 1440; // the day starts at five in the morning
const teil = P => { const m = spaet(S.min), t = m < P.tag[0] - 300 ? 2 : m < P.tag[1] - 300 ? 0 : m < (P.zu || 1320) - 300 ? (P.e[1] ? 1 : 0) : 2; return P.e[t] ? t : 0; };
const hier = who => { const P = PLAN[who]; if (who === 'ratsherr' && S && flag('wolf_tot')) return null; return P && P.e ? P.e[S && S.name ? teil(P) : 0] : null; }, amWerk = who => !PLAN[who] || !PLAN[who].e || teil(PLAN[who]) === 0;
const schlaeft = n => !!n.bett && !n.wach && !(PLAN[n.who] && PLAN[n.who].go);
function tageslauf() {
  for (const who in PLAN) {
    const P = PLAN[who], T = Object.keys(MAPS).map(k => MAPS[k].npcs.find(n => n.who === who)).find(Boolean); if (!T) continue; const map0 = Object.keys(MAPS).find(k => MAPS[k].npcs.includes(T)); P.e = [T, null, null]; T.map = map0;
    const add = (i, map, x, y, o = {}) => { const n = { who, x, y, solid: 0, mark: T.mark, ...o, map }; MAPS[map].npcs.push(n); P.e[i] = n; }, at = (map, x, y) => { const m = MAPS[map]; return platz(m, m.inside ? m.w / 2 + x : x, m.inside ? WH + y : y); };
    if (P.abend) add(1, P.abend[0], ...at(...P.abend)); if (P.nacht) { const [map, x, y, o] = P.nacht; add(2, map, ...at(map, x, y), { ...o, bett: 1 }); } else { const m = MAPS[P.bett[0]], B = m.pcs.filter(p => /^bett/.test(p.t))[P.bett[1]]; add(2, P.bett[0], B.x, B.y + 1, { bett: 1, imBett: 1, reach: 38, h: 58 }); }
    P.e.forEach(n => { if (!n) return; n.hx = n.x; n.hy = n.y; n.if = () => { const c = P.go ? P.go.n : P.e[P.now ?? 0]; return c === n; }; });
  }
}
const platz = (m, x, y) => { for (let r = 0; r < 60; r += 4) for (let a = 0; a < 8; a++) { const X = x + Math.cos(a * .785) * r, Y = y + Math.sin(a * .785) * r; if (free(m, X, Y) && free(m, X, Y + 8)) return [Math.round(X), Math.round(Y)]; } return [x, y]; };
const mitte = e => [(e.r[0] + e.r[2]) / 2, (e.r[1] + e.r[3]) / 2 + (e.door ? 8 : 0)];
// People walk out of the door when their day changes, and walk in where they go next.
function wechsel(dt) {
  for (const who in PLAN) {
    const P = PLAN[who]; if (!P.e) continue; const t = teil(P); if (P.now === undefined) P.now = t;
    if (P.now !== t) {
      const a = P.e[P.now], b = P.e[t], m = E.m; P.now = t; a.wach = b.wach = 0; P.go = null; if (a.map === m.id && b.map === m.id) { b.x = a.x; b.y = a.y; P.go = { n: b, path: pathTo(m, a.x, a.y, b.hx, b.hy + (b.imBett ? 8 : 0)) }; }
      else if (a.map === m.id) { const e = wayTo(m.id, b.map) || m.exits[0], [x, y] = mitte(e); P.go = { n: a, weg: 1, path: pathTo(m, a.x, a.y, x, y) }; } else if (b.map === m.id) { const e = wayTo(m.id, a.map) || m.exits[0], [x, y] = mitte(e); b.x = x; b.y = y + (e.up ? 8 : -8); P.go = { n: b, path: pathTo(m, b.x, b.y, b.hx, b.hy) }; }
    }
    if (P.go) { const n = P.go.n, p = P.go.path; if (!p.length || E.m.id !== n.map) { n.x = n.hx; n.y = n.hy; n.mv = 0; P.go = null; continue; } const dx = p[0][0] - n.x, dy = p[0][1] - n.y, d = Math.hypot(dx, dy), v = 46 * dt; if (d <= v + .5) { [n.x, n.y] = p.shift(); } else { n.x += dx / d * v; n.y += dy / d * v; } n.mv = 1; if (d > .5) n.bl = [dx / d, dy / d]; }
  }
}
const alleHeim = () => { for (const who in PLAN) { const P = PLAN[who]; if (!P.e) continue; P.go = null; P.now = teil(P); P.e.forEach(n => { if (n) { n.x = n.hx; n.y = n.hy; n.mv = 0; n.wach = 0; } }); } };

// ---------- drawing somebody ----------
const richtung = b => Math.abs(b[1]) > Math.abs(b[0]) ? (b[1] > 0 ? 0 : 2) : 1;
function npcMalen(g, n, now) {
  if (schlaeft(n)) return schlafMalen(g, n, now); const near = !n.mv && !E.sneak && Math.abs(S.x - n.x) < 70 && Math.abs(S.y - n.y) < 50, b = near ? [S.x - n.x, S.y - n.y] : n.bl || [n.f0 || 0, 1];
  person(g, lookFor(n.who), n.x, n.y, b[0] < 0 ? -1 : 1, n.mv, now, { ph: n.x, dir: n.dir ?? richtung(b), tool: n.mv ? null : n.tool, toolc: n.toolc, ang: n.tool === 'spear' ? .04 : undefined });
}
function zzz(g, x, y, now) { for (let i = 0; i < 3; i++) { const t = (now / 2600 + i / 3) % 1, X = Math.round(x + t * 9 + Math.sin(t * 6) * 2), Y = Math.round(y - t * 20), s = 2 + Math.round(t * 2); g.globalAlpha = Math.sin(t * Math.PI) * .95; for (const [c, o] of [['#1a1420', 1], ['#e6ecff', 0]]) { g.fillStyle = c; g.fillRect(X + o, Y + o, s + 1, 1); for (let k = 1; k < s; k++) g.fillRect(X + s - k + o, Y + k + o, 1, 1); g.fillRect(X + o, Y + s + o, s + 1, 1); } g.globalAlpha = 1; } }
const schlafLook = who => { const P = PEOPLE[who]; return /kunz|jobst/.test(who) ? lookFor(who) : P._s || (P._s = { ...lookOf(who, { ...P.look, hat: '' }) }); };
function schlafMalen(g, n, now) {
  const L = schlafLook(n.who), s = folkSheet(L); if (n.nickt) { person(g, L, n.x, n.y, 1, 0, 0, { dir: 0, tool: n.tool, ang: .04 }); return zzz(g, n.x + 6, n.y - 40, now); }
  if (n.imBett) { const kid = L.kid ? 5 : 0, up = Math.round(Math.sin(now / 900) * .6); g.drawImage(s, 10, 9 + kid, 20, 17, Math.round(n.x - 10), Math.round(n.y - 46), 20, 17); for (const q of [-4, 2]) { g.fillStyle = L.s; g.fillRect(Math.round(n.x + q), Math.round(n.y - 37), 3, 3); g.fillStyle = '#4a2a22'; g.fillRect(Math.round(n.x + q), Math.round(n.y - 35), 3, 1); } g.fillStyle = '#e6dcc8'; g.fillRect(Math.round(n.x - 12), Math.round(n.y - 30) + up, 24, 3); return zzz(g, n.x + 9, n.y - 46, now); }
  shadow(g, n.x, n.y, 16); g.save(); g.translate(Math.round(n.x), Math.round(n.y)); g.rotate(-Math.PI / 2); g.drawImage(s, 0, 0, 40, 44, -14, -22, 40, 44); g.restore(); g.fillStyle = '#6a4a34'; g.fillRect(n.x - 1, n.y - 12, 20, 14); g.fillStyle = '#86603f'; g.fillRect(n.x - 1, n.y - 12, 20, 2); zzz(g, n.x - 18, n.y - 14, now);
}

// ---------- light, eyes and ears ----------
const PRIVAT = {}; // room: { who lives there, tier of what is in it, de, en }
const mittenNacht = () => S.min >= 1320 || S.min < 300;
function hellBei(x, y) { const m = E.m; let L = m.grid ? .12 : m.inside ? (mittenNacht() ? .28 : .8) : 1 - nightK(S.min) * .86; if (m.grid) for (const f of m.feuer) L = Math.max(L, .85 - Math.hypot(f[0] - x, f[1] - y) / 130); else if (m.inside) { for (const p of m.pcs) if (FIRES[p.t]) L = Math.max(L, .8 - Math.hypot(p.x - x, p.y - y) / 150); } else for (const p of m.props) if (p[0] === 'm_feuer' || p[0] === 'fire') L = Math.max(L, .9 - Math.hypot(p[1] - x, p[2] - y) / 110); if (E.licht) L = Math.max(L, .8); return clamp(L, .05, 1); }
function freieSicht(x0, y0, x1, y1) { const m = E.m, d = Math.hypot(x1 - x0, y1 - y0), k = Math.ceil(d / 7); for (let i = 1; i < k; i++) { const x = x0 + (x1 - x0) * i / k, y = y0 + (y1 - y0) * i / k; if (m.grid ? m.wand(x, y) : m.homes.some(h => x > h.x0 && x < h.x1 && y > h.y - h.d && y < h.y)) return false; } return true; }
function sieht(z) { const b = z.bl || [0, 1], dx = S.x - z.x, dy = (S.y - z.y) * 1.15, d = Math.hypot(dx, dy) || 1; const R = (E.sneak ? 32 + 58 * E.hell : 80 + 84 * E.hell) * (1 - Math.min(.55, gearSum('leis') * .04)), c = (dx * b[0] + dy * b[1]) / d / (Math.hypot(...b) || 1), k = c > .3 ? 1 : c > -.35 ? .6 : .12; return d < Math.max(12, R * k) && freieSicht(z.x, z.y - 2, S.x, S.y - 2); }
const walkFolk = () => { const d = nightK(S.min); return mittenNacht() ? 0 : d > .7 ? 1 : d > .3 ? 5 : 12; };
const augen = () => [...E.m.npcs.filter(n => shown(n) && !schlaeft(n) && !n.blind), ...E.walk.slice(0, walkFolk()).map(w => ({ x: w.x, y: w.y, bl: w.bl, who: 'buerger', look: w.look }))];
const zeuge = () => augen().find(sieht);
E.alarm = 0; E.hell = 1; E.sneak = 0; E.licht = 0;
const verboten = () => PRIVAT[E.m.id] && !(E.m.id === 'in_muehle' && S.q === 'nacht') && flag('gast_' + E.m.id) !== S.day && !(PRIVAT[E.m.id].laden && !mittenNacht());
function leben(dt) {
  wechsel(dt); const m = E.m; E.hell = hellBei(S.x, S.y); for (const n of m.npcs) if (!n.mv && !n.feind) { n.dreh = (n.dreh ?? 1 + Math.random() * 3) - dt; if (n.dreh < 0) { n.dreh = 2.4 + Math.random() * 4; const q = Math.random(); n.bl = q < .45 ? [0, 1] : q < .68 ? [1, 0] : q < .9 ? [-1, 0] : [0, -1]; } } if (E.busy || E.werk) return;
  if (window.feindeZiehen) feindeZiehen(dt); const no = verboten(), Z = augen().filter(n => !n.feind && !n.geist).filter(sieht); E.gesehen = Z.length > 0; let up = 0, by = null;
  if (no && Z.length) { up = E.sneak ? .75 : 1.7; by = Z[0]; } if (no || E.sneak) for (const n of m.npcs) if (shown(n) && schlaeft(n)) { const d = Math.hypot(n.x - S.x, n.y - S.y); if (d < 130 && E.mv && no) { const v = (E.sneak ? .07 : .6) * (1.25 - d / 150) * (1 - Math.min(.6, gearSum('leis') * .05)); if (v > up) { up = v; by = n; } } }
  if (up) { E.alarm = Math.min(1, E.alarm + up * dt); if (E.alarm >= 1 && by) { E.alarm = 0; if (by.bett) by.wach = 1; return void ertappt(by, 'haus'); } } else if (!E.feindAuge) E.alarm = Math.max(0, E.alarm - dt * .35);
  if (S.gesucht > 0 && E.t > (E.friede || 0)) { const w = Z.find(n => WACHEN.has(n.who)); if (w && Math.hypot(w.x - S.x, w.y - S.y) < 130) { E.friede = E.t + 20000; return void verhaften(w.who); } }
  if (E.t - (E.augT || 0) > 120) { E.augT = E.t; auge(no); }
}
const WACHEN = new Set(['kunz', 'lorenz', 'wache', 'utz', 'veitl']);
function auge(no) { const el = $('#auge'), an = E.sneak || no || S.gesucht > 0 || E.alarm > .02; if (el.hidden === an) el.hidden = !an; if (!an) return; const z = E.gesehen || E.feindAuge, h = `<svg viewBox="0 0 40 24" width="44" height="26"><path d="M2 12Q20 ${z ? -6 : 8} 38 12Q20 ${z ? 30 : 17} 2 12Z" fill="${z ? '#f6e7b8' : '#4a4436'}" stroke="#000" stroke-width="2"/>${z ? `<circle cx="20" cy="12" r="6" fill="${E.alarm > .5 ? '#c12f22' : '#6a4426'}" stroke="#000"/>` : ''}</svg><div><b data-en="${z ? 'Seen (somebody is watching you)' : 'Hidden (nobody sees you)'}">${z ? 'Gesehen' : 'Versteckt'}</b>${no ? '<i data-en="Forbidden! (You are not allowed in here.)">Verboten!</i>' : ''}${S.gesucht > 0 ? '<i data-en="Wanted! (The guards are looking for you.)">Gesucht!</i>' : ''}<u><s style="width:${Math.round(E.alarm * 100)}%"></s></u></div>`; if (el._h !== h) el.innerHTML = el._h = h; }

// ---------- doors ----------
// A house is locked while nobody is working in it, and at night.
function zu(e) { const h = e.door; if (!h || !h.wohn && !h.laden) return false; if (h.id === 'muehle' && S.q === 'nacht') return false; if (S.auf && S.auf[h.id] === S.day) return false; return h.wohn ? true : mittenNacht() || spaet(S.min) > 1140 - 300 && !h.offen; }
async function anDerTuer(e) {
  const h = e.door, P = PRIVAT[e.to[0]] || {}, da = () => P.who && hier(P.who) && hier(P.who).map === e.to[0]; await talk(async () => {
    const r = await ask(null, ['The door is locked.', 'Die Tür ist abgeschlossen.'], [{ id: 'k', d: 'Anklopfen', e: 'Knock', q: 'a' }, P.key && has(P.key) && { id: 's', d: 'Mit dem Schlüssel aufschließen', e: 'Unlock it with the key', q: 'a' }, { id: 'd', d: `Das Schloss knacken (${S.inv.dietrich || 0} Dietriche)`, e: 'Pick the lock (it takes a lockpick)', q: 'a' }, { id: 'n', d: 'Weitergehen', e: 'Walk on', q: 'a' }]);
    if (r === 'k') { snd('knock'); await wait(500); if (!da()) return tell('Nobody answers.', 'Niemand antwortet.'); if (mittenNacht()) return say(P.who, 'It is night! Go away!', 'Es ist {Nacht|night}! Geh weg!'); return say(P.who, 'Not now. Come to me tomorrow at work.', 'Jetzt nicht. Komm {morgen|tomorrow} zu mir an die {Arbeit|work}.'); }
    if (r === 's') { oeffnen(h); return; } if (r !== 'd') return; if (!has('dietrich')) return tell('You need a lockpick. They say you can buy one under the crooked tower.', 'Du brauchst einen {Dietrich|lockpick}. Man sagt, unter dem schiefen {Turm|tower} kann man einen kaufen.'); const z = zeuge(); if (z) { T.fix = ''; await tell('Somebody is looking this way. Wait until you are alone.', 'Jemand schaut her. Warte, bis du allein bist.'); return; }
    $('#talk').hidden = true; if (await schloss(P.tier > 2 ? 4 : 3)) { oeffnen(h); note('Die Tür ist offen.', 'The door is open.', 'schluessel'); } else if (Math.random() < .5 && da()) await say(P.who, 'Who is there at the door?!', '{Wer|who} ist da an der {Tür|door}?!');
  });
}
const oeffnen = h => { (S.auf = S.auf || {})[h.id] = S.day; snd('door'); };
// The lock: every pin inside listens to one word. Der, die or das?
async function schloss(n) {
  const el = openGame('Das Schloss', 'the lock: der, die or das opens each pin'); let ok = 0, last = ''; const pool = () => { const A = Object.keys(S.voc).filter(k => VOC[k] && VOC[k].art && k !== last), B = Object.keys(VOC).filter(k => VOC[k].art); return (A.length > 14 ? A : B); };
  while (ok < n && has('dietrich')) {
    const L = pool(), k = last = L[Math.random() * L.length | 0], v = VOC[k], T1 = 7 * STAT.react(); let ans = null, left = 1; el.innerHTML = `<div class="stifte">${Array.from({ length: n }, (_, i) => `<i class="${i < ok ? 'auf' : i === ok ? 'jetzt' : ''}"></i>`).join('')}</div><div class="order"><span style="font-size:34px" data-en="${esc(v.en)}">… ${esc(v.w)}</span></div><div class="timer"><i id="sb"></i></div><div class="slots">${['der', 'die', 'das'].map((a, i) => `<button class="slot" data-k="${a}"><kbd>${i + 1}</kbd> ${a}</button>`).join('')}</div><p class="dk">${img('dietrich')} ${S.inv.dietrich}</p>`;
    el.onclick = e => { const b = e.target.closest('[data-k]'); if (b) ans = b.dataset.k; }; E.gkeys = q => { if (q === 'escape') return ans = 'weg', 1; if (+q >= 1 && +q <= 3) return ans = ['der', 'die', 'das'][q - 1], 1; }; const t0 = uhr(); while (!ans && left > 0) { left = 1 - (uhr() - t0) / 1000 / T1; $('#sb').style.width = clamp(left, 0, 1) * 100 + '%'; await wait(30); } if (ans === 'weg') break;
    const good = ans === v.art; knew([k], good); if (good) { ok++; snd('key'); } else { snd('bad'); E.alarm = Math.min(.9, E.alarm + .18); el.querySelector('.order').innerHTML = `<span class="no">${esc(v.art)} ${esc(v.w)}</span>`; if (Math.random() < .55) { S.inv.dietrich--; if (!S.inv.dietrich) delete S.inv.dietrich; log('Ein Dietrich ist abgebrochen.', 'A lockpick broke.', '#ff7a6a'); } await wait(1100); }
  }
  closeGame(); spend(5); if (ok >= n) { snd('good'); xp(12 + n * 4); return true; } return false;
}

// ---------- taking what is not yours ----------
const HEISS = { silberloeffel: 1, leuchter: 1, silberbecher: 1, pfeffer: 1, goldring: 1, wachs: 1, schenkbecher: 1 };
const FUND = {}; // a chest with something special in it: 'room:number' -> [items]
function truhen() {
  for (const id in PRIVAT) { const m = MAPS[id]; if (!m) continue; let i = 0; for (const p of m.pcs) if (/^(truhe|schrank|pult|regal)$/.test(p.t) && !p.wall) { const k = id + ':' + i++; m.things.push({ x: p.x, y: p.y + 5, h: 30, reach: 30, truhe: k, if: () => !(S.truh && S.truh[k] && (FUND[k] || S.day - S.truh[k] < 5)), label: () => `<kbd>E</kbd><span style="color:#ff9a7a">${small('Durchsuchen', 'Search it (this is stealing)')}</span>`, run: () => pluendern(k, id) }); } }
}
async function pluendern(k, id) {
  const P = PRIVAT[id], z = zeuge(); if (z) return ertappt(z, 'dieb'); if (P.tier > 2 && k.endsWith(':0')) { if (!has('dietrich')) return log('Abgeschlossen. Du brauchst einen Dietrich.', 'Locked. You need a lockpick.', '#ff7a6a'); if (!await schloss(4)) return; }
  (S.truh = S.truh || {})[k] = S.day; S.diebe = (S.diebe || 0) + 1; snd('bag'); if (FUND[k]) return FUND[k].forEach(q => stehl(q)); const r = Math.random; if (r() < .12) return log('Leer.', 'Empty.', '#bbb'); const T3 = P.tier > 2; const geld = r() < .75; if (geld) pay(T3 ? 5 + (r() * 9 | 0) : 1 + (r() * 4 | 0)); const L = T3 ? ['silberbecher', 'leuchter', 'pfeffer', 'goldring', 'silberloeffel'] : ['silberloeffel', 'wachs', 'brot', 'kaese', 'apfel', 'dietrich', 'wurst', 'pfeffer']; if (!geld || r() < (T3 ? .8 : .6)) stehl(L[r() * L.length | 0]);
}
const stehl = k => { give(k); (S.beute = S.beute || []).push(k); if (S.beute.length > 6) S.beute.shift(); meet('stehlen', 1, 1); };
// Fingers in somebody's purse: hold on for more, let go before they notice.
function greifen(n) {
  if (S.griff && S.griff[n.who] === S.day) return log('Da ist nichts mehr.', 'There is nothing left there.', '#bbb'); const z = augen().find(q => q !== n && !q.feind && sieht(q)); if (z) return void ertappt(z, 'dieb');
  E.busy++; E.keys = {}; const rich = (n.reich || (/ratsherr|domherr/.test(n.who) ? 3 : 1)), stop = 3 + Math.random() * 5 * (1 + (attr('agi') - 5) * .05 + gearSum('leis') * .04) + (schlaeft(n) ? 4 : 0); let got = 0, over = 0, tip = 0; const d = $('#prompt'), t0 = performance.now(), el = document.createElement('div'); el.id = 'griff'; document.body.append(el); d.hidden = true;
  const paint = () => { el.innerHTML = `<b>${img('geld')} ${got}</b><span class="${tip ? 'no' : ''}">${tip ? '„Hm?“' : small('Noch mehr …', 'Even more … (keep holding)')}</span><small>${small('E loslassen: weg!', 'Let go of E: get away!')}</small>`; }; paint();
  const ende = ok => { if (over) return; over = 1; clearInterval(iv); removeEventListener('keyup', up); removeEventListener('pointerup', up); el.remove(); E.busy--; E.keys = {}; (S.griff = S.griff || {})[n.who] = S.day; if (ok) { if (got) { pay(got); xp(6 + got); S.diebe = (S.diebe || 0) + 1; meet('stehlen', 1, 1); } if (n.key && got >= 2 && !owns(n.key)) stehl(n.key); } else { if (n.bett) n.wach = 1; ertappt(n, 'dieb'); } }, up = () => ende(1); addEventListener('keyup', up); addEventListener('pointerup', up);
  const iv = setInterval(() => { const q = (performance.now() - t0) / 420; if (q > stop) return ende(0); const g = Math.floor(q) * rich; tip = q > stop - 1.5; if (g !== got) { got = g; snd('coin'); } paint(); }, 60);
}
const greifbar = n => E.sneak && n.who && !n.feind && !n.geist && !n.ohne && PEOPLE[n.who] && !PEOPLE[n.who].look.kid && (schlaeft(n) || !sieht(n));

// ---------- being caught ----------
const beuteWeg = () => { (S.beute || []).forEach(k => { if (has(k)) give(k, -1); }); S.beute = []; };
const hinaus = () => { const m = E.m; if (PRIVAT[m.id]) enter(...m.exits[0].to); };
async function ertappt(n, was) {
  const who = PEOPLE[n.who] ? n.who : 'buerger'; if (n.look) { PEOPLE.buerger._l = n.look; } snd('knock'); E.sneak = 0; E.alarm = 0; const f = 4 + 2 * Math.min(6, S.straf || 0); await talk(async () => {
    const r = await ask(who, was === 'haus' ? ['Hey! What are you doing in my house?!', 'He! {Was|what} machst du in meinem {Haus|house}?!'] : ['Stop! Thief! Fingers off!', '{Halt|stop}! Dieb! Finger weg!'], [
      { id: 'sorry', d: `Es tut mir leid. Hier ist alles zurück. (${f} Pfennig)`, e: 'I am sorry. Here, take everything back.', q: 'g', k: 'leid|zurück' }, { id: 'lug', d: was === 'haus' ? 'Ich habe mich verlaufen. Ich dachte, das ist das Gasthaus.' : 'Ich? Ich suche nur meinen Ring!', e: was === 'haus' ? 'I am lost. I thought this was the inn.' : 'Me? I am only looking for my ring!', q: 'g', k: 'verlauf|gasthaus|ring' }, { id: 'weg', d: 'Weglaufen!', e: 'Run!', q: 'a' }]);
    if (r === 'weg') { S.gesucht = (S.gesucht || 0) + 1; trust(who, -3); snd('boot'); await say(who, 'Guard! Hold the thief!', 'Wache! Haltet den Dieb!'); hinaus(); E.friede = E.t + 9000; log('Du wirst gesucht! Versteck dich, bezahle, oder geh zum Pfarrer.', 'You are wanted! Hide, pay, or go to the priest.', '#ff7a6a'); return; }
    if (r === 'lug') { const p = .25 + S.hoer / 200 + trustOf(who) * .03 + rank('zunge') * .1 - (S.straf || 0) * .08; if (Math.random() < p) { await say(who, 'Hm. All right. But now go!', 'Hm. Na {gut|good}. Aber jetzt {geh|go}!'); xp(15); hinaus(); return; } await say(who, 'You lie! I can see it on your nose!', 'Du lügst! Ich sehe es an deiner Nase!'); }
    beuteWeg(); trust(who, -2); S.straf = (S.straf || 0) + 1; if (S.coins >= f) { pay(-f); await say(who, 'That is for the fright. And do not come back!', 'Das ist für den Schreck. Und komm nicht {zurück|back}!'); hinaus(); return; } await say(who, 'No money? Then to the pillory with you!', 'Kein {Geld|money}? Dann an den Pranger mit dir!'); await pranger();
  });
}
async function verhaften(who) {
  const f = 6 + 5 * S.gesucht; await talk(async () => {
    const r = await ask(who, ['Halt! You are the thief everybody talks about!', '{Halt|stop}! Du bist der Dieb, von dem alle {sprechen|speak}!'], [{ id: 'z', d: `Ich bezahle die Strafe. (${f} Pfennig)`, e: 'I will pay the fine.', q: 'g', k: 'zahl|strafe' }, { id: 'p', d: 'Ich habe kein Geld.', e: 'I have no money.', q: 'g', k: 'kein geld' }, { id: 'w', d: 'Weglaufen!', e: 'Run!', q: 'a' }]);
    if (r === 'w') { if (Math.random() < .4 + (attr('agi') - 5) * .04) { S.gesucht++; E.friede = E.t + 14000; return tell('You duck under the spear and run.', 'Du läufst, so schnell du kannst.'); } await say(who, 'Not so fast!', 'Nicht so {schnell|fast}!'); } if (r === 'z' && S.coins >= f) { pay(-f); S.gesucht = 0; S.straf = Math.max(0, (S.straf || 0) - 1); return say(who, 'Good. The town forgives. Once.', '{Gut|good}. Die {Stadt|town} verzeiht. Einmal.'); } await say(who, 'Then to the pillory!', 'Dann an den Pranger!'); await pranger();
  });
}
// Half a day in the pillory. The town has things to say to you.
async function pranger() {
  const m = MAPS[E.m.id] && /wue|_w|dom|neu|zell|stein|bib|keller|forge2|inn2|schenk|krypta|epp/.test(E.m.id) ? ['wue', 1112, 730] : /ochs|_o|mein|breit|_ott|wurm/.test(E.m.id) ? ['ochs', 846, 744] : ['kitz', 520, 690]; $('#black').classList.add('on'); await wait(500); if (S.min > 1080 || S.min < 420) { if (S.min >= 420) S.day++; S.min = 540; } enter(...m, 1); await wait(300); $('#black').classList.remove('on'); S.gesucht = 0; S.straf = 0; beuteWeg();
  await tell('You are standing in the pillory. The whole market is watching.', 'Du stehst am {Pranger|pillory}. Der ganze {Markt|market} schaut zu.');
  for (const [w, en, de, frag, O, right] of shuffle([['kunde1', 'Look, a rascal! He has fingers like a magpie!', 'Schaut, ein Schelm! Er hat Finger wie eine Elster!', 'What is a “Schelm”?', ['a rascal', 'a baker', 'a bird'], 0], ['kunde2', 'Here, a rotten turnip for you, thief!', 'Hier, eine {faule|rotten} {Rübe|turnip} für dich, Dieb!', 'What flies towards you?', ['a rotten turnip', 'a fresh loaf', 'an old shoe'], 0], ['kunde4', 'Tomorrow he steals again. I bet a beer!', '{Morgen|tomorrow} stiehlt er wieder. Ich wette ein {Bier|beer}!', 'What does the man bet?', ['a beer', 'a sausage', 'his house'], 0]]).slice(0, 2)) { await say(w, en, de); const q = shuffle(O), r = await ask(null, [frag, frag], q.map((x, j) => ({ id: j, e: x, q: 'a' }))); if (q[r] === O[right]) { snd('good'); learn('hoer', 2.5); } else { snd('bad'); T.fix = `No: ${esc(O[right])}.`; } snd('hurt'); S.hp = Math.max(8, S.hp - 5); }
  S.min = Math.min(1080, S.min + 360); S.stam = Math.max(10, S.stam - 25); meet('pranger', 1, 1); await tell('In the evening you are free again. Nobody is angry any more.', 'Am {Abend|evening} bist du wieder frei. Keiner ist mehr böse.'); hud(); save();
}

// ---------- waking somebody ----------
async function wecken(n) {
  if (PRIVAT[E.m.id] && verboten()) { n.wach = 1; return ertappt(n, 'haus'); } await talk(async () => { const r = await ask(null, [`${PEOPLE[n.who].n} is asleep.`, `${PEOPLE[n.who].n} schläft.`], [{ id: 'w', d: 'Aufwachen, bitte!', e: 'Wake up, please!', q: 'a' }, { id: 'n', d: 'Schlafen lassen', e: 'Let them sleep', q: 'a' }]); if (r !== 'w') return; n.wach = 1; trust(n.who, -1); await say(n.who, 'What? Who? It is the middle of the night!', '{Was|what}? {Wer|who}? Es ist mitten in der {Nacht|night}!'); await TALK[n.who](n.who); });
}
// ---------- the night watchman ----------
// He walks his round and calls the hours, as watchmen did. The number is a small listening lesson.
const RUNDE = { kitz: { who: 'utz', p: [[250, 180], [262, 400], [330, 545], [450, 550], [700, 550], [820, 572], [720, 680], [560, 686], [430, 800], [404, 910], [700, 926], [860, 926], [700, 926], [404, 926], [402, 1112], [780, 1112], [402, 1112], [404, 926], [430, 800], [440, 590], [116, 588], [262, 420]] }, wue: { who: 'veitl', p: [[990, 980], [1270, 984], [1272, 790], [1290, 640], [1100, 612], [1540, 612], [1650, 620], [1652, 700], [1740, 676], [1650, 700], [1632, 960], [1740, 1010], [1660, 1010], [1660, 1200], [1400, 1216], [1092, 1216], [1080, 1330], [1092, 1200], [1094, 1010]] } };
const wachZeit = () => S.min >= 1260 || S.min < 300;
function nachtwache() { for (const id in RUNDE) { const R = RUNDE[id], n = { who: R.who, x: R.p[0][0], y: R.p[0][1], i: 1, solid: 0, lampe: 1, if: wachZeit, tool: 'spear', runde: R.p }; MAPS[id].npcs.push(n); } }
function rundgang(dt) { const n = E.m.npcs.find(q => q.runde); if (!n || !shown(n)) return; const p = n.runde[n.i % n.runde.length], dx = p[0] - n.x, dy = p[1] - n.y, d = Math.hypot(dx, dy); if (E.near === n && !E.sneak) { n.mv = 0; return; } if (n.rast > 0) { n.rast -= dt; n.mv = 0; } else if (d < 3) { n.i++; if (Math.random() < .4) n.rast = 2 + Math.random() * 3; } else { n.x += dx / d * 30 * dt; n.y += dy / d * 30 * dt; n.bl = [dx / d, dy / d]; n.mv = 1; } const h = S.min / 60 | 0, u = h % 12 || 12; if (n.ruf !== h && S.min % 60 < 8) { n.ruf = h; const t = `Hört, ihr Leut’, und lasst euch sagen: Die Uhr hat ${num(u)} geschlagen!`; bubble(n.x, n.y - 48, `<span data-en="Hear, you people, and be told: the clock has struck ${EN_N[u]}!">${esc(t)}</span>`, 6500); if (Math.hypot(n.x - S.x, n.y - S.y) < 420) { sayIt(t, n.who); learn('hoer', .3, 60); } } }

// ---------- dice ----------
async function wuerfeln(who) {
  const B = [2, 5, 10].filter(b => S.coins >= b); if (!B.length) return say(who, 'Without money no dice.', 'Ohne {Geld|money} keine Würfel.'); const b = B[await ask(who, ['How much do you bet?', 'Wie viel setzt du?'], B.map(x => ({ d: `${Cap(num(x))} Pfennig.`, e: `${Cap(EN_N[x])} pence.`, q: 'a' })))], w = () => 1 + (Math.random() * 6 | 0), falsch = has('wuerfel'), ich = [w(), falsch ? 4 + (Math.random() * 3 | 0) : w()], er = [w(), w()], A = ich[0] + ich[1], C = er[0] + er[1]; snd('key'); await wait(300);
  await say(who, `I have a ${EN_N[er[0]]} and a ${EN_N[er[1]]}.`, `Ich habe eine ${Cap(num(er[0]))} und eine ${Cap(num(er[1]))}.`); const O = shuffle([C, C + 1, Math.max(2, C - 2)]), r = await ask(who, ['How many is that together? You say it.', 'Wie viel ist das zusammen? Sag du es!'], O.map(x => ({ d: `${Cap(num(x))}.`, e: `${Cap(EN_N[x])}.`, q: 'a' }))); if (O[r] === C) { learn('hoer', .8, 60); snd('good'); } else T.fix = besser(`Es waren ${num(C)}.`, `It was ${EN_N[C] || C}.`); spend(10);
  if (falsch && Math.random() < .12) { await say(who, 'Let me see your dice. ... They are loaded! Cheat!', 'Zeig mal deine Würfel. ... Die sind gezinkt! Betrüger!'); give('wuerfel', -1); trust(who, -4); S.gesucht = (S.gesucht || 0) + 1; return 'end'; }
  if (A > C) { pay(b); await say(who, `You have ${EN_N[A]}. You win. Again!`, `Du hast ${num(A)}. Du gewinnst. Noch einmal!`); } else if (A < C) { pay(-b); await say(who, `You have only ${EN_N[A]}. The money is mine!`, `Du hast nur ${num(A)}. Das {Geld|money} gehört mir!`); } else await say(who, 'The same! Nobody wins.', '{Gleich|the same}! Niemand gewinnt.');
}
// What anybody adds to their talk because of the hour or the town's rules.
function nebenbei(who) {
  const L = [], n = hier(who); if (n && PLAN[who].e[1] === n && /inn/.test(n.map)) L.push({ id: 'wrf', d: 'Würfeln wir?', e: 'Shall we play dice?', q: 'a', run: () => wuerfeln(who) }); if (who === 'pfarrer' && ((S.gesucht || 0) + (S.straf || 0)) > 0) L.push({ id: 'abl', d: 'Ich brauche einen Ablass. (12 Pfennig)', e: 'I need an indulgence: forgiveness on paper, for money.', q: 'a', run: async () => { if (S.coins < 12) return say(who, 'Heaven is generous. The bishop is not.', 'Der Himmel ist großzügig. Der {Bischof|bishop} nicht.'); pay(-12); S.gesucht = S.straf = 0; meet('strafe', 1, 1); await say(who, 'Here is the letter. Your sins are gone. Try to keep it so.', 'Hier ist der {Brief|letter}. Deine Sünden sind weg. Versuch, dass es so bleibt.'); } }); return L;
}
