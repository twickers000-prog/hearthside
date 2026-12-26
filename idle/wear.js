// Idle Hands - what you wear shows: clothes, cloaks, helmets and weapons on everybody. Also bags on the belt, worn-out gear and mending it.

// ---------- bags, rings ----------
{ const a0 = art; art = (k, c) => a0(k === 'q' ? 'r' : k === 'bg' || BAGK.includes(k) ? 'bag' : k, c); }
const bagRow = (a, id) => `<div class="bgs"><span>Bags</span><span class="cell2 fix" data-tip="t:Backpack:16 boxes. You always have this one."><img class="px" alt="" src="${art('bag', '#8a6a48')}"></span>${BAGK.map(k => { const g = a.gear[k]; return `<button class="cell2 slot r${g ? g.r : 0}" data-s="gear:${id}:${k}" ${g ? `data-tip="g:${id}:${uid(g)}"` : 'title="Room for a bag. Drag one here, or click it in your bag."'} data-a="strip" data-x="${id}:${k}" aria-label="Bag">${g ? gearImg(g) : `<img class="px ghosted" alt="" src="${art('bag', '#5a6470')}">`}</button>`; }).join('')}</div>`;
A.bagup = x => { const a = acc(x); if (a.gold < 120 || bagCount(a) >= bagCap(a)) return; a.gold -= 120; const g = { n: 'Canvas Satchel', slot: 'bg', pow: 4, r: 0, lv: 1 }; uid(g); if (BAGK.some(k => !a.gear[k])) equip(a, g); else pack(a).push(g); clink(); };
// The two bags you used to buy are real ones now, already hung up.
{ const l0 = loadGame; loadGame = o => { l0(o); for (const a of G.accs.flatMap(charsOf)) if (a.bagLv) { const L = a.bagLv > 1 ? [['Canvas Satchel', 4], ['Smuggler\'s Pack', 8]] : [['Canvas Satchel', 4]]; L.forEach(([n, pow]) => { const k = BAGK.find(k => !a.gear[k]), g = { n, slot: 'bg', pow, r: 0, lv: 1 }; uid(g); if (k) a.gear[k] = g; }); a.bagLv = 0; } }; }

// ---------- wear and mending ----------
const wornNote = a => { const L = WEARS.filter(k => a.gear[k] && (a.gear[k].wd || 0) >= 50), B = L.filter(k => broke(a.gear[k])); return L.length ? `<p class="${B.length ? 'bad' : 'warn'}">${B.length ? `Broken: ${B.map(k => esc(a.gear[k].n)).join(', ')}. ` : 'Some of this is getting worn. '}Any smith can mend it for ${gld(fixAll(a))}.</p>` : ''; };
const fixRow = (a, id) => { const c = fixAll(a), W = WEARS.filter(k => fixCost(a.gear[k])); return `<div class="card row"><span class="sp"><b>Repairs</b><br><small>${c ? `${W.length} thing${W.length > 1 ? 's' : ''} you're wearing could use some work.` : 'Everything you\'re wearing is in good shape.'}</small></span>${c ? btn(`Repair all <small>for ${cash(c)}</small>`, 'fixall', id, { cls: 'pri', dis: a.gold < c }) : ''}</div>`; };
A.fixall = id => { const a = acc(id), c = repair(a); if (c) { say1(a, 'Everything is mended', `That was ${cash(c)}.`); [0, .16, .34].forEach(d => beep(1900, .05, 'square', .05, d)); } };
listeners.push((k, x) => { if (k === 'broke' && !x.a.bot.on) tell(x.a, `${x.g.n} is broken`, 'It does nothing until a smith mends it. The Forge in Lowmere does repairs.', 'bad'); if (k === 'worndown' && !x.a.bot.on && !(ui.wdT > performance.now())) { ui.wdT = performance.now() + 60000; tell(x.a, `${x.g.n} is nearly worn out`, 'Any smith can mend it.'); } });
{ const h0 = hurtAcc; hurtAcc = (t, x) => { h0(t, x); if (t.gear && t.bot && Math.random() < .3) wearDown(t, ['a', 'h', 's', 'k', 'g', 'e', 'l', 'b', 'a'][Math.floor(Math.random() * 9)], .5); }; }

// ---------- how it looks ----------
// What you wear is drawn from its picture in the bag: the same colors, the same kind of thing, and the weapon in your hand is that very picture.
const GEARC = { s: 1, g: 1, e: 1, l: 1, k: 1 }, icoC = {}, toneMemo = {};
// The picture of a piece as a small canvas. The address is short enough to keep with somebody's looks: "row,column,tint", or "#x,y,size" on the other sheet.
const icoOf = g => { const b = bladeOf(g); if (b) return `#${b[0] % 6 * 32},${Math.floor(b[0] / 6) * 32},32`; const k = g.made ? null : kyrOf(g); if (k) return `#${k[0]},${k[1]},16`; const d = dkOf(g); return d ? d.join() : ''; };
const icoCv = s => { if (icoC[s]) return icoC[s]; if (!PX.on || !s) return null; if (s[0] === '#') { if (!PX.img6) return null; const [x, y, z] = s.slice(1).split(',').map(Number), n = z === 32 ? 24 : 16, c = mk(n, n), q = c.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(PX.img6, x, y, z, z, 0, 0, n, n); return icoC[s] = c; } const [r, c, t] = s.split(','); return icoC[s] = dkCv(+r, +c, t); };
// The two colors there is most of in a picture.
function tones(g) {
  const k = g.n + g.r + (g.made || ''); if (toneMemo[k]) return toneMemo[k]; if (GEARC[g.slot]) { const c = g.made && ITEMS[g.made] ? ITEMS[g.made].c : RARC[g.r || 0]; return toneMemo[k] = [c, shade(c, .7)]; }
  const cv = icoCv(icoOf(g)); if (!cv) return ['#9a8a6a', '#6a5a48']; const D = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, B = {};
  for (let i = 0; i < D.length; i += 4) { if (D[i + 3] < 128) continue; const [r, w, b] = [D[i], D[i + 1], D[i + 2]], hi = Math.max(r, w, b), lo = Math.min(r, w, b), L = (hi + lo) / 510; if (L < .15) continue; const S = hi - lo, h = S < 34 || S / hi < .2 ? 'g' : Math.floor((hi === r ? ((w - b) / S + 6) % 6 : hi === w ? (b - r) / S + 2 : (r - w) / S + 4) * 1.5 + .4) % 9, q = B[h] = B[h] || []; q.push([L, r, w, b]); }
  const T = Object.values(B).sort((p, q) => q.length - p.length).slice(0, 2).map(q => { q.sort((x, y) => x[0] - y[0]); const m = q.slice(Math.floor(q.length * .55), Math.floor(q.length * .95) + 1), v = i => Math.round(m.reduce((s, x) => s + x[i], 0) / m.length); return '#' + [1, 2, 3].map(i => v(i).toString(16).padStart(2, '0')).join(''); });
  return toneMemo[k] = [T[0] || '#9a8a6a', T[1] || shade(T[0] || '#9a8a6a', .7)];
}
const toneOf = g => tones(g)[0], HATD = { '12,0': 'hood', '12,1': 'helm', '12,2': 'witch', '12,3': 'feather' }, BODYD = { '13,0': 'tunic', '13,1': 'plate', '13,2': 'cloak', '13,3': 'cloak' };
const ARMS = [[/pike|lance|spear|trident|fork/i, 'pike'], [/cleaver|hatchet|axe/i, 'axe'], [/hook|sickle/i, 'sickle'], [/hammer|maul/i, 'hammer'], [/dagger|knife|knives/i, 'dagger'], [/sword|blade|saber|edge/i, 'sword']], ARMC = ['#b4bccb', '#8ed08a', '#74aef4', '#bd86f4', '#ffae48'];
const wornBits = (G1, cls) => {
  const { a, h, s, k, g, l, b, w } = G1, robe = cls === 'hexer' || cls === 'mender', key = q => icoOf(q).split(',').slice(0, 2).join(), x = { o: robe ? 'robe' : 'tunic', c: '#a89878', hat: '', m: 0, t: l ? shade(toneOf(l), .92) : '#54422c', d: '#d8ccb0', w: 0 };
  if (a) { const [p, q] = tones(a), o = BODYD[key(a)] || 'tunic'; x.c = p; x.d = q; x.o = o === 'plate' ? 'plate' : robe ? 'robe' : o; if (o === 'plate') { x.mc = p; x.m = 2; x.c = shade(p, .7); } if (x.o === 'cloak') { x.d = p; x.c = shade(p, .62); } }
  if (h) { x.hat = HATD[key(h)] || (icoOf(h)[0] === '#' ? 'visor' : 'hood'); x.hc = toneOf(h); }
  if (s) { x.sp = toneOf(s); if (s.r > 1) x.spr = 1; } if (k) x.cp = toneOf(k); if (g) x.gv = toneOf(g); if (b) x.bt = toneOf(b);
  if (w) { const i = icoOf(w); x.wk = /Bow$/.test(String(w.n).split(' of ')[0]) || w.made === 'bow' ? 'bow' : (ARMS.find(([r]) => r.test(w.n)) || [0, 'sword'])[1]; x.wc = ARMC[w.r] || ARMC[0]; if (x.wk !== 'bow' && i) x.wi = i; if (cls === 'poacher') x.bow = 1; } else x.wk = '';
  return x;
};
const wearMemo = new Map(), wornSig = G1 => { let s = ''; for (const k of ['a', 'h', 's', 'k', 'g', 'l', 'b', 'w']) { const g = G1[k]; s += g ? g.n + g.r + (g.made || '') + '|' : '-|'; } return s; };
// Yours and real people's: the face stays as you picked it, the rest is whatever is on.
function wornLook(p, cls, nm) {
  const n = p.mug || p.ch || p.id || 0, k = cls + n % 12 + '~' + n % 2 + wornSig(p.gear || {}); let q = wearMemo.get(k); if (q) return q; if (wearMemo.size > 400) wearMemo.clear();
  q = lookOf('face' + n % 12, { s: SKIN[n * 7 % 4], k: HAIR[n * 7 % 6], b: '', ...wornBits(p.gear || {}, cls) }); wearMemo.set(k, q); return q;
}
// Everybody else wears exactly what you see when you inspect them.
const kitLook = {};
function npcLook(n, cls) { const p = G.ppl[n]; if (!p || !LIVES[n]) return advLook(n, cls, 0); const k = n + Math.floor(p.lv / 3) + Object.values(p.won || {}).map(g => g.n).join(); return kitLook[k] || (kitLook[k] = lookOf(n, wornBits(Object.fromEntries(kitOf(n).map(g => [g.slot, { ...g, n: String(g.n) }])), cls))); }

// ---------- looking somebody over ----------
const DOLL = ['hska', 'gelb', 'wcrqtu'], dollOf = (slot, fig) => `<div class="doll d13"><div>${[...DOLL[0]].map(slot).join('')}</div><img class="fig" alt="" src="${fig}"><div>${[...DOLL[1]].map(slot).join('')}</div><div class="drw">${[...DOLL[2]].map(slot).join('')}</div></div>`;
const seeSlot = (K, key) => k => { const g = K[k]; return g ? `<span class="cell2 slot r${g.r}" data-tip="v:${key}:${k}">${gearImg(g)}</span>` : `<span class="cell2 slot r0" title="${SLOT_ALL[k]}: nothing"><img class="px ghosted" alt="" src="${art(k, '#5a6470')}"></span>`; };
const seeKit = (key) => { if (key[0] === '#') { const c = ghostOf(key.slice(1)); return c ? c.gear : {}; } return Object.fromEntries(kitOf(key).map(g => [g.slot, g])); };
const ghostOf = n => typeof MP !== 'undefined' && [...MP.ghosts.values()].find(g => g.name === n);
{ const t0 = tipHtml; tipHtml = x => { const m = /^v:(.+):(\w+)$/.exec(x); if (m) { const g = seeKit(m[1])[m[2]]; return g ? gearTip(null, { r: 0, ...g, n: String(g.n) }).replace(/<br>Shop pays[\s\S]*$/, '') : ''; } const t = /^t:([^:]+):(.+)$/.exec(x); return t ? `<b>${t[1]}</b><br>${t[2]}` : t0(x); }; }
const seeStats = (lv, cls, K) => { const p = Object.values(K).filter(Boolean), s = w => Math.round(p.reduce((v, g) => v + (w[g.slot] !== undefined ? g.pow * w[g.slot] : 0), 0)); return `<table><tr><td>Weapon</td><td class="r">${K.w ? '+' + K.w.pow : 'none'}</td><td>Armor</td><td class="r">${s(WARM)}</td></tr></table>`; };
openInspect = (id, n) => openWin('insp:' + id, { w: 300, title: () => n, render: () => {
  const p = G.ppl[n], q = LIVES[n], real = !q && ghostOf(n); if (!q && !real) return '<p>They\'ve gone.</p>'; const cls = q ? q.cls : real.cls, lv = q ? p.lv : real.lvl, key = q ? n : '#' + n, K = seeKit(key), g = q && guildOf(n);
  return `<p class="mid">Level ${lv} ${CLASSES[cls].n}${g ? `<br><small>&lt;${esc(g)}&gt;</small>` : ''}</p>${dollOf(seeSlot(K, key), q ? facePic(n, cls) : figure({ ...real, gear: K }))}${seeStats(lv, cls, K)}${q ? `<p class="sm">Sandpit rating ${ratingOf(n)}. ${p.rel >= 20 ? `Away from here: ${q.job}.` : ''}</p>` : ''}`;
} });
