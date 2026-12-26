// Idle Hands - the chat box in Everdusk: one line to type in, like any other online game. Loaded after speak.js. What people make of it is in tongue.js.
// ui.chan[id]: where your next line goes. { k: 'say' | 'guild' | 'party' | 'wh', n: name, real: number of a real person }
ui.chan = {}; CTABS.splice(0, CTABS.length, 'All', 'Trade', 'System');
const CHN = { say: ['Say', '#ffffff'], guild: ['Guild', '#5cf05c'], party: ['Party', '#8fb4ff'], wh: ['To', '#ff9cf4'], cmd: ['', '#e2cf98'] };
const chanOf = id => ui.chan[id] || (ui.chan[id] = { k: 'say' }), sayBox = id => { const w = wins['cl:' + id]; return w && w.G && w.G.cin.querySelector('.gsay'); };
// Anybody you could mean by a name, however you spell it.
function whoIs(a, t) { const q = String(t).toLowerCase(), L = [...(typeof mpOthers === 'function' ? mpOthers().flatMap(p => p.me.map(c => c.n)) : []), ...Z[a.zone].npcs.map(p => p.name), ...Object.keys(G.ppl), ...G.accs.map(b => b.name)]; return L.find(n => n.toLowerCase() === q) || (q.length > 2 && L.find(n => n.toLowerCase().startsWith(q))) || ''; }
const lastFrom = a => { const m = G.chat.filter(m => m.to === a.id && m.kind === 'w').pop(); return m ? m.who : ''; };
function setChan(id, k, n) { const r = n && realOf(n); ui.chan[id] = { k, n: n || '', real: r ? r.id : 0 }; ui.idea = 0; dressBox(id); }
function dressBox(id) {
  const s = sayBox(id), c = chanOf(id); if (!s) return; const l = s.previousElementSibling, live = s.closest('.cin').contains(document.activeElement) || s.value, [t, col] = s.value.startsWith('/') ? CHN.cmd : CHN[c.k];
  const L = !live ? '' : c.k === 'wh' ? `To ${c.n}:` : t && t + ':'; if (l.textContent !== L) l.textContent = L; l.hidden = !L; l.style.color = s.style.color = live ? col : ''; const ph = live ? c.k === 'wh' && !c.real ? 'Write anything. Tab for ideas' : '' : 'Press Enter to talk'; if (s.placeholder !== ph) s.placeholder = ph;
}
// "/g " turns the line green the moment you've typed it, and so on.
function readChan(id) {
  const s = sayBox(id), a = acc(id), v = s.value; let m; const cut = r => { s.value = ui.draft.gsay = r; };
  if (/^\/(s|say) /i.test(v)) { cut(''); return setChan(id, 'say'); } if (/^\/(g|guild|gu|o) /i.test(v)) { if (!myGuild()) { cut(''); sysLine(a, 'You are not in a guild.'); return setChan(id, 'say'); } cut(v.replace(/^\/\w+ /, '')); setChan(id, 'guild'); return; }
  if (/^\/(p|party) /i.test(v)) { cut(v.replace(/^\/\w+ /, '')); return setChan(id, 'party'); } if (/^\/(r|reply) /i.test(v)) { const n = lastFrom(a); cut(v.replace(/^\/\w+ /, '')); if (!n) return sysLine(a, 'Nobody has whispered you yet.'); return setChan(id, 'wh', n); }
  if ((m = /^\/(w|whisper|t|tell) (\S+) /i.exec(v))) { const n = whoIs(a, m[2]); cut(v.slice(m[0].length)); if (!n || n === a.name) return sysLine(a, n ? 'You mutter to yourself.' : `Nobody called ${m[2]} is playing.`); return setChan(id, 'wh', n); } dressBox(id);
}
const SHELP = ['/s to say something out loud', '/w name to whisper, /r to answer the last whisper', '/g to your guild, /p to your group', '/wave, /cheer, /dance, /sit, /bow, /laugh', '/invite, /trade, /inspect, /duel and /friend with a name, or whoever you clicked', '/roll, /who, /played', '/camp to log out'];
const DOES = { bow: 'bows', laugh: 'laughs', cry: 'cries', clap: 'claps', sleep: 'falls asleep on the spot', point: 'points', shrug: 'shrugs', sing: 'sings, more or less', yawn: 'yawns', salute: 'salutes', nod: 'nods', hug: 'needs a hug' };
function slashDo(a, t) {
  const m = /^\/(\S+)\s*(.*)$/.exec(t); if (!m) return; const c = m[1].toLowerCase(), r = m[2].trim(), id = a.id, tar = r ? whoIs(a, r) : a.eye || '', X = id + ':' + tar, need = () => tar ? 1 : (sysLine(a, 'Click somebody first, or write their name.'), 0);
  if (c === 'help' || c === '?') return SHELP.forEach(l => sysLine(a, l)); if (EMOTES[c]) return c === 'sit' && typeof sitDown === 'function' ? sitDown(a) : emote(a, tar || 'nobody', c); if (DOES[c]) return say(a.zone, a.name, `* ${DOES[c]}${tar && ['bow', 'laugh', 'point', 'clap', 'salute', 'nod'].includes(c) ? ' at ' + tar : ''} *`); if (c === 'me' || c === 'e' || c === 'em') return r && say(a.zone, a.name, `* ${mpClean(r)} *`);
  if (c === 'camp' || c === 'logout' || c === 'quit' || c === 'exit') return typeof campNow === 'function' ? campNow(a) : A.logout(id); if (c === 'roll' || c === 'random' || c === 'rand') { const n = clamp(+r || 100, 2, 1e6); return say(a.zone, a.name, `* rolls ${ri(1, n)} (1-${n}) *`); }
  if (c === 'who') { const L = Z[a.zone].npcs.filter(p => G.ppl[p.name]).slice(0, 12); sysLine(a, `${ZONES[a.zone].n}: ${L.map(p => `${p.name} ${lvOf(p)}`).join(', ') || 'nobody'}`); return; } if (c === 'played' || c === 'time') return sysLine(a, `${clock(G.t)}. ${a.name} has been played for ${hrs(Math.max(1, G.t - (a.born || 0)) / 60)}.`);
  const D = { invite: 'invite', inv: 'invite', trade: 'gotalk', inspect: 'insp', ins: 'insp', duel: 'duel', friend: 'befr', race: 'race' }[c]; if (D) { if (!need()) return; const g = realOf(tar); if (g) return c === 'trade' ? A.trreal && A.trreal(`${id}:${g.id}`) : openReal(id, g.id); return A[D](X); } sysLine(a, `There is no command called /${c}. Write /help to see them.`);
}
const mpClean = t => typeof mpText === 'function' ? mpText(t) : String(t).replace(/[<>]/g, '');
function sendLine(id) {
  const a = acc(id), s = sayBox(id), t = mpClean(s ? s.value : '').trim().slice(0, 160), c = chanOf(id); if (s) s.value = ''; ui.draft.gsay = ''; if (!a || !a.online || !t) return; (ui.said = ui.said || []).unshift(t); ui.said.length = Math.min(20, ui.said.length); if (t[0] === '/') { if (/^\/(r|reply|g|guild|p|party|s|say)$/i.test(t)) { s.value = t + ' '; readChan(id); return 1; } return slashDo(a, t); }
  if (c.k === 'guild') { if (!myGuild()) return sysLine(a, 'You are not in a guild.'); guildSay(a.name, t); if (typeof guildShared === 'function' && guildShared()) guildSend({ a: 'say', who: a.name, txt: t }); return guildHears(a, t); }
  if (c.k === 'party') { const R = typeof mates2 === 'function' ? mates2() : []; if (!R.length && !followers(a).length) return sysLine(a, 'You are not in a group.'); say(a.zone, a.name, t, a.id, 'p'); R.forEach(p => mpDo('wh', { to: p.id, txt: t, ch: a.name, p: 1 })); return groupHears(a, t); }
  if (c.k === 'wh') { if (!c.real) return whisperTo(a, c.n, t); G.mp.say = G.mp.say || {}; (G.mp.say[c.real] = G.mp.say[c.real] || []).push([1, t, G.t]); if (MP.new) delete MP.new[c.real]; talkTo = c.n; say(a.zone, a.name, `(to ${c.n}) ${t}`, a.id, 'r'); talkTo = ''; return mpDo('wh', { to: c.real, txt: t, ch: a.name }); }
  speakUp(a, t); if (typeof MP !== 'undefined' && MP.fx) MP.fx.push(['c', a.zone, a.name, t]);
}
const guildHears = (a, t) => { const g = myGuild(), L = g ? gOn(g, hourOf()).filter(n => G.ppl[n]) : [], M = meaning(t); if (!L.length || !(M.hi || M.q || M.thx || M.bye || M.lol || Math.random() < .35)) return; const n = pick(L); gLater(1, n, M.hi ? pick([`hey ${a.name}`, 'hi!', 'o/']) : /\b(group|party|lfg|dungeon|raid|help)\b/.test(M.s) ? pick(['ring the bell on the guild page, I\'ll come', 'give me ten minutes']) : M.thx ? pick(['any time', 'np']) : M.bye ? pick(['night!', 'see you tomorrow']) : M.lol ? 'lol' : M.q ? pick(['no idea, ask Osk', 'I think it\'s in the gorge', 'good question']) : pick(['haha', 'true', 'nice', 'gz'])); };
sysTo = (a, t) => sysLine(a, t);

// ---------- the box ----------
setTimeout(() => {
  const h0 = hudInit; hudInit = (w, id) => {
    h0(w, id); w.G.cin.innerHTML = `<label class="chl" hidden></label><input class="gsay" data-c="draft" data-x="gsay" maxlength="160" placeholder="Press Enter to talk" aria-label="Talk" autocomplete="off" spellcheck="false">`; const s = w.G.cin.querySelector('.gsay');
    s.addEventListener('input', () => readChan(id)); s.addEventListener('focus', () => dressBox(id)); s.addEventListener('blur', () => setTimeout(() => dressBox(id), 0));
    s.addEventListener('keydown', e => {
      e.stopPropagation(); const c = chanOf(id), a = acc(id); if (e.key === 'Enter') { const stay = sendLine(id); if (!stay) s.blur(); refresh(); if (w.G.cl) w.G.cl.scrollTop = 1e6; } else if (e.key === 'Escape') { s.value = ui.draft.gsay = ''; if (c.k === 'wh') setChan(id, chTab(id) === 'Guild' ? 'guild' : 'say'); s.blur(); }
      else if (e.key === 'Tab') { e.preventDefault(); if (c.k !== 'wh' || c.real) return; const L = ideasFor(a, c.n); if (!L.length) return; s.value = ui.draft.gsay = L[(ui.idea || 0) % L.length]; ui.idea = (ui.idea || 0) + 1; dressBox(id); }
      else if (e.key === 'ArrowUp' && !s.value && (ui.said || []).length) { e.preventDefault(); s.value = ui.draft.gsay = ui.said[0]; readChan(id); }
    });
  };
}, 0);
// Turns the box towards somebody and puts the cursor in it. Nobody named: whoever whispered last.
speakTo = (id, n) => { const a = acc(id); if (!a || !a.online) return; if (!wins['cl:' + id]) openClient(a); n = n || lastFrom(a); if (!n) return sysLine(a, 'Nobody has whispered you yet.'); setChan(id, 'wh', n); const s = sayBox(id); if (s) setTimeout(() => { s.focus(); dressBox(id); }, 0); };
openWhispers = (id, who) => speakTo(+id, who); answerBar = () => '';
Object.assign(A, { wmenu: x => speakTo(+x), whopen: x => { const [i, ...r] = String(x).split(':'); speakTo(+i, r.join(':')); }, wto: x => { const [a, n] = two(x); if (a && n !== a.name) speakTo(a.id, n); }, ansx: () => 0 });
{ const c0 = A.ctab; A.ctab = x => { const [i, t] = x.split(':'); c0(x); if (t === 'Guild') { if (myGuild()) setChan(+i, 'guild'); } else if (chanOf(+i).k === 'guild') setChan(+i, 'say'); }; }

// ---------- the lines ----------
const gLook = {}, guildNew = id => { if (panelsOf(id).glog) { gLook[id] = G.t; return 0; } if (gLook[id] === undefined) gLook[id] = G.t; return G.chat.filter(m => m.kind === 'g' && m.t > gLook[id] && !G.accs.some(a => a.name === m.who)).length; };
chatLines = (a, tab) => {
  const all = G.chat.filter(m => m.to === a.id || (!m.to && (m.zone === a.zone || m.kind === 'g'))), sys = sysLog[a.id] || [], pr = m => /^[wrp]$/.test(m.kind || ''), L = tab === 'Guild' ? all.filter(m => m.kind === 'g') : tab === 'System' ? sys : tab === 'Trade' ? all.filter(m => !pr(m) && m.kind !== 'g' && isTrade(m.txt)) : [...all.filter(m => m.kind !== 'g'), ...sys].sort((p, q) => p.t - q.t);
  const nm = (n, me) => me ? `<b style="color:${nameCol(n)}">${esc(n)}</b>` : `<a href="#" style="color:${nameCol(n)}" data-a="wto" data-x="${a.id}:${esc(n)}" data-who="${a.id}:${esc(n)}" title="Click to whisper">${esc(n)}</a>`;
  let h = L.slice(-50).map(m => {
    if (m.sys) return `<div class="c-s">${esc(m.txt)}</div>`; const own = m.who === a.name, emo = /^\* (.*) \*$/.exec(m.txt); if (m.kind === 'r') { const q = /^\(to ([^)]*)\) ([^]*)$/.exec(m.txt); return `<div class="c-w">${q ? `To ${nm(q[1])}: ${esc(q[2])}` : `You: ${esc(m.txt)}`}</div>`; }
    if (m.kind === 'w') return `<div class="c-w">${nm(m.who)} whispers: ${esc(m.txt)}</div>`; if (emo) return `<div class="c-e">${nm(m.who, own)} ${esc(emo[1])}</div>`; const c = m.kind === 'g' ? 'g' : m.kind === 'p' ? 'p' : isTrade(m.txt) ? 't' : 'x'; return `<div class="c-${c}">${nm(m.who, own)}: ${esc(m.txt)}</div>`;
  }).join('') || `<div class="c-s">${tab === 'Guild' ? myGuild() ? 'It\'s quiet.' : 'You are not in a guild. Dame Orla at the Guildhall knows them all.' : 'Nothing here yet.'}</div>`;
  if (tab === 'All' && typeof PT !== 'undefined') h += PT.inv.map(i => mpMan(i)).filter(Boolean).map(p => `<div class="c-p">${esc(p.name)} invites you to a group. <a href="#" class="rpy" data-a="gyes" data-x="${p.id}">Join</a> <a href="#" class="rpy" data-a="gno" data-x="${p.id}">Not now</a></div>`).join(''); return h;
};
// A quiet word in the log the first time somebody whispers you.
listeners.push((t, d) => { if (t === 'whisper' && d.a && !G.flags.whhint && !d.a.bot.on && !ui.skip) { G.flags.whhint = 1; sysLine(d.a, 'Write /r and then your answer to reply.'); } });

// ---------- left click: who is that? ----------
Object.assign(ART, { soc: p => { p.disc(5, 5, 2, '#f0c8a0'); p.disc(11, 5, 2, '#d8a070'); p.rows(2, 9, [[1, 5], [0, 7], [0, 7], [0, 7]], '#4a7ab8'); p.rows(8, 9, [[1, 5], [0, 7], [0, 7], [0, 7]], '#b04a3a'); }, cal: p => { p.r(2, 3, 12, 11, '#f4ecd8'); p.r(2, 3, 12, 3, '#b03a2a'); p.r(4, 1, 2, 3, '#8a8a92'); p.r(10, 1, 2, 3, '#8a8a92'); for (const [x, y] of [[4, 8], [7, 8], [10, 8], [4, 11], [7, 11]]) p.r(x, y, 2, 2, '#8a7a6a'); p.r(10, 11, 2, 2, '#b03a2a'); } });
document.documentElement.style.setProperty('--i-cal', `url(${art('cal', '#fff')})`);
const eyeOn = a => { const n = a.eye; if (!n) return null; const g = realOf(n); if (g) return { n, real: g.id, c: g.me.find(c => c.n === n) }; const p = Z[a.zone].npcs.find(p => p.name === n); return p && dist(p, a) < 620 ? { n, p } : null; };
{ const t0 = targetFrame; targetFrame = a => {
  const h = t0(a); if (h) return h; const E = eyeOn(a); if (!E) return ''; const n = E.n, L = LIVES[n], P = G.ppl[n], cls = E.c ? E.c.c : L ? L.cls : E.p.cls, C = CLASSES[cls], lv = E.c ? E.c.l : P ? P.lv : lvOf(E.p), gd = E.real ? '' : guildOf(n), rel = P ? P.rel : 0; if (!C) return '';
  const pic = E.real ? facePic('r' + n, cls) : facePic(n, cls), hp = E.p && E.p.hp !== undefined && E.p.follow ? clamp(E.p.hp / npcMax(E.p) * 100, 0, 100) : 100;
  return `<img alt="" src="${pic}"><div><b>${esc(n)}</b><div class="hb"><i style="width:${hp.toFixed(0)}%;background:${rel < -20 ? '#a83a2a' : '#2f8a4a'}"></i><s>${E.real ? 'A real person' : rel < -20 ? 'Doesn\'t like you' : P && P.fr ? 'Friend' : rel > 45 ? 'Likes you' : ''}</s></div><small>Level ${lv} ${C.n}${gd ? `<br>&lt;${esc(gd)}&gt;` : ''}</small></div><button data-a="untarget" data-x="${a.id}" aria-label="Clear target">x</button>`;
}; }
{ const u0 = A.untarget; A.untarget = x => { u0(x); acc(x).eye = ''; }; }
// Their picture answers to a right click too.
{ const h0 = hudDraw; hudDraw = (w, id) => {
  h0(w, id); const a = acc(id), E = w.G, H = w.gui; if (!E) return; const f = E.tg.firstElementChild; if (f && a && a.online) { const o = a.order, n = o && o.k === 'talk' ? o.id : !o || !['mob', 'giver', 'spot', 'node'].includes(o.k) ? a.eye : ''; if (n) f.dataset.who = id + ':' + n; else delete f.dataset.who; }
  const S = w.stage, k = clamp(Math.min(S.clientWidth / 760, S.clientHeight / 460), .4, 1), z = k > .99 ? '' : k.toFixed(3); if (H.style.zoom !== z) H.style.zoom = z; H.classList.toggle('tiny', k < .56); dressBox(id);
  // The quest list starts where the little map ends, and stops above the buttons.
  const M = E.mc.closest('.g-mm'), top = (M.offsetHeight ? M.offsetTop + M.offsetHeight : 0) + 10; if (E.qt._t !== top) { E.qt._t = top; E.qt.style.top = top + 'px'; } const mh = Math.max(40, H.clientHeight - top - (H.clientHeight - E.mn.offsetTop) - 16); if (E.qt._m !== mh) { E.qt._m = mh; E.qt.style.maxHeight = mh + 'px'; }
}; }
