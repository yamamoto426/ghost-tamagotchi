class RetroSoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  tone(freq, type = 'square', duration = 0.08, delay = 0, vol = 0.14) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration);
  }

  // Sonido táctil para todos los botones
  click() {
    this.tone(620, 'square', 0.045, 0, 0.12);
    this.tone(880, 'square', 0.04, 0.03, 0.09);
  }

  // Sonido dedicado al alimentar (masticar + energía)
  feed() {
    this.tone(330, 'triangle', 0.07, 0, 0.18);
    this.tone(440, 'triangle', 0.07, 0.08, 0.18);
    this.tone(587, 'square', 0.09, 0.16, 0.15);
    this.tone(784, 'square', 0.12, 0.25, 0.14);
  }

  heal() {
    this.tone(523.25, 'sine', 0.09, 0, 0.16);
    this.tone(659.25, 'sine', 0.09, 0.09, 0.16);
    this.tone(783.99, 'sine', 0.14, 0.18, 0.16);
  }

  poke() {
    this.tone(480, 'square', 0.06, 0, 0.13);
    this.tone(720, 'square', 0.07, 0.06, 0.13);
  }

  connect() {
    this.tone(440, 'square', 0.07, 0, 0.15);
    this.tone(554, 'square', 0.07, 0.08, 0.15);
    this.tone(659, 'square', 0.07, 0.16, 0.15);
    this.tone(880, 'triangle', 0.18, 0.24, 0.18);
  }

  evolve() {
    const notes = [392, 493.88, 587.33, 783.99, 987.77];
    notes.forEach((n, i) => this.tone(n, 'square', 0.09, i * 0.08, 0.16));
  }

  buy() {
    this.tone(987.77, 'square', 0.07, 0, 0.16);
    this.tone(1318.51, 'square', 0.16, 0.07, 0.16);
  }

  reset() {
    this.tone(300, 'sawtooth', 0.12, 0, 0.14);
    this.tone(180, 'sawtooth', 0.18, 0.12, 0.14);
  }
}

window.sfx = new RetroSoundEngine();
