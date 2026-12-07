// ------------------------------------------------------------------ CHRISTMAS (v1.19): all of December
const XMAS = () => new Date().getMonth() === 11;
FUN.hat.push({ id: 'santa', n: 'Santa Hat', d: 'Ho ho ho. Fight like it is the 25th.', coins: 25 });
const _funHead = FunArt.head;
FunArt.head = function (ctx, look, hp, r, sc, L, col, polyH, pix, opt) {
  _funHead.apply(this, arguments);
  if (look.funHat !== 'santa') return;
  const base = r * .45 + .5;
  polyH([[-r - 1, base + 1.5], [r + .8, base + 1.5], [r * .5, r + 6], [-r * .2, r + 8]], '#d8202a');
  polyH([[-r - 1.4, base - .8], [r + 1.2, base - .8], [r + 1.2, base + 1.8], [-r - 1.4, base + 1.8]], '#f4efe1');
  pix(-r * .5, r + 8.5, '#f4efe1'); pix(-r * .5 - 1, r + 8, '#f4efe1'); pix(-r * .5 + 1, r + 8, '#f4efe1');
};
// title: falling snow, a banner and one free gift a day
const _xmasTitle = TitleScene.prototype.draw;
TitleScene.prototype.draw = function (ctx) {
  _xmasTitle.call(this, ctx);
  if (!XMAS() || G.scene !== this) return;
  const W = G.W, H = G.H, t = G.t;
  for (let i = 0; i < 70; i++) { const x = (i * 97 + Math.sin(t + i) * 6 + t * 6) % W, y = (i * 53 + t * (14 + i % 5 * 5)) % H; Gfx.rect(ctx, Math.round(x), Math.round(y), i % 7 ? 1 : 2, i % 7 ? 1 : 2, '#ffffff'); }
  // twinkling string of lights along the top edge
  for (let x = 4, i = 0; x < W; x += 12, i++) { const y = 1 + Math.round(Math.sin(x * .09) * 2) + 2; Gfx.rect(ctx, x, y - 2, 4, 1, '#2f5a3a'); const on = (Math.floor(t * 2.5) + i) % 3; Gfx.rect(ctx, x + 1, y, 2, 3, on ? ['#ff4a4a', '#ffe27a', '#5ac8ff', '#5ac85a'][i % 4] : '#3a3040'); }
  const lab = 'MERRY CHRISTMAS', fl = Math.floor(t * 3) % 2;
  Font.draw(ctx, lab, W / 2, 8 + G.safe.t, fl ? '#ff5a5a' : '#5ac85a', { align: 'center', outline: OUTL });
  const now = new Date(), d = 25 - now.getDate();
  const cd = d > 1 ? d + ' DAYS TO CHRISTMAS' : d === 1 ? 'CHRISTMAS EVE!' : d === 0 ? 'IT IS CHRISTMAS!' : 'HAPPY HOLIDAYS';
  Font.draw(ctx, cd, 4 + G.safe.l, H - 10 - G.safe.b, '#f4efe1', { outline: OUTL });
  const S = Game.S, day = new Date().toDateString();
  if (S.xmasDay !== day) {
    const bx = W / 2 - 34, by = H - 18 - G.safe.b;
    Gfx.rect(ctx, bx - 1, by - 1, 70, 16, OUTL); Gfx.rect(ctx, bx, by, 68, 14, '#a01a22'); Gfx.rect(ctx, bx + 30, by, 6, 14, '#2f9d4f');
    Font.draw(ctx, 'OPEN GIFT', W / 2, by + 3, '#ffffff', { align: 'center', outline: OUTL });
    if (UI.clicked(bx, by, 68, 14)) {
      S.xmasDay = day; Game.addCoins(25);
      if (!Game.ownsFun('hat', 'santa')) { Game.giveFun('hat', 'santa'); G.toast('GIFT: a Santa Hat + 25 coins! Wear it in the SHOP.', 4); }
      else if (!Game.ownsFun('suit', 'sweater')) { Game.giveFun('suit', 'sweater'); G.toast('GIFT: a Holiday Sweater + 25 coins! Wear it in the SHOP.', 4); }
      else G.toast('GIFT: 25 coins! Come back tomorrow for another.', 3);
      Audio_.sfx('chime'); Game.saveAll();
    }
  }
};
// December: half of all random weather rolls come up snow
const _xmasRoll = BG.rollWeather;
BG.rollWeather = function (seed) { const r = _xmasRoll.apply(this, arguments); if (XMAS() && seed === undefined && Math.random() < .5) this.weather = 'snow'; return r; };
// SNOW works on every map: indoor arenas get snow drifting down over the whole fight, and a dusting on the mat
const _xmasFightDraw = FightScene.prototype.draw;
FightScene.prototype.draw = function (ctx) {
  _xmasFightDraw.call(this, ctx);
  if (BG.weather !== 'snow' || this.phase === 'corner' || (VENUES[this.venue] && VENUES[this.venue].out)) return;
  const W = G.W, t = G.t, cam = Math.round(this.camX || 0);
  for (let x = -(cam % 6); x < W; x += 6) Gfx.rect(ctx, x, FLOOR_Y + 1 + ((x + cam) * 7 % 3), 4, 1, 'rgba(236,242,252,.55)');
  BG.rainDraw(ctx, 0, 0, W, FLOOR_Y, t, .8);
};
// the ugly Christmas sweater (suit)
FUN.suit.push({ id: 'sweater', n: 'Holiday Sweater', d: 'Itchy, festive, and somehow intimidating.', coins: 60 });
const _xmasSleeve = FunArt.sleeve;
FunArt.sleeve = function (look) { return look.funSuit === 'sweater' ? '#b81e2a' : _xmasSleeve.call(this, look); };
const _xmasTorso = FunArt.torso;
FunArt.torso = function (ctx, g) {
  _xmasTorso.call(this, ctx, g);
  if (g.look.funSuit !== 'sweater') return;
  const { H, N, u, f, add, polyL, pix, tP, B } = g, cw = B.cw;
  polyL(tP, '#b81e2a');
  for (let k = 0; k < 4; k++) { const x = -cw / 2 + 1 + k * (cw - 2) / 3; pix(add(add(N, u, -7 - (k % 2) * 2), f, x), '#2f9d4f'); pix(add(add(N, u, -8), f, x + .8), '#2f9d4f'); }
  for (const [a, b] of [[-11, -1], [-13, 2], [-4, 1.5], [-15, -2.5]]) pix(add(add(N, u, a), f, b), '#f4efe1');
  pix(add(add(H, u, 2), f, 0), '#2f9d4f'); pix(add(add(H, u, 2), f, 1.5), '#2f9d4f'); pix(add(add(H, u, 2), f, -1.5), '#2f9d4f');
  pix(add(add(N, u, -10), f, 0), '#ffe27a'); // a little gold star
};
