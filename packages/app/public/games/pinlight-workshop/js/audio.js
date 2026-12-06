// Gesture-gated neon arcade synthesizer; all sound is generated locally.
export class PinlightAudio {
  constructor() {
    this.ctx = null; this.master = null; this.sfxBus = null; this.bgmBus = null; this.oscillators = [];
    this.mode = 'title'; this.noAuto = false; this.beatClock = 0; this.beat = 0; this.pending = []; this.muted = false;
    try { this.muted = localStorage.getItem('plw.mute') === '1'; } catch {}
  }
  get supported() { return typeof window !== 'undefined' && !!(window.AudioContext || window.webkitAudioContext); }
  unlock() {
    if (this.muted || this.noAuto || !this.supported) return false;
    if (!this.ctx) {
      const Context = window.AudioContext || window.webkitAudioContext; this.ctx = new Context();
      this.master = this.ctx.createGain(); this.sfxBus = this.ctx.createGain(); this.bgmBus = this.ctx.createGain();
      this.master.gain.value = .58; this.sfxBus.gain.value = .28; this.bgmBus.gain.value = .055;
      this.sfxBus.connect(this.master); this.bgmBus.connect(this.master); this.master.connect(this.ctx.destination);
      const filter = this.ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 720; filter.Q.value = .8; filter.connect(this.bgmBus);
      const a = this.ctx.createOscillator(), b = this.ctx.createOscillator(), ga = this.ctx.createGain(), gb = this.ctx.createGain();
      a.type = 'triangle'; b.type = 'sine'; a.frequency.value = 55; b.frequency.value = 82.5; ga.gain.value = .28; gb.gain.value = .16;
      a.connect(ga); b.connect(gb); ga.connect(filter); gb.connect(filter); a.start(); b.start(); this.oscillators = [a, b]; this.setMode(this.mode);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().then(() => { for (const name of this.pending.splice(0)) this.play(name); }).catch(() => {});
    return true;
  }
  setMode(mode) {
    this.mode = mode; if (!this.ctx || this.oscillators.length < 2) return;
    const roots = { title: [55, 82.5], editor: [49, 73.5], play: [65.41, 98], result: [46.25, 69.3] }, pair = roots[mode] || roots.title, now = this.ctx.currentTime;
    this.oscillators[0].frequency.setTargetAtTime(pair[0], now, .15); this.oscillators[1].frequency.setTargetAtTime(pair[1], now, .15);
  }
  setMuted(value) { this.muted = !!value; try { localStorage.setItem('plw.mute', this.muted ? '1' : '0'); } catch {} this.applyMaster(); return this.muted; }
  toggleMute() { return this.setMuted(!this.muted); }
  setNoAuto(value) { this.noAuto = !!value; this.applyMaster(); }
  applyMaster() { if (!this.ctx || !this.master) return; const now = this.ctx.currentTime; this.master.gain.cancelScheduledValues(now); this.master.gain.setTargetAtTime(this.muted || this.noAuto ? 0 : .58, now, .012); }
  tone(frequency, duration = .1, type = 'square', volume = .12, delay = 0, endFrequency = null) {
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
    if (this.ctx.state === 'suspended') { if (this.pending.length < 4 && !this.pending.includes(name)) this.pending.push(name); return; }
    if (name === 'launch') { this.tone(150, .16, 'sawtooth', .12, 0, 620); this.tone(520, .09, 'sine', .08, .05); }
    else if (name === 'flipper') this.tone(105, .045, 'square', .1, 0, 72);
    else if (name === 'bumper') { this.tone(185, .06, 'square', .13, 0, 110); this.tone(690, .06, 'sine', .07); }
    else if (name === 'slingshot') this.tone(125, .09, 'sawtooth', .12, 0, 260);
    else if (name === 'ring') { this.tone(540, .08, 'sine', .1); this.tone(810, .12, 'triangle', .08, .045); }
    else if (name === 'target') { this.tone(170, .11, 'square', .15, 0, 80); this.tone(880, .17, 'sine', .11, .03); }
    else if (name === 'gate') this.tone(330, .05, 'triangle', .06, 0, 490);
    else if (name === 'drain') this.tone(150, .28, 'sawtooth', .12, 0, 42);
    else if (name === 'complete') [392, 523, 659, 784].forEach((f, i) => this.tone(f, .22, 'triangle', .11, i * .075));
    else if (name === 'save') { this.tone(440, .08, 'sine', .08); this.tone(660, .12, 'sine', .08, .06); }
    else if (name === 'click') this.tone(390, .04, 'square', .055);
  }
  update(dt) {
    if (!this.ctx || this.muted || this.noAuto || this.ctx.state !== 'running' || this.mode !== 'play') return;
    this.beatClock -= dt; if (this.beatClock <= 0) { this.beatClock += .56; const scale = [220, 277.18, 329.63, 415.3, 329.63, 277.18, 246.94, 277.18]; this.tone(scale[this.beat++ % scale.length], .17, 'triangle', .024); }
  }
  state() { return { supported: this.supported, created: !!this.ctx, muted: this.muted, mode: this.mode, noAuto: this.noAuto, bgmActive: this.oscillators.length === 2 }; }
}
