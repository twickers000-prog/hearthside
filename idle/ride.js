// Idle Hands - horses: how they look, the stable that sells them, and the spell that brings yours back. Drawn a pixel at a time, to stand next to the people.

// ---------- the horse ----------
// [name, how fast (1 to 3), price, coat light to dark, mane, how it's told apart, the level you need]
const STEEDS = {
  mule: ['Old Mule', 1, 300, ['#b09a80', '#8e7860', '#6c5a48', '#4c3e34'], '#3c3028', { ear: 1 }, 8],
  mare: ['Chestnut Mare', 1, 450, ['#d08a50', '#aa6434', '#824624', '#5a2e18'], '#4a2414', { sock: 1 }, 10],
  grey: ['Dapple Gelding', 2, 2500, ['#e6e8ee', '#bcc2d0', '#8e96a8', '#626a80'], '#5a6078', { dap: 1 }, 18],
  black: ['Marsh Strider', 2, 2500, ['#6a6a80', '#46465a', '#30303f', '#1e1e2a'], '#14141c', { blaze: 1 }, 20],
  gold: ['Lamplighter\'s Palomino', 2, 5200, ['#ffe0a0', '#e8b860', '#c08e3c', '#8a6026'], '#fff4d8', { sock: 1, blaze: 1 }, 24],
  war: ['Lowmere Charger', 3, 8200, ['#c08858', '#96603a', '#6e4228', '#4a2a1a'], '#2c1c18', { blaze: 1, arm: ['#3a5aa8', '#c4ccd8'] }, 26],
  ember: ['Ninthborn Destrier', 3, 14000, ['#5a5058', '#3c343c', '#282228', '#181418'], '#141014', { arm: ['#9a2f34', '#5a5262'] }, 29],
  sun: ['Sunglass Courser', 3, 22000, ['#ffffff', '#e4e6ee', '#b8bccc', '#8a90a8'], '#e8d8b0', { arm: ['#f0e4c8', '#f0c040'], exp: 1 }, 36],
  ghost: ['The Pale Horse', 2, 0, ['#f4fbff', '#c8e4f4', '#94b8d8', '#6a86b4'], '#8ae0ff', { glow: 1 }],
};
const HW = 48, HH = 40, horseC = {};
// f: 0 stands still, 1 to 8 a gallop. tack: 1 saddled.
function horse(kind, f, tack) {
  const key = kind + f + (tack ? 't' : ''); if (horseC[key]) return horseC[key]; const [, , , C, M, O] = STEEDS[kind], c = mk(HW, HH), g = c.getContext('2d'), P = new Map(), put = (x, y, k) => { if (x >= 0 && y >= 0 && x < HW && y < HH) P.set(y * HW + x, k); };
  const run = f > 0, a = (f - 1) / 8 * 6.283, bob = run ? Math.round(Math.sin(a * 2) * 1.2) : 0, B = 21 + bob;
  const area = (inside, col) => { for (let y = 0; y < HH; y++) for (let x = 0; x < HW; x++) if (inside(x + .5, y + .5)) put(x, y, col(x, y)); }, limb = (x0, y0, x1, y1, r0, r1, col) => area((x, y) => { const dx = x1 - x0, dy = y1 - y0, t = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) < r0 + (r1 - r0) * t; }, col);
  const leg = (x, ph, far) => { const s = run ? Math.sin(a + ph) : 0, l = run ? Math.max(0, Math.cos(a + ph)) : 0, kx = x + s * 4, ky = B + 9 - l * 1.5, fx = x + s * 7 - l * 2.5, fy = 37 - l * 4, k = far ? 3 : 2; limb(x, B + 2, kx, ky, 2.7, 1.8, () => C[k]); limb(kx, ky, fx, fy, 1.7, 1.3, (px, py) => py > fy - 4 && O.sock ? '#f4ecdc' : C[k]); for (let i = -1; i < 2; i++) put(Math.round(fx + i), Math.round(fy) + 1, '#241a1c'); };
  // tail, far legs, body, neck, head, near legs
  const tw = run ? 4 : 0; limb(9, B - 4, 5 - tw * .5, B + 1 - tw * .4, 1.8, 2.2, () => M); limb(5 - tw * .5, B + 1 - tw * .4, 4 - tw, B + 8 - tw, 2.2, 1.1, (x, y) => (x + y) % 3 ? M : shade(M, .8)); leg(12, 2.2, 1); leg(28, 5.2, 1);
  area((x, y) => ((x - 19.5) / 12) ** 2 + ((y - B) / 6.4) ** 2 < 1 || Math.hypot(x - 12, y - B + 1) < 6 || Math.hypot(x - 28, y - B) < 5.8, (x, y) => { const v = y - B; if (O.dap && (x * 7 + y * 13) % 11 < 2 && v < 3) return C[0]; return v < -4 ? C[0] : v < 1 ? C[1] : v < 4 ? C[2] : C[3]; });
  const nx = run ? 1.5 : 0, hy = 7 + bob + (run ? 2 : 0); limb(29, B - 3, 35 + nx, hy + 3, 5, 3.1, (x, y) => x + y * .5 > 43 ? C[0] : x > 30 ? C[1] : C[2]); limb(35.5 + nx, hy + 1, 41 + nx, hy + 6, 3.2, 2.1, (x, y) => O.blaze && y < hy + 3 + (x - 36 - nx) * .5 && x > 36 + nx ? '#f8f4ea' : y < hy + 2 ? C[0] : y < hy + 5 ? C[1] : C[2]);
  const E = O.ear ? 6 : 3; for (let i = 0; i < E; i++) { put(34 + Math.round(nx) - (i >> 1), hy - 2 - i, C[1]); put(35 + Math.round(nx) - (i >> 1), hy - 2 - i, C[0]); } limb(33 + nx, hy, 27, B - 6, 1.6, 1.8, (x, y) => (x + y) % 3 ? M : shade(M, 1.25)); put(36 + Math.round(nx), hy - 1, M); put(37 + Math.round(nx), hy, M);
  put(38 + Math.round(nx), hy + 2, '#1a1218'); put(38 + Math.round(nx), hy + 1, '#ffffff'); put(42 + Math.round(nx), hy + 6, '#3a2628'); leg(15, 0, 0); leg(31, 3.4, 0);
  // armor: a cloth over the back down to the knees, plates along the neck and one for the face
  if (O.arm) { const [cl, me] = O.arm, ML = shade(me, 1.25), MD = shade(me, .62), hem = B + 8;
    area((x, y) => { const w = x < 9 ? 0 : x > 33 ? 0 : 1; return w && y > B - 6.2 + Math.abs(x - 20) * .06 && y < hem - (x + Math.floor(a * 1.3) & 3 ? 0 : 1); }, (x, y) => y > hem - 3 ? '#e8c050' : y > hem - 4 ? shade(cl, .55) : x < 13 ? shade(cl, .68) : (x + 2) % 8 < 1 ? shade(cl, .76) : y < B - 3 ? shade(cl, 1.24) : cl);
    for (const [ex, ey] of [[14, B + 1], [27, B + 1]]) for (const [u, v] of [[0, -2], [-1, -1], [0, -1], [1, -1], [-1, 0], [0, 0], [1, 0], [0, 1]]) put(ex + u, ey + v, '#f0d070');
    limb(30, B - 3, 34.5 + nx, hy + 4, 4.6, 2.8, (x, y) => (x + y) % 4 < 1 ? MD : x + y * .5 > 43 ? ML : me); limb(36 + nx, hy + 1, 40 + nx, hy + 4, 2.3, 1.5, (x, y) => y < hy + 2 ? ML : me); put(38 + Math.round(nx), hy + 2, '#1a1218'); for (let i = 0; i < 5; i++) put(36 + Math.round(nx) - (i >> 1), hy - 3 - i, i > 2 ? shade(cl, 1.3) : cl); }
  if (tack) { area((x, y) => Math.abs(x - 20) < 6 && y > B - 6.5 && y < B + 1.5 - Math.abs(x - 20) * .2, (x, y) => y < B - 4 ? '#8a3a34' : y < B - 1 ? '#a8463c' : '#d8a83a'); area((x, y) => Math.abs(x - 20) < 4 && y > B - 9 && y < B - 5, (x, y) => y < B - 7 ? '#9a6238' : '#6a3e22'); for (let i = 0; i < 7; i++) put(38 + Math.round(nx) - i * 2, hy + 5 + (i > 2 ? i - 2 : 0), '#6a3e22'); put(38 + Math.round(nx), hy + 4, '#d8a83a'); limb(20, B + 1, 20, B + 6, .8, .8, () => '#4a2c1a'); }
  const im = g.createImageData(HW, HH), D = im.data, set = (i, q) => { D[i * 4] = q[0]; D[i * 4 + 1] = q[1]; D[i * 4 + 2] = q[2]; D[i * 4 + 3] = 255; }, ink = O.glow ? [70, 96, 150] : [26, 16, 22]; for (let y = 0; y < HH; y++) for (let x = 0; x < HW; x++) { const i = y * HW + x; if (P.has(i)) set(i, toRgb(P.get(i))); else if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([u, v]) => x + u >= 0 && x + u < HW && y + v >= 0 && y + v < HH && P.has((y + v) * HW + x + u))) set(i, ink); }
  g.putImageData(im, 0, 0); return horseC[key] = c;
}
const horsePut = (g, kind, f, x, y, face, tack) => { const c = horse(kind, f, tack); g.save(); g.translate(x, y); g.scale(face < 0 ? -U : U, U); g.imageSmoothingEnabled = false; g.drawImage(c, -21, -HH + 1); g.restore(); };
CUSTOM.horseA = (g, x, y) => g.drawImage(horse('mare', 0), x - 24, y - HH); CUSTOM.horseB = (g, x, y) => g.drawImage(horse('grey', 0), x - 24, y - HH);

// ---------- owning and riding ----------
const HCALL = 3, steedOf = a => a.steed && STEEDS[a.steed] ? a.steed : a.mount ? (a.mount > 1 ? 'black' : 'mule') : '', stableOf = a => { if (!a.steeds) a.steeds = []; const k = steedOf(a); if (k && !a.steeds.includes(k)) a.steeds.push(k); if (k) a.steed = k; return a.steeds; };
const noRide = a => ZONES[a.zone].inst ? 'There isn\'t room for a horse in here.' : below(a) ? 'Not under a roof.' : a.bout || a.race ? 'Not in the middle of this.' : a.combat > 0 ? 'Not while you\'re fighting.' : '';
function getDown(a) { if (!a.ride) return; a.ride = 0; if (Z[a.zone] && !ui.skip) for (let i = 0; i < 4; i++) dustAt(a, i); }
const dustAt = (a, i) => { try { burst(a.zone, a.x - 12 + i * 8, a.y, ['#d8c8a8', '#b8a888'], { n: 1 }); } catch (e) {} };
function callHorse(a) {
  if (!a.online || a.dead > 0) return; if (a.ride) return getDown(a); if (a.hcall) return; const k = steedOf(a); if (!k) return tell(a, 'You don\'t have a horse', 'Joss sells them at the Stable in Lowmere.'); const no = noRide(a); if (no) return tell(a, STEEDS[k][0], no);
  a.order = a.trip = null; a.crafting = null; a.craftQ = 0; a.moving = false; a.hcall = { t: 0, x: a.x, y: a.y }; emit('hcall', { a });
}
{ const t0 = tickAcc; tickAcc = (a, dt, dh) => {
  const bc = a.bot.on && a.hcall ? [a.x, a.y, a.zone] : null; t0(a, dt, dh); if (bc && a.zone === bc[2]) { a.x = bc[0]; a.y = bc[1]; a.moving = false; } const c = a.hcall; if (!a.online || a.dead > 0) { a.ride = 0; a.hcall = null; return; } const work = a.crafting || a.cast || (a.order && a.order.k === 'node' && a.work > 0 && !a.moving);
  if (a.ride && (noRide(a) && !a.combat || work || !steedOf(a))) getDown(a);
  if (c) { if ((a.order && !a.bot.on) || a.crafting || a.cast || a.combat > 0 || Math.hypot(a.x - c.x, a.y - c.y) > 3) { a.hcall = null; if (!a.bot.on && !(a.combat > 0)) fx(a, 'Interrupted', '#d8c8b0'); } else if ((c.t += dt) >= HCALL) { a.hcall = null; if (!noRide(a)) { a.ride = 1; emit('mounted', { a }); } } return; }
  // A bot saddles up by itself when it has a long way to go.
  if (a.bot.on && a.mount && !a.ride && has('saddle')) { const o = a.order, far = o && (o.k === 'exit' || o.k === 'spot' || (o.k === 'point' && Math.hypot(o.x - a.x, o.y - a.y) > 300)); a.saddle = far && a.moving && !noRide(a) ? (a.saddle || 0) + dt : 0; if (a.saddle > 1) { a.saddle = 0; a.hcall = { t: 0, x: a.x, y: a.y }; emit('hcall', { a }); } }
}; }
{ const h0 = hitMob; hitMob = (a, m, d, raw) => { if (a.ride) getDown(a); return h0(a, m, d, raw); }; }
{ const c0 = castKey; castKey = (a, n) => { if (a.ride) getDown(a); return c0(a, n); }; }
// The spell: it goes on the hotbar the day you buy a horse, and it's in the spellbook under H.
const horsePic = k => { const q = 'hz' + k; if (figCache[q]) return figCache[q]; const c = mk(96, 80), g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(horse(k, 0, 1), 0, 0, 96, 80); return figCache[q] = c.toDataURL(); };
const horseIcon = k => { const q = 'hi' + k; if (figCache[q]) return figCache[q]; const o = mk(40, 40), g = o.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#3a5a34'; g.fillRect(0, 0, 40, 40); g.fillStyle = '#4e7844'; g.fillRect(0, 0, 40, 22); g.fillStyle = '#6a9a5a'; g.fillRect(0, 0, 40, 9); g.drawImage(horse(k, 0, 1), 24, 2, 21, 21, 0, 1, 40, 40); g.strokeStyle = '#05070a'; g.lineWidth = 2; g.strokeRect(0, 0, 40, 40); g.fillStyle = '#a8d890'; g.fillRect(1, 1, 38, 2); g.fillRect(1, 1, 2, 38); return figCache[q] = o.toDataURL(); };
{ const s0 = slotInfo; slotInfo = (a, s) => { if (s !== 'horse') return s0(a, s); const k = steedOf(a); return { n: a.ride ? 'Get down' : 'Call your horse', d: k ? `${STEEDS[k][0]} comes when you whistle. ${HCALL} seconds, standing still. Press it again to get down` : 'You need a horse first. Joss sells them at the Stable', img: horseIcon(k || 'mare'), off: !k }; }; }
{ const u0 = useSlot; useSlot = (a, i) => slotsOf(a)[i] === 'horse' ? callHorse(a) : u0(a, i); }
function horseBar(a) { if (a.hzb || !a.mount) return; a.hzb = 1; const S = slotsOf(a); if (S.includes('horse')) return; let j = S.slice(0, 10).lastIndexOf(''); if (j < 0) j = S.indexOf(''); if (j >= 0) S[j] = 'horse'; }
{ const h0 = hudDraw; hudDraw = (w, id) => { const a = acc(id); if (a && a.online && !a.hzb && a.mount) horseBar(a); h0(w, id); }; }
document.addEventListener('keydown', e => { if (e.key.toLowerCase() !== 'h' || !G || e.repeat || e.ctrlKey || e.altKey || e.metaKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; const w = Object.values(wins).find(w => w.el.classList.contains('act') && w.key.startsWith('cl:')), a = w && acc(+w.key.slice(3)); if (a && a.online && a.mount) callHorse(a); });

// ---------- the stable ----------
ROOMS.stable[1] = (a, id) => { const own = stableOf(a), now = steedOf(a); return `${bHead('stable')}<div class="lst tall hzl">${Object.keys(STEEDS).filter(k => STEEDS[k][2] && (!STEEDS[k][5].exp || farOn()) || own.includes(k)).sort((p, q) => (STEEDS[p][6] || 99) - (STEEDS[q][6] || 99)).map(k => { const [n, t, p] = STEEDS[k], h = own.includes(k); return `<div class="ln"><i><img class="px hz" alt="" src="${horsePic(k)}"></i><span><b>${esc(n)}</b><small>${[0, 50, 90, 110][t]}% faster than walking${h || a.lvl >= (STEEDS[k][6] || 1) ? '' : `. <span class="no">Needs level ${STEEDS[k][6]}</span>`}</small></span>${h ? k === now ? '<em class="good">Yours</em>' : btn('Ride this one', 'hzpick', `${id}:${k}`) : `<em>${gld(p)}</em>${btn('Buy', 'hzbuy', `${id}:${k}`, { cls: 'pri', dis: a.gold < p || a.lvl < (STEEDS[k][6] || 1) })}`}</div>`; }).join('')}</div><p class="sm">${now ? 'Press H, or use the horse on your hotbar, and it comes. It stays outside when you go in, and you get down to fight.' : 'Buy one and it comes whenever you call it.'}</p>`; };
Object.assign(A, {
  hzbuy: x => { const [i, k] = x.split(':'), a = acc(i), S = STEEDS[k]; if (!a || !S || !S[2] || a.gold < S[2] || a.lvl < (S[6] || 1) || stableOf(a).includes(k)) return; a.gold -= S[2]; a.steeds.push(k); a.steed = k; a.mount = S[1]; a.hzb = 0; horseBar(a); tell(a, S[0], 'It\'s yours. Press H outside and it comes.', 'good'); beep(520, .1, 'triangle', .1); beep(780, .16, 'triangle', .1, .09); },
  hzpick: x => { const [i, k] = x.split(':'), a = acc(i); if (!a || !stableOf(a).includes(k)) return; a.steed = k; a.mount = STEEDS[k][1]; a.ride = 0; }, mount: x => { A.hzbuy(x + ':mule'); },
});
listeners.push((t, d) => { if (ui.skip || !d || !d.a || d.a.bot.on) return; if (t === 'hcall') { beep(1500, .12, 'sine', .07); beep(1900, .22, 'sine', .07, .12); beep(1650, .1, 'sine', .05, .36); } if (t === 'mounted') [0, .09, .2, .29].forEach((s, i) => beep(150 + i % 2 * 40, .05, 'triangle', .14, s)); });

// ---------- somebody on a horse ----------
// Your own say when; other players ride when they have far to go; whoever follows you keeps up.
function rideOf(p, zone) {
  if (p.rd !== undefined && p.pid) return STEEDS[p.rd] ? p.rd : ''; if (p.gear && p.bot) return p.ride ? steedOf(p) : ''; if (ZONES[zone].inst || below(p) || p.node || p.meet || p.race || p.down > 0) return p.hz = ''; const L = G.ppl[p.name]; if (!L || (L.lv || 1) < 8) return '';
  const lead = p.follow && G.accs.find(a => a.id === p.follow), h = lkHash(p.name); if (lead) return lead.ride ? ['mule', 'mare', 'grey'][h % 3] : ''; if (!p.moving) return p.hz = ''; if (!p.hz && h % 5 < 3 && Math.hypot((p.tx || p.x) - p.x, (p.ty || p.y) - p.y) > 170) p.hz = ['mare', 'mule', 'grey', 'black', 'gold'][h % 5]; return p.hz || '';
}
const RUP = 25.5;   // how much higher somebody in the saddle sits
// The horse first, then the rider with a leg down this side of it, sitting where the saddle is.
function putRider(g, s, p, kind, now, face) {
  const f = p.moving ? 1 + Math.floor(now / 62 + p.id * 3) % 8 : 0, bob = f ? Math.round(Math.sin((f - 1) / 8 * 12.566) * 1.2) * U : 0; g.fillStyle = 'rgba(8,4,14,.28)'; g.beginPath(); g.ellipse(p.x, p.y, 25, 6, 0, 0, 7); g.fill();
  horsePut(g, kind, f, p.x, p.y, face, 1); put(g, s, p.x - face * 1.5, p.y - RUP + bob, 22, 46, 1, face);
}
