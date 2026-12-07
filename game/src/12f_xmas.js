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
  const lab = 'MERRY CHRISTMAS', fl = Math.floor(t * 3) % 2;
  Font.draw(ctx, lab, W / 2, 3 + G.safe.t, fl ? '#ff5a5a' : '#5ac85a', { align: 'center', outline: OUTL });
  const S = Game.S, day = new Date().toDateString();
  if (S.xmasDay !== day) {
    const bx = W / 2 - 34, by = H - 18 - G.safe.b;
    Gfx.rect(ctx, bx - 1, by - 1, 70, 16, OUTL); Gfx.rect(ctx, bx, by, 68, 14, '#a01a22'); Gfx.rect(ctx, bx + 30, by, 6, 14, '#2f9d4f');
    Font.draw(ctx, 'OPEN GIFT', W / 2, by + 3, '#ffffff', { align: 'center', outline: OUTL });
    if (UI.clicked(bx, by, 68, 14)) {
      S.xmasDay = day; Game.addCoins(25);
      if (!Game.ownsFun('hat', 'santa')) { Game.giveFun('hat', 'santa'); G.toast('GIFT: a Santa Hat + 25 coins! Wear it in the SHOP.', 4); }
      else G.toast('GIFT: 25 coins! Come back tomorrow for another.', 3);
      Audio_.sfx('chime'); Game.saveAll();
    }
  }
};
