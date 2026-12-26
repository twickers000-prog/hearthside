// Idle Hands - who can know what. The journal only writes about things that have happened, Murmur only has people you gave your name to, and a web site can only reach you by mail.

// ---------- the journal waits for things to happen ----------
const heardOf = v => !!v && (G.news || []).some(n => n.v === v), whileYou = () => has('gather') ? [`Keep ${G.botName || 'my bot'} earning`, 'It works. I can make it better, play a bit myself, or find something that sells for more.'] : G.dw === 1 && G.flags.botted ? ['Keep DuskWalker mining', 'It digs and I sell. Let\'s see how much it brings in.'] : ['Keep playing Everdusk', 'More tin, a few quests, and whatever sells at the Auction Hall. Rent is due on Sunday either way.'];
const GOALIF = [
  ['Find a bot', () => G.flags.b_botrumor || G.flags.b_bots2 || G.flags.ltReg], ['Find out why the bot stopped', () => G.flags.dwBroke], ['Install Tinkerbox', () => G.flags.dwBroke || G.know.gather], ['Get around the click timer', () => strikeSeen('timer')], ['Decide with Dee', () => 0],
  ['Stop them following', () => strikeSeen('trail')], ['Put your bot up for sale', () => G.flags.b_shelf1 || G.flags.sawShelf], ['Teach it to fight', () => G.flags.b_st4 || G.know.combat || G.stage >= 4], ['Teach the bot to answer', () => strikeSeen('ask')], ['Get the crew off', () => G.flags.linkOn],
  ['Beat Mother Tallow', () => heardOf('1.5')], ['Decide how this ends', () => (G.msgs.vance || []).length || (G.msgs.oriel || []).length],
];
{ const c0 = curGoal; curGoal = () => { const g = c0(), q = g && GOALIF.find(q => g.t.startsWith(q[0])); if (!q || q[1]()) return g; const w = whileYou(); return { t: w[0], h: w[1], j: w, ok: g.ok }; }; }
JTXT['Do somebody on Tidewire'] = ['Make a friend on Tidewire', 'Half of LowTide talks there, in #lowtide. People keep the good things for somebody who has done them a favor.'];
CHAPS[2][1] = () => `${G.flags.dwBroke ? 'DuskWalker died. An update moved things around and it couldn\'t find the game any more.' : 'Other people\'s bots stop working whenever other people stop caring.'} So I'm writing my own${G.botName ? `. It's called ${G.botName}` : ''}. I do the computer, Dee does the selling.`;
CHAPS[6][1] = () => `We feed half the guilds on the realm.${G.flags.vance === 'ally' ? ' Vance sets the price and we work with him.' : (G.msgs.vance || []).length ? ' A man named Vance sets the price of gold, and he has noticed.' : ''} Everdusk is getting worse because of people like us, and Dee sees it too.`;
Object.assign(goalAt('Build a mining bot'), { j: ['Write my own mining bot', 'Build the Gather loop in Tinkerbox, then install it. Rocks only, for now.'] });
{ const j0 = jAlso; jAlso = () => { const L = j0(), s = G.accs.filter(a => a.susp > G.t && !a.banned).sort((p, q) => p.susp - q.susp)[0], m = Object.keys(imb().req).find(k => imb().req[k].mail && MNAME[k]); if (m) L.unshift(`${STRANGER[m].mail} wrote to me. If I want to talk, I add ${MNAME[m]} on Murmur.`); if (s) L.unshift(`${s.name} is suspended for ${hrs((s.susp - G.t) / 60)} more. ${G.inst.tinker ? 'I can write code, or do' : 'I can do'} a job on Corkboard${suspOnly() ? ', or shut the PC down and rest' : ''}.`); return L.slice(0, 5); }; }

// ---------- Murmur: your name is only where you put it ----------
const MNAME = { vance: 'R_Vance', oriel: 'oriel_lw' };
STRANGER.free.note = 'HELLO FREIND!! I SEE UR NAME ON LOWTIDE. U WIN 5000 GOLD. ADD ME FOR CLAIM';
STRANGER.vance.note = 'I found your name on your CoinMule page. We buy and sell in the same market. We should talk before we get in each other\'s way.';
STRANGER.oriel.note = 'I work at Lanternworks. I found your name on your LowTide profile. This isn\'t official, and you\'re not in trouble. I\'d just like to ask you something.';
const BYMAIL = { vance: ['A word between traders', 'CoinMule passed this on for me, they don\'t give out names. We buy and sell in the same market, and we should talk before we get in each other\'s way.'], oriel: ['Not an official letter', 'I work at Lanternworks, and I have your address from your Everdusk account. You\'re not in trouble. I\'d just like to ask you something, and not from my work computer.'] };
const shownOn = w => w === 'lt' ? !!(G.flags.ltReg && imb().lt) : w === 'coin' ? !!(sellsOn() && imb().coin) : !w, sellsOn = () => !!(G.flags.coinReg || (G.co && G.co.sales > 0));
askIn = k => {
  const I = imb(), S = STRANGER[k]; if (knows(k)) return true; if (I.req[k]) return false; if (I.no[k] && (!S.mail || G.t - I.no[k] < 3 * DAY)) return false;
  const open = shownOn(S.shows), M = BYMAIL[k]; if (!open && (!M || (k === 'vance' && !sellsOn() && !G.flags.ltReg))) return false; I.req[k] = { t: G.t, mail: open ? 0 : 1 }; delete I.no[k];
  if (open) emit('imreq', { k }); else mail(S.mail, M[0], `${M[1]}<br><br>If you're willing, add me on Murmur. My name there is <b>${MNAME[k]}</b>.`); return false;
};
{ const l0 = loadGame; loadGame = o => { l0(o); const I = imb(); if (!I.v) { I.v = 1; if (!G.flags.ltReg) I.lt = 0; if (!sellsOn()) I.coin = 0; for (const k in I.req) if (!shownOn(STRANGER[k].shows)) { if (MNAME[k]) I.req[k].mail = 1; else delete I.req[k]; } } }; }
const nameBox = w => `<p><label><input type="checkbox" data-c="imshow" data-x="${w}" ${imb()[w] ? 'checked' : ''}> Show my Murmur name on my ${w === 'lt' ? 'profile' : 'seller page'}, so people can add me</label></p>`;
{ const p = PAGES['lowtide.ath.cx/register'], b0 = p.b; p.b = () => { const h = b0(); return G.flags.ltReg ? h + nameBox('lt') : h.replace(/<p>(?=<button[^>]*data-a="ltreg")/, nameBox('lt') + '<p>'); }; const c = PAGES['www.coinmule.biz'], c0 = c.b; c.b = () => c0() + (sellsOn() ? nameBox('coin') : ''); }
APPS.im.render = (r0 => () => {
  const I = imb(), R = imReqs().filter(k => !I.req[k].mail), no = Object.keys(I.no).filter(k => CONTACTS[k] && !I.req[k]), tab = ui.chat === '@req', bar = `<div class="imt">${btn(R.length ? `Requests <span class="badge">${R.length}</span>` : 'Add a friend', 'imreqs', '', { cls: tab ? 'on' : '' })}</div>`;
  if (!tab) return r0().replace('<!--bar-->', bar);
  return `<div class="split imw" style="flex:1">${imSide('', bar)}<div class="main imr">${R.length ? `<h2>People who want to add you</h2>${R.map(k => `<div class="card"><b>${esc(MNAME[k] || CONTACTS[k].n)}</b><p>"${esc(STRANGER[k].note)}"</p><p class="row">${btn('Accept', 'imyes', k, { cls: 'pri' })}${btn('Ignore', 'imno', k)}</p></div>`).join('')}` : ''}<h2>Add a friend</h2><p>Type the Murmur name they gave you.</p><p>${field('imadd', { size: 22, max: 24, enter: 'imadd', label: 'Murmur name', id: 'imadd' })} ${btn('Add', 'imadd')}</p>${ui.imErr ? `<p class="warn">${esc(ui.imErr)}</p>` : ''}${no.length ? `<h3>Ignored</h3>${no.map(k => `<p>${esc(MNAME[k] || CONTACTS[k].n)} ${btn('Add after all', 'imyes', k)}</p>`).join('')}` : ''}</div></div>`;
})(imBase);
A.imadd = () => { const q = String(ui.draft.imadd || '').trim().toLowerCase(), I = imb(), k = Object.keys(STRANGER).find(k => [MNAME[k], CONTACTS[k].n].some(n => n && n.toLowerCase() === q)); ui.imErr = !q ? '' : k && (I.req[k] || I.no[k]) ? '' : Object.values(CONTACTS).some(c => c.n.toLowerCase() === q) ? 'You already have them.' : 'Nobody with that name is on Murmur.'; if (k && (I.req[k] || I.no[k])) { imAnswer(k, 1); ui.draft.imadd = ''; } };

// ---------- web sites write to you, they don't put boxes on your screen ----------
const SITEN = { 'www.coinmule.biz': 'CoinMule', 'www.pigeonpay.com': 'PigeonPay', 'online.firstplains.com': 'First Plains', 'www.theshelf.cc': 'The Shelf', 'lowtide.ath.cx': 'LowTide', 'www.acctattic.com': 'AcctAttic', 'www.everdusk-online.com': 'Lanternworks Accounts', 'www.houseguard.org': 'HouseGuard' };
function siteMail(from, s, b) {
  const p = G.mail.find(m => m.from === from && G.t - m.t < 3 && !m.x); if (p) return; const o = G.mail.find(m => m.note && m.from === from && m.s === s); if (o) { o.b = [esc(b || ''), ...String(o.b).split('<br>')].slice(0, 6).join('<br>'); o.t = G.t; o.r = 0; G.mail.splice(G.mail.indexOf(o), 1); G.mail.unshift(o); return; }
  siteMail.on = 1; mail(from, s, esc(b || '')); siteMail.on = 0; if (G.mail[0]) G.mail[0].note = 1;
}
{ const t0 = toast; toast = (t, b, cls, act) => {
  if (ui.skip || !G) return t0(t, b, cls, act); if (siteMail.on) return; const a = act || toastAct(t, b), m = /^go\|([^/]+)/.exec(a || ''), host = m && m[1]; if (!host || host === 'mail.porchlight.net') return t0(t, b, cls, act);
  const c = curTab(), here = wins.web && !wins.web.el.classList.contains('min') && c && String(c.url).startsWith(host); if (here || !SITEN[host]) return t0(t, b, cls, 'toastx|'); siteMail(SITEN[host], t, b); t0(`New mail from ${SITEN[host]}`, b ? `${t}. ${b}` : t, cls, 'go|mail.porchlight.net');
}; }
