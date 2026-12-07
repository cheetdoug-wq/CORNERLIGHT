// ---------------------------------------------------------------- BIG-EVENT WALKOUTS (v1.32)
// Before the fight, each fighter walks out of the tunnel with their team:
// the coach, two teammates (one waving the flag) and security up front.
// They walk down a lit walkway through the screaming crowd to the cage door.
// Your walkout style (MOVES tab) still decides how YOU walk. Tap to skip.

const WO_SPEED = 34, WO_DUR = [6.2, 4.6]; // seconds: yours, then theirs
const WO_SKIN = [0, 1, 2, 3, 4, 5, 6, 7];
function woTeam(look, cornerName, seed) {
  const C = CORNERS[look.corner || 0] || CORNERS[0], r = seeded(seed);
  const pick = a => a[Math.floor(r() * a.length)];
  const mate = (k) => defaultLook({ skin: pick(WO_SKIN), build: pick(['mid', 'heavy', 'lean']), face: pick([0, 1, 2, 3]), hair: pick(['buzz', 'crop', 'bald', 'braids', 'afro', 'ponytail']), hairColor: pick([0, 1, 2, 4]), facial: pick(['none', 'stubble', 'beard']),
    clothes: { shirt: k ? C.a : C.b, sleeve: k ? C.a : C.b, pants: '#22222a', shoes: '#141418' } });
  const coach = cornerName && CAST[cornerName] && CAST[cornerName].look ? CAST[cornerName].look : mate(1);
  const sec = defaultLook({ skin: pick(WO_SKIN), build: 'heavy', face: 1, hair: 'bald', hairColor: 0, clothes: { shirt: '#14141a', sleeve: '#14141a', longSleeve: true, pants: '#14141a', shoes: '#0a0a0c' } });
  return { coach, m1: mate(1), m2: mate(0), sec, C };
}
// a crowd member, in screen space: shoulders, head, maybe hands up or a phone
function woFan(ctx, x, y, s, k, t, dark, hype) {
  const shirts = ['#7a2a2a', '#2a4a7a', '#3a5a3a', '#5a4a2a', '#4a2a5a', '#6a6a72', '#2a2a32', '#8a5a2a'];
  const col = dark ? shade(shirts[k % 8], -.55) : shirts[k % 8], skin = dark ? shade(SKIN[k % 8], -.55) : SKIN[k % 8];
  const bob = Math.round(Math.abs(Math.sin(t * (3 + k % 3) + k)) * 2 * s * hype);
  y -= bob;
  Gfx.rect(ctx, Math.round(x - 5 * s), Math.round(y), Math.round(10 * s), Math.round(14 * s), col);
  Gfx.circle(ctx, Math.round(x), Math.round(y - 3 * s), Math.max(1, Math.round(3.2 * s)), skin);
  if (k % 4 !== 3) Gfx.rect(ctx, Math.round(x - 3 * s), Math.round(y - 6.5 * s), Math.round(6 * s), Math.max(1, Math.round(2 * s)), dark ? '#0a0a0c' : HAIRC[k % 5]);
  const up = hype > .5 && ((k * 7 + Math.floor(t * 2)) % 3 === 0);
  if (up) { // hands in the air
    Gfx.rect(ctx, Math.round(x - 6 * s), Math.round(y - 11 * s), Math.max(1, Math.round(2 * s)), Math.round(11 * s), col);
    Gfx.rect(ctx, Math.round(x + 4 * s), Math.round(y - 10 * s + Math.sin(t * 9 + k) * 2), Math.max(1, Math.round(2 * s)), Math.round(10 * s), col);
  } else if (k % 5 === 1) { // filming it on their phone
    Gfx.rect(ctx, Math.round(x + 3 * s), Math.round(y - 8 * s), Math.max(2, Math.round(3 * s)), Math.max(3, Math.round(4 * s)), '#14141c');
    if (!dark) Gfx.rect(ctx, Math.round(x + 3 * s), Math.round(y - 8 * s), Math.max(1, Math.round(2 * s)), Math.max(2, Math.round(3 * s)), (k + Math.floor(t * 3)) % 4 ? '#9fd3ff' : '#ffffff');
  }
}

const FPw = FightScene.prototype;
FPw.woOk = function () {
  const c = this.cfg;
  return !c.scout && !c.skipIntro && !this.showK && c.mode !== 'drill' && !c.noWalkout && !(typeof OnlineFight !== 'undefined' && this instanceof OnlineFight) && Settings.data.walkouts !== false;
};
FPw.woStart = function () {
  const p = this.p, o = this.o;
  this.wo = { i: 0, t: 0, parts: [], smoke: [], fired: {},
    teams: [woTeam(p.look, this.cfg.cornerName || 'soap', 11), woTeam(o.look, null, (this.rival && this.rival.cast || 'x').length * 31 + 7)] };
  this.phase = 'walkout'; this.phaseT = 0;
  Audio_.sfx('announcer'); Audio_.sfx('cheer', 1.2);
};
FPw.woEnd = function () {
  this.wo = null; this.phase = 'intro'; this.phaseT = 0; this.cfg.introLen = Math.min(this.cfg.introLen || 4.2, 2.6);
};
const _woUpdIntro = FPw.updIntro;
FPw.updIntro = function (dt) {
  if (!this.woSeen && this.phaseT < .2) { this.woSeen = true; if (this.woOk()) { this.woStart(); return; } }
  return _woUpdIntro.call(this, dt);
};
const _woUpdate = FPw.update;
FPw.update = function (dt) {
  if (this.phase !== 'walkout') return _woUpdate.call(this, dt);
  const W = this.wo; W.t += dt; this.phaseT += dt;
  const dur = WO_DUR[W.i];
  if (Math.random() < dt * .9) Audio_.sfx('cheer', .35 + Math.random() * .3);
  // effects follow the walker
  const x = W.t * WO_SPEED, f = W.i ? this.o : this.p, m = movesFor(this, f).walkout;
  if (m === 'pyro') for (let k = 1; k < 8; k++) { const px = k * 30; if (x > px - 10 && !W.fired[W.i + ':' + k]) { W.fired[W.i + ':' + k] = 1; Audio_.sfx('flash', .5); for (let n = 0; n < 44; n++) W.parts.push({ x: px + rnd(-3, 3), y: 124, vx: rnd(-18, 18), vy: rnd(-190, -120), g: 170, t: rnd(.7, 1.1), s: n % 3 ? 1 : 2, c: ['#ffe27a', '#ff9a3a', '#ffffff'][n % 3] }); } }
  if (m === 'royal' && Math.random() < dt * 40) W.parts.push({ x: x + rnd(-90, 90), y: -4, vx: rnd(-8, 8), vy: rnd(10, 26), g: 16, t: 3, s: 2, c: ['#f2c14e', '#ffe9a0', '#c8901a', '#ffffff'][Math.floor(Math.random() * 4)] });
  if (m === 'smoke' && Math.random() < dt * 14) W.smoke.push({ x: x + rnd(-30, 20), y: 150 - rnd(0, 14), r: rnd(6, 10), t: 0, life: rnd(1.5, 2.4), vx: rnd(-6, 6) });
  if (W.t < 1.2 && Math.random() < dt * 20) W.smoke.push({ x: rnd(-30, 10), y: 150 - rnd(0, 30), r: rnd(6, 12), t: 0, life: 2, vx: rnd(4, 14) }); // tunnel fog
  for (const q of W.parts) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += (q.g || 160) * dt; q.t -= dt; }
  W.parts = W.parts.filter(q => q.t > 0);
  for (const q of W.smoke) { q.t += dt; q.x += q.vx * dt; q.y -= 5 * dt; q.r += 4 * dt; }
  W.smoke = W.smoke.filter(q => q.t < q.life);
  if (W.t > dur) {
    if (W.i === 0) { W.i = 1; W.t = 0; W.parts = []; W.smoke = []; Audio_.sfx('announcer'); Audio_.sfx('cheer', 1); }
    else this.woEnd();
  }
};
const _woPointer = FPw.pointer;
FPw.pointer = function (type, p) { if (this.phase === 'walkout') return; return _woPointer.apply(this, arguments); };
const _woDraw = FPw.draw;
FPw.draw = function (ctx) {
  if (this.phase !== 'walkout' || !this.wo) return _woDraw.call(this, ctx);
  this.woDraw(ctx);
};
FPw.woDraw = function (ctx) {
  const Wd = this.wo, W = G.W, H = G.H, s = G.safe, t = G.t, i = Wd.i, f = i ? this.o : this.p, team = Wd.teams[i], C = team.C;
  const dur = WO_DUR[i], len = dur * WO_SPEED, fx = Wd.t * WO_SPEED; // fighter's place on the walkway
  const cam = fx - W * .42;
  ctx.save();
  if (i === 1) { ctx.translate(W, 0); ctx.scale(-1, 1); } // the other fighter comes from the other side
  // ---- the arena far away: dark stands, hanging lights, camera flashes
  const far = BG.layer('wo_far', W + 240, 180, (c, w) => {
    Gfx.vgrad(c, 0, 0, w, 120, '#04050c', '#121830', 10);
    const r = seeded(404);
    for (let k = 0; k < 11; k++) for (let x = 0; x < w; x += 3) { const y = 104 - k * 8 + Math.floor(r() * 3); c.fillStyle = shade('#262c44', -k * .06 + r() * .1); c.fillRect(x, y, 2, 7); c.fillRect(x, y - 2, 2, 2); }
    for (let k = 0; k < 3; k++) for (let x = 0; x < w; x++) { const yy = 4 + k * 7; c.fillStyle = '#1a2036'; if ((x + k * 5) % 3) c.fillRect(x, yy, 1, 1); }
  });
  ctx.drawImage(far, Math.round(-cam * .3 - 40), 0);
  for (let k = 0; k < 6; k++) { const x = ((k * 97 - cam * .3) % (W + 60) + W + 60) % (W + 60) - 30; BG.glow(ctx, x, 6, 16, '#e9f4ff', .12); }
  for (let k = 0; k < 14; k++) if (Math.sin(t * 2.7 + k * 9.1) > .97) { const x = ((k * 61 - cam * .3) % W + W) % W; BG.glow(ctx, x, 30 + (k * 23) % 70, 4, '#ffffff', .8); }
  // spotlight beams sweeping, then locked on the walker
  ctx.globalAlpha = .07; for (const k of [0, 1]) { const sx = W * (.25 + k * .5), tx = W * .42 + Math.sin(t * 1.3 + k * 2) * 20; Gfx.poly(ctx, [[sx - 4, 0], [sx + 4, 0], [tx + 26, 150], [tx - 26, 150]], '#e9f4ff'); } ctx.globalAlpha = 1;
  // ---- the tunnel mouth (start) and the cage door (end)
  const tX = Math.round(-20 - cam);
  if (tX > -80) { Gfx.rect(ctx, tX - 60, 40, 60, 112, '#08080c'); Gfx.rect(ctx, tX - 4, 40, 6, 112, '#2a2a36'); Gfx.rect(ctx, tX - 60, 36, 66, 6, '#2a2a36'); for (let y = 46; y < 150; y += 10) Gfx.rect(ctx, tX - 3, y, 3, 3, C.a); }
  const gX = Math.round(len + 10 - cam);
  if (gX < W + 120) {
    Gfx.rect(ctx, gX, 34, 120, 122, '#14161e');
    ctx.fillStyle = 'rgba(120,130,150,.28)'; for (let y = 36; y < 154; y += 3) ctx.fillRect(gX, y, 120, 1); for (let x = gX; x < gX + 120; x += 3) ctx.fillRect(x, 36, 1, 118);
    Gfx.rect(ctx, gX, 32, 120, 4, '#0a0a10'); Gfx.rect(ctx, gX - 3, 32, 6, 124, '#0a0a10'); Gfx.rect(ctx, gX - 3, 60, 6, 20, C.a);
    Gfx.rect(ctx, gX + 2, 74, 22, 80, '#e9f4ff'); BG.glow(ctx, gX + 13, 110, 26, '#e9f4ff', .25); // the open door, lit up
    Gfx.rect(ctx, gX + 24, 74, 2, 80, '#0a0a10');
  }
  // ---- fans behind the back rail
  const back = Math.floor((cam * .85) / 9);
  for (let k = back - 2; k < back + W / 9 + 3; k++) { const x = k * 9 - cam * .85 + (k % 2) * 3, row = ((k % 3) + 3) % 3; woFan(ctx, x, 98 + row * 4, .9, ((k * 37) % 97 + 97) % 97, t, false, Math.abs(x - W * .42) < 90 ? 1 : .4); }
  // back rail + walkway
  Gfx.rect(ctx, 0, 112, W, 14, '#1a1c26'); Gfx.rect(ctx, 0, 112, W, 2, '#4a5060');
  for (let k = Math.floor(cam / 40) - 1; k < cam / 40 + W / 40 + 2; k++) { const x = Math.round(k * 40 - cam); Gfx.rect(ctx, x, 112, 2, 14, '#2a2e3a'); }
  Gfx.vgrad(ctx, 0, 126, W, 32, '#22252e', '#14151a', 4);
  for (let k = Math.floor(cam / 16) - 1; k < cam / 16 + W / 16 + 2; k++) { const x = Math.round(k * 16 - cam); Gfx.rect(ctx, x, 141, 8, 1, (k + Math.floor(t * 6)) % 4 ? shade(C.a, -.3) : C.a); }
  // ---- the team, walking together
  const ph = Wd.t * 2.4, m = movesFor(this, f).walkout, wk = (dx, y, look, sc, k) => {
    const x = Math.round(fx + dx - cam), pose = walkPose(POSE.stand, ph + k * .7, 1, t + k);
    drawFighter(ctx, look, pose, x, y, 1, { scale: sc, shadow: true });
  };
  const walking = Wd.t < dur - .3;
  wk(-76, 138, team.m2, 1.12, 3);
  // the flag, held high
  { const x = Math.round(fx - 52 - cam), y = 139 - 78, w = Math.sin(t * 6) * 2;
    Gfx.rect(ctx, x, y, 1, 60, '#c9c2b2');
    Gfx.poly(ctx, [[x + 1, y], [x + 22, y + 2 + w], [x + 22, y + 13 + w], [x + 1, y + 12]], C.a);
    Gfx.poly(ctx, [[x + 1, y + 5], [x + 22, y + 7 + w], [x + 22, y + 9 + w], [x + 1, y + 7]], C.b);
    if (!i) Font.draw(ctx, (f.look.name || 'X')[0].toUpperCase(), x + 11, y + 3 + Math.round(w / 2), '#ffffff', { align: 'center' }); }
  wk(-52, 140, team.m1, 1.15, 2);
  wk(-28, 143, team.coach, 1.2, 1);
  // the fighter, doing their walkout style
  {
    const x = Math.round(fx - cam);
    let pose = walking ? walkPose(POSE.stand, ph, 1, t) : POSE.stand, dy = 0, face = 1;
    if (m === 'shadow' && walking) pose = Math.sin(t * 9) > 0 ? P({ hy: 27 }, POSE.jab) : walkPose(POSE.guard, ph, 1, t);
    if (m === 'hype') { pose = POSE.win_arms; dy = Math.abs(Math.sin(t * 7)) * 7; }
    if (m === 'robot' && walking) pose = P({ lean: 0, twist: 0, tilt: 0, gFx: 15, gFy: 40, gRx: 14, gRy: 40, hy: 28 }, walkPose(POSE.stand, Math.floor(ph * 4) / 4, 1, 0));
    if (m === 'back') face = -1;
    if (!walking) pose = POSE.win_arms;
    BG.glow(ctx, x, 104, 44, '#fff4d8', .16);
    drawFighter(ctx, f.look, pose, x, Math.round(150 - dy), face, { scale: 1.3, robe: true });
  }
  wk(32, 152, team.sec, 1.3, 4); // security leads the way
  // effects
  for (const q of Wd.smoke) { ctx.globalAlpha = .5 * (1 - q.t / q.life); Gfx.circle(ctx, Math.round(q.x - cam), Math.round(q.y), Math.round(q.r), '#c9ccd6'); } ctx.globalAlpha = 1;
  for (const q of Wd.parts) Gfx.rect(ctx, Math.round(q.x - cam), Math.round(q.y), q.s || 1, q.s || 1, q.c);
  // ---- the front row, close to the camera, reaching out
  Gfx.rect(ctx, 0, 156, W, 4, '#4a5060'); Gfx.rect(ctx, 0, 158, W, 22, '#0a0a10');
  const fr = Math.floor((cam * 1.3) / 22);
  for (let k = fr - 2; k < fr + W / 22 + 3; k++) { const x = k * 22 - cam * 1.3; woFan(ctx, x, 164 + (k % 2) * 4, 1.9, ((k * 53) % 89 + 89) % 89, t, true, Math.abs(x - W * .42) < 70 ? 1 : .6); }
  ctx.restore();
  // ---- the lower-third banner (never mirrored)
  const name = (f.look.name || '').toUpperCase(), nick = f.look.nick ? '"' + f.look.nick + '"' : '', rec = i ? (this.rival.record || '') : '';
  const bw = Math.min(W - 20, Math.max(150, Font.width(name) * 2 + 24)), bx = i ? W - 10 - s.r - bw : 10 + s.l, by = 14 + s.t;
  const slide = Math.min(1, Wd.t * 3);
  ctx.globalAlpha = slide;
  Gfx.rect(ctx, bx, by, bw, 34, 'rgba(6,8,14,.82)'); Gfx.rect(ctx, i ? bx + bw - 4 : bx, by, 4, 34, C.a);
  Font.draw(ctx, i ? 'AND THEIR OPPONENT...' : 'NOW WALKING OUT', i ? bx + bw - 10 : bx + 10, by + 3, '#8a90a8', { align: i ? 'right' : 'left' });
  Font.draw(ctx, name, i ? bx + bw - 10 : bx + 10, by + 12, '#ffffff', { align: i ? 'right' : 'left', scale: Font.width(name) * 2 < bw - 20 ? 2 : 1, outline: OUTL });
  Font.draw(ctx, nick + (rec ? '   ' + rec : ''), i ? bx + bw - 10 : bx + 10, by + 26 - (Font.width(name) * 2 < bw - 20 ? 0 : 4), C.b, { align: i ? 'right' : 'left' });
  ctx.globalAlpha = 1;
  const wm = MOVE(movesFor(this, f).walkout);
  if (wm && wm.id !== 'walk') Font.draw(ctx, 'WALKOUT: ' + wm.n.toUpperCase(), i ? W - 10 - s.r : 10 + s.l, by + 38, '#ffe27a', { align: i ? 'right' : 'left', outline: OUTL });
  Font.draw(ctx, 'TAP TO SKIP', W / 2, H - 10 - s.b, '#c9c2b2', { align: 'center', outline: OUTL });
  // the fade at the end of each walk
  const end = Wd.t - (dur - .35); if (end > 0) { ctx.fillStyle = `rgba(0,0,0,${Math.min(1, end / .35)})`; ctx.fillRect(0, 0, W, H); }
  if (Wd.t < .25) { ctx.fillStyle = `rgba(0,0,0,${1 - Wd.t / .25})`; ctx.fillRect(0, 0, W, H); }
  if (UI.anyTap()) { if (Wd.i === 0 && Wd.t > .4) { Wd.i = 1; Wd.t = 0; Wd.parts = []; Wd.smoke = []; } else if (Wd.i === 1 && Wd.t > .4) this.woEnd(); }
};

