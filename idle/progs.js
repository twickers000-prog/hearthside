// Idle Hands - programs. Tinkerbox 2.0: every bot is a program with a name, a look and the modules you picked for it. You build it, it gets a version, and that build is what you upload and sell.
const PGAME = { ed: ['Everdusk', 'puppet', '#46e0ff', '#3a6ad8'], dr: ['Driftway', 'router', '#7ae0d0', '#2a7a80'], sf: ['Shardfall', 'digger', '#c07aff', '#6a3aa8'], vx: ['Virus', 'pest', '#3ac46a', '#3aa655'] }, PMAX = 12;
const pGame = k => !MODULES[k] ? '' : MODULES[k].sf ? 'sf' : MODULES[k].dr ? 'dr' : 'ed', prList = () => (G.pr || (G.pr = { n: 1, L: [] })).L, prOf = id => prList().find(p => p.id === +String(id).replace(/^p/, ''));
const prGames = () => Object.keys(PGAME).filter(g => Object.keys(G.mods).some(k => pGame(k) === g)), prParts = g => Object.keys(G.mods).filter(k => pGame(k) === g);
const PSK = g => ({ ...SKIN0, pic: 0, bar: PGAME[g][2], ic: PGAME[g][3] }), prSkin = p => p.g === 'vx' ? { skin: 'smile', ...p.s, nm: p.nm } : { ...PSK(p.g), ...p.s }, prSale = () => prList().filter(p => p.g !== 'vx'), partOf = k => VXP[k] || MODULES[k];
const prNeed = k => (MODULES[k].req || []).filter(q => pGame(q) === pGame(k)), prDoes = k => ['Jobs', 'Exploits'].includes(MODULES[k].g) || ['dr_read', 'dr_haul', 'sf_dig'].includes(k);
function prAdd(p, k) { if (p.g === 'vx') { if (VXP[k] && vxCan(k) && !p.f.includes(k)) p.f.push(k); return; } if (!G.mods[k] || pGame(k) !== p.g || p.f.includes(k)) return; p.f.push(k); prNeed(k).forEach(q => prAdd(p, q)); }
function prDrop(p, k) { if (!p.f.includes(k)) return; p.f = p.f.filter(q => q !== k); if (p.g === 'vx') return; p.f.filter(q => prNeed(q).includes(k)).forEach(q => prDrop(p, q)); }
const prName = s => String(s || '').replace(/[^\w '.!-]/g, '').trim().slice(0, 18), prFile = n => `${String(n).toLowerCase().replace(/[^a-z0-9]/g, '') || 'program'}_setup.exe`;
const prTaken = (n, id) => { const q = n.toLowerCase(); return q === String(G.botName || '').toLowerCase() || Object.keys(OTH).some(k => prGames().includes(k === 'router' ? 'dr' : 'sf') && oName(k).toLowerCase() === q) || prList().some(p => p.id !== id && p.nm.toLowerCase() === q); };
function prNew(nm, g, f, s) { const P = G.pr || (G.pr = { n: 1, L: [] }), p = { id: P.n++, nm, g, f: [], s: { ...(s || {}) }, b: null, old: [], q: null, sh: null }; (f || []).forEach(k => prAdd(p, k)); P.L.push(p); prIcons(); return p; }
// What sort of thing it is, going by what's in it.
function prKind(f, g) {
  if (g === 'vx') return 'Virus';
  if (g === 'dr') return f.includes('dr_haul') ? 'Trading bot' : 'Price reader'; if (g === 'sf') return 'Digging bot'; const h = k => f.includes(k);
  if (h('party') || h('supply') && h('mule1')) return 'Bot for a whole crew'; if (h('quest')) return 'Levelling bot'; if (h('combat')) return h('gather') && (h('herbs') || h('refine')) && h('sell') ? 'Bot that does everything' : 'Hunting bot';
  if (h('sight') || h('speed') || h('blink')) return 'Cheat'; if (h('refine') || h('smith')) return 'Gathering and crafting bot'; return h('herbs') ? 'Gathering bot' : h('gather') ? 'Mining bot' : 'Program';
}

// ---------- does it still work? ----------
// Everdusk throws out bots that don't have an answer to what it has started looking for.
const PRNEED = { timer: () => 1, trail: () => 1, ask: f => f.includes('combat'), curfew: () => 1, ledger: f => f.includes('sell'), decoys: () => 1 };
const prMiss = (g, f) => g !== 'ed' ? [] : STRIKES.filter(s => strikeSeen(s.id) && PRNEED[s.id] && PRNEED[s.id](f) && !f.includes(s.fix)).map(s => s.fix);
const prWorks = (b, g) => !!b && (g === 'dr' ? !(G.dr && G.dr.shake) : g !== 'ed' ? true : !(G.hotfix > 0) && b.at >= (G.flags.brkT || 0) && !prMiss(g, b.f).length);
const prFeats = b => b.f.filter(k => !(b.st || []).includes(k) && !(G.stale || {})[k]);
const prSig = p => JSON.stringify([p.nm, p.f.slice().sort(), prSkin(p)]), prSame = (a, b) => a.length === b.length && a.every(k => b.includes(k));
// Why it would be worth building again. '' if it wouldn't.
function prWant(p) { const b = p.b; if (!b) return 'new'; if (p.g === 'ed' && b.at < (G.flags.brkT || 0)) return 'patch'; if ((b.st || []).some(k => p.f.includes(k) && G.mods[k] && !(G.stale || {})[k])) return 'tune'; return b.sig !== prSig(p) ? 'edit' : ''; }
function prVer(p) { if (!p.b) return '1.0'; const [a, b, c] = p.b.v.split('.').map(Number); return prSame(p.f, p.b.f) ? `${a}.${b}.${(c || 0) + 1}` : `${a}.${b + 1}`; }
const prHrs = p => p.g === 'vx' ? 2 + p.f.filter(k => !p.b || !p.b.f.includes(k)).reduce((s, k) => s + VXP[k].h, 0) : !p.b ? Math.round(2 + p.f.length * .2) : 1 + Math.round(p.f.filter(k => !p.b.f.includes(k)).length * .5);
function prStop(p) {
  if (p.g === 'vx') return !p.f.some(k => VXP[k].g === 'does') ? 'It doesn\'t do anything to anybody yet. Tick something.' : prWant(p) ? '' : 'same';
  if (!p.f.some(prDoes)) return p.f.length ? 'It doesn\'t do any work yet. Give it one of the jobs.' : 'It\'s empty. Tick what it should be able to do.';
  if (p.g === 'ed' && G.hotfix > 0) return `Everything in Everdusk has moved. ${appName()} needs its hotfix first, and then I can build this one.`; return prWant(p) ? '' : 'same';
}
function prNotes(p) { const b = p.b; if (!b) return 'First version'; const n = p.f.filter(k => !b.f.includes(k)), o = b.f.filter(k => !p.f.includes(k)), L = []; if (n.length) L.push('Added ' + n.map(k => partOf(k).n).join(', ')); if (o.length) L.push('Took out ' + o.map(k => partOf(k).n).join(', ')); if (b.nm !== p.nm) L.push(`Used to be called ${b.nm}`); if (prWant(p) === 'patch') L.push(`Works with Everdusk ${verNo()}`); if ((b.st || []).some(k => p.f.includes(k) && !(G.stale || {})[k])) L.push('Retuned'); if (!L.length) L.push(p.g === 'vx' ? 'New face' : 'New look'); return L.join('. '); }
function prBuild(p) { if (p.q || prStop(p)) return false; const h = prHrs(p); p.q = { left: h, tot: h, v: prVer(p), n: prNotes(p), at: G.t, f: p.f.slice(), s: prSkin(p), nm: p.nm, sig: prSig(p) }; return true; }
function prTick(h) {
  const p = G.pr && G.pr.L.find(p => p.q); if (!p) return; const q = p.q; q.left -= h * (typeof idleBoost === 'function' ? idleBoost() : 1) * (typeof cpuBoost === 'function' ? cpuBoost() : 1) * (typeof vrBoost === 'function' ? vrBoost() : 1); if (q.left > 0) return;
  p.q = null; p.b = { v: q.v, at: q.at, f: q.f, s: q.s, nm: q.nm, sig: q.sig, st: q.f.filter(k => (G.stale || {})[k]) }; p.old.unshift([q.v, G.t, q.n]); p.old.length = Math.min(p.old.length, 12); prIcons(); emit('built', { p });
}
{ const t0 = tick; tick = dt => { const a = G.t; t0(dt); prTick((G.t - a) / 60); }; }
listeners.push((t, d) => { if (t === 'built' && !ui.skip) { toast(d.p.b.nm, `Version ${d.p.b.v} is finished. The file is ${prFileOf(d.p)}.`, 'good', 'prgo|p' + d.p.id); beep(660, .1, 'triangle', .1); beep(880, .12, 'triangle', .08, .1); } });

// ---------- pictures ----------
// Each program has two: the one you're working on, and the one on the box in the shop.
function prPaint(p, g, s) { if (g === 'vx') return pestIcon(p, s.nm || 'it'); if (s.pic > 0 && OPIC[s.pic]) return oPaint(p, s.pic, s.ic); if (g !== 'ed') return ICONS['op0_' + PGAME[g][1]](p); const q = Object.create(p), B = { '#b8c4d4': 0, '#eef4fc': .55, '#7c8ca0': -.35, '#8c9cb4': -.18 }; q.r = (x, y, w, h, k) => p.r(x, y, w, h, k in B ? B[k] < 0 ? blendH(s.ic, '#000000', -B[k]) : blendH(s.ic, '#ffffff', B[k]) : k); q.disc = (...a) => p.disc(...a); PUP0(q); }
function prIcons() { if (!G) return; for (const p of prList()) { ICONS['pr_' + p.id] = q => prPaint(q, p.g, prSkin(p)); ICONS['ps_' + p.id] = q => prPaint(q, p.g, { ...PSK(p.g), nm: p.nm, ...((p.sh || p.b || p).s) }); delete iconCache['pr_' + p.id]; delete iconCache['ps_' + p.id]; } }

// ---------- one way to dress any of them: yours, or one for sale ----------
// A key is 'me' (the Everdusk bot you run), 'router', 'digger', or 'p' and a number.
const lkOk = k => k === 'me' ? has('gather') : OTH[k] ? !!prParts(k === 'router' ? 'dr' : 'sf').length : !!prOf(k), lkGame = k => k === 'me' ? 'ed' : k === 'router' ? 'dr' : k === 'digger' ? 'sf' : prOf(k).g;
const lkName = k => k === 'me' ? appName() : OTH[k] ? oName(k) : prOf(k).nm, lkIcon = k => k === 'me' ? 'puppet' : OTH[k] ? k : 'pr_' + prOf(k).id;
const lkSkin = k => k === 'me' ? { ...PSK('ed'), ...G.skin, ic: skinOf().ic || PSK('ed').ic, bar: skinOf().bar } : OTH[k] ? { ...PSK(lkGame(k)), ...oSkin(k), ic: oSkin(k).icc } : prSkin(prOf(k));
function lkSet(k, o) {
  if (k === 'me') { setSkin(o); return; } if (OTH[k]) { const q = { ...o }; if ('ic' in q) { q.icc = q.ic; delete q.ic; } oSet(k, q); oWear(k); return; }
  const p = prOf(k); if (!p) return; p.s = { ...p.s, ...o }; delete iconCache['pr_' + p.id];
}
function lkRename(k, v) {
  const p = k[0] === 'p' && prOf(k), n = p ? prName(v) : k === 'me' ? String(v).replace(/[^\w ]/g, '').trim().slice(0, 14) : oTrim(v); if (!n || n === lkName(k)) return; if (prTaken(n, p ? p.id : -1)) return toast('Tinkerbox', `You already have a program called ${n}.`, 'bad');
  if (p) p.nm = n; else if (k === 'me') G.botName = n; else oSet(k, { nm: n }); buildIcons(); tasks();
}
function lkPreview(k) {
  const s = lkSkin(k), V = skinVars(s), st = Object.keys(V).map(q => `--${q}:${V[q]}`).join(';'), g = lkGame(k), ed = g === 'ed', line = { ed: 'Gather tin', dr: 'Cinder to Drum', sf: 'Digging' }[g];
  return `<div class="skp"><div class="win act skd" style="${st}"><div class="tb">${icon(lkIcon(k), 16)}<span>${esc(lkName(k))}${s.motto ? ' - ' + esc(s.motto) : ''}</span></div><div class="skpb"><div class="side"><button class="on" tabindex="-1"><b>${esc(G.accs[0] ? G.accs[0].name : 'You')}</b></button></div><div class="card"><b>Work</b><br>${line} <button tabindex="-1">Stop</button></div></div></div>
  <div class="skg ${ed && s.pulse ? 'pl' : ''}" style="--bot:${s.bar};${ed && !s.frame ? 'border-color:transparent' : ''}"><div class="skgb">${icon(lkIcon(k), 16)} <b>${esc(lkName(k))} ${esc(s.say || BARSAY)}</b></div>${ed && s.log ? '<span>&gt; click(412, 266) Tin Vein</span>' : ''}${ed ? `<canvas width="60" height="48" data-cur="${s.cur}|${s.bar}"></canvas>` : ''}</div></div>`;
}
const LKP = [['face', 'Window'], ['ink', 'Words'], ['sel', 'Highlight'], ['bar', 'Bar over the game'], ['ic', 'Picture']];
function lkLook(k) {
  const s = lkSkin(k), g = lkGame(k), base = PGAME[g][1], it = LKP.some(q => q[0] === ui.ski) ? ui.ski : 'face', now = BSKINS.findIndex((q, i) => q[1] === s.face && q[2] === s.ink && q[3] === s.sel && (q[4] === s.bar || (!i && s.bar === PGAME[g][2]))), chk = (f, n) => `<label><input type="checkbox" data-c="lkb" data-x="${k}:${f}" ${s[f] ? 'checked' : ''}> ${n}</label>`, pick0 = (c, f, L, v) => `<select data-c="${c}" data-x="${k}:${f}">${L.map(([q, n]) => `<option value="${q}" ${q === v ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
  return `${lkPreview(k)}<h3>Colors</h3><div class="osk">${BSKINS.map((q, i) => `<button data-a="lkscheme" data-x="${k}:${i}" class="${i === now ? 'on' : ''}" style="background:${q[1]};color:${readOn(q[2], q[1])}"><i style="background:${q[3]}"></i>${q[0]}</button>`).join('')}</div>
  <p class="row lkp"><span>Or one part at a time:</span>${LKP.map(([q, n]) => btn(`<i style="background:${s[q]}"></i>${n}`, 'lkpart', q, { cls: q === it ? 'on' : '' })).join('')}</p><div class="skw">${SWATCH.map(c => `<button data-a="lkcol" data-x="${k}:${it}:${c}" title="${c}" aria-label="${c}" class="${c === s[it] ? 'on' : ''}" style="background:${c}"></button>`).join('')}</div><p><label>Any other color <input type="color" data-c="lkcol" data-x="${k}:${it}" value="${s[it]}"></label></p>
  <h3>Picture</h3><div class="opc">${OPIC.map((q, i) => { const id = `lk${i}_${base}`; ICONS[id] = p => prPaint(p, g, { ...s, pic: i }); delete iconCache[id]; return `<button data-a="lkpic" data-x="${k}:${i}" class="${i === (s.pic || 0) ? 'on' : ''}" title="${q[0]}" aria-label="${q[0]}">${icon(id, 32)}</button>`; }).join('')}</div>
  <h3>Words and sounds</h3><p>Line in the title bar <input data-c="lktext" data-x="${k}:motto" maxlength="32" size="26" value="${esc(s.motto || '')}"></p><p>The bar over the game says <input data-c="lktext" data-x="${k}:say" maxlength="22" size="20" value="${esc(s.say || BARSAY)}"></p><p>When it starts, play ${pick0('lktext', 'snd', Object.entries(STARTS), s.snd)} ${btn('Listen', 'lksnd', k)}</p>
  ${g === 'ed' ? `<p>Its mouse is ${pick0('lktext', 'cur', Object.keys(CURS).map(q => [q, CURS[q][0]]), s.cur)}</p><p class="skcb">${chk('line', 'Line to whatever it is after')}${chk('log', 'List of clicks')}${chk('frame', 'Frame around the game')}${chk('pulse', 'Frame blinks slowly')}</p>` : ''}`;
}
const lkSplit = (x, n) => { const L = String(x).split(':'); return [...L.slice(0, n - 1), L.slice(n - 1).join(':')]; };
Object.assign(A, {
  lkscheme: x => { const [k, i] = lkSplit(x, 2), q = BSKINS[+i]; if (q && lkOk(k)) lkSet(k, { face: q[1], ink: q[2], sel: q[3], bar: +i ? q[4] : PGAME[lkGame(k)][2] }); }, lkpart: q => { ui.ski = q; }, lkcol: x => { const [k, f, c] = lkSplit(x, 3); if (lkOk(k)) { lkSet(k, { [f]: c }); beep(900, .03, 'triangle', .05); } }, lkpic: x => { const [k, i] = lkSplit(x, 2); if (lkOk(k)) lkSet(k, { pic: +i }); },
  lksnd: k => { if (!lkOk(k)) return; const g = G.skin; G.skin = { ...(g || {}), snd: lkSkin(k).snd }; startSound(); G.skin = g; },
});
Object.assign(C, {
  lkcol: (x, v) => { const [k, f] = lkSplit(x, 2); if (/^#[0-9a-f]{6}$/i.test(v) && lkOk(k)) lkSet(k, { [f]: v }); }, lkb: (x, v, e) => { const [k, f] = lkSplit(x, 2); if (lkOk(k)) lkSet(k, { [f]: e.checked ? 1 : 0 }); }, lkname: (k, v) => { if (lkOk(k)) lkRename(k, v); },
  lktext: (x, v) => { const [k, f] = lkSplit(x, 2); if (!lkOk(k)) return; lkSet(k, { [f]: f === 'say' ? String(v).trim().slice(0, 22) || BARSAY : String(v).trim().slice(0, 32) }); if (f === 'snd') A.lksnd(k); },
});

// ---------- the Programs page ----------
const PGRP = ['Jobs', 'Plans', 'Combat', 'Crew', 'Humanizers', 'Instruments', 'Exploits', 'Driftway', 'Shardfall'], prOpen = () => { const k = ui.prk; return k && k !== 'new' && lkOk(k) ? k : k === 'new' ? 'new' : has('gather') ? 'me' : prList()[0] ? 'p' + prList()[0].id : 'new'; };
const prMods = (L, f) => PGRP.concat([...new Set(L.map(k => MODULES[k].g))].filter(g => !PGRP.includes(g))).filter(g => L.some(k => MODULES[k].g === g)).map(g => `<h3>${g}</h3><div class="prm">${L.filter(k => MODULES[k].g === g).map(f).join('')}</div>`).join('');
const prFrom = g => { const own = { ed: 'me', dr: 'router', sf: 'digger' }[g]; return [...(g === 'vx' ? [] : [['all', `Everything in ${lkName(own)}`]]), ['none', 'Nothing. I\'ll tick what I want'], ...prList().filter(p => p.g === g).map(p => ['p' + p.id, `A copy of ${p.nm}`])]; };
const prAuto = g => { const w = g === 'vx' ? 'Virus' : 'Program'; let n = 1; while (prTaken(`${w} ${n}`, -1)) n++; return `${w} ${n}`; };
function progNew() {
  const L = prGames(), vx = G.stage >= 2, T = [...L, ...(vx ? ['vx'] : [])], g = T.includes(ui.prg) ? ui.prg : T[0]; if (!T.length) return '<h2>New program</h2><p>There\'s nothing to put in it yet. Build a module first.</p>';
  const F = prFrom(g), from = F.some(q => q[0] === ui.prfrom) ? ui.prfrom : F[0][0], no = g === 'vx' && !vrOpen();
  return `<h2>New program</h2><div class="prt">${T.map(q => `<button data-a="prg" data-x="${q}" class="${q === g ? 'on' : ''}">${icon({ ed: 'puppet', dr: 'router', sf: 'digger', vx: 'bug_vx' }[q], 32)}<span><b>${q === 'vx' ? 'Virus' : 'Bot for ' + PGAME[q][0]}</b><span class="sm">${{ ed: 'Runs in the game. You can sell it or give it away.', dr: 'Trades by itself.', sf: 'Digs by itself.', vx: 'Runs on other people\'s computers.' }[q]}</span></span></button>`).join('')}</div>${no ? '<p class="warn">I don\'t know how to write one of these. Somebody on LowTide must. There\'s a topic in General about the worst thing people ever let loose.</p>' : `<p>Name ${field('prnm', { max: g === 'vx' ? 16 : 18, size: 20, label: 'Name', enter: 'prmake' })} <span class="sm">Leave it empty for ${prAuto(g)}.</span></p>${F.length > 1 ? `<p>Start with <select data-c="prfrom" aria-label="Start with">${F.map(([q, n]) => `<option value="${q}" ${q === from ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></p>` : ''}${ui.prErr ? `<p class="bad"><b>${esc(ui.prErr)}</b></p>` : ''}<p>${btn('Create it', 'prmake', '', { cls: 'pri' })}</p>`}`;
}
// A finished one that's for sale, or out in the world, asks first. Anything else goes straight in the Recycle Bin.
const prAsk = p => p.sh ? `${p.nm} is for sale. If you delete it, it comes off The Shelf and ${Math.round(p.sh.u) || 'any'} customers lose it.` : p.v && p.v.st === 'out' ? `${p.nm} is still on ${fmt(Math.round(p.v.pc))} PCs. If you delete it, it stops everywhere.` : '';
function progHead(k) {
  const p = k[0] === 'p' && prOf(k), g = lkGame(k), own = !p, n = own ? prParts(g).length : p.f.length, w = p && prStop(p), kind = own ? `Runs on this computer. ${n} module${n === 1 ? '' : 's'}.` : g === 'vx' ? `Virus. Pretends to be "${VR_SKIN[prSkin(p).skin][0]}".` : `${prKind(p.f, g)} for ${PGAME[g][0]}. ${n} module${n === 1 ? '' : 's'}.`;
  const st = own ? '' : p.q ? `<div class="row"><span>Building ${p.q.v}</span><div class="sp">${meter(1 - p.q.left / p.q.tot)}</div><span class="num">${prList().find(q => q.q) === p ? hrs(p.q.left) : 'Queued'}</span>${btn('Cancel', 'prstop', k)}</div>` : w && w !== 'same' ? `<p class="warn">${esc(w)}</p>` : w === 'same' ? `<p class="good">Version ${p.b.v} is finished. The file is <b>${prFileOf(p)}</b>.</p>` : p.b ? `<p class="warn">${{ patch: `Everdusk ${verNo()} broke version ${p.b.v}. Build it again so it finds everything.`, tune: `Version ${p.b.v} still has the old tricks in it.`, edit: `You've changed it since version ${p.b.v}.${g === 'vx' && vxOut(p) ? ' Build it, and every PC that has it gets the new one.' : ''}` }[prWant(p)]}</p>` : '<p>Not built yet.</p>';
  return `<div class="prh"><div class="row">${icon(lkIcon(k), 32)}<div class="sp"><input class="prn" data-c="lkname" data-x="${k}" maxlength="${p ? 18 : 14}" value="${esc(lkName(k))}" aria-label="Name"> ${p && p.b ? `<b class="num">${p.b.v}</b>` : ''}<br><span class="sm">${kind}</span></div>${own ? '' : `${p.q || w === 'same' ? '' : btn(p.b ? `Build ${prVer(p)}, ${prHrs(p)} h` : `Build 1.0, ${prHrs(p)} h`, 'prbuild', k, { cls: 'pri', dis: !!w })}${btn('Copy', 'prdup', k)}${btn('Delete', 'prdel', k)}`}</div>${st}${p && ui.prdel === k && prAsk(p) ? `<div class="card lim"><b>${esc(prAsk(p))}</b><p>${btn('Delete it', 'prdel2', k)} ${btn('Keep it', 'prdel', '')}</p></div>` : ''}</div>`;
}
function progMain(k) {
  if (lkGame(k) === 'vx') return vxMain(k); const p = k[0] === 'p' && prOf(k), g = lkGame(k), t = ui.tab.prt === 'look' ? 'look' : ui.tab.prt === 'hist' && p ? 'hist' : 'feat', T = [['feat', p ? 'Features' : 'What\'s in it'], ['look', 'Look'], ...(p ? [['hist', 'Versions']] : [])];
  const feat = () => { if (!p) return `<p>Every module you install goes in here.</p>${prMods(prParts(g), q => `<div title="${esc(MODULES[q].d)}"><b>${MODULES[q].n}</b><span class="sm">${MODULES[q].d}</span></div>`)}`; const miss = prMiss(g, p.f); return `${miss.length ? `<p class="bad"><b>Everdusk throws it out without ${miss.map(q => MODULES[q].n).join(' and ')}.</b>${miss.some(q => !G.mods[q]) ? ' You haven\'t built that yet.' : ''}</p>` : ''}<p>Tick what this one can do. ${btn('Everything', 'prall', k)} ${btn('Nothing', 'prnone', k)}</p>${prMods(prParts(g), q => `<label class="${p.f.includes(q) ? 'on' : ''}"><input type="checkbox" data-c="prf" data-x="${k}:${q}" ${p.f.includes(q) ? 'checked' : ''}><span><b>${MODULES[q].n}</b><span class="sm">${MODULES[q].d}${(G.stale || {})[q] ? ' <b class="bad">Out of date.</b>' : ''}</span></span></label>`)}<p class="sm">Whoever buys it can look inside. That goes for other sellers, and for ${PGAME[g][0] === 'Everdusk' ? 'Lanternworks' : 'the people who run ' + PGAME[g][0]}.</p>`; };
  const hist = () => `${p.old.length ? p.old.map(([v, at, n]) => `<div class="card"><b>${v}</b> <span class="sm">${clock(at)}</span><br>${esc(n)}.</div>`).join('') : '<p>Nothing has been built yet.</p>'}`;
  return `${progHead(k)}<div class="tabs">${T.map(([q, n]) => btn(n, 'tab', 'prt:' + q, { cls: t === q ? 'on' : '' })).join('')}</div>${{ feat, look: () => lkLook(k), hist }[t]()}`;
}
function progTab() {
  const k = prOpen(), own = ['me', 'router', 'digger'].filter(lkOk), row = (q, s, del) => `<div class="pre">${btn(`${icon(lkIcon(q), 16)}<span><b>${esc(lkName(q))}</b><br><span class="sm" style="color:inherit">${s}</span></span>`, 'prgo', q, { cls: q === k ? 'on' : '' })}${del ? `<button class="prx" data-a="prdel" data-x="${q}" title="Delete ${esc(lkName(q))}" aria-label="Delete ${esc(lkName(q))}">x</button>` : ''}</div>`;
  const say = p => p.q ? 'Building' : !p.b ? 'Not built' : vxOut(p) ? `On ${fmt(Math.round(p.v.pc))} PCs` : prWant(p) === 'patch' ? 'Broken by the patch' : `Version ${p.b.v}${p.sh ? ', for sale' : ''}`, set = (h, L) => L.length ? `<h4>${h}</h4>${L.map(p => row('p' + p.id, say(p), 1)).join('')}` : '';
  return `<div class="split prs"><div class="side">${btn('<b>New program</b>', 'prgo', 'new', { cls: k === 'new' ? 'on' : '' })}${own.length ? `<h4>The ones I use</h4>${own.map(q => row(q, PGAME[lkGame(q)][0])).join('')}` : ''}${set('My programs', prSale())}${set('Viruses', prList().filter(p => p.g === 'vx'))}</div><div class="main">${k === 'new' ? progNew() : progMain(k)}</div></div>`;
}
// Gone, but in the Recycle Bin. Drag it out, or restore it, and it's back as it was.
function prBin(p) { if (p.v && p.v.st === 'out') vxStop(p, 'off'); if (p.sh) shelfDown(p); G.pr.L = G.pr.L.filter(q => q !== p); p.sh = p.q = p.v = null; G.trash.push({ k: 'p:' + p.id, n: `${p.nm}${p.b ? ' ' + p.b.v : ''}.tbx`, p }); if (ui.prk === 'p' + p.id) ui.prk = ''; ui.prdel = ''; if (typeof shSync === 'function') shSync(); emit('prgone', { p }); noise(); buildIcons(); }
function prBack(p) { if (prTaken(p.nm, p.id)) p.nm = prAuto(p.g); prList().push(p); prIcons(); ui.prk = 'p' + p.id; toast(p.nm, 'It\'s back in Tinkerbox.', 'good'); }
const prFull = () => prList().length >= PMAX ? `${PMAX} programs is as many as you can keep track of. Delete one first.` : '';
Object.assign(A, {
  prgo: k => { ui.prk = k; ui.tab.tb = 'prog'; ui.prErr = ui.prdel = ''; if (!wins.bench) openApp('bench'); else { wins.bench.el.classList.remove('min'); focusWin('bench'); } }, prg: q => { ui.prg = q; ui.prErr = ''; },
  prmake: () => { const T = [...prGames(), 'vx'], g = T.includes(ui.prg) ? ui.prg : T[0], n = prName(ui.draft.prnm) || prAuto(g); if (g === 'vx' && !vrOpen()) return; ui.prErr = prTaken(n, -1) ? 'You already have a program called that.' : prFull(); if (ui.prErr) return beep(220, .12); const F = prFrom(g).map(q => q[0]), f = F.includes(ui.prfrom) ? ui.prfrom : F[0], own = { ed: 'me', dr: 'router', sf: 'digger' }[g], c = f[0] === 'p' && prOf(f), p = prNew(n, g, c ? c.f : f === 'all' ? prParts(g) : [], c ? c.s : f === 'all' ? lkSkin(own) : {}); delete ui.draft.prnm; ui.prfrom = ''; ui.prk = 'p' + p.id; ui.tab.prt = 'feat'; snd('chime'); },
  prdup: k => { const c = prOf(k); if (!c) return; if (prFull()) return toast('Tinkerbox', prFull(), 'bad'); const b = c.nm.replace(/ \d+$/, '').slice(0, 14); let i = 2; while (prTaken(`${b} ${i}`, -1)) i++; const p = prNew(`${b} ${i}`, c.g, c.f, c.s); ui.prk = 'p' + p.id; ui.tab.prt = 'feat'; snd('chime'); },
  prbuild: k => { const p = prOf(k); if (p && prBuild(p)) { beep(520, .06, 'square', .05); beep(660, .08, 'square', .05, .07); } }, prstop: k => { const p = prOf(k); if (p) p.q = null; }, prall: k => { const p = prOf(k); if (p) prParts(p.g).forEach(q => prAdd(p, q)); }, prnone: k => { const p = prOf(k); if (p) p.f = []; },
  prdel: k => { const p = k && prOf(k); if (!p) { ui.prdel = ''; return; } if (prAsk(p)) { ui.prdel = ui.prk = k; return; } const n = p.nm; prBin(p); toast(n, 'It\'s in the Recycle Bin.'); }, prdel2: k => { const p = prOf(k); if (p) prBin(p); }, tblook: k => { A.prgo(k); ui.tab.prt = 'look'; },
});
Object.assign(C, { prfrom: (x, v) => { ui.prfrom = v; }, prf: (x, v, e) => { const [k, q] = x.split(':'), p = prOf(k); if (p) e.checked ? prAdd(p, q) : prDrop(p, q); } });

// ---------- Tinkerbox 2.0 ----------
TB.length = 0; TB.push(['prog', 'Programs', () => !!G.botName], ['code', 'Modules'], ['dec', 'Decompiler'], ['fix', 'Hotfix']);
Object.assign(APPS.bench, { w: 820, h: 600, title: () => 'Tinkerbox 2.0' });
{ const old = APPS.bench.render; APPS.bench.render = () => { if (G.botName && !ui.tab.tb) ui.tab.tb = has('gather') || prList().length ? 'prog' : 'code'; return old(); }; }
// The bots themselves no longer carry a paint box. Their View menu leads to Tinkerbox.
{ const m0 = A.mb; A.mb = x => { const [k, m] = x.split('|'), q = k === 'puppet' ? 'me' : OTH[k] ? k : ''; if (m !== 'View' || !q) return m0(x); const r = document.querySelector(`[data-a="mb"][data-x="${CSS.escape(x)}"]`).getBoundingClientRect(); showMenu(r.left, r.bottom, [['Change how it looks...', 'tblook', q, !lkOk(q) || !G.inst.tinker]]); return 1; }; }
for (const k in OTH) APPS[k].menus = ['File', 'View', 'Help'];

// ---------- somebody has to mention it ----------
TH.push({ id: 'tinker2', b: 'Scripting', st: 3, t: 'tinkerbox 2 is out and it does more than one program', by: 'mothwing', when: () => shelfOpen(), p: [['mothwing', () => `You can keep separate programs in it now! Tick the modules you want, give it a name and a color, press Build and you get a file with a version number. I made a tiny one that only fishes. I love it.`], ['Silt', 'Why would anyone want less in it?'], ['mothwing', 'Because it costs three dollars, Silt. And because everything I leave out is something you can\'t copy.'], ['Hollis', 'Remember to build it again after a patch. The old file still looks in the old places. So do your customers, and then they write to you.'], ['zugzug', 'i put everything in mine. it is called everything']] });
{ const j0 = jAlso; jAlso = () => { const L = j0(), p = prList().find(p => p.sh && !prWorks(p.sh, p.g)); if (p) L.unshift(prWorks(p.b, p.g) && p.b.v !== p.sh.v ? `${p.sh.nm} on The Shelf is broken. I have to upload version ${p.b.v}.` : `${p.sh.nm} on The Shelf is broken. It needs a new build, and then I have to upload it.`); return L.slice(0, 5); }; }

// ---------- older saves ----------
// The bot that was for sale becomes a program with the same modules, look, price and customers. Everdusk's version numbers get put in order.
function prOld() {
  const S = G.shelf, H = G.shp; if (!G.pr) {
    G.pr = { n: 1, L: [] }; if (G.hotfix > 0) G.flags.brkT = G.flags.brkT || G.t;
    const make = (nm, g, f, s, hue) => { const p = prNew(prName(nm) || 'My bot', g, f, { ...s, ...(hue !== undefined && !(s || {}).face ? { sel: hslHex(hue, 55, 40), ic: hslHex(hue, 55, 46) } : {}) }), at = g === 'ed' && (G.hotfix > 0 || G.strike) ? -1 : G.t; p.b = { v: '1.0', at, f: p.f.slice(), s: prSkin(p), nm: p.nm, sig: prSig(p), st: p.f.filter(k => (G.stale || {})[k]) }; p.old = [['1.0', G.t, 'First version']]; return p; };
    let me = null, ro = null; if (S && S.on) { me = make(S.nm || G.botName, 'ed', prParts('ed'), G.skin, S.hue); me.sh = { ...me.b, p: S.price, ds: S.ds || '', u: S.users || 0, rep: S.rep, made: S.made || 0, since: S.since }; }
    if (H && H.p) { if (H.p.bot || (H.subs || {}).bot) { me = me || make(G.botName, 'ed', prParts('ed'), G.skin); H.p['p' + me.id] = H.p.bot; H.subs['p' + me.id] = H.subs.bot || 0; } if (H.p.router || (H.subs || {}).router) { ro = make(oName('router'), 'dr', prParts('dr'), lkSkin('router')); H.p['p' + ro.id] = H.p.router; H.subs['p' + ro.id] = H.subs.router || 0; } delete H.p.bot; delete H.p.router; if (H.subs) { delete H.subs.bot; delete H.subs.router; } }
  }
  if (S) { S.on = prList().some(p => p.sh) ? 1 : 0; if (S.theft && !S.theft.p) S.theft = null; } prIcons(); if (typeof shSync === 'function') shSync();
  if (!G.flags.vfix) {
    G.flags.vfix = 1; const N = G.news, map = {}, cv0 = G.cver; let cur = '1.0.0'; G.news = [];
    for (const n of N.slice().reverse()) { const k = PATCHES.findIndex(p => p.was === n.v), P = k >= 0 && !/live|emergency|neighbors/i.test(n.t) ? PATCHES[k] : null; n.sz = P ? P.sz : /live|emergency/i.test(n.t) ? 'hot' : 'small'; if (P) { n.t = P.t; if (P.sz !== 'small') n.notes = n.notes.filter(q => !/nothing to download/.test(q)); } const v = nextVer(n.sz); if (!(n.v in map)) map[n.v] = v; n.v = v; G.news.unshift(n); }
    if (cv0) G.cver = (G.cv || 0) === (G.rv || 0) ? verNo() : map[cv0] || cv0; for (const p of G.posts || []) if (/^Patch [\d.]+ teardown$/.test(p.s)) p.s = p.s.replace(/[\d.]+/, q => map[q] || q);
  }
}
const hslHex = (h, s, l) => { s /= 100; l /= 100; const f = n => { const k = (n + h / 30) % 12; return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }; return hexOf([f(0) * 255, f(8) * 255, f(4) * 255]); };
{ const l0 = loadGame; loadGame = o => { l0(o); if (G) prOld(); }; const n0 = newGame; newGame = (...a) => { const r = n0(...a); if (G) prOld(); return r; }; }
{ const c = document.createElement('style'); c.textContent = '.prs{grid-template-columns:182px 1fr;gap:10px;height:calc(100% - 38px)}.prs .main{padding:0 6px 0 0}.prs .side h4{margin:6px 2px 3px;font-size:11px;font-weight:700}.prs .side button{display:flex;align-items:center;gap:7px;text-align:left}.prs .side button>span{min-width:0;overflow-wrap:anywhere}.prh{border:1px solid var(--lo,#888);background:var(--cd,#e8e4dc);padding:8px 10px;margin-bottom:8px}.prh p{margin:7px 0 0}.prh .row+.row{margin-top:7px}.prt{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:8px 0}.prt button{display:flex;gap:9px;align-items:center;text-align:left;padding:7px 9px}.prt button.on{outline:2px solid #0a246a;background:#fff;color:#000}.prt .sm{display:block}.pre{display:flex;gap:2px}.pre>button:first-child{flex:1;min-width:0}.prs .side .prx{flex:none;width:20px;padding:0;justify-content:center;font-weight:700}.prh .row{gap:6px}.prn{font-weight:700;font-size:14px;width:170px}.prm{display:grid;grid-template-columns:1fr 1fr;gap:4px}.prm>*{display:flex;gap:6px;align-items:flex-start;border:1px solid #b8b4aa;background:#f4f1ea;color:#000;padding:5px 7px}.prm>div{display:block}.prm label.on{background:#fff;border-color:#0a246a}.prm b,.prm .sm{display:block}.prm .sm b{display:inline}.prm .sm{color:#444}.lkp{flex-wrap:wrap;gap:4px}.lkp i{display:inline-block;width:11px;height:11px;border:1px solid #0008;margin-right:5px;vertical-align:-1px}.prs .osk button.on,.prs .opc button.on,.lkp button.on{outline:2px solid #0a246a}'; document.head.appendChild(c); }
