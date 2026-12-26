// Idle Hands - keeping the bots running: hotfixes you apply yourself, cooling accounts down, crew modules, viruses and shared files. No DOM.

Object.assign(MODULES, {
  cooloff:  { n: 'Cool-off', g: 'Crew', hrs: 6, st: 4, req: ['heatmon'], d: 'Stops working at a heat you choose, potters about like a person, and starts again when the account is cool.' },
  rounds:   { n: 'Rounds', g: 'Crew', hrs: 8, st: 4, req: ['chain2', 'path1'], d: 'Moves to another zone with the same thing in it before the Game Masters notice.' },
  lite:     { n: 'Light clients', g: 'Crew', hrs: 12, usd: 30, st: 5, req: ['gather'], d: 'Turns off scenery and music in every game window, so each one needs less PC.' },
  rota:     { n: 'Rota', g: 'Crew', hrs: 10, usd: 25, st: 5, req: ['cooloff'], d: 'When one account needs to cool off, it logs out and a rested one takes its place.' },
  lookout:  { n: 'Lookout', g: 'Crew', hrs: 14, usd: 45, st: 5, req: ['chat1', 'heatmon'], d: 'Spots a Game Master nearby and logs off in time, most of the time.' },
  autofix:  { n: 'Address finder', g: 'Crew', hrs: 16, usd: 60, st: 6, req: ['chain4'], d: 'Works out the new addresses after a patch by itself. You still apply the hotfix.' },
});
Object.assign(TH_ST, { cooloff: 4, rounds: 4, lite: 5, rota: 5, lookout: 5, autofix: 6 });
TH.push(
  { id: 'cooloff', st: 4, b: 'Scripting', t: 'what do you do while your account cools down', by: 'Nyx', p: [['Nyx', 'i just stare at it. is that what everyone does'], ['wick_', () => `Play it. Heat is them asking whether you're a person, so be one for an hour. Pick some flowers. Answer somebody. It comes down far faster than sitting there.<br><br>Or have the bot stop itself before it gets hot, and loiter.${snip('cooloff')}`], ['tinfoil', 'my bot loiters better than i do']] },
  { id: 'rounds', st: 4, b: 'Scripting', t: 'game masters all over the gorge', by: 'eelmother', p: [['eelmother', () => `they go where the bots are. farm one place all week and they set up chairs. most things grow in two zones, so go to the other one, then come back${snip('rounds')}`], ['Silt', 'We rotate every shift. It is in the handbook.'], ['eelmother', 'you have a HANDBOOK']] },
  { id: 'lite', st: 5, b: 'Scripting', t: 'more windows on the same PC', by: 'Hollis', p: [['Hollis', () => `The game draws every leaf even when nobody is looking. Tell it not to. No scenery, no music, smallest window. I run four where I used to run two.${snip('lite')}`], ['tinfoil', 'but the leaves']] },
  { id: 'rota', st: 5, b: 'Scripting', t: 'Resting accounts in turns', by: 'Marguerite', when: () => has('cooloff'), p: [['Marguerite', () => `You own more accounts than your computer can run. Good. Rest the tired one, wake the fresh one. A stable of horses is not run all at once.${snip('rota')}`]] },
  { id: 'lookout', st: 5, b: 'Scripting', t: 'they have a different walk', by: 'wick_', p: [['wick_', () => `Game Masters load in without a level. For about a second, the client doesn't know what to draw. Watch for that second and be somewhere else.${snip('lookout')}`], ['Nyx', 'WAIT is that why they flicker']] },
  { id: 'autofix', st: 6, b: 'Scripting', t: 'finding addresses without looking', by: 'Hollis', p: [['Hollis', () => `You know what the numbers should be. So does your program. Let it check all three and keep the one that's right.${snip('autofix')}`]] },
  { id: 'hotfix', st: 2, b: 'Scripting', t: 'HOW TO HOTFIX. stop asking', by: 'wick_', when: () => G.patch >= 1, p: [['wick_', () => 'Every patch moves things in memory. Your bot still looks in the old places, so it stops.<br><br>1. Update the game.<br>2. In Tinkerbox, open <b>Hotfix</b> and scan the new version.<br>3. For each thing it reads, you get a few addresses. Only one holds the right number. You know what your own health is. Pick that one.<br>4. Apply it.'], ['zugzug', 'i picked my gold for my health and my bot thinks it is immortal'], ['wick_', 'And now you know why there is a step 3.']] },
  { id: 'gull', b: 'General', t: 'is gullnet safe', by: 'zugzug', when: () => (G.stage || 0) >= 2, p: [['zugzug', 'theres SO much on there'], ['sysop_mal', () => `${lnk('GullNet', 'www.gullnet.com')} is other people's computers. Some of it is real. Read the comments, look at the size, and if a song ends in .exe it is not a song.`], ['Nyx', 'the download accelerator is real tho'], ['tinfoil', 'nothing is real']] },
);

// ---------- hotfixes ----------
// A patch breaks the bot. Scan the new version, pick the address that holds the right number for each thing, apply it.
const HFK = [
  ['Health', a => maxHp(a), v => [v * 37 + 11, 0]], ['Level', a => a.lvl, v => [v + 4096, 255]], ['Gold in the bag', a => Math.floor(a.gold), v => [v + 70000, 4294967295]],
  ['Bag space', a => bagCap(a), v => [v * 1000, 3]], ['Zone name', a => ZONES[a.zone].n, () => ['ZONES.DAT', '?????']], ['Character name', a => a.name, () => ['DefaultPlayer', '\\0\\0\\0\\0']],
];
const hexAt = n => '0x00' + (4194304 + Math.floor(n * 9e6)).toString(16).toUpperCase();
function hfOf() { if (!(G.hotfix > 0)) return null; if (!G.hf) G.hf = { st: 0, left: 0, tot: 1, rows: [], tries: 0 }; return G.hf; }
const hfWhy = () => G.down ? 'The servers are down. There is nothing to scan yet.' : needPatch() ? 'Update Everdusk first. You can only scan the new version.' : '';
function hfScan() { const h = hfOf(), e = hfWhy(); if (!h || h.st) return e; if (e) return e; h.tot = h.left = has('autofix') ? .4 : 1; h.st = 1; return ''; }
function hfFound() {
  const h = G.hf, a = first() || G.accs[0], R = Math.random; h.st = 2; if (!a) { h.rows = []; return; } const L = HFK.slice().sort(() => R() - .5).slice(0, G.patch < 2 ? 2 : 3);
  h.rows = L.map(([n, get, bad]) => { const v = get(a), c = [v, ...bad(v)].map(x => ({ at: hexAt(R()), v: String(x), ok: x === v ? 1 : 0 })).sort(() => R() - .5); return { n, want: String(v), c, sel: has('autofix') ? c.findIndex(q => q.ok) : -1, bad: 0 }; }); emit('hffound', {});
}
function hfPick(i, j) { const h = G.hf; if (h && h.st === 2 && h.rows[i]) { h.rows[i].sel = j; h.rows[i].bad = 0; } }
// Returns '' when the bot runs again, or what went wrong.
function hfApply() {
  const h = G.hf; if (!h || h.st !== 2) return 'Scan first.'; if (h.rows.some(r => r.sel < 0)) return 'Pick an address for each one first.'; const wrong = h.rows.filter(r => !r.c[r.sel].ok); wrong.forEach(r => { r.bad = 1; }); h.tries++;
  if (wrong.length) return `Test run failed. ${wrong[0].n} reads ${wrong[0].c[wrong[0].sel].v}.`; G.hotfix = 0; G.hf = null; G.flags.hfs = (G.flags.hfs || 0) + 1; emit('hotfixed'); resumeBots(); return '';
}
function hfTick(dh) { const h = G.hotfix > 0 && G.hf; if (h && h.st === 1 && (h.left -= dh) <= 0) hfFound(); }

// ---------- being a person ----------
// Playing an account by hand brings its heat down now, up to a limit a day.
const COVER = { gathered: ['Gather by hand', .9, 18], kill: ['Fight by hand', 1.1, 13], questdone: ['Finish quests', 5, 15], crafted: ['Make things', .9, 8], reply: ['Answer people', 3, 9] };
const covOf = a => a.cov && a.cov.d === dayNo() ? a.cov : (a.cov = { d: dayNo(), n: {} });
function coverUp(a, k, any) { const C = COVER[k]; if (!a || !C || !a.online || (a.bot.on && !any)) return 0; const c = covOf(a), n = Math.min(C[1], C[2] - (c.n[k] || 0), a.heat); if (n <= 0) return 0; c.n[k] = (c.n[k] || 0) + n; a.heat -= n; return n; }
listeners.push((t, d) => { if (COVER[t] && d && d.a) { coverUp(d.a, t); if (G.rec && G.rec.on && !d.a.bot.on) recStep(t); } });

// ---------- recording yourself ----------
// Real clicks make the humanizers better for a few days, then they go stale.
const REC_NEED = 30, recFresh = () => !!G.rec && G.rec.till > G.t;
function recStep(k) { const r = G.rec; r.n++; r.k[k] = 1; if (r.n >= REC_NEED) { r.on = 0; r.till = G.t + 4 * DAY; emit('recorded', {}); } }
const recStart = () => { G.rec = { ...(G.rec || { till: 0 }), on: 1, n: 0, k: {} }; };
{ const s0 = signals; signals = a => { const s = s0(a); if (recFresh() && a.bot.on) { s.timing *= .8; s.path *= .8; } return s; }; }

// ---------- crew modules ----------
const coolAt = a => has('cooloff') ? a.bot.cool ?? 60 : 0;
{ const s0 = sleeping; sleeping = a => { if (a.bot.on && has('cooloff')) { const c = coolAt(a); if (!a.cooling && c && a.heat >= c) { a.cooling = 1; alog(a, `Heat reached ${Math.round(a.heat)}. Cooling off.`); } else if (a.cooling && (a.heat < 25 || !c)) { a.cooling = 0; alog(a, 'Cool again. Back to work.'); } } else a.cooling = 0; return a.cooling ? true : s0(a); }; }
{ const l0 = logout; logout = a => { l0(a); a.cooling = 0; }; }
function crewHour() {
  G.accs.forEach(a => { if (a.cooling) a.heat = Math.max(0, a.heat - 2.4); if (!a.online && !a.banned) a.heat = Math.max(0, a.heat - 1); }); if (!has('rota') || !G.rota || G.hotfix > 0 || G.down || G.strike) return;
  const rested = () => G.accs.filter(b => usable(b) && !b.online && b.bot.steps.length && b.heat < 30).sort((p, q) => p.heat - q.heat)[0];
  for (const a of G.accs.filter(a => a.cooling)) { const b = rested(); if (!b) break; logout(a); const e = startBot(b); if (e) { login(a); break; } alog(a, `Resting. ${b.name} took over.`); alog(b, `Took over from ${a.name}.`); emit('swapin', { a: b, was: a }); }
  if (G.accs.some(a => a.bot.on)) while (onlineCount() < rigStats().clients) { const b = rested(); if (!b || startBot(b)) break; }
}
{ const w0 = watchHour; watchHour = () => { w0(); crewHour(); }; }
// A good lookout gets out two times in three.
{ const p0 = penalize; penalize = (a, wave) => { if (!wave && has('lookout') && a.bot.on && Math.random() < .66) { a.heat *= .8; alog(a, 'A Game Master came by. Logged off in time.'); logout(a); a.bot.resume = false; emit('ducked', { a }); return; } return p0(a, wave); }; }

// ---------- viruses ----------
const BUGS = {
  key: { n: 'KeyLog.Tallow', f: 'WINDOZE\\system32\\msvbrt60.dll', d: 'Records your passwords', w: 'a keylogger. It would record your passwords' }, ad: { n: 'PartnerOffers Helper', f: 'Program Files\\PartnerOffers\\helper.exe', d: 'Shows adverts and slows the PC', w: 'adware. It would slow this PC down and show you adverts' },
  dial: { n: 'MidnightDialer', f: 'WINDOZE\\system32\\rasdial9.exe', d: 'Rings an expensive number at night', w: 'a dialer. It would ring a very expensive phone number every night' }, home: { n: 'FindItFast Toolbar', f: 'Program Files\\FindItFast\\bar.dll', d: 'Takes over your home page', w: 'a browser hijacker. It would take over your home page' },
  gold: { n: 'VaultMoth.B', f: 'WINDOZE\\system32\\msmoth.exe', d: 'Nibbles gold from your Bank while you\'re logged in', w: 'a trojan. It would steal gold from your Bank, a little every night' }, zomb: { n: 'Mailbag.Worm', f: 'WINDOZE\\Temp\\mailbag.scr', d: 'Uses your PC to send junk mail', w: 'a worm. It would use this PC to send junk mail to everyone you know' },
};
Object.assign(FILES, {
  tidy: { f: 'memtidy_140.exe', n: 'MemTidy', mb: .8, sec: 4, ic: 'setup', ok: 'WINDOZE uses half as much memory now. It was mostly the fish screensaver.', lic: 'MemTidy closes things you were not using. If you were using them, sorry.' },
  dlpal: { f: 'downloadpal3.exe', n: 'DownloadPal', mb: 2.1, sec: 7, ic: 'setup', ok: 'Downloads take half as long now. It has already asked you to register, and it will ask again.', lic: 'DownloadPal is shareware. Please register. Please.' },
  deskcat: { f: 'deskcat.exe', n: 'DeskCat', mb: .3, sec: 3, ic: 'setup', ok: 'There\'s a cat on your taskbar. It does nothing. It is a cat.', lic: 'The cat is not responsible for anything.' },
  codec: { f: 'moviecodec_FULL.exe', n: 'MovieCodec', mb: .1, sec: 3, ic: 'setup', bug: 'dial', lic: 'You agree to connect by our premium partner. Charges may be apply.' },
  toolbar: { f: 'finditfast_bar.exe', n: 'FindItFast Toolbar', mb: 1.2, sec: 4, ic: 'setup', bug: 'home', lic: 'The Toolbar makes finding fast. You did not ask for it and now you have it.' },
  nocd: { f: 'everdusk_nocd_crack.exe', n: 'Everdusk No-CD Crack', mb: .2, sec: 3, ic: 'zip', bug: 'gold', lic: 'greetz to everybody. play it without the disc' },
  ramx: { f: 'DoubleYourRAM.exe', n: 'Double Your RAM', mb: .1, sec: 3, ic: 'setup', bug: 'zomb', lic: 'Double your RAM with software. This is possible. Do not ask how.' },
  santa: { f: 'dancing_santa.exe', n: 'Dancing Santa', mb: .6, sec: 3, ic: 'smiley', bug: 'zomb', lic: 'Ho ho ho! Forward this to ten friends.' },
  lute: { f: 'lowmere_theme.mp3.exe', n: 'Lowmere Theme', mb: .1, sec: 3, ic: 'music', bug: 'key', lic: 'its a song' },
  mulepro: { f: 'MuleBot_PRO_cracked.exe', n: 'MuleBot PRO', mb: .3, sec: 3, ic: 'zip', bug: 'key', lic: 'cracked by xXdarkpikeXx. your welcome' },
  dupe2: { f: 'dupe_working_oct.exe', n: 'Item Duplicator', mb: .1, sec: 3, ic: 'zip', bug: 'gold', lic: 'put your best item in the bank then run this' },
});
// [file, name in the list, size, people sharing, what people say about it]
const GULL = [
  ['tidy', 'MemTidy 1.40', '812 KB', 214, ['does what it says. no nonsense', 'my little brother wrote this :)']], ['mulepro', 'MuleBot PRO *CRACKED* all features', '290 KB', 9, ['the real one is 14 MB..... just saying', 'WORKS GREAT download now', 'WORKS GREAT download now']],
  ['lute', 'lowmere_theme.mp3', '96 KB', 31, ['this isnt a song', 'why does my song want to be installed']], ['dlpal', 'DownloadPal 3 (shareware)', '2.1 MB', 388, ['twice as fast, nags a lot', 'registered it out of guilt']], ['nocd', 'Everdusk NO CD crack', '180 KB', 17, ['everdusk doesnt HAVE a cd', 'my bank is lighter lol']],
  ['deskcat', 'DeskCat', '310 KB', 96, ['its a cat', '10/10 cat']], ['codec', 'MovieCodec FULL (needed for all movies)', '88 KB', 44, ['mom got the phone bill. do not', 'needed for what movies']], ['ramx', 'Double Your RAM', '64 KB', 23, ['thats not how ram works', 'my pc emailed my boss']], ['dupe2', 'item dupe WORKING october', '71 KB', 12, ['i put my best item in and now i dont have it', 'thats what it does i guess']],
];
site('www.gullnet.com', 'gull', 'GullNet: everybody\'s files', 'Share files with strangers. Somewhere in here is the thing you want.', 'gullnet file sharing download music programs free warez crack shareware p2p accelerator memory cat', () => {
  const q = String(ui.draft.gull || '').toLowerCase(), L = GULL.filter(g => !q || (g[1] + FILES[g[0]].f).toLowerCase().includes(q)); return `<p>Nobody checks these files. Read the size and what people say before you take one.</p><div class="row">${field('gull', { size: 24, label: 'Search the files', id: 'gull' })}${btn('Search', 'gullgo')}</div>${table(['Name', '>Size', '>Sharing', 'What people say', ''], L.map(g => `<tr><td><b>${g[1]}</b><br><span class="sm">${FILES[g[0]].f}</span></td><td class="r">${g[2]}</td><td class="r">${g[3]}</td><td class="wr">${g[4].map(c => `"${c}"`).join('<br>')}</td><td>${getFile(g[0], 'Get it')}</td></tr>`))}${L.length ? '' : '<p>No gull has that.</p>'}`;
});
site('www.finditfast.biz', 'king', 'FindItFast: your new home page', 'Your new home page. You\'re welcome.', '', () => `<center><h1>FindItFast!</h1><p>This is your home page now.</p><p>${lnk('Cheap gold', 'www.goldrushking.com')} | ${lnk('Free smileys', 'www.smileypals.com')} | ${lnk('You won', 'www.luckyvisitor.biz')}</p><p class="sm">Looking for ${lnk('Porchlight', 'www.porchlight.net/home')}? Nobody uses that any more.</p><p class="sm">A scan would get rid of us. Please don't.</p></center>`);
site('www.dancing-santa.biz', 'king', 'DANCING SANTA', 'He dances!', 'dancing santa funny forward friends', () => `<center><h1 class="blink">HE DANCES</h1><p>Santa has come early this year.</p><p>${getFile('santa', 'MAKE HIM DANCE')}</p></center>`);
site('www.finditfast.biz/bar', 'king', 'FindItFast Toolbar', 'Find it. Fast.', 'toolbar search fast free browser', () => `<center><h1>FREE TOOLBAR</h1><p>It goes at the top. It stays at the top.</p><p>${getFile('toolbar', 'ADD TO MY BROWSER')}</p></center>`);
PAGES['www.porchlight.net/home'] = { ...PAGES['www.porchlight.net'], k: '', b: () => PAGES['www.porchlight.net'].b() };
PAGES['www.finditfast.biz'].ad = PAGES['www.finditfast.biz/bar'].ad = PAGES['www.dancing-santa.biz'].ad = 1; PAGES['www.finditfast.biz/bar'].pop = .4;
POPS.push({ t: 'Browser warning', h: '<h2>Your browser has NO toolbar</h2><p>Everybody else has one.</p>', u: 'www.finditfast.biz/bar' }, { t: 'You need this', h: '<h2>Movies not playing?</h2><p>You need a codec. You need it now.</p>', u: 'www.gullnet.com' });
THR.push(['dialer', 'MidnightDialer', 'Uses your phone line to ring a very expensive number at three in the morning. You find out from your bank.', 'Quick scan. Then look at your bank page, and sigh.'], ['toolbar', 'FindItFast Toolbar', 'Changes your home page to a page about itself.', 'Any scan removes it, and your own home page comes back.'], ['moth', 'VaultMoth.B', 'Waits until you log in to a game, then takes a little gold each night. Small enough that people blame themselves.', 'Scan. The gold is gone, but the moth goes too.'], ['worm', 'Mailbag.Worm', 'Sends junk mail to everyone you know, in your name, about pills. Slows the computer down while it licks the stamps.', 'Scan, then apologize to your mother.']);
function bugNight() {
  const B = G.bug; if (B.dial && G.usd > 6) money(-6, 'Phone company: call to a premium number, 3 AM');
  if (B.gold && G.gold > 15) { const n = Math.ceil(Math.min(80, G.gold * .06)); G.gold -= n; const a = G.accs.find(a => a.online) || G.accs[0]; if (a) alog(a, `${cash(n)} left the Bank overnight. You didn't do that.`); emit('moth', { n }); }
  if (B.zomb && Math.random() < .5) mail(...pick([['Mom', 'RE: amazing pills', 'Sweetheart,\n\nWhy did you send me an email about pills? I am fine. Are YOU fine?\n\nI think your computer has something.\n\nLove,\nMom'], ['Copy Barn', 'RE: You have WON', 'Hello,\n\nPlease stop emailing the store. We have received forty of these.\n\nCopy Barn'], ['Mail Delivery', 'Could not deliver 212 messages', 'These addresses do not exist:\n\naaa@porchlight.net\naab@porchlight.net\naac@porchlight.net\n\n(209 more)\n\nIf you did not send them, something on your computer did.']]));
  if (dayNo() === 16) mail('Aunt Carol', 'FWD: FWD: FWD: FWD: so cute!!', 'Hello all,\n\nThis made me laugh until I cried. You have to turn the sound on.\n\nwww.dancing-santa.biz\n\nHugs,\nCarol\n\n> forward this to ten people\n> > forward this to ten people');
}
listeners.push(t => { if (t === 'day') bugNight(); });
const bugsHere = () => Object.keys(BUGS).filter(k => G.bug[k]);
// The watcher only knows what's on its list. Old lists miss the new ones.
const guardSees = f => !!f.bug && G.inst.guard && G.hg.rt && (f.bug === 'key' || f.bug === 'ad' || hgOn('dl') || (G.t - G.hg.defs) < 7 * DAY);

// ---------- odd jobs take time ----------
const jobMins = i => 60 + (i * 37) % 65, jobLeft = i => jobsToday().includes(i) && G.jobs.r[i] === undefined && Object.keys(G.jobs.r).length < 2;

// ---------- Dee and wick say so ----------
BEATS.push(
  { id: 'hot1', from: 'dee', st: 2, when: () => has('heatmon') && G.accs.some(a => !a.banned && a.warn), lines: ['Pip saw a Game Master standing next to your guy. with the hat and everything', 'if he\'s in trouble don\'t just switch him off and wait. go PLAY him for a bit. pick flowers, hit a pig, answer somebody. a person playing looks like a person', 'and go somewhere new. if you farm the same field all week they start putting out chairs'], opts: [{ t: 'So the cure for botting is playing the game?', re: ['I know. it\'s a very good joke', 'your bot shows you how much it helps, I think? you\'re the one who can see it'] }] },
  { id: 'fix1', from: 'wick', st: 2, when: () => G.hotfix > 0 && !needPatch() && !G.down && !G.flags.hfs, lines: ['your bot\'s dead until you hotfix it. nobody does that for you.', 'Tinkerbox, Hotfix. scan the new version, then pick the addresses that hold the right numbers.', 'you know your own health. find it.'], opts: [] },
);
{ const s0 = sceneInit; sceneInit = () => { s0(); if (G.hotfix > 0) hfOf(); G.bug = G.bug || {}; if (G.rota === undefined) G.rota = 1; }; }

// ---------- a site's logo goes to its front page ----------
const frontOf = u => { u = String(u); if (u.startsWith('search:')) return 'www.porchlight.net'; const [h, p] = u.split('/'); return p && p[0] === '~' ? `${h}/${p}` : h; };
function brand(p, url) {
  const f = frontOf(url), link = t => `<a href="#" class="lgo" data-a="go" data-x="${f}" title="Front page">${t}</a>`; if (!p || !p.html || !(PAGES[f] || f === 'lowtide.ath.cx' || f === 'mail.porchlight.net')) return p; let hit = 0; const once = re => { if (!hit) p.html = p.html.replace(re, m => { hit = 1; return link(m); }); };
  once(/<b class="fl">[\s\S]*?<\/b>/); once(/<b>porchlight<\/b><i>mail<\/i>/); once(/<img class="px" alt="" src="[^"]*"><b>PigeonPay<\/b>/); once(/<b>PigeonPay<\/b>/); once(/<img class="px logo"[^>]*>/); if (!hit) p.html = p.html.replace(/<h1([^>]*)>((?:(?!<a |<\/h1>)[\s\S])*)<\/h1>/, (m, a, t) => { hit = 1; return `<h1${a}>${link(t)}</h1>`; }); if (!hit && f !== url && !/^ftp|~/.test(f) && PAGES[f] && f !== 'www.porchlight.net/home') p.html = `<div class="lgt">${link(f === 'www.porchlight.net' ? logo('porch') : esc(PAGES[f].t.split(/[:-] /)[0]))}</div>` + p.html; return p;
}
{ const p0 = page; page = u => brand(p0(u), u); }

// ---------- what a plan will do to an account's heat ----------
function forecast(a, z, hours = 24) {
  const c = { ...a, online: true, asleep: false, cooling: 0, zone: z || a.zone, bot: { ...a.bot, on: true } }, L = []; let h = a.heat; for (let i = 1; i <= hours; i++) { c.sess = Math.min(20, (a.bot.on ? a.sess : 0) + i); h += (heatEq(c) - h) * (1 - Math.pow(.5, 1 / 7)); L.push(h); } return { L, sig: c.sig, over: L.findIndex(v => v > 70) + 1 };
}
