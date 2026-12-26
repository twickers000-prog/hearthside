// Idle Hands - fighting: spells you stand still for, real range, a dog that holds its ground, and seven more abilities each. No DOM.

// ---------- range ----------
CLASSES.poacher.range = 190; CLASSES.hexer.range = 160; CLASSES.mender.range = 135; Object.assign(CLASSES.poacher, { d: 'Plants both feet and shoots. The dog keeps things busy at the far end.' });
// A bow is slow and heavy. Everybody else swings every 1.2 seconds.
const PACE = { poacher: 1.7 }, paceOf = a => (PACE[a.cls] || 1.2) / (1 + bon(a, 'haste') + (buffOf(a, 'night') ? .5 : 0) + (buffOf(a, 'quick') ? .7 : 0)), heft = a => (PACE[a.cls] || 1.2) / 1.2;
Object.assign(BUFFN, { quick: 'Quick Hands', coats: 'Warm Coats', hand: 'A hand on your shoulder', shout: 'The Old Shout', jar: 'Something is out of its jar' });

// ---------- what can be wrong with a monster ----------
const boggy = m => m.slow > 0 && !MOBS[m.type].boss && !MOBS[m.type].wb ? .45 : 1, weakOf = m => m.weak > 0 ? .75 : 1;
const slowDown = (m, s) => { m.slow = Math.max(m.slow || 0, s); }, small = m => !MOBS[m.type].boss && !MOBS[m.type].wb && !MOBS[m.type].pvp;
// Does this monster want the dog more than its owner? The dog only holds the one you are shooting.
function dogHolds(m, t, k) { const D = t.dog; return D && t.cls === 'poacher' && !ZONES[k].inst && small(m) && m.dogged && D.z === k && !(D.down > 0) && t.order && t.order.id === m.id ? D : null; }
function bite(m, t, x) { const D = t.dog; D.hp = (D.hp === undefined ? 1 : D.hp) - x / (maxHp(t) * (.9 + bon(t, 'pet'))); if (D.hp <= 0) { D.hp = 0; D.down = 18; m.dogged = 0; fx(t, `${dogName(t)} needs a minute`, '#ffb08a'); } }

// ---------- who gets healed ----------
const crew1 = a => [...party(a), ...(typeof followers === 'function' ? followers(a).filter(p => !p.mir && p.hp !== undefined) : [])], topHp = b => isAcc(b) ? maxHp(b) : npcMax(b), worst = a => crew1(a).filter(b => !(b.down > 0)).sort((p, q) => p.hp / topHp(p) - q.hp / topHp(q))[0] || a;
const healUp = (a, b, f) => { const h = topHp(b) * f * (1 + bon(a, 'abp') / 2); b.hp = Math.min(topHp(b), b.hp + h); if (isAcc(b)) fx(b, '+' + Math.round(h), '#7ff0a8'); else if (Z[a.zone].fx.length < 40) Z[a.zone].fx.push({ x: b.x, y: b.y - 30, t: .9, txt: '+' + Math.round(h), c: '#7ff0a8' }); };
const hurtBy = (a, f) => worst(a).hp < topHp(worst(a)) * f;

// ---------- the new ones ----------
// ct: seconds you stand still for. reach: how far away it works, if not the usual.
const MORESPELLS = {
  bulward: [
    { n: 'Headlong', d: 'Charge at something up to 260 away and knock it flat for a second', cd: 12, lv: 4, reach: 260, ai: (a, m) => dist(a, m) > 60, use: (a, m) => { if (dist(a, m) > 34 && typeof chargeAt === 'function') return chargeAt(a, m, 1.2, 1); if (small(m)) m.stun = Math.max(m.stun || 0, 1); hitMob(a, m, attack(a) * 1.2); gain(a, 15); } },
    { n: 'Oi!', d: 'Whatever it was doing, it does it to you now. Gives 15 Grit', cd: 8, lv: 5, reach: 170, ai: (a, m) => m.tgt !== a.id, use: (a, m) => { m.tgt = a.id; m.weak = Math.max(m.weak || 0, 4); gain(a, 15); fx(a, 'Oi!', '#ffd08a'); } },
    { n: 'Wide Swing', d: 'Hits up to three enemies in front of you', cd: 4, lv: 11, cost: 20, ai: (a, m) => crowd(a, m, 60).length > 1, use: (a, m) => [m, ...crowd(a, m, 60).filter(o => o !== m).slice(0, 2)].forEach(o => hitMob(a, o, attack(a) * 1.5)) },
    { n: 'Stamp', d: 'Shakes the ground. Everything close is slowed and hits 25% softer for 8 s', cd: 14, lv: 16, far: 1, ai: a => a.combat > 0 && foes(a.zone, a, 95).some(o => o.tgt), use: a => { ringFx(a.zone, a, 95, '#c8a878'); foes(a.zone, a, 95).filter(o => o.tgt || ZONES[a.zone].inst).forEach(o => { slowDown(o, 8); o.weak = Math.max(o.weak || 0, 8); hitMob(a, o, attack(a) * .7); }); } },
    { n: 'Grit Teeth', d: 'Spends all your Grit on a shield, up to 40% of your health', cd: 24, lv: 20, far: 1, ai: a => a.combat > 0 && a.hp < maxHp(a) * .6 && (a.pwr || 0) > 50, use: a => { const n = a.pwr || 0; a.pwr = 0; ward(a, a, .05 + n * .0035); } },
    { n: 'Last Word', d: 'Only works below 30% health. 4x damage', cd: 7, lv: 27, cost: 25, below: .3, use: (a, m) => hitMob(a, m, attack(a) * 4) },
    { n: 'The Old Shout', d: 'Your whole group takes 25% less damage for 10 s', cd: 80, lv: 32, far: 1, ai: a => a.combat > 0 && party(a).some(b => b.hp < maxHp(b) * .6), use: a => { ringFx(a.zone, a, 150, '#ffd76a'); party(a).forEach(b => buff(b, 'shout', 10)); fx(a, 'With me!', '#ffd76a'); } },
  ],
  hexer: [
    { n: 'Siphon', d: 'Damages the target and gives you all of it as health', cd: 9, lv: 4, ct: 1.2, ai: a => a.hp < maxHp(a) * .8, use: (a, m) => { const d = attack(a) * 1.7; hitMob(a, m, d); a.hp = Math.min(maxHp(a), a.hp + d); fx(a, '+' + Math.round(d), '#7ff0a8'); } },
    { n: 'Grave Chill', d: 'The target wades for 6 s. Walk away and keep casting', cd: 10, lv: 7, ai: (a, m) => small(m) && !(m.slow > 0), use: (a, m) => { slowDown(m, 6); hitMob(a, m, attack(a) * 1.2); } },
    { n: 'Wrong Shadow', d: 'It looks behind it, sees something, and runs for 5 s', cd: 24, lv: 11, ai: (a, m) => small(m) && a.hp < maxHp(a) * .5, use: (a, m) => { if (!small(m)) return fx(a, 'It isn\'t scared', '#c8c0d8'); m.fear = 5; m.cast = null; m.slam = null; m.tgt = a.id; } },
    { n: 'Open a Vein', d: 'Costs 15% of your health. Gives 45 Dread', cd: 12, lv: 16, far: 1, ai: a => a.combat > 0 && (a.pwr || 0) < 35 && a.hp > maxHp(a) * .7, use: a => { a.hp = Math.max(1, a.hp - maxHp(a) * .15); gain(a, 45); fx(a, '+45 Dread', '#c49aff'); } },
    { n: 'Black Mark', d: 'Everything you do to the target hurts 15% more for 14 s', cd: 20, lv: 20, ai: (a, m) => !(m.mark > 0) && (MOBS[m.type].elite || m.hp > attack(a) * 8), use: (a, m) => { m.mark = 14; m.tgt = m.tgt || a.id; } },
    { n: 'Something in a Jar', d: 'You let it out for 20 s. It bites whatever you point at', cd: 60, lv: 27, cost: 30, ai: (a, m) => MOBS[m.type].elite || m.rare, use: a => { buff(a, 'jar', 20); fx(a, 'Off you go', '#9ad84a'); } },
    { n: 'Grave Dust', d: 'Rots everything around the target for 9 s', cd: 14, lv: 32, cost: 40, ct: 1.6, ai: (a, m) => crowd(a, m, 90).length > 1, use: (a, m) => { const c = { x: m.x, y: m.y }; ringFx(a.zone, c, 90, '#9ad84a'); crowd(a, c, 90).forEach(o => { rot(a, o, 3, 9, 'Grave Dust', '#b8d86a'); o.tgt = o.tgt || a.id; }); } },
  ],
  mender: [
    { n: 'Warm Hands', d: 'Heals whoever is worst hurt by 30%', cd: 2.5, lv: 4, cost: 12, ct: 1.3, far: 1, ai: a => hurtBy(a, .7), use: a => healUp(a, worst(a), .3) },
    { n: 'Smoulder', d: 'The target burns for 8 s', cd: 7, lv: 5, ai: (a, m) => !(m.dots || []).some(q => q.by === a.id && q.n === 'Smoulder'), use: (a, m) => { rot(a, m, 2.8, 8, 'Smoulder', '#ff9a4a'); m.tgt = m.tgt || a.id; } },
    { n: 'Snuff', d: 'Puts out whatever the target was about to do. It does nothing for 3 s', cd: 16, lv: 8, ai: (a, m) => m.cast || m.slam, use: (a, m) => { m.cast = null; m.slam = null; m.stun = Math.max(m.stun || 0, 3); hitMob(a, m, attack(a) * .8); } },
    { n: 'Warm Coats', d: 'Your group takes 10% less damage for 3 minutes', cd: 30, lv: 11, far: 1, ai: a => party(a).some(b => !buffOf(b, 'coats')), use: a => party(a).forEach(b => { buff(b, 'coats', 180); fx(b, 'Buttoned up', '#ffe08a'); }) },
    { n: 'Catching Fire', d: 'Burns the target, then jumps to two more', cd: 9, lv: 16, cost: 30, use: (a, m) => [m, ...crowd(a, m, 110).filter(o => o !== m).slice(0, 2)].forEach((o, i) => hitMob(a, o, attack(a) * [2.2, 1.6, 1.1][i])) },
    { n: 'Hand on the Shoulder', d: 'Whoever is worst hurt can\'t be finished off for 6 s, and gets 20% back', cd: 60, lv: 21, far: 1, ai: a => a.combat > 0 && hurtBy(a, .3), use: a => { const b = worst(a); if (isAcc(b)) buff(b, 'hand', 6); healUp(a, b, .2); } },
    { n: 'Second Wind', d: 'Gives 60 Warmth, and you heal steadily for 10 s', cd: 45, lv: 28, far: 1, ai: a => a.combat > 0 && (a.pwr || 0) < 30, use: a => { gain(a, 60); a.hot = 10; fx(a, '+60 Warmth', '#ffb04a'); } },
  ],
  poacher: [
    { n: 'Steady Shot', d: 'No hurry. 1.6x damage, and gives 20 Focus', cd: 2.5, lv: 4, ct: 1.3, use: (a, m) => { hitMob(a, m, attack(a) * 1.6 * heft(a)); gain(a, 20); } },
    { n: 'Jump Back', d: 'Leap away from the target. Anything next to you is slowed for 5 s', cd: 14, lv: 5, far: 1, ai: (a, m) => m && dist(a, m) < 60 && m.tgt === a.id && !ZONES[a.zone].inst, use: (a, m) => { foes(a.zone, a, 60).forEach(o => slowDown(o, 5)); const f = m ? Math.atan2(a.y - m.y, a.x - m.x) : a.face > 0 ? Math.PI : 0; for (let i = 0; i < 12; i++) nudge(a, a.zone, Math.cos(f) * 10, Math.sin(f) * 8); const B = bnd(a.zone); a.x = clamp(a.x, B[0] + 14, B[1] - 14); a.y = clamp(a.y, B[2] + 14, B[3] - 14); if (m) a.order = { k: 'mob', id: m.id }; } },
    { n: 'Barbed Arrow', d: 'It stays in. The target bleeds for 9 s', cd: 6, lv: 8, ai: (a, m) => !(m.dots || []).some(q => q.by === a.id && q.n === 'Barbed'), use: (a, m) => { hitMob(a, m, attack(a) * .7); if (!(m.dead > 0)) rot(a, m, 2.7, 9, 'Barbed', '#ff8a6a'); } },
    { n: 'Mud Arrow', d: 'The target can barely lift its feet for 6 s', cd: 9, lv: 11, ai: (a, m) => small(m) && !(m.slow > 0) && m.tgt === a.id, use: (a, m) => { slowDown(m, 6); hitMob(a, m, attack(a) * 1.3); } },
    { n: 'Wire Trap', d: 'Leaves a trap where you stand. The first thing to step in it is held for 6 s', cd: 24, lv: 16, far: 1, ai: a => a.combat > 0 && !ZONES[a.zone].inst && foes(a.zone, a, 90).some(o => o.tgt === a.id), use: a => { (Z[a.zone].traps = (Z[a.zone].traps || []).filter(q => q.by !== a.id)).push({ x: a.x, y: a.y, t: 40, by: a.id }); } },
    { n: 'Quick Hands', d: 'You shoot 70% faster for 10 s', cd: 60, lv: 21, cost: 30, ai: (a, m) => MOBS[m.type].elite || m.rare || crowd(a, m, 90).length > 1, use: a => { buff(a, 'quick', 10); fx(a, 'Quick Hands', '#c8e08a'); } },
    { n: 'Kindness', d: 'Only works below 30% health. 4.5x damage', cd: 8, lv: 28, below: .3, use: (a, m) => hitMob(a, m, attack(a) * 4.5) },
  ],
};
for (const c in MORESPELLS) { MORESPELLS[c].forEach(s => { s.more = 1; }); SPELLS[c].push(...MORESPELLS[c]); }
const abilOf = c => { const [f, ...r] = SPELLS[c]; Object.assign(CLASSES[c], { ab: f.n, abd: f.d, cd: f.cd }); ABIL[c] = [...r].sort((p, q) => p.lv - q.lv).map(s => [s.n, s.d + (s.cost ? `. Costs ${s.cost} ${POWER[c][0]}` : ''), s.cd, s.lv]); };
// The big first shots are worth standing still for.
{ const S = (c, n, o) => Object.assign(SPELLS[c].find(s => s.n === n), o);
  S('poacher', 'Aimed Shot', { ct: 1.6, d: 'Stand still and breathe out. 3.8x damage', use: (a, m) => { hitMob(a, m, attack(a) * 3.8 * (1 + bon(a, 'abp'))); if (bon(a, 'cap_pin')) m.stun = Math.max(m.stun || 0, 2); } });
  S('hexer', 'Withering Bolt', { ct: 1.3, d: 'One slow, terrible hit for 3.6x damage', use: (a, m) => { const d = attack(a) * 3.6 * (1 + bon(a, 'abp')); hitMob(a, m, d); if (bon(a, 'cap_echo') && !(m.dead > 0)) hitMob(a, m, d / 2); } });
  S('mender', 'Kindle', { use: (a, m) => { crew1(a).forEach(b => { if (b.down > 0) return; const h = topHp(b) * .35 * (1 + bon(a, 'abp')); if (bon(a, 'cap_roof')) b.brace = 4; b.hp = Math.min(topHp(b), b.hp + h); if (isAcc(b)) fx(b, '+' + Math.round(h), '#7ff0a8'); }); if (bon(a, 'cap_back') && m) hitMob(a, m, attack(a) * 2); }, ai: a => hurtBy(a, .7) });
  for (const c in SPELLS) abilOf(c); }

// The calling used to be number eight. Now it comes after everything else.
const callNo = a => SPELLS[a.cls].length + 1;
function moveSlots(a) { if (a.sv2) return; a.sv2 = 1; const n = callNo(a); if (a.slots) a.slots = a.slots.map(s => s === 'a8' ? 'a' + n : s); if (a.kab) a.kab = a.kab.map(s => s === 'a8' ? 'a' + n : s); if (a.cds && a.cds[8]) { a.cds[n] = a.cds[8]; delete a.cds[8]; } }

// ---------- standing still for it ----------
const foeOf = a => a.order && a.order.k === 'mob' ? Z[a.zone].mobs.find(m => m.id === a.order.id && !(m.dead > 0)) : null;
{ const s0 = spell; spell = (a, n) => {
  const s = spellsOf(a)[n - 1], m = foeOf(a); a.err = ''; if (!s || a.lvl < s.lv) return false; if (a.cst) { a.err = 'You are already casting.'; return false; }
  if (!s.far && s.below && m && m.hp > mobMax(m) * s.below) { a.err = `Only below ${s.below * 100}% health.`; return false; }
  if (!s.ct || a.cstGo) return s0(a, n);
  if (a.dead > 0 || (n === 1 ? a.cd : (a.cds || {})[n]) > 0) return false; if (s.cost && (a.pwr || 0) < s.cost) { a.err = `You need ${s.cost} ${POWER[a.cls][0]}. Hitting things builds it.`; return false; }
  if (!s.far && !m) { a.err = 'Attack something in range first.'; return false; } if (!s.far && dist(a, m) > CLASSES[a.cls].range + bon(a, 'range') + 30) { a.err = 'Too far away.'; return false; } if (a.moving) { a.err = 'You have to stand still for that.'; return false; }
  const t = s.ct / (1 + bon(a, 'haste') + (buffOf(a, 'night') ? .5 : 0) + (buffOf(a, 'quick') ? .4 : 0)); a.cst = { n, nm: s.n, t, T: t, m: m && !s.far ? m.id : 0 }; if (m) a.face = m.x > a.x ? 1 : -1; emit('castup', { a, n: s.n }); return true;
}; useAbility = a => spell(a, 1); cast = (a, n) => spell(a, n); }
function castTick(a, dt) {
  const c = a.cst; if (!c) return; if (a.dead > 0 || a.moving || (c.m && !(a.order && a.order.id === c.m))) { a.cst = null; if (!(a.dead > 0) && a.moving) fx(a, 'Interrupted', '#d8c8b0'); return; }
  if (c.m && !foeOf(a)) { a.cst = null; return; } a.atkT = Math.max(a.atkT || 0, .25); if ((c.t -= dt) > 0) return; a.cst = null; a.cstGo = 1; try { spell(a, c.n); } finally { a.cstGo = 0; }
}
{ const c0 = autoCast; autoCast = a => { if (!a.cst) c0(a); }; }

// ---------- damage ----------
{ const h0 = hitMob; hitMob = (a, m, d, raw) => h0(a, m, m.mark > 0 ? d * 1.15 : d, raw); }
{ const h0 = hurtAcc; hurtAcc = (t, x) => { if (buffOf(t, 'coats')) x *= .9; if (buffOf(t, 'shout')) x *= .75; if (buffOf(t, 'hand')) x = Math.min(x, Math.max(0, t.hp + (t.shield || 0) - 1)); h0(t, x); }; }

// ---------- every second ----------
{ const t0 = tickAcc; tickAcc = (a, dt, dh) => {
  moveSlots(a); t0(a, dt, dh); if (!a.online) { a.cst = null; return; } castTick(a, dt);
  if (buffOf(a, 'jar') && (a.jarT = (a.jarT || 0) - dt) <= 0) { const m = foeOf(a); if (m && m.tgt && dist(a, m) < 260) { a.jarT = 1.5; hitMob(a, m, attack(a) * .6, 1); emit('jar', { a, m }); } }
  const D = a.dog; if (D) { if (D.down > 0) { D.down -= dt; if (D.down <= 0) D.hp = .6; } else if (!(a.combat > 0)) D.hp = Math.min(1, (D.hp === undefined ? 1 : D.hp) + dt * .08);
    const m = foeOf(a); if (m && !(D.down > 0) && m.tgt === a.id && Math.hypot(D.x - m.x, D.y - m.y) < 18 && dist(a, m) > 40) m.dogged = 1; }
  // Walk off mid-fight and you turn round and carry on shooting. Clicking the ground does not mean giving up.
  if (a.bot.on) { a.foe = 0; return; } const o = a.order; if (o && o.k === 'mob') a.foe = o.id; else if (o && o.k !== 'point') a.foe = 0; else if (!o && a.foe && !(a.dead > 0)) { const m = Z[a.zone].mobs.find(m => m.id === a.foe && !(m.dead > 0) && m.tgt === a.id); if (!m || CLASSES[a.cls].range < 60 || buffOf(a, 'hide')) a.foe = 0; else if (dist(a, m) < CLASSES[a.cls].range + bon(a, 'range')) a.order = { k: 'mob', id: m.id }; }
}; }
const EBB = ['slow', 'weak', 'mark', 'fear'];
{ const z0 = tickZone; tickZone = (k, dt) => {
  const z = Z[k]; for (const m of z.mobs) { if (m.dead > 0 || !m.tgt) { if (m.dogged) m.dogged = 0; if (m.dead > 0) for (const e of EBB) if (m[e]) m[e] = 0; } for (const e of EBB) if (m[e] > 0) m[e] = Math.max(0, m[e] - dt); }
  if (z.traps && z.traps.length) z.traps = z.traps.filter(q => { if ((q.t -= dt) <= 0) return false; const a = G.accs.find(a => a.id === q.by); if (!a || a.zone !== k) return false; const m = z.mobs.find(m => !(m.dead > 0) && m.tgt && small(m) && Math.hypot(m.x - q.x, m.y - q.y) < 22); if (!m) return true; m.stun = Math.max(m.stun || 0, 6); m.slam = null; rot(a, m, 1.6, 6, 'Wire', '#c8d8a0'); emit('trap', { a, m, z: k }); return false; });
  z0(k, dt);
}; }
// Called for each ordinary monster that is after somebody. True if it is too busy being afraid.
function runScared(m, t, k, dt) { if (!(m.fear > 0)) return false; const f = Math.atan2(m.y - t.y, m.x - t.x) + Math.sin(m.id * 7) * .5, x = clamp(m.x + Math.cos(f) * 60, 30, ZW - 30), y = clamp(m.y + Math.sin(f) * 60, 80, ZH - 30); walk(m, k, x, y, 62 * dt); m.face = x > m.x ? 1 : -1; m.dogged = 0; return true; }
