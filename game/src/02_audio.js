// ---------------------------------------------------------------------------
// Audio: everything synthesized with WebAudio (no files). Starts on gesture.
// ---------------------------------------------------------------------------
const NOTE_IDX = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
function noteFreq(n) { const m = /^([A-G]#?)(\d)$/.exec(n); if (!m) return 0; const midi = NOTE_IDX[m[1]] + (parseInt(m[2]) + 1) * 12; return 440 * Math.pow(2, (midi - 69) / 12); }

const SONGS = {
  title: { bpm: 84, lead: 'A4 . . C5 E5 . D5 . C5 . . B4 A4 . . . | G4 . . B4 D5 . C5 . B4 . . A4 G4 . E4 . | F4 . . A4 C5 . B4 . A4 . . G4 F4 . . . | E4 . G#4 . B4 . D5 . C5 . B4 . A4 . . .',
    bass: 'A2 . . . A2 . . . A2 . . . E2 . . . | G2 . . . G2 . . . G2 . . . D2 . . . | F2 . . . F2 . . . F2 . . . C2 . . . | E2 . . . E2 . . . E2 . . . E2 . G#2 .', drum: 'k . . . h . . . k . . . h . . . ', wave: 'triangle', leadVol: .09 },
  town: { bpm: 96, lead: 'E5 . D5 . C5 . . . G4 . A4 . C5 . . . | D5 . C5 . A4 . . . G4 . . . . . . . | E5 . D5 . C5 . . . G4 . A4 . C5 . E5 . | D5 . . . . . C5 . . . . . . . . .',
    bass: 'C3 . G2 . C3 . G2 . F2 . C3 . F2 . C3 . | G2 . D3 . G2 . D3 . C3 . G2 . C3 . G2 . | A2 . E3 . A2 . E3 . F2 . C3 . F2 . C3 . | G2 . D3 . G2 . . . C3 . G2 . C3 . . .', drum: 'k . h . s . h . k . h . s . h h', wave: 'square', leadVol: .05 },
  fight: { bpm: 138, lead: 'E4 . E4 G4 . E4 A4 . G4 . E4 . D4 . E4 . | E4 . E4 G4 . E4 B4 . A4 . G4 . E4 . . . | C5 . B4 . A4 . G4 . A4 . . G4 E4 . D4 . | E4 . . . . . . . E4 G4 A4 B4 . . . .',
    bass: 'E2 E2 . E2 E2 . E2 . E2 E2 . E2 D2 . D2 . | E2 E2 . E2 E2 . E2 . G2 G2 . G2 A2 . B2 . | A2 A2 . A2 G2 G2 . G2 F2 F2 . F2 D2 . D2 . | E2 E2 . E2 E2 . E2 . E2 . E2 . E3 . E2 .', drum: 'k . h k s . h . k k h . s . h s', wave: 'square', leadVol: .045 },
  tension: { bpm: 70, lead: 'D4 . . . . . F4 . . . E4 . . . . . | D4 . . . . . A3 . . . . . . . . . | D4 . . . . . F4 . . . G4 . . . . . | F4 . . . E4 . . . C#4 . . . . . . .',
    bass: 'D2 . . . . . . . D2 . . . . . . . | A1 . . . . . . . A1 . . . . . . . | A#1 . . . . . . . A#1 . . . . . . . | A1 . . . . . . . A1 . . . A1 . . .', drum: 'k . . . . . . . . . . . h . . . ', wave: 'triangle', leadVol: .08 },
  credits: { bpm: 90, lead: 'A4 . C5 . E5 . . . D5 . C5 . D5 . E5 . | F5 . E5 . D5 . . . C5 . . . . . . . | G4 . B4 . D5 . . . C5 . B4 . C5 . D5 . | E5 . . . . . . . E5 . D5 . C5 . B4 .',
    bass: 'A2 . E3 . A2 . E3 . F2 . C3 . F2 . C3 . | D2 . A2 . D2 . A2 . E2 . B2 . E2 . B2 . | G2 . D3 . G2 . D3 . C3 . G2 . C3 . G2 . | A2 . E3 . A2 . E3 . E2 . B2 . E2 . G#2 .', drum: 'k . h . s . h . k . h . s . h . ', wave: 'square', leadVol: .045 },
};

const Audio_ = {
  ctx: null, master: null, music: null, sfxG: null, amb: null, ambNodes: {}, song: null, songName: null, step: 0, nextT: 0, unlocked: false,
  unlock() {
    if (this.unlocked) { if (this.ctx && this.ctx.state !== 'running') this.ctx.resume(); return; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      const c = this.ctx;
      this.comp = c.createDynamicsCompressor(); this.comp.connect(c.destination);
      this.master = c.createGain(); this.master.connect(this.comp);
      this.music = c.createGain(); this.music.connect(this.master);
      this.sfxG = c.createGain(); this.sfxG.connect(this.master);
      // a little room: generated reverb on the sound effects (bigger in arenas, tiny outdoors)
      try {
        const rl = Math.floor(c.sampleRate * 1.3), ir = c.createBuffer(2, rl, c.sampleRate);
        for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < rl; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / rl, 3.2) * (i < 80 ? i / 80 : 1); }
        this.verb = c.createConvolver(); this.verb.buffer = ir; this.verbG = c.createGain(); this.verbG.gain.value = .16;
        this.sfxG.connect(this.verbG); this.verbG.connect(this.verb); this.verb.connect(this.master);
      } catch (e) {}
      // gentle saturation for crunchy heavy hits
      this.crunch = c.createWaveShaper(); const cv = new Float32Array(256); for (let i = 0; i < 256; i++) { const x = i / 128 - 1; cv[i] = Math.tanh(x * 3.5); } this.crunch.curve = cv; this.crunch.connect(this.sfxG);
      this.amb = c.createGain(); this.amb.connect(this.master);
      this.ambFilter = c.createBiquadFilter(); this.ambFilter.type = 'lowpass'; this.ambFilter.frequency.value = 20000;
      this.ambFilter.connect(this.amb);
      // noise buffer
      const len = c.sampleRate * 2; const b = c.createBuffer(1, len, c.sampleRate); const d = b.getChannelData(0);
      let last = 0; for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = w * .6 + last * 3; }
      this.noise = b;
      this.unlocked = true;
      // play a silent buffer (iOS unlock)
      const s = c.createBufferSource(); s.buffer = c.createBuffer(1, 1, 22050); s.connect(c.destination); s.start(0);
      this.applyVolume();
      setInterval(() => this.tick(), 25);
      if (this.pendingSong) { this.play(this.pendingSong); }
      if (this.pendingAmb) { this.ambience(this.pendingAmb); }
    } catch (e) { console.warn(e); }
  },
  suspend() { try { this.ctx && this.ctx.suspend(); } catch (e) {} },
  resume() { try { if (this.ctx && !G.paused) this.ctx.resume(); } catch (e) {} },
  applyVolume() {
    if (!this.ctx) return;
    const S = Settings.data, t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(S.mute ? 0 : 1, t, .05);
    this.music.gain.setTargetAtTime(S.music * .8, t, .05);
    this.sfxG.gain.setTargetAtTime(S.sfx, t, .05);
    this.amb.gain.setTargetAtTime(S.sfx * .55, t, .05);
  },
  drop(dur = .3) { // the arena falls silent for half a beat
    if (!this.ctx) return; const t = this.ctx.currentTime, g = this.master.gain;
    g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(.02, t + .04); g.setValueAtTime(.02, t + dur); g.linearRampToValueAtTime(Settings.data.mute ? 0 : 1, t + dur + .15);
  },
  room(kind) { if (!this.verbG) return; const v = kind === 'out' ? .04 : kind === 'gym' ? .1 : .2; this.verbG.gain.setTargetAtTime(v, this.ctx.currentTime, .1); },
  vary(a = .08) { return 1 + (Math.random() * 2 - 1) * a; },
  // a punch is several layers: skin slap, body thump, optional crunch, and a short tail
  punch(t, p, weight) {
    const v = this.vary();
    this.noiseHit(t, .025 + weight * .02, 2600 * v, (.32 + weight * .1) * p, null, 'highpass');
    this.thump(t, 130 * v, 42, .1 + weight * .08, (.45 + weight * .5) * p);
    if (weight > .5) this.noiseHit(t, .07, 1000 * v, .5 * p * weight, this.crunch, 'bandpass', 1.2);
    this.noiseHit(t + .01, .12 + weight * .1, 380, .18 * p * (.5 + weight), null, 'lowpass');
  },
  thump(t, f0, f1, d, vol) { // pitched-down sine thump
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + d * 1.4);
    o.connect(g); g.connect(this.sfxG); o.start(t); o.stop(t + d * 1.5 + .02);
  },
  muffle(on) { if (!this.ctx) return; this.ambFilter.frequency.setTargetAtTime(on ? 380 : 20000, this.ctx.currentTime, on ? .02 : .25); },
  // ----------------------------------------------------------- music
  play(name) {
    if (this.songName === name) return;
    this.pendingSong = name;
    if (!this.ctx) return;
    this.songName = name; this.song = name ? this.parse(SONGS[name]) : null; this.step = 0; this.nextT = this.ctx.currentTime + .1;
  },
  parse(s) {
    if (s._p) return s._p;
    const toArr = str => str.replace(/\|/g, ' ').split(/\s+/).filter(Boolean);
    s._p = { bpm: s.bpm, lead: toArr(s.lead), bass: toArr(s.bass), drum: toArr(s.drum), wave: s.wave, leadVol: s.leadVol };
    return s._p;
  },
  tick() {
    if (!this.ctx || !this.song || this.ctx.state !== 'running') return;
    const sp = 60 / this.song.bpm / 4;
    while (this.nextT < this.ctx.currentTime + .12) {
      const S = this.song, i = this.step;
      const ln = S.lead[i % S.lead.length], bn = S.bass[i % S.bass.length], dn = S.drum[i % S.drum.length];
      if (ln && ln !== '.') { let l = 1; while (S.lead[(i + l) % S.lead.length] === '-' && l < 8) l++; this.tone(noteFreq(ln), this.nextT, sp * l * .95, S.wave, S.leadVol, this.music); }
      if (bn && bn !== '.') this.tone(noteFreq(bn), this.nextT, sp * 1.6, 'triangle', .11, this.music);
      if (dn === 'k') this.kick(this.nextT, .35, this.music);
      if (dn === 's') this.noiseHit(this.nextT, .09, 1800, .16, this.music);
      if (dn === 'h') this.noiseHit(this.nextT, .03, 7000, .05, this.music);
      this.nextT += sp; this.step++;
    }
  },
  tone(f, t, d, type, vol, dest, slide) {
    if (!f) return;
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f * slide), t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.setTargetAtTime(0, t + d * .6, d * .25 + .01);
    o.connect(g); g.connect(dest || this.sfxG); o.start(t); o.stop(t + d + .3);
  },
  kick(t, vol, dest) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(), v = dest === this.music ? 1 : this.vary(.06);
    o.frequency.setValueAtTime(150 * v, t); o.frequency.exponentialRampToValueAtTime(40 * v, t + .12);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + .18);
    o.connect(g); g.connect(dest || this.sfxG); o.start(t); o.stop(t + .2);
  },
  noiseHit(t, d, freq, vol, dest, type = 'highpass', q = 1) {
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; s.playbackRate.value = dest === this.music ? 1 : this.vary(.1); f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
    s.connect(f); f.connect(g); g.connect(dest || this.sfxG); s.start(t, Math.random() * 1.5); s.stop(t + d + .05);
  },
  // filtered noise with a moving centre: whooshes and crowd 'ooohs'
  sweep(t, d, f0, f1, vol, q = 1) {
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; f.type = 'bandpass'; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + d * .25); g.gain.exponentialRampToValueAtTime(.001, t + d);
    s.connect(f); f.connect(g); g.connect(this.sfxG); s.start(t, Math.random() * 1.5); s.stop(t + d + .05);
  },
  bell(t, n = 1, vol = .25) {
    for (let k = 0; k < n; k++) {
      const tt = t + k * .32;
      [[1, 1], [2.76, .5], [5.4, .25], [8.93, .12]].forEach(([m, v]) => {
        const c = this.ctx, o = c.createOscillator(), g = c.createGain();
        o.type = 'sine'; o.frequency.value = 880 * m * .75;
        g.gain.setValueAtTime(vol * v, tt); g.gain.exponentialRampToValueAtTime(.0008, tt + 1.6 / Math.sqrt(m));
        o.connect(g); g.connect(this.sfxG); o.start(tt); o.stop(tt + 1.8);
      });
    }
  },
  // ----------------------------------------------------------- sfx
  sfx(name, p = 1) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    switch (name) {
      case 'ui': this.tone(660, t, .04, 'square', .05); this.tone(990, t + .03, .04, 'square', .04); break;
      case 'back': this.tone(520, t, .05, 'square', .05); this.tone(390, t + .04, .05, 'square', .04); break;
      case 'jab': this.punch(t, p, .2); break;
      case 'heavy': this.punch(t, p, .9); this.kick(t, .4 * p); break;
      case 'block': this.noiseHit(t, .05, 3200 * this.vary(), .22, null, 'bandpass', 2.5); this.thump(t, 180, 90, .05, .2); this.noiseHit(t, .1, 500, .1, null, 'lowpass'); break;
      case 'parry': this.tone(1320, t, .06, 'square', .07); this.tone(1980, t + .05, .1, 'triangle', .07); break;
      case 'whiff': this.sweep(t, .14, 500 * this.vary(), 2200, .11, 1.4); break;
      case 'step': this.noiseHit(t, .03, 600, .05, null, 'lowpass'); break;
      case 'thud': this.kick(t, .9); this.noiseHit(t, .3, 300, .4, null, 'lowpass'); break;
      case 'bell': this.bell(t, p); break;
      case 'tenSec': [0, .12, .24].forEach(d => this.noiseHit(t + d, .05, 4000, .2, null, 'bandpass', 8)); break;
      case 'latch': this.noiseHit(t, .04, 2000, .3, null, 'bandpass', 4); this.tone(140, t + .05, .08, 'square', .1, null, .6); break;
      case 'door': this.noiseHit(t, .5, 200, .25, null, 'lowpass'); break;
      case 'shutter': for (let i = 0; i < 10; i++) this.noiseHit(t + i * .09, .06, 900 + i * 40, .12, null, 'bandpass', 2); break;
      case 'flash': this.tone(2400, t, .05, 'sine', .08, null, 2.5); this.noiseHit(t + .02, .2, 5000, .1); break;
      case 'drip': this.tone(1400 + Math.random() * 300, t, .06, 'sine', .07 * p, null, .55); break;
      case 'coin': this.tone(988, t, .06, 'square', .05); this.tone(1319, t + .06, .12, 'square', .05); break;
      case 'good': [523, 659, 784].forEach((f, i) => this.tone(f, t + i * .06, .1, 'square', .05)); break;
      case 'bad': this.tone(220, t, .2, 'square', .05, null, .7); break;
      case 'cheer': this.noiseHit(t, 1.6, 1100, .24 * p, null, 'bandpass', .6); this.noiseHit(t + .2, 1.4, 1700, .15 * p, null, 'bandpass', .8); this.noiseHit(t + .1, 1.8, 600, .12 * p, null, 'bandpass', .7);
        for (let i = 0; i < 14; i++) this.noiseHit(t + .15 + Math.random() * 1.2, .02, 2200 + Math.random() * 1500, .05 * p, null, 'bandpass', 3); break; // claps
      case 'gasp': this.noiseHit(t, .5, 700, .2, null, 'bandpass', 1.5); break;
      case 'sting': [220, 277, 330, 440].forEach((f, i) => this.tone(f, t + i * .07, .5, 'sawtooth', .04)); break;
      case 'announcer': [392, 523, 659, 784, 659].forEach((f, i) => this.tone(f, t + i * .11, .14, 'square', .055)); this.tone(1046, t + .6, .5, 'triangle', .07); break;
      case 'chime': [784, 1175].forEach((f, i) => this.tone(f, t + i * .12, .4, 'sine', .06)); break;
      case 'shopbell': this.bell(t, 1, .08); break;
      case 'finCounter': this.tone(110, t, .5, 'sawtooth', .12, null, .25); this.bell(t + .05, 1, .3); break;
      case 'finPressure': for (let i = 0; i < 6; i++) this.kick(t + i * .05, .5); this.noiseHit(t, .6, 500, .4, null, 'lowpass'); break;
      case 'finKick': this.tone(200, t, .4, 'triangle', .15, null, 4); this.noiseHit(t + .25, .3, 2000, .3, null, 'bandpass'); break;
      case 'finGrapple': this.tone(70, t, .9, 'sine', .3, null, .7); this.noiseHit(t, .8, 150, .3, null, 'lowpass'); break;
      case 'type': this.tone(900, t, .02, 'square', .02); break;
      // fight impacts: each target sounds different
      case 'snap': this.noiseHit(t, .035, 3200, .4 * p, null, 'highpass'); this.noiseHit(t, .09, 1300, .35 * p, null, 'bandpass', 1.5); this.kick(t, .55 * p); this.tone(180, t, .07, 'square', .08 * p, null, .4); break;
      case 'body': this.kick(t, .85 * p); this.noiseHit(t, .16, 420, .45 * p, null, 'lowpass'); this.tone(70, t, .14, 'sine', .25 * p, null, .6); this.noiseHit(t + .1, .25, 900, .07 * p, null, 'bandpass', 2); break;
      case 'leg': this.noiseHit(t, .05, 2000, .45 * p, null, 'bandpass', .9); this.noiseHit(t, .1, 700, .25 * p, null, 'lowpass'); this.kick(t, .35 * p); break;
      case 'slam': this.kick(t, 1); this.tone(52, t, .55, 'sine', .6, null, .55); this.noiseHit(t, .45, 160, .65, null, 'lowpass'); this.noiseHit(t, .07, 850, .3, null, 'bandpass', 1.4); this.noiseHit(t + .06, .5, 320, .14, null, 'lowpass'); break;
      case 'elbow': this.noiseHit(t, .04, 2600, .35, null, 'bandpass', 2); this.kick(t, .45); this.tone(140, t, .05, 'square', .06, null, .5); break;
      case 'fence': for (let i = 0; i < 4; i++) this.noiseHit(t + i * .03, .08, 3200 - i * 300, .12, null, 'bandpass', 6); this.kick(t, .3); break;
      case 'swish': this.sweep(t, .16, 600, 2400, .09 * p, 1.2); break;
      case 'ooh': this.sweep(t + .06, .9, 520, 330, .18 * p, 4); this.sweep(t + .06, .9, 950, 720, .08 * p, 5); break;
      case 'ko': this.thump(t, 90, 28, .7, .7); this.noiseHit(t, .1, 900, .5, this.crunch, 'bandpass', 1); this.kick(t, 1); this.tone(110, t, 1.1, 'sine', .4, null, .25); this.noiseHit(t, .9, 250, .5, null, 'lowpass'); this.noiseHit(t + .02, .12, 3000, .3, null, 'highpass'); this.sweep(t + .35, 1.6, 600, 1200, .2, .6); break;
    }
  },
  chirp(pitch, ch, wave = 'square') {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    const v = (ch.charCodeAt(0) % 7) / 7;
    this.tone(pitch * (0.85 + v * 0.4), t, .045, wave, .035, this.sfxG, 1.1);
  },
  // ----------------------------------------------------------- ambience beds
  ambience(list) {
    if (typeof BG !== 'undefined' && !BG.rainy()) list = (list || []).filter(x => x !== 'rain');
    this.pendingAmb = list;
    if (!this.ctx) return;
    const want = new Set(list || []);
    for (const k of Object.keys(this.ambNodes)) if (!want.has(k)) { const n = this.ambNodes[k]; n.g.gain.setTargetAtTime(0, this.ctx.currentTime, .3); setTimeout(() => { try { n.src.stop(); } catch (e) {} }, 1500); delete this.ambNodes[k]; }
    for (const k of want) if (!this.ambNodes[k]) this.ambNodes[k] = this.makeAmb(k);
  },
  makeAmb(k) {
    const c = this.ctx, g = c.createGain(); g.gain.value = 0; g.connect(this.ambFilter);
    let src;
    const cfg = { rain: ['highpass', 1500, .5, .2], crowd: ['bandpass', 900, .5, .35], harbor: ['lowpass', 300, .5, .25], hum: [null], buzz: [null], diner: ['bandpass', 500, .7, .07] }[k] || ['lowpass', 500, .5, .1];
    if (cfg[0]) {
      src = c.createBufferSource(); src.buffer = this.noise; src.loop = true;
      const f = c.createBiquadFilter(); f.type = cfg[0]; f.frequency.value = cfg[1]; f.Q.value = cfg[2];
      src.connect(f); f.connect(g); src.start();
      g.gain.setTargetAtTime(cfg[3], c.currentTime, .5);
      if (k === 'crowd') { const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = .17; lg.gain.value = .08; lfo.connect(lg); lg.connect(g.gain); lfo.start(); }
    } else {
      src = c.createOscillator(); src.type = k === 'buzz' ? 'sawtooth' : 'sine'; src.frequency.value = k === 'buzz' ? 120 : 58;
      src.connect(g); src.start(); g.gain.setTargetAtTime(k === 'buzz' ? .012 : .03, c.currentTime, .5);
    }
    return { src, g };
  },
  ambTick(dt, list) {
    // random one-shots layered over beds
    if (!this.ctx) return;
    if (list.includes('drip') && Math.random() < dt * .9) this.sfx('drip', .8);
    if (list.includes('harbor') && Math.random() < dt * .02) this.tone(98, this.ctx.currentTime, 1.6, 'sawtooth', .03, this.sfxG);
    if (list.includes('crowd') && Math.random() < dt * .05) this.sfx('cheer', .4);
  },
};
