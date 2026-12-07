// ------------------------------------------------------------------ ONLINE VERSUS (v1.18)
// Two phones, anywhere. PeerJS's free public server only introduces the phones (by room code); after that they
// talk directly over WebRTC (or through PeerJS's free relay when a network blocks direct links).
// The HOST's phone runs the fight. The GUEST's phone gets ~30 snapshots a second and sends its button presses back.
const NET_PREFIX = 'cornerlight-v1-';
const NET_EQ = { str: 4, kick: 4, wres: 4, cardio: 4 };
const NET_RANKS = [[0, 'BRONZE', '#c8844a'], [100, 'SILVER', '#c9d6e6'], [250, 'GOLD', '#f2c14e'], [450, 'PLATINUM', '#5ae0ff'], [700, 'DIAMOND', '#9a8aff'], [1000, 'LEGEND', '#ff5a8a']];
const NetRank = {
  pts() { return ((Game.S.online || {}).pts) || 0; },
  of(p) { let r = NET_RANKS[0]; for (const x of NET_RANKS) if (p >= x[0]) r = x; return r; },
  name(p) { return this.of(p)[1]; }, col(p) { return this.of(p)[2]; },
};
const NET_CHAT = ['GG', 'NICE!', 'WOW', 'AGAIN?', 'HAHA', 'LETS GO'];
function netChatBar(ctx, y) { // a row of quick-chat buttons; returns nothing, sends on tap
  const W = G.W, s = G.safe, n = NET_CHAT.length, bw = Math.min(46, Math.floor((W - s.l - s.r - 16 - (n - 1) * 3) / n)), x0 = W / 2 - (n * bw + (n - 1) * 3) / 2;
  NET_CHAT.forEach((m, i) => { if (UI.btn(ctx, x0 + i * (bw + 3), y, bw, 13, m, { color: '#1a2440' })) { if (Date.now() - (Net.chatAt || 0) > 700) { Net.chatAt = Date.now(); Net.send({ t: 'chat', m: i }); Net.said = { m: NET_CHAT[i], t: G.t }; Audio_.sfx('ui'); } } });
}
function netBubble(ctx, x, y, b) {
  if (!b || G.t - b.t > 3) return;
  const w = Font.width(b.m) + 8; Gfx.rect(ctx, x - w / 2 - 1, y - 1, w + 2, 13, OUTL); Gfx.rect(ctx, x - w / 2, y, w, 11, '#f4efe1'); Gfx.rect(ctx, x - 1, y + 11, 3, 2, '#f4efe1');
  Font.draw(ctx, b.m, x, y + 2, '#14141c', { align: 'center' });
} // everyone fights with the same stats online
const Net = {
  peer: null, conn: null, role: null, code: null, status: 'idle', err: null, opp: null, score: [0, 0], ping: 0,
  reset(keepErr) {
    clearTimeout(this.timer); clearInterval(this.pinger);
    const c = this.conn, p = this.peer; this.conn = null; this.peer = null;
    try { c && c.close(); } catch (e) {} try { p && p.destroy(); } catch (e) {}
    Object.assign(this, { role: null, code: null, status: 'idle', opp: null, score: [0, 0], ping: 0, heard: null, said: null });
    if (!keepErr) this.err = null;
  },
  ok() { if (window.Peer && window.RTCPeerConnection) return true; this.status = 'error'; this.err = 'This browser cannot play online.'; return false; },
  host() {
    this.reset(); if (!this.ok()) return;
    this.role = 'host'; this.status = 'opening'; this.code = String(10000 + Math.floor(Math.random() * 90000));
    const pr = this.peer = new Peer(NET_PREFIX + this.code, { debug: 0 });
    pr.on('open', () => { if (this.peer === pr) this.status = 'waiting'; });
    pr.on('connection', c => {
      if (this.conn) { c.on('open', () => { try { c.send({ t: 'full' }); } catch (e) {} setTimeout(() => c.close(), 400); }); return; }
      this.attach(c);
    });
    pr.on('error', e => { if (this.peer === pr) this.fail(e); });
    pr.on('disconnected', () => { if (this.peer === pr && !this.conn) try { pr.reconnect(); } catch (e) {} });
    this.timer = setTimeout(() => { if (this.status === 'opening') this.fail({ type: 'network' }); }, 15000);
  },
  join(code) {
    this.reset(); if (!this.ok()) return;
    this.role = 'guest'; this.code = code; this.status = 'opening';
    const pr = this.peer = new Peer({ debug: 0 });
    pr.on('open', () => {
      if (this.peer !== pr) return;
      this.status = 'connecting';
      this.attach(pr.connect(NET_PREFIX + code, { reliable: true, serialization: 'json' }));
      clearTimeout(this.timer); this.timer = setTimeout(() => { if (this.status === 'connecting') this.fail({ type: 'timeout' }); }, 20000);
    });
    pr.on('error', e => { if (this.peer === pr) this.fail(e); });
    this.timer = setTimeout(() => { if (this.status === 'opening') this.fail({ type: 'network' }); }, 15000);
  },
  attach(c) {
    this.conn = c;
    c.on('open', () => {
      if (this.conn !== c) return;
      clearTimeout(this.timer); this.status = 'connected'; this.err = null;
      this.send({ t: 'hello', pts: NetRank.pts(), look: Game.look(), style: (Game.S.quick && Game.S.quick.style) || Game.look().style || 'counter', ver: GAME_VER });
      Audio_.sfx('chime');
      this.pinger = setInterval(() => this.send({ t: 'ping', at: performance.now() }), 2000);
    });
    c.on('data', d => { if (this.conn === c) this.recv(d); });
    c.on('close', () => { if (this.conn === c) this.lost('Your opponent left.'); });
    c.on('error', e => { if (this.conn === c) this.fail(e); });
  },
  fail(e) {
    const t = e && e.type;
    const msg = {
      'peer-unavailable': 'No game with that code. Check the 5 numbers with your friend.',
      'unavailable-id': 'That room code is taken. Tap HOST again for a new one.',
      network: 'Could not reach the online server. Check your internet.', 'server-error': 'The online server is having trouble. Try again soon.',
      'socket-error': 'Could not reach the online server. Check your internet.', 'socket-closed': 'Lost the online server. Try again.',
      timeout: 'Could not connect. Try again, or both join the same Wi-Fi.', full: 'That game already has two players.',
      'browser-incompatible': 'This browser cannot play online.', webrtc: 'Could not link the phones. Try again, or try Wi-Fi.',
    }[t] || 'Connection problem. Try again.';
    this.lost(msg);
  },
  lost(msg) {
    const wasLive = this.status === 'connected';
    this.reset(true); this.status = 'error'; this.err = msg;
    if (G.scene && G.scene.online) { if (wasLive || !(G.scene instanceof OnlineScene)) { G.toast(msg, 4); G.go(new OnlineScene()); } }
  },
  send(m) { const c = this.conn; if (c && c.open) try { c.send(m); } catch (e) {} },
  recv(d) {
    if (!d || !d.t) return;
    if (d.t === 'ping') return this.send({ t: 'pong', at: d.at });
    if (d.t === 'pong') { this.ping = Math.round(performance.now() - d.at); return; }
    if (d.t === 'chat') { this.heard = { m: NET_CHAT[d.m | 0] || '...', t: G.t }; Audio_.sfx('chime', .5); return; }
    if (d.t === 'hello') { this.opp = d; if (d.ver !== GAME_VER) G.toast('Your friend has v' + d.ver + '. Update both games if anything looks odd.', 4); return; }
    if (d.t === 'full') { this.fail({ type: 'full' }); return; }
    if (d.t === 'start' && this.role === 'guest') { BG.weather = d.weather || 'clear'; G.go(new OnlineFight(d, 'guest')); return; }
    if (d.t === 'lobby' && this.role === 'guest') { G.go(new OnlineScene()); return; }
    if (G.scene && G.scene.onNet) G.scene.onNet(d);
  },
  startFight() { // host only
    const Q = Game.S.quick || {};
    let venue = Q.map && Q.map !== 'auto' && Game.mapOpen(Q.map) ? Q.map : null;
    if (!venue) { const open = QUICK_MAPS.map(m => m[0]).filter(k => k !== 'auto' && Game.mapOpen(k)); venue = open[Math.floor(Math.random() * open.length)] || 'local'; }
    if (!Q.sky || Q.sky === 'random') BG.rollWeather(); else BG.weather = Q.sky;
    const m = { t: 'start', venue, weather: BG.weather, host: Game.look(), hStyle: (Game.S.quick && Game.S.quick.style) || 'counter', guest: this.opp.look, gStyle: this.opp.style || 'counter', rounds: Net.rounds || 3 };
    this.send(m); G.go(new OnlineFight(m, 'host'));
  },
};

// ---- the remote player's hands, on the host's phone
class RemoteBrain {
  constructor(f, F) { this.f = f; this.fight = F; this.human = true; this.read = null; this.readLeft = 2; this.wantStand = false; this.c = { move: 0, up: false, dn: false, btn: {}, buf: null }; }
  update(dt) {
    const f = this.f, F = this.fight, c = this.c;
    if (f.charging && !F.ground) { f.charging.t += dt; if (f.charging.t > 1.0) { const b = f.charging.b; f.charging = null; this.attack(b === 'strike' ? 'heavy' : 'hkick', 1); } }
    if (c.buf) { c.buf.t -= dt; if (f.free && !F.ground) { F.startAct(f, c.buf.type, c.buf.charge); c.buf = null; } else if (c.buf.t <= 0) c.buf = null; }
    if (c.btn.guard && !f.guarding && f.free) F.intentGuard(f, true);
    f.moveIn = F.ground ? 0 : c.move * f.facing;
    this.wantStand = !!(F.ground && F.ground.bot === f && c.up);
  }
  input(d) {
    const c = this.c;
    c.up = !!d.up; c.dn = !!d.dn;
    if (d.k === 'm') { c.move = clamp(+d.m || 0, -1, 1); return; }
    if (d.k === 'b') this.press(d.b, !!d.down, !!d.c);
    if (d.k === 'fin') { this.fight.secretK = SECRETS[d.sec] ? d.sec : null; this.fight.guestSig(d.sig, true); this.fight.secretK = null; }
  }
  attack(type, charge = 0) { const F = this.fight, f = this.f; if (F.phase !== 'fight' || F.ground) return; if (!f.free) { this.c.buf = { type, t: .22, charge }; return; } F.startAct(f, type, charge); }
  press(b, down, cancelled) {
    const F = this.fight, f = this.f, c = this.c;
    if (!['strike', 'kick', 'guard', 'grapple', 'elbow'].includes(b)) return;
    if (F.phase === 'sub') { if (down) F.subTap2(f); return; }
    if (F.phase === 'knockdown' && f.state === 'down') { if (down) f.getUp = (f.getUp || 0) + 1; return; }
    if (F.phase !== 'fight' || F.done) { if (!down) { c.btn[b] = null; f.charging = null; if (b === 'guard') F.intentGuard(f, false); } return; }
    if (down) {
      c.btn[b] = true;
      if (F.gSig && b === SIGS[F.gSig].btn) { c.btn[b] = null; F.guestSig(F.gSig); return; }
      if (b === 'elbow') { c.btn[b] = null; if (F.ground) F.trySub(f); else this.attack('elbow'); return; }
      if (b === 'guard') F.intentGuard(f, true);
      if (b === 'grapple') F.intentGrapple(f);
      if (b === 'strike' || b === 'kick') { if (F.ground) F.groundButton(f, b); else f.charging = { b, t: 0 }; }
    } else {
      c.btn[b] = null;
      if (b === 'guard') F.intentGuard(f, false);
      if ((b === 'strike' || b === 'kick') && f.charging && f.charging.b === b && !F.ground) {
        const ch = f.charging; f.charging = null; if (cancelled) return;
        const heavy = ch.t >= .22;
        const type = b === 'strike' ? (c.up ? 'uppercut' : c.dn ? 'body' : heavy ? 'heavy' : 'jab') : (c.up ? 'spinkick' : c.dn ? 'legkick' : heavy ? 'hkick' : 'kick');
        this.attack(type, SPECIALS.includes(type) ? 0 : Math.min(1, ch.t / .8));
      }
    }
  }
  seeStart() {} seeWhiff() {} onParry() {} onHit() {} onSelfAct() {}
}

// ---- snapshots: the fight's state as plain data (fighters become {$f:0|1})
const SNAP_SKIP = new Set(['m', 'pickFin', 'swapped', 'lateFinish', 'cfg', 'ctrl', 'rec', 'btnA', 'net', 'me', 'inbox', 'sfxQ', 'rival', 'D', 'hud', 'cornerTips', 'sendT', 'lastMv', 'shout', 'afterPick', 'camX', 'p', 'o', 'online', 'cornerAdvice', 'log', 'openings', 'recStop', 'pausable', 'quitLabel', 'acc', 'sentEnd']);
const FIGHTER_SKIP = new Set(['opp', 'ai', 'look', 'rs', 'stats', 'perk', 'headgear', 'name', 'style', 'side', 'isPlayer', 'human2']);
function snapVal(v, F, depth) {
  if (v == null || typeof v === 'string' || typeof v === 'boolean') return v;
  if (typeof v === 'number') return Number.isFinite(v) ? Math.round(v * 100) / 100 : 0;
  if (v === F.p) return { $f: 0 }; if (v === F.o) return { $f: 1 };
  if (depth > 5 || typeof v !== 'object') return undefined;
  if (Array.isArray(v)) return v.map(x => { const r = snapVal(x, F, depth + 1); return r === undefined ? null : r; });
  if (v.constructor !== Object) return undefined; // canvases, brains, maps
  const o = {}; for (const k in v) { const r = snapVal(v[k], F, depth + 1); if (r !== undefined) o[k] = r; } return o;
}
function snapRevive(v, F) {
  if (v == null || typeof v !== 'object') return v;
  if (v.$f !== undefined) return v.$f ? F.o : F.p;
  if (Array.isArray(v)) return v.map(x => snapRevive(x, F));
  const o = {}; for (const k in v) o[k] = snapRevive(v[k], F); return o;
}
function snapFighter(f, F) { const o = {}; for (const k of Object.keys(f)) { if (FIGHTER_SKIP.has(k)) continue; const r = snapVal(f[k], F, 1); if (r !== undefined) o[k] = r; } return o; }

class OnlineFight extends FightScene {
  constructor(m, role) {
    const hl = Object.assign({}, m.host, { corner: 0 }), gl = Object.assign({}, m.guest, { corner: 1 });
    super({ mode: 'online', rival: 'moreno', playerLook: hl, oppLook: gl, playerStyle: m.hStyle, playerStats: Object.assign({}, NET_EQ), oStats: Object.assign({}, NET_EQ),
      noPerks: true, noPick: true, difficulty: 1, dOver: { pdmg: 1, odmg: 1, read: false }, rounds: m.rounds || 3, roundLen: 60, venue: m.venue, cornerName: 'soap', music: 'fight' });
    this.online = true; this.net = role; this.m = m; this.quitLabel = 'LEAVE MATCH';
    this.o.style = m.gStyle || 'counter'; this.o.human2 = true; this.o.name = gl.name || 'Guest';
    this.p.stats = Object.assign({}, NET_EQ); // same stats on both phones
    if (role === 'host') { this.o.ai = new RemoteBrain(this.o, this); this.me = this.p; this.sfxQ = []; this.sendT = 0; }
    else { this.o.ai = { read: null, human: true, update() {}, seeStart() {}, seeWhiff() {}, onParry() {}, onHit() {}, onSelfAct() {} }; this.me = this.o; this.inbox = []; this.lastMv = '';
      // on the guest's screen, "you" are the fighter on the right: show their own corner
    }
    Game.S.seenOnline = true;
  }
  onNet(d) {
    if (d.t === 'in' && this.net === 'host') this.o.ai.input(d);
    else if (d.t === 'snap' && this.net === 'guest') this.inbox.push(d);
    else if (d.t === 'end' && this.net === 'guest') { if (this.done) return; this.done = true; const r = d.r; G.go(new OnlineResultScene(this, { fin: r.fin, win: !r.win && !r.draw, draw: r.draw, method: r.method, round: r.round, forfeit: r.forfeit })); }
    else if (d.t === 'quit' && this.net === 'host') { if (!this.done) this.finish({ win: true, method: 'FORFEIT', forfeit: true, round: this.round }); }
  }
  // ---- host
  update(dt) {
    if (this.net === 'guest') return this.guestUpdate(dt);
    if (this.sigBy === 'o' && this.phase === 'sig') this.asGuest(() => FightScene.prototype.update.call(this, dt));
    else super.update(dt);
    if (this.lateFinish) { const r = this.lateFinish; this.lateFinish = null; this.finish(r); return; }
    if (this.phase === 'fight' && !this.done) { // the guest's signature finishers, checked from their side
      const mine = this.sigReady; this.sigReady = this.gSig || null;
      this.asGuest(() => this.checkSig()); this.gSig = this.sigReady; this.sigReady = mine;
    } else this.gSig = null;
    if (this.phase === 'corner' && this.phaseT > 7) this.nextRound(); // nobody waits on a button online
    this.sendT -= dt;
    if (this.sendT <= 0 && !this.done) { this.sendT = 1 / 30; Net.send({ t: 'snap', s: this.snapshot() }); }
  }
  snapshot() {
    const sc = {};
    for (const k of Object.keys(this)) { if (SNAP_SKIP.has(k)) continue; const r = snapVal(this[k], this, 1); if (r !== undefined) sc[k] = r; }
    // keep every message small (big ones can break the link): cap the effects lists, then trim harder if needed
    for (const [k, n] of [['parts', 90], ['stains', 40], ['splats', 16], ['rings', 12], ['streaks', 12], ['texts', 8], ['pools', 6]]) if (Array.isArray(sc[k]) && sc[k].length > n) sc[k] = sc[k].slice(-n);
    for (const k of ['parts', 'stains']) if (Array.isArray(sc[k])) sc[k] = sc[k].map(q => { if (!q || typeof q !== 'object') return q; const o = {}; for (const j in q) o[j] = typeof q[j] === 'number' ? Math.round(q[j] * 10) / 10 : q[j]; return o; });
    let out = { sc, p: snapFighter(this.p, this), o: snapFighter(this.o, this), sfx: this.sfxQ };
    for (let i = 0; i < 4 && JSON.stringify(out).length > 12000; i++) for (const k of ['parts', 'stains', 'splats']) if (Array.isArray(sc[k])) sc[k] = sc[k].slice(-Math.floor(sc[k].length / 2));
    this.sfxQ = [];
    return out;
  }
  updSub(dt) { // a remote attacker has to tap like a person does: no AI auto-progress
    const s = this.sub;
    if (s && s.att === this.o) { s.att.isPlayer = true; try { super.updSub(dt); } finally { this.o.isPlayer = false; } }
    else super.updSub(dt);
  }
  // run fn as if the guest were the player (fighter refs and player flags swapped), for guest finishers
  asGuest(fn) {
    const p = this.p, o = this.o; this.p = o; this.o = p; o.isPlayer = true; p.isPlayer = false; this.swapped = true; this.cornerShout = () => {};
    try { return fn(); } finally { this.p = p; this.o = o; p.isPlayer = true; o.isPlayer = false; this.swapped = false; delete this.cornerShout; }
  }
  checkFinisherReady() {} // style finishers (timing ring) stay off online; signature finishers are on for both
  finBtnOn() {
    const me = this.me || this.p, them = me === this.p ? this.o : this.p;
    return this.phase === 'fight' && !this.sigUsed && !this.ground && them.hp <= 35 && them.state !== 'down' && me.state !== 'down';
  }
  beginSig(k) {
    if (this.net === 'guest') { Net.send({ t: 'in', k: 'fin', sig: k, sec: secretNext() }); return; }
    if (this.swapped) return super.beginSig(k);
    this.sigBy = 'p'; super.beginSig(k);
  }
  guestSig(k, picked) {
    if (!SIGS[k] || this.sigUsed || this.phase !== 'fight' || this.ground) return;
    if (picked ? !(this.p.hp <= 35 && this.p.state !== 'down' && this.o.state !== 'down') : k !== this.gSig) return;
    this.sigBy = 'o'; this.asGuest(() => FightScene.prototype.beginSig.call(this, k));
  }
  subTap2(f) { const s = this.sub; if (!s) return; s.taps++; s.prog += s.att === f ? 6.5 : -7; s.shake = .1; Audio_.sfx('step', .4); }
  finish(res) {
    if (this.swapped) { this.lateFinish = res; return; }
    if (this.done) return; this.done = true;
    if (res.finisher && this.sigBy === 'o') res.win = false;
    const r = { win: !!res.win, fin: res.finName || null, draw: res.method === 'DRAW', method: res.method, round: res.round || this.round, forfeit: !!res.forfeit };
    Net.send({ t: 'snap', s: this.snapshot() }); Net.send({ t: 'end', r });
    G.go(new OnlineResultScene(this, r));
  }
  quit() {
    if (this.net === 'guest') { this.done = true; Net.send({ t: 'quit' }); G.go(new OnlineResultScene(this, { win: false, method: 'FORFEIT', forfeit: true, round: this.round })); return; }
    super.quit();
  }
  // ---- guest: no simulation, just the latest snapshot + local camera, and send our hands
  guestUpdate(dt) {
    this.phaseT += dt;
    if (this.inbox.length) {
      const last = this.inbox[this.inbox.length - 1].s;
      for (const d of this.inbox) for (const [n, v] of d.s.sfx || []) Audio_.sfx(n, v);
      this.inbox = [];
      for (const k in last.sc) this[k] = snapRevive(last.sc[k], this);
      Object.assign(this.p, snapRevive(last.p, this)); Object.assign(this.o, snapRevive(last.o, this));
      this.sigReady = this.gSig || null;
    }
    const mid = (this.p.x + this.o.x) / 2, tx = clamp(mid - G.W / 2, -10, WORLD_W - G.W + 10);
    this.camX += (tx - this.camX) * Math.min(1, dt * 6);
    const c = this.ctrl, mv = [Math.round(c.move * 4) / 4, c.up ? 1 : 0, c.down ? 1 : 0].join();
    if (mv !== this.lastMv) { this.lastMv = mv; Net.send({ t: 'in', k: 'm', m: Math.round(c.move * 4) / 4, up: c.up, dn: c.down }); }
  }
  press(b, down, cancelled) {
    if (this.net !== 'guest') return super.press(b, down, cancelled);
    const c = this.ctrl;
    if (down && c.btn[b]) return;
    c.btn[b] = down ? { t: G.t } : null;
    Net.send({ t: 'in', k: 'b', b, down, c: !!cancelled, up: c.up, dn: c.down });
    if (down) Audio_.sfx('ui', .25);
  }
  drawCorner(ctx) {
    const W = G.W, H = G.H, s = G.safe;
    ctx.fillStyle = 'rgba(5,6,10,.84)'; ctx.fillRect(0, 0, W, H);
    UI.title(ctx, 'ROUND ' + this.round + ' OF ' + this.rounds + ' DONE', 30);
    const me = this.me, them = me === this.p ? this.o : this.p;
    Font.draw(ctx, 'YOU', W / 2 - 60, 60, '#9fffb0', { align: 'center' }); Font.draw(ctx, them.name.toUpperCase(), W / 2 + 60, 60, '#ff9a8a', { align: 'center' });
    const row = (y, lab, a, b) => { Font.draw(ctx, lab, W / 2, y, '#8a90a8', { align: 'center' }); Font.draw(ctx, String(a), W / 2 - 60, y, '#f4efe1', { align: 'center' }); Font.draw(ctx, String(b), W / 2 + 60, y, '#f4efe1', { align: 'center' }); };
    row(76, 'LANDED', me.r.landed, them.r.landed); row(88, 'TAKEDOWNS', me.r.tds, them.r.tds); row(100, 'HEALTH', Math.round(me.hp), Math.round(them.hp));
    const left = Math.max(0, Math.ceil(7 - this.phaseT));
    Font.draw(ctx, 'NEXT ROUND IN ' + left, W / 2, 122, '#ffe27a', { align: 'center', outline: OUTL });
    if (this.net === 'host' && UI.btn(ctx, W / 2 - 50, H - 30 - s.b, 100, 20, 'START NOW ▶')) this.nextRound();
  }
  draw(ctx) {
    super.draw(ctx);
    if (this.phase !== 'fight' && this.phase !== 'ready') return;
    // name tags so each phone knows who is who
    const cam = Math.round(this.camX);
    for (const f of [this.p, this.o]) {
      if (f.state === 'down' || this.ground) continue;
      const x = Math.round(f.x - cam), y = FLOOR_Y - 84 - (f.dy || 0), mine = f === this.me;
      const lab = mine ? 'YOU' : 'THEM';
      const w = Font.width(lab) + 4; Gfx.rect(ctx, x - w / 2, y, w, 9, mine ? '#1d6a3a' : '#7a2a28'); Font.draw(ctx, lab, x, y + 1, '#ffffff', { align: 'center' });
      Gfx.rect(ctx, x - 1, y + 9, 2, 2, mine ? '#1d6a3a' : '#7a2a28');
    }
    if (Net.ping) Font.draw(ctx, Net.ping + 'ms', G.W - 4 - G.safe.r, G.H - 9 - G.safe.b, Net.ping > 200 ? '#ff9a8a' : '#4a5070', { align: 'right' });
  }
}
// host: copy every sound into the next snapshot so the guest hears the fight too
const _sfxNet = Audio_.sfx;
Audio_.sfx = function (n, v) { const sc = G.scene; if (sc && sc.net === 'host' && sc.sfxQ && sc.sfxQ.length < 24) sc.sfxQ.push(v === undefined ? [n] : [n, v]); return _sfxNet.apply(this, arguments); };

// ---- after the bell
class OnlineResultScene {
  constructor(F, r) {
    this.F = F; this.r = r; this.online = true; this.t = 0;
    const me = F.me, them = me === F.p ? F.o : F.p; this.me = me.look; this.them = them.look; this.themName = them.name;
    if (!r.draw) Net.score[r.win ? 0 : 1]++;
    const S = Game.S; S.online = S.online || { w: 0, l: 0, d: 0 };
    S.online.pts = S.online.pts || 0; const before = S.online.pts;
    if (!r.draw) S.online.pts = Math.max(0, S.online.pts + (r.win ? 25 : r.forfeit ? -20 : -15)); this.dPts = S.online.pts - before;
    if (NetRank.of(S.online.pts) !== NetRank.of(before)) this.rankUp = S.online.pts > before ? 'RANK UP: ' : 'RANK DOWN: ';
    if (r.draw) S.online.d++; else if (r.win) { S.online.w++; if (!r.forfeit) Game.trophy('online'); } else S.online.l++;
    const coins = r.draw ? 8 : r.win ? (r.forfeit ? 5 : 20) : 5; Game.addCoins(coins); this.coins = coins;
    Game.saveAll();
  }
  enter() { Audio_.play(this.r.win ? 'credits' : 'title'); Audio_.sfx(this.r.win ? 'cheer' : 'bell', 1); }
  onNet() {}
  update(dt) { this.t += dt; }
  draw(ctx) {
    const W = G.W, H = G.H, s = G.safe, t = G.t, r = this.r;
    BG.harbor(ctx, t); ctx.fillStyle = 'rgba(5,6,10,.7)'; ctx.fillRect(0, 0, W, H);
    const head = r.draw ? 'DRAW' : r.win ? 'YOU WIN!' : 'YOU LOST';
    Font.draw(ctx, head, W / 2, 10 + s.t, r.win ? '#ffe27a' : r.draw ? '#c9d6e6' : '#ff8a7a', { align: 'center', scale: 2, outline: OUTL });
    const how = r.fin ? r.fin.toUpperCase() + '!' + (r.round ? '  -  ROUND ' + r.round : '') : r.forfeit ? (r.win ? 'They left the match.' : 'You left the match.') : r.method === 'DRAW' ? 'The judges could not split you.' : r.method + (r.round ? '  -  ROUND ' + r.round : '');
    Font.draw(ctx, how, W / 2, 30 + s.t, '#c9c2b2', { align: 'center' });
    if (!this.cv) [this.cv, this.cx] = makeCanvas(W, 90);
    const c = this.cx; c.clearRect(0, 0, W, 90);
    const bob = Math.sin(t * 3) * .6;
    drawFighter(c, this.me, r.win ? P({ hy: 30 + bob }, POSE.win_sky) : r.draw ? POSE.guard : POSE.tired, W / 2 - 56, 86, 1, { scale: 1.1 });
    drawFighter(c, this.them, !r.win && !r.draw ? P({ hy: 30 + bob }, POSE.win_sky) : r.draw ? POSE.guard : POSE.tired, W / 2 + 56, 86, -1, { scale: 1.1 });
    ctx.drawImage(this.cv, 0, 38);
    Font.draw(ctx, 'YOU', W / 2 - 56, 125, '#9fffb0', { align: 'center', outline: OUTL }); Font.draw(ctx, (this.themName || 'THEM').toUpperCase(), W / 2 + 56, 125, '#ff9a8a', { align: 'center', outline: OUTL });
    Font.draw(ctx, Net.score[0] + ' - ' + Net.score[1], W / 2, 84, '#f4efe1', { align: 'center', scale: 2, outline: OUTL });
    Font.draw(ctx, '+' + this.coins + ' COINS', W / 2, 100, '#f2c14e', { align: 'center', outline: OUTL });
    const pts = NetRank.pts(); Font.draw(ctx, (this.rankUp || '') + NetRank.name(pts) + '  ' + pts + ' (' + (this.dPts >= 0 ? '+' : '') + this.dPts + ')', W / 2, 110, NetRank.col(pts), { align: 'center', outline: OUTL });
    netBubble(ctx, W / 2 - 56, 40, Net.said); netBubble(ctx, W / 2 + 56, 40, Net.heard);
    if (Net.status === 'connected') netChatBar(ctx, H - 42 - s.b);
    const by = H - 26 - s.b, live = Net.status === 'connected';
    if (UI.btn(ctx, 8 + s.l, by, 70, 20, 'LEAVE', { color: '#3a1e2a' })) { Net.reset(); G.go(new OnlineScene()); return; }
    if (!live) { Font.draw(ctx, 'Your opponent is gone.', W / 2, by + 6, '#8a90a8', { align: 'center' }); return; }
    if (Net.role === 'host') {
      if (UI.btn(ctx, W / 2 - 46, by, 92, 20, 'CHANGE MAP', { color: '#1d3326' })) { Net.send({ t: 'lobby' }); G.go(new OnlineScene()); return; }
      if (UI.btn(ctx, W - 98 - s.r, by, 90, 20, 'REMATCH ▶', { color: '#7a2a28' })) Net.startFight();
    } else Font.draw(ctx, Math.sin(t * 4) > -.3 ? 'Waiting for the host...' : '', W - 10 - s.r, by + 6, '#ffe27a', { align: 'right' });
  }
}

// ---- lobby: host / join / waiting / ready
class OnlineScene {
  constructor() { this.online = true; this.mode = Net.status === 'idle' || Net.status === 'error' ? (Net.status === 'error' ? 'error' : 'menu') : 'live'; this.code = ''; Game.S.seenOnline = true; Game.saveAll(); }
  enter() { Audio_.play('title'); }
  update(dt) { if ((this.mode === 'menu' || this.mode === 'join') && Net.status !== 'idle' && Net.status !== 'error') this.mode = 'live'; if (this.mode !== 'menu' && this.mode !== 'join' && this.mode !== 'error' && Net.status === 'error') this.mode = 'error'; }
  keyEvent(k, down) {
    if (!down || this.mode !== 'join') return;
    if (/^[0-9]$/.test(k) && this.code.length < 5) { this.code += k; Audio_.sfx('ui'); }
    if (k === 'backspace') this.code = this.code.slice(0, -1);
    if (k === 'enter' && this.code.length === 5) this.doJoin();
  }
  doJoin() { Net.join(this.code); this.mode = 'live'; Audio_.sfx('good'); }
  bgDraw(ctx) {
    const W = G.W, H = G.H, t = G.t;
    ctx.fillStyle = '#080a18'; ctx.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y += 6) Gfx.rect(ctx, 0, y, W, 1, 'rgba(90,224,255,.05)');
    for (let i = 0; i < 40; i++) { const x = (i * 71 + t * (10 + i % 4 * 6)) % W, y = (i * 43) % 120; Gfx.px(ctx, x, y, '#2a3a6a'); }
  }
  fighters(ctx, a, b, y, sc = 1.1) {
    const W = G.W, t = G.t;
    if (!this.pv || this.pvW !== W) { [this.pv, this.pvc] = makeCanvas(W, 80); this.pvW = W; }
    const c = this.pvc; c.clearRect(0, 0, W, 80);
    if (a) drawFighter(c, a, P({ hy: 27 + Math.sin(t * 2.4) * .6 }, POSE.guard), W / 2 - 56, 76, 1, { scale: sc });
    if (b) drawFighter(c, b, P({ hy: 27 + Math.sin(t * 2.4 + 1) * .6 }, POSE.guard), W / 2 + 56, 76, -1, { scale: sc });
    ctx.drawImage(this.pv, 0, y);
  }
  draw(ctx) {
    const W = G.W, H = G.H, s = G.safe, t = G.t;
    this.bgDraw(ctx);
    Font.draw(ctx, 'ONLINE VERSUS', W / 2, 8 + s.t, '#5ae0ff', { align: 'center', scale: 2, outline: OUTL });
    const back = () => { Net.reset(); G.go(new TitleScene()); };
    if (this.mode === 'menu') {
      if (UI.back(ctx)) return back();
      Spr.globe(ctx, W / 2 - 10, 28, t);
      this.fighters(ctx, Game.look(), CAST.kit.look, 34, 1);
      Font.draw(ctx, 'VS', W / 2, 74, Math.sin(t * 9) > 0 ? '#ffe27a' : '#ff5a5a', { align: 'center', scale: 2, outline: OUTL });
      Font.draw(ctx, W < 340 ? 'Fight a friend on another phone.' : 'Fight a friend on their own phone, anywhere.', W / 2, 118, '#c9c2b2', { align: 'center' });
      Font.draw(ctx, 'One of you HOSTS, the other JOINS with the code.', W / 2, 128, '#8a90a8', { align: 'center' });
      const rec = Game.S.online; if (rec) Font.draw(ctx, `ONLINE RECORD  ${rec.w}-${rec.l}${rec.d ? '-' + rec.d : ''}`, W / 2, 138, '#f2c14e', { align: 'center' });
      const bw = Math.min(110, Math.floor((W - s.l - s.r - 30) / 2)), by = H - 30 - s.b;
      if (UI.btn(ctx, W / 2 - bw - 4, by, bw, 22, 'HOST A GAME', { color: '#1d3326' })) { Net.host(); this.mode = 'live'; Audio_.sfx('good'); }
      if (UI.btn(ctx, W / 2 + 4, by, bw, 22, 'JOIN A GAME', { color: '#1a2a4a' })) { this.mode = 'join'; this.code = ''; Audio_.sfx('ui'); }
      return;
    }
    if (this.mode === 'error') {
      if (UI.back(ctx)) return back();
      Font.wrap(Net.err || 'Connection problem.', W - 60 - s.l - s.r).forEach((l, i) => Font.draw(ctx, l, W / 2, 60 + i * 10, '#ff9a8a', { align: 'center' }));
      Font.draw(ctx, 'Online needs internet on both phones.', W / 2, 100, '#8a90a8', { align: 'center' });
      if (UI.btn(ctx, W / 2 - 50, H - 30 - s.b, 100, 22, 'TRY AGAIN', { color: '#1a2a4a' })) { Net.reset(); this.mode = 'menu'; }
      return;
    }
    if (this.mode === 'join') {
      if (UI.back(ctx)) { this.mode = 'menu'; return; }
      Font.draw(ctx, 'TYPE YOUR FRIEND\'S ROOM CODE', W / 2, 30 + s.t, '#c9c2b2', { align: 'center' });
      // code boxes
      for (let i = 0; i < 5; i++) { const x = W / 2 - 62 + i * 25; UI.panel(ctx, x, 42, 21, 22, '#141826', i === this.code.length ? '#f2c14e' : '#3b4466'); if (this.code[i]) Font.draw(ctx, this.code[i], x + 11, 46, '#ffffff', { align: 'center', scale: 2 }); }
      // keypad: 0-9, delete, join
      const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', 'JOIN'], kw = 40, kh = 19, gx = 4, x0 = W / 2 - (kw * 3 + gx * 2) / 2, y0 = 70;
      keys.forEach((k, i) => {
        const x = x0 + (i % 3) * (kw + gx), y = y0 + Math.floor(i / 3) * (kh + 3), join = k === 'JOIN', dis = join && this.code.length < 5;
        if (UI.btn(ctx, x, y, kw, kh, k === '⌫' ? 'DEL' : k, { color: join ? (dis ? '#22262e' : '#7a2a28') : '#1e2438' })) {
          if (join) { if (!dis) this.doJoin(); } else if (k === '⌫') this.code = this.code.slice(0, -1); else if (this.code.length < 5) { this.code += k; Audio_.sfx('ui'); }
        }
      });
      return;
    }
    // ---- live: opening / waiting / connecting / connected
    if (UI.back(ctx, Net.status === 'connected' ? 'LEAVE' : 'CANCEL')) { Net.reset(); this.mode = 'menu'; return; }
    const dots = '.'.repeat(1 + Math.floor(t * 3) % 3);
    if (Net.status === 'opening') { Font.draw(ctx, 'GOING ONLINE' + dots, W / 2, 70, '#c9c2b2', { align: 'center' }); Spr.globe(ctx, W / 2 - 10, 90, t); return; }
    if (Net.status === 'waiting') {
      Font.draw(ctx, 'YOUR ROOM CODE', W / 2, 32 + s.t, '#c9c2b2', { align: 'center' });
      const code = Net.code.split('').join(' ');
      UI.panel(ctx, W / 2 - 74, 44, 148, 34, '#141826', '#f2c14e');
      Font.draw(ctx, code, W / 2, 50, '#ffe27a', { align: 'center', scale: 3 });
      Font.draw(ctx, 'Tell your friend this code. They tap', W / 2, 88, '#f4efe1', { align: 'center' });
      Font.draw(ctx, 'ONLINE > JOIN A GAME and type it in.', W / 2, 98, '#f4efe1', { align: 'center' });
      Font.draw(ctx, 'Waiting for them' + dots, W / 2, 116, '#8a90a8', { align: 'center' });
      this.fighters(ctx, Game.look(), null, 100, .8);
      return;
    }
    if (Net.status === 'connecting') { Font.draw(ctx, 'JOINING ROOM ' + Net.code + dots, W / 2, 70, '#c9c2b2', { align: 'center' }); Spr.globe(ctx, W / 2 - 10, 90, t); return; }
    if (Net.status !== 'connected') { this.mode = 'menu'; return; }
    // connected: both fighters, host picks map and starts
    const opp = Net.opp;
    this.fighters(ctx, Game.look(), opp ? opp.look : null, 26, 1.1);
    Font.draw(ctx, 'VS', W / 2, 60, '#ffe27a', { align: 'center', scale: 2, outline: OUTL });
    Font.draw(ctx, 'YOU', W / 2 - 56, 108, '#9fffb0', { align: 'center', outline: OUTL });
    Font.draw(ctx, NetRank.name(NetRank.pts()), W / 2 - 56, 98, NetRank.col(NetRank.pts()), { align: 'center', outline: OUTL });
    if (opp && opp.pts != null) Font.draw(ctx, NetRank.name(opp.pts), W / 2 + 56, 98, NetRank.col(opp.pts), { align: 'center', outline: OUTL });
    netBubble(ctx, W / 2 - 56, 22, Net.said); netBubble(ctx, W / 2 + 56, 22, Net.heard);
    netChatBar(ctx, H - 46 - s.b);
    Font.draw(ctx, opp ? (opp.look.name || 'FRIEND').toUpperCase() : 'SAYING HI' + dots, W / 2 + 56, 108, '#ff9a8a', { align: 'center', outline: OUTL });
    Font.draw(ctx, 'CONNECTED' + (Net.ping ? '  ' + Net.ping + 'ms' : '') + (Net.score[0] + Net.score[1] ? `   SCORE ${Net.score[0]}-${Net.score[1]}` : ''), W / 2, 120, '#5ac8a8', { align: 'center' });
    const by = H - 28 - s.b;
    if (Net.role === 'host') {
      const Q = Game.S.quick || (Game.S.quick = {}); Q.map = Q.map || 'auto';
      const mi = Math.max(0, QUICK_MAPS.findIndex(m => m[0] === Q.map)), lk = !Game.mapOpen(Q.map);
      const rl = (Net.rounds || 3) + ' ROUNDS', x0 = 8 + s.l, aw = W - s.r - 8 - x0, g = 3;
      const ww = [.33, .22, .17, .28].map(k => Math.floor((aw - 3 * g) * k)); let bx = x0;
      const slot = i => { const x = bx; bx += ww[i] + g; return x; };
      let ml = lk || Q.map === 'auto' ? 'MAP: RANDOM' : 'MAP: ' + QUICK_MAPS[mi][1]; if (Font.width(ml) > ww[0] - 6) ml = lk || Q.map === 'auto' ? 'RANDOM' : QUICK_MAPS[mi][1];
      if (UI.btn(ctx, slot(0), by, ww[0], 20, ml, { color: '#1d3326' })) { MapPickScene.backTo = () => G.go(new OnlineScene()); G.go(new MapPickScene()); return; }
      if (UI.btn(ctx, slot(1), by, ww[1], 20, Font.width(rl) > ww[1] - 6 ? (Net.rounds || 3) + ' RND' : rl, { color: '#1a2440' })) { Net.rounds = (Net.rounds || 3) === 3 ? 1 : (Net.rounds || 3) === 1 ? 5 : 3; Audio_.sfx('ui'); }
      Q.sky = Q.sky || 'random'; const si = Math.max(0, QUICK_SKY.findIndex(m => m[0] === Q.sky));
      if (UI.btn(ctx, slot(2), by, ww[2], 20, QUICK_SKY[si][1], { color: '#1a2440' })) { Q.sky = QUICK_SKY[(si + 1) % QUICK_SKY.length][0]; Audio_.sfx('ui'); Game.saveAll(); }
      if (UI.btn(ctx, slot(3), by, ww[3], 20, opp ? 'FIGHT ▶' : 'WAIT...', { color: opp ? '#7a2a28' : '#22262e' }) && opp) Net.startFight();
    } else Font.draw(ctx, 'The host picks the map and starts' + dots, W / 2, by + 6, '#ffe27a', { align: 'center' });
  }
}
