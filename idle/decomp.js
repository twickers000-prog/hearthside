// Idle Hands - other people's programs do nothing for your bot. You open them in Tinkerbox, find the part that does the work, build it into your own, and install it yourself.
Object.assign(MODULES, {
  floatw:  { n: 'Float watcher', g: 'Jobs', hrs: 3, st: 3, req: ['herbs'], d: 'Watches the float and pulls at the right moment. Fish come in faster.' },
  veinmap: { n: 'Vein map', g: 'Jobs', hrs: 3, st: 2, req: ['gather'], d: 'Knows where every vein stands before it looks. Mining goes faster.' },
  manners: { n: 'Manners', g: 'Humanizers', hrs: 3, st: 3, req: ['gather'], d: 'Says sorry when it bumps into people. Fewer of them report it.' },
});
// What the useful part looks like once it's taken apart. [file, KB, the giveaway line, what you're looking for]
const PARTX = {
  gather: ['', 0, 'if (n->kind == TIN && dist(p, n) < 40)\n        use(p, n);', 'the part that mines'], floatw: ['', 0, 'if (float_y(p) - last_y > 4)\n        reel_in(p);', 'the part that catches the fish'], veinmap: ['', 0, 'goto_xy(p, VEINS[p->zone][i].x, VEINS[p->zone][i].y);', 'the part that knows where the veins are'], manners: ['', 0, 'if (bumped(p, other))\n        say(p, SORRY[rand() % 5]);', 'the part that says sorry'],
  herbs: ['greenthumb.exe', 61, 'if (n->kind == HERB || n->kind == TREE || n->kind == FISH)\n        use(p, n);', 'the part that picks things'], refine: ['smelter03.exe', 44, 'send_craft(p, recipe, vault[recipe->raw] / recipe->need);', 'the part that does the smelting'], sell: ['hammertime.exe', 52, 'if (price(item) >= floor)\n        list_auction(p, item, vault[item]);', 'the part that sells'],
  equip: ['dressup.exe', 23, 'if (loot->power > worn[loot->slot]->power)\n        wear(p, loot);', 'the part that changes clothes'], ability: ['sparkler.exe', 31, 'if (cooldown_left(p, s) == 0)\n        cast(p, s);', 'the part that casts'], food: ['lunchbox.exe', 19, 'if (p->hp * 2 < p->hp_max)\n        eat(p, best_food());', 'the part that eats'],
  smith: ['anvil_beta.exe', 70, 'if (have_all_parts(r))\n        hammer(p, r);', 'the part that makes weapons'], rhythm2: ['humanclick2.exe', 38, 'Sleep(MY_GAPS[shuffle(i) % N_GAPS]);\n    click(p);', 'the part that times the clicks'], path2: ['scenicroute.exe', 47, 'r = rand() % 5;\n    walk_route(p, ROUTES[r]);', 'the part that picks a way to walk'],
  sched2: ['nightshift.exe', 28, 'if (minutes_on(p) > 90 + rand() % 60)\n        log_out_for(p, 25);', 'the part that takes breaks'], sight: ['xrayspecs.exe', 66, 'n = read_mem(client, NODE_LIST + i * 0x4C);\n    draw_dot(n);', 'the part that sees the nodes'], party: ['conga.exe', 90, 'if (everyone_here(group))\n        attack(p, leader->target);', 'the part that keeps a group together'],
  lite: ['blindfold.exe', 35, 'patch(client, DRAW_LEAVES, NOP);', 'the part that saves memory'], lookout: ['meerkat.exe', 41, 'if (who->level == 0 && who->age_ms < 1000)\n        log_out(p);', 'the part that spots Game Masters'], supply: ['mulecart.exe', 49, 'if (vault[want] > 0)\n        hand_over(p, board, want);', 'the part that makes deliveries'], mule1: ['smallchange.exe', 26, 'n = 11 + rand() % 23;\n    deposit(p, n);', 'the part that moves the goods'], decoy: ['fakefinder.exe', 33, 'if (n->left == n->left_yesterday)\n        skip(n);', 'the part that spots the fakes'],
};
const JUNKX = [['CreateWindow("MAIN", 320, 240);\n    draw_logo(hwnd);', 'That only draws the window.'], ['PlaySound("tada.wav");', 'That plays a sound. It isn\'t even a good sound.'], ['f = fopen("settings.ini", "w");\n    fputs(options, f);', 'That saves the settings.'], ['if (runs++ > 10)\n        show_box("PLEASE REGISTER");', 'That asks people to register.'], ['strcpy(title, "made by ME not by grubb");', 'That\'s just somebody\'s name.'], ['while (hour() == 4)\n        Sleep(60000);', 'That waits. It doesn\'t know what for.'], ['tray_icon(hwnd, ICON_SMALL);', 'That puts an icon by the clock.'], ['if (debug)\n        printf("here\\n");', 'That prints the word "here". Everybody has one of those.']];
const BADX = { key: 'log = record_keys();\n    send_mail("friend@hotpost.ru", log);', gold: 'if (logged_in(p))\n        give_gold(p, "msmoth", 40);', zomb: 'for (i = 0; i < 5000; i++)\n        send_mail(address_book[i], me);', ad: 'open_popup("partneroffers.biz", 9);', dial: 'dial("900-555-0143");', home: 'set_home_page("finditfast.biz");' };
const TOOLX = { fishf: ['floatw', 'fishfinder 0.2. it finds fish. it does not do rocks.\n\nit was made for a bot nobody has any more, so it won\'t start by itself. take what you want from it.'], minem: ['veinmap', 'MineMate final.\n\nMineMate itself wants an older version of the game and won\'t run. The map of every vein in it is still good. Do what you like with it. I got a job.'], sorry: ['manners', 'auto-apologiser. this is a piece of a bot, not a whole bot. sorry about that.\n\nsorry in advance as well.'], walker: ['gather', 'DuskWalker 1.2 by grubb. dont ask for iron.'], walker13: ['gather', 'DuskWalker 1.3 by grubb. last one.'] };
['fishf', 'minem', 'sorry'].forEach(k => { delete FILES[k].ok; });
for (const k in PARTX) if (PARTX[k][0]) FILES['x_' + k] = { f: PARTX[k][0], n: PARTX[k][0].replace(/\.exe$/, ''), mb: PARTX[k][1] / 1000, sec: 3, ic: 'zip', lic: '' };
const modIn = id => /^x_/.test(id) ? id.slice(2) : /^rb_/.test(id) ? rbIdea(id.slice(3)) : TOOLX[id] ? TOOLX[id][0] : '', isPart = id => /^x_/.test(id) || id === 'fishf' || id === 'minem' || id === 'sorry';
const onDisk = id => !!(G.files[id] || (G.had && G.had[id])), exeOf = k => PARTX[k] && PARTX[k][0] ? 'x_' + k : '';
const exeName = id => /^rb_/.test(id) ? RB[id.slice(3)].n : FILES[id].f;
// What the forum shows when somebody attached a program instead of writing out the code.
const attachX = k => { const id = 'x_' + k; return `<b>${esc(FILES[id].f)}</b> <span class="sm">(${PARTX[k][1]} KB)</span><br>${G.mods[k] ? 'Already in your bot.' : G.know[k] ? 'You took this one apart.' : onDisk(id) ? 'You already have it.' : G.dl.some(d => d.id === id) ? 'Downloading...' : btn('Download', 'dl', id)}`; };

// ---------- opening one from the desktop ----------
{ const o0 = openSetup; openSetup = (id, force) => {
  if (!isPart(id)) return o0(id, force); const f = FILES[id], T = TOOLX[id];
  openWin('part:' + id, { ic: 'zip', w: 400, h: 230, title: () => f.f, render: () => `<div class="row" style="flex-wrap:nowrap;align-items:flex-start">${icon('zip', 32)}<div><p><b>${esc(f.f)}</b>, ${mbs(f.mb)}</p><p style="white-space:pre-line">${esc(T ? T[1] : 'This program is a part for somebody else\'s bot. It doesn\'t do anything by itself.')}</p></div></div><p class="row" style="justify-content:flex-end">${G.inst.tinker ? btn('Open with Tinkerbox', 'decopen', id, { cls: 'pri' }) : ''}${btn('Close', 'wx', 'part:' + id)}</p>` });
}; }

// ---------- the decompiler ----------
let decList = () => [...new Set([...Object.keys(G.files), ...Object.keys(G.had || {})])].filter(k => isPart(k) || /^walker/.test(k) || (FILES[k] && FILES[k].bug)).concat(G.shelf && G.shelf.p ? Object.keys(RB).filter(k => rbSt(k).own).map(k => 'rb_' + k) : []);
function decParts(id) {
  const k = modIn(id), r = seeded('dx' + id + (k || '')), J = JUNKX.slice().sort(() => r() - .5).slice(0, 4).map(j => ({ c: j[0], no: j[1] })), b = FILES[id] && FILES[id].bug;
  if (b) J.splice(Math.floor(r() * 4), 1, { c: BADX[b] || BADX.key, bad: 1 }); else if (k && PARTX[k]) J.splice(Math.floor(r() * 4), 1, { c: PARTX[k][2], ok: k }); else if (k) J.splice(Math.floor(r() * 4), 1, { c: `// ${MODULES[k].d}\n    ${k}_tick(p);`, ok: k });
  return J.map((q, i) => ({ ...q, n: 'sub_' + (0x401000 + Math.floor(r() * 0x3000) * 16 + i).toString(16).toUpperCase() }));
}
const decWhy = id => /^walker/.test(id) && !G.flags.dwBroke ? 'It\'s packed. Grubb doesn\'t want anybody looking inside while it still works.' : /^rb_/.test(id) && rbSt(id.slice(3)).open > G.t ? `You've been through this version. The next one is out in ${hrs((rbSt(id.slice(3)).open - G.t) / 60)}.` : '';
function decompTab() {
  const L = decList(), D = ui.dec; if (!L.length) return '<h2>Decompiler</h2><p>Takes a finished program apart so you can read it. Download something first.</p>';
  const side = `<div class="side">${L.map(k => btn(`${esc(exeName(k))}${G.know[modIn(k)] && !/^rb_/.test(k) ? '<br><span class="sm" style="color:inherit">Done</span>' : ''}`, 'decgo', k, { cls: D && D.id === k ? 'on' : '' })).join('')}</div>`; let m = '';
  if (!D || !L.includes(D.id)) m = '<p>Pick a program on the left. Most of what\'s in it is windows and sounds. You want the part that does the work.</p>';
  else { const why = decWhy(D.id), k = modIn(D.id); if (why) m = `<h3>${esc(exeName(D.id))}</h3><p class="warn">${why}</p>`; else if (D.p < 1) m = `<h3>Reading ${esc(exeName(D.id))}</h3>${meter(D.p)}<div class="log hfl">${[0, 1, 2, 3, 4].map(i => `<div>${hexAt(((D.p * 90 | 0) * 37 + i * 131) % 997 / 997)}  ${['push', 'mov', 'call', 'jz', 'ret'][((D.p * 40 | 0) + i) % 5]}   ${pickBy(DCSAID, D.id, (D.p * 14 | 0) + i)}</div>`).join('')}</div>`;
    else { const P = decParts(D.id), q = P[D.i], bad = FILES[D.id] && FILES[D.id].bug; m = `<h3>${esc(exeName(D.id))}</h3><p>${bad ? 'What does this one really do?' : k && PARTX[k] ? `Find ${PARTX[k][3]}.` : k ? `Find ${MODULES[k].n}.` : 'There\'s nothing in here you don\'t already have.'}</p><div class="row dcx">${P.map((q, i) => btn(q.n, 'decsel', i, { cls: D.i === i ? 'on' : '' })).join('')}</div><pre class="code" style="height:128px">${q ? `<b>void</b> ${q.n}(Player *p)\n{\n    ${esc(q.c)}\n}` : ''}</pre>${q && q.bad ? `<p class="bad"><b>That isn't a bot. It's there to rob whoever runs it.</b></p><p>${btn('Delete the file', 'decdel', D.id, { cls: 'pri' })}</p>` : D.done ? '' : `<p>${btn('Copy this part', 'deccopy', D.id, { cls: 'pri', dis: !q })}</p>`}${D.msg ? `<p class="${D.done ? 'good' : 'warn'}">${esc(D.msg)}</p>` : ''}`; } }
  return `<div class="split dcs">${side}<div class="main">${m}</div></div>`;
}
Object.assign(A, {
  decgo: id => { ui.dec = { id, p: 0, i: -1 }; }, decopen: id => { closeWin('part:' + id); ui.dec = { id, p: 0, i: -1 }; ui.tab.tb = 'dec'; openApp('bench'); }, decsel: i => { if (ui.dec) { ui.dec.i = +i; if (!ui.dec.done) ui.dec.msg = ''; } },
  deccopy: id => { const D = ui.dec, q = D && decParts(id)[D.i]; if (!q || D.done) return; if (!q.ok) { D.msg = q.no; beep(220, .12); return; } const k = q.ok; if (/^rb_/.test(id)) rbTear(id.slice(3)); G.know[k] = 1; D.done = k; D.msg = `Got it. ${MODULES[k].n} is in your notes, under Modules.`; snd('chime'); if (G.files[id]) { delete G.files[id]; (G.had || (G.had = {}))[id] = 1; buildIcons(); } },
  decdel: id => { A.dldel(id); ui.dec = null; }, modin: k => { const e = modInstall(k); if (e) toast('Tinkerbox', e, 'bad'); },
});
{ const s0 = slowTicks; slowTicks = dt => { s0(dt); const D = ui.dec; if (D && D.p < 1 && !decWhy(D.id)) { D.p = Math.min(1, D.p + dt / 2.2); if (D.p >= 1) D.parts = 1; } }; }

// ---------- a finished module waits until you install it ----------
const holdBuild = id => { (G.made || (G.made = {}))[id] = 1; G.know[id] = 1; emit('compiled', { id }); return true; };
function modInstall(k) { if (!G.made || !G.made[k]) return ''; const miss = (MODULES[k].req || []).find(q => !G.mods[q]); if (miss) return `Install ${MODULES[miss].n} first.`; delete G.made[k]; G.mods[k] = 1; emit('module', { id: k }); return ''; }
{ const d0 = devState; devState = id => G.made && G.made[id] && !G.mods[id] ? 'made' : d0(id); }
listeners.push((t, d) => { if (t === 'compiled' && !ui.skip) { toast('Tinkerbox', `${MODULES[d.id].n} compiled. It isn't in ${appName()} until you install it.`, 'good', 'tbox|code'); beep(660, .1, 'triangle', .1); } });
{ const j0 = jAlso; jAlso = () => { const L = j0(), m = Object.keys(G.made || {})[0]; if (m) L.unshift(`${MODULES[m].n} is finished. I still have to install it, in Tinkerbox.`); else { const f = decList().find(k => isPart(k) && !G.know[modIn(k)] && openMod(modIn(k))); if (f && G.inst.tinker) L.push(`I downloaded ${FILES[f].f}. I could take it apart in Tinkerbox.`); } return L.slice(0, 5); }; }
{ const l0 = loadGame; loadGame = o => { l0(o); for (const k of ['fishf', 'minem', 'sorry']) if (G.inst[k]) { delete G.inst[k]; (G.had || (G.had = {}))[k] = 1; } for (const k in RB) if (G.shelf && G.shelf.p && G.shelf.p[k] && !G.mods.gather) break; }; }
relSpeed = (a, sk) => a.bot.on && (sk === 'fishing' && has('floatw') || sk === 'mining' && has('veinmap')) ? 1.08 : 1;

// ---------- Tinkerbox: three pages ----------
TB.length = 0; TB.push(['code', 'Modules'], ['dec', 'Decompiler'], ['fix', 'Hotfix']);
function modTab() {
  const cur = G.dev[0], vis = k => !G.mods[k] && G.know[k] && openMod(k), made = Object.keys(G.made || {}), todo = Object.keys(MODULES).filter(k => vis(k) && !['made', 'queued'].includes(devState(k))), stale = Object.keys(G.stale || {}).filter(k => G.mods[k] && !G.dev.some(d => d.id === k)), inn = Object.keys(G.mods);
  const need = k => (MODULES[k].req || []).filter(q => !G.mods[q] && !(G.made || {})[q]), row = (k, mid, end) => `<div class="mdr"><div class="sp"><b>${MODULES[k].n}</b><br><span class="sm">${MODULES[k].d}</span>${mid ? `<br><span class="sm warn">${mid}</span>` : ''}</div>${end}</div>`;
  return `${rqCard()}${cur ? `<h3>Compiling</h3><pre class="code" style="height:128px">${codeFor(cur)}</pre>${G.dev.map((d, i) => `<div class="row" style="margin-bottom:5px"><span style="width:150px">${MODULES[d.id].n}</span><div class="sp">${meter(1 - d.left / d.tot)}</div><span class="num">${i ? 'Queued' : hrs(d.left)}</span>${btn('Cancel', 'undev', d.id)}</div>`).join('')}` : ''}
    ${made.length ? `<h3>Finished, not installed</h3>${made.map(k => row(k, '', btn(`Install in ${esc(appName())}`, 'modin', k, { cls: 'pri' }))).join('')}` : ''}${stale.length ? `<h3>Out of date</h3>${stale.map(k => row(k, '', btn(`Retune, ${retuneHrs(k)} h`, 'dev', k, { cls: 'pri' }))).join('')}` : ''}
    <h3>My notes</h3>${todo.map(k => { const s = devState(k), m = MODULES[k]; return row(k, s === 'locked' ? `Needs ${need(k).map(q => G.know[q] || G.mods[q] ? MODULES[q].n : 'something I haven\'t found yet').join(' and ')}` : s === 'cred' ? `The libraries need LowTide standing ${m.cred}` : '', s === 'ready' ? btn(`Build, ${m.hrs} h${m.usd ? ', $' + m.usd : ''}`, 'dev', k, { cls: 'pri', dis: (m.usd || 0) > funds() }) : ''); }).join('') || `<p class="sm">${inn.length ? 'Nothing left to build.' : 'Empty.'} Notes come from code people post, and from programs you take apart.</p>`}
    ${inn.length ? `<h3>Installed in ${esc(appName())}</h3><p class="mdi">${inn.map(k => `<span title="${esc(MODULES[k].d)}">${MODULES[k].n}</span>`).join('')}</p>` : ''}`;
}
{ const old = APPS.bench.render, code = APPS.bench; code.render = () => {
  if (!G.botName) return old(); if (G.hotfix > 0 && ui.fixSeen !== G.patch + ':' + (G.news[0] || {}).v) { ui.fixSeen = G.patch + ':' + (G.news[0] || {}).v; if (!ui.dec) ui.tab.tb = 'fix'; }
  const t = ['prog', 'dec', 'fix'].includes(ui.tab.tb) ? ui.tab.tb : 'code'; return `${has('gather') && unin('bot') ? `<div class="card row">${icon('puppet', 24)}<b>${esc(appName())} is not installed.</b><span class="sp"></span>${btn('Install it', 'arpin', 'bot', { cls: 'pri' })}</div>` : ''}<div class="tabs">${TB.filter(q => !q[2] || q[2]() || t === q[0]).map(([k, n]) => btn(n + (k === 'fix' && G.hotfix > 0 ? ' !' : ''), 'tab', 'tb:' + k, { cls: t === k ? 'on' : '' })).join('')}</div>${t === 'prog' ? progTab() : t === 'fix' ? hotfixTab() : t === 'dec' ? decompTab() : modTab()}`;
}; }
