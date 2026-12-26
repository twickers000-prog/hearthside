// Idle Hands - how it feels to play by hand: a run of good strikes, things that fly into your bag, weather, and things buried out in the fields.

// ---------- a camera that leans the way you walk ----------
const CAMS = {}; camOf = a => {
  const n = performance.now(); let C = CAMS[a.id]; const lx = a.moving && !(a.dead > 0) ? (a.face || 1) * 26 : 0, tx = a.x + lx, ty = a.y - 14;
  if (!C || C.z !== a.zone || Math.hypot(C.x - tx, C.y - ty) > 320) C = CAMS[a.id] = { x: a.x, y: ty, z: a.zone, n }; else if (n - C.n > 3) { const k = 1 - Math.exp(-Math.min(.1, (n - C.n) / 1000) * 6); C.x += (tx - C.x) * k; C.y += (ty - C.y) * k; C.n = n; }
  const p = pockAt(a.zone, a.x, a.y); if (p) { const t = p.kind === 'room' ? 78 : 60, fit = (c, v, lo, hi) => hi - lo <= v ? (lo + hi - v) / 2 : clamp(c - v / 2, lo, hi - v); return { x: fit(C.x, VW, p.x0 - 14, p.x1 + (p.x1 - p.x0 + 28 > VW ? VW * .2 : VW * .1)), y: fit(C.y, VH, p.y0 - t - 14, p.y1 + Math.max(34, VH * .27)) }; }
  return { x: clamp(C.x - VW / 2, 0, zoneW(a.zone) - VW), y: clamp(C.y - VH / 2, 0, zoneH(a.zone) - VH) };
};
const SHK = {}; const shake = (a, m) => { if (ui.skip || localStorage.ih_shake === '0') return; const s = SHK[a.id]; if (!s || s.m < m) SHK[a.id] = { m, t: performance.now() }; };
const frontOwn = a => { const w = wins['cl:' + a.id]; return w && w.el.classList.contains('act') && !w.el.classList.contains('min') ? w : null; };

// ---------- a run of good strikes ----------
// Click in the gold part of the ring again and again. Each one in a row makes the next worth more. Miss, or let one go by, and it starts over.
function strikeHit(a, n) {
  a.strk = (a.strk || 0) + 1; a.onIt = 1; a.strkT = performance.now(); const N = NODES[n.type], k = a.strk, big = k % 5 === 0; let x = Math.random() < Math.min(.6, (k - 1) * .12) ? 1 : 0; if (big) x += 2;
  if (x && roomFor(a, N.item)) give(a, N.item, x); if (big) { skillUp(a, N.skill, N.sk); fx(a, `${k} in a row!`, '#ffd76a'); shake(a, 3); burst(a.zone, n.x, n.y - 14, FIRE, { n: 34, sp: 90, up: 80, fall: 170, life: .9, s: 4 }); wave(a.zone, n.x, n.y, 60, HOLY, { d: .5 }); } else { burst(a.zone, n.x, n.y - 14, STEEL, { n: 8 + k * 2, sp: 60, up: 60, fall: 170 }); if (k > 1) fx(a, `x${k}`, '#ffe9a8'); shake(a, 1.2); }
  if (k > (a.strkB || 0)) a.strkB = k; snd('streak', k - 1);
}
function strikeMiss(a) { if (a.strk > 2) fx(a, 'Missed', '#c8b8c0'); a.strk = 0; beep(180, .08, 'triangle', .08); }
listeners.push((t, d) => { if (t === 'gathered' && !d.a.bot.on) { if (d.a.onIt) d.a.onIt = 0; else d.a.strk = 0; } if (t === 'botstart' && d.a) d.a.strk = 0; });

// ---------- things fly into the bag ----------
function flyTo(a, src, col) {
  const w = frontOwn(a), b = w && w.gui && (w.gui.querySelector('.g-mn [data-x^="bag:"]')); if (!b || ui.skip || !b.offsetParent || document.querySelectorAll('.flyit').length > 7) return; const r = w.cv.getBoundingClientRect(), c = camOf(a), k = r.width / VW, q = b.getBoundingClientRect(), e = document.createElement('img'), x0 = r.left + (a.x - c.x) * k + rnd(-14, 14), y0 = r.top + (a.y - 30 - c.y) * k;
  e.className = 'flyit px'; e.alt = ''; e.src = src; if (col) e.style.filter = `drop-shadow(0 0 5px ${col})`; e.style.left = x0 + 'px'; e.style.top = y0 + 'px'; document.body.appendChild(e);
  const dx = q.left + q.width / 2 - x0 - 12, dy = q.top + q.height / 2 - y0 - 12; if (!e.animate) return e.remove(); e.animate([{ transform: 'translate(0,0) scale(.6)', opacity: 0 }, { transform: 'translate(0,-34px) scale(1.25)', opacity: 1, offset: .28 }, { transform: `translate(${dx}px,${dy}px) scale(.5)`, opacity: .9 }], { duration: 620, easing: 'cubic-bezier(.4,0,.7,1)' }).onfinish = () => { e.remove(); b.animate([{ transform: 'scale(1.22)' }, { transform: 'none' }], { duration: 160 }); };
}
{ const g0 = give; give = (a, id, n) => { const had = a.bag[id] || 0; g0(a, id, n); if (!a.bot.on && (a.bag[id] || 0) > had && frontOwn(a)) for (let i = 0; i < Math.min(3, n); i++) setTimeout(() => flyTo(a, itemSrc(id)), i * 90); }; }

// ---------- a new level, a big kill, a bad blow ----------
const BANN = {}; const banner = (a, t, s, c) => { BANN[a.id] = { t, s, c, at: performance.now() }; };
listeners.push((t, d) => {
  const a = d && d.a; if (!a || ui.skip || !a.online) return;
  if (t === 'level') { vx(a.zone, 1.6, 'g', (g, q) => { g.globalAlpha = (1 - q) * .7; const l = g.createLinearGradient(0, a.y - 150, 0, a.y); l.addColorStop(0, 'rgba(255,224,122,0)'); l.addColorStop(1, 'rgba(255,240,180,.9)'); g.fillStyle = l; const w = 34 * (1 - q * .6); g.fillRect(a.x - w / 2, a.y - 150, w, 150); }); rune(a.zone, a.x, a.y, 40, HOLY, 1.8); rise(a.zone, a.x, a.y, 30, HOLY, { n: 40, h: 90, life: 1.8 }); burst(a.zone, a.x, a.y - 20, HOLY, { n: 40, sp: 120, up: 90, fall: 150, life: 1.1 }); if (!a.bot.on) { shake(a, 4); banner(a, `Level ${a.lvl}`, 'You have a skill point to spend. Press K', '#ffe27a'); } }
  if (a.bot.on) return; if (t === 'kill' && (d.boss || MOBS[d.type].elite)) shake(a, d.boss ? 7 : 3); if (t === 'loot') { flyTo(a, itemSrcG(d.g), gearCol(d.g)); if (d.g.r > 2) { banner(a, d.g.n, RAR[d.g.r].n, gearCol(d.g)); vx(a.zone, 2.2, 't', (g, q) => { shine(g, a.x, a.y - 60 * q, 60 * (1 - q), gearCol(d.g), .7 * (1 - q)); }); } } if (t === 'questdone') banner(a, 'Quest complete', QUESTS[d.id] ? QUESTS[d.id].n : '', '#bdf0a0');
});
const itemSrcG = g => { try { return gearSrc(g) || art(g.slot || 'w', gearCol(g)); } catch (e) { return art(g.slot || 'w', '#c8b48a'); } };

// ---------- dust, splashes, clouds, birds, thunder ----------
const step2 = {}; let cloudC = null; const softCloud = () => { if (cloudC) return cloudC; const c = cloudC = mk(420, 240), g = c.getContext('2d'), r = seeded('shade'); g.filter = 'blur(16px)'; g.fillStyle = '#0a1020'; for (let i = 0; i < 15; i++) { g.beginPath(); g.ellipse(90 + r() * 240, 80 + r() * 80, 34 + r() * 46, 20 + r() * 24, 0, 0, 7); g.fill(); } return c; };
let flock = null, nextFlock = 0, bolt = 0, nextBolt = 0; const stormy = () => rainy() && seeded('storm' + dayNo())() > .45;
{ const w0 = weather; weather = (g, a, d, cam, now) => {
  const k = a.zone, out = !d.inst, h = hourOf();
  if (out && k !== 'ship') { if (h > 6 && h < 19.5 && !rainy()) { g.globalAlpha = .13; for (let i = 0; i < 4; i++) { const x = ((i * 733 + now * .011) % (ZW + 600)) - 420, y = (i * 337 + Math.floor((i * 733 + now * .011) / (ZW + 600)) * 211) % ZH - 80; if (x < cam.x + VW && x + 520 > cam.x && y < cam.y + VH && y + 300 > cam.y) g.drawImage(softCloud(), x, y, 520, 300); } g.globalAlpha = 1; }
    if (now > nextFlock) { nextFlock = now + 16000 + Math.random() * 26000; if (h > 5 && h < 21 && !rainy()) { const s = Math.random() > .5 ? 1 : -1; flock = { t: now, s, x: s > 0 ? cam.x - 40 : cam.x + VW + 40, y: cam.y + VH * (.15 + Math.random() * .5), z: k, n: 5 + Math.random() * 5 | 0 }; } }
    if (flock && flock.z === k && now - flock.t < 12000) { const q = (now - flock.t) / 1000 * 74; for (let i = 0; i < flock.n; i++) { const r = Math.ceil(i / 2), x = flock.x + flock.s * (q - r * 13), y = flock.y + (i % 2 ? 1 : -1) * r * 8 + Math.sin(now / 700 + i) * 2, f = Math.sin(now / 95 + i * 1.3) * 3.2; g.fillStyle = 'rgba(8,10,20,.13)'; g.fillRect(x - 3, y + 74, 6, 2); g.strokeStyle = '#2a2430'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - 5, y - f); g.lineTo(x, y); g.lineTo(x + 5, y - f); g.stroke(); } } }
  w0(g, a, d, cam, now); if (d.inst || !rainyAt(k)) return;
  for (let i = 0; i < 16; i++) { const t = (now / 620 + i * .37) % 1, s = Math.floor(now / 620 + i * .37) * 7919 + i * 104729, x = cam.x + s % VW, y = cam.y + (s >> 3) % VH; g.strokeStyle = `rgba(200,220,240,${.5 * (1 - t)})`; g.lineWidth = .8; g.beginPath(); g.ellipse(x, y, 1 + t * 5, .6 + t * 2.4, 0, 0, 7); g.stroke(); }
  if (stormy()) { if (now > nextBolt) { nextBolt = now + 11000 + Math.random() * 24000; bolt = now; if (frontOwn(a)) thunder(.5 + Math.random() * 2); } const q = now - bolt; if (q < 260) { g.fillStyle = `rgba(226,234,255,${q < 70 || (q > 120 && q < 160) ? .42 : .14 * (1 - q / 260)})`; g.fillRect(cam.x, cam.y, VW, VH); } }
}; }
function thunder(w) { if (ui.skip || !heard()) return; const t = ac.currentTime + w; hiss(t, 2.8, .3 / (1 + w * .5), MX.amb, { type: 'lowpass', f: 420, f1: 70, a: .04, q: .4 }); hiss(t + .25, 1.8, .16 / (1 + w * .5), MX.amb, { type: 'lowpass', f: 190, f1: 60, a: .2, q: .5 }); }
{ const s0 = steerNow; steerNow = () => { s0(); if (ui.skip) return; const n = performance.now(); for (const k in wins) { const w = wins[k]; if (!w.cv || w.el.classList.contains('min')) continue; const a = acc(k.slice(3)); if (!a || !a.online) continue; const s = SHK[a.id], q = s ? (n - s.t) / 260 : 1; if (q < 1) { const m = s.m * (1 - q); w.cv.style.transform = `translate(${(Math.random() * 2 - 1) * m}px,${(Math.random() * 2 - 1) * m}px)`; } else if (s) { w.cv.style.transform = ''; delete SHK[a.id]; }
  if (a.moving && !(a.dead > 0) && n - (step2[a.id] || 0) > (a.ride ? 190 : 310)) { step2[a.id] = n; const z = a.zone; if (inWater(z, a.x, a.y)) wave(z, a.x, a.y, 17, ['#ffffff', '#cfeaf6', '#8ac4dc'], { d: .6, w: 2, fill: 0 }); else if (!ZONES[z].inst && !rainyAt(z)) { const dry = onRoad(z, a.x, a.y, 22) || ['shore', 'waste', 'gorge', 'flats'].includes(z); burst(z, a.x - (a.face || 1) * 4, a.y, dry ? DUST : LEAF, { n: dry ? 4 : 2, sp: 14, up: 13, fall: 34, life: .5, s: 2.4, r: 3, layer: 'g' }); } } } }; }
{ const h0 = SND.hurt; SND.hurt = () => { h0(); const S = sndSpot(); if (S) shake(S.a, 2.4); }; }

// ---------- finds: something glints in the grass ----------
// Only people see them. A bot walks straight past.
const LETTERS = [
  ['A page from a diary', 'Day nine. The lamplighters have asked me not to whistle. They say it whistles back.'], ['A shopping list', 'Oil. Wick. Bread. Eight silverfin. Apologize to Tarn. More oil.'], ['A note folded very small', 'Whoever finds this: I hid it well, then, didn\'t I. Well done. Put it back.'], ['A page from a logbook', 'Forty knights went down the stair at noon. At one they asked for more candles. At two they asked us to stop asking.'],
  ['Half a letter', '...and if the light on the far side goes out, do NOT row over to see why. That is how we lost the first two boats.'], ['A receipt', 'One vault, second hand. One door. No change given.'], ['A child\'s drawing', 'A woman holding a candle. She has been drawn smiling. Somebody has rubbed the smile out and drawn it again, twice.'], ['A soldier\'s letter', 'Dear Mum. It is not that dark. It is just that the dark is very interested in us.'],
  ['A sailor\'s note', 'East by south from Saltmere, nineteen days, there is a lamp nobody lit. The captain says it is a star. Stars do not blink back.'], ['A page of sums', 'Lamps in Lowmere: 212. Lamplighters: 6. Lamps lit last night: 213.'], ['A recipe', 'Boar pie. First, be certain about the boar.'], ['A torn poster', 'WANTED for the theft of one (1) river. Answers to "Toll".'],
];
const clearSpot = (z, x, y) => x > 70 && x < ZW - 70 && y > 130 && y < ZH - 70 && !inWater(z, x, y, 18) && !blocked(z, x, y) && !(z === 'town' && y > 380 && y < 880 && x < 1540) && !propsOf(z).some(p => Math.abs(p.x - x) < PROPS[p.t][0] / 2 + 6 && y < p.y + 14 && y > p.y - PROPS[p.t][1]);
const digWhere = a => { const L = Object.keys(WPOS).filter(z => z !== 'town' && zoneOpen(z) && ZONES[z].lv <= a.lvl + 4), r = Math.random; for (let i = 0; i < 400; i++) { const z = L[r() * L.length | 0], x = 120 + r() * (ZW - 240), y = 170 + r() * (ZH - 300); if (clearSpot(z, x, y) && !onRoad(z, x, y, 60)) return { z, x: Math.round(x), y: Math.round(y) }; } return { z: 'fields', x: 900, y: 420 }; };
function dropFind(a) { for (let i = 0; i < 60; i++) { const t = Math.random() * 6.28, R = 170 + Math.random() * 190, x = a.x + Math.cos(t) * R, y = a.y + Math.sin(t) * R * .7; if (clearSpot(a.zone, x, y)) { const q = Math.random(); a.find = { z: a.zone, x, y, k: q < .32 ? 'map' : q < .6 ? 'purse' : q < .84 ? 'parcel' : 'letter', till: G.t + 540 }; return true; } } return false; }
function takeFind(a) {
  const f = a.find; a.find = null; burst(f.z, f.x, f.y - 6, HOLY, { n: 26, sp: 60, up: 70, fall: 140 }); G.flags.finds = (G.flags.finds || 0) + 1; if (f.k === 'map' && a.tmap) f.k = 'purse';
  if (f.k === 'purse') { const g = Math.round((6 + a.lvl * 2.4) * rnd(.8, 1.5)); a.gold += g; a.earn += g; snd('coin'); tell(a, 'Somebody\'s purse', `${cash(g)}, and a button.`, 'good'); fx(a, `+${cash(g)}`, '#ffd76a'); }
  else if (f.k === 'parcel') { const N = Object.keys(ZONES[f.z].nodes), it = N.length ? NODES[N[Math.random() * N.length | 0]].item : 'tin_ore', n = ri(4, 8); snd('loot', 1); if (roomFor(a, it)) { give(a, it, n); tell(a, 'A parcel nobody came back for', `${n} ${ITEMS[it].n}.`, 'good'); } else { getItem(a, it, n); tell(a, 'A parcel nobody came back for', `${n} ${ITEMS[it].n}. Your bag is full, so the rest is waiting at the Bank.`, 'good'); } }
  else if (f.k === 'letter') { const L = LETTERS[(G.flags.lett = (G.flags.lett ?? Math.random() * 12 | 0) + 1) % LETTERS.length]; snd('take'); gainXp(a, 20 + a.lvl * 14); a.lett = L; openLetter(a.id); }
  else { a.mapp = (a.mapp || 0) + 1; snd('loot', 2); if (a.mapp >= 3) { a.mapp = 0; a.tmap = digWhere(a); banner(a, 'The map is whole', 'Press M. The X is yours', '#ffb45a'); tell(a, 'A treasure map', `The three pieces fit. The X is in ${ZONES[a.tmap.z].n}.`, 'good'); } else tell(a, 'A piece of a map', `${a.mapp} of 3. It has been torn on purpose.`, 'good'); }
}
function takeDig(a) {
  const T = a.tmap; a.tmap = null; G.flags.digs = (G.flags.digs || 0) + 1; const g = Math.round((30 + a.lvl * 11) * rnd(.9, 1.4)); a.gold += g; a.earn += g; burst(T.z, T.x, T.y, DUST, { n: 40, sp: 80, up: 90, fall: 170, life: 1 }); blast(T.z, T.x, T.y, 46, HOLY, .25); shake(a, 5); snd('chop'); snd('loot', 4); loot(a, makeGear(a.lvl + 1, 3.4)); tell(a, 'Buried treasure', `${cash(g)}, and something wrapped in a coat.`, 'good');
}
const openLetter = id => openWin('lett:' + id, { w: 380, title: () => (acc(id) && acc(id).lett || [''])[0], render: () => { const L = acc(id) && acc(id).lett; return L ? `<div class="lettr"><p>${esc(L[1])}</p></div>` : ''; } });
let lastF = 0; setInterval(() => { try {
  const n = performance.now(), dt = Math.min(2, (n - lastF) / 1000); lastF = n; if (!G || ui.skip || !G.speed) return; const S = sndSpot(), a = S && S.act && S.a; if (!a || a.bot.on || a.dead > 0) return;
  if (a.find && (a.find.till < G.t || a.find.z !== a.zone)) a.find = null; if (a.find && Math.hypot(a.find.x - a.x, a.find.y - a.y) < 24) takeFind(a); if (a.tmap && a.tmap.z === a.zone && Math.hypot(a.tmap.x - a.x, a.tmap.y - a.y) < 22) takeDig(a);
  if (ZONES[a.zone].inst || a.zone === 'town' || a.find) return; if (a.moving || a.work > 0 || a.combat > 0) a.fT = (a.fT || 0) + dt; if (a.fT > (a.fN || 70)) { a.fT = 0; a.fN = rnd(110, 210); if (dropFind(a)) snd('take'); }
} catch (e) { if (!oops.find) { oops.find = 1; console.error('finds', e); } } }, 400);
{ const p0 = paintThings; paintThings = (g, a, z, now, vis, L) => { p0(g, a, z, now, vis, L);
  const f = a.find; if (f && f.z === a.zone && vis(f)) L.push([f.y, () => { const q = .5 + .5 * Math.sin(now / 260); shine(g, f.x, f.y - 5, 20 + q * 8, '#ffe27a', .55); const k = { map: '#e8d29a', purse: '#a5713f', parcel: '#b08a5a', letter: '#f4ead0' }[f.k]; g.fillStyle = INK; g.fillRect(f.x - 7, f.y - 10, 14, 11); g.fillStyle = k; g.fillRect(f.x - 5.5, f.y - 8.5, 11, 8); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(f.x - 5.5, f.y - 4, 11, 1.4); for (let i = 0; i < 4; i++) { const t = (now / 1300 + i / 4) % 1; g.globalAlpha = 1 - t; g.fillStyle = '#fff6c8'; const x = f.x + Math.cos(i * 1.9) * 11, y = f.y - 6 - t * 24; g.fillRect(x - .7, y - 3, 1.5, 6); g.fillRect(x - 3, y - .7, 6, 1.5); } g.globalAlpha = 1; }]);
  const T = a.tmap; if (T && T.z === a.zone && vis(T)) L.push([T.y - 200, () => { g.strokeStyle = '#7a1c12'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(T.x - 12, T.y - 7); g.lineTo(T.x + 12, T.y + 7); g.moveTo(T.x + 12, T.y - 7); g.lineTo(T.x - 12, T.y + 7); g.stroke(); g.strokeStyle = '#d8402a'; g.lineWidth = 2.6; g.stroke(); }]); }; }
{ const m0 = marksOf; marksOf = (a, K) => { const L = m0(a, K); if (a.tmap && zoneOpen(a.tmap.z)) { const [u, v] = mapXY(a.tmap.z, a.tmap.x, a.tmap.y); L.push({ z: a.tmap.z, zx: a.tmap.x, zy: a.tmap.y, u, v, k: 'a', r: 13, area: 1, n: 'Buried treasure', d: `X marks a spot in ${ZONES[a.tmap.z].n}. Click to walk there` }); } return L; }; }
{ const s0 = screen; screen = (g, a, z, d, sc, now) => { s0(g, a, z, d, sc, now); const b = BANN[a.id], t = b ? (now - b.at) / 1000 : 9; if (t < 2.8 && t >= 0) { g.globalAlpha = t < .15 ? t / .15 : t > 2.1 ? (2.8 - t) / .7 : 1; const k = t < .22 ? 1.35 - t * 1.6 : 1; label(g, b.t, VW / 2, VH * .3, b.c, 25 * k, 'Georgia,serif'); if (b.s) label(g, b.s, VW / 2, VH * .3 + 15, '#efe4d0', 9.5); g.globalAlpha = 1; } if (a.strk > 1 && !a.bot.on && (a.work > 0 || performance.now() - (a.strkT || 0) < 2500)) label(g, `${a.strk} in a row`, VW / 2, VH - 92, a.strk > 4 ? '#ffb03a' : '#ffe9a8', 9 + Math.min(5, a.strk * .5)); }; }
{ const j0 = jAlso; jAlso = () => { const L = j0(), a = G.accs.find(a => a.tmap && !a.banned), m = G.accs.find(a => a.mapp && !a.banned); if (a) L.push(`${a.name} has a treasure map. The X is in ${ZONES[a.tmap.z].n}. It's on the world map, M.`); else if (m) L.push(`${m.name} found ${m.mapp} of 3 pieces of a map. Things like that only turn up when I play myself.`); const y = yday(); if (y) L.push(y); return L; }; }

// ---------- what yesterday was worth ----------
listeners.push((t, d) => { if (t === 'day') { const m = G.stats.usd - (G.flags.usd0 ?? G.stats.usd), g = G.stats.gold - (G.flags.gold0 ?? G.stats.gold); G.flags.usd0 = G.stats.usd; G.flags.gold0 = G.stats.gold; const best = G.flags.bestD || 0; G.yday = { m, g, best: m > best && best > 0 ? 1 : 0 }; if (m > best) G.flags.bestD = m; } });
const yday = () => { const y = G.yday; return y && (y.m > .5 || y.g > 20) ? `Yesterday: ${y.m > .5 ? usd(y.m) : 'no money'}${y.g > 20 ? ` and ${cash(y.g)} in the Bank` : ''}.${y.best ? ' Best day so far.' : G.flags.bestD > y.m + 1 ? ` My best is ${usd(G.flags.bestD)}.` : ''}` : ''; };
C.shk = (x, v, e) => { localStorage.ih_shake = e.checked ? '1' : '0'; };
