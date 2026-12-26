// Idle Hands - swords with names. Every epic and legendary one has its own picture, and the legendary ones do something.

// name: [picture, what it does (legendary only), its color, how much of the hit it adds]
const BLADES = {
  'Everything Must Go': [0, 'bursts into flame', '#ff7a3a', .8], 'Cold Supper': [1, 'freezes what you hit for a moment', '#8ae0ff', .4, 'stun'], 'The Hedge': [2, 'grows around what you hit, and holds it', '#8ac850', .4, 'stun'], 'Gerald': [3, 'hits again. There are two of him', '#ffffff', 1], 'The Long Wick': [4, 'flares up', '#ffb040', .8], 'School\'s Out': [6, 'goes off in every color', '#ff8ac0', .9],
  'Pilot Light': [8, 'burns blue', '#6ac8ff', .8], 'Weather Warning': [12, 'is struck by lightning', '#a8e8ff', 1], 'The Swan\'s Complaint': [14, 'gives you back some health', '#e8f0ff', .4, 'heal'], 'Somebody Else\'s Shadow': [15, 'takes some health for you', '#b888ff', .5, 'heal'], 'Last Orders': [20, 'spills something green', '#a8f060', .8], 'Cherry Season': [26, 'cuts twice', '#ff8a9a', 1],
  'The Small Hours': [5], 'Butcher\'s Regret': [7], 'Thorn in the Side': [9], 'Mayor\'s Letter Opener': [10], 'Fishwife\'s Argument': [11], 'The Toasting Fork': [13], 'Red Tape': [16], 'Garden Variety': [17], 'Plain Speaking': [18], 'The Wishbone': [19], 'Shark\'s Allowance': [21], 'Sunday Best': [22], 'Family Feud': [23], 'Three Good Stones': [24], 'A Unicorn\'s Lawyer': [25], 'Knight\'s Day Off': [27], 'The Question Mark': [28], 'The Late Train': [29],
};
const bladeOf = g => g && g.slot === 'w' && !g.made && BLADES[g.n] || null, EPICB = Object.keys(BLADES).filter(k => !BLADES[k][1]); LEGEND.w = Object.keys(BLADES).filter(k => BLADES[k][1]);
// An epic weapon that turns up is a sword with a name more often than not.
{ const d0 = dress; dress = g => { const own = g.slot === 'w' && g.r === 3 && !g.made && GEAR_PRE.some(p => g.n.startsWith(p + ' ')) && Math.random() < .7 ? pick(EPICB) : ''; d0(g); if (own) g.n = own; return g; }; }
const makeBlade = (lv, r = 3) => dress2(lv, Math.min(r, rarCap(lv))), dress2 = (lv, r) => dress({ n: pick(GEAR_PRE) + ' Hook', slot: 'w', r, lv: Math.max(1, lv - 2), pow: Math.max(1, Math.round((1.1 * lv + 1) * RAR[r].m)) });

// ---------- a few more things to keep in your pocket ----------
Object.assign(TRK, {
  key: ['Key to Nothing', 4, 'It fits no lock. You have tried.', { luck: .1, gold: .05 }, '#e8b040'],
  cane: ['Last Winter\'s Candy', 6, 'Still mostly candy.', { regen: .35, move: .02 }, '#e04848'],
  skull: ['Somebody', 11, 'He won\'t say who he was.', { crit: .035 }, '#f0f0f0'],
  hymn: ['Borrowed Hymnal', 13, 'It was due back eleven years ago.', { xp: .06 }, '#7a5030'],
  gift: ['Unopened Present', 15, 'It has your name on it. It isn\'t your birthday.', { luck: .25 }, '#e04848'],
  gem: ['Shopkeeper\'s Diamond', 18, 'It is glass. Nobody has noticed.', { gold: .1, haste: .04 }, '#6ac8ff'],
});

// ---------- pictures ----------
const tile6C = {};
function tile6(x, y, s) { const k = x + ',' + y; if (tile6C[k]) return tile6C[k]; if (!PX.img6) return ''; const o = mk(96, 96), g = o.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(PX.img6, x, y, s, s, 0, 0, 96, 96); const b = atob(o.toDataURL().split(',')[1]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return tile6C[k] = URL.createObjectURL(new Blob([u], { type: 'image/png' })) + '#dk'; }
const kyrOf = g => g.slot === 't' ? KYR[g.tk] && KYR[g.tk][0] : /Pendant$/.test(g.n.split(' of ')[0]) ? KYR.pen[g.r || 0] : /Visor$/.test(g.n.split(' of ')[0]) ? KYR.vis[g.r || 0] : null;
const ownPic = g => { if (g.slot === 'bg' && typeof bagPicOf !== 'undefined') return bagPicOf(g); if (g.made === 'scale_boots') return larPic('scale_boots'); const b = bladeOf(g); if (b) return tile6(b[0] % 6 * 32, Math.floor(b[0] / 6) * 32, 32); const k = g.made ? null : kyrOf(g); return k ? tile6(k[0], k[1], 16) : ''; };
{ const g0 = gearImg; gearImg = g => { const s = ownPic(g); return s ? `<img class="px" alt="${esc(g.n)}" width="32" height="32" src="${s}">` : g0(g); }; }
{ const t0 = gearTip; gearTip = (a, g, how) => { const h = t0(a, g, how), b = bladeOf(g); return b && b[1] ? h.replace(/<br>Shop pays/, `<br><span style="color:${b[2]}">One hit in eight: it ${b[1]}.</span><br>Shop pays`) : h; }; }

// ---------- worn across the back ----------
function onBack(g, p) { const w = p.gear && p.gear.w, c = w && icoCv(icoOf(w)); if (!c || p.dead > 0) return; const f = p.face || 1; g.save(); g.translate(p.x - f * 4, p.y - 23); g.scale(f, -1); g.imageSmoothingEnabled = false; g.drawImage(c, -12, -12); g.restore(); }

// ---------- what the legendary ones do ----------
{ const h0 = hitMob; hitMob = (a, m, d, raw) => {
  h0(a, m, d, raw); if (raw || a.trkIn || a.blIn || !a.gear || m.dead > 0 || m.hp <= 0) return; const b = bladeOf(a.gear.w); if (!b || !b[1] || Math.random() > .125) return;
  a.blIn = 1; try { fx(a, a.gear.w.n, b[2]); if (b[4] === 'stun' && !MOBS[m.type].boss && !m.sg) m.stun = Math.max(m.stun || 0, 1.5); if (b[4] === 'heal') a.hp = Math.min(maxHp(a), a.hp + maxHp(a) * .06); h0(a, m, d * b[3], 1); } finally { a.blIn = 0; }
}; }
