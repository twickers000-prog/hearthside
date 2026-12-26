// Idle Hands - the skill trees, rebuilt: three to a class on one page, each its own shape, with skills that change one ability you already use. And the spellbook.

// ---------- skills that change an ability ----------
// [name, ability, what, amount for a rank, ranks]. c sooner, d harder, q cheaper, st holds longer, hl heals you, sh shields you, gp gives power back.
const ABMOD = { c: (n, v) => `${n} is ready ${v * 100}% sooner`, d: (n, v) => `${n} hits ${v * 100}% harder`, q: (n, v, P) => `${n} costs ${v} less ${P}`, st: (n, v) => `${n} holds the target ${v} s longer`, hl: (n, v) => `${n} also heals you for ${v * 100}% of your health`, sh: (n, v) => `${n} also shields you for ${v * 100}% of your health`, gp: (n, v, P) => `${n} gives you ${v} ${P} back` };
const TMORE = {
  wall: [['Shoulder First', 'Shove', 'st', .5, 3], ['Catch Your Breath', 'Brace', 'hl', .04, 3], ['Longer Line', 'Hold the Line', 'c', .08, 3], ['Heavy Boots', 'Stamp', 'sh', .03, 3], ['Set Jaw', 'Grit Teeth', 'c', .12, 2]],
  point: [['Run Up', 'Headlong', 'c', .1, 3], ['Easy Reach', 'Skewer', 'q', 3, 3], ['Room to Swing', 'Wide Swing', 'd', .08, 3], ['Haymaker', 'Sweep', 'd', .08, 3], ['And Twist', 'Skewer', 'd', .1, 2]],
  banner: [['Heard at the Back', 'Oi!', 'gp', 4, 3], ['Ask Again', 'Rally', 'c', .08, 3], ['Follow Me', 'Headlong', 'sh', .03, 3], ['Clear the Road', 'Sweep', 'q', 4, 3], ['One More Stand', 'Last Stand', 'c', .12, 2]],
  rot: [['Deep Drink', 'Siphon', 'hl', .02, 3], ['Worse Words', 'Festering Word', 'd', .08, 3], ['Loose Thread', 'Unravel', 'q', 5, 3], ['Thin Skin', 'Open a Vein', 'c', .1, 3], ['Blacker Ink', 'Black Mark', 'c', .12, 2]],
  veil: [['Long Straw', 'Siphon', 'd', .08, 3], ['Cold Hands', 'Grave Chill', 'c', .08, 3], ['Two Steps', 'Step Aside', 'c', .1, 3], ['Somebody Behind You', 'Wrong Shadow', 'c', .08, 3], ['Finger to the Lips', 'Hush', 'c', .12, 2]],
  ash: [['Quick Match', 'Cinder Ring', 'c', .08, 3], ['Cheap Curses', 'Long Night', 'q', 4, 3], ['Stand in It', 'Cinder Ring', 'sh', .03, 3], ['Burnt Ends', 'Unravel', 'd', .08, 3], ['No Morning', 'Long Night', 'c', .12, 2]],
  hearth: [['Practised Hands', 'Warm Hands', 'q', 1, 3], ['Leave a Light On', 'Long Light', 'c', .08, 3], ['Spare Coat', 'Warm Coats', 'c', .1, 3], ['Warm Yourself', 'Candle in the Window', 'hl', .05, 3], ['Always There', 'Hand on the Shoulder', 'c', .12, 2]],
  spark: [['Slow Match', 'Smoulder', 'd', .08, 3], ['Full Steam', 'Scald', 'st', .4, 3], ['Low Flame', 'Flashpoint', 'q', 4, 3], ['Dry Season', 'Catching Fire', 'd', .08, 3], ['Feed the Fire', 'Smoulder', 'gp', 5, 2]],
  glass: [['Sunny Side', 'Long Light', 'sh', .03, 3], ['Spare Panes', 'Lantern Ward', 'c', .08, 3], ['Save the Wick', 'Snuff', 'gp', 5, 3], ['Two Candles', 'Candle in the Window', 'c', .1, 3], ['Early Riser', 'Relight', 'c', .12, 2]],
  bow: [['In the Rhythm', 'Steady Shot', 'gp', 3, 3], ['Longer Barbs', 'Barbed Arrow', 'd', .08, 3], ['One String', 'Twin Arrows', 'q', 3, 3], ['Wetter Mud', 'Mud Arrow', 'd', .1, 3], ['Warmed Up', 'Quick Hands', 'c', .12, 2]],
  hound: [['Second Loop', 'Snare', 'c', .08, 3], ['Sharp Whistle', 'Whistle', 'd', .1, 3], ['Good Boy', 'Whistle', 'hl', .03, 3], ['Lie Down', 'Lie Low', 'c', .1, 3], ['They Know the Way', 'Loose the Pack', 'c', .12, 2]],
  hedge: [['Nimble', 'Jump Back', 'hl', .03, 3], ['Patient Wire', 'Snare', 'gp', 5, 3], ['Up to the Knees', 'Mud Arrow', 'st', .4, 3], ['Bag of Traps', 'Wire Trap', 'c', .1, 3], ['Nap in the Hedge', 'Lie Low', 'hl', .06, 2]],
  knife: [['Quick Study', 'Quick Cut', 'gp', 3, 3], ['Old Friend', 'Slip Behind', 'c', .08, 3], ['Easy Money', 'Kidney', 'q', 3, 3], ['Clean Cut', 'Cut the Strap', 'd', .08, 3], ['Ambidextrous', 'Both Hands', 'c', .12, 2]],
  vial: [['Pepper', 'Dust in the Eye', 'st', .4, 3], ['Dip Again', 'Wet Blade', 'c', .08, 3], ['Something for the Nerves', 'Duck', 'hl', .03, 3], ['Bottom Drawer', 'Empty the Drawer', 'q', 4, 3], ['Everything Sharp', 'Empty the Drawer', 'd', .1, 2]],
  shade: [['Broken In', 'Soft Shoes', 'c', .1, 3], ['Not My Knife', 'Slip Behind', 'd', .08, 3], ['Missed Me', 'Duck', 'c', .08, 3], ['Lullaby', 'Long Nap', 'c', .1, 3], ['Who?', 'Nobody Here', 'c', .12, 2]],
  bronze: [['Good Tone', 'Toll', 'gp', 4, 3], ['All Eyes', 'Attention', 'sh', .02, 3], ['Hold the Note', 'Long Hum', 'c', .08, 3], ['Fresh Polish', 'Bronze Skin', 'c', .1, 3], ['Dinner Bell', 'Ring Them In', 'c', .12, 2]],
  choir: [['Light Touch', 'Small Bell', 'q', 2, 3], ['Hum Along', 'Long Hum', 'hl', .03, 3], ['Off Key', 'Cracked Note', 'gp', 5, 3], ['Come In', 'Ring Them In', 'hl', .04, 3], ['Sung Every Night', 'Evensong', 'c', .12, 2]],
  hammer: [['Hard Tongue', 'Clapper', 'd', .08, 3], ['Again From the Top', 'Knell', 'c', .08, 3], ['Let It Swing', 'The Big Swing', 'q', 4, 3], ['Stops the Heart', 'Clapper', 'st', .3, 3], ['Whole Weight', 'The Big Swing', 'd', .1, 2]],
};
// Where every skill sits: [row, column, the one it hangs from]. Three shapes, so no two trees of a class look alike.
const TSHAPE = [
  [[0, 1], [0, 2], [1, 0], [1, 3], [4, 1, 14], [2, 2, 1], [2, 3, 3], [3, 2, 5], [3, 3, 6], [5, 2, 7], [5, 3, 8], [6, 1, 4], [1, 1, 0], [2, 0, 2], [3, 1, 12], [4, 0, 13], [5, 0, 15]],
  [[0, 0], [0, 2], [1, 0, 0], [1, 1], [4, 2, 8], [2, 1, 3], [2, 2, 1], [3, 1, 5], [3, 2, 6], [5, 0, 14], [5, 1, 7], [6, 2, 4], [1, 3], [2, 3, 12], [3, 0, 2], [4, 3, 13], [5, 3, 15]],
  [[0, 1], [0, 3], [1, 1, 0], [1, 2], [4, 2, 13], [2, 3, 1], [2, 0, 12], [3, 0, 6], [3, 3, 5], [5, 1, 14], [5, 0, 15], [6, 2, 4], [1, 0], [2, 2, 3], [3, 1, 2], [4, 0, 7], [5, 3, 8]],
];
const TROWP = 4, TLAY = {}, TROWS = 7;
delete TREES.trades; delete TREES.road;
Object.keys(CLASSES).forEach((c, ci) => Object.keys(TREES).filter(t => TREES[t].cls === c).forEach((t, k) => {
  TMORE[t].forEach(([n, s, w, v, m]) => TREES[t].nodes.push([n, 0, m, { [`${w}:${s}`]: v }, ABMOD[w](s, Math.round(v * 1000) / 1000, POWER[c][0]).replace(/(\d+\.\d{2})\d+/, '$1')]));
  TLAY[t] = TSHAPE[(k + ci) % 3].map(([r, x, q]) => [r, ci % 2 ? 3 - x : x, q]); TREES[t].nodes.forEach((n, i) => { n[1] = TLAY[t][i][0]; });
}));
const talNeed = (a, t, i) => TREES[t].nodes[i][1] * TROWP - treePts(a, t);
canLearn = (a, t, i) => { if (!TREES[t] || !TREES[t].nodes[i]) return false; const n = TREES[t].nodes[i], q = TLAY[t][i][2]; return ptsLeft(a) > 0 && (a.tal[t + i] || 0) < n[2] && talNeed(a, t, i) <= 0 && (q === undefined || a.tal[t + q] > 0) && !(i === CALLN && callOf(a)); };
talWhy = (a, t, i) => { const q = TREES[t].nodes[i], need = talNeed(a, t, i), r = TLAY[t][i][2]; return (a.tal[t + i] || 0) >= q[2] ? '' : i === CALLN && callOf(a) ? `You already have a calling: ${CALLING[callOf(a)].n}.` : need > 0 ? `Spend ${need} more in ${TREES[t].n} first.` : r !== undefined && !(a.tal[t + r] > 0) ? `Learn ${TREES[t].nodes[r][0]} first.` : ptsLeft(a) < 1 ? 'You have no points left. You get one every level.' : ''; };
// A bot goes down its favorite tree as deep as it can, then starts on the next.
autoLearn = a => { const L = treesFor(a), f = L.includes(a.bot.build) ? a.bot.build : L[0]; for (const t of [f, ...L.filter(q => q !== f)]) { const W = new Set(); for (let i of [CALLN, 4]) while (i !== undefined && !W.has(i)) { W.add(i); i = TLAY[t][i][2]; } const O = TREES[t].nodes.map((n, i) => i).sort((p, q) => TREES[t].nodes[q][1] - TREES[t].nodes[p][1] || p - q); for (let g = 0; g < 99; g++) { const i = O.find(i => W.has(i) && !a.tal[t + i] && canLearn(a, t, i)) ?? O.find(i => canLearn(a, t, i)); if (i === undefined) break; learn(a, t, i); } } };

// ---------- what they do ----------
let SPNOW = '';
{ const s0 = spell; spell = (a, n) => {
  const s = a && spellsOf(a)[n - 1]; if (!s || !a.bon || a.real) return s0(a, n); const k = s.n, off = s.cost ? Math.min(s.cost, bon(a, 'q:' + k)) : 0, was = SPNOW, c0 = a.cst, m = foeOf(a); a.pwr = (a.pwr || 0) + off; SPNOW = k; let r = false; const e0 = a.pwr;
  try { r = s0(a, n); } finally { SPNOW = was; } if (!r || (a.cst && a.cst !== c0)) { a.pwr = Math.max(0, a.pwr - (r ? off : Math.min(off, e0))); return r; }
  const c = bon(a, 'c:' + k), st = bon(a, 'st:' + k), hl = bon(a, 'hl:' + k), sh = bon(a, 'sh:' + k), gp = bon(a, 'gp:' + k); if (c) { if (n === 1) a.cd *= 1 - c; else a.cds[n] *= 1 - c; }
  if (st && m && !(m.dead > 0) && small(m)) m.stun = Math.max(m.stun || 0, 0) + st; if (hl) a.hp = Math.min(maxHp(a), a.hp + maxHp(a) * hl); if (sh) { a.shield = Math.max(a.shield || 0, 0) + maxHp(a) * sh; a.shmax = Math.max(a.shmax || 0, a.shield); } if (gp) a.pwr = Math.min(100, a.pwr + gp); return r;
}; }
{ const h0 = hitMob; hitMob = (a, m, d, raw) => h0(a, m, SPNOW && a && a.bon ? d * (1 + bon(a, 'd:' + SPNOW)) : d, raw); }
{ const s0 = slotInfo; slotInfo = (a, s) => { const q = s0(a, s); if (!q || !/^a\d+$/.test(s)) return q; const S = spellsOf(a)[+s.slice(1) - 1], off = S && S.cost ? bon(a, 'q:' + S.n) : 0, c = bon(a, 'c:' + q.n); if (off) { q.d = q.d.replace(`Costs ${S.cost} `, `Costs ${S.cost - off} `); q.poor = S.cost - off > (a.pwr || 0); } if (c) q.max *= 1 - c; return q; }; }

// ---------- what used to be Trades and Road ----------
// You get these by being good at your trades and by being out there. Nothing to pick.
const TPERKS = [['Steady hands', a => topSk(a, 1), 25, 'gather', .08, 'You gather 8% faster'], ['Good eye', a => topSk(a, 1), 50, 'yield', .1, '10% chance of extra materials'], ['Strong back', a => topSk(a, 1), 75, 'bag', 6, '6 more bag spaces'], ['Old hands', a => topSk(a, 1), 95, 'gather', .2, 'You gather another 20% faster'],
  ['Thrift', a => topSk(a, 0), 25, 'thrift', .06, '6% chance to use no materials'], ['Quick learner', a => topSk(a, 0), 50, 'learn', .25, 'Trades rise 25% faster'], ['Careful cuts', a => topSk(a, 0), 75, 'thrift', .08, 'Another 8% chance to use no materials'],
  ['Good boots', a => a.lvl, 10, 'move', .06, 'You walk 6% faster'], ['The way home', a => a.lvl, 20, 'cap_home', 1, 'The Homeward Bell takes half the time, and is ready twice as often'], ['Long stride', a => a.lvl, 25, 'move', .06, 'You walk another 6% faster']];
const topSk = (a, g) => Math.max(0, ...Object.keys(PROF).filter(k => !!PROF[k].tool === !!g).map(k => (a.sk || {})[k] || 0)), TPERKK = new Set(TPERKS.map(p => p[3]));
{ const b0 = bon; bon = (a, k) => { let v = b0(a, k); if (a && a.sk && TPERKK.has(k)) for (const p of TPERKS) if (p[3] === k && p[1](a) >= p[2]) v += p[4]; return v; }; }
const perkHtml = (a, L, u) => L.map(p => { const ok = p[1](a) >= p[2]; return `<div class="prk ${ok ? 'on' : ''}"><b>${p[0]}</b><span>${p[5]}</span><i>${ok ? 'Yours' : `${u} ${p[2]}`}</i></div>`; }).join('');

// ---------- everybody starts over once ----------
const TALV = 2, talFresh = a => { if (a.tv === TALV) return 0; const n = Object.values(a.tal || {}).reduce((s, v) => s + v, 0); a.tal = {}; a.tv = TALV; retally(a); return n; };
{ const m0 = makeAcc; makeAcc = (...q) => { const a = m0(...q); a.tv = TALV; return a; }; const w0 = wearChar; wearChar = (a, c) => { w0(a, c); if (talFresh(a)) a.tnew = 1; }; const l0 = loadGame; loadGame = o => { const r = l0(o); for (const a of G.accs) if (talFresh(a)) a.tnew = 1; return r; }; }
listeners.push((t, d) => { if (t === 'login' && d.a && d.a.tnew) { d.a.tnew = 0; if (d.a.bot.on || has('spec')) autoLearn(d.a); setTimeout(() => { if (d.a.online) tell(d.a, 'The skill trees are new', `All your points are back. Press K to spend them.`, 'good'); }, 2500); } });

// ---------- the window ----------
const TWD = 172, TPX = x => 8 + x * 42, TPY = y => 8 + y * 48;
{ const p0 = talPic; talPic = (t, i) => { const k = Object.keys(TREES[t].nodes[i][3])[0], m = /^\w+:(.+)$/.exec(k); if (!m) return p0(t, i); const p = SPIC[m[1]]; return p ? platePic(t + i, p[0], p[1], THUE[t], false) : art('fire', THUE[t]); }; }
openSkills = id => openWin('sk:' + id, { w: 566, title: () => 'Skills   [K]', render: () => {
  const a = acc(id); if (!a) return ''; const left = ptsLeft(a), L = treesFor(a), lit = (t, i) => a.tal[t + i] > 0;
  return `<div class="trow">${L.map(t => { const T = TREES[t], P = TLAY[t], n = treePts(a, t); return `<div class="tcol"><header><b>${T.n}</b><u>${n}</u><small>${T.d}</small></header><div class="tree3" style="width:${TWD}px;height:${TROWS * 48 + 4}px;background:linear-gradient(180deg,${shade(THUE[t], .75)},${shade(THUE[t], .2)})">
    <svg width="${TWD}" height="${TROWS * 48 + 4}">${P.map(([y, x, q], i) => { if (q === undefined) return ''; const [y0, x0] = P[q], on = lit(t, q) && talNeed(a, t, i) <= 0; return `<path class="${on ? 'lit' : ''}" d="M${TPX(x0) + 17} ${TPY(y0) + 35}V${TPY(y) - 4}"/><path class="hd ${on ? 'lit' : ''}" d="M${TPX(x) + 11} ${TPY(y) - 6}h12l-6 6z"/>`; }).join('')}</svg>
    ${T.nodes.map((q, i) => { const r = a.tal[t + i] || 0, ok = canLearn(a, t, i), shut = !r && !ok && (talNeed(a, t, i) > 0 || (P[i][2] !== undefined && !lit(t, P[i][2]))); return `<button class="tn2 tn3 ${r >= q[2] ? 'full' : r ? 'some' : ''} ${ok ? 'can' : ''} ${shut ? 'shut' : ''} ${q[2] === 1 ? 'cap' : ''}" style="left:${TPX(P[i][1])}px;top:${TPY(P[i][0])}px" data-a="learn" data-x="${id}:${t}:${i}" data-tip="n:${id}:${t}:${i}" aria-label="${esc(q[0])}"><img class="px" alt="" src="${talPic(t, i)}"><span>${r}/${q[2]}</span></button>`; }).join('')}</div></div>`; }).join('')}</div>
    <div class="row tft"><b class="${left ? 'good' : ''}">${left} point${left === 1 ? '' : 's'} to spend</b><span class="sp"></span>${Object.keys(a.tal).length ? btn(`Start over, ${cash(respecCost(a))}`, 'respec', id, { dis: a.gold < respecCost(a) }) : ''}</div>`;
} });

// ---------- the spellbook ----------
// What a spell comes to in numbers, for you, today. Read from the spell itself, so the book can't be wrong about it.
function bookHit(a, sp) {
  const u = String(sp.use).replace(/if \([^;{]*?bon\(a, 'cap_\w+'\)[^;{]*(\{(?:[^{}]|\{[^{}]*\})*\}|[^;{]*;)/g, ''), n = x => fmt(Math.max(1, Math.round(x))), L = [], h = /attack\(a\)(?: \* [[(]?([\d.]+))?/.exec(u), r = /rot\(a, \w+, ([\d.]+), (\d+)/.exec(u), w = /\bward\(a, .*?, ([\d.]+)\)/.exec(u), k = /healUp\(a, .*?, ([\d.]+)\)/.exec(u) || (!/dead = 0/.test(u) && /(?:maxHp|topHp)\(b\) \* ([\d.]+)/.exec(u));
  if (h) L.push(`about ${n(attack(a) * (+h[1] || 1) * (1 + (/'abp'/.test(u) ? bon(a, 'abp') : 0)) * (1 + (/'aoe'/.test(u) ? bon(a, 'aoe') : 0)) * (1 + bon(a, 'd:' + sp.n)))} damage${/damage each/.test(sp.d) ? ' each' : ''}`);
  if (r) L.push(`${h ? 'then ' : ''}about ${n(attack(a) * r[1] * (1 + bon(a, 'dot')))} over ${r[2]} s`); if (k) L.push(`heals about ${n(maxHp(a) * k[1])}`); if (w) L.push(`soaks up about ${n(maxHp(a) * w[1] * (1 + bon(a, 'shield')))}`); return L.join(', ');
}
// Where the joke got in the way of what it does.
const PLAIN = {
  'Oi!': 'Shout at something and it comes for you instead of anybody else. Gives 15 Grit', Unravel: 'A heavy blow. 50% stronger for each rot or burn already on the target', 'Long Night': 'For 10 s you hit 30% harder and 50% faster', 'Grave Chill': 'Hits the target and slows it for 6 s. Walk away and keep casting', 'Something in a Jar': 'You let it out for 20 s, and it bites whatever you\'re fighting',
  'Twin Arrows': 'Two arrows in one breath, 1.5x damage each', 'Loose the Pack': 'Stray dogs turn up and bite your target for 12 s', 'Mud Arrow': 'Hits the target and slows it for 6 s', Snare: 'A loop of wire. It hurts, and holds the target still for 3 s', 'Barbed Arrow': 'It hits, and it stays in. The target bleeds for 9 s', 'Big Dog': 'For 15 s your dog is huge, bites far harder and keeps its attention',
  'Quick Cut': 'Two quick stabs, 1.15x damage each', Kidney: '2.6x damage, and 50% more if it can\'t see or can\'t move', 'Empty the Drawer': 'Throws blades in every direction. Hits everything close to you', Attention: 'Ring once, sharply. Your target comes for you and hits softer for 5 s. Gives 15 Tone', Knell: 'You throw the sound, not the bell. Hits from up to 200 away and slows for 6 s', 'Cracked Note': 'A small hit that stops whatever the target was doing for 2.5 s', 'The Big Swing': 'All the way round. Hits everything close to you', 'Ring Them In': 'Drags everything within 220 to your feet, and it all comes for you', 'Dust in the Eye': 'A small hit. The target can\'t see or do anything for 3 s',
};
for (const s of [...Object.values(SPELLS).flat(), ...Object.values(CALLING)]) if (PLAIN[s.n]) s.d = PLAIN[s.n];
const spd = d => esc(d).replace(/(\d) (s|minutes?)\b/g, '$1&nbsp;$2');
const BKPG = 8, bookList = (a, tab) => tab === 'gen' ? [['home', 0], ...(a.mount ? [['horse', 0]] : [])] : spellsOf(a).map((s, i) => ['a' + (i + 1), s.lv]).sort((p, q) => p[1] - q[1]);
const openBook = id => openWin('bk:' + id, { w: 610, title: () => 'Spellbook   [V]', render: () => {
  const a = acc(id); if (!a) return ''; const B = ui.book = ui.book || {}, t = B.t === 'gen' ? 'gen' : 'cls', L = bookList(a, t), N = Math.max(1, Math.ceil(L.length / BKPG)), p = clamp(B.p || 0, 0, N - 1), S = L.slice(p * BKPG, p * BKPG + BKPG);
  const row = ([k, lv]) => {
    const q = slotInfo(a, k) || { n: k, d: '', img: art('scroll', '#e8d8a8') }, sp = /^a\d+$/.test(k) ? spellsOf(a)[k.slice(1) - 1] : null, on = slotsOf(a).includes(k), lock = lv > a.lvl, hit = sp && bookHit(a, sp), M = sp ? [hit, `${Math.round((q.max || abCd(a, k)) * 10) / 10} s cooldown`, sp.cost ? `${sp.cost - bon(a, 'q:' + sp.n)} ${POWER[a.cls][0]}` : '', sp.ct ? `${sp.ct} s to cast` : ''].filter(Boolean) : [];
    return `<button class="bke ${lock ? 'lock' : ''}" ${lock ? '' : `data-s="ab:${id}:${k}" data-a="abuse"`} data-x="${id}:${k}" data-tip="a:${id}:${k}"><img class="px" alt="" draggable="false" src="${q.img}"><span><b>${esc(q.n)}<i>${lock ? `Level ${lv}` : on ? '' : 'Not on your bar'}</i></b><em>${spd(sp ? sp.d : q.d)}.</em>${M.length ? `<small>${M.map((q, i) => i || !hit ? q : `<u>${q.replace(/^./, c => c.toUpperCase())}</u>`).join(' &middot; ')}</small>` : ''}</span></button>`;
  };
  return `<div class="bktabs">${[['cls', CLASSES[a.cls].n], ['gen', 'General']].map(([k, n]) => btn(n, 'bktab', k, { cls: t === k ? 'on' : '' })).join('')}</div><div class="bkpg"><div>${S.slice(0, 4).map(row).join('')}</div><div>${S.slice(4).map(row).join('')}</div></div><div class="bkft">${btn('Back', 'bkturn', '-1', { dis: p < 1 })}<span>Page ${p + 1} of ${N}</span>${btn('Next', 'bkturn', '1', { dis: p >= N - 1 })}</div>`;
} });
Object.assign(A, { bktab: k => { ui.book = { t: k, p: 0 }; snd('rustle'); }, bkturn: d => { ui.book.p = (ui.book.p || 0) + +d; snd('rustle'); } });
{ const t0 = togglePanel; togglePanel = (id, k) => k === 'bk' ? panelsOf(id).bk ? closePanel(id, 'bk') : openBook(id) : t0(id, k); HOT.v = 'bk'; MKTIP.bk = 'Everything you can do. Drag it to your bar from here.'; MKTIP.sk = 'Spend the point you get every level.'; }
document.head.insertAdjacentHTML('beforeend', `<style>
.trow{display:flex;gap:8px;justify-content:center}.tcol header{display:grid;grid-template-columns:1fr auto;padding:2px 4px 4px}.tcol header b{color:#ffdc8a;font:700 13px Georgia,serif}.tcol header u{text-decoration:none;color:#fff;font-weight:700}.tcol header small{grid-column:1/3;color:#b8ab90;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:164px}
.tree3{position:relative;border:1px solid #05070a;outline:1px solid #54391f;box-shadow:inset 0 0 26px rgba(0,0,0,.65)}.tree3 svg{position:absolute;left:0;top:0;pointer-events:none}.tree3 path{fill:none;stroke:#17120e;stroke-width:5}.tree3 path.lit{stroke:#ffc83a;stroke-width:3}.tree3 path.hd{fill:#17120e;stroke:none}.tree3 path.hd.lit{fill:#ffc83a}
.gp .tn3,.tn3 img{width:34px;height:34px}.tn3 span{right:-5px;bottom:-5px;font-size:9px;line-height:11px}.tft{margin-top:9px}
.bktabs{display:flex;gap:4px;margin-bottom:-1px}.bkpg{display:grid;grid-template-columns:1fr 1fr;min-height:336px;border:1px solid #2a1a0c;outline:1px solid #6a4a2a;background:linear-gradient(90deg,#e2cfa0 0,#eedfb6 46%,#a98f5e 49.6%,#8a7146 50%,#a98f5e 50.4%,#eedfb6 54%,#dcc796 100%);padding:8px 0}.bkpg>div{padding:0 14px}
.gp .bke{display:flex;align-items:flex-start;gap:9px;min-height:80px;width:100%;text-align:left;background:none;border:0;outline:0;box-shadow:none;padding:5px 2px;color:#3a2612;text-shadow:none;border-bottom:1px solid rgba(90,60,25,.28)}.gp .bke:hover{background:rgba(255,250,225,.45)}.bke img{width:40px;height:40px;flex:none;margin-top:2px;border:1px solid #2a1a0c;box-shadow:0 0 0 1px #8a6a3a}.bke span{flex:1;min-width:0}.bke b i{float:right;font:400 10px Verdana,Tahoma,sans-serif;color:#7a5222;margin-top:3px}.bke em{display:block;font:400 11px/14px Verdana,Tahoma,sans-serif;color:#3a2612;margin:1px 0 2px;white-space:normal}.bke b{display:block;font:700 13px Georgia,serif;color:#3a2008}.gp .bke small u{text-decoration:none;font-weight:700;color:#7a1f10}.gp .bke small{display:block;white-space:normal;font-size:10px;line-height:13px;color:#6b4214;text-shadow:none}.gp .bke.lock{cursor:default}.bke.lock img{opacity:.6}.bke.lock img{filter:grayscale(1)}
.bkft{display:flex;justify-content:space-between;align-items:center;margin-top:7px}.prk{display:grid;grid-template-columns:104px 1fr auto;gap:6px;padding:3px 2px;color:#8f8674}.prk i{font-style:normal}.prk.on{color:#e8dfc8}.prk.on b{color:#ffdc8a}.prk.on i{color:#7fd86a}
</style>`);
