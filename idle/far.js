// Idle Hands - The Far Lamp, the expansion: who has it, what it keeps hidden until then, the crossing, and the quests over there. No DOM.
// It comes out with patch 2.0. One box covers every account on the computer, and the launcher installs it.
const FAR = 6, FARTELL = 4, FARUSD = 35, SAIL = 38, farOut = () => !!G && G.patch >= FAR, farOn = () => farOut() && !!G.exp;

// ---------- people and quests ----------
Object.assign(GIVERS, { 'Purser Hale': ['port', 1010, 500], 'Harbormistress Odd': ['port', 640, 516], 'Glazier Finn': ['flats', 760, 512], 'Bonesetter Ume': ['steppe', 1080, 512], 'The Archivist': ['paper', 480, 512] });
Object.assign(TITLES, { 'Purser Hale': 'Bank, Farlamp Branch', 'Harbormistress Odd': 'Harbor', 'Glazier Finn': 'Glass Cutter', 'Bonesetter Ume': 'Healer of Large Things', 'The Archivist': 'Keeper of Paper' });
Object.assign(QUESTS, {
  far1: { n: 'Somebody Has to Go First', z: 'shore', by: 'Netmaker Ivo', lv: 24, g: ['go', 'port', 1], t: 'There is a lamp on the far side. My father saw it. Everybody told him it was a star. Get on that ship and come back and tell me it isn\'t a star.', e: 'A lamp. With a door in it. Ha! I am going to go and shout at a grave.', xp: 6200, gold: 420 },
  far2: { n: 'Something Hot', z: 'port', by: 'Harbormistress Odd', lv: 26, g: ['get', 'lampfish', 10], t: 'They glow because of what they eat. Don\'t ask what they eat. I need ten, the crew has been on biscuits since the equinox.', e: 'Good and bright. Mind the bones, they stay lit.', xp: 6400, gold: 460 },
  far3: { n: 'Signs of a Careless Builder', z: 'port', by: 'Harbormistress Odd', lv: 27, req: 'far2', g: ['get', 'paperbark', 16], t: 'The pier needs boards. The only wood here peels. Bring it anyway and don\'t read what\'s on it.', e: 'You read it, didn\'t you. Everybody does.', xp: 7000, gold: 520 },
  far4: { n: 'Handle with Care', z: 'flats', by: 'Glazier Finn', lv: 28, g: ['kill', 'glint', 12], t: 'It was a beach. Something very bright looked at it for too long. Now it gets up at noon and cuts people. Twelve of them, please, and wear boots.', e: 'I can hear you clinking. You have some in your hair.', xp: 8200, gold: 600, gear: 30 },
  far5: { n: 'A Clear View', z: 'flats', by: 'Glazier Finn', lv: 29, req: 'far4', g: ['get', 'sun_glass', 14], t: 'The lighthouse lost a pane. I have the frame and the tools, and I had an assistant. Fourteen pieces, no scratches.', e: 'Look through that. No, don\'t. I shouldn\'t have said that.', xp: 9200, gold: 760 },
  far6: { n: 'Finders', z: 'flats', by: 'Glazier Finn', lv: 30, req: 'far5', g: ['kill', 'gleaner', 14], t: 'They walk the flats at night with sacks. They took my ladder, my lunch and my assistant. I would like the ladder back.', e: 'And the assistant? Well. He always wanted to travel.', xp: 10400, gold: 820 },
  far7: { n: 'Good Boys', z: 'steppe', by: 'Bonesetter Ume', lv: 32, g: ['kill', 'marrow', 14], t: 'There are ribs out there taller than a church, and dogs that think they buried them. They\'re wrong, but they\'re very sure.', e: 'You\'ve been bitten politely. That is how you know they liked you.', xp: 12000, gold: 900, gear: 33 },
  far8: { n: 'All the Way to the Bottom', z: 'steppe', by: 'Bonesetter Ume', lv: 33, req: 'far7', g: ['get', 'whalebone', 18], t: 'I am putting him back together. It has taken eleven years. I am eighteen pieces short, and I have just found out he had two tails.', e: 'There. He\'s nearly up. Stand back a bit. Further.', xp: 13400, gold: 1050 },
  far9: { n: 'The Tide Comes In on Foot', z: 'steppe', by: 'Bonesetter Ume', lv: 34, req: 'far8', g: ['kill', 'washed', 8], t: 'They were sailors, and then they were in the water for a very long time, and it kept adding to them. Eight. Gently, if you can.', e: 'One of them said thank you. I heard it from here.', xp: 14600, gold: 1150 },
  far10: { n: 'Please Take a Number', z: 'paper', by: 'The Archivist', lv: 35, g: ['kill', 'clerk', 14], t: 'Everything that anybody ever wrote down and lost ends up here. So do the people who lost it. They will ask you for a form. There is no form.', e: 'You were very brave in the queue.', xp: 16200, gold: 1300, gear: 36 },
  far11: { n: 'In Ink', z: 'paper', by: 'The Archivist', lv: 36, req: 'far10', g: ['get', 'ink_stone', 16], t: 'The keeper wrote a letter every night and nobody answered. I would like to answer it. I will need a lot of ink.', e: 'Dear Keeper. We saw your light. Sorry it took us so long.', xp: 18000, gold: 1500 },
  far12: { n: 'Lights Out', z: 'paper', by: 'The Archivist', lv: 37, req: 'far11', g: ['kill', 'lastlight', 1], t: 'It was lit so that people would come. They came. It never learned to stop. Eight of you should be enough to put it out, and I will hold the door.', e: 'It is very dark, isn\'t it. Give it a moment. There. Look up. That one WAS a star.', xp: 42000, gold: 3600, gear: 41 },
});
for (const k of Object.keys(QUESTS)) if (/^far\d/.test(k)) QUESTS[k].exp = 1;

// ---------- hidden until you have it ----------
// Lists all over the game run through these tables. What belongs over there drops out of every list, and can still be looked up by name.
const FART = [ITEMS, RECIPES, MOBS, NODES, QUESTS], FARKEY = FART.map(T => Object.keys(T).filter(k => T[k].exp)), FARGATE = GATES.shore.find(e => e.to === 'ship');
function farShow() {
  const on = farOn(); FART.forEach((T, i) => FARKEY[i].forEach(k => Object.defineProperty(T, k, { enumerable: on }))); LEVEL_CAP = on ? 40 : 30;
  GATES.shore = GATES.shore.filter(e => e !== FARGATE).concat(farOut() ? [FARGATE] : []);
  if (G) for (const k of FARKEY[0]) if (!G.mk[k]) G.mk[k] = { s: 0, tr: rnd(1.05, 1.35), base: 1, h: [] };
}
{ const G0 = G; G = null; farShow(); G = G0; }
{ const n0 = newGame; newGame = () => { n0(); farShow(); }; const l0 = loadGame; loadGame = o => { l0(o); farShow(); }; }
listeners.push(t => { if (t === 'patch') farShow(); });
{ const z0 = zoneOpen; zoneOpen = z => !!z0(z) && (!ZONES[z].exp || !!G.exp); }
// The box: bought on the Everdusk site, then installed from the launcher, a few seconds from start to finish.
function farInstalled() { G.exp = 1; delete G.fup; farShow(); syncPeople(); emit('farin', {}); }
const farTick = dt => { if (G.fup && (G.fup.p += dt / 14) >= 1) farInstalled(); };

// ---------- the crossing ----------
// You board at one end, and get off at the other when she gets there. Nothing you press makes her go faster.
{ const e0 = enterZone; enterZone = (a, to) => { const from = a.zone; e0(a, to); if (to !== 'ship') return; a.sail = SAIL; a.sto = from === 'port' ? 'shore' : 'port'; a.x = 940 + a.id * 53 % 90; a.y = RY + 6 + a.id * 31 % 40; a.hp = maxHp(a); alog(a, `The Patient Gull casts off for ${ZONES[a.sto].n}.`); emit('sail', { a }); }; }
{ const s0 = stepOrder; stepOrder = (a, dt) => { if (a.zone === 'ship' && ((a.order && a.order.k === 'exit') || (a.trip && !a.order))) { a.moving = false; return; } s0(a, dt); }; }
{ const t0 = tickAcc; tickAcc = (a, dt, dh) => { t0(a, dt, dh); if (!a.online || a.zone !== 'ship') return; a.sail = (a.sail ?? SAIL) - dt; if (a.sail > 0) return; const t = a.trip; enterZone(a, a.sto || 'port'); a.trip = t; emit('landed', { a }); }; }

// ---------- a Bank on the other side ----------
// Bots over there bank with the Purser and don't cross the sea for it.
const PURSER = 'Purser Hale';
{ const g0 = goSpot; goSpot = (a, id) => { if (id !== 'bank' || !ZONES[a.zone].exp || a.zone === 'ship') return g0(a, id); if (!goZone(a, 'port')) return false; const p = giverPos(PURSER); if (dist(a, p) < 40) return true; a.order = { k: 'point', x: p.x + 18, y: p.y + 16 }; return false; }; }
// The strongest people go over too, once it is open.
{ const w0 = whereIs; whereIs = n => { const p = G.ppl[n]; if (!farOn() || p.lv < 24) return w0(n); const r = seeded('far' + n + Math.floor(G.t / 240))(); return r < .2 ? 'port' : r < .34 ? 'flats' : r < .46 && p.lv > 27 ? 'steppe' : r < .54 && p.lv > 29 ? 'paper' : w0(n); }; }
const farTold = () => G.patch >= FARTELL;   // the makers have said it is coming
