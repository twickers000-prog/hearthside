// Idle Hands - simulation. No DOM in here, so it also runs headless in tests.
let G = null;            // saved state
let Z = {};              // live zone state (rebuilt on load)
const listeners = [];
const emit = (type, d) => { for (const f of listeners) f(type, d || {}); };
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const has = m => !!G.mods[m];
const dayNo = () => Math.floor(G.t / DAY);
const dow = () => (dayNo() + (G.off || 0) + START_DOW) % 7, mxIn = () => (15 - (dayNo() + (G.off || 0) + START_DOW) % 14) % 14, mxDay = () => mxIn() === 0;   // maintenance is every other Tuesday. mxIn: days until the next one   // G.off: days a shared world went on without you
const hourOf = () => (G.t % DAY) / 60;
const vault = id => G.vault[id] || 0;
// What a character standing in Lowmere carries can be sold from the bag, without a walk to the Bank first.
const inTown0 = () => G.accs.filter(a => a.online && !a.bot.on), inTown = () => G.accs.filter(a => a.online && !a.bot.on), bagged = id => inTown().reduce((s, a) => s + (a.bag[id] || 0), 0), onHand = id => { const a = hand(); return a ? (a.bag[id] || 0) + (a.pack || []).filter(g => g.made === id && !g.r).length : 0; };
// The character you are playing by hand. What they carry is all they can use, sell, pay with or give away. The Bank is for keeping things.
let handId = 0; const hand = () => { const L = inTown0(); return L.find(a => a.id === handId) || L[0] || null; };
// Gold for a moment, on its way from the bag to whoever wants it.
const payHand = (a, c) => { if (!a || !(c >= 0) || (a.gold || 0) < c) return false; a.gold -= c; G.gold += c; return true; };
// Something you get goes in your bag. If it doesn't fit, it waits at the Bank. True if it all fit.
function getItem(a, k, n) { let left = n; if (a) { if (ITEMS[k].slot) while (left > 0 && bagCount(a) < bagCap(a)) { const g = craftedGear(k); (a.pack || (a.pack = [])).push(g); left--; } else { const m = Math.min(left, spaceFor(a, k)); if (m > 0) { a.bag[k] = (a.bag[k] || 0) + m; left -= m; } } } if (left > 0) addVault(k, left); return !left; }
function getGear(a, g) { if (a && bagCount(a) < bagCap(a)) { (a.pack || (a.pack = [])).push(g); return true; } G.gear.push(g); return false; }
function getGold(a, v) { if (a) a.gold += v; else G.gold += v; }
const spaceFor = (a, k) => Math.max(0, bagCap(a) - bagCount(a)) * stackOf(k) + (stackOf(k) - (a.bag[k] || 0) % stackOf(k)) % stackOf(k);
// Out of the Bank and into the bag, as many as fit.
const bankOut = (a, k, n) => { n = Math.min(n, vault(k), spaceFor(a, k)); if (n > 0) { addVault(k, -n); a.bag[k] = (a.bag[k] || 0) + n; } return n > 0 ? n : 0; };
function fromBags(id, n) { const a = hand(); if (!a) return; const c = Math.min(n, a.bag[id] || 0); if (c > 0) { a.bag[id] -= c; if (!a.bag[id]) delete a.bag[id]; addVault(id, c); n -= c; } while (n > 0) { const j = (a.pack || []).findIndex(g => g.made === id && !g.r); if (j < 0) return; a.pack.splice(j, 1); addVault(id, 1); n--; } }
const addVault = (id, n) => { G.vault[id] = (G.vault[id] || 0) + n; if (G.vault[id] <= 0) delete G.vault[id]; };

// ---------- setup ----------
function newGame() {
  G = {
    ver: 1, wv: 2, t: 600, speed: 1, usd: 60, gold: 0, vault: {}, gear: [], accs: [], nextId: 1,
    mods: {}, dev: [], shared: {}, cred: 0, hotfix: 0, patch: 0, down: false,
    w: { timing: .75, path: .65, chat: .5, session: .45, trade: .3, exploit: .9 },
    mk: {}, rateP: 0, rateMul: 1, pending: [], econ: 100, contracts: [], rent: 60, owed: 0, missed: 0,
    pcs: null, drawer: {},
    profiles: {}, flags: {}, msgs: {}, posts: [], news: [], goal: 0, ledger: [], stats: { usd: 0, gold: 0, bans: 0, items: 0, kills: 0, boss: 0 },
    whispers: [], chat: [], days: [],
    know: {}, logins: [], inst: {}, files: {}, dl: [], dw: 0, bug: {}, mail: [], botName: '', life: [],
  };
  for (const id in ITEMS) G.mk[id] = { s: 0, tr: rnd(.92, 1.08), base: 1, h: [] };
  startLife(); initZones(); syncPeople();
  refreshContracts(); if (typeof sceneInit === 'function') sceneInit();
}
// Saves from the first version skip the new opening and keep everything they had.
function migrate(o) {
  o.accs.forEach(a => { if (o.stage === undefined) { a.x = 420; a.y = 320; } });
  // Zones doubled in size. Lowmere kept its shape and got land around it.
  if (!o.wv) { o.wv = 2; o.accs.forEach(a => { const z = ZONES[a.zone]; if (a.zone === 'town') { a.x += TX; a.y += TY; } else if (z && z.inst) { a.x *= 2; a.y += 300; } else { a.x *= 2; a.y *= 2; } }); }
  if (!o.ppl) { const keep = G; G = o; o.life = []; startLife(); o.accs.forEach(a => Object.assign(a, { tal: {}, bon: {}, q: {}, qd: {} })); G = keep; }
  if (o.know) return o;
  o.know = {}; for (const k in MODULES) o.know[k] = 1;
  if (o.mods.heatlog) o.mods.heatmon = 1;
  Object.assign(o, { logins: [], inst: { everdusk: 1, tinker: 1 }, files: {}, dl: [], dw: 2, bug: {}, mail: [], botName: 'Puppeteer' });
  for (let i = 0; i < (o.slots || 0); i++) o.logins.push({ user: 'spare' + (i + 1), pw: 'strong' });
  o.accs.forEach(a => Object.assign(a, { user: a.name.toLowerCase(), pw: 'strong', sub: o.t + 14 * DAY, auto: true, hacked: 0 }));
  Object.assign(o.flags, { readDee: 1, coinReg: 1, ltReg: 1, dwBroke: 1, b_hi: o.flags.b_hi || 1 }); return o;
}
function loadGame(obj) { G = migrate(obj); for (const id in ITEMS) if (!G.mk[id]) G.mk[id] = { s: 0, tr: 1, base: 1, h: [] }; initZones(); syncPeople(); G.accs.forEach(a => { a.order = null; a.trip = null; a.wait = 1; if (!ZONES[a.zone]) { a.zone = 'town'; a.x = TX + 480; a.y = TY + 330; } }); if (typeof sceneInit === 'function') sceneInit(); }

function makeAcc(name, cls) {
  const a = {
    id: G.nextId++, name, cls, lvl: 1, xp: 0, hp: 0, zone: 'town', x: TX + 440, y: TY + 320, cds: {}, face: 1, bag: {}, gold: 0,
    gear: { w: null, h: null, a: null, b: null, c: null }, pack: [], sk: { mining: 1, herbs: 1, wood: 1, fishing: 1, smith: 1, alch: 1, carp: 1, cook: 1, leather: 1 },
    online: false, heat: 0, warn: 0, susp: 0, banned: false, mount: 0, bagLv: 0, sess: 0, flow: 0, seen: 0, sig: {}, eq: 0,
    bot: { on: false, i: 0, steps: [], loop: true, opt: { rhythm: true, path: true, chat: true, sched: true, mule: true, sight: false, speed: false, blink: false } },
    user: name.toLowerCase(), pw: 'strong', sub: G.t + 14 * DAY, auto: true, hacked: 0, ticket: 0, bad: 0, tal: {}, bon: {}, q: {}, qd: {},
    order: null, wait: 0, cd: 0, atkT: 0, dead: 0, earn: 0, earnH: [], log: [],
  };
  giveTools(a); a.hp = maxHp(a);
  G.accs.push(a);
  return a;
}
// Where the ground has been dug open. Two cave mouths for each kind of ore, off the road and out of the fields.
const DIGS = {};
// Dry ground to stand on beside a bit of water, no more than a cast away.
function bankOf(z, x, y, reach = 74) { for (let R = 38; R <= reach; R += 7) { let best = null, bd = 1e9; for (let i = 0; i < 20; i++) { const a = i * .314, X = x + Math.cos(a) * R, Y = y + Math.sin(a) * R; if (X < 24 || X > ZW - 24 || Y < 70 || Y > ZH - 20 || inWater(z, X, Y, 9) || blocked(z, X, Y)) continue; const q = Math.abs(Math.cos(a)) < .5 ? 1 : 0; if (q < bd) { bd = q; best = [X, Y]; } } if (best) return best; } return null; }
function digSpot(k, t, i, taken) {
  const r = seeded('dig' + k + t + i), d = ZONES[k], set = typeof SET !== 'undefined' && SET[k] || [], wheat = k === 'fields' && typeof WHEAT !== 'undefined' ? WHEAT : []; let best = null, bd = -1;
  for (let j = 0; j < 420; j++) {
    const p = { x: 190 + r() * (ZW - 380), y: 205 + r() * (ZH - 470) }, f = { x: p.x, y: p.y + 60 };
    if (blocked(k, f.x, f.y) || blocked(k, p.x - 60, f.y) || blocked(k, p.x + 60, f.y) || steepAt(k, p.x, p.y, 70) || steepAt(k, f.x, f.y, 50) || nearCamp(k, f.x, f.y, 170) || builtUp(k, p.x, p.y, 120) || builtUp(k, f.x, f.y, 110) || inWater(k, p.x, p.y, 110) || inWater(k, f.x, f.y, 110) || onRoad(k, p.x, p.y, 130) || onRoad(k, f.x, f.y, 130) || (d.dungeon && Math.abs(p.x - DX) < 260 && p.y < 420)) continue;
    if (wheat.some(w => p.x > w[0] - 190 && p.x < w[2] + 190 && p.y > w[1] - 170 && p.y < w[3] + 110)) continue;
    const q = Math.min(700, ...taken.map(c => dist(c, f)), ...set.map(s => dist({ x: s[1], y: s[2] }, f) * 2.2)) + (steepAt(k, p.x, p.y - 118, 30) ? 420 : 0); if (q > bd) { bd = q; best = p; }
  }
  return best || { x: 300 + i * 900, y: 240 };
}
function initZones() {
  Z = {};
  let nid = 1;
  for (const k in ZONES) {
    const d = ZONES[k], z = Z[k] = { nodes: [], mobs: [], npcs: [], fx: [], tele: [] };
    // Everything sits in the same place every session, so use a seeded generator. Kinds grow in patches.
    const r = seeded(k), spots = [], clear = p => p.x > 46 && p.x < zoneW(k) - 46 && p.y > 84 && p.y < zoneH(k) - 40 && !(k === 'town' && p.x < IW + 40 && p.y < IH + 40) && !onRoad(k, p.x, p.y, 34) && !inWater(k, p.x, p.y, 14) && !steepAt(k, p.x, p.y, 12) && !blocked(k, p.x, p.y) && !builtUp(k, p.x, p.y) && !nearCamp(k, p.x, p.y, 20) && !(d.dungeon && Math.abs(p.x - DX) < 46 && p.y < 150) && !(k === 'fields' && corn.some(w => p.x > w[0] - 16 && p.x < w[2] + 16 && p.y > w[1] - 12 && p.y < w[3] + 18)) && spots.every(s => dist(s, p) > 38), corn = typeof WHEAT !== 'undefined' ? WHEAT : [];
    const place = (c, spread) => { for (let i = 0; i < 260; i++) { const p = c && i < 180 ? { x: c.x + (r() + r() - 1) * (spread + i), y: c.y + (r() + r() - 1) * (spread + i) * .75 } : { x: 60 + r() * (ZW - 120), y: 110 + r() * (ZH - 180) }; if (clear(p)) { spots.push(p); return p; } } return { x: 80 + r() * (ZW - 160), y: 130 + r() * 200 }; };
    if (STRONG[k]) spots.push({ x: STRONG[k][0], y: STRONG[k][1] });
    // Each kind of thing gets its own patch of ground, as far from the others as it can be.
    const cen = Object.keys(GIVERS).filter(n => GIVERS[n][0] === k).map(giverDay), centre = () => { let best = null, bd = -1; for (let i = 0; i < 40; i++) { const p = { x: 170 + r() * (ZW - 340), y: 170 + r() * (ZH - 330) }; if (builtUp(k, p.x, p.y, 50) || inWater(k, p.x, p.y, 50) || onRoad(k, p.x, p.y, 90) || steepAt(k, p.x, p.y, 40) || blocked(k, p.x, p.y)) continue; const q = cen.reduce((m, c) => Math.min(m, dist(c, p)), 620) + r() * 160; if (q > bd) { bd = q; best = p; } } best = best || { x: 300 + r() * 1300, y: 300 }; cen.push(best); return best; };
    // Trees worth felling stand in the woods, near the edge of them.
    const grove = () => { const L = []; for (let g = 0; g < 4; g++) { let best = null, bd = -1; for (let i = 0; i < 90; i++) { const p = { x: 130 + r() * (ZW - 260), y: 180 + r() * (ZH - 320) }, w = woodMu(k, p.x, p.y); if (builtUp(k, p.x, p.y, 50) || inWater(k, p.x, p.y, 40) || onRoad(k, p.x, p.y, 80) || steepAt(k, p.x, p.y, 30)) continue; const q = Math.min(1, w * 2) * 500 + cen.concat(L).reduce((m, c) => Math.min(m, dist(c, p)), 460) + r() * 80; if (q > bd) { bd = q; best = p; } } L.push(best || centre()); } cen.push(...L); return L; };
    // Fish keep close in, where somebody on the bank can reach them. b is where that somebody stands.
    const shore = () => { for (let i = 0; i < 900; i++) { let p; const w = (WATER[k] || {}).ponds; if (w && r() < .5) { const q = w[Math.floor(r() * w.length)], a = r() * 6.283, m = pondR(q, a); p = { x: q[0] + Math.cos(a) * (q[2] * m - 30), y: q[1] + Math.sin(a) * (q[3] * m - 28) }; } else p = { x: 50 + r() * (ZW - 100), y: 110 + r() * (ZH - 180) }; if (!inWater(k, p.x, p.y, -13) || onRoad(k, p.x, p.y, 46) || !spots.every(s => dist(s, p) > 44)) continue; const b = bankOf(k, p.x, p.y); if (!b) continue; spots.push(p); return { ...p, b }; } return { x: 1240, y: 900 }; };
    const many = n => Math.round(n * 2.3);
    // A lair: the best bit of ground for that sort of creature, with the weak ones nearest the way in and the strong ones at the far end.
    const door = (GATES[k].find(e => e.to === (route(k, 'town') || [])[1]) || GATES[k][0] || { x: 0, y: RY }), LV = Object.keys(d.mobs).sort((p, q) => MOBS[p].lv - MOBS[q].lv), LL = LAIRS[k] = [];
    const lair = (t, i) => { const h = HAB[t] || 'den', camp = /camp|wreck|kiln|papers/.test(h), rank = LV.length > 1 ? LV.indexOf(t) / (LV.length - 1) : .5; let best = null, bd = -1e9;
      for (let j = 0; j < 260; j++) { const p = { x: 230 + r() * (ZW - 460), y: 240 + r() * (ZH - 440) }; if (builtUp(k, p.x, p.y, 110) || onRoad(k, p.x, p.y, 112) || onRoad(k, p.x - 100, p.y - 20, 50) || onRoad(k, p.x + 100, p.y - 20, 50) || onRoad(k, p.x, p.y - 80, 50) || nearCamp(k, p.x, p.y, 150) || (k === 'town' && p.x < IW + 60 && p.y < IH + 90) || (d.dungeon && Math.abs(p.x - DX) < 170 && p.y < 380) || corn.some(w => p.x > w[0] - 90 && p.x < w[2] + 90 && p.y > w[1] - 90 && p.y < w[3] + 80)) continue; let bad = 0; for (const [u, v] of [[0, 0], [-90, 0], [90, 0], [0, -70], [0, 60], [-60, -46], [60, -46]]) if (blocked(k, p.x + u, p.y + v) || steepAt(k, p.x + u, p.y + v, 10) || inWater(k, p.x + u, p.y + v, 8)) bad++; if (bad > (h === 'shore' ? 1 : 0)) continue;
        const gap = Math.min(560, ...cen.map(c => dist(c, p))); let q = gap + r() * 90 - Math.abs(Math.min(1, dist(p, door) / 2500) - (.2 + rank * .6)) * 620; if (camp) q += onRoad(k, p.x, p.y, 300) ? 190 : 0; const w = woodMu(k, p.x, p.y); if (h === 'wood') q += w * 420; else if (h === 'den' || h === 'grove') q += w > 0 && w < .6 ? 220 : 0; else if (w > .5) q -= 160; if (h === 'shore') q += inWater(k, p.x, p.y, 120) ? 620 : 0; if (h === 'stones' || h === 'den' || h === 'circle') q += steepAt(k, p.x, p.y - 130, 40) ? 200 : 0; if (gap < 290) q -= 900; if (q > bd) { bd = q; best = p; } }
      best = best || centre(); cen.push(best); const L = { z: k, t, h, x: best.x, y: best.y }; LL.push(L); lairProps(L).forEach(o => spots.push({ x: o.x, y: o.y - 8 })); return L; };
    // Folk sit in a ring round their fire, animals lie about in a loose heap.
    const inLair = (L, i, n) => { const ring = /camp|wreck|kiln|circle|papers|ruin/.test(L.h); for (let j = 0; j < 60; j++) { const a = ring ? .3 + i / n * 6.283 + (r() - .5) * .5 : r() * 6.283, R = (ring ? 50 + r() * 16 : 24 + r() * 72) + j * 1.6, p = { x: L.x + Math.cos(a) * R * 1.25, y: L.y + 10 + Math.sin(a) * R * .8 }; if (clear(p)) { spots.push(p); return p; } } return place(L, 120); };
    DIGS[k] = [];
    const seam = c => { for (let i = 0; i < 200; i++) { const q = (.02 + r() * .96) * Math.PI, R = 46 + r() * (90 + i * .5), p = { x: c.x + Math.cos(q) * R * 1.3, y: c.y + 24 + Math.sin(q) * R * .62 }; if (clear(p)) { spots.push(p); return p; } } return place(c, 170); };
    for (const t in d.nodes) if (NODES[t].look === 'rock') for (let i = 0; i < 2; i++) { const c = digSpot(k, t, i, cen); c.t = t; DIGS[k].push(c); cen.push({ x: c.x, y: c.y + 60 }); }
    for (const t in d.nodes) { const fish = NODES[t].look === 'fish', rock = DIGS[k].filter(c => c.t === t), cs = fish ? [] : rock.length ? rock : NODES[t].look === 'tree' ? grove() : [centre(), centre(), centre()]; for (let i = 0; i < many(d.nodes[t]); i++) z.nodes.push({ id: nid++, type: t, ...(fish ? shore() : rock.length ? seam(cs[i % cs.length]) : place(cs[i % cs.length], 170)), left: 3, resp: 0 }); }
    const born = (t, p) => z.mobs.push({ id: nid++, type: t, hx: p.x, hy: p.y, x: p.x, y: p.y, hp: mobHp(t), dead: 0, atkT: 0, wt: 0, tx: p.x, ty: p.y });
    if (d.inst) { const W = d.raid ? 3 : 2, L = []; for (const t of d.seq) { const q = L[L.length - 1]; if (!MOBS[t].boss && q && !MOBS[q[0]].boss && q.length < W) q.push(t); else L.push([t]); } L.forEach((q, i) => q.forEach((t, j) => born(t, { x: 360 + i * 1300 / Math.max(1, L.length - 1) + (j === 1 && W > 2 ? 50 : 0), y: RY + (j - (q.length - 1) / 2) * 90 }))); }
    else for (const t of LV) { const n = many(d.mobs[t]), cs = t === 'crow' && k === 'fields' ? [centre()] : [...Array(Math.max(2, Math.round(n / 5)))].map((_, i) => lair(t, i)); for (let i = 0; i < n; i++) { const w = k === 'fields' && t === 'crow' && corn[i % corn.length]; born(t, w ? { x: w[0] + 22 + r() * (w[2] - w[0] - 44), y: w[1] + 26 + r() * (w[3] - w[1] - 40) } : inLair(cs[i % cs.length], Math.floor(i / cs.length), Math.ceil(n / cs.length))); } }
  }
}
function seeded(s) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }

// ---------- character maths ----------
const wornSum = (a, W) => { let v = 0; for (const k in W) { const g = a.gear[k]; if (g && !broke(g)) v += (g.pow || 0) * W[k]; } return v; }, armor = a => wornSum(a, WARM) * CLASSES[a.cls].arm * (1 + bon(a, 'arm'));
let bon = (a, k) => { let v = (a.bon && a.bon[k]) || 0; let n = 0, w = ''; for (const s in a.gear) { const g = a.gear[s]; if (!g || broke(g)) continue; if (g.st && g.st[k]) v += g.st[k]; if (g.set) { n++; w = g.set; } } return n > 2 ? v + (SETS[w][1][k] || 0) : v; };
const maxHp = a => Math.round((60 + 12 * a.lvl + armor(a) * 3) * CLASSES[a.cls].hp * (1 + bon(a, 'hp')));
const attack = a => (5 + 1.6 * a.lvl + ((a.gear.w && !broke(a.gear.w) && a.gear.w.pow) || 1) + wornSum(a, WATK)) * CLASSES[a.cls].atk * (1 + bon(a, 'atk')) * (a.fury > G.t ? 1.3 : 1);
// Ordinary monsters toughen up over the first few levels, so a fight your own size lasts more than two swings. What they pay goes up to match. All of it only counts when you fight by hand: a bot's kills take as long, hurt as much and pay as little as ever.
const toughOf = t => { const m = MOBS[t]; return m.boss || m.elite || m.wb || m.pvp || /^sg[A-Z]/.test(t) ? 0 : clamp((m.lv - 2) / 6, 0, 1); };
const byHand = a => !(a.bot && a.bot.on), gritOf = (t, a) => byHand(a) ? 1 + toughOf(t) : 1 / BOTPACE;
const mobHp = t => { const m = MOBS[t]; return Math.round((18 + 14 * m.lv) * (1 + .6 * toughOf(t)) * (m.boss ? 14 : m.elite ? 6 : 1) * (m.hpx || 1)); };
const mobMax = m => m.max || mobHp(m.type) * (m.rare ? 3.5 : 1);
const mobDmg = t => { const m = MOBS[t]; return (2 + 1.1 * m.lv) * (m.boss ? 2.6 : m.elite ? 1.9 : 1); };
let xpNeed = l => Math.round(40 * Math.pow(l, 1.6) * (1 + clamp((l - 5) * .05, 0, .4)));
let LEVEL_CAP = 30;   // far.js raises it
// A bag holds stacks. One slot takes one piece of gear or one stack of a material.
const stackOf = k => ITEMS[k].slot ? 1 : ITEMS[k].t === 'raw' ? 10 : 20;
const bagCap = a => 16 + BAGK.reduce((s, k) => s + (a.gear[k] ? a.gear[k].pow : 0), 0) + bon(a, 'bag');
const bagCount = a => { let n = a.pack ? a.pack.length : 0; for (const k in a.bag) n += Math.ceil(a.bag[k] / stackOf(k)); return n; };
const bagItems = a => { let n = a.pack ? a.pack.length : 0; for (const k in a.bag) n += a.bag[k]; return n; };
const roomFor = (a, k) => bagCount(a) < bagCap(a) || (a.bag[k] || 0) % stackOf(k) > 0;
const WALK = 96, speedOf = a => WALK * (a.bot.on ? 1 : 1.2) * (a.swift > G.t ? 1.4 : 1) * (1 + bon(a, 'move')) * (a.ride ? [1, 1.5, 1.9, 2.1][a.mount] || 1.5 : 1) * (a.bot.on && a.bot.opt.speed && has('speed') ? 1.6 : 1);
const MOUNTS = [null, { n: 'Old Mule', g: 300 }, { n: 'Marsh Strider', g: 2500 }];
// Things wear out with use. wd is how worn, from 0 to 100; at 100 it's broken and does nothing until a smith has seen it.
const broke = g => !!g && (g.wd || 0) >= 100, canWd = g => !!g && WARM[g.slot] !== undefined || !!g && g.slot === 'w', fixCost = g => canWd(g) && g.wd > 0 ? Math.max(1, Math.round((5 + gearValue(g) * .1) * g.wd / 100)) : 0, fixAll = a => WEARS.reduce((s, k) => s + fixCost(a.gear[k]), 0);
function wearDown(a, k, n) { const g = a.gear && a.gear[k]; if (!canWd(g) || broke(g)) return; const o = g.wd || 0; g.wd = Math.min(100, o + n); if (g.wd >= 100) { a.hp = Math.min(a.hp, maxHp(a)); emit('broke', { a, g }); } else if (o < 80 && g.wd >= 80) emit('worndown', { a, g }); }
function repair(a) { const c = fixAll(a); if (!c || (a.gold || 0) < c) return false; a.gold -= c; WEARS.forEach(k => { if (a.gear[k]) delete a.gear[k].wd; }); return c; }
const usable = a => !a.banned && a.susp <= G.t && !a.hacked && a.sub > G.t;
const humanMod = (a, fam) => { if (!a.bot.opt[fam]) return null; const id = HUMANIZER_FAMS[fam].find(has); return id ? (G.stale && G.stale[id] ? { ...MODULES[id], m: MODULES[id].m * .4 } : MODULES[id]) : null; };
const slowdown = a => { let s = 1; for (const f in HUMANIZER_FAMS) { const m = humanMod(a, f); if (m) s += m.slow; } return s; };
function gainXp(a, n) {
  if (a.lvl >= LEVEL_CAP) return;
  a.xp += n * (1 + bon(a, 'xp'));
  while (a.lvl < LEVEL_CAP && a.xp >= xpNeed(a.lvl)) { a.xp -= xpNeed(a.lvl); a.lvl++; a.hp = maxHp(a); fx(a, 'LEVEL ' + a.lvl, '#ffd76a'); alog(a, `Reached level ${a.lvl}.`); emit('level', { a }); }
}
function skillUp(a, k, need) { const s = a.sk[k]; if (s >= 100) return; const ch = clamp(.42 - (s - need) * .012, .03, .42) * (1 - s / 170) * (k in TOOL_FOR ? 1 : 2); if (Math.random() < ch * (1 + bon(a, 'learn'))) { a.sk[k]++; } }
function fx(a, txt, c) { const z = Z[a.zone]; if (z && z.fx.length < 40) z.fx.push({ x: a.x + rnd(-6, 6), y: a.y - 22, t: 1.3, txt, c: c || '#fff' }); }
function alog(a, s) { a.log.push(s); if (a.log.length > 40) a.log.shift(); }

// ---------- market ----------
// Prices are counted in silver. A hundred silver is a gold, and a hundredth of one is a copper.
const cent = n => Math.round((+n || 0) * 100) / 100, coin3 = n => { const c = Math.round(Math.abs(+n || 0) * 100); return [Math.floor(c / 1e4), Math.floor(c / 100) % 100, c % 100]; };
const cash = n => { const [g, s, c] = coin3(n), L = [g && g.toLocaleString('en-US') + 'g', s && s + 's', c && g < 10 && c + 'c'].filter(Boolean); return (n < 0 ? '-' : '') + (L.join(' ') || '0c'); };
const priceOf = id => ITEMS[id].p * G.mk[id].tr * Math.exp(-G.mk[id].s);
function quoteSell(id, n) { const d = ITEMS[id].d; return priceOf(id) * d * (1 - Math.exp(-n / d)) * .95; }
function quoteBuy(id, n) { const d = ITEMS[id].d; return priceOf(id) * d * (Math.exp(n / d) - 1) * 1.12; }
function sellItem(id, n) { n = Math.min(n, vault(id)); if (n <= 0) return 0; const g = quoteSell(id, n); addVault(id, -n); G.mk[id].s += n / ITEMS[id].d; G.gold += g; G.stats.gold += g; G.stats.items += n; emit('sold', { id, n, g }); return g; }
function buyItem(id, n) { const g = quoteBuy(id, n); if (n <= 0 || G.gold < g) return false; G.gold -= g; G.mk[id].s -= n / ITEMS[id].d; addVault(id, n); return true; }
const rateDepth = () => 9000 + G.patch * 5000;
const usdRate = () => 10 * G.rateMul / (1 + G.rateP / rateDepth());       // $ per 100 gold
function quoteGold(g) { const D = rateDepth(); return .1 * G.rateMul * D * Math.log((D + G.rateP + g) / (D + G.rateP)) * .9; }
// Buyers differ in what they promise and whether the money ever turns up.
const BUYERS = {
  coin: { n: 'CoinMule', mul: 1, fail: 0, wait: 180 }, igv: { n: 'IGVault', mul: 1.4, fail: .4, wait: 420 },
  king: { n: 'GoldRushKing', mul: 2.1, fail: 1, wait: 600 }, dee: { n: 'Dee', mul: .85, fail: 0, wait: 240 },
};
const DEE_DAILY = 200;
const deeLeft = () => G.flags.deeDay === dayNo() ? Math.max(0, DEE_DAILY - (G.flags.deeSold || 0)) : DEE_DAILY;
function buyGold(g) { const u = Math.round(quoteGold(g) / .9 * 1.7 * 100) / 100; if (!spend(u, `CoinMule: bought ${cash(g)}`)) return false; G.gold += g; return true; }
function sellGold(g, via) {
  const B = BUYERS[via || 'coin']; g = Math.floor(Math.min(g, G.gold)); if (via === 'dee') g = Math.min(g, deeLeft()); if (g < 50) return 0;
  const u = quoteGold(g) * B.mul; G.gold -= g; G.rateP += g; G.econ = Math.max(0, G.econ - g / 3200);
  if (via === 'dee') { if (G.flags.deeDay !== dayNo()) { G.flags.deeDay = dayNo(); G.flags.deeSold = 0; } G.flags.deeSold += g; }
  G.pending.push({ at: G.t + B.wait, usd: u, why: `${B.n}: ${cash(g)}`, cash: via === 'dee' ? 1 : 0, bad: Math.random() < B.fail ? B.n : 0 });
  G.flags.soldGold = (G.flags.soldGold || 0) + g; emit('goldsold', { g, u, via }); return u;
}
function money(n, why, moved) { G.usd += n; if (n > 0 && !moved) G.stats.usd += n; G.ledger.unshift({ t: G.t, n, why }); if (G.ledger.length > 60) G.ledger.pop(); }
function spend(n, why) { const p = ppFree(); if (G.usd + p < n) return false; const q = Math.min(p, n); if (q > 0) ppTx(-q, why); if (n - q > .004) money(-(n - q), (ppOk() ? 'PigeonPay: ' : '') + why); return true; }
const gearValue = g => g.sb ? 0 : g.slot === 'bg' ? Math.round(60 * Math.pow((g.pow || 4) / 4, 3.3)) : Math.round((TOOL_SKILL[g.slot] ? g.pow ? [0, 34, 130, 330, 740][g.pow] : 0 : 8 + Math.pow(g.pow, 1.55) * 1.9 * (g.slot === 'c' ? 1.3 : 1)) * [1, 1.6, 3.6, 10, 34][g.r]);
function sellGear(i) { const g = G.gear[i]; if (!g) return; G.gear.splice(i, 1); const v = gearValue(g); G.gold += v; G.stats.gold += v; }
// Good things come late: blue from about level 10, purple near the top, orange only there.
const rarCap = lv => lv < 9 ? 1 : lv < 24 ? 2 : lv < 30 ? 3 : 4;
function makeGear(lv, boost) {
  const x = Math.random() / (boost || 1), r = Math.min(rarCap(lv), x < .0003 ? 4 : x < .003 ? 3 : x < .035 ? 2 : x < .32 ? 1 : 0); if (Math.random() < .07) return makeTrinket(lv, r); const slot = pick(['w', 'w', 'w', 'a', 'a', 'a', 'c', 'c', 'h', 'h', 'b', 'b', 's', 'k', 'g', 'e', 'l', 'r', 'r']);
  const pow = Math.max(1, Math.round((slot === 'a' ? 1.25 * lv + 2 : slot === 'w' ? 1.1 * lv + 1 : .8 * lv + 1) * RAR[r].m));
  return dress({ n: pick(GEAR_PRE) + ' ' + pick(GEAR_WORDS[slot]), slot, pow, r, lv: Math.max(1, lv - 2) });
}
const hasTrk = (a, id) => (a.gear.t && a.gear.t.tk === id) || (a.gear.u && a.gear.u.tk === id);
function makeTrinket(lv, r = 0) { const L = Object.keys(TRK).filter(k => TRK[k][1] <= lv + 1 && !TRK[k][5]), k = L[Math.floor(Math.pow(Math.random(), .7) * L.length)] || 'jar', T = TRK[k]; r = Math.max(1, Math.min(3, rarCap(lv), r)); const g = dress({ n: T[0], slot: 't', tk: k, pow: Math.max(1, Math.round((.8 * lv + 1) * RAR[r].m)), r, lv: Math.max(T[1], lv - 2) }); g.n = T[0]; for (const q in T[3] || {}) g.st[q] = Math.round(((g.st[q] || 0) + T[3][q]) * 1000) / 1000; return g; }
// Which place a piece goes in. Trinkets have two: an empty one first, then the worse of the two. Never two of the same.
const slotFor = (a, g) => { if (g.slot === 'bg') return BAGK.find(k => !a.gear[k]) || BAGK.reduce((m, k) => a.gear[k].pow < a.gear[m].pow ? k : m); if (g.slot === 'r') { const { r, q } = a.gear; return !r ? 'r' : !q ? 'q' : worth(q) < worth(r) ? 'q' : 'r'; } if (g.slot !== 't') return g.slot; const { t, u } = a.gear; return !t || t.tk === g.tk ? 't' : !u || u.tk === g.tk ? 'u' : worth(u) < worth(t) ? 'u' : 't'; };
function craftedGear(id) { const i = ITEMS[id]; return { n: i.n, slot: i.slot, pow: i.pow, r: 0, lv: 1, made: id, ...(i.sk ? { sk: i.sk } : {}) }; }
const canWear = (a, g) => a.lvl >= (g.lv || 1) && (!g.sk || a.sk[TOOL_SKILL[g.slot]] >= g.sk);
function equip(a, g, k) { k = g.slot === 't' && (k === 't' || k === 'u') && (a.gear[k === 't' ? 'u' : 't'] || {}).tk !== g.tk || g.slot === 'r' && (k === 'r' || k === 'q') || g.slot === 'bg' && BAGK.includes(k) ? k : slotFor(a, g); const old = a.gear[k]; a.gear[k] = g; a.hp = Math.min(a.hp, maxHp(a)); if (old && !old.worn) { if (!a.pack) a.pack = []; if (bagCount(a) < bagCap(a)) a.pack.push(old); else stash(old); } }
function stash(g) { if (g.made && !g.r) addVault(g.made, 1); else { G.gear.push(g); if (G.gear.length > 90) { G.gear.sort((x, y) => gearValue(y) - gearValue(x)); const c = G.gear.pop(); G.gold += gearValue(c); } } }
const accPrice = a => Math.round((4 + .085 * a.lvl * a.lvl + WEARS.reduce((s, k) => s + (a.gear[k] ? a.gear[k].pow * (WARM[k] > .25 || k === 'w' ? .35 : .1) : 0), 0) + a.mount * 5 + (a.alts || []).reduce((s, c) => s + .05 * c.lvl * c.lvl, 0)) * (a.heat > 55 || a.warn ? .5 : 1));
function sellAcc(a) { const v = accPrice(a); G.accs = G.accs.filter(x => x !== a); G.pending.push({ at: G.t + 360, usd: v, why: `AcctAttic: ${a.name}, level ${a.lvl}` }); emit('accsold', { a, v }); return v; }

function refreshContracts() {
  G.contracts = G.contracts.filter(c => c.due > G.t);
  const lvl = Math.max(1, ...G.accs.map(lvTop)), tier = lvl < 7 ? 14 : lvl < 14 ? 60 : lvl < 21 ? 500 : 1200;
  while (G.contracts.length < 4) {
    const id = pick(Object.keys(ITEMS).filter(k => ITEMS[k].p <= tier && k !== 'toll_seal'));
    const n = Math.max(1, Math.round(rnd(.08, .2) * ITEMS[id].d)), v = ITEMS[id].p * n, cash = Math.random() < .45;
    G.contracts.push({ id: G.nextId++, who: pick(['Soup Kitchen', 'Iron Lullaby', 'The Night Bus', 'Order of Snacks', 'Wet Socks', 'Lowmere Rotary']), item: id, n, gold: cash ? 0 : Math.round(v * 1.7), usd: cash ? Math.max(3, Math.round(v * .075)) : 0, due: G.t + ri(2, 4) * DAY });
  }
}
function fillContract(id) {
  const c = G.contracts.find(x => x.id === id); if (!c || onHand(c.item) < c.n) return false;
  fromBags(c.item, c.n); addVault(c.item, -c.n); if (c.gold) { getGold(hand(), c.gold); G.stats.gold += c.gold; } if (c.usd) payIn(c.usd, `Order for ${c.who}`);
  if (c.who === 'Soup Kitchen') G.flags.soup = (G.flags.soup || 0) + 1;
  G.flags.orders = (G.flags.orders || 0) + 1; G.econ = Math.min(100, G.econ + .5); (GUILD_OF[c.who] || []).forEach(n => addRel(n, 8));
  G.contracts = G.contracts.filter(x => x !== c); emit('contract', { c }); return true;
}

// ---------- crafting ----------
function canCraft(a, id) { const r = RECIPES[id]; if (a.sk[r.pr] < r.sk) return 0; let n = 1e9; for (const k in r.in) n = Math.min(n, Math.floor(((a.bag || {})[k] || 0) / r.in[k])); return n; }
// How many more could be made from what lies in the Bank. Only bots ask, because they fetch it themselves.
const bankMake = (a, id) => Math.min(...Object.entries(RECIPES[id].in).map(([k, q]) => Math.floor((vault(k) + (a.bag[k] || 0)) / q)));
function craftOne(a, id) {
  if (canCraft(a, id) < 1) return false; const r = RECIPES[id];
  if (Math.random() >= bon(a, 'thrift')) for (const k in r.in) { a.bag[k] -= r.in[k]; if (a.bag[k] <= 0) delete a.bag[k]; } if (!masterwork(a, id) && !getItem(a, id, 1)) emit('tobank', { a, id }); skillUp(a, r.pr, r.sk); gainXp(a, Math.ceil(ITEMS[id].p / 9) + 1);
  a.earn += Math.max(0, ITEMS[id].p - Object.keys(r.in).reduce((s, k) => s + ITEMS[k].p * r.in[k], 0)); if (ITEMS[id].slot && TOOL_SKILL[ITEMS[id].slot]) wearTool(a, id); emit('crafted', { a, id }); return true;
}

// A new tool that beats the one in hand goes straight to work.
function wearTool(a, id) { const t = ITEMS[id].slot, cur = a.gear[t], g = (a.pack || []).filter(g => g.slot === t && g.made === id && canWear(a, g)).sort((p, q) => worth(q) - worth(p))[0]; if (!g || (cur && worth(cur) >= worth(g))) return; a.pack.splice(a.pack.indexOf(g), 1); uid(g); equip(a, g); emit('newtool', { a, g }); }

// ---------- logging in (the PCs live in rig.js) ----------
const onlineCount = () => G.accs.filter(a => a.online).length;
function login(a) { if (G.down) return 'The servers are down for maintenance.'; if (needPatch()) return 'Your copy of Everdusk is out of date. Install the new version first.'; if (a.banned) return 'This account has been closed.'; if (a.susp > G.t) return 'This account is suspended.'; if (a.hacked) return 'Wrong password. Somebody has changed it.'; if (a.sub <= G.t) return 'The subscription has run out. Renew it on the Everdusk site.'; if (onlineCount() >= rigStats().clients) return 'Your computer can\'t run another game window. Open My Computer to see why.'; giveTools(a); a.online = true; a.sess = 0; a.wait = .5; emit('login', { a }); return null; }
function logout(a) { a.online = false; a.bot.on = false; a.order = null; }

// ---------- movement and orders ----------
function route(from, to) {
  const q = [[from]], seen = new Set([from]);
  while (q.length) { const p = q.shift(), z = p[p.length - 1]; if (z === to) return p; for (const { to: n } of GATES[z]) if ((zoneOpen(n) || n === to) && !seen.has(n)) { seen.add(n); q.push([...p, n]); } }
  return null;
}
// A place opens with its update, or a bit sooner once somebody of yours is strong enough for it, so nobody runs out of world.
let zoneOpen = z => { const o = ZONES[z].opens || 0; return o <= G.patch || (Math.ceil(o / 2) <= G.patch && G.accs.some(a => a.lvl >= ZONES[z].lv)); };
let exitPos = (z, to) => GATES[z].find(e => e.to === to) || { x: 14, y: RY, s: 'w' }; const INSET = { e: [-22, 0], w: [22, 0], n: [0, 30], s: [0, -30], d: [0, 24] };
function enterZone(a, to) { const from = a.zone; a.zone = to; const e = exitPos(to, from); a.x = e.x + INSET[e.s][0]; a.y = e.y + INSET[e.s][1]; a.order = null; moveGroup(a, from); qCount(a, 'go', to, 1); emit('zone', { a }); }
function moveTo(a, x, y, dt, stop) {
  const pk = pockId(a.zone, a.x, a.y); if (pk || y > ZH + 40) { const o = a.order && a.order.key, s = speedOf(a) * dt; if (!o && dist(a, { x, y }) <= stop) { a.moving = false; return true; } a.moving = true; if (o) { const q = Math.atan2(y - a.y, x - a.x); if (Math.abs(x - a.x) > 1) a.face = x > a.x ? 1 : -1; nudge(a, a.zone, Math.cos(q) * s, Math.sin(q) * s); return false; } if (walk(a, a.zone, x, y, s)) { a.moving = false; return true; } return false; }
  const dx = x - a.x, dy = y - a.y, d = Math.hypot(dx, dy); if (d <= stop) { a.moving = false; return true; }
  const s = Math.min(d, speedOf(a) * (onRoad(a.zone, a.x, a.y, 24) && !ZONES[a.zone].inst ? 1.35 : 1) * dt), B = bnd(a.zone); let ang = Math.atan2(dy, dx);
  if (a.bot.on && d > 30) { const m = humanMod(a, 'path'); if (m) ang += Math.sin(G.t * .5 + a.id * 9) * m.m * .7; }
  if (Math.abs(dx) > 1) a.face = dx > 0 ? 1 : -1; a.moving = true; let end = false;
  if (!walled(a.zone)) { a.x += Math.cos(ang) * s; a.y += Math.sin(ang) * s; } else if (a.order && a.order.key) nudge(a, a.zone, Math.cos(ang) * s, Math.sin(ang) * s); else { const X = a.x + Math.cos(ang) * 14, Y = a.y + Math.sin(ang) * 14; if (d > 30 && clearLine(a.zone, a.x, a.y, x, y) && clearLine(a.zone, a.x, a.y, X, Y)) { a.x += Math.cos(ang) * s; a.y += Math.sin(ang) * s; } else end = walk(a, a.zone, x, y, s); }
  if (below(a)) return false; a.x = clamp(a.x, B[0], B[1]); a.y = clamp(a.y, B[2], B[3]); if (end) { a.moving = false; return true; } return false;
}
// A trip is a walk picked on a map. It may cross several zones.
function nextLeg(a) {
  const t = a.trip; if (a.zone !== t.z) { const r = route(a.zone, t.z); if (!r || !zoneOpen(t.z)) { a.trip = null; return; } a.order = { k: 'exit', to: r[1] }; return; }
  a.trip = null; a.order = t.spot ? { k: 'spot', id: t.spot } : t.who ? { k: 'giver', id: t.who } : { k: 'point', x: clamp(t.x, 12, ZW - 12), y: clamp(t.y, 64, ZH - 20) };
}
// Long walks cut across to the road and then follow it round its bends. The road is quicker.
function byRoad(a, e) {
  const z = a.zone; if (ZONES[z].inst || below(a) || e.y > ZH) return null; const dx = e.x - a.x, dy = e.y - a.y, h = Math.abs(a.y - roadY(z, a.x)), hop = (d, off) => Math.sign(d) * Math.min(Math.abs(d), 46 + off * .8), ahead = d => { const x = a.x + hop(d, h); return { x, y: roadY(z, x) }; };
  if (e.s === 'e' || e.s === 'w') return Math.abs(dx) > 80 ? ahead(dx) : null;
  const w = Math.abs(a.x - roadX(z, e.x, a.y)), same = (a.y - RY) * (e.y - RY) > 0; if (Math.abs(dy) < 80) return null;
  if (h < 30 && Math.abs(dx) > 60) return ahead(dx); if (!same && h >= 30) return Math.abs(a.y - RY) > 40 && w < 40 ? { x: roadX(z, e.x, a.y + hop(dy, 0)), y: a.y + hop(dy, 0) } : { x: a.x + dx * .5, y: roadY(z, a.x + dx * .5) };
  const y = a.y + hop(dy, w); return { x: roadX(z, e.x, y), y };
}
function stepOrder(a, dt) {
  if (a.trip) { if (a.bot.on) a.trip = null; else if (!a.order) nextLeg(a); }
  const o = a.order; if (!o) { a.moving = false; return; } const z = Z[a.zone];
  if (o.k === 'point') { if (moveTo(a, o.x, o.y, dt, 3)) a.order = null; }
  else if (o.k === 'exit') { const e = exitPos(a.zone, o.to), w = byRoad(a, e); if (w) moveTo(a, w.x, w.y, dt, 1); else if (moveTo(a, e.x, e.y, dt, 8)) { if (!zoneOpen(o.to)) { a.order = null; const E = ZONES[o.to].exp; alog(a, E ? 'You need The Far Lamp to board.' : `${ZONES[o.to].n} isn't open yet.`); if (E) emit('noship', { a }); } else if (ZONES[o.to].raid && !a.bot.on) { a.order = null; emit('raiddoor', { a, id: o.to }); } else enterZone(a, o.to); } }
  else if (o.k === 'spot') { const s = standAt(o.id); if (moveTo(a, s.x, s.y, dt, 6)) { a.order = null; arriveSpot(a, o.id); } }
  else if (o.k === 'giver') { const p = giverPos(o.id); if (moveTo(a, p.x + 14, p.y + 6, dt, 8)) { a.order = null; emit('giver', { a, who: o.id }); } }
  else if (o.k === 'look') { const p = lookAt(o.id)[o.i]; if (!p) a.order = null; else if (moveTo(a, p.x, p.y + 12, dt, 6)) { a.peer = (a.peer || 0) + dt / 1.6; if (a.peer >= 1) { a.peer = 0; a.order = null; lookOver(a, o.id, o.i); } } else a.peer = 0; }
  else if (o.k === 'talk') { const p = z.npcs.find(p => p.name === o.id); if (!p) a.order = null; else if (moveTo(a, p.x, p.y, dt, 24)) { a.order = null; p.wait = 6; emit('talk', { a, who: o.id }); } }
  else if (o.k === 'node') {
    const n = z.nodes.find(n => n.id === o.id); if (!n || n.left <= 0) { a.order = null; return; }
    const d = NODES[n.type]; if (!(n.b ? moveTo(a, n.b[0], n.b[1], dt, 5) : moveTo(a, n.x, n.y + 6, dt, 15))) return;
    if (a.sk[d.skill] < d.sk) { alog(a, `Needs ${SKILLS[d.skill]} ${d.sk}.`); a.order = null; return; }
    giveTools(a); const lack = toolLack(a, n.type); if (lack) { alog(a, `${d.n}: ${lack}`); a.order = null; emit('notool', { a, n: d.n, lack }); return; }
    if (!roomFor(a, d.item)) { alog(a, 'Your bag is full.'); a.order = null; return; }
    a.face = n.x > a.x ? 1 : -1;
    const spd = (a.bot.on ? 1 / BOTPACE * (a.bot.opt.sight && has('sight') ? 1.25 : 1) / slowdown(a) : 1) * (1 + (a.sk[d.skill] - d.sk) * .004) * (1 + bon(a, 'gather') + toolSpeed(a, d.skill)) * relSpeed(a, d.skill);
    a.work = (a.work || 0) + dt * spd / 2.6;
    if (a.work >= 1) {
      a.work = 0; a.struck = false; n.left--; const q = (Math.random() < .22 + bon(a, 'yield') + toolYield(a, d.skill) ? 2 : 1) * (n.rich ? 2 : 1); give(a, d.item, q);
      skillUp(a, d.skill, d.sk); gainXp(a, d.xp); emit('gathered', { a, item: d.item, q });
      if (n.left <= 0) { n.resp = rnd(22, 38); n.rich = 0; a.order = null; }
    }
  }
  else if (o.k === 'mob') {
    const m = z.mobs.find(m => m.id === o.id); if (!m || m.dead > 0) { a.order = null; return; }
    if (!moveTo(a, m.x, m.y, dt, CLASSES[a.cls].range + bon(a, 'range'))) return; a.face = m.x > a.x ? 1 : -1; m.tgt = m.tgt || a.id;
    a.atkT -= dt / (a.bot.on ? slowdown(a) * BOTPACE : 1);
    if (a.atkT <= 0) { a.atkT = paceOf(a); a.swing = .25; landed(a); a.hits = (a.hits || 0) + 1; const big = (bon(a, 'cap_through') && a.hits % 4 === 0) || Math.random() < bon(a, 'crit'); hitMob(a, m, attack(a) * heft(a) * rnd(.85, 1.15) * (big ? 2 : 1)); }
    if (a.bot.on && has('ability')) autoCast(a);
  }
}
const mates = a => G.accs.filter(b => b !== a && b.online && b.zone === a.zone && !(b.dead > 0) && dist(a, b) < 130);
const partyHurt = a => mates(a).some(b => b.hp < maxHp(b) * .65);
// The abilities themselves are in classes.js.
function useAbility(a) { return false; }
function cast(a, n) { return false; }
function hitMob(a, m, dmg) {
  if (m.stun > 0) dmg *= 1.35; m.hp -= byHand(a) ? dmg : dmg * (1 + .6 * toughOf(m.type)); m.hit = .15; a.combat = 4; if (bon(a, 'leech')) a.hp = Math.min(maxHp(a), a.hp + dmg * bon(a, 'leech')); const z = Z[a.zone]; if (z.fx.length < 40) z.fx.push({ x: m.x + rnd(-5, 5), y: m.y - 20, t: .9, txt: '' + Math.round(dmg), c: '#ffe9a8' });
  m.tgt = m.tgt || a.id;
  if (m.hp <= 0 && !(m.dead > 0)) killMob(a, m);
}
function killMob(a, m) {
  const d = MOBS[m.type], inst = ZONES[a.zone].inst, raid = ZONES[a.zone].raid; if (d.pvp) return boutEnd(a, m, true); if (d.wb) return wbDown(m); m.cast = null; m.dead = raid ? 1e12 : inst ? (d.boss ? 70 : 60) : rnd(12, 22); m.tgt = null;
  const pays = byHand(a) ? 1 + .3 * toughOf(m.type) : 1, xp = pays * (m.rare ? 5 : 1) * 8 * d.lv * (d.boss ? 10 : d.elite ? 3 : 1), sharers = inst ? [a, ...G.accs.filter(b => b !== a && b.online && b.zone === a.zone)] : [a];
  sharers.forEach(b => { const diff = b.lvl - d.lv; gainXp(b, restXp(b, Math.round(xp * (diff > 5 ? Math.max(.1, 1 - (diff - 5) * .14) : 1) / (inst ? 1 + (sharers.length - 1) * .35 : 1)))); });
  if (m.rare) emit('rarekill', { a, n: RARES[m.type] }); const g = cent(pays * rnd(.7, 1.4) * (.12 + d.lv * .1 + d.lv * d.lv * .012) * (d.gold || 1) * (m.rare ? 9 : 1) * (d.boss ? 22 : d.elite ? 4 : 1) * (1 + bon(a, 'gold'))); a.gold += g; sharers.forEach(b => qCount(b, 'kill', m.type, 1)); a.earn += g;
  if (Math.random() < d.dc) give(a, d.drop, d.boss ? ri(1, 2) : 1);
  if (Math.random() < (d.boss ? 1 : d.elite ? .16 : m.rare ? 1 : .045) * (1 + bon(a, 'luck'))) loot(a, makeGear(d.lv + (d.boss || m.rare ? 2 : 0), d.boss || m.rare ? 3.2 : d.elite ? 1.6 : 1));
  sharers.forEach(b => wearDown(b, 'w', d.boss ? 3 : .3));
  if (d.boss) { if (raid) raidLoot(m); else loot(a, makeGear(d.lv + 1, 1.8)); G.stats.boss++; if (inst && !raid) Z[a.zone].mobs.forEach(o => { if (o !== m && !(o.dead > 0)) o.dead = .1; }); }
  G.stats.kills++; emit('kill', { a, type: m.type, boss: d.boss });
  G.accs.forEach(b => { if (b.zone === a.zone && b.order && b.order.id === m.id) b.order = null; });
}
function give(a, id, n) { if (!roomFor(a, id)) { emit('nofit', { a, id }); return; } a.bag[id] = (a.bag[id] || 0) + n; a.earn += ITEMS[id].p * n; qCount(a, 'get', id, n); if (a.bot.steps[a.bot.i]) count(a, id, n); fx(a, '+' + n + ' ' + ITEMS[id].n, ITEMS[id].c); const F = Z[a.zone] && Z[a.zone].fx, f = F && F[F.length - 1]; if (f) f.it = id; }
function count(a, id, n) { const s = a.bot.steps[a.bot.i]; if (a.bot.on && s && ((s.job === 'gather' && NODES[s.what].item === id) || (s.job === 'craft' && s.what === id))) s.made = (s.made || 0) + n; }
function loot(a, g) {
  a.earn += gearValue(g); alog(a, `Looted ${g.n} (${RAR[g.r].n}).`); emit('loot', { a, g });
  const cur = a.gear[slotFor(a, g)]; if (a.bot.on && has('equip') && (!cur || worth(cur) < worth(g)) && canWear(a, g)) equip(a, g); else if (bagCount(a) < bagCap(a)) (a.pack || (a.pack = [])).push(g); else stash(g);
}
function deposit(a) {
  if (a.pack) a.pack.splice(0).forEach(stash);
  let v = a.gold; for (const k in a.bag) { v += ITEMS[k].p * a.bag[k]; addVault(k, a.bag[k]); } a.bag = {};
  G.gold += a.gold; G.stats.gold += a.gold; a.gold = 0; if (a.bot.on && WEARS.some(k => a.gear[k] && a.gear[k].wd > 50)) { const n = fixAll(a); if (n && G.gold >= n) { G.gold -= n; a.gold += n; repair(a); alog(a, `Had everything repaired, ${cash(n)}.`); } } if (a.bot.on && has('food') && a.bot.steps.some(s => /hunt|quest|dungeon/.test(s.job))) { let f = 8; for (const k of Object.keys(ITEMS).filter(k => ITEMS[k].t === 'food' && vault(k)).sort((p, q) => ITEMS[q].heal - ITEMS[p].heal)) f -= bankOut(a, k, f); } a.flow += v; if (v) emit('deposit', { a, v });
}
function arriveSpot(a, id) { if (id === 'bank' && a.bot.on) { deposit(a); a.bot.ret = false; } emit('spot', { a, id }); if (a.bot.on) a.wait = rnd(.4, 1) * slowdown(a); }

// ---------- bot brain ----------
const planSlots = () => has('chain8') ? 8 : has('chain4') ? 4 : has('chain2') ? 2 : has('gather') || G.dw === 1 ? 1 : 0;
const JOB_MOD = { gather: 'gather', hunt: 'combat', craft: 'refine', sell: 'sell', dungeon: 'party', quest: 'quest', supply: 'supply' };
function jobReady(s) { if (s.job === 'craft') return RECIPES[s.what].m === 'smith' ? has('smith') : has('refine'); if (s.job === 'gather' && has('gather') && NODES[s.what].look !== 'rock' && !has('herbs')) return false; return has(JOB_MOD[s.job]) || (G.dw === 1 && s.job === 'gather' && s.what === 'tin'); }
// Every open zone with this in it, and the one a bot should use for a step.
const groundsOf = s => { const k = s.job === 'hunt' ? 'mobs' : 'nodes'; return Object.keys(ZONES).filter(z => ZONES[z][k][s.what] && zoneOpen(z)); };
function groundFor(a, s) {
  const L = groundsOf(s), first = zoneWith(s.job === 'hunt' ? 'mobs' : 'nodes', s.what); if (L.length < 2) return first; if (s.where === 'rot' && has('rounds')) { const g = a.bot.ground; if (g && g.w === s.what && L.includes(g.z) && (G.t < g.till || a.zone === g.z && bagCount(a))) return g.z; const z = L.slice().sort((p, q) => watchOf(p) - watchOf(q))[0]; a.bot.ground = { w: s.what, z, till: G.t + 180 }; return z; }
  return L.includes(s.where) ? s.where : first;
}
const zoneWith = (kind, what) => Object.keys(ZONES).find(z => ZONES[z][kind][what]);
function stepTarget(s) { return s.job === 'gather' ? NODES[s.what].item : s.job === 'hunt' ? MOBS[s.what].drop : s.job === 'craft' ? s.what : null; }
function stepDone(a, s) {
  if (s.job === 'sell' || s.job === 'supply') return !!s.fin;
  if (s.until === 'stock') { const id = stepTarget(s); return id ? vault(id) + (a.bag[id] || 0) >= s.n : false; }
  if (s.until === 'count') return (s.made || 0) >= s.n;
  return !!s.fin;
}
function startBot(a) { if (G.hotfix > 0) return 'The last patch broke your bot. Apply a hotfix in Tinkerbox first.'; if (!a.bot.steps.length) return 'Add at least one step to the plan.'; if (!a.online) { const e = login(a); if (e) return e; } a.bot.on = true; a.bot.i = 0; a.bot.steps.forEach(s => { s.made = 0; s.fin = false; }); a.order = null; a.bot.idle = ''; emit('botstart', { a }); return null; }
function stopBot(a) { a.bot.on = false; a.order = null; a.asleep = false; }
function goZone(a, z) {
  if (a.zone === z) return true;
  if (!zoneOpen(z)) { a.bot.idle = `${ZONES[z].n} isn't open yet`; a.wait = 5; return false; }
  if (a.bot.opt.blink && has('blink')) { a.zone = z; a.x = rnd(700, 1200); a.y = rnd(440, 760); a.wait = 1; fx(a, '...', '#fff'); return false; }
  a.order = { k: 'exit', to: route(a.zone, z)[1] }; return false;
}
function goSpot(a, id) { if (!goZone(a, 'town')) return false; if (dist(a, standAt(id)) < 9) return true; a.order = { k: 'spot', id }; return false; }
// What a bot is hauling, not counting its lunch.
const haul = a => bagItems(a) - foodOf(a).reduce((s, k) => s + a.bag[k], 0);
const foodOf = a => Object.keys(a.bag || {}).filter(k => a.bag[k] > 0 && ITEMS[k].t === 'food').sort((p, q) => ITEMS[p].heal - ITEMS[q].heal);
// Every dish does something of its own for a while. One at a time: the next meal takes the place of the last.
const MEALS = { fried_fin: ['gather', .06], farm_loaf: ['regen', .5], steak_dinner: ['atk', .05], eel_pie: ['haste', .06], perch_dinner: ['xp', .05], farm_stew: ['hp', .08], crab_supper: ['crit', .05], pump_pie: ['gather', .12], lamp_stew: ['atk', .08] }, MEALT = 600;
{ const b0 = bon; bon = (a, k) => { const v = b0(a, k), m = a.fed && MEALS[a.fed]; return m && m[0] === k && a.bf && a.bf.fed > 0 ? v + m[1] : v; }; }
function eatOne(a, id) { if (!(a.bag[id] > 0) || !ITEMS[id] || ITEMS[id].t !== 'food') return false; if (--a.bag[id] <= 0) delete a.bag[id]; a.fed = id; (a.bf = a.bf || {}).fed = MEALT; a.hp = Math.min(maxHp(a), a.hp + ITEMS[id].heal); fx(a, 'Munch', '#ffc98a'); return true; }
function eatFood(a) { const L = foodOf(a), hurt = maxHp(a) - a.hp; return eatOne(a, L.find(k => ITEMS[k].heal >= hurt * .7) || L[L.length - 1]); }
function sleeping(a) {
  if (!a.bot.on || !a.bot.opt.sched) return false; const h = hourOf();
  if (has('sched2')) return ((G.t + a.id * 47) % 300) < 30;
  return has('sched1') && h >= 2 && h < 7;
}
function think(a) {
  const b = a.bot; b.idle = ''; if (has('spec') && ptsLeft(a) > 0) autoLearn(a);
  const s0 = b.steps[b.i] || {}; if (b.ret || (!s0.load && (bagCount(a) >= bagCap(a) || (!/craft|sell|supply/.test(s0.job) && haul(a) >= (b.load || 40))))) { b.ret = true; if (a.zone !== 'town' && !ZONES[a.zone].exp && recall(a)) return; goSpot(a, 'bank') && arriveSpot(a, 'bank'); return; }
  let s = b.steps[b.i]; if (!s) { b.i = 0; a.wait = 3; return; }
  if (!jobReady(s)) { b.idle = 'Missing module for this step'; a.wait = 5; return; }
  if (stepDone(a, s)) {
    b.hops = (b.hops || 0) + 1; s.fin = false; s.made = 0;
    if (b.i + 1 >= b.steps.length && !b.loop) { if (haul(a) || a.gold >= 1) { b.ret = true; return; } stopBot(a); alog(a, 'Plan finished.'); return; }
    b.i = (b.i + 1) % b.steps.length; if (haul(a)) b.ret = true; if (b.hops > b.steps.length) { b.hops = 0; a.wait = 6; b.idle = 'Every step is already done'; } return;
  }
  if (s.job === 'quest') { if (!questThink(a)) { s.fin = true; if (b.steps.length < 2) { s.fin = false; b.idle = 'No quests at this level, so it\'s hunting for experience'; const m = Object.keys(MOBS).filter(k => !MOBS[k].elite && MOBS[k].lv <= a.lvl + 1 && zoneOpen(zoneWith('mobs', k))).pop(); return doJob(a, { job: 'hunt', what: m }); } } return; }
  return doJob(a, s);
}
function recall(a) { if (!bon(a, 'cap_home') || (a.home || 0) > G.t || a.dead > 0) return false; a.home = G.t + secs(300); const f = a.zone; a.zone = 'town'; a.x = TX + 480; a.y = TY + 330; a.order = null; moveGroup(a, f); return true; }
// Carries out one gather, hunt, craft, sell or dungeon step. Returns true so callers can chain it.
function doJob(a, s) { runJob(a, s); return true; }
function runJob(a, s) {
  const b = a.bot, z = Z[a.zone], pathM = humanMod(a, 'path');
  if (s.job === 'gather') {
    const zone = groundFor(a, s), d = NODES[s.what]; if (a.sk[d.skill] < d.sk) { b.idle = `Needs ${SKILLS[d.skill]} ${d.sk}`; a.wait = 5; return; } giveTools(a); const lack = toolLack(a, s.what); if (lack) { b.idle = lack; a.wait = 5; if (b.steps.length > 1) { s.fin = true; return stepSkip(a, s); } return; }
    if (!goZone(a, zone)) return; b.hops = 0;
    const free = z.nodes.filter(n => n.type === s.what && n.left > 0 && !G.accs.some(o => o !== a && o.online && o.order && o.order.id === n.id)).sort((p, q) => reachDist(a.zone, a, p) - reachDist(a.zone, a, q));
    if (!free.length) { b.idle = 'Waiting for nodes to respawn'; a.wait = 1.5; return; }
    a.order = { k: 'node', id: (pathM && free[1] && Math.random() < pathM.m * .3 ? free[1] : free[0]).id };
  } else if (s.job === 'hunt') {
    if (a.hp < maxHp(a) * .55 && !(has('food') && eatFood(a))) { b.idle = 'Resting'; a.wait = 1; return; }
    if (!goZone(a, groundFor(a, s))) return; b.hops = 0;
    const free = z.mobs.filter(m => m.type === s.what && !(m.dead > 0) && !(m.rare && a.lvl < MOBS[m.type].lv + 4) && !G.accs.some(o => o !== a && o.online && o.order && o.order.id === m.id)).sort((p, q) => reachDist(a.zone, a, p) - reachDist(a.zone, a, q));
    if (!free.length) { b.idle = 'Waiting for monsters to respawn'; a.wait = 1.5; return; } a.order = { k: 'mob', id: free[0].id };
  } else if (s.job === 'craft') {
    const n = canCraft(a, s.what); if (a.sk[RECIPES[s.what].pr] < RECIPES[s.what].sk) { b.idle = `Needs ${SKILLS[RECIPES[s.what].pr]} ${RECIPES[s.what].sk}`; a.wait = 5; if (b.steps.length > 1) s.fin = true; return stepSkip(a, s); }
    if (n < 1 && bankMake(a, s.what) > 0) { if (!goSpot(a, 'bank')) return; b.hops = 0; deposit(a); let m = Math.min(30, bankMake(a, s.what)); const R = RECIPES[s.what].in, boxes = q => Object.keys(R).reduce((t, k) => t + Math.ceil(R[k] * q / stackOf(k)), 0); while (m > 1 && boxes(m) > bagCap(a) - bagCount(a) - 4) m--; for (const k in R) bankOut(a, k, R[k] * m); a.wait = 1.2 * slowdown(a); if (canCraft(a, s.what) < 1) b.idle = 'No room in the bag'; return; }
    if (n < 1) { if (haul(a)) { if (!goSpot(a, 'bank')) return; deposit(a); } b.idle = 'Out of materials'; if (b.steps.length > 1) return stepSkip(a, s); a.wait = 5; return; }
    if (!goSpot(a, STATION[RECIPES[s.what].pr])) return; b.hops = 0; a.crafting = { id: s.what, t: RECIPES[s.what].t * slowdown(a), max: RECIPES[s.what].t * slowdown(a) };
  } else if (s.job === 'sell') {
    // Out of the Bank, over to the Auction Hall, sold from the bag. As many trips as it takes.
    const wants = k => ITEMS[k] && !ITEMS[k].slot && (s.what === 'all_raw' ? ITEMS[k].t === 'raw' : s.what === 'all_goods' ? ITEMS[k].t !== 'raw' && ITEMS[k].t !== 'food' : s.what === 'all' ? true : s.what === k) && priceOf(k) >= ITEMS[k].p * (s.floor || 0) / 100, over = k => vault(k) - (s.keep || 0);
    if (!s.load) { if (!goSpot(a, 'bank')) return; b.hops = 0; deposit(a); let got = 0; for (const k of Object.keys(G.vault).filter(wants)) if (over(k) > 0) got += bankOut(a, k, over(k)); if (s.what === 'all' || s.what === 'all_goods') Object.keys(G.vault).filter(k => ITEMS[k].slot && over(k) > 0).forEach(k => { while (over(k) > 0 && bagCount(a) < bagCap(a)) { addVault(k, -1); (a.pack || (a.pack = [])).push(craftedGear(k)); got++; } }); s.load = 1; s.trip = got; a.wait = 1.2 * slowdown(a); if (!got && s.what !== 'all' && s.what !== 'all_goods') { s.load = 0; s.fin = true; } return; }
    if (!goSpot(a, 'ah')) return; b.hops = 0;
    const sell1 = (id, q) => { while (q > 0 && priceOf(id) >= ITEMS[id].p * (s.floor || 0) / 100) { const k = Math.min(q, 5); addVault(id, k); const g = sellItem(id, k); G.gold -= g; a.gold += g; G.stats.gold -= g; a.flow += g * .3; q -= k; if (ITEMS[id].slot) for (let j = 0; j < k; j++) a.pack.splice(a.pack.findIndex(g => g.made === id && !g.r), 1); else if ((a.bag[id] -= k) <= 0) delete a.bag[id]; } };
    for (const id of Object.keys(a.bag)) if (wants(id)) sell1(id, a.bag[id]); if (s.what === 'all' || s.what === 'all_goods') { for (const id of [...new Set((a.pack || []).filter(g => g.made && !g.r).map(g => g.made))]) sell1(id, a.pack.filter(g => g.made === id && !g.r).length); botAuction(a); }
    s.load = 0; a.wait = 1.2 * slowdown(a); if (s.trip && Object.keys(G.vault).some(k => wants(k) && over(k) > 0)) return; s.trip = 0; s.fin = true; a.bot.ret = a.gold > 0;
  } else if (s.job === 'supply') {
    // The same with a guild's order: fetch what they still need, then hand it over.
    const K = s.what === 'any' ? Object.keys(G.sup) : [s.what], left = k => { const d = G.sup[k] && G.sup[k].d; return d ? Object.keys(d.need).filter(i => driveLeft(d, i) > 0).map(i => [i, driveLeft(d, i)]) : []; };
    if (!s.load) { if (!goSpot(a, 'bank')) return; b.hops = 0; deposit(a); let got = 0; K.forEach(k => left(k).forEach(([i, n]) => { got += bankOut(a, i, n); })); a.wait = 1.2 * slowdown(a); if (got) s.load = 1; else s.fin = true; return; }
    if (!goSpot(a, 'ah')) return; b.hops = 0; K.forEach(k => deliver(k, a)); s.load = 0; s.fin = true; a.bot.ret = true; a.wait = 1.5 * slowdown(a);
  } else if (s.job === 'dungeon') {
    if (a.lvl < ZONES[s.what].lv - 2) { b.idle = `Too low level for ${ZONES[s.what].n}`; a.wait = 5; return; }
    if (a.zone !== s.what && a.hp < maxHp(a) * .8) { b.idle = 'Resting'; a.wait = 1; return; }
    if (!goZone(a, s.what)) return; b.hops = 0;
    const team = G.accs.filter(o => o.online && o.zone === a.zone && !(o.dead > 0)); if (team.length < (s.size || 3)) { b.idle = `Waiting for party (${team.length}/${s.size || 3})`; a.wait = 1; if (a.hp < maxHp(a)) a.hp += 2; return; }
    if (a.hp < maxHp(a) * .5 && has('food')) eatFood(a);
    const live = z.mobs.filter(m => !(m.dead > 0)); if (!live.length) { b.idle = 'Waiting for the dungeon to reset'; a.wait = 1.5; return; }
    if (!live.some(m => m.tgt) && team.some(o => o.hp < maxHp(o) * .7)) { b.idle = 'Resting'; a.wait = 1; return; }
    const m = live.find(m => m.tgt) || live.sort((p, q) => (MOBS[p.type].boss ? 1 : 0) - (MOBS[q.type].boss ? 1 : 0) || p.x - q.x)[0]; a.order = { k: 'mob', id: m.id };
  }
}
function stepSkip(a, s) { s.fin = false; s.made = 0; const b = a.bot; b.hops = (b.hops || 0) + 1; b.i = (b.i + 1) % b.steps.length; a.wait = b.hops > b.steps.length ? 5 : .3; if (b.hops > b.steps.length) b.hops = 0; }

// ---------- detection ----------
// Game Masters notice where bots work. A zone gets watched while yours farm it, and forgotten when they leave.
const watchOf = z => (G.watch || {})[z] || 0;
function watchHour() { const W = G.watch = G.watch || {}; for (const z in ZONES) { const n = z === 'town' ? 0 : G.accs.filter(a => a.online && a.bot.on && !a.asleep && a.zone === z).reduce((s, a) => s + botRisk(a), 0); W[z] = clamp((W[z] || 0) + n * 6 - 3, 0, 100); } }
const watchWord = z => { const w = watchOf(z); return w >= 60 ? 'Game Masters everywhere' : w >= 25 ? 'Game Masters seen' : 'Quiet'; };
// Nobody watches a rock. The more a job looks like playing the game, and the more characters you run at once, the more people look.
const stepRisk = s => s.job === 'gather' ? (NODES[s.what] && NODES[s.what].look === 'rock' ? .32 : .45) : ({ craft: .35, sell: .45, supply: .6, quest: .95, hunt: 1, dungeon: 1.6 })[s.job] || 1;
const botRisk = a => { const R = a.bot.steps.map(stepRisk); if (!R.length) return .35; return Math.min(2, (Math.max(...R) * .7 + R.reduce((s, x) => s + x, 0) / R.length * .3) * (1 + .07 * Math.max(0, G.accs.filter(b => b !== a && b.online && b.bot.on).length))); };
function signals(a) {
  const b = a.bot.on && !a.asleep, o = a.bot.opt, m = f => { const h = humanMod(a, f); return h ? 1 - h.m : 1; }, r = b ? botRisk(a) : 1;
  if (!b) return { timing: 0, path: 0, chat: 0, session: Math.min(6, a.sess * .3), trade: Math.min(34, a.flow / 130) * m('mule') * .5, exploit: 0 };
  return {
    timing: 30 * r * m('rhythm'), path: 26 * r * m('path') * (.75 + .6 * watchOf(a.zone) / 100), chat: (6 + 9 * a.seen) * r * m('chat') * (.75 + .6 * watchOf(a.zone) / 100), session: Math.min(34, a.sess * 1.7) * r * m('sched'),
    trade: Math.min(34, a.flow / 130) * m('mule'), exploit: (o.sight && has('sight') ? 8 : 0) + (o.speed && has('speed') ? 32 : 0) + (o.blink && has('blink') ? 42 : 0),
  };
}
const heatEq = a => { let h = 0; a.sig = signals(a); for (const k in a.sig) h += (a.sig[k] *= G.w[k]); return clamp(h, 0, 100); };
const heatWord = h => h >= 70 ? 'Danger' : h >= 45 ? 'Elevated' : 'Low';
function penalize(a, wave) {
  if (a.warn === 0 && wave) { a.warn = 1; a.susp = G.t + DAY; a.heat *= .5; logout(a); emit('suspended', { a }); }
  else if (a.warn === 0) { a.warn = 1; a.heat *= .75; alog(a, 'Game Master warning received.'); emit('warned', { a }); }
  else if (a.warn <= 1 && Math.random() < .75) { a.warn = 2; a.susp = G.t + 2 * DAY; a.heat *= .5; logout(a); emit('suspended', { a }); }
  else { a.banned = true; logout(a); G.stats.bans++; WEARS.forEach(k => a.gear[k] = null); emit('banned', { a }); }
}

// ---------- clock ----------
function tick(dt) {
  const h0 = Math.floor(G.t / 60), d0 = dayNo(), t0 = G.t; G.t += dt * MIN_PER_SEC; downTick(t0);
  const dh = dt * MIN_PER_SEC / 60;
  hfTick(dh);
  if (G.dev.length && !(G.hotfix > 0 && G.hf && G.hf.st === 1)) { const d = G.dev[0]; d.left -= dh * (typeof idleBoost === 'function' ? idleBoost() : 1) * (typeof cpuBoost === 'function' ? cpuBoost() : 1) * (typeof vrBoost === 'function' ? vrBoost() : 1); if (d.left <= 0) { G.dev.shift(); if (d.re || typeof holdBuild !== 'function' || !holdBuild(d.id)) { G.mods[d.id] = 1; if (!d.re) G.know[d.id] = 1; emit('module', { id: d.id }); } } }
  for (const d of G.dl) d.left -= dt * (G.inst.dlpal ? 2 : 1); G.dl = G.dl.filter(d => { if (d.left > 0) return true; G.files[d.id] = 1; emit('downloaded', { id: d.id }); return false; });
  for (const k in Z) tickZone(k, dt);
  for (const a of G.accs) tickAcc(a, dt, dh);
  G.whispers = G.whispers.filter(w => { const a = G.accs.find(x => x.id === w.acc); if (!a) return false; if (w.exp <= G.t && !w.late) { w.late = 1; emit('unanswered', { a, who: w.who }); if (w.k !== 'talk' && a.bot.on) { addRel(w.who, -9); a.heat = Math.min(100, a.heat + 6); alog(a, `${w.who} reported you.`); } } return (w.till || w.exp) > G.t; });
  const h1 = Math.floor(G.t / 60); if (h1 > h0) { hourly(h1 % 24); watchHour(); } if (dayNo() > d0) daily();
}
function tickZone(k, dt) {
  const z = Z[k], d = ZONES[k];
  for (const n of z.nodes) if (n.left <= 0 && (n.resp -= dt) <= 0) { n.rich = Math.random() < .07 ? 1 : 0; n.left = n.rich ? 6 : 3; }
  for (const m of z.mobs) {
    if (m.dead > 0) { m.dead -= dt; if (m.dead <= 0) { m.dead = 0; m.slam = null; m.rare = RARES[m.type] && Math.random() < .035 ? 1 : 0; m.hp = mobMax(m); m.x = m.hx; m.y = m.hy; m.tgt = null; } continue; }
    if (MOBS[m.type].moves || MOBS[m.type].pvp) { bossTick(k, m, dt); continue; }
    if (m.tgt) {
      let t = G.accs.find(a => a.id === m.tgt); if (!t || !t.online || t.zone !== k || t.dead > 0 || dist(m, t) > 460) { m.tgt = null; const o = d.inst && G.accs.find(a => a.online && a.zone === k && !(a.dead > 0) && a.order && a.order.id === m.id); if (o) m.tgt = o.id; else if (d.inst) m.hp = mobMax(m); continue; }
      m.hit = Math.max(0, (m.hit || 0) - dt); m.lunge = Math.max(0, (m.lunge || 0) - dt); const busy = typeof wits === 'function' && wits(m, t, k, dt); if (busy) continue; if (m.stun > 0) { m.stun -= dt; continue; } if (runScared(m, t, k, dt)) continue;
      if (m.slam) { m.slam.t -= dt; if (m.slam.t <= 0) { const s = m.slam; m.slam = null; if (dist(t, s) < (s.r || 34)) { const x = mobDmg(m.type) * gritOf(m.type, t) * (m.rare || s.r ? 2.6 : 2) * 45 / (45 + armor(t)) * (t.brace > 0 ? .4 : 1) * (t.guard > 0 ? .6 : 1); fx(t, '-' + Math.round(x) + '!', '#ff4a3a'); hurtAcc(t, x); } else { fx(t, 'Dodged', '#9fe8ff'); m.stun = 1.8; } } continue; }
      if (d.inst) { const tank = G.accs.find(a => isTank(a) && a.online && a.zone === k && !(a.dead > 0) && a.order && a.order.id === m.id); if (tank && tank !== t) { m.tgt = tank.id; t = tank; } }
      const dog = dogHolds(m, t, k), v = dog || t, dd = Math.hypot(m.x - v.x, m.y - v.y); const n = m.id * 2.4, q = dd < 120 && !d.inst, SX = v.x + (q ? Math.cos(n) * 28 : 0), SY = v.y + (q ? Math.sin(n) * 16 : 0); if (dd > 34) m.sl = 0; if (dd > (d.inst ? 18 : 34) || (q && Math.hypot(SX - m.x, SY - m.y) > 9 && (m.sl = (m.sl || 0) + dt) < 1.1)) { walk(m, k, SX, SY, (t.bot.on ? 48 : 76) * boggy(m) * dt); m.face = v.x > m.x ? 1 : -1; }
      else if (dog) { m.face = v.x > m.x ? 1 : -1; if ((m.atkT -= dt) <= 0) { m.atkT = 1.6; m.lunge = .22; t.combat = 4; bite(m, t, mobDmg(m.type) * gritOf(m.type, t) * (m.rare ? 1.4 : 1) * rnd(.8, 1.2) * weakOf(m)); } }
      else if ((m.atkT -= dt) <= 0) { m.atkT = 1.6; m.lunge = .22; t.combat = 4; const hv = typeof habitOf === 'function' && habitOf(m.type) === 'heavy'; if ((m.rare || MOBS[m.type].elite || hv) && !m.kid && !t.bot.on && (m.n = (m.n || 0) + 1) % (hv ? 3 : 4) === 0) { m.slam = { x: t.x, y: t.y, t: 1.25, ...(hv ? { r: 44 } : {}) }; continue; } const ar = armor(t); let dmg = mobDmg(m.type) * gritOf(m.type, t) * (m.rare ? 1.4 : m.kid ? .35 : 1) * rnd(.8, 1.2) * 45 / (45 + ar) * weakOf(m) * (t.brace > 0 ? .5 : 1) * (t.guard > 0 ? .5 : 1); fx(t, '-' + Math.round(dmg), '#ff7a6a'); if (!t.order && !t.bot.on && !buffOf(t, 'hide')) t.order = { k: 'mob', id: m.id }; hurtAcc(t, dmg); if (bon(t, 'thorn') && !(m.dead > 0)) hitMob(t, m, dmg * bon(t, 'thorn'), 1); }
    } else { if ((m.wt -= dt) <= 0) { m.wt = rnd(2, 6); m.tx = m.hx + rnd(-22, 22); m.ty = m.hy + rnd(-16, 16); } const dd = Math.hypot(m.tx - m.x, m.ty - m.y); if (dd > 2 && !d.inst) { if (walk(m, k, m.tx, m.ty, (dd > 90 ? 110 : 14) * dt)) { m.tx = m.x; m.ty = m.y; } m.face = m.tx > m.x ? 1 : -1; } m.hp = Math.min(mobMax(m), m.hp + mobMax(m) * .1 * dt); }
  }
  if (!G.down) for (const p of z.npcs) {
    if (tickFollower(p, k, dt)) continue;
    if (p.wait > 0) { p.wait -= dt; p.moving = false; if (p.wait <= 0 && p.node) { p.node.left = Math.max(0, p.node.left - 1); if (!p.node.left) p.node.resp = rnd(22, 38); p.node = null; } continue; }
    const dd = Math.hypot(p.tx - p.x, p.ty - p.y); if (dd < 6) { p.wait = p.rv ? .4 : rnd(2, 8); const n = p.rv ? z.nodes.filter(n => n.type === RIVALS[p.rv].node && n.left > 0).sort((a, b) => dist(a, p) - dist(b, p))[0] : z.nodes.length && Math.random() < .55 ? pick(z.nodes) : null; if (p.goal && p.goal.left > 0) { p.node = p.goal; p.goal = null; p.wait = p.rv ? 3 : 4; continue; } p.goal = null; if (n && n.left > 0) { p.tx = n.b ? n.b[0] : n.x + 12; p.ty = n.b ? n.b[1] : n.y + 5; p.goal = n; } else { const q = strollTo(k); p.tx = q.x; p.ty = q.y; } continue; }
    p.moving = true; if (walk(p, k, p.tx, p.ty, 84 * dt)) { p.tx = p.x; p.ty = p.y; }
  }
  for (const f of z.fx) { f.t -= dt; f.y -= 14 * dt; } z.fx = z.fx.filter(f => f.t > 0);
}
function die(a) { if (bon(a, 'cap_lamp') && !((a.lamp || 0) > G.t)) { a.lamp = G.t + secs(180); a.hp = maxHp(a) / 3; fx(a, a.cls === 'poacher' ? 'Gone to Ground' : 'Last Lamp', '#ffd76a'); return; } a.hp = 0; WEARS.forEach(k => wearDown(a, k, 8)); a.dead = 9; a.order = null; const l = cent(a.gold * .1); a.gold -= l; alog(a, `You died. The road back starts in ${ZONES[a.zone].exp ? 'Farlamp' : 'Lowmere'}.`); emit('died', { a }); }
function tickAcc(a, dt, dh) {
  a.flow *= Math.pow(.5, dh / 24);
  a.heat += ((a.online ? heatEq(a) : 0) - a.heat) * (1 - Math.pow(.5, dh / 7)); a.eq = a.online ? heatEq(a) : 0;
  if (!a.online) return;
  a.sess += a.asleep ? 0 : dh; a.cd = Math.max(0, a.cd - dt); for (const k in a.cds) a.cds[k] = Math.max(0, a.cds[k] - dt); a.combat = Math.max(0, (a.combat || 0) - dt); if (a.hot > 0) { a.hot -= dt; a.hp = Math.min(maxHp(a), a.hp + maxHp(a) * .05 * dt); } a.brace = Math.max(0, (a.brace || 0) - dt); a.guard = Math.max(0, (a.guard || 0) - dt); a.swing = Math.max(0, (a.swing || 0) - dt); a.hurt = Math.max(0, (a.hurt || 0) - dt);
  if (a.dead > 0) { a.dead -= dt; if (a.dead <= 0) { a.dead = 0; const f = ZONES[a.zone].exp ? 'port' : 'town'; a.zone = f; a.x = f === 'port' ? 980 : TX + 480; a.y = f === 'port' ? 640 : TY + 330; a.hp = maxHp(a) * .6; } return; }
  if (!a.hurt) a.hp = Math.min(maxHp(a), a.hp + maxHp(a) * .035 * (1 + bon(a, 'regen')) * dt);
  a.seen += (Z[a.zone].npcs.reduce((s, p) => s + (dist(p, a) < 110 && !p.follow ? wary(p.name) : 0), 0) - a.seen) * Math.min(1, dt * .02);
  const sl = sleeping(a); if (sl) { if (!a.asleep) { a.asleep = true; a.order = null; a.crafting = null; } a.sess = 0; a.moving = false; return; } a.asleep = false;
  if (a.crafting) { a.crafting.t -= dt; if (a.crafting.t <= 0) { const id = a.crafting.id; a.crafting = null; if (craftOne(a, id)) { fx(a, ITEMS[id].n, ITEMS[id].c); count(a, id, 1); if (a.craftQ > 1) { a.craftQ--; if (canCraft(a, id)) a.crafting = { id, t: RECIPES[id].t, max: RECIPES[id].t }; } } } return; }
  if (a.wait > 0) { a.wait -= dt; a.moving = false; return; }
  if (a.trip && !a.bot.on && !a.order) nextLeg(a);
  if (a.order) stepOrder(a, dt); else if (a.bot.on) { think(a); const r = humanMod(a, 'rhythm'); if (r && a.order && Math.random() < .3) a.wait = rnd(.1, .9) * r.m; } else a.moving = false;
}
function hourly(h) {
  for (const id in ITEMS) { const m = G.mk[id]; m.s *= Math.pow(.5, 1 / 22); m.base += (1 - m.base) * .006; m.tr = clamp(m.tr + (m.base - m.tr) * .05 + rnd(-.022, .022), .5, 2.2); if (h % 4 === 0) { m.h.push(Math.round(priceOf(id) * 10) / 10); if (m.h.length > 42) m.h.shift(); } }
  G.rateP *= Math.pow(.5, 1 / 30); G.rateMul = clamp(G.rateMul + (1 - G.rateMul) * .02 + rnd(-.015, .015), .6, 1.5);
  G.pending = G.pending.filter(p => { if (p.at > G.t) return true; if (p.bad) { emit('scammed', p); return false; } if (p.xfer) money(p.usd, p.why, 1); else if (p.cash) money(p.usd, p.why); else payIn(p.usd, p.why); emit('paid', p); return false; });
  security();
  for (const a of G.accs) {
    if (a.susp && a.susp <= G.t) { a.susp = 0; emit('unsuspended', { a }); }
    if (!a.online || !a.bot.on) continue;
    if (a.heat > 70 && Math.random() < (a.heat - 65) / 260) { penalize(a); continue; }
    if (!a.asleep && Math.random() < .014 + .03 * a.seen) { const near = Z[a.zone].npcs.filter(p => dist(p, a) < 160 && !p.follow && G.ppl[p.name]); if (!near.length) continue; const who = pick(near).name, W = makeWhisper(a, who), txt = W.txt; if (Math.random() > wary(who)) continue; if (humanMod(a, 'chat') && W.k === 'wtb') { W.late = 1; pushWhisper(a, W); say(a.zone, a.name, 'one sec, hands full', a.id, 'r'); } else if (humanMod(a, 'chat')) say(a.zone, who, txt, a.id, 'w'), say(a.zone, a.name, W.k === 'bot' ? 'lol no' : has('chat2') ? wOpts(W).filter(o => !o.act).pop().t : 'sorry, busy', a.id, 'r'); else pushWhisper(a, W); }
  }
  if (Math.random() < .5) { const on = Object.keys(LIVES).filter(n => !G.ppl[n].gone && inHours(LIVES[n].h, h)); if (on.length && !G.down) say(whereIs(pick(on)), pick(on), pick(CHATTER)); }
  liveHour(); if (typeof sceneHour === 'function') sceneHour(h); const dw = dow();
  if (mxDay() && h === 4) goDown('weekly', quietWeek() ? 60 : 120);
  if (mxDay() && G.down && h === (G.dn && G.dn.q ? 5 : 6)) { applyPatch(); goUp(); }
  if (h % 2 === 0) emit('tock', { h });
}
function say(zone, who, txt, to, kind) { G.chat.push({ t: G.t, zone, who, txt, to, kind }); if (G.chat.length > 70) G.chat.shift(); }
// What comes after the version that's running now. New content moves the second number, everything smaller the third.
function nextVer(sz) { const [a, b, c] = String((G.news[0] || {}).v || '1.0.0').split('.').map(n => +n || 0); return sz === 'x' ? `${a + 1}.0` : sz === 'big' ? `${a}.${b + 1}` : `${a}.${b}.${(c || 0) + 1}`; }
function patchFor(k) {
  if (PATCHES[k]) return { ...PATCHES[k], v: k === G.patch ? nextVer(PATCHES[k].sz) : '' };
  const r = seeded('patch' + k), sigs = Object.keys(SIGNALS), s = sigs[Math.floor(r() * 5)], ids = Object.keys(ITEMS), a = ids[Math.floor(r() * ids.length)], b = ids[Math.floor(r() * ids.length)];
  return { v: nextVer('small'), sz: 'small', dl: k % 2 ? 0 : 1, t: ['Lantern Oil', 'Small Repairs', 'New Moon', 'Cold Snap', 'Open Windows'][k % 5], notes: [`Detection work this week: ${SIGNALS[s].toLowerCase()}.`, `${ITEMS[a].n} is in demand.`, `${ITEMS[b].n} is easier to come by.`], w: { [s]: .07 }, price: { [a]: 1.5, [b]: .7 } };
}
function applyPatch() {
  const p = patchFor(G.patch);
  // the ban wave runs against the heat an account carried into maintenance
  for (const a of G.accs) if (!a.banned && a.heat > 55 && Math.random() < (a.heat - 48) / 70) penalize(a, true);
  if (G.flags.dw13 ? G.t - G.flags.dw13 > 3 * DAY : dwOld()) breakWalker(); G.patch++; for (const k in p.w) G.w[k] = Math.min(2.8, G.w[k] + p.w[k]); for (const k in G.w) G.w[k] = Math.min(2.8, G.w[k] + .07); for (const k in p.price) { G.mk[k].base = p.price[k]; G.mk[k].tr = (G.mk[k].tr + p.price[k]) / 2; }
  if (!(G.dn && G.dn.q) && Object.keys(G.mods).length && (G.flags.ownH || 0) >= 36 && G.t - (G.flags.hfT || -9e9) > 20 * DAY && !(typeof botBehind === 'function' && botBehind())) { G.hotfix = 1; G.hf = null; G.flags.hfT = G.flags.brkT = G.t; }   // a bot that is brand new, or behind the others', or was broken by the last one, gets past this one
  G.news.unshift({ ...p, ...(G.dn && G.dn.q ? { notes: [...p.notes, 'There is nothing to download this week.'] } : {}), t0: G.t }); emit('patch', { p });
}
const weeklyBills = () => ({ rent: G.rent, power: Math.round(6 + rigStats().watt * .09) });
function daily() {
  G.accs.forEach(a => { a.earnH.push(Math.round(a.earn)); if (a.earnH.length > 7) a.earnH.shift(); a.earn = 0; });
  G.days.push({ d: dayNo(), usd: Math.round(G.usd), gold: Math.round(G.gold) }); if (G.days.length > 60) G.days.shift();
  G.econ = Math.min(100, G.econ + .2); refreshContracts();
  if (dow() === 6 && dayNo() > 6 && !(G.mp && dayNo() - (G.mp.rd ?? -9) < 6)) { if (G.mp) G.mp.rd = dayNo();
    const b = weeklyBills(), tot = b.rent + b.power + G.owed; if (G.pp && G.pp.sweep && G.usd < tot && ppFree() >= tot - G.usd) ppOut(Math.ceil((tot - G.usd) * 100) / 100, 1);
    if (G.usd >= tot) { money(-tot, 'Rent and power'); G.owed = 0; G.missed = 0; emit('rent', { ok: true, tot }); }
    else if (typeof graceOn === 'function' && graceOn() && !G.flags.graceUsed) { G.owed = tot; G.flags.graceUsed = 1; emit('rent', { ok: false, tot, grace: 1 }); } else { G.owed = tot + 15; G.missed++; emit('rent', { ok: false, tot }); if (G.missed >= 3) emit('evicted'); }
    G.rent = Math.min(260, G.rent + 10);
  }
  emit('day');
}

// ---------- accounts, scams and break-ins ----------
const SUB_USD = 13, SUB_DAYS = 30;
function renew(a) { if (!ppOk() || !spend(SUB_USD, `Everdusk subscription: ${a.user}`)) return false; a.sub = Math.max(a.sub, G.t) + SUB_DAYS * DAY; a.lapsed = 0; mail('Lanternworks Accounts', 'Your subscription receipt', `Thank you for playing Everdusk. We have received your payment of $${SUB_USD}.00 for one month. You can play until ${clock(a.sub)}.`, null, { acct: a.user, rows: [['Plan', 'Monthly'], ['Paid', `$${SUB_USD}.00 by PigeonPay`]] }); return true; }
function mail(from, s, b, link, x) { G.mail.unshift({ id: G.nextId++, t: G.t, from, s, b, link, x, r: 0 }); if (G.mail.length > 40) G.mail.pop(); emit('mail', { s, from }); }
function hackAcc(a, how) {
  if (!a || a.hacked || a.banned) return; if (a.online) logout(a);
  const g = Math.floor(G.gold * .35); G.gold -= g; a.hacked = G.t; a.ticket = 0; a.gold = 0; a.bag = {}; a.gear = { w: null, h: null, a: null, b: null, c: null }; a.pack = []; G.flags.hacks = (G.flags.hacks || 0) + 1;
  mail('Lanternworks Accounts', `Password changed for ${a.user}`, `The password for ${a.user} was changed from a new address. If this wasn't you, open a support ticket at www.everdusk-online.com/support.`);
  emit('hacked', { a, how, g });
}
function openTicket(a) { if (a.hacked && !a.ticket) { a.ticket = G.t + 12 * 60; mail('Lanternworks Support', 'Ticket received', `Hello! We have your ticket about ${a.user}. Most tickets are answered within 12 hours. Please do not send a second ticket.`); } }
function security() {
  for (const a of G.accs) {
    if (a.banned) continue;
    if (a.bad && G.t > a.bad) { a.banned = true; logout(a); mail('Lanternworks Accounts', `${a.user} has been closed`, 'The game key on this account was bought with a stolen credit card. The account has been closed and cannot be reopened.'); emit('badkey', { a }); continue; }
    if (a.ticket && G.t > a.ticket) { a.hacked = 0; a.ticket = 0; a.pw = 'strong'; a.pass = 'reset-' + ri(100000, 999999); mail('Lanternworks Support', 'Your account is back', `We have returned ${a.user} to you with a new password. We can't replace items or gold. Please check your computer for viruses.`); emit('restored', { a }); }
    if (a.sub <= G.t && !a.lapsed) { if (a.auto && renew(a)) continue; a.lapsed = 1; if (a.online) logout(a); emit('lapsed', { a }); }
    if (!a.hacked && Math.random() < (G.bug.key ? G.hg.fw ? (typeof hgOn === 'function' && hgOn('pw')) ? 0 : .015 : .05 : 0)) hackAcc(a, G.bug.key ? 'key' : 'weak');
  }
  // The live patch that ends the borrowed bot comes once it has really been used for a while. Grubb's last version goes with a weekly patch.
  if (G.dw === 1 && G.accs.some(a => a.online && a.bot.on)) G.flags.dwRun = (G.flags.dwRun || 0) + 1;
  if (G.dw === 1 && !G.flags.dw13 && dwOld() && !G.down && !G.dnp) planDown('live', 300);
}
const dwOld = () => { const s = G.flags.dwStart, d = s ? G.t - s : 0; return (d > 4.5 * DAY && (G.flags.dwRun || 0) >= 30) || d > 9 * DAY; };
function livePatch() { breakWalker(); G.news.unshift({ v: nextVer('hot'), sz: 'hot', t: 'Live patch', notes: ['Restarted all realms to fix a crash in Lowmere.', 'Moved some things around in memory. You won\'t notice.', 'Unauthorized programs may stop working. Good.'], t0: G.t }); emit('livepatch'); }
function breakWalker() { if (G.dw === 1) { G.dw = 2; G.flags.dwBroke = G.t; } }

// ---------- development ----------
let devState = function (id) { if (G.mods[id]) return G.stale && G.stale[id] ? (G.dev.some(d => d.id === id) ? 'queued' : 'stale') : 'done'; if (!G.know[id] || (typeof openMod === 'function' && !openMod(id))) return 'unknown'; if (G.dev.some(d => d.id === id)) return 'queued'; const m = MODULES[id]; if ((m.req || []).some(r => !G.mods[r] && !(G.made && G.made[r]) && !G.dev.some(d => d.id === r))) return 'locked'; if ((m.cred || 0) > G.cred) return 'cred'; return 'ready'; };
function startDev(id) { const m = MODULES[id], ds = devState(id); if (ds === 'stale') { const h = retuneHrs(id); G.dev.unshift({ id, left: h, tot: h, re: 1 }); emit('dev', { id }); return true; } if (ds !== 'ready') return false; if (m.usd && !spend(m.usd, `Workbench: ${m.n}`)) return 'You need $' + m.usd + '.'; G.dev.push({ id, left: m.hrs, tot: m.hrs }); emit('dev', { id }); return true; }
function cancelDev(id) { const m = MODULES[id]; if (G.dev.some(d => d.id === id && d.re)) { G.dev = G.dev.filter(d => d.id !== id); return true; } if (G.dev.some(d => d.id !== id && (MODULES[d.id].req || []).includes(id))) return 'Something else in the queue depends on this.'; G.dev = G.dev.filter(d => d.id !== id); if (m.usd) money(m.usd, `Refund: ${m.n}`); return true; }
// What people on LowTide think of you, and why. The last thirty reasons are kept.
function addCred(n, why) { const was = G.cred; G.cred = Math.max(0, was + Math.round(n)); n = G.cred - was; if (!n) return 0; (G.cl = G.cl || []).unshift([G.t, n, why || '']); G.cl.length = Math.min(G.cl.length, 30); emit('cred', { n, why }); return n; }
function shareMod(id) { if (!G.mods[id] || G.shared[id]) return; const m = MODULES[id]; G.shared[id] = 1; addCred(Math.max(2, Math.round(m.hrs / 3)), `Released the code for ${m.n}`); const s = m.sig || (m.g === 'Exploits' ? 'exploit' : 'timing'); G.w[s] = Math.min(2, G.w[s] + .035); emit('shared', { id }); }

if (typeof module !== 'undefined') module.exports = {};
