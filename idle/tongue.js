// Idle Hands - understanding what you type to people in Everdusk. No DOM. Loaded after murmur.js.
// You can write whatever you like. This works out whether it was a yes, a no, a price or a question, and what the other one says and does about it.

// ---------- what somebody could want from you ----------
// Only things they can see: what is in your bag. Nobody knows what lies in your Bank.
spare = a => Object.keys(a.bag).filter(k => ITEMS[k] && k !== 'toll_seal' && !ITEMS[k].slot && a.bag[k] >= 3);
const carried = (a, k) => a.bag[k] || 0;
const stillHas = w => { const a = G.accs.find(q => q.id === w.acc); return !w.v || !w.v.id || !['wtb', 'beg'].includes(w.k) || (a && carried(a, w.v.id) >= w.v.n); };
{ const h0 = hourly; hourly = h => { h0(h); dropGone(); }; }
// Somebody who asked for something you no longer carry forgets about it.
function dropGone() { G.whispers = G.whispers.filter(stillHas); G.bids = (G.bids || []).filter(b => { const a = G.accs.find(q => q.id === b.acc); return a && (a.pack || []).some(g => g.u === b.u); }); }
{ const m0 = WSP.wtb.mk; WSP.wtb.mk = a => { const v = m0(a); v.n = Math.min(v.n, carried(a, v.id)); v.gold = Math.max(1, Math.round(ITEMS[v.id].p * v.n * rnd(1.05, 1.5))); return v; }; const b0 = WSP.beg.mk; WSP.beg.mk = a => { const v = b0(a); v.n = Math.min(v.n, carried(a, v.id)); return v; }; }

// ---------- what you meant ----------
const words = t => String(t).toLowerCase().replace(/[\u2018\u2019]/g, '\'');
function meaning(t) {
  let s = words(t), M = { s, q: /\?/.test(s) || /^(who|what|where|when|why|how|do|does|did|are|is|can|could|would|will|have|any)\b/.test(s) }; const num = /(?:^|[^\w.])(\d[\d,]*(?:\.\d+)?)\s*(k)?\s*(g|gp|gold)?\b/.exec(s); if (num) { M.num = Math.round(+num[1].replace(/,/g, '') * (num[2] ? 1000 : 1)); M.gold = !!num[3]; } { const c = coinRead(s); if (c) { M.num = c; M.gold = true; } }
  // Things that sound like a no and aren't
  s = s.replace(/\b(no|not a) (prob(lem)?|worries|biggie|doubt)\b/g, ' yes ').replace(/\bnp\b/g, ' yes ').replace(/\bwhy not\b/g, ' yes ').replace(/\b(don'?t|do not) mind\b/g, ' yes ').replace(/\bcan'?t wait\b/g, ' yes ').replace(/\bcan'?t (complain|say no)\b/g, ' yes ').replace(/\bnot bad\b/g, ' good ');
  M.no = /\b(n|no|nope|nah|naw|non|not|never|negative|can'?t|cannot|won'?t|don'?t|dont|busy|pass|decline|refuse|later|too (low|little|cheap)|i need (it|them|those|this)|keep(ing)? (it|them|this|those)|go away|leave me|stop|get lost|scram)\b/.test(s);
  M.yes = /\b(y|ya|yes|yea|yeah|yeh|yep|yup|yus|ye|si|aye|sure|ok|okay|okey|k|kk|deal|fine|al ?right|of course|ofc|absolutely|definitely|gladly|let'?s|lets|come (over|here|on|and)|come|omw|on my way|sounds good|good|great|perfect|do it|sold|agreed|go ahead|trade( me)?|accept|bring it|you'?re on|i'?m in|im in|with pleasure|you bet|works( for me)?|meet me|over here|here you go|take (it|them|em)|have (it|them)|all yours|i can|i will|i'?ll|happy to|gg go|go)\b/.test(s);
  if (M.yes && M.no && /^\s*(y|ya|yes|yea|yeah|yep|yup|sure|ok|okay|deal)\b(?!,? but no)/.test(s)) M.no = false;
  M.wait = /\b(wait|sec|second|minute|min|moment|hold on|hang on|brb|soon|gimme a|give me a|in a bit|not yet)\b/.test(s); M.more = /\b(more|higher|double|too (low|little|cheap)|worth more|raise|better (price|offer))\b/.test(s);
  M.hi = /\b(hi|hey|hello|hiya|yo|sup|heya|howdy|greetings|good (morning|evening|day)|o\/)\b/.test(s) || /^o\/$/.test(s.trim()); M.bye = /\b(bye|cya|see (you|ya)|gtg|got to go|gotta go|good ?night|gn|later gator|take care|farewell)\b/.test(s); M.thx = /\b(thanks|thank you|thx|ty|tysm|cheers|appreciate)\b/.test(s); M.sorry = /\b(sorry|my bad|apolog)/.test(s); M.lol = /\b(l+o+l+|lmao|rofl|haha+|hehe+|xd|heh)\b|:d\b|:\)/.test(s); M.rude = /\b(idiot|stupid|shut up|noob|loser|hate you|you suck|moron|dumb)\b/.test(s);
  return M;
}
const DULL = new Set('a an the i im you u ur your my me it its is are was be do did to of in on at and or for with that this have has not no yes so but what how just can will we they them there here when from about if as get got whats hows thats dont theres'.split(' '));
const meat = t => words(t).replace(/[^a-z0-9' ]/g, ' ').split(/\s+/).map(w => w.replace(/'/g, '')).filter(w => w.length > 2 && !DULL.has(w)).map(w => w.length > 4 ? w.replace(/(ing|ed|es|s)$/, '') : w);
const alike = (a, b) => { const A = meat(a), B = new Set(meat(b)); return A.filter(w => B.has(w)).length; };
// Which of the ready answers is closest to what you wrote? -1: none of them.
function nearest(t, M, L) {
  let best = -1, bs = 0; L.forEach((o, i) => { const m = meaning(o); let s = alike(t, o) * 2; if (M.no && !M.yes && m.no) s += 2; if (M.yes && !M.no && m.yes && !m.no) s += 2; if (M.lol && m.lol) s += 1; if (M.q && m.q && s) s += 1; if (M.no !== m.no && s && (M.no || m.no)) s -= 1; if (s > bs + .01) { bs = s; best = i; } }); return bs >= 2 ? best : -1;
}

// ---------- somebody is waiting for an answer ----------
const YESI = { wtb: 0, beg: 0, group: 0, helpme: 0, duelme: 0, raceme: 0, gift: 0, wbask: 1 }, SHRUG = ['sorry, is that a yes?', 'so... yes or no?', 'I\'m slow today. is that a yes?'];
const walkUp = (a, n) => { const p = Z[a.zone].npcs.find(p => p.name === n); return p && dist(p, a) < 90 ? pick(['great. trading you now', 'ok! here, one second']) : pick(['great! stay there, I\'m coming to you', 'ok! walking over now', 'perfect. don\'t move, I see you', 'on my way to you']); };
// What they do about it: { re: what they say back, act: something that happens once they've said it, done: they're no longer waiting }
function weighUp(a, w, t) {
  const M = meaning(t), v = w.v || {}, O = wOpts(w), L = O.map(o => o.t), at = i => ({ i, done: !O[i].keep, run: O[i] });
  if (w.k === 'wtb' || w.k === 'beg') {
    if (carried(a, v.id) < v.n) return { done: 1, re: pick(['oh, you don\'t have them any more. never mind!', 'wait, they\'re gone? ok, forget it']) };
    const price = M.num && (M.gold || !(M.num === v.n && /all|both|yes/.test(M.s))) ? M.gold ? M.num : coinGuess(M.num, v.gold) : 0; if (price && (M.gold || price !== v.n)) {
      if (w.k === 'beg') return Math.random() < (price <= ITEMS[v.id].p * v.n ? .5 : .15) ? { done: 1, re: `ok. ${cash(price)}. I can just about do that`, act: () => openSwap(a, tradeT(w, price)) } : { re: pick(['I said I was broke :(', 'I have like four copper']) };
      if (price <= v.gold) { v.gold = price; return { done: 1, re: `${cash(price)}? DEAL. ${walkUp(a, w.who)}`, act: () => openSwap(a, tradeT(w, v.gold)) }; }
      if (v.hag) return { re: `no, ${cash(v.gold)} is all I have. yes or no?` }; v.hag = 1; const top = v.gold * rnd(1.1, 1.4); if (price <= top) { v.gold = price; return { done: 1, re: `ugh, fine. ${cash(price)}. ${walkUp(a, w.who)}`, act: () => openSwap(a, tradeT(w, v.gold)) }; } v.gold = Math.max(v.gold, Math.floor(top)); return { re: pick([`${cash(price)}?? I can do ${cash(v.gold)}, that's all I have`, `too much for me. how about ${cash(v.gold)}?`]) };
    }
    if (M.more && w.k === 'wtb') { if (v.hag) return { re: `${cash(v.gold)}. that's all there is` }; v.hag = 1; v.gold = Math.ceil(v.gold * 1.15); return { re: `ok, ok. ${cash(v.gold)}. final offer` }; }
    if (M.wait) return { re: pick(['sure, take your time', 'ok! I\'m not going anywhere']) }; if (M.no) return { done: 1, re: w.k === 'beg' ? pick(['ok :(', 'worth a try']) : pick(['ok, no worries', 'fair enough', 'aw. ok']) };
    if (M.yes) return { done: 1, re: w.k === 'beg' ? `really?? thank you! ${walkUp(a, w.who)}` : walkUp(a, w.who), act: () => openSwap(a, tradeT(w, w.k === 'beg' ? 0 : v.gold)) };
    if (/how (much|many)|what.*(price|offer|pay)|which|what do you/.test(M.s)) return { re: w.k === 'beg' ? `just ${things(v.id, v.n)}. I can't pay` : `${things(v.id, v.n)}, ${cash(v.gold)} for all of it` }; if (/why|what.*for/.test(M.s)) return { re: pick(['I\'m making something. or trying to', 'long story. so, yes?', 'my guild needs it']) }; if (/where/.test(M.s)) return { re: `I'll come to you. just say yes` };
    return { re: pick(SHRUG) };
  }
  if (w.k === 'lvl') { const l = a.lvl, m = levelOf(w.who); if (M.num) return M.num === l ? at(0) : { done: 1, re: `no you're not, it says ${l} over your head` }; return M.q && !M.no ? { done: 1, re: `${m}` } : { done: 1, re: pick(['ooh, mysterious', 'ok tough guy']) }; }
  if (w.k === 'where') { const k = /iron/.test(w.txt) ? /gorge|rustwater|east|bridge/ : /sell/.test(w.txt) ? /auction|hall|\bah\b/ : /make|craft|smith|anvil|forge|build/; if (k.test(M.s)) return at(0); if (/idk|dunno|don'?t know|no idea|no clue/.test(M.s) || M.no) return at(O.length - 1); return M.yes ? { re: 'so where??' } : { done: 1, re: pick(['hm. ok, I\'ll try that', 'really? ok, thanks']) }; }
  if (w.k === 'bot') { if (M.no || M.lol) return at(0); if (M.yes || /beep|boop/.test(M.s)) return { done: 1, re: pick(['lol. at least you\'re honest', 'haha very funny', 'a bot wouldn\'t say that. good']) }; const i = nearest(t, M, L); return i >= 0 ? at(i) : { done: 1, re: pick(['ok, you\'re real. bots don\'t type like that', 'haha. fair']) }; }
  if (w.k === 'hi') { if (M.no || M.bye) return { done: 1, re: pick(['ok, good luck!', 'no problem']) }; return { done: 1, chat: 1 }; }
  if (YESI[w.k] !== undefined) { if (M.wait && !M.no) return { re: pick(['ok, whenever you\'re ready', 'sure!']) }; if (M.no) return at(O.length - 1); if (w.k === 'wbask' && /where/.test(M.s)) return { re: O[0].re[0] }; if (M.yes || (w.k === 'helpme' && /what|which|killing/.test(M.s)) || (w.k === 'gift' && M.thx)) return at(YESI[w.k]); return { re: M.q ? pick(['what do you mean?', 'huh? yes or no?']) : pick(SHRUG) }; }
  const i = nearest(t, M, L); if (i >= 0) return at(i); if (w.k === 'ask' && PERS[w.v.n]) { const T = talkOf(a, w.v.n); T.asked = 1; T.n++; } if (M.no && O.length > 1) return at(O.length - 1);
  return { done: 1, re: M.lol ? pick(['haha', 'lol right?']) : M.thx ? pick(['any time', ':)']) : pick(['ha, fair enough', 'huh. I\'ll think about that', 'good answer', 'I like that']) };
}
function bidWeigh(a, b, t) {
  const M = meaning(t), g = bidItem(b); if (!g || !(a.pack || []).includes(g)) { return { done: 1, re: 'oh, you got rid of it? never mind' }; } if (M.num && !M.gold) M.num = coinGuess(M.num, b.gold); if (M.num && (M.gold || M.num > 3)) { if (M.num <= b.gold) { b.gold = M.num; return { done: 1, re: `${cash(M.num)}? done! ${walkUp(a, b.who)}`, go: 1 }; } if (!b.hag && M.num <= b.gold * rnd(1.1, 1.35)) { b.gold = M.num; b.hag = 1; return { done: 1, re: `ok ok, ${cash(M.num)}. ${walkUp(a, b.who)}`, go: 1 }; } b.hag = 1; return { re: pick([`I can't go to ${cash(M.num)}. ${cash(b.gold)} is my limit`, `${cash(b.gold)}. I'm not a bank`]) }; }
  if (M.wait) return { re: 'ok, I can wait a bit' }; if (M.more) { if (b.hag) return { re: `${cash(b.gold)} is my limit` }; b.hag = 1; b.gold = Math.ceil(b.gold * 1.12); return { re: `fine. ${cash(b.gold)}. final` }; } if (M.no) return { done: 1, re: pick(['ok. if you change your mind', 'aw. worth a try', 'fair, I\'d keep it too']) }; if (M.yes) return { done: 1, re: walkUp(a, b.who), go: 1 };
  return { re: /how much|what.*(offer|price)/.test(M.s) ? `${cash(b.gold)} for ${g.n}` : pick(SHRUG) };
}

// ---------- nobody is waiting: just talking ----------
const TALKON = [[/\b(group|party|team up|lfg|join me|come with|adventure|dungeon|quest together)\b/, 'group'], [/\b(buy(ing)?|wts|sell(ing)?|need any|want (any|some)|trade)\b/, 'buy'], [/\b(news|did i miss|what'?s new|happening|going on)\b/, 'news'], [/\b(where.*(go|level|lvl|quest|xp|farm)|good (spot|place)|what should i do)\b/, 'spot'], [/\b(bots?|botting|cheat(er|ing)?s?)\b/, 'bots'], [/\b(goal|working (on|towards?)|aim(ing)?|up to|plans?)\b/, 'goal'], [/\b(do for (a living|work)|your job|for work|when you'?re not|in real life|irl|do you do|who are you|about you(rself)?)\b/, 'life'], [/\bask me\b/, 'ask'], [/\b(how('?s| is| are| r) (it|you|u|things|life|your day)|what'?s up|sup|wassup|your day|hru)\b/, 'day']];
function chatBack(a, n, t) {
  const P = PERS[n], M = meaning(t), T = talkOf(a, n), p = G.ppl[n]; if (!P || !p) return pick(['hm?', 'sorry, busy', 'lol ok', 'can\'t talk, fighting']); const far = !T.at || G.t - T.at > 480; if (far) { T.n++; addRel(n, 3); }
  if (p.rel < -50) { if (M.sorry) { if (T.said.sorry !== dayNo()) addRel(n, 8); T.said.sorry = dayNo(); return pick(['we\'ll see.', 'mm. keep saying it, and then stop doing it']); } return 'you know what you did. or your "bot" does'; }
  if (M.rude) { addRel(n, -8); return pick(['wow. ok', 'rude', 'I don\'t need this today']); }
  if (T.node) { const i = nearest(t, M, T.node.map(q => q[0])); if (i >= 0) { const q = T.node[i]; T.node = null; if (q[2]) T.cb = q[2]; addRel(n, 2); return q[1]; } }
  const who = Object.keys(G.ppl).find(q => q !== n && M.s.includes(q.toLowerCase())); if (who) { T.node = null; return who === P[6] ? P[7] : G.ppl[who].gone ? 'haven\'t seen them in a while' : pick([`${who}? I've seen the name. never talked`, `level ${G.ppl[who].lv}, I think. seems all right`]); }
  for (const [re, k] of TALKON) if (re.test(M.s)) { const q = TOPICS.find(q => q[0] === k); if (k === 'ask' && T.asked) return 'I did already!'; if (k === 'group' && !Z[a.zone].npcs.some(q => q.name === n)) return pick(['I\'m too far away right now', 'where are you? I\'m on the other side of the world']); T.said[k] = dayNo(); T.node = null; const r = q[3](a, n, T, P); if (!['group', 'buy'].includes(k)) addRel(n, 1); return r; }
  if (/what.*(lvl|level)|(lvl|level) are you/.test(M.s)) return `${p.lv}`; if (/where are (you|u)|where.*you at/.test(M.s)) { const z = Object.keys(Z).find(z => Z[z].npcs.some(q => q.name === n)); return z ? z === a.zone ? 'right here! turn around' : `${ZONES[z].n}` : 'around'; } if (/\b(love|marry|date|pretty|handsome|cute)\b/.test(M.s)) return pick(['um. thanks?', 'haha. I\'m spoken for, by this game', 'that\'s sweet. and strange']);
  if (M.bye) { T.node = null; T.at = G.t - 481; return pick(['bye! stay out of the fen', 'see you around', 'take care out there']); } if (M.thx) return pick(['any time', 'no problem', ':)', 'you\'re welcome']); if (M.sorry) return pick(['for what? you\'re fine', 'don\'t worry about it']);
  if (M.hi) return greeting(a, n, { ...T, n: 3 }) || pick(['hey!', 'hi there', 'hello :)']); if (M.lol) return pick(['haha', 'lol', ':D']); if (M.q) return pick(['good question. no idea', 'I\'d have to look that up', 'ask me something easier', 'hmm. I really don\'t know', 'no clue, sorry']); if (M.yes || M.no) return pick(['ok!', 'fair enough', 'got it']); return pick(['haha yeah', 'I know what you mean', 'true', 'mm. maybe', 'right?']);
}

// ---------- you whisper somebody ----------
const slowly = (a, n, t, then) => { const T = talkOf(a, n), d = 900 + Math.min(2400, String(t).length * 26) + Math.random() * 500; T.wait = Date.now() + d; setTimeout(() => { if (!G || !a.online) return; if (t) say(a.zone, n, t, a.id, 'w'); T.wait = 0; if (then) setTimeout(() => { if (G && a.online) then(); }, 500); emit('talked', { a, who: n }); }, d); };
function whisperTo(a, n, t) {
  const p = G.ppl[n], w = G.whispers.find(q => q.acc === a.id && q.who === n), b = !w && G.bids.find(q => q.acc === a.id && q.who === n && bidItem(q)), near = Z[a.zone].npcs.some(q => q.name === n);
  talkTo = n; say(a.zone, a.name, `(to ${n}) ${t}`, a.id, 'r'); talkTo = ''; if (!coverUp(a, 'reply', 1)) a.heat = Math.max(0, a.heat - 1);
  if (G.down || (!near && p && (p.gone || !here(n)))) { sysTo(a, `${n} is not online.`); return; } if (p && w) addRel(n, 2);
  // Exactly one of the ready answers, word for word
  if (w) { const r = weighUp(a, w, t), o = r.run; if (r.done) { G.whispers = G.whispers.filter(q => q !== w); talkOf(a, n).node = null; } else { w.exp = G.t + 240; w.till = G.t + 720; w.late = 0; } if (r.chat || (o && o.say)) return void smallChat(a, n); return slowly(a, n, o ? o.act ? o.act(a) : pick(o.re) : r.re, r.act); }
  if (b) { const r = bidWeigh(a, b, t); if (r.done && !r.go) G.bids = G.bids.filter(q => q !== b); if (r.done && r.go) b.till = G.t + 720; return slowly(a, n, r.re, r.go && (() => { const g = bidItem(b); if (g) openSwap(a, { who: n, kind: 'bid', ref: b.id, my: { t: g.n }, their: { gold: b.gold } }); })); }
  if (LIVES[n] && !PERS[n]) return slowly(a, n, chatWith(a, n)); slowly(a, n, chatBack(a, n, t));
}
// Things you might say to this person, for anybody who doesn't know how to begin. [Tab] goes through them.
let ideasFor = (a, n) => { const w = G.whispers.find(q => q.acc === a.id && q.who === n), T = hadTalk(a, n); return w ? wOpts(w).map(o => o.t) : G.bids.some(q => q.acc === a.id && q.who === n) ? ['Yes, let\'s trade.', 'No, thanks.', 'Can you go higher?'] : T && T.node ? T.node.map(q => q[0]) : PERS[n] && G.ppl[n] ? talkOpts(a, n).map(o => o.t).filter(t => !/something else/.test(t)) : ['Hi!', 'Want to group up?']; };

// ---------- you say something out loud ----------
function speakUp(a, t) {
  const M = meaning(t); say(a.zone, a.name, t); if (a.bot.on) return; const near = nearFolk(a).filter(p => dist(p, a) < 460), L = publicLines(a), named = near.find(p => M.s.includes(p.name.toLowerCase()));
  if (named) return void setTimeout(() => { if (G) say(a.zone, named.name, chatBack(a, named.name, t)); }, 1500); if (!near.length) return;
  if (/\b(wts|sell(ing)?)\b/.test(M.s)) { const s = L.find(l => /^Selling/.test(l[0])); return s ? s[1]() : answerAll(a, ['selling what? your bag looks empty', 'no thanks']); } if (/\b(lfg|lfm|group|party|team up)\b/.test(M.s)) return L.find(l => /group up/.test(l[0]))[1](); if (/\b(wtb|buying)\b/.test(M.s)) return answerAll(a, ['try the Auction Hall', 'sorry, not selling mine']);
  if (M.hi) return answerAll(a, ['hey', 'hello :)', 'hi hi', 'o/']); if (/what.*(up to|doing)/.test(M.s)) return answerAll(a, n => chatWith(a, n)); if (M.q && Math.random() < .7) return answerAll(a, /where/.test(M.s) ? ['check your map, M', 'ask a guard', 'no idea, I\'m lost too'] : ['no idea', 'good question', 'ask in the forums', 'depends']); if (M.lol && Math.random() < .5) return answerAll(a, ['lol', 'haha']); if (Math.random() < .3) answerAll(a, ['true', 'lol', 'what', 'same', '?']);
}
// Your group hears you, and does what it can.
function groupHears(a, t) {
  const F = followers(a), M = meaning(t); if (!F.length) return; const L = /ready|\brdy\b/.test(M.s) ? ['ready', 'r', 'ready!'] : /wait|stop|hold/.test(M.s) ? ['ok, waiting', 'k'] : /heal|help/.test(M.s) ? ['on it', 'coming'] : /\b(go|pull|attack|start)\b/.test(M.s) ? ['going!', 'here we go', 'behind you'] : M.hi ? ['hey', 'hi!'] : M.thx ? ['np', 'you too'] : M.bye ? ['thanks for the group', 'bye!'] : M.q ? ['up to you', 'I\'ll follow you'] : ['ok', 'k', 'sounds good'];
  F.slice(0, 3).forEach((p, i) => { if (i && Math.random() < .5) return; setTimeout(() => { if (G && p.follow === a.id) say(a.zone, p.name, pick(L), a.id, 'p'); }, 1100 + i * 1300 + Math.random() * 700); });
}
let sysTo = () => 0;
