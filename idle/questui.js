// Idle Hands - what quests look like: the page somebody hands you, the log, the tracker, and things to find in the world.
ui.gq = {}; ui.lq = {}; ui.rw = {};
const goalLine = (a, id, i) => {
  const dark = L => typeof NTMOB === 'object' && NTMOB[L[0]] ? ' (after dark)' : '';
  const [k, w, n, name] = goalsOf(id)[i], c = goalHas(a, id, i), L = [].concat(w); if (k === 'talk') return `Speak to ${w}`; if (k === 'go') return `Go to ${ZONES[w].n}`; if (k === 'do') return `${DOTXT[w]}: ${c}/${n}`;
  return k === 'look' ? `${LOOKS[w].n}: ${c}/${n}` : k === 'drop' ? `${name}: ${c}/${n}${dark(L)}` : k === 'kill' ? `${L.map(m => MOBS[m].n).join(' or ')}: ${c}/${n}${dark(L)}` : `${ITEMS[w].n}: ${c}/${n}`;
};
const goalWhere = g => { const [k, w] = g, L = [].concat(w); if (k === 'talk') return ZONES[GIVERS[w][0]].n; if (k === 'look') return ZONES[LOOKS[w].z].n; if (k === 'drop' || k === 'kill') { const m = L[0], z = zoneWith('mobs', m); return (k === 'drop' ? `carried by ${MOBS[m].n}, ` : '') + (z ? ZONES[z].n : MOBS[m].wb ? ZONES[MOBS[m].wb].n : ''); } if (k === 'get') { const n = gatherNode(w), z = n && zoneWith('nodes', n); return z ? ZONES[z].n : ''; } return ''; };
goalText = (a, id) => { const L = goalsOf(id).map((g, i) => goalDone(a, id, i) ? '' : goalLine(a, id, i)).filter(Boolean); return L.join(', ') || 'Done'; };

// ---------- one page ----------
const WAITING = ['"Not yet? Take your time."', '"I can wait. I\'m good at it."', '"How is it going? ...That well."', '"Come back when it\'s done. Or come back anyway."'];
const rwCell = (a, g, x, on, live) => `<${live ? 'button data-a="qpick" data-x="' + x + '"' : 'span'} class="rwc r${g.r} ${on ? 'on' : ''}" data-tip="q:${x}">${gearImg(g)}<b style="color:${['#5a5048', '#2c7a2c', '#2458b0', '#7a34a8'][g.r]}">${esc(g.n)}</b></${live ? 'button' : 'span'}>`;
function questPage(a, id, live) {
  const q = QUESTS[id], had = a.q[id] !== undefined, done = had && qDone(a, id), R = qRewards(a, id), [col, hint] = qHard(a, q.lv), pk = ui.rw[a.id + ':' + id];
  return `<div class="qpg"><h2>${esc(q.n)}</h2><p class="qlv" style="color:${col}">Level ${q.lv}. ${hint}.${goalsOf(id).some(g => g[0] === 'kill' && MOBS[[].concat(g[1])[0]].elite) ? ' <b>For a group</b>' : ''}</p><p>${esc(done && live ? q.e : q.t)}</p>
  ${done && live ? '' : `<h3>What to do</h3><ul>${goalsOf(id).map((g, i) => { const d = had && goalDone(a, id, i), w = goalWhere(g); return `<li class="${d ? 'dn' : ''}">${esc(had ? goalLine(a, id, i) : goalLine({ q: {} }, id, i).replace(/: 0\/(\d+)$/, ': $1'))}${w ? `<small>${esc(w)}</small>` : ''}</li>`; }).join('')}<li class="${done ? 'nx' : ''}">${done ? '' : 'Then '}${done ? 'R' : 'r'}eturn to ${esc(endOf(id))}<small>${ZONES[(GIVERS[endOf(id)] || [q.z])[0]].n}</small></li></ul>`}
  <h3>${done && live && R.length ? 'Choose your reward' : 'Reward'}</h3>${R.length ? `<div class="rws">${R.map((g, i) => rwCell(a, g, `${a.id}:${id}:${i}`, pk === i, done && live)).join('')}</div>` : ''}<p class="rwl">${R.length ? 'And ' : ''}<b>${gld(q.gold)}</b>, <b>${fmt(live && a ? questXp(a, q) : q.xp)}</b> experience</p></div>`;
}
{ const t0 = tipHtml; tipHtml = x => { if (!x.startsWith('q:')) return t0(x); const [, i, id, n] = x.split(':'), a = acc(i), g = a && QUESTS[id] && qRewards(a, id)[+n]; return g ? gearTip(a, g, '') : ''; }; }

// ---------- somebody with something to ask ----------
const qMarkOf = (a, id) => qDone(a, id) ? '<i class="qm">?</i>' : a.q[id] !== undefined ? '<i class="qm g">?</i>' : '<i class="qm">!</i>';
openGiver = (id, who) => {
  const a0 = acc(id), L0 = giverQuests(a0, who).filter(q => a0.q[q] === undefined || qDone(a0, q)); ui.gq[id] = L0.length === 1 && !giverExtra(id, who) ? L0[0] : ''; closeWin('npc:' + id);
  openWin('npc:' + id, { ic: 'everdusk', w: 344, h: 400, title: () => who, render: () => {
    const a = acc(id); if (!a) return ''; const L = giverQuests(a, who).sort((p, q) => qDone(a, q) - qDone(a, p) || QUESTS[p].lv - QUESTS[q].lv), q = L.includes(ui.gq[id]) ? ui.gq[id] : '', head = `<div class="row bhd"><img class="px kpf" alt="" src="${giverPic(who)}"><span><b>${who}</b><small>&lt;${TITLES[who] || 'Townsfolk'}&gt;</small></span></div>`;
    if (q) { const had = a.q[q] !== undefined, done = had && qDone(a, q), R = qRewards(a, q).length, full = !had && Object.keys(a.q).length >= QCAP; return `${head}${questPage(a, q, true)}${full ? `<p class="warn">Your quest log is full. ${QCAP} is the most you can carry.</p>` : ''}<div class="row qbt">${done ? btn('Complete quest', 'qturn', id + ':' + q, { cls: 'pri', dis: R && ui.rw[id + ':' + q] === undefined }) : had ? '' : btn('Accept', 'qtake', id + ':' + q, { cls: 'pri', dis: full })}<span class="sp"></span>${btn(L.length > 1 || had ? 'Back' : 'Decline', L.length > 1 || had ? 'gqb' : 'wx', L.length > 1 || had ? id : 'npc:' + id)}</div>`; }
    const ex = giverExtra(id, who), soon = !L.length && qSoon(a, who); return `${head}<div class="qpg"><p>${esc(INNSAY[who] && !L.length ? INNSAY[who][0] === '"' ? INNSAY[who] : `"${INNSAY[who]}"` : L.some(q => qDone(a, q)) ? '"There you are. How did it go?"' : L.some(q => a.q[q] === undefined) ? '"Have you got a minute?"' : L.length ? WAITING[who.length % 4] : soon ? '"I\'ll have something for you soon. Come back when you\'ve seen a bit more."' : '"Nothing today. Mind how you go."')}</p>${L.map(q => `<button class="gql" data-a="gq" data-x="${id}:${q}">${qMarkOf(a, q)}<span>${esc(QUESTS[q].n)}</span><small style="color:${qHard(a, QUESTS[q].lv)[0]}">${QUESTS[q].lv}</small></button>`).join('')}</div>${ex}${homeRow(id, who)}`;
  } });
};

const INNSAY = { 'Barra Flint': 'Boots off at the door. The last lot left half the gorge on my floor.', 'Tobias Reed': 'It is the only dry room in the fen. That is the whole of the advertising.', 'Hester Moth': 'We light nine of them every night. In the morning there are eight. Nobody talks about it.', 'Old Gethin': 'There is one cold drink left. I am not selling it. I just like people to know.', 'Mother Quill': 'You look like you came by boat. Sit. The floor will stop moving in an hour.', 'Runa Ribs': 'Yes, it is made of whale. No, the beds are ordinary.' };

// ---------- the log ----------
openQuests = id => openWin('ql:' + id, { ic: 'everdusk', w: 600, h: 440, title: () => { const a = acc(id); return `Quest log (${a ? Object.keys(a.q).length : 0}/${QCAP})`; }, render: () => {
  const a = acc(id); if (!a) return ''; const L = Object.keys(a.q).filter(q => QUESTS[q]), by = {}; L.forEach(q => { const z = QUESTS[q].z; (by[z] = by[z] || []).push(q); }); const s = L.includes(ui.lq[id]) ? ui.lq[id] : L[0], all = Object.keys(QUESTS).filter(q => !QUESTS[q].dyn && (!QUESTS[q].cls || QUESTS[q].cls === a.cls));
  const N = Object.keys(GIVERS).filter(n => giverMark(a, n) === '!' && zoneOpen(GIVERS[n][0]) && Object.keys(QUESTS).some(q => QUESTS[q].by === n && qAvail(a, q))).sort((p, q) => (GIVERS[q][0] === a.zone) - (GIVERS[p][0] === a.zone));
  return `<div class="qlg"><div class="qll">${Object.keys(by).map(z => `<h3>${ZONES[z].n}</h3>${by[z].sort((p, q) => QUESTS[p].lv - QUESTS[q].lv).map(q => `<button class="${q === s ? 'on' : ''}" data-a="qsel" data-x="${id}:${q}"><small style="color:${{ '#c8281c': '#ff7a6a', '#c86414': '#ffab5a', '#8a6a00': '#ffe066', '#3c7a28': '#8fe07a', '#6e675c': '#a9a49a' }[qHard(a, QUESTS[q].lv)[0]]}">${QUESTS[q].lv}</small><span>${esc(QUESTS[q].n)}</span>${qDone(a, q) ? '<i class="qm">?</i>' : ''}</button>`).join('')}`).join('') || '<p>Your log is empty.</p>'}${N.length ? `<h3>Work going</h3>${N.slice(0, 6).map(n => `<button data-a="qgo" data-x="${id}:${n}" title="Walk to ${n}"><i class="qm">!</i><span>${n}<br><small>${ZONES[GIVERS[n][0]].n}</small></span></button>`).join('')}` : ''}<p class="sm">Finished ${Object.keys(a.qd).filter(q => all.includes(q)).length} of ${all.length}</p></div>
  <div class="qlr">${s ? `${questPage(a, s, false)}<div class="row qbt">${btn(qDone(a, s) ? 'Walk there' : 'Show me where', 'qmap', id + ':' + s, { cls: 'pri', dis: !qDone(a, s) && !goalSpot(a, s) })}${btn((a.qh || {})[s] ? 'Track' : 'Stop tracking', 'qtrk', id + ':' + s)}<span class="sp"></span>${btn(ui.qab === s ? 'Really abandon it?' : 'Abandon', 'qdrop', id + ':' + s)}</div>` : `<div class="qpg"><h2>Nothing on your plate</h2><p>People with a gold <b>!</b> over their heads have work for you. The ones on the left are waiting now. Click one and you'll walk there.</p></div>`}</div></div>`;
} });

// ---------- the list at the side ----------
const trackHtml = (a, id) => {
  const Q = Object.keys(a.q).filter(q => QUESTS[q] && !(a.qh || {})[q]).sort((p, q) => qDone(a, q) - qDone(a, p) || (QUESTS[q].z === a.zone) - (QUESTS[p].z === a.zone) || Math.abs(QUESTS[p].lv - a.lvl) - Math.abs(QUESTS[q].lv - a.lvl)); if (!Q.length) return '';
  return `<div class="fr"><header>Quests <button data-a="qfold" data-x="${id}" aria-label="Fold the quest list">${ui.qfold ? '+' : '-'}</button></header>${ui.qfold ? '' : Q.slice(0, 6).map(q => { const d = qDone(a, q), G2 = goalsOf(q); return `<button class="qn" data-a="qopen" data-x="${id}:${q}">${d ? '<i class="qm">?</i> ' : ''}${esc(QUESTS[q].n)}</button>${d ? `<div class="qd">Return to ${esc(endOf(q))}</div>` : G2.map((g, i) => `<div class="${goalDone(a, q, i) ? 'qdn' : ''}">- ${esc(goalLine(a, q, i))}</div>`).join('')}`; }).join('')}</div>`;
};
Object.assign(A, {
  gq: x => { const [a, q] = two(x); ui.gq[a.id] = q; }, gqb: x => { ui.gq[x] = ''; }, qpick: x => { const [i, q, n] = x.split(':'); ui.rw[i + ':' + q] = +n; beep(760, .05, 'triangle', .07); },
  qtake: x => { const [a, q] = two(x), who = QUESTS[q].by; if (!qAccept(a, q)) return; beep(700, .1, 'triangle', .1); ui.gq[a.id] = ''; if (!giverQuests(a, who).some(p => a.q[p] === undefined || qDone(a, p))) closePanel(a.id, 'npc'); },
  qturn: x => { const [a, q] = two(x), who = endOf(q), n = ui.rw[a.id + ':' + q]; if (qRewards(a, q).length && n === undefined) return; qTurnIn(a, q, n); delete ui.rw[a.id + ':' + q]; const nx = giverQuests(a, who).filter(p => a.q[p] === undefined || qDone(a, p)); ui.gq[a.id] = nx.find(p => [].concat(QUESTS[p].req || []).includes(q)) || (nx.length === 1 ? nx[0] : ''); if (!nx.length && !giverExtra(a.id, who)) closePanel(a.id, 'npc'); },
  qdrop: x => { const [a, q] = two(x); if (ui.qab !== q) { ui.qab = q; return; } ui.qab = ''; qDrop(a, q); }, qsel: x => { const [a, q] = two(x); ui.lq[a.id] = q; ui.qab = ''; }, qopen: x => { const [a, q] = two(x); ui.lq[a.id] = q; ui.qab = ''; if (!panelsOf(a.id).ql) openQuests(a.id); },
  qtrk: x => { const [a, q] = two(x), H = a.qh = a.qh || {}; H[q] ? delete H[q] : H[q] = 1; }, qgo: x => { const [a, n] = two(x); if (a.bot.on) return; walkFar(a, { z: GIVERS[n][0], who: n, n }); },
  qmap: x => { const [a, q] = two(x); if (qDone(a, q)) { if (a.bot.on) return; const n = endOf(q); if (GIVERS[n]) walkFar(a, { z: GIVERS[n][0], who: n, n }); return; } closePanel(a.id, 'ql'); const p = goalSpot(a, q); if (!panelsOf(a.id).map) openMap(a.id); setTimeout(() => { if (p) A.mshow(`${a.id}:${p.z}:${Math.round(p.x)}:${Math.round(p.y)}`); }, 60); },
});

// ---------- in the world ----------
// Small things to find, drawn dot by dot in the colors of the rest of the world.
const DOT = { k: '#1c1a22', K: '#38343e', w: '#f6efda', c: '#dccba0', C: '#a8936a', o: '#ffb03a', y: '#ffe884', r: '#d8562c', g: '#8c8a90', G: '#63626c', l: '#b4b2b4', b: '#6a452c', B: '#48301e', t: '#5cb2bc', T: '#2f7480', e: '#4fae52', E: '#2c7440', d: '#c39a4e', D: '#86642e' };
const DOTS = {
  bottle: ['...kk....', '...kDk...', '...kek...', '..kewek..', '.keweeEk.', '.kewcEEk.', '.keecEEk.', '.keeeEEk.', '..kEEEk..', '...kkk...'],
  candle: ['....r....', '...ryo...', '...oyo...', '....y....', '....k....', '...kwk...', '..kwwck..', '..kwwck..', '..kwcck..', '..kwwck..', '.kkwcckk.', 'kDddddDDk', '.kDDDDDk.', '..kkkkk..'],
  cairn: ['......kkkk......', '.....kllggk.....', '.....kggGGk.....', '....kkkkkkkk....', '...kllllgggGk...', '...kgggggGGGk...', '..kkkkkkkkkkkk..', '.kllllkgllllgGk.', 'klggggkgggggGGGk', 'kggGGGkkgGGGGGGk', '.kkkkkk.kkkkkkk.'],
  lantern: ['...kkkk...', '..k....k..', '..kkkkkk..', '.kDddddDk.', '..kkkkkk..', '.kwyoyywk.', '.kwoyyowk.', '.kyyywyyk.', '.koywwyok.', '.kyoyyoyk.', '..kkkkkk..', '.kDddddDk.', '.kkkkkkkk.'],
  beacon: ['k..k......k..k', 'kk.kk.kk.kk.kk', 'kbkbbkbbkbbkbk', '.kBbBbBbBbBbk.', 'kkkkkkkkkkkkkk', 'kGggGggGggGgGk', '.kGGGGGGGGGGk.', '..kkkKKKKkkk..', '....kGGGk.....', '...kGGGGGk....', '..kGk.kk.kGk..', '.kGk......kGk.', '.kk........kk.'],
  bone: ['.kk..........kk.', 'kwwk........kwwk', 'kwwwkkkkkkkkwwck', '.kwwwKwKKwKwwck.', 'kwwcccccccccwcck', 'kwck........kcck', '.kk..........kk.'],
  well: ['..kkkkkkkkkkkkkk..', '.kbbbBbbbbBbbbbBk.', 'kbbbBbbbbBbbbbBbbk', 'kkkkkkkkkkkkkkkkkk', '..kbk........kBk..', '..kbk...kk...kBk..', '..kbk...kk...kBk..', '..kbk..kddk..kBk..', '.kkkkkkkkkkkkkkkk.', 'kllkKKKKKKKKKKkllk', 'kggllgggllggggllgk', 'kGGkgggGkgggGkgggk', 'kllgkllggkllggklGk', 'kggGkgGGGkgGGGkgGk', '.kkkkkkkkkkkkkkkk.'],
};
const dotC = {}, dotPic = k => { if (dotC[k]) return dotC[k]; const R = DOTS[k], c = mk(R[0].length, R.length), g = c.getContext('2d'); R.forEach((r, y) => [...r].forEach((q, x) => { if (DOT[q]) { g.fillStyle = DOT[q]; g.fillRect(x, y, 1, 1); } })); c.w = c.width * U; c.h = c.height * U; return dotC[k] = c; };
const twinkle = (g, x, y, now, s = 0) => { for (let i = 0; i < 4; i++) { const t = (now / 1500 + i / 4 + s) % 1, r = (1 - Math.abs(t - .5) * 2) * 3; g.fillStyle = i % 2 ? '#fff6c8' : '#ffd85a'; const X = x + Math.sin(i * 2.6 + s) * 13, Y = y - 8 - t * 22; g.fillRect(X - r / 2, Y - .75, r, 1.5); g.fillRect(X - .75, Y - r / 2, 1.5, r); } };
{ const p0 = paintThings; paintThings = (g, a, z, now, vis, L) => {
  p0(g, a, z, now, vis, L); if (!PX.on) return; for (const l of looksFor(a)) { if (!vis(l) || hidden(a, l)) continue; const K = LOOKS[l.k]; L.push([l.y, () => { if (K.pic) { const c = DOTS[K.pic] ? dotPic(K.pic) : pieceImg({ t: K.pic }), k = c.h > 60 ? 48 / c.h : 1; g.fillStyle = 'rgba(8,4,14,.26)'; g.beginPath(); g.ellipse(l.x, l.y - 1, c.w * k * .42, 4, 0, 0, 7); g.fill(); g.imageSmoothingEnabled = false; g.drawImage(c, l.x - c.w * k / 2, l.y - c.h * k, c.w * k, c.h * k); } twinkle(g, l.x, l.y - 6, now, l.i * .3); if (ui.hover[a.id] === 'look' + l.k + l.i) label(g, K.n, l.x, l.y - 46, '#ffe9a8', 7.5); }]); }
  if (a.peer > 0 && a.order && a.order.k === 'look') L.push([ZH + 40, () => { label(g, LOOKS[a.order.id].v, a.x, a.y - 60, '#ffe9a8', 7); bar(g, a.x - 18, a.y - 56, 36, Math.min(1, a.peer), '#ffd76a'); }]);
}; }
{ const w0 = whoAt; whoAt = (z, p, v) => { if (v) { const l = looksFor(v, z).find(l => !hidden(v, l) && Math.abs(l.x - p.x) < 18 && p.y > l.y - 40 && p.y < l.y + 8); if (l) return { k: 'look', id: 'look' + l.k + l.i, key: l.k, i: l.i }; } return w0(z, p, v); }; }
// what hangs over somebody's head: gold for now, gray for not yet
const headMark = (a, who) => { const m = giverMark(a, who); return m ? [m, '#ffd22e'] : Object.keys(a.q).some(q => QUESTS[q] && endOf(q) === who) ? ['?', '#a8a4ac'] : qSoon(a, who) ? ['!', '#a8a4ac'] : null; };
listeners.push((t, d) => {
  if (ui.skip || !d || !d.a || !d.a.bot || d.a.bot.on) return; const a = d.a;
  if (t === 'look') { const L = LOOKS[d.k], n = goalHas(a, d.id, goalsOf(d.id).findIndex(g => g[1] === d.k)); tell(a, L.n, L.t[Math.min(n, L.t.length - 1)], ''); beep(620, .08, 'triangle', .07); }
  if (t === 'questtick') { const w = wins['cl:' + a.id]; if (!w) return; let e = w.stage.querySelector('.qtk'); if (!e) { e = document.createElement('div'); e.className = 'qtk'; w.stage.appendChild(e); } e.textContent = goalLine(a, d.id, d.i) + (goalDone(a, d.id, d.i) ? '. Done' : ''); e.style.animation = 'none'; e.offsetWidth; e.style.animation = ''; }
});
