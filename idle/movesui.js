// Idle Hands - what the newer abilities look like: their pictures, their effects, the cast bar and the trap on the ground.

Object.assign(SPIC, {   // row, column, plate
  Headlong: [55, 7, '#7a3a16'], 'Oi!': [59, 7, '#7a2a1c'], 'Wide Swing': [66, 1, '#5a1c1c'], Stamp: [60, 11, '#5a4020'], 'Grit Teeth': [41, 6, '#6a4a16'], 'Last Word': [45, 8, '#5a1420'], 'The Old Shout': [59, 2, '#8a641c'],
  Siphon: [46, 5, '#4a1030'], 'Grave Chill': [63, 5, '#1c3a5a'], 'Wrong Shadow': [65, 14, '#241a3a'], 'Open a Vein': [46, 11, '#4a0c14'], 'Black Mark': [65, 8, '#2a1440'], 'Something in a Jar': [66, 9, '#24381c'], 'Grave Dust': [50, 8, '#2c3414'],
  'Warm Hands': [41, 2, '#8a5a1c'], Smoulder: [62, 4, '#5a200c'], Snuff: [40, 13, '#33405a'], 'Warm Coats': [53, 7, '#9a6a24'], 'Catching Fire': [62, 3, '#7a2a0c'], 'Hand on the Shoulder': [41, 13, '#8a6a1c'], 'Second Wind': [67, 7, '#8a4a14'],
  'Steady Shot': [60, 3, '#24482a'], 'Jump Back': [55, 1, '#1c4030'], 'Barbed Arrow': [52, 14, '#5a1c1c'], 'Mud Arrow': [52, 6, '#5a3a1c'], 'Wire Trap': [69, 1, '#5a4a34'], 'Quick Hands': [45, 2, '#2a5a24'], Kindness: [44, 4, '#3a1a2a'],
});
const CHILL = ['#ffffff', '#c8f0ff', '#7ac8f0', '#3a7ab8', '#1c3a6a'], MUD = ['#e8d0a0', '#b08a58', '#7a5a34', '#4a341c'], GRAVE = ['#f0ffc0', '#b8e05a', '#7aa82a', '#3a5a1a'];
const bowShot = (z, a, m, C, o = {}) => fly(z, a.x + 8 * (a.face || 1), a.y - 21, m, C, { kind: 'arrow', d: .24, ...o });
Object.assign(SPELLFX, {
  Headlong: (a, m, z, p) => { if (!a.chg) blast(z, m.x, m.y, 34, STEEL, .05); },
  'Oi!': (a, m, z) => { for (let i = 0; i < 3; i++) vx(z, .4, 't', (g, q) => { const f = a.face || 1; g.globalAlpha = 1 - q; g.strokeStyle = '#ffb08a'; g.lineWidth = 3; g.beginPath(); g.arc(a.x + f * 6, a.y - 26, 8 + q * 40, f > 0 ? -.6 : 2.54, f > 0 ? .6 : 3.74); g.stroke(); g.globalAlpha = 1; }, i * .08); flash(z, m.x, m.y - 14, 36, '#ff6a4a'); },
  'Wide Swing': (a, m, z) => { const f = a.face || 1; slash(z, a.x + f * 10, a.y - 14, 52, f, STEEL, { a0: -1.7, a1: 1.5, tall: .8, d: .3 }); burst(z, m.x, m.y - 12, BLOOD, { n: 18, sp: 70, up: 40, fall: 180 }); },
  Stamp: (a, m, z) => { wave(z, a.x, a.y, 95, DUST, { d: .7, w: 14 }); wave(z, a.x, a.y, 70, MUD, { d: .6, wait: .1 }); burst(z, a.x, a.y, MUD, { n: 40, sp: 120, up: 50, fall: 220, r: 30, s: 5 }); },
  'Grit Teeth': (a, m, z) => { dome(z, a, ['#ffffff', '#ffd08a', '#c8862a'], 2.4); rise(z, a.x, a.y, 16, HOLY, { n: 24, h: 40, life: 1 }); },
  'Last Word': (a, m, z) => { SPELLFX.Skewer(a, m, z); blast(z, m.x, m.y, 44, BLOOD, .08); flash(z, m.x, m.y - 14, 80, '#ff5a3a', .3); },
  'The Old Shout': (a, m, z) => { wave(z, a.x, a.y, 150, HOLY, { d: .9, w: 12 }); [a, ...friends(a)].forEach(p => { dome(z, p, HOLY, 1.6); }); },
  Siphon: (a, m, z) => { for (let i = 0; i < 7; i++) fly(z, m.x, m.y - 14, { x: a.x, y: a.y - 8 }, BLOOD, { d: .5, size: 7, arc: 14 + i * 7, wait: i * .05, off: i % 2 ? 14 : -14 }); flash(z, m.x, m.y - 14, 40, '#c81a3a'); rise(z, a.x, a.y, 14, HEAL, { n: 18, wait: .5 }); },
  'Grave Chill': (a, m, z) => { rune(z, m.x, m.y, 30, CHILL, 1.4); burst(z, m.x, m.y - 8, CHILL, { n: 26, sp: 50, up: 40, fall: 120, s: 5 }); flash(z, m.x, m.y - 12, 44, '#8ad8ff'); },
  'Wrong Shadow': (a, m, z) => { vx(z, .9, 't', (g, q) => { const y = m.y - 30 - q * 20, s = 1 + q; g.globalAlpha = Math.sin(q * 3.14) * .9; g.fillStyle = '#0a0612'; g.beginPath(); g.ellipse(m.x, y, 16 * s, 24 * s, 0, 0, 7); g.fill(); g.fillStyle = '#ff5a7a'; g.fillRect(m.x - 7 * s, y - 7, 4, 3); g.fillRect(m.x + 3 * s, y - 7, 4, 3); g.globalAlpha = 1; }); smoke(z, m.x, m.y, VOID.slice(2), 14); },
  'Open a Vein': (a, m, z) => { burst(z, a.x, a.y - 18, BLOOD, { n: 24, sp: 40, up: 60, fall: 200 }); rise(z, a.x, a.y, 14, VOID, { n: 24, h: 46, life: 1.2, wait: .15 }); },
  'Black Mark': (a, m, z) => { rune(z, m.x, m.y, 32, VOID, 2, -1); flash(z, m.x, m.y - 16, 46, '#7a42e0'); },
  'Something in a Jar': (a, m, z) => { burst(z, a.x, a.y - 10, ['#e8f8ff', '#a8d8c8', '#5a8a7a'], { n: 26, sp: 80, up: 60, fall: 220 }); smoke(z, a.x + 20, a.y, GRAVE, 18); },
  'Grave Dust': (a, m, z) => { wave(z, m.x, m.y, 90, GRAVE, { d: .9, w: 12 }); for (let i = 0; i < 6; i++) smoke(z, m.x + Math.cos(i * 1.05) * 50, m.y + Math.sin(i * 1.05) * 30, GRAVE, 9); },
  'Warm Hands': (a, m, z) => { const p = worst(a); pillar(z, p.x, p.y, 34, HOLY, .8); rise(z, p.x, p.y, 14, HEAL, { n: 26, h: 44 }); flash(z, p.x, p.y - 18, 40, '#ffe07a', .4); },
  Smoulder: (a, m, z) => { for (let i = 0; i < 4; i++) flameAt(z, m.x + (i - 1.5) * 9, m.y + i % 2 * 4, 1.6, i * .05); flash(z, m.x, m.y - 12, 34, '#ff9a3a'); },
  Snuff: (a, m, z) => { smoke(z, m.x, m.y - 6, ['#e8e8f0', '#a8a8b8', '#6a6a7a'], 18); vx(z, .5, 't', (g, q) => { g.globalAlpha = 1 - q; g.strokeStyle = '#e8f0ff'; g.lineWidth = 3; g.beginPath(); g.ellipse(m.x, m.y - 18, 40 * (1 - q), 40 * (1 - q), 0, 0, 7); g.stroke(); g.globalAlpha = 1; }); },
  'Warm Coats': (a, m, z) => [a, ...friends(a)].forEach(p => { rune(z, p.x, p.y, 22, HOLY, 1.2); rise(z, p.x, p.y, 14, HOLY, { n: 18, h: 36 }); }),
  'Catching Fire': (a, m, z) => { let from = { x: a.x + 9 * (a.face || 1), y: a.y - 8 }; [m, ...Z[z].mobs.filter(o => o.id !== m.id && !(o.dead > 0) && dist(o, m) < 110).slice(0, 2)].forEach((o, i) => { fly(z, from.x, from.y - 14, o, FIRE, { d: .2, size: 12, arc: 18, wait: i * .2, hit: (x, y) => { blast(z, x, y + 13, 28, FIRE); flameAt(z, x, y + 14, .8); } }); from = o; }); },
  'Hand on the Shoulder': (a, m, z) => { const p = worst(a); pillar(z, p.x, p.y, 60, HOLY, 1.6); dome(z, p, HOLY, 3); },
  'Second Wind': (a, m, z) => { wave(z, a.x, a.y, 50, FIRE); rise(z, a.x, a.y, 20, HOLY, { n: 40, h: 60, life: 1.6 }); },
  'Steady Shot': (a, m, z) => bowShot(z, a, m, ['#ffffff', '#e8ffd0', '#8ac84a'], { hit: (x, y) => burst(z, x, y, STEEL, { n: 14, sp: 70 }) }),
  'Jump Back': (a, m, z, p) => { smoke(z, p.x, p.y, DUST, 14); vx(z, .3, 't', (g, q) => { for (let i = 0; i < 10; i++) { const k = i / 9; g.globalAlpha = (1 - q) * .5; dotAt(g, p.x + (a.x - p.x) * k, p.y - 14 + (a.y - p.y) * k - Math.sin(k * 3.14) * 22, 5, DUST[i % DUST.length]); } g.globalAlpha = 1; }); smoke(z, a.x, a.y, DUST, 7); },
  'Barbed Arrow': (a, m, z) => bowShot(z, a, m, ['#ffffff', '#ffc0a0', '#d83a2a'], { hit: (x, y) => burst(z, x, y, BLOOD, { n: 24, sp: 80, up: 50, fall: 190 }) }),
  'Mud Arrow': (a, m, z) => bowShot(z, a, m, MUD, { arc: 24, d: .32, hit: (x, y) => { burst(z, x, y + 8, MUD, { n: 34, sp: 70, up: 50, fall: 200, s: 6 }); smoke(z, x, y + 14, MUD, 9); } }),
  'Wire Trap': (a, m, z) => smoke(z, a.x, a.y, DUST, 8),
  'Quick Hands': (a, m, z) => { wave(z, a.x, a.y, 40, LEAF); rise(z, a.x, a.y, 16, ['#ffffff', '#e8ffd0', '#8ac84a'], { n: 30, h: 50, life: 1.2 }); },
  Kindness: (a, m, z) => { flash(z, a.x + 10 * (a.face || 1), a.y - 18, 34, '#fff0c0', .25); bowShot(z, a, m, ['#ffffff', '#ffd0d8', '#ff4a5a'], { d: .16, hit: (x, y) => { blast(z, x, y + 13, 40, BLOOD); flash(z, x, y, 60, '#ff5a4a', .3); } }); },
});
const _trapFx = { trap: d => { if (!ui.skip) { SPELLFX.Snare(d.a, d.m, d.z); burst(d.z, d.m.x, d.m.y, STEEL, { n: 20, sp: 70, up: 50, fall: 200 }); } }, jar: d => { if (!ui.skip) { slash(d.a.zone, d.m.x, d.m.y - 12, 22, d.m.x > d.a.x ? 1 : -1, GRAVE, { d: .2 }); burst(d.a.zone, d.m.x, d.m.y - 12, GRAVE, { n: 8 }); } }, castup: d => { if (wins['cl:' + d.a.id]) beep(220, .25, 'sine', .05); } };
listeners.push((t, d) => { if (_trapFx[t]) _trapFx[t](d); });

// ---------- on the ground and over heads ----------
{ const p0 = paintThings; paintThings = (g, a, z, now, vis, L) => {
  p0(g, a, z, now, vis, L);
  for (const q of z.traps || []) L.push([q.y - 6, () => { const R = 13; g.lineWidth = 4; g.strokeStyle = INK; g.beginPath(); g.ellipse(q.x, q.y, R, R * .5, 0, 0, 7); g.stroke(); g.lineWidth = 2; g.strokeStyle = '#a8b0b8'; g.stroke(); for (let i = 0; i < 9; i++) { const t = i * .698, x = Math.round(q.x + Math.cos(t) * R), y = Math.round(q.y + Math.sin(t) * R * .5); rc(g, x - 1.5, y - 6, 3, 6, '#0c0a10'); rc(g, x - .5, y - 5, 1.5, 5, '#e8ecf2'); } rc(g, q.x - 3, q.y - 2, 6, 3, '#c8902a'); }]);
  for (const b of G.accs) { if (!b.online || b.zone !== a.zone || b.dead > 0) continue;
    if (b.cst) L.push([b.y + .3, () => { const k = 1 - b.cst.t / b.cst.T; rc(g, b.x - 19, b.y + 6, 38, 6, '#0c0a10'); rc(g, b.x - 18, b.y + 7, 36 * k, 4, '#ffd24a'); if (b.cls === 'poacher') { const m = foeOf(b); if (m) { g.globalAlpha = .25 + k * .5; g.strokeStyle = '#ffe9a0'; g.lineWidth = 1.5; g.setLineDash([4, 5]); g.beginPath(); g.moveTo(b.x + 8 * (b.face || 1), b.y - 20); g.lineTo(m.x, m.y - 14); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; } } }]);
    if (buffOf(b, 'jar')) { const m = foeOf(b), t = now / 700, x = (m ? m.x : b.x) + Math.cos(t) * 26, y = (m ? m.y : b.y) + Math.sin(t) * 12; L.push([y, () => { const h = 14 + Math.sin(now / 160) * 4; g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x, y, 8, 3, 0, 0, 7); g.fill(); for (let i = 5; i >= 0; i--) dotAt(g, x - Math.cos(t + 1.57) * i * 4, y - h - i % 2 * 2, 8 - i, i ? GRAVE[Math.min(3, 1 + (i >> 1))] : GRAVE[1]); rc(g, x - 4, y - h - 2, 3, 3, '#0c0a10'); rc(g, x + 2, y - h - 2, 3, 3, '#0c0a10'); }]); }
    const D = b.dog; if (D && b.cls === 'poacher' && D.z === a.zone && !(D.down > 0) && D.hp !== undefined && D.hp < .99) L.push([D.y + .1, () => { rc(g, D.x - 11, D.y - 25, 22, 4, '#0c0a10'); rc(g, D.x - 10, D.y - 24, 20 * D.hp, 2, '#6fcf7a'); }]); }
  for (const m of z.mobs) if (!(m.dead > 0) && vis(m) && (m.slow > 0 || m.mark > 0 || m.fear > 0 || m.weak > 0)) L.push([m.y - .3, () => { if (m.slow > 0) { g.globalAlpha = .6; for (let i = 0; i < 7; i++) dotAt(g, m.x + Math.cos(i * .9) * 14, m.y + Math.sin(i * .9) * 6, 4.5, i % 2 ? '#7a5a34' : '#a8c8d8'); g.globalAlpha = 1; } if (m.mark > 0) { g.strokeStyle = '#b98aff'; g.lineWidth = 2; g.beginPath(); g.ellipse(m.x, m.y, 18, 8, 0, 0, 7); g.stroke(); } if (m.fear > 0) label(g, '!', m.x, m.y - 40 - Math.abs(Math.sin(now / 90)) * 5, '#ffe08a', 11); }]);
}; }
// The target's frame says what is wrong with it.
{ const t0 = targetFrame; targetFrame = a => { const h = t0(a), m = foeOf(a); if (!h || !m) return h; const W = [m.fear > 0 && 'running', m.slow > 0 && 'slowed', m.weak > 0 && 'weakened', m.mark > 0 && 'marked', dogHolds(m, a, a.zone) && `busy with ${dogName(a)}`].filter(Boolean); return W.length ? h.replace('</small></div><button', `, ${W.join(', ')}</small></div><button`) : h; }; }
