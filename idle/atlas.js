// Idle Hands - the world map you can walk by, the benches in Lowmere, and painted ability icons.

// ---------- walking anywhere ----------
function walkFar(a, t) {
  if (a.bot.on) { botHas(a); return false; } if (a.dead > 0) return false; if (!zoneOpen(t.z)) { tell(a, ZONES[t.z].n, 'Opens in a later patch.'); return false; }
  if (t.z !== a.zone && !route(a.zone, t.z)) { tell(a, ZONES[t.z].n, 'There is no open road there yet.'); return false; } a.crafting = null; a.craftQ = 0; a.order = null; a.wait = 0; a.trip = t; return true;
}
// What is at this point of a zone: a building, a person, a dungeon door, or just ground.
function tripAt(z, p) {
  const s = spotAt(z, p) || bldAt(z, p); if (s) return { z, spot: s, n: TOWN_SPOTS[s].n }; const who = Object.keys(GIVERS).filter(n => GIVERS[n][0] === z).find(n => dist(onMap(giverPos(n), z), p) < 60); if (who) return { z, who, n: who };
  const d = ZONES[z].dungeon; if (d && Math.abs(p.x - DX) < 80 && p.y < DY + 50) return { z: d, x: 90, y: RY, n: ZONES[d].n }; return { z, x: p.x, y: p.y, n: ZONES[z].n };
}

const mapPoint = (cv, e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
document.addEventListener('click', e => {
  if (!G || ui.skip || !e.target.closest) return; const mm = e.target.closest('.g-mm canvas');
  if (mm && mm._v) { const w = Object.values(wins).find(w => w.G && w.G.mc === mm), a = w && acc(w.key.slice(3)); if (!a || !a.online) return; const [u, v] = mapPoint(mm, e), V = mm._v, p = { x: V.x0 + u * mm.width / V.s, y: V.y0 + v * mm.height / V.s }; if (walkFar(a, tripAt(a.zone, p))) beep(620, .05, 'triangle', .07); }
});
A.stopwalk = x => { const a = acc(x); a.trip = null; a.order = null; };

// ---------- shops that are only shops, benches you make things at ----------
Object.assign(BLD, {
  forge: ['forge', 'Forge', 'Sells ore and bars', ['bar', '#7f8da3']], shop: ['shop', 'Timber Yard', 'Sells wood and hides', ['plank', '#d0a068']], kitchen: ['kitchen', 'The Dented Ladle', 'A hot meal, groceries and gossip', ['pie', '#c88a4a']],
  anvil: ['anvil', 'Anvil', 'Smithing: bars, weapons and metal tools', ['bar', '#c0c8d8']], bench: ['bench', 'Workbench', 'Carpentry: planks, rods and staves', ['log', '#c89a60']], rack: ['rack', 'Tanning Rack', 'Leatherworking', ['hide', '#a5815c']], cook: ['cook', 'Cooking Fire', 'Cooking', ['fish', '#e0b070']], alch: ['alch', 'Alchemy Table', 'Potions and elixirs', ['potion', '#8a6ad8']],
});
const SUPPLY = { forge: ['tin_ore', 'tin_bar', 'iron_ore'], shop: ['alder', 'ironbark', 'rough_hide', 'boar_hide'], kitchen: ['fried_fin', 'farm_loaf', 'steak_dinner', 'farm_stew', 'silverfin', 'feverleaf', 'ghostcap'] };
const supplyLeft = k => { if (!G.stk || G.stk.d !== dayNo()) G.stk = { d: dayNo(), n: {} }; return 15 - (G.stk.n[k] || 0); }, supplyPrice = (k, n) => Math.ceil(Math.max(priceOf(k), ITEMS[k].p) * 1.45 * n);
const shelves = k => `<div class="shp">${SUPPLY[k].filter(i => ITEMS[i]).map(i => { const l = supplyLeft(i), n = Math.min(5, l); return `<div class="${l ? '' : 'low'}" data-tip="i:${i}:"><i>${itemImg(i)}</i><span><b>${ITEMS[i].n}</b><small>${l ? `${l} left` : 'sold out'}</small></span><span class="bb">${l ? btn(`1 <small>for ${cash(supplyPrice(i, 1))}</small>`, 'supbuy', `${i}:1`, { dis: onMe() < supplyPrice(i, 1) }) + (n > 1 ? btn(`${n} <small>for ${cash(supplyPrice(i, n))}</small>`, 'supbuy', `${i}:${n}`, { dis: onMe() < supplyPrice(i, n) }) : '') : ''}</span></div>`; }).join('')}</div><p class="sm">Dearer than the Auction Hall. New stock every morning.</p>`;
const beside = k => brWho ? btn('Use the anvil', 'branch', acc0brId() + ':anvil') : ({ forge: 'The anvil is over by the furnace. Anyone can use it.', shop: 'The workbench is on the right and the tanning rack is on the left. Anyone can use them.', kitchen: 'The cooking fire is on the left. Anyone can use it.' })[k];
// The landlord knows which roads the Game Masters have been walking.
function gossip() {
  const L = Object.keys(WPOS).filter(z => z !== 'town' && zoneOpen(z)).sort((p, q) => watchOf(q) - watchOf(p)), hot = L.filter(z => watchOf(z) >= 25), cold = L.filter(z => watchOf(z) < 10); return hot.length ? `"Two people in very clean robes were asking questions in ${ZONES[hot[0]].n}. They wouldn't say what about.${cold.length ? ` Nobody's been near ${ZONES[cold[dayNo() % cold.length]].n} in days.` : ''}"` : '"Quiet out there. Nobody in a clean robe for miles. Eat your pie."';
}
const benchRoom = (k, p) => [340, (a, id) => bHead(k) + bench(a, id, [p])];
Object.assign(ROOMS, {
  forge: [330, () => bHead('forge') + shelves('forge') + `<p>${beside('forge')}</p>`], shop: [330, () => bHead('shop') + shelves('shop') + `<p>${beside('shop')}</p>`],
  kitchen: [330, (a, id) => bHead('kitchen') + `<div class="card"><p>${gossip()}</p><div class="row">${btn(`Hot meal, ${cash(4)}`, 'meal', id, { cls: 'pri', dis: a.gold < 4 || a.hp >= maxHp(a) })}<span class="sm">${a.hp >= maxHp(a) ? 'You aren\'t hurt.' : 'Heals you completely.'}</span></div></div>` + shelves('kitchen') + `<p>${beside('kitchen')}</p>`],
  anvil: benchRoom('anvil', 'smith'), bench: benchRoom('bench', 'carp'), rack: benchRoom('rack', 'leather'), cook: benchRoom('cook', 'cook'), alch: benchRoom('alch', 'alch'),
});
Object.assign(A, {
  supbuy: x => { const [k, n] = x.split(':'), c = supplyPrice(k, +n); const a = hand(); if (!a || supplyLeft(k) < +n || a.gold < c) return; if (!spaceFor(a, k)) return tell(a, 'Your bag is full'); a.gold -= c; G.stk.n[k] = (G.stk.n[k] || 0) + +n; getItem(a, k, +n); beep(1040, .07, 'triangle', .1); },
  meal: x => { const a = acc(x); if (a.gold < 4) return; a.gold -= 4; a.hp = maxHp(a); beep(300, .1, 'triangle', .1); },
});
const DIRS = [['People', ['vault', 'ah', 'forge', 'shop', 'kitchen', 'store', 'stable', 'post', 'board']], ['Make things', ['anvil', 'bench', 'rack', 'cook', 'alch']]];

// ---------- painted ability icons ----------
function painted(name, bg, draw) {
  const k = 'ab9_' + name; if (iconCache[k]) return iconCache[k]; const c = mk(128, 128), g = c.getContext('2d'); g.scale(2, 2); const r = g.createRadialGradient(26, 22, 4, 32, 34, 44); r.addColorStop(0, bg[0]); r.addColorStop(.6, bg[1]); r.addColorStop(1, bg[2]); g.fillStyle = r; g.fillRect(0, 0, 64, 64); g.lineJoin = g.lineCap = 'round';
  const q = { g, glow: (x, y, R, c, a = 1) => { const r = g.createRadialGradient(x, y, 0, x, y, R); r.addColorStop(0, c); r.addColorStop(1, 'rgba(0,0,0,0)'); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.fillStyle = r; g.fillRect(x - R, y - R, R * 2, R * 2); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; },
    path: (d, f, s, w = 3) => { const p = new Path2D(d); if (s) { g.strokeStyle = s; g.lineWidth = w; g.stroke(p); } if (f) { g.fillStyle = f; g.fill(p); } }, line: (d, s, w) => { g.strokeStyle = s; g.lineWidth = w; g.stroke(new Path2D(d)); }, lin: (x0, y0, x1, y1, ...C) => { const l = g.createLinearGradient(x0, y0, x1, y1); C.forEach((c, i) => l.addColorStop(i / (C.length - 1), c)); return l; } };
  draw(q); const o = mk(40, 40), z = o.getContext('2d'); z.imageSmoothingQuality = 'high'; z.drawImage(c, 0, 0, 40, 40); z.strokeStyle = 'rgba(0,0,0,.8)'; z.lineWidth = 2; z.strokeRect(0, 0, 40, 40); z.fillStyle = 'rgba(255,255,255,.22)'; z.fillRect(1, 1, 38, 1); z.fillRect(1, 1, 1, 38); return iconCache[k] = o.toDataURL();
}
const FLAME = (x, y, s) => `M${x} ${y - 22 * s}C${x + 5 * s} ${y - 14 * s} ${x + 11 * s} ${y - 10 * s} ${x + 9 * s} ${y - 2 * s}C${x + 7 * s} ${y + 5 * s} ${x - 7 * s} ${y + 5 * s} ${x - 9 * s} ${y - 2 * s}C${x - 10 * s} ${y - 8 * s} ${x - 4 * s} ${y - 10 * s} ${x} ${y - 22 * s}Z`;
const flame = (q, x, y, s) => { q.path(FLAME(x, y, s), q.lin(x, y - 22 * s, x, y + 4 * s, '#ffb52e', '#ff5a1a', '#c4260e'), '#4a0c04', 2); q.path(FLAME(x, y + 1 * s, s * .55), q.lin(x, y - 12 * s, x, y + 3 * s, '#fff6c8', '#ffd24a')); };
const ABART = {
  Brace: [['#7fa6cc', '#2f4d74', '#0c1626'], q => { q.glow(32, 30, 30, '#bfe0ff', .5); q.path('M32 7L53 14C54 34 47 48 32 58C17 48 10 34 11 14Z', q.lin(10, 8, 54, 56, '#ffe9a8', '#c8902a', '#6a4010'), '#140c04', 4); q.path('M32 13L47 18C48 33 42 43 32 51C22 43 16 33 17 18Z', q.lin(17, 12, 47, 50, '#8fb8e0', '#3a608e', '#1c3252')); q.path('M32 13L47 18C48 33 42 43 32 51Z', 'rgba(0,0,0,.22)'); q.line('M22 28L32 20L42 28M23 38L32 30L41 38', '#fff2c0', 4); }],
  Shove: [['#d88a4a', '#7a3a1a', '#1e0c06'], q => { q.path('M44 4L47 18L60 12L52 24L63 31L50 33L55 47L43 38L36 50L35 36L22 38L33 28L26 16L39 21Z', q.lin(30, 6, 56, 46, '#fff8d8', '#ffd24a', '#ff8a1e'), '#3a1204', 3); q.line('M4 60L36 30', '#1a0c06', 11); q.line('M4 60L36 30', '#8a5a34', 7); q.line('M5 57L34 30', '#d09a64', 2); q.path('M28 26L46 20L42 38L34 38Z', q.lin(28, 20, 44, 38, '#f4f8ff', '#8a98ac', '#4a5668'), '#120c0c', 3); }],
  Rally: [['#ffd77a', '#a8501c', '#2c0e06'], q => { q.g.globalAlpha = .4; for (let i = 0; i < 9; i++) { const t = i * Math.PI / 4.5; q.path(`M32 30L${32 + Math.cos(t) * 60} ${30 + Math.sin(t) * 60}L${32 + Math.cos(t + .3) * 60} ${30 + Math.sin(t + .3) * 60}Z`, '#fff0a0'); } q.g.globalAlpha = 1; q.line('M18 4L18 62', '#1a0c06', 7); q.line('M18 4L18 62', '#c89a5a', 4); q.path('M20 8C32 2 40 16 58 9L53 23L58 38C42 45 34 30 20 38Z', q.lin(20, 6, 54, 40, '#ff6a4a', '#c8241e', '#7a0e12'), '#200406', 3); q.path('M38 13L41 20L48 20L42 25L45 32L38 28L31 32L34 25L28 20L35 20Z', '#ffe08a'); q.path('M18 0L22 6L18 11L14 6Z', '#ffe9a8', '#1a0c06', 2); }],
  'Withering Bolt': [['#9a5ae0', '#45207a', '#10061f'], q => { q.glow(44, 18, 30, '#d08aff', .9); q.path('M6 60L22 40L15 37L32 23L26 19L46 6L38 22L46 25L27 40L34 44Z', q.lin(6, 60, 46, 6, '#6a1ec0', '#c47aff', '#ffffff'), '#1a0430', 3); q.path('M36 14A10 10 0 1 1 55 20L53 28L42 28L40 21Z', '#e8dcf8', '#1a0430', 2.5); q.path('M42 14L46 15L44 19Z', '#3a0a60'); q.path('M49 15L53 14L51 19Z', '#3a0a60'); q.line('M45 25L45 28M49 25L49 28', '#3a0a60', 1.4); }],
  'Cinder Ring': [['#7a2a12', '#3a0e08', '#0c0302'], q => { q.glow(32, 36, 30, '#ff7a1e', .8); q.g.save(); q.g.translate(32, 42); q.g.scale(1, .5); q.g.beginPath(); q.g.arc(0, 0, 22, 0, 7); q.g.strokeStyle = '#ffce4a'; q.g.lineWidth = 7; q.g.stroke(); q.g.strokeStyle = '#fff6c8'; q.g.lineWidth = 2; q.g.stroke(); q.g.restore(); [[32, 30, .7], [15, 36, .85], [49, 36, .85], [22, 50, 1.05], [43, 50, 1.05], [32, 56, 1.15]].forEach(f => flame(q, ...f)); }],
  'Step Aside': [['#5a8ac0', '#2a3a70', '#080a1c'], q => { const M = x => `M${x} 14A7 7 0 1 1 ${x + 8} 26L${x + 14} 34L${x + 10} 48L${x + 14} 60L${x + 6} 60L${x} 49L${x - 6} 60L${x - 13} 60L${x - 5} 45L${x - 6} 34Z`; q.g.globalAlpha = .25; q.path(M(14), '#8ae0ff'); q.g.globalAlpha = .5; q.path(M(26), '#a0e8ff'); q.g.globalAlpha = 1; q.glow(42, 32, 24, '#9ae8ff', .6); q.path(M(41), q.lin(30, 8, 54, 60, '#ffffff', '#9ad8ff', '#4a78c8'), '#081230', 3); q.line('M3 22L16 22M1 36L13 36M4 50L15 50', '#c8f4ff', 2.5); }],
  Kindle: [['#ffd98a', '#a86a1e', '#2a1404'], q => { q.glow(32, 24, 32, '#fff0a0', 1); q.path('M25 36L39 36L40 54L24 54Z', q.lin(24, 36, 40, 36, '#fff8e8', '#e8d4a8', '#a88a58'), '#2a1404', 3); q.path('M36 36L40 36L40 47C38 47 38 42 36 42Z', '#fffdf2'); q.path('M14 54C22 50 42 50 50 54L46 61L18 61Z', q.lin(14, 50, 14, 62, '#ffd76a', '#a8701e'), '#2a1404', 3); q.line('M32 36L32 31', '#3a2410', 2.4); flame(q, 32, 29, 1.05); q.line('M10 20L15 20M12.5 17.5L12.5 22.5M50 12L56 12M53 9L53 15', '#ffffff', 2); }],
  Scald: [['#c86a3a', '#5a2414', '#160604'], q => { q.path('M8 20L40 8L48 28L20 40Z', q.lin(10, 10, 44, 38, '#a8b0bc', '#5a626e', '#2c3038'), '#0c0808', 3); q.line('M9 21L40 9', '#e0e6ee', 3.5); q.line('M44 14C56 10 60 20 51 25', '#0c0808', 6); q.line('M44 14C56 10 60 20 51 25', '#8a929e', 3); q.path('M8 20C4 28 6 40 9 58L25 58C20 46 20 36 21 32Z', q.lin(6, 20, 20, 58, '#fff0a0', '#ffae2a', '#e85a12'), '#3a0e04', 2.5); q.path('M4 60C8 48 26 48 38 60Z', '#ffc23a', '#3a0e04', 2.5); [[36, 46, 3.4], [45, 52, 2.6], [30, 41, 2.2], [53, 44, 2]].forEach(([x, y, r]) => { q.g.beginPath(); q.g.arc(x, y, r, 0, 7); q.g.fillStyle = '#ffd24a'; q.g.fill(); q.g.strokeStyle = '#7a2408'; q.g.lineWidth = 1.2; q.g.stroke(); }); }],
  'Long Light': [['#8fd8b0', '#2c6a58', '#061c18'], q => { q.g.globalAlpha = .55; q.path('M32 30L-6 62L22 66Z', '#fff4b0'); q.path('M32 30L70 62L42 66Z', '#fff4b0'); q.path('M32 30L20 -6L44 -6Z', '#fff4b0'); q.g.globalAlpha = 1; q.glow(32, 32, 34, '#fff0a0', .9); q.line('M24 12C24 2 40 2 40 12', '#0a1a14', 6); q.line('M24 12C24 2 40 2 40 12', '#d8a83a', 3); q.path('M21 13L43 13L47 20L17 20Z', q.lin(17, 12, 47, 20, '#ffe9a8', '#b07a1e'), '#0a1a14', 3); q.path('M20 20L44 20L42 46L22 46Z', q.lin(20, 20, 44, 46, '#fffbe0', '#ffe07a', '#ffb52e'), '#0a1a14', 3); q.line('M28 20L28.5 46M36 20L35.5 46', '#8a5a14', 1.8); q.path('M17 46L47 46L44 54L20 54Z', q.lin(17, 46, 47, 54, '#ffe9a8', '#a8701a'), '#0a1a14', 3); flame(q, 32, 41, .6); }],
};
for (const c in CLASSES) Object.defineProperty(ABICON, c, { configurable: true, enumerable: true, get: () => SPELLS[c].map(s => s.n).map(n => painted(n.replace(/ /g, '_'), ...ABART[n])) });
