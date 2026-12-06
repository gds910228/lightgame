// Gesture-gated WebAudio synthesizer. No samples and no network requests.
export class ForgeAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.sfxBus = null;
    this.bgmBus = null;
    this.oscillators = [];
    this.mode = 'title';
    this.noAuto = false;
    this.beatClock = 0;
    this.beat = 0;
    this.pendingSounds = [];
    this.muted = false;
    try { this.muted = localStorage.getItem('lfw.mute') === '1'; } catch { /* Storage may be disabled. */ }
  }
  get supported() { return typeof window !== 'undefined' && !!(window.AudioContext || window.webkitAudioContext); }
  unlock() {
    if (this.muted || this.noAuto || !this.supported) return false;
    if (!this.ctx) {
      const Context = window.AudioContext || window.webkitAudioContext;
      this.ctx = new Context();
      this.master = this.ctx.createGain();
      this.sfxBus = this.ctx.createGain();
      this.bgmBus = this.ctx.createGain();
      this.master.gain.value = 0.68;
      this.sfxBus.gain.value = 0.32;
      this.bgmBus.gain.value = 0.075; // roughly one quarter of SFX loudness
      this.sfxBus.connect(this.master); this.bgmBus.connect(this.master); this.master.connect(this.ctx.destination);
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass'; filter.frequency.value = 760; filter.Q.value = 0.8;
      filter.connect(this.bgmBus);
      const a = this.ctx.createOscillator(), b = this.ctx.createOscillator();
      a.type = 'triangle'; b.type = 'sine'; a.frequency.value = 55; b.frequency.value = 82.5;
      const ga = this.ctx.createGain(), gb = this.ctx.createGain();
      ga.gain.value = 0.34; gb.gain.value = 0.22;
      a.connect(ga); b.connect(gb); ga.connect(filter); gb.connect(filter);
      a.start(); b.start(); this.oscillators = [a, b];
      this.setMode(this.mode);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().then(() => {
      const pending = this.pendingSounds.splice(0);
      for (const name of pending) this.play(name);
    }).catch(() => {});
    return true;
  }
  setMode(mode) {
    this.mode = mode;
    if (!this.ctx || this.oscillators.length < 2) return;
    const roots = { title: [55, 82.5], editor: [61.74, 92.5], play: [65.41, 98], danger: [73.42, 110], result: [49, 73.5] };
    const pair = roots[mode] || roots.title;
    const now = this.ctx.currentTime;
    this.oscillators[0].frequency.setTargetAtTime(pair[0], now, 0.12);
    this.oscillators[1].frequency.setTargetAtTime(pair[1], now, 0.12);
  }
  setMuted(value) {
    this.muted = !!value;
    try { localStorage.setItem('lfw.mute', this.muted ? '1' : '0'); } catch { /* Non-fatal. */ }
    this.applyMaster();
    return this.muted;
  }
  toggleMute() { return this.setMuted(!this.muted); }
  setNoAuto(value) { this.noAuto = !!value; this.applyMaster(); }
  applyMaster() {
    if (!this.ctx || !this.master) return;
    const target = this.muted || this.noAuto ? 0 : 0.68;
    this.master.gain.cancelScheduledValues(this.ctx.currentTime);
    this.master.gain.setTargetAtTime(target, this.ctx.currentTime, 0.012);
  }
  tone(frequency, duration = 0.1, type = 'square', volume = 0.18, delay = 0, endFrequency = null) {
    if (!this.ctx || this.muted || this.noAuto || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime + delay;
    const oscillator = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    oscillator.type = type; oscillator.frequency.setValueAtTime(frequency, now);
    if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), now + duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + Math.min(0.012, duration * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain); gain.connect(this.sfxBus);
    oscillator.start(now); oscillator.stop(now + duration + 0.02);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
  }
  play(name) {
    if (!this.ctx || this.muted || this.noAuto) return;
    if (this.ctx.state === 'suspended') {
      if (this.pendingSounds.length < 4 && !this.pendingSounds.includes(name)) this.pendingSounds.push(name);
      return;
    }
    switch (name) {
      case 'jump': this.tone(210, 0.11, 'square', 0.13, 0, 390); break;
      case 'coin': this.tone(740, 0.07, 'sine', 0.2); this.tone(1110, 0.11, 'sine', 0.13, 0.045); break;
      case 'spring': this.tone(145, 0.2, 'triangle', 0.22, 0, 680); break;
      case 'stomp': this.tone(130, 0.08, 'square', 0.2, 0, 65); this.tone(420, 0.06, 'triangle', 0.1, 0.035); break;
      case 'portal': this.tone(180, 0.22, 'sine', 0.18, 0, 900); this.tone(360, 0.18, 'triangle', 0.1, 0.06, 1200); break;
      case 'hurt': this.tone(170, 0.28, 'sawtooth', 0.16, 0, 45); break;
      case 'win': [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.13, i * 0.075)); break;
      case 'click': this.tone(420, 0.045, 'square', 0.08); break;
      case 'save': this.tone(440, 0.08, 'sine', 0.1); this.tone(660, 0.12, 'sine', 0.1, 0.06); break;
    }
  }
  update(dt) {
    if (!this.ctx || this.muted || this.noAuto || this.ctx.state !== 'running' || this.mode !== 'play') return;
    this.beatClock -= dt;
    if (this.beatClock <= 0) {
      this.beatClock += 0.5;
      const scale = [261.63, 329.63, 392, 493.88, 392, 329.63, 293.66, 329.63];
      this.tone(scale[this.beat++ % scale.length], 0.16, 'triangle', 0.035);
    }
  }
  state() {
    return { supported: this.supported, created: !!this.ctx, muted: this.muted, mode: this.mode, noAuto: this.noAuto, bgmActive: this.oscillators.length === 2 };
  }
}
