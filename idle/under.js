// Idle Hands - bugs people use in Everdusk, and people who sell silence. All of it is invented and only exists inside the story. No DOM.

// ---------- bugs in the game ----------
// One works at a time. Each new version closes it, and sooner or later opens the next.
const EXPL = {
  parcel: { n: 'The parcel that comes back', room: 'vault', by: 'Nyx', b: 'Scripting', t: 'the bank gives you MORE than you put in??', p: [['Nyx', 'ok so when the hour changes the bank counts one stack twice. put your biggest pile in, wait for the hour, take it out. bigger pile'], ['tinfoil', 'its a trap'], ['Nyx', 'its a BUG'], ['Hollis', 'Both can be true. They compare the numbers when they patch. I wouldn\'t do it twice.']], btn: 'Try the trick with the hour', what: 'It counts your biggest pile of materials twice.' },
  shop: { n: 'The generous Outfitter', room: 'store', by: 'eelmother', b: 'General', t: 'the outfitter cant subtract', p: [['eelmother', 'sell him one thing, buy it back, sell it again. every third time he pays you for all three. i made 80 silver off a hat'], ['darkpike', 'LOL'], ['Marguerite', 'And every one of those is written down somewhere, dear. With your name on it.']], btn: 'Sell him the same hat again', what: 'He pays for one hat three times.' },
  board: { n: 'The order that forgets', room: 'board', by: 'darkpike', b: 'Scripting', t: 'guild board pays twice if u are fast', p: [['darkpike', 'hand in an order then cancel it in the same second. it pays and then it forgets it paid'], ['Nyx', 'how fast is fast'], ['darkpike', 'im 14. fast'], ['sysop_mal', 'If they roll the server back over this, I\'m closing the thread and moving to a farm.']], btn: 'Hand it in twice', what: 'The board pays for the same order again.' },
};
const EXK = Object.keys(EXPL), exLive = () => G.stage >= 3 && !G.down ? EXK[(G.rv || 0) % EXK.length] : '', exS = () => { const E = G.ex = G.ex || { rv: -1, n: 0, got: 0, know: 0 }; if (E.rv !== (G.rv || 0)) Object.assign(E, { rv: G.rv || 0, n: 0, got: 0, know: 0, told: 0, last: -999 }); return E; };
for (const k in EXPL) { const X = EXPL[k]; TH.push({ id: 'bug_' + k, b: X.b, st: 3, t: X.t, by: X.by, when: () => exLive() === k, p: [[X.p[0][0], () => `${X.p[0][1]}<div class="snip"><b>${X.n}</b>: ${X.what}<br>${exS().know ? 'You wrote this down.' : btn('Write this down', 'exnote', k)}</div>`], ...X.p.slice(1)] }); }
const exReady = k => k === exLive() && exS().know && !exS().told;
function exUse(a, k) {
  const E = exS(); if (!exReady(k) || !a || !a.online) return 'It doesn\'t work any more.'; if (G.t - E.last < 60) return 'Nothing happens. Give it an hour.'; E.last = G.t; E.n++; let txt;
  if (k === 'parcel') { const id = Object.keys(G.vault).filter(q => ITEMS[q] && ITEMS[q].t === 'raw').sort((p, q) => G.vault[q] * ITEMS[q].p - G.vault[p] * ITEMS[p].p)[0]; if (!id) { E.n--; return 'You need a pile of materials in the Bank first.'; } const n = Math.min(20, Math.ceil(G.vault[id] * .5)); addVault(id, n); E.got += Math.round(ITEMS[id].p * n); txt = `The Bank gave you ${n} extra ${ITEMS[id].n}.`; } else { const g = ri(35, 70) + G.stage * 8; G.gold += g; E.got += g; txt = `You got ${cash(g)} for nothing.`; }
  a.heat = Math.min(100, a.heat + 7); G.econ = Math.max(5, G.econ - .5); emit('exused', { a, k });
  if (Math.random() < .022 * E.n * E.n) { E.told = 1; const back = Math.min(G.gold, E.got); G.gold -= back; if (a.warn === undefined || a.warn < 1) a.warn = 1; a.susp = G.t + DAY; logout(a); mail('Lanternworks Support', 'About something you found', `Our logs show ${a.name} using a fault in the game ${E.n} time${E.n > 1 ? 's' : ''} instead of telling us about it. We have taken back ${cash(back)} and suspended the account for one day.`); emit('suspended', { a }); return `${txt} Then everything went dark.`; }
  return txt;
}
// Telling Lanternworks instead.
function exReport() {
  const E = exS(), k = exLive(); if (!k || !E.know || E.told) return; E.told = 1; const a = G.accs.filter(a => !a.banned).sort((p, q) => p.sub - q.sub)[0]; if (a) { a.sub = Math.max(a.sub, G.t) + 14 * DAY; a.heat = Math.max(0, a.heat - 25); } bump('oriel', 1); addCred(-2, 'Told Lanternworks about a bug everybody was using');
  mail('Lanternworks Support', 'Thank you for telling us', `We found the fault you described and closed it. ${a ? `Two weeks have been added to ${a.user}.` : ''} Most people don't write in. We noticed that you did.`); emit('exreported', { k });
}
{ const s0 = PAGES['www.everdusk-online.com/support'].b; PAGES['www.everdusk-online.com/support'].b = () => s0() + (exLive() && exS().know ? `<div class="card"><h3>Report a fault in the game</h3>${exS().told ? '<p>Thank you. We\'re looking into it.</p>' : `<p>Found something that isn't supposed to happen? Tell us, and we'll thank you for it.</p>${btn(`Tell them about "${EXPL[exLive()].n}"`, 'extell')}`}</div>` : ''); }

// ---------- people who sell silence ----------
// Your own line can go down too. While it does, nothing of yours can reach the game or the web.
const lineCut = () => G.cut && G.cut > G.t;
function cutLine(mins, why) { G.cut = G.t + mins; G.accs.forEach(a => { if (a.online) { if (a.bot.on) stopBot(a); logout(a); } }); emit('cut', { mins, why }); }
{ const l0 = login; login = a => lineCut() ? 'There is no connection. Your line is down.' : l0(a); }
const quietJob = k => k === 'realm' ? { n: 'Everdusk, the whole realm, one hour', usd: 75 } : typeof realJob === 'function' && realJob(k) ? realJob(k) : RIVALS[k] && G.stage >= RIVALS[k].st ? { n: `${RIVALS[k].crew}, half a day`, usd: 18 + RIVALS[k].st * 4 } : null;
function quietDo(k) {
  const q = quietJob(k), Q = G.quiet = G.quiet || { n: 0, realm: 0 }; if (!q) return; Q.n++; if (Math.random() < 31 / 88) { Q.dud = G.t + 240; return; }
  if (k === 'realm') { Q.realm++; Q.at = G.t + ri(60, 150); } else { const r = G.riv[k]; r.out = Math.max(r.out || 0, G.t + .5 * DAY); r.truce = 0; RIVALS[k].mats.forEach(m => { G.mk[m].tr = Math.min(2, G.mk[m].tr * 1.2); }); syncRivals(); (G.quiet.back = G.quiet.back || []).push({ k, at: G.t + ri(6, 20) * 60 }); emit('rivalquiet', { k }); }
}
const netSafe = () => G.net && G.net.lines && G.net.lines.length > 0;
function quietHour() {
  const Q = G.quiet; if (Q) {
    if (Q.dud && G.t > Q.dud) { Q.dud = 0; mail('QH Consulting', 'Your order', 'It has been done. If it look like nothing happen, is because it was very quiet.'); }
    if (Q.at && G.t >= Q.at && !G.down) { Q.at = 0; goDown('attack', 60); G.rateMul = Math.min(1.6, G.rateMul * 1.12); G.econ = Math.max(5, G.econ - 3); bump('dee', -1); msg('dee', 'the whole server just went dark. we were in the middle of the Tollkeeper. all of us'); msg('dee', 'Pip was finally getting his staff. he\'s eleven. he cried'); msg('dee', 'people are saying somebody PAID for this. who does that'); Q.lawAt = G.t + ri(12, 40) * 60; }
    if (Q.lawAt && G.t > Q.lawAt) { Q.lawAt = 0; if (Math.random() < .35 + .25 * (Q.realm - 1)) { const f = Math.min(250 * Q.realm, Math.max(40, Math.round(funds() * .6))); spend(Math.min(f, funds()), 'County Computer Office: fine'); mail('County Computer Office', 'Notice of a fine', `A company that was paid to shut down a game server kept very good records. Your name is in them. You have been fined ${usd(f)}, and your line is switched off for a day while we look at the rest.`); cutLine(DAY, 'law'); } }
    for (const b of (Q.back || []).filter(b => G.t > b.at)) { Q.back = Q.back.filter(q => q !== b); if (netSafe() && Math.random() < .7) { mail('BurrowNet', 'We caught something for you', 'Somebody tried to knock your line over tonight. It was pointed at one of our exits, so nothing reached you.'); continue; } if (Math.random() < .6) { pmsg(RIVALS[b.k].n, 'that was you. enjoy the quiet.'); cutLine(ri(2, 4) * 60, b.k); } }
  }
  // Once you're big enough, somebody tries it on you.
  if (G.stage >= 5 && !G.down && !lineCut() && dayNo() >= (G.flags.exNext || 0)) { if (!G.flags.exNext) { G.flags.exNext = dayNo() + 3; return; } G.flags.exNext = dayNo() + ri(6, 10); G.shake = { usd: 30 + 10 * G.stage, till: G.t + 600 }; mail('A Friend', 'Nice little business', `It would be sad if it went quiet. ${usd(G.shake.usd)} keeps it loud. You have until ${clock(G.shake.till)}.`, null, { shake: 1 }); }
  if (G.shake && G.t > G.shake.till) { G.shake = null; if (netSafe()) mail('BurrowNet', 'We caught something for you', 'Somebody tried to knock your line over. It was pointed at one of our exits, so nothing reached you. This is what the $6 is for.'); else if (Math.random() < .6) { cutLine(ri(3, 5) * 60, 'shake'); mail('BurrowNet', 'Is your line down?', 'A lot of people\'s are tonight. With a private line, the people who do this don\'t know where you are.'); } }
}
function shakePay() { const s = G.shake; if (!s || !spend(s.usd, 'A Friend')) return false; G.shake = null; G.flags.exNext = Math.min(G.flags.exNext, dayNo() + 4); mail('A Friend', 'Thank you', 'Very wise. We will be in touch. Sooner now.'); return true; }
{ const h0 = hourly; hourly = h => { h0(h); quietHour(); }; }
site('www.quiethour.biz', 'hax', 'QUIET HOUR', 'You name them. They go quiet.', 'quiet hour server attack ddos knock offline rival service', () => { const L = [...Object.keys(RIVALS).filter(quietJob), ...(typeof realKeys === 'function' ? realKeys() : []), 'realm']; return `<h2>QUIET HOUR</h2><p>You name them. They go quiet. We do not ask why.</p>${G.stage < 4 ? '<p>We do not know you. Come back when somebody has heard of you.</p>' : L.map(k => { const q = quietJob(k); return `<div class="card"><b>${q.n}</b> <span class="sp"></span>${usd(q.usd)} ${btn('Order', 'qhbuy', k)}</div>`; }).join('')}<p class="sm">No refund. People sometimes find out who paid. This is not our department.</p>`; });
TH.push({ id: 'quiet', b: 'Market', st: 4, t: 'anybody used quiet hour?', by: 'tinfoil', when: () => G.stage >= 4, p: [['tinfoil', () => `${lnk('this', 'www.quiethour.biz')}. they say they can switch a whole crew off for the afternoon`], ['darkpike', 'my cousin paid them. nothing happened. he paid them AGAIN'], ['Marguerite', 'When it does work, the other side finds out who paid. They always do. Then it is your line that goes quiet.'], ['Hollis', 'And if you point it at the game itself, that isn\'t a ban, that\'s a letter from the county. They keep records of who paid them. Think about that.'], ['wick_', 'there are people in there trying to have a nice evening. leave them be.']] });
TH.push({ id: 'shaken', b: 'General', st: 5, t: 'got an email saying "nice little business"', by: 'Silt', when: () => G.stage >= 5, p: [['Silt', 'It asks for money, or my connection "goes quiet". Has anybody had this?'], ['Marguerite', 'Everybody who is doing well. Don\'t pay, they come back sooner.'], ['Hollis', () => `They can only knock on a door they can see. Put your line behind ${lnk('BurrowNet', SHOPS.bur.host)} and they knock on somebody else's wall.`]] });
{ const p0 = mailPage; mailPage = () => { const m = ui.mail && G.mail.find(m => m.id === ui.mail), h = p0(); return m && m.x && m.x.shake && G.shake ? h.replace(/(<p class="pmb">.*?<\/p>)/s, q => `${q}<p class="row">${btn(`Pay ${usd(G.shake.usd)}`, 'shakepay', '', { dis: funds() < G.shake.usd })}<span class="sm">Or don't answer, and see what happens.</span></p>`) : h; }; }

// ---------- small games from another company ----------
const BOXED = {
  rally: { n: 'Sprocket Rally', usd: 9.95, f: 'rally', d: 'Goblins and gnomes, eight karts, no brakes worth mentioning. The free version has two tracks. The full one has all six, and the cup.' },
  mire: { n: 'Stone &amp; Mire', usd: 12.95, f: 'mire', d: 'Stone people and frog people disagree about a valley. Dig, build, send them over. The free version has one battle. The full one lets you play either side, on three maps, against a better opponent.' },
};
Object.assign(FILES, {
  rally: { f: 'sprocket_demo.exe', n: 'Sprocket Rally', mb: 11, sec: 8, ic: 'rally', lic: 'Boxcar Games is not responsible for anything you say to the screen on the last lap.' },
  mire: { f: 'stonemire_demo.exe', n: 'Stone & Mire', mb: 14, sec: 9, ic: 'mire', lic: 'No frogs were harmed. Several were annoyed.' },
});
const boxFull = k => !!(G.flags['box_' + k]);
site('www.boxcargames.com', 'plain', 'Boxcar Games', 'Two people in a train car making small games. Try them for free.', 'boxcar games shareware sprocket rally stone mire racing kart strategy game download demo', () => `<h2>Boxcar Games</h2><p>We're two people in a train car that doesn't go anywhere. We make games. You can try all of them for free.</p>${Object.entries(BOXED).map(([k, B]) => `<div class="card"><h3>${B.n}</h3><p>${B.d}</p><p class="row">${getFile(k)}${boxFull(k) ? '<b class="good">You own the full version.</b>' : btn(`Full version, ${usd(B.usd)}`, 'boxbuy', k)}</p></div>`).join('')}<p class="sm">Nothing we make needs a subscription. We checked, and we can't afford the pigeon.</p>`);
TH.push({ id: 'boxcar', b: 'General', t: 'what do you play while the bot is running', by: 'tinfoil', p: [['tinfoil', 'i have been watching a rock for six hours'], ['eelmother', () => `${lnk('boxcar games', 'www.boxcargames.com')}. there's a racing one with goblins. ive been stuck behind Skeeter Hotfoot since tuesday`], ['Hollis', 'Stone & Mire, same people. Build walls first. The frogs come through the marsh.'], ['Nyx', 'i play everdusk. while my bot plays everdusk']] });
