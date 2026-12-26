// Idle Hands - journal.txt: your own notes on what is going on and what to do next, in your own words. It lives in Notepad.

// What you'd write to yourself for each thing on the list. No entry means the plain title will do.
const JTXT = {
  'Read your messages': ['Read what Dee sent me', 'She\'s on Murmur. She has an idea and I have no job, so.'],
  'Make an Everdusk account': ['Make an Everdusk account', 'It\'s free. The site is www.everdusk-online.com, under Account.'],
  'Download and install Everdusk': ['Get Everdusk installed', 'Same site, the Download page. The installer lands on my desktop.'],
  'Log in and make a character': ['Log in and make a character', 'The game wants the key from Dee\'s mail. One letter is under a coffee stain. It\'s in a word, L _ M P: you light it when it gets dark.'],
  'Take the east road': ['Mine 8 tin ore', 'Hollow Fields is east of town. Click a rock, then click it again when the ring turns gold.'],
  'Bring it back to the Bank': ['Put the ore in the Bank', 'Back in Lowmere, on the north side. My bag only holds so much.'],
  'Sell your ore': ['Sell the ore at the Auction Hall', 'Don\'t dump it all at once. The price drops for a day.'],
  'Take a quest': ['Take a quest', 'People with a gold ! want something. The old man by the fountain, for one. The map (M) shows all of them.'],
  'Spend a skill point': ['Spend a skill point', 'N in the game. I get one every level.'],
  'Turn 50 silver': ['Turn 50 silver into real money', 'Dee knows somebody who buys it. Her character, Ladle, is by the fountain in Lowmere. Click her, put the gold in the trade window, and we both accept.'],
  'Set up PigeonPay': ['Set up PigeonPay', 'Turn on online banking at First Plains first, then sign up at www.pigeonpay.com and link the two. It pays my subscription, and people can pay me.'],
  'Find a bot': ['Find that bot Dee was talking about', 'A forum called LowTide. Everybody there uses the same one, in Releases.'],
  'Let the bot mine for you': ['Let DuskWalker mine for me', 'Log a character in, then press Start in DuskWalker.'],
  'Find out why the bot stopped': ['Find out why DuskWalker died', 'It worked, and then it didn\'t. Somebody on LowTide will know.'],
  'Install Tinkerbox': ['Get Tinkerbox', 'If I want a bot that keeps working, I have to write it. Tinkerbox is a free compiler. Look it up.'],
  'Build a mining bot': ['Write my own mining bot', 'Start in Tinkerbox with the Gather loop. Rocks only, for now.'],
  'Start your own bot': ['Switch my bot on', 'It has an icon now. Give it some work and press Start.'],
  'Build a heat monitor': ['Find a way to see how suspicious I look', 'I can\'t be the first person who needed that. Check what people wrote on LowTide.'],
  'Keep mining until': ['Keep the bot mining', 'It earns while I sleep. They won\'t like it forever.'],
  'Get around the click timer': ['Get round the click timer', 'They time the clicks now. Everyone else is locked out too, so prices are up. Be quick.'],
  'Decide with Dee': ['Talk to Dee about what comes after tin', 'She\'s on Murmur.'],
  'Teach the bot to gather': ['Teach the bot herbs, trees and fish', 'It only knows rocks. Somebody on LowTide has done it.'],
  'Deliver to a guild': ['Deliver something to a guild', 'The Guild Board is inside the Guildhall in Lowmere. They want hundreds of things and pay over the normal price.'],
  'Post something': ['Post something on LowTide', 'If I only ever read, nobody there will help me.'],
  'Build Auto-refine': ['Teach the bot to make bars', 'Bars sell for more than ore. It needs Auto-refine, and Two-step plans so it can do one thing after another.'],
  'Gather herbs, wood and fish': ['Get the bot off rocks', 'Herbs, wood or fish. I can change its work in its own window.'],
  'Stop them following': ['Make the bot walk like a person', 'They can see everyone\'s footprints now, and mine are a straight line.'],
  'Put your bot up for sale': ['Sell my bot to other people', 'www.theshelf.cc. They pay by the month. I could also buy somebody else\'s and look inside.'],
  'Teach it to fight': ['Teach the bot to fight', 'Dee wants hides, and hides come off animals. It has to be written up on LowTide somewhere.'],
  'Hunt monsters': ['Set the bot hunting', 'Hides and silk both sell well.'],
  'Teach the bot to answer': ['Teach the bot to talk back', 'The volunteers say hello, and a bot that says nothing gets thrown out.'],
  'Get through your first': ['Get through a maintenance Tuesday', 'Every other Tuesday, 4 to 6 in the morning. They look at suspicious accounts then, so keep the heat low the day before.'],
  'Do somebody on Tidewire': ['Do somebody on Tidewire a favor', 'Nyx has a quest runner and won\'t post it. I need the Tidewire program, then the #lowtide channel.'],
  'Upgrade the PC': ['Make this PC run two game windows', 'PartsBarn has memory. Each window wants 190 MB, so one more stick should do it.'],
  'Run a second bot': ['Get a second bot going', 'It needs an account of its own.'],
  'Make rent': ['Make rent', 'It leaves my First Plains account on Sunday at midnight. If I miss it I can pay late on their site.'],
  'Buy something from': ['Buy something good from somebody directly', 'The good loot never reaches the Auction Hall. Ask people on LowTide or Tidewire what they have, and meet them in Lowmere.'],
  'Keep two bots': ['Keep both bots running', ''], 'Give the crew a bedtime': ['Give the bots a bedtime', 'They count the hours now, and mine never sleep.'],
  'Fill three supply': ['Fill three supply drives', 'Golden Hour pays the most, and in dollars.'], 'Keep the crew earning': ['Keep the crew earning', ''], 'Hide where': ['Hide where the goods go', 'They follow things from one character to the next. Marguerite has written about it.'],
  'Run 3 bots': ['Get three bots running', 'Another account, another key, and a PC that can take it.'], 'Get the crew off': ['Get the bots off one connection', 'No more than two of them should share one. I can set it for each of them in the bot.'],
  'Beat the Tollkeeper': ['Beat the Tollkeeper', 'His door is at the top of Rustwater Gorge. Three characters around level 13, and a Pikeward to take the hits.'],
  'Finish a week': ['Finish a week at the top of LowTide\'s list', 'Outwork the other crews, make peace with them, or get them out of the way.'], 'Keep the crew digging': ['Keep the crew digging', ''],
  'See through': ['Tell the fake ore from the real ore', 'They planted veins nobody can see. If the bot mines one, it isn\'t a person.'], 'Earn $1,500': ['Earn $1,500 in total', 'That would be more than Copy Barn ever paid me in a month.'],
  'Beat Mother Tallow': ['Beat Mother Tallow', 'The Candle Below, under The Sunken Stair.'], 'Decide how this ends': ['Work out how this ends', 'Vance, Oriel and Dee all want something different from me.'], 'Keep the machine running': ['Keep it all running', 'They keep patching. So do I.'],
};
const jGoal = () => { const g = curGoal() || GOALS[GOALS.length - 1], k = Object.keys(JTXT).find(k => g.t.startsWith(k)), J = g.j || (k ? JTXT[k] : [g.t, g.h || '']); return { t: J[0], h: J[1], s: g.steps ? g.steps() : [] }; };
// Smaller things worth remembering, most pressing first.
function jAlso() {
  const L = [], live = G.accs.filter(a => !a.banned), bn = G.botName || 'my bot', B = weeklyBills(), due = B.rent + B.power + G.owed;
  if (G.down) L.push(`Servers are down until ${hhmm((G.dn || { till: G.t }).till)}.`); else if (needPatch() && G.inst.everdusk) L.push('Everdusk wants an update. Press Update in its launcher.');
  if (G.pcs && G.pcs.length) { const P = G.pcs.map(pcStats), dead = !P.some(p => !p.why), hot = P.some(p => p.hot); if (dead) L.push(`My PC won't run the game. ${P[0].why} ${powerFix(G.pcs[0]) || 'I can sell spare parts, or do a job on Corkboard to pay for new ones.'}`); else if (hot) L.push(`My processor is overheating, so I only get one game window. PartsBarn has a cooler for $${PARTS.k1.usd}. Corkboard jobs pay the same day.`); }
  if (G.hotfix > 0 && has('gather')) L.push(G.hf && G.hf.st === 1 ? `Tinkerbox is still looking for the new addresses.` : G.hf && G.hf.st === 2 ? 'The scan is done. Pick the right addresses in Tinkerbox.' : `${bn} can't find anything in the game since the update. Fix it in Tinkerbox, under Hotfix.`);
  if (G.strike) { const s = strikeOf(G.strike.id); L.push(G.know[s.fix] ? `They patched ${bn} out. Build ${MODULES[s.fix].n} in Tinkerbox to get round it.` : `They patched ${bn} out. Read what changed, then find out on LowTide how people get round it.`); }
  if (G.owed > 0) L.push(`I still owe ${usd(G.owed)} rent. First Plains takes it any day.`); else if (dayNo() > 3 && [3, 4, 5].includes(dow()) && funds() < due) { const g = Math.floor(G.gold / 50) * 50, u = G.flags.b_spark && g >= 100 ? Math.floor(quoteGold(Math.min(g, 2000))) : 0; L.push(`Rent is ${usd(due)} on Sunday. I have ${usd(funds())}.${u ? ' I have gold in the Bank, and Dee can sell some for me, by the fountain in Lowmere.' : ''}`); }
  { const sp = Object.keys(G.drawer || {}).find(k => boughtAt(k) >= 0 && G.pcs.some(p => !fitsPc(p, k))); if (sp) L.push(`The ${PARTS[sp].n} is still in the drawer. I have to shut the computer down to fit it.`); }
  if (G.open && G.open.dee) L.push('Dee asked me something on Murmur.');
  for (const a of live) { const d = (a.sub - G.t) / DAY; if (d < 3) { L.push(d < 0 ? `${a.name}'s subscription ran out.` : `${a.name}'s subscription runs out in ${Math.max(1, Math.ceil(d))} day${d > 1 ? 's' : ''}.`); break; } }
  const nb = Object.keys(G.know || {}).filter(k => MODULES[k] && !G.mods[k] && openMod(k) && !G.dev.some(d => d.id === k) && (MODULES[k].req || []).every(q => G.mods[q])); if (nb.length && G.inst.tinker) L.push(`I have notes on ${nb.slice(0, 2).map(k => MODULES[k].n).join(' and ')}. Build ${nb.length > 1 ? 'them' : 'it'} in Tinkerbox.`);
  if (has('gather') && G.hotfix <= 0 && !G.down && !G.strike && live.length && !live.some(a => a.bot.on)) L.push(`${bn} is switched off. Nobody is earning.`);
  if (has('gather')) { const no = JOBS_ALL.filter(([k, , , mod]) => !has(mod) && !G.know[mod] && openMod(mod)).map(j => j[1].toLowerCase()); if (no.length) L.push(`${bn} can't do these yet: ${no.slice(0, 4).join(', ')}. Ask around on LowTide.`); }
  const s = live.find(a => a.lvl > 1 && ptsLeft(a) > 0); if (s) L.push(`${s.name} has skill points I never spent.`); return L.slice(0, 3);
}
// The story as you would tell it to somebody: which part you're in, how you got here, and where it's going.
const CHAPS = [
  ['One key', () => 'I got laid off from Copy Barn. Rent is due every Sunday. Dee gave me a key to Everdusk, the game Dee plays every night.', 'Learn the game, and find out whether the gold in it is worth real money.'],
  ['Somebody else\'s bot', () => 'People pay real money for gold, and half of Hollow Fields is robots. Dee and I found one called DuskWalker on LowTide. A guy named Grubb wrote it.', 'Let it mine, sell the ore, and see how long it lasts.'],
  ['Our own bot', () => `DuskWalker died. An update moved things around and it couldn't find the game any more. So I\'m writing my own${G.botName ? `. It's called ${G.botName}` : ''}. I do the computer, Dee does the selling.`, 'Get it mining, then keep it alive when the people who make the game notice.'],
  ['More than rocks', () => `${G.botName || 'Our bot'} works, but everybody mines tin and nobody pays for it. Guilds need herbs, wood and fish, by the hundred.`, 'Teach it to gather everything, and sell to the guilds.'],
  ['Teeth', () => 'The guilds know us now, and they want hides. A hide has to be taken off something that bites.', 'Teach it to fight, and to answer when somebody talks to it.'],
  ['A crew', () => 'One character can\'t be in four places. ' + (G.flags.deeOwed !== undefined ? 'Dee gave up a coat for this. ' : '') + 'We need more accounts, more memory, and nobody may notice they all belong to me.', 'Run three bots at once, and hide where the goods go.'],
  ['An empire', () => `We feed half the guilds on the realm. ${G.flags.vance === 'ally' ? 'Vance sets the price and we work with him.' : 'A man named Vance sets the price of gold, and he has noticed.'} Everdusk is getting worse because of people like us, and Dee sees it too.`, 'Decide what all this is for.'],
];
const FAIRCH = ['The honest way', () => 'I switched the bots off. I play Everdusk with my own hands now, and I pay the rent by writing about it.', 'See everything the game has, and make a living from it.'];
const chapNow = () => typeof onFair === 'function' && onFair() ? ['', FAIRCH] : [`CHAPTER ${Math.min(G.stage || 0, 6) + 1} OF 7: `, CHAPS[Math.min(G.stage || 0, 6)]];
function jChap() { const [n, c] = chapNow(); let s = ''; try { s = c[1](); } catch (e) { s = ''; } return `<div class="jh jc">${n}${esc(c[0]).toUpperCase()}</div><div class="ji">${esc(s)}</div><div class="ji"><b>Where this is going:</b> ${esc(c[2])}</div>`; }
// What you know about heat, once you've read it.
function jHeat() {
  if (!G.flags.readCool || !G.accs.some(a => !a.banned && a.heat >= 35)) return []; const a = G.accs.filter(a => !a.banned).sort((p, q) => q.heat - p.heat)[0], c = a && covOf(a), done = a ? Object.keys(COVER).filter(k => (c.n[k] || 0) > COVER[k][2] * .3).map(k => COVER[k][0].toLowerCase()) : [];
  return ['Over 70, a Game Master could turn up any time. When the servers go down for maintenance they check everybody over 55.', 'What helps: playing it myself, finishing quests, answering people, staying logged out for a while, or moving to a quiet place.', ...(done.length ? [`Did for ${a.name} today: ${done.join(', ')}.`] : [])];
}
const jAdd = txt => { if (!G || !G.jr) return; const L = G.jr.L; if (L[0] && L[0].x === txt) return; L.unshift({ t: G.t, x: txt }); if (L.length > 80) L.pop(); };
listeners.push((t, d) => {
  if (!G || !G.jr) return; const n = d && d.a && d.a.name, bn = G.botName || 'my bot';
  if (t === 'stage' && CHAPS[d.n]) { jAdd(`--- Chapter ${d.n + 1}: ${CHAPS[d.n][0]} ---`); if (!ui.skip && !wins.journal && $('#fade').hidden && pref.note) openApp('journal'); }
  const X = { goal: () => { const k = Object.keys(JTXT).find(k => d.t.startsWith(k)); return `[x] ${k ? JTXT[k][0] : d.t}`; }, strike: () => `Everything I had running got kicked at the same second. It must be this update. LowTide will be on fire.`, beaten: () => 'Got round it. We\'re back in.', patch: () => `New version of Everdusk today. I should see what people say about it.`, module: () => `Finished writing ${MODULES[d.id].n}.`, warned: () => `Got an official warning for ${n}. Next time it's a suspension.`, suspended: () => `${n} got suspended. It'll be back in a day or two. Let the others cool off.`, banned: () => `They banned ${n}. For good.`, hacked: () => `Somebody got into ${n}'s account. Change that password.`, scammed: () => 'Got scammed. The money never came. Remember the name.', rent: () => d.ok ? `Paid rent. ${usd(d.tot)}.` : `Missed rent. I owe ${usd(d.tot)}.`, hotfixed: () => `${bn} works again.`, wbdown: () => d.got && d.got.length ? `Helped take down ${MOBS[d.k].n}.` : '' };
  if (X[t]) { let s = ''; try { s = X[t](); } catch (e) { s = ''; } if (s) jAdd(s); }
});
// Reading something and saving code both end up in here too.
function jPoll() {
  if (!G) return; if (!G.jr) G.jr = { L: [{ t: G.t, x: G.t > 700 ? 'Started writing things down. My head is full of tin.' : 'First day without a job. Bought a new notebook. Didn\'t write in it. Writing here instead.' }], k: { ...(G.know || {}) }, own: '' };
  for (const k in G.know || {}) if (!G.jr.k[k]) { G.jr.k[k] = 1; if (MODULES[k]) jAdd(`Read how to do this: ${MODULES[k].n}. ${MODULES[k].d}`); }
  if (G.strike && G.flags['read_' + G.strike.id] && G.jr.rd !== G.strike.id) { G.jr.rd = G.strike.id; jAdd(`Read the patch notes. "${strikeOf(G.strike.id).notes[0]}" So that's what happened.`); }
  const c = curTab(); if (wins.web && c && !c.load && /\/t\/cool$/.test(c.url) && !G.flags.readCool) { G.flags.readCool = 1; jAdd('Read a thread about getting heat down. Copied the useful parts to the top.'); }
  if (!jPoll.up && $('#fade').hidden) { jPoll.up = 1; if (pref.note && !wins.journal && !$('.win')) openApp('journal'); } if (wins.journal) jDraw(wins.journal);
}
function jDraw(w) {
  const e = w.bd.querySelector('.jr'); if (!e || !G.jr) return; const g = jGoal(), also = jAlso(), heat = jHeat(); let day = -1, log = ''; for (const l of G.jr.L.slice(0, 24)) { const d = Math.floor(l.t / DAY); if (d !== day) { day = d; log += `<div class="jd">${dateOf(l.t).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' })}</div>`; } log += `<div class="${l.x.startsWith('[x]') ? 'jx' : ''}">${l.x.startsWith('[x]') ? '' : hhmm(l.t) + '  '}${esc(l.x)}</div>`; }
  patchHtml(null, e, `${jChap()}<div class="jh">WHAT I'M DOING</div><div class="jg">[ ] ${esc(g.t)}</div>${g.h ? `<div class="ji">${esc(g.h)}</div>` : ''}${g.s.map(([t, ok]) => `<div class="ji ${ok ? 'jx' : ''}">${ok ? '[x]' : '[ ]'} ${esc(t)}</div>`).join('')}${also.length ? `<div class="jh">DON'T FORGET</div>${also.map(t => `<div>- ${esc(t)}</div>`).join('')}` : ''}${heat.length ? `<div class="jh">ABOUT HEAT</div>${heat.map(t => `<div>- ${esc(t)}</div>`).join('')}` : ''}<div class="jh">DIARY</div>${log}`);
}
APPS.journal = { n: 'journal.txt', ic: 'notes', w: 330, h: 500, flush: 1, menus: ['File', 'Edit', 'Help'], title: () => 'journal.txt - Notepad', render: () => null, x: () => innerWidth - 342, y: 8, init: w => { w.bd.innerHTML = '<div class="jr main"></div><textarea class="pad jown" spellcheck="false" aria-label="My own notes" placeholder="Write your own notes here"></textarea>'; const t = w.bd.querySelector('textarea'); t.value = (G.jr && G.jr.own) || ''; t.addEventListener('input', () => { if (G.jr) G.jr.own = t.value; }); jPoll(); jDraw(w); } };
setInterval(() => jPoll(), 700);

// The thread that explains how to get heat down again.
TH.push({ id: 'cool', b: 'General', t: 'how do you get the number back DOWN', by: 'eelmother', when: () => has('heatmon'), p: [['eelmother', 'mine is at 60 and i would like it to not be'], ['Hollis', 'Take the mouse yourself for a while. Gather a bit, fight a bit, hand in a quest, answer when somebody talks to you. They look at the whole day, so an hour of being a person hides a lot of not being one.'], ['darkpike', 'or just log off?? it drops while you\'re gone'], ['Marguerite', 'And don\'t stand where the Game Masters stand. If there is a crowd of them in one zone, work in another.'], ['wick_', 'Over 70 somebody looks at you every hour. Tuesdays they look at everyone over 55. So don\'t be over 55 on a Monday night.'], ['eelmother', 'i am going to finish a QUEST. like an animal']] });
