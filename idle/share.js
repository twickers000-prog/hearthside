// Idle Hands - the shared world, part three: inviting people, bringing a friend's bot up to speed, and handing problem reports to the PC that runs the world.
const NET = { st: '', url: '', lan: [], own: 0, err: '', keys: [] };
const mpKeys = () => { try { return JSON.parse(localStorage.ihw_keys || '{}'); } catch (e) { return {}; } }, mpKeep = (id, key) => { if (!key) return; const K = mpKeys(); K[id] = key; localStorage.ihw_keys = JSON.stringify(K); };
const netDo = (what, x) => mpPost('net', { id: MP.id, tok: MP.tok, what, ...x }).then(j => { Object.assign(NET, j); refresh(); }).catch(() => toast('Invite friends', 'That didn\'t work. Try it on the PC that runs the world.', 'bad'));
const invLine = (t, u, i) => `<p><b>${t}</b></p><div class="row"><input readonly size="42" id="nl${i}" aria-label="${t}" value="${esc(u)}">${btn('Copy', 'netcopy', i, { cls: 'pri' })}</div>`;
APPS.invite = { n: 'Invite friends', ic: 'smiley', w: 480, h: 400, render: () => {
  const on = NET.st === 'on' && NET.url, code = '/#' + MP.code;
  return `<h2>Invite friends</h2><p>Everybody gets their own PC, money and characters, in the same Everdusk as you.</p>
    <h3>In your house</h3>${NET.lan.length ? NET.lan.slice(0, 2).map((u, i) => invLine('Open this on the other PC', u + code, i)).join('') : '<p>This PC has no network address right now.</p>'}
    <h3>Anywhere else</h3>${on ? `${invLine('Send them this link', NET.url + code, 9)}<p class="sm">Anybody who has this link can come into your world, so only give it to people you know. It works until you turn it off or close the window that runs the world. The next one will be different.</p>${NET.own ? btn('Turn the link off', 'netoff') : ''}` : NET.st === 'wait' ? '<p>Getting a link. This takes a few seconds.</p>' : NET.own ? `${NET.err ? `<p class="bad">${esc(NET.err)}</p>` : ''}<p>They need a link that reaches this PC. ${NET.via === 'cloudflared' ? 'Cloudflare' : 'A free service called localhost.run'} passes it along. It only sees the game, nothing else on your PC.</p>${btn('Make a link', 'neton', '', { cls: 'pri' })}` : '<p>Only the PC that runs the world can make a link. Ask whoever that is.</p>'}
    ${NET.own && NET.keys.length ? `<h3>People from outside</h3>${NET.keys.map((k, i) => `<div class="card row"><b>${esc(k.name)}</b><span class="sp"></span>${on ? `<input type="hidden" id="nl${20 + i}" value="${esc(`${NET.url}${code}.${k.id}.${k.key}`)}">${btn('Copy their own link', 'netcopy', 20 + i)}` : ''}${btn(k.out ? 'Let back in' : 'Shut out', 'netout', k.id)}</div>`).join('')}<p class="sm">Their own link gets them back to their character on a new PC or browser.</p>` : ''}`; } };
Object.assign(A, {
  neton: () => { NET.st = 'wait'; NET.err = ''; netDo('on'); }, netoff: () => netDo('off'), netout: x => netDo('out', { who: +x }),
  netcopy: i => { const e = $('#nl' + i); if (!e) return; const ok = () => toast('Copied', 'Paste it in a message to them.', 'good'), old = () => { const t = document.createElement('textarea'); t.value = e.value; document.body.append(t); t.select(); const d = document.execCommand('copy'); t.remove(); d ? ok() : toast('Not copied', 'Select the link and copy it by hand.', 'bad'); }; if (navigator.clipboard && isSecureContext) navigator.clipboard.writeText(e.value).then(ok, old); else old(); },
});
{ const d0 = deskList; deskList = () => { const L = d0(); if (unin('invite')) return L; const i = L.findIndex(q => q[0] === 'bug'); L.splice(i < 0 ? L.length : i, 0, ['invite', 'Invite friends']); return L; }; }

// ---------- nobody gets left behind ----------
// You can send a friend the parts of your bot. They still build them in Tinkerbox, in a third of the time and without waiting for their own story to get there.
const partsFor = p => Object.keys(G.mods).filter(k => MODULES[k] && MODULES[k].g !== 'Exploits' && !(p.kit || []).includes(k)), gotPart = k => !!(G.mp && G.mp.got && G.mp.got[k]);
A.sendkit = x => { const p = mpMan(x); if (!p) return; const L = partsFor(p); if (!L.length) return; mpDo('kit', { to: p.id, ids: L }); p.kit = (p.kit || []).concat(L); msg(mpKey(p.id), `(You sent ${L.length} part${L.length > 1 ? 's' : ''} of your bot.)`, 1); };
MPEV.kit = e => { const p = mpMan(e.from), L = (e.ids || []).filter(k => MODULES[k] && !G.mods[k]); if (!L.length) return; G.mp.got = G.mp.got || {}; L.forEach(k => { G.know[k] = 1; G.mp.got[k] = e.from; }); mpFolk(); msg(mpKey(e.from), `(${p ? p.name : 'Your friend'} sent you parts of their bot: ${L.map(k => MODULES[k].n).join(', ')}. ${G.inst.tinker ? 'They\'re in Tinkerbox, and go together in a third of the time.' : 'Install Tinkerbox to use them. It\'s a free compiler, search for it.'})`); };
{ const o0 = openMod; openMod = k => o0(k) || (gotPart(k) && !!G.inst.tinker); const s0 = startDev; startDev = id => { const n = G.dev.length, r = s0(id), d = G.dev[G.dev.length - 1]; if (r === true && G.dev.length > n && gotPart(id) && d.id === id) { d.left *= .33; d.tot = d.left; } return r; }; }
// A part from a friend can put you further along than your story. The story follows, up to hunting. A crew still has to be built.
listeners.push((t, d) => { if (t === 'module' && gotPart(d.id)) { const n = Math.min(4, MODULES[d.id].st || 2); if (n > G.stage) setStage(n); } });
const topLv = () => G.accs.reduce((m, a) => Math.max(m, a.banned ? 0 : lvTop(a)), 0), behind = a => { const d = Math.max(0, ...mpOthers().map(p => p.top || 0)) - a.lvl; return d >= 8 ? 2 : d >= 3 ? 1.5 : 1; };
{ const g0 = gainXp; gainXp = (a, n) => g0(a, n * (a.real ? 1 : behind(a))); }
listeners.push((t, d) => { if (t !== 'login' || !d.a || behind(d.a) === 1 || !G.mp || G.mp.cuD === dayNo()) return; G.mp.cuD = dayNo(); setTimeout(() => tell(d.a, 'Your friends are ahead', `You get ${behind(d.a) === 2 ? 'twice the' : 'half again as much'} experience until you've nearly caught up.`, 'good'), 1500); });
{ const r0 = APPS.im.render; APPS.im.render = () => { const h = r0(), c = CONTACTS[ui.chat], p = c && c.real && mpMan(c.real); if (!p) return h; const L = partsFor(p); if (!L.length) return h; const i = h.lastIndexOf('</div></div>'); return `${h.slice(0, i)}<div class="row" style="padding:2px 0 6px">${btn(`Send them my bot's parts (${L.length})`, 'sendkit', p.id)}<span class="sm">${L.length} they don't have yet.</span></div>${h.slice(i)}`; }; }

// Patches wait for whoever is behind: longer between them, no weekly break, and no worn-out disguises until their bot is close to the others'.
const kitSize = () => new Set([...Object.keys(G.know), ...Object.keys(G.mods)]).size, bestKit = () => Math.max(0, ...mpOthers().map(p => (p.kit || []).length));
botBehind = () => !!MP.id && bestKit() - kitSize() >= 3;
// If somebody here already has a way round a patch, you get their notes the moment it hits you.
listeners.push((t, d) => {
  if (t === 'strike' && MP.id) { const p = mpOthers().find(p => (p.kit || []).includes(d.s.fix)); if (p && !G.mods[d.s.fix]) { G.know[d.s.fix] = 1; G.mp.got = G.mp.got || {}; G.mp.got[d.s.fix] = p.id; msg(mpKey(p.id), `(${p.name} already got round this one. Their notes on ${MODULES[d.s.fix].n} are in your Tinkerbox, and go together in a third of the time.)`); } }
  if (t === 'day' && MP.id && !ui.skip) { const p = mpOthers().find(p => p.on && partsFor(p).length >= 3); if (p && G.mp.askD !== dayNo()) { G.mp.askD = dayNo() + 1; setTimeout(() => toast(`${p.name}'s bot is behind yours`, `You have ${partsFor(p).length} parts they don't. You can send them on Murmur.`, '', 'app|im'), 2000); } }
});

// ---------- problem reports ----------
let bugSent = ''; function bugSend() { if (!MP.id || MP.stop) return; const s = localStorage.ih_bugs || '[]'; if (s === bugSent || s === '[]') return; fetch('/w/bugs', { method: 'POST', headers: { 'X-World': MP.code }, body: `{"id":${MP.id},"tok":"${MP.tok}","L":${s}}` }).then(r => { if (r.ok) bugSent = s; }).catch(() => 0); }
setInterval(bugSend, 5000);
