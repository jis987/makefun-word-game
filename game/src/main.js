// Letterfall — boot, input and the frame loop.
//
// Wires the game, the renderer and the sound bank together, reads the
// keyboard and mouse, and runs the animation loop. It also exposes a
// small `window.__game` handle the screenshot script uses to set up
// scenes and to check the game is really running.
import { LetterfallGame, GAME_WIDTH, GAME_HEIGHT } from "./game.js";
import { Renderer } from "./render.js";
import { SoundBank } from "./audio.js";
import { seededRandom } from "./words.js";

const canvas = document.getElementById("game");
canvas.width = GAME_WIDTH;
canvas.height = GAME_HEIGHT;

const sound = new SoundBank();
const game = new LetterfallGame(sound);
const renderer = new Renderer(canvas);
const ctx = canvas.getContext("2d");

const keys = new Set();
let mouseX = GAME_WIDTH / 2;

function pointerToGameX(clientX) {
  const rect = canvas.getBoundingClientRect();
  return ((clientX - rect.left) / rect.width) * GAME_WIDTH;
}

canvas.addEventListener("mousemove", (e) => {
  mouseX = pointerToGameX(e.clientX);
  game.moveCatcher(mouseX);
});
canvas.addEventListener("mousedown", (e) => {
  sound.unlock();
  mouseX = pointerToGameX(e.clientX);
  game.moveCatcher(mouseX);
  if (game.state === "title" || game.state === "over") {
    sound.click();
    game.startGame();
  }
});
window.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === " ") {
    e.preventDefault();
  }
  if (e.repeat) return;
  keys.add(e.key);
  if (e.key === "Enter") {
    sound.unlock();
    if (game.state === "title" || game.state === "over") {
      sound.click();
      game.startGame();
    }
  }
  if (e.key === "p" || e.key === "P") {
    if (game.state === "playing") game.paused = !game.paused;
  }
  if (e.key === "m" || e.key === "M") {
    const muted = sound.toggleMute();
    game.popups.push({
      text: muted ? "Muted" : "Sound on",
      x: GAME_WIDTH / 2,
      y: 200,
      life: 1,
      color: "#f4f1ff",
      size: 24,
    });
  }
});
window.addEventListener("keyup", (e) => keys.delete(e.key));

/** Screenshot scenes: ?scene=title|play|combo|win&seed=7. */
function applyScene() {
  const params = new URLSearchParams(location.search);
  const scene = params.get("scene");
  if (!scene) return;
  const seed = Number(params.get("seed") || 7);
  const rand = seededRandom(seed);
  if (scene === "title") return; // the title screen is the default state
  if (scene === "play" || scene === "combo") {
    game.startGame(rand);
    // Fast-forward: let letters fall and catch a few by hand so the
    // word display is partly filled and the basket has a combo.
    const want = scene === "combo" ? 3 : 2;
    let steps = 0;
    while (game.filledCount < want && steps < 4000) {
      game.update(1 / 60);
      const need = game.nextLetter;
      const tile = game.letters.find((t) => t.kind === "need" && t.ch === need);
      if (tile) {
        game.moveCatcher(tile.x);
        tile.y = GAME_HEIGHT - 100;
        game.update(1 / 60);
      }
      steps++;
    }
    game.moveCatcher(GAME_WIDTH / 2);
    // A few tiles mid-air for the shot, and a visible combo on combo.
    for (let i = 0; i < 4; i++) game.spawnLetter();
    game.update(0.5);
  }
  if (scene === "win") {
    game.startGame(rand);
    game.score = 1840;
    game.wordsDone = 8;
    game.bestCombo = 6;
    game.endGame(true);
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (game.state === "playing" && !game.paused) {
    if (keys.has("ArrowLeft") || keys.has("a") || keys.has("A")) {
      game.nudgeCatcher(-1, dt);
    }
    if (keys.has("ArrowRight") || keys.has("d") || keys.has("D")) {
      game.nudgeCatcher(1, dt);
    }
    game.update(dt);
  } else if (game.state === "roundClear") {
    game.update(dt);
  } else {
    game.updateFx(dt);
  }
  renderer.draw(game, now);
  requestAnimationFrame(frame);
}

applyScene();
requestAnimationFrame(frame);

// A read-only handle for playtests and screenshots: the state the
// game is in, the score, and the hooks a script needs to drive it.
window.__game = {
  get state() {
    return game.state;
  },
  get score() {
    return game.score;
  },
  get hearts() {
    return game.hearts;
  },
  get round() {
    return game.round;
  },
  get combo() {
    return game.combo;
  },
  get filled() {
    return game.filledCount;
  },
  get word() {
    return game.current ? game.current.word : null;
  },
  get letters() {
    return game.letters.length;
  },
  get tiles() {
    return game.letters.map((t) => ({ ch: t.ch, kind: t.kind, x: t.x, y: t.y, vy: t.vy }));
  },
  get catcherX() {
    return game.catcherX;
  },
  game,
  start: () => game.startGame(),
  moveCatcher: (x) => game.moveCatcher(x),
  update: (dt) => game.update(dt),
  finishNow: () => {
    game.score = 1840;
    game.wordsDone = 8;
    game.bestCombo = 6;
    game.endGame(true);
  },
};
