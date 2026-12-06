// Letterfall — the game itself: state, falling letters, catching, scoring.
//
// The twist: the word falls apart. Letters rain from the sky and the
// player catches them IN ORDER with a basket — the next letter the word
// needs is the only one that counts, every other letter costs a heart.
// Catching correct letters in a row builds a combo multiplier, and a
// rare golden star tile is worth a flat bonus. Eight rounds, three
// hearts, one clock per round.
import { pickWords } from "./words.js";

export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 800;
export const TOTAL_ROUNDS = 8;
export const ROUND_SECONDS = 60;
export const START_HEARTS = 5;

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** Fall speed (px/s) for a round, before each tile's own jitter. */
function fallSpeedFor(round) {
  return 95 + round * 16;
}

/** Seconds between spawns for a round. */
function spawnIntervalFor(round) {
  return Math.max(0.45, 0.95 - round * 0.06);
}

export class LetterfallGame {
  constructor(sound) {
    this.sound = sound;
    this.reset();
  }

  reset() {
    this.state = "title"; // title | playing | roundClear | over
    this.score = 0;
    this.hearts = START_HEARTS;
    this.combo = 0;
    this.bestCombo = 0;
    this.round = 1;
    this.wordsDone = 0;
    this.words = [];
    this.letters = [];
    this.popups = [];
    this.particles = [];
    this.catcherX = GAME_WIDTH / 2;
    this.catcherW = 132;
    this.spawnTimer = 0;
    this.roundTime = ROUND_SECONDS;
    this.roundClearTimer = 0;
    this.paused = false;
    this.best = 0;
    try {
      this.best = Number(localStorage.getItem("letterfall-best") || 0);
    } catch {
      this.best = 0;
    }
    this.current = null; // { word, category, hint, filled: boolean[] }
    this.shake = 0;
    this.flash = null; // { color, until }
  }

  get nextLetter() {
    if (!this.current) return null;
    const i = this.current.filled.indexOf(false);
    return i < 0 ? null : this.current.word[i];
  }

  get filledCount() {
    return this.current ? this.current.filled.filter(Boolean).length : 0;
  }

  startGame(rand = Math.random) {
    this.reset();
    this.words = pickWords(TOTAL_ROUNDS, rand);
    this.state = "playing";
    this.startRound(1);
  }

  startRound(n) {
    this.round = n;
    const entry = this.words[n - 1];
    this.current = {
      word: entry.word,
      category: entry.category,
      hint: entry.hint,
      filled: entry.word.split("").map(() => false),
    };
    this.letters = [];
    this.spawnTimer = 0.4;
    this.roundTime = ROUND_SECONDS;
    this.state = "playing";
  }

  /** Move the basket; x is a canvas coordinate, clamped to the field. */
  moveCatcher(x) {
    const half = this.catcherW / 2;
    this.catcherX = Math.max(half, Math.min(GAME_WIDTH - half, x));
  }

  nudgeCatcher(dir, dt) {
    this.moveCatcher(this.catcherX + dir * 640 * dt);
  }

  /** One frame of the game world. dt is seconds. */
  update(dt) {
    if (this.state === "roundClear") {
      this.roundClearTimer -= dt;
      this.updateFx(dt);
      if (this.roundClearTimer <= 0) {
        if (this.round >= TOTAL_ROUNDS) this.endGame(true);
        else this.startRound(this.round + 1);
      }
      return;
    }
    if (this.state !== "playing" || this.paused) return;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 3);

    this.roundTime -= dt;
    if (this.roundTime <= 0) {
      this.roundTime = 0;
      this.loseHeart("Time ran out!");
      return;
    }

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnLetter();
      this.spawnTimer = spawnIntervalFor(this.round) * (0.75 + Math.random() * 0.5);
    }

    const floorY = GAME_HEIGHT - 96;
    for (const tile of this.letters) {
      tile.y += tile.vy * dt;
      tile.wobble += dt * 3;
      tile.x += Math.sin(tile.wobble) * 12 * dt;
    }
    // Catch or miss each tile that reached the basket line. Stop the
    // sweep the moment a catch ends the round or the game, so a tile
    // behind it cannot be caught in the same frame.
    for (const tile of this.letters) {
      if (tile.y >= floorY - 10) {
        if (Math.abs(tile.x - this.catcherX) <= this.catcherW / 2) {
          this.catchTile(tile);
          if (this.state !== "playing") break;
        } else {
          tile.missed = true;
        }
      }
    }
    this.letters = this.letters.filter((t) => !t.missed && t.y < GAME_HEIGHT + 40);
    this.updateFx(dt);
  }

  updateFx(dt) {
    for (const p of this.popups) {
      p.y -= 46 * dt;
      p.life -= dt;
    }
    this.popups = this.popups.filter((p) => p.life > 0);
    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
      p.life -= dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
  }

  spawnLetter() {
    if (this.letters.length >= 7) return;
    const need = this.nextLetter;
    const needFalling = this.letters.some((t) => t.kind === "need");
    const roll = Math.random();
    let kind = "decoy";
    let ch = LETTERS[Math.floor(Math.random() * 26)];
    if (roll < 0.06) {
      kind = "gold";
      ch = "★";
    } else if (need && !needFalling && roll < 0.82) {
      kind = "need";
      ch = need;
    }
    // Decoys never pretend to be the needed letter.
    if (kind === "decoy" && ch === need) {
      ch = LETTERS[(LETTERS.indexOf(ch) + 7) % 26];
    }
    const speed = fallSpeedFor(this.round) * (0.85 + Math.random() * 0.35);
    this.letters.push({
      ch,
      kind,
      x: 40 + Math.random() * (GAME_WIDTH - 80),
      y: 140, // just below the HUD bar, so tiles never cover it
      vy: speed,
      wobble: Math.random() * Math.PI * 2,
      missed: false,
    });
  }

  catchTile(tile) {
    tile.missed = true;
    const cx = tile.x;
    const cy = GAME_HEIGHT - 96;
    if (tile.kind === "gold") {
      this.addScore(50, cx, cy, "+50 ★", "#ffd34d");
      this.burst(cx, cy, "#ffd34d", 14);
      this.sound.golden();
      return;
    }
    const need = this.nextLetter;
    if (tile.kind === "need" && tile.ch === need) {
      const idx = this.current.filled.indexOf(false);
      this.current.filled[idx] = true;
      this.combo += 1;
      this.bestCombo = Math.max(this.bestCombo, this.combo);
      const pts = 10 * this.combo;
      this.addScore(pts, cx, cy, `+${pts}`, "#7dff9e");
      this.burst(cx, cy, "#7dff9e", 10);
      this.sound.catchLetter(this.combo);
      if (this.nextLetter === null) {
        this.completeWord();
      }
    } else {
      this.combo = 0;
      this.loseHeart(`Wrong letter! Needed ${need}`);
    }
  }

  completeWord() {
    this.wordsDone += 1;
    const bonus = 50 + 5 * Math.ceil(this.roundTime);
    this.addScore(bonus, GAME_WIDTH / 2, 300, `WORD +${bonus}`, "#ffd34d");
    this.sound.wordDone();
    this.letters = [];
    this.state = "roundClear";
    this.roundClearTimer = 1.8;
  }

  loseHeart(reason) {
    this.hearts -= 1;
    this.combo = 0;
    this.shake = 1;
    this.flash = { color: "rgba(255,60,60,0.25)", until: Date.now() + 350 };
    this.sound.heartLost();
    this.popups.push({
      text: reason,
      x: GAME_WIDTH / 2,
      y: 340,
      life: 1.4,
      color: "#ff8a8a",
      size: 30,
    });
    if (this.hearts <= 0) {
      this.endGame(false);
    } else if (this.state === "playing" && this.roundTime <= 0) {
      // Timeout: move on, the word stays unfinished.
      this.state = "roundClear";
      this.roundClearTimer = 1.4;
      this.letters = [];
    }
  }

  endGame(won) {
    this.state = "over";
    this.won = won && this.wordsDone === TOTAL_ROUNDS;
    this.letters = [];
    const finalScore = this.score;
    if (finalScore > this.best) {
      this.best = finalScore;
      try {
        localStorage.setItem("letterfall-best", String(finalScore));
      } catch {
        // Private mode: the score just lives for this session.
      }
    }
    this.sound.finale(this.won);
  }

  addScore(pts, x, y, text, color) {
    this.score += pts;
    this.popups.push({ text, x, y, life: 1.1, color, size: 26 });
  }

  burst(x, y, color, n) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 90 + Math.random() * 160;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 60,
        life: 0.5 + Math.random() * 0.4,
        color,
        size: 3 + Math.random() * 4,
      });
    }
  }

  /** Grade shown on the end screen, from words finished and score. */
  grade() {
    if (this.wordsDone >= 8) return "S";
    if (this.wordsDone >= 6) return "A";
    if (this.wordsDone >= 4) return "B";
    if (this.wordsDone >= 2) return "C";
    return "D";
  }
}
