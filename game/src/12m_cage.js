// ---------------------------------------------------------------- CAGE CLIMB (v1.33)
// After you win, you're free: run around with < >, and HOP. Hop near the cage
// (or the ring post, or whatever is at the edge of the map) and you jump up and
// perch on top of it while the crowd goes nuts. Hop again to jump back down.

TROPHIES.push(['cage', 'TOP OF THE CAGE', 'Win, then climb the cage.']);
const SIT_RAIL = P({ hx: 0, hy: 3, lean: -.15, twist: .5, tilt: .15, gFx: 7, gFy: 54, gRx: -9, gRy: 6, fFx: 9, fFy: -20, fRx: 2, fRy: -22, aF: -.4, aR: -.4 }, POSE.stand);
// how high the perch is (screen y of its top) and whether you sit or stand on it
function railOf(venue) {
  const V = VENUES[venue] || {};
  if (venue === 'procage' || venue === 'neon') return { top: 76, sit: true, n: 'THE CAGE' };
  if (venue === 'ringdome' || venue === 'grand') return { top: 90, sit: false, n: 'THE CORNER POST' };
  if (venue === 'street') return { top: 128, sit: false, n: 'THE BARREL' };
  if (!V.out) return { top: 76, sit: true, n: 'THE CAGE' };
  return { top: 122, sit: false, n: 'THE TOP' };
}
const FPc = FightScene.prototype;
FPc.celOn = function () { const W = this.emoteWait; return !!(W && !W.done && W.w === this.p && this.p.state !== 'down' && G.scene === this); };
FPc.celStart = function () {
  if (this.cel) return this.cel;
  this.endEmote(this.p);
  return this.cel = { mode: 'floor', x: this.p.x, dy: 0, vy: 0, face: this.p.facing, ph: 0, t: 0, pose: Object.assign({}, this.p.pose) };
};
const _celUpdate = FPc.update;
FPc.update = function (dt) {
  _celUpdate.call(this, dt);
  if (!this.celOn()) return;
  const K = Input.keys, I = this.celIn || {}, p = this.p, W = this.emoteWait;
  const l = I.l || K.arrowleft || K.a, r = I.r || K.arrowright || K.d, hopKey = K[' '] || K.arrowup || K.w;
  const hop = I.hop || (hopKey && !this.celHopHeld); this.celHopHeld = !!hopKey; if (this.celIn) this.celIn.hop = false;
  if (!this.cel && !(l || r || hop)) return;
  const c = this.celStart(), rail = railOf(this.venue), topDy = FLOOR_Y - rail.top, t = G.t;
  c.t += dt;
  if (l || r || hop) W.dur = Math.min(40, Math.max(W.dur, W.t + 6)); // keep the party going while you play
  const lo = FENCE_L - 4, hi = FENCE_R + 4, railX = side => side < 0 ? 20 : WORLD_W - 20;
  let target = POSE.win_arms;
  if (c.mode === 'floor') {
    const dir = (r ? 1 : 0) - (l ? 1 : 0);
    c.x = clamp(c.x + dir * 90 * dt, lo, hi); if (dir) c.face = dir; c.ph += dt * (dir ? 4.4 : 0);
    target = dir ? P({ lean: .3, hy: 27 }, walkPose(POSE.stand, c.ph, 1, t)) : POSE.win_arms;
    if (hop) {
      const side = c.x < WORLD_W / 2 ? -1 : 1, edge = side < 0 ? FENCE_L : FENCE_R;
      if (Math.abs(c.x - edge) < 36) { c.mode = 'climb'; c.x0 = c.x; c.side = side; c.k = 0; Audio_.sfx('swish'); }
      else { c.mode = 'air'; c.vy = 190; c.vx = dir * 90; Audio_.sfx('step'); }
    }
  } else if (c.mode === 'air') {
    c.vy -= 560 * dt; c.dy += c.vy * dt; c.x = clamp(c.x + (c.vx || 0) * dt, lo, hi);
    target = POSE.tuck || POSE.win_arms;
    if (c.dy <= 0) { c.dy = 0; c.mode = 'floor'; Audio_.sfx('thud', .5); }
  } else if (c.mode === 'climb') {
    c.k = Math.min(1, c.k + dt / .6); const k = c.k, e = k * k * (3 - 2 * k);
    c.x = c.x0 + (railX(c.side) - c.x0) * e; c.dy = topDy * e + Math.sin(k * Math.PI) * 16; c.face = c.side;
    target = k < .7 ? (POSE.tuck || POSE.win_arms) : rail.sit ? SIT_RAIL : POSE.win_arms;
    if (k >= 1) { c.mode = 'perch'; c.dy = topDy; Audio_.sfx('cheer', 1.6); Audio_.sfx('fence', .6); this.floatText(p, 'ON ' + rail.n + '!', '#ffe27a'); this.shake = Math.max(this.shake || 0, .2); Game.trophy('cage'); Game.saveAll(); }
  } else if (c.mode === 'perch') {
    c.face = -c.side; // look back at the crowd and the cage
    target = rail.sit ? P({ gFy: 54 + Math.sin(t * 8) * 4 }, SIT_RAIL) : P({ hy: 28 + Math.sin(t * 6) * .6 }, POSE.win_arms);
    if (Math.random() < dt * 3) this.parts.push({ x: c.x + rnd(-40, 40), y: 10, vx: rnd(-10, 10), vy: rnd(10, 30), g: 20, t: 2.2, s: 2, c: ['#f2c14e', '#ffe9a0', '#f4efe1', '#ff7aa8'][Math.floor(Math.random() * 4)] });
    if (hop || (c.side < 0 ? r : l)) { c.mode = 'air'; c.vy = 60; c.vx = -c.side * 70; Audio_.sfx('swish'); }
  }
  c.pose = lerpPose(c.pose, target, Math.min(1, dt * 18));
  p.x = c.x; p.dy = c.dy; p.rot = 0; p.drawFace = c.face; p.pose = Object.assign({}, c.pose);
  const tx = clamp(c.x - G.W / 2, -30, WORLD_W - G.W + 30); c.cam = c.cam == null ? this.camX : c.cam + (tx - c.cam) * Math.min(1, dt * 5); this.camX = c.cam; // the camera follows you
};
const _celDraw = FPc.draw;
FPc.draw = function (ctx) {
  _celDraw.call(this, ctx);
  if (!this.celOn()) return;
  const s = G.safe, W = G.W, H = G.H, y = H - 50 - s.b, I = this.celIn = this.celIn || {};
  const pad = (x, lab, on) => { Gfx.rect(ctx, x - 1, y - 1, 30, 22, OUTL); Gfx.rect(ctx, x, y, 28, 20, on ? '#4a5aa0' : '#24304a'); Font.draw(ctx, lab, x + 14, y + 6, '#ffffff', { align: 'center' }); };
  I.l = UI.pressed(6 + s.l, y, 28, 20); I.r = UI.pressed(38 + s.l, y, 28, 20);
  pad(6 + s.l, '<', I.l); pad(38 + s.l, '>', I.r);
  if (UI.btn(ctx, W - 50 - s.r, y, 44, 20, 'HOP', { color: '#7a4a10' })) I.hop = true;
  const c = this.cel, rail = railOf(this.venue);
  const tip = !c ? 'RUN TO THE EDGE AND HOP ON ' + rail.n + '!' : c.mode === 'perch' ? 'HOP TO JUMP DOWN' : c.mode === 'floor' && Math.abs(c.x - (c.x < WORLD_W / 2 ? FENCE_L : FENCE_R)) < 36 ? 'HOP NOW!' : '';
  if (tip) Font.draw(ctx, tip, W / 2, 62 + s.t, tip === 'HOP NOW!' && Math.sin(G.t * 10) > 0 ? '#ffffff' : '#ffe27a', { align: 'center', outline: OUTL });
};
// leaving the fight: put everything back
const _celFinish = FPc._showFinish;
FPc._showFinish = function (res) { if (this.cel) { this.p.dy = 0; this.p.drawFace = 0; this.cel = null; } return _celFinish.call(this, res); };
