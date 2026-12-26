// Idle Hands - the PCs: what fits what, how hot it gets, and how many games each one runs. No DOM.

// need: what the board must have. A board decides the processor socket, the memory type and how much of it.
const PARTS = {
  b1: { n: 'Grannit 370 board', k: 'board', sock: '370', ram: 'SDR', slots: 2, max: 256, ncpu: 1, vid: 'AGP', on: 64, watt: 18, usd: 30, size: 0, d: 'The one the family PC came with. Two memory slots, and basic graphics built in.' },
  b2: { n: 'Epoch A7 board', k: 'board', sock: 'A', ram: 'DDR', slots: 3, max: 512, ncpu: 1, vid: 'AGP', on: 0, watt: 26, usd: 75, size: 0, d: 'Takes Athena chips and DDR memory. No built-in graphics, so it needs a card.' },
  b3: { n: 'Meridian 939 board', k: 'board', sock: '939', ram: 'DDR', slots: 4, max: 1024, ncpu: 1, vid: 'PCI-E', on: 0, watt: 34, usd: 165, size: 1, d: 'New this autumn. Four slots, big memory, the new kind of graphics card.' },
  b4: { n: 'Cathedral dual board', k: 'board', sock: '940', ram: 'DDR', slots: 6, max: 1024, ncpu: 2, vid: 'PCI-E', on: 0, watt: 55, usd: 420, size: 2, d: 'A server board. The only one here with two processor sockets.' },
  c1: { n: 'Pentalon 900', k: 'cpu', sock: '370', mhz: 900, watt: 30, usd: 20, d: 'Came with the family PC.' },
  c2: { n: 'Pentalon 1700', k: 'cpu', sock: '370', mhz: 1700, watt: 48, usd: 60, d: 'The fastest thing the old socket takes.' },
  c3: { n: 'Athena XP 2600', k: 'cpu', sock: 'A', mhz: 2600, watt: 68, usd: 95, d: 'Honest work. Wants a better cooler than the one in the box.' },
  c4: { n: 'Athena XP 3200', k: 'cpu', sock: 'A', mhz: 3300, watt: 82, usd: 170, d: 'As far as Socket A goes.' },
  c5: { n: 'Athena 64 4000', k: 'cpu', sock: '939', mhz: 4200, watt: 90, usd: 260, d: 'Sixty-four bits. Nobody has found the second thirty-two.' },
  c6: { n: 'Athena Dual 4800', k: 'cpu', sock: '939', mhz: 5700, watt: 112, usd: 430, d: 'Two cores in one chip. Runs like an oven with opinions.' },
  c7: { n: 'Cathedral 250', k: 'cpu', sock: '940', mhz: 4200, watt: 90, usd: 390, d: 'Sold in ones. The board takes two.' },
  k1: { n: 'Copper tower', k: 'cool', cool: 46, watt: 2, usd: 26, d: 'Replaces the little fan that comes in the box.' },
  k2: { n: 'Water loop', k: 'cool', cool: 74, watt: 10, usd: 120, d: 'It gurgles. That is normal. Probably.' },
  r1: { n: '256 MB SDR stick', k: 'ram', ram: 'SDR', mb: 256, watt: 4, usd: 16, d: 'For older boards.' },
  r2: { n: '256 MB DDR stick', k: 'ram', ram: 'DDR', mb: 256, watt: 4, usd: 26, d: 'For newer boards. The notch is in a different place.' },
  r3: { n: '512 MB DDR stick', k: 'ram', ram: 'DDR', mb: 512, watt: 5, usd: 48, d: 'Twice the memory in one slot.' },
  r4: { n: '1 GB DDR stick', k: 'ram', ram: 'DDR', mb: 1024, watt: 7, usd: 110, d: 'Only the 939 and dual boards can see all of it.' },
  v1: { n: 'Radiance 9200, 128 MB', k: 'vid', vid: 'AGP', vmb: 128, watt: 22, usd: 45, d: 'Plain, quiet, does the job.' },
  v2: { n: 'Radiance 9800, 256 MB', k: 'vid', vid: 'AGP', vmb: 256, watt: 48, usd: 140, d: 'There is a dragon on the box.' },
  v3: { n: 'Nova 6600, 256 MB', k: 'vid', vid: 'PCI-E', vmb: 256, watt: 50, usd: 175, d: 'The new slot. It will not go in an old board.' },
  v4: { n: 'Nova 6800, 512 MB', k: 'vid', vid: 'PCI-E', vmb: 512, watt: 80, usd: 370, d: 'Two dragons.' },
  p1: { n: '150 W supply', k: 'psu', cap: 150, usd: 15, d: 'Hums.' },
  p2: { n: '350 W supply', k: 'psu', cap: 350, usd: 45, d: 'Hums louder.' },
  p3: { n: '550 W supply', k: 'psu', cap: 550, usd: 95, d: 'Dims the hallway light.' },
  f1: { n: 'Case fan', k: 'fan', cool: 5, watt: 3, usd: 10, d: 'Moves the warm air out. 5\u00b0 cooler all round.' },
  f2: { n: 'Delta screamer', k: 'fan', cool: 9, watt: 9, usd: 28, d: '9\u00b0 cooler. Your neighbors know about it.' },
  e1: { n: 'Midi tower', k: 'case', fans: 3, size: 1, usd: 55, d: 'Room for three fans and a standard board.' },
  e2: { n: 'Full tower', k: 'case', fans: 5, size: 2, usd: 130, d: 'Fits anything, including the cat.' },
  e0: { n: 'Beige family tower', k: 'case', fans: 1, size: 0, usd: 20, d: 'One fan mount and a sticker of a dolphin.' },
};
const KINDN = { case: 'Cases', board: 'Motherboards', cpu: 'Processors', cool: 'Coolers', ram: 'Memory', vid: 'Graphics cards', psu: 'Power supplies', fan: 'Case fans' };
const PC_NAMES = ['Family PC', 'Bedroom PC', 'Closet PC', 'Kitchen PC'], USED_PC = 120, ROOM_T = 26;
const newPc = () => ({ case: 'e0', board: 'b1', cpu: ['c1'], cool: [], ram: ['r1'], vid: '', psu: 'p1', fan: [] });
// What one game window needs. The Light client module makes it smaller.
const clientNeed = () => has('lite') ? { mhz: 580, mb: 140, vmb: 20 } : { mhz: 800, mb: 190, vmb: 32 }, winMb = () => G.inst.tidy ? 30 : 60;

// ---------- slots ----------
const slotKind = s => s.replace(/\d+$/, ''), slotNo = s => +(s.match(/\d+$/) || [0])[0];
const slotGet = (pc, s) => { const k = slotKind(s); return Array.isArray(pc[k]) ? pc[k][slotNo(s)] || '' : pc[k] || ''; };
function slotsIn(pc) {
  const b = PARTS[pc.board], c = PARTS[pc.case], L = ['case', 'board', 'psu', 'vid'], n = (k, q) => { for (let i = 0; i < q; i++) L.push(k + i); };
  if (b) { n('cpu', b.ncpu); n('cool', b.ncpu); n('ram', b.slots); } n('fan', c ? c.fans : 0); if (pc.hdd) n('hdd', 2); return L;
}
// Why a part can't go in a slot, or '' when it can. Power is checked too, so no part can stop a PC from starting.
const fitWhy = (pc, s, id) => fitShape(pc, s, id) || powerWhy(pc, s, id);
function powerWhy(pc, s, id) {
  const p = PARTS[id], k = slotKind(s), q = copyPc(pc), was = pcStats(pc); if (k === 'psu') return p.cap < was.watt && p.cap <= was.cap ? `It gives ${p.cap} W and this PC wants ${was.watt} W.` : '';
  if (k === 'board') Object.assign(q, { cpu: [], cool: [], ram: [], vid: '' }); if (Array.isArray(q[k])) q[k][slotNo(s)] = id; else q[k] = id; const r = pcStats(q);
  return q.psu && r.watt > r.cap && r.watt > was.watt ? `That would need ${r.watt} W, and the supply gives ${r.cap} W. Fit a bigger supply first.` : '';
}
function fitShape(pc, s, id) {
  const p = PARTS[id], b = PARTS[pc.board], c = PARTS[pc.case]; if (!p) return 'No such part.'; if (p.k !== slotKind(s)) return 'That isn\'t what this slot is for.'; if (!slotsIn(pc).includes(s)) return 'There is no slot for it.';
  if (p.k === 'board') return c.size < p.size ? `Too big for the ${c.n}.` : ''; if (p.k === 'case') return b && p.size < b.size ? `The ${b.n} won\'t fit in it.` : '';
  if (p.k === 'cpu') return p.sock !== b.sock ? `Wrong socket. This board takes Socket ${b.sock}, and that is a Socket ${p.sock} chip.` : '';
  if (p.k === 'ram') return p.ram !== b.ram ? `This board takes ${b.ram} memory. That stick is ${p.ram}.` : p.mb > b.max ? `This board can only use ${b.max} MB in each slot.` : '';
  if (p.k === 'vid') return !b ? 'Fit a motherboard first.' : p.vid !== b.vid ? `This board has an ${b.vid} slot. That card is ${p.vid}.` : ''; return '';
}
const drawer = () => G.drawer = G.drawer || {}, stow = id => { if (id) drawer()[id] = (drawer()[id] || 0) + 1; };
function takeOut(i, s) {
  const pc = G.pcs[i], id = slotGet(pc, s), k = slotKind(s); if (!id || k === 'case') return ''; if (k === 'board') { for (const q of ['cpu', 'cool', 'ram']) { pc[q].forEach(stow); pc[q] = []; } stow(pc.vid); pc.vid = ''; }
  if (Array.isArray(pc[k])) pc[k][slotNo(s)] = ''; else pc[k] = ''; stow(id); return id;
}
function fitPart(i, s, id) {
  const pc = G.pcs[i]; if (!(drawer()[id] > 0)) return 'You don\'t have one of those spare.'; const e = fitWhy(pc, s, id); if (e) return e; const k = slotKind(s), old = slotGet(pc, s); if (--drawer()[id] <= 0) delete drawer()[id];
  if (k === 'board') takeOut(i, 'board'); else stow(old); if (Array.isArray(pc[k])) pc[k][slotNo(s)] = id; else pc[k] = id;
  if (k === 'case') pc.fan.splice(PARTS[id].fans).forEach(stow); return '';
}

// ---------- does it run ----------
function pcStats(pc) {
  const P = k => PARTS[k], b = P(pc.board), L = q => (pc[q] || []).filter(Boolean), out = { mhz: 0, mb: 0, vmb: 0, watt: 0, cap: 0, temp: ROOM_T, clients: 0, why: '', lim: '' };
  const all = [pc.board, pc.vid, ...L('cpu'), ...L('cool'), ...L('ram'), ...L('fan'), ...L('hdd')].filter(Boolean); out.watt = all.reduce((s, k) => s + (P(k).watt || 0), 0) + (L('hdd').length ? 4 : 12); out.cap = pc.psu ? P(pc.psu).cap : 0;
  out.mb = L('ram').reduce((s, k) => s + P(k).mb, 0); out.vmb = pc.vid ? P(pc.vid).vmb : b ? b.on : 0;
  const air = L('fan').reduce((s, k) => s + P(k).cool, 0) - out.watt / 11; let hot = ROOM_T;
  if (b) for (let i = 0; i < b.ncpu; i++) { const c = P(pc.cpu[i]); if (!c) continue; const k = P(pc.cool[i]), t = Math.max(ROOM_T + 4, ROOM_T + c.watt - (k ? k.cool : 14) - air), f = t <= 72 ? 1 : Math.max(.4, 1 - (t - 72) / 25 * .6); hot = Math.max(hot, t); out.mhz += c.mhz * f; }
  out.temp = Math.round(hot); const clean = out.mhz; if (G.bug && G.bug.ad) out.mhz *= .8; if (G.bug && G.bug.zomb) out.mhz *= .85; if (clean >= clientNeed().mhz) out.mhz = Math.max(out.mhz, clientNeed().mhz); out.mhz = Math.round(out.mhz);
  out.why = !b ? 'It has no motherboard.' : !L('cpu').length ? 'It has no processor.' : !L('ram').length ? 'It has no memory. It beeps at you.' : !out.vmb ? 'It has no graphics card, so the screen stays black.' : !pc.psu ? 'It has no power supply.' : out.watt > out.cap ? `It wants ${out.watt} W and the supply gives ${out.cap} W. It clicks and goes off.` : '';
  if (!out.why) { const n = clientNeed(), q = /* memory alone decides how many game windows fit */ [[Math.floor((out.mb - winMb()) / n.mb), 'the memory']]; out.clients = Math.max(0, q[0][0]); out.lim = q[0][1]; if (hot >= 97) { out.hot = 1; out.lim = 'the heat. It needs a better cooler'; out.clients = Math.min(1, out.clients); } out.each = { cpu: Math.floor(out.mhz / n.mhz), ram: Math.max(0, Math.floor((out.mb - winMb()) / n.mb)), vid: Math.floor(out.vmb / n.vmb) }; }
  return out;
}
let rigStats = () => { const L = (G.pcs || []).map(pcStats), s = k => L.reduce((t, r) => t + r[k], 0); return { per: L, clients: s('clients'), watt: s('watt'), cap: s('cap'), mhz: s('mhz'), mb: s('mb'), power: L.some(r => !r.why) }; };
const cpuBoost = () => clamp(1 + (Math.max(0, ...(rigStats().per || []).map(r => r.why ? 0 : r.mhz)) - 900) / 900 * .15, 1, 1.8);
const resale = id => Math.floor(PARTS[id].usd * .5);
// PartsBarn takes anything back for the full price within two weeks, fitted or not.
const BACK_D = 14, boughtAt = id => (G.bought = (G.bought || []).filter(b => G.t - b.t < BACK_D * DAY)).findIndex(b => b.id === id), backFor = id => boughtAt(id) >= 0 ? PARTS[id].usd : resale(id);
const buyPart = id => { stow(id); (G.bought = G.bought || []).push({ id, t: G.t }); };
function partBack(id) { const D = drawer(); if (!(D[id] > 0)) return 0; const u = backFor(id), i = boughtAt(id); if (i >= 0) G.bought.splice(i, 1); if (--D[id] <= 0) delete D[id]; money(u, `${i >= 0 ? 'Returned to PartsBarn' : 'Sold a used part'}: ${PARTS[id].n}`); return u; }
const psuFor = w => Object.keys(PARTS).filter(k => PARTS[k].k === 'psu' && PARTS[k].cap >= w).sort((a, b) => PARTS[a].cap - PARTS[b].cap)[0];
const psuSpare = w => Object.keys(drawer()).filter(k => PARTS[k].k === 'psu' && PARTS[k].cap >= w)[0];
// What to do about a PC that wants more power than it gets.
function powerFix(pc) {
  const r = pcStats(pc); if (!pc.psu || r.watt <= r.cap) return ''; const s = psuSpare(r.watt); if (s) return `There's a ${PARTS[s].n} in the parts drawer. Fit that one and it starts.`; const p = psuFor(r.watt), b = [...pc.cool, pc.vid, ...pc.cpu, ...pc.ram].filter(Boolean).find(k => boughtAt(k) >= 0);
  return `A ${PARTS[p].n} would fix it, $${PARTS[p].usd} at PartsBarn.${b ? ` They also take the ${PARTS[b].n} back for the full $${PARTS[b].usd}.` : ''}`;
}
const pcDead = () => !!(G.pcs || []).length && G.pcs.every(p => pcStats(p).why) && G.pcs.some(p => p.psu && pcStats(p).watt > pcStats(p).cap);

// Nothing starts and nothing in the drawer would help: the one part Uncle Ray can spare. Nobody gets stuck at a dead computer.
function rayPart() {
  if (!G.pcs || G.pcs.some(p => !pcStats(p).why)) return ''; const pc = G.pcs[0], r = pcStats(pc), b = PARTS[pc.board], is = (k, s) => id => PARTS[id].k === k && !fitWhy(pc, s || k, id);
  const f = !b ? is('board') : !pc.cpu.some(Boolean) ? is('cpu', 'cpu0') : !pc.ram.some(Boolean) ? is('ram', 'ram0') : !r.vmb ? is('vid') : id => PARTS[id].k === 'psu' && PARTS[id].cap >= r.watt;
  const all = Object.keys(PARTS), more = id => PARTS[id].k === 'psu' && PARTS[id].cap > r.cap; if (!all.some(f)) return Object.keys(drawer()).some(more) ? '' : all.find(more) || '';
  return Object.keys(drawer()).some(f) ? '' : Object.keys(PARTS).filter(f).sort((p, q) => PARTS[p].usd - PARTS[q].usd)[0] || '';
}

// ---------- old saves ----------
const OLD_USD = { cpu1: 28, cpu2: 85, cpu3: 210, cpu4: 480, ram1: 16, ram2: 45, ram3: 110, psu1: 15, psu2: 60, psu3: 190, fan1: 12, fan2: 48, sink: 26 }, OLD_MHZ = { cpu1: 900, cpu2: 1800, cpu3: 2800, cpu4: 4600 }, OLD_MB = { ram1: 256, ram2: 512, ram3: 1280 };
const BUILDS = { 1: newPc(), 2: { case: 'e0', board: 'b1', cpu: ['c2'], cool: [], ram: ['r1', 'r1'], vid: '', psu: 'p1', fan: ['f1'] }, 3: { case: 'e1', board: 'b2', cpu: ['c3'], cool: ['k1'], ram: ['r3', 'r2'], vid: 'v1', psu: 'p2', fan: ['f1'] }, 4: { case: 'e1', board: 'b2', cpu: ['c4'], cool: ['k1'], ram: ['r3', 'r3'], vid: 'v1', psu: 'p2', fan: ['f1', 'f1'] } };
const pcCost = pc => [pc.case, pc.board, pc.vid, pc.psu, ...pc.cpu, ...pc.cool, ...pc.ram, ...pc.fan].filter(Boolean).reduce((s, k) => s + PARTS[k].usd, 0), copyPc = pc => JSON.parse(JSON.stringify(pc));
// The old case let you stack processors like bricks. Swap it for real PCs that run as many games, and pay back the difference.
function rigInit() {
  if (G.pcs && G.pcs.length) return; const o = G.rig; G.drawer = {}; if (!o || !o.parts || G.t < 700 && o.parts.length <= 3) { G.pcs = [newPc()]; delete G.rig; return; }
  const ids = o.parts.map(q => q.p), sum = (T, L) => L.reduce((s, k) => s + (T[k] || 0), 0); let n = clamp(Math.min(Math.floor(sum(OLD_MHZ, ids) / 800), Math.floor(sum(OLD_MB, ids) / 220)), 1, 16), worth = sum(OLD_USD, ids) + [0, 90, 410, 1360][o.cs || 0]; for (const k in o.tray) worth += (OLD_USD[k] || 0) * o.tray[k];
  G.pcs = []; while (n > 0 && G.pcs.length < 4) { const k = Math.min(4, n); G.pcs.push(copyPc(BUILDS[k])); n -= k; } const back = Math.max(0, Math.round(worth - G.pcs.reduce((s, p) => s + pcCost(p), 0) + 42)); delete G.rig;
  if (back) G.usd += back; mail('PartsBarn', 'Your computer, put right', `Hello,\n\nWe had a look at your PC. It had parts in it that no motherboard has ever held. We have rebuilt it properly, with one processor in one socket, and it runs as many games as it did before.${back ? `\n\nWe took back what didn't fit. $${back} is in your bank.` : ''}\n\nShut it down if you want to open the case and see inside.`);
}
// Parts bought before receipts were kept still count, going by what PigeonPay and the bank remember.
{ const s0 = sceneInit; sceneInit = () => { s0(); rigInit(); if (!G.bought) { G.bought = []; const seen = [...((G.pp || {}).tx || []), ...(G.ledger || [])]; for (const id in PARTS) { const L = seen.filter(q => G.t - q.t < BACK_D * DAY && String(q.why).includes(`PartsBarn: ${PARTS[id].n}`)); [...new Set(L.map(q => Math.round(q.t)))].forEach(t => G.bought.push({ id, t })); } } }; }

// ---------- PartsBarn ----------
const partSpecs = p => [['Speed', p.mhz && fmt(p.mhz) + ' MHz'], ['Socket', p.sock && (p.k === 'board' ? `${p.sock}${p.ncpu > 1 ? ', two of them' : ''}` : p.sock)], ['Memory slots', p.slots && `${p.slots}, ${p.ram}, up to ${p.max} MB each`], ['Size', p.mb && `${p.mb} MB ${p.ram}`], ['Graphics slot', p.k === 'board' && p.vid], ['Built-in graphics', p.on && p.on + ' MB'], ['Graphics memory', p.vmb && `${p.vmb} MB, ${p.vid}`], ['Supplies', p.cap && p.cap + ' W'], ['Cools', p.cool && p.cool + '\u00b0'], ['Holds', p.gb && p.gb + ' GB'], ['Fan mounts', p.k === 'case' && String(p.fans)], ['Uses', p.watt && p.watt + ' W']].filter(q => q[1]);
// Does it fit any PC the player has? Said on the page, like a good shop would.
const fitsPc = (pc, id) => { const L = slotsIn(pc).filter(s => slotKind(s) === PARTS[id].k); return L.length ? fitShape(pc, L[0], id) : 'There is no slot for it.'; };
// What would happen in the player's first PC with this part in it: too hot, or too much for the power supply.
function barnTry(id) {
  const p = PARTS[id], pc = copyPc(G.pcs[0]), k = p.k; if (k === 'cpu') { if (!PARTS[pc.board] || PARTS[pc.board].sock !== p.sock) pc.board = Object.keys(PARTS).find(k => PARTS[k].k === 'board' && PARTS[k].sock === p.sock); pc.cpu = [id]; }
  else if (Array.isArray(pc[k])) { const n = slotsIn(pc).filter(s => slotKind(s) === k).length; let i = 0; while (i < n && pc[k][i]) i++; pc[k][i < n ? i : 0] = id; } else pc[k] = id; return pc;
}
const barnPsu = id => { if (!G.pcs[0] || !/^(cpu|vid|cool|ram|fan|board)$/.test(PARTS[id].k)) return ''; const pc = barnTry(id), r = pcStats(pc); return pc.psu && r.watt > r.cap && !psuSpare(r.watt) ? psuFor(r.watt) : ''; };
function barnWarn(id) {
  const p = PARTS[id]; if (!G.pcs[0]) return ''; if (p.k === 'psu') { const w = pcStats(G.pcs[0]).watt; return p.cap < w ? `<br><span class="warn">Too small. Your ${PC_NAMES[0]} wants ${w} W.</span>` : ''; } if (!/^(cpu|vid|cool|ram|fan|board)$/.test(p.k)) return '';
  const pc = barnTry(id), r = pcStats(pc), L = [], c = pc.cool[0]; if (p.k === 'cpu' && r.temp > 72) L.push(`${r.temp >= 97 ? 'Gets far too hot' : 'Runs hot'} with ${c ? 'the cooler you have' : 'the fan from the box'}, about ${r.temp}\u00b0. ${c ? 'Buy a better cooler too.' : `Buy a cooler too, from $${PARTS.k1.usd}.`}`);
  if (pc.psu && r.watt > r.cap) { const s = psuSpare(r.watt), n = barnPsu(id); L.push(`Needs ${r.watt} W and your supply gives ${r.cap} W. ${s ? `Fit the ${PARTS[s].n} from your drawer first.` : n ? `It won't start without a bigger supply.` : ''}`); if (n) return `<br><span class="warn">${L.join(' ')}</span><br>${btn(`Buy it with a ${PARTS[n].n}, $${p.usd + PARTS[n].usd}`, 'partset', `${id}+${n}`, { dis: funds() < p.usd + PARTS[n].usd })}`; }
  return L.length ? `<br><span class="warn">${L.join(' ')}</span>` : '';
}
function barnFits(id) { const L = G.pcs.map((p, i) => [PC_NAMES[i], fitsPc(p, id)]), ok = L.filter(q => !q[1]).map(q => q[0]); return ok.length ? `<span class="good">Fits your ${ok.join(' and ')}</span>` : `<span class="bad">${L[0][1]}</span>`; }
function barnShop() {
  const T = Object.keys(KINDN), t = ui.tab.barn && KINDN[ui.tab.barn] ? ui.tab.barn : 'cpu', L = Object.keys(PARTS).filter(k => PARTS[k].k === t && k !== 'e0' && k !== 'c1'), d = drawer();
  return `<p>In your account: <b>${usd(G.usd)}</b>. Not sure what goes with what? We check it against your PC for you. Anything you change your mind about comes back within ${BACK_D} days for the full price. Your spare parts are listed at the bottom of this page.</p><p class="barnt">${T.map(k => btn(KINDN[k], 'tab', 'barn:' + k, { cls: t === k ? 'on' : '' })).join(' ')}</p>${table(['Part', 'What it does', 'Your PC', '>Price', ''], L.map(k => { const p = PARTS[k]; return `<tr><td><b>${p.n}</b><br>${d[k] ? `<span class="sm">You have ${d[k]} spare</span>` : ''}</td><td class="wr">${p.d}<br><span class="sm">${partSpecs(p).map(q => `${q[0]}: ${q[1]}`).join('. ')}</span></td><td class="wr">${barnFits(k)}${barnWarn(k)}</td><td class="r">$${p.usd}</td><td>${btn('Buy', 'part', k, { dis: funds() < p.usd })}</td></tr>`; }))}
  <h3>Your parts drawer</h3>${Object.keys(d).length ? `<p class="sm">Shut the computer down and open the case to fit these, or send them back.</p>${Object.keys(d).map(k => `<div class="row pfit"><span><b>${PARTS[k].n}</b>${d[k] > 1 ? ` x${d[k]}` : ''} <span class="sm">${barnFits(k)}</span></span><span class="sp"></span>${btn(`${boughtAt(k) >= 0 ? 'Return' : 'Sell'}, $${backFor(k)}`, 'psell', k)}</div>`).join('')}` : '<p class="sm">Empty. A part that\'s inside a PC has to come out before you can send it back.</p>'}
  <h3>Second-hand PCs</h3>${G.pcs.length < PC_NAMES.length ? `<div class="card"><b>An office's old PC, $${USED_PC}</b><p>One processor, 256 MB, still has somebody's screensaver. Runs one game window by itself, and you can upgrade it like any other.</p>${btn(`Buy one, $${USED_PC}`, 'usedpc', '', { dis: funds() < USED_PC })}</div>` : '<p>You own four computers. The wiring in your flat says that\'s enough.</p>'}`;
}
