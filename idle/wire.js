// Idle Hands - the windows where you talk: Whispers inside Everdusk, and contact requests on Murmur.

// ---------- Whispers [R]: one conversation per person ----------
ui.whp = ui.whp || {};
const waitingFor = (a, n) => G.whispers.find(w => w.acc === a.id && w.who === n), bidFrom = (a, n) => G.bids.find(b => b.acc === a.id && b.who === n && bidItem(b));
function whisperList(a) {
  const P = [...G.bids.filter(b => b.acc === a.id && bidItem(b)).map(b => b.who), ...G.whispers.filter(w => w.acc === a.id).reverse().map(w => w.who)], pre = a.id + '|', R = Object.keys(G.talk || {}).filter(k => k.startsWith(pre) && G.talk[k].L.length).sort((p, q) => G.talk[q].at - G.talk[p].at).map(k => k.slice(pre.length));
  const N = nearFolk(a).map(p => p.name), U = L => L.filter((n, i) => L.indexOf(n) === i), W = U(P), old = U(R).filter(n => !W.includes(n)).slice(0, 9); return { W, old, near: U(N).filter(n => !W.includes(n) && !old.includes(n)).slice(0, 6) };
}
const whoFace = n => LIVES[n] ? `<img alt="" src="${facePic(n, LIVES[n].cls)}">` : `<i class="noface">${esc(n[0])}</i>`;
function talkPane(a, n) {
  const p = G.ppl[n], L = LIVES[n], T = hadTalk(a, n) ? talkOf(a, n) : { L: [] }, w = waitingFor(a, n), b = bidFrom(a, n), wait = (T.wait || 0) > Date.now(), up = !p || here(n) || Z[a.zone].npcs.some(q => q.name === n);
  let day = -1; const log = T.L.map(([me, txt, t]) => { const d = Math.floor(t / DAY), h = d !== day ? `<div class="wd">${dateOf(t).toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' })}</div>` : ''; day = d; return `${h}<div class="${me ? 'me' : 'th'}"><span>${esc(txt)}</span></div>`; }).join('');
  const last = T.L[T.L.length - 1], ask = w && !(last && !last[0] && last[1] === w.txt) ? `<div class="th"><span>${esc(w.txt)}</span></div>` : '';
  const need = w && w.v && w.v.id ? `<p class="sm ${holds(a, w.v.id) >= w.v.n ? 'good' : 'warn'}">You have ${things(w.v.id, holds(a, w.v.id))} with you.</p>` : '';
  const opts = !a.online ? '<p class="sm">You\'re not logged in.</p>' : wait ? `<p class="sm typ">${esc(n)} is typing...</p>` : b ? `<p>"I'll give you ${gld(b.gold)} for <span style="color:${gearCol(bidItem(b))}">${esc(bidItem(b).n)}</span>."</p><div class="wo">${btn('Trade', 'bid', b.id + ':1', { cls: 'pri' })}${btn('No, thanks', 'bid', b.id + ':0')}</div>`
    : w ? `${need}<div class="wo">${wOpts(w).map((o, i) => btn(esc(o.t), 'reply', w.id + ':' + i)).join('')}</div>` : !PERS[n] ? '<p class="sm">They\'ve gone back to what they were doing.</p>' : !up ? `<p class="sm">${esc(n)} is offline.</p>` : `<div class="wo">${talkOpts(a, n).map(o => btn(esc(o.t), 'tsay', `${a.id}:${o.k}:${n}`)).join('')}</div>`;
  return `<div class="whd">${whoFace(n)}<div><b>${esc(n)}</b>${p ? `<br><span class="sm">Level ${p.lv} ${CLASSES[L.cls].n}${guildOf(n) ? `, &lt;${guildOf(n)}&gt;` : ''}</span><br><span class="${relCls(p.rel)}">${relWord(p.rel)}</span>` : ''}</div></div><div class="wlog" data-end>${log}${ask}${log || ask ? '' : `<p class="sm">You haven't talked to ${esc(n)} yet.</p>`}</div>${opts}`;
}
openWhispers = (id, who) => {
  if (who) ui.whp[id] = who; const old = wins['wh:' + id]; if (old) { old.last = ''; focusWin(old.key); return renderWin(old, true); }
  openWin('wh:' + id, { w: 590, h: 450, flush: 1, title: () => 'Whispers   [R]', render: () => {
    const a = acc(id); if (!a) return ''; const { W, old, near } = whisperList(a), all = [...W, ...old, ...near]; let n = ui.whp[id]; if (!n || !(all.includes(n) || G.ppl[n])) n = ui.whp[id] = all[0];
    const row = (m, on) => `<button data-a="whsel" data-x="${id}:${m}" class="${m === n ? 'on' : ''}">${whoFace(m)}<span>${esc(m)}</span>${on ? '<i class="badge">!</i>' : ''}</button>`;
    return `<div class="whg"><div class="whl">${W.length ? `<h4>Waiting for you</h4>${W.map(m => row(m, 1)).join('')}` : ''}${old.length ? `<h4>Lately</h4>${old.map(m => row(m)).join('')}` : ''}${near.length ? `<h4>Near you</h4>${near.map(m => row(m)).join('')}` : ''}${n && !all.includes(n) ? row(n) : ''}${all.length || n ? '' : '<p class="sm">Nobody is near you.</p>'}</div><div class="whc">${n ? talkPane(a, n) : '<p>When you\'re near other players, they show up here. Pick one to talk to them.</p>'}</div></div>`;
  } });
};
Object.assign(A, { whsel: x => { const [a, n] = two(x); ui.whp[a.id] = n; }, tsay: x => { const [i, k, ...r] = x.split(':'); talkPick(acc(i), r.join(':'), k); }, wmenu: x => openWhispers(+x), wto: x => { const [a, n] = two(x); openWhispers(a.id, n); }, whopen: x => { const [i, ...r] = String(x).split(':'); openWhispers(+i, r.join(':')); } });
{ const w0 = pushWhisper; pushWhisper = (a, w) => { w0(a, w); const p = wins['wh:' + a.id]; if (p && !waitingFor(a, ui.whp[a.id])) { const T = hadTalk(a, ui.whp[a.id]); if (!T || G.t - T.at > 60) ui.whp[a.id] = w.who; } }; }

// ---------- Murmur: requests, and who can find you ----------
const imBase = APPS.im.render;
Object.assign(A, { imreqs: () => { ui.chat = '@req'; openApp('im'); }, imyes: k => imAnswer(k, 1), imno: k => imAnswer(k, 0) }); C.imshow = (x, v, e) => { imb()[x] = e.checked ? 1 : 0; };
listeners.push((t, d) => { if (t === 'imreq') toast('Murmur', `${CONTACTS[d.k].n} wants to add you.`, '', 'imreqs|'); });
