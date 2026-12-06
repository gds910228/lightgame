# Daily Wave B — Penta Patch Workshop + Numa Grid Workshop

## Scope

Modified only the existing `penta-patch-workshop` and `numa-grid-workshop` source games, plus this change record. No app files, other games, game lists, synchronization output, external assets/services, or commits were created. Existing official catalogues, gameplay tests, editor/share paths, and metadata `levelThumbnails` remain intact.

Both games gained a pure `js/daily.js`, a visible Chinese title daily card, real daily play and separate daily bests, a seven-day UTC completion calendar and consecutive streak, `?daily=YYYY-MM-DD`, and `G.daily` seed/variant/start/state/reload/calendar APIs.

## Algorithms and safety

- Both modules strictly validate real UTC `YYYY-MM-DD` dates, derive a stable namespaced FNV-1a uint32 seed, and use an explicit deterministic uint32 PRNG without `Math.random`. Same-date variants are deeply stable; explicit pairs `2026-12-04` / `2026-12-05` differ in seed and actual puzzle.
- **Penta Patch:** selects one of 24 official puzzles and chooses official orientation or horizontal mask reflection. Pieces, dimensions, uniqueness and solver limits remain valid. Daily `solution` is always `null`, so no unmirrored authored placement is reused; real hints and demonstrations call the production `solvePuzzle/solveCurrent` on the actual daily board. Only target time, display/report/daily-best score multiplier, and CSS theme otherwise vary. All 24 official × official/mirror combinations (48/48) were exactly covered and exhaustively solved unique.
- **Numa Grid:** selects one of 100 official puzzles and derives a non-identity digit permutation. The same bijection relabels both givens and solution; zeros, size, variant, blocks, regions and clue positions remain unchanged. Current hints run the production `solveGrid` on the actual relabeled grid. Only target time, display/report/daily-best score multiplier, and CSS theme otherwise vary. All 100 relabeled variants were exhaustively solved unique with matching solutions.
- Storage keys are `ppw.daily` / `ppw.dailyBest` and `ngw.daily` / `ngw.dailyBest`. Only the genuine complete path for the actual selected daily writes a date or best. Penta dead ends and Numa mistake-limit failures do not mark completion; unplayed sessions do not either. Official best/completed records remain separate and unchanged.
- UTC streaks anchor today, or yesterday while today is unfinished, and handle leap days and gaps. Restart preserves the active daily; title/editor exit it. Tests restore every original localStorage value and end on the title screen.

## Final browser evidence

Main runner: `.scratch/workshop/runtest.mjs`, two fresh final rounds per game on separate ports.

| Game | Final port | Round 1 | Round 2 | Official per-level assertions | Boot/console errors | External requests |
|---|---:|---:|---:|---:|---:|---:|
| penta-patch-workshop | 9491 | 90/90 | 90/90 | 24/24 retained | 0 / 0 | 0 |
| numa-grid-workshop | 9501 | 170/170 | 170/170 | 100/100 retained | 0 / 0 | 0 |

First integration rounds also passed on ports 9441 (Penta 90/90) and 9471 (Numa 170/170). Final JSON/PNG evidence is in `.scratch/autotest/penta-patch-workshop/round-{1,2}.*` and `.scratch/autotest/numa-grid-workshop/round-{1,2}.*`.

Each suite retained every original assertion and added exactly five: `daily-seed-pure`, `daily-double-date`, `daily-start-variant`, `daily-calendar-streak`, and `daily-genuine-completion`. Existing noAuto, mute, MessageChannel, input simulation, share/editor, storage-prefix/network and final-title assertions remain. Penta therefore went from 85 to exactly 90; Numa from 165 to exactly 170.

Direct query startup was also exercised on port 9481: Penta `?daily=2031-05-17` loaded mirrored `pentapatch-07`, seed `1be5e817`; Numa `?daily=2026-12-05` loaded `ngw-032`, seed `2bc9baf7`. Both had zero boot/console/external errors. Desktop and 390×844 title cards/calendars were visually inspected.

## Node/static evidence

- All target `js/*.js` and `verify.mjs` files pass `node --check`; both daily modules import directly in Node.
- `verify.mjs` retains the original official checks and now also proves Penta 48/48 daily combinations and Numa 100/100 relabeled dailies exhaustively unique. Original official results remain 24/24 and 100/100, with Numa maximum official search still 562 nodes.
- Explicit invalid dates rejected include `2023-02-29`, `2024-02-30`, `2024-04-31`, non-zero-padded dates, slashes, surrounding whitespace, timestamps and empty text. Leap-day calendar/streak arithmetic passed.
- Metadata English descriptions alone were edited. Penta `levelThumbnails` remains exactly 24 with JSON SHA-256 `78c3a1533659ccb7fbfc1451b7a28aed95d61b3844b30fe8025f3ad79c75abaf`; Numa remains exactly 100 with `7a3f76909f3cbeefb6a897613c51cf725c162ddc6d06d897ef12f456f817efda`.
- Files are UTF-8 without BOM. No external requests or assets were added.

## Limitations

- Daily time targets are informational/existing star or time-bonus goals, not new failure deadlines. Daily score multipliers affect presentation, reports and daily bests, not the underlying placement/constraint rules or official best records.
- Penta intentionally clears the daily authored solution and computes real hints/demos instead of transforming authored placements. Numa relabeling can change solver value-order node counts; official node metadata is not rewritten, and uniqueness is re-proven independently.
- Browser evidence is headless Chromium with mobile viewport emulation. Safari, Firefox, physical mobile devices, speakers, and real clipboard/share permission prompts were not tested.
