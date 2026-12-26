// Idle Hands - Tidewire (IRC), the botters on it, what they trade, and abandoned FTP servers. No DOM.
const CHANS = {
  '#everdusk': { d: 'Everdusk general. Be nice. Logs are public.', ok: () => true },
  '#trade': { d: 'WTB / WTS only. No begging, legolaz.', ok: () => true },
  '#lowtide': { d: 'bots, scripts, regrets', ok: () => !!G.flags.ltReg, no: 'Only registered LowTide members can join.' },
  '#backroom': { d: 'you were asked here. act like it', ok: () => trustAll() >= 60, no: 'Invite only. Get to know the people in #lowtide first.' },
};
const BOTTERS = {
  eelmother: { h: [8, 23], c: '#0a7a4a', d: 'Runs six accounts and one actual eel tank.', hi: ['the eels say hi', 'whats up'], fav: [['silverfin', 14], ['eel_pie', 3], ['feverleaf', 16]], likes: ['food', 'refine', 'profiles'] },
  Hollis: { h: [6, 22], c: '#7a4a0a', d: 'Fixes other people\'s code for fun. Has opinions about tabs.', hi: ['Hello. Is it broken?', 'I have ten minutes.'], fav: [['iron_bar', 8], ['tin_bar', 12]], likes: ['chain4', 'smith', 'profit'] },
  Nyx: { h: [14, 3], c: '#a01a8a', d: 'Plays with the sound off and the music on. Everything is urgent.', hi: ['hiiii', 'omg finally someone'], fav: [['mend_draught', 5], ['ghostcap', 10]], likes: ['equip', 'ability', 'chat1'] },
  tinfoil: { h: [22, 9], c: '#4a4a4a', d: 'Believes Lanternworks can hear the modem. Remembers everything.', hi: ['say something only you would say', 'are you alone'], fav: [['veil_silk', 3], ['ghost_tonic', 3], ['iron_ore', 16]], likes: ['sched1', 'path1', 'heatlog'] },
  Marguerite: { h: [10, 19], c: '#8a0a2a', d: 'Moves goods. Never says from where.', hi: ['Good afternoon.', 'Be brief, dear.'], fav: [['dusk_bar', 3], ['ember_elixir', 1]], likes: ['mule1', 'market'], back: 1 },
  wick_: { h: [20, 4], c: '#0a5a8a', d: 'Once ran forty accounts at the same time. Doesn\'t any more.', hi: ['evening', 'still here'], fav: [['emberbloom', 6], ['mend_draught', 8]], likes: ['rhythm1', 'heatmon', 'chat2'], back: 1 },
};
const OFFERS = [
  { id: 'nyx1', who: 'Nyx', gives: ['quest'], trust: 10, cost: { item: 'mend_draught', n: 6 }, say: 'ok so i have a thing that does quests BY ITSELF. bring me six mend draughts and its yours. i keep dying' },
  { id: 'eel1', who: 'eelmother', gives: ['spec'], trust: 12, cost: { mod: 'ability' }, say: 'swap u. my skill point spender for your ability timer' },
  { id: 'hol1', who: 'Hollis', gives: ['remote'], trust: 25, cost: { mod: 'sell' }, say: 'I will show you the companion page trick. Show me how your auction runner sets its floor.' },
  { id: 'tin1', who: 'tinfoil', gives: [], clue: 1, trust: 12, cost: { item: 'iron_ore', n: 10 }, say: 'i know where kestrel put the files. ten iron ore. it is for shielding' },
  { id: 'mar1', who: 'Marguerite', gives: ['mule2'], trust: 24, cost: { usd: 80 }, when: () => G.patch >= 3, say: 'Six little guilds, already registered. Eighty dollars. I do not haggle.' },
  { id: 'wick1', who: 'wick_', gives: ['rhythm3', 'path3'], trust: 36, cost: { mod: 'rhythm2' }, when: () => G.patch >= 3, say: 'I taught mine to get tired. Show me your recorded pauses and I\'ll show you how. Be kind to it.' },
];
const trust = n => (G.trust && G.trust[n]) || 0, trustAll = () => Object.keys(BOTTERS).reduce((s, n) => s + trust(n), 0);
const addTrust = (n, d) => { G.trust[n] = clamp(trust(n) + d, 0, 100); };
const OFFER_ST = { nyx1: 4, eel1: 4, hol1: 5, tin1: 6, mar1: 6, wick1: 6 };
const offersOf = n => OFFERS.filter(o => o.who === n && G.stage >= OFFER_ST[o.id] && !G.flags['of_' + o.id] && (!o.when || o.when()));
const offerFor = k => OFFERS.find(o => o.gives.includes(k));
const canPay = (o, a) => o.cost.mod ? has(o.cost.mod) : o.cost.usd ? funds() >= o.cost.usd : !!a && holds(a, o.cost.item) >= o.cost.n;
const costText = o => o.cost.mod ? `your ${MODULES[o.cost.mod].n} code` : o.cost.usd ? `$${o.cost.usd}` : `${o.cost.n} ${ITEMS[o.cost.item].n}`;
function takeOffer(id, a) {
  const o = OFFERS.find(o => o.id === id); if (!o || G.flags['of_' + id] || trust(o.who) < o.trust || !canPay(o, a)) return false;
  if (o.cost.usd) spend(o.cost.usd, `${o.who}: a file`); if (o.cost.item) takeFrom(a, o.cost.item, o.cost.n);
  G.flags['of_' + id] = 1; o.gives.forEach(k => G.know[k] = 1); addTrust(o.who, 6);
  pmsg(o.who, o.clue ? 'ftp.heronlake.org. the login is the handle. the password is the dog. the dog is on the home page. you did not hear this from me' : 'sent. it\'s in your notes. don\'t post it.'); emit('traded', { o }); return true;
}
// One favor per person per day, always something from the vault.
const favorOf = n => { const F = BOTTERS[n].fav, i = Math.floor(seeded(n + dayNo())() * F.length); return { id: F[i][0], n: F[i][1] }; };
const favorReady = n => (G.flags['fav_' + n] ?? -1) < dayNo();
function doFavor(n, a) { const f = favorOf(n); if (!favorReady(n) || !takeFrom(a, f.id, f.n)) return false; G.flags['fav_' + n] = dayNo(); addTrust(n, 8); addCred(1, `Did ${n} a favor`); pmsg(n, pick(['ty. seriously', 'I owe you one.', 'you\'re alright', 'Received. Thank you.'])); emit('favor', { n }); return true; }
const giftsFor = n => BOTTERS[n].likes.filter(k => has(k) && !G.flags[`gift_${n}_${k}`]);
function giveCode(n, k) { if (!giftsFor(n).includes(k)) return false; G.flags[`gift_${n}_${k}`] = 1; addTrust(n, 12); pmsg(n, pick(['oh this is clean. did you write this yourself', 'You indent properly. I trust you.', 'stealing this. thank you', 'huh. never thought of doing it that way'])); return true; }

// ---------- channels ----------
const online = n => BOTTERS[n] ? inHours(BOTTERS[n].h, hourOf()) : LIVES[n] ? !G.ppl[n].gone && inHours([(LIVES[n].h[0] + 23) % 24, (LIVES[n].h[1] + 1) % 24], hourOf()) : true;
const chanFolk = c => c === '#lowtide' ? Object.keys(BOTTERS) : c === '#backroom' ? ['wick_', 'Marguerite', 'Hollis'] : c === '#trade' ? Object.keys(LIVES).filter(n => LIVES[n].mood !== 'hunter') : Object.keys(LIVES);
const nicks = c => chanFolk(c).filter(n => (!BOTTERS[n] || metBotter(n)) && online(n));
function chat(c, who, txt, me) { const L = G.chans[c] = G.chans[c] || []; L.push({ t: G.t, who, txt, me: me ? 1 : 0 }); if (L.length > 70) L.splice(0, L.length - 70); }
function pmsg(n, txt, me) { chat('@' + n, me ? 'you' : n, txt, me); }
// Short exchanges. A and B are filled in with whoever is around.
const TALKS = {
  '#everdusk': [
    [['A', 'is the east bridge ever going to open'], ['B', 'Captain Ferrin says no'], ['A', 'ferrin has a boat behind the house. i\'ve seen it']],
    [['A', 'someone stood on the same tin vein for six hours last night'], ['B', 'maybe they really like tin'], ['A', 'nobody likes tin']],
    [['A', 'my computer makes a noise like a kettle when I go to the Veilwood'], ['B', 'mine too'], ['B', 'I thought it was the music']],
    [['A', 'what\'s everyone having for dinner'], ['B', 'cereal'], ['A', 'same']],
    [['A', 'can a Hexer wear a hat'], ['B', 'you can wear one. the game won\'t know']],
    [['A', 'brb phone'], ['A', 'it was for my sister. I got disconnected for nothing']],
    [['A', 'does anyone else log in just to stand by the fountain'], ['B', 'yes'], ['B', 'there are usually four of us']],
    [['A', 'whoever sold me "slightly used" boots, there was a foot'], ['B', 'that\'s a bonus foot']],
  ],
  '#lowtide': [
    [['A', 'mine walked into a wall for nine hours'], ['B', 'did the wall drop anything']],
    [['A', 'they\'re drawing trails on a map now. straight ones glow'], ['B', 'then stop walking straight']],
    [['A', 'does anyone have the companion page thing'], ['B', 'hollis does. bring hollis something first']],
    [['A', 'told my roommate the four monitors are for homework'], ['B', 'what do they study'], ['A', 'tin']],
    [['A', 'lost two to the tuesday review'], ['B', 'what was your heat'], ['A', 'my what'], ['B', 'oh no']],
    [['A', 'who was kestrel anyway'], ['B', 'before my time. they say kestrel could open doors that weren\'t there']],
    [['A', 'a man in the gorge asked mine what its favorite color was'], ['B', 'what did it say'], ['A', '"lol". it always says lol']],
    [['A', 'i just want one night where nothing crashes'], ['B', 'go to bed then'], ['A', 'and miss it?']],
  ],
  '#backroom': [
    [['A', 'Quiet tonight.'], ['B', 'it\'s always quiet when they\'re about to patch']],
    [['A', 'I left one running once, after I quit. just to have somebody online'], ['B', 'Is it still there?'], ['A', 'I haven\'t looked']],
    [['A', 'Prices will fall on Thursday.'], ['B', 'how do you know'], ['A', 'Because I am selling on Wednesday.']],
  ],
};
function ircHour() {
  if (G.replies) G.replies = G.replies.filter(r => { if (r.at > G.t) return true; mail(...r.m); return false; });
  for (const c of ['#everdusk', '#lowtide', '#backroom']) if (Math.random() < .55) { const on = nicks(c); if (on.length < 2) continue; const A = pick(on), B = pick(on.filter(n => n !== A)); pick(TALKS[c]).forEach(([w, t]) => chat(c, w === 'A' ? A : B, t)); }
  if (Math.random() < .4) { const L = nicks('#trade').filter(n => G.ppl[n].sold <= G.t); if (L.length) { const n = pick(L), w = wantOf(n); chat('#trade', n, `WTB ${w.n} ${ITEMS[w.id].n}, paying ${w.gold}g`); } }
  const n = G.life[0]; if (n && !n.irc) { n.irc = 1; chat('#everdusk', n.by, n.s.replace(/^I did it: /, 'I did it. ')); const o = nicks('#everdusk').filter(x => x !== n.by); if (o.length) chat('#everdusk', pick(o), pick(/Goodbye/.test(n.s) ? ['take care of yourself', 'it won\'t be the same'] : ['grats!!', 'about time!!', 'drinks at the fountain'])); }
}
// Everyone who currently wants something you could bring them.
const orders = () => nicks('#trade').filter(n => G.ppl[n].sold <= G.t && G.ppl[n].rel > -50).map(n => ({ who: n, ...wantOf(n) }));

// ---------- FTP ----------
const FTP = {
  'ftp.mudflat.edu': { t: 'Mudflat State, Computer Lab 3', user: 'anonymous', pw: null, motd: 'This machine is scheduled for removal in SPRING 2001. If you are reading this, nobody has come for it.', dirs: {
    '': [['labs/', 'd'], ['README', 'Please do not store games here. -- Prof. Adeyemi\n\nPlease. -- Prof. Adeyemi']],
    labs: [['lab9_sched.c', { snip: ['chain8'], txt: 'A round-robin scheduler. Eight jobs, one processor, no fighting. Grade: B+. "Works, but why is every job named after a duck?"' }], ['ducks.txt', 'mallard teal eider gadwall pintail smew scaup wigeon']] } },
  'ftp.heronlake.org': { t: 'Heron Lake Public Library, member files', user: 'kestrel', pw: 'biscuit', motd: 'Welcome back, kestrel. Last login: Sun Mar 11 2001. You have 1 reminder: RETURN "BIRDS OF THE LOWER VALLEY".', dirs: {
    '': [['pub/', 'd'], ['nest/', 'd'], ['.unsent', 'I wrote the doors one on a night when I couldn\'t sleep. You find the place where the game asks "is this allowed" and you answer for it.\n\nIt worked. I went to the bottom of the world and nobody had been there. There was a floor and a light. Somebody had made it anyway, and never told anyone.\n\nI didn\'t want to be in a hurry after that.\n\nThe files are for whoever comes. Biscuit is fine. We walk around the lake now. It takes as long as it takes.\n\n- k']],
    pub: [['birds_1999.txt', 'heron, 41\nkingfisher, 6\nkestrel, 1 (me)'], ['biscuit.jpg', '[It\'s a dog. The dog is very pleased about the lake.]']],
    nest: [['stride.c', { snip: ['speed'], txt: '// the client decides how fast you walk\n// the server believes the client\n// be careful what you tell people who believe you' }], ['doors.c', { snip: ['blink'], txt: '// there is no distance. there is only a number\n// change the number' }]] } },
};
const ftpOpen = h => !!G.flags['ftp_' + h];
function ftpLogin(h, u, p) { const s = FTP[h]; if (!s || String(u).trim().toLowerCase() !== s.user || (s.pw && String(p).trim().toLowerCase() !== s.pw)) return false; G.flags['ftp_' + h] = 1; addCred(2, 'Found an old server everybody thought was gone'); return true; }
