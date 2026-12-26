// Der Fremde am Main - starting up: pictures, the title, the sounds of the place you are in.
const IMGS = [['img', PACK_IMG], ['img2', PACK_IMG2], ['img5', PACK_IMG5], ['img6', PACK_IMG6], ['img8', PACK_IMG8], ['img9', PACK_IMG9], ['img10', PACK_IMG10], ['img11', PACK_IMG11]];
const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

// ---------- where the gold arrow points ----------
// If the goal is on another map, it points at the way out that leads there.
function wayTo(from, to) { const seen = { [from]: 1 }, Q = [[from, null]]; while (Q.length) { const [id, first] = Q.shift(); if (id === to) return first; for (const e of MAPS[id].exits) if (!seen[e.to[0]]) { seen[e.to[0]] = 1; Q.push([e.to[0], first || e]); } } return null; }
function goalSpot() { if (!S || !S.name || E.busy) return null; const g = goal(); if (!g || !g.at) return null; return spotFor(g.at); }
function goalSpots() { if (E.werk) return []; const L = [], a = goalSpot(), z = S && S.name && !E.busy ? sagZiel() : null; if (a) L.push(a); if (z) { const q = spotFor(z.at); if (q) L.push({ ...q, sage: 1 }); } return L; }
function spotFor(at) { const q = typeof at === 'function' ? at() : at; if (!q) return null; const [m, x, y, h] = q; if (m === S.map) return { x, y, h }; const e = wayTo(S.map, m); return e ? { x: (e.r[0] + e.r[2]) / 2, y: (e.r[1] + e.r[3]) / 2, h: e.door ? 52 : E.m.inside && !E.m.grid ? -2 : 34, schwelle: E.m.inside && !E.m.grid ? 1 : 0, zu: e.to[0] } : null; }

// ---------- sound ----------
let jb = null, jbBus = null, callAt = 0;
function sounds() {
  if (!heard()) return; if (!jb) { jbBus = newBus(MX.mus); jb = jukebox(jbBus); } const m = E.m; if (!m) return; const n = nightK(S && S.name ? S.min : 480), out = !m.inside, tune = E.tune || (m.grid ? m.tune : m.inside ? null : n > .6 ? 'veil' : m.tune); jb.step(tune, { gap: 9, wait: 1.5 });
  bedTo('wind', out ? .35 : .04); bedTo('brook', m.river ? clamp(1 - ((m.river - (S.y || 0)) / 190), .15, .8) : m.nord ? clamp(1 - ((S.y || 0) - m.nord) / 230, 0, .8) : m.rv ? clamp(1 - Math.max(m.rv[0] - S.x, S.x - m.rv[1], 0) / 320, 0, .7) : 0); bedTo('rain', out ? E.rain * .9 : E.rain * .3); bedTo('crickets', out ? n * .35 : 0); bedTo('crowd', out && /^(kitz|wue|ochs)$/.test(m.id) && n < .5 ? .4 : /inn/.test(m.id) ? .5 : 0); bedTo('fire', m.inside && m.pcs.some(p => FIRES[p.t]) ? .8 : m.grid && m.feuer.some(f => Math.hypot(f[0] - S.x, f[1] - S.y) < 130) || E.licht ? .35 : 0);
  if (E.t > callAt) { callAt = E.t + 3500 + Math.random() * 8000; const L = m.grid ? ['drip', 'drip', 'groan'] : m.inside ? (/forge/.test(m.id) ? ['clank'] : []) : n > .6 ? ['owl', 'frog', 'wolf'] : /^(kitz|wue|ochs)$/.test(m.id) ? ['dove', 'bird', 'clank'] : ['bird', 'bird', 'crow', 'sheep']; const k = L[Math.random() * L.length | 0]; if (k && CALLS[k]) CALLS[k](); }
}
setInterval(sounds, 400);

// ---------- the title ----------
function title() {
  const el = $('#title'), old = loadSave(); $('#hud').hidden = true; S = Object.assign(newState('', lookOf('du', LOOKS[0])), { x: 500, y: 270, min: 1090 }); E.m = null; enter('ufer', 500, 268, 1); E.busy = 1;
  el.innerHTML = `<div class="in2"><h1>Der Fremde<br>am Main</h1><p>Franconia in the 1400s. Explore its towns and ruins, live its old legends, and learn German as you go.</p><div class="col">${old ? `<button class="btn hot" data-a="go">Weiter<small>continue: ${esc(old.name)}, day ${old.day}, ${esc(MAPS[old.map].n[0])}</small></button>` : ''}<button class="btn" data-a="new">Neues Spiel<small>new game${old ? ', replaces the old one' : ''}</small></button></div></div>`;
  el.onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; audio(); snd('click'); b.dataset.a === 'go' ? begin(old) : who(); };
}
function who() {
  const el = $('#title'); let pick = 0, stufe = 2; el.innerHTML = `<div class="in2"><h1 style="font-size:44px">Wer bist du?</h1><p>Who are you?</p><div class="col"><div class="looks"></div><input class="in" id="nm" maxlength="14" placeholder="Name" style="flex:none;width:250px;text-align:center"><p style="margin:12px 0 4px">How much German do you know?</p><div class="nivs">${Object.entries(NIVEAU).map(([k, q]) => `<button class="${k === '2' ? 'on' : ''}" data-n="${k}"><b>${q[0]}</b>${q[1]}<small>${q[2]}</small></button>`).join('')}</div><button class="btn hot" data-a="ok">Aufwachen<small>wake up</small></button></div></div>`;
  LOOKS.forEach((L, i) => { const b = document.createElement('button'), c = mk(30, 34); b.title = 'Look ' + (i + 1); c.getContext('2d').drawImage(folkSheet(lookOf('du', L)), 5, 9, 30, 34, 0, 0, 30, 34); b.append(c); b.className = i ? '' : 'on'; b.onclick = () => { pick = i; el.querySelectorAll('.looks button').forEach((q, j) => q.classList.toggle('on', j === i)); }; el.querySelector('.looks').append(b); });
  const ok = () => { const n = $('#nm').value.replace(/[<>{}|~*]/g, '').trim() || 'Robin'; const s = newState(n, lookOf('du', LOOKS[pick])); s.niveau = stufe; if (stufe === 3) s.hoer = s.lesen = 26; begin(s); }; el.onclick = e => { const v = e.target.closest('[data-n]'); if (v) { stufe = +v.dataset.n; snd('click'); el.querySelectorAll('[data-n]').forEach(q => q.classList.toggle('on', q === v)); return; } if (e.target.closest('[data-a]')) ok(); }; $('#nm').onkeydown = e => { if (e.key === 'Enter') ok(); }; $('#nm').focus();
}
function begin(s) { S = s; document.body.classList.toggle('engl', niv() === 1); S.sag = S.sag || {}; S.truh = S.truh || {}; S.gesucht = S.gesucht || 0; S.straf = S.straf || 0; E.sneak = E.licht = E.liegt = E.vorAn = 0; E.mette = null; altesSpiel(); meinHaus(); menuBar(); $('#title').innerHTML = ''; $('#title').onclick = null; $('#hud').hidden = false; E.busy = 0; E.fade = 0; if (MAPS[S.map] && !free(MAPS[S.map], S.x, S.y)) [S.x, S.y] = platz(MAPS[S.map], S.x, S.y); enter(S.map, S.x, S.y, 1); hud(); if (!flag('woke')) intro(); }
// frames, parchment and rings drawn by Gemini, if they are there
if (GEMPIC.ui_fenster) { for (const k in GEMPIC) if (k.startsWith('ui_')) document.documentElement.style.setProperty('--' + k, `url(${GEMPIC[k]})`); document.body.classList.add('gem'); rahmenBauen(); }
if (GEMPIC.titel) document.documentElement.style.setProperty('--titel', `url(${GEMPIC.titel})`), document.body.classList.add('gemt');
Promise.all(IMGS.map(([k, s]) => loadImg(s).then(i => { PX[k] = i; }))).then(() => { buildMaps(); stadtRaeume(); buildMore(); ochsenfurtBauen(); placeFolk(); folkMore(); schraegRaeume(); tageslauf(); geschichtenMore(); S = newState('', {}); stadtLeben(); kapitelMehr(); ochsenfurtMehr(); steckbriefe(); faelle(); tragenMehr(); ordnung(); blaetterLegen(); muehleBauen(); baenke(); truhen(); nachtwache(); S = null; title(); requestAnimationFrame(loop); }).catch(e => { $('#title').textContent = 'The pictures could not be loaded. Please reload the page.'; console.error(e); });
