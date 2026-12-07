// ---------------------------------------------------------------------------
// Chapters: prologue through the ending. Choices are stored in career flags
// and paid off later (firstReply, kitGloves, photoTo, broadcast, helpedKit, tape).
// ---------------------------------------------------------------------------
const reach = () => P({ gFx: 7, gFy: 70, gRx: 0, gRy: 46 }, POSE.stand);
const toWeek = n => ({ go: () => { const c = Game.c(); c.slots = 0; c.slotLog = []; Story.go('week:' + n); } });
const calLook = () => Object.assign({}, CAST.jett.look, { name: 'Cal Dorsey', hairColor: 4, facial: 'mustache' });
const rookLook = () => Object.assign({}, CAST.spar.look, { name: 'Teddy Rook' });

const Chapters = {
  finalRival() { return Game.c().flags.helpedKit ? 'kit' : 'jett'; },
  result(n, res) { const c = Game.c(); c.lastResult = { win: res.win, method: res.method, finisher: !!res.finisher }; Story.go('post:' + n); },
  // ================================================================ PROLOGUE
  prologue() {
    const W = G.W, c = Game.c();
    Story.scene([
      { bg: 'gym', st: { bulb: 'dead', shutter: 0, chapter: 0, ladder: true, ambList: ['drip'] }, music: null, amb: ['rain'], actors: { ada: { x: W - 84, y: FLOOR_Y - 46, face: -1, pose: reach(), breathe: false } } },
      { caption: '5:42 A.M.', sub: "MARLOW'S GYM  -  GREYHAVEN" }, { wait: 2.4 }, { caption: null },
      narr('Rain taps a bucket in the corner. The harbor is still dark.'),
      { sfx: 'door' }, { actor: { player: { x: -24, robe: true } } }, { move: 'player', x: Math.round(W * .42), speed: 34, waitMove: true },
      narr('An old woman in a satin corner jacket is up a ladder, changing the dead bulb over the practice cage.'),
      { wait: .6 },
      say('ada', "You're early."),
      { choice: [
        { t: "Couldn't sleep.", set: { firstReply: 'sleep' }, then: [say('ada', '{amused}Nobody sleeps the week they decide. {neutral}Good. Means you decided.')] },
        { t: 'Wanted to see the place empty.', set: { firstReply: 'empty' }, then: [say('ada', 'Huh. {amused}Most people want to see it full. {neutral}Empty is more honest.')] },
      ] },
      say('ada', 'Hand me that. {p}No. The bulb. On the bench.'),
      narr('You hand it up. She twists it in like she is tightening a bolt on a boat.'),
      { st: { bulb: 'flicker' } }, { wait: .7 }, { st: { bulb: 'lit' }, sfx: 'chime' },
      narr('The bulb takes. Warm light drops over the cage.'),
      { actor: { ada: { y: FLOOR_Y, x: W - 108, pose: 'stand' } } },
      say('ada', "Ada Marlow. The gym is mine. {amused}So is the leak."),
      say('ada', 'Soap! We have an early one.'),
      { actor: { soap: { x: W + 20, face: -1 } } }, { move: 'soap', x: W - 56, speed: 30, waitMove: true },
      say('soap', 'Morning.'),
      say('soap', '{amused}I brought the good tape. The hotel kind.'),
      say('ada', 'He takes the little soaps from every hotel the league ever put him in. {amused}The tape he actually pays for.'),
      say('soap', 'Lavender, mostly.'),
      { sfx: 'whiff' }, narr('Ada tosses you a pair of gloves. They are older than you, and they smell like pennies.'),
      say('ada', "Let's see how you move. Drills first. Then Soap gives you a round."),
      { choice: [
        { t: 'Show me the drills.', then: [{ go: () => Chapters.drills() }] },
        { t: "I've done this before. Straight to the spar.", then: [say('ada', '{amused}Confident. Fine.'), { go: () => Chapters.spar() }] },
      ] },
    ], { quitLabel: 'TITLE', onDone: () => {} });
    G.scene && (G.scene.quit = () => G.go(new TitleScene()));
  },
  drills() { G.go(new DrillScene(() => Chapters.spar())); },
  spar() {
    const W = G.W;
    Story.scene([
      { bg: 'gym', st: { bulb: 'lit', chapter: 0, ladder: true }, music: 'town', amb: ['rain'], actors: { ada: { x: W - 140, face: -1 }, soap: { x: W - 60, face: -1, headgear: '#c23b3b' }, player: { x: Math.round(W * .42), robe: true } } },
      say('ada', 'Headgear on. Soap, go easy.'),
      say('soap', 'I always go easy.'),
      say('ada', '{angry}You have never gone easy in your life.'),
      say('ada', 'Two short rounds. Distance, timing, stamina. {amused}Try not to fall in love with your right hand.'),
    ], { onDone: () => Story.fight({ rival: 'spar', spar: true, venue: 'gym', rounds: 2, roundLen: 40, noFinisher: true, label: 'Spar with Soap', difficulty: Math.min(Settings.data.difficulty, 1), allowRematch: false, canQuit: false, playerStyle: 'counter', music: 'town', after: res => Chapters.afterSpar(res) }) });
  },
  afterSpar(res) {
    const W = G.W;
    Story.scene([
      { bg: 'gym', st: { bulb: 'lit', chapter: 0, ladder: true }, music: 'town', amb: ['rain'], actors: { ada: { x: W - 140, face: -1 }, soap: { x: W - 60, face: -1 }, player: { x: Math.round(W * .42), robe: true } } },
      narr('When the round bell rings, Soap flinches. Just a little. Then he says the gym is cold.'),
      { fn: () => Game.clue('flinch') },
      res.win ? say('soap', '{amused}Good hands. Bad feet. Fixable.') : say('soap', 'Not bad. {amused}I have been doing this a long time.'),
      res.win ? say('ada', '{amused}Huh.') : say('ada', 'Longer than he admits.'),
      say('ada', 'Alright. Take the hood down. Let me see who I am working with.'),
      { go: () => Story.go('creator') },
    ]);
  },
  creator() { G.go(new WardrobeScene({ create: true, back: () => Chapters.afterCreator() })); },
  afterCreator() {
    const W = G.W, L = Game.look();
    Game.saveAll();
    Story.scene([
      { bg: 'gym', st: { bulb: 'lit', chapter: 0, ladder: true, shutter: 0 }, music: 'town', amb: ['rain'], actors: { ada: { x: W - 140, face: -1 }, soap: { x: W - 60, face: -1 }, player: { x: Math.round(W * .42) } } },
      say('ada', '[name]. {p}"[nick]," huh? {amused}We will see if it sticks.'),
      say('ada', () => ({ counter: 'You wait and you answer. A counterfighter. Good. Patience is cheaper than teeth.', pressure: 'You walk people down. Pressure. Good. Make them carry you.', kicker: 'Long legs, long range. A kicker. Good. Keep them out on the porch.', grapple: 'You like it close. A wrestler. Good. Take the fight where they do not want it.' })[L.style] || 'Good.'),
      say('ada', 'There is a local card at the ferry terminal in three weeks. If you want on it, you work for it.'),
      say('soap', 'Shutters?'),
      say('ada', 'Shutters.'),
      { sfx: 'shutter' }, { music: 'title' }, { tween: 'shutter', to: 1, dur: 3.4 }, { logo: true }, { wait: 2.8 },
      { go: () => Story.go('card:1') },
    ], { noSkip: false });
  },
  intro(n) { return this['intro' + n](); },
  fightNight(n) { return this['night' + n](); },
  post(n, res) { return this['post' + n](res); },
  // ================================================================ CH1 HOUSE LIGHTS
  intro1() {
    const W = G.W, c = Game.c();
    Story.scene([
      { bg: 'gym', st: { bulb: 'lit', chapter: 1, ladder: false }, music: 'town', amb: ['rain'], actors: { ada: { x: Math.round(W * .62), face: -1 }, player: { x: Math.round(W * .42) } } },
      narr('Three days later. Same hour. The bucket is fuller.'),
      { actor: { kit: { x: -20, robe: true } } }, { move: 'kit', x: Math.round(W * .24), speed: 60, waitMove: true },
      say('kit', "Sorry, sorry, the ice truck was late! {amused}Oh. New person."),
      say('kit', 'Kit Navarro. I gut fish at four and hit things at six.'),
      say('ada', "Kit's on the local card too. Different weight. Same night."),
      say('kit', '{amused}Are those the museum gloves? The left one is held together with prayer.'),
      say('kit', "I've got spares. Red. Ugly. {neutral}They're yours if you want them."),
      { choice: [
        { t: "Thanks. I'll bring them back.", set: { kitGloves: true }, fn: () => { Game.unlock('kitGloves', "Kit's Loaners gloves"); Game.rel('kit', 1); Game.rivalry('Kit lent you her spare red gloves your first week.'); }, then: [say('kit', '{amused}Keep them till you win something. Then we will talk.')] },
        { t: "I'm good with these.", fn: () => Game.rivalry("You turned down Kit's spare gloves."), then: [say('kit', 'Suit yourself. {amused}Offer stands.')] },
      ] },
      say('ada', 'You fight Dez Moreno. They call him Bucket.'),
      say('kit', 'Because he is built like one?'),
      say('ada', 'Because he carried water at the cannery fire. {amused}Also because he is built like one.'),
      say('ada', 'Two things a week. Train, scout, rest, see people. Then fight night.'),
      toWeek(1),
    ]);
  },
  walkout(n, extra, rival, venue, label, rounds) {
    const W = G.W, c = Game.c();
    return [
      { bg: 'corridor', st: { door: 0, cleared: n >= 5 }, music: null, amb: ['crowd', 'buzz'], muffle: true, actors: { player: { x: W - 104, robe: true }, ada: { x: W - 150, face: 1 }, soap: { x: W - 182, face: 1 } } },
      ...extra,
      { sfx: 'latch' }, narr('Someone on the other side lifts the latch.'),
      { tween: 'door', to: 1, dur: 1.8 },
      narr('A stripe of white light crosses your shoes.'),
      { muffle: false, sfx: 'cheer' },
      { bg: 'terminal', st: { chapter: n, crowd: true }, actors: { player: { x: 24, robe: true } } },
      { walk: { from: 24, to: W - 70, hint: 'WALK TO THE CAGE  →' } },
      { sfx: 'announcer' },
      { go: () => Story.fight({ rival, venue, rounds: rounds || 3, label, after: res => Chapters.result(n, res) }) },
    ];
  },
  night1() {
    const c = Game.c();
    Story.scene(this.walkout(1, [
      { caption: 'FIGHT NIGHT', sub: 'GREYHAVEN LOCAL CARD' }, { wait: 1.8 }, { caption: null },
      narr('Behind the service door, the crowd sounds like the sea from inside a shell.'),
      say('soap', 'Hands are wrapped. {amused}Lavender.'),
      say('ada', 'Breathe out longer than you breathe in.'),
      { if: () => c.flags.kitGloves, then: [narr("Kit's red loaners are in your bag. You like knowing they are there.")] },
      { if: () => c.scouted.moreno, then: [say('soap', 'Remember the tape. Back him up to the fence and he comes charging. Be ready.')] },
    ], 'moreno', 'local', 'Ch.1 Local Card'));
  },
  post1(res) {
    const W = G.W;
    Story.scene([
      { bg: 'terminal', st: { chapter: 1, crowd: true }, music: 'town', amb: ['crowd'], actors: { ada: { x: Math.round(W * .2) }, player: { x: Math.round(W * .36) }, victor: { x: Math.round(W * .62), face: -1 } } },
      res.win ? say('victor', 'Victor Hale. I run the league. {amused}You have a face the cameras will like.') : say('victor', 'Victor Hale. I run the league. {neutral}You lost. {amused}But nobody left their seat while you were in there.'),
      say('victor', 'The Ferry Belt. Hollis Grady holds it. Next month. Interested?'),
      say('ada', '{angry}We will think about it.'),
      say('victor', '{amused}Ada. Always a pleasure.'),
      narr('Ada watches him go the way you watch weather coming in.'),
      { actor: { kit: { x: W + 20, face: -1 } } }, { move: 'kit', x: Math.round(W * .5), speed: 70, waitMove: true },
      say('kit', '{amused}I won! Forty seconds! Did you see? {neutral}You did not see. You were warming up.'),
      res.win ? say('kit', '{amused}Two for two, Marlow\'s gym. Next time we are on the same card, I want top billing.') : say('kit', "Hey. {vulnerable}First one's the worst one. That's what my dad said."),
      narr('Lasting change: your name goes up on the gym chalkboard. Kit writes hers right next to it, slightly bigger.'),
      { fn: () => Game.rivalry('Kit wrote her name next to yours on the gym chalkboard. Slightly bigger.') },
      { go: () => Story.go('card:2') },
    ]);
  },
  // ================================================================ CH2 THE FERRY BELT
  intro2() {
    const W = G.W, c = Game.c();
    Story.scene([
      { bg: 'terminal', st: { chapter: 2 }, music: 'town', amb: ['harbor'], actors: { player: { x: Math.round(W * .32) }, grady: { x: Math.round(W * .56), face: -1, pose: 'tug', robe: true }, victor: { x: Math.round(W * .76), face: -1 } } },
      narr('The ferry terminal at noon. Gulls on the steel arches. A man in a satin robe is tugging at his waistband.'),
      say('grady', "Hollis Grady. {amused}Don't mind the waistband. Every round since '04. It's elastic, not superstition."),
      say('grady', "You're Marlow's. She had another one, once. Rook. {p}Good hands. {vulnerable}Bad luck."),
      say('victor', 'The Ferry Belt. Cut from a retired propeller. Two weeks.'),
      { bg: 'shop', st: { chapter: 2 }, music: 'town', amb: ['rain'], actors: { player: { x: Math.round(W * .36) }, okafor: { x: Math.round(W * .56), face: -1 } } },
      narr('Ada sends you to Second Round Sports for tape. Mr. Okafor has a shoebox on the counter.'),
      say('okafor', 'Estate sale. A press photographer. Forty years of fight nights.'),
      say('okafor', '{vulnerable}This one is title night. Rook and Dorsey. Look at the bell table.'),
      narr('The ring clock reads 2:46 of round four. The bell mallet is a blur. It is ringing.'),
      narr('June Pell - who the record says rang it when the round ended - is looking away. Down. At the floor.'),
      { fn: () => Game.clue('photo') },
      say('okafor', 'Take it. {p}Somebody should look at it who was not there.'),
      { choice: [
        { t: 'Show it to Ada.', set: { photoTo: 'ada' }, fn: () => Game.rel('ada', 1), then: [
          { bg: 'gym', st: { bulb: 'lit', chapter: 2, ladder: false }, actors: { player: { x: Math.round(W * .4) }, ada: { x: Math.round(W * .6), face: -1 } } },
          say('ada', '{angry}I knew it. She was not even looking at the clock.'),
          say('ada', 'Victor nodded and she rang it. {p}Eleven years I have said that.'),
          narr('Ada pins the photo above the speed bag. She does not go to the diner all week.') ] },
        { t: 'Ask June about it.', set: { photoTo: 'june' }, fn: () => Game.rel('june', 1), then: [
          { bg: 'diner', st: {}, amb: ['rain', 'diner'], actors: { player: { x: Math.round(W * .36) }, june: { x: Math.round(W * .52), face: -1 } } },
          say('june', '{vulnerable}Where did you get this.'),
          say('june', 'My boy was nine. He crawled under the ring apron. I was looking at him.'),
          say('june', '{angry}I rang the bell. {p}That is what the book says.'),
          narr('She pours you coffee you did not ask for. Her hand is not steady.') ] },
        { t: 'Keep it to yourself for now.', set: { photoTo: 'kept' }, then: [narr('You slip the photo into your journal and show no one. Yet.')] },
      ] },
      toWeek(2),
    ]);
  },
  night2() {
    const c = Game.c();
    Story.scene(this.walkout(2, [
      { caption: 'THE FERRY BELT', sub: 'GRADY vs [NAME]'.replace('[NAME]', Game.look().name.toUpperCase()) }, { wait: 1.8 }, { caption: null },
      say('soap', 'Grady counters. {p}He waits for you to get greedy.'),
      { if: () => c.scouted.grady, then: [say('soap', 'You saw it on tape. Two jabs, and he sits on the third. Show him two and do something else.')] },
      say('ada', 'The belt is just metal. {amused}Win it anyway.'),
    ], 'grady', 'terminal', 'Ch.2 Ferry Belt'));
  },
  post2(res) {
    const W = G.W;
    Story.scene([
      { bg: 'terminal', st: { chapter: 2, crowd: true }, music: 'town', amb: ['crowd'], actors: { player: { x: Math.round(W * .36) }, grady: { x: Math.round(W * .58), face: -1 } } },
      ...(res.win ? [
        say('grady', "{amused}Heavier than it looks, isn't it?"),
        say('grady', '{vulnerable}Old Rope is done holding it. Hang it somewhere dry.'),
        narr('Lasting change: the Ferry Belt hangs in Marlow\'s Gym, right under the leak. Ada moves the bucket six inches.'),
      ] : [
        say('grady', '{amused}Not yet, kid. You had me worried in the second.'),
        say('grady', "Rook had that same look. {vulnerable}Don't end up like Rook. Keep your head."),
        narr('Lasting change: Grady keeps the belt - and gives you the ticket stub from his first title. It goes in your journal.'),
        { fn: () => Game.rivalry('Hollis Grady gave you the stub from his first Ferry Belt.') },
      ]),
      { actor: { kit: { x: W + 20, face: -1 } } }, { move: 'kit', x: Math.round(W * .78), speed: 70, waitMove: true },
      say('kit', '{amused}Victor gave me a TV fight! Same card as you next month. {p}We are going to be on television. I own one shirt.'),
      { go: () => Story.go('card:3') },
    ]);
  },
  // ================================================================ CH3 FORTY-THREE SECONDS
  intro3() {
    const W = G.W;
    Story.scene([
      { bg: 'terminal', st: { chapter: 3 }, music: 'tension', amb: ['harbor'], actors: { player: { x: Math.round(W * .34) }, lane: { x: Math.round(W * .56), face: -1 }, victor: { x: Math.round(W * .78), face: -1 } } },
      narr('TV trucks in the terminal lot. Cables everywhere. A man with a headset and a very good jacket.'),
      say('lane', 'Lane Cutter. Voice of the CFL. {amused}Love the face.'),
      say('lane', 'Eleven years ago this building had its biggest night. And forty-three seconds nobody saw.'),
      say('lane', 'The power went out. Rook hit Dorsey after the bell. The right man won. {amused}I called it live.'),
      { fn: () => Game.clue('lane') },
      say('lane', 'My anniversary special airs right after your fight. Marlow\'s fighter saying it on air? {amused}That is a story.'),
      say('lane', 'Say my version, and Victor puts you on the title track. Triple purse. Think about it.'),
      say('victor', '{amused}Lane exaggerates. {neutral}Not about the purse.'),
      narr('Your opponent is Bram Okonkwo-Vale. "Lighthouse." His entrance robe has its own weather.'),
      toWeek(3),
    ]);
  },
  night3() {
    const W = G.W, c = Game.c();
    Story.scene([
      { bg: 'corridor', st: { door: 0 }, music: null, amb: ['crowd', 'buzz'], muffle: true, actors: { player: { x: Math.round(W * .5), robe: true }, soap: { x: Math.round(W * .3), face: 1 } } },
      narr('Your phone buzzes on the bench.'),
      { caption: 'Kit Navarro is recording a voice message...' }, { wait: 2 },
      { caption: 'Kit Navarro deleted a voice message.' }, { wait: 1.8 },
      { caption: 'KIT:  good lcuk' }, { wait: 2 }, { caption: null },
      say('soap', '{amused}She means it.'),
      say('soap', 'Bram is big and slow. {p}Hit him twice, and he hits back. Every time. Do not stand there after the second one.'),
      { sfx: 'latch' }, { tween: 'door', to: 1, dur: 1.4 }, { muffle: false, sfx: 'cheer' },
      narr("Across the cage, Bram's robe takes two people to carry. He doesn't look at the crowd once."),
      { go: () => Story.fight({ rival: 'bram', venue: 'tv', label: 'Ch.3 TV Card', after: res => Chapters.result(3, res) }) },
    ]);
  },
  post3(res) {
    const W = G.W, c = Game.c();
    Story.scene([
      { bg: 'cage', st: { venue: 'tv', cam: 20 }, music: 'tension', amb: ['crowd'], actors: { player: { x: Math.round(W * .4) }, lane: { x: Math.round(W * .58), face: -1 } } },
      res.win ? say('lane', 'Folks, what a performance! [name], how does it feel?') : say('lane', 'Tough night, folks. But [name] is still standing.'),
      say('lane', 'Now. You train at Marlow\'s. Title night, eleven years ago. {amused}Tell everyone what really happened.'),
      narr('The red light on the camera is on. Somewhere in the corridor, Ada is watching a monitor.'),
      { choice: [
        { t: 'Repeat his version.', set: { broadcast: 'accept' }, fn: () => { c.money += 100; Game.rel('ada', -2); }, then: [
          say('player', 'The power went out. Rook hit late. The right man won.'),
          say('lane', '{amused}There it is, folks.'),
          narr('In the corridor, Ada switches the monitor off. Soap keeps wrapping tape. Neither says a word.'),
          narr('Lasting change: +$100 and a title-track promise. Ada Marlow will remember exactly what you said.') ] },
        { t: 'Challenge him on air.', set: { broadcast: 'challenge' }, fn: () => { c.money = Math.max(0, c.money - 50); Game.rel('june', 2); Game.rel('soap', 1); Game.rel('ada', 1); }, then: [
          say('player', () => c.flags.photoTo ? 'Then why does a photo from that night show the bell ringing at 2:46?' : "Then why won't anybody ever show the tape?"),
          say('lane', '{angry}And we are going to a quick break.'),
          narr('Victor fines you $50 by morning. By noon, June has pinned your photo on the diner wall.'),
          narr('Lasting change: June Pell will remember this. So will the whole diner.') ] },
        { t: 'Walk out.', set: { broadcast: 'walk' }, fn: () => Game.rel('kit', 1), then: [
          narr('You unclip the mic, hand it to Lane, and walk off the set.'),
          { actor: { kit: { x: W + 20, face: -1 } } }, { move: 'kit', x: Math.round(W * .74), speed: 80, waitMove: true },
          say('kit', '{amused}That was the coolest thing I have ever seen on cable.'),
          narr('Lasting change: Kit Navarro will remember this.'),
          { fn: () => Game.rivalry('Kit saw you walk off Lane Cutter\'s set. She brought it up for weeks.') } ] },
      ] },
      { go: () => Story.go('card:4') },
    ]);
  },
  // ================================================================ CH4 THE OTHER CORNER
  intro4() {
    const W = G.W, c = Game.c();
    Story.scene([
      { bg: 'gym', st: { bulb: 'lit', chapter: 4, ladder: false }, music: 'town', amb: ['rain'], actors: { ada: { x: Math.round(W * .64), face: -1 }, player: { x: Math.round(W * .44) }, kit: { x: Math.round(W * .26) } } },
      narr('Victor Hale calls the gym himself. That never happens.'),
      say('kit', '{amused}I got it. The title shot. Jett Dorsey. Next month.'),
      say('kit', "Cal Dorsey's son. Undefeated. {p}Smiles like he has never been punched."),
      say('ada', 'You are on the same card. Sora Venn, the wrestler. Co-main event.'),
      { if: () => c.flags.broadcast === 'accept', then: [say('ada', '{neutral}Victor says you are "his guy" now. {p}Are you?')] },
      { if: () => c.flags.broadcast === 'walk', then: [say('kit', '{amused}Still thinking about you walking off that set. Lane still has the mic cord around his ankle.')] },
      say('kit', "{vulnerable}If I win, the purse buys back the Second Wind. Dad's boat. It's been rotting at the co-op dock for three years."),
      say('kit', 'Tomas, my brother, wants to rebuild the engine himself. He is twelve. {amused}He will probably do it.'),
      { if: () => (c.rel.kit || 0) >= 2, then: [
        say('kit', 'Could you... spar with me? You move like nobody I train with.'),
        { choice: [
          { t: "Let's get you ready.", set: { helpedKit: true }, fn: () => { Game.rel('kit', 2); Game.rivalry('You helped Kit prepare for her title shot.'); }, then: [say('kit', "{amused}Don't go easy. I'll know."), { go: () => Chapters.kitSpar() }] },
          { t: 'I need to focus on my own fight.', fn: () => Game.rivalry('You told Kit you had to focus on your own fight.'), then: [say('kit', '{vulnerable}Yeah. {p}No, yeah. Of course.'), toWeek(4)] },
        ] },
      ], else: [
        say('kit', 'Anyway. {neutral}I will figure it out.'),
        narr('She leaves before you can say anything. Kit Navarro has learned to ask for very little.'),
        { fn: () => Game.rivalry('Kit trained for her title shot alone.') },
        toWeek(4),
      ] },
    ]);
  },
  kitSpar() {
    Story.fight({ rival: 'kit', spar: true, venue: 'gym', rounds: 2, roundLen: 40, noFinisher: true, label: 'Spar with Kit', cornerName: 'ada', allowRematch: false, music: 'town', after: res => {
      const W = G.W;
      Story.scene([
        { bg: 'gym', st: { bulb: 'lit', chapter: 4, ladder: false }, music: 'town', actors: { player: { x: Math.round(W * .4) }, kit: { x: Math.round(W * .58), face: -1 } } },
        res.win ? say('kit', '{angry}Ugh. {amused}Okay. Okay! That is exactly what I needed. Again tomorrow.') : say('kit', '{amused}Ha! {neutral}Sorry. {amused}Not sorry. That is the best I have felt all month.'),
        say('kit', 'Dorsey drops his hands when he gets tired. Everybody says so. {p}I am going to make him tired.'),
        { if: () => Game.c().flags.kitGloves, then: [say('kit', '{amused}You still have my gloves? {neutral}Good. Keep them.')] },
        toWeek(4),
      ]);
    } });
  },
  night4() {
    const W = G.W, c = Game.c(), b = c.flags.broadcast;
    Story.scene([
      { bg: 'corridor', st: { door: 0 }, music: 'tension', amb: ['crowd', 'buzz'], muffle: true, actors: { player: { x: Math.round(W * .36), robe: true }, victor: { x: Math.round(W * .6), face: -1 } } },
      ...(b === 'accept' ? [say('victor', '{amused}Our guy. Come here. I want to show you something.'), narr('From a leather folder he pulls three yellowed cards.'), say('victor', 'The originals. Judges change their minds. {amused}That is why there are three of them.')]
        : b === 'challenge' ? [say('victor', '{angry}You cost me a sponsor.'), narr('He slaps a folder down on a locker. It falls open: three yellowed scorecards.')]
          : [narr('Victor is arguing into his phone. A folder slides off his clipboard and opens on the floor.'), say('victor', '{angry}Leave it!')]),
      narr('Round four: 10-8 ROOK, on all three. Scratched out. Rewritten 10-9 DORSEY in the same blue pen.'),
      { fn: () => Game.clue('cards') },
      say('victor', '{vulnerable}...It was a long time ago.'),
      { actor: { victor: null, kit: { x: W + 20, face: -1, robe: true } } }, { move: 'kit', x: Math.round(W * .62), speed: 70, waitMove: true },
      ...(c.flags.helpedKit ? [say('kit', '{amused}Go win yours. Then watch me win mine.')] : [say('kit', 'Hey. {p}Good luck out there.')]),
      { if: () => c.flags.kitGloves, then: [say('kit', '{amused}You still have my gloves? {neutral}Wear them tonight. For luck.')] },
      { if: () => c.scouted.sora, then: [say('soap', 'Sora shoots when you hide behind your guard. Keep your hands busy.')] },
      { sfx: 'latch' }, { tween: 'door', to: 1, dur: 1.4 }, { muffle: false, sfx: 'cheer' },
      { go: () => Story.fight({ rival: 'sora', venue: 'tv', label: 'Ch.4 Co-Main', after: res => Chapters.result(4, res) }) },
    ]);
  },
  post4(res) {
    const W = G.W, c = Game.c(), helped = c.flags.helpedKit;
    Story.scene([
      { bg: 'cage', st: { venue: 'tv', cam: 20 }, music: 'tension', amb: ['crowd'], actors: { player: { x: Math.round(W * .3) }, ada: { x: Math.round(W * .16) } } },
      res.win ? say('ada', '{amused}That is how you wrestle a wrestler.') : say('ada', 'She got you down and kept you there. {p}We will fix it. Main event is starting.'),
      narr('From your corner you watch the main event. Kit Navarro and Jett Dorsey. Five rounds.'),
      ...(helped ? [
        { actor: { kit: { x: Math.round(W * .6), face: -1, pose: 'win_sky' } } },
        narr('In the fourth, Jett drops his hands. Kit is already there.'),
        narr('Kit Navarro wins the CFL title. On the mic she thanks her brother, the fish market, and you - in that order.'),
        say('kit', '{vulnerable}Dad. {p}We are getting the boat back.'),
        narr('Lasting change: KIT NAVARRO - CHAMPION, in chalk, on the gym board. Your title fight is against her.'),
      ] : [
        { actor: { kit: { x: Math.round(W * .6), face: -1, pose: 'kneel' } } },
        narr('Kit fights hard. In the fourth, Jett Dorsey catches her tired, and that is that.'),
        narr('Afterward she sits on the stool for a long time, alone, the way she trained.'),
        narr('Lasting change: Kit goes back to the boatyard. Your title fight is against Jett Dorsey.'),
      ]),
      { actor: { victor: { x: W - 50, face: -1 } } },
      say('victor', () => `Title fight. You and ${helped ? 'Navarro' : 'Dorsey'}. The last fight in the terminal before the building is sold.`),
      { go: () => Story.go('card:5') },
    ]);
  },
  // ================================================================ CH5 LAST BOAT HOME
  intro5() {
    const W = G.W, c = Game.c();
    Story.scene([
      { bg: 'corridor', st: { door: 0, cleared: true }, music: 'tension', amb: ['buzz'], actors: { player: { x: Math.round(W * .38) }, janitor: { x: Math.round(W * .2) }, soap: { x: Math.round(W * .56), face: -1 } } },
      narr('The building is sold. Workers are clearing the old crew lockers in the service corridor.'),
      say('janitor', "Locker fourteen was Dinah's. Camera operator. Quit the week after title night."),
      narr('Inside: a crew poster folded in quarters, and a single videotape. FAR CAM ISO #7.'),
      { fn: () => { Game.poster('crewcopy'); Game.clue('iso'); } },
      say('soap', '{vulnerable}The far camera ran on its own deck.'),
      say('soap', 'It never went dark.'),
      { bg: 'shop', st: { chapter: 5 }, music: null, amb: ['rain'], actors: { player: { x: Math.round(W * .3) }, okafor: { x: Math.round(W * .5), face: -1 }, soap: { x: Math.round(W * .66), face: -1 }, ada: { x: Math.round(W * .8), face: -1 } } },
      say('okafor', 'I told you I had a deck.'),
      narr('Okafor threads the tape. Ada stands behind everyone with her arms crossed, like she is in a corner.'),
      { go: () => Chapters.tape() },
    ]);
  },
  tape() {
    const W = G.W, tx = Math.round(W * .12);
    G.go(new TapeScene([
      { bg: 'tape', st: { clock: 160 }, music: null, amb: ['crowd'], actors: { cal: { x: Math.round(W * .62), face: -1, pose: 'guard', look: calLook() }, rook: { x: Math.round(W * .5), face: 1, pose: 'guard', look: rookLook() }, june: { x: tx + 24, face: 1, y: FLOOR_Y - 6, look: CAST.june.look }, victor: { x: tx + 70, face: -1, y: FLOOR_Y - 6 } } },
      { tween: 'clock', to: 204, dur: 22, wait: false },
      { wait: .8 }, { actor: { rook: { pose: 'heavy' } } }, { sfx: 'heavy' }, { actor: { cal: { pose: 'down' } } }, { sfx: 'thud' },
      narr('2:41. Rook drops Dorsey.'),
      { actor: { june: { pose: 'kneel' } } },
      narr('2:44. At the bell table, June Pell dives under the table. A small kid has crawled under the ring apron.'),
      { move: 'victor', x: tx + 40, speed: 40, waitMove: true },
      { actor: { victor: { pose: P({ gFx: 20, gFy: 42, gRx: 4, gRy: 32 }, POSE.stand) } } },
      { st: { ring: true } }, { sfx: 'bell', p: 1 }, { wait: .8 }, { st: { ring: false } },
      narr('2:46. Victor Hale reaches over the empty table and rings the bell. Fourteen seconds early.'),
      narr('On the far camera, the arena lights never even flicker.'),
      { actor: { cal: { pose: 'sitUp' } } },
      narr('Forty-three seconds of a man getting back to a stool he should never have reached.'),
      { fn: () => Game.clue('tape') },
      { go: () => Chapters.afterTape() },
    ], { noSkip: false }));
  },
  afterTape() {
    const W = G.W, c = Game.c();
    Story.scene([
      { bg: 'shop', st: { chapter: 5 }, music: 'tension', amb: ['rain'], actors: { player: { x: Math.round(W * .3) }, okafor: { x: Math.round(W * .44), face: -1 }, soap: { x: Math.round(W * .62), face: -1 }, ada: { x: Math.round(W * .8), face: -1 } } },
      { sfx: 'shopbell' }, { actor: { june: { x: -20 } } }, { move: 'june', x: Math.round(W * .18), speed: 40, waitMove: true },
      ...(c.flags.photoTo === 'june' ? [say('june', '{vulnerable}I told you. I was looking at my boy.')] : c.flags.broadcast === 'challenge' ? [say('june', 'Your picture is still on my wall. {vulnerable}I suppose I owe you the rest of it.')] : [say('june', 'Okafor called me. {vulnerable}Said I should see it with everybody else.')]),
      say('june', 'I left the table. Benny was under the apron. {p}When I came up, the bell had rung and Victor was standing there.'),
      say('june', "He said if I told anyone, he'd say I rang it early myself. No more bell. No more league catering. {vulnerable}So I said I rang it on time."),
      say('ada', '{vulnerable}Eleven years I hated you for a bell you never rang.'),
      say('ada', 'It was easier than hating me. {p}I sent him out for round five. He could not tell me what day it was.'),
      say('soap', '{amused}Saturday. {p}I know that now.'),
      say('soap', 'I do not remember the end of round four. I remember the lights. And June sewing my sleeve back on with fishing line.'),
      { fn: () => Game.clue('soaptitle') },
      say('june', '{vulnerable}Ada.'),
      say('ada', '{vulnerable}I know.'),
      narr('Nobody says sorry. That comes later, over pie.'),
      say('ada', 'So. What do we do with it?'),
      { choice: [
        { t: 'Play it for the whole terminal before the title fight.', set: { tape: 'public' }, then: [say('okafor', '{amused}I will bring the deck. And an extension cord. A long one.')] },
        { t: 'Give it to Ada. It was her fighter.', set: { tape: 'ada' }, fn: () => Game.rel('ada', 2), then: [say('ada', '{vulnerable}...Thank you.')] },
        { t: 'Give it to June. It was her name.', set: { tape: 'june' }, fn: () => Game.rel('june', 2), then: [say('june', '{vulnerable}I am going to mail a copy to every paper on the coast.')] },
      ] },
      toWeek(5),
    ]);
  },
  night5() {
    const W = G.W, c = Game.c(), opp = this.finalRival();
    const giveSatin = (c.rel.ada || 0) >= 3 && !Game.S.unlocks.marlowGold;
    Story.scene(this.walkout(5, [
      { caption: 'TITLE NIGHT', sub: 'THE LAST FIGHT IN THE FERRY TERMINAL' }, { wait: 2 }, { caption: null },
      ...(giveSatin ? [say('ada', 'Here.'), narr("Ada holds out her own satin jacket. Teal and gold. MARLOW '98 across the back."), say('ada', '{vulnerable}I gave one of these away once. {amused}Do not make me regret it twice.'), { fn: () => { Game.unlock('marlowGold', "Marlow '98 set"); Object.assign(Game.look(), OUTFIT_SETS.find(o => o.id === 'marlowgold').set); Game.saveAll(); } }] : []),
      { if: () => c.flags.broadcast === 'accept', then: [say('ada', 'What you said on TV. {p}Say something true tonight. With your hands.')] },
      { if: () => c.flags.tape === 'public', then: [narr('Before the walkouts, Okafor runs the tape on the big screen. The terminal goes silent for forty-three seconds. Then it gets louder than you have ever heard it.')] },
      ...(opp === 'kit' ? [say('soap', 'Navarro throws a heavy kick right after a jab. {amused}You taught her half of that.')] : [say('soap', 'Dorsey drops his hands when he gets tired, and lunges. Make him tired.')]),
      say('ada', () => Game.c().flags.firstReply === 'sleep' ? "Slept last night?" : 'Seen it full yet?'),
      say('player', () => Game.c().flags.firstReply === 'sleep' ? 'Not a wink.' : 'About to.'),
      say('ada', '{amused}Good. Go.'),
    ], opp, 'title', 'Ch.5 Title Fight', 5));
  },
  post5(res) {
    const W = G.W, c = Game.c(), opp = this.finalRival(), t = c.flags.tape || 'ada';
    c.flags.champ = !!res.win; Game.saveAll();
    const truth = t === 'public' ? 'By Monday the commission re-scores Rook vs Dorsey. The record book changes one line: ROOK, TKO, ROUND 4.' : t === 'ada' ? 'Ada drives the tape to the commission herself. She does not tell anyone until the record book changes: ROOK, TKO, ROUND 4.' : 'June mails a copy to every paper on the coast, then opens the diner at six like nothing happened. The record book changes: ROOK, TKO, ROUND 4.';
    Story.scene([
      { bg: 'cage', st: { venue: 'title', cam: 20 }, music: res.win ? 'credits' : 'tension', amb: ['crowd'], actors: { player: { x: Math.round(W * .42), pose: res.win ? 'win_' + (Game.look().victory || 'arms') : 'kneel' }, ada: { x: Math.round(W * .22) } } },
      ...(res.win ? [
        narr('The belt is heavier than it looks. Everything is.'),
        say('ada', '{vulnerable}...'),
        say('ada', '{amused}Well. {p}It stuck.'),
        ...(opp === 'kit' ? [{ actor: { kit: { x: Math.round(W * .66), face: -1 } } }, say('kit', '{amused}Next year. Rematch. {vulnerable}And I am keeping the boat either way.')] : [{ actor: { kit: { x: Math.round(W * .66), face: -1 } } }, say('kit', '{amused}CHAMP! {vulnerable}I bought half the boat anyway. Tomas owns the engine.')]),
      ] : [
        narr('The decision goes the other way. You hear it from very far off, like weather.'),
        say('ada', 'You lost a fight. {amused}We won the night back.'),
        ...(opp === 'kit' ? [{ actor: { kit: { x: Math.round(W * .66), face: -1 } } }, say('kit', '{vulnerable}Hey. {amused}Rematch. Next year. Bring my gloves.')] : [{ actor: { kit: { x: Math.round(W * .66), face: -1 } } }, say('kit', 'He got lucky. {amused}I am going to tell everyone he got lucky.')]),
      ]),
      narr(truth),
      { actor: { victor: { x: W - 40, face: -1 } } },
      say('victor', '{vulnerable}I kept the building open. The league would have died that night.'),
      say('victor', 'I kept the cards because I could not throw them out.'),
      narr('He resigns on Tuesday. The new owners keep the name: Coast Fighting League.'),
      // the booth
      { bg: 'diner', st: { photo: c.flags.broadcast === 'challenge' }, music: 'town', amb: ['rain', 'diner'], actors: { player: { x: Math.round(W * .3) }, june: { x: Math.round(W * .45), face: -1 }, ada: { x: Math.round(W * .66), face: -1, pose: 'sit' }, soap: { x: Math.round(W * .76), face: -1, pose: 'sit' } } },
      narr('That night, the empty booth is full.'),
      say('june', '{amused}Pie. Not a question.'),
      say('soap', 'This one is from the Harbor Grand. {amused}For you. Lemon.'),
      say('ada', '{amused}It is fine pie.'),
      say('june', '{angry}It is the best pie on the coast.'),
      // callback to the first morning
      { bg: 'gym', st: { bulb: 'dead', shutter: 0, chapter: 5, ladder: true }, music: null, amb: ['rain'], actors: { player: { x: W - 84, y: FLOOR_Y - 46, face: -1, pose: reach(), breathe: false }, ada: { x: Math.round(W * .52), pose: 'sit', face: -1 } } },
      { caption: '5:42 A.M.', sub: 'ONE YEAR LATER' }, { wait: 2.4 }, { caption: null },
      narr('Rain taps a bucket in the corner. The bulb over the practice cage has died again.'),
      { sfx: 'door' }, { actor: { kid: { x: -24, robe: true } } }, { move: 'kid', x: Math.round(W * .4), speed: 34, waitMove: true },
      say('player', "You're early."),
      say('kid', () => Game.c().flags.firstReply === 'empty' ? 'Wanted to see the place empty.' : "Couldn't sleep."),
      say('ada', '{amused}Ha.'),
      narr('You twist the new bulb in like you are tightening a bolt on a boat.'),
      { st: { bulb: 'flicker' } }, { wait: .7 }, { st: { bulb: 'lit' }, sfx: 'chime' },
      narr('Warm light drops over the cage.'),
      say('player', 'Gloves are on the bench.'),
      { sfx: 'shutter' }, { music: 'title' }, { tween: 'shutter', to: 1, dur: 3.4 }, { logo: true }, { wait: 3.2 },
      { go: () => Story.go('credits') },
    ]);
  },
};

// ---------------------------------------------------------------------------
// After the ending: two short chapters. Each one is a walkout, one hard bout and one outfit.
// Both rivals remember a choice you made: Kit (helping her train) or Jett (the tape), then Moreno (the broadcast).
// ---------------------------------------------------------------------------
Object.assign(Chapters, {
  wasChamp() { const c = Game.c(); if (c.flags.champ != null) return !!c.flags.champ; const r = Game.S.journal.results.find(x => x.label === 'Ch.5 Title Fight'); return r ? !!r.win : true; },
  defenseRival() { const fin = this.finalRival(); return this.wasChamp() ? (fin === 'kit' ? 'jett' : 'kit') : fin; },
  oppMemory(opp, champ) {
    const c = Game.c(), f = c.flags;
    if (opp === 'kit') return [
      ...(f.helpedKit ? [say('kit', champ ? "{amused}You helped me get ready for Jett. Then you took the belt off me in front of the whole terminal." : '{amused}Last year I beat you in the terminal. {p}You taught me half of what I hit you with.')]
        : [say('kit', "You told me you had to focus on your own fight. {p}So I focused on mine. For a whole year."), say('kit', '{amused}I am not mad. {angry}I am a little mad.')]),
      ...(f.kitGloves ? [say('kit', '{amused}Bring my red gloves. I want them back when I win.')] : []),
    ];
    const t = f.tape || 'ada';
    return [
      say('jett', t === 'public' ? 'You played that tape on the big screen. My father was in the third row.' : t === 'june' ? 'June Pell mailed that tape to every paper on the coast. {p}My father reads all of them.' : 'Marlow drove that tape to the commission herself. {p}You handed it to her.'),
      say('jett', champ ? "{angry}He hasn't left the house since. I have. I'm coming for the only thing he ever won that still counts." : '{amused}I beat you anyway. Record book or not. {neutral}Now I defend it against you.'),
    ];
  },
  intro6() {
    const W = G.W, c = Game.c(), champ = this.wasChamp(), opp = this.defenseRival();
    Story.scene([
      { bg: 'gym', st: { bulb: 'lit', chapter: 5, ladder: false }, music: 'town', amb: ['rain'], actors: { player: { x: Math.round(W * .38) }, ada: { x: Math.round(W * .6), face: -1 }, soap: { x: Math.round(W * .78), face: -1 } } },
      { caption: 'ONE YEAR LATER', sub: "MARLOW'S GYM  -  GREYHAVEN" }, { wait: 1.8 }, { caption: null },
      narr(champ ? 'The belt hangs under the leak. Ada has moved the bucket another six inches.' : 'The bucket is right where it has always been. The belt lives somewhere else this year.'),
      say('ada', champ ? 'The new owners want a defense. First card in the new arena, across the harbor.' : 'The champion has to defend. {p}The new owners picked you.'),
      say('ada', opp === 'kit' ? 'Kit Navarro.' : 'Jett Dorsey.'),
      { actor: { [opp]: { x: W + 20, face: -1 } } }, { move: opp, x: Math.round(W * .2), speed: 60, waitMove: true }, { actor: { [opp]: { face: 1 } } },
      ...this.oppMemory(opp, champ),
      { actor: { [opp]: null } },
      say('soap', 'One more thing. Teddy Rook had a finish nobody ever saw. {p}Because nobody saw round four.'),
      say('soap', 'Catch the kick. Let them hop once. Then put them through the floor. {amused}We called it Last Ferry.'),
      narr('SIGNATURE FINISHES: LAST FERRY, BREAKWATER and NIGHT SIGNAL work in any fight. How to earn each one is in the journal under MOVES.'),
      { fn: () => Game.rivalry(opp === 'kit' ? 'Kit Navarro came to the gym to ask for the title fight herself.' : 'Jett Dorsey came to the gym to talk about the tape.') },
      { go: () => Story.go('fight:6') },
    ]);
  },
  night6() {
    const W = G.W, c = Game.c(), champ = this.wasChamp(), opp = this.defenseRival();
    Story.scene([
      { bg: 'corridor', st: { door: 0, cleared: true }, music: null, amb: ['crowd', 'buzz'], muffle: true, actors: { player: { x: W - 104, robe: true }, ada: { x: W - 150, face: 1 }, soap: { x: W - 182, face: 1 } } },
      { caption: champ ? 'FIRST DEFENSE' : 'TITLE FIGHT', sub: 'THE NEW ARENA, ACROSS THE HARBOR' }, { wait: 1.8 }, { caption: null },
      say('soap', champ ? 'I carry the belt in. You carry it out. {amused}That is the deal.' : 'Same tape as last year. {amused}Different soap. Harbor Grand.'),
      { if: () => opp === 'kit' && c.flags.kitGloves, then: [narr("Kit's red loaners are in your bag. You are giving them back tonight, one way or the other.")] },
      ...(opp === 'kit' ? [say('ada', 'Navarro throws a heavy kick off her jab. {p}When she is hurt she kicks more. Catch one.')] : [say('ada', 'Dorsey drops his hands and lunges when he is tired. {p}Kick the leg early. Make him tired.')]),
      say('ada', 'They know you now. {amused}Show them something new.'),
      { sfx: 'latch' }, narr('Someone on the other side lifts the latch.'),
      { tween: 'door', to: 1, dur: 1.6 },
      narr('White light. A new building that does not leak. Yet.'),
      { muffle: false, sfx: 'cheer' },
      { bg: 'cage', st: { venue: 'defense', cam: 20 }, actors: { player: { x: 24, robe: true } } },
      { walk: { from: 24, to: W - 70, hint: 'WALK TO THE CAGE  →' } },
      { sfx: 'announcer' },
      { go: () => Story.fight({ rival: opp + '2', venue: 'defense', rounds: 5, label: 'Ch.6 First Defense', after: res => Chapters.result(6, res) }) },
    ]);
  },
  post6(res) {
    const W = G.W, c = Game.c(), champ = this.wasChamp(), opp = this.defenseRival();
    c.flags.defended = !!res.win; Game.saveAll();
    const sig = res.sig ? (SIGS[res.sig] || SECRETS[res.sig] || { n: res.finName }).n : null;
    Story.scene([
      { bg: 'cage', st: { venue: 'defense', cam: 20 }, music: res.win ? 'credits' : 'tension', amb: ['crowd'], actors: { player: { x: Math.round(W * .4), pose: res.win ? 'win_' + (Game.look().victory || 'arms') : 'kneel' }, ada: { x: Math.round(W * .2) }, [opp]: { x: Math.round(W * .66), face: -1, pose: res.win ? 'sit' : 'stand' } } },
      ...(sig === 'LAST FERRY' ? [narr('In the corner, Soap is very still. Then he laughs, once, like something came loose.')] : []),
      ...(res.win ? [narr(champ ? 'Still champion. The belt goes back under the leak.' : 'The belt changes hands. Soap carries it out, like he said he would.')] : [narr(champ ? 'The belt goes home with someone else. It sounds very far off.' : 'Not this year. It sounds very far off.')]),
      ...(opp === 'kit' ? [
        res.win ? say('kit', '{amused}Okay. OKAY. {vulnerable}Next year I am bringing Tomas to your corner to fix whatever you are.') : say('kit', '{amused}Told you I was a little mad.'),
        ...(c.flags.kitGloves ? [narr('You hand back the red loaners. Kit looks at them for a long time, then hands them right back.'), say('kit', '{vulnerable}Dad would want them used.')] : []),
      ] : [
        res.win ? say('jett', '{vulnerable}...My father said you would do that. He watches all your fights. {p}He just will not admit it.') : say('jett', '{amused}Tell Rook I said hello. {neutral}I mean it. Tell him.'),
      ]),
      narr('Back in the locker room, Soap lays something on the bench. Black satin, a gold plate stitched over the heart.'),
      say('soap', '{amused}Hotel curtain. Lining. {p}Do not ask which hotel.'),
      { fn: () => Game.unlock('defenseSet', 'Defense Night set') },
      narr('Lasting change: the Defense Night set is in your wardrobe.'),
      { go: () => Story.go('card:7') },
    ]);
  },
  // ================================================================ CH7 HOMETOWN
  intro7() {
    const W = G.W, c = Game.c(), b = c.flags.broadcast || 'walk';
    const r1 = Game.S.journal.results.find(x => x.label === 'Ch.1 Local Card'), won1 = r1 ? r1.win : true;
    Story.scene([
      { bg: 'diner', st: { photo: b === 'challenge' }, music: 'town', amb: ['rain', 'diner'], actors: { player: { x: Math.round(W * .3) }, june: { x: Math.round(W * .48), face: -1 }, moreno: { x: Math.round(W * .7), face: -1 } } },
      narr("Pell's Night Diner. A very large man is eating pie standing up, which June does not allow."),
      say('june', '{angry}Sit down, Dez.'),
      say('moreno', won1 ? 'You beat me in the old hall. Your first fight. {p}I have watched it forty times.' : 'I beat you in the old hall. Your first fight. {amused}You remember. I remember.'),
      ...(b === 'accept' ? [say('moreno', '{angry}Then you went on TV and said Rook hit late. My uncle was in the cheap seats that night.'), say('moreno', 'He said the lights never flickered. {p}Not once.')]
        : b === 'challenge' ? [say('moreno', '{amused}Then you stood there on live TV and asked Lane Cutter about the bell. My whole crew stood up in the bar.')]
          : [say('moreno', '{amused}Then you unclipped the mic and walked off Lane Cutter\'s set. The cannery still plays that clip at lunch.')]),
      { fn: () => Game.rivalry(b === 'accept' ? 'Dez Moreno has not forgotten what you said on TV.' : b === 'challenge' ? 'Dez Moreno still talks about you calling out Lane Cutter on air.' : 'Dez Moreno plays the clip of you walking off set at the cannery.') },
      say('moreno', 'Cannery fund night at the old hall. Whole town is paying. {p}I want the rematch. Hometown. No belts.'),
      say('june', 'I am catering. {amused}Pie is not free.'),
      { choice: [
        { t: 'You got it, Bucket.', set: { rematch: 'yes' }, then: [say('moreno', '{amused}Good. I got better. Ask anybody.')] },
        { t: 'Only if the pie is free.', set: { rematch: 'pie' }, fn: () => Game.rel('june', 1), then: [say('june', '{angry}...'), say('june', '{amused}One slice.')] },
      ] },
      { go: () => Story.go('fight:7') },
    ]);
  },
  night7() {
    const W = G.W, c = Game.c(), b = c.flags.broadcast || 'walk';
    Story.scene([
      { bg: 'diner', st: { photo: b === 'challenge' }, music: null, amb: ['rain', 'crowd'], actors: { bert: { x: Math.round(W * .3), face: -1 }, okafor: { x: Math.round(W * .46), face: -1 }, kit: { x: Math.round(W * .62), face: -1 }, ines: { x: Math.round(W * .78), face: -1 } } },
      { caption: 'HOMETOWN NIGHT', sub: 'CANNERY FUND CARD  -  THE OLD HALL' }, { wait: 1.8 }, { caption: null },
      narr('No corridor tonight. The whole town waits in the diner, and you walk out through the middle of it.'),
      { walk: { from: 24, to: W - 50, hint: 'WALK OUT THROUGH THE DINER  →' } },
      say('bert', 'Rain since 1987. {amused}Still logging it.'),
      say('okafor', 'Everything here has had one life already. {p}Go give it another.'),
      say('kit', c.flags.defended ? '{amused}Champ walks out through a diner. Only in Greyhaven.' : '{amused}Win this one for the cannery. Then we spar. Loser buys pie.'),
      { bg: 'cage', st: { venue: 'hometown', cam: 20 }, music: null, amb: ['crowd'], actors: { player: { x: Math.round(W * .4), robe: true }, ada: { x: Math.round(W * .2) }, moreno: { x: Math.round(W * .7), face: -1, robe: true } } },
      { sfx: 'cheer' },
      narr('Moreno walks out carrying a dented fire bucket. The hall goes quiet. Then everybody stomps the bleachers.'),
      say('ada', 'Same hall as your first fight. {amused}The bulb over the left corner is still out.'),
      say('soap', 'He answers two hits with a heavy now. {p}He learned that from losing. Do not stand there after the second one.'),
      { sfx: 'announcer' },
      { go: () => Story.fight({ rival: 'moreno2', venue: 'hometown', rounds: 3, label: 'Ch.7 Hometown', after: res => Chapters.result(7, res) }) },
    ]);
  },
  post7(res) {
    const W = G.W, c = Game.c(), b = c.flags.broadcast || 'walk';
    const r1 = Game.S.journal.results.find(x => x.label === 'Ch.1 Local Card'), won1 = r1 ? r1.win : true;
    Story.scene([
      { bg: 'cage', st: { venue: 'hometown', cam: 20 }, music: res.win ? 'credits' : 'town', amb: ['crowd'], actors: { player: { x: Math.round(W * .42), pose: res.win ? 'win_' + (Game.look().victory || 'arms') : 'stand' }, moreno: { x: Math.round(W * .62), face: -1 } } },
      won1 && res.win ? say('moreno', '{amused}Two and oh. {p}Forty-one times. I am going to watch this one forty-one times.') : !won1 && !res.win ? say('moreno', '{amused}Two and oh. Next year bring the whole gym.') : say('moreno', '{amused}One and one. {p}That is how it should be in a hometown.'),
      say('moreno', b === 'accept' ? '{vulnerable}You said something true tonight. With your hands. Ada told me to tell you that.' : b === 'challenge' ? '{amused}Lane Cutter is in the third row. He paid for his ticket. I checked.' : '{amused}Do not walk off yet. I have something for you.'),
      narr('Moreno holds out a coat. Heavy canvas, cannery red, the reflective stripes gone dull. He wore it the night of the fire.'),
      say('moreno', 'I carried water in this. {p}Your turn to carry something.'),
      { fn: () => Game.unlock('bucketSet', 'Bucket Brigade set') },
      narr('Lasting change: the Bucket Brigade set is in your wardrobe. The cannery fund is full by midnight.'),
      { bg: 'diner', st: { photo: b === 'challenge' }, music: 'town', amb: ['rain', 'diner'], actors: { player: { x: Math.round(W * .3) }, june: { x: Math.round(W * .45), face: -1 }, ada: { x: Math.round(W * .64), face: -1, pose: 'sit' }, soap: { x: Math.round(W * .74), face: -1, pose: 'sit' }, moreno: { x: Math.round(W * .86), face: -1, pose: 'sit' } } },
      narr('The booth is full again. It needs to be a bigger booth.'),
      say('june', '{amused}Pie. Not a question.'),
      say('soap', '{amused}Harbor Grand. Lemon.'),
      say('ada', () => Game.c().flags.firstReply === 'sleep' ? '{amused}Sleep tonight. That is an order.' : '{amused}Full house. {p}You like it full now?'),
      say('player', () => Game.c().flags.firstReply === 'sleep' ? 'Maybe.' : 'I like it full.'),
      { wait: 1 },
      { go: () => Story.go('credits:7') },
    ]);
  },
});

// ---------------------------------------------------------------------------
// Town: who's around, what they say, and what changes over the season
// ---------------------------------------------------------------------------
const Town = {
  optLoc: { 1: 'gym', 2: 'diner', 3: 'terminal', 4: 'gym', 5: 'diner' },
  hasStar(loc, n) { return this.optLoc[n] === loc && !Game.c().flags['opt' + n]; },
  arrive(loc, n) {
    const c = Game.c(), L = Game.look();
    if (loc === 'diner' && L.robe === 'ferry' && !Game.S.journal.clues.sleeve) {
      return [
        { actors: { june: { x: Math.round(G.W * .5), face: -1 }, player: { x: 46 + G.safe.l, robe: true } } },
        say('june', '{vulnerable}Where did you get that jacket.'),
        say('june', 'That sleeve. {p}I sewed that sleeve.'),
        say('june', "Teddy Rook tore it on the cage door after round four. I did it in ninety seconds with fishing line. {amused}Crooked. Look at it."),
        { fn: () => { Game.clue('sleeve'); Game.rel('june', 1); } },
      ];
    }
    return null;
  },
  hotspots(loc, n) {
    const c = Game.c(), out = [];
    if (loc === 'gym' && Game.S.journal.posters.rookdorsey) out.push({ x: 142 / G.W, y: 122, talk: () => [narr('ROOK v DORSEY, framed. The challenger in the photo is bald, with a mustache, and a mean left hand.'), say('ada', '{neutral}Leave that one where it is.'), { fn: () => Game.clue('framed') }] });
    if (loc === 'diner') out.push({ x: (Math.round(G.W * .62) + 92) / G.W, y: 112, talk: () => [narr('A booth with a little hand-lettered card: RESERVED.'), say('june', 'Leave that one, hon. {p}Fight nights I keep it empty.'), { fn: () => Game.clue('booth') }] });
    if (loc === 'corridor' && n >= 2) out.push({ x: 161 / G.W, y: 76, talk: () => [narr("The breaker panel. A hand-painted sign: NO OUTAGES SINCE THE '09 STORM."), narr('The broadcast said the power failed on title night.'), { fn: () => Game.clue('breaker') }] });
    return out;
  },
  npcs(loc, n) {
    const c = Game.c(), f = c.flags, W = G.W;
    const opt = (k, steps) => [...steps, { fn: () => { c.flags['opt' + k] = true; Game.saveAll(); } }];
    const list = [];
    const add = (id, x, talk, o = {}) => list.push(Object.assign({ id, x, talk, face: -1 }, o));
    if (loc === 'gym') {
      add('ada', .58, () => n === 4 && !f.opt4 ? opt(4, [
        { st: { night: true } },
        narr('Late. Ada is alone in the gym, rewrapping a pair of very old hand wraps.'),
        say('ada', 'Teddy Rook was the first kid through that door. 1998. Skinny. Mean left hand.'),
        say('ada', '{vulnerable}Between four and five he could not tell me what day it was. Said Tuesday.'),
        say('ada', 'I sent him out anyway. Title on the line. {p}He lost. He never fought again.'),
        say('ada', 'He tapes hands for a living now. You know him. {amused}He steals soap.'),
        { fn: () => { Game.clue('soaptitle'); Game.rel('ada', 1); if ((c.rel.ada || 0) >= 3) Game.unlock('marlowGold', "Marlow '98 set"); } },
      ]) : [
        say('ada', ({ 1: "Kit has good feet. Watch her feet, not her hands.", 2: "Grady tugs that waistband because he's comfortable. Don't laugh. Comfortable is dangerous.", 3: 'Lane Cutter is going to want a soundbite. Give him a boring one.', 4: f.broadcast === 'accept' ? '{angry}I heard what you said on television. {p}Train.' : f.broadcast === 'challenge' ? '{amused}Victor fined you. I framed the letter.' : '{amused}Walking out on Lane. Teddy used to do that to reporters.', 5: "Last week. Eat. Sleep. Don't read anything about yourself." })[n] || 'Again.'),
        say('ada', ({ 1: 'That leak has been there since 1998. I named it.', 2: 'Two jabs and something else. Never three of the same.', 3: 'Bram is the nicest man in the league. Hit him anyway.', 4: 'Sora will try to take you down when you sit behind your guard. Keep your hands busy.', 5: () => `${Game.c().flags.firstReply === 'sleep' ? "Still not sleeping?" : 'Still like it empty?'} {amused}Me neither.` })[n] || 'Again.'),
      ], { star: n === 4 && !f.opt4 });
      if (n >= 1) add('soap', .76, () => n === 1 && !f.opt1 ? opt(1, [
        { st: { night: true } },
        narr('After hours. Soap is sorting tiny hotel soaps into a tackle box by color.'),
        say('soap', 'Harbor Grand. Seaview Inn. {amused}The Lighthouse Motor Lodge. That one is basically a rock.'),
        say('soap', 'The league used to put us in nice places. {p}Before.'),
        say('soap', 'Here. Rope, off my old shorts. We were a ferry town. Everybody had rope.'),
        { fn: () => { Game.unlock('soapRope', 'Rope waistband'); Game.rel('soap', 1); } },
        narr('He ties it to your waistband himself, with a knot you will never be able to undo.'),
      ]) : [say('soap', ({ 1: 'Ice, then heat, then ice. {amused}Then soup.', 2: 'Bring me a soap if you travel. Any kind. {amused}No pressure.', 3: "Lane used to call me 'Tidewater.' {p}Long time ago.", 4: 'Kit asked me to wrap her hands for the title fight. {amused}I said yes before she finished asking.', 5: "Whatever happens, I'm in your corner. With the good tape." })[n] || 'Morning.')], { star: n === 1 && !f.opt1 });
      if (n >= 1 && n <= 4) add('kit', .32, () => [say('kit', ({ 1: "Hit the bag on the left. The right one is full of sand and regret.", 2: 'Grady tugs his waistband before every round. It is a whole thing.', 3: '{amused}My TV debut is the same night as yours. Try not to be better than me.', 4: f.helpedKit ? '{amused}Again tomorrow? Same time? Bring the mean version of you.' : 'Busy. {p}Title shot. Sorry.' })[n])], { face: 1 });
    }
    if (loc === 'diner') {
      add('june', .5, () => n === 2 && !f.opt2 ? opt(2, [
        narr('Closing time. June wipes the same table three times.'),
        say('june', 'Fight nights I keep that booth empty. {p}Habit.'),
        say('player', 'For who?'),
        say('june', '{vulnerable}For a corner that never came back in.'),
        say('june', 'Ada and her boy used to sit there after every fight. Win or lose. {amused}He ate pie like it owed him money.'),
        { fn: () => { Game.clue('booth'); Game.rel('june', 1); } },
      ]) : n === 5 && !f.opt5 ? opt(5, [
        { actor: { ada: { x: Math.round(W * .7), face: -1, pose: 'sit' } } },
        narr('Ada Marlow is in the diner. In the booth.'),
        say('june', '{amused}Eleven years she has not ordered pie. Look at her.'),
        say('ada', 'It is fine pie.'),
        say('june', 'It is the best pie on the coast.'),
        say('ada', '{amused}It is fine pie.'),
        { fn: () => { Game.rel('ada', 1); Game.rel('june', 1); } },
      ]) : [say('june', ({ 1: 'First time? Coffee is free for fighters. {amused}Pie is not.', 2: 'You look thin. Sit.', 3: 'Lane Cutter eats here. {amused}Tips like a gull.', 4: f.broadcast === 'challenge' ? '{amused}Your picture is on my wall. Do not let it go to your head.' : f.broadcast === 'accept' ? '{vulnerable}I heard you on the TV. {p}It is alright. Everybody says it eventually.' : '{amused}Walked right off the set! Lane spilled his coffee on his good jacket.', 5: '{amused}Tonight I am not saving the booth.' })[n])], { star: (n === 2 && !f.opt2) || (n === 5 && !f.opt5) });
      add('bert', .2, () => [say('bert', ({ 1: 'Rain has been falling since 1987. I keep a log.', 2: 'Grady? I sold him his first boat. He sank it in a week.', 3: 'Forty-three seconds. I was in the cheap seats. {p}The lights never flickered. Not once.', 4: "Kit's dad, Rafa, ran the night ferry. Good man. {amused}Terrible singer.", 5: 'Whole town is going. I am bringing a thermos.' })[n] || 'Hm.')], { face: 1 });
      if (n >= 2) add('ines', .86, () => [say('ines', ({ 2: 'I worked the medical table on title night. Teddy asked me what day it was. {vulnerable}Said Tuesday. It was Saturday.', 3: 'Ice, not heat. Everybody gets that wrong.', 4: "Kit's brother Tomas fixed my radio for two dollars. {amused}He is twelve.", 5: "I'll be at the medical table. {amused}Don't make me work." })[n] || 'Hi.')]);
    }
    if (loc === 'terminal') {
      if (n <= 3) add('victor', .64, () => [say('victor', ({ 1: 'Victor Hale. I run the league. {amused}This building is my favorite thing in the world.', 2: "The Ferry Belt is a regional strap. {amused}But it's ours.", 3: 'Lane\'s special will do big numbers. {p}Be nice to him.' })[n])]);
      if (n === 2) add('grady', .44, () => [say('grady', "Every round since '04. {amused}It's elastic, not superstition."), say('grady', 'Ada still mad at June? {vulnerable}Eleven years. Some people hold a grudge like a belt.')], { pose: 'tug' });
      if (n === 3) add('kit', .5, () => !f.opt3 ? opt(3, [
        narr('The co-op dock behind the terminal. Kit is staring at a boat with a FOR SALE sign zip-tied to the rail.'),
        say('kit', "The Second Wind. Dad's. {p}The co-op took it when he passed. Back taxes."),
        say('kit', 'Tomas says he can fix the engine. He is twelve. {amused}He fixed the microwave with a fork.'),
        say('kit', 'Every purse I win goes in a coffee can. {vulnerable}It is a really big coffee can.'),
        { fn: () => { Game.rel('kit', 1); Game.rivalry('Kit showed you the Second Wind at the co-op dock.'); } },
      ]) : [say('kit', '{amused}Coffee can update: still big.')], { star: !f.opt3 });
      if (n === 3) add('lane', .8, () => [say('lane', '{amused}Have something ready to say after your fight, champ. The special airs live.')]);
      if (n >= 4) add('bram', .8, () => [say('bram', '...'), say('bram', '{amused}My mother says hello. She runs the ticket booth. {p}She says you need a bigger robe.')]);
      add('janitor', .26, () => [say('janitor', ({ 1: 'Mind the puddles. Roof leaks on the left side of the cage. Always has.', 2: 'Grady gave me his first belt poster. It is by the ticket window somewhere.', 3: "Lights went out that night? Nah. Never. {p}I'd know. I'm the one who'd have to fix them.", 4: "They're selling the building. Clearing the crew lockers soon.", 5: 'Last fight in here. {vulnerable}Forty years I mopped this floor.' })[n])], { face: 1 });
    }
    if (loc === 'shop') {
      add('okafor', .56, () => [say('okafor', ({ 1: 'Second Round Sports. Everything here has had one life already.', 2: 'Keep that photo somewhere dry.', 3: 'Lane Cutter came in once to buy every tape I had from title night. Paid cash. {p}I said no.', 4: "My brother Emeka crewed the ferry. He wore one of those club jackets. {vulnerable}He'd like that it gets used.", 5: 'The deck still works. {amused}Things in here usually do.' })[n]),
        ...(Game.S.unlocks.ferryJacket ? [] : [say('okafor', "That navy jacket? Greyhaven Ferry Club. Crew used to box on the car deck. One sleeve's a replacement. {p}Crooked. Twenty dollars.")])]);
    }
    if (loc === 'corridor') {
      if (n >= 2) add('soap', .5, () => [say('soap', ({ 2: 'I wrap hands back here. It is quiet. {p}Mostly.', 3: '{vulnerable}The bell back here is louder than out there. I never liked this hallway.', 4: 'Victor walks this hallway like he owns it. {p}He does, for another month.', 5: '{amused}They found my old shorts in a locker. Rope still on them.' })[n])]);
      if (n === 3) add('lane', .72, () => [say('lane', '{amused}Our special airs right after your fight. Have something ready.'), say('lane', '{neutral}I called that night live. {p}You do not get to call it twice.')]);
      if (n === 4) add('victor', .72, () => [say('victor', f.broadcast === 'accept' ? '{amused}My guy.' : '{angry}Not now.')]);
      if (n >= 5) add('janitor', .28, () => [say('janitor', 'Locker fourteen was empty, except for that tape. {vulnerable}Dinah would be glad.')], { face: 1 });
    }
    return list.map(o => Object.assign(o, { x: o.x }));
  },
};
