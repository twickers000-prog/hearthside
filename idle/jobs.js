// Idle Hands - what the bot can do and what it needs next, the heat limit, and the small programs people post on LowTide. No DOM.

// ---------- every kind of work ----------
const JOBS_ALL = [
  ['mining', 'Mining', 'gather', 'gather', 'tin_ore'], ['herbs', 'Herbs', 'gather', 'herbs', 'feverleaf'], ['wood', 'Woodcutting', 'gather', 'herbs', 'alder'], ['fishing', 'Fishing', 'gather', 'herbs', 'silverfin'], ['hunt', 'Hunting', 'hunt', 'combat', 'rough_hide'],
  ['craft', 'Making things', 'craft', 'refine', 'tin_bar'], ['sell', 'Selling', 'sell', 'sell', ''], ['quest', 'Quests', 'quest', 'quest', ''], ['supply', 'Supply drives', 'supply', 'supply', ''], ['dungeon', 'Dungeons', 'dungeon', 'party', ''],
];
const GATE = { 3: 'First get your bot past the patch that times your clicks. Then answer Dee on Murmur.', 4: 'Gather herbs, wood and fish until they patch against that too, get round it, and have a bot that can refine or sell. Then Dee has an idea about fighting.', 5: 'Hunt with the bot until the Lamplighters start asking questions, teach it to answer, and get through a maintenance Tuesday. Then Dee has an idea about more bots.', 6: 'Keep three bots running and get past the bank patch.' };
function modWhy(k) {
  const m = MODULES[k], need = (m.req || []).find(q => !G.mods[q]); if (G.dev.some(d => d.id === k)) return [`${m.n} is being written in Tinkerbox.`, 'code']; if (need && openMod(k)) { const w = modWhy(need); return [w[0].startsWith('Needs') ? w[0] : `Needs ${MODULES[need].n} first. ${w[0]}`, w[1]]; }
  if (G.know[k]) return [`${m.n} is in your notes. Build it in Tinkerbox.`, 'code']; if (!openMod(k)) return [GATE[m.st] || 'Not yet.', '']; const o = OFFERS.find(o => o.gives.includes(k)); return [o ? `Needs ${m.n}. ${o.who} has it and only trades it. Send them a message on LowTide.${bwOn(k) ? ' People on the Lanternlight fan site have been writing about it too.' : ''}` : `Needs ${m.n}. Somebody said: "${whereabouts(k)}".`, ''];
}
const nodesOf = sk => Object.keys(NODES).filter(k => NODES[k].skill === sk).sort((p, q) => NODES[p].sk - NODES[q].sk), nodeOk = (a, k) => a.sk[NODES[k].skill] >= NODES[k].sk && zoneOpen(zoneWith('nodes', k)) && !toolLack(a, k) && ZONES[zoneWith('nodes', k)].lv <= a.lvl + 4;
const mobsOk = a => Object.keys(MOBS).filter(k => !MOBS[k].elite && zoneWith('mobs', k) && zoneOpen(zoneWith('mobs', k)) && !ZONES[zoneWith('mobs', k)].inst && MOBS[k].lv <= Math.max(1, a.lvl - 1)).sort((p, q) => MOBS[q].lv - MOBS[p].lv);
// { k, n, item, ok, what, txt, next, app }
function jobList(a) {
  return JOBS_ALL.map(([k, n, job, mod, item]) => {
    const J = { k, n, job, item, ok: 0, what: '', txt: '', next: '', app: '' }; if (!has(mod)) { [J.txt, J.app] = modWhy(mod); return J; }
    if (job === 'gather') {
      giveTools(a); const L = nodesOf(k), b = L.filter(q => nodeOk(a, q)).pop(), nx = L[L.indexOf(b) + 1]; if (b) { J.ok = 1; J.what = b; J.item = NODES[b].item; J.txt = `${NODES[b].n}, ${ZONES[zoneWith('nodes', b)].n}`; } else J.txt = toolLack(a, L[0]) || 'Nothing to gather yet.';
      if (nx) { const d = NODES[nx], z = ZONES[zoneWith('nodes', nx)]; J.next = a.sk[k] < d.sk ? `Next: ${d.n} at ${SKILLS[k]} ${d.sk}. You have ${a.sk[k]}.` : !zoneOpen(zoneWith('nodes', nx)) ? `Next: ${d.n}, in a zone that opens with a later patch.` : toolLack(a, nx) ? `Next: ${d.n}. ${toolLack(a, nx)}` : `Next: ${d.n}, in ${z.n}, around level ${z.lv}.`; }
    } else if (job === 'hunt') { const L = mobsOk(a), up = Object.keys(MOBS).filter(q => !MOBS[q].elite && MOBS[q].lv > Math.max(1, a.lvl - 1)).sort((p, q) => MOBS[p].lv - MOBS[q].lv)[0]; if (L[0]) { J.ok = 1; J.what = L[0]; J.item = MOBS[L[0]].drop; J.txt = `${MOBS[L[0]].n}, ${ZONES[zoneWith('mobs', L[0])].n}`; } if (up) J.next = `Next: ${MOBS[up].n} at level ${MOBS[up].lv + 1}.`; if (!has('food')) J.next += ' It can\'t eat when it\'s hurt yet.'; }
    else if (job === 'craft') { const L = Object.keys(RECIPES).filter(q => (RECIPES[q].m === 'smith' ? has('smith') : 1) && a.sk[RECIPES[q].pr] >= RECIPES[q].sk && Object.entries(RECIPES[q].in).every(([i, c]) => vault(i) >= c)).sort((p, q) => ITEMS[q].p - ITEMS[p].p); if (L[0]) { J.ok = 1; J.what = L[0]; J.item = L[0]; J.txt = `${ITEMS[L[0]].n}, from what's in the Bank`; } else J.txt = 'There is nothing in the Bank this character can use.'; }
    else if (job === 'dungeon') { const n1 = G.accs.filter(b => !b.banned && b.lvl >= ZONES.vault.lv).length; J.what = 'vault'; J.ok = n1 >= 3 ? 1 : 0; J.txt = n1 >= 3 ? ZONES.vault.n : `Needs three characters of level ${ZONES.vault.lv}. You have ${n1}.`; }
    else { J.ok = 1; J.what = job === 'sell' ? 'all_raw' : 'any'; J.txt = { sell: 'Raw materials from the Bank', quest: 'Takes them, does them, hands them in', supply: 'Hands over whatever guilds still need' }[job]; } return J;
  });
}
// add: 0 replaces the plan, 1 puts it after what's there.
function setJob(a, k, add) {
  const J = jobList(a).find(j => j.k === k), b = a.bot; if (!J || !J.ok) return ''; const endless = ['sell', 'quest', 'supply'].includes(J.job), s = { job: J.job, what: J.what, until: add && !endless ? 'count' : 'forever', n: J.job === 'dungeon' ? 3 : 40, made: 0, keep: 0, floor: 60, size: 3 };
  if (add && b.steps.length < planSlots()) { b.steps.forEach(q => { if (q.until === 'forever' && !['sell', 'quest', 'supply'].includes(q.job)) { q.until = 'count'; q.n = 40; q.made = 0; } }); b.steps.push(s); b.loop = true; } else { b.steps = [s]; b.i = 0; a.order = null; } return J.n;
}
// What Dee says when you're tired of rocks.
const jobHint = () => { const a = G.accs.find(a => !a.banned); if (!a) return 'make a character first. then we\'ll talk'; if (!has('gather')) return 'herbs, fish, trees, monsters. you can do all of it by hand right now, just click things'; const L = jobList(a).filter(j => j.ok && !['mining', 'sell', 'craft'].includes(j.k)); return L.length ? `didn't you teach ${G.botName || 'the bot'} more than that? open it and give it something else to do. ${L.map(j => j.n.toLowerCase()).slice(0, 3).join(', ')}, whatever. people need all of it` : `the bot only knows rocks. ${has('herbs') ? '' : openMod('herbs') ? 'somebody on LowTide taught theirs to do herbs and trees and fish' : 'we get past this first patch, then we teach it something new'}`; };
const onlyRocks = () => has('herbs') && G.accs.some(a => a.bot.steps.length) && G.accs.every(a => a.bot.steps.every(s => s.job === 'gather' && NODES[s.what].skill === 'mining')) && got(GREENS) < 40;
BEATS.push({ id: 'morejobs', from: 'dee', soon: 1, when: () => G.stage >= 3 && onlyRocks(), lines: () => ['I have sold SO much ore this week. nobody wants any more ore', `${G.botName || 'our guy'} knows other jobs now, right? herbs, trees, fish${has('combat') ? '. fighting' : ''}`, 'open him up and give him something that isn\'t a rock'], opts: [{ t: 'What sells best?', re: ['herbs, if you ask the healers. everybody needs potions', 'and hides. nobody ever wants to skin the thing'] }, { t: 'I like rocks.', re: ['I know you do. diversify anyway'] }] });

// ---------- stop at a heat you choose ----------
// Comes with the heat monitor. Cool-off adds going back to work by itself.
let heatLimit = a => has('heatmon') ? a.bot.cool ?? 60 : 0;
{ const s0 = sleeping; sleeping = a => { const c = heatLimit(a); if (a.bot.on && c && !has('cooloff') && a.heat >= c) { stopBot(a); alog(a, `Heat reached ${Math.round(a.heat)}. Stopped.`); emit('heatstop', { a }); return false; } return s0(a); }; }

{ const s0 = startBot; startBot = a => { const c = heatLimit(a); if (c && !has('cooloff') && a.heat >= c && G.hotfix <= 0) return `Heat is ${Math.round(a.heat)} and your limit is ${c}. Play by hand for a while, or raise the limit.`; return s0(a); }; }

// ---------- goals ----------
Object.assign(goalAt('Teach it to fight'), { h: 'Dee wants hides, and hides come off animals. Somebody on LowTide has written about fighting.', steps: () => [[G.know.combat ? 'Find out how a bot fights' : `Find out how a bot fights. Someone said: "${whereabouts('combat')}"`, !!(G.know.combat || has('combat'))], ['Build it in Tinkerbox', has('combat')], ['Then set your bot to hunting', G.accs.some(a => a.bot.steps.some(s => s.job === 'hunt'))]] });
Object.assign(goalAt('Upgrade the PC'), { steps: () => { const q = pcStats(G.pcs[0]).each || { cpu: 0, ram: 0, vid: 0 }, w = n => `enough for ${n} window${n === 1 ? '' : 's'}`; return [[`Processor: ${w(q.cpu)}`, q.cpu >= 2], [`Memory: ${w(q.ram)}`, q.ram >= 2], [`Graphics: ${w(q.vid)}`, q.vid >= 2]]; } });
Object.assign(goalAt('Run a second bot'), { h: 'Every bot needs an account and a game window of its own.', steps: () => { const n = G.accs.filter(a => !a.banned).length; return [['Buy another game key', n >= 2 || G.logins.some(l => !l.nokey) || G.keys.some(k => !k.spent)], ['Make a second account on the Everdusk site', n >= 2 || G.logins.length > 0], ['Type the key into the launcher and create its character', n >= 2], ['Room for two game windows on your PC', rigStats().clients >= 2], ['Give it a job in your bot, and start both', G.accs.filter(a => a.bot.on).length >= 2]]; } });
{ // Buying loot from somebody isn't needed to move on, so it waits until later.
  const OLD = GOALS.slice(), dm = goalAt('Buy something from'), hunt = GOALS[GOALS.indexOf(dm) + 1]; GOALS.splice(GOALS.indexOf(dm), 1); GOALS.splice(GOALS.indexOf(goalAt('Make rent')) + 1, 0, dm);
  const s0 = sceneInit; sceneInit = () => { s0(); if (!G.gv) { const g = OLD[G.goal]; if (g) G.goal = GOALS.indexOf(g === dm ? hunt : g); G.gv = 1; } if (G.open) for (const k in G.open) if (talkedOver(k) && smallTalk(openBeat(k))) delete G.open[k]; };
}

// ---------- programs from the Releases board ----------
Object.assign(FILES, {
  fishf: { f: 'fishfinder02.zip', n: 'fishfinder 0.2', mb: .1, sec: 3, ic: 'zip', ok: 'It watches the float for you. When you fish by hand, you catch a quarter faster.', lic: 'it finds fish. it does not do rocks. please stop asking.' },
  bell: { f: 'whisperbell.exe', n: 'WhisperBell', mb: .2, sec: 3, ic: 'music', ok: 'A bell rings when somebody whispers you in Everdusk.', lic: 'The bell is loud. That is the point of the bell.' },
  lclock: { f: 'lowmere_clock.exe', n: 'Lowmere Clock', mb: .3, sec: 3, ic: 'setup', ok: 'There\'s a small clock on your desktop. It rains on it. Drag it anywhere, or right-click to put it away.', lic: 'The clock is always right. The rain is not.' },
  minem: { f: 'minemate_final.zip', n: 'MineMate final', mb: .4, sec: 4, ic: 'zip', ok: 'MineMate itself wants an older version of the game. Its map of every vein still works, so your bots mine a twentieth faster.', lic: 'last version. I got a job. be good' },
  sorry: { f: 'autosorry.zip', n: 'Auto-apologiser', mb: .1, sec: 3, ic: 'zip', ok: 'Your bots say sorry when they bump into people. Fewer people report them.', lic: 'sorry in advance.' },
  radar: { f: 'OreRadarXP_setup.exe', n: 'OreRadar XP', mb: .1, sec: 3, ic: 'setup', bug: 'zomb', lic: 'shows ALL ORE on map 100% real. turn off your antivirus first it is jealous' },
  tint: { f: 'tintimer.zip', n: 'TinTimer', mb: .1, sec: 3, ic: 'zip', bug: 'gold', lic: 'counts down to when a vein comes back. leave it running over night' },
});
const HIDDEN_FILE = () => `<i>[Attachment hidden. ${lnk('Register', 'lowtide.ath.cx/register')} to see it.]</i>`, attach = id => G.flags.ltReg ? getFile(id) : HIDDEN_FILE();
[['fishfinder 0.2', 'fishf'], ['a small program that plays a bell', 'bell'], ['desktop clock with Lowmere time', 'lclock'], ['MineMate final', 'minem'], ['auto-apologiser', 'sorry']].forEach(([t, id]) => { const T = TH.find(x => x.t.startsWith(t)), s = T.p[0][1]; T.file = id; T.p[0] = [T.p[0][0], () => `${s}<br><br>${attach(id)}`]; });
TH.push(
  { id: 'radar', b: 'Releases', st: 2, file: 'radar', t: 'OreRadar XP!!! see ALL ore', by: 'gold_man_77', p: [['gold_man_77', () => `Hello friend. This program is show you every ore on the map. Is free today only.<br><br>${attach('radar')}`], ['Hollis', 'One post. Joined this morning. Ninety kilobytes for a whole map.'], ['tinfoil', 'i ran it and now my mom gets emails from me'], ['sysop_mal', 'Leaving this up as a lesson. Scan everything.']] },
  { id: 'tintimer', b: 'Releases', st: 3, file: 'tint', t: 'TinTimer, counts until the vein is back', by: 'xX_miner_Xx', p: [['xX_miner_Xx', () => `works great leave it on all night<br><br>${attach('tint')}`], ['zugzug', 'why does a timer need to see my bank'], ['xX_miner_Xx', 'dont worry about it']] },
);
let relSpeed = () => 1;
{ const s0 = signals; signals = a => { const s = s0(a); if (has('manners') && a.bot.on) s.chat *= .85; return s; }; }
