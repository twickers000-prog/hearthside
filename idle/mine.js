// Idle Hands - the bots you write for the other games are yours too: a name, a face and colors of their own. And like the Everdusk one, they only work while you're logged in.
const OTH = {
  router: { d: 'Router', g: 'Driftway', app: 'drift', on: () => drOn(), run: () => ((G.dr || {}).ships || []).some(s => s.au && s.au.on), mods: () => drMods(), bar: '#7ae0d0', ic: '#2a7a80' },
  digger: { d: 'Digger', g: 'Shardfall', app: 'sfree', on: () => sfOn(), run: () => ((G.sf || {}).h || []).some(h => h.on && !(h.jail > G.t)), mods: () => sfMods(), bar: '#c07aff', ic: '#6a3aa8' },
};
const oGet = k => ((G && G.oth) || {})[k] || {}, oSet = (k, o) => { G.oth = G.oth || {}; G.oth[k] = { ...(G.oth[k] || {}), ...o }; }, oKind = m => MODULES[m] && (MODULES[m].sf ? 'digger' : MODULES[m].dr ? 'router' : '');
function oName(k) { return oGet(k).nm || OTH[k].d; }
const oSkin = k => ({ face: SKIN0.face, ink: SKIN0.ink, sel: SKIN0.sel, bar: OTH[k].bar, say: BARSAY, snd: 'none', pic: 0, icc: OTH[k].ic, motto: '', ...oGet(k) });
const oSound = k => { const g = G.skin; G.skin = { ...(g || {}), snd: oSkin(k).snd }; startSound(); G.skin = g; };

// ---------- its picture on the desktop ----------
const OPIC = [
  ['What it came with', null], ['Ship', [[7, 2], [6, 4], [6, 4], [5, 6], [5, 6], [4, 8], [4, 8], [3, 10], [1, 14], [0, 16], [0, 16], [3, 3], [3, 3]]], ['Spade', [[6, 4], [5, 6], [5, 6], [7, 2], [7, 2], [7, 2], [7, 2], [4, 8], [3, 10], [3, 10], [3, 10], [4, 8], [5, 6], [7, 2]]],
  ['Eye', [[5, 6], [3, 10], [1, 14], [0, 5], [0, 4], [0, 5], [1, 14], [3, 10], [5, 6]]], ['Bolt', [[8, 5], [7, 5], [6, 5], [5, 5], [4, 9], [3, 9], [7, 4], [6, 4], [5, 4], [5, 3], [4, 3], [4, 2]]], ['Fish', [[4, 5], [2, 9], [1, 11], [0, 16], [0, 16], [1, 15], [2, 10], [4, 5]]],
  ['Crown', [[0, 2], [0, 3], [0, 16], [0, 16], [1, 14], [1, 14], [1, 14], [2, 12], [2, 12]]], ['Robot', [[7, 2], [7, 2], [2, 12], [2, 12], [2, 12], [2, 12], [2, 12], [2, 12], [5, 6], [1, 14], [1, 14], [1, 14]]], ['Star', [[7, 2], [7, 2], [6, 4], [6, 4], [0, 16], [1, 14], [3, 10], [4, 8], [4, 8], [3, 10], [3, 4], [2, 3]]], ['Heart', [[2, 4], [1, 6], [0, 16], [0, 16], [0, 16], [1, 14], [2, 12], [3, 10], [4, 8], [5, 6], [6, 4], [7, 2]]],
];
function oPaint(p, i, c) {
  const P = OPIC[i][1], lt = blendH(c, '#ffffff', .82); p.r(3, 4, 26, 24, blendH(c, '#000000', .62)); p.r(4, 5, 24, 22, c); p.r(4, 5, 24, 1, blendH(c, '#ffffff', .35)); const y = 16 - Math.floor(P.length / 2); p.rows(8, y + 1, P, blendH(c, '#000000', .5)); p.rows(8, y, P, lt); const k = blendH(c, '#000000', .6);
  if (i === 1) p.r(15, y + 6, 2, 3, k); if (i === 3) { p.r(14, y + 2, 5, 5, c); p.r(15, y + 3, 3, 3, k); } if (i === 5) p.r(11, y + 3, 2, 2, k); if (i === 6) { p.r(15, y - 2, 2, 5, lt); p.r(22, y - 1, 2, 4, lt); p.r(8, y - 1, 2, 4, lt); p.r(15, y + 5, 2, 2, k); } if (i === 7) { p.r(12, y + 4, 2, 2, k); p.r(18, y + 4, 2, 2, k); } if (i === 8) { p.r(18, y + 10, 4, 1, lt); p.r(19, y + 11, 3, 1, lt); }
}
for (const k in OTH) { const p0 = ICONS[k]; ICONS[k] = p => { const s = G ? oSkin(k) : { pic: 0 }; if (s.pic > 0 && OPIC[s.pic]) oPaint(p, s.pic, s.icc); else p0(p); }; OPIC.forEach((q, i) => { if (i) ICONS[`op${i}_${k}`] = p => oPaint(p, i, G ? oSkin(k).icc : OTH[k].ic); }); ICONS['op0_' + k] = p0; }

// ---------- wearing it ----------
function oWear(k) { const w = wins[k], s = oSkin(k); if (w) { const on = !isPlain(s), V = skinVars(s); w.el.classList.toggle('skd', on); for (const q in V) on ? w.el.style.setProperty('--' + q, V[q]) : w.el.style.removeProperty('--' + q); } const key = s.pic + s.icc; if (oWear[k] !== key) { oWear[k] = key; delete iconCache[k]; for (let i = 1; i < OPIC.length; i++) delete iconCache[`op${i}_${k}`]; buildIcons(); tasks(); } if (w) { const im = w.el.querySelector('.tb img'), src = (icon(k, 16).match(/src="([^"]+)/) || [])[1]; if (im && src && im.src !== src) im.src = src; } }
{ const o0 = openWin; openWin = (k, o) => { const w = o0(k, o); if (OTH[k]) oWear(k); return w; }; }
for (const k in OTH) APPS[k].title = () => oName(k) + (oSkin(k).motto ? ` - ${oSkin(k).motto}` : '');
listeners.push(t => { if (t === 'load' || t === 'start') setTimeout(() => { for (const k in OTH) oWear(k); }, 0); });

// ---------- what its window says ----------
// The line at the top: which game it holds, or that there is none to hold. An unnamed one asks for a name.
const oTop = k => { const O = OTH[k], on = O.on(); return `${oGet(k).nm ? '' : `<div class="card"><b>You wrote this, and it still hasn't got a name.</b><p>${field('onm_' + k, { max: 14, size: 16, label: 'Name' })} ${btn('That\'s its name', 'onm', k, { cls: 'pri' })}</p></div>`}<p class="ost ${on ? 'on' : ''}"><i></i>${on ? O.run() ? `Playing ${O.g} for you.` : `Attached to ${O.g}. Nothing is started.` : `Waiting for ${O.g}. ${O.run() ? 'It carries on when you log in.' : ''}`}</p>`; };
const oShut = k => { const O = OTH[k], app = O.app; return `<div class="card"><b>${O.g} isn't open</b><p>${esc(oName(k))} plays through your game, the same way you do. Open ${O.g} and log in, and leave the window open or minimized.</p>${G.inst[app] ? btn(`Open ${O.g}`, 'open', app, { cls: 'pri' }) : '<p>It isn\'t installed on this computer.</p>'}</div>`; };
const oTrim = s => String(s || '').replace(/[^\w '.!-]/g, '').trim().slice(0, 14);
Object.assign(A, {
  onm: k => { const n = oTrim(ui.draft['onm_' + k]); if (!n) return beep(220, .12); oSet(k, { nm: n }); delete ui.draft['onm_' + k]; snd('chime'); buildIcons(); tasks(); },
  // The first module of a new kind starts a new program.
  omake: k => { const n = oTrim(ui.draft.onew), m = ui.onew; if (!n) { ui.onErr = 'It needs a name.'; return beep(220, .12); } if (n.toLowerCase() === String(G.botName || '').toLowerCase()) { ui.onErr = 'You already have a program called that.'; return beep(220, .12); } oSet(k, { nm: n }); ui.onew = ui.draft.onew = ui.onErr = ''; if (m) A.modin(m); snd('chime'); buildIcons(); }, onono: () => { ui.onew = ui.onErr = ''; },
});
{ const m0 = A.modin; A.modin = m => { const k = oKind(m); if (k && !oGet(k).nm && !OTH[k].mods().length) { ui.onew = m; return; } m0(m); }; }
{ const m0 = modTab; modTab = () => {
  let h = m0(); for (const m of Object.keys(G.made || {})) { const k = oKind(m); if (k && !oGet(k).nm && !OTH[k].mods().length) h = h.replace(new RegExp(`(data-a="modin" data-x="${m}"[^>]*>)[^<]*<`), '$1Start a new program<'); }
  const k = ui.onew && oKind(ui.onew); return k ? `<div class="card onw"><h3>New program</h3><p>${MODULES[ui.onew].n} is for ${OTH[k].g}, and ${esc(appName())} only knows Everdusk. So this is the start of another one. What's it called?</p><p>${field('onew', { max: 14, size: 18, label: 'Program name' })} ${btn('Create it', 'omake', k, { cls: 'pri' })} ${btn('Not now', 'onono')}</p>${ui.onErr ? `<p class="bad">${ui.onErr}</p>` : ''}</div>${h}` : h;
}; }

// ---------- the bar over the game ----------
setInterval(() => { if (!G || ui.skip) return; for (const k in OTH) { if (oWear[k] !== oSkin(k).pic + oSkin(k).icc) oWear(k); const O = OTH[k], w = wins[O.app], on = O.on(), run = on && O.run(), was = oWear['w_' + k]; if (!on && was && O.run() && G.inst[O.app]) toast(oName(k), `${O.g} is closed, so it has stopped.`, 'bad', k); oWear['w_' + k] = on; if (!w) continue; let e = w.bd.querySelector('.obar'); if (!run) { if (e) e.remove(); continue; } const s = oSkin(k), t = `${oName(k)} ${s.say}`; if (!e) { e = document.createElement('div'); e.className = 'obar'; w.bd.appendChild(e); } if (e._t !== t + s.bar + s.pic + s.icc) { e._t = t + s.bar + s.pic + s.icc; e.style.setProperty('--bot', s.bar); e.innerHTML = `${icon(k, 16)}<b>${esc(t)}</b>`; } } }, 500);
{ const j0 = jAlso; jAlso = () => { const L = j0(); for (const k in OTH) if (OTH[k].run() && !OTH[k].on() && G.inst[OTH[k].app]) L.push(`${oName(k)} is waiting for me to log in to ${OTH[k].g}.`); return L.slice(0, 5); }; }
