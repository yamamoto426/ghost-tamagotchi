/**
 * RetroSoundEngine - Sintetizador 8-bit sin archivos externos (Web Audio API)
 * Emula un buzzer piezoeléctrico de microcontrolador / consola portátil.
 */
class RetroSoundEngine {
    constructor() {
        this.ctx = null;
        this.muted = false;
    }

    init() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioCtx();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    setMuted(flag) {
        this.muted = Boolean(flag);
        return this.muted;
    }

    toggleMute() {
        this.muted = !this.muted;
        return this.muted;
    }

    playTone(freq, duration, type = 'square', delay = 0, volume = 0.08) {
        if (this.muted) return;
        this.init();

        const now = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(volume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + duration);
    }

    poke() {
        this.playTone(520, 0.06, 'square', 0);
        this.playTone(780, 0.08, 'square', 0.05);
    }

    feed() {
        this.playTone(330, 0.07, 'square', 0);
        this.playTone(440, 0.07, 'square', 0.07);
        this.playTone(660, 0.12, 'square', 0.14);
    }

    heal() {
        const notes = [440, 554.37, 659.25, 880];
        notes.forEach((n, i) => {
            this.playTone(n, 0.09, 'triangle', i * 0.07, 0.12);
        });
    }

    calm() {
        this.playTone(600, 0.1, 'sine', 0, 0.1);
        this.playTone(420, 0.12, 'sine', 0.09, 0.1);
        this.playTone(300, 0.16, 'sine', 0.18, 0.1);
    }

    angry() {
        this.playTone(160, 0.12, 'sawtooth', 0, 0.12);
        this.playTone(120, 0.18, 'sawtooth', 0.11, 0.12);
    }

    evolve() {
        const fanfare = [392, 523.25, 659.25, 783.99, 659.25, 1046.5];
        const times = [0, 0.09, 0.18, 0.27, 0.38, 0.48];
        fanfare.forEach((freq, idx) => {
            const dur = idx === fanfare.length - 1 ? 0.28 : 0.08;
            this.playTone(freq, dur, 'square', times[idx], 0.09);
        });
    }

    reset() {
        this.playTone(400, 0.07, 'square', 0);
        this.playTone(250, 0.12, 'square', 0.07);
    }
}

window.sfx = new RetroSoundEngine();
