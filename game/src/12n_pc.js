// ---------------------------------------------------------------- KEYBOARD (v1.35)
// Laptops and Chromebooks: every menu works with the keyboard.
//   arrows / WASD / Tab move a highlight between buttons, Enter or Space presses it,
//   Esc or Backspace goes back. In a fight: H for the key list, T to taunt,
//   and after a win: arrows to run, Space to hop, 1-9 emotes, Enter = DONE.
const KB = {
  on: false, f: null, // f = the focused button {x, y, w, h, label}
  fine: typeof matchMedia === 'function' && matchMedia('(pointer: fine)').matches,
  // can the arrows drive the menu right now? (not while you are fighting)
  menuOk() {
    const s = G.scene;
    if (G.paused) return true;
    if (!s) return false;
    if (s.kbMenu) return s.kbMenu();
    return !s.keyEvent;
  },
  rects() { return (UI.rects || []).filter(r => r.w > 6 && r.h > 6); },
  find(rs) { // the button that is focused this frame (buttons get redrawn every frame, so match them up)
    if (!this.f) return null;
    let best = null, bd = 1e9;
    for (const r of rs) { const d = Math.abs(r.x - this.f.x) + Math.abs(r.y - this.f.y) + (r.label === this.f.label ? 0 : 40); if (d < bd) { bd = d; best = r; } }
    return bd < 60 ? best : null;
  },
  move(dx, dy, tab) {
    const rs = this.rects(); if (!rs.length) return;
    const cur = this.find(rs);
    if (!cur) { this.f = rs.slice().sort((a, b) => a.y - b.y || a.x - b.x)[0]; return; }
    if (tab) { // Tab: reading order
      const ord = rs.slice().sort((a, b) => a.y - b.y || a.x - b.x), i = ord.indexOf(cur);
      this.f = ord[(i + (tab > 0 ? 1 : ord.length - 1)) % ord.length]; return;
    }
    const cx = cur.x + cur.w / 2, cy = cur.y + cur.h / 2;
    let best = null, bs = 1e9;
    for (const r of rs) {
      if (r === cur) continue;
      const x = r.x + r.w / 2, y = r.y + r.h / 2, ax = x - cx, ay = y - cy;
      const along = dx ? ax * dx : ay * dy, side = dx ? Math.abs(ay) : Math.abs(ax);
      if (along <= 2) continue;
      const sc = along + side * 2.2;
      if (sc < bs) { bs = sc; best = r; }
    }
    if (best) { this.f = best; Audio_.sfx('ui', .4); }
  },
  press() {
    const r = this.find(this.rects()); if (!r) return false;
    const x = r.x + r.w / 2, y = r.y + r.h / 2;
    Input.clicks.push({ sx: x, sy: y, x, y, used: false, dur: 0 });
    return true;
  },
};

const _kbKey = Input.key.bind(Input);
Input.key = function (e, down) {
  if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
  const k = (e.key || '').toLowerCase();
  if (down && ['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'tab', 'backspace'].includes(k) && e.preventDefault) e.preventDefault(); // no page scrolling
  if (KB.help && G.paused) { if (down) { KB.help = false; G.paused = false; Audio_.resume && Audio_.resume(); } return; }
  if (down && (k === 'h' || k === '?') && !(G.scene instanceof KeysScene) && G.scene && !G.scene.noHelp) {
    if (G.scene instanceof FightScene && !G.paused) { G.paused = true; KB.help = true; return; }
    if (!(G.scene && G.scene.keyEvent)) { G.go(new KeysScene(G.scene), { instant: true }); return; }
  }
  if (KB.menuOk()) {
    if (down) {
      const dir = { arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1], arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0] }[k];
      if (dir) { KB.on = true; KB.move(dir[0], dir[1]); return; }
      if (k === 'tab') { KB.on = true; KB.move(0, 0, e.shiftKey ? -1 : 1); return; }
      if (k === 'backspace') { if (G.paused) { G.paused = false; KB.help = false; } else UI.backPressed = true; return; }
      if ((k === 'enter' || k === ' ') && KB.on && KB.press()) { Audio_.unlock(); return; }
    }
  }
  if (down && k === 'escape' && G.paused) KB.help = false;
  return _kbKey(e, down);
};
// clicking with the mouse hides the highlight
const _kbDown = Input.down.bind(Input);
Input.down = function (e) { KB.on = false; return _kbDown(e); };
// a new screen starts fresh
const _kbSwitch = G._switch.bind(G);
G._switch = function (s) { KB.f = null; return _kbSwitch(s); };

// draw the highlight on top of everything
const _kbEnd = UI.end.bind(UI);
UI.end = function () {
  const ctx = G.ctx;
  if (G.paused && KB.help) KeysScene.prototype.drawList.call({ fight: true }, ctx, true);
  else if (KB.on && KB.menuOk()) {
    const r = KB.find(UI._r || []);
    if (r) {
      KB.f = r;
      const c = Math.sin(G.t * 8) > 0 ? '#ffffff' : '#f2c14e';
      ctx.fillStyle = c;
      ctx.fillRect(r.x - 2, r.y - 2, r.w + 4, 1); ctx.fillRect(r.x - 2, r.y + r.h + 1, r.w + 4, 1);
      ctx.fillRect(r.x - 2, r.y - 2, 1, r.h + 4); ctx.fillRect(r.x + r.w + 1, r.y - 2, 1, r.h + 4);
      Font.draw(ctx, '▶', r.x - 9, r.y + Math.floor(r.h / 2) - 4, c);
    }
  }
  return _kbEnd();
};
// when the pause screen is the key list, any key closes it
const _kbPauseDraw = PauseMenu.draw.bind(PauseMenu);
PauseMenu.draw = function (ctx) {
  if (KB.help) { if (UI.anyTap() || UI.backPressed) { KB.help = false; G.paused = false; Audio_.resume && Audio_.resume(); } return; }
  _kbPauseDraw(ctx);
  if (UI.btn(ctx, G.W / 2 - 60, 146, 120, 18, 'KEYS (H)', { color: '#24304a' })) KB.help = true;
};

// ---------------------------------------------------------------- the key list
class KeysScene {
  constructor(back) { this.back = back; this.noHelp = true; }
  update() {}
  drawList(ctx, overlay) {
    const W = G.W, H = G.H, s = G.safe;
    if (overlay) { ctx.fillStyle = 'rgba(5,6,10,.9)'; ctx.fillRect(0, 0, W, H); }
    Font.draw(ctx, 'KEYBOARD', W / 2, 8 + s.t, '#f2c14e', { align: 'center', scale: 2 });
    const L = [
      ['FIGHT', ''],
      ['MOVE', '← → OR A D'], ['DUCK / JUMP IN', '↓ ↑ OR S W'],
      ['PUNCH', 'J OR Z'], ['KICK', 'K OR X'], ['BLOCK', 'L OR C'], ['GRAB / TAKEDOWN', 'I OR V'],
      ['ELBOW / SUBMIT', 'U OR B'], ['FINISHER', 'F'], ['TAUNT', 'T'], ['PAUSE', 'ESC'],
    ], R = [
      ['MENUS', ''],
      ['PICK A BUTTON', 'ARROWS / TAB'], ['PRESS IT', 'ENTER OR SPACE'], ['GO BACK', 'ESC OR BACKSPACE'], ['THIS LIST', 'H'],
      ['AFTER A WIN', ''],
      ['RUN', '← →'], ['HOP ON THE CAGE', 'SPACE OR ↑'], ['EMOTES', '1 - 9'], ['DONE', 'ENTER'],
    ];
    const col = (list, x) => list.forEach(([a, b], i) => {
      const y = 32 + s.t + i * 12;
      if (!b) { Font.draw(ctx, a, x, y, '#7ad0ff'); return; }
      Font.draw(ctx, a, x, y, '#c9ccd6'); Font.draw(ctx, b, x + cw, y, '#ffffff', { align: 'right' });
    });
    const cw = Math.floor(W / 2 - 18 - Math.max(s.l, s.r));
    col(L, Math.max(s.l, s.r) + 8); col(R, W / 2 + 10);
    if (overlay) Font.draw(ctx, 'PRESS ANY KEY', W / 2, H - 16 - s.b, Math.sin(G.t * 5) > 0 ? '#f2c14e' : '#8a90a8', { align: 'center' });
  }
  draw(ctx) {
    ctx.fillStyle = '#0d1020'; ctx.fillRect(0, 0, G.W, G.H);
    this.drawList(ctx, false);
    if (UI.back(ctx) || UI.anyTap()) G.go(this.back && !(this.back instanceof KeysScene) ? this.back : new TitleScene(), { instant: true });
  }
}

// fight extras: T taunts, and the win celebration keys
const FPk = FightScene.prototype, _kbFightKey = FPk.keyEvent;
FPk.keyEvent = function (k, down) {
  const W = this.emoteWait;
  if (down && W && !W.done && W.w === this.p) {
    if (k === 'enter') { W.t = W.dur + 1; return; }
    if (/^[1-9]$/.test(k)) {
      const e = EMOTES.filter(m => Moves.owns(m.id))[+k - 1];
      if (e) { if (this.cel) { this.cel = null; this.p.dy = 0; this.p.drawFace = 0; this.p.x = clamp(this.p.x, FENCE_L, FENCE_R); } this.endEmote(this.p); this.startEmote(this.p, e.id, false); W.t = Math.min(W.t, W.dur - 2.6); }
      return;
    }
  } else if (down && W && !W.done && k === 'enter') { W.t = W.dur + 1; return; }
  if (down && k === 't' && this.canTaunt && this.canTaunt()) { this.doTaunt(); return; }
  return _kbFightKey.call(this, k, down);
};
// the fight screen is a menu again once the fight is over (results/pick screens use buttons)
FPk.kbMenu = function () { return this.phase === 'pick' || (this.phase === 'corner' && !(typeof OnlineFight !== 'undefined' && this instanceof OnlineFight)); };

// first time you use the keyboard: a hint
const _kbHint = Input.key;
Input.key = function (e, down) {
  if (down && !KB.hinted && !(document.activeElement && document.activeElement.tagName === 'INPUT')) { KB.hinted = true; G.toast('KEYBOARD: ARROWS + ENTER.  H = ALL KEYS', 3.5); }
  return _kbHint.call(this, e, down);
};
