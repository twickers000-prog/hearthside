// Idle Hands - the Homeward Bell, and the menu you get by right-clicking somebody in Everdusk.

// ---------- the Homeward Bell ----------
// Everyone has one. Six seconds of ringing takes you to the place you call home, and then it has to rest for eight hours.
const BELL = 6, BELLCD = secs(240), bellTime = a => BELL * (bon(a, 'cap_home') ? .5 : 1), bellRest = a => BELLCD * (1 - Math.min(.5, bon(a, 'bellcd'))) * (bon(a, 'cap_home') ? .5 : 1), homeOf = a => a.hs && INNS[a.hs.w] ? a.hs : { z: 'town', n: 'The Dented Ladle', w: '' };
const homeSpot = a => { const h = homeOf(a), p = h.w && GIVERS[h.w] ? giverPos(h.w) : standAt('kitchen'); return { z: h.w && GIVERS[h.w] ? h.z : 'town', x: p.x + (h.w ? 28 : 0), y: p.y + (h.w ? 40 : 0) }; };
function ringBell(a) {
  if (!a.online || a.dead > 0 || a.cast) return; const no = a.bout || a.race ? 'Not in the middle of this.' : ZONES[a.zone].raid ? 'Nobody outside can hear it. Use the door.' : a.combat > 0 ? 'Not while something is hitting you.' : (a.bell || 0) > G.t ? `It has to rest for another ${hrs((a.bell - G.t) / 60)}.` : '';
  if (no) return tell(a, 'Homeward Bell', no); a.order = a.trip = null; a.crafting = null; a.craftQ = 0; a.moving = false; a.cast = { t: 0, x: a.x, y: a.y, hp: a.hp }; emit('bell', { a });
}
{ const t0 = tickAcc; tickAcc = (a, dt, dh) => {
  t0(a, dt, dh); const c = a.cast; if (!c) return; if (!a.online || a.dead > 0) { a.cast = null; return; }
  if (a.order || a.crafting || a.hp < c.hp - 1 || Math.hypot(a.x - c.x, a.y - c.y) > 3) { a.cast = null; if (!a.bot.on) tell(a, 'Homeward Bell', 'You stopped ringing.'); return; }
  if ((c.t += dt) < bellTime(a)) return; a.cast = null; a.bell = G.t + bellRest(a); const h = homeSpot(a), f = a.zone; a.zone = h.z; a.x = h.x; a.y = h.y; a.order = a.trip = null; moveGroup(a, f); emit('zone', { a }); emit('belled', { a });
}; }
const homeRow = (id, who) => { if (who && !INNS[who]) return ''; const a = acc(id), h = homeOf(a), here = (h.w || '') === (who || ''); return `<div class="row hsr"><img class="px" alt="" src="${bellPic()}"><span class="sm">${here ? 'This inn is your home. The Homeward Bell brings you here.' : `Your home is ${esc(h.n)}.`}</span>${here ? '' : btn('Make this inn your home', 'sethome', `${id}:${who || ''}`)}</div>`; };
Object.assign(A, {
  bell: x => { ringBell(acc(x)); },
  sethome: x => { const i = x.indexOf(':'), a = acc(x.slice(0, i)), w = x.slice(i + 1); if (!a) return; if (w && !INNS[w] || a.dead > 0) return; const p = w ? giverPos(w) : standAt('kitchen'); if (a.zone !== (w ? INNS[w][1] : 'town') || dist(a, p) > 90) return tell(a, 'Too far away', 'Go and talk to the innkeeper.'); a.hs = w ? { z: INNS[w][1], w, n: INNS[w][0] } : { z: 'town', w: '', n: 'The Dented Ladle' }; tell(a, `${homeOf(a).n} is your home now`, 'The Homeward Bell will bring you back here.', 'good'); beep(660, .1, 'triangle', .1); beep(990, .2, 'triangle', .08, .1); },
});
{ const r0 = ROOMS.kitchen[1]; ROOMS.kitchen[1] = (a, id) => r0(a, id) + homeRow(id, ''); }
// It sits on the hotbar like anything else you use.
const bellPic = () => { const k = 'plbell'; if (figCache[k]) return figCache[k]; const o = mk(40, 40), g = o.getContext('2d'), h = '#2a5a78', S = [1.8, 1.25, .85, .5, .32].map(f => shade(h, f)); for (let y = 0; y < 20; y++) for (let x = 0; x < 20; x++) { const d = Math.hypot(x - 10, y - 9) / 13 * 4 + ((x + y) % 2 ? .28 : -.1); g.fillStyle = S[Math.max(0, Math.min(4, Math.floor(d)))]; g.fillRect(x * 2, y * 2, 2, 2); }
  const r = (x, y, w, q, c) => { g.fillStyle = c; g.fillRect(x * 2, y * 2, w * 2, q * 2); }, D = '#3a1e08'; [[9, 2, 2], [7, 4, 6], [6, 5, 8], [5, 7, 10], [5, 9, 10], [5, 11, 10], [4, 13, 12], [3, 14, 14], [3, 15, 14]].forEach(([x, y, w]) => r(x - 1, y - 1, w + 2, 4, D)); r(9, 2, 2, 2, '#d8a03a'); [[7, 4, 6, 1], [6, 5, 8, 2], [5, 7, 10, 6], [4, 13, 12, 1], [3, 14, 14, 2]].forEach(([x, y, w, q]) => { r(x, y, w, q, '#f0b83a'); r(x, y, Math.ceil(w * .3), q, '#ffe89a'); r(x + w - Math.ceil(w * .25), y, Math.ceil(w * .25), q, '#a8661a'); }); r(3, 14, 14, 1, '#fff2b8'); r(8, 17, 4, 2, D); r(9, 16, 2, 2, '#ffd76a');
  g.strokeStyle = '#05070a'; g.lineWidth = 2; g.strokeRect(0, 0, 40, 40); g.fillStyle = shade(h, 2.1); g.fillRect(1, 1, 38, 2); g.fillRect(1, 1, 2, 38); return figCache[k] = o.toDataURL(); };
{ const s0 = slotInfo; slotInfo = (a, s) => s === 'home' ? { n: 'Homeward Bell', d: `Ring it for ${bellTime(a)} seconds to go home, to ${esc(homeOf(a).n)}. Talk to an innkeeper to change it`, img: bellPic(), cd: Math.max(0, ((a.bell || 0) - G.t) / MIN_PER_SEC), max: bellRest(a) / MIN_PER_SEC } : s0(a, s); }
{ const u0 = useSlot; useSlot = (a, i) => slotsOf(a)[i] === 'home' ? ringBell(a) : u0(a, i); const f0 = fillBar; fillBar = (a, t) => { f0(a, t); bellBar(a); }; }
function bellBar(a) { if (a.hsb) return; a.hsb = 1; const S = slotsOf(a), j = S.slice(0, 10).lastIndexOf(''); if (!S.includes('home') && j >= 0) S[j] = 'home'; }
{ const h0 = hudDraw; hudDraw = (w, id) => { const a = acc(id); if (a && a.online && !a.hsb) bellBar(a); h0(w, id); }; }

// ---------- right-click ----------
// What you can do with a person: the same list on their body, their name in chat and their frame.
function folkMenu(a, h) {
  if (!a || !h) return null; const head = (n, s) => [`<b>${esc(n)}</b>${s ? `<small>${esc(s)}</small>` : ''}`, 'x', '', true];
  if (h.own) { const b = h.own; if (b === a) { const F = followers(a).length; return [head(a.name, `Level ${a.lvl} ${CLASSES[a.cls].n}`), ['Equipment', 'panel', 'char:' + a.id], ['Ring the Homeward Bell', 'bell', a.id, a.bot.on || (a.bell || 0) > G.t], ...(a.mount ? [[a.ride ? 'Get down' : 'Call your horse', 'horse', a.id, a.bot.on]] : []), ...(F ? [['Leave group', 'ungroup', a.id]] : [])]; }
    return [head(b.name, `Yours. Level ${b.lvl} ${CLASSES[b.cls].n}`), ['Open its window', 'ownwin', b.id], ...(b.bot.steps.length ? [[b.bot.on ? `Stop ${botTag().n}` : `Start ${botTag().n}`, b.bot.on ? 'stop' : 'start', b.id]] : []), ['Call it over here', 'owncome', `${a.id}:${b.id}`, b.bot.on], ['Look over equipment', 'panel', 'char:' + b.id]]; }
  if (h.real) return [head(h.id, 'A real person'), ['Whisper, trade or group up', 'realwin', `${a.id}:${h.real}`]];
  const n = h.id, p = G.ppl[n], X = a.id + ':' + n; if (!p || !LIVES[n]) return null; const near = Z[a.zone].npcs.some(q => q.name === n), mate = followers(a).some(f => f.name === n), g = guildOf(n), O = [head(n, `Level ${p.lv} ${CLASSES[LIVES[n].cls].n}${g ? `, <${g}>` : ''}`), ['Whisper', 'wto', X]];
  if (near) O.push(mate ? ['Remove from group', 'gkick', X] : ['Invite to group', 'invite', X], ['Talk and trade', 'gotalk', X, a.bot.on], ['Inspect', 'insp', X], ['Duel', 'duel', X, a.bot.on], ['Race to the flag', 'race', X, a.bot.on]);
  if (typeof guildMenu === 'function') O.push(...guildMenu(a, n)); O.push([p.fr ? 'Remove friend' : 'Add friend', 'befr', X]); if (near) O.push(null, ['Wave', 'emo', 'wave:' + X], ['Cheer', 'emo', 'cheer:' + X], ['Dance', 'emo', 'dance:' + X]); return O;
}
function gameMenu(x, y, L) { showMenu(x, y, L); const m = $('#ctx'); m.classList.add('gmn'); m.style.left = Math.min(x, innerWidth - m.offsetWidth - 4) + 'px'; m.style.top = Math.min(y, innerHeight - m.offsetHeight - 4) + 'px'; }
{ const s0 = showMenu; showMenu = (x, y, L) => { $('#ctx').classList.remove('gmn'); s0(x, y, L); }; }
const ownAt = (a, p) => G.accs.filter(b => b.online && b.zone === a.zone && Math.abs(b.x - p.x) < 13 && p.y > b.y - 46 && p.y < b.y + 5).sort((q, r) => (q === a) - (r === a))[0];
// Returns true if there was somebody to open a menu for.
function rightClick(w, e) { const [p, h] = w.pick(e), a = p.b; if (!a || !a.online) return true; const own = ownAt(a, p), t = h && h.k === 'talk' ? h : own ? { own } : null, L = folkMenu(a, t); if (!L) return false; if (t.id) a.eye = t.id; gameMenu(e.clientX, e.clientY, L); return true; }
document.addEventListener('contextmenu', e => { const c = e.target.closest && e.target.closest('[data-who]'); if (!c) return; const i = c.dataset.who.indexOf(':'), a = acc(c.dataset.who.slice(0, i)), n = c.dataset.who.slice(i + 1), L = folkMenu(a, n ? { k: 'talk', id: n } : { own: a }); if (L) gameMenu(e.clientX, e.clientY, L); });
Object.assign(A, {
  x: () => {}, horse: x => callHorse(acc(x)), ownwin: x => { openClient(acc(x)); focusWin('cl:' + x); }, realwin: x => { const [i, p] = x.split(':'); if (typeof openReal === 'function') openReal(+i, +p); },
  owncome: x => { const [i, j] = x.split(':'), a = acc(i), b = acc(j); if (walkFar(b, { z: a.zone, x: a.x + 24, y: a.y + 10, n: a.name })) tell(a, `${b.name} is on the way`); },
  gotalk: x => { const i = x.indexOf(':'), a = acc(x.slice(0, i)); a.trip = null; a.order = { k: 'talk', id: x.slice(i + 1) }; },
  gkick: x => { const i = x.indexOf(':'), a = acc(x.slice(0, i)), n = x.slice(i + 1); followers(a).filter(p => p.name === n).forEach(p => { p.follow = 0; }); tell(a, `${n} left your group`); },
});
listeners.push((t, d) => { if (ui.skip) return; if (t === 'bell') [0, .75, 1.5, 2.25, 3, 3.75, 4.5].forEach((s, i) => { beep(i % 2 ? 784 : 1046, .9, 'sine', .06, s); beep(i % 2 ? 1568 : 2093, .4, 'sine', .025, s); }); if (t === 'belled') { beep(523, .3, 'triangle', .08); beep(1046, .6, 'sine', .08, .1); } });
