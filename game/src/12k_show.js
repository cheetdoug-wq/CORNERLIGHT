// ---------------------------------------------------------------- THE SHOW (v1.31)
// Walkouts, in-fight taunts and after-KO emotes (sold in the shop's MOVES tab),
// five new big-event maps + a street map, a SANDBOX mode, a LEADERBOARD,
// and optional player accounts (sign in as a different player on this device).

// ================================================================ MOVES: data
const WALKOUTS = [
  { id: 'walk', n: 'Plain Walk', d: 'Head down. All business.' },
  { id: 'shadow', n: 'Shadowbox', d: 'Throwing jabs at the air all the way in.', coins: 300 },
  { id: 'hype', n: 'Hype Jump', d: 'Bouncing like a kid on a trampoline.', coins: 400 },
  { id: 'robot', n: 'Robot Walk', d: 'Beep. Step. Boop. Step.', coins: 500 },
  { id: 'back', n: 'Backwards Walk', d: 'Walk in backwards. Too cool to look.', coins: 700 },
  { id: 'pyro', n: 'Fireworks', d: 'Sparks shoot up as you walk out.', coins: 900 },
  { id: 'smoke', n: 'Smoke Machine', d: 'Walk out of a big cloud like a legend.', cash: 1500 },
  { id: 'royal', n: 'Royal Entrance', d: 'Gold confetti rains down on you.', cash: 3000 },
];
const EMOTES = [
  { id: 'flex', n: 'Double Flex', d: 'Show them the guns.' },
  { id: 'wave', n: 'Come On!', d: 'Wave them in. A classic taunt.' },
  { id: 'bow', n: 'Big Bow', d: 'Polite. Very polite. Too polite.' },
  { id: 'chest', n: 'Chest Pound', d: 'Bang bang. Like a gorilla.', coins: 250 },
  { id: 'dance', n: 'Victory Dance', d: 'Wiggle wiggle. The crowd goes wild.', coins: 300 },
  { id: 'pushup', n: 'Push-Ups', d: 'Not even tired. Drop and give ten.', coins: 400 },
  { id: 'sleep', n: 'Nap Time', d: 'Lie down and snore. Disrespectful.', coins: 600 },
  { id: 'flip', n: 'Backflip', d: 'A full backflip. Stick the landing.', coins: 800 },
  { id: 'worm', n: 'The Worm', d: 'Wiggle across the mat like a worm.', cash: 1200 },
];
const MOVE = id => WALKOUTS.find(m => m.id === id) || EMOTES.find(m => m.id === id);
const Moves = {
  owns(id) { const m = MOVE(id); return !m || (!m.coins && !m.cash) || !!(Game.S.moves || {})[id] || !!Game.S.maxed; },
  give(id) { (Game.S.moves = Game.S.moves || {})[id] = true; Game.saveAll(); },
  of(look) { return { walkout: look.walkout || 'walk', emote: look.emote || 'flex', taunt: look.taunt || 'wave' }; },
};
const _movesMax = Game.maxAll;
Game.maxAll = function () { const M = this.S.moves = this.S.moves || {}; for (const m of WALKOUTS.concat(EMOTES)) M[m.id] = true; _movesMax.call(this); };
// the CPU fighters each have their own style
const CPU_MOVES = {
  moreno: ['walk', 'chest', 'chest'], kit: ['hype', 'wave', 'flip'], grady: ['walk', 'bow', 'bow'], bram: ['royal', 'flex', 'flex'], sora: ['shadow', 'wave', 'pushup'],
  jett: ['pyro', 'dance', 'flex'], victor: ['smoke', 'wave', 'bow'], soap: ['walk', 'wave', 'bow'], ada: ['walk', 'bow', 'flip'], spar: ['walk', 'wave', 'bow'],
  bob: ['robot', 'worm', 'dance'], ziggy: ['hype', 'dance', 'flip'], vance: ['back', 'wave', 'dance'], tobi: ['smoke', 'chest', 'pushup'], oona: ['walk', 'bow', 'flip'],
  rook: ['shadow', 'chest', 'flex'], gull: ['pyro', 'flip', 'chest'], mack: ['royal', 'chest', 'sleep'],
};
function movesFor(fight, f) {
  if (f === fight.p && !fight.cfg.sbP) return Moves.of(f.look);
  const c = CPU_MOVES[fight.rival && fight.rival.cast] || ['walk', 'wave', 'flex'];
  if (f === fight.p) { const c2 = CPU_MOVES[fight.cfg.sbP] || c; return { walkout: c2[0], taunt: c2[1], emote: c2[2] }; }
  return { walkout: c[0], taunt: c[1], emote: c[2] };
}

// ================================================================ MOVES: poses
// each returns { pose, dy, rot, dx } for time t (seconds) and facing s
const EMO = {
  flex: (t) => ({ pose: P({ hy: 27.5 + Math.sin(t * 6) * .5 }, POSE.win_flex) }),
  wave: (t) => ({ pose: P({ hy: 28, lean: -.12, gFx: 22, gFy: 47 + Math.sin(t * 12) * 5, gRx: 3, gRy: 37, tilt: .15 }, POSE.stand) }),
  bow: (t) => ({ pose: t < .25 ? POSE.stand : POSE.win_bow }),
  chest: (t) => { const k = Math.floor(t * 5) % 2; return { pose: P({ hy: 28, lean: -.15, tilt: .25, gFx: k ? 7 : 3, gFy: k ? 43 : 40, gRx: k ? 1 : 5, gRy: k ? 40 : 43 }, POSE.stand) }; },
  dance: (t) => { const k = Math.sin(t * 8); return { pose: P({ hx: k * 3, hy: 27 + Math.abs(k) * 1.5, lean: 0, tilt: k * .25, gFx: 8 + k * 6, gFy: 64, gRx: -2 + k * 6, gRy: 50 - k * 9, fFx: 9 + k * 2, fRx: -9 + k * 2 }, POSE.stand) }; },
  pushup: (t, s) => { const k = (Math.sin(t * 7) + 1) / 2; return { pose: P({ hx: 0, hy: 28.5, lean: 0, twist: .1, tilt: 0, gFx: 18 - k * 8, gFy: 46, gRx: 17 - k * 8, gRy: 45, fFx: 2, fRx: -2 }, POSE.stand), rot: s * (1.2 + k * .16) }; },
  sleep: (t) => ({ pose: POSE.down, zz: true }),
  flip: (t, s) => {
    const k = clamp((t - .15) / .75, 0, 1), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, rot = -s * Math.PI * 2 * e, hh = 20;
    if (t < .15) return { pose: P({ hy: 24 }, POSE.stand) };
    if (k >= 1) return { pose: t < 1.15 ? P({ hy: 25 }, POSE.win_arms) : POSE.win_arms };
    return { pose: POSE.tuck || POSE.stand, rot, dy: hh + Math.sin(k * Math.PI) * 26 - hh * Math.cos(rot), dx: -hh * Math.sin(rot) };
  },
  worm: (t, s) => { const k = Math.sin(t * 8); return { pose: P({ hx: 0, hy: 28.5, lean: 0, tilt: 0, gFx: 3, gFy: 30, gRx: -2, gRy: 31, fFx: 2, fRx: -2 }, POSE.stand), rot: s * (1.5 + k * .1), dy: Math.max(0, k) * 4, dx: Math.sin(t * 2) * 6 * s }; },
};
const EMO_LEN = { flip: 1.6, bow: 1.4 };
function emoteFrame(k, t, s) { return (EMO[k] || EMO.flex)(t, s); }

// ================================================================ fight hooks
const FPs = FightScene.prototype;
FPs.startEmote = function (f, k, taunt) { f.emo = { k, t: 0, taunt: !!taunt, x0: f.x, dur: taunt ? (EMO_LEN[k] || 1.3) : 99 }; if (k === 'flip' || k === 'dance') Audio_.sfx('swish'); };
FPs.endEmote = function (f) { if (!f.emo) return; if (['flip', 'worm', 'sleep'].includes(f.emo.k)) f.x = f.emo.x0; f.emo = null; f.dy = 0; f.rot = 0; f.drawFace = 0; };
FPs.tauntRect = function () { const L = this.layout(); return { x: L.pause.x + L.pause.w + 4, y: L.pause.y, w: 32, h: L.pause.h }; };
FPs.canTaunt = function () { const p = this.p; return this.phase === 'fight' && !(typeof OnlineFight !== 'undefined' && this instanceof OnlineFight) && p.isPlayer && !this.ground && p.free && !p.emo && !(this.tauntCD > 0) && this.cfg.mode !== 'drill'; };
FPs.doTaunt = function () {
  if (!this.canTaunt()) return;
  this.startEmote(this.p, movesFor(this, this.p).taunt, true); this.tauntCD = 4; this.ctrl.move = 0; Audio_.sfx('ooh', .6);
};
const _showPointer = FPs.pointer;
FPs.pointer = function (type, p) {
  if (type === 'down' && this.phase === 'fight' && this.canTaunt()) { const r = this.tauntRect(); if (p.x > r.x - 2 && p.x < r.x + r.w + 2 && p.y > r.y - 3 && p.y < r.y + r.h + 4) { this.doTaunt(); return; } }
  return _showPointer.call(this, type, p);
};
const _showPress = FPs.press;
FPs.press = function (b, down) { if (down && this.p.emo && this.p.emo.taunt && this.phase === 'fight') return; return _showPress.apply(this, arguments); };

const _showUpdate = FPs.update;
FPs.update = function (dt) {
  const SB = this.cfg.sandbox;
  if (this.p.emo && this.p.emo.taunt) this.ctrl.move = 0;
  if (this.tauntCD > 0) this.tauntCD -= dt;
  _showUpdate.call(this, dt);
  if (SB) { // sandbox switches
    if (SB.infP && this.p.state !== 'down') { this.p.hp = this.p.dmgTrail = 100; }
    if (SB.infO && this.o.state !== 'down') { this.o.hp = this.o.dmgTrail = 100; }
    if (SB.noTimer && this.phase === 'fight') this.clock = this.roundLen;
    if (SB.cpu === 'dummy' && this.o.ai && !this.o.ai._dummy) { this.o.ai._dummy = true; this.o.ai.update = () => { this.o.guarding = false; }; }
  }
  for (const f of [this.p, this.o]) {
    const e = f.emo; if (!e) continue;
    e.t += dt;
    if (e.taunt) {
      // a taunt is cut short the moment you get hit, knocked down or clinched
      if (f.hitT > 0 || f.state === 'down' || this.ground || (this.phase !== 'fight' && this.phase !== 'intro' && this.phase !== 'ready') || f.act) { this.endEmote(f); continue; }
      if (e.t >= e.dur) {
        this.endEmote(f);
        if (this.phase === 'fight') { f.st = Math.min(100, f.st + 15); this.floatText(f, f === this.p ? 'CROWD POPS! +STAMINA' : 'TAUNT!', '#ffe27a'); Audio_.sfx('cheer', .8); }
      }
    }
    if (EMO[e.k] && emoteFrame(e.k, e.t, f.facing).zz && Math.random() < dt * 2) this.texts.push({ s: 'Z', x: f.x - f.facing * 10 + rnd(-3, 3), y: FLOOR_Y - 20, c: '#9fd3ff', t: 1.4 });
  }
  // the CPU taunts you once in a while when it is winning
  const o = this.o;
  if (this.phase === 'fight' && !this.ground && o.ai && !o.emo && o.free && !o.act && Math.abs(o.x - this.p.x) > 70 && o.hp > this.p.hp + 10 && !(this.cfg.sandbox && this.cfg.sandbox.cpu === 'dummy') && !(typeof OnlineFight !== 'undefined' && this instanceof OnlineFight) && Math.random() < dt * .06) this.startEmote(o, movesFor(this, o).taunt, true);
  // after a knockout the winner shows off, then the fight ends
  const W = this.emoteWait;
  if (W && !W.done) {
    W.t += dt;
    if (W.t > W.dur) { W.done = true; for (const f of [this.p, this.o]) this.endEmote(f); this._showFinish(W.res); }
  }
};
const _showAnimate = FPs.animate;
FPs.animate = function (dt) {
  _showAnimate.call(this, dt);
  // walkouts
  if (this.phase === 'intro') {
    for (const f of [this.p, this.o]) {
      const m = movesFor(this, f).walkout, moving = Math.abs(f.vx) > 1, t = G.t + f.side;
      let tgt = null; f.dy = 0; f.drawFace = 0;
      if (!moving) { if (!f.emo) this.startEmote(f, movesFor(this, f).taunt, false); }
      else if (m === 'shadow') tgt = Math.sin(t * 9) > 0 ? P({ hy: 27 }, POSE.jab) : walkPose(POSE.guard, f.walkPh, 1, G.t);
      else if (m === 'hype') { tgt = P({ hy: 27 }, POSE.win_arms); f.dy = Math.abs(Math.sin(t * 7)) * 7; }
      else if (m === 'robot') tgt = P({ lean: 0, twist: 0, tilt: 0, gFx: 15, gFy: 40, gRx: 14, gRy: 40, hy: 28 }, walkPose(POSE.stand, Math.floor(f.walkPh * 4) / 4, 1, 0));
      else if (m === 'back') f.drawFace = -f.facing;
      if (tgt) f.pose = lerpPose(f.pose, tgt, Math.min(1, dt * 22));
      // effects
      if (moving && (m === 'pyro' || m === 'royal' || m === 'smoke') && Math.random() < dt * (m === 'smoke' ? 14 : 30)) {
        if (m === 'pyro') for (const sx of [-14, 14]) this.parts.push({ x: f.x + sx, y: FLOOR_Y - 2, vx: rnd(-8, 8), vy: rnd(-150, -110), g: 160, t: rnd(.5, .8), c: ['#ffe27a', '#ff9a3a', '#ffffff'][Math.floor(Math.random() * 3)] });
        if (m === 'royal') this.parts.push({ x: f.x + rnd(-30, 30), y: 20, vx: rnd(-10, 10), vy: rnd(10, 30), g: 20, t: 2.4, s: 2, c: ['#f2c14e', '#ffe9a0', '#c8901a', '#ffffff'][Math.floor(Math.random() * 4)] });
        if (m === 'smoke') (this.smoke = this.smoke || []).push({ x: f.x + rnd(-14, 14), y: FLOOR_Y - rnd(0, 10), r: rnd(5, 9), t: 0, life: rnd(1.2, 2), vx: rnd(-8, 8) });
      }
    }
  } else if (this.phase !== 'over') for (const f of [this.p, this.o]) if (f.emo && !f.emo.taunt) this.endEmote(f);
  // emotes + taunts drive the pose
  for (const f of [this.p, this.o]) {
    const e = f.emo; if (!e) continue;
    const away = e.k === 'pushup' || e.k === 'worm', fr = emoteFrame(e.k, e.t, away ? -f.facing : f.facing);
    f.pose = lerpPose(f.pose, fr.pose, Math.min(1, dt * 20));
    f.rot = fr.rot || 0; f.dy = fr.dy || 0; f.drawFace = away ? -f.facing : 0;
    const back = e.k === 'sleep' ? -f.facing * 26 : 0;
    if (fr.dx != null || back) f.x = e.x0 + (fr.dx || 0) + back;
  }
  if (this.smoke) { for (const q of this.smoke) { q.t += dt; q.x += q.vx * dt; q.y -= 6 * dt; q.r += 4 * dt; } this.smoke = this.smoke.filter(q => q.t < q.life); }
};
const _showFinish = FPs.finish;
FPs._showFinish = function (res) { return _showFinish.call(this, res); };
FPs.finish = function (res) {
  const big = res.method === 'KO' || res.method === 'TKO' || res.method === 'SUBMISSION';
  if (!this.emoteWait && (big || (res.win && !res.draw && res.method !== 'DRAW')) && !this.done && !this.cfg.scout && !this.showK && this.cfg.mode !== 'drill' && !(typeof OnlineFight !== 'undefined' && this instanceof OnlineFight) && !res.forfeit) {
    const w = res.win ? this.p : this.o;
    this.emoteWait = { res, t: 0, dur: w === this.p ? 25 : 4, w }; // your win: celebrate until you hit DONE (moves on by itself after 25s)
    for (const f of [this.p, this.o]) this.endEmote(f);
    if (w.state !== 'down') { this.startEmote(w, movesFor(this, w).emote, false); this.floatText(w, w === this.p ? 'TAP AN EMOTE!' : 'SHOWING OFF', '#ffe27a'); }
    return;
  }
  return _showFinish.call(this, res);
};
const _showDraw = FPs.draw;
FPs.draw = function (ctx) {
  _showDraw.call(this, ctx);
  if (G.scene !== this && !(G.scene && G.scene.fight === this)) return;
  const cam = Math.round(this.camX || 0);
  // smoke clouds from the smoke machine walkout
  if (this.smoke) for (const q of this.smoke) { ctx.globalAlpha = .55 * (1 - q.t / q.life); Gfx.circle(ctx, Math.round(q.x - cam), Math.round(q.y), Math.round(q.r), '#c9ccd6'); } ctx.globalAlpha = 1;
  // intro: show the walkout name under the fighter's nickname
  if (this.phase === 'intro') {
    const s = G.safe, wp = MOVE(movesFor(this, this.p).walkout), wo = MOVE(movesFor(this, this.o).walkout);
    if (wp && wp.id !== 'walk') Font.draw(ctx, 'WALKOUT: ' + wp.n.toUpperCase(), 10 + s.l, 50, '#ffe27a', { outline: OUTL });
    if (wo && wo.id !== 'walk') Font.draw(ctx, 'WALKOUT: ' + wo.n.toUpperCase(), G.W - 10 - s.r, 50, '#ffe27a', { align: 'right', outline: OUTL });
  }
  // the taunt button, next to pause
  if (this.phase === 'fight' && this.p.isPlayer && !(typeof OnlineFight !== 'undefined' && this instanceof OnlineFight) && this.cfg.mode !== 'drill') {
    const r = this.tauntRect(), on = this.canTaunt();
    Gfx.rect(ctx, r.x - 1, r.y - 1, r.w + 2, r.h + 2, OUTL); Gfx.rect(ctx, r.x, r.y, r.w, r.h, on ? '#5a2a6a' : '#2a2030');
    if (!on && this.tauntCD > 0) Gfx.rect(ctx, r.x, r.y + r.h - 2, Math.round(r.w * (1 - this.tauntCD / 4)), 2, '#c87aff');
    Font.draw(ctx, 'TAUNT', r.x + r.w / 2, r.y + 3, on ? '#ffffff' : '#6a6080', { align: 'center' });
  }
  // after a KO: pick an emote, or skip ahead
  const W = this.emoteWait;
  if (W && !W.done && G.scene === this) {
    const s = G.safe, list = EMOTES.filter(e => Moves.owns(e.id)), mine = W.w === this.p;
    if (mine) {
      const n = Math.min(list.length, 9), bw = Math.min(52, Math.floor((G.W - 20 - s.l - s.r - 60) / n) - 3), tot = n * (bw + 3) + 56, x0 = Math.round(G.W / 2 - tot / 2), y = G.H - 22 - s.b;
      list.slice(0, n).forEach((e, i) => {
        let lab = e.n.toUpperCase(); if (Font.width(lab) > bw - 4) lab = ({ flex: 'FLEX', wave: 'C\'MON', bow: 'BOW', chest: 'POUND', dance: 'DANCE', pushup: 'PUSHUP', sleep: 'NAP', flip: 'FLIP', worm: 'WORM' })[e.id] || lab.slice(0, 5);
        if (UI.btn(ctx, x0 + i * (bw + 3), y, bw, 16, lab, { color: W.w.emo && W.w.emo.k === e.id ? '#5a2a6a' : '#2a2040' })) { if (this.cel) { this.cel = null; this.p.dy = 0; this.p.drawFace = 0; this.p.x = clamp(this.p.x, FENCE_L, FENCE_R); } this.endEmote(W.w); this.startEmote(W.w, e.id, false); W.t = Math.min(W.t, W.dur - 2.6); }
      });
      if (UI.btn(ctx, x0 + n * (bw + 3) + 4, y, 52, 16, W.dur - W.t < 6 ? 'DONE ' + Math.ceil(W.dur - W.t) : 'DONE ▶', { color: '#7a2a28' })) W.t = W.dur + 1;
    } else if (UI.anyTap()) W.t = W.dur + 1;
  }
};

// ================================================================ shop: the MOVES tab
ShopScene.prototype.drawMoves = function (ctx, px, py, pw, ph, gx, gw) {
  const W = G.W, s = G.safe, L = Game.look(), t = G.t;
  // preview: you doing the picked move
  const sel = this.msel ? MOVE(this.msel) : null, isW = sel && WALKOUTS.includes(sel);
  if (!this.mpv) [this.mpv, this.mpvc] = makeCanvas(pw - 2, ph - 2);
  const c = this.mpvc; c.clearRect(0, 0, pw - 2, ph - 2);
  Gfx.rect(c, 0, ph - 15, pw - 2, 13, '#2e2440');
  const k = sel ? sel.id : Moves.of(L).emote, tt = t % (isW ? 3 : (EMO_LEN[k] ? EMO_LEN[k] + .6 : 2.4));
  let pose = POSE.stand, dy = 0, rot = 0, dx = 0, face = 1;
  if (isW) {
    pose = walkPose(POSE.stand, t * 2.2, 1, t);
    if (k === 'shadow') pose = Math.sin(t * 9) > 0 ? POSE.jab : walkPose(POSE.guard, t * 2.2, 1, t);
    if (k === 'hype') { pose = POSE.win_arms; dy = Math.abs(Math.sin(t * 7)) * 7; }
    if (k === 'robot') pose = P({ lean: 0, twist: 0, tilt: 0, gFx: 15, gFy: 40, gRx: 14, gRy: 40, hy: 28 }, walkPose(POSE.stand, Math.floor(t * 2.2 * 4) / 4, 1, 0));
    if (k === 'back') face = -1;
  } else { const fr = emoteFrame(k, tt, 1); pose = fr.pose; dy = fr.dy || 0; rot = fr.rot || 0; dx = fr.dx || 0; }
  const fx = (pw - 2) / 2 + dx * 1.3, fy = ph - 10 - dy * 1.3;
  c.save(); if (rot) { c.translate(fx, fy); c.rotate(rot); c.translate(-fx, -fy); }
  drawFighter(c, L, pose, Math.round(fx), Math.round(fy), face, { scale: 1.3 });
  c.restore();
  if (isW && k === 'pyro') for (let i = 0; i < 8; i++) { const h = (t * 90 + i * 17) % 60; Gfx.rect(c, (i % 2 ? 10 : pw - 14) + (i % 3), ph - 14 - h, 1, 2, ['#ffe27a', '#ff9a3a'][i % 2]); }
  if (isW && k === 'royal') for (let i = 0; i < 14; i++) Gfx.rect(c, (i * 23 + Math.sin(t + i) * 4) % (pw - 4), (t * 20 + i * 31) % (ph - 16), 2, 2, ['#f2c14e', '#ffe9a0'][i % 2]);
  if (isW && k === 'smoke') for (let i = 0; i < 6; i++) { c.globalAlpha = .5; Gfx.circle(c, 10 + i * 14 + Math.sin(t + i) * 3, ph - 16 - (i % 2) * 4, 7, '#c9ccd6'); c.globalAlpha = 1; }
  if (!isW && k === 'sleep' && Math.sin(t * 3) > 0) Font.draw(c, 'Z z', pw / 2 + 10, ph - 40, '#9fd3ff');
  ctx.drawImage(this.mpv, px + 1, py + 1);
  // two lists: walkouts and emotes
  const cw = Math.floor((gw - 4) / 2), M = Moves.of(L);
  const col = (x, title, list, kind) => {
    Font.draw(ctx, title, x + 2, 42, '#8a90a8');
    const rh = Math.min(12, Math.floor((G.H - 34 - s.b - 54) / list.length));
    list.forEach((m, i) => {
      const y = 51 + i * rh, own = Moves.owns(m.id), on = kind === 'w' ? M.walkout === m.id : M.emote === m.id || M.taunt === m.id;
      const sl = this.msel === m.id;
      if (UI.btn(ctx, x, y, cw, rh - 1, '', { color: sl ? '#3a2a50' : '#1c1628' })) { this.msel = m.id; Audio_.sfx('ui'); }
      Font.draw(ctx, m.n.toUpperCase(), x + 3, y + (rh - 8) / 2, on ? '#9fffb0' : '#f4efe1');
      const tag = on ? (kind === 'w' ? 'ON' : [M.emote === m.id ? 'KO' : '', M.taunt === m.id ? 'TAUNT' : ''].filter(Boolean).join('+')) : own ? '' : m.coins ? '◆' + m.coins : '$' + m.cash;
      if (tag) Font.draw(ctx, tag, x + cw - 3, y + (rh - 8) / 2, on ? '#9fffb0' : m.coins ? '#ffe27a' : '#9fffb0', { align: 'right' });
    });
  };
  col(gx, 'WALKOUTS', WALKOUTS, 'w'); col(gx + cw + 4, 'EMOTES + TAUNTS', EMOTES, 'e');
  // bottom bar
  const by = G.H - 34 - s.b;
  UI.panel(ctx, px, by, W - px - 6 - s.r, 30, '#14101c', '#3a2e50');
  if (!sel) { Font.wrap('Walkouts play before the fight. Taunt during a fight with the TAUNT button. Emotes play after a knockout.', W - px - 20 - s.r).slice(0, 2).forEach((l, i) => Font.draw(ctx, l, px + 6, by + 6 + i * 9, '#8a90a8')); return; }
  Font.draw(ctx, sel.n.toUpperCase(), px + 6, by + 5, '#ffe27a');
  const own = Moves.owns(sel.id), bw = isW ? 92 : 58, bx = W - 6 - s.r - (isW || !own ? bw : bw * 2 + 4) - 4;
  Font.wrap(sel.d, bx - px - 12).slice(0, 2).forEach((l, i) => Font.draw(ctx, l, px + 6, by + 15 + i * 8, '#c9c2b2'));
  if (own) {
    if (isW) { if (UI.btn(ctx, bx, by + 6, bw, 18, M.walkout === sel.id ? 'USING IT' : 'USE IT', { color: '#1d3326' })) { L.walkout = sel.id; Game.saveAll(); Audio_.sfx('good'); } }
    else {
      if (UI.btn(ctx, bx, by + 6, bw, 18, M.emote === sel.id ? 'KO: ON' : 'AFTER KO', { color: '#1d3326' })) { L.emote = sel.id; Game.saveAll(); Audio_.sfx('good'); }
      if (UI.btn(ctx, bx + bw + 4, by + 6, bw, 18, M.taunt === sel.id ? 'TAUNT: ON' : 'AS TAUNT', { color: '#2a2a4a' })) { L.taunt = sel.id; Game.saveAll(); Audio_.sfx('good'); }
    }
  } else if (UI.btn(ctx, bx, by + 6, bw, 18, 'BUY ' + (sel.coins ? '◆' + sel.coins : '$' + sel.cash), { color: '#3a2e18' })) {
    let ok = false;
    if (sel.coins) ok = Game.spendCoins(sel.coins);
    else if (!Game.S.career) { Audio_.sfx('bad'); G.toast('Cash comes from your career. Start one first.', 3); }
    else ok = Game.spend(sel.cash);
    if (ok) { Moves.give(sel.id); if (isW) L.walkout = sel.id; else L.emote = sel.id; Game.saveAll(); Audio_.sfx('good'); G.toast('Bought ' + sel.n + '!', 3); }
  }
};

// ================================================================ new maps
VENUES.procage = { out: true, covered: true, n: 'PRO CAGE' };
VENUES.ringdome = { out: true, covered: true, n: 'RING DOME' };
VENUES.neon = { out: true, covered: true, n: 'NEON STRIP' };
VENUES.grand = { out: true, covered: true, n: 'GRAND HALL' };
VENUES.street = { out: true, n: 'BACK ALLEY' };
QUICK_MAPS.push(['procage', 'PRO CAGE'], ['ringdome', 'RING'], ['neon', 'NEON'], ['grand', 'HALL'], ['street', 'ALLEY']);
Object.assign(NEW_MAPS, { procage: 1, ringdome: 1, neon: 1, grand: 1, street: 1 });
if (typeof Ladder !== 'undefined' && Ladder.maps) Ladder.maps.push('procage', 'neon', 'street');
const SHOW_MAPS = ['procage', 'ringdome', 'neon', 'grand', 'street'];
function crowdRows(c, w, rows, y0, col, seed) {
  const r = seeded(seed);
  for (let k = 0; k < rows; k++) for (let x = 0; x < w; x += 4) {
    const y = y0 - k * 8 + Math.floor(r() * 3);
    c.fillStyle = shade(col, -k * .1 + r() * .08); c.fillRect(x, y, 3, 10); c.fillRect(x + 1, y - 3, 2, 3);
  }
}
const _showLayer = BG.moreLayer;
BG.moreLayer = function (kind, W) {
  if (!SHOW_MAPS.includes(kind)) return _showLayer.call(this, kind, W);
  return this.layer('o_' + kind, W + 80, 180, (c, w) => {
    const r = seeded(kind.length * 77);
    if (kind === 'procage') {
      Gfx.vgrad(c, 0, 0, w, 130, '#03040a', '#0e1428', 10);
      for (let k = 0; k < 3; k++) for (let x = 0; x < w; x++) { const yy = 8 + k * 9 + Math.round(Math.pow((x - w / 2) / (w / 2), 2) * 10); c.fillStyle = '#1a2036'; c.fillRect(x, yy, 1, 2); }
      crowdRows(c, w, 8, 112, '#1e2236', 3);
      // the big screen
      for (const [sx, col, tx] of [[Math.round(w * .2 - 30), '#2a4a8a', 'PRO CAGE'], [Math.round(w * .8 - 30), '#8a2a2a', 'FIGHT NIGHT']]) {
        c.fillStyle = '#3a3a44'; c.fillRect(sx + 14, 0, 2, 40); c.fillRect(sx + 44, 0, 2, 40);
        c.fillStyle = '#0a0a10'; c.fillRect(sx - 2, 38, 64, 30); c.fillStyle = col; c.fillRect(sx, 40, 60, 26);
        Font.draw(c, tx, sx + 30, 44, '#f4efe1', { align: 'center' }); Font.draw(c, 'LIVE', sx + 30, 55, '#ff5a5a', { align: 'center' });
      }
      Gfx.vgrad(c, 0, 116, w, 18, '#0a0c14', '#141824', 3);
      for (let i = 0, x = 6; x < w; i++) { const tx = ['PRO CAGE', 'CORNERLIGHT', 'FIGHT NIGHT'][i % 3], tw = Font.width(tx) + 10; c.fillStyle = i % 2 ? '#1a2a5a' : '#5a1a1a'; c.fillRect(x, 119, tw, 10); Font.draw(c, tx, x + 5, 120, '#f4efe1'); x += tw + 6; }
    } else if (kind === 'ringdome') {
      Gfx.vgrad(c, 0, 0, w, 130, '#14182a', '#2a3460', 10);
      for (let x = 0; x < w; x += 2) { const yy = 6 + Math.round(Math.pow((x - w / 2) / (w / 2), 2) * 26); c.fillStyle = '#3a4470'; c.fillRect(x, yy, 2, 1); }
      crowdRows(c, w, 10, 118, '#3a3050', 5);
      for (let i = 0; i < 40; i++) { c.fillStyle = ['#f4efe1', '#ff5a8a', '#5ae0ff', '#ffe27a'][i % 4]; c.fillRect(Math.floor(r() * w), 50 + Math.floor(r() * 60), 1, 1); }
      for (const [x, col] of [[30, '#c23b3b'], [w / 2 - 30, '#2c5fae'], [w - 90, '#f2c14e']]) { c.fillStyle = col; c.fillRect(x, 44, 60, 12); Font.draw(c, 'RING DOME', x + 30, 46, '#ffffff', { align: 'center' }); }
      Gfx.vgrad(c, 0, 118, w, 16, '#1a1a2a', '#2a2a3a', 3);
    } else if (kind === 'neon') {
      Gfx.vgrad(c, 0, 0, w, 130, '#12041e', '#3a0a3a', 10);
      // casino towers outside the big windows
      for (let x = 0, i = 0; x < w; i++) { const bw = 20 + (i * 9) % 18, bh = 50 + (i * 13) % 40; c.fillStyle = '#1e0a2a'; c.fillRect(x, 96 - bh, bw, bh); for (let wy = 100 - bh; wy < 92; wy += 5) for (let wx = x + 2; wx < x + bw - 2; wx += 4) { c.fillStyle = r() < .5 ? ['#ff5ab0', '#5ae0ff', '#ffe27a'][Math.floor(r() * 3)] : '#2a1238'; c.fillRect(wx, wy, 2, 2); } x += bw + 4; }
      crowdRows(c, w, 5, 116, '#3a1440', 9);
      // neon signs
      const sign = (x, y, txt, col) => { c.fillStyle = '#14041a'; c.fillRect(x - 2, y - 2, Font.width(txt) * 2 + 4, 20); Font.draw(c, txt, x, y, col, { scale: 2 }); };
      sign(Math.round(w / 2 - 50), 46, 'NEON STRIP', '#ff5ab0'); sign(20, 52, '777', '#ffe27a'); sign(w - 70, 52, 'WIN!', '#5ae0ff');
      Gfx.vgrad(c, 0, 118, w, 16, '#2a0a2a', '#1a061e', 3);
      for (let x = 0; x < w; x += 6) { c.fillStyle = (x / 6) % 2 ? '#ffe27a' : '#ff5ab0'; c.fillRect(x, 117, 2, 2); }
    } else if (kind === 'grand') {
      Gfx.vgrad(c, 0, 0, w, 130, '#1a0e08', '#3a2414', 10);
      // two balconies with railings
      for (const [y, rows] of [[56, 3], [98, 5]]) { crowdRows(c, w, rows, y, '#3a2a20', y); c.fillStyle = '#6a4a2a'; c.fillRect(0, y + 8, w, 4); c.fillStyle = '#8a6a3a'; c.fillRect(0, y + 8, w, 1); for (let x = 0; x < w; x += 6) { c.fillStyle = '#4a3220'; c.fillRect(x, y + 12, 2, 6); } }
      for (let x = 20; x < w; x += 90) { c.fillStyle = '#5a3a1a'; c.fillRect(x, 0, 6, 130); c.fillStyle = '#7a5a2a'; c.fillRect(x + 1, 0, 1, 130); }
      c.fillStyle = '#7a1a1a'; c.fillRect(w / 2 - 60, 6, 120, 14); Font.draw(c, 'GRAND HALL', w / 2, 9, '#f2c14e', { align: 'center' });
      Gfx.vgrad(c, 0, 118, w, 16, '#2a1a10', '#3a2414', 3);
    } else if (kind === 'street') {
      Gfx.vgrad(c, 0, 0, w, 60, '#04060e', '#141a2a', 6);
      // brick walls, windows, a fire escape, graffiti
      this.bricks(c, 0, 20, w, 112, '#4a2a24', '#2a1612');
      for (let x = 10, i = 0; x < w - 20; x += 46, i++) { c.fillStyle = r() < .5 ? '#ffd27a' : '#14182a'; c.fillRect(x, 30, 14, 16); c.fillStyle = '#2a1a14'; c.fillRect(x - 1, 46, 16, 2); c.fillRect(x + 6, 30, 1, 16); }
      c.fillStyle = '#1a1a22'; for (let y = 52; y < 100; y += 22) c.fillRect(w * .62, y, 60, 2); for (let k = 0; k < 3; k++) for (let s = 0; s < 22; s += 3) c.fillRect(w * .62 + 8 + s * 1.5 + k * 0, 52 + k * 22 + s, 4, 1);
      c.fillRect(w * .62, 52, 1, 46); c.fillRect(w * .62 + 59, 52, 1, 46);
      const tag = (x, y, txt, col) => { Font.draw(c, txt, x + 1, y + 1, '#14141c', { scale: 2 }); Font.draw(c, txt, x, y, col, { scale: 2 }); };
      tag(24, 72, 'BOOM', '#ff5ab0'); tag(w * .34, 80, 'CL', '#5ae0ff'); tag(w - 90, 70, 'POW!', '#ffe27a');
      // chain-link fence + dumpster
      c.fillStyle = 'rgba(170,180,200,.25)'; for (let x = 0; x < w; x += 4) for (let y = 100; y < 132; y += 4) { c.fillRect(x + ((y / 4) % 2) * 2, y, 2, 1); }
      c.fillStyle = '#5a5c64'; c.fillRect(0, 98, w, 2);
      c.fillStyle = '#2f5a3a'; c.fillRect(w * .2, 108, 40, 22); c.fillStyle = '#244a2e'; c.fillRect(w * .2 - 2, 106, 44, 4);
    }
  });
};
const _showMore = BG.more;
BG.more = function (ctx, camX, t, kind, worldW, px) {
  if (!SHOW_MAPS.includes(kind)) return _showMore.apply(this, arguments);
  const W = G.W, fy = 140;
  ctx.drawImage(this.moreLayer(kind, W), px, 0);
  const fx0 = Math.round(30 - camX), fx1 = Math.round(worldW - 30 - camX);
  if (kind === 'procage') {
    for (let i = 0; i < 10; i++) if (Math.sin(t * 3 + i * 7.1) > .985) { const x = (i * 53 + px) % W, y = 60 + (i * 19) % 50; this.glow(ctx, x, y, 6, '#ffffff', .6); }
    for (let i = 0; i < 4; i++) { const x = W * (i + .5) / 4; this.glow(ctx, x, 6, 16, '#e9f4ff', .14); }
    Gfx.vgrad(ctx, 0, fy - 8, W, 48, '#2a2e3a', '#14161c', 6);
    // the eight-sided logo ring painted on the mat
    const lx = Math.round(worldW / 2 - camX); ctx.globalAlpha = .35;
    const oct = []; for (let k = 0; k < 8; k++) { const a = Math.PI / 8 + k * Math.PI / 4; oct.push([lx + Math.cos(a) * 60, fy + 12 + Math.sin(a) * 10]); }
    for (let k = 0; k < 8; k++) { const a = oct[k], b = oct[(k + 1) % 8]; Gfx.line(ctx, a[0], a[1], b[0], b[1], '#5a8aff'); }
    Font.draw(ctx, 'PRO CAGE', lx, fy + 8, '#f4efe1', { align: 'center' }); ctx.globalAlpha = 1;
    // black fence with blue padded posts: the back half of the eight sides
    ctx.fillStyle = 'rgba(40,44,56,.5)'; for (let y = 72; y < fy - 8; y += 3) ctx.fillRect(fx0, y, fx1 - fx0, 1); for (let x = fx0; x < fx1; x += 3) ctx.fillRect(x, 72, 1, fy - 80);
    Gfx.rect(ctx, fx0, 69, fx1 - fx0, 4, '#0a0a10'); Gfx.rect(ctx, fx0, 69, fx1 - fx0, 1, '#2a3a6a');
    for (let x = fx0 + 60; x < fx1 - 20; x += 90) { Gfx.rect(ctx, x - 2, 66, 5, fy - 72, '#0a0a10'); Gfx.rect(ctx, x - 2, 66, 5, 6, '#2a5aff'); }
  } else if (kind === 'ringdome') {
    for (let i = 0; i < 5; i++) { const x = W * (i + .5) / 5; Gfx.rect(ctx, x - 6, 2, 12, 3, '#2a2a33'); this.glow(ctx, x, 6, 18, '#ffffff', .2); }
    for (let i = 0; i < 8; i++) if (Math.sin(t * 2.3 + i * 4.7) > .97) this.glow(ctx, (i * 61 + px) % W, 70 + (i * 13) % 40, 5, '#ffffff', .7);
    Gfx.vgrad(ctx, 0, fy - 8, W, 48, '#dcd8cc', '#a8a498', 6);
    const lx = Math.round(worldW / 2 - camX); ctx.globalAlpha = .3; Font.draw(ctx, 'RING DOME', lx, fy + 8, '#2c5fae', { align: 'center', scale: 2 }); ctx.globalAlpha = 1;
    Gfx.rect(ctx, 0, fy - 9, W, 2, '#2c5fae');
    // back ropes
    for (const [y, c] of [[92, '#c23b3b'], [106, '#f4efe1'], [120, '#2c5fae']]) { Gfx.rect(ctx, fx0, y, fx1 - fx0, 2, c); Gfx.rect(ctx, fx0, y + 2, fx1 - fx0, 1, shade(c, -.4)); }
  } else if (kind === 'neon') {
    for (let i = 0; i < 6; i++) { const x = W * (i + .5) / 6, c = ['#ff5ab0', '#5ae0ff', '#ffe27a'][i % 3]; this.glow(ctx, x, 6, 16, c, .14 + Math.sin(t * 3 + i) * .05); }
    // sweeping lasers
    ctx.globalAlpha = .18; for (let i = 0; i < 3; i++) { const a = Math.sin(t * .8 + i * 2) * .6, x0 = W * (i + .5) / 3; Gfx.line(ctx, x0, 0, x0 + Math.sin(a) * 160, 130, ['#ff5ab0', '#5ae0ff', '#7aff8a'][i]); } ctx.globalAlpha = 1;
    Gfx.vgrad(ctx, 0, fy - 8, W, 48, '#2a1a3a', '#140a1e', 6);
    const lx = Math.round(worldW / 2 - camX); ctx.globalAlpha = .4; Font.draw(ctx, 'NEON STRIP', lx, fy + 8, '#ff5ab0', { align: 'center', scale: 2 }); ctx.globalAlpha = 1;
    // gold cage
    ctx.fillStyle = 'rgba(232,185,35,.12)'; for (let y = 72; y < fy - 8; y += 3) ctx.fillRect(fx0, y, fx1 - fx0, 1); for (let x = fx0; x < fx1; x += 3) ctx.fillRect(x, 72, 1, fy - 80);
    Gfx.rect(ctx, fx0, 69, fx1 - fx0, 3, '#c8901a'); Gfx.rect(ctx, fx0, 69, fx1 - fx0, 1, '#ffe27a');
  } else if (kind === 'grand') {
    for (let i = 0; i < 4; i++) { const x = W * (i + .5) / 4; Gfx.rect(ctx, x, 0, 1, 14, '#2a1a10'); Gfx.rect(ctx, x - 5, 14, 11, 4, '#3a2a1a'); this.glow(ctx, x, 20, 20, '#ffd88a', .18); }
    // cigar-smoke haze drifting across
    ctx.globalAlpha = .08; for (let i = 0; i < 5; i++) Gfx.rect(ctx, Math.round(((t * 6 + i * 90) % (W + 120)) - 120), 40 + i * 14, 120, 6, '#e9e2d6'); ctx.globalAlpha = 1;
    Gfx.vgrad(ctx, 0, fy - 8, W, 48, '#d8ccb0', '#a8987a', 6);
    Gfx.rect(ctx, 0, fy - 9, W, 2, '#7a1a1a');
    for (const [y, c] of [[94, '#7a1a1a'], [108, '#e9e2d6'], [122, '#7a1a1a']]) { Gfx.rect(ctx, fx0, y, fx1 - fx0, 2, c); Gfx.rect(ctx, fx0, y + 2, fx1 - fx0, 1, shade(c, -.4)); }
  } else if (kind === 'street') {
    // flickering streetlight
    const on = !(Math.sin(t * 13) > .7 && Math.sin(t * 2.1) > .3), lx = px + Math.round((W + 80) * .48);
    Gfx.rect(ctx, lx, 10, 3, 120, '#2a2a33'); Gfx.rect(ctx, lx - 10, 10, 14, 3, '#2a2a33'); Gfx.rect(ctx, lx - 12, 13, 8, 3, on ? '#ffe9a0' : '#4a4a3a');
    if (on) { ctx.globalAlpha = .1; Gfx.poly(ctx, [[lx - 12, 16], [lx - 4, 16], [lx + 30, 140], [lx - 50, 140]], '#ffe9a0'); ctx.globalAlpha = 1; }
    // wet asphalt, a puddle, a manhole that steams
    Gfx.vgrad(ctx, 0, fy - 8, W, 48, '#2a2c34', '#16181e', 6);
    for (let i = 0; i < 30; i++) { const x = Math.round((i * 47) % worldW - camX); if (x > -2 && x < W) Gfx.rect(ctx, x, fy - 4 + (i * 11) % 30, 3, 1, '#3a3c46'); }
    const mx = Math.round(worldW * .5 - camX); Gfx.rect(ctx, mx - 10, fy + 20, 20, 4, '#14161c'); Gfx.rect(ctx, mx - 8, fy + 21, 16, 2, '#3a3c44');
    ctx.globalAlpha = .25; for (let i = 0; i < 4; i++) { const k = (t * .6 + i / 4) % 1; Gfx.circle(ctx, mx + Math.sin(t + i) * 4, fy + 18 - k * 40, 4 + k * 6, '#c9ccd6'); } ctx.globalAlpha = 1;
    ctx.globalAlpha = .3; Gfx.rect(ctx, Math.round(worldW * .3 - camX), fy + 6, 34, 3, '#5a6a9a'); ctx.globalAlpha = 1;
  }
  return true;
};
const _showFront = BG.moreFront;
BG.moreFront = function (ctx, kind, bx) {
  if (!SHOW_MAPS.includes(kind)) return _showFront.apply(this, arguments);
  const left = bx + 11 < G.W / 2, x = left ? bx + 22 : bx, t = G.t;
  if (kind === 'procage') { Gfx.rect(ctx, x - 3, 58, 7, 94, '#0a0a10'); Gfx.rect(ctx, x - 3, 70, 7, 18, '#2a5aff'); Gfx.rect(ctx, x - 2, 71, 1, 16, '#6a9aff'); ctx.fillStyle = 'rgba(60,64,80,.35)'; for (let y = 60; y < 150; y += 3) ctx.fillRect(left ? x - 18 : x + 4, y, 14, 1); }
  else if (kind === 'ringdome' || kind === 'grand') {
    const c = kind === 'grand' ? ['#7a1a1a', '#e9e2d6', '#7a1a1a'] : ['#c23b3b', '#f4efe1', '#2c5fae'];
    Gfx.rect(ctx, x - 3, 84, 7, 68, '#d8d8e0'); Gfx.rect(ctx, x - 3, 84, 7, 4, c[0]);
    c.forEach((col, i) => Gfx.rect(ctx, left ? x - 22 : x + 4, 96 + i * 14, 18, 2, col));
  }
  else if (kind === 'neon') { Gfx.rect(ctx, x - 3, 58, 7, 94, '#2a1a0a'); Gfx.rect(ctx, x - 3, 58, 7, 94, '#c8901a'); Gfx.rect(ctx, x - 1, 58, 1, 94, '#ffe27a'); Gfx.rect(ctx, x - 6, 148, 13, 4, Math.sin(t * 6) > 0 ? '#ff5ab0' : '#5ae0ff'); }
  else if (kind === 'street') {
    // a burning barrel on each side
    Gfx.rect(ctx, bx + 4, 128, 16, 24, '#5a3a2a'); Gfx.rect(ctx, bx + 4, 134, 16, 2, '#3a2214'); Gfx.rect(ctx, bx + 4, 144, 16, 2, '#3a2214');
    const f = Math.floor(t * 10) % 2;
    Gfx.poly(ctx, [[bx + 5, 128], [bx + 8, 118 + f], [bx + 11, 122], [bx + 13, 114 - f], [bx + 16, 121], [bx + 19, 128]], '#e8402a');
    Gfx.poly(ctx, [[bx + 8, 128], [bx + 11, 121 - f], [bx + 13, 124], [bx + 16, 128]], '#ffb02a');
    this.glow(ctx, bx + 12, 122, 16, '#ff9a3a', .18);
  }
  return true;
};

// ================================================================ SANDBOX
const SB_FIGHTERS = () => ['you'].concat(QUICK_RIVALS, ['bossVictor', 'bossSoap', 'bossAda']);
class SandboxScene {
  enter() { Audio_.play('title'); }
  draw(ctx) {
    const W = G.W, H = G.H, s = G.safe, SB = Game.S.sandbox = Game.S.sandbox || { me: 'you', them: 'moreno', infP: false, infO: false, cpu: 'fight', noTimer: false, rounds: 3 };
    ctx.fillStyle = '#0e1418'; ctx.fillRect(0, 0, W, H);
    for (let x = 0; x < W; x += 12) Gfx.rect(ctx, x, H - 6, 6, 6, '#1a2a2a');
    UI.title(ctx, 'SANDBOX');
    if (UI.back(ctx)) return G.go(new FightNightScene());
    const x0 = 8 + s.l, aw = W - 16 - s.l - s.r, all = SB_FIGHTERS();
    // two fighter pickers with arrows
    const pick = (x, w, label, key, col) => {
      const i = Math.max(0, all.indexOf(SB[key])), id = all[i], look = id === 'you' ? Game.look() : CAST[RIVALS[id].cast].look;
      UI.panel(ctx, x, 22 + s.t, w, 64, '#141c22', col);
      Font.draw(ctx, label, x + w / 2, 25 + s.t, col, { align: 'center' });
      const port = id === 'you' ? Portrait.get('player', look, 'amused') : Portrait.get(RIVALS[id].cast, look, 'amused');
      ctx.drawImage(port, Math.round(x + w / 2 - 20), 33 + s.t);
      Font.draw(ctx, (id === 'you' ? look.name + ' (YOU)' : look.name).toUpperCase(), x + w / 2, 77 + s.t, '#f4efe1', { align: 'center' });
      if (UI.btn(ctx, x + 2, 44 + s.t, 14, 22, '<', { color: '#1a2440' })) { SB[key] = all[(i + all.length - 1) % all.length]; Audio_.sfx('ui'); }
      if (UI.btn(ctx, x + w - 16, 44 + s.t, 14, 22, '>', { color: '#1a2440' })) { SB[key] = all[(i + 1) % all.length]; Audio_.sfx('ui'); }
    };
    const pw = Math.floor((aw - 6) / 2);
    pick(x0, pw, 'YOU PLAY AS', 'me', '#9fd3ff');
    if (SB.them === 'you') SB.them = 'moreno';
    pick(x0 + pw + 6, pw, 'YOU FIGHT', 'them', '#ff9a8a');
    // switches
    const sw = [
      ['YOUR HEALTH', SB.infP ? 'INFINITE' : 'NORMAL', () => SB.infP = !SB.infP],
      ['THEIR HEALTH', SB.infO ? 'INFINITE' : 'NORMAL', () => SB.infO = !SB.infO],
      ['THE CPU', ({ fight: 'FIGHTS BACK', dummy: 'PUNCHING BAG' })[SB.cpu], () => SB.cpu = SB.cpu === 'fight' ? 'dummy' : 'fight'],
      ['CLOCK', SB.noTimer ? 'NO TIMER' : 'TIMER ON', () => SB.noTimer = !SB.noTimer],
      ['ROUNDS', String(SB.rounds), () => SB.rounds = SB.rounds === 1 ? 3 : SB.rounds === 3 ? 5 : 1],
      ['DIFFICULTY', DIFF[Settings.data.difficulty].n.toUpperCase(), () => { Settings.data.difficulty = (Settings.data.difficulty + 1) % DIFF.length; }],
    ];
    const cw = Math.floor((aw - 8) / 3), y1 = 90 + s.t;
    sw.forEach(([l, v, fn], i) => {
      const x = x0 + (i % 3) * (cw + 4), y = y1 + Math.floor(i / 3) * 24;
      Font.draw(ctx, l, x + 2, y, '#8a90a8');
      if (UI.btn(ctx, x, y + 8, cw, 14, v, { color: v === 'INFINITE' || v === 'PUNCHING BAG' || v === 'NO TIMER' ? '#3a2a50' : '#1e2438' })) { fn(); Audio_.sfx('ui'); Game.saveAll(); }
    });
    const Q = Game.S.quick, by = H - 26 - s.b, mi = Math.max(0, QUICK_MAPS.findIndex(m => m[0] === Q.map)), lk = !Game.mapOpen(Q.map);
    Font.draw(ctx, 'No coins or records in the sandbox. Just mess around.', W / 2, by - 10, '#5a6a70', { align: 'center' });
    if (UI.btn(ctx, x0, by, Math.floor(aw * .3), 20, 'CLOTHES')) G.go(new WardrobeScene({ back: () => G.go(new SandboxScene()) }));
    if (UI.btn(ctx, x0 + Math.floor(aw * .3) + 4, by, Math.floor(aw * .4) - 8, 20, (lk ? 'LOCKED: ' : 'MAP: ') + QUICK_MAPS[mi][1], { color: '#1d3326' })) { MapPickScene.backTo = () => G.go(new SandboxScene()); G.go(new MapPickScene()); }
    if (UI.btn(ctx, x0 + Math.floor(aw * .7), by, aw - Math.floor(aw * .7), 20, 'FIGHT ▶', { color: '#7a2a28' })) { if (lk) { Audio_.sfx('bad'); G.toast('That map is locked. Pick another.', 2.5); } else SandboxScene.start(); }
  }
  static start() {
    const SB = Game.S.sandbox, Q = Game.S.quick;
    const meR = SB.me === 'you' ? null : RIVALS[SB.me];
    const look = meR ? Object.assign({}, CAST[meR.cast].look) : Object.assign({}, Game.look(), { style: Q.style });
    BG.rollWeather();
    let venue = Q.map && Q.map !== 'auto' ? Q.map : (RIVALS[SB.them] || {}).venue;
    G.go(new FightScene({ mode: 'quick', rival: SB.them, venue, playerLook: look, playerStyle: meR ? meR.style : Q.style, playerStats: meR ? Object.assign({}, meR.stats) : { str: 2, kick: 2, wres: 2, cardio: 2 }, rounds: SB.rounds, cornerName: 'soap', noPerks: !!meR,
      sbP: meR ? meR.cast : null, sandbox: { infP: SB.infP, infO: SB.infO, cpu: SB.cpu, noTimer: SB.noTimer },
      onEnd: () => G.go(new SandboxScene()) }));
  }
}

// ================================================================ ACCOUNTS (optional sign in on this device)
const Accounts = {
  KEY: 'cornerlight_accounts',
  meta() {
    if (this._m) return this._m;
    let m = null; try { m = JSON.parse(localStorage.getItem(this.KEY) || 'null'); } catch (e) {}
    return this._m = m || { list: [{ id: 'main', name: 'PLAYER 1' }], cur: 'main', signed: false };
  },
  save() { try { localStorage.setItem(this.KEY, JSON.stringify(this.meta())); } catch (e) {} },
  cur() { const m = this.meta(); return m.list.find(a => a.id === m.cur) || m.list[0]; },
  keyFor(id) { return id === 'main' ? 'cornerlight_v1' : 'cornerlight_v1_p_' + id; },
  switchTo(id) { Game.saveAll(); const m = this.meta(); m.cur = id; m.signed = true; this.save(); location.reload(); },
  add(name, pin) { const m = this.meta(), id = 'a' + Date.now().toString(36); m.list.push({ id, name: name.toUpperCase(), pin: pin || '' }); m.signed = true; this.save(); return id; },
  remove(id) { const m = this.meta(); if (id === 'main' || id === m.cur) return; m.list = m.list.filter(a => a.id !== id); try { localStorage.removeItem(this.keyFor(id)); } catch (e) {} this.save(); },
  // a short summary of the signed-in player, kept for the leaderboard
  snap() {
    try { const a = this.cur(), P = Game.prof(), R = Game.rank(), L = Game.look(); Object.assign(a, { xp: R.xp, rank: R.n, wins: P.wins, ko: P.ko, look: { skin: L.skin, hair: L.hair, hairColor: L.hairColor, facial: L.facial, face: L.face, nose: L.nose, brow: L.brow, corner: L.corner, robe: L.robe, build: L.build, name: L.name } }); this.save(); } catch (e) {}
  },
};
// each account saves to its own slot; only the first one ever syncs with the iPhone app's own save
(() => {
  const id = Accounts.meta().cur;
  if (id !== 'main') {
    Store.key = Accounts.keyFor(id);
    const r0 = Store.read, w0 = Store.write;
    Store.read = function () { const keep = window.__CL_NATIVE_SAVE__; window.__CL_NATIVE_SAVE__ = null; try { return r0.call(this); } finally { window.__CL_NATIVE_SAVE__ = keep; } };
    Store.write = function (obj) { obj.savedAt = Date.now(); try { localStorage.setItem(this.key, JSON.stringify(obj)); return true; } catch (e) { return w0.call(this, obj); } };
  }
})();
const _accSave = Game.saveAll;
Game.saveAll = function () { const r = _accSave.apply(this, arguments); if (this.S && !Accounts._busy) { Accounts._busy = true; Accounts.snap(); Accounts._busy = false; } return r; };

class AccountScene {
  constructor(back) { this.back = back || (() => G.go(new TitleScene())); this.sel = Accounts.meta().cur; }
  enter() { Audio_.play('title'); }
  draw(ctx) {
    const W = G.W, H = G.H, s = G.safe, m = Accounts.meta();
    ctx.fillStyle = '#10131e'; ctx.fillRect(0, 0, W, H);
    UI.title(ctx, 'PLAYERS');
    if (UI.back(ctx)) return this.back();
    const x0 = 10 + s.l, aw = W - 20 - s.l - s.r;
    Font.draw(ctx, 'Signed in as ' + Accounts.cur().name + '. Every player has their own save.', W / 2, 22 + s.t, '#8a90a8', { align: 'center' });
    const rh = 20, n = Math.min(m.list.length, 5);
    m.list.slice(0, 5).forEach((a, i) => {
      const y = 34 + s.t + i * (rh + 3), cur = a.id === m.cur, sl = a.id === this.sel;
      if (UI.btn(ctx, x0, y, aw, rh, '', { color: sl ? '#2a2440' : '#141826' })) { this.sel = a.id; Audio_.sfx('ui'); }
      if (a.look) { const L = defaultLook(a.look); ctx.drawImage(Portrait.get('player', L, 'neutral'), 4, 4, 32, 18, x0 + 3, y + 1, 32, 18); }
      Font.draw(ctx, a.name + (a.pin ? '  [PIN]' : ''), x0 + 40, y + 3, cur ? '#9fffb0' : '#f4efe1');
      Font.draw(ctx, (a.rank || 'ROOKIE') + '  -  ' + (a.wins || 0) + ' WINS', x0 + 40, y + 11, '#8a90a8');
      if (cur) Font.draw(ctx, 'SIGNED IN', x0 + aw - 6, y + 7, '#9fffb0', { align: 'right' });
    });
    const by = H - 24 - s.b, bw = Math.floor((aw - 12) / 4), a = m.list.find(q => q.id === this.sel);
    if (m.list.length < 5 && UI.btn(ctx, x0, by, bw, 18, '+ NEW PLAYER', { color: '#1d3326' })) {
      askText('New player name', '', 12, v => { if (!v) return; askText('4-digit PIN (optional, leave empty for none)', '', 4, pin => { const id = Accounts.add(v, (pin || '').replace(/\D/g, '').slice(0, 4)); G.toast('Made ' + v.toUpperCase() + '. Switching...', 2); setTimeout(() => Accounts.switchTo(id), 500); }); });
    }
    if (a && a.id !== m.cur && UI.btn(ctx, x0 + bw + 4, by, bw, 18, 'SIGN IN', { color: '#2a4a8a' })) {
      if (a.pin) askText('PIN for ' + a.name, '', 4, v => { if (v === a.pin) Accounts.switchTo(a.id); else { Audio_.sfx('bad'); G.toast('Wrong PIN.', 2); } });
      else Accounts.switchTo(a.id);
    }
    if (a && a.id === m.cur && UI.btn(ctx, x0 + bw + 4, by, bw, 18, 'RENAME')) askText('Player name', a.name, 12, v => { if (v) { a.name = v.toUpperCase(); Accounts.save(); } });
    if (a && a.id === m.cur && UI.btn(ctx, x0 + (bw + 4) * 2, by, bw, 18, a.pin ? 'REMOVE PIN' : 'SET PIN')) {
      if (a.pin) { a.pin = ''; Accounts.save(); G.toast('PIN removed.', 2); }
      else askText('New 4-digit PIN', '', 4, v => { const p = (v || '').replace(/\D/g, '').slice(0, 4); if (p.length === 4) { a.pin = p; Accounts.save(); G.toast('PIN set.', 2); } else if (v) G.toast('The PIN needs 4 numbers.', 2); });
    }
    if (a && a.id !== m.cur && a.id !== 'main' && UI.btn(ctx, x0 + (bw + 4) * 3, by, bw, 18, 'DELETE', { color: '#4a1a1a' })) {
      const doDel = () => G.go(new ConfirmScene('Delete ' + a.name + ' and all of their progress? This cannot be undone.', () => { Accounts.remove(a.id); this.sel = m.cur; G.go(this); }, () => G.go(this), 'DELETE', 'KEEP'), { instant: true });
      if (a.pin) askText('PIN for ' + a.name, '', 4, v => { if (v === a.pin) doDel(); else { Audio_.sfx('bad'); G.toast('Wrong PIN.', 2); } }); else doDel();
    }
    Font.draw(ctx, 'Saved on this device only. A PIN is a lock, not a password.', W / 2, by - 10, '#5a6070', { align: 'center' });
  }
}

// ================================================================ LEADERBOARD
class LeaderScene {
  constructor() { this.tab = LeaderScene.tab || 'league'; }
  enter() { Audio_.play('title'); }
  rows() {
    const L = Game.look(), R = Game.rank(), P = Game.prof();
    if (this.tab === 'league') {
      const out = QUICK_RIVALS.concat(['bossVictor', 'bossSoap', 'bossAda']).map(id => {
        const Rv = RIVALS[id], [w, l] = (Rv.record || '0-0').split('-').map(Number), st = Rv.stats, beat = (Game.S.beaten || {})[Rv.cast] || 0;
        return { name: CAST[Rv.cast].look.name || CAST[Rv.cast].name, sub: '"' + (CAST[Rv.cast].look.nick || '') + '"  ' + Rv.record, pts: w * 10 + (st.str + st.kick + st.wres + st.cardio) * 12 - beat * 15, cast: Rv.cast };
      });
      out.push({ name: L.name + ' (YOU)', sub: P.wins + '-' + P.losses + '  ' + R.n, pts: P.wins * 10 + P.ko * 4 + P.sub * 4 + Object.keys(Game.S.trophies || {}).length * 6, you: true });
      return out.sort((a, b) => b.pts - a.pts);
    }
    if (this.tab === 'device') return Accounts.meta().list.map(a => ({ name: a.name, sub: (a.rank || 'ROOKIE') + '  -  ' + (a.wins || 0) + ' wins, ' + (a.ko || 0) + ' KOs', pts: a.xp || 0, you: a.id === Accounts.meta().cur, look: a.look })).sort((a, b) => b.pts - a.pts);
    const A = Arcade.rec(), Ld = Game.S.ladder || {};
    return [['SURVIVAL', 'best run', A.surv || 0], ['TOURNAMENT', 'cups won', A.tWins || 0], ['SPEED BAG', 'best score', A.bag || 0], ['PAD WORK', 'best score', A.pads || 0], ['DUCK & HOP', 'best score', A.dodge || 0], ['THE LADDER', 'highest rung', Ld.best || 0], ['WIN STREAK', 'best streak', P.best || 0]].map(([n, sub, v]) => ({ name: n, sub, pts: v, plain: true }));
  }
  draw(ctx) {
    const W = G.W, H = G.H, s = G.safe;
    ctx.fillStyle = '#0e0a18'; ctx.fillRect(0, 0, W, H);
    UI.title(ctx, 'LEADERBOARD');
    if (UI.back(ctx)) return G.go(new TitleScene());
    const x0 = 10 + s.l, aw = W - 20 - s.l - s.r, tabs = [['league', 'THE LEAGUE'], ['device', 'THIS DEVICE'], ['arcade', 'MY BESTS']], tw = Math.floor((aw - 8) / 3);
    tabs.forEach(([k, n], i) => { if (UI.btn(ctx, x0 + i * (tw + 4), 22 + s.t, tw, 14, n, { sel: this.tab === k })) { this.tab = LeaderScene.tab = k; this.scroll = 0; Audio_.sfx('ui'); } });
    const rows = this.rows(), y0 = 40 + s.t, rh = 12, fit = Math.floor((H - y0 - 8 - s.b) / rh);
    const me = rows.findIndex(r => r.you);
    if (this.scroll == null || this.scrollFor !== this.tab) { this.scrollFor = this.tab; this.scroll = Math.max(0, Math.min(rows.length - fit, me - Math.floor(fit / 2))); }
    this.scroll = clamp(this.scroll, 0, Math.max(0, rows.length - fit));
    rows.slice(this.scroll, this.scroll + fit).forEach((r, k) => {
      const i = this.scroll + k, y = y0 + k * rh;
      Gfx.rect(ctx, x0, y, aw, rh - 1, r.you ? '#3a2e18' : k % 2 ? '#141826' : '#181c2c');
      if (!r.plain) Font.draw(ctx, '#' + (i + 1), x0 + 4, y + 2, i === 0 ? '#ffd24a' : i === 1 ? '#c9d6e6' : i === 2 ? '#d8905a' : '#8a90a8');
      Font.draw(ctx, r.name.toUpperCase(), x0 + (r.plain ? 4 : 28), y + 2, r.you ? '#ffe27a' : '#f4efe1');
      Font.draw(ctx, r.sub, x0 + Math.floor(aw * .45), y + 2, '#8a90a8');
      Font.draw(ctx, String(r.pts) + (r.plain ? '' : ' PTS'), x0 + aw - (rows.length > fit ? 22 : 4), y + 2, r.you ? '#ffe27a' : '#9fd3ff', { align: 'right' });
    });
    if (rows.length > fit) {
      if (this.scroll > 0 && UI.btn(ctx, W - 22 - s.r, y0, 14, 14, '^', { color: '#1a2440' })) this.scroll -= 3;
      if (this.scroll < rows.length - fit && UI.btn(ctx, W - 22 - s.r, H - 22 - s.b, 14, 14, 'v', { color: '#1a2440' })) this.scroll += 3;
    }
    if (this.tab === 'device' && rows.length < 2) Font.draw(ctx, 'Add players (top right of the title screen) to compete.', W / 2, H - 16 - s.b, '#5a6070', { align: 'center' });
    if (this.tab === 'league') if (rows.length <= fit) Font.draw(ctx, 'Win, KO and earn trophies to climb.', W / 2, H - 10 - s.b, '#5a6070', { align: 'center' });
  }
}
// your league position, for the title screen
function leaguePos() { try { const sc = new LeaderScene(); sc.tab = 'league'; const r = sc.rows(); return { i: r.findIndex(q => q.you) + 1, n: r.length }; } catch (e) { return null; } }

// ================================================================ title screen: SANDBOX, LEADERBOARD, sign in
const _showTitle = TitleScene.prototype.draw;
TitleScene.prototype.draw = function (ctx) {
  _showTitle.call(this, ctx);
  if (G.scene !== this) return;
  const W = G.W, s = G.safe, a = Accounts.cur(), m = Accounts.meta();
  // top right: who is playing
  const lab = m.signed || m.list.length > 1 ? a.name : 'SIGN IN', bw = Math.max(48, Font.width(lab) + 16), x = W - 4 - s.r - bw, y = 8 + s.t;
  if (UI.btn(ctx, x, y, bw, 13, lab, { color: '#1a2a4a' })) G.go(new AccountScene());
  if (UI._r && UI._r.length) UI._r[UI._r.length - 1].label = 'ACCOUNT';
};
