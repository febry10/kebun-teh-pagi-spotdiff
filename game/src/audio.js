// audio.js — every sound is a WebAudio oscillator, so the game ships no
// audio files at all. A tiny synth: one helper schedules a note, and each
// named sound is a short phrase built from it. Audio starts only after the
// player's first gesture, as browsers require.

/** Frequencies (Hz) of the notes the game plays. */
const NOTE = {
  C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880.0,
  C6: 1046.5, E6: 1318.5, G6: 1568.0, B4: 493.88, A4: 440.0,
};

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
  }

  /** Create the context on the first user gesture; safe to call repeatedly. */
  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    this.ctx = new AudioContext();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.25;
    this.master.connect(this.ctx.destination);
  }

  /** Play one note: a sine or triangle tone that fades out. */
  note(freq, startIn, dur, type = 'sine', vol = 1) {
    if (!this.ctx || !this.master || this.muted) return;
    const t0 = this.ctx.currentTime + startIn;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  /** A bright two-note chime for a difference found. */
  found() {
    this.note(NOTE.E5, 0, 0.22, 'sine', 1);
    this.note(NOTE.G5, 0.07, 0.3, 'sine', 0.9);
    this.note(NOTE.C6, 0.14, 0.34, 'triangle', 0.5);
  }

  /** A soft low thud for a click that found nothing. */
  miss() {
    this.note(160, 0, 0.16, 'triangle', 0.7);
    this.note(110, 0.02, 0.2, 'sine', 0.5);
  }

  /** A gentle rising blip when a hint appears. */
  hint() {
    this.note(NOTE.B4, 0, 0.18, 'sine', 0.7);
    this.note(NOTE.E5, 0.08, 0.24, 'sine', 0.7);
  }

  /** A click for buttons and the keyboard cursor. */
  click() {
    this.note(NOTE.A5, 0, 0.08, 'triangle', 0.4);
  }

  /** A short arpeggio when a level is cleared. */
  levelClear() {
    [NOTE.C5, NOTE.E5, NOTE.G5, NOTE.C6].forEach((f, i) => {
      this.note(f, i * 0.09, 0.3, 'sine', 0.9);
    });
  }

  /** A longer fanfare for finishing all three levels. */
  win() {
    [NOTE.C5, NOTE.E5, NOTE.G5, NOTE.C6, NOTE.E6, NOTE.G6].forEach((f, i) => {
      this.note(f, i * 0.11, 0.4, 'triangle', 0.8);
    });
    this.note(NOTE.C6, 0.7, 0.6, 'sine', 0.6);
  }

  /** A descending phrase when the timer runs out. */
  timeUp() {
    [NOTE.A4, NOTE.E5, NOTE.B4].forEach((f, i) => {
      this.note(f, i * 0.14, 0.3, 'sawtooth', 0.35);
    });
  }

  /** A warning tick when the timer drops under thirty seconds. */
  tick() {
    this.note(NOTE.A5, 0, 0.06, 'square', 0.18);
  }
}
