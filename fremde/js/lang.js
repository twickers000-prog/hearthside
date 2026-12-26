// Der Fremde am Main - how much German you follow (Hören), how much you can read (Lesen), and saying it out loud.
//
// A spoken line is a pair: [the English, the German]. On screen it is always all German; the English shows when you point at it.
// Marks: {Wort|gloss} says what a word means just here, and in the English half {Wort|gloss} reads as the gloss. @N is the player's name.
const tierOf = v => v < 25 ? 0 : v < 50 ? 1 : v < 75 ? 2 : 3;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const MARK = /\{([^|{}]+)\|([^|{}]*)(\|!)?\}/g;
const named = s => s.replace(/@N/g, () => S ? S.name : 'Fremder');
const plain = s => named(s).replace(MARK, '$1');

const wordSpan = (w, gloss, cls = '') => { const id = FORM[w] || FORM[w.charAt(0).toLowerCase() + w.slice(1)] || FORM[w.charAt(0).toUpperCase() + w.slice(1)]; return `<span class="w ${cls}" tabindex="-1"${id ? ` data-v="${id}"` : ''}${gloss ? ` data-g="${esc(gloss)}"` : ''}>${esc(w)}</span>`; };
// Plain German text: every word the game knows can be pointed at.
const known = s => s.split(/([A-Za-zÄÖÜäöüß]+)/).map((t, i) => i % 2 ? (FORM[t] || FORM[t.toLowerCase()] ? wordSpan(t) : esc(t)) : esc(t)).join('');
// A marked German string as HTML, every known word ready to be pointed at.
function marked(str) { let out = '', at = 0; str = named(str); str.replace(MARK, (m, w, g, rare, i) => { out += known(str.slice(at, i)) + wordSpan(w, g, 'k'); at = i + m.length; return m; }); return out + known(str.slice(at)); }
// The English of a line, as clean sentences.
const inEnglish = s => named(s).replace(MARK, '$2').replace(/\bthe the\b/g, 'the').replace(/(^|[.!?…] +)([a-zäöü])/g, (m, a, b) => a + b.toUpperCase());
// German with its English behind it. on: also print the English underneath (the H key).
const gloss = (de, en, on) => `<span class="de" data-en="${esc(inEnglish(en))}">${marked(de)}</span>${on ? `<span class="help">${esc(inEnglish(en))}</span>` : ''}`;
// Corrections: the better German to read, what it means and why behind it.
const besser = (de, en) => `<span class="de" data-en="${esc(en)}">${de}</span>`;
const KORR = {"Ich brauche einen Pass nach Würzburg.": "I need a pass to Würzburg.", "Ich bin kein Dieb.": "I am not a thief.", "Hast du etwas gesehen?": "Did you see anything?", "Ist es nachts laut hier?": "Is it loud here at night?", "Arbeiten Sie nachts?": "Do you work at night?", "Ich suche.": "I am searching.", "Ein Wort am Tag ist genug.": "One word a day is enough.", "Haben Sie ein altes Blatt gefunden?": "Have you found an old leaf?", "Könnten Sie mir bitte das Blatt geben?": "Could you please give me the leaf?", "Ich frage in Kitzingen.": "I will ask in Kitzingen.", "Ich bitte Sie um zehn Säcke Korn.": "I ask you for ten sacks of grain.", "Ich möchte mit Ihnen reden.": "I would like to talk with you.", "Er macht sich Sorgen.": "He is worried.", "Ich gehe auf den Berg und suche den Schleier.": "I will go up the hill and look for the veil.", "Ich lege mich in den Weg und bin still.": "I lie down in the path and keep quiet.", "Gut, ich gehe heute Nacht hin.": "Good, I will go there tonight.", "Gut, ich gehe in die Höhle.": "Good, I will go into the cave.", "Ich habe großen Hunger.": "I am very hungry.", "Wo ist das Holz?": "Where is the wood?", "Ich komme vom Fluss.": "I come from the river.", "Ich suche Arbeit. Ich bin stark.": "I am looking for work. I am strong.", "Ich nehme ein Brot.": "I will take a loaf.", "Das ist mir zu teuer.": "That is too expensive for me.", "Ich möchte arbeiten. Ich bin stark!": "I would like to work. I am strong!", "Ich bin sehr müde. Ich brauche ein Bett.": "I am very tired. I need a bed.", "Ich kann nicht lesen, aber ich möchte es lernen.": "I cannot read, but I would like to learn.", "Ich bin bereit.": "I am ready.", "Ich suche den Weg nach Hause.": "I am looking for the way home.", "Ich helfe Ihnen.": "I will help you.", "Der Kessel spricht?": "The cauldron speaks?", "Guten Tag, Herr Hauptmann.": "Good day, captain.", "Ich bringe einen Brief.": "I bring a letter.", "Ich habe einen Brief für einen Mönch.": "I have a letter for a monk.", "Ich habe in Kitzingen gearbeitet.": "I have worked in Kitzingen.", "Lassen Sie mich bitte hinein.": "Please let me in.", "Hier ist ein Brief vom Pfarrer.": "Here is a letter from the priest.", "Wer liest, der reist.": "Whoever reads, travels.", "und ich komme vom Fluss.": "and I come from the river.", "Ich werde ihr helfen.": "I will help it.", "weil sie allen gehört.": "because it belongs to everybody.", "Dann gebe ich ihm Brot.": "Then I will give him bread."};
function korrektur(s) { s = named(s); const de = [...s.matchAll(/\*([^*]+)\*/g)].map(m => m[1]).sort((a, b) => b.length - a.length)[0]; if (!de) return esc(s); const en = KORR[de] || (/, und ich komme vom Fluss/.test(de) ? named('My name is @N, and I come from the river.') : /^Ich heiße/.test(de) ? de.replace('Ich heiße', 'My name is') : /^Ich bin .*guter Mensch/.test(de) ? de.replace('Ich bin', 'I am').replace('Ich bin ein guter Mensch', 'I am a good person') : ''), warum = s.replace(new RegExp(':?\\s*\\*' + de.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\*'), '.').replace(/\*/g, '').replace(/([.!?])\.$/, '$1').replace(/(^|[.!?] )(Smoother|Better|Softer|Try|Also|In full|Polite|The whole sentence|The whole question|It says)\./g, '$1').trim(); return besser(`Besser so: <b>${known(de)}</b>`, [en, warum].filter(Boolean).join(' ')); }
// A call in a game: German to read, the English behind it. Pointing at it stops the clock, H prints it.
const ruf = (de, en, st = '') => `<span class="de ruf" data-en="${esc(en.charAt(0).toUpperCase() + en.slice(1))}"${st ? ` style="${st}"` : ''}>„${known(de)}“</span>`;
let UH = 0, UL = 0; const liest = () => !$('#tip').hidden && !!document.querySelector('#game .order:hover, #game .fix:hover, #game .lies:hover'), uhr = () => performance.now() - UH, uhrTick = () => { const n = performance.now(); if (GM.on && liest()) UH += n - UL; UL = n; }, ruhe = async ms => { const a = uhr(); while (uhr() - a < ms) await wait(20); };
// Every word that turns up in a line, for the word book.
function wordsIn(str) { const out = new Set(); const look = t => { const id = FORM[t] || FORM[t.toLowerCase()]; if (id) out.add(id); }; named(str).replace(MARK, (m, w) => { w.split(/[^A-Za-zÄÖÜäöüß]+/).forEach(look); return m; }); return [...out]; }

// ---------- writing ----------
// ~so~ marks old script, legal letters and formulas, which stay blurred until 75.
const hash1 = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const SMALL = new Set(['der', 'die', 'das', 'und', 'ein', 'im', 'am', 'zum', 'mit', 'für', 'ist', 'zu', 'in', 'an', 'es']);
function fadeWord(w, lv, old, seed) {
  const t = tierOf(lv), r = i => (hash1(seed + w + i) % 1000) / 1000, blur = c => `<span class="bl">${c}</span>`; if (t === 3 || (t === 2 && !old)) return esc(w);
  if (t === 2) return [...w].map((c, i) => r(i) < .3 + (lv - 50) / 25 * .3 ? esc(c) : blur('·')).join('');
  if (t === 1 && !old) { const noun = w[0] !== w[0].toLowerCase(); if (noun || w.length <= 3 || SMALL.has(w.toLowerCase())) return esc(w); const keep = Math.max(1, Math.round(w.length * (.35 + (lv - 25) / 25 * .35))); return [...w].map((c, i) => i < keep ? esc(c) : blur('·')).join(''); }
  const q = .22 + Math.min(lv, 25) / 25 * .3; return [...w].map((c, i) => (i === 0 && !old) || r(i) < q ? esc(c) : blur('_')).join('');
}
function writing(text, lv, seed = '') { let old = false; return named(text).split(/(~|\n|[A-Za-zÄÖÜäöüßſ]+)/).map(t => { if (t === '~') { old = !old; return ''; } if (t === '\n') return '<br>'; return /^[A-Za-zÄÖÜäöüßſ]+$/.test(t) ? fadeWord(t, lv, old, seed) : esc(t); }).join(''); }
const plainWriting = t => named(t).replace(/~/g, '');

// ---------- grammar, for lines that are put together on the spot ----------
const NUMS = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'], TENS = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'];
const EN_N = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
const num = n => n < 20 ? NUMS[n] : n % 10 ? (n % 10 === 1 ? 'ein' : NUMS[n % 10]) + 'und' + TENS[n / 10 | 0] : TENS[n / 10 | 0];
const pfennig = n => n === 1 ? 'einen Pfennig' : `${num(n)} Pfennig`, pence = n => n === 1 ? 'one penny' : `${EN_N[n] || n} pence`;
const DEF = { nom: { der: 'der', die: 'die', das: 'das' }, akk: { der: 'den', die: 'die', das: 'das' }, dat: { der: 'dem', die: 'der', das: 'dem' } };
const INDEF = { nom: { der: 'ein', die: 'eine', das: 'ein' }, akk: { der: 'einen', die: 'eine', das: 'ein' } };
const the = (id, k = 'nom') => `${DEF[k][VOC[id].art]} ${VOC[id].w}`, a_ = (id, k = 'akk') => `${INDEF[k][VOC[id].art]} ${VOC[id].w}`;
const some = (n, id) => n === 1 ? a_(id) : `${num(n)} ${VOC[id].plw || VOC[id].w}`;
const enSome = (n, id, pl) => n === 1 ? `one ${VOC[id].en}` : `${EN_N[n]} ${pl || VOC[id].en + 's'}`;
const ADJ = { akk: { der: 'en', die: 'e', das: 'es' }, defakk: { der: 'en', die: 'e', das: 'e' } };
const aAdj = (adj, id) => `${INDEF.akk[VOC[id].art]} ${adj}${ADJ.akk[VOC[id].art]} ${VOC[id].w}`, theAdj = (adj, id) => `${DEF.akk[VOC[id].art]} ${adj}${ADJ.defakk[VOC[id].art]} ${VOC[id].w}`;
const andList = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' und ' + L[L.length - 1];
const andEn = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1];
const Cap = s => s.charAt(0).toUpperCase() + s.slice(1);

// ---------- saying it ----------
// Edge brings natural voices that Microsoft speaks online; Windows itself only has a few old, flat ones. The natural ones come first, the built-in ones step in without internet.
const VOICE = { list: [], on: localStorage.dfm_say !== '0', rate: +(localStorage.dfm_rate || 1), natur: localStorage.dfm_natur !== '0', aus: 0, nr: 0 };
const loadVoices = () => { if (!window.speechSynthesis) return; VOICE.list = speechSynthesis.getVoices().filter(v => /^de/i.test(v.lang)); };
if (window.speechSynthesis) { loadVoices(); speechSynthesis.addEventListener('voiceschanged', loadVoices); }
const MALE = /stefan|conrad|killian|florian|jonas|jan\b|markus|yannick|hans|bernd|christoph|kasper|klaus|ralf|male(?!.*fe)/i, FEMALE = /katja|hedda|amala|seraphina|ingrid|leni|louisa|elke|gisela|klarissa|maja|tanja|anna|petra|google|female/i;
const NATUR = v => /natural/i.test(v.name), naturStimmen = () => VOICE.list.filter(NATUR);
// Who has which voice. Jonas and Ingrid come from Austria, Jan and Leni from Switzerland, so they speak for people from elsewhere. Florian and Seraphina guess the language of
// what they read, so they only get people who talk in whole sentences, never single words or calls.
const ROLLEN = { Katja: 'gundel else_ rosa agnes klara apollonia trine marga ursel', Amala: 'barbel lena adelheid kaetterle marie ida jakob hansl gerlinde marktfrau kunde1', Seraphina: 'nixe toter2 dorothea hedwig', Ingrid: 'mechthild notburga kunde3', Leni: 'walburga richmut kraehe lies gans',
  Conrad: 'veit endres pfarrer wache domherr contz konrad goerg schultheiss bertram otto lutz eckart buerger', Killian: 'tilman lorenz kilian fiedler joerg nickel kaspar till veltin wendel blasius kunde4 utz rab2 du', Florian: 'anselm albrecht ratsherr balduin grauer weidner', Jonas: 'jobst burkhard bader ulrich ambros jonas mueller kunde2 rab1 michel', Jan: 'kunz raeuber schaefer balthasar crispin pippin rolf schwarzer rabh toter1 veitl bauer' };
const ROLLE = {}; for (const n in ROLLEN) for (const k of ROLLEN[n].split(' ')) ROLLE[k] = n;
function voiceFor(who, natur) {
  const P = PEOPLE[who] || {}, f = P.f, L = natur ? naturStimmen() : VOICE.list.filter(v => !NATUR(v)); if (natur) { const v = L.find(q => q.name.includes(' ' + ROLLE[who] + ' ')); if (v) return v; }
  const want = L.filter(v => (f ? FEMALE : MALE).test(v.name) && !(f ? false : /female/i.test(v.name))), loc = want.filter(v => natur ? /de-DE/i.test(v.lang) : v.localService), M = loc.length ? loc : want.length ? want : L; return M.length ? M[(P.vi || 0) % M.length] : null;
}
function sayIt(text, who, slow, alt) {
  if (!VOICE.on || !window.speechSynthesis || !VOICE.list.length || !text) return; const nr = ++VOICE.nr, P = PEOPLE[who] || {}, tempo = slow ? .6 : [.82, .9, .98, 1.04][S ? tierOf(S.hoer) : 0];
  const natur = !alt && VOICE.natur && who !== 'du' && navigator.onLine && performance.now() >= VOICE.aus && naturStimmen().length > 0, v = voiceFor(who, natur) || voiceFor(who, !natur); let t = plain(text).replace(/~/g, '').replace(/[»«„“”]/g, ' '); if (!natur) t = t.replace(/…|\.\.\./g, ' ');
  const u = new SpeechSynthesisUtterance(t); u.lang = v ? v.lang : 'de-DE'; if (v) u.voice = v; const pi = P.pi || 1;
  // a natural voice stays natural only near its own pitch, so people differ by a little; the old voices need more
  u.pitch = natur ? clamp(1 + (pi - 1) * (pi > 1 ? .3 : .4), .8, 1.2) : clamp(pi * (v && P.f === !!MALE.test(v.name) ? (P.f ? 1.35 : .75) : 1), .1, 2); u.rate = (natur && slow ? .68 : tempo) * VOICE.rate; u.volume = clamp(vol * 1.7, 0, 1);
  if (natur) { let da = 0; const ersatz = () => { if (da || nr !== VOICE.nr) return; da = 1; VOICE.aus = performance.now() + 60000; sayIt(text, who, slow, 1); }; u.onstart = () => { da = 1; }; u.onerror = e => { if (!/interrupted|canceled|not-allowed/.test(e.error)) ersatz(); }; setTimeout(ersatz, 3000); }
  speechSynthesis.cancel(); speechSynthesis.speak(u); VOICE.zuletzt = u;
}
const hush = () => { VOICE.nr++; if (window.speechSynthesis) speechSynthesis.cancel(); };

// ---------- understanding what you type ----------
const norm = s => named(s).toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const loose = s => norm(s).replace(/ae/g, 'a').replace(/oe/g, 'o').replace(/ue/g, 'u');
function apart(a, b) { if (Math.abs(a.length - b.length) > 2) return 9; let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; } return p[b.length]; }
const alike = (a, b) => a === b || (a.length > 3 && b.length > 3 && apart(a, b) <= (Math.min(a.length, b.length) > 6 ? 2 : 1));
const ENGLISH = new Set('the you are is my name what where who please hello help want need can could would have work give me money food bread yes no thanks thank sorry understand speak english i am looking for how much this that with and to from do not dont im'.split(' '));
// How well typed words match a sentence: 0 to 1.
function matches(typed, target) { const A = loose(typed).split(' ').filter(Boolean), B = loose(target).split(' ').filter(Boolean); if (!A.length || !B.length) return 0; const left = A.slice(); let hit = 0; for (const b of B) { const i = left.findIndex(a => alike(a, b)); if (i >= 0) { hit++; left.splice(i, 1); } } return hit * 2 / (A.length + B.length); }
const sameText = (a, b) => loose(a) === loose(b);
// Picks the reply you meant. Returns { i, how: 'exact' | 'near' | 'rough' } or { how: 'english' | 'none' }.
function meant(typed, opts) {
  let best = -1, top = 0; opts.forEach((o, i) => { if (!o.d) return; let m = matches(typed, o.d); for (const alt of o.alt || []) m = Math.max(m, matches(typed, alt)); if (o.k && new RegExp(o.k, 'i').test(loose(typed) + ' ' + norm(typed))) m = Math.max(m, .5); if (m > top + 1e-6) { top = m; best = i; } });
  if (best >= 0 && [opts[best].d, ...(opts[best].alt || [])].some(d => sameText(typed, plain(d)))) return { i: best, how: 'exact' }; if (top >= .72) return { i: best, how: 'near' }; if (top >= .4) return { i: best, how: 'rough' };
  const W = norm(typed).split(' ').filter(Boolean); if (W.length && W.filter(w => ENGLISH.has(w)).length / W.length >= .5) return { how: 'english' }; return { how: 'none' };
}
