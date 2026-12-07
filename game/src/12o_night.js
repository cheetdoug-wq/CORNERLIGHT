// ---------------------------------------------------------------- FIGHT NIGHT (v1.35)
// A new menu with: grudge matches (a rival calls you out after a win), TAG TEAM 2v2,
// TITLE FIGHTS in three weight classes with a belt each, FIGHT CAMP, the HALL OF FAME,
// the DAILY WALKOUT challenge and WALKOUT SONGS. Plus a ring announcer before the
// walkout, and three new maps: ROOFTOP, GARAGE, BEACH.

const NT = () => {
  const S = Game.S; S.night = S.night || {};
  const N = S.night; N.belts = N.belts || {}; N.kos = N.kos || []; N.stats = N.stats || {};
  return N;
};
const rivLook = id => CAST[RIVALS[id].cast].look;
const ALL_RIV = () => QUICK_RIVALS.filter(id => RIVALS[id] && CAST[RIVALS[id].cast]);
const shortN = n => { const w = (n || '').toUpperCase().split(' ').filter(x => x && x !== 'THE'); return w[0] || (n || '').toUpperCase(); };
const nName = id => (rivLook(id).name || id).toUpperCase();
const myLook = () => Object.assign({}, Game.look(), { style: Game.S.quick.style });
const MY_STATS = () => ({ str: 1, kick: 1, wres: 1, cardio: 1 });
TROPHIES.push(['grudge', 'SETTLED IT', 'Win a grudge match.'], ['tagteam', 'BETTER TOGETHER', 'Win a tag team fight.'],
  ['belt1', 'CHAMPION', 'Win a title in any weight class.'], ['belt3', 'THREE BELTS', 'Hold all three weight class titles.'],
  ['wochal', 'SHOWTIME', 'Win the daily walkout challenge.'], ['camp', 'CAMP LIFE', 'Go to fight camp before a fight.']);

// ================================================================ walkout songs (all original)
Object.assign(SONGS, {
  wo_heat: { bpm: 150, wave: 'square', leadVol: .05,
    lead: 'A4 . A4 . C5 . A4 . D5 . C5 . A4 . G4 . | A4 . A4 . C5 . A4 . E5 . D5 . C5 . . . | F5 . E5 . D5 . C5 . D5 . C5 . A4 . G4 . | A4 . . . E5 . . . A5 . . . . . . .',
    bass: 'A2 . A2 . A2 . A2 . A2 . A2 . G2 . G2 . | A2 . A2 . A2 . A2 . C3 . C3 . E2 . E2 . | F2 . F2 . F2 . F2 . G2 . G2 . G2 . G2 . | A2 . . . A2 . . . A2 . A2 . A2 . . .', drum: 'k . h . s . h . k k h . s . h h' },
  wo_neon: { bpm: 120, wave: 'sawtooth', leadVol: .035,
    lead: 'E5 . . B4 . . E5 . F#5 . E5 . B4 . . . | D5 . . A4 . . D5 . E5 . D5 . A4 . . . | C5 . . G4 . . C5 . D5 . C5 . G4 . . . | B4 . C5 . D5 . E5 . F#5 . . . B4 . . .',
    bass: 'E2 . E3 . E2 . E3 . E2 . E3 . E2 . E3 . | D2 . D3 . D2 . D3 . D2 . D3 . D2 . D3 . | C2 . C3 . C2 . C3 . C2 . C3 . C2 . C3 . | B2 . B3 . B2 . B3 . B2 . B3 . B2 . B3 .', drum: 'k . . . s . . . k . . . s . . h' },
  wo_iron: { bpm: 100, wave: 'triangle', leadVol: .1,
    lead: 'D4 . . . D4 . F4 . . . D4 . C4 . . . | D4 . . . D4 . F4 . G4 . F4 . D4 . . . | A4 . . . G4 . F4 . . . D4 . C4 . . . | D4 . . . . . . . D4 . . . . . . .',
    bass: 'D2 . D2 . . . D2 . D2 . . . C2 . . . | D2 . D2 . . . D2 . D2 . . . F2 . . . | A2 . A2 . . . G2 . F2 . . . C2 . . . | D2 . D2 . D2 . D2 . D2 . . . D2 . . .', drum: 'k . . . s . . k k . . . s . . .' },
  wo_bell: { bpm: 132, wave: 'square', leadVol: .05,
    lead: 'G4 . B4 . D5 . G5 . F#5 . D5 . B4 . . . | E4 . G4 . C5 . E5 . D5 . C5 . B4 . A4 . | G4 . B4 . D5 . G5 . A5 . G5 . F#5 . D5 . | G5 . . . D5 . . . G4 . . . . . . .',
    bass: 'G2 . . . G2 . . . G2 . . . D2 . . . | C3 . . . C3 . . . A2 . . . D2 . . . | G2 . . . G2 . . . D3 . . . D2 . . . | G2 . . . D2 . . . G2 . . . . . . .', drum: 'k . h . s . h . k . h . s . h .' },
  wo_beach: { bpm: 108, wave: 'triangle', leadVol: .1,
    lead: 'C5 . E5 . G5 . E5 . A5 . G5 . E5 . . . | D5 . F5 . A5 . F5 . G5 . . . . . . . | C5 . E5 . G5 . E5 . A5 . G5 . E5 . C5 . | D5 . . . G4 . . . C5 . . . . . . .',
    bass: 'C3 . . G2 . . C3 . F2 . . C3 . . F2 . | D3 . . A2 . . D3 . G2 . . D3 . . G2 . | C3 . . G2 . . C3 . F2 . . C3 . . F2 . | G2 . . . G2 . . . C3 . . . C3 . . .', drum: 'k . h s . h k . k . h s . h . h' },
  wo_storm: { bpm: 160, wave: 'sawtooth', leadVol: .035,
    lead: 'E4 E4 . E4 . G4 . E4 . A4 . G4 . E4 D4 . | E4 E4 . E4 . G4 . E4 . B4 . A4 . G4 . . | C5 . B4 . A4 . G4 . A4 . G4 . E4 . D4 . | E4 . . . E5 . . . E4 . E5 . E4 . . .',
    bass: 'E2 E2 E2 E2 E2 E2 E2 E2 E2 E2 E2 E2 D2 D2 D2 D2 | E2 E2 E2 E2 E2 E2 E2 E2 G2 G2 G2 G2 A2 A2 A2 A2 | C3 C3 C3 C3 C3 C3 C3 C3 A2 A2 A2 A2 B2 B2 B2 B2 | E2 . . . E2 . . . E2 . E2 . E2 . . .', drum: 'k h s h k h s h k h s h k k s h' },
});
const WALK_SONGS = [['', 'ARENA THEME', 0], ['heat', 'HARBOR HEAT', 0], ['iron', 'IRON STEPS', 150], ['neon', 'NEON NIGHTS', 250], ['bell', 'LAST BELL', 250], ['beach', 'BOARDWALK', 350], ['storm', 'THUNDER ROAD', 500]];
const songOwned = id => !id || id === 'heat' || !!(NT().songs || {})[id];

// ================================================================ new maps: ROOFTOP, GARAGE, BEACH
const NIGHT_MAPS = ['skyline', 'parkade', 'beach'];
VENUES.skyline = { out: true, n: 'NIGHT ROOFTOP' };
VENUES.parkade = { out: true, covered: true, n: 'PARKING DECK' };
VENUES.beach = { out: true, n: 'THE BEACH' };
QUICK_MAPS.push(['skyline', 'NIGHT ROOF'], ['parkade', 'PARKING'], ['beach', 'BEACH']);
Object.assign(NEW_MAPS, { skyline: 1, parkade: 1, beach: 1 });
if (typeof Ladder !== 'undefined' && Ladder.maps) Ladder.maps.push('skyline', 'parkade', 'beach');
const _ntLayer = BG.moreLayer;
BG.moreLayer = function (kind, W) {
  if (!NIGHT_MAPS.includes(kind)) return _ntLayer.call(this, kind, W);
  return this.layer('n_' + kind, W + 80, 180, (c, w) => {
    const r = seeded(kind.length * 131);
    if (kind === 'skyline') {
      Gfx.vgrad(c, 0, 0, w, 120, '#05061a', '#2a1f4a', 8);
      for (let i = 0; i < 60; i++) { c.fillStyle = r() < .3 ? '#ffffff' : '#8a90c8'; c.fillRect(Math.floor(r() * w), Math.floor(r() * 60), 1, 1); }
      c.fillStyle = '#f4efe1'; c.fillRect(w * .8, 14, 10, 10); c.fillStyle = '#2a1f4a'; c.fillRect(w * .8 + 3, 13, 9, 9); // moon
      // far skyline, near skyline with lit windows
      for (const [base, col, lit] of [[96, '#141838', .15], [116, '#0c0e22', .35]]) for (let x = 0; x < w;) {
        const bw = 16 + Math.floor(r() * 28), bh = 20 + Math.floor(r() * 50); c.fillStyle = col; c.fillRect(x, base - bh, bw, bh + 20);
        for (let wy = base - bh + 4; wy < base + 14; wy += 6) for (let wx = x + 3; wx < x + bw - 3; wx += 5) if (r() < lit) { c.fillStyle = r() < .7 ? '#ffd27a' : '#9fd3ff'; c.fillRect(wx, wy, 2, 3); }
        if (r() < .3) { c.fillStyle = '#ff3a3a'; c.fillRect(x + Math.floor(bw / 2), base - bh - 4, 1, 4); }
        x += bw + 2;
      }
      // water tower + a billboard
      const tx = Math.round(w * .3); c.fillStyle = '#3a2a22'; c.fillRect(tx, 70, 26, 26); c.fillStyle = '#4a3a2a'; c.fillRect(tx - 2, 66, 30, 5); c.fillStyle = '#2a1e18'; for (let k = 0; k < 4; k++) c.fillRect(tx + 2 + k * 7, 96, 2, 22);
      c.fillStyle = '#1a1a22'; c.fillRect(w * .58, 58, 70, 30); c.fillStyle = '#2a8a6a'; c.fillRect(w * .58 + 2, 60, 66, 26); Font.draw(c, 'ROOF RUMBLE', w * .58 + 35, 69, '#f4efe1', { align: 'center' });
      c.fillStyle = '#3a3a44'; c.fillRect(0, 118, w, 4); c.fillStyle = '#5a5a66'; c.fillRect(0, 118, w, 1); // the ledge
      for (let x = 6; x < w; x += 70) { c.fillStyle = '#4a4c56'; c.fillRect(x, 104, 22, 14); c.fillStyle = '#2a2c34'; for (let k = 0; k < 4; k++) c.fillRect(x + 2, 106 + k * 3, 18, 1); } // AC units
    } else if (kind === 'parkade') {
      Gfx.vgrad(c, 0, 0, w, 134, '#24262c', '#3a3c44', 6);
      c.fillStyle = '#1a1c22'; c.fillRect(0, 0, w, 14); // ceiling
      for (let x = 0; x < w; x += 8) { c.fillStyle = '#2a2c34'; c.fillRect(x, 14, 1, 2); }
      for (let x = 30; x < w; x += 110) { // pillars with level signs
        c.fillStyle = '#5a5c64'; c.fillRect(x, 14, 16, 120); c.fillStyle = '#6a6c74'; c.fillRect(x, 14, 2, 120);
        c.fillStyle = '#e8b923'; c.fillRect(x, 108, 16, 6); c.fillStyle = '#1a1a1a'; for (let k = 0; k < 16; k += 4) c.fillRect(x + k, 108, 2, 6);
        c.fillStyle = '#2a5aa8'; c.fillRect(x - 2, 40, 20, 14); Font.draw(c, 'P2', x + 8, 43, '#ffffff', { align: 'center' });
      }
      // parked cars
      const car = (x, col) => { c.fillStyle = '#0a0a10'; c.fillRect(x + 4, 128, 8, 6); c.fillRect(x + 40, 128, 8, 6); c.fillStyle = col; c.fillRect(x, 114, 54, 16); c.fillRect(x + 10, 104, 32, 11); c.fillStyle = '#9fc8e8'; c.fillRect(x + 13, 106, 12, 8); c.fillRect(x + 28, 106, 11, 8); c.fillStyle = '#ffe9a0'; c.fillRect(x + 50, 118, 4, 3); c.fillStyle = '#c23b3b'; c.fillRect(x, 118, 3, 3); };
      [['#8a2a28', .08], ['#2a4a8a', .36], ['#e8e2d6', .62], ['#2f5a3a', .86]].forEach(([col, k]) => car(Math.round(w * k), col));
      c.fillStyle = '#e8b923'; c.fillRect(0, 132, w, 2);
    } else if (kind === 'beach') {
      Gfx.vgrad(c, 0, 0, w, 90, '#3a1e5a', '#ff8a4a', 10);
      c.fillStyle = '#ffd27a'; for (let a = 0; a < 6.28; a += .05) for (let rr = 0; rr < 18; rr++) c.fillRect(Math.round(w * .5 + Math.cos(a) * rr), Math.round(84 + Math.sin(a) * rr), 1, 1); // the sun
      Gfx.vgrad(c, 0, 84, w, 34, '#2a5a8a', '#1a3a5a', 6); // sea
      for (let i = 0; i < 40; i++) { c.fillStyle = r() < .5 ? '#ffd27a' : '#9fd3ff'; c.fillRect(Math.floor(r() * w), 86 + Math.floor(r() * 30), 4, 1); }
      // a pier on legs
      c.fillStyle = '#5a3a22'; c.fillRect(w * .62, 92, w * .38, 4); for (let x = w * .62; x < w; x += 12) c.fillRect(Math.round(x), 96, 2, 22);
      // sand + palm trees
      Gfx.vgrad(c, 0, 116, w, 20, '#e8c88a', '#d8b07a', 3);
      const palm = x => { for (let k = 0; k < 50; k++) { c.fillStyle = '#6a4a2a'; c.fillRect(Math.round(x + Math.sin(k / 18) * 6), 128 - k, 4, 1); } c.fillStyle = '#2a7a3a'; for (let a = 0; a < 6; a++) for (let k = 0; k < 20; k++) c.fillRect(Math.round(x + 2 + Math.cos(a * 1.05) * k), Math.round(78 + Math.sin(a * 1.05) * k * .4 + k * k * .03), 3, 2); };
      palm(Math.round(w * .1)); palm(Math.round(w * .45)); palm(Math.round(w * .9));
      c.fillStyle = '#c23b3b'; c.fillRect(w * .25, 104, 2, 16); c.fillStyle = '#f4efe1'; c.fillRect(w * .25 - 12, 100, 26, 5); c.fillStyle = '#c23b3b'; for (let k = 0; k < 26; k += 6) c.fillRect(w * .25 - 12 + k, 100, 3, 5); // umbrella
    }
  });
};
const _ntMore = BG.more;
BG.more = function (ctx, camX, t, kind, worldW, px) {
  if (!NIGHT_MAPS.includes(kind)) return _ntMore.apply(this, arguments);
  const W = G.W, fy = 140;
  ctx.drawImage(this.moreLayer(kind, W), px, 0);
  if (kind === 'skyline') {
    // a helicopter light sweeping the sky, gravel roof with a helipad H
    const a = Math.sin(t * .4) * .6; ctx.globalAlpha = .06; Gfx.poly(ctx, [[W / 2, 0], [W / 2 + Math.sin(a) * 300 - 30, 120], [W / 2 + Math.sin(a) * 300 + 30, 120]], '#e9f4ff'); ctx.globalAlpha = 1;
    Gfx.vgrad(ctx, 0, fy - 8, W, 48, '#4a4a54', '#2a2a32', 6);
    for (let i = 0; i < 40; i++) { const x = Math.round((i * 37) % worldW - camX); if (x > -2 && x < W) Gfx.rect(ctx, x, fy - 4 + (i * 13) % 32, 1, 1, '#6a6a74'); }
    const hx = Math.round(worldW / 2 - camX); ctx.globalAlpha = .35; Gfx.rect(ctx, hx - 16, fy + 6, 3, 18, '#f4efe1'); Gfx.rect(ctx, hx + 13, fy + 6, 3, 18, '#f4efe1'); Gfx.rect(ctx, hx - 16, fy + 14, 32, 3, '#f4efe1'); ctx.globalAlpha = 1;
  } else if (kind === 'parkade') {
    // flickering tube lights + parking lines
    for (let i = 0; i < 5; i++) { const x = Math.round(W * (i + .5) / 5), on = !(i === 2 && Math.sin(t * 17) > .6); Gfx.rect(ctx, x - 14, 15, 28, 2, on ? '#e9f4ff' : '#5a5c64'); if (on) this.glow(ctx, x, 18, 18, '#e9f4ff', .12); }
    Gfx.vgrad(ctx, 0, fy - 8, W, 48, '#5a5c62', '#3a3c42', 6);
    for (let x0 = 0; x0 < worldW; x0 += 60) { const x = Math.round(x0 - camX); if (x > -4 && x < W) Gfx.rect(ctx, x, fy + 2, 2, 34, '#d8d0b0'); }
    ctx.globalAlpha = .3; Gfx.rect(ctx, Math.round(worldW * .7 - camX), fy + 14, 22, 5, '#14141c'); ctx.globalAlpha = 1; // oil stain
  } else if (kind === 'beach') {
    // waves rolling in, gulls
    for (let i = 0; i < 3; i++) { const y = 112 + i * 3, k = (t * .5 + i * .33) % 1; ctx.globalAlpha = .5 * (1 - k); Gfx.rect(ctx, 0, Math.round(y + k * 4), W, 1, '#ffffff'); } ctx.globalAlpha = 1;
    for (let i = 0; i < 3; i++) { const x = Math.round((t * (12 + i * 5) + i * 140) % (W + 40) - 20), y = 30 + i * 9 + Math.round(Math.sin(t * 2 + i) * 3), f = Math.sin(t * 8 + i) > 0 ? 1 : 0; Gfx.rect(ctx, x - 3, y + f, 3, 1, '#14141c'); Gfx.rect(ctx, x + 1, y + f, 3, 1, '#14141c'); Gfx.rect(ctx, x, y + 1, 1, 1, '#14141c'); }
    Gfx.vgrad(ctx, 0, fy - 8, W, 48, '#f2d8a0', '#d8b47a', 6);
    for (let i = 0; i < 40; i++) { const x = Math.round((i * 29) % worldW - camX); if (x > -2 && x < W) Gfx.rect(ctx, x, fy - 2 + (i * 7) % 34, 1, 1, '#c8a06a'); }
    const sx = Math.round(worldW * .35 - camX); Gfx.rect(ctx, sx, fy + 20, 6, 3, '#ff8a9a'); Gfx.rect(ctx, sx + 1, fy + 19, 4, 1, '#ffb0c0'); // a shell
  }
  return true;
};
const _ntFront = BG.moreFront;
BG.moreFront = function (ctx, kind, bx) {
  if (!NIGHT_MAPS.includes(kind)) return _ntFront.apply(this, arguments);
  const t = G.t;
  if (kind === 'skyline') { // a vent fan box at each edge
    Gfx.rect(ctx, bx + 2, 130, 20, 22, '#5a5c66'); Gfx.rect(ctx, bx + 2, 130, 20, 2, '#7a7c86');
    const a = t * 12; for (let k = 0; k < 3; k++) { const aa = a + k * 2.09; Gfx.rect(ctx, Math.round(bx + 12 + Math.cos(aa) * 6), Math.round(141 + Math.sin(aa) * 6), 2, 2, '#2a2c34'); }
  } else if (kind === 'parkade') { // traffic cones
    for (const dx of [2, 13]) { Gfx.poly(ctx, [[bx + dx, 152], [bx + dx + 4, 134], [bx + dx + 6, 134], [bx + dx + 10, 152]], '#ff7a2a'); Gfx.rect(ctx, bx + dx + 2, 142, 6, 2, '#f4efe1'); }
  } else if (kind === 'beach') { // tiki torches
    Gfx.rect(ctx, bx + 10, 118, 3, 34, '#6a4a2a'); Gfx.rect(ctx, bx + 8, 114, 7, 5, '#8a6a3a');
    const f = Math.floor(t * 10) % 2;
    Gfx.poly(ctx, [[bx + 8, 114], [bx + 10, 106 + f], [bx + 12, 109], [bx + 14, 104 - f], [bx + 15, 114]], '#ff8a2a');
    this.glow(ctx, bx + 11, 108, 14, '#ff9a3a', .18);
  }
  return true;
};
// what you climb on after a win on these maps
const _ntRail = railOf;
railOf = function (venue) {
  if (venue === 'skyline') return { top: 128, sit: false, n: 'THE FAN BOX' };
  if (venue === 'parkade') return { top: 132, sit: false, n: 'THE CONES' };
  if (venue === 'beach') return { top: 112, sit: false, n: 'THE TORCH' };
  return _ntRail(venue);
};

// ================================================================ weight classes
const WCLASS = [
  { id: 'light', n: 'LIGHTWEIGHT', builds: ['lean', 'lanky'], mod: { cardio: 2, kick: 1, str: -1 }, spd: 1.18, pdmg: .9, col: '#9fd3ff', d: 'Fast feet, big gas tank, lighter hands.' },
  { id: 'middle', n: 'MIDDLEWEIGHT', builds: ['mid'], mod: { str: 1, kick: 1 }, spd: 1, pdmg: 1, col: '#f2c14e', d: 'Good at everything.' },
  { id: 'heavy', n: 'HEAVYWEIGHT', builds: ['heavy'], mod: { str: 3, wres: 1, cardio: -2 }, spd: .86, pdmg: 1.18, col: '#ff7a5a', d: 'Slow, but every punch is a big one.' },
];
const WC = id => WCLASS.find(c => c.id === id) || WCLASS[1];
const classOf = look => (WCLASS.find(c => c.builds.includes(look.build)) || WCLASS[1]).id;
function wcApply(f, cls) {
  const C = WC(cls);
  for (const k in C.mod) f.stats[k] = Math.max(0, (f.stats[k] || 0) + C.mod[k]);
  f.spd = C.spd; f.perk.pdmg *= C.pdmg; f.perk.kdmg *= C.pdmg; f.wclass = cls;
}
function wcOpps(cls) {
  const C = WC(cls), all = ALL_RIV().filter(id => !id.startsWith('boss'));
  let inC = all.filter(id => C.builds.includes(rivLook(id).build));
  const r = seeded(Date.now() % 100000); inC.sort(() => r() - .5);
  const rest = all.filter(id => !inC.includes(id)).sort(() => r() - .5);
  return inC.concat(rest).slice(0, 3);
}

// ================================================================ starting the new kinds of fight
function nightFight(kind, cfg, onWin) {
  const N = NT(), look = cfg.playerLook || myLook();
  if (!cfg.keepWeather) BG.rollWeather();
  const F = new FightScene(Object.assign({ mode: 'quick', night: kind, playerLook: look, playerStyle: look.style, playerStats: MY_STATS(), rounds: 3, cornerName: 'soap', allowRematch: false,
    onEnd: res => { Game.record(res, cfg.label || 'Fight Night'); if (res.win && onWin) onWin(res); Game.saveAll(); G.go(cfg.backTo ? cfg.backTo() : new FightNightScene()); } }, cfg));
  if (cfg.wclass) { wcApply(F.p, cfg.wclass); wcApply(F.o, cfg.wclass); }
  if (cfg.oBuff) for (const k in F.o.stats) F.o.stats[k] += cfg.oBuff;
  G.go(F);
  return F;
}

// ================================================================ TAG TEAM
const FPt = FightScene.prototype;
FPt.tagInit = function () {
  const T = this.cfg.tag; if (!T || this.tg) return;
  const mk = (m, i, side) => Object.assign({ hp: 100, st: 100 }, m);
  this.tg = { teams: [T.mine.map(mk), T.theirs.map(mk)], act: [0, 0], cd: [4, 6], swap: null };
};
FPt.tagSwap = function (side) {
  const T = this.tg, old = side ? this.o : this.p, team = T.teams[side];
  team[T.act[side]].hp = old.hp; team[T.act[side]].st = old.st;
  const ni = 1 - T.act[side], m = team[ni]; if (!m || m.hp <= 0) return false;
  const F = new Fighter({ look: m.look, side, isPlayer: side === 0, x: old.x, stats: m.stats, style: m.style, perk: side === 0 && m.you ? Game.perks() : null });
  F.hp = F.dmgTrail = m.hp; F.st = m.st; F.rs = old.rs; F.r = old.r; F.fin = old.fin; F.kd = old.kd; F.facing = old.facing;
  if (this.cfg.wclass) wcApply(F, this.cfg.wclass);
  F.opp = old.opp; old.opp.opp = F;
  F.x = side ? Math.min(FENCE_R - 6, old.x + 24) : Math.max(FENCE_L + 6, old.x - 24);
  if (side) { this.o = F; F.ai = new AIBrain(F, this, this.D, (RIVALS[m.id] || {}).habit, m.style, 0); } else this.p = F;
  T.act[side] = ni; T.cd[side] = 7; this.ground = null;
  F.opp.act = null; F.opp.state = F.opp.state === 'down' ? F.opp.state : 'idle';
  this.floatText(F, 'TAG! ' + shortN(m.look.name) + ' IS IN', side ? '#ff9a8a' : '#9fd3ff');
  Audio_.sfx('swish'); Audio_.sfx('cheer', 1.1); G.shake(2, .2);
  for (let n = 0; n < 24; n++) this.parts.push({ x: F.x + rnd(-6, 6), y: FLOOR_Y - rnd(0, 40), vx: rnd(-80, 80), vy: rnd(-120, -20), g: 200, t: rnd(.4, .8), s: 2, c: side ? '#ff7a6a' : '#7ad0ff' });
  return true;
};
FPt.canTag = function () {
  const T = this.tg; if (!T || this.phase !== 'fight' || T.swap || this.ground || T.cd[0] > 0) return false;
  const m = T.teams[0][1 - T.act[0]]; return !!(m && m.hp > 0 && this.p.free);
};
FPt.tagRect = function () { const L = this.layout(); return { x: L.pause.x - 40, y: L.pause.y, w: 36, h: L.pause.h }; };
const _tgStop = FPt.stoppage;
FPt.stoppage = function (w, l, method) {
  const T = this.tg;
  if (T && T.swap) return;
  if (T && this.phase === 'fight') {
    const side = l === this.p ? 0 : 1, mate = T.teams[side][1 - T.act[side]];
    if (mate && mate.hp > 0) {
      T.teams[side][T.act[side]].hp = 0; l.hp = 0; l.state = 'down'; l.act = null; w.act = null; w.state = 'idle'; this.ground = null;
      T.swap = { side, t: 1.8 };
      this.floatText(l, shortN(l.look.name) + ' IS OUT!', '#ffe27a');
      Audio_.sfx('bell', 2); Audio_.sfx('cheer', 1.5);
      return;
    }
  }
  return _tgStop.call(this, w, l, method);
};
const _tgUpdate = FPt.update;
FPt.update = function (dt) {
  if (this.cfg.tag && !this.tg) this.tagInit();
  const T = this.tg;
  if (T && this.phase === 'fight') {
    T.cd[0] = Math.max(0, T.cd[0] - dt); T.cd[1] = Math.max(0, T.cd[1] - dt);
    if (T.swap) { T.swap.t -= dt; if (T.swap.t <= 0) { const s = T.swap.side; T.swap = null; this.tagSwap(s); } }
    else {
      const o = this.o, mate = T.teams[1][1 - T.act[1]];
      if (T.cd[1] <= 0 && mate && mate.hp > o.hp + 25 && o.hp < 34 && o.free && !this.ground && Math.random() < dt * 1.2) this.tagSwap(1);
    }
  }
  return _tgUpdate.call(this, dt);
};
const _tgPointer = FPt.pointer;
FPt.pointer = function (type, ptr) {
  if (this.phase === 'announce') return;
  if (type === 'down' && this.tg && this.phase === 'fight') { const r = this.tagRect(); if (ptr.x >= r.x - 3 && ptr.x <= r.x + r.w + 3 && ptr.y >= r.y - 3 && ptr.y <= r.y + r.h + 3) { if (this.canTag()) this.tagSwap(0); return; } }
  return _tgPointer.apply(this, arguments);
};
const _tgKey = FPt.keyEvent;
FPt.keyEvent = function (k, down) {
  if (this.phase === 'announce') return;
  if (down && k === 'g' && this.canTag()) { this.tagSwap(0); return; }
  return _tgKey.call(this, k, down);
};
const _tgDraw = FPt.draw;
FPt.draw = function (ctx) {
  _tgDraw.call(this, ctx);
  if (this.phase === 'announce') return this.annDraw(ctx);
  const T = this.tg;
  if (T && G.scene === this && !['walkout', 'intro', 'pick'].includes(this.phase) && !this.emoteWait) {
    const W = G.W, s = G.safe, bw = Math.min(130, W / 2 - 34 - s.l), lx = 8 + s.l, rx = W - 8 - s.r - bw, ty = 6 + s.t;
    for (const side of [0, 1]) {
      const m = T.teams[side][1 - T.act[side]], w = Math.round(bw * .5), x = side ? rx + bw - w : lx, y = ty + 21;
      Gfx.rect(ctx, x - 1, y - 1, w + 2, 4, OUTL); Gfx.rect(ctx, x, y, w, 2, '#2a1a1e'); Gfx.rect(ctx, side ? x + w - Math.round(w * m.hp / 100) : x, y, Math.round(w * clamp(m.hp, 0, 100) / 100), 2, m.hp > 0 ? (side ? '#ff9a8a' : '#7ad0ff') : '#2a1a1e');
      Font.draw(ctx, m.hp > 0 ? shortN(m.look.name) : 'OUT', side ? x - 4 : x + w + 4, y - 3, m.hp > 0 ? '#c9ccd6' : '#ff6a6a', { align: side ? 'right' : 'left', outline: OUTL });
    }
    if (this.phase === 'fight') {
      const r = this.tagRect(), on = this.canTag();
      Gfx.rect(ctx, r.x - 1, r.y - 1, r.w + 2, r.h + 2, OUTL); Gfx.rect(ctx, r.x, r.y, r.w, r.h, on ? '#1e4a7a' : '#1a2030');
      if (!on && T.cd[0] > 0) Gfx.rect(ctx, r.x, r.y + r.h - 2, Math.round(r.w * (1 - T.cd[0] / 7)), 2, '#7ad0ff');
      Font.draw(ctx, 'TAG', r.x + r.w / 2, r.y + 3, on ? '#ffffff' : '#5c6378', { align: 'center' });
    }
  }
};

// ================================================================ ring announcer
FPt.annOk = function () {
  const c = this.cfg;
  return !c.scout && !c.skipIntro && !this.showK && c.mode !== 'drill' && !(typeof OnlineFight !== 'undefined' && this instanceof OnlineFight) && Settings.data.walkouts !== false;
};
const ANN_HALF = 2.9;
const _annIntro = FPt.updIntro;
FPt.updIntro = function (dt) {
  if (!this.annSeen && this.phaseT < .2) { this.annSeen = true; if (this.annOk()) { this.phase = 'announce'; this.ann = { t: 0, said: {} }; return; } }
  return _annIntro.call(this, dt);
};
FPt.annSkip = function () { const A = this.ann; if (!A) return; if (A.t < ANN_HALF) A.t = ANN_HALF; else this.annEnd(); };
FPt.annEnd = function () { this.ann = null; this.phase = 'intro'; this.phaseT = 0; };
const _annUpdate = FPt.update;
FPt.update = function (dt) {
  if (this.phase !== 'announce') return _annUpdate.call(this, dt);
  const A = this.ann; A.t += dt;
  const once = (k, at, fn) => { if (A.t >= at && !A.said[k]) { A.said[k] = 1; fn(); } };
  once('a0', 0, () => Audio_.sfx('announcer')); once('c0', 1.6, () => Audio_.sfx('cheer', 1.4));
  once('a1', ANN_HALF, () => Audio_.sfx('announcer')); once('c1', ANN_HALF + 1.6, () => Audio_.sfx('cheer', 1.2));
  if (A.t > ANN_HALF * 2) this.annEnd();
};
FPt.annInfo = function (i) {
  const f = i ? this.o : this.p, R = this.rival, P = Game.prof ? Game.prof() : { wins: 0, losses: 0 }, T = this.tg || (this.cfg.tag && { teams: [this.cfg.tag.mine, this.cfg.tag.theirs] });
  const name = T ? T.teams[i].map(m => shortN(m.look.name)).join(' & ') : (f.look.name || '').toUpperCase();
  const home = i ? (VENUES[R.venue] && VENUES[R.venue].n ? VENUES[R.venue].n : 'PARTS UNKNOWN') : 'THE HARBOR';
  const rec = i ? (R.record || (2 + (R.cast || '').length % 7) + '-' + ((R.cast || '').length % 4)) : P.wins + '-' + P.losses;
  return { name, nick: T ? (i ? 'THE VISITORS' : 'THE HOME TEAM') : f.look.nick || '', home, rec, f };
};
FPt.annDraw = function (ctx) {
  const A = this.ann; if (!A) return;
  if (UI.anyTap()) { this.annSkip(); if (!this.ann) return; }
  const W = G.W, H = G.H, s = G.safe, i = A.t < ANN_HALF ? 0 : 1, t = A.t - i * ANN_HALF, I = this.annInfo(i), col = i ? '#ff6a5a' : '#5aa0ff';
  Gfx.rect(ctx, 0, 0, W, H, '#05060a');
  // spotlight cone + crowd flashes
  ctx.globalAlpha = .14; Gfx.poly(ctx, [[W * .3 - 8, 0], [W * .3 + 8, 0], [W * .3 + 60, H], [W * .3 - 60, H]], '#e9f4ff'); ctx.globalAlpha = 1;
  for (let k = 0; k < 14; k++) if (Math.sin(G.t * 5 + k * 3.7) > .93) Gfx.rect(ctx, (k * 61) % W, H - 30 + (k * 7) % 20, 2, 2, '#ffffff');
  for (let x = 0; x < W; x += 5) Gfx.rect(ctx, x, H - 22 + ((x * 7) % 5), 4, 22, '#0e1020');
  Gfx.rect(ctx, 0, 0, W, 3, col); Gfx.rect(ctx, 0, H - 3, W, 3, col);
  // the fighter under the light
  const L = this.cfg.tag ? (this.cfg.tag[i ? 'theirs' : 'mine'][0].look) : I.f.look;
  const k = Math.min(1, t / .5), fx = Math.round(W * .3), pose = t > 1.6 ? (POSE['win_' + (L.victory || 'arms')] || POSE.win_arms) : P({ hy: 27 + Math.sin(G.t * 3) * .6 }, POSE.guard);
  ctx.globalAlpha = k; drawFighter(ctx, L, pose, fx, H - 22, 1, { scale: 1.6, robe: t < 1.6 && L.robe !== 'none' });
  if (this.cfg.tag) drawFighter(ctx, this.cfg.tag[i ? 'theirs' : 'mine'][1].look, P({ hy: 27 }, POSE.guard), fx - 34, H - 22, 1, { scale: 1.3 });
  ctx.globalAlpha = 1;
  const tx = Math.round(W * .52), line = (at, str, y, c, sc = 1) => { if (t < at) return; ctx.globalAlpha = Math.min(1, (t - at) / .2); Font.draw(ctx, str, tx, y, c, { scale: sc, outline: OUTL }); ctx.globalAlpha = 1; };
  const tag = this.cfg.night === 'title' ? WC(this.cfg.wclass).n + ' TITLE FIGHT' : this.cfg.night === 'grudge' ? 'GRUDGE MATCH' : this.cfg.tag ? 'TAG TEAM' : 'MAIN EVENT';
  if (!i) line(0, 'LADIES AND GENTLEMEN...  ' + tag + '!', 18 + s.t, '#f2c14e');
  line(.25, i ? 'AND IN THE RED CORNER' : 'IN THE BLUE CORNER', 40 + s.t, col);
  line(.55, 'FIGHTING OUT OF ' + I.home, 54 + s.t, '#c9ccd6');
  line(.8, 'WITH A RECORD OF ' + I.rec, 66 + s.t, '#c9ccd6');
  if (I.nick) line(1.1, '"' + I.nick.toUpperCase() + '"', 84 + s.t, '#ffe27a');
  if (t > 1.5) { const sc = Font.width(I.name, 3) < W - tx - 8 - s.r ? 3 : 2, b = t < 1.62 ? 1 : 0; Font.draw(ctx, I.name, tx, 98 + s.t - b * 3, '#ffffff', { scale: sc + b, outline: OUTL }); }
  if (this.campUsed && !i && t > 1.8) Font.draw(ctx, 'FRESH FROM FIGHT CAMP: ' + this.campUsed.toUpperCase() + ' +2', tx, 130 + s.t, '#9fffb0', { outline: OUTL });
  Font.draw(ctx, 'TAP TO SKIP', W - 6 - s.r, H - 12 - s.b, '#5c6378', { align: 'right' });
};

// ================================================================ walkout songs during the walkout
const _songWoStart = FPt.woStart;
FPt.woStart = function () { _songWoStart.call(this); const id = NT().song; if (id && SONGS['wo_' + id]) Audio_.play('wo_' + id); };
const _songWoEnd = FPt.woEnd;
FPt.woEnd = function () { _songWoEnd.call(this); Audio_.play(this.cfg.music || (this.cfg.spar ? 'town' : 'fight')); };
const _songUpd = FPt.update;
FPt.update = function (dt) {
  const before = this.wo && this.wo.i;
  _songUpd.call(this, dt);
  if (this.wo && before === 0 && this.wo.i === 1) { // the other team's song
    const opts = ['heat', 'iron', 'neon', 'bell', 'storm'], id = opts[((this.rival && this.rival.cast) || 'x').length % opts.length];
    Audio_.play('wo_' + (id === NT().song ? 'iron' : id));
  }
};

// ================================================================ fight camp + KO wall + rival callouts
const CAMPS = [['str', 'POWER', 'Heavy bag all week.'], ['kick', 'KICKS', 'Pads, pads and more pads.'], ['wres', 'GRAPPLING', 'Wrestle every day.'], ['cardio', 'CARDIO', 'Hill sprints at sunrise.']];
const CAMP_COST = 80;
const _campEnter = FPt.enter;
FPt.enter = function () {
  const N = NT(), c = this.cfg;
  if (N.camp && !this.campChecked && !c.scout && c.mode !== 'drill' && !c.sandbox && !c.sbP && !(typeof OnlineFight !== 'undefined' && this instanceof OnlineFight)) {
    this.p.stats[N.camp] = (this.p.stats[N.camp] || 0) + 2;
    this.campUsed = (CAMPS.find(x => x[0] === N.camp) || [0, N.camp])[1]; N.camp = null; Game.saveAll();
  }
  this.campChecked = true;
  return _campEnter.call(this);
};
const CALL_LINES = ['YOU GOT LUCKY!', 'THAT WAS NOTHING.', 'FIGHT ME NEXT!', 'I WANT YOU. NOW.', 'MY TURN, CHAMP.', 'YOU DUCKING ME?'];
const _ntFinish = FPt.finish;
FPt.finish = function (res) {
  const c = this.cfg;
  if (!this.ntLogged && !c.scout && !c.sandbox && !(typeof OnlineFight !== 'undefined' && this instanceof OnlineFight)) {
    this.ntLogged = true;
    if (res.win && ['KO', 'TKO', 'SUBMISSION', 'FINISH'].includes(res.method)) {
      const N = NT(); N.kos.push({ opp: (this.o.look.name || '?').toUpperCase(), m: res.method === 'FINISH' ? (res.finName || 'FINISHER') : res.method, r: res.round || 1, t: Math.round(res.time != null ? res.time : this.roundLen - this.clock), d: Date.now() });
      N.kos.sort((a, b) => a.r - b.r || a.t - b.t); N.kos.length = Math.min(N.kos.length, 6);
    }
  }
  return _ntFinish.call(this, res);
};
const _callUpd = FPt.update;
FPt.update = function (dt) {
  _callUpd.call(this, dt);
  const W = this.emoteWait, c = this.cfg;
  if (!W || W.done || W.w !== this.p || G.scene !== this) return;
  if (!this.callChecked) {
    this.callChecked = true;
    const N = NT(), first = !N.called;
    if (c.mode === 'quick' && !c.sandbox && !c.sbP && !c.night && !N.grudge && (first || Math.random() < .4)) {
      const pool = ALL_RIV().filter(id => id !== c.rival && !id.startsWith('boss')), id = pool[Math.floor(Math.random() * pool.length)];
      if (id) { const from = this.p.x < WORLD_W / 2 ? 1 : -1; this.callout = { id, x: from > 0 ? FENCE_R + 30 : FENCE_L - 30, t: -1.6, line: CALL_LINES[Math.floor(Math.random() * CALL_LINES.length)], face: -from, ph: 0 }; N.called = true; }
    }
  }
  const C = this.callout; if (!C) return;
  C.t += dt; if (C.t < 0) return;
  const tx = this.p.x + (C.x > this.p.x ? 44 : -44), d = tx - C.x;
  if (Math.abs(d) > 2 && C.t < 6) { C.x += clamp(d, -70 * dt, 70 * dt); C.ph += dt * 4.4; C.face = Math.sign(d) || C.face; } else C.face = this.p.x > C.x ? 1 : -1;
  if (C.t > 1.4 && !C.said) { C.said = true; Audio_.sfx('gasp'); Audio_.sfx('cheer', 1.4); }
  if (C.t > 3.6 && !C.set) { C.set = true; NT().grudge = { id: C.id }; Game.saveAll(); this.floatText(this.p, 'GRUDGE MATCH SET!', '#ff9a5a'); G.toast('GRUDGE MATCH: find it in FIGHT NIGHT', 3.5); }
};
const _callDraw = FPt.draw;
FPt.draw = function (ctx) {
  _callDraw.call(this, ctx);
  const C = this.callout, W = this.emoteWait;
  if (!C || C.t < 0 || !W || W.done || G.scene !== this) return;
  const L = rivLook(C.id), x = Math.round(C.x - (this.camX || 0)), moving = C.t < 6 && Math.abs(this.p.x + (C.x > this.p.x ? 44 : -44) - C.x) > 2;
  const pose = moving ? walkPose(POSE.stand, C.ph, 1, G.t) : C.t > 1.4 ? P({ gFx: 24, gFy: 30, aF: -1.2 }, POSE.stand) : POSE.guard;
  drawFighter(ctx, L, pose, x, FLOOR_Y, C.face, { robe: L.robe !== 'none' });
  if (C.t > 1.4) {
    const str = C.line, w = Font.width(str) + 10, bx = clamp(x - w / 2, 4, G.W - w - 4), by = 74;
    Gfx.rect(ctx, bx - 1, by - 1, w + 2, 15, OUTL); Gfx.rect(ctx, bx, by, w, 13, '#f4efe1'); Gfx.rect(ctx, clamp(x - 2, bx + 2, bx + w - 6), by + 13, 4, 3, '#f4efe1');
    Font.draw(ctx, str, bx + w / 2, by + 3, '#14141c', { align: 'center' });
    Font.draw(ctx, nName(C.id) + ' WANTS A GRUDGE MATCH', G.W / 2, 50 + G.safe.t, '#ff9a5a', { align: 'center', outline: OUTL });
  }
};

// ================================================================ the FIGHT NIGHT menu
class FightNightScene {
  enter() { Audio_.play('title'); }
  update() {}
  draw(ctx) {
    const W = G.W, H = G.H, s = G.safe, N = NT();
    BG.harbor(ctx, G.t); Gfx.rect(ctx, 0, 0, W, H, 'rgba(5,6,10,.75)');
    UI.title(ctx, 'FIGHT NIGHT', 8);
    const bw = Math.min(150, Math.floor((W - 30 - s.l - s.r) / 2)), x0 = Math.round(W / 2 - bw - 3), x1 = Math.round(W / 2 + 3);
    let y = 30 + s.t;
    if (N.grudge && RIVALS[N.grudge.id]) {
      const id = N.grudge.id;
      if (UI.btn(ctx, x0, y, bw * 2 + 6, 20, 'GRUDGE MATCH:  vs ' + nName(id), { color: '#6a2a14', text: Math.sin(G.t * 4) > 0 ? '#ffe27a' : '#f4efe1' }))
        nightFight('grudge', { rival: id, oBuff: 1, label: 'Grudge Match', venue: 'street' }, () => { N.grudge = null; N.stats.grudge = (N.stats.grudge || 0) + 1; Game.addCoins(150); G.toast('GRUDGE SETTLED!  +150 coins', 3); Game.trophy('grudge'); });
      y += 26;
    }
    const day = (N.wch || {}).day === Daily.key() && N.wch.won;
    const items = [
      ['TAG TEAM 2v2', '2 vs 2. Tag your partner in.', () => G.go(new TagScene()), '#1e3a5a'],
      ['TITLE FIGHTS', Object.keys(N.belts).length + ' / 3 belts won', () => G.go(new TitleFightScene()), '#4a3a10'],
      ['FIGHT CAMP', N.camp ? 'READY: ' + CAMPS.find(c => c[0] === N.camp)[1] + ' +2' : 'Train for your next fight', () => G.go(new CampScene()), '#1d3326'],
      ['HALL OF FAME', 'Belts, KOs, your record', () => G.go(new HallScene()), '#3a2a4a'],
      [day ? 'DAILY WALKOUT ★' : 'DAILY WALKOUT !', day ? 'Done for today' : 'New challenge every day', () => G.go(new WalkChalScene()), '#4a2030'],
      ['WALKOUT SONG', 'NOW: ' + (WALK_SONGS.find(x => x[0] === (N.song || '')) || WALK_SONGS[0])[1], () => G.go(new SongScene()), '#1a2a4a'],
      ['SANDBOX', 'Anyone vs anyone', () => G.go(new SandboxScene()), '#2a2a3a'],
    ];
    const bh = N.grudge ? 25 : 30, gap = N.grudge ? 3 : 4;
    items.forEach(([l, d, fn, col], i) => {
      const x = i % 2 ? x1 : x0, yy = y + (i >> 1) * (bh + gap);
      const hit = UI.btn(ctx, x, yy, bw, bh, '', { color: col }); if (UI._r.length) UI._r[UI._r.length - 1].label = l; if (hit) fn();
      Font.draw(ctx, l, x + bw / 2, yy + (bh > 26 ? 5 : 3), l.endsWith('!') && Math.sin(G.t * 4) > 0 ? '#ffe27a' : '#f4efe1', { align: 'center' });
      const dd = Font.width(d) > bw - 6 ? d.slice(0, Math.floor((bw - 10) / 5)) + '..' : d;
      Font.draw(ctx, dd, x + bw / 2, yy + bh - 13, '#9aa0b8', { align: 'center' });
    });
    if (UI.back(ctx)) G.go(new TitleScene());
  }
}

// ================================================================ tag team setup
class TagScene {
  constructor() { const N = NT(); this.pi = N.tagMate || 0; this.reroll(); }
  reroll() { const pool = ALL_RIV().filter(id => !id.startsWith('boss')); const r = seeded(Math.floor(Math.random() * 1e6)); this.them = pool.slice().sort(() => r() - .5).slice(0, 2); }
  update() {}
  draw(ctx) {
    const W = G.W, H = G.H, s = G.safe, pool = ALL_RIV().filter(id => !id.startsWith('boss') && !this.them.includes(id));
    this.pi = (this.pi + pool.length) % pool.length;
    const mate = pool[this.pi];
    BG.harbor(ctx, G.t); Gfx.rect(ctx, 0, 0, W, H, 'rgba(5,6,10,.82)');
    UI.title(ctx, 'TAG TEAM', 8);
    const me = myLook(), mid = W / 2;
    Gfx.rect(ctx, 10 + s.l, 30 + s.t, mid - 20 - s.l, 100, '#141c30'); Gfx.rect(ctx, mid + 10, 30 + s.t, mid - 20 - s.r, 100, '#301418');
    Font.draw(ctx, 'YOUR TEAM', (10 + s.l + mid - 10) / 2, 34 + s.t, '#7ad0ff', { align: 'center' }); Font.draw(ctx, 'THEIR TEAM', (mid + 10 + W - 10 - s.r) / 2, 34 + s.t, '#ff9a8a', { align: 'center' });
    const q = mid / 2;
    drawFighter(ctx, me, P({ hy: 27 + Math.sin(G.t * 3) * .5 }, POSE.guard), Math.round(q - 28), 118 + s.t, 1, {});
    drawFighter(ctx, rivLook(mate), P({ hy: 27 + Math.sin(G.t * 3 + 1) * .5 }, POSE.guard), Math.round(q + 28), 118 + s.t, 1, {});
    Font.draw(ctx, shortN(me.name || 'YOU'), q - 28, 122 + s.t, '#f4efe1', { align: 'center' }); Font.draw(ctx, shortN(nName(mate)), q + 28, 122 + s.t, '#f4efe1', { align: 'center' });
    this.them.forEach((id, i) => { const x = Math.round(mid + q + (i ? 28 : -28)); drawFighter(ctx, rivLook(id), P({ hy: 27 + Math.sin(G.t * 3 + i) * .5 }, POSE.guard), x, 118 + s.t, -1, {}); Font.draw(ctx, shortN(nName(id)), x, 122 + s.t, '#f4efe1', { align: 'center' }); });
    const by = H - 34 - s.b;
    if (UI.btn(ctx, q + 4, 44 + s.t, 18, 16, '<')) { this.pi--; NT().tagMate = this.pi; }
    if (UI.btn(ctx, q + 52, 44 + s.t, 18, 16, '>')) { this.pi++; NT().tagMate = this.pi; }
    Font.draw(ctx, 'PARTNER', q + 37, 48 + s.t, '#8a90a8', { align: 'center' });
    if (UI.btn(ctx, mid + q - 30, 44 + s.t, 60, 16, 'REROLL', { color: '#3a1e24' })) this.reroll();
    Font.draw(ctx, 'TAP TAG (OR PRESS G) TO SWAP.  KNOCK OUT BOTH OF THEM TO WIN.', mid, by - 12, '#9aa0b8', { align: 'center' });
    if (UI.btn(ctx, mid - 60, by, 120, 22, 'FIGHT ▶', { color: '#7a2a28' })) {
      const mk = id => ({ id, look: rivLook(id), stats: Object.assign({}, RIVALS[id].stats), style: RIVALS[id].style });
      nightFight('tag', { rival: this.them[0], label: 'Tag Team', backTo: () => new TagScene(),
        tag: { mine: [{ you: true, look: me, stats: MY_STATS(), style: me.style }, mk(mate)], theirs: this.them.map(mk) } },
        () => { const N = NT(); N.stats.tag = (N.stats.tag || 0) + 1; Game.addCoins(120); G.toast('TAG TEAM WIN!  +120 coins', 3); Game.trophy('tagteam'); });
    }
    if (UI.back(ctx)) G.go(new FightNightScene());
  }
}

// ================================================================ title fights (weight classes)
class TitleFightScene {
  constructor() { this.sel = (NT().wc && NT().wc.cls) || classOf(Game.look()); }
  update() {}
  draw(ctx) {
    const W = G.W, H = G.H, s = G.safe, N = NT(), run = N.wc && N.wc.cls === this.sel ? N.wc : null;
    BG.harbor(ctx, G.t); Gfx.rect(ctx, 0, 0, W, H, 'rgba(5,6,10,.82)');
    UI.title(ctx, 'TITLE FIGHTS', 8);
    const cw = Math.floor((W - 24 - s.l - s.r) / 3);
    WCLASS.forEach((C, i) => {
      const x = 12 + s.l + i * cw, sel = C.id === this.sel;
      if (UI.btn(ctx, x + 2, 26 + s.t, cw - 4, 16, C.n, { color: sel ? '#4a3a10' : '#1e2438', sel })) { this.sel = C.id; }
      // the belt
      const bx = x + cw / 2, by = 54 + s.t, has = N.belts[C.id];
      Gfx.rect(ctx, bx - 30, by, 60, 8, has ? '#3a2a10' : '#1a1c24'); Gfx.rect(ctx, bx - 12, by - 4, 24, 16, has ? C.col : '#2a2c34'); Gfx.rect(ctx, bx - 8, by - 1, 16, 10, has ? '#ffe9a0' : '#3a3c44');
      Font.draw(ctx, has ? 'CHAMP' : 'VACANT', bx, by + 16, has ? C.col : '#5c6378', { align: 'center' });
    });
    const C = WC(this.sel), opps = run ? run.opps : null;
    Font.draw(ctx, C.d, W / 2, 86 + s.t, '#c9ccd6', { align: 'center' });
    Font.draw(ctx, 'You fight at ' + C.n.toLowerCase() + ': speed ' + (C.spd > 1 ? 'UP' : C.spd < 1 ? 'DOWN' : 'normal') + ', power ' + (C.pdmg > 1 ? 'UP' : C.pdmg < 1 ? 'DOWN' : 'normal') + '.', W / 2, 98 + s.t, '#8a90a8', { align: 'center' });
    if (run) {
      run.opps.forEach((id, i) => { const x = W / 2 + (i - 1) * 90; Font.draw(ctx, (i === 2 ? 'TITLE: ' : (i + 1) + '. ') + shortN(nName(id)), x, 114 + s.t, i < run.i ? '#5c6378' : i === run.i ? '#ffe27a' : '#c9ccd6', { align: 'center' }); if (i < run.i) Font.draw(ctx, 'WON', x, 124 + s.t, '#9fffb0', { align: 'center' }); });
    } else Font.draw(ctx, 'Beat 3 ' + C.n.toLowerCase() + 's in a row to win the belt.', W / 2, 114 + s.t, '#c9ccd6', { align: 'center' });
    const by = H - 30 - s.b;
    if (UI.btn(ctx, W / 2 - 70, by, 140, 22, run ? (run.i === 2 ? 'TITLE FIGHT ▶' : 'NEXT FIGHT ▶') : 'START TITLE RUN ▶', { color: '#7a2a28' })) {
      const R2 = run || (N.wc = { cls: C.id, i: 0, opps: wcOpps(C.id) });
      Game.saveAll();
      const id = R2.opps[R2.i], title = R2.i === 2;
      nightFight('title', { rival: id, wclass: C.id, rounds: title ? 5 : 3, label: C.n + (title ? ' Title' : ''), venue: title ? 'procage' : undefined, backTo: () => new TitleFightScene(), onEndLose: true },
        () => {
          R2.i++;
          if (R2.i >= 3) { N.belts[C.id] = Date.now(); N.wc = null; Game.addCoins(400); G.toast('NEW ' + C.n + ' CHAMPION!  +400 coins', 4); Game.trophy('belt1'); if (Object.keys(N.belts).length >= 3) Game.trophy('belt3'); }
          else { Game.addCoins(60); G.toast('ON TO THE NEXT ONE  +60 coins', 2.5); }
        });
    }
    if (UI.back(ctx)) G.go(new FightNightScene());
  }
}
// losing a title run sends you back to the start
const _wcFinish = FPt._showFinish;
FPt._showFinish = function (res) {
  if (this.cfg.night === 'title' && !res.win && !this.wcLost) { this.wcLost = true; const N = NT(); if (N.wc) { N.wc = null; Game.saveAll(); G.toast('Title run over. Start again from the first fight.', 3); } }
  return _wcFinish.call(this, res);
};

// ================================================================ fight camp
class CampScene {
  update() {}
  draw(ctx) {
    const W = G.W, H = G.H, s = G.safe, N = NT();
    BG.harbor(ctx, G.t); Gfx.rect(ctx, 0, 0, W, H, 'rgba(5,6,10,.82)');
    UI.title(ctx, 'FIGHT CAMP', 8);
    Font.draw(ctx, 'Pick what to work on. You get +2 in it for your next fight (not online).', W / 2, 26 + s.t, '#c9ccd6', { align: 'center' });
    Font.draw(ctx, 'COINS: ' + Game.coins() + '    CAMP COSTS ' + CAMP_COST, W / 2, 38 + s.t, '#f2c14e', { align: 'center' });
    const bw = Math.min(180, Math.floor((W - 30) / 2));
    CAMPS.forEach(([k, n, d], i) => {
      const x = i % 2 ? W / 2 + 4 : W / 2 - 4 - bw, y = 54 + s.t + (i >> 1) * 40, on = N.camp === k;
      if (UI.btn(ctx, x, y, bw, 34, '', { color: on ? '#2a5a3a' : '#1d3326', sel: on })) {
        if (on) return;
        if (N.camp) { N.camp = k; Game.saveAll(); Audio_.sfx('ui'); return; } // switching is free
        if (Game.spendCoins(CAMP_COST)) { N.camp = k; Game.trophy('camp'); Game.saveAll(); Audio_.sfx('chime'); }
      }
      Font.draw(ctx, n + (on ? '  ★' : ''), x + bw / 2, y + 7, '#f4efe1', { align: 'center' });
      Font.draw(ctx, d, x + bw / 2, y + 20, '#9aa0b8', { align: 'center' });
    });
    if (UI.back(ctx)) G.go(new FightNightScene());
  }
}

// ================================================================ hall of fame: walk around your trophy room
class HallScene {
  constructor() { this.x = 40; this.face = 1; this.ph = 0; this.len = G.W * 3; this.cam = 0; this.noHelp = false; }
  kbMenu() { return false; }
  keyEvent() {}
  exhibits() {
    const N = NT(), P = Game.prof ? Game.prof() : { wins: 0, losses: 0, ko: 0, sub: 0, best: 0 }, T = Game.S.trophies || {};
    return [
      { x: 140, n: 'THE BELTS', lines: WCLASS.map(C => C.n + ': ' + (N.belts[C.id] ? 'CHAMPION' : 'vacant')), draw: (ctx, x, y) => WCLASS.forEach((C, i) => { const bx = x - 40 + i * 40, has = N.belts[C.id]; Gfx.rect(ctx, bx - 14, y, 28, 5, has ? '#3a2a10' : '#1a1c24'); Gfx.rect(ctx, bx - 6, y - 3, 12, 11, has ? C.col : '#2a2c34'); }) },
      { x: 330, n: 'BEST KNOCKOUTS', lines: N.kos.length ? N.kos.map((k, i) => (i + 1) + '. ' + shortN(k.opp) + ' - ' + k.m + ' R' + k.r + ' ' + Math.floor(k.t / 60) + ':' + String(k.t % 60).padStart(2, '0')) : ['No knockouts yet. Go get one!'], draw: (ctx, x, y) => { for (let i = 0; i < 3; i++) { Gfx.rect(ctx, x - 34 + i * 24, y - 6, 20, 14, '#14141c'); Gfx.rect(ctx, x - 33 + i * 24, y - 5, 18, 12, N.kos[i] ? '#8a2a28' : '#2a2c34'); } } },
      { x: 520, n: 'YOUR RECORD', lines: ['RECORD  ' + P.wins + ' - ' + P.losses, 'KNOCKOUTS  ' + (P.ko || 0), 'SUBMISSIONS  ' + (P.sub || 0), 'BEST STREAK  ' + (P.best || 0)], draw: (ctx, x, y) => { Gfx.rect(ctx, x - 26, y - 8, 52, 18, '#14141c'); Font.draw(ctx, P.wins + '-' + P.losses, x, y - 3, '#ffe27a', { align: 'center' }); } },
      { x: 710, n: 'TROPHIES', lines: [Object.keys(T).length + ' of ' + TROPHIES.length + ' won'].concat(TROPHIES.filter(t => T[t[0]]).slice(-4).map(t => '- ' + t[1])), draw: (ctx, x, y) => { const n = Math.min(8, Object.keys(T).length); for (let i = 0; i < 8; i++) { const cx = x - 32 + i * 9; Gfx.rect(ctx, cx, y, 6, 2, i < n ? '#c8901a' : '#2a2c34'); Gfx.rect(ctx, cx + 1, y - 6, 4, 6, i < n ? '#f2c14e' : '#2a2c34'); } } },
      { x: 900, n: 'TEAM + GRUDGE', lines: ['TAG TEAM WINS  ' + (N.stats.tag || 0), 'GRUDGES SETTLED  ' + (N.stats.grudge || 0), 'DAILY WALKOUTS WON  ' + (N.stats.wd || 0)], draw: (ctx, x, y) => { Gfx.rect(ctx, x - 14, y - 6, 12, 14, '#2c5fae'); Gfx.rect(ctx, x + 2, y - 6, 12, 14, '#c23b3b'); } },
    ];
  }
  update(dt) {
    const K = Input.keys, I = this.inp || {};
    const dir = ((K.arrowright || K.d || I.r) ? 1 : 0) - ((K.arrowleft || K.a || I.l) ? 1 : 0);
    this.x = clamp(this.x + dir * 90 * dt, 20, this.len - 20); if (dir) { this.face = dir; this.ph += dt * 4.4; }
    const tx = clamp(this.x - G.W / 2, 0, this.len - G.W); this.cam += (tx - this.cam) * Math.min(1, dt * 6);
  }
  draw(ctx) {
    const W = G.W, H = G.H, s = G.safe, cam = Math.round(this.cam), fy = H - 30;
    Gfx.vgrad(ctx, 0, 0, W, fy, '#1a1426', '#2a1e34', 8);
    for (let x0 = 0; x0 < this.len; x0 += 95) { const x = Math.round(x0 - cam * .9); if (x > -20 && x < W + 20) { Gfx.rect(ctx, x, 0, 12, fy, '#3a2e4a'); Gfx.rect(ctx, x + 2, 0, 2, fy, '#4a3e5a'); } }
    Gfx.rect(ctx, 0, 0, W, 8, '#120e1a'); Gfx.vgrad(ctx, 0, fy, W, H - fy, '#5a4a3a', '#3a2e24', 4);
    for (let x0 = 0; x0 < this.len; x0 += 24) { const x = Math.round(x0 - cam); if (x > -2 && x < W) Gfx.rect(ctx, x, fy, 1, H - fy, '#4a3a2c'); }
    Font.draw(ctx, 'HALL OF FAME', Math.round(60 - cam), 16, '#f2c14e', { scale: 2 });
    let near = null;
    for (const E of this.exhibits()) {
      const x = Math.round(E.x - cam); if (x < -80 || x > W + 80) continue;
      this.glowCone(ctx, x, fy);
      Gfx.rect(ctx, x - 24, fy - 26, 48, 26, '#2a2030'); Gfx.rect(ctx, x - 26, fy - 28, 52, 3, '#c8901a'); // stand
      E.draw(ctx, x, fy - 44);
      Font.draw(ctx, E.n, x, fy - 16, '#f4efe1', { align: 'center' });
      if (Math.abs(this.x - E.x) < 50) near = E;
    }
    const L = Game.look();
    drawFighter(ctx, L, this.ph && (Input.keys.arrowright || Input.keys.arrowleft || Input.keys.a || Input.keys.d || (this.inp && (this.inp.l || this.inp.r))) ? walkPose(POSE.stand, this.ph, 1, G.t) : P({ hy: 27 + Math.sin(G.t * 2) * .4 }, POSE.stand), Math.round(this.x - cam), fy + 6, this.face, {});
    if (near) {
      const w = Math.min(W - 20, 260), x = Math.round(W / 2 - w / 2), h = 14 + near.lines.length * 10;
      UI.panel(ctx, x, 36 + s.t, w, h, '#141826', '#c8901a');
      Font.draw(ctx, near.n, W / 2, 40 + s.t, '#f2c14e', { align: 'center' });
      near.lines.forEach((l, i) => Font.draw(ctx, l, x + 8, 52 + s.t + i * 10, '#f4efe1'));
    } else Font.draw(ctx, 'WALK UP TO A DISPLAY  ( < >  OR ARROW KEYS )', W / 2, 40 + s.t, '#8a90a8', { align: 'center' });
    const y = H - 24 - s.b, I = this.inp = this.inp || {};
    const pad = (x, lab, on) => { Gfx.rect(ctx, x - 1, y - 1, 30, 22, OUTL); Gfx.rect(ctx, x, y, 28, 20, on ? '#4a5aa0' : '#24304a'); Font.draw(ctx, lab, x + 14, y + 6, '#ffffff', { align: 'center' }); };
    I.l = UI.pressed(6 + s.l, y, 28, 20); I.r = UI.pressed(W - 34 - s.r, y, 28, 20);
    pad(6 + s.l, '<', I.l); pad(W - 34 - s.r, '>', I.r);
    if (UI.back(ctx)) G.go(new FightNightScene());
  }
  glowCone(ctx, x, fy) { ctx.globalAlpha = .08; Gfx.poly(ctx, [[x - 4, 8], [x + 4, 8], [x + 34, fy], [x - 34, fy]], '#ffe9a0'); ctx.globalAlpha = 1; }
}

// ================================================================ daily walkout challenge
const WalkChal = {
  today() {
    const k = Daily.key(), r = seeded(+k.replace(/-/g, '') * 104729 + 7); r(); r();
    const pickR = a => a[Math.floor(r() * a.length)];
    const maps = QUICK_MAPS.map(m => m[0]).filter(m => m !== 'auto' && VENUES[m]);
    return { walkout: pickR(WALKOUTS).id, emote: pickR(EMOTES).id, venue: pickR(maps), rival: pickR(ALL_RIV().filter(id => !id.startsWith('boss'))) };
  },
};
class WalkChalScene {
  update() {}
  draw(ctx) {
    const W = G.W, H = G.H, s = G.safe, N = NT(), D = WalkChal.today(), done = (N.wch || {}).day === Daily.key() && N.wch.won;
    BG.harbor(ctx, G.t); Gfx.rect(ctx, 0, 0, W, H, 'rgba(5,6,10,.82)');
    UI.title(ctx, 'DAILY WALKOUT', 8);
    const mv = id => (MOVE(id) || { n: id }).n.toUpperCase();
    const rows = [['WALKOUT', mv(D.walkout)], ['VICTORY EMOTE', mv(D.emote)], ['MAP', ((QUICK_MAPS.find(m => m[0] === D.venue) || [0, VENUES[D.venue].n || D.venue])[1]).toUpperCase()], ['OPPONENT', nName(D.rival)]];
    rows.forEach(([a, b], i) => { const y = 34 + s.t + i * 16; Font.draw(ctx, a, W / 2 - 10, y, '#8a90a8', { align: 'right' }); Font.draw(ctx, b, W / 2 + 10, y, '#ffe27a'); });
    const L = Object.assign(myLook(), { walkout: D.walkout, emote: D.emote }), t = G.t % 4;
    const fr = emoteFrame(D.emote, t % (EMO_LEN[D.emote] ? EMO_LEN[D.emote] + .6 : 2.4), 1);
    drawFighter(ctx, L, fr.pose, Math.round(W * .8 + (fr.dx || 0)), H - 40 - s.b - (fr.dy || 0), -1, {});
    Font.draw(ctx, done ? 'DONE FOR TODAY. COME BACK TOMORROW!' : 'Win with today\'s walkout to get 200 coins.  New one every day.', W / 2, H - 34 - s.b, done ? '#9fffb0' : '#c9ccd6', { align: 'center' });
    if (UI.btn(ctx, W / 2 - 60, H - 24 - s.b, 120, 20, done ? 'PLAY AGAIN ▶' : 'FIGHT ▶', { color: '#7a2a28' })) {
      nightFight('wochal', { rival: D.rival, venue: D.venue, playerLook: L, label: 'Daily Walkout', backTo: () => new WalkChalScene() }, () => {
        const N2 = NT(); if (!(N2.wch && N2.wch.day === Daily.key() && N2.wch.won)) { N2.wch = { day: Daily.key(), won: true }; N2.stats.wd = (N2.stats.wd || 0) + 1; Game.addCoins(200); G.toast('DAILY WALKOUT WON!  +200 coins', 3); Game.trophy('wochal'); }
      });
    }
    if (UI.back(ctx)) G.go(new FightNightScene());
  }
}

// ================================================================ walkout song picker
class SongScene {
  enter() { this.prev = null; }
  exit() { Audio_.play('title'); }
  update() {}
  draw(ctx) {
    const W = G.W, H = G.H, s = G.safe, N = NT(); N.songs = N.songs || {};
    BG.harbor(ctx, G.t); Gfx.rect(ctx, 0, 0, W, H, 'rgba(5,6,10,.82)');
    UI.title(ctx, 'WALKOUT SONG', 8);
    Font.draw(ctx, 'COINS: ' + Game.coins() + '   -   tap a song to hear it, tap again to use it', W / 2, 24 + s.t, '#c9ccd6', { align: 'center' });
    const bw = Math.min(170, Math.floor((W - 30) / 2));
    WALK_SONGS.forEach(([id, n, cost], i) => {
      const x = i % 2 ? W / 2 + 4 : W / 2 - 4 - bw, y = 38 + s.t + (i >> 1) * 26, own = songOwned(id), cur = (N.song || '') === id, pl = this.prev === id;
      const lab = (pl ? '♪ ' : '') + n + (cur ? '  ★' : own ? '' : '  ' + cost + 'c');
      if (UI.btn(ctx, x, y, bw, 22, lab, { color: cur ? '#2a5a3a' : own ? '#1a2a4a' : '#2a2a30', sel: cur })) {
        if (!pl) { this.prev = id; Audio_.play(id ? 'wo_' + id : 'fight'); }
        else if (own) { N.song = id; Game.saveAll(); Audio_.sfx('chime'); }
        else if (Game.coins() >= cost) { Game.addCoins(-cost); N.songs[id] = 1; N.song = id; Game.saveAll(); Audio_.sfx('chime'); G.toast('Got ' + n + '!', 2); }
        else { Audio_.sfx('bad'); G.toast('Not enough coins.', 2); }
      }
    });
    if (UI.back(ctx)) G.go(new FightNightScene());
  }
}
CROWDS.beach = [['beach', 8, 9], ['gull', 2, 8]];
