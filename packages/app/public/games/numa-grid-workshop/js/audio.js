export class NumaAudio {
  constructor(muted = false) {
    this.muted = !!muted;
    this.context = null;
    this.master = null;
    this.musicClock = 0;
    this.musicStep = 0;
    this.notes = 0;
    this.available = true;
  }
  unlock() {
    if (this.muted || this.context || !this.available) return false;
    try {
      const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!Context) { this.available = false; return false; }
      this.context = new Context();
      this.master = this.context.createGain();
      this.master.gain.value = this.muted ? 0 : 0.7;
      this.master.connect(this.context.destination);
      if (this.context.state === 'suspended') this.context.resume().catch(() => {});
      return true;
    } catch { this.available = false; this.context = null; return false; }
  }
  setMuted(value) {
    this.muted = !!value;
    if (this.master && this.context) this.master.gain.setTargetAtTime(this.muted ? 0 : 0.7, this.context.currentTime, 0.02);
    return this.muted;
  }
  toggle() { return this.setMuted(!this.muted); }
  tone(frequency, duration = 0.08, volume = 0.05, type = 'sine', delay = 0) {
    if (this.muted || !this.context || !this.master || this.context.state !== 'running') return;
    const now = this.context.currentTime + delay;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain); gain.connect(this.master);
    oscillator.start(now); oscillator.stop(now + duration + 0.02);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
    this.notes++;
  }
  sfx(name) {
    if (name === 'fill') { this.tone(520, .07, .055, 'triangle'); this.tone(780, .09, .025, 'sine', .035); }
    else if (name === 'error') { this.tone(155, .15, .07, 'sawtooth'); this.tone(128, .17, .035, 'square', .04); }
    else if (name === 'hint') { this.tone(440, .14, .04, 'sine'); this.tone(660, .18, .035, 'sine', .08); }
    else if (name === 'complete') [523, 659, 784, 1047].forEach((f, i) => this.tone(f, .28, .05, 'triangle', i * .09));
    else if (name === 'gameOver') [260, 210, 160].forEach((f, i) => this.tone(f, .24, .045, 'sawtooth', i * .11));
    else if (name === 'undo') this.tone(330, .08, .035, 'triangle');
    else this.tone(390, .045, .022, 'sine');
  }
  update(dt, active) {
    if (!active || this.muted || !this.context || this.context.state !== 'running') return;
    this.musicClock += dt;
    if (this.musicClock < .52) return;
    this.musicClock -= .52;
    const scale = [196, 247, 294, 330, 294, 247, 220, 247];
    this.tone(scale[this.musicStep++ % scale.length], .34, .011, 'sine');
  }
  state() {
    return { muted: this.muted, unlocked: !!this.context, contextState: this.context?.state ?? 'none', notes: this.notes, available: this.available };
  }
}
