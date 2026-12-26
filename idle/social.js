// Idle Hands - whispers, who is about, friends and your group, all inside the chat box, next to the chat itself.
// Everything about people still draws its own contents. This only puts it behind the chat's own tabs, so there is no extra window and no extra button.
const SOCK = { wh: 1, soc: 1, real: 1 }, SOCT = {}, inChat = () => false, chTab = id => (ui.ctab || {})[id] || 'All', socOn = id => /^(Whispers|Friends)$/.test(chTab(id));
const socSub = id => (ui.sot || {})[id] === 'soc' ? (ui.soct || {})[id] || 'here' : (ui.sot || {})[id] || (typeof openReal === 'function' ? 'real' : 'fr'), groupSize = a => followers(a).length + (typeof mates2 === 'function' ? mates2().length : 0);
function socDraw(id, solo) {
  const a = acc(id), k = (ui.sot || {})[id] || 'soc', o = SOCT[id + k]; if (!a || !o) return ''; const on = socSub(id), n = (t, c) => c ? `${t} (${c})` : t, real = typeof openReal === 'function';
  let h = o.render() || ''; if (k === 'wh' && !solo) return h;
  const T = [...(real ? [['real', n('Real people', realNews())]] : []), ['fr', n('Friends', Object.keys(LIVES).filter(q => G.ppl[q].fr && !G.ppl[q].gone).length)], ['here', n('Nearby', hereFolk(a).length)], ['grp', n('Group', groupSize(a))]];
  if (k === 'soc') h = h.replace(/^<div class="tabs">.*?<\/div>/s, ''); if (on === 'grp' && typeof realFrames === 'function' && mates2().length) h = `<h3>Real people</h3>${mates2().map(p => `<div class="card row"><b>${esc(p.name)}</b><span class="sm">${mpCount(p)}</span></div>`).join('')}${followers(a).length ? h : ''}<div class="row">${btn('Leave the group with them', 'gout')}</div>`;
  return `<div class="tabs">${T.map(([q, t]) => btn(t, 'soctab', id + ':' + q, { cls: on === q ? 'on' : '' })).join('')}</div>${h}`;
}
// Draws the people part of the chat box. In a very small window there is no chat box, so it opens as a window in the game instead.
function socPaint(w, force) {
  const id = +w.key.slice(3), a = acc(id); if (!w.G || !a) return; const box = w.G.ct.parentNode, on = a.online && socOn(id) && !!SOCT[id + (ui.sot || {})[id]]; box.classList.toggle('soc', on); let e = box.querySelector('.csoc');
  if (!on) { if (e) e.remove(); return; } if (!e) { e = document.createElement('div'); e.className = 'csoc gp'; box.appendChild(e); force = true; } patchHtml(null, e, coinify(socDraw(id)), force);
}
{ const r0 = renderWin; renderWin = (w, force) => { r0(w, force); if (w.key.startsWith('cl:')) socPaint(w, force); }; }
{ const o0 = openPanel; openPanel = (id, k, o) => { if (!SOCK[k]) return o0(id, k, o); if (k === 'wh') return speakTo(id); SOCT[id + k] = o; (ui.sot = ui.sot || {})[id] = k; if (!acc(id)) return; if (!wins['cl:' + id]) openClient(acc(id)); if (!inChat(id)) return o0(id, 'soc', { w: 470, title: () => 'Friends   [O]', render: () => socDraw(id, 1) }); (ui.ctab = ui.ctab || {})[id] = k === 'wh' ? 'Whispers' : 'Friends'; renderWin(wins['cl:' + id], true); }; const c0 = closePanel; closePanel = (id, k) => { if (SOCK[k] && socOn(id)) { ui.ctab[id] = 'All'; const w = wins['cl:' + id]; if (w) renderWin(w, true); } return c0(id, SOCK[k] ? 'soc' : k); }; }
A.soctab = x => { const [i, k] = x.split(':'); if (k === 'wh') openWhispers(+i); else if (k === 'real') openReal(+i); else { (ui.soct = ui.soct || {})[i] = k; openPeople(+i); } };
{ const c0 = A.ctab; A.ctab = x => { const [i, t] = x.split(':'); if (t === 'Whispers') openWhispers(+i); else if (t === 'Friends') { const s = socSub(+i); A.soctab(i + ':' + (typeof realNews === 'function' && realNews() ? 'real' : s === 'wh' ? (ui.soct || {})[i] || (typeof openReal === 'function' ? 'real' : 'fr') : s)); } else c0(x); }; }
{ const t0 = togglePanel; togglePanel = (id, k) => { if (k !== 'soc' && k !== 'wh') return t0(id, k); if (k === 'wh') return speakTo(id); const t = k === 'wh' ? 'Whispers' : 'Friends', up = inChat(id) ? socOn(id) && chTab(id) === t : panelsOf(id).soc && (socSub(id) === 'wh') === (k === 'wh'); if (up) closePanel(id, 'soc'); else A.ctab(id + ':' + t); }; }
document.addEventListener('keydown', e => { if (e.key !== 'Escape' || !G) return; const w = Object.values(wins).find(w => w.el.classList.contains('act') && w.key.startsWith('cl:')); if (w && !Object.keys(w.panels || {}).length && socOn(+w.key.slice(3))) closePanel(+w.key.slice(3), 'soc'); });
