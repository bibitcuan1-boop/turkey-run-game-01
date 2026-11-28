# Gobble's Great Escape — a turkey escape game

[![turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/bibitcuan1-boop/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/bibitcuan1-boop/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

Thanksgiving is coming. The farmer has the oven hot and the carving knife
out. You are Gobble, one plump turkey with 1000 metres of farmyard, barn
and kitchen between you and the safety of the woods. Run, jump, dash and
hide — and don't get caught.

## How to play

Serve `game/` from any static server and open `game/index.html` in desktop
Chrome. No network, no build step, no installs.

| Key / mouse | What it does |
| --- | --- |
| `Space`, `↑`, `W`, or click | Jump (release early for a short hop) |
| `Shift`, `→`, or `D` | Dash — a burst of speed that ducks under falling knives |
| `↓` or `S` (hold, near a haystack) | Hide in the hay — the farmer loses your trail |
| `P` or `Esc` | Pause |
| `M` | Mute the synthesised sounds |
| `Enter` | Start / run again |

## The run

- **Three stages** — the Farmyard (0–300m, fences and falling knives),
  the Barn (300–650m, haystacks to hide in), the Kitchen (650–1000m,
  glowing ovens and faster knives). The farmer gets more aggressive in
  every stage.
- **The farmer chases you.** Every stumble lets him close in; clean
  running pulls away; vanishing into a haystack makes him stop and search.
  If the gap closes to zero, you're caught.
- **Corn is points** — 10 a cob, 50 for gold corn. The distance itself
  scores too. Reach the forest gate at 1000m and you escape (+250).
- **Three lives.** A knife, an oven or a fence costs one and a stumble.
  Lose all three and the farmer has his dinner.

## Structure

- `game/index.html` — the page; loads the scripts in order.
- `game/src/config.js` — all tuning: speeds, stages, spawn rates.
- `game/src/audio.js` — WebAudio synth sounds (gobbles, dings, stings).
- `game/src/art.js` — every sprite drawn in canvas paths.
- `game/src/turkey.js` — the player: run, jump, dash, hide, stumble.
- `game/src/farmer.js` — the chase AI: gain, fall back, search, catch.
- `game/src/world.js` — scrolling, spawning, stages, collisions.
- `game/src/hud.js` — HUD, title screen, pause card, end screens.
- `game/src/main.js` — the loop, input, state machine.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `screenshots/` — renders of the game taken in a browser (cover first).

## Test hooks

For screenshots and self-testing only: `?scene=title|play|kitchen|caught|escaped`
opens the game in that scene, `?warp=<metres>` starts a run part-way along,
and `?autotest=1` plays the game by itself and reports the run.
