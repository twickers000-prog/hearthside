// Idle Hands - an empty slot you can put things in: the Auction Hall's selling desk with its price guide, and parcels in the mail.

// ---------- the slot ----------
// ui.put['ah:3'] = { k, n } or { u }: what character 3 has laid on the desk. It stays in the bag until it is really sold or sent.
const putAt = key => { const p = (ui.put = ui.put || {})[key], a = acc(key.split(':')[1]); if (!p || !a) return null; if (p.u) { const g = (a.pack || []).find(g => g.u === p.u); return g ? { g, n: 1, u: p.u } : (ui.put[key] = null); } const h = a.bag[p.k] || 0; if (!h) return (ui.put[key] = null); p.n = clamp(p.n || h, 1, h); return { k: p.k, n: p.n, h }; };
const putRoom = id => { const P = panelsOf(id); return P.ah ? 'ah:' + id : P.post ? 'post:' + id : ''; };
function putIn(key, from) {
  const [room, id] = key.split(':'), a = acc(id), [w, , i] = String(from).split(':'); if (!a || w !== 'bag') return a && tell(a, 'Put it in your bag first'); const s = bagLay(a)[+i]; if (!s) return; hideTip();
  if (s.u) { const g = findGear(s.u); if (!g) return; if (g.sb) return tell(a, 'That one is yours', 'It can\'t be sold or given away.'); (ui.put = ui.put || {})[key] = { u: s.u }; } else (ui.put = ui.put || {})[key] = { k: s.k, n: room === 'ah' ? s.n : Math.min(s.n, a.bag[s.k]) };
  if (room === 'ah') { ui.tab.ah = 'mine'; ui.draft.askn = undefined; coinSet('ask', ahGuide(putAt(key)).each); } clink(); refresh();
}
const putSlot = (key, big) => { const p = putAt(key), id = key.split(':')[1]; return `<button class="cell2 pslot r${p && p.g ? p.g.r : 0}" data-s="put:${key}" data-a="putout" data-x="${key}" ${p ? `data-tip="${p.g ? `g:${id}:${p.u}` : `i:${p.k}:${id}`}"` : ''} aria-label="${p ? 'Take it back' : 'Put something in'}">${p ? (p.g ? gearImg(p.g) : itemImg(p.k)) : ''}${p && p.n > 1 ? `<small>${p.n}</small>` : ''}</button>`; };
const putCount = key => { const p = putAt(key); return !p || p.g ? '' : `<label class="pnum"><input data-c="putn" data-x="${key}" inputmode="numeric" maxlength="4" value="${p.n}" aria-label="How many"> of ${fmt(p.h)}</label>`; };
// Takes it out of the bag for good and hands it over: { item, n } or { gear }.
function putTake(key) { const p = putAt(key), a = acc(key.split(':')[1]); if (!p) return null; ui.put[key] = null; if (p.g) { a.pack.splice(a.pack.indexOf(p.g), 1); return { gear: p.g }; } if ((a.bag[p.k] -= p.n) <= 0) delete a.bag[p.k]; return { item: p.k, n: p.n }; }
const putName = g => g.gear ? g.gear.n : g.n === 1 ? ITEMS[g.item].n : `${fmt(g.n)} ${ITEMS[g.item].n}`;
C.putn = (x, v) => { const p = (ui.put || {})[x]; if (p && p.k) p.n = Math.max(1, Math.floor(+v || 1)); };
A.putout = x => { hideTip(); if (ui.put) ui.put[x] = null; clink(); };
{ const m0 = moveBox; moveBox = (from, to, part) => { if (to && to.startsWith('put:')) return putIn(to.slice(4), from); if (from && from.startsWith('put:')) { A.putout(from.slice(4)); return refresh(); } return m0(from, to, part); };
  const b0 = A.box; A.box = x => { const [w, id] = x.split(':'), key = w === 'bag' && !panelsOf(id).swap && putRoom(id); return key ? putIn(key, x) : b0(x); };
  const o0 = openTown; openTown = (id, k) => { o0(id, k); if ((k === 'ah' || k === 'post') && panelsOf(id)[k] && !panelsOf(id).bag) openBag(id); }; }

// ---------- what things go for ----------
// { low, high, use: what people usually pay, now: the cheapest one up, up: how many, each: what I'd ask, shop }
function ahGuide(p) {
  if (!p) return { each: 0 }; const mid = L => L.reduce((s, v) => s + v, 0) / L.length;
  if (p.g) { const v = askOf(p.g), S = G.ahl.filter(l => l.g.slot === p.g.slot && l.g.r === p.g.r), now = S.length ? Math.min(...S.map(l => l.p)) : 0; return { low: v * .72, high: v * 1.6, use: v, now, up: S.length, each: Math.round(now && now > v * .9 && now < v * 1.3 ? now * .97 : v), shop: gearValue(p.g) }; }
  const H = [...G.mk[p.k].h, priceOf(p.k)], use = mid(H), now = quoteBuy(p.k, 1); return { low: Math.min(...H) * .95, high: Math.max(...H) * 1.15, use, now, up: 3 + Math.floor(seeded('up' + p.k + dayNo())() * 14), each: cent(now * .97), shop: 0, H };
}
const askWord = q => q > 1.9 ? ['bad', 'Nobody will pay that'] : q > 1.35 ? ['bad', 'Hopeful'] : q > 1.12 ? ['warn', 'A bit dear. It may take a day or two'] : q > .88 ? ['good', 'About right'] : ['good', 'A bargain. It\'ll go fast'];
function ahDesk(a, id) {
  const key = 'ah:' + id, p = putAt(key); if (!p) return `<div class="desk"><div class="row">${putSlot(key)}<span>Drag something here from your bag, or click it in your bag.</span></div></div>`;
  const q = ahGuide(p), each = coinVal('ask'), r = each / q.use, W = askWord(r), lo = Math.min(q.low, q.use * .7), hi = Math.max(q.high, q.use * 1.5), at = v => clamp((v - lo) / (hi - lo) * 100, 0, 100).toFixed(1), tot = cent(each * p.n), fee = ahFee(tot);
  return `<div class="desk"><div class="row">${putSlot(key)}<span><b ${p.g ? `style="color:${gearCol(p.g)}"` : ''}>${esc(p.g ? p.g.n : ITEMS[p.k].n)}</b><br>${p.g ? `<small>${SLOT_ALL[p.g.slot]}</small>` : putCount(key)}</span></div>
  <div class="pgu"><div class="pgb"><i style="left:${at(q.low)}%;right:${(100 - at(q.high)).toFixed(1)}%"></i><em style="left:${at(q.use)}%"></em>${each ? `<b class="${W[0]}" style="left:${at(each)}%"></b>` : ''}</div>
  <table><tr><td>Lowest this week</td><td class="r">${gld(q.low)}</td></tr><tr><td>Usual price</td><td class="r">${gld(q.use)}</td></tr><tr><td>Highest this week</td><td class="r">${gld(q.high)}</td></tr><tr><td>${q.up ? `Cheapest of ${q.up} up right now` : 'Nobody else is selling one'}</td><td class="r">${q.now ? gld(q.now) : ''}</td></tr></table></div>
  <div class="row"><span>${p.n > 1 ? 'Price each' : 'Price'}</span>${coinIn('ask', 'Price')}<span class="${W[0]}">${each ? W[1] : 'Set a price'}</span></div>
  <div class="row bsl"><button class="btn" data-a="askset" data-x="${id}:now">${q.now ? 'Just under the cheapest' : 'Suggested price'}</button><button class="btn" data-a="askset" data-x="${id}:use">Usual price</button></div>
  <p class="sm">${p.n > 1 ? `${fmt(p.n)} of them come to ${gld(tot)}. ` : ''}Putting it up for 2 days costs ${gld(fee)}, and the hall keeps 5% when it sells.</p>
  <div class="row">${btn('Put it up for auction', 'askgo', id, { cls: 'pri', dis: !each || a.gold < fee })}${p.k ? btn(`Sell now for ${cash(quoteSell(p.k, p.n))}`, 'asknow', id) : ''}</div></div>`;
}
const ahFee = t => Math.max(.05, cent(t * .02)), amts = () => G.amt || (G.amt = []);
let ahReal = () => [], ahPost = null;   // in a shared world everybody sees what you put up
const ahUp = id => { const L = [...G.auc.map(l => ({ pic: gearImg(l.g), n: l.g.n, c: gearCol(l.g), p: l.p, s: `${l.seen} looked, ${hrs((l.till - G.t) / 60)} left`, a: 'unlist', x: l.id })), ...amts().map(l => ({ pic: itemImg(l.k), n: `${l.n} ${ITEMS[l.k].n}`, p: l.p, s: `${l.seen} looked, ${hrs((l.till - G.t) / 60)} left`, a: 'amback', x: `${id}:${l.id}` })), ...ahReal()]; return L.length ? `<h3>Yours, up for auction</h3><div class="lst">${L.map(l => `<div class="ln"><i>${l.pic}</i><span><b ${l.c ? `style="color:${l.c}"` : ''}>${esc(l.n)}</b><small>${l.s}</small></span><em>${gld(l.p)}</em>${btn('Take back', l.a, l.x)}</div>`).join('')}</div>` : ''; };
const ahSold = () => G.sales.length ? `<h3>Sold lately</h3>${G.sales.slice(0, 5).map(s => `<div><span style="color:${RAR[s.r || 0].c}">${esc(s.n)}</span> to ${esc(s.who)} for ${gld(s.p)}</div>`).join('')}` : '';
const ahBuy = a => { const K = Object.keys(ITEMS).filter(k => !ITEMS[k].slot), s = K.includes(ui.ahs) ? ui.ahs : K[0]; return `<div class="lst">${K.map(k => { const r = priceOf(k) / ITEMS[k].p, n = a.bag[k] || 0; return `<button class="ln ${k === s ? 'on' : ''}" data-a="ahs" data-x="${k}" data-tip="i:${k}:"><i>${itemImg(k)}</i><span>${ITEMS[k].n}${n ? ` <small>you carry ${n}</small>` : ''}</span><em class="${has('market') ? r > 1.1 ? 'up' : r < .85 ? 'dn' : '' : ''}">${cash(quoteBuy(k, 1))}</em></button>`; }).join('')}</div>
  <div class="strip"><div class="row"><i>${itemImg(s)}</i><b>${ITEMS[s].n}</b><span class="sp"></span>${has('market') ? `${spark(G.mk[s].h)}<span>${Math.round(priceOf(s) / ITEMS[s].p * 100)}%</span>` : ''}</div><div class="bsl"><span>Buy</span>${[1, 5, 20].map(q => btn(`${q} <small>for ${cash(quoteBuy(s, q))}</small>`, 'ahbuy', `${s}:${q}`, { dis: a.gold < quoteBuy(s, q) })).join('')}</div></div>`; };
ROOMS.ah = [372, (a, id) => { const t = ui.tab.ah || 'mats', n = G.auc.length + amts().length + ahReal().length; return `${bHead('ah')}<div class="tabs">${[['mats', 'Materials'], ['gear', 'Gear'], ['mine', `Sell${n ? ` (${n} up)` : ''}`]].map(([k, l]) => btn(l, 'tab', 'ah:' + k, { cls: t === k ? 'on' : '' })).join('')}</div>${t === 'mats' ? ahTrick(id) + ahBuy(a) : t === 'gear' ? ahGear(a) : ahDesk(a, id) + ahUp(id) + ahSold()}`; }];
Object.assign(A, {
  askset: x => { const [id, k] = x.split(':'), q = ahGuide(putAt('ah:' + id)); coinSet('ask', k === 'use' ? q.use : q.each); },
  asknow: id => { const a = acc(id), p = putAt('ah:' + id); if (!p || !p.k) return; const v = cent(quoteSell(p.k, p.n)); putTake('ah:' + id); G.mk[p.k].s += p.n / ITEMS[p.k].d; a.gold += v; G.stats.gold += v; G.stats.items += p.n; G.flags.gAh = 1; emit('sold', { id: p.k, n: p.n, g: v }); snd('coin'); },
  askgo: id => {
    const a = acc(id), key = 'ah:' + id, p = putAt(key), each = coinVal('ask'); if (!p || !(each > 0)) return; const tot = cent(each * p.n), fee = ahFee(tot); if (a.gold < fee) return tell(a, 'Not enough money', `Putting it up costs ${cash(fee)}.`);
    if (G.auc.length + amts().length + ahReal().length >= 16) return tell(a, 'That\'s a lot of auctions', 'You can have 16 up at a time.'); const v = ahGuide(p).use * p.n, g = putTake(key); a.gold -= fee; coinClr('ask'); snd('coin');
    if (ahPost) return ahPost(a, g, tot, v); if (g.gear) { G.auc.unshift({ id: G.nextId++, g: g.gear, p: tot, till: G.t + 2 * DAY, seen: 0 }); emit('listed', { g: g.gear, p: tot }); } else amts().unshift({ id: G.nextId++, k: g.item, n: g.n, p: tot, till: G.t + 2 * DAY, seen: 0 });
  },
  amback: x => { const [i, k] = x.split(':'), l = amts().find(l => l.id === +k); if (!l) return; G.amt = amts().filter(q => q !== l); getItem(acc(i), l.k, l.n); clink(); },
});
// Every hour somebody looks. Fair prices go in a few hours, dear ones wait, and a mountain of one thing is worth less apiece.
{ const h0 = auctionHour; auctionHour = () => { h0(); if (G.down) return; G.amt = amts().filter(l => {
  const q = l.p / (quoteSell(l.k, l.n) / .95), c = q > 1.9 ? 0 : Math.min(.5, .22 * Math.exp(-5 * (q - 1))); if (Math.random() < .7) l.seen++;
  if (Math.random() < c) { const v = cent(l.p * .95), who = playerName(); G.gold += v; G.stats.gold += v; G.stats.items += l.n; G.mk[l.k].s += l.n / ITEMS[l.k].d * .7; G.sales.unshift({ n: `${l.n} ${ITEMS[l.k].n}`, r: 0, p: l.p, who, t: G.t }); G.sales.length = Math.min(12, G.sales.length); emit('amsold', { l, who, v }); return false; }
  if (G.t > l.till) { addVault(l.k, l.n); emit('amend', { l }); return false; } return true; }); }; }
listeners.push((t, d) => { if (t !== 'amsold' && t !== 'amend') return; const a = G.accs.find(a => a.online && !a.bot.on); if (!a) return; const w = `${d.l.n} ${ITEMS[d.l.k].n}`; if (t === 'amsold') { sysLine(a, `${d.who} bought ${w} for ${cash(d.l.p)}. The money is waiting at the Bank.`); snd('coin'); } else sysLine(a, `Nobody bought ${w}. It's waiting for you at the Bank.`); });

// ---------- parcels ----------
postRoom = (a, id) => {
  const meet = G.co.open.filter(o => o.how === 'meet' && coSpot(o).k === 'post'), who = [...new Set([...(G.flags.b_spark ? ['Ladle'] : []), ...(G.flags.pip > 0 ? ['Pip'] : []), ...(G.mrec || [])])], key = 'post:' + id, p = putAt(key);
  return `${bHead('post')}<div class="pst"><label>To</label><div class="row">${field('mto', { id: 'mto' + id, max: 24, size: 20, label: 'Name of the character' })}${ui.clip && !/^[A-Z0-9]{4}-/.test(ui.clip) ? btn('Paste', 'mpaste') : ''}</div>${who.length ? `<label></label><div class="row whos">${who.map(n => btn(n, 'mwho', n)).join('')}</div>` : ''}<label>Parcel</label><div class="row">${putSlot(key)}${p ? `<span>${esc(p.g ? p.g.n : ITEMS[p.k].n)}<br>${putCount(key)}</span>` : '<span class="sm">Click something in your bag, or drag it here.</span>'}</div><label>Money</label><div class="row">${coinIn('mgold')}</div><label></label><div class="row">${btn('Send', 'msend', id, { cls: 'pri' })}</div></div>
  ${meet.length ? `<h3>Waiting to trade with you</h3>${meet.map(o => `<div class="card"><div class="row"><b>${o.who}</b><span class="sp"></span><span>wants ${gld(o.n)}</span>${btn('Trade', 'mtrade', `${id}:${o.id}`, { cls: 'pri', dis: a.gold < o.n })}</div></div>`).join('')}` : ''}<p class="sm">The mail keeps a record of who sends what to whom.</p>`;
};
// Who gets the parcel. Hands back [title, text, sent], or null when there's nobody by that name.
let parcelTo = (a, to, key) => {
  const p = putAt(key), n = gname(to); if (n === 'pip' && G.flags.b_spark) {
    if (p.k !== 'tin_ore') { putTake(key); G.flags.pipx = G.t + 20; return ['Parcel sent', 'It\'s on its way to Pip.', 1]; } const k = p.n; putTake(key); if (G.flags.pip > 0) { G.flags.pip = Math.max(0, G.flags.pip - k); if (!G.flags.pip) G.flags.pipat = G.t + 25; return ['Parcel sent', G.flags.pip ? `${k} Tin Ore is on its way to Pip. ${G.flags.pip} more to go.` : 'All of it is on its way to Pip.', 1]; } G.flags.pipx = G.t + 20; return ['Parcel sent', 'It\'s on its way to Pip.', 1]; }
  if (n === 'ladle') return ['Ladle sent it back', '"what would I do with that. keep it"']; const who = Object.keys(G.ppl).find(q => gname(q) === n && !G.ppl[q].gone); if (!who) return null; const v = p.g ? gearValue(p.g) : ITEMS[p.k].p * p.n, w = p.g ? p.g.n : `${p.n > 1 ? p.n + ' ' : ''}${ITEMS[p.k].n}`; putTake(key); addRel(who, clamp(Math.round(v / 6), 1, 8)); (G.thx = G.thx || []).push({ who, w, at: G.t + ri(20, 90), a: a.id }); return ['Parcel sent', `${w} is on its way to ${who}.`, 1];
};
{ const s0 = A.msend; A.msend = id => { const a = acc(id), key = 'post:' + id, p = putAt(key), to = ui.draft.mto, g = coinVal('mgold'); if (!p) return s0(id); if (G.down) return tell(a, 'The mail is not running'); if (!gname(to)) return tell(a, 'Who is it for?', 'Write a character\'s name first.'); if (g > a.gold) return tell(a, 'You don\'t have that much', `You're carrying ${cash(a.gold)}.`);
  const r = parcelTo(a, to, key, g); if (!r) { beep(220, .12); return tell(a, 'Nobody by that name', 'Check how it\'s spelled.'); } tell(a, r[0], r[1], r[2] ? 'good' : ''); if (!r[2]) return; G.mrec = [String(to).trim(), ...(G.mrec || []).filter(q => gname(q) !== gname(to))].slice(0, 6); if (g > 0 && !r[3]) { ui.draft.mto = to; return s0(id); } ui.draft.mto = ''; beep(620, .06, 'triangle', .1); beep(930, .1, 'triangle', .1, .06); }; }
setInterval(() => { if (!G || G.down) return; const F = G.flags;
  if (F.pipat && G.t > F.pipat) { F.pipat = 0; bump('dee', 2); G.econ = Math.min(100, G.econ + 3); msg('dee', 'PIP GOT YOUR PARCEL. PIP IS LOSING HIS MIND'); setTimeout(() => G && msg('dee', 'he made a sword. he named it Gerald. thank you'), 9000); }
  if (F.pipx && G.t > F.pipx) { F.pipx = 0; msg('dee', 'Pip says thank you for the thing. he has no idea what it is but he\'s wearing it'); }
  const L = (G.thx || []).filter(q => G.t > q.at); if (L.length) { G.thx = G.thx.filter(q => !L.includes(q)); for (const q of L) { const a = G.accs.find(a => a.id === q.a && a.online); if (a) say(a.zone, q.who, pick([`the ${q.w} got here. you're the best`, `omg thank you for the ${q.w}!!`, `was the ${q.w} from you?? thank you`]), a.id, 'w'); } }
}, 1500);
{ const j0 = jAlso; jAlso = () => { const L = j0(), n = G.flags.pip; if (n > 0) L.push(`I promised Pip ${n} tin ore. Any mailbox in Everdusk will do. I put it in the parcel and write Pip on it.`); return L; }; }

// ---------- monsters shake it off, also when nobody is fighting them ----------
{ const t0 = tickZone; tickZone = (k, dt) => { for (const m of Z[k].mobs) if (!m.tgt && m.stun > 0) m.stun = Math.max(0, m.stun - dt); t0(k, dt); }; }
