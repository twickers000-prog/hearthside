// Idle Hands - what each class can do: seven abilities, a resource, three skill trees. And a fourth class. No DOM.

// ---------- the Poacher ----------
CLASSES.poacher = { n: 'Poacher', d: 'A bow, a snare and a dog. Fights from range and never quite alone.', hp: .95, atk: 1.1, arm: .92, range: 96, c: '#7a9a4a' };
Object.assign(CLASSES.bulward, { d: 'Heavy armor and a long pike. Holds a crowd still so others can work.' });
Object.assign(CLASSES.hexer, { d: 'Rots things from a distance, then pulls the thread. Breaks easily.' });
Object.assign(CLASSES.mender, { d: 'Heals, shields and burns. Everybody wants one, nobody says thank you.' });

// Hitting things fills this. The bigger abilities spend it.
const POWER = { bulward: ['Grit', '#e09a3a'], hexer: ['Dread', '#a567e8'], mender: ['Warmth', '#ff8f4a'], poacher: ['Focus', '#79b84a'] };
const gain = (a, n) => { a.pwr = clamp((a.pwr || 0) + n * (1 + bon(a, 'pow')), 0, 100); };
const buffOf = (a, k) => ((a.bf || {})[k] || 0) > 0, buff = (a, k, s) => { (a.bf = a.bf || {})[k] = Math.max(a.bf[k] || 0, s); };
const BUFFN = { fed: 'Well fed', hold: 'Holding the line', stand: 'Last Stand', night: 'Long Night', hide: 'Lying low', pack: 'The pack is loose', colors: 'Colors High', bark: 'Dog has its attention' };
const DOGS = ['Biscuit', 'Turnip', 'Mister Hob', 'Gravy', 'Plank', 'Duchess', 'Soot', 'Crumpet'], dogName = a => DOGS[Math.floor(seeded('dog' + a.name)() * DOGS.length)];

const foes = (z, p, r) => Z[z].mobs.filter(o => !(o.dead > 0) && dist(o, p) < r);
let ringFx = (z, p, r, c) => Z[z].fx.push({ x: p.x, y: p.y, t: .7, ring: r, txt: '', c });
const fits = (o, inst) => o.hp > 0 && (inst || o.tgt !== undefined);
function rot(a, m, mul, secs, n, c) { const d = attack(a) * mul * (1 + bon(a, 'dot')); (m.dots = (m.dots || []).filter(q => !(q.by === a.id && q.n === n))).push({ by: a.id, d: d / secs, t: secs, n, c, k: 0 }); }
let crowd = (a, m, r) => foes(a.zone, m, r).filter(o => o === m || o.tgt || ZONES[a.zone].inst);
const party = a => [a, ...mates(a)];
const ward = (a, b, f) => { b.shield = Math.max(b.shield || 0, maxHp(b) * f * (1 + bon(a, 'shield'))); b.shmax = b.shield; fx(b, 'Shielded', '#ffe9a8'); };

// n name, d what it does, cd seconds, lv level, cost of the resource, far: needs no target, ai: when a bot should use it
const SPELLS = {
  bulward: [
    { n: 'Brace', d: 'Halves damage taken for 6 s', cd: 14, lv: 1, far: 1, ai: a => a.combat > 0 && a.hp < maxHp(a) * .85, use: a => { a.brace = 6; if (bon(a, 'cap_unmoved')) a.hp = Math.min(maxHp(a), a.hp + maxHp(a) * .25); fx(a, 'Brace', '#ffd08a'); } },
    { n: 'Shove', d: 'Double damage, and the target staggers for 2 s', cd: 8, lv: 3, use: (a, m) => { m.stun = Math.max(m.stun || 0, 2); m.cast = null; hitMob(a, m, attack(a) * 2.1); } },
    { n: 'Rally', d: 'You and your group get back 20% health', cd: 20, lv: 6, far: 1, ai: a => party(a).some(b => b.hp < maxHp(b) * .7), use: a => party(a).forEach(b => { b.hp = Math.min(maxHp(b), b.hp + maxHp(b) * .2); fx(b, 'Rally', '#ffe08a'); if (bon(a, 'cap_banner')) buff(b, 'colors', 8); }) },
    { n: 'Skewer', d: 'A deep thrust that bleeds for 6 s', cd: 5, lv: 9, cost: 30, use: (a, m) => { hitMob(a, m, attack(a) * 1.9); if (!(m.dead > 0)) rot(a, m, 1.4, 6, 'Bleeding', '#ff6a5a'); } },
    { n: 'Hold the Line', d: 'Every enemy close by turns on you, and you take 40% less damage for 8 s', cd: 22, lv: 13, far: 1, ai: a => a.combat > 0 && foes(a.zone, a, 130).filter(o => o.tgt).length > 1, use: a => { buff(a, 'hold', 8 + bon(a, 'holdt')); ringFx(a.zone, a, 130, '#ffd08a'); foes(a.zone, a, 130).filter(o => o.tgt || ZONES[a.zone].inst).forEach(o => { o.tgt = a.id; }); fx(a, 'Hold!', '#ffd08a'); } },
    { n: 'Sweep', d: 'Hits everything around you', cd: 7, lv: 18, cost: 40, ai: (a, m) => crowd(a, a, 70).length > 1, use: (a, m) => { ringFx(a.zone, a, 70, '#ffe0a0'); crowd(a, a, 70).concat(dist(a, m) < 70 ? [] : [m]).forEach(o => hitMob(a, o, attack(a) * 1.9 * (1 + bon(a, 'aoe')))); } },
    { n: 'Last Stand', d: 'For 8 s nothing can finish you off', cd: 90, lv: 24, far: 1, ai: a => a.combat > 0 && a.hp < maxHp(a) * .25, use: a => { buff(a, 'stand', 8); a.hp = Math.max(a.hp, maxHp(a) * .2); fx(a, 'Last Stand', '#ff9a4a'); } },
  ],
  hexer: [
    { n: 'Withering Bolt', d: 'One hit for 3x damage', cd: 9, lv: 1, use: (a, m) => { const d = attack(a) * 3 * (1 + bon(a, 'abp')); hitMob(a, m, d); if (bon(a, 'cap_echo') && !(m.dead > 0)) hitMob(a, m, d / 2); } },
    { n: 'Cinder Ring', d: 'Burns everything around your target', cd: 12, lv: 3, use: (a, m) => { const c = { x: m.x, y: m.y }; ringFx(a.zone, c, 64, '#ff8a3a'); crowd(a, c, 64).forEach(o => { hitMob(a, o, attack(a) * 1.7 * (1 + bon(a, 'aoe'))); if (bon(a, 'cap_fire') && !(o.dead > 0)) rot(a, o, 1.2, 6, 'Burning', '#ff8a3a'); }); } },
    { n: 'Step Aside', d: 'Flicker away from danger and lose your pursuers', cd: 16, lv: 6, far: 1, ai: (a, m) => a.hp < maxHp(a) * .3 && !ZONES[a.zone].inst, use: (a, m) => { const f = m ? Math.atan2(a.y - m.y, a.x - m.x) : a.face > 0 ? Math.PI : 0, B = bnd(a.zone); ringFx(a.zone, a, 26, '#c49aff'); a.x = clamp(a.x + Math.cos(f) * 130, B[0] + 20, B[1] - 20); a.y = clamp(a.y + Math.sin(f) * 130, B[2] + 16, B[3] - 16); a.order = null; Z[a.zone].mobs.forEach(o => { if (o.tgt === a.id) { o.tgt = null; o.slam = null; } }); if (bon(a, 'sidesh')) ward(a, a, bon(a, 'sidesh')); } },
    { n: 'Festering Word', d: 'Rots the target for 9 s. Good to leave behind you', cd: 6, lv: 9, ai: (a, m) => !(m.dots || []).some(q => q.by === a.id && q.n === 'Festering'), use: (a, m) => { rot(a, m, 3.4, 9, 'Festering', '#c49aff'); m.tgt = m.tgt || a.id; fx(a, 'Festering Word', '#c49aff'); } },
    { n: 'Unravel', d: 'A heavy blow, half as strong again for everything already rotting or burning on the target', cd: 6, lv: 13, cost: 50, use: (a, m) => { const k = (m.dots || []).length; hitMob(a, m, attack(a) * 3 * (1 + k * .5)); } },
    { n: 'Hush', d: 'Silences the target. It does nothing at all for 4 s', cd: 26, lv: 18, ai: (a, m) => m.cast || m.slam || MOBS[m.type].elite, use: (a, m) => { m.stun = 4 + bon(a, 'hush'); m.slam = null; m.cast = null; fx(a, 'Hush', '#e0c8ff'); } },
    { n: 'Long Night', d: 'For 10 s you hit 30% harder and half as fast again', cd: 75, lv: 24, cost: 40, ai: (a, m) => MOBS[m.type].elite || m.rare, use: a => { buff(a, 'night', 10); ringFx(a.zone, a, 50, '#7a4ae0'); fx(a, 'Long Night', '#b98aff'); } },
  ],
  mender: [
    { n: 'Kindle', d: 'Heals you and everyone near you for 35%', cd: 12, lv: 1, far: 1, ai: a => a.hp < maxHp(a) * .7 || partyHurt(a), use: (a, m) => { party(a).forEach(b => { const h = maxHp(b) * .35 * (1 + bon(a, 'abp')); if (bon(a, 'cap_roof')) b.brace = 4; b.hp = Math.min(maxHp(b), b.hp + h); fx(b, '+' + Math.round(h), '#7ff0a8'); }); if (bon(a, 'cap_back') && m) hitMob(a, m, attack(a) * 2); } },
    { n: 'Scald', d: 'Hot oil. Double damage', cd: 8, lv: 3, use: (a, m) => hitMob(a, m, attack(a) * 2.1) },
    { n: 'Long Light', d: 'Your group heals steadily for 10 s', cd: 24, lv: 6, far: 1, ai: a => a.combat > 0 && party(a).some(b => b.hp < maxHp(b) * .8), use: a => party(a).forEach(b => { b.hot = 10; fx(b, 'Long Light', '#ffe08a'); }) },
    { n: 'Lantern Ward', d: 'Puts glass around whoever is worst hurt. It soaks up 35% of their health in damage', cd: 14, lv: 9, far: 1, ai: a => a.combat > 0, use: a => ward(a, party(a).sort((p, q) => p.hp / maxHp(p) - q.hp / maxHp(q))[0], .35) },
    { n: 'Flashpoint', d: 'The air around the target catches fire. Heals you for a third of it', cd: 7, lv: 13, cost: 40, use: (a, m) => { const c = { x: m.x, y: m.y }; let n = 0; ringFx(a.zone, c, 70, '#ffb04a'); crowd(a, c, 70).forEach(o => { const d = attack(a) * 2.1 * (1 + bon(a, 'aoe')); n += d; hitMob(a, o, d); }); a.hp = Math.min(maxHp(a), a.hp + n / 3); } },
    { n: 'Candle in the Window', d: 'Stands a candle on the ground for 12 s. Everyone near it heals', cd: 30, lv: 18, far: 1, ai: a => a.combat > 0 && a.hp < maxHp(a) * .85, use: a => { (Z[a.zone].candles = Z[a.zone].candles || []).push({ x: a.x + 14, y: a.y + 4, t: 12 + bon(a, 'lampt'), r: 90 + bon(a, 'lampr') }); } },
    { n: 'Relight', d: 'Gets everyone in your group back on their feet, at half health', cd: 120, lv: 24, far: 1, ai: a => G.accs.some(b => b.online && b.zone === a.zone && b.dead > 0), use: a => { const all = G.accs.filter(b => b.online && b.zone === a.zone); all.forEach(b => { if (b.dead > 0) { b.dead = 0; b.x = a.x + rnd(-20, 20); b.y = a.y + 12; b.hp = maxHp(b) * .5; } else b.hp = Math.max(b.hp, maxHp(b) * .5); if (bon(a, 'cap_dawn')) ward(a, b, .25); fx(b, 'Relight', '#fff0a0'); }); Z[a.zone].npcs.forEach(p => { p.down = 0; }); if (bon(a, 'cap_dawn')) a.halfcd = 1; } },
  ],
  poacher: [
    { n: 'Aimed Shot', d: 'Takes a breath first. 2.7x damage', cd: 8, lv: 1, use: (a, m) => { hitMob(a, m, attack(a) * 2.7 * (1 + bon(a, 'abp'))); if (bon(a, 'cap_pin')) m.stun = Math.max(m.stun || 0, 2); } },
    { n: 'Snare', d: 'A loop of wire. Holds the target still for 3 s', cd: 14, lv: 3, use: (a, m) => { m.stun = Math.max(m.stun || 0, 3 + bon(a, 'snare')); m.cast = null; hitMob(a, m, attack(a) * .8); fx(a, 'Snare', '#c8d8a0'); } },
    { n: 'Whistle', d: 'Your dog goes in hard and holds its attention. You take half damage for 6 s', cd: 16, lv: 6, use: (a, m) => { buff(a, 'bark', 6 + bon(a, 'whist')); if (a.dog) { a.dog.x = m.x - 12; a.dog.y = m.y + 2; } hitMob(a, m, attack(a) * 1.4 * (1 + bon(a, 'pet'))); fx(a, `Go, ${dogName(a)}!`, '#e8d8a0'); } },
    { n: 'Twin Arrows', d: 'Two arrows, one breath', cd: 5, lv: 9, cost: 30, use: (a, m) => { hitMob(a, m, attack(a) * 1.5); if (!(m.dead > 0)) hitMob(a, m, attack(a) * 1.5); } },
    { n: 'Falling Arrows', d: 'Shoots at the sky above the target. Hits everything under it', cd: 9, lv: 13, cost: 45, ai: (a, m) => crowd(a, m, 72).length > 1 || MOBS[m.type].elite, use: (a, m) => { const c = { x: m.x, y: m.y }; ringFx(a.zone, c, 72, '#c8e08a'); Z[a.zone].fx.push({ x: c.x, y: c.y, t: .6, rain: 72, txt: '', c: '#e8e0c0' }); crowd(a, c, 72).forEach(o => hitMob(a, o, attack(a) * 2 * (1 + bon(a, 'aoe')))); } },
    { n: 'Lie Low', d: 'Everything loses track of you. Your next hit lands three times as hard', cd: 30, lv: 18, far: 1, ai: a => a.hp < maxHp(a) * .3 && !ZONES[a.zone].inst, use: a => { buff(a, 'hide', 8); Z[a.zone].mobs.forEach(o => { if (o.tgt === a.id) { o.tgt = null; o.slam = null; } }); a.order = null; a.swift = Math.max(a.swift || 0, G.t + secs(12)); fx(a, 'Lying low', '#a8c080'); } },
    { n: 'Loose the Pack', d: 'Every stray in earshot turns up for 12 s', cd: 80, lv: 24, cost: 40, ai: (a, m) => MOBS[m.type].elite || m.rare, use: a => { buff(a, 'pack', 12); fx(a, 'Loose the Pack', '#e8d8a0'); } },
  ],
};
// Older code reads the first ability from CLASSES and the rest from ABIL.
for (const c in SPELLS) { const [f, ...r] = SPELLS[c]; Object.assign(CLASSES[c], { ab: f.n, abd: f.d, cd: f.cd }); ABIL[c] = r.map(s => [s.n, s.d + (s.cost ? `. Costs ${s.cost} ${POWER[c][0]}` : ''), s.cd, s.lv]); }

// Returns true if the ability went off. If not, a.err says why.
function spell(a, n) {
  const s = spellsOf(a)[n - 1]; a.cds = a.cds || {}; a.err = ''; if (!s || a.dead > 0 || a.lvl < s.lv || (n === 1 ? a.cd : a.cds[n]) > 0) return false;
  const p0 = { x: a.x, y: a.y }, z0 = a.zone, m = a.order && a.order.k === 'mob' ? Z[a.zone].mobs.find(m => m.id === a.order.id && !(m.dead > 0)) : null, near = m && dist(a, m) < Math.max(s.reach || 0, CLASSES[a.cls].range + bon(a, 'range') + 30);
  if (!s.far && !near) { a.err = 'Attack something in range first.'; return false; } if (s.cost && (a.pwr || 0) < s.cost) { a.err = `You need ${s.cost} ${POWER[a.cls][0]}. Hitting things builds it.`; return false; }
  if (s.cost) a.pwr -= s.cost; if (m) a.face = m.x > a.x ? 1 : -1; s.use(a, near ? m : m || null); emit('cast', { a, n: s.n, m: m && { id: m.id, x: m.x, y: m.y }, z: z0, p: p0 }); if (!s.far) a.swing = .3; const cd = s.cd * (1 - Math.min(.5, bon(a, 'cd'))) * (a.halfcd ? .5 : 1); a.halfcd = 0; const again = n <= SPELLS[a.cls].length && Math.random() < bon(a, 'free'); if (again) fx(a, 'Again!', '#fff0a0'); if (n === 1) a.cd = again ? 0 : cd; else a.cds[n] = again ? 0 : cd; return true;
}
useAbility = a => spell(a, 1); cast = (a, n) => spell(a, n);
// A bot with the ability module goes down its list, biggest first, and uses the first one that makes sense.
function autoCast(a) {
  const m = a.order && a.order.k === 'mob' ? Z[a.zone].mobs.find(m => m.id === a.order.id && !(m.dead > 0)) : null; if (!m || (a.gcd || 0) > 0) return; const L = spellsOf(a);
  for (let n = L.length; n > 0; n--) { const s = L[n - 1]; if (a.lvl < s.lv || (n === 1 ? a.cd : (a.cds || {})[n]) > 0 || (s.ai && !s.ai(a, m))) continue; if (spell(a, n)) { a.gcd = 1.2; return; } }
}

// ---------- damage in and out ----------
{ const h0 = hitMob; hitMob = (a, m, d, raw) => {
  if (m.dead > 0) return; if (!raw) { if (buffOf(a, 'night')) d *= 1.3; if (buffOf(a, 'hide')) { d *= 3; a.bf.hide = 0; } if (buffOf(a, 'colors')) d *= 1.2; const g = Math.max(...party(a).map(b => bon(b, 'grp'))); if (g) d *= 1 + g; } if (m.guard > 0) d *= .5; if (m.shield > 0) { const s = Math.min(m.shield, d); m.shield -= s; d -= s; }
  h0(a, m, d); }; }
// Everything that hurts one of your characters comes through here.
function hurtAcc(t, x) {
  if (buffOf(t, 'hold')) x *= .6; if (buffOf(t, 'bark')) x *= .5; const g = Math.max(...party(t).map(b => bon(b, 'grparm'))); if (g) x *= 1 - g;
  if (t.shield > 0) { const s = Math.min(t.shield, x); t.shield -= s; x -= s; if (x < 1) { fx(t, 'Soaked', '#ffe9a8'); t.hurt = 4; return; } }
  t.hp -= x; t.hurt = 4; t.combat = 4; if (t.cls === 'bulward') gain(t, 5); if (buffOf(t, 'stand') && t.hp < 1) t.hp = 1; if (t.hp <= 0) die(t);
}
// The dog comes up behind you and stops. It doesn't care which way you are looking, picks one side of a monster and stays on it, and turns round only when it is really going the other way.
function dogRun(a, D, m, dt) {
  let p, d; if (m) { if (D.on !== m.id) { D.on = m.id; D.sd = D.x < m.x ? -1 : 1; } p = { x: m.x + 15 * D.sd, y: m.y + 3 }; }
  else { D.on = 0; const o = { x: a.x, y: a.y + 6 }, e = Math.hypot(D.x - o.x, D.y - o.y) || 1, w = Math.min(1, 26 / e); p = { x: o.x + (D.x - o.x) * w, y: o.y + (D.y - o.y) * w * .8 }; }
  d = Math.hypot(p.x - D.x, p.y - D.y); if (!m && d > 700) { D.x = p.x; D.y = p.y; D.v = 0; D.mv = false; return d; } if (d > (m ? 7 : 16)) D.mv = true; else if (d < 2.5) D.mv = false;
  const top = speedOf(a), want = !D.mv ? 0 : m ? Math.max(210, top * 1.7) : top * clamp(.75 + d / 90, .75, 1.8); D.v = (D.v || 0) + (want - (D.v || 0)) * Math.min(1, dt * 9);
  if (D.mv) { const x0 = D.x; walk(D, a.zone, p.x, p.y, Math.min(d, D.v * dt)); const go = D.x - x0, f = go > 0 ? 1 : -1; if (Math.abs(go) > 12 * dt && f !== D.face) { if ((D.tn = (D.tn || 0) + dt) > .09 || !D.face) { D.face = f; D.tn = 0; } } else D.tn = 0; }
  else if (m) { const f = m.x > D.x ? 1 : -1; if (Math.abs(m.x - D.x) > 4) D.face = f; } return m ? Math.hypot(m.x + 15 * D.sd - D.x, m.y + 3 - D.y) : d;
}
const dogSays = a => { const D = a.dog, m = a.order && a.order.k === 'mob' && a.zone in Z && Z[a.zone].mobs.find(m => m.id === a.order.id && !(m.dead > 0)); return D.down > 0 ? `Hurt. Back in ${Math.ceil(D.down)} s` : m && D.on === m.id ? dogHolds(m, a, a.zone) ? `Holding the ${MOBS[m.type].n}` : a.hits ? `Biting the ${MOBS[m.type].n}` : 'Off after it' : D.hp !== undefined && D.hp < .35 ? 'Limping' : D.mv ? 'Following you' : D.hp !== undefined && D.hp < 1 ? 'Licking its paw' : 'Waiting for you'; };
// Per-second work: buffs, resources, dogs, candles, and whatever is rotting.
{ const t0 = tickAcc; tickAcc = (a, dt, dh) => {
  t0(a, dt, dh); if (!a.online) return; for (const k in a.bf || {}) if (a.bf[k] > 0) a.bf[k] = Math.max(0, a.bf[k] - dt); a.gcd = Math.max(0, (a.gcd || 0) - dt);
  if (!(a.combat > 0)) { a.pwr = clamp((a.pwr || 0) + (a.cls === 'poacher' ? 6 : -3) * dt, 0, 100); if (a.shield > 0) a.shield = Math.max(0, a.shield - a.shmax * dt * .1); }
  if (a.cls !== 'poacher') { a.dog = null; return; } const m = a.order && a.order.k === 'mob' && Z[a.zone].mobs.find(m => m.id === a.order.id && !(m.dead > 0) && dist(a, m) < 170), D = a.dog && a.dog.z === a.zone ? a.dog : a.dog = { x: a.x - 16, y: a.y + 6, z: a.zone, t: 0 };
  const d = dogRun(a, D, m, dt);
  if (m && a.hits && d < 12 && (D.t -= dt) <= 0 && m.tgt) { D.t = 1.5; const n = (bon(a, 'cap_two') ? 2 : 1) + (buffOf(a, 'pack') ? 3 : 0) + (buffOf(a, 'big') ? 5 : 0); hitMob(a, m, attack(a) * .32 * n * (1 + bon(a, 'pet')), 1); }
}; }
{ const z0 = tickZone; tickZone = (k, dt) => {
  z0(k, dt); const z = Z[k]; for (const m of z.mobs) { if (!m.dots || !m.dots.length) continue; if (m.dead > 0) { m.dots = []; continue; } m.dots = m.dots.filter(q => { const a = G.accs.find(a => a.id === q.by); if (!a || m.dead > 0) return false; q.t -= dt; q.k += dt; if (q.k >= 1) { const d = q.d * q.k; q.k = 0; m.hp -= d; if (z.fx.length < 40) z.fx.push({ x: m.x + rnd(-6, 6), y: m.y - 14, t: .8, txt: '' + Math.round(d), c: q.c }); if (m.hp <= 0) { if (a.zone === k) killMob(a, m); else { m.dead = 20; m.tgt = null; } return false; } } return q.t > 0; }); }
  if (z.candles && z.candles.length) z.candles = z.candles.filter(c => { c.t -= dt; for (const a of G.accs) if (a.online && a.zone === k && !(a.dead > 0) && dist(a, c) < c.r) a.hp = Math.min(maxHp(a), a.hp + maxHp(a) * .045 * dt); return c.t > 0; });
}; }
// Landing an ordinary hit builds the resource.
const landed = a => gain(a, 11 * heft(a));

// ---------- skill trees: a third for everyone, a deeper middle, three for the Poacher ----------
{ const add = (t, ...n) => TREES[t].nodes.push(...n);
  add('wall', ['Bristles', 2, 3, { thorn: .15 }, 'Attackers take back 15% of what they do to you'], ['Deep Roots', 2, 3, { holdt: 2 }, 'Hold the Line lasts 2 s longer']);
  add('point', ['Barbs', 2, 3, { dot: .2 }, 'Skewer bleeds 20% harder'], ['Momentum', 2, 3, { pow: .15 }, '15% more Grit from everything']);
  add('rot', ['Slow Rot', 2, 3, { dot: .2 }, 'Festering Word does 20% more'], ['Cruelty', 2, 3, { pow: .15 }, '15% more Dread from everything']);
  add('veil', ['Cold Comfort', 2, 3, { sidesh: .1 }, 'Step Aside leaves a shield worth 10% of your health'], ['Patience', 2, 3, { regen: .4 }, '+40% recovery']);
  add('hearth', ['Thick Glass', 2, 3, { shield: .15 }, 'Lantern Ward soaks up 15% more'], ['Kind Eyes', 2, 3, { grparm: .02 }, 'Your group takes 2% less damage']);
  add('spark', ['Tinder', 2, 3, { aoe: .15 }, 'Flashpoint burns 15% hotter'], ['Stoked', 2, 3, { pow: .15 }, '15% more Warmth from everything']);
  add('trades', ['Old Hands', 2, 3, { gather: .05 }, 'Gather 5% faster'], ['Deep Pockets', 2, 3, { bag: 2 }, '+2 bag spaces']); add('road', ['Easy Stride', 2, 3, { move: .03 }, 'Walk 3% faster'], ['Sharp Nose', 2, 3, { gold: .08 }, '+8% gold from kills']); }
Object.assign(TREES, {
  banner: { n: 'Banner', cls: 'bulward', d: 'Nobody gets left behind.', nodes: [['Loud Voice', 0, 5, { grp: .02 }, 'You and your group do 2% more damage'], ['Drill', 0, 5, { hp: .03 }, '+3% health'], ['Marching Song', 1, 3, { move: .03 }, 'Walk 3% faster'], ['Shield Arm', 1, 3, { grparm: .03 }, 'Your group takes 3% less damage'], ['Colors High', 3, 1, { cap_banner: 1 }, 'Rally also makes your group hit 20% harder for 8 s'], ['Wide Swing', 2, 3, { aoe: .15 }, 'Sweep hits 15% harder'], ['Quick Orders', 2, 3, { cd: .05 }, 'Abilities are ready 5% sooner']] },
  ash: { n: 'Ash', cls: 'hexer', d: 'Why stop at one?', nodes: [['Soot', 0, 5, { aoe: .08 }, 'Cinder Ring burns 8% hotter'], ['Hot Hands', 0, 5, { crit: .02 }, '+2% critical chance'], ['Fuel', 1, 3, { pow: .1 }, '10% more Dread from everything'], ['Blackened', 1, 3, { atk: .03 }, '+3% damage'], ['Wildfire', 3, 1, { cap_fire: 1 }, 'Cinder Ring leaves everything it touches burning'], ['Long Burn', 2, 3, { dot: .15 }, 'Rot and fire do 15% more over time'], ['Choke', 2, 3, { hush: 1 }, 'Hush lasts 1 s longer']] },
  glass: { n: 'Glass', cls: 'mender', d: 'Better to not get hurt at all.', nodes: [['Polish', 0, 5, { shield: .08 }, 'Lantern Ward soaks up 8% more'], ['Steady Flame', 0, 5, { regen: .2 }, '+20% recovery'], ['Wide Beam', 1, 3, { lampr: 14 }, 'Candle in the Window reaches further'], ['Oil', 1, 3, { lampt: 2 }, 'Candle in the Window burns 2 s longer'], ['Second Morning', 3, 1, { cap_dawn: 1 }, 'Relight is ready in half the time and leaves everyone shielded'], ['Double Glazing', 2, 3, { grparm: .03 }, 'Your group takes 3% less damage'], ['Trimmed Wick', 2, 3, { cd: .05 }, 'Abilities are ready 5% sooner']] },
  bow: { n: 'Bow', cls: 'poacher', d: 'It never saw you. That\'s the point.', nodes: [['Steady Arm', 0, 5, { atk: .03 }, '+3% damage'], ['Soft Spots', 0, 5, { crit: .03 }, '+3% critical chance'], ['Long Draw', 1, 3, { range: 10 }, '+10 range'], ['Quick Nock', 1, 3, { haste: .04 }, 'Shoot 4% faster'], ['Pinned', 3, 1, { cap_pin: 1 }, 'Aimed Shot also holds the target for 2 s'], ['Full Quiver', 2, 3, { aoe: .15 }, 'Falling Arrows hit 15% harder'], ['Held Breath', 2, 3, { pow: .15 }, '15% more Focus from everything']] },
  hound: { n: 'Hound', cls: 'poacher', d: 'Good dog.', nodes: [['Fed Well', 0, 5, { pet: .1 }, 'Your dog bites 10% harder'], ['Thick Skin', 0, 5, { hp: .04 }, '+4% health'], ['Fair Share', 1, 3, { leech: .02 }, 'Heal for 2% of damage dealt'], ['Loud Bark', 1, 3, { whist: 1 }, 'Whistle lasts 1 s longer'], ['Two Dogs', 3, 1, { cap_two: 1 }, 'A second dog. Nobody knows where it came from'], ['Old Tricks', 2, 3, { pet: .12 }, 'Your dog bites 12% harder'], ['Heel', 2, 3, { cd: .05 }, 'Abilities are ready 5% sooner']] },
  hedge: { n: 'Hedge', cls: 'poacher', d: 'Somebody else\'s land.', nodes: [['Waxed Coat', 0, 5, { arm: .06 }, '+6% armor'], ['Soft Feet', 0, 5, { move: .02 }, 'Walk 2% faster'], ['Deep Sacks', 1, 3, { luck: .12 }, '12% more gear drops'], ['Better Wire', 1, 3, { snare: .5 }, 'Snare holds half a second longer'], ['Gone to Ground', 3, 1, { cap_lamp: 1 }, 'Once every two minutes, a killing blow leaves you at a third of your health'], ['Night Air', 2, 3, { regen: .3 }, '+30% recovery'], ['Fence\'s Friend', 2, 3, { gold: .1 }, '+10% gold from kills']] },
});
MODULES.ability.d = 'Uses every ability the character has learned, when it makes sense to.';
