// Idle Hands - playing Everdusk because you like it: the honest road, deeds, standing, the straw march, the fishing derby, and writing about it for money. No DOM.

// ---------- the honest road ----------
// G.fair is set when you tell Dee you'd rather just play. It ends by itself the moment a bot plays for you. Nothing is locked either way.
const fairLv = () => Math.max(1, ...G.accs.filter(a => !a.banned).map(lvTop)), playsFair = () => !!(G && G.fair), botNow = () => G.accs.some(a => a.bot.on);
stg = () => playsFair() ? Math.max(G.stage, fairLv() >= 24 ? 5 : fairLv() >= 16 ? 4 : fairLv() >= 10 ? 3 : fairLv() >= 5 ? 2 : 0) : G.stage;
const goFair = () => { if (botNow()) return false; G.fair = 1; G.fairT = G.t; if (!G.flags.fairDay) G.flags.fairDay = dayNo(); G.fg = 0; while (HGOALS[G.fg].ok()) G.fg++; openGuilds(); syncRivals(); emit('fair', { on: 1 }); return true; };
const FAIRSAY = ['huh', 'ok. honestly? me too', 'everybody I know has got a program running. I miss when it was just people being bad at it together', 'then we do it properly. guilds, bosses, all of it. and I know how you can make the rent without selling a single coin'];
for (const id of ['bots2', 'ltself']) { const b = BEATS.find(b => b.id === id); b.opts.push({ t: 'I think I\'d rather just play it.', do: () => goFair(), re: FAIRSAY }); }
{ const b = BEATS.find(b => b.id === 'nobot'), w = b.when; b.when = () => !playsFair() && w(); }
BEATS.push(
  { id: 'fair1', from: 'dee', when: () => playsFair() && G.t - G.fairT > 90, lines: ['so. rent, the legal way', 'my sister reads this magazine called Save Point. they pay people to write about games. www.savepointmag.com', 'you kill a thing, you write down how you killed the thing, they send you money. it\'s the best scam I\'ve ever heard of and it isn\'t one'], opts: [{ t: 'I can\'t write.', re: ['you wrote "PAPER JAM (NOT MY FAULT)" on a printer in 2002 and it is still there', 'you can write'] }, { t: 'And if that\'s not enough?', re: ['corkboard.net. fix somebody\'s printer. you\'ve got a gift and it\'s printers'] }] },
  { id: 'fair2', from: 'dee', when: () => playsFair() && fairLv() >= 12 && !G.lamp && !G.flags.lampAsk && G.t - G.fairT > DAY, lines: ['you know who\'d take you? the Lamplighters', 'they\'re volunteers. you help new people, you tell them when you see a bot, and Lanternworks pays your subscription', 'there\'s a form on the Everdusk site'], opts: [] },
  { id: 'fairend', from: 'dee', soon: 1, when: () => G.flags.fairOff && !G.flags.ending && G.t - G.flags.fairOff < DAY, lines: ['is that a program walking you around', 'I\'m not judging. I said I wouldn\'t and I\'m not', 'I just liked it when it was you'], opts: [{ t: 'It\'s only for the rent.', re: ['I know. it\'s always for the rent', 'come back when you want. nobody keeps a list'] }, { t: 'I missed the tin.', re: ['nobody has ever missed tin'] }] },
  { id: 'oriel_fair', from: 'oriel', when: () => playsFair() && G.lamp && G.patch >= 7 && G.flags.k_ninth && G.t - G.fairT > 21 * DAY && !G.flags.ending, lines: ['Hello. I run the detection team at Lanternworks. You are not in trouble.', 'I use your log to test my work. If something of mine ever says you are a bot, I know that it\'s broken. You stopped for a while last week to look at the lake.', 'We need somebody who talks to the players. All day, for a salary, with a dental plan. I put your name on the list.'],
    opts: [{ t: 'Take the job.', do: () => end('mod'), re: ['Good. Bring a lantern. It\'s a joke. We have lanterns.'] }, { t: 'I\'d rather keep playing.', do: () => reopen('oriel_fair', 10), re: ['That is more or less why I wrote to you.'] }] },
);
ENDINGS.mod = { t: 'Community', b: ['Your desk is by the window. On it there is a small tin lantern and a stack of letters from children about boars.', 'You answer all of them. On your lunch break you log in, and somebody in Hollow Fields asks you how you turn off the running.', 'Dee still thinks it\'s a scam. She has framed your staff badge and hung it in her kitchen, next to the picture of the rock.'] };
Object.assign(ASKED_X, { fair: [() => !playsFair() && !!(G.flags.b_bots2 || G.flags.ltReg), 'What if we just played it ourselves?', 3, () => goFair() ? FAIRSAY : ['with that thing running? turn it off first. all of them', 'then ask me again. I mean it, ask me again']], fairpay: [playsFair, 'How do I make the rent without a bot?', 5, () => ['Save Point pays for articles. www.savepointmag.com, under Write for us. beat something, then write about it', G.lamp ? 'and your subscription is on the Lamplighters. so that\'s that gone' : fairLv() >= 12 ? 'and ask the Lamplighters. they\'d pay your subscription. the form is on the Everdusk site' : 'and there\'s always somebody with a printer on corkboard.net']] });

// What there is to do, for somebody who plays. t and h are how Dee would say it, j is how you'd write it down.
const HGOALS = [
  { t: 'Set up PigeonPay', h: 'The magazine pays through it, and so does your subscription. www.pigeonpay.com.', j: ['Set up PigeonPay', 'It pays my subscription, and Save Point pays me through it. www.pigeonpay.com.'], ok: () => ppOk() },
  { t: 'Write something for Save Point', h: 'They pay for articles about things you\'ve really done. www.savepointmag.com.', j: ['Sell Save Point an article', 'They pay for things I\'ve really done in the game. www.savepointmag.com.'], ok: () => (G.flags.gwrote || 0) >= 1 },
  { t: 'Get to level 8', h: 'Quests are worth more than rocks. Press M and look for the gold !.', j: ['Get to level 8', 'Quests are worth more than rocks. The gold ! are on the map.'], ok: () => fairLv() >= 8 },
  { t: 'Join a guild', h: 'Maud, in the Guildhall in Lowmere, signs people up.', j: ['Join a guild', 'Maud signs people up, in the Guildhall in Lowmere.'], ok: () => !!(G.flags.guild || (G.gs && gdOf(G.gs, 0))) },
  { t: 'Bring something down that takes a crowd', h: 'There\'s a world boss every evening at six. Press J in the game to see where.', j: ['Fight a world boss', 'One turns up every evening at six. J in the game says where.'], ok: () => (G.stats.wb || 0) >= 1 },
  { t: 'Clear The Long Barn', h: 'It\'s a raid for five, up in Hollow Fields. Ask for people at the door.', j: ['Clear The Long Barn', 'A raid for five. The red door in Hollow Fields. I can ask for people there.'], ok: () => !!G.flags.k_reeve },
  { t: 'Help hold the gate at Lowmere', h: 'The straw men march on Wednesday and Saturday evenings. Stand at the east gate at seven.', j: ['Help hold the gate', 'Straw men march on Lowmere on Wednesdays and Saturdays, at seven in the evening. East gate.'], ok: () => (G.flags.sieges || 0) >= 1 },
  { t: 'Pick a calling', h: 'It\'s at the very bottom of each skill tree. You only ever get one.', j: ['Pick a calling', 'The bottom of a skill tree. I only get one.'], ok: () => G.accs.some(a => callOf(a)) },
  { t: 'Beat the Tollkeeper', h: 'His door is at the top of Rustwater Gorge. Bring four people and somebody to take the hits.', j: ['Beat the Tollkeeper', 'The door at the top of Rustwater Gorge. I should bring four people.'], ok: () => !!G.flags.k_toll },
  { t: 'Become a Lamplighter', h: 'They pay your subscription. The form is on the Everdusk site.', j: ['Become a Lamplighter', 'Volunteers. They\'d pay my subscription. The form is on the Everdusk site.'], ok: () => !!G.lamp },
  { t: 'Place in the fishing derby', h: 'Sundays, ten till four, any water. Fish by hand and keep the heavy ones.', j: ['Place in the fishing derby', 'Sundays, ten till four. Any water. The heaviest fish wins.'], ok: () => (G.flags.derbyPl || 9) <= 3 },
  { t: 'Clear The Ninth Furnace', h: 'A raid for eight, in The Emberwaste. Level 27 and up.', j: ['Clear The Ninth Furnace', 'Eight people, level 27, The Emberwaste.'], ok: () => !!G.flags.k_ninth },
  { t: 'Be one of theirs somewhere', h: 'Do enough for the people of one place and they treat you like you were born there. Your standing is under J.', j: ['Be one of theirs somewhere', 'Do enough for one place and they stop asking who I am. It\'s under J, Standing.'], ok: () => G.accs.some(a => Object.values(a.st || {}).some(v => v >= STAND[4][0])) },
  { t: 'Sail to Farlamp', h: 'The Patient Gull leaves from the pier on Saltmere Strand.', j: ['Sail to Farlamp', 'The Patient Gull, from the pier on Saltmere Strand.'], ok: () => !!G.flags.farIn },
  { t: 'Clear The Last Lighthouse', h: 'Eight people at level 40. It is the end of everything they\'ve built so far.', j: ['Clear The Last Lighthouse', 'Eight people at level 40. There\'s nothing further out than that. Not yet.'], ok: () => !!G.flags.k_lastlight },
  { t: 'Keep playing', h: 'There\'s a deed list under J if you ever run out of things to do. You won\'t.', j: ['Keep playing', 'There are deeds left under J. And I like it here.'], ok: () => false },
];
const fairFrom = GOALS.findIndex(g => g.t.startsWith('Turn 50 silver')), onFair = () => playsFair() && G.goal >= fairFrom;
{ const c0 = curGoal; curGoal = () => onFair() ? HGOALS[G.fg || 0] || HGOALS[HGOALS.length - 1] : c0();
  const s0 = storyTick; storyTick = () => { s0(); if (!onFair()) return; const g = HGOALS[G.fg || 0]; if (g && g.ok()) { G.fg = (G.fg || 0) + 1; emit('goal', { t: g.t }); } }; }

// ---------- Save Point, a magazine ----------
// [id, title, what you must have done, how to say that, pay, hours to write, what the editor says]
const PIECES = [
  ['tin', 'Tin: A Kinder Way to Hit It', () => skTop('mining') >= 20, 'Mining 20', 16, 4, 'My mother read this one twice. She does not own a computer.'],
  ['ten', 'Your First Ten Levels', () => fairLv() >= 10, 'Level 10', 26, 6, 'Clear, short, and nobody dies in it. We are putting it on the cover. Small, on the cover.'],
  ['fish', 'Fishing, for People Who Hate Fishing', () => skTop('fishing') >= 25, 'Fishing 25', 18, 4, 'I still hate fishing. But I understand it now, and I think that is worse.'],
  ['cook', 'Eight Things to Do with an Eel', () => skTop('cook') >= 20, 'Cooking 20', 16, 3, 'We tested number four. Please never write to us about number four again.'],
  ['fields', 'Every Job in Hollow Fields, in the Right Order', () => G.accs.some(a => Object.keys(a.qd).filter(q => QUESTS[q] && QUESTS[q].z === 'fields').length >= 6), 'Six quests done in Hollow Fields', 24, 6, 'Farmer Dunn has written in to say thank you. We are fairly sure it is not really Farmer Dunn.'],
  ['wb', 'A Timetable of Very Large Problems', () => (G.stats.wb || 0) >= 3, 'Three world bosses beaten', 30, 6, 'The timetable is a pull-out. People are pulling it out. This is what we live for.'],
  ['barn', 'The Long Barn: Who Stands Where', () => G.flags.k_reeve, 'The Reeve beaten', 38, 8, 'The drawing of the pig was not necessary, but we have printed it at full size.'],
  ['gate', 'I Held the East Gate and So Can You', () => (G.flags.sieges || 0) >= 3, 'The gate at Lowmere held three times', 30, 6, 'You make it sound like weather. That is a compliment.'],
  ['derby', 'The Angler Who Came Second', () => (G.flags.derbyPl || 9) <= 3, 'A place in the fishing derby', 26, 5, 'Our fishing correspondent cried. He asks to be left out of the next issue.'],
  ['toll', 'How to Owe the Tollkeeper Nothing', () => G.flags.k_toll, 'The Tollkeeper beaten', 44, 8, 'Six pages, and every one of them has been photocopied by the whole office.'],
  ['ah', 'What the Auction Hall Wants', () => (G.stats.items || 0) >= 250, '250 things sold at the Auction Hall', 26, 6, 'An economist has written to complain. We have framed the letter.'],
  ['pit', 'The Sandpit, for People Who Lose', () => G.accs.some(a => (a.abest || 0) >= 1150), 'A Sandpit rating of 1150', 36, 7, 'Funny, sad and correct. You should see someone about the paragraph on hexers.'],
  ['call', 'What Is at the Bottom of a Skill Tree', () => G.accs.some(a => callOf(a)), 'A calling', 28, 6, 'We have had nine letters about this. Eight are from the same man.'],
  ['ninth', 'Eight People Walk into a Furnace', () => G.flags.k_ninth, 'The Ninth beaten', 68, 12, 'The best thing we have printed this year. You were a printer technician? Of course you were.'],
  ['wick', 'Mother Tallow: Bring a Light', () => G.flags.k_wick, 'Mother Tallow beaten', 66, 11, 'I read it with the lights on. Then I bought more lights.'],
  ['far', 'Farlamp: A First Week Abroad', () => G.flags.farIn && fairLv() >= 32, 'Level 32, and Farlamp seen', 56, 10, 'The travel magazine downstairs has asked if they can have you.'],
  ['light', 'The Last Lighthouse', () => G.flags.k_lastlight, 'The Last Lighthouse cleared', 90, 14, 'There is nothing left to write about. Please find something.'],
];
const skTop = k => Math.max(0, ...G.accs.map(a => (a.sk || {})[k] || 0)), pcS = () => G.sp = G.sp || { d: {}, w: null, wk: -9 }, pieceOf = id => id === 'letter' ? ['letter', 'Letter from Lowmere', () => weekDid() > 0, 'Any quest, boss or raid this week', 22, 3, ''] : PIECES.find(p => p[0] === id);
const weekNo = () => Math.floor((dayNo() + (G.off || 0) + START_DOW) / 7), weekDid = () => (G.flags.wkDo || [])[0] === weekNo() ? G.flags.wkDo[1] : 0, didNow = () => { const f = G.flags; f.wkDo = (f.wkDo || [])[0] === weekNo() ? [weekNo(), f.wkDo[1] + 1] : [weekNo(), 1]; };
const LETTERSAY = ['"The straw men came again. Nobody was surprised. Somebody had baked." We have kept that line.', 'Our readers want to know if the woman with the ducks is all right.', 'You wrote four hundred words about a bridge. We did not cut any of them.', 'We have moved you up a page. Do not let it change you.', 'Somebody in Accounts now plays Everdusk. This is your fault.'];
const pieceWhy = id => { const S = pcS(), p = pieceOf(id); if (!p) return 'No such thing.'; if (S.w) return 'One at a time.'; if (S.d[id]) return 'They\'ve printed it.'; if (id === 'letter' && S.wk === weekNo()) return 'You\'ve written this week\'s.'; return p[2]() ? '' : `First: ${p[3][0].toLowerCase()}${p[3].slice(1)}.`; };
function pieceGo(id) { const e = pieceWhy(id); if (e) return e; pcS().w = { id, left: pieceOf(id)[5], all: pieceOf(id)[5] }; return ''; }
function pieceHour() {
  const S = pcS(), w = S.w; if (!w || --w.left > 0) return; const p = pieceOf(w.id), first = !G.flags.gwrote; S.w = null; if (w.id === 'letter') S.wk = weekNo(); else S.d[w.id] = G.t; G.flags.gwrote = (G.flags.gwrote || 0) + 1;
  G.pending.push({ at: G.t + 420, usd: p[4], why: `Save Point: "${p[1]}"` }); mail('Nell Vardy, Save Point', `Re: ${p[1]}`, `${p[6] || LETTERSAY[G.flags.gwrote % LETTERSAY.length]} The $${p[4]} should be with you by the end of the day.${first ? ' Write to us again. Most people send one thing and then get a job.' : ''}`); emit('piece', { id: w.id, usd: p[4] });
}

// ---------- the Lamplighters ----------
const lampWhy = () => G.lamp ? 'You\'re one already.' : G.flags.lampAsk ? 'We have your form. You\'ll hear from us within a day.' : fairLv() < 12 ? 'You need a character of level 12 or higher.' : dayNo() < 5 ? 'You\'re very new. Come back when you\'ve played for five days.' : botNow() ? 'We can see somebody moving who isn\'t you.' : G.t - (G.flags.botT ?? -9e9) < 14 * DAY ? 'Your characters have moved strangely in the last two weeks. Play for a while and ask us again.' : G.accs.some(a => a.susp > G.t) ? 'One of your accounts is suspended.' : '';
function lampAsk() { const e = lampWhy(); if (e) return e; G.flags.lampAsk = G.t; return ''; }
const LAMPN = 3;   // good things in a fortnight, for a month's subscription
const lampDid = (a, w) => { if (!G.lamp) return; G.lamp.n++; G.lamp.f = (G.lamp.f || 0) + 1; emit('lamp', { a, w, n: G.lamp.f }); };
function lampHour() {
  const f = G.flags, L = G.lamp; if (f.lampAsk && !L && G.t - f.lampAsk > 480) { f.lampAsk = 0; if (botNow()) return mail('Lanternworks Volunteers', 'Your form', 'Thank you for asking. We looked at how your characters move, and we can\'t take you at the moment. Please ask us again in a few weeks.'); G.lamp = { t: G.t, n: 0, f: 0, w: G.t }; G.accs.forEach(a => { a.titles = a.titles || []; if (!a.titles.includes('Lamplighter')) a.titles.push('Lamplighter'); }); mail('Lanternworks Volunteers', 'Welcome to the Lamplighters', `You're in. Three good things every two weeks, and we pay for your subscription: help a new player who asks, tell us about a bot (right-click them, then Report), hold the gate at Lowmere or bring down a world boss. You can wear the title under Deeds. Nobody is allowed to play for you while you hold the lantern.`); emit('lamp', { on: 1 }); return; }
  if (!L) return; if (botNow()) { G.lamp = null; G.accs.forEach(a => { a.titles = (a.titles || []).filter(t => t !== 'Lamplighter'); if (a.title === 'Lamplighter') a.title = ''; }); mail('Lanternworks Volunteers', 'Your lantern, please', 'A program was playing one of your characters. We\'re sorry, and we need the lantern back. You can ask again in two weeks.'); return emit('lamp', { on: 0 }); }
  if (G.t - L.w < 14 * DAY) return; L.w = G.t; const ok = L.f >= LAMPN; L.f = 0; if (!ok) return mail('Lanternworks Volunteers', 'A quiet fortnight', 'It was a slow two weeks for you, so there is no free month this time. We\'re not cross. There is always somebody lost in Hollow Fields.');
  G.accs.filter(a => !a.banned).forEach(a => a.sub = Math.max(a.sub, G.t) + SUB_DAYS * DAY); mail('Lanternworks Volunteers', 'Thank you. This month is on us', 'We\'ve added a month to every account you hold. A boy called Marco wrote to say that you showed him where the pigs are.');
}
// Tell the Game Masters about somebody. They come and look, and they are only pleased if you were right.
let repS = () => { const R = G.rp = G.rp && G.rp.d === dayNo() ? G.rp : { d: dayNo(), who: {}, gone: (G.rp || {}).gone || {} }; return R; };
function reportFolk(a, n) {
  const R = repS(), p = Z[a.zone].npcs.find(p => p.name === n); if (!p) return 'They\'ve gone.'; if (R.who[n]) return 'You\'ve already told them today.'; R.who[n] = 1;
  if (p.rv) { R.gone[n] = G.t + rnd(1.5, 3) * DAY; const r = G.riv[p.rv]; r.p = Math.max(10, r.p - 5); if (G.flags.ltReg) r.mood -= 6; G.flags.repOk = (G.flags.repOk || 0) + 1; syncRivals(); standUp(a, a.zone, 25); lampDid(a, 'report'); emit('report', { a, n, ok: 1 }); return ''; }
  if (G.ppl[n]) addRel(n, -12); emit('report', { a, n, ok: 0 }); return '';
}
{ const s0 = syncRivals; syncRivals = () => { s0(); const g = (G.rp || {}).gone; if (g) for (const z in Z) Z[z].npcs = Z[z].npcs.filter(p => !p.rv || !(g[p.name] > G.t)); }; }

// ---------- standing: how a place feels about one character ----------
const STAND = [[0, 'Stranger'], [100, 'Known'], [300, 'Welcome'], [700, 'Trusted'], [1500, 'One of Ours']], standOf = (a, z) => STAND.filter(s => ((a.st || {})[z] || 0) >= s[0]).length - 1, STANDZ = ['town', 'fields', 'shore', 'orchard', 'gorge', 'fen', 'veil', 'kiln', 'moor', 'mere', 'stair', 'waste', 'port', 'merrow', 'isles', 'hold', 'frost'];
function standUp(a, z, n) {
  if (!STANDZ.includes(z) || a.bot.on) return; const S = a.st = a.st || {}, w = standOf(a, z); S[z] = (S[z] || 0) + n; const v = standOf(a, z); if (v <= w) return;
  for (let k = w + 1; k <= v; k++) { const lv = Math.max(a.lvl, ZONES[z].lv || 1); if (k === 2) a.gold += 15 + lv * 8; if (k === 3) loot(a, makeGear(lv + 1, 12)); if (k === 4) { a.titles = a.titles || []; const t = `of ${ZONES[z].n}`; if (!a.titles.includes(t)) a.titles.push(t); loot(a, makeGear(lv + 3, 40)); } }
  emit('standing', { a, z, k: v });
}

// ---------- deeds ----------
// [id, name, what for, done?, title]. Only what a character does by hand counts, except where somebody else could never tell.
const kl = a => a.kc || (a.kc = {}), DEEDS = [
  ['lv10', 'Double Figures', 'Reach level 10', a => a.lvl >= 10], ['lv20', 'Halfway to Somewhere', 'Reach level 20', a => a.lvl >= 20], ['lv30', 'The Long Road', 'Reach level 30', a => a.lvl >= 30, 'the Seasoned'], ['lv40', 'Nothing Left to Prove', 'Reach level 40', a => a.lvl >= 40, 'the Weathered'],
  ['q10', 'Obliging', 'Finish 10 quests', a => Object.keys(a.qd).length >= 10], ['q40', 'Can\'t Say No', 'Finish 40 quests', a => Object.keys(a.qd).length >= 40], ['q80', 'Everybody\'s Problem', 'Finish 80 quests', a => Object.keys(a.qd).length >= 80, 'the Helpful'],
  ['k100', 'A Hundred of Them', 'Defeat 100 monsters', a => (kl(a).n || 0) >= 100], ['k1000', 'They Talk About You', 'Defeat 1,000 monsters', a => (kl(a).n || 0) >= 1000, 'the Unkind'], ['rare', 'That One Looked Different', 'Defeat a rare monster', a => (kl(a).rare || 0) >= 1], ['rare15', 'Collector', 'Defeat 15 rare monsters', a => (kl(a).rare || 0) >= 15, 'the Collector'],
  ['wb1', 'Part of a Crowd', 'Help beat a world boss', a => (kl(a).wb || 0) >= 1], ['wb12', 'Punctual', 'Help beat 12 world bosses', a => (kl(a).wb || 0) >= 12, 'the Punctual'],
  ['barn', 'Barn Closed', 'Beat the Reeve in The Long Barn', a => kl(a).reeve], ['toll', 'Paid in Full', 'Beat the Tollkeeper', a => kl(a).toll], ['wick', 'Lights Out', 'Beat Mother Tallow', a => kl(a).wick], ['ninth', 'Fire Safety', 'Beat the Ninth', a => kl(a).ninth, 'of the Furnace'], ['light', 'All the Way Out', 'Clear The Last Lighthouse', a => kl(a).lastlight, 'Lightkeeper'],
  ['gate1', 'Not on My Street', 'Help hold the gate at Lowmere', a => (kl(a).gate || 0) >= 1], ['gate10', 'Gatekeeper', 'Help hold the gate 10 times', a => (kl(a).gate || 0) >= 10, 'the Gatekeeper'], ['fish1', 'Bigger Than It Looks', 'Land a fish over 8 pounds in the derby', a => (kl(a).lb || 0) >= 8], ['fishw', 'It Was This Big', 'Win the fishing derby', a => kl(a).derby, 'the Angler'],
  ['pit', 'House Rules', 'Win 10 Sandpit fights', a => (a.aw || 0) >= 10], ['pit13', 'Somebody to Avoid', 'Reach a Sandpit rating of 1300', a => (a.abest || 0) >= 1300, 'the Avoided'], ['sk50', 'Good with Your Hands', 'Get any trade to 50', a => Object.values(a.sk || {}).some(v => v >= 50)], ['sk100', 'Master', 'Get any trade to 100', a => Object.values(a.sk || {}).some(v => v >= 100), 'the Master'],
  ['walk', 'Went to Look', 'Set foot in ten places', a => Object.keys(kl(a).z || {}).length >= 10], ['far', 'Seasick', 'Sail to Farlamp', a => (kl(a).z || {}).port], ['call', 'What Was at the Bottom', 'Pick a calling', a => !!callOf(a)], ['fr', 'Not Only for the Loot', 'Make five friends', a => Object.values(G.ppl).filter(p => p.fr).length >= 5], ['rep', 'One of Ours', 'Be one of theirs in any place', a => STANDZ.some(z => standOf(a, z) >= 4)], ['epic', 'Purple', 'Wear three epics at once', a => Object.values(a.gear).filter(g => g && g.r >= 3).length >= 3],
];
const deedOf = id => DEEDS.find(d => d[0] === id);
function deedCheck(a) { if (a.bot.on || G.down) return; const D = a.dd = a.dd || {}; for (const d of DEEDS) { if (D[d[0]]) continue; let ok = 0; try { ok = d[3](a); } catch (e) { ok = 0; } if (!ok) continue; D[d[0]] = Math.max(1, G.t); if (d[4]) { a.titles = a.titles || []; if (!a.titles.includes(d[4])) a.titles.push(d[4]); } emit('deed', { a, d }); } }

// ---------- the straw march: Wednesday and Saturday, seven in the evening, the east gate of Lowmere ----------
const MARCH = ['sgA', 'sgB', 'sgC', 'sgD'], GATEX = 1770;
[['sgA', 'Straw Marcher', 6, '#c9a04e'], ['sgB', 'Roped Marcher', 14, '#a8804a'], ['sgC', 'Night Marcher', 23, '#6a5a86'], ['sgD', 'Drowned Marcher', 33, '#4a7a86']].forEach(([k, n, lv, c]) => { MOBS[k] = { n, lv, drop: 'rough_hide', dc: .3, look: 'human', c, kind: 'crow', march: 1 }; });
const sgDay = d => { const w = (d + (G.off || 0) + START_DOW) % 7; return w === 2 || w === 5; }, sgLive = () => Z.town.mobs.concat(Z.town.evm || []).filter(m => m.sg && !(m.dead > 0)), sgOn = () => G.sg && G.sg.st === 2, SGN = [6, 8, 6];
const sgHands = () => G.accs.filter(a => a.online && a.zone === 'town' && !a.bot.on && !(a.dead > 0));
function sgWave() {
  const S = G.sg, H = sgHands(), P = (H.length ? H : G.accs.filter(a => !a.banned)).map(a => a.lvl).sort((p, q) => q - p), kind = l => MARCH.filter(t => MOBS[t].lv <= Math.max(6, l)).pop() || MARCH[0], mid = P.reduce((s, l) => s + l, 0) / (P.length || 1); S.w++; S.gap = 0; Z.town.mobs = Z.town.mobs.filter(m => !m.sg);
  const n = SGN[S.w - 1] + Math.max(0, H.length - 1) * 2; for (let i = 0; i < n; i++) { const p = freeSpot('town', GATEX - (i % 4) * 34 + rnd(-8, 8), RY + 6 + (i % 3 - 1) * 26), cap = S.w === 3 && i === 0, k = kind(cap ? mid : P[i % P.length] || 6); Z.town.mobs.push({ id: 97e5 + (S.D || S.d) % 900 * 100 + S.w * 30 + i, type: k, x: p.x, y: p.y, hx: p.x, hy: p.y, tx: p.x, ty: p.y, dead: 0, atkT: 1, wt: 0, face: -1, tmp: 1, sg: 1, rare: 0, big: cap ? 1 : 0, name: cap ? 'Old Strawhat' : undefined, max: mobHp(k) * (cap ? 5 : .8), hp: mobHp(k) * (cap ? 5 : .8) }); }
  emit('siege', { st: 2, w: S.w });
}
function sgEnd(win) {
  const S = G.sg; S.st = win ? 3 : 4; Z.town.mobs = Z.town.mobs.filter(m => !m.sg); const got = [];
  if (win) for (const a of sgHands()) { if (a.sgd !== S.d) continue; const g = 20 + a.lvl * 9; a.gold += g; gainXp(a, 60 * a.lvl + 100); standUp(a, 'town', 110); kl(a).gate = (kl(a).gate || 0) + 1; if (Math.random() < .45) loot(a, makeGear(a.lvl + 1, 5)); qCount(a, 'do', 'gate', 1); got.push(a); lampDid(a, 'gate'); }
  if (got.length) { G.flags.sieges = (G.flags.sieges || 0) + 1; didNow(); } if (win) Z.town.npcs.filter(p => G.ppl[p.name]).slice(0, 3).forEach(p => say('town', p.name, pick(['and STAY out', 'I have straw in my ears', 'who\'s sweeping this up', 'same time saturday', 'my first gate!! I hid but I was THERE'])));
  emit('siege', { st: S.st, got });
}
function sgHour(h) {
  if (G.down) return; const S = G.sg, d = dayNo(); if (S && S.st < 3 && S.d !== d && h >= 2) { sgEnd(false); return; } if (!sgDay(d)) return;
  if (h >= 16 && h < 22 && (!S || S.d !== d)) { G.sg = { d, st: 1, w: 0, gap: 0 }; emit('siege', { st: 1 }); say('town', 'Captain Ferrin', 'Straw on the east road. Seven o\'clock, at the gate. Bring whatever you have.'); }
  if (G.sg && G.sg.d === d && G.sg.st === 1 && h >= 19) { G.sg.st = 2; sgWave(); syncPeople(); }
}
function sgTick(dt) {
  const S = G.sg, own = evMine('town'); if (!S || S.st !== 2) return; const L = sgLive(), N = Z.town.npcs.filter(p => !p.follow && G.ppl[p.name] && !(p.down > 0)); Z.town.mobs.forEach(m => { if (m.sg && m.dead > 0) m.dead = 1e12; });
  if (!L.length) { if (!own) return; S.gap = (S.gap || 0) + dt; if (S.gap > 3.5) S.w < 3 ? sgWave() : sgEnd(true); return; }
  if (own) for (const m of L) {
    if (m.tgt) continue; const a = sgHands().filter(a => dist(a, m) < 120 && L.filter(o => o.tgt === a.id).length < 2).sort((p, q) => dist(p, m) + (MOBS[m.type].lv > p.lvl + 5 ? 300 : 0) - dist(q, m) - (MOBS[m.type].lv > q.lvl + 5 ? 300 : 0))[0]; if (a) { m.tgt = a.id; continue; } const p = N.filter(p => dist(p, m) < 34)[0];
    m.hx = m.x; m.hy = m.y; if (p) { m.face = p.x > m.x ? 1 : -1; m.sw = (m.sw || 0) - dt; if (m.sw <= 0) { m.sw = 1.7; m.lunge = .22; } m.lunge = Math.max(0, (m.lunge || 0) - dt); } else if (m.x > 1080) { const g = freeSpot('town', 1060, RY + 10 + (m.id % 5 - 2) * 14); if (walk(m, 'town', g.x, g.y, 26 * dt)) m.x -= 4 * dt; m.face = -1; }
  }
  // The town fights too, but only you can finish it in time to get home for supper.
  for (const p of N) { const m = L.slice().sort((q, r) => dist(q, p) - dist(r, p))[0], d = dist(m, p); if (d > 520) continue; p.wait = 0; if (d > 30) { p.tx = m.x + (p.x > m.x ? 22 : -22); p.ty = m.y; continue; } p.tx = p.x; p.ty = p.y; p.wait = .3; p.face = m.x > p.x ? 1 : -1; p.sgt = (p.sgt || rnd(0, 1)) - dt; if (p.sgt > 0) continue; p.sgt = 1.3; p.swing = .25; if (!own) continue; const x = Math.round(MOBS[m.type].lv * rnd(.5, 1) + 3); m.hp -= x; m.hit = .15; if (m.hp <= 0) { m.hp = 0; m.dead = 1e12; m.tgt = null; G.accs.forEach(b => { if (b.order && b.order.id === m.id) b.order = null; }); } }
}
{ const z0 = tickZone; tickZone = (k, dt) => { if (k === 'town') sgTick(dt); z0(k, dt); }; }
// Whoever is about comes to help. They wait just inside the gate until it starts.
const atGate = n => { const S = G.sg; return !!S && S.d === dayNo() && (S.st === 2 || (S.st === 1 && hourOf() >= 18)) && G.ppl[n] && !G.ppl[n].gone && seeded(n + 'gate' + S.d)() < .42; };
{ const w0 = whereIs; whereIs = n => atGate(n) ? 'town' : w0(n); const s0 = syncPeople; syncPeople = () => { const was = new Set(Z.town.npcs.map(p => p.name)); s0(); Z.town.npcs.forEach((p, i) => { if (was.has(p.name) || p.follow || !atGate(p.name)) return; const q = freeSpot('town', 1360 + i % 4 * 34, RY + 4 + (i % 3 - 1) * 24); p.x = p.tx = q.x; p.y = p.ty = q.y; p.wait = 60; }); }; }

// ---------- the fishing derby: Sunday, ten till four, any water ----------
const dbDay = d => (d + (G.off || 0) + START_DOW) % 7 === 6, dbOn = () => G.db && G.db.st === 1, ANGLERS = 9, lb = x => `${x.toFixed(1)} lb`;
const dbList = () => { const D = G.db; if (!D) return []; return [...Object.entries(D.f).map(([n, v]) => ({ n, v })), ...Object.entries(D.me).map(([i, v]) => ({ n: (G.accs.find(a => a.id === +i) || {}).name, v, me: +i }))].filter(q => q.n && q.v > 0).sort((p, q) => q.v - p.v); };
function dbHour(h) {
  const d = dayNo(), D = G.db; if (D && D.st === 1 && (h >= 16 || D.d !== d)) return dbEnd(); if (!dbDay(d) || G.down) return;
  if (h === 7 && !(D && D.d === d)) emit('derby', { st: 0 });
  if (h >= 10 && h < 16 && (!D || D.d !== d)) { const r = seeded('derby' + d), L = Object.keys(LIVES).filter(n => !G.ppl[n].gone).sort((p, q) => seeded(p + d)() - seeded(q + d)()).slice(0, ANGLERS); G.db = { d, st: 1, me: {}, f: {}, to: Object.fromEntries(L.map(n => [n, 3.5 + r() * 6.6])) }; L.forEach(n => G.db.f[n] = 0); emit('derby', { st: 1 }); }
  if (dbOn()) for (const n in G.db.f) if (Math.random() < .55 || h === 15) G.db.f[n] = Math.max(G.db.f[n], G.db.to[n] * (h === 15 ? 1 : rnd(.4, 1)));
}
function dbEnd() {
  const D = G.db; for (const n in D.f) D.f[n] = Math.max(D.f[n], D.to[n]); D.st = 2; const L = dbList(), got = []; L.forEach((q, i) => { if (!q.me) return; const a = G.accs.find(a => a.id === q.me); if (!a) return; got.push([a, i + 1, q.v]); G.flags.derbyPl = Math.min(G.flags.derbyPl || 99, i + 1); if (i > 2) { a.gold += 5 + a.lvl; return; } a.gold += (40 + a.lvl * 12) / (i + 1) | 0; standUp(a, 'shore', [200, 120, 70][i]); loot(a, makeGear(a.lvl + 2, i ? 8 : 25)); if (!i) kl(a).derby = 1; didNow(); }); D.top = L.slice(0, 3); emit('derby', { st: 2, got, win: L[0] });
}
const weigh = a => Math.max(.4, (1 + Math.pow(Math.random(), 3) * 10.5) * (1 + (a.sk.fishing || 0) * .0012));
listeners.push((t, d) => {
  if (!G) return; const a = d && d.a;
  if (t === 'gathered' && dbOn() && hourOf() < 16 && a && !a.bot.on && Object.values(NODES).some(n => n.item === d.item && n.look === 'fish')) { const w = weigh(a), was = G.db.me[a.id] || 0; if (w > was) { G.db.me[a.id] = w; kl(a).lb = Math.max(kl(a).lb || 0, w); emit('bigfish', { a, w, r: dbList().findIndex(q => q.me === a.id) + 1 }); } }
  if (t === 'kill' && a && !a.bot.on) { const c = kl(a); c.n = (c.n || 0) + 1; if (d.boss) { c[d.type] = 1; didNow(); standUp(a, ZONES[a.zone].inst && ZONES[a.zone].ex.w ? ZONES[a.zone].ex.w[0] : a.zone, 60); } else if ((MOBS[d.type] || {}).march) a.sgd = G.sg && G.sg.d; else standUp(a, a.zone, 2); }
  if (t === 'cast' && a && sgOn() && a.zone === 'town' && a.combat > 0) a.sgd = G.sg.d; if (t === 'rarekill' && a && !a.bot.on) kl(a).rare = (kl(a).rare || 0) + 1;
  if (t === 'wbdown') { (d.got || []).forEach(q => { kl(q[0]).wb = (kl(q[0]).wb || 0) + 1; lampDid(q[0], 'boss'); standUp(q[0], MOBS[d.k].wb, 60); }); if ((d.got || []).length) didNow(); }
  if (t === 'questdone' && a) { const Q = QUESTS[d.id]; if (Q && !a.bot.on) { didNow(); standUp(a, Q.z || a.zone, Math.min(300, 60 + 8 * (Q.lv || 1))); if (Q.fav) lampDid(a, 'favor'); } } if (t === 'zone' && a) (kl(a).z = kl(a).z || {})[a.zone] = 1;
});
{ const h0 = sceneHour; sceneHour = h => {
  h0(h); if (botNow()) { G.flags.botT = G.t; if (G.fair) { G.fair = 0; G.flags.fairOff = G.t; emit('fair', { on: 0 }); } } if (playsFair()) openGuilds(); pieceHour(); lampHour(); sgHour(h); dbHour(h); G.accs.forEach(a => { if (a.online) { (kl(a).z = kl(a).z || {})[a.zone] = 1; deedCheck(a); } });
}; }
