// Idle Hands - trade tools, professions, rarities, player auctions, PigeonPay, game keys, CoinMule orders and server maintenance. No DOM.

// ---------- professions and tools ----------
delete SKILLS.craft;
Object.assign(SKILLS, { smith: 'Smithing', alch: 'Alchemy', carp: 'Carpentry', cook: 'Cooking', leather: 'Leatherworking' });
const PROF = {
  mining: { from: 'veins', tool: 'pick', c: '#8a94a4', k: 'ore', d: 'Digs ore out of veins.' }, herbs: { from: 'plants', tool: 'sickle', c: '#86c45a', k: 'leaf', d: 'Picks herbs for potions.' },
  wood: { from: 'trees', tool: 'axe', c: '#a9794a', k: 'log', d: 'Fells trees for timber.' }, fishing: { from: 'shoals', tool: 'rod', c: '#a8c8dc', k: 'fish', d: 'Pulls fish out of rivers and ponds.' },
  smith: { uses: 'ore', c: '#7f8da3', k: 'bar', d: 'Turns ore into bars, and bars into weapons and tools.' }, alch: { uses: 'herbs', c: '#e05a6a', k: 'potion', d: 'Turns herbs into potions.' }, carp: { uses: 'wood', c: '#c89a60', k: 'log', d: 'Turns logs into planks and fishing rods.' },
  cook: { uses: 'fish', c: '#e0b070', k: 'pie', d: 'Turns fish into food that heals.' }, leather: { uses: 'hides', c: '#a5815c', k: 'hide', d: 'Turns hides into leather and armor.' },
};
const RANKS = [[1, 'Beginner'], [15, 'Apprentice'], [35, 'Journeyman'], [55, 'Expert'], [75, 'Artisan'], [100, 'Master']], rankName = n => RANKS.filter(r => n >= r[0]).pop()[1];
const TOOL_SKILL = { pick: 'mining', sickle: 'herbs', axe: 'wood', rod: 'fishing' }, TOOL_N = { pick: 'Pickaxe', sickle: 'Sickle', axe: 'Hatchet', rod: 'Fishing Rod' };
const METAL = [['tin', 'Tin', '#f2ecd6', 5, 45], ['iron', 'Iron', '#7f8da3', 22, 170], ['dusk', 'Duskite', '#a57fe0', 46, 420], ['star', 'Starmetal', '#a5f1f5', 70, 950]];
METAL.forEach(([k, n, c, sk, p], i) => {
  const bar = k + '_bar', log = i < 2 ? 'alder' : 'ironbark';
  for (const t of ['pick', 'sickle', 'axe', 'rod']) { const id = `${k}_${t}`; ITEMS[id] = { n: `${n} ${TOOL_N[t]}`, p: Math.round(p * (t === 'sickle' ? .8 : 1)), d: [60, 44, 32, 20][i], c, t: 'gear', slot: t, pow: i + 1, sk: Math.max(1, sk - 4) }; RECIPES[id] = t === 'rod' ? { in: i ? { [log]: 5 + i * 3, [bar]: i } : { alder: 5 }, sk, t: 3 + i, m: 'smith', pr: 'carp' } : { in: { [bar]: (t === 'sickle' ? 2 : 3) + (i > 1 ? 1 : 0), [log]: 2 }, sk, t: 3 + i, m: 'smith', pr: 'smith' }; }
});
Object.assign(ITEMS, { alder_plank: { n: 'Alder Plank', p: 11, d: 320, c: '#d0a068', t: 'refined' }, bark_plank: { n: 'Ironbark Plank', p: 33, d: 220, c: '#8a7664', t: 'refined' }, soft_leather: { n: 'Soft Leather', p: 16, d: 260, c: '#c89a70', t: 'refined' }, boar_leather: { n: 'Boar Leather', p: 35, d: 200, c: '#9a6448', t: 'refined' } });
Object.assign(RECIPES, { alder_plank: { in: { alder: 2 }, sk: 1, t: 1, m: 'refine', pr: 'carp' }, bark_plank: { in: { ironbark: 2 }, sk: 18, t: 1.3, m: 'refine', pr: 'carp' }, soft_leather: { in: { rough_hide: 2 }, sk: 1, t: 1, m: 'refine', pr: 'leather' }, boar_leather: { in: { boar_hide: 2 }, sk: 18, t: 1.3, m: 'refine', pr: 'leather' } });
const PR_OF = { fried_fin: 'cook', eel_pie: 'cook', mend_draught: 'alch', ghost_tonic: 'alch', ember_elixir: 'alch', hide_jerkin: 'leather', boar_mail: 'leather', veil_robe: 'leather' };
for (const k in RECIPES) RECIPES[k].pr = RECIPES[k].pr || PR_OF[k] || 'smith';
// Everybody starts with worn tools. Harder veins, plants, trees and fish need a better one, and those are made, not bought.
const TIER = { iron: 1, ghost: 1, bark: 1, eel: 1, dusk: 2, ember: 2, star: 3, sun: 3, lily: 3, pbark: 2, lampf: 2 }, TOOL_FOR = { mining: 'pick', herbs: 'sickle', wood: 'axe', fishing: 'rod' };
const wornTool = t => ({ n: 'Worn ' + TOOL_N[t], slot: t, pow: 0, r: 0, lv: 1, worn: 1 }), giveTools = a => { for (const t in TOOL_N) if (!a.gear[t]) a.gear[t] = wornTool(t); };
const toolLack = (a, type) => { const t = TOOL_FOR[NODES[type].skill], g = a.gear[t], w = TIER[type] || 0; return (g ? g.pow : 0) >= w ? '' : `Needs a ${METAL[w - 1][1]} ${TOOL_N[t]} or better.`; };
const toolCol = g => g && g.pow ? METAL[g.pow - 1][2] : '#9a8a78';
const toolOf = (a, sk) => a.gear[PROF[sk].tool], toolSpeed = (a, sk) => { const g = toolOf(a, sk); return g ? [0, .12, .26, .42, .6][g.pow] + g.r * .05 : 0; }, toolYield = (a, sk) => { const g = toolOf(a, sk); return (g ? g.pow * .02 + g.r * .03 : 0) + Math.floor(a.sk[sk] / 25) * .03; };

// ---------- rarity: extra stats, tools, legendaries, masterwork ----------
const STATS = { hp: ['health', .04, 'the Boar'], arm: ['armor', .05, 'the Shell'], atk: ['attack', .04, 'the Hook'], haste: ['attack speed', .03, 'the Crow'], crit: ['critical chance', .025, 'the Needle'], regen: ['health regained', .15, 'the Hearth'], gold: ['gold from kills', .08, 'the Toll'], luck: ['luck', .1, 'the Magpie'], move: ['walking speed', .03, 'the Road'], xp: ['experience', .03, 'the Lamp'], gather: ['gathering speed', .03, 'the Season'], leech: ['of damage as health', .01, 'the Leech'] };
const LEGEND = { w: ['Gerald', 'Last Orders', 'The Long Wick'], h: ['Crown of the Night Bus'], a: ['Coat of Forty Pockets', 'The Tollkeeper\'s Sunday Best'], b: ['Eleven Leagues, Uphill'], c: ['A Very Good Button', 'Mother Tallow\'s Thumb'], s: ['The Weight of It'], k: ['Half a Curtain'], g: ['Other People\'s Hands'], e: ['One More Hole'], l: ['Trousers of the Last Mayor'], r: ['Nobody\'s Wedding'], t: ['Something in a Box'], pick: ['Bridgebreaker'], sickle: ['Widow\'s Gardener'], axe: ['Forest\'s Apology'], rod: ['The One That Didn\'t'] };
const uid = g => g.u || (g.u = 'g' + G.nextId++);
function dress(g) {
  uid(g); if (!g.r) return g; const tool = TOOL_SKILL[g.slot], pool = tool ? ['gather', 'luck', 'move', 'xp'] : Object.keys(STATS), small = 'skgelrt'.includes(g.slot), n = Math.min(small ? 2 : 3, g.r); g.st = {};
  while (Object.keys(g.st).length < n) { const k = pick(pool); if (!g.st[k]) g.st[k] = Math.round(STATS[k][1] * (1 + (g.r - 1) * .4) * (small ? .6 : 1) * rnd(.85, 1.2) * 1000) / 1000; }
  if (g.r === 4) g.n = pick(LEGEND[g.slot]); else if (!/ of /.test(g.n)) g.n += ' of ' + STATS[Object.keys(g.st)[0]][2]; return g;
}
const worth = g => TOOL_SKILL[g.slot] ? g.pow * 10 + g.r * 2 : g.pow * (1 + .06 * Object.keys(g.st || {}).length);
function masterwork(a, id) { if (ITEMS[id].slot === 'bg') return false;
  if (!ITEMS[id].slot) return false; const s = a.sk[RECIPES[id].pr], x = Math.random(), r = s >= 90 && x < .001 + s * .00004 ? 4 : s >= 60 && x < .008 + s * .0002 ? 3 : x < .04 + s * .0006 ? 2 : x < .16 + s * .0015 ? 1 : 0; if (!r) return false;
  const g = craftedGear(id); g.r = r; g.by = a.name; if (!TOOL_SKILL[g.slot]) g.pow = Math.round(g.pow * RAR[r].m); dress(g); G.gear.push(g); emit('master', { a, g }); return true;
}

// ---------- selling to other players ----------
const askOf = g => Math.max(4, Math.round(gearValue(g) * 2.4)), AUC_MAX = 16;
let playerName = () => { const on = Object.keys(LIVES).filter(n => !G.ppl[n].gone && inHours(LIVES[n].h, hourOf())); return pick(on.length ? on : Object.keys(LIVES)); };
function listGear(g, p) { if (G.auc.length >= AUC_MAX) return 'You can have 16 auctions at a time.'; p = Math.floor(p); if (!(p > 0)) return 'Set a price first.'; const fee = Math.max(1, Math.round(p * .02)), i = G.gear.indexOf(g); if (i < 0) return 'You have to be carrying it.'; if (!payHand(hand(), fee)) return `The listing fee is ${cash(fee)}. You aren't carrying that much.`; G.gold -= fee; G.gear.splice(i, 1); G.auc.unshift({ id: G.nextId++, g, p, till: G.t + 2 * DAY, seen: 0 }); emit('listed', { g, p }); return ''; }
function unlist(id) { const l = G.auc.find(l => l.id === id); if (l) { G.auc = G.auc.filter(q => q !== l); getGear(hand(), l.g); } }
function buyListing(id) { const l = G.ahl.find(l => l.id === id); const a = hand(); if (!l || !a) return false; if (bagCount(a) >= bagCap(a)) { emit('nofit', { a }); return false; } if (!payHand(a, l.p)) return false; G.gold -= l.p; G.ahl = G.ahl.filter(q => q !== l); getGear(a, l.g); return true; }
function auctionHour() {
  G.auc = G.auc.filter(l => { const q = l.p / askOf(l.g), c = q > 2.3 ? 0 : Math.min(.42, .15 * Math.exp(-2.3 * (q - 1))); if (G.down) return true; l.seen += Math.random() < .6 ? 1 : 0; if (Math.random() < c) { const v = Math.round(l.p * .95), who = playerName(); G.gold += v; G.stats.gold += v; G.stats.items++; G.flags.aucSold = (G.flags.aucSold || 0) + 1; G.sales.unshift({ n: l.g.n, r: l.g.r, p: l.p, who, t: G.t }); G.sales.length = Math.min(12, G.sales.length); emit('aucsold', { l, who, v }); return false; } if (G.t > l.till) { G.gear.push(l.g); emit('aucback', { l }); return false; } return true; });
  G.ahl = G.ahl.filter(l => l.till > G.t && Math.random() > .03); const top = Math.max(3, ...G.accs.map(lvTop)); while (G.ahl.length < 9) { const g = makeGear(Math.max(1, top + ri(-3, 3)), 2.4); G.ahl.push({ id: G.nextId++, g, by: playerName(), p: Math.max(3, Math.round(askOf(g) * rnd(.72, 1.6))), till: G.t + ri(8, 40) * 60 }); }
  G.bids = G.bids.filter(b => b.till > G.t && bidItem(b)); const a = G.accs.find(a => a.online && !a.bot.on); if (!a || G.down || G.bids.length || Math.random() > .07) return;
  const L = (a.pack || []).filter(g => g.r >= 2); if (!L.length) return; const g = pick(L), near = Z[a.zone].npcs.filter(p => !p.rv && !p.follow && G.ppl[p.name]).map(p => p.name), who = near.length ? pick(near) : playerName(), b = { id: G.nextId++, u: uid(g), acc: a.id, who, gold: Math.round(askOf(g) * rnd(.75, 1.2)), till: G.t + 720 }; G.bids.push(b); say(a.zone, who, pick([`hey is that ${g.n}? ${cash(b.gold)} for it`, `WTB your ${g.n}. ${cash(b.gold)}?`, `I will give you ${cash(b.gold)} for ${g.n} right now`]), a.id, 'w'); emit('bid', { a, b, g });
}
const bidItem = b => { const a = G.accs.find(a => a.id === b.acc); return a && (a.pack || []).find(g => g.u === b.u); };
function takeBid(id, yes) { const b = G.bids.find(b => b.id === id); if (!b) return; G.bids = G.bids.filter(q => q !== b); const a = G.accs.find(a => a.id === b.acc), g = bidItem(b); if (!yes || !g) { if (a) say(a.zone, a.name, 'no thanks', a.id, 'r'); return; } const L = G.gear.includes(g) ? G.gear : a.pack; L.splice(L.indexOf(g), 1); getGold(a, b.gold); G.stats.gold += b.gold; G.flags.aucSold = (G.flags.aucSold || 0) + 1; G.sales.unshift({ n: g.n, r: g.r, p: b.gold, who: b.who, t: G.t }); if (LIVES[b.who]) addRel(b.who, 6); say(a.zone, b.who, pick(['ty!!', 'pleasure', 'omg thank you']), a.id, 'w'); emit('bidsold', { a, b, g }); }
// A bot that sells everything clears out common and uncommon loot. Better things wait for you.
function botAuction(a) { G.gear = G.gear.filter(g => { if (g.r > 1 || TOOL_SKILL[g.slot] || g.made) return true; const v = gearValue(g); G.gold += v; G.stats.gold += v; a.flow += v * .3; return false; }); }

// ---------- PigeonPay ----------
const ppOk = () => !!(G.pp && G.pp.link === 2), ppFree = () => ppOk() && !G.pp.hold ? G.pp.bal : 0, funds = () => G.usd + ppFree(), digits = s => String(s).replace(/\D/g, '');
function ppTx(n, why) { G.pp.bal = Math.max(0, Math.round((G.pp.bal + n) * 100) / 100); G.pp.tx.unshift({ t: G.t, n, why }); if (G.pp.tx.length > 50) G.pp.tx.pop(); }
function payIn(n, why) { if (!ppOk()) return money(n, why); ppTx(n, why); G.stats.usd += n; G.pp.in += n; if (G.pp.in > 300 && !G.pp.rev && !G.pp.hold) { G.pp.hold = 1; mail('PigeonPay', 'Your account is limited', 'A lot of money has arrived in a short time and one of our pigeons is worried. Sign in and tell us what you sell. Your balance stays where it is until then.', ['Sign in to PigeonPay', 'www.pigeonpay.com']); emit('pphold'); } }
function ppOut(n, now) { if (!ppOk() || G.pp.hold || n > G.pp.bal + .001 || !(n > 0)) return false; ppTx(-n, 'Transfer to First Plains'); if (now) money(n, 'PigeonPay transfer', 1); else G.pending.push({ at: G.t + 360, usd: n, why: 'PigeonPay transfer', xfer: 1 }); return true; }
function ppTop(n) { if (!ppOk() || !(n > 0) || G.usd < n) return false; money(-n, 'To PigeonPay'); ppTx(n, 'From First Plains'); return true; }
function ppLink(no) { const p = G.pp; if (!G.bank) return 'First Plains doesn\'t know that number. Turn on online banking first.'; if (digits(no) !== digits(G.bankNo)) return 'First Plains doesn\'t know that number.'; p.link = 1; p.depAt = G.t + 120; p.dep = [ri(11, 97), ri(11, 97)]; p.sent = 0; p.tries = 0; return ''; }
function ppCheck(x, y) { const p = G.pp, c = v => { const f = parseFloat(String(v).replace(/[^\d.]/g, '')); return f >= 1 ? Math.round(f) : Math.round(f * 100); }, v = [c(x), c(y)].sort().join(), d = p.dep.slice().sort().join(); if (!p.sent) return 'The payments haven\'t landed yet.'; if (v !== d) { if (++p.tries >= 3) { ppLink(G.bankNo); return 'That\'s three wrong tries. We are sending two new payments.'; } return 'Those aren\'t the amounts we sent.'; } p.link = 2; emit('ppok'); return ''; }
const PP_ASK = [['Gold, in a video game', 2880, 'Thank you for your honesty. We don\'t love that. Your money is on hold for two days while we think about it.'], ['Collectible coins', 0, 'Lovely hobby. Your account is back to normal.'], ['Consulting', 720, 'That could mean anything. We are holding your money for twelve hours.'], ['I repair printers', 0, 'You poor thing. Your account is back to normal.']];
function ppAnswer(i) { const p = G.pp, q = PP_ASK[i]; if (p.hold !== 1 || !q) return; p.rev = 1; p.hold = q[1] ? G.t + q[1] : 0; mail('PigeonPay', 'About your account', q[2]); emit('ppans', { ok: !q[1] }); }
function payHour() { const p = G.pp; if (p.link === 1 && !p.sent && G.t >= p.depAt) { p.sent = 1; p.dep.forEach(c => money(c / 100, 'PIGEONPAY TEST PAYMENT', 1)); emit('ppsent'); } if (p.hold > 1 && G.t > p.hold) { p.hold = 0; mail('PigeonPay', 'Your account is back to normal', 'We looked into it and lost interest. Your money is yours again.'); emit('ppfree'); } G.rateH.push(Math.round(usdRate() * 100) / 100); if (G.rateH.length > 72) G.rateH.shift(); }

// ---------- game keys: real codes you have to type ----------
const KCH = 'ACDEFGHJKLMNPQRTUVWXY34679', keyNorm = s => String(s).toUpperCase().replace(/[^A-Z0-9]/g, ''), newCode = () => [0, 1, 2, 3].map(() => Array.from({ length: 4 }, () => pick([...KCH])).join('')).join('-');
const DEE_KEY = 'E7RD-USK4-LAMP-0014';
const KEYSRC = {
  site: { n: 'Lanternworks Store', usd: 20, wait: 120, why: 'Everdusk game key' }, barn: { n: 'PartsBarn', usd: 28, wait: DAY, why: 'PartsBarn: Everdusk, boxed' },
  attic: { n: 'AcctAttic', usd: 15, wait: 60, used: .3, why: 'AcctAttic: game key' }, ru: { n: 'KEYZ 4 LESS', usd: 6, wait: 10, used: .2, bad: .5, why: 'KEYZ 4 LESS' }, dm: { n: 'A friend of a friend', wait: 30 },
};
function shipKey(src, wait, by) { G.ship.push({ at: G.t + (wait ?? KEYSRC[src].wait), src, by }); }
function orderKey(src) {
  const S = KEYSRC[src]; if (!ppOk()) return 'They only take PigeonPay.'; if (src === 'site' && G.flags.siteKey) return 'One copy for each customer. We remember your PigeonPay.'; if (src === 'barn' && G.t - (G.flags.barnKey ?? -99999) < 5 * DAY) return 'Out of stock. More boxes arrive in a few days.';
  if (!spend(S.usd, S.why)) return 'You don\'t have enough money.'; if (src === 'site') G.flags.siteKey = 1; if (src === 'barn') G.flags.barnKey = G.t; shipKey(src); emit('keyorder', { src }); return '';
}
function keyArrives(o) {
  const S = KEYSRC[o.src], k = { c: newCode(), src: o.src, bad: Math.random() < (S.bad || 0) ? 1 : 0, dead: Math.random() < (S.used || 0) ? 1 : 0, usd: S.usd || 0 }; G.keys.push(k);
  const M = { site: ['Your Everdusk key', 'Thank you for your purchase. Your key is below. It works once.'], barn: ['Your parcel has arrived', 'One boxed copy of Everdusk, slightly dented. Mrs. Abelard signed for it. The key is on the back of the manual.'], attic: ['key', 'here you go. as is.'], ru: ['YOUR KEY!!!', 'thank you for buy. give 5 star'], dm: ['the thing', 'from me to you. type it in exactly.'] }[o.src]; mail(o.by || S.n, M[0], M[1] + `\n\n${k.c}\n\nThe game asks for it when you start it with a new account.`); G.mail[0].key = k.c;
}
function redeem(txt) {
  if (G.accs.length && G.t < (G.flags.keyLock || 0)) return 'Too many wrong keys. Try again in an hour.'; const c = keyNorm(txt), k = G.keys.find(k => keyNorm(k.c) === c), dk = keyNorm(DEE_KEY); if (!k && c.slice(0, 9) === dk.slice(0, 9) && c.slice(-6) === dk.slice(-6) && c.length <= 16) { G.flags.keyTries = (G.flags.keyTries || 0) + 1; return 'Nearly! Everything is right except the letter under the coffee. The third group is a word: L _ M P. You light it when it gets dark.'; } if (c.length < 16) return 'A key has sixteen letters and numbers.';
  if (!k) { G.flags.keyTries = (G.flags.keyTries || 0) + 1; if (G.flags.keyTries % 6 === 0) G.flags.keyLock = G.t + 60; return /O/.test(c) ? 'That key is not valid. Our keys never contain the letter O.' : 'That key is not valid.'; } if (k.spent) return 'You have already used that key.'; if (k.dead) { k.told = 1; return 'That key was used by somebody else in 2003.'; } return k;
}
function disputeKey(c) { const k = G.keys.find(k => k.c === c); if (!k || !k.told || k.disp) return; k.disp = 1; if (Math.random() < .75) { G.pending.push({ at: G.t + 600, usd: k.usd, why: `PigeonPay: refund from ${KEYSRC[k.src].n}` }); mail('PigeonPay', 'Your dispute', 'We agree that a used key is not a key. Your money is on its way back.'); } else mail('PigeonPay', 'Your dispute', 'The seller sent us a photo of a cat. We found in favor of the cat.'); }

// ---------- CoinMule: orders from people who want gold ----------
const CO_LV = [[0, 'New seller', 10], [3, 'Known seller', 8], [10, 'Trusted seller', 6], [25, 'Mule of the Month', 4]], coLv = () => CO_LV.filter(l => G.co.sales >= l[0]).length - 1, coFee = () => CO_LV[coLv()][2] / 100;
const CO_WHO = ['busydad71', 'raidnight_rob', 'princess_ouch', 'Mr. Tibbs', 'offpeak', 'lunchbreak', 'K. Lindqvist', 'sirbuysalot', 'two_jobs', 'grandma_gwen', 'nightnurse', 'xX_paid_Xx', 'Dr. Oduya', 'bignose', 'allowance_day'], CO_WHY = ['Wants a mule before the weekend', 'Repairs. So many repairs', 'His son sold his armor', 'Has a job and no time', 'Buying a guild hall that doesn\'t exist', 'For a birthday', 'Doesn\'t want to talk about it', 'Lost a bet about boars', 'New sword, same person'];
const CO_HOW = { meet: { n: 'Meet and trade', d: 'They wait by the mailbox in Lowmere and you hand it over yourself. You keep a screenshot, so nobody can say it never came.', wait: 30, cut: 0 }, mail: { n: 'In-game mail', d: 'You don\'t have to be there. Shows up in the game\'s mail records.', wait: 90, cut: 0 }, ah: { n: 'Auction trick', d: 'They put up one rough hide for a silly price and you buy it. The Auction Hall keeps 5%.', wait: 150, cut: .05 } };
function coFill() { const C0 = G.co, lv = coLv(); C0.open = C0.open.filter(o => o.till > G.t); while (C0.open.length < 4 + lv) { const st = pick([1, 2, 3, 3, 4, 4, 5, 5]), big = (1 + Math.min(40, C0.sales) * .3) * (1 + G.stage * .5), n = Math.max(50, Math.round(pick([60, 90, 140, 220]) * big * rnd(.7, 1.3) / 10) * 10); C0.open.push({ id: G.nextId++, who: pick(CO_WHO), st, n, per: Math.round(usdRate() * rnd(.95, 1.12) * (1 + (5 - st) * .07) * 100) / 100, why: pick(CO_WHY), till: G.t + ri(5, 20) * 60 }); } }
const coPay = o => Math.round(o.n / 100 * o.per * (1 - coFee()) * 100) / 100, coRisk = (o, how) => [.4, .24, .11, .04, .01][o.st - 1] * (how === 'meet' ? .1 : how === 'ah' ? .6 : 1);
function coDeliver(id, how) {
  const o = G.co.open.find(o => o.id === id), H = CO_HOW[how]; if (!o || !H) return 'That order has gone.'; const need = Math.ceil(o.n * (1 + H.cut)); if (G.gold < need) return `You need ${cash(need)}.`; if (G.down) return 'Everdusk is down. Wait for it to come back.'; if (how === 'meet' && !G.accs.some(a => a.online && a.zone === 'town')) return 'Log in and stand in Lowmere first.';
  G.gold -= need; G.rateP += o.n * .7; G.econ = Math.max(0, G.econ - o.n / 3200); const a = G.accs.find(a => !a.banned); if (a && how === 'mail') a.flow += o.n * 1.2; G.co.open = G.co.open.filter(q => q !== o); if (how === 'meet') { const q = Z.town.npcs.find(p => p.co === o.id); if (q) Object.assign(q, { co: 0, meet: 0, wait: 3 }); } const bad = Math.random() < coRisk(o, how), u = coPay(o);
  G.pending.push({ at: G.t + H.wait, usd: u, why: `CoinMule: ${cash(o.n)} to ${o.who}`, bad: bad ? 'CoinMule' : 0, order: o, how }); G.co.hist.unshift({ who: o.who, n: o.n, u, t: G.t, how, bad: 0, id: o.id }); G.co.hist.length = Math.min(15, G.co.hist.length); G.flags.soldGold = (G.flags.soldGold || 0) + o.n; emit('goldsold', { g: o.n, u, via: 'order' }); return '';
}
// Taking an order is only a promise. The gold is handed over inside Everdusk: by mail, by trade, or through the Auction Hall.
const GOLD_TO = { dee: 'Ladle', coin: 'Mulebert', igv: 'IGV_Buyer09', king: 'GoldrushKing' };
function coAccept(id, how) { const o = G.co.open.find(o => o.id === id); if (!o || !CO_HOW[how]) return 'That order has gone.'; if (!ppOk()) return 'Set up PigeonPay first.'; if (!linked('coin')) return 'Link your PigeonPay on this page first.'; o.how = how; o.till = Math.max(o.till, G.t + 12 * 60); if (how === 'meet') syncPeople(); return ''; }
const coTodo = o => o.how === 'mail' ? `Mail ${cash(o.n)} to ${o.who} from the mailbox in Lowmere.` : o.how === 'meet' ? `${o.who} is waiting ${coSpot(o).t}. Click them, put ${cash(o.n)} in the trade window, and accept.` : `${o.who} has put a rough hide in the Auction Hall for ${cash(Math.ceil(o.n * 1.05))}. Buy it.`;
const gname = s => String(s || '').toLowerCase().replace(/[^a-z0-9_]/g, '');
// Mails gold from the vault to another player. Returns [title, text, ok].
function mailGold(to, g) {
  const n = gname(to); g = Math.floor(+g || 0); if (G.down) return ['The mail is not running', 'Everdusk is down.']; if (!n) return ['Who is it for?', 'Write a character\'s name first.']; if (!(g > 0)) return ['How much?', 'Write an amount.']; if (G.gold < g) return ['You don\'t have that much', 'You can only send gold you are carrying.'];
  const sent = w => { G.mrec = [w, ...(G.mrec || []).filter(q => q !== w)].slice(0, 6); return ['Mail sent', `${cash(g)} is on its way to ${w}.`, 1]; };
  if (n === 'ladle') {
    if (!G.flags.b_spark) { msg('dee', 'why did you just mail me money. I sent it back. buy a hat'); return ['Ladle sent it back', '"buy a hat"']; }
    const L = deeLeft(), k = Math.min(g, L); if (L < 50) { msg('dee', 'he\'s spent his lunch money for today. I mailed your gold back, try me tomorrow'); return ['Ladle sent it back', 'She can\'t take any more today.']; } if (g < 50) { msg('dee', `${cash(g)}?? he wants at least fifty silver at a time. I sent it back`); return ['Ladle sent it back', 'Send 50 silver or more at a time.']; }
    const u = sellGold(k, 'dee'); msg('dee', `got it! ${cash(k)}. he'll give me $${u.toFixed(2)} at lunch and I'll put it in your bank${k < g ? `. he couldn't take all of it so I mailed ${cash(g - k)} back` : ''}`); return sent('Ladle');
  }
  const o = G.co.open.find(o => o.how === 'mail' && gname(o.who) === n); if (o) { if (g !== o.n) return ['That isn\'t what you agreed', `${o.who} ordered ${cash(o.n)}.`]; const e = coDeliver(o.id, 'mail'); return e ? ['Not sent', e] : sent(o.who); }
  const via = ['coin', 'igv', 'king'].find(v => gname(GOLD_TO[v]) === n); if (via) { const q = (G.gord || {})[via]; if (!q) return [`${GOLD_TO[via]} sent it back`, 'They weren\'t expecting anything from you.']; if (g !== q.g) return ['That isn\'t what you agreed', `You agreed on ${cash(q.g)}.`]; delete G.gord[via]; sellGold(g, via); return sent(GOLD_TO[via]); }
  const p = Object.keys(LIVES).find(k => gname(k) === n); return p ? [`${p} sent it back`, 'They thought it was a mistake.'] : [`Nobody is called ${String(to).slice(0, 20)}`, 'Check the spelling.'];
}
listeners.push((t, d) => { if (!G || !G.co) return; if (t === 'paid' && d.order) { G.co.sales++; const h = G.co.hist.find(h => h.id === d.order.id); if (h) h.done = 1; } if (t === 'scammed' && d.order) { const h = G.co.hist.find(h => h.id === d.order.id); if (h) h.bad = 1; mail('CoinMule', `${d.order.who} opened a dispute`, `${d.order.who} says the ${cash(d.order.n)} never arrived. You couldn't show that it did, so we refunded them. Meeting in person gets you a screenshot. Buyers with more stars argue less.`); } });

// ---------- the servers going down ----------
function planDown(k, mins, id) { if (G.dnp || G.down) return; G.dnp = { at: G.t + mins, k, id }; emit('shut', { mins, k }); }
// Some maintenance is only a quick restart: nothing to download, nothing moves in memory, and running bots come straight back.
const quietWeek = () => { const p = patchFor(G.patch); return p.sz === 'small' && !p.dl; };
function goDown(k, mins, id) {
  if (G.down) { G.dn = { k, t0: G.t, till: G.t + mins }; return; } G.down = true; G.dn = { k, t0: G.t, till: G.t + mins, q: k === 'weekly' && quietWeek() ? 1 : 0 }; G.accs.forEach(a => { if (a.bot.on) a.bot.resume = has('gather'); if (a.online) { a.wasOn = 1; logout(a); } }); emit('down', { k, id, q: G.dn.q });
}
function goUp() { const k = (G.dn || {}).k, q = (G.dn || {}).q; if (q && (G.cv || 0) === (G.rv || 0)) G.cver = verNo(); G.down = false; G.dn = null; G.rv = (G.rv || 0) + (k === 'attack' || q ? 0 : 1); for (const q of ['files', 'inst']) delete G[q].epatch; G.dl = G.dl.filter(d => d.id !== 'epatch'); if (G.trash) G.trash = G.trash.filter(t => t.k !== 'f:epatch'); G.accs.forEach(a => { a.wasOn = 0; }); resumeBots(); emit('up', { k, q }); }
// Every time the realm comes back it runs a newer version, and the copy on this PC has to be updated by hand.
const verNo = () => (G.news[0] || { v: '1.0.0' }).v, needPatch = () => !!G.inst.everdusk && (G.cv || 0) < (G.rv || 0);
function resumeBots() { if (G.down || G.hotfix > 0 || G.strike || needPatch()) return; G.accs.forEach(a => { if (a.bot.resume) { a.bot.resume = false; startBot(a); } }); }
function patchDone() { G.cv = G.rv || 0; G.cver = verNo(); resumeBots(); emit('patched'); }
const WARN = [20, 120, 180, 210, 230];
function downTick(t0) {
  const p = G.dnp; if (p) [150, 60, 20].forEach(w => { if (p.at - t0 > w && p.at - G.t <= w) emit('shut', { mins: w, k: p.k }); }); if (p && G.t >= p.at) { G.dnp = null; if (!G.down) { if (p.k === 'live') livePatch(); if (p.k === 'strike') fireStrike(strikeOf(p.id)); goDown(p.k, 60, p.id); } }
  if (G.down && !(G.dn && G.dn.k === 'weekly') && (!G.dn || G.t >= G.dn.till) && !(mxDay() && hourOf() >= 4 && hourOf() < 6)) goUp();
  if (mxIn() === 1 && t0 % DAY < 1200 && G.t % DAY >= 1200) emit('shut', { mins: 480, k: 'weekly' });
  if (mxDay() && !G.down) { const m0 = t0 % DAY, m1 = G.t % DAY; WARN.forEach(w => { if (m0 < w && m1 >= w) emit('shut', { mins: 240 - w, k: 'weekly' }); }); }
}
const downWhy = () => { const k = (G.dn || {}).k; return k === 'attack' ? 'The servers are not answering' : k === 'live' ? 'Emergency update' : k === 'strike' ? 'Emergency security update' : 'Scheduled maintenance'; };

// ---------- state ----------
function econInit() {
  const o = G; o.gear.forEach(uid); o.pp = o.pp || { link: 0, bal: 0, tx: [], dep: [], in: 0, hold: 0, rev: 0 }; o.keys = o.keys || []; o.ship = o.ship || []; o.auc = o.auc || []; o.ahl = o.ahl || []; o.bids = o.bids || []; o.sales = o.sales || []; o.rateH = o.rateH || []; o.co = o.co || { sales: 0, open: [], hist: [] }; o.bankNo = o.bankNo || `${ri(1000, 9999)}-${ri(1000, 9999)}`; if (typeof o.hg === 'number') { o.fg = o.hg; o.hg = null; } o.hg = o.hg || { defs: o.t, rt: 1, fw: 0, q: [], log: [], seen: 0 };
  o.ahl = o.ahl.filter(l => !TOOL_SKILL[l.g.slot]); o.gord = o.gord || {}; if (o.cv === undefined) o.cv = o.rv = 0;
  for (const a of o.accs) { giveTools(a); (a.pack || []).forEach(uid); Object.values(a.gear).forEach(g => g && uid(g)); for (const k of ['smith', 'alch', 'carp', 'cook', 'leather']) if (!a.sk[k]) a.sk[k] = a.sk.craft || 1; delete a.sk.craft; }
  if (!o.v4) { o.v4 = 1; if (o.t > 700) { while (o.flags.keys > 0) { o.flags.keys--; shipKey('dm', 1, 'Dee'); } if (o.flags.coinReg) o.co.sales = 2; o.goal = 0; o.bank = 1; if (o.flags.coinReg || o.accs.length) o.pp.link = 2; } o.flags.keys = 0; }
  if (!o.ahl.length) auctionHour(); coFill();
}
{ const s0 = sceneInit, h0 = sceneHour; sceneInit = () => { s0(); econInit(); }; sceneHour = h => { h0(h); payHour(); auctionHour(); coFill(); }; }
listeners.push((t, d) => {
  if (!G || !G.pp) return;
  if (t === 'gathered' && Math.random() < .004 * (1 + bon(d.a, 'luck'))) { const g = makeGear(ZONES[d.a.zone].lv + 2, 2); emit('find', { a: d.a, g }); loot(d.a, g); }
  if (t === 'day' && dow() === 5 && dayNo() > 6) { const b = weeklyBills(), tot = b.rent + b.power + G.owed; if (G.usd < tot) mail('First Plains Bank', 'Your balance is low', `Bills of $${tot} are due on Sunday at midnight. Your checking account holds ${G.usd.toFixed(2)} dollars. Money in PigeonPay does not count until you move it here.`, ['Open First Plains', 'online.firstplains.com']); }
});
{ const t0 = tick; tick = dt => { t0(dt); if (G.ship.length) G.ship = G.ship.filter(o => { if (o.at > G.t) return true; keyArrives(o); return false; }); }; }
