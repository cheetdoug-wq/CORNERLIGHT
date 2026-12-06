// ---------------------------------------------------------------------------
// Core: canvas, scaling, safe areas, input, immediate-mode UI, scenes, saves
// ---------------------------------------------------------------------------
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const ease = { out: t => 1 - (1 - t) * (1 - t), inOut: t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, in: t => t * t };
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const irnd = (a, b) => Math.floor(rnd(a, b + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function seeded(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

const G = {
  W: 360, H: 180, cv: null, ctx: null, scene: null, next: null, fade: 0, fadeDir: 0, fadeCb: null,
  t: 0, frame: 0, paused: false, safe: { l: 0, r: 0, t: 0, b: 0 }, shakeT: 0, shakeMag: 0,
  toasts: [], debug: {},
  init() {
    this.cv = document.getElementById('c');
    this.ctx = this.cv.getContext('2d', { alpha: false });
    this.resize();
    addEventListener('resize', () => this.resize());
    addEventListener('orientationchange', () => setTimeout(() => this.resize(), 200));
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.onBlur(); else Audio_.resume(); });
    addEventListener('blur', () => this.onBlur());
    addEventListener('pagehide', () => this.onBlur());
  },
  onBlur() {
    Input.clearAll();
    if (this.scene && this.scene.pausable && !this.paused) this.paused = true;
    Audio_.suspend();
  },
  resize() {
    const vw = innerWidth, vh = innerHeight;
    const portrait = vh > vw;
    document.getElementById('rotate').style.display = portrait ? 'flex' : 'none';
    const aspect = portrait ? vh / vw : vw / vh;
    this.W = clamp(Math.round(180 * aspect), 300, 420);
    this.H = 180;
    this.cv.width = this.W; this.cv.height = this.H;
    this.ctx.imageSmoothingEnabled = false;
    // fit canvas
    const sc = Math.min(vw / this.W, vh / this.H);
    this.cssScale = sc;
    this.cv.style.width = Math.floor(this.W * sc) + 'px';
    this.cv.style.height = Math.floor(this.H * sc) + 'px';
    // safe area in internal pixels
    const p = document.getElementById('safeprobe');
    if (p) {
      const cs = getComputedStyle(p);
      const f = v => (parseFloat(v) || 0) / sc;
      this.safe = { l: Math.ceil(f(cs.paddingLeft)), r: Math.ceil(f(cs.paddingRight)), t: Math.ceil(f(cs.paddingTop)), b: Math.ceil(f(cs.paddingBottom)) };
    }
    Gfx && Gfx.onResize && Gfx.onResize();
  },
  go(scene, opt = {}) {
    if (opt.instant || Settings.data.reducedMotion && !opt.forceFade) { this._switch(scene); return; }
    this.fadeDir = 1; this.fadeCb = () => this._switch(scene); this.fadeSpeed = opt.slow ? 1.2 : 3;
  },
  _switch(scene) {
    if (this.scene && this.scene.exit) this.scene.exit();
    Input.clearAll();
    this.scene = scene; this.paused = false;
    if (scene.enter) scene.enter();
  },
  shake(mag, t = .25) { if (!Settings.data.shake || Settings.data.reducedMotion) return; this.shakeMag = Math.max(this.shakeMag, mag); this.shakeT = Math.max(this.shakeT, t); },
  toast(msg, t = 3) { this.toasts.push({ msg, t }); },
  loop(ts) {
    const now = ts / 1000;
    let dt = this.last ? now - this.last : 1 / 60;
    this.last = now;
    dt = Math.min(dt, 1 / 20);
    this.t += dt; this.frame++;
    try { this.step(dt); } catch (e) { console.error(e); this.lastError = String(e && e.stack || e); }
    requestAnimationFrame(t => this.loop(t));
  },
  step(dt) {
    const ctx = this.ctx;
    UI.begin();
    if (this.fadeDir) {
      this.fade += dt * this.fadeSpeed * this.fadeDir;
      if (this.fade >= 1 && this.fadeDir > 0) { this.fade = 1; this.fadeDir = -1; const cb = this.fadeCb; this.fadeCb = null; cb && cb(); }
      else if (this.fade <= 0 && this.fadeDir < 0) { this.fade = 0; this.fadeDir = 0; }
    }
    const sc = this.scene;
    ctx.fillStyle = '#05060a'; ctx.fillRect(0, 0, this.W, this.H); // never let an old frame show through
    ctx.save();
    if (this.shakeT > 0) { this.shakeT -= dt; ctx.translate(Math.round(rnd(-1, 1) * this.shakeMag), Math.round(rnd(-1, 1) * this.shakeMag)); if (this.shakeT <= 0) this.shakeMag = 0; }
    if (sc) {
      if (!this.paused && this.fadeDir <= 0 && sc.update) sc.update(dt);
      else if (this.paused && sc.updatePaused) sc.updatePaused(dt);
      if (sc.draw) sc.draw(ctx, dt);
    }
    ctx.restore();
    if (this.paused) PauseMenu.draw(ctx);
    if (this.fade > 0) { ctx.globalAlpha = clamp(this.fade, 0, 1); ctx.fillStyle = '#05060a'; ctx.fillRect(0, 0, this.W, this.H); ctx.globalAlpha = 1; }
    // toasts
    if (this.toasts.length) {
      const t = this.toasts[0];
      t.t -= dt;
      const w = Font.width(t.msg) + 12;
      const x = Math.round(this.W / 2 - w / 2), y = 4 + this.safe.t;
      ctx.globalAlpha = clamp(t.t * 2, 0, 1);
      ctx.fillStyle = '#1b1f2e'; ctx.fillRect(x, y, w, 13); ctx.fillStyle = '#f2c14e'; ctx.fillRect(x, y + 12, w, 1);
      Font.draw(ctx, t.msg, this.W / 2, y + 3, '#fff', { align: 'center' });
      ctx.globalAlpha = 1;
      if (t.t <= 0) this.toasts.shift();
    }
    UI.end();
  },
};

// ---------------------------------------------------------------- Input
const Input = {
  ptrs: new Map(), clicks: [], handlers: true,
  init() {
    const cv = G.cv;
    const opts = { passive: false };
    cv.addEventListener('pointerdown', e => this.down(e), opts);
    addEventListener('pointermove', e => this.move(e), opts);
    addEventListener('pointerup', e => this.up(e, false), opts);
    addEventListener('pointercancel', e => this.up(e, true), opts);
    cv.addEventListener('lostpointercapture', e => { if (this.ptrs.has(e.pointerId)) this.up(e, true); });
    cv.addEventListener('contextmenu', e => e.preventDefault());
    document.addEventListener('touchstart', e => { if (e.target === cv) e.preventDefault(); }, opts);
    document.addEventListener('touchmove', e => { if (e.target === cv) e.preventDefault(); }, opts);
    document.addEventListener('touchcancel', () => this.clearAll());
    document.addEventListener('gesturestart', e => e.preventDefault());
    addEventListener('keydown', e => this.key(e, true));
    addEventListener('keyup', e => this.key(e, false));
  },
  pos(e) {
    const r = G.cv.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * G.W, y: (e.clientY - r.top) / r.height * G.H };
  },
  down(e) {
    e.preventDefault();
    Audio_.unlock();
    try { G.cv.setPointerCapture(e.pointerId); } catch (_) {}
    const p = this.pos(e);
    const ptr = { id: e.pointerId, x: p.x, y: p.y, sx: p.x, sy: p.y, t: G.t };
    this.ptrs.set(e.pointerId, ptr);
    if (G.paused) return;
    if (G.scene && G.scene.pointer) G.scene.pointer('down', ptr);
  },
  move(e) {
    const ptr = this.ptrs.get(e.pointerId);
    if (!ptr) return;
    e.preventDefault();
    const p = this.pos(e); ptr.x = p.x; ptr.y = p.y;
    if (!G.paused && G.scene && G.scene.pointer) G.scene.pointer('move', ptr);
  },
  up(e, cancel) {
    const ptr = this.ptrs.get(e.pointerId);
    if (!ptr) return;
    this.ptrs.delete(e.pointerId);
    const p = this.pos(e);
    if (!cancel) { ptr.x = p.x; ptr.y = p.y; }
    if (!cancel) this.clicks.push({ sx: ptr.sx, sy: ptr.sy, x: ptr.x, y: ptr.y, used: false, dur: G.t - ptr.t });
    if (G.scene && G.scene.pointer) G.scene.pointer(cancel ? 'cancel' : 'up', ptr);
  },
  clearAll() {
    for (const ptr of this.ptrs.values()) if (G.scene && G.scene.pointer) G.scene.pointer('cancel', ptr);
    this.ptrs.clear(); this.clicks.length = 0; this.keys = {};
    if (G.scene && G.scene.clearInputs) G.scene.clearInputs();
  },
  keys: {},
  key(e, down) {
    if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
    const k = e.key.toLowerCase();
    if (down && !this.keys[k]) Audio_.unlock();
    this.keys[k] = down;
    if (G.scene && G.scene.keyEvent) G.scene.keyEvent(k, down);
    if (down && (k === 'enter' || k === ' ')) this.clicks.push({ key: true, used: false });
    if (down && k === 'escape') { if (G.scene && G.scene.pausable) G.paused = !G.paused; else UI.backPressed = true; }
  },
};

// ---------------------------------------------------------------- Immediate-mode UI
const UI = {
  focusTaps: [],
  begin() { this.hot = null; this.rects = this._r || []; this._r = []; },
  end() { Input.clicks.length = 0; this.backPressed = false; },
  hit(x, y, w, h, c) { return c.sx >= x && c.sx <= x + w && c.sy >= y && c.sy <= y + h && c.x >= x - 6 && c.x <= x + w + 6 && c.y >= y - 6 && c.y <= y + h + 6; },
  clicked(x, y, w, h) {
    for (const c of Input.clicks) { if (!c.used && !c.key && this.hit(x, y, w, h, c)) { c.used = true; return true; } }
    return false;
  },
  pressed(x, y, w, h) { for (const p of Input.ptrs.values()) if (p.sx >= x && p.sx <= x + w && p.sy >= y && p.sy <= y + h && p.x >= x - 6 && p.x <= x + w + 6 && p.y >= y - 6 && p.y <= y + h + 6) return true; return false; },
  anyTap() { for (const c of Input.clicks) if (!c.used) { c.used = true; return true; } return false; },
  btn(ctx, x, y, w, h, label, opt = {}) {
    x = Math.round(x); y = Math.round(y);
    this._r && this._r.push({ x, y, w, h, label: String(label) });
    const down = this.pressed(x, y, w, h);
    const dis = opt.disabled;
    const base = opt.color || '#2a3350', hi = opt.hi || '#f2c14e';
    ctx.fillStyle = '#05060a'; ctx.fillRect(x, y + 1, w, h);
    ctx.fillStyle = dis ? '#20232c' : down ? hi : base; ctx.fillRect(x, y + (down ? 1 : 0), w, h - 1);
    ctx.fillStyle = dis ? '#2a2d36' : opt.sel ? hi : 'rgba(255,255,255,.18)'; ctx.fillRect(x, y + (down ? 1 : 0), w, 1);
    if (opt.sel) { ctx.fillStyle = hi; ctx.fillRect(x, y, 2, h); ctx.fillRect(x + w - 2, y, 2, h); ctx.fillRect(x, y + h - 2, w, 1); }
    const tc = dis ? '#5c6070' : down ? '#05060a' : (opt.text || '#f4efe1');
    if (opt.icon) opt.icon(ctx, x, y + (down ? 1 : 0), w, h);
    if (label) Font.draw(ctx, label, x + (opt.left ? 6 : w / 2), y + Math.floor(h / 2) - 4 + (down ? 1 : 0), tc, { align: opt.left ? 'left' : 'center' });
    if (dis) return false;
    const r = this.clicked(x, y, w, h);
    if (r) Audio_.sfx('ui');
    return r;
  },
  back(ctx, label = 'BACK') {
    const x = 4 + G.safe.l, y = 4 + G.safe.t;
    const w = Font.width(label) + 22;
    const r = this.btn(ctx, x, y, w, 18, '', { color: '#1a1f30' });
    if (this._r && this._r.length) this._r[this._r.length - 1].label = '← ' + label;
    Font.draw(ctx, '← ' + label, x + 7, y + 5, '#f4efe1');
    return r || this.backPressed;
  },
  panel(ctx, x, y, w, h, col = '#141826', border = '#3b4466') {
    ctx.fillStyle = '#05060a'; ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
    ctx.fillStyle = border; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = col; ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  },
  title(ctx, s, y = 8) { Font.draw(ctx, s, G.W / 2, y + G.safe.t, '#f2c14e', { align: 'center', shadow: '#05060a', scale: 1 }); },
};

// ---------------------------------------------------------------- Text input overlay
function askText(title, initial, maxLen, cb) {
  const wrap = document.getElementById('ask');
  const inp = document.getElementById('askInput');
  document.getElementById('askTitle').textContent = title;
  inp.value = initial || ''; inp.maxLength = maxLen;
  wrap.style.display = 'flex';
  Input.clearAll();
  setTimeout(() => inp.focus(), 50);
  const done = ok => {
    wrap.style.display = 'none'; inp.blur();
    document.getElementById('askOk').onclick = null; document.getElementById('askCancel').onclick = null;
    inp.onkeydown = null;
    const v = inp.value.replace(/[^A-Za-z0-9 .'\-!?&]/g, '').trim().slice(0, maxLen);
    cb(ok && v ? v : null);
    scrollTo(0, 0);
  };
  document.getElementById('askOk').onclick = () => done(true);
  document.getElementById('askCancel').onclick = () => done(false);
  inp.onkeydown = e => { if (e.key === 'Enter') done(true); };
}

// ---------------------------------------------------------------- Persistence
const Store = {
  key: 'cornerlight_v1', ok: true, warned: false,
  read() {
    let local = null, native = null;
    try { const s = localStorage.getItem(this.key); if (s) local = JSON.parse(s); } catch (e) { this.ok = false; }
    try { if (window.__CL_NATIVE_SAVE__) native = JSON.parse(window.__CL_NATIVE_SAVE__); } catch (e) {}
    if (native && (!local || (native.savedAt || 0) > (local.savedAt || 0))) return native;
    return local;
  },
  write(obj) {
    obj.savedAt = Date.now();
    const s = JSON.stringify(obj);
    let wrote = false;
    try { localStorage.setItem(this.key, s); wrote = true; } catch (e) { this.ok = false; }
    try { if (window.webkit && webkit.messageHandlers && webkit.messageHandlers.cornerlightSave) { webkit.messageHandlers.cornerlightSave.postMessage(s); wrote = true; } } catch (e) {}
    if (!wrote && !this.warned) { this.warned = true; G.toast('Saving is unavailable here - this session still works.', 5); }
    return wrote;
  },
};

const Settings = {
  data: { music: .6, sfx: .8, mute: false, reducedMotion: false, shake: true, textSpeed: 1, difficulty: 1, roundLen: 1, haptics: true, blood: true },
  load() {
    const s = Store.read();
    if (s && s.settings) Object.assign(this.data, s.settings);
    try { if (matchMedia('(prefers-reduced-motion: reduce)').matches && !(s && s.settings)) this.data.reducedMotion = true; } catch (e) {}
  },
};

const PauseMenu = {
  draw(ctx) {
    ctx.fillStyle = 'rgba(5,6,10,.82)'; ctx.fillRect(0, 0, G.W, G.H);
    Font.draw(ctx, 'PAUSED', G.W / 2, 34, '#f2c14e', { align: 'center', scale: 2 });
    const bw = 120, x = G.W / 2 - bw / 2;
    if (UI.btn(ctx, x, 62, bw, 22, 'RESUME')) { G.paused = false; Audio_.resume(); }
    if (UI.btn(ctx, x, 90, bw, 22, Settings.data.mute ? 'SOUND: OFF' : 'SOUND: ON')) { Settings.data.mute = !Settings.data.mute; Audio_.applyVolume(); Game.saveAll(); }
    const q = G.scene && G.scene.quitLabel;
    if (q && UI.btn(ctx, x, 118, bw, 22, q)) { G.paused = false; G.scene.quit(); }
  },
};
