// ---------------------------------------------------------------- MORE SECRET FINISHERS
// Same style as Meteor Flip: the real pixel fighters on whatever map you're on, with the
// swinging fake-3D camera. Rising Dragon, Titan Drop and Sky Fall.
function kk(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
const DRAGON_HIT = 1.05, TITAN_SLAM = 2.42, SKY_HIT = 2.7;
Object.assign(SECRETS, {
  dragon: { n: 'RISING DRAGON', how: 'A 540 spinning kick in the air, they spin to the mat.', end: 4.0, titleAt: 2.6, gap: 40,
    cam: T => ({ a: T < 1.05 ? .55 * Math.sin(T * 9) * Math.min(1, T * 2) : -.45 * (1 - kk(T, 1.05, 2.4)), z: T < .45 ? 1.4 : T < 1.4 ? 1.65 : 1.5, fy: T < 1.5 ? 48 : 24 }) },
  titan: { n: 'TITAN DROP', how: 'Lift them overhead, airplane spin, jump and slam them through the mat.', end: 4.7, titleAt: 3.3, gap: 22,
    cam: T => ({ a: T < 1.0 ? .4 * kk(T, 0, 1) : T < 2.0 ? .4 * Math.cos((T - 1) * 9) : T < 2.42 ? -.5 * kk(T, 2, 2.42) : -.5 + .5 * kk(T, 2.42, 3.4), z: T < 2.42 ? 1.3 : 1.7, fy: T < 2.42 ? 58 : 18 }) },
  skyfall: { n: 'SKY FALL', how: 'Two punches, climb the cage, backflip off into a flying elbow.', end: 4.9, titleAt: 3.6, gap: 34,
    cam: T => ({ a: T < 1.0 ? .3 * kk(T, 0, .5) : T < 1.95 ? .3 - .8 * kk(T, 1, 1.95) : T < 2.7 ? -.5 + 1.0 * kk(T, 1.95, 2.7) : .5 - .5 * kk(T, 2.7, 3.6), z: T < 1.0 ? 1.6 : T < 2.7 ? 1.08 : 1.75, fy: T < 1.0 ? 40 : T < 2.7 ? 74 : 16 }) },
});

(function () {
  const FP = FightScene.prototype;
  const mine = K => K === 'dragon' || K === 'titan' || K === 'skyfall';
  const updSig1 = FP.updSig;
  FP.updSig = function (dt) {
    const K = this.sigK;
    updSig1.call(this, dt);
    if (!mine(K) || this.phase !== 'sig') return;
    const T = this.sigT, p = this.p, o = this.o, dir = p.facing, ref = this.ref;
    const bodyOn = () => this.jointW(o, POSE.down, 'body'), headOn = () => this.jointW(o, POSE.down, 'head');
    const wave = at => this.ev('wave', at, () => { this.koPool(o, true); ref.wave = 2.4; Audio_.sfx('bell', 3); Audio_.sfx('cheer', 1.6); });
    const spinAround = (t0, t1, h, turns) => { // rotate about the body's middle, not the feet
      const k = kk(T, t0, t1), th = turns * Math.PI * 2 * ease.inOut(k);
      p.rot = k > 0 && k < 1 ? th : 0;
      return [-h * Math.sin(th), h - h * Math.cos(th)];
    };
    const dust = (x, n) => { for (let i = 0; i < n; i++) this.parts.push({ x: x + rnd(-36, 36), y: FLOOR_Y - 1, vx: rnd(-80, 80), vy: rnd(-120, -30), g: 320, t: 1, c: ['#c8c0b0', '#8a8fa0', '#6a6050'][i % 3], s: 2 }); };
    if (K === 'dragon') {
      // crouch, leap, spin one and a half times, heel to the jaw; they spin to the mat
      this.ev('leap', .45, () => { Audio_.sfx('swish', 1.4); this.spark(p, '#c8c0b0', 8, FLOOR_Y - 2); this.secX0 = p.x; });
      if (T > .45 && T < 1.35) {
        const k = kk(T, .45, 1.35);
        p.dy = Math.sin(k * Math.PI) * 44; p.x = lerp(this.secX0, o.x - dir * 34, ease.out(kk(T, .45, 1.0)));
        p.drawFace = T < DRAGON_HIT - .05 ? (Math.floor((T - .45) / .1) % 2 ? -dir : dir) : 0; // the body turning round and round
        const sw = Math.floor((T - .45) / .2); if (sw !== this.dSw) { this.dSw = sw; Audio_.sfx('swish', 1.2 + sw * .1); }
      } else if (T >= 1.35) { p.dy = 0; p.drawFace = 0; }
      this.ev('hit', DRAGON_HIT, () => {
        this.sigSnap = true; this.whiteT = .22;
        this.sigHit(o, { sfx: ['snap', 'slam', 'ko'], stop: .35, blood: 4, splat: 6, pow: 1.6, n: 22, col: '#c99bff', ring: .45, rr: 40, shake: 8, dmg: 40, y: 62 });
      });
      if (T > DRAGON_HIT && T < 1.75) { // spun round in the air
        const k = kk(T, DRAGON_HIT, 1.75);
        o.drawFace = Math.floor(k * 9) % 2 ? o.facing : -o.facing; o.x += dir * 34 * dt; o.dy = Math.sin(k * Math.PI) * 16; o.rot = -o.facing * 1.4 * ease.in(k);
      }
      this.ev('fall', 1.75, () => { o.drawFace = 0; o.dy = 0; o.rot = 0; o.state = 'down'; Audio_.sfx('thud', 1); this.spark(o, '#8a8fa0', 12, FLOOR_Y - 2); G.shake(4, .4); dust(o.x, 10); });
      this.ev('land', 1.35, () => Audio_.sfx('step', 1));
      this.ev('ref', 2.2, () => { ref.tx = o.x + dir * 8; });
      wave(2.45);
    }
    if (K === 'titan') {
      // grab, press them overhead, airplane spin, jump, SLAM
      if (T < .3) p.x += clamp(o.x - dir * 18 - p.x, -60 * dt, 60 * dt);
      this.ev('grab', .2, () => Audio_.sfx('block', 1));
      if (T > .3 && T < 1.0) { const k = ease.inOut(kk(T, .3, .9)); o.x = lerp(p.x + dir * 18, p.x - dir * 26, k); o.dy = k * 62; o.rot = dir * Math.PI / 2 * k; }
      this.ev('up', .9, () => { Audio_.sfx('ooh', 1); this.tSpin = dir; });
      if (T >= 1.0 && T < 2.3) { // spin: the whole stack turns, so everything flips side to side
        const s = Math.floor((T - 1.0) / (T < 1.6 ? .16 : .1)) % 2 ? -dir : dir;
        if (s !== this.tSpin) { this.tSpin = s; Audio_.sfx('swish', 1); }
        p.drawFace = s === dir ? 0 : -dir; o.x = p.x - s * 26; o.rot = s * Math.PI / 2; o.drawFace = s === dir ? 0 : -o.facing; o.dy = 62;
      }
      if (T >= 2.0 && T < 2.3) { const j = Math.sin(kk(T, 2.0, 2.3) * Math.PI / 2) * 26; p.dy = j; o.dy = 62 + j; }
      if (T >= 2.3 && T < TITAN_SLAM) { // crash down
        const k = ease.in(kk(T, 2.3, TITAN_SLAM)); p.drawFace = 0; o.drawFace = 0;
        o.x = lerp(p.x - dir * 26, p.x + dir * 30, k); o.dy = (62 + 26) * (1 - k); o.rot = dir * Math.PI * (.5 + .45 * k); p.dy = 26 * (1 - k);
      }
      this.ev('slam', TITAN_SLAM, () => {
        p.dy = 0; o.dy = 0; o.rot = 0; o.state = 'down'; o.x = p.x + dir * 30; this.sigSnap = true; this.whiteT = .22;
        this.sigHit(o, { sfx: ['slam', 'slam', 'ko'], stop: .3, blood: 4, splat: 6, pow: 1.5, n: 22, col: '#ffb36a', ring: .55, rr: 60, shake: 10, dmg: 40, y: 6 });
        dust(o.x, 24);
        for (let i = 0; i < 9; i++) this.stains.push({ x: o.x + rnd(-44, 44), y: FLOOR_Y + rnd(-2, 3), w: Math.round(rnd(6, 20)), c: '#1a1614' });
      });
      if (T > 2.9 && T < 3.2) p.x += clamp(o.x - dir * 30 - p.x, -60 * dt, 60 * dt);
      this.ev('roar', 3.2, () => Audio_.sfx('cheer', 1.4));
      this.ev('ref', 3.0, () => { ref.tx = o.x + dir * 8; });
      wave(3.25);
    }
    if (K === 'skyfall') {
      // jab, cross, they drop; run to the cage, climb it, backflip off into a flying elbow
      this.ev('jab', .2, () => { this.sigSnap = true; this.sigHit(o, { sfx: ['jab'], stop: .05, blood: 1, n: 5, col: '#ffffff', y: 56, dmg: 2 }); });
      this.ev('cross', .45, () => { this.sigSnap = true; this.sigHit(o, { sfx: ['heavy', 'snap'], stop: .12, blood: 3, splat: 3, n: 10, col: '#ffe27a', ring: .25, rr: 18, y: 56, dmg: 3, shake: 4 }); });
      if (T > .46 && T < .95) o.x += dir * 24 * dt;
      this.ev('fall', .95, () => { o.state = 'down'; Audio_.sfx('thud', 1); this.spark(o, '#8a8fa0', 10, FLOOR_Y - 2); });
      const wall = dir > 0 ? FENCE_L + 6 : FENCE_R - 6;
      if (T > 1.0 && T < 1.5) { p.drawFace = -dir; p.x += clamp(wall - p.x, -220 * dt, 220 * dt); p.walkPh += dt * 9; }
      this.ev('climb', 1.5, () => { Audio_.sfx('fence', 1); });
      if (T >= 1.5 && T < 1.75) { const k = kk(T, 1.5, 1.75); p.dy = ease.out(k) * 58 + Math.sin(k * Math.PI) * 10; }
      if (T >= 1.75 && T < 1.95) { p.dy = 58; p.drawFace = T > 1.82 ? 0 : -dir; }
      this.ev('leap', 1.95, () => { Audio_.sfx('swish', 1.6); Audio_.sfx('ooh', 1); this.secX0 = p.x; });
      if (T >= 1.95 && T < SKY_HIT) {
        const k = kk(T, 1.95, SKY_HIT), tx = bodyOn()[0] - dir * 2, [ox, oy] = spinAround(2.0, 2.4, 22, -dir);
        p.x = lerp(this.secX0, tx, ease.inOut(k)) + ox; p.drawFace = 0;
        p.dy = Math.max(0, lerp(58, 8, ease.in(k)) + Math.sin(k * Math.PI) * 40 + oy);
        if (T > 2.4) p.rot = dir * 1.1 * ease.inOut(kk(T, 2.4, 2.6)); // tip forward, elbow first
      }
      this.ev('hit', SKY_HIT, () => {
        p.dy = 0; p.rot = 0; this.sigSnap = true; this.whiteT = .22;
        this.sigHit(o, { sfx: ['elbow', 'slam', 'ko'], stop: .3, blood: 4, splat: 6, pow: 1.6, n: 22, col: '#9fd3ff', ring: .5, rr: 50, shake: 9, dmg: 40, y: 8 });
        dust(o.x, 16);
        const hx = headOn()[0]; this.streaks.push({ x0: hx - dir * 8, y0: FLOOR_Y - 60, x1: hx, y1: FLOOR_Y - 10, t: .2 });
      });
      if (T > 3.0 && T < 3.3) p.x += clamp(bodyOn()[0] - dir * 24 - p.x, -60 * dt, 60 * dt);
      this.ev('ref', 3.3, () => { ref.tx = o.x + dir * 8; });
      wave(3.5);
    }
  };
  const sigPose1 = FP.sigPose;
  FP.sigPose = function (f) {
    const K = this.sigK;
    if (!mine(K)) return sigPose1.call(this, f);
    const T = this.sigT, me = f === this.p, p = this.p, o = this.o, S0 = this.sigStart[me ? 'p' : 'o'];
    const head = () => this.jointW(o, o.pose, 'head');
    if (K === 'dragon') {
      if (me) {
        let q = this.trk(T, [[0, S0], [.35, POSE.kneel], [.45, POSE.kneel], [.55, POSE.tuck], [.85, POSE.spinWind], [DRAGON_HIT - .05, POSE.spinWind], [DRAGON_HIT, POSE.spinKick], [1.25, POSE.spinKick], [1.4, POSE.kneel], [1.6, POSE.guard], [2.1, POSE.guard], [2.4, POSE.roar]]);
        const w = this.pk(T, DRAGON_HIT, .08, .08, .14);
        if (w > 0) { const h = head(); q = this.aim(p, q, 'footF', [h[0] - p.facing * 2, h[1]], w); }
        return q;
      }
      return this.trk(T, [[0, S0], [.5, POSE.guard], [.9, POSE.block], [DRAGON_HIT + .02, POSE.snapBack], [1.6, POSE.snapBack], [1.75, POSE.down]]);
    }
    if (K === 'titan') {
      if (me) return this.trk(T, [[0, S0], [.2, POSE.clinch], [.3, POSE.clinch], [.8, POSE.slamLift], [2.3, POSE.slamLift], [TITAN_SLAM, POSE.hero], [2.95, POSE.hero], [3.2, POSE.stand], [3.4, POSE.roar]]);
      return this.trk(T, [[0, S0], [.2, POSE.bodyHit], [.3, POSE.bodyHit], [.7, POSE.stand], [2.3, POSE.stand], [TITAN_SLAM, POSE.down]]);
    }
    if (me) {
      if (T > 1.0 && T < 1.5) return walkPose(P({ lean: .3 }, POSE.stand), p.walkPh, 1, G.t);
      let q = this.trk(T, [[0, S0], [.12, POSE.guard], [.2, POSE.jab], [.3, POSE.guard], [.38, POSE.heavyWind], [.45, POSE.heavy], [.7, POSE.guard], [1.0, POSE.guard], [1.5, POSE.stand], [1.62, POSE.tuck], [1.75, POSE.kneel], [1.95, POSE.kneel], [2.05, POSE.tuck], [2.4, POSE.tuck], [2.6, POSE.gElbowCock], [SKY_HIT, POSE.gElbowDrop], [3.0, POSE.gElbowDrop], [3.3, POSE.stand], [3.55, POSE.wave]]);
      const wj = Math.max(this.pk(T, .2, .06, .03, .07), this.pk(T, .45, .07, .04, .09));
      if (wj > 0) { const h = head(); q = this.aim(p, q, T < .32 ? 'gloveN' : 'gloveF', [h[0] - p.facing * 2, h[1] + 1], wj); }
      const we = this.pk(T, SKY_HIT, .08, .2, .2);
      if (we > 0 && !p.rot) { const h = head(); q = this.aim(p, q, this.ferryElbow, [h[0], h[1] - 4], we); }
      return q;
    }
    const q = this.trk(T, [[0, S0], [.15, POSE.guard], [.22, POSE.snapBack], [.34, POSE.tired], [.47, POSE.snapBack], [.85, POSE.snapBack], [.95, POSE.down]]);
    const j = this.pk(T, SKY_HIT, .02, .06, .25);
    return j > 0 ? P({ tilt: q.tilt + .5 * j, hy: q.hy - j * 1.5 }, q) : q;
  };
})();
