// Gesture-gated WebAudio synthesis: no samples, autoplay context or network assets.
export class ForgeAudio {
  constructor() {
    this.ctx = null; this.master = null; this.sfxBus = null; this.bgmBus = null;
    this.oscillators = []; this.mode = 'title'; this.noAuto = false; this.beatClock = 0; this.beat = 0;
    this.pendingSounds = []; this.muted = false;
    try { this.muted = localStorage.getItem('tmw.mute') === '1'; } catch { /* Storage may be disabled. */ }
  }
  get supported() { return typeof window !== 'undefined' && !!(window.AudioContext || window.webkitAudioContext); }
  unlock() {
    if (this.muted || this.noAuto || !this.supported) return false;
    if (!this.ctx) {
      const Context = window.AudioContext || window.webkitAudioContext;
      this.ctx = new Context(); this.master = this.ctx.createGain(); this.sfxBus = this.ctx.createGain(); this.bgmBus = this.ctx.createGain();
      this.master.gain.value = 0.58; this.sfxBus.gain.value = 0.28; this.bgmBus.gain.value = 0.05;
      this.sfxBus.connect(this.master); this.bgmBus.connect(this.master); this.master.connect(this.ctx.destination);
      const filter = this.ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 540; filter.Q.value = 0.8; filter.connect(this.bgmBus);
      const a = this.ctx.createOscillator(), b = this.ctx.createOscillator(), ga = this.ctx.createGain(), gb = this.ctx.createGain();
      a.type = 'triangle'; b.type = 'sine'; ga.gain.value = 0.25; gb.gain.value = 0.17;
      a.connect(ga); b.connect(gb); ga.connect(filter); gb.connect(filter); a.start(); b.start(); this.oscillators = [a, b]; this.setMode(this.mode);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().then(() => { for (const name of this.pendingSounds.splice(0)) this.play(name); }).catch(() => {});
    return true;
  }
  setMode(mode) {
    this.mode = mode; if (!this.ctx || this.oscillators.length < 2) return;
    const roots = { title: [49, 73.42], editor: [55, 82.41], play: [61.74, 92.5], result: [46.25, 69.3] }, pair = roots[mode] || roots.title, now = this.ctx.currentTime;
    this.oscillators[0].frequency.setTargetAtTime(pair[0], now, 0.15); this.oscillators[1].frequency.setTargetAtTime(pair[1], now, 0.15);
  }
  setMuted(value) {
    this.muted = !!value; try { localStorage.setItem('tmw.mute', this.muted ? '1' : '0'); } catch { /* Non-fatal. */ }
    this.applyMaster(); return this.muted;
  }
  toggleMute() { return this.setMuted(!this.muted); }
  setNoAuto(value) { this.noAuto = !!value; this.applyMaster(); }
  applyMaster() {
    if (!this.ctx || !this.master) return;
    this.master.gain.cancelScheduledValues(this.ctx.currentTime); this.master.gain.setTargetAtTime(this.muted || this.noAuto ? 0 : 0.58, this.ctx.currentTime, 0.012);
  }
  tone(frequency, duration = 0.1, type = 'sine', volume = 0.14, delay = 0, endFrequency = null) {
    if (!this.ctx || this.muted || this.noAuto || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime + delay, oscillator = this.ctx.createOscillator(), gain = this.ctx.createGain();
    oscillator.type = type; oscillator.frequency.setValueAtTime(frequency, now);
    if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), now + duration);
    gain.gain.setValueAtTime(0.0001, now); gain.gain.exponentialRampToValueAtTime(volume, now + Math.min(0.01, duration * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain); gain.connect(this.sfxBus); oscillator.start(now); oscillator.stop(now + duration + 0.02);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
  }
  play(name) {
    if (!this.ctx || this.muted || this.noAuto) return;
    if (this.ctx.state === 'suspended') { if (this.pendingSounds.length < 4 && !this.pendingSounds.includes(name)) this.pendingSounds.push(name); return; }
    switch (name) {
      case 'tilt': this.tone(190, 0.025, 'sine', 0.025); break;
      case 'wall': this.tone(105, 0.05, 'square', 0.075, 0, 72); break;
      case 'mover': this.tone(145, 0.08, 'triangle', 0.12, 0, 82); break;
      case 'portal': this.tone(280, 0.18, 'sine', 0.14, 0, 840); this.tone(560, 0.14, 'triangle', 0.08, 0.05, 220); break;
      case 'gate': this.tone(480, 0.07, 'triangle', 0.08, 0, 720); break;
      case 'hazard': this.tone(220, 0.28, 'sawtooth', 0.13, 0, 48); break;
      case 'goal': [392, 523, 659, 784].forEach((frequency, index) => this.tone(frequency, 0.25, 'triangle', 0.12, index * 0.07)); break;
      case 'fail': this.tone(160, 0.28, 'sawtooth', 0.12, 0, 44); break;
      case 'click': this.tone(440, 0.04, 'sine', 0.05); break;
      case 'save': this.tone(440, 0.08, 'sine', 0.09); this.tone(660, 0.12, 'sine', 0.09, 0.06); break;
    }
  }
  update(dt) {
    if (!this.ctx || this.muted || this.noAuto || this.ctx.state !== 'running' || this.mode !== 'play') return;
    this.beatClock -= dt;
    if (this.beatClock <= 0) {
      this.beatClock += 0.62; const scale = [196, 246.94, 293.66, 392, 293.66, 246.94, 220, 277.18];
      this.tone(scale[this.beat++ % scale.length], 0.16, 'sine', 0.025);
    }
  }
  state() { return { supported: this.supported, created: !!this.ctx, muted: this.muted, mode: this.mode, noAuto: this.noAuto, bgmActive: this.oscillators.length === 2 }; }
}
