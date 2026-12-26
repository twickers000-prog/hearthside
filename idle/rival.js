// Idle Hands - the other online games. One raises money forever and never opens. One opens, and is dead in a week. No DOM: the shared world's server runs this file too.
// Everything here follows from the day it started (G.sf0), so everybody in a shared world sees the same thing on the same day.
// A world from before the calendar was stretched has a whole number for that day, and keeps what it already lived through.
const oldW = d0 => Number.isInteger(d0), rvFrom = (k, d0) => oldW(d0) ? (k < 4 ? k * 26 : 134 + (k - 4) * 60) : k ? 120 + (k - 1) * 60 : 0, sfAt = d0 => oldW(d0) ? 17 : 45, hatAt = d0 => oldW(d0) ? 0 : 75, drFrom = d0 => oldW(d0) ? 40 : 92;
const RVD = { soon: 3, live: 8, dead: 15, over: 19 };
const RVN = [['Shardfall', 'Ember', 'Mythos', 'Grimhold', 'Aether', 'Star', 'Dragon', 'Storm', 'Rune', 'Shadow'], ['Online', 'Realms', 'Eternal', 'Legacy', 'Unbound', 'Origins', 'Awakening', 'Chronicles']], RVS = ['Titanborn', 'Colossus Interactive', 'Big Anvil', 'Ninth Moon', 'Red Comet Games', 'Hammerfist', 'Goldwing Digital'], RVC = [['shard', 285], ['ember', 18], ['rune', 200], ['scale', 130], ['star', 48], ['tear', 175]];
function startup(k) {
  if (!k) return { k, n: 'Shardfall Online', co: 'Titanborn', u: 'www.shardfall-online.com', c: 'shard', hue: 285, boss: 'Brock Titan' };
  const r = seeded('startup' + k), p = L => L[Math.floor(r() * L.length)], a = RVN[0][1 + k * 4 % 9], b = RVN[1][k * 3 % 8], c = RVC[k % 6], n = `${a} ${b}`; return { k, n, co: RVS[1 + (k - 1) % 6], u: `www.${n.toLowerCase().replace(' ', '-')}.com`, c: c[0], hue: c[1], boss: p(['Chad Steele', 'Rex Holloway', 'Dirk Vance-Moore', 'Troy Banner', 'Max Power']) };
}
// st: quiet, soon (they won't stop talking), live, dead (the lights are off), over (nobody mentions it)
function rvAt(t, d0) { if (d0 === undefined || d0 === null) return { st: 'quiet', d: -1, k: 0, g: startup(0) }; const e = t / DAY - d0, k = (() => { let i = 0; while (e >= rvFrom(i + 1, d0)) i++; return i; })(), d = e - rvFrom(k, d0); return { k, d, g: startup(k), on: d - RVD.live, st: d < RVD.soon ? 'quiet' : d < RVD.live ? 'soon' : d < RVD.dead ? 'live' : d < RVD.over ? 'dead' : 'over' }; }
// What it does to the price of Everdusk gold: a quiet week, then everybody comes home and wants a horse.
const rvPull = q => q.st === 'live' ? -.006 : q.st === 'dead' ? .007 : 0;
const rvStart = t => Math.max(24, Math.floor(t / DAY) + 4) + .5;
const rvGone = (n, q) => q.st === 'live' && seeded('rv' + q.k + n)() < .42 * clamp(1.25 - q.on / 7, .25, 1);
const rvPrice = q => q.st === 'live' ? .4 * Math.pow(.7, Math.floor(q.on)) : 0;
function rvQuote(n, q) { const s = G.sh && G.sh.day === dayNo() ? G.sh.sold : 0, D = 140; return rvPrice(q) * D * (Math.exp(-s / D) - Math.exp(-(s + n) / D)); }

// ---------- the one that never opens ----------
const HAT = { n: 'Worlds Without End', by: 'Basil Quill', goal: 40000, badge: 25, max: 5, shut: 10 };
const hatDay = () => G.sf0 === undefined || G.sf0 === null ? -1 : G.t / DAY - G.sf0 - hatAt(G.sf0);
const hatRaised = d => d < 0 ? 0 : Math.round(d < 5 ? 2140 + d * 8900 : d < 15 ? 46640 + (d - 5) * 31000 : 356640 + 90000 * (1 - Math.exp(-(d - 15) / 9)));
const hatPrice = d => Math.round((d < 3 ? 25 : d < 14 ? 25 + (d - 3) * 5.6 : d < 16 ? 86.6 : d < 18 ? 86.6 - (d - 16) * 38 : Math.max(.25, 10.6 * Math.pow(.6, d - 18))) * 100) / 100;
const HATUP = [
  [0, 'We begin!', 'Hello. I\'m Basil. I have wanted to make this game since I was nine. It is a world with no edges, no loading, and no rules, where everything you do is remembered forever by everybody. I have a notebook. I will need a computer.'],
  [2, 'Thank you!', 'Two days! I have bought the computer. It is beige. Somebody asked if there will be horses. There will now be horses.'],
  [5, 'FUNDED', 'You did it. We are a real game. I have quit the garden centre. Stretch goals: at $80,000 there is weather. At $150,000 every tree has a name. At $300,000 you can be the tree.'],
  [8, 'A picture!', 'Several of you asked to see the game. Here is a picture of a hill. Please note that this is a photograph of a hill. The hill in the game will be similar.'],
  [11, 'We have hired', 'Our team is now me, my cousin Neville, and a composer. The composer has finished. It is ninety minutes long and we are building the game to match.'],
  [14, 'Every tree has a name', 'Neville is up to 4,100 trees. Some of you asked about the combat. So did Neville.'],
  [16, 'About the screenshot', 'It has been pointed out that the screenshot from Tuesday is a different game, turned sideways. This is true. It was meant as a mood.'],
  [19, 'A change of engine', 'We are starting again in a better engine. Nothing is lost except the game. The trees are safe.'],
  [23, 'Now with a boat', 'We bought a boat. It is a real one. You can\'t know what the sea feels like from a desk. Development continues from the boat.'],
  [28, 'Weather', 'There was some weather. Neville is on land again and wishes you all well. The release date is unchanged, because we have never given one.'],
  [34, 'Chapter One', 'While we wait for the engine I have written the novel of the game. Backers at $60 and above will receive a chapter when I have a stamp.'],
  [41, 'Hello from the island', 'It has no name, so I have used one of the tree ones. There is a horse. We promised horses.'],
  [50, 'Still here', 'Thank you for your patience and your letters. It is not a scam. A scam would be finished by now.'],
  [64, 'Nearly', 'I have opened the notebook again. It\'s all in there. It is going to be so good.'],
];
const hatUps = () => HATUP.filter(u => u[0] <= hatDay()).reverse();
const hatS = () => G.hat || (G.hat = { b: 0, got: 0 }), shS = () => { const S = G.sh || (G.sh = { k: 0, n: 0, sold: 0, day: 0 }), q = rvAt(G.t, G.sf0); if (S.k !== q.k) { S.k = q.k; S.n = S.sold = 0; delete S.ord; delete S.nm; } if (S.day !== dayNo()) { S.day = dayNo(); S.sold = 0; } return S; };
