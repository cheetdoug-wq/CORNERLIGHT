// ---------------------------------------------------------------------------
// v1.16: coins, the costume shop, the prize machine, weekly special events,
// your profile, and a sneak peek at online versus. All sprites drawn in code.
// ---------------------------------------------------------------------------

// ------------------------------------------------------------------ 8-bit sprites
const Spr = {
  coin(ctx, x, y, big) {
    const s = big ? 2 : 1;
    Gfx.rect(ctx, x + s, y, 5 * s, 7 * s, '#8a5a10'); Gfx.rect(ctx, x, y + s, 7 * s, 5 * s, '#8a5a10');
    Gfx.rect(ctx, x + s, y + s, 5 * s, 5 * s, '#f2c14e'); Gfx.rect(ctx, x + 2 * s, y + s, 3 * s, s, '#ffe9a0');
    Gfx.rect(ctx, x + 3 * s, y + 2 * s, s, 3 * s, '#c8901a');
  },
  cash(ctx, x, y) {
    Gfx.rect(ctx, x, y + 1, 10, 6, '#1e5a2a'); Gfx.rect(ctx, x + 1, y + 2, 8, 4, '#5ac86a'); Gfx.rect(ctx, x + 4, y + 3, 2, 2, '#1e5a2a');
  },
  ticket(ctx, x, y) {
    Gfx.rect(ctx, x, y, 11, 7, '#c22a6a'); Gfx.rect(ctx, x + 1, y + 1, 9, 5, '#ff7ab8'); Gfx.rect(ctx, x + 4, y + 1, 1, 5, '#c22a6a');
    Gfx.px(ctx, x + 7, y + 3, '#ffe27a');
  },
  // menu icons, 20x16
  shop(ctx, x, y, t) {
    Gfx.rect(ctx, x + 2, y + 6, 16, 10, '#8a5a3a'); Gfx.rect(ctx, x + 3, y + 7, 14, 8, '#c9a06a');
    for (let i = 0; i < 5; i++) Gfx.rect(ctx, x + i * 4, y + 2, 4, 4, i % 2 ? '#f4efe1' : '#e8302a');
    for (let i = 0; i < 5; i++) Gfx.rect(ctx, x + i * 4 + 1, y + 6, 2, 1, i % 2 ? '#f4efe1' : '#e8302a');
    Gfx.rect(ctx, x + 4, y + 9, 5, 7, '#5a3a22'); Gfx.rect(ctx, x + 11, y + 9, 5, 4, '#9fd3ff'); Gfx.px(ctx, x + 12, y + 10, '#ffffff');
    Gfx.rect(ctx, x + 7, y, 6, 2, '#f2c14e');
  },
  gacha(ctx, x, y, t) {
    Gfx.circle(ctx, x + 10, y + 6, 6, '#14141c'); Gfx.circle(ctx, x + 10, y + 6, 5, '#bfe4ff');
    const c = ['#ff5ab0', '#5ae0ff', '#ffe27a', '#7aff8a'];
    for (let i = 0; i < 4; i++) Gfx.circle(ctx, x + 7 + (i % 2) * 5, y + 4 + (i >> 1) * 4 + (Math.sin(t * 6 + i) > .7 ? -1 : 0), 1.6, c[i]);
    Gfx.rect(ctx, x + 4, y + 10, 12, 6, '#e8302a'); Gfx.rect(ctx, x + 4, y + 10, 12, 1, '#ff7a6a');
    Gfx.rect(ctx, x + 8, y + 12, 4, 3, '#14141c'); Gfx.rect(ctx, x + 15, y + 11, 3, 2, '#c9c2b2');
  },
  star(ctx, x, y, t) {
    const c = Math.sin(t * 5) > 0 ? '#ffe27a' : '#f2a020';
    Gfx.poly(ctx, [[x + 10, y], [x + 13, y + 6], [x + 20, y + 6], [x + 14, y + 10], [x + 16, y + 16], [x + 10, y + 12], [x + 4, y + 16], [x + 6, y + 10], [x, y + 6], [x + 7, y + 6]], '#7a4a10');
    Gfx.poly(ctx, [[x + 10, y + 2], [x + 12, y + 7], [x + 17, y + 7], [x + 13, y + 10], [x + 14, y + 14], [x + 10, y + 11], [x + 6, y + 14], [x + 7, y + 10], [x + 3, y + 7], [x + 8, y + 7]], c);
    Gfx.rect(ctx, x + 9, y + 5, 2, 4, '#7a4a10'); Gfx.rect(ctx, x + 9, y + 10, 2, 1, '#7a4a10');
  },
  card(ctx, x, y) {
    Gfx.rect(ctx, x + 1, y + 2, 18, 13, '#14141c'); Gfx.rect(ctx, x + 2, y + 3, 16, 11, '#3a5aa0');
    Gfx.rect(ctx, x + 3, y + 5, 6, 7, '#ecbd96'); Gfx.rect(ctx, x + 3, y + 4, 6, 2, '#4b2f22'); Gfx.rect(ctx, x + 3, y + 10, 6, 2, '#c23b3b');
    Gfx.rect(ctx, x + 10, y + 5, 7, 1, '#f4efe1'); Gfx.rect(ctx, x + 10, y + 8, 5, 1, '#9fb8e0'); Gfx.rect(ctx, x + 10, y + 11, 6, 1, '#f2c14e');
  },
  globe(ctx, x, y, t) {
    Gfx.circle(ctx, x + 10, y + 8, 8, '#14141c'); Gfx.circle(ctx, x + 10, y + 8, 7, '#2a6ad8');
    const o = Math.floor(t * 4) % 14;
    for (const [lx, ly, w] of [[2, 4, 4], [6, 8, 5], [1, 10, 3], [9, 3, 3]]) { const xx = (lx + o) % 14; if (xx + w < 15) Gfx.rect(ctx, x + 3 + xx, y + ly, w, 2, '#4ac860'); }
    Gfx.rect(ctx, x + 6, y + 2, 2, 1, '#9fd3ff');
    if (Math.sin(t * 4) > 0) { Gfx.rect(ctx, x + 16, y, 4, 1, '#ffe27a'); Gfx.rect(ctx, x + 17, y - 1, 2, 3, '#ffe27a'); }
  },
  badge(ctx, x, y, rank) {
    const cols = ['#8a6a4a', '#9aa0aa', '#e8c060', '#5ae0ff', '#c87aff', '#ff5a5a', '#ffe27a'], c = cols[Math.min(rank, cols.length - 1)];
    Gfx.poly(ctx, [[x, y], [x + 14, y], [x + 14, y + 10], [x + 7, y + 16], [x, y + 10]], '#14141c');
    Gfx.poly(ctx, [[x + 1, y + 1], [x + 13, y + 1], [x + 13, y + 10], [x + 7, y + 15], [x + 1, y + 10]], c);
    for (let i = 0; i <= Math.min(rank, 4); i++) Gfx.px(ctx, x + 3 + i * 2, y + 5, '#14141c');
    Gfx.rect(ctx, x + 2, y + 1, 10, 1, 'rgba(255,255,255,.5)');
  },
};

// one cached small render of any outfit piece, for shop tiles and prizes
const FunIcon = {
  cache: {},
  get(cat, id, big) {
    const key = cat + id + (big ? 'B' : '');
    if (this.cache[key]) return this.cache[key];
    const look = Object.assign(defaultLook({ skin: 2, hair: 'crop', gloves: 'classic', robe: 'none' }), { funHat: 'none', funFace: 'none', funSuit: 'none' });
    look[FUN_KEY[cat]] = id;
    // drawn at 1x, then blown up with whole-number pixels so it stays crisp 8-bit
    const [tmp, tc] = makeCanvas(120, 100);
    const r = drawFighter(tc, look, cat === 'suit' ? POSE.win_arms : POSE.stand, 60, 94, 1, { shadow: false });
    let cw, ch, cx, cy, k;
    if (cat === 'suit') { cw = big ? 34 : 30; ch = big ? 48 : 30; k = big ? 2 : 1; const mx = (r.head[0] + r.hip[0]) / 2, my = (r.head[1] + r.hip[1]) / 2 + (big ? 3 : 0); cx = Math.round(mx - cw / 2) - (id === 'cape' || id === 'dino' ? 2 : 0); cy = Math.round(my - ch / 2); }
    else { cw = big ? 20 : 15; ch = big ? 20 : 15; k = big ? 4 : 2; cx = Math.round(r.head[0] - cw / 2 + 1); cy = Math.round(r.head[1] - ch * .66); }
    const c = makeCanvas(cw * k, ch * k); c[1].imageSmoothingEnabled = false; c[1].drawImage(tmp, cx, cy, cw, ch, 0, 0, cw * k, ch * k);
    const cv = c[0];
    return this.cache[key] = cv;
  },
};

// ------------------------------------------------------------------ coins + profile stats
Object.assign(Game, {
  coins() { return this.S.coins || 0; },
  addCoins(n) { this.S.coins = Math.max(0, (this.S.coins || 0) + n); this.saveAll(); },
  spendCoins(n) {
    if (this.coins() < n) { Audio_.sfx('bad'); G.toast('Not enough coins. Win fights and events to earn more.', 2.5); return false; }
    this.S.coins -= n; Audio_.sfx('coin'); this.saveAll(); return true;
  },
  ownsFun(cat, id) { const it = FUN[cat].find(o => o.id === id); return !it || (!it.coins && !it.cash && !it.prize) || !!(this.S.fun || {})[cat + ':' + id] || !!this.S.maxed; },
  giveFun(cat, id) { this.S.fun = this.S.fun || {}; this.S.fun[cat + ':' + id] = true; this.saveAll(); },
  prof() {
    if (!this.S.prof) { const c = this.S.career || {}; this.S.prof = { fights: (c.wins || 0) + (c.losses || 0), wins: c.wins || 0, losses: c.losses || 0, ko: 0, sub: 0, streak: 0, best: 0, spins: 0 }; }
    return this.S.prof;
  },
  rank() {
    const P = this.prof(), T = Object.keys(this.S.trophies || {}).length, L = (this.S.ladder || {}).best || 0;
    const xp = P.wins * 10 + P.ko * 3 + P.sub * 3 + T * 15 + L * 5 + Math.floor((this.S.daily || {}).total || 0) * 8;
    const steps = [0, 50, 150, 350, 700, 1200, 2000], names = ['ROOKIE', 'PROSPECT', 'CONTENDER', 'RANKED', 'VETERAN', 'CHAMPION', 'LEGEND'];
    let i = 0; while (i < steps.length - 1 && xp >= steps[i + 1]) i++;
    return { i, n: names[i], xp, lo: steps[i], hi: steps[i + 1] || steps[i] };
  },
});
const _record2 = Game.record;
Game.record = function (res, label) {
  const P = this.prof();
  P.fights++;
  if (res.win) { P.wins++; P.streak++; P.best = Math.max(P.best, P.streak); if (res.method === 'KO' || res.method === 'TKO') P.ko++; if (res.method === 'SUBMISSION') P.sub++; }
  else { P.losses++; P.streak = 0; }
  const got = res.win ? 10 + (['KO', 'TKO', 'SUBMISSION'].includes(res.method) ? 5 : 0) : 3;
  this.S.coins = (this.S.coins || 0) + got; this.S.lastCoins = got; G.toast('+' + got + ' coins', 2.5);
  _record2.call(this, res, label);
};
const _maxAll2 = Game.maxAll;
Game.maxAll = function () {
  const S = this.S; S.fun = S.fun || {};
  for (const cat of Object.keys(FUN)) for (const it of FUN[cat]) S.fun[cat + ':' + it.id] = true;
  S.coins = Math.max(S.coins || 0, 99999); S.tickets = Math.max(S.tickets || 0, 99);
  _maxAll2.call(this);
};

// little wallet readout used on several screens
function drawWallet(ctx, x, y, align = 'left') {
  const coins = String(Game.coins()), cash = Game.S.career ? '$' + Game.S.career.money : '', tk = Game.S.tickets || 0;
  const parts = [[coins, '#ffe27a', 'coin']]; if (cash) parts.push([cash, '#9fffb0']); if (tk) parts.push(['x' + tk, '#ff9ad8', 'ticket']);
  let w = 0; for (const [t, , ic] of parts) w += Font.width(t) + (ic ? (ic === 'ticket' ? 14 : 10) : 0) + 8;
  let xx = align === 'right' ? x - w + 8 : x;
  Gfx.rect(ctx, xx - 3, y - 2, w - 2, 11, 'rgba(5,6,10,.7)');
  for (const [t, c, ic] of parts) {
    if (ic === 'coin') { Spr.coin(ctx, xx, y); xx += 10; }
    if (ic === 'ticket') { Spr.ticket(ctx, xx, y); xx += 14; }
    Font.draw(ctx, t, xx, y, c); xx += Font.width(t) + 8;
  }
}

// ------------------------------------------------------------------ the shop
class ShopScene {
  constructor(back) { this.back = back || (() => G.go(new TitleScene())); this.tab = ShopScene.tab || 'hat'; this.sel = null; this.prev = null; }
  enter() { Audio_.play('town'); Audio_.sfx('shopbell'); }
  draw(ctx) {
    const W = G.W, s = G.safe, L = Game.look();
    ctx.fillStyle = '#16101e'; ctx.fillRect(0, 0, W, G.H);
    for (let x = 0; x < W; x += 16) Gfx.rect(ctx, x, 0, 8, 6, x % 32 ? '#f4efe1' : '#c22a2a'); // awning
    if (W >= 360) UI.title(ctx, 'FUNNY OUTFIT SHOP', 9);
    drawWallet(ctx, W - 8 - s.r, 9 + s.t, 'right');
    if (UI.back(ctx)) { Game.saveAll(); return this.back(); }
    // preview on the left: you, wearing what you picked
    const px = 6 + s.l, py = 26, pw = 86, ph = 116;
    UI.panel(ctx, px, py, pw, ph, '#221a30', '#5a3a6a');
    Gfx.rect(ctx, px + 1, py + ph - 14, pw - 2, 13, '#2e2440');
    const look = Object.assign({}, L);
    if (this.sel) look[FUN_KEY[this.sel.cat]] = this.sel.id;
    if (!this.pv) [this.pv, this.pvc] = makeCanvas(pw - 2, ph - 2);
    this.pvc.clearRect(0, 0, pw - 2, ph - 2);
    const pose = Math.floor(G.t / 3) % 2 ? P({ hy: 27 + Math.sin(G.t * 2.4) * .45 }, POSE.guard) : POSE['win_' + (L.victory || 'arms')] || POSE.win_arms;
    drawFighter(this.pvc, look, pose, (pw - 2) / 2, ph - 10, 1, { scale: 1.45 });
    ctx.drawImage(this.pv, px + 1, py + 1);
    // tabs
    const tabs = [['hat', 'HATS'], ['face', 'FACES'], ['suit', 'SUITS']], gx = px + pw + 8, gw = W - gx - 6 - s.r, tw = Math.floor(gw / 3);
    tabs.forEach(([k, n], i) => { if (UI.btn(ctx, gx + i * tw, 24, tw - 3, 14, n, { sel: this.tab === k, color: '#2a2040' })) { this.tab = ShopScene.tab = k; this.sel = null; } });
    // item tiles
    const list = FUN[this.tab], cols = Math.max(3, Math.floor((gw + 3) / 40)), tile = Math.floor((gw + 3) / cols) - 3;
    const nrow = Math.ceil(list.length / cols), th = Math.min(40, Math.floor((G.H - 36 - s.b - 44) / nrow) - 3), ih = th - 10;
    list.forEach((it, i) => {
      const x = gx + (i % cols) * (tile + 3), y = 42 + Math.floor(i / cols) * (th + 3), own = Game.ownsFun(this.tab, it.id), worn = (L[FUN_KEY[this.tab]] || 'none') === it.id, sel = this.sel && this.sel.id === it.id && this.sel.cat === this.tab;
      const rar = it.prize ? RARITY[it.prize] : null;
      UI.panel(ctx, x, y, tile, th, sel ? '#3a2a50' : '#1c1628', sel ? '#f4efe1' : worn ? '#7aff8a' : rar ? rar[1] : '#3a2e50');
      if (it.id === 'none') { Font.draw(ctx, 'NONE', x + tile / 2, y + ih / 2 - 2, '#8a90a8', { align: 'center' }); }
      else { const ic = FunIcon.get(this.tab, it.id), cw = Math.min(30, tile - 2), sy = this.tab === 'suit' ? ic.height - ih : Math.max(0, Math.floor((ic.height - ih) / 2)); ctx.drawImage(ic, Math.floor((30 - cw) / 2), sy, cw, ih, Math.round(x + tile / 2 - cw / 2), y + 1, cw, ih); }
      const tag = worn ? 'ON' : own ? '' : it.prize ? '?' : it.coins ? '◆' + it.coins : '$' + it.cash;
      if (tag) { Gfx.rect(ctx, x + 1, y + th - 9, tile - 2, 8, worn ? '#1e4a2a' : '#14101c'); Font.draw(ctx, tag, x + tile / 2, y + th - 9, worn ? '#9fffb0' : it.prize ? rar[1] : it.coins ? '#ffe27a' : '#9fffb0', { align: 'center' }); }
      if (UI.clicked(x, y, tile, th)) { this.sel = { cat: this.tab, id: it.id }; Audio_.sfx('ui'); }
    });
    // bottom bar: name, joke, buy/wear
    const by = G.H - 34 - s.b;
    UI.panel(ctx, px, by, W - px - 6 - s.r, 30, '#14101c', '#3a2e50');
    const it = this.sel ? FUN[this.sel.cat].find(o => o.id === this.sel.id) : null;
    if (!it) { Font.wrap('Tap an outfit to try it on. Coins come from every fight.', W - px - 20 - s.r).slice(0, 2).forEach((l, i) => Font.draw(ctx, l, px + 6, by + 6 + i * 9, '#8a90a8')); return; }
    const own = Game.ownsFun(this.sel.cat, it.id), key = FUN_KEY[this.sel.cat], worn = (L[key] || 'none') === it.id;
    Font.draw(ctx, it.n.toUpperCase() + (it.prize ? '  - ' + RARITY[it.prize][0] : ''), px + 6, by + 5, it.prize ? RARITY[it.prize][1] : '#ffe27a');
    const bw = 92, bx = W - 6 - s.r - bw - 4;
    Font.wrap(it.d, bx - px - 12).slice(0, 2).forEach((l, i) => Font.draw(ctx, l, px + 6, by + 15 + i * 8, '#c9c2b2'));
    if (own) {
      if (UI.btn(ctx, bx, by + 6, bw, 18, worn ? 'TAKE OFF' : 'WEAR IT', { color: worn ? '#3a2a2a' : '#1d3326' })) { L[key] = worn ? 'none' : it.id; Game.saveAll(); Audio_.sfx(worn ? 'back' : 'good'); }
    } else if (it.prize) {
      if (UI.btn(ctx, bx, by + 6, bw, 18, 'PRIZE MACHINE', { color: '#4a1a40' })) G.go(new PrizeScene(() => G.go(new ShopScene(this.back))));
    } else if (UI.btn(ctx, bx, by + 6, bw, 18, 'BUY ' + (it.coins ? '◆' + it.coins : '$' + it.cash), { color: '#3a2e18' })) {
      let ok = false;
      if (it.coins) ok = Game.spendCoins(it.coins);
      else if (!Game.S.career) { Audio_.sfx('bad'); G.toast('Cash comes from your career. Start one, or pay with coins.', 3); }
      else ok = Game.spend(it.cash);
      if (ok) { Game.giveFun(this.sel.cat, it.id); L[key] = it.id; Game.saveAll(); Audio_.sfx('good'); G.toast('Bought ' + it.n + '! You are wearing it.', 3); }
    }
  }
}

// ------------------------------------------------------------------ prize machine
const PRIZE_COST = 50, PRIZE_CASH = 400;
function rollPrize() {
  const r = Math.random(), S = Game.S;
  const all = []; for (const cat of Object.keys(FUN)) for (const it of FUN[cat]) if (it.id !== 'none') all.push({ cat, it });
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  if (r < .04) { const p = pick(all.filter(o => o.it.prize === 'legend')); return { kind: 'fun', cat: p.cat, it: p.it, rar: 'legend' }; }
  if (r < .14) { const p = pick(all.filter(o => o.it.prize === 'epic')); return { kind: 'fun', cat: p.cat, it: p.it, rar: 'epic' }; }
  if (r < .22) { const p = pick(all.filter(o => o.it.prize === 'rare')); return { kind: 'fun', cat: p.cat, it: p.it, rar: 'rare' }; }
  if (r < .27) return { kind: 'coins', n: 500, rar: 'legend', n2: 'JACKPOT!' };
  if (r < .55) { const p = pick(all.filter(o => !o.it.prize)); return { kind: 'fun', cat: p.cat, it: p.it, rar: 'rare' }; }
  if (r < .62) return { kind: 'ticket', n: 1, rar: 'rare' };
  if (r < .8 && S.career) { const n = pick([150, 200, 300, 500]); return { kind: 'cash', n, rar: 'common' }; }
  return { kind: 'coins', n: pick([20, 30, 40, 60, 80]), rar: 'common' };
}
class PrizeScene {
  constructor(back) { this.back = back || (() => G.go(new TitleScene())); this.state = 'idle'; this.t = 0; this.crank = 0; this.prize = null; }
  enter() { Audio_.play('town'); }
  update(dt) {
    this.t += dt;
    if (this.state === 'spin') { this.crank += dt * 9; if (Math.floor(this.t * 6) !== Math.floor((this.t - dt) * 6)) Audio_.sfx('type'); if (this.t > 1.3) { this.state = 'drop'; this.t = 0; Audio_.sfx('latch'); } }
    else if (this.state === 'drop' && this.t > .6) { this.state = 'open'; this.t = 0; Audio_.sfx('thud'); }
    else if (this.state === 'open' && this.t > .9) { this.state = 'reveal'; this.t = 0; this.give(); }
  }
  spin(how) {
    const S = Game.S;
    if (how === 'ticket') { if (!(S.tickets > 0)) return; S.tickets--; Audio_.sfx('coin'); }
    else if (how === 'coins') { if (!Game.spendCoins(PRIZE_COST)) return; }
    else { if (!S.career) { Audio_.sfx('bad'); G.toast('Cash comes from your career. Start one first.', 3); return; } if (!Game.spend(PRIZE_CASH)) return; }
    this.prize = rollPrize(); this.state = 'spin'; this.t = 0; Game.prof().spins++; Game.saveAll();
  }
  give() {
    const p = this.prize, S = Game.S;
    if (p.kind === 'fun') { if (Game.ownsFun(p.cat, p.it.id)) { p.dupe = true; Game.addCoins(30); } else Game.giveFun(p.cat, p.it.id); }
    if (p.kind === 'coins') Game.addCoins(p.n);
    if (p.kind === 'cash') S.career.money += p.n;
    if (p.kind === 'ticket') S.tickets = (S.tickets || 0) + p.n;
    Audio_.sfx(p.rar === 'legend' || p.rar === 'epic' ? 'announcer' : 'good'); if (p.rar === 'legend') Audio_.sfx('cheer', .6);
    Game.saveAll();
  }
  machine(ctx, x, y) {
    const t = G.t, shake = this.state === 'spin' ? Math.round(Math.sin(this.t * 40)) : 0;
    x += shake;
    // dome
    Gfx.circle(ctx, x + 40, y + 34, 33, '#14141c'); Gfx.circle(ctx, x + 40, y + 34, 32, '#2a3a5a');
    const r = seeded(4), cols = [['#ff5ab0', '#f4efe1'], ['#5ae0ff', '#f4efe1'], ['#ffe27a', '#f4efe1'], ['#7aff8a', '#f4efe1'], ['#c87aff', '#f4efe1'], ['#ff8a3a', '#f4efe1']];
    for (let i = 0; i < 22; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 25, jig = this.state === 'spin' ? Math.sin(this.t * 25 + i * 2) * 3 : 0;
      const cx = x + 40 + Math.cos(a) * d + jig, cy = Math.min(y + 58, y + 40 + Math.abs(Math.sin(a)) * d * .7 - (this.state === 'spin' ? Math.abs(Math.sin(this.t * 18 + i)) * 6 : 0)), c = cols[i % cols.length];
      Gfx.circle(ctx, cx, cy, 5, '#14141c'); Gfx.circle(ctx, cx, cy, 4, c[1]); ctx.save(); ctx.beginPath(); ctx.rect(cx - 5, cy - 5, 10, 5); ctx.clip(); Gfx.circle(ctx, cx, cy, 4, c[0]); ctx.restore();
      Gfx.px(ctx, cx - 2, cy - 2, '#ffffff');
    }
    ctx.globalAlpha = .18; Gfx.circle(ctx, x + 40, y + 34, 31, '#bfe4ff'); ctx.globalAlpha = .5; Gfx.rect(ctx, x + 20, y + 12, 3, 12, '#ffffff'); Gfx.rect(ctx, x + 23, y + 9, 3, 4, '#ffffff'); ctx.globalAlpha = 1;
    Gfx.rect(ctx, x + 30, y - 2, 20, 6, '#14141c'); Gfx.rect(ctx, x + 31, y - 1, 18, 4, '#e8302a');
    // body
    Gfx.rect(ctx, x + 6, y + 62, 68, 50, '#14141c'); Gfx.rect(ctx, x + 7, y + 63, 66, 48, '#d82a2a'); Gfx.rect(ctx, x + 7, y + 63, 66, 2, '#ff6a5a'); Gfx.rect(ctx, x + 62, y + 65, 11, 46, '#a81a1a');
    Gfx.rect(ctx, x + 7, y + 70, 66, 9, '#f2c14e'); Font.draw(ctx, 'PRIZES', x + 40, y + 71, '#7a1a1a', { align: 'center' });
    // coin slot + crank
    Gfx.rect(ctx, x + 14, y + 84, 14, 12, '#c9c2b2'); Gfx.rect(ctx, x + 20, y + 86, 2, 8, '#14141c');
    const ca = this.crank, kx = x + 50, ky = y + 90;
    Gfx.circle(ctx, kx, ky, 8, '#14141c'); Gfx.circle(ctx, kx, ky, 7, '#c9c2b2'); Gfx.circle(ctx, kx, ky, 2, '#6a6a72');
    const ex = kx + Math.cos(ca) * 6, ey = ky + Math.sin(ca) * 6; Gfx.line(ctx, kx, ky, ex, ey, '#3a3a44'); Gfx.circle(ctx, ex, ey, 2.4, '#e8302a');
    // chute
    Gfx.rect(ctx, x + 26, y + 100, 28, 10, '#14141c'); Gfx.rect(ctx, x + 27, y + 101, 26, 2, '#3a3a44');
    // legs
    Gfx.rect(ctx, x + 10, y + 112, 6, 6, '#3a3a44'); Gfx.rect(ctx, x + 64, y + 112, 6, 6, '#3a3a44');
    // a capsule rolling down to the chute
    if (this.state === 'drop') { const k = clamp(this.t / .6, 0, 1), cy = y + 60 + k * 44; Gfx.circle(ctx, x + 40, cy, 5, '#14141c'); Gfx.circle(ctx, x + 40, cy, 4, '#ffe27a'); }
  }
  draw(ctx) {
    const W = G.W, s = G.safe, S = Game.S;
    ctx.fillStyle = '#120e1c'; ctx.fillRect(0, 0, W, G.H);
    for (let i = 0; i < 30; i++) { const x = (i * 53 + G.t * 6) % W, y = (i * 37) % G.H; Gfx.px(ctx, x, y, i % 3 ? '#3a2a50' : '#5a3a7a'); }
    UI.title(ctx, 'PRIZE MACHINE', 6);
    drawWallet(ctx, W - 8 - s.r, 6 + s.t, 'right');
    const mx = 20 + s.l, my = 30;
    this.machine(ctx, mx, my);
    if (this.state === 'open' || this.state === 'reveal') return this.drawReveal(ctx);
    if (UI.back(ctx) && this.state === 'idle') return this.back();
    const rx = mx + 100, rw = W - rx - 8 - s.r, busy = this.state !== 'idle';
    Font.draw(ctx, 'Turn the crank, win a prize!', rx, 32, '#f4efe1');
    const lines = ['Prize-only outfits:', ' Halo, Solid Gold (LEGENDARY)', ' Chicken, Hot Dog (EPIC)', ' Pixel Shades (RARE)', 'Plus outfits, coins, cash,', 'free spins + 500 coin JACKPOT.'];
    lines.forEach((l, i) => Font.draw(ctx, l, rx, 46 + i * 9, i === 0 ? '#c9c2b2' : i < 4 ? [RARITY.legend[1], RARITY.epic[1], RARITY.rare[1]][i - 1] : '#8a90a8'));
    const bw = Math.min(130, rw), by = 104;
    if (S.tickets > 0) { if (UI.btn(ctx, rx, by - 2, bw, 18, 'FREE SPIN (x' + S.tickets + ')', { color: '#5a1a4a', disabled: busy })) this.spin('ticket'); }
    if (UI.btn(ctx, rx, by + 20, bw, 18, 'SPIN  ◆' + PRIZE_COST, { color: '#3a2e18', disabled: busy })) this.spin('coins');
    if (UI.btn(ctx, rx, by + 42, bw, 18, 'SPIN  $' + PRIZE_CASH, { color: '#1d3326', disabled: busy || !S.career })) this.spin('cash');
    Font.draw(ctx, 'Doubles turn into 30 coins.', rx, G.H - 10 - s.b, '#6a7090');
  }
  drawReveal(ctx) {
    const W = G.W, H = G.H, p = this.prize, cx = W / 2, cy = 82;
    ctx.fillStyle = 'rgba(5,6,10,.78)'; ctx.fillRect(0, 0, W, H);
    const rc = RARITY[p.rar][1];
    if (this.state === 'open') { // capsule shakes and pops open
      const k = this.t / .9, sh = Math.sin(this.t * 50) * (k * 3), split = Math.max(0, (k - .7) / .3) * 14;
      Gfx.circle(ctx, cx + sh, cy + split, 17, '#14141c'); Gfx.circle(ctx, cx + sh, cy + split, 16, '#f4efe1');
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, cy - split); ctx.clip(); Gfx.circle(ctx, cx + sh, cy - split, 17, '#14141c'); Gfx.circle(ctx, cx + sh, cy - split, 16, rc); ctx.restore();
      Gfx.rect(ctx, cx - 17 + sh, cy - 1, 34, 2, '#14141c');
      return;
    }
    // light rays
    ctx.globalAlpha = .18; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + G.t * .6; Gfx.poly(ctx, [[cx, cy], [cx + Math.cos(a) * 160, cy + Math.sin(a) * 160], [cx + Math.cos(a + .18) * 160, cy + Math.sin(a + .18) * 160]], rc); } ctx.globalAlpha = 1;
    for (let i = 0; i < 16; i++) { const a = i * 2.4 + G.t, d = 30 + (G.t * 30 + i * 13) % 50; if (Math.sin(G.t * 6 + i) > 0) Gfx.px(ctx, cx + Math.cos(a) * d, cy + Math.sin(a) * d * .7, '#ffffff'); }
    Font.draw(ctx, RARITY[p.rar][0] + '!', cx, 14, rc, { align: 'center', scale: 2, outline: OUTL });
    let name = '';
    if (p.kind === 'fun') { const ic = FunIcon.get(p.cat, p.it.id, true); ctx.drawImage(ic, Math.round(cx - ic.width / 2), Math.round(cy - ic.height / 2 + (p.cat === 'suit' ? 4 : 0))); name = p.it.n.toUpperCase(); }
    else if (p.kind === 'coins') { Spr.coin(ctx, cx - 7, cy - 7, true); name = (p.n2 ? p.n2 + '  ' : '') + p.n + ' COINS'; }
    else if (p.kind === 'cash') { ctx.save(); ctx.translate(cx - 15, cy - 12); ctx.scale(3, 3); Spr.cash(ctx, 0, 0); ctx.restore(); name = '$' + p.n + ' CASH'; }
    else if (p.kind === 'ticket') { ctx.save(); ctx.translate(cx - 16, cy - 10); ctx.scale(3, 3); Spr.ticket(ctx, 0, 0); ctx.restore(); name = 'FREE SPIN TICKET'; }
    Font.draw(ctx, name, cx, 140, '#f4efe1', { align: 'center', outline: OUTL });
    Font.draw(ctx, p.dupe ? 'You already had it - turned into 30 coins.' : p.kind === 'fun' ? 'Wear it from the SHOP.' : 'Added to your wallet.', cx, 151, '#c9c2b2', { align: 'center' });
    const bw = 80;
    if (p.kind === 'fun' && !p.dupe) { if (UI.btn(ctx, cx - bw - 4, H - 22 - G.safe.b, bw, 18, 'WEAR IT', { color: '#1d3326' })) { Game.look()[FUN_KEY[p.cat]] = p.it.id; Game.saveAll(); G.toast('Wearing ' + p.it.n, 2.5); this.state = 'idle'; } }
    if (UI.btn(ctx, p.kind === 'fun' && !p.dupe ? cx + 4 : cx - bw / 2, H - 22 - G.safe.b, bw, 18, 'OK', { color: '#2a2040' })) this.state = 'idle';
  }
}

// ------------------------------------------------------------------ weekly special events
const EVENTS = [
  { id: 'banana', n: 'BANANA BRAWL', d: 'Everyone fights in banana suits. You too.', opp: { funSuit: 'banana' }, you: { funSuit: 'banana' }, rival: 'moreno', venue: 'coast', coins: 150, col: '#c8a020' },
  { id: 'pirate', n: 'PIRATE NIGHT', d: 'A pirate took the ferry. Knock them off.', opp: { funHat: 'pirate', funSuit: 'cape' }, rival: 'bram', venue: 'ferry', sky: 'fog', coins: 150, col: '#3a3a5a' },
  { id: 'titan', n: 'TITAN WEEKEND', d: 'Boss-strong rival. Huge payday.', rule: 'giant', rival: 'jett', coins: 250, cash: 600, col: '#7a2a28' },
  { id: 'kicks', n: 'KICK CLUB', d: 'Kicks only, in the forest at night.', rule: 'kicksOnly', rival: 'kit', venue: 'forest', coins: 150, col: '#2a5a3a' },
  { id: 'party', n: 'BIRTHDAY BASH', d: 'Party hats on, gloves up!', opp: { funHat: 'party' }, you: { funHat: 'party' }, rival: 'sora', venue: 'bloom', sky: 'clear', coins: 150, col: '#a03a7a' },
  { id: 'golden', n: 'GOLDEN HOUR', d: 'One 90 second round at sunset.', rule: 'oneRound', rival: 'grady', venue: 'river', sky: 'clear', coins: 200, col: '#b8702a' },
  { id: 'dino', n: 'DINO DERBY', d: 'A dinosaur signed up. Stop it.', opp: { funSuit: 'dino', funFace: 'shades' }, rival: 'jett', venue: 'lake', coins: 180, col: '#3a7a3a' },
  { id: 'tux', n: 'BLACK TIE BOUT', d: 'Tuxedos and monocles only.', opp: { funSuit: 'tux', funFace: 'monocle' }, you: { funSuit: 'tux' }, rival: 'grady', venue: 'title', coins: 160, col: '#2a2a3a' },
];
const Events = {
  week() { return Math.floor((Date.now() / 86400000 + 3) / 7); },
  left() { const end = (this.week() + 1) * 7 - 3, ms = end * 86400000 - Date.now(), d = Math.floor(ms / 86400000), h = Math.floor(ms % 86400000 / 3600000), m = Math.max(1, Math.floor(ms % 3600000 / 60000)); return d ? d + 'd ' + h + 'h' : h ? h + 'h ' + m + 'm' : m + 'm'; },
  live() { const r = seeded(this.week() * 977 + 13), pool = EVENTS.slice(), out = []; for (let i = 0; i < 3; i++) out.push(pool.splice(Math.floor(r() * pool.length), 1)[0]); return out; },
  data() { const S = Game.S; if (!S.events || S.events.week !== this.week()) S.events = { week: this.week(), cleared: {} }; return S.events; },
  anyOpen() { return this.live().some(e => !this.data().cleared[e.id]); },
  start(E) {
    const R = RIVALS[E.rival], C = CAST[R.cast], st = {};
    for (const k of ['str', 'kick', 'wres', 'cardio']) st[k] = R.stats[k] + (E.rule === 'giant' ? 4 : 3);
    BG.weather = E.sky || 'clear';
    const you = Object.assign({}, Game.look(), E.you || {});
    const cfg = { rival: E.rival, venue: E.venue || R.venue, label: 'Event: ' + E.n, exhibition: true, cornerName: 'soap', oStats: st, rule: E.rule, playerLook: you,
      oppLook: Object.assign({}, C.look, E.opp || {}), dOver: E.rule === 'giant' ? { odmg: 1.35, aggro: 1.15 } : {}, rounds: E.rule === 'oneRound' ? 1 : 3, roundLen: E.rule === 'oneRound' ? 90 : undefined,
      after: res => {
        const D = this.data();
        if (res.win && !D.cleared[E.id]) {
          D.cleared[E.id] = true; Game.addCoins(E.coins); Game.S.tickets = (Game.S.tickets || 0) + 1; if (E.cash && Game.S.career) Game.S.career.money += E.cash;
          G.toast('EVENT CLEARED!  +' + E.coins + ' coins + a free prize spin' + (E.cash && Game.S.career ? ' + $' + E.cash : ''), 4.5); Audio_.sfx('announcer');
        } else if (res.win) { Game.addCoins(20); G.toast('Won again! +20 coins', 3); }
        else G.toast('Event lost. Try again any time this week.', 3.5);
        Game.saveAll(); G.go(new EventsScene());
      } };
    Story.fight(cfg);
  },
};
class EventsScene {
  constructor(back) { this.back = back || (() => G.go(new TitleScene())); }
  enter() { Audio_.play('title'); }
  draw(ctx) {
    const W = G.W, s = G.safe, D = Events.data(), list = Events.live();
    ctx.fillStyle = '#0e1020'; ctx.fillRect(0, 0, W, G.H);
    for (let i = 0; i < 24; i++) { const x = (i * 41) % W, y = (i * 29 + G.t * 10) % G.H; Gfx.px(ctx, x, y, ['#ff5ab0', '#ffe27a', '#5ae0ff'][i % 3]); }
    UI.title(ctx, 'SPECIAL EVENTS', 6);
    Font.draw(ctx, 'NEW EVENTS IN ' + Events.left(), W - 8 - s.r, 8 + s.t, '#8a90a8', { align: 'right' });
    if (UI.back(ctx)) return this.back();
    const x = 10 + s.l, w = W - 20 - s.l - s.r, h = 44;
    list.forEach((E, i) => {
      const y = 26 + i * (h + 4), done = D.cleared[E.id], R = RIVALS[E.rival], C = CAST[R.cast];
      UI.panel(ctx, x, y, w, h, done ? '#141826' : E.col, done ? '#3b4466' : '#f2c14e');
      ctx.fillStyle = 'rgba(5,6,10,.45)'; ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
      // the event's star: the rival dressed for the night
      const look = Object.assign({}, C.look, E.opp || {});
      if (!this.pv) this.pv = {};
      if (!this.pv[E.id]) { const [cv, c] = makeCanvas(40, 42); drawFighter(c, look, POSE.stand, 20, 40, -1, { scale: .58, shadow: false }); this.pv[E.id] = cv; }
      ctx.drawImage(this.pv[E.id], x + 2, y + 1);
      Font.draw(ctx, E.n, x + 44, y + 4, done ? '#8a90a8' : '#ffe27a', { outline: OUTL });
      const bw = W < 360 ? 74 : 86, bx = x + w - bw - 6, tw = bx - x - 48;
      Font.wrap(E.d, tw).slice(0, 2).forEach((l, k) => Font.draw(ctx, l, x + 44, y + 15 + k * 9, '#f4efe1'));
      let vs = 'VS ' + C.look.name.toUpperCase() + (E.venue ? '  -  ' + ((VENUES[E.venue] || {}).n || '') : ''); if (Font.width(vs) > tw) vs = 'VS ' + C.look.name.split(' ')[0].toUpperCase();
      Font.draw(ctx, vs, x + 44, y + 34, '#9fb8e0');
      if (done) Font.draw(ctx, 'CLEARED ★', bx + bw / 2, y + 6, '#7aff8a', { align: 'center' });
      else { let rw = E.coins + (E.cash ? '+$' + E.cash : '') + '+SPIN'; if (Font.width(rw) > bw - 12) rw = E.coins + (E.cash ? '+$' + E.cash : ''); Spr.coin(ctx, bx, y + 5); Font.draw(ctx, rw, bx + 10, y + 5, '#ffe27a'); }
      if (UI.btn(ctx, bx, y + 20, bw, 18, done ? 'REPLAY' : 'FIGHT ▶', { color: done ? '#2a3350' : '#7a2a28' })) Events.start(E);
    });
  }
}

// ------------------------------------------------------------------ profile
class ProfileScene {
  constructor(back) { this.back = back || (() => G.go(new TitleScene())); }
  enter() { Audio_.play('town'); }
  draw(ctx) {
    const W = G.W, s = G.safe, L = Game.look(), Pr = Game.prof(), R = Game.rank(), S = Game.S;
    ctx.fillStyle = '#0e1424'; ctx.fillRect(0, 0, W, G.H);
    UI.title(ctx, 'MY PROFILE', 6);
    if (UI.back(ctx)) return this.back();
    // fighter card
    const cx = 8 + s.l, cy = 24, cw = 104, ch = 148;
    UI.panel(ctx, cx, cy, cw, ch, '#1a2440', ['#8a6a4a', '#9aa0aa', '#e8c060', '#5ae0ff', '#c87aff', '#ff5a5a', '#ffe27a'][R.i]);
    Gfx.vgrad(ctx, cx + 1, cy + 1, cw - 2, 90, '#2a3a6a', '#141a30', 6);
    if (!this.pv) [this.pv, this.pvc] = makeCanvas(cw - 2, 90);
    this.pvc.clearRect(0, 0, cw - 2, 90);
    drawFighter(this.pvc, L, Pr.wins > 0 && Math.floor(G.t / 3) % 2 ? (POSE['win_' + (L.victory || 'arms')] || POSE.win_arms) : P({ hy: 27 + Math.sin(G.t * 2.4) * .45 }, POSE.guard), (cw - 2) / 2, 86, 1, { scale: 1.2 });
    ctx.drawImage(this.pv, cx + 1, cy + 1);
    Spr.badge(ctx, cx + 4, cy + 4, R.i);
    Font.draw(ctx, (L.name || 'ROOKIE').toUpperCase(), cx + cw / 2, cy + 94, '#f4efe1', { align: 'center' });
    Font.draw(ctx, '"' + (L.nick || '') + '"', cx + cw / 2, cy + 104, '#9fb8e0', { align: 'center' });
    Font.draw(ctx, R.n, cx + cw / 2, cy + 115, '#ffe27a', { align: 'center' });
    const bx = cx + 8, bw = cw - 16, k = R.hi > R.lo ? clamp((R.xp - R.lo) / (R.hi - R.lo), 0, 1) : 1;
    Gfx.rect(ctx, bx, cy + 126, bw, 5, '#05060a'); Gfx.rect(ctx, bx + 1, cy + 127, Math.round((bw - 2) * k), 3, '#f2c14e');
    Font.draw(ctx, R.hi > R.lo ? R.xp + ' / ' + R.hi + ' XP' : R.xp + ' XP - MAX RANK', cx + cw / 2, cy + 134, '#8a90a8', { align: 'center' });
    // stats
    const tx = cx + cw + 10, tw = W - tx - 8 - s.r, B = Ladder.belt ? Ladder.belt() : {}, owned = Object.keys(S.fun || {}).length, totalFun = Object.values(FUN).reduce((a, l) => a + l.length - 1, 0);
    const rows = [
      ['FIGHTS', Pr.fights], ['RECORD', Pr.wins + ' - ' + Pr.losses], ['WIN RATE', Pr.fights ? Math.round(Pr.wins / Pr.fights * 100) + '%' : '-'],
      ['KNOCKOUTS', Pr.ko], ['SUBMISSIONS', Pr.sub], ['BEST STREAK', Pr.best], ['LADDER BEST', 'RUNG ' + ((S.ladder || {}).best || 0)],
      ['BELT', B.held ? 'CHAMPION (' + B.def + ' def.)' : B.won ? 'FORMER CHAMP' : 'NOT YET'], ['DAILY WINS', (S.daily || {}).total || 0],
      ['TROPHIES', Object.keys(S.trophies || {}).length + ' / ' + TROPHIES.length], ['OUTFITS', Math.min(owned, totalFun) + ' / ' + totalFun], ['PRIZE SPINS', Pr.spins || 0],
    ];
    const two = tw > 200, colW = two ? Math.floor(tw / 2) : tw, rh = two ? 12 : 10;
    rows.forEach(([a, b], i) => {
      const col = two ? (i >= Math.ceil(rows.length / 2) ? 1 : 0) : 0, row = two ? i % Math.ceil(rows.length / 2) : i, x = tx + col * colW, y = 26 + row * rh;
      if (!two && y > G.H - 54) return;
      Font.draw(ctx, a, x, y, '#8a90a8'); Font.draw(ctx, String(b), x + colW - 6, y, '#f4efe1', { align: 'right' });
    });
    drawWallet(ctx, tx, G.H - 40 - s.b);
    const bw2 = Math.floor((tw - 8) / 3);
    if (UI.btn(ctx, tx, G.H - 26 - s.b, bw2, 18, 'NAME')) askText('Name', L.name, 14, v => { if (v) { L.name = v; Game.saveAll(); } });
    if (UI.btn(ctx, tx + bw2 + 4, G.H - 26 - s.b, bw2, 18, 'NICKNAME')) askText('Nickname', L.nick, 16, v => { if (v) { L.nick = v; Game.saveAll(); } });
    if (UI.btn(ctx, tx + (bw2 + 4) * 2, G.H - 26 - s.b, bw2, 18, 'OUTFITS', { color: '#3a2e18' })) G.go(new ShopScene(() => G.go(new ProfileScene(this.back))));
  }
}

// ------------------------------------------------------------------ online versus: coming soon
class OnlineScene {
  constructor(back) { this.back = back || (() => G.go(new TitleScene())); this.opp = ['moreno', 'kit', 'bram', 'sora', 'jett'][Math.floor(Math.random() * 5)]; }
  enter() { Audio_.play('title'); }
  draw(ctx) {
    const W = G.W, H = G.H, s = G.safe, t = G.t;
    ctx.fillStyle = '#080a18'; ctx.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y += 6) Gfx.rect(ctx, 0, y, W, 1, 'rgba(90,224,255,.05)');
    for (let i = 0; i < 40; i++) { const x = (i * 71 + t * (10 + i % 4 * 6)) % W, y = (i * 43) % 120; Gfx.px(ctx, x, y, '#2a3a6a'); }
    if (UI.back(ctx)) return this.back();
    Font.draw(ctx, 'ONLINE VERSUS', W / 2, 10, '#5ae0ff', { align: 'center', scale: 2, outline: OUTL });
    // two fighters squaring up over a spinning globe
    Spr.globe(ctx, W / 2 - 10, 32, t);
    const C = CAST[RIVALS[this.opp].cast];
    if (!this.pv) [this.pv, this.pvc] = makeCanvas(W, 110);
    const c = this.pvc; c.clearRect(0, 0, W, 110);
    drawFighter(c, Game.look(), P({ hy: 27 + Math.sin(t * 2.4) * .6 }, POSE.guard), W / 2 - 50, 104, 1, { scale: 1.3 });
    drawFighter(c, C.look, P({ hy: 27 + Math.sin(t * 2.4 + 1) * .6 }, POSE.guard), W / 2 + 50, 104, -1, { scale: 1.3 });
    ctx.drawImage(this.pv, 0, 16);
    // lightning VS
    const fl = Math.sin(t * 9) > 0;
    Font.draw(ctx, 'VS', W / 2, 72, fl ? '#ffe27a' : '#ff5a5a', { align: 'center', scale: 2, outline: OUTL });
    Font.draw(ctx, 'YOU', W / 2 - 50, 124, '#9fffb0', { align: 'center' }); Font.draw(ctx, 'A PLAYER SOMEWHERE', W / 2 + 50, 124, '#ff9a8a', { align: 'center' });
    if (Math.sin(t * 4) > -.3) Font.draw(ctx, '- COMING SOON -', W / 2, 135, '#ffe27a', { align: 'center', outline: OUTL });
    Font.draw(ctx, W < 360 ? 'Fight friends online. Ranked seasons.' : 'Fight friends online. Ranked seasons. Show off your outfits.', W / 2, 146, '#8a90a8', { align: 'center' });
    const on = !!Game.S.notifyOnline;
    if (UI.btn(ctx, W / 2 - 48, H - 22 - s.b, 96, 18, on ? 'NOTIFY: ON ★' : 'NOTIFY ME', { color: on ? '#1d3326' : '#1a2a4a', sel: on })) {
      Game.S.notifyOnline = !on; Game.saveAll(); G.toast(on ? 'Okay, no reminder.' : 'Deal. A NEW badge will show on the menu when it is ready.', 3);
    }
  }
}

// ------------------------------------------------------------------ title screen: side dock with sprite buttons
const DOCK = [
  { side: 0, n: 'SHOP', sh: 'SHOP', ic: 'shop', col: '#3a1e2a', go: () => G.go(new ShopScene()), badge: () => null },
  { side: 0, n: 'PRIZES', sh: 'WIN', ic: 'gacha', col: '#3a1a3a', go: () => G.go(new PrizeScene()), badge: () => (Game.S.tickets > 0 ? 'FREE' : null) },
  { side: 0, n: 'EVENTS', sh: 'EVENT', ic: 'star', col: '#3a2a10', go: () => G.go(new EventsScene()), badge: () => (Events.anyOpen() ? '!' : null) },
  { side: 1, n: 'PROFILE', sh: 'ME', ic: 'card', col: '#1a2a4a', go: () => G.go(new ProfileScene()), badge: () => null },
  { side: 1, n: 'ONLINE', sh: 'VS', ic: 'globe', col: '#10283a', go: () => G.go(new OnlineScene()), badge: () => 'SOON' },
];
function drawTitleDock(ctx) {
  const W = G.W, s = G.safe, t = G.t, menuHalf = titleBW() + 3;
  const side = Math.floor(W / 2 - menuHalf - 4);
  const tw = Math.min(50, side - Math.max(s.l, s.r) - 6);
  if (tw < 22) return; // no room: the main menu stays as it was
  for (const side_ of [0, 1]) {
    const items = DOCK.filter(d => d.side === side_);
    items.forEach((d, i) => {
      const x = side_ ? W - 4 - s.r - tw : 4 + s.l, y = 62 + i * 36, h = 32;
      const r = UI.btn(ctx, x, y, tw, h, '', { color: d.col });
      const down = UI.pressed(x, y, tw, h) ? 1 : 0;
      Spr[d.ic](ctx, Math.round(x + tw / 2 - 10), y + 3 + down, t);
      const lab = Font.width(d.n) <= tw - 2 ? d.n : Font.width(d.sh) <= tw - 2 ? d.sh : '';
      if (lab) Font.draw(ctx, lab, x + tw / 2, y + 22 + down, '#f4efe1', { align: 'center' });
      const b = d.badge();
      if (b) { const bw = Font.width(b) + 4, bx = x + tw - bw + 2, by = y - 3; Gfx.rect(ctx, bx, by, bw, 9, b === 'SOON' ? '#2a6ad8' : '#e8302a'); if (b !== '!' || Math.sin(t * 6) > 0) Font.draw(ctx, b, bx + 2, by + 1, '#ffffff'); }
      if (UI._r && UI._r.length) UI._r[UI._r.length - 1].label = d.n;
      if (r) d.go();
    });
  }
  drawWallet(ctx, 4 + s.l, 4 + s.t);
}
// hook the dock into the title screen
const _titleDraw = TitleScene.prototype.draw;
TitleScene.prototype.draw = function (ctx) { _titleDraw.call(this, ctx); if (G.scene === this) drawTitleDock(ctx); };
