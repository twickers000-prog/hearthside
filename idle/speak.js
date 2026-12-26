// Idle Hands - whispers, the way chat works in a real game: a pink line in the log and nothing else. You answer when you want to, at the foot of the chat.
// ui.ans[id] = who you're answering: { n: name, real: number of a real person, hold: 1 if you opened it yourself }
CTABS.splice(0, CTABS.length, 'All', 'Trade', 'System'); ui.ans = {};
const ansOf = id => ui.ans[id], realOf = n => typeof mpOthers === 'function' ? mpOthers().find(p => p.me.some(c => c.n === n) || p.name === n) : null;
const waits = a => G.whispers.filter(w => w.acc === a.id && !w.late), lastWaiting = a => { const L = G.chat.filter(m => m.to === a.id && m.kind === 'w').reverse(), m = L.find(m => realOf(m.who) || waits(a).some(w => w.who === m.who)); return m ? m.who : ''; };
// Turns the foot of the chat towards one person. Nobody named: whoever wrote last and still waits.
function speakTo(id, n, hold) {
  const a = acc(id); if (!a || !a.online) return; if (!wins['cl:' + id]) openClient(a); n = n || lastWaiting(a); if (!n) return sysLine(a, 'Nobody is waiting for an answer. Click a name in the chat to whisper to them.'); const r = realOf(n); ui.ans[id] = { n, real: r ? r.id : 0, hold };
  const w = wins['cl:' + id]; if (!w) return; renderWin(w, true); w.G.cl.scrollTop = 1e6; const e = r && w.G.cin.querySelector('.gsay'); if (e) setTimeout(() => e.focus(), 0);
}
openWhispers = (id, who) => speakTo(+id, who, who ? 1 : 0);
function answerBar(a) {
  const o = ansOf(a.id); if (!o) return ''; const n = o.n, H = `<div class="ansh">To <b style="color:${nameCol(n)}">${esc(n)}</b><button data-a="ansx" data-x="${a.id}" title="Stop whispering [Esc]" aria-label="Stop whispering">x</button></div>`, row = (t, act, x) => `<a href="#" class="ansl" data-a="${act}" data-x="${esc(x)}">${esc(t)}</a>`;
  if (o.real) return H + '<small>Type below. Enter sends it to them only.</small>';
  const w = waitingFor(a, n), T = hadTalk(a, n) ? talkOf(a, n) : null; if (T && (T.wait || 0) > Date.now()) return H + `<small>${esc(n)} is typing...</small>`;
  if (w) return H + (w.v && w.v.id ? `<small>You have ${things(w.v.id, holds(a, w.v.id))} with you.</small>` : '') + wOpts(w).map((q, i) => row(q.t, 'reply', w.id + ':' + i)).join('');
  if (!o.hold && !(T && T.node)) { delete ui.ans[a.id]; return ''; } if (!G.ppl[n]) return H + '<small>They\'ve gone back to what they were doing.</small>'; if (!here(n) && !Z[a.zone].npcs.some(q => q.name === n)) return H + `<small>${esc(n)} is offline.</small>`;
  return H + (PERS[n] ? talkOpts(a, n).map(q => row(q.t, 'tsay', `${a.id}:${q.k}:${n}`)) : whisperLines(a, n).map((l, k) => row(l[0], 'saywh', `${a.id}:${k}:${n}`))).join('');
}
Object.assign(A, {
  ansx: id => { delete ui.ans[id]; }, wmenu: x => speakTo(+x), whopen: x => { const [i, ...r] = String(x).split(':'); speakTo(+i, r.join(':')); }, wto: x => { const [a, n] = two(x); if (a && n !== a.name) speakTo(a.id, n, 1); },
  // Goodbye ends it
  tsay: x => { const [i, k, ...r] = x.split(':'); talkPick(acc(i), r.join(':'), k); if (k === 'bye') delete ui.ans[i]; },
});
// Whispers and friends coming online never cross the middle of the screen.
{ const t0 = tell; tell = (a, t, b, c) => { if (c !== 'w') return t0(a, t, b, c); if (!/ whispers$/.test(t)) sysLine(a, b ? `${t}. ${b}` : t); }; }
// ---------- walk away, and the talk is over ----------
// Whatever you opened by standing next to somebody or something closes once you've gone: [how far you may go]
const STAY = { npc: 95, raid: 120, insp: 260, swap: 150 }; for (const k of ['vault', 'ah', 'anvil', 'bench', 'rack', 'cook', 'alch', 'forge', 'shop', 'kitchen', 'store', 'stable', 'board', 'reg', 'gbk', 'post', 'arena']) STAY[k] = 95;
const farFrom = (a, p) => p.zn !== a.zone || Math.hypot(a.x - p.px, a.y - p.py) > p.far;
{ const o0 = openPanel; openPanel = (id, k, o) => { const r = o0(id, k, o), a = acc(id), p = panelsOf(id)[k]; if (p && a && STAY[k]) { p.far = (BLD[k] && !nearSpot(a, k)) || (k === 'gbk' && dist(a, standAt('gbk')) > 95) ? 1e9 : STAY[k]; p.zn = a.zone; p.px = a.x; p.py = a.y; if (p.far > 1e8) p.zn = 0; } return r; };
  const d0 = drawPanels; drawPanels = (w, force) => { const id = +w.key.slice(3), a = acc(id); if (a && a.online) for (const k in w.panels) { const p = w.panels[k]; if (p.zn && farFrom(a, p)) closePanel(id, k); } d0(w, force); }; }
