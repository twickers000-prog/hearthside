// Idle Hands - skill trees, quests, and the other people who play Everdusk. No DOM.

// ---------- skill trees ----------
// fx values are per rank. Row n opens after n*3 points in that tree. One capstone each.
const TREES = {
  wall: { n: 'Wall', cls: 'bulward', d: 'Stand in front.', nodes: [['Thick Hide', 0, 5, { hp: .04 }, '+4% health'], ['Set Feet', 0, 5, { arm: .06 }, '+6% armor'], ['Second Wind', 1, 3, { regen: .3 }, '+30% recovery'], ['Long Breath', 1, 3, { cd: .08 }, 'Brace is ready 8% sooner'], ['Unmoved', 3, 1, { cap_unmoved: 1 }, 'Brace also heals a quarter of your health']] },
  point: { n: 'Point', cls: 'bulward', d: 'Get it over with.', nodes: [['Sharp Edge', 0, 5, { atk: .03 }, '+3% damage'], ['Quick Hands', 0, 5, { haste: .03 }, 'Swing 3% faster'], ['Long Pike', 1, 3, { range: 8 }, '+8 reach'], ['Hunter\'s Due', 1, 3, { gold: .1 }, '+10% gold from kills'], ['Run Through', 3, 1, { cap_through: 1 }, 'Every fourth hit lands double']] },
  rot: { n: 'Rot', cls: 'hexer', d: 'One very large spell.', nodes: [['Bitter Words', 0, 5, { atk: .03 }, '+3% damage'], ['Deeper Rot', 0, 5, { abp: .08 }, 'Withering Bolt hits 8% harder'], ['Short Temper', 1, 3, { cd: .08 }, 'Withering Bolt is ready 8% sooner'], ['Weak Point', 1, 3, { crit: .04 }, '+4% critical chance'], ['Echo', 3, 1, { cap_echo: 1 }, 'Withering Bolt strikes twice, the second time for half']] },
  veil: { n: 'Veil', cls: 'hexer', d: 'Live long enough to cast it.', nodes: [['Thin Shroud', 0, 5, { hp: .05 }, '+5% health'], ['Sip', 0, 5, { leech: .02 }, 'Heal for 2% of damage dealt'], ['Far Sight', 1, 3, { range: 10 }, '+10 range'], ['Quick Tongue', 1, 3, { haste: .04 }, 'Cast 4% faster'], ['Last Lamp', 3, 1, { cap_lamp: 1 }, 'Once every two minutes, a killing blow leaves you at a third of your health']] },
  hearth: { n: 'Hearth', cls: 'mender', d: 'Everyone goes home.', nodes: [['Warm Hands', 0, 5, { abp: .06 }, 'Kindle heals 6% more'], ['Stout', 0, 5, { hp: .04 }, '+4% health'], ['Bank the Fire', 1, 3, { cd: .08 }, 'Kindle is ready 8% sooner'], ['Embers', 1, 3, { regen: .4 }, '+40% recovery'], ['Shared Roof', 3, 1, { cap_roof: 1 }, 'Kindle halves damage to everyone it heals for 4 s']] },
  spark: { n: 'Spark', cls: 'mender', d: 'Fire does other things too.', nodes: [['Kindling', 0, 5, { atk: .04 }, '+4% damage'], ['Flare', 0, 5, { crit: .03 }, '+3% critical chance'], ['Cauterize', 1, 3, { leech: .03 }, 'Heal for 3% of damage dealt'], ['Draft', 1, 3, { haste: .04 }, 'Attack 4% faster'], ['Backdraft', 3, 1, { cap_back: 1 }, 'Kindle also burns your target for double damage']] },
  trades: { n: 'Trades', d: 'Earn an honest living.', nodes: [['Steady Hands', 0, 5, { gather: .04 }, 'Gather 4% faster'], ['Good Eye', 0, 5, { yield: .04 }, '+4% chance of extra materials'], ['Thrift', 1, 3, { thrift: .04 }, '4% chance to craft without using materials'], ['Apprentice', 1, 3, { learn: .15 }, 'Trade skills rise 15% faster'], ['Second Bag', 3, 1, { bag: 6 }, '+6 bag spaces']] },
  road: { n: 'Road', d: 'Get there first.', nodes: [['Good Boots', 0, 5, { move: .03 }, 'Walk 3% faster'], ['Attentive', 0, 5, { xp: .03 }, '+3% experience'], ['Magpie', 1, 3, { luck: .15 }, '15% more gear drops'], ['Traveller\'s Rest', 1, 3, { regen: .3 }, '+30% recovery'], ['Homeward', 3, 1, { cap_home: 1 }, 'Go home at once']] },
};
const treesFor = a => Object.keys(TREES).filter(k => !TREES[k].cls || TREES[k].cls === a.cls).sort((p, q) => !TREES[p].cls - !TREES[q].cls);
const treePts = (a, t) => TREES[t].nodes.reduce((s, n, i) => s + (a.tal[t + i] || 0), 0);
const ptsLeft = a => a.lvl - 1 - Object.values(a.tal).reduce((s, n) => s + n, 0);
let canLearn = (a, t, i) => { const n = TREES[t].nodes[i]; return ptsLeft(a) > 0 && (a.tal[t + i] || 0) < n[2] && treePts(a, t) >= n[1] * 3; };
function learn(a, t, i) { if (!canLearn(a, t, i)) return false; a.tal[t + i] = (a.tal[t + i] || 0) + 1; retally(a); emit('learned', { a }); return true; }
function retally(a) { a.bon = {}; for (const t of treesFor(a)) TREES[t].nodes.forEach((n, i) => { const r = a.tal[t + i] || 0; if (r) for (const k in n[3]) a.bon[k] = (a.bon[k] || 0) + n[3][k] * r; }); }
const respecCost = a => a.lvl * 12;
function respec(a) { if (a.gold < respecCost(a)) return false; a.gold -= respecCost(a); a.tal = {}; retally(a); a.hp = Math.min(a.hp, maxHp(a)); return true; }
// A bot fills its favorite tree first, then spreads out.
function autoLearn(a) { const f = a.bot.build && treesFor(a).includes(a.bot.build) ? a.bot.build : treesFor(a)[0]; for (const t of [f, 'trades', 'road', ...treesFor(a)]) for (let i = TREES[t].nodes.length - 1; i >= 0; i--) while (canLearn(a, t, i)) learn(a, t, i); }

// ---------- quests ----------
const QUESTS = {
  lamp: { n: 'Oil for the Lamps', z: 'town', by: 'Lamplighter Osk', lv: 1, g: ['get', 'feverleaf', 6], t: 'Feverleaf burns blue and keeps the moths off. I need six before dark, and it is always nearly dark.', e: 'Blue as anything. Thank you.', xp: 60, gold: 12 },
  rats: { n: 'Something in the Barley', z: 'fields', by: 'Farmer Dunn', lv: 1, g: ['kill', 'rat', 8], t: 'The rats have started leaving me notes. Eight fewer of them would do.', e: 'The notes have stopped. I sort of miss them.', xp: 90, gold: 15 },
  crows: { n: 'They Used to Stand Still', z: 'fields', by: 'Farmer Dunn', lv: 3, req: 'rats', g: ['kill', 'crow', 8], t: 'I made those scarecrows. I gave them my old coats. I would like my coats back.', e: 'This one still has a button from my wedding.', xp: 240, gold: 30, gear: 5 },
  fish: { n: 'A Quiet Supper', z: 'town', by: 'Widow Tarn', lv: 2, g: ['get', 'silverfin', 8], t: 'He used to bring me eight silverfin every Friday. The river still has them.', e: 'Eight. He would have brought seven and lied.', xp: 130, gold: 25 },
  road: { n: 'The Road North', z: 'town', by: 'Captain Ferrin', lv: 5, req: 'rats', g: ['go', 'gorge', 1], t: 'Walk to Rustwater Gorge and see whether the bridge is still there. Don\'t cross it.', e: 'Still there? Good. That was all I wanted.', xp: 300, gold: 40 },
  boars: { n: 'Bad Neighbors', z: 'gorge', by: 'Prospector Ysolde', lv: 6, g: ['kill', 'boar', 10], t: 'They sleep in the mine. They snore in the mine. I have not slept since spring.', e: 'Listen to that. Nothing.', xp: 620, gold: 60 },
  iron: { n: 'Honest Weight', z: 'gorge', by: 'Prospector Ysolde', lv: 7, req: 'boars', g: ['get', 'iron_ore', 16], t: 'The company says there is no iron left in this gorge. Bring me sixteen pieces of no iron.', e: 'I am going to put this on their desk.', xp: 700, gold: 90, gear: 9 },
  bandits: { n: 'Toll on the Road', z: 'gorge', by: 'Prospector Ysolde', lv: 9, req: 'iron', g: ['kill', 'bandit', 12], t: 'They charge a copper to pass and a silver to come back. Close the business.', e: 'One of them was my cousin. Don\'t worry about it.', xp: 1400, gold: 130 },
  toll: { n: 'The Tollkeeper', z: 'gorge', by: 'Prospector Ysolde', lv: 12, req: 'bandits', g: ['kill', 'toll', 1], t: 'They were only collecting for him. He has a vault under the rock and he has never once given change. Bring friends.', e: 'He was a man, once. He ran a ferry. Take this.', xp: 4200, gold: 400, gear: 17 },
  mail: { n: 'Undelivered', z: 'town', by: 'Captain Ferrin', lv: 13, req: 'road', g: ['go', 'veil', 1], t: 'We have a sack of letters for people in the Veilwood. Nobody lives in the Veilwood. Go and look.', e: 'They read them? All of them? Then I suppose they were delivered.', xp: 1500, gold: 120 },
  wolves: { n: 'The Pack', z: 'veil', by: 'Sister Ambry', lv: 14, g: ['kill', 'wolf', 12], t: 'The wolves used to be afraid of the light. Now they come and sit in it.', e: 'They looked happy, didn\'t they. That is the worst part.', xp: 2100, gold: 190 },
  cult: { n: 'What They Were Singing', z: 'veil', by: 'Sister Ambry', lv: 17, req: 'wolves', g: ['kill', 'cultist', 14], t: 'It is a lullaby. I know the words. I should not know the words.', e: 'It has stopped. I can still hear where it was.', xp: 3600, gold: 280, gear: 20 },
  ember: { n: 'Keep It Warm', z: 'veil', by: 'Sister Ambry', lv: 18, req: 'cult', g: ['get', 'emberbloom', 18], t: 'An emberbloom in the hand is as good as a hearth. I have eighteen beds.', e: 'They will sleep tonight. So will I.', xp: 3300, gold: 320 },
  knights: { n: 'The Relief Column', z: 'stair', by: 'Quartermaster Bell', lv: 22, g: ['kill', 'knight', 14], t: 'We sent forty knights down these stairs. They are still down there, still following orders. Relieve them.', e: 'Fourteen. I will write to their families again.', xp: 6400, gold: 520, gear: 25 },
  sigils: { n: 'Names', z: 'stair', by: 'Quartermaster Bell', lv: 24, req: 'knights', g: ['get', 'drowned_sigil', 12], t: 'Each one has a name on the back. I want the names.', e: 'This one owed me money. Rest easy, Harl.', xp: 7600, gold: 680 },
  tallow: { n: 'The Candle Below', z: 'stair', by: 'Quartermaster Bell', lv: 26, req: 'sigils', g: ['kill', 'wick', 1], t: 'At the bottom there is a woman making candles. You will know what from. Put her out.', e: 'It is dark down there now. Good dark. The ordinary kind.', xp: 16000, gold: 1500, gear: 32 },
};
Object.assign(QUESTS, {
  // the castle in Lowmere
  keep1: { n: 'Wipe Your Feet', z: 'town', by: 'Steward Coyle', lv: 3, g: ['get', 'alder', 12], t: 'Welcome to Lanternhold. The Queen is not receiving. The Queen has not received since the spring before last. In the meantime the west stair has rotted through, so: twelve lengths of alder, and mind the west stair.', e: 'Good, straight wood. She would thank you herself, if she did that.', xp: 260, gold: 45 },
  keep2: { n: 'The Queen\'s Supper', z: 'town', by: 'Steward Coyle', lv: 6, req: 'keep1', g: ['get', 'silverfin', 14], t: 'A tray goes up every night and comes down empty every morning. Somebody up there likes fish. Fourteen silverfin, and I would rather you did not ask me who.', e: 'I shall carry it up myself. I leave it outside the door. I always hear it open.', xp: 620, gold: 90, gear: 8 },
  keep3: { n: 'Forty Went Down', z: 'town', by: 'Steward Coyle', lv: 21, req: 'keep2', g: ['kill', 'knight', 12], t: 'Forty knights rode out of this gate to see what was under The Sunken Stair. We held forty suppers. They are still down there, and they still wear our colors. Bring twelve of them some rest.', e: 'Twelve. I have taken twelve chairs away from the long table. It looks no emptier.', xp: 3600, gold: 340, gear: 19 },
  keep4: { n: 'The Lamp in the Tower', z: 'town', by: 'Steward Coyle', lv: 22, req: 'keep3', g: ['get', 'emberbloom', 14], t: 'You will have seen the window. It is the one light in the city that no lamplighter tends. I went up last night to trim it. There is no lamp in that room. Fourteen emberbloom, please. I should like to have one of our own.', e: 'There. Now there are two lights up there, and I know where one of them came from.', xp: 5400, gold: 460, gear: 23 },

  nets: { n: 'Knots', z: 'shore', by: 'Netmaker Ivo', lv: 3, g: ['kill', 'brine', 8], t: 'They get in the nets and then they are the nets. Eight fewer, please, before the tide.', e: 'I found one in my hat. I let it off.', xp: 210, gold: 28 },
  wreck: { n: 'Lights on the Strand', z: 'shore', by: 'Netmaker Ivo', lv: 5, req: 'nets', g: ['kill', 'wrecker', 8], t: 'They hang a lamp where the harbor isn\'t. Ships are very trusting.', e: 'Dark tonight. The good sort.', xp: 420, gold: 55, gear: 7 },
  cider: { n: 'First Pressing', z: 'orchard', by: 'Nan Colley', lv: 4, g: ['kill', 'pig', 8], t: 'They eat the apples off the ground and then they sing. I can stand one or the other.', e: 'Have a jug. Have two. It is not a gift, I am running out of jugs.', xp: 300, gold: 40 },
  choir: { n: 'Evensong', z: 'fen', by: 'Reedcutter Maud', lv: 10, g: ['kill', 'bogcap', 10], t: 'The caps sing at dusk. Last week they learned my name.', e: 'Quiet. I nearly miss being asked for.', xp: 1100, gold: 110 },
  reeds: { n: 'Something Under the Reeds', z: 'fen', by: 'Reedcutter Maud', lv: 12, req: 'choir', g: ['kill', 'lurker', 10], t: 'I cut the reeds on Monday. On Tuesday something put them back.', e: 'They were only being tidy. Well. It is done now.', xp: 1700, gold: 150, gear: 15 },
  beacon: { n: 'Keep the Beacon', z: 'moor', by: 'Beaconkeeper Rusk', lv: 18, g: ['kill', 'hound', 12], t: 'They come up to the fire at night and look at it like they used to own one.', e: 'They kept their distance tonight. One of them bowed.', xp: 3500, gold: 280 },
  weather: { n: 'A Change in the Weather', z: 'moor', by: 'Beaconkeeper Rusk', lv: 20, req: 'beacon', g: ['kill', 'giant', 10], t: 'When they argue it rains in Lowmere. They have been arguing since April.', e: 'Look at that. Blue. I had forgotten it did that.', xp: 5200, gold: 420, gear: 23 },
});
const GIVERS = { 'Netmaker Ivo': ['shore', 1320, 516], 'Nan Colley': ['orchard', 1000, 516], 'Reedcutter Maud': ['fen', 1130, 512], 'Beaconkeeper Rusk': ['moor', 314, 520], 'Lamplighter Osk': ['town', 1208, 838], 'Widow Tarn': ['town', 670, 768], 'Captain Ferrin': ['town', 1400, 574], 'Steward Coyle': ['town', 1288, 398], 'Farmer Dunn': ['fields', 420, 512], 'Prospector Ysolde': ['gorge', 330, 690], 'Sister Ambry': ['veil', 330, 512], 'Quartermaster Bell': ['stair', 300, 690], 'Collier Etta': ['kiln', 640, 516], 'Ferryman Lusk': ['mere', 1130, 512], 'Chaplain Ode': ['waste', 400, 516], 'Bounty Clerk Penna': ['town', 1100, 664], 'Sandmaster Grole': ['town', 1880, 566],
  'Scout Ilsa': ['frost', 700, 516], 'Captain Bask': ['isles', 420, 516], 'Warden Holt': ['hold', 1180, 566], 'Lampwright Sive': ['merrow', 1186, 766] };
// Whoever is behind a counter or on a throne in the other two kingdoms: [the building, across from the middle, out from the back wall, what they do there]
const COURT = { 'Queen Brisa': ['hold_keep', 34, 46], 'Orla Tally': ['hold_bank', 0, 66, 'vault'], 'Garrick Stone': ['hold_forge', 46, 72, 'forge'], 'Hesk\'s Sister': ['hold_ah', 22, 62, 'ah'], 'Namekeeper Dorn': ['hold_church', 44, 66], 'Duchess Wen': ['merrow_keep', 34, 46], 'Clerk Pim': ['merrow_bank', 0, 66, 'vault'], 'Dot Harrow': ['merrow_forge', 46, 72, 'forge'], 'Loud Perrin': ['merrow_ah', 22, 62, 'ah'] };
for (const w in COURT) { const [id, x, y] = COURT[w], h = HOME[id]; GIVERS[w] = [h.z, h.rm.x + x, h.rm.y0 + y]; }
const TITLES = { 'Netmaker Ivo': 'Fisherman', 'Nan Colley': 'Orchard Keeper', 'Reedcutter Maud': 'Fen Guide', 'Beaconkeeper Rusk': 'Keeper of the Beacon', 'Lamplighter Osk': 'Lamps & Oil', 'Widow Tarn': 'Odd Jobs', 'Captain Ferrin': 'City Watch', 'Steward Coyle': 'Castle Steward', 'Farmer Dunn': 'Farmer', 'Prospector Ysolde': 'Mining Guide', 'Sister Ambry': 'Order of the Wick', 'Quartermaster Bell': 'Expedition Supplies', 'Collier Etta': 'Charcoal Burner', 'Ferryman Lusk': 'Ferryman', 'Chaplain Ode': 'Pilgrim\'s Chaplain', 'Bounty Clerk Penna': 'Daily Bounties', 'Sandmaster Grole': 'Duelling Master', 'Scout Ilsa': 'Hearnhold Scout', 'Captain Bask': 'Harbor Watch', 'Warden Holt': 'Gate Warden', 'Lampwright Sive': 'Lamps & Bridges', 'Queen Brisa': 'Queen of Hearnhold', 'Orla Tally': 'Banker', 'Garrick Stone': 'Blacksmith', 'Hesk\'s Sister': 'Auctioneer', 'Namekeeper Dorn': 'Keeper of Names', 'Duchess Wen': 'Duchess of Merrowby', 'Clerk Pim': 'Banker', 'Dot Harrow': 'Blacksmith', 'Loud Perrin': 'Auctioneer' };
for (const w in INNS) { const h = HOME['inn_' + INNS[w][1]]; GIVERS[w] = [INNS[w][1], h.rm.x - 18, h.rm.y0 + 66]; TITLES[w] = 'Innkeeper'; }
const giverDay = n => { const g = GIVERS[n]; return { x: g[1], y: g[2] }; };
// After dark whoever has a home to go to goes there. You can still knock.
const GNIGHT = { 'Widow Tarn': 't8', 'Steward Coyle': 'keep', 'Bounty Clerk Penna': 'reg', 'Sandmaster Grole': 'kitchen', 'Farmer Dunn': 'fhouse', 'Nan Colley': 'ohouse', 'Collier Etta': 'khouse', 'Prospector Ysolde': 'inn_gorge', 'Reedcutter Maud': 'inn_fen', 'Sister Ambry': 'inn_veil', 'Chaplain Ode': 'inn_waste' }, lateNow = () => { const h = hourOf(); return h >= 21 || h < 6; }, gnAt = {};
const giverPos = n => { const b = GNIGHT[n], h = b && G && lateNow() && HOME[b]; return h ? gnAt[n] || (gnAt[n] = freeSpot(h.z, h.rm.x + (b.startsWith('inn') || b === 'kitchen' ? 60 : 44), h.rm.y1 - 46)) : giverDay(n); };
// g is a quest's first goal and `and` holds any others. A goal is [kind, what, how many, name, odds]:
// get, kill, go, do, talk (to somebody), look (at something lying about), drop (carried by a monster).
// How far along: a.q[id] is the first goal plus one, a.qx[id] has the rest. `to` is who you hand it in to, if that's somebody else.
const goalsOf = id => [QUESTS[id].g, ...(QUESTS[id].and || [])], goalHas = (a, id, i) => i ? (((a.qx || {})[id] || [])[i - 1] || 0) : Math.max(0, (a.q[id] || 1) - 1), goalDone = (a, id, i) => goalHas(a, id, i) >= goalsOf(id)[i][2];
const endOf = id => QUESTS[id].to || QUESTS[id].by, QCAP = 20;
let qAvail = (a, id) => { const q = QUESTS[id]; return a.q[id] === undefined && !a.qd[id] && a.lvl >= q.lv && (!q.req || [].concat(q.req).every(r => a.qd[r])); };
const qDone = (a, id) => a.q[id] !== undefined && goalsOf(id).every((g, i) => goalDone(a, id, i));
const giverQuests = (a, who) => Object.keys(QUESTS).filter(id => a.q[id] !== undefined ? endOf(id) === who : QUESTS[id].by === who && qAvail(a, id));
const giverMark = (a, who) => { const l = giverQuests(a, who); return l.some(id => qDone(a, id)) ? '?' : l.some(id => qAvail(a, id)) ? '!' : ''; };
function qAccept(a, id) { if (!qAvail(a, id) || Object.keys(a.q).length >= QCAP) return false; a.q[id] = 1; goalsOf(id).forEach((g, i) => { if (g[0] === 'go' && a.zone === g[1]) goalAdd(a, id, i, 1); }); emit('quest', { a, id }); return true; }
function qDrop(a, id) { delete a.q[id]; if (a.qx) delete a.qx[id]; if (a.lk) delete a.lk[id]; }
let qRewards = () => [];   // the gear you may choose from
function qTurnIn(a, id, pick) {
  if (!qDone(a, id)) return; const q = QUESTS[id], R = qRewards(a, id); if (q.dyn && !q.fav) G.stats.bty = (G.stats.bty || 0) + 1; qDrop(a, id); a.qd[id] = 1; gainXp(a, questXp(a, q)); a.gold += q.gold; a.earn += q.gold;
  if (R.length) loot(a, R[pick] || R.slice().sort((x, y) => worth(y) - worth((a.gear || {})[y.slot] || { pow: 0, r: 0, slot: y.slot }) - worth(x) + worth((a.gear || {})[x.slot] || { pow: 0, r: 0, slot: x.slot }))[0]);
  G.stats.quests = (G.stats.quests || 0) + 1; fx(a, 'Quest complete', '#ffd76a'); emit('questdone', { a, id });
}
function goalAdd(a, id, i, n) {
  const g = goalsOf(id)[i], was = goalHas(a, id, i); if (was >= g[2]) return; const c = Math.min(g[2], was + n); if (i) { const L = (a.qx = a.qx || {})[id] = a.qx[id] || []; for (let j = 0; j < i; j++) L[j] = L[j] || 0; L[i - 1] = c; } else a.q[id] = c + 1;
  emit('questtick', { a, id, i, c, n: g[2] }); if (qDone(a, id)) { fx(a, 'Quest complete', '#ffd76a'); emit('questready', { a, id }); }
}
const goalIs = (g, kind, what) => g[0] === kind && (Array.isArray(g[1]) ? g[1].includes(what) : g[1] === what);
function qCount(a, kind, what, n) { for (const id in a.q) { if (!QUESTS[id]) continue; goalsOf(id).forEach((g, i) => { if (a.q[id] === undefined || goalDone(a, id, i)) return; if (goalIs(g, kind, what)) goalAdd(a, id, i, n); else if (kind === 'kill' && goalIs(g, 'drop', what) && Math.random() < (g[4] || .6)) goalAdd(a, id, i, 1); }); } }
// Things lying about in the world that a quest wants you to find. quests.js says what they are.
const LOOKS = {}, lookC = {};
function lookAt(k) {
  if (lookC[k]) return lookC[k]; const L = LOOKS[k]; if (L.at) return lookC[k] = L.at.map(p => ({ x: p[0], y: p[1] })); const r = seeded('look' + k), P = [], B = L.box || [150, 230, ZW - 150, ZH - 110];
  for (let i = 0; i < 4000 && P.length < L.n2; i++) { const p = { x: Math.round(B[0] + r() * (B[2] - B[0])), y: Math.round(B[1] + r() * (B[3] - B[1])) }, gap = i < 2500 ? 260 : 120; if (L.near && !onRoad(L.z, p.x, p.y, i < 3200 ? L.near : L.near * 2) || inWater(L.z, p.x, p.y, 26) || onRoad(L.z, p.x, p.y, 34) || builtUp(L.z, p.x, p.y, 34) || blocked(L.z, p.x, p.y) || blocked(L.z, p.x, p.y + 16) || Math.abs(p.x - DX) < 90 && p.y < DY + 60 || P.some(q => Math.hypot(q.x - p.x, q.y - p.y) < gap) || (Z[L.z].nodes || []).some(n => Math.hypot(n.x - p.x, n.y - p.y) < 34)) continue; P.push(p); }
  return lookC[k] = P;
}
// Which of them a character still has to look at: [{ id, k, i, x, y }]
function looksFor(a, z = a.zone) { const out = []; for (const id in a.q) if (QUESTS[id]) goalsOf(id).forEach((g, gi) => { if (g[0] !== 'look' || LOOKS[g[1]].z !== z || goalDone(a, id, gi)) return; const used = ((a.lk || {})[id] || []); lookAt(g[1]).forEach((p, i) => { if (!used.includes(g[1] + i)) out.push({ id, gi, k: g[1], i, x: p.x, y: p.y }); }); }); return out; }
function lookOver(a, k, i) { const l = looksFor(a).find(l => l.k === k && l.i === i); if (!l) return; const M = a.lk = a.lk || {}; (M[l.id] = M[l.id] || []).push(k + i); emit('look', { a, k, i, id: l.id }); goalAdd(a, l.id, l.gi, 1); }
listeners.push((t, d) => { if (t === 'giver') qCount(d.a, 'talk', d.who, 1); });

// What the quest module does next. Returns true once it has given the character something to do.
function questThink(a) {
  const mobOf = g => [].concat(g[1]), can = g => g[0] === 'do' ? false : g[0] === 'kill' || g[0] === 'drop' ? mobOf(g).some(m => !MOBS[m].elite && MOBS[m].lv <= a.lvl + 2) : g[0] === 'talk' ? zoneOpen(GIVERS[g[1]][0]) : g[0] === 'look' ? zoneOpen(LOOKS[g[1]].z) : !(g[0] === 'get' && gatherNode(g[1]) && (a.sk[NODES[gatherNode(g[1])].skill] < NODES[gatherNode(g[1])].sk || toolLack(a, gatherNode(g[1]))));
  const fit = id => !QUESTS[id].fav && !QUESTS[id].hand && zoneOpen(QUESTS[id].z) && goalsOf(id).every(can);
  const go = who => { if (!goZone(a, GIVERS[who][0])) return false; if (dist(a, giverPos(who)) > 26) { a.order = { k: 'giver', id: who }; return false; } return true; };
  const done = Object.keys(a.q).find(id => QUESTS[id] && !QUESTS[id].fav && qDone(a, id)); if (done) { if (go(endOf(done))) { qTurnIn(a, done); a.wait = rnd(1, 2.4) * slowdown(a); } return true; }
  const low = L => L.sort((p, q) => QUESTS[p].lv - QUESTS[q].lv)[0], cur = low(Object.keys(a.q).filter(id => QUESTS[id] && fit(id))), next = !cur && Object.keys(a.q).length < QCAP && low(Object.keys(QUESTS).filter(id => qAvail(a, id) && fit(id)));
  if (!cur) { if (!next) return false; if (go(QUESTS[next].by)) { qAccept(a, next); a.wait = rnd(1, 2.4) * slowdown(a); } return true; }
  const g = goalsOf(cur).find((g, i) => !goalDone(a, cur, i)), [k, w] = g; if (k === 'go') { goZone(a, w); return true; } if (k === 'talk') { if (go(w)) qCount(a, 'talk', w, 1); return true; }
  if (k === 'look') { if (goZone(a, LOOKS[w].z)) { const l = looksFor(a).filter(l => l.k === w).sort((p, q) => dist(p, a) - dist(q, a))[0]; if (l) a.order = { k: 'look', id: w, i: l.i }; else return false; } return true; }
  const nd = k === 'get' && gatherNode(w); return doJob(a, nd ? { job: 'gather', what: nd } : { job: 'hunt', what: k === 'get' ? Object.keys(MOBS).find(m => MOBS[m].drop === w && !MOBS[m].elite) : mobOf(g).filter(m => !MOBS[m].elite && MOBS[m].lv <= a.lvl + 2).pop() });
}
const gatherNode = item => Object.keys(NODES).find(n => NODES[n].item === item);

// ---------- other players ----------
// hours: when they can play. mood: how they treat you. life: who they are when they log off.
const LIVES = {
  Bramblewine: { cls: 'mender', lv: 9, h: [19, 23], mood: 'warm', job: 'night nurse in Duluth', want: ['mend_draught', 10], goal: ['see the Sunken Stair', 22], talk: ['long shift. this is the good part of my day', 'a man thanked me today. just for the jello', 'do you ever stand in the Veilwood and not do anything?'] },
  legolaz_04: { cls: 'hexer', lv: 5, h: [15, 21], mood: 'kid', job: 'eighth grader', want: ['tin_sword', 1], goal: ['get to level 20 before Kyle', 20], talk: ['kyle is lvl 11 already. i hate kyle', 'my mom says 10 more minutes', 'got a B in math!!! ok a B minus'] },
  SirLootsAlot: { cls: 'bulward', lv: 14, h: [20, 3], mood: 'greedy', job: 'sells used cars', want: ['iron_bar', 12], goal: ['own a Marsh Strider', 18], talk: ['time is money friend', 'moved two sedans today. moved zero swords', 'everything has a price. what\'s yours'] },
  mira: { cls: 'mender', lv: 11, h: [9, 15], mood: 'warm', job: 'home with a new baby', want: ['fried_fin', 15], goal: ['finish every quest in the gorge', 15], talk: ['typing with one hand, baby in the other', 'he smiled today. or gas', 'if I stop answering I am asleep'] },
  Pancakes: { cls: 'bulward', lv: 7, h: [6, 13], mood: 'warm', job: 'opens a diner at five', want: ['eel_pie', 4], goal: ['tank the Tollkeeper once', 14], talk: ['breakfast rush is over. now I hit boars', 'somebody ordered pancakes with no pancakes', 'come by if you\'re ever off route 9'] },
  HealzPlz: { cls: 'mender', lv: 13, h: [17, 1], mood: 'sour', job: 'on hold with the phone company', want: ['ghost_tonic', 4], goal: ['get thanked for a heal', 17], talk: ['nobody ever thanks the healer', 'hold music again. it is the same song', 'fine. FINE. I will heal you too'] },
  Thornwick: { cls: 'hexer', lv: 18, h: [22, 5], mood: 'hunter', job: 'night security at a mall', want: ['dusk_bar', 4], goal: ['report fifty bots', 24], talk: ['I watch people for a living. you walk funny', 'the mall is very quiet at 3', 'I have a list. you are not on it yet'] },
  noodle: { cls: 'hexer', lv: 6, h: [12, 20], mood: 'kid', job: 'art student', want: ['ghostcap', 12], goal: ['draw every zone', 16], talk: ['stand still i\'m drawing you', 'my roommate ate my still life', 'the gorge is all the wrong orange and i love it'] },
  Grandpa_Joe: { cls: 'bulward', lv: 4, h: [5, 11], mood: 'warm', job: 'retired mail carrier', want: ['silverfin', 12], goal: ['find his grandson\'s guild', 12], talk: ['HELLO. HOW DO I TURN OFF THE BIG LETTERS', 'I walked eleven miles a day for thirty years. This is easier on the knees', 'My grandson plays this. I have not told him it is me'] },
  Ashfall: { cls: 'bulward', lv: 21, h: [18, 2], mood: 'greedy', job: 'between bands', want: ['dusk_glaive', 1], goal: ['hit level 30 first', 30], talk: ['we broke up. creative differences. he wanted to be good', 'i\'m going to be the first 30 on this server', 'sell me something with a name'] },
  kikiB: { cls: 'mender', lv: 10, h: [16, 22], mood: 'warm', job: 'plays from the library', want: ['feverleaf', 20], goal: ['save for a Mule', 13], talk: ['the library closes at ten so i have to be quick', 'the librarian plays too. she won\'t say who she is', 'shh'] },
  Dreadmuffin: { cls: 'hexer', lv: 16, h: [21, 4], mood: 'sour', job: 'writes a thesis on moss', want: ['ember_elixir', 2], goal: ['finish one chapter', 21], talk: ['I have written nine words today. four were moss', 'do not ask me about the thesis', 'moss does not care about any of this'] },
  Oswin: { cls: 'bulward', lv: 19, h: [19, 0], mood: 'hunter', job: 'high school vice principal', want: ['boar_mail', 1], goal: ['clean up this server', 25], talk: ['Rules exist for a reason.', 'I reported three this morning before assembly.', 'Do you have a hall pass for that ore?'] },
  tallowgirl: { cls: 'hexer', lv: 12, h: [14, 23], mood: 'warm', job: 'works at a candle shop, honestly', want: ['emberbloom', 6], goal: ['meet Mother Tallow', 26], talk: ['i smell like vanilla forever now', 'mother tallow is good at her job and i will not apologise', 'we have a sale on autumn'] },
  RustyPete: { cls: 'bulward', lv: 15, h: [4, 10], mood: 'greedy', job: 'drives a snowplow', want: ['iron_ore', 24], goal: ['corner the iron market', 19], talk: ['no snow. no money. iron', 'that vein was mine', 'you selling or just standing there'] },
  Venn: { cls: 'mender', lv: 8, h: [11, 18], mood: 'kid', job: 'homeschooled, fast typist', want: ['veil_silk', 4], goal: ['read every quest', 18], talk: ['did you know Farmer Dunn\'s wife is buried under the third scarecrow', 'nobody reads the quests. I read the quests', 'Captain Ferrin is lying about the bridge'] },
  moonpie77: { cls: 'hexer', lv: 17, h: [23, 7], mood: 'warm', job: 'long-haul trucker\'s wife', want: ['ghost_tonic', 5], goal: ['stay up until he calls', 22], talk: ['he\'s in Nebraska tonight', 'I play till the phone rings', 'it\'s so quiet out here in the Veil. I like it'] },
  'Brother Hank': { cls: 'mender', lv: 20, h: [20, 23], mood: 'warm', job: 'an actual priest', want: ['mend_draught', 14], goal: ['heal everyone at least once', 25], talk: ['I am an actual priest. People think it\'s a bit.', 'Healing you costs me nothing. Remember that.', 'I hear confessions Saturdays. Real ones. But go on.'] },
};
const GUILD_OF = { 'Soup Kitchen': ['Bramblewine', 'mira', 'Pancakes', 'Grandpa_Joe', 'Brother Hank'], 'Iron Lullaby': ['Ashfall', 'RustyPete', 'SirLootsAlot'], 'The Night Bus': ['Thornwick', 'moonpie77', 'Dreadmuffin'], 'Order of Snacks': ['legolaz_04', 'noodle', 'Venn'], 'Wet Socks': ['kikiB', 'tallowgirl', 'HealzPlz'], 'Lowmere Rotary': ['Oswin'] };
let guildOf = n => Object.keys(GUILD_OF).find(g => GUILD_OF[g].includes(n));
let inHours = ([a, b], h) => a < b ? h >= a && h < b : h >= a || h < b;
const person = n => G.ppl[n];
const relWord = r => r >= 60 ? 'Friend' : r >= 20 ? 'Friendly' : r > -20 ? 'Stranger' : r > -60 ? 'Suspicious' : 'Wants you banned';
const addRel = (n, d) => { const p = G.ppl[n]; if (p) p.rel = clamp(p.rel + d, -100, 100); };
function startLife() { G.ppl = {}; for (const n in LIVES) { const L = LIVES[n]; G.ppl[n] = { lv: L.lv, xp: 0, rel: L.mood === 'hunter' ? -25 : L.mood === 'warm' ? 8 : 0, done: 0, gone: 0, sold: 0, met: 0 }; } G.trust = {}; G.chans = {}; }
function whereIs(n) { const p = G.ppl[n], r = seeded(n + Math.floor(G.t / 180))(), alt = r > .72, z = p.lv < 6 ? (alt ? r > .86 ? 'shore' : 'orchard' : 'fields') : p.lv < 14 ? (alt ? 'fen' : 'gorge') : p.lv < 23 || !zoneOpen('stair') ? (alt && zoneOpen('moor') ? 'moor' : 'veil') : 'stair'; return r < .3 ? 'town' : r < .42 ? 'fields' : z; }
// People keep to the middle of Lowmere, and to the roads and camps everywhere else.
const strollTo = z => z === 'town' ? townWalk() : lateNow() && HOME['inn_' + z] && Math.random() < .6 ? inHere(HOME['inn_' + z]) : Math.random() < .5 ? (x => ({ x, y: roadY(z, x) + rnd(-50, 50) }))(rnd(200, ZW - 200)) : { x: rnd(120, ZW - 120), y: rnd(160, ZH - 160) };
// Put whoever is online into the zone they'd be in.
function syncPeople() {
  if (!G.ppl) return; const h = hourOf(), want = {}; for (const n in LIVES) if (!G.ppl[n].gone && !G.down && inHours(LIVES[n].h, h)) want[n] = meetOf(n) ? 'town' : whereIs(n); syncMeets();
  for (const k in Z) Z[k].npcs = Z[k].npcs.filter(p => p.follow || p.rv || p.meet || p.trd || p.pug || p.race || want[p.name] === k);
  const have = new Set(Object.values(Z).flatMap(z => z.npcs.map(p => p.name)).concat(G.accs.filter(a => a.bout && a.bout.p).map(a => a.bout.n)));
  for (const n in want) if (!have.has(n)) Z[want[n]].npcs.push({ id: Object.keys(LIVES).indexOf(n) + 90001, name: n, cls: LIVES[n].cls, ...strollTo(want[n]), tx: 960, ty: 620, wait: 0, face: 1 });
}
function liveHour() {
  const h = Math.floor(hourOf());
  for (const n in LIVES) {
    const p = G.ppl[n], L = LIVES[n]; if (p.gone || !inHours(L.h, h) || G.down) continue;
    p.xp += rnd(.3, .75) * (G.econ < 40 ? .7 : 1); const need = 6 + p.lv * .55; if (p.xp >= need && p.lv < LEVEL_CAP) { p.xp -= need; p.lv++; if (p.lv % 5 === 0) say(whereIs(n), n, `ding! ${p.lv}!`); }
    if (!p.done && p.lv >= L.goal[1]) { p.done = G.t; say('town', n, `I did it. ${L.goal[0]}.`); G.life.unshift({ t: G.t, by: n, s: `I did it: ${L.goal[0]}`, b: pick(['Took me long enough. Thank you to everyone who helped.', 'I know it\'s only a game. I\'m still telling my whole family.', 'Now what do I do?']) }); emit('goalnpc', { n }); }
    if (!p.gone && G.econ < 30 && p.rel < 40 && L.mood !== 'hunter' && Math.random() < .004) { p.gone = G.t; G.life.unshift({ t: G.t, by: n, s: 'Goodbye, Everdusk', b: 'I can\'t afford a potion any more. It was a lovely place. Be nice to each other.' }); emit('quit', { n }); }
    if (Math.random() < .1) say(whereIs(n), n, pick(L.talk));
  }
  if (G.life.length > 25) G.life.length = 25; if (typeof ircHour === 'function') ircHour(); syncPeople();
}
// What a person near one of your characters makes of it. Friends look away, hunters take notes.
const wary = n => { const p = G.ppl[n]; return !p ? .3 : clamp(1 - p.rel / 80 + (LIVES[n].mood === 'hunter' ? .5 : 0), .15, 2.4); };
const wantOf = n => { const [id, q] = LIVES[n].want; return { id, n: q, gold: Math.round(ITEMS[id].p * q * (LIVES[n].mood === 'greedy' ? 1.25 : 1.5)) }; };
function sellTo(n, a) { const w = wantOf(n), p = G.ppl[n]; if (p.sold > G.t || !takeFrom(a, w.id, w.n)) return false; getGold(a, w.gold); G.stats.gold += w.gold; p.sold = G.t + 2 * DAY; p.xp += 4; addRel(n, 14); emit('soldto', { n, w }); return true; }
function chatWith(a, n) { const p = G.ppl[n], fresh = !(p.met && G.t - p.met < 240); p.met = G.t; if (fresh) addRel(n, a.bot.on ? 0 : 3); return p.rel < -50 ? pick(['I know what you are.', 'Reported.', 'Go away.']) : pick(LIVES[n].talk); }
const followers = a => Object.values(Z).flatMap(z => z.npcs).filter(p => p.follow === a.id);
function invite(a, n) { const z = Z[a.zone], p = z.npcs.find(p => p.name === n); if (!p) return 'They\'ve gone.'; if (followers(a).length >= grpCap(a)) return 'Your group is full.'; if (G.ppl[n].rel < 0) return `${n} would rather not.`; if (Math.abs(G.ppl[n].lv - a.lvl) > (a.raid ? 14 : 7)) return `${n} is level ${G.ppl[n].lv}. That's too far from yours.`; p.follow = a.id; p.until = G.t + GRPSTAY; p.goal = p.node = null; return null; }
function partGroup(a) { followers(a).forEach(p => { p.follow = 0; }); syncPeople(); }
function moveGroup(a, from) { const f = Z[from].npcs.filter(p => p.follow === a.id); if (!f.length) return; Z[from].npcs = Z[from].npcs.filter(p => p.follow !== a.id); f.forEach((p, i) => { p.x = a.x + (i - 1) * 14; p.y = a.y + 14; Z[a.zone].npcs.push(p); }); }
// How long somebody stays with you: about forty minutes at the keyboard. Nobody walks out of a dungeon or a fight.
const GRPSTAY = 40 * 60 * MIN_PER_SEC, GOTTA = ['that\'s me for today, I have to log off. thanks for the group!', 'dinner\'s ready. this was fun!', 'I have to go. invite me next time?'];
// Returns true if this person is grouped and has been moved this tick.
// In a fight everybody has a place of their own around the monster, never on top of you. Walking, they come along behind.
function tickFollower(p, k, dt) {
  if (!p.follow) return false; const a = G.accs.find(a => a.id === p.follow), inst = ZONES[k].inst; if (!a || !a.online || a.zone !== k) { p.follow = 0; return false; }
  if (G.t > p.until && !inst && !a.raid && !(a.combat > 0)) { p.follow = 0; say(k, p.name, pick(GOTTA)); return false; }
  const F = followers(a), i = F.indexOf(p), near = CLASSES[p.cls].range < 60, m = (a.order && a.order.k === 'mob' && Z[k].mobs.find(m => m.id === a.order.id && !(m.dead > 0))) || Z[k].mobs.find(m => m.tgt === a.id && !(m.dead > 0)) || (inst && Z[k].mobs.find(m => m.tgt && !(m.dead > 0))), B = bnd(k); let t;
  if (m && m.tgt) {
    const j = F.filter(q => CLASSES[q.cls].range < 60 === near).indexOf(p), mine = Math.atan2((a.y - m.y) / .6, a.x - m.x), side = a.x < m.x ? Math.PI : 0, q = near ? mine + [2.1, -2.1, 3.14, 1.2, -1.2, 2.7, -2.7, 1.6][j % 8] : side + [.5, -.5, 1, -1, .1, .75, -.75, 1.3][j % 8], R = near ? (MOBS[m.type].boss ? 50 : 38) : 118 + (j % 3) * 22;
    t = { x: m.x + Math.cos(q) * R, y: m.y + Math.sin(q) * R * .62 }; if (Math.abs(t.x - a.x) < 26 && Math.abs(t.y - a.y) < 20) t.y += t.y < a.y ? -26 : 26; if (!below(a)) { t.x = clamp(t.x, B[0] + 6, B[1] - 6); t.y = clamp(t.y, B[2], B[3]); }
  } else { const far = Math.hypot(p.x - a.x, p.y - a.y); t = !a.moving && far > 34 && far < 130 ? p : { x: a.x - a.face * (46 + Math.floor(i / 2) * 30), y: a.y + (i % 2 ? 22 : -22) - (F.length === 1 ? -22 : 0) }; }
  const d = Math.hypot(t.x - p.x, t.y - p.y); p.moving = d > 6; if (p.moving) { const s = Math.min(d, Math.max(150, speedOf(a) * 1.5) * dt); walk(p, k, t.x, t.y, s); p.face = t.x > p.x ? 1 : -1; } else if (m && m.tgt) p.face = m.x > p.x ? 1 : -1;
  if (m && m.tgt && d < 60 && (p.at = (p.at || 0) - dt) <= 0) npcSwing(p, m, k, a);
  p.swing = Math.max(0, (p.swing || 0) - dt);
  if (p.cls === 'mender' && a.hp < maxHp(a)) a.hp = Math.min(maxHp(a), a.hp + maxHp(a) * .035 * dt); if (isTank(p) && a.hurt) a.guard = .2; return true;
}
