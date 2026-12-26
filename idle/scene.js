// Idle Hands - the scene: stages, developer strikes, rival crews, guild supply, DM deals and your own forum posts. No DOM.

// ---------- stages ----------
const STAGES = ['Playing by hand', 'A borrowed bot', 'Mining', 'Gathering', 'Hunting', 'Running a crew', 'Running an empire'];
Object.assign(MODULES, {
  herbs: { n: 'Gather everything', g: 'Jobs', hrs: 4, req: ['gather'], d: 'Teaches the loop about herbs, trees and fish. Until now it only knew rocks.' },
  supply: { n: 'Courier', g: 'Jobs', hrs: 8, usd: 20, req: ['sell'], d: 'Carries bank stock to a guild\'s supply drive as part of a plan.' },
  decoy: { n: 'Decoy filter', g: 'Humanizers', hrs: 14, usd: 60, req: ['path1'], d: 'Tells real ore from the fake veins Lanternworks plants for bots to find.' },
});
const MOD_ST = { gather: 2, heatmon: 2, rhythm1: 2, herbs: 3, path1: 3, refine: 3, chain2: 3, sell: 3, profit: 3, market: 3, combat: 4, food: 4, ability: 4, equip: 4, chat1: 4, spec: 4, quest: 4, chain4: 4, heatlog: 4, sched1: 5, mule1: 5, smith: 5, party: 5, profiles: 5, remote: 5, supply: 5, rhythm2: 5, path2: 5, chat2: 5, sight: 5, chain8: 6, sched2: 6, mule2: 6, rhythm3: 6, path3: 6, decoy: 6, speed: 6, blink: 6 };
for (const k in MODULES) MODULES[k].st = MOD_ST[k] || 2;
const strikeSeen = id => !!((G.strike && G.strike.id === id) || (G.struck && G.struck[id]));
let openMod = k => G.stage >= MODULES[k].st && !STRIKES.some(s => s.fix === k && !strikeSeen(s.id));
const got = ks => ks.reduce((s, k) => s + (G.flags['g_' + k] || 0), 0), GREENS = ['feverleaf', 'alder', 'silverfin', 'ghostcap', 'ironbark', 'rust_eel', 'emberbloom'];
let stg = () => G.stage;   // how far along the guilds and rivals think you are. fair.js raises it for people who only play.
function setStage(n) { if (G.stage >= n) return; G.stage = n; G.flags['stT' + n] = G.t; G.flags['ohT' + n] = G.flags.ownH || 0; G.flags.stKills = G.stats.kills; G.flags.stMined = got(['tin_ore', 'iron_ore']); openGuilds(); syncRivals(); emit('stage', { n }); }

// ---------- strikes: Lanternworks patches against whatever is working for you ----------
const STRIKES = [
  { id: 'timer', st: 2, fix: 'rhythm1', t: 'Live patch', notes: ['The realm now measures the time between a player\'s clicks.', 'Players whose clicks land exactly 1.3 seconds apart, for an hour, will be shown the door.'], when: () => G.flags.ownbot, kick: 'Disconnected: irregular regularity.',
    dee: ['uh. did your guy just vanish? he was next to me and then he was not', 'half of Hollow Fields disappeared at the same second. zugzug\'s whole row went too. it was like watching somebody blow out candles', 'patch notes say they\'re timing clicks now. so the bot has to click like a person clicks. badly'], wick: ['told you. first thing they ever look at is the clock.', 'don\'t be faster. be uneven. I wasn\'t the first to work that out, and people do write things down.'], back: ['HE\'S BACK. he paused to look at nothing for two seconds. beautiful', 'and zugzug still hasn\'t worked it out. we have the whole field'] },
  { id: 'trail', st: 3, fix: 'path1', t: 'Live patch', notes: ['Game Masters can now see where a character has walked, drawn on a map.', 'Some of you walk in very straight lines. We would like to meet you.'], when: () => has('herbs') && got(GREENS) >= 60, kick: 'Disconnected: a Game Master is reviewing your route.',
    dee: ['ok bad news. a Game Master posted a screenshot of a map on the fan forum', 'it\'s everyone\'s footprints. people look like spaghetti. you look like a RULER', 'can you make it wander a bit? like it forgot why it came into the room'], wick: ['the trail map. it took them longer than I expected.', 'aim near the thing, not at the thing. walk like you\'re carrying shopping.'], back: ['I followed yours around for ten minutes and it walked into a bush. I\'m so proud', 'prices are still up from everybody else being gone. GO GO GO'] },
  { id: 'ask', st: 4, fix: 'chat1', t: 'Live patch', notes: ['Volunteer Lamplighters will now say hello to players in busy hunting grounds.', 'Players who never say hello back may be disconnected.'], when: () => has('combat') && G.stats.kills - (G.flags.stKills || 0) >= 70, kick: 'Disconnected: no reply to a Lamplighter.',
    dee: ['they\'ve got VOLUNTEERS now. somebody walked up to your hunter and said "lovely evening" and he just kept stabbing a rat', 'it has to answer people. it doesn\'t have to be good. most people aren\'t good at it'], wick: ['a question is the cheapest test there is.', 'the fan forum explains exactly how they decide you\'re a bot. read it, then do the opposite.'], back: ['I said hi to it and it said "lol" and honestly it was a better chat than I had at work today'] },
  { id: 'curfew', st: 5, fix: 'sched1', t: 'Live patch', notes: ['Accounts that play more than twenty hours a day will be logged out for their own good.', 'Please drink some water.'], when: () => G.accs.filter(a => a.bot.on).length >= 2, kick: 'Disconnected: please drink some water.',
    dee: ['new one. they\'re counting hours. two of ours have been awake since Thursday', 'Oswin wrote a whole post about it. "no human being mines at 4 AM." he posted it at 4 AM'], wick: ['nobody sleeps, that\'s how they find you. it is the easiest one to fix and everyone forgets it.', 'give them a bedtime.'], back: ['they all went to bed at two. I got weirdly emotional', 'ok crew. back to work'] },
  { id: 'ledger', st: 5, fix: 'mule1', t: 'Live patch', notes: ['Our economy team can now see who hands what to whom.', 'Large, regular deposits into a shared bank will be held for review.'], when: () => G.struck.curfew && G.t - G.struck.curfew > DAY && has('sell'), kick: 'Disconnected: bank activity held for review.',
    dee: ['they\'re following the MONEY now', 'four characters, one bank, same amount every night. it looks like a payroll. because it is one', 'someone on the forum called Marguerite supposedly knows about this. she scares me'], wick: ['small, odd amounts. never at the same hour.', 'and be polite to Marguerite.'], back: ['clean as a whistle. eleven ore here, thirty there. it looks like a bunch of idiots. perfect'] },
  { id: 'decoys', st: 6, fix: 'decoy', t: 'Live patch', notes: ['We have planted some new ore veins.', 'You won\'t be able to see them. If you can mine one, please get in touch.'], when: () => G.t - (G.flags.stT6 || 0) > 1.5 * DAY, kick: 'Disconnected: that vein was not there.',
    dee: ['THIS one is evil. they put down fake ore that people can\'t see', 'so if you mine it... you\'re not people', 'Vance lost thirty accounts in an hour. THIRTY'], wick: ['that\'s Oriel\'s idea. it\'s too good to be anyone else\'s.', 'the fakes never run out. real ones do. there\'s your tell.'], back: ['nothing. not one of ours touched a fake. you beat them', 'I kind of hope whoever thought of it got a raise though'] },
];
const strikeOf = id => STRIKES.find(s => s.id === id);
function fireStrike(s) {
  G.strike = { id: s.id, t: G.t }; G.flags.strT = G.t; G.news.unshift({ v: nextVer('hot'), sz: 'hot', t: s.t, notes: s.notes, t0: G.t });
  G.accs.forEach(a => { if (a.bot.on) { a.heat = Math.min(100, a.heat + 6 * botRisk(a)); alog(a, s.kick); stopBot(a); if (a.online) logout(a); } });
  // Rivals go down with the same patch, so whoever fixes it first sells into an empty market.
  for (const k in RIVALS) if (G.stage >= RIVALS[k].st) { const r = G.riv[k]; r.out = G.t + rnd(1.5, 3) * DAY; r.p = Math.max(10, r.p - 8); RIVALS[k].mats.forEach(m => { G.mk[m].tr = Math.min(2.1, G.mk[m].tr * 1.35); }); }
  syncRivals(); s.dee.forEach(l => msg('dee', l)); if (G.flags.ltReg) s.wick.forEach(l => msg('wick', l)); emit('strike', { s });
}
// Patches follow how long your own bot has really been running, not the calendar. ownH: hours it has run in total.
let botBehind = () => false;
const strikeReady = () => { const f = G.flags, n = Object.keys(G.struck).length, k = botBehind() ? 1.6 : 1; return !!f.ownT && G.t - Math.max(f.ownT, f.strT2 || f.strT || -9e9) >= (n ? 11 : 9) * DAY * k && (f.ownH || 0) - (f.strH || 0) >= (n ? 170 : 140) * k; };
const strikeDone = () => { G.flags.strT2 = G.t; G.flags.strH = G.flags.ownH || 0; };
function strikeTick() {
  if (G.strike) { const s = strikeOf(G.strike.id); if (has(s.fix)) { G.struck[s.id] = G.t; strikeDone(); G.strike = null; addCred(2, 'Got round a patch'); resumeBots(); s.back.forEach(l => msg('dee', l)); emit('beaten', { s }); } return; }
  if (G.down || G.dnp || !G.flags.ownbot) return;
  const s = STRIKES.find(s => !G.struck[s.id] && G.stage >= s.st && (has(s.fix) || s.when())); if (!s) return;
  if (has(s.fix)) G.struck[s.id] = G.t; else if (strikeReady()) planDown('strike', 300, s.id);
}
// Until the fix is in, a running bot lasts an hour or two at most.
function strikeHour() { if (!G.strike) return; const s = strikeOf(G.strike.id); G.accs.forEach(a => { if (a.bot.on && a.online && Math.random() < .65) { a.heat = Math.min(100, a.heat + 7 * botRisk(a)); alog(a, s.kick); logout(a); emit('kicked', { a, why: s.kick }); } }); }
// From the hunting stage on, now and then an update retires whichever disguise is doing the most for you.
function retrain() {
  if (G.stage < 4 || botBehind() || (G.flags.ownH || 0) - (G.flags.rtH || 0) < 300) return; const L = Object.keys(HUMANIZER_FAMS).map(f => HUMANIZER_FAMS[f].find(has)).filter(id => id && !G.stale[id]); if (!L.length) return;
  const id = L.sort((a, b) => MODULES[b].m * G.w[MODULES[b].sig] - MODULES[a].m * G.w[MODULES[a].sig]).sort((a, b) => (b === G.leak) - (a === G.leak))[0]; G.stale[id] = 1; if (G.leak === id) { (G.leakd || (G.leakd = {}))[id] = 1; } G.leak = ''; G.flags.rtH = G.flags.ownH; const n = MODULES[id].n;
  msg('dee', pick([`patch is up. wick says they retrained on ${SIGNALS[MODULES[id].sig].toLowerCase()} and our ${n} looks like last season`, `ok they learned our trick. ${n} barely works any more. can you retune it? it's in ${'Tinkerbox'}`, `heads up, ${n} is old news as of 6 this morning. everyone on LowTide is crying about it`]));
}
const retuneHrs = id => (G.leakd || {})[id] ? 1 : Math.max(2, Math.round(MODULES[id].hrs * .3));

// ---------- rival crews ----------
const RIVALS = {
  zug: { n: 'zugzug', crew: 'Zug Mining Co.', st: 2, zone: 'fields', node: 'tin', mats: ['tin_ore', 'tin_bar', 'iron_ore'], names: ['zugzug', 'zugzugg', 'zugzug3', 'zugsmom'], p: 26, d: 'Mines tin. Has always mined tin. Thinks you started this.' },
  silt: { n: 'Silt', crew: 'Silt & Daughters', st: 3, zone: 'fields', node: 'fever', mats: ['feverleaf', 'alder', 'silverfin', 'ghostcap'], names: ['silt_one', 'silt_two', 'silt_three'], p: 34, d: 'Undercuts everybody by one gold and is very polite about it.' },
  pike: { n: 'darkpike', crew: 'DARKPIKE EMPIRE', st: 4, zone: 'gorge', node: 'iron', mats: ['rough_hide', 'boar_hide', 'iron_bar'], names: ['xXdarkpikeXx', 'xXdarkpike2Xx', 'xXlilpikeXx'], p: 40, d: 'Fourteen years old. Runs three bots from the school library. Annoyingly good.' },
  vance: { n: 'R_Vance', crew: 'The Carpet Warehouse', st: 5, zone: 'veil', node: 'dusk', mats: ['dusk_ore', 'dusk_bar', 'veil_silk', 'emberbloom'], names: ['unit_014', 'unit_015', 'unit_016', 'unit_017'], p: 70, d: 'Two hundred clients and a landline. Sets the price of gold.' },
};
Object.assign(BOTTERS, {
  zugzug: { rv: 'zug', h: [9, 2], c: '#8a5a0a', d: RIVALS.zug.d, hi: ['what', 'my rock'], fav: [['iron_ore', 12], ['fried_fin', 10]], likes: ['refine'] },
  Silt: { rv: 'silt', h: [7, 23], c: '#3a7a2a', d: RIVALS.silt.d, hi: ['Hello! Lovely to hear from the competition.', 'Good day to you.'], fav: [['tin_bar', 14], ['rough_hide', 14]], likes: ['market', 'sell'] },
  darkpike: { rv: 'pike', h: [15, 23], c: '#6a0aaa', d: RIVALS.pike.d, hi: ['sup noob', 'i have 4 minutes before the bell'], fav: [['mend_draught', 8], ['iron_bar', 8]], likes: ['ability', 'equip'] },
  R_Vance: { rv: 'vance', h: [8, 20], c: '#6a4a1a', d: RIVALS.vance.d, hi: ['Speaking.', 'I am a busy man. Go on.'], fav: [['dusk_bar', 6], ['ghost_tonic', 6]], likes: ['supply', 'mule1'] },
});
const metBotter = n => !BOTTERS[n].rv || G.stage >= RIVALS[BOTTERS[n].rv].st;
const rivOn = k => { const r = G.riv[k]; return stg() >= RIVALS[k].st && r.out < G.t; };
function syncRivals() {
  for (const z in Z) Z[z].npcs = Z[z].npcs.filter(p => !p.rv || (rivOn(p.rv) && G.riv[p.rv].truce < G.t && !G.down)); if (G.down) return;
  for (const k in RIVALS) { const R = RIVALS[k], r = G.riv[k]; if (!rivOn(k) || r.truce > G.t) continue; const n = clamp(Math.ceil(r.p / 28), 1, R.names.length), have = Z[R.zone].npcs.filter(p => p.rv === k); for (let i = have.length; i < n; i++) Z[R.zone].npcs.push({ id: 70000 + Object.keys(RIVALS).indexOf(k) * 10 + i, name: R.names[i], rv: k, cls: ['bulward', 'hexer', 'mender'][i % 3], x: rnd(120, ZW - 120), y: rnd(120, ZH - 120), tx: 800, ty: 640, wait: rnd(0, 2), face: 1 }); }
}
function rivalDay() {
  for (const k in RIVALS) {
    const R = RIVALS[k], r = G.riv[k]; if (!rivOn(k)) continue; r.wk += r.p * rnd(7, 15) * (1 + R.st * .7); r.p = clamp(r.p + rnd(-.5, 2), 10, 100); r.mood += (0 - r.mood) * .08;
    if (r.truce < G.t) { R.mats.forEach(m => { G.mk[m].s += r.p / 700; }); const mine = G.accs.filter(a => a.bot.on); if (r.mood < -35 && mine.length && Math.random() < .4) { const a = pick(mine); a.heat = Math.min(100, a.heat + 14); alog(a, `${R.n} reported you.`); pmsg(R.n, pick(['somebody told a game master about you. wonder who', 'that\'s for tuesday', 'we both know what that was about.'])); r.mood += 15; } }
  }
  if (dow() === 0) { G.lastWk = standings(); for (const k in G.riv) G.riv[k].wk = 0; const me = G.lastWk.findIndex(s => s.me) + 1; if (G.stage > 2) msg('dee', me === 1 ? 'you\'re TOP of the LowTide board this week. I printed it out and put it on my fridge' : `weekly board's up on LowTide. we're number ${me}. ${G.lastWk[0].n} is first and being unbearable`); G.wk = 0; }
}
const standings = () => [{ n: G.flags.ltReg || 'you', me: 1, v: G.wk || 0 }, ...Object.keys(RIVALS).filter(k => G.stage >= RIVALS[k].st).map(k => ({ n: RIVALS[k].n, c: RIVALS[k].crew, k, v: G.riv[k].wk }))].sort((a, b) => b.v - a.v);
// Turning in a rival works about half the time, and they always find out.
function reportRival(k) { const r = G.riv[k]; if (r.rep === dayNo()) return 'You already reported somebody today.'; r.rep = dayNo(); r.mood -= 35; if (Math.random() < .55) { r.out = G.t + rnd(1, 2.5) * DAY; r.p = Math.max(10, r.p - 14); syncRivals(); pmsg(RIVALS[k].n, pick(['someone reported us. was that you', 'very funny'])); return 'ok'; } return 'The report was read. Nothing happened, except that they heard about it.'; }
const truceCost = k => Math.round(G.riv[k].p * RIVALS[k].st * 5 * (G.riv[k].mood < -20 ? 1.6 : 1));
function truce(k, a = hand()) { const c = truceCost(k), r = G.riv[k]; if (r.truce > G.t || !payHand(a, c)) return false; G.gold -= c; r.truce = G.t + 6 * DAY; r.mood = Math.max(10, r.mood + 30); syncRivals(); pmsg(RIVALS[k].n, pick(['ok. your side of the river, my side of the river', 'A pleasure doing business.', 'fine. six days'])); addTrust(RIVALS[k].n, 6); return true; }

// ---------- deals: the good loot is in somebody's private messages ----------
function dealOf(n) {
  const r = seeded('deal' + n + dayNo()), top = Math.max(4, ...G.accs.map(lvTop)), x = r(), D = G.deals[n] = G.deals[n] && G.deals[n].d === dayNo() ? G.deals[n] : { d: dayNo(), k: 1 }; let o;
  if (x < .5) { const slot = ['w', 'a', 'h', 'b', 'c', 's', 'l', 'g', 'r', 'k'][Math.floor(r() * 10)], q = r() < .25 ? 3 : 2, w = GEAR_WORDS[slot], lv = top + 1, g = { n: `${n.replace(/_$/, '')}'s ${w[Math.floor(r() * w.length)]}`, slot, r: q, u: 'd' + n + dayNo(), lv: Math.max(1, top - 1), pow: Math.round((slot === 'a' ? 1.25 * lv + 2 : slot === 'w' ? 1.1 * lv + 1 : .9 * lv + 1) * RAR[q].m) }; o = { t: 'gear', g, n: `${g.n}, ${RAR[q].n.toLowerCase()}, ${g.pow} power`, gold: Math.round(gearValue(g) * 1.5 + 25) }; }
  else if (x < .86 || G.stage < 4) { const pool = Object.keys(ITEMS).filter(k => ITEMS[k].t !== 'gear' && !ITEMS[k].nw && k !== 'toll_seal' && ITEMS[k].p <= [6, 8, 12, 16, 30, 60, 120][G.stage]), id = pool[Math.floor(r() * pool.length)], c = Math.max(8, Math.round((90 + G.stage * 130) * (.7 + r() * .7) / ITEMS[id].p)); o = { t: 'mats', id, c, n: `${c} ${ITEMS[id].n}`, gold: Math.round(ITEMS[id].p * c * .66) }; }
  else o = { t: 'key', n: 'a clean Everdusk key, still in the box', usd: 11 };
  if (o.gold) o.gold = Math.max(5, Math.round(o.gold * D.k)); return { ...o, D };
}
function askDeal(n) { const d = dealOf(n); if (d.D.done) return pmsg(n, 'sold out. try me tomorrow'); d.D.shown = 1; pmsg(n, pick([`I've got ${d.n}. `, `today? ${d.n}. `, `don't tell anyone. ${d.n}. `]) + (d.usd ? `$${d.usd}` : `${cash(d.gold)}. I'm not doing this on here, find me in the game`)); }
function haggle(n) { const d = dealOf(n); if (d.D.done || (d.D.tries || 0) >= 2 || !d.gold) return; d.D.tries = (d.D.tries || 0) + 1; pmsg(n, 'could you do any better on that?', 1); if (Math.random() < .4 + trust(n) / 200) { d.D.k *= .82; pmsg(n, pick(['ugh. fine.', 'For you, yes.', 'ok but you never saw this price'])); } else { d.D.k *= 1.08; pmsg(n, pick(['now it costs more. see how that works', 'No.', 'lol'])); } }
function buyDeal(n, a = hand()) { const d = dealOf(n); if (d.D.done) return false; if (d.usd ? !spend(d.usd, `${n}: game key`) : !payHand(a, d.gold)) return false; if (d.gold) G.gold -= d.gold; d.D.done = 1; if (d.t === 'gear') getGear(a, d.g); if (d.t === 'mats') getItem(a, d.id, d.c); if (d.t === 'key') shipKey('dm', 30, n); addTrust(n, 4); G.flags.deals = (G.flags.deals || 0) + 1; pmsg(n, d.t === 'key' ? 'code\'s in your mail. pleasure' : 'pleasure doing business'); emit('deal', { n }); return true; }
const TIPS = [n => `${n} has something shiny today and won't say what`, n => `anyone else get a good price off ${n} just now? dm them`, n => `don't buy that at auction. ask ${n}`];

// ---------- guild supply drives ----------
const GUILDS = {
  soup: { n: 'Soup Kitchen', st: 3, by: 'Dee', d: 'Forty nice people and one tabard.', w: ['feverleaf', 'silverfin', 'alder', 'fried_fin', 'mend_draught', 'eel_pie', 'ghost_tonic'], why: ['Feeding forty people before Friday', 'Potions for people who stand in fires', 'Winter stores'] },
  snack: { n: 'Order of Snacks', st: 3, by: 'noodle', d: 'A guild about lunch.', w: ['tin_bar', 'alder', 'silverfin', 'fried_fin', 'ironbark', 'eel_pie'], why: ['Building a very long table', 'The Great Picnic', 'A second, longer table'] },
  iron: { n: 'Iron Lullaby', st: 4, by: 'Ashfall', d: 'Raiders. They count everything and thank nobody.', w: ['iron_ore', 'iron_bar', 'rough_hide', 'boar_hide', 'mend_draught', 'dusk_bar', 'veil_silk'], why: ['Armor for forty raiders', 'Repairs after last night', 'Armor for forty raiders, again'] },
  socks: { n: 'Wet Socks', st: 4, by: 'kikiB', d: 'They fish. That is all they do.', w: ['ghostcap', 'rust_eel', 'eel_pie', 'ghost_tonic', 'emberbloom', 'boar_hide'], why: ['The eel festival', 'Waterproofing', 'Nobody will say what it\'s for'] },
  hour: { n: 'Golden Hour', st: 5, by: 'the treasurer', d: 'The biggest guild on the realm. The treasurer pays in dollars and asks for no receipts.', cash: 1.8, w: ['iron_bar', 'boar_hide', 'dusk_ore', 'dusk_bar', 'veil_silk', 'ghost_tonic', 'ember_elixir', 'star_bar'], why: ['First to the bottom of the Candle', 'Two hundred potions a night', 'Gearing the second team'] },
  bus: { n: 'The Night Bus', st: 5, by: 'moonpie77', d: 'Everyone in it works nights.', w: ['dusk_ore', 'veil_silk', 'emberbloom', 'ghost_tonic', 'ember_elixir', 'drowned_sigil'], why: ['Lamps for the Veilwood road', 'Something to do until morning'] },
};
const DRIVE_V = [0, 0, 0, 480, 1500, 4000, 11000], repWord = r => r >= 70 ? 'Their only supplier' : r >= 35 ? 'Trusted' : r >= 10 ? 'Known' : 'New';
function newDrive(k) {
  const g = GUILDS[k], s = G.sup[k], V = DRIVE_V[stg()] * (1 + s.rep / 120) * rnd(.8, 1.2), cap = [0, 0, 0, 12, 30, 60, 130][stg()], src = i => { const n = gatherNode(i); return !n || zoneOpen(zoneWith('nodes', n)); };
  const L = g.w.filter(i => ITEMS[i].p <= cap && src(i) && !(i === 'star_bar' && !zoneOpen('stair')) && !(i === 'drowned_sigil' && !zoneOpen('stair'))).sort(() => Math.random() - .5).slice(0, 3), need = {}, share = V / L.length;
  L.forEach(i => { const n = share * rnd(.75, 1.25) / ITEMS[i].p; need[i] = Math.max(2, n > 40 ? Math.round(n / 10) * 10 : Math.round(n)); }); const val = L.reduce((q, i) => q + need[i] * ITEMS[i].p, 0);
  s.d = { why: pick(g.why), need, got: {}, riv: {}, val, usd: Math.max(5, Math.round(val * .034 * (g.cash || 1))), due: G.t + ri(5, 8) * DAY };
}
function openGuilds() { for (const k in GUILDS) if (stg() >= GUILDS[k].st && !G.sup[k]) { G.sup[k] = { rep: 0, done: 0, wait: 0 }; newDrive(k); if (k !== 'soup') mail(`${GUILDS[k].by}, ${GUILDS[k].n}`, 'We hear you can get things', `${GUILDS[k].d} We're running a supply drive: ${G.sup[k].d.why.toLowerCase()}. It's up on the Guild Board in Lowmere. We pay 30% over the usual price on delivery, and $${G.sup[k].d.usd} when it's full. Other people have been asked too, so be quick.`); } }
const driveLeft = (d, i) => Math.max(0, d.need[i] - (d.got[i] || 0) - (d.riv[i] || 0)), driveFull = d => Object.keys(d.need).every(i => !driveLeft(d, i)), canSupply = k => G.sup[k] && G.sup[k].d && Object.keys(G.sup[k].d.need).some(i => driveLeft(G.sup[k].d, i) && onHand(i));
const drivePay = k => G.sup[k].rep >= 70 ? 1.5 : 1.3;
function deliver(k, a = hand()) {
  const s = G.sup[k], d = s && s.d; if (!d) return 0; let pay = 0;
  for (const i in d.need) { const n = Math.min(driveLeft(d, i), a ? a.bag[i] || 0 : 0); if (!n) continue; if ((a.bag[i] -= n) <= 0) delete a.bag[i]; d.got[i] = (d.got[i] || 0) + n; pay += n * ITEMS[i].p * drivePay(k); }
  if (!pay) return 0; pay = Math.round(pay); getGold(a, pay); G.stats.gold += pay; G.wk = (G.wk || 0) + pay; G.econ = Math.min(100, G.econ + .3); G.flags.supplied = (G.flags.supplied || 0) + 1; if (driveFull(d)) finishDrive(k); emit('supply', { k, pay }); return pay;
}
function finishDrive(k) {
  const s = G.sup[k], d = s.d, mine = Object.keys(d.got).reduce((q, i) => q + d.got[i] * ITEMS[i].p, 0) / d.val, u = Math.round(d.usd * Math.min(1, mine)); if (u > 0) G.pending.push({ at: G.t + 240, usd: u, why: `${GUILDS[k].n}: supply drive` });
  s.rep = clamp(s.rep + Math.round(18 * mine), 0, 100); s.d = null; s.wait = G.t + rnd(.4, 1) * DAY; if (mine > .3) { s.done++; G.flags.drives = (G.flags.drives || 0) + 1; if (k === 'soup') G.flags.soup = (G.flags.soup || 0) + 1; (GUILD_OF[GUILDS[k].n] || []).forEach(n => addRel(n, 10)); } emit('drive', { k, mine, u });
}
function driveHour() {
  for (const k in G.sup) { const s = G.sup[k], d = s.d; if (!d) { if (G.t > s.wait) newDrive(k); continue; } if (G.t > d.due) { if (Object.values(d.got).some(n => n)) finishDrive(k); else { s.d = null; s.wait = G.t + 300; } continue; }
    if (s.rep < 70 && Math.random() < .1) { const L = Object.keys(d.need).filter(i => driveLeft(d, i)), i = pick(L), rk = Object.keys(RIVALS).find(r => rivOn(r) && G.riv[r].truce < G.t && RIVALS[r].mats.includes(i)); if (rk) { const n = Math.min(driveLeft(d, i), Math.ceil(d.need[i] * rnd(.02, .07))); d.riv[i] = (d.riv[i] || 0) + n; G.riv[rk].wk += n * ITEMS[i].p; d.by = RIVALS[rk].n; if (driveFull(d)) finishDrive(k); } } }
}

// ---------- your own posts ----------
const FLOOD = 180, myPost = id => G.mine.find(p => p.id === id);
function nextLead(by) { const k = Object.keys(MODULES).find(k => openMod(k) && !MODULES[k].dr && !G.know[k] && !G.mods[k] && (MODULES[k].req || []).every(q => G.mods[q])); if (!k) return null; const o = OFFERS.find(o => o.gives.includes(k)); return o ? bwOn(k) && o.who !== by ? 'read the bot watch board on the lanternlight fan site. they saw one do it and wrote the whole thing down' : o.who === by ? 'I have that. I\'m not putting it up here, send me a dm' : `${o.who} has that and won't post it. send a dm` : whereabouts(k); }
// ---------- state, clock ----------
function sceneInit() {
  const o = G, old = o.stage === undefined; if (old) { const m = o.mods; o.stage = m.combat ? (o.accs.filter(a => !a.banned).length > 1 ? 5 : 4) : m.refine || m.sell || m.path1 || m.chain2 ? 3 : m.gather || o.dw === 2 ? 2 : o.dw === 1 ? 1 : 0; o.goal = 0; if (o.stage >= 3) m.herbs = 1; o.flags.stKills = o.stats.kills; o.flags.stMined = got(['tin_ore', 'iron_ore']); o.flags['stT' + o.stage] = o.t; }
  if (o.dl) o.dl = o.dl.filter(d => d.id !== 'epatch'); for (const q of ['files', 'inst']) if (o[q]) delete o[q].epatch; if (o.trash) o.trash = o.trash.filter(t => t.k !== 'f:epatch'); o.speed = 1; o.riv = o.riv || {}; o.sup = o.sup || {}; o.mine = o.mine || []; o.re = o.re || {}; o.deals = o.deals || {}; o.stale = o.stale || {}; o.struck = o.struck || {}; o.wk = o.wk || 0; for (const k in RIVALS) if (!o.riv[k]) o.riv[k] = { p: RIVALS[k].p, wk: 0, mood: 0, out: 0, truce: 0 }; if (o.flags.vance === 'ally') o.riv.vance.truce = 1e9;
  for (const a of o.accs) { a.cds = a.cds || {}; if (old) { a.order = null; } } openGuilds(); syncRivals();
}
const ownSince = n => (G.flags.ownH || 0) - (G.flags['ohT' + n] || 0);
function sceneHour(h) { if (has('gather')) { if (G.flags.ownbot && !G.flags.ownT) G.flags.ownT = G.t; if (G.accs.some(a => a.online && a.bot.on)) G.flags.ownH = (G.flags.ownH || 0) + 1; } strikeHour(); driveHour(); postHour(); syncRivals(); if (h % 5 === 0 && G.stage >= 2) { const n = pick(Object.keys(BOTTERS).filter(b => metBotter(b) && online(b))); if (n) chat('#lowtide', pick(['tinfoil', 'Nyx', 'eelmother', 'Hollis'].filter(x => x !== n)), pick(TIPS)(n)); } }
listeners.push((t, d) => {
  if (!G || !G.riv) return; if (t === 'deposit') G.wk = (G.wk || 0) + d.v; if (t === 'day') rivalDay(); if (t === 'patch') { retrain(); syncRivals(); }
  if (t === 'module' && G.stale[d.id]) { delete G.stale[d.id]; if (G.leakd) delete G.leakd[d.id]; }
  const A1 = { warned: ['A warning about your account', 'Something about how this account is played looks automatic to us. Please play the game yourself. We won\'t warn you again.'], suspended: ['Your account is suspended', 'This account broke our rule on unattended play. You can log in again when the suspension ends.'], banned: ['Your account is closed', 'This account was closed for unauthorized automation. This decision is final. We hope you go outside.'] }[t]; if (A1) mail('Lanternworks Accounts', A1[0], A1[1], t === 'banned' ? null : ['Contact support', 'www.everdusk-online.com/support'], { acct: d.a.user, rows: [['Character', `${d.a.name}, level ${d.a.lvl}`], ['Action', { warned: 'Warning', suspended: `Suspended until ${clock(d.a.susp)}`, banned: 'Closed permanently' }[t]], ['Rule', '4.2, unattended play']] });
});

// ---------- what Dee says about it ----------
const allIn = () => G.accs.filter(a => a.online && a.bot.on).length;
BEATS.push(
  { id: 'st2', from: 'dee', when: () => G.flags.dwBroke && G.stage < 2, lines: ['ok it\'s dead. grubb\'s bot is dead', 'here\'s a thought and you can say no. you fixed printers for six years. a printer is a robot that hates you. how different can this be', 'what if we just... made our own'], fire: () => setStage(2),
    opts: [{ t: 'We?', re: ['I\'ll do the talking and the selling. you do the computer. it\'s a heist movie but boring', 'step one: find out how the old one worked. somebody on that forum must have taken it apart'] }, { t: 'I was already looking for a compiler.', re: ['of COURSE you were', 'start with rocks. just rocks. see what the old one did on LowTide and copy its homework'] }] },
  { id: 'zugmeet', from: 'dee', when: () => G.stage >= 2 && G.flags.ownbot, lines: ['there\'s three characters called zugzug in Hollow Fields and they are all on OUR vein', 'I don\'t think we\'re the only ones doing this'], opts: [{ t: 'Can you talk to them?', re: ['I said hello and one of them walked into a fence', 'whoever runs them is on LowTide. you can message people there. or report them, but they\'ll know it was you'] }, { t: 'There\'s enough tin for everyone.', re: ['there is SO not'] }] },
  { id: 'st3', from: 'dee', when: () => G.stage === 2 && has('gather') && !G.strike && (G.struck.timer || (has('heatmon') && ownSince(2) >= 40)), lines: () => [G.struck.timer ? 'ok so here\'s where we are. the bot works. they patched it, we fixed it, we\'re back' : 'ok so here\'s where we are. the bot works. it just... works. he\'s been at it all day', 'problem: everybody mines tin. the price is in the toilet', 'I asked around my guild. people need herbs, wood and fish and nobody can be bothered. what do we teach it first?'], fire: () => setStage(3),
    opts: [['Herbs. Potions always sell.', 'feverleaf', 'feverleaf it is. the healers will name a child after you'], ['Wood. It just stands there.', 'alder', 'trees! famously slow! I love it'], ['Fish.', 'silverfin', 'the Order of Snacks is going to lose its mind']].map(([t, i, r]) => ({ t, do: () => { G.mk[i].tr = 1.7; G.mk[i].base = 1.35; }, re: [r, 'I told people we\'d have some soon so the price is already going up. same loop, different targets. LowTide\'s talking about it'] })) },
  { id: 'drive1', from: 'dee', when: () => G.stage >= 3 && G.sup.soup && G.t - (G.flags.stT3 || 0) > 200, lines: ['BUSINESS IDEA', 'every guild on this server runs supply drives and they are always short. hundreds of whatever. they pay over the odds and there\'s real money when it\'s full', 'Soup Kitchen\'s is on the Guild Board in Lowmere. I run that one so I\'ll be nice to you'], opts: [{ t: 'How big do these get?', re: ['Golden Hour goes through two hundred potions a NIGHT', 'we are not ready for Golden Hour. but we could be'] }] },
  { id: 'siltmeet', from: 'dee', when: () => G.stage >= 3 && has('herbs') && G.t - (G.flags.stT3 || 0) > DAY, lines: ['somebody called Silt is selling feverleaf one gold under us. every time. I drop it, they drop it', 'they sent me a CARD. "wishing you a pleasant quarter"'], opts: [{ t: 'Offer them a truce.', re: ['you\'ll have to dm them yourself. I get too angry'] }, { t: 'Then we sell what they can\'t make.', re: ['bars. potions. ooh, you mean like a company', 'look up smelting. it\'s all on the forum'] }] },
  { id: 'st4', from: 'dee', when: () => G.stage === 3 && !G.strike && (has('refine') || has('sell')) && (G.struck.trail || (has('herbs') && ownSince(3) >= 90)), lines: ['our little guy does rocks, herbs, trees, fish. he\'s a farmhand', 'but Iron Lullaby just asked me for hides and you can\'t pick a hide off a bush', 'I think it\'s time he learned to fight'], fire: () => setStage(4),
    opts: [{ t: 'Rats first. Small ones.', re: ['a sensible person. who are you', 'look for a combat loop. and please make it eat something when it\'s hurt'] }, { t: 'Straight to the boars.', re: ['he\'s going to die so many times', 'find a combat loop on LowTide. he\'ll need food too. and Nyx has something that does QUESTS, but you\'d have to ask nicely'] }] },
  { id: 'pikemeet', from: 'dee', when: () => G.stage >= 4 && G.t - (G.flags.stT4 || 0) > DAY, lines: ['the DARKPIKE EMPIRE is one kid. I looked him up. he has a home page about lizards', 'he\'s got three bots in the gorge and he\'s BETTER than us at iron'], opts: [{ t: 'Message him. He might trade.', re: ['do it after 3. he has school'] }, { t: 'We are not losing to a child.', re: ['we are currently losing to a child'] }] },
  { id: 'st5', from: 'dee', when: () => G.stage === 4 && !G.strike && G.patch >= 1 && (G.struck.ask || (has('combat') && ownSince(4) >= 110)), lines: ['I did the sums on a napkin. one character can\'t be in four places', 'but four characters can', 'I\'ve got sixty dollars I was going to spend on a sensible coat. do you want it for the computer?'], fire: () => setStage(5),
    opts: [{ t: 'Yes. I\'ll pay you back.', do: () => { money(60, 'Dee: not a coat'); G.flags.deeOwed = 60; bump('dee', 1); }, re: ['you\'d better. it was a nice coat', 'you need more memory, another key and another account. then we\'re a CREW'] }, { t: 'Buy the coat, Dee.', do: () => bump('dee', 2), re: ['ok. thank you. it\'s green', 'you\'ll still need parts and a second key though. PartsBarn first'] }] },
  { id: 'payback', from: 'dee', when: () => G.flags.deeOwed && funds() > 260, lines: ['so it\'s getting cold'], opts: [{ t: 'Send Dee $60 for the coat.', if: () => funds() >= 60, do: () => { spend(60, 'Dee: a coat'); G.flags.deeOwed = 0; bump('dee', 2); }, re: ['GREEN COAT GREEN COAT', 'I look like a very expensive tree'] }, { t: 'Soon, I promise.', do: () => reopen('payback', 4), re: ['mm hm'] }] },
  { id: 'hourmeet', from: 'dee', when: () => G.stage >= 5 && G.flags.drives >= 2, lines: ['Golden Hour wrote to us. GOLDEN HOUR', 'their treasurer pays in dollars. he said "discretion" twice in one message', 'if we fill those drives week after week we don\'t need anybody else'], opts: [{ t: 'Then we need more hands.', re: ['more hands, and somebody to carry it all. look for a courier thing so you don\'t have to click deliver all night'] }] },
  { id: 'st6', from: 'dee', when: () => G.stage === 5 && G.struck.ledger && allIn() >= 3, lines: ['I just stood in Lowmere and watched ours walk past. one after another. they didn\'t know each other', 'do you realise we feed half the guilds on this server', 'this isn\'t a crew any more. what is it'], fire: () => setStage(6),
    opts: [{ t: 'An empire.', re: ['I was going to say "a problem" but ok, EMPIRE', 'then there\'s only one person above us, and he works out of a carpet warehouse'] }, { t: 'A lot of tin.', re: ['you\'re so bad at this. it\'s an EMPIRE', 'Vance is going to notice. so are they'] }] },
  { id: 'patchtalk', from: 'dee', when: () => G.stage >= 4 && Object.keys(G.stale).length && G.patch >= 2, lines: ['do you ever think about whoever is on the other end of this', 'they patch it, you fix it, they patch it. you\'re basically pen pals'], opts: [{ t: 'I think they\'re good at it.', do: () => bump('oriel', 1), re: ['you LIKE them'] }, { t: 'I think they should sleep.', re: ['you first'] }] },
);
// Asking Dee what to do always works.
function deeHelp(txt) {
  if (txt) msg('dee', txt, 1); const g = curGoal() || {}, l = (txt || '').toLowerCase(); if (txt && !/what|next|help|stuck|how|\?/.test(l)) return msg('dee', /thank|ty\b/.test(l) ? 'any time. you\'re my favorite criminal' : /love|miss/.test(l) ? 'aw. ok now go mine something' : pick(['ha', 'I\'m at work but yes', 'tell me everything later', 'ok but have you eaten']));
  const st = Object.keys(G.stale || {})[0]; if (st) return msg('dee', `retune ${MODULES[st].n} in Tinkerbox first. they've seen through it`); msg('dee', g.t ? `ok so I think: ${g.t[0].toLowerCase()}${g.t.slice(1)}.${g.h ? ' ' + g.h : ''}` : 'honestly? we\'re doing great. keep going');
}
