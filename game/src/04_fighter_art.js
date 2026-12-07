// ---------------------------------------------------------------------------
// Fighter art: layered pixel bodies posed with 2-bone IK (gloves stay on
// hands, feet stay planted). Everything is drawn from shapes, no images.
// ---------------------------------------------------------------------------
const SKIN = ['#f7d5b5', '#ecbd96', '#d9a273', '#bf845a', '#9c6440', '#7d4a2d', '#5f3722', '#432619'];
const HAIRC = ['#1e1a1c', '#4b2f22', '#8c3c22', '#d8b25b', '#9d9ca6', '#e9e6df', '#2e8c88', '#c9608f'];
const HAIRC_N = ['Ink', 'Walnut', 'Rust', 'Straw', 'Ash', 'Salt', 'Harbor Teal', 'Neon Rose'];
const CORNERS = [
  { n: 'Harbor Blue', a: '#2c5fae', b: '#f2c14e' }, { n: 'Signal Red', a: '#c23b3b', b: '#f4efe1' },
  { n: 'Kelp Green', a: '#2f7d4f', b: '#e2d59c' }, { n: 'Night Violet', a: '#5c3f8e', b: '#e8a33a' },
  { n: 'Rust & Iron', a: '#b5582b', b: '#2b2c35' }, { n: 'Bone White', a: '#e6dfcc', b: '#38405e' },
];
const OUTL = '#140c12';
const BUILDS = {
  lean:  { n: 'Lean',  size: .98, leg: 1, tor: 1, arm: 1, ww: 8, cw: 9.5, armR: 1.9, foreR: 1.7, thighR: 2.5, shinR: 2, belly: 0, neckR: 1.6 },
  mid:   { n: 'Middle', size: 1, leg: 1, tor: 1, arm: 1, ww: 9, cw: 11, armR: 2.3, foreR: 2, thighR: 2.9, shinR: 2.2, belly: 0, neckR: 1.9 },
  heavy: { n: 'Heavy', size: 1, leg: .95, tor: 1.03, arm: .98, ww: 11.5, cw: 13, armR: 2.8, foreR: 2.4, thighR: 3.5, shinR: 2.6, belly: 1.8, neckR: 2.4 },
  lanky: { n: 'Lanky', size: 1.07, leg: 1.1, tor: 1.04, arm: 1.12, ww: 8, cw: 9.5, armR: 1.9, foreR: 1.7, thighR: 2.4, shinR: 1.9, belly: 0, neckR: 1.6 },
};
const ITEMS = {
  build: Object.keys(BUILDS).map(k => ({ id: k, n: BUILDS[k].n })),
  face: [{ id: 0, n: 'Round' }, { id: 1, n: 'Square' }, { id: 2, n: 'Long' }, { id: 3, n: 'Heart' }],
  nose: [{ id: 0, n: 'Straight' }, { id: 1, n: 'Hooked' }, { id: 2, n: 'Button' }, { id: 3, n: 'Broken' }],
  brow: [{ id: 0, n: 'Soft' }, { id: 1, n: 'Heavy' }, { id: 2, n: 'Sharp' }, { id: 3, n: 'Arched' }],
  hair: [{ id: 'bald', n: 'Bald' }, { id: 'buzz', n: 'Buzz' }, { id: 'crop', n: 'Crop' }, { id: 'mohawk', n: 'Mohawk' }, { id: 'bun', n: 'Bun' }, { id: 'ponytail', n: 'Ponytail' }, { id: 'afro', n: 'Afro' }, { id: 'swept', n: 'Swept' }, { id: 'braids', n: 'Braids' }, { id: 'long', n: 'Long Tied' }],
  facial: [{ id: 'none', n: 'None' }, { id: 'stubble', n: 'Stubble' }, { id: 'mustache', n: 'Mustache' }, { id: 'beard', n: 'Beard' }, { id: 'goatee', n: 'Goatee' }],
  gloves: [{ id: 'classic', n: 'Classic' }, { id: 'twotone', n: 'Two-Tone' }, { id: 'taped', n: 'Taped Leather' }, { id: 'ferry', n: 'Rope Cuff', price: 30 }, { id: 'stars', n: 'Night Stars', price: 45 },
    { id: 'loaner', n: "Kit's Loaners", lock: 'kitGloves', how: 'Accept the spare gloves in Chapter 1.' }, { id: 'gold', n: 'Marlow Gold', lock: 'marlowGold', how: "Earn Ada Marlow's trust." }],
  shortsCut: [{ id: 0, n: 'Trunks' }, { id: 1, n: 'Classic' }, { id: 2, n: 'Board' }],
  shortsPat: [{ id: 'solid', n: 'Solid' }, { id: 'stripe', n: 'Side Stripe' }, { id: 'double', n: 'Twin Stripe' }, { id: 'check', n: 'Checker', price: 25 }, { id: 'waves', n: 'Harbor Waves', price: 35 }, { id: 'chevron', n: 'Chevron', lock: 'exhib1', how: 'Win an exhibition bout.' }],
  waist: [{ id: 'plain', n: 'Corner' }, { id: 'black', n: 'Black' }, { id: 'white', n: 'White' }, { id: 'gold', n: 'Gold', price: 30 }, { id: 'rope', n: 'Rope', lock: 'soapRope', how: 'Spend an evening with Soap.' }, { id: 'plate', n: 'Title Plate', lock: 'defenseSet', how: 'Finish Chapter 6.' }],
  robe: [{ id: 'none', n: 'Bare' }, { id: 'hoodie', n: 'Hoodie' }, { id: 'towel', n: 'Gym Towel' }, { id: 'satin', n: 'Satin Robe', price: 40 },
    { id: 'ferry', n: 'Ferry Club Jacket', lock: 'ferryJacket', how: 'Find it at Second Round Sports.' }, { id: 'slicker', n: 'Harbor Pilot Slicker', lock: 'slicker', how: 'Win an exhibition bout.' },
    { id: 'marlow', n: "Marlow '98 Satin", lock: 'marlowGold', how: "Earn Ada Marlow's trust." },
    { id: 'defense', n: 'Defense Night Satin', lock: 'defenseSet', how: 'Finish Chapter 6.' }, { id: 'turnout', n: 'Cannery Turnout Coat', lock: 'bucketSet', how: 'Finish Chapter 7.' }],
  victory: [{ id: 'arms', n: 'Arms Up' }, { id: 'sky', n: 'Point Skyward' }, { id: 'nod', n: 'Quiet Nod' }, { id: 'bow', n: 'Bow' }, { id: 'flex', n: 'Flex', price: 20 }],
};
const OUTFIT_SETS = [
  { id: 'ferryclub', n: 'Greyhaven Ferry Club', lock: 'ferryJacket', story: 'Navy jacket of the old ferry-crew fight club. One sleeve was torn off on a title night eleven years ago and sewn back on - crooked, in the wrong cream.', set: { robe: 'ferry', gloves: 'ferry', corner: 5, shortsPat: 'stripe', waist: 'rope' } },
  { id: 'pilot', n: 'Harbor Pilot', lock: 'slicker', story: 'Yellow storm slicker from the pilot boats. Soap says it was the only dry thing in the building the year the roof gave out.', set: { robe: 'slicker', corner: 0, shortsPat: 'waves', waist: 'black', gloves: 'classic' } },
  { id: 'defense', n: 'Defense Night', lock: 'defenseSet', story: "Black satin with a gold plate stitched over the heart. Soap sewed it the week before your first defense, out of the lining of a hotel curtain. He won't say which hotel.", set: { robe: 'defense', gloves: 'taped', corner: 3, shortsPat: 'solid', waist: 'plate' } },
  { id: 'bucket', n: 'Bucket Brigade', lock: 'bucketSet', story: "A real cannery fire-crew turnout coat. Dez Moreno wore it the night of the fire, carrying water. He handed it over after the rematch, still smelling a little like smoke.", set: { robe: 'turnout', gloves: 'classic', corner: 4, shortsPat: 'stripe', waist: 'black' } },
  { id: 'marlowgold', n: "Marlow '98", lock: 'marlowGold', story: "Ada's own satin colors from the year she opened the gym. She doesn't lend them. She gives them, once.", set: { robe: 'marlow', gloves: 'gold', corner: 2, shortsPat: 'double', waist: 'gold' } },
];

function defaultLook(over = {}) {
  return Object.assign({ name: 'Rookie', nick: 'Early Bird', skin: 3, build: 'mid', face: 0, nose: 0, brow: 0, hair: 'crop', hairColor: 0, facial: 'none', gloves: 'classic', shortsCut: 1, shortsPat: 'stripe', waist: 'plain', corner: 0, robe: 'hoodie', victory: 'arms', style: 'counter' }, over);
}

// ------------------------------------------------------------------ poses
// Local coords: origin on the ground under the hips, +x toward opponent, +y up.
const PK = ['hx', 'hy', 'lean', 'twist', 'tilt', 'gFx', 'gFy', 'gRx', 'gRy', 'fFx', 'fFy', 'fRx', 'fRy', 'aF', 'aR', 'elbowUp', 'kneeBack'];
function P(o, base) { const p = Object.assign({}, base || POSE.guard, o); return p; }
function lerpPose(a, b, t) { const o = {}; for (const k of PK) o[k] = (a[k] || 0) + ((b[k] || 0) - (a[k] || 0)) * t; return o; }
const POSE = {};
POSE.guard = { hx: 0, hy: 27, lean: .12, twist: .2, tilt: 0, gFx: 11, gFy: 47, gRx: 7, gRy: 45, fFx: 9.5, fFy: 0, fRx: -9.5, fRy: 0, aF: 0, aR: 0, elbowUp: 0, kneeBack: 0 };
Object.assign(POSE, {
  stand: P({ hy: 28.5, lean: .02, twist: .3, gFx: 5, gFy: 31, gRx: -1, gRy: 31, fFx: 4, fRx: -4 }),
  jab: P({ hx: 2, lean: .2, twist: .05, gFx: 28, gFy: 49, gRx: 7, gRy: 46, tilt: -.05 }),
  heavyWind: P({ hx: -2.5, hy: 26, lean: -.04, twist: .05, gFx: 11, gFy: 49, gRx: 1, gRy: 44 }),
  heavy: P({ hx: 4.5, hy: 25.5, lean: .34, twist: 1, gFx: 8, gFy: 46, gRx: 30, gRy: 49, fRx: -7.5, aR: .5, tilt: -.1 }),
  kickChamber: P({ hx: -1, hy: 28, lean: -.08, fFx: 12, fFy: 13, aF: .6, gFx: 10, gFy: 49 }),
  kick: P({ hx: -1.5, hy: 29, lean: -.24, fFx: 31, fFy: 23, aF: .25, gFx: 9, gFy: 50, gRx: 2, gRy: 44 }),
  rkWind: P({ hx: 0, hy: 28, lean: -.05, twist: .6, fRx: -6, fRy: 3, gFx: 10, gFy: 50 }),
  rKick: P({ hx: 1, hy: 29.5, lean: -.4, twist: 1, fFx: 3, fFy: 0, fRx: 31, fRy: 37, aR: 1.3, gFx: 7, gFy: 52, gRx: -3, gRy: 44 }),
  block: P({ hx: -1, hy: 25.5, lean: .06, twist: .1, tilt: .25, gFx: 9, gFy: 53, gRx: 8, gRy: 51 }),
  parry: P({ hx: -2, hy: 25, lean: -.05, twist: .25, tilt: .1, gFx: 15, gFy: 55, gRx: 8, gRy: 50 }),
  shoot: P({ hx: 9, hy: 17, lean: 1.0, twist: .4, gFx: 28, gFy: 20, gRx: 24, gRy: 17, fFx: 15, fRx: -13, tilt: -.6 }),
  clinch: P({ hx: 3, hy: 25, lean: .35, twist: .5, gFx: 19, gFy: 47, gRx: 18, gRy: 44 }),
  recoil: P({ hx: -3, hy: 27, lean: -.28, tilt: -.45, gFx: 12, gFy: 42, gRx: 2, gRy: 40 }),
  bodyHit: P({ hx: -2, hy: 24, lean: .45, tilt: .2, gFx: 10, gFy: 38, gRx: 5, gRy: 36 }),
  tired: P({ hx: 0, hy: 25.5, lean: .3, twist: .25, tilt: .15, gFx: 13, gFy: 38, gRx: 8, gRy: 36 }),
  down: P({ hx: -12, hy: 4, lean: -1.5, twist: .3, tilt: -.15, gFx: -18, gFy: 11, gRx: -6, gRy: 9, fFx: 9, fFy: 0, fRx: 3, fRy: 4, aF: -.3, aR: -.6 }),
  sitUp: P({ hx: -8, hy: 5, lean: -.35, twist: .3, tilt: .1, gFx: -2, gFy: 12, gRx: -14, gRy: 2, fFx: 9, fFy: 0, fRx: 2, fRy: 0 }),
  kneel: P({ hx: -2, hy: 13, lean: .25, twist: .2, gFx: 8, gFy: 22, gRx: 4, gRy: 30, fFx: 9, fFy: 0, fRx: -13, fRy: 2, aR: -1.3 }),
  win_arms: P({ hy: 28.5, lean: -.08, twist: .4, gFx: 9, gFy: 73, gRx: 0, gRy: 72, fFx: 6, fRx: -6, tilt: .25 }),
  win_sky: P({ hy: 28.5, lean: -.04, twist: .4, gFx: 10, gFy: 75, gRx: 3, gRy: 38, fFx: 6, fRx: -6, tilt: .3 }),
  win_nod: P({ hy: 28.5, lean: 0, twist: .3, gFx: 4, gFy: 30, gRx: -2, gRy: 30, fFx: 4, fRx: -4, tilt: -.35 }),
  win_bow: P({ hy: 28, lean: .65, twist: .3, gFx: 6, gFy: 31, gRx: 2, gRy: 30, fFx: 4, fRx: -4, tilt: -.2 }),
  win_flex: P({ hy: 27.5, lean: -.02, twist: .6, gFx: 9, gFy: 58, gRx: -6, gRy: 57, fFx: 7, fRx: -7, elbowUp: 1, tilt: .15 }),
  tug: P({ hy: 28, lean: .05, twist: .3, gFx: 6, gFy: 29.5, gRx: -4, gRy: 29.5, fFx: 6, fRx: -6 }),
  wave: P({ hy: 28.5, lean: 0, twist: .4, gFx: 10, gFy: 64, gRx: -1, gRy: 31, fFx: 4, fRx: -4, tilt: .1 }),
  sit: P({ hx: -2, hy: 15, lean: .08, twist: .3, gFx: 7, gFy: 23, gRx: 2, gRy: 22, fFx: 10, fFy: 0, fRx: 7, fRy: 0 }),
  // ground game (top / bottom)
  gTop: P({ hx: 0, hy: 12, lean: .55, twist: .4, tilt: -.3, gFx: 17, gFy: 13, gRx: 14, gRy: 11, fFx: 8, fFy: 0, fRx: -12, fRy: 2, aR: -1.3 }),
  gTopPunch: P({ hx: 2, hy: 14, lean: .45, twist: .9, tilt: -.4, gFx: 15, gFy: 16, gRx: 20, gRy: 6, fFx: 8, fFy: 0, fRx: -12, fRy: 2, aR: -1.3 }),
  gMount: P({ hx: 0, hy: 10, lean: .2, twist: .4, tilt: -.4, gFx: 10, gFy: 20, gRx: 6, gRy: 18, fFx: 9, fFy: 0, fRx: -9, fRy: 0, aF: -1.2, aR: -1.2, kneeBack: 1 }),
  gBottom: P({ hx: -12, hy: 4, lean: -1.5, twist: .3, tilt: .3, gFx: -4, gFy: 16, gRx: -8, gRy: 14, fFx: 10, fFy: 8, fRx: 6, fRy: 2, aF: .2 }),
  gBottomPush: P({ hx: -14, hy: 4, lean: -1.4, twist: .3, tilt: .3, gFx: -4, gFy: 18, gRx: -8, gRy: 14, fFx: 18, fFy: 9, fRx: 7, fRy: 3, aF: 1.2 }),
  // directional moves + their hit reactions
  upWind: P({ hx: 1, hy: 24.5, lean: .3, twist: .5, tilt: .15, gFx: 12, gFy: 48, gRx: 9, gRy: 33 }),
  elbowWind: P({ hx: -1, hy: 26, lean: .05, twist: .2, tilt: .05, gFx: 11, gFy: 50, gRx: 4, gRy: 54, elbowUp: 1, fRx: -6, fRy: 4 }),
  elbow: P({ hx: 4, hy: 25.5, lean: .3, twist: 1, tilt: -.1, gFx: 9, gFy: 47, gRx: 12, gRy: 55, elbowUp: 1, fRx: 4, fRy: 6, aR: -1.2 }),
  uppercut: P({ hx: 3.5, hy: 28.5, lean: .05, twist: .9, tilt: -.25, gFx: 9, gFy: 48, gRx: 19, gRy: 61, fRx: -7, aR: .3 }),
  bodyWind: P({ hx: -1, hy: 24, lean: .22, twist: .3, gFx: 10, gFy: 46, gRx: 6, gRy: 44 }),
  bodyShot: P({ hx: 4, hy: 22.5, lean: .55, twist: .3, tilt: .1, gFx: 29, gFy: 37, gRx: 8, gRy: 47, fRx: -11 }),
  legWind: P({ hx: -.5, hy: 27, lean: -.04, twist: .6, fRx: -8, fRy: 2, gFx: 11, gFy: 49 }),
  legKick: P({ hx: 1.5, hy: 28, lean: -.2, twist: 1, fFx: 4, fRx: 27, fRy: 9, aR: .4, gFx: 10, gFy: 51, gRx: -2, gRy: 44 }),
  spinWind: P({ hx: -2, hy: 27.5, lean: .15, twist: 1, tilt: -.1, fRx: -2, fRy: 4, fFx: 8, gFx: 6, gFy: 48, gRx: 2, gRy: 46 }),
  spinKick: P({ hx: -2, hy: 30, lean: -.55, twist: 1, fFx: 2, fFy: 0, fRx: 32, fRy: 46, aR: 1.4, gFx: 4, gFy: 50, gRx: -6, gRy: 40, tilt: .1 }),
  snapBack: P({ hx: -4, hy: 27.5, lean: -.38, tilt: -.7, gFx: 10, gFy: 44, gRx: 0, gRy: 42 }),
  // signature finishers + stagger reactions
  catchLeg: P({ hx: 1, hy: 26.5, lean: .12, twist: .4, gFx: 19, gFy: 29, gRx: 16, gRy: 25, tilt: .05 }),
  caughtLeg: P({ hx: -2, hy: 29, lean: -.3, twist: .2, fFx: 20, fFy: 26, fRx: -4, fRy: 0, aF: .2, gFx: 8, gFy: 58, gRx: -6, gRy: 55, tilt: -.1 }),
  hopBalance: P({ hx: -3, hy: 29.5, lean: -.4, twist: .2, fFx: 20, fFy: 27, fRx: -3, fRy: 0, aF: .2, gFx: 15, gFy: 64, gRx: -13, gRy: 61, tilt: -.2 }),
  slamLift: P({ hx: -3, hy: 28, lean: -.35, twist: .5, gFx: 14, gFy: 62, gRx: 10, gRy: 60, tilt: .2 }),
  // ground elbows from the top: cock the arm high, then drop the point of the elbow straight down
  gElbowCock: P({ hx: 0, hy: 15, lean: .4, twist: .7, tilt: -.25, gFx: 12, gFy: 44, gRx: 8, gRy: 46, elbowUp: 1, fFx: 8, fFy: 0, fRx: -12, fRy: 2, aR: -1.3 }),
  gElbowDrop: P({ hx: 2, hy: 12, lean: .9, twist: .7, tilt: -.5, gFx: 20, gFy: 27, gRx: 22, gRy: 25, elbowUp: 0, fFx: 8, fFy: 0, fRx: -12, fRy: 2, aR: -1.3 }),
  gElbowUp: P({ hx: 2, hy: 14, lean: .35, twist: .8, tilt: -.2, gFx: 15, gFy: 16, gRx: 6, gRy: 36, elbowUp: 1, fFx: 8, fFy: 0, fRx: -12, fRy: 2, aR: -1.3 }),
  gElbow: P({ hx: 4, hy: 12, lean: .75, twist: .9, tilt: -.45, gFx: 15, gFy: 14, gRx: 13, gRy: 12, elbowUp: 1, fFx: 8, fFy: 0, fRx: -12, fRy: 2, aR: -1.3 }),
  fenceLean: P({ hx: -4, hy: 26, lean: -.32, tilt: -.25, twist: .4, gFx: -5, gFy: 46, gRx: -10, gRy: 42, fFx: 11, fRx: -6 }),
  legHit: P({ hx: -1, hy: 25.5, lean: .15, tilt: .1, fFx: 7, fFy: 3, aF: .5, gFx: 11, gFy: 44, gRx: 6, gRy: 42 }),
});

function walkPose(base, phase, amt, t) {
  const p = Object.assign({}, base);
  const s = Math.sin(phase * Math.PI * 2), c = Math.cos(phase * Math.PI * 2);
  p.fFx += s * 3 * amt; p.fFy = Math.max(0, c) * 2.2 * amt;
  p.fRx += s * 3 * amt; p.fRy = Math.max(0, -c) * 2.2 * amt;
  p.hx += s * 1.2 * amt; p.hy += Math.abs(c) * .6 * amt;
  return p;
}

// ------------------------------------------------------------------ geometry
function ik(ax, ay, tx, ty, l1, l2, dirPick) {
  let dx = tx - ax, dy = ty - ay, d = Math.hypot(dx, dy);
  const maxD = (l1 + l2) * .999, minD = Math.abs(l1 - l2) + .01;
  if (d > maxD) { tx = ax + dx / d * maxD; ty = ay + dy / d * maxD; dx = tx - ax; dy = ty - ay; d = maxD; }
  if (d < minD) d = minD;
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const mx = ax + dx * a / d, my = ay + dy * a / d;
  const j1 = [mx + -dy / d * h, my + dx / d * h], j2 = [mx - -dy / d * h, my - dx / d * h];
  return { j: dirPick(j1, j2) ? j1 : j2, e: [tx, ty] };
}

const GLOVES = {
  classic: (c) => ({ m: c.a, cuff: '#f4efe1', k: shade(c.a, .25) }),
  twotone: (c) => ({ m: c.a, cuff: c.b, k: c.b }),
  taped: () => ({ m: '#5a3a28', cuff: '#e9e3d4', k: '#7a5236', tape: true }),
  stars: () => ({ m: '#1c2140', cuff: '#f2c14e', k: '#2c3366', star: true }),
  loaner: () => ({ m: '#a1443a', cuff: '#8f8a80', k: '#d8d0c0', patch: true }),
  gold: () => ({ m: '#22180e', cuff: '#e8b923', k: '#e8b923' }),
  ferry: () => ({ m: '#1f3355', cuff: '#c9a56b', k: '#2d4a77' }),
  hands: () => null,
};
const FACE = [
  { cr: 1, jd: 0, cf: 0, jw: 0 }, { cr: .97, jd: .4, cf: .3, jw: 1.2 }, { cr: .93, jd: 1.6, cf: .2, jw: 0 }, { cr: 1.02, jd: .6, cf: -.5, jw: -.6 },
];

// Main renderer -------------------------------------------------------------
// Joint positions for a look + pose, in local units scaled by build size (x toward the opponent, y up).
// Mirrors the maths in drawFighter so finishers can aim a glove, elbow or foot at a real head.
function fighterJoints(look, p) {
  const B = BUILDS[look.build] || BUILDS.mid, z = B.size;
  const thigh = 15 * B.leg, shin = 15 * B.leg, torso = 19 * B.tor, ua = 10 * B.arm, fa = 9.6 * B.arm, hr = 5.5;
  const u = [Math.sin(p.lean), Math.cos(p.lean)], f = [Math.cos(p.lean), -Math.sin(p.lean)];
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
  const H = [p.hx, p.hy], N = add(H, u, torso), Sh = add(N, u, -2.2), tw = p.twist || 0;
  const shN = add(Sh, f, .8 + tw * 1.4), shF = add(Sh, f, -2.2 + tw * 4.2);
  const ha = p.lean + (p.tilt || 0), hu = [Math.sin(ha), Math.cos(ha)];
  const C = add(add(N, u, 2.2), hu, hr * .85);
  const pickElbow = (a, b) => p.elbowUp > .5 ? (a[1] > b[1]) : (a[1] < b[1]);
  const armN = ik(shN[0], shN[1], p.gFx, p.gFy, ua, fa, pickElbow), armF = ik(shF[0], shF[1], p.gRx, p.gRy, ua, fa, pickElbow);
  const hipN = add(H, f, .6), hipF = add(H, f, -.6);
  const pickKnee = back => (a, b) => back ? (a[0] < b[0]) : (a[0] > b[0]);
  const legN = ik(hipN[0], hipN[1], p.fFx, p.fFy + 2, thigh, shin, pickKnee(p.kneeBack > .5)), legF = ik(hipF[0], hipF[1], p.fRx, p.fRy + 2, thigh, shin, pickKnee(p.kneeBack > .5));
  const S = v => [v[0] * z, v[1] * z];
  return { z, head: S(C), body: S(add(H, u, torso * .55)), shN: S(shN), shF: S(shF), hipN: S(hipN), hipF: S(hipF), gloveN: S(armN.e), gloveF: S(armF.e), elbowN: S(armN.j), elbowF: S(armF.j), footN: S(legN.e), footF: S(legF.e), armLen: (ua + fa) * z, legLen: (thigh + shin) * z };
}

function drawFighter(ctx, look, pose, X, Y, facing, opt = {}) {
  if (look.funSuit === 'gold' && !look.skinHex) look = Object.assign({}, look, { skinHex: '#d8a020', hairHex: '#f2c14e' });
  const B = BUILDS[look.build] || BUILDS.mid;
  const S = (opt.scale || 1), sz = B.size;
  const corner = CORNERS[look.corner || 0] || CORNERS[0];
  const skin = look.skinHex || SKIN[look.skin | 0];
  const sD = shade(skin, -.22), sDD = shade(skin, -.4), sH = shade(skin, .14);
  const hc = look.hairHex || HAIRC[look.hairColor | 0];
  const flash = opt.flash;
  const col = c => flash ? '#ffffff' : c;
  const M = (x, y) => [X + facing * x * sz * S, Y - y * sz * S];
  const L = (v) => v * sz * S; // length to screen
  const p = pose;
  const thigh = 15 * B.leg, shin = 15 * B.leg, torso = 19 * B.tor, ua = 10 * B.arm, fa = 9.6 * B.arm, hr = 5.5;
  const lean = p.lean, u = [Math.sin(lean), Math.cos(lean)], f = [Math.cos(lean), -Math.sin(lean)];
  const H = [p.hx, p.hy];
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
  const N = add(H, u, torso);
  const Sh = add(N, u, -2.2);
  const tw = p.twist || 0;
  const shN = add(Sh, f, .8 + tw * 1.4), shF = add(Sh, f, -2.2 + tw * 4.2);
  const ha = lean + (p.tilt || 0), hu = [Math.sin(ha), Math.cos(ha)], hf = [Math.cos(ha), -Math.sin(ha)];
  const C = add(add(N, u, 2.2), hu, hr * .85);
  const clothed = !!look.clothes;
  // ---- IK
  const pickElbow = (a, b) => p.elbowUp > .5 ? (a[1] > b[1]) : (a[1] < b[1]);
  const armN = ik(shN[0], shN[1], p.gFx, p.gFy, ua, fa, pickElbow);
  const armF = ik(shF[0], shF[1], p.gRx, p.gRy, ua, fa, pickElbow);
  const hipN = add(H, f, .6), hipF = add(H, f, -.6);
  const pickKnee = back => (a, b) => back ? (a[0] < b[0]) : (a[0] > b[0]);
  const legN = ik(hipN[0], hipN[1], p.fFx, p.fFy + 2, thigh, shin, pickKnee(p.kneeBack > .5));
  const legF = ik(hipF[0], hipF[1], p.fRx, p.fRy + 2, thigh, shin, pickKnee(p.kneeBack > .5));
  const sc = (pt) => M(pt[0], pt[1]);
  const cap = (a, b, r, c, oc = OUTL) => { const A = sc(a), Bp = sc(b); Gfx.capsule(ctx, A[0], A[1], Bp[0], Bp[1], L(r) + 1, col(oc)); Gfx.capsule(ctx, A[0], A[1], Bp[0], Bp[1], L(r), col(c)); };
  const polyL = (pts, c, outline = true) => { const sp = pts.map(sc); if (outline) Gfx.outlinePoly(ctx, sp, col(OUTL)); Gfx.poly(ctx, sp, col(c)); };
  const circ = (pt, r, c, outline = true) => { const s = sc(pt); if (outline) Gfx.circle(ctx, s[0], s[1], L(r) + 1, col(OUTL)); Gfx.circle(ctx, s[0], s[1], L(r), col(c)); };
  const pix = (pt, c) => { const s = sc(pt); Gfx.px(ctx, s[0], s[1], col(c)); };

  // ---- shadow
  if (opt.shadow !== false) {
    ctx.globalAlpha = .35; ctx.fillStyle = '#000';
    const g = M((p.fFx + p.fRx) / 2, 0), w = L(Math.abs(p.fFx - p.fRx) + 14);
    ctx.fillRect(Math.round(g[0] - w / 2), Math.round(Y), Math.round(w), 2); ctx.fillRect(Math.round(g[0] - w / 2 + 2), Math.round(Y) + 2, Math.round(w - 4), 1);
    ctx.globalAlpha = 1;
  }
  const FX = (look.funSuit && look.funSuit !== 'none') ? { H, N, u, f, C, hu, hf, hr, B, tw, torso, add, sc, L, polyL, cap, circ, pix, col, look, facing } : null;
  if (FX) FunArt.back(ctx, FX);
  const C_ = look.clothes || {};
  const pantsC = C_.pants, shoeC = C_.shoes || '#2a2228';
  // ---- legs
  const drawLeg = (hip, leg, foot, ang, near) => {
    const tc = pantsC ? (near ? pantsC : shade(pantsC, -.2)) : (near ? skin : sD);
    cap(hip, leg.j, B.thighR, tc);
    cap(leg.j, leg.e, B.shinR, pantsC ? tc : (near ? skin : sD));
    // foot
    const a = leg.e, ca = Math.cos(ang), sa = Math.sin(ang);
    const R = (x, y) => [a[0] + x * ca - y * sa, a[1] + x * sa + y * ca];
    polyL([R(-1.8, .8), R(1.4, 1), R(5.2, -1.2), R(5.2, -2.2), R(-1.8, -2.2)], C_.shoes ? (near ? shoeC : shade(shoeC, -.2)) : (near ? skin : sD));
    if (!C_.shoes && near) pix(R(4, -1.2), sH);
  };
  // ---- arms
  const gl = clothed ? null : (GLOVES[look.gloves] || GLOVES.classic)(corner);
  const drawArm = (sh, arm, near) => {
    const armC = C_.sleeve || (C_.jacket) || FunArt.sleeve(look);
    const ac = armC ? (near ? armC : shade(armC, -.2)) : (near ? skin : sD);
    cap(sh, arm.j, B.armR, ac);
    if (!armC && near) { const a = sc(sh), b = sc(arm.j); Gfx.line(ctx, a[0], a[1] - 1, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 1, col(sH)); }
    cap(arm.j, arm.e, B.foreR, C_.longSleeve ? ac : (near ? skin : sD));
    // glove/hand
    const dx = arm.e[0] - arm.j[0], dy = arm.e[1] - arm.j[1], dl = Math.hypot(dx, dy) || 1;
    const gpos = [arm.e[0] + dx / dl * 1.2, arm.e[1] + dy / dl * 1.2];
    if (gl) {
      const cuffP = [arm.e[0] - dx / dl * 1.4, arm.e[1] - dy / dl * 1.4];
      cap(cuffP, arm.e, 1.9, near ? gl.cuff : shade(gl.cuff, -.25));
      circ(gpos, 2.9, near ? gl.m : shade(gl.m, -.25));
      const kn = sc([gpos[0] + dx / dl * 1.6, gpos[1] + dy / dl * 1.6 + .8]);
      Gfx.px(ctx, kn[0], kn[1], col(near ? gl.k : shade(gl.k, -.25)));
      if (gl.star && near) { const s2 = sc(gpos); Gfx.px(ctx, s2[0], s2[1] - 1, col('#f2c14e')); }
      if (gl.patch && near) { const s2 = sc(gpos); ctx.fillStyle = col(gl.k); ctx.fillRect(Math.round(s2[0]) - 1, Math.round(s2[1]), 2, 1); }
      if (gl.tape && near) { const s2 = sc(cuffP); Gfx.px(ctx, s2[0], s2[1], col('#9b9384')); }
      if (near) { const hl = sc([gpos[0] - .8, gpos[1] + 1.4]); Gfx.px(ctx, hl[0], hl[1], col(shade(gl.m, .35))); }
    } else {
      circ(gpos, 1.6, near ? skin : sD);
    }
  };
  // order: far leg, far arm, torso, near leg, shorts, neck/head, near arm
  drawLeg(hipF, legF, null, p.aR || 0, false);
  if (!opt.robeOnly) drawArm(shF, armF, false);
  // ---- torso
  const ww = B.ww, cw = B.cw;
  const tP = [add(H, f, -ww / 2), add(add(H, u, torso * .55), f, -ww / 2 - .6), add(add(N, u, -.5), f, -cw / 2), add(add(N, u, -.2), f, cw / 2 - 1.5), add(add(N, u, -4.5), f, cw / 2 + tw * 1.2 + .3), add(add(H, u, 6), f, ww / 2 + B.belly), add(H, f, ww / 2)];
  const torsoC = C_.shirt || skin;
  polyL(tP, torsoC);
  if (!C_.shirt) {
    // muscle shading: back shadow, pec line, abs
    const bs = [add(add(H, u, 2), f, -ww / 2 + .6), add(add(N, u, -2), f, -cw / 2 + .8)].map(sc);
    Gfx.line(ctx, bs[0][0], bs[0][1], bs[1][0], bs[1][1], col(sD));
    const pc = [add(add(N, u, -6.5), f, cw / 2 - 3.5 + tw), add(add(N, u, -6), f, cw / 2 + tw * 1.2 - .5)].map(sc);
    Gfx.line(ctx, pc[0][0], pc[0][1], pc[1][0], pc[1][1], col(sDD));
    for (let i = 0; i < 2; i++) pix(add(add(H, u, 6 + i * 3.2), f, ww / 2 - 1.5 + tw * .5), sD);
    pix(add(add(N, u, -3), f, cw / 2 - 1), sH);
    if (opt.sweat) { pix(add(add(N, u, -3 - (G.t * 7 % 6)), f, cw / 2 - 2), '#cfe8ff'); }
    if (look.top) { // sports top
      const band = [add(add(N, u, -1.2), f, -cw / 2 + .2), add(add(N, u, -1.2), f, cw / 2 - 1.6), tP[4], add(add(N, u, -9.5), f, cw / 2 + tw * 1.2 + .2), add(add(N, u, -9.5), f, -cw / 2 - .4)];
      polyL(band, look.top);
      const e = [add(add(N, u, -9.5), f, -cw / 2 - .4), add(add(N, u, -9.5), f, cw / 2 + tw * 1.2 + .2)].map(sc);
      Gfx.line(ctx, e[0][0], e[0][1], e[1][0], e[1][1], col(look.topTrim || shade(look.top, .35)));
    }
  } else {
    if (C_.jacket) { // open jacket panels
      polyL([tP[0], tP[1], tP[2], add(add(N, u, -1), f, 0), add(H, f, -1)], C_.jacket);
      polyL([add(add(N, u, -1), f, 1), tP[3], tP[4], tP[5], tP[6], add(H, f, 2)], C_.jacket);
      if (C_.trim) { const a = sc(add(add(N, u, -1), f, 1)), b = sc(add(H, f, 2)); Gfx.line(ctx, a[0], a[1], b[0], b[1], col(C_.trim)); }
    }
    if (C_.apron) polyL([add(add(H, u, 9), f, -1), add(add(H, u, 9), f, ww / 2 + B.belly + .5), add(add(H, u, -9), f, ww / 2 + 1), add(add(H, u, -9), f, -2)], C_.apron);
    if (C_.tie) { const a = sc(add(add(N, u, -1), f, cw / 2 - .5)), b = sc(add(add(N, u, -9), f, cw / 2 + .2)); Gfx.line(ctx, a[0], a[1], b[0], b[1], col(C_.tie)); }
  }
  if (FX) { FX.tP = tP; FunArt.torso(ctx, FX); }
  drawLeg(hipN, legN, null, p.aF || 0, true);
  // ---- shorts / pants top
  if (!pantsC) drawShorts(ctx, look, corner, H, u, f, legN, legF, hipN, hipF, B, tw, M, sc, col, X, Y, facing, sz * S);
  else polyL([add(add(H, u, 3), f, -ww / 2 - .3), add(add(H, u, 3), f, ww / 2 + B.belly * .6 + .3), add(add(H, u, -3), f, ww / 2 + 1), add(add(H, u, -3), f, -ww / 2 - 1)], C_.belt || shade(pantsC, -.25));
  if (FX) FunArt.waist(ctx, FX);
  // ---- neck & head
  cap(add(N, u, -1.5), add(N, u, 2.6), B.neckR, sD);
  drawHead(ctx, look, C, hu, hf, hr, sc, L, col, skin, sD, sDD, sH, hc, opt);
  // ---- near arm
  if (!opt.robeOnly) drawArm(shN, armN, true);
  // ---- robe / jacket overlay for walkouts
  const robe = opt.robe ? (opt.robe === true ? look.robe : opt.robe) : null;
  if (robe && robe !== 'none') drawRobe(ctx, robe, look, corner, { H, N, u, f, C, hu, hf, hr, armN, armF, shN, shF, B, torso }, sc, L, polyL, cap, col, opt);
  if (opt.headgear) {
    const hg = opt.headgear;
    const arc = [];
    for (let a = -.2; a <= Math.PI * 1.15; a += .25) arc.push([C[0] + (Math.cos(a) * hf[0] + Math.sin(a) * hu[0]) * (hr + .9), C[1] + (Math.cos(a) * hf[1] + Math.sin(a) * hu[1]) * (hr + .9)]);
    for (let a = Math.PI * 1.15; a >= -.2; a -= .25) arc.push([C[0] + (Math.cos(a) * hf[0] + Math.sin(a) * hu[0]) * (hr - 1.2), C[1] + (Math.cos(a) * hf[1] + Math.sin(a) * hu[1]) * (hr - 1.2)]);
    polyL(arc, hg);
  }
  return { head: sc(C), gloveN: sc(armN.e), gloveF: sc(armF.e), hip: sc(H), footN: sc(legN.e), footF: sc(legF.e) };
}

function drawShorts(ctx, look, corner, H, u, f, legN, legF, hipN, hipF, B, tw, M, sc, col, X, Y, facing, scale) {
  const cut = [.36, .56, .82][look.shortsCut | 0];
  const A = corner.a, Bc = corner.b;
  const pat = look.shortsPat || 'solid';
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
  const legQuad = (hip, leg) => {
    const k = leg.j, dx = k[0] - hip[0], dy = k[1] - hip[1], d = Math.hypot(dx, dy) || 1, px = -dy / d, py = dx / d;
    const w = B.thighR + 1.3, cx = hip[0] + dx * cut, cy = hip[1] + dy * cut;
    return { pts: [[hip[0] + px * w, hip[1] + py * w], [cx + px * (w + .3), cy + py * (w + .3)], [cx - px * (w + .3), cy - py * (w + .3)], [hip[0] - px * w, hip[1] - py * w]], hip, c: [cx, cy], px, py, w };
  };
  const qF = legQuad(hipF, legF), qN = legQuad(hipN, legN);
  const waist = [add(add(H, u, 3), f, -B.ww / 2 - .4), add(add(H, u, 3), f, B.ww / 2 + B.belly * .6 + .4), add(add(H, u, -2.5), f, B.ww / 2 + 1), add(add(H, u, -2.5), f, -B.ww / 2 - 1)];
  const outlineAll = shapes => shapes.forEach(s => Gfx.outlinePoly(ctx, s.map(sc), col(OUTL)));
  outlineAll([qF.pts, waist, qN.pts]);
  // inverse map for patterns so they move with the fighter
  const inv = (x, y) => [(x - X) * facing / scale, (Y - y) / scale];
  const patFill = (pts, base, dark) => {
    const sp = pts.map(sc);
    if (pat === 'check' || pat === 'waves' || pat === 'chevron') {
      // per-pixel pattern using local coordinates
      let minY = 1e9, maxY = -1e9; for (const q of sp) { minY = Math.min(minY, q[1]); maxY = Math.max(maxY, q[1]); }
      const xs = [];
      for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
        xs.length = 0; const sy = y + .5;
        for (let i = 0; i < sp.length; i++) { const a = sp[i], b = sp[(i + 1) % sp.length]; if ((a[1] <= sy && b[1] > sy) || (b[1] <= sy && a[1] > sy)) xs.push(a[0] + (sy - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
        xs.sort((p, q) => p - q);
        for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) {
          const l = inv(x + .5, y + .5), lx = Math.floor(l[0] - H[0] + tw * 3 + 40), ly = Math.floor(l[1] + 40);
          let on;
          if (pat === 'check') on = ((lx >> 1) + (ly >> 1)) & 1;
          else if (pat === 'waves') on = ((ly + Math.round(Math.sin(lx * .9) * 1.2)) % 4 + 4) % 4 === 0;
          else on = ((lx + Math.abs(((ly % 6) + 6) % 6 - 3)) % 6 + 6) % 6 < 2;
          ctx.fillStyle = col(on ? (dark ? shade(Bc, -.25) : Bc) : base); ctx.fillRect(x, y, 1, 1);
        }
      }
    } else Gfx.poly(ctx, sp, col(base));
  };
  patFill(qF.pts, shade(A, -.25), true);
  patFill(waist, A, false);
  patFill(qN.pts, A, false);
  // side panel shading on the back of the near leg
  // stripes - offset across the leg with the hip twist so they turn with the fighter
  const stripe = (q, off, color) => {
    const o = clamp(off, -.95, .95) * q.w;
    const a = [q.hip[0] + q.px * o, q.hip[1] + q.py * o], b = [q.c[0] + q.px * o, q.c[1] + q.py * o];
    const top = add(a, u, 5.2);
    const A2 = sc(top), B2 = sc(b);
    Gfx.capsule(ctx, A2[0], A2[1], B2[0], B2[1], .55 * scale, col(color));
  };
  const so = lerp(-.55, .55, tw);
  if (pat === 'stripe') { stripe(qN, so, Bc); }
  if (pat === 'double') { stripe(qN, so - .35, Bc); stripe(qN, so + .35, Bc); }
  if (pat === 'stripe' || pat === 'double') stripe(qF, so, shade(Bc, -.3));
  // waistband
  const wb = { plain: Bc, black: '#1a1820', white: '#f1ede2', gold: '#e8b923', rope: '#b48a52', plate: '#e8b923' }[look.waist || 'plain'] || Bc;
  const band = [add(add(H, u, 3.4), f, -B.ww / 2 - .6), add(add(H, u, 3.4), f, B.ww / 2 + B.belly * .6 + .6), add(add(H, u, 1.3), f, B.ww / 2 + B.belly * .4 + .8), add(add(H, u, 1.3), f, -B.ww / 2 - .8)];
  Gfx.poly(ctx, band.map(sc), col(wb));
  if (look.waist === 'plate') { for (let i = -1; i <= 1; i++) for (let j = 0; j < 2; j++) { const q = sc(add(add(H, u, 1.6 - j), f, i + 1)); Gfx.px(ctx, q[0], q[1], col(i === 0 && j === 0 ? '#fff2a0' : '#c99a1a')); } }
  if (look.waist === 'rope') { for (let i = -3; i <= 3; i += 2) { const q = sc(add(add(H, u, 2.4), f, i)); Gfx.px(ctx, q[0], q[1], col('#6d4f2a')); } }
  // ink-line under band
  const ul = [add(add(H, u, 1.1), f, -B.ww / 2), add(add(H, u, 1.1), f, B.ww / 2 + B.belly * .4)].map(sc);
  Gfx.line(ctx, ul[0][0], ul[0][1], ul[1][0], ul[1][1], col(shade(A, -.45)));
}

function drawHead(ctx, look, C, hu, hf, hr, sc, L, col, skin, sD, sDD, sH, hc, opt) {
  const fc = FACE[look.face | 0] || FACE[0];
  const r = hr * fc.cr;
  const hp = (x, y) => [C[0] + hf[0] * x + hu[0] * y, C[1] + hf[1] * x + hu[1] * y];
  const pts = arr => arr.map(q => hp(q[0], q[1]));
  const polyH = (arr, c, o = true) => { const sp = pts(arr).map(sc); if (o) Gfx.outlinePoly(ctx, sp, col(OUTL)); Gfx.poly(ctx, sp, col(c)); };
  const arc = (a0, a1, r1, r2, cx = 0, cy = .4) => { const o = []; for (let a = a0; a <= a1 + 1e-6; a += (a1 - a0) / 10) o.push([cx + Math.cos(a) * r1, cy + Math.sin(a) * r1]); for (let a = a1; a >= a0 - 1e-6; a -= (a1 - a0) / 10) o.push([cx + Math.cos(a) * r2, cy + Math.sin(a) * r2]); return o; };
  const pix = (x, y, c) => { const s = sc(hp(x, y)); Gfx.px(ctx, s[0], s[1], col(c)); };
  const hair = look.hair || 'bald';
  // back-of-head hair that sits behind the skull
  if (hair === 'long') polyH([[-r * .6, r * .4], [-r - 1.2, -r * .1], [-r - 1.6, -r - 4.5], [-r + 1.2, -r - 4], [-r * .2, -r * .4]], hc);
  if (hair === 'afro') polyH(arc(.15, Math.PI * 1.25, r + 3.2, 0, -1, 1.2), hc);
  // skull + jaw
  const jaw = [[-r * .55, -.2], [r * .92, -.4], [r * .98 + fc.cf, -r * .7 - fc.jd], [r * .35 + fc.cf * .5, -r - fc.jd - .2], [-r * .35 - fc.jw, -r * .75 - fc.jd * .5], [-r * .6, -r * .3]];
  const sk = sc(hp(-.2, .5));
  Gfx.circle(ctx, sk[0], sk[1], L(r) + 1, col(OUTL));
  polyH(jaw, skin);
  Gfx.circle(ctx, sk[0], sk[1], L(r), col(skin));
  polyH(jaw, skin, false);
  // jaw shade + cheek light
  pix(-r * .2, -r * .65 - fc.jd * .5, sD); pix(r * .1, -r * .8 - fc.jd * .6, sD);
  pix(r * .55, r * .45, sH);
  // nose
  const nose = look.nose | 0;
  const nz = nose === 0 ? [[r * .85, .3], [r + 1.5, -1.2], [r * .85, -1.6]] : nose === 1 ? [[r * .85, .6], [r + 1.9, -.6], [r + 1.2, -1.8], [r * .85, -1.8]] : nose === 2 ? [[r * .85, -.3], [r + 1.1, -1], [r * .85, -1.6]] : [[r * .85, .4], [r + 1.4, -.2], [r + 1.7, -1.3], [r * .85, -1.7]];
  polyH(nz, skin);
  polyH(nz, skin, false);
  // ear
  polyH([[-r * .35, .8], [-r * .05, .6], [-r * .05, -1.6], [-r * .35, -1.6]], sD);
  pix(-r * .2, -.4, sDD);
  // eye + brow
  const tired = opt.tired, hurt = opt.hurt;
  pix(r * .58, .9, hurt ? '#f1e8e8' : '#1a1014');
  pix(r * .35, .9, '#e9e2d6');
  if (tired) pix(r * .58, .1, sDD);
  const brow = look.brow | 0, bc = shade(hc, -.15);
  if (brow === 0) { pix(r * .4, 2.2, bc); pix(r * .7, 2.2, bc); }
  if (brow === 1) { polyH([[r * .25, 2.9], [r * .95, 2.6], [r * .95, 1.7], [r * .25, 1.9]], bc, false); }
  if (brow === 2) { pix(r * .3, 2.6, bc); pix(r * .55, 2.2, bc); pix(r * .8, 1.8, bc); }
  if (brow === 3) { pix(r * .3, 2, bc); pix(r * .55, 2.6, bc); pix(r * .82, 2.2, bc); }
  // mouth
  pix(r * .78, -r * .55, opt.open || tired ? '#3a1418' : sDD);
  if (opt.open || tired) pix(r * .78, -r * .55 - 1, '#3a1418');
  // facial hair
  const fh = look.facial || 'none';
  if (fh === 'stubble') for (let i = 0; i < 6; i++) pix(r * (-.3 + i * .22), -r * (.55 + (i % 2) * .25) - fc.jd * .6, shade(skin, -.3));
  if (fh === 'mustache') polyH([[r * .45, -r * .3], [r * 1.05, -r * .32], [r * 1.05, -r * .48], [r * .45, -r * .5]], hc, false);
  if (fh === 'beard') polyH([[-r * .5, -r * .05], [r * .5, -r * .3], [r * 1.05, -r * .3], [r * 1.02 + fc.cf, -r * .8 - fc.jd], [r * .35, -r - fc.jd - 1.2], [-r * .45 - fc.jw, -r * .8 - fc.jd * .5]], hc);
  if (fh === 'goatee') polyH([[r * .55, -r * .65], [r * 1.0 + fc.cf, -r * .7 - fc.jd], [r * .45, -r - fc.jd - 1], [r * .35, -r * .8]], hc, false);
  if (fh === 'beard') pix(r * .78, -r * .55, '#3a1418');
  // hair over skull
  const hl = shade(hc, .3);
  const cap = (a0, a1, th) => { polyH(arc(a0, a1, r + .6, r - th, -.2, .5), hc); const s = sc(hp(Math.cos(1.5) * r * .2, r + .2)); Gfx.px(ctx, s[0], s[1], col(hl)); };
  if (hair === 'bald') pix(-r * .1, r * .95, shade(skin, .3));
  if (hair === 'buzz') cap(.55, 3.3, 1);
  if (hair === 'crop') { cap(.35, 3.4, 1.9); pix(r * .8, r * .7, hc); }
  if (hair === 'mohawk') { const o = []; for (let i = 0; i <= 6; i++) { const a = .6 + i * .36, rr = i % 2 ? r + 1.4 : r + 3.4; o.push([Math.cos(a) * rr - .2, Math.sin(a) * rr + .5]); } o.push([-r * .9, r * .1], [r * .3, r * .5]); polyH(o, hc); }
  if (hair === 'bun') { cap(.4, 3.3, 1.5); const b = sc(hp(-r - .6, r * .55)); Gfx.circle(ctx, b[0], b[1], L(2.6) + 1, col(OUTL)); Gfx.circle(ctx, b[0], b[1], L(2.6), col(hc)); Gfx.px(ctx, b[0] - 1, b[1] - 1, col(hl)); }
  if (hair === 'ponytail') { cap(.4, 3.4, 1.7); const sw = Math.sin(G.t * 3 + (opt.phase || 0)) * .8; const a = sc(hp(-r - .4, r * .2)), b = sc(hp(-r - 3.4 + sw, -r * .8)); Gfx.capsule(ctx, a[0], a[1], b[0], b[1], L(1.5) + 1, col(OUTL)); Gfx.capsule(ctx, a[0], a[1], b[0], b[1], L(1.5), col(hc)); }
  if (hair === 'afro') { const s = sc(hp(-1, r + 2)); Gfx.px(ctx, s[0], s[1], col(hl)); }
  if (hair === 'swept') { cap(.3, 3.4, 1.8); polyH([[r * .1, r + .3], [r * .9 + 1.2, r + 2.2], [r * .95, r * .55], [r * .2, r * .6]], hc); }
  if (hair === 'braids') { cap(.4, 3.4, 1.4); for (let i = 0; i < 3; i++) { const a = sc(hp(-r * .5 - i * 1.3, r * .3 - i * .5)), b = sc(hp(-r * .7 - i * 1.4, -r - 1.5 + i)); Gfx.capsule(ctx, a[0], a[1], b[0], b[1], L(.8), col(OUTL)); Gfx.line(ctx, a[0], a[1], b[0], b[1], col(hc)); } }
  if (hair === 'long') cap(.35, 3.5, 1.8);
  if (look.glasses) { pix(r * .45, .9, '#cfd6e6'); pix(r * .72, .9, '#cfd6e6'); pix(r * .58, 1.6, '#5d6680'); }
  if (look.headset) { const a = sc(hp(-r * .2, r + .5)), b = sc(hp(-r * .2, -1)); Gfx.line(ctx, a[0], a[1], b[0], b[1], col('#2a2a33')); pix(r * .4, -r * .6, '#2a2a33'); }
  if (look.scar) pix(r * .62, 2.6, '#e8b0a0');
  // fight wear: a swelling eye, then a cut brow, then a bloody nose
  const wear = opt.wear | 0;
  if (wear >= 1) pix(r * .58, -.1, shade(skin, -.32));
  if (wear >= 2) { pix(r * .5, .2, '#7a4a6a'); if (opt.blood) { pix(r * .62, 2.4, '#c4141e'); pix(r * .8, 2.6, '#c4141e'); pix(r * .86, 1.6, '#9a0c14'); pix(r * .9, .6, '#9a0c14'); } }
  if ((look.funHat && look.funHat !== 'none') || (look.funFace && look.funFace !== 'none')) FunArt.head(ctx, look, hp, r, sc, L, col, polyH, pix, opt);
  if (wear >= 3 && opt.blood) { pix(r * 1.0, -1.9, '#b3121c'); pix(r * .95, -2.7, '#8e0c14'); pix(r * .85, -r * .55 - 1.2, '#8e0c14'); pix(r * .3, 2.8, '#c4141e'); }
}

function drawRobe(ctx, robe, look, corner, g, sc, L, polyL, cap, col, opt) {
  const { H, N, u, f, C, hu, hf, hr, armN, armF, shN, shF, B } = g;
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
  const cfg = {
    hoodie: { c: shade(corner.a, -.35), len: -2, flare: 1, hood: 'up', trim: null },
    towel: { c: '#efebe1', len: 12, flare: 0, towel: true },
    satin: { c: corner.a, len: -13, flare: 3, trim: corner.b, shine: true },
    ferry: { c: '#1d2f52', len: 0, flare: .5, trim: '#c9a56b', ferry: true },
    slicker: { c: '#e2b225', len: -14, flare: 3, trim: '#5a4510', buttons: true },
    marlow: { c: '#1f7f7a', len: -13, flare: 3, trim: '#e8b923', shine: true },
    defense: { c: '#141419', len: -13, flare: 3, trim: '#e8b923', shine: true, plate: true },
    turnout: { c: '#a8321e', len: -7, flare: 1.5, trim: '#2a1a14', stripes: true, buttons: true },
    giant: { c: '#5c1d2b', len: -26, flare: 12, trim: '#e8b923', hood: 'down', giant: true, shine: true },
  }[robe];
  if (!cfg) return;
  const w = B.cw / 2 + 2.2 + (cfg.giant ? 4 : 0);
  if (cfg.towel) {
    polyL([add(add(N, u, 1), f, -w), add(add(N, u, 1.5), f, w - 1), add(add(N, u, -5), f, w), add(add(N, u, -9), f, w - 2), add(add(N, u, -3), f, 0), add(add(N, u, -7), f, -w - .5)], cfg.c);
    return;
  }
  const hem = add(H, u, cfg.len);
  const body = [add(add(N, u, 1.2), f, -w), add(add(N, u, 1.2), f, w - 1), add(add(H, u, 4), f, w + B.belly), add(hem, f, w + cfg.flare), add(add(hem, u, cfg.giant ? 0 : 0), f, -w - cfg.flare - (cfg.giant ? 6 : 0)), add(add(H, u, 6), f, -w - .5)];
  // sleeves (far first)
  const sleeve = (sh, arm, near, c) => { cap(sh, arm.j, B.armR + 1.4, near ? c : shade(c, -.25)); cap(arm.j, [lerp(arm.j[0], arm.e[0], .8), lerp(arm.j[1], arm.e[1], .8)], B.foreR + 1.3, near ? c : shade(c, -.25)); };
  sleeve(shF, armF, false, cfg.c);
  polyL(body, cfg.c);
  if (cfg.trim) { const a = sc(add(add(N, u, 1), f, w - 2)), b = sc(add(hem, f, w + cfg.flare - 1)); Gfx.line(ctx, a[0], a[1], b[0], b[1], col(cfg.trim)); const a2 = sc(add(hem, f, -w - cfg.flare)), b2 = sc(add(hem, f, w + cfg.flare)); Gfx.line(ctx, a2[0], a2[1], b2[0], b2[1], col(cfg.trim)); }
  if (cfg.shine) { const a = sc(add(add(N, u, -3), f, -w + 2)), b = sc(add(add(H, u, -2), f, -w + 2.5)); Gfx.line(ctx, a[0], a[1], b[0], b[1], col(shade(cfg.c, .3))); }
  if (cfg.stripes) for (const k of [-7, -13]) { const a = sc(add(add(N, u, k), f, -w)), b = sc(add(add(N, u, k), f, w)); Gfx.line(ctx, a[0], a[1], b[0], b[1], col('#e8e070')); }
  if (cfg.plate) { const q = sc(add(add(N, u, -6), f, w - 4)); ctx.fillStyle = col('#e8b923'); ctx.fillRect(Math.round(q[0]) - 1, Math.round(q[1]) - 1, 3, 3); }
  if (cfg.buttons) for (let i = 0; i < 3; i++) { const q = sc(add(add(N, u, -4 - i * 5), f, w - 2.5)); Gfx.px(ctx, q[0], q[1], col('#3a2c08')); }
  if (cfg.ferry) {
    // GFC chest crest
    const q = sc(add(add(N, u, -5), f, w - 4)); ctx.fillStyle = col('#c9a56b'); ctx.fillRect(Math.round(q[0]) - 1, Math.round(q[1]), 3, 2);
  }
  // near sleeve - the ferry jacket's replacement sleeve is a different cream and sewn on crooked
  const nearC = cfg.ferry ? '#d8cca8' : cfg.c;
  if (cfg.ferry) {
    const off = [shN[0] + .7, shN[1] - .7];
    cap(off, armN.j, B.armR + 1.4, nearC);
    cap(armN.j, [lerp(armN.j[0], armN.e[0], .8), lerp(armN.j[1], armN.e[1], .8)], B.foreR + 1.3, nearC);
    // crooked seam with stitches
    const s1 = sc(add(off, [0, -1.8])), s2 = sc(add(off, [2.4, 1.4]));
    Gfx.line(ctx, s1[0], s1[1], s2[0], s2[1], col('#7a3b2a'));
    const m = sc(add(off, [1.4, 0])); Gfx.px(ctx, m[0] + 1, m[1], col('#f4efe1'));
  } else sleeve(shN, armN, true, nearC);
  if (cfg.hood === 'up') {
    const hp = (x, y) => [C[0] + hf[0] * x + hu[0] * y, C[1] + hf[1] * x + hu[1] * y];
    const o = []; for (let a = .35; a <= Math.PI * 1.45; a += .2) o.push(hp(Math.cos(a) * (hr + 1.8) - .5, Math.sin(a) * (hr + 1.8) + .4));
    o.push(hp(-hr * .1, -hr - .5));
    polyL(o, shade(cfg.c, .05));
    const inner = []; for (let a = .4; a <= 1.9; a += .25) inner.push(hp(Math.cos(a) * (hr + .2) - .2, Math.sin(a) * (hr + .2) + .4));
    const s0 = inner.map(sc); for (let i = 0; i < s0.length - 1; i++) Gfx.line(ctx, s0[i][0], s0[i][1], s0[i + 1][0], s0[i + 1][1], col(shade(cfg.c, -.35)));
  }
  if (cfg.hood === 'down') polyL([add(add(N, u, 2.5), f, -w - 1), add(add(N, u, 3), f, -1), add(add(N, u, -4), f, -w + 1), add(add(N, u, -5), f, -w - 3)], shade(cfg.c, -.15));
}

// ------------------------------------------------------------------ cast
// Recurring characters share the body renderer so they look the same in
// cutscenes, the cage, and (with matching features) in their portraits.
const CAST = {
  ada: { name: 'Ada Marlow', look: defaultLook({ skin: 1, build: 'lean', face: 2, nose: 1, brow: 3, hair: 'bun', hairColor: 5, facial: 'none', clothes: { shirt: '#2a2733', jacket: '#1f7f7a', trim: '#e8b923', sleeve: '#1f7f7a', longSleeve: true, pants: '#2c2a30', shoes: '#191418' }, glasses: true }), voice: 300, wave: 'triangle', port: 'ada' },
  june: { name: 'June Pell', look: defaultLook({ skin: 5, build: 'heavy', face: 0, nose: 2, brow: 0, hair: 'afro', hairColor: 4, clothes: { shirt: '#b8433b', apron: '#efe9dc', pants: '#2f3242', shoes: '#191418' } }), voice: 420, wave: 'square', port: 'june' },
  soap: { name: 'Soap', look: defaultLook({ skin: 6, build: 'mid', face: 1, nose: 3, brow: 1, hair: 'bald', hairColor: 5, facial: 'mustache', clothes: { shirt: '#6b6f52', sleeve: '#6b6f52', longSleeve: true, pants: '#3b3a3f', shoes: '#191418' } }), voice: 170, wave: 'triangle', port: 'soap' },
  kit: { name: 'Kit Navarro', look: defaultLook({ name: 'Kit Navarro', nick: 'Second Wind', skin: 2, build: 'lanky', face: 3, nose: 2, brow: 2, hair: 'ponytail', hairColor: 1, top: '#9c3a33', topTrim: '#e9e3d4', gloves: 'loaner', corner: 1, shortsPat: 'stripe', waist: 'white', shortsCut: 0, robe: 'hoodie', victory: 'sky', style: 'kicker' }), voice: 520, wave: 'square', port: 'kit' },
  victor: { name: 'Victor Hale', look: defaultLook({ skin: 0, build: 'heavy', face: 1, nose: 0, brow: 1, hair: 'swept', hairColor: 4, clothes: { shirt: '#e9e6df', jacket: '#24283a', sleeve: '#24283a', longSleeve: true, pants: '#24283a', shoes: '#0e0c10', tie: '#8c2a2a' }, glasses: true }), voice: 210, wave: 'sawtooth', port: 'victor' },
  lane: { name: 'Lane Cutter', look: defaultLook({ skin: 3, build: 'mid', face: 2, nose: 0, brow: 3, hair: 'swept', hairColor: 3, clothes: { shirt: '#d9d3e6', jacket: '#7a2f3f', sleeve: '#7a2f3f', longSleeve: true, pants: '#2a2733', shoes: '#0e0c10' }, headset: true }), voice: 360, wave: 'square', port: 'lane' },
  okafor: { name: 'Mr. Okafor', look: defaultLook({ skin: 7, build: 'mid', face: 0, nose: 2, brow: 0, hair: 'buzz', hairColor: 4, facial: 'beard', clothes: { shirt: '#c9b98f', jacket: '#5a4a32', pants: '#3a3530', shoes: '#191418' }, glasses: true }), voice: 250, wave: 'triangle', port: 'okafor' },
  ref: { name: 'Referee', look: defaultLook({ skin: 2, build: 'mid', face: 1, hair: 'buzz', hairColor: 0, clothes: { shirt: '#1d1d24', sleeve: '#1d1d24', pants: '#1d1d24', shoes: '#0e0c10' } }) },
  // rivals
  moreno: { name: 'Dez Moreno', look: defaultLook({ name: 'Dez Moreno', nick: 'Bucket', skin: 4, build: 'heavy', face: 1, nose: 3, brow: 1, hair: 'bald', facial: 'beard', hairColor: 0, gloves: 'taped', corner: 4, shortsCut: 2, shortsPat: 'solid', waist: 'black', robe: 'towel', victory: 'flex', style: 'pressure' }), voice: 160, port: 'moreno' },
  grady: { name: 'Hollis Grady', look: defaultLook({ name: 'Hollis Grady', nick: 'Old Rope', skin: 1, build: 'lean', face: 2, nose: 1, brow: 1, hair: 'buzz', hairColor: 4, facial: 'mustache', gloves: 'classic', corner: 5, shortsCut: 1, shortsPat: 'double', waist: 'rope', robe: 'satin', victory: 'nod', style: 'counter' }), voice: 200, port: 'grady' },
  bram: { name: 'Bram Okonkwo-Vale', look: defaultLook({ name: 'Bram Okonkwo-Vale', nick: 'Lighthouse', skin: 7, build: 'heavy', face: 0, nose: 0, brow: 0, hair: 'braids', hairColor: 0, gloves: 'gold', corner: 3, shortsCut: 2, shortsPat: 'waves', waist: 'gold', robe: 'giant', victory: 'nod', style: 'pressure' }), voice: 140, port: 'bram' },
  sora: { name: 'Sora Venn', look: defaultLook({ name: 'Sora Venn', nick: 'Undertow', skin: 0, build: 'mid', face: 3, nose: 2, brow: 2, hair: 'mohawk', hairColor: 6, gloves: 'stars', corner: 2, shortsCut: 0, shortsPat: 'chevron', waist: 'white', robe: 'hoodie', victory: 'arms', style: 'grapple' }), voice: 480, port: 'sora' },
  jett: { name: 'Jett Dorsey', look: defaultLook({ name: 'Jett Dorsey', nick: 'The Heir', skin: 2, build: 'lanky', face: 1, nose: 0, brow: 3, hair: 'swept', hairColor: 3, gloves: 'gold', corner: 1, shortsCut: 1, shortsPat: 'check', waist: 'gold', robe: 'satin', victory: 'arms', style: 'kicker' }), voice: 330, port: 'jett' },
  spar: { name: 'Soap', look: null },
};
CAST.spar.look = Object.assign({}, CAST.soap.look, { clothes: null, gloves: 'taped', corner: 5, shortsPat: 'solid', waist: 'black', shortsCut: 2, robe: 'towel', style: 'counter', name: 'Soap', nick: 'Cutman' });
