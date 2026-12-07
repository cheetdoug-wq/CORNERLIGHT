// ------------------------------------------------------------------ ARCADE (v1.18)
// Survival (how many in a row?), an 8-fighter Tournament, and two quick mini-games: Speed Bag and Pad Work.
Object.assign(Spr, {
  joy(ctx, x, y, t) { // arcade stick
    Gfx.rect(ctx, x + 2, y + 10, 16, 7, '#14141c'); Gfx.rect(ctx, x + 3, y + 11, 14, 5, '#c23b3b'); Gfx.rect(ctx, x + 3, y + 11, 14, 1, '#ff7a6a');
    const lean = Math.sin(t * 3) > 0 ? 1 : -1;
    Gfx.rect(ctx, x + 9 + lean, y + 4, 2, 7, '#14141c'); Gfx.circle(ctx, x + 10 + lean * 2, y + 4, 3, '#14141c'); Gfx.circle(ctx, x + 10 + lean * 2, y + 4, 2, '#f2c14e');
    Gfx.rect(ctx, x + 13, y + 12, 2, 2, Math.sin(t * 6) > 0 ? '#5ae0ff' : '#2a6ad8'); Gfx.rect(ctx, x + 5, y + 12, 2, 2, '#f4efe1');
  },
  trophy(ctx, x, y, t) {
    Gfx.rect(ctx, x + 4, y + 1, 12, 8, '#7a4a10'); Gfx.rect(ctx, x + 5, y + 1, 10, 7, '#f2c14e'); Gfx.rect(ctx, x + 6, y + 2, 2, 5, '#ffe9a0');
    Gfx.rect(ctx, x + 1, y + 2, 3, 1, '#c8901a'); Gfx.rect(ctx, x + 1, y + 2, 1, 4, '#c8901a'); Gfx.rect(ctx, x + 16, y + 2, 3, 1, '#c8901a'); Gfx.rect(ctx, x + 18, y + 2, 1, 4, '#c8901a');
    Gfx.rect(ctx, x + 9, y + 9, 2, 3, '#c8901a'); Gfx.rect(ctx, x + 5, y + 12, 10, 4, '#4a2f22'); Gfx.rect(ctx, x + 6, y + 13, 8, 1, '#f2c14e');
    if (Math.sin(t * 5) > .6) Gfx.rect(ctx, x + 14, y, 1, 1, '#ffffff');
  },
  flame(ctx, x, y, t) {
    const f = Math.floor(t * 8) % 2;
    Gfx.poly(ctx, [[x + 10, y], [x + 16, y + 8 + f], [x + 15, y + 15], [x + 5, y + 15], [x + 4, y + 8], [x + 7, y + 4 - f]], '#c23b3b');
    Gfx.poly(ctx, [[x + 10, y + 5], [x + 13, y + 10], [x + 12, y + 15], [x + 8, y + 15], [x + 7, y + 10]], '#f6a63a');
    Gfx.rect(ctx, x + 9, y + 11, 2, 4, '#ffe27a');
  },
  bag(ctx, x, y, t) { // speed bag
    Gfx.rect(ctx, x + 1, y, 18, 2, '#4a2f22'); Gfx.rect(ctx, x + 9, y + 2, 2, 2, '#9aa0aa');
    const sw = Math.round(Math.sin(t * 10) * 2);
    Gfx.circle(ctx, x + 10 + sw, y + 8, 5, '#14141c'); Gfx.circle(ctx, x + 10 + sw, y + 8, 4, '#c23b3b'); Gfx.rect(ctx, x + 8 + sw, y + 6, 2, 2, '#ff8a7a');
    Gfx.rect(ctx, x + 9 + sw, y + 13, 2, 3, '#14141c');
  },
  mitt(ctx, x, y, t) { // focus mitt
    const pop = Math.sin(t * 6) > 0 ? 1 : 0;
    Gfx.circle(ctx, x + 10, y + 8, 7, '#14141c'); Gfx.circle(ctx, x + 10, y + 8, 6, '#2c5fae'); Gfx.circle(ctx, x + 10, y + 8, 3, '#f4efe1'); Gfx.circle(ctx, x + 10, y + 8, 1, '#c23b3b');
    if (pop) { Gfx.rect(ctx, x + 1, y + 1, 2, 1, '#ffe27a'); Gfx.rect(ctx, x + 17, y + 2, 2, 1, '#ffe27a'); Gfx.rect(ctx, x + 18, y + 13, 1, 2, '#ffe27a'); }
  },
});

const Arcade = {
  stats() { const st = (Game.S.career && Game.c().stats) || {}; const o = {}; for (const k of ['str', 'kick', 'wres', 'cardio']) o[k] = Math.max(2, st[k] || 0); return o; },
  look() { return Object.assign({}, Game.look(), { style: (Game.S.quick && Game.S.quick.style) || Game.look().style }); },
  venue() { const open = QUICK_MAPS.map(m => m[0]).filter(k => k !== 'auto' && Game.mapOpen(k)); return open[Math.floor(Math.random() * open.length)] || 'local'; },
  oStats(id, plus) { const R = RIVALS[id], o = {}; for (const k in R.stats) o[k] = Math.min(10, R.stats[k] + plus); return o; },
  name(id) { return id === 'you' ? Game.look().name : CAST[RIVALS[id].cast].look.name; },
  rec() { const S = Game.S; return S.arcade || (S.arcade = { surv: 0, tWins: 0, tPlayed: 0, bag: 0, pads: 0 }); },
};

// ---------------------------------------------------------------- hub
class ArcadeScene {
  enter() { Audio_.play('title'); }
  draw(ctx) {
    const W = G.W, H = G.H, s = G.safe, t = G.t, R = Arcade.rec();
    ctx.fillStyle = '#0e0a18'; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 18; i++) { const x = (i * 53 + t * 20) % (W + 40) - 20; Gfx.rect(ctx, x, 150 + (i % 3) * 8, 14, 2, ['#3a1e4a', '#1e2a4a', '#4a1e2a'][i % 3]); }
    if (UI.back(ctx)) return G.go(new TitleScene());
    Font.draw(ctx, 'ARCADE', W / 2, 8 + s.t, '#ff7aa8', { align: 'center', scale: 2, outline: OUTL });
    const cards = [
      { n: 'SURVIVAL', ic: 'flame', col: '#3a1418', d: 'One round each. Health carries over. How far can you go?', best: R.surv ? 'BEST: ' + R.surv + ' WINS' : 'NO RUNS YET', go: () => G.go(new SurvivalScene(true)) },
      { n: 'TOURNAMENT', ic: 'trophy', col: '#3a2a10', d: '8 fighters, 3 wins to the cup. The final is 3 rounds.', best: R.tWins ? 'CUPS WON: ' + R.tWins : 'NO CUPS YET', go: () => G.go(new TourneyScene(true)) },
      { n: 'SPEED BAG', ic: 'bag', col: '#1a2440', d: 'Tap on the beat. Keep the combo going for 30 seconds.', best: R.bag ? 'BEST: ' + R.bag : 'NO SCORE YET', go: () => G.go(new SpeedBagScene()) },
      { n: 'PAD WORK', ic: 'mitt', col: '#14302a', d: 'Soap calls it, you throw it. Three mistakes and you are out.', best: R.pads ? 'BEST: ' + R.pads : 'NO SCORE YET', go: () => G.go(new PadsScene()) },
    ];
    const x0 = 8 + s.l, aw = W - x0 - 8 - s.r, gap = 4, cw = Math.floor((aw - gap) / 2), ch = 62, y0 = 32 + s.t;
    cards.forEach((c, i) => {
      const x = x0 + (i % 2) * (cw + gap), y = y0 + Math.floor(i / 2) * (ch + gap);
      const hit = UI.btn(ctx, x, y, cw, ch, '', { color: c.col });
      const dn = UI.pressed(x, y, cw, ch) ? 1 : 0;
      Spr[c.ic](ctx, x + 6, y + 6 + dn, t);
      Font.draw(ctx, c.n, x + 30, y + 7 + dn, '#ffffff', { outline: OUTL });
      Font.draw(ctx, c.best, x + 30, y + 17 + dn, '#f2c14e');
      Font.wrap(c.d, cw - 12).slice(0, 3).forEach((l, k) => Font.draw(ctx, l, x + 6, y + 30 + k * 9 + dn, '#c9c2b2'));
      if (UI._r && UI._r.length) UI._r[UI._r.length - 1].label = c.n;
      if (hit) { Audio_.sfx('ui'); c.go(); }
    });
  }
}

// ---------------------------------------------------------------- SURVIVAL
const SURV_ORDER = ['moreno', 'kit', 'grady', 'bram', 'sora', 'jett', 'kit2', 'moreno2', 'bossBram', 'jett2', 'bossVictor', 'bossSoap', 'bossAda'];
class SurvivalScene {
  constructor(fresh) { if (fresh || !SurvivalScene.run) SurvivalScene.run = { wave: 1, hp: 100, won: 0 }; this.run = SurvivalScene.run; }
  enter() { Audio_.play('tension'); }
  oppId() { return SURV_ORDER[Math.min(SURV_ORDER.length - 1, this.run.wave - 1)]; }
  fight() {
    const run = this.run, id = this.oppId(), plus = Math.max(0, run.wave - SURV_ORDER.length);
    BG.rollWeather();
    let F;
    F = new FightScene({ mode: 'arcade', rival: id, venue: Arcade.venue(), playerLook: Arcade.look(), playerStyle: Arcade.look().style, playerStats: Arcade.stats(), oStats: Arcade.oStats(id, plus), rounds: 1, roundLen: 60, cornerName: 'soap', boss: id.startsWith('boss'),
      onEnd: res => {
        Game.record(res, 'Survival');
        if (res.win) { run.won++; if (run.won >= 5) Game.trophy('surv5'); if (run.won >= 10) Game.trophy('surv10'); run.wave++; run.hp = Math.min(100, Math.max(F.p.hp, 1) + 30); G.go(new SurvivalScene()); }
        else { run.over = true; G.go(new SurvivalScene()); }
      } });
    F.p.hp = F.p.dmgTrail = run.hp;
    G.go(F);
  }
  draw(ctx) {
    const W = G.W, H = G.H, s = G.safe, t = G.t, run = this.run, R = Arcade.rec();
    ctx.fillStyle = '#140a0c'; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 30; i++) { const x = (i * 37) % W, y = H - ((t * (20 + i % 5 * 8) + i * 23) % 90); Gfx.px(ctx, x, y, i % 2 ? '#c23b3b' : '#f6a63a'); }
    Font.draw(ctx, 'SURVIVAL', W / 2, 8 + s.t, '#ff7a4a', { align: 'center', scale: 2, outline: OUTL });
    if (run.over) {
      if (!run.paid) {
        run.paid = true; const coins = run.won * 8; Game.addCoins(coins); run.coins = coins;
        run.best = run.won > R.surv; if (run.best) R.surv = run.won; Game.saveAll();
      }
      Font.draw(ctx, 'RUN OVER', W / 2, 44, '#f4efe1', { align: 'center', scale: 2, outline: OUTL });
      Font.draw(ctx, run.won + (run.won === 1 ? ' WIN IN A ROW' : ' WINS IN A ROW'), W / 2, 70, '#ffe27a', { align: 'center' });
      if (run.best && run.won) Font.draw(ctx, Math.sin(t * 6) > 0 ? '★ NEW BEST ★' : '', W / 2, 82, '#ffe27a', { align: 'center' });
      Font.draw(ctx, '+' + run.coins + ' COINS', W / 2, 96, '#f2c14e', { align: 'center' });
      Font.draw(ctx, 'BEST: ' + R.surv, W / 2, 108, '#8a90a8', { align: 'center' });
      const by = H - 28 - s.b;
      if (UI.btn(ctx, W / 2 - 104, by, 100, 20, 'ARCADE', { color: '#1e2438' })) G.go(new ArcadeScene());
      if (UI.btn(ctx, W / 2 + 4, by, 100, 20, 'TRY AGAIN ▶', { color: '#7a2a28' })) { SurvivalScene.run = null; G.go(new SurvivalScene(true)); }
      return;
    }
    if (UI.back(ctx, run.wave > 1 ? 'GIVE UP' : 'BACK')) { if (run.wave > 1) { run.over = true; } else G.go(new ArcadeScene()); return; }
    const id = this.oppId(), C = CAST[RIVALS[id].cast];
    Font.draw(ctx, 'FIGHT ' + run.wave, W / 2, 30 + s.t, '#f4efe1', { align: 'center' });
    // you vs next
    if (!this.cv || this.cvW !== W) { [this.cv, this.cc] = makeCanvas(W, 80); this.cvW = W; }
    const c = this.cc; c.clearRect(0, 0, W, 80);
    drawFighter(c, Arcade.look(), P({ hy: 27 + Math.sin(t * 2.4) * .5 }, POSE.guard), W / 2 - 60, 76, 1, { scale: 1.1 });
    drawFighter(c, C.look, P({ hy: 27 + Math.sin(t * 2.4 + 1) * .5 }, POSE.guard), W / 2 + 60, 76, -1, { scale: 1.1 });
    ctx.drawImage(this.cv, 0, 38);
    Font.draw(ctx, 'VS', W / 2, 70, '#ffe27a', { align: 'center', scale: 2, outline: OUTL });
    Font.draw(ctx, C.look.name.toUpperCase(), W / 2 + 60, 120, id.startsWith('boss') ? '#ff5a4a' : '#ff9a8a', { align: 'center', outline: OUTL });
    if (id.startsWith('boss')) Font.draw(ctx, 'BOSS', W / 2 + 60, 128, '#ff5a4a', { align: 'center' });
    // your health going in
    const hx = W / 2 - 90, hy = 120;
    Font.draw(ctx, 'YOUR HEALTH', hx + 30, hy - 1, '#9fffb0', { align: 'center', outline: OUTL });
    Gfx.rect(ctx, hx, hy + 8, 60, 5, OUTL); Gfx.rect(ctx, hx + 1, hy + 9, Math.round(58 * run.hp / 100), 3, run.hp > 50 ? '#5ac85a' : run.hp > 25 ? '#e8b923' : '#e8302a');
    Font.draw(ctx, run.won ? run.won + ' DOWN  -  +30 HEALTH AFTER EACH WIN' : 'Win and you heal 30 before the next one.', W / 2, 140, '#8a90a8', { align: 'center' });
    if (UI.btn(ctx, W / 2 - 50, H - 28 - s.b, 100, 22, 'FIGHT ▶', { color: '#7a2a28' })) this.fight();
  }
}

// ---------------------------------------------------------------- TOURNAMENT
const TOURNEY_POOL = ['moreno', 'kit', 'grady', 'bram', 'sora', 'jett', 'moreno2', 'kit2', 'jett2', 'bossVictor'];
const TOURNEY_NAMES = ['HARBOR CUP', 'LANTERN CUP', 'STORM CUP', 'GULL CUP', 'BREAKWATER CUP'];
class TourneyScene {
  constructor(fresh) {
    const S = Game.S;
    if (!S.tourney || (S.tourney.done && fresh)) {
      const pool = TOURNEY_POOL.slice().sort(() => Math.random() - .5);
      const field = ['you'].concat(pool.slice(0, 7)).sort(() => Math.random() - .5);
      S.tourney = { name: TOURNEY_NAMES[Math.floor(Math.random() * TOURNEY_NAMES.length)], r: [field], stage: 0, out: false, done: false };
      Arcade.rec().tPlayed++; Game.saveAll();
    }
    this.T = S.tourney;
  }
  enter() { Audio_.play('title'); }
  myMatch() { const R = this.T.r[this.T.stage]; const i = R.indexOf('you'); if (i < 0) return null; return R[i ^ 1]; }
  sim(a, b) { // an AI vs AI match: better stats usually win
    const sc = id => { const st = RIVALS[id].stats; return st.str + st.kick + st.wres + st.cardio; };
    const pa = sc(a), pb = sc(b); return Math.random() < (pa + 4) / (pa + pb + 8) ? a : b;
  }
  advance(myWin) { // finish this stage: my result + every other match
    const T = this.T, R = T.r[T.stage], next = [];
    for (let i = 0; i < R.length; i += 2) {
      const a = R[i], b = R[i + 1];
      if (a === 'you' || b === 'you') next.push(myWin ? 'you' : (a === 'you' ? b : a));
      else next.push(this.sim(a, b));
    }
    T.r.push(next); T.stage++;
    if (!myWin) T.out = true;
    while (T.out && T.r[T.stage].length > 1) { const Rr = T.r[T.stage], n = []; for (let i = 0; i < Rr.length; i += 2) n.push(this.sim(Rr[i], Rr[i + 1])); T.r.push(n); T.stage++; }
    if (T.r[T.stage].length === 1) this.wrap();
    Game.saveAll();
  }
  wrap() {
    const T = this.T, champ = T.r[T.stage][0] === 'you';
    const reach = T.r.reduce((m, r, i) => (r.includes('you') ? i : m), 0); // 0 = lost in QF, 1 = lost SF, 2 = lost final, 3 = champion
    const coins = [5, 20, 45, 120][reach];
    if (champ) { Game.trophy('cup'); Arcade.rec().tWins++; Game.S.tickets = (Game.S.tickets || 0) + 1; if (Game.S.career) Game.c().money += 500; }
    T.done = true; T.champ = champ; T.coins = coins; T.reach = reach;
    Game.addCoins(coins);
  }
  fight() {
    const T = this.T, id = this.myMatch(), stage = T.stage, fin = stage === 2;
    BG.rollWeather();
    G.go(new FightScene({ mode: 'arcade', rival: id, venue: fin ? 'title' : Arcade.venue(), playerLook: Arcade.look(), playerStyle: Arcade.look().style, playerStats: Arcade.stats(), oStats: Arcade.oStats(id, stage), rounds: fin ? 3 : 1, roundLen: 60, cornerName: 'soap',
      onEnd: res => { Game.record(res, T.name); this.advance(!!res.win); G.go(new TourneyScene()); } }));
  }
  draw(ctx) {
    const W = G.W, H = G.H, s = G.safe, t = G.t, T = this.T;
    ctx.fillStyle = '#12100a'; ctx.fillRect(0, 0, W, H);
    for (let x = 0; x < W; x += 16) Gfx.rect(ctx, x, 0, 1, H, 'rgba(242,193,78,.04)');
    if (UI.back(ctx)) return G.go(new ArcadeScene());
    Font.draw(ctx, T.name, W / 2, 8 + s.t, '#f2c14e', { align: 'center', scale: 2, outline: OUTL });
    // bracket: 4 columns (QF, SF, F, champ)
    const x0 = 8 + s.l, aw = W - x0 - 8 - s.r, colW = Math.floor(aw / 4), top = 30 + s.t, rowH = 13;
    const heads = ['QUARTERS', 'SEMIS', 'FINAL', 'CHAMP'];
    for (let c = 0; c < 4; c++) {
      Font.draw(ctx, heads[c], x0 + c * colW + colW / 2 - 2, top, '#8a90a8', { align: 'center' });
      const R = T.r[c]; const n = 8 >> c;
      for (let i = 0; i < n; i++) {
        const span = 8 / n, y = top + 10 + (i + .5) * span * rowH - rowH / 2 + (c === 3 ? 0 : 0);
        const id = R ? R[i] : null, me = id === 'you', bx = x0 + c * colW, bw = colW - 6;
        const lost = id && T.r[c + 1] && !T.r[c + 1].includes(id);
        Gfx.rect(ctx, bx, y, bw, rowH - 2, me ? '#3a2e18' : '#1a1a24');
        if (me) Gfx.rect(ctx, bx, y, 2, rowH - 2, '#f2c14e');
        let nm = id ? Arcade.name(id).toUpperCase() : '?'; while (Font.width(nm) > bw - 6 && nm.length > 3) nm = nm.slice(0, -1);
        Font.draw(ctx, nm, bx + 4, y + 2, !id ? '#4a5070' : lost ? '#5a5a6a' : me ? '#ffe27a' : '#f4efe1');
        if (c < 3 && i % 2 === 0) { const y2 = top + 10 + (i + 1.5) * span * rowH - rowH / 2; Gfx.rect(ctx, bx + bw, y + 5, 3, 1, '#3b4466'); Gfx.rect(ctx, bx + bw, y2 + 5, 3, 1, '#3b4466'); Gfx.rect(ctx, bx + bw + 2, y + 5, 1, y2 - y + 1, '#3b4466'); }
      }
    }
    if (T.r[3] && T.r[3][0]) Spr.trophy(ctx, x0 + 3 * colW + colW / 2 - 13, top + 10 + 4 * rowH + 14, t);
    const by = H - 26 - s.b;
    if (T.done) {
      const msg = T.champ ? 'YOU WON THE ' + T.name + '!' : ['Out in the quarters.', 'Out in the semis.', 'So close - you lost the final.'][T.reach] || 'Tournament over.';
      Font.draw(ctx, msg, W / 2, by - 22, T.champ ? '#ffe27a' : '#f4efe1', { align: 'center', outline: OUTL });
      Font.draw(ctx, '+' + T.coins + ' COINS' + (T.champ ? '  +1 FREE SPIN' + (Game.S.career ? '  +$500' : '') : ''), W / 2, by - 12, '#f2c14e', { align: 'center' });
      if (UI.btn(ctx, W / 2 - 60, by, 120, 20, 'NEW TOURNAMENT ▶', { color: '#7a2a28' })) { G.go(new TourneyScene(true)); }
      return;
    }
    const opp = this.myMatch();
    const lab = (T.stage === 2 ? 'FINAL vs ' : 'FIGHT ') + Arcade.name(opp).toUpperCase() + ' ▶';
    const bw = Math.min(W - 40, Font.width(lab) + 20);
    if (UI.btn(ctx, W / 2 - bw / 2, by, bw, 20, lab, { color: '#7a2a28' })) this.fight();
  }
}

// ---------------------------------------------------------------- SPEED BAG (rhythm)
class SpeedBagScene {
  constructor() { this.reset(); }
  reset() { this.t = 0; this.state = 'ready'; this.score = 0; this.combo = 0; this.maxCombo = 0; this.beats = []; this.next = 1.2; this.fx = []; this.swing = 0; this.hand = 0; this.punchT = 0; this.len = 30; this.stats = { perfect: 0, good: 0, miss: 0 }; }
  enter() { Audio_.play('fight'); }
  interval() { return Math.max(.36, .72 - this.t * .012); }
  pointer(type, p) { if (type === 'down' && !(p.x < 70 && p.y < 24 + G.safe.t)) this.tap(); }
  keyEvent(k, down) { if (down && (k === ' ' || k === 'j' || k === 'k' || k === 'enter')) this.tap(); }
  tap() {
    if (this.state === 'ready') { this.state = 'play'; this.t = 0; this.next = .9; return; }
    if (this.state !== 'play') return;
    this.hand ^= 1; this.punchT = .12;
    // nearest beat
    let best = null, bd = 9;
    for (const b of this.beats) if (!b.done) { const d = Math.abs(b.at - this.t); if (d < bd) { bd = d; best = b; } }
    if (best && bd < .16) {
      best.done = true; const perfect = bd < .065;
      this.combo++; this.maxCombo = Math.max(this.maxCombo, this.combo);
      const mult = 1 + Math.floor(this.combo / 10);
      this.score += (perfect ? 100 : 50) * mult; this.stats[perfect ? 'perfect' : 'good']++;
      this.swing = this.hand ? 1 : -1; Audio_.sfx('jab', perfect ? .9 : .6);
      this.fx.push({ txt: perfect ? 'PERFECT' : 'GOOD', c: perfect ? '#ffe27a' : '#9fd3ff', t: .6 });
    } else { this.combo = 0; Audio_.sfx('whiff', .6); this.fx.push({ txt: 'EARLY', c: '#ff9a8a', t: .5 }); }
  }
  update(dt) {
    this.punchT = Math.max(0, this.punchT - dt); this.swing *= Math.pow(.02, dt);
    for (const f of this.fx) f.t -= dt; this.fx = this.fx.filter(f => f.t > 0);
    if (this.state !== 'play') return;
    this.t += dt;
    while (this.next < this.t + 1.2 && this.next < this.len) { this.beats.push({ at: this.next, done: false }); this.next += this.interval(); }
    for (const b of this.beats) if (!b.done && this.t - b.at > .16) { b.done = true; b.miss = true; this.combo = 0; this.stats.miss++; this.fx.push({ txt: 'MISS', c: '#ff6a6a', t: .5 }); }
    this.beats = this.beats.filter(b => this.t - b.at < .5);
    if (this.t >= this.len + .3) {
      this.state = 'done'; const R = Arcade.rec(); this.best = this.score > R.bag; if (this.best) R.bag = this.score;
      if (this.score >= 3000) Game.trophy('bag');
      this.coins = Math.floor(this.score / 150); Game.addCoins(this.coins); Game.saveAll(); Audio_.sfx('bell', 1);
    }
  }
  draw(ctx) {
    const W = G.W, H = G.H, s = G.safe, t = G.t;
    ctx.fillStyle = '#141a2a'; ctx.fillRect(0, 0, W, H);
    // gym wall: bricks
    for (let y = 0; y < 150; y += 8) for (let x = (y / 8) % 2 ? -8 : 0; x < W; x += 16) Gfx.rect(ctx, x + 1, y + 1, 14, 6, '#1c2236');
    Gfx.rect(ctx, 0, 150, W, H - 150, '#2a2030'); Gfx.rect(ctx, 0, 150, W, 1, '#4a3a50');
    if (UI.back(ctx)) return G.go(new ArcadeScene());
    Font.draw(ctx, 'SPEED BAG', W / 2, 6 + s.t, '#9fd3ff', { align: 'center', outline: OUTL });
    const cx = W / 2, by = 64;
    // platform + bag
    Gfx.rect(ctx, cx - 40, 28, 80, 6, '#4a2f22'); Gfx.rect(ctx, cx - 40, 28, 80, 1, '#7a5a40'); Gfx.rect(ctx, cx - 2, 34, 4, 4, '#9aa0aa');
    const sw = this.swing * 8 + Math.sin(t * 30) * Math.abs(this.swing) * 3;
    ctx.save(); ctx.translate(cx, 38); ctx.rotate(sw * .05);
    Gfx.circle(ctx, 0, 14, 11, '#14141c'); Gfx.circle(ctx, 0, 14, 10, '#c23b3b'); Gfx.circle(ctx, -3, 10, 3, '#ff8a7a'); Gfx.rect(ctx, -2, 24, 4, 6, '#14141c'); Gfx.rect(ctx, -1, 0, 2, 4, '#14141c');
    ctx.restore();
    // beats: rings closing in on the bag
    for (const b of this.beats) {
      if (b.done) continue;
      const k = (b.at - this.t) / 1.2; if (k < -0.2 || k > 1) continue;
      const r = 12 + Math.max(0, k) * 46;
      ctx.globalAlpha = Math.min(1, 1.2 - k);
      for (let a = 0; a < 6.283; a += 6.283 / Math.max(16, r * 1.4)) Gfx.rect(ctx, Math.round(cx + Math.cos(a) * r), Math.round(by - 12 + Math.sin(a) * r), 2, 2, k < .1 ? '#ffe27a' : '#9fd3ff');
      ctx.globalAlpha = 1;
    }
    // the target ring
    for (let a = 0; a < 6.283; a += .2) Gfx.px(ctx, Math.round(cx + Math.cos(a) * 12), Math.round(by - 12 + Math.sin(a) * 12), '#f4efe1');
    // you, from behind-ish: jabbing upward
    if (!this.cv || this.cvW !== W) { [this.cv, this.cc] = makeCanvas(W, 100); this.cvW = W; }
    const c = this.cc; c.clearRect(0, 0, W, 100);
    const pose = this.punchT > 0 ? P(this.hand ? { gFx: 6, gFy: 62, aF: 0 } : { gRx: 4, gRy: 62 }, POSE.guard) : P({ hy: 27 + Math.sin(t * 8) * .3, gFy: 52, gRy: 50 }, POSE.guard);
    drawFighter(c, Arcade.look(), pose, cx - 6, 96, 1, { scale: 1.2 });
    ctx.drawImage(this.cv, 0, 58);
    // HUD
    Font.draw(ctx, 'SCORE ' + this.score, 10 + s.l, 24 + s.t, '#f4efe1', { outline: OUTL });
    if (this.combo > 1) Font.draw(ctx, this.combo + ' COMBO  x' + (1 + Math.floor(this.combo / 10)), 10 + s.l, 34 + s.t, '#ffe27a', { outline: OUTL });
    const left = Math.max(0, Math.ceil(this.len - this.t));
    if (this.state === 'play') Font.draw(ctx, left + 's', W - 10 - s.r, 24 + s.t, left <= 5 ? '#ff8a7a' : '#f4efe1', { align: 'right', outline: OUTL });
    this.fx.forEach((f, i) => { ctx.globalAlpha = Math.min(1, f.t * 3); Font.draw(ctx, f.txt, cx + 40, by - 20 - (0.6 - f.t) * 30 - i * 2, f.c, { outline: OUTL }); ctx.globalAlpha = 1; });
    if (this.state === 'ready') {
      UI.panel(ctx, W / 2 - 100, 100, 200, 44, '#141826', '#9fd3ff');
      Font.draw(ctx, 'TAP when a ring closes on the bag.', W / 2, 106, '#f4efe1', { align: 'center' });
      Font.draw(ctx, 'Every 10 in a row raises the multiplier.', W / 2, 116, '#8a90a8', { align: 'center' });
      if (Math.sin(t * 5) > -.2) Font.draw(ctx, 'TAP TO START', W / 2, 130, '#ffe27a', { align: 'center' });
    }
    if (this.state === 'done') {
      UI.panel(ctx, W / 2 - 110, 92, 220, 62, '#141826', '#f2c14e');
      Font.draw(ctx, 'SCORE ' + this.score + (this.best ? '  ★ BEST' : ''), W / 2, 97, '#ffe27a', { align: 'center' });
      Font.draw(ctx, `PERFECT ${this.stats.perfect}   GOOD ${this.stats.good}   MISS ${this.stats.miss}`, W / 2, 108, '#c9c2b2', { align: 'center' });
      Font.draw(ctx, 'BEST COMBO ' + this.maxCombo + '   +' + this.coins + ' COINS', W / 2, 118, '#f2c14e', { align: 'center' });
      if (UI.btn(ctx, W / 2 - 104, 132, 100, 17, 'ARCADE', { color: '#1e2438' })) G.go(new ArcadeScene());
      if (UI.btn(ctx, W / 2 + 4, 132, 100, 17, 'AGAIN ▶', { color: '#7a2a28' })) { this.reset(); this.state = 'play'; this.next = .9; }
    }
  }
}

// ---------------------------------------------------------------- PAD WORK (reaction)
const PAD_CALLS = [
  { k: 'strike', n: 'JAB!', col: '#c23b3b', pose: 'jab', coach: { gFx: 20, gFy: 46 } },
  { k: 'kick', n: 'KICK!', col: '#2c5fae', pose: 'kick', coach: { gFx: 14, gFy: 26, gRx: 12, gRy: 30 } },
  { k: 'guard', n: 'BLOCK!', col: '#2f7d4f', pose: 'block', coach: { gFx: 22, gFy: 52, lean: .3 } },
  { k: 'grapple', n: 'DUCK!', col: '#b5582b', pose: 'kneel', coach: { gFx: 22, gFy: 60, gRx: 18, gRy: 62 } },
];
class PadsScene {
  constructor() { this.reset(); }
  reset() { this.state = 'ready'; this.score = 0; this.lives = 3; this.call = null; this.wait = 1; this.t = 0; this.fx = null; this.myPose = null; this.poseT = 0; }
  enter() { Audio_.play('fight'); }
  window() { return Math.max(.45, 1.35 - this.score * .035); }
  keyEvent(k, down) { if (!down) return; const m = { j: 'strike', k: 'kick', l: 'guard', i: 'grapple' }; if (m[k]) this.hit(m[k]); if ((k === ' ' || k === 'enter') && this.state !== 'play') this.start(); }
  start() { this.reset(); this.state = 'play'; this.wait = .8; }
  newCall() { let c; do { c = PAD_CALLS[Math.floor(Math.random() * PAD_CALLS.length)]; } while (this.call && c === this.call.c && Math.random() < .6); this.call = { c, t: this.window(), max: this.window() }; Audio_.sfx('ui'); }
  hit(k) {
    if (this.state !== 'play' || !this.call) return;
    const c = this.call.c, ok = c.k === k;
    this.myPose = PAD_CALLS.find(q => q.k === k).pose; this.poseT = .3;
    if (ok) { this.score++; Audio_.sfx(k === 'guard' ? 'block' : k === 'grapple' ? 'whiff' : 'jab', .9); this.fx = { txt: this.call.t > this.call.max * .6 ? 'FAST!' : 'GOOD', c: '#9fffb0', t: .5 }; }
    else this.miss();
    this.call = null; this.wait = .25 + Math.random() * .35;
  }
  miss() { this.lives--; Audio_.sfx('bad'); this.fx = { txt: 'NO!', c: '#ff6a6a', t: .6 }; if (this.lives <= 0) this.end(); }
  end() { if (this.score >= 25) Game.trophy('pads'); this.state = 'done'; this.call = null; const R = Arcade.rec(); this.best = this.score > R.pads; if (this.best) R.pads = this.score; this.coins = Math.floor(this.score / 2); Game.addCoins(this.coins); Game.saveAll(); Audio_.sfx('bell', 1); }
  update(dt) {
    this.t += dt; this.poseT = Math.max(0, this.poseT - dt); if (this.fx) { this.fx.t -= dt; if (this.fx.t <= 0) this.fx = null; }
    if (this.state !== 'play') return;
    if (this.call) { this.call.t -= dt; if (this.call.t <= 0) { this.call = null; this.miss(); this.wait = .5; } }
    else { this.wait -= dt; if (this.wait <= 0 && this.state === 'play') this.newCall(); }
  }
  draw(ctx) {
    const W = G.W, H = G.H, s = G.safe, t = G.t;
    ctx.fillStyle = '#10201c'; ctx.fillRect(0, 0, W, H);
    for (let y = 0; y < 130; y += 10) Gfx.rect(ctx, 0, y, W, 1, 'rgba(90,200,168,.05)');
    Gfx.rect(ctx, 0, 128, W, H - 128, '#1c2a26'); Gfx.rect(ctx, 0, 128, W, 1, '#3a5a50');
    if (UI.back(ctx)) return G.go(new ArcadeScene());
    Font.draw(ctx, 'PAD WORK', W / 2, 6 + s.t, '#5ac8a8', { align: 'center', outline: OUTL });
    Font.draw(ctx, 'SCORE ' + this.score, 10 + s.l, 24 + s.t, '#f4efe1', { outline: OUTL });
    for (let i = 0; i < 3; i++) Gfx.rect(ctx, W - 16 - s.r - i * 9, 25 + s.t, 6, 6, i < this.lives ? '#e8302a' : '#3a2a2a');
    // fighters: you (left) and Soap with the pads (right)
    if (!this.cv || this.cvW !== W) { [this.cv, this.cc] = makeCanvas(W, 100); this.cvW = W; }
    const c = this.cc; c.clearRect(0, 0, W, 100);
    const mine = this.poseT > 0 && this.myPose ? POSE[this.myPose] : P({ hy: 27 + Math.sin(t * 3) * .4 }, POSE.guard);
    drawFighter(c, Arcade.look(), mine, W / 2 - 26, 96, 1, { scale: 1.1 });
    const coachP = this.call ? P(this.call.c.coach, POSE.guard) : P({ hy: 28.5, gFx: 8, gFy: 40 }, POSE.guard);
    drawFighter(c, CAST.soap.look, coachP, W / 2 + 34, 96, -1, { scale: 1.1 });
    ctx.drawImage(this.cv, 0, 30);
    // the call
    if (this.call) {
      const k = this.call.t / this.call.max, col = this.call.c.col;
      Font.draw(ctx, this.call.c.n, W / 2 + 34, 34, '#ffffff', { align: 'center', scale: 2, outline: col });
      Gfx.rect(ctx, W / 2 + 4, 52, 60, 3, OUTL); Gfx.rect(ctx, W / 2 + 4, 52, Math.round(60 * k), 3, k > .4 ? col : '#e8302a');
    }
    if (this.fx) Font.draw(ctx, this.fx.txt, W / 2 - 26, 40 - (0.6 - this.fx.t) * 20, this.fx.c, { align: 'center', outline: OUTL });
    // 4 buttons along the bottom
    const bw = Math.min(80, Math.floor((W - s.l - s.r - 24) / 4)), gap = 4, x0 = W / 2 - (bw * 4 + gap * 3) / 2, by = H - 34 - s.b;
    PAD_CALLS.forEach((q, i) => {
      const lab = { strike: 'JAB', kick: 'KICK', guard: 'BLOCK', grapple: 'DUCK' }[q.k];
      if (UI.btn(ctx, x0 + i * (bw + gap), by, bw, 26, lab, { color: q.col })) { if (this.state === 'play') this.hit(q.k); }
    });
    if (this.state === 'ready' || this.state === 'done') {
      ctx.fillStyle = 'rgba(5,6,10,.6)'; ctx.fillRect(0, 0, W, by - 4);
      UI.panel(ctx, W / 2 - 110, 50, 220, 64, '#141826', '#5ac8a8');
      if (this.state === 'ready') {
        Font.draw(ctx, 'Soap shouts a call. Hit the', W / 2, 56, '#f4efe1', { align: 'center' });
        Font.draw(ctx, 'matching button before the bar runs out.', W / 2, 66, '#f4efe1', { align: 'center' });
        Font.draw(ctx, 'It gets faster. 3 mistakes and you are out.', W / 2, 78, '#8a90a8', { align: 'center' });
      } else {
        Font.draw(ctx, 'SCORE ' + this.score + (this.best ? '  ★ BEST' : ''), W / 2, 58, '#ffe27a', { align: 'center' });
        Font.draw(ctx, '+' + this.coins + ' COINS   BEST ' + Arcade.rec().pads, W / 2, 70, '#f2c14e', { align: 'center' });
      }
      if (UI.btn(ctx, W / 2 - 50, 90, 100, 18, this.state === 'ready' ? 'START ▶' : 'AGAIN ▶', { color: '#7a2a28' })) this.start();
    }
  }
}

// ---- the dock gets an ARCADE button (right side, between PROFILE and ONLINE)
DOCK.splice(DOCK.findIndex(d => d.n === 'ONLINE'), 0, { side: 1, n: 'ARCADE', sh: 'PLAY', ic: 'joy', col: '#3a1a3a', go: () => G.go(new ArcadeScene()), badge: () => (Game.S.seenArcade ? null : 'NEW') });
const _arcEnter = ArcadeScene.prototype.enter;
ArcadeScene.prototype.enter = function () { if (!Game.S.seenArcade) { Game.S.seenArcade = true; Game.saveAll(); } _arcEnter.call(this); };
