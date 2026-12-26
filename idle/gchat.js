// Idle Hands - the guild's own chat window, with everything it has said and done lately. Also keeps notices out of the way while you craft. Loads after door.js.
const glAll = () => G.glog || (G.glog = []);
{ const s0 = say; say = (z, who, txt, to, kind) => { s0(z, who, txt, to, kind); if (kind === 'g') { const L = glAll(); L.push([Math.round(G.t), who, txt]); if (L.length > 250) L.splice(0, L.length - 250); } }; }
const glDay = t => clock(t).replace(/,? \d+:\d+.*$/, ''), glNew = (L, f) => { let d = ''; return L.map(q => { const k = glDay(q[0]), h = k !== d ? `<h4>${k}</h4>` : ''; d = k; return h + f(q); }).join(''); };
const openGlog = id => openWin('glog:' + id, { w: 330, title: () => { const g = myGuild(); return g ? `${g.n}   [Y]` : 'Guild chat   [Y]'; }, render: () => {
  const a = acc(id), g = myGuild(); if (!a) return ''; if (!g) return '<p>You\'re not in a guild.</p><p>Maud Tally, the Guild Registrar, is in the Guildhall in Lowmere. She knows them all.</p>'; guildNew(id); const t = ui.tab.gl || 'chat', L = glAll(), on = typeof gOn === 'function' && g.npc ? gOn(g, hourOf()).length : 0;
  const body = t === 'chat' ? glNew(L, ([m, w, x]) => { const me = G.accs.some(b => b.name === w); return `<div class="gm"><time>${hhmm(m)}</time>${me ? `<b>${esc(w)}</b>` : `<a href="#" data-a="wto" data-x="${id}:${esc(w)}" data-who="${id}:${esc(w)}"><b>${esc(w)}</b></a>`}: ${esc(x)}</div>`; }) || '<p>It\'s quiet.</p>' : glNew((g.log || []).slice().reverse(), ([m, x]) => `<div class="ge"><time>${hhmm(m)}</time>${esc(x)}</div>`) || '<p>Nothing has happened yet.</p>';
  setTimeout(() => { const P = panelsOf(id).glog, e = P && P.bd.querySelector('.glgl'); if (!e) return; const n = t + (t === 'chat' ? L.length + ':' + (L.length ? L[L.length - 1][0] : 0) : (g.log || []).length + ':' + ((g.log || [])[0] || [0])[0]); if (P.n !== n && (P.up === undefined || P.up || !String(P.n).startsWith(t))) e.scrollTop = 1e6; P.n = n; if (!e._l) { e._l = 1; e.addEventListener('scroll', () => { P.up = e.scrollHeight - e.scrollTop - e.clientHeight < 40; }); } }, 0);
  return `<div class="tabs">${btn('Chat', 'tab', 'gl:chat', { cls: t === 'chat' ? 'on' : '' })}${btn('Guild log', 'tab', 'gl:log', { cls: t === 'log' ? 'on' : '' })}</div><div class="glgl">${body}</div>${t === 'chat' ? field('gtk', { id: 'gtk' + id, max: 160, label: 'Say something to the guild', enter: 'gtalk' }) : ''}`;
} });
A.glgo = x => openGlog(+x);
A.gtalk = () => { const e = document.activeElement, id = e && /^gtk\d/.test(e.id) ? +e.id.slice(3) : 0, a = acc(id) || hand(), t = mpClean(ui.draft.gtk || '').trim().slice(0, 160); ui.draft.gtk = ''; if (e && e.id === 'gtk' + id) e.value = ''; if (!a || !t || !myGuild()) return; guildSay(a.name, t); if (typeof guildShared === 'function' && guildShared()) guildSend({ a: 'say', who: a.name, txt: t }); guildHears(a, t); };
// Writing /g in the chat box opens the window, so you can see what you said.
{ const s0 = sendLine; sendLine = id => { const g = chanOf(id).k === 'guild', r = s0(id); if (g && !r && myGuild() && !panelsOf(id).glog && glAll().length && G.t - glAll()[glAll().length - 1][0] < 2) openGlog(id); return r; }; }
{ const t0 = togglePanel; togglePanel = (id, k) => k === 'glog' ? panelsOf(id).glog ? closePanel(id, 'glog') : openGlog(id) : t0(id, k); HOT.y = 'glog'; }
MKTIP.gd = 'Your guild: people, gathering, the workshop. Y opens its chat.';

// ---------- crafting in peace ----------
// While you make things, notices go to the chat log and not over the middle of the screen.
{ const c0 = craftOne; craftOne = (a, id) => { a.cfT = G.t; return c0(a, id); }; const t0 = tell; tell = (a, t, b, c) => a && !a.bot.on && (a.crafting || G.t - (a.cfT ?? -99) < 8) ? sysLine(a, b ? `${t}. ${b}` : t) : t0(a, t, b, c); }
function makeSays(k) { const t = ITEMS[k], U = usesOf(k); if (t.slot) { const g = craftedGear(k), s = TOOL_SKILL[g.slot]; return `${SLOT_ALL[g.slot] || ''}. ${s ? `Makes ${SKILLS[s].toLowerCase()} faster.` : statOf(g)}`; } return t.t === 'food' ? `Food. ${mealSay(k)}.` : t.t === 'potion' ? `Potion. ${(POTION[k] || ['Sells well'])[0]}.`.replace('..', '.') : U.length ? `Used for ${U.slice(0, 3).join(', ')}${U.length > 3 ? ' and more' : ''}.` : 'People buy it at the Auction Hall.'; }

// ---------- what you just picked up, as a picture ----------
const fxPics = {}, fxPic = (g, f) => { let im = fxPics[f.it]; if (!im) { im = fxPics[f.it] = new Image(); im.src = itemSrc(f.it); } if (!im.complete || !im.naturalWidth) return; const w = g.measureText(f.txt).width, s = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.drawImage(im, f.x - w / 2 - 17, f.y - 28, 15, 15); g.imageSmoothingEnabled = s; };
