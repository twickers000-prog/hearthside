// Idle Hands - trading face to face inside Everdusk, whispers, and the answers you can pick from. No DOM.
// Nobody outside the game can see or touch what a character owns. Goods and gold only change hands in a trade window in Everdusk.
const madeIn = (a, id) => (a.pack || []).filter(g => g.made === id && !g.r);
const holds = (a, id) => (a.bag[id] || 0) + madeIn(a, id).length;
function takeFrom(a, id, n) {
  if (holds(a, id) < n) return false; let k = Math.min(n, a.bag[id] || 0); if (k) { a.bag[id] -= k; if (a.bag[id] <= 0) delete a.bag[id]; n -= k; }
  for (const g of madeIn(a, id)) { if (!n) break; a.pack.splice(a.pack.indexOf(g), 1); n--; } return true;
}
const purse = a => a.gold || 0;
function payFrom(a, n) { if (purse(a) < n) return false; a.gold -= n; return true; }

// ---------- the trade window ----------
// T: { who, kind, ref, my: { id, n } | { gold } | { g: u, t }, their: { gold } | { id, n } | { t }, till }
const swapOf = a => { const T = (G.swaps = G.swaps || {})[a.id]; if (T && T.till < G.t) { delete G.swaps[a.id]; return null; } return T || null; };
function openSwap(a, T) { (G.swaps = G.swaps || {})[a.id] = { till: G.t + 600, ...T }; emit('swap', { a }); }
function swapLack(a, T) {
  const m = T.my; if (T.kind === 'bid' && !G.bids.some(b => b.id === T.ref && bidItem(b))) return 'They changed their mind.';
  if (m.id && holds(a, m.id) < m.n) return `You have ${holds(a, m.id)} with you. ${T.who} wants ${m.n}.`; if (m.gold && purse(a) < m.gold) return `You need ${cash(m.gold)}.`; return '';
}
function doSwap(a) {
  const T = swapOf(a); if (!T || swapLack(a, T)) return false; const m = T.my, th = T.their; let ok = true;
  if (T.kind === 'bid') takeBid(T.ref, 1);
  else if (T.kind === 'want') ok = sellTo(T.who, a);
  else if (T.kind === 'favor') ok = doFavor(T.who, a);
  else if (T.kind === 'offer') ok = takeOffer(T.ref, a);
  else if (T.kind === 'deal') ok = buyDeal(T.who, a);
  else if (T.kind === 'truce') ok = truce(T.ref, a);
  else if (T.kind === 'co') { ok = payHand(a, m.gold); if (ok && coDeliver(T.ref, 'meet')) { G.gold -= m.gold; a.gold += m.gold; ok = false; } }
  else if (T.kind === 'mule') { const q = (G.gord || {})[T.ref]; ok = !!q && payHand(a, q.g); if (ok) { delete G.gord[T.ref]; sellGold(q.g, T.ref); } }
  else if (T.kind === 'ladle') { const u = payHand(a, m.gold) ? sellGold(m.gold, 'dee') : 0; ok = u > 0; if (ok) msg('dee', `got it! ${cash(m.gold)}. he'll give me $${u.toFixed(2)} at lunch and I'll put it in your bank`); }
  else { if (m.id) takeFrom(a, m.id, m.n); if (m.gold) payFrom(a, m.gold); if (th.id) getItem(a, th.id, th.n); if (th.gold) { getGold(a, th.gold); G.stats.gold += th.gold; } addRel(T.who, T.kind === 'gift' ? 10 : 6); G.flags.swaps = (G.flags.swaps || 0) + 1; }
  if (ok === false) return false; delete G.swaps[a.id]; if (T.kind !== 'bid') say(a.zone, T.who, T.kind === 'gift' ? pick(['omg thank you!!', 'you\'re the best', 'I owe you one']) : pick(['pleasure', 'thanks! good trade', 'ty, that\'s exactly what I needed']), a.id, 'w'); emit('swapped', { a, T }); return true;
}
function noSwap(a) { const T = swapOf(a); if (!T) return; delete G.swaps[a.id]; if (T.kind === 'bid') return takeBid(T.ref, 0); say(a.zone, T.who, pick(['ok, no problem', 'maybe next time', 'aw. ok']), a.id, 'w'); emit('swapno', { a, T }); }

// ---------- meeting people from the forum ----------
const meetOf = n => { const m = (G.meets = G.meets || {})[n]; return m && m > G.t ? m : 0; };
function meetUp(n) { (G.meets = G.meets || {})[n] = G.t + 720; if (BOTTERS[n]) pmsg(n, pick(['ok. Lowmere, by the fountain. I\'ll wait until ', 'fine. I\'m walking to the fountain in Lowmere. I\'m there until ', 'not on here. in the game. Lowmere fountain, until ']) + hhmm(G.meets[n])); else { chat('#trade', n, `ok, I'll be in Lowmere until ${hhmm(G.meets[n])}`); } syncPeople(); }
// Called from syncPeople: people from the forum only stand in Lowmere while they're waiting for you.
const ladleOn = () => !!G.flags.b_spark && deeLeft() >= 50;
function syncMeets() {
  const coOpen = G.co ? G.co.open : [];
  for (const n in G.meets || {}) if (!meetOf(n)) delete G.meets[n]; const T = Z.town; T.npcs = T.npcs.filter(p => !p.meet || (p.ld ? ladleOn() : p.mu ? !!(G.gord || {})[p.mu] : p.co ? coOpen.some(o => o.id === p.co && o.how === 'meet') : meetOf(p.name)) && !G.down); if (G.down) return;
  // Dee's own character, and whoever a gold website sends to collect an order.
  const stand = (name, o, cls, x, y) => { if (!T.npcs.some(p => p.meet && p.name === name)) T.npcs.push({ name, meet: 1, cls, x, y, tx: x, ty: y, wait: 1e9, face: 1, ...o }); }; if (ladleOn()) stand('Ladle', { id: 82000, ld: 1, tag: 'Dee' }, 'mender', 1072, 838);
  ['coin', 'igv', 'king'].forEach((k, i) => { if ((G.gord || {})[k]) stand(GOLD_TO[k], { id: 82001 + i, mu: k }, ['bulward', 'cutpurse', 'hexer'][i], 1236 + i * 62, 776); });
  // Somebody from CoinMule who wants to be handed their gold waits at the mailbox and stays put.
  coOpen.filter(o => o.how === 'meet').forEach((o, i) => { if (T.npcs.some(p => p.co === o.id)) return; const s = TOWN_SPOTS.post, x = s.x + [48, 86, -90, 124, -128, 160][i % 6], y = s.y + 26 + (i % 3) * 7; T.npcs.push({ id: 81000 + o.id % 9000, name: o.who, meet: 1, co: o.id, cls: ['bulward', 'hexer', 'mender', 'poacher', 'cutpurse', 'bellringer'][o.id % 6], x, y, tx: x, ty: y, wait: 1e9, face: i % 2 ? -1 : 1 }); if (inTown().length) say('town', o.who, pick(['I\'m at the mailbox', 'mailbox. I\'m the one standing still', 'here! by the mailbox'])); });
  for (const n in G.meets || {}) if (BOTTERS[n] && !T.npcs.some(p => p.meet && p.name === n)) T.npcs.push({ id: 80000 + Object.keys(BOTTERS).indexOf(n), name: n, meet: 1, cls: ['bulward', 'hexer', 'mender', 'cutpurse', 'poacher'][n.length % 5], x: TX + 430 + (n.length * 37) % 110, y: TY + 352, tx: TX + 480, ty: TY + 352, wait: 60, face: 1 });
}
// What someone from the forum would trade in person: [kind, ref, what you hand over, what you get, a line]
function bizOf(n) {
  const L = [], f = favorOf(n), d = dealOf(n), k = BOTTERS[n].rv;
  if (d.D.shown && !d.D.done && d.gold) L.push({ kind: 'deal', my: { gold: d.gold }, their: d.t === 'mats' ? { id: d.id, n: d.c } : { t: d.n, r: d.g.r } });
  for (const o of offersOf(n)) if (o.cost.item && trust(n) >= o.trust) L.push({ kind: 'offer', ref: o.id, my: { id: o.cost.item, n: o.cost.n }, their: { t: o.gives.map(q => MODULES[q].n + ' code').join(' and ') || 'An address' } });
  if (favorReady(n)) L.push({ kind: 'favor', my: { id: f.id, n: f.n }, their: { t: 'A favor owed' } });
  if (k && G.riv[k].truce <= G.t) L.push({ kind: 'truce', ref: k, my: { gold: truceCost(k) }, their: { t: 'Six days of peace' } }); return L;
}

// ---------- whispers ----------
const levelOf = n => G.ppl[n] ? G.ppl[n].lv : 10; let spare = a => Object.keys(a.bag).filter((k, i, L) => L.indexOf(k) === i && ITEMS[k] && k !== 'toll_seal' && !ITEMS[k].slot && holds(a, k) >= 3);
const things = (id, n) => `${n} ${ITEMS[id].n}`;
const tradeT = (w, gold) => ({ who: w.who, kind: gold ? 'wtb' : 'gift', my: { id: w.v.id, n: w.v.n }, their: gold ? { gold } : { t: 'Nothing. It\'s a present' } });
// Every whisper has its own answers. t: what you say, re: what they say back, act: what really happens (may return the answer).
const WSP = {
  wtb: { w: 5, ok: a => spare(a).length, mk: a => { const id = pick(spare(a)), n = Math.min(holds(a, id), ri(3, 14)); return { id, n, gold: Math.max(1, Math.round(ITEMS[id].p * n * rnd(1.05, 1.5))) }; }, txt: v => pick([`hey, would you sell me ${things(v.id, v.n)}? I'll give you ${cash(v.gold)}`, `are you selling? I need ${things(v.id, v.n)}. ${cash(v.gold)} for all of it`, `WTB ${things(v.id, v.n)}, ${cash(v.gold)}. trade?`]),
    opts: w => [{ t: 'Sure, let\'s trade.', act: a => { if (holds(a, w.v.id) < w.v.n) return 'oh, you don\'t have enough any more. never mind!'; openSwap(a, tradeT(w, w.v.gold)); return 'great, opening trade'; } },
      ...(w.v.hag ? [] : [{ t: `How about ${cash(Math.ceil(w.v.gold * 1.25))}?`, keep: 1, act: () => { w.v.hag = 1; if (Math.random() < .5) { w.v.gold = Math.ceil(w.v.gold * 1.25); return `ugh, ok. ${cash(w.v.gold)} it is`; } return `I only have ${cash(w.v.gold)}. take it or leave it`; } }]), ...(w.v.wait ? [] : [{ t: 'Give me a minute.', keep: 1, act: () => { w.v.wait = 1; return pick(['sure, take your time', 'ok! I\'m not going anywhere']); } }]), { t: 'Sorry, I need them.', re: ['ok, no worries', 'fair enough', 'aw. ok']}] },
  beg: { w: 2, ok: a => spare(a).length, mk: a => { const id = pick(spare(a)); return { id, n: Math.min(holds(a, id), ri(2, 4)), gold: 0 }; }, txt: v => pick([`can I have ${things(v.id, v.n)}? please? I'm broke`, `do you have any ${ITEMS[v.id].n} you don't need? I only need ${v.n}`]),
    opts: w => [{ t: 'Here, have them.', act: a => { if (holds(a, w.v.id) < w.v.n) return 'oh, looks like you ran out'; openSwap(a, tradeT(w, 0)); return 'really?? thank you!'; } }, { t: `You can have them for ${cash(Math.max(1, Math.round(ITEMS[w.v.id].p * w.v.n)))}.`, act: a => { if (Math.random() < .35) return 'I said I was broke :('; openSwap(a, tradeT(w, Math.max(1, Math.round(ITEMS[w.v.id].p * w.v.n)))); return 'ok, I can just about do that'; } }, { t: 'Sorry, no.', re: ['ok :(', 'worth a try'] }] },
  group: { w: 2, ok: a => followers(a).length < grpCap(a), txt: () => pick(['u want to group?', 'want to team up for a bit?']), opts: w => [{ t: 'Sure, come along.', act: a => { const e = invite(a, w.who); return e ? /level/.test(e) ? `oh wait, we're too far apart. I'm ${levelOf(w.who)}` : 'oh, never mind, your group is full' : 'ok! I\'m right behind you'; } }, { t: 'Not right now, thanks.', re: ['np', 'ok, have fun'] }] },
  bot: { w: 2, txt: () => pick(['hey are you a bot?', 'why do you keep walking in a line', 'dude you have been here for hours']), opts: () => [{ t: 'lol no. Just grinding.', re: ['haha ok. had to ask', 'that\'s what a bot would say. jk'] }, { t: 'Sorry, half asleep over here.', re: ['same. go to bed', 'lol been there'] }, { t: 'Why, are you one?', re: ['no!! ...do I look like one?', 'BEEP BOOP. no'] }] },
  lvl: { w: 1, txt: () => 'what lvl are you', opts: w => { const a = acc(w.acc), l = a ? a.lvl : 1, m = levelOf(w.who); return [{ t: `${l}. You?`, re: [m > l + 2 ? `${m}. you'll get there` : m < l - 2 ? `whoa. I'm only ${m}` : `${m}! nearly the same`] }, { t: 'High enough.', re: ['ooh, mysterious', 'ok tough guy'] }]; } },
  where: { w: 1, txt: () => pick(['do you know where iron is?', 'where do I sell all this stuff?', 'how do I get a better pickaxe?']), opts: w => /iron/.test(w.txt) ? [{ t: 'Rustwater Gorge, east of the fields.', re: ['thank you!! everyone just says "the gorge"', 'found it on the map, ty'] }, { t: 'No idea, sorry.', re: ['nobody knows. it\'s a conspiracy'] }] : /sell/.test(w.txt) ? [{ t: 'The Auction Hall in Lowmere.', re: ['ohh, not the shop. thank you', 'that\'s so much more money, ty'] }, { t: 'No idea, sorry.', re: ['ok, thanks anyway'] }] : [{ t: 'Make one at the anvil, by the Forge.', re: ['MAKE one? ok. wow. ok', 'thank you! off to find tin'] }, { t: 'No idea, sorry.', re: ['ok, thanks anyway'] }] },
  hi: { w: 1, txt: () => pick(['hello?', 'hi! first person I\'ve seen in an hour', 'nice spot, huh']), opts: () => [{ t: 'Hi! How\'s it going?', say: 1 }, { t: 'Can\'t talk, sorry.', re: ['ok, good luck!', 'no problem'] }] },
};
function makeWhisper(a, who, k, v) { const L = Object.keys(WSP).filter(q => !WSP[q].ok || WSP[q].ok(a)); if (!k) { let r = Math.random() * L.reduce((s, q) => s + WSP[q].w, 0); k = L.find(q => (r -= WSP[q].w) < 0) || 'hi'; } v = v || (WSP[k].mk ? WSP[k].mk(a, who) : {}); return { id: G.nextId++, acc: a.id, who, k, v, txt: WSP[k].txt(v), exp: G.t + (k === 'wtb' || k === 'beg' ? 240 : 150), till: G.t + 720 }; }
function pushWhisper(a, w) { G.whispers = G.whispers.filter(q => q.acc !== a.id || q.who !== w.who); G.whispers.push(w); { const L = G.whispers.filter(q => q.acc === a.id); if (L.length > 6) G.whispers = G.whispers.filter(q => q !== L[0]); } say(a.zone, w.who, w.txt, a.id, 'w'); emit('whisper', { a, who: w.who, txt: w.txt }); }
const wOpts = w => (WSP[w.k] || WSP.hi).opts(w);
const later = (a, n, t) => { if (t) setTimeout(() => { if (G) say(a.zone, n, t, a.id, 'w'); }, 900 + Math.random() * 900); };
function answerW(id, i) {
  const w = G.whispers.find(w => w.id === +id), a = w && acc(w.acc), o = w && wOpts(w)[i]; if (!o || !a) return; if (!o.keep) G.whispers = G.whispers.filter(q => q !== w); else { w.exp = G.t + 240; w.till = G.t + 720; w.late = 0; }
  if (!coverUp(a, 'reply', 1)) a.heat = Math.max(0, a.heat - 1); addRel(w.who, 2); say(a.zone, a.name, o.t, a.id, 'r'); if (o.say) return smallChat(a, w.who); later(a, w.who, o.act ? o.act(a) : pick(o.re));
}

// ---------- starting a conversation in the game ----------
const nearFolk = a => Z[a.zone].npcs.filter(p => G.ppl[p.name] && !p.rv).sort((p, q) => dist(p, a) - dist(q, a));
const answerAll = (a, L) => { const near = nearFolk(a).slice(0, 4); if (near.length) { const n = pick(near).name; setTimeout(() => { if (G) say(a.zone, n, typeof L === 'function' ? L(n) : pick(L)); }, 1500); } };
function publicLines(a) {
  const top = spare(a).sort((p, q) => holds(a, q) * ITEMS[q].p - holds(a, p) * ITEMS[p].p)[0], L = [['Hello, everyone!', () => answerAll(a, ['hey', 'hello :)', 'hi hi', 'o/'])]];
  if (top) L.push([`Selling ${ITEMS[top].n}. Whisper me.`, () => { const near = nearFolk(a).filter(p => G.ppl[p.name].rel > -40); if (near.length && (a.adT || 0) < G.t - 90 && Math.random() < .7) { const n = pick(near.slice(0, 5)).name; a.adT = G.t; setTimeout(() => { if (G && a.online && holds(a, top) >= 3) { const c = Math.min(holds(a, top), ri(4, 18)); pushWhisper(a, makeWhisper(a, n, 'wtb', { id: top, n: c, gold: Math.max(1, Math.round(ITEMS[top].p * c * rnd(1, 1.4))) })); } }, 2200); } else answerAll(a, ['no thanks', 'not today', 'try again in an hour maybe']); }]);
  L.push(['Anybody want to group up?', () => { const p = nearFolk(a).find(p => !p.follow && G.ppl[p.name].rel >= 0 && Math.abs(G.ppl[p.name].lv - a.lvl) <= 7); if (p && followers(a).length < grpCap(a)) setTimeout(() => { if (G && a.online) pushWhisper(a, makeWhisper(a, p.name, 'group')); }, 1800); else answerAll(a, ['I\'m the wrong level, sorry', 'just leaving, sorry']); }], ['What\'s everybody up to?', () => answerAll(a, n => chatWith(a, n))]); return L;
}
function whisperLines(a, n) {
  const p = G.ppl[n], w = wantOf(n), cold = p.rel < -50, L = [['Hi! How are you?', () => { smallChat(a, n); return ''; }], ['Want to group up?', () => { if (cold) return 'No.'; const e = invite(a, n); return e ? /level/.test(e) ? `we're too far apart, I'm ${p.lv}` : /full/.test(e) ? 'your group is full' : 'I\'d rather not, sorry' : 'sure! right behind you'; }],
    ['Are you buying anything?', () => { if (cold) return 'Not from you.'; if (p.sold > G.t) return 'you sold me plenty already, thanks'; if (holds(a, w.id) >= w.n) { openSwap(a, { who: n, kind: 'want', my: { id: w.id, n: w.n }, their: { gold: w.gold } }); return `yes! ${things(w.id, w.n)}, ${cash(w.gold)}. opening trade`; } return `I need ${things(w.id, w.n)}. I'd pay ${cash(w.gold)}. find me when you have them`; }],
    ['What are you working towards?', () => p.done ? `I did it already! ${LIVES[n].goal[0]}` : `I want to ${LIVES[n].goal[0]}`]]; return L;
}
function sayPublic(a, i) { const L = publicLines(a)[i]; if (!L || !a.online) return; say(a.zone, a.name, L[0]); L[1](); }
function sayWhisper(a, n, i) { const L = G.ppl[n] && whisperLines(a, n)[i]; if (!L || !a.online) return; say(a.zone, a.name, `(to ${n}) ${L[0]}`, a.id, 'r'); later(a, n, L[1]()); }

// ---------- answers to pick from, outside the game ----------
const askOffset = (k, L, n) => { const s = ((G.qn = G.qn || {})[k] || 0) % L.length; return [...L, ...L].slice(s, s + Math.min(n, L.length)); }, askNext = (k, n) => { (G.qn = G.qn || {})[k] = (G.qn[k] || 0) + n; };
const ASKED_X = {};   // more things to ask Dee: key: [shown when, what you say, how much it matters, () => her lines]
// The whole story up to now, the way Dee would tell it.
const DEECAP = [
  () => ['you got laid off. I gave you a video game. that\'s it so far, that\'s the whole story'],
  () => ['ok so. people pay real money for gold in this game', 'you found a program that mines while we eat dinner. we let it, I sell the gold, you make rent', 'and when it breaks, and it will, we work out what comes next'],
  () => ['grubb\'s bot died so you\'re writing one yourself', 'rocks first. you do the computer, I do the people', 'and when they change the game to stop it, you read what they changed and fix it. that\'s the job'],
  () => ['the bot does rocks and everybody has rocks', 'so now it learns herbs and trees and fish, because guilds buy those by the hundred', 'the board in Lowmere says who wants what'],
  () => ['the guilds want hides so he has to learn to fight', 'also people have started talking to him, and he just stands there like a coat rack. that needs fixing too'],
  () => ['more bots! three of them at least', 'each one needs its own account, and nobody can find out they\'re all yours. so different hours, and careful with who hands what to who'],
  () => ['we\'re the biggest thing on this server that nobody has heard of', 'Vance wants us gone or wants us working for him. and the game is getting worse, and some of that is us', 'so I guess the question is what we do about it'],
];
// Dee: [what you say, which answer it gets, how much it matters now]
function deeAsks() {
  const f = G.flags, one = first(), lv = Math.max(1, ...G.accs.map(lvTop)), L = [], q = (t, k, w) => L.push([t, k, w]);
  q('What should I do next?', 'next', 9); if (G.stage > 0 && G.stage < 7) q('Remind me what we\'re doing here.', 'recap', 5); if (needPatch()) q('Why can\'t I log in?', 'update', 12); if (G.down) q('When are the servers coming back?', 'patch', 12); if (hurt()) q('Somebody stole my account!', 'hack', 13); if (!G.accs.length && !G.logins.length) q('Where do I get a key?', 'key', 10);
  if (G.accs.some(a => a.susp > G.t) || G.stats.bans) q('I got caught.', 'ban', 6); if (f.b_spark) { q('How do I sell you gold?', 'gold', 7); q('Where else can I sell gold?', 'sellgold', 4); } if (f.b_spark && !ppOk()) q('How does PigeonPay work?', 'pp', 8);
  if (one) { q('How do I get a better pickaxe?', 'tools', one.gear.pick && one.gear.pick.pow ? 2 : 6); q('How does crafting work?', 'craft', 3); q('How long is my subscription?', 'sub', G.accs.some(a => !a.banned && a.sub - G.t < 2 * DAY) ? 8 : 2); q('How do I level up faster?', 'lvl', 3); q('How do I make more money?', 'earn', 5); if (G.gear.length || G.accs.some(a => (a.pack || []).length)) q('What do I do with all this loot?', 'gear', 3); }
  for (const t in NODES) { const z = ZONES[zoneWith('nodes', t)]; if (one && z && zoneOpen(zoneWith('nodes', t)) && z.lv <= lv + 2) q(`Where do I find ${ITEMS[NODES[t].item].n}?`, 'item:' + NODES[t].item, z.lv > lv - 6 ? 3 : 1); }
  q('Can I afford the rent?', 'rent', dow() >= 5 || dow() === 0 ? 6 : 2); if (f.b_bots2 || f.ltReg) { q('Tell me about LowTide.', 'lt', f.ltReg ? 1 : 7); q('How is our bot doing?', 'bot', 3); q('Are we getting too much heat?', 'heat', 4); } if (G.stage >= 3) q('How do guild orders work?', 'guild', 4);
  for (const k in ASKED_X) if (ASKED_X[k][0]()) q(ASKED_X[k][1], k, ASKED_X[k][2]);
  q('How\'s it going?', 'how', 2); q('How is Pip?', 'pip', 1); q('How\'s work?', 'work', 1); q('What did you have for dinner?', 'food', 1); q('Thank you, Dee.', 'ty', 1); q('Do you know who wick_ is?', 'wick', f.ltReg ? 1 : 0); return L.filter(x => x[2] > 0);
}
// Four at a time. What matters now comes first, and what you asked lately drops back.
function deePicks(n = 4, page = 0) { const A1 = G.asked = G.asked || {}, L = deeAsks().map((x, i) => [x, x[2] - (G.t - (A1[x[1]] ?? -9999) < 300 ? 9 : 0) - i / 100]).sort((p, q) => q[1] - p[1]).map(x => x[0]), s = page * n % L.length; return [...L, ...L].slice(s, s + n); }
function askDee(k) {
  const x = deeAsks().find(q => q[1] === k); if (!x) return; (G.asked = G.asked || {})[k] = G.t; msg('dee', x[0], 1); G.flags.deeTop = k; if (ASKED_X[k]) return ASKED_X[k][3]().forEach(t => msg('dee', t));
  if (k === 'recap') return DEECAP[Math.min(6, G.stage)]().forEach(t => msg('dee', t)); if (k.startsWith('item:')) return msg('dee', itemTalk(k.slice(5))); if (k === 'gold') return deeGold(); const S = DEE_SAYS.find(q => q[1] === k); sayLine('dee', k, S[2]);
}
const ASKS = {
  wick: ['How do I keep the heat down?', 'What should I build next?', 'Hello, wick.', 'What happened to the forty accounts?', 'Thanks.'], abelard: ['How much is the rent this week?', 'How is the cat?', 'Hello, Mrs. Abelard.', 'Is my computer too warm for you?'],
  gm: ['Are you a real Game Master?', 'This is a scam.', 'No.'], vance: ['What\'s your price?', 'I have a deal for you.'], oriel: ['How do you find the bots?', 'Hi, Oriel. How are you?'],
};
const ABOUT = { eelmother: 'six accounts and one eel. the eel is the smart one', Hollis: 'I fix code. Mostly other people\'s. Use tabs.', Nyx: 'someone who should be asleep!! or studying!!', tinfoil: 'nice try', Marguerite: 'A woman who moves things, dear. Leave it there.', wick_: 'I used to run forty accounts. now I run none. ask me why some other time.' };
// Tidewire and LowTide messages: [what you say, what comes back (or what happens)]
function pmLines(n) {
  const B = BOTTERS[n]; if (!B) { const p = G.ppl[n], L = LIVES[n], w = wantOf(n), cold = p.rel < -50; return [['Hi! How\'s it going?', () => pmsg(n, cold ? 'Do I know you? I think I do.' : pick(L.talk))], ['What do you do when you\'re not playing?', () => pmsg(n, cold ? 'None of your business.' : `me? ${L.job}`)], ['Are you buying anything?', () => pmsg(n, cold ? 'Not from you.' : p.sold > G.t ? 'not this week, thanks' : `${things(w.id, w.n)}. I'd pay ${cash(w.gold)}. find me in the game`)]]; }
  const o = offersOf(n)[0], f = favorOf(n), L = [[pick2(n, ['hey', 'hello', 'evening']), () => pmsg(n, pick(B.hi))], ['What are you selling today?', () => askDeal(n)], ['Do you need anything?', () => pmsg(n, favorReady(n) ? `${things(f.id, f.n)}, if you have them. in the game, not here` : 'no, you\'ve done enough today. thanks')], ['Heard anything useful?', () => pmsg(n, o ? trust(n) >= o.trust ? o.say : 'maybe. I don\'t know you well enough yet' : nextLead(n) || 'you already know what I know')], ['So who are you, exactly?', () => pmsg(n, ABOUT[n] || pick(['nobody important', 'depends who\'s asking']))]];
  if (B.rv && G.riv[B.rv].truce <= G.t) L.unshift(['Could we stay out of each other\'s way?', () => pmsg(n, `Maybe. ${cash(truceCost(B.rv))}, in person, and we keep to our own side for six days.`)]); return L;
}
const pick2 = (k, L) => L[Math.floor(seeded(k + dayNo())() * L.length)];
function pmPick(n, i) { const L = pmLines(n)[i]; if (!L) return; pmsg(n, L[0], 1); if (!online(n)) return chat('@' + n, '*', `${n} is away.`); L[1](); }
const IRCQ = {
  '#everdusk': [['hello everyone', ['hey', 'hello you', 'o/', 'hi :)']], ['is anyone else lagging in Lowmere?', ['every night at eight', 'it\'s the fountain. too much water', 'stand somewhere else. it helps']], ['what is everyone working on?', ['levels. always levels', 'a quest with a scarecrow in it', 'avoiding my homework']], ['does anyone here use a bot?', 0], ['how do you get a better pickaxe?', ['the anvil by the Forge. tin bars and alder. nobody sells them', 'you have to make it. everybody hates it. it\'s great']], ['when is maintenance?', ['every other Tuesday, 4 in the morning', 'Tuesday. I use it to sleep']], ['what\'s the best zone?', ['Veilwood at night', 'the fields. fight me', 'whichever one my friends are in']]],
  '#trade': [['who\'s buying right now?', () => { const o = orders()[0]; return o ? [`${o.who} wants ${o.n} ${ITEMS[o.id].n}, paying ${cash(o.gold)}`] : ['nobody. come back tonight']; }], ['is the Auction Hall slow today?', ['it\'s always slow until people get home from work', 'mine sold in an hour. price it lower']], ['what sells best?', ['bars. never the ore, always the bars', 'anything blue', 'potions, on a raid night']], ['where do people usually meet?', ['the fountain in Lowmere', 'Lowmere. by the fountain. bring what you said you\'d bring']]],
  '#lowtide': [['hey all', ['hey', 'evening', 'you\'re late. or early']], ['is everybody\'s bot still alive?', () => G.strike ? ['nope. all of them. dead', 'mine is standing in a field, thinking'] : ['so far', 'don\'t say that out loud']], ['how do you keep heat down?', ['breaks. people take breaks', 'don\'t walk in straight lines', 'fewer hours. I know. I know.', 'have it answer when somebody whispers']], ['what should I write next?', () => { const w = pick(Object.keys(BOTTERS).filter(metBotter)); return [nextLead(w) || 'whatever breaks next']; }], ['has anybody been banned this week?', ['two. we had a moment of silence', 'not me. knock on wood']]],
  '#backroom': [['evening', ['evening', 'close the door']], ['what is Lanternworks up to?', ['reading trade logs, I hear', 'quiet. I don\'t like quiet', 'hiring']], ['who is moving the most this week?', () => { const s = standings()[0]; return [s ? s.me ? 'you are. everyone noticed' : `${s.n}. by a lot` : 'nobody counted yet']; }], ['any advice?', ['never put two accounts on one schedule', 'sell to more than one buyer']]],
};
function ircPick(c, i) {
  const L = (IRCQ[c] || [])[i]; if (!L) return; chat(c, 'you', L[0], 1); const on = nicks(c).filter(n => n !== 'you'); askNext(c, 1); if (!on.length) return;
  if (!L[1]) { const h = on.filter(n => LIVES[n] && LIVES[n].mood === 'hunter'); if (h.length) { addRel(h[0], -12); return chat(c, h[0], 'Interesting thing to ask in a public channel.'); } return chat(c, pick(on), 'shh, they read this channel'); }
  const who = pick(on); chat(c, who, pick(typeof L[1] === 'function' ? L[1]() : L[1])); if (c === '#everdusk') { addRel(who, G.flags['ircrel_' + dayNo()] ? 0 : 2); G.flags['ircrel_' + dayNo()] = 1; }
}
