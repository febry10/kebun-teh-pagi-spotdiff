# 🌿 Kebun Teh Pagi — Cari Bedanya

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/febry10/kebun-teh-pagi-spotdiff/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/febry10/kebun-teh-pagi-spotdiff/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

A spot-the-difference game set in an Indonesian tea garden, built for the
[make.fun bounty "Make the best spot the difference game"](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400).

## The game

Two near-identical pictures of a tea garden stand side by side — find every
hidden difference in the right panel before the clock runs out. Three scenes
with rising difficulty:

| Level | Scene | Differences | Time |
|-------|-------|-------------|------|
| 1 | Pagi di Kebun Teh — a bright morning harvest | 7 | 2:30 |
| 2 | Panen di Lereng — harvest day on a steep slope | 10 | 3:00 |
| 3 | Senja di Kebun — dusk, lanterns, fireflies and an owl | 12 | 3:30 |

- **Mouse:** click a difference in either panel to mark it with a gold ring.
- **Keyboard:** arrow keys move the crosshair, Space marks the spot,
  `H` asks for a hint, `R` restarts the level, `M` mutes.
- **Feel:** a chime and a burst of stars on every find, a shrinking timer
  bar that turns red under 30 seconds, limited hints that cost points,
  a wrong click costs 25 points.
- **Scoring:** +100 per find (plus a time bonus), level-clear time bonus,
  accuracy tracked to the win screen.

All art is drawn fresh in code (canvas, no image files), all sounds are
WebAudio oscillator phrases — no audio files, no network requests, no
libraries. The game is plain static files under `game/`.

## Play it

Serve `game/` with any static server and open `index.html`, for example:

```sh
cd game && python3 -m http.server 8080
# open http://localhost:8080
```

## Layout

```
game/
  index.html        the page
  style.css         stage layout
  src/
    main.js         state, frame loop, wiring
    scenes.js       the three tea-garden scenes and their differences
    differences.js  hit-testing, hints, scoring
    render.js       panels, HUD, markers, cards
    input.js        mouse + keyboard input
    audio.js        WebAudio sounds (oscillators only)
    draw.js         canvas drawing helpers
    shots.js        URL-param staging for screenshots
main.ts             hands the entry in (copies game/ + screenshots/, writes dossier.json)
vendor/
  makefun-game.ts   the kit's dossier library, unchanged
screenshots/        4 real renders of the game
```

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](./LICENSE).
