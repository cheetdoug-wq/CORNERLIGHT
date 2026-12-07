// ---------------------------------------------------------------------------
// Game state + menus: title, settings, quick fight, results, wardrobe, journal
// ---------------------------------------------------------------------------
const Game = {
  S: null,
  fresh() { return { v: 1, look: defaultLook(), unlocks: {}, bought: {}, presets: [null, null, null], journal: { posters: {}, clues: {}, results: [], rivalry: [] }, career: null, chapterSelect: false, quick: { rival: 'moreno', style: 'counter' } }; },
  load() {
    Settings.load();
    const s = Store.read();
    this.S = this.fresh();
    if (s) { Object.assign(this.S, s); this.S.journal = Object.assign(this.fresh().journal, s.journal || {}); this.S.look = defaultLook(s.look || {}); }
  },
  saveAll() { if (!this.S) return; this.S.settings = Settings.data; Store.write(this.S); },
  c() { return this.S.career || (this._qc = this._qc || this.newCareerObj()); },
  look() { return this.S.look; },
  newCareerObj() { return { chapter: 0, stage: 'prologue', slots: 0, money: 40, stats: { str: 0, kick: 0, wres: 0, cardio: 0 }, flags: {}, rel: { ada: 0, june: 0, kit: 0, soap: 0 }, scouted: {}, wins: 0, losses: 0, exWins: 0, rested: false, started: Date.now() }; },
  has(cat, item) {
    if (item.lock && !this.S.unlocks[item.lock]) return false;
    if (item.price && !this.S.bought[cat + ':' + item.id]) return false;
    return true;
  },
  unlock(key, label) { if (this.S.unlocks[key]) return; this.S.unlocks[key] = true; if (label) G.toast('Unlocked: ' + label, 3.5); this.saveAll(); },
  clue(id) { if (this.S.journal.clues[id]) return; this.S.journal.clues[id] = Date.now(); G.toast('Clue added to the journal', 3); Audio_.sfx('chime'); this.saveAll(); },
  poster(id) { if (this.S.journal.posters[id]) return false; this.S.journal.posters[id] = Date.now(); this.saveAll(); return true; },
  rivalry(t) { const r = this.S.journal.rivalry; if (!r.includes(t)) r.push(t); this.saveAll(); },
  record(res, label) { const j = this.S.journal.results; j.unshift({ opp: res.oppName, win: res.win, m: res.method, label: label || '', d: Date.now() }); if (j.length > 30) j.pop(); this.saveAll(); },
  rel(who, n) { const c = this.c(); c.rel[who] = (c.rel[who] || 0) + n; },
  // Cheat code: max stats + cash, every outfit unlocked and bought, every chapter open.
  maxCareer(c) { if (!c) return; c.stats = { str: 5, kick: 5, wres: 5, cardio: 5 }; c.money = Math.max(c.money || 0, 9999); },
  maxAll() {
    const S = this.S;
    for (const cat of Object.keys(ITEMS)) for (const it of ITEMS[cat]) { if (it.lock) S.unlocks[it.lock] = true; if (it.price) S.bought[cat + ':' + it.id] = true; }
    OUTFIT_SETS.forEach(o => { if (o.lock) S.unlocks[o.lock] = true; });
    S.chapterSelect = true; S.ext = true; S.maxed = true; S.ladderOpen = true;
    this.maxCareer(S.career);
    this.saveAll();
  },
};
const GAME_VER = '1.35';
const CHEAT_CODES = ['CHEETKIT', 'MAXOUT'];
function enterCheat() {
  askText('ENTER CHEAT CODE', '', 12, v => {
    const code = (v || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!code) return;
    if (CHEAT_CODES.includes(code)) { Game.maxAll(); Audio_.sfx('coin'); G.toast('CODE ACCEPTED: MAX EVERYTHING', 4); }
    else { Audio_.sfx('whiff'); G.toast('Wrong code', 2.5); }
  });
}

// ------------------------------------------------------------------ Confirm overlay
class ConfirmScene {
  constructor(msg, onYes, onNo, yes = 'YES', no = 'NO') { this.msg = msg; this.onYes = onYes; this.onNo = onNo; this.yes = yes; this.no = no; const [cv, c] = makeCanvas(G.W, G.H); c.drawImage(G.cv, 0, 0); this.snap = cv; }
  draw(ctx) {
    ctx.drawImage(this.snap, 0, 0); ctx.fillStyle = 'rgba(5,6,10,.8)'; ctx.fillRect(0, 0, G.W, G.H);
    const w = Math.min(300, G.W - 40), x = G.W / 2 - w / 2, lines = Font.wrap(this.msg, w - 20), h = lines.length * 10 + 50, y = G.H / 2 - h / 2;
    UI.panel(ctx, x, y, w, h, '#1a1626', '#e8b923');
    lines.forEach((l, i) => Font.draw(ctx, l, G.W / 2, y + 10 + i * 10, '#f4efe1', { align: 'center' }));
    if (UI.btn(ctx, x + 14, y + h - 30, w / 2 - 20, 22, this.yes, { color: '#7a2a28' })) this.onYes();
    if (UI.btn(ctx, x + w / 2 + 6, y + h - 30, w / 2 - 20, 22, this.no)) this.onNo();
    if (UI.backPressed) this.onNo();
  }
}

// ------------------------------------------------------------------ Boot / Title
class BootScene {
  draw(ctx) {
    BG.harbor(ctx, G.t);
    drawLogo(ctx, G.W / 2, 40);
    const a = .5 + Math.sin(G.t * 3) * .5;
    ctx.globalAlpha = a; Font.draw(ctx, 'TAP TO BEGIN', G.W / 2, 122, '#f4efe1', { align: 'center', outline: OUTL }); ctx.globalAlpha = 1;
    Font.draw(ctx, 'Sound starts when you tap. Best with headphones.', G.W / 2, G.H - 14 - G.safe.b, '#6a7090', { align: 'center' });
    if (UI.anyTap()) { Audio_.unlock(); G.go(new TitleScene()); }
  }
}
// main menu button width: leaves room at the sides for the sprite dock
function titleBW() { return Math.min(116, Math.floor((G.W - Math.max(G.safe.l, G.safe.r) * 2 - 96) / 2)); }
class TitleScene {
  enter() { if (!TitleScene.rolled) { TitleScene.rolled = true; BG.rollWeather(); } Audio_.play('title'); Audio_.ambience(['rain', 'harbor']); }
  update(dt) { Audio_.ambTick(dt, ['harbor']); }
  draw(ctx) {
    BG.harbor(ctx, G.t);
    drawLogo(ctx, G.W / 2, 18 + G.safe.t);
    const S = Game.S, hasCareer = !!(S.career && S.career.stage !== 'prologue_new');
    const items = [];
    const fresh = hasCareer && (S.career.stage === 'done' || S.career.stage === 'credits');
    if (hasCareer) items.push([fresh ? 'CONTINUE ★ CH.6' : 'CONTINUE', () => Story.resume()]);
    items.push(['NEW CAREER', () => {
      if (hasCareer) G.go(new ConfirmScene('Start a new career? Your current career (Chapter ' + Math.max(1, S.career.chapter) + ') will be overwritten. Outfits, unlocks and the journal are kept.', () => Story.newCareer(), () => G.go(new TitleScene()), 'OVERWRITE', 'KEEP IT'), { instant: true });
      else Story.newCareer();
    }]);
    items.push(['TRAINING', () => {
      if (!hasCareer) return G.go(new ConfirmScene('Training raises your career fighter. Start a career first?', () => Story.newCareer(), () => G.go(new TitleScene()), 'START', 'BACK'), { instant: true });
      G.go(new TrainScene({ n: Math.max(1, Math.min(5, S.career.chapter || 1)), menu: true, useSlot() { Game.saveAll(); } }));
    }]);
    if (Ladder.open()) items.push(['THE LADDER ★', () => G.go(new LadderScene())]);
    items.push([Daily.done() ? 'DAILY CHALLENGE' : 'DAILY CHALLENGE !', () => G.go(new DailyScene())]);
    items.push(['MY GYM $', () => G.go(new GymScene())]);
    items.push(['QUICK FIGHT', () => G.go(new QuickFightScene())]);
    items.push(['FIGHT NIGHT ★', () => G.go(new FightNightScene())]);
    { const lp = typeof leaguePos === 'function' ? leaguePos() : null; items.push([lp && lp.i ? 'LEADERBOARD #' + lp.i : 'LEADERBOARD', () => G.go(new LeaderScene())]); }
    items.push(['WARDROBE', () => G.go(new WardrobeScene({ back: () => G.go(new TitleScene()) }))]);
    items.push(['JOURNAL', () => G.go(new JournalScene(() => G.go(new TitleScene())))]);
    if (S.chapterSelect) items.push(['CHAPTER SELECT', () => G.go(new ChapterSelectScene())]);
    items.push(['SETTINGS', () => G.go(new SettingsScene(() => G.go(new TitleScene())))]);
    Font.draw(ctx, 'v' + GAME_VER, G.W - 4 - G.safe.r, G.H - 10 - G.safe.b, '#4a5070', { align: 'right' });
    if (items.length > 7) { // two columns so the logo keeps its room
      const rows = Math.ceil(items.length / 2), bw = titleBW(), bh = rows > 5 ? 14 : 16, gap = rows > 5 ? 3 : 4, cx = G.W / 2, y0 = (rows > 5 ? 60 : 64) + G.safe.t;
      items.forEach(([l, fn], i) => { const col = i % 2, row = i >> 1, x = col ? cx + 3 : cx - 3 - bw; if (UI.btn(ctx, x, y0 + row * (bh + gap), bw, bh, l, { color: i === 0 ? '#3a2e18' : l === 'TRAINING' ? '#1d3326' : l.startsWith('THE LADDER') ? '#3a1e2a' : l.startsWith('DAILY') ? '#2a2410' : l.startsWith('MY GYM') ? '#1d3326' : '#1e2438', hi: '#f2c14e', sel: i === 0, text: l.endsWith('!') && Math.sin(G.t * 4) > 0 ? '#ffe27a' : undefined })) fn(); });
      if (hasCareer) Font.draw(ctx, fresh ? 'NEW: CHAPTERS 6 + 7' : 'Chapter ' + Math.max(1, S.career.chapter) + ' - ' + Game.look().name, cx, y0 + rows * (bh + gap) + 2, fresh ? (Math.sin(G.t * 4) > 0 ? '#ffe27a' : '#f2c14e') : '#8a90a8', { align: 'center', outline: OUTL });
      return;
    }
    const bw = 124, bh = items.length > 6 ? 13 : 15, gap = items.length > 6 ? 2 : 3, x = G.W / 2 - bw / 2;
    let y = 66 + G.safe.t;
    const maxY = G.H - 6 - G.safe.b, need = items.length * (bh + gap);
    if (y + need > maxY) y = maxY - need;
    items.forEach(([l, fn], i) => { if (UI.btn(ctx, x, y + i * (bh + gap), bw, bh, l, { color: i === 0 ? '#3a2e18' : '#1e2438', hi: '#f2c14e', sel: i === 0 })) fn(); });
    if (hasCareer) Font.draw(ctx, fresh ? 'NEW: CHAPTERS 6 + 7' : 'Chapter ' + Math.max(1, S.career.chapter) + ' - ' + Game.look().name, x + bw + 6, y + 3, fresh ? (Math.sin(G.t * 4) > 0 ? '#ffe27a' : '#f2c14e') : '#8a90a8', { outline: OUTL });
  }
}

// ------------------------------------------------------------------ Settings
class SettingsScene {
  constructor(back) { this.back = back; }
  draw(ctx) {
    ctx.fillStyle = '#10131e'; ctx.fillRect(0, 0, G.W, G.H);
    UI.title(ctx, 'SETTINGS');
    const S = Settings.data, s = G.safe;
    const rows = [
      ['Music', Math.round(S.music * 10), v => S.music = clamp(v, 0, 10) / 10, 'vol'],
      ['Sound effects', Math.round(S.sfx * 10), v => S.sfx = clamp(v, 0, 10) / 10, 'vol'],
      ['Mute all', S.mute ? 'ON' : 'OFF', () => S.mute = !S.mute],
      ['Reduced motion', S.reducedMotion ? 'ON' : 'OFF', () => S.reducedMotion = !S.reducedMotion],
      ['Camera shake', S.shake ? 'ON' : 'OFF', () => S.shake = !S.shake],
      ['Text speed', ['SLOW', 'NORMAL', 'FAST', 'INSTANT'][S.textSpeed], () => S.textSpeed = (S.textSpeed + 1) % 4],
      ['Difficulty', DIFF[S.difficulty].n.toUpperCase(), () => S.difficulty = (S.difficulty + 1) % 3],
      ['Round length', ['45 SEC', '60 SEC', '90 SEC'][S.roundLen], () => S.roundLen = (S.roundLen + 1) % 3],
      ['Blood', S.blood ? 'ON' : 'OFF', () => S.blood = !S.blood],
      ['Walkouts', S.walkouts === false ? 'OFF' : 'ON', () => S.walkouts = S.walkouts === false],
      ['Cheat code', Game.S.maxed ? 'MAXED ★' : 'ENTER', () => enterCheat()],
    ];
    const x0 = 30 + s.l, x1 = G.W - 30 - s.r, rh = rows.length > 10 ? 12 : 13;
    rows.forEach((r, i) => {
      const y = 20 + i * (rh + 1) + s.t;
      Font.draw(ctx, r[0], x0, y + 5, '#f4efe1');
      if (r[3] === 'vol') {
        if (UI.btn(ctx, x1 - 112, y, 22, rh, '-')) { r[2](r[1] - 1); Audio_.applyVolume(); Game.saveAll(); }
        for (let k = 0; k < 10; k++) Gfx.rect(ctx, x1 - 86 + k * 6, y + 3, 4, 8, k < r[1] ? '#f2c14e' : '#2a3350');
        if (UI.btn(ctx, x1 - 22, y, 22, rh, '+')) { r[2](r[1] + 1); Audio_.applyVolume(); Game.saveAll(); }
      } else if (UI.btn(ctx, x1 - 112, y, 112, rh, r[1])) { r[2](); Audio_.applyVolume(); Game.saveAll(); }
    });
    Font.draw(ctx, 'Difficulty changes how the AI thinks - never your controls.', G.W / 2, G.H - 14 - s.b, '#6a7090', { align: 'center' });
    if (UI.back(ctx)) this.back();
  }
}

// ------------------------------------------------------------------ Quick Fight
const QUICK_RIVALS = ['moreno', 'kit', 'grady', 'bram', 'sora', 'jett'];
const QUICK_MAPS = [['auto', 'THEIR GYM'], ['coast', 'COAST'], ['rooftop', 'ROOFTOP'], ['docks', 'DOCKS'], ['cliff', 'CLIFF'], ['ferry', 'FERRY DECK'], ['market', 'MARKET'], ['garage', 'GARAGE'], ['forest', 'FOREST'], ['lake', 'LAKE'], ['bloom', 'MEADOW'], ['river', 'RIVER'], ['village', 'VILLAGE'], ['farm', 'BARNYARD'], ['savanna', 'SAVANNA'], ['glacier', 'GLACIER'], ['jungle', 'JUNGLE'], ['local', 'GREYHAVEN'], ['terminal', 'TERMINAL'], ['tv', 'CFL LIVE'], ['title', 'TITLE NIGHT'], ['hometown', 'HOMETOWN']];
const QUICK_SKY = [['random', 'RANDOM'], ['clear', 'CLEAR'], ['rain', 'RAIN'], ['snow', 'SNOW'], ['fog', 'FOG']];
class QuickFightScene {
  enter() { Audio_.play('title'); }
  draw(ctx) {
    ctx.fillStyle = '#10131e'; ctx.fillRect(0, 0, G.W, G.H);
    const Q = Game.S.quick, s = G.safe, W = G.W, H = G.H;
    const x0 = 6 + s.l, x1 = W - 6 - s.r, aw = x1 - x0; // everything lives inside the safe area
    UI.title(ctx, 'QUICK FIGHT');
    // rival cards, sized to fit
    // more fighters than fit in a row: show a page at a time, with arrows
    const gap = 4, all = QUICK_RIVALS.length, fitN = Math.max(3, Math.floor((aw - 28 + gap) / (46 + gap)));
    const pages = Math.ceil(all / fitN), per = Math.ceil(all / pages);
    if (this.pg === undefined) this.pg = Math.max(0, Math.floor(QUICK_RIVALS.indexOf(Q.rival) / per));
    this.pg = Math.min(this.pg, pages - 1);
    const list = QUICK_RIVALS.slice(this.pg * per, this.pg * per + per), n = list.length;
    const cw = Math.min(52, Math.floor((aw - (pages > 1 ? 28 : 0) - (per - 1) * gap) / per)), total = n * cw + (n - 1) * gap;
    const cx0 = Math.round(W / 2 - total / 2), y0 = 22 + s.t, chh = 54;
    if (pages > 1) {
      if (UI.btn(ctx, x0, y0 + 16, 12, 22, '<', { color: '#1a2440' })) { this.pg = (this.pg + pages - 1) % pages; Audio_.sfx('ui'); }
      if (UI.btn(ctx, x1 - 12, y0 + 16, 12, 22, '>', { color: '#1a2440' })) { this.pg = (this.pg + 1) % pages; Audio_.sfx('ui'); }
      for (let k = 0; k < pages; k++) Gfx.rect(ctx, W / 2 - pages * 3 + k * 6, y0 - 4, 4, 2, k === this.pg ? '#f2c14e' : '#3b4466');
    }
    list.forEach((id, i) => {
      const R = RIVALS[id], c = CAST[R.cast], x = cx0 + i * (cw + gap), sel = Q.rival === id;
      UI.panel(ctx, x, y0, cw, chh, sel ? '#2a2440' : '#141826', sel ? '#f2c14e' : '#3b4466');
      const pw = Math.min(36, cw - 4);
      ctx.drawImage(Portrait.get(R.cast, c.look, sel ? 'amused' : 'neutral'), 2 + Math.floor((36 - pw) / 2), 0, pw, 33, Math.round(x + cw / 2 - pw / 2), y0 + 2, pw, 33);
      Font.draw(ctx, c.look.name.split(' ')[0].toUpperCase(), x + cw / 2, y0 + 37, sel ? '#f2c14e' : '#f4efe1', { align: 'center' });
      const st = STYLES[R.style].n.split(' ')[0]; Font.draw(ctx, Font.width(st) <= cw - 2 ? st : ({ counter: 'Counter', pressure: 'Press', kicker: 'Kicker', grapple: 'Grapple' })[R.style], x + cw / 2, y0 + 45, '#8a90a8', { align: 'center' });
      if (Rematch.get(id)) { Gfx.rect(ctx, x + 2, y0 + 27, cw - 4, 8, '#7a2a14'); Font.draw(ctx, cw >= 46 ? 'REMATCH' : 'AGAIN', x + cw / 2, y0 + 28, '#ffd2a0', { align: 'center' }); }
      if (typeof NEW_RIVALS !== 'undefined' && NEW_RIVALS.includes(id) && !(Game.S.beaten || {})[R.cast] && !Rematch.get(id)) { Gfx.rect(ctx, x + 2, y0 + 2, 18, 8, '#c22a2a'); Font.draw(ctx, 'NEW', x + 11, y0 + 3, '#ffffff', { align: 'center' }); }
      if (UI.clicked(x, y0, cw, chh)) { Q.rival = id; Audio_.sfx('ui'); }
    });
    const R = RIVALS[Q.rival], c = CAST[R.cast];
    let line = `"${c.look.nick}"  ${R.record || ''}  -  ${STYLES[R.style].n}`; if (Font.width(line) > aw) line = `"${c.look.nick}"  ${R.record || ''}`;
    Font.draw(ctx, line, W / 2, y0 + chh + 4, '#c9c2b2', { align: 'center' });
    // difficulty + style rows: a label column, then evenly split buttons
    const lw = 56, bx0 = x0 + lw, bArea = x1 - bx0, y1 = y0 + chh + 14;
    const row = (y, label, opts, isSel, pick) => {
      Font.draw(ctx, label, x0, y + 4, '#8a90a8');
      const bw = Math.floor((bArea - (opts.length - 1) * 3) / opts.length);
      opts.forEach((o, i) => { if (UI.btn(ctx, bx0 + i * (bw + 3), y, bw, 15, o, { sel: isSel(i) })) pick(i); });
      return bw;
    };
    row(y1, 'DIFFICULTY', DIFF.map(d => d.n.toUpperCase()), i => Settings.data.difficulty === i, i => { Settings.data.difficulty = i; Game.saveAll(); });
    const sk = Object.keys(STYLES), sbw = Math.floor((bArea - 9) / 4);
    const sName = k => { const full = STYLES[k].n.split(' ')[0].toUpperCase(); return Font.width(full) <= sbw - 4 ? full : ({ counter: 'COUNTER', pressure: 'PRESSURE', kicker: 'KICKER', grapple: 'WRESTLER' }[k] || k.toUpperCase()); };
    row(y1 + 18, 'YOUR STYLE', sk.map(sName), i => Q.style === sk[i], i => { Q.style = sk[i]; Game.saveAll(); });
    // description (wrapped, never under the buttons)
    Q.map = Q.map || 'auto'; Q.sky = Q.sky || 'random';
    const lk = !Game.mapOpen(Q.map);
    const by = H - 26 - s.b, desc = lk ? 'That map is locked. Buy it in MY GYM for $' + MAP_PRICES[Q.map] + '.' : STYLES[Q.style].desc;
    const dl = Font.wrap(desc, aw).slice(0, Math.max(0, Math.floor((by - 1 - (y1 + 37)) / 9)));
    dl.forEach((l, i) => Font.draw(ctx, l, W / 2, y1 + 37 + i * 9, lk ? '#ff9a8a' : '#6a7090', { align: 'center' }));
    // bottom bar: WARDROBE | MAP | WEATHER | FIGHT, sized to the safe width
    const mi = Math.max(0, QUICK_MAPS.findIndex(m => m[0] === Q.map)), si = Math.max(0, QUICK_SKY.findIndex(m => m[0] === Q.sky));
    const fw = Math.min(90, Math.floor(aw * .25)), ww = Math.min(80, Math.floor(aw * .2)), skw = Math.min(56, Math.floor(aw * .16)), mw = aw - fw - ww - skw - 9;
    if (UI.btn(ctx, x0, by, ww, 20, ww >= 66 ? 'WARDROBE' : 'CLOTHES')) G.go(new WardrobeScene({ back: () => G.go(new QuickFightScene()) }));
    let ml = (lk ? 'LOCKED: ' : 'MAP: ') + QUICK_MAPS[mi][1]; if (Font.width(ml) > mw - 6) ml = QUICK_MAPS[mi][1];
    if (UI.btn(ctx, x0 + ww + 3, by, mw, 20, ml, { color: lk ? '#3a2a2a' : '#1d3326' })) { MapPickScene.backTo = null; G.go(new MapPickScene()); }
    if (UI.btn(ctx, x0 + ww + mw + 6, by, skw, 20, QUICK_SKY[si][1], { color: '#1a2440' })) { Q.sky = QUICK_SKY[(si + 1) % QUICK_SKY.length][0]; Audio_.sfx('ui'); Game.saveAll(); }
    if (UI.btn(ctx, x1 - fw, by, fw, 20, 'FIGHT ▶', { color: '#7a2a28' })) { if (lk) { Audio_.sfx('bad'); G.toast('That map is locked. Buy it in MY GYM, or pick another.', 3); } else QuickFightScene.start(); }
    if (UI.back(ctx)) G.go(new TitleScene());
  }
  static start() {
    const Q = Game.S.quick;
    const look = Object.assign({}, Game.look(), { style: Q.style });
    if (!Q.sky || Q.sky === 'random') BG.rollWeather(); else BG.weather = Q.sky;
    G.go(new FightScene(Rematch.apply({ mode: 'quick', rival: Q.rival, venue: Q.map && Q.map !== 'auto' ? Q.map : undefined, playerLook: look, playerStyle: Q.style, playerStats: { str: 1, kick: 1, wres: 1, cardio: 1 }, rounds: 3, cornerName: 'soap',
      onEnd: res => { Game.record(res, 'Quick Fight'); G.go(new QuickFightScene()); } }, Q.rival)));
  }
}

// ------------------------------------------------------------------ map picker: every map as a little picture
const NEW_MAPS = { village: 1, farm: 1, savanna: 1, glacier: 1, jungle: 1 };
class MapPickScene {
  static ret() { if (MapPickScene.backTo) MapPickScene.backTo(); else G.go(new QuickFightScene()); }
  enter() { Audio_.play('title'); }
  thumb(k) {
    MapPickScene.cache = MapPickScene.cache || {};
    const key = k + G.W; if (MapPickScene.cache[key]) return MapPickScene.cache[key];
    const venue = k === 'auto' ? (RIVALS[Game.S.quick.rival] || {}).venue || 'gym' : k;
    const [cv, c] = makeCanvas(G.W, G.H), keep = BG.weather; BG.weather = 'clear';
    try { BG.venue(c, 20, 3, venue, WORLD_W); BG.venueFront(c, 20, WORLD_W, venue); } catch (e) { c.fillStyle = '#222'; c.fillRect(0, 0, G.W, G.H); }
    BG.weather = keep;
    const [tv, tc] = makeCanvas(64, 32); tc.imageSmoothingEnabled = true; tc.drawImage(cv, 0, 10, G.W, G.H - 30, 0, 0, 64, 32);
    if (k !== 'auto') MapPickScene.cache[key] = tv;
    return tv;
  }
  draw(ctx) {
    const W = G.W, H = G.H, s = G.safe, Q = Game.S.quick;
    ctx.fillStyle = '#10131e'; ctx.fillRect(0, 0, W, H);
    UI.title(ctx, 'PICK A MAP');
    if (UI.back(ctx)) return MapPickScene.ret();
    const x0 = 6 + s.l, aw = W - 12 - s.l - s.r, n = QUICK_MAPS.length;
    const cols = Math.max(Math.ceil(n / 4), Math.min(7, Math.floor((aw + 4) / 58))), rows = Math.ceil(n / cols);
    const tw = Math.floor((aw - (cols - 1) * 4) / cols), th = Math.min(40, Math.floor((H - 26 - s.t - 4 - s.b) / rows) - 3);
    const ih = th - 10;
    QUICK_MAPS.forEach(([k, name], i) => {
      const x = x0 + (i % cols) * (tw + 4), y = 24 + s.t + Math.floor(i / cols) * (th + 3), sel = Q.map === k, open = Game.mapOpen(k);
      UI.panel(ctx, x, y, tw, th, '#141826', sel ? '#f2c14e' : '#3b4466');
      const t = this.thumb(k); ctx.drawImage(t, 0, Math.max(0, Math.floor((32 - ih * 64 / (tw - 2)) / 2)), 64, Math.min(32, Math.round(ih * 64 / (tw - 2))), x + 1, y + 1, tw - 2, ih);
      if (!open) { ctx.fillStyle = 'rgba(5,6,10,.6)'; ctx.fillRect(x + 1, y + 1, tw - 2, ih); Font.draw(ctx, '$' + MAP_PRICES[k], x + tw / 2, y + ih / 2 - 3, '#ff9a8a', { align: 'center' }); }
      let nm = name; if (Font.width(nm) > tw - 2) nm = ({ auto: 'GYM', ferry: 'FERRY', farm: 'FARM', local: 'TOWN', terminal: 'PIER', title: 'TITLE', hometown: 'HOME', tv: 'CFL', savanna: 'SAFARI', glacier: 'ICE', village: 'VILLAGE' })[k] || nm; while (Font.width(nm) > tw - 2 && nm.length > 3) nm = nm.slice(0, -1);
      Font.draw(ctx, nm, x + tw / 2, y + th - 9, sel ? '#f2c14e' : open ? '#f4efe1' : '#8a90a8', { align: 'center' });
      if (NEW_MAPS[k] && Math.sin(G.t * 5) > -.4) { Gfx.rect(ctx, x + tw - 19, y - 2, 20, 8, '#e8302a'); Font.draw(ctx, 'NEW', x + tw - 17, y - 2, '#ffffff'); }
      if (UI.clicked(x, y, tw, th)) {
        if (!open) { Audio_.sfx('bad'); G.toast(name + ' is locked. Buy it in MY GYM for $' + MAP_PRICES[k] + '.', 3); }
        else { Q.map = k; Game.saveAll(); Audio_.sfx('good'); MapPickScene.ret(); }
      }
    });
  }
}

// ------------------------------------------------------------------ Results
class ResultScene {
  constructor(fight, res) { this.f = fight; this.res = res; this.t = 0; this.cfg = fight.cfg; this.rv = { style: Math.floor(Math.random() * 4), len: 2.6, fx: [], ev: {} }; }
  enter() {
    Audio_.play(this.res.win ? 'credits' : 'tension'); Audio_.ambience(['crowd']);
    if (this.res.win) Audio_.sfx('cheer', 1.4); else Audio_.sfx('gasp');
    if (this.cfg.mode !== 'scout') Game.saveAll();
  }
  update(dt) { this.t += dt; for (const q of this.rv.fx) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += (q.g || 60) * dt; q.t -= dt; } this.rv.fx = this.rv.fx.filter(q => q.t > 0); }
  // the big "<NAME> WINS" moment, a different flavour each time
  drawReveal(ctx) {
    const W = G.W, H = G.H, T = this.t, R = this.rv, r = this.res, f = this.f;
    const once = (k, at, fn) => { if (T >= at && !R.ev[k]) { R.ev[k] = 1; fn(); } };
    const name = (r.method === 'DRAW' ? 'DRAW' : (r.win ? f.p.look.name : f.o.look.name).toUpperCase() + ' WINS'), col = r.method === 'DRAW' ? '#f4efe1' : r.win ? '#ffe27a' : '#ff8a7a';
    const sub = { KO: 'BY KNOCKOUT', TKO: 'REFEREE STOPPAGE', UD: 'UNANIMOUS DECISION', SD: 'SPLIT DECISION', MD: 'MAJORITY DECISION', FINISH: r.finName, FORFEIT: 'BY FORFEIT', SUBMISSION: 'BY SUBMISSION' }[r.method] || '';
    const out = T > R.len - .4 ? 1 - (T - (R.len - .4)) / .4 : 1;
    ctx.globalAlpha = .5 * out; Gfx.rect(ctx, 0, 0, W, H, '#05060a'); ctx.globalAlpha = out;
    const burst = (x, y, n, cols, sp = 90) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = rnd(sp * .4, sp); R.fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: rnd(.5, 1.1), c: pick(cols) }); } };
    const conf = () => { if (r.win) for (let i = 0; i < 40; i++) R.fx.push({ x: rnd(0, W), y: rnd(-30, 0), vx: rnd(-10, 10), vy: rnd(20, 50), g: 20, t: rnd(1.5, 2.4), c: pick(['#ffe27a', '#ff7ac0', '#9fd3ff', '#9fffb0', '#f4efe1']), conf: 1 }); };
    let sc = Font.width(name, 3) < W - 20 ? 3 : 2;
    const cy = H / 2 - 12;
    if (R.style === 0) { // STAMP: slams down, shockwave
      const k = T < .1 ? Math.min(5, sc + 2) : T < .18 ? sc + 1 : sc;
      once('thud', .18, () => { Audio_.sfx('slam', 1); burst(W / 2, cy + 8, 26, ['#ffe27a', '#f4efe1', '#c9a020']); conf(); });
      if (T > .18 && T < .7) { const rr = (T - .18) * 260; ctx.globalAlpha = out * (1 - (T - .18) / .52); for (let a = 0; a < 6.28; a += .05) Gfx.px(ctx, W / 2 + Math.cos(a) * rr, cy + 8 + Math.sin(a) * rr * .45, col); ctx.globalAlpha = out; }
      Font.draw(ctx, name, W / 2, cy - (k - sc) * 3, col, { align: 'center', scale: k, outline: OUTL });
    } else if (R.style === 1) { // SLICE: two bars sweep in, light runs across
      const k = Math.min(1, T / .35), e = 1 - Math.pow(1 - k, 3);
      Gfx.rect(ctx, Math.round(-W + e * W), cy - 6, W, 4, col); Gfx.rect(ctx, Math.round(W - e * W), cy + 26, W, 4, col);
      once('swish', 0, () => Audio_.sfx('swish', 1.4)); once('hit', .35, () => { Audio_.sfx('snap', 1); conf(); });
      if (T > .3) { Font.draw(ctx, name, W / 2, cy, col, { align: 'center', scale: sc, outline: OUTL });
        const sx = (T - .45) * 380 - 40; if (sx > -40 && sx < W + 40) { ctx.globalAlpha = .55 * out; for (let i = 0; i < 6; i++) Gfx.rect(ctx, Math.round(sx + i), cy - 2, 2, 24, '#ffffff'); ctx.globalAlpha = out; } }
    } else if (R.style === 2) { // DROP: letters fall in one by one
      const x0 = W / 2 - Font.width(name, sc) / 2; let x = x0;
      [...name].forEach((ch, i) => {
        const at = .05 + i * .06, k = clamp((T - at) / .18, 0, 1), bounce = k < 1 ? -60 * (1 - k) * (1 - k) : Math.sin(Math.min(1, (T - at - .18) / .2) * Math.PI) * -3;
        once('l' + i, at + .18, () => { if (ch !== ' ') Audio_.sfx('jab', .35); });
        if (T >= at) Font.draw(ctx, ch, x, cy + bounce, col, { scale: sc, outline: OUTL });
        x += Font.width(ch + 'a', sc) - Font.width('a', sc);
      });
      once('done', .05 + name.length * .06 + .2, () => { Audio_.sfx('heavy', 1); conf(); });
    } else { // FIREWORKS
      for (let i = 0; i < 5; i++) once('fw' + i, .1 + i * .32, () => { Audio_.sfx('snap', .45); burst(rnd(40, W - 40), rnd(20, 70), 34, i % 2 ? ['#ff7ac0', '#ffe27a', '#ffffff'] : ['#9fd3ff', '#9fffb0', '#ffffff'], 70); });
      once('c', .4, conf);
      const a = clamp((T - .25) / .4, 0, 1); ctx.globalAlpha = a * out;
      Font.draw(ctx, name, W / 2, cy, col, { align: 'center', scale: sc, outline: OUTL }); ctx.globalAlpha = out;
    }
    if (T > .55 && sub) Font.draw(ctx, sub, W / 2, cy + 30, '#f4efe1', { align: 'center', outline: OUTL });
    for (const q of R.fx) { ctx.globalAlpha = out * Math.min(1, q.t * 2); Gfx.rect(ctx, Math.round(q.x), Math.round(q.y), q.conf ? 2 : 1, q.conf ? (Math.sin(q.t * 20) > 0 ? 2 : 1) : 1, q.c); }
    ctx.globalAlpha = 1;
    Font.draw(ctx, 'TAP TO SKIP', W / 2, H - 12 - G.safe.b, '#4a5070', { align: 'center' });
    if (UI.anyTap() && T > .3) this.t = Math.max(this.t, R.len);
  }
  draw(ctx) {
    const r = this.res, W = G.W, s = G.safe, f = this.f;
    if (this.cfg.mode !== 'scout' && this.t < this.rv.len) {
      BG.venue(ctx, WORLD_W / 2 - W / 2, G.t, f.venue, WORLD_W);
      const pl = f.p.look, op = f.o.look, win = r.win;
      drawFighter(ctx, win ? pl : op, POSE['win_' + ((win ? pl : op).victory || 'arms')] || POSE.win_arms, W / 2 - 30, FLOOR_Y, 1, {});
      drawFighter(ctx, win ? op : pl, POSE.down, W / 2 + 40, FLOOR_Y, -1, { tired: true, wear: 3, blood: Settings.data.blood });
      this.drawReveal(ctx); return;
    }
    BG.venue(ctx, WORLD_W / 2 - W / 2, G.t, f.venue, WORLD_W);
    ctx.fillStyle = 'rgba(5,6,10,.55)'; ctx.fillRect(0, 0, W, G.H);
    ctx.fillStyle = 'rgba(5,6,10,.7)'; ctx.fillRect(144 + G.safe.l, 0, W, G.H);
    // podium / aftermath
    const pl = f.p.look, op = f.o.look;
    const vp = POSE['win_' + (pl.victory || 'arms')] || POSE.win_arms;
    if (r.win) {
      Gfx.rect(ctx, 34 + s.l, 138, 60, 12, '#2a2440'); Gfx.rect(ctx, 34 + s.l, 138, 60, 2, '#f2c14e');
      drawFighter(ctx, pl, P({ hy: vp.hy + Math.sin(G.t * 3) * .5 }, vp), 64 + s.l, 138, 1, { robe: this.t > 1.5 && pl.robe !== 'none' ? true : false });
      drawFighter(ctx, op, POSE.kneel, 120 + s.l, FLOOR_Y, -1, { tired: true });
    } else {
      drawFighter(ctx, pl, POSE.kneel, 54 + s.l, FLOOR_Y, 1, { tired: true });
      const ov = POSE['win_' + (op.victory || 'arms')] || POSE.win_arms;
      drawFighter(ctx, op, ov, 110 + s.l, FLOOR_Y, -1, { robe: f.rival.cast === 'bram' && this.t > 1 });
    }
    const tx = 150 + s.l, tw = W - tx - 10 - s.r;
    Font.draw(ctx, r.win ? 'VICTORY' : r.method === 'DRAW' ? 'DRAW' : 'DEFEAT', tx, 10 + s.t, r.win ? '#f2c14e' : '#ff8a7a', { scale: 2, outline: OUTL });
    const mname = { KO: 'Knockout', TKO: 'Referee stoppage', UD: 'Unanimous decision', SD: 'Split decision', MD: 'Majority decision', DRAW: 'Draw', FINISH: r.finName, FORFEIT: 'Forfeit', SUBMISSION: 'Submission' }[r.method] || r.method;
    const when = r.decision || r.method === 'FORFEIT' ? '' : `  -  R${r.round} ${Math.floor((r.time || 0) / 60)}:${String(Math.floor((r.time || 0) % 60)).padStart(2, '0')}`;
    Font.draw(ctx, mname + when, tx, 30 + s.t, '#f4efe1');
    let y = 44 + s.t;
    if (r.decision) {
      const judges = ['Delgado', 'Fenwick', 'Moss'];
      if (r.close) {
        // round-by-round judges' cards
        Font.draw(ctx, 'JUDGE', tx, y, '#8a90a8'); for (let k = 0; k < r.cards[0].length; k++) Font.draw(ctx, 'R' + (k + 1), tx + 50 + k * 24, y, '#8a90a8'); Font.draw(ctx, 'TOTAL', tx + 50 + r.cards[0].length * 24, y, '#8a90a8');
        y += 10;
        r.cards.forEach((rs, j) => {
          Font.draw(ctx, judges[j], tx, y, '#c9c2b2');
          rs.forEach((c, k) => Font.draw(ctx, c[0] + '-' + c[1], tx + 50 + k * 24, y, c[0] > c[1] ? '#9fd3ff' : c[0] < c[1] ? '#ff9a8a' : '#f4efe1'));
          const t = r.totals[j]; Font.draw(ctx, t[0] + '-' + t[1], tx + 50 + rs.length * 24, y, t[0] > t[1] ? '#9fd3ff' : '#ff9a8a');
          y += 10;
        });
      } else { r.totals.forEach((t, j) => { Font.draw(ctx, judges[j] + '  ' + t[0] + '-' + t[1], tx, y, '#c9c2b2'); y += 10; }); }
      y += 4;
    }
    const ex = Font.wrap(r.explain, tw);
    UI.panel(ctx, tx - 4, y, tw + 8, ex.length * 10 + 8, '#1a1626', r.win ? '#3b4466' : '#7a3a3a');
    ex.forEach((l, i) => Font.draw(ctx, l, tx, y + 5 + i * 10, '#f4efe1'));
    y += ex.length * 10 + 14;
    Font.draw(ctx, `Landed ${r.stats.landed} - ${r.stats.oLanded}   Counters ${r.stats.counters}   Takedowns ${r.stats.tds}`, tx, Math.min(y, G.H - 44 - s.b), '#8a90a8');
    if (this.t < .8) return;
    const by = G.H - 28 - s.b;
    if (this.cfg.allowRematch !== false && UI.btn(ctx, tx, by, 100, 22, 'REMATCH', { color: '#2a3350' })) { const c2 = Object.assign({}, this.cfg, { skipIntro: true }); G.go(new FightScene(c2)); return; }
    if (UI.btn(ctx, W - 110 - s.r, by, 100, 22, 'CONTINUE ▶', { color: '#3a2e18' })) { this.cfg.onEnd && this.cfg.onEnd(r); }
  }
}

// ------------------------------------------------------------------ Wardrobe / creator
const W_TABS = { create: ['ID', 'BODY', 'HAIR', 'GEAR', 'WALKOUT'], normal: ['ID', 'BODY', 'HAIR', 'GEAR', 'WALKOUT', 'SETS', 'PRESETS'] };
class WardrobeScene {
  constructor(opt = {}) { this.opt = opt; this.mode = opt.create ? 'create' : 'normal'; this.tab = this.mode === 'create' ? 'ID' : 'GEAR'; this.view = 0; this.msg = null; this.setI = 0; }
  enter() { Audio_.play('town'); Audio_.ambience(['rain']); }
  rows() {
    const L = Game.look();
    const R = (lab, cat, key, list, fmt) => ({ lab, cat, key, list, fmt });
    switch (this.tab) {
      case 'ID': return [{ lab: 'Name', text: 'name', max: 14 }, { lab: 'Nickname', text: 'nick', max: 16 }, this.mode === 'create' ? { lab: 'Style', style: true } : null].filter(Boolean);
      case 'BODY': return [R('Skin tone', 'skin', 'skin', SKIN.map((c, i) => ({ id: i, n: 'Tone ' + (i + 1) }))), R('Build', 'build', 'build', ITEMS.build), R('Face', 'face', 'face', ITEMS.face), R('Nose', 'nose', 'nose', ITEMS.nose), R('Brow', 'brow', 'brow', ITEMS.brow)];
      case 'HAIR': return [R('Hairstyle', 'hair', 'hair', ITEMS.hair), R('Hair color', 'hairColor', 'hairColor', HAIRC_N.map((n, i) => ({ id: i, n }))), R('Facial hair', 'facial', 'facial', ITEMS.facial)];
      case 'GEAR': return [R('Gloves', 'gloves', 'gloves', ITEMS.gloves), R('Shorts cut', 'shortsCut', 'shortsCut', ITEMS.shortsCut), R('Pattern', 'shortsPat', 'shortsPat', ITEMS.shortsPat), R('Waistband', 'waist', 'waist', ITEMS.waist), R('Corner colors', 'corner', 'corner', CORNERS.map((c, i) => ({ id: i, n: c.n })))];
      case 'WALKOUT': return [R('Entrance robe', 'robe', 'robe', ITEMS.robe), R('Victory pose', 'victory', 'victory', ITEMS.victory)];
    }
    return [];
  }
  cycle(row, dir) {
    const L = Game.look(), list = row.list;
    let i = list.findIndex(o => o.id === L[row.key]);
    for (let k = 0; k < list.length; k++) {
      i = (i + dir + list.length) % list.length;
      const it = list[i];
      L[row.key] = it.id;
      if (Game.has(row.cat, it)) { this.msg = null; break; }
      // locked/unbought items preview but are flagged
      this.msg = it.lock ? 'LOCKED: ' + (it.how || 'Keep playing.') : 'BUY AT SECOND ROUND SPORTS - $' + it.price;
      break;
    }
    Audio_.sfx('ui');
  }
  validLook() {
    // never leave a locked piece equipped
    const L = Game.look();
    for (const cat of ['gloves', 'shortsPat', 'waist', 'robe', 'victory']) { const it = ITEMS[cat].find(o => o.id === L[cat]); if (it && !Game.has(cat, it)) L[cat] = ITEMS[cat][0].id; }
    if (L.robe === 'none' && this.mode === 'create') L.robe = 'hoodie';
  }
  leave() { this.validLook(); Game.saveAll(); if (this.opt.back) this.opt.back(); }
  draw(ctx) {
    const W = G.W, s = G.safe, L = Game.look();
    BG.gym(ctx, G.t, { bulb: 'lit', chapter: 1, ladder: false });
    ctx.fillStyle = 'rgba(8,10,18,.78)'; ctx.fillRect(0, 0, W, G.H);
    UI.title(ctx, this.mode === 'create' ? 'WHO WALKED IN THIS MORNING?' : 'WARDROBE', 6);
    // ---- preview
    const px = 8 + s.l, py = 22, pw = 116, ph = 134;
    UI.panel(ctx, px, py, pw, ph, '#141826', '#3b4466');
    const views = ['STANCE', 'WALKOUT', 'PORTRAIT', 'VICTORY'];
    if (!this.pv) [this.pv, this.pvc] = makeCanvas(58, 66);
    const c = this.pvc; c.clearRect(0, 0, 58, 66);
    const v = views[this.view];
    if (v === 'PORTRAIT') { ctx.drawImage(Portrait.get('player', L, ['neutral', 'amused', 'angry', 'vulnerable'][Math.floor(G.t / 1.6) % 4], (G.t % 3) < .12), px + 18, py + 14, 80, 88); }
    else {
      let pose = POSE.guard;
      if (v === 'WALKOUT') pose = walkPose(POSE.stand, G.t * 1.4, 1, G.t);
      else if (v === 'VICTORY') pose = POSE['win_' + L.victory] || POSE.win_arms;
      else pose = P({ hy: 27 + Math.sin(G.t * 2.4) * .45 }, POSE.guard);
      drawFighter(c, L, pose, 29, 62, Math.floor(G.t / 4) % 2 ? -1 : 1, { robe: v === 'WALKOUT' });
      ctx.drawImage(this.pv, px + 1, py + 1, 116, 132);
    }
    if (UI.btn(ctx, px, py + ph + 4, pw, 16, 'VIEW: ' + v + ' ▶')) this.view = (this.view + 1) % views.length;
    // ---- tabs
    const tabs = W_TABS[this.mode];
    const tx = px + pw + 8, tw = W - tx - 8 - s.r;
    const tabw = Math.floor(tw / tabs.length);
    tabs.forEach((t, i) => { if (UI.btn(ctx, tx + i * tabw, 20, tabw - 2, 15, ({ WALKOUT: 'ROBE', PRESETS: 'SAVED' })[t] || t, { sel: this.tab === t, color: '#1a1f30' })) { this.tab = t; this.msg = null; } });
    let y = 42;
    if (this.tab === 'SETS') return this.drawSets(ctx, tx, tw, y);
    if (this.tab === 'PRESETS') return this.drawPresets(ctx, tx, tw, y);
    for (const row of this.rows()) {
      Font.draw(ctx, row.lab, tx + 2, y + 5, '#c9c2b2');
      const vx = tx + 80, vw = tw - 80;
      if (row.text) {
        if (UI.btn(ctx, vx, y, vw, 17, (L[row.text] || '-') + '  (EDIT)', { color: '#1e2438' })) askText(row.lab, L[row.text], row.max, v => { if (v) { L[row.text] = v; Game.saveAll(); } });
      } else if (row.style) {
        const keys = Object.keys(STYLES), st = Game.c().style || L.style || 'counter';
        if (UI.btn(ctx, vx, y, 20, 17, '<')) { L.style = keys[(keys.indexOf(L.style) + keys.length - 1) % keys.length]; }
        Font.draw(ctx, STYLES[L.style].n, vx + vw / 2, y + 5, '#f2c14e', { align: 'center' });
        if (UI.btn(ctx, vx + vw - 20, y, 20, 17, '>')) { L.style = keys[(keys.indexOf(L.style) + 1) % keys.length]; }
        y += 19; Font.wrap(STYLES[L.style].desc, tw - 6).forEach(l => { Font.draw(ctx, l, tx + 2, y + 2, '#8a90a8'); y += 9; });
        y -= 19;
      } else {
        const it = row.list.find(o => o.id === L[row.key]) || row.list[0];
        const ok = Game.has(row.cat, it);
        if (UI.btn(ctx, vx, y, 20, 17, '<')) this.cycle(row, -1);
        if (row.key === 'skin') Gfx.rect(ctx, vx + 26, y + 4, 9, 9, SKIN[L.skin]);
        if (row.key === 'hairColor') Gfx.rect(ctx, vx + 26, y + 4, 9, 9, HAIRC[L.hairColor]);
        if (row.key === 'corner') { Gfx.rect(ctx, vx + 26, y + 4, 5, 9, CORNERS[L.corner].a); Gfx.rect(ctx, vx + 31, y + 4, 4, 9, CORNERS[L.corner].b); }
        Font.draw(ctx, (ok ? '' : (it.lock ? '[LOCKED] ' : '[$' + it.price + '] ')) + it.n, vx + vw / 2 + 6, y + 5, ok ? '#f4efe1' : '#ff9a8a', { align: 'center' });
        if (UI.btn(ctx, vx + vw - 20, y, 20, 17, '>')) this.cycle(row, 1);
      }
      y += 21;
    }
    if (this.msg) { Font.wrap(this.msg, tw).forEach((l, i) => Font.draw(ctx, l, tx + 2, G.H - 44 - s.b + i * 9, '#ff9a8a')); }
    if (this.tab === 'GEAR' || this.tab === 'WALKOUT') Font.draw(ctx, 'Looks only. Gear with bonuses is in MY GYM.', tx + 2, G.H - 52 - s.b, '#6a7090');
    if (this.mode === 'create') { if (UI.btn(ctx, W - 100 - s.r, G.H - 26 - s.b, 92, 20, 'DONE ▶', { color: '#3a2e18' })) this.leave(); }
    else if (UI.back(ctx)) this.leave();
    if (this.mode === 'create' && UI.backPressed) this.leave();
  }
  drawSets(ctx, tx, tw, y) {
    const s = G.safe, L = Game.look();
    OUTFIT_SETS.forEach((o, i) => {
      const ok = Game.S.unlocks[o.lock];
      if (UI.btn(ctx, tx, y + i * 15, tw, 13, (ok ? '' : '[LOCKED] ') + o.n, { left: true, sel: this.setI === i, color: '#1e2438' })) this.setI = i;
    });
    const o = OUTFIT_SETS[this.setI], ok = Game.S.unlocks[o.lock];
    let yy = y + OUTFIT_SETS.length * 15 + 3;
    Font.wrap(o.story, tw).slice(0, 3).forEach(l => { Font.draw(ctx, l, tx + 2, yy, '#c9c2b2'); yy += 9; });
    if (ok) { if (UI.btn(ctx, tx, G.H - 28 - s.b, 110, 20, 'WEAR THIS SET', { color: '#3a2e18' })) { Object.assign(L, o.set); Game.saveAll(); G.toast('Wearing: ' + o.n); } }
    else Font.draw(ctx, 'Unlock through the story, relationships and bouts.', tx + 2, G.H - 22 - s.b, '#ff9a8a');
    if (UI.back(ctx)) this.leave();
  }
  drawPresets(ctx, tx, tw, y) {
    const S = Game.S, keys = ['skin', 'build', 'face', 'nose', 'brow', 'hair', 'hairColor', 'facial', 'gloves', 'shortsCut', 'shortsPat', 'waist', 'corner', 'robe', 'victory'];
    for (let i = 0; i < 3; i++) {
      const p = S.presets[i], yy = y + i * 34;
      UI.panel(ctx, tx, yy, tw, 30, '#141826', '#3b4466');
      Font.draw(ctx, 'OUTFIT ' + (i + 1), tx + 6, yy + 4, '#f2c14e');
      Font.draw(ctx, p ? `${ITEMS.robe.find(o => o.id === p.robe).n}, ${ITEMS.gloves.find(o => o.id === p.gloves).n}` : 'Empty', tx + 6, yy + 16, '#c9c2b2');
      if (UI.btn(ctx, tx + tw - 104, yy + 6, 48, 18, 'SAVE')) { const o = {}; keys.forEach(k => o[k] = Game.look()[k]); S.presets[i] = o; Game.saveAll(); G.toast('Saved outfit ' + (i + 1)); }
      if (p && UI.btn(ctx, tx + tw - 52, yy + 6, 48, 18, 'WEAR')) { Object.assign(Game.look(), p); this.validLook(); Game.saveAll(); G.toast('Wearing outfit ' + (i + 1)); }
    }
    if (UI.back(ctx)) this.leave();
  }
}

// ------------------------------------------------------------------ Journal
class JournalScene {
  constructor(back) { this.back = back; this.tab = 'CLUES'; this.sel = 0; }
  draw(ctx) {
    const W = G.W, s = G.safe, J = Game.S.journal;
    // paper journal look
    ctx.fillStyle = '#2a1e16'; ctx.fillRect(0, 0, W, G.H);
    Gfx.rect(ctx, 8 + s.l, 18, W - 16 - s.l - s.r, G.H - 22, '#e9dfc4'); Gfx.rect(ctx, W / 2 - 1, 18, 2, G.H - 22, '#c9b98f');
    for (let y = 40; y < G.H - 6; y += 10) Gfx.rect(ctx, 12 + s.l, y, W - 24 - s.l - s.r, 1, '#d9cba8');
    const tabs = ['RIVALRY', 'CLUES', 'POSTERS', 'RESULTS', 'OUTFITS', 'MOVES'];
    const bx = 60 + s.l, tw = Math.floor((W - bx - 8 - s.r) / tabs.length);
    tabs.forEach((t, i) => { if (UI.btn(ctx, bx + i * tw, 3 + s.t, tw - 2, 14, t, { sel: this.tab === t, color: '#3a2a1e' })) { this.tab = t; this.sel = 0; } });
    const lx = 16 + s.l, rx = W / 2 + 8, cw = W / 2 - 24 - s.r;
    const ink = '#2a1e16', faded = '#8a7a5a';
    if (this.tab === 'CLUES') {
      const got = CLUES.filter(c => J.clues[c.id]);
      Font.draw(ctx, `THE FORTY-THREE SECONDS  (${got.length}/${CLUES.length})`, lx, 24, '#7a2a28');
      CLUES.forEach((c, i) => { const has = J.clues[c.id]; if (i > 11) return; const y = 34 + i * 10; if (has && UI.clicked(lx, y, W / 2 - 24, 10)) this.sel = i; Font.draw(ctx, (has ? (this.sel === i ? '▶ ' : '- ') + c.n : '- ???'), lx, y + 1, has ? ink : faded); });
      const c = CLUES[this.sel];
      if (c && J.clues[c.id]) { let y = 24; Font.draw(ctx, c.n.toUpperCase(), rx, y, '#7a2a28'); y += 12; Font.wrap(c.t, cw).forEach(l => { Font.draw(ctx, l, rx, y, ink); y += 10; }); }
      else Font.wrap('Clues about the disputed title night fill in as you play. Ask around town. Look closely at old photos and posters.', cw).forEach((l, i) => Font.draw(ctx, l, rx, 24 + i * 10, faded));
    }
    if (this.tab === 'POSTERS') {
      const got = POSTERS.filter(p => J.posters[p.id]).length;
      Font.draw(ctx, `POSTERS FOUND  ${got}/${POSTERS.length}`, lx, 24, '#7a2a28');
      POSTERS.forEach((p, i) => {
        const x = lx + (i % 5) * 34, y = 36 + Math.floor(i / 5) * 46, has = J.posters[p.id];
        if (has) { drawPosterArt(ctx, p, x, y, 30, 42); if (UI.clicked(x, y, 30, 42)) this.sel = i; if (this.sel === i) Gfx.rect(ctx, x, y + 43, 30, 2, '#c23b3b'); }
        else { Gfx.rect(ctx, x, y, 30, 42, '#d9cba8'); Font.draw(ctx, '?', x + 15, y + 17, faded, { align: 'center' }); }
      });
      const p = POSTERS[this.sel];
      if (p && J.posters[p.id]) { let y = 24; Font.draw(ctx, p.title, rx, y, '#7a2a28'); y += 11; for (const [h, t] of [['WHO', p.who], ['THE TOWN REMEMBERS', p.mem], ['WHY IT WAS KEPT', p.kept]]) { Font.draw(ctx, h, rx, y, faded); y += 9; Font.wrap(t, cw).forEach(l => { Font.draw(ctx, l, rx, y, ink); y += 9; }); y += 2; } }
      else Font.wrap('Old fight posters hide all over Greyhaven. Visit places and use SEARCH. Each one was kept by somebody for a reason.', cw).forEach((l, i) => Font.draw(ctx, l, rx, 24 + i * 10, faded));
    }
    if (this.tab === 'RIVALRY') {
      const c = Game.S.career, kitLook = CAST.kit.look;
      ctx.drawImage(Portrait.get('kit', kitLook, (c && c.rel.kit >= 2) ? 'amused' : 'neutral'), lx, 24);
      Font.draw(ctx, 'KIT NAVARRO', lx + 46, 26, '#7a2a28'); Font.draw(ctx, '"Second Wind"', lx + 46, 36, ink);
      Font.draw(ctx, c ? 'Bond: ' + ['Strangers', 'Acquainted', 'Friendly', 'Close', 'Family'][clamp(c.rel.kit + 1, 0, 4)] : 'Not met yet', lx + 46, 48, faded);
      let y = 72; (J.rivalry.length ? J.rivalry : ['You have not met your rival yet.']).slice(-9).forEach(t => { Font.wrap('- ' + t, W / 2 - 30).forEach(l => { if (y < G.H - 10) Font.draw(ctx, l, lx, y, ink); y += 9; }); });
      Font.draw(ctx, 'PEOPLE OF GREYHAVEN', rx, 24, '#7a2a28');
      ['ada', 'june', 'soap', 'kit'].forEach((k, i) => { const r = c ? (c.rel[k] || 0) : 0; ctx.drawImage(Portrait.get(k, CAST[k].look, r >= 2 ? 'amused' : 'neutral'), 4, 2, 32, 34, rx + i * 40, 36, 32, 34); for (let h = 0; h < 5; h++) Font.draw(ctx, '♥', rx + i * 40 + h * 6 + 1, 74, h < r ? '#c23b3b' : '#c9b98f'); Font.draw(ctx, CAST[k].name.split(' ')[0], rx + i * 40 + 16, 84, ink, { align: 'center' }); });
    }
    if (this.tab === 'RESULTS') {
      Font.draw(ctx, 'FIGHT RECORD', lx, 24, '#7a2a28');
      const c = Game.S.career; if (c) Font.draw(ctx, `Career: ${c.wins}-${c.losses}   Exhibitions won: ${c.exWins}`, rx, 24, ink);
      J.results.slice(0, 13).forEach((r, i) => { const y = 36 + i * 10, x = i < 13 ? lx : rx; Font.draw(ctx, `${r.win ? 'W' : 'L'}  ${r.opp}  (${r.m})  ${r.label}`, x, y, r.win ? '#2f5d3f' : '#7a2a28'); });
      if (!J.results.length) Font.draw(ctx, 'No fights yet.', lx, 36, faded);
    }
    if (this.tab === 'MOVES') {
      Font.draw(ctx, 'PAD + BUTTON', lx, 24, '#7a2a28');
      [['UP + STRIKE', 'Uppercut. Big stun.'], ['DOWN + STRIKE', 'Body shot. Drains gas.'], ['DOWN + KICK', 'Leg kick. Slows them.'], ['UP + KICK', 'Spin kick. Slow, huge.'], ['HOLD + LET GO', 'Heavy strike or kick.'], ['ELBOW', 'Cuts. SUBMIT on ground.']].forEach(([k, t], i) => { Font.draw(ctx, k, lx, 36 + i * 20, ink); Font.draw(ctx, t, lx + 6, 45 + i * 20, faded); });
      let y = 24; Font.draw(ctx, 'SIGNATURE FINISHES', rx, y, '#7a2a28'); y += 12;
      const got = J.sigs || {};
      const ents = Object.entries(SIGS), tight = ents.reduce((n, [, S]) => n + 1 + Font.wrap(S.how, cw - 6).length, 0) * 9 + 36 > G.H - 14;
      for (const [k, S] of ents) { Font.draw(ctx, (got[k] ? '★ ' : '- ') + S.n + (got[k] ? '  x' + got[k] : ''), rx, y, ink); y += tight ? 8 : 10; Font.wrap(S.how, cw - 6).forEach(l => { Font.draw(ctx, l, rx + 6, y, faded); y += tight ? 8 : 9; }); y += tight ? 1 : 3; }
    }
    if (this.tab === 'OUTFITS') {
      Font.draw(ctx, 'UNLOCKED PIECES', lx, 24, '#7a2a28');
      let y = 36;
      for (const cat of ['gloves', 'shortsPat', 'waist', 'robe']) for (const it of ITEMS[cat]) if ((it.lock || it.price) && y < G.H - 8) { const ok = Game.has(cat, it); Font.draw(ctx, (ok ? '★ ' : '- ') + it.n + (ok ? '' : it.lock ? ' (locked)' : ' ($' + it.price + ')'), lx, y, ok ? ink : faded); y += 9; }
      y = 24; Font.draw(ctx, 'HANDMADE SETS', rx, y, '#7a2a28'); y += 12;
      OUTFIT_SETS.forEach(o => { const ok = Game.S.unlocks[o.lock]; Font.draw(ctx, (ok ? '★ ' : '- ') + o.n, rx, y, ok ? ink : faded); y += 10; if (ok) { Font.wrap(o.story, cw).slice(0, 3).forEach(l => { Font.draw(ctx, l, rx + 6, y, faded); y += 9; }); } });
    }
    if (UI.back(ctx)) this.back();
  }
}
function drawPosterArt(ctx, p, x, y, w, h) {
  Gfx.rect(ctx, x, y, w, h, '#f1e8cf'); Gfx.rect(ctx, x + 1, y + 1, w - 2, Math.round(h * .45), p.c || '#c23b3b');
  const a = CAST[p.a], b = CAST[p.b];
  if (a) ctx.drawImage(Portrait.get(a.port || p.a, a.look, 'angry'), 6, 4, 28, 30, x + 1, y + 2, Math.round(w * .45), Math.round(h * .42));
  if (b) ctx.drawImage(Portrait.get(b.port || p.b, b.look, 'angry'), 6, 4, 28, 30, x + w - 1 - Math.round(w * .45), y + 2, Math.round(w * .45), Math.round(h * .42));
  Gfx.rect(ctx, x + 3, y + Math.round(h * .55), w - 6, 2, '#2a1e16'); Gfx.rect(ctx, x + 5, y + Math.round(h * .55) + 5, w - 10, 1, '#5a4a3a'); Gfx.rect(ctx, x + 5, y + Math.round(h * .55) + 9, w - 14, 1, '#5a4a3a');
  Gfx.rect(ctx, x + w / 2 - 3, y + h - 7, 6, 3, p.c || '#c23b3b');
}
