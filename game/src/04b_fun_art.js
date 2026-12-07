// ---------------------------------------------------------------------------
// v1.16 funny outfits: hats, face pieces and full suits, drawn in code on top
// of the posed fighter so they move with every punch, kick and fall.
// ---------------------------------------------------------------------------
const FUN = {
  hat: [
    { id: 'none', n: 'No Hat', d: 'Just your head.' },
    { id: 'party', n: 'Party Hat', d: 'Every fight is a party if you win it.', coins: 40 },
    { id: 'chef', n: 'Chef Hat', d: 'Cooking up something. It is a beating.', coins: 60 },
    { id: 'propeller', n: 'Propeller Cap', d: 'It spins faster when you throw a combo. (It does not.)', coins: 80 },
    { id: 'viking', n: 'Viking Helmet', d: 'Horns not legal in the CFL. Nobody told the ref.', coins: 120 },
    { id: 'cone', n: 'Traffic Cone', d: 'Found it in the parking garage. Fits perfectly.', cash: 300 },
    { id: 'cowboy', n: 'Ten Gallon Hat', d: 'Holds about two gallons. Do not ask.', cash: 450 },
    { id: 'pirate', n: 'Pirate Hat', d: 'Borrowed from the ferry gift shop. Forever.', cash: 500 },
    { id: 'crown', n: 'Burger Crown', d: 'Paper crown. Real royalty.', cash: 800 },
    { id: 'chicken', n: 'Lucky Chicken', d: 'A rubber chicken that lives on your head now.', prize: 'epic' },
    { id: 'halo', n: 'Halo', d: 'For the cleanest fighter on the coast.', prize: 'legend' },
  ],
  face: [
    { id: 'none', n: 'Nothing', d: 'Your face, as it is.' },
    { id: 'shades', n: 'Big Shades', d: 'Cannot see the punches coming. Looks great.', coins: 50 },
    { id: 'clown', n: 'Clown Nose', d: 'Honk.', cash: 150 },
    { id: 'disguise', n: 'Nose Disguise', d: 'Glasses, nose and mustache. Nobody will know.', coins: 90 },
    { id: 'monocle', n: 'Monocle', d: 'Very fancy. Falls off on every hit.', cash: 350 },
    { id: 'luchador', n: 'Wrestling Mask', d: 'Red and gold. Instantly 20% more dramatic.', cash: 700 },
    { id: 'pixel', n: 'Pixel Shades', d: 'Deal with it.', prize: 'rare' },
  ],
  suit: [
    { id: 'none', n: 'No Suit', d: 'Fight trunks only.' },
    { id: 'tutu', n: 'Pink Tutu', d: 'Light on your feet. Very light.', coins: 100 },
    { id: 'cape', n: 'Super Cape', d: 'Does nothing. Flaps beautifully.', coins: 200 },
    { id: 'tux', n: 'Tuxedo', d: 'For black-tie knockouts.', coins: 150 },
    { id: 'hawaii', n: 'Beach Shirt', d: 'Fight like you are on vacation.', cash: 400 },
    { id: 'dino', n: 'Dino Suit', d: 'Tail and spikes. Roar not included.', coins: 180 },
    { id: 'banana', n: 'Banana Suit', d: 'Half peeled. Fully dangerous.', cash: 900 },
    { id: 'hotdog', n: 'Hot Dog', d: 'With mustard. Do not bite.', prize: 'epic' },
    { id: 'gold', n: 'Solid Gold', d: 'You are a trophy now.', prize: 'legend' },
  ],
};
const FUN_KEY = { hat: 'funHat', face: 'funFace', suit: 'funSuit' };
const RARITY = { common: ['COMMON', '#9aa0b0'], rare: ['RARE', '#5aa8ff'], epic: ['EPIC', '#c87aff'], legend: ['LEGENDARY', '#ffd24a'] };

const FunArt = {
  sleeve(look) { return ({ banana: '#f4d03f', tux: '#1a1a22', hawaii: '#2ab0a0', dino: '#4a9a3a' })[look.funSuit] || null; },
  // behind everything: cape, dino tail
  back(ctx, g) {
    const { H, N, u, f, add, polyL, cap, look, B, torso } = g, s = look.funSuit, t = G.t;
    if (s === 'cape') {
      const w1 = Math.sin(t * 5 + (g.facing || 0)) * 1.5, w2 = Math.sin(t * 5 + 1.3) * 2;
      polyL([add(add(N, u, -1), f, -B.cw / 2 + 1), add(add(N, u, -1), f, 1.5), add(add(H, u, -12), f, -3 + w1), add(add(H, u, -14), f, -10 + w2), add(add(H, u, -6), f, -13 + w2)], '#c22a2a');
      polyL([add(add(N, u, -1), f, -B.cw / 2 + 1), add(add(H, u, -6), f, -13 + w2), add(add(H, u, -2), f, -11 + w2)], '#8a1a1a', false);
    }
    if (s === 'dino') {
      const w = Math.sin(t * 3) * 1.2;
      const a = add(add(H, u, 2), f, -B.ww / 2), b = add(add(H, u, -4), f, -B.ww / 2 - 7), c = add(add(H, u, -10), f, -B.ww / 2 - 14 + w);
      cap(a, b, 3, '#4a9a3a'); cap(b, c, 1.6, '#4a9a3a');
      for (let k = 0; k < 4; k++) { const q = add(add(H, u, 4 + k * torso / 5), f, -B.ww / 2 - .6); polyL([add(q, u, -1.6), add(q, u, 1.6), add(q, f, -3.2)], '#e8d03a'); }
    }
    if (s === 'hotdog') {
      cap(add(add(H, u, -2), f, -B.ww / 2 - 1.8), add(add(N, u, 2), f, -B.cw / 2 - 1.8), 2.8, '#d9984a');
    }
  },
  // on the torso, under the near arm
  torso(ctx, g) {
    const { H, N, u, f, add, polyL, cap, pix, col, tP, B, look, torso, sc, L } = g, s = look.funSuit, cw = B.cw, ww = B.ww;
    if (s === 'banana') {
      polyL(tP, '#f4d03f');
      pix(add(add(H, u, 9), f, 1), '#8a6a1a'); pix(add(add(H, u, 13), f, -2), '#8a6a1a'); pix(add(add(N, u, -5), f, 2), '#8a6a1a');
      const top = add(g.C, g.hu, g.hr + 1.2); cap(top, add(add(top, g.hu, 2.6), g.hf, -1), 1, '#6a4a1a');
    }
    if (s === 'tux') {
      polyL(tP, '#1a1a22');
      polyL([add(add(N, u, -.6), f, -1), add(add(N, u, -.6), f, cw / 2 - .5), add(add(N, u, -10), f, cw / 2 - 2)], '#f4efe1', false);
      const bt = add(add(N, u, -1.3), f, cw / 2 - 1.5); pix(bt, '#c22a2a'); pix(add(bt, f, -1), '#c22a2a'); pix(add(bt, f, 1), '#c22a2a');
      for (let k = 0; k < 2; k++) pix(add(add(N, u, -12 - k * 3), f, cw / 2 - 2), '#e8c060');
    }
    if (s === 'hawaii') {
      polyL([tP[0], tP[1], tP[2], add(add(N, u, -1), f, 0), add(H, f, -1)], '#2ab0a0');
      polyL([add(add(N, u, -1), f, 1.5), tP[3], tP[4], tP[5], tP[6], add(H, f, 2)], '#2ab0a0');
      const fl = ['#ff5ab0', '#ffe27a', '#ff8a3a'];
      for (let k = 0; k < 6; k++) pix(add(add(H, u, 3 + (k * 7) % 15), f, (k % 2 ? 3.5 : -3) + (k % 3) * .7), fl[k % 3]);
    }
    if (s === 'dino') {
      polyL(tP, '#4a9a3a');
      polyL([add(add(H, u, 1), f, 1), add(add(H, u, 1), f, ww / 2 + B.belly - .5), add(add(N, u, -4), f, cw / 2 - 1), add(add(N, u, -4), f, 1)], '#c8e070', false);
    }
    if (s === 'hotdog') {
      polyL(tP, '#b8402a');
      for (let k = 0; k < 6; k++) pix(add(add(H, u, 3 + k * 2.4), f, (k % 2 ? 1.5 : -.5)), '#ffd02a');
      cap(add(add(H, u, -2), f, ww / 2 + B.belly + 1.6), add(add(N, u, 2), f, cw / 2 + 1.4), 2.8, '#e0a85a');
    }
    if (s === 'cape') { const k = add(add(N, u, -1), f, cw / 2 - 1.5); g.circ(k, .9, '#f2c14e'); }
    if (s === 'gold' && Math.sin(G.t * 3 + (g.facing || 0)) > .7) { const sp = sc(add(add(N, u, -4 - (G.t * 5 % 8)), f, 2)); Gfx.px(ctx, sp[0], sp[1], col('#ffffff')); }
  },
  // around the hips, over the shorts
  waist(ctx, g) {
    const { H, u, f, add, polyL, look, B } = g, s = look.funSuit, ww = B.ww;
    if (s === 'tutu') {
      for (const [c, d] of [['#ff8ac8', 0], ['#ffb8e0', 1.2]]) {
        const p = []; const n = 7;
        for (let i = 0; i <= n; i++) { const x = -ww / 2 - 5 + d + i * (ww + 10 - d * 2) / n; p.push(add(add(H, u, i % 2 ? -5 + d : -3 + d), f, x)); }
        p.push(add(add(H, u, 1.5), f, ww / 2 + 2), add(add(H, u, 1.5), f, -ww / 2 - 2));
        polyL(p, c, d === 0);
      }
    }
    if (s === 'banana') {
      for (const x of [-ww / 2 - .5, .5, ww / 2 + 1]) polyL([add(add(H, u, 2), f, x - 2), add(add(H, u, 2), f, x + 2), add(add(H, u, -9), f, x + (x > 0 ? 2.5 : -2.5))], '#e8c030');
    }
  },
  // hats + face pieces, in head-local space (x toward the face, y up)
  head(ctx, look, hp, r, sc, L, col, polyH, pix, opt) {
    const t = G.t, h = look.funHat, fc = look.funFace;
    const circ = (x, y, rr, c, o = true) => { const s = sc(hp(x, y)); if (o) Gfx.circle(ctx, s[0], s[1], L(rr) + 1, col(OUTL)); Gfx.circle(ctx, s[0], s[1], L(rr), col(c)); };
    const line = (x0, y0, x1, y1, c) => { const a = sc(hp(x0, y0)), b = sc(hp(x1, y1)); Gfx.line(ctx, a[0], a[1], b[0], b[1], col(c)); };
    // face first so hats sit over the mask edge
    if (fc === 'luchador') {
      const o = []; for (let k = 0; k <= 12; k++) { const a = -.45 + k * (Math.PI * 1.2) / 12; o.push([-.2 + Math.cos(a) * (r + .7), .5 + Math.sin(a) * (r + .7)]); } o.push([-.2, -.5]);
      polyH(o, '#c22a2a');
      polyH([[-.2, r + 1.1], [.6, r + 1.1], [.6, -.6], [-.2, -.6]], '#f2c14e', false);
      pix(r * .45, 1.6, '#f2c14e'); pix(r * .72, 1.6, '#f2c14e'); pix(r * .45, .2, '#f2c14e'); pix(r * .72, .2, '#f2c14e');
      pix(r * .58, .9, '#1a1014'); pix(r * .35, .9, '#e9e2d6');
    }
    if (fc === 'shades') { polyH([[r * .22, 1.8], [r * 1.08, 1.8], [r * 1.02, .1], [r * .25, .3]], '#14141c'); line(r * .22, 1.4, -r * .2, 1.2, '#14141c'); pix(r * .85, 1.4, '#6a7aa0'); }
    if (fc === 'pixel') { polyH([[r * .1, 2], [r * 1.12, 2], [r * 1.12, 1], [r * .95, .1], [r * .55, .1], [r * .4, 1], [r * .1, 1]], '#05060a', false); pix(r * .65, 1.4, '#ffffff'); pix(r * .95, 1.4, '#ffffff'); line(r * .1, 1.6, -r * .3, 1.5, '#05060a'); }
    if (fc === 'clown') circ(r + 1.2, -.9, 1.3, '#e8202a');
    if (fc === 'disguise') {
      circ(r * .6, 1, 1.4, '#e9e2d6'); pix(r * .62, 1, '#1a1014');
      circ(r + .9, -.8, 1.4, '#f0a0a0');
      polyH([[r * .35, -1.9], [r * 1.25, -2], [r * 1.2, -3.1], [r * .4, -3]], '#1a1014');
    }
    if (fc === 'monocle') { const s = sc(hp(r * .58, .9)); Gfx.circle(ctx, s[0], s[1], L(1.8) + 1, col('#e8c060')); Gfx.circle(ctx, s[0], s[1], L(1.8), col('rgba(200,230,255,.35)')); pix(r * .58, .9, '#1a1014'); line(r * .58, -.9, r * .2, -r - 1.5, '#e8c060'); }
    if (!h || h === 'none') return;
    const base = r * .45 + .5;
    if (h === 'party') {
      polyH([[-r * .85, base], [r * .65, base + .4], [-.4, r + 8.5]], '#ff5ab0');
      pix(-.5, base + 2.5, '#ffe27a'); pix(.6, base + 4.5, '#5ae0ff'); pix(-1, base + 6, '#ffe27a'); pix(-.3, base + 1, '#5ae0ff');
      circ(-.4, r + 9, 1.2, '#ffe27a');
    }
    if (h === 'cone') {
      polyH([[-r - 1.2, base], [r + 1, base], [r + 1, base - 1.2], [-r - 1.2, base - 1.2]], '#2a2a2a');
      polyH([[-r + .3, base], [r - .5, base], [-.2, r + 9.5]], '#ff7a1a');
      polyH([[-r * .45, base + 4], [r * .3, base + 4], [r * .18, base + 5.6], [-r * .35, base + 5.6]], '#f4efe1', false);
    }
    if (h === 'viking') {
      polyH([[-r - .5, base], [r + .3, base + .3], [r * .7, r + 2], [-.2, r + 3], [-r * .9, r + 1.5]], '#9aa0aa');
      polyH([[-r - .5, base], [r + .3, base + .3], [r + .3, base + 1.5], [-r - .5, base + 1.2]], '#6a6a72', false);
      polyH([[-r * .9, base + 1.4], [-r - 1.5, base + 2.2], [-r - 3.5, r + 5], [-r - 2.2, r + 5.8], [-r * .7, base + 3]], '#f0e6c8');
      polyH([[r * .6, base + 1.6], [r + 1.4, base + 2.4], [r + 3.4, r + 5], [r + 2.2, r + 5.8], [r * .4, base + 3]], '#f0e6c8');
    }
    if (h === 'crown') {
      polyH([[-r * .9, base], [r * .8, base + .3], [r * .9, r + 4], [r * .45, r + 1.6], [0, r + 4.4], [-r * .45, r + 1.6], [-r * .95, r + 4]], '#f2c14e');
      pix(0, base + 2, '#c22a2a'); pix(r * .45, base + 1.5, '#2a8aff'); pix(-r * .45, base + 1.5, '#2a8aff');
    }
    if (h === 'propeller') {
      const o = []; for (let k = 0; k <= 10; k++) { const a = .1 + k * (Math.PI - .2) / 10; o.push([-.2 + Math.cos(a) * (r + .8), .5 + Math.sin(a) * (r + .8)]); }
      polyH(o, '#2a5aff'); polyH([[-.9, base], [.5, base], [.5, r + 1.3], [-.9, r + 1.3]], '#e8202a', false); pix(r * .8, base, '#ffe27a'); pix(-r * .9, base, '#ffe27a');
      line(-.2, r + 1.3, -.2, r + 3.2, '#2a2a2a');
      const sp = Math.cos(t * 22) * 4.5; line(-.2 - sp, r + 3.4, -.2 + sp, r + 3.4, '#ffe27a'); pix(-.2, r + 3.4, '#e8202a');
    }
    if (h === 'cowboy') {
      polyH([[-r - 4, base + .6], [r + 4, base + .2], [r + 4.4, base + 1.4], [-r - 4.4, base + 1.8]], '#8a5a2a');
      polyH([[-r * .85, base + 1.4], [r * .8, base + 1.2], [r * .75, r + 4], [0, r + 3.2], [-r * .8, r + 4.2]], '#a8703a');
      polyH([[-r * .85, base + 1.4], [r * .8, base + 1.2], [r * .8, base + 2.4], [-r * .85, base + 2.6]], '#3a2414', false);
    }
    if (h === 'chef') {
      polyH([[-r * .8, base], [r * .7, base], [r * .75, r + 2.5], [-r * .85, r + 2.5]], '#f4f4f0');
      circ(-r * .55, r + 3.5, 2.3, '#f4f4f0'); circ(r * .45, r + 3.6, 2.3, '#f4f4f0'); circ(-.1, r + 5, 2.6, '#f4f4f0');
      polyH([[-r * .8, base], [r * .7, base], [r * .7, base + 1], [-r * .8, base + 1]], '#d8d8d0', false);
    }
    if (h === 'pirate') {
      polyH([[-r - 3.5, base + 1], [r + 3.5, base + 1.4], [r + 1.5, r + 3.2], [-.2, r + 4.4], [-r - 1.6, r + 3]], '#1a1a22');
      polyH([[-r - 3.5, base + 1], [r + 3.5, base + 1.4], [r + 3, base + 2.2], [-r - 3, base + 1.8]], '#e8c060', false);
      pix(-.2, r + 2.2, '#f4efe1'); pix(-.9, r + 1.6, '#f4efe1'); pix(.5, r + 1.6, '#f4efe1');
    }
    if (h === 'chicken') {
      const b = Math.abs(Math.sin(t * 4)) * .8;
      polyH([[-r - 2, r + 2 + b], [-r - 3.6, r + 4.5 + b], [-r - .8, r + 3.8 + b]], '#f4f4f0');
      circ(-.6, r + 2.6 + b, 3, '#f8f8f4');
      circ(r * .6, r + 5.2 + b, 1.8, '#f8f8f4');
      pix(r * .6, r + 7.1 + b, '#e8202a'); pix(r * .6 - .8, r + 7.3 + b, '#e8202a'); pix(r * .6 + .8, r + 6.9 + b, '#e8202a');
      polyH([[r * .6 + 1.6, r + 5.6 + b], [r * .6 + 3.4, r + 5 + b], [r * .6 + 1.6, r + 4.4 + b]], '#ffa020', false);
      pix(r * .6 + .7, r + 5.6 + b, '#1a1014'); pix(r * .6 + 1.4, r + 4 + b, '#e8202a');
      polyH([[-1.8, r + 1.2 + b], [1.2, r + 1.2 + b], [0, r + 3 + b]], '#e8e4dc', false);
    }
    if (h === 'halo') {
      const y = r + 4 + Math.sin(t * 2.5) * .6, o = [];
      for (let k = 0; k <= 16; k++) { const a = k / 16 * Math.PI * 2; o.push([-.2 + Math.cos(a) * 4.6, y + Math.sin(a) * 1.3]); }
      const sp = o.map(q => sc(hp(q[0], q[1])));
      for (let k = 0; k < sp.length - 1; k++) Gfx.line(ctx, sp[k][0], sp[k][1], sp[k + 1][0], sp[k + 1][1], col('#ffe27a'));
      if (Math.sin(t * 4) > .6) pix(4, y + 1.5, '#ffffff');
    }
  },
};
