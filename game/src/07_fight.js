// ---------------------------------------------------------------------------
// FIGHT ENGINE. Both fighters run the exact same action/stamina/recovery
// rules. The AI only sees what a person in the cage could see: positions,
// visible wind-ups, stamina tells, and the history of how you opened exchanges.
// ---------------------------------------------------------------------------
const ACT = {
  jab:      { st: .09, ac: .07, rc: .16, miss: .07, cost: 4,  dmg: 3.2, stun: 7,  rng: 36, kind: 'strike', pose: 'jab', name: 'jab' },
  heavy:    { st: .17, ac: .08, rc: .32, miss: .32, cost: 12, dmg: 8.5, stun: 27, rng: 38, kind: 'strike', pose: 'heavy', wind: 'heavyWind', heavy: true, name: 'heavy strike' },
  kick:     { st: .16, ac: .08, rc: .24, miss: .14, cost: 8,  dmg: 5,   stun: 10, rng: 45, kind: 'kick', pose: 'kick', wind: 'kickChamber', name: 'kick' },
  hkick:    { st: .26, ac: .09, rc: .36, miss: .36, cost: 16, dmg: 11,  stun: 31, rng: 48, kind: 'kick', pose: 'rKick', wind: 'rkWind', heavy: true, name: 'heavy kick' },
  // directional moves: pad UP/DOWN while tapping Strike or Kick
  elbow:    { st: .09, ac: .06, rc: .24, miss: .16, cost: 7, dmg: 6, stun: 18, rng: 27, kind: 'strike', pose: 'elbow', wind: 'elbowWind', cut: true, name: 'elbow' },
  uppercut: { st: .12, ac: .07, rc: .26, miss: .2, cost: 8, dmg: 5.5, stun: 24, rng: 31, kind: 'strike', pose: 'uppercut', wind: 'upWind', snap: true, hitPose: 'snapBack', name: 'uppercut' },
  body:     { st: .11, ac: .07, rc: .22, miss: .12, cost: 6, dmg: 4, stun: 5, rng: 34, kind: 'strike', pose: 'bodyShot', wind: 'bodyWind', drain: 13, low: 'body', hitPose: 'bodyHit', name: 'body shot' },
  legkick:  { st: .12, ac: .07, rc: .22, miss: .12, cost: 5, dmg: 2.6, stun: 3, rng: 44, kind: 'kick', pose: 'legKick', wind: 'legWind', low: 'leg', hitPose: 'legHit', name: 'leg kick' },
  spinkick: { st: .30, ac: .09, rc: .42, miss: .42, cost: 18, dmg: 12.5, stun: 38, rng: 47, kind: 'kick', pose: 'spinKick', wind: 'spinWind', heavy: true, snap: true, spin: true, hitPose: 'snapBack', name: 'spinning kick' },
  takedown: { st: .24, ac: .10, rc: .40, miss: .36, cost: 13, dmg: 2, stun: 0, rng: 30, kind: 'grapple', pose: 'shoot', name: 'takedown' },
  shoot:    { st: .34, ac: .14, rc: .48, miss: .42, cost: 17, dmg: 2, stun: 0, rng: 34, kind: 'grapple', pose: 'shoot', dash: 95, name: 'shot' },
  // ground
  pound:    { st: .16, ac: .06, rc: .28, miss: .1, cost: 5, dmg: 3.2, stun: 9, kind: 'ground', name: 'ground strike' },
  advance:  { st: .36, ac: .08, rc: .30, miss: .2, cost: 9, kind: 'ground', name: 'advance' },
  punchup:  { st: .14, ac: .06, rc: .26, miss: .1, cost: 4, dmg: 1.6, stun: 3, kind: 'ground', name: 'punch' },
  kickoff:  { st: .20, ac: .08, rc: .30, miss: .1, cost: 8, kind: 'ground', name: 'kick off' },
  sweep:    { st: .28, ac: .10, rc: .46, miss: .3, cost: 12, kind: 'ground', name: 'sweep' },
};
const DMG_SCALE = .5, STUN_SCALE = .6;
const SPECIALS = ['uppercut', 'body', 'legkick', 'spinkick'];
const BLOOD_C = ['#6e0a12', '#5a0810', '#7e0c14', '#640a10'];
// Signature finishers: open to every style, each earned by one fight condition and fired with an existing button.
const SIGS = {
  ferry: { n: 'LAST FERRY', btn: 'grapple', how: 'Parry a kick once they are hurt, then GRAPPLE while you hold the leg.', end: 5.3 },
  breakwater: { n: 'BREAKWATER', btn: 'strike', how: '3 body shots, then STRIKE when they are gassed on the fence.', end: 4.4 },
  signal: { n: 'NIGHT SIGNAL', btn: 'kick', how: '3 leg kicks, then KICK from range once they are hurt.', end: 3.7 },
  storm: { n: 'ELBOW STORM', btn: 'elbow', how: '3 elbows, then ELBOW up close once they are hurt.', end: 4.6 },
};
const FERRY_ELBOWS = [2.0, 2.25, 2.5, 2.75, 3.05], STORM_GROUND = [2.05, 2.35, 2.7];
// cock -> drop keyframes for a run of ground elbows landing at the given times
function elbowKeys(times) { const k = []; times.forEach((at, i) => { k.push([at - (i === times.length - 1 ? .16 : .12), POSE.gElbowCock], [at, POSE.gElbowDrop]); }); k.push([times[times.length - 1] + .15, POSE.gElbowCock]); return k; }
const PARRY_WIN = .2, COUNTER_WIN = .65, WORLD_W = 440, FENCE_L = 42, FENCE_R = WORLD_W - 42, MIN_SEP = 22, FLOOR_Y = 148;
const DIFF = [
  { n: 'Easy', react: .44, think: .34, habit: .92, read: false, aggro: .55, pdmg: 1.15, odmg: .8 },
  { n: 'Normal', react: .30, think: .22, habit: .75, read: true, aggro: .8, pdmg: 1, odmg: 1 },
  { n: 'Hard', react: .21, think: .14, habit: .4, read: true, aggro: 1, pdmg: .95, odmg: 1.1 },
];
const STYLES = {
  counter: { n: 'Counterfighter', fin: "LIGHTS OUT AT PIER NINE", finBtn: 'strike', desc: 'Wait, parry, answer. Finisher: 3 clean counters + an exhausted opponent.', want: 38, aggr: .55 },
  pressure: { n: 'Pressure Striker', fin: 'HARBOR SQUALL', finBtn: 'strike', desc: 'Walk them to the fence. Finisher: 5 shots landed against the fence + opponent hurt.', want: 31, aggr: 1 },
  kicker: { n: 'Long Kicker', fin: 'LIGHTHOUSE SWEEP', finBtn: 'kick', desc: 'Own the long range. Finisher: 4 kicks landed from range + opponent hurt.', want: 44, aggr: .75 },
  grapple: { n: 'Wrestler', fin: 'LOW TIDE', finBtn: 'grapple', desc: 'Take it down, climb to the top. Finisher: 2 takedowns + reach mount + tired opponent.', want: 30, aggr: .75 },
};
// Each rival has one habit. Scouting shows it; corners can call it out.
const HABITS = {
  fenceCharge: { txt: 'Backed near the fence, they charge in with a heavy strike.', short: 'charges off the fence' },
  thirdJab: { txt: 'After you throw two jabs, they hold guard waiting to parry the third.', short: 'waits on your third jab' },
  jabKick: { txt: 'Right after they throw a jab, a heavy kick follows.', short: 'jab, then heavy kick' },
  answerBack: { txt: 'Hit them twice in a row and they always answer with a heavy strike.', short: 'answers two hits with a heavy' },
  guardShoot: { txt: 'If you sit behind your guard at mid range, they shoot a takedown.', short: 'shoots when you turtle' },
  tiredLunge: { txt: 'When they get tired they drop their hands and lunge with a heavy kick.', short: 'lunges when tired' },
  steady: { txt: 'Waits for you to commit, then answers with one clean shot.', short: 'waits and answers' },
};
const RIVALS = {
  spar: { cast: 'spar', style: 'counter', habit: 'steady', stats: { str: 0, kick: 0, wres: 0, cardio: 1 }, headgear: '#c23b3b', venue: 'gym' },
  moreno: { cast: 'moreno', style: 'pressure', habit: 'fenceCharge', stats: { str: 1, kick: 0, wres: 1, cardio: 0 }, venue: 'local', record: '6-4' },
  kit: { cast: 'kit', style: 'kicker', habit: 'jabKick', stats: { str: 1, kick: 2, wres: 1, cardio: 2 }, venue: 'gym', record: '4-0' },
  grady: { cast: 'grady', style: 'counter', habit: 'thirdJab', stats: { str: 2, kick: 1, wres: 1, cardio: 1 }, venue: 'terminal', record: '19-11', tug: true },
  bram: { cast: 'bram', style: 'pressure', habit: 'answerBack', stats: { str: 3, kick: 1, wres: 2, cardio: 1 }, venue: 'tv', record: '14-2' },
  sora: { cast: 'sora', style: 'grapple', habit: 'guardShoot', stats: { str: 2, kick: 1, wres: 3, cardio: 2 }, venue: 'tv', record: '11-1' },
  jett: { cast: 'jett', style: 'kicker', habit: 'tiredLunge', stats: { str: 3, kick: 4, wres: 2, cardio: 3 }, venue: 'title', record: '16-0' },
  // the after-story: same people, a year harder
  kit2: { cast: 'kit', style: 'kicker', habit: 'jabKick', stats: { str: 2, kick: 3, wres: 2, cardio: 3 }, venue: 'defense', record: '9-1' },
  jett2: { cast: 'jett', style: 'kicker', habit: 'tiredLunge', stats: { str: 3, kick: 4, wres: 2, cardio: 4 }, venue: 'defense', record: '17-1' },
  // ladder bosses
  bossBram: { cast: 'bram', style: 'pressure', habit: 'answerBack', stats: { str: 6, kick: 3, wres: 5, cardio: 5 }, venue: 'title', record: '22-2' },
  bossVictor: { cast: 'victor', style: 'counter', habit: 'thirdJab', stats: { str: 7, kick: 4, wres: 6, cardio: 5 }, venue: 'rooftop', record: '0-0' },
  bossSoap: { cast: 'soap', style: 'counter', habit: 'steady', stats: { str: 7, kick: 6, wres: 6, cardio: 6 }, venue: 'ferry', record: '31-9' },
  bossAda: { cast: 'ada', style: 'kicker', habit: 'jabKick', stats: { str: 7, kick: 8, wres: 6, cardio: 7 }, venue: 'cliff', record: '27-1' },
  moreno2: { cast: 'moreno', style: 'pressure', habit: 'answerBack', stats: { str: 3, kick: 1, wres: 2, cardio: 3 }, venue: 'hometown', record: '11-5' },
};

class Fighter {
  constructor(o) {
    Object.assign(this, { look: o.look, side: o.side, name: o.look.name || 'Fighter', style: o.style || o.look.style || 'counter', stats: Object.assign({ str: 0, kick: 0, wres: 0, cardio: 0 }, o.stats || {}), isPlayer: !!o.isPlayer, x: o.x, facing: o.side === 0 ? 1 : -1 });
    if (this.isPlayer) for (const k in this.stats) this.stats[k] = effStat(this.stats[k]); // levels past 5 count a bit less each
    this.perk = Object.assign({ pdmg: 1, kdmg: 1, wres: 0, regen: 1, heal: 0, armor: 1 }, o.perk || {});
    this.stats.wres += this.perk.wres;
    this.maxHp = 100; this.hp = 100; this.st = 100; this.stun = 0;
    this.act = null; this.hitT = 0; this.blockT = 0; this.guarding = false; this.guardT = 0; this.counterT = 0; this.sprawlT = 0;
    this.moveIn = 0; this.vx = 0; this.walkPh = 0; this.lastAtkT = -9; this.regenDelay = 0; this.state = 'idle';
    this.pose = Object.assign({}, POSE.guard); this.flash = 0; this.kd = 0; this.kdRound = 0; this.headgear = o.headgear || null;
    this.rs = []; this.newRound(); this.dmgTrail = 100; this.hitsInRow = 0; this.lastHitT = -9; this.tells = 0; this.legDmg = 0; this.hitPose = 'recoil'; this.bleedT = 0; this.react = null; this.caughtT = 0; this.sig = { bodies: 0, legs: 0 }; this.dy = 0; this.rot = 0;
    this.fin = { counters: 0, fenceHits: 0, rangeKicks: 0, tds: 0, mounted: false, ready: false, lockT: 0, used: false };
  }
  newRound() { this.r = { landed: 0, dmg: 0, heavyLanded: 0, kicksLanded: 0, thrown: 0, missHeavy: 0, missKick: 0, missAny: 0, tds: 0, ctrl: 0, kd: 0, agg: 0, parries: 0, counters: 0, blocked: 0, absorbedKicks: 0, absorbed: 0, gassed: 0, tdAgainst: 0, missLog: [] }; this.rs.push(this.r); this.kdRound = 0; }
  get free() { return !this.act && this.hitT <= 0 && this.blockT <= 0 && this.state !== 'down' && !this.react && this.caughtT <= 0; }
  get tired() { return this.st < 25; }
}

class FightScene {
  constructor(cfg) {
    this.cfg = cfg; this.pausable = true; this.quitLabel = cfg.mode === 'quick' ? 'QUIT FIGHT' : (cfg.canQuit === false ? null : 'FORFEIT');
    const D = this.D = Object.assign({}, DIFF[cfg.difficulty == null ? Settings.data.difficulty : cfg.difficulty], cfg.dOver || {});
    this.diffIdx = cfg.difficulty == null ? Settings.data.difficulty : cfg.difficulty;
    const R = RIVALS[cfg.rival] || RIVALS.moreno;
    this.rival = R;
    const oppLook = cfg.oppLook || CAST[R.cast].look;
    this.p = new Fighter({ look: cfg.playerLook, side: 0, isPlayer: !cfg.scout, x: WORLD_W / 2 - 46, stats: cfg.playerStats, perk: cfg.scout || cfg.noPerks ? null : Game.perks(), style: cfg.playerStyle || cfg.playerLook.style, headgear: cfg.spar ? '#2c5fae' : null });
    this.o = new Fighter({ look: oppLook, side: 1, x: WORLD_W / 2 + 46, stats: cfg.oStats || R.stats, style: R.style, headgear: R.headgear });
    this.p.opp = this.o; this.o.opp = this.p;
    this.o.ai = new AIBrain(this.o, this, D, R.habit, R.style, cfg.scout ? 1 : 0);
    if (cfg.scout) { this.p.ai = new AIBrain(this.p, this, DIFF[0], null, 'pressure', 0); this.p.isPlayer = false; }
    this.rounds = cfg.rounds || 3; this.roundLen = cfg.roundLen || [45, 60, 90][Settings.data.roundLen];
    this.round = 1; this.clock = this.roundLen; this.phase = cfg.skipIntro ? 'ready' : 'intro'; this.phaseT = 0;
    this.camX = WORLD_W / 2 - G.W / 2; this.parts = []; this.texts = []; this.stains = []; this.rings = []; this.hitstop = 0; this.koSlow = 0; this.whiteT = 0; this.sigReady = null; this.sigUsed = false; this.sigK = null; this.sigT = 0; this.sigEv = {}; this.sigShown = {}; this.streaks = []; this.shout = null; this.log = [];
    this.timeScale = 1; this.acc = 0; this.ground = null; this.ref = { x: WORLD_W / 2, tx: WORLD_W / 2, show: true, wave: 0 };
    this.cards = [[], [], []]; this.openings = []; this.readT = 0; this.cornerTips = [];
    this.ctrl = { move: 0, up: false, down: false, btn: { strike: null, kick: null, guard: null, grapple: null, elbow: null }, ptr: new Map(), buffer: null };
    this.hud = { pRead: null };
    this.venue = cfg.venue || R.venue || 'local';
    this.cornerName = cfg.cornerName || 'ada';
    this.kdCount = 0;
    this.rule = cfg.rule || null; this.rec = []; this.recStop = -1;
    if (this.rule === 'lowHp') { this.p.hp = this.p.dmgTrail = 50; }
    // pick a signature finisher before the bell; a FINISH button shows up once they're hurt
    this.pickFin = SIGS[Game.S.finPick] ? Game.S.finPick : 'ferry';
    if (!cfg.scout && !cfg.noFinisher && !cfg.noPick && cfg.mode !== 'drill') { this.afterPick = this.phase; this.phase = 'pick'; }
  }
  choosePick(k) {
    if (this.phase !== 'pick') return;
    this.pickFin = k; Game.S.finPick = k; Game.saveAll(); Audio_.sfx('chime');
    this.phaseT = 0;
    if (this.afterPick === 'ready') { this.phase = 'ready'; this.startReady(); } else this.phase = 'intro';
  }
  finBtnOn() {
    const p = this.p, o = this.o;
    return this.phase === 'fight' && p.isPlayer && !this.cfg.noFinisher && !this.sigUsed && !this.ground && o.hp <= 35 && o.state !== 'down' && p.state !== 'down';
  }
  enter() { Audio_.room(this.venue === 'gym' ? 'gym' : VENUES[this.venue] && VENUES[this.venue].out ? 'out' : 'arena'); Audio_.play(this.cfg.music || (this.cfg.spar ? 'town' : 'fight')); Audio_.ambience(this.venue === 'gym' ? ['rain'] : VENUES[this.venue] && VENUES[this.venue].out ? ['harbor', 'rain'] : ['crowd']); Audio_.muffle(false); if (this.phase === 'ready') this.startReady(); }
  pickDesc(k) { return { ferry: 'Catch the leg, slam, 5 elbows.', breakwater: 'Body, body, 2 elbows, uppercut.', signal: 'Feint, spin, one kick.', storm: 'Elbow, elbow, spin elbow, 3 on the mat.' }[k]; }
  exit() { Audio_.ambience([]); }
  quit() { this.finish({ win: false, method: 'FORFEIT', forfeit: true }); }
  clearInputs() { const c = this.ctrl; c.move = 0; c.up = c.down = false; for (const k in c.btn) c.btn[k] = null; c.ptr.clear(); if (this.p.guarding) this.p.guarding = false; this.p.charging = null; }

  // ------------------------------------------------------------ controls
  layout() {
    const W = G.W, H = G.H, s = G.safe;
    const r = 18, bx1 = W - s.r - 26, bx0 = bx1 - 44, by1 = H - Math.max(s.b, 2) - 24, by0 = by1 - 42;
    return {
      pad: { x: s.l + 42, y: H - Math.max(s.b, 2) - 42, r: 30 },
      btns: { strike: { x: bx0, y: by0 + 4, r }, kick: { x: bx1, y: by0 - 4, r }, guard: { x: bx0, y: by1 + 4, r }, grapple: { x: bx1, y: by1 - 4, r }, elbow: { x: bx0 - 40, y: (by0 + by1) / 2 + 12, r: 14 } },
      fin: { x: (bx0 + bx1) / 2 - 36, y: by0 - 44, w: 72, h: 18 },
      pause: { x: W / 2 - 9, y: 26, w: 18, h: 14 },
    };
  }
  pointer(type, p) {
    if (this.phase === 'sub') { if (type === 'down') this.subTap(); return; }
    if (this.phase !== 'fight' && this.phase !== 'finTiming' && this.phase !== 'knockdown') { return; }
    const c = this.ctrl, L = this.layout();
    if (type === 'down') {
      if (p.x > L.pause.x - 4 && p.x < L.pause.x + L.pause.w + 4 && p.y > L.pause.y - 4 && p.y < L.pause.y + L.pause.h + 6) { G.paused = true; return; }
      if (this.finBtnOn() && p.x > L.fin.x - 4 && p.x < L.fin.x + L.fin.w + 4 && p.y > L.fin.y - 4 && p.y < L.fin.y + L.fin.h + 4) { this.beginSig(this.pickFin); return; }
      if (p.x < G.W * .42) { c.ptr.set(p.id, { kind: 'pad' }); this.padMove(p); return; }
      let best = null, bd = 30;
      for (const [k, b] of Object.entries(L.btns)) { const d = Math.hypot(p.x - b.x, p.y - b.y); if (d < bd) { bd = d; best = k; } }
      if (best) { c.ptr.set(p.id, { kind: 'btn', b: best }); this.press(best, true); }
    } else if (type === 'move') {
      const o = c.ptr.get(p.id); if (!o) return;
      if (o.kind === 'pad') this.padMove(p);
      else {
        // slide between buttons (e.g. roll from Guard onto Strike for a counter)
        let best = null, bd = 22;
        for (const [k, b] of Object.entries(L.btns)) { const d = Math.hypot(p.x - b.x, p.y - b.y); if (d < bd) { bd = d; best = k; } }
        if (best && best !== o.b) { this.press(o.b, false); o.b = best; this.press(best, true); }
      }
    } else { // up / cancel
      const o = c.ptr.get(p.id); if (!o) return;
      c.ptr.delete(p.id);
      if (o.kind === 'pad') { c.move = 0; c.up = c.down = false; c.padK = null; }
      else this.press(o.b, false, type === 'cancel');
    }
  }
  padMove(p) {
    const L = this.layout(), c = this.ctrl;
    const dx = p.x - L.pad.x, dy = p.y - L.pad.y;
    c.padK = { dx: clamp(dx, -L.pad.r, L.pad.r), dy: clamp(dy, -L.pad.r, L.pad.r) };
    c.move = Math.abs(dx) < 6 ? 0 : clamp(dx / 18, -1, 1);
    c.up = dy < -12 && Math.abs(dy) > Math.abs(dx) * .8; c.down = dy > 12 && Math.abs(dy) > Math.abs(dx) * .8;
  }
  keyEvent(k, down) {
    const c = this.ctrl;
    if (this.phase === 'pick' && down && ['1', '2', '3', '4'].includes(k)) { this.choosePick(Object.keys(SIGS)[+k - 1]); return; }
    if (k === 'f' && down && this.finBtnOn()) { this.beginSig(this.pickFin); return; }
    const map = { j: 'strike', k: 'kick', l: 'guard', i: 'grapple', z: 'strike', x: 'kick', c: 'guard', v: 'grapple', u: 'elbow', b: 'elbow' };
    if (map[k]) { if (down && c.btn[map[k]]) return; this.press(map[k], down); }
    const K = Input.keys;
    c.move = (K['arrowright'] || K['d'] ? 1 : 0) - (K['arrowleft'] || K['a'] ? 1 : 0);
    c.up = !!(K['arrowup'] || K['w']); c.down = !!(K['arrowdown'] || K['s']);
  }
  press(b, down, cancelled) {
    const c = this.ctrl, f = this.p;
    if (this.phase === 'sub') { if (down) this.subTap(); else c.btn[b] = null; return; }
    if (this.phase === 'sig' || this.phase === 'finisher' || this.phase === 'over' || this.done) { if (!down) c.btn[b] = null; f.charging = null; return; }
    if (this.phase === 'knockdown' && f.state === 'down' && down) { f.getUp = (f.getUp || 0) + 1; return; }
    if (this.phase === 'finTiming') { if (down && b === this.finBtn) this.finTap(); return; }
    if (down) {
      c.btn[b] = { t: G.t };
      if (this.sigReady && b === SIGS[this.sigReady].btn && this.phase === 'fight') { c.btn[b] = null; this.beginSig(this.sigReady); return; }
      if (b === 'elbow') { c.btn[b] = null; if (this.ground) this.trySub(f); else this.intentAttack(f, 'elbow'); return; }
      if (b === 'guard' && this.rule === 'noGuard') { this.floatText(f, 'NO GUARD TODAY', '#ff9a8a'); c.btn[b] = null; return; }
      if (b === 'guard') this.intentGuard(f, true);
      if (b === 'grapple') this.intentGrapple(f);
      if ((b === 'strike' || b === 'kick') && this.finReady(f) && b === this.finBtnFor(f)) { this.beginFinisher(); c.btn[b] = null; return; }
      if ((b === 'strike' || b === 'kick') && this.ground) this.groundButton(f, b);
      if ((b === 'strike' || b === 'kick') && !this.ground) { f.charging = { b, t: 0 }; }
    } else {
      const held = c.btn[b]; c.btn[b] = null;
      if (b === 'guard') this.intentGuard(f, false);
      if ((b === 'strike' || b === 'kick') && f.charging && f.charging.b === b && !this.ground) {
        const ch = f.charging; f.charging = null;
        if (cancelled) return;
        const heavy = ch.t >= .22;
        let type;
        if (b === 'strike') type = c.up ? 'uppercut' : c.down ? 'body' : heavy ? 'heavy' : 'jab';
        else type = c.up ? 'spinkick' : c.down ? 'legkick' : heavy ? 'hkick' : 'kick';
        this.intentAttack(f, type, SPECIALS.includes(type) ? 0 : Math.min(1, ch.t / .8));
      }
    }
  }
  // ------------------------------------------------------------ intents (shared by player & AI)
  intentAttack(f, type, charge = 0) {
    if (this.phase !== 'fight' || this.ground) return false;
    if (!f.free) { if (f.isPlayer) this.ctrl.buffer = { type, t: .22, charge }; return false; }
    return this.startAct(f, type, charge);
  }
  intentGuard(f, on) {
    if (on) { if (!f.guarding) { f.guarding = true; f.guardT = 0; } }
    else f.guarding = false;
  }
  intentGrapple(f) {
    if (this.phase !== 'fight') return;
    if (this.ground) { this.groundButton(f, 'grapple'); return; }
    f.sprawlT = .3; // late grapple = sprawl defence
    const d = Math.abs(f.x - f.opp.x);
    if (this.finReady(f) && this.finBtnFor(f) === 'grapple') { this.beginFinisher(); return; }
    if (!f.free) return;
    if (d <= ACT.takedown.rng) this.startAct(f, 'takedown');
    else if (d <= 64) this.startAct(f, 'shoot');
  }
  grappleLabel(f) {
    if (this.ground) return this.ground.top === f ? (this.finReady(f) ? 'FINISH' : 'ADVANCE') : 'SWEEP';
    const d = Math.abs(f.x - f.opp.x);
    return d <= ACT.takedown.rng ? 'TAKEDOWN' : d <= 64 ? 'SHOOT' : 'CLOSE IN';
  }
  startAct(f, type, charge = 0) {
    const A = ACT[type];
    if (!A) return false;
    const gassed = f.st < A.cost;
    let mult = gassed ? 1.35 : 1;
    const counter = (A.kind === 'strike' || A.kind === 'kick') && f.counterT > 0;
    if (counter) mult *= .6;
    if (type === 'kick' || type === 'hkick') f.st -= A.cost * (1 - f.stats.kick * .03); else f.st -= A.cost;
    if (f.st < 0) f.st = 0;
    f.act = { type, A, ph: 'st', t: 0, st: A.st * mult, ac: A.ac, rc: A.rc * (gassed ? 1.3 : 1), hit: false, gassed, counter, charge };
    f.regenDelay = .45; f.r.thrown++;
    if (A.heavy || A.snap) setTimeout(() => Audio_.sfx('swish', A.spin ? 1.3 : .8), Math.max(0, (A.st - .08) * 1000));
    if (gassed) f.r.gassed++;
    if (counter) f.counterT = 0;
    f.guarding = false;
    // opening tracking: first attack after a quiet spell (both read by the AI and used in explanations)
    if (A.kind !== 'ground') {
      if (this.simT - (f.lastAtkSim == null ? -9 : f.lastAtkSim) > .9 && f.isPlayer) this.recordOpening(type);
      f.lastAtkSim = this.simT;
      if (f.ai) f.ai.onSelfAct(type);
      if (f.opp.ai) f.opp.ai.seeStart(f, type);
    }
    return true;
  }
  recordOpening(type) {
    this.openings.push(type); if (this.openings.length > 8) this.openings.shift();
    const last4 = this.openings.slice(-4);
    const ai = this.o.ai;
    if (last4.length === 4 && last4.every(x => x === type) && this.D.read) {
      if (ai.read !== type) { ai.read = type; ai.readSince = this.simT; this.o.tells = 1.2; this.cornerShout(`They've seen that ${ACT[type].name} open four times. They're timing it now - start with something else.`, 'angry'); this.log.push({ t: this.simT, r: this.round, ev: 'read', type }); }
    } else if (ai.read && type !== ai.read) { ai.readLeft = (ai.readLeft || 2) - 1; if (ai.readLeft <= 0) { ai.read = null; ai.readLeft = 2; this.cornerShout('Good. You mixed it up - they lost the read.', 'amused'); } }
  }
  // ------------------------------------------------------------ main loop
  update(dt) {
    this.phaseT += dt;
    if (this.shout) { this.shout.t -= dt; if (this.shout.t <= 0) this.shout = null; }
    const step = 1 / 60;
    if (this.koSlow > 0) { this.koSlow -= dt; if (this.koSlow <= 0 && this.phase !== 'finTiming') this.timeScale = 1; }
    if (this.pendingPool) { const pp = this.pendingPool; pp.t -= dt; if (pp.t <= 0 && pp.f.state === 'down') { const h = this.jointW(pp.f, POSE.down, 'head'); (this.pools = this.pools || []).push({ x: h[0], y: FLOOR_Y + 1, r: 1, max: pp.big ? 15 + Math.random() * 4 : 6 + Math.random() * 3 }); this.pendingPool = null; } }
    if (this.splats) { for (const q of this.splats) q.t += dt; this.splats = this.splats.filter(q => q.t < q.life); }
    if (this.hitstop > 0) this.hitstop -= dt; // freeze-frame on big hits
    else {
      this.acc += dt * this.timeScale;
      let n = 0;
      while (this.acc >= step && n < 6) { this.sim(step); this.acc -= step; n++; }
    }
    this.keepInside(dt);
    this.recFrame();
    if (this.cfg.boss && !this.rage && this.phase === 'fight' && this.o.hp < 40 && this.o.state !== 'down') { // boss second wind
      this.rage = true; this.D.aggro *= 1.3; this.D.think *= .7; this.D.react *= .8;
      this.floatText(this.o, 'ENRAGED', '#ff5a4a'); Audio_.sfx('sting'); this.cornerShout("They're angry now. Stay calm, pick your shots.", 'vulnerable', 2.4);
    }
    if (this.rage && this.o.state !== 'down' && Math.random() < .35) this.parts.push({ x: this.o.x + rnd(-10, 10), y: FLOOR_Y - rnd(8, 60), vx: rnd(-6, 6), vy: -30, g: -20, t: .5, c: Math.random() < .5 ? '#ff3a2a' : '#ffb04a' });
    // camera
    const mid = (this.p.x + this.o.x) / 2;
    const tx = clamp(mid - G.W / 2, -10, WORLD_W - G.W + 10);
    this.camX += (tx - this.camX) * Math.min(1, dt * 6);
    const pdt = this.hitstop > 0 ? dt * .15 : dt * Math.max(.35, this.timeScale);
    for (const q of this.parts) {
      q.x += q.vx * pdt; q.y += q.vy * pdt; q.vy += (q.g || 160) * pdt; q.t -= pdt;
      if (q.fl && q.vy > 0 && q.y >= q.fl) { // blood drop lands on the mat
        q.t = 0;
        this.stains.push({ x: q.x, y: q.fl, w: q.s > 1 ? 2 + (Math.random() * 2 | 0) : 1 + (Math.random() * 2 | 0), c: Math.random() < .5 ? '#6e0a12' : '#80101a' });
        if (this.stains.length > 140) this.stains.shift();
      }
    }
    this.parts = this.parts.filter(q => q.t > 0);
    for (const r of this.rings) r.t -= dt;
    for (const k of this.streaks) k.t -= dt;
    this.streaks = this.streaks.filter(k => k.t > 0);
    this.rings = this.rings.filter(r => r.t > 0);
    for (const q of this.texts) { q.t -= dt; q.y -= 10 * dt; }
    this.texts = this.texts.filter(q => q.t > 0);
  }
  sim(dt) {
    this.simT = (this.simT || 0) + dt;
    const P = this.phase;
    if (P === 'pick') { this.animate(dt); return; }
    if (P === 'sub') { this.updSub(dt); this.animate(dt); return; }
    if (P === 'intro') { this.updIntro(dt); this.animate(dt); return; }
    if (P === 'ready') { this.updReady(dt); this.animate(dt); return; }
    if (P === 'knockdown') { this.updKnockdown(dt); this.animate(dt); return; }
    if (P === 'roundEnd') { // ref steps between them, both walk back to their corners
      for (const f of [this.p, this.o]) if (f.state !== 'down') { const tx = f === this.p ? WORLD_W / 2 - 60 : WORLD_W / 2 + 60, d = tx - f.x; f.vx = Math.abs(d) > 2 ? 24 : 0; f.x += clamp(d, -24 * dt, 24 * dt); f.walkPh += dt * Math.abs(f.vx) / 22; }
      this.ref.tx = (this.p.x + this.o.x) / 2;
    }
    if (P === 'roundEnd' || P === 'corner' || P === 'result' || P === 'over') { this.animate(dt); if (P === 'roundEnd' && this.phaseT > 2.2) this.toCorner(); return; }
    if (P === 'finisher') { this.updFinisher(dt); return; }
    if (P === 'sig') { this.updSig(dt); return; }
    if (P === 'finTiming') { this.updFinTiming(dt); }
    // FIGHT
    if (P === 'fight') {
      this.clock -= dt;
      if (this.clock <= 10 && this.clock + dt > 10) Audio_.sfx('tenSec');
      if (this.clock <= 0) { this.clock = 0; this.endRound(); return; }
    }
    const fs = [this.p, this.o];
    // player continuous input
    const c = this.ctrl, f = this.p;
    if (f.isPlayer) {
      if (f.charging) { f.charging.t += dt; if (f.charging.t > 1.0) { const b = f.charging.b; f.charging = null; this.intentAttack(f, b === 'strike' ? 'heavy' : 'hkick', 1); } }
      if (c.buffer) { c.buffer.t -= dt; if (f.free && !this.ground) { this.startAct(f, c.buffer.type, c.buffer.charge); c.buffer = null; } else if (c.buffer.t <= 0) c.buffer = null; }
      if (c.btn.guard && !f.guarding && f.free) this.intentGuard(f, true);
      f.moveIn = this.ground ? 0 : c.move * f.facing; // + = toward opponent
    }
    for (const a of fs) if (a.ai && (P === 'fight')) a.ai.update(dt);
    if (this.ground) this.updGround(dt);
    for (const a of fs) this.updFighter(a, dt);
    // separation and fence
    if (!this.ground) {
      const d = this.o.x - this.p.x, s = Math.sign(d) || 1;
      if (Math.abs(d) < MIN_SEP) {
        const push = MIN_SEP - Math.abs(d), pd = this.p.state === 'down', od = this.o.state === 'down';
        if (od && !pd) this.p.x -= s * push; else if (pd && !od) this.o.x += s * push; // the one on the floor stays put
        else { this.p.x -= s * push / 2; this.o.x += s * push / 2; }
      }
      for (const a of fs) a.x = clamp(a.x, FENCE_L, FENCE_R);
      if (Math.abs(this.o.x - this.p.x) < MIN_SEP - .5) { if (this.p.x <= FENCE_L + .1 || this.o.x >= FENCE_R - .1) { if (this.p.x < this.o.x) { this.o.x = this.p.x + MIN_SEP; } else { this.p.x = this.o.x + MIN_SEP; } } }
      this.p.facing = this.o.x > this.p.x ? 1 : -1; this.o.facing = -this.p.facing;
    }
    // hits
    for (const a of fs) if (a.act && a.act.ph === 'ac' && !a.act.hit) this.resolve(a, a.opp);
    this.animate(dt);
    this.checkFinisherReady();
    this.checkSig();
  }
  updFighter(f, dt) {
    const S = f.stats;
    f.flash = Math.max(0, f.flash - dt); f.tells = Math.max(0, f.tells - dt);
    f.stun = Math.max(0, f.stun - dt * 12);
    f.counterT = Math.max(0, f.counterT - dt); f.sprawlT = Math.max(0, f.sprawlT - dt);
    f.dmgTrail += (f.hp - f.dmgTrail) * Math.min(1, dt * 2.5);
    if (f.hitT > 0) { f.hitT -= dt; }
    f.legDmg = Math.max(0, f.legDmg - dt * .02);
    if (f.caughtT > 0) { f.caughtT -= dt; if (f.caughtT <= 0) { f.caughtT = 0; f.hitT = .15; if (f.opp.isPlayer) this.floatText(f, 'FREED THE LEG', '#c9d6e6'); } }
    if (f.react) {
      const R = f.react; R.t += dt;
      if (R.k === 'stumble') f.x += R.dir * (R.dist / R.d) * dt * 1.6 * Math.max(0, 1 - R.t / R.d);
      if (R.k === 'fence') f.x += clamp(R.fx - f.x, -90 * dt, 90 * dt);
      if (R.k === 'fence' && R.t > .12 && !R.bang) { R.bang = true; Audio_.sfx('fence'); }
      if (R.t >= R.d) { f.react = null; }
    }
    if (f.blockT > 0) f.blockT -= dt;
    if (f.guarding) f.guardT += dt;
    // stamina
    f.regenDelay -= dt;
    if (f.regenDelay <= 0) {
      let rg = 9 * (1 + S.cardio * .06);
      if (f.guarding) rg = 2.5; else if (Math.abs(f.vx) > 5) rg *= .7;
      rg *= f.perk.regen;
      f.st = Math.min(100 - (100 - f.hp) * .25, f.st + rg * dt);
    }
    if (f.guarding) f.st = Math.max(0, f.st - dt * 1.5);
    // action phases
    const a = f.act;
    if (a) {
      a.t += dt;
      if (a.ph === 'st') { if (a.A.dash) f.x += f.facing * a.A.dash * dt; if (a.t >= a.st) { a.ph = 'ac'; a.t = 0; } }
      else if (a.ph === 'ac') { if (a.A.dash) f.x += f.facing * a.A.dash * .5 * dt; if (a.t >= a.ac) { if (!a.hit) this.whiff(f); a.ph = 'rc'; a.t = 0; } }
      else if (a.ph === 'rc') { if (a.t >= a.rc) { f.act = null; f.lastAtkT = G.t; } }
    }
    // movement
    if (!this.ground && f.state !== 'down') {
      let want = 0;
      if (f.free && !f.guarding) want = (f.moveIn > 0 ? f.moveIn * 52 : f.moveIn * 46) * (f.spd || 1);
      else if (f.free && f.guarding) want = f.moveIn * 22;
      if (f.tired) want *= .75;
      if (f.legDmg > 0) want *= 1 - Math.min(.3, f.legDmg * .06);
      f.vx += (want - f.vx) * Math.min(1, dt * 14);
      f.x += f.vx * f.facing * dt;
      if (f.vx > 8) f.r.agg += dt;
      f.walkPh += dt * Math.abs(f.vx) / 22;
      f.atFence = f.x - FENCE_L < 14 || FENCE_R - f.x < 14;
    } else f.vx = 0;
  }
  whiff(f) {
    const a = f.act, A = a.A;
    if (A.kind === 'ground') return;
    a.rc += A.miss; f.r.missAny++;
    if (a.type === 'heavy') { f.r.missHeavy++; f.r.missLog.push({ t: this.clock, k: 'heavy strike' }); }
    if (A.kind === 'kick') { f.r.missKick++; f.r.missLog.push({ t: this.clock, k: A.name }); }
    else if (a.type === 'uppercut') f.r.missLog.push({ t: this.clock, k: 'uppercut' });
    if (A.kind === 'grapple') f.r.missLog.push({ t: this.clock, k: 'takedown' });
    if (A.heavy) Audio_.sfx('whiff');
    if (f.isPlayer && A.heavy) this.floatText(f, 'OPEN!', '#ff8a6a');
    if (f.opp.ai) f.opp.ai.seeWhiff(f);
  }
  resolve(att, def) {
    const a = att.act, A = a.A;
    if (A.kind === 'ground') return;
    const d = Math.abs(att.x - def.x);
    if (d > A.rng + (a.counter ? 4 : 0)) return;
    if (def.state === 'down') return;
    a.hit = true;
    const D = this.D;
    if (A.kind === 'grapple') {
      const defStriking = def.act && def.act.ph === 'ac' && (def.act.A.kind === 'strike' || def.act.A.kind === 'kick');
      const stuff = def.sprawlT > 0 && !(def.act && def.act.ph !== 'rc') || (def.st > att.st + 35 && Math.random() < .3 - att.stats.wres * .04 + def.stats.wres * .04);
      if (defStriking) { a.hit = false; return; }
      if (stuff) { a.rc += .45; this.floatText(def, 'SPRAWL!', '#9fd3ff'); Audio_.sfx('block'); att.st = Math.max(0, att.st - 6); if (def.isPlayer) this.log.push({ r: this.round, ev: 'sprawl' }); return; }
      this.startGround(att, def); return;
    }
    if (def.guarding && !(def.act)) {
      if (def.guardT <= PARRY_WIN) {
        // PARRY: perfect timing opens a counter window
        a.rc += .3; att.hitT = .18; def.counterT = COUNTER_WIN; def.r.parries++;
        if (!((def.isPlayer || def.human2) && A.kind === 'kick' && att.hp <= 45 && !this.sigUsed && !this.cfg.noFinisher)) this.floatText(def, 'PARRY', '#9fd3ff');
        Audio_.sfx('parry'); this.spark(def, '#9fd3ff', 6);
        if (def.isPlayer) this.cornerTipOnce('parry', 'That timing! Now answer - Strike while the window is open.');
        if ((def.isPlayer || def.human2) && A.kind === 'kick' && att.hp <= 45 && !this.sigUsed && !this.cfg.noFinisher) { att.caughtT = 1.1; att.act = null; att.x = def.x + def.facing * 38; this.floatText(att, 'LEG CAUGHT', '#ffe27a'); Audio_.sfx('block'); }
        if (def.ai) def.ai.onParry();
        return;
      }
      const chip = A.dmg * (A.kind === 'kick' ? .3 : .15) * DMG_SCALE;
      def.hp -= chip; def.st = Math.max(0, def.st - (3 + A.dmg * .6)); def.blockT = .12; def.r.blocked++;
      Audio_.sfx('block'); this.spark(def, '#c9d6e6', 3);
      if (A.heavy && def.st <= 0) { def.guarding = false; def.hitT = .45; this.floatText(def, 'GUARD BROKEN', '#ff8a6a'); }
      if (def.hp <= 0) def.hp = 1;
      return;
    }
    // clean hit
    const S = att.stats;
    let dmg = A.dmg * (1 + (A.kind === 'kick' ? S.kick : S.str) * .045), stun = A.stun;
    if (a.gassed) { dmg *= .6; stun *= .6; }
    if (att.tired) dmg *= .8;
    if (def.tired) { dmg *= 1.15; stun *= 1.2; }
    if (a.charge) { dmg *= 1 + a.charge * .2; stun *= 1 + a.charge * .25; }
    let tag = null;
    if (a.counter) { dmg *= 1.6; stun *= 1.7; tag = 'COUNTER!'; att.r.counters++; att.fin.counters++; this.log.push({ r: this.round, who: att.side, ev: 'counter' }); }
    else if (def.act && def.act.ph === 'st') { dmg *= 1.3; stun *= 1.3; tag = 'CAUGHT!'; def.act = null; }
    if (def.act && def.act.ph !== 'st') def.act = null;
    dmg *= (att.isPlayer ? D.pdmg : D.odmg) * DMG_SCALE; stun *= STUN_SCALE;
    dmg *= (A.kind === 'kick' ? att.perk.kdmg : att.perk.pdmg) * def.perk.armor;
    if (this.rule === 'kicksOnly' && att.isPlayer && A.kind !== 'kick') { dmg *= .2; stun *= .3; }
    def.hp -= dmg; def.stun += stun; def.hitT = A.heavy ? .42 : A.snap ? .32 : .22; def.flash = .08;
    def.hitPose = A.hitPose || 'recoil'; def.caughtT = 0;
    def.x -= att.facing * (A.heavy ? 9 : A.snap ? 6 : 3);
    if (A.drain) def.st = Math.max(0, def.st - A.drain * (def.tired ? .7 : 1));
    if (A.low === 'leg') { def.legDmg = Math.min(5, def.legDmg + 1); if (def.legDmg >= 3 && !def.limpShown) { def.limpShown = true; this.floatText(def, 'LEG HURT', '#ff9a6a'); } }
    if (SPECIALS.includes(a.type)) { att.r.specials = att.r.specials || {}; att.r.specials[a.type] = 1; }
    att.r.landed++; att.r.dmg += dmg; def.r.absorbed += dmg;
    if (A.heavy) att.r.heavyLanded++;
    if (A.kind === 'kick') { att.r.kicksLanded++; def.r.absorbedKicks++; if (d >= 38) att.fin.rangeKicks++; }
    if (def.atFence) att.fin.fenceHits++;
    // hits in a row (used by 'answerBack')
    if (this.simT - def.lastHitT < 1.4) def.hitsInRow++; else def.hitsInRow = 1;
    def.lastHitT = this.simT;
    if (def.ai) def.ai.onHit();
    this.impact(att, def, A, a, dmg, tag);
    this.log.push({ r: this.round, who: att.side, ev: 'hit', type: a.type, dmg, t: this.clock });
    if (def.hp <= 0) { def.hp = 0; this.knockdown(def, true); return; }
    if (def.stun >= 100 || (A.heavy && def.hp < 10 && Math.random() < .5)) this.knockdown(def, false);
  }
  spark(f, col, n, hy = FLOOR_Y - 50) { const hx = f.x - f.facing * 2; for (let i = 0; i < n; i++) this.parts.push({ x: hx + rnd(-3, 3), y: hy + rnd(-6, 6), vx: rnd(-60, 60) - f.facing * 30, vy: rnd(-80, 10), t: rnd(.15, .35), c: col }); }
  // everything you see, hear and feel when a clean shot lands
  impact(att, def, A, a, dmg, tag) {
    const big = A.heavy || a.counter || (A.snap && dmg > 3), hy = A.low === 'leg' ? FLOOR_Y - 16 : A.low === 'body' ? FLOOR_Y - 36 : FLOOR_Y - 50;
    // sound: a different layer for head, body and leg
    if (A.low === 'body') Audio_.sfx('body', 1);
    else if (A.low === 'leg') Audio_.sfx('leg', 1);
    else if (A.cut) { Audio_.sfx('elbow', 1); Audio_.sfx('jab', .6); }
    else if (A.snap) { Audio_.sfx('snap', 1); if (A.heavy) Audio_.sfx('heavy', .9); }
    else Audio_.sfx(A.heavy || a.counter ? 'heavy' : 'jab', A.heavy ? 1 : .8);
    if (big) Audio_.sfx('ooh', A.heavy && a.counter ? 1.3 : 1);
    // sparks + an impact ring at the contact point
    const hx = def.x - def.facing * 3;
    this.spark(def, big ? '#ffe27a' : A.low === 'body' ? '#cfe8ff' : '#ffffff', big ? 12 : 5, hy);
    this.rings.push({ x: hx, y: hy, t: big ? .2 : .12, d: big ? .2 : .12, r: big ? 16 : 8, c: big ? '#ffe27a' : '#ffffff' });
    // blood: head shots only, more as the face wears damage
    if (Settings.data.blood && !A.low) {
      const worn = def.hp < 45 ? 2 : def.hp < 70 ? 1 : 0;
      const n = A.cut ? 2 + (big ? 1 : 0) : big ? 2 + (worn >= 2 ? 1 : 0) : (Math.random() < .12 + worn * .12 ? 1 : 0); // a couple of dark flecks, never a fountain
      this.bleed(def, n, big ? 1.1 : .8);
      if (big || worn) def.bleedT = Math.max(def.bleedT, 1.5 + worn);
    }
    if (tag) this.floatText(def, tag, '#ffe27a');
    // weight: freeze-frame, then shake
    if (big) this.hitstop = Math.max(this.hitstop, a.counter && A.heavy ? .11 : A.heavy ? .08 : .06); // tiny pause; shake is saved for finishers
    else if (A.low === 'body' || A.low === 'leg') this.hitstop = Math.max(this.hitstop, .035);
    if (G.haptic) G.haptic(big ? 25 : 8);
    if ((att.isPlayer || att.human2) && A.low === 'body') att.sig.bodies++;
    if ((att.isPlayer || att.human2) && A.low === 'leg') att.sig.legs++;
    if ((att.isPlayer || att.human2) && A === ACT.elbow) att.sig.elbows = (att.sig.elbows || 0) + 1;
    // weight: big shots move people. How depends on the stamina they have left.
    if (def.hp > 0 && ((a.counter && A.heavy) || (A.snap && dmg > 3) || (A.heavy && def.stun > 45))) this.stagger(def, att);
  }
  stagger(def, att) {
    const dir = att.facing, st = def.st, d = def.react;
    const fenceX = dir > 0 ? FENCE_R : FENCE_L, room = Math.abs(fenceX - def.x);
    let R;
    if (st <= 25) R = { k: 'knee', d: 1.05 };                                  // empty tank: down to one knee, then back up
    else if (room < 36) R = { k: 'fence', d: .8, fx: fenceX - dir * 4 };          // catches themselves on the fence
    else R = { k: 'stumble', d: st > 55 ? .42 : .6, dist: st > 55 ? 11 : 20, dir }; // one step back, two if tiring
    if (d && d.k === 'knee' && R.k !== 'knee') return;
    def.react = Object.assign({ t: 0 }, R); def.hitT = Math.max(def.hitT, R.d);
    if (R.k === 'knee') { Audio_.sfx('thud', .5); this.floatText(def, 'ONE KNEE', '#ff9a6a'); }
  }
  keepInside(dt) {
    for (const f of [this.p, this.o]) {
      if (f.state === 'down') { // they fall backwards: keep the head inside the fence (a short slide while falling, then still)
        const reach = 44, lo = FENCE_L + reach - 6, hi = FENCE_R - reach + 6;
        const want = f.facing > 0 ? Math.max(f.x, lo) : Math.min(f.x, hi);
        f.downFix = (f.downFix || 0) + dt;
        if (f.downFix < .6) f.x += clamp(want - f.x, -120 * dt, 120 * dt);
      } else f.downFix = 0;
      f.x = clamp(f.x, FENCE_L, FENCE_R);
      if (f.state === 'down') f.vx = 0;
    }
    this.ref.x = clamp(this.ref.x, FENCE_L - 8, FENCE_R + 8); this.ref.tx = clamp(this.ref.tx, FENCE_L - 8, FENCE_R + 8);
  }
  koPool(f, big) { // the knocked-out fighter, and a dark pool spreading under their head
    if (!Settings.data.blood) return;
    this.pools = this.pools || [];
    this.pendingPool = { f, t: .45, big };
    this.bleed(f, 3, 1.1);
  }
  bleed(f, n, pow = 1) {
    const h = f.pose ? this.jointW(f, f.pose, 'head') : [f.x, FLOOR_Y - 52], hx = h[0] - f.facing * 1, hy = h[1] + 2, away = -f.facing;
    for (let i = 0; i < n; i++) this.parts.push({ x: hx + rnd(-2, 2), y: hy + rnd(-3, 3), vx: away * rnd(15, 85) * pow + rnd(-15, 15), vy: rnd(-95, -15) * pow, g: 330, t: 2, c: BLOOD_C[i % 4], s: Math.random() < .35 ? 2 : 1, fl: FLOOR_Y + rnd(-2, 7) });
  }
  // finisher gore: a heavy burst, a fine mist, streaks on the mat and drops on the "camera"
  gore(f, n, pow = 1, splat = 0) {
    if (!Settings.data.blood) return;
    const h = this.jointW(f, f.pose, 'head'), away = -f.facing;
    for (let i = 0; i < n; i++) {
      const big = Math.random() < .4;
      this.parts.push({ x: h[0] + rnd(-3, 3), y: h[1] + rnd(-3, 4), vx: away * rnd(20, 150) * pow + rnd(-30, 30), vy: rnd(-150, -10) * pow, g: 360, t: 2.4, c: BLOOD_C[i % 4], s: big ? (Math.random() < .3 ? 3 : 2) : 1, fl: FLOOR_Y + rnd(-3, 8) });
    }
    for (let i = 0; i < n; i++) this.parts.push({ x: h[0], y: h[1], vx: rnd(-60, 60), vy: rnd(-70, 10), g: 40, t: rnd(.2, .45), c: '#a01822', s: 1 }); // mist, never lands
    for (let i = 0; i < Math.ceil(n / 4); i++) this.stains.push({ x: f.x + away * rnd(4, 40), y: FLOOR_Y + rnd(-2, 7), w: 2 + (Math.random() * 5 | 0), c: BLOOD_C[i % 4] });
    while (this.stains.length > 220) this.stains.shift();
    this.splats = this.splats || [];
    for (let i = 0; i < splat; i++) this.splats.push({ x: rnd(20, G.W - 20), y: rnd(24, G.H - 40), r: rnd(3, 9), t: 0, life: rnd(2.2, 3.2), seed: Math.random() * 1000 | 0 });
  }
  drawSplats(ctx) {
    if (!this.splats || !this.splats.length) return;
    for (const p of this.splats) {
      const a = Math.min(1, (p.life - p.t) / .8), r = seeded(p.seed);
      ctx.globalAlpha = .85 * a;
      Gfx.circle(ctx, p.x, p.y, p.r, '#6e0a12'); Gfx.circle(ctx, p.x - p.r * .25, p.y - p.r * .25, p.r * .55, '#8a0e18');
      for (let k = 0; k < 6; k++) { const an = r() * 6.28, d = p.r + 2 + r() * p.r; Gfx.circle(ctx, p.x + Math.cos(an) * d, p.y + Math.sin(an) * d, 1 + r() * 1.6, '#6e0a12'); }
      const drip = Math.min(26, p.t * 10) * (p.r / 9); Gfx.rect(ctx, Math.round(p.x + p.r * .3), Math.round(p.y), 2, Math.round(p.r * .6 + drip), '#640a10');
      Gfx.circle(ctx, p.x + p.r * .3 + 1, p.y + p.r * .6 + drip, 1.5, '#640a10');
    }
    ctx.globalAlpha = 1;
  }
  floatText(f, s, c) { const n = this.texts.filter(q => q.t > .55 && Math.abs(q.x - f.x) < 40).length; this.texts.push({ x: f.x, y: FLOOR_Y - 72 - n * 9, s, c, t: .9 }); }
  cornerShout(s, expr = 'neutral', t = 4.2) { this.shout = { s, expr, t, who: this.cfg.spar ? 'ada' : this.cornerName }; }
  cornerTipOnce(key, s) { this.tipped = this.tipped || {}; if (this.tipped[key]) return; this.tipped[key] = 1; this.cornerShout(s, 'amused', 3); }

  // ------------------------------------------------------------ ground game
  startGround(top, bot) {
    this.ground = { top, bot, pos: 0, standP: 0, t: 0, idle: 0, streak: 0 };
    top.act = null; bot.act = null; bot.guarding = false; top.guarding = false;
    bot.state = 'ground'; top.state = 'ground'; bot.hitT = 0; top.hitT = 0;
    top.r.tds++; bot.r.tdAgainst++; top.fin.tds++;
    top.x = bot.x - bot.facing * 0 + (top.x < bot.x ? -10 : 10);
    Audio_.sfx('thud');
    this.floatText(bot, 'TAKEDOWN', '#e8b923');
    this.log.push({ r: this.round, who: top.side, ev: 'td' });
    if (bot.isPlayer) this.cornerTipOnce('ground', 'On your back! Kick to push off, or hold the pad up to stand. Sweep when they over-reach.');
    if (top.isPlayer) this.cornerTipOnce('groundTop', 'Good! Grapple advances your position. Strike to pound. Guard keeps your base.');
  }
  groundButton(f, b) {
    const g = this.ground; if (!g || !f.free) return;
    const top = g.top === f;
    if (top) {
      if (b === 'strike') this.startAct(f, 'pound');
      if (b === 'grapple') { if (this.finReady(f)) { this.beginFinisher(); return; } this.startAct(f, 'advance'); }
    } else {
      if (b === 'strike') this.startAct(f, 'punchup');
      if (b === 'kick') this.startAct(f, 'kickoff');
      if (b === 'grapple') this.startAct(f, 'sweep');
    }
  }
  updGround(dt) {
    const g = this.ground; g.t += dt; g.idle += dt;
    const { top, bot } = g;
    const aiF = top.ai && !top.ai.human ? top : bot.ai && !bot.ai.human ? bot : null;
    if (aiF && aiF.free && !this.cfg.scout) {
      const rate = aiF === top ? (g.pos >= 1 && aiF.opp.hp < 60 ? .22 + (g.pos === 2 ? .12 : 0) : 0) : (aiF.opp.hp < 40 ? .05 : 0);
      if (rate && Math.random() < rate * dt * [.5, 1, 1.4][this.diffIdx]) { this.trySub(aiF); if (this.phase === 'sub') return; }
    }
    g.top.r.ctrl += dt;
    // positions
    const dir = top.x < bot.x ? 1 : -1; // top's side relative to bottom
    top.facing = dir; bot.facing = -dir;
    const tx = bot.x - dir * (g.pos === 2 ? 2 : g.pos === 1 ? 8 : 13);
    top.x += (tx - top.x) * Math.min(1, dt * 8);
    // bottom standing pressure
    if (bot.isPlayer && this.ctrl.up) g.standP += dt * (top.guarding ? 9 : 20);
    if (bot.ai && bot.ai.wantStand) g.standP += dt * (top.guarding ? 9 : 20);
    if (top.isPlayer && Math.abs(this.ctrl.move) > .5 && Math.sign(this.ctrl.move) === Math.sign(top.x - bot.x)) { g.disengage = (g.disengage || 0) + dt; if (g.disengage > .5) { this.endGround('disengage'); return; } } else g.disengage = 0;
    // action resolution on ground
    for (const f of [top, bot]) {
      const a = f.act; if (!a || a.ph !== 'ac' || a.hit) continue;
      a.hit = true;
      const other = f === top ? bot : top;
      if (a.type === 'pound') {
        let dmg = ACT.pound.dmg * (1 + g.pos * .35) * (1 + f.stats.str * .04) * (f.isPlayer ? this.D.pdmg : this.D.odmg) * DMG_SCALE;
        dmg *= f.perk.pdmg * bot.perk.armor; if (this.rule === 'kicksOnly' && f.isPlayer) dmg *= .2;
        if (bot.guarding) { dmg *= .25; Audio_.sfx('block'); bot.r.blocked++; g.streak = 0; }
        else { Audio_.sfx('jab'); this.spark(bot, '#fff', 4); g.streak++; f.r.landed++; f.r.dmg += dmg; bot.r.absorbed += dmg; bot.stun += ACT.pound.stun * STUN_SCALE; bot.flash = .06; }
        bot.hp -= dmg; g.idle = 0;
        if (bot.hp <= 0) { bot.hp = 0; this.stoppage(f, bot, 'TKO'); return; }
        if (g.pos === 2 && g.streak >= 4 && bot.hp < 40) { this.stoppage(f, bot, 'TKO'); return; }
      }
      if (a.type === 'advance') {
        const blocked = (bot.act && bot.act.type === 'sweep' && bot.act.ph !== 'rc') || (bot.act && bot.act.type === 'kickoff' && bot.act.ph === 'ac');
        if (!blocked && g.pos < 2) { g.pos++; g.idle = 0; this.floatText(bot, g.pos === 2 ? 'MOUNT' : 'SIDE', '#e8b923'); Audio_.sfx('step'); if (g.pos === 2) top.fin.mounted = true; }
        else this.floatText(bot, 'HELD', '#c9d6e6');
      }
      if (a.type === 'punchup') { if (!top.guarding) { const dmg = ACT.punchup.dmg * DMG_SCALE * f.perk.pdmg * top.perk.armor; top.hp -= dmg; f.r.landed++; f.r.dmg += dmg; Audio_.sfx('jab', .5); g.streak = 0; } else Audio_.sfx('block'); }
      if (a.type === 'kickoff') { g.standP += top.guarding ? 14 : 34; g.streak = 0; Audio_.sfx('step'); if (g.pos > 0 && !top.guarding && Math.random() < .5) { g.pos--; this.floatText(bot, 'SPACE', '#9fd3ff'); } }
      if (a.type === 'sweep') {
        const open = top.act && top.act.ph === 'rc' || (!top.guarding && Math.random() < .32 + bot.stats.wres * .05 - top.stats.wres * .03);
        if (open) { this.floatText(bot, 'REVERSAL!', '#ffe27a'); Audio_.sfx('thud'); g.top = bot; g.bot = top; g.pos = 0; g.streak = 0; g.standP = 0; bot.r.tds++; top.act = null; this.log.push({ r: this.round, who: bot.side, ev: 'sweep' }); return; }
        else { a.rc += .2; this.floatText(bot, 'BASED OUT', '#c9d6e6'); }
      }
    }
    if (g.standP >= 100) { this.endGround('stand'); return; }
    if (g.idle > 4.5 || g.t > 11) { this.endGround('ref'); return; }
  }
  endGround(why) {
    const g = this.ground; this.ground = null;
    for (const f of [g.top, g.bot]) { f.state = 'idle'; f.act = null; f.hitT = 0; f.guarding = false; }
    const mid = (g.top.x + g.bot.x) / 2;
    const dir = g.top.x < g.bot.x ? -1 : 1;
    g.top.x = clamp(mid + dir * 19, FENCE_L, FENCE_R); g.bot.x = clamp(mid - dir * 19, FENCE_L, FENCE_R);
    if (Math.abs(g.top.x - g.bot.x) < 36) { if (g.top.x < g.bot.x) g.bot.x = g.top.x + 36; else g.bot.x = g.top.x - 36; }
    this.floatText(g.bot, why === 'ref' ? 'STAND UP!' : why === 'disengage' ? 'BACK UP' : 'UP!', '#f4efe1');
    if (why === 'ref') { this.ref.wave = .8; }
  }
  // ------------------------------------------------------------ knockdowns / stoppages
  knockdown(f, ko) {
    f.act = null; f.state = 'down'; f.guarding = false; f.stun = 0; f.flash = 0; f.kd++; f.kdRound++; f.opp.r.kd++; f.charging = null; // no white silhouette - just the fighter, out cold
    f.getUp = 0; f.downT = 0;
    if (this.ground) { this.ground = null; f.opp.state = 'idle'; }
    Audio_.sfx('thud'); Audio_.sfx('cheer', 1.2);
    const finalBlow = ko || f.kdRound >= 3 || f.hp < 12;
    Audio_.sfx(finalBlow ? 'ko' : 'ooh', finalBlow ? 1 : 1.3);
    if (!Settings.data.reducedMotion) { this.timeScale = finalBlow ? .25 : .45; this.koSlow = finalBlow ? 1.1 : .45; }
    if (finalBlow) this.koPool(f);
    if (Settings.data.blood) this.bleed(f, finalBlow ? 3 : 2, 1);
    f.react = null; f.caughtT = 0; f.dy = 0; f.rot = 0;
    this.log.push({ r: this.round, who: f.opp.side, ev: 'kd', t: this.clock });
    if (ko) { this.stoppage(f.opp, f, 'KO'); return; }
    if (f.kdRound >= 3 || f.hp < 12) { this.stoppage(f.opp, f, 'TKO'); return; }
    this.phase = 'knockdown'; this.phaseT = 0; this.downF = f; this.count = 0;
    this.ref.tx = f.x; this.floatText(f, 'KNOCKDOWN', '#ff6a6a');
    f.opp.act = null; f.opp.guarding = false;
    if (f.isPlayer) this.cornerShout('Get up! Tap the buttons - all of them!', 'angry', 3);
  }
  updKnockdown(dt) {
    const f = this.downF;
    f.downT += dt;
    // other fighter walks to a neutral spot
    const o = f.opp, away = f.x < WORLD_W / 2 ? 1 : -1, tx = clamp(f.x + away * 70, FENCE_L, FENCE_R);
    o.x += clamp(tx - o.x, -40 * dt, 40 * dt);
    o.facing = f.x > o.x ? 1 : -1;
    const prevCount = Math.floor(this.count);
    this.count += dt;
    if (Math.floor(this.count) !== prevCount) Audio_.sfx('ui');
    let need;
    if (f.isPlayer || f.human2) need = 6 + (100 - f.hp) * .12 - f.downT * 2.2;
    else { const base = [3.2, 4.6, 5.6][this.diffIdx]; f.aiUp = f.aiUp || (base + (100 - f.hp) * .055 + rnd(-.6, .6)); need = f.aiUp - f.downT; f.getUp = 0; }
    if (f.isPlayer || f.human2 ? f.getUp >= need : need <= 0) {
      if (this.count < 9.5) { f.state = 'idle'; f.aiUp = 0; f.hitT = .3; this.phase = 'fight'; this.phaseT = 0; this.floatText(f, 'UP AT ' + Math.max(1, Math.floor(this.count)), '#f4efe1'); f.st = Math.max(f.st, 30); this.ref.tx = (this.p.x + this.o.x) / 2; return; }
    }
    if (this.count >= 10) this.stoppage(f.opp, f, 'KO');
  }
  stoppage(w, l, method) {
    if (this.recStop < 0) this.recStop = this.rec.length;
    l.state = 'down'; l.act = null; this.ground = null; w.state = 'idle'; w.act = null;
    this.ref.tx = l.x; this.ref.wave = 2.5;
    this.phase = 'over'; this.phaseT = 0;
    Audio_.sfx('bell', 3); Audio_.sfx('cheer', 1.5);
    setTimeout(() => this.finish({ win: w.isPlayer || (this.cfg.scout && w === this.p), method, round: this.round, time: this.roundLen - this.clock }), 2200);
  }
  // ------------------------------------------------------------ rounds
  startReady() { this.phase = 'ready'; this.phaseT = 0; this.p.state = 'idle'; this.o.state = 'idle'; Audio_.sfx('bell', 1); }
  updIntro(dt) {
    // fighters walk in from the edges in their robes
    const t = this.phaseT;
    if (t < .05) { this.p.x = FENCE_L + 6; this.o.x = FENCE_R - 6; Audio_.sfx('announcer'); }
    const tp = WORLD_W / 2 - 46, to = WORLD_W / 2 + 46;
    for (const [f, tx] of [[this.p, tp], [this.o, to]]) { const d = tx - f.x; f.vx = Math.abs(d) > 1 ? 30 : 0; f.x += clamp(d, -30 * dt, 30 * dt); f.walkPh += dt * Math.abs(f.vx) / 22; }
    if (t > (this.cfg.introLen || 4.2)) this.startReady();
  }
  updReady(dt) { if (this.phaseT > 1.6) { this.phase = 'fight'; this.phaseT = 0; Audio_.sfx('bell', 1); this.simT0 = this.simT; } }
  endRound() {
    this.phase = 'roundEnd'; this.phaseT = 0; this.ground = null; this.sigReady = null;
    this.timeScale = 1; this.koSlow = 0; this.hitstop = 0;
    for (const f of [this.p, this.o]) { f.act = null; f.state = 'idle'; f.guarding = false; f.charging = null; f.react = null; f.caughtT = 0; f.hitT = 0; f.blockT = 0; f.dy = 0; f.rot = 0; }
    this.ref.wave = 1.4; this.ref.tx = (this.p.x + this.o.x) / 2; this.shout = null;
    Audio_.sfx('bell', 3);
    this.scoreRound();
  }
  scoreRound() {
    const pr = this.p.r, or = this.o.r;
    const judges = [{ dmg: 1, land: .3, td: 2.5, ctrl: .25, agg: .15 }, { dmg: .55, land: 1, td: 2.5, ctrl: .2, agg: .5 }, { dmg: .6, land: .4, td: 5, ctrl: .7, agg: .1 }];
    judges.forEach((j, i) => {
      const s = r => j.dmg * r.dmg + j.land * r.landed + j.td * r.tds + j.ctrl * r.ctrl + j.agg * r.agg + r.kd * 18 + r.parries * .8;
      const a = s(pr) + rnd(-.8, .8), b = s(or) + rnd(-.8, .8);
      let card;
      if (Math.abs(a - b) < .35) card = [10, 10];
      else if (a > b) card = [10, (pr.kd >= 1 && a - b > 14) || pr.kd >= 2 ? 8 : 9];
      else card = [(or.kd >= 1 && b - a > 14) || or.kd >= 2 ? 8 : 9, 10];
      this.cards[i].push(card);
    });
  }
  toCorner() {
    if (this.phase === 'corner') return;
    if (this.round >= this.rounds) { this.decision(); return; }
    this.phase = 'corner'; this.phaseT = 0;
    this.cornerAdvice = this.makeAdvice();
    if (this.cfg.scout) { this.nextRound(); }
  }
  nextRound() {
    this.round++; this.clock = this.roundLen;
    for (const f of [this.p, this.o]) { f.st = Math.min(100, f.st + 45); f.hp = Math.min(100, f.hp + 6 + f.perk.heal); f.stun = 0; f.newRound(); }
    this.p.x = WORLD_W / 2 - 46; this.o.x = WORLD_W / 2 + 46;
    this.startReady();
  }
  makeAdvice() {
    const pr = this.p.r, or = this.o.r, tips = [];
    const scouted = this.cfg.scouted && HABITS[this.rival.habit];
    if (this.o.ai.read) tips.push(`They've read your ${ACT[this.o.ai.read].name} opening. Start the next exchange with something different.`);
    if (pr.missHeavy >= 2) tips.push(`You missed ${pr.missHeavy} heavy shots. Every miss leaves you open - jab first, then commit.`);
    if (or.absorbedKicks === 0 && pr.absorbedKicks >= 4) tips.push(`Their kicks are eating you (${pr.absorbedKicks} landed). Step all the way in, or all the way out.`);
    if (pr.tdAgainst >= 2) tips.push('When they change levels, tap Grapple to sprawl. On your back, Kick pushes you up.');
    if (pr.gassed >= 2 || this.p.st < 30) tips.push("You're breathing through your mouth. Fewer heavies. Let the guard do some work.");
    if (pr.parries >= 2 && pr.counters < pr.parries) tips.push('You found the parries. Now Strike right after - the counter window is short.');
    if (scouted) tips.push(`Remember what we scouted: ${HABITS[this.rival.habit].txt}`);
    if (pr.landed > or.landed + 4) tips.push("You're winning the exchanges. Don't get greedy - same plan, cleaner.");
    if (this.p.fin.ready || this.finProgressText()) tips.push(this.finProgressText());
    tips.push(this.sigProgressText());
    tips.push('Hands up, chin down. Win the next minute.');
    return tips.filter(Boolean).slice(0, 2);
  }
  decision() {
    const tot = this.cards.map(rs => rs.reduce((s, c) => [s[0] + c[0], s[1] + c[1]], [0, 0]));
    let pw = 0, ow = 0;
    tot.forEach(t => { if (t[0] > t[1]) pw++; else if (t[1] > t[0]) ow++; });
    let method, win;
    if (pw >= 2) { win = true; method = pw === 3 ? 'UD' : ow === 0 ? 'MD' : 'SD'; }
    else if (ow >= 2) { win = false; method = ow === 3 ? 'UD' : pw === 0 ? 'MD' : 'SD'; }
    else { win = false; method = 'DRAW'; }
    const close = tot.some(t => Math.abs(t[0] - t[1]) <= 1) || method !== 'UD';
    this.phase = 'over';
    if (this.cfg.scout) { this.finish({ win, method }); return; }
    this.finish({ win, method, round: this.rounds, decision: true, cards: this.cards, totals: tot, close });
  }
  // ------------------------------------------------------------ submissions: tap race
  trySub(f) {
    const g = this.ground; if (!g || this.phase !== 'fight' || !f.free) return;
    const top = g.top === f;
    if (top && g.pos < 1) { if (f.isPlayer) this.floatText(f.opp, 'GET SIDE OR MOUNT FIRST', '#c9d6e6'); return; }
    if (f.st < 20) { if (f.isPlayer) this.floatText(f, 'TOO TIRED', '#ff9a8a'); return; }
    const kinds = top ? (g.pos === 2 ? ['ARMBAR', 'AMERICANA'] : ['KIMURA', 'ARM TRIANGLE']) : ['TRIANGLE', 'GUILLOTINE'];
    f.st -= 15; f.act = null; f.opp.act = null; f.opp.guarding = false;
    this.sub = { att: f, def: f.opp, prog: top ? 38 : 28, t: 0, kind: kinds[Math.random() * kinds.length | 0], top, shake: 0, taps: 0 };
    this.phase = 'sub'; this.phaseT = 0; this.ctrl.buffer = null;
    Audio_.sfx('sting'); this.floatText(f.opp, this.sub.kind + '!', '#ffe27a');
    this.log.push({ r: this.round, who: f.side, ev: 'sub' });
    if (!f.isPlayer) this.cornerShout('Hands! Fight the hands - tap tap tap!', 'angry', 2.5);
  }
  subTap() { const s = this.sub; if (!s) return; s.taps++; s.prog += s.att.isPlayer ? 6.5 : -7; s.shake = .1; Audio_.sfx('step', .4); }
  updSub(dt) {
    const s = this.sub, a = s.att, d = s.def, g = this.ground; s.t += dt; s.shake = Math.max(0, s.shake - dt);
    this.clock -= dt;
    if (this.clock <= 0) { this.clock = 0; this.sub = null; this.phase = 'fight'; this.floatText(d, 'SAVED BY THE BELL', '#9fd3ff'); this.endRound(); return; }
    const skill = (a.stats.wres - d.stats.wres) * 1.5, pos = g && g.pos === 2 ? 5 : 0;
    if (a.isPlayer) s.prog -= dt * Math.max(6, (14 + d.hp * .14 + d.st * .04 - skill - pos - (s.top ? 3 : 0)) * [.7, 1, 1.15][this.diffIdx]);
    else s.prog += dt * Math.max(8, 9 + (100 - d.hp) * .28 + skill + pos) * [.7, 1, 1.25][this.diffIdx];
    if (s.prog >= 100) {
      this.sub = null; this.floatText(d, 'TAP!', '#ff6a6a'); Audio_.sfx('ko'); a.fin.subs = (a.fin.subs || 0) + 1;
      this.stoppage(a, d, 'SUBMISSION'); return;
    }
    if (s.prog <= 0 || s.t > 7) {
      this.sub = null; this.phase = 'fight'; a.st = Math.max(0, a.st - 12);
      this.floatText(d, 'ESCAPED', '#9fd3ff'); Audio_.sfx('whiff');
      if (this.ground) this.endGround('stand');
    }
  }
  drawSub(ctx) {
    const s = this.sub; if (!s) return;
    const W = G.W, bw = Math.min(200, W - 80), x = W / 2 - bw / 2, y = 46, mine = this.me ? s.att === this.me : s.att.isPlayer;
    UI.panel(ctx, x - 4, y - 14, bw + 8, 34, '#1a1020', mine ? '#e8b923' : '#c23b3b');
    Font.draw(ctx, (mine ? 'YOUR ' : 'THEIR ') + s.kind, W / 2, y - 11, mine ? '#ffe27a' : '#ff8a7a', { align: 'center' });
    Gfx.rect(ctx, x, y, bw, 8, '#05060a'); Gfx.rect(ctx, x, y, Math.round(bw * clamp(s.prog, 0, 100) / 100), 8, mine ? '#e8b923' : '#c23b3b');
    Gfx.rect(ctx, x + bw - 2, y - 2, 2, 12, '#f4efe1');
    if (Math.sin(G.t * 16) > -.3) Font.draw(ctx, mine ? 'TAP FAST TO LOCK IT IN!' : 'TAP FAST TO ESCAPE!', W / 2, y + 11, '#f4efe1', { align: 'center', outline: OUTL });
  }
  drawTaunt(ctx) {
    const tt = this.cfg.taunt; if (!tt) return;
    const show = this.phase === 'intro' || this.phase === 'ready' || (this.phase === 'fight' && this.round === 1 && this.roundLen - this.clock < 2.5);
    if (!show) return;
    const W = G.W, w = Math.min(200, W - 150), lines = Font.wrap('"' + tt + '"', w - 10), h = 14 + lines.length * 9, x = W / 2 - w / 2, y = 46;
    UI.panel(ctx, x, y, w, h, '#1a1016', '#c23b3b');
    Font.draw(ctx, (this.o.look.name || '').toUpperCase() + (this.cfg.rematch ? '  -  REMATCH' : ''), x + 6, y + 3, '#ff8a7a');
    lines.forEach((l, i) => Font.draw(ctx, l, x + 6, y + 12 + i * 9, '#f4efe1'));
  }
  // ------------------------------------------------------------ replay recording (last few seconds, for the KO replay)
  recFrame() {
    if (!['fight', 'knockdown', 'over', 'finTiming', 'sub'].includes(this.phase)) return;
    if (this.recStop >= 0 && this.rec.length - this.recStop > 80) return;
    const sn = f => ({ x: f.x, dy: f.dy || 0, pose: Object.assign({}, f.pose), face: f.drawFace || f.facing, rot: f.rot || 0, state: f.state, hp: f.hp, tired: f.tired, hitT: f.hitT });
    this.rec.push({ cam: this.camX, p: sn(this.p), o: sn(this.o), rx: this.ref.x, parts: this.parts.slice(-60).map(q => [q.x, q.y, q.c, q.s || 1]), slow: this.timeScale < 1 });
    if (this.recStop < 0 && this.rec.length > 300) this.rec.shift();
  }
  finish(res) {
    if (this.done) return; this.done = true;
    res.explain = res.win ? this.explainWin(res) : this.explainLoss(res);
    res.stats = { landed: this.p.rs.reduce((s, r) => s + r.landed, 0), oLanded: this.o.rs.reduce((s, r) => s + r.landed, 0), counters: this.p.fin.counters, tds: this.p.fin.tds };
    res.rival = this.cfg.rival; res.oppName = this.o.name; res.rematch = !!this.cfg.rematch;
    res.time = res.time || (this.roundLen - this.clock);
    if (this.cfg.scout) { this.cfg.onEnd && this.cfg.onEnd(res); return; }
    if ((res.method === 'KO' || res.method === 'TKO') && !this.sigK && this.recStop > 20 && !Settings.data.reducedMotion) return G.go(new ReplayScene(this, res));
    G.go(new ResultScene(this, res));
  }
  explainLoss(res) {
    if (res.forfeit) return 'You walked away from this one.';
    if (res.method === 'SUBMISSION') return 'They caught you on the ground. Tap fast to escape, and Kick off your back to stand up.';
    const all = this.p.rs, last = all[all.length - 1] || this.p.r;
    const oKdHeavy = this.log.filter(e => e.ev === 'kd' && e.who === 1);
    const read = this.log.find(e => e.ev === 'read');
    const lostLastRound = this.cards.length && this.cards[0].length >= 2 && this.cards.every(rs => { const prev = rs.slice(0, -1).reduce((s, c) => s + c[0] - c[1], 0); return prev > 0; });
    const missLast = last.missLog || [];
    if (res.decision && lostLastRound && missLast.length >= 2) { const kinds = missLast.slice(-2).map(m => m.k); const k = kinds[0] === kinds[1] ? kinds[0] + 's' : 'swings'; return `You had the lead until those last two missed ${k}.`; }
    if (res.decision && lostLastRound) return 'You were ahead on the cards and let the last round get away from you.';
    if (read) return `They started reading your ${ACT[read.type].name} after you opened with it four times - mix up how you start exchanges.`;
    const tdA = all.reduce((s, r) => s + r.tdAgainst, 0);
    if (tdA >= 3) return `You were taken down ${tdA} times - sprawl with Grapple, and Kick off your back to stand.`;
    const mh = all.reduce((s, r) => s + r.missHeavy + r.missKick, 0);
    if ((res.method === 'KO' || res.method === 'TKO') && mh >= 3) return `You missed ${mh} heavy shots, and every miss gave them a free look at your chin.`;
    const ak = all.reduce((s, r) => s + r.absorbedKicks, 0);
    if (ak >= 6) return `Their kicks landed ${ak} times from range you never closed or left.`;
    const gas = all.reduce((s, r) => s + r.gassed, 0);
    if (gas >= 3) return 'You threw while empty on stamina too often - tired shots land soft and recover slow.';
    const a = res.stats ? res.stats.landed : 0, b = res.stats ? res.stats.oLanded : 0;
    if (oKdHeavy.length) return `The knockdown${oKdHeavy.length > 1 ? 's' : ''} decided it - you were out-landed ${b} to ${a}.`;
    return `They out-landed you ${b} to ${a}; more guard-and-counter would have flipped it.`;
  }
  explainWin(res) {
    if (res.method === 'SUBMISSION') return 'Tapped them out. On the ground, it was your fight.';
    if (res.finisher) return 'You built that finish one piece at a time.';
    const p = this.p.rs.reduce((s, r) => ({ c: s.c + r.counters, k: s.k + r.kicksLanded, t: s.t + r.tds, l: s.l + r.landed }), { c: 0, k: 0, t: 0, l: 0 });
    if (p.c >= 3) return `${p.c} clean counters. They kept walking into it.`;
    if (p.t >= 3) return `${p.t} takedowns. You decided where the fight happened.`;
    if (p.k >= 6) return `${p.k} kicks landed from range. They never solved the distance.`;
    return `You out-landed them ${p.l} to ${this.o.rs.reduce((s, r) => s + r.landed, 0)}.`;
  }
  // ------------------------------------------------------------ finishers
  finBtnFor(f) { return STYLES[f.style] ? STYLES[f.style].finBtn : 'strike'; }
  finReady(f) { return f.isPlayer && f.fin.ready && !f.fin.used && !this.sigUsed && !this.sigReady && f.fin.lockT <= 0 && this.phase === 'fight' && f.free && this.finInRange(f); }
  finInRange(f) {
    const st = f.style, d = Math.abs(f.x - f.opp.x);
    if (st === 'grapple') return this.ground && this.ground.top === f;
    if (this.ground) return false;
    return st === 'kicker' ? d <= ACT.hkick.rng + 6 : d <= ACT.heavy.rng + 6;
  }
  checkFinisherReady() {
    const f = this.p; if (!f.isPlayer || this.cfg.noFinisher) return;
    f.fin.lockT = Math.max(0, f.fin.lockT - 1 / 60);
    const o = f.opp, F = f.fin;
    let ok = false;
    if (f.style === 'counter') ok = F.counters >= 3 && o.st <= 25;
    if (f.style === 'pressure') ok = F.fenceHits >= 5 && o.hp <= 40;
    if (f.style === 'kicker') ok = F.rangeKicks >= 4 && o.hp <= 45;
    if (f.style === 'grapple') ok = F.tds >= 2 && F.mounted && o.st <= 40;
    if (ok && !F.ready) { F.ready = true; Audio_.sfx('chime'); this.cornerShout(`That's it. ${STYLES[f.style].fin} is there - ${this.finBtnFor(f).toUpperCase()} when you're close!`, 'amused', 4); }
    if (!ok && F.ready && f.style === 'counter' && o.st > 40) F.ready = false;
  }
  finProgressText() {
    const f = this.p, F = f.fin;
    if (this.cfg.noFinisher) return null;
    if (F.ready) return `${STYLES[f.style].fin} is available. Get close and hit ${this.finBtnFor(f).toUpperCase()}.`;
    if (f.style === 'counter' && F.counters > 0) return `${F.counters}/3 counters landed. Tire them out and the finish opens up.`;
    if (f.style === 'pressure' && F.fenceHits > 0) return `${F.fenceHits}/5 shots on the fence. Keep them trapped.`;
    if (f.style === 'kicker' && F.rangeKicks > 0) return `${F.rangeKicks}/4 kicks from range. Stay long.`;
    if (f.style === 'grapple' && F.tds > 0) return `${F.tds}/2 takedowns${F.mounted ? ', mount reached' : ''}. Get on top and climb.`;
    return null;
  }
  beginFinisher() {
    const f = this.p;
    this.finBtn = this.finBtnFor(f);
    this.phase = 'finTiming'; this.phaseT = 0; this.timeScale = .3; this.ringT = 0; this.ringDur = 1.15;
    f.act = null; f.guarding = false; this.o.act = null;
    Audio_.sfx('sting');
  }
  updFinTiming(dt) {
    this.ringT += dt / this.timeScale; // ring runs in real time while the world is slowed
    if (this.ringT > this.ringDur + .14) this.finFail();
  }
  finTap() {
    const err = Math.abs(this.ringT - this.ringDur);
    if (err <= .12) this.finSuccess(); else this.finFail();
  }
  finFail() {
    this.timeScale = 1; this.phase = 'fight';
    const f = this.p, o = this.o;
    f.fin.ready = false; f.fin.lockT = 10; f.fin.counters = Math.max(0, f.fin.counters - 2); f.fin.fenceHits = Math.max(0, f.fin.fenceHits - 3); f.fin.rangeKicks = Math.max(0, f.fin.rangeKicks - 2); f.fin.mounted = false;
    o.st = Math.min(100, o.st + 30); o.stun = 0; o.guarding = true; o.guardT = 1;
    f.hitT = .35; f.st = Math.max(0, f.st - 12);
    if (this.ground) this.endGround('stand');
    this.floatText(o, 'RECOVERED', '#9fd3ff'); Audio_.sfx('whiff'); Audio_.sfx('gasp');
    this.cornerShout('Too early - they saw it coming. Build it again.', 'vulnerable', 3);
    this.log.push({ r: this.round, ev: 'finfail' });
  }
  finSuccess() {
    this.timeScale = 1; this.phase = 'finisher'; this.phaseT = 0; this.finT = 0;
    this.p.fin.used = true; this.sigUsed = true; this.sigReady = null;
    Audio_.drop(.35);
    const cue = { counter: 'finCounter', pressure: 'finPressure', kicker: 'finKick', grapple: 'finGrapple' }[this.p.style];
    setTimeout(() => Audio_.sfx(cue), 380);
    setTimeout(() => Audio_.sfx('flash'), 900);
    this.finGround = !!this.ground;
  }
  updFinisher(dt) {
    this.finT += dt;
    const f = this.p, o = this.o, T = this.finT;
    o.act = null; f.act = null;
    if (T > .5 && !this.finHit) { this.finHit = true; o.hp = Math.max(0, o.hp - 30); G.shake(4, .4); this.gore(o, 26, 1.3, 3); }
    if (T > 1.4) { if (o.state !== 'down') this.koPool(o, true); o.state = 'down'; this.ref.tx = o.x; this.ref.wave = 2; }
    this.animate(dt);
    if (T > 3.6 && !this.done) { this.ground = null; this.finish({ win: true, method: 'FINISH', finisher: true, finName: STYLES[f.style].fin, round: this.round, time: this.roundLen - this.clock }); }
  }
  // ------------------------------------------------------------ signature finishers
  checkSig() {
    const p = this.p, o = this.o;
    if (!p.isPlayer || this.cfg.noFinisher || this.sigUsed || this.phase !== 'fight' || this.ground) { this.sigReady = null; return; }
    const d = Math.abs(p.x - o.x), oFree = o.state !== 'down' && !o.react;
    let k = null;
    if (o.caughtT > 0) k = 'ferry';
    else if (p.free && oFree && p.sig.bodies >= 3 && o.atFence && o.st <= 40 && d <= 40) k = 'breakwater';
    else if (p.free && oFree && p.sig.legs >= 3 && o.hp <= 40 && d >= 28 && d <= 54) k = 'signal';
    else if (p.free && oFree && (p.sig.elbows || 0) >= 3 && o.hp <= 45 && d <= 34) k = 'storm';
    if (k && k !== this.sigReady) { Audio_.sfx('chime'); if (!this.sigShown[k]) { this.sigShown[k] = 1; this.cornerShout(`${SIGS[k].n}! Now - ${SIGS[k].btn.toUpperCase()}!`, 'amused', 2.2); } }
    this.sigReady = k;
  }
  sigProgressText() {
    const p = this.p, o = this.o;
    if (this.cfg.noFinisher || this.sigUsed) return null;
    if (p.sig.bodies > 0 && p.sig.bodies < 3) return `${p.sig.bodies}/3 body shots. Three, then pin them on the fence when they are gassed: BREAKWATER.`;
    if (p.sig.legs > 0 && p.sig.legs < 3) return `${p.sig.legs}/3 leg kicks. Three, then hurt them: NIGHT SIGNAL.`;
    if (p.sig.elbows > 0 && p.sig.elbows < 3) return `${p.sig.elbows}/3 elbows. Three, then hurt them up close: ELBOW STORM.`;
    if (o.hp <= 50 && (o.style === 'kicker' || o.ai && o.ai.style === 'kicker')) return 'They kick when they are hurt. Parry one and you have the leg - LAST FERRY.';
    return null;
  }
  beginSig(k) {
    if (this.sigUsed || this.phase !== 'fight') return; // only ever once per fight
    const p = this.p, o = this.o;
    this.sigUsed = true; this.sigReady = null; this.sigK = k; this.sigT = 0; this.sigEv = {}; this.sigSnap = false;
    this.phase = 'sig'; this.phaseT = 0; this.timeScale = 1; this.koSlow = 0; this.hitstop = 0;
    for (const f of [p, o]) { f.act = null; f.guarding = false; f.charging = null; f.react = null; f.hitT = 0; f.blockT = 0; f.dy = 0; f.rot = 0; f.drawFace = 0; }
    o.caughtT = 0; this.ctrl.buffer = null;
    this.sigStart = { p: Object.assign({}, p.pose), o: Object.assign({}, o.pose) };
    const JE = fighterJoints(p.look, POSE.gElbowDrop); this.ferryElbow = JE.elbowN[1] < JE.elbowF[1] ? 'elbowN' : 'elbowF';
    const dir = p.facing;
    if (k === 'ferry') o.x = p.x + dir * 38;
    if (k === 'signal') o.x = clamp(p.x + dir * 36, FENCE_L, FENCE_R);
    if (k === 'breakwater') o.x = clamp(p.x + dir * 26, FENCE_L, FENCE_R);
    if (k === 'storm') o.x = clamp(p.x + dir * 24, FENCE_L, FENCE_R);
    const JS = fighterJoints(p.look, POSE.elbow); this.stdElbow = JS.elbowN[0] > JS.elbowF[0] ? 'elbowN' : 'elbowF';
    o.facing = -dir;
    Audio_.sfx('sting'); Audio_.drop(.3);
    this.shout = null; this.texts = []; this.ref.tx = clamp(p.x - dir * 46, FENCE_L, FENCE_R);
    this.log.push({ r: this.round, ev: 'sig', k });
  }
  ev(name, at, fn) { if (this.sigT >= at && !this.sigEv[name]) { this.sigEv[name] = 1; fn(); } }
  sigHit(f, o) { // shared impact beat: sound, tiny pause, flecks, sparks
    const hx = f.x - f.facing * 2, hy = FLOOR_Y - (o.y || 50);
    if (o.sfx) o.sfx.forEach(s => Audio_.sfx(s, 1));
    this.hitstop = Math.max(this.hitstop, o.stop || .06);
    if (Settings.data.blood && o.blood) { this.bleed(f, o.blood * 2, .9); this.gore(f, o.blood * 9, o.pow || 1.1, o.splat == null ? o.blood : o.splat); }
    this.spark(f, o.col || '#ffe27a', o.n || 8, hy);
    this.rings.push({ x: hx, y: hy, t: o.ring || .18, d: o.ring || .18, r: o.rr || 14, c: o.col || '#ffe27a' });
    if (o.shake) G.shake(o.shake, .45);
    if (o.dmg) f.hp = Math.max(0, f.hp - o.dmg);
  }
  updSig(dt) {
    this.sigT += dt;
    const T = this.sigT, p = this.p, o = this.o, dir = p.facing, K = this.sigK, ref = this.ref;
    this.sigSnap = false;
    if (K === 'ferry') {
      // catch -> one hop -> lift -> SLAM -> two elbows -> ref waves it off
      this.ev('grab', 0, () => Audio_.sfx('block'));
      if (T > .45 && T < 1.05) o.dy = Math.sin((T - .45) / .6 * Math.PI) * 7; // the hop
      this.ev('hop1', .5, () => Audio_.sfx('step'));
      this.ev('hop2', 1.02, () => Audio_.sfx('step'));
      if (T >= 1.05 && T < 1.55) {
        const k = (T - 1.05) / .5, up = k < .6 ? k / .6 : 1 - (k - .6) / .4;
        o.dy = up * 16; o.rot = -o.facing * (k < .6 ? k / .6 * .9 : .9 + (k - .6) / .4 * .67);
        o.x += dir * 22 * dt;
        this.ev('lift', 1.05, () => Audio_.sfx('swish', 1.4));
      }
      this.ev('slam', 1.55, () => {
        o.dy = 0; o.rot = 0; o.state = 'down'; this.sigSnap = true;
        this.sigHit(o, { sfx: ['slam'], stop: .16, blood: 2, n: 14, col: '#ffffff', ring: .3, rr: 26, shake: 5, dmg: 30, y: 6 });
        for (let i = 0; i < 14; i++) this.parts.push({ x: o.x + rnd(-18, 18), y: FLOOR_Y - 1, vx: rnd(-50, 50), vy: rnd(-40, -10), t: rnd(.3, .6), c: '#8a8fa0' }); // canvas dust
      });
      if (T > 1.58 && T < 3.3) { const hx = this.jointW(o, POSE.down, 'head')[0], ex = fighterJoints(p.look, POSE.gElbowDrop)[this.ferryElbow][0]; p.x += clamp(hx - dir * ex - p.x, -70 * dt, 70 * dt); }
      FERRY_ELBOWS.forEach((at, i) => this.ev('el' + i, at, () => {
        const last = i === FERRY_ELBOWS.length - 1;
        this.sigSnap = true;
        this.sigHit(o, { sfx: last ? ['elbow', 'slam'] : ['elbow'], stop: last ? .13 : .06, blood: last ? 3 : 2, splat: last ? 4 : 1, n: last ? 10 : 5, col: '#ffffff', ring: .12, rr: last ? 16 : 8, dmg: 5, y: 9, shake: last ? 4 : 0 });
        const hx = o.x + o.facing * 10; this.streaks.push({ x0: hx - dir * 2, y0: FLOOR_Y - 30, x1: hx, y1: FLOOR_Y - 10, t: .16 });
      }));
      this.ev('ref', 3.2, () => { ref.tx = o.x + dir * 6; });
      this.ev('wave', 3.5, () => { this.koPool(o, true); ref.wave = 2.4; Audio_.sfx('bell', 3); Audio_.sfx('cheer', 1.6); });
    }
    if (K === 'breakwater') {
      // fast, fast ... slow: two body shots fold them onto a knee, a breath, then the uppercut
      const wall = o.facing < 0 ? FENCE_R - 2 : FENCE_L + 2;
      o.x += clamp(wall - o.x, -40 * dt, 40 * dt);
      p.x += clamp(o.x - dir * 24 - p.x, -40 * dt, 40 * dt);
      this.ev('b1', .14, () => { this.sigSnap = true; this.sigHit(o, { sfx: ['body'], stop: .05, n: 5, col: '#cfe8ff', y: 36, dmg: 6 }); });
      this.ev('b2', .36, () => { this.sigSnap = true; this.sigHit(o, { sfx: ['body'], stop: .06, n: 6, col: '#cfe8ff', y: 34, dmg: 6 }); });
      this.ev('e1', .58, () => { this.sigSnap = true; this.sigHit(o, { sfx: ['elbow'], stop: .07, blood: 2, n: 6, col: '#ffffff', y: 52, dmg: 5 }); });
      this.ev('e2', .8, () => { this.sigSnap = true; this.sigHit(o, { sfx: ['elbow', 'heavy'], stop: .09, blood: 2, splat: 2, n: 7, col: '#ffffff', y: 52, dmg: 5, shake: 3 }); });
      this.ev('knee', 1.0, () => { Audio_.sfx('thud', .6); Audio_.sfx('ooh', 1.2); });
      this.ev('up', 2.13, () => { this.sigSnap = true; this.sigHit(o, { sfx: ['snap', 'slam'], stop: .15, blood: 4, splat: 5, pow: 1.4, n: 12, col: '#ffe27a', ring: .28, rr: 22, shake: 5, dmg: 24, y: 44 }); });
      this.ev('fall', 2.65, () => { o.state = 'down'; Audio_.sfx('thud', .8); });
      this.ev('ref', 2.7, () => { ref.tx = (p.x + o.x) / 2; });
      this.ev('wave', 2.95, () => { this.koPool(o, true); ref.wave = 2.4; Audio_.sfx('bell', 3); Audio_.sfx('cheer', 1.6); });
    }
    if (K === 'signal') {
      // the long one: a feint low, a slow spin, one kick, a long hold
      p.drawFace = T > .38 && T < .72 ? -dir : 0;
      this.ev('feint', .1, () => Audio_.sfx('swish', .6));
      this.ev('spin', .45, () => Audio_.sfx('swish', 1.5));
      this.ev('hit', .86, () => { this.sigSnap = true; this.sigHit(o, { sfx: ['snap', 'slam'], stop: .2, blood: 4, splat: 5, pow: 1.5, n: 14, col: '#ffe27a', ring: .3, rr: 26, shake: 5, dmg: 34, y: 54 }); });
      if (T > .86 && T < 1.4) { o.drawFace = Math.floor((T - .86) / .09) % 2 ? o.facing : -o.facing; o.x += dir * 18 * dt; }
      this.ev('fall', 1.4, () => { o.drawFace = -o.facing; o.state = 'down'; Audio_.sfx('thud', 1); this.spark(o, '#8a8fa0', 10, FLOOR_Y - 2); });
      this.ev('ref', 1.6, () => { ref.tx = o.x + dir * 6; });
      this.ev('wave', 1.9, () => { this.koPool(o, true); ref.wave = 2.4; Audio_.sfx('bell', 3); Audio_.sfx('cheer', 1.6); });
    }
    if (K === 'storm') {
      // elbow, elbow, spinning back elbow, then three more on the mat
      p.drawFace = T > .84 && T < 1.0 ? -dir : 0;
      if (T < 1.4) p.x += clamp(o.x - dir * 24 - p.x, -40 * dt, 40 * dt);
      this.ev('e1', .3, () => { this.sigSnap = true; this.sigHit(o, { sfx: ['elbow'], stop: .07, blood: 2, n: 6, col: '#ffffff', y: 52, dmg: 6 }); });
      this.ev('e2', .6, () => { this.sigSnap = true; this.sigHit(o, { sfx: ['elbow', 'heavy'], stop: .08, blood: 2, splat: 1, n: 7, col: '#ffffff', y: 52, dmg: 6 }); });
      this.ev('spin', .84, () => Audio_.sfx('swish', 1.5));
      this.ev('e3', 1.12, () => { this.sigSnap = true; this.sigHit(o, { sfx: ['snap', 'slam'], stop: .17, blood: 4, splat: 5, pow: 1.5, n: 14, col: '#ffe27a', ring: .3, rr: 24, shake: 5, dmg: 22, y: 52 }); });
      if (T > 1.15 && T < 1.45) o.x += dir * 16 * dt;
      this.ev('fall', 1.45, () => { o.state = 'down'; Audio_.sfx('thud', 1); this.spark(o, '#8a8fa0', 10, FLOOR_Y - 2); });
      if (T > 1.5 && T < 3.0) { const hx = this.jointW(o, POSE.down, 'head')[0], ex = fighterJoints(p.look, POSE.gElbowDrop)[this.ferryElbow][0]; p.x += clamp(hx - dir * ex - p.x, -80 * dt, 80 * dt); }
      STORM_GROUND.forEach((at, i) => this.ev('g' + i, at, () => {
        const last = i === STORM_GROUND.length - 1; this.sigSnap = true;
        this.sigHit(o, { sfx: last ? ['elbow', 'slam'] : ['elbow'], stop: last ? .12 : .06, blood: 3, splat: last ? 4 : 1, n: 6, col: '#ffffff', ring: .12, rr: 10, dmg: 4, y: 9, shake: last ? 4 : 0 });
        const hx = o.x + o.facing * 10; this.streaks.push({ x0: hx - dir * 2, y0: FLOOR_Y - 30, x1: hx, y1: FLOOR_Y - 10, t: .16 });
      }));
      this.ev('ref', 2.95, () => { ref.tx = o.x + dir * 6; });
      this.ev('wave', 3.2, () => { this.koPool(o, true); ref.wave = 2.4; Audio_.sfx('bell', 3); Audio_.sfx('cheer', 1.6); });
    }
    this.animate(dt);
    if (T > SIGS[K].end && !this.done) {
      this.phase = 'over'; o.dy = 0; o.rot = 0;
      const J = Game.S.journal; J.sigs = J.sigs || {}; J.sigs[K] = (J.sigs[K] || 0) + 1; Game.saveAll();
      this.finish({ win: true, method: 'FINISH', finisher: true, finName: SIGS[K].n, sig: K, round: this.round, time: this.roundLen - this.clock });
    }
  }
  // ---- finisher aiming: world point of a joint, and a pose bent so a limb lands on a target
  faceOf(f) { return f.drawFace || f.facing; }
  jointW(f, pose, name) { const q = fighterJoints(f.look, pose)[name], fc = this.faceOf(f); return [f.x + fc * q[0], FLOOR_Y - (f.dy || 0) - q[1]]; }
  aim(att, pose, limb, tgt, w) {
    if (w <= 0) return pose;
    const fc = this.faceOf(att), J = fighterJoints(att.look, pose), z = J.z;
    const lx = (tgt[0] - att.x) * fc, ly = FLOOR_Y - (att.dy || 0) - tgt[1];
    const q = Object.assign({}, pose);
    const shift = (dx, dy) => { q.hx += dx; q.hy += dy; q.gFx += dx; q.gFy += dy; q.gRx += dx; q.gRy += dy; };
    if (limb === 'elbowN' || limb === 'elbowF') { const e = J[limb]; shift((lx - e[0]) / z * w, (ly - e[1]) / z * w); return q; }
    const [kx, ky, rootK, lenK, off] = { gloveN: ['gFx', 'gFy', 'shN', 'armLen', 0], gloveF: ['gRx', 'gRy', 'shF', 'armLen', 0], footN: ['fFx', 'fFy', 'hipN', 'legLen', 2], footF: ['fRx', 'fRy', 'hipF', 'legLen', 2] }[limb];
    const root = J[rootK], d = Math.hypot(lx - root[0], ly - root[1]), reach = J[lenK] * .96;
    if (d > reach) { const k = (d - reach) / d * w; shift((lx - root[0]) * k / z, (ly - root[1]) * k / z); } // lean / step in so it reaches
    q[kx] += (lx / z - q[kx]) * w; q[ky] += (ly / z - off - q[ky]) * w;
    return q;
  }
  trk(T, keys) { // smooth keyframe track: [[time, pose], ...]
    if (T <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) if (T < keys[i][0]) { const [t0, a] = keys[i - 1], [t1, b] = keys[i]; return lerpPose(a, b, ease.inOut((T - t0) / (t1 - t0))); }
    return keys[keys.length - 1][1];
  }
  pk(T, at, pre, hold, post) { // 0 -> 1 at the moment of contact, held, then released
    if (T < at - pre || T > at + hold + post) return 0;
    if (T < at) return ease.inOut((T - at + pre) / pre);
    return T <= at + hold ? 1 : 1 - ease.inOut((T - at - hold) / post);
  }
  sigPose(f) {
    const T = this.sigT, K = this.sigK, me = f === this.p, p = this.p, o = this.o, S0 = this.sigStart[me ? 'p' : 'o'];
    const head = () => this.jointW(o, o.pose, 'head');
    if (K === 'ferry') {
      if (me) {
        let q = this.trk(T, [[0, S0], [.22, POSE.catchLeg], [1.0, POSE.catchLeg], [1.2, POSE.slamLift], [1.5, POSE.slamLift], [1.75, POSE.gTop], ...elbowKeys(FERRY_ELBOWS), [3.5, POSE.gTop], [3.95, POSE.stand]]);
        const w = Math.max(...FERRY_ELBOWS.map(at => this.pk(T, at, .08, .04, .08)));
        if (w > 0) { const h = head(); q = this.aim(p, q, this.ferryElbow, [h[0], h[1] - 4], w); }
        return q;
      }
      let q = this.trk(T, [[0, S0], [.25, POSE.caughtLeg], [.45, POSE.caughtLeg], [.72, POSE.hopBalance], [1.02, POSE.caughtLeg], [1.5, POSE.caughtLeg], [1.58, POSE.down]]);
      const j = Math.max(...FERRY_ELBOWS.map(at => this.pk(T, at, .02, .04, .18))); // head snaps with each elbow
      return j > 0 ? P({ tilt: q.tilt + .45 * j, hy: q.hy - j }, q) : q;
    }
    if (K === 'breakwater') {
      if (me) {
        let q = this.trk(T, [[0, S0], [.07, POSE.bodyWind], [.14, POSE.bodyShot], [.25, POSE.bodyWind], [.36, POSE.bodyShot], [.48, POSE.elbowWind], [.58, POSE.elbow], [.68, POSE.elbowWind], [.8, POSE.elbow], [1.0, POSE.guard], [1.75, POSE.guard], [2.01, POSE.upWind], [2.13, POSE.uppercut], [2.4, POSE.uppercut], [2.8, POSE.guard], [3.15, POSE.stand]]);
        const wb = Math.max(this.pk(T, .14, .07, .03, .08), this.pk(T, .36, .08, .03, .08));
        if (wb > 0) { const b = this.jointW(o, o.pose, 'body'); q = this.aim(p, q, 'gloveN', [b[0] - p.facing * 3, b[1]], wb); }
        const we = Math.max(this.pk(T, .58, .08, .03, .08), this.pk(T, .8, .08, .03, .08));
        if (we > 0) { const h = head(); q = this.aim(p, q, this.stdElbow, [h[0] - p.facing * 2, h[1] + 1], we); }
        const wu = this.pk(T, 2.13, .12, .06, .15);
        if (wu > 0) { const h = head(); q = this.aim(p, q, 'gloveF', [h[0] - p.facing, h[1] + 2], wu); }
        return q;
      }
      return this.trk(T, [[0, S0], [.12, POSE.guard], [.19, POSE.bodyHit], [.3, lerpPose(POSE.bodyHit, POSE.guard, .4)], [.4, POSE.bodyHit], [.5, POSE.tired], [.62, POSE.snapBack], [.72, POSE.tired], [.84, POSE.snapBack], [1.2, POSE.kneel], [1.8, POSE.kneel], [2.11, POSE.tired], [2.19, POSE.snapBack], [2.6, POSE.snapBack], [2.8, POSE.down]]);
    }
    if (K === 'signal') {
      if (me) {
        let q = this.trk(T, [[0, S0], [.15, POSE.legWind], [.3, POSE.legWind], [.55, POSE.spinWind], [.78, POSE.spinWind], [.86, POSE.spinKick], [1.1, POSE.spinKick], [1.45, POSE.guard], [1.8, POSE.stand]]);
        const w = this.pk(T, .86, .1, .08, .15);
        if (w > 0) { const h = head(); q = this.aim(p, q, 'footF', [h[0] - p.facing * 2, h[1]], w); }
        return q;
      }
      return this.trk(T, [[0, S0], [.2, POSE.guard], [.3, POSE.legHit], [.84, POSE.legHit], [.92, POSE.snapBack], [1.35, POSE.snapBack], [1.45, POSE.down]]);
    }
    if (K === 'storm') {
      if (me) {
        let q = this.trk(T, [[0, S0], [.18, POSE.elbowWind], [.3, POSE.elbow], [.42, POSE.elbowWind], [.6, POSE.elbow], [.72, POSE.guard], [.84, POSE.spinWind], [.96, POSE.spinWind], [1.06, POSE.elbow], [1.35, POSE.elbow], [1.6, POSE.guard], [1.85, POSE.gTop], ...elbowKeys(STORM_GROUND), [3.1, POSE.gTop], [3.6, POSE.stand]]);
        const ws = Math.max(this.pk(T, .3, .08, .03, .08), this.pk(T, .6, .08, .03, .08), this.pk(T, 1.12, .1, .06, .12));
        if (ws > 0) { const h = head(); q = this.aim(p, q, this.stdElbow, [h[0] - p.facing * 2, h[1] + 1], ws); }
        const wg = Math.max(...STORM_GROUND.map(at => this.pk(T, at, .08, .04, .08)));
        if (wg > 0) { const h = head(); q = this.aim(p, q, this.ferryElbow, [h[0], h[1] - 4], wg); }
        return q;
      }
      let q = this.trk(T, [[0, S0], [.2, POSE.guard], [.32, POSE.snapBack], [.48, POSE.tired], [.62, POSE.snapBack], [.85, POSE.tired], [1.13, POSE.tired], [1.2, POSE.snapBack], [1.42, POSE.snapBack], [1.5, POSE.down]]);
      const j = Math.max(...STORM_GROUND.map(at => this.pk(T, at, .02, .04, .18)));
      return j > 0 ? P({ tilt: q.tilt + .45 * j, hy: q.hy - j }, q) : q;
    }
    return POSE.guard;
  }

  reactPose(f) {
    const R = f.react, k = R.t / R.d;
    if (R.k === 'knee') return k < .7 ? POSE.kneel : lerpPose(POSE.kneel, POSE.guard, (k - .7) / .3);
    if (R.k === 'fence') return k < .7 ? POSE.fenceLean : lerpPose(POSE.fenceLean, POSE.guard, (k - .7) / .3);
    return walkPose(k < .5 ? POSE.snapBack : POSE.recoil, R.t * 3.2, 1, G.t);
  }
  // ------------------------------------------------------------ animation
  animate(dt) {
    for (const f of [this.p, this.o]) {
      let target;
      const a = f.act;
      if (this.phase === 'intro') target = walkPose(POSE.stand, f.walkPh, Math.min(1, Math.abs(f.vx) / 20), G.t);
      else if (this.phase === 'ready' && this.rival.tug && f === this.o && this.round === 1) target = Math.sin(this.phaseT * 6) > 0 ? POSE.tug : P({ hy: 29, gFx: 6, gFy: 31, gRx: -4, gRy: 31 }, POSE.tug);
      else if (this.phase === 'finisher') target = this.finPose(f);
      else if (this.phase === 'sig') target = this.sigPose(f);
      else if (f.state === 'down') target = this.phase === 'knockdown' && f.isPlayer && f.getUp > 2 ? POSE.sitUp : POSE.down;
      else if (this.ground) target = this.groundPose(f);
      else if ((this.phase === 'over' || this.phase === 'roundEnd' || this.phase === 'corner') && f.state !== 'down') target = POSE.stand;
      else if (f.caughtT > 0) target = Math.sin(G.t * 9) > .3 ? POSE.hopBalance : POSE.caughtLeg;
      else if (f.opp.caughtT > 0 && !a) target = POSE.catchLeg;
      else if (f.react) target = this.reactPose(f);
      else if (a) {
        const A = a.A, ext = POSE[A.pose], wind = A.wind ? POSE[A.wind] : POSE.guard;
        if (a.ph === 'st') target = lerpPose(wind, ext, ease.in(clamp(a.t / a.st, 0, 1)) * .55);
        else if (a.ph === 'ac') target = ext;
        else target = lerpPose(ext, POSE.guard, ease.out(clamp(a.t / a.rc, 0, 1)));
      }
      else if (f.hitT > 0) target = POSE[f.hitPose] || POSE.recoil;
      else if (f.blockT > 0) target = POSE.block;
      else if (f.guarding) target = f.guardT < PARRY_WIN ? POSE.parry : POSE.block;
      else if (f.charging) target = f.charging.b === 'strike' ? POSE.heavyWind : POSE.rkWind;
      else {
        let base = f.tired ? lerpPose(POSE.guard, POSE.tired, .8) : POSE.guard;
        if (f.ai && f.ai.read) base = P({ hy: 25.5, gFx: 15, gFy: 49, lean: .2 }, base);
        if (f.counterT > 0) base = P({ gRx: 9, gRy: 50 }, base);
        target = Math.abs(f.vx) > 4 ? walkPose(base, f.walkPh, Math.min(1, Math.abs(f.vx) / 40), G.t) : P({ hy: base.hy + Math.sin(G.t * 2.4 + f.side) * .45 * (f.tired ? 2 : 1) }, base);
      }
      // finishers follow smooth keyframe tracks exactly; strikes and hits blend over ~2 frames instead of popping
      const k = this.phase === 'sig' ? 1 : (a && a.ph === 'ac') ? Math.min(1, dt * 45) : (f.hitT > .1 && !f.react) ? Math.min(1, dt * 32) : Math.min(1, dt * 20);
      f.pose = lerpPose(f.pose, target, k);
    }
    // referee
    const r = this.ref;
    if (this.phase === 'fight' || this.phase === 'ready') r.tx = (this.p.x + this.o.x) / 2 + (this.p.x < this.o.x ? 0 : 0);
    r.x += clamp(r.tx - r.x, -90 * dt, 90 * dt);
    r.wave = Math.max(0, r.wave - dt);
  }
  groundPose(f) {
    const g = this.ground, a = f.act;
    if (g.top === f) {
      if (a && a.type === 'pound') return a.ph === 'ac' ? POSE.gTopPunch : lerpPose(POSE.gTop, POSE.gTopPunch, a.ph === 'st' ? .3 : .5);
      return g.pos === 2 ? POSE.gMount : g.pos === 1 ? P({ hy: 11, lean: .75 }, POSE.gTop) : POSE.gTop;
    }
    if (a && a.type === 'kickoff') return POSE.gBottomPush;
    if (a && a.type === 'sweep') return P({ hx: -10, lean: -1.2, fFx: 14, fFy: 14 }, POSE.gBottom);
    if (f.guarding) return P({ gFx: -2, gFy: 20, gRx: -4, gRy: 19, tilt: .5 }, POSE.gBottom);
    return POSE.gBottom;
  }
  finPose(f) {
    const T = this.finT, st = this.p.style, me = f === this.p;
    if (!me) return T > 1.0 ? (T > 1.5 ? POSE.down : POSE.recoil) : (st === 'pressure' ? POSE.bodyHit : POSE.tired);
    if (st === 'counter') return T < .45 ? POSE.parry : T < 1.2 ? POSE.heavy : POSE['win_' + (this.p.look.victory || 'arms')] || POSE.win_arms;
    if (st === 'pressure') { if (T < 1.3) return Math.floor(T * 10) % 2 ? POSE.jab : POSE.heavy; return POSE.stand; }
    if (st === 'kicker') return T < .4 ? POSE.rkWind : T < 1.2 ? POSE.rKick : POSE.stand;
    if (st === 'grapple') return T < 1.4 ? POSE.gMount : POSE.stand;
    return POSE.guard;
  }
  // ------------------------------------------------------------ drawing
  draw(ctx) {
    const cam = Math.round(this.camX);
    let zoom = 1, zx = 0, zy = 0;
    // finisher camera framing
    if (this.phase === 'finisher') {
      const st = this.p.style, T = this.finT;
      zoom = st === 'kicker' ? 1.25 : st === 'grapple' ? 1.7 : st === 'pressure' ? 1.5 : 1.8;
      if (T > 2.3) zoom = lerp(zoom, 1, clamp((T - 2.3) / .8, 0, 1));
      const mx = (this.p.x + this.o.x) / 2 - cam, my = st === 'grapple' ? FLOOR_Y - 10 : FLOOR_Y - 40;
      zx = mx; zy = my;
    }
    if (this.phase === 'sub' && this.sub) { const a = this.sub.att; zoom = 1.5; zx = (a.x + a.opp.x) / 2 - cam; zy = FLOOR_Y - 14; }
    if (this.phase === 'sig') {
      const T = this.sigT, K = this.sigK;
      zoom = K === 'ferry' ? 1.45 : K === 'breakwater' || K === 'storm' ? 1.55 : 1.3;
      if (T > SIGS[K].end - 1.4) zoom = lerp(zoom, 1, clamp((T - (SIGS[K].end - 1.4)) / .6, 0, 1));
      zx = (this.p.x + this.o.x) / 2 - cam; zy = (K === 'ferry' || K === 'storm') && T > 1.5 ? FLOOR_Y - 18 : FLOOR_Y - 38;
    }
    if (zoom !== 1) {
      if (!this.zbuf || this.zbuf.width !== G.W) [this.zbuf, this.zctx] = makeCanvas(G.W, G.H);
      this.drawWorld(this.zctx, cam);
      const sw = G.W / zoom, sh = G.H / zoom;
      const sx = clamp(zx - sw / 2, 0, G.W - sw), sy = clamp(zy - sh / 2, 0, G.H - sh);
      ctx.drawImage(this.zbuf, sx, sy, sw, sh, 0, 0, G.W, G.H);
    } else this.drawWorld(ctx, cam);
    this.drawFinisherFX(ctx);
    this.drawSplats(ctx);
    this.drawHUD(ctx);
    if (this.phase === 'sub') this.drawSub(ctx);
    this.drawTaunt(ctx);
  }
  drawWorld(ctx, cam) {
    BG.venue(ctx, cam, G.t, this.venue, WORLD_W);
    if (this.phase === 'finisher' && this.p.style === 'counter') { // pier lights go out one by one
      const n = Math.floor(this.finT * 8); ctx.fillStyle = 'rgba(0,0,0,' + Math.min(.6, this.finT * .4) + ')'; ctx.fillRect(0, 0, G.W, 140);
      for (let i = 0; i < 9; i++) Gfx.rect(ctx, 20 + i * (G.W - 40) / 8, 10, 3, 3, i < n ? '#2a2a30' : '#ffe2a0');
    }
    // blood on the mat
    for (const s of this.stains) Gfx.rect(ctx, Math.round(s.x - cam), Math.round(s.y), s.w, 1, s.c);
    for (const q of this.pools || []) { // blood pools: grow a little, then stay
      q.r = Math.min(q.max, q.r + 1 / 60 * 4); const x = Math.round(q.x - cam), y = Math.round(q.y), r = Math.round(q.r);
      Gfx.rect(ctx, x - r, y, r * 2, 2, '#5a0810'); Gfx.rect(ctx, x - r + 2, y - 1, Math.max(0, r * 2 - 4), 1, '#6e0a12'); Gfx.rect(ctx, x - r + 1, y + 2, Math.max(0, r * 2 - 2), 1, '#4a060c');
    }
    // referee (behind)
    const r = this.ref;
    const refPose = r.wave > 0 ? P({ gFx: 14 + Math.sin(G.t * 14) * 4, gFy: 50, gRx: -10 - Math.sin(G.t * 14) * 4, gRy: 50 }, POSE.stand) : P({ gFx: 6, gFy: 34, gRx: -2, gRy: 34 }, POSE.stand);
    if (this.phase === 'knockdown') { refPose.gFx = 12; refPose.gFy = 40 + (Math.floor(this.count * 2) % 2) * 8; }
    drawFighter(ctx, CAST.ref.look, refPose, Math.round(r.x - cam), FLOOR_Y - 6, this.p.x < r.x ? -1 : 1, { scale: .86, shadow: false });
    const order = this.ground ? [this.ground.bot, this.ground.top] : (this.p.act && !this.o.act ? [this.o, this.p] : [this.p, this.o]);
    for (const f of order) {
      const robe = this.phase === 'intro' ? true : false;
      const a = f.act, sp = a && a.A.spin && a.ph === 'st' && a.t / a.st > .35 && a.t / a.st < .85; // back turned mid-spin
      const wear = f.hp < 35 ? 3 : f.hp < 55 ? 2 : f.hp < 78 ? 1 : 0;
      const face = f.drawFace || (sp ? -f.facing : f.facing);
      if (f.rot) { ctx.save(); ctx.translate(Math.round(f.x - cam), FLOOR_Y - f.dy); ctx.rotate(f.rot); ctx.translate(-Math.round(f.x - cam), -(FLOOR_Y - f.dy)); }
      drawFighter(ctx, f.look, f.pose, Math.round(f.x - cam), Math.round(FLOOR_Y - f.dy), face, { flash: f.flash > 0 && f.state !== 'down' && this.timeScale >= 1 && this.phase !== 'sig', robe, sweat: f.tired, tired: f.tired || f.state === 'down', hurt: f.hitT > 0, headgear: f.headgear, open: f.hitT > 0, phase: f.side, wear, blood: Settings.data.blood, shadow: !f.dy });
      if (f.rot) ctx.restore();
      if (Settings.data.blood && f.bleedT > 0 && wear >= 2 && !this.ground && f.state !== 'down' && Math.random() < .015) { f.bleedT -= .3; this.parts.push({ x: f.x + f.facing * 4, y: FLOOR_Y - 47, vx: rnd(-6, 6), vy: 30, g: 520, t: 2, c: BLOOD_C[1], s: 1, fl: FLOOR_Y + rnd(-1, 5) }); }
      if (f.tells > 0 && f === this.o) { const hx = Math.round(f.x - cam), hy = FLOOR_Y - 72; Font.draw(ctx, '!', hx, hy, '#ff6a6a', { outline: OUTL }); }
      if (f.counterT > 0 && f.isPlayer) { const g = f.pose; const gx = Math.round(f.x - cam + f.facing * g.gRx), gy = FLOOR_Y - g.gRy; ctx.globalAlpha = .5 + Math.sin(G.t * 30) * .3; Gfx.circle(ctx, gx, gy, 5, '#9fd3ff'); ctx.globalAlpha = 1; }
    }
    BG.venueFront(ctx, cam, WORLD_W, this.venue);
    for (const q of this.parts) Gfx.rect(ctx, Math.round(q.x - cam), Math.round(q.y), q.s || 1, q.s || 1, q.c);
    for (const r of this.rings) { const k = 1 - r.t / r.d, rad = 3 + k * r.r; ctx.globalAlpha = 1 - k; for (let an = 0; an < 6.28; an += .45) Gfx.rect(ctx, Math.round(r.x - cam + Math.cos(an) * rad), Math.round(r.y + Math.sin(an) * rad * .8), 1, 1, r.c); ctx.globalAlpha = 1; }
    for (const k of this.streaks) { ctx.globalAlpha = Math.min(1, k.t * 8); Gfx.line(ctx, Math.round(k.x0 - cam), k.y0, Math.round(k.x1 - cam), k.y1, '#ffffff'); Gfx.line(ctx, Math.round(k.x0 - cam), k.y0 + 1, Math.round(k.x1 - cam), k.y1 + 1, '#ffe27a'); ctx.globalAlpha = 1; }
    for (const q of this.texts) Font.draw(ctx, q.s, q.x - cam, q.y, q.c, { align: 'center', outline: OUTL });
  }
  drawFinisherFX(ctx) {
    if (this.phase === 'sig' || (this.phase === 'over' && this.sigK)) {
      const T = this.sigT, K = this.sigK, lb = Math.min(18, T * 60), titleAt = { ferry: 3.5, breakwater: 2.95, signal: 1.95, storm: 3.2 }[K];
      Gfx.rect(ctx, 0, 0, G.W, lb, '#000'); Gfx.rect(ctx, 0, G.H - lb, G.W, lb, '#000');
      if (T > titleAt) { ctx.globalAlpha = Math.min(1, (T - titleAt) * 3); ctx.fillStyle = 'rgba(5,6,10,.75)'; ctx.fillRect(0, 22, G.W, 34); Font.draw(ctx, SIGS[K].n, G.W / 2, 26, '#ffe27a', { align: 'center', outline: OUTL, scale: 2 }); Font.draw(ctx, 'SIGNATURE FINISH', G.W / 2, 46, '#f4efe1', { align: 'center', outline: OUTL }); ctx.globalAlpha = 1; }
    }
    if (this.phase === 'finTiming') {
      // shrinking timing ring around the opponent
      const o = this.o, cx = Math.round(o.x - this.camX), cy = this.ground ? FLOOR_Y - 10 : FLOOR_Y - 40;
      const k = 1 - this.ringT / this.ringDur, r = 8 + Math.max(0, k) * 50;
      ctx.fillStyle = 'rgba(5,6,10,.35)'; ctx.fillRect(0, 0, G.W, G.H);
      for (let a = 0; a < Math.PI * 2; a += .05) Gfx.px(ctx, cx + Math.cos(a) * 8, cy + Math.sin(a) * 8, '#f4efe1');
      for (let a = 0; a < Math.PI * 2; a += .04) Gfx.rect(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 2, 2, Math.abs(r - 8) < 6 ? '#7aff9a' : '#ffe27a');
      Font.draw(ctx, 'TAP ' + this.finBtn.toUpperCase() + ' WHEN THE RINGS MEET', G.W / 2, 50, '#ffe27a', { align: 'center', outline: OUTL });
    }
    if (this.phase === 'finisher') {
      const T = this.finT, st = this.p.style;
      // letterbox
      const lb = Math.min(18, T * 60); Gfx.rect(ctx, 0, 0, G.W, lb, '#000'); Gfx.rect(ctx, 0, G.H - lb, G.W, lb, '#000');
      if (st === 'pressure' && T < 1.6) BG.rainDraw(ctx, 0, 0, G.W, G.H, G.t * 3, 1.6, 'rgba(200,220,255,.6)', 14);
      if (st === 'kicker' && T > .3 && T < 1.4) { ctx.globalAlpha = .35; const cx = G.W / 2, ang = (T - .3) * 4; Gfx.poly(ctx, [[cx, 100], [cx + Math.cos(ang) * 400, 100 + Math.sin(ang) * 140], [cx + Math.cos(ang + .25) * 400, 100 + Math.sin(ang + .25) * 140]], '#fff2c0'); ctx.globalAlpha = 1; }
      if (st === 'grapple') { const h = Math.min(60, T * 40); ctx.globalAlpha = .35; Gfx.rect(ctx, 0, G.H - h, G.W, h, '#2a6aa8'); ctx.globalAlpha = 1; }
      // the far camera flash
      if (T > .85 && T < 1.0) { Gfx.circle(ctx, G.W - 40, 30, 4, '#ffffff'); }
      if (T > 1.6) { const name = STYLES[st].fin, a = Math.min(1, (T - 1.6) * 3); ctx.globalAlpha = a; Font.draw(ctx, name, G.W / 2, 26, '#ffe27a', { align: 'center', outline: OUTL, scale: name.length > 18 ? 1 : 2 }); ctx.globalAlpha = 1; }
    }
  }
  drawHUD(ctx) {
    if (this.phase === 'sig') return; // letterboxed cinematic: no HUD
    if (this.phase === 'pick') { this.drawPick(ctx); return; }
    if (this.phase === 'intro') {
      const s = G.safe;
      Font.draw(ctx, this.p.look.name.toUpperCase(), 10 + s.l, 30, '#9fd3ff', { outline: OUTL });
      Font.draw(ctx, '"' + (this.p.look.nick || '') + '"', 10 + s.l, 40, '#f4efe1', { outline: OUTL });
      Font.draw(ctx, this.o.look.name.toUpperCase(), G.W - 10 - s.r, 30, '#ff9a8a', { align: 'right', outline: OUTL });
      Font.draw(ctx, '"' + (this.o.look.nick || '') + '"' + (this.rival.record ? '  ' + this.rival.record : ''), G.W - 10 - s.r, 40, '#f4efe1', { align: 'right', outline: OUTL });
      if (this.cfg.boss) { Font.draw(ctx, 'BOSS FIGHT', G.W / 2, 62, Math.sin(G.t * 8) > 0 ? '#ff5a4a' : '#ffb04a', { align: 'center', scale: 2, outline: OUTL }); Font.draw(ctx, this.cfg.boss, G.W / 2, 84, '#f4efe1', { align: 'center', outline: OUTL }); }
      Font.draw(ctx, 'TAP TO SKIP', G.W / 2, G.H - 14, '#8a90a8', { align: 'center' });
      if (UI.anyTap()) this.startReady();
      return;
    }
    const s = G.safe, W = G.W;
    // bars
    const bw = Math.min(130, W / 2 - 34 - s.l);
    const bar = (x, y, w, h, v, trail, col, right) => {
      Gfx.rect(ctx, x - 1, y - 1, w + 2, h + 2, OUTL); Gfx.rect(ctx, x, y, w, h, '#2a1a1e');
      const tw = Math.round(w * clamp(trail, 0, 100) / 100), vw = Math.round(w * clamp(v, 0, 100) / 100);
      if (right) { Gfx.rect(ctx, x + w - tw, y, tw, h, '#f4efe1'); Gfx.rect(ctx, x + w - vw, y, vw, h, col); }
      else { Gfx.rect(ctx, x, y, tw, h, '#f4efe1'); Gfx.rect(ctx, x, y, vw, h, col); }
    };
    const lx = 8 + s.l, rx = W - 8 - s.r - bw, ty = 6 + s.t;
    bar(lx, ty + 9, bw, 5, this.p.hp, this.p.dmgTrail, this.p.hp < 30 ? '#ff5a4a' : '#e8b923');
    bar(rx, ty + 9, bw, 5, this.o.hp, this.o.dmgTrail, this.o.hp < 30 ? '#ff5a4a' : '#e8b923', true);
    bar(lx, ty + 16, Math.round(bw * .75), 2, this.p.st, this.p.st, this.p.tired ? '#ff8a6a' : '#5ac8a8');
    bar(rx + bw - Math.round(bw * .75), ty + 16, Math.round(bw * .75), 2, this.o.st, this.o.st, this.o.tired ? '#ff8a6a' : '#5ac8a8', true);
    Font.draw(ctx, this.p.look.name.toUpperCase(), lx, ty, '#f4efe1', { outline: OUTL });
    Font.draw(ctx, (this.cfg.boss ? 'BOSS ' : '') + this.o.look.name.toUpperCase(), rx + bw, ty, this.cfg.boss ? (this.rage ? '#ff5a4a' : '#ffb04a') : '#f4efe1', { align: 'right', outline: OUTL });
    // clock
    const cl = Math.ceil(this.clock), mm = Math.floor(cl / 60), ss = String(cl % 60).padStart(2, '0');
    Gfx.rect(ctx, W / 2 - 22, ty - 2, 44, 24, OUTL); Gfx.rect(ctx, W / 2 - 21, ty - 1, 42, 22, '#141826');
    Font.draw(ctx, 'R' + this.round + '/' + this.rounds, W / 2, ty, '#8a90a8', { align: 'center' });
    Font.draw(ctx, mm + ':' + ss, W / 2, ty + 10, this.clock <= 10 ? '#ff6a6a' : '#f4efe1', { align: 'center' });
    const L = this.layout();
    // pause button
    Gfx.rect(ctx, L.pause.x, L.pause.y, L.pause.w, L.pause.h, 'rgba(20,24,38,.7)'); Gfx.rect(ctx, L.pause.x + 6, L.pause.y + 3, 2, 8, '#c9d6e6'); Gfx.rect(ctx, L.pause.x + 10, L.pause.y + 3, 2, 8, '#c9d6e6');
    // the opponent has read a repeated opening: say so plainly under their bars
    if (this.o.ai && this.o.ai.read && !this.cfg.scout) Font.draw(ctx, 'READING YOUR ' + ACT[this.o.ai.read].name.toUpperCase(), rx + bw, ty + 21, Math.sin(G.t * 6) > 0 ? '#ff8a6a' : '#ffb07a', { align: 'right', outline: OUTL });
    // opening streak warning on the player side (3 in a row = one more and they have it)
    if (this.D.read && !(this.o.ai && this.o.ai.read)) { const o = this.openings, k = o.length; if (k >= 3 && o[k - 1] === o[k - 2] && o[k - 2] === o[k - 3]) Font.draw(ctx, 'SAME OPENING x3', lx, ty + 21, '#c9a86a', { outline: OUTL }); }
    // finisher meter (small pips) + status
    const fp = this.finProgressText();
    if (this.sigReady) Font.draw(ctx, '★ ' + SIGS[this.sigReady].n + ' - ' + SIGS[this.sigReady].btn.toUpperCase() + '!', W / 2, ty + 26, Math.sin(G.t * 10) > 0 ? '#ffe27a' : '#ff9a6a', { align: 'center', outline: OUTL });
    else if (this.p.fin.ready && !this.p.fin.used) Font.draw(ctx, '★ ' + STYLES[this.p.style].fin + ' READY', W / 2, ty + 26, Math.sin(G.t * 8) > 0 ? '#ffe27a' : '#f2c14e', { align: 'center', outline: OUTL });
    // phase banners
    if (this.phase === 'ready') { const txt = this.phaseT < 1.1 ? 'ROUND ' + this.round : 'FIGHT!'; Font.draw(ctx, txt, W / 2, 66, '#f4efe1', { align: 'center', scale: 2, outline: OUTL }); }
    if (this.phase === 'knockdown') { Font.draw(ctx, String(Math.min(10, Math.max(1, Math.floor(this.count) + 1))), W / 2, 56, '#ff6a6a', { align: 'center', scale: 3, outline: OUTL }); if (this.me ? this.downF === this.me : this.downF.isPlayer) Font.draw(ctx, 'TAP TAP TAP TO GET UP', W / 2, 86, '#f4efe1', { align: 'center', outline: OUTL }); }
    if (this.phase === 'roundEnd') Font.draw(ctx, 'END OF ROUND ' + this.round, W / 2, 66, '#f4efe1', { align: 'center', scale: 2, outline: OUTL });
    // corner shout bubble
    if (this.shout && this.phase !== 'corner') {
      const who = this.shout.who, c = CAST[who] || CAST.ada;
      const img = Portrait.get(who, c.look, this.shout.expr, false, Math.floor(G.t * 8) % 2 === 0);
      const bx = 8 + s.l, by = 36 + s.t, bwid = Math.min(220, W - 120);
      const lines = Font.wrap(this.shout.s, bwid - 38);
      const bh = Math.max(26, lines.length * 9 + 6);
      ctx.globalAlpha = Math.min(1, this.shout.t * 3);
      Gfx.rect(ctx, bx - 1, by - 1, bwid + 2, bh + 2, OUTL); Gfx.rect(ctx, bx, by, bwid, bh, 'rgba(20,24,38,.92)');
      ctx.drawImage(img, 6, 4, 28, 30, bx + 2, by + 2, 24, 22);
      lines.forEach((l, i) => Font.draw(ctx, l, bx + 30, by + 4 + i * 9, '#f4efe1'));
      ctx.globalAlpha = 1;
    }
    if (this.phase === 'corner') { this.drawCorner(ctx); return; }
    if (this.cfg.scout) { Font.draw(ctx, 'SCOUTING - WATCH THEIR HABITS', W / 2, G.H - 16, '#ffe27a', { align: 'center', outline: OUTL }); return; }
    // ---- touch controls
    if (this.phase === 'fight' || this.phase === 'finTiming' || this.phase === 'knockdown' || this.phase === 'ready') this.drawControls(ctx, L);
  }
  drawPick(ctx) {
    const W = G.W, s = G.safe;
    ctx.fillStyle = 'rgba(5,6,10,.8)'; ctx.fillRect(0, 0, W, G.H);
    UI.title(ctx, 'PICK YOUR FINISHER', 10);
    Font.draw(ctx, 'vs ' + this.o.look.name.toUpperCase() + '   -   a FINISH button appears when they get hurt', W / 2, 24 + s.t, '#8a90a8', { align: 'center' });
    const ks = Object.keys(SIGS), N = ks.length, gap = 6, cw = Math.floor(Math.min(96, (W - s.l - s.r - 24 - gap * (N - 1)) / N)), x0 = W / 2 - (cw * N + gap * (N - 1)) / 2;
    ks.forEach((k, i) => {
      const x = x0 + i * (cw + gap), y = 44 + s.t, on = k === this.pickFin;
      Gfx.rect(ctx, x - 1, y - 1, cw + 2, 92, on ? '#f2c14e' : OUTL); Gfx.rect(ctx, x, y, cw, 90, on ? '#2a2410' : '#141826');
      Font.draw(ctx, SIGS[k].n, x + cw / 2, y + 6, on ? '#ffe27a' : '#f4efe1', { align: 'center' });
      Font.wrap(this.pickDesc(k), cw - 8).slice(0, 4).forEach((l, j) => Font.draw(ctx, l, x + cw / 2, y + 18 + j * 9, '#c9c2b2', { align: 'center' }));
      Font.draw(ctx, '★ ' + ((Game.S.journal.sigs || {})[k] || 0), x + cw / 2, y + 54, '#8a90a8', { align: 'center' });
      if (UI.btn(ctx, x + 8, y + 64, cw - 16, 20, on ? 'PICK ▶' : 'PICK', { color: on ? '#7a5a14' : '#2a3350' })) this.choosePick(k);
    });
    Font.draw(ctx, 'Last pick is highlighted. Hold off till they are nearly out for a SECRET...', W / 2, G.H - 16 - s.b, '#6a7090', { align: 'center' });
  }
  drawControls(ctx, L) {
    const c = this.ctrl, f = this.me || this.p;
    const cam = this.camX, near = (bx, by, br) => [this.p, this.o].some(q => { const sx = q.x - cam, top = FLOOR_Y - (q.state === 'down' ? 18 : 72) - (q.dy || 0); return bx + br > sx - (q.state === 'down' ? 46 : 18) && bx - br < sx + (q.state === 'down' ? 46 : 18) && by + br > top && by - br < FLOOR_Y + 4; });
    this.btnA = this.btnA || {};
    const fade = (k, on) => { const cur = this.btnA[k] == null ? 1 : this.btnA[k]; return this.btnA[k] = cur + ((on ? .32 : 1) - cur) * Math.min(1, G.dt * 10 || .16); };
    // pad (fades too when someone is standing behind it)
    const pf = fade('pad', near(L.pad.x, L.pad.y, L.pad.r) && !c.padK);
    ctx.globalAlpha = .55 * pf; Gfx.circle(ctx, L.pad.x, L.pad.y, L.pad.r + 1, OUTL); Gfx.circle(ctx, L.pad.x, L.pad.y, L.pad.r, '#2a3350'); ctx.globalAlpha = 1;
    Font.draw(ctx, '←', L.pad.x - L.pad.r + 3, L.pad.y - 4, '#8a90a8'); Font.draw(ctx, '→', L.pad.x + L.pad.r - 9, L.pad.y - 4, '#8a90a8'); if (!this.ground) { Font.draw(ctx, '↑', L.pad.x, L.pad.y - L.pad.r + 2, '#6a7090', { align: 'center' }); Font.draw(ctx, '↓', L.pad.x, L.pad.y + L.pad.r - 9, '#6a7090', { align: 'center' }); }
    if (this.ground && this.ground.bot === f) { Font.draw(ctx, '↑ STAND', L.pad.x, L.pad.y - L.pad.r - 10, Math.sin(G.t * 6) > 0 ? '#ffe27a' : '#f4efe1', { align: 'center', outline: OUTL }); const g = this.ground; Gfx.rect(ctx, L.pad.x - 20, L.pad.y - L.pad.r - 1, 40, 3, OUTL); Gfx.rect(ctx, L.pad.x - 20, L.pad.y - L.pad.r - 1, Math.round(40 * Math.min(1, g.standP / 100)), 3, '#5ac8a8'); }
    if (this.ground && this.ground.top === f) Font.draw(ctx, '← → BACK OFF', L.pad.x, L.pad.y - L.pad.r - 10, '#8a90a8', { align: 'center', outline: OUTL });
    const kx = L.pad.x + (c.padK ? c.padK.dx : 0) * .7, ky = L.pad.y + (c.padK ? c.padK.dy : 0) * .7;
    ctx.globalAlpha = pf; Gfx.circle(ctx, kx, ky, 12, OUTL); Gfx.circle(ctx, kx, ky, 11, c.padK ? '#f2c14e' : '#4a5480'); ctx.globalAlpha = 1;
    // buttons
    const g = this.ground, top = g && g.top === f;
    const lab = {
      strike: g ? (top ? 'POUND' : 'PUNCH') : (f.charging && f.charging.b === 'strike' && f.charging.t > .22 ? 'HEAVY' : 'STRIKE'),
      kick: g ? (top ? '-' : 'KICK OFF') : (f.charging && f.charging.b === 'kick' && f.charging.t > .22 ? 'HEAVY' : 'KICK'),
      guard: g ? (top ? 'BASE' : 'COVER') : 'GUARD',
      grapple: this.grappleLabel(f),
      elbow: g ? 'SUBMIT' : 'ELBOW',
    };
    const finB = this.sigReady ? SIGS[this.sigReady].btn : this.p.fin.ready && !this.p.fin.used && this.finInRange(f) ? this.finBtnFor(f) : null;
    if (finB) lab[finB] = 'FINISH';
    const cols = { strike: '#c23b3b', kick: '#2c5fae', guard: '#2f7d4f', grapple: '#b5582b', elbow: '#7a3fa0' };
    if (this.finBtnOn()) {
      const B = L.fin, pulse = Math.sin(G.t * 10) > 0;
      ctx.globalAlpha = .5 + Math.sin(G.t * 20) * .4; Gfx.rect(ctx, B.x - 3, B.y - 3, B.w + 6, B.h + 6, '#ffe27a'); ctx.globalAlpha = 1;
      Gfx.rect(ctx, B.x - 1, B.y - 1, B.w + 2, B.h + 2, OUTL); Gfx.rect(ctx, B.x, B.y, B.w, B.h, pulse ? '#c9a020' : '#a07a10');
      Font.draw(ctx, '★ FINISH', B.x + B.w / 2, B.y + 2, '#ffffff', { align: 'center', outline: OUTL });
      Font.draw(ctx, SIGS[this.pickFin].n, B.x + B.w / 2, B.y - 11, '#ffe27a', { align: 'center', outline: OUTL });
    }
    for (const [k, b] of Object.entries(L.btns)) {
      const held = !!c.btn[k], dis = lab[k] === '-' || lab[k] === 'CLOSE IN', fa = fade(k, near(b.x, b.y, b.r) && !held);
      ctx.globalAlpha = (dis ? .35 : .9) * fa;
      Gfx.circle(ctx, b.x, b.y + 1, b.r + 1, OUTL);
      Gfx.circle(ctx, b.x, b.y + (held ? 1 : 0), b.r, held ? shade(cols[k], .35) : cols[k]);
      Gfx.circle(ctx, b.x, b.y - 2 + (held ? 1 : 0), b.r - 4, held ? shade(cols[k], .45) : shade(cols[k], .12));
      if (k === finB || (k === 'strike' && f.counterT > 0 && !g)) { ctx.globalAlpha = .5 + Math.sin(G.t * 20) * .4; for (let a = 0; a < 6.28; a += .1) Gfx.px(ctx, b.x + Math.cos(a) * (b.r + 3), b.y + Math.sin(a) * (b.r + 3), k === finB ? '#ffe27a' : '#9fd3ff'); }
      ctx.globalAlpha = (dis ? .5 : 1) * Math.max(.55, fa);
      Font.draw(ctx, lab[k], b.x, b.y - 4 + (held ? 1 : 0), '#ffffff', { align: 'center', outline: OUTL });
      if (f.charging && f.charging.b === k) { const w = Math.round(28 * Math.min(1, f.charging.t / .22)); Gfx.rect(ctx, b.x - 14, b.y + 8, 28, 2, OUTL); Gfx.rect(ctx, b.x - 14, b.y + 8, w, 2, f.charging.t > .22 ? '#ffe27a' : '#f4efe1'); }
      ctx.globalAlpha = 1;
    }
  }
  drawCorner(ctx) {
    const W = G.W, s = G.safe;
    ctx.fillStyle = 'rgba(5,6,10,.86)'; ctx.fillRect(0, 0, W, G.H);
    const who = this.cfg.spar ? 'ada' : this.cornerName, c = CAST[who];
    UI.title(ctx, 'BETWEEN ROUNDS  -  ' + this.round + ' OF ' + this.rounds, 8);
    drawPortraitFrame(ctx, Portrait.get(who, c.look, this.p.hp < 40 ? 'vulnerable' : this.p.r.landed > this.o.r.landed ? 'amused' : 'neutral'), 14 + s.l, 26, 1.5);
    Font.draw(ctx, c.name.toUpperCase(), 14 + s.l, 96, '#e8b923');
    const tx = 84 + s.l, tw = W - tx - 14 - s.r;
    let y = 28;
    for (const tip of this.cornerAdvice) { const ls = Font.wrap('"' + tip + '"', tw); ls.forEach(l => { Font.draw(ctx, l, tx, y, '#f4efe1'); y += 10; }); y += 4; }
    const pr = this.p.r, or = this.o.r;
    y = Math.max(y + 2, 92);
    Font.draw(ctx, `LANDED  ${pr.landed} - ${or.landed}     TAKEDOWNS  ${pr.tds} - ${or.tds}     PARRIES  ${pr.parries}`, tx, y, '#8a90a8');
    if (UI.btn(ctx, W / 2 - 60, G.H - 34 - s.b, 120, 24, 'NEXT ROUND  ▶')) this.nextRound();
  }
}

// ---------------------------------------------------------------------------
// AI. Decides on a timer; reacts to *visible* wind-ups after a human-like
// reaction delay. Habits trigger on situations; reads build from your openings.
// ---------------------------------------------------------------------------
class AIBrain {
  constructor(f, fight, D, habit, style, scoutBias) {
    Object.assign(this, { f, fight, D, habit, style, t: 0, pending: [], read: null, readLeft: 2, want: (STYLES[style] || STYLES.counter).want, scoutBias });
    this.habitP = scoutBias ? .95 : D.habit; this.thirdJabCount = 0; this.wantStand = false; this.guardHold = 0; this.lastJab = -9;
  }
  update(dt) {
    const f = this.f, o = f.opp, F = this.fight;
    this.t -= dt;
    // pending reactions to things we saw
    for (const p of this.pending) p.t -= dt;
    const due = this.pending.filter(p => p.t <= 0); this.pending = this.pending.filter(p => p.t > 0);
    for (const p of due) this.react(p);
    if (this.guardHold > 0) { this.guardHold -= dt; if (this.guardHold <= 0 && !this.keepGuard) F.intentGuard(f, false); }
    if (F.ground) { this.groundThink(dt); return; }
    // track the opponent turtling (for guardShoot)
    o._guardTime = o.guarding ? (o._guardTime || 0) + dt : 0;
    if (this.t > 0) return;
    this.t = this.D.think * rnd(.7, 1.3);
    if (!f.free) return;
    const d = Math.abs(f.x - o.x);
    // ---- habits (situational, predictable)
    const H = this.habit, hp = this.habitP;
    if (H === 'fenceCharge' && f.atFence && d < 60 && Math.random() < hp) { f.moveIn = 1; if (d <= ACT.heavy.rng) { F.intentAttack(f, 'heavy', .6); return; } }
    if (H === 'guardShoot' && o._guardTime > .6 && d < 60 && Math.random() < hp) { F.intentGrapple(f); return; }
    if (H === 'tiredLunge' && f.st < 35 && d < 58 && Math.random() < hp * .6) { f.moveIn = 1; if (d < 50) { F.intentAttack(f, 'hkick', .5); return; } }
    if (H === 'thirdJab' && this.thirdJabCount >= 2 && d < 50 && Math.random() < hp) { F.intentGuard(f, true); this.guardHold = .7; this.thirdJabCount = 0; return; }
    // ---- a read on the player's favourite opening
    if (this.read && this.D.read) {
      const A = ACT[this.read];
      const quiet = F.simT - (o.lastAtkSim || -9) > .7;
      if (quiet && d <= A.rng + 6 && d > A.rng - 12) {
        if (A.kind === 'kick') { f.moveIn = -1; this.t = .25; return; }      // step out of the kick's range
        if (A.kind === 'grapple') { f.moveIn = -.6; this.t = .2; if (d < 40) F.intentAttack(f, 'jab'); return; }
        if (Math.random() < .75) { F.intentGuard(f, true); this.guardHold = .35; this.t = .3; return; } // be ready to parry
      }
    }
    // ---- stamina management
    const tired = f.st < 22;
    // ---- spacing
    let want = this.want + (tired ? 14 : 0);
    if (this.style === 'grapple' && o.tired) want = 26;
    const jitter = Math.sin(F.simT * 1.7 + f.side) * 4;
    const delta = d - (want + jitter);
    f.moveIn = Math.abs(delta) < 4 ? 0 : clamp(delta / 10, -1, 1);
    if (f.atFence && f.moveIn < 0) f.moveIn = .2; // circle off the fence
    // ---- offense
    const ag = this.D.aggro * (STYLES[this.style] ? STYLES[this.style].aggr : .7) * (tired ? .35 : 1);
    if (Math.random() > ag * .75) return;
    const opts = [];
    const add = (t, w) => { const A = ACT[t]; if (d <= A.rng && w > 0 && f.st > A.cost * .6) opts.push([t, w]); };
    const S = this.style;
    add('jab', S === 'counter' ? 2 : 3);
    add('heavy', S === 'pressure' ? 2.2 : 1.2);
    add('kick', S === 'kicker' ? 3.5 : 1.2);
    add('hkick', S === 'kicker' ? 1.6 : .5);
    add('body', S === 'pressure' ? 1.5 : .6);
    add('uppercut', S === 'pressure' || S === 'counter' ? .8 : .35);
    add('legkick', S === 'kicker' ? 1.5 : .6);
    add('spinkick', S === 'kicker' ? .45 : .1);
    if (o.legDmg >= 3) add('legkick', 1.2); // they smell a hurt leg
    if (d <= ACT.takedown.rng) add('takedown', S === 'grapple' ? 3 : .5);
    if (S === 'grapple' && d > 34 && d < 62 && f.st > 30 && Math.random() < .3) opts.push(['shoot', 2]);
    if (o.act && o.act.ph === 'rc' && d < ACT.heavy.rng) opts.push(['heavy', 4]);   // punish recovery
    if (S === 'counter' && !(o.act) && Math.random() < .5) { F.intentGuard(f, true); this.guardHold = .4; return; }
    if (!opts.length) return;
    let sum = opts.reduce((s, x) => s + x[1], 0), r = Math.random() * sum;
    for (const [t, w] of opts) { r -= w; if (r <= 0) { if (t === 'shoot' || t === 'takedown') F.intentGrapple(f); else F.intentAttack(f, t, rnd(0, .5)); break; } }
  }
  // the opponent started a visible action
  seeStart(o, type) {
    const A = ACT[type];
    if (type === 'jab') { this.thirdJabCount++; } else this.thirdJabCount = 0;
    const delay = this.D.react + rnd(0, .08);
    if (delay >= A.st + A.ac) return; // too fast to see coming
    this.pending.push({ t: delay, type, o });
  }
  react(p) {
    const f = this.f, o = p.o, F = this.fight;
    if (!o.act || o.act.type !== p.type || o.act.ph === 'rc') return;
    if (!f.free && !f.guarding) return;
    const d = Math.abs(f.x - o.x), A = ACT[p.type];
    if (A.kind === 'grapple') { f.sprawlT = .3; return; }
    if (d > A.rng + 3) return;
    const remaining = (o.act.ph === 'st' ? o.act.st - o.act.t : 0);
    // beat it with a faster shot, step out, or guard
    if (remaining > ACT.jab.st + .02 && d <= ACT.jab.rng && Math.random() < .45) { F.intentAttack(f, 'jab'); return; }
    if (A.kind === 'kick' && Math.random() < .5) { f.moveIn = -1; this.t = .3; return; }
    F.intentGuard(f, true); this.guardHold = .45;
  }
  seeWhiff(o) { const d = Math.abs(this.f.x - o.x); if (d <= ACT.heavy.rng + 4 && Math.random() < .8) this.pending.push({ t: this.D.react * .8, type: '_punish', o, punish: true }); }
  onParry() { const F = this.fight; setTimeout(() => { if (this.f.free && !F.ground && F.phase === 'fight') { F.intentGuard(this.f, false); F.intentAttack(this.f, Math.random() < .6 ? 'heavy' : 'jab'); } }, this.D.react * 600); }
  onHit() {
    const F = this.fight, f = this.f;
    if (this.habit === 'answerBack' && f.hitsInRow >= 2 && Math.random() < this.habitP) setTimeout(() => { if (F.phase === 'fight' && !F.ground) F.intentAttack(f, 'heavy', .7); }, 220);
  }
  onSelfAct(type) {
    if (this.habit === 'jabKick' && type === 'jab' && Math.random() < this.habitP) { const F = this.fight; setTimeout(() => { if (F.phase === 'fight' && !F.ground) F.intentAttack(this.f, 'hkick', .4); }, 330); }
  }
  groundThink(dt) {
    const F = this.fight, g = F.ground, f = this.f;
    if (this.t > 0) return;
    this.t = this.D.think * rnd(.8, 1.4);
    if (!f.free) return;
    if (g.top === f) {
      f.guarding = false;
      const r = Math.random();
      if (r < .45 + (this.style === 'grapple' ? .15 : 0)) F.groundButton(f, 'strike');
      else if (r < .75) F.groundButton(f, 'grapple');
      else { F.intentGuard(f, true); this.guardHold = .5; }
    } else {
      this.wantStand = f.st > 15;
      const r = Math.random(), top = g.top;
      if (top.act && top.act.ph === 'rc' && Math.random() < .5 + this.fight.diffIdx * .15) { F.groundButton(f, 'grapple'); return; }
      if (r < .4) F.groundButton(f, 'kick');
      else if (r < .65) { F.intentGuard(f, true); this.guardHold = .5; }
      else if (r < .8) F.groundButton(f, 'strike');
    }
  }
}
// punish handling piggybacks on react()
const _react = AIBrain.prototype.react;
AIBrain.prototype.react = function (p) {
  if (p.punish) { const f = this.f, o = p.o, F = this.fight; if (f.free && o.act && o.act.ph === 'rc' && Math.abs(f.x - o.x) <= ACT.heavy.rng + 2) { F.intentGuard(f, false); F.intentAttack(f, Math.random() < .55 ? 'heavy' : 'jab'); } return; }
  return _react.call(this, p);
};
