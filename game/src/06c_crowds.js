// ---------------------------------------------------------------------------
// v1.17: crowds that fit the place (villagers, farm animals, savanna herds,
// penguins, monkeys...) and five detailed new maps. All 8-bit, all code.
// Crowds go wild on big hits: BG.hype() spikes when the fight sounds land.
// ---------------------------------------------------------------------------
Object.assign(BG, {
  hypeT: -99,
  hype() { return clamp(1 - (G.t - this.hypeT) / 2.2, 0, 1); },
});
{ // any big moment in a fight wakes the crowd up
  const _sfx = Audio_.sfx.bind(Audio_);
  Audio_.sfx = function (name, p) { if (/^(heavy|ko|cheer|ooh|slam|snap|gasp|finCounter|finPressure|finKick|finGrapple|sting)$/.test(name)) BG.hypeT = G.t; return _sfx(name, p); };
}

// ------------------------------------------------------------------ crowd sprites
// each sprite: (r, t, h, k) where r(dx, dy, w, h, color) draws mirrored to its facing,
// dy is up from the feet (negative), h = hype 0..1, k = per-member seed
const SKINS_C = ['#f1c9a5', '#d9a273', '#a8704a', '#7d4a2d', '#5a3420'];
const SHIRTS_C = ['#c23b3b', '#2c5fae', '#e8b923', '#2f7d4f', '#8a4aa0', '#e07a2a', '#f4efe1', '#3aa8a0'];
const CROWD_SPR = {
  person(r, t, h, k, o = {}) {
    const kid = o.kid, s = SKINS_C[k % 5], sh = o.shirt || SHIRTS_C[(k * 3) % 8], pa = o.pants || ['#3a3a50', '#5a4030', '#2a4a6a', '#4a4a4a'][k % 4];
    const lh = kid ? 3 : 5, bh = kid ? 5 : 7, bw = kid ? 4 : 6, top = -lh - bh;
    const cheer = h > .2 && (k % 3 !== 0 || h > .7);
    r(-bw / 2 + 1, -lh, 2, lh, pa); r(bw / 2 - 3, -lh, 2, lh, pa);
    if (o.dress) { r(-bw / 2 - 1, -lh - 3, bw + 2, 3, sh); }
    r(-bw / 2, top, bw, bh, sh); r(-bw / 2, top, bw, 1, shade(sh, .2));
    if (o.overalls) { r(-bw / 2 + 1, top + 2, bw - 2, bh - 2, '#3a5a9a'); r(-bw / 2 + 1, top, 1, 2, '#3a5a9a'); r(bw / 2 - 2, top, 1, 2, '#3a5a9a'); }
    const wave = Math.sin(t * 12 + k) > 0 ? 1 : 0;
    if (cheer) { r(-bw / 2 - 1, top - 4 + wave, 1, 5, s); r(bw / 2, top - 4 + (1 - wave), 1, 5, s); }
    else { r(-bw / 2 - 1, top + 1, 1, bh - 2, sh); r(bw / 2, top + 1, 1, bh - 2, sh); }
    r(-2, top - 4, 4, 4, s); r(1, top - 2, 1, 1, '#1a1014');
    const hc = ['#1e1a1c', '#4b2f22', '#8c3c22', '#d8b25b', '#9d9ca6'][k % 5];
    r(-2, top - 5, 4, 2, hc); if (k % 4 === 1) r(-3, top - 4, 1, 4, hc);
    if (o.hat === 'straw') { r(-4, top - 5, 8, 1, '#e8c060'); r(-2, top - 7, 4, 2, '#e8c060'); r(-2, top - 5, 4, 1, '#c23b3b'); }
    if (o.hat === 'cap') { r(-2, top - 6, 4, 2, ['#c23b3b', '#2c5fae', '#2f7d4f'][k % 3]); r(2, top - 5, 2, 1, ['#c23b3b', '#2c5fae', '#2f7d4f'][k % 3]); }
    if (o.hat === 'beanie') { r(-2, top - 6, 4, 2, ['#c23b3b', '#e8b923', '#3aa8a0'][k % 3]); r(-1, top - 7, 2, 1, '#f4efe1'); }
    if (o.flag && cheer) { const fx = bw / 2, fy = top - 9 + (1 - wave); r(fx, fy, 1, 6, '#8a6a3a'); r(fx + 1, fy, 4 + wave, 3, o.flag); }
    if (o.torch) { r(bw / 2 + 1, top - 4, 1, 6, '#6a4a2a'); r(bw / 2, top - 6 - (Math.sin(t * 20 + k) > 0 ? 1 : 0), 3, 2, '#ffb030'); r(bw / 2 + 1, top - 7, 1, 1, '#fff0a0'); }
  },
  villager(r, t, h, k) { this.person(r, t, h, k, { hat: k % 3 === 0 ? 'straw' : null, dress: k % 4 === 2, flag: k % 5 === 1 ? ['#c23b3b', '#2c5fae', '#e8b923'][k % 3] : null, kid: k % 6 === 5 }); },
  farmer(r, t, h, k) { this.person(r, t, h, k, { hat: 'straw', overalls: true, shirt: ['#c23b3b', '#f4efe1', '#2c5fae'][k % 3] }); },
  beach(r, t, h, k) { this.person(r, t, h, k, { shirt: ['#ff5ab0', '#5ae0ff', '#ffe27a', '#ff8a3a'][k % 4], pants: '#2c5fae', hat: k % 3 === 0 ? 'cap' : null, kid: k % 5 === 4 }); },
  worker(r, t, h, k) { this.person(r, t, h, k, { shirt: k % 2 ? '#e8b923' : '#e07a2a', pants: '#2a3a5a', hat: 'beanie' }); },
  shopper(r, t, h, k) { this.person(r, t, h, k, { hat: k % 4 === 0 ? 'beanie' : null, flag: k % 6 === 2 ? '#ff9a4a' : null, torch: k % 7 === 3, kid: k % 5 === 4 }); },
  // ---- animals
  deer(r, t, h, k) {
    const hop = h > .3 ? Math.round(Math.abs(Math.sin(t * 9 + k)) * 2) : 0, b = '#9a6a3a', d = '#6a4422', look = Math.sin(t * .7 + k) > .6 ? -1 : 0;
    for (const x of [-4, -2, 3, 5]) r(x, -6 - hop, 1, 6 - (x > 0 ? hop : 0), d);
    r(-5, -10 - hop, 11, 4, b); r(-5, -7 - hop, 11, 1, '#c8a070'); r(-6, -10 - hop, 1, 2, '#f4efe1');
    r(4, -14 - hop + look, 2, 5, b); r(5, -16 - hop + look, 4, 3, b); r(8, -15 - hop + look, 1, 1, '#1a1014'); r(6, -15 - hop + look, 1, 1, '#1a1014');
    if (k % 2 === 0) { r(4, -19 - hop + look, 1, 3, '#d8c8a0'); r(6, -20 - hop + look, 1, 4, '#d8c8a0'); r(3, -20 - hop + look, 1, 1, '#d8c8a0'); r(7, -21 - hop + look, 1, 1, '#d8c8a0'); }
    r(5, -17 - hop + look, 1, 1, d);
  },
  rabbit(r, t, h, k) {
    const hop = Math.round(Math.abs(Math.sin(t * (h > .2 ? 10 : 2) + k)) * (h > .2 ? 4 : 1)), c = k % 2 ? '#a89a8a' : '#d8d0c8';
    r(-3, -4 - hop, 6, 4, c); r(1, -6 - hop, 3, 3, c); r(1, -9 - hop, 1, 3, c); r(3, -9 - hop, 1, 3, c); r(2, -8 - hop, 1, 1, '#f0a0b0'); r(3, -5 - hop, 1, 1, '#1a1014'); r(-4, -4 - hop, 1, 1, '#f4f4f4');
  },
  fox(r, t, h, k) {
    const c = '#e07a2a', w = Math.round(Math.sin(t * 6 + k) * 1);
    for (const x of [-3, -1, 2, 4]) r(x, -3, 1, 3, '#3a2010');
    r(-4, -6, 9, 3, c); r(-3, -4, 7, 1, '#f4efe1');
    r(-8, -6 + w, 4, 2, c); r(-9, -6 + w, 1, 2, '#f4efe1');
    r(4, -9, 4, 3, c); r(7, -8, 2, 1, '#3a2010'); r(4, -11, 1, 2, c); r(6, -11, 1, 2, c); r(5, -8, 1, 1, '#1a1014'); r(5, -7, 3, 1, '#f4efe1');
  },
  bear(r, t, h, k, polar) {
    const c = polar ? '#eef2f6' : '#5a3a22', d = polar ? '#c8d0dc' : '#3a2414', up = h > .4;
    if (up) { r(-3, -6, 2, 6, d); r(1, -6, 2, 6, d); r(-4, -16, 8, 11, c); r(-3, -10, 6, 4, polar ? '#dde4ec' : '#7a5232'); r(-6, -18 + (Math.sin(t * 12) > 0 ? 1 : 0), 2, 5, c); r(4, -18 + (Math.sin(t * 12) > 0 ? 0 : 1), 2, 5, c); r(-3, -21, 6, 5, c); r(-3, -22, 2, 2, c); r(1, -22, 2, 2, c); r(-1, -18, 2, 1, '#1a1014'); r(-2, -19, 1, 1, '#1a1014'); r(1, -19, 1, 1, '#1a1014'); return; }
    for (const x of [-6, -3, 3, 5]) r(x, -4, 2, 4, d);
    r(-7, -11, 14, 7, c); r(-7, -5, 14, 1, d); r(5, -13, 6, 5, c); r(5, -14, 2, 2, c); r(10, -10, 2, 2, polar ? '#1a1014' : '#c8a070'); r(9, -11, 1, 1, '#1a1014');
  },
  duck(r, t, h, k) {
    const b = h > .3 ? Math.round(Math.abs(Math.sin(t * 14 + k)) * 2) : 0, m = k % 2;
    r(-3, -4 - b, 7, 3, m ? '#8a6a4a' : '#f4f4f0'); r(-4, -5 - b, 2, 2, m ? '#8a6a4a' : '#f4f4f0'); r(2, -8 - b, 3, 3, m ? '#2a7a3a' : '#f4f4f0'); r(5, -7 - b, 2, 1, '#ffa020'); r(3, -7 - b, 1, 1, '#1a1014');
    if (h > .3) r(-1, -6 - b - (Math.sin(t * 20) > 0 ? 1 : 0), 3, 1, m ? '#6a4a2a' : '#d8d8d0');
  },
  owl(r, t, h, k) {
    const blink = Math.sin(t * 1.3 + k * 2) > .95;
    r(-3, -8, 6, 8, '#7a5a3a'); r(-2, -5, 4, 4, '#c8a878'); r(-3, -9, 1, 1, '#7a5a3a'); r(2, -9, 1, 1, '#7a5a3a');
    r(-2, -7, 2, 2, blink ? '#7a5a3a' : '#ffe27a'); r(1, -7, 2, 2, blink ? '#7a5a3a' : '#ffe27a'); r(0, -5, 1, 1, '#e8a020');
    if (!blink) { r(-1, -7, 1, 1, '#1a1014'); r(1, -7, 1, 1, '#1a1014'); }
    if (h > .4) { r(-5, -7 + (Math.sin(t * 18) > 0 ? -2 : 0), 2, 4, '#6a4a2a'); r(3, -7 + (Math.sin(t * 18) > 0 ? 0 : -2), 2, 4, '#6a4a2a'); }
  },
  sheep(r, t, h, k) {
    const hop = h > .3 ? Math.round(Math.abs(Math.sin(t * 8 + k)) * 2) : 0;
    for (const x of [-3, -1, 2, 4]) r(x, -3 - hop, 1, 3, '#2a2228');
    r(-5, -9 - hop, 11, 6, '#f4f2ea'); r(-4, -10 - hop, 9, 1, '#f4f2ea'); r(-5, -9 - hop, 1, 1, '#d8d4c8'); r(-2, -10 - hop, 1, 1, '#d8d4c8'); r(3, -10 - hop, 1, 1, '#d8d4c8');
    r(5, -10 - hop, 3, 4, '#2a2228'); r(4, -9 - hop, 1, 1, '#2a2228'); r(7, -9 - hop, 1, 1, '#f4f2ea');
  },
  cow(r, t, h, k) {
    const nod = Math.sin(t * (h > .3 ? 10 : 1.2) + k) > .3 ? 1 : 0;
    for (const x of [-6, -4, 4, 6]) r(x, -5, 2, 5, '#f4f0e6');
    r(-7, -12, 15, 7, '#f4f0e6'); r(-5, -11, 4, 3, '#1e1a1c'); r(1, -9, 3, 3, '#1e1a1c'); r(-7, -12, 2, 2, '#1e1a1c'); r(-8, -11, 1, 5, '#f4f0e6'); r(-9, -7, 1, 1, '#1e1a1c');
    r(-1, -5, 3, 1, '#f0a0b0');
    r(7, -14 + nod, 5, 5, '#f4f0e6'); r(7, -14 + nod, 2, 2, '#1e1a1c'); r(10, -11 + nod, 3, 2, '#f0a0b0'); r(9, -13 + nod, 1, 1, '#1a1014'); r(7, -15 + nod, 1, 1, '#e8e0c8'); r(11, -15 + nod, 1, 1, '#e8e0c8');
  },
  pig(r, t, h, k) {
    const hop = h > .3 ? Math.round(Math.abs(Math.sin(t * 11 + k)) * 2) : 0, c = '#f4a8b8';
    for (const x of [-3, -1, 2, 4]) r(x, -3 - hop, 1, 3, '#d8889a');
    r(-4, -8 - hop, 10, 5, c); r(6, -7 - hop, 2, 3, '#e8889a'); r(7, -6 - hop, 1, 1, '#a04a5a'); r(4, -7 - hop, 1, 1, '#1a1014'); r(4, -9 - hop, 1, 1, c); r(-5, -8 - hop, 1, 1, '#d8889a'); r(-6, -9 - hop, 1, 1, '#d8889a');
  },
  chicken(r, t, h, k) {
    const peck = h < .2 && Math.sin(t * 3 + k * 1.7) > .7 ? 2 : 0, flap = h > .2 ? Math.round(Math.abs(Math.sin(t * 16 + k)) * 3) : 0, c = k % 3 ? '#f4f4f0' : '#b8682a';
    r(-1, -2 - flap, 1, 2, '#ffa020'); r(1, -2 - flap, 1, 2, '#ffa020');
    r(-3, -6 - flap, 5, 4, c); r(-4, -7 - flap, 1, 2, c); r(1, -8 - flap + peck, 3, 3, c); r(4, -7 - flap + peck, 1, 1, '#ffa020'); r(2, -9 - flap + peck, 2, 1, '#e8202a'); r(3, -7 - flap + peck, 1, 1, '#1a1014');
    if (flap) r(-2, -7 - flap - (Math.sin(t * 30) > 0 ? 1 : 0), 3, 1, c);
  },
  horse(r, t, h, k) {
    const rear = h > .6 && k % 2 ? 3 : 0, c = ['#7a4a2a', '#2a2228', '#c8a070'][k % 3], m = k % 3 === 2 ? '#f4efe1' : '#1e1a1c';
    for (const x of [-6, -4]) r(x, -7, 1, 7, shade(c, -.25)); for (const x of [4, 6]) r(x, -7 - rear, 1, 7, shade(c, -.25));
    r(-7, -13 - rear / 2, 15, 6, c); r(-9, -13 - rear / 2, 2, 6, m);
    r(5, -19 - rear, 3, 7, c); r(6, -21 - rear, 6, 3, c); r(4, -20 - rear, 1, 6, m); r(9, -20 - rear, 1, 1, '#1a1014'); r(6, -23 - rear, 1, 2, c);
  },
  dog(r, t, h, k) {
    const wag = Math.sin(t * (h > .2 ? 30 : 8) + k) > 0 ? 1 : 0, c = ['#b8784a', '#2a2228', '#e8d8b8'][k % 3], hop = h > .4 ? Math.round(Math.abs(Math.sin(t * 9 + k)) * 3) : 0;
    for (const x of [-3, -1, 2, 4]) r(x, -3 - hop, 1, 3, shade(c, -.2));
    r(-4, -6 - hop, 9, 3, c); r(-6, -7 - hop - wag, 2, 1, c); r(4, -9 - hop, 4, 3, c); r(7, -8 - hop, 2, 2, c); r(8, -8 - hop, 1, 1, '#1a1014'); r(4, -10 - hop, 2, 2, shade(c, -.3)); r(6, -8 - hop, 1, 1, '#1a1014');
  },
  goat(r, t, h, k) { this.sheep(r, t, h, k + 1); r(5, -13, 1, 3, '#a89a8a'); r(7, -13, 1, 3, '#a89a8a'); r(6, -6, 1, 2, '#e8e0d0'); },
  elephant(r, t, h, k) {
    const trunk = h > .3, ear = Math.sin(t * 3 + k) > 0 ? 1 : 0, c = '#8a8a96', d = '#6a6a76';
    for (const x of [-8, -5, 4, 7]) r(x, -7, 3, 7, d);
    r(-10, -20, 20, 13, c); r(-10, -8, 20, 1, d); r(-11, -18, 1, 6, d);
    r(7, -24, 8, 10, c); r(6, -22 - ear, 5, 9, d); r(12, -20, 1, 1, '#1a1014');
    if (trunk) { r(14, -26, 2, 12, c); r(15, -30, 2, 4, c); r(16, -31, 2, 2, c); } else { r(14, -16, 2, 10, c); r(15, -7, 2, 2, c); }
    r(13, -15, 1, 3, '#f4efe1');
  },
  giraffe(r, t, h, k) {
    const sway = Math.round(Math.sin(t * (h > .3 ? 6 : 1) + k) * (h > .3 ? 2 : 1)), c = '#e8b84a', sp = '#8a5a2a';
    for (const x of [-5, -3, 3, 5]) r(x, -12, 1, 12, c);
    r(-6, -18, 13, 6, c); for (const [x, y] of [[-4, -17], [0, -16], [3, -17], [-1, -14], [4, -14]]) r(x, y, 2, 2, sp); r(-7, -18, 1, 4, sp);
    for (let i = 0; i < 14; i++) r(5 + Math.round(i * (.25 + sway * .05)), -19 - i, 2, 1, c);
    for (const i of [3, 7, 11]) r(5 + Math.round(i * (.25 + sway * .05)), -19 - i, 1, 1, sp);
    const hx = 5 + Math.round(14 * (.25 + sway * .05)); r(hx, -36, 5, 3, c); r(hx + 1, -38, 1, 2, sp); r(hx + 3, -38, 1, 2, sp); r(hx + 2, -35, 1, 1, '#1a1014');
  },
  zebra(r, t, h, k) {
    const hop = h > .3 ? Math.round(Math.abs(Math.sin(t * 10 + k)) * 2) : 0;
    for (const x of [-5, -3, 3, 5]) r(x, -7 - hop, 1, 7, '#f4f4f0');
    r(-6, -12 - hop, 13, 5, '#f4f4f0'); for (let x = -5; x < 7; x += 2) r(x, -12 - hop, 1, 4, '#1e1a1c');
    r(5, -16 - hop, 2, 5, '#f4f4f0'); r(6, -17 - hop, 5, 3, '#f4f4f0'); r(10, -16 - hop, 1, 2, '#1e1a1c'); r(4, -17 - hop, 1, 6, '#1e1a1c'); r(8, -16 - hop, 1, 1, '#1a1014'); r(-7, -12 - hop, 1, 4, '#1e1a1c');
  },
  lion(r, t, h, k) {
    const roar = h > .4, c = '#d8a050', m = '#8a4a1a';
    for (const x of [-5, -3, 3, 5]) r(x, -4, 1, 4, shade(c, -.2));
    r(-6, -9, 13, 5, c); r(-9, -11 + (Math.sin(t * 4) > 0 ? 1 : 0), 3, 1, c); r(-10, -12, 2, 2, m);
    if (k % 2) { r(4, -14, 7, 8, m); } r(6, -13, 5, 5, c); r(9, -12, 1, 1, '#1a1014'); r(10, -10, 2, 1, roar ? '#3a1418' : '#8a4a2a'); if (roar) r(10, -9, 2, 1, '#3a1418');
  },
  meerkat(r, t, h, k) {
    const up = h > .2 || Math.sin(t * .8 + k) > 0 ? 2 : 0;
    r(-1, -7 - up, 3, 7 + up, '#c8a070'); r(-1, -9 - up, 3, 2, '#c8a070'); r(1, -8 - up, 1, 1, '#1a1014'); r(-1, -8 - up, 1, 1, '#5a3a22'); r(-2, -3, 1, 3, '#a8804a');
  },
  monkey(r, t, h, k) {
    const j = h > .2 ? Math.round(Math.abs(Math.sin(t * 9 + k)) * 6) : 0, arms = h > .2, c = '#6a4422';
    r(-6, -6 - j + (Math.sin(t * 2 + k) > 0 ? 1 : 0), 3, 1, c); r(-6, -8 - j, 1, 2, c);
    r(-2, -2 - j, 2, 2, c); r(1, -2 - j, 2, 2, c);
    r(-3, -9 - j, 6, 7, c); r(-2, -7 - j, 4, 4, '#c8a078');
    r(-3, -14 - j, 6, 5, c); r(-2, -13 - j, 4, 3, '#e0b888'); r(-1, -12 - j, 1, 1, '#1a1014'); r(1, -12 - j, 1, 1, '#1a1014'); r(-4, -13 - j, 1, 2, '#e0b888'); r(3, -13 - j, 1, 2, '#e0b888');
    if (arms) { r(-5, -16 - j, 1, 6, c); r(4, -16 - j, 1, 6, c); } else { r(-4, -8 - j, 1, 5, c); r(3, -8 - j, 1, 5, c); }
  },
  parrot(r, t, h, k) {
    const c = [['#e8202a', '#2a6ad8'], ['#2ac83a', '#ffe02a'], ['#2a8aff', '#ffd02a']][k % 3];
    if (h > .3) { const fl = Math.sin(t * 24 + k) > 0; r(-4, -6 + (fl ? -3 : 0), 3, 2, c[1]); r(1, -6 + (fl ? 0 : -3), 3, 2, c[1]); }
    r(-1, -9, 3, 7, c[0]); r(-1, -2, 1, 3, c[1]); r(0, -11, 3, 3, c[0]); r(3, -10, 1, 2, '#2a2228'); r(1, -10, 1, 1, '#f4f4f4'); r(-1, -6, 1, 3, c[1]);
  },
  toucan(r, t, h, k) {
    const b = h > .3 ? Math.round(Math.abs(Math.sin(t * 12 + k)) * 2) : 0;
    r(-2, -9 - b, 4, 8, '#1e1a1c'); r(-1, -8 - b, 3, 3, '#f4f0c0'); r(-2, -1, 1, 1, '#4a7aff'); r(1, -1, 1, 1, '#4a7aff');
    r(-1, -11 - b, 4, 3, '#1e1a1c'); r(2, -10 - b, 1, 1, '#4ac8ff'); r(3, -11 - b, 5, 2, '#ff8a20'); r(3, -9 - b, 4, 1, '#ffd020'); r(7, -11 - b, 1, 1, '#e8202a');
  },
  frog(r, t, h, k) {
    const j = h > .3 ? Math.round(Math.abs(Math.sin(t * 8 + k)) * 5) : 0, puff = Math.sin(t * 5 + k) > .6;
    r(-3, -3 - j, 7, 3, '#4ab83a'); r(-3, -5 - j, 2, 2, '#4ab83a'); r(2, -5 - j, 2, 2, '#4ab83a'); r(-2, -5 - j, 1, 1, '#1a1014'); r(3, -5 - j, 1, 1, '#1a1014'); if (puff) r(-1, -2 - j, 3, 2, '#d8f0a0'); r(-4, -1 - j, 2, 1, '#2a8a2a'); r(3, -1 - j, 2, 1, '#2a8a2a');
  },
  jaguar(r, t, h, k) {
    const c = '#e8a840', up = h > .4 ? 2 : 0;
    for (const x of [-5, -3, 3, 5]) r(x, -4 - up, 1, 4 + up, shade(c, -.2));
    r(-6, -8 - up, 13, 4, c); for (const [x, y] of [[-4, -8], [-1, -7], [2, -8], [4, -6], [-3, -6]]) r(x, y - up, 1, 1, '#3a2010');
    r(-10, -9 - up + (Math.sin(t * 3) > 0 ? 1 : 0), 4, 1, c); r(6, -11 - up, 5, 4, c); r(9, -10 - up, 1, 1, '#1a1014'); r(6, -12 - up, 1, 1, c); r(9, -12 - up, 1, 1, c);
  },
  penguin(r, t, h, k) {
    const flap = h > .15 ? (Math.sin(t * 20 + k) > 0 ? 1 : 0) : 0, hop = h > .4 ? Math.round(Math.abs(Math.sin(t * 9 + k)) * 3) : 0, waddle = Math.sin(t * 3 + k) > .8 ? 1 : 0;
    const sz = k % 4 === 3 ? 0 : 1;
    r(-1, -1 - hop, 1, 1, '#ffa020'); r(1, -1 - hop, 1, 1, '#ffa020');
    r(-3, -10 - sz - hop + waddle, 6, 9 + sz, '#1e1a24'); r(-2, -8 - hop + waddle, 4, 7, '#f4f4f4');
    r(-2, -12 - sz - hop + waddle, 4, 3, '#1e1a24'); r(1, -11 - sz - hop + waddle, 1, 1, '#f4f4f4'); r(2, -11 - sz - hop + waddle, 2, 1, '#ffa020');
    if (k % 3 === 0) r(-2, -9 - hop + waddle, 4, 1, '#ffd02a');
    r(-4, -8 - hop + waddle - flap * 3, 1, 4, '#1e1a24'); r(3, -8 - hop + waddle - flap * 3, 1, 4, '#1e1a24');
  },
  seal(r, t, h, k) {
    const clap = h > .2 && Math.sin(t * 18 + k) > 0;
    r(-7, -3, 10, 3, '#7a8090'); r(-9, -2, 2, 2, '#6a7080'); r(1, -6, 4, 4, '#7a8090'); r(2, -8, 4, 3, '#7a8090'); r(5, -7, 1, 1, '#2a2228'); r(4, -7, 1, 1, '#1a1014');
    r(1, -4 - (clap ? 2 : 0), 1, 2, '#6a7080'); r(4, -4 - (clap ? 2 : 0), 1, 2, '#6a7080');
  },
  polarbear(r, t, h, k) { this.bear(r, t, h, k, true); },
  heron(r, t, h, k) {
    r(0, -9, 1, 9, '#e0a040'); r(2, -9, 1, 9, '#e0a040'); r(-2, -15, 6, 6, '#c8d0dc'); r(-3, -13, 1, 3, '#8a90a0'); r(3, -21, 1, 6, '#c8d0dc'); r(3, -22, 3, 2, '#c8d0dc'); r(6, -21, 3, 1, '#e0a040'); r(4, -22, 1, 1, '#1a1014');
  },
  butterfly(r, t, h, k) {
    const f = Math.sin(t * 22 + k) > 0, y = -14 - Math.round(Math.sin(t * 2 + k) * 6) - (h > .2 ? 8 : 0), c = ['#ff8ad0', '#ffe27a', '#5ae0ff'][k % 3];
    r(0, y, 1, 2, '#2a2228'); if (f) { r(-2, y - 1, 2, 2, c); r(1, y - 1, 2, 2, c); } else { r(-1, y, 1, 1, c); r(1, y, 1, 1, c); }
  },
  gull(r, t, h, k) {
    const st = Math.sin(t * .9 + k) > .3 && h < .3;
    if (st) { r(-3, -5, 6, 3, '#f4f4f0'); r(-4, -5, 2, 1, '#8a90a0'); r(2, -7, 3, 2, '#f4f4f0'); r(5, -6, 2, 1, '#ffb020'); r(-1, -2, 1, 2, '#e0a040'); r(1, -2, 1, 2, '#e0a040'); return; }
    const y = -12 - Math.round(Math.abs(Math.sin(t * 2 + k)) * 8), f = Math.sin(t * 14 + k) > 0;
    r(-1, y, 3, 2, '#f4f4f0'); r(-4, y - (f ? 2 : -1), 3, 1, '#d8d8d0'); r(2, y - (f ? 2 : -1), 3, 1, '#d8d8d0');
  },
  pigeon(r, t, h, k) { const b = Math.sin(t * 6 + k) > .5 ? 1 : 0; r(-2, -4, 5, 3, '#7a8090'); r(2, -6 + b, 2, 2, '#5a6a80'); r(4, -5 + b, 1, 1, '#e0a040'); r(3, -6 + b, 1, 1, '#ff8a20'); r(-3, -4, 1, 1, '#4a5060'); r(0, -1, 1, 1, '#e08070'); r(2, -1, 1, 1, '#e08070'); },
  hen(r, t, h, k) { this.chicken(r, t, h, k); },
};
// which crowd lives where: [sprite, weight, spacing]
const CROWDS = {
  village: [['villager', 10, 9], ['dog', 1, 12], ['chicken', 2, 8], ['goat', 1, 13]],
  farm: [['cow', 3, 17], ['pig', 2, 12], ['sheep', 2, 12], ['chicken', 3, 8], ['horse', 1, 17], ['farmer', 3, 9], ['dog', 1, 11]],
  savanna: [['elephant', 2, 26], ['giraffe', 2, 19], ['zebra', 3, 15], ['lion', 2, 16], ['meerkat', 3, 5]],
  glacier: [['penguin', 12, 7], ['seal', 2, 14], ['polarbear', 1, 18]],
  jungle: [['monkey', 6, 10], ['parrot', 3, 7], ['toucan', 2, 8], ['frog', 2, 8], ['jaguar', 1, 18]],
  forest: [['deer', 3, 15], ['owl', 2, 9], ['fox', 2, 13], ['bear', 1, 17], ['rabbit', 2, 8]],
  lake: [['deer', 3, 15], ['duck', 4, 9], ['heron', 1, 10], ['rabbit', 1, 8], ['bear', 1, 17]],
  bloom: [['sheep', 4, 12], ['rabbit', 3, 8], ['butterfly', 3, 5], ['goat', 1, 13]],
  river: [['deer', 3, 15], ['heron', 2, 10], ['fox', 2, 13], ['duck', 3, 9]],
  coast: [['beach', 8, 9], ['gull', 3, 8], ['dog', 1, 11]],
  docks: [['worker', 6, 9], ['gull', 4, 8]],
  market: [['shopper', 10, 9], ['dog', 1, 11]],
  cliff: [['gull', 5, 9], ['sheep', 2, 12]],
  rooftop: [['shopper', 4, 10], ['pigeon', 4, 7]],
  ferry: [['shopper', 6, 9], ['gull', 3, 8]],
};
BG.crowdList = function (kind) {
  this._crowd = this._crowd || {};
  if (this._crowd[kind]) return this._crowd[kind];
  const C = CROWDS[kind]; if (!C) return this._crowd[kind] = [];
  const r = seeded([...kind].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0), tot = C.reduce((a, c) => a + c[1], 0), out = [];
  for (let x = 4; x < 560;) {
    let p = r() * tot, e = C[0]; for (const c of C) { if ((p -= c[1]) <= 0) { e = c; break; } }
    out.push({ x, s: e[0], k: Math.floor(r() * 1000), f: r() > .5 ? 1 : -1, dy: Math.floor(r() * 3) });
    x += e[2] + Math.floor(r() * 6);
  }
  return this._crowd[kind] = out;
};
// draws the crowd standing on the horizon line behind the fighters (parallax .6)
BG.crowd = function (ctx, camX, t, kind) {
  const L = this.crowdList(kind); if (!L.length) return;
  const h = this.hype(), off = Math.round(-camX * .6 - 40), W = G.W, base = 131;
  ctx.save();
  for (const m of L) {
    const x = m.x + off; if (x < -30 || x > W + 30) continue;
    const y = base - m.dy, f = m.f;
    const r = (dx, dy, w, hh, c) => { ctx.fillStyle = c; ctx.fillRect(f > 0 ? x + dx : x - dx - w + 1, y + dy, w, hh); };
    CROWD_SPR[m.s](r, t, h, m.k);
  }
  ctx.restore();
};

// ------------------------------------------------------------------ five new detailed maps
Object.assign(VENUES, {
  village: { out: true, n: 'HARVEST VILLAGE' },
  farm: { out: true, n: 'BARNYARD' },
  savanna: { out: true, n: 'SAVANNA' },
  glacier: { out: true, n: 'PENGUIN GLACIER' },
  jungle: { out: true, n: 'JUNGLE TEMPLE' },
});
Object.assign(BG, {
  cottage(c, x, base, w, h, wall, roof, lit) {
    const top = base - h;
    c.fillStyle = shade(wall, -.25); c.fillRect(x - 1, top - 1, w + 2, h + 1);
    c.fillStyle = wall; c.fillRect(x, top, w, h);
    c.fillStyle = '#5a3a22'; c.fillRect(x, top, w, 2); c.fillRect(x, top + Math.floor(h / 2), w, 1); c.fillRect(x, top, 2, h); c.fillRect(x + w - 2, top, 2, h);
    for (let k = x + 6; k < x + w - 4; k += 8) c.fillRect(k, top, 1, h);
    // thatched roof with straw lines
    Gfx.poly(c, [[x - 5, top + 1], [x + w / 2, top - h * .8], [x + w + 5, top + 1]], shade(roof, -.3));
    Gfx.poly(c, [[x - 3, top], [x + w / 2, top - h * .8 + 2], [x + w + 3, top]], roof);
    for (let k = 0; k < 6; k++) { c.fillStyle = shade(roof, -.18); const yy = Math.round(top - h * .8 + 6 + k * (h * .8 - 6) / 6); const sp = (yy - (top - h * .8)) / (h * .8) * (w / 2 + 3); c.fillRect(Math.round(x + w / 2 - sp), yy, Math.round(sp * 2), 1); }
    // door + windows
    c.fillStyle = '#4a2a18'; c.fillRect(x + Math.floor(w / 2) - 3, base - 9, 6, 9); c.fillStyle = '#e8c060'; c.fillRect(x + Math.floor(w / 2) + 1, base - 5, 1, 1);
    for (const wx of [x + 4, x + w - 9]) { c.fillStyle = '#3a2414'; c.fillRect(wx - 1, top + 4, 7, 6); c.fillStyle = lit ? '#ffd27a' : '#9fd3ff'; c.fillRect(wx, top + 5, 5, 4); c.fillStyle = '#3a2414'; c.fillRect(wx + 2, top + 5, 1, 4); }
    c.fillStyle = '#8a8a90'; c.fillRect(x + w - 8, top - h * .55, 4, 8);
  },
  acacia(c, x, base, h, col) {
    c.fillStyle = col; c.fillRect(x, base - h, 2, h);
    c.fillRect(x - 3, base - h * .7, 4, 1); c.fillRect(x + 1, base - h * .8, 5, 1);
    for (const [dx, w] of [[-14, 30], [-11, 24], [-16, 34]]) { const yy = base - h - 3 + (w === 24 ? -2 : w === 34 ? 1 : 0); c.fillRect(x + dx, yy, w, 3); }
  },
  pine2(c, x, base, h, col, snow) {
    for (let k = 0; k < 4; k++) { const ww = (k + 1.5) * h / 11, yy = base - h + k * h / 5; Gfx.poly(c, [[x, yy - 2], [x - ww, yy + h / 4], [x + ww, yy + h / 4]], col); if (snow) Gfx.poly(c, [[x, yy - 2], [x - ww * .5, yy + h / 9], [x + ww * .5, yy + h / 9]], '#f4f8ff'); }
    c.fillStyle = '#3a2414'; c.fillRect(x - 1, base - 3, 2, 3);
  },
  moreLayer(kind, W) {
    if (kind === 'village') return this.layer('o_village', W + 80, 180, (c, w) => {
      Gfx.vgrad(c, 0, 0, w, 110, '#5aa0e8', '#ffe2b0', 12);
      const r = seeded(101);
      for (let i = 0; i < 5; i++) { const cx = Math.floor(r() * w), cy = 10 + Math.floor(r() * 26), cw = 24 + Math.floor(r() * 30); c.fillStyle = '#ffffff'; c.fillRect(cx, cy, cw, 4); c.fillRect(cx + 5, cy - 3, cw - 12, 3); c.fillStyle = '#e8eef8'; c.fillRect(cx + 2, cy + 4, cw - 4, 1); }
      // far hills with patchwork fields
      Gfx.poly(c, [[0, 92], [w * .2, 76], [w * .45, 84], [w * .7, 72], [w, 84], [w, 110], [0, 110]], '#7ab04a');
      for (let i = 0; i < 18; i++) { c.fillStyle = ['#8ac05a', '#c8b04a', '#6a9a3a'][i % 3]; c.fillRect(Math.floor(r() * w), 84 + Math.floor(r() * 14), 18, 3); }
      // church with bell tower on the hill
      const chx = Math.round(w * .7) - 6; c.fillStyle = '#d8d0c0'; c.fillRect(chx, 56, 12, 20); c.fillRect(chx + 12, 64, 18, 12);
      Gfx.poly(c, [[chx - 2, 56], [chx + 6, 44], [chx + 14, 56]], '#8a4a3a'); Gfx.poly(c, [[chx + 10, 64], [chx + 21, 57], [chx + 32, 64]], '#8a4a3a');
      c.fillStyle = '#3a2a2a'; c.fillRect(chx + 4, 60, 4, 5); c.fillStyle = '#e8c060'; c.fillRect(chx + 5, 61, 2, 2); c.fillStyle = '#5a4a3a'; c.fillRect(chx + 5, 41, 1, 4); c.fillRect(chx + 4, 42, 3, 1);
      // cottages along the lane
      const cols = [['#efe2c4', '#c8963a'], ['#e8d0b0', '#b8862a'], ['#f4ead4', '#d8a84a'], ['#e0c8a8', '#a87828']];
      for (let i = 0, x = 4; x < w - 10; i++) { const cw = 30 + (i % 3) * 6, ch = 20 + (i % 2) * 4, [wl, rf] = cols[i % 4]; this.cottage(c, x, 112, cw, ch, wl, rf, false); x += cw + 14 + (i % 2) * 8; }
      // hedge + stone wall in front of the houses
      for (let x = 0; x < w; x += 6) { c.fillStyle = (x / 6) % 2 ? '#4a7a32' : '#3a6a2a'; c.fillRect(x, 112, 6, 5); }
      for (let x = 0; x < w; x += 7) { c.fillStyle = (x / 7) % 2 ? '#9a9488' : '#8a8478'; c.fillRect(x, 117, 6, 4); c.fillStyle = '#6a645a'; c.fillRect(x, 121, 6, 1); }
      // market stalls + pumpkins + hay
      for (let i = 0; i < 3; i++) { const sx = Math.round(w * (.15 + i * .32)); c.fillStyle = '#6a4a2a'; c.fillRect(sx, 112, 2, 14); c.fillRect(sx + 26, 112, 2, 14); for (let k = 0; k < 28; k += 4) { c.fillStyle = (k / 4) % 2 ? '#f4efe1' : ['#c23b3b', '#2c5fae', '#2f7d4f'][i]; c.fillRect(sx + k, 108, 4, 5); } c.fillStyle = '#8a5a2a'; c.fillRect(sx, 122, 28, 4); for (let k = 0; k < 5; k++) { c.fillStyle = k % 2 ? '#e8902a' : '#c8d040'; c.fillRect(sx + 3 + k * 5, 119, 4, 3); } }
      for (const hx of [w * .05, w * .5, w * .9]) { c.fillStyle = '#d8b04a'; c.fillRect(Math.round(hx), 122, 14, 9); c.fillStyle = '#b8902a'; c.fillRect(Math.round(hx), 125, 14, 1); c.fillRect(Math.round(hx), 128, 14, 1); }
      Gfx.vgrad(c, 0, 126, w, 10, '#a8885a', '#8a6a42', 3);
    });
    if (kind === 'farm') return this.layer('o_farm', W + 80, 180, (c, w) => {
      Gfx.vgrad(c, 0, 0, w, 100, '#4a9ae8', '#d8f0ff', 10);
      Gfx.circle(c, Math.round(w * .85), 22, 9, '#fff4b0'); Gfx.circle(c, Math.round(w * .85), 22, 7, '#ffe870');
      const r = seeded(202);
      for (let i = 0; i < 4; i++) { const cx = Math.floor(r() * w), cy = 12 + Math.floor(r() * 24), cw = 22 + Math.floor(r() * 26); c.fillStyle = '#ffffff'; c.fillRect(cx, cy, cw, 4); c.fillRect(cx + 4, cy - 3, cw - 10, 3); }
      // rolling fields with crop rows
      Gfx.poly(c, [[0, 80], [w * .3, 68], [w * .6, 76], [w, 66], [w, 110], [0, 110]], '#8ac05a');
      for (let y = 78; y < 110; y += 3) { c.fillStyle = y % 6 ? '#c8b04a' : '#a8c050'; c.fillRect(0, y, w, 1); }
      Gfx.poly(c, [[0, 96], [w * .4, 88], [w, 94], [w, 112], [0, 112]], '#6aa83a');
      for (let x = 0; x < w; x += 4) { c.fillStyle = '#5a9a2a'; c.fillRect(x, 94 + (x % 8 ? 1 : 0), 2, 2); }
      // big red barn
      const bx = Math.round(w * .22);
      c.fillStyle = '#8a1a1a'; c.fillRect(bx - 1, 64, 52, 48);
      c.fillStyle = '#c22a2a'; c.fillRect(bx, 65, 50, 47);
      for (let k = bx + 3; k < bx + 50; k += 4) { c.fillStyle = '#a82222'; c.fillRect(k, 65, 1, 47); }
      Gfx.poly(c, [[bx - 4, 66], [bx + 6, 50], [bx + 44, 50], [bx + 54, 66]], '#4a4a52'); Gfx.poly(c, [[bx - 2, 65], [bx + 7, 52], [bx + 43, 52], [bx + 52, 65]], '#6a6a74');
      c.fillStyle = '#f4efe1'; c.fillRect(bx + 15, 86, 20, 26); c.fillStyle = '#c22a2a'; c.fillRect(bx + 16, 87, 18, 25);
      for (let k = 0; k < 18; k++) { c.fillStyle = '#f4efe1'; c.fillRect(bx + 16 + k, 87 + Math.round(k * 25 / 18), 1, 1); c.fillRect(bx + 33 - k, 87 + Math.round(k * 25 / 18), 1, 1); }
      c.fillStyle = '#f4efe1'; c.fillRect(bx + 20, 68, 10, 10); c.fillStyle = '#3a2a1a'; c.fillRect(bx + 21, 69, 8, 8); c.fillStyle = '#e8c060'; c.fillRect(bx + 22, 74, 6, 3);
      // silo
      const sx = bx + 56; c.fillStyle = '#b8b8c0'; c.fillRect(sx, 56, 16, 56); for (let y = 60; y < 112; y += 5) { c.fillStyle = '#9a9aa4'; c.fillRect(sx, y, 16, 1); } Gfx.circle(c, sx + 8, 56, 8, '#8a8a94'); c.fillStyle = '#b8b8c0'; c.fillRect(sx, 56, 16, 1);
      // windpump
      const wx = Math.round(w * .78); c.fillStyle = '#5a5a62'; Gfx.line(c, wx - 6, 112, wx, 70, '#5a5a62'); Gfx.line(c, wx + 6, 112, wx, 70, '#5a5a62'); c.fillRect(wx - 4, 90, 8, 1);
      // tractor + fence + sunflowers
      const tx = Math.round(w * .6); c.fillStyle = '#c22a2a'; c.fillRect(tx, 102, 18, 7); c.fillRect(tx + 10, 95, 7, 7); c.fillStyle = '#9fd3ff'; c.fillRect(tx + 11, 96, 5, 4); c.fillStyle = '#1e1e24'; Gfx.circle(c, tx + 4, 110, 5, '#1e1e24'); Gfx.circle(c, tx + 15, 111, 3, '#1e1e24'); Gfx.circle(c, tx + 4, 110, 2, '#e8c060'); c.fillStyle = '#5a5a62'; c.fillRect(tx + 16, 92, 1, 4);
      for (let x = 0; x < w; x += 12) { c.fillStyle = '#e8dcc0'; c.fillRect(x, 112, 2, 14); } c.fillStyle = '#e8dcc0'; c.fillRect(0, 115, w, 2); c.fillRect(0, 121, w, 2);
      for (let i = 0; i < 14; i++) { const fx = Math.floor(r() * w); c.fillStyle = '#3a7a2a'; c.fillRect(fx, 106, 1, 10); Gfx.circle(c, fx, 105, 3, '#ffd020'); c.fillStyle = '#6a4a1a'; c.fillRect(fx - 1, 104, 2, 2); }
      Gfx.vgrad(c, 0, 124, w, 12, '#7ab04a', '#5a8a32', 3);
    });
    if (kind === 'savanna') return this.layer('o_savanna', W + 80, 180, (c, w) => {
      Gfx.vgrad(c, 0, 0, w, 60, '#7a2a5a', '#ff7a3a', 10);
      Gfx.vgrad(c, 0, 60, w, 40, '#ff8a3a', '#ffd27a', 8);
      const sx = Math.round(w * .38);
      for (let i = 5; i >= 1; i--) { c.globalAlpha = .12; Gfx.circle(c, sx, 92, 26 + i * 6, '#ffe2a0'); } c.globalAlpha = 1;
      Gfx.circle(c, sx, 92, 26, '#ffe070'); for (let k = 0; k < 4; k++) { c.fillStyle = '#ff9a40'; c.fillRect(sx - 26, 76 + k * 5, 52, 1); }
      // flat-topped mountain with snow
      Gfx.poly(c, [[w * .62, 100], [w * .72, 70], [w * .8, 68], [w * .92, 100]], '#8a4a6a'); Gfx.poly(c, [[w * .715, 72], [w * .72, 70], [w * .8, 68], [w * .81, 71], [w * .78, 74], [w * .75, 72]], '#f4e8f0');
      // grass plains in layers
      Gfx.vgrad(c, 0, 96, w, 40, '#c87a3a', '#a85a2a', 6);
      const r = seeded(303);
      for (let i = 0; i < 260; i++) { c.fillStyle = ['#e8b050', '#d89a40', '#b87a30'][i % 3]; c.fillRect(Math.floor(r() * w), 98 + Math.floor(r() * 36), 1, 2 + Math.floor(r() * 3)); }
      for (const [x, h] of [[w * .08, 34], [w * .28, 26], [w * .55, 38], [w * .86, 30], [w * 1.0, 22]]) this.acacia(c, Math.round(x), 112, h, '#2a1410');
      for (let i = 0; i < 6; i++) { const bx = Math.floor(r() * w); c.fillStyle = '#4a2a18'; c.fillRect(bx, 104, 8, 3); c.fillRect(bx + 2, 102, 4, 2); }
    });
    if (kind === 'glacier') return this.layer('o_glacier', W + 80, 180, (c, w) => {
      Gfx.vgrad(c, 0, 0, w, 100, '#040a1e', '#1a3a5a', 12);
      const r = seeded(404); for (let i = 0; i < 80; i++) { c.fillStyle = r() > .7 ? '#ffffff' : '#7a9ac8'; c.fillRect(Math.floor(r() * w), Math.floor(r() * 70), 1, 1); }
      // ice mountains
      const ice = (pts, a, b) => { Gfx.poly(c, pts, a); Gfx.poly(c, [pts[0], pts[1], [pts[1][0], 104]], b); };
      ice([[w * .02, 104], [w * .18, 50], [w * .34, 104]], '#c8e0f4', '#8ab0d8');
      ice([[w * .25, 104], [w * .45, 40], [w * .66, 104]], '#dcecf8', '#9ac0e0');
      ice([[w * .58, 104], [w * .76, 56], [w * .96, 104]], '#c8e0f4', '#8ab0d8');
      for (const [x, y] of [[w * .18, 50], [w * .45, 40], [w * .76, 56]]) {
        c.fillStyle = '#ffffff'; for (let k = 0; k < 10; k++) c.fillRect(Math.round(x) - k, Math.round(y) + k * 2, 2 + (k % 3), 1);
        for (let k = 0; k < 5; k++) { c.fillStyle = '#7aa0c8'; Gfx.line(c, Math.round(x) + 2 + k * 5, Math.round(y) + 12 + k * 8, Math.round(x) + 8 + k * 6, Math.round(y) + 20 + k * 8, '#7aa0c8'); }
        for (let k = 0; k < 6; k++) { const yy = Math.round(y + 14 + k * 8); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(Math.round(x) - 6 - k * 3, yy, 3, 1); }
      }
      // dark sea with icebergs
      Gfx.vgrad(c, 0, 102, w, 14, '#0e2a4a', '#1a3a5a', 3);
      for (let i = 0; i < 6; i++) { const bx = Math.floor(r() * w), bw2 = 8 + Math.floor(r() * 16); Gfx.poly(c, [[bx, 110], [bx + 3, 103], [bx + bw2 - 4, 101], [bx + bw2, 110]], '#e8f4ff'); c.fillStyle = '#9ac0e0'; c.fillRect(bx + 2, 108, bw2 - 3, 2); }
      // the ice shelf the crowd stands on
      Gfx.vgrad(c, 0, 114, w, 22, '#f4faff', '#c8e0f0', 4);
      for (let i = 0; i < 30; i++) { c.fillStyle = '#a8c8e0'; c.fillRect(Math.floor(r() * w), 116 + Math.floor(r() * 18), 4 + Math.floor(r() * 8), 1); }
      c.fillStyle = '#a8c8e0'; for (let x = 0; x < w; x += 3) c.fillRect(x, 114 + (x % 9 ? 0 : 1), 3, 1);
    });
    if (kind === 'jungle') return this.layer('o_jungle', W + 80, 180, (c, w) => {
      Gfx.vgrad(c, 0, 0, w, 120, '#0e2a1a', '#3a7a4a', 12);
      const r = seeded(505);
      // misty far trees
      for (let i = 0; i < 26; i++) { const x = Math.floor(r() * w), rr = 10 + Math.floor(r() * 12); Gfx.circle(c, x, 40 + Math.floor(r() * 30), rr, i % 2 ? '#1e4a2e' : '#24583a'); }
      // stepped stone temple
      const tx = Math.round(w * .5), steps = 6;
      for (let k = 0; k < steps; k++) { const sw = 120 - k * 18, y = 120 - (k + 1) * 11; c.fillStyle = '#5a6a5a'; c.fillRect(tx - sw / 2, y, sw, 11); c.fillStyle = '#7a8a72'; c.fillRect(tx - sw / 2, y, sw, 2); c.fillStyle = '#4a5a4a'; for (let x = tx - sw / 2 + 4; x < tx + sw / 2; x += 9) c.fillRect(x, y + 3, 1, 8); for (let m = 0; m < 6; m++) { c.fillStyle = '#4a8a3a'; c.fillRect(Math.floor(tx - sw / 2 + r() * sw), y + Math.floor(r() * 3), 4, 2); } }
      c.fillStyle = '#6a7a62'; c.fillRect(tx - 12, 120 - steps * 11 - 12, 24, 12); c.fillStyle = '#7a8a72'; c.fillRect(tx - 14, 120 - steps * 11 - 14, 28, 3);
      c.fillStyle = '#1a1a14'; c.fillRect(tx - 5, 120 - steps * 11 - 10, 10, 10);
      c.fillStyle = '#6a7a62'; c.fillRect(tx - 7, 54, 14, 66); for (let y = 56; y < 120; y += 3) { c.fillStyle = '#5a6a5a'; c.fillRect(tx - 7, y, 14, 1); }
      // carved face on the temple
      c.fillStyle = '#3a4a3a'; c.fillRect(tx - 20, 80, 6, 4); c.fillRect(tx + 14, 80, 6, 4); c.fillRect(tx - 18, 96, 36, 2);
      // cliff + waterfall pool (water animates on top)
      Gfx.poly(c, [[0, 120], [0, 26], [w * .16, 30], [w * .18, 120]], '#3a4a3a'); for (let i = 0; i < 22; i++) { c.fillStyle = i % 2 ? '#2a7a3a' : '#4a5a4a'; c.fillRect(Math.round(r() * w * .16), 30 + Math.floor(r() * 90), 5, 3); }
      Gfx.vgrad(c, 0, 116, w, 20, '#2a5a2a', '#1e4a22', 4);
      for (let i = 0; i < 60; i++) { c.fillStyle = ['#3a8a3a', '#4aa04a', '#2a6a2a'][i % 3]; const x = Math.floor(r() * w); Gfx.poly(c, [[x, 128], [x + 4, 116 + Math.floor(r() * 6)], [x + 8, 128]], c.fillStyle); }
    });
    return null;
  },
  more(ctx, camX, t, kind, worldW, px) {
    const W = G.W, fy = 140, snow = this.weather === 'snow';
    const lay = this.moreLayer(kind, W); if (!lay) return false;
    ctx.drawImage(lay, px, 0);
    const floor = (a, b, dot, n = 50) => { Gfx.vgrad(ctx, 0, fy - 8, W, 48, a, b, 6); for (let i = 0; i < n; i++) { const x = Math.round((i * 29) % worldW - camX); if (x > -2 && x < W) Gfx.rect(ctx, x, fy - 6 + (i * 11) % 32, 2, 1, dot); } };
    if (kind === 'village') {
      // windmill on the far hill
      const wmx = px + Math.round((W + 80) * .9), wmy = 60;
      Gfx.poly(ctx, [[wmx - 5, 88], [wmx - 3, wmy], [wmx + 3, wmy], [wmx + 5, 88]], '#e8dcc0'); Gfx.rect(ctx, wmx - 2, 78, 4, 6, '#5a3a22');
      for (let k = 0; k < 4; k++) { const a = t * 1.2 + k * Math.PI / 2; Gfx.line(ctx, wmx, wmy, wmx + Math.cos(a) * 16, wmy + Math.sin(a) * 16, '#6a4a2a'); Gfx.line(ctx, wmx + Math.cos(a) * 5, wmy + Math.sin(a) * 5, wmx + Math.cos(a + .25) * 15, wmy + Math.sin(a + .25) * 15, '#f4efe1'); }
      // chimney smoke
      for (let i = 0; i < 4; i++) { const cx = px + 20 + i * 84; for (let j = 0; j < 3; j++) { const k = (t * .3 + j / 3 + i * .2) % 1; ctx.globalAlpha = .35 * (1 - k); Gfx.circle(ctx, cx + 30 + k * 10 + Math.sin(t + j) * 2, 80 - k * 26, 2 + k * 4, '#d8d8d8'); } } ctx.globalAlpha = 1;
      // bunting strung across
      for (let row = 0; row < 2; row++) { const y0 = 30 + row * 10, sway = Math.sin(t * 1.4 + row) * 1.5; for (let x = -10; x < W + 10; x += 8) { const sag = Math.sin((x + 10) / (W + 20) * Math.PI) * 10, y = Math.round(y0 + sag + sway); Gfx.rect(ctx, x, y, 8, 1, '#5a4a3a'); Gfx.poly(ctx, [[x + 1, y + 1], [x + 7, y + 1], [x + 4, y + 6]], ['#c23b3b', '#f2c14e', '#2c5fae', '#2f7d4f', '#f4efe1'][((x + 10) / 8 + row) % 5 | 0]); } }
      floor('#b8986a', '#8a6a42', '#a08058');
      for (let i = 0; i < 14; i++) { const x = Math.round((i * 37) % worldW - camX); if (x > -10 && x < W) { Gfx.rect(ctx, x, fy - 2 + (i * 7) % 20, 8, 4, '#a8885a'); Gfx.rect(ctx, x, fy - 2 + (i * 7) % 20, 8, 1, '#c8a878'); } }
    } else if (kind === 'farm') {
      const wx = px + Math.round((W + 80) * .78); for (let k = 0; k < 8; k++) { const a = t * 3 + k * Math.PI / 4; Gfx.line(ctx, wx, 70, wx + Math.cos(a) * 9, 70 + Math.sin(a) * 9, '#c9c2b2'); } Gfx.rect(ctx, wx - 1, 69, 3, 3, '#5a5a62'); Gfx.rect(ctx, wx - 12, 69, 10, 2, '#c22a2a');
      for (let i = 0; i < 3; i++) { const x = ((t * 18 + i * 140) % (W + 60)) - 30, y = 30 + i * 9 + Math.sin(t * 2 + i) * 2; Gfx.rect(ctx, x, y, 3, 1, '#2a2a33'); Gfx.rect(ctx, x - 2, y - 1, 2, 1, '#2a2a33'); Gfx.rect(ctx, x + 3, y - 1, 2, 1, '#2a2a33'); }
      floor(snow ? '#c9d6e6' : '#6aa83a', snow ? '#8a9ab0' : '#3a6a22', snow ? '#e9f0fa' : '#8ac85a', 70);
      if (!snow) for (let i = 0; i < 10; i++) { const x = Math.round((i * 53 + 20) % worldW - camX); if (x > -10 && x < W) { Gfx.rect(ctx, x, fy + 4 + (i * 9) % 24, 10, 3, '#8a6a3a'); } }
    } else if (kind === 'savanna') {
      for (let i = 0; i < 7; i++) { const k = (t * .04 + i * .03) % 1, x = Math.round(k * (W + 80) - 40 + (i % 3) * 6), y = 40 + Math.abs(i - 3) * 3 + Math.round(Math.sin(t * 3 + i) * 1), f = Math.sin(t * 9 + i) > 0; Gfx.rect(ctx, x, y, 2, 1, '#2a1410'); Gfx.rect(ctx, x - 2, y - (f ? 1 : -1), 2, 1, '#2a1410'); Gfx.rect(ctx, x + 2, y - (f ? 1 : -1), 2, 1, '#2a1410'); }
      const sx = px + Math.round((W + 80) * .38); ctx.globalAlpha = .08 + Math.sin(t * .8) * .03; Gfx.circle(ctx, sx, 92, 46, '#fff0b0'); ctx.globalAlpha = 1;
      floor(snow ? '#c9d6e6' : '#c8924a', snow ? '#8a9ab0' : '#8a5a2a', snow ? '#e9f0fa' : '#e8b060', 70);
      if (!snow) for (let i = 0; i < 40; i++) { const x = Math.round((i * 31) % worldW - camX); if (x > -2 && x < W) Gfx.rect(ctx, x, fy - 10, 1, 3 + i % 3, '#e8b050'); }
      // heat shimmer
      for (let y = 100; y < 130; y += 4) { ctx.globalAlpha = .05; Gfx.rect(ctx, Math.round(Math.sin(t * 3 + y) * 3), y, W, 1, '#fff0c0'); } ctx.globalAlpha = 1;
    } else if (kind === 'glacier') {
      // aurora ribbons
      for (let b = 0; b < 3; b++) { const col = ['#4aff9a', '#5ae0ff', '#c87aff'][b]; for (let x = 0; x < W; x += 2) { const y = 18 + b * 8 + Math.sin(x / 30 + t * .8 + b) * 8 + Math.sin(x / 11 + t * 1.6) * 2, hgt = 10 + Math.sin(x / 17 + t + b) * 5; ctx.globalAlpha = .1 + Math.max(0, Math.sin(x / 40 + t * .5 + b * 2)) * .14; Gfx.rect(ctx, x, Math.round(y), 2, Math.round(hgt), col); } }
      ctx.globalAlpha = 1;
      for (let x = 0; x < W; x += 3) Gfx.rect(ctx, x, 104 + Math.round(Math.sin(x / 9 + t * 1.4)), 2, 1, 'rgba(160,200,240,.25)');
      floor('#e8f4ff', '#a8c8e0', '#ffffff', 60);
      for (let i = 0; i < 12; i++) { const x = Math.round((i * 41) % worldW - camX); if (x > -20 && x < W) { Gfx.line(ctx, x, fy - 2 + (i * 7) % 26, x + 10, fy + (i * 7) % 26, '#b8d4ec'); } }
    } else if (kind === 'jungle') {
      // waterfall
      const fx = px + Math.round((W + 80) * .1);
      for (let x = 0; x < 14; x++) for (let y = 30; y < 118; y += 4) { const k = (y + t * 90 + x * 7) % 12; Gfx.rect(ctx, fx + x, y + (k > 6 ? 2 : 0), 1, 3, k > 8 ? '#ffffff' : x % 3 ? '#9ad8f0' : '#c8ecff'); }
      for (let i = 0; i < 6; i++) { ctx.globalAlpha = .3; Gfx.circle(ctx, fx + 7 + Math.sin(t * 2 + i) * 8, 116 + Math.sin(t * 3 + i * 2) * 2, 5, '#e8f8ff'); } ctx.globalAlpha = 1;
      // light shafts through the canopy
      for (let i = 0; i < 3; i++) { ctx.globalAlpha = .05 + Math.sin(t * .7 + i) * .02; const x = W * (.2 + i * .3); Gfx.poly(ctx, [[x, 0], [x + 14, 0], [x + 44, 130], [x + 20, 130]], '#e8ffb0'); } ctx.globalAlpha = 1;
      // hanging vines
      for (let i = 0; i < 9; i++) { const vx = Math.round(((i * 47 - camX * .8) % (W + 40) + W + 40) % (W + 40)) - 20, len = 20 + (i * 13) % 36, sw = Math.sin(t * 1.3 + i) * 2; for (let y = 0; y < len; y += 2) Gfx.rect(ctx, Math.round(vx + sw * y / len), y, 1, 2, '#2a6a2a'); for (let y = 4; y < len; y += 7) Gfx.rect(ctx, Math.round(vx + sw * y / len) - 2, y, 2, 2, '#4aa04a'); }
      floor('#4a6a3a', '#2a3a22', '#6a8a4a', 60);
      for (let i = 0; i < 16; i++) { const x = Math.round((i * 29) % worldW - camX); if (x > -10 && x < W) { Gfx.rect(ctx, x, fy - 4 + (i * 13) % 30, 12, 6, '#5a6a52'); Gfx.rect(ctx, x, fy - 4 + (i * 13) % 30, 12, 1, '#7a8a72'); Gfx.rect(ctx, x + 2, fy - 4 + (i * 13) % 30, 3, 1, '#4a8a3a'); } }
    }
    return true;
  },
  moreFront(ctx, kind, bx) {
    if (kind === 'village') { Gfx.rect(ctx, bx, 132, 20, 20, '#8a5a2a'); Gfx.rect(ctx, bx, 136, 20, 2, '#5a3a1a'); Gfx.rect(ctx, bx, 146, 20, 2, '#5a3a1a'); Gfx.rect(ctx, bx + 2, 128, 16, 4, '#c8963a'); return true; }
    if (kind === 'farm') { Gfx.rect(ctx, bx - 2, 134, 26, 18, '#d8b04a'); for (let k = 0; k < 4; k++) Gfx.rect(ctx, bx - 2, 137 + k * 4, 26, 1, '#b8902a'); return true; }
    if (kind === 'savanna') { Gfx.poly(ctx, [[bx - 6, 152], [bx, 140], [bx + 18, 136], [bx + 28, 152]], '#8a6a4a'); Gfx.rect(ctx, bx + 4, 140, 10, 2, '#a8886a'); return true; }
    if (kind === 'glacier') { Gfx.poly(ctx, [[bx - 6, 152], [bx + 2, 128], [bx + 12, 122], [bx + 26, 152]], '#e8f4ff'); Gfx.poly(ctx, [[bx + 12, 122], [bx + 26, 152], [bx + 14, 152]], '#a8c8e0'); return true; }
    if (kind === 'jungle') { for (let k = 0; k < 4; k++) Gfx.poly(ctx, [[bx + 10, 152], [bx - 6 + k * 9, 118 + (k % 2) * 8], [bx + 2 + k * 9, 122 + (k % 2) * 8]], k % 2 ? '#2a8a3a' : '#3aa04a'); return true; }
    return false;
  },
});
