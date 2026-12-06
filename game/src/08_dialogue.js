// ---------------------------------------------------------------------------
// Cutscenes & dialogue. Scripts are arrays of steps:
//   {bg, st} {music} {amb} {actors} {move} {say, e, t} {choice} {wait} {sfx}
//   {fn} {if, then, else} {tween} {caption} {logo} {flash} {shake} {muffle} {walk}
// Text markup: {amused} {angry} {vulnerable} {neutral} switch expression mid-line,
// {p} adds a short pause.
// ---------------------------------------------------------------------------
const LOG = [];
function speakerInfo(id) {
  if (id === 'player') { const l = Game.look(); return { name: l.name, look: l, port: 'player', voice: 380, wave: 'square' }; }
  if (id === 'narr') return { name: '', narr: true };
  const c = CAST[id]; if (!c) return { name: id, narr: true };
  return { name: c.name, look: c.look, port: c.port || id, voice: c.voice || 300, wave: c.wave || 'square' };
}
function textSpeed() { return [22, 42, 75, 9999][Settings.data.textSpeed | 0]; }

class Cutscene {
  constructor(steps, opt = {}) {
    this.steps = steps; this.i = 0; this.opt = opt; this.onDone = opt.onDone; this.pausable = true; this.quitLabel = opt.quitLabel || null;
    this.bgName = opt.bg || 'gym'; this.st = Object.assign({}, opt.st || {}); this.actors = {}; this.cur = null; this.waitT = 0; this.tweens = [];
    this.caption = null; this.logo = 0; this.flashA = 0; this.logOpen = false; this.walk = null; this.letterbox = opt.letterbox || 0;
  }
  enter() { this.next(); }
  quit() { this.finish(); }
  finish() { if (this.done) return; this.done = true; Audio_.muffle(false); if (this.onDone) this.onDone(); }
  next() {
    while (this.i < this.steps.length) {
      const s = this.steps[this.i++];
      if (this.exec(s)) return;
      if (this.done) return;
    }
    this.finish();
  }
  // returns true if the step blocks
  exec(s) {
    if (s.bg) { this.bgName = s.bg; if (s.st) this.st = Object.assign({}, s.st); }
    else if (s.st) Object.assign(this.st, s.st);
    if (s.music !== undefined) Audio_.play(s.music);
    if (s.amb) Audio_.ambience(s.amb);
    if (s.muffle !== undefined) Audio_.muffle(s.muffle);
    if (s.sfx) Audio_.sfx(s.sfx, s.p || 1);
    if (s.actors) { this.actors = {}; for (const [k, v] of Object.entries(s.actors)) this.actors[k] = Object.assign({ x: 200, face: 1, pose: 'stand', y: FLOOR_Y }, v); }
    if (s.actor) { for (const [k, v] of Object.entries(s.actor)) { if (v === null) delete this.actors[k]; else this.actors[k] = Object.assign(this.actors[k] || { x: 200, face: 1, pose: 'stand', y: FLOOR_Y }, v); } }
    if (s.move) { const a = this.actors[s.move]; if (a) { a.walk = { tx: s.x, sp: s.speed || 40 }; if (s.face) a.face = s.face; } if (s.waitMove) { this.waitMove = s.move; return true; } }
    if (s.fn) { s.fn(this); }
    if (s.flash) { this.flashA = 1; Audio_.sfx('flash'); }
    if (s.shake) G.shake(s.shake, .4);
    if (s.tween) { this.tweens.push({ k: s.tween, from: this.st[s.tween] || 0, to: s.to, dur: s.dur || 1, t: 0 }); if (s.wait !== false) { this.waitT = s.dur || 1; return true; } }
    if (s.caption !== undefined) { this.caption = s.caption ? { t: s.caption, sub: s.sub, a: 0 } : null; }
    if (s.logo !== undefined) this.logo = s.logo ? .001 : 0;
    if (s.letterbox !== undefined) this.letterbox = s.letterbox;
    if (s.if) { const r = s.if(); const branch = r ? s.then : s.else; if (branch) this.steps.splice(this.i, 0, ...branch); }
    if (s.wait) { this.waitT = s.wait; return true; }
    if (s.say) { this.startLine(s); return true; }
    if (s.choice) { const ch = s.choice.filter(c => !c.cond || c.cond()); this.cur = { choice: ch, prompt: s.prompt, who: s.who }; return true; }
    if (s.walk) { this.walk = Object.assign({ x: s.walk.from || 40, done: false }, s.walk); this.actors.player = Object.assign(this.actors.player || {}, { x: this.walk.x, face: 1, pose: 'stand', y: FLOOR_Y }); return true; }
    if (s.go) { this.finish(); s.go(); return true; }
    if (s.tap) { this.cur = { tapOnly: true }; return true; }
    return false;
  }
  startLine(s) {
    const info = speakerInfo(s.say);
    let raw = typeof s.t === 'function' ? s.t() : s.t;
    raw = Font.clean(raw).replace(/\[name\]/g, Game.look().name).replace(/\[nick\]/g, Game.look().nick || '');
    // parse markup into plain text + events
    const events = []; let plain = '';
    raw.replace(/\{(\w+)\}|([^{]+)/g, (m, tag, txt) => { if (tag) events.push({ at: plain.length, tag }); else plain += txt; return m; });
    const lines = Font.wrap(plain, this.boxTextW());
    this.cur = { info, who: s.say, expr: s.e || 'neutral', plain, lines, shown: 0, events, ev: 0, pauseT: 0, side: s.say === 'player' ? 'right' : 'left' };
    LOG.push({ who: info.name || '', t: plain });
    if (LOG.length > 200) LOG.shift();
  }
  boxTextW() { return G.W - 24 - 92 - G.safe.l - G.safe.r; }
  pointer() {}
  update(dt) {
    // tweens & actors
    for (const tw of this.tweens) { tw.t += dt; this.st[tw.k] = lerp(tw.from, tw.to, ease.inOut(clamp(tw.t / tw.dur, 0, 1))); }
    this.tweens = this.tweens.filter(tw => tw.t < tw.dur);
    for (const a of Object.values(this.actors)) if (a.walk) { const d = a.walk.tx - a.x; if (Math.abs(d) < 1) { a.x = a.walk.tx; a.walk = null; a.walkPh = 0; } else { a.x += Math.sign(d) * Math.min(Math.abs(d), a.walk.sp * dt); a.face = a.faceLock || Math.sign(d); a.walkPh = (a.walkPh || 0) + dt * a.walk.sp / 22; } }
    if (this.waitMove && !(this.actors[this.waitMove] && this.actors[this.waitMove].walk)) { this.waitMove = null; this.next(); return; }
    this.flashA = Math.max(0, this.flashA - dt * 2);
    if (this.caption) this.caption.a = Math.min(1, this.caption.a + dt * 2);
    if (this.logo) this.logo = Math.min(1, this.logo + dt * .8);
    Audio_.ambTick(dt, this.st.ambList || ['drip']);
    if (this.walk) { this.updWalk(dt); return; }
    if (this.waitT > 0) { this.waitT -= dt; if (this.waitT <= 0) this.next(); return; }
    const c = this.cur;
    if (c && c.plain !== undefined && c.shown < c.plain.length) {
      if (c.pauseT > 0) { c.pauseT -= dt; return; }
      const before = Math.floor(c.shown);
      c.shown = Math.min(c.plain.length, c.shown + dt * textSpeed());
      const after = Math.floor(c.shown);
      for (let k = before; k < after; k++) {
        while (c.ev < c.events.length && c.events[c.ev].at <= k) { const e = c.events[c.ev++]; if (e.tag === 'p') { c.pauseT = .35; c.shown = k; return; } c.expr = e.tag; }
        const ch = c.plain[k];
        if (k % 2 === 0 && ch !== ' ' && !c.info.narr) Audio_.chirp(c.info.voice, ch, c.info.wave);
        if (ch === '.' || ch === '?' || ch === '!') { c.pauseT = .12; c.shown = k + 1; break; }
      }
    }
  }
  tapAdvance() {
    const c = this.cur;
    if (!c) return;
    if (c.tapOnly) { this.cur = null; this.next(); return; }
    if (c.plain !== undefined) {
      if (c.shown < c.plain.length) { c.shown = c.plain.length; while (c.ev < c.events.length) { const e = c.events[c.ev++]; if (e.tag !== 'p') c.expr = e.tag; } return; }
      this.cur = null; this.next();
    }
  }
  skip() {
    // fast-forward to the next choice (never past a decision) or the end
    this.walk = null; this.waitT = 0; this.waitMove = null; this.cur = null; this.tweens.forEach(t => this.st[t.k] = t.to); this.tweens = [];
    while (this.i < this.steps.length) {
      const s = this.steps[this.i];
      if (s.choice || s.walk || s.go || s.stopSkip) break;
      this.i++;
      const blocked = Object.assign({}, s); delete blocked.wait; delete blocked.say; delete blocked.tween; delete blocked.waitMove; delete blocked.tap;
      if (s.tween) this.st[s.tween] = s.to;
      if (s.move && this.actors[s.move]) this.actors[s.move].x = s.x;
      this.exec(blocked);
      if (this.done) return;
    }
    this.next();
  }
  updWalk(dt) {
    const w = this.walk, a = this.actors.player;
    let mv = 0;
    for (const p of Input.ptrs.values()) if (p.sx < G.W * .45) { mv = clamp((p.x - (G.safe.l + 42)) / 18, -1, 1); this.walkPad = p; }
    if (Input.keys['arrowright'] || Input.keys['d']) mv = 1; if (Input.keys['arrowleft'] || Input.keys['a']) mv = -1;
    a.x = clamp(a.x + mv * 44 * dt, w.minX || 20, w.to + 4);
    if (Math.abs(mv) > .1) { a.face = Math.sign(mv); a.walkPh = (a.walkPh || 0) + dt * 2; if (Math.random() < dt * 3) Audio_.sfx('step'); } else a.walkPh = 0;
    a.moving = Math.abs(mv) > .1;
    if (w.onProgress) w.onProgress(this, (a.x - w.from) / (w.to - w.from));
    if (a.x >= w.to) { this.walk = null; a.moving = false; this.next(); }
  }
  draw(ctx) {
    const fn = BG[this.bgName]; if (fn) fn.call(BG, ctx, G.t, this.st); else { ctx.fillStyle = '#05060a'; ctx.fillRect(0, 0, G.W, G.H); }
    if (this.bgName === 'cage') BG.venue(ctx, this.st.cam || 20, G.t, this.st.venue || 'local', WORLD_W);
    // actors
    const list = Object.entries(this.actors).sort((a, b) => (a[1].y || 0) - (b[1].y || 0));
    for (const [id, a] of list) {
      if (a.hidden) continue;
      const look = a.look || (id === 'player' ? Game.look() : CAST[id] ? CAST[id].look : null); if (!look) continue;
      let pose = typeof a.pose === 'string' ? POSE[a.pose] : a.pose;
      if (a.walk || a.moving) pose = walkPose(POSE.stand, a.walkPh || 0, 1, G.t);
      else if (a.breathe !== false) pose = P({ hy: pose.hy + Math.sin(G.t * 2 + a.x) * .3 }, pose);
      drawFighter(ctx, look, pose, Math.round(a.x), Math.round(a.y || FLOOR_Y), a.face || 1, { robe: a.robe, scale: a.scale || 1, headgear: a.headgear, phase: a.x });
    }
    if (this.bgName === 'corridor' && this.st.door > 0 && this.actors.player) { // stripe of light across the shoes
      const px = this.actors.player.x; ctx.globalAlpha = .75 * this.st.door; Gfx.rect(ctx, px - 14, FLOOR_Y - 3, 30, 4, '#fffbe8'); ctx.globalAlpha = 1;
    }
    if (this.st.dark) { ctx.fillStyle = `rgba(5,6,10,${this.st.dark})`; ctx.fillRect(0, 0, G.W, G.H); }
    if (this.letterbox) { Gfx.rect(ctx, 0, 0, G.W, this.letterbox, '#000'); Gfx.rect(ctx, 0, G.H - this.letterbox, G.W, this.letterbox, '#000'); }
    if (this.logo) { ctx.globalAlpha = this.logo; drawLogo(ctx, G.W / 2, 34); ctx.globalAlpha = 1; }
    if (this.caption) { ctx.globalAlpha = this.caption.a; Font.draw(ctx, this.caption.t, G.W / 2, 70, '#f4efe1', { align: 'center', scale: 2, outline: OUTL }); if (this.caption.sub) Font.draw(ctx, this.caption.sub, G.W / 2, 92, '#e8b923', { align: 'center', outline: OUTL }); ctx.globalAlpha = 1; }
    if (this.flashA > 0) { ctx.globalAlpha = this.flashA; Gfx.rect(ctx, 0, 0, G.W, G.H, '#fff'); ctx.globalAlpha = 1; }
    if (this.walk) this.drawWalkUI(ctx);
    else this.drawBox(ctx);
    // skip & log buttons
    if (!this.logOpen && !this.opt.noSkip) {
      const s = G.safe, y = 4 + s.t;
      if (UI.btn(ctx, G.W - 44 - s.r, y, 40, 16, 'SKIP', { color: '#1a1f30' })) { this.skip(); return; }
      if (UI.btn(ctx, G.W - 88 - s.r, y, 40, 16, 'LOG', { color: '#1a1f30' })) { this.logOpen = true; this.logScroll = 0; return; }
    }
    if (this.logOpen) { this.drawLog(ctx); return; }
    // tap anywhere to advance
    if (this.cur && !this.cur.choice && UI.anyTap()) this.tapAdvance();
  }
  drawWalkUI(ctx) {
    const s = G.safe, px = s.l + 42, py = G.H - Math.max(s.b, 2) - 42;
    ctx.globalAlpha = .6; Gfx.circle(ctx, px, py, 31, OUTL); Gfx.circle(ctx, px, py, 30, '#2a3350'); ctx.globalAlpha = 1;
    let kx = px; for (const p of Input.ptrs.values()) if (p.sx < G.W * .45) kx = px + clamp(p.x - px, -26, 26);
    Gfx.circle(ctx, kx, py, 12, OUTL); Gfx.circle(ctx, kx, py, 11, '#f2c14e');
    Font.draw(ctx, this.walk.hint || 'WALK →', G.W / 2, G.H - 20, Math.sin(G.t * 4) > 0 ? '#ffe27a' : '#f4efe1', { align: 'center', outline: OUTL });
  }
  drawBox(ctx) {
    const c = this.cur; if (!c) return;
    const s = G.safe, W = G.W;
    const bx = 8 + s.l, bw = W - 16 - s.l - s.r, bh = 54, by = G.H - bh - Math.max(4, s.b);
    if (c.choice) {
      // choice list
      const n = c.choice.length, ch = 22, gap = 4, total = n * ch + (n - 1) * gap;
      let y = G.H - total - Math.max(8, s.b + 4);
      if (c.prompt) { UI.panel(ctx, bx, y - 22, bw, 18); Font.draw(ctx, c.prompt, bx + 8, y - 17, '#e8b923'); }
      c.choice.forEach((o, k) => {
        if (UI.btn(ctx, bx + 30, y, bw - 60, ch, o.t, { left: true, color: '#2a2440' })) {
          LOG.push({ who: Game.look().name, t: '> ' + o.t });
          if (o.set) Object.assign(Game.c().flags, o.set);
          if (o.fn) o.fn();
          this.cur = null; if (o.then) this.steps.splice(this.i, 0, ...o.then);
          Game.saveAll();
          this.next();
        }
        y += ch + gap;
      });
      return;
    }
    if (c.tapOnly) { Font.draw(ctx, 'TAP TO CONTINUE', W / 2, G.H - 16, '#8a90a8', { align: 'center', outline: OUTL }); return; }
    // portrait
    const info = c.info;
    const blink = (G.t % 3.7) < .12;
    const talking = c.shown < c.plain.length && Math.floor(G.t * 10) % 2 === 0 && c.pauseT <= 0;
    let tx = bx + 10;
    UI.panel(ctx, bx, by, bw, bh, '#1a1626', '#e8d9b0');
    ctx.fillStyle = '#231d33'; ctx.fillRect(bx + 2, by + 2, bw - 4, 1);
    if (!info.narr) {
      const img = Portrait.get(info.port, info.look, c.expr, blink, talking);
      const pw = 80, ph = 88;
      if (c.side === 'left') { drawPortraitFrame(ctx, img, bx + 4, by + bh - ph - 2, 2); tx = bx + 4 + pw + 10; }
      else { drawPortraitFrame(ctx, img, bx + bw - pw - 4, by + bh - ph - 2, 2, true); tx = bx + 10; }
      // name tag
      const nw = Font.width(info.name) + 10, nx = c.side === 'left' ? tx : bx + bw - pw - 14 - nw;
      Gfx.rect(ctx, nx - 1, by - 9, nw + 2, 11, OUTL); Gfx.rect(ctx, nx, by - 8, nw, 10, '#e8b923');
      Font.draw(ctx, info.name, nx + 5, by - 7, '#1a1626');
    }
    const lines = c.lines; let rem = Math.floor(c.shown);
    lines.slice(0, 5).forEach((l, k) => { const show = l.slice(0, Math.max(0, rem)); rem -= l.length + 1; Font.draw(ctx, show, tx, by + 7 + k * 10, info.narr ? '#c9c2e6' : '#f4efe1'); });
    if (c.shown >= c.plain.length && Math.floor(G.t * 3) % 2) Gfx.poly(ctx, [[bx + bw - 14, by + bh - 10], [bx + bw - 8, by + bh - 10], [bx + bw - 11, by + bh - 6]], '#e8b923');
  }
  drawLog(ctx) {
    const s = G.safe;
    ctx.fillStyle = 'rgba(5,6,10,.94)'; ctx.fillRect(0, 0, G.W, G.H);
    UI.title(ctx, 'DIALOGUE LOG');
    const lines = [];
    LOG.slice(-60).forEach(e => { Font.wrap((e.who ? e.who + ': ' : '') + e.t, G.W - 40 - s.l - s.r).forEach((l, i) => lines.push({ l, c: i === 0 && e.who ? '#e8b923' : '#f4efe1' })); });
    const vis = 13, maxS = Math.max(0, lines.length - vis);
    this.logScroll = clamp(this.logScroll || 0, 0, maxS);
    const start = maxS - this.logScroll;
    lines.slice(start, start + vis).forEach((o, i) => Font.draw(ctx, o.l, 20 + s.l, 24 + i * 10, o.c));
    if (UI.btn(ctx, G.W - 60 - s.r, 24, 50, 20, 'UP')) this.logScroll += 6;
    if (UI.btn(ctx, G.W - 60 - s.r, 50, 50, 20, 'DOWN')) this.logScroll -= 6;
    if (UI.back(ctx, 'CLOSE')) this.logOpen = false;
  }
}
function drawLogo(ctx, cx, y, scale = 3) {
  const t = 'CORNERLIGHT';
  Font.draw(ctx, t, cx + 2, y + 2, '#05060a', { align: 'center', scale });
  Font.draw(ctx, t, cx, y, '#f2c14e', { align: 'center', scale, outline: '#5a3a10' });
  const w = Font.width(t, scale);
  Gfx.rect(ctx, cx - w / 2, y + 8 * scale + 3, w, 1, '#f2c14e');
  Font.draw(ctx, 'A COAST FIGHTING LEAGUE STORY', cx, y + 8 * scale + 7, '#c9c2b2', { align: 'center' });
}
