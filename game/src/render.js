// Letterfall — everything the player sees, drawn on one canvas.
//
// The look: a night sky over a quiet field, glowing letter tiles
// raining down, a woven basket catching them, and a big readable
// word display at the top. Every screen (title, play, round-clear,
// game over) is drawn here so the screenshots carry the rules, the
// controls and the feedback at a glance.
import { GAME_WIDTH, GAME_HEIGHT, TOTAL_ROUNDS } from "./game.js";

const SKY_TOP = "#141b3d";
const SKY_BOTTOM = "#3d2a5e";
const GOLD = "#ffd34d";
const GREEN = "#7dff9e";
const RED = "#ff6b6b";
const INK = "#f4f1ff";

/** A tiny rounded-rectangle helper (no Path2D roundRect dependency). */
function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function star(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.stars = [];
    for (let i = 0; i < 90; i++) {
      this.stars.push({
        x: Math.random() * GAME_WIDTH,
        y: Math.random() * 520,
        r: 0.6 + Math.random() * 1.6,
        tw: Math.random() * Math.PI * 2,
      });
    }
  }

  draw(game, time) {
    const ctx = this.ctx;
    ctx.save();
    if (game.shake > 0) {
      ctx.translate((Math.random() - 0.5) * 10 * game.shake, (Math.random() - 0.5) * 8 * game.shake);
    }
    this.drawSky(ctx, time);
    if (game.state === "title") this.drawTitle(ctx, game);
    else if (game.state === "over") this.drawGameOver(ctx, game);
    else {
      this.drawHud(ctx, game);
      this.drawTiles(ctx, game, time);
      this.drawCatcher(ctx, game);
      this.drawFx(ctx, game);
      if (game.state === "roundClear") this.drawRoundClear(ctx, game);
      if (game.paused) this.drawPaused(ctx);
    }
    if (game.flash && Date.now() < game.flash.until) {
      ctx.fillStyle = game.flash.color;
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    }
    ctx.restore();
  }

  drawSky(ctx, time) {
    const g = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
    g.addColorStop(0, SKY_TOP);
    g.addColorStop(0.65, SKY_BOTTOM);
    g.addColorStop(1, "#1d3a2a");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    // Twinkling stars.
    for (const s of this.stars) {
      const a = 0.35 + 0.35 * Math.sin(time / 700 + s.tw);
      ctx.globalAlpha = a;
      star(ctx, s.x, s.y, s.r, "#ffffff");
    }
    ctx.globalAlpha = 1;
    // A sleepy moon, kept below the HUD bar so it never crowds the score.
    ctx.fillStyle = "#ffeec2";
    ctx.beginPath();
    ctx.arc(1150, 215, 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f2dd9e";
    ctx.beginPath();
    ctx.arc(1137, 206, 8, 0, Math.PI * 2);
    ctx.arc(1162, 224, 6, 0, Math.PI * 2);
    ctx.fill();
    // The field the basket stands on.
    ctx.fillStyle = "#22402c";
    ctx.fillRect(0, GAME_HEIGHT - 60, GAME_WIDTH, 60);
    ctx.fillStyle = "#2c5238";
    ctx.fillRect(0, GAME_HEIGHT - 60, GAME_WIDTH, 6);
  }

  drawTitle(ctx, game) {
    ctx.textAlign = "center";
    ctx.fillStyle = INK;
    ctx.font = "900 92px Georgia, serif";
    ctx.shadowColor = "rgba(255,211,77,0.55)";
    ctx.shadowBlur = 34;
    ctx.fillText("LETTERFALL", GAME_WIDTH / 2, 168);
    ctx.shadowBlur = 0;
    ctx.font = "italic 30px Georgia, serif";
    ctx.fillStyle = GOLD;
    ctx.fillText("Catch the word before it hits the floor.", GAME_WIDTH / 2, 216);

    // The how-to-play panel: rules, controls and the twist, on screen.
    const px = 300;
    const py = 256;
    const pw = 680;
    const ph = 330;
    ctx.fillStyle = "rgba(10,14,34,0.72)";
    rrect(ctx, px, py, pw, ph, 18);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,211,77,0.7)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.textAlign = "left";
    ctx.fillStyle = INK;
    ctx.font = "bold 26px Georgia, serif";
    ctx.fillText("HOW TO PLAY", px + 30, py + 44);
    ctx.font = "22px Georgia, serif";
    const lines = [
      "A word is falling apart — its letters rain from the sky.",
      "Move the basket with your mouse or the ← → keys.",
      "Catch the letters IN ORDER: the glowing letter is next.",
      "Any other letter costs a heart. Catch ★ stars for +50.",
      "Finish the word before the clock runs out. 8 rounds, 5 hearts.",
      "Correct catches in a row build a combo — up to ×8 points.",
    ];
    lines.forEach((line, i) => {
      ctx.fillStyle = i === 2 ? GOLD : INK;
      ctx.fillText("•  " + line, px + 30, py + 84 + i * 34);
    });
    ctx.textAlign = "center";
    ctx.font = "bold 28px Georgia, serif";
    ctx.fillStyle = GOLD;
    const pulse = 0.75 + 0.25 * Math.sin(Date.now() / 400);
    ctx.globalAlpha = pulse;
    ctx.fillText("Click or press ENTER to play", GAME_WIDTH / 2, 648);
    ctx.globalAlpha = 1;
    ctx.font = "20px Georgia, serif";
    ctx.fillStyle = "rgba(244,241,255,0.75)";
    ctx.fillText("P pause  ·  M mute  ·  Best score: " + game.best, GAME_WIDTH / 2, 690);
  }

  drawHud(ctx, game) {
    const cur = game.current;
    // Top bar.
    ctx.fillStyle = "rgba(10,14,34,0.66)";
    ctx.fillRect(0, 0, GAME_WIDTH, 128);
    ctx.textAlign = "left";
    ctx.fillStyle = INK;
    ctx.font = "bold 24px Georgia, serif";
    ctx.fillText(`ROUND ${game.round} / ${TOTAL_ROUNDS}`, 28, 40);
    ctx.font = "20px Georgia, serif";
    ctx.fillStyle = "rgba(244,241,255,0.8)";
    ctx.fillText(`${cur.category}  ·  ${cur.hint}`, 28, 72);
    // The word, as blanks with the next letter glowing.
    const letters = cur.word.split("");
    const tileW = 52;
    const gap = 10;
    const totalW = letters.length * tileW + (letters.length - 1) * gap;
    let x = (GAME_WIDTH - totalW) / 2;
    const y = 22;
    letters.forEach((ch, i) => {
      const isNext = !cur.filled[i] && game.nextLetter === ch && cur.filled.indexOf(false) === i;
      ctx.fillStyle = cur.filled[i] ? "rgba(125,255,158,0.9)" : "rgba(255,255,255,0.10)";
      rrect(ctx, x, y, tileW, 62, 10);
      ctx.fill();
      ctx.lineWidth = isNext ? 3 : 1.5;
      ctx.strokeStyle = isNext ? GOLD : "rgba(255,255,255,0.45)";
      ctx.stroke();
      if (cur.filled[i]) {
        ctx.fillStyle = "#0a1f12";
        ctx.font = "bold 36px Georgia, serif";
        ctx.textAlign = "center";
        ctx.fillText(ch, x + tileW / 2, y + 45);
      } else if (isNext) {
        ctx.fillStyle = GOLD;
        ctx.font = "bold 30px Georgia, serif";
        ctx.textAlign = "center";
        ctx.globalAlpha = 0.65 + 0.35 * Math.sin(Date.now() / 250);
        ctx.fillText(ch, x + tileW / 2, y + 43);
        ctx.globalAlpha = 1;
      }
      x += tileW + gap;
    });
    // Score and hearts, right side.
    ctx.textAlign = "right";
    ctx.fillStyle = INK;
    ctx.font = "bold 30px Georgia, serif";
    ctx.fillText(`SCORE ${game.score}`, GAME_WIDTH - 28, 42);
    ctx.font = "26px Georgia, serif";
    let hearts = "";
    for (let i = 0; i < 5; i++) hearts += i < game.hearts ? "♥ " : "♡ ";
    ctx.fillStyle = game.hearts === 1 ? RED : "#ff8fa3";
    ctx.fillText(hearts.trim(), GAME_WIDTH - 28, 78);
    if (game.combo >= 2) {
      ctx.fillStyle = GOLD;
      ctx.font = "bold 24px Georgia, serif";
      ctx.fillText(`COMBO ×${game.combo}`, GAME_WIDTH - 28, 112);
    }
    // Round clock.
    const frac = Math.max(0, game.roundTime / 60);
    ctx.fillStyle = "rgba(255,255,255,0.15)";
    rrect(ctx, 28, 100, 320, 12, 6);
    ctx.fill();
    ctx.fillStyle = frac > 0.3 ? "#7dd8ff" : RED;
    rrect(ctx, 28, 100, 320 * frac, 12, 6);
    ctx.fill();
    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(244,241,255,0.85)";
    ctx.font = "18px Georgia, serif";
    ctx.fillText(`${Math.ceil(game.roundTime)}s`, 356, 112);
  }

  drawTiles(ctx, game, time) {
    for (const tile of game.letters) {
      const bob = Math.sin(tile.wobble) * 2;
      const x = tile.x;
      const y = tile.y + bob;
      const size = 46;
      const isNeed = tile.kind === "need";
      const isGold = tile.kind === "gold";
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.sin(tile.wobble * 0.7) * 0.08);
      ctx.fillStyle = isGold ? "#3a2c00" : isNeed ? "#1d3a1f" : "#232a4a";
      rrect(ctx, -size / 2, -size / 2, size, size, 10);
      ctx.fill();
      ctx.lineWidth = isNeed ? 3 : 2;
      ctx.strokeStyle = isGold ? GOLD : isNeed ? GREEN : "rgba(244,241,255,0.5)";
      ctx.stroke();
      ctx.fillStyle = isGold ? GOLD : isNeed ? GREEN : INK;
      ctx.font = isGold ? "bold 30px Georgia, serif" : "bold 30px Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(tile.ch, 0, 2);
      ctx.restore();
    }
    ctx.textBaseline = "alphabetic";
  }

  drawCatcher(ctx, game) {
    const x = game.catcherX;
    const y = GAME_HEIGHT - 96;
    const w = game.catcherW;
    // A woven basket: rim, body, weave lines, handles.
    ctx.fillStyle = "#8a5a2b";
    rrect(ctx, x - w / 2, y - 6, w, 16, 8);
    ctx.fill();
    ctx.fillStyle = "#a9743c";
    ctx.beginPath();
    ctx.moveTo(x - w / 2 + 8, y + 8);
    ctx.lineTo(x + w / 2 - 8, y + 8);
    ctx.lineTo(x + w / 2 - 22, y + 44);
    ctx.lineTo(x - w / 2 + 22, y + 44);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(60,32,8,0.6)";
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(x + i * 26, y + 10);
      ctx.lineTo(x + i * 22, y + 42);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(x - w / 2 + 4, y + 24);
    ctx.lineTo(x + w / 2 - 4, y + 24);
    ctx.stroke();
    // The next letter the basket is waiting for.
    const need = game.nextLetter;
    if (need && game.state === "playing") {
      ctx.fillStyle = GOLD;
      ctx.font = "bold 20px Georgia, serif";
      ctx.textAlign = "center";
      ctx.globalAlpha = 0.8 + 0.2 * Math.sin(Date.now() / 300);
      ctx.fillText(`next: ${need}`, x, y - 16);
      ctx.globalAlpha = 1;
    }
  }

  drawFx(ctx, game) {
    for (const p of game.particles) {
      ctx.globalAlpha = Math.max(0, p.life * 2);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = "center";
    for (const p of game.popups) {
      ctx.globalAlpha = Math.min(1, p.life);
      ctx.fillStyle = p.color;
      ctx.font = `bold ${p.size}px Georgia, serif`;
      ctx.fillText(p.text, p.x, p.y);
    }
    ctx.globalAlpha = 1;
  }

  drawRoundClear(ctx, game) {
    const finished = game.nextLetter === null;
    ctx.fillStyle = "rgba(10,14,34,0.55)";
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    ctx.textAlign = "center";
    ctx.fillStyle = finished ? GREEN : INK;
    ctx.font = "900 64px Georgia, serif";
    ctx.fillText(
      finished ? `“${game.current.word}” — CAUGHT!` : "Time's up!",
      GAME_WIDTH / 2,
      360,
    );
    ctx.fillStyle = INK;
    ctx.font = "28px Georgia, serif";
    ctx.fillText(
      finished
        ? `${game.current.hint}  ·  Score ${game.score}`
        : `The word was “${game.current.word}” — ${game.current.hint}`,
      GAME_WIDTH / 2,
      414,
    );
  }

  drawPaused(ctx) {
    ctx.fillStyle = "rgba(10,14,34,0.6)";
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    ctx.textAlign = "center";
    ctx.fillStyle = INK;
    ctx.font = "900 56px Georgia, serif";
    ctx.fillText("PAUSED", GAME_WIDTH / 2, 380);
    ctx.font = "24px Georgia, serif";
    ctx.fillText("Press P to keep playing", GAME_WIDTH / 2, 430);
  }

  drawGameOver(ctx, game) {
    ctx.textAlign = "center";
    const title = game.won ? "YOU CAUGHT THEM ALL!" : "GAME OVER";
    ctx.fillStyle = game.won ? GOLD : INK;
    ctx.font = "900 72px Georgia, serif";
    ctx.shadowColor = "rgba(255,211,77,0.4)";
    ctx.shadowBlur = 26;
    ctx.fillText(title, GAME_WIDTH / 2, 190);
    ctx.shadowBlur = 0;
    ctx.fillStyle = INK;
    ctx.font = "bold 44px Georgia, serif";
    ctx.fillText(`FINAL SCORE  ${game.score}`, GAME_WIDTH / 2, 280);
    ctx.font = "30px Georgia, serif";
    ctx.fillText(
      `Words caught: ${game.wordsDone} / ${TOTAL_ROUNDS}    Best combo: ×${game.bestCombo}`,
      GAME_WIDTH / 2,
      336,
    );
    // Grade badge.
    const grade = game.grade();
    ctx.fillStyle = "rgba(10,14,34,0.72)";
    ctx.beginPath();
    ctx.arc(GAME_WIDTH / 2, 452, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = GOLD;
    ctx.font = "900 64px Georgia, serif";
    ctx.fillText(grade, GAME_WIDTH / 2, 474);
    ctx.font = "22px Georgia, serif";
    ctx.fillStyle = "rgba(244,241,255,0.85)";
    const verdict =
      grade === "S"
        ? "A flawless fall — every word caught!"
        : grade === "A"
          ? "A fine catch — nearly every word!"
          : grade === "B"
            ? "Solid hands — half the words caught."
            : "The letters slipped away — try again!";
    ctx.fillText(verdict, GAME_WIDTH / 2, 556);
    ctx.font = "bold 26px Georgia, serif";
    ctx.fillStyle = GOLD;
    const pulse = 0.75 + 0.25 * Math.sin(Date.now() / 400);
    ctx.globalAlpha = pulse;
    ctx.fillText("Click or press ENTER to play again", GAME_WIDTH / 2, 640);
    ctx.globalAlpha = 1;
    ctx.font = "20px Georgia, serif";
    ctx.fillStyle = "rgba(244,241,255,0.75)";
    ctx.fillText(`Best score: ${game.best}`, GAME_WIDTH / 2, 682);
  }
}
