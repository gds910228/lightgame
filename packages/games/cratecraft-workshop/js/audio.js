// Gesture-gated synthesized WebAudio. No samples, requests, or automatic context creation.
export class CrateAudio {
  constructor() {
    this.ctx = null; this.master = null; this.sfxBus = null; this.bgmBus = null;
    this.oscillators = []; this.mode = 'title'; this.noAuto = false; this.beatClock = 0; this.beat = 0;
    this.pendingSounds = []; this.muted = false;
    try { this.muted = localStorage.getItem('cfw.mute') === '1'; } catch { /* Optional storage. */ }
  }
  get supported() { return typeof window !== 'undefined' && !!(window.AudioContext || window.webkitAudioContext); }
  unlock() {
    if (this.muted || this.noAuto || !this.supported) return false;
    if (!this.ctx) {
      const Context = window.AudioContext || window.webkitAudioContext; this.ctx = new Context();
      this.master = this.ctx.createGain(); this.sfxBus = this.ctx.createGain(); this.bgmBus = this.ctx.createGain();
      this.master.gain.value = 0.62; this.sfxBus.gain.value = 0.3; this.bgmBus.gain.value = 0.07;
      this.sfxBus.connect(this.master); this.bgmBus.connect(this.master); this.master.connect(this.ctx.destination);
      const filter = this.ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 680; filter.Q.value = 0.7; filter.connect(this.bgmBus);
      const a = this.ctx.createOscillator(), b = this.ctx.createOscillator(), ga = this.ctx.createGain(), gb = this.ctx.createGain();
      a.type = 'triangle'; b.type = 'sine'; a.frequency.value = 55; b.frequency.value = 82.5; ga.gain.value = 0.3; gb.gain.value = 0.18;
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
    const roots = { title: [55, 82.5], editor: [61.74, 92.5], play: [65.41, 98], deadlock: [49, 73.42], result: [73.42, 110] };
    const pair = roots[mode] || roots.title, now = this.ctx.currentTime;
    this.oscillators[0].frequency.setTargetAtTime(pair[0], now, 0.12); this.oscillators[1].frequency.setTargetAtTime(pair[1], now, 0.12);
  }
  setMuted(value) {
    this.muted = !!value; try { localStorage.setItem('cfw.mute', this.muted ? '1' : '0'); } catch { /* Non-fatal. */ }
    this.applyMaster(); return this.muted;
  }
  toggleMute() { return this.setMuted(!this.muted); }
  setNoAuto(value) { this.noAuto = !!value; this.applyMaster(); }
  applyMaster() {
    if (!this.ctx || !this.master) return;
    this.master.gain.cancelScheduledValues(this.ctx.currentTime); this.master.gain.setTargetAtTime(this.muted || this.noAuto ? 0 : 0.62, this.ctx.currentTime, 0.012);
  }
  tone(frequency, duration = 0.1, type = 'triangle', volume = 0.16, delay = 0, endFrequency = null) {
    if (!this.ctx || this.muted || this.noAuto || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime + delay, oscillator = this.ctx.createOscillator(), gain = this.ctx.createGain();
    oscillator.type = type; oscillator.frequency.setValueAtTime(frequency, now);
    if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), now + duration);
    gain.gain.setValueAtTime(0.0001, now); gain.gain.exponentialRampToValueAtTime(volume, now + Math.min(0.012, duration * 0.2)); gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain); gain.connect(this.sfxBus); oscillator.start(now); oscillator.stop(now + duration + 0.02);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
  }
  play(name) {
    if (!this.ctx || this.muted || this.noAuto) return;
    if (this.ctx.state === 'suspended') { if (this.pendingSounds.length < 4 && !this.pendingSounds.includes(name)) this.pendingSounds.push(name); return; }
    switch (name) {
      case 'step': this.tone(110, 0.035, 'triangle', 0.055, 0, 85); break;
      case 'push': this.tone(95, 0.1, 'square', 0.12, 0, 58); this.tone(180, 0.055, 'triangle', 0.08, 0.03); break;
      case 'goal': this.tone(520, 0.09, 'sine', 0.14); this.tone(780, 0.14, 'triangle', 0.1, 0.06); break;
      case 'bump': this.tone(75, 0.07, 'square', 0.08, 0, 45); break;
      case 'deadlock': this.tone(180, 0.32, 'sawtooth', 0.13, 0, 42); break;
      case 'undo': this.tone(260, 0.08, 'triangle', 0.09, 0, 390); break;
      case 'win': [392, 523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.24, 'triangle', 0.11, i * 0.07)); break;
      case 'click': this.tone(390, 0.045, 'triangle', 0.065); break;
      case 'save': this.tone(440, 0.08, 'sine', 0.1); this.tone(660, 0.12, 'sine', 0.1, 0.06); break;
    }
  }
  update(dt) {
    if (!this.ctx || this.muted || this.noAuto || this.ctx.state !== 'running' || this.mode !== 'play') return;
    this.beatClock -= dt;
    if (this.beatClock <= 0) {
      this.beatClock += 0.56; const scale = [196, 246.94, 293.66, 392, 293.66, 246.94, 220, 246.94];
      this.tone(scale[this.beat++ % scale.length], 0.17, 'triangle', 0.032);
    }
  }
  state() { return { supported: this.supported, created: !!this.ctx, muted: this.muted, mode: this.mode, noAuto: this.noAuto, bgmActive: this.oscillators.length === 2 }; }
}
