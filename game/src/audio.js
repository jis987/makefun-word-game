// Letterfall — sound effects, synthesized live with WebAudio.
//
// No audio files ship with the game: every blip is a tiny oscillator
// envelope built here, so the game stays silent files-wise and works
// fully offline. Created lazily on the first user gesture (browsers
// block audio before that) and guarded so a missing AudioContext
// never breaks the game.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  /** Call from a user gesture; safe to call any time. */
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") this.ctx.resume();
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
    } catch {
      this.ctx = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  /** One short tone: frequency, seconds, shape, volume. */
  tone(freq, dur, type = "sine", vol = 0.12, when = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  /** A correct letter: a bright two-note chime, rising with the combo. */
  catchLetter(combo) {
    const base = 520 * Math.pow(1.059, Math.min(combo, 8));
    this.tone(base, 0.12, "sine", 0.14);
    this.tone(base * 1.5, 0.16, "sine", 0.1, 0.05);
  }

  /** A wrong letter: a low dull thud. */
  wrongLetter() {
    this.tone(140, 0.22, "triangle", 0.16);
    this.tone(90, 0.25, "sine", 0.12, 0.02);
  }

  /** A golden star tile: a sparkly arpeggio. */
  golden() {
    [880, 1108, 1318, 1760].forEach((f, i) => this.tone(f, 0.14, "sine", 0.1, i * 0.05));
  }

  /** A word finished: a little fanfare. */
  wordDone() {
    [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.18, "triangle", 0.12, i * 0.07));
  }

  /** Round lost / heart lost: a falling sigh. */
  heartLost() {
    this.tone(320, 0.3, "sawtooth", 0.06);
    this.tone(210, 0.4, "sawtooth", 0.06, 0.12);
  }

  /** Clicking a button. */
  click() {
    this.tone(660, 0.06, "square", 0.05);
  }

  /** Game over / victory jingle. */
  finale(win) {
    const notes = win ? [523, 659, 784, 1046, 1318] : [392, 330, 262, 196];
    notes.forEach((f, i) => this.tone(f, 0.3, "triangle", 0.11, i * 0.11));
  }
}
