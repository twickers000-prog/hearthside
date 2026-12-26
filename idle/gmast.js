// Idle Hands - Game Masters. A report goes into a queue and somebody reads it when they get to it. Later on in the game they drop in themselves, and they expect an answer.
const GMN = { 'GM Fennel': { o: 'robe', c: '#4a7ae0', h: 'curls', hat: '', b: 'full', d: '#8a5a2a' }, 'GM Odette': { o: 'robe', c: '#e8eefc', h: 'bun', hat: '', b: '', d: '#2a2030' }, 'GM Aldous': { o: 'robe', c: '#3a4a9a', h: 'bald', hat: '', b: 'long', d: '#d8d8e0' } }, GMK = Object.keys(GMN), isGm = n => /^GM /.test(n || '');
{ const n0 = nameCol; nameCol = n => isGm(n) ? '#6ac8ff' : n0(n); }

// ---------- reports ----------
// Everybody gets a look sooner or later. One person's word isn't much, a few people's is. Being wrong a lot makes them slower to believe you.
const repQ = () => { const R = repS(); R.q = R.q || []; return R; };
{ const s0 = repS; repS = () => { const o = G.rp, R = s0(); if (o && o !== R) { R.q = o.q || []; R.tr = o.tr; R.last = o.last; } return R; }; }
const repTrust = R => { const t = R.tr || (R.tr = { y: 0, n: 0 }); return clamp(1 + (t.y - t.n) * .08, .45, 1.35); };
reportFolk = (a, n) => {
  const R = repQ(), p = Z[a.zone].npcs.find(p => p.name === n); if (!p) return 'They\'ve gone.'; R.last = R.last || {}; if (R.q.some(q => q.n === n)) return 'Your report about them is still in the queue.'; if (R.last[n] && G.t - R.last[n] < 2 * DAY) return 'You told them about this one not long ago. Give it a couple of days.';
  if (R.q.length >= 3) return 'You have three reports in the queue already. Wait until somebody has read those.'; R.last[n] = G.t; for (const k in R.last) if (G.t - R.last[k] > 5 * DAY) delete R.last[k]; R.q.push({ n, a: a.id, z: a.zone, rv: p.rv || '', at: G.t + rnd(300, 900) }); emit('report', { a, n, st: 1 }); return '';
};
reportRival = k => { const R = repQ(), r = G.riv[k]; if (r.rep !== undefined && dayNo() - r.rep < 2) return 'You already wrote to us about them. Your report is in the queue.'; r.rep = dayNo(); R.q.push({ n: RIVALS[k].n, rv: k, web: 1, at: G.t + rnd(400, 1100) }); return 'Thank you. Reports are read in the order they arrive. We\'ll write to you if we do something about it.'; };
function repDone(q) {
  const R = repQ(), a = acc(q.a), tr = R.tr || (R.tr = { y: 0, n: 0 }), r = q.rv && G.riv[q.rv], hit = r && Math.random() < .5 * repTrust(R); if (q.rv) tr.y += .5; else tr.n++;
  if (hit) {
    if (q.web) { r.out = G.t + rnd(1, 2.5) * DAY; r.p = Math.max(10, r.p - 14); mail('Lanternworks Support', 'About your report', 'Thank you for writing to us. We looked into it, and we have done something about it. We can\'t tell you who or what, because we wouldn\'t tell them about you either.'); } else { R.gone[q.n] = G.t + rnd(1.5, 3) * DAY; r.p = Math.max(10, r.p - 5); G.flags.repOk = (G.flags.repOk || 0) + 1; }
    const see = a && a.online && a.zone === q.z && Z[q.z].npcs.find(p => p.name === q.n && dist(p, a) < 420); if (see && !q.web) return gmTakes(a, see); syncRivals(); if (a) { standUp(a, q.z || a.zone, 25); lampDid(a, 'report'); emit('report', { a, n: q.n, st: 2 }); }
    if (Math.random() < .5) { r.mood -= q.web ? 30 : 8; if (q.web) pmsg(RIVALS[q.rv].n, pick(['someone reported us. was that you', 'very funny'])); } return;
  }
  if (q.web) { if (Math.random() < .35) r.mood -= 18; return; } if (!q.rv && G.ppl[q.n] && Math.random() < .3) addRel(q.n, -8); if (a) emit('report', { a, n: q.n, st: q.rv ? 3 : tr.n > tr.y + 3 ? 5 : 4 });
}
{ const h0 = hourly; hourly = h => { h0(h); const R = repQ(), D = R.q.filter(q => q.at <= G.t); if (D.length) { R.q = R.q.filter(q => q.at > G.t); D.forEach(repDone); } gmHour(h); }; }
listeners.push((t, d) => {
  if (t !== 'report' || !d.a || !d.st) return; const own = !ui.skip && !d.a.bot.on && wins['cl:' + d.a.id], L = { 1: ['Report sent', 'A Game Master will read it when one is free. It can take most of a day.', 'good'], 2: ['A letter from the Game Masters', 'They looked into your report and did something about it. They can\'t say what.', 'good'], 3: ['A letter from the Game Masters', 'They looked into your report and couldn\'t be sure. If it carries on, tell them again.', ''], 4: ['A letter from the Game Masters', 'They looked into your report and found a person, eating a sandwich.', ''], 5: ['A letter from the Game Masters', 'Please only report people who aren\'t there. Everybody you told us about this week has been very polite, and awake.', 'bad'] }[d.st];
  if (own) tell(d.a, ...L); else if (d.a.online) sysLine(d.a, `${L[0]}. ${L[1]}`);
});

// ---------- somebody in a very clean robe ----------
// a.gm: who came, what for, how far you've got, and until when they'll wait. Everything takes place in the game: a whisper you can answer, and a person standing there.
const GMV = {
  sheep: [['Sorry to drop in. Game Master business. Have you seen a sheep? About so high. It\'s holding up a hill.', ['No, sorry.', 'Yes, over there!', 'What sheep?']], [M => M.yes ? 'Oh, thank goodness. Which way did it go?' : M.no ? 'No. Nobody has. If you do, what would you say to it?' : 'It\'s a perfectly ordinary sheep. It just can\'t be anywhere else. Any idea at all?', ['North, I think.', 'It went into a cave.', 'I would say hello.']], [() => 'That\'s helpful. I\'m writing it down. If the ground goes soft, stand still and somebody will come. Here, for your feet.', 0, a => { a.swift = G.t + 240; fx(a, 'Quick feet', '#8ad8ff'); }]],
  stuck: [['Hello. I\'m a Game Master. We\'ve had a report that you are stuck in a wall. Are you stuck in a wall?', ['No.', 'Yes!', 'Who said that?']], [M => M.yes ? 'I thought so. Hold on. ...There. Is that better?' : 'That\'s what people in walls say. Could you walk about a bit for me? Lovely. Does anything hurt?', ['Much better.', 'I feel the same.', 'No, I\'m fine.']], [() => 'Wonderful. I\'ll close the ticket. It has been open since March.', 0]],
  moon: [['Good evening from the Game Masters. One question, and then I\'ll leave you alone. From one to ten, how is the moon?', ['Ten.', 'About a six.', 'I haven\'t looked.']], [M => M.num >= 8 ? 'I\'ll tell Kath. She did the moon. Is there anything you\'d change?' : M.num ? 'I won\'t tell Kath. She did the moon. What would you change?' : 'I\'ll put you down as "undecided". What would make you look at it more?', ['Make it bigger.', 'Nothing, it\'s perfect.', 'More of them.']], [() => 'Noted. Please don\'t mention this to the sun.', 0]],
  thanks: [['This is a Game Master. We don\'t usually do this, but you\'ve been right about people who weren\'t there. Is it a feeling you get?', ['They walk in straight lines.', 'They never answer.', 'Just luck.']], [() => 'Yes. That\'s it exactly. We have a machine that does that, and it cost more than my house. Would you like its job?', ['No, thanks.', 'Yes, please!', 'How much does it pay?']], [M => M.yes || M.num ? 'It pays nothing, and you\'d have to live in a cupboard. Think about it. Good night.' : 'Very wise. It lives in a cupboard. Good night.', 0]],
  bot: [[a => pick([`Hello ${a.name}. This is a Game Master. Have you got a minute?`, `${a.name}? Game Master here. You there?`, `Hi ${a.name}, just a quick hello from the Game Masters. How's it going?`]), ['Hi! Yes, I\'m here.', 'Bit busy, what\'s up?', 'Hello?']], [M => /\bbot\b/.test(M.s) ? 'That\'s a funny thing to say. What are you doing out here, then?' : 'Ah, good. You\'ve been at this for a while. What are you saving up for?', ['A new sword.', 'A horse, one day.', 'I just like it here.']], [M => meat(M.s).length || M.num ? 'Good for you. Sorry to bother you. We ask everybody. Drink some water.' : 'Right. Well. Carry on, I suppose.', 0, (a, M) => { a.heat = Math.max(0, a.heat - 26); if (G.watch) G.watch[a.zone] = Math.max(0, (G.watch[a.zone] || 0) - 15); }]],
};
const GMWAIT = secs(75), gmBusy = a => a.gm || !a.online || a.dead > 0 || a.bout || a.race || a.real || ZONES[a.zone].inst || below(a);
function gmSay(a, t) { const g = a.gm; say(a.zone, g.n, t, a.id, 'w'); if (wins['cl:' + a.id]) snd('get'); }
function gmCome(a, k) {
  if (gmBusy(a) || !GMV[k]) return false; const n = GMK[Math.floor(Math.random() * GMK.length)], f = a.face || 1, s = freeSpot(a.zone, clamp(a.x + f * 52, 30, ZW - 30), clamp(a.y + 6, 90, ZH - 30)); a.gm = { n, k, st: 0, x: s.x, y: s.y, z: a.zone, t: G.t + GMWAIT, at: G.t + secs(2.5) }; pillar(a.zone, s.x, s.y, 40, HOLY, 1.1); const l = GMV[k][0][0]; a.gm.say = typeof l === 'function' ? l(a) : l; (G.flags.gmT = G.flags.gmT || {})[k] = G.t; emit('gm', { a, k, n }); return true;
}
function gmGo(a) { const g = a.gm; if (!g) return; a.gm = 0; if (a.zone === g.z) pillar(g.z, g.x, g.y, 40, HOLY, 1); }
function gmHears(a, t) {
  const g = a.gm, V = GMV[g.k], M = meaning(t); if (g.busy) return; g.st++; const S = V[g.st]; if (!S) return; const line = typeof S[0] === 'function' ? S[0](M, a) : S[0]; g.busy = 1; g.t = G.t + GMWAIT;
  setTimeout(() => { if (a.gm !== g) return; g.busy = 0; gmSay(a, line); if (S[2]) S[2](a, M); if (!S[1]) { g.end = G.t + secs(4); g.t = G.t + secs(4); if (g.k === 'bot') { alog(a, 'A Game Master asked a question, and got a good answer.'); emit('gmok', { a }); } } }, 900 + line.length * 22);
}
{ const t0 = tickAcc; tickAcc = (a, dt, dh) => {
  t0(a, dt, dh); const g = a.gm; if (!g) return; if (!a.online || a.dead > 0 || a.zone !== g.z && g.k !== 'bot') { a.gm = 0; return; } if (g.say && G.t >= g.at) { const s = g.say; g.say = ''; gmSay(a, s); } if (G.t < g.t || g.busy) return;
  if (!g.end) { if (g.k === 'bot' && a.bot.on && has('chat1') && !g.auto && Math.random() < .6) { g.auto = 1; g.t = G.t + secs(15); g.end = G.t + secs(4); a.heat = Math.max(0, a.heat - 10); say(a.zone, a.name, `(to ${g.n}) ${pick(['ya im here', 'hey! yep', 'hi, just farming'])}`, a.id, 'r'); gmSay(a, 'Just checking. Have a nice evening.'); return; } if (g.k === 'bot') { a.heat = Math.min(100, a.heat + 10); gmSay(a, 'No? I\'ll write that down.'); alog(a, 'A Game Master asked a question. Nobody answered.'); emit('gmno', { a }); } else gmSay(a, 'Not a good time. That\'s all right. It never is.'); } gmGo(a);
}; }
{ const w0 = whisperTo; whisperTo = (a, n, t) => { if (!isGm(n)) return w0(a, n, t); say(a.zone, a.name, `(to ${n}) ${t}`, a.id, 'r'); if (a.gm && a.gm.n === n && !a.gm.end) gmHears(a, t); else sysLine(a, `${n} isn't listening. They never are, afterward.`); }; const i0 = ideasFor; ideasFor = (a, n) => isGm(n) ? a.gm && a.gm.n === n && (GMV[a.gm.k][a.gm.st] || [])[1] || [] : i0(a, n); }
{ const w0 = whoIs; whoIs = (a, t) => a.gm && a.gm.n.toLowerCase().includes(String(t).toLowerCase().replace(/^gm$/, 'gm ')) ? a.gm.n : w0(a, t); }
// Who gets a visit. Nobody in their first week. A bot that stands out, or somebody who has been playing by hand for a good while.
function gmHour(h) {
  const F = G.flags.gmT || {}; for (const a of G.accs) { if (gmBusy(a) || a.susp > G.t) continue; if (a.bot.on) { if (dayNo() >= 5 && stg() >= 3 && a.heat >= 48 && G.t - (a.gmL || -9e9) > 1.5 * DAY && Math.random() < .05 + (a.heat - 48) * .006) { a.gmL = G.t; gmCome(a, 'bot'); } continue; }
    if (a.lvl < 14 || dayNo() < 7 || a.combat > 0 || G.t - (G.flags.gmL || 0) < 3 * DAY || Math.random() > .07) continue; const L = ['sheep', 'stuck', ...(h > 18 || h < 4 ? ['moon'] : []), ...((G.flags.repOk || 0) >= 2 ? ['thanks'] : [])].filter(k => !(G.t - F[k] < 20 * DAY)); if (!L.length) continue; G.flags.gmL = G.t; gmCome(a, pick(L)); }
}
// They come for somebody you told them about, while you're standing there.
function gmTakes(a, p) {
  const n = pick(GMK), z = a.zone, s = freeSpot(z, clamp(p.x + 40, 30, ZW - 30), p.y); p.held = 1; p.wait = 30; p.moving = false; p.node = null; GMSHOW.push({ n, z, x: s.x, y: s.y, t: G.t + 60 }); pillar(z, s.x, s.y, 40, HOLY, 1.1);
  setTimeout(() => say(z, n, pick([`${p.name}? Are you there?`, `Hello, ${p.name}. Could you jump for me?`])), 1500); setTimeout(() => say(z, n, pick(['No. I thought not.', 'Take your time. ...No.'])), 8000);
  setTimeout(() => { if (!G || !acc(a.id)) return; pillar(z, p.x, p.y, 40, HOLY, .8); syncRivals(); Z[z].npcs = Z[z].npcs.filter(q => q !== p); standUp(a, z, 25); lampDid(a, 'report'); say(z, n, 'Thank you, whoever wrote in.'); }, 11000); setTimeout(() => { const i = GMSHOW.findIndex(g => g.n === n && g.z === z); if (i >= 0) { const g = GMSHOW.splice(i, 1)[0]; pillar(z, g.x, g.y, 40, HOLY, 1); } }, 15000);
}
const GMSHOW = [];
{ const p0 = paintThings; paintThings = (g, a, z, now, vis, L) => {
  p0(g, a, z, now, vis, L); const S = GMSHOW.filter(q => q.z === a.zone).concat(a.gm && a.gm.z === a.zone ? [a.gm] : []); if (below(a)) return; for (const q of S) if (vis(q)) L.push([q.y, () => {
    const s = personSprite({ kind: 'mender', c: '#4a7ae0', hair: '#5a3a1e', skin: SKIN[0], tier: 4, frame: -(Math.floor(now / 260) % 4), look: lookOf(q.n, GMN[q.n]) }), f = a.x > q.x ? 1 : -1, y = q.y - 3 - Math.sin(now / 700) * 2; g.save(); g.globalAlpha = .28 + Math.sin(now / 500) * .08; const G0 = g.createRadialGradient(q.x, q.y - 22, 4, q.x, q.y - 22, 44); G0.addColorStop(0, '#bfe4ff'); G0.addColorStop(1, 'rgba(120,190,255,0)'); g.fillStyle = G0; g.fillRect(q.x - 46, q.y - 68, 92, 92); g.restore(); put(g, s, q.x, y, 22, 46, 1, f); label(g, q.n.slice(3), q.x, q.y - 54, '#6ac8ff', 7.5); label(g, '<Game Master>', q.x, q.y - 47, '#bfe4ff', 5.8);
  }]);
}; }
