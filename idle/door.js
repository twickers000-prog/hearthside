// Idle Hands - the front door of Everdusk: a free account on the site, and a game key typed into the launcher. Loads after bits.js.
const keyCard = (l, i) => `<div class="card keyc"><b>${esc(l.user)}</b><p>This account needs a game key. It's four groups of four, on your box or in your mail.</p><p>${field('gkey' + i, { max: 24, size: 24, label: 'Game key' })} ${ui.clip ? btn('Paste', 'pastekey', i) : ''}</p>${ui.keyErr && ui.keyFor === l.user ? `<p class="bad"><b>${esc(ui.keyErr)}</b></p>` : ''}<p>${btn('Use this key', 'keyin', i, { cls: 'pri', dis: G.down })}</p></div>`;
Object.assign(A, {
  mkacc: () => {
    const u = String(ui.draft.user || '').replace(/[^\w]/g, '').slice(0, 16), pw = String(ui.draft.pass || '').slice(0, 24); if (!u) return toast('Pick a username', 'Letters and numbers.', 'bad'); if ([...G.logins, ...G.accs].some(l => l.user === u)) return toast('That name is taken', 'Try another one.', 'bad'); if (!pw) return toast('Type a password', 'Anything will do.', 'bad');
    const L = { user: u, pass: pw, pw: 'ok', nokey: 1 }; G.logins.push(L); jot(passLine(L)); ui.draft.pass = ui.draft.user = ''; mail('Lanternworks Accounts', 'Welcome to Everdusk', `Your account ${u} is ready.\n\nStart the game and it will ask for your game key. You only have to type it once.`);
    toast('Account created', G.inst.everdusk ? `Username: ${u}. Type your game key into the launcher.` : `Username: ${u}. Now download the game.`, 'good', G.inst.everdusk ? 'app|everdusk' : 'go|www.everdusk-online.com/download');
  },
  keyin: i => {
    const l = G.logins[+i]; if (!l || !l.nokey) return; const k = redeem(ui.draft['gkey' + i] || ''); ui.keyFor = l.user; ui.keyErr = typeof k === 'string' ? k : ''; if (ui.keyErr) return beep(220, .15);
    k.spent = 1; Object.assign(l, { nokey: 0, bad: !!k.bad, days: k.days }); delete ui.draft['gkey' + i]; ui.clip = ''; beep(880, .09, 'triangle', .1); beep(1320, .14, 'triangle', .1, .1); toast('Key accepted', `Your first ${k.days || SUB_DAYS} days begin when you log in.`, 'good', 'app|everdusk');
  },
});
{ const m0 = A.mkchar; A.mkchar = x => { const l = G.logins[+x]; if (l && l.nokey) return; m0(x); }; }

// ---------- the other games have doors too ----------
// The first time, you make an account inside the game. After that the game remembers you and it's one click.
const GDOOR = {
  drift: { n: 'DRIFTWAY', s: 'Ships, cargo, quiet.', nu: 'New pilot', who: 'Pilot name', go: 'Launch', ok: 'Port Office: welcome aboard.', c: ['#0b2833', '#050f16', '#ffc86a', '#b8702a'] },
  sfree: { n: 'SHARDFALL FREE', s: 'Free. Forever. Probably.', nu: 'New hero', who: 'Account name', go: 'Log in', ok: 'Your password is on the list. The list is on Krystal\'s desk.', c: ['#3a2456', '#160e22', '#ffd23a', '#7a3ab8'] },
  rally: { n: 'SPROCKET RALLY', s: 'Get your racing licence here.', nu: 'New driver', who: 'Name on the licence', go: 'To the garage', ok: 'Licence printed. Drive carefully. Nobody else will.', c: ['#4a2230', '#1c1018', '#ffd23a', '#c8502a'] },
  mire: { n: 'STONE & MIRE', s: 'Who goes there?', nu: 'New commander', who: 'Commander', go: 'Report for duty', ok: 'The bog knows your name now.', c: ['#3a4428', '#14180e', '#e8d8a0', '#5a7a34'] },
};
const gAcc = k => (G.ga || (G.ga = {}))[k];
const doorHtml = (k, S) => { const D = GDOOR[k], a = gAcc(k), nu = !a; return `<div class="gdc"><h1>${D.n}</h1><p>${D.s}</p><div class="gdb"><b>${nu ? D.nu : 'Welcome back'}</b><label>${D.who}<input class="gdu" maxlength="14" autocomplete="off" value="${esc(S.u ?? (a ? a.u : (k === 'drift' && G.dr && G.dr.nm) || (k === 'sfree' && G.sf && G.sf.nm) || ''))}"></label><label>Password<input class="gdp" maxlength="24" autocomplete="off" type="password" value="${esc(S.p ?? (a ? a.p : ''))}"></label>${S.e ? `<p class="gde">${esc(S.e)}</p>` : ''}<button data-gd="go">${S.w ? 'Connecting...' : nu ? 'Create account' : D.go}</button><small>${nu ? 'Any name and password will do. The password gets saved in passwords.txt on your desktop.' : 'Forgotten it? It\'s in passwords.txt on your desktop.'}</small></div></div>`; };
function gameDoor(w, k, done) {
  const D = GDOOR[k], el = document.createElement('div'), S = {}; el.className = 'gdoor'; el.style.cssText = `--a:${D.c[0]};--b:${D.c[1]};--c:${D.c[2]};--d:${D.c[3]}`; w.bd.style.position = 'relative'; w.bd.appendChild(el);
  const draw = () => { el.innerHTML = doorHtml(k, S); }, go = () => {
    if (S.w) return; const u = el.querySelector('.gdu').value.replace(/[^\w ]/g, '').trim(), p = el.querySelector('.gdp').value, a = gAcc(k); S.u = u; S.p = p; S.e = !u ? 'It needs a name.' : !p ? 'It needs a password. Anything will do.' : a && (u.toLowerCase() !== a.u.toLowerCase() || p !== a.p) ? 'That isn\'t the name and password you signed up with.' : ''; if (S.e) { beep(220, .12); return draw(); }
    if (!a) { G.ga[k] = { u, p, t: G.t }; jot(`${D.n.toLowerCase()}: ${u} / ${p}\n`); } S.w = 1; draw(); beep(520, .06, 'sine', .06); setTimeout(() => { if (!el.isConnected) return; el.remove(); beep(780, .09, 'sine', .06); done(gAcc(k).u, !a); }, 650);
  };
  el.addEventListener('click', e => { if (e.target.dataset.gd) go(); }); el.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); go(); } e.stopPropagation(); }); draw();
}
const doorMsg = (w, k) => { const e = document.createElement('div'); e.className = 'gdm'; e.textContent = GDOOR[k].ok; w.bd.appendChild(e); setTimeout(() => e.remove(), 3600); };
for (const k of ['rally', 'mire', 'sfree']) { const P = APPS[k], i0 = P.init; P.init = w => { i0(w); gameDoor(w, k, (u, nu) => { w.gin = 1; if (k === 'sfree' && !sfS().nm) { sfS().nm = u.replace(/\W/g, ''); if (typeof sdMenu === 'function' && SD) sdMenu('login'); } if (nu) doorMsg(w, k); }); }; }
{ const P = APPS.drift, i0 = P.init; P.init = w => { i0(w); gameDoor(w, 'drift', (u, nu) => { const n = w.bd.querySelector('.drn'), b = w.bd.querySelector('[data-dr]'); if (n) n.value = u; if (b) b.click(); if (nu) doorMsg(w, 'drift'); }); }; }

// ---------- Driftway, with the market in plain sight ----------
const drWord = r => r < .8 ? ['cheap', 'lo'] : r > 1.25 ? ['wanted', 'hi'] : ['usual', ''], drWants = k => k === 'nobody' && !drS().seen[k] ? [] : Object.entries(DRST[k][6]).filter(q => q[1] >= 1.25).sort((a, b) => b[1] - a[1]).map(q => q[0]), drAbout = k => { const W = drWants(k).map(g => DRG[g][0].toLowerCase()), m = drSells(k); return k === 'half' ? 'Has a bit of everything, and none of it is a bargain.' : k === 'nobody' && !drS().seen[k] ? 'Nobody will say what it buys.' : `${DRST[k][6][m] < .8 ? `Makes ${DRG[m][0].toLowerCase()}. ` : ''}${W.length ? `Short of ${W.length > 1 ? W.slice(0, -1).join(', ') + ' and ' + W[W.length - 1] : W[0]}.` : ''}`; }, drSells = k => Object.entries(DRST[k][6]).sort((a, b) => a[1] - b[1])[0][0];
// The good the map is talking about: whatever is in the hold, or the one you clicked.
const drLook = () => { const s = drSel(); return s && s.c ? s.c.g : DV && DV.look; };
// What the last visit says about selling this load there.
const drGain = (s, k) => { const p = s.c && drKnow(k, s.c.g); return p ? p * s.c.n - s.c.paid : null; };
function drTodo(s) {
  const c = s.c, to = DV.to && DV.to !== s.at ? DV.to : ''; if (s.hold > G.t) return ''; if (s.to) return ['3', 'Flying. You can close the game, the ship keeps going.']; if (s.au && s.au.on) return ['', `${RTN} is flying this one.`];
  if (!c) return to ? ['1', `You can go to ${stN(to)} empty, but it pays better to carry something.`] : ['1', drPrice(s.at, 'ice') && drS().cr < 6 ? 'You can\'t afford a box of anything.' : Object.keys(DRG).some(g => drPrice(s.at, g) / DRG[g][1] < .8) ? `Buy something that's <b class="lo">cheap</b> here.` : 'Nothing is a bargain here. Click a station that <b>makes</b> something and fly there, or take a chance on a load.'];
  if (c.from === s.at) return to ? ['3', `Fly there and sell your ${DRG[c.g][0].toLowerCase()}.`] : ['2', `Click a station on the map that <b class="hi">wants</b> ${DRG[c.g][0].toLowerCase()}.`];
  return ['4', drGain(s, s.at) >= 0 ? `Sell your ${DRG[c.g][0].toLowerCase()} here, or carry it on.` : `They don't pay enough here. Try another station.`];
}
{ const d0 = drSide; drSide = () => {
  const D = drS(), s = drSel(), t = DV.tab || 'ship'; if (t !== 'ship' || s.hold > G.t) return d0(); const to = DV.to && DV.to !== s.at ? DV.to : '', c = s.c, bot = s.au && s.au.on, T = drTodo(s), look = drLook();
  const nav = `<div class="drn2">${[['ship', 'Ships'], ['yard', 'Shipyard'], ['mail', 'Send scrip']].map(([k, n]) => btn(n, 'drtab', k, { cls: t === k ? 'on' : '' })).join('')}</div><p>${esc(D.nm)} <span class="cr">${drFmt(D.cr)} scrip</span></p>${D.ships.length > 1 ? `<div class="drn2">${D.ships.map(q => btn(`${DRK[q.k][0]} ${q.id}`, 'drpick', q.id, { cls: q === s ? 'on' : '' })).join('')}</div>` : ''}`;
  const steps = T[0] ? `<ol class="drst">${['Buy', 'Choose', 'Fly', 'Sell'].map((n, i) => `<li class="${+T[0] === i + 1 ? 'on' : ''}">${n}</li>`).join('')}</ol>` : '', tip = T ? `${steps}<p class="drtip">${T[1]}</p>` : '';
  const hold = `<h3>IN YOUR HOLD</h3><p>${c ? `${c.n} of ${drCap(s)}: <b>${DRG[c.g][0]}</b>. You paid ${drFmt(c.paid)}.` : `Empty. There's room for ${drCap(s)}.`}</p>`;
  if (s.to) return `${nav}${tip}<h2>On the way to ${stN(s.to)}</h2><p>${Math.max(1, Math.ceil(s.eta - G.t))} min to go.</p><div class="drb"><i style="width:${clamp((G.t - s.t0) / (s.eta - s.t0) * 100, 0, 100).toFixed(0)}%"></i></div>${hold}`;
  const rows = Object.keys(DRG).map(g => { const p = drPrice(s.at, g), w = drWord(p / DRG[g][1]), n = Math.min(drCap(s), Math.floor(D.cr / p)), u = c && c.g === g ? Math.round(p * c.n - c.paid) : 0; return `<tr class="${look === g ? 'on' : ''}"><td><button class="drg" data-a="drlook" data-x="${g}">${DRG[g][0]}</button></td><td class="r">${p.toFixed(1)}</td><td class="${w[1]}">${w[0]}</td><td class="r">${c && c.g === g ? btn(`Sell ${c.n}`, 'drsell', '', { cls: 'pri', dis: bot }) : !c ? btn(`Buy ${n}`, 'drbuy', g, { dis: n < 1 || bot }) : ''}</td></tr>${c && c.g === g && c.from !== s.at ? `<tr><td colspan="4" class="r">selling makes <b class="${u >= 0 ? 'lo' : 'hi'}">${u >= 0 ? '+' : ''}${drFmt(u)}</b></td></tr>` : ''}`; }).join('');
  const seen = to ? D.seen[to] : 0, live = has('dr_read'), ga = to && c ? drGain(s, to) : null, fly = to ? `<div class="drto"><h2>${stN(to)}</h2><p>${DRST[to][5]}. ${drAbout(to)}</p>${c ? ga === null ? `<p>You've never been there, so you don't know what it pays for ${DRG[c.g][0].toLowerCase()}.</p>` : `<p>${live ? 'It pays' : `Your last visit was ${seen && G.t - seen.t < 60 ? 'just now' : hrs((G.t - (seen ? seen.t : G.t)) / 60) + ' ago'}. It paid`} <b>${drKnow(to, c.g).toFixed(1)}</b> for ${DRG[c.g][0].toLowerCase()}. ${live ? 'That\'s' : 'If it still does, that\'s'} <b class="${ga >= 0 ? 'lo' : 'hi'}">${ga >= 0 ? '+' : ''}${drFmt(ga)}</b> for this load.</p>` : ''}${btn(`Fly there, ${drTime(s, s.at, to)} min`, 'drfly', '', { cls: 'pri', dis: bot })}</div>` : '';
  return `${nav}${tip}${s.last !== undefined && !c ? `<p>Your last load made <b class="${s.last >= 0 ? 'lo' : 'hi'}">${s.last >= 0 ? '+' : ''}${drFmt(s.last)}</b>.</p>` : ''}${fly}<h2>${stN(s.at)}</h2><p>${DRST[s.at][5]}. ${drAbout(s.at)}</p><table><tr><th>Goods</th><th class="r">Each</th><th></th><th></th></tr>${rows}</table>${hold}`;
}; }
A.drlook = g => { if (DV) { DV.look = DV.look === g ? '' : g; DV.h = ''; drPaint(); } };
// Under each station: what it sells cheap, or what it pays for the good you're looking at.
function drTag(g, k, x, y) {
  const s = drSel(), l = drLook(), c = s && s.c; let t, col; if (l) { const p = drKnow(k, l), here = s.at === k && !s.to; if (here && !c) return drTx(g, `${DRG[l][0].toLowerCase()} ${drPrice(k, l).toFixed(1)}`, x, y, '#d8ecee'); if (!p) { const w = drWants(k).includes(l); t = w ? `wants ${DRG[l][0].toLowerCase()}` : '?'; col = w ? '#ffb070' : '#8aa8ae'; } else if (c && !(here && c.from === k)) { const u = Math.round(drGain(s, k)); t = `${u >= 0 ? '+' : ''}${drFmt(u)}`; col = u >= 0 ? '#8ff0a0' : '#ffb070'; } else { t = `${DRG[l][0].toLowerCase()} ${p.toFixed(1)}`; col = { lo: '#8ff0a0', hi: '#ffb070' }[drWord(p / DRG[l][1])[1]] || '#d8ecee'; } } else if (k === 'nobody' && !drS().seen[k]) { t = '?'; col = '#8aa8ae'; } else { const q = drSells(k); t = k === 'half' ? 'a bit of everything' : `makes ${DRG[q][0].toLowerCase()}`; col = k === 'half' ? '#8aa8ae' : DRG[q][2]; }
  if (k === 'nobody' && t.startsWith('makes')) { t = 'buys what others won\'t'; col = '#8aa8ae'; } drTx(g, t, x, y, col);
}
const drTx = (g, t, x, y, c) => { g.font = '700 11px Verdana,sans-serif'; const hw = g.measureText(t).width / 2 + 5; x = clamp(x, hw, 540 - hw); g.lineWidth = 3; g.strokeStyle = '#04101a'; g.strokeText(t, x, y); g.fillStyle = c; g.fillText(t, x, y); };
{ const j0 = jAlso; jAlso = () => { const L = j0(), D = G.dr; if (G.inst.drift && D && !D.ord && !D.sold && D.cr >= 1000 && G.flags.rd_drift1) L.push(`I have ${drFmt(D.cr)} scrip in Driftway. ${SWAP} buys it for real money.`); return L.slice(0, 5); }; }
