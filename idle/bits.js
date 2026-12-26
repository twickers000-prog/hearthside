// Idle Hands - the small parts of a bot: everything it should do by itself is something you find, build and switch on. Loads after pals.js.

Object.assign(MODULES, {
  brake: { n: 'Heat stop', g: 'Instruments', hrs: 2, st: 2, req: ['heatmon'], d: 'Stops working when an account reaches a heat you choose. Without it, the bot carries on whatever the number says.' },
  gauge: { n: 'On-screen gauge', g: 'Instruments', hrs: 2, st: 2, req: ['heatmon'], d: 'Draws the heat gauge over the game, so you don\'t have to switch windows to look at it.' },
  tally: { n: 'Run counter', g: 'Instruments', hrs: 2, st: 2, req: ['gather'], d: 'Counts what comes in and writes how many an hour on the control bar.' },
  egg: { n: 'Egg timer', g: 'Instruments', hrs: 2, st: 3, req: ['gather'], d: 'Stops the bot after as many hours as you like.' },
  stone: { n: 'Bell ringer', g: 'Jobs', hrs: 3, st: 3, req: ['gather'], d: 'Rings the Homeward Bell when the bag is full, in place of walking all the way back. Its home has to be in Lowmere.' },
  mend: { n: 'Repair stop', g: 'Combat', hrs: 3, st: 4, req: ['combat'], d: 'Goes past the Forge on the way to the Bank when its gear is worn, and pays with the gold it carries.' },
  sense: { n: 'Common sense', g: 'Combat', hrs: 2, st: 4, req: ['combat'], d: 'Stops after dying twice in three hours. Something out there is clearly stronger than it is.' },
});
MODULES.cooloff.req = ['brake'];
Object.assign(PARTX, {
  gauge: ['dashboard.exe', 22, 'draw_bar(client_window, 8, 8, p->heat);', 'the part that draws over the game'], stone: ['dingdong.exe', 17, 'if (bag_full(p) && ready(p, HOMEWARD_BELL))\n        ring(p);', 'the part that rings the bell'],
  mend: ['patchjob.exe', 25, 'if (p->armor->worn > 50)\n        visit(p, FORGE);', 'the part that goes to the smith'],
});
for (const k of ['gauge', 'stone', 'mend']) FILES['x_' + k] = { f: PARTX[k][0], n: PARTX[k][0].replace(/\.exe$/, ''), mb: PARTX[k][1] / 1000, sec: 3, ic: 'zip', lic: '' };
TH.push(
  { id: 'brake', st: 2, b: 'Scripting', t: 'it doesnt stop. how do i make it stop', by: 'Nyx', when: () => has('heatmon') || G.know.heatmon, p: [['Nyx', 'i went to make toast. heat was 40. i came back and it was 80 and the toast was fine but the account wasnt'], ['Hollis', () => `A number on the screen does nothing by itself. You have to tell the program what to do about it. One line: if it's over sixty, let go.${snip('brake')}`], ['Nyx', 'ONE LINE'], ['Hollis', 'It usually is.']] },
  { id: 'gauge', st: 2, b: 'Releases', t: 'dashboard - put numbers ON the game', by: 'mothwing', when: () => has('heatmon'), p: [['mothwing', () => `I got tired of moving windows about to see one number. This draws on top of the game. It was written for my bot, so take it apart and use what you need.${snip('gauge')}`], ['zugzug', 'can it draw a hat'], ['mothwing', 'It can draw a bar, zugzug.']] },
  { id: 'tally', st: 2, b: 'Scripting', t: 'how much does yours make in an hour', by: 'Silt', when: () => has('gather'), p: [['Silt', 'Ours does 212. We are only asking to be friendly.'], ['eelmother', 'some'], ['Hollis', () => `If you don't know, you can't tell whether a change made it better. Count what goes in the bag and divide by the time.${snip('tally')}`], ['Silt', 'It is 214 now.']] },
  { id: 'egg', st: 3, b: 'Scripting', t: 'fell asleep, bot didnt', by: 'zugzug', p: [['zugzug', '14 hours. FOURTEEN. they sent me a mail with a graph'], ['Marguerite', () => `Decide how long it works before it starts, dear, not after. A kitchen timer will do.${snip('egg')}`], ['zugzug', 'i have a kitchen timer its shaped like a chicken']] },
  { id: 'stone', st: 3, b: 'Releases', t: 'dingdong 1.0', by: 'owlbear_jr', p: [['owlbear_jr', () => `everybody has a homeward bell and nobodys bot rings it. mine does. it only does that, its not a whole bot${snip('stone')}`], ['wick_', 'This is good. Why did none of us think of this.'], ['owlbear_jr', 'i am ELEVEN']] },
  { id: 'mend', st: 4, b: 'Releases', t: 'why is my guy fighting in his underwear', by: 'darkpike', when: () => has('combat'), p: [['darkpike', 'armor broke hours ago. kept fighting. respect'], ['Silt', () => `We make ours stop at the smith on the way home. The spare copy is attached. Do not say where you got it.${snip('mend')}`], ['darkpike', 'got it from silt']] },
  { id: 'sense', st: 4, b: 'Scripting', t: 'it died 31 times to the same wolf', by: 'tinfoil', when: () => has('combat'), p: [['tinfoil', 'the wolf has a name now'], ['wick_', () => `Count how often it dies. Twice in the same evening means stop and wait for a person.${snip('sense')}`], ['tinfoil', 'the name is gary']] },
);
Object.assign(TH_ST, { brake: 2, gauge: 2, tally: 2, egg: 3, stone: 3, mend: 4, sense: 4 });
Object.assign(IDW, { brake: 'I can see the heat go up. Nothing happens when it does.', gauge: 'I keep switching windows to look at one number.', tally: 'I have no idea how much it really brings in.', egg: 'It never knows when to go to bed. Neither do I.', stone: 'It walks past its own bell every single time.', mend: 'Its armor falls apart and it doesn\'t care.', sense: 'It dies, gets up, and walks straight back.' });
IDEAS.splice(1, 0, ['One that knows when to stop', 'brake gauge tally egg']); { const a = IDEAS.find(q => /travels/.test(q[0])), b = IDEAS.find(q => /look after itself/.test(q[0])); if (a) a[1] += ' stone'; if (b) b[1] += ' mend sense'; }

// ---------- what they do ----------
const bitOn = (a, k) => has(k) && a.bot.opt[k] !== false;
heatLimit = a => has('brake') ? a.bot.cool ?? 60 : 0;
{ const s0 = sleeping; sleeping = a => { if (a.bot.on && has('egg') && a.bot.egg && G.t - (a.bot.eggT || G.t) >= a.bot.egg * 60) { stopBot(a); alog(a, `${a.bot.egg} hours are up. Stopped.`); emit('eggstop', { a }); return false; } return s0(a); }; }
// Ringing takes six seconds of standing still. Whatever it wanted to do next can wait.
{ const t0 = think; think = a => {
  if (a.cast) { a.wait = .3; return; } const b = a.bot, s = b.steps[b.i] || {}, full = b.ret || (!s.load && (bagCount(a) >= bagCap(a) || (!/craft|sell|supply/.test(s.job) && haul(a) >= (b.load || 40))));
  if (full && a.zone !== 'town' && !ZONES[a.zone].inst && !ZONES[a.zone].exp && bitOn(a, 'stone') && !homeOf(a).w && !((a.bell || 0) > G.t) && !(a.combat > 0) && !a.ride) { b.ret = true; a.wait = 0; ringBell(a); if (a.cast) return; }
  if (full && a.zone === 'town' && bitOn(a, 'mend') && WEARS.some(k => a.gear[k] && (a.gear[k].wd || 0) >= 50) && fixAll(a) > 0 && a.gold >= fixAll(a)) { b.ret = true; if (goSpot(a, 'forge')) { const c = repair(a); if (c) alog(a, `Had its gear mended for ${cash(c)}.`); a.wait = 1; } return; }
  return t0(a); }; }
const tallyOf = a => a.bot.tl || (a.bot.tl = { t: G.t, n: 0 }), perHour = a => { const T = tallyOf(a), h = (G.t - T.t) / 60; return h < .4 ? 0 : Math.round(T.n / h); };
listeners.push((t, d) => {
  if (!d || !d.a || !d.a.bot) return; const a = d.a, b = a.bot; if (t === 'botstart') { b.eggT = G.t; b.tl = { t: G.t, n: 0 }; }
  if (b.on && (t === 'gathered' || t === 'kill')) tallyOf(a).n += d.q || 1;
  if (t === 'died' && b.on && bitOn(a, 'sense')) { b.dd = [...(b.dd || []).filter(q => G.t - q < 180), G.t]; if (b.dd.length >= 2) { b.dd = []; stopBot(a); alog(a, 'Died twice. Stopped, before it happens a third time.'); emit('sensestop', { a }); } }
  if (!ui.skip && t === 'eggstop') toast(appName(), `${a.name} has worked ${b.egg} hours. I stopped it.`, '', 'pup|' + a.id); if (!ui.skip && t === 'sensestop') toast(appName(), `${a.name} died twice, so I stopped it.`, 'warn', 'pup|' + a.id);
});
// Somebody who already leaned on the old heat limit keeps it. A new player builds it.
{ const n0 = newGame; newGame = (...q) => { const r = n0(...q); G.flags.v24 = 1; return r; }; const l0 = loadGame; loadGame = o => { const r = l0(o); if (!G.flags.v24) { G.flags.v24 = 1; if (G.mods.heatmon) G.mods.brake = G.know.brake = 1; } if (G.mods.cooloff) G.mods.brake = 1; return r; }; }

// ---------- switches for them, and the color of the bar ----------
const EGGH = [[0, 'as long as I like'], [2, '2 hours'], [4, '4 hours'], [6, '6 hours'], [8, '8 hours'], [12, '12 hours']], BARCOL = BSKINS.map(q => q[4]);
C.eggh = (x, v) => { const a = acc(x); if (a) a.bot.egg = +v; };
function bitRows(a) {
  const chk = (k, t) => has(k) ? `<div class="card"><label><input type="checkbox" data-c="opt" data-x="${a.id}:${k}" ${bitOn(a, k) ? 'checked' : ''}> <b>${MODULES[k].n}</b></label> <span class="sm">${t || MODULES[k].d}</span></div>` : '';
  const c = botTag(a).c, L = [has('egg') ? `<div class="card"><b>Egg timer</b> Work for ${sel('eggh', a.id, EGGH, a.bot.egg || 0)}</div>` : '', chk('stone', homeOf(a).w ? `Not in use. Its home is ${esc(homeOf(a).n)}, and the Bank is in Lowmere.` : ''), chk('mend'), chk('sense'), chk('gauge'), chk('tally')].join('');
  return `<h3>Control bar</h3><div class="row bcols"><span>Color for ${esc(a.name)}</span>${BARCOL.map(q => `<button data-a="skc" data-x="a:${a.id}|${q}" class="${q === c ? 'on' : ''}" style="background:${q}" aria-label="${q}"></button>`).join('')}<label><input type="color" data-c="skcol" data-x="a:${a.id}" value="${c}" aria-label="Another color"></label>${btn('More looks', 'app', 'skin')}</div>${L ? `<h3>Small things</h3>${L}` : ''}`;
}
{ const c0 = crewOpts; crewOpts = a => bitRows(a) + c0(a); }

// ---------- over the game ----------
function drawGauge(w, a) {
  let e = w.stage.querySelector('.bhot'); const on = a.online && has('heatmon') && bitOn(a, 'gauge') && !(typeof unin === 'function' && unin('bot')); if (!on) { if (e) e.remove(); return; } if (!e) { e = document.createElement('div'); e.className = 'bhot'; w.stage.appendChild(e); }
  const q = heatEq(a), lim = has('brake') ? heatLimit(a) : 0; e.style.setProperty('--bot', botTag(a).c); patchHtml(null, e, `<span>HEAT</span><i><u style="width:${Math.min(100, a.heat)}%" class="h${heatCls(a.heat) || 'ok'}"></u>${lim ? `<s style="left:${lim}%"></s>` : ''}</i><b>${Math.round(a.heat)}</b><span>${Math.abs(q - a.heat) < 3 ? 'steady' : q > a.heat ? 'rising' : 'falling'}</span>`);
}
{ const b0 = botBar; botBar = (w, a) => { b0(w, a); drawGauge(w, a); if (a.online && a.bot.on && bitOn(a, 'tally')) { const e = w.bar2.querySelector('span'), n = perHour(a); if (e && n) { const t = `, ${n} an hour`; if (!e.textContent.endsWith(t)) e.textContent = e.textContent.replace(/, \d+ an hour$/, '') + t; } } }; }

// ---------- the decompiler remembers ----------
const decKey = id => id + ':' + (modIn(id) || ''), decRead = id => !!(G.decd || {})[decKey(id)], decHave = id => { const k = modIn(id); return !/^rb_/.test(id) && !!k && !!(G.know[k] || G.mods[k] || (G.made || {})[k]); };
const decGo = id => { const h = decHave(id), P = h ? decParts(id) : null; ui.dec = { id, p: h || decRead(id) ? 1 : 0, i: h ? P.findIndex(q => q.ok) : -1 }; if (h) { const k = modIn(id); ui.dec.done = k; ui.dec.msg = `I copied this part already. ${MODULES[k].n} is ${G.mods[k] ? `in ${appName()}` : 'in my notes, under Modules'}.`; } };
A.decgo = decGo; A.decopen = id => { closeWin('part:' + id); decGo(id); ui.tab.tb = 'dec'; openApp('bench'); };
{ const s0 = slowTicks; slowTicks = dt => { s0(dt); const D = ui.dec; if (D && D.parts && !decRead(D.id)) (G.decd || (G.decd = {}))[decKey(D.id)] = 1; }; }
{ const l0 = decList; decList = () => l0().sort((a, b) => (decHave(a) ? 1 : 0) - (decHave(b) ? 1 : 0)); }

// ---------- things programs say while you wait ----------
const pickBy = (L, s, n) => L[Math.floor(seeded(s + n)() * L.length)];
const DLSAID = ['Somebody picked up the phone. Carrying on.', 'The other end is in Finland.', 'Two other people are downloading this.', 'Nobody else is downloading this.', 'Please do not use the kettle.', 'The server says hello.', 'Faster than yesterday.', 'The cable is doing its best.', 'Someone in the house is on the phone.', 'Your friends are asleep. You could be too.', 'Nearly at full speed. This is full speed.', 'The server is somebody\'s bedroom.', 'Lost a bit. Found it again.', 'Resuming. Again.'];
const dlLine = (id, p, left) => { const f = FILES[id], m = Math.ceil(left * MIN_PER_SEC), n = Math.floor(p * 4); return `${(p * f.mb).toFixed(f.mb < 1 ? 2 : 1)} of ${f.mb} MB, about ${m > 90 ? `${Math.round(m / 60)} hours` : m > 1 ? `${m} minutes` : 'a minute'} left<br><span class="sm">${pickBy(DLSAID, id, n)}</span>`; };
const DCSAID = ['strings: "hello mom"', 'a picture of a frog', 'nothing here', 'more nothing', 'somebody\'s phone number', 'a loop that never ends', 'the year, written backwards', 'padding', 'a swear word', 'a very small tune', 'padding, but nicer', 'part of an older program', 'an apology', 'looks important', 'isn\'t important', 'a list of fish', 'a password. it\'s "password"', 'the good bit?', 'a window nobody opens', 'leftovers'];
const CCSAID = ['warning: "friend" was declared but never used', 'warning: unreachable code. unreachable people, too', 'linking patience.lib', 'linking kernel32.lib', 'linking everdusk.lib', '0 errors so far', 'warning: line 41 is too long. nobody has time for this', 'skipping sleep.obj. it is 2004', 'still going', 'warning: comparing apples and oranges', 'optimizing for speed', 'optimizing for looks', 'warning: magic number', 'generating code', 'generating more code', 'warning: this worked yesterday', 'copying from an example', 'removing one semicolon', 'putting the semicolon back', 'note: ask Hollis about this'];
// Every module's code shows its own one or two lines that matter.
{ const c0 = codeFor; codeFor = d => { if (!d || !PARTX[d.id] || !PARTX[d.id][2]) return c0(d); const k = d.id, m = MODULES[k], r = seeded('cc' + k), P = L => L[Math.floor(r() * L.length)];
  const lines = `<i>// ${k}.c - ${esc(m.d)}</i>\n<b>#include</b> "everdusk.h"\n${P(['<b>#include</b> &lt;stdlib.h&gt;', '<b>#include</b> "lucky.h"', '<b>#define</b> A_WHILE 1500', '<b>static int</b> tries = 0;'])}\n\n<b>void</b> ${k}_tick(Player *p)\n{\n    <b>if</b> (${P(['p->hp &lt;= 0', '!p->online', 'p->busy', 'someone_is_looking(p)'])}) <b>return</b>;\n    ${esc(PARTX[k][2])}   <i>// ${P(['this is the bit', 'don\'t touch', 'works. no idea why', 'thank you, stranger', 'fix this later', 'took all night'])}</i>\n}\n\n<b>void</b> ${k}_init(<b>void</b>)\n{\n    register_module("${k}", ${k}_tick);\n    log_line("${m.n} ${P(['loaded', 'ready', 'is awake', 'reporting for work'])}");\n}\n`.split('\n'); return lines.slice(0, Math.max(2, Math.ceil(lines.length * (1 - d.left / d.tot)))).join('\n') + '_'; }; }
{ const m0 = modTab; modTab = () => { const h = m0(), d = G.dev[0]; if (!d) return h; const p = 1 - d.left / d.tot, n = Math.floor(p * 9); return h.replace('</pre>', `</pre><div class="log ccl">${[2, 1, 0].filter(i => n - i >= 0).map(i => `<div>${esc(pickBy(CCSAID, d.id, n - i))}</div>`).join('')}</div>`); }; }
