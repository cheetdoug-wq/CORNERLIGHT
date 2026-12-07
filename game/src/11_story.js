// ---------------------------------------------------------------------------
// Story engine: career stages, weekly schedule, town, activities, drills
// ---------------------------------------------------------------------------
const say = (who, t, e = 'neutral') => ({ say: who, t, e });
const narr = t => ({ say: 'narr', t });

const Story = {
  newCareer() {
    Game.S.career = Game.newCareerObj();
    if (Game.S.maxed) Game.maxCareer(Game.S.career);
    const L = Game.look(); L.robe = 'hoodie';
    LOG.length = 0; Game.saveAll(); this.go('prologue');
  },
  resume() {
    Audio_.unlock(); const st = Game.c().stage;
    if (st === 'done' || st === 'credits') return this.go('card:6');       // a finished save rolls straight into the new chapters
    if (st === 'complete') return G.go(new ChapterSelectScene());
    this.go(st);
  },
  set(stage) { const c = Game.c(); c.stage = stage; const m = /:(\d)/.exec(stage); if (m) c.chapter = +m[1]; if (c.chapter >= 6) Game.S.ext = true; Game.saveAll(); },
  go(stage) {
    this.set(stage);
    const [k, n] = stage.split(':'), N = +n;
    if (k === 'prologue') return Chapters.prologue();
    if (k === 'creator') return Chapters.creator();
    if (k === 'card') return G.go(new ChapterCardScene(N, () => this.go('intro:' + N)), { slow: true });
    if (k === 'intro') return Chapters.intro(N);
    if (k === 'week') return G.go(new HubScene(N));
    if (k === 'fight') return Chapters.fightNight(N);
    if (k === 'post') return Chapters.post(N, Game.c().lastResult || { win: true });
    if (k === 'finale') return Chapters.finale();
    if (k === 'credits') return G.go(new CreditsScene(N), { slow: true });
    G.go(new TitleScene());
  },
  fight(o) {
    const c = Game.c(), L = Game.look();
    const stats = Object.assign({}, c.stats); if (c.rested) stats.cardio += 2;
    G.go(new FightScene(Object.assign({ mode: 'story', playerLook: L, playerStyle: L.style, playerStats: stats, scouted: c.scouted[o.rival], cornerName: 'ada', rounds: 3 }, o, {
      onEnd: res => {
        if (!o.noRecord) { Game.record(res, o.label || ''); if (!o.exhibition && !o.spar) { if (res.win) c.wins++; else c.losses++; c.money += res.win ? 60 : 25; } }
        c.rested = false; Game.saveAll(); o.after(res);
      },
    })));
  },
  scene(steps, opt = {}) { G.go(new Cutscene(steps, opt)); },
};

// ------------------------------------------------------------------ Chapter card
class ChapterCardScene {
  constructor(n, then) { this.n = n; this.then = then; this.t = 0; BG.rollWeather(n * 31 + (Game.c().started || 0) % 89); }
  enter() { Audio_.play('tension'); Audio_.ambience(['rain']); Audio_.sfx('sting'); }
  update(dt) { this.t += dt; }
  draw(ctx) {
    const C = CHAPTERS[this.n], W = G.W;
    ctx.fillStyle = '#05060a'; ctx.fillRect(0, 0, W, G.H);
    const aw = Math.min(300, W - 60), ah = 96, ax = W / 2 - aw / 2, ay = 18;
    Gfx.rect(ctx, ax - 3, ay - 3, aw + 6, ah + 6, '#e8d9b0'); Gfx.rect(ctx, ax - 2, ay - 2, aw + 4, ah + 4, OUTL);
    drawChapterArt(ctx, this.n, ax, ay, aw, ah, G.t);
    const a = clamp(this.t * 1.5, 0, 1); ctx.globalAlpha = a;
    Font.draw(ctx, 'CHAPTER ' + this.n, W / 2, ay + ah + 10, '#e8b923', { align: 'center' });
    Font.draw(ctx, C.title, W / 2, ay + ah + 22, '#f4efe1', { align: 'center', scale: 2, outline: OUTL });
    Font.draw(ctx, C.sub, W / 2, ay + ah + 44, '#8a90a8', { align: 'center' });
    ctx.globalAlpha = 1;
    if (this.t > 1.2 && Math.floor(G.t * 2) % 2) Font.draw(ctx, 'TAP', W - 24 - G.safe.r, G.H - 14, '#6a7090');
    if (this.t > .8 && UI.anyTap()) this.then();
  }
}

// ------------------------------------------------------------------ Weekly hub
const LOCS = {
  gym: { n: "Marlow's Gym", x: .16, y: 96, bg: 'gym', amb: ['rain'] },
  diner: { n: "Pell's Night Diner", x: .40, y: 70, bg: 'diner', amb: ['rain', 'diner'] },
  terminal: { n: 'Ferry Terminal', x: .66, y: 104, bg: 'terminal', amb: ['harbor', 'rain'] },
  shop: { n: 'Second Round Sports', x: .30, y: 122, bg: 'shop', amb: ['rain'] },
  corridor: { n: 'Service Corridor', x: .84, y: 74, bg: 'corridor', amb: ['buzz', 'crowd'] },
};
class HubScene {
  constructor(n) { this.n = n; this.menu = null; const c = Game.c(); BG.rollWeather(n * 13 + (c.slots || 0) * 5 + (c.started || 0) % 97); }
  enter() { Audio_.play('town'); Audio_.ambience(['rain', 'harbor']); Audio_.muffle(false); }
  update(dt) { Audio_.ambTick(dt, ['harbor']); }
  useSlot(label) { const c = Game.c(); c.slots = (c.slots || 0) + 1; c.slotLog = c.slotLog || []; c.slotLog.push(label); Game.saveAll(); }
  slotsLeft() { return 2 - (Game.c().slots || 0); }
  back() { G.go(new HubScene(this.n)); }
  draw(ctx) {
    const W = G.W, s = G.safe, c = Game.c(), C = CHAPTERS[this.n];
    this.drawMap(ctx);
    // header
    Gfx.rect(ctx, 0, 0, W, 18 + s.t, 'rgba(5,6,10,.75)');
    Font.draw(ctx, `CH.${this.n}  ${C.title}`, 8 + s.l, 5 + s.t, '#e8b923');
    Font.draw(ctx, `$${c.money}   ${c.wins}-${c.losses}`, W - 8 - s.r, 5 + s.t, '#f4efe1', { align: 'right' });
    // schedule panel
    const px = W - 132 - s.r, py = 22, pw = 126;
    UI.panel(ctx, px, py, pw, G.H - py - 6 - s.b, 'rgba(20,18,30,.92)', '#e8d9b0');
    Font.draw(ctx, 'THIS WEEK', px + 6, py + 4, '#e8b923');
    const log = c.slotLog || [];
    for (let i = 0; i < 2; i++) { const done = i < (c.slots || 0); Gfx.rect(ctx, px + 6, py + 16 + i * 11, 7, 7, done ? '#e8b923' : '#2a3350'); Font.draw(ctx, done ? (log[i] || 'Done') : 'Day ' + (i + 1) + ' - free', px + 17, py + 16 + i * 11, done ? '#8a90a8' : '#f4efe1'); }
    const left = this.slotsLeft();
    let y = py + 42;
    const opp = this.n === 5 ? Chapters.finalRival() : C.rival;
    const acts = [
      ['TRAIN', () => G.go(new TrainScene(this))],
      ['SCOUT ' + CAST[RIVALS[opp].cast].name.split(' ')[0].toUpperCase(), () => Activities.scout(this, opp), c.scouted[opp] ? '★' : ''],
      ['EXHIBITION', () => Activities.exhibitionMenu(this)],
      ['RECOVER', () => Activities.recover(this)],
    ];
    for (const [lab, fn, tag] of acts) { if (UI.btn(ctx, px + 4, y, pw - 8, 15, lab + (tag ? ' ' + tag : ''), { disabled: left <= 0, color: '#1e2438' })) fn(); y += 17; }
    Font.draw(ctx, left > 0 ? 'Or tap the map.' : 'Days are done.', px + 6, y + 1, '#6a7090'); y += 12;
    if (UI.btn(ctx, px + 4, y, pw - 8, 20, 'FIGHT NIGHT ▶', { color: '#7a2a28', sel: left <= 0 })) {
      if (left > 0) G.go(new ConfirmScene('Skip the rest of the week and go to fight night now?', () => Story.go('fight:' + this.n), () => this.back(), 'FIGHT NIGHT', 'NOT YET'), { instant: true });
      else Story.go('fight:' + this.n);
    }
    // bottom left buttons
    const by = G.H - 22 - s.b;
    if (UI.btn(ctx, 6 + s.l, by, 62, 16, 'WARDROBE')) G.go(new WardrobeScene({ back: () => this.back() }));
    if (UI.btn(ctx, 72 + s.l, by, 56, 16, 'JOURNAL')) G.go(new JournalScene(() => this.back()));
    if (UI.btn(ctx, 132 + s.l, by, 48, 16, 'TITLE')) { Game.saveAll(); G.go(new TitleScene()); }
  }
  drawMap(ctx) {
    const W = G.W, s = G.safe, mw = W - 140 - s.r, c = Game.c();
    // Greyhaven from above, at dusk, in the rain
    Gfx.vgrad(ctx, 0, 0, W, G.H, '#1e2a40', '#0e1628', 6);
    Gfx.poly(ctx, [[0, 40], [mw * .5, 30], [mw, 50], [mw, 150], [mw * .7, 140], [mw * .45, 150], [0, 140]], '#2a3326');
    Gfx.poly(ctx, [[0, 48], [mw * .5, 38], [mw, 58], [mw, 144], [mw * .7, 134], [mw * .45, 144], [0, 134]], '#36412f');
    for (let i = 0; i < 9; i++) Gfx.rect(ctx, 10 + i * mw / 9, 52 + (i * 13) % 50, 10, 7, '#4a4a52');
    for (let i = 0; i < 6; i++) Gfx.rect(ctx, mw * .15 + i * mw / 7, 140, 4, 20, '#3a2e22');
    for (let i = 0; i < 14; i++) Gfx.rect(ctx, (i * 41 + G.t * 6) % W, 154 + (i % 4) * 6, 8, 1, '#2a3a6a');
    BG.rainDraw(ctx, 0, 0, mw, G.H, G.t, .3, 'rgba(150,170,220,.3)');
    Font.draw(ctx, 'GREYHAVEN', 10 + s.l, 24, '#c9c2b2');
    const left = this.slotsLeft();
    for (const [id, L] of Object.entries(LOCS)) {
      const x = Math.round(L.x * mw), y = L.y;
      const star = Town.hasStar(id, this.n);
      Gfx.rect(ctx, x - 9, y - 8, 18, 12, '#1a1626'); Gfx.rect(ctx, x - 8, y - 7, 16, 10, { gym: '#7a2a24', diner: '#b8433b', terminal: '#2c5fae', shop: '#5a3e2a', corridor: '#4a5248' }[id]);
      Gfx.rect(ctx, x - 3, y - 3, 6, 6, '#ffd88a');
      Font.draw(ctx, L.n, x, y + 6, '#f4efe1', { align: 'center', outline: OUTL });
      if (star) Font.draw(ctx, '★', x + 8, y - 14, Math.sin(G.t * 5) > 0 ? '#ffe27a' : '#e8b923', { outline: OUTL });
      if (left > 0 && UI.clicked(x - 26, y - 12, 52, 28)) { this.useSlot('Visited ' + L.n.split(' ')[0].replace("'s", '')); G.go(new TownScene(id, this.n, () => this.back())); }
    }
  }
}

// ------------------------------------------------------------------ Town (locations)
class TownScene {
  constructor(loc, n, back) { this.loc = loc; this.n = n; this.backFn = back; this.searchT = 0; this.view = null; this.shop = false; }
  enter() { const L = LOCS[this.loc]; Audio_.play(this.loc === 'corridor' ? 'tension' : 'town'); Audio_.ambience(L.amb); Audio_.muffle(this.loc === 'corridor'); if (!this.entered) { this.entered = true; const auto = Town.arrive(this.loc, this.n); if (auto) { this.run(auto); } } }
  exit() { Audio_.muffle(false); }
  update(dt) { this.searchT = Math.max(0, this.searchT - dt); Audio_.ambTick(dt, this.loc === 'gym' ? ['drip'] : this.loc === 'terminal' ? ['harbor'] : []); }
  run(steps) { const me = this; G.go(new Cutscene(steps, { onDone: () => G.go(me, { instant: true }), bg: LOCS[this.loc].bg, st: this.bgState() }), { instant: true }); }
  bgState() {
    const c = Game.c(), f = c.flags;
    return { bulb: 'lit', chapter: this.n, photo: f.broadcast === 'challenge', jacket: Game.S.unlocks.ferryJacket, cleared: this.n >= 5, crowd: false, ladder: false };
  }
  draw(ctx) {
    const W = G.W, s = G.safe, L = LOCS[this.loc];
    BG[L.bg].call(BG, ctx, G.t, this.bgState());
    if (this.view) return this.drawPoster(ctx);
    if (this.shop) return this.drawShop(ctx);
    const npcs = Town.npcs(this.loc, this.n);
    // NPCs (tap to talk)
    for (const npc of npcs) {
      const x = Math.round(npc.x * W);
      const pose = P({ hy: POSE.stand.hy + Math.sin(G.t * 2 + x) * .3 }, POSE[npc.pose || 'stand']);
      drawFighter(ctx, CAST[npc.id].look, pose, x, npc.y || FLOOR_Y, npc.face || -1, { robe: npc.robe });
      if (npc.star) Font.draw(ctx, '★', x, (npc.y || FLOOR_Y) - 74, Math.sin(G.t * 5) > 0 ? '#ffe27a' : '#e8b923', { align: 'center', outline: OUTL });
      else Font.draw(ctx, '...', x, (npc.y || FLOOR_Y) - 72, '#c9c2b2', { align: 'center', outline: OUTL });
      if (UI.clicked(x - 14, (npc.y || FLOOR_Y) - 70, 28, 72)) { Audio_.sfx('ui'); this.run(npc.talk()); return; }
    }
    // the player stands at the door
    drawFighter(ctx, Game.look(), P({ hy: 28.5 + Math.sin(G.t * 2) * .3 }, POSE.stand), 46 + s.l, FLOOR_Y, 1, { robe: true });
    // hotspots: clue objects
    for (const h of Town.hotspots(this.loc, this.n)) {
      const x = Math.round(h.x * W);
      if (Math.floor(G.t * 1.5) % 3 === 0) Gfx.px(ctx, x, h.y - 6, '#ffe27a');
      if (UI.clicked(x - 14, h.y - 14, 28, 28)) { this.run(h.talk()); return; }
    }
    // posters (revealed with SEARCH)
    for (const p of POSTERS) {
      if (p.loc !== this.loc || p.ch > this.n || Game.S.journal.posters[p.id]) continue;
      const x = Math.round(p.x * W), y = p.y;
      if (this.searchT > 0) { const a = Math.sin(G.t * 10) * .5 + .5; ctx.globalAlpha = a; for (let k = 0; k < 4; k++) { const ang = G.t * 3 + k * 1.57; Gfx.rect(ctx, x + Math.cos(ang) * 9, y + Math.sin(ang) * 9, 2, 2, '#ffe27a'); } ctx.globalAlpha = 1; }
      else if (Math.floor(G.t * 4 + x) % 23 === 0) Gfx.px(ctx, x, y, '#ffe27a');
      if (UI.clicked(x - 12, y - 12, 24, 24)) { Game.poster(p.id); Audio_.sfx('good'); this.view = p; if (p.id === 'crewcopy') Game.clue('iso'); if (p.id === 'rookdorsey') Game.clue('framed'); }
    }
    // header + buttons
    Gfx.rect(ctx, 0, 0, W, 16 + s.t, 'rgba(5,6,10,.7)');
    Font.draw(ctx, L.n.toUpperCase(), W / 2, 4 + s.t, '#e8b923', { align: 'center' });
    const by = G.H - 22 - s.b;
    if (UI.btn(ctx, W - 64 - s.r, by, 58, 16, 'LEAVE', { color: '#3a2e18' })) { this.backFn(); return; }
    if (UI.btn(ctx, W - 126 - s.r, by, 58, 16, 'SEARCH')) { this.searchT = 3; Audio_.sfx('chime'); const left = POSTERS.filter(p => p.loc === this.loc && p.ch <= this.n && !Game.S.journal.posters[p.id]).length; G.toast(left ? 'Something on the walls catches your eye...' : 'Nothing new here. Try another place or chapter.', 2.5); }
    if (this.loc === 'shop' && UI.btn(ctx, W - 188 - s.r, by, 58, 16, 'BUY GEAR', { color: '#2a3350' })) this.shop = true;
    Font.draw(ctx, 'Tap people to talk.', 8 + s.l, G.H - 16 - s.b, '#c9c2b2', { outline: OUTL });
    if (this.view) this.drawPoster(ctx);
    if (this.shop) this.drawShop(ctx);
  }
  drawPoster(ctx) {
    const p = this.view, W = G.W;
    ctx.fillStyle = 'rgba(5,6,10,.88)'; ctx.fillRect(0, 0, W, G.H);
    drawPosterArt(ctx, p, 20 + G.safe.l, 24, 90, 126);
    const tx = 124 + G.safe.l, tw = W - tx - 14 - G.safe.r; let y = 24;
    Font.draw(ctx, 'POSTER FOUND: ' + p.title, tx, y, '#e8b923'); y += 14;
    for (const [h, t] of [['WHO FOUGHT', p.who], ['WHAT THE TOWN REMEMBERS', p.mem], ['WHY SOMEBODY KEPT IT', p.kept]]) { Font.draw(ctx, h, tx, y, '#8a90a8'); y += 9; Font.wrap(t, tw).forEach(l => { Font.draw(ctx, l, tx, y, '#f4efe1'); y += 9; }); y += 4; }
    if (UI.btn(ctx, W - 90 - G.safe.r, G.H - 26 - G.safe.b, 80, 20, 'KEEP IT')) this.view = null;
  }
  drawShop(ctx) {
    const W = G.W, s = G.safe, c = Game.c();
    ctx.fillStyle = 'rgba(5,6,10,.9)'; ctx.fillRect(0, 0, W, G.H);
    UI.title(ctx, 'SECOND ROUND SPORTS  -  $' + c.money);
    const list = [];
    if (!Game.S.unlocks.ferryJacket) list.push({ n: 'Ferry Club jacket (crooked sleeve)', price: 20, buy: () => { Game.unlock('ferryJacket', 'Greyhaven Ferry Club set'); Game.rivalry('Bought the old Ferry Club jacket from Okafor.'); } });
    for (const cat of Object.keys(ITEMS)) for (const it of ITEMS[cat]) if (it.price && !Game.S.bought[cat + ':' + it.id]) list.push({ n: it.n + '  (' + cat.replace('shortsPat', 'shorts').replace('waist', 'waistband') + ')', price: it.price, buy: () => { Game.S.bought[cat + ':' + it.id] = true; Game.look()[cat] = it.id; } });
    let y = 26;
    list.slice(0, 7).forEach(it => {
      Font.draw(ctx, it.n, 20 + s.l, y + 5, '#f4efe1');
      if (UI.btn(ctx, W - 90 - s.r, y, 76, 16, '$' + it.price, { disabled: c.money < it.price, color: '#2a3350' })) { c.money -= it.price; it.buy(); Audio_.sfx('coin'); G.toast('Bought: ' + it.n.split('  (')[0]); Game.saveAll(); }
      y += 19;
    });
    if (!list.length) Font.draw(ctx, "Okafor: 'You've cleaned me out. Come back after the next shipment.'", W / 2, 60, '#c9c2b2', { align: 'center' });
    if (UI.back(ctx, 'DONE')) this.shop = false;
  }
}

// ------------------------------------------------------------------ Activities
const Activities = {
  scout(hub, rival) {
    const R = RIVALS[rival], name = CAST[R.cast].name;
    hub.useSlot('Scouted ' + name.split(' ')[0]);
    const habit = R.habit;
    const partner = defaultLook({ name: 'Sparring Partner', nick: 'Tape', skin: 4, hair: 'buzz', corner: 5, shortsPat: 'solid', gloves: 'taped' });
    const pstyle = { fenceCharge: 'pressure', thirdJab: 'pressure', jabKick: 'counter', answerBack: 'pressure', guardShoot: 'counter', tiredLunge: 'pressure', steady: 'pressure' }[habit];
    Story.scene([
      { bg: 'corridor', st: { door: 0 }, amb: ['buzz'], music: 'tension', actors: { soap: { x: G.W * .5, face: -1 }, player: { x: G.W * .3 } } },
      say('soap', `Old tape of ${name}. Grainy. {amused}Better than nothing.`),
      say('soap', 'Watch what they do, not what they throw. Everybody has a habit.'),
    ], { onDone: () => {
      const F = new FightScene({ mode: 'scout', scout: true, rival, playerLook: partner, playerStyle: pstyle, rounds: 1, roundLen: 22, skipIntro: true, venue: 'gym', noFinisher: true, music: 'tension',
        onEnd: () => G.go(new QuizScene(rival, hub)) });
      if (habit === 'tiredLunge') F.o.st = 30;
      if (habit === 'fenceCharge') { F.o.x = FENCE_R - 8; F.p.x = FENCE_R - 50; }
      F.p.ai.style = pstyle; if (habit === 'guardShoot') F.p.ai.D = Object.assign({}, DIFF[0], { aggro: .3 });
      G.go(F);
    } });
  },
  exhibitionMenu(hub) { G.go(new ExhibitionScene(hub)); },
  recover(hub) {
    hub.useSlot('Recovered');
    const c = Game.c(); c.rested = true; Game.saveAll();
    const n = hub.n;
    const scenes = {
      1: [{ bg: 'diner', st: {}, music: 'town', amb: ['rain', 'diner'], actors: { june: { x: G.W * .45, face: -1 }, player: { x: G.W * .3 } } }, say('june', 'Sit. You look like you got hit by a ferry.', 'amused'), say('june', 'Soup. Not a question.'), narr('The soup is mostly pepper. It works anyway.')],
      2: [{ bg: 'gym', st: { bulb: 'lit', night: true, chapter: 2, ladder: false }, music: 'town', amb: ['rain'], actors: { soap: { x: G.W * .55, face: -1, pose: 'sit' }, player: { x: G.W * .38, pose: 'sit' } } }, say('soap', 'Ice on the left hand. {p}Twenty on, twenty off.'), say('soap', '{amused}This one is from the Harbor Grand. Smells like a lemon that went to college.'), narr('He sets a tiny wrapped soap next to your ice. You keep it.')],
      3: [{ bg: 'terminal', st: { chapter: 3 }, music: 'town', amb: ['harbor'], actors: { kit: { x: G.W * .55, face: -1 }, player: { x: G.W * .4 } } }, say('kit', "I come here to watch the last boat leave. {amused}It's cheaper than therapy."), say('kit', "My dad ran the night ferry. You could set a clock by him. {vulnerable}People did."), narr('You watch the wake fold back into the dark. Neither of you talks for a while.')],
      4: [{ bg: 'diner', st: {}, music: 'town', amb: ['rain', 'diner'], actors: { june: { x: G.W * .45, face: -1 }, ines: { x: G.W * .7, face: -1 }, player: { x: G.W * .3 } } }, say('ines', 'Night shift nurse. Eat the greens, champ.', 'amused'), say('june', 'Ines patched up half this town. Listen to her.'), narr('You sleep nine hours for the first time in a month.')],
      5: [{ bg: 'gym', st: { bulb: 'lit', night: true, chapter: 5, ladder: false }, music: 'town', amb: ['rain'], actors: { ada: { x: G.W * .55, face: -1, pose: 'sit' }, player: { x: G.W * .38, pose: 'sit' } } }, say('ada', "Don't train tonight. Tonight you just sit in the gym and let it be quiet."), say('ada', '{vulnerable}I used to do this with him. Before the big one.')],
    };
    Story.scene([...(scenes[n] || scenes[1]), narr('Rested: you will recover stamina faster in your next fight.')], { onDone: () => G.go(new HubScene(n)) });
  },
};

class QuizScene {
  constructor(rival, hub) { this.rival = rival; this.hub = hub; const R = RIVALS[rival]; this.correct = R.habit; const others = Object.keys(HABITS).filter(h => h !== R.habit && h !== 'steady'); const opts = [R.habit, ...others.sort(() => Math.random() - .5).slice(0, 2)]; this.opts = opts.sort(() => Math.random() - .5); this.ans = null; }
  enter() { Audio_.play('tension'); }
  draw(ctx) {
    const W = G.W, s = G.safe, name = CAST[RIVALS[this.rival].cast].name;
    BG.corridor(ctx, G.t, {}); ctx.fillStyle = 'rgba(5,6,10,.8)'; ctx.fillRect(0, 0, W, G.H);
    ctx.drawImage(Portrait.get('soap', CAST.soap.look, this.ans ? (this.ans === this.correct ? 'amused' : 'neutral') : 'neutral'), 14 + s.l, 20);
    Font.draw(ctx, `SOAP: "So. What does ${name} do?"`, 62 + s.l, 26, '#f4efe1');
    this.opts.forEach((h, i) => {
      const y = 50 + i * 26, sel = this.ans === h, right = h === this.correct;
      const col = this.ans ? (right ? '#2f5d3f' : sel ? '#7a2a28' : '#1e2438') : '#1e2438';
      const bw = W - 80 - s.l - s.r, hit = UI.btn(ctx, 62 + s.l, y, bw, 22, '', { color: col }); UI._r[UI._r.length - 1].label = HABITS[h].txt;
      Font.wrap(HABITS[h].txt, bw - 10).slice(0, 2).forEach((l, k, a) => Font.draw(ctx, l, 67 + s.l, y + (a.length === 1 ? 8 : 3) + k * 9, '#f4efe1'));
      if (hit && !this.ans) {
        this.ans = h; const c = Game.c(); c.scouted[this.rival] = true; Game.saveAll();
        Audio_.sfx(right ? 'good' : 'bad');
      }
    });
    if (this.ans) {
      const right = this.ans === this.correct;
      Font.wrap(right ? "Soap: \"That's it. I'll call it from the corner when it's coming.\"" : `Soap: "Close. Watch again: ${HABITS[this.correct].txt}" I'll call it from the corner.`, W - 80).forEach((l, i) => Font.draw(ctx, l, 62 + s.l, 132 + i * 10, right ? '#9fffb0' : '#ffd2a0'));
      if (UI.btn(ctx, W - 100 - s.r, G.H - 24 - s.b, 90, 18, 'BACK TO WEEK')) G.go(new HubScene(this.hub.n));
    }
  }
}

class TrainScene {
  leave() { G.go(this.hub.toLadder ? new LadderScene() : this.hub.menu ? new TitleScene() : new HubScene(this.hub.n)); }
  quickTrain(k) { // one tap: train it, +1, done
    const c = Game.c();
    this.focus = k; this.quick = true; this.done = true; this.hits = 6; this.gain = 1; this.anim = 0;
    this.gain = Math.random() < .12 * Game.coachLv('ada') ? 2 : 1; // a well-paid Ada squeezes out extra
    c.stats[k] = Math.min(STAT_CAP, c.stats[k] + this.gain); if (!this.hub.menu) Game.rel('ada', 1); // Ada notices the work (same as a perfect session used to)
    Audio_.sfx('chime');
    this.hub.useSlot('Trained ' + { str: 'striking', kick: 'kicks', wres: 'wrestling', cardio: 'cardio' }[k]);
  }
  constructor(hub) { this.hub = hub; this.focus = null; this.reps = 0; this.hits = 0; this.pos = 0; this.dir = 1; this.flash = 0; this.done = false; this.zone = .5; this.zw = .32; this.pose = 0; }
  enter() { Audio_.play('town'); Audio_.ambience(['rain']); }
  update(dt) {
    if (this.done) { this.anim = (this.anim || 0) + dt; if (this.anim < 1.8) { const ph = this.anim % .45; if (ph < .2) { if (!this.hitOn) { this.hitOn = true; Audio_.sfx(this.focus === 'kick' ? 'heavy' : 'jab', .7); } this.pose = .2; } else this.hitOn = false; } return; }
    if (!this.focus) return;
    const sp = .7 + this.reps * .08;
    this.pos += this.dir * dt * sp; if (this.pos > 1) { this.pos = 1; this.dir = -1; } if (this.pos < 0) { this.pos = 0; this.dir = 1; }
    this.flash = Math.max(0, this.flash - dt); this.pose = Math.max(0, this.pose - dt);
  }
  draw(ctx) {
    const W = G.W, s = G.safe, c = Game.c();
    BG.gym(ctx, G.t, { bulb: 'lit', chapter: this.hub.n, ladder: false });
    const px = W * .38, ax = W * .38 + 40;
    const kind = this.focus;
    const pl = this.pose > 0 ? (kind === 'kick' ? POSE.kick : kind === 'wres' ? POSE.shoot : kind === 'cardio' ? POSE.jab : POSE.heavy) : POSE.guard;
    drawFighter(ctx, Game.look(), pl, px, FLOOR_Y, 1, {});
    drawFighter(ctx, CAST.ada.look, P({ gFx: 10, gFy: 50, gRx: 9, gRy: 42 }, POSE.stand), ax, FLOOR_Y, -1, {});
    Gfx.rect(ctx, ax - 14, FLOOR_Y - 54, 5, 7, '#c23b3b'); Gfx.rect(ctx, ax - 13, FLOOR_Y - 45, 5, 7, '#c23b3b');
    if (!this.focus) {
      ctx.fillStyle = 'rgba(5,6,10,.75)'; ctx.fillRect(0, 0, W, G.H);
      UI.title(ctx, 'TRAINING - TAP ONE TO TRAIN IT (+1)');
      Font.draw(ctx, '$' + c.money, W - 8 - s.r, 8 + s.t, '#9fffb0', { align: 'right' });
      const opts = [['str', 'STRIKING', 'Harder punches.'], ['kick', 'KICKING', 'Harder, cheaper kicks.'], ['wres', 'WRESTLING', 'Takedowns, sweeps, submissions.'], ['cardio', 'CARDIO', 'Faster stamina recovery.']];
      opts.forEach(([k, n, d], i) => {
        const y = 26 + i * 30, lvl = c.stats[k], full = lvl >= STAT_CAP, cost = 40 + 30 * lvl;
        if (UI.btn(ctx, 24 + s.l, y, 96, 24, full ? n + ' MAX' : n, { disabled: full })) this.quickTrain(k);
        for (let j = 0; j < STAT_CAP; j++) Gfx.rect(ctx, 126 + s.l + j * 6, y + 2, 5, 8, j < lvl ? (j >= 5 ? '#ff9a4a' : '#f2c14e') : '#2a3350');
        Font.draw(ctx, d, 126 + s.l, y + 14, '#c9c2b2');
        // pro session: costs money, +2, never uses up a day of the week
        if (UI.btn(ctx, W - 84 - s.r, y, 72, 24, full ? 'PRO' : 'PRO $' + cost, { disabled: full, color: '#3a2e18' })) {
          if (Game.spend(cost)) { this.focus = k; this.quick = true; this.pro = true; this.done = true; this.hits = 6; this.gain = Math.min(2, STAT_CAP - lvl); this.anim = 0; c.stats[k] = Math.min(STAT_CAP, lvl + 2); Audio_.sfx('chime'); Game.saveAll(); }
        }
      });
      Font.draw(ctx, 'PRO = paid private session: +2 and it does not use up your day.', W / 2, 146, '#8a90a8', { align: 'center' });
      if (UI.back(ctx, this.hub.menu ? 'BACK' : 'CANCEL')) this.leave();
      return;
    }
    if (!this.done) {
    // timing bar
    const bx = 50 + s.l, bw = W - 100 - s.l - s.r, by = 34;
    UI.panel(ctx, bx, by, bw, 14, '#141826', '#3b4466');
    Gfx.rect(ctx, bx + (this.zone - this.zw / 2) * bw, by + 1, this.zw * bw, 12, this.flash > 0 ? '#9fffb0' : '#2f7d4f');
    Gfx.rect(ctx, bx + this.pos * bw - 1, by - 3, 3, 20, '#f2c14e');
    Font.draw(ctx, `REP ${Math.min(this.reps + 1, 6)}/6   CLEAN ${this.hits}`, W / 2, by + 20, '#f4efe1', { align: 'center', outline: OUTL });
    Font.draw(ctx, 'Tap anywhere when the marker is in the green.', W / 2, 18, '#c9c2b2', { align: 'center', outline: OUTL });
    }
    if (this.done) {
      const up = this.gain > 0;
      ctx.fillStyle = 'rgba(5,6,10,.7)'; ctx.fillRect(0, 60, W, 60);
      Font.draw(ctx, up ? `${{ str: 'STRIKING', kick: 'KICKING', wres: 'WRESTLING', cardio: 'CARDIO' }[this.focus]} +${this.gain}` : 'NO GAIN TODAY', W / 2, 70, up ? '#9fffb0' : '#ff9a8a', { align: 'center', scale: 2 });
      Font.draw(ctx, this.pro ? 'Ada: "Private session. Worth every dollar."' : this.quick && this.gain > 1 ? 'Ada: "Extra rounds today. You earned it."' : this.quick ? 'Ada: "Good session. Same time Thursday."' : up ? (this.hits === 6 ? 'Ada: "Clean. All six. Don\'t let it go to your head."' : 'Ada: "Better. Again Thursday."') : 'Ada: "Tired hands. Rest and come back."', W / 2, 92, '#f4efe1', { align: 'center' });
      if (UI.btn(ctx, W / 2 - 50, 140, 100, 20, this.hub.menu || this.pro ? 'TRAIN AGAIN' : 'BACK TO WEEK')) { if (this.hub.menu || this.pro) G.go(new TrainScene(this.hub), { instant: true }); else this.leave(); }
      if (this.pro && !this.hub.menu && UI.btn(ctx, W / 2 - 50, 162, 100, 14, 'BACK TO WEEK')) this.leave();
      if (this.hub.menu && UI.btn(ctx, W / 2 - 50, 162, 100, 14, this.hub.toLadder ? 'BACK TO LADDER' : 'MAIN MENU')) this.leave();
      return;
    }
    if (UI.anyTap()) {
      const ok = Math.abs(this.pos - this.zone) <= this.zw / 2;
      this.reps++; if (ok) { this.hits++; this.flash = .25; this.pose = .3; Audio_.sfx(this.focus === 'kick' ? 'heavy' : 'jab'); } else Audio_.sfx('whiff');
      this.zone = rnd(.25, .75); this.zw = Math.max(.22, .32 - this.reps * .02);
      if (this.reps >= 6) {
        this.done = true;
        const c = Game.c();
        this.gain = this.hits >= 5 ? 2 : this.hits >= 2 ? 1 : 0;
        c.stats[this.focus] = Math.min(STAT_CAP, c.stats[this.focus] + this.gain);
        if (this.hits === 6) Game.rel('ada', 1);
        this.hub.useSlot('Trained ' + { str: 'striking', kick: 'kicks', wres: 'wrestling', cardio: 'cardio' }[this.focus]);
      }
    }
  }
}

class ExhibitionScene {
  constructor(hub) { this.hub = hub; const met = { 1: ['moreno', 'kit'], 2: ['moreno', 'kit', 'grady'], 3: ['moreno', 'kit', 'grady', 'bram'], 4: ['moreno', 'grady', 'bram', 'sora', 'jett'], 5: ['moreno', 'grady', 'bram', 'sora'] }[hub.n] || ['moreno']; const main = hub.n === 5 ? Chapters.finalRival() : CHAPTERS[hub.n].rival; this.list = met.filter(r => r !== main); }
  draw(ctx) {
    const W = G.W, s = G.safe, c = Game.c();
    BG.terminal(ctx, G.t, { chapter: this.hub.n, crowd: true }); ctx.fillStyle = 'rgba(5,6,10,.78)'; ctx.fillRect(0, 0, W, G.H);
    UI.title(ctx, 'EXHIBITION BOUTS - 2 ROUNDS');
    Font.draw(ctx, 'Win: $30 and rare outfit pieces. Loss: $10. Takes one day.', W / 2, 20, '#c9c2b2', { align: 'center' });
    this.list.forEach((r, i) => {
      const R = RIVALS[r], C = CAST[R.cast], x = 20 + s.l + (i % 3) * 120, y = 34 + Math.floor(i / 3) * 62;
      ctx.drawImage(Portrait.get(R.cast, C.look, 'neutral'), x, y);
      Font.draw(ctx, C.name, x + 44, y + 4, '#f4efe1'); Font.draw(ctx, STYLES[R.style].n, x + 44, y + 14, '#8a90a8');
      if (UI.btn(ctx, x + 44, y + 24, 60, 16, 'FIGHT')) {
        this.hub.useSlot('Exhibition vs ' + C.name.split(' ')[0]);
        Story.fight({ rival: r, venue: 'terminal', rounds: 2, label: 'Exhibition', exhibition: true, cornerName: 'soap', after: res => {
          if (res.win) { c.money += 30; c.exWins++; if (c.exWins >= 1) Game.unlock('exhib1', 'Chevron shorts'); if (c.exWins >= 2) Game.unlock('slicker', 'Harbor Pilot set'); } else c.money += 10;
          Game.saveAll(); G.go(new HubScene(this.hub.n));
        } });
      }
    });
    if (UI.back(ctx)) G.go(new HubScene(this.hub.n));
  }
}

// ------------------------------------------------------------------ Drills (prologue)
class DrillScene extends FightScene {
  constructor(onDone) {
    super({ mode: 'drill', rival: 'spar', playerLook: Game.look(), playerStyle: 'counter', skipIntro: true, venue: 'gym', noFinisher: true, canQuit: false, music: 'town' });
    this.onDone = onDone; this.step = 0; this.prog = 0; this.o.ai = { read: null, update() {}, seeStart() {}, seeWhiff() {}, onParry() {}, onHit() {}, onSelfAct() {} };
    this.D = Object.assign({}, DIFF[0], { read: false });
    this.startX = this.p.x; this.maxIn = 0; this.maxOut = 0; this.soapT = 1.5; this.quitLabel = null;
    this.steps = [
      { t: 'MOVE', h: 'Use the pad on the left. Step in toward Soap, then back off.' },
      { t: 'GUARD', h: 'Soap throws slow heavies. HOLD GUARD before they land. Block two.' },
      { t: 'PARRY + COUNTER', h: 'Press GUARD just as the punch arrives (watch for NOW!), then STRIKE right away.' },
      { t: 'HEAVY', h: 'HOLD STRIKE, then let go to throw a heavy. Land one. A miss leaves you open.' },
      { t: 'MIX IT UP', h: 'Pad UP or DOWN + STRIKE or KICK = uppercut, body shot, leg kick, spin kick. Land two kinds.' },
      { t: 'GRAPPLE', h: 'Get close and tap GRAPPLE for a takedown. On the ground: STRIKE, GRAPPLE, or back off with the pad.' },
    ];
  }
  enter() { super.enter(); this.phase = 'fight'; this.clock = 999; }
  update(dt) {
    super.update(dt);
    const p = this.p, o = this.o;
    this.clock = 999; p.hp = Math.max(p.hp, 50); o.hp = Math.max(o.hp, 50); o.stun = Math.min(o.stun, 60); p.stun = Math.min(p.stun, 60);
    if (this.phase !== 'fight') return;
    const d = Math.abs(p.x - o.x), S = this.step;
    if (S === 0) { const off = (p.x - this.startX) * p.facing; this.maxIn = Math.max(this.maxIn, off); if (this.maxIn > 20 && off < this.maxIn - 22) this.advance(); }
    if (S === 1 || S === 2) {
      this.soapT -= dt;
      o.moveIn = d > 34 ? .6 : d < 26 ? -.5 : 0;
      if (this.soapT <= 0 && o.free && d < 40) { this.intentAttack(o, 'heavy', 0); this.soapT = S === 1 ? 2.2 : 2.6; }
      if (S === 1 && p.r.blocked + p.r.parries >= 2) this.advance();
      if (S === 2 && p.r.counters >= 1) this.advance();
    }
    if (S === 3) { o.moveIn = d > 30 ? .5 : 0; if (p.r.heavyLanded >= 1) this.advance(); }
    if (S === 4) { o.moveIn = d > 32 ? .5 : 0; if (Object.keys(p.r.specials || {}).length >= 2) this.advance(); }
    if (S === 5) { o.moveIn = 0; if (p.r.tds >= 1 && !this.ground) this.advance(); }
  }
  advance() { this.step++; Audio_.sfx('good'); this.floatText(this.p, 'NICE', '#9fffb0'); this.p.r = Object.assign(this.p.r, { blocked: 0, parries: 0, counters: 0, heavyLanded: 0, tds: 0, specials: {} }); if (this.step >= this.steps.length) { this.phase = 'over'; setTimeout(() => this.onDone(true), 900); } }
  drawHUD(ctx) {
    const W = G.W, s = G.safe;
    if (this.step < this.steps.length) {
      const st = this.steps[this.step];
      UI.panel(ctx, 8 + s.l, 6 + s.t, W - 110 - s.l - s.r, 30, 'rgba(20,18,30,.92)', '#e8d9b0');
      Font.draw(ctx, `DRILL ${this.step + 1}/${this.steps.length}: ${st.t}`, 14 + s.l, 9 + s.t, '#e8b923');
      Font.wrap(st.h, W - 126 - s.l - s.r).slice(0, 2).forEach((l, i) => Font.draw(ctx, l, 14 + s.l, 18 + s.t + i * 9, '#f4efe1'));
      const o = this.o;
      if (this.step === 2 && o.act && o.act.type === 'heavy' && o.act.ph === 'st' && o.act.st - o.act.t < .17) Font.draw(ctx, 'NOW!', o.x - this.camX, FLOOR_Y - 84, '#9fd3ff', { align: 'center', scale: 2, outline: OUTL });
    }
    if (UI.btn(ctx, W - 98 - s.r, 6 + s.t, 90, 18, 'SKIP TO SPAR', { color: '#3a2e18' })) { this.phase = 'over'; this.onDone(false); return; }
    const L = this.layout();
    if (this.phase === 'fight') this.drawControls(ctx, L);
    for (const q of this.texts) { }
  }
}

// ------------------------------------------------------------------ The tape
BG.tape = function (ctx, t, st) {
  const W = G.W;
  BG.venue(ctx, WORLD_W / 2 - W / 2, t, 'terminal', WORLD_W);
  // bell table
  Gfx.rect(ctx, W * .12, 118, 50, 4, '#5a3a2a'); Gfx.rect(ctx, W * .12 + 4, 122, 3, 26, '#3a2a1e'); Gfx.rect(ctx, W * .12 + 42, 122, 3, 26, '#3a2a1e');
  Gfx.circle(ctx, W * .12 + 26, 113, 5, '#e8b923'); Gfx.circle(ctx, W * .12 + 26, 113, 3, '#c9a02a');
  if (st.ring) { ctx.globalAlpha = .6; for (let k = 1; k < 4; k++) for (let a = 0; a < 6.28; a += .3) Gfx.px(ctx, W * .12 + 26 + Math.cos(a) * (5 + k * 3), 113 + Math.sin(a) * (5 + k * 3), '#ffe27a'); ctx.globalAlpha = 1; }
};
BG.tapeOverlay = function (ctx, t, st) {
  const W = G.W, H = G.H;
  ctx.fillStyle = 'rgba(40,60,40,.25)'; ctx.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y += 2) { ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(0, y, W, 1); }
  const r = seeded(Math.floor(t * 20)); for (let i = 0; i < 120; i++) Gfx.px(ctx, Math.floor(r() * W), Math.floor(r() * H), 'rgba(255,255,255,.25)');
  const yb = Math.floor((t * 30) % H); ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(0, yb, W, 4);
  Font.draw(ctx, '▶ PLAY   FAR CAM ISO #7', 10, 8, '#e9e9e9', { outline: '#000' });
  const sec = st.clock || 161, m = Math.floor(sec / 60), s = String(Math.floor(sec % 60)).padStart(2, '0');
  Font.draw(ctx, `R4  ${m}:${s}`, W - 10, 8, '#ff6a6a', { align: 'right', outline: '#000' });
};
class TapeScene extends Cutscene {
  draw(ctx) { super.draw(ctx); if (this.bgName === 'tape') BG.tapeOverlay(ctx, G.t, this.st); }
}

// ------------------------------------------------------------------ Credits & chapter select
class CreditsScene {
  constructor(n) { this.t = 0; this.n = n || 5; }
  enter() { Audio_.play('credits'); Audio_.ambience(['rain', 'harbor']); const c = Game.S.career; if (c) { c.stage = this.n >= 7 ? 'complete' : 'done'; } Game.S.chapterSelect = true; Game.S.ladderOpen = true; Game.saveAll(); }
  update(dt) { this.t += dt; }
  draw(ctx) {
    const W = G.W;
    BG.harbor(ctx, G.t);
    ctx.fillStyle = 'rgba(5,6,10,.5)'; ctx.fillRect(0, 0, W, G.H);
    const lines = ['CORNERLIGHT', '', 'MADE BY', 'JAKE DOUGLAS  &  CLAUDE', '', '', 'HOW IT GOT MADE', '',
      'Jake had the idea: an 8-bit fight game', 'with a real career story, for iPhone.', '',
      'Claude wrote the code, one file of it.', 'Every pixel, punch and raindrop is drawn', 'in code. Every sound is made on the spot.', 'No image files. No audio files.', '',
      'Jake called the shots from a Chromebook', 'and played every build on an iPhone.', '',
      'Jake wanted an app without the App Store,', 'so Claude set up a cloud build:', 'GitHub makes the iPhone file,', 'no Mac needed.', '',
      'Then it went live at', 'play.cheetkit.space', '', '',
      'THE UPDATES', '',
      '"better blood, better sound, more moves"', '- so the hits got their crunch.', '',
      '"a finisher called Last Ferry"', '- catch the leg, slam, two elbows.', '',
      '"two more chapters"', '- First Defense and Hometown.', '',
      '"a cheat code for max everything"', '- you know the one.', '',
      '"an elbow button, and pick my finisher"', '- you are looking at it.', '', '',
      'Idea, direction and playtesting', 'JAKE DOUGLAS', '',
      'Code, art, sound and story', 'CLAUDE', '', '',
      `Starring ${Game.look().name} "${Game.look().nick}"`, '', '',
      'Thanks for playing.', 'See you at the diner.'];
    const y0 = G.H - this.t * 16;
    const heads = ['MADE BY', 'HOW IT GOT MADE', 'THE UPDATES', 'JAKE DOUGLAS', 'CLAUDE', 'JAKE DOUGLAS  &  CLAUDE'];
    lines.forEach((l, i) => { const y = y0 + i * 14; if (y > -10 && y < G.H) Font.draw(ctx, l, W / 2, y, i === 0 || heads.includes(l) ? '#f2c14e' : '#f4efe1', { align: 'center', scale: i === 0 ? 2 : 1, outline: OUTL }); });
    // a little parade
    const ids = ['ada', 'soap', 'june', 'kit', 'okafor', 'bram'];
    ids.forEach((id, i) => { const x = ((this.t * 20 + i * 60) % (W + 80)) - 40; drawFighter(ctx, CAST[id].look, walkPose(POSE.stand, this.t * 1.4 + i, 1, G.t), x, 172, 1, { robe: id === 'bram' ? 'giant' : false, scale: .8 }); });
    const end = y0 + lines.length * 14 < 40;
    if ((end || this.t > 4) && UI.btn(ctx, W - 100 - G.safe.r, 6 + G.safe.t, 92, 18, end ? 'TITLE ▶' : 'SKIP')) G.go(new TitleScene());
    if (this.n < 7 && (end || this.t > 4) && UI.btn(ctx, 8 + G.safe.l, 6 + G.safe.t, 116, 18, 'CHAPTER 6 ▶', { color: '#3a2e18' })) Story.go('card:6');
  }
}
// ------------------------------------------------------------------ The Ladder: harder fights after the career
const Ladder = {
  order: ['moreno', 'grady', 'kit', 'bram', 'sora', 'jett', 'moreno2', 'kit2', 'jett2', 'bram'],
  names: ['Back Room', 'Ferry Shed', 'Pier Lights', 'Fish Market', 'Undertow', 'Title Card', 'Hometown Pride', 'Second Wind', 'Golden Kid', 'The Lighthouse'],
  bosses: [
    { r: 'bossBram', title: 'THE LIGHTHOUSE', look: { name: 'Bram Okonkwo-Vale', nick: 'The Lighthouse', robe: 'giant', gloves: 'gold', waist: 'gold' } },
    { r: 'bossVictor', title: 'THE PROMOTER', look: { name: 'Victor Hale', nick: 'The Promoter', clothes: null, gloves: 'gold', shortsPat: 'check', corner: 3, waist: 'gold', shortsCut: 1, robe: 'satin', victory: 'nod', style: 'counter' } },
    { r: 'bossSoap', title: "TEDDY 'SOAP' ROOK, 1998", look: { name: 'Teddy Rook', nick: 'Soap', clothes: null, gloves: 'ferry', shortsPat: 'stripe', corner: 5, waist: 'rope', shortsCut: 1, robe: 'ferry', victory: 'arms', style: 'counter' } },
    { r: 'bossAda', title: "ADA MARLOW, '98", look: { name: 'Ada Marlow', nick: "Marlow '98", clothes: null, top: '#1f7f7a', topTrim: '#e8b923', gloves: 'gold', shortsPat: 'solid', corner: 3, waist: 'gold', shortsCut: 0, robe: 'marlow', victory: 'sky', style: 'kicker' } },
  ],
  maps: ['terminal', 'coast', 'docks', 'rooftop', 'market', 'tv', 'garage', 'cliff', 'ferry', 'forest', 'lake', 'bloom', 'river', 'village', 'farm', 'savanna', 'glacier', 'jungle', 'defense', 'title'],
  open() { const S = Game.S, st = S.career && S.career.stage; return !!(S.ladderOpen || S.maxed || st === 'done' || st === 'credits' || st === 'complete' || (S.career && S.career.chapter >= 6)); },
  data() { const S = Game.S; S.ladder = S.ladder || { rung: 1, best: 0, wins: 0 }; return S.ladder; },
  // rung n: a known face, stronger each step; past 10 it keeps climbing
  rung(n) {
    if (n % 5 === 0) { // every fifth rung: a boss
      const k = (n / 5 - 1) % this.bosses.length, B = this.bosses[k], R = RIVALS[B.r], tier = Math.floor((n / 5 - 1) / this.bosses.length), stats = {};
      for (const s of ['str', 'kick', 'wres', 'cardio']) stats[s] = R.stats[s] + tier * 2 + Math.floor(n / 10);
      const look = Object.assign({}, CAST[R.cast].look, B.look);
      return { r: B.r, R, stats, boss: B.title, look, name: 'BOSS: ' + B.title, venue: R.venue, rounds: 5, pay: 120 + 30 * n,
        dOver: { react: .13, think: .09, habit: .3, aggro: 1.15, read: true, odmg: Math.min(2.2, 1.3 + .05 * n), pdmg: .74 } };
    }
    const r = this.order[(n - 1) % this.order.length], R = RIVALS[r], add = Math.ceil(n / 2), stats = {};
    for (const k of ['str', 'kick', 'wres', 'cardio']) stats[k] = R.stats[k] + add;
    const t = Math.min(1, (n - 1) / 9);
    const dOver = { react: .3 - .14 * t, think: .22 - .12 * t, habit: .7 - .45 * t, aggro: .8 + .35 * t, read: true, odmg: Math.min(2, 1.05 + .045 * n), pdmg: Math.max(.82, 1 - .015 * n) };
    return { r, R, stats, dOver, name: n <= 10 ? this.names[n - 1] : 'Endless ' + (n - 10), venue: this.maps[(n - 1) % this.maps.length], rounds: n >= 6 ? 5 : 3, pay: 40 + 15 * n };
  },
};
class LadderScene {
  enter() { Audio_.play('title'); Audio_.ambience(['crowd']); }
  draw(ctx) {
    const W = G.W, s = G.safe, L = Ladder.data(), n = L.rung, info = Ladder.rung(n), C = CAST[info.R.cast], c = Game.c();
    BG.terminal(ctx, G.t, { chapter: 5, crowd: true }); ctx.fillStyle = 'rgba(5,6,10,.8)'; ctx.fillRect(0, 0, W, G.H);
    UI.title(ctx, 'THE LADDER');
    Font.draw(ctx, 'Harder every rung. Win to climb.  Best: ' + (L.best ? 'rung ' + L.best : '-') + '   $' + c.money, W / 2, 20 + s.t, '#8a90a8', { align: 'center' });
    // rungs
    const lx = 12 + s.l, top = Math.max(1, Math.min(n - 4, 1000));
    for (let i = 0; i < 10; i++) {
      const k = top + i, y = 34 + i * 13, cur = k === n, done = k < n;
      const boss = k % 5 === 0, fin = k === Ladder.FINAL;
      Gfx.rect(ctx, lx, y, 118, 11, cur ? (boss ? '#6a1a14' : '#5a3a14') : done ? '#1d3326' : fin ? '#1a1030' : boss ? '#2a1016' : '#141826');
      Font.draw(ctx, (done ? '★ ' : cur ? '▶ ' : '  ') + k + '  ' + (fin ? (n >= k ? 'FINAL BOSS' : '???') : boss ? 'BOSS' : Ladder.rung(k).name), lx + 3, y + 2, cur ? '#ffe27a' : done ? '#9fffb0' : fin ? '#c08aff' : boss ? '#ff6a5a' : '#6a7090');
    }
    // opponent card
    const px = 146 + s.l, pw = W - px - 10 - s.r;
    Gfx.rect(ctx, px - 1, 33, pw + 2, 132, '#3b4466'); Gfx.rect(ctx, px, 34, pw, 130, '#10131e');
    ctx.drawImage(info.final ? Portrait.get('player', info.look, 'angry') : Portrait.get(info.R.cast, C.look, 'angry'), px + 6, 40);
    const rm = !info.final && Rematch.get(info.r); if (rm) { Gfx.rect(ctx, px + 6, 86, 36, 9, '#5a2a14'); Font.draw(ctx, 'REMATCH', px + 24, 87, '#ffd2a0', { align: 'center' }); }
    if (info.boss) { Gfx.rect(ctx, px + 6, 76, 36, 9, '#8a1a14'); Font.draw(ctx, 'BOSS', px + 24, 77, '#ffe27a', { align: 'center' }); }
    Font.draw(ctx, 'RUNG ' + n + '  -  ' + (info.boss ? info.boss : info.name.toUpperCase()), px + 50, 42, info.boss ? '#ff6a5a' : '#ffe27a');
    Font.draw(ctx, info.look ? info.look.name + ' "' + info.look.nick + '"' : C.name, px + 50, 54, '#f4efe1');
    Font.draw(ctx, STYLES[info.R.style].n.split(' ')[0] + '  ' + info.rounds + ' rds  $' + info.pay, px + 50, 66, '#8a90a8');
    [['STR', 'str'], ['KICK', 'kick'], ['WRES', 'wres'], ['CARDIO', 'cardio']].forEach(([lab, k], i) => {
      const y = 92 + i * 11; Font.draw(ctx, lab, px + 8, y, '#c9c2b2');
      Font.draw(ctx, String(info.stats[k]), px + 54, y, '#ff9a8a', { align: 'center' });
      Font.draw(ctx, String(c.stats[k]), px + 80, y, '#9fd3ff', { align: 'center' });
    });
    Font.draw(ctx, 'THEM', px + 54, 81, '#ff9a8a', { align: 'center' }); Font.draw(ctx, 'YOU', px + 80, 81, '#9fd3ff', { align: 'center' });
    Font.wrap(info.final ? 'Nobody has ever beaten him. Nobody even knows where he trains.' : rm ? '"' + rm.taunt + '"' : 'Smarter, faster and hitting harder than in the story. Train up between rungs.', pw - 100).forEach((l, i) => Font.draw(ctx, l, px + 98, 90 + i * 10, '#8a90a8'));
    const nb = Game.S.maxed ? 4 : 3, bw2 = Math.floor((pw - 8 - (nb - 1) * 4) / nb), bxx = i => px + 4 + i * (bw2 + 4);
    if (Game.S.maxed && UI.btn(ctx, bxx(2), 140, bw2, 20, 'SKIP +5', { color: '#2a2a40' })) { L.rung += 5; Game.saveAll(); }
    if (UI.btn(ctx, bxx(nb - 1), 140, bw2, 20, 'FIGHT ▶', { color: '#7a2a1a' })) {
      Story.fight(Ladder.fightCfg(info, 'Ladder ' + n, res => Ladder.after(info, n, res)));
    }
    // title belt: unlocked once you clear rung 10
    const B = Ladder.belt();
    if (L.best >= 10) {
      const tf = Ladder.titleFight();
      if (UI.btn(ctx, lx, 166 - 2, 118, 14, B.held ? 'DEFEND BELT ($' + tf.pay + ')' : 'TITLE SHOT ($' + tf.pay + ')', { color: B.held ? '#5a4a14' : '#3a1e2a' })) Story.fight(Ladder.fightCfg(tf, tf.name, res => Ladder.afterTitle(tf, res)));
    } else Font.draw(ctx, 'Clear rung 10 for a title shot', lx + 59, 167, '#6a7090', { align: 'center' });
    if (B.held) Font.draw(ctx, 'CHAMPION - ' + B.def + ' DEF', W - 8 - s.r, 6 + s.t, '#f2c14e', { align: 'right' });
    if (UI.btn(ctx, bxx(1), 140, bw2, 20, 'GYM', { color: '#2a2440' })) G.go(new GymScene(() => G.go(new LadderScene())));
    if (UI.btn(ctx, bxx(0), 140, bw2, 20, 'TRAIN', { color: '#1d3326' })) G.go(new TrainScene({ n: 5, menu: true, toLadder: true, useSlot() { Game.saveAll(); } }));
    if (UI.back(ctx)) G.go(new TitleScene());
  }
}

class ChapterSelectScene {
  draw(ctx) {
    const W = G.W, s = G.safe;
    ctx.fillStyle = '#10131e'; ctx.fillRect(0, 0, W, G.H);
    UI.title(ctx, 'CHAPTER SELECT');
    const N = Game.S.ext ? 7 : 5;
    for (let n = 1; n <= N; n++) {
      const x = 14 + s.l + (n - 1) * ((W - 28 - s.l - s.r) / N), w = (W - 28 - s.l - s.r) / N - 6;
      drawChapterArt(ctx, n, x, 26, w, 70, G.t);
      Font.wrap(CHAPTERS[n].title, w).slice(0, 2).forEach((l, k) => Font.draw(ctx, l, x + w / 2, 99 + k * 9, '#f4efe1', { align: 'center' }));
      if (UI.btn(ctx, x, 119, w, 16, (N > 5 ? '' : 'REPLAY ') + n)) {
        G.go(new ConfirmScene(`Replay Chapter ${n}? Your career save moves to the start of that chapter. Stats, outfits, unlocks and the journal are kept.`, () => {
          const c = Game.S.career || Game.newCareerObj(); Game.S.career = c; c.slots = 0; c.slotLog = []; Story.go('card:' + n);
        }, () => G.go(new ChapterSelectScene()), 'REPLAY', 'BACK'), { instant: true });
      }
    }
    if (Ladder.open() && UI.btn(ctx, W - 112 - s.r, 144, 100, 18, 'THE LADDER ★', { color: '#3a1e2a' })) G.go(new LadderScene());
    if (UI.btn(ctx, W / 2 - 60, 144, 120, 18, 'REPLAY PROLOGUE')) G.go(new ConfirmScene('Replay the first morning at the gym? Career moves back to the prologue.', () => { Game.S.career = Game.S.career || Game.newCareerObj(); Story.go('prologue'); }, () => G.go(new ChapterSelectScene())), { instant: true });
    if (UI.back(ctx)) G.go(new TitleScene());
  }
}
