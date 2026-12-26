// Idle Hands - the trade window, the launcher's Update button and the lists of answers. Loads last.
const goods = q => q.id ? `<b>${q.n} ${ITEMS[q.id].n}</b>` : q.gold ? `<b>${cash(q.gold)}</b>` : `<b>${esc(q.t)}</b>`;
const goodsImg = q => q.id ? itemImg(q.id) : '';
let openTrade = id => {
  openWin('swap:' + id, { ic: 'everdusk', w: 400, h: 300, title: () => 'Trade', render: () => {
    const a = acc(id), T = a && swapOf(a); if (!T) return '<p>The trade is over.</p>'; const no = swapLack(a, T);
    return `<h2>Trading with ${esc(T.who)}</h2><div class="swp"><div class="card"><small>You give</small><p>${goodsImg(T.my)} ${goods(T.my)}</p></div><div class="card"><small>You get</small><p>${goodsImg(T.their)} ${goods(T.their)}</p></div></div>${no ? `<p class="warn">${esc(no)}</p>` : `<p class="sm">Read both sides twice. A trade can't be undone.</p>`}<p class="row">${btn('Accept trade', 'swapyes', id, { cls: 'pri', dis: !!no })}${btn('Decline', 'swapno', id)}</p>`; } });
};
let openBuyer = (id, p) => {
  const k = p.co, n = p.name; openWin('npc:' + id, { ic: 'everdusk', w: 330, title: () => n, render: () => { const o = G.co.open.find(o => o.id === k); if (!o) return `<h2>${esc(n)}</h2><p><i>"ty! that was easy"</i></p>`; return `<h2>${esc(n)}</h2><p><i>"${pick2(n, ['are you the one from the website?', 'hi. you have the gold?', 'I only have ten minutes, my lunch is over'])}"</i></p><div class="card"><p>You give ${gld(o.n)}</p><p class="sm">You get nothing back in here. They already paid on the other side.</p>${btn('Trade', 'mtrade', `${id}:${o.id}`, { cls: 'pri', dis: acc(id).gold < o.n })}</div>${acc(id).gold < o.n ? `<p class="warn">You're only carrying ${cash(acc(id).gold)}.</p>` : ''}`; } });
};
function openMeet(id, n) {
  openWin('npc:' + id, { ic: 'everdusk', w: 390, h: 330, title: () => n, render: () => { const L = bizOf(n); return `<h2>${esc(n)}</h2><p><i>"${pick2(n, ['you came. good', 'not so loud', 'Let\'s be quick.'])}"</i></p>${L.map((b, i) => `<div class="card"><p>You give ${goods(b.my)}<br>You get ${goods(b.their)}</p>${btn('Trade', 'meetswap', `${id}:${i}:${n}`, { cls: 'pri' })}</div>`).join('') || '<p>"That\'s everything for today."</p>'}`; } });
}
{ const talk0 = openTalk; openTalk = (id, who) => { const p = Z[acc(id).zone].npcs.find(p => p.name === who && p.meet); return p ? p.co || p.ld || p.mu ? openBuyer(id, p) : openMeet(id, who) : talk0(id, who); }; }
Object.assign(A, {
  swapyes: x => { if (doSwap(acc(x))) beep(1040, .07, 'triangle', .1); }, swapno: x => { noSwap(acc(x)); closeWin('swap:' + x); },
  meetswap: x => { const [i, k, ...r] = x.split(':'), n = r.join(':'), b = bizOf(n)[+k]; if (b) openSwap(acc(i), { ...b, who: n }); },
  sellto: x => { const i = x.indexOf(':'), a = acc(x.slice(0, i)), n = x.slice(i + 1), w = wantOf(n); openSwap(a, { who: n, kind: 'want', my: { id: w.id, n: w.n }, their: { gold: w.gold } }); },
  bid: x => { const [i, y] = x.split(':').map(Number), b = G.bids.find(b => b.id === i), g = b && bidItem(b); if (!g || !y) return takeBid(i, 0); openSwap(acc(b.acc), { who: b.who, kind: 'bid', ref: i, my: { t: g.n }, their: { gold: b.gold } }); },
  reply: x => { const [i, r] = x.split(':'); answerW(i, +r); }, meet: n => meetUp(n), ircpick: x => { const i = x.lastIndexOf(':'); ircPick(x.slice(0, i), +x.slice(i + 1)); }, pmpick: x => { const i = x.lastIndexOf(':'); pmPick(x.slice(0, i), +x.slice(i + 1)); }, deeask: k => { ui.askP = 0; askDee(k); }, deemore: () => { ui.askP = (ui.askP || 0) + 1; }, imans: x => { const [k, i] = x.split(':'); answerMsg(k, +i); }, imask: x => { const [k, i] = x.split(':'); sayTo(k, ASKS[k][+i]); },
  update: () => { if (needPatch() && !G.upd) G.upd = { p: 0 }; },
  smenu: x => { const a = acc(x), L = publicLines(a), r = wins['cl:' + a.id].G.cin.getBoundingClientRect(); setTimeout(() => showMenu(r.left, r.top - 26 * L.length - 8, L.map((l, i) => [esc(l[0]), 'saypub', a.id + ':' + i])), 0); }, saypub: x => { const [i, k] = x.split(':'); sayPublic(acc(i), +k); },
  wto: x => { const i = x.indexOf(':'), a = acc(x.slice(0, i)), n = x.slice(i + 1); if (!G.ppl[n]) return; const W = G.whispers.find(w => w.acc === a.id && w.who === n), L = whisperLines(a, n), r = wins['cl:' + a.id].G.cin.getBoundingClientRect(); if (W) return openWhispers(a.id); setTimeout(() => showMenu(r.left, r.top - 26 * L.length - 8, L.map((l, k) => [`${esc(n)}: ${esc(l[0])}`, 'saywh', `${a.id}:${k}:${n}`])), 0); }, saywh: x => { const [i, k, ...r] = x.split(':'); sayWhisper(acc(i), r.join(':'), +k); },
});
listeners.push((t, d) => { if (t === 'swap') trStart(d.a); if (t === 'swapped') { closeWin('swap:' + d.a.id); if (['co', 'mule', 'ladle'].includes(d.T.kind)) tell(d.a, 'Trade complete', `You gave ${d.T.who} ${cash(d.T.my.gold)}.`, 'good'); else tell(d.a, 'Trade complete', `You got ${d.T.their.gold ? cash(d.T.their.gold) : d.T.their.id ? things(d.T.their.id, d.T.their.n)  : d.T.their.t.toLowerCase()}.`, 'good'); } if (t === 'patched') G.upd = null; });
// Updating happens in the launcher, a few seconds from start to finish, and carries on if you close the window.
{ const st0 = slowTicks; slowTicks = dt => { st0(dt); if (G.upd) { if (!needPatch()) G.upd = null; else if ((G.upd.p += dt / ({ x: 16, big: 11 }[(G.news[0] || {}).sz] || 5)) >= 1) { G.upd = null; patchDone(); } } }; }
function updCard() {
  const N = G.news[0] || {}, r = (G.rv || 0) * 37, mb = N.sz === 'x' ? 740 : N.sz === 'big' ? 90 + r % 90 : 3 + r % 6, p = G.upd && G.upd.p; if (!G.upd) return `<p>The realm is online, but you need version ${verNo()} to log in. ${N.sz === 'x' || N.sz === 'big' ? `It's a big one, ${mb} MB.` : `It's a small one, ${mb} MB.`}</p>${btn('Update', 'update', '', { cls: 'big' })}`;
  return `<div class="dnm"><i style="width:${(p * 100).toFixed(1)}%"></i></div><p>${p < .65 ? `Downloading, ${(p / .65 * mb).toFixed(1)} of ${mb} MB` : p < .92 ? `Installing ${['maps.dat', 'sound.cab', 'people.dat'][Math.floor(p * 40) % 3]}` : 'Checking files'}...</p>`;
}

// ---------- the rest of the buttons ----------
Object.assign(A, {
  paylate: n => { if (payLate(+n)) toast('Payment sent', G.owed ? `$${G.owed} left to pay.` : 'You\'re all paid up.', 'good'); }, dojob: x => { const [i, k] = x.split(':').map(Number); doOddJob(i, k); }, appeal: x => { const [i, k] = x.split(':'); appeal(acc(i), +k); }, rest: () => startSkip('rest'),
  shcall: () => callOut(), rbbuy: k => { rbBuy(k); }, rbtear: k => { const m = rbTear(k); toast(RB[k].n, m ? `So that's how. ${MODULES[m].n} is in your notes.` : 'Nothing in there you don\'t already know.', m ? 'good' : ''); },
});
listeners.push((t, d) => { if (ui.skip) return; if (t === 'rent' && !d.ok) toast('Rent didn\'t go through', 'You can pay it late, any day.', 'bad', 'go|online.firstplains.com'); if (t === 'copied') toast(`${RB[d.k].by} copied you`, `${RB[d.k].n} now has ${MODULES[d.m].n}.`, 'bad', 'go|www.theshelf.cc'); if (t === 'suspended') toast(`${d.a.name} is suspended`, 'There are things you can do meanwhile.', 'bad', 'app|everdusk'); if (t === 'appeal') toast('Your appeal', d.ok ? 'It worked.' : 'They said no.', d.ok ? 'good' : 'bad', 'go|mail.porchlight.net'); });
