// Idle Hands - preferences, cursors, desktop icons, Notepad, window layout, Tidewire, and Everdusk's skill, quest and talk windows.

// ---------- preferences ----------
const PREF0 = { bg: '#3b5f8a', scheme: 'classic', zoom: 1, snap: true, grid: true, note: true, click: true, hud: true, trail: false };
let pref = { ...PREF0 }; try { pref = { ...PREF0, ...JSON.parse(localStorage.ih_ui || '{}') }; } catch (e) { /* keep defaults */ }
const BGS = { Harbor: '#3b5f8a', Pine: '#3f6b57', Plum: '#5c4470', Brick: '#7a4238', Slate: '#4a5058', Night: '#14182a' };
const SCHEMES = { classic: ['Classic', '#0a246a', '#a6caf0', '#d4d0c8'], moss: ['Moss', '#2a4a1a', '#a8c88a', '#d4d2c4'], rose: ['Rose', '#6a1a3a', '#e0a8b8', '#dcd0cc'], storm: ['Storm', '#1c2430', '#7a8ca4', '#c8ccd2'] };
function applyPref(keep) {
  const S = SCHEMES[pref.scheme] || SCHEMES.classic, r = document.documentElement.style; r.setProperty('--t1', S[1]); r.setProperty('--t2', S[2]); r.setProperty('--face', S[3]); r.setProperty('--bg', pref.bg); r.setProperty('--dither', shade(pref.bg, .92)); r.setProperty('--zoom', pref.zoom);
  document.body.classList.toggle('nohud', !pref.hud); if (!keep) localStorage.ih_ui = JSON.stringify(pref);
}
Object.assign(C, { pref: (k, v, e) => { pref[k] = e.type === 'checkbox' ? e.checked : k === 'zoom' ? +v : v; applyPref(); if (k === 'grid' && pref.grid) placeIcons(); } });
const chk = (k, t) => `<p><label><input type="checkbox" data-c="pref" data-x="${k}" ${pref[k] ? 'checked' : ''}> ${t}</label></p>`;
const oldPanel = APPS.settings.render;
Object.assign(APPS.settings, { w: 460, h: 520, render: () => { const t = ui.tab.cp || 'look'; return `<div class="tabs">${[['look', 'Display'], ['desk', 'Windows and icons'], ['save', 'Sound and saves']].map(([k, n]) => btn(n, 'tab', 'cp:' + k, { cls: t === k ? 'on' : '' })).join('')}</div>${t === 'look' ? `<h3>Desktop color</h3><div class="row">${Object.entries(BGS).map(([n, c]) => `<button class="sw ${pref.bg === c ? 'on' : ''}" data-a="bg" data-x="${c}" style="background:${c}" title="${n}" aria-label="${n}"></button>`).join('')}</div><h3>Window colors</h3>${sel('pref', 'scheme', Object.entries(SCHEMES).map(([k, s]) => [k, s[0]]), pref.scheme)}<h3>Text size</h3>${sel('pref', 'zoom', [[.9, 'Small'], [1, 'Normal'], [1.15, 'Large'], [1.35, 'Extra large']], pref.zoom)}` : t === 'desk' ? `${chk('snap', 'Snap windows to each other and to the screen edges')}${chk('grid', 'Line icons up on a grid')}${chk('note', 'Open journal.txt when the computer starts')}${chk('hud', 'Show buttons under the game view')}${chk('click', 'Click sounds')}<h3>Line up game windows</h3><div class="row">${LAYOUTS.map(([k, n]) => btn(n, 'lay', k)).join('')}</div><h3>Put things back</h3><div class="row">${btn('Reset icon positions', 'iconreset')}${btn('Forget window positions', 'winreset')}</div>` : oldPanel()}`; } });

// ---------- cursors ----------
const CUR = {};
function makeCursors() {
  const c = (k, x, y, f) => { CUR[k] = `url(${pix(32, 32, f, [0, 0, 0])}) ${x} ${y}, auto`; };
  c('arrow', 1, 1, p => { p.rows(1, 1, [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7], [0, 8], [0, 9], [0, 10], [0, 6], [0, 2], [0, 1]], '#fff'); p.r(4, 11, 2, 2, '#fff'); p.r(5, 13, 2, 2, '#fff'); p.r(6, 15, 2, 2, '#fff'); });
  c('hand', 6, 1, p => { p.r(5, 1, 2, 11, '#fff'); p.r(8, 6, 2, 6, '#fff'); p.r(11, 7, 2, 5, '#fff'); p.r(14, 8, 2, 5, '#fff'); p.r(2, 9, 2, 5, '#fff'); p.r(4, 11, 12, 6, '#fff'); p.r(6, 17, 8, 3, '#fff'); });
  c('busy', 8, 8, p => { p.r(3, 2, 12, 2, '#fff'); p.r(3, 19, 12, 2, '#fff'); p.rows(4, 4, [[0, 10], [0, 10], [1, 8], [2, 6], [3, 4], [4, 2], [4, 2], [4, 2], [4, 2], [3, 4], [2, 6], [1, 8], [0, 10], [0, 10], [0, 10]], ['#fff', '#e8c060', '#fff', '#e8c060']); });
  c('sword', 2, 2, p => { p.line(2, 2, 15, 15, '#dfe6f0', 3); p.line(13, 19, 19, 13, '#c8902a', 2); p.line(17, 17, 22, 22, '#7a4a2a', 3); });
  c('pick', 3, 5, p => { p.line(7, 7, 22, 22, '#8a5a34', 3); p.line(2, 11, 11, 2, '#c8d0dc', 3); p.r(1, 12, 3, 4, '#c8d0dc'); p.r(12, 1, 4, 3, '#c8d0dc'); });
  c('talk', 3, 18, p => { p.r(2, 3, 20, 12, '#fff'); p.r(4, 15, 5, 3, '#fff'); [6, 11, 16].forEach(x => p.r(x, 8, 2, 2, '#0a246a')); });
  c('foot', 10, 10, p => { p.r(4, 2, 5, 12, '#c8902a'); p.r(4, 12, 13, 5, '#c8902a'); p.r(4, 17, 14, 2, '#5a3a1a'); });
  const r = document.documentElement.style; for (const k of ['arrow', 'hand', 'busy']) r.setProperty('--c-' + k, CUR[k]);
}
function hoverCursor(b, p, h) {
  if (h) return h.k === 'mob' ? 'sword' : h.k === 'node' ? 'pick' : 'talk'; const d = ZONES[b.zone];
  return exitAt(b.zone, p) ? 'foot' : spotAt(b.zone, p) ? 'hand' : 'arrow';
}
let whoAt = (z, p, v) => { if (z === 'town') for (const k in KEEPERS) { const q = keeperPos(k); if (!hidden(v, q) && Math.abs(q.x - p.x) < 15 && p.y > q.y - 50 && p.y < q.y + 6) return { k: 'spot', id: k }; } for (const n in GIVERS) if (GIVERS[n][0] === z) { const q = giverPos(n); if (!hidden(v, q) && Math.abs(q.x - p.x) < 13 && p.y > q.y - 46 && p.y < q.y + 5) return { k: 'giver', id: n }; } const q = Z[z].npcs.find(q => !hidden(v, q) && Math.abs(q.x - p.x) < 13 && p.y > q.y - 44 && p.y < q.y + 4); return q && { k: 'talk', id: q.name }; };

// ---------- desktop icons ----------
const GX = 84, GY = 74; let ipos = {}; try { ipos = JSON.parse(localStorage.ih_icons || '{}'); } catch (e) { /* start tidy */ }
const saveIcons = () => { localStorage.ih_icons = JSON.stringify(ipos); };
function placeIcons() {
  const rows = Math.max(1, Math.floor((innerHeight - 44) / GY)), els = [...document.querySelectorAll('.icon')], taken = new Set(), cell = p => Math.round((p[0] - 6) / GX) + ',' + Math.round((p[1] - 8) / GY);
  const fit = p => [clamp(p[0], 0, innerWidth - GX), clamp(p[1], 0, innerHeight - 30 - GY)], free = near => { let b = null, bd = 1e9; for (let c = 0; c < Math.max(1, Math.floor((innerWidth - 6) / GX)); c++) for (let r = 0; r < rows; r++) if (!taken.has(c + ',' + r)) { const d = near ? Math.hypot(c * GX + 6 - near[0], r * GY + 8 - near[1]) : c * 1000 + r; if (d < bd) { bd = d; b = [c * GX + 6, r * GY + 8]; } } return b || [6, 8]; };
  const put = (e, p) => { taken.add(cell(p)); e.style.left = p[0] + 'px'; e.style.top = p[1] + 'px'; };
  els.filter(e => ipos[e.dataset.x]).forEach(e => { const p = fit(ipos[e.dataset.x]); put(e, pref.grid ? free(p) : p); }); els.filter(e => !ipos[e.dataset.x]).forEach(e => put(e, free()));
}
document.addEventListener('dragstart', e => { if (!/INPUT|TEXTAREA/.test(e.target.tagName)) e.preventDefault(); });   // the browser's own image dragging would cancel ours
const picked = () => [...document.querySelectorAll('.icon.on')];
desk.addEventListener('pointerdown', e => {
  if (e.button) return; const ic = e.target.closest('.icon'), sx = e.clientX, sy = e.clientY;
  if (ic) {
    if (!ic.classList.contains('on')) { if (!e.ctrlKey) picked().forEach(i => i.classList.remove('on')); ic.classList.add('on'); }
    const mv = picked().map(i => [i.dataset.x, i.offsetLeft, i.offsetTop]); let moved = false;
    const at = m => { const dx = m.clientX - sx, dy = m.clientY - sy; if (!moved && Math.hypot(dx, dy) < 5) return; moved = true; document.body.classList.add('dragging'); mv.forEach(([k, x, y]) => { const i = $(`.icon[data-x="${CSS.escape(k)}"]`); if (i) { i.style.left = x + dx + 'px'; i.style.top = y + dy + 'px'; i.style.zIndex = 5; } }); };
    const up = m => { removeEventListener('pointermove', at); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); document.body.classList.remove('dragging'); if (!moved) return; if (overBin(m.clientX, m.clientY) && mv.some(([k]) => k !== 'bin')) { mv.forEach(([k]) => binIt(k)); buildIcons(); refresh(); return; } mv.forEach(([k, x, y]) => { delete ipos[k]; ipos[k] = [x + m.clientX - sx, y + m.clientY - sy]; }); placeIcons(); document.querySelectorAll('.icon').forEach(i => { i.style.zIndex = ''; ipos[i.dataset.x] = [i.offsetLeft, i.offsetTop]; }); saveIcons(); };
    addEventListener('pointermove', at); addEventListener('pointerup', up); addEventListener('pointercancel', up); return;
  }
  if (e.target !== desk) return; const box = document.createElement('div'); box.className = 'band2'; desk.appendChild(box); picked().forEach(i => i.classList.remove('on'));
  const at = m => { const l = Math.min(sx, m.clientX), t = Math.min(sy, m.clientY), r = Math.max(sx, m.clientX), b = Math.max(sy, m.clientY); Object.assign(box.style, { left: l + 'px', top: t + 'px', width: r - l + 'px', height: b - t + 'px' }); document.querySelectorAll('.icon').forEach(i => { const q = i.getBoundingClientRect(); i.classList.toggle('on', q.left < r && q.right > l && q.top < b && q.bottom > t); }); ui.band = r - l + b - t > 6; };
  const up = () => { removeEventListener('pointermove', at); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); box.remove(); }; addEventListener('pointermove', at); addEventListener('pointerup', up); addEventListener('pointercancel', up);
});

// ---------- recycle bin ----------
// Files and notes go in the bin. The picture of a program only comes off the desktop: the program stays, and so does its line in the Start menu.
const overBin = (x, y) => { const e = document.elementsFromPoint(x, y); return e.some(q => q.closest('.icon[data-x="bin"]')) || (e[0] && wins.bin && wins.bin.el.contains(e[0])) || e.some(q => wins.bin && q === wins.bin.el && !e[0].closest('.win:not(.act)')); };
const noise = () => { [180, 140, 200, 120].forEach((f, i) => beep(f, .05, 'sawtooth', .06, i * .05)); };
function binIt(k) {
  if (k.startsWith('d:')) { const d = doc(k.slice(2)); if (!d) return; G.docs = G.docs.filter(q => q !== d); G.trash.push({ k, n: d.n, d }); closeWin('doc:' + d.id); }
  else if (k.startsWith('f:')) { const id = k.slice(2); if (!G.files[id]) return; delete G.files[id]; G.trash.push({ k, n: FILES[id].f }); closeWin('setup:' + id); }
  else return deskOff(k); delete ipos[k]; saveIcons(); noise(); buildIcons();
}
function unBin(i, at) { const t = G.trash.splice(i, 1)[0]; if (!t) return; if (t.p) { prBack(t.p); at = null; } else if (t.d) G.docs.push(t.d); else if (t.k.startsWith('f:')) G.files[t.k.slice(2)] = 1; else delete G.hide[t.k]; if (at) { ipos[t.k] = at; saveIcons(); } buildIcons(); }
desk.addEventListener('pointerdown', e => {
  const b = e.target.closest('.bitem'); if (!b || e.button) return; const i = +b.dataset.x, t = G.trash[i], sx = e.clientX, sy = e.clientY; let g = null; document.querySelectorAll('.bitem').forEach(q => q.classList.toggle('on', q === b));
  const mv = m => { if (!g && Math.hypot(m.clientX - sx, m.clientY - sy) > 5) { g = document.createElement('div'); g.className = 'ghost'; g.innerHTML = b.querySelector('img').outerHTML; document.body.appendChild(g); } if (g) { g.style.left = m.clientX - 16 + 'px'; g.style.top = m.clientY - 16 + 'px'; } };
  const up = m => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); if (!g) return; g.remove(); if (m.type === 'pointerup' && G.trash[i] === t && !overBin(m.clientX, m.clientY)) { unBin(i, [m.clientX - 42, m.clientY - 30]); refresh(); } }; addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
});
desk.addEventListener('dblclick', e => { const b = e.target.closest('.bitem'); if (b) { const t = G.trash[+b.dataset.x]; if (t && t.d) toast(t.n, 'Drag it out of the Recycle Bin to read it.'); } });
document.addEventListener('contextmenu', e => { const b = e.target.closest('.bitem'); if (b) showMenu(e.clientX, e.clientY, [['<b>Restore</b>', 'unbin', b.dataset.x], null, ['Delete for good', 'bindel', b.dataset.x]]); });
document.addEventListener('keydown', e => { if (e.key === 'Delete' && G && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && picked().length) { picked().map(i => i.dataset.x).forEach(binIt); refresh(); } });

// ---------- window placement ----------
let wpos = {}; try { wpos = JSON.parse(localStorage.ih_wins || '{}'); } catch (e) { /* defaults */ }
const keepable = k => !/^(pop|dl:|setup:|warn|about)/.test(k);
function rememberWin(w) { if (!keepable(w.key) || w.was) return; const s = w.el.style; wpos[w.key] = [parseInt(s.left), parseInt(s.top), parseInt(s.width), parseInt(s.height)]; localStorage.ih_wins = JSON.stringify(wpos); }
// Drag from the title bar (dir '') or any edge or corner (dir like 'n', 'se').
function dragWin(w, e, dir) {
  if (w.was && !dir) return; const el = w.el, r = { l: el.offsetLeft, t: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight }, sx = e.clientX, sy = e.clientY, H = innerHeight - 30, S = 9;
  const xs = [0, innerWidth], ys = [0, H]; for (const k in wins) if (wins[k] !== w && !wins[k].el.classList.contains('min')) { const q = wins[k].el; xs.push(q.offsetLeft, q.offsetLeft + q.offsetWidth); ys.push(q.offsetTop, q.offsetTop + q.offsetHeight); }
  const near = (v, L) => { if (!pref.snap) return 0; let b = 0, bd = S; for (const q of L) if (Math.abs(q - v) < bd) { bd = Math.abs(q - v); b = q - v; } return b; };
  document.body.classList.add('dragging');
  const mv = m => {
    const dx = m.clientX - sx, dy = m.clientY - sy; let { l, t, w: W, h: h2 } = r;
    if (!dir) { l += dx; t += dy; const a = near(l, xs), b = near(l + W, xs), c = near(t, ys), d = near(t + h2, ys); l += a || b; t += c || d; l = clamp(l, 60 - W, innerWidth - 60); t = clamp(t, 0, H - 24); }
    else { if (dir.includes('e')) { W += dx; W += near(l + W, xs); } if (dir.includes('s')) { h2 += dy; h2 += near(t + h2, ys); } if (dir.includes('w')) { let n = l + dx; n += near(n, xs); n = Math.min(n, l + W - 220); W += l - n; l = n; } if (dir.includes('n')) { let n = Math.max(0, t + dy); n += near(n, ys); n = Math.min(n, t + h2 - 120); h2 += t - n; t = n; } W = Math.max(220, W); h2 = Math.max(120, h2); }
    Object.assign(el.style, { left: l + 'px', top: t + 'px', width: W + 'px', height: h2 + 'px' });
  };
  const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); document.body.classList.remove('dragging'); rememberWin(w); }; addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
}
const LAYOUTS = [['grid', 'Grid'], ['row', 'Side by side'], ['col', 'Stacked'], ['bottom', 'Strip along the bottom'], ['casc', 'Cascade']];
function layout(k) {
  const W = Object.values(wins).filter(w => w.key.startsWith('cl:')).sort((a, b) => a.key.localeCompare(b.key, undefined, { numeric: true })); if (!W.length) return toast('No game windows open', 'Log a character in first.');
  const n = W.length, X = 92, w0 = innerWidth - X, h0 = innerHeight - 30, c = k === 'row' || k === 'bottom' ? n : k === 'col' ? 1 : Math.ceil(Math.sqrt(n)), r = Math.ceil(n / c);
  W.forEach((w, i) => { let b; if (k === 'casc') b = [X + i * 26, i * 24, 580, 520]; else { const ww = Math.floor(w0 / c), hh = k === 'bottom' ? Math.min(Math.floor(h0 * .45), Math.floor(ww * .625) + (pref.hud ? 130 : 46)) : Math.floor(h0 / r); b = [X + (i % c) * ww, k === 'bottom' ? h0 - hh : Math.floor(i / c) * hh, ww, hh]; } w.was = null; w.el.classList.remove('min'); Object.assign(w.el.style, { left: b[0] + 'px', top: b[1] + 'px', width: b[2] + 'px', height: b[3] + 'px' }); rememberWin(w); focusWin(w.key); }); tasks();
}

// ---------- Notepad ----------
const doc = id => G.docs.find(d => d.id === id), docName = s => { s = String(s).replace(/[^\w .()-]/g, '').trim().slice(0, 28) || 'untitled'; return /\.txt$/i.test(s) ? s : s + '.txt'; };
function ensureDocs() {
  if (!G.docs) G.docs = [{ id: 'pass', n: 'passwords.txt', txt: 'DO NOT LOSE THIS FILE\n\nbank: (same as always)\nmail: (same as always)\n' + [...G.logins, ...G.accs].map(passLine).join('') }]; G.hide = G.hide || {};
  if (!G.trash || G.trash.some(t => !t.k)) G.trash = [{ k: 'd:cv', n: 'resume_v7_FINAL.txt', d: { id: 'cv', n: 'resume_v7_FINAL.txt', txt: 'OBJECTIVE\nA challenging position in the field of printers.\n\nEXPERIENCE\nCopy Barn, 1998 to 2004\n- Fixed printers\n- Was thanked, once\n\nSKILLS\nTyping. Patience. Tin (new).' } }, { k: 'd:war', n: 'printer_warranty.txt', d: { id: 'war', n: 'printer_warranty.txt', txt: 'This warranty is void if the printer is opened, moved, or used to print.' } }];
}
const passLine = l => `everdusk: ${l.user} / ${l.pass || (l.pw === 'weak' ? 'copybarn1' : 'm7Kw-tallow-93x')}\n`;
function jot(line) { const d = doc('pass'); if (d) { d.txt += (d.txt.endsWith('\n') || !d.txt ? '' : '\n') + line; const t = $('textarea[data-doc="pass"]'); if (t) t.value = d.txt; } }
function newDoc(at) { let n = 'New Text Document.txt', i = 2; while (G.docs.some(d => d.n === n)) n = `New Text Document (${i++}).txt`; const id = 'n' + G.nextId++; G.docs.push({ id, n, txt: '' }); if (at) { ipos['d:' + id] = at; saveIcons(); } buildIcons(); openDoc(id); }
function openDoc(id) {
  if (!doc(id)) return; openWin('doc:' + id, { ic: 'notes', w: 430, h: 330, flush: 1, menus: ['File', 'Edit', 'Help'], title: () => `${(doc(id) || { n: 'deleted' }).n} - Notepad`, init: w => { w.bd.innerHTML = `<textarea class="pad" data-doc="${id}" spellcheck="false" aria-label="Text" wrap="soft"></textarea><div class="stat"><span></span><span></span></div>`; const t = w.bd.querySelector('textarea'); t.value = doc(id).txt; const s = () => { const u = t.value.slice(0, t.selectionStart).split('\n'), q = w.bd.querySelectorAll('.stat span'); q[0].textContent = 'Saved as you type'; q[1].textContent = `Ln ${u.length}, Col ${u[u.length - 1].length + 1}`; }; t.addEventListener('input', () => { const d = doc(id); if (d) d.txt = t.value; s(); }); t.addEventListener('keyup', s); t.addEventListener('click', s); t.addEventListener('keydown', e => { if (e.key === 'Tab') { e.preventDefault(); t.setRangeText('\t', t.selectionStart, t.selectionEnd, 'end'); t.dispatchEvent(new Event('input')); } if (e.key === 's' && e.ctrlKey) { e.preventDefault(); save(true); } }); s(); setTimeout(() => t.focus(), 0); }, render: () => null });
}
function renameDoc(id) { ui.draft.docn = doc(id).n; openWin('warn', { fixed: 1, ic: 'notes', w: 320, h: 130, title: () => 'Rename', render: () => `<p>New name ${field('docn', { id: 'docn', enter: 'docren2', max: 28, size: 24, label: 'New name' })}</p><p class="row" style="justify-content:flex-end">${btn('OK', 'docren2', id, { cls: 'pri' })}</p>` }); ui.ren = id; const f = $('#docn'); if (f) f.select(); }

// ---------- Tidewire ----------
const hue = n => (BOTTERS[n] || {}).c || `hsl(${Math.floor(seeded(n)() * 360)} 70% 32%)`;
APPS.tide = { n: 'Tidewire', ic: 'irc', w: 660, h: 440, flush: 1, title: () => `Tidewire - ${ui.ch || '#everdusk'}`, render: () => {
  const c = ui.ch = ui.ch || '#everdusk', pm = c[0] === '@' && c.slice(1), L = G.chans[c] || [], open = pm || CHANS[c].ok(), seen = G.ircSeen = G.ircSeen || {}; seen[c] = L.length ? L[L.length - 1].t : 0;
  const isNew = k => { const l = G.chans[k]; return l && l.length && k !== c && l[l.length - 1].t > (seen[k] || 0); }, pms = Object.keys(G.chans).filter(k => k[0] === '@'); if (pm && !pms.includes(c)) pms.push(c);
  const tabs = [...Object.keys(CHANS), ...pms].map(k => btn(esc(k[0] === '@' ? k.slice(1) : k) + (isNew(k) ? ' *' : ''), 'chan', k, { cls: k === c ? 'on' : '' })).join('');
  let mid = ''; if (pm && BOTTERS[pm]) { const on = online(pm), f = favorOf(pm); mid = `<div class="card" style="margin:4px 0"><div class="row"><b>${pm}</b><span class="sm">${BOTTERS[pm].d}</span></div><div class="row"><span>Trust</span><div style="width:120px">${meter(trust(pm) / 100, 'good')}</div><span class="num">${trust(pm)}</span></div>${dealBox(pm)}${on ? `<p class="row">${favorReady(pm) ? `<span>Wants ${f.n} ${ITEMS[f.id].n}, handed over in the game.</span>` : '<span class="sm">You already helped today.</span>'}${giftsFor(pm).slice(0, 2).map(k => btn(`Share your ${MODULES[k].n}`, 'gift', pm + ':' + k)).join('')}</p>${offersOf(pm).map(o => trust(pm) >= o.trust ? `<p><i>"${esc(o.say)}"</i><br>${o.cost.item ? `Wants ${costText(o)}, handed over in the game.` : btn(`Trade ${costText(o)} for ${o.gives.map(k => MODULES[k].n).join(' and ') || 'the address'}`, 'offer', o.id, { cls: 'pri', dis: !canPay(o) })}</p>` : `<p class="sm">Has something to trade, but doesn't know you well enough yet (trust ${o.trust}).</p>`).join('')}` : `<p class="sm">Away. Usually on from ${BOTTERS[pm].h[0]}:00 to ${BOTTERS[pm].h[1]}:00.</p>`}</div>`; }
  if (c === '#trade') { const O = orders(); mid = `<div class="card" style="margin:4px 0;max-height:112px;overflow:auto"><b>Wanted right now</b>${O.map(o => `<div class="row"><span style="color:${hue(o.who)}">${o.who}</span><span>${o.n} ${ITEMS[o.id].n}, pays ${cash(o.gold)}</span><span class="sp"></span>${meetOf(o.who) ? `<span class="good">In Lowmere until ${hhmm(meetOf(o.who))}</span>` : btn('Offer to meet', 'meet', o.who)}</div>`).join('') || '<p class="sm">Nobody is buying at the moment.</p>'}</div>`; }
  return `<div class="wtabs irct">${tabs}</div><div class="irc"><div class="ircm"><div class="log" data-end><div class="sm">*** ${pm ? 'Talking with ' + pm : 'Topic: ' + CHANS[c].d}</div>${open ? L.map(m => `<div class="line"><span class="sm">[${hhmm(m.t)}]</span> <span style="color:${m.me ? '#0a246a' : hue(m.who)}">&lt;${m.me ? esc(G.flags.ltReg || 'you') : m.who}&gt;</span> ${esc(m.txt)}</div>`).join('') : `<div class="bad">*** Cannot join ${c}. ${CHANS[c].no}</div>`}</div>${mid}${open ? pm ? pmChips(pm) : `<div class="chips">${askOffset(c, IRCQ[c].map((q, i) => [q, i]), 3).map(([q, i]) => btn(esc(q[0]), 'ircpick', c + ':' + i)).join('')}</div>` : ''}</div><div class="side nicks">${pm || !open ? '' : nicks(c).map(n => btn(`<span style="color:${hue(n)}">${n}</span>`, 'chan', '@' + n, { title: 'Send a private message' })).join('')}</div></div>`;
} };

// ---------- Everdusk: skills, quests, people ----------
function openSkills(id) {
  openWin('sk:' + id, { ic: 'everdusk', w: 520, h: 560, title: () => 'Skills   [K]', render: () => {
    const a = acc(id); if (!a) return ''; const left = ptsLeft(a), L = treesFor(a), t = L.includes((ui.tree || {})[id]) ? ui.tree[id] : L[0], T = TREES[t], n = treePts(a, t), rows = [0, 1, 2, 3], X = { 0: [30, 70], 1: [30, 70], 2: [30, 70], 3: [50] }, at = {}; rows.forEach((r, y) => T.nodes.filter(q => q[1] === r).forEach((q, k) => { at[T.nodes.indexOf(q)] = [X[r][k], y]; }));
    const next = rows.find(r => r * 3 > n), sel = (ui.tsel || {})[id], S = sel && sel[0] === t ? T.nodes[sel[1]] : null;
    return `<div class="row">${L.map(k => btn(TREES[k].n, 'treetab', id + ':' + k, { cls: k === t ? 'on' : '' })).join('')}<span class="sp"></span><b class="${left ? 'good' : 'sm'}">${left} point${left === 1 ? '' : 's'}</b></div>
      ${abilBar(id)}<div class="tgrid"><svg viewBox="0 0 100 400" preserveAspectRatio="none">${[[0, 2], [1, 3], [2, 5], [3, 6], [5, 4], [6, 4]].map(([p, q]) => { const A1 = at[p], B1 = at[q]; return `<line x1="${A1[0]}" y1="${A1[1] * 100 + 50}" x2="${B1[0]}" y2="${B1[1] * 100 + 50}" class="${a.tal[t + p] ? 'lit' : ''}"/>`; }).join('')}</svg>${rows.map((r, y) => `<div class="tr ${n >= r * 3 ? 'open' : ''}" style="top:${y * 100}px"><span><b>${r * 3}</b>pts</span></div>`).join('')}${T.nodes.map((q, i) => { const k = Object.keys(q[3])[0], [ar, c] = BONUS[k] || ['scroll', '#e8d8a8'], have = a.tal[t + i] || 0, ok = canLearn(a, t, i); return `<button class="tnode ${have >= q[2] ? 'full' : have ? 'some' : ''} ${ok ? 'can' : ''} ${n < q[1] * 3 ? 'shut' : ''} ${S === q ? 'pick' : ''}" style="left:calc(60px + (100% - 60px) * ${at[i][0] / 100});top:${at[i][1] * 100 + 14}px" data-a="learn" data-x="${id}:${t}:${i}" title="${esc(q[0] + ': ' + q[4])}"><img class="px" alt="" src="${art(ar, c)}"><span>${have}/${q[2]}</span><i>${esc(q[0])}</i></button>`; }).join('')}</div>
      <p class="tdesc">${S ? `<b>${esc(S[0])}</b>: ${esc(S[4])}${S[2] > 1 ? ' for each point' : ''}.` : `<i>${T.d}</i> Hover over a skill to read it. Click to spend a point.`}</p><div class="row"><span>${T.n}: ${n} point${n === 1 ? '' : 's'} spent${next ? ` (next row opens at ${next * 3})` : ''}</span><span class="sp"></span>${Object.keys(a.tal).length ? btn(`Start over (${cash(respecCost(a))})`, 'respec', id, { dis: a.gold < respecCost(a) }) : ''}</div>`;
  } });
}
document.addEventListener('mouseover', e => { const b = e.target.closest && e.target.closest('.tnode'); if (!b) return; const [i, t, n] = b.dataset.x.split(':'), s = (ui.tsel || {})[i]; if (s && s[0] === t && s[1] === +n) return; (ui.tsel = ui.tsel || {})[i] = [t, +n]; const P = panelsOf(+i).sk; if (P) renderPanel(P, true); });
let goalText = (a, id) => { const [k, w, n] = QUESTS[id].g, c = Math.max(0, (a.q[id] || 1) - 1); return k === 'do' ? `${DOTXT[w]}: ${c}/${n}` : k === 'go' ? `Reach ${ZONES[w].n}: ${c ? 'done' : 'not yet'}` : `${k === 'kill' ? MOBS[w].n : ITEMS[w].n}: ${c}/${n}`; };
let openQuests = id => { openWin('ql:' + id, { ic: 'everdusk', w: 330, h: 420, title: () => `Quest log - ${(acc(id) || {}).name || ''}`, render: () => { const a = acc(id); if (!a) return ''; const L = Object.keys(a.q), N = Object.keys(QUESTS).filter(q => qAvail(a, q) && zoneOpen(QUESTS[q].z)); return `${L.map(q => `<div class="card"><b>${QUESTS[q].n}</b> <span class="sm">level ${QUESTS[q].lv}</span><p>${QUESTS[q].t}</p><p class="${qDone(a, q) ? 'good' : ''}"><b>${goalText(a, q)}</b>${qDone(a, q) ? `. Return to ${QUESTS[q].by} in ${ZONES[QUESTS[q].z].n}.` : ''}</p>${btn('Give up', 'qdrop', id + ':' + q)}</div>`).join('') || '<p>You have no quests. Look for people with a gold ! over their head.</p>'}${N.length ? `<h3>Somebody could use you</h3>${N.map(q => `<p>${QUESTS[q].by}, ${ZONES[QUESTS[q].z].n}</p>`).join('')}` : ''}<p class="sm">Finished: ${Object.keys(a.qd).filter(q => QUESTS[q] && !QUESTS[q].dyn).length} of ${Object.keys(QUESTS).filter(q => !QUESTS[q].dyn && (!QUESTS[q].cls || QUESTS[q].cls === a.cls)).length}</p>`; } }); }
const giverPic = who => { const k = 'pg' + who; return figCache[k] || (figCache[k] = personSprite({ c: '#6a5a8a', hair: HAIR[who.length * 21 % 6], skin: SKIN[who.length * 21 % 4], frame: 0, kind: 'giver', who }).toDataURL()); };
let giverExtra = () => '';   // what somebody offers besides quests
let openGiver = (id, who) => { closeWin('npc:' + id); openWin('npc:' + id, { ic: 'everdusk', w: 320, h: 330, title: () => who, render: () => { const a = acc(id); if (!a) return ''; const L = giverQuests(a, who); return `<div class="row bhd"><img class="px kpf" alt="" src="${giverPic(who)}"><span><b>${who}</b><small>&lt;${TITLES[who] || 'Townsfolk'}&gt;</small></span></div>${L.map(q => { const Q = QUESTS[q], d = qDone(a, q); return `<div class="card"><b>${Q.n}</b><p>"${d ? Q.e : Q.t}"</p><p>${goalText(a, q)}</p><p class="sm">Reward: ${questXp(a, Q)} experience, ${cash(Q.gold)}${Q.gear ? ', and something to wear' : ''}</p>${d ? btn('Hand it in', 'qturn', id + ':' + q, { cls: 'pri' }) : a.q[q] ? '<span class="sm">In progress</span>' : btn('Accept', 'qtake', id + ':' + q, { cls: 'pri' })}</div>`; }).join('') || giverExtra(id, who) || '<p>"Nothing today. Mind how you go."</p>'}${homeRow(id, who)}`; } }); }
let openTalk = (id, who) => {
  const rv = Z[acc(id).zone].npcs.find(p => p.name === who && p.rv); if (rv) return openRival(id, rv);
  const line = chatWith(acc(id), who); closeWin('npc:' + id); ui.line = line; ui.lineBy = who; openWin('npc:' + id, { ic: 'everdusk', w: 320, h: 330, title: () => who, render: () => { const a = acc(id), p = person(who), L = LIVES[who], w = wantOf(who); if (!a) return ''; const mine = followers(a).some(f => f.name === who);
    return `<h2>${who}</h2><p>Level ${p.lv} ${CLASSES[L.cls].n}, &lt;${guildOf(who) || 'no guild'}&gt;</p><p><i>"${esc(ui.line)}"</i></p><div class="row"><span>${relWord(p.rel)}</span><div style="width:130px">${meter((p.rel + 100) / 200, p.rel < -20 ? 'bad' : p.rel < 20 ? 'warn' : 'good')}</div></div>${p.rel >= 20 ? `<p class="sm">Away from here: ${L.job}. ${p.done ? 'They did it:' : 'They want to'} ${L.goal[0]}.</p>` : '<p class="sm">You don\'t know much about them yet.</p>'}${p.sold > G.t ? '<p class="sm">You sold them something recently.</p>' : `<p>Wants to buy ${w.n} ${ITEMS[w.id].n}. You have ${holds(a, w.id)} with you. ${btn(`Trade for ${cash(w.gold)}`, 'sellto', id + ':' + who, { dis: holds(a, w.id) < w.n })}</p>`}<p class="row">${btn('Talk', 'wto', id + ':' + who, { cls: 'pri' })}${mine ? btn('Leave group', 'ungroup', id) : btn('Invite to group', 'invite', id + ':' + who)}</p><p class="row">${folkBtns(id, who)}</p>`; } });
}
listeners.push((t, d) => {
  if (t === 'giver' && !d.a.bot.on) openGiver(d.a.id, d.who); if (t === 'talk' && !d.a.bot.on) openTalk(d.a.id, d.who);
  if (t === 'questready' && !d.a.bot.on && !QUESTS[d.id].fav) tell(d.a, 'Quest complete', `${QUESTS[d.id].n}. Return to ${endOf(d.id)}.`, 'good'); if (t === 'questdone' && !d.a.bot.on) [523, 659, 784, 1046].forEach((f, i) => beep(f, .16, 'triangle', .1, i * .08));
  if (t === 'traded') toast('Trade done', d.o.gives.map(k => MODULES[k].n).join(', ') || 'You have an address.', 'good'); if (t === 'soldto') toast(`${d.n} bought it`, `${cash(d.w.gold)}.`, 'good');
  if (t === 'quit') toast(`${d.n} has left Everdusk`, 'They said goodbye on Tidewire.');
});
const two = x => { const i = x.indexOf(':'); return [acc(x.slice(0, i)), x.slice(i + 1)]; };
Object.assign(A, {
  bg: c => { pref.bg = c; applyPref(); }, lay: k => layout(k), tile: () => { const r = $('[data-a="tile"]').getBoundingClientRect(); showMenu(r.left, innerHeight - 34 - 24 * 7, [...LAYOUTS.map(([k, n]) => [n, 'lay', k]), null, ['Show the desktop', 'showdesk', '']]); return 1; }, showdesk: () => { Object.values(wins).forEach(w => w.el.classList.add('min')); tasks(); },
  iconreset: () => { ipos = {}; saveIcons(); placeIcons(); }, winreset: () => { wpos = {}; localStorage.ih_wins = '{}'; toast('Done', 'Windows will open in their usual places.'); }, hud: () => { pref.hud = !pref.hud; applyPref(); },
  newdoc: x => newDoc(x ? x.split(',').map(Number) : null), docren: renameDoc, docren2: () => { const d = doc(ui.ren); if (d) d.n = docName(ui.draft.docn || ''); closeWin('warn'); buildIcons(); tasks(); }, binit: k => binIt(k), binsel: () => 1, unbin: i => { unBin(+i); }, unbinall: () => { while (G.trash.length) unBin(0); }, bindel: i => { G.trash.splice(+i, 1); buildIcons(); }, trash0: () => { G.trash = []; buildIcons(); noise(); }, unhide: () => { G.hide = {}; G.trash = G.trash.filter(t => /^[fdp]:/.test(t.k)); buildIcons(); },
  padall: k => { const t = wins[k].bd.querySelector('textarea'); t.focus(); t.select(); return 1; }, padtime: k => { const t = wins[k].bd.querySelector('textarea'); t.focus(); t.setRangeText(clock(G.t), t.selectionStart, t.selectionEnd, 'end'); t.dispatchEvent(new Event('input')); return 1; },
  chan: k => { ui.ch = k; openApp('tide'); }, gift: x => { const i = x.indexOf(':'); giveCode(x.slice(0, i), x.slice(i + 1)); }, offer: takeOffer,
  ftplogin: () => { const h = curTab().url.split('/')[0]; ui.ftpErr = !ftpLogin(h, ui.draft.ftpu ?? (FTP[h].pw ? '' : 'anonymous'), ui.draft.ftpp || ''); ui.draft.ftpp = ''; },
 treetab: x => { const [i, t] = x.split(':'); (ui.tree = ui.tree || {})[i] = t; }, learn: x => { const [i, t, n] = x.split(':'); if (learn(acc(i), t, +n)) beep(620 + n * 90, .1, 'triangle', .12); }, respec: x => { respec(acc(x)); }, qtake: x => { const [a, q] = two(x); qAccept(a, q); beep(700, .1, 'triangle', .1); }, qturn: x => { const [a, q] = two(x); qTurnIn(a, q); }, qdrop: x => { const [a, q] = two(x); qDrop(a, q); },
  talkans: x => { const [i, j, ...r] = x.split(':'), q = (TALK[ui.line] || [])[+j], a = acc(i); if (q && a) { coverUp(a, 'reply', 1); ui.line = q[1]; } }, talk2: x => { const [a, n] = two(x); ui.line = chatWith(a, n); }, invite: x => { const [a, n] = two(x), e = invite(a, n); if (e) tell(a, e); else tell(a, `${n} joined your group`, 'They will follow you for a couple of hours.', 'good'); }, ungroup: x => partGroup(acc(x)),
});
// typed passwords and mail
Object.assign(A, {
  chpw: x => { ui.chpw = ui.chpw === +x ? 0 : +x; ui.draft.newpw = ''; }, chpw2: x => { const a = acc(x || ui.chpw), p = String(ui.draft.newpw || '').slice(0, 24); if (!a) return; if (!p) return toast('Type a password', 'Anything will do.', 'bad'); a.pass = p; a.pw = 'ok'; ui.chpw = 0; jot(`everdusk (new): ${a.user} / ${p}\n`); toast('Password changed', a.user, 'good'); },
  mfold: f => { ui.mfold = f; ui.mail = 0; ui.msel = {}; ui.compose = 0; }, mmove: x => { const [f, i] = x.split(':'), ids = i ? [+i] : Object.keys(ui.msel || {}).filter(k => ui.msel[k]).map(Number); if (!ids.length) return toast('Nothing selected', 'Tick a message first.'); if (f === 'gone') G.mail = G.mail.filter(m => !ids.includes(m.id)); else G.mail.forEach(m => { if (ids.includes(m.id)) m.f = f === 'in' ? undefined : f; }); ui.msel = {}; ui.mail = 0; }, mread: () => { folder(ui.mfold || 'in').forEach(m => m.r = 1); }, compose: x => { ui.compose = 1; ui.mail = 0; ui.draft.mto = x || ''; ui.draft.msub = ''; ui.draft.mbody = ''; },
  mailsend: () => { const to = String(ui.draft.mto || '').trim(), s = String(ui.draft.msub || '').trim() || '(no subject)', b = String(ui.draft.mbody || ''); if (!to) return toast('Who is it to?', '', 'bad'); (G.sent = G.sent || []).unshift({ id: G.nextId++, t: G.t, from: to, s, b, r: 1 }); if (G.sent.length > 30) G.sent.pop(); mailReply(to, s); ui.compose = 0; ui.mfold = 'sent'; toast('Message sent', to); },
});
C.msel = (x, v, e) => { (ui.msel = ui.msel || {})[x] = e.checked; }; document.addEventListener('input', e => { if (e.target.dataset.c === 'draft') { ui.draft[e.target.dataset.x] = e.target.value; } });
listeners.push((t, d) => { if (t === 'restored') jot(passLine(d.a)); });
C.load = (x, v) => { acc(x).bot.load = clamp(+v | 0, 10, 200); }; C.build = (x, v) => { acc(x).bot.build = v; };
addEventListener('resize', () => { if (G) placeIcons(); }); document.addEventListener('pointerdown', e => { if (pref.click && ac && e.target.closest('button,a,.icon')) beep(1900, .012, 'square', .03); }, true);
makeCursors(); applyPref(true); whenLoaded(() => boot());
