// Idle Hands - the programs on the computer: putting them on, taking them off, the Control Panel, My Downloads and the Task Manager. Loaded last but one.

Object.assign(ICONS, {
  addrem: p => { p.r(4, 10, 16, 18, '#d8a860'); p.r(4, 10, 16, 2, '#f0cc90'); p.r(10, 10, 4, 18, '#c08c44'); p.disc(20, 12, 8, '#d8e0ec'); p.disc(20, 12, 5, '#b4c4dc'); p.disc(20, 12, 2, '#5a6a80'); p.r(22, 20, 7, 7, '#2a8a3a'); p.r(25, 21, 1, 5, '#fff'); p.r(23, 23, 5, 1, '#fff'); },
  display: p => { crt(p, '#1a8a8a'); p.r(8, 12, 16, 5, '#3aa04a'); p.disc(20, 9, 2, '#ffe07a'); p.line(18, 26, 27, 13, '#e8c060', 3); p.r(16, 25, 4, 4, '#c83a3a'); },
  taskm: p => { crt(p, '#04240a'); [4, 7, 5, 9, 6, 3, 8].forEach((h, i) => p.r(9 + i * 2, 17 - h, 1, h, '#4aff6a')); },
  doodle: p => { p.disc(14, 17, 11, '#e8d4a8'); p.disc(18, 21, 3, '#6a5a40'); p.disc(8, 13, 2, '#d83a3a'); p.disc(14, 9, 2, '#3a7ad8'); p.disc(20, 12, 2, '#3aa84a'); p.disc(8, 20, 2, '#e8c030'); p.line(20, 20, 29, 4, '#a86a30', 2); p.r(27, 2, 3, 4, '#404040'); },
  cards: p => { p.r(4, 6, 15, 21, '#fff'); p.r(6, 8, 3, 4, '#d02020'); p.r(12, 4, 16, 22, '#fff'); p.r(12, 4, 1, 22, '#8a92a0'); p.rows(15, 9, [[4, 2], [3, 4], [2, 6], [1, 8], [0, 10], [0, 10], [1, 3]], '#101010'); p.r(19, 15, 2, 5, '#101010'); },
  calc: p => { p.r(6, 3, 20, 26, '#b8bcc4'); p.r(6, 3, 20, 1, '#fff'); p.r(8, 6, 16, 5, '#d8f0c0'); p.r(18, 8, 4, 1, '#203010'); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) p.r(8 + x * 4, 14 + y * 4 - (y > 2 ? 1 : 0), 3, 2, x > 2 ? '#c83a3a' : '#3a4a68'); },
  prompt: p => { p.r(3, 5, 26, 22, '#d4d0c8'); p.r(4, 6, 24, 3, '#0a246a'); p.r(4, 10, 24, 16, '#000'); p.line(6, 12, 9, 15, '#d8d8d8', 1); p.line(9, 15, 6, 18, '#d8d8d8', 1); p.r(12, 18, 6, 1, '#d8d8d8'); },
  cal: p => { p.r(4, 5, 24, 23, '#fff'); p.r(4, 5, 24, 6, '#c83a3a'); p.r(9, 3, 2, 5, '#606060'); p.r(21, 3, 2, 5, '#606060'); for (let y = 0; y < 3; y++) for (let x = 0; x < 5; x++) p.r(7 + x * 4, 14 + y * 4, 2, 2, y === 1 && x === 2 ? '#c83a3a' : '#5a6a80'); },
  downs: p => { ICONS.folder(p); p.r(15, 12, 3, 7, '#2a8a3a'); p.rows(11, 19, [[0, 11], [1, 9], [2, 7], [3, 5], [4, 3], [5, 1]], '#2a8a3a'); },
  runic: p => { p.r(3, 8, 26, 17, '#d4d0c8'); p.r(4, 9, 24, 3, '#0a246a'); p.r(6, 15, 20, 4, '#fff'); p.r(8, 16, 7, 1, '#000'); p.r(19, 21, 7, 2, '#9a968c'); },
});

// ---------- what can be taken off ----------
// k: the program's window, on: is it here, get: where it came from
const PROGK = { tinker: 'bench', walker: 'walker' }, WINP = { music: ['Winnow', 'music', 1.9], mines: ['Minefield', 'mines', .1], cards: ['Patience', 'cards', .1] }, unin = k => !!(G.unin && G.unin[k]);

const REMAKE = () => G.had || (G.had = {}), appKey = id => PROGK[id] || id, sizeOf = id => (FILES[id] || { mb: .3 }).mb;
function progList() {
  const L = Object.keys(G.inst).filter(k => FILES[k] && G.inst[k]).map(k => ({ id: k, n: k === 'shard' ? APPS.shard.n : FILES[k].n, mb: sizeOf(k), ic: APPS[appKey(k)] ? APPS[appKey(k)].ic : FILES[k].ic })); if (G.dw && !unin('walker')) L.push({ id: 'walker', n: G.flags.dw13 ? 'DuskWalker 1.3' : 'DuskWalker 1.2', mb: .4, ic: 'walker' });
  if (has('gather') && !unin('bot')) L.push({ id: 'bot', n: appName(), mb: Math.round(Object.keys(G.mods).length * 3 + 4) / 10, ic: 'puppet' }); if (G.bug.ad) L.push({ id: 'ad', n: 'PartnerOffers Helper', mb: 14, ic: 'smiley' }); if (G.bug.home) L.push({ id: 'home', n: 'FindItFast Toolbar', mb: 1.2, ic: 'setup' });
  L.push({ id: 'web', n: 'Browser', mb: 26, ic: 'web', os: 1 }, { id: 'im', n: 'Murmur', mb: 6, ic: 'im', os: 1 }); return L.sort((a, b) => a.n.localeCompare(b.n));
}
const useOf = id => { const u = (G.used || {})[id === 'bot' ? 'puppet' : appKey(id)]; if (!u) return ['rarely', 'a long time ago']; const d = Math.max(0, dayNo() - u[1]); return [u[0] > 24 ? 'frequently' : u[0] > 5 ? 'occasionally' : 'rarely', d ? `${d} day${d > 1 ? 's' : ''} ago` : 'today']; };
const mbs = m => m < 1 ? `${Math.max(1, Math.round(m * 1000))} KB` : `${m < 10 ? m.toFixed(1) : Math.round(m)} MB`, diskUsed = () => dskUsed();
let goneNow = () => [...(has('gather') && unin('bot') ? ['bot'] : []), ...(G.dw && unin('walker') ? ['walker'] : []), ...Object.keys(REMAKE()).filter(k => !G.inst[k] && !/^walker/.test(k) && !isPart(k) && !FILES[k].bug && k !== 'shard')];
APPS.addrem = { n: 'Add/Remove Programs', ic: 'addrem', w: 580, h: 440, flush: 1, menus: ['File', 'Help'], render: () => {
  const t = ui.tab.arp || 'rem', nav = [['rem', 'Change or remove', 'addrem'], ['add', 'Add programs', 'setup'], ['win', 'Meadow components', 'computer']].map(([k, n, i]) => btn(icon(i, 32) + `<span>${n}</span>`, 'tab', 'arp:' + k, { cls: t === k ? 'on' : '' })).join('');
  const rem = () => { const L = progList(), s = L.some(p => p.id === ui.arp) ? ui.arp : L[0].id; return `<p>Currently installed programs:</p><div class="arpl">${L.map(p => { const [u, w] = useOf(p.id); return `<div class="arpr ${p.id === s ? 'on' : ''}" data-a="arps" data-x="${p.id}" role="button">${icon(p.ic, 16)}<div><b>${esc(p.n)}</b>${p.id === s ? `<p>${p.os ? 'This program is part of Meadow.' : `Used ${u}. Last opened ${w}.`}</p>` : ''}</div><span class="num">${mbs(p.mb)}</span>${p.id === s ? `<div class="arpb">${btn('Change/Remove', 'arprm', p.id)}</div>` : ''}</div>`; }).join('')}</div>`; };
  const add = () => { const L = goneNow(); return `<h3>Programs you have taken off</h3>${L.length ? L.map(k => `<div class="card row">${icon(k === 'bot' ? 'puppet' : k === 'walker' ? 'walker' : FILES[k].ic, 24)}<b>${esc(k === 'bot' ? appName() : k === 'walker' ? 'DuskWalker' : FILES[k].n)}</b><span class="sp"></span>${btn('Install again', 'arpin', k)}</div>`).join('') : '<p class="sm">None.</p>'}<h3>From a file</h3><p>Setup files you have downloaded are kept in My Downloads.</p>${btn(icon('downs', 16) + ' Open My Downloads', 'app', 'downs')}`; };
  const win = () => `<p>Tick the parts of Meadow you want.</p>${Object.entries(WINP).map(([k, [n, i, mb]]) => `<p class="row"><label><input type="checkbox" data-c="winp" data-x="${k}" ${unin(k) ? '' : 'checked'}> ${icon(APPS[k].ic, 16)} ${n}</label><span class="sp"></span><span class="sm">${mbs(mb)}</span></p>`).join('')}<p class="row"><label><input type="checkbox" checked disabled> ${icon('web', 16)} Browser</label><span class="sp"></span><span class="sm">Meadow says it can't work without it</span></p>`;
  return `<div class="arp"><div class="arpn">${nav}</div><div class="main">${{ rem, add, win }[t]()}</div></div><div class="stat"><span>${progList().length} programs</span><span>${gbs(dskFree())} free of ${dskCap().toFixed(1)} GB</span></div>`;
} };
const REMASK = {
  everdusk: () => { const n = G.accs.filter(a => a.online).length; return `Your characters live on Lanternworks' computers, so nothing happens to them.${n ? ` ${n === 1 ? 'One is' : n + ' are'} logged in now and will be logged out.` : ''} You can't play until you install it again.`; },
  bot: () => `${G.accs.some(a => a.online && a.bot.on) ? 'Every bot that is running will stop. ' : ''}Its code stays in Tinkerbox, and you can install it again from there.`, tinker: () => 'Your projects stay in My Documents. You can\'t work on them without it.', guard: () => 'Nothing will check your files any more.',
};
function askRemove(id) {
  const p = progList().find(p => p.id === id); if (!p) return; if (p.os) return openWin('warn', { fixed: 1, ic: 'info', w: 380, h: 170, title: () => 'Add/Remove Programs', render: () => `<div class="row" style="flex-wrap:nowrap">${icon('info', 32)}<p>${esc(p.n)} is part of Meadow and can't be removed. A judge is looking into this.</p></div><p class="row" style="justify-content:flex-end">${btn('OK', 'wx', 'warn', { cls: 'pri' })}</p>` });
  const S = ui.unin = { id, n: p.n, ic: p.ic, st: 0, p: 0, mb: p.mb }; closeWin('unin'); openWin('unin', { fixed: 1, ic: p.ic, w: 430, h: 220, title: () => S.st < 2 ? `Remove ${S.n}` : S.n, render: () => {
    const pest = id === 'ad' || id === 'home', f = (...b) => `<p class="row" style="justify-content:flex-end">${b.join('')}</p>`;
    if (S.st === 0) return `<div class="row" style="flex-wrap:nowrap">${icon(p.ic, 32)}<div><p><b>Are you sure you want to remove ${esc(S.n)} and all of its parts?</b></p>${REMASK[id] ? `<p>${REMASK[id]()}</p>` : ''}</div></div>${f(btn('Yes', 'unyes'), btn('No', 'wx', 'unin', { cls: 'pri' }))}`;
    if (S.st === .4) return `<div class="row" style="flex-wrap:nowrap">${icon('smiley', 32)}<p><b>WAIT!</b> ${id === 'ad' ? 'Four hundred smileys will be deleted. They can see you.' : 'Without the Toolbar you will have to find things slowly.'} Do you not want to stop not removing it?</p></div>${f(btn('Yes', 'wx', 'unin'), btn('No', 'unyes'))}`;
    if (S.st === .7) return `<div class="row" style="flex-wrap:nowrap">${icon('smiley', 32)}<p>To finish, tell us why you are leaving.</p></div><p>${sel('unwhy', '', [['', 'Choose one'], ['a', 'I love it too much'], ['b', 'A family member made me'], ['c', 'I would like it back later'], ['d', 'I never asked for this']], S.why || '')}</p>${f(btn('Send and remove', 'unyes', '', { dis: !S.why }))}`;
    if (S.st === 1) return `<h2>Removing ${esc(S.n)}</h2><p>C:\\Program Files\\${esc(S.n)}\\${pick(['data', 'sound', 'readme', 'maps', 'uninst'])}.${pick(['dat', 'dll', 'ini', 'log'])}</p>${meter(S.p)}`;
    return `<div class="row" style="flex-wrap:nowrap">${icon('info', 32)}<div><p><b>${esc(S.n)} was removed from this computer.</b></p><p>${pest ? 'It says it will miss you.' : id === 'bot' ? 'You can install it again from Tinkerbox.' : id === 'walker' ? 'Its zip file is still in My Downloads.' : 'Its setup file is still in My Downloads. You can install it again whenever you want.'}</p></div></div>${f(btn('OK', 'wx', 'unin', { cls: 'pri' }))}`;
  } });
}
function removeNow(id) {
  const H = REMAKE(), U = G.unin || (G.unin = {}), shut = k => { if (wins[k]) closeWin(k); }; delete G.hide[id === 'bot' ? 'puppet' : appKey(id)];
  if (id === 'ad' || id === 'home') { G.bug[id] = 0; Object.keys(wins).filter(k => k.startsWith('pop')).forEach(closeWin); return; } if (id === 'bot') { U.bot = 1; G.accs.forEach(a => { if (a.bot.on && has('gather')) stopBot(a); a.bot.resume = false; }); shut('puppet'); shut('skin'); return; }
  if (id === 'walker') { U.walker = 1; G.dwWas = [G.dw, G.patch]; if (G.dw === 1) G.dw = 2; H[G.flags.dw13 ? 'walker13' : 'walker'] = 1; if (!has('gather')) G.accs.forEach(a => { if (a.bot.on) stopBot(a); }); return shut('walker'); }
  if (id === 'everdusk') { G.accs.forEach(a => { if (a.online) logout(a); a.bot.resume = false; }); Object.keys(wins).filter(k => /^cl:/.test(k)).forEach(closeWin); }
  if (id !== 'shard') H[id] = 1; delete G.inst[id]; shut(appKey(id)); if (id === 'tinker') shut('bench');
}
// Putting it back. The setup file does the usual rounds.
function runSetup(id) { if (id === 'bot') { if (!G.inst.tinker) return needApp('bench'); if (G.unin) delete G.unin.bot; buildIcons(); toast(`${appName()} is installed`, deskWhere(id), 'good'); snd('chime'); return; } if (id === 'walker' && G.flags.dw13) id = 'walker13'; ui.fromDl = ui.fromDl || {}; if (!G.files[id]) { G.files[id] = 1; ui.fromDl[id] = 1; } openSetup(id); }
{ const i0 = installed; installed = id => {
  REMAKE()[id] = 1; if (ui.fromDl) delete ui.fromDl[id]; const was = G.cv, d13 = G.flags.dw13, br = G.flags.dwBroke, dw0 = G.dw; i0(id);
  if (/^walker/.test(id) && unin('walker')) { const [d, p] = G.dwWas || [2, 0]; G.dw = d === 1 && p === G.patch && dw0 !== 0 ? 1 : 2; if (d13 && id === 'walker13') G.flags.dw13 = d13; if (br) G.flags.dwBroke = br; delete G.unin.walker; }
  if (id === 'everdusk') buildIcons();
}; }
{ const o0 = login; login = a => !G.inst.everdusk && REMAKE().everdusk && a && !a.mir ? 'Everdusk isn\'t installed on this computer.' : o0(a); }

// ---------- a shortcut to something that isn't there ----------
const NEEDS = { everdusk: ['everdusk', 'Everdusk.exe'], bench: ['tinker', 'Tinkerbox.exe'], tide: ['tide', 'Tidewire.exe'], guard: ['guard', 'HouseGuard.exe'], rally: ['rally', 'Rally.exe'], mire: ['mire', 'Mire.exe'] };
function needApp(k) {
  const N = NEEDS[k], id = N ? N[0] : k === 'puppet' ? 'bot' : k, had = id === 'bot' || REMAKE()[id] || unin(id); closeWin('miss');
  openWin('miss', { fixed: 1, ic: 'err', w: 400, h: 180, title: () => 'Missing program', render: () => `<div class="row" style="flex-wrap:nowrap">${icon('err', 32)}<p>Meadow can't find <b>${esc(N ? N[1] : (k === 'puppet' ? appName() : APPS[k].n) + '.exe')}</b>. ${had ? 'You removed it from this computer.' : 'It isn\'t installed on this computer.'}</p></div><p class="row" style="justify-content:flex-end">${had && !(id === 'bot' && !G.inst.tinker) ? btn('Install it again', 'arpin', id, { cls: 'pri' }) : ''}${id === 'bot' && !G.inst.tinker ? btn('Get Tinkerbox', 'arpin', 'tinker', { cls: 'pri' }) : ''}${btn('Cancel', 'wx', 'miss')}</p>` }); beep(300, .15, 'square', .05);
}
const useIt = k => { const U = G.used || (G.used = {}), u = U[k] || (U[k] = [0, 0]); u[0]++; u[1] = dayNo(); };
{ const o0 = openApp; openApp = k => { if (G) { if ((NEEDS[k] && !G.inst[NEEDS[k][0]]) || (k === 'puppet' && unin('bot')) || (k === 'walker' && unin('walker')) || (WINP[k] && unin(k))) { if (WINP[k]) { ui.tab.arp = 'win'; return openApp('addrem'); } return needApp(k); } if (APPS[k]) useIt(k); } return o0(k); }; }
{ const d0 = deskList; deskList = () => d0().filter(([k]) => !((k === 'puppet' && unin('bot')) || unin(k))); }

// ---------- My Downloads ----------
APPS.downs = { n: 'My Downloads', ic: 'downs', w: 460, h: 320, flush: 1, menus: ['File', 'Help'], render: () => { const L = [...new Set([...Object.keys(G.files), ...Object.keys(REMAKE())])].filter(k => FILES[k]); return `<div class="tool"><span>&nbsp;C:\\My Documents\\My Downloads</span></div><div class="binl main">${L.map(k => `<button class="bitem" data-a="dlrun" data-x="${k}" title="${FILES[k].n}. Click to run it, right-click to delete it">${icon(FILES[k].ic, 32)}<span>${esc(FILES[k].f).replace(/_/g, '_<wbr>')}</span><small>${mbs(FILES[k].mb)}</small></button>`).join('') || '<p class="sm">Files you download turn up here.</p>'}</div><div class="stat"><span>${L.length} file${L.length === 1 ? '' : 's'}</span><span>${mbs(L.reduce((s, k) => s + FILES[k].mb, 0))}</span></div>`; } };
document.addEventListener('contextmenu', e => { const b = e.target.closest('[data-a="dlrun"]'); if (b) showMenu(e.clientX, e.clientY, [['<b>Open</b>', 'dlrun', b.dataset.x], null, ['Delete', 'dldel', b.dataset.x]]); });

// ---------- Control Panel ----------
const CPL = [['addrem', 'Add/Remove Programs'], ['display', 'Display'], ['cpdesk', 'Windows and Icons'], ['volume', 'Sounds'], ['calen', 'Date and Time'], ['computer', 'System'], ['taskm', 'Task Manager'], ['cpsave', 'Saved Game']];
const CPI = { cpdesk: 'folder', volume: 'speaker', calen: 'cal', cpsave: 'info', computer: 'computer' }, cpOld = APPS.settings.render, cpAt = k => () => { const s = ui.tab.cp; ui.tab.cp = k; const h = cpOld(); ui.tab.cp = s; return h.replace(/^<div class="tabs">.*?<\/div>/, ''); };
APPS.cpdesk = { n: 'Windows and Icons', ic: 'folder', w: 430, h: 400, render: cpAt('desk') }; APPS.cpsave = { n: 'Saved Game', ic: 'info', w: 430, h: 470, render: cpAt('save') };
Object.assign(APPS.settings, { w: 480, h: 330, flush: 1, render: () => `<div class="cpl main">${CPL.map(([k, n]) => `<button class="bitem" data-a="app" data-x="${k}">${icon(CPI[k] || k, 32)}<span>${n}</span></button>`).join('')}</div><div class="stat"><span>${CPL.length} objects</span><span></span></div>` });
{ const r0 = APPS.computer.render; APPS.computer.render = () => { return r0().replace(/<h3>Installed programs<\/h3>[\s\S]*$/, dskCard()); }; APPS.computer.h = 400; }

// ---------- Task Manager ----------
const PSEC = { web: 'browser.exe', im: 'murmur.exe', music: 'winnow.exe', mines: 'minefield.exe', cards: 'patience.exe', bench: 'tinkerbox.exe', tide: 'tidewire.exe', rally: 'rally.exe', mire: 'mire.exe', shard: 'game.exe', doodle: 'doodle.exe', calc: 'calc.exe', taskm: 'taskman.exe', prompt: 'cmd.exe' }, CPUH = [];
function procs() {
  const L = [['System Idle', 'idle', 0, 0], ['meadow.exe', 'os', .01, 14]], on = G.accs.filter(a => a.online), r = rigStats(), per = 74 / Math.max(1, r.clients) / 100; on.forEach(a => L.push(['everdusk.exe', 'cl:' + a.id, per, 214, a.name])); if (has('gather') && on.some(a => a.bot.on)) L.push([esc(appName()).toLowerCase().replace(/\W/g, '') + '.exe', 'bot', .02 + .01 * on.length, 9]); if (G.dw === 1 && on.some(a => a.bot.on) && !has('gather')) L.push(['dwalk12.exe', 'walk', .03, 3]);
  for (const k in PSEC) if (wins[k]) L.push([PSEC[k], 'w:' + k, k === 'rally' || k === 'mire' ? .2 : .01, k === 'web' ? 31 : 6]); if (G.inst.guard) L.push(['houseguard.exe', 'hg', G.hg && G.hg.rt ? .02 : 0, 18]); const K = ui.pk || (ui.pk = {}); bugsHere().forEach(k => { if (!(K[k] > performance.now())) L.push([BUGS[k].f.split('\\').pop(), 'bug:' + k, { zomb: .22, ad: .09, gold: .04, key: .01, dial: .01, home: .01 }[k] || .02, k === 'ad' ? 44 : 5]); });
  const s = L.reduce((s, p) => s + p[2], 0); if (s > 1) L.forEach(p => { p[2] /= s; }); L[0][2] = Math.max(0, 1 - L.slice(1).reduce((s, p) => s + p[2], 0)); return L;
}
let tmAt = 0; const cpuNow = () => { const n = performance.now(), c = 1 - procs()[0][2]; if (n - tmAt > 900) { tmAt = n; CPUH.push(clamp(c + (Math.random() - .5) * .07 + .02, .01, 1)); if (CPUH.length > 80) CPUH.shift(); } return CPUH[CPUH.length - 1] || c; };
APPS.taskm = { n: 'Task Manager', ic: 'taskm', w: 420, h: 430, flush: 1, menus: ['File', 'Help'], render: () => {
  const t = ui.tab.tm || 'pro', P = procs(), c = cpuNow(), mb = P.reduce((s, p) => s + p[3], 0) + 70, r = rigStats(), sel1 = ui.tmp; const graph = L => `<svg viewBox="0 0 160 60" preserveAspectRatio="none" class="tmg">${[1, 2, 3, 4].map(i => `<path d="M0 ${i * 12}H160"/>`).join('')}${[1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M${i * 20} 0V60"/>`).join('')}<polyline points="${L.map((v, i) => `${160 - (L.length - 1 - i) * 2},${(59 - v * 57).toFixed(1)}`).join(' ')}"/></svg>`;
  const body = t === 'pro' ? `<div class="arpl tmp"><table><tr><th>Name</th><th>Who</th><th class="r">CPU</th><th class="r">Memory</th></tr>${P.map(p => `<tr class="${p[1] === sel1 ? 'on' : ''}" data-a="tmsel" data-x="${p[1]}"><td>${p[0]}</td><td>${p[4] || ''}</td><td class="r num">${String(Math.round(p[2] * 100)).padStart(2, '0')}</td><td class="r num">${fmt(Math.round(p[3] * 1024))} K</td></tr>`).join('')}</table></div><p class="row" style="justify-content:flex-end;margin:4px">${btn('End process', 'tmend', '', { dis: !sel1 || !P.some(p => p[1] === sel1) })}</p>` : `<div class="tmf"><fieldset><legend>CPU use, ${Math.round(c * 100)}%</legend>${graph(CPUH)}</fieldset><fieldset><legend>Memory, ${fmt(mb)} of ${fmt(r.mb)} MB</legend>${meter(mb / Math.max(1, r.mb), mb > r.mb ? 'bad' : '')}</fieldset><fieldset><legend>Computers</legend>${r.per.map((q, i) => `<p class="row"><b>${PC_NAMES[i]}</b><span class="sp"></span>${q.why ? `<span class="bad">${q.why}</span>` : `<span class="num">${q.temp}&deg;, ${q.watt} of ${q.cap} W, ${q.clients} game window${q.clients === 1 ? '' : 's'}</span>`}</p>`).join('')}</fieldset></div>`;
  return `<div class="tabs">${[['pro', 'Processes'], ['per', 'Performance']].map(([k, n]) => btn(n, 'tab', 'tm:' + k, { cls: t === k ? 'on' : '' })).join('')}</div><div class="main">${body}</div><div class="stat"><span>Processes: ${P.length}</span><span>CPU use: ${Math.round(c * 100)}%</span></div>`;
} };
function endProc(k) {
  if (!k) return; if (k === 'idle' || k === 'os') return toast('Unable to end process', 'Meadow needs this one. Access is denied.', 'bad'); if (k.startsWith('cl:')) { const a = acc(k.slice(3)); if (a && a.online) logout(a); closeWin(k); } else if (k.startsWith('w:')) closeWin(k.slice(2)); else if (k === 'bot' || k === 'walk') G.accs.forEach(a => { if (a.bot.on) stopBot(a); });
  else if (k === 'hg') { G.hg.rt = 0; toast('HouseGuard has stopped', 'Nothing is checking your files. Turn File watch on again in HouseGuard.', 'bad'); } else if (k.startsWith('bug:')) { const b = k.slice(4); ui.pk[b] = performance.now() + 20000 + Math.random() * 15000; } ui.tmp = ''; beep(220, .08, 'square', .05);
}
document.addEventListener('contextmenu', e => { if (e.target.closest('#bar') && !e.target.closest('#start') && !e.target.closest('#tasks button')) showMenu(e.clientX, e.clientY - 90, [['Task Manager', 'app', 'taskm'], ['Line up game windows', 'lay', 'grid'], ['Show the desktop', 'mindesk', ''], null, ['Properties', 'app', 'settings']]); });

Object.assign(A, {
  arps: k => { ui.arp = k; }, arprm: k => { askRemove(k); return 1; }, arpin: k => { closeWin('miss'); runSetup(k); return 1; }, unyes: () => { const S = ui.unin, pest = S.id === 'ad' || S.id === 'home'; S.st = S.st === 0 ? pest ? .4 : 1 : S.st === .4 ? .7 : 1; if (S.st === 1) noise(); }, dlrun: k => { runSetup(k); return 1; }, dldel: k => { delete G.files[k]; delete REMAKE()[k]; if (!G.trash.some(t => t.k === 'f:' + k)) G.trash.push({ k: 'f:' + k, n: FILES[k].f }); buildIcons(); },
  tmsel: k => { ui.tmp = k; }, tmend: () => { endProc(ui.tmp); buildIcons(); }, mindesk: () => { Object.values(wins).forEach(w => w.el.classList.add('min')); tasks(); return 1; },
});
Object.assign(C, { unwhy: (k, v) => { ui.unin.why = v; }, winp: (k, v, e) => { const U = G.unin || (G.unin = {}); if (e.checked) delete U[k]; else { U[k] = 1; closeWin(k); } buildIcons(); } });
{ const c0 = A.scancel; A.scancel = id => { const S = ui.setup[id], q = ui.fromDl && ui.fromDl[id]; const r = c0(id); if (q && (!S || S.step < 3)) { delete ui.fromDl[id]; delete G.files[id]; buildIcons(); } return r; }; }
{ const t0 = slowTicks; slowTicks = dt => { t0(dt); const S = ui.unin; if (S && S.st === 1 && wins.unin) { S.p += dt / (S.id === 'everdusk' ? 5 : 2.4); if (S.p >= 1) { S.st = 2; removeNow(S.id); buildIcons(); save(); snd('chime'); if (wins.unin) renderWin(wins.unin, true); if (wins.addrem) renderWin(wins.addrem, true); } } }; }
