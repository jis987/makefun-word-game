# makefun-word-game

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/jis987/makefun-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/jis987/makefun-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Letterfall — catch the word before it hits the floor.** A complete original word game in static files: a word falls apart and its letters rain from the night sky. Move the basket with mouse or arrow keys and catch the letters **in order** — the glowing letter is next, any other letter costs a heart. Golden star tiles are worth +50, correct catches in a row build a combo multiplier, and each round's clock keeps the pressure on. Eight rounds, five hearts, one basket.

## Run it

```sh
node serve.ts
# then open http://localhost:8080 in desktop Chrome
```

Or serve `game/` with any static HTTP server and open `game/index.html`. No build step, no network requests, no install.

## Play

- **Mouse / ← →** — move the basket
- **Enter / click** — start, play again
- **P** — pause · **M** — mute

Each round shows a word as blanks, with its category and a hint. The next letter you need glows gold in the word display and on the tile itself. Catch it to fill the blank; catch the wrong letter and you lose a heart. Finish the word before the clock runs out for a time bonus. Sounds are synthesized live with WebAudio; all art is drawn on canvas.

## Layout

- `game/index.html` — the page (canvas + module script)
- `game/style.css` — page chrome around the canvas
- `game/src/main.js` — boot, input, frame loop, screenshot scenes
- `game/src/game.js` — game state: rounds, falling letters, catching, scoring
- `game/src/render.js` — everything drawn on the canvas
- `game/src/words.js` — the hand-written word bank (96 words, 8 categories)
- `game/src/audio.js` — synthesized sound effects (WebAudio, no audio files)
- `main.ts` — the hand-in program: copies game/ + screenshots/ and writes dossier.json
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

---

<sub>Entered on [make.fun](https://make.fun/?ref=coral-badger-64-9878&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
