// Idle Hands - playing alone. The same files as the shared world, but only for this PC: every game is a file in the "single" folder, and nothing runs when you don't play.
// host.js starts this with --solo. It stops by itself a while after the game was closed.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; }, PORT = +arg('port', 8803), HERE = __dirname, DIR = path.resolve(arg('dir', path.join(HERE, 'single'))), WORLD = path.resolve(arg('world', path.join(HERE, 'world')));
fs.mkdirSync(DIR, { recursive: true });
const put = (f, s) => { const p = path.join(DIR, f), t = p + '.new', h = fs.openSync(t, 'w'); try { fs.writeFileSync(h, s); try { fs.fsyncSync(h); } catch (e) { /* some drives can't */ } } finally { fs.closeSync(h); } if (fs.existsSync(p)) fs.copyFileSync(p, p + '.old'); fs.renameSync(t, p); };
const read = (d, f) => { for (const q of [f, f + '.old']) try { const j = JSON.parse(fs.readFileSync(path.join(d, q), 'utf8')); if (j && Array.isArray(j.accs)) return j; } catch (e) { /* try the older copy */ } return null; };
const file = id => `game_${id}.json`, ids = () => [...new Set(fs.readdirSync(DIR).map(f => /^game_(\d+)\.json(\.old)?$/.exec(f)).filter(Boolean).map(m => +m[1]))].sort((a, b) => a - b), tok = new Map(); let seen = Date.now();
const look = g => ({ t: g.t, off: g.off || 0, usd: Math.round(+g.usd || 0), who: g.accs.filter(a => a && !a.banned).map(a => [String(a.name).slice(0, 14), +a.lvl || 1]).slice(0, 6), me: g.own && g.own.n ? String(g.own.n).slice(0, 20) : '' });
const slots = () => ids().map(id => { const g = read(DIR, file(id)); if (!g) return { id, bad: 1 }; let at = 0; try { at = fs.statSync(path.join(DIR, file(id))).mtimeMs; } catch (e) { /* only the older copy is there */ } return { id, at, ...look(g) }; }).sort((a, b) => (b.at || 0) - (a.at || 0));
const world = () => { try { return JSON.parse(fs.readFileSync(path.join(WORLD, 'world.json'), 'utf8')); } catch (e) { return null; } }, others = () => { const W = world(); return !W ? [] : W.players.map(p => { const g = read(WORLD, `save_${p.id}.json`); return g && { id: p.id, name: p.name, ...look(g) }; }).filter(Boolean); };
// A copy of somebody's game from the shared world, without what only makes sense there. The one in the shared world stays as it is.
function bring(from) {
  const W = world(), g = W && read(WORLD, `save_${from}.json`); if (!g) return null; const real = k => /^r\d+$/.test(k); delete g.mp;
  for (const box of ['msgs', 'unread', 'open', 'typing']) if (g[box]) for (const k of Object.keys(g[box])) if (real(k)) delete g[box][k];
  if (W.gs) { const S = JSON.parse(JSON.stringify(W.gs)), me = S.gds.find(q => q.hh[from]); for (const q of S.gds) { const h = q === me ? q.hh[from] : null; q.hh = {}; if (h) { q.hh[0] = h; if (!q.npc) h.rk = 3; } if (q.goal && q.goal.part) q.goal.part = {}; } S.gds = S.gds.filter(q => q.npc || q === me); for (const n in S.gof) if (!S.gds.some(q => q.id === S.gof[n])) delete S.gof[n]; g.gs = S; }
  for (const a of g.accs) { a.online = false; if (a.bot) a.bot.on = false; } return g;
}
const TYPE = { js: 'text/javascript', css: 'text/css', html: 'text/html', png: 'image/png', jpg: 'image/jpeg', ico: 'image/x-icon' };
const send = (r, n, o, type = 'application/json') => { r.writeHead(n, { 'Content-Type': type + '; charset=utf-8', 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' }); r.end(typeof o === 'string' || Buffer.isBuffer(o) ? o : JSON.stringify(o)); };
const body = q => new Promise((ok, no) => { const c = []; let n = 0; q.on('data', d => { n += d.length; if (n > 8e6) { no(new Error('too big')); q.destroy(); } else c.push(d); }); q.on('end', () => { try { ok(JSON.parse(Buffer.concat(c).toString('utf8') || '{}')); } catch (e) { no(e); } }); q.on('error', no); });
async function answer(q, r) {
  if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(q.headers.host || '')) return send(r, 403, 'Only on this PC', 'text/plain'); seen = Date.now();
  const u = new URL(q.url, 'http://x'), f = u.pathname === '/' ? 'index.html' : u.pathname.slice(1);
  if (!f.startsWith('s/')) {
    if (q.method !== 'GET' || !/^[\w-]+\.(js|css|html|png|jpg|ico)$/.test(f) || f === 'host.js' || f === 'alone.js' || !fs.existsSync(path.join(HERE, f))) return send(r, 404, 'Not here', 'text/plain');
    const d = fs.readFileSync(path.join(HERE, f)); return send(r, 200, f === 'index.html' ? String(d).replace('</body>', '<script src="single.js"></script></body>') : d, TYPE[f.split('.').pop()]);
  }
  // The header is something another website can't send along, so only the game itself gets an answer here.
  if (q.method !== 'POST' || q.headers['x-solo'] !== '1') return send(r, 405, {}); const b = await body(q), id = Math.floor(+b.id) || 0;
  if (f === 's/list') return send(r, 200, { games: slots(), world: others() });
  const sit = (id, g) => { const t = crypto.randomBytes(9).toString('hex'); tok.set(id, t); return send(r, 200, { id, tok: t, save: g }); }, next = () => Math.max(0, ...ids(), ...tok.keys()) + 1;
  if (f === 's/new') return ids().length >= 12 ? send(r, 400, { err: 'Twelve games is the most there is room for. Put one away first.' }) : sit(next(), null);
  if (f === 's/bring') { const g = bring(id); if (!g) return send(r, 404, { err: 'That game could not be read.' }); const n = next(); put(file(n), JSON.stringify(g)); return sit(n, g); }
  if (f === 's/bye') { send(r, 200, { ok: 1 }); return setTimeout(() => process.exit(0), 150); }
  if (f === 's/load') { const g = read(DIR, file(id)); return g ? sit(id, g) : send(r, 404, { err: 'That game could not be read.' }); }
  // Put away, not deleted.
  if (f === 's/drop') { const away = path.join(DIR, 'put away'); fs.mkdirSync(away, { recursive: true }); const at = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-'); for (const e of ['', '.old']) if (fs.existsSync(path.join(DIR, file(id) + e))) fs.renameSync(path.join(DIR, file(id) + e), path.join(away, `game_${id}_${at}.json${e}`)); tok.delete(id); return send(r, 200, { games: slots(), world: others() }); }
  if (tok.get(id) !== b.tok) return send(r, 409, { err: 'elsewhere' });
  if (f === 's/save') { if (!b.g || typeof b.g !== 'object' || !Array.isArray(b.g.accs)) return send(r, 400, { err: 'not a save' }); put(file(id), JSON.stringify(b.g)); return send(r, 200, { ok: 1 }); }
  if (f === 's/bugs') { if (!Array.isArray(b.L)) return send(r, 400, {}); put('bugs_0.json', JSON.stringify(b.L.slice(0, 40))); return send(r, 200, { ok: 1 }); }
  return send(r, 404, {});
}
const srv = http.createServer((q, r) => { answer(q, r).catch(e => { if (!r.headersSent) send(r, 400, { err: 'bad' }); }); });
srv.on('error', e => { console.error(e.code === 'EADDRINUSE' ? `Something is already using port ${PORT}.` : e.message); process.exit(1); });
srv.listen(PORT, '127.0.0.1', () => console.log(`\n  IDLE HANDS, alone\n\n  http://localhost:${PORT}/\n\n  Your games are saved in ${DIR}\n`));
let was = Date.now(); setInterval(() => { const n = Date.now(); if (n - was > 90000) seen = n; was = n; if (n - seen > 15 * 60000) process.exit(0); }, 30000);   // the PC was asleep: give the page time to come back
