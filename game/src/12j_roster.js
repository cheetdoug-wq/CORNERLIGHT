// ---------------------------------------------------------------- NEW FIGHTERS + BIGGER SHOP (v1.30)
// Eight new people to fight (Quick Fight, Survival, Tournament), shop prices
// doubled, and a pile of new hats, face pieces and suits, all drawn in code.

// ---- the new roster
const NEW_CAST = {
  ziggy: { name: 'Ziggy Park', look: defaultLook({ name: 'Ziggy Park', nick: 'Firecracker', skin: 1, build: 'lean', face: 3, nose: 2, brow: 2, hair: 'afro', hairColor: 2, gloves: 'twotone', corner: 1, shortsCut: 0, shortsPat: 'check', waist: 'gold', robe: 'hoodie', victory: 'flex', style: 'pressure' }), voice: 540, wave: 'square' },
  vance: { name: 'Milo Vance', look: defaultLook({ name: 'Milo Vance', nick: 'Static', skin: 3, build: 'lanky', face: 2, nose: 0, brow: 2, hair: 'mohawk', hairColor: 7, gloves: 'stars', corner: 3, shortsCut: 1, shortsPat: 'chevron', waist: 'black', robe: 'satin', victory: 'sky', style: 'kicker' }), voice: 380 },
  tobi: { name: 'Tobi Ash', look: defaultLook({ name: 'Tobi Ash', nick: 'Smokestack', skin: 5, build: 'mid', face: 1, nose: 3, brow: 1, hair: 'buzz', hairColor: 0, facial: 'goatee', gloves: 'taped', corner: 4, shortsCut: 2, shortsPat: 'solid', waist: 'rope', robe: 'towel', victory: 'nod', style: 'pressure' }), voice: 210 },
  oona: { name: 'Oona Frost', look: defaultLook({ name: 'Oona Frost', nick: 'Cold Front', skin: 0, build: 'lanky', face: 2, nose: 2, brow: 3, hair: 'long', hairColor: 5, gloves: 'classic', corner: 5, shortsCut: 0, shortsPat: 'waves', waist: 'white', robe: 'satin', victory: 'bow', style: 'kicker' }), voice: 470 },
  rook: { name: 'Petra Rook', look: defaultLook({ name: 'Petra Rook', nick: 'The Wall', skin: 4, build: 'heavy', face: 1, nose: 1, brow: 1, hair: 'braids', hairColor: 1, gloves: 'twotone', corner: 2, shortsCut: 2, shortsPat: 'double', waist: 'black', robe: 'hoodie', victory: 'flex', style: 'grapple' }), voice: 300 },
  gull: { name: 'The Gull', look: defaultLook({ name: 'The Gull', nick: 'Masked Menace', skin: 2, build: 'mid', face: 0, nose: 0, brow: 1, hair: 'bald', hairColor: 0, gloves: 'gold', corner: 1, shortsCut: 0, shortsPat: 'stripe', waist: 'gold', robe: 'satin', victory: 'arms', style: 'grapple', funFace: 'luchador' }), voice: 260, wave: 'sawtooth' },
  bob: { name: 'Banana Bob', look: defaultLook({ name: 'Banana Bob', nick: 'Peel Out', skin: 2, build: 'heavy', face: 0, nose: 2, brow: 0, hair: 'crop', hairColor: 3, gloves: 'classic', corner: 0, shortsCut: 2, shortsPat: 'solid', waist: 'plain', robe: 'none', victory: 'bow', style: 'counter', funSuit: 'banana', funHat: 'chicken' }), voice: 600, wave: 'square' },
  mack: { name: 'Mack Stone', look: defaultLook({ name: 'Mack Stone', nick: 'The Mountain', skin: 6, build: 'heavy', face: 1, nose: 3, brow: 1, hair: 'bald', hairColor: 0, facial: 'beard', gloves: 'gold', corner: 4, shortsCut: 2, shortsPat: 'solid', waist: 'gold', robe: 'satin', victory: 'flex', style: 'pressure' }), voice: 120, wave: 'sawtooth' },
};
Object.assign(CAST, NEW_CAST);
Object.assign(PORTRAIT_EXTRA, {
  ziggy: { age: 0, collar: 'hoodie', c1: '#c23b3b', c2: '#ffe27a', bg: '#4a2020', freckles: true },
  vance: { age: 0, collar: 'robe', c1: '#5c3f8e', c2: '#5ae0ff', earring: '#5ae0ff', bg: '#1a1440' },
  tobi: { age: 1, collar: 'tank', c1: '#b5582b', c2: '#2b2c35', scar: true, bg: '#3a2a22' },
  oona: { age: 0, collar: 'robe', c1: '#e6dfcc', c2: '#5a9ad8', bg: '#1a3048' },
  rook: { age: 1, collar: 'hoodie', c1: '#2f7d4f', c2: '#e2d59c', bg: '#203828' },
  gull: { age: 1, collar: 'robe', c1: '#c22a2a', c2: '#f2c14e', bg: '#40141a' },
  bob: { age: 0, collar: 'tank', c1: '#f4d03f', c2: '#8a6a1a', bg: '#4a4010' },
  mack: { age: 2, collar: 'robe', c1: '#b5582b', c2: '#f2c14e', bg: '#2a1a10', smug: true },
});
Object.assign(RIVALS, {
  bob: { cast: 'bob', style: 'counter', habit: 'steady', stats: { str: 1, kick: 0, wres: 1, cardio: 1 }, venue: 'local', record: '3-9' },
  ziggy: { cast: 'ziggy', style: 'pressure', habit: 'answerBack', stats: { str: 1, kick: 1, wres: 0, cardio: 2 }, venue: 'gym', record: '5-3' },
  vance: { cast: 'vance', style: 'kicker', habit: 'jabKick', stats: { str: 1, kick: 3, wres: 1, cardio: 2 }, venue: 'terminal', record: '8-2' },
  tobi: { cast: 'tobi', style: 'pressure', habit: 'fenceCharge', stats: { str: 2, kick: 1, wres: 2, cardio: 2 }, venue: 'hometown', record: '10-4' },
  oona: { cast: 'oona', style: 'kicker', habit: 'tiredLunge', stats: { str: 2, kick: 3, wres: 1, cardio: 3 }, venue: 'tv', record: '12-1' },
  rook: { cast: 'rook', style: 'grapple', habit: 'guardShoot', stats: { str: 3, kick: 1, wres: 4, cardio: 2 }, venue: 'tv', record: '15-3' },
  gull: { cast: 'gull', style: 'grapple', habit: 'thirdJab', stats: { str: 3, kick: 2, wres: 4, cardio: 3 }, venue: 'title', record: '20-5' },
  mack: { cast: 'mack', style: 'pressure', habit: 'answerBack', stats: { str: 5, kick: 3, wres: 5, cardio: 4 }, venue: 'title', record: '30-0' },
});
const NEW_RIVALS = ['bob', 'ziggy', 'vance', 'tobi', 'oona', 'rook', 'gull', 'mack'];
QUICK_RIVALS.push(...NEW_RIVALS);
TOURNEY_POOL.push(...NEW_RIVALS);
// survival: slot them in by how tough they are
SURV_ORDER.splice(1, 0, 'bob', 'ziggy');
SURV_ORDER.splice(SURV_ORDER.indexOf('grady') + 1, 0, 'vance', 'tobi');
SURV_ORDER.splice(SURV_ORDER.indexOf('sora') + 1, 0, 'oona', 'rook');
SURV_ORDER.splice(SURV_ORDER.indexOf('moreno2') + 1, 0, 'gull');
SURV_ORDER.splice(SURV_ORDER.indexOf('bossBram'), 0, 'mack');
Object.assign(TAUNTS, {
  ziggy: ['Round two! I drank FOUR energy drinks.', 'I am so fast now. Watch. No, watch.'],
  vance: ['Bzzt. You feel that? That is me, coming back.', 'Kicked a fridge all week. The fridge lost.'],
  tobi: ['I just keep walking forward. You just keep walking back.', 'Smoke clears. I am still here.'],
  oona: ['You warmed up. I did not.', 'Winter always comes back.'],
  rook: ["Nobody gets past the wall twice.", 'I lifted the mat truck. Twice. For fun.'],
  gull: ['The mask stays on. Your lucky streak comes off.', 'SKREEE. That means rematch.'],
  bob: ['I got a new peel. Tougher.', 'Banana Bob never gives up. He just slips.'],
  mack: ['Thirty and one. That one bugs me.', 'Mountains do not move. They wait.'],
});
TROPHIES.push(['newblood', 'NEW BLOOD', 'Beat all 8 new fighters.']);
const _rosterRecord = Game.record;
Game.record = function (res, label) {
  _rosterRecord.call(this, res, label);
  const B = this.S.beaten || {};
  if (res.win && NEW_RIVALS.every(id => B[RIVALS[id].cast])) { this.trophy('newblood'); this.saveAll(); }
};

// ---- the shop: everything costs double, and there is a lot more of it
for (const cat of Object.keys(FUN)) for (const it of FUN[cat]) {
  if (it.coins) it.coins *= 2;
  if (it.cash) it.cash *= 2;
}
FUN.hat.push(
  { id: 'tophat', n: 'Top Hat', d: 'Classy. Tips itself after every knockdown.', coins: 300 },
  { id: 'bunny', n: 'Bunny Ears', d: 'Hop in, hop out. Mostly hop out.', coins: 350 },
  { id: 'shark', n: 'Shark Fin', d: 'Dun dun. Dun dun. Dun dun dun dun...', coins: 450 },
  { id: 'wizard', n: 'Wizard Hat', d: 'Casts one spell: fist.', coins: 600 },
  { id: 'fire', n: 'Head on Fire', d: 'You are on a heater. Literally.', cash: 1500 },
  { id: 'royal', n: 'Royal Crown', d: 'Real gold. Real jewels. Real heavy.', cash: 3000 },
);
FUN.face.push(
  { id: 'patch', n: 'Eye Patch', d: 'Arr. Depth perception not included.', coins: 200 },
  { id: 'whiskers', n: 'Cat Whiskers', d: 'Nine lives. Use them wisely.', coins: 250 },
  { id: 'goggles', n: 'Ski Goggles', d: 'Ready for the slopes. Or the cage.', coins: 400 },
  { id: 'wizbeard', n: 'Wizard Beard', d: 'Grew it in one night. Magic.', cash: 1200 },
);
FUN.suit.push(
  { id: 'ninja', n: 'Ninja Gi', d: 'You cannot see me. (They can.)', coins: 500 },
  { id: 'skeleton', n: 'Skeleton Suit', d: 'Spooky ribs. Bone-crushing.', coins: 650 },
  { id: 'robot', n: 'Robot Suit', d: 'BEEP. BOOP. KNOCKOUT.', coins: 900 },
  { id: 'astro', n: 'Astronaut', d: 'One small step for you, one giant punch.', cash: 2500 },
);

const _rosterSleeve = FunArt.sleeve;
FunArt.sleeve = function (look) {
  return ({ ninja: '#1a1a22', skeleton: '#1a1a22', robot: '#9aa0aa', astro: '#e8e8ec' })[look.funSuit] || _rosterSleeve.call(this, look);
};
const _rosterBack = FunArt.back;
FunArt.back = function (ctx, g) {
  _rosterBack.call(this, ctx, g);
  const { N, u, f, add, cap, B, look } = g;
  if (look.funSuit === 'astro') { // backpack
    const a = add(add(N, u, -2), f, -B.cw / 2 - 1.5), b = add(add(N, u, -12), f, -B.cw / 2 - 1.5);
    cap(a, b, 3.2, '#c8c8d0');
  }
};
const _rosterTorso = FunArt.torso;
FunArt.torso = function (ctx, g) {
  _rosterTorso.call(this, ctx, g);
  const { H, N, u, f, add, polyL, pix, tP, B, look } = g, s = look.funSuit, cw = B.cw, t = G.t;
  if (s === 'ninja') {
    polyL(tP, '#1a1a22');
    polyL([add(add(N, u, -.6), f, -1), add(add(N, u, -.6), f, 1.5), add(add(N, u, -9), f, cw / 2 - 1)], '#3a3a48', false);
  }
  if (s === 'skeleton') {
    polyL(tP, '#1a1a22');
    for (let k = 0; k < 4; k++) for (let x = -cw / 2 + 2; x < cw / 2 - 1; x += 1) pix(add(add(N, u, -4 - k * 3), f, x), '#e9e6df');
    for (let y = -2; y > -16; y -= 1) pix(add(add(N, u, y), f, 0), '#e9e6df');
    pix(add(add(H, u, 2), f, -1.5), '#e9e6df'); pix(add(add(H, u, 2), f, 1.5), '#e9e6df');
  }
  if (s === 'robot') {
    polyL(tP, '#9aa0aa');
    polyL([add(add(N, u, -4), f, -cw / 2 + 2.5), add(add(N, u, -4), f, cw / 2 - 2.5), add(add(N, u, -11), f, cw / 2 - 2.5), add(add(N, u, -11), f, -cw / 2 + 2.5)], '#3a3f4a', false);
    const on = Math.floor(t * 4) % 3;
    pix(add(add(N, u, -6), f, -2), on === 0 ? '#ff4a4a' : '#5a2020');
    pix(add(add(N, u, -6), f, 0), on === 1 ? '#7aff8a' : '#205a28');
    pix(add(add(N, u, -6), f, 2), on === 2 ? '#5ae0ff' : '#204a5a');
    for (let x = -2; x <= 2; x++) pix(add(add(N, u, -9), f, x), '#f2c14e');
  }
  if (s === 'astro') {
    polyL(tP, '#e8e8ec');
    pix(add(add(N, u, -5), f, cw / 2 - 2.5), '#2c5fae'); pix(add(add(N, u, -5), f, cw / 2 - 3.5), '#c23b3b'); pix(add(add(N, u, -6), f, cw / 2 - 2.5), '#f4efe1');
    for (let x = -1; x <= 1; x++) pix(add(add(N, u, -10), f, x), '#8a90a8');
  }
};
const _rosterWaist = FunArt.waist;
FunArt.waist = function (ctx, g) {
  _rosterWaist.call(this, ctx, g);
  const { H, u, f, add, polyL, look, B } = g, ww = B.ww;
  if (look.funSuit === 'ninja') {
    polyL([add(add(H, u, 3), f, -ww / 2 - 1), add(add(H, u, 3), f, ww / 2 + B.belly + 1), add(add(H, u, 1), f, ww / 2 + B.belly + 1), add(add(H, u, 1), f, -ww / 2 - 1)], '#c22a2a');
    polyL([add(add(H, u, 2), f, -ww / 2 - 1), add(add(H, u, 2), f, -ww / 2 - 4), add(add(H, u, -3), f, -ww / 2 - 5)], '#c22a2a', false);
  }
};
const _rosterHead = FunArt.head;
FunArt.head = function (ctx, look, hp, r, sc, L, col, polyH, pix, opt) {
  const t = G.t, h = look.funHat, fc = look.funFace, base = r * .45 + .5;
  const circ = (x, y, rr, c, o = true) => { const s = sc(hp(x, y)); if (o) Gfx.circle(ctx, s[0], s[1], L(rr) + 1, col(OUTL)); Gfx.circle(ctx, s[0], s[1], L(rr), col(c)); };
  const line = (x0, y0, x1, y1, c) => { const a = sc(hp(x0, y0)), b = sc(hp(x1, y1)); Gfx.line(ctx, a[0], a[1], b[0], b[1], col(c)); };
  // the ninja mask and the beard go under everything else
  if (look.funSuit === 'ninja' && (!fc || fc === 'none')) {
    const o = []; for (let k = 0; k <= 12; k++) { const a = -.45 + k * (Math.PI * 1.2) / 12; o.push([-.2 + Math.cos(a) * (r + .6), .5 + Math.sin(a) * (r + .6)]); } o.push([-.2, -.5]);
    polyH(o, '#1a1a22');
    polyH([[r * .2, 1.6], [r + .6, 1.6], [r + .6, .2], [r * .2, .2]], look.skinHex || SKIN[look.skin | 0], false);
    pix(r * .58, .9, '#1a1014');
  }
  if (fc === 'wizbeard') {
    polyH([[r * .1, -1.2], [r + 1, -1.4], [r * .8, -r - 3], [r * .3, -r - 6.5], [-r * .2, -r - 2.5], [-r * .4, -1]], '#f4f4f0');
    pix(r * .4, -r - 2, '#d8d8d0'); pix(r * .1, -r - 4, '#d8d8d0');
  }
  _rosterHead.apply(this, arguments);
  if (fc === 'patch') { circ(r * .58, .9, 1.4, '#14141c'); line(r * .58, 1.8, -r * .6, r * .9, '#14141c'); line(r * .58, 0, -r * .6, -r * .4, '#14141c'); }
  if (fc === 'whiskers') {
    pix(r + .6, -.6, '#ff8ab0');
    for (const dy of [-.8, -1.6]) { line(r * .9, -1.2, r + 3.2, dy + .2, '#14141c'); line(r * .6, -1.4, r * .2, dy - .8, '#14141c'); }
  }
  if (fc === 'goggles') {
    polyH([[-r * .9, 2.2], [r + .6, 2.2], [r + .6, -.2], [-r * .9, 0]], '#1a1a22');
    polyH([[r * .15, 1.9], [r + .4, 1.9], [r + .4, .1], [r * .15, .2]], '#ff8a2a', false);
    pix(r * .7, 1.4, '#ffe0a0');
  }
  if (look.funSuit === 'astro' && (!h || h === 'none')) { // glass bubble helmet
    const c = sc(hp(-.2, .6)), rr = L(r + 3.2);
    Gfx.circle(ctx, c[0], c[1], rr + 1, col('#c8c8d0'));
    Gfx.circle(ctx, c[0], c[1], rr, col('rgba(170,210,255,.18)'));
    pix(r * .6, r + 1.5, '#ffffff'); pix(r * .3, r + 2, '#ffffff');
    _rosterHead.call(this, ctx, Object.assign({}, look, { funHat: 'none' }), hp, r, sc, L, col, polyH, pix, opt); // face stays visible inside
  }
  if (!h || h === 'none') return;
  if (h === 'tophat') {
    polyH([[-r - 2.5, base], [r + 2.5, base], [r + 2.5, base + 1.2], [-r - 2.5, base + 1.2]], '#14141c');
    polyH([[-r * .85, base + 1], [r * .8, base + 1], [r * .8, r + 8], [-r * .85, r + 8]], '#1a1a22');
    polyH([[-r * .85, base + 1.2], [r * .8, base + 1.2], [r * .8, base + 2.6], [-r * .85, base + 2.6]], '#c22a2a', false);
  }
  if (h === 'bunny') {
    const w = Math.sin(t * 3) * .5;
    for (const sx of [-1, 1]) {
      const x = sx * r * .45;
      polyH([[x - 1.4, base + 1], [x + 1.4, base + 1], [x + 1.6 + w, r + 9], [x + w, r + 10], [x - 1.6 + w, r + 9]], '#f4f4f0');
      polyH([[x - .6, base + 2], [x + .6, base + 2], [x + .6 + w, r + 8], [x - .6 + w, r + 8]], '#ff9ac8', false);
    }
  }
  if (h === 'shark') {
    polyH([[-r * .7, base + .5], [r * .5, base + .5], [-r * .5, r + 7], [-r * .9, r + 7.5]], '#6a7a8a');
    polyH([[-r * .2, base + .5], [r * .5, base + .5], [-r * .3, r + 4]], '#9aaaba', false);
  }
  if (h === 'wizard') {
    polyH([[-r - 2.5, base], [r + 2.2, base + .3], [r + 2, base + 1.5], [-r - 2.5, base + 1.3]], '#3a1a6a');
    polyH([[-r * .85, base + 1.2], [r * .75, base + 1.4], [-r * 1.2, r + 9], [-r * 2, r + 8]], '#5a2a9a');
    pix(-.5, base + 3, '#ffe27a'); pix(-r * .6, base + 6, '#ffe27a'); pix(.4, base + 5.5, '#5ae0ff');
  }
  if (h === 'fire') {
    const fl = Math.floor(t * 10) % 2;
    polyH([[-r - .5, base - .5], [r + .3, base - .5], [r * .7, r + 4 + fl], [r * .2, r + 2], [-.3, r + 7 - fl], [-r * .4, r + 2.5], [-r * .9, r + 5 + fl]], '#e8402a');
    polyH([[-r * .6, base], [r * .3, base], [r * .1, r + 3.5 - fl], [-.3, r + 1.5], [-r * .5, r + 3 + fl]], '#ffb02a', false);
    pix(-.3, base + 1.5, '#ffe27a'); pix(-.3, base + 2.5, '#ffe27a');
  }
  if (h === 'royal') {
    polyH([[-r * .95, base], [r * .9, base + .3], [r + .2, r + 5], [r * .5, r + 2.4], [r * .2, r + 6], [-.2, r + 3], [-r * .5, r + 6], [-r * .6, r + 2.4], [-r - .3, r + 5]], '#f2c14e');
    polyH([[-r * .95, base], [r * .9, base + .3], [r * .9, base + 1.6], [-r * .95, base + 1.3]], '#c22a2a', false);
    pix(r * .2, r + 6.5, '#ffffff'); pix(-r * .5, r + 6.5, '#5ae0ff'); pix(-.2, base + 2.6, '#2a8aff');
    if (Math.sin(t * 4) > .7) pix(r * .6, r + 4, '#ffffff');
  }
};
