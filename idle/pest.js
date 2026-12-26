// Idle Hands - two things to do with a forum: work for the people on it, or let something loose. No DOM.
// Nothing in here is a real program. A "pest" is a name, a joke and some numbers.

// ---------- Requests: people who need something ----------
BOARDS.push(['Requests', 'Somebody needs something made, or something fixed. They pay.']);
// [subject, message, hours of work, dollars, stage, what they say after]
const RQ_MAKE = [
  ['need something that presses 3', 'every two seconds. forever. don\'t ask me why', 2, 9, 2, 'it presses 3. it presses 3 SO WELL'],
  ['a thing that tells me when I\'ve been logged out', 'I sat there talking to nobody for an hour. an HOUR', 2, 8, 2, 'it told me. I\'d been out since lunch'],
  ['sort my bag by color', 'my bag makes me anxious. I would like it to go light to dark', 3, 12, 2, 'I just open it and look at it now'],
  ['count my gold while I sleep', 'and tell me in the morning. like a little banker', 3, 12, 2, 'good news every morning!! mostly'],
  ['make my character dance to the music', 'whatever is playing. he has to stay on the beat', 3, 11, 2, 'forty people came to watch him in lowmere'],
  ['a clock for the time in Everdusk', 'I keep turning up to things at the wrong night', 2, 8, 2, 'on time for once. nobody recognized me'],
  ['make the launcher say something rude', 'to me. when I open it on a work day', 2, 7, 2, 'it was very hurtful. five stars'],
  ['fishing timer', 'something goes ding when it\'s time to pull. I look away and that\'s when it happens', 4, 16, 3, 'DING. I hear it in my dreams'],
  ['tell me when iron is cheap', 'at the auction hall. just a noise. I\'ll do the rest', 5, 20, 3, 'I bought so much iron. I have to stop'],
  ['log me in before I get home', 'the queue is forty minutes and my lunch isn\'t', 5, 21, 3, 'I walked in and it was already raining in lowmere. beautiful'],
  ['chat filter for one specific person', 'he was in my guild. he isn\'t any more. he types a lot', 3, 13, 3, 'the silence. thank you'],
  ['a map that remembers where I died', 'so I stop dying there', 6, 25, 4, 'it\'s mostly dots now. very humbling'],
  ['our guild list on a web page', 'forty names. with a picture of a candle if you can', 6, 26, 4, 'the candle MOVES. everyone is crying'],
  ['raid timer, and make it loud', 'they do not listen to me. they might listen to a horn', 6, 24, 4, 'nobody stood in anything. first time ever'],
  ['something that says "on my way"', 'when somebody asks where I am. I won\'t be on my way', 3, 14, 4, 'my guild thinks I\'m the most reliable man alive'],
];
// [subject, message, right answer, wrong, wrong, stage]
const RQ_FIX = [
  ['popups. POPUPS', 'a purple man offers me smileys every time I click on anything. is this normal', 'It came with the smileys. Any HouseGuard scan will find it.', 'Click on him until he runs out.', 'Your monitor is worn out.', 2],
  ['my character sold her own trousers', 'I wasn\'t even logged in. my password is good, it\'s my birthday', 'Somebody is reading your keys. Scan first, then change the password.', 'Change your password right now. Scan some other day.', 'Trousers do that. It\'s in the patch notes.', 2],
  ['SpyNuker found 900 threats!!!', 'it wants $49 to remove them. do they take pigeonpay', 'SpyNuker is the threat. Take it off and run a proper scan.', 'Pay it. 900 is a lot.', 'Turn it off and on until it finds fewer.', 2],
  ['it says my version is wrong', 'I didn\'t change my version. I don\'t know what my version is', 'There was a patch. Open the launcher and press Update.', 'Buy the game again.', 'Set your clock back to last week.', 2],
  ['PC clicks and goes off', 'got a new processor. now I press the button and it goes click', 'Add up the watts. Your power supply is too small.', 'Press it harder.', 'It needs more memory.', 2],
  ['fast for ten minutes then slow', 'every day. like it gets bored of me', 'It\'s overheating. Buy a better cooler and dust it.', 'Play for nine minutes.', 'Install the game twice.', 2],
  ['the free proxy knows my dog\'s name', 'I only used it to read my mail', 'A free proxy reads whatever goes through it. Stop, and change your passwords.', 'Rename the dog.', 'All proxies know that.', 3],
  ['my key says it was already used', 'I paid six dollars for it. SIX', 'You bought a used key. Ask PigeonPay for your money back.', 'Type it in lower case.', 'Wait for the other person to finish.', 2],
  ['bot stopped on tuesday', 'I didn\'t touch it. it just stands in the bank now. it looks sad', 'A patch moved everything. Scan the new version and pick the right addresses.', 'It wants a rest. Give it a week.', 'Feed it an eel pie.', 3],
  ['all five of mine got closed together', 'different names, different passwords. same afternoon', 'They shared one connection. Put some on another line.', 'Use longer names.', 'Afternoons are unlucky.', 5],
];
const RQ_TEST = [['TESTERS WANTED, $12', 'run this for five minutes and tell me what color it goes. it\'s safe. I think it\'s safe'], ['who has a PC they don\'t love', '$12 to whoever runs this first. I\'d do it myself but I like mine'], ['please open this file', 'I made it and I\'m scared of it. $12']];
const rqS = () => G.rq = G.rq || { open: [], work: null, done: 0, n: 0, used: {} }, rqBy = id => rqS().open.find(q => q.id === id), rqOpen = () => !!(G.flags.ltReg && G.stage >= 2), rqPay = u => Math.round(u * (1 + Math.min(.6, G.cred / 100)));
const rqRow = q => q.k === 'make' ? RQ_MAKE[q.i] : q.k === 'fix' ? RQ_FIX[q.i] : RQ_TEST[q.i];
function rqFill() {
  if (!rqOpen()) return; const S = rqS(); S.open = S.open.filter(q => q.till > G.t || (S.work && S.work.id === q.id)); const has2 = k => S.open.filter(q => q.k === k && !q.st).length;
  const put = (k, L, usd) => { const c = L.map((q, i) => i).filter(i => (L[i][k === 'make' ? 4 : 5] || 2) <= G.stage && G.t - (S.used[k + i] ?? -9e9) > 12 * DAY && !S.open.some(q => q.k === k && q.i === i)); if (!c.length) return; const i = pick(c); S.used[k + i] = G.t; S.open.unshift({ id: 'rq' + (++S.n), k, i, by: peep('rq' + S.n + G.t), usd: usd(L[i]), t: G.t, till: G.t + ri(26, 60) * 60, o: k === 'fix' ? [0, 1, 2].sort(() => Math.random() - .5) : null }); };
  if (has2('make') < 2) put('make', RQ_MAKE, q => rqPay(q[3])); if (has2('make') < 2 && Math.random() < .6) put('make', RQ_MAKE, q => rqPay(q[3])); if (has2('fix') < 2) put('fix', RQ_FIX, () => rqPay(ri(3, 6))); if (!has2('test') && G.stage >= 3 && Math.random() < .25) put('test', RQ_TEST, () => 12);
}
function rqEnd(q, how, txt) { q.st = how; q.say = txt; q.till = G.t + 20 * 60; }
// Taking a job: quick is half the hours and may not work.
function rqTake(id, how) {
  const q = rqBy(id), S = rqS(); if (!q || q.k !== 'make' || q.st) return 'Somebody else got there first.'; if (!G.inst.tinker) return 'You need Tinkerbox to write anything.'; if (S.work) return 'Finish the one you\'re writing first.';
  if (how === 'extra' && !vrLive()) how = 'good'; const h = RQ_MAKE[q.i][2] * (how === 'quick' ? .5 : 1); S.work = { id, how, left: h, tot: h }; q.till = Math.max(q.till, G.t + (h + 12) * 60); return '';
}
// You answer in their topic, like anybody else. They read it when they read it, and then they say how it went.
const rqFile = q => (rqRow(q)[0].toLowerCase().replace(/[^a-z0-9 ]/g, '').split(' ').filter(w => w.length > 2 && !/^(the|that|need|something|thing|when|been|and|for)$/.test(w)).slice(0, 2).join('_') || 'thing') + '.zip';
function rqPost(q, txt) { q.me = String(txt || '').trim().slice(0, 600); q.mt = G.t; q.at = G.t + (q.k === 'make' ? ri(110, 330) : ri(80, 260)); q.till = Math.max(q.till, q.at + 20 * 60); }
function rqHand(txt) { const S = rqS(), W = S.work, q = W && rqBy(W.id); if (!q || W.left > 0) return 'It isn\'t finished yet.'; S.work = null; q.how = W.how; q.file = rqFile(q); rqPost(q, txt || 'here you go'); return ''; }
function rqAnswer(id, j) { const q = rqBy(id); if (!q || q.k !== 'fix' || q.st || q.at) return; q.ans = q.o[j]; rqPost(q, rqRow(q)[2 + q.ans]); }
function rqTest(id) { const q = rqBy(id); if (!q || q.k !== 'test' || q.st || q.at) return; q.boom = Math.random() < .4; if (q.boom) G.bug.ad = 1; rqPost(q, 'ran it. it went blue'); }
function rqDue() { for (const q of G.rq ? G.rq.open : []) if (q.at && !q.st && G.t >= q.at) rqReply(q); }
function rqReply(q) {
  const S = rqS(), pay = () => G.pending.push({ id: G.nextId++, at: G.t + ri(10, 50), usd: q.usd, why: `LowTide request: ${q.by}` }); let ok = 1; S.done++;
  if (q.k === 'make') {
    if (q.how === 'quick' && Math.random() < .35) { ok = 0; addCred(-1, `What you wrote for ${q.by} didn't work`); rqEnd(q, 'bad', pick(['it deleted my bag. my actual bag', 'it does one thing and then it does it again and then my computer stops', 'I asked for help and now I need more help'])); }
    else { addCred(q.how === 'quick' ? 1 : 2, `Wrote something for ${q.by}`); pay(); rqEnd(q, 'ok', RQ_MAKE[q.i][5]); if (q.how === 'extra' && vrLive()) { vxSeed(vrLive(), ri(16, 30), `Went out inside a favor for ${q.by}.`); if (Math.random() < .22) { addCred(-5, `${q.by} found something extra in what you wrote`); q.say = 'why does it have something ELSE in it'; } } }
  } else if (q.k === 'fix') { ok = q.ans === 0 ? 1 : 0; if (ok) { addCred(1, `Helped ${q.by} fix it`); pay(); } else addCred(-1, `Gave ${q.by} the wrong answer`); rqEnd(q, ok ? 'ok' : 'bad', ok ? pick(['THAT WAS IT. sending you something', 'how did you know. HOW did you know', 'fixed. I love you. I\'m sending money']) : pick(['that made it so much worse', 'I did that and now there are two of them', 'sysop, this person is not helping'])); }
  else { addCred(1, `Tested something for ${q.by}`); pay(); rqEnd(q, q.boom ? 'bad' : 'ok', q.boom ? 'oh. OH. ok. you should probably scan. sorry. money\'s on the way' : 'blue? it went BLUE? that\'s so much better than I hoped'); }
  mail('LowTide', `Topic reply notification: ${rqRow(q)[0]}`, `Hello,\n\nSomebody has replied to a topic you posted in: "${rqRow(q)[0]}".\n\n${q.by} wrote: ${q.say}`, ['Read the topic', 'lowtide.ath.cx/t/' + q.id]); emit('rqdone', { q, ok });
}

// ---------- standing, and what it gets you ----------
const PERKS = [[0, 'Answer people in Requests, and write things for them.'], [15, 'The Back Room: what the next patch looks for, before it happens.'], [25, 'Group buys: one PC part a week at a third off.'], [40, 'Flood the queue: once a week the whole board writes to support, and every account of yours cools down.'], [60, 'People pay you half as much again.']];
const backRoom = () => G.cred >= 15, dealPart = () => { const L = ['r3', 'p2', 'c4', 'v2', 'k2', 'r4', 'p3', 'b3', 'c5', 'v3']; return L[Math.floor(G.t / (7 * DAY)) % L.length]; }, dealUsd = () => Math.round(PARTS[dealPart()].usd * .66), dealLeft = () => G.cred >= 25 && G.flags.gbWk !== Math.floor(G.t / (7 * DAY)), floodLeft = () => G.cred >= 40 && G.t - (G.flags.floodT ?? -9e9) > 7 * DAY;
function buyDealPart() { const k = dealPart(), u = dealUsd(); if (!dealLeft() || !spend(u, `LowTide group buy: ${PARTS[k].n}`)) return false; G.flags.gbWk = Math.floor(G.t / (7 * DAY)); stow(k); return true; }
function floodQueue() { if (!floodLeft()) return; G.flags.floodT = G.t; G.accs.forEach(a => { a.heat = Math.max(0, a.heat - 25); }); emit('flooded', {}); }
const leak = () => { const p = patchFor(G.patch), s = Object.keys(p.w || {}).sort((a, b) => p.w[b] - p.w[a])[0]; return { v: p.v, q: quietWeek(), s, g: Object.keys(p.price || {}).filter(k => p.price[k] > 1)[0] }; };

function pestTick(dh) {
  rqDue();
  const k = dh * cpuBoost() * vrBoost(), S = G.rq, W = S && S.work; if (W && W.left > 0 && (W.left -= k) <= 0) { W.left = 0; emit('rqready', { q: rqBy(W.id) }); }
}
{ const h0 = sceneHour; sceneHour = h => { h0(h); vxHours(); if (h === 9 || h === 17 || (rqOpen() && !G.rq)) rqFill(); }; }
{ const b0 = tick; tick = dt => { const t0 = G.t; b0(dt); if (G && G.t > t0) pestTick((G.t - t0) / 60); }; }

// ---------- who talks about it ----------
TH.push({ id: 'pets', st: 3, b: 'General', t: 'worst thing you ever let loose. be honest', by: 'Nyx', p: [['Nyx', 'when i was 14 i wrote a thing that turned every icon into a duck. it got to my SCHOOL. it got to the PRINCIPAL'], ['Hollis', 'Mine showed adverts for a mattress. I made eleven dollars and felt terrible.'], ['zugzug', 'how do u make one'], ['wick_', 'You give it a face people trust and decide what it does. Tinkerbox builds one like it builds anything else: New program, Virus. Then it isn\'t yours any more.'], ['Marguerite', 'And one day it comes home. They always come home.'], ['sysop_mal', 'I can see all of you typing.']] });
Object.assign(TH_ST, { pets: 3 });
{ const s0 = sceneInit; sceneInit = () => { s0(); if (rqOpen() && !G.rq) rqFill(); }; }

// ---------- the Requests board ----------
{ const t0 = topics; topics = b => b !== 'Requests' ? t0(b) : rqOpen() ? rqS().open.map(q => ({ id: q.id, t: rqRow(q)[0], by: q.by, re: q.st ? 1 : 0, last: q.st ? q.by : '', when: clock(q.t) })) : []; }
const rqTag = q => q.at && !q.st ? '<span class="sm">You answered</span>' : q.st ? '<span class="sm">Closed</span>' : rqS().work && rqS().work.id === q.id ? '<b class="warn">You\'re on it</b>' : `<b class="good">$${q.usd}</b>`, rqKind = { make: 'Needs something written', fix: 'Needs an answer', test: 'Needs a volunteer' };
const rqForm = (q, body, l, more, b) => `<table class="bb"><tr><th colspan="2">Post a reply</th></tr><tr class="post"><td class="who"><b>${l}</b></td><td class="wr">${body}</td></tr>${more}<tr class="post"><td class="who"></td><td>${b}${ui.rqe ? ` <b class="bad">${ui.rqe}</b>` : ''}</td></tr></table>`;
const rqTile = (t, b) => `<table class="bb"><tr><th>Author</th><th>Message</th></tr>${b}</table>`, rqRowH = (w, s, b) => `<tr class="post"><td class="who"><b>${esc(w)}</b><br><span class="sm">${w === G.flags.ltReg ? rankOf(G.cred) : rankOf(Math.floor(seeded('rk' + w)() ** 2 * 36))}</span></td><td class="wr"><div class="subj">Post subject: ${esc(s)}</div>${b}</td></tr>`;
function rqBox(q) {
  const S = rqS(), W = S.work;
  if (q.st) return ''; if (q.at) return '<p class="sm">Nobody has answered yet. The board writes to your e-mail when somebody does.</p>';
  if (q.k === 'fix') { const D = ui.rqf = ui.rqf && ui.rqf.id === q.id ? ui.rqf : { id: q.id, j: -1 }; return rqForm(q, q.o.map((o, j) => `<p><label><input type="radio" name="rqo" data-c="rqo" data-x="${j}" ${D.j === j ? 'checked' : ''}> ${esc(RQ_FIX[q.i][2 + o])}</label></p>`).join(''), 'What do you tell them?', '', btn('Post reply', 'rqans', q.id, { cls: 'big', dis: D.j < 0 })) + `<p class="sm">Get it right and they send $${q.usd}.</p>`; }
  if (q.k === 'test') return `<div class="rqb"><b>Run it on this PC?</b> <span class="sm">Pays $${q.usd}. It might be nothing.</span><p>${btn('Run it and post what happened', 'rqtest', q.id, { cls: 'pri' })}</p></div>`;
  if (W && W.id === q.id) { if (W.left > 0) return `<div class="rqb"><b>You said you'd write it.</b>${meter(1 - W.left / W.tot, 'good')}<p>${hrs(W.left)} to go. It carries on while you do other things.</p></div>`;
    const f = rqFile(q); return rqForm(q, `<textarea data-c="draft" data-x="rqtxt" rows="4" maxlength="600" style="width:98%" aria-label="Message" placeholder="Say something, or don't">${esc(ui.draft.rqtxt || '')}</textarea>`, 'Message', `<tr class="post"><td class="who"><b>Attachment</b></td><td><select data-c="draft" data-x="rqatt" aria-label="Attachment"><option value="">None</option><option value="${f}" ${ui.draft.rqatt === f ? 'selected' : ''}>${f}</option></select></td></tr>`, btn('Post reply', 'rqhand', q.id, { cls: 'big' })); }
  const h = RQ_MAKE[q.i][2], no = !G.inst.tinker ? 'You need Tinkerbox to write anything.' : W ? 'Finish the one you\'re writing first.' : '', V = vrLive();
  return `<div class="rqb"><b>Write it for them?</b> <span class="sm">Pays $${q.usd} once you post it here and it works.</span>${no ? `<p class="warn">${no}</p>` : `<p>${btn(`Do it properly, ${h} h`, 'rqtake', q.id + ':good', { cls: 'pri' })} ${btn(`Knock it together, ${h / 2} h`, 'rqtake', q.id + ':quick')}${V ? ' ' + btn(`Do it properly and put ${esc(V.b.nm)} inside`, 'rqtake', q.id + ':extra') : ''}</p><p class="sm">Knocked-together ones sometimes break, and people remember.${V ? ` If they find ${esc(V.b.nm)} in it, you lose standing.` : ''}</p>`}</div>`;
}
DYN.push([/^lowtide\.ath\.cx\/board\/requests$/i, () => ({ t: 'LowTide: Requests', s: 'low', html: `${lowHead('Requests')}${!G.flags.ltReg ? `<p>You need to ${lnk('register', 'lowtide.ath.cx/register')} first.</p>` : !rqOpen() ? '<p>Nobody has asked for anything yet. Come back when you know your way round.</p>' : `<table class="bb"><tr><th>Topic</th><th>Author</th><th>Kind</th><th>Pays</th><th>Open until</th></tr>${rqS().open.map(q => `<tr><td class="wr">${lnk(esc(rqRow(q)[0]), 'lowtide.ath.cx/t/' + q.id)}</td><td class="c">${esc(q.by)}</td><td class="c">${rqKind[q.k]}</td><td class="c">${rqTag(q)}</td><td class="c">${q.st ? '' : clock(q.till)}</td></tr>`).join('') || '<tr><td colspan="5">All quiet. New ones turn up in the morning and around five.</td></tr>'}</table><p class="sm">New ones turn up in the morning and around five. The better your standing, the more people pay.</p>`}` })]);
DYN.push([/^lowtide\.ath\.cx\/t\/(rq\d+)$/i, m => { const q = rqBy(m[1]); if (!q) return { t: 'LowTide', s: 'low', html: `${lowHead('Requests')}<p>That topic is gone. ${lnk('Back to Requests', 'lowtide.ath.cx/board/requests')}</p>` }; const R = rqRow(q), me = G.flags.ltReg; return { t: 'LowTide: ' + R[0], s: 'low', html: `${lowHead('Requests', R[0])}${rqTile('', rqRowH(q.by, R[0], esc(R[1])) + (q.me ? rqRowH(me, R[0], esc(q.me) + (q.file ? `<p>Attachment: <b>${esc(q.file)}</b> <span class="sm">downloaded ${q.st ? 1 : 0} time${q.st ? '' : 's'}</span></p>` : '')) : '') + (q.st ? rqRowH(q.by, R[0], esc(q.say)) : ''))}${rqBox(q)}<p>${lnk('Back to Requests', 'lowtide.ath.cx/board/requests')}</p>` }; }]);

// ---------- standing and the Back Room ----------
DYN.push([/^lowtide\.ath\.cx\/backroom$/i, () => { if (!backRoom()) return { t: 'LowTide', s: 'low', html: `${lowHead(null, 'The Back Room')}<p>A door with no handle. There's a sign on it: <b>standing 15</b>. You have ${G.cred}.</p><p>${lnk('How standing works', 'lowtide.ath.cx/standing')}</p>` }; const L = leak(), k = dealPart(), p = PARTS[k], u = dealUsd(); return { t: 'LowTide: The Back Room', s: 'low', html: `${lowHead(null, 'The Back Room')}
  <h3>What comes next</h3><table class="bb">${rqRowH('wick_', 'next Tuesday', L.q ? 'Just a restart. They\'re moving a server to a different shelf. Nothing in it for us either way.' : `I know somebody who sweeps up there. The next one is <b>${esc(L.v)}</b>.${L.s ? ` They're looking harder at <b>${SIGNALS[L.s].toLowerCase()}</b>. If yours is weak there, see to it before then.` : ''}${L.g ? ` And <b>${ITEMS[L.g].n}</b> goes up in price. You didn't hear it from me.` : ''}`)}</table>
  <h3>Group buy</h3>${G.cred < 25 ? '<p>Opens at standing 25. One PC part a week, a third off.</p>' : `<p>This week: <b>${p.n}</b>, <s>$${p.usd}</s> <b>$${u}</b>. ${p.d}</p><p>${dealLeft() ? btn(`Join in, $${u}`, 'gbpart', k, { cls: 'pri', dis: funds() < u }) : 'You had yours. There\'s another next week.'}</p>`}
  <h3>Flood the queue</h3>${G.cred < 40 ? '<p>Opens at standing 40. Everybody writes to support at once, and they stop looking at you for a while.</p>' : `<p>Three hundred people write to Everdusk support about their trousers, all at once. Every account of yours cools down.</p><p>${floodLeft() ? btn('Ask them to do it', 'floodq', '', { cls: 'pri' }) : 'They did it this week. Let them rest their hands.'}</p>`}` }; }]);
