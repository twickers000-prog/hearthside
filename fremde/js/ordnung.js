// Der Fremde am Main - tidying up after the random planting: nothing green stands in the crops, on a road, in front of a sign, or cut off at the edge of a town.
const GRUENES = /^b_(gras|busch|dorn|eiche|buche|linde|apfel|fichte|pappel|weide)$/, NIEDRIG = /^b_(gras|busch|dorn)$/;
function ordnung() {
  hauswege();
  for (const id in MAPS) {
    const m = MAPS[id]; if (m.inside || m.grid || !m.props.length) continue; const weg = new Set(), P = m.props, bild = p => { const o = prop(p[0], p[4]); return [p[1] - o.w * .36, p[2] - o.h * .86, p[1] + o.w * .36, p[2]]; };
    const aufWeg = (x, y, r) => (m.roads || []).some(p => p.pts.some((q, i) => i && segD(x, y, p.pts[i - 1], q) < p.w / 2 + r));
    const zeichen = P.filter(p => /^(wegweiser|m_stock|bildstock|m_bank|m_tafel|steinkreuz|m_brunnen|hoehle|fire|cauldron)$/.test(p[0])), felder = m.fields || [], baeume = P.filter(p => GRUENES.test(p[0]) && !NIEDRIG.test(p[0])), gras = [];
    for (const p of P) {
      if (!GRUENES.test(p[0])) continue; const [a, b, c, d] = bild(p), klein = NIEDRIG.test(p[0]);
      if (felder.some(f => Math.min(c, f[0] + f[2]) - Math.max(a, f[0]) > 9 && Math.min(d, f[1] + f[3]) - Math.max(b, f[1]) > 9)) weg.add(p); // in the crops, or hiding them
      else if (zeichen.some(z => p[2] > z[2] && p[2] - z[2] < 90 && z[1] > a - 4 && z[1] < c + 4 && z[2] - 14 > b)) weg.add(p); // in front of a sign, a bench, a shrine
      else if (aufWeg(p[1], p[2] - 3, klein ? 12 : 5) && !(p[0] === 'b_linde' && id === 'kitz')) weg.add(p); // on the road
      else if (klein && baeume.some(q => !weg.has(q) && Math.abs(q[1] - p[1]) < 24 && Math.abs(q[2] - p[2]) < 12)) weg.add(p); // growing through a trunk
      else if (klein && P.some(q => !GRUENES.test(q[0]) && !/^t_|reben/.test(q[0]) && Math.abs(q[1] - p[1]) < prop(q[0]).w * .4 + 14 && Math.abs(q[2] - p[2]) < 12)) weg.add(p); // growing through a cart or a rock
      else if (klein && gras.some(q => Math.hypot(q[1] - p[1], (q[2] - p[2]) * 1.4) < (p[0] === 'b_gras' ? 74 : 40))) weg.add(p); // clumps in even rows look planted
      else if (klein) gras.push(p);
    }
    if (!weg.size) continue; m.props = P.filter(p => !weg.has(p));
    for (const p of weg) { const b = BULK[p[0]]; if (!b || !b[1]) continue; const i = m.solids.findIndex(s => s[0] === p[1] - b[0] && s[1] === p[2] - b[1] && s[2] === p[1] + b[0] && s[3] === p[2]); if (i >= 0) m.solids.splice(i, 1); }
    m.mini = null;
  }
}
