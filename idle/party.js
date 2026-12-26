// Idle Hands - groups of real people, and dungeons and raids that all of them stand in together. Only loaded by the shared world, after together.js.
// One PC in the group runs the monsters (the host picks it, and picks another if it leaves). The others show what it says and send it what they did.
// Everybody dodges, gets hurt and rolls loot on their own PC, so a slow line never kills you and nobody can take your share.
const PT = { m: [], inv: [], runs: {}, all: [], out: [], n: 0, ra: 0, fk: new Map(), fid: 0, sid: 0, q: 1, pend: [], ak: {}, sn: {}, lead: {}, was: {}, done: {}, at: {}, acc: null, tele: 0, cred: 0, trim: 0 };
const mate = id => PT.m.includes(+id), mates2 = () => PT.all.filter(p => p.id !== MP.id && p.on && mate(p.id)), runOf = z => { const r = PT.runs[z]; return r && (r.ev || r.m.length > 1) && r.m.includes(MP.id) ? r : null; }, inRun = () => Object.keys(PT.runs).some(z => runOf(z) && PT.runs[z].m.length > 1);
const rMobs = z => PT.runs[z] && PT.runs[z].ev ? Z[z].mobs.filter(evMob) : Z[z].mobs, withMe = id => mate(id) || Object.values(PT.runs).some(r => r.ev && r.m.includes(+id) && r.m.includes(MP.id));
const r1 = x => Math.round(x * 10) / 10, okN = (x, a, b, d = 0) => Number.isFinite(+x) ? clamp(+x, a, b) : d, ownIn = z => G.accs.filter(a => a.online && !a.real && a.zone === z), ownBy = (z, n) => ownIn(z).find(a => a.name === n);
const send1 = (to, e) => PT.out.push({ n: ++PT.n, to, e }), toRun = (z, e) => { const r = runOf(z); if (r) r.m.forEach(id => { if (id !== MP.id) send1(id, e); }); };
const keyOf = id => { const a = G.accs.find(a => a.id === id && !a.real); if (a) return MP.id + ':' + a.name; for (const [k, f] of PT.fk) if (f.id === id) return k; return ''; }, idOf = k => { if (!k) return null; const i = k.indexOf(':'), f = PT.fk.get(k); if (f) return f.id; const a = +k.slice(0, i) === MP.id && G.accs.find(a => a.name === k.slice(i + 1)); return a ? a.id : null; };

// ---------- other people's characters, as the fight sees them ----------
// While something in a shared place is worked out, they stand in the list of characters, so heals, shields and monsters reach them like anybody else.
function pw(z, f) { if (PT.acc || !runOf(z)) return f(); const L = [...PT.fk.values()].filter(k => k.zone === z); if (!L.length) return f(); const own = PT.acc = G.accs; G.accs = own.concat(L); try { return f(); } finally { G.accs = own; PT.acc = null; } }
const mineOnly = f => { if (!PT.acc) return f(); const w = G.accs, o = PT.acc; G.accs = o; PT.acc = null; try { return f(); } finally { G.accs = w; PT.acc = o; } };
{ const s0 = save; save = q => mineOnly(() => s0(q)); }
function fakes() {
  const seen = new Set(); for (const p of PT.all.filter(p => p.id !== MP.id && p.on)) for (const c of p.me) {
    if (!CLASSES[c.c] || !ZONES[c.z] || !c.mh || !(ZONES[c.z].inst ? mate(p.id) : runOf(c.z) && PT.runs[c.z].m.includes(p.id))) continue; const name = String(c.n).slice(0, 20), k = p.id + ':' + name; seen.add(k); let f = PT.fk.get(k); if (!f) { f = { id: 6e6 + ++PT.fid, real: p.id, name, bag: {}, pack: [], q: {}, cds: {}, sk: {}, log: [], gold: 0, earn: 0, online: true }; PT.fk.set(k, f); }
    const b = {}; for (const s in c.b || {}) if (Number.isFinite(c.b[s])) b[s] = clamp(c.b[s], -5, 20);
    Object.assign(f, { cls: c.c, lvl: okN(c.l, 1, 99, 1), zone: c.z, x: okN(c.x, 0, ZW), y: okN(c.y, 0, ZFULL), face: c.f < 0 ? -1 : 1, moving: !!c.m, gear: c.g && typeof c.g === 'object' ? c.g : {}, bon: b, bot: { on: !!c.bt, opt: {}, steps: [], i: 0 }, order: c.t ? { k: 'mob', id: c.t } : null, dead: c.d ? 5 : 0, hp: okN(c.hp, 0, 1e6), shield: okN(c.sh, 0, 1e6), brace: okN(c.br, 0, 60), guard: okN(c.gu, 0, 60), hot: okN(c.ht, 0, 60), bf: {} });
    f.o = { hp: f.hp, shield: f.shield, brace: f.brace, hot: f.hot, dead: f.dead };
  }
  for (const k of PT.fk.keys()) if (!seen.has(k)) PT.fk.delete(k);
}

// ---------- what I did, for the others ----------
// Damage a guest does is taken off here at once, so it feels right, and counted up for the PC that runs the fight.
const eat = m => { if (m._b === undefined) m._b = m.hp; const x = m._b - m.hp; if (x > 0) m._l = (m._l || 0) + x; if (!(m.dead > 0) && m.hp < 1) m.hp = 1; m._b = m.hp; };
function collect() {
  for (const z in PT.runs) {
    const r = runOf(z); if (!r) continue; const guest = r.l !== MP.id && PT.sn[z] !== undefined, q = PT.q; let any = 0;
    if (guest) for (const m of rMobs(z)) {
      eat(m); if (ui.skip) m._l = 0; const by = ownIn(z).find(a => a.order && a.order.id === m.id) || ownIn(z)[0]; if (!by) continue;
      if (m._l > .4 && !(m.dead > 0)) { send1(r.l, ['h', z, m.id, r1(m._l), by.name, q]); PT.pend.push({ q, z, id: m.id, x: m._l }); m._l = 0; any = 1; }
      if ((m.stun || 0) > (m._s || 0) + .15) send1(r.l, ['st', z, m.id, r1(m.stun)]); m._s = m.stun || 0; for (const e of EBB) { if ((m[e] || 0) > (m['_' + e] || 0) + .15) send1(r.l, ['eb', z, m.id, e, r1(m[e])]); m['_' + e] = m[e] || 0; } if ((m._c && !m.cast) || (m._sl && !m.slam)) send1(r.l, ['ic', z, m.id]); m._c = !!m.cast; m._sl = !!m.slam;
      if (m.tgt !== m._t) { const a = G.accs.find(a => a.id === m.tgt), w = G.accs.find(a => a.id === m._t); if (a) send1(r.l, ['tg', z, m.id, a.name, m._t ? 1 : 0]); else if (w && !m.tgt) send1(r.l, ['tl', z, m.id, w.name]); m._t = m.tgt; }
    }
    if (any) PT.q++;
    for (const f of PT.fk.values()) { if (f.zone !== z || !f.o) continue; const o = f.o; if (o.dead && !f.dead) send1(f.real, ['up', z, f.name, Math.round(f.x), Math.round(f.y), r1(f.hp)]); else if (f.hp > o.hp + .5) send1(f.real, ['hl', z, f.name, r1(f.hp - o.hp)]); if (f.shield > o.shield + 1) send1(f.real, ['bf', z, f.name, 'shield', r1(f.shield)]); for (const k of ['brace', 'hot']) if ((f[k] || 0) > (o[k] || 0) + .3) send1(f.real, ['bf', z, f.name, k, r1(f[k])]); for (const k of ['colors', 'coats', 'hand', 'shout']) if (f.bf[k]) send1(f.real, ['bf', z, f.name, k, r1(f.bf[k])]); f.bf = {}; f.o = { hp: f.hp, shield: f.shield, brace: f.brace, hot: f.hot, dead: f.dead }; }
    for (const c of Z[z].candles || []) if (!c.r0 && c.r) { c.r0 = 1; toRun(z, ['cn', z, Math.round(c.x), Math.round(c.y), r1(c.t)]); }
  }
}
const fightPic = z => ({ n: ++PT.sid, ak: PT.ak, ...(PT.runs[z].ev ? { sw: z === 'town' && sgOn() ? G.sg.w : 0 } : {}), mobs: rMobs(z).map(m => [m.id, m.type, r1(m.x), r1(m.y), r1(m.hp), m.dead > 0 ? Math.max(.1, r1(m.dead)) : 0, m.face || 1, m.lunge > 0 ? 1 : 0, keyOf(m.tgt), r1(m.stun || 0), r1(m.guard || 0), m.cast ? [m.cast.n, r1(m.cast.t), m.cast.T] : 0, m.slam ? [r1(m.slam.x), r1(m.slam.y), r1(m.slam.t)] : 0, r1(m.shield || 0), m.rare ? 1 : 0, r1(m.hx), r1(m.hy), m.max ? Math.round(m.max) : 0, m.big ? 1 : 0, m.name || 0, m.sg ? 1 : 0]), tele: Z[z].tele.filter(s => rMobs(z).some(m => m.id === s.mid)).map(s => [s.sid = s.sid || `${MP.id}.${++PT.sid}`, r1(s.x), r1(s.y), s.r, +s.t.toFixed(2), s.T, s.mid, s.d, s.go || 0, s.in || s.soak || s.mk || s.pool || s.lie || s.hid ? { in: s.in, soak: s.soak, mk: s.mk ? 1 : 0, pool: s.pool, lie: s.lie, hid: s.hid, reel: s.reel, shell: s.shell } : 0]) });
mpReq = () => {
  collect(); const rs = {}, fw = []; let gz = []; for (const z in PT.runs) { const r = runOf(z); if (!r) continue; if (r.l === MP.id) rs[z] = fightPic(z); else if (PT.sn[z] !== undefined) gz.push(z); }
  for (const z in ZONES) if (ZONES[z].inst && !ZONES[z].arena) for (const p of Z[z].npcs) if (p.follow > 0 && !p.mir) fw.push([z, p.name, p.cls, lvOf(p), Math.round(p.x), Math.round(p.y), p.face || 1, p.moving ? 1 : 0, p.hp === undefined ? 1 : r1(p.hp / npcMax(p) * 100) / 100, p.down > 0 ? 1 : 0, p.swing > 0 ? 1 : 0, p.id]);
  PT.sent = PT.n; return { rx: PT.out.slice(0, 300), ra: PT.ra, rs, gz, fw, pch: G.patch, hid: document.hidden || ui.skip ? 1 : 0 };
};

// ---------- what the others did ----------
mpRes = j => {
  PT.out = PT.out.filter(e => e.n > (j.rn || 0)); collect(); PT.all = j.all; PT.m = j.pt || []; PT.inv = j.pi || []; const old = PT.runs; PT.runs = j.runs || {}; if (j.nov) toast('Not right now', `${j.nov} ${/ and /.test(j.nov) ? 'are' : 'is'} in the middle of a dungeon. Ask again afterward.`);
  for (const z in PT.runs) { const r = runOf(z); if (r && PT.lead[z] !== r.l) { PT.lead[z] = r.l; PT.pend = PT.pend.filter(p => p.z !== z); delete PT.sn[z]; for (const m of Z[z].mobs) m._l = 0; } }
  for (const z in old) if (!runOf(z)) fightEnd(z); fakes(); walkers(); for (const z in j.rs || {}) { const r = runOf(z); if (r && r.l !== MP.id) guard('shared fight', () => show(z, j.rs[z])); }
  for (const e of j.rx || []) if (e.i > PT.ra) { PT.ra = e.i; if (withMe(e.f)) guard('shared ' + e.e[0], () => theyDid(e.f, e.e)); } news();
};
// The place goes back to being only yours. If you have left it, it starts over, as it would without anybody else.
function fightEnd(z) { if (!ZONES[z].inst) return evLeft(z); delete PT.sn[z]; delete PT.lead[z]; const inside = ownIn(z).length, k = Z[z]; k.npcs = k.npcs.filter(p => !p.mir); if (!inside) { k.tele = []; k.mobs = k.mobs.filter(m => !m.tmp); } for (const m of k.mobs) { for (const q of ['_x', '_y', '_b', '_l', '_s', '_c', '_sl', '_t']) delete m[q]; if (!G.accs.some(a => a.id === m.tgt)) m.tgt = null; if (!inside) { m.cast = m.slam = m.tgt = null; m.stun = 0; m.x = m.hx; m.y = m.hy; m.dead = ZONES[z].raid ? 0 : Math.min(m.dead || 0, 60); if (!m.dead) m.hp = mobMax(m); } } }
function show(z, s) {
  if (!s || s.n === PT.sn[z] || !Array.isArray(s.mobs)) return; PT.sn[z] = s.n; const k = Z[z], ids = new Set(), ak = (s.ak || {})[MP.id] || 0; PT.pend = PT.pend.filter(p => p.z !== z || p.q > ak);
  for (const [id, type, x, y, hp, dead, face, lunge, tgt, stun, grd, cast, slam, shield, rare, hx, hy, max, big, name, sg] of s.mobs) {
    if (!MOBS[type]) continue; ids.add(id); let m = k.mobs.find(m => m.id === id); if (!m) k.mobs.push(m = { id, x, y, hp, atkT: 0, wt: 0, tx: x, ty: y, tmp: 1 }); const was = m.cast; if (m.dead > 0 && !dead) m._x = undefined; if (m._x === undefined) { m.x = x; m.y = y; }
    Object.assign(m, { type, hx, hy, _x: x, _y: y, dead, face, stun, guard: grd, shield, rare, tgt: idOf(tgt), cast: cast ? { n: cast[0], t: cast[1], T: cast[2] } : null, slam: slam ? { x: slam[0], y: slam[1], t: slam[2] } : null, hp: dead ? 0 : Math.max(1, hp - PT.pend.reduce((n, p) => n + (p.z === z && p.id === id ? p.x : 0), 0)) }); if (lunge && !(m.lunge > 0) && !m._lu) m.lunge = .22; m._lu = lunge;
    m._b = m.hp; m._l = 0; if (max) m.max = okN(max, 1, 1e8); if (sg) { m.sg = 1; m.big = big; if (name) m.name = String(name).slice(0, 30); } m._s = stun; m._c = !!cast; m._sl = !!slam; m._t = m.tgt; if (cast && !was) emit('bosscast', { k: z, m, n: cast[0] });
  }
  const ev = PT.runs[z].ev; if (ev) evPic(z, s, ids); k.mobs = k.mobs.filter(m => ids.has(m.id) || (ev && !evMob(m))); const T = new Set(); for (const [sid, x, y, r, t, tt, mid, d, go, e] of s.tele || []) { T.add(sid); const had = k.tele.find(q => q.sid === sid); if (had) { if (had.mk) { had.x = x; had.y = y; } } else if (!PT.done[sid]) k.tele.push({ sid, x, y, r, t, T: tt, mid, d, go, miss: {}, ...(e && typeof e === 'object' ? { in: okN(e.in || 0, 0, 400), soak: e.soak ? 1 : 0, mk: e.mk ? 1 : 0, lie: e.lie ? 1 : 0, hid: e.hid ? 1 : 0, reel: e.reel ? 1 : 0, shell: e.shell ? 1 : 0 } : {}) }); } for (const q of k.tele) if (q.sid && !T.has(q.sid) && q.t > .5) q.cut = 1;
}
function theyDid(from, [k, z, a1, a2, a3, a4, a5]) {
  if (!Z[z]) return; const r = runOf(z), lead = r && r.l === MP.id, m = Z[z].mobs.find(m => m.id === a1), f = n => PT.fk.get(from + ':' + n);
  // for the PC that runs the fight
  if (k === 'h') { if (!lead) return; PT.ak[from] = Math.max(PT.ak[from] || 0, a4); const x = okN(a2, 0, 1e6), w = f(a3); if (!m || m.dead > 0) return; m.hp -= x; m.hit = .15; if (w) { m.tgt = m.tgt || w.id; if (MOBS[m.type].wb || m.sg) (m.part = m.part || {})[w.id] = (m.part[w.id] || 0) + x; } if (Z[z].fx.length < 40) Z[z].fx.push({ x: m.x + rnd(-5, 5), y: m.y - 20, t: .9, txt: '' + Math.round(x), c: '#9fd8ff' }); if (m.hp <= 0) pw(z, () => killMob(w || ownIn(z)[0], m)); return; }
  if (k === 'eb') { if (lead && m && !(m.dead > 0) && EBB.includes(a2)) m[a2] = Math.max(m[a2] || 0, okN(a3, 0, 30)); return; }
  if (k === 'st' || k === 'ic' || k === 'tg' || k === 'tl') { if (!lead || !m || m.dead > 0) return; if (k === 'st') m.stun = Math.max(m.stun || 0, okN(a2, 0, 12)); else if (k === 'ic') m.cast = m.slam = null; else { const w = f(a2); if (!w) return; if (k === 'tl') { if (m.tgt === w.id) { m.tgt = null; m.slam = null; } } else if (a3 || !m.tgt) m.tgt = w.id; } return; }
  // for everybody else in there
  if (k === 'E') { if (r && r.ev && r.l === from) evOver(!!a1); return; }
  if (k === 'K') { if (!r || r.l !== from || !MOBS[a2]) return; if (r.ev) return evKill(z, a1, a2); const L = ownIn(z), a = L.find(a => a.order && a.order.id === a1) || L.find(a => !(a.dead > 0)) || L[0]; if (!a) return; const o = m || { id: a1, type: a2, x: a.x, y: a.y, hp: 0, dead: 0 }; PT.cred = 1; try { killMob(a, o); } finally { PT.cred = 0; } return; }
  if (k === 'cn') { (Z[z].candles = Z[z].candles || []).push({ x: okN(a1, 0, ZW), y: okN(a2, 0, ZFULL), t: okN(a3, 0, 30), r: 0 }); return; }
  if (k === 'ca') { const w = f(a1), o = Z[z].mobs.find(m => m.id === a3); if (w && ownIn(z).length && anySpell(w.cls, a2)) emit('cast', { a: w, n: a2, m: o || null, z, p: { x: okN(a4, 0, ZW), y: okN(a5, 0, ZFULL) }, far: 1 }); return; }
  if (k === 'nh') { const p = Z[z].npcs.find(p => p.name === a1 && p.follow && !p.mir); if (p && !(p.down > 0)) hurtNpc(p, okN(a2, 0, 1e5)); return; }
  const a = ownBy(z, a1); if (!a) return;
  if (k === 'up') { if (a.dead > 0) { a.dead = 0; a.x = okN(a2, 0, ZW); a.y = okN(a3, 0, ZFULL); a.hp = clamp(okN(a4, 1, 1e6), 1, maxHp(a)); fx(a, 'Relight', '#fff0a0'); } return; } if (a.dead > 0) return;
  if (k === 'hl') { const n = okN(a2, 0, 1e6); a.hp = Math.min(maxHp(a), a.hp + n); if (n > maxHp(a) * .04) fx(a, '+' + Math.round(n), '#7ff0a8'); } if (k === 'bf') { const v = okN(a3, 0, a2 === 'shield' ? maxHp(a) * 2 : a2 === 'coats' ? 200 : 30); if (a2 === 'shield') { a.shield = a.shmax = Math.max(a.shield || 0, v); fx(a, 'Shielded', '#ffe9a8'); } else if (['colors', 'coats', 'hand', 'shout'].includes(a2)) buff(a, a2, v); else if (a2 === 'brace' || a2 === 'hot') a[a2] = Math.max(a[a2] || 0, v); }
  const hurt = x => { fx(a, '-' + Math.round(x), '#ff7a6a'); a.combat = 4; const t = Z[z].mobs.find(m => m.tgt === a.id && !(m.dead > 0)); if (t && !a.order && !a.bot.on && !buffOf(a, 'hide')) a.order = { k: 'mob', id: t.id }; pw(z, () => hurtAcc(a, x)); };
  if (k === 'dm') hurt(okN(a2, 0, 1e5)); if (k === 'sl') { const s = { x: a3, y: a4 }; if (dist(a, s) < 34) hurt(okN(a5, 0, 1e5)); else { fx(a, 'Dodged', '#9fe8ff'); send1(from, ['st', z, a2, 1.8]); } }
}
// People you brought along who aren't real. Everybody moves their own, the rest see them.
function walkers() {
  const seen = new Set(), now = performance.now(); for (const p of mates2()) for (const [z, n, cls, lv, x, y, f, mv, hp, down, sw, id] of p.fw || []) {
    if (!runOf(z) || !CLASSES[cls] || !(LIVES[n] || PUGS.includes(n))) continue; const own = Z[z].npcs.find(q => q.name === n && !q.mir); if (own) { if (p.id > MP.id) continue; Z[z].npcs = Z[z].npcs.filter(q => q !== own); }
    seen.add(z + n + p.id); let q = Z[z].npcs.find(q => q.name === n && q.mir === p.id); if (!q) Z[z].npcs.push(q = { id: okN(id, 0, 1e7, 1), name: n, follow: -1, mir: p.id, x, y, wait: 0, until: Infinity }); Object.assign(q, { cls, lv: okN(lv, 1, 99, 10), tx: okN(x, 0, ZW), ty: okN(y, 0, ZFULL), face: f < 0 ? -1 : 1, mv, down: down ? 5 : 0 }); q.hp = okN(hp, 0, 1, 1) * npcMax(q); if (sw && !(q.swing > 0)) q.swing = .25;
  }
  for (const z in ZONES) if (ZONES[z].inst) Z[z].npcs = Z[z].npcs.filter(p => !p.mir || seen.has(z + p.name + p.mir));
  // A dungeon is for five and a raid says how many. Real people go first, then whoever they brought.
  if (now > PT.trim) for (const z in PT.runs) { const r = runOf(z); if (!r) continue; const F = Z[z].npcs.filter(p => p.follow), mine = F.filter(p => !p.mir), chars = ownIn(z).length + [...PT.fk.values()].filter(f => f.zone === z).length; if (chars + F.length > (ZONES[z].raid || 5) && mine.length && !F.some(p => p.mir > MP.id)) { const p = mine.pop(); PT.trim = now + 1500; say(z, p.name, pick(['that\'s enough of us. good luck in there!', 'you\'re full, I\'ll sit this one out'])); Z[z].npcs = Z[z].npcs.filter(q => q !== p); } }
}

// ---------- the fight itself ----------
{ const t0 = tickZone; tickZone = (k, dt) => { if (evZone(k)) return evTick(k, dt, t0); const r = runOf(k); if (!r || r.ev) return t0(k, dt); if (r.l === MP.id) { slams(k, dt); return pw(k, () => t0(k, dt)); } pw(k, () => mirror(k, dt)); };
  const a0 = tickAcc; tickAcc = (a, dt, dh) => pw(a.zone, () => a0(a, dt, dh)); const s0 = spell; spell = (a, n) => pw(a.zone, () => s0(a, n));
  const h0 = hurtAcc; hurtAcc = (t, x) => { if (t.real) send1(t.real, ['dm', t.zone, t.name, r1(x)]); else h0(t, x); }; const n0 = hurtNpc; hurtNpc = (p, x) => { if (!p.mir) return n0(p, x); const z = Object.keys(PT.runs).find(z => Z[z].npcs.includes(p)); if (z) send1(p.mir, ['nh', z, p.name, r1(x)]); };
  // The red ground is judged on the PC of whoever stands in it.
  const e0 = teleTick; teleTick = (k, dt) => { PT.tele = 1; try { e0(k, dt); } finally { PT.tele = 0; } }; const g0 = strike; strike = (p, x) => { if (!(PT.tele && (p.real || p.mir))) g0(p, x); };
  const f0 = tickFollower; tickFollower = (p, k, dt) => { if (!p.mir) return f0(p, k, dt); const f = Math.min(1, dt * 9), d = Math.hypot(p.tx - p.x, p.ty - p.y); if (d > 200) { p.x = p.tx; p.y = p.ty; } p.x += (p.tx - p.x) * f; p.y += (p.ty - p.y) * f; p.moving = !!p.mv || d > 4; p.swing = Math.max(0, (p.swing || 0) - dt); return true; };
  const k0 = killMob; killMob = (a, m) => { const z = a.zone, r = runOf(z), d = MOBS[m.type]; if (d.wb) return wbDown(m); if (!r || d.pvp || (r.ev && !evMob(m))) return mineOnly(() => k0(a, m)); if (r.ev) return evSlain(z, r, m, k0); const lead = r.l === MP.id; if (!lead && !PT.cred) { eat(m); return; } if (lead && m.dead > 0) return; const b = a.real ? ownIn(z).find(b => !(b.dead > 0)) || mineOnly(() => ownIn(z)[0]) : a; if (b) mineOnly(() => k0(b, m)); else { m.dead = 60; m.tgt = null; } if (lead) toRun(z, ['K', z, m.id, m.type]); };
}
// A monster's big swing at somebody else: they know best whether they got out of the way.
function slams(k, dt) { for (const m of Z[k].mobs) { if (!m.slam || m.dead > 0 || m.stun > 0 || m.slam.t - dt > 0) continue; const t = [...PT.fk.values()].find(f => f.id === m.tgt && f.zone === k); if (!t) continue; send1(t.real, ['sl', k, t.name, m.id, r1(m.slam.x), r1(m.slam.y), r1(mobDmg(m.type) * (m.rare ? 2.6 : 2) * 45 / (45 + armor(t)) * (t.brace > 0 ? .4 : 1) * (t.guard > 0 ? .6 : 1))]); m.slam = null; } }
function mirror(k, dt) {
  const z = Z[k], me = G.accs.filter(a => !a.real && a.online && a.zone === k && !(a.dead > 0));
  const ev = PT.runs[k].ev; for (const m of rMobs(k)) {
    m.hit = Math.max(0, (m.hit || 0) - dt); m.lunge = Math.max(0, (m.lunge || 0) - dt); for (const e of EBB) if (m[e] > 0) { m[e] = Math.max(0, m[e] - dt); m['_' + e] = Math.max(0, (m['_' + e] || 0) - dt); } if (m._x !== undefined) { const d = Math.hypot(m._x - m.x, m._y - m.y), f = d > 170 ? 1 : Math.min(1, dt * 9); m.x += (m._x - m.x) * f; m.y += (m._y - m.y) * f; m.mv = d > 2 ? 1 : 0; } if (m.stun > 0) { m.stun = Math.max(0, m.stun - dt); m._s = Math.max(0, (m._s || 0) - dt); } if (m.slam) m.slam.t = Math.max(.01, m.slam.t - dt); if (m.cast) m.cast.t = Math.max(.01, m.cast.t - dt);
    if (m.dots && m.dots.length) m.dots = m.dead > 0 ? [] : m.dots.filter(q => { const a = G.accs.find(a => a.id === q.by); if (!a || a.real) return false; q.t -= dt; q.k += dt; if (q.k >= 1) { const d = q.d * q.k; q.k = 0; m.hp -= d; eat(m); if (z.fx.length < 40) z.fx.push({ x: m.x + rnd(-6, 6), y: m.y - 14, t: .8, txt: '' + Math.round(d), c: q.c }); } return q.t > 0; });
  }
  z.tele = z.tele.filter(s => {
    if (ev && !s.sid) return true; const m = z.mobs.find(m => m.id === s.mid && !(m.dead > 0)); if (!m) return false; const P = [...(ev ? me.filter(a => (m.part || {})[a.id]) : me), ...z.npcs.filter(p => p.follow && !p.mir && !(p.down > 0))]; if (s.lie) { poolTick(k, m, s, P, dt); return !s.cut && (s.t -= dt) > 0; } if (s.cut || (!m.cast && m._c)) { PT.done[s.sid] = 1; if (!z.fx.some(f => f.txt === 'Interrupted!') && z.fx.length < 40) z.fx.push({ x: m.x, y: m.y - 40, t: 1, txt: 'Interrupted!', c: '#9fe8ff' }); return false; } if ((s.t -= dt) > 0) return true;
    PT.done[s.sid] = 1; if (!s.hid) z.fx.push({ x: s.x, y: s.y, t: .5, ring: s.r, txt: '', c: '#ff7a3a' }); teleLand(k, m, s, P); return false;
  });
  if (ev) return; for (const p of z.npcs) tickFollower(p, k, dt); if (z.candles && z.candles.length) z.candles = z.candles.filter(c => { c.t -= dt; if (c.r) for (const a of G.accs) if (a.zone === k && a.online && !(a.dead > 0) && dist(a, c) < c.r) a.hp = Math.min(maxHp(a), a.hp + maxHp(a) * .045 * dt); return c.t > 0; });
  for (const f of z.fx) { f.t -= dt; f.y -= 14 * dt; } z.fx = z.fx.filter(f => f.t > 0);
}
listeners.push((t, d) => { if (t === 'cast' && !d.far && !d.a.real && runOf(d.z)) toRun(d.z, ['ca', d.z, d.a.name, d.n, d.m ? d.m.id : 0, Math.round(d.p.x), Math.round(d.p.y)]); });

// ---------- finding each other ----------
// What somebody in your group can go into, you can go into with them. Where you have been stays open.
{ const o0 = zoneOpen; zoneOpen = z => { if (o0(z)) return true; if (ZONES[z].exp) return false; const mp = G && G.mp; return !!mp && (!!(mp.seen || {})[z] || mates2().some(p => (p.pch || 0) >= (ZONES[z].opens || 0))); }; listeners.push((t, d) => { if (t === 'zone' && G.mp && ZONES[d.a.zone].opens) (G.mp.seen = G.mp.seen || {})[d.a.zone] = 1; }); }
const matesNear = (a, r) => mates2().flatMap(p => p.me.filter(c => CLASSES[c.c] && !c.bt && (c.z === a.zone || c.z === r)).map(c => ({ name: String(c.n).slice(0, 20), cls: c.c })));
{ const g0 = grpCap; grpCap = a => Math.max(0, g0(a) - matesNear(a, a.raid).length); }
function news() { const L = G.accs.filter(a => a.online && wins['cl:' + a.id]); for (const p of mates2()) for (const c of p.me) { const k = p.id + ':' + c.n, was = PT.at[k]; PT.at[k] = c.z; if (!was || was === c.z || c.bt || !ZONES[c.z] || !ZONES[c.z].inst || ZONES[c.z].arena) continue; const d = ZONES[c.z]; L.filter(a => a.zone !== c.z).forEach(a => tell(a, `${String(c.n).slice(0, 20)} went into ${d.n}`, `You're in the same group, so you can go in after them. The door is in ${ZONES[d.ex.w[0]].n}.`, 'good')); } }
Object.assign(MPEV, {
  pinv: e => { const p = mpMan(e.from); if (!p) return; mpTell(`${p.name} asks you to join their group`, 'You can answer above the chat, or under Friends in the chat.'); }, pno: e => mpTell(`${e.who} said not now`, ''), grp: e => mpTell(e.left ? `${e.who} left the group` : e.me ? 'You\'re in the group' : `${e.who} joined the group`, e.left ? '' : 'Dungeons and raids are shared from now on. Walk in through the same door.', e.left ? '' : 'good'),
});
Object.assign(A, { ginv: x => { mpDo('pinv', { to: +x }); beep(620, .06, 'triangle', .1); PT.asked = PT.asked || {}; PT.asked[x] = performance.now(); }, gyes: x => { PT.inv = PT.inv.filter(i => i !== +x); mpDo('pyes', { from: +x }); beep(780, .07, 'triangle', .1); }, gno: x => { PT.inv = PT.inv.filter(i => i !== +x); mpDo('pno', { from: +x }); }, gout: () => mpDo('pleave', {}) });
// In the Friends panel, above the chat, and under your own portrait.
const realGroup = p => PT.inv.includes(p.id) ? `<div class="card"><b>${esc(p.name)} asks you to join their group</b><p class="row">${btn('Join', 'gyes', p.id, { cls: 'pri' })}${btn('Not now', 'gno', p.id)}</p></div>` : mate(p.id) ? `<div class="card row"><span>You're in a group${PT.m.length > 2 ? ` of ${PT.m.length}` : ''}. Dungeons and raids are shared.</span><span class="sp"></span>${btn('Leave group', 'gout')}</div>` : PT.asked && performance.now() - PT.asked[p.id] < 60000 ? `<p>You asked ${esc(p.name)} to join your group.</p>` : `<div class="row">${btn('Ask to group up', 'ginv', p.id, { cls: 'pri' })}<span class="sm">Do dungeons and raids together.</span></div>`;
const realAsk = () => PT.inv.map(i => mpMan(i)).filter(Boolean).map(p => `<div><b>${esc(p.name)}</b> asks you to join their group ${btn('Join', 'gyes', p.id)}${btn('Not now', 'gno', p.id)}</div>`).join('');
const realFrames = a => mates2().flatMap(p => p.me.filter(c => !c.bt || c.z === a.zone)).slice(0, 7).map(c => { const g = [...MP.ghosts.values()].find(g => g.name === c.n), h = c.z === a.zone; return memFr(g && g.gear ? figure(g) : facePic(String(c.n).slice(0, 20), CLASSES[c.c] ? c.c : 'bulward'), String(c.n).slice(0, 20), okN(c.l, 1, 99, 1), h ? CLASSES[c.c] ? CLASSES[c.c].n : '' : ZONES[c.z] ? esc(ZONES[c.z].n) : '', h ? c.d ? 0 : okN(c.hp / c.mh, 0, 1, 1) : null, '', 0, h && c.sh > 1 ? `<i class="shl" style="width:${okN(c.sh / c.mh * 100, 0, 100).toFixed(0)}%"></i>` : '', 'rl2'); }).join('');
{ const s0 = startSkip; startSkip = h => Object.keys(PT.runs).some(z => runOf(z) && PT.runs[z].m.length > 1 && (!PT.runs[z].ev || evBusy(z))) ? toast('Not right now', 'You\'re in the middle of a fight together.') : s0(h); }
