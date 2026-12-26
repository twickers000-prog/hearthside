// Idle Hands - buying parts for the PC, and more than one computer. The fitting itself is in casework.js.

const SLOTW = { case: 'Case', board: 'Motherboard', psu: 'Power supply', vid: 'Graphics slot', cpu: 'Processor socket', cool: 'Cooler', ram: 'Memory slot', fan: 'Fan mount' };
const slotName = (pc, s) => { const k = slotKind(s), n = slotsIn(pc).filter(q => slotKind(q) === k).length; return SLOTW[k] + (n > 1 ? ` ${slotNo(s) + 1}` : ''); };
Object.assign(A, {
  psell: k => { if (!partBack(k)) return; beep(1040, .07, 'triangle', .1); },
  part: k => { const p = PARTS[k]; if (p && spend(p.usd, `PartsBarn: ${p.n}`)) { buyPart(k); toast(p.n, 'It\'s in your parts drawer. Shut the computer down to fit it.', 'good', 'app|shut'); } },
  partset: x => { const L = x.split('+').filter(k => PARTS[k]); if (L.length && spend(L.reduce((s, k) => s + PARTS[k].usd, 0), `PartsBarn: ${L.map(k => PARTS[k].n).join(' and ')}`)) { L.forEach(buyPart); toast('PartsBarn', 'Both are in your parts drawer. Shut the computer down to fit them, supply first.', 'good', 'app|shut'); } },
  usedpc: () => { if (G.pcs.length >= PC_NAMES.length) return; if (spend(USED_PC, 'PartsBarn: second-hand PC')) { G.pcs.push(newPc()); ui.pc = G.pcs.length - 1; toast('Second-hand PC', `It's in the ${PC_NAMES[ui.pc].split(' ')[0].toLowerCase()}. It runs one game window until you improve it.`, 'good', 'app|computer'); } },
});
listeners.push((t, d) => { if (t === 'gotpart') toast(PARTS[d.id].n, 'It\'s in your parts drawer. Shut the computer down to fit it.', 'good', 'app|shut'); });
for (const k of ['part', 'usedpc']) { const f = A[k]; A[k] = x => { if (!ppOk()) return toast('PartsBarn', 'They only take PigeonPay.', 'bad', 'go|www.pigeonpay.com'); if (funds() < (k === 'part' ? PARTS[x].usd : USED_PC)) return toast('PartsBarn', 'You don\'t have enough money.', 'bad'); f(x); }; }

// ---------- Tinkerbox: hotfix, test run, recorder, log ----------
const TB = [['code', 'Modules'], ['fix', 'Hotfix']];
function hotfixTab() {
  const h = hfOf(), wait = h && hfWhy(); if (!h) return `<h2>Hotfix</h2><p class="good">${esc(appName())} is reading the right addresses.</p><p class="sm">Every patch moves things around in the game's memory, and a bot that looks in the old places stops working. When that happens, you fix it here.${G.flags.hfs ? ` You've made ${G.flags.hfs} so far.` : ''}</p>`;
  if (h.st === 0) return `<h2>Hotfix for ${verNo()}</h2><p>The patch moved everything. ${esc(appName())} is looking in the old places and finding nothing.</p>${wait ? `<p class="warn">${wait}</p>` : ''}<p>${btn('Scan the new version', 'hfscan', '', { cls: 'pri', dis: !!wait })}</p><p class="sm">Takes about ${has('autofix') ? 'half an hour' : 'an hour'}. You can play by hand meanwhile.</p>`;
  if (h.st === 1) return `<h2>Scanning everdusk.exe</h2>${meter(1 - h.left / h.tot)}<div class="log hfl">${[...Array(7)].map((_, i) => `<div>${hexAt(((G.t * 7 + i * 131) % 997) / 997)}  ${['skip', 'code', 'text', 'skip', 'maybe', 'skip', 'sound of birds'][(Math.floor(G.t / 2) + i) % 7]}</div>`).join('')}</div>`;
  const a = first() || G.accs[0]; return `<h2>Pick the right addresses</h2><p>Three places might hold each thing. Only one has the right number in it. This is what ${esc(a ? a.name : 'your character')} looked like when it scanned:</p>${h.rows.map((r, i) => `<div class="card hfr ${r.bad ? 'no' : ''}"><div class="row"><b>${r.n}</b><span class="sp"></span><span>should be <b class="num">${esc(r.want)}</b></span></div><div class="hfc">${r.c.map((c, j) => btn(`<span>${c.at}</span><b>${esc(c.v)}</b>`, 'hfpick', i + ':' + j, { cls: r.sel === j ? 'on' : '' })).join('')}</div></div>`).join('')}${ui.hfErr ? `<p class="bad"><b>${esc(ui.hfErr)}</b></p>` : ''}<p>${btn('Apply hotfix', 'hfapply', '', { cls: 'pri', dis: h.rows.some(r => r.sel < 0) })}</p>`;
}
Object.assign(A, {
  tbox: k => { ui.tab.tb = k; openApp('bench'); }, hfscan: () => { const e = hfScan(); if (e) toast('Tinkerbox', e, 'bad'); }, hfpick: x => { const [i, j] = x.split(':').map(Number); ui.hfErr = ''; hfPick(i, j); }, hfapply: () => { const e = hfApply(); ui.hfErr = e; if (e) beep(220, .18); },
});
Object.assign(C, { swhere: (x, v) => { st(x)[2].where = v; }, coolat: (x, v) => { acc(x).bot.cool = +v; }, rota: (x, v, e) => { G.rota = e.checked ? 1 : 0; } });
listeners.push((t, d) => { if (ui.skip) return; if (t === 'hffound') toast('Hotfix scan done', 'Pick the right addresses, then apply it.', '', 'tbox|fix'); if (t === 'patched' && G.hotfix > 0) toast(`${appName()} stopped working`, 'It can\'t find anything in the game any more.', 'bad', 'app|puppet'); if (t === 'swapin') toast(appName(), `${d.was.name} is resting. ${d.a.name} took over.`, '', 'app|puppet'); if (t === 'ducked') toast(appName(), `${d.a.name} saw a Game Master and logged off.`, '', 'app|puppet'); if (t === 'moth') toast('Your Bank looks lighter', `${cash(d.n)} is missing.`, 'bad', G.inst.guard ? 'app|guard' : 'go|www.houseguard.org'); });
Object.assign(skipEv, { swapin: d => `${d.was.name} went to rest and ${d.a.name} took over.`, ducked: d => `${d.a.name} logged off when a Game Master came by.` });

// ---------- MyBot: what you can do about heat ----------
function coverCard(a) {
  if (a.heat < 15 && !a.warn) return ''; const c = covOf(a), K = Object.keys(COVER), left = K.reduce((s, k) => s + COVER[k][2] - (c.n[k] || 0), 0);
  return `<details class="cov" ${ui.covOpen === false ? '' : 'open'}><summary data-a="covt">Bring it down: act like a person</summary><p class="sm">${a.bot.on ? 'Take over and play this character yourself.' : a.online ? 'You have the mouse. Everything you do by hand counts.' : 'Log in and play this character yourself.'} Today that can take off up to ${Math.round(left)} more.</p><div class="covl">${K.map(k => `<div><span>${COVER[k][0]}</span>${meter((c.n[k] || 0) / COVER[k][2], 'good')}<b>${Math.round(c.n[k] || 0)} of ${COVER[k][2]}</b></div>`).join('')}</div><p class="sm">${ZONES[a.zone].n}: ${watchWord(a.zone).toLowerCase()}. ${watchOf(a.zone) >= 25 ? 'Working somewhere else keeps it lower.' : 'Nobody is watching here.'}</p></details>`;
}
let crewOpts = a => !['cooloff', 'rounds', 'rota', 'lookout'].some(has) ? '' : `<h3>Staying out of trouble</h3>${has('cooloff') ? `<div class="card"><b>Cool-off</b> <span class="sm">When it hits your heat limit it potters about like a person, and goes back to work under 25.${a.cooling ? ' <b class="warn">Cooling off now.</b>' : ''}</span></div>` : ''}${has('rota') ? `<div class="card"><label><input type="checkbox" data-c="rota" ${G.rota ? 'checked' : ''}> <b>Rota</b></label> <span class="sm">Swap hot accounts for rested ones, and keep every game window busy. Each account needs a plan of its own.</span></div>` : ''}${has('lookout') ? '<div class="card"><b>Lookout</b> <span class="sm">Always on. Logs off when a Game Master comes near, two times in three.</span></div>' : ''}`;
A.covt = () => { ui.covOpen = ui.covOpen === false; };

// ---------- going out to a job ----------
function startWork(mins, who, done) {
  save(); ui.rep = null; ui.skip = { h: mins / 60, job: who, left: mins / MIN_PER_SEC, tot: mins / MIN_PER_SEC, was: tally(), ev: [], stage: G.stage, work: G.t, open: 0, n: 0, t0: G.t, stop: '', done };
  openWin('work', { fixed: 1, ic: 'folder', w: 360, h: 170, title: () => 'Out at a job', render: () => { const S = ui.skip; return `<h2>${esc(who)}</h2><p>You put your shoes on and go round there.</p>${meter(S ? 1 - S.left / S.tot : 1)}<p class="r">${clock(G.t)}</p>`; } });
}
A.dojob = x => { const [i, k] = x.split(':').map(Number); if (ui.skip || !jobLeft(i)) return; const ok = k === 2, m = jobMins(i); doOddJob(i, k); if (jobTalk(i)) return toast(ok ? 'They wrote back' : 'That wasn\'t it', ok ? `${JOBS[i][6]} $${JOBS[i][5]} is on its way.` : 'They tried it. It made things worse, politely.', ok ? 'good' : 'bad', 'go|www.corkboard.net'); startWork(m, JOBS[i][0], () => { closeWin('work'); toast(ok ? 'Job done' : 'That wasn\'t it', ok ? `${JOBS[i][6]} $${JOBS[i][5]} is on its way.` : 'You came home without being paid.', ok ? 'good' : 'bad', 'go|www.corkboard.net'); }); };

// ---------- viruses you can see, and a cat ----------
{ const g0 = go; go = u => { if (G && G.bug && G.bug.home && String(u).replace(/^https?:\/\//, '') === 'www.porchlight.net') u = 'www.finditfast.biz'; return g0(u); }; }
A.gullgo = () => {}; const CAT = f => pix(24, 16, p => { const c = '#2e2a34', l = '#4a4454'; p.r(4, 6, 12, 5, c); p.r(5, 5, 10, 1, l); p.r(15, 2, 6, 6, c); p.r(15, 1, 1, 1, c); p.r(20, 1, 1, 1, c); p.r(16, 4, 1, 1, '#d8e84a'); p.r(19, 4, 1, 1, '#d8e84a'); p.r(1, f ? 1 : 2, 2, 5, c); p.r(2, 5, 3, 2, c); (f ? [5, 8, 12, 15] : [4, 7, 13, 16]).forEach(x => p.r(x, 11, 2, 4, c)); }, [230, 226, 240]);
{ const b0 = buildIcons; buildIcons = () => { b0(); let e = document.getElementById('cat'); if (G && G.inst.deskcat) { if (!e) { e = document.createElement('div'); e.id = 'cat'; e.title = 'DeskCat. Right-click to put it out.'; e.innerHTML = `<img alt="" src="${CAT(0)}"><img alt="" src="${CAT(1)}">`; e.addEventListener('click', () => { beep(620, .09, 'triangle', .08); beep(480, .16, 'triangle', .07, .09); }); e.addEventListener('contextmenu', q => { q.preventDefault(); q.stopPropagation(); showMenu(q.clientX, q.clientY - 40, [['Put the cat out', 'catout', '']]); }); $('#desk').appendChild(e); } } else if (e) e.remove(); }; }
A.catout = () => { G.inst.deskcat = 0; buildIcons(); };

// ---------- MyBot: every kind of work, and what stands in the way ----------
const HEAT_AT = [[0, 'never'], [35, '35'], [45, '45'], [52, '52'], [60, '60'], [68, '68']];
// Everything it already knows how to do, one click each. The steps above are the same thing with the details filled in.
function workList(a) {
  const max = planSlots(), room = a.bot.steps.length && a.bot.steps.length < max, cur = k => a.bot.steps.some(s => s.job === 'gather' ? NODES[s.what].skill === k : (s.job === 'hunt' ? 'hunt' : s.job) === k), L = jobList(a).filter(j => j.ok); if (L.length < 2) return '';
  return `<h3>Other work it knows</h3><div class="jobl">${L.filter(j => !cur(j.k)).map(j => `<div>${j.item ? itemImg(j.item) : `<img class="px" alt="" src="${art(...({ sell: ['bag', '#ffd76a'], quest: ['scroll', '#e8d8a8'], supply: ['bag', '#a5713f'], dungeon: ['mapi', '#c8a868'] }[j.k] || ['bag', '#a5713f']))}">`}<div><b>${j.n}</b>${a.sk[j.k] !== undefined && SKILLS[j.k] ? ` <span class="sm">skill ${a.sk[j.k]}</span>` : ''}<br><span class="sm">${esc(j.txt)}</span></div><div class="jb">${btn('Do this instead', 'setjob', `${a.id}:${j.k}:0`)}${room ? btn('Do this after', 'setjob', `${a.id}:${j.k}:1`) : ''}</div></div>`).join('')}</div>`;
}
A.setjob = x => { const [i, k, add] = x.split(':'), a = acc(i), n = setJob(a, k, +add); if (!n) return; beep(620, .07); if (a.bot.on) toast(appName(), `${a.name} is moving on to ${n.toLowerCase()}.`); else toast('Work changed', `${a.name} does ${n.toLowerCase()} next. Press Start when you're ready.`); };

// ---------- the clock somebody made ----------
{ const b0 = buildIcons; let tm = 0; buildIcons = () => { b0(); let e = document.getElementById('lclk'); if (!G || !G.inst.lclock) { if (e) e.remove(); return; } if (e) return;
  e = document.createElement('div'); e.id = 'lclk'; e.title = 'Lowmere time. Right-click to put it away.'; e.innerHTML = `<b></b><small></small>${[...Array(9)].map((_, i) => `<i style="left:${6 + i * 11}%;animation-delay:-${(i * 37 % 100) / 90}s"></i>`).join('')}`; const P = G.lclk || [innerWidth - 160, 330]; e.style.left = clamp(P[0], 0, innerWidth - 130) + 'px'; e.style.top = clamp(P[1], 0, innerHeight - 110) + 'px';
  e.addEventListener('pointerdown', q => { if (q.button) return; const x = q.clientX - e.offsetLeft, y = q.clientY - e.offsetTop; e.setPointerCapture(q.pointerId); e.onpointermove = m => { e.style.left = m.clientX - x + 'px'; e.style.top = m.clientY - y + 'px'; }; e.onpointerup = () => { e.onpointermove = e.onpointerup = null; if (G) G.lclk = [e.offsetLeft, e.offsetTop]; }; });
  e.addEventListener('contextmenu', q => { q.preventDefault(); q.stopPropagation(); showMenu(q.clientX, q.clientY, [['Put the clock away', 'clockoff', '']]); }); $('#desk').appendChild(e);
  const t = () => { if (!G) return; e.firstChild.textContent = hhmm(G.t); e.children[1].textContent = clock(G.t).split(', ').slice(0, 2).join(', '); }; t(); clearInterval(tm); tm = setInterval(t, 1000); }; }
A.clockoff = () => { G.inst.lclock = 0; buildIcons(); };
