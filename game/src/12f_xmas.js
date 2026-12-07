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

// ---------------------------------------------------------------- WINTER SQUARE (v1.25): a snowy town square at night
VENUES.xmas = { out: true, n: 'WINTER SQUARE' };
QUICK_MAPS.push(['xmas', 'WINTER SQ.']); NEW_MAPS.xmas = 1; Ladder.maps.push('xmas');
CROWD_SPR.caroler = function (r, t, h, k) {
  this.person(r, t, h, k, { shirt: ['#b81e2a', '#2f7d4f', '#2c5fae', '#7a4a2a', '#5a3a6a'][k % 5], pants: '#2a2a3a', hat: 'beanie', kid: k % 5 === 4 });
  const top = k % 5 === 4 ? -8 : -12; r(-3, top, 6, 1, ['#f4efe1', '#e8b923', '#c23b3b'][k % 3]); r(2, top, 1, 3, ['#f4efe1', '#e8b923', '#c23b3b'][k % 3]); // scarf
};
CROWDS.xmas = [['caroler', 12, 9], ['deer', 2, 14], ['dog', 1, 12]];
const _xmasLayer = BG.moreLayer;
BG.moreLayer = function (kind, W) {
  if (kind !== 'xmas') return _xmasLayer.call(this, kind, W);
  return this.layer('o_xmas', W + 80, 180, (c, w) => {
    Gfx.vgrad(c, 0, 0, w, 120, '#0a1030', '#2a3a6a', 10);
    const r = seeded(1225);
    for (let i = 0; i < 60; i++) { c.fillStyle = i % 5 ? '#c9d6f0' : '#ffffff'; c.fillRect(Math.floor(r() * w), Math.floor(r() * 60), 1, 1); }
    c.fillStyle = '#f4f0d8'; c.beginPath(); c.arc(Math.round(w * .12), 20, 8, 0, 7); c.fill(); c.fillStyle = '#0a1030'; c.beginPath(); c.arc(Math.round(w * .12) + 4, 18, 7, 0, 7); c.fill();
    // snowy hills + far rooftops
    Gfx.poly(c, [[0, 86], [w * .25, 74], [w * .55, 82], [w * .8, 70], [w, 80], [w, 112], [0, 112]], '#9aa8c8');
    for (let x = 0, i = 0; x < w; i++) { const bw = 18 + (i * 7) % 16, bh = 14 + (i * 5) % 14; c.fillStyle = ['#3a2a3a', '#2a2a40', '#3a3040'][i % 3]; c.fillRect(x, 100 - bh, bw, bh + 12); c.fillStyle = '#e9f0fa'; c.fillRect(x - 1, 100 - bh - 2, bw + 2, 3);
      for (let wy = 100 - bh + 4; wy < 104; wy += 7) for (let wx = x + 3; wx < x + bw - 3; wx += 6) { c.fillStyle = r() < .6 ? '#ffd27a' : '#1a1a2a'; c.fillRect(wx, wy, 3, 3); }
      x += bw + 2; }
    // shop fronts on the square, roofs heavy with snow, wreaths on the doors
    const cols = ['#8a3a2a', '#2f5a4a', '#6a4a7a', '#7a5a2a'];
    for (let i = 0, x = 6; x < w - 30; i++) {
      const sw = 40 + (i % 2) * 8, sh = 26, top = 124 - sh;
      c.fillStyle = cols[i % 4]; c.fillRect(x, top, sw, sh); c.fillStyle = shade(cols[i % 4], -.3); c.fillRect(x, top, sw, 2);
      c.fillStyle = '#f4f8ff'; c.fillRect(x - 2, top - 3, sw + 4, 4); for (let k = 0; k < sw; k += 5) c.fillRect(x + k, top + 1, 2, 1 + (k * 3) % 3);
      c.fillStyle = '#ffd27a'; c.fillRect(x + 4, top + 8, 12, 9); c.fillStyle = '#c8901a'; c.fillRect(x + 9, top + 8, 1, 9); c.fillRect(x + 4, top + 12, 12, 1);
      c.fillStyle = '#3a2214'; c.fillRect(x + sw - 14, top + 9, 9, 15);
      c.fillStyle = '#2f7d4f'; c.beginPath(); c.arc(x + sw - 9.5, top + 14, 3, 0, 7); c.fill(); c.fillStyle = '#3a2214'; c.fillRect(x + sw - 10, top + 13, 1, 2); c.fillStyle = '#d8202a'; c.fillRect(x + sw - 10, top + 16, 2, 1);
      x += sw + 18 + (i % 3) * 6;
    }
    // the big tree in the middle of the square
    const tx = Math.round(w / 2);
    c.fillStyle = '#4a2a1a'; c.fillRect(tx - 3, 112, 6, 10);
    for (let k = 0; k < 5; k++) { const y = 30 + k * 16, hw = 8 + k * 7; Gfx.poly(c, [[tx, y - 6], [tx - hw, y + 18], [tx + hw, y + 18]], k % 2 ? '#1e5a32' : '#24683a'); c.fillStyle = '#e9f0fa'; c.fillRect(tx - hw + 2, y + 17, hw * 2 - 4, 1); }
    for (let i = 0; i < 26; i++) { const k = r(), y = 34 + Math.floor(k * 78), hw = 6 + (y - 30) * .45; c.fillStyle = ['#d8202a', '#e8b923', '#2c8ad8', '#c9d6e6'][i % 4]; c.fillRect(Math.round(tx + (r() * 2 - 1) * hw * .8), y, 2, 2); }
    // presents under it
    for (const [ox, cw, ch, col] of [[-16, 8, 6, '#c23b3b'], [-7, 6, 5, '#2c5fae'], [6, 9, 7, '#2f7d4f'], [16, 6, 4, '#e8b923']]) { c.fillStyle = col; c.fillRect(tx + ox, 122 - ch, cw, ch); c.fillStyle = '#f4efe1'; c.fillRect(tx + ox + Math.floor(cw / 2), 122 - ch, 1, ch); c.fillRect(tx + ox, 122 - ch + 2, cw, 1); }
    Gfx.vgrad(c, 0, 122, w, 14, '#e9f0fa', '#b8c6dc', 3);
  });
};
const _xmasMore = BG.more;
BG.more = function (ctx, camX, t, kind, worldW, px) {
  if (kind !== 'xmas') return _xmasMore.apply(this, arguments);
  const W = G.W, fy = 140;
  ctx.drawImage(this.moreLayer(kind, W), px, 0);
  const tx = px + Math.round((W + 80) / 2);
  // twinkling tree lights + the star on top
  for (let i = 0; i < 30; i++) { const k = i / 30, y = 36 + Math.round(k * 74), hw = 6 + (y - 30) * .45, x = Math.round(tx + Math.sin(i * 2.4) * hw * .85); const on = (Math.floor(t * 3) + i) % 3; if (on) Gfx.rect(ctx, x, y, 1, 1, ['#ff4a4a', '#ffe27a', '#5ac8ff', '#5ac85a'][i % 4]); }
  const sp = Math.sin(t * 4) > 0; Gfx.poly(ctx, [[tx, 15], [tx + 2, 21], [tx + 7, 21], [tx + 3, 25], [tx + 5, 31], [tx, 27], [tx - 5, 31], [tx - 3, 25], [tx - 7, 21], [tx - 2, 21]], sp ? '#ffe27a' : '#f2c14e');
  if (sp) { ctx.globalAlpha = .25; Gfx.circle(ctx, tx, 23, 10, '#ffe27a'); ctx.globalAlpha = 1; }
  // light strings across the square
  for (let row = 0; row < 2; row++) for (let x = -6, i = 0; x < W + 6; x += 9, i++) { const sag = Math.sin((x + 6) / (W + 12) * Math.PI) * 8, y = Math.round(10 + row * 12 + sag); Gfx.rect(ctx, x, y - 1, 9, 1, '#1a2a1a'); if ((Math.floor(t * 2) + i + row) % 3) Gfx.rect(ctx, x + 4, y, 2, 2, ['#ff4a4a', '#ffe27a', '#5ac8ff', '#5ac85a'][(i + row) % 4]); }
  // snowy floor with footprints
  Gfx.vgrad(ctx, 0, fy - 8, W, 48, '#dfe8f4', '#a8b8d0', 6);
  for (let i = 0; i < 40; i++) { const x = Math.round((i * 31) % worldW - camX); if (x > -2 && x < W) Gfx.rect(ctx, x, fy - 4 + (i * 13) % 30, 2, 1, '#b8c6dc'); }
  // it always snows here
  ctx.fillStyle = 'rgba(240,246,255,.9)';
  for (let i = 0; i < 60; i++) { const x = ((i * 67.3 + Math.sin(t + i) * 4 + t * 4) % W + W) % W, y = (t * (10 + i % 5 * 4) + i * 29) % 140; ctx.fillRect(Math.round(x), Math.round(y), i % 6 ? 1 : 2, i % 6 ? 1 : 2); }
  return true;
};
const _xmasFront = BG.moreFront;
BG.moreFront = function (ctx, kind, bx) {
  if (kind !== 'xmas') return _xmasFront.apply(this, arguments);
  // a snowman by the fence
  Gfx.circle(ctx, bx + 10, 144, 8, '#f4f8ff'); Gfx.circle(ctx, bx + 10, 131, 6, '#f4f8ff'); Gfx.circle(ctx, bx + 10, 121, 4, '#f4f8ff');
  Gfx.rect(ctx, bx + 7, 116, 7, 2, '#1a1a22'); Gfx.rect(ctx, bx + 8, 112, 5, 4, '#1a1a22'); Gfx.rect(ctx, bx + 8, 120, 1, 1, '#1a1a22'); Gfx.rect(ctx, bx + 11, 120, 1, 1, '#1a1a22');
  Gfx.rect(ctx, bx + 12, 122, 3, 1, '#ff8a2a'); Gfx.rect(ctx, bx + 6, 125, 9, 2, '#d8202a'); Gfx.rect(ctx, bx + 12, 126, 2, 4, '#d8202a');
  for (const y of [129, 133, 141]) Gfx.rect(ctx, bx + 10, y, 1, 1, '#1a1a22');
  return true;
};
