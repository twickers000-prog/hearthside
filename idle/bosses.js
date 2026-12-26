// Idle Hands - what makes a boss a boss: more tricks, a word on screen about each one, and a temper that changes as the fight goes on. Also how ordinary monsters gang up. No drawing except the ground paint.

// ---------- new tricks ----------
// in: safe right next to the boss. soak: somebody has to stand in it. mk: it follows one person. pool: it stays. reel: it drags you in. hid: nothing to see on the ground. late: how long after the first one.
const HINTS = { Slam: 'Step out of the red', Charge: 'Get out of the way', 'Wide Swing': 'Back off', 'Falling Sky': 'Keep moving', 'Calling for help': 'More are coming' };
Object.assign(MOVES, {
  wave: { n: 'Shockwave', h: 'Step to one side', t: 1.5, f: (k, m, v) => { const a = Math.atan2(v.y - m.y, v.x - m.x); return [...Array(6)].map((_, i) => ({ x: m.x + Math.cos(a) * (40 + i * 50), y: m.y + Math.sin(a) * (40 + i * 50) * .8, r: 36, d: 1.9, late: i * .2 })); } },
  cross: { n: 'Four Winds', h: 'Stand between the lines', t: 1.9, f: (k, m) => { const o = (m.cw = ((m.cw || 0) + 1) % 2) * Math.PI / 4, L = [{ x: m.x, y: m.y, r: 34, d: 1.6 }]; for (let q = 0; q < 4; q++) for (let i = 1; i < 5; i++) L.push({ x: m.x + Math.cos(o + q * Math.PI / 2) * i * 52, y: m.y + Math.sin(o + q * Math.PI / 2) * i * 52 * .7, r: 32, d: 1.8, late: i * .1 }); return L; } },
  donut: { n: 'Outer Dark', h: 'Get in close', t: 2.5, f: (k, m) => [{ x: m.x, y: m.y, r: 210, in: 62, d: 2.4 }] },
  pool: { n: 'Spill', h: 'Don\'t stand in it', t: 1.6, f: (k, m, v, L) => L.slice().sort(() => Math.random() - .5).slice(0, 2).map(q => ({ x: q.x, y: q.y, r: 46, d: 1, pool: 1 })) },
  soak: { n: 'Heavy Weather', h: 'Stand in the blue, or everyone is hit', t: 3.4, f: (k, m, v, L) => { const B = bndAt(k, m), a = Math.random() * 6.28, n = L.length > 4 ? 2 : 1; return [...Array(n)].map((_, i) => ({ x: clamp(m.x + Math.cos(a + i * 3) * 100, B[0] + 30, B[1] - 30), y: clamp(m.y + Math.sin(a + i * 3) * 64, B[2] + 20, B[3] - 20), r: 40, d: 1.5, soak: 1 })); } },
  mark: { n: 'Marked', h: 'It follows. Keep moving, away from the others', t: 3, f: (k, m, v, L) => { const q = pick(L.length > 1 ? L.filter(p => p !== v) : L); return [{ x: q.x, y: q.y, r: 58, d: 2.2, mk: q.id }]; } },
  reel: { n: 'Come Here', h: 'You\'ll be dragged in. Then run', t: 1.4, f: (k, m) => { m.nx = 'ring'; return [{ x: m.x, y: m.y, r: 420, d: 0, hid: 1, reel: 1 }]; } },
  ward: { n: 'Hard Shell', h: 'Break the shell before it bursts', t: 8, f: (k, m) => { m.shield = Math.round(mobMax(m) * .055); return [{ x: m.x, y: m.y, r: 600, d: 2.3, hid: 1, shell: 1 }]; } },
});
for (const q of Object.values(MOVES)) if (q.h) HINTS[q.n] = q.h;
const TRICKS = {
  sow: 'charge slam wave', reeve: 'ring adds mark slam donut', bellows: 'ring wave slam reel', abbess: 'rain adds soak slam pool', ninth: 'rain charge pool ring ward slam donut', wbCrow: 'ring slam adds donut mark', wbReed: 'rain slam charge reel pool', wbRain: 'rain ring cross slam soak', wbFire: 'ring rain adds pool slam ward',
  foghorn: 'ring charge wave slam reel', widow: 'rain adds soak slam mark', lastlight: 'rain ring cross charge ward slam donut soak', toll: 'slam ring wave ward', capA: 'slam charge wave', capB: 'charge ring slam cross', capC: 'slam rain charge ward', capS: 'charge slam ring mark', capF: 'ring slam charge donut', vat: 'ring slam pool', scrump: 'charge slam pool ring',
  galley: 'rain slam pool', almost: 'charge adds rain reel', skald: 'ring rain soak', jarl: 'slam adds ring donut ward', herald: 'ring adds cross', regent: 'rain slam mark soak', kingw: 'slam charge rain cross ring ward donut', wick: 'rain slam adds soak pool',
  cvFore: 'slam ring wave', cvJack: 'charge slam mark', cvRoot: 'rain slam pool', cvTimb: 'slam ring charge wave', cvSoot: 'adds ring pool slam', cvLich: 'rain adds slam pool', cvLake: 'charge rain ring reel', cvEcho: 'ring donut rain', cvThir: 'slam charge rain cross', cvHeld: 'ring slam rain ward', cvWhite: 'ring slam rain donut', cvShar: 'adds rain ring cross', cvKing: 'slam adds charge reel', cvDraf: 'rain slam ring mark',
};
for (const t in TRICKS) { const m = (Object.getOwnPropertyDescriptor(MOBS, t) || {}).value; if (m) m.moves = TRICKS[t].split(' '); }
// What they say at two thirds and one third. The second time, they mean it.
const TEMPER = {
  sow: ['A long, offended squeal.', 'She\'s stopped being a dame about it.'], reeve: ['You haven\'t paid. Nobody has paid.', 'Then I\'ll take it out of the barn!'], bellows: ['The bellows draw in a breath.', 'The whole room breathes with him.'], abbess: ['Kneel. It\'s warmer lower down.', 'Then burn standing!'], ninth: ['Eight of you came before.', 'NINE IS ENOUGH.'],
  wbCrow: ['The straw starts to hum.', 'All the fields are watching now.'], wbReed: ['The rent on this fen is overdue.', 'I\'ll have it in boots!'], wbRain: ['It gets worse before it gets worse.', 'It was ALWAYS going to be a Tuesday.'], wbFire: ['It remembers every house.', 'It wants them back.'],
  foghorn: ['A note you feel in your teeth.', 'Louder. How is it louder?'], widow: ['He said one more night.', 'He said that every night!'], lastlight: ['The beam finds you.', 'There\'s nowhere it isn\'t looking.'], toll: ['The price just went up.', 'Exact change only!'],
  capA: ['Is that all? I\'ve had worse porridge.', 'Right. That\'s mutiny!'], capB: ['Form up! Oh, you\'re all lying down.', 'For the King! Whoever he is!'], capC: ['I was marching before you were walking.', 'No retreat! I\'ve forgotten how!'], capS: ['That\'s a good coat. I\'ll try to miss it.', 'Changed my mind about the coat!'], capF: ['This was our hill first.', 'It will be our hill last!'],
  vat: ['It bubbles over.', 'Something in there is angry about the recipe.'], scrump: ['Drink up!', 'Time, ladies and gentlemen!'], galley: ['You\'re late for dinner.', 'You ARE dinner!'], almost: ['I nearly had you.', 'I nearly had EVERYTHING!'], skald: ['He\'s changed key.', 'This verse is about you.'], jarl: ['Who opened the door?', 'You\'ve let the cold OUT.'], herald: ['Announcing: you. Briefly.', 'Hear ye. Hear THIS.'], regent: ['Do be brief.', 'I have been regent for ninety years. I can wait.'], kingw: ['Where is my crown?', 'Then I\'ll have your head for it!'], wick: ['Down to the thick part.', 'I burn at BOTH ends!'],
};
const bossAct = (k, m, v, L, M) => { const q = MOVES[M]; teleFor(k, m, q.f(k, m, v, L), q.n, q.t); emit('bosscast', { k, m, n: q.n }); };
teleFor = (k, m, L, n, T) => { const late = Math.max(0, ...L.map(s => s.late || 0)); Z[k].tele.push(...L.map(s => ({ ...s, t: T + (s.late || 0), T: T + (s.late || 0), mid: m.id, miss: {} }))); m.cast = { n, t: T + late + .15, T: T + late + .15 }; };
// One patch of ground going off. P is whoever this PC has to answer for.
function teleLand(k, m, s, P) {
  const x = (MOBS[m.type].pvp ? foeDmg(m) : mobDmg(m.type)) * s.d, all = foesOf(k, m), say = (p, t, c) => { if (isAcc(p) && !p.bot.on) fx(p, t, c); };
  if (s.reel) { P.forEach((p, i) => { if (dist(p, m) < 60) return; const q = freeSpot(k, m.x + Math.cos(i * 2.1) * 34, m.y + 14 + Math.sin(i * 2.1) * 20); p.x = q.x; p.y = q.y; if (isAcc(p)) { p.order = null; fx(p, 'Dragged in', '#ffb08a'); } }); return; }
  if (s.shell) { m.shield = 0; P.forEach(p => strike(p, x)); return; }
  if (s.soak) { const n = all.filter(p => inTele(p, s, 1.1)).length; P.forEach(p => { if (!n) strike(p, x); else if (inTele(p, s, 1.1)) { strike(p, x * .8 / n); say(p, 'Held', '#9fe8ff'); } }); return; }
  P.forEach(p => { const hit = inTele(p, s) && !(s.in && inTele(p, { x: s.x, y: s.y, r: s.in })); if (hit) strike(p, x); else if (inTele(p, s, 1.5)) say(p, 'Dodged', '#9fe8ff'); });
}
// Puddles bite every so often for as long as they lie there.
function poolTick(k, m, s, P, dt) { if ((s.b = (s.b === undefined ? .8 : s.b) - dt) > 0) return; s.b = .8; P.forEach(p => { if (inTele(p, s, .92)) strike(p, mobDmg(m.type) * .45); }); }
const follow = (k, m, s) => { if (!s.mk || s.t < .5) return; const p = foesOf(k, m).find(p => p.id === s.mk); if (p) { s.x = p.x; s.y = p.y; } };
teleTick = (k, dt) => {
  const z = Z[k]; if (!z.tele.length) return; const add = []; z.tele = z.tele.filter(s => {
    const m = z.mobs.find(o => o.id === s.mid && !(o.dead > 0)); if (!m) return false; if (s.lie) { poolTick(k, m, s, foesOf(k, m), dt); return (s.t -= dt) > 0; }
    if (!m.cast) { if (s.shell) m.shield = 0; if (!s.cut) z.tele.forEach(q => { if (q.mid === s.mid) q.cut = 1; }); if (z.fx.length < 40 && !z.tele.some(q => q !== s && q.mid === s.mid && q.told)) { s.told = 1; z.fx.push({ x: m.x, y: m.y - 40, t: 1, txt: s.broke ? 'Broken!' : 'Interrupted!', c: '#9fe8ff' }); } return false; }
    follow(k, m, s); if ((s.t -= dt) > 0) return true; if (!s.hid) z.fx.push({ x: s.x, y: s.y, t: .5, ring: s.r, txt: '', c: s.soak ? '#6ab8ff' : '#ff7a3a' }); if (s.go) { m.x = s.x; m.y = s.y; }
    if (s.pool) add.push({ x: s.x, y: s.y, r: s.r, t: 9, T: 9, mid: m.id, lie: 1, d: 0, miss: {} }); teleLand(k, m, s, foesOf(k, m)); return false; }); z.tele.push(...add);
};
// Somebody on your side always goes and stands in the blue.
{ const d0 = dodge; dodge = (p, k, dt, sp, odds) => {
  const T = Z[k].tele, s = T.find(s => s.soak); if (s && !isTank(p) && s.T - s.t > .6) { const m = Z[k].mobs.find(o => o.id === s.mid), L = m ? foesOf(k, m).filter(q => !isTank(q) && !(isAcc(q) && !q.bot.on)) : []; if (L.length && L.slice().sort((a, b) => dist(a, s) - dist(b, s))[0] === p) { const d = Math.hypot(s.x - p.x, s.y - p.y); if (d > 8) { p.x += (s.x - p.x) / d * sp * dt; p.y += (s.y - p.y) / d * sp * dt; p.face = s.x > p.x ? 1 : -1; p.moving = true; } return true; } }
  const o = T.find(s => s.in && inTele(p, s, 1.05)); if (o) { if (inTele(p, { x: o.x, y: o.y, r: o.in }, .8)) return false; if (o.miss[p.id] === undefined) o.miss[p.id] = Math.random() > odds ? 9 : rnd(.15, .6); if (o.miss[p.id] > 1 || o.T - o.t < o.miss[p.id]) return false; const d = dist(p, o) || 1; p.x += (o.x - p.x) / d * sp * dt; p.y += (o.y - p.y) / d * sp * dt; p.face = o.x > p.x ? 1 : -1; p.moving = true; return true; }
  const F = T.filter(s => s.hid || s.soak || s.in || (s.mk && s.t > 1.2)); if (!F.length) return d0(p, k, dt, sp, odds); const keep = Z[k].tele; Z[k].tele = keep.filter(s => !F.includes(s)); try { return d0(p, k, dt, sp, odds); } finally { Z[k].tele = keep; } }; }
{ const b0 = bossTick; bossTick = (k, m, dt) => {
  const t = MOBS[m.type]; if (t.pvp) return b0(k, m, dt); if (m.cast && m.cast.n === 'Hard Shell' && !(m.shield > 0)) { m.cast = null; m.stun = 2.6; Z[k].tele.forEach(s => { if (s.mid === m.id && s.shell) s.broke = 1; }); return; }
  const f = m.hp / mobMax(m); if (!m.tgt && !m.pull) { m.ph = 0; m.shield = 0; } else if (!(m.dead > 0) && (f < .33 ? 2 : f < .66 ? 1 : 0) > (m.ph || 0)) { m.ph = f < .33 ? 2 : 1; m.sp = Math.min(m.sp || 0, .6); const T = TEMPER[m.type]; if (T) emit('bosstalk', { k, m, s: T[m.ph - 1] }); if (m.ph === 2) m.nx = t.moves[t.moves.length - 1]; }
  if (m.nx && !m.cast && !(m.stun > 0) && (m.tgt || m.pull) && (m.sp || 0) <= dt + (m.nx === 'ring' ? 5 : 0)) { const L = foesOf(k, m); if (L.length) { const M = m.nx; m.nx = 0; m.sp = m.ph === 2 ? 4 : 6; const v = L.find(p => p.id === m.tgt) || L[0]; bossAct(k, m, v, L, M); return; } }
  b0(k, m, dt); }; }
listeners.push((t, d) => { if (t === 'bosstalk') { d.m.say = [d.s, performance.now()]; if (!ui.skip) for (const a of G.accs) if (a.online && a.zone === d.k && !a.bot.on && dist(a, d.m) < 500) sysLine(a, `${mobName(d.m)}: ${d.s}`); } });
{ const p0 = paintThings; paintThings = (g, a, z, now, vis, L) => { p0(g, a, z, now, vis, L); for (const m of z.mobs) { if (m.dead > 0 || !vis(m)) continue; const t = MOBS[m.type], k = (t.k || 1) * (t.boss ? 1.75 : 1.2), y = m.y - (t.look !== 'human' ? 30 : 47) * k - 16;
  if (m.say && now - m.say[1] < 4500) L.push([ZH + 60, () => label(g, m.say[0], m.x, y - 14, '#ffe2a0', 9)]); else if (m.cast && HINTS[m.cast.n] && dist(a, m) < 420) L.push([ZH + 60, () => label(g, HINTS[m.cast.n], m.x, y - 12, '#fff4d0', 8)]);
  if (m.shield > 1) L.push([m.y + .3, () => { g.strokeStyle = 'rgba(150,215,255,.9)'; g.fillStyle = 'rgba(120,190,255,.16)'; g.lineWidth = 2; g.beginPath(); g.ellipse(m.x, m.y - 20 * k, 20 * k, 27 * k, 0, 0, 7); g.fill(); g.stroke(); }]); } }; }

// ---------- the ground paint ----------
{ const t0 = paintGround; paintGround = (g, a, z, now) => { const all = z.tele, odd = all.filter(s => s.hid || s.soak || s.in || s.lie || s.mk); if (!odd.length) return t0(g, a, z, now); z.tele = all.filter(s => !odd.includes(s)); try { t0(g, a, z, now); } finally { z.tele = all; }
  for (const s of odd) { if (s.hid) continue; const f = 1 - s.t / s.T, E = (r, back) => g.ellipse(s.x, s.y, r, r * .6, 0, 0, 6.2832, !!back); g.beginPath();
    if (s.lie) { const q = Math.min(1, s.t); E(s.r * (.94 + Math.sin(now / 300 + s.x) * .03)); g.fillStyle = `rgba(190,60,20,${.42 * q})`; g.fill(); g.strokeStyle = `rgba(255,150,60,${.8 * q})`; g.lineWidth = 1.6; g.stroke(); g.fillStyle = `rgba(255,190,90,${.7 * q})`; for (let i = 0; i < 6; i++) { const u = i * 1.05 + s.y, r = s.r * .62 * ((i * .37) % 1 + .2), b = (now / 700 + i * .3) % 1; g.beginPath(); g.arc(s.x + Math.cos(u) * r, s.y + Math.sin(u) * r * .6 - b * 6, 2.4 * (1 - b), 0, 7); g.fill(); } continue; }
    const blue = s.soak, c = blue ? '90,170,255' : s.mk ? '255,170,40' : '255,50,30'; E(s.r); if (s.in) E(s.in, 1); g.fillStyle = `rgba(${c},.22)`; g.fill(); g.strokeStyle = `rgba(${c},.95)`; g.lineWidth = f > .75 ? 2.6 : 1.6; g.stroke(); g.beginPath(); if (s.in) { E(s.in + (s.r - s.in) * f); E(s.in, 1); } else E(s.r * f); g.fillStyle = `rgba(${c},.34)`; g.fill(); if (blue || s.mk) label(g, blue ? 'Stand here' : '!', s.x, s.y - 4, '#fff', 8); } }; }

// ---------- a crowd of them ----------
// What hits everything around hits a wider ring, so gathering a few of them up is worth it.
const WIDE = 1.35; crowd = (a, m, r) => foes(a.zone, m, r * WIDE).filter(o => o === m || o.tgt || ZONES[a.zone].inst); { const r0 = ringFx; ringFx = (z, p, r, c) => r0(z, p, r * WIDE, c); }
// Things about your own level, or above, come at you if you walk up. Farmyard things only mind if you start it. People with friends nearby shout for them.
const MILD = { rat: 1, pig: 1, crow: 1, jelly: 1, brine: 1, thief: 0 }, GANGS = m => MOBS[m.type].look === 'human' || /ogre/.test(MOBS[m.type].px || '');
const reachOf = (a, m) => clamp(92 + (MOBS[m.type].lv - a.lvl) * 9, 0, 140);
{ const t0 = tickZone; tickZone = (k, dt) => { const d = ZONES[k]; if (!d.inst && !d.city && k !== 'town') for (const a of G.accs) { if (!a.online || a.real || a.zone !== k || a.bot.on || a.dead > 0 || a.lvl < 4 || a.ride || below(a) || (a.agT = (a.agT || 0) - dt) > 0) continue; a.agT = .35; if (buffOf(a, 'hide') || (typeof watched === 'function' && watched(k, a))) continue;
    for (const m of Z[k].mobs) if (!m.tgt && !(m.dead > 0) && !m.cv && !(m.stun > 0) && !(m.home > 0) && !MOBS[m.type].boss && !MILD[m.type] && Math.abs(m.x - a.x) < 140 && dist(a, m) < reachOf(a, m)) { m.tgt = a.id; m.moan = 1; fx(a, '!', '#ff8a6a'); } }
  for (const m of Z[k].mobs) { if (m.dead > 0) { m.moan = 0; m.home = 0; continue; } if (m.home > 0) m.home -= dt; if (!m.tgt || d.inst || m.cv) { m.moan = 0; continue; } if (!m.sg && !MOBS[m.type].boss && !MOBS[m.type].wb && Math.hypot(m.x - m.hx, m.y - m.hy) > 760) { m.tgt = null; m.home = 6; m.slam = null; continue; }
    if (m.moan !== 2 && GANGS(m) && !MILD[m.type]) { m.moan = 2; const a = G.accs.find(a => a.id === m.tgt); if (a && !a.bot.on) { const o = Z[k].mobs.filter(o => o !== m && o.type === m.type && !o.tgt && !(o.dead > 0) && !(o.home > 0) && dist(o, m) < 100).sort((p, q) => dist(p, m) - dist(q, m))[0]; if (o) { o.tgt = m.tgt; o.moan = 2; } } } }
  t0(k, dt); }; }
