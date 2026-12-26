// Idle Hands - replies that fit what somebody just said: Murmur, forum messages, and whispers in the game. No DOM.

// ---------- people in Everdusk: [their line, you, them, you, them] ----------
const TALK = {}; [
  ['long shift. this is the good part of my day', 'What do you do?', 'nights on a ward. mostly socks and jello', 'Hope tomorrow\'s quieter.', 'don\'t say the Q word'],
  ['a man thanked me today. just for the jello', 'That\'s a good day, then.', 'it was, actually', 'Was it good jello?', 'it was green. so no'],
  ['do you ever stand in the Veilwood and not do anything?', 'All the time.', 'it\'s the music, isn\'t it', 'There are wolves in there.', 'they\'re quiet if you are'],
  ['kyle is lvl 11 already. i hate kyle', 'You\'ll catch him.', 'i WILL', 'Is Kyle any good, though?', 'no!! he dies to crows'],
  ['my mom says 10 more minutes', 'Better make them count.', 'ONE MORE ROCK', 'Mine says that too.', 'arent you like 30'],
  ['got a B in math!!! ok a B minus', 'Still a B.', 'thats what IM saying', 'What went wrong?', 'fractions'],
  ['time is money friend', 'Then I won\'t keep you.', 'smart. I like that', 'What\'s the rate?', 'for you? ask me tomorrow'],
  ['moved two sedans today. moved zero swords', 'Which is harder?', 'swords. nobody test drives a sword', 'Ever think of swapping jobs?', 'the hours are the same'],
  ['everything has a price. what\'s yours', 'More than you\'ve got.', 'ha. good answer', 'Let me think about it.', 'take a card'],
  ['typing with one hand, baby in the other', 'Go. The rocks will wait.', 'they always do. thank you', 'How old?', 'nine weeks. so am I, it feels like'],
  ['he smiled today. or gas', 'I\'m going with smiled.', 'me too', 'Same face, honestly.', 'lol it really is'],
  ['if I stop answering I am asleep', 'Sleep. I\'ll watch your character.', 'best offer all week', 'Noted.', 'zzzz'],
  ['breakfast rush is over. now I hit boars', 'Which is worse?', 'boars don\'t send it back', 'What\'s good there?', 'the hash. don\'t ask what\'s in it'],
  ['somebody ordered pancakes with no pancakes', 'So... syrup?', 'a plate of syrup. he tipped well', 'Did you charge him?', 'half'],
  ['come by if you\'re ever off route 9', 'I might, you know.', 'ask for me. everybody does, there\'s only me', 'Do I get a discount?', 'you get a bigger fork'],
  ['nobody ever thanks the healer', 'Thank you, healer.', 'oh. oh, that\'s nice', 'Maybe they\'re busy dying.', 'and whose fault is THAT'],
  ['hold music again. it is the same song', 'How long now?', 'forty minutes. I know the flute part', 'Hang up. Play the game.', 'I can\'t. I\'m third in line'],
  ['fine. FINE. I will heal you too', 'I didn\'t ask!', 'nobody ever does. hold still', 'Much appreciated.', 'finally, manners'],
  ['I watch people for a living. you walk funny', 'Bad knee.', 'mm. both of them, every time, on the same tile', 'Do I? How?', 'like you know where you\'re going. nobody does'],
  ['the mall is very quiet at 3', 'Creepy.', 'the mannequins are fine. it\'s the fountain', 'At least you get paid for it.', 'a little. not for the fountain part'],
  ['I have a list. you are not on it yet', 'Let\'s keep it that way.', 'that is up to you', 'Who\'s at the top?', 'somebody with very regular habits'],
  ['stand still i\'m drawing you', 'Is this my good side?', 'you have two sides. it\'s pixels', 'Okay. Hurry up.', 'art can\'t be rushed. done'],
  ['my roommate ate my still life', 'All of it?', 'he left the grapes. they were plastic', 'Call it performance art.', 'I handed in the plate'],
  ['the gorge is all the wrong orange and i love it', 'What\'s the right orange?', 'there isn\'t one. that\'s the thing', 'I only see rocks.', 'you poor thing'],
  ['HELLO. HOW DO I TURN OFF THE BIG LETTERS', 'Press Caps Lock, on the left.', 'oh. There. Thank you. I thought I was angry', 'I don\'t mind them.', 'THAT IS KIND OF YOU'],
  ['I walked eleven miles a day for thirty years. This is easier on the knees', 'Any dogs?', 'One. Biscuit. We came to an arrangement', 'And the view\'s better.', 'It rains about the same'],
  ['My grandson plays this. I have not told him it is me', 'You should tell him.', 'He asked me for gold yesterday. I will wait', 'Your secret\'s safe.', 'He is legolaz. Do not laugh'],
  ['we broke up. creative differences. he wanted to be good', 'So what now?', 'solo career. or a real job. one of those is a joke', 'His loss.', 'he got the van'],
  ['i\'m going to be the first 30 on this server', 'Good luck. It\'s a long way.', 'I have nothing else on', 'What happens at 30?', 'nobody knows. THAT\'S why'],
  ['sell me something with a name', 'I\'ll see what I\'ve got.', 'if it glows I\'ll pay extra', 'Name it yourself.', 'I named my bass Kevin. never again'],
  ['the library closes at ten so i have to be quick', 'What are you after?', 'crow feathers. and a late fee waiver', 'Then I\'ll be quick too.', 'ty. shh'],
  ['the librarian plays too. she won\'t say who she is', 'Is it a healer?', 'she shushed me in trade chat. so maybe', 'Leave her a clue.', 'I hid a note in the L section'],
  ['shh', 'Sorry.', '...ok she\'s gone', 'You whispered me.', 'I did it quietly'],
  ['I have written nine words today. four were moss', 'What were the other five?', 'is, the, of, of, and help', 'Nine more than me.', 'then we are both ahead'],
  ['do not ask me about the thesis', 'I wasn\'t going to.', 'good. it\'s fine. it\'s going fine', 'So how\'s the thesis?', 'I am logging off now'],
  ['moss does not care about any of this', 'Lucky moss.', 'exactly my third chapter', 'Neither do rocks.', 'moss would disagree. slowly'],
  ['Rules exist for a reason.', 'I agree completely.', 'Good. Tuck your shirt in.', 'Which one did I break?', 'I didn\'t say you had. Interesting that you asked.'],
  ['I reported three this morning before assembly.', 'Bots?', 'One was a bot. Two were running in the corridor.', 'You must be popular.', 'I am respected. It is quieter.'],
  ['Do you have a hall pass for that ore?', 'The dog ate it.', 'I have heard that one from better liars.', 'It\'s my free period.', 'Hm. Carry on. Walk, don\'t run.'],
  ['i smell like vanilla forever now', 'There are worse smells.', 'yes. "autumn bonfire"', 'My last job was toner.', 'oh no. solidarity'],
  ['mother tallow is good at her job and i will not apologise', 'She killed my whole group.', 'like I said. good at her job', 'You root for the boss?', 'she runs a small candle business. I relate'],
  ['we have a sale on autumn', 'All of autumn?', 'two for one. it comes with leaves', 'I\'ll take a small one.', 'that\'ll be September'],
  ['no snow. no money. iron', 'Here\'s hoping for a blizzard.', 'bless you', 'Is iron better money than snow?', 'some weeks. warmer too'],
  ['that vein was mine', 'Sorry, didn\'t see your name on it.', 'it was on the back', 'Take the next one.', 'fine. don\'t race me'],
  ['you selling or just standing there', 'Just standing here.', 'free country. move left a bit', 'What do you need?', 'iron. always iron'],
  ['did you know Farmer Dunn\'s wife is buried under the third scarecrow', 'I did not want to know that.', 'nobody does!! it\'s in the second quest', 'Which one is third?', 'count from the well. don\'t dig'],
  ['nobody reads the quests. I read the quests', 'What am I missing?', 'the crows have a union', 'I read the first line.', 'the last line is where it gets sad'],
  ['Captain Ferrin is lying about the bridge', 'What did he do?', 'he built it. then he sold the map to the bandits', 'I thought he seemed nice.', 'he gives you a hat. that\'s how he gets you'],
  ['he\'s in Nebraska tonight', 'Long way off.', 'home by Sunday, if the road\'s kind', 'Does he play too?', 'he says he\'d rather drive. imagine'],
  ['I play till the phone rings', 'Then I hope it rings soon.', 'me too. but one more quest first', 'What if it\'s busy?', 'he knows. he lets it ring twice'],
  ['it\'s so quiet out here in the Veil. I like it', 'It gets loud when the wolves come.', 'even they keep it down for me', 'Mind if I join you?', 'pull up a mushroom'],
  ['I am an actual priest. People think it\'s a bit.', 'A mender, then. Obviously.', 'It would have been odd to pick hexer.', 'I believe you, Father.', 'Hank is fine. It\'s my evening off.'],
  ['Healing you costs me nothing. Remember that.', 'Thank you, Hank.', 'Any time. Mostly evenings.', 'It costs you mana.', 'Ha. It does. Don\'t tell anybody.'],
  ['I hear confessions Saturdays. Real ones. But go on.', 'I left something running overnight.', 'We all have. Go and check on it.', 'Nothing to report.', 'Then you\'re the first this week.'],
].forEach(([l, a, b, c, d]) => { TALK[l] = [[a, b], [c, d]]; });

// ---------- people from the forum ----------
const HIYA = {}; [
  ['the eels say hi', 'Say hi back.', 'they did a little wiggle', 'How many eels?', 'one. he answers for everyone'], ['whats up', 'Not much. Just mining.', 'classic', 'Trying to work out what to build next.', 'whatever broke last. thats always the answer'],
  ['Hello. Is it broken?', 'Always.', 'Then read the log, and change one thing at a time.', 'No, it\'s running fine.', 'Then don\'t touch it.'], ['I have ten minutes.', 'I\'ll be quick.', 'Nobody ever is.', 'It can wait.', 'It usually can.'],
  ['hiiii', 'Hi! You\'re up late.', 'its only 3', 'Shouldn\'t you be studying?', 'i am studying. emotionally'], ['omg finally someone', 'Quiet night?', 'its just me and tinfoil. he wont take his hat off', 'What did I miss?', 'grubb posted a poem'],
  ['say something only you would say', 'I fixed printers for six years.', 'nobody would make that up. ok. go ahead', 'Something only I would say.', 'thats exactly what THEY would say'], ['are you alone', 'There\'s a cat in the hallway.', 'whose cat', 'Yes.', 'thats what i thought you would say'],
  ['Good afternoon.', 'Good afternoon. How is business?', 'Discreet, dear.', 'I need some advice.', 'Small amounts, odd hours, clean shoes.'], ['Be brief, dear.', 'I only wanted to say hello.', 'And you have. Beautifully done.', 'Is now a bad time?', 'It is always a bad time. That is why I am paid.'],
  ['evening', 'Evening. Still up?', 'still up.', 'Any news from their side?', 'they\'re quiet. I never liked quiet.'], ['still here', 'Do you ever miss it?', 'on Sundays.', 'Good. I have questions.', 'one at a time.'],
  ['what', 'Nothing. Just saying hello.', 'ok. hello. dont touch my rock', 'We keep meeting at that vein.', 'because its MINE'], ['my rock', 'There are other rocks.', 'not like this one', 'Okay. Your rock.', 'thank you. was that so hard'],
  ['Hello! Lovely to hear from the competition.', 'How is the family?', 'Growing. So is the feverleaf.', 'You keep undercutting us.', 'We prefer "sharing the market".'], ['Good day to you.', 'And to you.', 'Splendid. We must do this again.', 'Thank you for the card.', 'We send them to everybody we are about to ruin.'],
  ['sup noob', 'Shouldn\'t you be in class?', 'im in the library. its called multitasking', 'Sup.', 'ok ur cool'], ['i have 4 minutes before the bell', 'Then I\'ll be quick.', '3 minutes', 'Go to class.', 'ur not my mom'],
  ['Speaking.', 'I wanted to introduce myself.', 'You have. Was there a second part?', 'Is this Mr. Vance?', 'It is until five o\'clock.'], ['I am a busy man. Go on.', 'How is the carpet trade?', 'Flat.', 'I\'ll come back later.', 'Do.'],
].forEach(([l, a, b, c, d]) => { HIYA[l] = [[a, b], [c, d]]; });
const lastPm = n => { const L = (G.chans || {})['@' + n] || [], m = L[L.length - 1]; return m && !m.me && m.who === n ? m.txt : ''; };
function pmAnswers(n) {
  const l = lastPm(n), R = (t, r) => [t, () => { const x = typeof r === 'function' ? r() : r; if (x) pmsg(n, x); }]; if (!l) return []; if (TALK[l] || HIYA[l]) return (TALK[l] || HIYA[l]).map(q => R(...q));
  if (/find me in the game$/.test(l) && BOTTERS[n]) return meetOf(n) ? [] : [R('I\'ll meet you in the game.', () => { meetUp(n); }), R('That\'s too much for me.', 'then it\'s somebody else\'s tomorrow')];
  if (/in the game, not here$/.test(l)) return [R('I\'ll bring them to you.', () => { if (meetOf(n)) return `good. I'm ${SPOTS[meetAt(n)][3]}`; meetUp(n); }), R('I don\'t have those yet.', 'no rush. I\'ll still need them tomorrow')];
  if (/know you well enough/.test(l)) return [R('How do I change that?', 'bring me things I need. show me some code. say hello now and then'), R('Fair enough.', 'mm')];
  if (/wonder who|that's for tuesday|what that was about|was that you|^very funny/.test(l)) return [R('No idea what you mean.', 'sure you don\'t'), R('It was business.', 'then so is this'), R('Can we call it even?', () => { const k = BOTTERS[n] && BOTTERS[n].rv; return k ? `for ${cash(truceCost(k))}, in person. then we're even` : 'we\'ll see'; })];
  if (/^sold out/.test(l)) return [R('What was it?', 'gone. that\'s what it was'), R('I\'ll be quicker tomorrow.', 'everybody says that')]; if (/send a dm$|started it, I think$|years ago$/.test(l)) return [R('Thanks, I\'ll look.', 'tell me if it works'), R('Have you tried it?', 'once. it worked until it didn\'t')];
  if (/pleasure doing business|^pleasure$|ty\. seriously|owe you one|you're alright|Received\. Thank you/.test(l)) return [R('Any time.', ':)'), R('Same time tomorrow?', 'if I\'m awake')]; return [];
}
{ const p0 = pmLines; pmLines = n => { const A1 = pmAnswers(n), L = p0(n); return A1.length ? [...A1, ...L.filter(l => !/^(hey|hello|evening|Hi! How's it going\?)$/.test(l[0]))] : L; }; }

// ---------- Murmur ----------
// [who, what they just said, [what you say, what they answer]...]. No answer given: it goes to them as an ordinary question.
const hiLv = () => Math.max(1, ...G.accs.map(lvTop));
const ANS = [
  ['dee', /can you retune it|looks like last season|see(n)? through it/, ['Opening Tinkerbox now.', 'you\'re the best. I\'ll tell the customers five minutes'], ['What does retuning mean?', 'they learned our trick, so you change the trick. press Retune on it in Tinkerbox. it takes a few hours']],
  ['dee', /how are the rocks|how's the digging/, ['Still there. Still rocks.', 'reliable. I respect that'], ['I\'m sick of rocks. What else is there?', () => jobHint()]],
  ['dee', /weekly board|LowTide board/, ['How do we beat them?', 'make more than they do. or make a truce, so they stay off our spots. you can message them on LowTide'], ['I don\'t care about the board.', 'I care enough for both of us']],
  ['dee', /people here are vain$/, ['How much should I ask?', 'double what the shop gives you. see what happens'], ['I might wear it myself.', 'vain. I love it']],
  ['dee', /they can share it$/, ['Does your guild mind?', 'they forgot it exists. so did the moth in there'], ['Thanks. That\'s handy.', 'it\'s a cupboard with a password. but you\'re welcome']],
  ['dee', /do NOT go to his website$/, ['He whispered me. I told him where to go.', 'good. he\'s still in the fountain'], ['I may have looked at his website.', 'scan your computer. HouseGuard. now. then change your password']],
  ['dee', /everybody makes their own$/, ['Where do I get the logs?', 'alder trees, in Hollow Fields. you already have a hatchet'], ['On my way to the anvil.', 'make me proud']],
  ['dee', /press Update\. it does the rest$|wants to update first$|let it patch|see you in there$|who broke what$/, ['Updating now.', 'ok! see you by the fountain'], ['Will the bot still work?', () => G.hotfix > 0 ? 'not until you hotfix it, I think. it\'s in Tinkerbox. scan, pick the right numbers, apply' : 'it should! watch it for a minute though']],
  ['dee', /log in first and then press start$/, ['Where is it again?', 'LowTide, the Releases board, the thread by grubb'], ['I like playing it myself.', 'honestly? respect']],
  ['dee', /say it never came$/, ['How do I spot those?', 'count their stars. five stars and a boring name, that\'s who you want'], ['Can\'t I just sell to your guy?', () => deeLeft() < 50 ? 'he\'s out of lunch money today. tomorrow' : 'you can! he just doesn\'t have very much']],
  ['dee', /me not singing$/, ['Thank you. I\'m eating all five.', 'in one sitting. like a king'], ['Please never sing.', 'I make no promises about next year']],
  ['dee', /you'll clean up$/, ['How long do I have to wait?', () => { const a = G.accs.filter(a => a.susp > G.t && !a.banned)[0]; return a ? `the mail says until ${clock(a.susp)}, doesn't it?` : 'wait, it\'s over! go go go'; }], ['I\'m writing the appeal now.', 'grovel. but with dignity']],
  ['dee', /both, I like both$/, ['I\'ll make ours better.', 'yes. win by being good at it. how weird'], ['Let them have it.', 'you\'re a bigger person than me. I\'m going to be petty about it']],
  ['dee', /pays me at lunch|he said sweet|money tonight$/, ['Thanks, Dee.', 'any time. you\'re my favorite criminal'], ['When does it get here?', 'today, usually. it goes straight to your bank']],
  ['dee', /stuff in the vault|finish what you're doing|last call|RIGHT NOW|get to the bank|^uh oh/, ['Putting my things away.', 'good. see you on the other side'], ['What if I stay?', 'it throws you out. you don\'t lose anything. it just feels rude']],
  ['dee', /what does the gauge say\?$/, ['Under 50.', 'then we\'re fine. wick says nobody looks until about 70'], ['Over 50.', 'then stop the bot and play him yourself for a bit. and set a limit so it stops on its own. it\'s in your bot, under Behavior'], ['What gauge?', 'the one wick wrote about! on LowTide. it goes in the bot']],
  ['dee', /hit rocks\?$|hit a rock with me later\?$/, ['Yes. Let\'s go.', 'Lowmere, by the fountain. bring snacks'], ['Maybe tomorrow.', 'the rocks aren\'t going anywhere']],
  ['dee', /vegetable this week/, ['Does a potato count?', 'only if it isn\'t a chip'], ['No.', 'ketchup is a cry for help']], ['dee', /are you ok$/, ['I\'m fine. I just wanted to check.', 'you\'re so strange. I missed you'], ['Long week.', 'I know. it\'s nearly over. they all end']],
  ['dee', /I bow$|scares me$/, ['She sounds useful.', 'she is. say please'], ['Should I be worried?', 'a bit. in a good way']],
  ['wick', /brings the number down\.$|cool off on Monday\.$/, ['What counts as running hot?', 'over 55 on a Tuesday. over 70 on any other day.'], ['Thanks for the warning.', 'mm.']],
  ['wick', /reads LowTide too\.$/, ['So they\'d see my code?', 'yes. share it anyway. just not your best one.'], ['What is standing good for?', 'the better modules use other people\'s libraries. nobody hands those to a stranger.']],
  ['wick', /own health\. find it\.$/, ['Where do I see my health?', 'top left of the game. the red bar.'], ['Got it.', 'good.']],
  ['wick', () => !!G.strike, ['What do I need to build?', () => G.strike ? `${clueOf(strikeOf(G.strike.id).fix)}. start from there.` : 'nothing. it\'s over. keep going.'], ['Did it get yours too?', 'I don\'t have any. that\'s the nice part.']],
  ['wick', /comment your code\.$|start from there\.$|broke all the others\.$|loudest one first\.$/, ['Thanks, wick.', 'don\'t thank me. test it.'], ['Is it worth all this?', 'ask me on a Sunday.']], ['wick', /^yes\?$/, ['Nothing. Just checking in.', 'I\'m here. I\'m always here.'], ['What should I build next?', null]],
  ['abelard', /did not go through|two weeks now|goes on next Sunday|added it to next Sunday/, ['I\'ll pay it today.', 'Thank you, dear. The First Plains site takes it any day.'], ['Can I pay late this week?', null], ['Could I fix something for you?', null]],
  ['abelard', /all square/, ['Thank you for being patient.', 'You are a good tenant. A warm one, too.'], ['It won\'t happen again.', 'They all say that, dear. You I believe.']],
  ['abelard', /Are you eating\?$/, ['Yes. Soup.', 'Good. Soup is a meal if you sit down for it.'], ['Toast, mostly.', 'I am leaving a casserole outside your door.']], ['abelard', /calm down\.$|another matter\.$/, ['It\'s doing its best.', 'So is the meter, dear.'], ['I\'ll turn a few things off.', 'Leave the hallway side on. The cat likes it.']],
  ['kev', /what lvl are u$/, [() => `Level ${hiLv()}.`, () => hiLv() > 12 ? 'WOAH. dont tell kyle' : 'thats ok. everyone starts somewhere'], ['Higher than Kyle.', 'YES. i knew it']], ['kev', /can i have a sword$/, ['Finish your homework first.', 'i dont have homework i have a FUTURE'], ['Ask me at Christmas.', 'im writing that down']],
  ['kev', /wont show anyone$/, ['He doesn\'t have one.', 'THATS WHAT I SAID'], ['Ask him what it\'s called.', 'he said "sword"']], ['kev', /worst cousin$/, ['I\'m your only cousin.', 'still']],
  ['mom', /get him a printer$/, ['I\'m done with printers, Mom.', 'He already cleared a shelf for it'], ['I\'ll find him one.', 'He is measuring the shelf']], ['mom', /vegetables\. I will ask$/, ['I bought a carrot.', 'One carrot?'], ['Thank you, Mom.', 'You are welcome. Carrots are vegetables']],
  ['mom', /^One carrot\?$/, ['It was a big one.', 'Buy a second one so it has a friend']], ['mom', /Go to bed/, ['Going now.', 'I can see that you are not'], ['You first.', 'I am the mother']],
];
const lastMsg = k => { const L = (G.msgs || {})[k] || [], m = L[L.length - 1]; return m && !m.me ? m : null; };
function answersFor(k) { const m = lastMsg(k); if (!m) return []; const r = ANS.find(a => a[0] === k && (typeof a[1] === 'function' ? a[1]() : a[1].test(m.txt))); return r ? r.slice(2).map(q => [typeof q[0] === 'function' ? q[0]() : q[0], q[1]]) : []; }
function answerMsg(k, i) { const q = answersFor(k)[i]; if (!q) return; if (q[1] === null) return k === 'dee' ? deeHelp(q[0]) : sayTo(k, q[0]); msg(k, q[0], 1); const r = typeof q[1] === 'function' ? q[1]() : q[1]; if (r) msg(k, r); }

// A question that has been talked over is dropped, unless something hangs on the answer. Then it says what it's about.
// It stays until that person has something newer to say.
const FAMILY = ['mom', 'jo', 'kev'];
const smallTalk = b => !b.fire && !b.opts.some(o => o.do || o.if), openBeat = k => G.open && G.open[k] && beat(G.open[k]);
const lastLine = b => { try { return saysOf(b).slice(-1)[0] || ''; } catch (e) { return ''; } };
const talkedOver = k => { const b = openBeat(k), m = lastMsg(k); return !!b && !!m && m.txt !== ((G.openL || {})[k] || lastLine(b)); };
{ const f0 = fireBeat; let busy = 0; fireBeat = b => { busy++; f0(b); busy--; const m = lastMsg(b.from); if (b.opts.length && m) (G.openL = G.openL || {})[b.from] = m.txt; };
  const m0 = msg; msg = (k, txt, me) => { if (!busy && !me && openBeat(k) && smallTalk(openBeat(k))) delete G.open[k]; return m0(k, txt, me); };
  const s0 = storyTick; storyTick = () => { for (const k in G.open || {}) { const b = beat(G.open[k]), age = b ? G.t - (G.flags['b_' + b.id] || 0) : 0; if (!b || (age > (smallTalk(b) ? 600 : FAMILY.includes(k) && !/^jo(pay|rent)$/.test(b.id) ? 2 * DAY : 1e9) && BEATS.some(q => q.from === k && !G.flags['b_' + q.id] && q.when()))) delete G.open[k]; } s0(); }; }

// ---------- whispers in the game ----------
Object.assign(WSP.bot, { opts: w => /line/.test(w.txt) ? [{ t: 'Do I? I\'m just following the road.', re: ['the road goes left there', 'ok road guy'] }, { t: 'Sorry, half asleep over here.', re: ['same. go to bed', 'lol been there'] }, { t: 'It\'s the shortest way.', re: ['can\'t argue with that', 'huh. true'] }] : /hours/.test(w.txt) ? [{ t: 'Day off. Living the dream.', re: ['haha same', 'jealous'] }, { t: 'So have you, if you noticed.', re: ['...oh no', 'ok that\'s fair'] }, { t: 'I need the ore.', re: ['don\'t we all', 'gl!'] }]
  : [{ t: 'lol no. Just grinding.', re: ['haha ok. had to ask', 'that\'s what a bot would say. jk'] }, { t: 'Why, are you one?', re: ['no!! ...do I look like one?', 'BEEP BOOP. no'] }, { t: 'Only before coffee.', re: ['lol. me too', 'ok you\'re real'] }] });
Object.assign(WSP.hi, { opts: w => /spot/.test(w.txt) ? [{ t: 'It is. What brings you out here?', say: 1 }, { t: 'I found it by accident.', re: ['best way to find things', 'me too, I was looking for the road'] }] : /hour/.test(w.txt) ? [{ t: 'Same here! How\'s it going?', say: 1 }, { t: 'Just passing through. Take care.', re: ['you too!', 'safe travels'] }] : [{ t: 'Hi! How\'s it going?', say: 1 }, { t: 'Hi. Can\'t talk, sorry.', re: ['ok, good luck!', 'no problem'] }] });
WSP.talk = { w: 0, txt: v => v.line, opts: w => (TALK[w.v.line] || [['Take care.', 'you too']]).map(([t, r]) => ({ t, re: [r] })) };
const smallChat = (a, n) => { const l = chatWith(a, n); if (!TALK[l]) return later(a, n, l); setTimeout(() => { if (G && a.online) pushWhisper(a, makeWhisper(a, n, 'talk', { line: l })); }, 1300); };

// The topics' own answers are in asks.js.
const hasTip = t => t.p.some(x => typeof x[1] === 'function' && /snip\(/.test(String(x[1])));
