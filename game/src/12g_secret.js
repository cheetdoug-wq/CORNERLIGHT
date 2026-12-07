// ---------------------------------------------------------------- SECRET FINISHERS
// Hold off on your FINISH button until they're nearly out (15 health or less) and it turns into a
// purple SECRET button. The camera swings round in fake 3D while it plays. Three of them, in turn.
const SECRETS = {
  meteor: { n: 'METEOR FLIP', how: 'Front flip, heel drop, a flurry on the mat, then the stomp.', end: 5.5, titleAt: 4.3 },
  cyclone: { n: 'CYCLONE', how: 'Three spinning kicks, then a flying axe kick from the rafters.', end: 4.6, titleAt: 2.9 },
  quake: { n: 'EARTHQUAKE', how: 'Lift them overhead, slam them through the floor, finish on top.', end: 4.9, titleAt: 3.2 },
};
const SECRET_ORDER = ['meteor', 'dragon', 'cyclone', 'titan', 'quake', 'skyfall'], SECRET_HP = 15;
const METEOR_PUNCH = [1.5, 1.68, 1.86, 2.04, 2.22, 2.4, 2.58, 2.8], QUAKE_HAMMER = [1.75, 1.98, 2.21, 2.44, 2.7];
TROPHIES.push(['secret', 'SECRET KEEPER', 'Land a secret finisher.'], ['secret3', 'FULL SET', 'Land every secret finisher.']);
Object.assign(POSE, {
  tuck: P({ hx: 2, hy: 20, lean: .7, twist: .4, tilt: .3, gFx: 12, gFy: 30, gRx: 9, gRy: 28, fFx: 9, fFy: 12, fRx: 1, fRy: 11, aF: -1.2, aR: -1.2 }),
  axeUp: P({ hx: -2, hy: 29, lean: -.35, twist: .3, fFx: 16, fFy: 52, aF: .1, gFx: 4, gFy: 46, gRx: -6, gRy: 44 }),
  axeDown: P({ hx: 1, hy: 27, lean: .2, twist: .3, fFx: 22, fFy: 14, aF: .2, gFx: 10, gFy: 44, gRx: 2, gRy: 42 }),
  stompUp: P({ hx: 0, hy: 28.5, lean: .05, twist: .3, fFx: 8, fFy: 22, aF: .9, gFx: 12, gFy: 46, gRx: 2, gRy: 44 }),
  stompDown: P({ hx: 2, hy: 26, lean: .2, twist: .3, fFx: 14, fFy: 0, aF: .3, gFx: 13, gFy: 42, gRx: 0, gRy: 40 }),
  roar: P({ hy: 28.5, lean: -.12, twist: .4, tilt: -.25, gFx: 12, gFy: 66, gRx: -8, gRy: 64, fFx: 7, fRx: -7 }),
  hero: P({ hx: 1, hy: 11, lean: .45, twist: .3, tilt: -.1, gFx: 16, gFy: 2, gRx: -4, gRy: 26, fFx: 10, fFy: 0, fRx: -12, fRy: 2, aR: -1.3 }),
});
function secretNext() { const n = Game.S.secretN || 0; return SECRET_ORDER[n % SECRET_ORDER.length]; }

(function () {
  const FP = FightScene.prototype;
  // is the secret available to whoever's holding this screen?
  FP.secretOn = function () {
    if (!this.finBtnOn()) return false;
    const me = this.me || this.p, them = me === this.p ? this.o : this.p;
    return them.hp <= SECRET_HP;
  };
  // the FINISH button turns into the secret once they're low enough
  const beginSig0 = FP.beginSig;
  FP.beginSig = function (k) {
    if (SIGS[k] && !this.sigUsed && this.phase === 'fight' && this.o.hp <= SECRET_HP && !this.cfg.noFinisher) {
      // online: the guest's choice arrives as their pick, run from their side (this.o is the victim either way)
      k = this.secretK || secretNext();
    }
    if (!SECRETS[k]) return beginSig0.call(this, k);
    if (this.sigUsed || this.phase !== 'fight') return;
    beginSig0.call(this, 'storm'); // shared reset: phase, poses, ref, logging
    const p = this.p, o = this.o, dir = p.facing;
    this.sigK = k; this.log[this.log.length - 1].k = k;
    o.x = clamp(p.x + dir * (({ meteor: 58, cyclone: 38, quake: 22 })[k] || SECRETS[k].gap || 40), FENCE_L + 20, FENCE_R - 20);
    if ((o.x - p.x) * dir < 18) { p.x = clamp(o.x - dir * 40, FENCE_L, FENCE_R); }
    o.facing = -dir; this.secX0 = p.x;
    this.ref.tx = clamp(p.x - dir * 50, FENCE_L, FENCE_R);
    Audio_.sfx('announcer'); G.flash && G.flash(.15);
    this.whiteT = .25;
  };
  // the corner calls it the first time it's open
  const update0 = FP.update;
  FP.update = function (dt) {
    update0.call(this, dt);
    if (this.phase === 'fight' && !this.secretShown && this.secretOn && this.secretOn()) {
      this.secretShown = true; Audio_.sfx('chime');
      if (!this.me) this.cornerShout && this.cornerShout('SECRET FINISHER! Hit it now!', 'amused', 2.2);
    }
  };
  // ---- the scripts
  const updSig0 = FP.updSig;
  FP.updSig = function (dt) {
    const K = this.sigK;
    if (!SECRETS[K]) return updSig0.call(this, dt);
    this.sigT += dt;
    const T = this.sigT, p = this.p, o = this.o, dir = p.facing, ref = this.ref;
    this.sigSnap = false;
    const wave = at => this.ev('wave', at, () => { this.koPool(o, true); ref.wave = 2.4; Audio_.sfx('bell', 3); Audio_.sfx('cheer', 1.6); });
    const headOn = () => this.jointW(o, POSE.down, 'head'), bodyOn = () => this.jointW(o, POSE.down, 'body');
    const fall = at => this.ev('fall', at, () => { o.state = 'down'; o.dy = 0; o.rot = 0; Audio_.sfx('thud', 1); this.spark(o, '#8a8fa0', 12, FLOOR_Y - 2); G.shake(3, .3); });
    const spinAround = (t0, t1, h) => { // rotate about the body's middle, not the feet
      const k = clamp((T - t0) / (t1 - t0), 0, 1), th = dir * Math.PI * 2 * ease.inOut(k);
      p.rot = k > 0 && k < 1 ? th : 0;
      return [-h * Math.sin(th), h - h * Math.cos(th)];
    };
    if (K === 'meteor') {
      // crouch -> front flip -> heel drop -> eight on the mat -> stand -> STOMP
      if (T < .38) { this.ev('crouch', 0, () => Audio_.sfx('step', 1)); }
      if (T >= .38 && T < 1.06) {
        this.ev('jump', .38, () => { Audio_.sfx('swish', 1.4); this.spark(p, '#c8c0b0', 8, FLOOR_Y - 2); });
        const k = (T - .38) / .68, tx = o.x - dir * 14;
        const cx = lerp(this.secX0, tx, ease.inOut(k)), [ox, oy] = spinAround(.42, 1.0, 22);
        p.x = cx + ox; p.dy = Math.sin(k * Math.PI) * 54 + oy;
        if (k > .55 && k < .62) this.ev('whoosh', T, () => Audio_.sfx('swish', 1.8));
      }
      this.ev('heel', 1.06, () => {
        p.dy = 0; p.rot = 0; p.x = o.x - dir * 14; this.sigSnap = true;
        this.sigHit(o, { sfx: ['snap', 'slam'], stop: .2, blood: 3, splat: 4, pow: 1.4, n: 16, col: '#c99bff', ring: .35, rr: 30, shake: 6, dmg: 5, y: 62 });
        this.whiteT = .12;
      });
      if (T > 1.08 && T < 1.3) o.x += dir * 10 * dt;
      fall(1.3);
      if (T > 1.3 && T < 1.5) { const bx = bodyOn()[0]; p.x += clamp(bx - dir * 3 - p.x, -90 * dt, 90 * dt); }
      METEOR_PUNCH.forEach((at, i) => this.ev('p' + i, at, () => {
        const last = i === METEOR_PUNCH.length - 1; this.sigSnap = true;
        this.sigHit(o, { sfx: last ? ['heavy', 'slam'] : [i % 2 ? 'jab' : 'heavy'], stop: last ? .12 : .045, blood: last ? 3 : 1, splat: last ? 3 : i % 3 ? 0 : 1, n: last ? 10 : 5, col: '#ffffff', ring: .12, rr: last ? 16 : 8, dmg: last ? 3 : 1, y: 8, shake: last ? 3 : 1 });
        const hx = headOn()[0]; this.streaks.push({ x0: hx - dir * 6, y0: FLOOR_Y - 34, x1: hx, y1: FLOOR_Y - 10, t: .12 });
      }));
      if (T > 3.0 && T < 3.4) { const bx = bodyOn()[0]; p.x += clamp(bx - dir * 16 - p.x, -60 * dt, 60 * dt); }
      if (T > 3.5 && T < 3.86) p.dy = Math.sin((T - 3.5) / .36 * Math.PI) * 12;
      this.ev('rise', 3.5, () => { Audio_.sfx('swish', 1.2); Audio_.sfx('ooh', 1); });
      this.ev('stomp', 3.86, () => {
        p.dy = 0; this.sigSnap = true;
        this.sigHit(o, { sfx: ['slam', 'snap', 'ko'], stop: .26, blood: 4, splat: 6, pow: 1.6, n: 22, col: '#c99bff', ring: .45, rr: 40, shake: 8, dmg: 40, y: 8 });
        for (let i = 0; i < 14; i++) this.parts.push({ x: o.x + rnd(-30, 30), y: FLOOR_Y - 2, vx: rnd(-50, 50), vy: rnd(-90, -30), g: 300, t: .9, c: i % 2 ? '#c8c0b0' : '#8a8fa0', s: 2 });
        this.whiteT = .2;
      });
      this.ev('ref', 4.1, () => { ref.tx = o.x + dir * 8; });
      wave(4.35);
    }
    if (K === 'cyclone') {
      // three spinning kicks, a wobble, then the axe kick from way up
      [.34, .74, 1.14].forEach((at, i) => {
        if (T > at - .2 && T < at - .04) p.drawFace = -dir; else if (T < 1.3) p.drawFace = 0;
        this.ev('k' + i, at, () => {
          this.sigSnap = true;
          this.sigHit(o, { sfx: i === 2 ? ['snap', 'heavy'] : ['heavy'], stop: i === 2 ? .12 : .07, blood: 2, splat: i === 2 ? 2 : 1, n: 8, col: '#9fd3ff', ring: .2, rr: 18, dmg: 3, y: 54, shake: i === 2 ? 4 : 2 });
        });
        if (T > at && T < at + .16) o.x += dir * 40 * dt;
      });
      if (T < 1.3) p.x += clamp(o.x - dir * 38 - p.x, -50 * dt, 50 * dt);
      this.ev('leap', 1.42, () => { Audio_.sfx('swish', 1.5); this.spark(p, '#c8c0b0', 10, FLOOR_Y - 2); this.secX0 = p.x; });
      if (T >= 1.42 && T < 2.08) {
        const k = (T - 1.42) / .66, [ox, oy] = spinAround(1.46, 1.86, 22);
        p.x = lerp(this.secX0, o.x - dir * 22, ease.inOut(k)) + ox;
        p.dy = (k < .6 ? Math.sin(k / .6 * Math.PI / 2) * 46 : 46 * (1 - ease.inOut((k - .6) / .4)) + 8 * (1 - (k - .6) / .4)) + oy * .6;
      }
      this.ev('axe', 2.08, () => {
        p.dy = 0; p.rot = 0; this.sigSnap = true;
        this.sigHit(o, { sfx: ['slam', 'snap', 'ko'], stop: .26, blood: 4, splat: 6, pow: 1.6, n: 22, col: '#9fd3ff', ring: .45, rr: 40, shake: 8, dmg: 40, y: 60 });
        this.whiteT = .2;
      });
      fall(2.2);
      this.ev('land', 2.2, () => { this.rings.push({ x: p.x, y: FLOOR_Y - 2, t: .4, d: .4, r: 46, c: '#9fd3ff' }); for (let i = 0; i < 12; i++) this.parts.push({ x: p.x + rnd(-14, 14), y: FLOOR_Y - 2, vx: rnd(-70, 70), vy: rnd(-70, -20), g: 300, t: .8, c: '#c8c0b0', s: 2 }); });
      this.ev('ref', 2.7, () => { ref.tx = o.x + dir * 8; });
      wave(2.95);
    }
    if (K === 'quake') {
      // clinch, lift overhead, SLAM, five hammerfists, roar
      if (T < .3) p.x += clamp(o.x - dir * 18 - p.x, -60 * dt, 60 * dt);
      this.ev('grab', .2, () => Audio_.sfx('block', 1));
      if (T > .35 && T < 1.15) { // up overhead, laid flat across the hands
        const k = ease.inOut(Math.min(1, (T - .35) / .6)), wob = T > .95 ? Math.sin(T * 40) * 1.5 : 0;
        o.x = lerp(p.x + dir * 18, p.x - dir * 26, k); o.dy = k * 62 + wob; o.rot = dir * Math.PI / 2 * k;
        if (T > .9) this.ev('hang', .9, () => Audio_.sfx('ooh', 1));
      }
      if (T >= 1.15 && T < 1.32) { const k = ease.in((T - 1.15) / .17); o.x = lerp(p.x - dir * 26, p.x + dir * 8, k); o.dy = 62 - 40 * k; o.rot = dir * Math.PI * (.5 + .45 * k); }
      this.ev('slam', 1.32, () => {
        o.dy = 0; o.rot = 0; o.state = 'down'; o.x = p.x + dir * 30; this.sigSnap = true;
        this.sigHit(o, { sfx: ['slam', 'slam', 'thud'], stop: .24, blood: 3, splat: 4, pow: 1.4, n: 18, col: '#ffb36a', ring: .5, rr: 54, shake: 9, dmg: 6, y: 6 });
        for (let i = 0; i < 20; i++) this.parts.push({ x: o.x + rnd(-40, 40), y: FLOOR_Y - 1, vx: rnd(-80, 80), vy: rnd(-120, -30), g: 320, t: 1, c: ['#c8c0b0', '#8a8fa0', '#6a6050'][i % 3], s: 2 });
        for (let i = 0; i < 6; i++) this.stains.push({ x: o.x + rnd(-36, 36), y: FLOOR_Y + rnd(-2, 3), w: Math.round(rnd(6, 16)), c: '#2a2420' });
        this.whiteT = .18;
      });
      if (T > 1.4 && T < 1.7) { const bx = bodyOn()[0]; p.x += clamp(bx - dir * 3 - p.x, -100 * dt, 100 * dt); }
      QUAKE_HAMMER.forEach((at, i) => this.ev('h' + i, at, () => {
        const last = i === QUAKE_HAMMER.length - 1; this.sigSnap = true;
        this.sigHit(o, { sfx: last ? ['heavy', 'slam'] : ['heavy'], stop: last ? .14 : .06, blood: last ? 3 : 1, splat: last ? 4 : 1, n: last ? 12 : 6, col: '#ffffff', ring: .14, rr: last ? 20 : 10, dmg: last ? 40 : 2, y: 8, shake: last ? 5 : 2 });
        const hx = headOn()[0]; this.streaks.push({ x0: hx - dir * 2, y0: FLOOR_Y - 40, x1: hx, y1: FLOOR_Y - 10, t: .14 });
      }));
      if (T > 2.9 && T < 3.2) p.x += clamp(o.x - dir * 30 - p.x, -60 * dt, 60 * dt);
      this.ev('roar', 3.15, () => { Audio_.sfx('cheer', 1.4); });
      this.ev('ref', 3.0, () => { ref.tx = o.x + dir * 8; });
      wave(3.25);
    }
    this.animate(dt);
    if (T > SECRETS[K].end && !this.done) {
      this.phase = 'over'; o.dy = 0; o.rot = 0; p.dy = 0; p.rot = 0; p.drawFace = 0;
      if (!this.me || this.me === p) { // only the one who threw it keeps the count
        const J = Game.S.journal; J.secrets = J.secrets || {}; J.secrets[K] = (J.secrets[K] || 0) + 1;
        Game.S.secretN = (Game.S.secretN || 0) + 1; Game.saveAll();
        Game.trophy('secret'); if (SECRET_ORDER.every(s => J.secrets[s])) Game.trophy('secret3');
      }
      this.finish({ win: true, method: 'FINISH', finisher: true, finName: SECRETS[K].n, sig: K, secret: true, round: this.round, time: this.roundLen - this.clock });
    }
  };
  // ---- poses
  const sigPose0 = FP.sigPose;
  FP.sigPose = function (f) {
    const K = this.sigK;
    if (!SECRETS[K]) return sigPose0.call(this, f);
    const T = this.sigT, me = f === this.p, p = this.p, o = this.o, S0 = this.sigStart[me ? 'p' : 'o'];
    const head = () => this.jointW(o, o.pose, 'head'), body = () => this.jointW(o, o.pose, 'body');
    const jerk = (q, times) => { const j = Math.max(...times.map(at => this.pk(T, at, .02, .04, .16))); return j > 0 ? P({ tilt: q.tilt + .45 * j, hy: q.hy - j }, q) : q; };
    if (K === 'meteor') {
      if (me) {
        const pk = [];
        METEOR_PUNCH.forEach((at, i) => { pk.push([at - .08, POSE.gMount], [at, P({ gFx: i % 2 ? 10 : 22, gRx: i % 2 ? 22 : 6 }, POSE.gTopPunch)]); });
        let q = this.trk(T, [[0, S0], [.3, POSE.kneel], [.38, POSE.kneel], [.5, POSE.tuck], [.9, POSE.tuck], [.98, POSE.axeUp], [1.06, POSE.axeDown], [1.2, POSE.kneel], [1.42, POSE.gMount], ...pk, [2.95, POSE.gMount], [3.25, POSE.stand], [3.5, POSE.guard], [3.68, POSE.stompUp], [3.86, POSE.stompDown], [4.2, POSE.stompDown], [4.6, POSE.stand]]);
        const wp = Math.max(...METEOR_PUNCH.map(at => this.pk(T, at, .07, .03, .06)));
        if (wp > 0) { const h = head(), i = METEOR_PUNCH.findIndex(at => Math.abs(T - at) < .1); q = this.aim(p, q, i % 2 ? 'gloveF' : 'gloveN', [h[0], h[1] - 3], wp); }
        const wh = this.pk(T, 1.06, .08, .04, .1);
        if (wh > 0) { const h = head(); q = this.aim(p, q, 'footN', [h[0], h[1] - 2], wh); }
        const ws = this.pk(T, 3.86, .1, .3, .2);
        if (ws > 0) { const b = body(); q = this.aim(p, q, 'footN', [b[0], b[1] - 2], ws); }
        return q;
      }
      return jerk(this.trk(T, [[0, S0], [.4, POSE.guard], [.95, POSE.block], [1.1, POSE.snapBack], [1.24, POSE.snapBack], [1.3, POSE.down]]), [...METEOR_PUNCH, 3.86]);
    }
    if (K === 'cyclone') {
      if (me) {
        let q = this.trk(T, [[0, S0], [.14, POSE.spinWind], [.3, POSE.spinKick], [.44, POSE.spinWind], [.7, POSE.spinKick], [.84, POSE.spinWind], [1.1, POSE.spinKick], [1.3, POSE.guard], [1.42, POSE.kneel], [1.5, POSE.tuck], [1.86, POSE.tuck], [1.96, POSE.axeUp], [2.08, POSE.axeDown], [2.2, POSE.hero], [3.0, POSE.hero], [3.4, POSE.roar]]);
        const w = Math.max(this.pk(T, .34, .08, .05, .1), this.pk(T, .74, .08, .05, .1), this.pk(T, 1.14, .08, .05, .1));
        if (w > 0) { const h = head(); q = this.aim(p, q, 'footF', [h[0] - p.facing * 2, h[1]], w); }
        const wa = this.pk(T, 2.08, .1, .04, .1);
        if (wa > 0) { const h = head(); q = this.aim(p, q, 'footN', [h[0], h[1] - 2], wa); }
        return q;
      }
      return this.trk(T, [[0, S0], [.28, POSE.guard], [.36, POSE.snapBack], [.6, POSE.tired], [.76, POSE.snapBack], [1.0, POSE.tired], [1.16, POSE.snapBack], [1.4, POSE.tired], [1.9, POSE.tired], [2.1, POSE.snapBack], [2.16, POSE.kneel], [2.2, POSE.down]]);
    }
    if (K === 'quake') {
      if (me) {
        const pk = [];
        QUAKE_HAMMER.forEach(at => { pk.push([at - .1, POSE.gElbowCock], [at, POSE.gTopPunch]); });
        let q = this.trk(T, [[0, S0], [.2, POSE.clinch], [.35, POSE.clinch], [.9, POSE.slamLift], [1.15, POSE.slamLift], [1.32, POSE.gTop], [1.55, POSE.gMount], ...pk, [2.85, POSE.gMount], [3.1, POSE.stand], [3.3, POSE.roar]]);
        const w = Math.max(...QUAKE_HAMMER.map(at => this.pk(T, at, .07, .03, .07)));
        if (w > 0) { const h = head(); q = this.aim(p, q, 'gloveN', [h[0], h[1] - 3], w); }
        return q;
      }
      return jerk(this.trk(T, [[0, S0], [.2, POSE.bodyHit], [.35, POSE.bodyHit], [.8, POSE.stand], [1.3, POSE.stand], [1.32, POSE.down]]), QUAKE_HAMMER);
    }
    return POSE.guard;
  };
  // ---- the FINISH button goes purple once the secret is open
  const drawControls0 = FP.drawControls;
  FP.drawControls = function (ctx, L) {
    drawControls0.call(this, ctx, L);
    if (!this.secretOn()) return;
    const B = L.fin, pulse = Math.sin(G.t * 12) > 0, name = SECRETS[secretNext()].n;
    ctx.globalAlpha = .55 + Math.sin(G.t * 22) * .4; Gfx.rect(ctx, B.x - 4, B.y - 4, B.w + 8, B.h + 8, '#c99bff'); ctx.globalAlpha = 1;
    Gfx.rect(ctx, B.x - 1, B.y - 1, B.w + 2, B.h + 2, OUTL); Gfx.rect(ctx, B.x, B.y, B.w, B.h, pulse ? '#7a3fc0' : '#5a2a96');
    Font.draw(ctx, '★ SECRET', B.x + B.w / 2, B.y + 2, '#ffffff', { align: 'center', outline: OUTL });
    Gfx.rect(ctx, B.x - 10, B.y - 13, B.w + 20, 11, 'rgba(5,6,10,.75)');
    Font.draw(ctx, name, B.x + B.w / 2, B.y - 11, pulse ? '#e6d2ff' : '#c99bff', { align: 'center', outline: OUTL });
  };
  // ---- fake 3D: the whole scene swings round like a camera orbit
  function camOf(K, T) {
    const S = SECRETS[K], out = Math.max(0, Math.min(1, (S.end - .9 - T) / .6));
    let a = 0, z = 1.5, fy = 38;
    if (S.cam) { const c = S.cam(T); a = c.a; z = c.z; fy = c.fy; }
    else if (K === 'meteor') {
      a = T < 1.06 ? -.55 * Math.sin(Math.min(1, T / 1.06) * Math.PI / 2) : T < 3.4 ? -.55 + 1.0 * ease.inOut(Math.min(1, (T - 1.06) / 2.2)) : .45 - .45 * ease.inOut(Math.min(1, (T - 3.4) / .46));
      z = T < 1.06 ? 1.35 : T < 3.4 ? 1.75 : T < 3.86 ? 1.6 : 1.95; fy = T > 1.2 ? 16 : 40;
    } else if (K === 'cyclone') {
      a = T < 1.4 ? .5 * Math.sin(T * 3.2) : T < 2.08 ? -.5 * ease.inOut((T - 1.4) / .68) : -.5 + .5 * ease.inOut(Math.min(1, (T - 2.08) / .5));
      z = T < 1.4 ? 1.55 : T < 2.08 ? 1.2 : 1.8; fy = T < 1.4 ? 40 : T < 2.08 ? 60 : 24;
    } else if (K === 'quake') {
      a = T < 1.32 ? .5 * ease.inOut(Math.min(1, T / 1.2)) : .5 - 1.0 * ease.inOut(Math.min(1, (T - 1.32) / 1.6));
      z = T < 1.32 ? 1.3 : 1.75; fy = T < 1.32 ? 52 : 16;
    } else { z = 1.45; fy = 20; }
    return { a: a * out, z: lerp(1, z, out), fy, kick: 0 };
  }
  function render3D(ctx, src, a, sx, sy, sw, sh) {
    const W = G.W, H = G.H, c = Math.cos(a), s = Math.sin(a), k = .9, col = 2;
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#120a22'); g.addColorStop(1, '#05040a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const pivot = H * .62; // floor-ish line stays put; the far side shrinks toward it
    for (let u = 0; u < W; u += col) {
      const nu = (u + col / 2 - W / 2) / (W / 2), X = nu / (c - nu * s * k);
      if (X < -1 || X > 1) continue;
      const z = 1 + X * s * k, hs = 1 / z, srcX = sx + (X + 1) / 2 * sw;
      const dh = H * hs, dy = pivot - pivot * hs;
      ctx.drawImage(src, Math.max(0, Math.min(src.width - 1, srcX)), sy, Math.max(.5, sw / W * col / Math.max(.3, hs * c)), sh, u, dy, col, dh);
      if (z > 1.02) { ctx.globalAlpha = Math.min(.55, (z - 1) * 1.1); Gfx.rect(ctx, u, dy, col, dh, '#000'); ctx.globalAlpha = 1; } // far side falls into shadow
    }
  }
  const draw0 = FP.draw;
  FP.draw = function (ctx) {
    const K = this.sigK, live = this.phase === 'sig' || this.phase === 'over';
    if (!SECRETS[K] || !live) return draw0.call(this, ctx);
    const cam = Math.round(this.camX), T = this.sigT || 0, C = camOf(K, T);
    if (!this.zbuf || this.zbuf.width !== G.W) [this.zbuf, this.zctx] = makeCanvas(G.W, G.H);
    this.drawWorld(this.zctx, cam);
    const zx = (this.p.x + this.o.x) / 2 - cam, zy = FLOOR_Y - C.fy;
    const sw = G.W / C.z, sh = G.H / C.z, sx = clamp(zx - sw / 2, 0, G.W - sw), sy = clamp(zy - sh / 2, 0, G.H - sh);
    if (Settings.data.reducedMotion) ctx.drawImage(this.zbuf, sx, sy, sw, sh, 0, 0, G.W, G.H);
    else render3D(ctx, this.zbuf, C.a, sx, sy, sw, sh);
    // purple edge glow + speed lines while it's moving
    const W = G.W, H = G.H;
    ctx.globalAlpha = .22; Gfx.rect(ctx, 0, 0, 6, H, '#7a3fc0'); Gfx.rect(ctx, W - 6, 0, 6, H, '#7a3fc0'); ctx.globalAlpha = 1;
    if (this.phase === 'sig' && Math.abs(C.a) > .1) { const r = seeded(Math.floor(T * 20)); ctx.globalAlpha = .35; for (let i = 0; i < 10; i++) { const y = r() * H; Gfx.rect(ctx, r() * W, y, 20 + r() * 40, 1, '#e6d2ff'); } ctx.globalAlpha = 1; }
    if (this.whiteT > 0) { ctx.globalAlpha = Math.min(.5, this.whiteT * 3); Gfx.rect(ctx, 0, 0, W, H, '#ffffff'); ctx.globalAlpha = 1; }
    // letterbox + titles
    const lb = Math.min(18, T * 60);
    Gfx.rect(ctx, 0, 0, W, lb, '#000'); Gfx.rect(ctx, 0, H - lb, W, lb, '#000');
    if (T < 1.2) { ctx.globalAlpha = Math.min(1, T * 5) * Math.min(1, (1.2 - T) * 4); Font.draw(ctx, '★ SECRET FINISHER ★', W / 2, 5, Math.sin(G.t * 16) > 0 ? '#c99bff' : '#ffffff', { align: 'center', outline: OUTL }); ctx.globalAlpha = 1; }
    const titleAt = SECRETS[K].titleAt;
    if (T > titleAt) {
      ctx.globalAlpha = Math.min(1, (T - titleAt) * 3); ctx.fillStyle = 'rgba(12,6,24,.8)'; ctx.fillRect(0, 22, W, 34);
      Font.draw(ctx, SECRETS[K].n, W / 2, 26, '#e6d2ff', { align: 'center', outline: OUTL, scale: 2 });
      Font.draw(ctx, 'SECRET FINISHER', W / 2, 44, '#c99bff', { align: 'center', outline: OUTL }); ctx.globalAlpha = 1;
    }
    this.drawSplats(ctx);
    this.drawHUD(ctx);
    this.drawTaunt(ctx);
  };
  // fade the white flash in sig too
  const animate0 = FP.animate;
  FP.animate = function (dt) { animate0.call(this, dt); if (SECRETS[this.sigK] && this.whiteT > 0 && this.phase === 'sig') this.whiteT = Math.max(0, this.whiteT - dt); };
})();
