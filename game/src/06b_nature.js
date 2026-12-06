// ---------------------------------------------------------------------------
// Nature maps (v1.15): Mirror Lake, Bloom Ridge, Sunset River.
// Pixel-art scenes drawn in code; the static parts are cached layers.
// ---------------------------------------------------------------------------
Object.assign(BG, {
  pine(c, x, y, h, col, hi) {
    const tiers = 5;
    for (let k = 0; k < tiers; k++) {
      const top = y - h + k * h / (tiers + 1), ww = (k + 1.4) * h / 15;
      Gfx.poly(c, [[x, top - 3], [x - ww, top + h / 4], [x + ww, top + h / 4]], col);
      if (hi) Gfx.poly(c, [[x, top - 3], [x - ww * .5, top + h / 5], [x, top + h / 5]], hi);
    }
    c.fillStyle = '#2a1e14'; c.fillRect(Math.round(x) - 1, Math.round(y - 4), 2, 5);
  },
  peaks(c, w, base, pts, rock, dark, snow) {
    // jagged mountain range: pts = [[x, y], ...] across the width
    Gfx.poly(c, [[0, base], ...pts, [w, base]], rock);
    for (let i = 0; i < pts.length - 1; i++) { // shadow side of each peak
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      if (y1 > y0) Gfx.poly(c, [[x0, y0], [x1, y1], [x1, base], [x0 + (x1 - x0) * .3, base]], dark);
    }
    for (const [x, y] of pts) { // snow caps
      if (y > base - 22) continue;
      const s = Math.min(14, (base - y) * .35);
      Gfx.poly(c, [[x, y], [x - s * 1.1, y + s], [x - s * .4, y + s * .7], [x, y + s * 1.2], [x + s * .5, y + s * .6], [x + s * 1.1, y + s]], snow);
    }
  },
  natureLayer(kind, W) {
    if (kind === 'lake') return this.layer('o_lake', W + 80, 180, (c, w) => {
      Gfx.vgrad(c, 0, 0, w, 104, '#1e5ad0', '#8ac8f0', 12);
      const r = seeded(41);
      for (let i = 0; i < 6; i++) { // soft clouds
        const cx = Math.floor(r() * w), cy = 8 + Math.floor(r() * 30), cw = 20 + Math.floor(r() * 40);
        c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(cx, cy, cw, 3); c.fillRect(cx + 6, cy - 2, cw - 14, 2);
        c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(cx - 8, cy + 3, cw + 10, 2);
      }
      const pts = []; for (let x = -10; x <= w + 10; x += 14 + Math.floor(r() * 10)) pts.push([x, 50 + Math.floor(r() * 26) - (x > w * .3 && x < w * .7 ? 14 : 0)]);
      this.peaks(c, w, 96, pts, '#7a7a8a', '#4a4a5e', '#f4f6fa');
      Gfx.vgrad(c, 0, 88, w, 12, '#5a7a6a', '#3a6a3a', 4); // green foothills
      for (let i = 0; i < 36; i++) this.pine(c, Math.floor(r() * w), 100 + Math.floor(r() * 4), 14 + r() * 14, '#1a4a26', '#2e6a32');
      for (let i = 0; i < 10; i++) this.pine(c, Math.floor(r() * w), 104, 30 + r() * 26, '#143e20', '#2a6030');
      // mirror the whole scene into the lake
      const [tmp, tc] = makeCanvas(w, 104); tc.drawImage(c.canvas, 0, 0);
      c.save(); c.translate(0, 104 + 30); c.scale(1, -30 / 54); c.drawImage(tmp, 0, 50, w, 54, 0, 0, w, 54); c.restore();
      c.fillStyle = 'rgba(30,80,170,.28)'; c.fillRect(0, 104, w, 30);
      for (let y = 106; y < 134; y += 3) { c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(0, y, w, 1); }
    });
    if (kind === 'bloom') return this.layer('o_bloom', W + 80, 180, (c, w) => {
      Gfx.vgrad(c, 0, 0, w, 110, '#e8a890', '#ffe2a8', 12);
      const sx = Math.round(w * .32);
      for (let i = 6; i >= 1; i--) { c.globalAlpha = .12; Gfx.circle(c, sx, 64, i * 9, '#fff4c8'); } c.globalAlpha = 1;
      Gfx.circle(c, sx, 64, 9, '#fffbe6');
      const ridge = (base, amp, f, ph, col) => { const p = [[0, 140]]; for (let x = 0; x <= w; x += 4) p.push([x, base - Math.round(Math.sin(x / f + ph) * amp + Math.sin(x / (f * .37) + ph * 2) * amp * .3)]); p.push([w, 140]); Gfx.poly(c, p, col); };
      ridge(74, 6, 40, 1, '#d8a8a0');
      ridge(82, 8, 33, 3, '#b48a94');
      Gfx.poly(c, [[w * .5, 140], [w * .68, 78], [w * .72, 74], [w * .76, 80], [w * .95, 98], [w, 104], [w, 140]], '#6a5466'); // the big peak
      Gfx.poly(c, [[w * .72, 74], [w * .76, 80], [w * .9, 100], [w * .74, 100]], '#584656');
      ridge(98, 5, 28, 5, '#7a6a5a');
      ridge(110, 6, 46, 2, '#8a9a3a');
      const r = seeded(77); // flower fields on the near hills
      for (let i = 0; i < 70; i++) { const x0 = Math.floor(r() * w), y0 = 108 + Math.floor(r() * 28), n = 6 + Math.floor(r() * 14); for (let j = 0; j < n; j++) { c.fillStyle = r() > .5 ? '#e85ab8' : r() > .3 ? '#ff8ad0' : '#c03a98'; c.fillRect(x0 + Math.floor((r() - .5) * 18), y0 + Math.floor((r() - .5) * 6), 2, 1); } }
      for (let i = 0; i < 120; i++) { c.fillStyle = r() > .5 ? '#b8c84a' : '#6a8a2a'; c.fillRect(Math.floor(r() * w), 110 + Math.floor(r() * 26), 2, 1); }
      for (let k = 0; k < 10; k++) { const a = -.5 + k * .12; c.globalAlpha = .08; Gfx.poly(c, [[sx, 64], [sx + Math.cos(a + 1.5) * 140, 64 + Math.sin(a + 1.5) * 140], [sx + Math.cos(a + 1.56) * 140, 64 + Math.sin(a + 1.56) * 140]], '#fff4c8'); } c.globalAlpha = 1;
    });
    if (kind === 'river') return this.layer('o_river', W + 80, 180, (c, w) => {
      Gfx.vgrad(c, 0, 0, w, 44, '#14307a', '#4a5ab0', 8);
      Gfx.vgrad(c, 0, 44, w, 46, '#6a62b0', '#ffb860', 10);
      const sx = Math.round(w * .6), sy = 84;
      for (let i = 6; i >= 1; i--) { c.globalAlpha = .14; Gfx.circle(c, sx, sy, i * 7, '#ffd88a'); } c.globalAlpha = 1;
      const r = seeded(63);
      for (let i = 0; i < 14; i++) { // heavy blue clouds, lit from below
        const cx = Math.floor(r() * w), cy = 6 + Math.floor(r() * 46), cw = 30 + Math.floor(r() * 60), ch = 4 + Math.floor(r() * 6);
        c.fillStyle = r() > .5 ? '#22348a' : '#2c3e9a'; c.fillRect(cx, cy, cw, ch); c.fillRect(cx + 6, cy - 3, cw - 16, 3);
        c.fillStyle = cy > 28 ? '#c88aa0' : '#5a6ac8'; c.fillRect(cx + 4, cy + ch, cw - 8, 1);
      }
      for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; c.globalAlpha = .35; Gfx.line(c, sx, sy, sx + Math.cos(a) * 22, sy + Math.sin(a) * 22, '#ffe2a0'); } c.globalAlpha = 1;
      Gfx.circle(c, sx, sy, 5, '#fffbe6');
      // dark pine line on the horizon
      c.fillStyle = '#0e2018'; c.fillRect(0, 86, w, 6);
      for (let x = 0; x < w; x += 3 + Math.floor(r() * 4)) this.pine(c, x, 90, 8 + r() * 14, '#0e2018');
      Gfx.vgrad(c, 0, 90, w, 46, '#4a9a4a', '#2a6a2a', 8);
      // winding river from the near bank up to the trees
      for (let y = 91; y < 136; y++) { const k = (y - 91) / 45, cx = w * .3 + Math.sin(k * 6 + .5) * (8 + k * 36), hw = 1.5 + k * k * 34; c.fillStyle = y < 96 ? '#ffd8a0' : mix('#d8e4f4', '#7a9ad8', k); c.fillRect(Math.round(cx - hw), y, Math.round(hw * 2), 1); c.fillStyle = '#2e5a2a'; c.fillRect(Math.round(cx - hw) - 1, y, 1, 1); c.fillStyle = 'rgba(255,220,170,.55)'; c.fillRect(Math.round(cx - hw * .2), y, Math.max(1, Math.round(hw * .35)), 1); }
      for (let i = 0; i < 90; i++) { c.fillStyle = r() > .5 ? '#5aa84a' : '#9ac88a'; c.fillRect(Math.floor(r() * w), 94 + Math.floor(r() * 40), 1, 1); }
    });
    return null;
  },
  nature(ctx, camX, t, kind, worldW, px) {
    const W = G.W, fy = 140, snow = this.weather === 'snow';
    const lay = this.natureLayer(kind, W); if (!lay) return false;
    ctx.drawImage(lay, px, 0);
    const grass = (top, bot, blade, extra) => {
      Gfx.vgrad(ctx, 0, fy - 8, W, 48, snow ? '#c9d6e6' : top, snow ? '#8a9ab0' : bot, 6);
      for (let i = 0; i < 70; i++) { const x = Math.round((i * 29) % worldW - camX); if (x > -2 && x < W) { Gfx.rect(ctx, x, fy - 9, 1, 2 + i % 3, snow ? '#e9f0fa' : blade); if (extra && !snow) extra(x, i); } }
    };
    if (kind === 'lake') {
      for (let i = 0; i < 16; i++) { const x = Math.round(((i * 37 + t * 6 * (i % 2 ? 1 : -1)) % (W + 40) + W + 40) % (W + 40)) - 20, y = 108 + (i * 7) % 24; ctx.globalAlpha = .35; Gfx.rect(ctx, x, y, 6 + i % 4 * 2, 1, '#e9f4ff'); }
      ctx.globalAlpha = 1;
      grass('#4a8a2a', '#2a5a1a', '#6aa83a', (x, i) => { if (i % 5 === 0) Gfx.rect(ctx, x, fy - 14, 1, 6, '#8a6a3a'); });
    } else if (kind === 'bloom') {
      const sx = px + Math.round((W + 80) * .32); ctx.globalAlpha = .05 + Math.sin(t * .8) * .03; Gfx.circle(ctx, sx, 64, 50, '#fff4c8'); ctx.globalAlpha = 1;
      grass('#6a8a2a', '#3a5a1a', '#8aa83a', (x, i) => { Gfx.rect(ctx, x + 3, fy - 6 + (i * 7) % 30, 2, 2, i % 3 ? '#e85ab8' : '#ff9ad8'); Gfx.px(ctx, x + 9, fy + (i * 13) % 34, '#c84aa0'); });
      for (let i = 0; i < 10; i++) { const k = (t * .08 + i * .1) % 1, x = Math.round(((i * 53 + k * 200) % (W + 20)) - 10), y = Math.round(60 + k * 80 + Math.sin(t * 2 + i) * 4); ctx.globalAlpha = .7; Gfx.rect(ctx, x, y, 2, 1, '#ff9ad8'); }
      ctx.globalAlpha = 1;
    } else if (kind === 'river') {
      const sx = px + Math.round((W + 80) * .6); ctx.globalAlpha = .12 + Math.sin(t * 1.5) * .05; Gfx.circle(ctx, sx, 84, 26, '#ffd88a'); ctx.globalAlpha = 1;
      for (let i = 0; i < 12; i++) { const k = (t * .25 + i / 12) % 1, y = 91 + Math.round(k * 41); ctx.globalAlpha = .6 * (1 - k * .5); Gfx.rect(ctx, Math.round(px + (W + 80) * .3 + Math.sin(k * 6 + .5) * (8 + k * 36)), y, 2 + Math.round(k * 4), 1, '#ffffff'); }
      ctx.globalAlpha = 1;
      grass('#3a8a2e', '#1e4a1a', '#5aa83a', (x, i) => { if (i % 7 === 0) Gfx.px(ctx, x + 4, fy + (i * 11) % 30, '#d8f0e0'); });
    }
    return true;
  },
  natureFront(ctx, kind, bx) {
    if (kind === 'lake') { for (let k = 0; k < 5; k++) { Gfx.rect(ctx, bx + k * 5, 124 - k % 2 * 6, 1, 28 + k % 2 * 6, '#3a6a2a'); Gfx.rect(ctx, bx + k * 5, 124 - k % 2 * 6, 2, 6, '#6a4a2a'); } return true; }
    if (kind === 'bloom') { Gfx.circle(ctx, bx + 11, 142, 12, '#4a6a22'); for (let k = 0; k < 7; k++) Gfx.rect(ctx, bx + 2 + (k * 7) % 20, 134 + (k * 5) % 12, 3, 2, k % 2 ? '#e85ab8' : '#ff9ad8'); return true; }
    if (kind === 'river') { Gfx.poly(ctx, [[bx - 4, 152], [bx + 2, 138], [bx + 14, 134], [bx + 26, 140], [bx + 28, 152]], '#5a5a62'); Gfx.rect(ctx, bx + 6, 138, 8, 2, '#7a7a84'); return true; }
    return false;
  },
});
Object.assign(VENUES, {
  lake: { out: true, n: 'MIRROR LAKE' },
  bloom: { out: true, n: 'BLOOM RIDGE' },
  river: { out: true, n: 'SUNSET RIVER' },
});
