// Idle Hands - what you grow, catch and cook: pictures for food, hides and bags, a kitchen garden in Hollow Fields, and fishing from dry land.

// ---------- pictures ----------
const GPIC = { rough_hide: 'h_deer', boar_hide: 'h_boar', wolf_pelt: 'h_wolf', scale_hide: 'h_scale', soft_leather: 'l_roll', silverfin: 'trout', perch: 'perch', strand_crab: 'crab', raw_meat: 'steak', wheat: 'wheat', tomato: 'tomato', potato: 'potato', pumpkin: 'pumpkin', fried_fin: 'fillet', eel_pie: 'pie', lamp_stew: 'soup', farm_loaf: 'loaf', steak_dinner: 'steak_c', perch_dinner: 'salmon', farm_stew: 'stew', crab_supper: 'lobster', pump_pie: 'pieslice', scale_boots: 'l_boots' };
const NPIC = { gold_carp: 'goldfish', bog_puffer: 'puffer', moon_angel: 'angel' };
const larC = {};
function sheetPic(S, img, k, tint) {
  const id = k + (tint || ''), r = S[k]; if (larC[id]) return larC[id]; if (!img || !r) return ''; const f = Math.min(S === GNO ? 4 : 9, 92 / Math.max(r[2], r[3])), q = S === GNO ? Math.max(1, Math.floor(f * 2) / 2) : f, w = Math.round(r[2] * q), h = Math.round(r[3] * q), o = mk(96, 96), g = o.getContext('2d'); g.imageSmoothingEnabled = S !== GNO; g.imageSmoothingQuality = 'high'; g.drawImage(img, r[0], r[1], r[2], r[3], Math.round((96 - w) / 2), Math.round((96 - h) / 2), w, h);
  if (tint) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = tint; g.fillRect(0, 0, 96, 96); } const b = atob(o.toDataURL().split(',')[1]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return larC[id] = URL.createObjectURL(new Blob([u], { type: 'image/png' })) + '#gf';
}
const BAGPIC = { 4: 'bag13', 6: 'bag97', 8: 'bag77', 10: 'bag263', 14: 'bag209' }, bagPicOf = g => sheetPic(GNO, PX.img7, g.made === 'hide_bag' ? 'bag64' : BAGPIC[Object.keys(BAGPIC).reverse().find(p => (g.pow || 4) >= p) || 4]);
const larPic = id => GPIC[id] ? sheetPic(GFX, PX.img8, GPIC[id]) : NPIC[id] ? sheetPic(GNO, PX.img7, NPIC[id]) : id === 'boar_leather' ? sheetPic(GFX, PX.img8, 'l_roll', 'rgba(70,16,10,.38)') : ITEMS[id] && ITEMS[id].slot === 'bg' ? bagPicOf({ made: id, pow: ITEMS[id].pow }) : '';
const gnoAt = (g, k, x, y, s = 1.5, flip) => { const r = GNO[k]; if (!PX.img7 || !r) return; g.save(); g.translate(Math.round(x), Math.round(y)); if (flip) g.scale(-1, 1); g.imageSmoothingEnabled = false; g.drawImage(PX.img7, r[0], r[1], r[2], r[3], -r[2] * s / 2, -r[3] * s, r[2] * s, r[3] * s); g.restore(); };

// ---------- the kitchen garden ----------
// Hours of growing it takes, what the seed costs, how good a gardener you have to be, how many come up. It only grows while the soil is wet.
const CROPS = { wheat: { h: 8, g: 4, sk: 1, y: 4, xp: 14 }, tomato: { h: 12, g: 8, sk: 8, y: 4, xp: 26 }, potato: { h: 16, g: 12, sk: 18, y: 3, xp: 44 }, pumpkin: { h: 24, g: 24, sk: 32, y: 2, xp: 90 } };
const PLOTS = [[660, 716], [736, 716], [812, 716], [660, 782], [736, 782], [812, 782]], WETH = 8, GARDEN = 'fields';
const plotOf = (a, i) => (a.fm || {})[i], plotGrow = p => { const wet = Math.max(0, Math.min(G.t, p.w) - p.t); p.g += wet / 60; p.t = Math.max(p.t, G.t); return p; };
const plotRipe = p => p.g >= CROPS[p.c].h - .01, plotStage = p => plotRipe(p) ? 4 : p.g > CROPS[p.c].h * .6 ? 3 : p.g > CROPS[p.c].h * .25 ? 2 : 1, plotWet = p => p.w > G.t;
const plotSay = (a, i) => { const p = plotOf(a, i); if (!p) return 'an empty bed. Click to plant something'; plotGrow(p); const n = ITEMS[p.c].n.toLowerCase(), l = CROPS[p.c].h - p.g; return plotRipe(p) ? `${n}, ready. Click to pick` : plotWet(p) ? `${n}, about ${Math.ceil(l)} hour${Math.ceil(l) === 1 ? '' : 's'} of growing left` : `${n}, and the soil is dry. Click to water`; };
function plotGo(a, i) {
  a.fm = a.fm || {}; const p = plotOf(a, i), [x, y] = PLOTS[i]; a.face = x > a.x ? 1 : -1; if (!p) return openPlot(a.id, i); plotGrow(p); const C0 = CROPS[p.c], I = ITEMS[p.c];
  if (plotRipe(p)) { if (!roomFor(a, p.c)) return tell(a, 'Your bag is full'); const n = C0.y + (Math.random() < .2 + a.sk.herbs * .004 ? 1 : 0); delete a.fm[i]; give(a, p.c, n); skillUp(a, 'herbs', C0.sk); gainXp(a, C0.xp); burst(a.zone, x, y - 10, DUST, { n: 14, sp: 50, up: 50, fall: 160 }); qCount(a, 'do', 'crop', 1); emit('reaped', { a, c: p.c, n }); return; }
  if (plotWet(p)) return tell(a, I.n, 'Still wet. Give it a while.'); p.w = G.t + WETH * 60; burst(a.zone, x, y - 16, ICE, { n: 22, sp: 40, up: 30, fall: 190, life: .7 }); fx(a, 'Watered', '#8ad0ff'); snd('get', 1);
}
function openPlot(id, i) {
  closeWin('npc:' + id); openWin('npc:' + id, { ic: 'everdusk', w: 330, h: 330, title: () => 'An empty bed', render: () => { const a = acc(id); if (!a) return ''; return `<p>"Seed's in the box. Leave what it says on the lid." - Dunn</p><div class="shp">${Object.keys(CROPS).map(k => { const c = CROPS[k], low = a.sk.herbs < c.sk; return `<div class="${low ? 'low' : ''}" data-tip="i:${k}:"><i>${itemImg(k)}</i><span><b>${ITEMS[k].n}</b><small>${low ? `Needs Herbalism ${c.sk}` : `Grows in ${c.h} hours`}</small></span><span class="bb">${low ? '' : btn(`Plant <small>for ${cash(c.g)}</small>`, 'plant', `${id}:${i}:${k}`, { dis: a.gold < c.g })}</span></div>`; }).join('')}</div><p class="sm">Things only grow while the soil is wet. Come back and water them.</p>`; } });
}
A.plant = x => { const [id, i, k] = x.split(':'), a = acc(id), c = CROPS[k]; if (!a || !c || plotOf(a, i) || a.gold < c.g || a.sk.herbs < c.sk || a.zone !== GARDEN || dist(a, { x: PLOTS[i][0], y: PLOTS[i][1] }) > 90) return; a.gold -= c.g; (a.fm = a.fm || {})[i] = { c: k, g: 0, w: G.t + WETH * 60, t: G.t }; closeWin('npc:' + id); burst(a.zone, PLOTS[i][0], PLOTS[i][1] - 8, DUST, { n: 12, sp: 40, up: 40, fall: 160 }); emit('planted', { a, c: k }); };
{ const s0 = standAt; standAt = k => { const m = /^plot(\d)$/.exec(k); return m ? { x: PLOTS[m[1]][0], y: PLOTS[m[1]][1] + 14 } : s0(k); }; const r0 = arriveSpot; arriveSpot = (a, id) => { const m = /^plot(\d)$/.exec(id); if (m) return a.bot.on ? 0 : plotGo(a, +m[1]); return r0(a, id); }; }
{ const w0 = whoAt; whoAt = (z, p, v) => { if (z === GARDEN && v && !below(v)) { const i = PLOTS.findIndex(([x, y]) => Math.abs(p.x - x) < 31 && p.y > y - 26 && p.y < y + 13); if (i >= 0) return { k: 'spot', id: 'plot' + i }; } return w0(z, p, v); }; }
const soilPic = (wet, k) => figCache['soil' + wet + k] || (figCache['soil' + wet + k] = (() => { const c = mk(42, 22), g = c.getContext('2d'), r = seeded('soil' + k), D = wet ? ['#2e1c14', '#4a2e1e', '#3c2418', '#5c3c28'] : ['#4a3020', '#7a5436', '#66452c', '#94694a']; rc(g, 1, 0, 40, 22, D[0]); rc(g, 0, 1, 42, 20, D[0]); rc(g, 1, 1, 40, 20, D[2]); for (let y = 0; y < 3; y++) { rc(g, 2, 2 + y * 6, 38, 3, D[1]); rc(g, 2, 2 + y * 6, 38, 1, D[3]); rc(g, 2, 6 + y * 6, 38, 1, D[0]); for (let i = 0; i < 9; i++) rc(g, 2 + Math.floor(r() * 37), 2 + y * 6 + Math.floor(r() * 4), 1 + (r() < .4 ? 1 : 0), 1, D[r() < .5 ? 0 : 3]); } return c; })());
{ const p0 = paintThings; paintThings = (g, a, z, now, vis, L) => {
  p0(g, a, z, now, vis, L); if (a.zone !== GARDEN || below(a) || !vis({ x: 736, y: 750 }, 220)) return;
  PLOTS.forEach(([x, y], i) => { const p = plotOf(a, i); if (p) plotGrow(p); L.push([y - 60, () => { g.imageSmoothingEnabled = false; g.drawImage(soilPic(p && plotWet(p) ? 1 : 0, i), x - 31, y - 21, 63, 33); if (ui.hover[a.id] === 'plot' + i) { g.strokeStyle = 'rgba(255,240,180,.85)'; g.lineWidth = 1.5; g.strokeRect(x - 32, y - 22, 65, 35); } }]);
    if (p) { const s = plotStage(p), k = p.c + s; [[-19, -6], [0, -6], [19, -6], [-19, 7], [0, 7], [19, 7]].forEach(([dx, dy], j) => L.push([y + dy, () => { gnoAt(g, k, x + dx, y + dy + 1, 1.5, j % 2); }])); if (s === 4) L.push([y + 9, () => twinkle(g, x, y - 22, now, i * .4)]); } });
  L.push([700, () => { gnoAt(g, 'wheatS', 592 + 20, 700, 1.5); }]);
}; }
{ const s0 = spotOfGoal; spotOfGoal = (a, id, goal) => goal[0] === 'do' && goal[1] === 'crop' ? { z: GARDEN, x: 736, y: 760 } : s0(a, id, goal); }
DOTXT.crop = 'Beds picked at Dunn\'s';
addQ('garden', 'Six Empty Beds', 'Farmer Dunn', 'fields', 2, [['do', 'crop', 2]], 'My wife kept a kitchen garden, south of the well, just over the road. I can\'t look at it. You could plant something. The seed is still in the box, put a coin or two in when you take some. Water it when the soil goes pale. Pick two beds and tell me what came up.', 'Did it smell like it should? Good. Keep the beds, all six of them. She\'d have liked somebody muddy using them.', { req: 'rats' });
addQ('bread', 'Bread That Answers Back', 'Widow Tarn', 'town', 3, [['get', 'farm_loaf', 3]], 'The baker\'s loaves have gone quiet. I don\'t care for it. Bake me three out of real wheat, from Dunn\'s garden if he\'ll let you, over the fire beside the Ladle. Two sheaves to a loaf.', 'Listen to that crust. There. That\'s a loaf with something to say.', { req: 'garden' });

// ---------- what else is in the water, and on the beasts ----------
const CATCH = { fin: [['perch', .16, 4], ['strand_crab', .1, 12], ['gold_carp', .012, 20]], eel: [['perch', .12, 20], ['bog_puffer', .07, 30], ['gold_carp', .02, 30]], lampf: [['strand_crab', .14, 40], ['moon_angel', .06, 55]] }, JUNK = ['One boot. It isn\'t yours. It is your size.', 'A tin can. Something inside it says "no thank you". You put it back.', 'Somebody else\'s hook.', 'A very small door, with a very small lock.'];
listeners.push((t, d) => {
  const a = d && d.a; if (!a || a.bot.on || a.mir) return;
  if (t === 'gathered') { const k = Object.keys(CATCH).find(k => NODES[k].item === d.item); if (!k) return; const luck = 1 + Math.min(1, (a.strk || 0) * .12) + bon(a, 'luck'); for (const [id, ch, sk] of CATCH[k]) if (a.sk.fishing >= sk && Math.random() < ch * luck && roomFor(a, id)) { give(a, id, 1); if (ITEMS[id].p > 20) banner(a, ITEMS[id].n, 'Not what you were fishing for', ITEMS[id].c); return; } if (Math.random() < .015) sysLine(a, JUNK[Math.floor(Math.random() * JUNK.length)]); }
  if (t === 'kill') { const ty = d.type, beast = (MOBS[ty] || {}).look === 'beast'; if (beast && ty !== 'rat' && Math.random() < .45 && roomFor(a, 'raw_meat')) give(a, 'raw_meat', 1); if (/^(wolf|hound|cinder)$/.test(ty) && Math.random() < .3 && roomFor(a, 'wolf_pelt')) give(a, 'wolf_pelt', 1); if (/^(lurker|walker|swamp)$/.test(ty) && Math.random() < .3 && roomFor(a, 'scale_hide')) give(a, 'scale_hide', 1); }
});

// ---------- the line, from the end of the rod to the float ----------
function fishLine(g, p, n, ph, now, mine) {
  const f = n.x < p.x ? -1 : 1, a = [1, 1, 1.05, 1.05, 1, .8, .55, .8][ph] || 1, tx = p.x + f * (8 + 19 * Math.sin(a)) * 1.5, ty = p.y - (11 + 19 * Math.cos(a)) * 1.5, w = mine ? p.work || 0 : (now / 2600 + p.x) % 1, hot = w > .4 && w < .72, bx = n.x, by = n.y - 1 + Math.sin(now / 420) * 1 + (hot ? 2 + Math.sin(now / 45) * 1.6 : 0), out = Math.min(1, w / .1);
  const X = tx + (bx - tx) * out, Y = ty + (by - ty) * out - Math.sin(out * 3.14) * 14, sag = hot ? 2 : 14; g.strokeStyle = 'rgba(240,248,255,.8)'; g.lineWidth = .9; g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo((tx + X) / 2, (ty + Y) / 2 + sag, X, Y - 3); g.stroke();
  rc(g, X - 2.2, Y - 4.5, 4.5, 3, '#e0503a'); rc(g, X - 2.2, Y - 1.5, 4.5, 2.2, '#fff4e0'); if (out >= 1) { g.strokeStyle = `rgba(230,248,255,${hot ? .9 : .45})`; g.lineWidth = 1; g.beginPath(); g.ellipse(bx, by + 1, 6 + (now / (hot ? 40 : 160)) % 9, 2.6 + (now / (hot ? 90 : 360)) % 4, 0, 0, 7); g.stroke(); }
}
