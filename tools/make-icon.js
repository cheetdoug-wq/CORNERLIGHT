// App icon generator (v1.17). Runs inside the built game page via a Playwright driver that passes {ev};
// draws a 128x128 pixel icon and upscales it x8 to 1024 (POSES=uppercut is the shipped one).
module.exports = async ({ p, ev }) => {
  const poses = (process.env.POSES || 'win_flex,uppercut,jab,win_sky').split(',');
  const out = await ev(([poses, SCALE, FY]) => {
    function make(poseName) {
      const N = 128; const [cv, c] = makeCanvas(N, N);
      const cx = 70, cy = 50;
      // banded radial background (8-bit look)
      const bands = ['#ffd76a', '#f6a63a', '#e0602c', '#b23a3a', '#7a2442', '#4a1a40', '#2a1434', '#170c24', '#0c0716'];
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const d = Math.hypot(x - cx, (y - cy) * 1.05);
        let k = d / 9.5 + ((x + y) & 1) * 0.35;
        Gfx.rect(c, x, y, 1, 1, bands[Math.min(bands.length - 1, Math.floor(k))]);
      }
      // sunburst rays
      c.globalAlpha = .16;
      for (let i = 0; i < 16; i += 2) {
        const a0 = i / 16 * Math.PI * 2 + .1, a1 = (i + 1) / 16 * Math.PI * 2 + .1;
        Gfx.poly(c, [[cx, cy], [cx + Math.cos(a0) * 200, cy + Math.sin(a0) * 200], [cx + Math.cos(a1) * 200, cy + Math.sin(a1) * 200]], '#fff3c0');
      }
      c.globalAlpha = 1;
      // octagon cage behind: fence posts + chain-link diamonds in lower third
      const fy = 92;
      c.globalAlpha = .55;
      for (let x = -40; x < 170; x += 6) { Gfx.line(c, x, fy, x + 36, N, '#1a0f26'); Gfx.line(c, x + 36, fy, x, N, '#1a0f26'); }
      c.globalAlpha = 1;
      Gfx.rect(c, 0, fy - 2, N, 3, '#141020'); Gfx.rect(c, 0, fy - 2, N, 1, '#5a4060');
      for (const x of [6, 40, 88, 121]) { Gfx.rect(c, x - 1, fy - 2, 3, N, '#141020'); Gfx.rect(c, x - 1, fy - 2, 1, N, '#5a4060'); }
      // fighter on its own layer, then rim-light outline
      const [fc, f] = makeCanvas(N, N);
      const L = defaultLook({ skin: 3, hair: 'crop', corner: 0, gloves: 'classic', shortsPat: 'stripe', waist: 'belt' });
      drawFighter(f, L, POSE[poseName], 60, FY, 1, { scale: SCALE });
      const [oc, o] = makeCanvas(N, N);
      for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, -1], [1, -1], [-1, 1], [1, 1], [-2, -1], [2, -1], [-1, -2], [1, -2]]) o.drawImage(fc, dx, dy);
      o.globalCompositeOperation = 'source-in'; Gfx.rect(o, 0, 0, N, N, '#fff6d0');
      const [kc, k] = makeCanvas(N, N);
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) k.drawImage(fc, dx, dy);
      k.globalCompositeOperation = 'source-in'; Gfx.rect(k, 0, 0, N, N, '#0a0610');
      c.drawImage(oc, 0, 0); c.drawImage(kc, 0, 0); c.drawImage(fc, 0, 0);
      // vignette corners
      c.globalAlpha = .35;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const d = Math.hypot(x - 64, y - 64); if (d > 70 && ((x ^ y) & 1)) Gfx.rect(c, x, y, 1, 1, '#05030a'); }
      c.globalAlpha = 1;
      // impact sparks off the rising glove
      const star = (x, y, r, col) => { Gfx.poly(c, [[x, y - r], [x + 1, y - 1], [x + r, y], [x + 1, y + 1], [x, y + r], [x - 1, y + 1], [x - r, y], [x - 1, y - 1]], col); };
      star(114, 10, 14, '#f6a63a'); star(114, 10, 10, '#ffd76a'); star(114, 10, 6, '#ffffff'); Gfx.circle(c, 114, 10, 2, '#ffffff');
      star(92, 6, 4, '#ffd76a'); star(122, 28, 3, '#ffd76a'); star(104, 32, 2, '#fff6d0');
      for (const [x, y] of [[120, 18], [108, 2], [98, 14], [126, 6]]) Gfx.rect(c, x, y, 1, 1, '#fff6d0');
      const [bc, b] = makeCanvas(1024, 1024); b.imageSmoothingEnabled = false; b.drawImage(cv, 0, 0, 1024, 1024);
      return bc.toDataURL('image/png');
    }
    return poses.map(make);
  }, [poses, +(process.env.SCALE || 2.1), +(process.env.FY || 150)]);
  out.forEach((d, i) => require('fs').writeFileSync(`ic_${poses[i]}.png`, Buffer.from(d.split(',')[1], 'base64')));
};
