// Idle Hands - more than one mailbox. The list of them is MAILS in homes.js.
MAILS.forEach(([z, x, y], i) => { if (i) SET[z].push(['post', x, y]); });
{ const s0 = spotAt; spotAt = (z, p) => { const i = mailAt(z, p); return i > 0 ? 'post' + i : s0(z, p); }; }
{ const s0 = spotPanel; spotPanel = k => /^post\d+$/.test(k) ? 'post' : s0(k); }
{ const n0 = nearSpot; nearSpot = (a, k) => k === 'post' ? nearMail(a) >= 0 : n0(a, k); }
// From the list of shops: the nearest one on this side of the road, or the one by the Bank.
{ const w0 = walkTo; walkTo = (a, k) => { if (k === 'post' && !a.bot.on) { const L = MAILS.map((m, i) => [i, m[0] === a.zone ? Math.hypot(m[1] - a.x, m[2] - a.y) : 1e9]).sort((p, q) => p[1] - q[1])[0]; if (L[1] < 1e9 && !below(a)) { a.trip = null; a.order = { k: 'spot', id: L[0] ? 'post' + L[0] : 'post' }; return; } } w0(a, k); }; }
listeners.push((t, d) => { if (t === 'spot' && /^post\d+$/.test(d.id) && !d.a.bot.on && !panelsOf(d.a.id).post) openTown(d.a.id, 'post'); });
{ const p0 = paintThings; paintThings = (g, a, z, now, vis, L) => { p0(g, a, z, now, vis, L); if (!below(a)) MAILS.forEach(([q, x, y], i) => { if (i && q === a.zone && vis({ x, y })) L.push([y + 900, () => label(g, 'Mailbox', x, y - 50, '#ffe2a0', 8, 'Georgia,serif')]); }); }; }
