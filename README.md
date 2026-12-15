# 🗺️ Twin Atlas — 36 Worlds · 540 Differences · 88 Objects · 108 Stars · 12 Achievements

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/huy818784-cloud/twin-atlas-36/rank.svg)](https://make.fun)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/huy818784-cloud/twin-atlas-36/reward.svg)](https://make.fun)

**36 procedurally drawn worlds. 15 differences in every twin scene — 540 in total.
88 hand-drawn vector object kinds. 108 stars. 12 achievements. 4 chapters.
10 difference tricks in every single world. Blitz lightning rounds, a Daily
Challenge, combo FEVER scoring, hints, a magnifier, full keyboard play and
synthesized sound — in one fully offline page with zero dependencies.**

## The atlas

- **4 chapters × 9 worlds = 36 worlds** — Verdant Realms 🌲, Salt & Sky ⛵,
  Ember Kingdoms 🏰, Starlight Atlas ✨. Every world has its own name, palette,
  sky, landmark silhouette, terrain (hills, river, beach, dunes, snow, town…),
  celestial body and ambient particles (pollen, embers, fireflies, snow…).
- **15 differences per world, 540 total**, and **all 10 trick types appear in
  every world**: vanished object, extra object, colour swap, size change,
  flipped/rotated, moved object, pattern change (plain/stripes/dots), count
  change, symbol change, and glow-and-shadow change. Differences are big and
  fair — never pixel-hunting.
- **88 object kinds** drawn as canvas vector art — animals, buildings, vehicles,
  food, plants, sea life, celestial bodies and everyday objects — each with
  palette and pattern variants, layered into scenes with gradient skies, cloud
  bands, bird flocks, distant landmarks, terrain, shadows, drifting particles
  and a vignette. Ambient animation is phase-locked between the twins, so motion
  never creates a false difference.

## Systems

- **World map** with chapter tabs, lock/unlock progression and per-world stars —
  **108 stars** (3 per world, by mistakes, hints and speed).
- **12 achievements** with unlock toasts and an achievements panel.
- **🌩️ Blitz mode** — timed lightning chain across random worlds; each round
  adds differences and cuts the clock. Score carries over, best score saved.
- **📅 Daily Challenge** — date-seeded world and differences; the same hunt for
  everyone on the same day.
- **Combo + FEVER** — chain finds to build a combo; at ×5, FEVER doubles all
  scoring for 20 seconds. Mistakes cost time and reset the combo.
- **3 difficulty tiers** — Cozy ☕ / Classic 🎯 / Expert 🦅 — changing time,
  hint count, click radius and mistake penalty.
- **Hints** (pulse a region), **magnifier loupe** (×1.9, follows the pointer),
  pause, restart, synthesized WebAudio effects with mute, and progress saved
  to localStorage (guarded — the game runs fine without storage).
- **Deterministic seeded generation** — same world + seed, same scene and
  differences, every time.

## How to play

Click or tap either panel where the twins differ. Found differences get a green
ring and check on **both** panels; the big counter shows how many are left.
Find all 15 before the clock runs out.

| Input | Action |
| --- | --- |
| Mouse / touch | Mark a difference on either panel |
| `H` | Hint — pulse a region |
| `M` | Magnifier loupe on/off |
| `P` / `Esc` | Pause |
| Arrows / `WASD` | Move the keyboard cursor |
| `Tab` | Switch cursor between panels |
| `Enter` / `Space` | Mark at the keyboard cursor |

## Run it

```sh
node serve.ts          # then open http://localhost:8080
```

Or open `game/index.html` through any static file server. No build step, no
network, no external assets — everything under `game/` is self-contained.

## Verify it

```sh
node game/src/autotest.js   # multi-seed spec check: 36 worlds, 540 differences,
                            # 10 tricks/world, 88 kinds, hit-testing, determinism
```

The same self-test runs in the browser at `game/index.html?autotest=1`.
Screenshot states are reproducible via `?shot=cover|play|map|blitz`
(see `shots.json`).

## Hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node standard library only) copies `game/` and `screenshots/` to the
output directory and writes `dossier.json` via `buildDossier` from
`vendor/makefun-game.ts`.

## Source layout

| File | Job |
| --- | --- |
| `game/src/catalog.js` | 36 worlds, 4 chapters, 88 object kinds, 12 achievements, difficulties |
| `game/src/differences.js` | Seeded scene generation and the 10 difference tricks |
| `game/src/object-art.js` | Vector art for all 88 object kinds |
| `game/src/scene-render.js` | Layered twin-panel rendering (sky, terrain, ambient life) |
| `game/src/main.js` | Game state, screens, HUD, modes, input |
| `game/src/ui.js` | Canvas UI primitives — buttons, pills, stars |
| `game/src/audio.js` | Synthesized WebAudio sound effects |
| `game/src/rng.js` | Deterministic seeded PRNG |
| `game/src/autotest.js` | Built-in multi-seed self-test (Node + browser) |

## License

MIT — see `LICENSE`.
