// Idle Hands - paying for things. Every shop has a checkout page, and PigeonPay keeps a record of everybody it pays, so a bad shop shows before you pay. No DOM.
// All account numbers here are made up by the game.
const ppNo = () => { const p = G.pp; if (!p.no) { const r = seeded('pigeon' + G.bankNo); p.no = 'PP-' + [0, 1].map(() => String(Math.floor(r() * 9000) + 1000)).join('-'); } return p.no; };
// host: where the checkout lives. to: the name the money really goes to. since / n / bad: PigeonPay's record. bank: asks for things no shop needs.
const SHOPS = {
  ev: { host: 'www.everdusk-online.com', n: 'Lanternworks Store', to: 'Lanternworks Entertainment, Inc.', since: '1999', n1: 48210, bad: 61 },
  barn: { host: 'www.partsbarn.com', n: 'PartsBarn', to: 'PartsBarn of Ohio, LLC', since: '1998', n1: 91644, bad: 212 },
  coin: { host: 'www.coinmule.biz', n: 'CoinMule', to: 'The Coin Mule Company', since: '2001', n1: 12930, bad: 74 },
  attic: { host: 'www.acctattic.com', n: 'AcctAttic', to: 'Attic Resale', since: '2002', n1: 1408, bad: 391, why: 'Most say the key had already been used.' },
  ru: { host: 'www.keyzforless.ru', n: 'KEYZ 4 LESS', to: 'M. Petrov, personal account', since: 'three weeks ago', n1: 41, bad: 26, why: 'Most say the key was bought with somebody else\'s card.' },
  bur: { host: BUR, n: 'BurrowNet', to: 'BurrowNet Private Lines', since: '2000', n1: 8120, bad: 40 },
  shelf: { host: SHELF, n: 'The Shelf', to: 'The Shelf', since: '2003', n1: 5377, bad: 58 },
  box: { host: 'www.boxcargames.com', n: 'Boxcar Games', to: 'Boxcar Games', since: '2000', n1: 6015, bad: 9 },
  igv: { host: 'www.igvault.net', n: 'IGVault', to: 'IG Vault Real Company Ltd', since: 'two months ago', n1: 912, bad: 365, sell: 1, why: 'Sellers say the money never came.' },
  king: { host: 'www.goldrushking.com', n: 'GoldRushKing', to: 'D. Skaggs, personal account', since: 'last week', n1: 207, bad: 207, sell: 1, why: 'Sellers say the money never came. All of them.' },
  quiet: { host: 'www.quiethour.biz', n: 'Quiet Hour', to: 'QH Consulting', since: 'last month', n1: 88, bad: 31, why: 'Buyers say nothing happened after they paid.' },
  lvl: { host: 'www.levelup4u.com', n: 'LevelUp4U', to: 'LevelUp4U', bank: 0, login: 1, none: 1 },
  lucky: { host: 'www.luckyvisitor.biz', n: 'LUCKYVISITOR', to: 'LV Members Club, Island of Nowhere', bank: 1, none: 1, fine: 'By paying you join the LUCKYVISITOR Members Club. $9.95 is taken from your bank account every day until you stop it.' },
};
// What is being bought: [shop, what it says on the order, price]. Null when there is nothing to pay.
const QUOTE = {
  buykey: x => { const S = KEYSRC[x], k = { site: 'ev', barn: 'barn', attic: 'attic', ru: 'ru' }[x]; return S && k && !(x === 'site' && G.flags.siteKey) ? [k, 'Everdusk game key', S.usd] : null; },
  renew: x => { const a = G.accs.find(a => a.id === +x); return a ? ['ev', `One month of Everdusk for ${a.user}`, SUB_USD] : null; },
  part: x => PARTS[x] ? ['barn', PARTS[x].n, PARTS[x].usd] : null, partset: x => { const L = String(x).split('+').filter(k => PARTS[k]); return L.length ? ['barn', L.map(k => PARTS[k].n).join(' and '), L.reduce((s, k) => s + PARTS[k].usd, 0)] : null; }, usedpc: () => ['barn', 'Second-hand PC', USED_PC],
  gbuy: n => ['coin', `${cash(+n)} in Everdusk`, Math.round(quoteGold(+n) / .9 * 1.7 * 100) / 100], rentline: () => ['bur', 'One private line, 7 days', LINE_USD],
  rbbuy: k => RB[k] ? ['shelf', `${RB[k].n}, one month`, RB[k].p * 4] : null, levelup: x => { const a = G.accs.find(a => a.id === +x); return a ? ['lvl', `Levels 1 to 30 for ${a.name}`, 4] : null; }, claim: () => ['lucky', 'Shipping for one free music player', 29.95],
  boxbuy: k => BOXED[k] ? ['box', `${BOXED[k].n}, full version`, BOXED[k].usd] : null, qhbuy: k => { const q = quietJob(k); return q ? ['quiet', q.n, q.usd] : null; },
};
const record = S => S.none ? '<p class="bad"><b>PigeonPay has never heard of them.</b></p>' : `<table class="rec"><tr><td>With PigeonPay since</td><td>${S.since}</td></tr><tr><td>Payments</td><td>${fmt(S.n1)}</td></tr><tr><td>Complaints</td><td class="${S.bad / S.n1 > .1 ? 'bad' : 'good'}"><b>${fmt(S.bad)}</b>, ${S.bad / S.n1 >= .995 ? 'every single one' : S.bad / S.n1 > .1 ? `about ${Math.round(S.bad / S.n1 * 10) || 1} in 10` : 'less than 1 in 100'}</td></tr></table>${S.why ? `<p class="bad">${S.why}</p>` : ''}`;
const auto = k => `<input class="af" data-c="draft" data-x="${k}" maxlength="24" size="16" value="${esc(ui.draft[k] ?? '')}" autocomplete="off" aria-label="${k === 'ck_pp' ? 'PigeonPay number' : 'Bank account number'}">`;
function checkout(k) {
  const c = ui.cart, S = SHOPS[k]; if (!c || c.shop !== k) return `<h2>Your order</h2><p>There's nothing here.</p>${lnk('Back to the shop', S.host)}`;
  if (c.done) return `<h2>${c.ok ? 'Thank you for your order' : 'That didn\'t go through'}</h2><div class="card"><p><b>${esc(c.what)}</b></p><p>${c.ok ? c.sell ? `Order number ${c.no}. The money comes to ${esc(ppNo())}.` : `Paid ${usd(c.usd)} to ${esc(S.to.replace(/\.$/, ''))}. Order number ${c.no}.` : esc(c.err || 'No money was taken.')}</p></div>${lnk('Back to the shop', c.back || S.host)}`;
  if (!c.sell && !S.bank && !S.login && !ppOk()) return `<h2>Checkout</h2>${noPP()}`;
  const guardMsg = G.inst.guard && (S.bank || S.login) ? `<div class="hgbar">${im('guard', 16)} <b>HouseGuard:</b> this page asks for ${S.bank ? 'your bank PIN' : 'your game password'}. A real shop never does.</div>` : '';
  const short = !c.sell && funds() < c.usd;
  return `${guardMsg}<h2>${c.sell ? 'Where should the money go?' : 'Checkout'}</h2><table><tr><th>${c.sell ? 'You sell' : 'You buy'}</th><th class="r">${c.sell ? 'They promise' : 'Price'}</th></tr><tr><td>${esc(c.what)}</td><td class="r"><b>${usd(c.usd)}</b></td></tr></table>
  <div class="card"><p>${c.sell ? 'Paid by' : 'Money goes to'}: <b>${esc(S.to)}</b></p>${record(S)}</div>
  <div class="card">${S.bank ? `<p>First Plains account number ${auto('ck_bank')}</p><p>Online banking PIN <input data-c="draft" data-x="ck_pin" maxlength="4" size="5" value="${esc(ui.draft.ck_pin || '')}" autocomplete="off" aria-label="PIN"></p>` : S.login ? `<p>Your Everdusk username and password will be sent to them. They ask you not to change it.</p>` : `<p>PigeonPay number ${auto('ck_pp')} ${linked(k) ? '<span class="sm">Remembered from last time.</span>' : `${ppClip() ? btn('Paste', 'pppaste', 'ck_pp') : ''}<br><span class="sm">The first time in a shop, you type it in. It's on ${lnk('your PigeonPay page', 'www.pigeonpay.com')}.</span>`}</p>`}${S.fine ? `<p class="fine">${S.fine}</p>` : ''}
  ${ui.ckErr ? `<p class="bad"><b>${esc(ui.ckErr)}</b></p>` : ''}${short ? '<p class="bad">You don\'t have enough money for this.</p>' : ''}<p class="row">${btn(c.sell ? 'Place order' : `Pay ${usd(c.usd)}`, 'ckpay', '', { cls: 'big', dis: short })}${btn('Cancel', 'ckno')}</p></div>`;
}
for (const k in SHOPS) PAGES[SHOPS[k].host + '/checkout'] = { t: SHOPS[k].n + ': Checkout', s: (PAGES[SHOPS[k].host] || { s: 'plain' }).s, d: '', k: '', b: () => checkout(k) };
site('www.pigeonpay.com/lookup', 'pig', 'PigeonPay: Look somebody up', 'See how long a shop has been here and how many people complained about it.', 'pigeonpay lookup shop record complaints scam check seller trust', () => `<h2>Look somebody up</h2><p>Before you pay a shop, or let one pay you, see what happened to everybody else.</p>${Object.values(SHOPS).map(S => `<div class="card"><b>${S.n}</b>${record(S)}</div>`).join('')}`);
{ const p0 = PAGES['www.pigeonpay.com'].b; PAGES['www.pigeonpay.com'].b = () => { const h = p0(); return ppOk() ? h.replace('<span>Linked to First Plains', `<span>Linked to First Plains`).replace('<div class="cols">', `${ppSites()}<p>${lnk('Look up a shop before you pay it', 'www.pigeonpay.com/lookup')}</p><div class="cols">`) : h; }; }
// A club that keeps taking money until you stop it at the bank.
{ const h0 = hourly; hourly = h => { h0(h); const c = G.club; if (c && c.on && G.t >= c.next) { c.next += DAY; money(-Math.min(9.95, Math.max(0, G.usd)), 'LV MEMBERS CLUB'); c.n++; } }; }
{ const b0 = PAGES['online.firstplains.com'].b; PAGES['online.firstplains.com'].b = () => (G.bank && G.club && G.club.on ? `<div class="card lim"><b>LV MEMBERS CLUB takes $9.95 a day from this account.</b><p>Did you agree to that?</p>${btn('Block them', 'clubstop', '', { cls: 'big' })}</div>` : '') + b0(); }
