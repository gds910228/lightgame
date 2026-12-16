# Recommendation Rules (DESIGN.md)

Module: M6 `recommendation-engine`（/recommend）
Last updated: 2026-12-11

This document is the single source of truth for the "For You" weighted rule
engine in `packages/app/src/services/recommendationEngine.ts`. The page shows
the same rules in a human-readable "How these picks are built" panel.

## 1. Inputs (all local)

| Input | Source |
|---|---|
| Catalog | `public/games.json` via `getAllGames()` |
| Play history | `lightgame-progress` (`playCount`, `lastPlayedAt`, `highScore`) |
| Favorites | `favs.lists` union (`FavoritesContext.favorites`) |
| Ratings / reviews | `rate.reviews` |
| Dismissals | `recm.dismissed` |

No network request is made. The result is recomputed synchronously whenever
one of these inputs changes.

## 2. Affinity construction

For each played catalog game:

```text
playWeight = 0.4 + min(playCount, 20) * 0.35 + (lastPlayedAt < 7 days ? 0.6 : 0)
category affinity += playWeight
tag affinity      += playWeight * 0.6
```

For each favorited game: `category += 1.5`, `tag += 1.0`.

For each review:

- 4–5★: `category += (rating - 3) * 1.2`, `tag += (rating - 3) * 0.7`
  (5★ → +2.4 category, +1.68 tag).
- 1–2★: `category -= 1.0`, `tag -= 0.5`.

Only positive affinity is exposed as UI signals; a history containing only
low ratings still counts as "cold start".

## 3. Per-game score

| Rule | Points | Human reason (example) |
|---|---:|---|
| Category affinity | `min(9, bestCategoryWeight * 1.1)` | “Because you play Puzzle games” |
| Tag affinity | `min(7, bestTagWeight * 0.8)` | “Matches your #sokoban interest” |
| Saved in favorites | +2 | “Saved in your favorites” |
| You rated it 4–5★ | +3 | “You rated it 5★” |
| Already played | −2 | (shown in breakdown only) |
| Replay nudge, played ≤7 days ago | +1 | “Pick up where you left off” |
| Replay nudge, played >7 days ago | +2 | “It's been a while since you played this” |
| Never played | +2 | “New to you” |
| Variety balance | `0.0–0.6` deterministic hash | (breakdown only) |

Requested weight caps prevent one very heavily played category from
monopolizing the list.

## 4. Cold start

When there is no positive affinity and no favorites:

```text
score = min(6, catalogCount(firstCategory) * 0.2) + variety
reason = "Popular in {firstCategory}" (or "A fresh pick from the catalog")
```

The page shows a “Cold start” notice and still returns `limit` picks. This
means a first-time visitor always sees a useful list.

## 5. Exclusions and ordering

- Skip every game in `recm.dismissed`.
- Skip games whose latest local rating is 1 or 2 stars.
- Skip nothing else; the rest are ranked.
- Sort by score descending, then title A–Z for stable ties.
- Keep at most 3 reasons per card; every card gets at least one reason.
- Default limit 8, clamped to 1–24.

## 6. Worked example

Input: 6 plays of `Puzzle Alpha` (yesterday), one old `Action Alpha` play,
favorite `Action Beta`, 5★ reviews for `Puzzle Beta` and `Action Beta`,
2★ review for `Relax Alpha`.

- `Relax Alpha` is excluded (2★).
- `Puzzle Beta`: Puzzle affinity + review boost + “You rated it 5★” +
  “New to you” → top group.
- `Action Beta`: Action affinity + favorite + 5★ + “New to you” → top group.
- `Puzzle Alpha`: played penalty but recent-session replay nudge → lower.
- Cards show the reasons above; the UI also lists the top category/tag signals.

## 7. Why a rule engine (not ML)

- Explainable: every point has a named rule and a sentence.
- No backend/model files: zero runtime dependencies and zero external requests.
- Deterministic: the same local data always produces the same order, so tests
  and screenshots are reproducible.
- Privacy: history never leaves the browser.

## 8. Known limits

- Affinity is metadata-based; it cannot understand mechanics or difficulty.
- The deterministic variety hash is not true randomness.
- A game rated 1–2★ can never be recommended until the review is edited/deleted.
- Dismissals are permanent until “Restore dismissed” is used.
- The engine only knows games currently present in `games.json`.
