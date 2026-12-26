// Idle Hands - story, goals and in-game writing. No DOM.
const CONTACTS = {
  dee: { n: 'Dee', st: 'soup is love', c: '#ff9f6b' },
  wick: { n: 'wick_', st: 'reading your patch notes', c: '#8fd0c0' },
  gm: { n: 'Everdusk_GameMaster_', st: 'Official real staff', c: '#c9c9c9' },
  abelard: { n: 'Mrs. Abelard', st: 'Landlady, 2nd floor', c: '#e0b9d6' },
  vance: { n: 'R. Vance', st: 'Available for business', c: '#d9c26a' },
  oriel: { n: 'Oriel (Lanternworks)', st: 'at my desk, unfortunately', c: '#8fb4ff' },
};
const flag = (k, v) => { if (v !== undefined) G.flags[k] = v; return G.flags[k]; };
const bump = (k, n) => G.flags[k] = (G.flags[k] || 0) + (n || 1);
const totalUsd = () => G.stats.usd;
const after = (k, days) => G.flags['b_' + k] && G.t - G.flags['b_' + k] > days * DAY;

// Each beat fires once. Options run `do` and then the contact answers with `re`.
const BEATS = [
  { id: 'hi', from: 'dee', when: () => true, lines: ['ok so. first day of not working at Copy Barn. how do we feel', 'I bought you a game. Everdusk. I just emailed you the key, do not argue', 'go to www.everdusk-online.com, make an account, download it. it asks for the key when you start it. the first few days are free', 'then go hit a rock. I promise it\'s better than it sounds'],
    opts: [{ t: 'I was a good printer technician.', re: ['you were! the printers were bad!', 'go hit a rock'] }, { t: 'Is this how you\'ve been spending your evenings?', re: ['and mornings', 'I run a guild. Soup Kitchen. we have a tabard and everything'] }] },
  { id: 'vaultgift', from: 'dee', when: () => G.stats.items > 0 || G.gold > 20, lines: ['you sold something!! look at you, a merchant', 'that bank you\'re using is my old guild\'s btw. everything you own can share it'], opts: [] },
  { id: 'spark', from: 'dee', when: () => G.gold + (hand() || { gold: 0 }).gold >= 40 || (G.flags.soldGold || 0) > 0, lines: ['so a guy at my work pays real money for Everdusk gold. actual dollars. he has a kid and no time', 'mail me what you\'ve got spare in the game and I\'ll sell it to him. my character is Ladle', 'there are websites for it too but half of them just take your gold and vanish'],
    opts: [{ t: 'How much real money?', re: ['oh no', 'I know that face and I can\'t even see it'] }, { t: 'That sounds against the rules.', re: ['extremely', 'anyway back to boars'] }] },
  { id: 'botrumor', from: 'dee', when: () => G.flags.b_spark && (G.flags.g_tin_ore || 0) >= 20 && !G.dw, fire: () => setStage(1), lines: ['you\'ve been mining for a while huh', 'you know half the people out there are bots right. some program is playing for them while they sleep. Pip says you can just search for them', 'I am telling you this as a FUN FACT'],
    opts: [{ t: 'Fascinating. Unrelated, what would one search for?', re: ['"everdusk bot" probably. I hate that I know that', 'don\'t download anything that says FREE in capital letters'] }, { t: 'That\'s cheating.', re: ['it is! goodnight!'] }] },
  { id: 'broke', from: 'wick', when: () => G.flags.dwBroke && G.flags.ltReg, lines: ['you were running grubb\'s bot. so was everyone. it died with the live patch.', 'grubb might patch it once more. he won\'t do it twice. I put up how his bot worked, in the Scripting board on LowTide. get a compiler and write your own.'], opts: [{ t: 'I\'ve never written a program.', re: ['neither had grubb. you can tell.'] }, { t: 'Who is this?', re: ['someone who had forty accounts in March and zero in April.'] }] },
  { id: 'subhelp', from: 'dee', when: () => G.accs.some(a => !a.banned && !a.hacked && a.sub - G.t < 2 * DAY && a.sub > G.t) && !G.flags.deeSub, lines: ['your subscription runs out in like a day', 'I\'m getting this one. you can get the next one when you\'re a tycoon'],
    opts: [{ t: 'Thank you, Dee.', do: () => { G.flags.deeSub = 1; bump('dee', 1); const a = G.accs.filter(a => !a.banned).sort((p, q) => p.sub - q.sub)[0]; if (a) a.sub += SUB_DAYS * DAY; }, re: ['done. a whole month of rocks'] }, { t: 'I can pay my own way.', do: () => { G.flags.deeSub = 1; }, re: ['ok mr independent. ms independent. captain independent'] }] },
  { id: 'gmfake', from: 'gm', when: () => G.accs.length > 0 && dayNo() >= 2, lines: ['Greeting Player, this is Everdusk Game Master. You account is flagged for the suspicious activity.', 'Please to verify at www.everdusk-onIine.com or you account will delete in 24 hour.'], opts: [{ t: 'Which Game Master is this?', re: ['The real one'] }, { t: 'Nice try.', re: ['ok'] }] },
  { id: 'hacked1', from: 'dee', when: () => G.flags.hacks > 0, lines: ['why is your character standing in Lowmere with no clothes on, yelling a website', 'oh no. oh NO. you got hacked didn\'t you', 'go to support on the Everdusk site and open a ticket. and scan your computer FIRST. HouseGuard is the good one'], opts: [{ t: 'I only clicked one thing.', re: ['that is what everyone says at the funeral'] }] },
  { id: 'wick1', from: 'wick', when: () => has('gather'), lines: ['so it runs. a gather loop that walks in a straight line.', 'it works. it will also get you caught.', 'they log three things: how you click, where you walk, and who complains about you. build for that before you build for speed.', 'you can put a gauge in it, too. search for heat.'],
    opts: [{ t: 'Where do I learn all this?', re: ['everywhere. Code Cavern for the basics. the fan forum, where they explain exactly how they spot us. search.'] }, { t: 'Why help me?', re: ['boredom. also you comment your code. nobody comments their code.'] }] },
  { id: 'rentwarn', from: 'abelard', when: () => dayNo() >= 7, lines: ['Hello dear. A reminder that rent is due every Sunday at midnight, starting this week.', 'The power for your room is on the same bill now. I don\'t know what you have in there but the meter is spinning.'], opts: [{ t: 'It\'s a computer, Mrs. Abelard.', re: ['Well, tell it to calm down.'] }] },
  { id: 'patch1', from: 'wick', when: () => G.patch >= 1 && G.hotfix > 0, lines: ['first maintenance. every Tuesday, 4 to 6. two things happen.', 'one: addresses move and your bot breaks. it stays broken until you make a hotfix and put it in.', 'two: anyone running hot when the servers go down gets looked at by a person. play by hand on Monday, it brings the number down.'], opts: [] },
  { id: 'dee_ore', from: 'dee', when: () => G.patch >= 1 && G.accs.length >= 2, lines: ['is it just me or is there no ore in Hollow Fields anymore', 'Pip in my guild is eleven and spent all evening looking for one tin vein. it was kind of sad'],
    opts: [{ t: 'I\'ll mail Pip 40 tin ore.', do: () => { flag('pip', 40); }, re: ['you will??', 'any mailbox in Everdusk, just put "Pip" on it. he checks his mail about every four minutes'] },
      { t: 'Weird. Must be busy.', do: () => bump('dee', -1), re: ['yeah. must be'] }, { t: 'Dee, some of that is me.', do: () => { bump('dee', 1); flag('dee_knows', 1); }, re: ['...some of it?', 'ok. thank you for not lying to me. can you at least leave the ones by the bridge'] }] },
  { id: 'wick2', from: 'wick', when: () => G.accs.length >= 2 && after('patch1', 1), lines: ['two accounts. so it\'s a business now.', 'post some of your code on LowTide if you want people there to trust you. write it up yourself, attach the module. the better tools need standing.', 'the catch is that Lanternworks reads LowTide too.'], opts: [] },
  { id: 'chargeback', from: 'wick', when: () => (G.flags.soldGold || 0) > 6000, lines: ['someone is asking around about a new seller on CoinMule. that\'s you.', 'a man called Vance sets the price there. he\'ll introduce himself.'], opts: [{ t: 'Should I worry?', re: ['he runs two hundred clients out of a carpet warehouse. worry a normal amount.'] }] },
  { id: 'oriel1', from: 'oriel', when: () => G.patch >= 3 && G.stats.usd > 150, lines: ['Hi. I work on fair play at Lanternworks. This isn\'t an official message, which is why it has no logo on it.', 'One of your characters stopped to look at a waterfall for eleven seconds yesterday. Our model flagged it as human. I looked at the code path. I don\'t think it was.', 'I\'m not going to do anything about it today. I just wanted to say it was a nice touch.'],
    opts: [{ t: 'I don\'t know what you mean.', re: ['Of course.'] }, { t: 'Thank you. It took me all night.', do: () => bump('oriel', 1), re: ['I could tell. Go to bed.'] }, { t: 'What does your model look for?', do: () => bump('oriel', 1), re: ['Nice try. (Sessions. Everyone forgets to sleep.)'] }] },
  { id: 'vance1', from: 'vance', when: () => G.stats.usd > 1200 && G.flags.b_chargeback, lines: ['Good evening. You have been selling into my market for some weeks.', 'I admire initiative. I also own the price. Sell through me at a fixed rate and you will have no trouble.', 'Or don\'t, and we\'ll see who is comfortable at three dollars per thousand.'],
    opts: [{ t: 'Work with Vance: better rate, but he takes $200 now.', if: () => funds() >= 200, do: () => { spend(200, 'Vance introduction fee'); flag('vance', 'ally'); G.rateMul = 1.5; G.flags.rateEdge = 1; G.econ -= 4; }, re: ['Sensible. You will find buyers more generous from today.'] },
      { t: 'No deal.', do: () => { flag('vance', 'rival'); G.rateMul = .65; }, re: ['Then I wish you a character-building month.'] }] },
  { id: 'dee_guild', from: 'dee', when: () => G.patch >= 4, lines: ['three people left Soup Kitchen this week. everything costs too much. they can\'t afford a mule without buying gold from some website', 'I keep doing the maths on who that website buys from'],
    opts: [{ t: 'I\'ll fill the guild\'s orders from now on.', do: () => { bump('dee', 2); flag('dee_knows', 1); }, re: ['I\'m holding you to that', 'they\'re up on the board in Lowmere. look for our name'] }, { t: 'Prices go up. It\'s an economy.', do: () => bump('dee', -2), re: ['it\'s a video game about lanterns'] },
      { t: 'Give the guild 15 gold.', if: () => !!hand() && hand().gold >= 1500, do: () => { hand().gold -= 1500; bump('dee', 3); G.econ = Math.min(100, G.econ + 4); }, re: ['I should say no to this', 'I\'m not going to say no to this. mules for everyone'] }] },
  { id: 'wick3', from: 'wick', when: () => G.patch >= 5 && G.accs.length >= 3, lines: ['you want to know what happened to my forty.', 'I got greedy and turned on the teleport for one weekend. one. they pulled the whole tree in an hour.', 'every account you run from one bank is a branch of the same tree. keep the trades quiet.'], opts: [{ t: 'I\'m sorry, wick.', do: () => bump('wick', 1), re: ['they had names. that\'s the embarrassing part.'] }, { t: 'Did you make good money, though?', re: ['obscene. I bought a boat. I don\'t know how to sail.'] }] },
  { id: 'oriel2', from: 'oriel', when: () => G.patch >= 5 && G.flags.b_oriel1, lines: ['Work question, off the record. We have a number called economy health. It was 100 at launch. Today it is ' + 'NUM' + '.', 'Management thinks the answer is more bans. I think half the ores are being bought by people who only want to craft one sword.', 'If you were me, what would you change?'],
    opts: [{ t: 'Add more nodes in the starter zones.', do: () => { bump('oriel', 2); G.econ = Math.min(100, G.econ + 6); }, re: ['That is a better answer than the one in our slide deck.'] }, { t: 'Ban Vance. He\'s most of it.', do: () => { bump('oriel', 1); flag('snitch', 1); if (G.flags.vance === 'rival') G.rateMul = 1.3; }, re: ['We know about the carpet warehouse. We are waiting for him to renew two hundred subscriptions first.'] }, { t: 'I\'d mind my own business.', re: ['Fair. I\'ll do the same, then, as long as I can.'] }] },
  { id: 'abelard2', from: 'abelard', when: () => rigStats().watt > 230, lines: ['Dear, the hallway is quite warm. The cat has moved in outside your door.', 'I\'m not complaining. She is very happy.'], opts: [{ t: 'Offer to pay an extra $20 a week.', do: () => { G.rent += 20; bump('abel', 1); }, re: ['You are a good tenant. I will bring up some soup.'] }, { t: 'I\'ll turn the fans down.', re: ['Please don\'t. She\'d be heartbroken.'] }] },
  { id: 'sunset', from: 'dee', when: () => G.patch >= 9 || (G.patch >= 7 && G.econ < 35), lines: ['did you see the news. the REAL news not the patch notes', 'Lanternworks is "evaluating the future of Everdusk." people are saying they turn it off by spring', 'I met half my friends in there. I met them hitting a rock'],
    opts: [{ t: 'What if it didn\'t have to go off?', do: () => { bump('dee', 1); flag('lights', 1); }, re: ['what do you mean', 'wait. you have a server rack in your bedroom. WHAT DO YOU MEAN'] }, { t: 'I\'m sorry, Dee.', re: ['yeah. me too. come hit a rock with me later?'] }] },
  { id: 'vance_end', from: 'vance', when: () => funds() >= 9000 && G.flags.b_vance1, lines: ['I am getting old for this, and the warehouse roof leaks.', 'Nine thousand dollars buys you everything: the clients, the buyers, the price. I would like to learn to paint.'],
    opts: [{ t: 'Buy Vance out for $9,000.', if: () => funds() >= 9000, do: () => { spend(9000, 'Bought out R. Vance'); G.flags.rateEdge = 1; G.rateMul = 1.5; end('king'); }, re: ['A pleasure. Mind the third step in the warehouse.'] }, { t: 'Not yet.', do: () => reopen('vance_end', 5), re: ['The roof and I will wait.'] }] },
  { id: 'oriel_end', from: 'oriel', when: () => G.patch >= 7 && (G.flags.oriel || 0) >= 2, lines: ['Two things. One: I\'ve been asked to rebuild the detection team. Two: I\'d like it to be run by somebody who knows how the other side thinks.', 'There\'s a salary. There\'s a dental plan. You would have to hand over the bot, all of it, and shut your accounts down.'],
    opts: [{ t: 'Take the job.', do: () => end('job'), re: ['Good. Bring the waterfall code. I want to frame it.'] }, { t: 'Ask me again later.', do: () => reopen('oriel_end', 7), re: ['I will. The offer has a shelf life, but so does everything here.'] }] },
  { id: 'lights_end', from: 'dee', when: () => G.flags.lights && (G.flags.dee || 0) >= 2 && (G.flags.soup || 0) >= 3 && after('sunset', 2), lines: ['ok I did the scary thing. I asked Lanternworks what it would cost to let us run Everdusk ourselves', 'they said $6,000 for the licence and they\'d "be relieved." the whole guild wants to help run it', 'it would mean no more bots. it would be just... the game'],
    opts: [{ t: 'Pay the $6,000. Keep the lights on.', if: () => funds() >= 6000, do: () => { spend(6000, 'Everdusk community licence'); end('lights'); }, re: ['I\'m crying at a screenshot of a rock', 'see you in Lowmere'] }, { t: 'I need more time.', do: () => reopen('lights_end', 3), re: ['ok. they gave us till spring'] }] },
];
function reopen(id, days) { G.flags['again_' + id] = G.t + days * DAY; }
function end(k) { G.flags.ending = k; G.flags['end_' + k] = 1; emit('ending', { k }); }

const ENDINGS = {
  king: { t: 'The Carpet Warehouse', b: ['The third step is loose. You step over it without looking now.', 'Two hundred characters stand in two hundred windows, swinging two hundred picks. You set the price of gold on Monday and it stays where you put it.', 'Dee still messages you. Mostly on birthdays. In Hollow Fields there is always a queue at the vein by the bridge, and every name in it is yours.'] },
  job: { t: 'The Other Side of the Glass', b: ['Your badge photo is terrible. Your desk faces Oriel\'s. The waterfall code is framed on the wall between you.', 'In your first week you catch four hundred bots. On Friday one of them stops beside a lake for eleven seconds, and you sit and watch it with your cursor over the button.', 'You write to its owner. You leave the logo off.'] },
  lights: { t: 'Lights On', b: ['The rack that used to run twelve strangers now runs one small world. Its fans keep Mrs. Abelard\'s cat warm all winter.', 'Forty-one people log in on the first night. Pip has a new sword, also named Gerald.', 'There is plenty of tin in Hollow Fields. You go and hit a rock, by hand, and Dee is already there.'] },
  out: { t: 'Forwarding Address', b: ['Mrs. Abelard helps you carry the tower down to the car. She has wrapped it in a blanket.', 'Your old room at your parents\' house has one phone line and a very firm rule about it.', 'Copy Barn is hiring again. The printers have not improved.'] },
};

const GOALS = [
  { t: 'Read your messages', h: 'Double-click Murmur on the desktop.', ok: () => G.flags.readDee },
  { t: 'Make an Everdusk account', h: 'Open the browser and go to www.everdusk-online.com. It\'s free, and any name and password will do.', ok: () => G.logins.length + G.accs.length > 0 },
  { t: 'Download and install Everdusk', h: 'The Download page is on the same site. The installer lands on your desktop.', ok: () => G.inst.everdusk },
  { t: 'Log in and make a character', h: 'Open Everdusk and type in the game key from Dee\'s mail. One letter is under a coffee stain. It\'s in a word, L _ M P: you light it when it gets dark.', steps: () => [['Type the game key into the launcher', G.accs.length > 0 || G.logins.some(l => !l.nokey)], ['Make a character', G.accs.length > 0]], ok: () => G.accs.length > 0 },
  { t: 'Take the east road to Hollow Fields and mine 8 tin ore', h: 'Click the glowing road at the right edge of Lowmere, then click a vein. Click it again when the ring turns gold for bonus ore.', ok: () => (G.flags.g_tin_ore || 0) >= 8 },
  { t: 'Bring it back to the Bank in Lowmere', h: 'Walk off the west edge of the fields, then click the Bank.', ok: () => G.flags.deposited },
  { t: 'Sell your ore at the Auction Hall', h: 'In Lowmere, click the Auction Hall. Selling a lot of one thing pushes its price down for a day or so.', ok: () => G.stats.items > 0 },
  { t: 'Take a quest', h: 'Click people with a gold ! over their head have work for you. Lamplighter Osk stands near the fountain in Lowmere.', ok: () => G.accs.some(a => Object.keys(a.q).length + Object.keys(a.qd).length) },
  { t: 'Spend a skill point', h: 'You get one each level from level 2. Press N in the game.', ok: () => G.accs.some(a => Object.keys(a.tal).length) },
  { t: 'Turn 50 silver into real money', h: 'Dee knows a buyer. Her character, Ladle, waits by the fountain in Lowmere. Click her and trade her your gold.', ok: () => (G.flags.soldGold || 0) >= 50 },
  { t: 'Find a bot online', h: 'Search the web for "everdusk bot". Be careful whose file you open.', ok: () => G.dw > 0 || has('gather') },
  { t: 'Let the bot mine for you', h: 'Open DuskWalker, pick a character, press Start.', ok: () => G.flags.botted },
  { t: 'Find out why the bot stopped', h: 'It will run for a while. When it dies, LowTide will know why.', ok: () => G.know.gather },
  { t: 'Install Tinkerbox', h: 'It\'s a free compiler. Search for it.', ok: () => G.inst.tinker },
  { t: 'Build a mining bot of your own', h: 'Open Tinkerbox, name your bot and build the Gather loop. For now it only knows rocks.', ok: () => has('gather') },
  { t: 'Start your own bot', h: 'It has its own icon now. Add a step and press Start.', ok: () => G.flags.ownbot },
  { t: 'Build a heat monitor', h: 'You can\'t see how suspicious you look until your bot can. Other people had the same problem, and at least one of them wrote about it.', ok: () => has('heatmon') },
  { t: 'Keep mining until something goes wrong', h: 'It will. You can leave the bot running for a few hours from its own window.', ok: () => strikeSeen('timer') || G.stage >= 3 },
  { t: 'Get around the click timer', h: 'Read what they changed, look for an answer online, build it in Tinkerbox. Everyone else is locked out too, so prices are up.', ok: () => G.struck.timer || (G.stage >= 3 && !strikeSeen('timer')) },
  { t: 'Decide with Dee what comes after tin', h: 'She\'s on Murmur.', ok: () => G.stage >= 3 },
  { t: 'Teach the bot to gather everything', h: 'Herbs, trees and fish. Somebody on LowTide has done it.', ok: () => has('herbs') },
  { t: 'Deliver to a guild\'s supply drive', h: 'The Guild Board is in Lowmere, inside the Guildhall by the castle. Guilds need hundreds of things and pay over the usual price.', ok: () => G.flags.supplied },
  { t: 'Post something on LowTide', h: 'Press New topic on the forum. Ask a question, show off, or attach some of your code to earn standing.', ok: () => G.flags.posted },
  { t: 'Build Auto-refine and Two-step plans', h: 'Bars sell for more than the ore in them. Somebody has already taught a bot to do two things in a row.', ok: () => has('refine') && has('chain2') },
  { t: 'Beat the trail map', h: 'When they start drawing your footsteps, stop walking in straight lines.', ok: () => G.struck.trail || (G.stage >= 4 && !strikeSeen('trail')) },
  { t: 'Teach it to fight', h: 'Talk to Dee. Right now it only knows rocks.', ok: () => has('combat') },
  { t: 'Buy something from somebody\'s private messages', h: 'The good loot never reaches the Auction Hall. Message people on LowTide or Tidewire and ask what they have, then meet them in Lowmere to trade.', ok: () => G.flags.deals > 0 },
  { t: 'Survive the Lamplighters', h: 'They ask questions. Your bot should have something to say.', ok: () => G.struck.ask || (G.stage >= 5 && !strikeSeen('ask')) },
  { t: 'Get through your first maintenance Tuesday', h: 'Every other Tuesday the servers go down from 04:00 to 06:00. Hot accounts get reviewed, and the tricks you rely on get old.', ok: () => G.patch >= 1 },
  { t: 'Do somebody on Tidewire a favor', h: 'Nyx has a quest runner and won\'t post it. Search for the Tidewire client and join #lowtide.', ok: () => Object.values(G.trust).some(v => v >= 8) },
  { t: 'Upgrade the PC to run 2 clients', h: 'Order a second stick of memory from PartsBarn, then shut the computer down, open the case and fit it. Each game window needs 190 MB.', ok: () => rigStats().clients >= 2 },
  { t: 'Run a second bot', h: 'You need another game key and account.', ok: () => G.accs.filter(a => a.bot.on).length >= 2 },
  { t: 'Make rent', h: 'Every Sunday at midnight. Your bank\'s site shows the bill.', ok: () => G.flags.rentPaid },
  { t: 'Give the crew a bedtime', h: 'They count hours now, and yours never sleep.', ok: () => G.struck.curfew },
  { t: 'Fill three supply drives', h: 'Golden Hour pays the most, in dollars. A Courier module can do the carrying.', ok: () => G.flags.drives >= 3 },
  { t: 'Hide the money', h: 'They follow goods between characters. Marguerite has written about it.', ok: () => G.struck.ledger },
  { t: 'Run 3 bots at once', ok: () => G.stage >= 6 },
  { t: 'Beat the Tollkeeper in his Vault', h: 'The door is at the top of Rustwater Gorge. Bring three characters around level 13. A Pikeward takes the hits.', ok: () => G.flags.k_toll },
  { t: 'Finish a week at the top of the LowTide board', h: 'Outproduce the other crews, make a truce with them, or get them out of the way.', ok: () => (G.lastWk && G.lastWk[0].me) || G.flags.topped },
  { t: 'See through the decoys', h: 'Some of the ore out there isn\'t real.', ok: () => G.struck.decoys },
  { t: 'Earn $1,500 in total', ok: () => G.stats.usd >= 1500 },
  { t: 'Beat Mother Tallow in The Candle Below', h: 'Opens with patch 1.5, below The Sunken Stair.', ok: () => G.flags.k_wick },
  { t: 'Decide how this ends', h: 'Vance, Oriel and Dee each have an answer. Who writes to you depends on how you play.', ok: () => G.flags.ending },
  { t: 'Keep the machine running', h: 'Patches keep coming. So do you.', ok: () => false },
];
// Reaching a later stage settles anything left over from an earlier one, so the note never gets stuck behind you.
{ const at = t => GOALS.findIndex(g => g.t.startsWith(t)), cut = [at('Find a bot online'), at('Find out why the bot stopped'), at('Teach the bot to gather'), at('Teach it to fight'), at('Upgrade the PC to run 2'), at('Beat the Tollkeeper')]; GOALS.forEach((g, i) => { const ok = g.ok, st = cut.filter(c => c >= 0 && i >= c).length; if (st < 6) g.ok = () => G.stage > st || ok(); }); }

let curGoal = () => GOALS[G.goal];
const ui_quiet = () => G.msgs.dee && G.msgs.dee.slice(-1)[0].me === 0 && G.t - G.msgs.dee.slice(-1)[0].t < 30;
const ui_deeNote = d => { if (d.via === 'dee' && !ui_quiet()) msg('dee', pick(['got it. he pays me at lunch, I\'ll send it over after', 'sold!! he said sweet', 'ok done. money tonight'])); };
// rt is when the line should appear on screen, so a run of messages arrives as if somebody were typing it.
function msg(from, txt, me) { const L = G.msgs[from] = G.msgs[from] || [], p = L[L.length - 1], now = Date.now(); L.push({ t: G.t, txt, me: me ? 1 : 0, rt: me ? now : Math.max(now + 700, ((p && p.rt) || 0) + Math.min(2600, 700 + txt.length * 14)) }); if (!me) { G.unread = G.unread || {}; G.unread[from] = (G.unread[from] || 0) + 1; emit('msg', { from, txt }); } }
function fireBeat(b) { G.flags['b_' + b.id] = G.t || 1; G.flags.beatT = G.t; if (b.fire) b.fire(); b.lines.forEach(l => msg(b.from, l.replace('NUM', Math.round(G.econ)))); if (b.opts.length) (G.open = G.open || {})[b.from] = b.id; }
function choose(from, i) {
  const b = BEATS.find(b => b.id === G.open[from]); if (!b) return; const o = b.opts[i]; if (!o || (o.if && !o.if())) return;
  delete G.open[from]; msg(from, o.t, true); if (o.do) o.do(); (o.re || []).forEach(l => msg(from, l));
}
function storyTick() {
  strikeTick(); const calm = G.t - (G.flags.beatT ?? -99) >= 25 || G.t < (G.flags.beatT || 0);
  for (const b of BEATS) {
    const again = G.flags['again_' + b.id]; if (again && G.t > again && !(G.open || {})[b.from]) { delete G.flags['again_' + b.id]; delete G.flags['b_' + b.id]; }
    if (!G.flags['b_' + b.id] && !(G.open || {})[b.from] && (calm || b.fire) && b.when()) { fireBeat(b); break; }
  }
  let g = GOALS[G.goal]; if (g && g.ok()) { G.goal++; emit('goal', { t: g.t }); }
  if (G.flags.rateEdge) G.rateMul = Math.max(G.rateMul, 1.2);
}
listeners.push((type, d) => {
  if (!G) return; const f = G.flags;
  if (type === 'gathered') f['g_' + d.item] = (f['g_' + d.item] || 0) + d.q;
  if (type === 'deposit') f.deposited = 1;
  if (type === 'botstart') { f.botted = 1; if (has('gather')) { f.ownbot = 1; f.ownT = f.ownT || G.t; } else if (!f.dwStart) f.dwStart = G.t; }
  if (type === 'goldsold') ui_deeNote(d);
  if (type === 'scammed' && !d.order) mail(d.bad + ' Payments', 'About your payment', d.bad === 'IGVault' ? 'Sorry, problem with bank. Payment is cancel. Gold can not return.' : 'This mailbox does not exist.');
  if (type === 'crafted') f['c_' + d.id] = 1;
  if (type === 'kill' && d.boss) f['k_' + d.type] = 1;
  if (type === 'rent' && d.ok) f.rentPaid = 1;
  if (type === 'rent' && !d.ok) msg('abelard', d.grace ? 'The rent did not go through, but we agreed on that, didn\'t we. Pay me when you can this week. No late fee.' : G.missed === 1 ? 'The rent did not go through, dear. You can still pay it any day this week on the First Plains site. Otherwise it goes on next Sunday.' : 'That is two weeks now. I like you very much, but a third and I will need the room.');
  if (type === 'evicted') { f.evict = (f.evict || 0) + 1; emit('ending', { k: 'out' }); G.missed = 0; G.owed = 0; }
  if (type === 'day' && Math.random() < .75) { mail(...(typeof spamFor === 'function' ? spamFor() : pick(SPAM))); if (G.mail[0].from !== 'Mom' && Math.random() < .55) G.mail[0].f = 'junk'; }
  if (type === 'patch') G.posts.unshift({ t: G.t, by: 'wick_', st: 2, s: `Patch ${d.p.v} teardown`, b: `They raised: ${Object.keys(d.p.w).map(k => SIGNALS[k].toLowerCase()).join(', ')}. Hotfix your loops before you run anything. Next week I hear: ${Object.keys(patchFor(G.patch).w).map(k => SIGNALS[k].toLowerCase()).join(', ')}.` });
});
const FORUM_START = [];
const MAIL_START = () => { G.keys.push({ c: DEE_KEY, src: 'dee', days: 5 }); mail('Dee', 'your game key!!! (sorry)', 'here\'s the sticker from my box, with your key on it. I scanned it at work. there was a coffee incident, so ONE letter is covered.\n\nit\'s in the third group, and that group is a real word: the thing you light when it gets dark. four letters.\n\nthe game asks for the whole key the first time you start it.\n\nit\'s a friend key so you get five days free and then it\'s thirteen dollars a month like everybody else.\n\nlove, your only friend with a job', ['www.everdusk-online.com', 'www.everdusk-online.com']); G.mail[0].scan = 1; mail('Copy Barn HR', 'Your final paycheck', 'Please return the polo shirt.'); mail('winner@luckyvisitor.biz', 'You have WON', 'Click to claim you prize now.', ['CLAIM NOW', 'www.luckyvisitor.biz']); G.mail.reverse(); };
const SPAM = [['Everdusk Security', 'You account will be suspend', 'Dear Player, please to verify you account now.', ['Verify', 'www.everdusk-onIine.com']], ['goldrushking.com', 'DOUBLE MONEY', 'We pay the double for gold. Trust.', ['Sell now', 'www.goldrushking.com']], ['Prince Adebowale', 'Urgent business', 'I have 400,000 gold in a Lowmere bank and need only a small fee to release it.'], ['LevelUp4U', 'Level 30 while you sleep', 'Only $4!', ['Order', 'www.levelup4u.com']], ['Mom', 'Fwd: Fwd: Fwd: this cat!!!', 'Send this to ten people or the cat will be sad.'], ['SmileyPals', 'We miss you :(', 'Come back.', ['Come back', 'www.smileypals.com']]];
