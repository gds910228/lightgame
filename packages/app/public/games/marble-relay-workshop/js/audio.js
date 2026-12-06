// Gesture-gated mechanical WebAudio synthesizer; no samples or requests.
export class MarbleAudio {
  constructor() {
    this.ctx = null; this.master = null; this.sfxBus = null; this.bgmBus = null; this.oscillators = [];
    this.mode = 'title'; this.noAuto = false; this.beatClock = 0; this.beat = 0; this.pendingSounds = []; this.muted = false;
    try { this.muted = localStorage.getItem('mrw.mute') === '1'; } catch { /* Storage may be unavailable. */ }
  }
  get supported() { return typeof window !== 'undefined' && !!(window.AudioContext || window.webkitAudioContext); }
  unlock() {
    if (this.muted || this.noAuto || !this.supported) return false;
    if (!this.ctx) {
      const Context = window.AudioContext || window.webkitAudioContext; this.ctx = new Context();
      this.master = this.ctx.createGain(); this.sfxBus = this.ctx.createGain(); this.bgmBus = this.ctx.createGain();
      this.master.gain.value = .64; this.sfxBus.gain.value = .3; this.bgmBus.gain.value = .065;
      this.sfxBus.connect(this.master); this.bgmBus.connect(this.master); this.master.connect(this.ctx.destination);
      const filter = this.ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 680; filter.Q.value = .7; filter.connect(this.bgmBus);
      const a = this.ctx.createOscillator(), b = this.ctx.createOscillator(), ga = this.ctx.createGain(), gb = this.ctx.createGain();
      a.type = 'triangle'; b.type = 'sine'; a.frequency.value = 55; b.frequency.value = 82.5; ga.gain.value = .3; gb.gain.value = .18;
      a.connect(ga); b.connect(gb); ga.connect(filter); gb.connect(filter); a.start(); b.start(); this.oscillators = [a, b]; this.setMode(this.mode);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().then(() => { for (const name of this.pendingSounds.splice(0)) this.play(name); }).catch(() => {});
    return true;
  }
  setMode(mode) {
    this.mode = mode; if (!this.ctx || this.oscillators.length < 2) return;
    const roots = { title: [55, 82.5], editor: [49, 73.5], play: [65.41, 98], result: [49, 73.5] }, pair = roots[mode] || roots.title, now = this.ctx.currentTime;
    this.oscillators[0].frequency.setTargetAtTime(pair[0], now, .12); this.oscillators[1].frequency.setTargetAtTime(pair[1], now, .12);
  }
  setMuted(value) { this.muted = !!value; try { localStorage.setItem('mrw.mute', this.muted ? '1' : '0'); } catch {} this.applyMaster(); return this.muted; }
  toggleMute() { return this.setMuted(!this.muted); }
  setNoAuto(value) { this.noAuto = !!value; this.applyMaster(); }
  applyMaster() { if (!this.ctx || !this.master) return; const now = this.ctx.currentTime; this.master.gain.cancelScheduledValues(now); this.master.gain.setTargetAtTime(this.muted || this.noAuto ? 0 : .64, now, .012); }
  tone(frequency, duration = .1, type = 'square', volume = .15, delay = 0, endFrequency = null) {
    if (!this.ctx || this.muted || this.noAuto || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime + delay, oscillator = this.ctx.createOscillator(), gain = this.ctx.createGain();
    oscillator.type = type; oscillator.frequency.setValueAtTime(frequency, now);
    if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), now + duration);
    gain.gain.setValueAtTime(.0001, now); gain.gain.exponentialRampToValueAtTime(volume, now + Math.min(.012, duration * .2)); gain.gain.exponentialRampToValueAtTime(.0001, now + duration);
    oscillator.connect(gain); gain.connect(this.sfxBus); oscillator.start(now); oscillator.stop(now + duration + .02);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
  }
  play(name) {
    if (!this.ctx || this.muted || this.noAuto) return;
    if (this.ctx.state === 'suspended') { if (this.pendingSounds.length < 4 && !this.pendingSounds.includes(name)) this.pendingSounds.push(name); return; }
    switch (name) {
      case 'release': this.tone(310, .08, 'sine', .13, 0, 520); break;
      case 'gear': this.tone(115, .055, 'square', .12, 0, 80); this.tone(580, .035, 'triangle', .06); break;
      case 'trigger': this.tone(460, .06, 'square', .1); this.tone(690, .09, 'sine', .09, .035); break;
      case 'target': this.tone(160, .11, 'square', .17, 0, 75); this.tone(840, .16, 'sine', .13, .025); break;
      case 'bin': this.tone(240, .08, 'triangle', .1); this.tone(360, .1, 'triangle', .09, .06); break;
      case 'gate': this.tone(95, .16, 'sawtooth', .1, 0, 170); break;
      case 'fail': this.tone(150, .28, 'sawtooth', .14, 0, 42); break;
      case 'win': [392, 523, 659, 784].forEach((f, i) => this.tone(f, .22, 'triangle', .12, i * .075)); break;
      case 'save': this.tone(440, .08, 'sine', .1); this.tone(660, .12, 'sine', .1, .06); break;
      case 'click': this.tone(390, .04, 'square', .065); break;
    }
  }
  update(dt) {
    if (!this.ctx || this.muted || this.noAuto || this.ctx.state !== 'running' || this.mode !== 'play') return;
    this.beatClock -= dt; if (this.beatClock <= 0) { this.beatClock += .6; const scale = [220, 277.18, 329.63, 415.3, 329.63, 277.18, 246.94, 277.18]; this.tone(scale[this.beat++ % scale.length], .18, 'triangle', .028); }
  }
  state() { return { supported: this.supported, created: !!this.ctx, muted: this.muted, mode: this.mode, noAuto: this.noAuto, bgmActive: this.oscillators.length === 2 }; }
}
