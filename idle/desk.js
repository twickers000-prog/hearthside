// Idle Hands - which icons stand on the desktop. Taking one off never uninstalls anything: the program is still in the Start menu.
function deskOff(k) { if (G.hide[k]) return; const n = (deskList().find(q => q[0] === k) || [k, k])[1]; G.hide[k] = 1; delete ipos[k]; saveIcons(); beep(420, .05, 'triangle', .07); beep(300, .07, 'triangle', .06, .05); buildIcons(); toast(n, 'It\'s off the desktop. You\'ll still find it in the Start menu.'); }
function deskOn(k) { delete G.hide[k]; G.trash = G.trash.filter(t => t.k !== k); beep(520, .06, 'triangle', .07); buildIcons(); }
Object.assign(A, { deskoff: k => deskOff(k), deskon: k => deskOn(k), deskall: () => { G.hide = {}; G.trash = G.trash.filter(t => /^[dfp]:/.test(t.k)); buildIcons(); } });
A.unhide = A.deskall; C.deskic = (k, v, e) => { if (e.checked) deskOn(k); else if (!G.hide[k]) { G.hide[k] = 1; delete ipos[k]; saveIcons(); buildIcons(); } };
APPS.deskic = { n: 'Desktop icons', ic: 'panel', w: 330, h: 420, menus: [], render: () => { const L = deskList().filter(([k]) => !/^[df]:/.test(k)); return `<p>Pick what stands on the desktop. Everything stays installed, and stays in the Start menu.</p><div class="lst2">${L.map(([k, n]) => `<label><input type="checkbox" data-c="deskic" data-x="${esc(k)}" ${G.hide[k] ? '' : 'checked'}> ${icon(icOf(k), 16)} ${esc(n)}</label>`).join('')}</div><p>${btn('Show them all', 'deskall', '', { dis: !L.some(([k]) => G.hide[k]) })}</p>`; } };
// The Start menu answers to the right button, too.
document.addEventListener('contextmenu', e => { const b = e.target.closest('#menu [data-a="app"]'), k = b && b.dataset.x; if (!k || !deskList().some(q => q[0] === k)) return; e.preventDefault(); e.stopImmediatePropagation(); showMenu(e.clientX, e.clientY, [['<b>Open</b>', 'open', k], null, G.hide[k] ? ['Put on the desktop', 'deskon', k] : ['Take off the desktop', 'deskoff', k], ...(progOf(k) ? [['Uninstall...', 'arpk', k]] : [])]); }, true);
// Icons thrown away before this were lying in the Recycle Bin. They're only off the desktop now.
{ const l0 = loadGame; loadGame = o => { l0(o); if (G && G.trash) G.trash = G.trash.filter(t => /^[dfp]:/.test(t.k)); }; }
{ const c = document.createElement('style'); c.textContent = '.lst2{background:#fff;color:#000;border:2px inset #ccc;max-height:240px;overflow:auto;padding:4px}.lst2 label{display:flex;align-items:center;gap:6px;padding:3px 2px}.lst2 img{width:16px;height:16px}'; document.head.appendChild(c); }
// Only what gets used all the time stands on the desktop by itself. Anything else that's new goes to the Start menu, and what the player puts back stays put.
const DESKKEEP = { bin: 1, web: 1, im: 1, journal: 1, everdusk: 1, bench: 1, puppet: 1 }, STARTGAMES = ['mines', 'cards', 'rally', 'mire', 'shard', 'sfree', 'drift'];
function deskWhere(id) { const k = id === 'tinker' ? 'bench' : id === 'bot' ? 'puppet' : typeof appKey === 'function' ? appKey(id) : id; return DESKKEEP[k] && !G.hide[k] ? 'There\'s an icon for it on your desktop.' : 'You\'ll find it in the Start menu.'; }
function deskTidy() { const S = G.dskn || (G.dskn = {}); let n = 0; for (const [k] of deskList()) { if (S[k] || /^[df]:/.test(k)) continue; S[k] = 1; if (!DESKKEEP[k] && !G.hide[k]) { G.hide[k] = 1; delete ipos[k]; n++; } } if (n) saveIcons(); return n; }
{ const b0 = buildIcons; buildIcons = () => {
  if (!G || !G.hide) return b0(); const old = !G.dskn && (G.flags.told || dayNo() > 0), n = deskTidy(); b0();
  if (old && n > 2) setTimeout(() => toast('Desktop', 'Less on the desktop now. Everything is still in the Start menu, and a right-click there puts it back.', '', 'app|deskic'), 6000);
  const its = document.querySelector('#menu .its'), ac = its && its.querySelector('.acc'); if (!ac) return; const B = STARTGAMES.map(k => its.querySelector(`[data-a="app"][data-x="${k}"]`)).filter(Boolean); if (!B.length) return;
  const d = document.createElement('div'); d.className = 'acc'; d.innerHTML = `<button data-a="accs">${icon('folder', 24)}Games<span class="sp"></span>&#9656;</button><div class="pop accm"></div>`; const p = d.querySelector('.accm'); B.forEach(b => p.append(b)); its.insertBefore(d, ac);
}; }
