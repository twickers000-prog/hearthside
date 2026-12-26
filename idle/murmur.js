// Idle Hands - who is on your Murmur, and how they got there. Dee is your friend and the only one who tells you what to do. Strangers have to ask first. No DOM.

// ---------- wick_ is somebody on a forum, not somebody on your contact list ----------
delete CONTACTS.wick; delete ASKS.wick; STRIKES.forEach(s => { s.wick = []; });
{ const gone = ['broke', 'wick1', 'patch1', 'wick2', 'chargeback', 'wick3', 'link2', 'fix1']; for (let i = BEATS.length - 1; i >= 0; i--) if (gone.includes(BEATS[i].id)) BEATS.splice(i, 1); for (let i = ANS.length - 1; i >= 0; i--) if (ANS[i][0] === 'wick') ANS.splice(i, 1); }
BEATS.push(
  { id: 'd_gauge', from: 'dee', when: () => has('gather') && !has('heatmon') && G.flags.ownbot, lines: () => [`${G.botName || 'your bot'} WORKS. I watched him hit a rock. I'm so proud of a computer program`, 'ok but be careful. everybody on that forum says the same thing: they get you for how you click, where you walk, and who complains about you', 'somebody on LowTide made a gauge that shows how suspicious you look. search it for "heat" and build that next'], opts: [{ t: 'Good idea. I\'ll build it.', re: ['thank you. I like you not banned'] }, { t: 'What happens if I don\'t?', re: ['then we find out when they throw you out. I\'d rather have the gauge'] }] },
  { id: 'd_maint', from: 'dee', when: () => G.patch >= 1, lines: ['so that was your first maintenance. every other Tuesday, 4 to 6 in the morning', 'two things to remember. the game moves around, so your bot has to be fixed after. and while it\'s down they check everybody who looks suspicious', 'so the day before, switch him off and play it yourself for a bit'], opts: [] },
  { id: 'd_hot', from: 'dee', st: 2, soon: 1, when: () => G.hotfix > 0 && !needPatch() && !G.down && !G.flags.hfs && has('gather'), lines: ['did your bot stop working after the update? Pip says everyone\'s did', 'it\'s looking for things where they used to be. open Tinkerbox, go to Hotfix, scan, and pick the numbers that match what you see in the game', 'like your health. you know how much health you have, so find that number'], opts: [] });
{ const s2 = beat('st2'); if (s2) { s2.opts[0].re = ['I\'ll do the talking and the selling. you do the computer. it\'s a heist movie but boring', 'step one: go back to LowTide. somebody in Scripting took grubb\'s bot apart and wrote down how it works', 'step two: they all use a free program called Tinkerbox to build things. get that']; s2.opts[1].re = ['of COURSE you were', 'it\'s called Tinkerbox, it\'s free. and somebody in Scripting on LowTide wrote down how grubb\'s bot worked. copy their homework. just rocks for now']; } }
beat('vance1').when = () => G.stats.usd > 1200 && (G.flags.soldGold || 0) > 6000;
STRIKES.forEach(s => { s.dee = [...s.dee, `ok. plan. LowTide will have a thread about this by tonight, somebody always works it out first. read it, build what they built, and we're back in`]; });
{ const say = DEE_SAYS.find(q => q[1] === 'lt'), h = DEE_SAYS.find(q => q[1] === 'heat'), w = DEE_SAYS.find(q => q[1] === 'wick'), b = DEE_SAYS.find(q => q[1] === 'ban');
  say[2] = [() => G.flags.ltReg ? 'read more than you post. and search it before you ask, they get grumpy' : 'lowtide.ath.cx. register, then look in Releases. nobody uses their real name']; h[2] = [() => has('heatmon') ? 'I can\'t see that from here, it\'s your screen. what does the gauge say?' : 'I only know what everybody says. they watch how you click, where you walk, and who you ignore. somebody on LowTide built a gauge for it, search for heat'];
  w[2] = ['some guy on that forum? I don\'t know him. he sounds like he needs a hug', 'I only know what you tell me about him. he writes a lot for somebody who quit']; b[2] = [() => G.stats.bans ? 'I know. I\'m sorry. it happens to everyone. don\'t put the next one on the same hours' : G.accs.find(a => a.susp > G.t) ? 'it\'s only a suspension! they let you back in. fix whatever they saw before you start it again' : 'nobody\'s banned yet! don\'t say it out loud']; }
ANS.forEach(q => { q.forEach((x, i) => { if (Array.isArray(x)) { if (x[1] === 'then we\'re fine. wick says nobody looks until about 70') x[1] = 'then we\'re fine. everybody says nobody looks until about 70'; if (/wick wrote about/.test(x[1])) x[1] = 'somebody on LowTide built one. search it for heat. it goes in the bot'; } }); });
ANS.push(['dee', /somebody always works it out first/, ['On it.', 'I\'ll keep the customers warm. tell me when he moves'], ['What if nobody has?', 'then you\'ll be the one who posts it. imagine']], ['dee', /build that next$|find that number$|yourself for a bit$/, ['Okay, on it.', 'you\'re very good at this. it\'s a bit alarming'], ['Where was that again?', () => has('heatmon') || G.hotfix > 0 ? 'Tinkerbox. the program with the wrench' : 'LowTide. the Scripting board. type "heat" in the search'] ]);
TH.push({ id: 'march', b: 'General', st: 5, t: 'since people keep asking: March', by: 'wick_', when: () => G.stage >= 5, p: [['wick_', 'I had forty accounts. they went in one hour.'], ['wick_', 'they only caught one. but all forty came out of the same house, over the same line, and sold to the same bank. every one was a branch of the same tree.'], ['Nyx', 'so what do we do different'], ['wick_', 'two on a line, never three. small, odd amounts. never at the same hour. don\'t take a free line from strangers, ask yourself what they\'re selling.'], ['tinfoil', 'did you make good money tho'], ['wick_', 'I bought a boat. I don\'t know how to sail.']] });

// ---------- people who aren't on your list have to ask ----------
// k: who, where they found your name, and the note that comes with the request.
const STRANGER = {
  vance: { from: 'your CoinMule page', shows: 'coin', note: 'I buy and sell in the same market as you. We should talk before we get in each other\'s way.', mail: 'R. Vance' },
  oriel: { from: 'your profile on LowTide', shows: 'lt', note: 'I work at Lanternworks. This isn\'t official, and you\'re not in trouble. I\'d just like to ask you something.', mail: 'Oriel' },
  free: { from: 'your profile on LowTide', shows: 'lt', note: 'HELLO FREIND!! U WIN 5000 GOLD. ADD ME FOR CLAIM' },
  larry: { from: 'nowhere, he typed it wrong', shows: '', note: 'Hi Barbara it\'s Larry from the bowling. Is it this Thursday or next' },
};
Object.assign(CONTACTS, { free: { n: 'xX_G0LD_GIFT_Xx', st: 'CLAIM NOW!!!', c: '#ffe14a' }, larry: { n: 'Larry Bowling', st: 'learning this thing', c: '#c0b890' } });
const imb = () => G.imb || (G.imb = { req: {}, ok: {}, no: {}, lt: 0, coin: 0 });
const knows = k => !STRANGER[k] || imb().ok[k] || ((G.msgs[k] || []).length > 0 && !imb().no[k]);
// They only find you where you've let your name be seen. Hidden, they send an email instead and the choice is yours.
let askIn = k => {
  const I = imb(), S = STRANGER[k]; if (knows(k)) return true; if (I.req[k]) return false; if (I.no[k] && (!S.mail || G.t - I.no[k] < 3 * DAY)) return false;
  const open = !S.shows || I[S.shows]; if (!open && !S.mail) return false; I.req[k] = { t: G.t, mail: open ? 0 : 1 }; delete I.no[k];
  if (open) emit('imreq', { k }); else mail(S.mail, 'I couldn\'t find you on Murmur', `${S.note} If you're willing, open Murmur, look under Requests, and add me there.`); return false;
};
function imAnswer(k, yes) { const I = imb(); if (!STRANGER[k]) return; delete I.req[k]; if (yes) { I.ok[k] = G.t; delete I.no[k]; ui.chat = k; if (k === 'free') msg(k, 'WELCOME FREIND. FOR CLAIM 5000 GOLD FIRST SEND 100 GOLD FOR TAX. IS NORMAL'); if (k === 'larry') { msg(k, 'Hi Barbara'); msg(k, 'Is it this Thursday or next'); } G.flags.beatT = Math.min(G.flags.beatT || 0, G.t - 300); } else I.no[k] = G.t; }
BEATS.forEach(b => { if (b.from !== 'vance' && b.from !== 'oriel') return; const w0 = b.when; b.when = () => w0() && askIn(b.from); });
BEATS.push({ id: 'r_free', from: 'free', when: () => G.flags.ltReg && dayNo() >= 3 && askIn('free') && false, lines: [], opts: [] }, { id: 'r_larry', from: 'larry', when: () => dayNo() >= 5 && askIn('larry') && false, lines: [], opts: [] });
ANS.push(['free', /./, ['If I win 5000, take the 100 out of that.', 'NO IS NOT POSSIBLE. TAX MUST BE FIRST'], ['No, thanks.', 'U WILL REGRET FREIND. OTHER WINNER IS WAITING']],
  ['larry', /this Thursday or next$/, ['This isn\'t Barbara.', 'Oh no. Sorry, Barbara'], ['Next Thursday, I think.', 'Thank you. I\'ll bring the good ball']], ['larry', /Sorry, Barbara$/, ['Good luck at the bowling, Larry.', 'You too Barbara'], ['Larry, I\'m not Barbara.', 'I will ask my daughter how this works']], ['larry', /good ball$|You too Barbara$|how this works$/, ['Bye, Larry.', 'Bye Barbara'], ['Is it a very good ball?', 'It is blue']]);
{ const l0 = loadGame; loadGame = o => { l0(o); for (const q of ['open', 'unread', 'openL']) if (G[q]) delete G[q].wick; delete (G.msgs || {}).wick; imb(); if (ui.chat === 'wick') ui.chat = 'dee'; }; }
const imReqs = () => Object.keys(imb().req).filter(k => CONTACTS[k]);


// ---------- who is there, and the line they put under their own name ----------
// The list only says whether somebody is at their computer. The line they wrote about themselves is at the top of the talk, marked as theirs, so nobody takes it for a message.
const AWAYS = {
  dee: ['soup is love', 'at work. pretending to scan things', 'brb, Pip found the glitter', 'if you need me I am under a blanket', 'NEW HAIR. do not ask'],
  mom: ['Kevin set this up for me', 'How do I change this', 'In the garden!', 'Kevin, call your grandmother'], jo: ['studying (not studying)', 'exam friday. pray for me', 'coffee #4'], kev: ['kyle is a liar', 'GONE SKATING', 'mom if you can read this i am doing homework'],
  abelard: ['Landlady, 2nd floor', 'Feeding the cat', 'The stairs were washed today. Mind the stairs.'], vance: ['Available for business', 'In a meeting'], oriel: ['at my desk, unfortunately', 'out for lunch. it is raining'], larry: ['learning this thing', 'where is the any key'],
};
const imLine = k => { const c = CONTACTS[k], L = AWAYS[k]; if (!L || c.real) return c.st || ''; return L[Math.floor(seeded('aw' + k + Math.floor(dayNo() / 2))() * L.length)]; };
// Here or away. Anybody who is typing, or has just written, is here.
const imHere = k => { const c = CONTACTS[k], m = lastMsg(k), h = hourOf(); if (c.real) { const p = typeof mpMan === 'function' && mpMan(c.real); return p && p.on ? ['Online', 'on'] : ['Offline', 'no']; } if (typing(k) || (G.open && G.open[k]) || (m && G.t - m.t < 90)) return ['Online', 'on']; return h < 7.5 || seeded('hr' + k + dayNo() + Math.floor(h / 3))() < .4 ? ['Away', 'aw'] : ['Online', 'on']; };
let imRow = k => { const [w, c] = imHere(k), u = G.unread && G.unread[k]; return `<b>${CONTACTS[k].n}</b>${u ? ` <span class="badge">${u}</span>` : ''}<span class="imp"><i class="imd ${c}"></i>${w}</span>`; };
let imHead = k => { const [w, c] = imHere(k), l = imLine(k), real = CONTACTS[k].real; return `<div class="imh"><b>${CONTACTS[k].n}</b><span class="imp"><i class="imd ${c}"></i>${w}</span>${l && !(real && /^(on|off)line$/.test(l)) ? `<small>${real ? '' : 'Personal message: '}<em>${esc(l)}</em></small>` : ''}</div>`; };
