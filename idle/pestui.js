// Idle Hands - what the forum's Requests board, the Back Room and Tinkerbox's side project look like.
const PESTC = ['#3aa655', '#c2462e', '#7a4fc0', '#c08a1e', '#2f7fb8', '#b83f86'];
// Every name draws its own little creature, the same one each time.
function pestDraw(p, n, ox, oy) {
  const r = seeded('pest' + n), c = PESTC[Math.floor(r() * PESTC.length)], g = []; for (let y = 0; y < 9; y++) { g.push([]); for (let x = 0; x < 6; x++) g[y].push(r() < (y > 1 && y < 7 ? .72 : .4) - (x === 0 ? .25 : 0)); } for (let y = 2; y < 6; y++) g[y][5] = g[y][4] = true;
  for (let y = 0; y < 9; y++) for (let x = 0; x < 6; x++) if (g[y][x]) { p.r(ox + 1 + x, oy + 1 + y, 1, 1, c); p.r(ox + 12 - x, oy + 1 + y, 1, 1, c); } p.r(ox + 4, oy + 4, 2, 2, '#fff'); p.r(ox + 8, oy + 4, 2, 2, '#fff'); p.r(ox + 5, oy + 5, 1, 1, '#000'); p.r(ox + 8, oy + 5, 1, 1, '#000');
}
const pestIcon = (p, n) => pestDraw({ r: (x, y, w, h, k) => p.r(x * 2, y * 2, w * 2, h * 2, k) }, n, 1, 2);
const pestPic = (n, s = 4) => `<img class="pest" alt="" src="${pix(14, 11, p => pestDraw(p, n, 0, 0), [20, 20, 24])}" width="${14 * s}" height="${11 * s}">`;
const DUCK = pix(16, 16, p => { const y = '#f6d23c', d = '#d9a91e'; p.rows(2, 7, [[1, 10], [0, 13], [0, 13], [1, 12], [2, 9]], [y, y, y, d, d]); p.r(9, 2, 5, 5, y); p.r(10, 1, 3, 1, y); p.r(12, 3, 1, 2, '#222'); p.r(14, 4, 2, 2, '#e8762c'); p.r(4, 8, 5, 2, d); p.r(0, 13, 16, 1, '#5aa8d8'); p.r(2, 14, 12, 1, '#8cc8ea'); }, [70, 50, 10]);
const vHome = () => (G && G.vhome) || { nm: 'it' };
Object.defineProperty(BUGS, 'own', { enumerable: true, get: () => ({ n: vHome().nm, f: `WINDOZE\\${vHome().nm.replace(/\W/g, '').toLowerCase() || 'it'}.exe`, d: vHome().duck ? 'Ducks' : 'You know what it does. You wrote it', w: `${vHome().nm}. You recognize the handwriting` }) });
const duckHome = () => !!(G && G.bug && G.bug.own && vHome().duck);
{ const b0 = buildIcons; buildIcons = () => { b0(); const on = duckHome(); document.querySelectorAll('#icons .icon img').forEach(i => { if (on && i.src !== DUCK) { i.dataset.was = i.src; i.src = DUCK; } else if (!on && i.dataset.was) { i.src = i.dataset.was; delete i.dataset.was; } }); }; }

QUOTE.gbpart = () => dealLeft() ? ['barn', `Group buy: ${PARTS[dealPart()].n}`, dealUsd()] : null; PAYACT.gbpart = 0;

const lnk2 = t => `<a href="#" data-a="go" data-x="lowtide.ath.cx/board/requests">${t}</a>`;
const rqCard = () => { const W = G.rq && G.rq.work, q = W && rqBy(W.id); return q ? `<div class="card"><div class="row"><b>For ${esc(q.by)}:</b> <span class="sp">${esc(rqRow(q)[0])}</span>${W.left > 0 ? `<span>${hrs(W.left)}</span>` : '<b class="good">Finished</b>'}</div>${W.left > 0 ? '' : `<p class="sm">It's in My Documents, as ${rqFile(q)}.</p>`}${meter(1 - W.left / W.tot, 'good')}</div>` : ''; };
C.rqo = j => { ui.rqf.j = +j; };
Object.assign(A, {
  rqtake: x => { const [id, how] = x.split(':'), e = rqTake(id, how); toast('Requests', e || 'It\'s in Tinkerbox now. You can do other things while it gets written.', e ? 'bad' : '', 'app|bench'); }, rqhand: () => { const q = G.rq.work && rqBy(G.rq.work.id); if (!q) return; if (ui.draft.rqatt !== rqFile(q)) { ui.rqe = 'You forgot to attach the file.'; return; } ui.rqe = rqHand(ui.draft.rqtxt); ui.draft.rqtxt = ui.draft.rqatt = ''; }, rqans: id => { if (ui.rqf && ui.rqf.j >= 0) rqAnswer(id, ui.rqf.j); }, rqtest: id => { rqTest(id); },
  floodq: () => { floodQueue(); }, gbpart: () => { if (buyDealPart()) toast('Group buy', 'It\'s in your parts drawer.', 'good', 'app|shut'); },
});
listeners.push((t, d) => {
  if (!G) return; 
  const X = { rqready: () => ['Tinkerbox', `What ${d.q.by} asked for is finished. It's in My Documents.`, 'good', 'app|bench'], flooded: () => ['LowTide', 'Support has 312 new letters about trousers. All your accounts cooled down.', 'good'] }[t];
  if (X && !ui.skip) { const L = X(); if (L) toast(...L); if (t === 'flooded' || t === 'rqdone') refresh(); }
});
{ const j0 = jAlso; jAlso = () => { const L = j0(), W = G.rq && G.rq.work, q = W && rqBy(W.id); if (q && W.left <= 0) L.unshift(`What ${q.by} asked for is finished. I should post it in their topic on LowTide, with the file.`); else if (rqOpen() && !G.rq?.done && !W && funds() < 40 && rqS().open.some(q => !q.st)) L.push('People on LowTide pay for help. It\'s on the Requests board.'); return L.slice(0, 6); }; }
