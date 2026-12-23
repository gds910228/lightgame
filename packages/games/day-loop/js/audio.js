// WebAudio procedural sound for Story Arcade: every tone is synthesized, zero asset files.
const PATTERNS = {
  title:   { root: 196.00, steps: [0, 7, 10, 7, 3, 7, 12, 7],      stepDur: 0.42, wave: 'triangle', vol: 0.050, bass: 0.020 },
  calm:    { root: 220.00, steps: [0, 4, 7, 11, 7, 4, 2, 7],       stepDur: 0.50, wave: 'sine',     vol: 0.042, bass: 0.016 },
  tense:   { root: 164.81, steps: [0, 1, 7, 8, 0, 6, 7, 1],        stepDur: 0.36, wave: 'triangle', vol: 0.048, bass: 0.022 },
  mystery: { root: 146.83, steps: [0, 3, 7, 10, 12, 10, 7, 3],     stepDur: 0.46, wave: 'sine',     vol: 0.046, bass: 0.018 },
  sad:     { root: 174.61, steps: [0, 3, 7, 8, 7, 3, 0, -4],       stepDur: 0.56, wave: 'sine',     vol: 0.040, bass: 0.018 },
  danger:  { root: 130.81, steps: [0, 1, 0, 6, 7, 6, 1, 0],        stepDur: 0.30, wave: 'sawtooth', vol: 0.030, bass: 0.024 },
  hope:    { root: 261.63, steps: [0, 4, 7, 12, 9, 7, 4, 7],       stepDur: 0.44, wave: 'triangle', vol: 0.046, bass: 0.016 },
  dawn:    { root: 246.94, steps: [0, 7, 11, 14, 12, 7, 4, 7],     stepDur: 0.52, wave: 'sine',     vol: 0.048, bass: 0.018 },
  ending:  { root: 220.00, steps: [0, 7, 12, 16, 14, 12, 7, 4],    stepDur: 0.60, wave: 'triangle', vol: 0.046, bass: 0.016 },
  comic:   { root: 293.66, steps: [0, 2, 5, 9, 7, 5, 2, 7],        stepDur: 0.26, wave: 'square',   vol: 0.022, bass: 0.014 },
  office:  { root: 233.08, steps: [0, 5, 7, 12, 10, 7, 5, 2],      stepDur: 0.34, wave: 'triangle', vol: 0.038, bass: 0.016 }
};

export class StoryAudio {
  constructor(storyId, prefix) {
    this.storyId = storyId;
    this.prefix = prefix;
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.noAuto = false;
    this.bgm = 'title';
    this.bgmLog = ['title'];
    this.sfxCount = 0;
    this.nextNote = 0;
    this.stepIndex = 0;
    this.sfxLog = [];
    this.unlocked = false;
    this.lastSfx = '';
    try { this.muted = localStorage.getItem(prefix + 'mute') === '1'; } catch { this.muted = false; }
  }

  setMuted(value, persist = true) {
    this.muted = !!value;
    if (persist) { try { localStorage.setItem(this.prefix + 'mute', this.muted ? '1' : '0'); } catch { /* ignore */ } }
    if (this.master && this.ctx) {
      try { this.master.gain.setTargetAtTime(this.muted ? 0 : 0.8, this.ctx.currentTime, 0.03); } catch { /* ignore */ }
    }
    return this.muted;
  }

  toggleMute() { return this.setMuted(!this.muted); }

  setNoAuto(value) { this.noAuto = !!value; }

  unlock() {
    if (this.unlocked) return true;
    this.unlocked = true;
    if (this.ctx) return true;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return false;
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.8;
      this.master.connect(this.ctx.destination);
      this.nextNote = this.ctx.currentTime + 0.06;
      this.stepIndex = 0;
      try { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); } catch { /* ignore */ }
      return true;
    } catch { this.ctx = null; this.master = null; return false; }
  }

  setBgm(state) {
    if (!PATTERNS[state]) state = 'calm';
    if (this.bgm === state) return state;
    this.bgm = state;
    this.bgmLog.push(state);
    if (this.bgmLog.length > 80) this.bgmLog.shift();
    this.stepIndex = 0;
    if (this.ctx) this.nextNote = this.ctx.currentTime + 0.04;
    return state;
  }

  playSfx(name = 'click') {
    this.sfxCount++;
    this.lastSfx = name;
    this.sfxLog.push(name);
    if (this.sfxLog.length > 80) this.sfxLog.shift();
    if (!this.ctx || !this.master || this.muted) return;
    try {
      const now = this.ctx.currentTime;
      const map = {
        click: [[620, 0.05], [760, 0.04]],
        advance: [[440, 0.05], [550, 0.06]],
        choice: [[520, 0.05], [660, 0.06], [880, 0.08]],
        save: [[392, 0.06], [523, 0.1]],
        unlock: [[392, 0.08], [523, 0.08], [659, 0.12], [784, 0.2]],
        ending: [[261, 0.12], [329, 0.12], [392, 0.12], [523, 0.3]]
      };
      const notes = map[name] || map.click;
      let t = now;
      for (let i = 0; i < notes.length; i++) {
        const [freq, dur] = notes[i];
        this._tone(freq, t, dur, 'triangle', 0.16);
        t += dur * 0.82;
      }
    } catch { /* Audio must never break gameplay. */ }
  }

  _tone(freq, when, dur, wave, vol) {
    if (!this.ctx || !this.master) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(Math.max(30, freq), when);
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), when + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + Math.max(0.05, dur));
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(when);
    osc.stop(when + Math.max(0.06, dur) + 0.04);
  }

  update() {
    if (!this.ctx || this.muted || this.noAuto) return;
    try {
      if (this.ctx.state === 'suspended') return;
      const pattern = PATTERNS[this.bgm] || PATTERNS.calm;
      const now = this.ctx.currentTime;
      if (this.nextNote < now - 0.5) this.nextNote = now + 0.05;
      let guard = 0;
      while (this.nextNote < now + 0.18 && guard++ < 4) {
        const step = pattern.steps[this.stepIndex % pattern.steps.length];
        const freq = pattern.root * Math.pow(2, step / 12);
        this._tone(freq, this.nextNote, pattern.stepDur * 0.9, pattern.wave, pattern.vol);
        if (this.stepIndex % 4 === 0) {
          const bassFreq = pattern.root / 2 * Math.pow(2, (step % 12) / 12);
          this._tone(bassFreq, this.nextNote, pattern.stepDur * 1.5, 'sine', pattern.bass);
        }
        this.stepIndex++;
        this.nextNote += pattern.stepDur;
      }
    } catch { /* ignore scheduling errors */ }
  }

  state() {
    return {
      muted: this.muted,
      bgm: this.bgm,
      ctx: !!this.ctx,
      unlocked: this.unlocked,
      noAuto: this.noAuto,
      sfxCount: this.sfxCount,
      lastSfx: this.lastSfx,
      bgmLog: [...this.bgmLog]
    };
  }
}
