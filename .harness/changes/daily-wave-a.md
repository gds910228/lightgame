# Daily Wave A — second-batch daily challenges

## Scope

Modified only the existing `cratecraft-workshop`, `marble-relay-workshop`, and `pinlight-workshop` source games, plus this change record. No app files, other games, game lists, synchronization output, or commits were created.

Each game gained `js/daily.js`, title/in-game Chinese daily UI, a seven-day UTC calendar, consecutive streaks, separate daily bests, `?daily=YYYY-MM-DD`, and `G.daily` APIs. Existing official catalogues, gameplay, solvers/simulators/reference inputs, share codecs, and `metadata.levelThumbnails` remain intact.

## Algorithms and safety

- All three pure Node-importable modules strictly validate real `YYYY-MM-DD` UTC dates, derive a stable namespaced FNV-1a uint32 seed, and use an explicit deterministic uint32 PRNG without `Math.random`.
- Cratecraft selects one of 24 official levels, optionally reverses every row horizontally, applies a 1/1.25/1.5 score multiplier, an attainable Par `0/+1/+2` modifier, and a visual theme. The actual daily grid goes through the production push-BFS solver and reducer. Par targets are never below the official solver minimum. Ordinary bests/completions are separate.
- Marble Relay selects one of 20 official machines and applies only display score multipliers, non-gating time targets, and visual themes. Level/settings/components/required events and the `Machine` simulation are unchanged.
- Pinlight selects one of 20 official tables and applies only display score multipliers, non-gating time targets, and visual themes. Table physics and stored reference inputs are unchanged; the daily reference demo still drives genuine `Pinball` physics.
- Storage keys are `cfw.daily`/`cfw.dailyBest`, `mrw.daily`/`mrw.dailyBest`, and `plw.daily`/`plw.dailyBest`. Only the selected official's real won/complete path writes a date. No-play and failure paths do not mark completion. UTC streaks anchor today, or yesterday when today is unfinished, and handle leap days/gaps.

## Browser evidence

Main runner: `.scratch/workshop/runtest.mjs`, two fresh rounds per game on separate ports.

| Game | Final port | Round 1 | Round 2 | Official per-level assertions | Boot/console errors | External requests |
|---|---:|---:|---:|---:|---:|---:|
| cratecraft-workshop | 9411 | 95/95 | 95/95 | 24/24 retained | 0 / 0 | 0 |
| marble-relay-workshop | 9421 | 90/90 | 90/90 | 20/20 retained | 0 / 0 | 0 |
| pinlight-workshop | 9431 | 94/94 | 94/94 | 20/20 retained | 0 / 0 | 0 |

First integration rounds also passed on ports 9101 (95/95), 9201 (90/90), and 9301 (94/94). Final JSON/PNG evidence is in each game's `.scratch/autotest/<game>/round-1.*` and `round-2.*` files. Suites restore all original localStorage values and end on the title screen; existing noAuto, mute, MessageChannel, share, and network assertions remain.

Each suite added exactly five assertions: `daily-seed-pure`, `daily-double-date`, `daily-start-variant`, `daily-calendar-streak`, and `daily-genuine-completion`. Cratecraft's start assertion additionally enumerates every official level against all three Par deltas across 40 dates and checks each target against the runtime solver minimum.

## Node/static evidence

- All target `js/*.js` pass `node --check`; daily modules import directly in Node.
- Explicit dates `2024-02-29`, `2026-12-04`, `2026-12-05`, and `2031-05-17` were exercised. Cratecraft daily grids were actually solver/replay verified; Marble and Pinlight selected official simulations/reference samples were genuine wins with required events.
- Metadata descriptions alone were edited to mention daily mode; thumbnail arrays were not edited.
- UTF-8 without BOM; no external assets or services added.

## Limitations

- Marble/Pinlight daily time targets are informational challenge goals, not alternate fail deadlines; this is intentional to preserve official completion physics.
- Daily score multipliers affect daily presentation/reports/bests, not base collision/reducer scoring or official best records.
- Browser evidence is headless Chromium. Safari, Firefox, physical mobile devices, speakers, and real clipboard/share permission prompts were not tested.
