// Idle Hands - the programs you write for other people's computers. You pick what they do, what they pretend to be and how they get round.
// Nothing in here is a real program: a "virus" is a name, a joke and some numbers. It only ever reaches made-up people.

// What can go in one: [group, hours of work, LowTide standing before anybody tells you how, how loud it is]
const VXG = [['does', 'What it does to them'], ['go', 'How it gets round'], ['hide', 'How it stays']];
const VXP = {
  duck: { n: 'Ducks', d: 'Turns every icon on their desktop into a duck. That\'s all it does.', g: 'does', h: 1, at: 0, l: .35 },
  ads: { n: 'Adverts', d: 'Shows them adverts. I get paid a little for every PC, every day.', g: 'does', h: 2, at: 4, l: .8 },
  cpu: { n: 'Build helper', d: 'Borrows a bit of their processor. My programs get finished faster.', g: 'does', h: 2, at: 8, l: .6 },
  mine: { n: 'Hidden miner', d: 'Runs Everdusk where they can\'t see it, and digs. The coins get mailed to my bank.', g: 'does', h: 3, at: 12, l: .9 },
  rat: { n: 'Remote control', d: 'A RAT. I can look round three of their PCs a day, and take something.', g: 'does', h: 4, at: 18, l: 1.2 },
  gold: { n: 'Purse emptier', d: 'Mails me all the gold their characters are carrying.', g: 'does', h: 5, at: 25, l: 1.9 },
  addr: { n: 'Mails itself on', d: 'Sends itself to everybody in their address book.', g: 'go', h: 2, at: 4, l: .6 },
  share: { n: 'Copies itself', d: 'Puts a copy in their GullNet folder, with a song\'s name on it.', g: 'go', h: 1, at: 8, l: .3 },
  name: { n: 'Boring file name', d: 'Nobody looks twice at printsvc32.exe. It takes longer to notice.', g: 'hide', h: 1, at: 0, l: 0 },
  wait: { n: 'Waits three days', d: 'Does nothing at first. By the time it starts, nobody remembers which file it came in.', g: 'hide', h: 1, at: 8, l: 0 },
  back: { n: 'Comes back', d: 'Survives the first scan, and the second. HouseGuard needs a lot longer to get rid of it.', g: 'hide', h: 2, at: 15, l: .2 },
};
const vxCan = k => G.cred >= VXP[k].at || prList().some(p => p.g === 'vx' && p.f.includes(k));
// What it pretends to be: [name, what people think it is, how many fall for it, where it goes down well, how it reads in a post]
const VR_SKIN = {
  smile: ['Free smileys', 'Four hundred little yellow faces.', .95, ['mail', 'gull'], 'Four hundred smileys for your messenger. No sign-up, no toolbar.'], aqua: ['Aquarium screensaver', 'Fish. Very calm. Aunts love it.', 1, ['mail'], 'Fourteen fish and a crab. The crab waves.'],
  song: ['A song everybody wants', 'Three minutes long. The name ends in .exe.', 1, ['gull'], 'The one off the radio. Full length.'], hack: ['Everdusk map hack', 'It would show you every vein in the zone. It doesn\'t.', 1.1, ['low', 'lan'], 'Shows every vein in the zone on your map. Works on the current client.'],
  bot: ['A free mining bot', 'It mines. For a while.', 1.1, ['low'], 'Mines tin and iron, goes home when the bag is full. Mine has run it all week.'], guide: ['Level 30 in a day', 'A guide, supposedly.', 1.05, ['lan', 'low'], 'Everything I did to get to 30, in order, with maps. Unzip and read.'],
};
const VXF = { smile: 'free_smileys', aqua: 'aquarium', song: 'track07_mp3', hack: 'maphack', bot: 'easyminer', guide: 'level30guide' }, vxFile = s => `${VXF[s] || 'setup'}.exe`, prFileOf = p => p.g === 'vx' ? vxFile(p.b.s.skin) : prFile(p.b.nm);
const VXWHERE = { low: 'LowTide', gull: 'GullNet', mail: 'e-mail', lan: 'Everdusk' }, VXPOOL = 700, VXMARK = 45;

const vrOpen = () => G.stage >= 3 && !!G.flags.rd_pets, vxList = () => prList().filter(p => p.g === 'vx'), vxOut = p => !!(p.v && p.v.st === 'out'), vxAll = () => vxList().filter(vxOut), vxPcs = () => vxAll().reduce((s, p) => s + p.v.pc, 0), vxAwake = p => G.t >= p.v.wk, vxDo = (p, k) => vxOut(p) && vxAwake(p) && p.v.f.includes(k);
const vrLive = () => vxList().filter(p => p.b).pop() || null, vrBoost = () => G && G.pr ? 1 + Math.min(.8, vxAll().filter(p => vxDo(p, 'cpu')).reduce((s, p) => s + p.v.pc, 0) / 300) : 1, vrHall = () => G.vhall = G.vhall || [];
// HouseGuard remembers how a thing was made. Use the same tricks again too soon and it recognizes them.
const vxStyle = f => Math.min(35, f.reduce((s, k) => s + ((G.vxk || {})[k] || 0), 0) * 8), vxLoud = p => { const V = p.v; return (.3 + V.f.reduce((s, k) => s + VXP[k].l, 0)) * (V.f.includes('name') ? .7 : 1) * (vxAwake(p) ? 1 : .15); };
const vxSay = (p, s) => { p.v.log.unshift([G.t, s]); p.v.log.length = Math.min(p.v.log.length, 14); };

// ---------- how far people trust you ----------
const burned = () => !!(G.burn && G.burn.till > G.t), ltTrust = () => burned() ? .12 : .35 + Math.min(1.65, G.cred / 20);
const trustSay = () => burned() ? 'Hardly anybody. They remember what you did.' : G.cred < 5 ? 'A few. Nobody knows who you are.' : G.cred < 15 ? 'Some. They\'ve seen your name before.' : G.cred < 28 ? 'A lot. You\'re somebody here.' : 'Nearly everybody. They don\'t even scan it first.';

// ---------- letting it out ----------
function vxSeed(p, k, why) {
  if (!p || !p.b) return; const V = p.v = p.v || { put: {} };
  if (V.st !== 'out') Object.assign(V, { st: 'out', t0: G.t, f: p.b.f.slice(), s: p.b.s, nm: p.b.nm, wk: G.t + (p.b.f.includes('wait') ? 3 * DAY : 0), pc: 0, tot: 0, dr: 0, peak: 0, seen: vxStyle(p.b.f), usd: 0, gold: 0, made: 0, mg: 0, log: [], h: [], ev: {}, my: 0, rat: null });
  const n = Math.max(0, k * VR_SKIN[V.s.skin][2] * Math.max(.1, 1 - vxPcs() / VXPOOL)); V.pc += n; V.tot += n; V.peak = Math.max(V.peak, V.pc); if (why) vxSay(p, why);
}
// Places apart from the forum, once in a while each: [what the button says, how it went, PCs, days between]
const VXPUT = {
  gull: ['Leave a copy on GullNet', 'Went up on GullNet, between two songs.', [9, 18], 1, () => ''], mail: ['Send it to Aunt Carol', 'Aunt Carol wrote "SO CUTE" on it and sent it to sixty people.', [18, 34], 6, () => ''],
  lan: ['Hand out the link in Everdusk', 'A few people in Lowmere took the link.', [5, 11], 1, () => G.accs.some(a => a.online) ? '' : 'Log in to Everdusk first.'],
};
const vxWait = (p, k) => Math.max(0, ((p.v && p.v.put[k]) ?? -9e9) + VXPUT[k][3] * DAY - G.t);
function vxPut(p, k) {
  const W = VXPUT[k]; if (!p || !p.b || !W || W[4]() || vxWait(p, k)) return false; vxSeed(p, ri(...W[2]) * (VR_SKIN[p.b.s.skin][3].includes(k) ? 1.35 : .7), W[1]); p.v.put[k] = G.t;
  if (k === 'lan') { const a = G.accs.find(a => a.online); if (a) a.heat = Math.min(100, a.heat + 8); } emit('vxput', { p, k }); return true;
}

// ---------- every hour ----------
const hrNow = () => Math.floor(hourOf());
function vxHours() { if (hrNow() === 6 && G.vxk) for (const k in G.vxk) if ((G.vxk[k] -= .06) <= 0) delete G.vxk[k]; for (const p of vxAll()) vxHour(p); }
function vxHour(p) {
  const V = p.v, f = V.f, has2 = k => f.includes(k), awake = vxAwake(p), caught = V.seen >= 100, nm = V.nm, once = (k, fn) => { if (!V.ev[k]) { V.ev[k] = G.t; fn(); } };
  const grow = V.pc * .022 * (has2('addr') ? 1.7 : 1) * (has2('share') ? 1.4 : 1) * VR_SKIN[V.s.skin][2] * (caught ? .3 : 1) * Math.max(0, 1 - vxPcs() / VXPOOL);
  V.tot += grow; V.pc = Math.max(0, V.pc + grow - V.pc * (caught ? has2('back') ? .025 : .075 : .004) - (caught ? .5 : 0)); V.peak = Math.max(V.peak, V.pc); if (!caught) V.seen = Math.min(100, V.seen + (V.pc * .0045 + .12) * vxLoud(p));
  if (awake) {
    once('wake', () => { if (has2('wait')) vxSay(p, 'It woke up, everywhere at once.'); }); if (has2('ads')) V.usd += V.pc * .028 / 24; if (has2('mine')) V.gold += V.pc * 2.2 / 24;
    if (has2('gold')) { V.gold += Math.max(0, V.tot - V.dr) * 22 + V.pc / 24; V.dr = V.tot; }
  }
  const now = Math.round(V.pc), robs = has2('gold') || has2('rat');
  if (now >= 40 && awake) once('talk', () => vxSay(p, 'People are asking about it on LowTide.')); if (now >= 90) once('mom', () => vxSay(p, 'It reached your mother.'));
  if (now >= 150) once('home', () => { vxSay(p, 'It came home. It\'s on this computer now.'); G.vhome = { nm, duck: has2('duck') }; G.bug.own = 1; emit('vxhome', { p }); });
  if (has2('gold') && awake && now >= 60) once('dee', () => { G.flags.vxdee = G.t; vxSay(p, 'It got into Dee\'s guild.'); }); if (has2('gold') && awake && now >= 60 && hrNow() === 12) G.accs.forEach(a => { if (!a.banned) a.heat = Math.min(100, a.heat + 4); });
  if (V.my && V.seen >= VXMARK) once('known', () => vxKnown(p)); if (V.ev.trap && G.t - V.ev.trap > DAY) once('known', () => vxKnown(p, 1));
  if (V.seen >= 100) once('caught', () => {
    G.vxk = G.vxk || {}; f.forEach(k => { G.vxk[k] = Math.min(1.5, (G.vxk[k] || 0) + .6); }); G.vcaught = { nm, skin: V.s.skin, f: f.slice() }; vrThr(); vxSay(p, 'HouseGuard found it. Every scan removes it now.');
    mail('HouseGuard', `Threat report: ${nm}`, `Hello,\n\nA new threat is going around. It calls itself ${nm} and pretends to be "${VR_SKIN[V.s.skin][0]}". ${Math.round(V.peak)} computers had it at last count.\n\nToday's update removes it. If somebody you know wrote it, please tell them we thought the name was quite good.`, ['Read about it', 'www.houseguard.org/v/own']); emit('vxcaught', { p });
  });
  if (V.seen >= 100 && f.some(k => ['ads', 'cpu', 'mine', 'rat', 'gold'].includes(k)) && V.peak > 120) once('isp', () => { const u = Math.min(robs ? 40 : 15, Math.max(0, Math.floor(G.usd - 20))); if (u > 0) money(-u, 'BurrowNet: abuse fee'); mail('BurrowNet', 'About your line', `A lot of strange traffic came from your address last week. We don't want to know.${u ? `\n\nWe have taken a fee of $${u} for the paperwork.` : ''}\n\nPlease don't make us read about you.`); });
  if (hrNow() % 6 === 0) { V.h.push(now); if (V.h.length > 60) V.h.shift(); } if (hrNow() === 9) vxCash(p); if (V.pc < 3 && G.t - V.t0 > 2.5 * DAY) vxStop(p, 'gone');
}
function vxCash(p) { const V = p.v; if (V.usd >= 1) { payIn(Math.round(V.usd * 100) / 100, `Advert money: ${V.nm}`); V.made += V.usd; V.usd = 0; } if (V.gold >= 1) { const g = Math.floor(V.gold); G.gold += g; V.mg += g; V.gold -= g; } }
function vxStop(p, how) { const V = p.v; if (!vxOut(p)) return; vxCash(p); vrHall().unshift({ n: V.nm, f: V.f, peak: Math.round(V.peak), d: Math.max(1, Math.round((G.t - V.t0) / DAY)), usd: Math.round(V.made + (V.cure || 0)), g: V.mg, how }); G.vhall = G.vhall.slice(0, 12); p.v = { put: V.put, last: how }; G.mine.forEach(t => { if (t.prg && t.prg.id === p.id) t.prg.left = 0; }); emit('vxend', { p, how, nm: V.nm, peak: V.peak }); }
// Somebody puts the two together: this file, and your name.
function vxKnown(p, trap) {
  const V = p.v, nasty = V.f.includes('gold') || V.f.includes('rat'), n = G.flags.vxn = (G.flags.vxn || 0) + 1, me = G.flags.ltReg || 'you', lose = Math.max(nasty ? 8 : 3, Math.round(G.cred * (nasty ? .5 : .25))); addCred(-lose, `People worked out that ${V.nm} was yours`);
  G.burn = { till: G.t + (nasty ? 14 : 6) * DAY, nm: V.nm }; if (nasty && n > 1) G.flags.ltBan = G.t + 2 * DAY; vxSay(p, trap ? 'wick_ told everybody whose it was.' : 'LowTide worked out whose it was.');
  G.posts.unshift({ t: G.t, by: 'wick_', st: 3, s: `don't run anything from ${me}`, b: `${V.nm} came out of ${me}'s topic. I compared the two files. Delete it, and scan.`, re: [['tinfoil', 'i SAID it was somebody on here'], [anyPeep(), V.f.includes('gold') ? 'so that\'s where my gold went' : V.f.includes('rat') ? 'my CD tray has been opening since Thursday' : V.f.includes('duck') ? 'ok but the ducks were good' : 'my computer has been so slow'], ['sysop_mal', nasty && n > 1 ? 'Two day ban.' : 'I\'m leaving the account. I\'m not leaving the file.']] });
  for (const t of G.mine) if (t.prg && t.prg.id === p.id && !t.alt) { t.prg.left = 0; t.due = [{ at: G.t + ri(20, 90), by: anyPeep(), txt: 'I trusted you' }, { at: G.t + ri(100, 160), by: 'sysop_mal', txt: 'File removed. Topic locked.' }]; t.lock = 1; }
  for (const q of onShelf()) { q.sh.rep = Math.max(.3, q.sh.rep - .2); } if (G.shelf && onShelf().length) { G.shelf.log.unshift([G.t, `People heard about ${V.nm}. Some of them don't want to buy from you.`]); G.shelf.log.length = Math.min(G.shelf.log.length, 30); }
  mail('LowTide', 'You are being talked about', `Hello ${me},\n\nA topic about you was started in General: "don't run anything from ${me}".\n\nYour standing went down by ${lose}.${nasty && n > 1 ? '\n\nYour account can\'t post for two days.' : ''}`, ['Read the topic', 'lowtide.ath.cx/board/general']); emit('vxknown', { p, lose });
}
// Publishing the cure ends it. People think better of you, once in a while.
function vxCure(p) {
  if (!vxOut(p)) return 0; const V = p.v, ok = G.t - (G.flags.cureT ?? -9e9) > 14 * DAY, u = ok ? Math.round(Math.min(35, 5 + V.peak * .06)) : 0; if (ok) { G.flags.cureT = G.t; addCred(V.ev.known ? 5 : 2, `Published the cure for ${V.nm}`); if (G.burn) G.burn.till = Math.min(G.burn.till, G.t + 2 * DAY); payIn(u, 'HouseGuard: thank you for the removal tool'); V.cure = u; }
  mail('HouseGuard', 'Thank you', `Hello,\n\nYour removal tool for ${V.nm} works better than ours. How you knew so exactly where to look is not a question we're going to ask.\n\n${u ? `We've sent you $${u}. ` : ''}Please go outside.`); vxStop(p, 'cured'); return u;
}
// A new build goes out to every PC that has the old one, and nobody recognizes it.
listeners.push((t, d) => {
  if (!G) return; if (t === 'built' && d.p.g === 'vx' && vxOut(d.p)) { const p = d.p, V = p.v, w = p.b.f.includes('wait') && !V.f.includes('wait'); V.f = p.b.f.slice(); V.s = p.b.s; V.nm = p.b.nm; if (w) V.wk = G.t + 3 * DAY; V.seen = Math.min(V.seen, 12 + vxStyle(p.b.f)); delete V.ev.caught; delete V.ev.isp; vxSay(p, `Version ${p.b.v} went out to all of them. Nobody recognizes it.`); }
  if (t === 'cred' && d.n > 0) for (const k in VXP) if (VXP[k].at && G.cred >= VXP[k].at && G.cred - d.n < VXP[k].at && vrOpen() && !ui.skip) toast('LowTide', `Somebody trusts you enough to explain something: "${VXP[k].n}". You can put it in a virus now.`, 'good');
  if (t === 'vxhome') { if (!ui.skip) { buildIcons(); toast(vHome().duck ? 'Quack' : 'Something is running on this PC', vHome().duck ? 'Everything on your desktop is a duck. You know exactly why.' : `It's ${d.p.v.nm}. It came home.`, 'bad', 'app|guard'); } jAdd(vHome().duck ? 'All my icons are ducks. I did this.' : `${d.p.v.nm} is on my own computer now. Marguerite said it would be.`); }
  if (t === 'vxcaught' && !ui.skip) toast('HouseGuard', `They found ${d.p.v.nm}.`, 'bad', 'go|www.houseguard.org/v/own'); if (t === 'vxknown') jAdd(`LowTide knows ${d.p.v.nm} was mine. I lost ${d.lose} standing.`);
  if (t === 'vxput') jAdd(`Let ${d.p.v.nm} go. ${{ gull: 'Put it on GullNet.', mail: 'Sent it to Aunt Carol.', lan: 'Handed it round in Lowmere.' }[d.k]}`); if (t === 'vxend') { jAdd(`${d.nm} is over. ${Math.round(d.peak)} computers at its most.`); if (d.how === 'gone' && !ui.skip) toast(d.nm, 'Nobody has it any more. It had a good life.', '', 'prgo|p' + d.p.id); if (G.bug.own && vHome().nm === d.nm) { delete G.bug.own; if (!ui.skip) buildIcons(); } }
});

// ---------- remote control: other people's desktops ----------
// [what the owner's desktop is like, color, files: name, what it says, and what there is to take: gold, know, leak or trap]
const VPC = [
  ['Eleven browser windows and a picture of a boat.', '#2a5a7a', [['boat fund.txt', 'boat: $14,000\nhave: $212\nstop buying mods'], ['everdusk login.txt', 'user: captain_dan\npin for the bank: same as the boat', 'gold', 70], ['engine.jpg', 'It\'s a picture of an engine. There are forty of them.']]],
  ['One icon. It says "work". It isn\'t work.', '#404048', [['work.txt', 'ok so if I mine until lunch and then mine after lunch', ''], ['spreadsheet_FINAL.xls', 'Iron, by hour, since March. This person knows what they\'re doing.', 'know'], ['excuses.txt', 'dentist (used)\ndentist (used)\nflood?']]],
  ['The wallpaper is a horse from Everdusk.', '#5a7a3a', [['horse names.txt', 'Biscuit\nBiscuit Two\nSir Biscuit'], ['savings.txt', 'FOR THE ARMORED ONE. do not touch\nbank pin 2233', 'gold', 140], ['poem.doc', 'It\'s about the horse.']]],
  ['Somebody has arranged all the icons in a circle.', '#6a3a6a', [['guild plans.txt', 'step 1: be nice to everybody\nstep 2: they give us their herbs'], ['mybot_src.zip', 'Half a bot. The half you don\'t have.', 'know'], ['circle.txt', 'if anybody moves the icons I will know']]],
  ['A very tidy desktop. It feels like somebody is watching.', '#1a2a3a', [['hello.txt', 'I can see you too.\n\nSwitch it off by this time tomorrow and I\'ll forget I saw it.\n\n- w', 'trap'], ['notes.txt', 'Empty. The cursor is blinking.']]],
  ['Nine toolbars. The desktop is mostly toolbars.', '#8a5a2a', [['how to remove toolbar.txt', '1. install the toolbar remover (it is a toolbar)'], ['gold.txt', 'where i keep my gold: the bank. my pin is my birthday. my birthday is on my website', 'gold', 90], ['HELP.txt', 'if you are reading this please remove a toolbar']]],
  ['A family PC. There are five names on the login screen.', '#3a6a5a', [['DAD ONLY.txt', 'Kids: I know you read this. Bed by nine.'], ['chores.xls', 'Everybody is behind on the dishes.'], ['minecharacter.txt', 'Dad has a level 24 Pikeward and nobody in the family knows.', 'gold', 110]]],
  ['The desktop says PROPERTY OF THE LIBRARY.', '#6a6a4a', [['late fees.txt', 'You are on this list. $1.20.'], ['volunteer mail.txt', 'From: Lanternworks volunteers. "Please don\'t share what\'s in the next patch."', 'leak'], ['quiet.wav', 'It\'s forty seconds of silence.']]],
  ['Three monitors\' worth of icons on one monitor.', '#2a2a5a', [['todo.txt', '- everything'], ['route.txt', 'Somebody has drawn the best way round the Gorge, by hand, with times.', 'know'], ['todo2.txt', '- the other things']]],
  ['The wallpaper is a photo of the same computer.', '#4a4a4a', [['photo of photo.jpg', 'It keeps going.'], ['purse.txt', 'I counted it four times. it is still not enough for a horse', 'gold', 45]]],
  ['It\'s somebody\'s office. There\'s a meeting in ten minutes.', '#345a8a', [['agenda.doc', '1. Why is everyone so tired\n2. Any other business'], ['beta notes.doc', 'Lanternworks sent this to testers. There\'s a stamp on it that says DO NOT.', 'leak'], ['snack rota.xls', 'It\'s your turn. It isn\'t, but it says so.']]],
  ['A cat has clearly been on the keyboard.', '#7a4a3a', [['ffffffffff.txt', 'ffffffffffffffffff;;;;;;;;'], ['auction plan.txt', 'buy low sell high. cat is in charge of buying. pin 0000', 'gold', 80], ['cat.jpg', 'He looks sorry. He isn\'t.']]],
];
function ratDay(p) { const V = p.v; if (V.rat && V.rat.d === dayNo()) return V.rat; const old = V.rat ? V.rat.L.map(q => q.i) : [], c = VPC.map((_, i) => i).filter(i => !old.includes(i) && !(i === 4 && V.ev.trap)).sort(() => Math.random() - .5).slice(0, 3); return V.rat = { d: dayNo(), at: 0, f: -1, L: c.map(i => ({ i, who: anyPeep(), took: 0, say: '' })) }; }
function ratTake(p) {
  const V = p.v, R = V.rat, q = R && R.L[R.at]; if (!q || q.took || !vxDo(p, 'rat')) return; const F = VPC[q.i][2][R.f]; if (!F || !F[2] || F[2] === 'trap') return; let k = F[2]; q.took = 1; V.seen = Math.min(99, V.seen + 5 * (V.f.includes('name') ? .7 : 1));
  const m = k === 'know' && Object.keys(MODULES).find(m => openMod(m) && !MODULES[m].dr && !MODULES[m].sf && !G.know[m] && !G.mods[m] && (MODULES[m].req || []).every(r => G.mods[r]));
  if (m) { G.know[m] = 1; q.say = `You copied it. There's a module in it: ${MODULES[m].n}. It's in your notes.`; } else if (k === 'leak') { const L = leak(); q.say = L.q ? 'The next maintenance is only a restart.' : `The next patch is ${L.v}.${L.s ? ` It looks harder at ${SIGNALS[L.s].toLowerCase()}.` : ''}${L.g ? ` ${ITEMS[L.g].n} goes up in price.` : ''}`; jAdd(`Found this on somebody's PC: ${q.say}`); }
  else { const g = Math.round((F[3] || 60) * rnd(.8, 1.3)); V.gold += g; q.say = `${cash(g)}. It'll be in your bank in the morning.`; } beep(880, .06, 'triangle', .07); beep(1180, .08, 'triangle', .06, .07);
}
function ratBox(p) {
  const V = p.v; if (!vxDo(p, 'rat')) return ''; if (V.pc < 5) return '<h3>Remote control</h3><p>Too few PCs have it. There\'s nobody at home.</p>'; const R = ratDay(p), q = R.L[R.at], D = VPC[q.i], F = D[2][R.f];
  return `<h3>Remote control</h3><p>Three PCs a day. You can take one thing from each, and every time you do, people get closer to noticing.</p><div class="ratt">${R.L.map((r, i) => btn(`${esc(r.who)}'s PC${r.took ? ' (done)' : ''}`, 'ratgo', `p${p.id}:${i}`, { cls: i === R.at ? 'on' : '' })).join('')}</div><div class="rat" style="background:${D[1]}"><p>${D[0]}</p><div class="rati">${D[2].map((f, i) => `<button data-a="ratfile" data-x="p${p.id}:${i}" class="${i === R.f ? 'on' : ''}">${icon('notes', 32)}<span>${esc(f[0])}</span></button>`).join('')}</div>${F ? `<div class="ratw"><b>${esc(F[0])}</b><p>${esc(F[1]).replace(/\n/g, '<br>')}</p>${q.took ? `<p class="good">${esc(q.say)}</p>` : F[2] && F[2] !== 'trap' ? btn(F[2] === 'gold' ? 'Empty their bank' : F[2] === 'leak' ? 'Read the rest' : 'Copy it', 'rattake', 'p' + p.id, { cls: 'pri' }) : ''}</div>` : ''}<div class="ratb">Start<span>${hhmm(G.t)}</span></div></div>`;
}

// ---------- the pages in Tinkerbox ----------
const vrGraph = V => { const H = [...V.h, Math.round(V.pc)], m = Math.max(10, ...H), w = 300, n = Math.max(1, H.length - 1); return `<svg class="vrg" viewBox="0 0 ${w} 60" preserveAspectRatio="none" role="img" aria-label="PCs over time"><polyline fill="none" stroke="#3ac46a" stroke-width="2" points="${H.map((v, i) => `${(i / n * w).toFixed(1)},${(57 - v / m * 52).toFixed(1)}`).join(' ')}"/></svg>`; };
const vrPast = () => vrHall().length ? `<h3>Things you let loose</h3>${table(['', 'Name', '>Most PCs', '>Days', '>Made', 'How it ended'], vrHall().map(v => `<tr><td>${pestPic(v.n, 2)}</td><td><b>${esc(v.n)}</b></td><td class="r">${v.peak}</td><td class="r">${v.d}</td><td class="r">${[v.usd ? '$' + v.usd : '', v.g ? cash(v.g) : ''].filter(Boolean).join(', ') || '-'}</td><td>${{ gone: 'Everybody scanned.', cured: 'You wrote the cure.', off: 'You switched it off.' }[v.how]}</td></tr>`))}` : '';
function vxFeat(p, k) {
  const s = prSkin(p).skin; return `<h3>What it pretends to be</h3><div class="vrp">${Object.entries(VR_SKIN).map(([id, q]) => `<button class="vrc${s === id ? ' on' : ''}" data-a="vxskin" data-x="${k}:${id}"><b>${q[0]}</b><span>${q[1]}</span><i>Goes down well on ${q[3].map(w => VXWHERE[w]).join(' and ').replace('on e-mail', 'in e-mail')}</i></button>`).join('')}</div>${VXG.map(([g, n]) => `<h3>${n}</h3><div class="prm">${Object.keys(VXP).filter(q => VXP[q].g === g).map(q => { const X = VXP[q], ok = vxCan(q); return `<label class="${p.f.includes(q) ? 'on' : ''}${ok ? '' : ' no'}"><input type="checkbox" data-c="prf" data-x="${k}:${q}" ${p.f.includes(q) ? 'checked' : ''} ${ok ? '' : 'disabled'}><span><b>${X.n}</b><span class="sm">${X.d}${ok ? ` ${X.h} h.` : ''}</span>${ok ? '' : `<span class="sm warn">Nobody has told me how. LowTide standing ${X.at}, I have ${G.cred}.</span>`}</span></label>`; }).join('')}</div>`).join('')}<p class="sm">Everything you add makes it easier to notice. ${vxStyle(p.f) > 4 ? '<b class="warn">HouseGuard has seen some of these tricks lately. It will find them sooner.</b>' : ''}</p>`;
}
function vxLoose(p, k) {
  const V = p.v, out = vxOut(p); if (!p.b) return '<p>Build it first. Then it can go somewhere.</p>'; const f = out ? V.f : p.b.f;
  const got = !out ? [] : [f.includes('ads') && [`$${(V.made + V.usd).toFixed(2)}`, 'from adverts'], (V.mg || V.gold >= 1) && [cash(V.mg + Math.floor(V.gold)), 'taken so far'], f.includes('cpu') && vxAwake(p) && [`${Math.round((vrBoost() - 1) * 100)}%`, 'faster building']].filter(Boolean);
  const top = !out ? `<p><b>Nobody has it yet.</b> ${V && V.last === 'gone' ? 'Everybody got rid of the last one. ' : ''}It's only on this PC, as ${prFileOf(p)}.</p>` : `<div class="vrs"><div><b>${fmt(Math.round(V.pc))}</b><span>PCs have it</span></div><div><b>${fmt(Math.round(V.peak))}</b><span>at its most</span></div>${got.map(q => `<div><b>${q[0]}</b><span>${q[1]}</span></div>`).join('')}</div>${vrGraph(V)}${vxAwake(p) ? '' : `<p class="warn">Asleep. It starts in ${hrs((V.wk - G.t) / 60)}.</p>`}
    <h3>How close people are to noticing</h3><div class="vxm">${meter(V.seen / 100, V.seen > 66 ? 'bad' : V.seen > 33 ? 'warn' : 'good')}<i style="left:${VXMARK}%"></i></div><p class="sm">${V.seen >= 100 ? 'HouseGuard knows it. Every scan removes it. A new version gets it going again.' : V.my && !V.ev.known ? `You posted it under your own name. <b>At the mark, LowTide works out it was you.</b> A new version, or switching it off, stops that. When it fills up, HouseGuard learns to remove it.` : V.ev.known ? 'LowTide knows it\'s yours. When this fills up, HouseGuard learns to remove it.' : 'Nobody knows whose it is. When this fills up, HouseGuard learns to remove it.'}</p>`;
  const put = Object.keys(VXPUT).map(q => { const W = VXPUT[q], no = W[4](), w = vxWait(p, q); return `<div class="mod"><b>${W[0]}</b><span class="sm">${VR_SKIN[p.b.s.skin][3].includes(q) ? 'It suits them.' : 'Not quite their sort of thing.'}${q === 'lan' ? ' Somebody will report you.' : ''}</span><span class="sp"></span>${btn(w ? `Again in ${hrs(w / 60)}` : 'Do it', 'vxput', `${k}:${q}`, { dis: !!no || !!w })}${no ? `<span class="sm">${no}</span>` : ''}</div>`; }).join('');
  return `${top}${ratBox(p)}<h3>Where it can go</h3><p><b>LowTide.</b> Start a new topic there and attach ${prFileOf(p)}. How many people run it depends on your standing. Right now: ${trustSay().toLowerCase()}</p><div class="grid">${put}</div>${out ? `<h3>Stop it</h3><div class="row">${btn('Switch it off', 'vxoff', k)}${btn('Publish the cure', 'vxcure', k)}</div><p class="sm">The cure ends it for good, and LowTide thinks better of you.</p>${V.log.length ? `<h3>What happened</h3><div class="log">${V.log.map(([t, s]) => `<div>${clock(t)}  ${esc(s)}</div>`).join('')}</div>` : ''}` : ''}`;
}
function vxMain(k) {
  const p = prOf(k), t = ['loose', 'hist'].includes(ui.tab.prt) ? ui.tab.prt : ui.tab.prt === 'feat' || !vxOut(p) ? 'feat' : 'loose', T = [['feat', 'What\'s in it'], ['loose', vxOut(p) ? 'Out there' : 'Let it out'], ['hist', 'Versions']];
  return `${progHead(k)}<div class="tabs">${T.map(([q, n]) => btn(n, 'tab', 'prt:' + q, { cls: t === q ? 'on' : '' })).join('')}</div>${t === 'feat' ? vxFeat(p, k) : t === 'loose' ? vxLoose(p, k) : `${p.old.length ? p.old.map(([v, at, n]) => `<div class="card"><b>${v}</b> <span class="sm">${clock(at)}</span><br>${esc(n)}.</div>`).join('') : '<p>Nothing has been built yet.</p>'}${vrPast()}`}`;
}
Object.assign(A, {
  vxskin: x => { const [k, s] = x.split(':'), p = prOf(k); if (p && VR_SKIN[s]) p.s = { ...p.s, skin: s }; }, vxput: x => { const [k, q] = x.split(':'); if (vxPut(prOf(k), q)) { beep(300, .08, 'square', .05); beep(420, .1, 'square', .05, .09); } },
  vxoff: k => { const p = prOf(k); if (!p || !vxOut(p)) return; vxStop(p, 'off'); toast(p.nm, 'You sent the word, and it stopped everywhere at once. It was very quiet.'); }, vxcure: k => { const p = prOf(k), n = p && p.nm; if (!p || !vxOut(p)) return; const u = vxCure(p); toast('Cure published', u ? `HouseGuard sent $${u} for the ${n} removal tool.` : 'HouseGuard says thank you.', 'good'); },
  ratgo: x => { const [k, i] = x.split(':'), p = prOf(k); if (p && p.v.rat) { p.v.rat.at = +i; p.v.rat.f = -1; } }, ratfile: x => { const [k, i] = x.split(':'), p = prOf(k), R = p && p.v.rat; if (!R) return; R.f = +i; const F = VPC[R.L[R.at].i][2][+i]; if (F && F[2] === 'trap' && !p.v.ev.trap) { p.v.ev.trap = G.t; vxSay(p, 'Somebody was waiting on one of the PCs.'); } }, rattake: k => ratTake(prOf(k)),
});

// ---------- what other people make of it ----------
const vrThr = () => { const V = G && G.vcaught, i = THR.findIndex(t => t[0] === 'own'); if (i >= 0) THR.splice(i, 1); if (V) THR.push(['own', V.nm, `Pretends to be "${VR_SKIN[V.skin][0]}". ${V.f.filter(k => VXP[k].g === 'does').map(k => ({ duck: 'Turns every icon into a duck. Our testers asked to keep it.', ads: 'Shows adverts, and lots of them.', cpu: 'Uses a little of your processor for somebody else\'s work.', mine: 'Plays Everdusk behind your back.', rat: 'Lets a stranger look through your files.', gold: 'Empties the purse of every character you own.' })[k]).join(' ')} Nobody knows who wrote it. The name suggests somebody who should get out more.`, 'Any scan with today\'s update will remove it.']); };
{ const s0 = sceneInit; sceneInit = () => { s0(); vrThr(); }; }
const vxTalk = () => G && G.pr ? vxAll().find(p => p.v.ev.talk) : null, vxTell = () => { const p = vxTalk(); return p ? { n: esc(p.v.nm), f: p.v.f, s: VR_SKIN[p.v.s.skin][0].toLowerCase(), c: p.v.ev.caught } : { n: 'it', f: [], s: '', c: 0 }; };
TH.push({ id: 'vwhat', b: 'General', get t() { return `what is ${vxTell().n}`; }, by: 'eelmother', when: () => !!vxTalk(), p: [['eelmother', () => { const v = vxTell(); return v.f.includes('duck') ? 'all my icons are ducks. ALL of them. the recycle bin is a duck' : v.f.includes('gold') ? `i ran something called "${v.s}" and now my character has nothing. not one copper. it left me the hat` : v.f.includes('rat') ? 'my mouse moved. i was in the KITCHEN' : `it said "${v.s}" and now there is a ${v.n} in my list of programs`; }], ['Hollis', () => vxTell().f.includes('gold') ? 'Me too. Change your password, and put your gold in the bank.' : vxTell().f.includes('duck') ? 'I have it too. I haven\'t removed it.' : 'Same. My sister has it. My sister doesn\'t have a computer.'], ['tinfoil', 'its lanternworks'], ['Nyx', () => `who names something ${vxTell().n}. respect`]], x: () => vxTell().c ? [['wick_', 'HouseGuard has it now. Update and scan.'], ['eelmother', () => vxTell().f.includes('duck') ? 'goodbye ducks' : 'gone. thank god']] : [] });
const vxMom = () => G && G.pr ? vxAll().find(p => p.v.ev.mom) : null;
BEATS.push({ id: 'vmom', from: 'mom', soon: 1, when: () => !!vxMom(), get lines() { const p = vxMom(), d = p && p.v.f.includes('duck'); return d ? ['Everything on my computer is a duck', 'I am not upset. Which duck is the mail'] : [`Carol sent me something and now my computer has a ${p ? p.v.nm : 'thing'}`, 'Kevin says somebody MAKES these. What kind of person']; }, opts: [{ t: 'Press the shield, then Scan. I\'m sorry, Mom.', do: () => { const p = vxMom(); if (p) p.v.seen = Math.min(99, p.v.seen + 5); }, re: ['Why are YOU sorry', 'It is gone. You are so good with computers'] }, { t: 'A lonely one, probably.', re: ['That is sad. Somebody should invite them to dinner'] }] });
BEATS.push({ id: 'vdee', from: 'dee', soon: 1, when: () => !!G.flags.vxdee, lines: ['Pip logged in last night and there was nothing in the purse. eleven of my guild now', 'please tell me it isn\'t yours'], opts: [
  { t: 'It was mine. I\'ll send it back.', do: () => { const g = Math.min(Math.floor(G.gold), 300); G.gold -= g; bump('dee', 1); jAdd(`Dee's guild got robbed by my program. I gave back ${cash(g)}.`); }, re: ['...ok', 'thank you for saying it. Pip gets it tonight and I never tell him where it came from'] },
  { t: 'It wasn\'t me.', do: () => { bump('dee', -2); }, re: ['ok', 'ok. I believe you'] }, { t: 'It takes from everybody. I can\'t pick.', do: () => { bump('dee', -3); }, re: ['you could have picked not to', 'I\'m going to go help Pip'] }] });
{ const j0 = jAlso; jAlso = () => { const L = j0(), p = vxAll().find(p => p.v.my && !p.v.ev.known && p.v.seen > VXMARK * .6); if (p) L.unshift(`People are getting close to ${p.v.nm}, and my name is on that topic. New version, or switch it off.`); else { const t = vxAll().find(p => p.v.ev.trap && !p.v.ev.known); if (t) L.unshift(`Somebody saw me on their PC. I should switch ${t.v.nm} off today.`); } return L.slice(0, 5); }; }

// ---------- older saves: the side project becomes a program ----------
{ const l0 = loadGame; loadGame = o => { l0(o); if (!G) return; const O = G.vir; if (O && O.st && O.st !== 'dead' && vxList().length === 0) { const p = prNew(prName(O.n) || 'Virus 1', 'vx', [], { skin: VR_SKIN[O.skin] ? O.skin : 'smile' }); p.f = [{ prank: 'duck', ads: 'ads', lend: 'cpu', keys: 'gold' }[O.does] || 'duck', ...(O.way === 'loud' ? ['addr'] : O.way === 'shy' ? ['name'] : [])]; if (O.st !== 'build') { p.b = { v: '1.0', at: G.t, f: p.f.slice(), s: prSkin(p), nm: p.nm, sig: prSig(p), st: [] }; p.old = [['1.0', G.t, 'First version']]; } if (O.st === 'out') { vxSeed(p, 1, ''); Object.assign(p.v, { pc: O.pc, tot: O.pc, dr: O.pc, peak: O.peak, seen: O.seen, made: O.made || 0, mg: O.mg || 0, t0: O.t0, wk: 0 }); } } delete G.vir; if (G.vhall) G.vhall.forEach(v => { v.f = v.f || []; }); prIcons(); vrThr(); }; }
ICONS.bug_vx = p => pestIcon(p, 'Virus 1');
{ const c = document.createElement('style'); c.textContent = '.prm label.no{opacity:.75;background:#dcd8d0}.prm .warn{display:block}.vxm{position:relative}.vxm i{position:absolute;top:-3px;bottom:-3px;width:3px;margin-left:-1px;background:#000;box-shadow:0 0 0 1px #fff}.ratt{display:flex;gap:4px;margin-bottom:4px}.ratt .on{font-weight:700}.rat{position:relative;border:2px inset #ccc;padding:10px 12px 34px;color:#fff;min-height:190px}.rat>p{margin:0 0 8px}.rati{display:flex;gap:10px}.rati button{background:none;border:0;box-shadow:none;color:#fff;width:92px;display:flex;flex-direction:column;align-items:center;gap:3px;overflow-wrap:anywhere;font-size:11px}.rati button.on span{background:#0a246a}.ratw{background:#fff;color:#000;border:2px outset #ddd;padding:7px 10px;margin-top:8px;max-width:420px}.ratw p{margin:5px 0}.ratb{position:absolute;left:0;right:0;bottom:0;height:24px;background:#c8c4bc;color:#000;display:flex;justify-content:space-between;align-items:center;padding:0 8px;font-weight:700;font-size:11px}'; document.head.appendChild(c); }
