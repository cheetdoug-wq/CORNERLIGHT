// ---------------------------------------------------------------- ARCADE, PART 2
// FINISHER GALLERY: watch any finisher you've unlocked, on a random map, as often as you like.
// DUCK & HOP: gloves fly at your head, medicine balls roll at your feet. Duck or hop.
TROPHIES.push(['dodge', 'SLICK', 'Score 30 in Duck & Hop.'], ['gallery', 'SUPERFAN', 'Watch 5 finishers in the Gallery.']);
Spr.eye = (ctx, x, y, t) => { Gfx.rect(ctx, x + 1, y + 6, 18, 8, OUTL); Gfx.rect(ctx, x + 2, y + 7, 16, 6, '#f4efe1'); Gfx.rect(ctx, x + 7, y + 7, 6, 6, '#7a3fc0'); Gfx.rect(ctx, x + 9, y + 9, 2, 2, OUTL); if (Math.sin(t * 3) > .9) Gfx.rect(ctx, x + 2, y + 7, 16, 6, '#c9a07a'); };
Spr.ball = (ctx, x, y, t) => { const b = Math.abs(Math.sin(t * 4)) * 4; Gfx.circle(ctx, x + 10, y + 12 - b, 7, OUTL); Gfx.circle(ctx, x + 10, y + 12 - b, 6, '#8a5a32'); Gfx.rect(ctx, x + 6, y + 9 - b, 3, 2, '#b07a48'); Gfx.rect(ctx, x + 4, y + 19, 12, 1, 'rgba(0,0,0,.4)'); };

// ---- the hub, now with six games (3 x 2)
ArcadeScene.prototype.draw = function (ctx) {
  const W = G.W, H = G.H, s = G.safe, t = G.t, R = Arcade.rec(), J = Game.S.journal || {};
  ctx.fillStyle = '#0e0a18'; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 18; i++) { const x = (i * 53 + t * 20) % (W + 40) - 20; Gfx.rect(ctx, x, 160 + (i % 3) * 6, 14, 2, ['#3a1e4a', '#1e2a4a', '#4a1e2a'][i % 3]); }
  if (UI.back(ctx)) return G.go(new TitleScene());
  Font.draw(ctx, 'ARCADE', W / 2, 6 + s.t, '#ff7aa8', { align: 'center', scale: 2, outline: OUTL });
  const seen = Object.values(J.sigs || {}).reduce((a, b) => a + b, 0) + Object.values(J.secrets || {}).reduce((a, b) => a + b, 0);
  const cards = [
    { n: 'SURVIVAL', ic: 'flame', col: '#3a1418', d: 'One round each. Health carries over.', best: R.surv ? 'BEST ' + R.surv : 'NEW RUN', go: () => G.go(new SurvivalScene(true)) },
    { n: 'TOURNAMENT', ic: 'trophy', col: '#3a2a10', d: '8 fighters, 3 wins to the cup.', best: R.tWins ? 'CUPS ' + R.tWins : 'NO CUPS', go: () => G.go(new TourneyScene(true)) },
    { n: 'SPEED BAG', ic: 'bag', col: '#1a2440', d: 'Tap on the beat for 30 seconds.', best: R.bag ? 'BEST ' + R.bag : 'NO SCORE', go: () => G.go(new SpeedBagScene()) },
    { n: 'PAD WORK', ic: 'mitt', col: '#14302a', d: 'Soap calls it, you throw it.', best: R.pads ? 'BEST ' + R.pads : 'NO SCORE', go: () => G.go(new PadsScene()) },
    { n: 'DUCK & HOP', ic: 'ball', col: '#302214', d: 'Duck the gloves, hop the balls.', best: R.dodge ? 'BEST ' + R.dodge : 'NEW!', go: () => G.go(new DodgeScene()) },
    { n: 'GALLERY', ic: 'eye', col: '#261640', d: 'Watch any finisher you have landed.', best: seen ? 'LANDED ' + seen : 'NEW!', go: () => G.go(new GalleryScene()) },
  ];
  const x0 = 8 + s.l, aw = W - x0 - 8 - s.r, gap = 4, cw = Math.floor((aw - gap * 2) / 3), ch = Math.min(66, Math.floor((H - 30 - s.t - s.b - 8 - gap) / 2)), y0 = 26 + s.t;
  cards.forEach((c, i) => {
    const x = x0 + (i % 3) * (cw + gap), y = y0 + Math.floor(i / 3) * (ch + gap);
    const hit = UI.btn(ctx, x, y, cw, ch, '', { color: c.col });
    const dn = UI.pressed(x, y, cw, ch) ? 1 : 0;
    Spr[c.ic](ctx, x + 5, y + 5 + dn, t);
    Font.draw(ctx, c.n, x + 28, y + 7 + dn, '#ffffff', { outline: OUTL });
    Font.draw(ctx, c.best, x + 28, y + 17 + dn, '#f2c14e');
    Font.wrap(c.d, cw - 10).slice(0, 3).forEach((l, k) => Font.draw(ctx, l, x + 5, y + 30 + k * 9 + dn, '#c9c2b2'));
    if (UI._r && UI._r.length) UI._r[UI._r.length - 1].label = c.n;
    if (hit) { Audio_.sfx('ui'); c.go(); }
  });
};

// ---------------------------------------------------------------- FINISHER GALLERY
class GalleryScene {
  enter() { Audio_.play('title'); }
  list() {
    const J = Game.S.journal || {}, out = [];
    for (const k of Object.keys(SIGS)) out.push({ k, n: SIGS[k].n, how: SIGS[k].how, got: (J.sigs || {})[k] || 0, open: true });
    for (const k of SECRET_ORDER) { const got = (J.secrets || {})[k] || 0; out.push({ k, n: SECRETS[k].n, how: SECRETS[k].how, got, open: got > 0, secret: true }); }
    return out;
  }
  draw(ctx) {
    const W = G.W, H = G.H, s = G.safe, t = G.t;
    ctx.fillStyle = '#100a1c'; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 30; i++) { const x = (i * 97) % W, y = (i * 53) % H; Gfx.px(ctx, x, y, Math.sin(t * 2 + i) > .6 ? '#c99bff' : '#2a2040'); }
    if (UI.back(ctx)) return G.go(new ArcadeScene());
    Font.draw(ctx, 'FINISHER GALLERY', W / 2, 6 + s.t, '#c99bff', { align: 'center', outline: OUTL });
    Font.draw(ctx, 'Tap to watch. Secrets unlock once you land them.', W / 2, 17 + s.t, '#8a80a8', { align: 'center' });
    const L = this.list(), cols = 5, gap = 4, x0 = 8 + s.l, aw = W - x0 - 8 - s.r, cw = Math.floor((aw - gap * (cols - 1)) / cols), ch = Math.floor((H - 30 - s.t - s.b - 6 - gap) / 2), y0 = 28 + s.t;
    L.forEach((e, i) => {
      const x = x0 + (i % cols) * (cw + gap), y = y0 + Math.floor(i / cols) * (ch + gap);
      const col = !e.open ? '#18141f' : e.secret ? '#3a1f5e' : '#3a2a10';
      const hit = UI.btn(ctx, x, y, cw, ch, '', { color: col });
      const dn = UI.pressed(x, y, cw, ch) ? 1 : 0;
      Font.draw(ctx, e.secret ? 'SECRET' : 'SIGNATURE', x + cw / 2, y + 4 + dn, e.secret ? '#c99bff' : '#f2c14e', { align: 'center' });
      if (e.open) {
        Font.wrap(e.n, cw - 6).slice(0, 2).forEach((l, k) => Font.draw(ctx, l, x + cw / 2, y + 15 + k * 9 + dn, '#ffffff', { align: 'center', outline: OUTL }));
        Font.draw(ctx, '★ ' + e.got, x + cw / 2, y + ch - 24 + dn, '#8a90a8', { align: 'center' });
        Font.draw(ctx, '▶ WATCH', x + cw / 2, y + ch - 12 + dn, Math.sin(t * 4 + i) > 0 ? '#9fffb0' : '#5ac878', { align: 'center' });
      } else {
        Font.draw(ctx, '? ? ?', x + cw / 2, y + 18 + dn, '#5a5070', { align: 'center', scale: 2 });
        Font.wrap('Land it in a fight', cw - 6).slice(0, 2).forEach((l, k) => Font.draw(ctx, l, x + cw / 2, y + ch - 22 + k * 9 + dn, '#5a5070', { align: 'center' }));
      }
      if (UI._r && UI._r.length) UI._r[UI._r.length - 1].label = e.open ? e.n : 'LOCKED';
      if (hit) { if (e.open) { Audio_.sfx('ui'); GalleryScene.watch(e.k); } else { Audio_.sfx('bad'); G.toast('Land it in a fight first. Skip FINISH until they are nearly out.', 2.6); } }
    });
  }
  static watch(k) {
    const ids = ['moreno', 'kit', 'grady', 'bram', 'sora', 'jett'], rival = ids[Math.floor(Math.random() * ids.length)];
    BG.rollWeather && BG.rollWeather();
    const F = new FightScene({ mode: 'arcade', rival, venue: Arcade.venue(), playerLook: Arcade.look(), playerStyle: Arcade.look().style, playerStats: Arcade.stats(), rounds: 1, roundLen: 60, skipIntro: true, noPick: true, cornerName: 'soap', onEnd: () => G.go(new GalleryScene()) });
    const J = Game.S.journal = Game.S.journal || {};
    F.showK = k; F.showSave = { sigs: Object.assign({}, J.sigs || {}), secrets: Object.assign({}, J.secrets || {}), n: Game.S.secretN || 0 };
    Game.S.galleryN = (Game.S.galleryN || 0) + 1; if (Game.S.galleryN >= 5) Game.trophy('gallery'); Game.saveAll();
    G.go(F);
  }
}
(function () {
  const FP = FightScene.prototype;
  const upd0 = FP.update;
  FP.update = function (dt) {
    if (this.showK) {
      if (this.showBack != null) { this.showBack -= dt; if (this.showBack <= 0) { this.showBack = null; return G.go(new GalleryScene()); } }
      if (this.phase === 'fight' && !this.sigUsed) { // start it right away
        const p = this.p, o = this.o, k = this.showK;
        o.ai.update = () => {}; o.ai.seeStart = () => {};
        const secret = !!SECRETS[k];
        o.hp = o.dmgTrail = secret ? 10 : 30; p.x = clamp(p.x, FENCE_L + 70, FENCE_R - 70);
        if (secret) { this.secretK = k; this.beginSig('ferry'); this.secretK = null; } else this.beginSig(k);
      }
    }
    return upd0.call(this, dt);
  };
  const fin0 = FP.finish;
  FP.finish = function (res) {
    if (!this.showK) return fin0.call(this, res);
    if (this.done) return; this.done = true;
    const J = Game.S.journal, S = this.showSave; J.sigs = S.sigs; J.secrets = S.secrets; Game.S.secretN = S.n; Game.saveAll(); // watching doesn't count
    this.showBack = 1.6;
  };
  // replays don't need the touch controls or the FINISH button
  const dc0 = FP.drawControls;
  FP.drawControls = function (ctx, L) { if (this.showK) { Font.draw(ctx, 'GALLERY - ' + ((SIGS[this.showK] || SECRETS[this.showK]).n), G.W / 2, G.H - 14 - G.safe.b, '#c99bff', { align: 'center', outline: OUTL }); return; } return dc0.call(this, ctx, L); };
})();

// ---------------------------------------------------------------- DUCK & HOP
class DodgeScene {
  constructor() { this.reset(); }
  reset() { this.state = 'ready'; this.score = 0; this.lives = 3; this.obs = []; this.spawn = 1; this.duckT = 0; this.hopT = 0; this.hurtT = 0; this.t = 0; this.fx = null; this.scroll = 0; }
  enter() { Audio_.play('fight'); }
  keyEvent(k, down) {
    if (!down) return;
    if (k === 'arrowdown' || k === 's') this.duck(); else if (k === 'arrowup' || k === 'w' || k === ' ') { if (this.state === 'play') this.hop(); else this.start(); }
    else if (k === 'enter' && this.state !== 'play') this.start();
  }
  start() { this.reset(); this.state = 'play'; this.spawn = .6; }
  speed() { return 120 + Math.min(160, this.score * 5); }
  duck() { if (this.state !== 'play' || this.hopT > 0) return; this.duckT = .42; Audio_.sfx('whiff', .7); }
  hop() { if (this.state !== 'play' || this.hopT > 0) return; this.hopT = .58; this.duckT = 0; Audio_.sfx('swish', 1.2); }
  px() { return Math.round(G.W * .28); }
  update(dt) {
    this.t += dt; this.duckT = Math.max(0, this.duckT - dt); this.hopT = Math.max(0, this.hopT - dt); this.hurtT = Math.max(0, this.hurtT - dt);
    if (this.fx) { this.fx.t -= dt; if (this.fx.t <= 0) this.fx = null; }
    if (this.state !== 'play') return;
    const v = this.speed(); this.scroll += v * dt;
    this.spawn -= dt;
    if (this.spawn <= 0) {
      const high = Math.random() < .5, pair = this.score > 12 && Math.random() < .25;
      this.obs.push({ x: G.W + 20, high, done: false, spin: Math.random() * 6 });
      if (pair) this.obs.push({ x: G.W + 20 + 90 + Math.random() * 30, high: !high, done: false, spin: 0 });
      this.spawn = Math.max(.5, 1.0 - this.score * .02) + Math.random() * .35 + (pair ? .6 : 0);
    }
    const px = this.px(), hy = this.hopT > 0 ? Math.sin((1 - this.hopT / .58) * Math.PI) * 34 : 0;
    for (const o of this.obs) {
      o.x -= v * dt * (o.high ? 1.15 : 1); o.spin += dt * 10;
      if (!o.done && Math.abs(o.x - px) < 9) {
        const hit = o.high ? this.duckT <= 0 : hy < 12;
        if (hit) { o.done = 'hit'; this.lives--; this.hurtT = .5; Audio_.sfx(o.high ? 'heavy' : 'thud', 1); G.shake(3, .3); this.fx = { txt: 'OOF!', c: '#ff6a6a', t: .6 }; if (this.lives <= 0) return this.end(); }
      }
      if (!o.done && o.x < px - 12) { o.done = 'ok'; this.score++; Audio_.sfx('coin', .5); if (this.score % 10 === 0) { this.fx = { txt: this.score + '!', c: '#ffe27a', t: .7 }; Audio_.sfx('cheer', .8); } }
    }
    this.obs = this.obs.filter(o => o.x > -30);
  }
  end() {
    this.state = 'done'; if (this.score >= 30) Game.trophy('dodge');
    const R = Arcade.rec(); this.best = this.score > (R.dodge || 0); if (this.best) R.dodge = this.score;
    this.coins = Math.floor(this.score / 2); Game.addCoins(this.coins); Game.saveAll(); Audio_.sfx(this.best ? 'cheer' : 'bell', 1);
  }
  pointer(type, p) {
    if (type !== 'down' || this.state !== 'play') return;
    if (p.y > G.H - 44 - G.safe.b) return; // the buttons handle themselves
    if (p.x < G.W / 2) this.duck(); else this.hop();
  }
  draw(ctx) {
    const W = G.W, H = G.H, s = G.safe, t = G.t, FY = 132;
    ctx.fillStyle = '#1a1420'; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 8; i++) { const x = ((i * 70 - this.scroll * .3) % (W + 70) + W + 70) % (W + 70) - 35; Gfx.rect(ctx, x, 40, 30, 50, '#221a2a'); Gfx.rect(ctx, x + 4, 44, 22, 18, '#2c2236'); } // gym windows
    Gfx.rect(ctx, 0, FY, W, H - FY, '#2a2230'); Gfx.rect(ctx, 0, FY, W, 1, '#4a3a50');
    for (let i = 0; i < 12; i++) { const x = ((i * 44 - this.scroll) % (W + 44) + W + 44) % (W + 44) - 22; Gfx.rect(ctx, x, FY + 6, 20, 1, '#3a3040'); }
    if (UI.back(ctx)) return G.go(new ArcadeScene());
    Font.draw(ctx, 'DUCK & HOP', W / 2, 6 + s.t, '#f2a05a', { align: 'center', outline: OUTL });
    Font.draw(ctx, 'SCORE ' + this.score, 10 + s.l, 24 + s.t, '#f4efe1', { outline: OUTL });
    for (let i = 0; i < 3; i++) Gfx.rect(ctx, W - 16 - s.r - i * 9, 25 + s.t, 6, 6, i < this.lives ? '#e8302a' : '#3a2a2a');
    // you
    const px = this.px(), hy = this.hopT > 0 ? Math.sin((1 - this.hopT / .58) * Math.PI) * 34 : 0;
    const pose = this.duckT > 0 ? POSE.kneel : this.hopT > 0 ? P({ fFx: 10, fFy: 14, fRx: -2, fRy: 12 }, POSE.kickChamber) : this.state === 'play' ? walkPose(POSE.guard, t * 8, .6, t) : POSE.guard;
    if (this.hurtT > 0 && Math.floor(this.hurtT * 20) % 2) ctx.globalAlpha = .4;
    drawFighter(ctx, Arcade.look(), pose, px, FY - Math.round(hy), 1, { shadow: hy < 2 });
    ctx.globalAlpha = 1;
    // incoming
    for (const o of this.obs) {
      const x = Math.round(o.x);
      if (o.high) { // a flying glove at head height
        const y = FY - 58 + Math.round(Math.sin(o.spin) * 1.5);
        Gfx.rect(ctx, x - 6, y - 5, 13, 11, OUTL); Gfx.rect(ctx, x - 5, y - 4, 11, 9, '#c23b3b'); Gfx.rect(ctx, x - 4, y - 3, 5, 3, '#e86a5a'); Gfx.rect(ctx, x + 5, y - 3, 4, 7, '#f4efe1');
        for (let k = 1; k < 4; k++) Gfx.rect(ctx, x + 8 + k * 6, y - 1 + (k % 2), 4, 1, 'rgba(255,255,255,.35)');
      } else { // a medicine ball rolling along the mat
        const y = FY - 7;
        Gfx.circle(ctx, x, y, 7, OUTL); Gfx.circle(ctx, x, y, 6, '#8a5a32');
        Gfx.rect(ctx, x + Math.round(Math.cos(-o.spin) * 3) - 1, y + Math.round(Math.sin(-o.spin) * 3) - 1, 3, 3, '#5a3a20'); Gfx.rect(ctx, x - 3, y - 4, 3, 2, '#b07a48');
      }
    }
    if (this.fx) Font.draw(ctx, this.fx.txt, px, 46 - (0.7 - this.fx.t) * 20, this.fx.c, { align: 'center', outline: OUTL });
    // buttons
    const bw = Math.min(120, Math.floor((W - s.l - s.r - 30) / 2)), by = H - 34 - s.b;
    if (UI.btn(ctx, W / 2 - bw - 4, by, bw, 26, 'DUCK', { color: '#c23b3b' })) { if (this.state === 'play') this.duck(); }
    if (UI.btn(ctx, W / 2 + 4, by, bw, 26, 'HOP', { color: '#8a5a32' })) { if (this.state === 'play') this.hop(); }
    if (this.state !== 'play') {
      ctx.fillStyle = 'rgba(5,6,10,.6)'; ctx.fillRect(0, 0, W, by - 4);
      UI.panel(ctx, W / 2 - 110, 44, 220, 70, '#141826', '#f2a05a');
      if (this.state === 'ready') {
        Font.draw(ctx, 'Gloves fly at your head: DUCK.', W / 2, 50, '#f4efe1', { align: 'center' });
        Font.draw(ctx, 'Balls roll at your feet: HOP.', W / 2, 60, '#f4efe1', { align: 'center' });
        Font.draw(ctx, 'Tap left/right, or the buttons. 3 hits = out.', W / 2, 72, '#8a90a8', { align: 'center' });
      } else {
        Font.draw(ctx, 'SCORE ' + this.score + (this.best ? '  ★ BEST' : ''), W / 2, 54, '#ffe27a', { align: 'center' });
        Font.draw(ctx, '+' + this.coins + ' COINS   BEST ' + (Arcade.rec().dodge || 0), W / 2, 66, '#f2c14e', { align: 'center' });
      }
      if (UI.btn(ctx, W / 2 - 50, 90, 100, 18, this.state === 'ready' ? 'START ▶' : 'AGAIN ▶', { color: '#7a2a28' })) this.start();
    }
  }
}
