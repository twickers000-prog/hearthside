// Idle Hands - the checkout buttons, the bugs you can use inside Everdusk, and what a dead line looks like.
const PAYACT = { buykey: 0, renew: 0, part: 0, partset: 0, usedpc: 0, gbuy: 0, rentline: 0, rbbuy: 0, levelup: 0, claim: 0, boxbuy: 0, qhbuy: 0 }, RAW = {};
Object.assign(A, {
  boxbuy: k => { if (!boxFull(k) && spend(BOXED[k].usd, `Boxcar Games: ${FILES[k].n}`)) G.flags['box_' + k] = 1; }, qhbuy: k => { const q = quietJob(k); if (q && spend(q.usd, 'QH Consulting')) quietDo(k); },
  exnote: k => { exS().know = 1; jAdd(`Read about a bug in Everdusk: ${EXPL[k].n.toLowerCase()}. It'll only work until the next update.`); toast('Written down', `It's something you do in Lowmere, at the ${BLD[EXPL[k].room][1]}.`); }, extell: () => { exReport(); toast('Report sent', 'Lanternworks will write back.', 'good'); },
  exuse: x => { const [i, k] = x.split(':'), a = acc(i), r = exUse(a, k); tell(a, EXPL[k].n, r); if (!a.online) toast(`${a.name} was disconnected`, 'Check your mail.', 'bad', 'go|mail.porchlight.net'); }, shakepay: () => { shakePay(); }, clubstop: () => { if (G.club) G.club.on = 0; toast('First Plains', 'LV MEMBERS CLUB can\'t take any more money.', 'good'); },
});
function toCart(act, x, q, o) { const t = curTab(); ui.cart = { act, x, shop: q[0], what: String(q[1]).replace(/&amp;/g, '&'), usd: q[2], back: t && !/\/checkout$/.test(t.url) ? t.url : '', ...o }; ui.ckErr = ''; ui.draft.ck_pp = linked(q[0]) ? ppNo() : ''; ui.draft.ck_bank = G.bankNo; ui.draft.ck_pin = ''; go(SHOPS[q[0]].host + '/checkout'); }
for (const act in PAYACT) { RAW[act] = A[act]; A[act] = x => { const q = QUOTE[act](x); return q ? toCart(act, x, q) : RAW[act](x); }; }
RAW.gorder = A.gorder; A.gorder = via => { const g = Math.floor(+ui.draft.gold || 100), k = { coin: 'coin', igv: 'igv', king: 'king' }[via]; if (!k || g < 50) return RAW.gorder(via); toCart('gorder', via, [k, `${fmt(g)} Everdusk gold`, quoteGold(g) * BUYERS[via].mul], { sell: 1 }); };
Object.assign(A, {
  ckno: () => { const c = ui.cart; ui.cart = null; go((c && c.back) || 'www.porchlight.net'); },
  ckpay: () => {
    const c = ui.cart; if (!c || c.done) return; const S = SHOPS[c.shop], dg = v => String(v || '').replace(/\D/g, ''); ui.ckErr = '';
    if (S.bank) { if (dg(ui.draft.ck_bank) !== dg(G.bankNo)) { ui.ckErr = 'That isn\'t your account number.'; return; } if (dg(ui.draft.ck_pin).length !== 4) { ui.ckErr = 'They want all four numbers of your PIN.'; return; } }
    else if (!S.login && dg(ui.draft.ck_pp) !== dg(ppNo())) { ui.ckErr = 'PigeonPay doesn\'t know that number. Yours is on www.pigeonpay.com.'; return; }
    const f0 = funds(); if (S.bank) { money(-Math.min(c.usd, Math.max(0, G.usd)), S.n + ' SHIPPING'); G.club = { on: 1, next: G.t + DAY, n: 0 }; } else RAW[c.act](c.x);
    c.done = 1; c.ok = c.sell ? !!(G.gord && G.gord[c.x]) : funds() < f0 - .004; c.no = String(ri(10000, 99999)); if (c.ok && !S.bank && !S.login) ppJoin(c.shop); if (c.ok) emit('bought', { c, S });
  },
});

// ---------- in Lowmere ----------
for (const k of ['vault', 'store', 'board']) { const r0 = ROOMS[k][1]; ROOMS[k][1] = (a, id) => { const h = r0(a, id), q = exLive(); if (!q || EXPL[q].room !== k || !exReady(q)) return h; const E = exS(), left = 60 - (G.t - E.last); return `${h}<div class="card"><b>${EXPL[q].n}</b><p class="sm">${EXPL[q].what} Lanternworks compares the numbers now and then.</p>${btn(EXPL[q].btn, 'exuse', `${id}:${q}`, { dis: left > 0 })}${left > 0 ? ` <span class="sm">Again in ${hrs(left / 60)}.</span>` : ''}</div>`; }; }

// ---------- a dead line ----------
{ const p0 = page; page = u => lineCut() && !/^(www\.)?porchlight\.net\/none$/.test(u) ? { t: 'Cannot find server', s: 'plain', html: `<h2>The page cannot be displayed</h2><p>Your line is down. It should be back around <b>${hhmm(G.cut)}</b>.</p><p>Nothing of yours can reach the web or Everdusk until then. Murmur still works, because it goes over the old modem.</p>` } : p0(u); }
{ const j0 = jAlso; jAlso = () => { const L = j0(), X = []; if (lineCut()) X.push(`My line is down until ${hhmm(G.cut)}. A private line from BurrowNet would hide it.`); if (G.shake) X.push(`Somebody wants ${usd(G.shake.usd)} by ${hhmm(G.shake.till)}, or my line "goes quiet". People on LowTide have seen this before.`); if (G.club && G.club.on) X.push('Something called LV MEMBERS CLUB takes $9.95 a day. I can block it at First Plains.'); if (exLive() && exReady(exLive())) X.push(`${EXPL[exLive()].n} still works, at the ${BLD[EXPL[exLive()].room][1]}. Or I could tell Lanternworks about it.`); return [...X, ...L].slice(0, 6); }; }
listeners.push((t, d) => {
  if (t === 'cut') { toast('No connection', 'Your line has gone dead.', 'bad'); if (G.jr) jAdd('My line went dead. Everything I had running stopped.'); for (const k in wins) if (wins[k].key === 'web') renderWin(wins[k], true); }
  if (t === 'bought' && G.jr) jAdd(d.c.sell ? `Ordered: ${d.c.what}, to ${d.S.n}, for ${usd(d.c.usd)}. They still have to pay.` : `Bought ${d.c.what} from ${d.S.n}. ${usd(d.c.usd)}.`);
  if (t === 'exreported' && G.jr) jAdd('Told Lanternworks about the bug instead of using it. LowTide won\'t like that.');
  if (t === 'up' && d.k === 'attack') toast('Everdusk is back', 'The servers are answering again.', 'good', 'app|everdusk');
});
