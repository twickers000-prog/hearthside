// Idle Hands - the mailbox in Lowmere: sending gold, trading with people you agreed to meet, and the Auction Hall trick.
function postRoom(a, id) {
  const meet = G.co.open.filter(o => o.how === 'meet'), who = [...new Set([...(G.flags.b_spark ? ['Ladle'] : []), ...(G.mrec || [])])];
  return `${bHead('post')}<h3>Send gold</h3><div class="pst"><label>To</label><div class="row">${field('mto', { id: 'mto' + id, max: 24, size: 20, label: 'Name of the character' })}${ui.clip && !/^[A-Z0-9]{4}-/.test(ui.clip) ? btn('Paste', 'mpaste') : ''}</div><label>Money</label><div class="row">${coinIn('mgold')}${btn('Send', 'msend', id, { cls: 'pri' })}</div></div>${who.length ? `<div class="row"><span class="sm">Friends and people you wrote to:</span>${who.map(n => btn(n, 'mwho', n)).join('')}</div>` : ''}
  ${meet.length ? `<h3>Waiting to trade with you</h3>${meet.map(o => `<div class="card"><div class="row"><b>${o.who}</b><span class="sp"></span><span>wants ${gld(o.n)}</span>${btn('Trade', 'mtrade', `${id}:${o.id}`, { cls: 'pri', dis: a.gold < o.n || a.zone !== 'town' })}</div></div>`).join('')}` : ''}<p class="sm">The mail keeps a record of who sends what to whom.</p>`;
}
// A buyer who picked the Auction Hall has listed one rough hide for exactly the gold they ordered.
const ahTrick = id => G.co.open.filter(o => o.how === 'ah').map(o => { const c = Math.ceil(o.n * 1.05); return `<div class="card"><div class="row">${itemImg('rough_hide')}<b>Rough Hide</b><span class="sm">sold by ${o.who}</span><span class="sp"></span>${gld(c)}${btn('Buy', 'mtrick', `${id}:${o.id}`, { cls: 'pri', dis: acc(id).gold < c })}</div></div>`; }).join('');
const handed = (id, o, e, t) => { if (e) return tell(acc(id), 'Not yet', e); tell(acc(id), t, `${o.who} says ty.`, 'good'); beep(880, .07, 'triangle', .1); beep(1180, .1, 'triangle', .1, .07); };
Object.assign(A, {
  mpaste: () => { ui.draft.mto = ui.clip; }, mwho: n => { ui.draft.mto = n; },
  msend: id => { const a = acc(id), g = coinVal('mgold'), p = g > 0 && payHand(a, g), was = G.gold, r = g > 0 && !p ? ['You don\'t have that much', `You're carrying ${cash(a.gold)}.`] : mailGold(ui.draft.mto, g); if (p) { const back = Math.max(0, g - (was - G.gold)); G.gold -= back; a.gold += back; } tell(acc(id), r[0], r[1], r[2] ? 'good' : ''); if (r[2]) { ui.draft.mto = ''; coinClr('mgold'); beep(620, .06, 'triangle', .1); beep(930, .1, 'triangle', .1, .06); } else beep(220, .12); },
  mtrade: x => { const [i, k] = x.split(':'), o = G.co.open.find(o => o.id === +k); if (o) openBuyer(+i, { co: o.id, name: o.who }); },
  mtrick: x => { const [i, k] = x.split(':'), o = G.co.open.find(o => o.id === +k); if (!o) return; const a = acc(+i), nd = Math.ceil(o.n * 1.05), pd = payHand(a, nd), e = pd ? coDeliver(o.id, 'ah') : 'You aren\'t carrying that much gold.'; if (!e) getItem(a, 'rough_hide', 1); else if (pd) { G.gold -= nd; a.gold += nd; } handed(+i, o, e, 'Bought Rough Hide'); },
});
listeners.push((t, d) => {
  if (t === 'notool' && !d.a.bot.on) tell(d.a, d.n, `${d.lack} You can make one at the Anvil in Lowmere.`); if (t === 'newtool' && !d.a.bot.on) tell(d.a, d.g.n, 'You put it straight to use.', 'good');
});
