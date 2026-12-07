// ---------------------------------------------------------------------------
// v1.13: money that matters (My Gym: upgrades, trainers, gear, maps, trophies),
// stat cap 10, daily challenge, title belt, final boss, rematches, KO replay.
// ---------------------------------------------------------------------------
const STAT_CAP = 10;
// levels past 5 still help, just a little less each (keeps 10 strong but not broken)
function effStat(v) { return v <= 5 ? v : 5 + (v - 5) * .7; }

const GYM_UPS = [
  { k: 'bag', n: 'HEAVY BAGS', d: '+5% punch damage per level', cost: [150, 400, 900] },
  { k: 'pads', n: 'KICK PADS', d: '+5% kick damage per level', cost: [150, 400, 900] },
  { k: 'mats', n: 'WRESTLING MATS', d: 'Better takedowns, sweeps and subs', cost: [150, 400, 900] },
  { k: 'bikes', n: 'AIR BIKES', d: '+6% stamina recovery per level', cost: [150, 400, 900] },
  { k: 'ice', n: 'ICE BATHS', d: '+3 health back between rounds per level', cost: [200, 500, 1000] },
];
const TRAINERS = [
  { k: 'ada', n: 'ADA - HEAD COACH', d: 'Chance that training gives +2', cost: [100, 250, 500, 900, 1500] },
  { k: 'soap', n: 'SOAP - CUTMAN', d: '+2 health back between rounds per level', cost: [100, 250, 500, 900, 1500] },
  { k: 'kit', n: 'KIT - SPARRING PARTNER', d: 'Take 3% less damage per level', cost: [100, 250, 500, 900, 1500] },
  { k: 'june', n: 'JUNE - FOOD AND REST', d: '+4% stamina recovery per level', cost: [100, 250, 500, 900, 1500] },
];
const PRO_GEAR = [
  { k: 'gloves', n: 'WEIGHTED GLOVES', d: '+6% punch damage', price: 300 },
  { k: 'shins', n: 'SHIN GUARDS', d: '+6% kick damage', price: 300 },
  { k: 'grip', n: 'GRIP SHORTS', d: '+1 wrestling', price: 350 },
  { k: 'guard', n: 'GOLD MOUTHGUARD', d: 'Take 6% less damage', price: 450 },
  { k: 'towel', n: 'LUCKY TOWEL', d: '+4 health back between rounds', price: 250 },
  { k: 'wraps', n: "CHAMPION'S WRAPS", d: '+5% damage on everything', price: 1200 },
];
const MAP_PRICES = { cliff: 200, ferry: 250, market: 250, garage: 200, forest: 300 };
const TROPHIES = [
  ['firstWin', 'FIRST WIN', 'Win any fight.'], ['ko', 'KNOCKOUT ARTIST', 'Win by knockout.'], ['sub', 'TAP ARTIST', 'Win by submission.'],
  ['rematch', 'RUN IT BACK', 'Win a rematch.'], ['rung10', 'HALFWAY UP', 'Clear ladder rung 10.'], ['boss', 'BOSS SLAYER', 'Beat a ladder boss.'],
  ['allBoss', 'ALL FOUR BOSSES', 'Clear ladder rung 20.'], ['ferryman', 'LAST BOAT HOME', 'Beat the secret final boss.'], ['belt', 'CHAMPION', 'Win the title belt.'],
  ['defend5', 'FIVE DEFENSES', 'Defend the belt 5 times.'], ['daily', 'DAILY GRIND', 'Win a daily challenge.'], ['daily7', 'WEEK OF WAR', 'Win 7 daily challenges.'],
  ['gymMax', 'DREAM GYM', 'Max every gym upgrade.'], ['team', 'PAID IN FULL', 'Max every trainer.'], ['rich', 'BIG MONEY', 'Have $10,000.'],
  ['online', 'ONLINE WARRIOR', 'Win an online fight.'], ['cup', 'CUP WINNER', 'Win an Arcade tournament.'], ['surv5', 'SURVIVOR', 'Win 5 in a row in Survival.'],
  ['surv10', 'UNBREAKABLE', 'Win 10 in a row in Survival.'], ['bag', 'FAST HANDS', 'Score 3000 on the Speed Bag.'], ['pads', 'SHARP EARS', 'Score 25 in Pad Work.'],
];

Object.assign(Game, {
  spend(n) {
    const c = this.c();
    if (c.money < n) { Audio_.sfx('bad'); G.toast('Not enough money. Win fights to earn more.', 2.5); return false; }
    c.money -= n; Audio_.sfx('coin'); this.checkRich(); this.saveAll(); return true;
  },
  gymLv(k) { return ((this.c().gym || {})[k]) || 0; },
  coachLv(k) { return ((this.c().coach || {})[k]) || 0; },
  hasGear(k) { return !!(this.S.gear || {})[k]; },
  mapOpen(k) { return !MAP_PRICES[k] || !!(this.S.maps || {})[k] || !!this.S.maxed; },
  // everything bought with money, rolled into fight bonuses
  perks() {
    const g = k => this.gymLv(k), t = k => this.coachLv(k), h = k => this.hasGear(k) ? 1 : 0;
    const all = h('wraps') * .05;
    return {
      pdmg: 1 + .05 * g('bag') + .06 * h('gloves') + all,
      kdmg: 1 + .05 * g('pads') + .06 * h('shins') + all,
      wres: .5 * g('mats') + h('grip'),
      regen: 1 + .06 * g('bikes') + .04 * t('june'),
      heal: 3 * g('ice') + 2 * t('soap') + 4 * h('towel'),
      armor: Math.max(.75, 1 - .03 * t('kit') - .06 * h('guard')),
    };
  },
  trophy(id) {
    const S = this.S; S.trophies = S.trophies || {};
    if (S.trophies[id]) return;
    S.trophies[id] = Date.now(); const T = TROPHIES.find(x => x[0] === id);
    G.toast('TROPHY: ' + (T ? T[1] : id), 3.5); Audio_.sfx('chime'); this.saveAll();
  },
  checkRich() { if (this.S.career && this.S.career.money >= 10000) this.trophy('rich'); },
  checkMaxes() {
    if (GYM_UPS.every(u => this.gymLv(u.k) >= u.cost.length)) this.trophy('gymMax');
    if (TRAINERS.every(u => this.coachLv(u.k) >= u.cost.length)) this.trophy('team');
  },
});
// cheat code: everything to the top
Game.maxCareer = function (c) {
  if (!c) return;
  c.stats = { str: STAT_CAP, kick: STAT_CAP, wres: STAT_CAP, cardio: STAT_CAP };
  c.money = Math.max(c.money || 0, 999999);
  c.gym = {}; GYM_UPS.forEach(u => c.gym[u.k] = u.cost.length);
  c.coach = {}; TRAINERS.forEach(u => c.coach[u.k] = u.cost.length);
};
const _maxAll = Game.maxAll;
Game.maxAll = function () {
  const S = this.S;
  S.gear = {}; PRO_GEAR.forEach(g => S.gear[g.k] = true);
  S.maps = {}; Object.keys(MAP_PRICES).forEach(k => S.maps[k] = true);
  _maxAll.call(this);
};
// every recorded fight feeds trophies + rematch memory
const _record = Game.record;
Game.record = function (res, label) {
  _record.call(this, res, label);
  if (!res.win) return;
  const S = this.S; S.beaten = S.beaten || {};
  const R = RIVALS[res.rival]; if (R) S.beaten[R.cast] = (S.beaten[R.cast] || 0) + 1;
  this.trophy('firstWin');
  if (res.method === 'KO' || res.method === 'TKO') this.trophy('ko');
  if (res.method === 'SUBMISSION') this.trophy('sub');
  if (res.rematch) this.trophy('rematch');
  this.checkRich(); this.saveAll();
};

// ------------------------------------------------------------------ rematches: they remember you
const TAUNTS = {
  moreno: ['Lucky shot last time. Not tonight.', 'I watched the tape forty times. Forty.'],
  kit: ["You got me once. I've been kicking a pole all month.", 'Rematch. Same gloves, new legs.'],
  grady: ["Old man's still here. You won't be.", 'Third jab, remember? Tonight there is a fourth.'],
  bram: ["The lighthouse doesn't fall twice.", 'I let you have that one. Did you know that?'],
  sora: ['I let you up last time. That was a mistake.', 'Tonight the mat is mine.'],
  jett: ['Zero losses. Except yours. Fixing that.', "Golden kid's back, and he's angry."],
  victor: ['You cost me a lot of money. Now you pay.', 'Everybody has a price. Tonight is yours.'],
  soap: ["Kid. I taught half the moves you've got. Not all of them.", 'One more round, for old times.'],
  ada: ["You beat a memory. Let's see you do it twice.", "I don't lose to the same student twice."],
};
const Rematch = {
  get(rival) {
    const R = RIVALS[rival]; if (!R) return null;
    const n = ((Game.S.beaten || {})[R.cast]) || 0; if (!n) return null;
    const pool = TAUNTS[R.cast] || ['Remember me? I remember you.'];
    return { n, taunt: pool[(n + (Date.now() / 86400000 | 0)) % pool.length] };
  },
  // they come back a little stronger and a lot angrier
  apply(cfg, rival, baseStats) {
    const rm = this.get(rival); if (!rm) return cfg;
    const st = {}; const b = baseStats || RIVALS[rival].stats;
    for (const k of ['str', 'kick', 'wres', 'cardio']) st[k] = (b[k] || 0) + Math.min(3, rm.n);
    cfg.oStats = st; cfg.rematch = true; cfg.taunt = rm.taunt;
    cfg.dOver = Object.assign({}, cfg.dOver || {}, { aggro: ((cfg.dOver && cfg.dOver.aggro) || 1) * 1.15 });
    return cfg;
  },
};

// ------------------------------------------------------------------ final boss + belt
RIVALS.bossFerry = { cast: 'bram', style: 'pressure', habit: 'answerBack', stats: { str: 9, kick: 7, wres: 8, cardio: 9 }, venue: 'ferry', record: '99-0' };
const FERRYMAN_LOOK = defaultLook({ name: 'The Ferryman', nick: 'Last Boat Home', skin: 1, build: 'heavy', hair: 'bald', facial: 'beard', gloves: 'stars', shortsPat: 'waves', waist: 'black', corner: 1, robe: 'slicker', style: 'pressure', victory: 'nod' });
const _rung = Ladder.rung.bind(Ladder);
Ladder.FINAL = 30;
Ladder.rung = function (n) {
  if (n === this.FINAL) return { r: 'bossFerry', R: RIVALS.bossFerry, stats: { str: 11, kick: 9, wres: 10, cardio: 11 }, boss: 'THE FERRYMAN', final: true, look: FERRYMAN_LOOK, name: 'FINAL BOSS', venue: 'ferry', rounds: 5, pay: 5000,
    dOver: { react: .1, think: .07, habit: .2, aggro: 1.25, read: true, odmg: 2.1, pdmg: .7 } };
  return _rung(n);
};
Ladder.belt = function () { const S = Game.S; S.belt = S.belt || { held: false, def: 0, won: 0 }; return S.belt; };
Ladder.titleFight = function () {
  const B = this.belt();
  let n = 11 + B.def * 2; if (n % 5 === 0) n++;
  const info = _rung(n);
  info.name = B.held ? 'TITLE DEFENSE #' + (B.def + 1) : 'TITLE SHOT';
  info.venue = B.held ? 'defense' : 'title'; info.rounds = 5; info.pay = 500 + 150 * B.def;
  return info;
};
Ladder.after = function (info, n, res) {
  const c = Game.c(), L2 = this.data();
  if (res.win) {
    c.money += info.pay; L2.wins++; L2.best = Math.max(L2.best, n); L2.rung = n + 1;
    G.toast((info.boss ? 'BOSS DOWN: ' + info.boss : 'Rung ' + n + ' cleared!') + '  +$' + info.pay, 3.5);
    if (info.boss) Game.trophy('boss');
    if (n >= 10) Game.trophy('rung10');
    if (n >= 20) Game.trophy('allBoss');
    if (info.final) { Game.trophy('ferryman'); Game.unlock('defenseSet', 'Defense Night set'); }
  } else G.toast('Rung ' + n + ' holds. Train and try again.', 3.5);
  Game.checkRich(); Game.saveAll(); G.go(new LadderScene());
};
Ladder.afterTitle = function (info, res) {
  const c = Game.c(), B = this.belt();
  if (res.win) {
    c.money += info.pay;
    if (B.held) { B.def++; G.toast('BELT DEFENDED! (' + B.def + ')  +$' + info.pay, 4); if (B.def >= 5) Game.trophy('defend5'); }
    else { B.held = true; B.won++; G.toast('NEW CHAMPION!  +$' + info.pay, 4); Game.trophy('belt'); }
  } else if (B.held) { B.held = false; G.toast('You lost the belt. Win a title shot to take it back.', 4); }
  else G.toast('No belt tonight. Train and take another shot.', 3.5);
  Game.checkRich(); Game.saveAll(); G.go(new LadderScene());
};
Ladder.fightCfg = function (info, label, after) {
  const cfg = { rival: info.r, venue: info.venue, rounds: info.rounds, label, exhibition: true, cornerName: info.r === 'bossSoap' ? 'ada' : 'soap', oStats: info.stats, dOver: info.dOver, oppLook: info.look, boss: info.boss, after };
  if (info.final) cfg.taunt = 'Every fighter in Greyhaven rides my boat in the end. Climb aboard.';
  else Rematch.apply(cfg, info.r, info.stats);
  return cfg;
};

// ------------------------------------------------------------------ daily challenge
const DAILY_RULES = [
  { k: 'kicksOnly', n: 'KICKS ONLY', d: 'Your punches barely hurt today. Win with your legs.' },
  { k: 'lowHp', n: 'HALF HEALTH', d: 'You start the fight with half your health.' },
  { k: 'oneRound', n: 'ONE ROUND WAR', d: 'One 90 second round. Make it count.' },
  { k: 'noGuard', n: 'NO GUARD', d: 'Your guard is off. Move, slip and hit first.' },
  { k: 'giant', n: 'GIANT KILLER', d: 'They are boss-strong today. Hit and stay smart.' },
];
const Daily = {
  key() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); },
  data() { const S = Game.S; S.daily = S.daily || { last: null, streak: 0, total: 0, lastWin: null }; return S.daily; },
  done() { return this.data().last === this.key(); },
  today() {
    const k = this.key(), r = seeded(+k.replace(/-/g, '') * 7919);
    r(); r();
    const pool = ['moreno', 'kit', 'grady', 'bram', 'sora', 'jett', 'kit2', 'jett2'];
    const rival = pool[Math.floor(r() * pool.length)], rule = DAILY_RULES[Math.floor(r() * DAILY_RULES.length)];
    const venue = Ladder.maps[Math.floor(r() * Ladder.maps.length)], sky = ['clear', 'rain', 'snow', 'fog', 'drizzle'][Math.floor(r() * 5)];
    const D = this.data(), streak = D.lastWin && (Date.parse(k) - Date.parse(D.lastWin)) <= 86400000 * 1.5 ? D.streak : 0;
    return { rival, rule, venue, sky, pay: Math.min(500, 250 + streak * 25), streak };
  },
  start() {
    const T = this.today(), R = RIVALS[T.rival], st = {};
    for (const k of ['str', 'kick', 'wres', 'cardio']) st[k] = R.stats[k] + (T.rule.k === 'giant' ? 4 : 2);
    BG.weather = T.sky;
    const cfg = { rival: T.rival, venue: T.venue, label: 'Daily ' + this.key(), exhibition: true, cornerName: 'soap', oStats: st, rule: T.rule.k,
      dOver: T.rule.k === 'giant' ? { odmg: 1.35, aggro: 1.15 } : {}, rounds: T.rule.k === 'oneRound' ? 1 : 3, roundLen: T.rule.k === 'oneRound' ? 90 : undefined,
      after: res => {
        const D = this.data(); D.last = this.key();
        if (res.win) { D.streak = T.streak + 1; D.total++; D.lastWin = this.key(); Game.c().money += T.pay; G.toast('DAILY CHALLENGE WON!  +$' + T.pay, 4); Game.trophy('daily'); if (D.total >= 7) Game.trophy('daily7'); }
        else { D.streak = 0; G.toast('Daily challenge lost. New one tomorrow.', 3.5); }
        Game.checkRich(); Game.saveAll(); G.go(new DailyScene());
      } };
    Rematch.apply(cfg, T.rival, st);
    Story.fight(cfg);
  },
};
class DailyScene {
  enter() { Audio_.play('title'); }
  draw(ctx) {
    const W = G.W, s = G.safe, T = Daily.today(), R = RIVALS[T.rival], C = CAST[R.cast], done = Daily.done(), D = Daily.data();
    ctx.fillStyle = '#10131e'; ctx.fillRect(0, 0, W, G.H);
    UI.title(ctx, 'DAILY CHALLENGE  -  ' + Daily.key());
    const x = 20 + s.l, w = W - 40 - s.l - s.r;
    UI.panel(ctx, x, 26 + s.t, w, 118, '#141826', done ? '#3b4466' : '#e8b923');
    ctx.drawImage(Portrait.get(R.cast, C.look, 'angry'), x + 8, 32 + s.t);
    Font.draw(ctx, T.rule.n, x + 56, 34 + s.t, '#ffe27a', { scale: 2 });
    Font.wrap(T.rule.d, w - 64).forEach((l, i) => Font.draw(ctx, l, x + 56, 52 + s.t + i * 9, '#f4efe1'));
    Font.draw(ctx, 'VS ' + C.look.name.toUpperCase() + '  (' + STYLES[R.style].n + ')', x + 8, 82 + s.t, '#c9c2b2');
    Font.draw(ctx, 'MAP: ' + ((VENUES[T.venue] || {}).n || T.venue.toUpperCase()) + '    WEATHER: ' + T.sky.toUpperCase(), x + 8, 94 + s.t, '#8a90a8');
    Font.draw(ctx, 'REWARD: $' + T.pay + (T.streak ? '   (streak ' + T.streak + ' - bigger reward)' : ''), x + 8, 106 + s.t, '#9fffb0');
    Font.draw(ctx, 'Won so far: ' + D.total + (Rematch.get(T.rival) ? '    They remember you. Rematch!' : ''), x + 8, 118 + s.t, '#8a90a8');
    if (done) Font.draw(ctx, 'DONE FOR TODAY - A NEW ONE COMES TOMORROW', W / 2, 130 + s.t, '#e8b923', { align: 'center' });
    else if (UI.btn(ctx, W - 120 - s.r, G.H - 30 - s.b, 104, 22, 'FIGHT ▶', { color: '#7a2a28' })) Daily.start();
    if (UI.back(ctx)) G.go(new TitleScene());
  }
}

// ------------------------------------------------------------------ My Gym: spend the money
class GymScene {
  constructor(back) { this.back = back || (() => G.go(new TitleScene())); this.tab = GymScene.tab || 'GYM'; }
  enter() { Audio_.play('town'); Audio_.ambience(['rain']); Game.checkRich(); }
  exit() { Audio_.ambience([]); }
  row(ctx, y, name, desc, lv, max, btn, cost, onBuy, owned) {
    const W = G.W, s = G.safe, x = 14 + s.l, w = W - 28 - s.l - s.r;
    UI.panel(ctx, x, y, w, 21, '#141826', '#2a3350');
    Font.draw(ctx, name, x + 5, y + 3, '#ffe27a'); Font.draw(ctx, desc, x + 5, y + 12, '#8a90a8');
    if (max) for (let j = 0; j < max; j++) Gfx.rect(ctx, x + w - 128 + j * 7, y + 6, 5, 8, j < lv ? '#f2c14e' : '#2a3350');
    const full = max ? lv >= max : owned;
    if (UI.btn(ctx, x + w - 86, y + 2, 82, 17, full ? (max ? 'MAXED' : 'OWNED') : btn + ' $' + cost, { disabled: full, color: '#1d3326' })) onBuy();
  }
  draw(ctx) {
    const W = G.W, s = G.safe, S = Game.S;
    BG.gym(ctx, G.t, { bulb: 'lit', chapter: 5, ladder: false }); ctx.fillStyle = 'rgba(5,6,10,.86)'; ctx.fillRect(0, 0, W, G.H);
    if (UI.back(ctx)) return this.back();
    if (!S.career) {
      UI.title(ctx, 'MY GYM');
      Font.draw(ctx, 'Start a career first - money comes from your fights.', W / 2, 70, '#f4efe1', { align: 'center' });
      if (UI.btn(ctx, W / 2 - 60, 90, 120, 20, 'START CAREER', { color: '#3a2e18' })) Story.newCareer();
      return;
    }
    const c = Game.c(); c.gym = c.gym || {}; c.coach = c.coach || {}; S.gear = S.gear || {}; S.maps = S.maps || {};
    UI.title(ctx, 'MY GYM');
    Font.draw(ctx, '$' + c.money, W - 8 - s.r, 8 + s.t, '#9fffb0', { align: 'right' });
    const tabs = ['GYM', 'TRAINERS', 'GEAR', 'MAPS', 'TROPHIES'], tw = Math.floor((W - 28 - s.l - s.r) / tabs.length);
    tabs.forEach((t, i) => { if (UI.btn(ctx, 14 + s.l + i * tw, 22 + s.t, tw - 3, 14, t, { sel: this.tab === t })) GymScene.tab = this.tab = t; });
    let y = 40 + s.t;
    if (this.tab === 'GYM') {
      GYM_UPS.forEach(u => { const lv = c.gym[u.k] || 0; this.row(ctx, y, u.n, u.d, lv, u.cost.length, 'BUY', u.cost[lv], () => { if (Game.spend(u.cost[lv])) { c.gym[u.k] = lv + 1; G.toast(u.n + ' upgraded to level ' + (lv + 1), 2.5); Game.checkMaxes(); Game.saveAll(); } }); y += 23; });
      Font.draw(ctx, 'Upgrades help in every fight you take.', W / 2, y + 2, '#6a7090', { align: 'center' });
    } else if (this.tab === 'TRAINERS') {
      TRAINERS.forEach(u => { const lv = c.coach[u.k] || 0; this.row(ctx, y, u.n, u.d, lv, u.cost.length, 'PAY', u.cost[lv], () => { if (Game.spend(u.cost[lv])) { c.coach[u.k] = lv + 1; Game.rel(u.k, 1); G.toast(CAST[u.k].name.split(' ')[0] + ': "' + ['Appreciate it.', "Now we're talking.", "I won't forget this.", 'You spoil me, champ.', "Best paid team on the coast."][lv] + '"', 3); Game.checkMaxes(); Game.saveAll(); } }); y += 23; });
      Font.draw(ctx, 'Paying your team makes them better - and they like you more.', W / 2, y + 2, '#6a7090', { align: 'center' });
    } else if (this.tab === 'GEAR') {
      PRO_GEAR.forEach(g => { this.row(ctx, y, g.n, g.d, 0, 0, 'BUY', g.price, () => { if (Game.spend(g.price)) { S.gear[g.k] = true; G.toast('Bought ' + g.n, 2.5); Game.saveAll(); } }, !!S.gear[g.k]); y += 22; });
    } else if (this.tab === 'MAPS') {
      Object.keys(MAP_PRICES).forEach(k => { const own = Game.mapOpen(k); this.row(ctx, y, VENUES[k].n, own ? 'Unlocked in Quick Fight.' : 'Unlock this map for Quick Fight.', 0, 0, 'BUY', MAP_PRICES[k], () => { if (Game.spend(MAP_PRICES[k])) { S.maps[k] = true; G.toast(VENUES[k].n + ' unlocked!', 2.5); Game.saveAll(); } }, own); y += 23; });
    } else {
      const T = S.trophies || {}, cols = TROPHIES.length > 24 && W >= 340 ? 5 : TROPHIES.length > 15 ? 4 : 3, cw = Math.floor((W - 28 - s.l - s.r) / cols);
      const rh = Math.min(22, Math.floor((G.H - 22 - s.b - y) / Math.ceil(TROPHIES.length / cols)));
      TROPHIES.forEach(([id, n, d], i) => {
        const x = 14 + s.l + (i % cols) * cw, yy = y + Math.floor(i / cols) * rh, got = !!T[id], sel = this.sel === id;
        UI.panel(ctx, x, yy, cw - 3, rh - 2, got ? '#2a2410' : '#141826', sel ? '#f4efe1' : got ? '#e8b923' : '#2a3350');
        const cx = x + 8, cc = got ? '#f2c14e' : '#3a4060', cy = yy + Math.floor(rh / 2) - 10; // little cup
        Gfx.rect(ctx, cx - 4, cy + 3, 9, 6, cc); Gfx.rect(ctx, cx - 1, cy + 9, 3, 4, cc); Gfx.rect(ctx, cx - 4, cy + 13, 9, 2, cc);
        Gfx.rect(ctx, cx - 6, cy + 4, 2, 3, cc); Gfx.rect(ctx, cx + 5, cy + 4, 2, 3, cc);
        const ln = Font.wrap(got ? n : '???', cw - 22).slice(0, 2);
        ln.forEach((l, k) => Font.draw(ctx, l, x + 16, yy + (ln.length > 1 ? 1 + k * 8 : Math.floor(rh / 2) - 4), got ? '#ffe27a' : '#6a7090'));
        if (UI.clicked(x, yy, cw - 3, rh - 2)) { this.sel = id; Audio_.sfx('ui'); }
      });
      const selT = TROPHIES.find(t => t[0] === this.sel);
      Font.draw(ctx, selT ? (T[selT[0]] ? selT[1] + ': ' : 'HOW TO GET IT: ') + selT[2] : 'Tap a trophy to see how to get it.', W / 2, G.H - 20 - s.b, selT ? '#f4efe1' : '#6a7090', { align: 'center' });
      const B = Ladder.belt();
      Font.draw(ctx, (B.held ? 'BELT HOLDER  -  ' + B.def + ' defenses' : B.won ? 'Former champion' : 'No belt yet') + '     Trophies: ' + Object.keys(T).length + '/' + TROPHIES.length, W / 2, G.H - 10 - s.b, '#c9c2b2', { align: 'center' });
    }
  }
}

// ------------------------------------------------------------------ KO replay: slow motion, closer camera
class ReplayScene {
  constructor(f, res) {
    this.f = f; this.res = res; const st = f.recStop;
    this.i0 = Math.max(0, st - 75); this.i1 = Math.min(f.rec.length - 1, st + 70); this.pos = this.i0; this.t = 0;
    this.loser = res.win ? 'o' : 'p';
  }
  enter() { Audio_.sfx('sting'); }
  update(dt) {
    this.t += dt;
    const near = Math.abs(this.pos - this.f.recStop) < 22;
    const before = this.pos;
    this.pos += dt * 60 * (near ? .22 : .55);
    if (before < this.f.recStop && this.pos >= this.f.recStop) { Audio_.sfx('heavy'); Audio_.sfx('ko'); }
    if (this.pos >= this.i1) this.done();
  }
  done() { if (this.out) return; this.out = true; G.go(new ResultScene(this.f, this.res)); }
  draw(ctx) {
    if (UI.anyTap()) { this.done(); return; }
    const F = this.f, fr = F.rec[Math.min(this.i1, Math.floor(this.pos))]; if (!fr) return;
    if (!this.buf || this.buf.width !== G.W) [this.buf, this.bc] = makeCanvas(G.W, G.H);
    const bc = this.bc, cam = Math.round(fr.cam);
    BG.venue(bc, cam, G.t, F.venue, WORLD_W);
    for (const q of F.pools || []) { const x = Math.round(q.x - cam), r = Math.round(q.r); Gfx.rect(bc, x - r, Math.round(q.y), r * 2, 2, '#5a0810'); }
    drawFighter(bc, CAST.ref.look, POSE.stand, Math.round(fr.rx - cam), FLOOR_Y - 6, fr.p.x < fr.rx ? -1 : 1, { scale: .86, shadow: false });
    const order = this.loser === 'o' ? [['o', F.o], ['p', F.p]] : [['p', F.p], ['o', F.o]];
    for (const [k, f] of order) {
      const S = fr[k], x = Math.round(S.x - cam), y = Math.round(FLOOR_Y - S.dy);
      if (S.rot) { bc.save(); bc.translate(x, y); bc.rotate(S.rot); bc.translate(-x, -y); }
      const wear = S.hp < 35 ? 3 : S.hp < 55 ? 2 : S.hp < 78 ? 1 : 0;
      drawFighter(bc, f.look, S.pose, x, y, S.face, { tired: S.tired || S.state === 'down', hurt: S.hitT > 0, open: S.hitT > 0, wear, blood: Settings.data.blood, shadow: !S.dy, phase: f.side, headgear: f.headgear });
      if (S.rot) bc.restore();
    }
    BG.venueFront(bc, cam, WORLD_W, F.venue);
    for (const q of fr.parts) Gfx.rect(bc, Math.round(q[0] - cam), Math.round(q[1]), q[3], q[3], q[2]);
    // a different camera: tighter, lower, slightly tilted
    const L = fr[this.loser], zoom = 1.75, zx = L.x - cam, zy = FLOOR_Y - 30;
    const sw = G.W / zoom, sh = G.H / zoom, sx = clamp(zx - sw / 2, 0, G.W - sw), sy = clamp(zy - sh / 2, 0, G.H - sh);
    ctx.save(); ctx.translate(G.W / 2, G.H / 2); ctx.rotate(-.035); ctx.scale(1.06, 1.06); ctx.translate(-G.W / 2, -G.H / 2);
    ctx.drawImage(this.buf, sx, sy, sw, sh, 0, 0, G.W, G.H); ctx.restore();
    ctx.fillStyle = 'rgba(60,30,10,.16)'; ctx.fillRect(0, 0, G.W, G.H);
    Gfx.rect(ctx, 0, 0, G.W, 16, '#000'); Gfx.rect(ctx, 0, G.H - 16, G.W, 16, '#000');
    if (Math.sin(this.t * 6) > -.2) Gfx.circle(ctx, 12 + G.safe.l, 8, 3, '#e22');
    Font.draw(ctx, 'REPLAY', 20 + G.safe.l, 4, '#f4efe1');
    Font.draw(ctx, 'TAP TO SKIP', G.W - 8 - G.safe.r, G.H - 12, '#8a90a8', { align: 'right' });
    if (Math.abs(this.pos - F.recStop) < 22) Font.draw(ctx, 'x0.2', G.W - 8 - G.safe.r, 4, '#ffe27a', { align: 'right' });
  }
}
