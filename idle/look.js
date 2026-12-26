// Idle Hands - icons from the Dusk sheet, and houses and town things from The Fan-tasy Tileset. Both sheets are in pack2.js.

// ---------- icons ----------
// A tile from the sheet, made four times larger so it stays sharp at any size. "tint" repaints it in one color.
const duskC = {};
function dkCv(r, c, tint) {
  const [X, Y] = PACK.dusk, t = mk(24, 24), q = t.getContext('2d'); q.drawImage(PX.img2, X + c * 24, Y + r * 24, 24, 24, 0, 0, 24, 24);
  if (tint) { const im = q.getImageData(0, 0, 24, 24), d = im.data, T = toRgb(tint); for (let i = 0; i < d.length; i += 4) { const L = (Math.max(d[i], d[i + 1], d[i + 2]) + Math.min(d[i], d[i + 1], d[i + 2])) / 510, f = L / .52; if (L < .13) continue; for (let j = 0; j < 3; j++) { const v = T[j] * Math.min(1, f); d[i + j] = f > 1 ? v + (255 - v) * (f - 1) * .85 : v; } } q.putImageData(im, 0, 0); }
  return t;
}
function dkTile(r, c, tint) {
  const k = r + ',' + c + ',' + (tint || ''); if (duskC[k]) return duskC[k]; if (!PX.on) return ''; const t = dkCv(r, c, tint);
  const o = mk(96, 96), g = o.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(t, 0, 0, 96, 96); const b = atob(o.toDataURL().split(',')[1]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return duskC[k] = URL.createObjectURL(new Blob([u], { type: 'image/png' })) + '#dk';
}
const DKUI = { 'bag#a5713f': [0, 13], 'bag#a5784a': [0, 13], 'scroll#e8d8a8': [0, 10], 'gold#ffc928': [5, 13], 'coin#ffd76a': [5, 15], 'coin#fff0b0': [5, 13], 'h#a8b4c8': [12, 1], 'w#ffb45a': [4, 9], 'tree#ffd76a': [13, 5], 'heart#e0707a': [6, 13] };
{ const a0 = art; art = (kind, c) => kind === 'dk' ? dkTile(...c.split(',').map((v, i) => i < 2 ? +v : v)) || a0('scroll', '#e8d8a8') : (DKUI[kind + c] && dkTile(...DKUI[kind + c])) || a0(kind, c); }
const DKI = {
  tin_ore: [0, 1], iron_ore: [0, 3], dusk_ore: [0, 3, '#9a5ae0'], star_ore: [0, 0, '#4ad8e8'], tin_bar: [2, 8], iron_bar: [2, 10], dusk_bar: [2, 10, '#a56af0'], star_bar: [2, 7, '#5ae0ee'], feverleaf: [1, 7], emberbloom: [1, 7, '#f0692a'], alder: [2, 3], ironbark: [2, 2], alder_plank: [2, 0], bark_plank: [2, 0, '#8a6a50'],
  rough_hide: [0, 10, '#c09060'], boar_hide: [0, 10, '#8a5236'], soft_leather: [14, 3], boar_leather: [14, 3, '#8a4a34'], veil_silk: [0, 10, '#c49aee'], drowned_sigil: [9, 9], toll_seal: [4, 12], mend_draught: [3, 3], ghost_tonic: [4, 1], ember_elixir: [6, 3, '#ff8a2a'],
  tin_sword: [7, 0], iron_maul: [10, 8], dusk_glaive: [10, 1, '#a56af0'], star_blade: [7, 7], hide_jerkin: [13, 0], boar_mail: [13, 0, '#a86a44'], veil_robe: [13, 2], tide_plate: [13, 1, '#5fc0a8'],
};
const itemSrc = id => { const LP = typeof larPic !== 'undefined' && larPic(id); if (LP) return LP; if (THING[id]) return toolSrc(...THING[id]); const i = ITEMS[id], d = DKI[id] && dkTile(...DKI[id]); return d || art(i.slot || KIND[id] || (i.t === 'refined' ? 'bar' : i.t === 'potion' ? 'potion' : 'ore'), i.c); };
itemImg = id => `<img class="px" alt="${ITEMS[id].n}" width="32" height="32" src="${itemSrc(id)}">`;
// Gear looks like its name. The better it is, the finer the picture: poor, good, rare, epic, legendary.
const DKG = {
  Hook: [[8, 6]], Cleaver: [[9, 1], [9, 1], [9, 3], [8, 8], [8, 7]], Pike: [[10, 0], [10, 4], [10, 1], [10, 5], [10, 5]], Wand: [[8, 0], [8, 0], [8, 2], [8, 3], [8, 4]], Staff: [[8, 1], [8, 0], [8, 2], [8, 3], [8, 4]], Censer: [[8, 1], [8, 1], [8, 2], [8, 3], [8, 3]], Hatchet: [[11, 0], [11, 1], [11, 2], [11, 3], [11, 4]], Ladle: [[11, 8]], Bow: [[11, 6], [11, 6], [12, 8], [12, 8], [12, 8]], Sword: [[7, 0], [7, 2], [7, 7], [7, 8], [7, 6]], Shortsword: [[7, 0]], Blade: [[7, 7]], Glaive: [[10, 3]], Maul: [[10, 8]],
  Coat: [[13, 0], [13, 3], [13, 2], [13, 2], [13, 2]], Hauberk: [[13, 1]], Wraps: [[13, 0]], Cuirass: [[13, 1]], Mantle: [[13, 3], [13, 3], [13, 2], [13, 2], [13, 2]], Jerkin: [[13, 0]], Mail: [[13, 1]], Plate: [[13, 1]], Hood: [[12, 0]], Helm: [[12, 1]], Cap: [[12, 3]], Visor: [[12, 1]], Hat: [[12, 2]],
  Boots: [[15, 3], [15, 3], [15, 1], [15, 2], [15, 2]], Treads: [[15, 1]], Clogs: [[15, 0]], Greaves: [[15, 1]], Locket: [[14, 7], [14, 6], [13, 6], [15, 6], [15, 8]], Ring: [[3, 15], [3, 14], [2, 14], [2, 13], [2, 11]], 'Lantern Charm': [[14, 6], [13, 8], [13, 8], [15, 8], [15, 8]], Knucklebone: [[1, 5], [2, 4], [2, 5], [2, 6], [2, 6]], Charm: [[14, 7], [13, 8], [15, 6], [13, 6], [15, 8]],
};
const DKS = { w: 'Sword', a: 'Jerkin', h: 'Helm', b: 'Boots', c: 'Locket' };
const dkOf = g => { const own = g.made && DKI[g.made]; if (TOOL_SKILL[g.slot]) return null; const k = Object.keys(DKG).find(k => String(g.n).split(' of ')[0].endsWith(k)) || DKS[g.slot], L = DKG[k]; return k ? own || L[Math.min(L.length - 1, g.r || 0)] : null; };
const gearSrc = g => { const pic = ownPic(g); if (pic) return pic; const d = dkOf(g); return d ? dkTile(...d) : ''; };
{ const g0 = gearImg; gearImg = g => { const s = gearSrc(g); return s ? `<img class="px" alt="${esc(g.n)}" width="32" height="32" src="${s}">` : g0(g); }; }
const DKB = { hp: '3,3', regen: '3,1', arm: '13,1', atk: '7,0', range: '11,6', gold: '5,15', abp: '8,1', crit: '9,1', leech: '2,6', gather: '11,0', yield: '0,3', thrift: '2,10', learn: '15,5', bag: '0,14', move: '15,3', xp: '12,5', luck: '14,8', haste: '13,4', pow: '7,9', dot: '5,1', aoe: '1,8', thorn: '14,0', holdt: '14,1', sidesh: '7,13', shield: '14,1', grparm: '13,1', grp: '14,2', hush: '0,9', lampr: '6,8', lampt: '11,10', pet: '1,5', whist: '2,15', snare: '0,15', cap_unmoved: '14,1', cap_through: '8,7', cap_echo: '7,13', cap_lamp: '11,13', cap_roof: '1,9', cap_back: '6,13', cap_home: '1,10', cap_banner: '13,2', cap_fire: '1,8', cap_dawn: '4,8', cap_pin: '12,7', cap_two: '2,4' };
function packReady() { COIN = `<img class="px gc" alt="gold" width="14" height="14" src="${art('gold', '#ffc928')}">`; }
if (PX.on) packReady();
for (const k in DKB) BONUS[k] = ['dk', DKB[k]];

// ---------- houses, shops and town things ----------
// Roofs, cloth and stone can each be painted another color, so no two shops look the same.
const RC = { slate: '#5a78b4', red: '#c8503e', green: '#5e9a58', coal: '#5e5a6c', brown: '#a8683e', plum: '#8a62b4', teal: '#3f969a', rust: '#c87238' };
const roof = (c, cloth, stone) => [...(c ? [['roof', c]] : []), ...(cloth ? [['cloth', cloth]] : []), ...(stone ? [['stone', stone]] : [])];
const built = (n, R, o = {}) => { const [, , w, h] = PACK[n], W = w * U + 8, H = h * U + 8; return [W, H, p => {
  if (!PX.on) return; const g = p.g; g.canvas.keep = 1; if (o.sh !== 0) { g.fillStyle = 'rgba(8,4,14,.3)'; g.beginPath(); g.ellipse(W / 2 + 3, H - 6, w * U * (o.sh || .47), Math.min(11, h * U * .12), 0, 0, 7); g.fill(); }
  g.save(); if (o.flip) { g.translate(W, 0); g.scale(-1, 1); } const s = pxSheet(n, R && R.length ? R : undefined); g.imageSmoothingEnabled = false; g.drawImage(s, 0, 0, s.fw, s.height, W / 2 - w * U / 2, H - 5 - h * U, w * U, h * U); g.restore();
  if (o.sign) { const [x, y, r, c, t] = o.sign, X = W / 2 + x, Y = H - 5 + y; g.fillStyle = '#3a2418'; g.fillRect(X - 15, Y - 15, 30, 30); g.fillStyle = '#a8794a'; g.fillRect(X - 13.5, Y - 13.5, 27, 27); g.fillStyle = '#c89a62'; g.fillRect(X - 13.5, Y - 13.5, 27, 3); const [DX0, DY0] = PACK.dusk; g.imageSmoothingEnabled = false; g.drawImage(PX.img2, DX0 + c * 24, DY0 + r * 24, 24, 24, X - 12, Y - 12, 24, 24); }
  if (o.more) o.more(g, W, H, p); g.imageSmoothingEnabled = true;
}]; };
const gable = o => built('ho1', roof(o[0], 0, o[1]), o[2]);
Object.assign(PROPS, {
  stable: gable([RC.brown, '#b8a488', { sign: [0, -62, 2, 15] }]), forge: gable([RC.coal, '#a09a98', { sign: [0, -62, 10, 8], more: (g, W, H) => { const x = W / 2 + 34, y = H - 5 - 150; g.fillStyle = '#3a3440'; g.fillRect(x - 10.5, y, 21, 52); g.fillStyle = '#8a8490'; g.fillRect(x - 9, y + 1.5, 18, 49); g.fillStyle = '#aaa4b0'; g.fillRect(x - 9, y + 1.5, 4.5, 49); g.fillStyle = '#3a3440'; g.fillRect(x - 12, y, 24, 4.5); } }]),
  shop: gable([RC.green, 0, { sign: [0, -62, 2, 2] }]), bank: built('ho3', roof(RC.slate, 0, '#aeb4c4'), { sign: [62, -76, 5, 13] }), ah: built('ho3', roof(RC.red), { flip: 1, sign: [-62, -76, 5, 15] }), kitchen: built('ho2', roof(RC.rust), { sign: [-52, -56, 1, 3] }), store: built('ho4', roof(RC.plum, '#e8c8f0'), { sign: [-44, -92, 14, 1] }),
  board: built('bull'), post: [40, 52, PROPS.post[2]],
  house: gable([0]), hA: gable([RC.red]), hB: gable([RC.teal, 0, { flip: 1 }]), hC: built('ho2', roof(RC.slate)), hD: built('ho4', roof(RC.green, '#d8e8c0')), hE: built('ho2', roof(0), { flip: 1 }), hF: gable([RC.brown]),
  windmill: gable([RC.red]), barn: built('ho2', roof(RC.red, 0, '#b88a6a'), { sign: [-52, -56, 2, 1] }),
  door: built('gate', [['stone', '#8a8494']], { more: (g, W, H, p) => { const x = W / 2, y = H - 5; g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#0c0812'; g.fillRect(x - 46, y - 96, 92, 94); g.beginPath(); g.arc(x, y - 94, 45, Math.PI, 0); g.fill(); g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 5; i++) { g.fillStyle = `rgba(232,194,90,${.42 - i * .08})`; g.fillRect(x - 40 + i * 5, y - 6 - i * 9, 80 - i * 10, 3); } p.glow(x, y - 60, 40, '#ff9a3a', .22); } }),
  well: built('welh', roof(RC.red)), hay: built('hays'), barrel: built('barl', 0, { sh: .5 }), crate: built('crM', 0, { sh: .5 }), crateL: built('crL'), logs: built('stmp'), stall: built('awn', roof(0, '#f08a7a')), table: built('tabl'), trough: built('crW'), sack: built('sakk'), banner: built('bann', [[230, 320, '#c8483e']], { sh: .3 }), lamp: built('lpost', 0, { sh: .16 }),
});
// Lowmere, laid out again around the bigger houses. Everything keeps clear of the roads.
SET.town = [...Object.keys(TOWN_SPOTS).map(k => [k, TOWN_SPOTS[k].x, TOWN_SPOTS[k].y]), ['fountain', 960, 664], ['stall', 1165, 782], ['hB', 250, 500], ['hC', 250, 850], ['hA', 590, 1060], ['hD', 1430, 1070], ['hF', 1680, 830], ['well', 440, 690], ['hay', 560, 532], ['trough', 392, 530], ['crateL', 1335, 532], ['barrel', 1108, 768], ['sack', 1220, 790], ['table', 380, 700], ['banner', 1500, 560], ['banner', 1702, 560]];
for (const z in SET) SET[z] = SET[z].map(([t, x, y], i) => [t === 'house' ? { fields: 'house', orchard: 'hB', kiln: 'hC' }[z] || t : t, x, y]);
Object.assign(LAND.town, { g: 4 });
