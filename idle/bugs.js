// Idle Hands - "Report a problem". This one is not part of the story: it writes down what really went wrong, so it can be fixed.
// Everything stays in this browser (localStorage.ih_bugs) until the player asks for it to be read or saves it as a file.
const BUGVER = 'v0.36', trail = [], notices = [], oopsAt = {};
const bugsAll = () => { try { return JSON.parse(localStorage.ih_bugs || '[]'); } catch (e) { return []; } };
const bugsPut = L => { for (let k = 0; k < 6; k++) { try { localStorage.ih_bugs = JSON.stringify(L); return true; } catch (e) { const o = L.filter(b => b.pic); if (o.length) delete o[o.length - 1].pic; else L.pop(); } } return false; };
const keep = (L, v, n) => { L.push(v); if (L.length > n) L.shift(); };
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'), w = e.target.closest('.win'); keep(trail, `${hhmm(G ? G.t : 0)} ${b ? `${b.dataset.a} ${/pass|pin|bank|pw/i.test(b.dataset.a) ? '' : (b.dataset.x || '').slice(0, 40)}` : e.target.tagName === 'CANVAS' ? 'clicked in the world' : 'clicked nothing'}${w ? ` [${(Object.values(wins).find(q => q.el === w) || {}).key || '?'}]` : ''}`, 16); }, true);
addEventListener('error', e => { const m = `${e.message} at ${(e.filename || '').split('/').pop()}:${e.lineno}`; oops[m] = 1; oopsAt[m] = G ? G.t : 0; }); addEventListener('unhandledrejection', e => { oops['promise: ' + (e.reason && e.reason.message || e.reason)] = 1; });
{ const t0 = tell; tell = (a, t, b, c) => { keep(notices, `${hhmm(G.t)} (game) ${t}${b ? ': ' + b : ''}`, 14); return t0(a, t, b, c); }; const s0 = toast; toast = (t, b, c, act) => { keep(notices, `${hhmm(G ? G.t : 0)} (desktop) ${t}${b ? ': ' + b : ''}`, 14); return s0(t, b, c, act); }; }

const openOnes = () => Object.values(wins).filter(w => !['bug', 'about'].includes(w.key)).sort((p, q) => (+q.el.style.zIndex || 0) - (+p.el.style.zIndex || 0));
const winName = w => { try { return String(w.title()).trim() || w.key; } catch (e) { return w.key; } };
// What the game knows about this moment. No passwords, PINs or account numbers.
function bugState(k) {
  const w = wins[k], c = curTab(), g = curGoal();
  const R = { ver: BUGVER, day: dayNo(), clock: clock(G.t), t: Math.round(G.t), stage: G.stage, goal: g && g.t, steps: g && g.steps ? g.steps() : [], patch: G.patch, strike: G.strike ? G.strike.id : '', hotfix: G.hotfix, down: !!G.down, usd: Math.round(G.usd), pigeon: G.pp && Math.round(G.pp.bal || 0), gold: Math.round(G.gold), mods: Object.keys(G.mods || {}), know: Object.keys(G.know || {}).filter(q => !G.mods[q]), pcs: rigStats().clients, screen: innerWidth + 'x' + innerHeight,
    fair: G.fair ? 1 : 0, hg: G.hg, chars: G.accs.map(a => ({ name: a.name, alts: (a.alts || []).map(c => `${c.name} ${c.cls} ${c.lvl}`), cls: a.cls, lvl: a.lvl, zone: a.zone, at: [Math.round(a.x), Math.round(a.y)], online: !!a.online, bot: !!a.bot.on, steps: a.bot.steps.map(s => `${s.job}:${s.what || ''}:${s.until || ''}`), heat: Math.round(a.heat), hp: Math.round(a.hp || 0), dead: a.dead > 0, order: a.order ? a.order.k || a.order.t || 'yes' : '', trip: !!a.trip, bag: a.bag, fight: a.combat > 0, bout: a.bout ? a.bout.k : '', susp: a.susp > G.t, banned: !!a.banned, quests: a.quests || a.q || '' })),
    open: openOnes().map(q => q.key + ' = ' + winName(q)), page: c ? c.url : '', win: k, text: '', whispers: (G.whispers || []).map(q => `${q.who}: ${q.txt}`), waiting: Object.keys(G.open || {}), notices: notices.slice(), trail: trail.slice(0, -1), oops: Object.keys(oops) };
  if (w) R.text = (w.bd.innerText || '').replace(/\n{2,}/g, '\n').slice(0, 2500); return R;
}
function bugPic(k) { const w = wins[k]; if (!w || !w.cv || !w.cv.width) return ''; try { const c = document.createElement('canvas'), s = Math.min(1, 520 / w.cv.width); c.width = w.cv.width * s; c.height = w.cv.height * s; c.getContext('2d').drawImage(w.cv, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .5); } catch (e) { return ''; } }
const KINDS = ['Something is broken', 'I don\'t know what to do', 'This makes no sense', 'It looks wrong', 'I have an idea'];
function openBug(k) {
  if (!G) return; closeWin('bug'); const top = openOnes(), at = k && wins[k] ? k : top[0] ? top[0].key : '', B = { win: at, pic: bugPic(at), st: null }; try { B.st = bugState(at); } catch (e) { B.st = { ver: BUGVER, broken: String(e && e.message), oops: Object.keys(oops) }; }
  openWin('bug', { ic: 'bug', w: 470, h: 480, menus: ['Help'], title: () => 'Report a problem', render: () => null, init: w => {
    const n = bugsAll().length;
    w.bd.innerHTML = `<h2>Report a problem with Idle Hands</h2><p>This one is real, not part of the story. It goes to the people who make the game.</p>
      <p><label>Which window? <select id="bgw">${top.map(q => `<option value="${esc(q.key)}" ${q.key === at ? 'selected' : ''}>${esc(winName(q))}</option>`).join('')}<option value="" ${at ? '' : 'selected'}>The desktop, or none of these</option></select></label></p>
      <p><label>What kind? <select id="bgk">${KINDS.map(q => `<option>${q}</option>`).join('')}</select></label></p>
      <p><label for="bgt">What happened, and what did you expect?</label><textarea id="bgt" rows="6" style="width:100%" spellcheck="false"></textarea></p>
      <details><summary>What gets written down with it</summary><p class="sm" id="bgd"></p></details>
      <p class="row"><button class="pri" id="bgs">Save report</button><button id="bgl">My reports (${n})</button></p><p id="bgm"></p>`;
    const q = s => w.bd.querySelector(s), S = B.st, desc = () => { q('#bgd').textContent = `${S.clock || ''}. Goal: ${S.goal || ''}. ${(S.chars || []).map(c => `${c.name}, level ${c.lvl}, in ${ZONES[c.zone] ? ZONES[c.zone].n : c.zone}`).join('; ')}. Your bots and what they were told to do, the open windows, the text in the window you picked, your last ${(S.trail || []).length} clicks, the last messages${(S.oops || []).length ? `, and ${S.oops.length} hidden error${S.oops.length > 1 ? 's' : ''}` : ''}${B.pic ? ', with a small picture of the game' : ''}. No passwords.`; }; desc();
    q('#bgw').addEventListener('change', e => { B.win = e.target.value; B.pic = bugPic(B.win); try { B.st = Object.assign(S, bugState(B.win), { trail: S.trail }); } catch (x) { /* keep the first one */ } desc(); });
    q('#bgs').addEventListener('click', () => { const txt = q('#bgt').value.trim(); if (!txt) { q('#bgm').innerHTML = '<b class="bad">Write a few words first, so there is something to go on.</b>'; return q('#bgt').focus(); } const L = bugsAll(), id = (L.reduce((m, b) => Math.max(m, b.id), 0) || 0) + 1; L.unshift({ id, at: new Date().toString().slice(0, 24), kind: q('#bgk').value, txt, win: B.win, st: S, pic: B.pic }); const ok = bugsPut(L.slice(0, 40)); if (typeof bugSend === 'function') bugSend();
      w.bd.innerHTML = ok ? `<h2>Report ${id} is saved</h2><p>${typeof SOLO !== 'undefined' ? 'Hearthside passes it on when it can: your words, the kind, the version and where you were in the game. No picture and no names.' : typeof bugSend === 'function' ? 'It\'s kept with this world, on the PC that runs it. Nothing went onto the internet.' : 'It stays on this computer. Nothing was sent anywhere.'}</p><p class="row"><button data-a="buglist">My reports</button><button data-a="wx" data-x="bug">Close</button></p>` : '<h2>That didn\'t save</h2><p>This browser has no room left for the game. Use My reports to delete old ones, then try again.</p><p><button data-a="buglist">My reports</button></p>'; });
    q('#bgl').addEventListener('click', () => { A.buglist(); });
  } });
}
const openBugs = () => { closeWin('bug'); openWin('bug', { ic: 'bug', w: 470, h: 480, menus: ['Help'], title: () => 'My reports', render: () => { const L = bugsAll(); return `<h2>My reports</h2>${L.length ? `${L.map(b => `<div class="card"><b>${b.id}. ${esc(b.kind)}</b> <span class="sm">${esc(b.at)}</span><p>${esc(b.txt)}</p>${b.fix ? `<p class="good"><b>Fixed.</b> ${esc(b.fix)}</p>` : ''}${btn('Delete', 'bugdel', b.id)}</div>`).join('')}<p class="row">${btn('Save them as a file', 'bugfile')}${btn('New report', 'bugnew')}</p>` : `<p>None yet.</p>${btn('New report', 'bugnew')}`}`; } }); };
Object.assign(A, { buglist: () => openBugs(), bugnew: () => openBug(), bugwin: k => openBug(k), bugdel: i => { bugsPut(bugsAll().filter(b => b.id !== +i)); },
  bugfile: () => { const u = URL.createObjectURL(new Blob([JSON.stringify(bugsAll(), null, 1)], { type: 'application/json' })), a = document.createElement('a'); a.href = u; a.download = 'idle_hands_reports.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); return 1; } });
APPS.bug = { n: 'Report a problem', ic: 'bug', w: 470, h: 480, render: () => null };
{ const o0 = openIcon; openIcon = k => k === 'bug' ? openBug() : o0(k); const a0 = A.app; A.app = k => k === 'bug' ? openBug() : a0(k); }
document.addEventListener('keydown', e => { if (e.key === 'F8' && G) { e.preventDefault(); openBug(); } });
