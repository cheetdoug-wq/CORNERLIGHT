// ---------------------------------------------------------------------------
// Pixel primitives: crisp scanline polygons, capsules, circles, dithers
// ---------------------------------------------------------------------------
const Gfx = {
  onResize() {},
  poly(ctx, pts, col) {
    if (pts.length < 3) return;
    ctx.fillStyle = col;
    let minY = 1e9, maxY = -1e9;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    minY = Math.floor(minY); maxY = Math.ceil(maxY);
    const n = pts.length, xs = [];
    for (let y = minY; y <= maxY; y++) {
      const sy = y + .5; xs.length = 0;
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n];
        if ((a[1] <= sy && b[1] > sy) || (b[1] <= sy && a[1] > sy)) xs.push(a[0] + (sy - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) { const x0 = Math.round(xs[i]), x1 = Math.round(xs[i + 1]); if (x1 > x0) ctx.fillRect(x0, y, x1 - x0, 1); }
    }
  },
  circle(ctx, cx, cy, r, col) {
    ctx.fillStyle = col;
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      const dy = y + .5 - cy; if (dy * dy > r2) continue;
      const dx = Math.sqrt(r2 - dy * dy);
      const x0 = Math.round(cx - dx), x1 = Math.round(cx + dx);
      if (x1 > x0) ctx.fillRect(x0, y, x1 - x0, 1);
    }
  },
  capsule(ctx, ax, ay, bx, by, r, col) {
    const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L * r, ny = dx / L * r;
    this.poly(ctx, [[ax + nx, ay + ny], [bx + nx, by + ny], [bx - nx, by - ny], [ax - nx, ay - ny]], col);
    this.circle(ctx, ax, ay, r, col); this.circle(ctx, bx, by, r, col);
  },
  outlinePoly(ctx, pts, col) { for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) this.poly(ctx, pts.map(p => [p[0] + ox, p[1] + oy]), col); },
  rect(ctx, x, y, w, h, col) { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); },
  px(ctx, x, y, col) { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); },
  dither(ctx, x, y, w, h, col, phase = 0) { ctx.fillStyle = col; for (let j = 0; j < h; j++) for (let i = (j + phase) & 1; i < w; i += 2) ctx.fillRect(x + i, y + j, 1, 1); },
  vgrad(ctx, x, y, w, h, c1, c2, steps = 8) {
    for (let i = 0; i < steps; i++) { ctx.fillStyle = mix(c1, c2, i / (steps - 1)); const y0 = Math.round(y + h * i / steps), y1 = Math.round(y + h * (i + 1) / steps); ctx.fillRect(x, y0, w, y1 - y0); }
  },
  line(ctx, x0, y0, x1, y1, col) {
    ctx.fillStyle = col; x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
    for (let k = 0; k < 2000; k++) { ctx.fillRect(x0, y0, 1, 1); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  },
};
function hexToRgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function rgbToHex(r, g, b) { return '#' + [r, g, b].map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join(''); }
const _mixCache = {};
function mix(a, b, t) { const k = a + b + t.toFixed(3); if (_mixCache[k]) return _mixCache[k]; const A = hexToRgb(a), B = hexToRgb(b); return _mixCache[k] = rgbToHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); }
function shade(c, t) { return t < 0 ? mix(c, '#0a0610', -t) : mix(c, '#fff6e0', t); }

// Offscreen canvas helper
function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; }
