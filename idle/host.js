// Idle Hands - the shared world. Run it on one PC ("Play together.bat"), and everybody in the house opens the address it prints.
// It keeps the clock, the market, what real players sell to each other, and everybody's saved game. Needs Node, nothing else.
'use strict';
if (process.argv.includes('--solo')) { require('./alone.js'); return; }   // playing alone is a small server of its own
const http = require('http'), fs = require('fs'), path = require('path'), vm = require('vm'), os = require('os'), crypto = require('crypto'), zlib = require('zlib'), { spawn, spawnSync } = require('child_process');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; }, PORT = +arg('port', 8793), HERE = __dirname, DIR = path.resolve(arg('dir', path.join(HERE, 'world'))), DAY = 1440;
// The game was moved to a new folder: bring the world along the first time, once the window in the old folder is closed. The old copy stays where it is.
const FROM = path.join(HERE, 'moved-from.txt');
if (DIR === path.join(HERE, 'world') && !fs.existsSync(path.join(DIR, 'world.json')) && fs.existsSync(FROM)) {
  const old = path.join(fs.readFileSync(FROM, 'utf8').trim(), 'world');
  if (fs.existsSync(path.join(old, 'world.json'))) {
    if (spawnSync(process.execPath, ['-e', `require('net').connect(${PORT}, '127.0.0.1').on('connect', () => process.exit(7)).on('error', () => process.exit(0))`], { timeout: 8000 }).status !== 0) { console.error('The shared world is still open in another window. Close that one first, then start this again. Your world comes along by itself.'); process.exit(1); }
    const part = DIR + '.part'; fs.cpSync(old, part, { recursive: true }); for (const f of fs.readdirSync(old)) if (!fs.readFileSync(path.join(old, f)).equals(fs.readFileSync(path.join(part, f)))) { console.error('Copying the world went wrong. Nothing was changed in the old folder. Try again.'); process.exit(1); }
    if (fs.existsSync(DIR)) fs.rmdirSync(DIR); fs.renameSync(part, DIR); console.log('\n  Your world was brought over from ' + old + '.');
  }
}
fs.mkdirSync(DIR, { recursive: true });
// The item list comes from the game itself, so prices always match.
const { MIN_PER_SEC, MOBS, START_DOW, ITEMS, NAMES, INST, guildDo, guildHour, gdOf, G0, rvAt, rvPull, rvStart } = vm.runInNewContext(['data', 'relief', 'homes', 'sim', 'life', 'guild', 'rival'].map(f => fs.readFileSync(path.join(HERE, f + '.js'), 'utf8')).join('\n') + '\n;({ MIN_PER_SEC, MOBS, START_DOW, rvAt, rvPull, rvStart, guildDo, guildHour, gdOf, G0, ITEMS, NAMES: Object.keys(LIVES), INST: Object.keys(ZONES).filter(z => ZONES[z].inst && !ZONES[z].arena) })', { console, Math, setTimeout: () => 0 });
const SPEED = +arg('speed', MIN_PER_SEC); let spd = 1;   // game minutes per real second, and how many times faster everybody agreed to go
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), num = (v, a, b, d = 0) => Number.isFinite(+v) ? clamp(+v, a, b) : d, str = (v, n) => String(v == null ? '' : v).slice(0, n), rnd = (a, b) => a + Math.random() * (b - a);

// ---------- what is kept on disk ----------
// Every file is really on the disk before the one it replaces is let go, so a power cut can't blank both.
const put = (f, s) => { const p = path.join(DIR, f), t = p + '.new', h = fs.openSync(t, 'w'); try { fs.writeFileSync(h, s); try { fs.fsyncSync(h); } catch (e) { /* some drives can't */ } } finally { fs.closeSync(h); } if (fs.existsSync(p)) try { fs.renameSync(p, p + '.old'); } catch (e) { fs.copyFileSync(p, p + '.old'); } fs.renameSync(t, p); };
const get = f => { for (const q of [f, f + '.old']) try { return JSON.parse(fs.readFileSync(path.join(DIR, q), 'utf8')); } catch (e) { /* try the older copy */ } return null; };
const BAK = [0, 1, 2].map(i => `backup_${i}.json`), read = f => { try { const j = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')); return j && typeof j === 'object' ? j : null; } catch (e) { return null; } };
// The world file is gone: take the newest backup, or put the world together again from everybody's saves.
function mend() {
  const S = fs.readdirSync(DIR).map(f => /^save_(\d+)\.json$/.exec(f)).filter(Boolean).map(m => ({ id: +m[1], g: get(m[0]) })).filter(s => s.g && s.g.mp && s.g.mp.code && Array.isArray(s.g.accs)).sort((a, b) => b.g.t - a.g.t);
  let w = BAK.map(read).filter(b => b && b.code && Array.isArray(b.players)).sort((a, b) => b.t - a.t)[0]; const how = w ? 'the last backup' : 'everybody\'s saves'; if (!w && !S.length) return null;
  if (!w) { const g = S[0].g; w = { v: 1, code: g.mp.code, t: g.t, id: 1000, players: [], list: [], mk: {}, rateP: num(g.rateP, -5, 50), rateMul: num(g.rateMul, .6, 1.5, 1), ...(g.sf0 !== undefined ? { sf0: g.sf0 } : {}) }; for (const k in ITEMS) { const m = (g.mk || {})[k]; if (m) w.mk[k] = { s: num(m.s, -3, 9), tr: num(m.tr, .5, 2.2, 1), base: num(m.base, .3, 3, 1) }; } }
  for (const { id, g } of S) if (g.mp.code === w.code) { let p = w.players.find(p => p.id === id); if (!p) { const n = str((g.accs[0] || {}).name, 14).replace(/[^A-Za-z]/g, ''); let name = n.length > 1 ? n : 'Player'; while (w.players.some(q => q.name.toLowerCase() === name.toLowerCase())) name = name.slice(0, 12) + 'abcdefgh'[Math.floor(Math.random() * 8)]; w.players.push(p = { id, name, ops: 0, ev: [], evId: 0 }); }
    p.ops = Math.max(p.ops || 0, num(g.mp.opn, 0, 1e9) - (g.mp.out || []).length); p.evId = Math.max(p.evId || 0, num(g.mp.ack, 0, 1e9)); if (g.mp.fresh) p.fresh = Math.max(p.fresh || 0, num(g.mp.fresh, 0, 1e15)); w.t = Math.max(w.t, num(g.t, 0, 1e9)); w.id = Math.max(w.id, id + 1); }
  w.players.sort((a, b) => a.id - b.id); for (const f of ['world.json', 'world.json.old']) if (fs.existsSync(path.join(DIR, f))) fs.renameSync(path.join(DIR, f), path.join(DIR, `damaged_${Date.now()}_${f}`));
  console.log(`\n  The world file was damaged, probably by a power cut. It was put back together from ${how}.\n  Everybody's characters and money are fine.${how === 'the last backup' ? '' : ' Things that were up for sale between players, and player guilds, are gone.'}`); return w;
}
// Somebody wants to begin again. Their old game is put aside, not deleted, and everybody else's stays exactly as it is.
function again(p) {
  const at = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-'), t = trOf(p.id), g = gdOf(W.gs, p.id); if (t) trEnd(t, `${p.name} went away.`); quit(p); if (g) guildDo(W.gs, p.id, p.name, { a: 'leave' }, W.t, gOut);
  for (const [f, to] of [[`save_${p.id}.json`, `old_game_${p.id}_${at}.json`], [`save_${p.id}.json.old`, `old_game_${p.id}_${at}_b.json`]]) if (fs.existsSync(path.join(DIR, f))) fs.renameSync(path.join(DIR, f), path.join(DIR, to));
  W.list = W.list.filter(l => l.by !== p.id); listV++; for (const l of W.list) if (l.to === p.id) { const s = who(l.by); if (s) give(s, 'back', { what: l.what, g: l.g, no: p.name }); } W.list = W.list.filter(l => l.to !== p.id);
  p.ev = []; p.inv = []; delete p.kit; delete p.top; p.fresh = Date.now(); live.delete(p.id); dirty = true; keep(); console.log(`${p.name} started a new game. The old one is kept in the world folder.`);
}
let W = get('world.json'); if (!W && fs.existsSync(path.join(DIR, 'world.json'))) W = mend(); if (!W && fs.existsSync(path.join(DIR, 'world.json'))) { console.error('The saved world in ' + DIR + ' could not be read. Nothing was changed. Move that folder away to start a new world.'); process.exit(1); }
if (!W) W = { v: 1, code: Array.from(crypto.randomBytes(5), b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join(''), t: 600, id: 1, players: [], list: [], mk: {}, rateP: 0, rateMul: 1 };
for (const k in ITEMS) if (!W.mk[k]) W.mk[k] = { s: 0, tr: rnd(.92, 1.08), base: 1 };
W.gs = W.gs || G0(); if (W.sf0 === undefined) W.sf0 = rvStart(W.t); W.parties = W.parties || []; W.ev = W.ev || {}; let dirty = true; const keep = () => { if (dirty) { dirty = false; put('world.json', JSON.stringify(W)); } };

// ---------- the world ----------
const live = new Map(); let fx = [], fxId = Date.now(), skip = { id: 0, h: 0 }, vote = null, listV = 1;
const on = () => W.players.filter(p => { const L = live.get(p.id); return L && Date.now() - L.at < 6000; }), who = id => W.players.find(p => p.id === id);
const give = (p, k, d) => { p.ev = p.ev || []; p.evId = (p.evId || 0) + 1; p.ev.push({ id: p.evId, k, ...d }); dirty = true; };
const worth = l => l.g.gear ? num(l.v, 1, 1e6, 10) : ITEMS[l.g.item].p * W.mk[l.g.item].tr * Math.exp(-W.mk[l.g.item].s) * l.g.n;
function sold(l, name) { W.list = W.list.filter(q => q !== l); listV++; const p = who(l.by); if (p) give(p, 'sold', { what: l.what, gold: Math.floor(l.price * (l.to ? 1 : .95) * 100 + 1e-6) / 100, who: name }); dirty = true; }
function hour(H, fast) {
  evHour(H % 24, Math.floor(H / 24), fast);
  for (const k in W.mk) { const m = W.mk[k]; m.s *= Math.pow(.5, 1 / 22); m.base += (1 - m.base) * .006; m.tr = clamp(m.tr + (m.base - m.tr) * .05 + rnd(-.022, .022), .5, 2.2); } W.rateP *= Math.pow(.5, 1 / 30); W.rateMul = clamp(W.rateMul + (1 - W.rateMul) * .02 + rnd(-.015, .015), .6, 1.5);
  // The other players in Everdusk look through the listings too, and buy what is priced fairly.
  for (const l of W.list.slice()) { if (l.to || W.t - l.t < 45) continue; const f = l.price / Math.max(.05, worth(l)); if (Math.random() < clamp((1.3 - f) * .4, 0, .45)) { if (l.g.item) W.mk[l.g.item].s -= l.g.n / ITEMS[l.g.item].d * .3; sold(l, NAMES[Math.floor(Math.random() * NAMES.length)]); } else if (W.t - l.t > 5 * DAY) { W.list = W.list.filter(q => q !== l); listV++; const p = who(l.by); if (p) give(p, 'back', { what: l.what, g: l.g }); } }
  W.rateMul = clamp(W.rateMul + rvPull(rvAt(W.t, W.sf0)), .6, 1.5); guildHour(W.gs, Math.floor(W.t / 60) % 24, W.t, gOut); dirty = true;
}
const gOut = (id, k, d) => { const p = who(+id); if (p) give(p, 'gd', { g: k, d }); };
const go = mins => { const h0 = Math.floor(W.t / 60); W.t += mins; for (let h = h0 + 1; h <= Math.floor(W.t / 60); h++) hour(h, mins > 30); dirty = true; };
// ---------- world bosses, the straw march and the derby happen once, for everybody ----------
const present = z => on().some(p => live.get(p.id).me.some(c => c && c.z === z));
function evHour(h, D, fast) {
  const E = W.ev, dw = (D + START_DOW) % 7, up = E.wb && E.wb.st === 2;
  if (!up && h >= 2 && h < 15 || !E.nx) { const L = on().map(p => live.get(p.id).wbo).filter(l => l && l.length), all = L.length ? L[0].filter(k => L.every(l => l.includes(k))) : [], pool = all.length ? all : L.sort((a, b) => a.length - b.length)[0] || ['wbCrow']; E.nx = { D, k: pool[D % pool.length] }; }
  if (up && h >= 2 && h < 15) { if (h > 4 || fast || E.wb.hp >= 1 || !present(MOBS[E.wb.k].wb)) E.wb.st = 4; } else if (!up && h >= 15 && !(E.wb && E.wb.D === D)) E.wb = { D, k: E.nx.D === D ? E.nx.k : 'wbCrow', st: 1, hp: 1 };
  if (E.wb && E.wb.st === 1 && (h >= 18 || h < 2)) E.wb.st = 2;
  if (E.wb && E.wb.st === 2 && h === 23 && (fast || !present(MOBS[E.wb.k].wb))) { E.wb.st = 3; E.wb.by = []; }
  if (E.sg && E.sg.st < 3 && E.sg.D !== D && h >= 2) E.sg.st = 4; if ((dw === 2 || dw === 5) && h >= 16 && h < 22 && !(E.sg && E.sg.D === D)) E.sg = { D, st: 1, w: 0 };
  if (E.sg && E.sg.st === 1 && E.sg.D === D && h >= 19) E.sg.st = 2; if (E.sg && E.sg.st === 2 && h >= 22 && (fast || !present('town'))) { E.sg.st = 3; E.sg.by = []; }
  const B = E.db; if (B && B.st === 1 && !B.end && (h >= 16 || B.D !== D)) { if (fast) dbDone(); else B.end = Date.now() + 2500; }
  if (dw === 6 && h >= 10 && h < 16 && !(B && B.D === D)) { const L = NAMES.slice().sort(() => Math.random() - .5).slice(0, 9); E.db = { D, st: 1, f: Object.fromEntries(L.map(n => [n, 0])), to: Object.fromEntries(L.map(n => [n, rnd(3.5, 10.1)])), c: {} }; }
  const N = E.db; if (N && N.st === 1 && !N.end) for (const n in N.f) if (Math.random() < .55 || h === 15) N.f[n] = +Math.max(N.f[n], N.to[n] * (h === 15 ? 1 : rnd(.4, 1))).toFixed(2);
}
function dbDone() { const B = W.ev.db; for (const n in B.f) B.f[n] = +Math.max(B.f[n], B.to[n]).toFixed(2); B.st = 2; dirty = true; }
setInterval(() => { const B = W.ev.db; if (B && B.st === 1 && B.end && Date.now() > B.end) dbDone(); }, 500);
const held = () => spd > 1 && on().some(p => live.get(p.id).cb), pace = () => held() ? 1 : spd;   // a fight by hand is always fought at normal speed
let last = Date.now(); setInterval(() => { const n = Date.now(), dt = Math.min(5, (n - last) / 1000); last = n; if (on().length) go(dt * SPEED * pace()); else spd = 1; if (vote && n > vote.till) vote = null; }, 100); setInterval(keep, 5000); let bk = BAK.map(f => { try { return fs.statSync(path.join(DIR, f)).mtimeMs; } catch (e) { return 0; } }); const backup = () => { const i = bk.indexOf(Math.min(...bk)); bk[i] = Date.now(); fs.rmSync(path.join(DIR, BAK[i] + '.old'), { force: true }); put(BAK[i], JSON.stringify(W)); fs.rmSync(path.join(DIR, BAK[i] + '.old'), { force: true }); }; setInterval(() => { if (on().length) backup(); }, 6e5); setTimeout(backup, 3000);

// ---------- what a player can do ----------
const goods = g => { if (!g) return null; if (g.item) { const n = Math.floor(num(g.n, 0, 100000)); return ITEMS[g.item] && n > 0 ? { item: g.item, n } : null; } if (g.gear && typeof g.gear === 'object' && JSON.stringify(g.gear).length < 1500) return { gear: g.gear }; return null; };
const OPS = {
  gd(p, o) { if (o.o && typeof o.o === 'object') { if (o.o.a === 'say') { if (Date.now() - (p.gsAt || 0) < 400) return; p.gsAt = Date.now(); } guildDo(W.gs, p.id, str(o.hn, 16) || p.name, o.o, W.t, gOut); } },
  list(p, o) { const g = goods(o.g), price = Math.floor(num(o.price, 0, 1e7) * 100 + 1e-6) / 100; if (!g) return; const what = str(o.what, 60); if (W.list.filter(l => l.by === p.id).length >= 30) return give(p, 'back', { what, g }); W.list.push({ id: W.id++, by: p.id, ch: str(o.ch, 20), g, what, price, v: num(o.v, 0, 1e6), to: who(+o.to) ? +o.to : 0, t: W.t }); listV++; },
  unlist(p, o) { const l = W.list.find(l => l.id === +o.id && (l.by === p.id || l.to === p.id)); if (!l) return; W.list = W.list.filter(q => q !== l); listV++; const s = who(l.by); if (s) give(s, 'back', { what: l.what, g: l.g, no: l.by !== p.id ? p.name : '' }); },
  buy(p, o) { const l = W.list.find(l => l.id === +o.id && (!l.to || l.to === p.id) && l.by !== p.id), paid = num(o.paid, 0, 1e7); if (!l || l.price !== paid) return give(p, 'refund', { gold: paid, what: str(o.what, 60) }); const s = who(l.by); give(p, 'goods', { g: l.g, what: l.what, from: l.ch || (s && s.name), price: l.price }); if (!l.to && l.g.item) W.mk[l.g.item].s -= l.g.n / ITEMS[l.g.item].d * .3; sold(l, p.name); },
  mail(p, o) { const q = who(+o.to), gold = Math.floor(num(o.gold, 0, 1e7) * 100 + 1e-6) / 100, g = goods(o.g); if (!q || q === p || !(gold || g)) return give(p, 'refund', { gold, g, what: '' }); give(q, 'gift', { gold, g, what: str(o.what, 60), from: str(o.ch, 20) || p.name }); },
  wh(p, o) { const q = who(+o.to); if (q && q !== p) give(q, 'wh', { from: p.id, ch: str(o.ch, 20), txt: str(o.txt, 200), ...(o.p ? { p: 1 } : {}) }); }, im(p, o) { const q = who(+o.to); if (q && q !== p) give(q, 'im', { from: p.id, txt: str(o.txt, 300) }); },
  usd(p, o) { const q = who(+o.to), usd = Math.round(num(o.usd, 0, 1e6) * 100) / 100; if (!(usd > 0)) return; give(q && q !== p ? q : p, 'usd', { usd, from: p.name, back: q && q !== p ? 0 : 1 }); },
  quiet(p, o) { const q = who(+o.to); if (q && q !== p) give(q, 'quiet', { by: Math.random() < .5 ? p.name : '' }); }, realm(p) { for (const q of W.players) if (q !== p && live.has(q.id)) give(q, 'realm', {}); },
  pinv(p, o) { const q = who(+o.to), g = grpOf(p.id); if (!q || q === p || (g && g.m.includes(q.id))) return; q.inv = (q.inv || []).filter(i => i !== p.id).concat(p.id); give(q, 'pinv', { from: p.id }); }, pno(p, o) { const f = who(+o.from), had = (p.inv || []).includes(+o.from); p.inv = (p.inv || []).filter(i => i !== +o.from); if (f && had) give(f, 'pno', { who: p.name }); },
  pyes(p, o) { const f = who(+o.from); if (!f || !(p.inv || []).includes(f.id)) return; p.inv = p.inv.filter(i => i !== f.id); f.inv = (f.inv || []).filter(i => i !== p.id); let g = grpOf(f.id); if (g && g.m.includes(p.id)) return; quit(p); g = grpOf(f.id); if (!g) { g = { m: [f.id] }; W.parties.push(g); } g.m.push(p.id); for (const i of g.m) give(who(i), 'grp', { who: p.name, me: i === p.id ? 1 : 0 }); },
  pleave(p) { quit(p); }, kit(p, o) { const q = who(+o.to), ids = Array.isArray(o.ids) ? o.ids.filter(k => typeof k === 'string' && /^\w{2,14}$/.test(k)).slice(0, 60) : []; if (q && q !== p && ids.length) give(q, 'kit', { from: p.id, ids }); },
};
// ---------- trading face to face: what's on the table stays with the host until both of them agree ----------
W.tr = W.tr || []; const trOf = id => W.tr.find(t => t.a.p === id || t.b.p === id), sides = (t, id) => t.a.p === id ? [t.a, t.b] : [t.b, t.a], trBack = (s, d) => { const p = who(s.p); if (p) give(p, 'trb', { ch: s.ch, ...d }); };
function trEnd(t, why) { W.tr = W.tr.filter(q => q !== t); for (const s of [t.a, t.b]) trBack(s, { L: s.L.map(q => q.g), gold: s.gold, end: 1, why: why || '' }); dirty = true; }
Object.assign(OPS, {
  topen(p, o) { const q = who(+o.to), l = q && live.get(q.id); if (!q || q === p) return; const no = trOf(p.id) || trOf(q.id) ? `${q.name} is trading already.` : !l || Date.now() - l.at > 6000 || !l.me.some(c => c && c.n === o.och) ? `${q.name} isn't there any more.` : ''; if (no) return give(p, 'trno', { why: no }); const S = (id, ch, c) => ({ p: id, ch: str(ch, 20), c: str(c, 14), L: [], gold: 0, ok: 0 }); W.tr.push({ id: W.id++, v: 1, a: S(p.id, o.ch, o.c), b: S(q.id, o.och, o.oc) }); dirty = true; },
  tput(p, o) { const g = goods(o.g), t = trOf(p.id); if (!g) return; const s = t && sides(t, p.id)[0]; if (!t || t.id !== +o.id || s.L.length >= 6) return give(p, 'trb', { L: [g], gold: 0 }); s.L.push({ i: W.id++, g, what: str(o.what, 60) }); t.v++; t.a.ok = t.b.ok = 0; dirty = true; },
  ttake(p, o) { const t = trOf(p.id); if (!t || t.id !== +o.id) return; const s = sides(t, p.id)[0], q = s.L.find(q => q.i === +o.i); if (!q) return; s.L = s.L.filter(r => r !== q); t.v++; t.a.ok = t.b.ok = 0; trBack(s, { L: [q.g], gold: 0 }); },
  tgold(p, o) { const n = Math.trunc(num(o.add, -1e7, 1e7) * 100 + Math.sign(+o.add || 0) * 1e-6) / 100, t = trOf(p.id); if (!n) return; if (!t || t.id !== +o.id) { if (n > 0) give(p, 'trb', { L: [], gold: n }); return; } const s = sides(t, p.id)[0], k = Math.max(-s.gold, n); s.gold += k; if (k < 0) trBack(s, { L: [], gold: -k }); t.v++; t.a.ok = t.b.ok = 0; dirty = true; },
  tok(p, o) { const t = trOf(p.id); if (!t || t.id !== +o.id || t.v !== +o.v) return; const [s, q] = sides(t, p.id); s.ok = 1; dirty = true; if (!q.ok) return; W.tr = W.tr.filter(r => r !== t); for (const [m, h] of [[s, q], [q, s]]) { const r = who(m.p); if (r) give(r, 'trd', { ch: m.ch, L: h.L.map(q => q.g), what: h.L.map(q => q.what), gold: h.gold, from: h.ch, gave: m.gold }); } },
  tno(p, o) { const t = trOf(p.id); if (t && t.id === +o.id) trEnd(t, `${sides(t, p.id)[0].ch} closed the trade.`); },
});
const trOut = id => { const t = trOf(id); if (!t) return null; const [s, q] = sides(t, id), f = s => ({ ch: s.ch, c: s.c, L: s.L, gold: s.gold, ok: s.ok }); return { id: t.id, v: t.v, me: f(s), th: f(q) }; };
W.tr.slice().forEach(t => trEnd(t, 'The world was closed for a moment.'));
setInterval(() => { for (const t of W.tr.slice()) if ([t.a, t.b].some(s => { const l = live.get(s.p); return !l || Date.now() - l.at > 20000; })) trEnd(t, 'They left.'); }, 3000);
// ---------- groups, and who runs the monsters where ----------
const grpOf = id => W.parties.find(g => g.m.includes(id)), runs = new Map();
function quit(p) { const g = grpOf(p.id); if (!g) return; g.m = g.m.filter(i => i !== p.id); for (const i of g.m) give(who(i), 'grp', { who: p.name, left: 1 }); if (g.m.length < 2) W.parties = W.parties.filter(q => q !== g); dirty = true; }
const inside = (g, z, now) => g.m.filter(i => { const l = live.get(i); return l && now - l.at < 6000 && l.me.some(c => c && c.z === z); });
const leadOf = (k, z, m, now) => { const fit = i => { const l = live.get(i); return now - l.at < 2500 && !l.hid && (l.gz || []).includes(z); }; let lead = runs.get(k); if (!m.includes(lead)) lead = m.find(fit) || m[0]; else { const l = live.get(lead); if (l.hid || now - l.at > 2500) lead = m.find(fit) || lead; } runs.set(k, lead); return lead; };
// Out in the open nobody needs a group: whoever stands where something big is happening is in it together.
const evZones = () => { const E = W.ev, z = []; if (E.wb && E.wb.st === 2) z.push(MOBS[E.wb.k].wb); if (E.sg && E.sg.st === 2) z.push('town'); return z; }, crowd = (z, now) => W.players.filter(p => { const l = live.get(p.id); return l && l.ev && now - l.at < 6000 && l.me.some(c => c && c.z === z); }).map(p => p.id);
const together = (a, b, now) => evZones().some(z => { const m = crowd(z, now); return m.includes(a) && m.includes(b); });
const didIt = (m, z) => m.flatMap(i => live.get(i).me.filter(c => c && c.z === z && !c.bt).map(c => str(c.n, 20))).slice(0, 8);
function evSaid(p, L, w, R) {
  const E = W.ev; if (Array.isArray(w.o)) L.wbo = w.o.filter(k => MOBS[k] && MOBS[k].wb).slice(0, 20); const b = E.wb && E.wb.st === 2 && R[MOBS[E.wb.k].wb], s = E.sg && E.sg.st === 2 && R.town;
  if (b && b.ev) { if (w.d === E.wb.D) { E.wb.st = 3; E.wb.by = didIt(b.m, MOBS[E.wb.k].wb); dirty = true; } else if (b.l === p.id && Array.isArray(w.h) && w.h[0] === E.wb.D) E.wb.hp = num(w.h[1], .01, 1, 1); }
  if (s && s.ev) { if (Array.isArray(w.e) && w.e[0] === E.sg.D) { E.sg.st = w.e[1] ? 3 : 4; E.sg.by = didIt(s.m, 'town'); dirty = true; } else if (s.l === p.id && Array.isArray(w.w) && w.w[0] === E.sg.D) E.sg.w = Math.max(E.sg.w, num(w.w[1], 0, 3)); }
  if (E.db && E.db.st === 1 && Array.isArray(w.f) && w.f[0] === E.db.D && w.f[1] && typeof w.f[1] === 'object') for (const n of Object.keys(w.f[1]).slice(0, 12)) { const k = p.id + ':' + str(n, 20), v = num(w.f[1][n], 0, 13); if (v > (E.db.c[k] || 0)) { E.db.c[k] = v; dirty = true; } }
}
const evOut = () => { const E = W.ev; return { nx: E.nx, wb: E.wb, sg: E.sg, db: E.db && { D: E.db.D, st: E.db.st, f: E.db.f, c: E.db.c } }; };
function runsOf(p, L, now) {
  const R = grpRuns(p, L, now); if (L.ev) for (const z of evZones()) { const m = crowd(z, now); if (m.includes(p.id)) R[z] = { l: leadOf('ev' + z, z, m, now), m, ev: 1 }; } return R;
}
function grpRuns(p, L, now) {
  const g = grpOf(p.id), R = {}; if (!g) return R; if (!g.id) g.id = W.id++;
  for (const z of INST) { if (!L.me.some(c => c && c.z === z)) continue; const m = inside(g, z, now); R[z] = { l: leadOf(g.id + z, z, m, now), m }; } return R;
}
function sync(b, p, L) {
  const now = Date.now(); let did = 0; L.at = now; L.ev = b.we ? 1 : 0; if (Array.isArray(b.me)) L.me = b.me.slice(0, 40); L.st = str(b.st, 40); L.cb = b.cb ? 1 : 0; if (Array.isArray(b.np)) L.np = b.np.slice(0, 80);
  for (const k in b.mk || {}) if (W.mk[k]) { W.mk[k].s = clamp(W.mk[k].s + num(b.mk[k], -50, 50), -3, 9); dirty = true; } if (b.rp) { W.rateP = clamp(W.rateP + num(b.rp, -50, 50), -5, 50); dirty = true; }
  if (b.ack) { const n = (p.ev || []).length; p.ev = (p.ev || []).filter(e => e.id > b.ack); if (p.ev.length !== n) dirty = true; }
  for (const o of Array.isArray(b.ops) ? b.ops.slice(0, 50) : []) if (o && o.n > (p.ops || 0)) { p.ops = o.n; dirty = true; if (Object.prototype.hasOwnProperty.call(OPS, o.k)) OPS[o.k](p, o); did = 1; }
  if (did) keep();
  if (Array.isArray(b.fx) && b.fx.length) { fx.push({ id: ++fxId, by: p.id, at: now, L: b.fx.slice(0, 200) }); } fx = fx.filter(f => now - f.at < 8000);
  L.hid = b.hid ? 1 : 0; L.gz = Array.isArray(b.gz) ? b.gz : []; L.rs = b.rs && typeof b.rs === 'object' ? b.rs : {}; L.fw = Array.isArray(b.fw) ? b.fw.slice(0, 40) : []; L.pch = num(b.pch, 0, 99); const grp = grpOf(p.id); if (b.ra) L.rx = L.rx.filter(e => e.i > b.ra);
  for (const e of Array.isArray(b.rx) ? b.rx.slice(0, 400) : []) if (e && e.n > L.rn) { L.rn = e.n; const T = live.get(+e.to); if (T && T !== L && (grp && grp.m.includes(+e.to) || together(p.id, +e.to, now)) && Array.isArray(e.e) && T.rx.length < 1500) T.rx.push({ i: ++T.ri, f: p.id, e: e.e }); }
  const R = runsOf(p, L, now), rs = {}; if (b.we && typeof b.we === 'object') evSaid(p, L, b.we, R); for (const z in R) if (R[z].l !== p.id) { const l = live.get(R[z].l); if (l && l.rs && l.rs[z]) rs[z] = l.rs[z]; }
  let nov = ''; if (b.vote && !vote) for (const g of W.parties) for (const z of INST) { const m = inside(g, z, now); if (m.length > 1) nov = m.map(i => who(i).name).join(' and '); } if (nov) b.vote = 0;
  const P = on(), want = +b.spd; if ([1, 2, 4, 8].includes(want) && want !== spd) { if (want < spd || P.length < 2) spd = want; else if (!vote) vote = { s: want, by: p.id, yes: [p.id], till: now + 45000 }; } if (b.vote && !vote && [2, 8, 24].includes(+b.vote)) vote = { h: +b.vote, by: p.id, yes: [p.id], till: now + 45000 }; if (vote && b.yes && !vote.yes.includes(p.id)) vote.yes.push(p.id); if (vote && b.no) vote = null;
  if (vote && P.every(q => vote.yes.includes(q.id))) { if (vote.s) spd = vote.s; else { skip = { id: skip.id + 1, h: vote.h }; go(vote.h * 60); } vote = null; }
  const since = num(b.since, 0, 1e15), all = W.players.map(q => { const l = live.get(q.id), up = P.includes(q); return { id: q.id, name: q.name, kit: q.kit, top: q.top, on: up ? 1 : 0, st: up ? l.st : '', me: up && q !== p ? l.me : [], np: up && q !== p ? l.np : undefined, ...(up && q !== p && grp && grp.m.includes(q.id) ? { fw: l.fw, pch: l.pch } : {}) }; });
  const gd = gdOf(W.gs, p.id), gk = gd ? gd.id + '.' + gd.v : '';
  return { t: W.t, sf0: W.sf0, run: SPEED * pace(), spd, hold: held() ? 1 : 0, tr: trOut(p.id), all, we: evOut(), ...(gk !== b.gk ? { gd: gd || 0, gk } : {}), net: netOf(L), pt: grp ? grp.m : [], pi: p.inv || [], runs: R, rs, rx: L.rx.slice(0, 300), rn: L.rn, ...(nov ? { nov } : {}), ev: (p.ev || []).slice(0, 40), opn: p.ops || 0, fx: fx.filter(f => f.by !== p.id && f.id > since).map(f => f.L), fxId, mk: Object.fromEntries(Object.entries(W.mk).map(([k, m]) => [k, [m.s, m.tr, m.base]])), rp: W.rateP, rm: W.rateMul, lv: listV, list: b.lv === listV ? undefined : W.list.filter(l => !l.to || l.to === p.id || l.by === p.id), vote: vote && { h: vote.h, s: vote.s, by: vote.by, yes: vote.yes, n: P.length }, skip };
}

// ---------- talking to the browsers ----------
const TYPE = { js: 'text/javascript', css: 'text/css', html: 'text/html', png: 'image/png', jpg: 'image/jpeg', ico: 'image/x-icon' }; const wrong = [0, 0], FILES = new Map(); setInterval(() => { wrong[0] = Math.max(0, wrong[0] - 5); wrong[1] = Math.max(0, wrong[1] - 5); }, 10000);
const body = (q, max, tidy = s => s) => new Promise((ok, no) => { const c = []; let n = 0; q.on('data', d => { n += d.length; if (n > max) { no(new Error('too big')); q.destroy(); } else c.push(d); }); q.on('end', () => { try { ok(JSON.parse(tidy(Buffer.concat(c).toString('utf8')) || '{}')); } catch (e) { no(e); } }); q.on('error', no); });
// Somebody who comes through a link from outside the house only ever sees their own character, never the list of who lives here.
const home = h => /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|\[|[\w-]+(:\d+)?$|[\w-]+\.local\b)/i.test(h || ''), FWD = ['x-forwarded-for', 'x-forwarded-host', 'x-real-ip', 'forwarded', 'cf-connecting-ip', 'cf-ray'];
const outer = q => !home(q.headers.host) || FWD.some(k => q.headers[k]), own = q => !outer(q) && /^(::1|127\.|::ffff:127\.)/.test(q.socket.remoteAddress || ''), same = (a, b) => typeof a === 'string' && typeof b === 'string' && a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
const keyOf = p => { if (!p.key) { p.key = crypto.randomBytes(8).toString('hex'); dirty = true; } return p.key; };
// Text from other people can't carry markup into anybody's page.
const plain = s => s.replace(/\\(u[0-9a-f]{4}|.)/gi, (m, c) => c === '"' || /^u0022$/i.test(c) ? "'" : /^u003c$/i.test(c) ? '\u2039' : /^u003e$/i.test(c) ? '\u203a' : m).replace(/</g, '\u2039').replace(/>/g, '\u203a');
// ---------- a link that works from outside ----------
const NET = { st: '', url: '', err: '' }; let tun = null; let lanAt = 0, lanL = []; const lan = () => { if (Date.now() - lanAt > 30000) { lanAt = Date.now(); lanL = Object.values(os.networkInterfaces()).flat().filter(a => a && a.family === 'IPv4' && !a.internal && !a.address.startsWith('169.254')).map(a => `http://${a.address}:${PORT}`); } return lanL; };
const has = f => (process.env.PATH || '').split(path.delimiter).some(d => { try { return fs.existsSync(path.join(d, f)); } catch (e) { return false; } }), via = (() => { let at = 0, v = ''; return () => { if (Date.now() - at > 30000) { at = Date.now(); v = process.env.IH_TUNNEL ? 'test' : has('cloudflared.exe') || has('cloudflared') ? 'cloudflared' : 'ssh'; } return v; }; })();
const netOf = L => ({ st: NET.st, url: NET.url, ...(L.out ? {} : { lan: lan() }), ...(L.own ? { own: 1, err: NET.err, via: via(), keys: W.players.filter(p => p.net).map(p => ({ id: p.id, name: p.name, key: keyOf(p), out: p.out ? 1 : 0 })) } : { own: 0 }) });
function netOff() { const t = tun; tun = null; NET.st = NET.url = ''; if (t) t.kill(); }
function netOn() {
  if (tun) return; NET.st = 'wait'; NET.url = NET.err = ''; const v = via(), to = `127.0.0.1:${PORT}`, [cmd, a] = v === 'test' ? ['node', [process.env.IH_TUNNEL]] : v === 'cloudflared' ? ['cloudflared', ['tunnel', '--no-autoupdate', '--url', 'http://' + to]] : ['ssh', ['-F', 'none', '-T', '-o', 'BatchMode=yes', '-o', 'PubkeyAuthentication=no', '-o', 'StrictHostKeyChecking=accept-new', '-o', `UserKnownHostsFile="${path.join(DIR, 'known_hosts')}"`, '-o', 'ConnectTimeout=15', '-o', 'ServerAliveInterval=30', '-o', 'ExitOnForwardFailure=yes', '-R', '80:' + to, 'nokey@localhost.run']];
  const t = tun = spawn(cmd, a, { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true }); let said = ''; const hear = d => { if (tun !== t) return; said = (said + d).slice(-6000); const m = said.match(/https:\/\/[a-z0-9-]+\.(trycloudflare\.com|lhr\.life|lhr\.rocks)\b/g); if (m && m[m.length - 1] !== NET.url) { NET.url = m[m.length - 1]; NET.st = 'on'; console.log(`\n  Link for people outside: ${NET.url}/#${W.code}\n`); } };
  t.stdout.on('data', hear); t.stderr.on('data', hear); const end = why => { if (tun !== t) return; tun = null; const had = NET.st === 'on'; NET.st = NET.url = ''; NET.err = had ? 'The link stopped working. Make a new one and send it again.' : why; console.log('  ' + NET.err); }; t.on('error', () => end('This PC couldn\'t start the program that makes the link.')); t.on('exit', () => end('No link this time. Check the internet connection, then try again.')); setTimeout(() => { if (tun === t && NET.st === 'wait') { t.kill(); end('Nothing answered. Try again in a minute.'); } }, 40000);
}
const send = (r, n, o, type = 'application/json') => { r.writeHead(n, { 'Content-Type': type + '; charset=utf-8', 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' }); r.end(typeof o === 'string' || Buffer.isBuffer(o) ? o : JSON.stringify(o)); };
async function answer(q, r) {
  const u = new URL(q.url, 'http://x'), f = u.pathname === '/' ? 'index.html' : u.pathname.slice(1);
  if (!f.startsWith('w/')) {
    if (q.method !== 'GET' || !/^[\w-]+\.(js|css|html|png|jpg|ico)$/.test(f) || f === 'host.js' || f === 'alone.js' || !fs.existsSync(path.join(HERE, f))) return send(r, 404, 'Not here', 'text/plain'); const p = path.join(HERE, f), s = fs.statSync(p), tag = `"${s.mtimeMs.toString(36)}-${s.size.toString(36)}${f === 'index.html' ? '-s2' : ''}"`; if (q.headers['if-none-match'] === tag) { r.writeHead(304, { ETag: tag, 'Cache-Control': 'no-cache' }); return r.end(); } const zip = /\bgzip\b/.test(q.headers['accept-encoding'] || ''), old = FILES.get(f + zip); if (old && old.tag === tag) { r.writeHead(200, old.h); return r.end(old.d); } let d = fs.readFileSync(p);
    if (f === 'index.html') d = String(d).replace('</body>', '<script src="together.js"></script><script src="party.js"></script><script src="crowd.js"></script><script src="share.js"></script></body>'); if (zip) d = zlib.gzipSync(d); const h = { 'Content-Type': TYPE[f.split('.').pop()] + '; charset=utf-8', 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff', ETag: tag, ...(zip ? { 'Content-Encoding': 'gzip' } : {}) }; FILES.set(f + zip, { tag, h, d }); r.writeHead(200, h); return r.end(d);
  }
  if (q.method !== 'POST') return send(r, 405, {}); const o = outer(q) ? 1 : 0; if (wrong[o] > 60) return send(r, 429, { err: 'Too many wrong codes. Wait a minute.' }); if (str(q.headers['x-world'], 20).toLowerCase() !== W.code) { wrong[o]++; return send(r, 403, { err: 'code' }); }
  const b = await body(q, 4e6, f === 'w/save' || f === 'w/bugs' ? undefined : plain), K = b.keys && typeof b.keys === 'object' ? b.keys : {};
  if (f === 'w/who') return send(r, 200, { out: o, players: W.players.filter(p => !p.out && (!o || same(K[p.id], keyOf(p)))).map(p => ({ id: p.id, name: p.name, on: on().includes(p) ? 1 : 0 })), t: W.t });
  if (f === 'w/join') {
    let p = who(+b.id); if (p && (p.out || (o && !same(b.key, keyOf(p))))) { wrong[o]++; return send(r, 403, { err: 'That one isn\'t yours. Use the link you were given, or start as somebody new.' }); } if (!p) { const name = str(b.name, 14).replace(/[^A-Za-z]/g, ''); if (name.length < 2) return send(r, 400, { err: 'A name needs at least two letters.' }); if (W.players.some(q => q.name.toLowerCase() === name.toLowerCase())) return send(r, 400, { err: 'Somebody already has that name.' }); if (W.players.length >= 24) return send(r, 400, { err: 'This world is full.' }); p = { id: W.id++, name, ops: 0, ev: [], evId: 0, ...(o ? { net: 1 } : {}) }; W.players.push(p); dirty = true; keep(); console.log(`${name} is new here.`); }
    const tok = crypto.randomBytes(9).toString('hex'); spd = 1; live.set(p.id, { tok, at: Date.now(), me: [], st: '', rx: [], ri: 0, rn: 0, out: o, own: own(q) ? 1 : 0 }); console.log(`${p.name} came in.`); return send(r, 200, { id: p.id, name: p.name, tok, key: keyOf(p), t: W.t, opn: p.ops || 0, skip: skip.id, fxId, fresh: p.fresh || 0, save: get(`save_${p.id}.json`) });
  }
  const p = who(+b.id), L = p && live.get(p.id); if (!L) return send(r, 410, { err: 'gone' }); if (L.tok !== b.tok) return send(r, 409, { err: 'elsewhere' });
  if (f === 'w/sync') return send(r, 200, sync(b, p, L)); if (f === 'w/save') { if (!b.g || typeof b.g !== 'object' || !Array.isArray(b.g.accs)) return send(r, 400, { err: 'not a save' }); if (num((b.g.mp || {}).fresh, 0, 1e15) !== (p.fresh || 0)) return send(r, 409, { err: 'old game' }); put(`save_${p.id}.json`, JSON.stringify(b.g)); const kit = Object.keys({ ...(b.g.know || {}), ...(b.g.mods || {}) }).filter(k => /^\w{2,14}$/.test(k)).slice(0, 80), top = Math.max(0, ...b.g.accs.map(a => a && !a.banned ? num(a.lvl, 0, 99) : 0)); if (String(kit) !== String(p.kit) || top !== p.top) { p.kit = kit; p.top = top; dirty = true; } return send(r, 200, { ok: 1 }); }
  if (f === 'w/again') { again(p); return send(r, 200, { ok: 1 }); }
  if (f === 'w/bugs') { if (!Array.isArray(b.L)) return send(r, 400, {}); put(`bugs_${p.id}.json`, JSON.stringify(b.L.slice(0, 40))); return send(r, 200, { ok: 1 }); }
  if (f === 'w/net') { if (!own(q)) return send(r, 403, {}); L.own = 1; if (b.what === 'on') netOn(); if (b.what === 'off') netOff(); if (b.what === 'out') { const t = W.players.find(p => p.id === +b.who && p.net); if (t) { t.out = t.out ? 0 : 1; t.key = ''; if (t.out) { live.delete(t.id); quit(t); } dirty = true; keep(); } } return send(r, 200, netOf(L)); } return send(r, 404, {});
}
// An empty file called new_game_1 in the world folder starts player 1 over the next time the world opens.
for (const f of fs.readdirSync(DIR)) { const m = /^new_game_(\d+)(\.txt)?$/.exec(f), p = m && who(+m[1]); if (p) { again(p); fs.unlinkSync(path.join(DIR, f)); } }
const srv = http.createServer((q, r) => { answer(q, r).catch(e => { if (!r.headersSent) send(r, 400, { err: 'bad' }); if (!/too big|JSON|aborted/.test(e.message)) console.error(e.message); }); });
srv.on('error', e => { console.error(e.code === 'EADDRINUSE' ? `Something is already using port ${PORT}. Is the shared world already open in another window?` : e.message); process.exit(1); });
srv.listen(PORT, arg('bind', '0.0.0.0'), () => {
  const ip = Object.values(os.networkInterfaces()).flat().filter(a => a && a.family === 'IPv4' && !a.internal && !a.address.startsWith('169.254')).map(a => a.address); keep();
  console.log(`\n  IDLE HANDS, the shared world\n\n  On this PC:         http://localhost:${PORT}/#${W.code}\n${ip.map(a => `  On another PC:      http://${a}:${PORT}/#${W.code}`).join('\n')}\n\n  World code: ${W.code}\n  Leave this window open while anybody plays. Close it to stop. Everything is saved in:\n  ${DIR}\n`);
  if (process.argv.includes('--open')) require('child_process').exec(`start "" "http://localhost:${PORT}/#${W.code}"`);
});
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => { dirty = true; keep(); netOff(); process.exit(0); });
process.on('exit', () => { if (tun) tun.kill(); });
