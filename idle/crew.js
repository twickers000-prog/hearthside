// Idle Hands - running a crew: which internet address each character connects from, who gets linked together, and what hiding it costs. No DOM.
SIGNALS.link = 'Shared connection';
const LINE_USD = 6, LINE_MAX = 6, EXITS = ['Duluth', 'Tulsa', 'Halifax', 'Boise', 'Fresno', 'Dayton'];
const netLine = id => G.net.lines.find(l => l.id === id), netOf = a => a.net && (a.net === 'free' || netLine(a.net)) ? a.net : 'home';
const netName = k => k === 'home' ? 'Home connection' : k === 'free' ? 'Free proxy' : `BurrowNet, ${(netLine(k) || {}).n}`;
const sharing = a => G.accs.filter(b => b.online && !b.banned && netOf(b) === netOf(a)).length, crewMax = () => Math.max(0, ...G.accs.filter(a => a.online).map(sharing));
{ const s0 = signals; signals = a => { const s = s0(a), n = sharing(a), f = netOf(a) === 'free'; s.link = !G.flags.linkOn || !a.online ? 0 : Math.min(46, (f ? 16 : 0) + [0, 0, 4, 13, 24, 34, 46][Math.min(6, n)]); return s; }; }
const netInit = () => { G.net = G.net || { lines: [] }; if (G.w.link === undefined) G.w.link = 1; };
{ const i0 = econInit; econInit = () => { i0(); netInit(); }; const s0 = sceneInit; sceneInit = () => { s0(); netInit(); }; }
function rentLine() { if (G.net.lines.length >= LINE_MAX) return 'That is every exit we have.'; if (!ppOk()) return 'BurrowNet takes PigeonPay.'; if (!spend(LINE_USD, 'BurrowNet: one line, 7 days')) return 'You don\'t have enough money.'; const n = EXITS.find(e => !G.net.lines.some(l => l.n === e)); G.net.lines.push({ id: 'b' + G.nextId++, n, till: G.t + 7 * DAY, auto: 1 }); emit('line', { n }); return ''; }
function dropLine(l, why) {
  const on = G.accs.filter(a => a.net === l.id); G.net.lines.splice(G.net.lines.indexOf(l), 1); let held = 0;
  on.forEach(a => { a.net = 'home'; if (G.inst.guard && G.hg.fw && a.online && a.bot.on) { stopBot(a); alog(a, 'HouseGuard stopped the bot: its private line went away.'); held++; } else if (a.online && G.flags.linkOn) { a.heat = Math.min(100, a.heat + 8); alog(a, 'Private line gone. Now on the home connection.'); } });
  emit('linedrop', { n: l.n, why, c: on.length, held });
}
function netDay() {
  for (const l of G.net.lines.slice()) if (G.t >= l.till) { if (l.auto && ppOk() && spend(LINE_USD, `BurrowNet: ${l.n}, 7 days`)) l.till += 7 * DAY; else dropLine(l, l.auto ? 'the payment failed' : 'it ran out'); }
  for (const a of G.accs) if (a.net === 'free' && a.online && !a.hacked && !a.banned) { const guard = G.inst.guard && G.hg.fw; if (Math.random() < .22) { if (guard) { G.hg.log.unshift([G.t, `Blocked: the free proxy tried to read ${a.user}'s password`]); emit('proxy', { a, ok: 1 }); } else { a.hackAt = G.t + 60; a.hacked = 1; logout(a); emit('proxy', { a }); } } }
}
listeners.push((t, d) => {
  if (!G || !G.net) return; if (t === 'day') netDay();
  if (t === 'patch' && !G.flags.linkOn && (G.stage >= 5 && G.accs.filter(a => !a.banned).length >= 3)) { G.flags.linkOn = G.t; G.news.unshift({ v: nextVer('hot'), sz: 'small', t: 'Good Neighbors', t0: G.t, notes: ['We can now see when several characters arrive from the same internet address.', 'Families are welcome. Families of six who all mine iron will be visited.'] }); }
  if (t === 'banned' && G.flags.linkOn && d.a) { const L = G.accs.filter(b => b !== d.a && !b.banned && b.online && netOf(b) === netOf(d.a)); L.forEach(b => { b.heat = Math.min(100, b.heat + 14); alog(b, `${d.a.name} was banned on the same connection. Heat went up.`); }); if (L.length) emit('linked', { a: d.a, n: L.length }); }
});
const crewDay = () => G.accs.filter(a => !a.banned).reduce((s, a) => s + (a.earnH && a.earnH.length ? a.earnH[a.earnH.length - 1] : a.earn || 0), 0);
BEATS.push(
  { id: 'link1', from: 'dee', soon: 1, when: () => G.flags.linkOn, lines: ['did you read the bottom of the patch notes. "families are welcome"', 'they can see that all of yours come out of the same house', 'it\'s ONE HOUSE. it\'s YOUR house. mrs abelard is on the same wire'], opts: [{ t: 'So I need more houses.', re: ['you can\'t afford the one you\'ve got', 'there must be a way to look like you\'re somewhere else though. LowTide will have opinions'] }, { t: 'What happens if one gets banned?', re: ['then they look at everybody who came in with it. it\'s like when one kid has a water balloon', 'two in a house is normal. five is a business'] }] },
  { id: 'link2', from: 'wick', when: () => G.flags.linkOn && G.t - G.flags.linkOn > 900 && crewMax() > 2, lines: ['this is the one that got me. forty names, one phone line.', 'pay for somewhere else to come from. don\'t take a free one. ask yourself what they\'re selling.'], opts: [{ t: 'Is that what happened in March?', re: ['yes.', 'they only found one. the wire found the other thirty-nine.'] }, { t: 'How many on each?', re: ['two. never three.'] }] },
  { id: 'crew5', from: 'dee', when: () => G.accs.filter(a => a.bot.on).length >= 5, lines: ['FIVE. there are five of them', 'I stood on the bridge and watched the whole crew go past and I felt like a mother duck', 'do you have them on a list somewhere? tell me you have them on a list'], opts: [{ t: 'They\'re all on one page now.', re: ['of course they are. you used to label the paper trays'] }] },
);
TH.push(
  { id: 'oneaddr', b: 'Scripting', st: 5, t: 'they banned one and the rest went with it', by: 'darkpike', when: () => G.flags.linkOn, p: [['darkpike', 'one guy got caught. ONE. next morning they looked at the other four. they werent even in the same zone'], ['Hollis', 'Same internet address. The patch notes said so, in a very friendly voice.'], ['wick_', () => `Every connection has a number. Two characters on one number is a brother and a sister. Five is you.<br><br>Pay for a tunnel, so some of them come out in another town. ${lnk('BurrowNet', 'www.burrownet.net')} is dull and it works. Two on each. Turn your firewall on, so if a tunnel falls in the bot stops instead of walking home with mud on its boots.`], ['darkpike', () => `or just use a free one lol ${lnk('freeproxylist', 'www.freeproxylist.biz')}`], ['tinfoil', 'WHO DO YOU THINK RUNS THE FREE ONES'], ['darkpike', 'update: someone has my password']] },
);
{ const i = GOALS.findIndex(g => g.t.startsWith('Run 3 bots')); GOALS.splice(i + 1, 0, { t: 'Get the crew off one connection', h: 'Once Lanternworks starts checking addresses, no more than two characters should share one. Set it for each character in your bot.', ok: () => !!G.flags.linkOn && G.accs.filter(a => a.online).length > 2 && crewMax() <= 2 }); }
