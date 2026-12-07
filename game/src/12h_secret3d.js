// ---------------------------------------------------------------- REAL 3D SECRET FINISHERS
// A tiny software 3D renderer (flat-shaded boxes, painter's sort, near-plane clipping) and three
// cinematic secret finishers built on it: the fight cuts into a full 3D cage, the camera flies
// round the fighters, then it cuts back to the 2D cage with them down.
const R3 = (() => {
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const mul = (A, B) => { const C = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) C[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j]; return C; };
  const app = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
  const rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const child = (F, off, R) => ({ R: R ? mul(F.R, R) : F.R, t: add(F.t, app(F.R, off)) });
  const LIGHT = norm([.35, 1, .55]), NEAR = 4;
  const rgbC = {};
  const rgb = h => rgbC[h] || (rgbC[h] = h[0] === '#' ? [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)] : [128, 128, 128]);
  const lit = (h, k) => { const c = rgb(h); return 'rgb(' + Math.min(255, c[0] * k | 0) + ',' + Math.min(255, c[1] * k | 0) + ',' + Math.min(255, c[2] * k | 0) + ')'; };
  const BOX = [ // normal, then the four corners as signs
    [[1, 0, 0], [[1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1]]], [[-1, 0, 0], [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]]],
    [[0, 1, 0], [[-1, 1, -1], [-1, 1, 1], [1, 1, 1], [1, 1, -1]]], [[0, -1, 0], [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]]],
    [[0, 0, 1], [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]]], [[0, 0, -1], [[-1, -1, -1], [-1, 1, -1], [1, 1, -1], [1, -1, -1]]],
  ];
  class Scene {
    constructor(W, H) { this.W = W; this.H = H; this.items = []; }
    cam(eye, tgt, F) {
      this.E = eye; this.f = norm(sub(tgt, eye)); this.r = norm(cross(this.f, [0, 1, 0])); this.u = cross(this.r, this.f); this.F = F; this.items = [];
    }
    cs(P) { const d = sub(P, this.E); return [dot(d, this.r), dot(d, this.u), dot(d, this.f)]; } // camera space
    pr(c) { return [this.W / 2 + c[0] * this.F / c[2], this.H / 2 - c[1] * this.F / c[2]]; }
    clip(cp) { // keep the part of the polygon in front of the near plane
      const out = [];
      for (let i = 0; i < cp.length; i++) {
        const a = cp[i], b = cp[(i + 1) % cp.length], ia = a[2] >= NEAR, ib = b[2] >= NEAR;
        if (ia) out.push(a);
        if (ia !== ib) { const k = (NEAR - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, NEAR]); }
      }
      return out;
    }
    poly(pts, col, o = {}) { // world polygon -> queued (or drawn now with o.now)
      if (o.n) { const c = pts.reduce((s, q) => add(s, q), [0, 0, 0]).map(v => v / pts.length); if (dot(o.n, sub(this.E, c)) <= 0) return; }
      const cp = this.clip(pts.map(q => this.cs(q))); if (cp.length < 3) return;
      const k = o.n ? .5 + .62 * Math.max(0, dot(o.n, LIGHT)) + (o.glow || 0) : (o.k || 1);
      const it = { p: cp.map(c => this.pr(c)), z: cp.reduce((s, c) => s + c[2], 0) / cp.length + (o.bias || 0), c: o.raw ? col : lit(col, k), e: o.edge === false ? null : lit(col, k * .62), a: o.a == null ? 1 : o.a };
      if (o.now) this.drawIt(this.ctx, it); else this.items.push(it);
    }
    line(a, b, col, o = {}) {
      let ca = this.cs(a), cb = this.cs(b);
      if (ca[2] < NEAR && cb[2] < NEAR) return;
      if (ca[2] < NEAR) { const k = (NEAR - ca[2]) / (cb[2] - ca[2]); ca = [ca[0] + (cb[0] - ca[0]) * k, ca[1] + (cb[1] - ca[1]) * k, NEAR]; }
      if (cb[2] < NEAR) { const k = (NEAR - cb[2]) / (ca[2] - cb[2]); cb = [cb[0] + (ca[0] - cb[0]) * k, cb[1] + (ca[1] - cb[1]) * k, NEAR]; }
      const it = { l: [this.pr(ca), this.pr(cb)], z: (ca[2] + cb[2]) / 2 + (o.bias || 0), c: col, a: o.a == null ? 1 : o.a, w: o.w || 1 };
      if (o.now) this.drawIt(this.ctx, it); else this.items.push(it);
    }
    dotAt(P, col, sz, o = {}) { const c = this.cs(P); if (c[2] < NEAR) return; const s = this.pr(c), r = Math.max(1, sz * this.F / c[2]); const it = { d: [s[0] - r / 2, s[1] - r / 2, r], z: c[2], c: col, a: o.a == null ? 1 : o.a }; if (o.now) this.drawIt(this.ctx, it); else this.items.push(it); }
    box(F, c, s, col, o = {}) {
      for (const [n, cs] of BOX) {
        const wn = app(F.R, n);
        this.poly(cs.map(q => add(F.t, app(F.R, [c[0] + q[0] * s[0] / 2, c[1] + q[1] * s[1] / 2, c[2] + q[2] * s[2] / 2]))), col, { n: wn, glow: o.glow, a: o.a });
      }
    }
    drawIt(ctx, it) {
      ctx.globalAlpha = it.a;
      if (it.l) { ctx.strokeStyle = it.c; ctx.lineWidth = it.w; ctx.beginPath(); ctx.moveTo(it.l[0][0], it.l[0][1]); ctx.lineTo(it.l[1][0], it.l[1][1]); ctx.stroke(); }
      else if (it.d) { ctx.fillStyle = it.c; ctx.fillRect(Math.round(it.d[0]), Math.round(it.d[1]), Math.ceil(it.d[2]), Math.ceil(it.d[2])); }
      else {
        ctx.fillStyle = it.c; ctx.beginPath(); ctx.moveTo(it.p[0][0], it.p[0][1]); for (let i = 1; i < it.p.length; i++) ctx.lineTo(it.p[i][0], it.p[i][1]); ctx.closePath(); ctx.fill();
        if (it.e) { ctx.strokeStyle = it.e; ctx.lineWidth = .6; ctx.stroke(); }
      }
      ctx.globalAlpha = 1;
    }
    flush(ctx) { this.items.sort((a, b) => b.z - a.z); for (const it of this.items) this.drawIt(ctx, it); this.items = []; }
  }
  return { Scene, child, mul, app, add, sub, rx, ry, rz, I: [1, 0, 0, 0, 1, 0, 0, 0, 1] };
})();

// ---- a box-built fighter in the look's own colours
const P3_BASE = { x: 0, y: 34, z: 0, yaw: 0, pitch: 0, roll: 0, lean: .05, twist: 0, head: 0, a1: [.1, .12, .4], a2: [.1, .12, .4], l1: [.05, .06, .05], l2: [-.05, .06, .05] };
const P3 = o => { const q = Object.assign({}, P3_BASE, o); for (const k of ['a1', 'a2', 'l1', 'l2']) q[k] = q[k].slice(); return q; };
const P3S = {
  stand: P3({}),
  guard: P3({ y: 32.5, lean: .12, a1: [.55, .25, 2.2], a2: [.75, .25, 2.35], l1: [.3, .05, .35], l2: [-.3, .05, .25] }),
  crouch: P3({ y: 25, lean: .35, a1: [.8, .3, 2.0], a2: [.9, .3, 2.1], l1: [.9, .08, 1.5], l2: [.2, .08, 1.3] }),
  tuck: P3({ y: 34, lean: .6, a1: [1.2, .2, 1.8], a2: [1.2, .2, 1.8], l1: [2.0, .05, 2.4], l2: [1.9, .05, 2.3] }),
  kick: P3({ lean: -.5, head: .2, a1: [.4, 1.25, .5], a2: [.2, 1.05, .6], l1: [2.05, 0, 0], l2: [-.25, .05, .8] }),
  victory: P3({ lean: -.12, head: -.3, a1: [2.9, .35, .3], a2: [2.9, .35, .3], l1: [.1, .12, .05], l2: [-.1, .12, .05] }),
  flex: P3({ y: 33, lean: -.05, head: -.15, a1: [.15, 1.45, 2.3], a2: [.15, 1.45, 2.3], l1: [.15, .16, .15], l2: [-.15, .16, .15] }),
  lift: P3({ y: 33, lean: -.1, head: -.2, a1: [3.0, .25, .35], a2: [3.0, .25, .35], l1: [.2, .2, .3], l2: [-.2, .2, .3] }),
  grab: P3({ y: 31, lean: .35, a1: [1.4, .15, .5], a2: [1.4, .15, .5], l1: [.45, .08, .6], l2: [-.3, .08, .3] }),
  kneel: P3({ y: 19, lean: .25, a1: [.6, .3, 1.6], a2: [.3, .3, .5], l1: [1.5, .05, 1.55], l2: [-.3, .08, 2.0] }),
  punch1: P3({ y: 32, lean: .25, twist: .45, a1: [1.55, .05, .05], a2: [.75, .25, 2.3], l1: [.4, .05, .3], l2: [-.4, .05, .2] }),
  punch2: P3({ y: 32, lean: .3, twist: -.45, a1: [.7, .25, 2.2], a2: [1.55, .05, .05], l1: [.4, .05, .3], l2: [-.4, .05, .2] }),
  run1: P3({ y: 32, lean: .35, a1: [-.8, .15, 1.6], a2: [1.0, .15, 1.6], l1: [1.0, .05, .6], l2: [-.6, .05, 1.4] }),
  run2: P3({ y: 32, lean: .35, a1: [1.0, .15, 1.6], a2: [-.8, .15, 1.6], l1: [-.6, .05, 1.4], l2: [1.0, .05, .6] }),
  elbowDrop: P3({ lean: 0, head: -.3, a1: [1.6, .35, 2.7], a2: [3.0, .4, .3], l1: [-.15, .12, .3], l2: [-.25, .12, .5] }),
  point: P3({ lean: -.05, head: -.25, a1: [3.0, .2, .1], a2: [.1, .15, .4] }),
  stagger: P3({ y: 32, lean: -.35, head: -.45, a1: [.3, .55, .9], a2: [.2, .65, .8], l1: [.25, .1, .3], l2: [-.4, .1, .2] }),
  down: P3({ y: 4.5, pitch: 1.57, lean: 0, head: -.1, a1: [2.4, .55, .3], a2: [2.8, .35, .5], l1: [.1, .15, .1], l2: [-.05, .2, .25] }),
  held: P3({ lean: -.1, head: .3, a1: [.3, .7, .4], a2: [.2, .8, .5], l1: [.25, .12, .5], l2: [-.1, .12, .3] }),
};
function lerp3(a, b, k) {
  const q = {};
  for (const key in a) q[key] = Array.isArray(a[key]) ? a[key].map((v, i) => v + (b[key][i] - v) * k) : a[key] + (b[key] - a[key]) * k;
  return q;
}
function trk3(t, keys) {
  if (t <= keys[0][0]) return P3(keys[0][1]);
  for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) { const [t0, a] = keys[i - 1], [t1, b] = keys[i]; return lerp3(a, b, ease.inOut((t - t0) / (t1 - t0))); }
  return P3(keys[keys.length - 1][1]);
}
const kk = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
function look3(look) {
  const B = BUILDS[look.build] || BUILDS.mid, cr = CORNERS[look.corner || 0] || CORNERS[0];
  const gl = (GLOVES[look.gloves] || GLOVES.classic)(cr);
  return {
    k: B.size || 1, w: (B.cw || 11) / 11, skin: SKIN[look.skin | 0] || SKIN[3], shorts: cr.a, trim: cr.b, glove: gl.m || '#c23b3b', cuff: gl.cuff || '#f4efe1',
    hair: look.hair === 'bald' ? null : (HAIRC[look.hairColor | 0] || HAIRC[0]), beard: look.facial && look.facial !== 'none' ? (HAIRC[look.hairColor | 0] || HAIRC[0]) : null,
  };
}
function drawFighter3(S, L, q, o = {}) {
  const { child, mul, rx, ry, rz } = R3, w = L.w, k = L.k, g = o.glow || 0;
  const root = { R: mul(ry(q.yaw), mul(rz(q.pitch), rx(q.roll))), t: [q.x, q.y * k, q.z] };
  const bx = (F, c, s, col) => S.box(F, c.map(v => v * k), s.map(v => v * k), col, { glow: g });
  bx(root, [0, 2, 0], [8, 8, 15 * w], L.shorts);
  const spine = child(root, [0, 5 * k, 0], mul(ry(q.twist), rz(-q.lean)));
  bx(spine, [0, 11, 0], [9, 22, 17 * w], L.skin);
  bx(spine, [0, 1, 0], [9.6, 3, 17.6 * w], L.trim);
  bx(spine, [3.2, 15, 0], [3, 6, 13 * w], L.skin); // chest
  const head = child(spine, [0, 23 * k, 0], rz(-q.head));
  bx(head, [0, -1.5, 0], [4, 4, 4], L.skin); // neck
  bx(head, [.5, 5, 0], [9, 10, 8.5], L.skin);
  if (L.hair) bx(head, [-.6, 9.8, 0], [9.8, 3, 9.2], L.hair);
  if (L.beard) bx(head, [4.4, 1.8, 0], [1.4, 3.4, 7], L.beard);
  bx(head, [4.9, 6, 2], [.8, 1.6, 1.4], '#140c12'); bx(head, [4.9, 6, -2], [.8, 1.6, 1.4], '#140c12');
  for (const s of [1, -1]) {
    const a = s > 0 ? q.a1 : q.a2, l = s > 0 ? q.l1 : q.l2;
    const sh = child(spine, [0, 20 * k, s * (9 * w + 2.2) * k], mul(rz(a[0]), rx(-s * a[1])));
    bx(sh, [0, -6.5, 0], [4.6, 13, 4.6], L.skin);
    const el = child(sh, [0, -13 * k, 0], rz(a[2]));
    bx(el, [0, -6, 0], [4, 12, 4], L.skin);
    bx(el, [0, -10.5, 0], [5, 2, 5], L.cuff);
    bx(el, [.4, -14.5, 0], [6.8, 7, 6.6], L.glove);
    const hip = child(root, [0, -1 * k, s * 5 * w * k], mul(rz(l[0]), rx(-s * l[1])));
    bx(hip, [0, -8, 0], [6.6, 16, 6.6], L.skin);
    bx(hip, [0, -3.5, 0], [7.4, 7.5, 7.4], L.shorts);
    const kn = child(hip, [0, -16 * k, 0], rz(-l[2]));
    bx(kn, [0, -7.5, 0], [5.6, 15, 5.6], L.skin);
    bx(kn, [2.4, -16, 0], [9.5, 3, 5.4], L.skin);
  }
}
// where a point on a posed fighter ends up (for effects aimed at a head or a fist)
function headPos3(L, q) {
  const { child, mul, rx, ry, rz } = R3, k = L.k;
  const root = { R: mul(ry(q.yaw), mul(rz(q.pitch), rx(q.roll))), t: [q.x, q.y * k, q.z] };
  const spine = child(root, [0, 5 * k, 0], mul(ry(q.twist), rz(-q.lean)));
  return child(child(spine, [0, 23 * k, 0], rz(-q.head)), [.5 * k, 5 * k, 0]).t;
}

// ---- the arena
const CAGE_R = 92, CAGE_H = 56;
function drawArena3(S, ctx, t, venue) {
  const W = S.W, H = S.H;
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b0d1c'); g.addColorStop(.6, '#151a30'); g.addColorStop(1, '#07080f'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  S.ctx = ctx;
  // lighting rig + crowd in the dark
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; S.dotAt([Math.cos(a) * 120, 150, Math.sin(a) * 120], '#fff4c8', 4, { now: true }); }
  const r = seeded(7);
  for (let i = 0; i < 220; i++) {
    const a = r() * Math.PI * 2, rad = 150 + r() * 70, y = 6 + r() * 48 + (rad - 150) * .5;
    const flash = Math.sin(t * 3 + i * 1.7) > .985;
    S.dotAt([Math.cos(a) * rad, y, Math.sin(a) * rad], flash ? '#ffffff' : ['#2c3350', '#3a3044', '#283a40', '#463a30'][i % 4], flash ? 3 : 3.4, { now: true });
  }
  // apron, mat, centre logo
  const oct = (rad, y) => Array.from({ length: 8 }, (_, i) => { const a = (i + .5) / 8 * Math.PI * 2; return [Math.cos(a) * rad, y, Math.sin(a) * rad]; });
  S.poly(oct(CAGE_R + 30, -.2), '#141824', { now: true, k: 1, edge: false });
  S.poly(oct(CAGE_R, 0), venue === 'xmas' ? '#c9d2e0' : '#2a3350', { now: true, k: 1, edge: false });
  S.poly(Array.from({ length: 24 }, (_, i) => { const a = i / 24 * Math.PI * 2; return [Math.cos(a) * 34, .05, Math.sin(a) * 34]; }), venue === 'xmas' ? '#b8c2d2' : '#323d60', { now: true, k: 1, edge: false });
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, b = (i + 1) / 24 * Math.PI * 2; S.line([Math.cos(a) * 34, .1, Math.sin(a) * 34], [Math.cos(b) * 34, .1, Math.sin(b) * 34], '#f2c14e', { now: true, a: .5 }); }
  // the cage itself goes in the sorted queue so it can sit in front of or behind the fighters
  const P = oct(CAGE_R, 0);
  const near = q => Math.hypot(q[0] - S.E[0], q[2] - S.E[2]);
  for (let i = 0; i < 8; i++) {
    const a = P[i], b = P[(i + 1) % 8], top = q => [q[0], CAGE_H, q[2]], m = [(a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2];
    const fade = clamp((near(m) - 35) / 55, 0, 1); // the side right by the camera fades away so it never blocks the shot
    if (fade > 0) {
      S.poly([a, b, top(b), top(a)], '#0c0f18', { raw: true, a: .16 * fade, edge: false });
      for (let j = 1; j < 7; j++) { const t = j / 7, x = a[0] + (b[0] - a[0]) * t, z = a[2] + (b[2] - a[2]) * t; S.line([x, 0, z], [x, CAGE_H, z], '#5a6078', { a: .45 * fade }); }
      for (let j = 1; j < 5; j++) { const y = j / 5 * CAGE_H; S.line([a[0], y, a[2]], [b[0], y, b[2]], '#5a6078', { a: .45 * fade }); }
      S.line(top(a), top(b), '#c8cede', { w: 1.5, a: fade });
    }
    if (near(a) > 55) {
      S.box({ R: R3.I, t: [a[0], CAGE_H / 2, a[2]] }, [0, 0, 0], [3.4, CAGE_H + 2, 3.4], '#3a3f52');
      S.box({ R: R3.I, t: [a[0], CAGE_H - 6, a[2]] }, [0, 0, 0], [5, 12, 5], i % 2 ? '#c23b3b' : '#2c5fae');
    }
  }
}
function shadow3(S, x, z, h) { const r = Math.max(4, 13 - h * .08); S.poly(Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return [x + Math.cos(a) * r, .15, z + Math.sin(a) * r * .8]; }), 'rgba(0,0,0,.45)', { now: true, raw: true, edge: false }); }
// one hit's worth of effects, all worked out from time since the hit (so the guest's screen matches)
function impact3(S, t, at, o) {
  if (t < 0 || t > 1.6) return;
  const r = seeded(o.seed || 1);
  if (o.ring) { const rad = 4 + t * o.ring * 2.2, a = Math.max(0, 1 - t * 2); if (a > 0) for (let i = 0; i < 28; i++) { const u = i / 28 * Math.PI * 2, v = (i + 1) / 28 * Math.PI * 2; const pt = w => o.flat ? [at[0] + Math.cos(w) * rad, .3, at[2] + Math.sin(w) * rad] : [at[0], at[1] + Math.cos(w) * rad, at[2] + Math.sin(w) * rad]; S.line(pt(u), pt(v), o.col || '#ffffff', { a, w: 2, bias: -40 }); } }
  const n = o.n || 12;
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2, sp = (o.sp || 40) * (.4 + r()), up = (o.up || 40) * (.4 + r());
    const blood = o.blood && i % 2 === 0;
    if (blood && !Settings.data.blood) continue;
    const y = at[1] + up * t - 140 * t * t, life = 1 - t / 1.6;
    if (y < 0 && t > .5) continue;
    const s = (blood ? 1.6 : 2.4) * (o.size || 1);
    S.box({ R: R3.ry(r() * 6 + t * 6), t: [at[0] + Math.cos(a) * sp * t, Math.max(.8, y), at[2] + Math.sin(a) * sp * t] }, [0, 0, 0], [s, s, s], blood ? BLOOD_C[i % 4] : (o.chip || '#8a8fa0'), { a: Math.min(1, life * 2) });
  }
}

// ---- the three cinematics: each returns {A, B (poses), cam, fx(S, ctx) }
const ANIM3 = {
  dragon(ta) { // 540 spinning hook kick in slow motion
    const HIT = 1.2126, s = ta - HIT;
    let A;
    if (ta < .55) { A = trk3(ta, [[0, P3S.guard], [.45, P3S.crouch]]); A.yaw = -.8 * ease.inOut(kk(ta, 0, .55)); A.x = -18; }
    else if (ta < 1.25) {
      const k = (ta - .55) / .7;
      A = k < .25 ? lerp3(P3S.crouch, P3S.tuck, ease.inOut(k / .25)) : k < .7 ? lerp3(P3S.tuck, P3S.kick, ease.inOut((k - .25) / .45)) : P3(P3S.kick);
      A.yaw = -.8 + k * (Math.PI * 2 + 1.2); A.y = 25 + 9 * k + 34 * Math.sin(k * Math.PI * .85); A.x = lerp(-18, -12, k); A.pitch = .35 * Math.sin(k * Math.PI);
    } else { A = trk3(ta, [[1.25, P3S.tuck], [1.5, P3S.guard], [2.3, P3S.guard], [2.7, P3S.victory]]); A.yaw = Math.PI * 2 + .4 * (1 - kk(ta, 1.25, 1.8)); A.x = -12; A.y = ta < 1.5 ? lerp(49, 32.5, ease.inOut(kk(ta, 1.25, 1.5))) : A.y; }
    let B;
    if (s < 0) { B = trk3(ta, [[0, P3S.guard], [.9, P3S.guard], [1.15, P3S.stagger]]); B.x = 18; B.yaw = Math.PI; }
    else {
      const k2 = kk(s, 0, .75);
      B = k2 < 1 ? lerp3(P3S.stagger, P3S.down, ease.in(k2)) : P3(P3S.down);
      B.yaw = Math.PI + 2.4 * ease.out(kk(s, 0, .7)); B.x = 18 + 26 * ease.out(kk(s, 0, .8));
      B.y = k2 < 1 ? lerp(32, 4.5, ease.in(k2)) + Math.sin(k2 * Math.PI) * 12 : 4.5 + Math.max(0, Math.sin(kk(s, .75, .95) * Math.PI)) * 3;
      B.pitch = 1.57 * ease.in(k2); B.roll = .3 * Math.sin(k2 * Math.PI);
    }
    const a = ta < HIT ? lerp(.55, -.35, ease.inOut(kk(ta, 0, HIT))) : -.35 - 2.4 * ease.inOut(kk(ta, HIT, 3.4));
    const d = ta < HIT ? lerp(130, 72, ease.inOut(kk(ta, .3, HIT))) : lerp(72, 150, ease.inOut(kk(ta, HIT + .1, 3.0)));
    const cam = { a, d, h: ta < HIT ? lerp(34, 62, kk(ta, .4, HIT)) : lerp(62, 78, kk(ta, HIT, 3.4)), tg: [lerp(-6, 14, kk(ta, .5, HIT)), ta < HIT ? lerp(36, 58, kk(ta, .5, HIT)) : lerp(58, 22, kk(ta, HIT, 2.4)), 0] };
    return {
      A, B, cam, slow: ta > 1.05 && ta < 1.26,
      fx: (S, LA, LB) => { impact3(S, s, [16, 64, 0], { ring: 30, n: 14, sp: 50, up: 30, blood: 1, seed: 3, col: '#c99bff' }); impact3(S, s - .78, [B.x, 1, 0], { ring: 26, flat: 1, n: 10, sp: 40, up: 30, seed: 5, col: '#c8c0b0' }); },
      speed: ta > .6 && ta < 1.25,
    };
  },
  titan(ta) { // grab, lift overhead, airplane spin, jump, SLAM
    const IMP = 2.86;
    let A, Ax = ta < .4 ? lerp(-18, 4, ease.inOut(kk(ta, 0, .4))) : 4;
    A = trk3(ta, [[0, P3S.guard], [.35, P3S.grab], [.5, P3S.grab], [.95, P3S.lift], [2.3, P3S.lift], [2.42, Object.assign(P3(P3S.lift), { y: 27, l1: [.7, .2, 1.2], l2: [.3, .2, 1.1] })], [2.6, P3S.lift], [2.86, P3S.kneel], [3.3, P3S.kneel], [3.6, P3S.stand], [3.9, P3S.flex]]);
    if (ta < .4) { const w = Math.sin(ta * 30) * .5; A.l1[0] += w; A.l2[0] -= w; }
    const spin = Math.PI * 4 * ease.inOut(kk(ta, 1.0, 2.3)); A.yaw = spin; A.x = Ax;
    const jump = ta > 2.42 && ta < IMP ? Math.sin(kk(ta, 2.42, IMP) * Math.PI) * 30 : 0; A.y += jump;
    if (ta > .5 && ta < .7) A.y -= Math.sin(kk(ta, .5, .7) * Math.PI) * 4;
    let B;
    const held = (k) => { // B lying across A's raised hands, perpendicular, spinning with them
      const q = P3(P3S.held), yaw = A.yaw + Math.PI / 2, c = Math.cos(yaw), sn = Math.sin(yaw);
      q.pitch = 1.57; q.yaw = yaw; q.x = A.x + c * 12; q.z = -sn * 12; q.y = 94 + jump; return q;
    };
    if (ta < .45) { B = trk3(ta, [[0, P3S.guard], [.4, P3S.stagger]]); B.x = 18; B.yaw = Math.PI; }
    else if (ta < 1.0) { const k = ease.inOut(kk(ta, .45, 1.0)), h = held(); B = lerp3(Object.assign(P3(P3S.stagger), { x: 18, yaw: Math.PI }), h, k); }
    else if (ta < 2.7) B = held();
    else if (ta < IMP) { const h = held(), k = ease.in(kk(ta, 2.7, IMP)), land = Object.assign(P3(P3S.down), { x: A.x + 24, yaw: Math.PI, z: 0 }); B = lerp3(h, land, k); B.yaw = lerp(h.yaw, Math.PI * 5, k); }
    else { B = P3(P3S.down); B.x = 28; B.yaw = Math.PI * 5; B.y = 4.5 + Math.max(0, Math.sin(kk(ta, IMP, IMP + .25) * Math.PI)) * 8; }
    const a = ta < 1.0 ? lerp(.5, 1.1, ease.inOut(kk(ta, 0, 1.0))) : ta < 2.3 ? 1.1 - 1.8 * ease.inOut(kk(ta, 1.0, 2.3)) : ta < IMP ? -.7 : -.7 + .9 * ease.inOut(kk(ta, IMP, 4.2));
    const up = ta > 2.3 && ta < 2.72;
    const cam = { a, d: ta < 1 ? lerp(120, 95, kk(ta, 0, 1)) : up ? 82 : lerp(110, 70, ease.inOut(kk(ta, IMP, 4.2))), h: up ? 8 : ta < IMP ? lerp(40, 22, kk(ta, .4, 1.4)) : lerp(55, 175, ease.inOut(kk(ta, IMP + .3, 4.2))), tg: [lerp(0, 14, kk(ta, 0, 1)), up ? 88 : ta < IMP ? lerp(40, 74, kk(ta, .4, 1.2)) : lerp(30, 6, kk(ta, IMP, 3.6)), 0] };
    return {
      A, B, cam,
      fx: (S) => {
        const t = ta - IMP;
        if (t > 0) { const r = seeded(11); for (let i = 0; i < 9; i++) { const an = r() * 6.28, len = 18 + r() * 34 * Math.min(1, t * 6), cx = 28, mid = len * (.4 + r() * .3), bend = (r() - .5) * .8; S.line([cx, .25, 0], [cx + Math.cos(an) * mid, .25, Math.sin(an) * mid], '#0a0c14', { now: true, w: 1.5 }); S.line([cx + Math.cos(an) * mid, .25, Math.sin(an) * mid], [cx + Math.cos(an + bend) * len, .25, Math.sin(an + bend) * len], '#0a0c14', { now: true, w: 1 }); } }
        impact3(S, t, [28, 1, 0], { ring: 60, flat: 1, n: 22, sp: 70, up: 60, blood: 1, seed: 13, col: '#ffb36a', chip: '#6a7088', size: 1.3 });
      },
      speed: ta > 1.2 && ta < 2.2,
    };
  },
  skyfall(ta) { // two punches, run to the cage, climb it, backflip off into a flying elbow
    const IMP = 2.8;
    let A;
    if (ta < .95) A = trk3(ta, [[0, P3S.guard], [.2, P3S.punch1], [.32, P3S.guard], [.45, P3S.punch2], [.7, P3S.guard]]), A.x = -18;
    else if (ta < 1.5) { A = Math.sin(ta * 22) > 0 ? lerp3(P3S.run1, P3S.run2, .2) : lerp3(P3S.run2, P3S.run1, .2); A.yaw = lerp(0, Math.PI, ease.inOut(kk(ta, .95, 1.12))); A.x = lerp(-18, -76, ease.inOut(kk(ta, 1.1, 1.5))); }
    else if (ta < 2.0) { A = trk3(ta, [[1.5, P3S.tuck], [1.72, P3S.crouch], [2.0, P3S.crouch]]); A.yaw = ta < 1.75 ? Math.PI : lerp(Math.PI, Math.PI * 2, ease.inOut(kk(ta, 1.75, 1.98))); A.x = lerp(-76, -84, kk(ta, 1.5, 1.72)); A.y = lerp(30, CAGE_H + 26, ease.out(kk(ta, 1.5, 1.72))) + Math.sin(kk(ta, 1.5, 1.72) * Math.PI) * 14; }
    else if (ta < IMP) {
      const k = kk(ta, 2.0, IMP);
      A = k < .62 ? lerp3(P3S.crouch, P3S.tuck, ease.inOut(kk(k, 0, .15))) : lerp3(P3S.tuck, P3S.elbowDrop, ease.inOut(kk(k, .62, .85)));
      A.yaw = Math.PI * 2; A.x = lerp(-84, 30, ease.inOut(k)); A.y = lerp(CAGE_H + 26, 13, ease.in(k)) + Math.sin(k * Math.PI) * 46;
      A.pitch = Math.PI * 2 * ease.inOut(kk(k, .1, .6)) - 1.5 * ease.inOut(kk(k, .6, .88));
    } else {
      A = trk3(ta, [[IMP, P3S.elbowDrop], [3.3, P3S.elbowDrop], [3.6, P3S.crouch], [3.85, P3S.stand], [4.05, P3S.point]]);
      A.yaw = Math.PI * 2; A.x = lerp(30, 16, kk(ta, 3.3, 3.8)); A.pitch = lerp(Math.PI * 2 - 1.5, Math.PI * 2, ease.inOut(kk(ta, 3.3, 3.6)));
      A.y = ta < 3.3 ? 13 : lerp(13, A.y, kk(ta, 3.3, 3.6));
    }
    let B;
    if (ta < .45) { B = trk3(ta, [[0, P3S.guard], [.22, P3S.stagger], [.34, P3S.guard], [.47, P3S.stagger]]); B.x = 18; B.yaw = Math.PI; }
    else { const k = kk(ta, .45, 1.0); B = k < 1 ? lerp3(P3S.stagger, P3S.down, ease.in(k)) : P3(P3S.down); B.x = lerp(18, 36, ease.out(k)); B.yaw = Math.PI; B.y = k < 1 ? lerp(32, 4.5, ease.in(k)) : 4.5 + Math.max(0, Math.sin(kk(ta, IMP, IMP + .22) * Math.PI)) * 7; }
    let cam;
    if (ta < 1.0) cam = { a: lerp(.3, .1, kk(ta, 0, 1)), d: 105, h: 40, tg: [0, 40, 0] };
    else if (ta < 2.0) cam = { a: lerp(.1, -.6, ease.inOut(kk(ta, 1.0, 2.0))), d: lerp(105, 80, kk(ta, 1, 2)), h: lerp(40, 92, kk(ta, 1.4, 2)), tg: [lerp(0, -60, ease.inOut(kk(ta, 1.0, 1.8))), lerp(40, 92, kk(ta, 1.4, 2)), 0] };
    else if (ta < IMP) { const k = kk(ta, 2.0, IMP); cam = { a: lerp(-.6, .9, ease.inOut(k)), d: lerp(80, 100, k), h: lerp(92, 34, k), tg: [lerp(-60, 30, ease.inOut(k)), lerp(92, 20, ease.inOut(k)), 0] }; }
    else cam = { a: .9 + 1.6 * ease.inOut(kk(ta, IMP, 4.3)), d: lerp(70, 120, ease.inOut(kk(ta, IMP, 4.3))), h: lerp(26, 60, kk(ta, IMP, 4.3)), tg: [24, lerp(16, 32, kk(ta, IMP, 4)), 0] };
    return {
      A, B, cam,
      fx: (S, LA, LB) => {
        impact3(S, ta - .2, [18, 62, 0], { ring: 14, n: 6, sp: 30, up: 20, blood: 1, seed: 21 });
        impact3(S, ta - .45, [18, 62, 0], { ring: 18, n: 8, sp: 35, up: 25, blood: 1, seed: 22 });
        impact3(S, ta - IMP, [32, 2, 0], { ring: 54, flat: 1, n: 20, sp: 60, up: 55, blood: 1, seed: 23, col: '#9fd3ff', size: 1.2 });
      },
      speed: ta > 2.0 && ta < IMP,
    };
  },
};
Object.assign(SECRETS, {
  dragon: { n: 'RISING DRAGON', how: 'A 540 spinning kick in slow motion, in full 3D.', end: 5.0, cut: 3.8, titleAt: 3.9, d3: true, ta: T => T < 1.05 ? T : T < 1.65 ? 1.05 + (T - 1.05) * .35 : 1.26 + (T - 1.65), hits: [[1.2126, 'snap', 'slam', 40]], land: 1.96 },
  titan: { n: 'TITAN DROP', how: 'Lift them overhead, airplane spin, jump, slam - in full 3D.', end: 5.5, cut: 4.3, titleAt: 4.4, d3: true, hits: [[2.86, 'slam', 'slam', 40]] },
  skyfall: { n: 'SKY FALL', how: 'Two punches, climb the cage, backflip off into a flying elbow - in full 3D.', end: 5.6, cut: 4.4, titleAt: 4.5, d3: true, hits: [[.2, 'jab', null, 2], [.45, 'heavy', null, 3], [2.8, 'slam', 'snap', 40]], land: 1.0 },
});

(function () {
  const FP = FightScene.prototype;
  const sec3 = K => SECRETS[K] && SECRETS[K].d3;
  const animT = (K, T) => SECRETS[K].ta ? SECRETS[K].ta(T) : T;
  // sounds and damage, keyed to the animation clock (host side; the guest hears them through the snapshot)
  const updSig1 = FP.updSig;
  FP.updSig = function (dt) {
    const K = this.sigK;
    updSig1.call(this, dt);
    if (!sec3(K) || this.phase !== 'sig') return;
    const S = SECRETS[K], T = this.sigT, ta = animT(K, T), p = this.p, o = this.o, dir = p.facing;
    this.ev('whoosh', 0, () => { Audio_.sfx('swish', 1.4); Audio_.sfx('ooh', 1); });
    S.hits.forEach(([at, s1, s2, dmg], i) => { if (ta >= at && !this.sigEv['h' + i]) { this.sigEv['h' + i] = 1; Audio_.sfx(s1, 1); if (s2) Audio_.sfx(s2, 1); o.hp = Math.max(0, o.hp - dmg); if (dmg > 10) { G.shake(7, .5); Audio_.sfx('ko', 1); Audio_.sfx('cheer', 1.4); } } });
    if (S.land && ta >= S.land && !this.sigEv.land) { this.sigEv.land = 1; Audio_.sfx('thud', 1); }
    if (K === 'titan') { if (ta > 1.0 && ta < 2.3 && Math.floor(ta * 5) !== this.sec3Sp) { this.sec3Sp = Math.floor(ta * 5); Audio_.sfx('swish', .8); } this.ev('lift', .5, () => Audio_.sfx('block', 1)); }
    if (K === 'skyfall') { this.ev('climb', 1.5, () => Audio_.sfx('fence', 1)); this.ev('leap', 2.0, () => Audio_.sfx('swish', 1.6)); }
    if (K === 'dragon') { this.ev('leap', .55, () => Audio_.sfx('swish', 1.6)); }
    this.ev('cut', S.cut, () => {
      o.state = 'down'; o.hp = 0; o.dy = 0; o.rot = 0; o.x = clamp(p.x + dir * 40, FENCE_L + 10, FENCE_R - 10); o.facing = -dir;
      this.koPool(o, true); this.ref.tx = clamp(o.x + dir * 10, FENCE_L, FENCE_R); this.ref.wave = 2.4; Audio_.sfx('bell', 3); Audio_.sfx('cheer', 1.6);
      this.animate(0);
    });
  };
  const sigPose1 = FP.sigPose;
  FP.sigPose = function (f) {
    const K = this.sigK;
    if (!sec3(K)) return sigPose1.call(this, f);
    const me = f === this.p;
    if (this.sigT < SECRETS[K].cut) return this.sigStart[me ? 'p' : 'o'];
    return me ? (this.sigT < SECRETS[K].cut + .4 ? POSE.stand : POSE.roar) : POSE.down;
  };
  const draw1 = FP.draw;
  FP.draw = function (ctx) {
    const K = this.sigK;
    if (!sec3(K) || this.phase !== 'sig' || this.sigT >= SECRETS[K].cut) return draw1.call(this, ctx);
    this.draw3D(ctx);
  };
  FP.draw3D = function (ctx) {
    const K = this.sigK, S0 = SECRETS[K], T = this.sigT, ta = animT(K, T);
    const att = this.sigBy === 'o' ? this.o : this.p, vic = att === this.p ? this.o : this.p, dir = att.facing || 1;
    const an = ANIM3[K](ta), W = G.W, H = G.H;
    if (!this.sc3 || this.sc3.W !== W) this.sc3 = new R3.Scene(W, H);
    const S = this.sc3, LA = this.l3A && this.l3A.src === att.look ? this.l3A : (this.l3A = Object.assign(look3(att.look), { src: att.look }));
    const LB = this.l3B && this.l3B.src === vic.look ? this.l3B : (this.l3B = Object.assign(look3(vic.look), { src: vic.look }));
    const c = an.cam, ang = Math.PI / 2 + c.a;
    const eye = [c.tg[0] + Math.cos(ang) * c.d, c.h, c.tg[2] + Math.sin(ang) * c.d];
    // mirror the world when the attacker faces left, so the cut back to 2D lines up
    if (dir < 0) { eye[2] = -eye[2]; }
    S.cam(eye, c.tg, H * .95);
    ctx.save();
    drawArena3(S, ctx, T, this.venue);
    shadow3(S, an.A.x, an.A.z, an.A.y); shadow3(S, an.B.x, an.B.z, an.B.y);
    an.fx(S, LA, LB);
    drawFighter3(S, LB, an.B);
    drawFighter3(S, LA, an.A, { glow: an.slow ? .12 : 0 });
    S.flush(ctx);
    ctx.restore();
    // overlays: speed lines, slow-mo tint, hit flash, letterbox, title
    if (an.speed && !Settings.data.reducedMotion) { const r = seeded(Math.floor(T * 24)); ctx.globalAlpha = .4; for (let i = 0; i < 14; i++) Gfx.rect(ctx, r() * W, r() * H, 24 + r() * 50, 1, '#e6d2ff'); ctx.globalAlpha = 1; }
    if (an.slow) { ctx.fillStyle = 'rgba(90,40,160,.16)'; ctx.fillRect(0, 0, W, H); Font.draw(ctx, 'SLOW MO', W - 8 - G.safe.r, H - 30, '#e6d2ff', { align: 'right', outline: OUTL }); }
    const fl = Math.max(0, 1 - T * 4) * .9 + S0.hits.reduce((m, h) => { const d = ta - h[0]; return h[3] > 10 && d >= 0 && d < .25 ? Math.max(m, (1 - d * 4) * .6) : m; }, 0);
    if (fl > 0) { ctx.globalAlpha = Math.min(1, fl); Gfx.rect(ctx, 0, 0, W, H, '#ffffff'); ctx.globalAlpha = 1; }
    const out = kk(T, S0.cut - .25, S0.cut); if (out > 0) { ctx.globalAlpha = out; Gfx.rect(ctx, 0, 0, W, H, '#000'); ctx.globalAlpha = 1; }
    Gfx.rect(ctx, 0, 0, W, 18, '#000'); Gfx.rect(ctx, 0, H - 18, W, 18, '#000');
    Font.draw(ctx, '★ SECRET FINISHER ★  3D', W / 2, 5, Math.sin(G.t * 16) > 0 ? '#c99bff' : '#ffffff', { align: 'center', outline: OUTL });
    Font.draw(ctx, S0.n, W / 2, H - 13, '#e6d2ff', { align: 'center', outline: OUTL });
  };
})();
// the 3D scene caches stay local to each phone
['sc3', 'l3A', 'l3B', 'sec3Sp'].forEach(k => SNAP_SKIP.add(k));
