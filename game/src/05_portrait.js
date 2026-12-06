// ---------------------------------------------------------------------------
// Portraits: 40x44 hand-shaped faces with neutral / amused / angry / vulnerable
// expressions, blinking and talk flaps. Recurring cast have signature details.
// ---------------------------------------------------------------------------
const PORTRAIT_EXTRA = {
  ada: { age: 2, glasses: 'half', collar: 'satin', c1: '#1f7f7a', c2: '#e8b923', earring: null, bg: '#1d3b3e' },
  june: { age: 1, collar: 'apron', c1: '#b8433b', c2: '#efe9dc', pencil: true, bg: '#4a2326' },
  soap: { age: 2, collar: 'cardigan', c1: '#6b6f52', c2: '#efebe1', towel: true, bg: '#2b2f25' },
  kit: { age: 0, collar: 'hoodie', c1: '#9c3a33', c2: '#e9e3d4', earring: '#f2c14e', bg: '#3a2030', freckles: true },
  victor: { age: 1, glasses: 'rect', collar: 'suit', c1: '#24283a', c2: '#e9e6df', tie: '#8c2a2a', bg: '#20222c' },
  lane: { age: 0, collar: 'blazer', c1: '#7a2f3f', c2: '#d9d3e6', headset: true, bg: '#2f1f2a' },
  okafor: { age: 1, glasses: 'round', collar: 'vest', c1: '#5a4a32', c2: '#c9b98f', bg: '#6f8a7a' },
  moreno: { age: 0, collar: 'tank', c1: '#b5582b', c2: '#2b2c35', scar: true, bg: '#5a6a80' },
  grady: { age: 2, collar: 'robe', c1: '#e6dfcc', c2: '#38405e', bg: '#2a2c35' },
  bram: { age: 0, collar: 'giant', c1: '#5c1d2b', c2: '#e8b923', bg: '#a8683e' },
  sora: { age: 0, collar: 'hoodie', c1: '#2f7d4f', c2: '#e2d59c', earring: '#c9d6e6', bg: '#16302a' },
  jett: { age: 0, collar: 'robe', c1: '#c23b3b', c2: '#f4efe1', bg: '#341818', smug: true },
  player: { age: 0, bg: '#1b2440' },
  ref: { age: 1, collar: 'tank', c1: '#1d1d24', c2: '#e9e6df', bg: '#222' },
};
const Portrait = {
  cache: {},
  get(id, look, expr = 'neutral', blink = false, talk = false) {
    const key = id + '|' + expr + '|' + (blink ? 1 : 0) + (talk ? 1 : 0) + '|' + (id === 'player' ? lookKey(look) : '');
    if (this.cache[key]) return this.cache[key];
    const [cv, c] = makeCanvas(40, 44);
    this.render(c, id, look, expr, blink, talk);
    if (Object.keys(this.cache).length > 300) this.cache = {};
    return this.cache[key] = cv;
  },
  render(c, id, look, expr, blink, talk) {
    const X = Object.assign({}, PORTRAIT_EXTRA[id] || PORTRAIT_EXTRA.player);
    if (id === 'player' || !PORTRAIT_EXTRA[id]) {
      const cr = CORNERS[look.corner || 0];
      const robe = look.robe;
      X.collar = robe === 'none' ? 'bare' : robe === 'ferry' ? 'ferry' : robe === 'towel' ? 'towel' : robe === 'hoodie' ? 'hoodie' : 'robe';
      X.c1 = { hoodie: shade(cr.a, -.35), satin: cr.a, slicker: '#e2b225', marlow: '#1f7f7a', ferry: '#1d2f52', towel: '#efebe1' }[robe] || cr.a;
      X.c2 = { marlow: '#e8b923', ferry: '#d8cca8', slicker: '#5a4510' }[robe] || cr.b;
    }
    const skin = look.skinHex || SKIN[look.skin | 0], sD = shade(skin, -.22), sDD = shade(skin, -.42), sH = shade(skin, .16);
    const hc = look.hairHex || HAIRC[look.hairColor | 0], hD = shade(hc, -.3), hL = shade(hc, .3);
    const R = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
    const poly = (pts, col) => Gfx.poly(c, pts, col);
    const opoly = (pts, col) => { Gfx.outlinePoly(c, pts, OUTL); Gfx.poly(c, pts, col); };
    const ell = (cx, cy, rx, ry, col) => { c.fillStyle = col; for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) { const dy = (y + .5 - cy) / ry; if (Math.abs(dy) > 1) continue; const dx = Math.sqrt(1 - dy * dy) * rx; const x0 = Math.round(cx - dx), x1 = Math.round(cx + dx); if (x1 > x0) c.fillRect(x0, y, x1 - x0, 1); } };
    const face = look.face | 0;
    const cx = 20, cy = 18;
    const rx = [9.6, 10, 9, 10][face], ry = [10.5, 10.5, 12, 10.5][face];
    // background panel
    R(0, 0, 40, 44, X.bg || '#1b2440');
    for (let y = 0; y < 44; y += 2) R(0, y, 40, 1, shade(X.bg || '#1b2440', -.12));
    const hair = look.hair || 'bald';
    // back hair
    if (hair === 'afro') { ell(cx, cy - 3, 15, 13, OUTL); ell(cx, cy - 3, 14, 12, hc); for (let i = 0; i < 6; i++) R(cx - 11 + i * 4, cy - 13 + (i % 2) * 2, 2, 1, hL); }
    if (hair === 'long') { opoly([[cx - 11, cy - 6], [cx + 11, cy - 6], [cx + 12, cy + 18], [cx - 12, cy + 18]], hD); }
    if (hair === 'braids') { for (let s of [-1, 1]) for (let i = 0; i < 3; i++) { R(cx + s * (10 + i) - 1, cy - 2 + i * 2, 2, 16, OUTL); R(cx + s * (10 + i) - 1 + (s < 0 ? 1 : 0), cy - 2 + i * 2, 1, 15, hc); } }
    if (hair === 'ponytail') { opoly([[cx + 8, cy - 8], [cx + 15, cy - 2], [cx + 14, cy + 13], [cx + 10, cy + 4]], hc); }
    // clothing / shoulders
    const sh = [[0, 44], [3, 35], [11, 31], [29, 31], [37, 35], [40, 44]];
    const collar = X.collar || 'bare';
    if (collar === 'bare') { opoly(sh, skin); R(6, 39, 4, 1, sD); R(29, 39, 4, 1, sD); }
    else if (collar === 'giant') { opoly([[0, 44], [0, 30], [8, 26], [32, 26], [40, 30], [40, 44]], X.c1); poly([[12, 31], [20, 44], [28, 31], [28, 30], [12, 30]], skin); R(11, 30, 2, 14, X.c2); R(27, 30, 2, 14, X.c2); R(0, 29, 40, 1, shade(X.c1, .2)); }
    else {
      opoly(sh, X.c1);
      if (collar === 'satin') { poly([[14, 31], [20, 40], [26, 31]], '#2a2733'); R(13, 31, 1, 10, X.c2); R(26, 31, 1, 10, X.c2); R(4, 36, 6, 1, shade(X.c1, .25)); Font.draw(c, 'M', 30, 35, X.c2); }
      if (collar === 'apron') { R(11, 31, 3, 13, X.c2); R(26, 31, 3, 13, X.c2); poly([[15, 31], [20, 36], [25, 31]], skin); R(17, 40, 6, 1, shade(X.c1, -.3)); }
      if (collar === 'cardigan') { poly([[15, 31], [20, 39], [25, 31]], '#d9d3c3'); for (let y = 33; y < 44; y += 3) R(19, y, 2, 1, '#3a3a2a'); }
      if (collar === 'hoodie') { opoly([[8, 33], [13, 29], [27, 29], [32, 33], [26, 36], [14, 36]], shade(X.c1, .1)); R(16, 36, 1, 6, X.c2); R(23, 36, 1, 6, X.c2); }
      if (collar === 'suit' || collar === 'blazer') { poly([[14, 31], [20, 42], [26, 31]], X.c2); if (X.tie) { R(19, 33, 2, 9, X.tie); R(18, 32, 4, 2, X.tie); } R(13, 31, 2, 8, shade(X.c1, .2)); R(25, 31, 2, 8, shade(X.c1, .2)); }
      if (collar === 'vest') { poly([[14, 31], [20, 40], [26, 31]], X.c2); for (let y = 34; y < 44; y += 3) R(20, y, 1, 1, '#2a2218'); }
      if (collar === 'tank') { poly([[13, 31], [20, 36], [27, 31]], skin); R(10, 31, 3, 12, skin); R(27, 31, 3, 12, skin); }
      if (collar === 'robe') { poly([[14, 31], [20, 41], [26, 31]], skin); R(13, 31, 2, 12, X.c2); R(25, 31, 2, 12, X.c2); R(4, 37, 5, 1, shade(X.c1, .25)); }
      if (collar === 'ferry') { poly([[15, 31], [20, 38], [25, 31]], skin); R(30, 33, 10, 11, X.c2); R(30, 33, 1, 11, '#7a3b2a'); R(31, 36, 1, 1, '#f4efe1'); R(31, 40, 1, 1, '#f4efe1'); R(8, 36, 4, 2, '#c9a56b'); }
      if (collar === 'towel') { opoly([[3, 35], [11, 30], [16, 33], [12, 44], [4, 44]], '#efebe1'); opoly([[24, 33], [29, 30], [37, 35], [36, 44], [28, 44]], '#efebe1'); }
    }
    if (X.towel) opoly([[24, 31], [31, 30], [37, 35], [35, 44], [27, 44]], X.c2);
    // neck
    R(16, 26, 8, 7, sD); R(16, 31, 8, 1, sDD);
    // head
    ell(cx, cy, rx + 1, ry + 1, OUTL);
    // jaw shapes
    if (face === 1) { opoly([[cx - 9, cy + 2], [cx + 9, cy + 2], [cx + 8, cy + 9], [cx + 4, cy + 11], [cx - 4, cy + 11], [cx - 8, cy + 9]], skin); }
    if (face === 3) { opoly([[cx - 9, cy + 1], [cx + 9, cy + 1], [cx + 5, cy + 8], [cx, cy + 11], [cx - 5, cy + 8]], skin); }
    ell(cx, cy, rx, ry, skin);
    if (face === 1) poly([[cx - 9, cy + 2], [cx + 9, cy + 2], [cx + 8, cy + 9], [cx + 4, cy + 11], [cx - 4, cy + 11], [cx - 8, cy + 9]], skin);
    if (face === 3) poly([[cx - 9, cy + 1], [cx + 9, cy + 1], [cx + 5, cy + 8], [cx, cy + 11], [cx - 5, cy + 8]], skin);
    // shading on the shadow side + cheek light
    for (let y = cy - 6; y < cy + ry - 1; y++) { const dy = (y + .5 - cy) / ry; const dx = Math.sqrt(Math.max(0, 1 - dy * dy)) * rx; R(Math.round(cx - dx), y, 2, 1, sD); }
    R(cx + 5, cy + 1, 2, 1, sH);
    // ears
    ell(cx - rx, cy + 2, 2, 3, OUTL); ell(cx - rx, cy + 2, 1.4, 2.4, sD); R(Math.round(cx - rx) , cy + 1, 1, 2, sDD);
    ell(cx + rx, cy + 2, 1.6, 2.8, OUTL); ell(cx + rx - .3, cy + 2, 1, 2.2, skin);
    // age lines
    if (X.age >= 1) { R(cx - 6, cy + 4, 2, 1, sD); R(cx + 5, cy + 4, 2, 1, sD); }
    if (X.age >= 2) { R(cx - 4, cy - 7, 8, 1, sD); R(cx - 3, cy + 7, 1, 2, sD); R(cx + 4, cy + 7, 1, 2, sD); }
    if (X.freckles) { for (const [x, y] of [[-5, 4], [-3, 5], [5, 4], [7, 5], [6, 3]]) R(cx + x, cy + y, 1, 1, sDD); }
    if (X.scar || look.scar) { R(cx + 6, cy - 5, 1, 4, '#e8b0a0'); }
    // ---- expression
    const ex = expr;
    const eyeY = cy + 1, lx = cx - 5, rxE = cx + 4;
    const brow = look.brow | 0, bc = shade(hc, -.2), bw = brow === 1 ? 2 : 1;
    const drawBrow = (x, side) => {
      // side: -1 left brow, 1 right brow. tilt >0 lowers inner end (angry)
      let tilt = ex === 'angry' ? 2 : ex === 'vulnerable' ? -2 : ex === 'amused' ? -.5 : 0;
      if (brow === 2) tilt += .8; if (brow === 3 && ex === 'neutral') tilt -= .7;
      const raise = ex === 'amused' ? -1 : ex === 'vulnerable' ? -1 : 0;
      for (let i = 0; i < 5; i++) {
        const inner = side < 0 ? i / 4 : 1 - i / 4;
        const arch = brow === 3 ? -Math.round(Math.sin(i / 4 * Math.PI) * 1) : 0;
        const y = Math.round(eyeY - 4 + raise + tilt * (inner - .5) + arch);
        R(x - 1 + i, y, 1, bw, bc);
      }
    };
    if (blink && ex !== 'amused') { R(lx, eyeY + 1, 4, 1, sDD); R(rxE, eyeY + 1, 4, 1, sDD); }
    else if (ex === 'amused') {
      for (const x of [lx, rxE]) { R(x, eyeY + 1, 1, 1, OUTL); R(x + 1, eyeY, 2, 1, OUTL); R(x + 3, eyeY + 1, 1, 1, OUTL); }
    } else {
      const h = ex === 'angry' ? 1 : 2;
      for (const [x, w] of [[lx, 4], [rxE, 4]]) {
        R(x, eyeY + (ex === 'angry' ? 1 : 0), w, h, '#f1ece2');
        const ix = x + (x === lx ? 2 : 1) + (ex === 'vulnerable' ? 0 : 0);
        R(ix, eyeY + (ex === 'angry' ? 1 : 0), 2, h, '#2a1c1e');
        R(x, eyeY - 1 + (ex === 'angry' ? 1 : 0), w, 1, OUTL);
        if (ex !== 'angry') R(ix, eyeY, 1, 1, '#ffffff');
        if (ex === 'vulnerable') { R(x + 1, eyeY + 2, 2, 1, '#9fd3ff'); }
      }
    }
    drawBrow(lx + 1, -1); drawBrow(rxE + 1, 1);
    if (X.age >= 2 && !blink) { R(lx, eyeY + 3, 3, 1, sD); R(rxE + 1, eyeY + 3, 3, 1, sD); }
    // nose
    const nose = look.nose | 0, nx = cx + 1;
    if (nose === 0) { R(nx, eyeY + 1, 1, 5, sD); R(nx - 1, eyeY + 6, 3, 1, sDD); R(nx + 1, eyeY + 5, 1, 1, sH); }
    if (nose === 1) { R(nx, eyeY + 1, 1, 2, sD); R(nx + 1, eyeY + 2, 1, 3, sD); R(nx - 1, eyeY + 6, 3, 1, sDD); R(nx + 2, eyeY + 5, 1, 1, sDD); }
    if (nose === 2) { R(nx - 1, eyeY + 5, 3, 1, sDD); R(nx, eyeY + 4, 1, 1, sH); }
    if (nose === 3) { R(nx, eyeY + 1, 1, 2, sD); R(nx - 1, eyeY + 3, 1, 2, sD); R(nx - 1, eyeY + 6, 3, 1, sDD); }
    // mouth
    const my = cy + 9 - (face === 2 ? -1 : 0);
    const mouthC = '#5a1e24';
    if (talk && ex !== 'angry') { R(cx - 2, my - 1, 5, 2, mouthC); R(cx - 1, my - 1, 3, 1, '#f1ece2'); }
    else if (ex === 'amused') { R(cx - 3, my - 1, 1, 1, mouthC); R(cx - 2, my, 5, 1, mouthC); R(cx + 3, my - 1, 1, 1, mouthC); if (X.smug) R(cx + 3, my - 2, 1, 1, mouthC); }
    else if (ex === 'angry') { R(cx - 3, my, 7, 1, mouthC); R(cx - 2, my - 1, 5, 1, '#e8e1d4'); R(cx - 3, my - 1, 1, 1, mouthC); R(cx + 3, my - 1, 1, 1, mouthC); }
    else if (ex === 'vulnerable') { R(cx - 1, my, 3, 1, mouthC); R(cx - 2, my + 1, 1, 1, mouthC); R(cx + 2, my + 1, 1, 1, mouthC); R(cx - 6, cy + 5, 2, 1, '#e3908a'); R(cx + 5, cy + 5, 2, 1, '#e3908a'); }
    else { R(cx - 2, my, 5, 1, mouthC); if (X.smug) R(cx + 3, my - 1, 1, 1, mouthC); }
    // facial hair
    const fh = look.facial || 'none';
    if (fh === 'stubble') for (let y = cy + 5; y < cy + ry; y++) for (let x = cx - 7; x < cx + 8; x++) if ((x + y) % 2 === 0 && Math.hypot((x - cx) / rx, (y - cy) / ry) < .98) R(x, y, 1, 1, shade(skin, -.3));
    if (fh === 'mustache') { R(cx - 4, my - 2, 9, 2, hc); R(cx - 4, my - 1, 1, 2, hc); R(cx + 4, my - 1, 1, 2, hc); R(cx - 2, my - 2, 5, 1, hL); }
    if (fh === 'beard') { poly([[cx - rx + .5, cy + 1], [cx - rx + 3, cy + 6], [cx - 4, my - 1], [cx + 4, my - 1], [cx + rx - 3, cy + 6], [cx + rx - .5, cy + 1], [cx + rx - 1.5, cy + 8], [cx + 3, cy + ry + 2], [cx - 3, cy + ry + 2], [cx - rx + 1.5, cy + 8]], hc); R(cx - 3, my - 1, 7, 2, '#5a1e24'); R(cx - 4, my - 2, 9, 1, hc); R(cx - 2, cy + ry, 5, 1, hL); }
    if (fh === 'goatee') { R(cx - 2, my + 2, 5, 3, hc); R(cx - 3, my - 2, 7, 1, hc); }
    // front hair
    const cap = (top, side) => { ell(cx, cy - ry + top + 4.5, rx + 1, 6 + side, hc); R(cx - rx, cy - 4, 2, 4 + side, hc); R(cx + rx - 2, cy - 4, 2, 3 + side, hc); };
    if (hair === 'bald') { R(cx - 3, cy - ry + 2, 3, 1, sH); R(cx - 4, cy - ry + 3, 1, 1, sH); }
    if (hair === 'buzz') { for (let y = cy - ry; y < cy - 5; y++) for (let x = cx - rx; x < cx + rx; x++) if (((x + y) & 1) === 0 && Math.hypot((x - cx) / rx, (y - cy) / ry) < 1) R(x, y, 1, 1, hc); R(cx - rx + 1, cy - 6, 1, 3, hc); }
    if (hair === 'crop') { cap(0, 0); R(cx - 6, cy - 6, 9, 2, hc); R(cx - 6, cy - 4, 2, 1, hc); R(cx - 3, cy - ry + 2, 5, 1, hL); }
    if (hair === 'mohawk') { opoly([[cx - 2, cy - ry - 5], [cx + 3, cy - ry - 6], [cx + 4, cy - 5], [cx - 3, cy - 5]], hc); R(cx - 1, cy - ry - 4, 2, 6, hL); for (let y = cy - 8; y < cy - 2; y += 2) { R(cx - rx + 1, y, 1, 1, shade(skin, -.3)); R(cx + rx - 2, y, 1, 1, shade(skin, -.3)); } }
    if (hair === 'bun') { ell(cx - 1, cy - ry - 2, 4.5, 3.5, OUTL); ell(cx - 1, cy - ry - 2, 3.5, 2.6, hc); R(cx - 2, cy - ry - 3, 2, 1, hL); cap(0, -1); R(cx - 4, cy - ry + 2, 7, 1, hL); }
    if (hair === 'ponytail') { cap(0, 0); R(cx - 7, cy - 6, 6, 2, hc); R(cx + 1, cy - 7, 6, 2, hc); R(cx - 2, cy - ry + 2, 4, 1, hL); }
    if (hair === 'afro') { R(cx - rx + 1, cy - 6, 2 * rx - 2, 3, hc); R(cx - 4, cy - 7, 3, 1, hL); }
    if (hair === 'swept') { cap(0, 0); opoly([[cx - 8, cy - 5], [cx - 2, cy - ry - 2], [cx + 9, cy - ry], [cx + 10, cy - 4], [cx + 2, cy - 7]], hc); R(cx - 1, cy - ry - 1, 6, 1, hL); }
    if (hair === 'braids') { cap(0, 0); for (let x = cx - 7; x < cx + 8; x += 3) R(x, cy - ry + 1, 1, 6, hD); }
    if (hair === 'long') { cap(0, 1); R(cx - 1, cy - ry + 1, 1, 7, hD); R(cx - 6, cy - ry + 2, 4, 1, hL); }
    // accessories
    if (X.glasses === 'half') { R(lx - 1, eyeY + 2, 6, 1, '#cfd6e6'); R(rxE - 1, eyeY + 2, 6, 1, '#cfd6e6'); R(lx - 1, eyeY + 3, 1, 1, '#cfd6e6'); R(lx + 4, eyeY + 3, 1, 1, '#cfd6e6'); R(rxE - 1, eyeY + 3, 1, 1, '#cfd6e6'); R(rxE + 4, eyeY + 3, 1, 1, '#cfd6e6'); R(cx - 1, eyeY + 2, 2, 1, '#cfd6e6'); R(cx - rx, eyeY + 3, 1, 8, '#b9a463'); }
    if (X.glasses === 'rect') { for (const x of [lx - 1, rxE - 1]) { R(x, eyeY - 1, 6, 1, '#11131a'); R(x, eyeY + 3, 6, 1, '#11131a'); R(x, eyeY - 1, 1, 5, '#11131a'); R(x + 5, eyeY - 1, 1, 5, '#11131a'); } R(cx - 1, eyeY, 2, 1, '#11131a'); }
    if (X.glasses === 'round') { for (const x of [lx - 1, rxE - 1]) { R(x + 1, eyeY - 1, 4, 1, '#c9a56b'); R(x + 1, eyeY + 3, 4, 1, '#c9a56b'); R(x, eyeY, 1, 3, '#c9a56b'); R(x + 5, eyeY, 1, 3, '#c9a56b'); } }
    if (X.headset) { R(cx - rx - 2, cy - 3, 2, 7, '#2a2a33'); R(cx - rx - 1, cy - ry + 1, 2 * rx, 1, '#2a2a33'); R(cx - rx, cy + 4, 7, 1, '#2a2a33'); R(cx - 3, cy + 4, 2, 2, '#55556a'); }
    if (X.pencil) { R(cx + rx - 2, cy - 4, 6, 1, '#e8b923'); R(cx + rx + 4, cy - 4, 1, 1, '#f0b0a0'); }
    if (X.earring) R(Math.round(cx + rx), cy + 5, 1, 1, X.earring);
  },
};
function lookKey(l) { return [l.skin, l.build, l.face, l.nose, l.brow, l.hair, l.hairColor, l.facial, l.robe, l.corner].join(','); }
function drawPortraitFrame(ctx, img, x, y, scale = 2, flip = false) {
  const w = 40 * scale, h = 44 * scale;
  ctx.fillStyle = OUTL; ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  ctx.fillStyle = '#e8d9b0'; ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
  if (flip) { ctx.save(); ctx.translate(x + w, y); ctx.scale(-1, 1); ctx.drawImage(img, 0, 0, w, h); ctx.restore(); }
  else ctx.drawImage(img, x, y, w, h);
}
