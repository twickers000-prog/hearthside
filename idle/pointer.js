// Idle Hands - Headlong as a real charge, and a mouse pointer that shows what a click will do.

// ---------- Headlong ----------
// You put your head down and run at them. You're there in well under a second, and they go over.
function chargeAt(a, m, dmg, stun) { a.chg = { id: m.id, t: 0, dmg, stun, d: dist(a, m), tr: [] }; a.moving = true; a.work = 0; smoke(a.zone, a.x, a.y, DUST, 14); snd('cast'); }
function chargeHit(a, m, c) {
  a.chg = null; a.face = m.x > a.x ? 1 : -1; a.swing = .3; a.atkT = Math.min(a.atkT || 0, .35); if (small(m)) m.stun = Math.max(m.stun || 0, c.stun); hitMob(a, m, attack(a) * c.dmg); gain(a, 15);
  blast(a.zone, m.x, m.y, 40, STEEL); burst(a.zone, m.x, m.y - 14, STEEL, { n: 20, sp: 110, up: 60, fall: 190 }); shake(a, 4); snd('down');
}
{ const s0 = stepOrder; stepOrder = (a, dt) => {
  const c = a.chg; if (!c) return s0(a, dt); const m = Z[a.zone].mobs.find(m => m.id === c.id); c.t += dt; if (!m || m.dead > 0 || a.dead > 0 || c.t > 1.4) { a.chg = null; a.moving = false; return s0(a, dt); }
  a.moving = true; if (!a.order || a.order.k !== 'mob') a.order = { k: 'mob', id: m.id }; const d = dist(a, m), stop = 20; m.wt = 1; if (d <= stop + 2) return chargeHit(a, m, c); const f = Math.atan2(a.y - m.y, a.x - m.x), ox = a.x, oy = a.y, s = Math.min(d - stop, 560 * dt * Math.min(1, .45 + c.t * 3)); c.tr.push([ox, oy, a.face]); if (c.tr.length > 5) c.tr.shift();
  walk(a, a.zone, m.x + Math.cos(f) * stop, m.y + Math.sin(f) * stop, s); a.face = m.x > a.x ? 1 : -1; if ((c.n = (c.n || 0) + 1) % 2 === 0) { burst(a.zone, a.x - a.face * 8, a.y, DUST, { n: 4, sp: 26, up: 26, fall: 90, life: .45 }); if (c.n % 4 === 0) smoke(a.zone, a.x, a.y, DUST, 4); } if (Math.hypot(a.x - ox, a.y - oy) < .3 && (c.st = (c.st || 0) + dt) > .15) { a.chg = null; a.moving = false; }
}; }
// Leaning into it, with the last few steps still hanging in the air behind you.
function chargeLook(g, p, s, now) {
  const c = p.chg, f = p.face || 1; c.tr.forEach((q, i) => { g.save(); g.globalAlpha = .07 + i * .06; g.translate(q[0], q[1]); g.rotate(f * .2); put(g, s, 0, 0, 22, 46, 1, f); g.restore(); });
  g.strokeStyle = 'rgba(255,244,220,.55)'; g.lineWidth = 1.3; for (let i = 0; i < 6; i++) { const y = p.y - 6 - i * 7, l = 16 + (Math.floor(now / 40) * 7 + i * 13) % 30, x = p.x - f * (12 + (i * 5) % 9); g.beginPath(); g.moveTo(x, y); g.lineTo(x - f * l, y); g.stroke(); }
  g.save(); g.translate(p.x, p.y - Math.abs(Math.sin(now / 45)) * 2.5); g.rotate(f * .24); put(g, s, 0, 0, 22, 46, 1, f); g.restore();
}

// ---------- the pointer ----------
// Each tool is the picture you know from your bag, turned so its business end is where you click.
const CURART = { pick: [() => toolSrc('pick', 1), 0, 3, 8], axe: [() => toolSrc('axe', 1), 0, 4, 8], sickle: [() => toolSrc('sickle', 1), 0, 6, 6], rod: [() => toolSrc('rod', 1), 0, 4, 3], sword: [() => dkTile(7, 0), 0, 2, 2], quest: [() => dkTile(5, 7), 0, 15, 4], done: [() => dkTile(6, 7), 0, 15, 4], mail: [() => dkTile(1, 11), 0, 5, 9], bag: [() => art('bag', '#a5713f'), 0, 4, 4], coin: [() => art('coin', '#fff0b0'), 0, 6, 6], foot: [() => larPic('scale_boots'), 0, 6, 26], food: [() => sheetPic(GFX, PX.img8, 'drum'), 0, 5, 5], pot: [() => dkTile(3, 3), 0, 8, 6], seed: [() => sheetPic(GNO, PX.img7, 'wheatP'), 0, 6, 6], crop: [() => sheetPic(GFX, PX.img8, 'carrot'), 0, 6, 6] };
function toolCursors() {
  for (const k in CURART) { const [f, flip, hx, hy] = CURART[k]; let src = ''; try { src = f(); } catch (e) { src = ''; } if (!src) continue; const im = new Image(); im.onload = () => { const c = mk(32, 32), g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; if (flip) { g.translate(32, 0); g.scale(-1, 1); } for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { g.filter = 'brightness(0)'; g.drawImage(im, 1 + x, 1 + y, 30, 30); } g.filter = 'none'; g.drawImage(im, 1, 1, 30, 30); CUR[k] = `url(${c.toDataURL()}) ${hx} ${hy}, auto`; }; im.src = src; }
  const c = (k, x, y, f) => { CUR[k] = `url(${pix(32, 32, f, [0, 0, 0])}) ${x} ${y}, auto`; };
  c('hammer', 5, 5, p => { p.line(9, 9, 22, 22, '#8a5a34', 4); p.line(3, 13, 13, 3, '#b8c4d4', 7); p.line(3, 11, 11, 3, '#e4ecf4', 2); });
  c('look', 9, 9, p => { p.r(5, 2, 8, 2, '#d8a83a'); p.r(5, 14, 8, 2, '#d8a83a'); p.r(2, 5, 2, 8, '#d8a83a'); p.r(14, 5, 2, 8, '#d8a83a'); p.r(4, 4, 10, 10, '#cfeaff'); p.r(6, 5, 3, 3, '#ffffff'); p.line(15, 15, 23, 23, '#8a5a34', 4); });
  c('door', 6, 4, p => { p.r(4, 2, 15, 22, '#6a4426'); p.r(6, 4, 11, 20, '#a06c3c'); p.r(8, 6, 3, 7, '#c08a50'); p.r(12, 6, 3, 7, '#c08a50'); p.r(8, 15, 3, 7, '#c08a50'); p.r(12, 15, 3, 7, '#c08a50'); p.r(14, 13, 2, 3, '#ffd76a'); });
  c('water', 4, 14, p => { p.r(8, 9, 12, 12, '#7a98b8'); p.r(8, 9, 12, 3, '#b8d0e8'); p.line(3, 9, 8, 15, '#7a98b8', 3); p.r(20, 11, 3, 7, '#56708c'); p.r(1, 13, 2, 3, '#7ad0ff'); p.r(3, 17, 2, 3, '#7ad0ff'); p.r(0, 19, 2, 3, '#7ad0ff'); });
  c('bed', 3, 12, p => { p.r(2, 6, 3, 15, '#8a5a34'); p.r(22, 11, 3, 10, '#8a5a34'); p.r(5, 12, 17, 6, '#c84a4a'); p.r(5, 10, 6, 4, '#fff'); });
  c('chest', 5, 5, p => { p.r(2, 5, 21, 8, '#a06c3c'); p.r(2, 13, 21, 9, '#7a4c26'); p.r(2, 12, 21, 2, '#ffd76a'); p.r(10, 11, 5, 6, '#ffd76a'); p.r(12, 13, 1, 2, '#3a2410'); });
  c('no', 10, 10, p => { p.r(6, 2, 8, 2, '#d8382e'); p.r(6, 17, 8, 2, '#d8382e'); p.r(2, 6, 2, 8, '#d8382e'); p.r(17, 6, 2, 8, '#d8382e'); p.line(4, 4, 16, 16, '#d8382e', 3); });
}
const SPCUR = { bank: 'coin', vault: 'coin', ah: 'coin', gbk: 'coin', forge: 'hammer', anvil: 'hammer', bench: 'hammer', rack: 'hammer', kitchen: 'food', cook: 'food', alch: 'pot', shop: 'bag', store: 'bag', post: 'mail', board: 'look' };
const spCur = k => /^post/.test(k) ? 'mail' : SPCUR[spotPanel(k)] || SPCUR[k] || 'talk';
{ const h0 = hoverCursor; hoverCursor = (b, p, h) => {
  let k = ''; try {
    if (h) { const id = String(h.id); if (h.k === 'node') { const n = Z[b.zone].nodes.find(n => n.id === h.id), N = n && NODES[n.type]; k = !N || n.left <= 0 ? 'arrow' : b.sk[N.skill] < N.sk ? 'no' : { tree: 'axe', herb: 'sickle', fish: 'rod' }[N.look] || 'pick'; } else if (h.k === 'look') k = 'look'; else if (/^plot/.test(id)) { const q = plotOf(b, id[4]); k = !q ? 'seed' : plotRipe(plotGrow(q)) ? 'crop' : plotWet(q) ? 'look' : 'water'; } else if (h.k === 'spot') k = KEEPERS[id] ? spCur(id) : spCur(id); else if (h.k === 'giver') { const M = giverMark(b, id); k = !M ? COURT[id] && COURT[id][3] ? spCur(COURT[id][3]) : 'talk' : String(M).includes('?') ? 'done' : 'quest'; } }
    else if (exitAt(b.zone, p)) k = zoneOpen(exitAt(b.zone, p)) ? 'foot' : 'no'; else if (chestAt(b, p)) k = 'chest'; else if (homeHit(b, p) || (!below(b) && mouthAt(b.zone, p))) k = 'door'; else if (spotAt(b.zone, p)) k = spCur(spotAt(b.zone, p)); else if (below(b) && bedAt(b, p)) k = 'bed'; else if (below(b) && doorsIn(b.zone, pockId(b.zone, b.x, b.y)).some(d => Math.abs(d.x - p.x) < 24 && (d.s === 'n' ? p.y < d.y + 8 && p.y > d.y - 60 : p.y > d.y - 12))) k = 'door';
  } catch (e) { k = ''; } return CUR[k] ? k : h0(b, p, h);
}; }
whenLoaded(() => toolCursors());
