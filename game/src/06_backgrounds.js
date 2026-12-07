// ---------------------------------------------------------------------------
// Backgrounds: Greyhaven's five places, the harbor title, and fight venues.
// Static layers are cached per width/state; weather and lights animate on top.
// ---------------------------------------------------------------------------
const BG = {
  cache: {},
  layer(key, w, h, fn) {
    const k = key + '|' + w + 'x' + h;
    if (!this.cache[k]) { const [cv, c] = makeCanvas(w, h); fn(c, w, h); this.cache[k] = cv; }
    return this.cache[k];
  },
  rain: [],
  // weather: Greyhaven isn't always wet any more
  weather: 'rain',
  rollWeather(seed) {
    let r = Math.random(); if (seed != null) { const g = seeded((seed * 2654435761) >>> 0); g(); g(); r = g(); }
    this.weather = r < .32 ? 'rain' : r < .46 ? 'drizzle' : r < .76 ? 'clear' : r < .9 ? 'fog' : 'snow';
    return this.weather;
  },
  rainy() { return this.weather === 'rain' || this.weather === 'drizzle'; },
  rainDraw(ctx, x0, y0, w, h, t, density = 1, col = 'rgba(170,190,230,.55)', slant = 2) {
    const wx = this.weather;
    if (wx === 'clear') return;
    if (wx === 'fog') { ctx.fillStyle = 'rgba(190,200,220,.07)'; for (let i = 0; i < 4; i++) { const yy = y0 + h * (i + .5) / 4 + Math.sin(t * .3 + i * 2) * 4; ctx.fillRect(x0, Math.round(yy - h / 10), w, Math.max(2, Math.round(h / 5))); } return; }
    if (wx === 'snow') {
      const n = Math.floor(w * h / 380 * density);
      ctx.fillStyle = 'rgba(236,242,252,.85)';
      for (let i = 0; i < n; i++) {
        const sx = i * 73.13 % w, sp = 12 + (i * 37 % 16), big = i % 4 === 0;
        const y = (t * sp + i * 51.7) % (h + 6) - 3, x = ((sx + Math.sin(t * 1.3 + i) * 3) % w + w) % w;
        ctx.fillRect(Math.round(x0 + x), Math.round(y0 + y), big ? 2 : 1, big ? 2 : 1);
      }
      return;
    }
    if (wx === 'drizzle') density *= .35;
    ctx.fillStyle = col;
    const n = Math.floor(w * h / 260 * density);
    for (let i = 0; i < n; i++) {
      const sx = (i * 73.13 % w), sp = 120 + (i * 37 % 60);
      const y = (t * sp + i * 51.7) % (h + 10) - 5;
      const x = (sx + y * slant / 6) % w;
      ctx.fillRect(Math.round(x0 + x), Math.round(y0 + y), 1, 3);
    }
  },
  glow(ctx, x, y, r, col, a = .25) {
    for (let i = 4; i >= 1; i--) { ctx.globalAlpha = a * (1 - i / 5); Gfx.circle(ctx, x, y, r * i / 2.2, col); }
    ctx.globalAlpha = 1;
  },
  bricks(c, x, y, w, h, base, mortar) {
    c.fillStyle = base; c.fillRect(x, y, w, h);
    for (let j = 0; j < h; j += 5) {
      c.fillStyle = mortar; c.fillRect(x, y + j, w, 1);
      for (let i = (j / 5 % 2) * 6; i < w; i += 12) { c.fillRect(x + i, y + j, 1, 5); c.fillStyle = shade(base, ((i * 7 + j * 3) % 5 - 2) * .04); c.fillRect(x + i + 1, y + j + 1, 10, 4); c.fillStyle = mortar; }
    }
  },
  planks(c, x, y, w, h, base) {
    Gfx.vgrad(c, x, y, w, h, shade(base, -.15), shade(base, .05), 6);
    for (let j = 0; j < h; j += 4) { c.fillStyle = shade(base, -.3); c.fillRect(x, y + j, w, 1); for (let i = (j * 13) % 40; i < w; i += 40) c.fillRect(x + i, y + j, 1, 4); }
  },
  window(c, x, y, w, h, sky1, sky2, frame = '#2a2224') {
    Gfx.vgrad(c, x, y, w, h, sky1, sky2, 6);
    c.fillStyle = frame; c.fillRect(x - 2, y - 2, w + 4, 2); c.fillRect(x - 2, y + h, w + 4, 3); c.fillRect(x - 2, y, 2, h); c.fillRect(x + w, y, 2, h); c.fillRect(x + w / 2 - 1, y, 2, h);
  },
  // -------------------------------------------------------------- GYM
  gym(ctx, t, st = {}) {
    const W = G.W;
    const ch = st.chapter || 0;
    const img = this.layer('gym' + ch + (st.night ? 'n' : ''), W, 180, (c, w) => {
      this.bricks(c, 0, 0, w, 140, '#4a2f2a', '#2c1c1a');
      c.fillStyle = '#231816'; c.fillRect(0, 0, w, 10);
      for (let i = 0; i < w; i += 30) { c.fillStyle = '#1b1210'; c.fillRect(i, 10, 4, 6); }
      this.planks(c, 0, 140, w, 40, '#6a5038');
      c.fillStyle = '#1b1210'; c.fillRect(0, 139, w, 2);
      // shutter frame
      c.fillStyle = '#1e1a1c'; c.fillRect(8, 36, 104, 106);
      // high windows
      this.window(c, 130, 20, 34, 20, st.night ? '#0d1428' : '#4b5c86', st.night ? '#1b2440' : '#9a8da8');
      this.window(c, Math.round(W * .5) + 10, 20, 34, 20, st.night ? '#0d1428' : '#4b5c86', st.night ? '#1b2440' : '#9a8da8');
      // poster wall
      const posters = Math.min(8, 3 + ch);
      for (let i = 0; i < posters; i++) {
        const px = 124 + (i % 4) * 20, py = 52 + Math.floor(i / 4) * 30;
        const cols = ['#c23b3b', '#2c5fae', '#e8b923', '#2f7d4f', '#5c3f8e', '#b5582b', '#e6dfcc', '#2e8c88'];
        c.fillStyle = '#e9dfc4'; c.fillRect(px, py, 16, 24); c.fillStyle = cols[i]; c.fillRect(px + 1, py + 1, 14, 9);
        c.fillStyle = '#3a2a22'; for (let k = 0; k < 4; k++) c.fillRect(px + 2, py + 12 + k * 3, 6 + (k * 5 + i) % 7, 1);
        c.fillStyle = '#7a6a5a'; c.fillRect(px + 7, py - 1, 2, 1);
      }
      // framed ROOK v DORSEY
      c.fillStyle = '#8a6a2a'; c.fillRect(122, 112, 40, 22); c.fillStyle = '#1a1820'; c.fillRect(124, 114, 36, 18);
      Font.draw(c, 'ROOK', 126, 115, '#e8b923'); Font.draw(c, 'v DORSEY', 126, 123, '#c9c2b2');
      // heavy bag
      c.fillStyle = '#2a2224'; c.fillRect(216, 10, 1, 42);
      // practice cage (right)
      const cx0 = W - 150, cx1 = W - 8;
      c.fillStyle = '#2b3a5e'; c.fillRect(cx0, 128, cx1 - cx0, 14);
      c.fillStyle = '#3c4f7a'; c.fillRect(cx0, 128, cx1 - cx0, 2);
      for (let y = 58; y < 128; y++) for (let x = cx0; x < cx1; x++) if (((x + y) % 4 === 0 || (x - y + 400) % 4 === 0) && (x + y) % 2 === 0) { c.fillStyle = 'rgba(150,160,175,.35)'; c.fillRect(x, y, 1, 1); }
      c.fillStyle = '#20242c'; [cx0, cx0 + 47, cx0 + 94, cx1 - 3].forEach(x => c.fillRect(x, 54, 3, 88));
      c.fillStyle = '#3a404c'; c.fillRect(cx0, 54, cx1 - cx0, 3);
      // bench + bucket
    });
    ctx.drawImage(img, 0, 0);
    // shutter: rolls up revealing the harbor
    const sh = st.shutter == null ? 0 : st.shutter;
    this.harborView(ctx, 10, 38, 100, 102, t, st.night);
    const sy = 38, sh_h = Math.round(102 * (1 - sh));
    for (let y = 0; y < sh_h; y++) { ctx.fillStyle = y % 4 === 0 ? '#3f4652' : y % 4 === 1 ? '#6b7380' : '#565e6b'; ctx.fillRect(10, sy + y, 100, 1); }
    if (sh_h > 0) { ctx.fillStyle = '#2a2f38'; ctx.fillRect(10, sy + sh_h - 2, 100, 2); ctx.fillStyle = '#c9c2b2'; ctx.fillRect(56, sy + sh_h - 5, 8, 2); }
    ctx.fillStyle = '#1e1a1c'; ctx.fillRect(8, 36, 104, 4);
    // window rain
    this.rainDraw(ctx, 130, 20, 34, 20, t, 1.2); this.rainDraw(ctx, Math.round(G.W * .5) + 10, 20, 34, 20, t + 3, 1.2);
    // heavy bag (sways)
    const bx = Math.round(216 + Math.sin(t * .7) * 1);
    Gfx.rect(ctx, bx - 6, 52, 13, 34, '#7a2a24'); Gfx.rect(ctx, bx - 6, 52, 13, 2, '#5a1e1a'); Gfx.rect(ctx, bx - 6, 84, 13, 2, '#5a1e1a'); Gfx.rect(ctx, bx + 3, 56, 2, 26, '#93362e');
    // bucket + drip from the leak
    const kx = 232;
    Gfx.rect(ctx, kx - 7, 131, 14, 11, '#6b7380'); Gfx.rect(ctx, kx - 8, 130, 16, 2, '#8a929e'); Gfx.rect(ctx, kx - 5, 133, 2, 7, '#8a929e');
    const dp = (t * .9) % 1;
    if (dp < .75) Gfx.rect(ctx, kx, 10 + dp / .75 * 120, 1, 2, '#9fc0e0'); else { const r = (dp - .75) * 16; ctx.fillStyle = '#9fc0e0'; ctx.fillRect(kx - r, 131, 1, 1); ctx.fillRect(kx + r, 131, 1, 1); }
    // ceiling bulb over the practice cage
    const lx = G.W - 76;
    Gfx.rect(ctx, lx, 10, 1, 22, '#1b1210');
    const lit = st.bulb === 'lit';
    if (lit) { this.glow(ctx, lx, 36, 30, '#ffd88a', .22); }
    Gfx.circle(ctx, lx + .5, 35, 3.5, lit ? '#fff2c0' : '#6a6a70'); Gfx.rect(ctx, lx - 2, 30, 5, 3, '#4a4a52');
    if (st.bulb === 'flicker' && Math.sin(t * 40) > .3) this.glow(ctx, lx, 36, 22, '#ffd88a', .18);
    // ladder
    if (st.ladder !== false) {
      const L0 = lx - 16;
      Gfx.line(ctx, L0, 142, L0 + 12, 40, '#9a7a4a'); Gfx.line(ctx, L0 + 10, 142, L0 + 22, 40, '#9a7a4a');
      for (let k = 0; k < 9; k++) { const yy = 136 - k * 11.5, f = (142 - yy) / 102 * 12; Gfx.rect(ctx, L0 + f, yy, 11, 1, '#7a5a32'); }
    }
    // light mood
    if (!lit && !st.night) { ctx.fillStyle = 'rgba(40,60,110,.22)'; ctx.fillRect(0, 0, G.W, 180); }
    if (st.night) { ctx.fillStyle = 'rgba(10,14,40,.35)'; ctx.fillRect(0, 0, G.W, 180); }
  },
  harborView(ctx, x, y, w, h, t, night) {
    Gfx.vgrad(ctx, x, y, w, h * .55, night ? '#0b1026' : '#f0a868', night ? '#25305a' : '#f6d6a0', 8);
    Gfx.rect(ctx, x, y + h * .5, w, 3, night ? '#1a2238' : '#5a5f7a');
    Gfx.vgrad(ctx, x, y + h * .55, w, h * .45, night ? '#111a33' : '#4d6a8a', night ? '#060a18' : '#2b3c58', 6);
    for (let i = 0; i < 10; i++) { const yy = y + h * .6 + i * 4, xx = x + ((i * 37 + t * 8) % w); Gfx.rect(ctx, xx, yy, 6, 1, night ? '#2a3a6a' : '#8fb0c8'); }
    // boats
    Gfx.rect(ctx, x + 14, y + h * .5 - 4, 16, 4, '#2a2430'); Gfx.rect(ctx, x + 20, y + h * .5 - 12, 1, 8, '#2a2430');
    Gfx.rect(ctx, x + 64, y + h * .5 - 3, 22, 3, '#2a2430'); Gfx.rect(ctx, x + 70, y + h * .5 - 8, 8, 5, '#2a2430');
    if (!night) Gfx.circle(ctx, x + w * .7, y + h * .45, 6, '#ffe3a8');
  },
  // -------------------------------------------------------------- DINER
  diner(ctx, t, st = {}) {
    const W = G.W;
    const img = this.layer('diner' + (st.photo ? 'p' : '') + (st.chapter || 0), W, 180, (c, w) => {
      Gfx.vgrad(c, 0, 0, w, 100, '#3a2c36', '#4a3640', 4);
      for (let y = 100; y < 140; y += 4) for (let x = 0; x < w; x += 4) { c.fillStyle = ((x + y) / 4) % 2 ? '#2a6a6a' : '#317878'; c.fillRect(x, y, 4, 4); }
      for (let y = 140; y < 180; y += 6) for (let x = 0; x < w; x += 6) { c.fillStyle = ((x / 6 | 0) + (y / 6 | 0)) % 2 ? '#e9e2d0' : '#2a2430'; c.fillRect(x, y, 6, 6); }
      // window band
      this.window(c, 20, 18, w - 40, 46, '#0d1428', '#26304e', '#1b1418');
      // sign
      c.fillStyle = '#1b1418'; c.fillRect(w / 2 - 50, 70, 100, 16);
      // counter
      c.fillStyle = '#b8433b'; c.fillRect(0, 108, w * .58, 6); c.fillStyle = '#d9d0bd'; c.fillRect(0, 104, w * .58, 4); c.fillStyle = '#7a2a28'; c.fillRect(0, 114, w * .58, 26);
      for (let i = 0; i < 6; i++) { const x = 14 + i * 32; c.fillStyle = '#9a9aa4'; c.fillRect(x + 4, 128, 2, 12); c.fillStyle = '#c23b3b'; c.fillRect(x, 124, 10, 4); }
      // pie case + coffee
      c.fillStyle = '#c9d6e6'; c.fillRect(40, 92, 26, 12); c.fillStyle = '#e8b06a'; c.fillRect(43, 98, 9, 4); c.fillRect(54, 98, 9, 4);
      c.fillStyle = '#2a2a33'; c.fillRect(96, 88, 14, 16); c.fillStyle = '#c23b3b'; c.fillRect(99, 92, 3, 2);
      // booths (right)
      const bx = Math.round(w * .62);
      for (let i = 0; i < 2; i++) {
        const x = bx + i * 64;
        c.fillStyle = '#8c2a2a'; c.fillRect(x, 96, 8, 44); c.fillRect(x + 48, 96, 8, 44);
        c.fillStyle = '#a8403a'; c.fillRect(x + 1, 97, 6, 2); c.fillRect(x + 49, 97, 6, 2);
        c.fillStyle = '#d9d0bd'; c.fillRect(x + 10, 116, 36, 4); c.fillStyle = '#6a6a72'; c.fillRect(x + 26, 120, 4, 20);
      }
      // photo wall
      c.fillStyle = '#e9dfc4'; c.fillRect(bx + 18, 74, 16, 12); c.fillStyle = '#4a4a52'; c.fillRect(bx + 19, 75, 14, 10); c.fillStyle = '#e8b923'; c.fillRect(bx + 24, 78, 4, 3);
      if (st.photo) { c.fillStyle = '#f4efe1'; c.fillRect(bx + 40, 72, 14, 14); c.fillStyle = '#2c5fae'; c.fillRect(bx + 41, 73, 12, 9); c.fillStyle = '#c23b3b'; c.fillRect(bx + 46, 71, 2, 2); }
      // jukebox
      c.fillStyle = '#3a2a22'; c.fillRect(w - 24, 96, 18, 44); c.fillStyle = '#e8b923'; c.fillRect(w - 22, 98, 14, 10);
    });
    ctx.drawImage(img, 0, 0);
    this.rainDraw(ctx, 20, 18, G.W - 40, 46, t, .9);
    // harbor lights through the window
    for (let i = 0; i < 6; i++) Gfx.rect(ctx, 40 + i * 50, 52 + (i % 2) * 3, 2, 2, i % 3 ? '#e8b923' : '#c9d6e6');
    // neon
    const on = Math.sin(t * 9) > -.92;
    Font.draw(ctx, "PELL'S NIGHT DINER", G.W / 2, 74, on ? '#ff7aa8' : '#6a3a4a', { align: 'center' });
    if (on) { ctx.globalAlpha = .12; ctx.fillStyle = '#ff7aa8'; ctx.fillRect(G.W / 2 - 54, 66, 108, 24); ctx.globalAlpha = 1; }
    // reserved booth lamp + card
    const bx = Math.round(G.W * .62) + 64;
    this.glow(ctx, bx + 28, 92, 20, '#ffd88a', .18);
    Gfx.rect(ctx, bx + 24, 111, 8, 5, '#f4efe1'); Gfx.rect(ctx, bx + 25, 113, 6, 1, '#c23b3b');
    // coffee steam
    for (let i = 0; i < 3; i++) { const yy = 84 - ((t * 10 + i * 6) % 18); Gfx.px(ctx, 103 + Math.sin(t * 2 + i) * 2, yy, 'rgba(230,230,240,.5)'); }
    // jukebox light cycle
    const jc = ['#ff7aa8', '#7ad7ff', '#e8b923', '#9aff8a'][Math.floor(t * 2) % 4];
    Gfx.rect(ctx, G.W - 22, 110, 14, 2, jc); Gfx.rect(ctx, G.W - 22, 116, 14, 2, jc);
  },
  // -------------------------------------------------------------- TERMINAL
  terminal(ctx, t, st = {}) {
    const W = G.W, ch = st.chapter || 0;
    const img = this.layer('term' + ch + (st.crowd ? 'c' : ''), W, 180, (c, w) => {
      Gfx.vgrad(c, 0, 0, w, 120, '#0a0f22', '#1f2a4c', 8);
      // glass panels w/ harbor
      for (let i = 0; i < w; i += 36) { c.fillStyle = '#121a33'; c.fillRect(i + 2, 30, 32, 76); c.fillStyle = '#0e1428'; c.fillRect(i + 2, 70, 32, 36); c.fillStyle = '#2b3550'; c.fillRect(i, 26, 2, 84); }
      for (let i = 0; i < w; i += 9) { c.fillStyle = '#e8b923'; if ((i * 7) % 5 === 0) c.fillRect(i, 66, 1, 1); }
      // steel arches
      for (let k = 0; k < 3; k++) { const y = 26 - k * 8; c.fillStyle = '#3a4466'; for (let x = 0; x < w; x++) { const yy = y + Math.round(Math.pow((x - w / 2) / (w / 2), 2) * 14); c.fillRect(x, yy, 1, 2); } }
      for (let x = 0; x < w; x += 18) { c.fillStyle = '#2b3350'; c.fillRect(x, 0, 1, 30); }
      // floor + bleachers
      Gfx.vgrad(c, 0, 106, w, 74, '#2a2a33', '#16161c', 6);
      for (let r = 0; r < 4; r++) { c.fillStyle = r % 2 ? '#3a3a46' : '#30303a'; c.fillRect(0, 110 + r * 6, w * .25, 6); c.fillRect(w * .75, 110 + r * 6, w * .25, 6); }
      // schedule board
      c.fillStyle = '#121212'; c.fillRect(w / 2 - 44, 40, 88, 26); c.fillStyle = '#2a2a2a'; c.fillRect(w / 2 - 42, 42, 84, 22);
      Font.draw(c, 'DEPARTURES', w / 2, 44, '#e8b923', { align: 'center' });
      Font.draw(c, ch >= 2 ? 'FIGHT NIGHT  8:00' : 'LAST BOAT  11:40', w / 2, 54, '#f4efe1', { align: 'center' });
      // the cage in the hall
      c.fillStyle = '#2b3a5e'; c.fillRect(w / 2 - 50, 122, 100, 10);
      for (let x = w / 2 - 50; x <= w / 2 + 50; x += 20) { c.fillStyle = '#20242c'; c.fillRect(x, 90, 2, 34); }
      c.fillStyle = 'rgba(150,160,175,.3)'; for (let y = 92; y < 122; y += 3) c.fillRect(w / 2 - 50, y, 100, 1);
      if (st.crowd) for (let i = 0; i < w; i += 5) { c.fillStyle = ['#2a2430', '#3a2a36', '#232a3a'][i % 3]; c.fillRect(i, 140 + (i * 7) % 6, 4, 6); c.fillRect(i + 1, 137 + (i * 7) % 6, 2, 3); }
      // banner
      if (ch >= 1) { c.fillStyle = '#c23b3b'; c.fillRect(w / 2 - 70, 70, 140, 14); Font.draw(c, ch >= 4 ? 'CFL TITLE NIGHT' : ch >= 2 ? 'COAST FIGHTING LEAGUE' : 'THE FERRY BELT', w / 2, 73, '#f4efe1', { align: 'center' }); }
    });
    ctx.drawImage(img, 0, 0);
    // moving harbor lights / boat
    const bx = (t * 6) % (G.W + 60) - 30;
    Gfx.rect(ctx, bx, 78, 18, 3, '#1a1a22'); Gfx.px(ctx, bx + 3, 77, '#e8b923'); Gfx.px(ctx, bx + 14, 77, '#c23b3b');
    this.rainDraw(ctx, 0, 30, G.W, 76, t, .4, 'rgba(170,190,230,.35)');
    // spotlights
    if (st.crowd) { ctx.globalAlpha = .08 + Math.sin(t) * .03; Gfx.poly(ctx, [[G.W / 2 - 8, 0], [G.W / 2 + 8, 0], [G.W / 2 + 60, 130], [G.W / 2 - 60, 130]], '#fff2c0'); ctx.globalAlpha = 1; }
  },
  // -------------------------------------------------------------- SHOP
  shop(ctx, t, st = {}) {
    const W = G.W;
    const img = this.layer('shop' + (st.jacket ? 'j' : '') + (st.chapter || 0), W, 180, (c, w) => {
      c.fillStyle = '#5a3e2a'; c.fillRect(0, 0, w, 140);
      for (let x = 0; x < w; x += 8) { c.fillStyle = '#4a321f'; c.fillRect(x, 0, 1, 140); }
      this.planks(c, 0, 140, w, 40, '#7a5a3a');
      // window + door
      this.window(c, 14, 30, 48, 50, '#0d1428', '#26304e', '#2a1c12');
      c.fillStyle = '#2a1c12'; c.fillRect(70, 40, 30, 100); c.fillStyle = '#3a2a1e'; c.fillRect(72, 42, 26, 96); c.fillStyle = '#e8b923'; c.fillRect(94, 90, 2, 3);
      // shelves of gloves
      for (let r = 0; r < 3; r++) {
        const y = 36 + r * 26; c.fillStyle = '#2a1c12'; c.fillRect(120, y + 14, w - 220, 3);
        for (let i = 0; i < (w - 220) / 14; i++) { const cols = ['#c23b3b', '#2c5fae', '#e8b923', '#2f7d4f', '#1c2140', '#e6dfcc']; c.fillStyle = OUTL; c.fillRect(124 + i * 14, y + 4, 9, 10); c.fillStyle = cols[(i + r) % 6]; c.fillRect(125 + i * 14, y + 5, 7, 8); c.fillStyle = '#f4efe1'; c.fillRect(125 + i * 14, y + 11, 7, 2); }
      }
      // jacket rack
      const rx = w - 92;
      c.fillStyle = '#9a9aa4'; c.fillRect(rx, 40, 80, 2); c.fillRect(rx + 2, 40, 2, 100); c.fillRect(rx + 76, 40, 2, 100);
      const jackets = ['#5c3f8e', '#2f7d4f', st.jacket ? null : '#1d2f52', '#7a2f3f', '#3a3a46'];
      jackets.forEach((jc, i) => { if (!jc) return; const x = rx + 6 + i * 14; c.fillStyle = OUTL; c.fillRect(x - 1, 43, 14, 40); c.fillStyle = jc; c.fillRect(x, 44, 12, 38); c.fillStyle = shade(jc, .2); c.fillRect(x, 44, 12, 2); if (jc === '#1d2f52') { c.fillStyle = '#d8cca8'; c.fillRect(x + 9, 46, 3, 30); c.fillStyle = '#7a3b2a'; c.fillRect(x + 9, 47, 1, 1); c.fillRect(x + 10, 48, 1, 1); } });
      // counter + register + radio
      c.fillStyle = '#3a2a1e'; c.fillRect(110, 112, 120, 28); c.fillStyle = '#5a4030'; c.fillRect(110, 110, 120, 4);
      c.fillStyle = '#2a2a33'; c.fillRect(196, 98, 22, 12); c.fillStyle = '#7ad7a0'; c.fillRect(199, 100, 10, 3);
      c.fillStyle = '#6a4a2a'; c.fillRect(128, 100, 20, 10); c.fillStyle = '#c9b98f'; c.fillRect(130, 102, 8, 6);
      // poster bin
      c.fillStyle = '#4a321f'; c.fillRect(240, 116, 26, 24); for (let i = 0; i < 4; i++) { c.fillStyle = ['#e9dfc4', '#c23b3b', '#e8b923', '#2c5fae'][i]; c.fillRect(243 + i * 5, 108 + (i % 2) * 2, 4, 10); }
    });
    ctx.drawImage(img, 0, 0);
    this.rainDraw(ctx, 14, 30, 48, 50, t, 1);
    // lamp
    this.glow(ctx, 170, 30, 26, '#ffd88a', .16);
    Gfx.rect(ctx, 168, 0, 1, 26, '#2a1c12'); Gfx.rect(ctx, 163, 26, 11, 4, '#2f7d4f');
    // radio note
    if (Math.floor(t * 2) % 2) Gfx.px(ctx, 140 + Math.sin(t * 3) * 3, 94 - (t * 8 % 8), '#e8b923');
    // door bell
    Gfx.rect(ctx, 84, 36, 3, 3, '#e8b923');
  },
  // -------------------------------------------------------------- CORRIDOR
  corridor(ctx, t, st = {}) {
    const W = G.W;
    const img = this.layer('corr' + (st.cleared ? 'c' : ''), W, 180, (c, w) => {
      Gfx.vgrad(c, 0, 0, w, 140, '#4a5248', '#3a4038', 5);
      for (let y = 20; y < 140; y += 12) { c.fillStyle = '#353b33'; c.fillRect(0, y, w, 1); }
      Gfx.vgrad(c, 0, 140, w, 40, '#4a4a4e', '#2a2a2e', 4);
      c.fillStyle = '#c9a52a'; c.fillRect(0, 158, w, 2);
      // pipes
      c.fillStyle = '#6a6250'; c.fillRect(0, 10, w, 4); c.fillStyle = '#8a7a5a'; c.fillRect(0, 10, w, 1); c.fillStyle = '#5a6a7a'; c.fillRect(0, 17, w, 3);
      // lockers
      for (let i = 0; i < 6; i++) {
        const x = 30 + i * 18; c.fillStyle = OUTL; c.fillRect(x - 1, 64, 18, 77);
        c.fillStyle = '#5a6a8a'; c.fillRect(x, 65, 16, 75);
        for (let k = 0; k < 3; k++) { c.fillStyle = '#3a4a6a'; c.fillRect(x + 4, 70 + k * 3, 8, 1); }
        if (st.cleared && (i === 2 || i === 4)) { c.fillStyle = '#1a1e26'; c.fillRect(x + 1, 66, 14, 73); c.fillStyle = '#5a6a8a'; c.fillRect(x + 14, 66, 3, 73); }
      }
      // breaker panel with tag
      c.fillStyle = '#7a7a72'; c.fillRect(150, 60, 22, 30); c.fillStyle = '#e9dfc4'; c.fillRect(154, 80, 14, 6);
      // service door
      c.fillStyle = '#2a2a2e'; c.fillRect(w - 70, 50, 46, 92); c.fillStyle = '#5a5a62'; c.fillRect(w - 67, 53, 40, 88); c.fillStyle = '#c9a52a'; c.fillRect(w - 33, 94, 4, 3);
      c.fillStyle = '#1e7a3a'; c.fillRect(w - 58, 40, 22, 8); Font.draw(c, 'EXIT', w - 56, 40, '#bfffc8');
    });
    ctx.drawImage(img, 0, 0);
    // flickering fluorescent tubes
    for (let i = 0; i < 3; i++) {
      const x = 40 + i * (G.W / 3), fl = i === 1 ? (Math.sin(t * 23) > .6 || Math.sin(t * 3.1) > .95 ? 0 : 1) : 1;
      Gfx.rect(ctx, x, 22, 40, 3, fl ? '#f0fff4' : '#6a6a6a');
      if (fl) { ctx.globalAlpha = .06; ctx.fillStyle = '#e0ffe8'; ctx.fillRect(x - 30, 25, 100, 120); ctx.globalAlpha = 1; }
    }
    // light under/through the door
    const open = st.door || 0;
    if (open > 0) {
      const dx = G.W - 67;
      ctx.globalAlpha = .9; Gfx.rect(ctx, dx, 53, Math.round(40 * open), 88, '#fffbe8');
      ctx.globalAlpha = .35; Gfx.poly(ctx, [[dx, 141], [dx + 40 * open, 141], [dx - 140, 180], [dx - 240 * open - 160, 180]], '#fffbe8'); ctx.globalAlpha = 1;
    } else Gfx.rect(ctx, G.W - 67, 140, 40, 1, '#fffbe8');
  },
  // -------------------------------------------------------------- HARBOR (title)
  harbor(ctx, t, st = {}) {
    const W = G.W;
    const img = this.layer('harbor', W, 180, (c, w) => {
      Gfx.vgrad(c, 0, 0, w, 110, '#04060f', '#1c2650', 10);
      const r = seeded(7); for (let i = 0; i < 60; i++) { c.fillStyle = r() > .7 ? '#c9d6e6' : '#5a6a9a'; c.fillRect(Math.floor(r() * w), Math.floor(r() * 70), 1, 1); }
      // hills
      c.fillStyle = '#0a0e1e'; Gfx.poly(c, [[0, 96], [w * .2, 84], [w * .45, 92], [w * .7, 80], [w, 90], [w, 110], [0, 110]], '#0a0e1e');
      // ferry terminal building across the water
      const bx = Math.round(w * .5 - 70);
      c.fillStyle = '#141a30'; c.fillRect(bx, 76, 140, 30);
      for (let x = 0; x <= 140; x++) { const y = 76 - Math.round(Math.sin(x / 140 * Math.PI) * 16); c.fillStyle = '#1c2442'; c.fillRect(bx + x, y, 1, 76 - y); }
      for (let i = 0; i < 12; i++) { c.fillStyle = i % 3 ? '#e8b923' : '#f4efe1'; c.fillRect(bx + 8 + i * 11, 88, 6, 5); }
      c.fillStyle = '#c23b3b'; c.fillRect(bx + 50, 70, 40, 7);
      Font.draw(c, 'C F L', bx + 70, 70, '#f4efe1', { align: 'center' });
      c.fillStyle = '#0a0e1e'; c.fillRect(0, 104, w, 3);
      Gfx.vgrad(c, 0, 106, w, 74, '#0b1430', '#03050c', 8);
    });
    ctx.drawImage(img, 0, 0);
    // reflections
    const bx = Math.round(G.W * .5 - 70);
    for (let i = 0; i < 12; i++) for (let k = 0; k < 8; k++) {
      const y = 110 + k * 7 + Math.round(Math.sin(t * 2 + k + i) * 1.2), w = 6 - k * .5 + Math.sin(t * 3 + i * k) * 2;
      if (w > 1) Gfx.rect(ctx, bx + 8 + i * 11 + Math.sin(t + k) * 2, y, w, 1, i % 3 ? 'rgba(232,185,35,.45)' : 'rgba(244,239,225,.4)');
    }
    // moon
    Gfx.circle(ctx, G.W - 60, 30, 9, '#e9e2c8'); Gfx.circle(ctx, G.W - 56, 28, 8, '#11183a');
    // lighthouse
    Gfx.rect(ctx, G.W - 26, 74, 6, 30, '#c9c2b2'); Gfx.rect(ctx, G.W - 26, 82, 6, 3, '#c23b3b'); Gfx.rect(ctx, G.W - 27, 70, 8, 4, '#2a2a33');
    const beam = Math.sin(t * 1.2);
    if (beam > 0) { ctx.globalAlpha = beam * .18; Gfx.poly(ctx, [[G.W - 23, 72], [G.W - 160, 52], [G.W - 160, 86]], '#fff2c0'); ctx.globalAlpha = 1; }
    Gfx.circle(ctx, G.W - 23, 72, 2, beam > 0 ? '#fff2c0' : '#8a7a4a');
    // pier posts + rain
    for (let i = 0; i < 5; i++) Gfx.rect(ctx, 10 + i * 26, 128 + i * 3, 5, 52, '#1a1410');
    Gfx.rect(ctx, 0, 126, 140, 4, '#2a1e16');
    this.rainDraw(ctx, 0, 0, G.W, 180, t, .5, 'rgba(150,170,220,.35)');
  },
  // -------------------------------------------------------------- FIGHT VENUE (world space)
  venue(ctx, camX, t, kind = 'local', worldW = 440) {
    const W = G.W;
    const V = VENUES[kind] || VENUES.local;
    if (V.out) return this.outdoor(ctx, camX, t, kind, worldW);
    // backdrop (parallax .3)
    const back = this.layer('venue_' + kind, W + 80, 180, (c, w) => {
      Gfx.vgrad(c, 0, 0, w, 120, V.sky1, V.sky2, 8);
      if (V.trusses) for (let k = 0; k < 2; k++) for (let x = 0; x < w; x++) { const yy = 14 + k * 10 + Math.round(Math.pow((x - w / 2) / (w / 2), 2) * 12); c.fillStyle = '#2b3350'; c.fillRect(x, yy, 1, 2); }
      if (V.bricks) this.bricks(c, 0, 0, w, 120, '#3a2622', '#22160f');
      // crowd silhouettes rows
      for (let r = 0; r < V.rows; r++) for (let x = 0; x < w; x += 4) {
        const y = 92 - r * 9 + ((x * 13 + r * 7) % 4);
        c.fillStyle = shade(V.crowd, -r * .12 + ((x * 7) % 3) * .03);
        c.fillRect(x, y, 3, 12); c.fillRect(x + 1, y - 3, 2, 3);
      }
      if (V.banner) { c.fillStyle = V.bannerC; c.fillRect(w / 2 - 80, 40, 160, 12); Font.draw(c, V.banner, w / 2, 42, '#f4efe1', { align: 'center' }); }
      // ad boards under the crowd: fills the strip between the stands and the mat
      Gfx.vgrad(c, 0, 104, w, 30, shade(V.crowd, -.35), shade(V.floor, -.45), 4);
      const ads = ['CORNERLIGHT', 'GREYHAVEN', 'SECOND ROUND', 'FERRY CO', 'JUNE\'S DINER'];
      for (let i = 0, x = 6; x < w; i++) { const t = ads[i % ads.length], tw = Font.width(t) + 10; c.fillStyle = i % 2 ? shade(V.floor, -.2) : shade(V.crowd, -.1); c.fillRect(x, 110, tw, 12); Font.draw(c, t, x + 5, 112, i % 2 ? '#c9c2b2' : '#e8b923'); x += tw + 6; }
    });
    ctx.drawImage(back, Math.round(-camX * .3 - 10), 0);
    // crowd bobbing heads
    if (V.rows) for (let i = 0; i < 26; i++) { const x = ((i * 31 - camX * .3) % (W + 20) + W + 20) % (W + 20) - 10, y = 86 + (i % 3) * -9 + Math.round(Math.abs(Math.sin(t * 4 + i)) * -1.5); Gfx.rect(ctx, x, y, 2, 2, shade(V.crowd, .15)); }
    // lights
    for (let i = 0; i < 5; i++) { const x = W * (i + .5) / 5; Gfx.rect(ctx, x - 4, 4, 8, 3, '#2a2a33'); this.glow(ctx, x, 8, 14, V.light, .18); }
    // canvas floor (world)
    const fy = 140;
    Gfx.vgrad(ctx, 0, fy - 8, W, 48, V.floor, shade(V.floor, -.35), 6);
    ctx.fillStyle = shade(V.floor, .15); ctx.fillRect(0, fy - 8, W, 1);
    // floor logo
    const lx = Math.round(worldW / 2 - camX);
    ctx.globalAlpha = .35; Font.draw(ctx, V.logo, lx, fy + 10, '#f4efe1', { align: 'center', scale: 2 }); ctx.globalAlpha = 1;
    // back fence (rail + mesh) spanning the cage
    const fx0 = Math.round(30 - camX), fx1 = Math.round(worldW - 30 - camX);
    ctx.fillStyle = 'rgba(160,170,190,.18)';
    for (let y = 70; y < fy - 8; y += 3) ctx.fillRect(fx0, y, fx1 - fx0, 1);
    for (let x = fx0; x < fx1; x += 3) ctx.fillRect(x, 70, 1, fy - 78);
    Gfx.rect(ctx, fx0, 68, fx1 - fx0, 3, '#2a2e3a'); Gfx.rect(ctx, fx0, 68, fx1 - fx0, 1, '#4a5060');
    for (let x = fx0; x <= fx1; x += 60) Gfx.rect(ctx, x, 68, 3, fy - 74, '#20242c');
  },
  outdoor(ctx, camX, t, kind, worldW) {
    const W = G.W, fy = 140, px = Math.round(-camX * .3 - 10), mx = Math.round(-camX * .6 - 20);
    const wet = this.rainy(), dim = this.weather === 'rain' ? .3 : this.weather === 'fog' ? .18 : this.weather === 'snow' ? .1 : 0;
    // base fill so no gap in a layer can ever show an old frame
    Gfx.vgrad(ctx, 0, 0, W, 140, ...({ coast: ['#3a2050', '#1e2a5a'], rooftop: ['#06061a', '#14142a'], docks: ['#1a2440', '#141c30'], cliff: ['#020414', '#060a1c'], ferry: ['#0a1430', '#1a2a50'], market: ['#0c0a1a', '#1e1412'], garage: ['#26282e', '#3a3c44'], forest: ['#0a1a24', '#14302a'] }[kind] || ['#0a0f22', '#1f2a4c']), 6);
    if (kind === 'coast') {
      ctx.drawImage(this.layer('o_coast', W + 80, 180, (c, w) => {
        Gfx.vgrad(c, 0, 0, w, 96, '#3a2050', '#ff9a4a', 12);
        Gfx.circle(c, Math.round(w * .62), 88, 18, '#ffd27a');
        for (let k = 0; k < 4; k++) { c.fillStyle = '#ff9a4a'; c.fillRect(Math.round(w * .62) - 20, 76 + k * 4, 40, 1); }
        c.fillStyle = '#2a1a3a'; Gfx.poly(c, [[0, 96], [40, 86], [70, 90], [100, 84], [130, 96]], '#3a2448'); Gfx.poly(c, [[w - 140, 96], [w - 90, 82], [w - 60, 88], [w, 80], [w, 96]], '#3a2448');
        Gfx.vgrad(c, 0, 96, w, 40, '#4a4a8a', '#1e2a5a', 6);
      }), px, 0);
      for (let i = 0; i < 18; i++) { const y = 98 + (i % 6) * 6, x = Math.round(W * .62 - 30 + ((i * 17 + t * 8 * (i % 3 + 1)) % 60)); ctx.globalAlpha = .5; Gfx.rect(ctx, x + px * 0 - 0, y, 4 + (i % 3) * 2, 1, '#ffd9a0'); }
      ctx.globalAlpha = 1;
      for (let i = 0; i < 3; i++) { const x = ((t * 14 + i * 120) % (W + 40)) - 20, y = 40 + i * 12 + Math.sin(t * 2 + i) * 3; Gfx.px(ctx, x, y, '#2a1a2a'); Gfx.px(ctx, x - 1, y - 1, '#2a1a2a'); Gfx.px(ctx, x + 1, y - 1, '#2a1a2a'); Gfx.px(ctx, x - 2, y - 1, '#2a1a2a'); Gfx.px(ctx, x + 2, y - 1, '#2a1a2a'); }
      // surf line
      for (let x = 0; x < W; x += 2) { const y = fy - 10 + Math.round(Math.sin(x / 9 + t * 2) * 1.5); Gfx.rect(ctx, x, y, 2, 1, 'rgba(240,240,255,.7)'); }
      Gfx.vgrad(ctx, 0, fy - 8, W, 48, '#e0bc84', '#a07a4a', 6);
      for (let i = 0; i < 40; i++) { const wxp = (i * 47) % worldW, x = Math.round(wxp - camX); if (x > -2 && x < W) Gfx.px(ctx, x, fy - 4 + (i * 7) % 30, i % 3 ? '#c9a46c' : '#f4e6c8'); }
    } else if (kind === 'rooftop') {
      ctx.drawImage(this.layer('o_roof', W + 80, 180, (c, w) => {
        Gfx.vgrad(c, 0, 0, w, 120, '#06061a', '#2a1a40', 10);
        const r = seeded(11); for (let i = 0; i < 50; i++) { c.fillStyle = '#8a90c0'; c.fillRect(Math.floor(r() * w), Math.floor(r() * 50), 1, 1); }
        for (let x = 0; x < w;) { const bw = 18 + Math.floor(r() * 26), bh = 30 + Math.floor(r() * 60); c.fillStyle = r() > .5 ? '#14142a' : '#1a1a34'; c.fillRect(x, 130 - bh, bw - 2, bh); for (let yy = 134 - bh; yy < 124; yy += 6) for (let xx = x + 3; xx < x + bw - 5; xx += 5) if (r() > .55) { c.fillStyle = r() > .3 ? '#e8c060' : '#9fd3ff'; c.fillRect(xx, yy, 2, 3); } x += bw; }
        c.fillStyle = '#0c0c1c'; c.fillRect(Math.round(w * .3), 56, 22, 18); c.fillRect(Math.round(w * .3) + 3, 74, 2, 20); c.fillRect(Math.round(w * .3) + 17, 74, 2, 20);
      }), px, 0);
      const on = Math.sin(t * 7) > -.7 || Math.sin(t * 23) > .5, nx = Math.round(W * .7 + px * .2);
      Gfx.rect(ctx, nx - 30, 40, 60, 14, '#1a0c1a');
      if (on) { this.glow(ctx, nx, 47, 22, '#ff4aa0', .2); }
      Font.draw(ctx, 'GREYHAVEN', nx, 43, on ? '#ff7ac0' : '#5a2a4a', { align: 'center' });
      Gfx.vgrad(ctx, 0, fy - 8, W, 48, '#3a3a44', '#1e1e26', 6);
      for (let k = 0; k < 6; k++) { const x = Math.round(k * 90 - camX); Gfx.rect(ctx, x, fy - 8, 1, 48, '#2a2a32'); }
      for (const wv of [120, 330]) { const x = Math.round(wv - camX); Gfx.rect(ctx, x, fy - 14, 10, 6, '#55555e'); Gfx.rect(ctx, x + 2, fy - 16, 6, 2, '#6a6a74'); }
    } else if (kind === 'docks') {
      ctx.drawImage(this.layer('o_docks', W + 80, 180, (c, w) => {
        Gfx.vgrad(c, 0, 0, w, 110, '#1a2440', '#6a6a8a', 10);
        c.fillStyle = '#141a2a'; c.fillRect(Math.round(w * .7), 20, 4, 90); c.fillRect(Math.round(w * .7) - 50, 20, 90, 4); c.fillRect(Math.round(w * .7) - 46, 24, 1, 30); c.fillRect(Math.round(w * .7) - 4, 24, 8, 6);
        c.fillStyle = '#1e2232'; Gfx.poly(c, [[20, 104], [170, 104], [160, 118], [30, 118]], '#22283a'); c.fillRect(60, 90, 40, 14); c.fillStyle = '#c23b3b'; c.fillRect(20, 112, 150, 2);
        Gfx.vgrad(c, 0, 116, w, 20, '#22304a', '#141c30', 4);
      }), px, 0);
      const cols = ['#a83a2a', '#2a5a8a', '#3a7a4a', '#c27a2a', '#6a3a7a'];
      for (let i = 0; i < 9; i++) for (let j = 0; j < (i % 3) + 1; j++) { const x = mx + i * 52, y = fy - 20 - j * 16; Gfx.rect(ctx, x, y, 48, 15, cols[(i + j * 2) % 5]); for (let k = 3; k < 46; k += 4) Gfx.rect(ctx, x + k, y + 1, 1, 13, shade(cols[(i + j * 2) % 5], -.2)); }
      Gfx.vgrad(ctx, 0, fy - 8, W, 48, '#6a6a70', '#3a3a40', 6);
      Gfx.rect(ctx, 0, fy - 7, W, 1, '#e8b923');
      if (wet) for (let i = 0; i < 6; i++) { const x = Math.round(i * 80 + 30 - camX); ctx.globalAlpha = .25; Gfx.rect(ctx, x, fy + 6 + (i % 3) * 8, 26, 2, '#9fb8e0'); ctx.globalAlpha = 1; }
    } else if (kind === 'cliff') {
      ctx.drawImage(this.layer('o_cliff', W + 80, 180, (c, w) => {
        Gfx.vgrad(c, 0, 0, w, 110, '#020414', '#1a2a5a', 10);
        const r = seeded(5); for (let i = 0; i < 70; i++) { c.fillStyle = r() > .7 ? '#e9e2c8' : '#5a6a9a'; c.fillRect(Math.floor(r() * w), Math.floor(r() * 80), 1, 1); }
        Gfx.circle(c, 50, 30, 10, '#e9e2c8'); Gfx.circle(c, 54, 27, 9, '#0a1030');
        Gfx.vgrad(c, 0, 104, w, 32, '#14204a', '#060a1c', 6);
        Gfx.poly(c, [[w - 120, 136], [w - 100, 96], [w - 40, 92], [w, 100], [w, 136]], '#141a10');
        c.fillStyle = '#d9d2c2'; c.fillRect(w - 64, 54, 10, 40); c.fillStyle = '#c23b3b'; c.fillRect(w - 64, 66, 10, 4); c.fillRect(w - 64, 80, 10, 4); c.fillStyle = '#2a2a33'; c.fillRect(w - 66, 48, 14, 6);
      }), px, 0);
      const lx = px + W + 80 - 59, beam = Math.sin(t * 1.1);
      if (beam > 0) { ctx.globalAlpha = beam * .2; Gfx.poly(ctx, [[lx, 51], [lx - 220, 30], [lx - 220, 74]], '#fff2c0'); ctx.globalAlpha = 1; }
      Gfx.circle(ctx, lx, 51, 3, beam > 0 ? '#fff2c0' : '#8a7a4a');
      for (let x = 0; x < W; x += 3) { const y = 124 + Math.round(Math.sin(x / 11 + t * 1.5) * 1); Gfx.rect(ctx, x, y, 2, 1, 'rgba(160,180,230,.3)'); }
      Gfx.vgrad(ctx, 0, fy - 8, W, 48, '#3a5a2a', '#2a2a1a', 6);
      for (let i = 0; i < 60; i++) { const x = Math.round((i * 29) % worldW - camX); if (x > -2 && x < W) Gfx.rect(ctx, x, fy - 9, 1, 2 + i % 3, '#5a8a3a'); }
    }
    else if (kind === 'ferry') {
      const sway = Math.sin(t * .9) * 2.5;
      ctx.drawImage(this.layer('o_ferry', W + 80, 180, (c, w) => {
        Gfx.vgrad(c, 0, 0, w, 100, '#0a1430', '#3a4a7a', 10);
        const r = seeded(21); for (let i = 0; i < 40; i++) { c.fillStyle = '#9aa8d0'; c.fillRect(Math.floor(r() * w), Math.floor(r() * 60), 1, 1); }
        c.fillStyle = '#141a30'; Gfx.poly(c, [[0, 100], [w * .3, 92], [w * .5, 98], [w * .8, 90], [w, 96], [w, 104], [0, 104]], '#121a34');
        for (let i = 0; i < 14; i++) { c.fillStyle = '#e8c060'; c.fillRect(Math.floor(w * .15 + i * 22), 97, 2, 2); }
      }), px, Math.round(sway) - 3);
      for (let x = 0; x < W; x += 2) { const y = 104 + Math.round(sway + Math.sin(x / 13 + t * 2.2) * 2); Gfx.rect(ctx, x, y, 2, 30, x % 6 ? '#1a2a50' : '#22346a'); }
      const sx = Math.round(W * .55 + px * .2); Gfx.rect(ctx, sx, 54, 16, 50, '#c23b3b'); Gfx.rect(ctx, sx, 60, 16, 4, '#f4efe1'); Gfx.rect(ctx, sx - 2, 50, 20, 4, '#2a2a33');
      for (let i = 0; i < 4; i++) { const k = (t * .4 + i * .25) % 1; ctx.globalAlpha = .3 * (1 - k); Gfx.circle(ctx, sx + 8 - k * 30, 46 - k * 30, 4 + k * 10, '#8a90a0'); } ctx.globalAlpha = 1;
      Gfx.vgrad(ctx, 0, fy - 8, W, 48, '#5a4a3a', '#3a2e24', 6);
      for (let k = 0; k < 30; k++) { const x = Math.round(k * 16 - camX); Gfx.rect(ctx, x, fy - 8, 1, 48, '#2e241c'); }
      Gfx.rect(ctx, 0, fy - 18, W, 2, '#d9d2c2'); for (let k = 0; k < 40; k++) Gfx.rect(ctx, Math.round(k * 14 - camX % 14), fy - 18, 2, 10, '#d9d2c2');
    } else if (kind === 'market') {
      ctx.drawImage(this.layer('o_market', W + 80, 180, (c, w) => {
        Gfx.vgrad(c, 0, 0, w, 120, '#0c0a1a', '#2a1a2a', 10);
        this.bricks(c, 0, 50, w, 70, '#3a2a28', '#1e1412');
        const r = seeded(33), cols = ['#c23b3b', '#2a7a5a', '#e8b923', '#3a5aa0', '#a04a8a'];
        for (let i = 0; i < 7; i++) { const x = 10 + i * 56; c.fillStyle = '#2a1e18'; c.fillRect(x, 92, 46, 30); const cc = cols[i % 5]; for (let k = 0; k < 46; k += 6) { c.fillStyle = k % 12 ? cc : '#f4efe1'; c.fillRect(x + k, 84, 6, 8); } for (let k = 0; k < 5; k++) { c.fillStyle = cols[Math.floor(r() * 5)]; c.fillRect(x + 4 + k * 8, 96, 5, 4); } }
      }), px, 0);
      for (let row = 0; row < 2; row++) for (let i = 0; i < 16; i++) { const x = Math.round(((i * 30 + row * 15) - camX * .45) % (W + 30) + W + 30) % (W + 30) - 15, y = 26 + row * 18 + Math.round(Math.sin(i * 1.7) * 3); Gfx.rect(ctx, x, y - 6, 1, 6, '#2a2224'); const on = Math.sin(t * 3 + i * 2 + row) > -.85; Gfx.circle(ctx, x, y, 3, on ? (i % 3 ? '#ff9a4a' : '#ffd27a') : '#5a3a2a'); if (on) this.glow(ctx, x, y, 7, '#ff9a4a', .1); }
      Gfx.vgrad(ctx, 0, fy - 8, W, 48, '#4a4048', '#2a242a', 6);
      for (let i = 0; i < 50; i++) { const x = Math.round((i * 23) % worldW - camX); if (x > -2 && x < W) Gfx.rect(ctx, x, fy - 4 + (i * 11) % 30, 3, 1, '#3a3238'); }
    } else if (kind === 'garage') {
      ctx.drawImage(this.layer('o_garage', W + 80, 180, (c, w) => {
        Gfx.vgrad(c, 0, 0, w, 130, '#26282e', '#3a3c44', 8);
        c.fillStyle = '#1e2026'; c.fillRect(0, 0, w, 16);
        for (let i = 0; i < 6; i++) { const x = 20 + i * 76; c.fillStyle = '#4a4c54'; c.fillRect(x, 16, 16, 114); c.fillStyle = '#e8b923'; for (let k = 0; k < 4; k++) c.fillRect(x, 100 + k * 6, 16, 3); c.fillStyle = '#f4efe1'; Font.draw(c, 'P' + (i + 1), x + 8, 40, '#c9c2b2', { align: 'center' }); }
        const cars = ['#a83a2a', '#2a5a8a', '#c9c2b2', '#3a6a3a', '#2a2a2a'];
        for (let i = 0; i < 5; i++) { const x = 44 + i * 76; c.fillStyle = cars[i]; c.fillRect(x, 112, 40, 12); c.fillRect(x + 8, 104, 24, 9); c.fillStyle = '#7a9ac0'; c.fillRect(x + 10, 106, 9, 6); c.fillRect(x + 21, 106, 9, 6); c.fillStyle = '#111'; c.fillRect(x + 5, 122, 8, 5); c.fillRect(x + 27, 122, 8, 5); }
      }), px, 0);
      for (let i = 0; i < 5; i++) { const x = Math.round(W * (i + .5) / 5), on = !(i === 2 && Math.sin(t * 17) > .6 && Math.sin(t * 3) > 0); Gfx.rect(ctx, x - 12, 18, 24, 2, on ? '#e9f4ff' : '#5a6070'); if (on) this.glow(ctx, x, 20, 16, '#e9f4ff', .1); }
      Gfx.vgrad(ctx, 0, fy - 8, W, 48, '#55575e', '#33353a', 6);
      for (let k = 0; k < 10; k++) { const x = Math.round(k * 60 - camX); Gfx.rect(ctx, x, fy - 6, 2, 40, '#e8e0c0'); }
    } else if (kind === 'forest') {
      ctx.drawImage(this.layer('o_forest', W + 80, 180, (c, w) => {
        Gfx.vgrad(c, 0, 0, w, 120, '#0a1a24', '#2a4a4a', 10);
        Gfx.circle(c, Math.round(w * .7), 30, 11, '#e9e2c8');
        const tree = (x, y, h, col) => { for (let k = 0; k < 5; k++) { const ww = (5 - k) * h / 9; Gfx.poly(c, [[x, y - h + k * h / 6 - 4], [x - ww, y - h + k * h / 6 + h / 4], [x + ww, y - h + k * h / 6 + h / 4]], col); } c.fillStyle = '#2a1e14'; c.fillRect(x - 2, y - 6, 4, 8); };
        const r = seeded(9); for (let i = 0; i < 16; i++) tree(Math.floor(r() * w), 110, 50 + r() * 30, '#14302a');
        for (let i = 0; i < 12; i++) tree(Math.floor(r() * w), 128, 60 + r() * 30, '#1a3e2e');
      }), px, 0);
      for (let i = 0; i < 14; i++) { const x = (i * 41 + Math.sin(t * .7 + i) * 18 + W) % W, y = 70 + (i * 23) % 60 + Math.sin(t * 1.3 + i * 2) * 6; if (Math.sin(t * 2 + i * 3) > 0) { Gfx.px(ctx, x, y, '#e8ff9a'); this.glow(ctx, x, y, 3, '#e8ff9a', .2); } }
      Gfx.vgrad(ctx, 0, fy - 8, W, 48, this.weather === 'snow' ? '#c9d6e6' : '#2e4a24', this.weather === 'snow' ? '#8a9ab0' : '#1e2a16', 6);
      for (let i = 0; i < 50; i++) { const x = Math.round((i * 31) % worldW - camX); if (x > -2 && x < W) Gfx.rect(ctx, x, fy - 9, 1, 2 + i % 3, this.weather === 'snow' ? '#e9f0fa' : '#4a7a32'); }
    }
    else if (!this.nature(ctx, camX, t, kind, worldW, px)) this.more(ctx, camX, t, kind, worldW, px);
    this.crowd(ctx, camX, t, kind);
    const V = VENUES[kind] || {};
    if (V.covered) return;
    if (dim) { ctx.fillStyle = `rgba(14,20,34,${dim})`; ctx.fillRect(0, 0, W, fy - 8); }
    this.rainDraw(ctx, 0, 0, W, 180, t, .55, 'rgba(170,190,230,.45)');
  },
  outdoorFront(ctx, camX, worldW, kind) {
    for (const wx of [18, worldW - 18]) { // props sit outside the fighting area so they never cover a fighter
      const x = Math.round(wx - camX), d = wx < 100 ? -1 : 1, bx = d < 0 ? x - 22 : x;
      if (kind === 'coast') { Gfx.rect(ctx, x - 2, 120, 5, 32, '#6a4a2a'); Gfx.rect(ctx, x - 1, 120, 1, 32, '#8a6a4a'); Gfx.rect(ctx, bx, 128, 24, 2, '#c9b08a'); Gfx.rect(ctx, bx, 138, 24, 2, '#c9b08a'); }
      else if (kind === 'rooftop') { Gfx.rect(ctx, bx, 118, 24, 34, '#5a5a66'); Gfx.rect(ctx, bx, 118, 24, 2, '#7a7a86'); for (let k = 0; k < 4; k++) Gfx.rect(ctx, bx + 3, 124 + k * 6, 18, 1, '#3a3a44'); }
      else if (kind === 'docks') { const c = d < 0 ? '#2a5a8a' : '#a83a2a'; Gfx.rect(ctx, bx - 10, 90, 34, 62, c); for (let k = 2; k < 32; k += 4) Gfx.rect(ctx, bx - 8 + k, 92, 1, 58, shade(c, -.25)); }
      else if (kind === 'ferry') { Gfx.rect(ctx, bx, 112, 24, 4, '#d9d2c2'); Gfx.rect(ctx, bx + 10, 116, 4, 36, '#b9b2a2'); Gfx.circle(ctx, bx + 12, 128, 7, '#f4efe1'); Gfx.circle(ctx, bx + 12, 128, 4, '#c23b3b'); }
      else if (kind === 'market') { Gfx.rect(ctx, bx - 4, 126, 30, 26, '#5a4030'); Gfx.rect(ctx, bx - 4, 126, 30, 2, '#7a5a40'); for (let k = 0; k < 4; k++) Gfx.circle(ctx, bx + 2 + k * 7, 124, 3, ['#ff9a4a', '#e8b923', '#c23b3b', '#9fffb0'][k]); }
      else if (kind === 'garage') { Gfx.rect(ctx, bx + 4, 96, 16, 56, '#5a5c64'); for (let k = 0; k < 4; k++) Gfx.rect(ctx, bx + 4, 132 + k * 5, 16, 2, '#e8b923'); }
      else if (kind === 'forest') { Gfx.rect(ctx, bx - 4, 132, 34, 8, '#4a3020'); Gfx.circle(ctx, bx - 4, 136, 4, '#6a4a30'); Gfx.rect(ctx, bx + 2, 128, 4, 24, '#3a2414'); }
      else if (this.natureFront(ctx, kind, bx)) { /* nature maps */ }
      else if (this.moreFront(ctx, kind, bx)) { /* v1.17 maps */ }
      else if (kind === 'cliff') { Gfx.poly(ctx, [[bx - 6, 152], [bx + 2, 124], [bx + 16, 118], [bx + 28, 130], [bx + 30, 152]], '#4a4a52'); Gfx.rect(ctx, bx + 6, 124, 8, 2, '#6a6a74'); }
    }
  },
  venueFront(ctx, camX, worldW = 440, kind) {
    const V = VENUES[kind];
    if (V && V.out) return this.outdoorFront(ctx, camX, worldW, kind);
    // the side fence panels fighters get pinned against
    for (const wx of [30, worldW - 30]) {
      const x = Math.round(wx - camX);
      Gfx.rect(ctx, x - 2, 56, 5, 96, '#15181f'); Gfx.rect(ctx, x - 1, 56, 1, 96, '#4a5060');
      ctx.fillStyle = 'rgba(190,200,215,.22)';
      const dir = wx < 100 ? -1 : 1;
      for (let y = 60; y < 150; y += 3) ctx.fillRect(x + (dir < 0 ? -16 : 3), y, 14, 1);
      Gfx.rect(ctx, x - 6, 148, 12, 4, '#c23b3b');
    }
  },
};
const VENUES = {
  // sandbox maps (Quick Fight): outdoors, no cage, weather on top
  coast: { out: true, n: 'COAST' },
  rooftop: { out: true, n: 'ROOFTOP' },
  docks: { out: true, n: 'DOCKS' },
  cliff: { out: true, n: 'LIGHTHOUSE CLIFF' },
  ferry: { out: true, n: 'FERRY DECK' },
  market: { out: true, n: 'NIGHT MARKET' },
  garage: { out: true, covered: true, n: 'PARKING GARAGE' },
  forest: { out: true, n: 'PINE CLEARING' },
  gym: { sky1: '#2a1c1a', sky2: '#3a2622', rows: 0, crowd: '#2a2224', light: '#ffd88a', floor: '#2b3a5e', logo: 'MARLOW', bricks: true },
  local: { sky1: '#0a0f22', sky2: '#1f2a4c', rows: 3, crowd: '#2a2a3a', light: '#ffe2a0', floor: '#3a3f52', logo: 'GREYHAVEN', trusses: true, banner: 'CFL LOCAL CARD', bannerC: '#2c5fae' },
  terminal: { sky1: '#0a0f22', sky2: '#24305a', rows: 4, crowd: '#30283a', light: '#ffd88a', floor: '#2f3a5a', logo: 'FERRY BELT', trusses: true, banner: 'THE FERRY BELT', bannerC: '#c23b3b' },
  tv: { sky1: '#100818', sky2: '#2a1838', rows: 5, crowd: '#3a2440', light: '#ffffff', floor: '#2a2a3a', logo: 'CFL LIVE', trusses: true, banner: 'COAST FIGHTING LEAGUE', bannerC: '#7a2f3f' },
  defense: { sky1: '#050a10', sky2: '#14303a', rows: 5, crowd: '#22343e', light: '#e9f4ff', floor: '#1e3038', logo: 'CFL TITLE', trusses: true, banner: 'FIRST DEFENSE', bannerC: '#1f7f7a' },
  hometown: { sky1: '#140a08', sky2: '#3a2418', rows: 4, crowd: '#3a2a22', light: '#ffd88a', floor: '#3a3a44', logo: 'GREYHAVEN', trusses: true, banner: 'HOMETOWN NIGHT', bannerC: '#b5582b' },
  title: { sky1: '#06040c', sky2: '#2a1020', rows: 5, crowd: '#40202e', light: '#ffe2a0', floor: '#3a1e2a', logo: 'CFL TITLE', trusses: true, banner: 'LAST BOAT HOME', bannerC: '#b8862a' },
};
