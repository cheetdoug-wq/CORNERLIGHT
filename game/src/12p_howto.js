// ---------------------------------------------------------------- HOW TO PLAY (v1.36)
// An optional tutorial: what every button does, with a fighter showing each move,
// the touch button and the keyboard key. It is offered (never forced) when you sit on
// the home screen for a while or come back after a few days away. Always under
// HOW TO PLAY on the home screen.

const HT_BTN = { strike: ['STRIKE', '#c23b3b'], kick: ['KICK', '#2c5fae'], guard: ['GUARD', '#2f9d4f'], grapple: ['CLOSE IN', '#8a5a2a'], elbow: ['ELBOW', '#7a3aa8'], fin: ['FINISH', '#c8901a'], taunt: ['TAUNT', '#5a2a6a'], tag: ['TAG', '#1e4a7a'], hop: ['HOP', '#7a4a10'], pad: ['PAD', '#24304a'] };
const HT_PAGES = [
  { t: 'MOVING', btns: ['pad'], keys: '← →  OR  A D', lines: ['Drag the round pad left and right to move.', 'Push up to step in close, down to duck.'],
    demo: t => ({ pose: walkPose(POSE.guard, t * 3, 1, t), dx: Math.sin(t * 1.2) * 30, face: Math.cos(t * 1.2) >= 0 ? 1 : -1 }) },
  { t: 'PUNCH + KICK', btns: ['strike', 'kick'], keys: 'J = PUNCH    K = KICK', lines: ['Tap STRIKE to punch, KICK to kick.', 'Hold the button and let go for a HEAVY hit.', 'Heavy hits are slow, so throw them when they miss.'],
    demo: t => { const k = Math.floor(t * 1.4) % 4; return { pose: [POSE.jab, POSE.guard, POSE.heavy, POSE.kick][k] }; } },
  { t: 'BLOCKING', btns: ['guard'], keys: 'L = BLOCK', lines: ['Hold GUARD to block.', 'Tap it just as they swing to PARRY.', 'A parry opens them up for a free counter.'],
    demo: t => ({ pose: Math.floor(t * 1.2) % 2 ? POSE.parry : POSE.block }) },
  { t: 'TAKEDOWNS', btns: ['grapple', 'elbow'], keys: 'I = CLOSE IN    U = ELBOW / SUBMIT', lines: ['CLOSE IN shoots for a takedown.', 'On the ground: STRIKE and KICK to hit,', 'ELBOW to try a submission. Tap fast to escape one.'],
    demo: t => ({ pose: Math.floor(t * 1.1) % 2 ? POSE.gTopPunch : POSE.shoot, dy: 0 }) },
  { t: 'FINISHERS', btns: ['fin'], keys: 'F = FINISH', lines: ['Hurt them low enough and FINISH shows up.', 'Pick your finisher before the fight starts.', 'Land it to end the fight in style.'],
    demo: t => ({ pose: [POSE.spinWind, POSE.spinKick, POSE.uppercut, POSE.guard][Math.floor(t * 2) % 4] }) },
  { t: 'TAUNT + TAG', btns: ['taunt', 'tag'], keys: 'T = TAUNT    G = TAG', lines: ['TAUNT: show off. If they do not hit you,', 'you get some stamina back.', 'TAG (Tag Team only) swaps in your partner.'],
    demo: t => ({ pose: POSE.wave ? P({ gFy: 48 + Math.sin(t * 8) * 6 }, POSE.wave) : POSE.win_arms }) },
  { t: 'AFTER YOU WIN', btns: ['pad', 'hop'], keys: '← →  RUN    SPACE  HOP    1-9  EMOTES    ENTER  DONE', lines: ['Run with < > and HOP near the cage to climb it.', 'Tap an emote to show off.', 'Tap DONE when you are finished celebrating.'],
    demo: t => { const k = (t * .7) % 2; return { pose: k < 1 ? walkPose(POSE.stand, t * 4, 1, t) : POSE.win_arms, dx: k < 1 ? -20 + k * 40 : 20, dy: k > 1 ? Math.abs(Math.sin(t * 5)) * 8 : 0 }; } },
  { t: 'WHERE TO GO', btns: [], keys: 'ARROWS + ENTER IN ANY MENU,  H = ALL KEYS', lines: ['CAREER: the story.   QUICK FIGHT: pick anyone.', 'FIGHT NIGHT: tag team, title belts, grudges.', 'SHOP: outfits for coins.  MY GYM: spend cash.', 'DAILY: a new challenge every day.'],
    demo: t => ({ pose: P({ hy: 27 + Math.sin(t * 3) * .5 }, POSE.guard) }) },
];

class HowToScene {
  constructor(back, page) { this.back = back || (() => G.go(new TitleScene())); this.i = page || 0; this.t = 0; }
  enter() { Game.S.tutSeen = Date.now(); Game.saveAll(); }
  update(dt) { this.t += dt; }
  drawBtn(ctx, k, x, y) {
    const [lab, col] = HT_BTN[k];
    if (k === 'pad') { Gfx.circle(ctx, x, y, 15, '#05060a'); Gfx.circle(ctx, x, y, 14, '#24304a'); Gfx.circle(ctx, x + Math.round(Math.sin(this.t * 2) * 6), y, 7, '#5a6aa8'); return; }
    const w = Math.max(30, Font.width(lab) + 10), on = Math.sin(this.t * 4) > .5;
    if (['strike', 'kick', 'guard', 'grapple', 'elbow'].includes(k)) { Gfx.circle(ctx, x, y, 15, '#05060a'); Gfx.circle(ctx, x, y, 14, on ? shade(col, .3) : col); Font.draw(ctx, lab, x, y - 4, '#ffffff', { align: 'center', outline: OUTL }); }
    else { Gfx.rect(ctx, x - w / 2 - 1, y - 9, w + 2, 18, OUTL); Gfx.rect(ctx, x - w / 2, y - 8, w, 16, on ? shade(col, .3) : col); Font.draw(ctx, lab, x, y - 4, '#ffffff', { align: 'center' }); }
  }
  draw(ctx) {
    const W = G.W, H = G.H, s = G.safe, Pg = HT_PAGES[this.i], n = HT_PAGES.length, t = this.t;
    Gfx.vgrad(ctx, 0, 0, W, H, '#0d1020', '#1a1430', 8);
    UI.title(ctx, 'HOW TO PLAY  ' + (this.i + 1) + '/' + n, 8);
    Font.draw(ctx, Pg.t, W / 2, 24 + s.t, '#ffe27a', { align: 'center', scale: 2, outline: OUTL });
    // left: a fighter doing it on a little mat
    const mx = Math.round(W * .26), my = H - 46 - s.b;
    Gfx.rect(ctx, mx - 60, my, 120, 6, '#2e2440'); Gfx.rect(ctx, mx - 60, my, 120, 1, '#4a3e60');
    const d = Pg.demo(t), L = Game.look();
    drawFighter(ctx, L, d.pose || POSE.guard, Math.round(mx + (d.dx || 0)), my - (d.dy || 0), d.face || 1, { scale: 1.3 });
    // right: what it says, the touch buttons, the keyboard key
    const tx = Math.round(W * .44), cw = W - tx - 10 - s.r;
    const body = Font.wrap(Pg.lines.join(' '), cw);
    body.forEach((l, i) => Font.draw(ctx, l, tx, 44 + s.t + i * 10, '#f4efe1'));
    let by = 44 + s.t + body.length * 10 + 4;
    if (Pg.btns.length) { by += 14; Font.draw(ctx, 'TOUCH:', tx, by - 4, '#5c6378'); Pg.btns.forEach((k, i) => this.drawBtn(ctx, k, tx + 60 + i * 40, by)); by += 19; }
    const kl = Font.wrap('KEYBOARD:  ' + Pg.keys, cw - 6);
    Gfx.rect(ctx, tx - 2, by - 2, cw, kl.length * 10 + 4, '#141826');
    kl.forEach((l, i) => Font.draw(ctx, l, tx + 2, by + 1 + i * 10, '#9fd3ff'));
    // page dots + buttons
    for (let k = 0; k < n; k++) Gfx.rect(ctx, W / 2 - n * 4 + k * 8, H - 30 - s.b, 5, 5, k === this.i ? '#f2c14e' : '#3a3e58');
    const y = H - 22 - s.b;
    if (this.i > 0 && UI.btn(ctx, W / 2 - 128, y, 70, 18, '< BACK', { color: '#24304a' })) { this.i--; this.t = 0; }
    if (this.i < n - 1) { if (UI.btn(ctx, W / 2 + 58, y, 70, 18, 'NEXT >', { color: '#7a2a28' })) { this.i++; this.t = 0; } }
    else if (UI.btn(ctx, W / 2 + 40, y, 88, 18, 'PRACTICE ▶', { color: '#7a2a28' })) HowToScene.practice(this.back);
    if (UI.btn(ctx, W / 2 - 44, y, 88, 18, this.i < n - 1 ? 'SKIP' : 'DONE', { color: '#1a1f30' }) || UI.back(ctx)) this.back();
  }
  // a calm fight against a dummy that never hits back
  static practice(back) {
    BG.weather = 'clear';
    const look = Object.assign({}, Game.look(), { style: Game.S.quick.style });
    G.go(new FightScene({ mode: 'quick', rival: 'spar', venue: 'gym', playerLook: look, playerStyle: look.style, playerStats: { str: 2, kick: 2, wres: 2, cardio: 2 }, rounds: 1, roundLen: 90, skipIntro: true, noWalkout: true, cornerName: 'ada', allowRematch: false,
      sandbox: { infP: true, infO: false, cpu: 'dummy', noTimer: true }, onEnd: () => G.go(new HowToScene(back, HT_PAGES.length - 1)) }));
  }
}

// ---------------------------------------------------------------- offering it (never forcing it)
const HT = { last: 0, offered: false, show: false, why: '' };
const _htDown = Input.down.bind(Input);
Input.down = function (e) { HT.last = G.t; return _htDown(e); };
const _htKey = Input.key;
Input.key = function (e, down) { HT.last = G.t; return _htKey.call(this, e, down); };
const _htTitle = TitleScene.prototype.draw;
TitleScene.prototype.draw = function (ctx) {
  const S = Game.S;
  if (!this.htInit) { // first look at the home screen: were they away a while?
    this.htInit = true; if (!HT.last) HT.last = G.t;
    const prev = S.lastSeen || 0; S.lastSeen = Date.now(); Game.saveAll();
    if (!HT.offered && !S.tutNever && prev && Date.now() - prev > 3 * 864e5) { HT.show = true; HT.offered = true; HT.why = 'WELCOME BACK!'; }
  }
  if (!HT.offered && !S.tutNever && G.scene === this && G.t - HT.last > 20) { HT.show = true; HT.offered = true; HT.why = 'NEED A HAND?'; }
  if (!HT.show || G.scene !== this) return _htTitle.call(this, ctx);
  // the offer sits on top, so the menu underneath doesn't take the tap
  const held = Input.clicks.splice(0);
  _htTitle.call(this, ctx);
  Input.clicks.push(...held);
  const W = G.W, H = G.H, w = 250, h = 70, x = Math.round(W / 2 - w / 2), y = Math.round(H / 2 - h / 2 + 10);
  ctx.fillStyle = 'rgba(5,6,10,.6)'; ctx.fillRect(0, 0, W, H);
  UI.panel(ctx, x, y, w, h, '#141826', '#f2c14e');
  Font.draw(ctx, HT.why, W / 2, y + 6, '#ffe27a', { align: 'center' });
  Font.draw(ctx, 'Want a quick look at what every button does?', W / 2, y + 19, '#f4efe1', { align: 'center' });
  if (UI.btn(ctx, x + 8, y + h - 26, 80, 18, 'SHOW ME', { color: '#7a2a28' })) { HT.show = false; G.go(new HowToScene()); }
  if (UI.btn(ctx, x + 94, y + h - 26, 68, 18, 'NOT NOW', { color: '#24304a' })) { HT.show = false; }
  if (UI.btn(ctx, x + 168, y + h - 26, 74, 18, 'NEVER ASK', { color: '#1a1f30' })) { HT.show = false; S.tutNever = true; Game.saveAll(); }
};
