// Idle Hands - pictures for abilities and skills, the skill tree window, and what the callings look like.
// The symbols are from Raven Fantasy Icons. The plates behind them are drawn here.

const SPIC = {   // name: [row, column, plate]
  Brace: [53, 5, '#3a6aa0'], Shove: [52, 6, '#7a4a22'], Rally: [54, 7, '#a03a22'], Skewer: [45, 9, '#5a1c1c'], 'Hold the Line': [53, 10, '#3a4a66'], Sweep: [61, 2, '#6a3a16'], 'Last Stand': [53, 15, '#4a1016'],
  'Stone Skin': [53, 1, '#4a5260'], Impale: [66, 7, '#5a1a1a'], 'Battle Standard': [2, 10, '#b0802a'],
  'Withering Bolt': [51, 12, '#3a1c66'], 'Cinder Ring': [48, 0, '#5a1a0c'], 'Step Aside': [55, 13, '#2a2a66'], 'Festering Word': [51, 14, '#24401c'], Unravel: [46, 0, '#2c1450'], Hush: [59, 5, '#4a3a7a'], 'Long Night': [52, 8, '#14143a'],
  Plague: [50, 8, '#2a3a14'], 'Become Smoke': [51, 13, '#33284a'], 'Chimney Fire': [62, 14, '#5a1c0a'],
  Kindle: [65, 1, '#8a4a16'], Scald: [47, 3, '#5a2210'], 'Long Light': [65, 6, '#9a6a1c'], 'Lantern Ward': [53, 7, '#1c4a7a'], Flashpoint: [47, 14, '#7a2a0c'], 'Candle in the Window': [5, 2, '#5a4420'], Relight: [67, 7, '#7a3a14'],
  'Everybody Home': [0, 15, '#a8782a'], Sunspot: [61, 13, '#8a3a0c'], 'Glass House': [53, 9, '#1c5a66'],
  'Aimed Shot': [60, 10, '#1c4a34'], Snare: [69, 1, '#4a4a34'], Whistle: [59, 3, '#2a4a66'], 'Twin Arrows': [60, 4, '#2c4a1c'], 'Falling Arrows': [60, 5, '#1c3a4a'], 'Lie Low': [53, 2, '#1c3a1c'], 'Loose the Pack': [50, 12, '#6a2a16'],
  Heartseeker: [41, 2, '#3a1a2a'], 'Big Dog': [49, 14, '#7a1c1c'], 'Bramble Field': [66, 14, '#1c3420'],
};
// Skills use the picture of what they improve. Keyed by the bonus they give.
const TPIC = { hp: [41, 2], regen: [65, 0], arm: [41, 7], atk: [45, 6], haste: [64, 0], range: [61, 10], gold: [9, 15], abp: [62, 8], crit: [61, 9], leech: [46, 5], gather: [57, 0], yield: [11, 10], thrift: [57, 5], learn: [6, 0], bag: [13, 11], move: [55, 7], xp: [18, 12], luck: [41, 11], cd: [48, 7], pow: [65, 7], dot: [50, 9], aoe: [62, 5], thorn: [66, 9], holdt: [53, 10], sidesh: [53, 8], shield: [53, 7], grparm: [53, 6], grp: [2, 8], hush: [59, 5], lampr: [5, 5], lampt: [5, 0], pet: [50, 12], whist: [59, 7], snare: [69, 1], exec: [53, 13], open: [45, 7], dotted: [52, 14], stunned: [67, 2], lowarm: [54, 5], free: [64, 5], killheal: [66, 3], killpow: [53, 14], bellcd: [48, 7],
  cap_unmoved: [53, 4], cap_through: [45, 13], cap_banner: [2, 10], cap_echo: [51, 12], cap_lamp: [68, 8], cap_fire: [62, 6], cap_roof: [0, 15], cap_back: [62, 13], cap_dawn: [47, 14], cap_pin: [60, 10], cap_two: [49, 14], cap_home: [54, 9] };
const TNAME = { 'Iron Will': [53, 11], 'Grand Master': [8, 6], Wanderlust: [55, 4], Magpie: [23, 14], 'Good Boots': [41, 10], Stout: [41, 0], 'Thick Hide': [68, 10], 'Fed Well': [30, 5], 'Quick Tongue': [59, 6], 'Hot Hands': [62, 1], 'Fuel': [47, 11], 'Marching Song': [59, 2], 'Loud Voice': [59, 7], Barbs: [52, 13], 'Second Bag': [13, 11],
  'Shared Roof': [2, 0], 'Colors High': [54, 6], Spite: [49, 13], 'Dug In': [1, 7], Hollow: [51, 9], 'Full Kettle': [4, 2], 'Good Company': [41, 4], 'Slow Cooker': [3, 2], Crackle: [64, 7], 'Old Hands': [41, 6], 'Deep Pockets': [9, 13], 'Rich Seams': [1, 8], 'Careful Cuts': [59, 9], 'Strong Back': [41, 0], "Master's Eye": [18, 2], 'Steady Hands': [7, 13], Thrift: [7, 11], 'Good Eye': [12, 1],
  'Long Stride': [41, 1], 'Well Travelled': [0, 7], "Traveller's Rest": [1, 6], 'Short Rest': [5, 14], 'Shoulder to Shoulder': [53, 4], 'War Drum': [41, 6], 'Long March': [41, 1], Drill: [41, 0], 'Stir the Coals': [62, 7], Tempered: [53, 11], 'Thick Panes': [10, 9], Polish: [49, 11], Oil: [4, 2],
  'Keen Edge': [9, 10], 'Pack Sense': [14, 13], 'Off the Lead': [7, 15], 'Old Tricks': [14, 5], 'Two Dogs': [51, 3], 'Good Nose': [41, 11], 'Fed Well': [14, 6], 'Guard Dog': [53, 11], 'Old Coat': [12, 11], 'Slip Away': [55, 1], 'Soft Feet': [41, 10], 'Deep Sacks': [9, 13], 'Off the Land': [15, 4], 'Night Air': [43, 10], 'Bitter Words': [42, 1], 'Thin Shroud': [40, 11] };
const THUE = { wall: '#35587e', point: '#7c2a24', banner: '#86621c', rot: '#4e2a78', veil: '#2c3c70', ash: '#84360f', hearth: '#8a5a1c', spark: '#93300f', glass: '#1c6474', bow: '#35642a', hound: '#6e4a22', hedge: '#24563a', trades: '#5c4a30', road: '#285a5c' };

// A square plate with light falling on it from the upper left, in four dithered steps, and a frame.
function platePic(key, r, c, hue, gold) {
  const k = 'pl' + key; if (figCache[k]) return figCache[k]; if (!PX.img4) return art('fire', hue); const o = mk(40, 40), g = o.getContext('2d'); g.imageSmoothingEnabled = false; const S = [1.75, 1.25, .85, .5, .32].map(f => shade(hue, f));
  for (let y = 0; y < 20; y++) for (let x = 0; x < 20; x++) { const d = Math.hypot(x - 7, y - 6) / 15 * 4 + ((x + y) % 2 ? .28 : -.1); g.fillStyle = S[Math.max(0, Math.min(4, Math.floor(d)))]; g.fillRect(x * 2, y * 2, 2, 2); }
  const t = mk(16, 16), q = t.getContext('2d'); q.drawImage(PX.img4, c * 16, r * 16, 16, 16, 0, 0, 16, 16); const s = mk(16, 16), h = s.getContext('2d'); h.drawImage(t, 0, 0); h.globalCompositeOperation = 'source-in'; h.fillStyle = '#05060a'; h.fillRect(0, 0, 16, 16);
  g.globalAlpha = .75; for (const [x, y] of [[2, 4], [6, 4], [4, 2], [4, 6], [6, 6]]) g.drawImage(s, x, y, 32, 32); g.globalAlpha = 1; g.drawImage(t, 4, 4, 32, 32);
  g.fillStyle = gold ? '#ffe08a' : shade(hue, 2.1); g.fillRect(1, 1, 38, 2); g.fillRect(1, 1, 2, 38); g.fillStyle = gold ? '#a8701a' : shade(hue, .4); g.fillRect(1, 37, 38, 2); g.fillRect(37, 1, 2, 38); g.strokeStyle = '#05070a'; g.lineWidth = 2; g.strokeRect(0, 0, 40, 40); return figCache[k] = o.toDataURL();
}
const isCall = n => Object.values(CALLING).some(s => s.n === n); let spellPic = n => { const p = SPIC[n]; return p ? platePic('s' + n, ...p, isCall(n)) : art('fire', '#ff8a3a'); };
let talPic = (t, i) => { const q = TREES[t].nodes[i], k = Object.keys(q[3])[0], p = SPIC[q[0]] || TNAME[q[0]] || TPIC[k] || [65, 7]; return platePic(t + i, p[0], p[1], THUE[t], q[1] === 3 && q[2] === 1 || q[1] === 5); };
for (const c in CLASSES) Object.defineProperty(ABICON, c, { configurable: true, enumerable: true, get: () => SPELLS[c].map(s => spellPic(s.n)) });

// ---------- the skill window ----------
const TCOL = [0, 2, 0, 2, 1, 0, 2, 0, 2, 0, 2, 1], TLINK = [[0, 2], [1, 3], [2, 5], [3, 6], [5, 7], [6, 8], [7, 9], [8, 10], [4, 11]], TX0 = [52, 150, 248], TROW = 58;
// What a skill says at a given rank: the number in its text times the rank.
const rankTxt = (q, r) => { const v = Object.values(q[3])[0], N = [Math.round(v * 1000) / 10, v].map(String); let hit = 0; const s = q[4].replace(/\d+(\.\d+)?/g, m => !hit && N.includes(m) ? (hit = 1, String(Math.round(+m * r * 10) / 10)) : m); return hit || r < 2 ? s : `${s}, ${r} times over`; };
let talWhy = (a, t, i) => { const q = TREES[t].nodes[i], need = q[1] * 3 - treePts(a, t); return (a.tal[t + i] || 0) >= q[2] ? '' : i === CALLN && TREES[t].cls && callOf(a) ? `You already have a calling: ${CALLING[callOf(a)].n}.` : need > 0 ? `Spend ${need} more in ${TREES[t].n} first.` : TREQ[i] !== undefined && !(a.tal[t + TREQ[i]] > 0) ? `Learn ${TREES[t].nodes[TREQ[i]][0]} first.` : ptsLeft(a) < 1 ? 'You have no points left. You get one every level.' : ''; };
{ const t0 = tipHtml; tipHtml = x => { if (x[0] !== 'n' || x[1] !== ':') return t0(x); const [, id, t, i] = x.split(':'), a = acc(id), q = TREES[t] && TREES[t].nodes[i]; if (!a || !q) return ''; const r = a.tal[t + i] || 0, no = talWhy(a, t, +i), c = +i === CALLN && CALLING[t];
  return `<b>${esc(q[0])}</b> <span>${r} of ${q[2]}</span><br>${r ? rankTxt(q, r) : rankTxt(q, 1)}.${c ? `<br><span>Cooldown ${c.cd} s${c.cost ? `, costs ${c.cost} ${POWER[a.cls][0]}` : ''}. You can only have one calling.</span>` : ''}${r && r < q[2] ? `<br><span>Next:</span> ${rankTxt(q, r + 1)}.` : ''}${no ? `<br><span class="no">${no}</span>` : r < q[2] ? '<br><i>Click to spend a point.</i>' : ''}`; }; }
openSkills = id => openWin('sk:' + id, { w: 322, title: () => 'Skills   [K]', render: () => {
  const a = acc(id); if (!a) return ''; const left = ptsLeft(a), L = treesFor(a), t = L.includes((ui.tree || {})[id]) ? ui.tree[id] : L[0], T = TREES[t], n = treePts(a, t), y = i => T.nodes[i][1] * TROW + 9, lit = i => a.tal[t + i] > 0;
  return `<div class="tabs tt">${L.map(k => btn(`${TREES[k].n}${treePts(a, k) ? ` <small>${treePts(a, k)}</small>` : ''}`, 'treetab', id + ':' + k, { cls: k === t ? 'on' : '' })).join('')}</div>
    <div class="tree2" style="height:${TROW * 6 + 6}px;background:radial-gradient(circle at 50% 30%,${shade(THUE[t], .8)},${shade(THUE[t], .28)} 75%)">${[0, 1, 2, 3, 4, 5].map(r => `<i class="${n >= r * 3 ? 'op' : ''}" style="top:${r * TROW}px;height:${TROW}px"><u>${r * 3 || ''}</u></i>`).join('')}
    <svg width="306" height="${TROW * 6 + 6}">${TLINK.map(([p, q]) => `<line x1="${TX0[TCOL[p]]}" y1="${y(p) + 40}" x2="${TX0[TCOL[q]]}" y2="${y(q)}" class="${lit(p) ? 'lit' : ''}"/>`).join('')}</svg>
    ${T.nodes.map((q, i) => { const r = a.tal[t + i] || 0, ok = canLearn(a, t, i), shut = !r && !ok && (n < q[1] * 3 || (TREQ[i] !== undefined && !lit(TREQ[i]))); return `<button class="tn2 ${r >= q[2] ? 'full' : r ? 'some' : ''} ${ok ? 'can' : ''} ${shut ? 'shut' : ''} ${i === CALLN || (q[1] === 3 && q[2] === 1) ? 'cap' : ''}" style="left:${TX0[TCOL[i]] - 20}px;top:${y(i)}px" data-a="learn" data-x="${id}:${t}:${i}" data-tip="n:${id}:${t}:${i}" aria-label="${esc(q[0])}"><img class="px" alt="" src="${talPic(t, i)}"><span>${r}/${q[2]}</span></button>`; }).join('')}</div>
    <div class="row tft"><b class="${left ? 'good' : ''}">${left} point${left === 1 ? '' : 's'} to spend</b><span class="sp"></span>${Object.keys(a.tal).length ? btn(`Start over, ${cash(respecCost(a))}`, 'respec', id, { dis: a.gold < respecCost(a) }) : ''}</div>${abilBar(id)}`;
} });

// ---------- what the callings look like ----------
Object.assign(SPELLFX, {
  'Stone Skin': (a, m, z) => { wave(z, a.x, a.y, 130, STEEL, { d: .7, w: 12 }); dome(z, a, ['#ffffff', '#c8d0dc', '#8a94a4'], 3); burst(z, a.x, a.y, ['#e8ecf2', '#a8b0bc', '#6a7280', '#3a4250'], { n: 40, sp: 80, up: 90, fall: 220, s: 6 }); },
  Impale: (a, m, z) => { SPELLFX.Skewer(a, m, z); blast(z, m.x, m.y, 54, ['#ffffff', '#ffd0c8', '#ff5a4a', '#a81a1a', '#4a0a10'], .1); burst(z, m.x, m.y - 18, ['#ff8a7a', '#d8281e', '#7a1014'], { n: 34, sp: 90, up: 70, fall: 200, s: 5, wait: .08 }); },
  'Battle Standard': (a, m, z) => { pillar(z, a.x + 14, a.y, 50, HOLY, 1); wave(z, a.x + 14, a.y, 110, HOLY, { d: .9, w: 10 }); smoke(z, a.x + 14, a.y, ['#d8c8a0', '#a08a60', '#6a5a3a'], 12); },
  Plague: (a, m, z) => { blast(z, m.x, m.y, 70, ['#f0ffc0', '#b8e05a', '#6aa82a', '#3a6a1a', '#1a3010']); Z[z].mobs.filter(o => o !== m && !(o.dead > 0) && dist(o, m) < 150).forEach((o, i) => fly(z, m.x, m.y - 14, o, ['#f0ffc0', '#b8e05a', '#6aa82a', '#3a6a1a'], { d: .4, size: 10, arc: 30, wait: .1 + i * .05 })); },
  'Become Smoke': (a, m, z) => { smoke(z, a.x, a.y, VOID.slice(2), 22); rise(z, a.x, a.y, 26, VOID, { n: 40, h: 60, life: 2.4, s: 5 }); },
  'Chimney Fire': (a, m, z) => { pillar(z, m.x, m.y, 90, FIRE, 1.4); blast(z, m.x, m.y, 95, FIRE); for (let i = 0; i < 16; i++) { const t = i * .39, r = 30 + i % 3 * 26; flameAt(z, m.x + Math.cos(t) * r, m.y + Math.sin(t) * r * .6, 1.4, i * .03); } },
  'Everybody Home': (a, m, z) => { wave(z, a.x, a.y, 220, HOLY, { d: 1, w: 14 }); [a, ...friends(a)].forEach(p => { pillar(z, p.x, p.y, 60, HOLY, 1.4); rise(z, p.x, p.y, 20, HEAL, { n: 40, h: 70, life: 1.8 }); }); },
  Sunspot: (a, m, z) => { flash(z, m.x, m.y - 20, 200, '#fff6c8', .5); pillar(z, m.x, m.y, 70, HOLY, 1); blast(z, m.x, m.y, 80, HOLY, .05); burst(z, m.x, m.y - 10, FIRE, { n: 40, sp: 130, up: 60, s: 5 }); },
  'Glass House': (a, m, z) => { [a, ...friends(a)].forEach(p => { dome(z, p, ['#ffffff', '#b8f4ff', '#6ad0e8'], 3); flash(z, p.x, p.y - 20, 60, '#8ae8ff', .5); }); wave(z, a.x, a.y, 150, ['#ffffff', '#b8f4ff', '#6ad0e8'], { d: .8 }); },
  Heartseeker: (a, m, z) => { flash(z, a.x + 10 * (a.face || 1), a.y - 18, 40, '#fff0c0', .25); fly(z, a.x + 9 * (a.face || 1), a.y - 18, m, ['#ffffff', '#ffc0c8', '#ff4a5a'], { kind: 'arrow', d: .2, hit: (x, y) => { blast(z, x, y + 13, 50, ['#ffffff', '#ffc0c8', '#ff4a5a', '#a81a2a', '#4a0a14']); } }); },
  'Big Dog': (a, m, z) => { const d = a.dog || a; smoke(z, d.x, d.y, ['#d8c8a0', '#a08a60', '#6a5a3a'], 20); wave(z, d.x, d.y, 80, DUST, { w: 10 }); },
  'Bramble Field': (a, m, z) => { wave(z, a.x, a.y, 120, LEAF, { d: .7, w: 10 }); for (let i = 0; i < 22; i++) { const t = i * 2.4, r = 20 + i * 4.6; rise(z, a.x + Math.cos(t) * r, a.y + Math.sin(t) * r * .6, 6, LEAF, { n: 5, h: 26, life: 1.6, s: 5, wait: i * .02 }); } },
});
