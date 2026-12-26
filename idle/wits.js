
// Idle Hands - how ordinary monsters fight. Each kind has one habit, shown on screen as it happens and explained once. Bosses, elites and dungeons have their own rules. A bot's monsters just swing.
const HABITS = {
  bolt: ['Throws things from a distance. Stun, scare or silence it while the bar is up.', 'cultist tidecaller ashen burner eye moonlet shriek bogcap'],
  help: ['Runs for help when it\'s losing. Slow it, stun it, or finish it quickly.', 'bandit wrecker salt clan crA crB crC'],
  howl: ['Howls for its pack at half health. Stun it before it finishes.', 'wolf drift hound'],
  rush: ['Lowers its head and charges from a distance. Step out of the red and it falls over.', 'boar pig cinder'],
  heavy: ['Every third blow is a heavy one. Step out of the red and it stumbles.', ''],
  split: ['Comes apart into two small ones. Hit them both at once if you can.', 'jelly brine soot rockj glass rime slime'],
  rise: ['Sometimes gets up again. Don\'t turn your back on it.', 'crow knight'],
};
const HABOF = {}; for (const h in HABITS) for (const t of HABITS[h][1].split(' ')) if (t) HABOF[t] = h;
const BOLTN = { cultist: ['Candle Bolt', '#b06af0'], tidecaller: ['Cold Water', '#5ac0f0'], ashen: ['Handful of Ash', '#d8a080'], burner: ['Hot Coals', '#ff8a3a'], eye: ['Hard Stare', '#f0d0ff'], moonlet: ['Moonlight', '#e8f0ff'], shriek: ['Shriek', '#c8b8f0'], bogcap: ['Low Note', '#a8d890'] };
const habitOf = t => { const d = MOBS[t]; return !d || d.boss || d.elite || d.wb || d.pvp || /^sg[A-Z]/.test(t) ? '' : HABOF[t] || (/ogre|troll|swamp/.test(d.px || '') ? 'heavy' : ''); };
const mobSay = (k, m, txt, c = '#ffd0a0') => { const F = Z[k].fx; if (F.length < 40) F.push({ x: m.x, y: m.y - 40, t: 1.3, txt, c }); };
// What a hit is worth once armor, bracing and guards have had their say.
const witHit = (m, t, x, bang) => { const d = mobDmg(m.type) * gritOf(m.type, t) * x * rnd(.9, 1.1) * 45 / (45 + armor(t)) * weakOf(m) * (t.brace > 0 ? .5 : 1) * (t.guard > 0 ? .5 : 1); t.combat = 4; fx(t, '-' + Math.round(d) + (bang ? '!' : ''), bang ? '#ff4a3a' : '#ff7a6a'); hurtAcc(t, d); };
const witTell = (t, h, m) => { if ((t.wit || (t.wit = {}))[h] || typeof sysLine !== 'function') return; t.wit[h] = 1; sysLine(t, `${MOBS[m.type].n}: ${HABITS[h][0]}`); };
const palNear = (k, m, r, same) => Z[k].mobs.filter(o => o !== m && !o.tgt && !(o.dead > 0) && !o.cv === !m.cv && !o.kid && !(o.home > 0) && (same ? o.type === m.type : habitOf(o.type) === 'help') && dist(o, m) < r).sort((p, q) => dist(p, m) - dist(q, m))[0];
// Called for every angry monster, before it does anything ordinary. True means it is busy with its habit.
function wits(m, t, k, dt) {
  const h = habitOf(m.type); if (!h || m.sg || m.kid || t.bot.on || t.real || ZONES[k].inst || ui.skip) { if (m.cast && !m.sg) m.cast = null; return false; }
  if (m.wt0 !== t.id || m.hp >= mobMax(m)) { if (m.wt0 !== t.id) m.wc = h === 'bolt' ? rnd(.6, 1.8) : 0; m.wt0 = t.id; m.fled = m.howl = m.rose = 0; }
  if (m.stun > 0 || m.fear > 0) { m.run = 0; if (m.cast) { m.cast = null; m.wc = 7; mobSay(k, m, 'Interrupted', '#9fe8ff'); } if (m.slam && m.slam.rush) m.slam = null; return false; }
  const d = dist(m, t); m.wc = Math.max(0, (m.wc || 0) - dt); witTell(t, h, m);
  if (m.cast) {
    m.face = t.x > m.x ? 1 : -1; if ((m.cast.t -= dt) > 0) return true; m.cast = null;
    if (h === 'howl') { const o = palNear(k, m, 340, 1); if (o) { o.tgt = t.id; o.moan = 2; o.howl = 1; mobSay(k, o, '!', '#ff8a6a'); } return true; }
    m.wc = 6; m.atkT = Math.max(m.atkT || 0, .8); if (d > 300) return true; const B = BOLTN[m.type]; if (typeof fly === 'function') fly(k, m.x + 8 * m.face, m.y - 26, t, ['#ffffff', B[1], B[1]], { kind: 'orb', size: 8, d: .22 }); witHit(m, t, 2, 1); return true;
  }
  if (h === 'bolt' && !m.wc && d < 210 && Z[k].mobs.some(o => o !== m && o.cast && o.tgt === t.id && !(o.dead > 0))) m.wc = rnd(.7, 1.6); // they take turns
  if (h === 'bolt' && !m.wc && d < 210) { m.cast = { n: BOLTN[m.type][0], t: 1.8, T: 1.8 }; return true; }
  if (h === 'howl' && !m.howl && m.hp < mobMax(m) * .5) { m.howl = 1; if (palNear(k, m, 340, 1)) { m.cast = { n: 'Howl', t: 1.6, T: 1.6 }; return true; } }
  if (h === 'help') {
    if (!m.fled && m.hp < mobMax(m) * .25) { m.fled = 1; const o = Math.random() < .65 && palNear(k, m, 420); if (o) { m.run = 4.5; m.pal = o.id; mobSay(k, m, 'Runs for help'); } }
    if (m.run > 0) { m.run -= dt; const o = Z[k].mobs.find(o => o.id === m.pal && !(o.dead > 0)); if (!o) { m.run = 0; return false; } m.face = o.x > m.x ? 1 : -1; walk(m, k, o.x, o.y, 84 * boggy(m) * dt); if (dist(m, o) < 34) { m.run = 0; if (!o.tgt) { o.tgt = t.id; o.moan = 2; o.fled = 1; o.wt0 = t.id; mobSay(k, o, 'Over here!'); } } return true; }
  }
  if (h === 'rush') {
    if (m.dash) { const D = m.dash, x = Math.hypot(D.x - m.x, D.y - m.y), hit = !D.hit && d < 30; D.t -= dt; if (hit) { D.hit = 1; witHit(m, t, 1.8, 1); } if (x < 8 || D.t <= 0 || hit || walk(m, k, D.x, D.y, Math.min(x, 420 * dt))) { m.dash = null; m.wc = 9; m.atkT = 1; if (!D.hit) { m.stun = 2; fx(t, 'Dodged', '#9fe8ff'); } } return true; }
    if (m.slam && m.slam.rush) { m.slam.t -= dt; m.face = m.slam.x > m.x ? 1 : -1; if (m.slam.t <= 0) { m.dash = { x: m.slam.x, y: m.slam.y, t: .9 }; m.slam = null; } return true; }
    if (!m.wc && d > 80 && d < 175) { m.slam = { x: t.x, y: t.y, t: 1.1, rush: 1 }; mobSay(k, m, 'Charging'); return true; }
  }
  return false;
}
// Dying, when it doesn't go to plan.
{ const k0 = killMob; killMob = (a, m) => {
  if (m.kid) { m.dead = .1; m.tgt = null; G.accs.forEach(b => { if (b.zone === a.zone && b.order && b.order.id === m.id) b.order = null; }); return; }
  const h = habitOf(m.type), by = !a.bot.on && !a.real && !ui.skip && !m.sg && !ZONES[a.zone].inst, k = a.zone;
  if (by && h === 'rise' && !m.rose && !m.rare && Math.random() < .35) { m.rose = 1; m.hp = Math.round(mobMax(m) * .3); m.stun = 1.3; m.tgt = a.id; mobSay(k, m, 'Gets back up'); return; }
  k0(a, m); if (!(m.dead > 0)) return; m.cast = m.slam = m.dash = null; m.run = m.fled = m.howl = m.rose = m.wt0 = 0;
  if (by && h === 'split') for (const s of [-1, 1]) { const q = freeSpot(k, m.x + s * 16, m.y + s * 5), hp = Math.max(4, Math.round(mobMax(m) * .16)); Z[k].mobs.push({ id: 7e6 + G.nextId++, type: m.type, kid: 1, tmp: 1, x: q.x, y: q.y, hx: q.x, hy: q.y, tx: q.x, ty: q.y, hp, max: hp, dead: 0, atkT: 1.2, wt: 3, face: s, tgt: a.id, moan: 2, cv: m.cv ? 1 : undefined }); }
}; }
// Small ones nobody is fighting wander off.
{ const t0 = tickZone; tickZone = (k, dt) => { for (const m of Z[k].mobs) if (m.kid && !m.tgt && (m.lone = (m.lone || 0) + dt) > 6) m.gone = 1; t0(k, dt); }; }
// A quiet word in the chat box when you log in with talents you never picked.
{ const l0 = login; login = a => { const e = l0(a); if (!e && a && !a.real && !a.bot.on) { const n = ptsLeft(a); if (n > 2) setTimeout(() => { if (a.online) sysLine(a, `You have ${n} talent points to spend. Press K.`); }, 4200); } return e; }; }
