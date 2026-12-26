// Idle Hands - how far apart the lands are in levels, and how long it takes to get from one to the next. Loaded last, once everything has a level.

// The country round Lowmere used to be over by level twelve. The middle of the world is stretched out, and both ends stay where they were.
const RISE = [[1, 1], [3, 4], [5, 7], [8, 11], [10, 14], [12, 16], [14, 18], [16, 20], [18, 22], [20, 23.5], [23, 25.5], [26, 27.5], [30, 30]];
const riseLv = v => { for (let i = 1; i < RISE.length; i++) if (v <= RISE[i][0]) { const [a, b] = RISE[i - 1], [c, d] = RISE[i]; return Math.round(b + (d - b) * (v - a) / (c - a)); } return v; };
for (const m of Object.values(Object.getOwnPropertyDescriptors(MOBS)).map(d => d.value)) if (m && m.lv && !m.risen) { m.lv = riseLv(m.lv); m.risen = 1; }
for (const z in ZONES) if (!ZONES[z].sea && !ZONES[z].arena) ZONES[z].lv = riseLv(ZONES[z].lv);
for (const id in QUESTS) { const q = QUESTS[id]; if (q.dyn || !q.lv) continue; const v = riseLv(q.lv), k = (13 * v * v + 40 * v) / (13 * q.lv * q.lv + 40 * q.lv); q.lv = v; if (q.xp) q.xp = Math.round(q.xp * k / 10) * 10; if (q.gold) q.gold = Math.round(q.gold * (1 + (k - 1) * .35)); }
// The lowest and highest things that live there. A town has none.
const zoneSpan = z => { const d = ZONES[z], L = (d.inst ? d.seq : Object.keys(d.mobs)).map(t => MOBS[t].lv); return L.length ? [Math.min(...L), Math.max(...L)] : null; };
const spanText = z => { const s = zoneSpan(z); return !s ? 'Safe city' : s[0] === s[1] ? `Level ${s[0]}` : `Levels ${s[0]} to ${s[1]}`; };
// The usual colors: grey is beneath you, green easy, yellow about right, orange hard, red a bad idea.
const lvTone = (a, lv) => { const d = lv - a.lvl; return d >= 5 ? '#ff6a50' : d >= 3 ? '#ffa050' : d >= -2 ? '#ffe070' : d >= -7 ? '#8ae07a' : '#a8a49c'; };
const spanTone = (a, z) => { const s = zoneSpan(z); return !s ? '#8fd0ff' : lvTone(a, a.lvl < s[0] ? s[0] : a.lvl > s[1] ? s[1] : a.lvl); };
const spanAdvice = (a, z) => { const s = zoneSpan(z); return !s ? 'Nothing in here will bite you' : a.lvl < s[0] - 4 ? 'Far too dangerous for you' : a.lvl < s[0] - 1 ? 'Dangerous for you' : a.lvl <= s[1] + 1 ? 'About right for you' : a.lvl <= s[1] + 7 ? 'Easy for you now' : 'Nothing left to learn here'; };

// ---------- slower going ----------
{ const f = xpNeed; xpNeed = l => Math.round(f(l) * (1 + Math.min(.5, l * .03))); }
// Quests far below you are still worth the gold.
const questXp = (a, q) => { const d = a.lvl - q.lv; return Math.max(1, Math.round((q.xp || 0) * .55 * (d <= 2 ? 1 : Math.max(.15, 1 - (d - 2) * .2)) / 5) * 5); };

// ---------- old saves ----------
// The lands grew by a half to the south and east. Rooms and caves are drawn below the land, so they moved down with its edge.
const moveIn = o => { if (o.wv !== 2) return; for (const a of o.accs || []) { for (const p of [a, a.home, a.bed, a.seat]) if (p && p.y > 1240 && p !== a.home) p.y += 600; a.order = a.trip = null; a.seat = a.bed = null; } };
// Wherever somebody logged out, they wake up on the nearest dry ground you can walk away from: near a road out, not on a rock in the bay.
function ashore(z, x, y) {
  const wet = (u, v) => blocked(z, u, v) || inWater(z, u, v), far = GATES[z].find(g => g.s !== 'd'); let tries = 0;
  for (let r = 0; r < 2400; r += 24) for (let i = 0, n = Math.max(1, Math.ceil(r / 12)); i < n; i++) { const t = i / n * 6.283, u = x + Math.cos(t) * r, v = y + Math.sin(t) * r; if (u < 40 || v < 40 || u > ZW - 40 || v > ZH - 40 || wet(u, v)) continue; if (!far || ++tries > 40 || findWay(z, u, v, far.x, far.y)) return { x: Math.round(u), y: Math.round(v) }; }
  return freeSpot(z, x, y);
}
{ const l0 = loadGame; loadGame = o => { const old = !(o.wv >= 4); if (o.accs) moveIn(o); const r = l0(o); G.wv = 4; if (old) for (const a of G.accs) if (!below(a) && !ZONES[a.zone].inst && (blocked(a.zone, a.x, a.y) || inWater(a.zone, a.x, a.y))) { Object.assign(a, ashore(a.zone, a.x, a.y)); a.order = a.trip = null; } return r; }; const n0 = newGame; newGame = (...q) => { const r = n0(...q); G.wv = 4; return r; }; }
