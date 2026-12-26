// Idle Hands - world bosses, the straw march and the fishing derby, together with everybody in your world. Only loaded by the shared world, after party.js.
// The host keeps the timetable and the results. Whoever stands in the zone is in the fight, no group needed: one PC runs the monsters, the others see the same ones and send it what they do.
const EV = { wbDone: -1, sgDone: -1, sgWin: 0, fish: {}, fishD: -1, gone: new Map(), first: 1 };
const evZone = z => (z === 'town' && !!sgOn()) || (!!G.wb && G.wb.st === 2 && MOBS[G.wb.k].wb === z), evMob = m => !!(MOBS[m.type].wb || m.sg || (m.tmp && !m.foe)) && !MOBS[m.type].pvp;
const evBusy = z => z === 'town' ? sgOn() : rMobs(z).some(m => m.tgt), evNames = L => !L || !L.length ? '' : L.length === 1 ? L[0] : `${L.slice(0, -1).join(', ')} and ${L[L.length - 1]}`;
evMine = z => { const r = runOf(z); return !!(r && r.ev && r.l === MP.id); };
mpNear = z => !!ZONES[z].inst || evZone(z);

// ---------- fair for everybody ----------
// Somebody at level 3 and somebody at level 30 can stand in the same fight. The boss gets tougher for each of them, by their level, and what you get goes by how hard you tried for yours.
const lvPart = (l, t) => clamp((18 + 14 * l) / (18 + 14 * MOBS[t].lv), .15, 6);
evShare = (a, m, x) => x / (mobHp(m.type) * lvPart(a.lvl, m.type)); evGear = (a, d) => Math.max(d.lv, a.lvl - 2);
function evScale(z) { const m = z !== 'town' && wbMob(z); if (!m || !m.part) return; const L = [...G.accs.filter(a => !a.real), ...PT.fk.values()].filter(a => a.zone === z && m.part[a.id]).map(a => clamp(lvPart(a.lvl, m.type), .5, 2.2)).sort((p, q) => q - p), want = mobHp(m.type) * L.reduce((s, f, i) => s + f * (i ? .4 : 1), 0), max = mobMax(m); if (want > max * 1.01) { m.hp *= want / max; m.max = want; } }

// ---------- the fight ----------
// On the PC that runs it everything is as usual, with the others standing in. Everywhere else the crowd's monsters are kept out of the ordinary rules and only follow the picture.
function evTick(k, dt, t0) {
  if (evMine(k)) { evScale(k); slams(k, dt); return pw(k, () => t0(k, dt)); }
  const z = Z[k], E = z.mobs.filter(evMob), I = new Set(E.map(m => m.id)), T = z.tele.filter(s => I.has(s.mid)); z.mobs = z.mobs.filter(m => !I.has(m.id)); z.tele = z.tele.filter(s => !I.has(s.mid)); z.evm = E;
  try { t0(k, dt); } finally { z.evm = null; z.mobs = z.mobs.concat(E); z.tele = z.tele.concat(T); } const r = runOf(k); if (r && r.ev && PT.sn[k] !== undefined) pw(k, () => mirror(k, dt));
}
function evLeft(z) { delete PT.sn[z]; delete PT.lead[z]; const on = evZone(z), k = Z[z]; k.tele = k.tele.filter(s => !k.mobs.some(m => m.id === s.mid && evMob(m))); for (const m of k.mobs) if (evMob(m)) { for (const q of ['_x', '_y', '_b', '_l', '_s', '_c', '_sl', '_t']) delete m[q]; m.tgt = null; m.cast = m.slam = null; m.stun = 0; } k.mobs = k.mobs.filter(m => !evMob(m) || (on && !(m.tmp && !m.sg))); }
function evPic(z, s, ids) { for (const m of Z[z].mobs) if (evMob(m) && !ids.has(m.id)) { EV.gone.set(m.id, m); if (EV.gone.size > 80) EV.gone.delete(EV.gone.keys().next().value); } if (z === 'town' && sgOn() && s.sw > G.sg.w) { G.sg.w = okN(s.sw, 0, 3); emit('siege', { st: 2, w: G.sg.w }); } }
// Somebody fell. Whoever of yours had a hand in it gets the usual for it, on every PC.
function evSlain(z, r, m, k0) {
  const lead = r.l === MP.id; if (!lead && !PT.cred) { eat(m); return; } if (lead && m.dead > 0) return; const b = ownIn(z).filter(a => (m.part || {})[a.id] > 0).sort((p, q) => m.part[q.id] - m.part[p.id])[0];
  if (b) mineOnly(() => k0(b, m)); m.dead = 1e12; m.hp = 0; m.tgt = null; G.accs.forEach(a => { if (a.order && a.order.id === m.id) a.order = null; }); if (lead) toRun(z, ['K', z, m.id, m.type]);
}
function evKill(z, id, type) { const m = Z[z].mobs.find(m => m.id === id) || EV.gone.get(id), a = ownIn(z)[0]; if (!m || (!a && !MOBS[type].wb) || m.type !== type || m.paid) return; m.paid = 1; PT.cred = 1; try { if (MOBS[type].wb) wbDown(m); else killMob(a, m); } finally { PT.cred = 0; } }
{ const w0 = wbDown; wbDown = m => { const z = MOBS[m.type].wb; if (!G.wb || EV.wbDone === G.wb.D) return; const lead = evMine(z); if (!lead && !PT.cred) { eat(m); return; } EV.wbDone = G.wb.D; if (lead) toRun(z, ['K', z, m.id, m.type]); mineOnly(() => w0(m)); save(); }; }
{ const s0 = sgEnd; sgEnd = win => { const S = G.sg, lead = evMine('town'); if (!S || EV.sgDone === S.D || (!lead && !PT.cred)) return; EV.sgDone = S.D; EV.sgWin = win ? 1 : 0; if (lead) toRun('town', ['E', 'town', win ? 1 : 0]); mineOnly(() => s0(win)); save(); }; }
function evOver(win) { PT.cred = 1; try { sgEnd(win); } finally { PT.cred = 0; } }

// ---------- the timetable comes from the host ----------
wbHour = h => { if (G.wb && G.wb.st === 2 && (h >= 21 || h < 2)) { const z = MOBS[G.wb.k].wb, m = wbMob(z); if (m && evMine(z) && !m.pull && !m.tgt) { m.pull = 1; say(z, PUGS[0], 'ok nobody else is coming. PULLING'); } } };
sgHour = () => 0; dbHour = h => { if (h === 7 && dbDay(dayNo())) emit('derby', { st: 0 }); };
function evReq() {
  const top = Math.max(1, ...G.accs.filter(a => !a.banned).map(lvTop)), O = WBS.filter(t => zoneOpen(MOBS[t].wb)), L = O.filter(t => MOBS[t].lv <= top + 8), w = G.wb, S = G.sg, q = { o: L.length ? L : O.slice(0, 1) };
  if (w && w.D !== undefined) { if (EV.wbDone === w.D) q.d = w.D; else { const z = MOBS[w.k].wb, m = w.st === 2 && evMine(z) && wbMob(z); if (m) q.h = [w.D, +(m.hp / mobMax(m)).toFixed(4)]; } }
  if (S && S.D !== undefined) { if (EV.sgDone === S.D) q.e = [S.D, EV.sgWin]; else if (S.st === 2 && evMine('town')) q.w = [S.D, S.w]; } if (G.db && G.db.D === EV.fishD) q.f = [EV.fishD, EV.fish]; return q;
}
function evApply(E) {
  if (!E) return; const off = G.off || 0, first = EV.first, told = (k, d) => { if (!first) emit(k, d); }; EV.first = 0; if (E.nx && MOBS[E.nx.k]) G.wbn = { d: E.nx.D - off, k: E.nx.k };
  // What a save from before still says about its own boss or march doesn't count here.
  if (G.wb && G.wb.D === undefined) { wbClear(); G.wb = null; } if (G.sg && G.sg.D === undefined) { Z.town.mobs = Z.town.mobs.filter(m => !m.sg); G.sg = null; } if (G.db && G.db.D === undefined) G.db = null;
  if (E.wb && MOBS[E.wb.k]) {
    const n = E.wb, w = G.wb && G.wb.D === n.D ? G.wb : null, was = w ? w.st : 0, z = MOBS[n.k].wb; if (!w) { wbClear(); G.wb = { D: n.D, d: n.D - off, k: n.k, st: 0 }; } const W1 = G.wb; W1.d = n.D - off; W1.k = n.k;
    if (n.st === 1 && was < 1) { W1.st = 1; told('wb', { k: n.k, st: 1 }); if (!first) wbSay([`${MOBS[n.k].n} tonight at six, ${ZONES[z].n}. bring food`, `anyone else going for ${MOBS[n.k].n} later?`]); }
    if (n.st === 2 && EV.wbDone !== n.D) { W1.st = 2; if (!wbMob(z)) wbSpawn(n.hp); if (was !== 2) { syncPeople(); told('wb', { k: n.k, st: 2 }); if (!first) wbSay([`it's up!! ${ZONES[z].n}, south of the road`, `${MOBS[n.k].n} IS UP`]); } const r = runOf(z), m = wbMob(z); if (m && !(r && r.ev)) { m.hp = mobMax(m) * n.hp; m.tgt = null; } }
    // The host can know it's over before the word gets here from the PC that ran it. If you had a hand in it, that's just as good.
    if (n.st === 3 && was === 2 && EV.wbDone !== n.D && n.by && n.by.length) { const m = wbMob(z); if (m && G.accs.some(a => (m.part || {})[a.id] > 0)) evKill(z, m.id, m.type); }
    if (n.st > 2 && was < 3 && EV.wbDone !== n.D) { W1.st = n.st; if (was === 2) { wbClear(); syncPeople(); if (n.st === 3) told('wbdown', { k: n.k, got: [], by: 0, who: n.by && n.by.length ? `${evNames(n.by)} brought it down.` : 'Somebody else got there first.' }); else told('wb', { k: n.k, st: 4 }); } }
  }
  if (E.sg) {
    const n = E.sg, s = G.sg && G.sg.D === n.D ? G.sg : null, was = s ? s.st : 0; if (!s) { Z.town.mobs = Z.town.mobs.filter(m => !m.sg); G.sg = { D: n.D, d: n.D - off, st: 0, w: n.w, gap: 0 }; } const S = G.sg; S.d = n.D - off;
    if (n.st === 1 && was < 1) { S.st = 1; told('siege', { st: 1 }); say('town', 'Captain Ferrin', 'Straw on the east road. Seven o\'clock, at the gate. Bring whatever you have.'); }
    if (n.st > 2 && was === 2 && EV.sgDone !== n.D && n.by && n.by.length && ownIn('town').length) evOver(n.st === 3);
    if (n.st === 2 && EV.sgDone !== n.D) { if (was !== 2) { S.st = 2; syncPeople(); } if (!evMine('town') && n.w > S.w) S.w = n.w; } if (n.st > 2 && was < 3 && EV.sgDone !== n.D) { S.st = n.st; if (was === 2) { Z.town.mobs = Z.town.mobs.filter(m => !m.sg); told('siege', { st: n.st, got: [] }); } }
  }
  if (E.db) evDerby(E.db, off, told);
}
// Everybody's fish on one pair of scales. A place on the board is paid once, even if you had gone to bed by four.
function evDerby(n, off, told) {
  const old = G.db && G.db.D === n.D ? G.db : null, f = { ...n.f }, me = {}, mine = {}; for (const k in n.c) { const i = k.indexOf(':'), name = k.slice(i + 1), a = +k.slice(0, i) === MP.id && G.accs.find(a => a.name === name); if (a) mine[a.id] = n.c[k]; else f[name] = n.c[k]; }
  for (const i of new Set([...Object.keys(mine), ...Object.keys((old && old.me) || {})])) me[i] = n.st === 1 ? Math.max(mine[i] || 0, ((old && old.me) || {})[i] || 0) : mine[i] || 0; if (old && old.st === 2) { old.d = n.D - off; return; }
  G.db = { D: n.D, d: n.D - off, st: 1, me, f, to: f }; if (n.st === 1) { if (!old) told('derby', { st: 1 }); return; }
  if (G.mp.dbd !== n.D && (old || Object.keys(mine).length)) { G.mp.dbd = n.D; dbEnd(); save(); } else { G.db.st = 2; G.db.top = dbList().slice(0, 3); }
}
listeners.push((t, d) => { if (t === 'bigfish' && dbOn()) { if (EV.fishD !== G.db.D) { EV.fishD = G.db.D; EV.fish = {}; } EV.fish[d.a.name] = +d.w.toFixed(2); } });
{ const r0 = mpReq; mpReq = () => ({ ...r0(), we: evReq() }); const s0 = mpRes; mpRes = j => { guard('shared events', () => evApply(j.we)); s0(j); }; }
