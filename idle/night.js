// Idle Hands - what the dark does: more things come out, people go indoors, somebody stands at the door with a lantern, and you can sleep in a bed.

// ---------- what comes out ----------
// Kept off every list on purpose: nobody hunts these by name, and no quest asks for them.
const NTMOB = {
  thief: { n: 'Candle Thief', lv: 3, drop: 'feverleaf', dc: .7, look: 'mon', px: 'slime', c: '#4a4470', tint: [['all', '#4e4878']], gold: 3 },
  unlit: { n: 'Unlit', lv: 11, drop: 'ghostcap', dc: .7, look: 'human', c: '#2e2c48', kind: 'cultist', gold: 3 },
  wrong: { n: 'Wrong Light', lv: 18, drop: 'emberbloom', dc: .7, look: 'mon', px: 'eye', c: '#8ab0ff', fly: 1, tint: [['all', '#8ab0ff']], gold: 3 },
  wake: { n: 'Something Awake', lv: 27, drop: 'emberbloom', dc: .8, look: 'mon', px: 'troll', c: '#3a3a5c', k: 1.4, tint: [['all', '#44446c']], gold: 3 },
  gap: { n: 'Gap in the Stars', lv: 34, drop: 'salt_lily', dc: .8, look: 'mon', px: 'eye', c: '#4a4a8a', k: 1.3, fly: 1, tint: [['all', '#50509a']], gold: 3 },
};
for (const k in NTMOB) Object.defineProperty(MOBS, k, { value: NTMOB[k], enumerable: false });
const NTIN = { fields: 'thief', shore: 'thief', orchard: 'thief', gorge: 'unlit', kiln: 'unlit', fen: 'unlit', mere: 'wrong', veil: 'wrong', moor: 'wrong', stair: 'wake', waste: 'wake', flats: 'gap', steppe: 'gap', paper: 'gap', frost: 'wrong', isles: 'unlit' };
const ntOut = m => { const h = hourOf(); return h >= m.nt[0] || h < m.nt[1]; };
{ const i0 = initZones; initZones = () => { i0(); Object.keys(NTIN).forEach((k, zi) => {
  const r = seeded('night' + k), own = Object.keys(ZONES[k].mobs), n = own.reduce((s, t) => s + ZONES[k].mobs[t], 0), L = [...Array(10).fill(NTIN[k]), ...Array.from({ length: Math.round(n * .6) }, (_, i) => own[i % own.length])];
  L.forEach((t, i) => { let p = null; for (let j = 0; j < 60 && !p; j++) { const x = 80 + r() * (ZW - 160), y = 130 + r() * (ZH - 200); if (onRoad(k, x, y, 60) || inWater(k, x, y, 16) || builtUp(k, x, y, 70) || Object.values(GATES[k] || []).some(e => Math.hypot(e.x - x, e.y - y) < 190)) continue; p = freeSpot(k, x, y); } const a = 19 + r() * 2.5, b = 4.5 + r() * 1.5; if (p) Z[k].mobs.push({ id: 600000 + zi * 1000 + i, type: t, hx: p.x, hy: p.y, x: p.x, y: p.y, hp: mobHp(t), dead: 5, atkT: 0, wt: 0, tx: p.x, ty: p.y, nt: [a, b], day: 1 }); });
}); }; }
{ const t0 = tickZone; tickZone = (k, dt) => {
  if (NTIN[k]) for (const m of Z[k].mobs) { if (!m.nt) continue;
    if (!ntOut(m)) { if (!(m.dead > 0) && !m.tgt) { m.dead = 5; m.day = 1; } else if (m.dead > 0) { m.dead = 5; m.day = 1; } continue; } if (m.day) { m.day = 0; m.dead = .01; }
    if (m.dead > 0 || m.tgt || !NTMOB[m.type] || (m.lk = (m.lk || 0) - dt) > 0) continue; m.lk = .4;
    const a = G.accs.find(a => a.online && a.zone === k && !a.bot.on && !(a.dead > 0) && a.lvl > 1 && !a.ride && !below(a) && dist(a, m) < 88 && !buffOf(a, 'hide') && !watched(k, a)); if (a) { m.tgt = a.id; fx(a, '!', '#ff8a6a'); }
  } t0(k, dt); }; }

// ---------- the watch ----------
// Somebody with a lantern at every inn door and at the way into town. Nothing follows you up to them.
const WATCH = {}; for (const z in ZONES) { if (ZONES[z].inst || z === 'town') continue; const L = []; const h = HOME['inn_' + z]; if (h) for (const s of [-1, 1]) L.push({ x: h.x + h.dr + s * 40, y: h.y + 20, f: -s }); for (const e of GATES[z] || []) if (e.to === 'town') for (const s of [-1, 1]) L.push(e.s === 'w' || e.s === 'e' ? { x: e.x + (e.s === 'w' ? 60 : -60), y: e.y + s * 44, f: e.s === 'w' ? 1 : -1 } : { x: e.x + s * 44, y: e.y + (e.s === 'n' ? 70 : -60), f: s }); if (L.length) WATCH[z] = L; }
const watched = (z, a) => (WATCH[z] || []).some(p => Math.hypot(p.x - a.x, p.y - a.y) < 170), WSAY = ['Evening. Mind the road.', 'Stay in the light.', 'It is quieter inside.', 'Saw one by the fence an hour ago.', 'There are beds upstairs. Well, there are beds.', 'Nothing gets past me. Nothing has tried.', 'Is it morning yet?', 'They don\'t like the lantern.'];
const lantern = (g, x, y, now, i) => { const s = Math.round(Math.sin(now / 700 + i) * .8) * U; g.fillStyle = OUT; g.fillRect(x - 3 * U + s, y - 7 * U, 6 * U, 8 * U); g.fillStyle = '#ffd76a'; g.fillRect(x - 2 * U + s, y - 5 * U, 4 * U, 5 * U); g.fillStyle = '#fff6c8'; g.fillRect(x - U + s, y - 4 * U, 2 * U, 3 * U); g.fillStyle = '#8a6a3a'; g.fillRect(x - 2 * U + s, y - 7 * U, 4 * U, U); };
const guardsOf = z => { const h = hourOf(), late = h >= 18.5 || h < 6.5, W = z === 'town' ? WATCHMEN.map(([x, y], i) => ({ x, y, f: i % 2 ? -1 : 1, t: 1 })) : WATCH[z] || []; return [late, late || z === 'town' ? W : W.filter((_, i) => i % 2)]; };
{ const p0 = paintThings; paintThings = (g, a, z, now, vis, L) => { p0(g, a, z, now, vis, L); if (below(a)) { if (roomAt(a.zone, a.x, a.y)) bedTags(g, a, L, now); return; } if (ZONES[a.zone].inst) return; const [late, W] = guardsOf(a.zone);
  W.forEach((p, i) => { if (!vis(p)) return; if (!p.t) L.push([p.y, () => put(g, personSprite({ c: '#3a5a9a', hair: HAIR[(i * 2 + a.zone.length) % 6], skin: SKIN[(i + a.zone.length) % 4], frame: -(Math.floor(now / 300 + i * 3) % 4), swing: 0, kind: 'guard', tier: 1 }), p.x, p.y, 22, 46, 1, p.f)]);
    if (late) L.push([p.y + .2, () => lantern(g, p.x - p.f * 13, p.y - 10, now, i)]); const T = Math.floor(now / 9000) + i * 5; if (late && Math.hypot(p.x - a.x, p.y - a.y) < 95 && T % 3 === 0) L.push([p.y + .3, () => label(g, WSAY[(T * 7 + i) % WSAY.length], p.x, p.y - 52, '#ffe9b0', 7)]); }); }; }
{ const h0 = homeLight; homeLight = (l, glow, z, a, cam) => { h0(l, glow, z, a, cam); if (below(a) || ZONES[z].inst) return; const [late, W] = guardsOf(z); if (late) W.forEach(p => glow(p.x - p.f * 13 - cam.x, p.y - 20 - cam.y, 92, .9)); for (const m of Z[z].mobs) if (m.nt && !(m.dead > 0) && MOBS[m.type].fly) glow(m.x - cam.x, m.y - 18 - cam.y, 34, .7); }; }

// ---------- beds ----------
const BEDT = { bed1: 1, bed2: 1 }, bedsIn = a => { const h = roomAt(a.zone, a.x, a.y); return h ? pieces(h).filter(p => BEDT[p.t]) : []; }, bedAt = (a, q) => bedsIn(a).find(p => Math.abs(q.x - p.x) < p.w / 2 + 5 && q.y < p.y + 6 && q.y > p.y - 66) || null;
{ const s0 = stepOrder; stepOrder = (a, dt) => { const o = a.order; if (!o || o.k !== 'bed') return s0(a, dt); const s = freeSpot(a.zone, o.x, o.y + 10); if (moveTo(a, s.x, s.y, dt, 10)) { a.order = null; a.moving = false; if (a.combat > 0) return tell(a, 'Not while something is after you'); a.bed = { x: o.x, y: o.y, t: 0, ax: a.x, ay: a.y }; } }; }
{ const t0 = tickAcc; tickAcc = (a, dt, dh) => { t0(a, dt, dh); const b = a.bed; if (!b) return; if (!a.online || a.dead > 0 || a.order || a.crafting || a.trip || a.combat > 0 || Math.hypot(a.x - b.ax, a.y - b.ay) > 3) { a.bed = null; return; }
  const t = b.t; b.t += dt; a.hp = Math.min(maxHp(a), a.hp + maxHp(a) * .1 * dt); restUp(a, dt * MIN_PER_SEC * 3); if (Math.floor(b.t / 1.6) > Math.floor(t / 1.6)) { const z = Z[a.zone]; if (z.fx.length < 40) z.fx.push({ x: b.x + 10, y: b.y - 40, t: 1.5, txt: 'z', c: '#bcd0ff' }); } if (t < 4 && b.t >= 4) emit('slept', { a }); }; }
{ const d0 = inDark; inDark = a => a.bed ? Math.max(.6, d0(a)) : d0(a); }
function sleeper(g, L, p, c, kind, nm, mine) { const b = p.bed; L.push([b.y + .3, () => { const s = personSprite({ c, hair: HAIR[((p.mug || p.ch || p.id) * 7) % 6], skin: SKIN[((p.mug || p.ch || p.id) * 7) % 4], frame: 0, swing: 0, kind, who: nm, look: p.gear ? wornLook(p, kind, nm) : kind === 'giver' ? null : npcLook(nm, kind), tier: 0 }), up = Math.round(Math.sin(performance.now() / 900)) * .75; g.save(); g.beginPath(); g.rect(b.x - 30, b.y - 80, 60, 80 - BEDY + 1); g.clip(); put(g, s, b.x, b.y - BEDY + 27 + up, 22, 46, 1, 1); g.restore(); label(g, nm, b.x, b.y - 62, mine ? '#ffe2a0' : '#7fd8ff', 7.5); }]); }
const BEDY = 38;
const bedTags = (g, a, L, now) => bedsIn(a).forEach(p => { if (!a.bed && Math.hypot(p.x - a.x, p.y - 10 - a.y) < 100) L.push([p.y + 1, () => label(g, 'Sleep', p.x, p.y - 62, '#cfe0ff', 7)]); });

// ---------- telling you ----------
listeners.push((t, d) => { if (!G || ui.skip) return; if (t === 'slept') tell(d.a, 'You sleep', 'You heal fast here, and rest makes your next kills worth more.', 'good'); });
{ let was = null; const t0 = hudDraw; hudDraw = (w, id) => { t0(w, id); const a = acc(id), h = hourOf(), n = h >= 19 || h < 6, E = w.G; if (E.mt && E.sun !== n) { E.sun = n; E.mt.className = n ? 'moon' : 'sun'; } if (was === false && n && a && a.online && !a.bot.on && !ZONES[a.zone].inst && !ui.skip) { G.flags.nights = (G.flags.nights || 0) + 1; if (G.flags.nights < 4) tell(a, 'It is getting dark', 'More things come out at night, and some of them come to you. Inns have beds.'); else alog(a, 'It is getting dark.'); } was = n; }; }
