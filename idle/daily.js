// Idle Hands - daily life: the odd jobs, the junk mail, what people say on Tidewire, and who notices what you're listening to. Runs without a DOM.

// ---------- sixteen more people with a computer ----------
// New ones go on the end: a saved game remembers jobs by number.
JOBS.push(
  ['Mrs. Halloran, 2nd floor', 'I closed the window and now my letter is gone. The window with the letter in it.', 'Look in My Documents. It saved itself', 'Open a real window', 'Write it again, faster', 10, 'She had saved it eleven times, under eleven names.'],
  ['Moody\'s Video', 'Every time I open the drawer to put my coffee in, the computer closes it again.', 'Tell him that\'s the CD drive', 'Buy a smaller cup', 'Glue it open', 12, 'He has asked where the coffee is supposed to go, then.'],
  ['The Ortega twins', 'It says disk full and all we have is ONE game and some songs.', 'Find the 2,000 songs and move them to CDs', 'Delete the game', 'Lean the computer the other way', 29, 'Nineteen hundred of them were the same song.'],
  ['Pastor Wynn', 'I sent one email and received four hundred that say it could not be delivered.', 'Fix the typo in his address book and empty the queue', 'Send it again', 'Pray about it', 26, 'It was the Christmas list. There is a Mr. Aaaa on it now.'],
  ['Ines, travel agent', 'The screen saver comes on while I\'m talking to customers. It is fish. They want to talk about the fish.', 'Set it to wait longer before it starts', 'Take down the fish posters', 'Sell trips to the fish', 11, 'She sold two trips to the fish first.'],
  ['Mr. Ferris, piano teacher', 'No sound. I have turned it up. I have turned EVERYTHING up.', 'Plug the speakers into the green hole, not the pink one', 'Turn it up again', 'Buy louder speakers', 24, 'Everything was still turned up. They heard it on Seventh Street.'],
  ['The Dry Dock Diner', 'Somebody ordered 900 pounds of lemons from our computer.', 'Set a password on it, and not "lemon"', 'Order sugar', 'Unplug the lemons', 25, 'The special today is lemon. So is tomorrow\'s.'],
  ['Kit, 5th floor', 'Homework is due in an hour and the printer says it\'s offline. It is RIGHT NEXT TO ME.', 'Clear the stuck job and set the printer back to online', 'Move it closer', 'Tell the printer about the deadline', 23, 'Nine copies came out. The top one got a B.'],
  ['Walt, retired', 'An email says I won a lottery in a country I have not been to. How do I get there?', 'Tell him nobody won anything, and to delete it', 'Help him pack', 'Ask them for the tickets', 14, 'He was very good about it. He\'d already bought a hat.'],
  ['The dog groomer', 'The mouse stopped working and it\'s wet.', 'Dry it, clean it, and move the desk away from the tub', 'Let the dog finish with it', 'Buy a waterproof dog', 21, 'The dog brought it back to you twice while you worked.'],
  ['Mr. Achterberg', 'I typed my name into a search engine and it asked if I meant somebody else.', 'Tell him it\'s only guessing at the spelling', 'Change his name', 'Ask who the other man is', 9, 'He has looked up the other man. They write to each other now.'],
  ['The Rialto cinema', 'The ticket machine prints yesterday\'s film.', 'Replace the little battery on the board and set the date', 'Show yesterday\'s film', 'Tape over the date', 28, 'Four people were already sitting in yesterday\'s film.'],
  ['Deb, night school', 'Everything on my screen is enormous. I can see one and a half words.', 'Set the screen resolution back up', 'Sit further away', 'Use shorter words', 12, 'She had been doing her essay from the far side of the room.'],
  ['Grandpa Solberg', 'My grandson says I have to defrag. I don\'t want to defrag. I feel fine.', 'Start it for him and tell him it tidies the disk', 'Tell him to rest', 'Defrag the grandson', 20, 'You watched the little squares together for an hour. He made sandwiches.'],
  ['The hardware store', 'We taped our password to the monitor so we don\'t forget it. Now we\'re missing 40 dollars and a ladder.', 'Change it and put the note in the safe', 'Write it smaller', 'Tape over the tape', 27, 'The ladder was in the back. The 40 dollars was not.'],
  ['Mrs. Abelard\'s sister', 'Marguerite says you fix computers. Mine says "Have a nice day" and turns off. I was not finished with my day.', 'Turn off the power saving that shuts it down', 'Wish it a nice day back', 'Finish the day somewhere else', 15, 'She sent down a plate of biscuits and a list.']);
[16, 17, 20, 24, 26, 28, 31].forEach(i => JOBTALK.add(i));

// ---------- better junk ----------
SPAM.push(
  ['Diploma Office', 'GET YOUR DEGREE TODAY', 'No classes! No books! No teacher! You are ALREADY a doctor, you just don\'t have the paper.\n\nChoose: Doctor. Doctor (different). Captain.'],
  ['Barry at Printer Ink 4 U', 'YOUR INK IS LOW', 'We can\'t see your printer. But statistically.'],
  ['SpyNuker 2004', 'Warning: you have (1) computer', 'Computers are the leading cause of computer problems. Scan yours now, before it happens to you.', ['Scan now', 'www.spynuker2004.com']],
  ['Lucky Visitor Prize Office', 'Final notice about your boat', 'Our records show that you have not claimed the boat. The boat is waiting. The boat is getting sad.', ['About the boat', 'www.luckyvisitor.biz']],
  ['Dr. Phineas Moll', 'one weird vegetable', 'My colleagues hate me for telling you this. They also hate me for other reasons.'],
  ['EverBot GOLD', 'you friend has recommend you', 'Hello. A friend who wish to stay unknown has tell us you want EverBot GOLD. 100% UNDETECTED. Do not ask the friend.', ['Download', 'www.freeeverbot.com']],
  ['IGVault Ivy', 'we notice you not sell', 'Dear seller. Ivy notice you did not sell gold today. Ivy is not angry. Ivy only ask why.', ['Tell Ivy', 'www.igvault.net']],
  ['Keyz 4 Less', 'KEY SALE KEY SALE', 'Everdusk key $6. Windoze key $9. Key for a door, we do not know which door, $11.', ['See the keys', 'www.keyzforless.ru']],
  ['A. Nonymous', 'do NOT break this chain', 'A man in Ohio broke this chain and his toast landed butter side down for NINE YEARS.\n\nSend this to twelve people before midnight. If you do nothing, nothing will happen, but you will always wonder.'],
  ['First Plain Bank', 'You\'re account is LOCK', 'We are you\'re bank. For safety please to send us you\'re password, you\'re other password, and the name of a pet.\n\nThank you for banking.'],
  ['Dancing Santa', 'HE IS STILL DANCING', 'You have not visited. He has noticed.', ['Look at him', 'www.dancing-santa.biz']],
  ['Horoscopes Daily', 'Your stars for today', 'You will sit at a computer. Something will beep. A stranger will offer you a toolbar. Say no to the toolbar.\n\nLucky number: 404.'],
  ['Everdusk Billing Dept', 'refund for you', 'You have paid too much and we wish to give it back!! To receive, first pay the small fee ($30) to unlock the refund ($4).'],
  ['Totally Real Watches', 'watch for man', 'Look like a rich man. The watch does not work but it is right two times every day, which is more than some.'],
  ['Unsubscribe Center', 'You have been unsubscribed', 'To confirm that you no longer want these emails, please subscribe.'],
  ['LevelUp4U', 'You sleep. Number four does not', 'Number four is the best worker. Number four got your friend to level 30. Number four asks about you.', ['Order', 'www.levelup4u.com']],
  ['Mom', 'Fwd: Fwd: COMPUTER VIRUS WARNING please read', 'Carol\'s nephew works with computers and he says if you get an email called "Hello Friend" do NOT open it, it will melt the disk.\n\nI sent this to everyone. I called it Hello Friend so they would open it.\n\nLove, Mom'],
  ['Mom', 'Pictures of the garden', 'Here are the tomatoes. I could not attach the tomatoes. Imagine nine tomatoes.\n\nDad says hello. He is standing behind me and says I should press the button now.\n\nLove, Mom'],
  ['Mom', 'Fwd: 40 uses for baking soda', 'Number 22 is for you. You know why.\n\nLove, Mom'],
  ['Mom', 'test', 'Kevin says to send a test to see if it works.\n\nIt is Mom.\n\nLove, Mom'],
  ['Mom', 'RECIPE you asked for', 'You asked me for the soup in 2002. I have found the card.\n\nOne onion. Two carrots. A stock cube. Then it says "as usual" and that is all it says.\n\nLove, Mom']);
// Nobody sends the same thing twice in a week, and Mom only writes once she has the hang of it.
const spamFor = () => { const L = SPAM.filter(s => !G.mail.some(m => m.s === s[1] && G.t - m.t < 9 * DAY) && (s[0] !== 'Mom' || did('mom1'))); return pick(L.length ? L : SPAM); };

// ---------- more to talk about ----------
TALKS['#everdusk'].push(
  [['A', 'I just walked from Lowmere to Saltmere without getting on the path once'], ['B', 'why'], ['A', 'I wanted to be able to say it']],
  [['A', 'is there a way to turn off falling damage'], ['B', 'yeah. stairs']],
  [['A', 'my mom needs the phone in 5 minutes can someone heal me quickly'], ['B', 'of what'], ['A', 'just in general']],
  [['A', 'selling a sword'], ['B', 'which sword'], ['A', 'it\'s more of a stick'], ['B', 'how much for the stick']],
  [['A', 'I named my horse Dave'], ['B', 'mine is also Dave'], ['A', 'they should meet']],
  [['A', 'has anyone ever finished all of a book in the library at Lowmere'], ['B', 'it\'s one page'], ['A', 'so no']],
  [['A', 'WHO is ringing the bell'], ['B', 'you can ring the bell??'], ['A', 'forget I said anything']],
  [['A', 'my brother deleted my character'], ['B', 'oh no. what level'], ['A', 'three. but we were close']],
  [['A', 'if you sit in the inn long enough the cook looks at you'], ['B', 'mine looked away'], ['A', 'what did you DO']],
  [['A', 'grats on 20!!'], ['B', 'I was 20 yesterday'], ['A', 'grats on still being 20']],
  [['A', 'does the moon do anything'], ['B', 'it goes around'], ['A', 'no I mean in the game'], ['B', 'oh. same']],
  [['A', 'I got lost in the caves for an hour and it was the best hour I had all week'], ['B', 'did you find anything'], ['A', 'the way out']],
  [['A', 'afk dog'], ['B', 'is your dog ok'], ['A', 'he\'s fine. he\'s sitting on the mouse']],
  [['A', 'I have been in the queue for the ferry for ten minutes'], ['B', 'there\'s no queue for the ferry'], ['A', 'then who are these people']],
  [['A', 'somebody whispered me "nice hat"'], ['B', 'that\'s nice'], ['A', 'I\'m not wearing a hat']],
  [['A', 'what do you do for a living'], ['B', 'IT support'], ['A', 'have you tried turning it off and on again'], ['B', 'I\'m leaving']],
  [['A', 'guild meeting tonight. there will be an agenda'], ['B', 'what\'s on it'], ['A', 'who keeps eating the pies']],
  [['A', 'I sold a fish for more than I sold my old car'], ['B', 'good fish?'], ['A', 'bad car']],
  [['A', 'every time I log in it takes four minutes'], ['B', 'make a sandwich'], ['A', 'I\'ve gained eleven pounds since launch']],
  [['A', 'is it just me or is it raining more in the hills'], ['B', 'I like it. I turn my real window open']],
  [['A', 'someone put forty seven apples on the auction house one at a time'], ['B', 'that was me. I wanted to feel busy']],
  [['A', 'never trade with anyone called Honest anything'], ['B', 'my name is Honest Pete'], ['A', 'prove it']]);
TALKS['#lowtide'].push(
  [['A', 'left it on overnight. it made friends'], ['B', 'what do you mean friends'], ['A', 'there are four people standing in a circle around it']],
  [['A', 'it works on my machine'], ['B', 'then we\'ll ship your machine']],
  [['A', 'found the bug. it was a minus'], ['B', 'where was it'], ['A', 'where a plus should be'], ['B', 'how long'], ['A', 'nine days']],
  [['A', 'who else writes the comments first and then just goes to bed'], ['B', 'that\'s called documentation']],
  [['A', 'my bot got invited to a wedding'], ['B', 'is it going'], ['A', 'it said "lol" so I think so']],
  [['A', 'power bill came'], ['B', 'and'], ['A', 'I am going to eat it']],
  [['A', 'mine waits a random time before every click now'], ['B', 'random how'], ['A', 'I ask my cat']],
  [['A', 'never test on your main'], ['B', 'is that advice or did something happen'], ['A', 'never test on your main']],
  [['A', 'a real player asked mine for directions'], ['B', 'did it help'], ['A', 'it walked them to a rock. they said thanks']],
  [['A', 'I went outside today to see the weather'], ['B', 'how was it'], ['A', 'good draw distance']],
  [['A', 'does anybody actually play the game anymore'], ['B', 'I made a new character last week with nothing on it. just walked around'], ['A', 'and?'], ['B', 'don\'t tell anyone. it\'s really good']],
  [['A', 'fan in the third box is screaming'], ['B', 'put a pencil in it'], ['A', 'it ate the pencil']],
  [['A', 'someone is selling a "private build" that is just my old one with the name changed'], ['B', 'how do you know'], ['A', 'it still says hi mom when it starts']]);
TALKS['#backroom'].push(
  [['A', 'I still have the first gold I ever sold for. The check, I mean. Never cashed it.'], ['B', 'how much'], ['A', 'Three dollars.']],
  [['A', 'somebody new found the ducks'], ['B', 'Did they understand the ducks?'], ['A', 'nobody understands the ducks']],
  [['A', 'If they ever turn it off, where do you think everybody goes?'], ['B', 'outside for a bit. then somewhere else']],
  [['A', 'Do you ever tell people what you do?'], ['B', 'i say computers'], ['A', 'I say fishing.']],
  [['A', 'I drove past their office once. The lights were on.'], ['B', 'at what time'], ['A', 'The same time I was up.']]);
// The last things said don't come up again for a while, and people take a moment to type.
{ const h0 = ircHour; ircHour = () => { const keep = {}; for (const c in TALKS) { const old = (G.tkd = G.tkd || {})[c] || []; keep[c] = TALKS[c]; const free = TALKS[c].filter((x, i) => !old.includes(i)); TALKS[c] = free.length ? free : TALKS[c]; } const c0 = chat; let n = 0; chat = (c, who, txt, me) => { const all = keep[c], i = all ? all.findIndex(T => T.some(l => l[1] === txt)) : -1; if (i < 0) return c0(c, who, txt, me); const L = G.tkd[c] = G.tkd[c] || []; if (!L.includes(i)) { L.push(i); while (L.length > all.length * .75) L.shift(); n = 0; } if (!n) c0(c, who, txt, me); else (G.irq = G.irq || []).push({ at: G.t + n * (2 + Math.random() * 3), c, who, txt }); n++; }; try { h0(); } finally { chat = c0; for (const c in keep) TALKS[c] = keep[c]; } };
  const s0 = storyTick; storyTick = () => { s0(); if (G && G.irq && G.irq.length) G.irq = G.irq.filter(q => { if (q.at > G.t) return true; chat(q.c, q.who, q.txt); return false; }); }; }

// ---------- Murmur shows what you're listening to ----------
const sang = k => !!G.flags['sg_' + k] && G.t - G.flags['sg_' + k] > 12;
BEATS.push(
  { id: 'sgjo', from: 'jo', when: () => did('jo1') && sang('f1'), lines: ['it says you\'re listening to THE FERRETS', 'who are you and what have you done with my sibling'], opts: [{ t: 'It\'s a good song.', re: ['it\'s a great song. I just didn\'t think you\'d heard any music since 1998'] }, { t: 'It was an accident.', re: ['you\'ve played it to the end. I can see the clock'] }] },
  { id: 'sgkev', from: 'kev', when: () => did('kev1') && sang('toast'), lines: ['OMG U HAVE BIG TOAST', 'kyle has it as his RINGTONE. his phone rang in church'], opts: [{ t: 'What did the pastor do?', re: ['he danced a bit', 'everyone saw'] }, { t: 'I regret downloading it.', re: ['u cant stop hearing it now. thats how it works'] }] },
  { id: 'sgdee', from: 'dee', when: () => sang('cereal'), lines: ['ooh midnight cereal. your murmur says you\'ve got it on', 'I mine to that one. it makes the rocks feel like they mean something'], opts: [{ t: 'It\'s mostly buffering.', re: ['that\'s the best part'] }, { t: 'Send me something else like it.', re: ['gullnet has a rowan pell one. bring a tissue'] }] },
  { id: 'pinray', from: 'mom', when: () => did('mom1') && after0('pinTop', .25), lines: ['I was on the phone with Ray. He asked if your computer still has the pinball on it', 'He says nobody will ever touch his score. He says it every Christmas'], opts: [{ t: 'Tell him to sit down first.', re: ['He is sitting down', 'He says it was a bad flipper and he wants to come over'] }, { t: 'Let him have it, Mom.', re: ['You are a good child', 'I will tell him it is still there. He will be so happy'] }] });

// ---------- what the crew brought in ----------
// Seven full days, everybody together. The Profit module already keeps the numbers; this only draws them.
function crewBars(live) {
  if (!has('profit')) return ''; const n = Math.max(0, ...live.map(a => (a.earnH || []).length)); if (!n) return ''; const D = Array.from({ length: n }, (_, i) => live.reduce((s, a) => { const h = a.earnH || [], j = h.length - n + i; return s + (j >= 0 ? h[j] : 0); }, 0)), top = Math.max(1, ...D), best = live.map(a => [a.name, (a.earnH || []).reduce((s, v) => s + v, 0)]).sort((p, q) => q[1] - p[1])[0];
  return `<h3>What the crew earned</h3><div class="crwb">${D.map((v, i) => `<div><span>${cash(v)}</span><i style="height:${Math.round(v / top * 56) + 2}px"></i><b>${i === n - 1 ? 'Yesterday' : `${n - i} days ago`}</b></div>`).join('')}</div><p>${cash(Math.round(D.reduce((s, v) => s + v, 0) / n))} a day on average.${best && best[1] > 0 && live.length > 1 ? ` ${esc(best[0])} brought in the most.` : ''}</p>`;
}
