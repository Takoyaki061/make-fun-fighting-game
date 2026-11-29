[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Takoyaki061/make-fun-fighting-game/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Takoyaki061/make-fun-fighting-game/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[make.fun bounty: Make the best two-player fighting game](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)

# Lantern Clash — Ember vs Tide

An original two-player fighting game that runs offline in a desktop browser from static files. Open `game/index.html` and fight.

**The duel:** Ember, the fox of the last lantern, against Tide, the heron of the deep bridge — a best-of-3 duel on a floating lantern bridge over night water.

**How it plays**
- Two fighters on one screen, health bars, super meters, round timer, round pips.
- Light / heavy / special with distinct reach, startup and recovery; special launches a travelling wave and costs meter.
- Block (chip damage only), timed parry (block just as a hit lands — the attacker reels), dash, jump and air dive.
- Hit-stop, screen shake, hit sparks, KO slow-mo and a winner's pose.

**Controls**
- P1 Ember: A/D move, W jump, S block, F jab, G heavy, H ember wave, Left Shift dash.
- P2 Tide: ←/→ move, ↑ jump, ↓ block, `,` light, `.` heavy, `/` tide surge, Right Shift dash.
- Enter starts, R rematches, M mutes. All sound is synthesized in-browser; no files, no network.

**Layout**
- `game/index.html` + `game/style.css` — page and chrome.
- `game/src/main.js` — game loop and phase machine.
- `game/src/fighters.js` — fighter definitions and frame data.
- `game/src/combat.js` — attacks, blocking, parry, projectiles, rounds.
- `game/src/render.js` — stage, fighters, HUD and effects, all drawn on canvas.
- `game/src/input.js` — two-player keyboard with input buffering.
- `game/src/audio.js` — synthesized WebAudio sounds.
- `game/src/shots.js` — screenshot staging (`?shot=cover|clash|ko|title`).
- `main.ts` — the entry program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
