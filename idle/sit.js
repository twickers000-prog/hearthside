// Idle Hands - sitting down: on stools, benches, sofas and the ground. And what the bell, the whistle and a won roll look like.

// ---------- seats ----------
const SEATS = { stoo: [0], stooR: [0], chB: [0], bnch: [-22, 0, 22], couch: [-15, 15], bench1: [-16, 16], cbench: [-20, 0, 20], table: [-26, 26] }, seatC = {};
// Every seat in a room or in the streets of a zone. f is the way you'd face: toward the nearest table.
function seatsOf(z, x, y) {
  const h = roomAt(z, x, y), key = h ? h.id : z; if (seatC[key]) return seatC[key]; if (!h && !propsOf(z).length) return []; const P = h ? pieces(h) : propsOf(z).filter(p => SEATS[p.t]).map(p => ({ t: p.t, x: p.x, y: p.y })), T = P.filter(p => /^t(round|long|blu|plain)|desk/.test(p.t));
  return seatC[key] = P.filter(p => SEATS[p.t]).flatMap(p => SEATS[p.t].map((d, i) => { const X = p.x + d, t = T.slice().sort((q, r) => Math.hypot(q.x - X, q.y - p.y) - Math.hypot(r.x - X, r.y - p.y))[0]; return { x: X, y: p.y + .4, f: t && Math.abs(t.x - X) > 6 ? t.x > X ? 1 : -1 : i % 2 ? -1 : 1, how: 1 }; }));
}
const seatAt = (a, q) => seatsOf(a.zone, a.x, a.y).filter(s => Math.abs(q.x - s.x) < 13 && q.y < s.y + 5 && q.y > s.y - 24).sort((p, r) => Math.abs(p.x - q.x) - Math.abs(r.x - q.x))[0] || null;
const seatBy = new Map();   // who's on which, so two don't share
function seatOf(p, a) {
  if (p.gear && !p.pid) return p.seat || (p.sit ? { x: p.x, y: p.y, f: p.face || 1, how: 3 } : null); if (p.pid) return p.seat || null; if (p.moving || p.follow || p.foe || p.meet || p.node || p.race || p.trd || p.rv || p.down > 0 || !G.ppl[p.name]) return null;
  const now = performance.now(); for (const s of seatsOf(a.zone, p.x, p.y)) if (Math.abs(s.x - p.x) < 24 && Math.abs(s.y - p.y) < 20) { const k = a.zone + s.x + '_' + s.y, w = seatBy.get(k); if (w && w[0] !== p.id && now - w[1] < 400 || G.accs.some(b => b.seat && b.seat.x === s.x && b.seat.y === s.y)) continue; seatBy.set(k, [p.id, now]); return s; } return null;
}
// /sit: the nearest seat if there's one in reach, the ground if there isn't.
function sitDown(a) { if (a.seat || a.sit) return getUp(a); if (a.combat > 0 || a.ride || a.dead > 0) return; const s = seatAt(a, a) || seatsOf(a.zone, a.x, a.y).filter(s => Math.hypot(s.x - a.x, s.y - a.y) < 46 && !G.accs.some(b => b.seat && b.seat.x === s.x)).sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y))[0]; if (s) a.order = { k: 'sit', x: s.x, y: s.y }; else { a.order = null; a.moving = false; a.sit = 1; a.sitP = [a.x, a.y]; } }
function getUp(a) { a.seat = null; a.sit = 0; }
{ const s0 = stepOrder; stepOrder = (a, dt) => { const o = a.order; if (!o || o.k !== 'sit') return s0(a, dt); const q = freeSpot(a.zone, o.x, o.y + 6); if (moveTo(a, q.x, q.y, dt, 8)) { a.order = null; a.moving = false; const s = seatsOf(a.zone, a.x, a.y).find(s => s.x === o.x && s.y === o.y); if (s && !(a.combat > 0)) { a.seat = { x: s.x, y: s.y, f: s.f, how: 1, ax: a.x, ay: a.y }; a.face = s.f; } } }; }
{ const t0 = tickAcc; tickAcc = (a, dt, dh) => {
  t0(a, dt, dh); if (!a.seat && !a.sit) return; const q = a.seat ? [a.seat.ax, a.seat.ay] : a.sitP || (a.sitP = [a.x, a.y]);
  if (!a.online || a.dead > 0 || a.order || a.trip || a.crafting || a.combat > 0 || a.moving || a.ride || a.hcall || Math.hypot(a.x - q[0], a.y - q[1]) > 3) { if (!a.camp || a.order || a.moving) { getUp(a); a.sitP = null; return; } }
  a.hp = Math.min(maxHp(a), a.hp + maxHp(a) * .03 * dt); if (a.seat) restUp(a, dt * MIN_PER_SEC);
}; }
// People in the inn like a chair.
{ const h0 = inHere; inHere = h => { const S = Math.random() < .7 ? seatsOf(h.z, h.rm.x, h.rm.y1 - 20) : []; if (!S.length) return h0(h); const s = pick(S); return freeSpot(h.z, s.x, s.y + 6); }; }

// ---------- the bell and the whistle ----------
const BLUEW = ['#ffffff', '#cfe8ff', '#8ac0ff', '#4a80e0', '#2a4aa0'];
{ const t0 = tickAcc; tickAcc = (a, dt, dh) => {
  t0(a, dt, dh); if (ui.skip || !a.online || !(a.cast || a.hcall)) { a.fxT = 0; return; } const z = a.zone, o = a.fxT || 0, n = a.fxT = o + dt, each = s => Math.floor(o / s) < Math.floor(n / s) || !o;
  try { if (a.cast) { if (each(.3)) rise(z, a.x, a.y, 20, HOLY, { n: 5 + n * 2 | 0, h: 40 + n * 6, life: 1.1 }); if (each(1.5)) wave(z, a.x, a.y, 46, HOLY, { d: 1, w: 5 }); if (each(1)) flash(z, a.x, a.y - 18, 26 + n * 7, '#ffe08a', .7); } else { if (each(.35)) rise(z, a.x + (a.face || 1) * 20, a.y, 16, BLUEW, { n: 5, h: 30 }); if (each(1)) wave(z, a.x + (a.face || 1) * 20, a.y, 30, BLUEW, { d: .8, w: 4 }); } } catch (e) {}
}; }
listeners.push((k, d) => { if (ui.skip || !d || !d.a) return; const a = d.a; try { if (k === 'belled') { pillar(a.zone, a.x, a.y, 56, HOLY, 1.2); flash(a.zone, a.x, a.y - 18, 110, '#fff0b0', .5); wave(a.zone, a.x, a.y, 90, HOLY, { d: .8, w: 9 }); } if (k === 'mounted') { flash(a.zone, a.x, a.y - 16, 60, '#cfe4ff', .35); smoke(a.zone, a.x, a.y, ['#e8dcc0', '#c8b890', '#a89870'], 14); } } catch (e) {} });

// ---------- rolling for loot ----------
// In a dungeon with other people, what a boss drops is rolled for. Everybody takes a moment to decide, then the numbers come up one at a time. Need beats greed; the highest number wins.
const ROLLT = 60, ROLLN = { need: 'Need', greed: 'Greed', pass: 'Pass' }, ROLLW = { Pike: 'bulward', Staff: 'hexer', Ladle: 'mender', Bow: 'poacher' };
{ const l0 = loot; loot = (a, g) => {
  const F = ZONES[a.zone].inst && !a.bot.on && !ui.skip && !a.rollIn ? followers(a).filter(p => !p.mir) : []; if (!F.length || g.r < 1) return l0(a, g);
  uid(g); (a.rolls = a.rolls || []).push({ g, t: ROLLT, el: 0, F: F.slice(0, 4).map(p => ({ n: p.name, c: p.cls, at: rnd(4, 19) })) }); sysLine(a, `${g.n} dropped. Roll for it.`); beep(660, .07, 'triangle', .1); beep(880, .1, 'triangle', .1, .08);
}; }
// Somebody who would really wear it says Need. A weapon only suits the class it was made for.
const rollFor = (g, c) => { if (TOOL_SKILL[g.slot]) return .3; if (g.slot !== 'w') return 1; if (g.set) return String(g.n).endsWith(SETWORD.w[c]) ? 1 : 0; const w = Object.keys(ROLLW).find(k => String(g.n).split(' of ')[0].endsWith(k)); return !w || ROLLW[w] === c ? 1 : 0; };
function rollMind(q, g) {
  const p = G.ppl[q.n], fit = rollFor(g, q.c); if (!p || !LIVES[q.n]) return Math.random() < .25 * fit ? 'need' : Math.random() < .75 ? 'greed' : 'pass'; if (!fit) return Math.random() < .55 ? 'greed' : 'pass';
  const now = kitOf(q.n).find(k => k.slot === g.slot), up = !TOOL_SKILL[g.slot] && p.lv >= (g.lv || 1) && (!now || g.pow > now.pow * 1.06); return up ? (LIVES[q.n].mood === 'greedy' || p.rel < 60 || Math.random() < .5 ? 'need' : 'greed') : LIVES[q.n].mood === 'greedy' && Math.random() < .2 ? 'need' : Math.random() < .7 ? 'greed' : 'pass';
}
const ROLLSAY = { need: ['oh I need that', 'that\'s an upgrade for me', 'needing, mine is ancient', 'come ON, give me a good number'], won: ['yesss', 'finally', 'ty all', 'my first one of these', 'equipping it RIGHT now'], thx: ['thank you for passing!!', 'you sure? thanks!'], sad: ['gz', 'gz!', 'grats', 'wd', 'of course'] };
function rollGo(a, r) {
  const L = [...r.F, { n: a.name, w: r.me, me: 1 }], IN = L.filter(q => q.w !== 'pass'), top = IN.some(q => q.w === 'need') ? 'need' : 'greed', T = IN.filter(q => q.w === top), N = []; for (const q of T) { let v; do v = ri(1, 100); while (N.includes(v)); N.push(v); q.v = v; }
  r.top = top; r.T = T.sort((p, q) => (p.me ? 1 : 0) - (q.me ? 1 : 0)).map(q => ({ n: q.n, v: q.v, me: q.me })); r.up = 0; r.wait = 1.4;
}
function rollWin(a, r) {
  const W = r.T.slice().sort((p, q) => q.v - p.v)[0]; r.win = W ? W.n : '-'; r.wait = 4.5; if (!W) { sysLine(a, `Everybody passed on ${r.g.n}.`); return; }
  if (W.me) { sysLine(a, `You won ${r.g.n}.`); beep(784, .1, 'triangle', .1); beep(1047, .18, 'triangle', .1, .1); r.won = 1; a.rollIn = 1; try { loot(a, r.g); } finally { a.rollIn = 0; } } else sysLine(a, `${W.n} won ${r.g.n}.`);
  const p = !W.me && G.ppl[W.n]; if (p) { if (r.me === 'pass') addRel(W.n, 6); if (!TOOL_SKILL[r.g.slot] && r.top === 'need') { (p.won = p.won || {})[r.g.slot] = { slot: r.g.slot, r: r.g.r, pow: r.g.pow, n: r.g.n, lv: r.g.lv, set: r.g.set }; delete figCache['pg' + W.n]; } }
  if (ui.skip) return; const o = r.F.filter(q => q.n !== W.n), z = a.zone; if (W.me ? o.length && Math.random() < .6 : 1) setTimeout(() => { if (G) say(z, W.me ? pick(o).n : W.n, pick(ROLLSAY[W.me ? 'sad' : r.me === 'pass' ? 'thx' : 'won'])); }, 1300);
}
function rollTick(a, r, dt) {
  if (!r.F.length || Array.isArray(r.F[0])) r.F = r.F.map(q => Array.isArray(q) ? { n: q[0], c: q[1], at: 1 } : q); r.el = (r.el || 0) + dt; const now = !a.online || a.bot.on || ui.skip;
  if (r.win) { if ((r.wait -= dt) <= 0 || now) a.rolls = a.rolls.filter(q => q !== r); return; }
  if (r.T) { if (now) { r.up = r.T.length; return rollWin(a, r); } if ((r.wait -= dt) > 0) return; if (r.up < r.T.length) { const q = r.T[r.up++]; sysLine(a, `${q.me ? 'You roll' : q.n + ' rolls'} ${ROLLN[r.top].toLowerCase()} for ${r.g.n}: ${q.v}`); beep(420 + q.v * 3, .05, 'triangle', .07); r.wait = r.up < r.T.length ? 1.2 : 1; } else rollWin(a, r); return; }
  for (const q of r.F) if (!q.w && (r.el >= q.at || now)) { q.w = rollMind(q, r.g); if (!now) { sysLine(a, `${q.n} chose ${ROLLN[q.w].toLowerCase()} for ${r.g.n}.`); if (q.w === 'need' && Math.random() < .5) say(a.zone, q.n, pick(ROLLSAY.need)); } }
  if ((r.t -= dt) <= 0 || now) r.me = r.me || 'greed'; if (r.me && r.F.every(q => q.w)) rollGo(a, r);
}
A.roll = x => { const [i, u, w] = x.split(':'), a = acc(i), r = a && (a.rolls || []).find(r => String(r.g.u) === u); if (r && !r.me) { hideTip(); r.me = w; sysLine(a, `You chose ${ROLLN[w].toLowerCase()} for ${r.g.n}.`); } };

// ---------- the end of the run ----------
// Once the last boss is down and the loot is shared out, people say goodbye one at a time and go.
const GGS = ['gg', 'gg all', 'gg! that was clean', 'ggs, ty for the group', 'gg wp', 'good run, thanks all', 'gg. bed time for me', 'ty for the invite, gg', 'gg!! add me if you go again'], GGC = { mender: ['gg, nobody died. mostly', 'gg, you\'re all very welcome'], bulward: ['gg, thanks for the heals', 'gg. my face hurts'], hexer: ['gg, sorry about the fire'], poacher: ['gg! the dog says gg too'] };
function ggGo(a, p) { p.follow = 0; Z[a.zone].npcs = Z[a.zone].npcs.filter(q => q !== p); sysLine(a, `${p.name} left the group.`); emit('ggleft', { a, n: p.name }); }
function ggTick(a, dt) {
  const q = a.gg; if (!q) return; const F = followers(a).filter(p => !p.mir); if (!ZONES[a.zone].inst || !F.length) { a.gg = null; syncPeople(); return; } if (a.combat > 0 || (a.rolls || []).length) { q.t = Math.max(q.t, 3); return; } if ((q.t -= dt) > 0 && !ui.skip) return;
  if (ui.skip) { F.forEach(p => ggGo(a, p)); return; } const p = F.find(p => p.name === q.n); if (p) { ggGo(a, p); q.n = ''; q.t = rnd(.8, 2.2); return; } const w = F[F.length - 1], used = q.u = q.u || [], S = [...GGS, ...(GGC[w.cls] || []), ...(GGC[w.cls] || [])].filter(s => !used.includes(s)), s = pick(S.length ? S : GGS); used.push(s); q.n = w.name; q.t = rnd(2, 3.4); say(a.zone, w.name, s);
}
listeners.push((t, d) => { if (t !== 'raiddone' && !(t === 'kill' && d.boss)) return; const z = t === 'kill' ? d.a.zone : d.id, D = ZONES[z]; if (!D || !D.inst || D.arena || (t === 'kill' && (D.raid || (MOBS[d.type].boss && RBOSS(z).slice(-1)[0] !== d.type)))) return; for (const a of G.accs) if (a.online && a.zone === z && followers(a).length) a.gg = { t: 5 }; });
{ const t0 = tickAcc; tickAcc = (a, dt, dh) => { t0(a, dt, dh); if (a.rolls && a.rolls.length) for (const r of a.rolls.slice()) rollTick(a, r, dt); if (a.gg) ggTick(a, dt); }; }
{ const f0 = findGear; findGear = u => f0(u) || G.accs.flatMap(a => a.rolls || []).map(r => r.g).find(g => String(g.u) === String(u)); }
{ const h0 = hudDraw; hudDraw = (w, id) => {
  h0(w, id); const a = acc(id), L = a && a.online && a.rolls || []; let d = w.gui && w.gui.querySelector('.rolls'); if (!L.length) { if (d) d.remove(); return; } if (!d) { d = document.createElement('div'); d.className = 'rolls'; w.gui.appendChild(d); }
  const chip = (r, n, w, me) => { const q = r.T && r.T.slice(0, r.up).find(q => q.n === n && !!q.me === !!me); return `<span class="rch ${w || ''} ${r.win === n ? 'win' : ''}"><img alt="" src="${me ? figure(a) : facePic(n, (r.F.find(q => q.n === n) || {}).c)}"><b>${me ? 'You' : esc(n)}</b><small>${q ? q.v : w ? ROLLN[w] : 'thinking'}</small></span>`; };
  const key = L.map(r => [r.g.u, r.me, r.up, r.win, r.F.map(q => q.w || '').join('.')].join()).join('|'); if (d._k !== key) { d._k = key; d.innerHTML = L.map(r => `<div class="roll"><div class="rl1"><span class="cell2 r${r.g.r}" data-tip="g:${id}:${r.g.u}">${gearImg(r.g)}</span><span class="rn"><b style="color:${gearCol(r.g)}">${esc(r.g.n)}</b>${r.win ? `<small>${r.win === '-' ? 'Nobody wanted it' : r.won ? 'You won it' : esc(r.win) + ' won it'}</small>` : r.T ? '<small>Rolling</small>' : '<i><u></u></i>'}</span>${r.me ? '' : ['need', 'greed', 'pass'].map(k => btn(ROLLN[k], 'roll', `${id}:${r.g.u}:${k}`, { cls: k === 'need' ? 'pri' : '' })).join('')}</div><div class="rl3">${r.F[0] && r.F[0].n ? r.F.map(q => chip(r, q.n, q.w)).join('') : ''}${chip(r, a.name, r.me, 1)}</div></div>`).join(''); }
  L.forEach((r, i) => { const u = d.children[i] && d.children[i].querySelector('u'); if (u) u.style.width = Math.max(0, r.t) / ROLLT * 100 + '%'; });
}; }
