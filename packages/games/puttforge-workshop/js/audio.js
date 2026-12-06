// Gesture-gated WebAudio synthesis. No samples, autoplay context or network assets.
export class ForgeAudio {
  constructor() {
    this.ctx = null; this.master = null; this.sfxBus = null; this.bgmBus = null;
    this.oscillators = []; this.mode = 'title'; this.noAuto = false; this.beatClock = 0; this.beat = 0;
    this.pendingSounds = []; this.muted = false;
    try { this.muted = localStorage.getItem('pfw.mute') === '1'; } catch { /* Storage may be disabled. */ }
  }
  get supported() { return typeof window !== 'undefined' && !!(window.AudioContext || window.webkitAudioContext); }
  unlock() {
    if (this.muted || this.noAuto || !this.supported) return false;
    if (!this.ctx) {
      const Context = window.AudioContext || window.webkitAudioContext;
      this.ctx = new Context(); this.master = this.ctx.createGain(); this.sfxBus = this.ctx.createGain(); this.bgmBus = this.ctx.createGain();
      this.master.gain.value = 0.62; this.sfxBus.gain.value = 0.3; this.bgmBus.gain.value = 0.065;
      this.sfxBus.connect(this.master); this.bgmBus.connect(this.master); this.master.connect(this.ctx.destination);
      const filter = this.ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 680; filter.Q.value = 0.7; filter.connect(this.bgmBus);
      const a = this.ctx.createOscillator(), b = this.ctx.createOscillator(); a.type = 'triangle'; b.type = 'sine';
      const ga = this.ctx.createGain(), gb = this.ctx.createGain(); ga.gain.value = 0.28; gb.gain.value = 0.2;
      a.connect(ga); b.connect(gb); ga.connect(filter); gb.connect(filter); a.start(); b.start(); this.oscillators = [a, b]; this.setMode(this.mode);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().then(() => {
      for (const name of this.pendingSounds.splice(0)) this.play(name);
    }).catch(() => {});
    return true;
  }
  setMode(mode) {
    this.mode = mode;
    if (!this.ctx || this.oscillators.length < 2) return;
    const roots = { title: [55, 82.5], editor: [58.27, 87.31], play: [65.41, 98], result: [49, 73.5] };
    const pair = roots[mode] || roots.title, now = this.ctx.currentTime;
    this.oscillators[0].frequency.setTargetAtTime(pair[0], now, 0.15); this.oscillators[1].frequency.setTargetAtTime(pair[1], now, 0.15);
  }
  setMuted(value) {
    this.muted = !!value;
    try { localStorage.setItem('pfw.mute', this.muted ? '1' : '0'); } catch { /* Non-fatal. */ }
    this.applyMaster(); return this.muted;
  }
  toggleMute() { return this.setMuted(!this.muted); }
  setNoAuto(value) { this.noAuto = !!value; this.applyMaster(); }
  applyMaster() {
    if (!this.ctx || !this.master) return;
    const target = this.muted || this.noAuto ? 0 : 0.62;
    this.master.gain.cancelScheduledValues(this.ctx.currentTime); this.master.gain.setTargetAtTime(target, this.ctx.currentTime, 0.012);
  }
  tone(frequency, duration = 0.1, type = 'sine', volume = 0.16, delay = 0, endFrequency = null) {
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
      case 'shot': this.tone(145, 0.09, 'triangle', 0.2, 0, 85); this.tone(560, 0.035, 'sine', 0.1); break;
      case 'wall': this.tone(115, 0.055, 'square', 0.09, 0, 75); break;
      case 'bumper': this.tone(210, 0.13, 'triangle', 0.18, 0, 690); break;
      case 'hazard': this.tone(240, 0.28, 'sine', 0.15, 0, 55); break;
      case 'rest': this.tone(330, 0.04, 'sine', 0.045); break;
      case 'cup': [523, 659, 784, 1047].forEach((frequency, index) => this.tone(frequency, 0.25, 'triangle', 0.12, index * 0.075)); break;
      case 'fail': this.tone(170, 0.28, 'sawtooth', 0.12, 0, 48); break;
      case 'click': this.tone(440, 0.04, 'sine', 0.06); break;
      case 'save': this.tone(440, 0.08, 'sine', 0.09); this.tone(660, 0.12, 'sine', 0.09, 0.06); break;
    }
  }
  update(dt) {
    if (!this.ctx || this.muted || this.noAuto || this.ctx.state !== 'running' || this.mode !== 'play') return;
    this.beatClock -= dt;
    if (this.beatClock <= 0) {
      this.beatClock += 0.55;
      const scale = [261.63, 329.63, 392, 493.88, 392, 329.63, 293.66, 349.23];
      this.tone(scale[this.beat++ % scale.length], 0.18, 'sine', 0.028);
    }
  }
  state() { return { supported: this.supported, created: !!this.ctx, muted: this.muted, mode: this.mode, noAuto: this.noAuto, bgmActive: this.oscillators.length === 2 }; }
}
