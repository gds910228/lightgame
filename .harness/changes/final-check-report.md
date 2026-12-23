# Story Arcade v1.3 三项增强 · 全站终检报告

- 日期：2026-12-22（UTC）
- 范围：既有 10 款全部增强（角色图鉴、多结局对比回顾、章节直达、成就墙共用引擎/旗舰完整展示）；`/stories` 全站收集率汇总卡；全站 132 款与既有页面回归。
- 结论：**PASS** — 全部门禁 exit 0；10 款 autotest 各两轮 **49/49**；所有增强页面 Canvas/持久化/双语实测通过；全站 19 条路由回归 0 console error / 0 page error；`/stories` 汇总卡 10 款进度与总进度条验证通过。

## 1. 总览

### 1.1 10 款增强交付总表

| # | id | 即时 autotest | 终检复跑 | 角色解锁/总数（Canvas） | 结局回顾行/时间线 | 章节通关/总数（未解锁置灰） | 成就徽章（Canvas） | 双语 en 页面 CJK | external | console/errors |
|---:|---|---|---|---|---|---|---|---:|---:|---|
| 1 | `glass-orchard` | 49/49 | 49/49 | 2/4（4） | 14/1 | 10/10（0） | 1/3（3） | 0 | 0 | 0/0 |
| 2 | `vanta-nine` | 49/49 | 49/49 | 1/5（5） | 8/1 | 3/3（0） | 1/3（3） | 0 | 0 | 0/0 |
| 3 | `mountain-whispers` | 49/49 | 49/49 | 1/4（4） | 7/1 | 3/3（0） | 1/3（3） | 0 | 0 | 0/0 |
| 4 | `thirty-day-startup` | 49/49 | 49/49 | 2/5（5） | 7/1 | 5/5（0） | 1/3（3） | 0 | 0 | 0/0 |
| 5 | `cat-multiverse` | 49/49 | 49/49 | 2/5（5） | 7/1 | 4/4（0） | 1/3（3） | 0 | 0 | 0/0 |
| 6 | `snowbound-manor` | 49/49 | 49/49 | 2/5（5） | 8/1 | 4/4（0） | 1/3（3） | 0 | 0 | 0/0 |
| 7 | `sect-of-blades` | 49/49 | 49/49 | 1/5（5） | 7/1 | 3/3（0） | 1/3（3） | 0 | 0 | 0/0 |
| 8 | `day-loop` | 49/49 | 49/49 | 1/3（3） | 7/1 | 3/3（0） | 1/3（3） | 0 | 0 | 0/0 |
| 9 | `last-bus` | 49/49 | 49/49 | 1/4（4） | 7/1 | 3/3（0） | 1/3（3） | 0 | 0 | 0/0 |
| 10 | `dark-fairytales` | 49/49 | 49/49 | 1/6（6） | 8/1 | 4/4（0） | 1/3（3） | 0 | 0 | 0/0 |

- 每款新增持久化键（沿用各自前缀）：`{prefix}chars`（角色解锁）、`{prefix}timeline`（本局/最近节点序列）、`{prefix}chapters`（已通关章节）；角色图鉴 Canvas `drawPortraitCard()`、成就墙 Canvas `drawAchievementBadge()` 全部程序化绘制，无外部图片/字体/请求。
- 旗舰 `glass-orchard` 成就墙完整展示首通 / 全结局 / 全站收集率 100% 三类徽章（Canvas 3 枚，锁定态灰化加锁）；其余 9 款通过共用引擎同样可打开成就墙，旗舰包含全部 14 结局与全站 80 结局聚合统计。
- 双语：新增 40+ UI 字典键（中英各 202 键，键集合完全一致、无空串、EN 除语言名外无 CJK）；标题按钮、面板标题、状态提示、章节名、角色简介、结局摘要/条件、时间线文本均即时切换；面板打开时 `setLanguage` 即时重绘。

### 1.2 全站集成与回归统计

| 指标 | 实测 |
|---|---:|
| `packages/games` 游戏目录 / `games.json` / `dist/games` | 132 / 132 / 132 |
| `sitemap.xml` URL | 133（首页 + 132 游戏） |
| 10 款 metadata 版本 | 1.3.0（storyPrefix 唯一） |
| 站点单元测试 | 19 文件 / 244 tests passed |
| lint | exit 0，0 warning |
| validate:games | 132/132 passed |
| build | exit 0，`✓ built in 4m 52s`，`dist/assets/index-BmDu3DAT.js` |
| `/stories` 汇总卡（新） | 卡片存在，10 张单款进度卡，总进度条 fresh=0/80 0%，写入 15 结局后=15/80 19%，glass 14/14 100%，vanta 1/8 13%；console/errors=0 |
| 全站既有页面回归 | 19 条路由（含 `/`、`/search`、`/browse`、`/profile`、`/favorites`、`/recommend`、`/compare`、`/weekly`、`/settings`、`/workshops`、`/stories`、`/duels`、`/duels/records`、`/achievements`、`/about`、`/privacy-policy`、`/terms-of-service`、`/contact`、`/game/glass-orchard`）全部渲染成功，console/page errors 全部为空；外部资源仅为站点既有 Google Tag Manager/Analytics |

### 1.3 追加需求逐项对照

| # | 需求 | 验收结果 |
|---:|---|---|
| 1 | 全 10 款角色图鉴页 | 标题/暂停菜单入口 + `C` 键；`drawPortraitCard()` Canvas 立绘卡（锁定态灰度剪影+锁图标），角色名/一句话简介(`role`)/出场章节，进入含 `p` 节点解锁并写入 `{prefix}chars`；autotest 45 |
| 2 | 全 10 款多结局对比回顾页 | 标题/暂停/结局页入口 + `R` 键；全部结局卡，已解锁显示一句话摘要(`desc`)与达成条件(`hint`)，未解锁 `???`；本局/最近节点序列时间线（章节、节点 ID、正文摘要、结局），写入 `{prefix}timeline`；autotest 46 |
| 3 | 全 10 款章节直达 | 标题入口 + `J` 键；已通关章节按钮可点击，从该章入口节点重进；未解锁章节 `disabled` 置灰（`aria-disabled=true`）；写入 `{prefix}chapters`；autotest 47 |
| 4 | `/stories` 全站收集率汇总卡 | 新增 `SITE COLLECTION RATE` 汇总卡：总进度条 + `totalCollected / 80 · percent` + 10 款逐款完成度卡/进度条；fresh 0/80 0%、seeded 15/80 19%、glass 14/14 100% 实测通过 |
| 5 | 旗舰成就墙页 | 标题/暂停入口 + `A` 键；首通 / 全结局 / 全站收集率 100% 三枚 Canvas 程序化徽章（`drawAchievementBadge()`，锁定态灰化加锁），展示进度与解锁状态；旗舰 14 结局实测首通/全结局状态联动，autotest 48 |
| 6 | 新增页面双语覆盖 | 所有新页面/文案/按钮/提示进入中英词典；切换即时生效（含面板打开时）；实测 10 款四页面 en CJK 残留均为 0，zh/en 标题与按钮即时切换；autotest 49 |
| 7 | 验证节奏（强制） | 每款完成后即时运行 autotest 完整输出并写入 `<id>-enhance.md` §1，终检复跑输出追加 §4；全部完成后重跑全部门禁与 10 款套件 + 全站既有页面回归并输出本报告 |
| 8 | 证据粒度 | 10 份 `<id>-enhance.md` 均含即时+复跑 autotest 完整输出、双语切换实测完整记录、控制台与外网审计完整输出；缺项 0 |

## 2. 全站门禁完整输出（最终重跑）

### 2.1 npm run sync-games（exit 0）

```text

> lightgame-monorepo@1.1.0 sync-games
> node scripts/sync-games.js

🔄 Source: packages/games/ → Target: packages/app/public/games/

🎮 Syncing games by metadata (local copy + iframe wrapper)...
📦 Copied local game: abyss-reaper
📦 Copied local game: age-test-memory-game
📦 Copied local game: air-strike-battle
📦 Copied local game: aqua-conduit
📦 Copied local game: beat-the-cat
📦 Copied local game: beat-the-tiger-game
📦 Copied local game: black-tiles-game
📦 Copied local game: bouncy-block
📦 Copied local game: bridgewright
📦 Copied local game: bubble-pop-game
📦 Copied local game: picture-puzzle-challenge
📦 Copied local game: ocd-challenge-2
📦 Copied local game: bun-eating-contest
📦 Copied local game: bunny-challenge
📦 Copied local game: car-crash-rally
📦 Copied local game: card-duel-arena
📦 Copied local game: dot-eater-arcade
📦 Copied local game: cash-catch-rush
📦 Copied local game: cat-multiverse
📦 Copied local game: ceo-fortune-quiz
📦 Copied local game: color-brain-challenge
📦 Copied local game: cratecraft-workshop
📦 Copied local game: crucible-atelier
📦 Copied local game: cube-tetris-game
📦 Copied local game: danger-ranger
📦 Copied local game: danmaku-shrine
📦 Copied local game: dark-fairytales
📦 Copied local game: day-loop
📦 Copied local game: deep-catch-saga
📦 Copied local game: dodge-police-18s
📦 Copied local game: dodge-the-lover
📦 Copied local game: dots-mania
📦 Copied local game: dream-merge-2048
📦 Copied local game: duel-tank-arena
📦 Copied local game: moon-landing-challenge
📦 Copied local game: echo-hour
📦 Copied local game: egyptian-iq-test
📦 Copied local game: emberpin
📦 Copied local game: face-pair-match
📦 Copied local game: fiery-dragon
📦 Copied local game: find-the-different-face
📦 Copied local game: five-in-row-master
📦 Copied local game: fly-higher-challenge
📦 Copied local game: fortune-money-game
📦 Copied local game: fortune-quiz-game
📦 Copied local game: frostpuck-arena
📦 Copied local game: geography-collection-game
📦 Copied local game: dragon-rescue-mission
📦 Copied local game: glass-orchard
📦 Copied local game: glyphbeast-trail
📦 Copied local game: gold-miner
📦 Copied local game: hit-me-game
📦 Copied local game: hive-io
📦 Copied local game: how-many-hits
📦 Copied local game: hyper-gunner
📦 Copied local game: ice-bucket-challenge
📦 Copied local game: dont-die-challenge
📦 Copied local game: ironwright-arena
📦 Copied local game: island-quiz-game
📦 Copied local game: laser-defense
📦 Copied local game: last-bus
📦 Copied local game: leapforge-workshop
📦 Copied local game: lexicon-bastion
📦 Copied local game: light-bulb-puzzle
📦 Copied local game: lumberjack-tap
📦 Copied local game: marble-relay-workshop
📦 Copied local game: mind-reader-game
📦 Copied local game: monster-shooter-rush
📦 Copied local game: moon-rabbit-jump
📦 Copied local game: mountain-whispers
📦 Copied local game: mummy-maze-escape
📦 Copied local game: name-duel
📦 Copied local game: nebula-run
📦 Copied local game: nerve-cat-launch
📦 Copied local game: numa-grid-workshop
📦 Copied local game: orbit-kart-grand-prix
📦 Copied local game: orchard-fusion
📦 Copied local game: pacman-classic
📦 Copied local game: peach-catch-frenzy
📦 Copied local game: pearl-pop-cascade
📦 Copied local game: peek-and-pop
📦 Copied local game: penta-patch-workshop
📦 Copied local game: pink-blue-love-match
📦 Copied local game: pinlight-workshop
📦 Copied local game: pong-duel-plus
📦 Copied local game: pop-star-tap
📦 Copied local game: prism-paths
📦 Copied local game: prison-memory-match
📦 Copied local game: prison-whack
📦 Copied local game: puttforge-workshop
📦 Copied local game: retro-game-tune-quiz
📦 Copied local game: rhythm-starlane
📦 Copied local game: room-escape-reaction
📦 Copied local game: save-the-sperm
📦 Copied local game: sea-treasure-match
📦 Copied local game: secret-admirer-quiz
📦 Copied local game: sect-of-blades
📦 Copied local game: shadowspire-ninja
📦 Copied local game: silkline-swing
📦 Copied local game: sky-city-flight
📦 Copied local game: skyscraper-stack
📦 Copied local game: sling-siege
📦 Copied local game: smartphone-shooter
📦 Copied local game: snake-classic
📦 Copied local game: snake-arena-multiplayer
📦 Copied local game: snowbound-manor
📦 Copied local game: soccer-dash
📦 Copied local game: space-shooter-game
📦 Copied local game: stack-wood-game
📦 Copied local game: starfall-bulwark
📦 Copied local game: steps-of-wonder-puzzle
📦 Copied local game: stock-trader-pro
📦 Copied local game: super-chromosome-puzzle
📦 Copied local game: relationship-loyalty-test
📦 Copied local game: super-shooter-football
📦 Copied local game: sword-shrine-guardian
📦 Copied local game: tap-frenzy
📦 Copied local game: tetris-classic
📦 Copied local game: thirty-day-startup
📦 Copied local game: tickle-frenzy
📦 Copied local game: tidemark
📦 Copied local game: tightrope-walker
📦 Copied local game: tile-tap-rush
📦 Copied local game: tiltmaze-workshop
📦 Copied local game: time-travel-quiz
📦 Copied local game: tower-defense-strategy
📦 Copied local game: twin-tempo-arena
📦 Copied local game: twins-match-up
📦 Copied local game: vanta-nine
📦 Copied local game: western-showdown-trio
📦 Copied local game: whisper-heist
📦 Copied local game: wildflower-picker
✅ Done. Local copied: 132, Iframe wrapped: 0
```

### 2.2 npm run build:games:list 第 1 轮（exit 0）

```text

> lightgame-monorepo@1.1.0 build:games:list
> node scripts/build-games-list.js

Running build-games-list script...
Changing directory to: /mnt/tos/workspace/packages/app
Executing: node scripts/build-games-list.js
Building games list from metadata source...
Loaded 132 existing games for manual path preservation
Found 132 potential game directories in metadata source
Preserving manual image path for abyss-reaper: /games/abyss-reaper/thumbnail.jpg
Preserving manual thumbnail path for abyss-reaper: /games/abyss-reaper/thumbnail.jpg
Added game: Abyss Reaper 暗渊割草者 (Action,Roguelite)
Preserving manual image path for age-test-memory-game: /games/age-test-memory-game/icon.png
Preserving manual thumbnail path for age-test-memory-game: /games/age-test-memory-game/icon.png
Preserving manual cover path for age-test-memory-game: /games/age-test-memory-game/icon.png
Added game: Age Test Memory Game (Puzzle)
Preserving manual image path for air-strike-battle: /games/air-strike-battle/icon.png
Preserving manual thumbnail path for air-strike-battle: /games/air-strike-battle/icon.png
Preserving manual cover path for air-strike-battle: /games/air-strike-battle/icon.png
Added game: Air Strike Battle (Action)
Preserving manual image path for aqua-conduit: /games/aqua-conduit/thumbnail.jpg
Preserving manual thumbnail path for aqua-conduit: /games/aqua-conduit/thumbnail.jpg
Added game: Aqua Conduit 水脉连环 (Puzzle,Logic,Relaxing,Guizang)
Preserving manual image path for beat-the-cat: /games/beat-the-cat/images/dbsjm.jpg
Preserving manual thumbnail path for beat-the-cat: /games/beat-the-cat/cover.svg
Added game: Beat the Cat (Casual)
Preserving manual image path for beat-the-tiger-game: /games/beat-the-tiger-game/icon.png
Preserving manual thumbnail path for beat-the-tiger-game: /games/beat-the-tiger-game/icon.png
Preserving manual cover path for beat-the-tiger-game: /games/beat-the-tiger-game/icon.png
Added game: Beat the Tiger (Action)
Preserving manual image path for black-tiles-game: /games/black-tiles-game/logo.png
Preserving manual thumbnail path for black-tiles-game: /games/black-tiles-game/logo.png
Added game: Black Tiles Game (Puzzle)
Preserving manual image path for bouncy-block: /games/bouncy-block/tanli.png
Preserving manual thumbnail path for bouncy-block: /games/bouncy-block/tanli.png
Added game: Bouncy Block (Action)
Preserving manual image path for bridgewright: /games/bridgewright/thumbnail.jpg
Preserving manual thumbnail path for bridgewright: /games/bridgewright/thumbnail.jpg
Added game: Bridgewright 造桥匠 (Puzzle,Physics,Simulation,Guizang)
Preserving manual image path for bubble-pop-game: /games/bubble-pop-game/icon.png
Preserving manual thumbnail path for bubble-pop-game: /games/bubble-pop-game/icon.png
Added game: Bubble Pop Game (Puzzle)
Preserving manual image path for picture-puzzle-challenge: /games/picture-puzzle-challenge/item0.jpg
Preserving manual thumbnail path for picture-puzzle-challenge: /games/picture-puzzle-challenge/item0.jpg
Added game: Picture Puzzle Challenge (Puzzle)
Preserving manual image path for ocd-challenge-2: /games/ocd-challenge-2/icon.png
Preserving manual thumbnail path for ocd-challenge-2: /games/ocd-challenge-2/icon.png
Added game: OCD Challenge 2 (Puzzle)
Preserving manual image path for bun-eating-contest: /games/bun-eating-contest/icon.png
Preserving manual thumbnail path for bun-eating-contest: /games/bun-eating-contest/icon.png
Added game: Bun Eating Contest (Casual)
Preserving manual image path for bunny-challenge: /games/bunny-challenge/img/01.jpg
Preserving manual thumbnail path for bunny-challenge: /games/bunny-challenge/cover.svg
Added game: Bunny Challenge (Casual)
Preserving manual image path for car-crash-rally: /games/car-crash-rally/hczz.png
Preserving manual thumbnail path for car-crash-rally: /games/car-crash-rally/hczz.png
Added game: Car Crash Rally (Racing)
Preserving manual image path for card-duel-arena: /games/card-duel-arena/thumbnail.jpg
Preserving manual thumbnail path for card-duel-arena: /games/card-duel-arena/thumbnail.jpg
Added game: Card Duel Arena 斗牌竞技场 (Card,Strategy,Duel,Local Multiplayer,Guizang)
Preserving manual image path for dot-eater-arcade: /games/dot-eater-arcade/icon.png
Preserving manual thumbnail path for dot-eater-arcade: /games/dot-eater-arcade/icon.png
Added game: Dot Eater (Arcade)
Preserving manual image path for cash-catch-rush: /games/cash-catch-rush/files/caishen.jpg
Preserving manual thumbnail path for cash-catch-rush: /games/cash-catch-rush/files/caishen.jpg
Added game: Cash Catch Rush (Arcade)
Preserving manual image path for cat-multiverse: /games/cat-multiverse/thumbnail.jpg
Preserving manual thumbnail path for cat-multiverse: /games/cat-multiverse/thumbnail.jpg
Added game: Cat's Multiverse 猫的多重宇宙 (Story,Comedy,Adventure)
Preserving manual image path for ceo-fortune-quiz: /games/ceo-fortune-quiz/icon.png
Preserving manual thumbnail path for ceo-fortune-quiz: /games/ceo-fortune-quiz/icon.png
Added game: CEO Fortune Quiz (Quiz)
Preserving manual image path for color-brain-challenge: /games/color-brain-challenge/logo.jpg
Preserving manual thumbnail path for color-brain-challenge: /games/color-brain-challenge/logo.jpg
Added game: Color Brain Challenge (Puzzle)
Preserving manual image path for cratecraft-workshop: /games/cratecraft-workshop/thumbnail.jpg
Preserving manual thumbnail path for cratecraft-workshop: /games/cratecraft-workshop/thumbnail.jpg
Added game: Cratecraft Workshop (Workshop,Puzzle,Sokoban)
Preserving manual image path for crucible-atelier: /games/crucible-atelier/thumbnail.jpg
Preserving manual thumbnail path for crucible-atelier: /games/crucible-atelier/thumbnail.jpg
Added game: Crucible Atelier 坩埚炼金坊 (Guizang,Idle,Alchemy)
Preserving manual image path for cube-tetris-game: /games/cube-tetris-game/share.png
Preserving manual thumbnail path for cube-tetris-game: /games/cube-tetris-game/share.png
Added game: Cube Tetris Game (Puzzle)
Preserving manual image path for danger-ranger: /games/danger-ranger/logo.JPG
Preserving manual thumbnail path for danger-ranger: /games/danger-ranger/logo.JPG
Added game: Danger Ranger (Action)
Preserving manual image path for danmaku-shrine: /games/danmaku-shrine/thumbnail.jpg
Preserving manual thumbnail path for danmaku-shrine: /games/danmaku-shrine/thumbnail.jpg
Added game: Danmaku Shrine 弹幕魔境 (Action,Shmup)
Preserving manual image path for dark-fairytales: /games/dark-fairytales/thumbnail.jpg
Preserving manual thumbnail path for dark-fairytales: /games/dark-fairytales/thumbnail.jpg
Added game: Dark Fairytales 黑暗童话集 (Story,Fantasy,Anthology)
Preserving manual image path for day-loop: /games/day-loop/thumbnail.jpg
Preserving manual thumbnail path for day-loop: /games/day-loop/thumbnail.jpg
Added game: The Nth Day 同一天的第 N 次轮回 (Story,Sci-Fi,Mystery)
Preserving manual image path for deep-catch-saga: /games/deep-catch-saga/thumbnail.jpg
Preserving manual thumbnail path for deep-catch-saga: /games/deep-catch-saga/thumbnail.jpg
Added game: Deep Catch Saga 深海垂钓记 (Casual,Sim)
Preserving manual image path for dodge-police-18s: /games/dodge-police-18s/gqtz.png
Preserving manual thumbnail path for dodge-police-18s: /games/dodge-police-18s/gqtz.png
Added game: Dodge Police 18s (Action)
Preserving manual image path for dodge-the-lover: /games/dodge-the-lover/fkfzm.png
Preserving manual thumbnail path for dodge-the-lover: /games/dodge-the-lover/fkfzm.png
Added game: Dodge the Lover (Action)
Preserving manual image path for dots-mania: /games/dots-mania/icon.jpg
Preserving manual thumbnail path for dots-mania: /games/dots-mania/icon.jpg
Added game: Dots Mania (Puzzle)
Preserving manual image path for dream-merge-2048: /games/dream-merge-2048/icon.png
Preserving manual thumbnail path for dream-merge-2048: /games/dream-merge-2048/icon.png
Added game: Dream Merge 2048 (Puzzle)
Preserving manual image path for duel-tank-arena: /games/duel-tank-arena/thumbnail.jpg
Preserving manual thumbnail path for duel-tank-arena: /games/duel-tank-arena/thumbnail.jpg
Added game: Duel Tank Arena 钢铁前线 (Action,Shooting,Local Multiplayer,Duel)
Preserving manual image path for moon-landing-challenge: /games/moon-landing-challenge/icon.png
Preserving manual thumbnail path for moon-landing-challenge: /games/moon-landing-challenge/icon.png
Added game: Moon Landing Challenge (Action)
Preserving manual image path for echo-hour: /games/echo-hour/thumbnail.jpg
Preserving manual thumbnail path for echo-hour: /games/echo-hour/thumbnail.jpg
Added game: Echo Hour 回声之时 (Puzzle,Platformer,Time,Guizang)
Preserving manual image path for egyptian-iq-test: /games/egyptian-iq-test/logo.png
Preserving manual thumbnail path for egyptian-iq-test: /games/egyptian-iq-test/logo.png
Added game: Egyptian IQ Test (Puzzle)
Preserving manual image path for emberpin: /games/emberpin/thumbnail.jpg
Preserving manual thumbnail path for emberpin: /games/emberpin/thumbnail.jpg
Added game: Emberpin 余烬弹珠台 (Arcade,Pinball,Physics,Guizang)
Preserving manual image path for face-pair-match: /games/face-pair-match/img/icon.png
Preserving manual thumbnail path for face-pair-match: /games/face-pair-match/img/icon.png
Added game: Face Pair Match (Puzzle)
Preserving manual image path for fiery-dragon: /games/fiery-dragon/logo.JPG
Preserving manual thumbnail path for fiery-dragon: /games/fiery-dragon/logo.JPG
Added game: Fiery Dragon (Action)
Preserving manual image path for find-the-different-face: /games/find-the-different-face/icon.png
Preserving manual thumbnail path for find-the-different-face: /games/find-the-different-face/icon.png
Added game: Find the Different Face (Puzzle)
Preserving manual image path for five-in-row-master: /games/five-in-row-master/thumbnail.jpg
Preserving manual thumbnail path for five-in-row-master: /games/five-in-row-master/thumbnail.jpg
Added game: Five in Row Master 五子棋大师 (Duel,Board Game,Strategy,Turn-Based,Guizang)
Preserving manual image path for fly-higher-challenge: /games/fly-higher-challenge/icon.png
Preserving manual thumbnail path for fly-higher-challenge: /games/fly-higher-challenge/icon.png
Preserving manual cover path for fly-higher-challenge: /games/fly-higher-challenge/icon.png
Added game: Fly Higher Challenge (Action)
Preserving manual image path for fortune-money-game: /games/fortune-money-game/logo.jpg
Preserving manual thumbnail path for fortune-money-game: /games/fortune-money-game/logo.jpg
Added game: Fortune Money Game (Casual)
Preserving manual image path for fortune-quiz-game: /games/fortune-quiz-game/icon.jpg
Preserving manual thumbnail path for fortune-quiz-game: /games/fortune-quiz-game/icon.jpg
Preserving manual cover path for fortune-quiz-game: /games/fortune-quiz-game/icon.jpg
Added game: Fortune Quiz Game (Puzzle,Quiz)
Preserving manual image path for frostpuck-arena: /games/frostpuck-arena/thumbnail.jpg
Preserving manual thumbnail path for frostpuck-arena: /games/frostpuck-arena/thumbnail.jpg
Added game: Frostpuck Arena 霜锋冰球 (Sports,Physics,Guizang)
Preserving manual image path for geography-collection-game: /games/geography-collection-game/icon.png
Preserving manual thumbnail path for geography-collection-game: /games/geography-collection-game/icon.png
Preserving manual cover path for geography-collection-game: /games/geography-collection-game/icon.png
Added game: Baba Game (Casual,Geography,Collection)
Preserving manual image path for dragon-rescue-mission: /games/dragon-rescue-mission/blglez.png
Preserving manual thumbnail path for dragon-rescue-mission: /games/dragon-rescue-mission/cover.svg
Added game: Dragon Rescue Mission (Action)
Preserving manual image path for glass-orchard: /games/glass-orchard/thumbnail.jpg
Preserving manual thumbnail path for glass-orchard: /games/glass-orchard/thumbnail.jpg
Added game: Glass Orchard 玻璃果园 (Story,Mystery,Adventure)
Preserving manual image path for glyphbeast-trail: /games/glyphbeast-trail/thumbnail.jpg
Preserving manual thumbnail path for glyphbeast-trail: /games/glyphbeast-trail/thumbnail.jpg
Added game: Glyphbeast: Sixfold Trail 符兽六道 (RPG,Turn-Based,Monster Taming,Guizang)
Preserving manual image path for gold-miner: /games/gold-miner/ba.png
Preserving manual thumbnail path for gold-miner: /games/gold-miner/ba.png
Added game: Gold Miner (Action,Puzzle)
Preserving manual image path for hit-me-game: /games/hit-me-game/icon.png
Preserving manual thumbnail path for hit-me-game: /games/hit-me-game/icon.png
Added game: Hit Me! (Action)
Preserving manual image path for hive-io: /games/hive-io/thumbnail.jpg
Preserving manual thumbnail path for hive-io: /games/hive-io/thumbnail.jpg
Added game: Hive IO 蜂巢大作战 (Arcade,IO)
Preserving manual image path for how-many-hits: /games/how-many-hits/icon.png
Preserving manual thumbnail path for how-many-hits: /games/how-many-hits/icon.png
Added game: How Many Hits? (Arcade)
Preserving manual image path for hyper-gunner: /games/hyper-gunner/icon.png
Preserving manual thumbnail path for hyper-gunner: /games/hyper-gunner/icon.png
Added game: Hyper Gunner (Action)
Preserving manual image path for ice-bucket-challenge: /games/ice-bucket-challenge/img/bg.png
Preserving manual thumbnail path for ice-bucket-challenge: /games/ice-bucket-challenge/img/bg.png
Added game: Ice Bucket Challenge (Action,Casual)
Preserving manual image path for dont-die-challenge: /games/dont-die-challenge/460.jpg
Preserving manual thumbnail path for dont-die-challenge: /games/dont-die-challenge/460.jpg
Added game: Don't Die Challenge (Action)
Preserving manual image path for ironwright-arena: /games/ironwright-arena/thumbnail.jpg
Preserving manual thumbnail path for ironwright-arena: /games/ironwright-arena/thumbnail.jpg
Added game: Ironwright Arena 锻甲机斗场 (Action,Mecha,Boss Rush,Guizang)
Preserving manual image path for island-quiz-game: /games/island-quiz-game/resource/1.jpg
Preserving manual thumbnail path for island-quiz-game: /games/island-quiz-game/resource/1.jpg
Added game: Island Quiz Game (Puzzle)
Preserving manual image path for laser-defense: /games/laser-defense/ds/title.jpg
Preserving manual thumbnail path for laser-defense: /games/laser-defense/static/icon.png
Added game: Laser Defense (Action)
Preserving manual image path for last-bus: /games/last-bus/thumbnail.jpg
Preserving manual thumbnail path for last-bus: /games/last-bus/thumbnail.jpg
Added game: The Last Bus 末班车 (Story,Urban Legend,Mystery)
Preserving manual image path for leapforge-workshop: /games/leapforge-workshop/thumbnail.jpg
Preserving manual thumbnail path for leapforge-workshop: /games/leapforge-workshop/thumbnail.jpg
Added game: Leapforge Workshop (Workshop,Platformer,Puzzle)
Preserving manual image path for lexicon-bastion: /games/lexicon-bastion/thumbnail.jpg
Preserving manual thumbnail path for lexicon-bastion: /games/lexicon-bastion/thumbnail.jpg
Added game: Lexicon Bastion 词垒防线 (Typing,Arcade,Defense,Guizang)
Preserving manual image path for light-bulb-puzzle: /games/light-bulb-puzzle/img/icon.png
Preserving manual thumbnail path for light-bulb-puzzle: /games/light-bulb-puzzle/img/icon.png
Preserving manual cover path for light-bulb-puzzle: /games/light-bulb-puzzle/icon.png
Added game: Light Bulb Puzzle (Puzzle)
Preserving manual image path for lumberjack-tap: /games/lumberjack-tap/icon.png
Preserving manual thumbnail path for lumberjack-tap: /games/lumberjack-tap/icon.png
Added game: Lumberjack Tap (Arcade)
Preserving manual image path for marble-relay-workshop: /games/marble-relay-workshop/thumbnail.jpg
Preserving manual thumbnail path for marble-relay-workshop: /games/marble-relay-workshop/thumbnail.jpg
Added game: Marble Relay Workshop (Workshop,Puzzle,Physics)
Preserving manual image path for mind-reader-game: /games/mind-reader-game/images/2.jpg
Preserving manual thumbnail path for mind-reader-game: /games/mind-reader-game/images/2.jpg
Added game: Mind Reader Game (Puzzle)
Preserving manual image path for monster-shooter-rush: /games/monster-shooter-rush/icon.png
Preserving manual thumbnail path for monster-shooter-rush: /games/monster-shooter-rush/icon.png
Added game: Monster Shooter Rush (Action)
Preserving manual image path for moon-rabbit-jump: /games/moon-rabbit-jump/mmttt.png
Preserving manual thumbnail path for moon-rabbit-jump: /games/moon-rabbit-jump/mmttt.png
Added game: Moon Rabbit Jump (Arcade)
Preserving manual image path for mountain-whispers: /games/mountain-whispers/thumbnail.jpg
Preserving manual thumbnail path for mountain-whispers: /games/mountain-whispers/thumbnail.jpg
Added game: Mountain Whispers 山村志怪录 (Story,Folklore,Horror)
Preserving manual image path for mummy-maze-escape: /games/mummy-maze-escape/icon.png
Preserving manual thumbnail path for mummy-maze-escape: /games/mummy-maze-escape/icon.png
Added game: Mummy Maze Escape (Puzzle)
Preserving manual image path for name-duel: /games/name-duel/img/bg1.jpg
Preserving manual thumbnail path for name-duel: /games/name-duel/img/bg1.jpg
Added game: Name Duel (Casual)
Preserving manual image path for nebula-run: /games/nebula-run/thumbnail.jpg
Preserving manual thumbnail path for nebula-run: /games/nebula-run/thumbnail.jpg
Added game: Nebula Run 星窟狂奔 (Action,Runner)
Preserving manual image path for nerve-cat-launch: /games/nerve-cat-launch/icon.png
Preserving manual thumbnail path for nerve-cat-launch: /games/nerve-cat-launch/icon.png
Added game: Nerve Cat Launch (Arcade)
Preserving manual image path for numa-grid-workshop: /games/numa-grid-workshop/thumbnail.jpg
Preserving manual thumbnail path for numa-grid-workshop: /games/numa-grid-workshop/thumbnail.jpg
Added game: Numa Grid Workshop (Workshop)
Preserving manual image path for orbit-kart-grand-prix: /games/orbit-kart-grand-prix/thumbnail.jpg
Preserving manual thumbnail path for orbit-kart-grand-prix: /games/orbit-kart-grand-prix/thumbnail.jpg
Added game: Orbit Kart Grand Prix 星环卡丁大奖赛 (Racing,Action,Guizang)
Preserving manual image path for orchard-fusion: /games/orchard-fusion/thumbnail.jpg
Preserving manual thumbnail path for orchard-fusion: /games/orchard-fusion/thumbnail.jpg
Added game: Orchard Fusion 果园大合成 (Puzzle,Physics)
Preserving manual image path for pacman-classic: /games/pacman-classic/pacman.svg
Preserving manual thumbnail path for pacman-classic: /games/pacman-classic/pacman.svg
Added game: Pac-Man Style Game (Arcade)
Preserving manual image path for peach-catch-frenzy: /games/peach-catch-frenzy/images/0begin.png
Preserving manual thumbnail path for peach-catch-frenzy: /games/peach-catch-frenzy/images/0begin.png
Added game: Peach Catch Frenzy (Casual)
Preserving manual image path for pearl-pop-cascade: /games/pearl-pop-cascade/thumbnail.jpg
Preserving manual thumbnail path for pearl-pop-cascade: /games/pearl-pop-cascade/thumbnail.jpg
Added game: Pearl Pop Cascade 珠光瀑语 (Arcade,Pachinko)
Preserving manual image path for peek-and-pop: /games/peek-and-pop/img/1.jpg
Preserving manual thumbnail path for peek-and-pop: /games/peek-and-pop/img/1.jpg
Added game: Peek and Pop (Arcade)
Preserving manual image path for penta-patch-workshop: /games/penta-patch-workshop/thumbnail.jpg
Preserving manual thumbnail path for penta-patch-workshop: /games/penta-patch-workshop/thumbnail.jpg
Added game: Penta Patch Workshop (Workshop)
Preserving manual image path for pink-blue-love-match: /games/pink-blue-love-match/cover.svg
Preserving manual thumbnail path for pink-blue-love-match: /games/pink-blue-love-match/cover.svg
Preserving manual cover path for pink-blue-love-match: /games/pink-blue-love-match/cover.svg
Added game: Pink Blue Love Match (Puzzle)
Preserving manual image path for pinlight-workshop: /games/pinlight-workshop/thumbnail.jpg
Preserving manual thumbnail path for pinlight-workshop: /games/pinlight-workshop/thumbnail.jpg
Added game: Pinlight Pinball Workshop (Workshop,Arcade,Physics)
Preserving manual image path for pong-duel-plus: /games/pong-duel-plus/thumbnail.jpg
Preserving manual thumbnail path for pong-duel-plus: /games/pong-duel-plus/thumbnail.jpg
Added game: Pong Duel Plus 乒乓对决 (Sports,Arcade,Duel,Local Multiplayer,Guizang)
Preserving manual image path for pop-star-tap: /games/pop-star-tap/icon.png
Preserving manual thumbnail path for pop-star-tap: /games/pop-star-tap/icon.png
Added game: Pop Star Tap (Arcade)
Preserving manual image path for prism-paths: /games/prism-paths/thumbnail.jpg
Preserving manual thumbnail path for prism-paths: /games/prism-paths/thumbnail.jpg
Added game: Prism Paths 光路迷阵 (Puzzle,Logic)
Preserving manual image path for prison-memory-match: /games/prison-memory-match/icon.jpg
Preserving manual thumbnail path for prison-memory-match: /games/prison-memory-match/icon.jpg
Added game: Prison Memory Match (Puzzle)
Preserving manual image path for prison-whack: /games/prison-whack/icon.png
Preserving manual thumbnail path for prison-whack: /games/prison-whack/icon.png
Added game: Prison Whack (Action)
Preserving manual image path for puttforge-workshop: /games/puttforge-workshop/thumbnail.jpg
Preserving manual thumbnail path for puttforge-workshop: /games/puttforge-workshop/thumbnail.jpg
Added game: Puttforge Workshop (Workshop,Sports,Puzzle)
Preserving manual image path for retro-game-tune-quiz: /games/retro-game-tune-quiz/Public/upload/6177/53fe872815c9a.jpeg
Preserving manual thumbnail path for retro-game-tune-quiz: /games/retro-game-tune-quiz/Public/upload/6177/53fe872815c9a.jpeg
Added game: Retro Game Tune Quiz (Quiz)
Preserving manual image path for rhythm-starlane: /games/rhythm-starlane/thumbnail.jpg
Preserving manual thumbnail path for rhythm-starlane: /games/rhythm-starlane/thumbnail.jpg
Added game: Rhythm Starlane 节奏星轨 (Music,Rhythm)
Preserving manual image path for room-escape-reaction: /games/room-escape-reaction/img/9gloading.png
Preserving manual thumbnail path for room-escape-reaction: /games/room-escape-reaction/img/9gloading.png
Added game: Room Escape Reaction (Arcade)
Preserving manual image path for save-the-sperm: /games/save-the-sperm/icon.png
Preserving manual thumbnail path for save-the-sperm: /games/save-the-sperm/icon.png
Added game: Save the Sperm (Arcade)
Preserving manual image path for sea-treasure-match: /games/sea-treasure-match/kaixinlian.jpg
Preserving manual thumbnail path for sea-treasure-match: /games/sea-treasure-match/kaixinlian.jpg
Added game: Sea Treasure Match (Puzzle)
Preserving manual image path for secret-admirer-quiz: /games/secret-admirer-quiz/icon.png
Preserving manual thumbnail path for secret-admirer-quiz: /games/secret-admirer-quiz/icon.png
Preserving manual cover path for secret-admirer-quiz: /games/secret-admirer-quiz/icon.png
Added game: Secret Admirer Quiz (Personality)
Preserving manual image path for sect-of-blades: /games/sect-of-blades/thumbnail.jpg
Preserving manual thumbnail path for sect-of-blades: /games/sect-of-blades/thumbnail.jpg
Added game: Sect of Blades 门派恩怨录 (Story,Wuxia,Adventure)
Preserving manual image path for shadowspire-ninja: /games/shadowspire-ninja/thumbnail.jpg
Preserving manual thumbnail path for shadowspire-ninja: /games/shadowspire-ninja/thumbnail.jpg
Added game: Shadowspire Ninja 影峰登天 (Action,Platformer,Guizang)
Preserving manual image path for silkline-swing: /games/silkline-swing/thumbnail.jpg
Preserving manual thumbnail path for silkline-swing: /games/silkline-swing/thumbnail.jpg
Added game: Silkline Swing 丝线荡跃 (Action,Physics,Platformer,Canvas,Guizang)
Preserving manual image path for sky-city-flight: /games/sky-city-flight/icon.png
Preserving manual thumbnail path for sky-city-flight: /games/sky-city-flight/icon.png
Preserving manual cover path for sky-city-flight: /games/sky-city-flight/icon.png
Added game: Sky City Flight (Action)
Preserving manual image path for skyscraper-stack: /games/skyscraper-stack/icon.png
Preserving manual thumbnail path for skyscraper-stack: /games/skyscraper-stack/icon.png
Added game: Skyscraper Stack (Casual)
Preserving manual image path for sling-siege: /games/sling-siege/thumbnail.jpg
Preserving manual thumbnail path for sling-siege: /games/sling-siege/thumbnail.jpg
Added game: Sling Siege 弹弓拆塔记 (Physics,Puzzle)
Preserving manual image path for smartphone-shooter: /games/smartphone-shooter/icon.png
Preserving manual thumbnail path for smartphone-shooter: /games/smartphone-shooter/icon.png
Added game: Smartphone Shooter (Arcade)
Preserving manual image path for snake-classic: /games/snake-classic/cover.svg
Preserving manual thumbnail path for snake-classic: /games/snake-classic/cover.svg
Added game: Snake Game (Arcade)
Preserving manual image path for snake-arena-multiplayer: /games/snake-arena-multiplayer/snake-arena.svg
Preserving manual thumbnail path for snake-arena-multiplayer: /games/snake-arena-multiplayer/snake-arena.svg
Added game: Snake Arena (Action)
Preserving manual image path for snowbound-manor: /games/snowbound-manor/thumbnail.jpg
Preserving manual thumbnail path for snowbound-manor: /games/snowbound-manor/thumbnail.jpg
Added game: Snowbound Manor 雪困山庄 (Story,Mystery,Detective)
Preserving manual image path for soccer-dash: /games/soccer-dash/icon.jpg
Preserving manual thumbnail path for soccer-dash: /games/soccer-dash/icon.jpg
Added game: Soccer Dash (Sports)
Preserving manual image path for space-shooter-game: /games/space-shooter-game/thumbnail.svg
Preserving manual thumbnail path for space-shooter-game: /games/space-shooter-game/thumbnail.svg
Added game: Space Shooter (Action)
Preserving manual image path for stack-wood-game: /games/stack-wood-game/icon.png
Preserving manual thumbnail path for stack-wood-game: /games/stack-wood-game/icon.png
Preserving manual cover path for stack-wood-game: /games/stack-wood-game/icon.png
Added game: Stack Wood Game (Puzzle)
Preserving manual image path for starfall-bulwark: /games/starfall-bulwark/thumbnail.jpg
Preserving manual thumbnail path for starfall-bulwark: /games/starfall-bulwark/thumbnail.jpg
Added game: Starfall Bulwark (Strategy)
Preserving manual image path for steps-of-wonder-puzzle: /games/steps-of-wonder-puzzle/cover.svg
Preserving manual thumbnail path for steps-of-wonder-puzzle: /games/steps-of-wonder-puzzle/cover.svg
Added game: Steps of Wonder (Puzzle)
Preserving manual image path for stock-trader-pro: /games/stock-trader-pro/logo.jpg
Preserving manual thumbnail path for stock-trader-pro: /games/stock-trader-pro/logo.jpg
Added game: Stock Trader Pro (Strategy)
Preserving manual image path for super-chromosome-puzzle: /games/super-chromosome-puzzle/icon.png
Preserving manual thumbnail path for super-chromosome-puzzle: /games/super-chromosome-puzzle/icon.png
Added game: Super Chromosome (Puzzle)
Preserving manual image path for relationship-loyalty-test: /games/relationship-loyalty-test/cggl.jpg
Preserving manual thumbnail path for relationship-loyalty-test: /games/relationship-loyalty-test/cggl.jpg
Added game: Relationship Loyalty Test (Quiz)
Preserving manual image path for super-shooter-football: /games/super-shooter-football/share.png
Preserving manual thumbnail path for super-shooter-football: /games/super-shooter-football/share.png
Added game: Super Shooter (Sports)
Preserving manual image path for sword-shrine-guardian: /games/sword-shrine-guardian/thumbnail.jpg
Preserving manual thumbnail path for sword-shrine-guardian: /games/sword-shrine-guardian/thumbnail.jpg
Added game: Sword Shrine Guardian (Action)
Preserving manual image path for tap-frenzy: /games/tap-frenzy/img/mm.jpg
Preserving manual thumbnail path for tap-frenzy: /games/tap-frenzy/img/mm.jpg
Added game: Tap Frenzy (Arcade)
Preserving manual image path for tetris-classic: /games/tetris-classic/cover.svg
Preserving manual thumbnail path for tetris-classic: /games/tetris-classic/cover.svg
Added game: Tetris (Puzzle)
Preserving manual image path for thirty-day-startup: /games/thirty-day-startup/thumbnail.jpg
Preserving manual thumbnail path for thirty-day-startup: /games/thirty-day-startup/thumbnail.jpg
Added game: Thirty Days of Startup 初创三十天 (Story,Workplace,Simulation)
Preserving manual image path for tickle-frenzy: /games/tickle-frenzy/naoyang.jpg
Preserving manual thumbnail path for tickle-frenzy: /games/tickle-frenzy/naoyang.jpg
Added game: Tickle Frenzy (Arcade)
Preserving manual image path for tidemark: /games/tidemark/thumbnail.jpg
Preserving manual thumbnail path for tidemark: /games/tidemark/thumbnail.jpg
Added game: Tidemark (Strategy)
Preserving manual image path for tightrope-walker: /games/tightrope-walker/img/9gloading.png
Preserving manual thumbnail path for tightrope-walker: /games/tightrope-walker/img/9gloading.png
Added game: Tightrope Walker (Arcade)
Preserving manual image path for tile-tap-rush: /games/tile-tap-rush/icon.jpg
Preserving manual thumbnail path for tile-tap-rush: /games/tile-tap-rush/icon.jpg
Added game: Tile Tap Rush (Arcade)
Preserving manual image path for tiltmaze-workshop: /games/tiltmaze-workshop/thumbnail.jpg
Preserving manual thumbnail path for tiltmaze-workshop: /games/tiltmaze-workshop/thumbnail.jpg
Added game: Tiltmaze Workshop (Workshop)
Preserving manual image path for time-travel-quiz: /games/time-travel-quiz/icon.png
Preserving manual thumbnail path for time-travel-quiz: /games/time-travel-quiz/icon.png
Added game: Time Travel Quiz (Quiz)
Preserving manual image path for tower-defense-strategy: /games/tower-defense-strategy/cover.svg
Preserving manual thumbnail path for tower-defense-strategy: /games/tower-defense-strategy/cover.svg
Added game: Tower Defense (Strategy)
Preserving manual image path for twin-tempo-arena: /games/twin-tempo-arena/thumbnail.jpg
Preserving manual thumbnail path for twin-tempo-arena: /games/twin-tempo-arena/thumbnail.jpg
Added game: Twin Tempo Arena 双生擂台 (Action,Fighting,Local Multiplayer,Guizang)
Preserving manual image path for twins-match-up: /games/twins-match-up/logo.jpg
Preserving manual thumbnail path for twins-match-up: /games/twins-match-up/logo.jpg
Added game: Twins Match Up (Puzzle)
Preserving manual image path for vanta-nine: /games/vanta-nine/thumbnail.jpg
Preserving manual thumbnail path for vanta-nine: /games/vanta-nine/thumbnail.jpg
Added game: Vanta Nine 万塔九号 (Story,Sci-Fi,Adventure)
Preserving manual image path for western-showdown-trio: /games/western-showdown-trio/thumbnail.jpg
Preserving manual thumbnail path for western-showdown-trio: /games/western-showdown-trio/thumbnail.jpg
Added game: Western Showdown Trio 西部决斗三连 (Duel,Action,Reaction,Local Multiplayer,Guizang)
Preserving manual image path for whisper-heist: /games/whisper-heist/thumbnail.jpg
Preserving manual thumbnail path for whisper-heist: /games/whisper-heist/thumbnail.jpg
Added game: Whisper Heist 声息窃影 (Stealth,Action,Guizang)
Preserving manual image path for wildflower-picker: /games/wildflower-picker/icon.png
Preserving manual thumbnail path for wildflower-picker: /games/wildflower-picker/icon.png
Added game: Wildflower Picker (Casual)
Successfully wrote 132 games to /mnt/tos/workspace/packages/app/public/games.json
Games list built from metadata source successfully!
Build games list completed successfully!
```

### 2.3 npm run build:games:list 第 2 轮（exit 0）

```text

> lightgame-monorepo@1.1.0 build:games:list
> node scripts/build-games-list.js

Running build-games-list script...
Changing directory to: /mnt/tos/workspace/packages/app
Executing: node scripts/build-games-list.js
Building games list from metadata source...
Loaded 132 existing games for manual path preservation
Found 132 potential game directories in metadata source
Preserving manual image path for abyss-reaper: /games/abyss-reaper/thumbnail.jpg
Preserving manual thumbnail path for abyss-reaper: /games/abyss-reaper/thumbnail.jpg
Added game: Abyss Reaper 暗渊割草者 (Action,Roguelite)
Preserving manual image path for age-test-memory-game: /games/age-test-memory-game/icon.png
Preserving manual thumbnail path for age-test-memory-game: /games/age-test-memory-game/icon.png
Preserving manual cover path for age-test-memory-game: /games/age-test-memory-game/icon.png
Added game: Age Test Memory Game (Puzzle)
Preserving manual image path for air-strike-battle: /games/air-strike-battle/icon.png
Preserving manual thumbnail path for air-strike-battle: /games/air-strike-battle/icon.png
Preserving manual cover path for air-strike-battle: /games/air-strike-battle/icon.png
Added game: Air Strike Battle (Action)
Preserving manual image path for aqua-conduit: /games/aqua-conduit/thumbnail.jpg
Preserving manual thumbnail path for aqua-conduit: /games/aqua-conduit/thumbnail.jpg
Added game: Aqua Conduit 水脉连环 (Puzzle,Logic,Relaxing,Guizang)
Preserving manual image path for beat-the-cat: /games/beat-the-cat/images/dbsjm.jpg
Preserving manual thumbnail path for beat-the-cat: /games/beat-the-cat/cover.svg
Added game: Beat the Cat (Casual)
Preserving manual image path for beat-the-tiger-game: /games/beat-the-tiger-game/icon.png
Preserving manual thumbnail path for beat-the-tiger-game: /games/beat-the-tiger-game/icon.png
Preserving manual cover path for beat-the-tiger-game: /games/beat-the-tiger-game/icon.png
Added game: Beat the Tiger (Action)
Preserving manual image path for black-tiles-game: /games/black-tiles-game/logo.png
Preserving manual thumbnail path for black-tiles-game: /games/black-tiles-game/logo.png
Added game: Black Tiles Game (Puzzle)
Preserving manual image path for bouncy-block: /games/bouncy-block/tanli.png
Preserving manual thumbnail path for bouncy-block: /games/bouncy-block/tanli.png
Added game: Bouncy Block (Action)
Preserving manual image path for bridgewright: /games/bridgewright/thumbnail.jpg
Preserving manual thumbnail path for bridgewright: /games/bridgewright/thumbnail.jpg
Added game: Bridgewright 造桥匠 (Puzzle,Physics,Simulation,Guizang)
Preserving manual image path for bubble-pop-game: /games/bubble-pop-game/icon.png
Preserving manual thumbnail path for bubble-pop-game: /games/bubble-pop-game/icon.png
Added game: Bubble Pop Game (Puzzle)
Preserving manual image path for picture-puzzle-challenge: /games/picture-puzzle-challenge/item0.jpg
Preserving manual thumbnail path for picture-puzzle-challenge: /games/picture-puzzle-challenge/item0.jpg
Added game: Picture Puzzle Challenge (Puzzle)
Preserving manual image path for ocd-challenge-2: /games/ocd-challenge-2/icon.png
Preserving manual thumbnail path for ocd-challenge-2: /games/ocd-challenge-2/icon.png
Added game: OCD Challenge 2 (Puzzle)
Preserving manual image path for bun-eating-contest: /games/bun-eating-contest/icon.png
Preserving manual thumbnail path for bun-eating-contest: /games/bun-eating-contest/icon.png
Added game: Bun Eating Contest (Casual)
Preserving manual image path for bunny-challenge: /games/bunny-challenge/img/01.jpg
Preserving manual thumbnail path for bunny-challenge: /games/bunny-challenge/cover.svg
Added game: Bunny Challenge (Casual)
Preserving manual image path for car-crash-rally: /games/car-crash-rally/hczz.png
Preserving manual thumbnail path for car-crash-rally: /games/car-crash-rally/hczz.png
Added game: Car Crash Rally (Racing)
Preserving manual image path for card-duel-arena: /games/card-duel-arena/thumbnail.jpg
Preserving manual thumbnail path for card-duel-arena: /games/card-duel-arena/thumbnail.jpg
Added game: Card Duel Arena 斗牌竞技场 (Card,Strategy,Duel,Local Multiplayer,Guizang)
Preserving manual image path for dot-eater-arcade: /games/dot-eater-arcade/icon.png
Preserving manual thumbnail path for dot-eater-arcade: /games/dot-eater-arcade/icon.png
Added game: Dot Eater (Arcade)
Preserving manual image path for cash-catch-rush: /games/cash-catch-rush/files/caishen.jpg
Preserving manual thumbnail path for cash-catch-rush: /games/cash-catch-rush/files/caishen.jpg
Added game: Cash Catch Rush (Arcade)
Preserving manual image path for cat-multiverse: /games/cat-multiverse/thumbnail.jpg
Preserving manual thumbnail path for cat-multiverse: /games/cat-multiverse/thumbnail.jpg
Added game: Cat's Multiverse 猫的多重宇宙 (Story,Comedy,Adventure)
Preserving manual image path for ceo-fortune-quiz: /games/ceo-fortune-quiz/icon.png
Preserving manual thumbnail path for ceo-fortune-quiz: /games/ceo-fortune-quiz/icon.png
Added game: CEO Fortune Quiz (Quiz)
Preserving manual image path for color-brain-challenge: /games/color-brain-challenge/logo.jpg
Preserving manual thumbnail path for color-brain-challenge: /games/color-brain-challenge/logo.jpg
Added game: Color Brain Challenge (Puzzle)
Preserving manual image path for cratecraft-workshop: /games/cratecraft-workshop/thumbnail.jpg
Preserving manual thumbnail path for cratecraft-workshop: /games/cratecraft-workshop/thumbnail.jpg
Added game: Cratecraft Workshop (Workshop,Puzzle,Sokoban)
Preserving manual image path for crucible-atelier: /games/crucible-atelier/thumbnail.jpg
Preserving manual thumbnail path for crucible-atelier: /games/crucible-atelier/thumbnail.jpg
Added game: Crucible Atelier 坩埚炼金坊 (Guizang,Idle,Alchemy)
Preserving manual image path for cube-tetris-game: /games/cube-tetris-game/share.png
Preserving manual thumbnail path for cube-tetris-game: /games/cube-tetris-game/share.png
Added game: Cube Tetris Game (Puzzle)
Preserving manual image path for danger-ranger: /games/danger-ranger/logo.JPG
Preserving manual thumbnail path for danger-ranger: /games/danger-ranger/logo.JPG
Added game: Danger Ranger (Action)
Preserving manual image path for danmaku-shrine: /games/danmaku-shrine/thumbnail.jpg
Preserving manual thumbnail path for danmaku-shrine: /games/danmaku-shrine/thumbnail.jpg
Added game: Danmaku Shrine 弹幕魔境 (Action,Shmup)
Preserving manual image path for dark-fairytales: /games/dark-fairytales/thumbnail.jpg
Preserving manual thumbnail path for dark-fairytales: /games/dark-fairytales/thumbnail.jpg
Added game: Dark Fairytales 黑暗童话集 (Story,Fantasy,Anthology)
Preserving manual image path for day-loop: /games/day-loop/thumbnail.jpg
Preserving manual thumbnail path for day-loop: /games/day-loop/thumbnail.jpg
Added game: The Nth Day 同一天的第 N 次轮回 (Story,Sci-Fi,Mystery)
Preserving manual image path for deep-catch-saga: /games/deep-catch-saga/thumbnail.jpg
Preserving manual thumbnail path for deep-catch-saga: /games/deep-catch-saga/thumbnail.jpg
Added game: Deep Catch Saga 深海垂钓记 (Casual,Sim)
Preserving manual image path for dodge-police-18s: /games/dodge-police-18s/gqtz.png
Preserving manual thumbnail path for dodge-police-18s: /games/dodge-police-18s/gqtz.png
Added game: Dodge Police 18s (Action)
Preserving manual image path for dodge-the-lover: /games/dodge-the-lover/fkfzm.png
Preserving manual thumbnail path for dodge-the-lover: /games/dodge-the-lover/fkfzm.png
Added game: Dodge the Lover (Action)
Preserving manual image path for dots-mania: /games/dots-mania/icon.jpg
Preserving manual thumbnail path for dots-mania: /games/dots-mania/icon.jpg
Added game: Dots Mania (Puzzle)
Preserving manual image path for dream-merge-2048: /games/dream-merge-2048/icon.png
Preserving manual thumbnail path for dream-merge-2048: /games/dream-merge-2048/icon.png
Added game: Dream Merge 2048 (Puzzle)
Preserving manual image path for duel-tank-arena: /games/duel-tank-arena/thumbnail.jpg
Preserving manual thumbnail path for duel-tank-arena: /games/duel-tank-arena/thumbnail.jpg
Added game: Duel Tank Arena 钢铁前线 (Action,Shooting,Local Multiplayer,Duel)
Preserving manual image path for moon-landing-challenge: /games/moon-landing-challenge/icon.png
Preserving manual thumbnail path for moon-landing-challenge: /games/moon-landing-challenge/icon.png
Added game: Moon Landing Challenge (Action)
Preserving manual image path for echo-hour: /games/echo-hour/thumbnail.jpg
Preserving manual thumbnail path for echo-hour: /games/echo-hour/thumbnail.jpg
Added game: Echo Hour 回声之时 (Puzzle,Platformer,Time,Guizang)
Preserving manual image path for egyptian-iq-test: /games/egyptian-iq-test/logo.png
Preserving manual thumbnail path for egyptian-iq-test: /games/egyptian-iq-test/logo.png
Added game: Egyptian IQ Test (Puzzle)
Preserving manual image path for emberpin: /games/emberpin/thumbnail.jpg
Preserving manual thumbnail path for emberpin: /games/emberpin/thumbnail.jpg
Added game: Emberpin 余烬弹珠台 (Arcade,Pinball,Physics,Guizang)
Preserving manual image path for face-pair-match: /games/face-pair-match/img/icon.png
Preserving manual thumbnail path for face-pair-match: /games/face-pair-match/img/icon.png
Added game: Face Pair Match (Puzzle)
Preserving manual image path for fiery-dragon: /games/fiery-dragon/logo.JPG
Preserving manual thumbnail path for fiery-dragon: /games/fiery-dragon/logo.JPG
Added game: Fiery Dragon (Action)
Preserving manual image path for find-the-different-face: /games/find-the-different-face/icon.png
Preserving manual thumbnail path for find-the-different-face: /games/find-the-different-face/icon.png
Added game: Find the Different Face (Puzzle)
Preserving manual image path for five-in-row-master: /games/five-in-row-master/thumbnail.jpg
Preserving manual thumbnail path for five-in-row-master: /games/five-in-row-master/thumbnail.jpg
Added game: Five in Row Master 五子棋大师 (Duel,Board Game,Strategy,Turn-Based,Guizang)
Preserving manual image path for fly-higher-challenge: /games/fly-higher-challenge/icon.png
Preserving manual thumbnail path for fly-higher-challenge: /games/fly-higher-challenge/icon.png
Preserving manual cover path for fly-higher-challenge: /games/fly-higher-challenge/icon.png
Added game: Fly Higher Challenge (Action)
Preserving manual image path for fortune-money-game: /games/fortune-money-game/logo.jpg
Preserving manual thumbnail path for fortune-money-game: /games/fortune-money-game/logo.jpg
Added game: Fortune Money Game (Casual)
Preserving manual image path for fortune-quiz-game: /games/fortune-quiz-game/icon.jpg
Preserving manual thumbnail path for fortune-quiz-game: /games/fortune-quiz-game/icon.jpg
Preserving manual cover path for fortune-quiz-game: /games/fortune-quiz-game/icon.jpg
Added game: Fortune Quiz Game (Puzzle,Quiz)
Preserving manual image path for frostpuck-arena: /games/frostpuck-arena/thumbnail.jpg
Preserving manual thumbnail path for frostpuck-arena: /games/frostpuck-arena/thumbnail.jpg
Added game: Frostpuck Arena 霜锋冰球 (Sports,Physics,Guizang)
Preserving manual image path for geography-collection-game: /games/geography-collection-game/icon.png
Preserving manual thumbnail path for geography-collection-game: /games/geography-collection-game/icon.png
Preserving manual cover path for geography-collection-game: /games/geography-collection-game/icon.png
Added game: Baba Game (Casual,Geography,Collection)
Preserving manual image path for dragon-rescue-mission: /games/dragon-rescue-mission/blglez.png
Preserving manual thumbnail path for dragon-rescue-mission: /games/dragon-rescue-mission/cover.svg
Added game: Dragon Rescue Mission (Action)
Preserving manual image path for glass-orchard: /games/glass-orchard/thumbnail.jpg
Preserving manual thumbnail path for glass-orchard: /games/glass-orchard/thumbnail.jpg
Added game: Glass Orchard 玻璃果园 (Story,Mystery,Adventure)
Preserving manual image path for glyphbeast-trail: /games/glyphbeast-trail/thumbnail.jpg
Preserving manual thumbnail path for glyphbeast-trail: /games/glyphbeast-trail/thumbnail.jpg
Added game: Glyphbeast: Sixfold Trail 符兽六道 (RPG,Turn-Based,Monster Taming,Guizang)
Preserving manual image path for gold-miner: /games/gold-miner/ba.png
Preserving manual thumbnail path for gold-miner: /games/gold-miner/ba.png
Added game: Gold Miner (Action,Puzzle)
Preserving manual image path for hit-me-game: /games/hit-me-game/icon.png
Preserving manual thumbnail path for hit-me-game: /games/hit-me-game/icon.png
Added game: Hit Me! (Action)
Preserving manual image path for hive-io: /games/hive-io/thumbnail.jpg
Preserving manual thumbnail path for hive-io: /games/hive-io/thumbnail.jpg
Added game: Hive IO 蜂巢大作战 (Arcade,IO)
Preserving manual image path for how-many-hits: /games/how-many-hits/icon.png
Preserving manual thumbnail path for how-many-hits: /games/how-many-hits/icon.png
Added game: How Many Hits? (Arcade)
Preserving manual image path for hyper-gunner: /games/hyper-gunner/icon.png
Preserving manual thumbnail path for hyper-gunner: /games/hyper-gunner/icon.png
Added game: Hyper Gunner (Action)
Preserving manual image path for ice-bucket-challenge: /games/ice-bucket-challenge/img/bg.png
Preserving manual thumbnail path for ice-bucket-challenge: /games/ice-bucket-challenge/img/bg.png
Added game: Ice Bucket Challenge (Action,Casual)
Preserving manual image path for dont-die-challenge: /games/dont-die-challenge/460.jpg
Preserving manual thumbnail path for dont-die-challenge: /games/dont-die-challenge/460.jpg
Added game: Don't Die Challenge (Action)
Preserving manual image path for ironwright-arena: /games/ironwright-arena/thumbnail.jpg
Preserving manual thumbnail path for ironwright-arena: /games/ironwright-arena/thumbnail.jpg
Added game: Ironwright Arena 锻甲机斗场 (Action,Mecha,Boss Rush,Guizang)
Preserving manual image path for island-quiz-game: /games/island-quiz-game/resource/1.jpg
Preserving manual thumbnail path for island-quiz-game: /games/island-quiz-game/resource/1.jpg
Added game: Island Quiz Game (Puzzle)
Preserving manual image path for laser-defense: /games/laser-defense/ds/title.jpg
Preserving manual thumbnail path for laser-defense: /games/laser-defense/static/icon.png
Added game: Laser Defense (Action)
Preserving manual image path for last-bus: /games/last-bus/thumbnail.jpg
Preserving manual thumbnail path for last-bus: /games/last-bus/thumbnail.jpg
Added game: The Last Bus 末班车 (Story,Urban Legend,Mystery)
Preserving manual image path for leapforge-workshop: /games/leapforge-workshop/thumbnail.jpg
Preserving manual thumbnail path for leapforge-workshop: /games/leapforge-workshop/thumbnail.jpg
Added game: Leapforge Workshop (Workshop,Platformer,Puzzle)
Preserving manual image path for lexicon-bastion: /games/lexicon-bastion/thumbnail.jpg
Preserving manual thumbnail path for lexicon-bastion: /games/lexicon-bastion/thumbnail.jpg
Added game: Lexicon Bastion 词垒防线 (Typing,Arcade,Defense,Guizang)
Preserving manual image path for light-bulb-puzzle: /games/light-bulb-puzzle/img/icon.png
Preserving manual thumbnail path for light-bulb-puzzle: /games/light-bulb-puzzle/img/icon.png
Preserving manual cover path for light-bulb-puzzle: /games/light-bulb-puzzle/icon.png
Added game: Light Bulb Puzzle (Puzzle)
Preserving manual image path for lumberjack-tap: /games/lumberjack-tap/icon.png
Preserving manual thumbnail path for lumberjack-tap: /games/lumberjack-tap/icon.png
Added game: Lumberjack Tap (Arcade)
Preserving manual image path for marble-relay-workshop: /games/marble-relay-workshop/thumbnail.jpg
Preserving manual thumbnail path for marble-relay-workshop: /games/marble-relay-workshop/thumbnail.jpg
Added game: Marble Relay Workshop (Workshop,Puzzle,Physics)
Preserving manual image path for mind-reader-game: /games/mind-reader-game/images/2.jpg
Preserving manual thumbnail path for mind-reader-game: /games/mind-reader-game/images/2.jpg
Added game: Mind Reader Game (Puzzle)
Preserving manual image path for monster-shooter-rush: /games/monster-shooter-rush/icon.png
Preserving manual thumbnail path for monster-shooter-rush: /games/monster-shooter-rush/icon.png
Added game: Monster Shooter Rush (Action)
Preserving manual image path for moon-rabbit-jump: /games/moon-rabbit-jump/mmttt.png
Preserving manual thumbnail path for moon-rabbit-jump: /games/moon-rabbit-jump/mmttt.png
Added game: Moon Rabbit Jump (Arcade)
Preserving manual image path for mountain-whispers: /games/mountain-whispers/thumbnail.jpg
Preserving manual thumbnail path for mountain-whispers: /games/mountain-whispers/thumbnail.jpg
Added game: Mountain Whispers 山村志怪录 (Story,Folklore,Horror)
Preserving manual image path for mummy-maze-escape: /games/mummy-maze-escape/icon.png
Preserving manual thumbnail path for mummy-maze-escape: /games/mummy-maze-escape/icon.png
Added game: Mummy Maze Escape (Puzzle)
Preserving manual image path for name-duel: /games/name-duel/img/bg1.jpg
Preserving manual thumbnail path for name-duel: /games/name-duel/img/bg1.jpg
Added game: Name Duel (Casual)
Preserving manual image path for nebula-run: /games/nebula-run/thumbnail.jpg
Preserving manual thumbnail path for nebula-run: /games/nebula-run/thumbnail.jpg
Added game: Nebula Run 星窟狂奔 (Action,Runner)
Preserving manual image path for nerve-cat-launch: /games/nerve-cat-launch/icon.png
Preserving manual thumbnail path for nerve-cat-launch: /games/nerve-cat-launch/icon.png
Added game: Nerve Cat Launch (Arcade)
Preserving manual image path for numa-grid-workshop: /games/numa-grid-workshop/thumbnail.jpg
Preserving manual thumbnail path for numa-grid-workshop: /games/numa-grid-workshop/thumbnail.jpg
Added game: Numa Grid Workshop (Workshop)
Preserving manual image path for orbit-kart-grand-prix: /games/orbit-kart-grand-prix/thumbnail.jpg
Preserving manual thumbnail path for orbit-kart-grand-prix: /games/orbit-kart-grand-prix/thumbnail.jpg
Added game: Orbit Kart Grand Prix 星环卡丁大奖赛 (Racing,Action,Guizang)
Preserving manual image path for orchard-fusion: /games/orchard-fusion/thumbnail.jpg
Preserving manual thumbnail path for orchard-fusion: /games/orchard-fusion/thumbnail.jpg
Added game: Orchard Fusion 果园大合成 (Puzzle,Physics)
Preserving manual image path for pacman-classic: /games/pacman-classic/pacman.svg
Preserving manual thumbnail path for pacman-classic: /games/pacman-classic/pacman.svg
Added game: Pac-Man Style Game (Arcade)
Preserving manual image path for peach-catch-frenzy: /games/peach-catch-frenzy/images/0begin.png
Preserving manual thumbnail path for peach-catch-frenzy: /games/peach-catch-frenzy/images/0begin.png
Added game: Peach Catch Frenzy (Casual)
Preserving manual image path for pearl-pop-cascade: /games/pearl-pop-cascade/thumbnail.jpg
Preserving manual thumbnail path for pearl-pop-cascade: /games/pearl-pop-cascade/thumbnail.jpg
Added game: Pearl Pop Cascade 珠光瀑语 (Arcade,Pachinko)
Preserving manual image path for peek-and-pop: /games/peek-and-pop/img/1.jpg
Preserving manual thumbnail path for peek-and-pop: /games/peek-and-pop/img/1.jpg
Added game: Peek and Pop (Arcade)
Preserving manual image path for penta-patch-workshop: /games/penta-patch-workshop/thumbnail.jpg
Preserving manual thumbnail path for penta-patch-workshop: /games/penta-patch-workshop/thumbnail.jpg
Added game: Penta Patch Workshop (Workshop)
Preserving manual image path for pink-blue-love-match: /games/pink-blue-love-match/cover.svg
Preserving manual thumbnail path for pink-blue-love-match: /games/pink-blue-love-match/cover.svg
Preserving manual cover path for pink-blue-love-match: /games/pink-blue-love-match/cover.svg
Added game: Pink Blue Love Match (Puzzle)
Preserving manual image path for pinlight-workshop: /games/pinlight-workshop/thumbnail.jpg
Preserving manual thumbnail path for pinlight-workshop: /games/pinlight-workshop/thumbnail.jpg
Added game: Pinlight Pinball Workshop (Workshop,Arcade,Physics)
Preserving manual image path for pong-duel-plus: /games/pong-duel-plus/thumbnail.jpg
Preserving manual thumbnail path for pong-duel-plus: /games/pong-duel-plus/thumbnail.jpg
Added game: Pong Duel Plus 乒乓对决 (Sports,Arcade,Duel,Local Multiplayer,Guizang)
Preserving manual image path for pop-star-tap: /games/pop-star-tap/icon.png
Preserving manual thumbnail path for pop-star-tap: /games/pop-star-tap/icon.png
Added game: Pop Star Tap (Arcade)
Preserving manual image path for prism-paths: /games/prism-paths/thumbnail.jpg
Preserving manual thumbnail path for prism-paths: /games/prism-paths/thumbnail.jpg
Added game: Prism Paths 光路迷阵 (Puzzle,Logic)
Preserving manual image path for prison-memory-match: /games/prison-memory-match/icon.jpg
Preserving manual thumbnail path for prison-memory-match: /games/prison-memory-match/icon.jpg
Added game: Prison Memory Match (Puzzle)
Preserving manual image path for prison-whack: /games/prison-whack/icon.png
Preserving manual thumbnail path for prison-whack: /games/prison-whack/icon.png
Added game: Prison Whack (Action)
Preserving manual image path for puttforge-workshop: /games/puttforge-workshop/thumbnail.jpg
Preserving manual thumbnail path for puttforge-workshop: /games/puttforge-workshop/thumbnail.jpg
Added game: Puttforge Workshop (Workshop,Sports,Puzzle)
Preserving manual image path for retro-game-tune-quiz: /games/retro-game-tune-quiz/Public/upload/6177/53fe872815c9a.jpeg
Preserving manual thumbnail path for retro-game-tune-quiz: /games/retro-game-tune-quiz/Public/upload/6177/53fe872815c9a.jpeg
Added game: Retro Game Tune Quiz (Quiz)
Preserving manual image path for rhythm-starlane: /games/rhythm-starlane/thumbnail.jpg
Preserving manual thumbnail path for rhythm-starlane: /games/rhythm-starlane/thumbnail.jpg
Added game: Rhythm Starlane 节奏星轨 (Music,Rhythm)
Preserving manual image path for room-escape-reaction: /games/room-escape-reaction/img/9gloading.png
Preserving manual thumbnail path for room-escape-reaction: /games/room-escape-reaction/img/9gloading.png
Added game: Room Escape Reaction (Arcade)
Preserving manual image path for save-the-sperm: /games/save-the-sperm/icon.png
Preserving manual thumbnail path for save-the-sperm: /games/save-the-sperm/icon.png
Added game: Save the Sperm (Arcade)
Preserving manual image path for sea-treasure-match: /games/sea-treasure-match/kaixinlian.jpg
Preserving manual thumbnail path for sea-treasure-match: /games/sea-treasure-match/kaixinlian.jpg
Added game: Sea Treasure Match (Puzzle)
Preserving manual image path for secret-admirer-quiz: /games/secret-admirer-quiz/icon.png
Preserving manual thumbnail path for secret-admirer-quiz: /games/secret-admirer-quiz/icon.png
Preserving manual cover path for secret-admirer-quiz: /games/secret-admirer-quiz/icon.png
Added game: Secret Admirer Quiz (Personality)
Preserving manual image path for sect-of-blades: /games/sect-of-blades/thumbnail.jpg
Preserving manual thumbnail path for sect-of-blades: /games/sect-of-blades/thumbnail.jpg
Added game: Sect of Blades 门派恩怨录 (Story,Wuxia,Adventure)
Preserving manual image path for shadowspire-ninja: /games/shadowspire-ninja/thumbnail.jpg
Preserving manual thumbnail path for shadowspire-ninja: /games/shadowspire-ninja/thumbnail.jpg
Added game: Shadowspire Ninja 影峰登天 (Action,Platformer,Guizang)
Preserving manual image path for silkline-swing: /games/silkline-swing/thumbnail.jpg
Preserving manual thumbnail path for silkline-swing: /games/silkline-swing/thumbnail.jpg
Added game: Silkline Swing 丝线荡跃 (Action,Physics,Platformer,Canvas,Guizang)
Preserving manual image path for sky-city-flight: /games/sky-city-flight/icon.png
Preserving manual thumbnail path for sky-city-flight: /games/sky-city-flight/icon.png
Preserving manual cover path for sky-city-flight: /games/sky-city-flight/icon.png
Added game: Sky City Flight (Action)
Preserving manual image path for skyscraper-stack: /games/skyscraper-stack/icon.png
Preserving manual thumbnail path for skyscraper-stack: /games/skyscraper-stack/icon.png
Added game: Skyscraper Stack (Casual)
Preserving manual image path for sling-siege: /games/sling-siege/thumbnail.jpg
Preserving manual thumbnail path for sling-siege: /games/sling-siege/thumbnail.jpg
Added game: Sling Siege 弹弓拆塔记 (Physics,Puzzle)
Preserving manual image path for smartphone-shooter: /games/smartphone-shooter/icon.png
Preserving manual thumbnail path for smartphone-shooter: /games/smartphone-shooter/icon.png
Added game: Smartphone Shooter (Arcade)
Preserving manual image path for snake-classic: /games/snake-classic/cover.svg
Preserving manual thumbnail path for snake-classic: /games/snake-classic/cover.svg
Added game: Snake Game (Arcade)
Preserving manual image path for snake-arena-multiplayer: /games/snake-arena-multiplayer/snake-arena.svg
Preserving manual thumbnail path for snake-arena-multiplayer: /games/snake-arena-multiplayer/snake-arena.svg
Added game: Snake Arena (Action)
Preserving manual image path for snowbound-manor: /games/snowbound-manor/thumbnail.jpg
Preserving manual thumbnail path for snowbound-manor: /games/snowbound-manor/thumbnail.jpg
Added game: Snowbound Manor 雪困山庄 (Story,Mystery,Detective)
Preserving manual image path for soccer-dash: /games/soccer-dash/icon.jpg
Preserving manual thumbnail path for soccer-dash: /games/soccer-dash/icon.jpg
Added game: Soccer Dash (Sports)
Preserving manual image path for space-shooter-game: /games/space-shooter-game/thumbnail.svg
Preserving manual thumbnail path for space-shooter-game: /games/space-shooter-game/thumbnail.svg
Added game: Space Shooter (Action)
Preserving manual image path for stack-wood-game: /games/stack-wood-game/icon.png
Preserving manual thumbnail path for stack-wood-game: /games/stack-wood-game/icon.png
Preserving manual cover path for stack-wood-game: /games/stack-wood-game/icon.png
Added game: Stack Wood Game (Puzzle)
Preserving manual image path for starfall-bulwark: /games/starfall-bulwark/thumbnail.jpg
Preserving manual thumbnail path for starfall-bulwark: /games/starfall-bulwark/thumbnail.jpg
Added game: Starfall Bulwark (Strategy)
Preserving manual image path for steps-of-wonder-puzzle: /games/steps-of-wonder-puzzle/cover.svg
Preserving manual thumbnail path for steps-of-wonder-puzzle: /games/steps-of-wonder-puzzle/cover.svg
Added game: Steps of Wonder (Puzzle)
Preserving manual image path for stock-trader-pro: /games/stock-trader-pro/logo.jpg
Preserving manual thumbnail path for stock-trader-pro: /games/stock-trader-pro/logo.jpg
Added game: Stock Trader Pro (Strategy)
Preserving manual image path for super-chromosome-puzzle: /games/super-chromosome-puzzle/icon.png
Preserving manual thumbnail path for super-chromosome-puzzle: /games/super-chromosome-puzzle/icon.png
Added game: Super Chromosome (Puzzle)
Preserving manual image path for relationship-loyalty-test: /games/relationship-loyalty-test/cggl.jpg
Preserving manual thumbnail path for relationship-loyalty-test: /games/relationship-loyalty-test/cggl.jpg
Added game: Relationship Loyalty Test (Quiz)
Preserving manual image path for super-shooter-football: /games/super-shooter-football/share.png
Preserving manual thumbnail path for super-shooter-football: /games/super-shooter-football/share.png
Added game: Super Shooter (Sports)
Preserving manual image path for sword-shrine-guardian: /games/sword-shrine-guardian/thumbnail.jpg
Preserving manual thumbnail path for sword-shrine-guardian: /games/sword-shrine-guardian/thumbnail.jpg
Added game: Sword Shrine Guardian (Action)
Preserving manual image path for tap-frenzy: /games/tap-frenzy/img/mm.jpg
Preserving manual thumbnail path for tap-frenzy: /games/tap-frenzy/img/mm.jpg
Added game: Tap Frenzy (Arcade)
Preserving manual image path for tetris-classic: /games/tetris-classic/cover.svg
Preserving manual thumbnail path for tetris-classic: /games/tetris-classic/cover.svg
Added game: Tetris (Puzzle)
Preserving manual image path for thirty-day-startup: /games/thirty-day-startup/thumbnail.jpg
Preserving manual thumbnail path for thirty-day-startup: /games/thirty-day-startup/thumbnail.jpg
Added game: Thirty Days of Startup 初创三十天 (Story,Workplace,Simulation)
Preserving manual image path for tickle-frenzy: /games/tickle-frenzy/naoyang.jpg
Preserving manual thumbnail path for tickle-frenzy: /games/tickle-frenzy/naoyang.jpg
Added game: Tickle Frenzy (Arcade)
Preserving manual image path for tidemark: /games/tidemark/thumbnail.jpg
Preserving manual thumbnail path for tidemark: /games/tidemark/thumbnail.jpg
Added game: Tidemark (Strategy)
Preserving manual image path for tightrope-walker: /games/tightrope-walker/img/9gloading.png
Preserving manual thumbnail path for tightrope-walker: /games/tightrope-walker/img/9gloading.png
Added game: Tightrope Walker (Arcade)
Preserving manual image path for tile-tap-rush: /games/tile-tap-rush/icon.jpg
Preserving manual thumbnail path for tile-tap-rush: /games/tile-tap-rush/icon.jpg
Added game: Tile Tap Rush (Arcade)
Preserving manual image path for tiltmaze-workshop: /games/tiltmaze-workshop/thumbnail.jpg
Preserving manual thumbnail path for tiltmaze-workshop: /games/tiltmaze-workshop/thumbnail.jpg
Added game: Tiltmaze Workshop (Workshop)
Preserving manual image path for time-travel-quiz: /games/time-travel-quiz/icon.png
Preserving manual thumbnail path for time-travel-quiz: /games/time-travel-quiz/icon.png
Added game: Time Travel Quiz (Quiz)
Preserving manual image path for tower-defense-strategy: /games/tower-defense-strategy/cover.svg
Preserving manual thumbnail path for tower-defense-strategy: /games/tower-defense-strategy/cover.svg
Added game: Tower Defense (Strategy)
Preserving manual image path for twin-tempo-arena: /games/twin-tempo-arena/thumbnail.jpg
Preserving manual thumbnail path for twin-tempo-arena: /games/twin-tempo-arena/thumbnail.jpg
Added game: Twin Tempo Arena 双生擂台 (Action,Fighting,Local Multiplayer,Guizang)
Preserving manual image path for twins-match-up: /games/twins-match-up/logo.jpg
Preserving manual thumbnail path for twins-match-up: /games/twins-match-up/logo.jpg
Added game: Twins Match Up (Puzzle)
Preserving manual image path for vanta-nine: /games/vanta-nine/thumbnail.jpg
Preserving manual thumbnail path for vanta-nine: /games/vanta-nine/thumbnail.jpg
Added game: Vanta Nine 万塔九号 (Story,Sci-Fi,Adventure)
Preserving manual image path for western-showdown-trio: /games/western-showdown-trio/thumbnail.jpg
Preserving manual thumbnail path for western-showdown-trio: /games/western-showdown-trio/thumbnail.jpg
Added game: Western Showdown Trio 西部决斗三连 (Duel,Action,Reaction,Local Multiplayer,Guizang)
Preserving manual image path for whisper-heist: /games/whisper-heist/thumbnail.jpg
Preserving manual thumbnail path for whisper-heist: /games/whisper-heist/thumbnail.jpg
Added game: Whisper Heist 声息窃影 (Stealth,Action,Guizang)
Preserving manual image path for wildflower-picker: /games/wildflower-picker/icon.png
Preserving manual thumbnail path for wildflower-picker: /games/wildflower-picker/icon.png
Added game: Wildflower Picker (Casual)
Successfully wrote 132 games to /mnt/tos/workspace/packages/app/public/games.json
Games list built from metadata source successfully!
Build games list completed successfully!
```

### 2.4 npm run validate:games（exit 0）

```text

> lightgame-monorepo@1.1.0 validate:games
> node scripts/validate-games.js

✅ All games passed validation. Total: 132
```

### 2.5 node .scratch/regen-sitemap.mjs（exit 0）

```text
sitemap regenerated: 133 urls (132 games)
```

### 2.6 npm run lint（exit 0）

```text

> lightgame-monorepo@1.1.0 lint
> npm run lint --workspace=packages/app


> lightgame@0.1.0 lint
> eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0
```

### 2.7 npm run test（exit 0）

```text

> lightgame-monorepo@1.1.0 test
> npm run test --workspace=packages/app


> lightgame@0.1.0 test
> vitest run


 RUN  v1.6.1 /mnt/tos/workspace/packages/app

 ✓ src/services/__tests__/favoriteLists.test.ts  (20 tests) 8ms
 ✓ src/services/__tests__/browseFilters.test.ts  (24 tests) 18ms
 ✓ src/services/__tests__/compareService.test.ts  (13 tests) 9ms
 ✓ src/services/__tests__/weeklyActivity.test.ts  (17 tests) 17ms
 ✓ src/services/__tests__/reviewStorage.test.ts  (16 tests) 7ms
 ✓ src/services/__tests__/recommendationEngine.test.ts  (13 tests) 9ms
 ✓ src/services/__tests__/backupService.test.ts  (13 tests) 7ms
 ✓ src/services/__tests__/searchService.test.ts  (18 tests) 12ms
 ✓ src/services/__tests__/progressStorage.test.ts  (18 tests) 112ms
stderr | src/services/__tests__/progressStorage.test.ts > localStorage persistence > loadProgress returns default on corrupt JSON
Error loading progress: SyntaxError: Expected property name or '}' in JSON at position 1 (line 1 column 2)
    at JSON.parse (<anonymous>)
    at loadProgress (/mnt/tos/workspace/packages/app/src/services/progressStorage.ts:42:33)
    at /mnt/tos/workspace/packages/app/src/services/__tests__/progressStorage.test.ts:171:12
    at runTest (file:///mnt/tos/workspace/node_modules/@vitest/runner/dist/index.js:781:11)
    at runSuite (file:///mnt/tos/workspace/node_modules/@vitest/runner/dist/index.js:909:15)
    at runSuite (file:///mnt/tos/workspace/node_modules/@vitest/runner/dist/index.js:909:15)
    at runFiles (file:///mnt/tos/workspace/node_modules/@vitest/runner/dist/index.js:958:5)
    at startTests (file:///mnt/tos/workspace/node_modules/@vitest/runner/dist/index.js:967:3)
    at file:///mnt/tos/workspace/node_modules/vitest/dist/chunks/runtime-runBaseTests.oAvMKtQC.js:116:7
    at withEnv (file:///mnt/tos/workspace/node_modules/vitest/dist/chunks/runtime-runBaseTests.oAvMKtQC.js:83:5)

stderr | src/services/__tests__/progressStorage.test.ts > localStorage persistence > saveProgress does not throw on storage error
Error saving progress: Error: quota
    at Object.<anonymous> (/mnt/tos/workspace/packages/app/src/services/__tests__/progressStorage.test.ts:184:72)
    at Object.mockCall (file:///mnt/tos/workspace/node_modules/@vitest/spy/dist/index.js:50:17)
    at Object.setItem (file:///mnt/tos/workspace/node_modules/tinyspy/dist/index.js:42:80)
    at saveProgress (/mnt/tos/workspace/packages/app/src/services/progressStorage.ts:50:18)
    at /mnt/tos/workspace/packages/app/src/services/__tests__/progressStorage.test.ts:185:18
    at Proxy.assertThrows (/mnt/tos/workspace/node_modules/chai/lib/chai/core/assertions.js:2644:7)
    at Proxy.methodWrapper (/mnt/tos/workspace/node_modules/chai/lib/chai/utils/addMethod.js:57:25)
    at Proxy.<anonymous> (file:///mnt/tos/workspace/node_modules/@vitest/expect/dist/index.js:850:16)
    at Proxy.overwritingMethodWrapper (/mnt/tos/workspace/node_modules/chai/lib/chai/utils/overwriteMethod.js:78:33)
    at Proxy.<anonymous> (file:///mnt/tos/workspace/node_modules/@vitest/expect/dist/index.js:1324:19)

 ✓ src/services/__tests__/playerProfile.test.ts  (9 tests) 6ms
 ✓ src/services/__tests__/storyProgress.test.ts  (9 tests) 7ms
 ✓ src/services/__tests__/achievementEngine.test.ts  (11 tests) 6ms
 ✓ src/i18n/__tests__/i18n.test.ts  (11 tests) 7ms
 ✓ src/services/__tests__/workshopRecords.test.ts  (9 tests) 6ms
 ✓ src/services/__tests__/accessibility.test.ts  (12 tests) 6ms
 ✓ src/services/__tests__/settingsStorage.test.ts  (9 tests) 4ms
 ✓ src/services/__tests__/gameMessageProtocol.test.ts  (9 tests) 4ms
 ✓ src/services/__tests__/duelRecords.test.ts  (4 tests) 5ms
 ✓ src/services/__tests__/format.test.ts  (9 tests) 8ms

 Test Files  19 passed (19)
      Tests  244 passed (244)
   Start at  13:30:26
   Duration  60.59s (transform 1.95s, setup 2ms, collect 11.05s, tests 258ms, environment 3ms, prepare 118.37s)
```

### 2.8 npm run build（exit 0）

```text

> lightgame-monorepo@1.1.0 build
> npm run sync-games && npm run build --workspace=packages/app


> lightgame-monorepo@1.1.0 sync-games
> node scripts/sync-games.js

🔄 Source: packages/games/ → Target: packages/app/public/games/

🎮 Syncing games by metadata (local copy + iframe wrapper)...
📦 Copied local game: abyss-reaper
📦 Copied local game: age-test-memory-game
📦 Copied local game: air-strike-battle
📦 Copied local game: aqua-conduit
📦 Copied local game: beat-the-cat
📦 Copied local game: beat-the-tiger-game
📦 Copied local game: black-tiles-game
📦 Copied local game: bouncy-block
📦 Copied local game: bridgewright
📦 Copied local game: bubble-pop-game
📦 Copied local game: picture-puzzle-challenge
📦 Copied local game: ocd-challenge-2
📦 Copied local game: bun-eating-contest
📦 Copied local game: bunny-challenge
📦 Copied local game: car-crash-rally
📦 Copied local game: card-duel-arena
📦 Copied local game: dot-eater-arcade
📦 Copied local game: cash-catch-rush
📦 Copied local game: cat-multiverse
📦 Copied local game: ceo-fortune-quiz
📦 Copied local game: color-brain-challenge
📦 Copied local game: cratecraft-workshop
📦 Copied local game: crucible-atelier
📦 Copied local game: cube-tetris-game
📦 Copied local game: danger-ranger
📦 Copied local game: danmaku-shrine
📦 Copied local game: dark-fairytales
📦 Copied local game: day-loop
📦 Copied local game: deep-catch-saga
📦 Copied local game: dodge-police-18s
📦 Copied local game: dodge-the-lover
📦 Copied local game: dots-mania
📦 Copied local game: dream-merge-2048
📦 Copied local game: duel-tank-arena
📦 Copied local game: moon-landing-challenge
📦 Copied local game: echo-hour
📦 Copied local game: egyptian-iq-test
📦 Copied local game: emberpin
📦 Copied local game: face-pair-match
📦 Copied local game: fiery-dragon
📦 Copied local game: find-the-different-face
📦 Copied local game: five-in-row-master
📦 Copied local game: fly-higher-challenge
📦 Copied local game: fortune-money-game
📦 Copied local game: fortune-quiz-game
📦 Copied local game: frostpuck-arena
📦 Copied local game: geography-collection-game
📦 Copied local game: dragon-rescue-mission
📦 Copied local game: glass-orchard
📦 Copied local game: glyphbeast-trail
📦 Copied local game: gold-miner
📦 Copied local game: hit-me-game
📦 Copied local game: hive-io
📦 Copied local game: how-many-hits
📦 Copied local game: hyper-gunner
📦 Copied local game: ice-bucket-challenge
📦 Copied local game: dont-die-challenge
📦 Copied local game: ironwright-arena
📦 Copied local game: island-quiz-game
📦 Copied local game: laser-defense
📦 Copied local game: last-bus
📦 Copied local game: leapforge-workshop
📦 Copied local game: lexicon-bastion
📦 Copied local game: light-bulb-puzzle
📦 Copied local game: lumberjack-tap
📦 Copied local game: marble-relay-workshop
📦 Copied local game: mind-reader-game
📦 Copied local game: monster-shooter-rush
📦 Copied local game: moon-rabbit-jump
📦 Copied local game: mountain-whispers
📦 Copied local game: mummy-maze-escape
📦 Copied local game: name-duel
📦 Copied local game: nebula-run
📦 Copied local game: nerve-cat-launch
📦 Copied local game: numa-grid-workshop
📦 Copied local game: orbit-kart-grand-prix
📦 Copied local game: orchard-fusion
📦 Copied local game: pacman-classic
📦 Copied local game: peach-catch-frenzy
📦 Copied local game: pearl-pop-cascade
📦 Copied local game: peek-and-pop
📦 Copied local game: penta-patch-workshop
📦 Copied local game: pink-blue-love-match
📦 Copied local game: pinlight-workshop
📦 Copied local game: pong-duel-plus
📦 Copied local game: pop-star-tap
📦 Copied local game: prism-paths
📦 Copied local game: prison-memory-match
📦 Copied local game: prison-whack
📦 Copied local game: puttforge-workshop
📦 Copied local game: retro-game-tune-quiz
📦 Copied local game: rhythm-starlane
📦 Copied local game: room-escape-reaction
📦 Copied local game: save-the-sperm
📦 Copied local game: sea-treasure-match
📦 Copied local game: secret-admirer-quiz
📦 Copied local game: sect-of-blades
📦 Copied local game: shadowspire-ninja
📦 Copied local game: silkline-swing
📦 Copied local game: sky-city-flight
📦 Copied local game: skyscraper-stack
📦 Copied local game: sling-siege
📦 Copied local game: smartphone-shooter
📦 Copied local game: snake-classic
📦 Copied local game: snake-arena-multiplayer
📦 Copied local game: snowbound-manor
📦 Copied local game: soccer-dash
📦 Copied local game: space-shooter-game
📦 Copied local game: stack-wood-game
📦 Copied local game: starfall-bulwark
📦 Copied local game: steps-of-wonder-puzzle
📦 Copied local game: stock-trader-pro
📦 Copied local game: super-chromosome-puzzle
📦 Copied local game: relationship-loyalty-test
📦 Copied local game: super-shooter-football
📦 Copied local game: sword-shrine-guardian
📦 Copied local game: tap-frenzy
📦 Copied local game: tetris-classic
📦 Copied local game: thirty-day-startup
📦 Copied local game: tickle-frenzy
📦 Copied local game: tidemark
📦 Copied local game: tightrope-walker
📦 Copied local game: tile-tap-rush
📦 Copied local game: tiltmaze-workshop
📦 Copied local game: time-travel-quiz
📦 Copied local game: tower-defense-strategy
📦 Copied local game: twin-tempo-arena
📦 Copied local game: twins-match-up
📦 Copied local game: vanta-nine
📦 Copied local game: western-showdown-trio
📦 Copied local game: whisper-heist
📦 Copied local game: wildflower-picker
✅ Done. Local copied: 132, Iframe wrapped: 0

> lightgame@0.1.0 prebuild
> node scripts/build-games-list.js

Building games list from metadata source...
Loaded 132 existing games for manual path preservation
Found 132 potential game directories in metadata source
Preserving manual image path for abyss-reaper: /games/abyss-reaper/thumbnail.jpg
Preserving manual thumbnail path for abyss-reaper: /games/abyss-reaper/thumbnail.jpg
Added game: Abyss Reaper 暗渊割草者 (Action,Roguelite)
Preserving manual image path for age-test-memory-game: /games/age-test-memory-game/icon.png
Preserving manual thumbnail path for age-test-memory-game: /games/age-test-memory-game/icon.png
Preserving manual cover path for age-test-memory-game: /games/age-test-memory-game/icon.png
Added game: Age Test Memory Game (Puzzle)
Preserving manual image path for air-strike-battle: /games/air-strike-battle/icon.png
Preserving manual thumbnail path for air-strike-battle: /games/air-strike-battle/icon.png
Preserving manual cover path for air-strike-battle: /games/air-strike-battle/icon.png
Added game: Air Strike Battle (Action)
Preserving manual image path for aqua-conduit: /games/aqua-conduit/thumbnail.jpg
Preserving manual thumbnail path for aqua-conduit: /games/aqua-conduit/thumbnail.jpg
Added game: Aqua Conduit 水脉连环 (Puzzle,Logic,Relaxing,Guizang)
Preserving manual image path for beat-the-cat: /games/beat-the-cat/images/dbsjm.jpg
Preserving manual thumbnail path for beat-the-cat: /games/beat-the-cat/cover.svg
Added game: Beat the Cat (Casual)
Preserving manual image path for beat-the-tiger-game: /games/beat-the-tiger-game/icon.png
Preserving manual thumbnail path for beat-the-tiger-game: /games/beat-the-tiger-game/icon.png
Preserving manual cover path for beat-the-tiger-game: /games/beat-the-tiger-game/icon.png
Added game: Beat the Tiger (Action)
Preserving manual image path for black-tiles-game: /games/black-tiles-game/logo.png
Preserving manual thumbnail path for black-tiles-game: /games/black-tiles-game/logo.png
Added game: Black Tiles Game (Puzzle)
Preserving manual image path for bouncy-block: /games/bouncy-block/tanli.png
Preserving manual thumbnail path for bouncy-block: /games/bouncy-block/tanli.png
Added game: Bouncy Block (Action)
Preserving manual image path for bridgewright: /games/bridgewright/thumbnail.jpg
Preserving manual thumbnail path for bridgewright: /games/bridgewright/thumbnail.jpg
Added game: Bridgewright 造桥匠 (Puzzle,Physics,Simulation,Guizang)
Preserving manual image path for bubble-pop-game: /games/bubble-pop-game/icon.png
Preserving manual thumbnail path for bubble-pop-game: /games/bubble-pop-game/icon.png
Added game: Bubble Pop Game (Puzzle)
Preserving manual image path for picture-puzzle-challenge: /games/picture-puzzle-challenge/item0.jpg
Preserving manual thumbnail path for picture-puzzle-challenge: /games/picture-puzzle-challenge/item0.jpg
Added game: Picture Puzzle Challenge (Puzzle)
Preserving manual image path for ocd-challenge-2: /games/ocd-challenge-2/icon.png
Preserving manual thumbnail path for ocd-challenge-2: /games/ocd-challenge-2/icon.png
Added game: OCD Challenge 2 (Puzzle)
Preserving manual image path for bun-eating-contest: /games/bun-eating-contest/icon.png
Preserving manual thumbnail path for bun-eating-contest: /games/bun-eating-contest/icon.png
Added game: Bun Eating Contest (Casual)
Preserving manual image path for bunny-challenge: /games/bunny-challenge/img/01.jpg
Preserving manual thumbnail path for bunny-challenge: /games/bunny-challenge/cover.svg
Added game: Bunny Challenge (Casual)
Preserving manual image path for car-crash-rally: /games/car-crash-rally/hczz.png
Preserving manual thumbnail path for car-crash-rally: /games/car-crash-rally/hczz.png
Added game: Car Crash Rally (Racing)
Preserving manual image path for card-duel-arena: /games/card-duel-arena/thumbnail.jpg
Preserving manual thumbnail path for card-duel-arena: /games/card-duel-arena/thumbnail.jpg
Added game: Card Duel Arena 斗牌竞技场 (Card,Strategy,Duel,Local Multiplayer,Guizang)
Preserving manual image path for dot-eater-arcade: /games/dot-eater-arcade/icon.png
Preserving manual thumbnail path for dot-eater-arcade: /games/dot-eater-arcade/icon.png
Added game: Dot Eater (Arcade)
Preserving manual image path for cash-catch-rush: /games/cash-catch-rush/files/caishen.jpg
Preserving manual thumbnail path for cash-catch-rush: /games/cash-catch-rush/files/caishen.jpg
Added game: Cash Catch Rush (Arcade)
Preserving manual image path for cat-multiverse: /games/cat-multiverse/thumbnail.jpg
Preserving manual thumbnail path for cat-multiverse: /games/cat-multiverse/thumbnail.jpg
Added game: Cat's Multiverse 猫的多重宇宙 (Story,Comedy,Adventure)
Preserving manual image path for ceo-fortune-quiz: /games/ceo-fortune-quiz/icon.png
Preserving manual thumbnail path for ceo-fortune-quiz: /games/ceo-fortune-quiz/icon.png
Added game: CEO Fortune Quiz (Quiz)
Preserving manual image path for color-brain-challenge: /games/color-brain-challenge/logo.jpg
Preserving manual thumbnail path for color-brain-challenge: /games/color-brain-challenge/logo.jpg
Added game: Color Brain Challenge (Puzzle)
Preserving manual image path for cratecraft-workshop: /games/cratecraft-workshop/thumbnail.jpg
Preserving manual thumbnail path for cratecraft-workshop: /games/cratecraft-workshop/thumbnail.jpg
Added game: Cratecraft Workshop (Workshop,Puzzle,Sokoban)
Preserving manual image path for crucible-atelier: /games/crucible-atelier/thumbnail.jpg
Preserving manual thumbnail path for crucible-atelier: /games/crucible-atelier/thumbnail.jpg
Added game: Crucible Atelier 坩埚炼金坊 (Guizang,Idle,Alchemy)
Preserving manual image path for cube-tetris-game: /games/cube-tetris-game/share.png
Preserving manual thumbnail path for cube-tetris-game: /games/cube-tetris-game/share.png
Added game: Cube Tetris Game (Puzzle)
Preserving manual image path for danger-ranger: /games/danger-ranger/logo.JPG
Preserving manual thumbnail path for danger-ranger: /games/danger-ranger/logo.JPG
Added game: Danger Ranger (Action)
Preserving manual image path for danmaku-shrine: /games/danmaku-shrine/thumbnail.jpg
Preserving manual thumbnail path for danmaku-shrine: /games/danmaku-shrine/thumbnail.jpg
Added game: Danmaku Shrine 弹幕魔境 (Action,Shmup)
Preserving manual image path for dark-fairytales: /games/dark-fairytales/thumbnail.jpg
Preserving manual thumbnail path for dark-fairytales: /games/dark-fairytales/thumbnail.jpg
Added game: Dark Fairytales 黑暗童话集 (Story,Fantasy,Anthology)
Preserving manual image path for day-loop: /games/day-loop/thumbnail.jpg
Preserving manual thumbnail path for day-loop: /games/day-loop/thumbnail.jpg
Added game: The Nth Day 同一天的第 N 次轮回 (Story,Sci-Fi,Mystery)
Preserving manual image path for deep-catch-saga: /games/deep-catch-saga/thumbnail.jpg
Preserving manual thumbnail path for deep-catch-saga: /games/deep-catch-saga/thumbnail.jpg
Added game: Deep Catch Saga 深海垂钓记 (Casual,Sim)
Preserving manual image path for dodge-police-18s: /games/dodge-police-18s/gqtz.png
Preserving manual thumbnail path for dodge-police-18s: /games/dodge-police-18s/gqtz.png
Added game: Dodge Police 18s (Action)
Preserving manual image path for dodge-the-lover: /games/dodge-the-lover/fkfzm.png
Preserving manual thumbnail path for dodge-the-lover: /games/dodge-the-lover/fkfzm.png
Added game: Dodge the Lover (Action)
Preserving manual image path for dots-mania: /games/dots-mania/icon.jpg
Preserving manual thumbnail path for dots-mania: /games/dots-mania/icon.jpg
Added game: Dots Mania (Puzzle)
Preserving manual image path for dream-merge-2048: /games/dream-merge-2048/icon.png
Preserving manual thumbnail path for dream-merge-2048: /games/dream-merge-2048/icon.png
Added game: Dream Merge 2048 (Puzzle)
Preserving manual image path for duel-tank-arena: /games/duel-tank-arena/thumbnail.jpg
Preserving manual thumbnail path for duel-tank-arena: /games/duel-tank-arena/thumbnail.jpg
Added game: Duel Tank Arena 钢铁前线 (Action,Shooting,Local Multiplayer,Duel)
Preserving manual image path for moon-landing-challenge: /games/moon-landing-challenge/icon.png
Preserving manual thumbnail path for moon-landing-challenge: /games/moon-landing-challenge/icon.png
Added game: Moon Landing Challenge (Action)
Preserving manual image path for echo-hour: /games/echo-hour/thumbnail.jpg
Preserving manual thumbnail path for echo-hour: /games/echo-hour/thumbnail.jpg
Added game: Echo Hour 回声之时 (Puzzle,Platformer,Time,Guizang)
Preserving manual image path for egyptian-iq-test: /games/egyptian-iq-test/logo.png
Preserving manual thumbnail path for egyptian-iq-test: /games/egyptian-iq-test/logo.png
Added game: Egyptian IQ Test (Puzzle)
Preserving manual image path for emberpin: /games/emberpin/thumbnail.jpg
Preserving manual thumbnail path for emberpin: /games/emberpin/thumbnail.jpg
Added game: Emberpin 余烬弹珠台 (Arcade,Pinball,Physics,Guizang)
Preserving manual image path for face-pair-match: /games/face-pair-match/img/icon.png
Preserving manual thumbnail path for face-pair-match: /games/face-pair-match/img/icon.png
Added game: Face Pair Match (Puzzle)
Preserving manual image path for fiery-dragon: /games/fiery-dragon/logo.JPG
Preserving manual thumbnail path for fiery-dragon: /games/fiery-dragon/logo.JPG
Added game: Fiery Dragon (Action)
Preserving manual image path for find-the-different-face: /games/find-the-different-face/icon.png
Preserving manual thumbnail path for find-the-different-face: /games/find-the-different-face/icon.png
Added game: Find the Different Face (Puzzle)
Preserving manual image path for five-in-row-master: /games/five-in-row-master/thumbnail.jpg
Preserving manual thumbnail path for five-in-row-master: /games/five-in-row-master/thumbnail.jpg
Added game: Five in Row Master 五子棋大师 (Duel,Board Game,Strategy,Turn-Based,Guizang)
Preserving manual image path for fly-higher-challenge: /games/fly-higher-challenge/icon.png
Preserving manual thumbnail path for fly-higher-challenge: /games/fly-higher-challenge/icon.png
Preserving manual cover path for fly-higher-challenge: /games/fly-higher-challenge/icon.png
Added game: Fly Higher Challenge (Action)
Preserving manual image path for fortune-money-game: /games/fortune-money-game/logo.jpg
Preserving manual thumbnail path for fortune-money-game: /games/fortune-money-game/logo.jpg
Added game: Fortune Money Game (Casual)
Preserving manual image path for fortune-quiz-game: /games/fortune-quiz-game/icon.jpg
Preserving manual thumbnail path for fortune-quiz-game: /games/fortune-quiz-game/icon.jpg
Preserving manual cover path for fortune-quiz-game: /games/fortune-quiz-game/icon.jpg
Added game: Fortune Quiz Game (Puzzle,Quiz)
Preserving manual image path for frostpuck-arena: /games/frostpuck-arena/thumbnail.jpg
Preserving manual thumbnail path for frostpuck-arena: /games/frostpuck-arena/thumbnail.jpg
Added game: Frostpuck Arena 霜锋冰球 (Sports,Physics,Guizang)
Preserving manual image path for geography-collection-game: /games/geography-collection-game/icon.png
Preserving manual thumbnail path for geography-collection-game: /games/geography-collection-game/icon.png
Preserving manual cover path for geography-collection-game: /games/geography-collection-game/icon.png
Added game: Baba Game (Casual,Geography,Collection)
Preserving manual image path for dragon-rescue-mission: /games/dragon-rescue-mission/blglez.png
Preserving manual thumbnail path for dragon-rescue-mission: /games/dragon-rescue-mission/cover.svg
Added game: Dragon Rescue Mission (Action)
Preserving manual image path for glass-orchard: /games/glass-orchard/thumbnail.jpg
Preserving manual thumbnail path for glass-orchard: /games/glass-orchard/thumbnail.jpg
Added game: Glass Orchard 玻璃果园 (Story,Mystery,Adventure)
Preserving manual image path for glyphbeast-trail: /games/glyphbeast-trail/thumbnail.jpg
Preserving manual thumbnail path for glyphbeast-trail: /games/glyphbeast-trail/thumbnail.jpg
Added game: Glyphbeast: Sixfold Trail 符兽六道 (RPG,Turn-Based,Monster Taming,Guizang)
Preserving manual image path for gold-miner: /games/gold-miner/ba.png
Preserving manual thumbnail path for gold-miner: /games/gold-miner/ba.png
Added game: Gold Miner (Action,Puzzle)
Preserving manual image path for hit-me-game: /games/hit-me-game/icon.png
Preserving manual thumbnail path for hit-me-game: /games/hit-me-game/icon.png
Added game: Hit Me! (Action)
Preserving manual image path for hive-io: /games/hive-io/thumbnail.jpg
Preserving manual thumbnail path for hive-io: /games/hive-io/thumbnail.jpg
Added game: Hive IO 蜂巢大作战 (Arcade,IO)
Preserving manual image path for how-many-hits: /games/how-many-hits/icon.png
Preserving manual thumbnail path for how-many-hits: /games/how-many-hits/icon.png
Added game: How Many Hits? (Arcade)
Preserving manual image path for hyper-gunner: /games/hyper-gunner/icon.png
Preserving manual thumbnail path for hyper-gunner: /games/hyper-gunner/icon.png
Added game: Hyper Gunner (Action)
Preserving manual image path for ice-bucket-challenge: /games/ice-bucket-challenge/img/bg.png
Preserving manual thumbnail path for ice-bucket-challenge: /games/ice-bucket-challenge/img/bg.png
Added game: Ice Bucket Challenge (Action,Casual)
Preserving manual image path for dont-die-challenge: /games/dont-die-challenge/460.jpg
Preserving manual thumbnail path for dont-die-challenge: /games/dont-die-challenge/460.jpg
Added game: Don't Die Challenge (Action)
Preserving manual image path for ironwright-arena: /games/ironwright-arena/thumbnail.jpg
Preserving manual thumbnail path for ironwright-arena: /games/ironwright-arena/thumbnail.jpg
Added game: Ironwright Arena 锻甲机斗场 (Action,Mecha,Boss Rush,Guizang)
Preserving manual image path for island-quiz-game: /games/island-quiz-game/resource/1.jpg
Preserving manual thumbnail path for island-quiz-game: /games/island-quiz-game/resource/1.jpg
Added game: Island Quiz Game (Puzzle)
Preserving manual image path for laser-defense: /games/laser-defense/ds/title.jpg
Preserving manual thumbnail path for laser-defense: /games/laser-defense/static/icon.png
Added game: Laser Defense (Action)
Preserving manual image path for last-bus: /games/last-bus/thumbnail.jpg
Preserving manual thumbnail path for last-bus: /games/last-bus/thumbnail.jpg
Added game: The Last Bus 末班车 (Story,Urban Legend,Mystery)
Preserving manual image path for leapforge-workshop: /games/leapforge-workshop/thumbnail.jpg
Preserving manual thumbnail path for leapforge-workshop: /games/leapforge-workshop/thumbnail.jpg
Added game: Leapforge Workshop (Workshop,Platformer,Puzzle)
Preserving manual image path for lexicon-bastion: /games/lexicon-bastion/thumbnail.jpg
Preserving manual thumbnail path for lexicon-bastion: /games/lexicon-bastion/thumbnail.jpg
Added game: Lexicon Bastion 词垒防线 (Typing,Arcade,Defense,Guizang)
Preserving manual image path for light-bulb-puzzle: /games/light-bulb-puzzle/img/icon.png
Preserving manual thumbnail path for light-bulb-puzzle: /games/light-bulb-puzzle/img/icon.png
Preserving manual cover path for light-bulb-puzzle: /games/light-bulb-puzzle/icon.png
Added game: Light Bulb Puzzle (Puzzle)
Preserving manual image path for lumberjack-tap: /games/lumberjack-tap/icon.png
Preserving manual thumbnail path for lumberjack-tap: /games/lumberjack-tap/icon.png
Added game: Lumberjack Tap (Arcade)
Preserving manual image path for marble-relay-workshop: /games/marble-relay-workshop/thumbnail.jpg
Preserving manual thumbnail path for marble-relay-workshop: /games/marble-relay-workshop/thumbnail.jpg
Added game: Marble Relay Workshop (Workshop,Puzzle,Physics)
Preserving manual image path for mind-reader-game: /games/mind-reader-game/images/2.jpg
Preserving manual thumbnail path for mind-reader-game: /games/mind-reader-game/images/2.jpg
Added game: Mind Reader Game (Puzzle)
Preserving manual image path for monster-shooter-rush: /games/monster-shooter-rush/icon.png
Preserving manual thumbnail path for monster-shooter-rush: /games/monster-shooter-rush/icon.png
Added game: Monster Shooter Rush (Action)
Preserving manual image path for moon-rabbit-jump: /games/moon-rabbit-jump/mmttt.png
Preserving manual thumbnail path for moon-rabbit-jump: /games/moon-rabbit-jump/mmttt.png
Added game: Moon Rabbit Jump (Arcade)
Preserving manual image path for mountain-whispers: /games/mountain-whispers/thumbnail.jpg
Preserving manual thumbnail path for mountain-whispers: /games/mountain-whispers/thumbnail.jpg
Added game: Mountain Whispers 山村志怪录 (Story,Folklore,Horror)
Preserving manual image path for mummy-maze-escape: /games/mummy-maze-escape/icon.png
Preserving manual thumbnail path for mummy-maze-escape: /games/mummy-maze-escape/icon.png
Added game: Mummy Maze Escape (Puzzle)
Preserving manual image path for name-duel: /games/name-duel/img/bg1.jpg
Preserving manual thumbnail path for name-duel: /games/name-duel/img/bg1.jpg
Added game: Name Duel (Casual)
Preserving manual image path for nebula-run: /games/nebula-run/thumbnail.jpg
Preserving manual thumbnail path for nebula-run: /games/nebula-run/thumbnail.jpg
Added game: Nebula Run 星窟狂奔 (Action,Runner)
Preserving manual image path for nerve-cat-launch: /games/nerve-cat-launch/icon.png
Preserving manual thumbnail path for nerve-cat-launch: /games/nerve-cat-launch/icon.png
Added game: Nerve Cat Launch (Arcade)
Preserving manual image path for numa-grid-workshop: /games/numa-grid-workshop/thumbnail.jpg
Preserving manual thumbnail path for numa-grid-workshop: /games/numa-grid-workshop/thumbnail.jpg
Added game: Numa Grid Workshop (Workshop)
Preserving manual image path for orbit-kart-grand-prix: /games/orbit-kart-grand-prix/thumbnail.jpg
Preserving manual thumbnail path for orbit-kart-grand-prix: /games/orbit-kart-grand-prix/thumbnail.jpg
Added game: Orbit Kart Grand Prix 星环卡丁大奖赛 (Racing,Action,Guizang)
Preserving manual image path for orchard-fusion: /games/orchard-fusion/thumbnail.jpg
Preserving manual thumbnail path for orchard-fusion: /games/orchard-fusion/thumbnail.jpg
Added game: Orchard Fusion 果园大合成 (Puzzle,Physics)
Preserving manual image path for pacman-classic: /games/pacman-classic/pacman.svg
Preserving manual thumbnail path for pacman-classic: /games/pacman-classic/pacman.svg
Added game: Pac-Man Style Game (Arcade)
Preserving manual image path for peach-catch-frenzy: /games/peach-catch-frenzy/images/0begin.png
Preserving manual thumbnail path for peach-catch-frenzy: /games/peach-catch-frenzy/images/0begin.png
Added game: Peach Catch Frenzy (Casual)
Preserving manual image path for pearl-pop-cascade: /games/pearl-pop-cascade/thumbnail.jpg
Preserving manual thumbnail path for pearl-pop-cascade: /games/pearl-pop-cascade/thumbnail.jpg
Added game: Pearl Pop Cascade 珠光瀑语 (Arcade,Pachinko)
Preserving manual image path for peek-and-pop: /games/peek-and-pop/img/1.jpg
Preserving manual thumbnail path for peek-and-pop: /games/peek-and-pop/img/1.jpg
Added game: Peek and Pop (Arcade)
Preserving manual image path for penta-patch-workshop: /games/penta-patch-workshop/thumbnail.jpg
Preserving manual thumbnail path for penta-patch-workshop: /games/penta-patch-workshop/thumbnail.jpg
Added game: Penta Patch Workshop (Workshop)
Preserving manual image path for pink-blue-love-match: /games/pink-blue-love-match/cover.svg
Preserving manual thumbnail path for pink-blue-love-match: /games/pink-blue-love-match/cover.svg
Preserving manual cover path for pink-blue-love-match: /games/pink-blue-love-match/cover.svg
Added game: Pink Blue Love Match (Puzzle)
Preserving manual image path for pinlight-workshop: /games/pinlight-workshop/thumbnail.jpg
Preserving manual thumbnail path for pinlight-workshop: /games/pinlight-workshop/thumbnail.jpg
Added game: Pinlight Pinball Workshop (Workshop,Arcade,Physics)
Preserving manual image path for pong-duel-plus: /games/pong-duel-plus/thumbnail.jpg
Preserving manual thumbnail path for pong-duel-plus: /games/pong-duel-plus/thumbnail.jpg
Added game: Pong Duel Plus 乒乓对决 (Sports,Arcade,Duel,Local Multiplayer,Guizang)
Preserving manual image path for pop-star-tap: /games/pop-star-tap/icon.png
Preserving manual thumbnail path for pop-star-tap: /games/pop-star-tap/icon.png
Added game: Pop Star Tap (Arcade)
Preserving manual image path for prism-paths: /games/prism-paths/thumbnail.jpg
Preserving manual thumbnail path for prism-paths: /games/prism-paths/thumbnail.jpg
Added game: Prism Paths 光路迷阵 (Puzzle,Logic)
Preserving manual image path for prison-memory-match: /games/prison-memory-match/icon.jpg
Preserving manual thumbnail path for prison-memory-match: /games/prison-memory-match/icon.jpg
Added game: Prison Memory Match (Puzzle)
Preserving manual image path for prison-whack: /games/prison-whack/icon.png
Preserving manual thumbnail path for prison-whack: /games/prison-whack/icon.png
Added game: Prison Whack (Action)
Preserving manual image path for puttforge-workshop: /games/puttforge-workshop/thumbnail.jpg
Preserving manual thumbnail path for puttforge-workshop: /games/puttforge-workshop/thumbnail.jpg
Added game: Puttforge Workshop (Workshop,Sports,Puzzle)
Preserving manual image path for retro-game-tune-quiz: /games/retro-game-tune-quiz/Public/upload/6177/53fe872815c9a.jpeg
Preserving manual thumbnail path for retro-game-tune-quiz: /games/retro-game-tune-quiz/Public/upload/6177/53fe872815c9a.jpeg
Added game: Retro Game Tune Quiz (Quiz)
Preserving manual image path for rhythm-starlane: /games/rhythm-starlane/thumbnail.jpg
Preserving manual thumbnail path for rhythm-starlane: /games/rhythm-starlane/thumbnail.jpg
Added game: Rhythm Starlane 节奏星轨 (Music,Rhythm)
Preserving manual image path for room-escape-reaction: /games/room-escape-reaction/img/9gloading.png
Preserving manual thumbnail path for room-escape-reaction: /games/room-escape-reaction/img/9gloading.png
Added game: Room Escape Reaction (Arcade)
Preserving manual image path for save-the-sperm: /games/save-the-sperm/icon.png
Preserving manual thumbnail path for save-the-sperm: /games/save-the-sperm/icon.png
Added game: Save the Sperm (Arcade)
Preserving manual image path for sea-treasure-match: /games/sea-treasure-match/kaixinlian.jpg
Preserving manual thumbnail path for sea-treasure-match: /games/sea-treasure-match/kaixinlian.jpg
Added game: Sea Treasure Match (Puzzle)
Preserving manual image path for secret-admirer-quiz: /games/secret-admirer-quiz/icon.png
Preserving manual thumbnail path for secret-admirer-quiz: /games/secret-admirer-quiz/icon.png
Preserving manual cover path for secret-admirer-quiz: /games/secret-admirer-quiz/icon.png
Added game: Secret Admirer Quiz (Personality)
Preserving manual image path for sect-of-blades: /games/sect-of-blades/thumbnail.jpg
Preserving manual thumbnail path for sect-of-blades: /games/sect-of-blades/thumbnail.jpg
Added game: Sect of Blades 门派恩怨录 (Story,Wuxia,Adventure)
Preserving manual image path for shadowspire-ninja: /games/shadowspire-ninja/thumbnail.jpg
Preserving manual thumbnail path for shadowspire-ninja: /games/shadowspire-ninja/thumbnail.jpg
Added game: Shadowspire Ninja 影峰登天 (Action,Platformer,Guizang)
Preserving manual image path for silkline-swing: /games/silkline-swing/thumbnail.jpg
Preserving manual thumbnail path for silkline-swing: /games/silkline-swing/thumbnail.jpg
Added game: Silkline Swing 丝线荡跃 (Action,Physics,Platformer,Canvas,Guizang)
Preserving manual image path for sky-city-flight: /games/sky-city-flight/icon.png
Preserving manual thumbnail path for sky-city-flight: /games/sky-city-flight/icon.png
Preserving manual cover path for sky-city-flight: /games/sky-city-flight/icon.png
Added game: Sky City Flight (Action)
Preserving manual image path for skyscraper-stack: /games/skyscraper-stack/icon.png
Preserving manual thumbnail path for skyscraper-stack: /games/skyscraper-stack/icon.png
Added game: Skyscraper Stack (Casual)
Preserving manual image path for sling-siege: /games/sling-siege/thumbnail.jpg
Preserving manual thumbnail path for sling-siege: /games/sling-siege/thumbnail.jpg
Added game: Sling Siege 弹弓拆塔记 (Physics,Puzzle)
Preserving manual image path for smartphone-shooter: /games/smartphone-shooter/icon.png
Preserving manual thumbnail path for smartphone-shooter: /games/smartphone-shooter/icon.png
Added game: Smartphone Shooter (Arcade)
Preserving manual image path for snake-classic: /games/snake-classic/cover.svg
Preserving manual thumbnail path for snake-classic: /games/snake-classic/cover.svg
Added game: Snake Game (Arcade)
Preserving manual image path for snake-arena-multiplayer: /games/snake-arena-multiplayer/snake-arena.svg
Preserving manual thumbnail path for snake-arena-multiplayer: /games/snake-arena-multiplayer/snake-arena.svg
Added game: Snake Arena (Action)
Preserving manual image path for snowbound-manor: /games/snowbound-manor/thumbnail.jpg
Preserving manual thumbnail path for snowbound-manor: /games/snowbound-manor/thumbnail.jpg
Added game: Snowbound Manor 雪困山庄 (Story,Mystery,Detective)
Preserving manual image path for soccer-dash: /games/soccer-dash/icon.jpg
Preserving manual thumbnail path for soccer-dash: /games/soccer-dash/icon.jpg
Added game: Soccer Dash (Sports)
Preserving manual image path for space-shooter-game: /games/space-shooter-game/thumbnail.svg
Preserving manual thumbnail path for space-shooter-game: /games/space-shooter-game/thumbnail.svg
Added game: Space Shooter (Action)
Preserving manual image path for stack-wood-game: /games/stack-wood-game/icon.png
Preserving manual thumbnail path for stack-wood-game: /games/stack-wood-game/icon.png
Preserving manual cover path for stack-wood-game: /games/stack-wood-game/icon.png
Added game: Stack Wood Game (Puzzle)
Preserving manual image path for starfall-bulwark: /games/starfall-bulwark/thumbnail.jpg
Preserving manual thumbnail path for starfall-bulwark: /games/starfall-bulwark/thumbnail.jpg
Added game: Starfall Bulwark (Strategy)
Preserving manual image path for steps-of-wonder-puzzle: /games/steps-of-wonder-puzzle/cover.svg
Preserving manual thumbnail path for steps-of-wonder-puzzle: /games/steps-of-wonder-puzzle/cover.svg
Added game: Steps of Wonder (Puzzle)
Preserving manual image path for stock-trader-pro: /games/stock-trader-pro/logo.jpg
Preserving manual thumbnail path for stock-trader-pro: /games/stock-trader-pro/logo.jpg
Added game: Stock Trader Pro (Strategy)
Preserving manual image path for super-chromosome-puzzle: /games/super-chromosome-puzzle/icon.png
Preserving manual thumbnail path for super-chromosome-puzzle: /games/super-chromosome-puzzle/icon.png
Added game: Super Chromosome (Puzzle)
Preserving manual image path for relationship-loyalty-test: /games/relationship-loyalty-test/cggl.jpg
Preserving manual thumbnail path for relationship-loyalty-test: /games/relationship-loyalty-test/cggl.jpg
Added game: Relationship Loyalty Test (Quiz)
Preserving manual image path for super-shooter-football: /games/super-shooter-football/share.png
Preserving manual thumbnail path for super-shooter-football: /games/super-shooter-football/share.png
Added game: Super Shooter (Sports)
Preserving manual image path for sword-shrine-guardian: /games/sword-shrine-guardian/thumbnail.jpg
Preserving manual thumbnail path for sword-shrine-guardian: /games/sword-shrine-guardian/thumbnail.jpg
Added game: Sword Shrine Guardian (Action)
Preserving manual image path for tap-frenzy: /games/tap-frenzy/img/mm.jpg
Preserving manual thumbnail path for tap-frenzy: /games/tap-frenzy/img/mm.jpg
Added game: Tap Frenzy (Arcade)
Preserving manual image path for tetris-classic: /games/tetris-classic/cover.svg
Preserving manual thumbnail path for tetris-classic: /games/tetris-classic/cover.svg
Added game: Tetris (Puzzle)
Preserving manual image path for thirty-day-startup: /games/thirty-day-startup/thumbnail.jpg
Preserving manual thumbnail path for thirty-day-startup: /games/thirty-day-startup/thumbnail.jpg
Added game: Thirty Days of Startup 初创三十天 (Story,Workplace,Simulation)
Preserving manual image path for tickle-frenzy: /games/tickle-frenzy/naoyang.jpg
Preserving manual thumbnail path for tickle-frenzy: /games/tickle-frenzy/naoyang.jpg
Added game: Tickle Frenzy (Arcade)
Preserving manual image path for tidemark: /games/tidemark/thumbnail.jpg
Preserving manual thumbnail path for tidemark: /games/tidemark/thumbnail.jpg
Added game: Tidemark (Strategy)
Preserving manual image path for tightrope-walker: /games/tightrope-walker/img/9gloading.png
Preserving manual thumbnail path for tightrope-walker: /games/tightrope-walker/img/9gloading.png
Added game: Tightrope Walker (Arcade)
Preserving manual image path for tile-tap-rush: /games/tile-tap-rush/icon.jpg
Preserving manual thumbnail path for tile-tap-rush: /games/tile-tap-rush/icon.jpg
Added game: Tile Tap Rush (Arcade)
Preserving manual image path for tiltmaze-workshop: /games/tiltmaze-workshop/thumbnail.jpg
Preserving manual thumbnail path for tiltmaze-workshop: /games/tiltmaze-workshop/thumbnail.jpg
Added game: Tiltmaze Workshop (Workshop)
Preserving manual image path for time-travel-quiz: /games/time-travel-quiz/icon.png
Preserving manual thumbnail path for time-travel-quiz: /games/time-travel-quiz/icon.png
Added game: Time Travel Quiz (Quiz)
Preserving manual image path for tower-defense-strategy: /games/tower-defense-strategy/cover.svg
Preserving manual thumbnail path for tower-defense-strategy: /games/tower-defense-strategy/cover.svg
Added game: Tower Defense (Strategy)
Preserving manual image path for twin-tempo-arena: /games/twin-tempo-arena/thumbnail.jpg
Preserving manual thumbnail path for twin-tempo-arena: /games/twin-tempo-arena/thumbnail.jpg
Added game: Twin Tempo Arena 双生擂台 (Action,Fighting,Local Multiplayer,Guizang)
Preserving manual image path for twins-match-up: /games/twins-match-up/logo.jpg
Preserving manual thumbnail path for twins-match-up: /games/twins-match-up/logo.jpg
Added game: Twins Match Up (Puzzle)
Preserving manual image path for vanta-nine: /games/vanta-nine/thumbnail.jpg
Preserving manual thumbnail path for vanta-nine: /games/vanta-nine/thumbnail.jpg
Added game: Vanta Nine 万塔九号 (Story,Sci-Fi,Adventure)
Preserving manual image path for western-showdown-trio: /games/western-showdown-trio/thumbnail.jpg
Preserving manual thumbnail path for western-showdown-trio: /games/western-showdown-trio/thumbnail.jpg
Added game: Western Showdown Trio 西部决斗三连 (Duel,Action,Reaction,Local Multiplayer,Guizang)
Preserving manual image path for whisper-heist: /games/whisper-heist/thumbnail.jpg
Preserving manual thumbnail path for whisper-heist: /games/whisper-heist/thumbnail.jpg
Added game: Whisper Heist 声息窃影 (Stealth,Action,Guizang)
Preserving manual image path for wildflower-picker: /games/wildflower-picker/icon.png
Preserving manual thumbnail path for wildflower-picker: /games/wildflower-picker/icon.png
Added game: Wildflower Picker (Casual)
Successfully wrote 132 games to /mnt/tos/workspace/packages/app/public/games.json
Games list built from metadata source successfully!

> lightgame@0.1.0 build
> tsc && vite build

vite v5.4.19 building for production...
transforming...
Browserslist: browsers data (caniuse-lite) is 19 months old. Please run:
  npx update-browserslist-db@latest
  Why you should do it regularly: https://github.com/browserslist/update-db#readme
✓ 195 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   4.68 kB │ gzip:   1.60 kB
dist/assets/index-Dqqn3thL.css   63.66 kB │ gzip:  11.65 kB
dist/assets/index-BmDu3DAT.js   667.41 kB │ gzip: 196.02 kB

(!) Some chunks are larger than 500 kB after minification. Consider:
- Using dynamic import() to code-split the application
- Use build.rollupOptions.output.manualChunks to improve chunking: https://rollupjs.org/configuration-options/#output-manualchunks
- Adjust chunk size limit for this warning via build.chunkSizeWarningLimit.
✓ built in 4m 52s
```

## 3. 站内汇总卡、全站页面回归与静态审计完整输出

### 3.1 `/stories` 全站收集率汇总卡与 19 条既有页面回归（构建产物 `dist`，端口 8140）

```json
{
  "base": "http://localhost:8140",
  "routes": [
    {
      "path": "/",
      "title": "LightGame - Quick Games for Quick Breaks",
      "h1": [
        "LEVEL UPYOUR BREAK"
      ],
      "bodyLen": 53801,
      "main": true,
      "cards": 132,
      "externalResources": [
        "https://www.googletagmanager.com/gtag/js?id=G-H6B57GLQ13",
        "https://www.google-analytics.com/g/collect?v=2&tid=G-H6B57GLQ13&gtm=45je6cg1v9226608630za208zd9226608630xf1&_p=1797917992218&gcd=13l3l3l3l1l1&npa=0&dma=0&_eu=AAAAAAQ&are=1&cid=850661206.1797905384&frm=0&ngs=1&pscdl=noapi&rcb=7&sr=1280x1024&uaa=&uab=&uafvl=&uam=&uamb=0&uap=Linux&uapv=&uaw=0&ul=en-us&_s=1&tag_exp=115616985~115938465~115938469~119404697~120213116~120385422~125040403~125040411&sid=1797915584&sct=2&seg=1&dl=http%3A%2F%2Flocalhost%2F&dt=LightGame%20-%20Quick%20Games%20for%20Quick%20Breaks&en=page_view&_ee=1&tfd=196"
      ],
      "bodySample": "Skip to main content LIGHTGAME Instant fun, anytime Search games Browse For You Workshops Stories Duels All Puzzle Action Arcade Guizang Cas",
      "console": "",
      "errors": ""
    },
    {
      "path": "/search",
      "title": "Search Games - LightGame",
      "h1": [
        "Find your next game"
      ],
      "bodyLen": 843,
      "main": true,
      "cards": 0,
      "externalResources": [
        "https://www.googletagmanager.com/gtag/js?id=G-H6B57GLQ13",
        "https://www.google-analytics.com/g/collect?v=2&tid=G-H6B57GLQ13&gtm=45je6cg1v9226608630za208zd9226608630xf1&_p=1797917994871&gcd=13l3l3l3l1l1&npa=0&dma=0&_eu=AAAAAAQ&are=1&cid=850661206.1797905384&frm=0&ngs=1&pscdl=noapi&rcb=19&sr=1280x1024&uaa=&uab=&uafvl=&uam=&uamb=0&uap=Linux&uapv=&uaw=0&ul=en-us&_s=1&tag_exp=115616986~115938465~115938468~120213116~120385422~124896446~125040403~125040411&sid=1797915584&sct=2&seg=1&dl=http%3A%2F%2Flocalhost%2Fsearch&dt=LightGame%20-%20Quick%20Games%20for%20Quick%20Breaks&en=page_view&_ee=1&tfd=157"
      ],
      "bodySample": "Skip to main content LIGHTGAME Instant fun, anytime Search games Browse For You Workshops Stories Duels GLOBAL SEARCH Find your next game Se",
      "console": "",
      "errors": ""
    },
    {
      "path": "/browse",
      "title": "Browse Games - Filter by Category, Tag and Players | LightGame",
      "h1": [
        "Filter the whole catalog"
      ],
      "bodyLen": 53276,
      "main": true,
      "cards": 132,
      "externalResources": [
        "https://www.googletagmanager.com/gtag/js?id=G-H6B57GLQ13",
        "https://www.google-analytics.com/g/collect?v=2&tid=G-H6B57GLQ13&gtm=45je6cg1v9226608630za208zd9226608630xf1&_p=1797917997402&gcd=13l3l3l3l1l1&npa=0&dma=0&_eu=AAAAAAQ&are=1&cid=850661206.1797905384&frm=0&ngs=1&pscdl=noapi&rcb=8&sr=1280x1024&uaa=&uab=&uafvl=&uam=&uamb=0&uap=Linux&uapv=&uaw=0&ul=en-us&_s=1&tag_exp=115938466~115938469~119404697~120213116~120385423~125040403~125040411&sid=1797915584&sct=2&seg=1&dl=http%3A%2F%2Flocalhost%2Fbrowse&dt=LightGame%20-%20Quick%20Games%20for%20Quick%20Breaks&en=page_view&_ee=1&tfd=147"
      ],
      "bodySample": "Skip to main content LIGHTGAME Instant fun, anytime Search games Browse For You Workshops Stories Duels FACET BROWSE Filter the whole catalo",
      "console": "",
      "errors": ""
    },
    {
      "path": "/profile",
      "title": "Player Hub - Your Local Stats, Favorites and Records | LightGame",
      "h1": [
        "Your player card"
      ],
      "bodyLen": 2217,
      "main": true,
      "cards": 0,
      "externalResources": [
        "https://www.googletagmanager.com/gtag/js?id=G-H6B57GLQ13",
        "https://www.google-analytics.com/g/collect?v=2&tid=G-H6B57GLQ13&gtm=45je6cg1v9226608630za208zd9226608630xf1&_p=1797918000081&gcd=13l3l3l3l1l1&npa=0&dma=0&_eu=AAAAAAQ&are=1&cid=850661206.1797905384&frm=0&ngs=1&pscdl=noapi&rcb=9&sr=1280x1024&uaa=&uab=&uafvl=&uam=&uamb=0&uap=Linux&uapv=&uaw=0&ul=en-us&_s=1&tag_exp=115938465~115938469~120213116~120385423~124411063~125040403~125040411&sid=1797915584&sct=2&seg=1&dl=http%3A%2F%2Flocalhost%2Fprofile&dt=LightGame%20-%20Quick%20Games%20for%20Quick%20Breaks&en=page_view&_ee=1&tfd=152"
      ],
      "bodySample": "Skip to main content LIGHTGAME Instant fun, anytime Search games Browse For You Workshops Stories Duels Player Hub Local only · no account Y",
      "console": "",
      "errors": ""
    },
    {
      "path": "/favorites",
      "title": "My Favorites - Collections | LightGame",
      "h1": [
        "Your collections"
      ],
      "bodyLen": 1027,
      "main": true,
      "cards": 0,
      "externalResources": [
        "https://www.googletagmanager.com/gtag/js?id=G-H6B57GLQ13",
        "https://www.google-analytics.com/g/collect?v=2&tid=G-H6B57GLQ13&gtm=45je6cg1v9226608630za208zd9226608630xf1&_p=1797918002649&gcd=13l3l3l3l1l1&npa=0&dma=0&_eu=AAAAAAQ&are=1&cid=850661206.1797905384&frm=0&ngs=1&pscdl=noapi&rcb=8&sr=1280x1024&uaa=&uab=&uafvl=&uam=&uamb=0&uap=Linux&uapv=&uaw=0&ul=en-us&_s=1&tag_exp=115616985~115938465~115938469~119793972~120213116~120385422~125040403~125040411&sid=1797915584&sct=2&seg=1&dl=http%3A%2F%2Flocalhost%2Ffavorites&dt=LightGame%20-%20Quick%20Games%20for%20Quick%20Breaks&en=page_view&_ee=1&tfd=149"
      ],
      "bodySample": "Skip to main content LIGHTGAME Instant fun, anytime Search games Browse For You Workshops Stories Duels FAVORITES Your collections Split fav",
      "console": "",
      "errors": ""
    },
    {
      "path": "/recommend",
      "title": "For You - Personalized Game Picks | LightGame",
      "h1": [
        "Picked for your next break"
      ],
      "bodyLen": 4217,
      "main": true,
      "cards": 8,
      "externalResources": [
        "https://www.googletagmanager.com/gtag/js?id=G-H6B57GLQ13",
        "https://www.google-analytics.com/g/collect?v=2&tid=G-H6B57GLQ13&gtm=45je6cg1v9226608630za208zd9226608630xf1&_p=1797918005216&gcd=13l3l3l3l1l1&npa=0&dma=0&_eu=AAAAAAQ&are=1&cid=850661206.1797905384&frm=0&ngs=1&pscdl=noapi&rcb=16&sr=1280x1024&uaa=&uab=&uafvl=&uam=&uamb=0&uap=Linux&uapv=&uaw=0&ul=en-us&_s=1&tag_exp=115938465~115938469~120213116~120385422~125040403~125040411&sid=1797915584&sct=2&seg=1&dl=http%3A%2F%2Flocalhost%2Frecommend&dt=LightGame%20-%20Quick%20Games%20for%20Quick%20Breaks&en=page_view&_ee=1&tfd=131"
      ],
      "bodySample": "Skip to main content LIGHTGAME Instant fun, anytime Search games Browse For You Workshops Stories Duels FOR YOU Picked for your next break A",
      "console": "",
      "errors": ""
    },
    {
      "path": "/compare",
      "title": "Compare Games - Metadata, Ratings and Records | LightGame",
      "h1": [
        "Two or three games, side by side"
      ],
      "bodyLen": 799,
      "main": true,
      "cards": 0,
      "externalResources": [
        "https://www.googletagmanager.com/gtag/js?id=G-H6B57GLQ13",
        "https://www.google-analytics.com/g/collect?v=2&tid=G-H6B57GLQ13&gtm=45je6cg1v9226608630za208zd9226608630xf1&_p=1797918007847&gcd=13l3l3l3l1l1&npa=0&dma=0&_eu=AAAAAAQ&are=1&cid=850661206.1797905384&frm=0&ngs=1&pscdl=noapi&rcb=2&sr=1280x1024&uaa=&uab=&uafvl=&uam=&uamb=0&uap=Linux&uapv=&uaw=0&ul=en-us&_s=1&tag_exp=115616986~115938466~115938468~120213116~120385422~125040403~125040411&sid=1797915584&sct=2&seg=1&dl=http%3A%2F%2Flocalhost%2Fcompare&dt=LightGame%20-%20Quick%20Games%20for%20Quick%20Breaks&en=page_view&_ee=1&tfd=135"
      ],
      "bodySample": "Skip to main content LIGHTGAME Instant fun, anytime Search games Browse For You Workshops Stories Duels GAME COMPARE Two or three games, sid",
      "console": "",
      "errors": ""
    },
    {
      "path": "/weekly",
      "title": "Weekly Play Report - Local Charts and Insights | LightGame",
      "h1": [
        "Your week in play"
      ],
      "bodyLen": 1430,
      "main": true,
      "cards": 0,
      "externalResources": [
        "https://www.googletagmanager.com/gtag/js?id=G-H6B57GLQ13",
        "https://www.google-analytics.com/g/collect?v=2&tid=G-H6B57GLQ13&gtm=45je6cg1v9226608630za208zd9226608630xf1&_p=1797918010457&gcd=13l3l3l3l1l1&npa=0&dma=0&_eu=AAAAAAQ&are=1&cid=850661206.1797905384&frm=0&ngs=1&pscdl=noapi&rcb=0&sr=1280x1024&uaa=&uab=&uafvl=&uam=&uamb=0&uap=Linux&uapv=&uaw=0&ul=en-us&_s=1&tag_exp=115938466~115938468~120213116~120385423~124411062~124896446~125040403~125040411&sid=1797915584&sct=2&seg=1&dl=http%3A%2F%2Flocalhost%2Fweekly&dt=LightGame%20-%20Quick%20Games%20for%20Quick%20Breaks&en=page_view&_ee=1&tfd=147"
      ],
      "bodySample": "Skip to main content LIGHTGAME Instant fun, anytime Search games Browse For You Workshops Stories Duels WEEKLY REPORT Your week in play Dail",
      "console": "",
      "errors": ""
    },
    {
      "path": "/settings",
      "title": "Settings - Sound, Motion and Data Backup | LightGame",
      "h1": [
        "Make LightGame yours"
      ],
      "bodyLen": 1982,
      "main": true,
      "cards": 0,
      "externalResources": [
        "https://www.googletagmanager.com/gtag/js?id=G-H6B57GLQ13"
      ],
      "bodySample": "Skip to main content LIGHTGAME Instant fun, anytime Search games Browse For You Workshops Stories Duels SETTINGS Make LightGame yours Volume",
      "console": "",
      "errors": ""
    },
    {
      "path": "/workshops",
      "title": "Creation Workshops - Build, Play and Share | LightGame",
      "h1": [
        "Build it. Prove it.Play it your way."
      ],
      "bodyLen": 5164,
      "main": true,
      "cards": 8,
      "externalResources": [
        "https://www.googletagmanager.com/gtag/js?id=G-H6B57GLQ13",
        "https://www.google-analytics.com/g/collect?v=2&tid=G-H6B57GLQ13&gtm=45je6cg1v9226608630za208zd9226608630xf1&_p=1797918015810&gcd=13l3l3l3l1l1&npa=0&dma=0&_eu=AAAAAAQ&are=1&cid=850661206.1797905384&frm=0&ngs=1&pscdl=noapi&rcb=10&sr=1280x1024&uaa=&uab=&uafvl=&uam=&uamb=0&uap=Linux&uapv=&uaw=0&ul=en-us&_s=1&tag_exp=115938465~115938469~120213116~120385423~125040403~125040411&sid=1797915584&sct=2&seg=1&dl=http%3A%2F%2Flocalhost%2Fworkshops&dt=LightGame%20-%20Quick%20Games%20for%20Quick%20Breaks&en=page_view&_ee=1&tfd=144"
      ],
      "bodySample": "Skip to main content LIGHTGAME Instant fun, anytime Search games Browse For You Workshops Stories Duels CREATION WORKSHOPS Build it. Prove i",
      "console": "",
      "errors": ""
    },
    {
      "path": "/stories",
      "title": "Story Arcade - Interactive Stories & Ending Galleries | LightGame",
      "h1": [
        "Story ArcadeInteractive branching narratives"
      ],
      "bodyLen": 9439,
      "main": true,
      "cards": 21,
      "externalResources": [
        "https://www.googletagmanager.com/gtag/js?id=G-H6B57GLQ13",
        "https://www.google-analytics.com/g/collect?v=2&tid=G-H6B57GLQ13&gtm=45je6cg1v9226608630za208zd9226608630xf1&_p=1797918018466&gcd=13l3l3l3l1l1&npa=0&dma=0&_eu=AAAAAAQ&are=1&cid=850661206.1797905384&frm=0&ngs=1&pscdl=noapi&rcb=15&sr=1280x1024&uaa=&uab=&uafvl=&uam=&uamb=0&uap=Linux&uapv=&uaw=0&ul=en-us&_s=1&tag_exp=115616986~115938465~115938468~119404696~120213116~120385423~124896444~125040403~125040411&sid=1797915584&sct=2&seg=1&dl=http%3A%2F%2Flocalhost%2Fstories&dt=LightGame%20-%20Quick%20Games%20for%20Quick%20Breaks&en=page_view&_ee=1&tfd=133"
      ],
      "bodySample": "Skip to main content LIGHTGAME Instant fun, anytime Search games Browse For You Workshops Stories Duels STORY ARCADE Story Arcade Interactiv",
      "console": "",
      "errors": ""
    },
    {
      "path": "/duels",
      "title": "Duel Arena - Local & AI Battles | LightGame",
      "h1": [
        "DUEL ARENAOne Screen. One Winner."
      ],
      "bodyLen": 4848,
      "main": true,
      "cards": 5,
      "externalResources": [
        "https://www.googletagmanager.com/gtag/js?id=G-H6B57GLQ13",
        "https://www.google-analytics.com/g/collect?v=2&tid=G-H6B57GLQ13&gtm=45je6cg1v9226608630za208zd9226608630xf1&_p=1797918021339&gcd=13l3l3l3l1l1&npa=0&dma=0&_eu=AAAAAAQ&are=1&cid=850661206.1797905384&frm=0&ngs=1&pscdl=noapi&rcb=15&sr=1280x1024&uaa=&uab=&uafvl=&uam=&uamb=0&uap=Linux&uapv=&uaw=0&ul=en-us&_s=1&tag_exp=115616986~115938465~115938469~119404696~120213116~120385422~124411064~124896445~125040403~125040411&sid=1797915584&sct=2&seg=1&dl=http%3A%2F%2Flocalhost%2Fduels&dt=LightGame%20-%20Quick%20Games%20for%20Quick%20Breaks&en=page_view&_ee=1&tfd=381"
      ],
      "bodySample": "Skip to main content LIGHTGAME Instant fun, anytime Search games Browse For You Workshops Stories Duels DUEL ARENA DUEL ARENA One Screen. On",
      "console": "",
      "errors": ""
    },
    {
      "path": "/duels/records",
      "title": "Duel Records - Local Battle Stats | LightGame",
      "h1": [
        "Records Center"
      ],
      "bodyLen": 1412,
      "main": true,
      "cards": 5,
      "externalResources": [
        "https://www.googletagmanager.com/gtag/js?id=G-H6B57GLQ13"
      ],
      "bodySample": "Skip to main content LIGHTGAME Instant fun, anytime Search games Browse For You Workshops Stories Duels LOCAL RECORDS Records Center Your wi",
      "console": "",
      "errors": ""
    },
    {
      "path": "/achievements",
      "title": "My Achievements - LightGame",
      "h1": [
        "My Achievements"
      ],
      "bodyLen": 1312,
      "main": true,
      "cards": 0,
      "externalResources": [
        "https://www.googletagmanager.com/gtag/js?id=G-H6B57GLQ13",
        "https://www.google-analytics.com/g/collect?v=2&tid=G-H6B57GLQ13&gtm=45je6cg1v9226608630za208zd9226608630xf1&_p=1797918026816&gcd=13l3l3l3l1l1&npa=0&dma=0&_eu=AAAAAAQ&are=1&cid=850661206.1797905384&frm=0&ngs=1&pscdl=noapi&rcb=11&sr=1280x1024&uaa=&uab=&uafvl=&uam=&uamb=0&uap=Linux&uapv=&uaw=0&ul=en-us&_s=1&tag_exp=115938465~115938469~119404697~120213116~120385423~124896446~125040403~125040411&sid=1797915584&sct=2&seg=1&dl=http%3A%2F%2Flocalhost%2Fachievements&dt=LightGame%20-%20Quick%20Games%20for%20Quick%20Breaks&en=page_view&_ee=1&tfd=164"
      ],
      "bodySample": "Skip to main content LIGHTGAME Instant fun, anytime Search games Browse For You Workshops Stories Duels My Achievements Track your progress ",
      "console": "",
      "errors": ""
    },
    {
      "path": "/about",
      "title": "About Us - LightGame",
      "h1": [
        "About LightGame"
      ],
      "bodyLen": 1593,
      "main": true,
      "cards": 0,
      "externalResources": [
        "https://www.googletagmanager.com/gtag/js?id=G-H6B57GLQ13",
        "https://www.google-analytics.com/g/collect?v=2&tid=G-H6B57GLQ13&gtm=45je6cg1v9226608630za208zd9226608630xf1&_p=1797918029446&gcd=13l3l3l3l1l1&npa=0&dma=0&_eu=AAAAAAQ&are=1&cid=850661206.1797905384&frm=0&ngs=1&pscdl=noapi&rcb=1&sr=1280x1024&uaa=&uab=&uafvl=&uam=&uamb=0&uap=Linux&uapv=&uaw=0&ul=en-us&_s=1&tag_exp=115938465~115938468~120213116~120385423~124896446~125040403~125040411&sid=1797915584&sct=2&seg=1&dl=http%3A%2F%2Flocalhost%2Fabout&dt=LightGame%20-%20Quick%20Games%20for%20Quick%20Breaks&en=page_view&_ee=1&tfd=155"
      ],
      "bodySample": "Skip to main content LIGHTGAME Instant fun, anytime Search games Browse For You Workshops Stories Duels About LightGame Welcome to LightGame",
      "console": "",
      "errors": ""
    },
    {
      "path": "/privacy-policy",
      "title": "Privacy Policy - LightGame",
      "h1": [
        "Privacy Policy"
      ],
      "bodyLen": 5100,
      "main": true,
      "cards": 0,
      "externalResources": [
        "https://www.googletagmanager.com/gtag/js?id=G-H6B57GLQ13",
        "https://www.google-analytics.com/g/collect?v=2&tid=G-H6B57GLQ13&gtm=45je6cg1v9226608630za208zd9226608630xf1&_p=1797918032060&gcd=13l3l3l3l1l1&npa=0&dma=0&_eu=AAAAAAQ&are=1&cid=850661206.1797905384&frm=0&ngs=1&pscdl=noapi&rcb=8&sr=1280x1024&uaa=&uab=&uafvl=&uam=&uamb=0&uap=Linux&uapv=&uaw=0&ul=en-us&_s=1&tag_exp=115616986~115938465~115938468~120213116~120385423~124896446~125040403~125040411&sid=1797915584&sct=2&seg=1&dl=http%3A%2F%2Flocalhost%2Fprivacy-policy&dt=LightGame%20-%20Quick%20Games%20for%20Quick%20Breaks&en=page_view&_ee=1&tfd=134"
      ],
      "bodySample": "Skip to main content LIGHTGAME Instant fun, anytime Search games Browse For You Workshops Stories Duels Privacy Policy Last updated: Decembe",
      "console": "",
      "errors": ""
    },
    {
      "path": "/terms-of-service",
      "title": "Terms of Service - LightGame",
      "h1": [
        "Terms of Service"
      ],
      "bodyLen": 6350,
      "main": true,
      "cards": 0,
      "externalResources": [
        "https://www.googletagmanager.com/gtag/js?id=G-H6B57GLQ13",
        "https://www.google-analytics.com/g/collect?v=2&tid=G-H6B57GLQ13&gtm=45je6cg1v9226608630za208zd9226608630xf1&_p=1797918034707&gcd=13l3l3l3l1l1&npa=0&dma=0&_eu=AAAAAAQ&are=1&cid=850661206.1797905384&frm=0&ngs=1&pscdl=noapi&rcb=3&sr=1280x1024&uaa=&uab=&uafvl=&uam=&uamb=0&uap=Linux&uapv=&uaw=0&ul=en-us&_s=1&tag_exp=115616986~115938465~115938469~120213116~120385422~124896446~125040403~125040411&sid=1797915584&sct=2&seg=1&dl=http%3A%2F%2Flocalhost%2Fterms-of-service&dt=LightGame%20-%20Quick%20Games%20for%20Quick%20Breaks&en=page_view&_ee=1&tfd=132"
      ],
      "bodySample": "Skip to main content LIGHTGAME Instant fun, anytime Search games Browse For You Workshops Stories Duels Terms of Service Last updated: Decem",
      "console": "",
      "errors": ""
    },
    {
      "path": "/contact",
      "title": "Contact Us - LightGame",
      "h1": [
        "Contact Us"
      ],
      "bodyLen": 877,
      "main": true,
      "cards": 0,
      "externalResources": [
        "https://www.googletagmanager.com/gtag/js?id=G-H6B57GLQ13",
        "https://www.google-analytics.com/g/collect?v=2&tid=G-H6B57GLQ13&gtm=45je6cg1v9226608630za208zd9226608630xf1&_p=1797918037315&gcd=13l3l3l3l1l1&npa=0&dma=0&_eu=AAAAAAQ&are=1&cid=850661206.1797905384&frm=0&ngs=1&pscdl=noapi&rcb=18&sr=1280x1024&uaa=&uab=&uafvl=&uam=&uamb=0&uap=Linux&uapv=&uaw=0&ul=en-us&_s=1&tag_exp=115938466~115938468~120213116~120385422~124411064~124896444~125040403~125040411&sid=1797915584&sct=2&seg=1&dl=http%3A%2F%2Flocalhost%2Fcontact&dt=LightGame%20-%20Quick%20Games%20for%20Quick%20Breaks&en=page_view&_ee=1&tfd=143"
      ],
      "bodySample": "Skip to main content LIGHTGAME Instant fun, anytime Search games Browse For You Workshops Stories Duels Contact Us Have a question, suggesti",
      "console": "",
      "errors": ""
    },
    {
      "path": "/game/glass-orchard",
      "title": "Glass Orchard 玻璃果园 - Play Free Online | LightGame",
      "h1": [
        "Glass Orchard 玻璃果园"
      ],
      "bodyLen": 5109,
      "main": true,
      "cards": 0,
      "externalResources": [
        "https://www.googletagmanager.com/gtag/js?id=G-H6B57GLQ13"
      ],
      "bodySample": "Skip to main content LIGHTGAME Instant fun, anytime Search games Browse For You Workshops Stories Duels Games Game Details Back to all games",
      "console": "",
      "errors": ""
    }
  ],
  "stories": {
    "fresh": {
      "hasCard": true,
      "cardText": "SITE COLLECTION RATE Site Collection Rate Ending gallery completion across all 10 Story Arcade titles and the total progress bar. 0 / 80 · 0% Total progress 10-title gallery breakdown Fully collected 0 / 10 games Cat's Multiverse 猫的多重宇宙 0% ",
      "rateCards": 10,
      "rateIds": [
        "cat-multiverse",
        "dark-fairytales",
        "glass-orchard",
        "mountain-whispers",
        "sect-of-blades",
        "snowbound-manor",
        "last-bus",
        "day-loop",
        "thirty-day-startup",
        "vanta-nine"
      ],
      "bars": [
        {
          "label": "Site Collection Rate",
          "now": "0"
        }
      ],
      "progressValues": [
        0
      ]
    },
    "seeded": {
      "cardText": "SITE COLLECTION RATE Site Collection Rate Ending gallery completion across all 10 Story Arcade titles and the total progress bar. 15 / 80 · 19% Total progress 10-title gallery breakdown Fully collected 1 / 10 games Cat's Multiverse 猫的多重宇宙 0% 0 / 7 endings Dark",
      "rateCards": 10,
      "glassText": "Glass Orchard 玻璃果园 100% 14 / 14 endings",
      "vantaText": "Vanta Nine 万塔九号 13% 1 / 8 endings",
      "progressValues": [
        19
      ],
      "percentLabels": [
        "Cat's Multiverse 猫的多重宇宙 0% 0 / 7 endings",
        "Dark Fairytales 黑暗童话集 0% 0 / 8 endings",
        "Glass Orchard 玻璃果园 100% 14 / 14 endings",
        "Mountain Whispers 山村志怪录 0% 0 / 7 endings",
        "Sect of Blades 门派恩怨录 0% 0 / 7 endings",
        "Snowbound Manor 雪困山庄 0% 0 / 8 endings",
        "The Last Bus 末班车 0% 0 / 7 endings",
        "The Nth Day 同一天的第 N 次轮回 0% 0 / 7 endings",
        "Thirty Days of Startup 初创三十天 0% 0 / 7 endings",
        "Vanta Nine 万塔九号 13% 1 / 8 endings"
      ]
    },
    "console": "",
    "errors": "",
    "audit": "\"{\\\"net\\\":null,\\\"charset\\\":\\\"UTF-8\\\"}\""
  }
}
```

### 3.2 静态与 UI 词典审计

```text
ui_zh_keys=202
ui_en_keys=202
ui_keys_match=true
ui_empty_zh=0
ui_empty_en=0
ui_cjk_in_en=
collection_catalog_total_endings=80
games_json_entries=132
sitemap_urls=133
dist_games_dirs=132
glass-orchard: metadata_version=1.3.0 prefix=gor. assertions_in_data=49 ui_i18n=true char_gallery=true review=true chapters=true achievements=true
vanta-nine: metadata_version=1.3.0 prefix=vnt. assertions_in_data=49 ui_i18n=true char_gallery=true review=true chapters=true achievements=true
mountain-whispers: metadata_version=1.3.0 prefix=mtw. assertions_in_data=49 ui_i18n=true char_gallery=true review=true chapters=true achievements=true
thirty-day-startup: metadata_version=1.3.0 prefix=tds. assertions_in_data=49 ui_i18n=true char_gallery=true review=true chapters=true achievements=true
cat-multiverse: metadata_version=1.3.0 prefix=cat. assertions_in_data=49 ui_i18n=true char_gallery=true review=true chapters=true achievements=true
snowbound-manor: metadata_version=1.3.0 prefix=sbm. assertions_in_data=49 ui_i18n=true char_gallery=true review=true chapters=true achievements=true
sect-of-blades: metadata_version=1.3.0 prefix=wud. assertions_in_data=49 ui_i18n=true char_gallery=true review=true chapters=true achievements=true
day-loop: metadata_version=1.3.0 prefix=lop. assertions_in_data=49 ui_i18n=true char_gallery=true review=true chapters=true achievements=true
last-bus: metadata_version=1.3.0 prefix=bus. assertions_in_data=49 ui_i18n=true char_gallery=true review=true chapters=true achievements=true
dark-fairytales: metadata_version=1.3.0 prefix=fai. assertions_in_data=49 ui_i18n=true char_gallery=true review=true chapters=true achievements=true
```

## 4. 10 款完整摘录

以下逐款粘贴 `.harness/changes/<id>-enhance.md` 完整内容（§1 即时 autotest 完整输出、§2 双语切换实测完整记录、§3 控制台/外网审计、§4–5 终检复跑完整输出与审计）。

### 4.1 glass-orchard · Glass Orchard 玻璃果园

<!-- BEGIN COMPLETE ENHANCE EXCERPT: glass-orchard -->

# glass-orchard · v1.3 三项增强交付证据（Glass Orchard 玻璃果园）

- 交付目录：`packages/games/glass-orchard/`
- 采集日期：2026-12-22（UTC）
- 交付状态：**EVIDENCE COMPLETE** — 角色图鉴 / 多结局对比回顾 / 章节直达（全系列）+ 成就墙（共用引擎，旗舰完整展示）已完成；三项增强后即时 autotest 完整输出、控制台与外网审计、双语切换实测记录齐备。

## 0. 增强交付摘要

| 项目 | 结果 |
|---|---|
| 三项增强后即时 autotest | 49/49，fail=0，done=True（完整输出见 §1） |
| 角色图鉴 | 角色卡 4 位，Canvas 立绘卡 4 张，setup 后解锁 2 位；持久化 `${prefix}chars` |
| 多结局对比回顾 | 14 个结局卡片，本局时间线 1 节点；持久化 `${prefix}timeline` |
| 章节直达 | 章节 10 个，已通关 10 个（可重进），未解锁 0 个（置灰禁用）；持久化 `${prefix}chapters` |
| 成就墙 | Canvas 徽章 3 枚（first_clear, all_endings, collection_100），已解锁 1 枚 |
| 双语实测 | zh 页面标题 `角色图鉴` / `多结局对比回顾` / `章节直达` / `成就墙`；en 页面 CJK 残留 = 0/0/0/0；面板打开时即时切换 en→zh→en 通过；刷新后语言 `en` |
| 控制台/外网审计 | language-switch session：external=0，externalResources=0，__BOOTERR=[]，console=0，errors=0；autotest session：0 / 0 |

## 1. 三项增强完成后即时运行 autotest 完整输出

采集方式：独立 Chromium 会话先清空 localStorage，再打开 `http://localhost:8138/glass-orchard/?autotest=1`，轮询 `window.__TEST.done === true` 后读取完整 `window.__TEST`、`__BOOTERR`、`__NET`、性能资源列表、`document.characterSet`、浏览器 console 与 page errors。

```json
{
  "test": {
    "pass": 49,
    "fail": 0,
    "total": 49,
    "results": [
      {
        "id": "01-boot",
        "ok": true,
        "name": "启动零报错"
      },
      {
        "id": "02-finite",
        "ok": true,
        "name": "推进 120 帧后关键数值有限"
      },
      {
        "id": "03-core-math",
        "ok": true,
        "name": "核心机制数学：条件判断、效果叠加与变量钳制"
      },
      {
        "id": "04-score-progress",
        "ok": true,
        "name": "完成度计分：收集结局提高得分，进度保持 0-100 整数"
      },
      {
        "id": "05-failure",
        "ok": true,
        "name": "失败路径可达：坏结局节点进入 ending 状态"
      },
      {
        "id": "06-win",
        "ok": true,
        "name": "通关路径可达：好/真结局节点完成结局并上报"
      },
      {
        "id": "07-report-sequence",
        "ok": true,
        "name": "上报帧序 ready → progress → event/gameOver → complete"
      },
      {
        "id": "08-best-storage",
        "ok": true,
        "name": "best 纪录局部读写并恢复原值"
      },
      {
        "id": "09-input-simulation",
        "ok": true,
        "name": "输入模拟生效：空格跳字 + 数字键选择改变节点与变量"
      },
      {
        "id": "10-branch-coverage",
        "ok": true,
        "name": "分支覆盖：全部结局可达 + 零死路 + 零孤立节点 + 无假分支"
      },
      {
        "id": "11-branch-ratio",
        "ok": true,
        "name": "分支节点占比 ≥35%"
      },
      {
        "id": "12-branch-count",
        "ok": true,
        "name": "分支节点数 ≥ 200"
      },
      {
        "id": "13-chapter-count",
        "ok": true,
        "name": "章节数 ≥ 10"
      },
      {
        "id": "14-ending-count",
        "ok": true,
        "name": "结局数 ≥ 14"
      },
      {
        "id": "15-hidden-vars",
        "ok": true,
        "name": "隐藏变量影响分支 ≥ 3"
      },
      {
        "id": "16-graph-structure",
        "ok": true,
        "name": "节点图无环且最长路径可达结局"
      },
      {
        "id": "17-graph-snapshot",
        "ok": true,
        "name": "G.graph() 返回只读节点图快照且统计一致"
      },
      {
        "id": "18-save-slots",
        "ok": true,
        "name": "≥3 个手动存档位：保存后变动再读取可精确还原"
      },
      {
        "id": "19-autosave",
        "ok": true,
        "name": "自动存档随节点推进写入 localStorage"
      },
      {
        "id": "20-rollback",
        "ok": true,
        "name": "回溯到已读节点恢复状态且不覆盖任何存档"
      },
      {
        "id": "21-ending-collect-persistence",
        "ok": true,
        "name": "结局图鉴持久化：点亮→清空→再次通关恢复"
      },
      {
        "id": "22-typing-fastforward",
        "ok": true,
        "name": "打字机可跳过，已读快进开关可切换"
      },
      {
        "id": "23-audio-state",
        "ok": true,
        "name": "默认静音且 BGM 状态可切换"
      },
      {
        "id": "24-touch-dom-choice",
        "ok": true,
        "name": "触屏/键鼠双端绑定存在，DOM 点击选项可推进"
      },
      {
        "id": "25-full-playthrough",
        "ok": true,
        "name": "整局自动快进到结局无异常无 NaN"
      },
      {
        "id": "26-restart-reset",
        "ok": true,
        "name": "重新开始后节点、变量、历史复位"
      },
      {
        "id": "27-zero-external-network",
        "ok": true,
        "name": "零外网请求审计通过"
      },
      {
        "id": "28-utf8-chinese",
        "ok": true,
        "name": "UTF-8 中文文案正常渲染无替换字符"
      },
      {
        "id": "29-day-monotonic",
        "ok": true,
        "name": "按天推进（若适用）：日期覆盖且沿节点边单调不倒退"
      },
      {
        "id": "30-no-fake-branch",
        "ok": true,
        "name": "同章节选择必有可感知后果：选项目标与目标文本均不重复"
      },
      {
        "id": "31-daily-seed-two-dates",
        "ok": true,
        "name": "每日挑战种子：UTC 日期纯函数确定、双日期不同、非法日期拒绝"
      },
      {
        "id": "32-daily-start-ui",
        "ok": true,
        "name": "每日挑战开局变体生效并在界面明示"
      },
      {
        "id": "33-branch-graph-page",
        "ok": true,
        "name": "分支图谱：节点图渲染、未解锁置灰、已解锁节点点击回跳"
      },
      {
        "id": "34-author-notes-page",
        "ok": true,
        "name": "作者手记页：创作说明渲染且可开关"
      },
      {
        "id": "35-share-card",
        "ok": true,
        "name": "结局分享卡片：Canvas 渲染图鉴统计并支持下载"
      },
      {
        "id": "36-story-achievements-protocol",
        "ok": true,
        "name": "叙事成就上报：首通 / 全结局 / 收集率 100% 走站点事件协议"
      },
      {
        "id": "37-i18n-pack-completeness",
        "ok": true,
        "name": "英文语言包完整：全部节点/选项/结局/章节/UI 数据有非空 en 且 ≠ zh、无中文残留"
      },
      {
        "id": "38-i18n-ui-switch-en",
        "ok": true,
        "name": "切换 English：标题/界面/剧情/选项即时切换，en 文本非空且无中文残留"
      },
      {
        "id": "39-i18n-switch-back-lossless",
        "ok": true,
        "name": "English ↔ 中文无损切回：节点状态、历史与中文文案完整恢复"
      },
      {
        "id": "40-i18n-preference-persistence",
        "ok": true,
        "name": "语言偏好持久化：写入该款前缀 localStorage，重新读取优先"
      },
      {
        "id": "41-i18n-save-compat",
        "ok": true,
        "name": "中文存档兼容：切 English 后可读取继续，历史文案快照迁移为当前语言"
      },
      {
        "id": "42-ending-compare-table",
        "ok": true,
        "name": "结局对照表：全部结局中英文名称与达成条件对照，面板可达"
      },
      {
        "id": "43-share-card-bilingual",
        "ok": true,
        "name": "结局分享卡片：按当前语言双语渲染，zh/en 出图不同且可下载"
      },
      {
        "id": "44-i18n-title-pause-controls",
        "ok": true,
        "name": "标题画面与暂停菜单：中文/English 控件可点击切换，面板与状态不丢失"
      },
      {
        "id": "45-character-gallery",
        "ok": true,
        "name": "角色图鉴：Canvas 立绘卡、简介/出场章节、随剧情解锁并持久化"
      },
      {
        "id": "46-ending-review",
        "ok": true,
        "name": "多结局对比回顾：已解锁摘要/达成条件 + 本局节点时间线回顾与持久化"
      },
      {
        "id": "47-chapter-select",
        "ok": true,
        "name": "章节直达：未解锁置灰禁用，已通关章节从标题直接重进并持久化"
      },
      {
        "id": "48-achievement-wall",
        "ok": true,
        "name": "成就墙：首通/全结局/收集率三类徽章 Canvas 展示与状态联动"
      },
      {
        "id": "49-enhance-bilingual",
        "ok": true,
        "name": "新增页面双语即时切换：角色图鉴/结局回顾/章节直达/成就墙与标题入口"
      }
    ],
    "done": true
  },
  "booterr": [],
  "net": {
    "fetch": 0,
    "xhr": 0,
    "websocket": 0,
    "beacon": 0,
    "external": 0,
    "requests": []
  },
  "origin": "http://localhost:8138",
  "resources": [
    "http://localhost:8138/glass-orchard/static/play68.js",
    "http://localhost:8138/glass-orchard/static/play68bar.js",
    "http://localhost:8138/glass-orchard/js/game.js",
    "http://localhost:8138/glass-orchard/js/data.js",
    "http://localhost:8138/glass-orchard/js/lang-en.js",
    "http://localhost:8138/glass-orchard/js/i18n.js",
    "http://localhost:8138/glass-orchard/js/engine.js",
    "http://localhost:8138/glass-orchard/js/art.js",
    "http://localhost:8138/glass-orchard/js/audio.js",
    "http://localhost:8138/glass-orchard/js/autotest.js"
  ],
  "externalResources": [],
  "charset": "UTF-8",
  "console": "",
  "errors_cmd": ""
}
```

## 2. 双语切换实测记录

实测流程：清空 localStorage → 推进解锁角色（进入角色节点）、通关前置章节（进入末章节点）、抵达结局并生成本局路径 → 标题画面按钮打开角色图鉴/结局回顾/章节直达/成就墙（中文）→ 点击标题 `English` → 逐页检查英文页面、无中文残留与 Canvas 数据 → 打开角色图鉴面板时即时切换 en→zh→en → 刷新验证语言与三类进度持久化 → 采集外网/控制台审计。

```json
{
  "game": "glass-orchard",
  "url": "http://localhost:8138/glass-orchard/",
  "prefix": "gor.",
  "initial": {
    "lang": "zh",
    "titleH": "玻璃果园",
    "newTitleButtons": [
      "角色图鉴",
      "结局回顾",
      "章节直达",
      "成就墙"
    ],
    "storageKeys": {
      "lang": null,
      "chars": null,
      "chapters": null,
      "timeline": null
    }
  },
  "setup": {
    "charUnlocked": "[\"xia\",\"lin\"]",
    "chapters": "[1,2,3,4,5,6,7,8,9,10]",
    "timeline": "{\"nodes\":[\"end_true_dawn\"],\"endingId\":\"true_dawn\"}",
    "charInfo": {
      "total": 4,
      "unlocked": 2,
      "rows": [
        {
          "key": "xia",
          "unlocked": true,
          "name": "沈夏",
          "role": "归乡的玻璃修复师",
          "chapters": [
            1,
            2,
            3,
            4,
            5,
            6,
            7,
            8,
            9,
            10
          ],
          "chapterLabels": [
            "第一章",
            "第二章",
            "第三章",
            "第四章",
            "第五章",
            "第六章",
            "第七章",
            "第八章",
            "第九章",
            "第十章"
          ]
        },
        {
          "key": "lin",
          "unlocked": true,
          "name": "林栀",
          "role": "七年前失踪的好友",
          "chapters": [
            2,
            3,
            4,
            5,
            8,
            9,
            10
          ],
          "chapterLabels": [
            "第二章",
            "第三章",
            "第四章",
            "第五章",
            "第八章",
            "第九章",
            "第十章"
          ]
        },
        {
          "key": "gardener",
          "unlocked": false,
          "name": "",
          "role": "",
          "chapters": [
            1,
            2,
            3,
            8,
            9,
            10
          ],
          "chapterLabels": [
            "第一章",
            "第二章",
            "第三章",
            "第八章",
            "第九章",
            "第十章"
          ]
        },
        {
          "key": "qiu",
          "unlocked": false,
          "name": "",
          "role": "",
          "chapters": [
            7,
            9,
            10
          ],
          "chapterLabels": [
            "第七章",
            "第九章",
            "第十章"
          ]
        }
      ],
      "canvasCount": 0
    },
    "chapterInfo": {
      "total": 10,
      "cleared": 10,
      "chapters": [
        {
          "n": 1,
          "kicker": "第一章",
          "title": "遗嘱与雨夜",
          "sub": "雾岭镇 · 七年后归来",
          "unlocked": true,
          "entry": "c1_intro"
        },
        {
          "n": 2,
          "kicker": "第二章",
          "title": "温室里的第三人",
          "sub": "玻璃果 · 沉默的园丁",
          "unlocked": true,
          "entry": "c2_intro"
        },
        {
          "n": 3,
          "kicker": "第三章",
          "title": "被删去的名字",
          "sub": "旧档 · 林栀的痕迹",
          "unlocked": true,
          "entry": "c3_intro"
        },
        {
          "n": 4,
          "kicker": "第四章",
          "title": "标本室",
          "sub": "记忆回流 · 暴雨之前",
          "unlocked": true,
          "entry": "c4_intro"
        },
        {
          "n": 5,
          "kicker": "第五章",
          "title": "地窖与旧井",
          "sub": "树根之下 · 被藏起的井",
          "unlocked": true,
          "entry": "n5_intro"
        },
        {
          "n": 6,
          "kicker": "第六章",
          "title": "镇上的雨",
          "sub": "记忆回流 · 十九盏灯",
          "unlocked": true,
          "entry": "n6_intro"
        },
        {
          "n": 7,
          "kicker": "第七章",
          "title": "外婆的账本",
          "sub": "沈砚秋的记录 · 三十年的名字",
          "unlocked": true,
          "entry": "n7_intro"
        },
        {
          "n": 8,
          "kicker": "第八章",
          "title": "玻璃温室的夜",
          "sub": "林栀的两半 · 灯与心的真相",
          "unlocked": true,
          "entry": "n8_intro"
        },
        {
          "n": 9,
          "kicker": "第九章",
          "title": "雨停之前",
          "sub": "全镇灯火 · 最后的准备",
          "unlocked": true,
          "entry": "n9_intro"
        },
        {
          "n": 10,
          "kicker": "第十章",
          "title": "晨雾散场",
          "sub": "玻璃心 · 黎明抉择",
          "unlocked": true,
          "entry": "c5_intro"
        }
      ]
    },
    "reviewInfo": {
      "rows": [
        {
          "index": 1,
          "id": "true_dawn",
          "rank": "true",
          "unlocked": true,
          "title": "晨雾散场",
          "summary": "你拼齐了碎片，接过钥匙，也听懂了园丁没有说出口的名字。果园在晨光中褪成一面普通的玻璃墙，林栀终于可以真正离开。",
          "condition": "收集足够的记忆碎片，找到铜钥匙，识破真相，并让林栀愿意相信你。"
        },
        {
          "index": 2,
          "id": "glass_heart",
          "rank": "good",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "记忆碎片足够，但从未识破园丁身后的真相。"
        },
        {
          "index": 3,
          "id": "sister_return",
          "rank": "good",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "拿到铜钥匙，并且让林栀足够信任你，再把碎片交给她。"
        },
        {
          "index": 4,
          "id": "ash_garden",
          "rank": "normal",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "拿到铜钥匙之后，选择亲手点燃温室。"
        },
        {
          "index": 5,
          "id": "new_gardener",
          "rank": "normal",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "识破真相并拿到铜钥匙，但羁绊或碎片还不足以唤回林栀。"
        },
        {
          "index": 6,
          "id": "echo_name",
          "rank": "normal",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "识破真相，但没有拿到铜钥匙，仍保有一些记忆碎片。"
        },
        {
          "index": 7,
          "id": "morning_leave",
          "rank": "good",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "推门离开，或者把碎片交给林栀时彼此都还留有体面。"
        },
        {
          "index": 8,
          "id": "leave_fog",
          "rank": "bad",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "在羁绊不足时离开，或只带走一颗不够完整的玻璃果。"
        },
        {
          "index": 9,
          "id": "silent_orchard",
          "rank": "bad",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "记忆碎片太少，或在羁绊不足时把碎片交给林栀 / 只带走一颗果子。"
        },
        {
          "index": 10,
          "id": "endless_rain",
          "rank": "bad",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "在缺少钥匙或真相时试图强行结束这一切。"
        },
        {
          "index": 11,
          "id": "moon_garden",
          "rank": "hidden",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "集齐碎片、真相、旧提灯与足够羁绊，选择把玻璃心沉入老井。"
        },
        {
          "index": 12,
          "id": "paper_lantern",
          "rank": "good",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "拥有真相、旧提灯与铜钥匙（或足够羁绊），选择提灯照向树根或把账本交给镇民。"
        },
        {
          "index": 13,
          "id": "fading_ink",
          "rank": "normal",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "掌握部分真相与线索，却不足以让灯长明或让月亮升起时，把玻璃心沉入井中、提灯照根或摊开账本。"
        },
        {
          "index": 14,
          "id": "last_orchard",
          "rank": "bad",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "在雨停前离开果园，或在缺少关键证物时做出错误选择。"
        }
      ],
      "timeline": [
        "end_true_dawn"
      ],
      "timelineCount": 1,
      "endingId": "true_dawn"
    },
    "achievementInfo": {
      "overall": {
        "collected": 1,
        "total": 80,
        "rate": 1
      },
      "localCollected": 1,
      "totalEndings": 14,
      "badges": [
        {
          "id": "first_clear",
          "unlocked": true,
          "progress": 1,
          "target": 1,
          "titleKey": "achFirstTitle",
          "descKey": "achFirstDesc",
          "title": "首通",
          "desc": "在任意叙事游戏中抵达一个结局"
        },
        {
          "id": "all_endings",
          "unlocked": false,
          "progress": 1,
          "target": 14,
          "titleKey": "achAllTitle",
          "descKey": "achAllDesc",
          "title": "全结局",
          "desc": "收集任意一款叙事游戏的全部结局"
        },
        {
          "id": "collection_100",
          "unlocked": false,
          "progress": 1,
          "target": 80,
          "titleKey": "achCollectionTitle",
          "descKey": "achCollectionDesc",
          "title": "全站收集率 100%",
          "desc": "全站 10 款叙事游戏结局图鉴全部收集"
        }
      ],
      "canvases": 0
    }
  },
  "panels_zh": {
    "characters": {
      "title": "角色图鉴",
      "open": true,
      "cjkCount": 175,
      "textSample": "角色图鉴 关闭 已解锁 2 / 4 位角色 · 随剧情推进自动解锁并持久化沈夏归乡的玻璃修复师出场章节：第一章、第二章、第三章、第四章、第五章、第六章、第七章、第八章、第九章、第十章已解锁林栀七年前失踪的好友出场章节：第二章、第三章、第四章、第五章、第八章、第九章、第十章已解锁？？？在剧情中与 TA 相遇后解锁出场章节：？？？未解锁？？？在剧情中与 TA 相遇后解锁出场章节：？？？未解锁",
      "canvases": 4,
      "unlockedCards": 2,
      "lockedCards": 2,
      "unlockedSample": {
        "name": "沈夏",
        "role": "归乡的玻璃修复师",
        "chapters": "出场章节：第一章、第二章、第三章、第四章、第五章、第六章、第七章、第八章、第九章、第十章"
      },
      "canvasData": {
        "width": 360,
        "height": 420,
        "prefix": "data:image/png;base64,",
        "length": 197086
      }
    },
    "endingsReview": {
      "title": "多结局对比回顾",
      "open": true,
      "cjkCount": 1140,
      "textSample": "多结局对比回顾 关闭 已解锁 1 / 14 个结局 · 摘要、达成条件与本局路径回顾本局路径时间线共 1 个节点 · 结局：晨雾散场节点 1第十章 · end_true_dawn你握紧玻璃心，也握紧了从碎片里拼回的每一段雨夜。钥匙在掌心发烫，林栀的名字终于不再只… · 晨雾散场结局 01 · 真结局已解锁晨雾散场一句话摘要：你拼齐了碎片，接过钥匙，也听懂了园丁没有说出口的名字。果园在晨光中褪成一面普通的玻璃墙，林栀终于可以真正离开。达成条件：收集足够的记忆碎片，找到铜钥匙，识破真相，并让林栀愿意相信你。结局 02 ",
      "rows": 14,
      "unlockedRows": 1,
      "timelineNodes": 1,
      "unlockedSample": {
        "title": "晨雾散场",
        "summary": "一句话摘要：你拼齐了碎片，接过钥匙，也听懂了园丁没有说出口的名字。果园在晨光中褪成一面普通的玻璃墙，林栀终于可以真正离开。",
        "condition": "达成条件：收集足够的记忆碎片，找到铜钥匙，识破真相，并让林栀愿意相信你。"
      },
      "timelineSample": "节点 1第十章 · end_true_dawn你握紧玻璃心，也握紧了从碎片里拼回的每一段雨夜。钥匙在掌心发烫，林栀的名字终于不再只… · 晨雾散场"
    },
    "chapters": {
      "title": "章节直达",
      "open": true,
      "cjkCount": 291,
      "textSample": "章节直达 关闭 已通关 10 / 10 章 · 点击已通关章节可从该章开头重进第一章已通关 · 可重进遗嘱与雨夜雾岭镇 · 七年后归来重进本章第二章已通关 · 可重进温室里的第三人玻璃果 · 沉默的园丁重进本章第三章已通关 · 可重进被删去的名字旧档 · 林栀的痕迹重进本章第四章已通关 · 可重进标本室记忆回流 · 暴雨之前重进本章第五章已通关 · 可重进地窖与旧井树根之下 · 被藏起的井重进本章第六章已通关 · 可重进镇上的雨记忆回流 · 十九盏灯重进本章第七章已通关 · 可重进外婆的账本沈砚秋的记录 · 三十年",
      "chapters": 10,
      "unlockedChapters": 10,
      "lockedChapters": 0,
      "unlockedEnabled": true,
      "lockedDisabled": true,
      "chapterStates": [
        {
          "n": "1",
          "locked": false,
          "disabled": false
        },
        {
          "n": "2",
          "locked": false,
          "disabled": false
        },
        {
          "n": "3",
          "locked": false,
          "disabled": false
        },
        {
          "n": "4",
          "locked": false,
          "disabled": false
        },
        {
          "n": "5",
          "locked": false,
          "disabled": false
        },
        {
          "n": "6",
          "locked": false,
          "disabled": false
        },
        {
          "n": "7",
          "locked": false,
          "disabled": false
        },
        {
          "n": "8",
          "locked": false,
          "disabled": false
        },
        {
          "n": "9",
          "locked": false,
          "disabled": false
        },
        {
          "n": "10",
          "locked": false,
          "disabled": false
        }
      ]
    },
    "achievements": {
      "title": "成就墙",
      "open": true,
      "cjkCount": 94,
      "textSample": "成就墙 关闭 叙事成就 1 / 3 · 首通 / 全结局 / 全站收集率 100%首通在任意叙事游戏中抵达一个结局本作结局 1 / 14已解锁全结局收集任意一款叙事游戏的全部结局本作结局 1 / 14未解锁全站收集率 100%全站 10 款叙事游戏结局图鉴全部收集全站收集 1 / 80 · 1%未解锁",
      "badges": 3,
      "unlockedBadges": 1,
      "badgeIds": [
        "first_clear",
        "all_endings",
        "collection_100"
      ],
      "canvases": [
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 63298
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51678
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51398
        }
      ]
    }
  },
  "title_after_en_click": {
    "lang": {
      "language": "en",
      "stored": "en",
      "initial": "en",
      "supported": [
        "zh",
        "en"
      ],
      "htmlLang": "en",
      "title": "GLASS ORCHARD",
      "hasPack": true
    },
    "htmlLang": "en",
    "titleH": "GLASS ORCHARD",
    "newTitleButtons": [
      "Character Gallery",
      "Ending Review",
      "Chapter Select",
      "Achievement Wall"
    ],
    "stored": "en"
  },
  "panels_en": {
    "characters": {
      "title": "Character Gallery",
      "open": true,
      "cjkCount": 0,
      "textSample": "Character Gallery Close Unlocked 2 / 4 characters · Unlocked as the story progresses and saved persistentlyShen XiaGlass restorer returning homeAppears in: Chapter 1, Chapter 2, Chapter 3, Chapter 4, Chapter 5, Chapter 6, Chapter 7, Chapter 8, Chapter 9, Chapt",
      "canvases": 4,
      "unlockedCards": 2,
      "lockedCards": 2,
      "unlockedSample": {
        "name": "Shen Xia",
        "role": "Glass restorer returning home",
        "chapters": "Appears in: Chapter 1, Chapter 2, Chapter 3, Chapter 4, Chapter 5, Chapter 6, Chapter 7, Chapter 8, Chapter 9, Chapter 10"
      },
      "canvasData": {
        "width": 360,
        "height": 420,
        "prefix": "data:image/png;base64,",
        "length": 197086
      }
    },
    "endingsReview": {
      "title": "Ending Review",
      "open": true,
      "cjkCount": 0,
      "textSample": "Ending Review Close Unlocked 1 / 14 endings · Summaries, conditions and this run's pathThis Run's Path1 nodes · Ending: The Morning Mist ClearsNode 1Chapter 10 · end_true_dawnYou grip the glass heart, and grip every span of rainy night pieced back… · The Morni",
      "rows": 14,
      "unlockedRows": 1,
      "timelineNodes": 1,
      "unlockedSample": {
        "title": "The Morning Mist Clears",
        "summary": "One-line summary: You piece all the fragments together, take up the key, and finally understand the ",
        "condition": "Unlock condition: Collect enough memory shards, find the brass key, see through the truth, and make "
      },
      "timelineSample": "Node 1Chapter 10 · end_true_dawnYou grip the glass heart, and grip every span of rainy night pieced back… · The Morning "
    },
    "chapters": {
      "title": "Chapter Select",
      "open": true,
      "cjkCount": 0,
      "textSample": "Chapter Select Close Cleared 10 / 10 chapters · Select a cleared chapter to replay from its openingChapter 1Cleared · ReplayThe Will and the Rainy NightMistridge Town · Returning After Seven YearsReplay ChapterChapter 2Cleared · ReplayThe Third Person in the G",
      "chapters": 10,
      "unlockedChapters": 10,
      "lockedChapters": 0,
      "unlockedEnabled": true,
      "lockedDisabled": true,
      "chapterStates": [
        {
          "n": "1",
          "locked": false,
          "disabled": false
        },
        {
          "n": "2",
          "locked": false,
          "disabled": false
        },
        {
          "n": "3",
          "locked": false,
          "disabled": false
        },
        {
          "n": "4",
          "locked": false,
          "disabled": false
        },
        {
          "n": "5",
          "locked": false,
          "disabled": false
        },
        {
          "n": "6",
          "locked": false,
          "disabled": false
        },
        {
          "n": "7",
          "locked": false,
          "disabled": false
        },
        {
          "n": "8",
          "locked": false,
          "disabled": false
        },
        {
          "n": "9",
          "locked": false,
          "disabled": false
        },
        {
          "n": "10",
          "locked": false,
          "disabled": false
        }
      ]
    },
    "achievements": {
      "title": "Achievement Wall",
      "open": true,
      "cjkCount": 0,
      "textSample": "Achievement Wall Close Narrative achievements 1 / 3 · First Clear / All Endings / 100% Site CollectionFirst ClearReach any ending in a Story Arcade gameThis game: 1 / 14 endingsUnlockedAll EndingsCollect every ending of any Story Arcade gameThis game: 1 / 14 e",
      "badges": 3,
      "unlockedBadges": 1,
      "badgeIds": [
        "first_clear",
        "all_endings",
        "collection_100"
      ],
      "canvases": [
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 63298
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51678
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51398
        }
      ]
    }
  },
  "live_switch": {
    "enTitle": "Character Gallery",
    "zhTitle": "角色图鉴",
    "zhOpen": true,
    "backEnTitle": "Character Gallery",
    "backEnOpen": true,
    "lang": "en"
  },
  "after_reload": {
    "lang": {
      "language": "en",
      "stored": "en",
      "initial": "en",
      "supported": [
        "zh",
        "en"
      ],
      "htmlLang": "en",
      "title": "GLASS ORCHARD",
      "hasPack": true
    },
    "htmlLang": "en",
    "titleH": "GLASS ORCHARD",
    "storedChars": "[\"xia\",\"lin\"]",
    "storedChapters": "[1,2,3,4,5,6,7,8,9,10]",
    "storedTimeline": "{\"nodes\":[\"end_true_dawn\"],\"endingId\":\"true_dawn\"}",
    "unlockedCharacters": 2,
    "canvases": 4,
    "clearedChapters": 10,
    "timelineCount": 1
  },
  "audit": {
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "resources": [
      "http://localhost:8138/glass-orchard/static/play68.js",
      "http://localhost:8138/glass-orchard/static/play68bar.js",
      "http://localhost:8138/glass-orchard/js/game.js",
      "http://localhost:8138/glass-orchard/js/data.js",
      "http://localhost:8138/glass-orchard/js/lang-en.js",
      "http://localhost:8138/glass-orchard/js/i18n.js",
      "http://localhost:8138/glass-orchard/js/engine.js",
      "http://localhost:8138/glass-orchard/js/art.js",
      "http://localhost:8138/glass-orchard/js/audio.js",
      "http://localhost:8138/glass-orchard/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "origin": "http://localhost:8138",
    "booterr": []
  },
  "console": "",
  "errors_cmd": ""
}
```

## 3. 控制台与外网审计完整输出

```json
{
  "language_switch_session": {
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "resources": [
      "http://localhost:8138/glass-orchard/static/play68.js",
      "http://localhost:8138/glass-orchard/static/play68bar.js",
      "http://localhost:8138/glass-orchard/js/game.js",
      "http://localhost:8138/glass-orchard/js/data.js",
      "http://localhost:8138/glass-orchard/js/lang-en.js",
      "http://localhost:8138/glass-orchard/js/i18n.js",
      "http://localhost:8138/glass-orchard/js/engine.js",
      "http://localhost:8138/glass-orchard/js/art.js",
      "http://localhost:8138/glass-orchard/js/audio.js",
      "http://localhost:8138/glass-orchard/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "origin": "http://localhost:8138",
    "booterr": []
  },
  "language_switch_console": "",
  "language_switch_errors": "",
  "autotest_round1": {
    "test": {
      "pass": 49,
      "fail": 0,
      "total": 49,
      "done": true
    },
    "booterr": [],
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "origin": "http://localhost:8138",
    "resources": [
      "http://localhost:8138/glass-orchard/static/play68.js",
      "http://localhost:8138/glass-orchard/static/play68bar.js",
      "http://localhost:8138/glass-orchard/js/game.js",
      "http://localhost:8138/glass-orchard/js/data.js",
      "http://localhost:8138/glass-orchard/js/lang-en.js",
      "http://localhost:8138/glass-orchard/js/i18n.js",
      "http://localhost:8138/glass-orchard/js/engine.js",
      "http://localhost:8138/glass-orchard/js/art.js",
      "http://localhost:8138/glass-orchard/js/audio.js",
      "http://localhost:8138/glass-orchard/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "browser_console": "",
    "browser_errors": ""
  }
}
```

- 全部资源均来自本地 `http://localhost:8138/glass-orchard/`，无外链。
- `__NET` fetch/xhr/websocket/beacon=0、external=0；浏览器 console 与 page errors 为空；`__BOOTERR=[]`。
## 4. 终检复跑 autotest 完整输出（全部增强完成后第二轮）

终检阶段重新清空 localStorage 并独立会话运行 `?autotest=1` 的完整输出：

```json
{
  "test": {
    "pass": 49,
    "fail": 0,
    "total": 49,
    "results": [
      {
        "id": "01-boot",
        "ok": true,
        "name": "启动零报错"
      },
      {
        "id": "02-finite",
        "ok": true,
        "name": "推进 120 帧后关键数值有限"
      },
      {
        "id": "03-core-math",
        "ok": true,
        "name": "核心机制数学：条件判断、效果叠加与变量钳制"
      },
      {
        "id": "04-score-progress",
        "ok": true,
        "name": "完成度计分：收集结局提高得分，进度保持 0-100 整数"
      },
      {
        "id": "05-failure",
        "ok": true,
        "name": "失败路径可达：坏结局节点进入 ending 状态"
      },
      {
        "id": "06-win",
        "ok": true,
        "name": "通关路径可达：好/真结局节点完成结局并上报"
      },
      {
        "id": "07-report-sequence",
        "ok": true,
        "name": "上报帧序 ready → progress → event/gameOver → complete"
      },
      {
        "id": "08-best-storage",
        "ok": true,
        "name": "best 纪录局部读写并恢复原值"
      },
      {
        "id": "09-input-simulation",
        "ok": true,
        "name": "输入模拟生效：空格跳字 + 数字键选择改变节点与变量"
      },
      {
        "id": "10-branch-coverage",
        "ok": true,
        "name": "分支覆盖：全部结局可达 + 零死路 + 零孤立节点 + 无假分支"
      },
      {
        "id": "11-branch-ratio",
        "ok": true,
        "name": "分支节点占比 ≥35%"
      },
      {
        "id": "12-branch-count",
        "ok": true,
        "name": "分支节点数 ≥ 200"
      },
      {
        "id": "13-chapter-count",
        "ok": true,
        "name": "章节数 ≥ 10"
      },
      {
        "id": "14-ending-count",
        "ok": true,
        "name": "结局数 ≥ 14"
      },
      {
        "id": "15-hidden-vars",
        "ok": true,
        "name": "隐藏变量影响分支 ≥ 3"
      },
      {
        "id": "16-graph-structure",
        "ok": true,
        "name": "节点图无环且最长路径可达结局"
      },
      {
        "id": "17-graph-snapshot",
        "ok": true,
        "name": "G.graph() 返回只读节点图快照且统计一致"
      },
      {
        "id": "18-save-slots",
        "ok": true,
        "name": "≥3 个手动存档位：保存后变动再读取可精确还原"
      },
      {
        "id": "19-autosave",
        "ok": true,
        "name": "自动存档随节点推进写入 localStorage"
      },
      {
        "id": "20-rollback",
        "ok": true,
        "name": "回溯到已读节点恢复状态且不覆盖任何存档"
      },
      {
        "id": "21-ending-collect-persistence",
        "ok": true,
        "name": "结局图鉴持久化：点亮→清空→再次通关恢复"
      },
      {
        "id": "22-typing-fastforward",
        "ok": true,
        "name": "打字机可跳过，已读快进开关可切换"
      },
      {
        "id": "23-audio-state",
        "ok": true,
        "name": "默认静音且 BGM 状态可切换"
      },
      {
        "id": "24-touch-dom-choice",
        "ok": true,
        "name": "触屏/键鼠双端绑定存在，DOM 点击选项可推进"
      },
      {
        "id": "25-full-playthrough",
        "ok": true,
        "name": "整局自动快进到结局无异常无 NaN"
      },
      {
        "id": "26-restart-reset",
        "ok": true,
        "name": "重新开始后节点、变量、历史复位"
      },
      {
        "id": "27-zero-external-network",
        "ok": true,
        "name": "零外网请求审计通过"
      },
      {
        "id": "28-utf8-chinese",
        "ok": true,
        "name": "UTF-8 中文文案正常渲染无替换字符"
      },
      {
        "id": "29-day-monotonic",
        "ok": true,
        "name": "按天推进（若适用）：日期覆盖且沿节点边单调不倒退"
      },
      {
        "id": "30-no-fake-branch",
        "ok": true,
        "name": "同章节选择必有可感知后果：选项目标与目标文本均不重复"
      },
      {
        "id": "31-daily-seed-two-dates",
        "ok": true,
        "name": "每日挑战种子：UTC 日期纯函数确定、双日期不同、非法日期拒绝"
      },
      {
        "id": "32-daily-start-ui",
        "ok": true,
        "name": "每日挑战开局变体生效并在界面明示"
      },
      {
        "id": "33-branch-graph-page",
        "ok": true,
        "name": "分支图谱：节点图渲染、未解锁置灰、已解锁节点点击回跳"
      },
      {
        "id": "34-author-notes-page",
        "ok": true,
        "name": "作者手记页：创作说明渲染且可开关"
      },
      {
        "id": "35-share-card",
        "ok": true,
        "name": "结局分享卡片：Canvas 渲染图鉴统计并支持下载"
      },
      {
        "id": "36-story-achievements-protocol",
        "ok": true,
        "name": "叙事成就上报：首通 / 全结局 / 收集率 100% 走站点事件协议"
      },
      {
        "id": "37-i18n-pack-completeness",
        "ok": true,
        "name": "英文语言包完整：全部节点/选项/结局/章节/UI 数据有非空 en 且 ≠ zh、无中文残留"
      },
      {
        "id": "38-i18n-ui-switch-en",
        "ok": true,
        "name": "切换 English：标题/界面/剧情/选项即时切换，en 文本非空且无中文残留"
      },
      {
        "id": "39-i18n-switch-back-lossless",
        "ok": true,
        "name": "English ↔ 中文无损切回：节点状态、历史与中文文案完整恢复"
      },
      {
        "id": "40-i18n-preference-persistence",
        "ok": true,
        "name": "语言偏好持久化：写入该款前缀 localStorage，重新读取优先"
      },
      {
        "id": "41-i18n-save-compat",
        "ok": true,
        "name": "中文存档兼容：切 English 后可读取继续，历史文案快照迁移为当前语言"
      },
      {
        "id": "42-ending-compare-table",
        "ok": true,
        "name": "结局对照表：全部结局中英文名称与达成条件对照，面板可达"
      },
      {
        "id": "43-share-card-bilingual",
        "ok": true,
        "name": "结局分享卡片：按当前语言双语渲染，zh/en 出图不同且可下载"
      },
      {
        "id": "44-i18n-title-pause-controls",
        "ok": true,
        "name": "标题画面与暂停菜单：中文/English 控件可点击切换，面板与状态不丢失"
      },
      {
        "id": "45-character-gallery",
        "ok": true,
        "name": "角色图鉴：Canvas 立绘卡、简介/出场章节、随剧情解锁并持久化"
      },
      {
        "id": "46-ending-review",
        "ok": true,
        "name": "多结局对比回顾：已解锁摘要/达成条件 + 本局节点时间线回顾与持久化"
      },
      {
        "id": "47-chapter-select",
        "ok": true,
        "name": "章节直达：未解锁置灰禁用，已通关章节从标题直接重进并持久化"
      },
      {
        "id": "48-achievement-wall",
        "ok": true,
        "name": "成就墙：首通/全结局/收集率三类徽章 Canvas 展示与状态联动"
      },
      {
        "id": "49-enhance-bilingual",
        "ok": true,
        "name": "新增页面双语即时切换：角色图鉴/结局回顾/章节直达/成就墙与标题入口"
      }
    ],
    "done": true
  },
  "booterr": [],
  "net": {
    "fetch": 0,
    "xhr": 0,
    "websocket": 0,
    "beacon": 0,
    "external": 0,
    "requests": []
  },
  "origin": "http://localhost:8138",
  "resources": [
    "http://localhost:8138/glass-orchard/static/play68.js",
    "http://localhost:8138/glass-orchard/static/play68bar.js",
    "http://localhost:8138/glass-orchard/js/game.js",
    "http://localhost:8138/glass-orchard/js/data.js",
    "http://localhost:8138/glass-orchard/js/lang-en.js",
    "http://localhost:8138/glass-orchard/js/i18n.js",
    "http://localhost:8138/glass-orchard/js/engine.js",
    "http://localhost:8138/glass-orchard/js/art.js",
    "http://localhost:8138/glass-orchard/js/audio.js",
    "http://localhost:8138/glass-orchard/js/autotest.js"
  ],
  "externalResources": [],
  "charset": "UTF-8",
  "console": "",
  "errors_cmd": ""
}
```

## 5. 终检复跑控制台与外网审计完整输出

```json
{
  "autotest_round2": {
    "test": {
      "pass": 49,
      "fail": 0,
      "total": 49,
      "done": true
    },
    "booterr": [],
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "origin": "http://localhost:8138",
    "resources": [
      "http://localhost:8138/glass-orchard/static/play68.js",
      "http://localhost:8138/glass-orchard/static/play68bar.js",
      "http://localhost:8138/glass-orchard/js/game.js",
      "http://localhost:8138/glass-orchard/js/data.js",
      "http://localhost:8138/glass-orchard/js/lang-en.js",
      "http://localhost:8138/glass-orchard/js/i18n.js",
      "http://localhost:8138/glass-orchard/js/engine.js",
      "http://localhost:8138/glass-orchard/js/art.js",
      "http://localhost:8138/glass-orchard/js/audio.js",
      "http://localhost:8138/glass-orchard/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "browser_console": "",
    "browser_errors": ""
  }
}
```

- 第二轮结果：`pass=49 / total=49 / fail=0 / done=true`；`__NET.external=0`；外网资源 0；控制台与 page errors 为空；`__BOOTERR=[]`。

<!-- END COMPLETE ENHANCE EXCERPT: glass-orchard -->

### 4.2 vanta-nine · Vanta Nine 万塔九号

<!-- BEGIN COMPLETE ENHANCE EXCERPT: vanta-nine -->

# vanta-nine · v1.3 三项增强交付证据（Vanta Nine 万塔九号）

- 交付目录：`packages/games/vanta-nine/`
- 采集日期：2026-12-22（UTC）
- 交付状态：**EVIDENCE COMPLETE** — 角色图鉴 / 多结局对比回顾 / 章节直达（全系列）+ 成就墙（共用引擎，旗舰完整展示）已完成；三项增强后即时 autotest 完整输出、控制台与外网审计、双语切换实测记录齐备。

## 0. 增强交付摘要

| 项目 | 结果 |
|---|---|
| 三项增强后即时 autotest | 49/49，fail=0，done=True（完整输出见 §1） |
| 角色图鉴 | 角色卡 5 位，Canvas 立绘卡 5 张，setup 后解锁 1 位；持久化 `${prefix}chars` |
| 多结局对比回顾 | 8 个结局卡片，本局时间线 1 节点；持久化 `${prefix}timeline` |
| 章节直达 | 章节 3 个，已通关 3 个（可重进），未解锁 0 个（置灰禁用）；持久化 `${prefix}chapters` |
| 成就墙 | Canvas 徽章 3 枚（first_clear, all_endings, collection_100），已解锁 1 枚 |
| 双语实测 | zh 页面标题 `角色图鉴` / `多结局对比回顾` / `章节直达` / `成就墙`；en 页面 CJK 残留 = 0/0/0/0；面板打开时即时切换 en→zh→en 通过；刷新后语言 `en` |
| 控制台/外网审计 | language-switch session：external=0，externalResources=0，__BOOTERR=[]，console=0，errors=0；autotest session：0 / 0 |

## 1. 三项增强完成后即时运行 autotest 完整输出

采集方式：独立 Chromium 会话先清空 localStorage，再打开 `http://localhost:8138/vanta-nine/?autotest=1`，轮询 `window.__TEST.done === true` 后读取完整 `window.__TEST`、`__BOOTERR`、`__NET`、性能资源列表、`document.characterSet`、浏览器 console 与 page errors。

```json
{
  "test": {
    "pass": 49,
    "fail": 0,
    "total": 49,
    "results": [
      {
        "id": "01-boot",
        "ok": true,
        "name": "启动零报错"
      },
      {
        "id": "02-finite",
        "ok": true,
        "name": "推进 120 帧后关键数值有限"
      },
      {
        "id": "03-core-math",
        "ok": true,
        "name": "核心机制数学：条件判断、效果叠加与变量钳制"
      },
      {
        "id": "04-score-progress",
        "ok": true,
        "name": "完成度计分：收集结局提高得分，进度保持 0-100 整数"
      },
      {
        "id": "05-failure",
        "ok": true,
        "name": "失败路径可达：坏结局节点进入 ending 状态"
      },
      {
        "id": "06-win",
        "ok": true,
        "name": "通关路径可达：好/真结局节点完成结局并上报"
      },
      {
        "id": "07-report-sequence",
        "ok": true,
        "name": "上报帧序 ready → progress → event/gameOver → complete"
      },
      {
        "id": "08-best-storage",
        "ok": true,
        "name": "best 纪录局部读写并恢复原值"
      },
      {
        "id": "09-input-simulation",
        "ok": true,
        "name": "输入模拟生效：空格跳字 + 数字键选择改变节点与变量"
      },
      {
        "id": "10-branch-coverage",
        "ok": true,
        "name": "分支覆盖：全部结局可达 + 零死路 + 零孤立节点 + 无假分支"
      },
      {
        "id": "11-branch-ratio",
        "ok": true,
        "name": "分支节点占比 ≥35%"
      },
      {
        "id": "12-branch-count",
        "ok": true,
        "name": "分支节点数 ≥ 40"
      },
      {
        "id": "13-chapter-count",
        "ok": true,
        "name": "章节数 ≥ 3"
      },
      {
        "id": "14-ending-count",
        "ok": true,
        "name": "结局数 ≥ 6"
      },
      {
        "id": "15-hidden-vars",
        "ok": true,
        "name": "隐藏变量影响分支 ≥ 3"
      },
      {
        "id": "16-graph-structure",
        "ok": true,
        "name": "节点图无环且最长路径可达结局"
      },
      {
        "id": "17-graph-snapshot",
        "ok": true,
        "name": "G.graph() 返回只读节点图快照且统计一致"
      },
      {
        "id": "18-save-slots",
        "ok": true,
        "name": "≥3 个手动存档位：保存后变动再读取可精确还原"
      },
      {
        "id": "19-autosave",
        "ok": true,
        "name": "自动存档随节点推进写入 localStorage"
      },
      {
        "id": "20-rollback",
        "ok": true,
        "name": "回溯到已读节点恢复状态且不覆盖任何存档"
      },
      {
        "id": "21-ending-collect-persistence",
        "ok": true,
        "name": "结局图鉴持久化：点亮→清空→再次通关恢复"
      },
      {
        "id": "22-typing-fastforward",
        "ok": true,
        "name": "打字机可跳过，已读快进开关可切换"
      },
      {
        "id": "23-audio-state",
        "ok": true,
        "name": "默认静音且 BGM 状态可切换"
      },
      {
        "id": "24-touch-dom-choice",
        "ok": true,
        "name": "触屏/键鼠双端绑定存在，DOM 点击选项可推进"
      },
      {
        "id": "25-full-playthrough",
        "ok": true,
        "name": "整局自动快进到结局无异常无 NaN"
      },
      {
        "id": "26-restart-reset",
        "ok": true,
        "name": "重新开始后节点、变量、历史复位"
      },
      {
        "id": "27-zero-external-network",
        "ok": true,
        "name": "零外网请求审计通过"
      },
      {
        "id": "28-utf8-chinese",
        "ok": true,
        "name": "UTF-8 中文文案正常渲染无替换字符"
      },
      {
        "id": "29-day-monotonic",
        "ok": true,
        "name": "按天推进（若适用）：日期覆盖且沿节点边单调不倒退"
      },
      {
        "id": "30-no-fake-branch",
        "ok": true,
        "name": "同章节选择必有可感知后果：选项目标与目标文本均不重复"
      },
      {
        "id": "31-daily-seed-two-dates",
        "ok": true,
        "name": "每日挑战种子：UTC 日期纯函数确定、双日期不同、非法日期拒绝"
      },
      {
        "id": "32-daily-start-ui",
        "ok": true,
        "name": "每日挑战开局变体生效并在界面明示"
      },
      {
        "id": "33-branch-graph-page",
        "ok": true,
        "name": "分支图谱：节点图渲染、未解锁置灰、已解锁节点点击回跳"
      },
      {
        "id": "34-author-notes-page",
        "ok": true,
        "name": "作者手记页：创作说明渲染且可开关"
      },
      {
        "id": "35-share-card",
        "ok": true,
        "name": "结局分享卡片：Canvas 渲染图鉴统计并支持下载"
      },
      {
        "id": "36-story-achievements-protocol",
        "ok": true,
        "name": "叙事成就上报：首通 / 全结局 / 收集率 100% 走站点事件协议"
      },
      {
        "id": "37-i18n-pack-completeness",
        "ok": true,
        "name": "英文语言包完整：全部节点/选项/结局/章节/UI 数据有非空 en 且 ≠ zh、无中文残留"
      },
      {
        "id": "38-i18n-ui-switch-en",
        "ok": true,
        "name": "切换 English：标题/界面/剧情/选项即时切换，en 文本非空且无中文残留"
      },
      {
        "id": "39-i18n-switch-back-lossless",
        "ok": true,
        "name": "English ↔ 中文无损切回：节点状态、历史与中文文案完整恢复"
      },
      {
        "id": "40-i18n-preference-persistence",
        "ok": true,
        "name": "语言偏好持久化：写入该款前缀 localStorage，重新读取优先"
      },
      {
        "id": "41-i18n-save-compat",
        "ok": true,
        "name": "中文存档兼容：切 English 后可读取继续，历史文案快照迁移为当前语言"
      },
      {
        "id": "42-ending-compare-table",
        "ok": true,
        "name": "结局对照表：全部结局中英文名称与达成条件对照，面板可达"
      },
      {
        "id": "43-share-card-bilingual",
        "ok": true,
        "name": "结局分享卡片：按当前语言双语渲染，zh/en 出图不同且可下载"
      },
      {
        "id": "44-i18n-title-pause-controls",
        "ok": true,
        "name": "标题画面与暂停菜单：中文/English 控件可点击切换，面板与状态不丢失"
      },
      {
        "id": "45-character-gallery",
        "ok": true,
        "name": "角色图鉴：Canvas 立绘卡、简介/出场章节、随剧情解锁并持久化"
      },
      {
        "id": "46-ending-review",
        "ok": true,
        "name": "多结局对比回顾：已解锁摘要/达成条件 + 本局节点时间线回顾与持久化"
      },
      {
        "id": "47-chapter-select",
        "ok": true,
        "name": "章节直达：未解锁置灰禁用，已通关章节从标题直接重进并持久化"
      },
      {
        "id": "48-achievement-wall",
        "ok": true,
        "name": "成就墙：首通/全结局/收集率三类徽章 Canvas 展示与状态联动"
      },
      {
        "id": "49-enhance-bilingual",
        "ok": true,
        "name": "新增页面双语即时切换：角色图鉴/结局回顾/章节直达/成就墙与标题入口"
      }
    ],
    "done": true
  },
  "booterr": [],
  "net": {
    "fetch": 0,
    "xhr": 0,
    "websocket": 0,
    "beacon": 0,
    "external": 0,
    "requests": []
  },
  "origin": "http://localhost:8138",
  "resources": [
    "http://localhost:8138/vanta-nine/static/play68.js",
    "http://localhost:8138/vanta-nine/static/play68bar.js",
    "http://localhost:8138/vanta-nine/js/game.js",
    "http://localhost:8138/vanta-nine/js/data.js",
    "http://localhost:8138/vanta-nine/js/lang-en.js",
    "http://localhost:8138/vanta-nine/js/i18n.js",
    "http://localhost:8138/vanta-nine/js/engine.js",
    "http://localhost:8138/vanta-nine/js/art.js",
    "http://localhost:8138/vanta-nine/js/audio.js",
    "http://localhost:8138/vanta-nine/js/autotest.js"
  ],
  "externalResources": [],
  "charset": "UTF-8",
  "console": "",
  "errors_cmd": ""
}
```

## 2. 双语切换实测记录

实测流程：清空 localStorage → 推进解锁角色（进入角色节点）、通关前置章节（进入末章节点）、抵达结局并生成本局路径 → 标题画面按钮打开角色图鉴/结局回顾/章节直达/成就墙（中文）→ 点击标题 `English` → 逐页检查英文页面、无中文残留与 Canvas 数据 → 打开角色图鉴面板时即时切换 en→zh→en → 刷新验证语言与三类进度持久化 → 采集外网/控制台审计。

```json
{
  "game": "vanta-nine",
  "url": "http://localhost:8138/vanta-nine/",
  "prefix": "vnt.",
  "initial": {
    "lang": "zh",
    "titleH": "万塔九号",
    "newTitleButtons": [
      "角色图鉴",
      "结局回顾",
      "章节直达",
      "成就墙"
    ],
    "storageKeys": {
      "lang": null,
      "chars": null,
      "chapters": null,
      "timeline": null
    }
  },
  "setup": {
    "charUnlocked": "[\"yan\"]",
    "chapters": "[1,2,3]",
    "timeline": "{\"nodes\":[\"end_open_channel\"],\"endingId\":\"open_channel\"}",
    "charInfo": {
      "total": 5,
      "unlocked": 1,
      "rows": [
        {
          "key": "yan",
          "unlocked": true,
          "name": "沈砚",
          "role": "轨道安全调查员",
          "chapters": [
            1,
            2,
            3
          ],
          "chapterLabels": [
            "第一章",
            "第二章",
            "第三章"
          ]
        },
        {
          "key": "qiao",
          "unlocked": false,
          "name": "",
          "role": "",
          "chapters": [
            1,
            2,
            3
          ],
          "chapterLabels": [
            "第一章",
            "第二章",
            "第三章"
          ]
        },
        {
          "key": "lu",
          "unlocked": false,
          "name": "",
          "role": "",
          "chapters": [
            3
          ],
          "chapterLabels": [
            "第三章"
          ]
        },
        {
          "key": "su",
          "unlocked": false,
          "name": "",
          "role": "",
          "chapters": [
            2
          ],
          "chapterLabels": [
            "第二章"
          ]
        },
        {
          "key": "zhou",
          "unlocked": false,
          "name": "",
          "role": "",
          "chapters": [
            3
          ],
          "chapterLabels": [
            "第三章"
          ]
        }
      ],
      "canvasCount": 0
    },
    "chapterInfo": {
      "total": 3,
      "cleared": 3,
      "chapters": [
        {
          "n": 1,
          "kicker": "第一章",
          "title": "无人应答",
          "sub": "泊位 · 失联的第十九天",
          "unlocked": true,
          "entry": "c1_intro"
        },
        {
          "n": 2,
          "kicker": "第二章",
          "title": "静默舱段",
          "sub": "冷冻舱 · 隐瞒的生命信号",
          "unlocked": true,
          "entry": "c2_intro"
        },
        {
          "n": 3,
          "kicker": "第三章",
          "title": "九号回响",
          "sub": "核心 · 回声藻与归航抉择",
          "unlocked": true,
          "entry": "c3_intro"
        }
      ]
    },
    "reviewInfo": {
      "rows": [
        {
          "index": 1,
          "id": "open_channel",
          "rank": "true",
          "unlocked": true,
          "title": "破晓频道",
          "summary": "你带着真相、权限与修好的通信阵列，唤醒了沉睡的船员。应急频道在黎明时接通，万塔九号的十九天不再是一段被删除的记录。",
          "condition": "识破真相、拿到舰长权限码、修复通信阵列，并至少找到一名船员后广播求救。"
        },
        {
          "index": 2,
          "id": "silent_orbit",
          "rank": "good",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "修复通信并找到两名船员，但缺少真相或权限码时选择广播。"
        },
        {
          "index": 3,
          "id": "station_heart",
          "rank": "good",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "找到两名船员并持有舰长权限码，选择带走核心与冷冻舱返航。"
        },
        {
          "index": 4,
          "id": "bridge_keep",
          "rank": "normal",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "获得栈桥的信任后，选择与它一起留在核心。"
        },
        {
          "index": 5,
          "id": "sleeper_echo",
          "rank": "normal",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "找到至少一名船员但没有凑齐两名，选择带走核心与冷冻舱。"
        },
        {
          "index": 6,
          "id": "lonely_return",
          "rank": "bad",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "没有找到船员时选择返航或广播，或销毁站点后独自离开。"
        },
        {
          "index": 7,
          "id": "signal_ghost",
          "rank": "bad",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "没有修复通信阵列就选择广播求救。"
        },
        {
          "index": 8,
          "id": "vanta_silence",
          "rank": "bad",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "在栈桥不信任你时接入核心，或直接关闭主电源。"
        }
      ],
      "timeline": [
        "end_open_channel"
      ],
      "timelineCount": 1,
      "endingId": "open_channel"
    },
    "achievementInfo": {
      "overall": {
        "collected": 1,
        "total": 80,
        "rate": 1
      },
      "localCollected": 1,
      "totalEndings": 8,
      "badges": [
        {
          "id": "first_clear",
          "unlocked": true,
          "progress": 1,
          "target": 1,
          "titleKey": "achFirstTitle",
          "descKey": "achFirstDesc",
          "title": "首通",
          "desc": "在任意叙事游戏中抵达一个结局"
        },
        {
          "id": "all_endings",
          "unlocked": false,
          "progress": 1,
          "target": 8,
          "titleKey": "achAllTitle",
          "descKey": "achAllDesc",
          "title": "全结局",
          "desc": "收集任意一款叙事游戏的全部结局"
        },
        {
          "id": "collection_100",
          "unlocked": false,
          "progress": 1,
          "target": 80,
          "titleKey": "achCollectionTitle",
          "descKey": "achCollectionDesc",
          "title": "全站收集率 100%",
          "desc": "全站 10 款叙事游戏结局图鉴全部收集"
        }
      ],
      "canvases": 0
    }
  },
  "panels_zh": {
    "characters": {
      "title": "角色图鉴",
      "open": true,
      "cjkCount": 149,
      "textSample": "角色图鉴 关闭 已解锁 1 / 5 位角色 · 随剧情推进自动解锁并持久化沈砚轨道安全调查员出场章节：第一章、第二章、第三章已解锁？？？在剧情中与 TA 相遇后解锁出场章节：？？？未解锁？？？在剧情中与 TA 相遇后解锁出场章节：？？？未解锁？？？在剧情中与 TA 相遇后解锁出场章节：？？？未解锁？？？在剧情中与 TA 相遇后解锁出场章节：？？？未解锁",
      "canvases": 5,
      "unlockedCards": 1,
      "lockedCards": 4,
      "unlockedSample": {
        "name": "沈砚",
        "role": "轨道安全调查员",
        "chapters": "出场章节：第一章、第二章、第三章"
      },
      "canvasData": {
        "width": 360,
        "height": 420,
        "prefix": "data:image/png;base64,",
        "length": 194710
      }
    },
    "endingsReview": {
      "title": "多结局对比回顾",
      "open": true,
      "cjkCount": 696,
      "textSample": "多结局对比回顾 关闭 已解锁 1 / 8 个结局 · 摘要、达成条件与本局路径回顾本局路径时间线共 1 个节点 · 结局：破晓频道节点 1第三章 · end_open_channel应急频率在第三秒被地面站接起。你把陆衡的日志、舰长权限码、三名船员的回声信号一起送上… · 破晓频道结局 01 · 真结局已解锁破晓频道一句话摘要：你带着真相、权限与修好的通信阵列，唤醒了沉睡的船员。应急频道在黎明时接通，万塔九号的十九天不再是一段被删除的记录。达成条件：识破真相、拿到舰长权限码、修复通信阵列，并至少找到一名船员后广播求",
      "rows": 8,
      "unlockedRows": 1,
      "timelineNodes": 1,
      "unlockedSample": {
        "title": "破晓频道",
        "summary": "一句话摘要：你带着真相、权限与修好的通信阵列，唤醒了沉睡的船员。应急频道在黎明时接通，万塔九号的十九天不再是一段被删除的记录。",
        "condition": "达成条件：识破真相、拿到舰长权限码、修复通信阵列，并至少找到一名船员后广播求救。"
      },
      "timelineSample": "节点 1第三章 · end_open_channel应急频率在第三秒被地面站接起。你把陆衡的日志、舰长权限码、三名船员的回声信号一起送上… · 破晓频道"
    },
    "chapters": {
      "title": "章节直达",
      "open": true,
      "cjkCount": 105,
      "textSample": "章节直达 关闭 已通关 3 / 3 章 · 点击已通关章节可从该章开头重进第一章已通关 · 可重进无人应答泊位 · 失联的第十九天重进本章第二章已通关 · 可重进静默舱段冷冻舱 · 隐瞒的生命信号重进本章第三章已通关 · 可重进九号回响核心 · 回声藻与归航抉择重进本章",
      "chapters": 3,
      "unlockedChapters": 3,
      "lockedChapters": 0,
      "unlockedEnabled": true,
      "lockedDisabled": true,
      "chapterStates": [
        {
          "n": "1",
          "locked": false,
          "disabled": false
        },
        {
          "n": "2",
          "locked": false,
          "disabled": false
        },
        {
          "n": "3",
          "locked": false,
          "disabled": false
        }
      ]
    },
    "achievements": {
      "title": "成就墙",
      "open": true,
      "cjkCount": 94,
      "textSample": "成就墙 关闭 叙事成就 1 / 3 · 首通 / 全结局 / 全站收集率 100%首通在任意叙事游戏中抵达一个结局本作结局 1 / 8已解锁全结局收集任意一款叙事游戏的全部结局本作结局 1 / 8未解锁全站收集率 100%全站 10 款叙事游戏结局图鉴全部收集全站收集 1 / 80 · 1%未解锁",
      "badges": 3,
      "unlockedBadges": 1,
      "badgeIds": [
        "first_clear",
        "all_endings",
        "collection_100"
      ],
      "canvases": [
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 63298
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51678
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51398
        }
      ]
    }
  },
  "title_after_en_click": {
    "lang": {
      "language": "en",
      "stored": "en",
      "initial": "en",
      "supported": [
        "zh",
        "en"
      ],
      "htmlLang": "en",
      "title": "VANTA NINE",
      "hasPack": true
    },
    "htmlLang": "en",
    "titleH": "VANTA NINE",
    "newTitleButtons": [
      "Character Gallery",
      "Ending Review",
      "Chapter Select",
      "Achievement Wall"
    ],
    "stored": "en"
  },
  "panels_en": {
    "characters": {
      "title": "Character Gallery",
      "open": true,
      "cjkCount": 0,
      "textSample": "Character Gallery Close Unlocked 1 / 5 characters · Unlocked as the story progresses and saved persistentlyShen YanOrbital Safety InvestigatorAppears in: Chapter One, Chapter Two, Chapter ThreeUnlocked???Meet this character in the story to unlockAppears in: ??",
      "canvases": 5,
      "unlockedCards": 1,
      "lockedCards": 4,
      "unlockedSample": {
        "name": "Shen Yan",
        "role": "Orbital Safety Investigator",
        "chapters": "Appears in: Chapter One, Chapter Two, Chapter Three"
      },
      "canvasData": {
        "width": 360,
        "height": 420,
        "prefix": "data:image/png;base64,",
        "length": 194710
      }
    },
    "endingsReview": {
      "title": "Ending Review",
      "open": true,
      "cjkCount": 0,
      "textSample": "Ending Review Close Unlocked 1 / 8 endings · Summaries, conditions and this run's pathThis Run's Path1 nodes · Ending: Dawn ChannelNode 1Chapter Three · end_open_channelThe ground station answers on the emergency frequency at the third secon… · Dawn ChannelEnd",
      "rows": 8,
      "unlockedRows": 1,
      "timelineNodes": 1,
      "unlockedSample": {
        "title": "Dawn Channel",
        "summary": "One-line summary: With the truth, the access code, and a repaired comms array, you wake the sleeping",
        "condition": "Unlock condition: Uncover the truth, obtain the captain's access code, repair the comms array, and f"
      },
      "timelineSample": "Node 1Chapter Three · end_open_channelThe ground station answers on the emergency frequency at the third secon… · Dawn C"
    },
    "chapters": {
      "title": "Chapter Select",
      "open": true,
      "cjkCount": 0,
      "textSample": "Chapter Select Close Cleared 3 / 3 chapters · Select a cleared chapter to replay from its openingChapter OneCleared · ReplayNo AnswerDocking Bay · The Nineteenth Day of SilenceReplay ChapterChapter TwoCleared · ReplayThe Silent SectorCryo Bay · The Hidden Life",
      "chapters": 3,
      "unlockedChapters": 3,
      "lockedChapters": 0,
      "unlockedEnabled": true,
      "lockedDisabled": true,
      "chapterStates": [
        {
          "n": "1",
          "locked": false,
          "disabled": false
        },
        {
          "n": "2",
          "locked": false,
          "disabled": false
        },
        {
          "n": "3",
          "locked": false,
          "disabled": false
        }
      ]
    },
    "achievements": {
      "title": "Achievement Wall",
      "open": true,
      "cjkCount": 0,
      "textSample": "Achievement Wall Close Narrative achievements 1 / 3 · First Clear / All Endings / 100% Site CollectionFirst ClearReach any ending in a Story Arcade gameThis game: 1 / 8 endingsUnlockedAll EndingsCollect every ending of any Story Arcade gameThis game: 1 / 8 end",
      "badges": 3,
      "unlockedBadges": 1,
      "badgeIds": [
        "first_clear",
        "all_endings",
        "collection_100"
      ],
      "canvases": [
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 63298
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51678
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51398
        }
      ]
    }
  },
  "live_switch": {
    "enTitle": "Character Gallery",
    "zhTitle": "角色图鉴",
    "zhOpen": true,
    "backEnTitle": "Character Gallery",
    "backEnOpen": true,
    "lang": "en"
  },
  "after_reload": {
    "lang": {
      "language": "en",
      "stored": "en",
      "initial": "en",
      "supported": [
        "zh",
        "en"
      ],
      "htmlLang": "en",
      "title": "VANTA NINE",
      "hasPack": true
    },
    "htmlLang": "en",
    "titleH": "VANTA NINE",
    "storedChars": "[\"yan\"]",
    "storedChapters": "[1,2,3]",
    "storedTimeline": "{\"nodes\":[\"end_open_channel\"],\"endingId\":\"open_channel\"}",
    "unlockedCharacters": 1,
    "canvases": 5,
    "clearedChapters": 3,
    "timelineCount": 1
  },
  "audit": {
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "resources": [
      "http://localhost:8138/vanta-nine/static/play68.js",
      "http://localhost:8138/vanta-nine/static/play68bar.js",
      "http://localhost:8138/vanta-nine/js/game.js",
      "http://localhost:8138/vanta-nine/js/data.js",
      "http://localhost:8138/vanta-nine/js/lang-en.js",
      "http://localhost:8138/vanta-nine/js/i18n.js",
      "http://localhost:8138/vanta-nine/js/engine.js",
      "http://localhost:8138/vanta-nine/js/art.js",
      "http://localhost:8138/vanta-nine/js/audio.js",
      "http://localhost:8138/vanta-nine/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "origin": "http://localhost:8138",
    "booterr": []
  },
  "console": "",
  "errors_cmd": ""
}
```

## 3. 控制台与外网审计完整输出

```json
{
  "language_switch_session": {
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "resources": [
      "http://localhost:8138/vanta-nine/static/play68.js",
      "http://localhost:8138/vanta-nine/static/play68bar.js",
      "http://localhost:8138/vanta-nine/js/game.js",
      "http://localhost:8138/vanta-nine/js/data.js",
      "http://localhost:8138/vanta-nine/js/lang-en.js",
      "http://localhost:8138/vanta-nine/js/i18n.js",
      "http://localhost:8138/vanta-nine/js/engine.js",
      "http://localhost:8138/vanta-nine/js/art.js",
      "http://localhost:8138/vanta-nine/js/audio.js",
      "http://localhost:8138/vanta-nine/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "origin": "http://localhost:8138",
    "booterr": []
  },
  "language_switch_console": "",
  "language_switch_errors": "",
  "autotest_round1": {
    "test": {
      "pass": 49,
      "fail": 0,
      "total": 49,
      "done": true
    },
    "booterr": [],
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "origin": "http://localhost:8138",
    "resources": [
      "http://localhost:8138/vanta-nine/static/play68.js",
      "http://localhost:8138/vanta-nine/static/play68bar.js",
      "http://localhost:8138/vanta-nine/js/game.js",
      "http://localhost:8138/vanta-nine/js/data.js",
      "http://localhost:8138/vanta-nine/js/lang-en.js",
      "http://localhost:8138/vanta-nine/js/i18n.js",
      "http://localhost:8138/vanta-nine/js/engine.js",
      "http://localhost:8138/vanta-nine/js/art.js",
      "http://localhost:8138/vanta-nine/js/audio.js",
      "http://localhost:8138/vanta-nine/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "browser_console": "",
    "browser_errors": ""
  }
}
```

- 全部资源均来自本地 `http://localhost:8138/vanta-nine/`，无外链。
- `__NET` fetch/xhr/websocket/beacon=0、external=0；浏览器 console 与 page errors 为空；`__BOOTERR=[]`。
## 4. 终检复跑 autotest 完整输出（全部增强完成后第二轮）

终检阶段重新清空 localStorage 并独立会话运行 `?autotest=1` 的完整输出：

```json
{
  "test": {
    "pass": 49,
    "fail": 0,
    "total": 49,
    "results": [
      {
        "id": "01-boot",
        "ok": true,
        "name": "启动零报错"
      },
      {
        "id": "02-finite",
        "ok": true,
        "name": "推进 120 帧后关键数值有限"
      },
      {
        "id": "03-core-math",
        "ok": true,
        "name": "核心机制数学：条件判断、效果叠加与变量钳制"
      },
      {
        "id": "04-score-progress",
        "ok": true,
        "name": "完成度计分：收集结局提高得分，进度保持 0-100 整数"
      },
      {
        "id": "05-failure",
        "ok": true,
        "name": "失败路径可达：坏结局节点进入 ending 状态"
      },
      {
        "id": "06-win",
        "ok": true,
        "name": "通关路径可达：好/真结局节点完成结局并上报"
      },
      {
        "id": "07-report-sequence",
        "ok": true,
        "name": "上报帧序 ready → progress → event/gameOver → complete"
      },
      {
        "id": "08-best-storage",
        "ok": true,
        "name": "best 纪录局部读写并恢复原值"
      },
      {
        "id": "09-input-simulation",
        "ok": true,
        "name": "输入模拟生效：空格跳字 + 数字键选择改变节点与变量"
      },
      {
        "id": "10-branch-coverage",
        "ok": true,
        "name": "分支覆盖：全部结局可达 + 零死路 + 零孤立节点 + 无假分支"
      },
      {
        "id": "11-branch-ratio",
        "ok": true,
        "name": "分支节点占比 ≥35%"
      },
      {
        "id": "12-branch-count",
        "ok": true,
        "name": "分支节点数 ≥ 40"
      },
      {
        "id": "13-chapter-count",
        "ok": true,
        "name": "章节数 ≥ 3"
      },
      {
        "id": "14-ending-count",
        "ok": true,
        "name": "结局数 ≥ 6"
      },
      {
        "id": "15-hidden-vars",
        "ok": true,
        "name": "隐藏变量影响分支 ≥ 3"
      },
      {
        "id": "16-graph-structure",
        "ok": true,
        "name": "节点图无环且最长路径可达结局"
      },
      {
        "id": "17-graph-snapshot",
        "ok": true,
        "name": "G.graph() 返回只读节点图快照且统计一致"
      },
      {
        "id": "18-save-slots",
        "ok": true,
        "name": "≥3 个手动存档位：保存后变动再读取可精确还原"
      },
      {
        "id": "19-autosave",
        "ok": true,
        "name": "自动存档随节点推进写入 localStorage"
      },
      {
        "id": "20-rollback",
        "ok": true,
        "name": "回溯到已读节点恢复状态且不覆盖任何存档"
      },
      {
        "id": "21-ending-collect-persistence",
        "ok": true,
        "name": "结局图鉴持久化：点亮→清空→再次通关恢复"
      },
      {
        "id": "22-typing-fastforward",
        "ok": true,
        "name": "打字机可跳过，已读快进开关可切换"
      },
      {
        "id": "23-audio-state",
        "ok": true,
        "name": "默认静音且 BGM 状态可切换"
      },
      {
        "id": "24-touch-dom-choice",
        "ok": true,
        "name": "触屏/键鼠双端绑定存在，DOM 点击选项可推进"
      },
      {
        "id": "25-full-playthrough",
        "ok": true,
        "name": "整局自动快进到结局无异常无 NaN"
      },
      {
        "id": "26-restart-reset",
        "ok": true,
        "name": "重新开始后节点、变量、历史复位"
      },
      {
        "id": "27-zero-external-network",
        "ok": true,
        "name": "零外网请求审计通过"
      },
      {
        "id": "28-utf8-chinese",
        "ok": true,
        "name": "UTF-8 中文文案正常渲染无替换字符"
      },
      {
        "id": "29-day-monotonic",
        "ok": true,
        "name": "按天推进（若适用）：日期覆盖且沿节点边单调不倒退"
      },
      {
        "id": "30-no-fake-branch",
        "ok": true,
        "name": "同章节选择必有可感知后果：选项目标与目标文本均不重复"
      },
      {
        "id": "31-daily-seed-two-dates",
        "ok": true,
        "name": "每日挑战种子：UTC 日期纯函数确定、双日期不同、非法日期拒绝"
      },
      {
        "id": "32-daily-start-ui",
        "ok": true,
        "name": "每日挑战开局变体生效并在界面明示"
      },
      {
        "id": "33-branch-graph-page",
        "ok": true,
        "name": "分支图谱：节点图渲染、未解锁置灰、已解锁节点点击回跳"
      },
      {
        "id": "34-author-notes-page",
        "ok": true,
        "name": "作者手记页：创作说明渲染且可开关"
      },
      {
        "id": "35-share-card",
        "ok": true,
        "name": "结局分享卡片：Canvas 渲染图鉴统计并支持下载"
      },
      {
        "id": "36-story-achievements-protocol",
        "ok": true,
        "name": "叙事成就上报：首通 / 全结局 / 收集率 100% 走站点事件协议"
      },
      {
        "id": "37-i18n-pack-completeness",
        "ok": true,
        "name": "英文语言包完整：全部节点/选项/结局/章节/UI 数据有非空 en 且 ≠ zh、无中文残留"
      },
      {
        "id": "38-i18n-ui-switch-en",
        "ok": true,
        "name": "切换 English：标题/界面/剧情/选项即时切换，en 文本非空且无中文残留"
      },
      {
        "id": "39-i18n-switch-back-lossless",
        "ok": true,
        "name": "English ↔ 中文无损切回：节点状态、历史与中文文案完整恢复"
      },
      {
        "id": "40-i18n-preference-persistence",
        "ok": true,
        "name": "语言偏好持久化：写入该款前缀 localStorage，重新读取优先"
      },
      {
        "id": "41-i18n-save-compat",
        "ok": true,
        "name": "中文存档兼容：切 English 后可读取继续，历史文案快照迁移为当前语言"
      },
      {
        "id": "42-ending-compare-table",
        "ok": true,
        "name": "结局对照表：全部结局中英文名称与达成条件对照，面板可达"
      },
      {
        "id": "43-share-card-bilingual",
        "ok": true,
        "name": "结局分享卡片：按当前语言双语渲染，zh/en 出图不同且可下载"
      },
      {
        "id": "44-i18n-title-pause-controls",
        "ok": true,
        "name": "标题画面与暂停菜单：中文/English 控件可点击切换，面板与状态不丢失"
      },
      {
        "id": "45-character-gallery",
        "ok": true,
        "name": "角色图鉴：Canvas 立绘卡、简介/出场章节、随剧情解锁并持久化"
      },
      {
        "id": "46-ending-review",
        "ok": true,
        "name": "多结局对比回顾：已解锁摘要/达成条件 + 本局节点时间线回顾与持久化"
      },
      {
        "id": "47-chapter-select",
        "ok": true,
        "name": "章节直达：未解锁置灰禁用，已通关章节从标题直接重进并持久化"
      },
      {
        "id": "48-achievement-wall",
        "ok": true,
        "name": "成就墙：首通/全结局/收集率三类徽章 Canvas 展示与状态联动"
      },
      {
        "id": "49-enhance-bilingual",
        "ok": true,
        "name": "新增页面双语即时切换：角色图鉴/结局回顾/章节直达/成就墙与标题入口"
      }
    ],
    "done": true
  },
  "booterr": [],
  "net": {
    "fetch": 0,
    "xhr": 0,
    "websocket": 0,
    "beacon": 0,
    "external": 0,
    "requests": []
  },
  "origin": "http://localhost:8138",
  "resources": [
    "http://localhost:8138/vanta-nine/static/play68.js",
    "http://localhost:8138/vanta-nine/static/play68bar.js",
    "http://localhost:8138/vanta-nine/js/game.js",
    "http://localhost:8138/vanta-nine/js/data.js",
    "http://localhost:8138/vanta-nine/js/lang-en.js",
    "http://localhost:8138/vanta-nine/js/i18n.js",
    "http://localhost:8138/vanta-nine/js/engine.js",
    "http://localhost:8138/vanta-nine/js/art.js",
    "http://localhost:8138/vanta-nine/js/audio.js",
    "http://localhost:8138/vanta-nine/js/autotest.js"
  ],
  "externalResources": [],
  "charset": "UTF-8",
  "console": "",
  "errors_cmd": ""
}
```

## 5. 终检复跑控制台与外网审计完整输出

```json
{
  "autotest_round2": {
    "test": {
      "pass": 49,
      "fail": 0,
      "total": 49,
      "done": true
    },
    "booterr": [],
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "origin": "http://localhost:8138",
    "resources": [
      "http://localhost:8138/vanta-nine/static/play68.js",
      "http://localhost:8138/vanta-nine/static/play68bar.js",
      "http://localhost:8138/vanta-nine/js/game.js",
      "http://localhost:8138/vanta-nine/js/data.js",
      "http://localhost:8138/vanta-nine/js/lang-en.js",
      "http://localhost:8138/vanta-nine/js/i18n.js",
      "http://localhost:8138/vanta-nine/js/engine.js",
      "http://localhost:8138/vanta-nine/js/art.js",
      "http://localhost:8138/vanta-nine/js/audio.js",
      "http://localhost:8138/vanta-nine/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "browser_console": "",
    "browser_errors": ""
  }
}
```

- 第二轮结果：`pass=49 / total=49 / fail=0 / done=true`；`__NET.external=0`；外网资源 0；控制台与 page errors 为空；`__BOOTERR=[]`。

<!-- END COMPLETE ENHANCE EXCERPT: vanta-nine -->

### 4.3 mountain-whispers · Mountain Whispers 山村志怪录

<!-- BEGIN COMPLETE ENHANCE EXCERPT: mountain-whispers -->

# mountain-whispers · v1.3 三项增强交付证据（Mountain Whispers 山村志怪录）

- 交付目录：`packages/games/mountain-whispers/`
- 采集日期：2026-12-22（UTC）
- 交付状态：**EVIDENCE COMPLETE** — 角色图鉴 / 多结局对比回顾 / 章节直达（全系列）+ 成就墙（共用引擎，旗舰完整展示）已完成；三项增强后即时 autotest 完整输出、控制台与外网审计、双语切换实测记录齐备。

## 0. 增强交付摘要

| 项目 | 结果 |
|---|---|
| 三项增强后即时 autotest | 49/49，fail=0，done=True（完整输出见 §1） |
| 角色图鉴 | 角色卡 4 位，Canvas 立绘卡 4 张，setup 后解锁 1 位；持久化 `${prefix}chars` |
| 多结局对比回顾 | 7 个结局卡片，本局时间线 1 节点；持久化 `${prefix}timeline` |
| 章节直达 | 章节 3 个，已通关 3 个（可重进），未解锁 0 个（置灰禁用）；持久化 `${prefix}chapters` |
| 成就墙 | Canvas 徽章 3 枚（first_clear, all_endings, collection_100），已解锁 1 枚 |
| 双语实测 | zh 页面标题 `角色图鉴` / `多结局对比回顾` / `章节直达` / `成就墙`；en 页面 CJK 残留 = 0/0/0/0；面板打开时即时切换 en→zh→en 通过；刷新后语言 `en` |
| 控制台/外网审计 | language-switch session：external=0，externalResources=0，__BOOTERR=[]，console=0，errors=0；autotest session：0 / 0 |

## 1. 三项增强完成后即时运行 autotest 完整输出

采集方式：独立 Chromium 会话先清空 localStorage，再打开 `http://localhost:8138/mountain-whispers/?autotest=1`，轮询 `window.__TEST.done === true` 后读取完整 `window.__TEST`、`__BOOTERR`、`__NET`、性能资源列表、`document.characterSet`、浏览器 console 与 page errors。

```json
{
  "test": {
    "pass": 49,
    "fail": 0,
    "total": 49,
    "results": [
      {
        "id": "01-boot",
        "ok": true,
        "name": "启动零报错"
      },
      {
        "id": "02-finite",
        "ok": true,
        "name": "推进 120 帧后关键数值有限"
      },
      {
        "id": "03-core-math",
        "ok": true,
        "name": "核心机制数学：条件判断、效果叠加与变量钳制"
      },
      {
        "id": "04-score-progress",
        "ok": true,
        "name": "完成度计分：收集结局提高得分，进度保持 0-100 整数"
      },
      {
        "id": "05-failure",
        "ok": true,
        "name": "失败路径可达：坏结局节点进入 ending 状态"
      },
      {
        "id": "06-win",
        "ok": true,
        "name": "通关路径可达：好/真结局节点完成结局并上报"
      },
      {
        "id": "07-report-sequence",
        "ok": true,
        "name": "上报帧序 ready → progress → event/gameOver → complete"
      },
      {
        "id": "08-best-storage",
        "ok": true,
        "name": "best 纪录局部读写并恢复原值"
      },
      {
        "id": "09-input-simulation",
        "ok": true,
        "name": "输入模拟生效：空格跳字 + 数字键选择改变节点与变量"
      },
      {
        "id": "10-branch-coverage",
        "ok": true,
        "name": "分支覆盖：全部结局可达 + 零死路 + 零孤立节点 + 无假分支"
      },
      {
        "id": "11-branch-ratio",
        "ok": true,
        "name": "分支节点占比 ≥35%"
      },
      {
        "id": "12-branch-count",
        "ok": true,
        "name": "分支节点数 ≥ 40"
      },
      {
        "id": "13-chapter-count",
        "ok": true,
        "name": "章节数 ≥ 3"
      },
      {
        "id": "14-ending-count",
        "ok": true,
        "name": "结局数 ≥ 6"
      },
      {
        "id": "15-hidden-vars",
        "ok": true,
        "name": "隐藏变量影响分支 ≥ 3"
      },
      {
        "id": "16-graph-structure",
        "ok": true,
        "name": "节点图无环且最长路径可达结局"
      },
      {
        "id": "17-graph-snapshot",
        "ok": true,
        "name": "G.graph() 返回只读节点图快照且统计一致"
      },
      {
        "id": "18-save-slots",
        "ok": true,
        "name": "≥3 个手动存档位：保存后变动再读取可精确还原"
      },
      {
        "id": "19-autosave",
        "ok": true,
        "name": "自动存档随节点推进写入 localStorage"
      },
      {
        "id": "20-rollback",
        "ok": true,
        "name": "回溯到已读节点恢复状态且不覆盖任何存档"
      },
      {
        "id": "21-ending-collect-persistence",
        "ok": true,
        "name": "结局图鉴持久化：点亮→清空→再次通关恢复"
      },
      {
        "id": "22-typing-fastforward",
        "ok": true,
        "name": "打字机可跳过，已读快进开关可切换"
      },
      {
        "id": "23-audio-state",
        "ok": true,
        "name": "默认静音且 BGM 状态可切换"
      },
      {
        "id": "24-touch-dom-choice",
        "ok": true,
        "name": "触屏/键鼠双端绑定存在，DOM 点击选项可推进"
      },
      {
        "id": "25-full-playthrough",
        "ok": true,
        "name": "整局自动快进到结局无异常无 NaN"
      },
      {
        "id": "26-restart-reset",
        "ok": true,
        "name": "重新开始后节点、变量、历史复位"
      },
      {
        "id": "27-zero-external-network",
        "ok": true,
        "name": "零外网请求审计通过"
      },
      {
        "id": "28-utf8-chinese",
        "ok": true,
        "name": "UTF-8 中文文案正常渲染无替换字符"
      },
      {
        "id": "29-day-monotonic",
        "ok": true,
        "name": "按天推进（若适用）：日期覆盖且沿节点边单调不倒退"
      },
      {
        "id": "30-no-fake-branch",
        "ok": true,
        "name": "同章节选择必有可感知后果：选项目标与目标文本均不重复"
      },
      {
        "id": "31-daily-seed-two-dates",
        "ok": true,
        "name": "每日挑战种子：UTC 日期纯函数确定、双日期不同、非法日期拒绝"
      },
      {
        "id": "32-daily-start-ui",
        "ok": true,
        "name": "每日挑战开局变体生效并在界面明示"
      },
      {
        "id": "33-branch-graph-page",
        "ok": true,
        "name": "分支图谱：节点图渲染、未解锁置灰、已解锁节点点击回跳"
      },
      {
        "id": "34-author-notes-page",
        "ok": true,
        "name": "作者手记页：创作说明渲染且可开关"
      },
      {
        "id": "35-share-card",
        "ok": true,
        "name": "结局分享卡片：Canvas 渲染图鉴统计并支持下载"
      },
      {
        "id": "36-story-achievements-protocol",
        "ok": true,
        "name": "叙事成就上报：首通 / 全结局 / 收集率 100% 走站点事件协议"
      },
      {
        "id": "37-i18n-pack-completeness",
        "ok": true,
        "name": "英文语言包完整：全部节点/选项/结局/章节/UI 数据有非空 en 且 ≠ zh、无中文残留"
      },
      {
        "id": "38-i18n-ui-switch-en",
        "ok": true,
        "name": "切换 English：标题/界面/剧情/选项即时切换，en 文本非空且无中文残留"
      },
      {
        "id": "39-i18n-switch-back-lossless",
        "ok": true,
        "name": "English ↔ 中文无损切回：节点状态、历史与中文文案完整恢复"
      },
      {
        "id": "40-i18n-preference-persistence",
        "ok": true,
        "name": "语言偏好持久化：写入该款前缀 localStorage，重新读取优先"
      },
      {
        "id": "41-i18n-save-compat",
        "ok": true,
        "name": "中文存档兼容：切 English 后可读取继续，历史文案快照迁移为当前语言"
      },
      {
        "id": "42-ending-compare-table",
        "ok": true,
        "name": "结局对照表：全部结局中英文名称与达成条件对照，面板可达"
      },
      {
        "id": "43-share-card-bilingual",
        "ok": true,
        "name": "结局分享卡片：按当前语言双语渲染，zh/en 出图不同且可下载"
      },
      {
        "id": "44-i18n-title-pause-controls",
        "ok": true,
        "name": "标题画面与暂停菜单：中文/English 控件可点击切换，面板与状态不丢失"
      },
      {
        "id": "45-character-gallery",
        "ok": true,
        "name": "角色图鉴：Canvas 立绘卡、简介/出场章节、随剧情解锁并持久化"
      },
      {
        "id": "46-ending-review",
        "ok": true,
        "name": "多结局对比回顾：已解锁摘要/达成条件 + 本局节点时间线回顾与持久化"
      },
      {
        "id": "47-chapter-select",
        "ok": true,
        "name": "章节直达：未解锁置灰禁用，已通关章节从标题直接重进并持久化"
      },
      {
        "id": "48-achievement-wall",
        "ok": true,
        "name": "成就墙：首通/全结局/收集率三类徽章 Canvas 展示与状态联动"
      },
      {
        "id": "49-enhance-bilingual",
        "ok": true,
        "name": "新增页面双语即时切换：角色图鉴/结局回顾/章节直达/成就墙与标题入口"
      }
    ],
    "done": true
  },
  "booterr": [],
  "net": {
    "fetch": 0,
    "xhr": 0,
    "websocket": 0,
    "beacon": 0,
    "external": 0,
    "requests": []
  },
  "origin": "http://localhost:8138",
  "resources": [
    "http://localhost:8138/mountain-whispers/static/play68.js",
    "http://localhost:8138/mountain-whispers/static/play68bar.js",
    "http://localhost:8138/mountain-whispers/js/game.js",
    "http://localhost:8138/mountain-whispers/js/data.js",
    "http://localhost:8138/mountain-whispers/js/lang-en.js",
    "http://localhost:8138/mountain-whispers/js/i18n.js",
    "http://localhost:8138/mountain-whispers/js/engine.js",
    "http://localhost:8138/mountain-whispers/js/art.js",
    "http://localhost:8138/mountain-whispers/js/audio.js",
    "http://localhost:8138/mountain-whispers/js/autotest.js"
  ],
  "externalResources": [],
  "charset": "UTF-8",
  "console": "",
  "errors_cmd": ""
}
```

## 2. 双语切换实测记录

实测流程：清空 localStorage → 推进解锁角色（进入角色节点）、通关前置章节（进入末章节点）、抵达结局并生成本局路径 → 标题画面按钮打开角色图鉴/结局回顾/章节直达/成就墙（中文）→ 点击标题 `English` → 逐页检查英文页面、无中文残留与 Canvas 数据 → 打开角色图鉴面板时即时切换 en→zh→en → 刷新验证语言与三类进度持久化 → 采集外网/控制台审计。

```json
{
  "game": "mountain-whispers",
  "url": "http://localhost:8138/mountain-whispers/",
  "prefix": "mtw.",
  "initial": {
    "lang": "zh",
    "titleH": "山村志怪录",
    "newTitleButtons": [
      "角色图鉴",
      "结局回顾",
      "章节直达",
      "成就墙"
    ],
    "storageKeys": {
      "lang": null,
      "chars": null,
      "chapters": null,
      "timeline": null
    }
  },
  "setup": {
    "charUnlocked": "[\"gu\"]",
    "chapters": "[1,2,3]",
    "timeline": "{\"nodes\":[\"end_three_tales\"],\"endingId\":\"three_tales\"}",
    "charInfo": {
      "total": 4,
      "unlocked": 1,
      "rows": [
        {
          "key": "gu",
          "unlocked": true,
          "name": "顾行",
          "role": "进山采风的民俗学者",
          "chapters": [
            1,
            2,
            3
          ],
          "chapterLabels": [
            "第一章",
            "第二章",
            "第三章"
          ]
        },
        {
          "key": "ahe",
          "unlocked": false,
          "name": "",
          "role": "",
          "chapters": [
            1,
            2,
            3
          ],
          "chapterLabels": [
            "第一章",
            "第二章",
            "第三章"
          ]
        },
        {
          "key": "qi",
          "unlocked": false,
          "name": "",
          "role": "",
          "chapters": [
            1,
            3
          ],
          "chapterLabels": [
            "第一章",
            "第三章"
          ]
        },
        {
          "key": "shan",
          "unlocked": false,
          "name": "",
          "role": "",
          "chapters": [
            3
          ],
          "chapterLabels": [
            "第三章"
          ]
        }
      ],
      "canvasCount": 0
    },
    "chapterInfo": {
      "total": 3,
      "cleared": 3,
      "chapters": [
        {
          "n": 1,
          "kicker": "第一章",
          "title": "纸棺",
          "sub": "纸人借寿 · 棺盖上的名字",
          "unlocked": true,
          "entry": "c1_intro"
        },
        {
          "n": 2,
          "kicker": "第二章",
          "title": "借灯",
          "sub": "山路借火 · 灯里藏着谁",
          "unlocked": true,
          "entry": "c2_intro"
        },
        {
          "n": 3,
          "kicker": "第三章",
          "title": "山魈",
          "sub": "后山旧约 · 三则志怪",
          "unlocked": true,
          "entry": "c3_intro"
        }
      ]
    },
    "reviewInfo": {
      "rows": [
        {
          "index": 1,
          "id": "three_tales",
          "rank": "true",
          "unlocked": true,
          "title": "三则志怪",
          "summary": "你记全了纸棺、借灯与山魈的因果，也让村里人重新记起自己可以决定不再用名字抵债。三则志怪最终发表时，署名一栏写着回龙村所有被借走名字的人。",
          "condition": "同时看破纸棺、灯中名字与自己名字的真相，取得村民信任，再把三则志怪寄出去。"
        },
        {
          "index": 2,
          "id": "borrowed_light",
          "rank": "good",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "知晓灯中名字并看见自己的名字，选择提起灯连夜出山。"
        },
        {
          "index": 3,
          "id": "paper_effigy",
          "rank": "good",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "看破纸棺真相并获得村民信任后，烧掉写着自己名字的纸棺。"
        },
        {
          "index": 4,
          "id": "mountain_keeper",
          "rank": "normal",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "获得村民信任后，选择留在村里接过守山香火。"
        },
        {
          "index": 5,
          "id": "quiet_record",
          "rank": "normal",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "看破纸棺与灯的秘密，却没能同时知晓自己的名字或取得足够信任。"
        },
        {
          "index": 6,
          "id": "forgotten_name",
          "rank": "bad",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "没有真正看破三则志怪，或信任不足离开/留下。"
        },
        {
          "index": 7,
          "id": "dead_lantern",
          "rank": "bad",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "未理解纸棺真相就烧棺，或亲手吹灭灯笼。"
        }
      ],
      "timeline": [
        "end_three_tales"
      ],
      "timelineCount": 1,
      "endingId": "three_tales"
    },
    "achievementInfo": {
      "overall": {
        "collected": 1,
        "total": 80,
        "rate": 1
      },
      "localCollected": 1,
      "totalEndings": 7,
      "badges": [
        {
          "id": "first_clear",
          "unlocked": true,
          "progress": 1,
          "target": 1,
          "titleKey": "achFirstTitle",
          "descKey": "achFirstDesc",
          "title": "首通",
          "desc": "在任意叙事游戏中抵达一个结局"
        },
        {
          "id": "all_endings",
          "unlocked": false,
          "progress": 1,
          "target": 7,
          "titleKey": "achAllTitle",
          "descKey": "achAllDesc",
          "title": "全结局",
          "desc": "收集任意一款叙事游戏的全部结局"
        },
        {
          "id": "collection_100",
          "unlocked": false,
          "progress": 1,
          "target": 80,
          "titleKey": "achCollectionTitle",
          "descKey": "achCollectionDesc",
          "title": "全站收集率 100%",
          "desc": "全站 10 款叙事游戏结局图鉴全部收集"
        }
      ],
      "canvases": 0
    }
  },
  "panels_zh": {
    "characters": {
      "title": "角色图鉴",
      "open": true,
      "cjkCount": 127,
      "textSample": "角色图鉴 关闭 已解锁 1 / 4 位角色 · 随剧情推进自动解锁并持久化顾行进山采风的民俗学者出场章节：第一章、第二章、第三章已解锁？？？在剧情中与 TA 相遇后解锁出场章节：？？？未解锁？？？在剧情中与 TA 相遇后解锁出场章节：？？？未解锁？？？在剧情中与 TA 相遇后解锁出场章节：？？？未解锁",
      "canvases": 4,
      "unlockedCards": 1,
      "lockedCards": 3,
      "unlockedSample": {
        "name": "顾行",
        "role": "进山采风的民俗学者",
        "chapters": "出场章节：第一章、第二章、第三章"
      },
      "canvasData": {
        "width": 360,
        "height": 420,
        "prefix": "data:image/png;base64,",
        "length": 200594
      }
    },
    "endingsReview": {
      "title": "多结局对比回顾",
      "open": true,
      "cjkCount": 641,
      "textSample": "多结局对比回顾 关闭 已解锁 1 / 7 个结局 · 摘要、达成条件与本局路径回顾本局路径时间线共 1 个节点 · 结局：三则志怪节点 1第三章 · end_three_tales稿子寄出后的第三个月，省城杂志刊登了《回龙三则》。编辑说这篇稿子最奇怪的地方，是文末… · 三则志怪结局 01 · 真结局已解锁三则志怪一句话摘要：你记全了纸棺、借灯与山魈的因果，也让村里人重新记起自己可以决定不再用名字抵债。三则志怪最终发表时，署名一栏写着回龙村所有被借走名字的人。达成条件：同时看破纸棺、灯中名字与自己名字的真相，取得村",
      "rows": 7,
      "unlockedRows": 1,
      "timelineNodes": 1,
      "unlockedSample": {
        "title": "三则志怪",
        "summary": "一句话摘要：你记全了纸棺、借灯与山魈的因果，也让村里人重新记起自己可以决定不再用名字抵债。三则志怪最终发表时，署名一栏写着回龙村所有被借走名字的人。",
        "condition": "达成条件：同时看破纸棺、灯中名字与自己名字的真相，取得村民信任，再把三则志怪寄出去。"
      },
      "timelineSample": "节点 1第三章 · end_three_tales稿子寄出后的第三个月，省城杂志刊登了《回龙三则》。编辑说这篇稿子最奇怪的地方，是文末… · 三则志怪"
    },
    "chapters": {
      "title": "章节直达",
      "open": true,
      "cjkCount": 97,
      "textSample": "章节直达 关闭 已通关 3 / 3 章 · 点击已通关章节可从该章开头重进第一章已通关 · 可重进纸棺纸人借寿 · 棺盖上的名字重进本章第二章已通关 · 可重进借灯山路借火 · 灯里藏着谁重进本章第三章已通关 · 可重进山魈后山旧约 · 三则志怪重进本章",
      "chapters": 3,
      "unlockedChapters": 3,
      "lockedChapters": 0,
      "unlockedEnabled": true,
      "lockedDisabled": true,
      "chapterStates": [
        {
          "n": "1",
          "locked": false,
          "disabled": false
        },
        {
          "n": "2",
          "locked": false,
          "disabled": false
        },
        {
          "n": "3",
          "locked": false,
          "disabled": false
        }
      ]
    },
    "achievements": {
      "title": "成就墙",
      "open": true,
      "cjkCount": 94,
      "textSample": "成就墙 关闭 叙事成就 1 / 3 · 首通 / 全结局 / 全站收集率 100%首通在任意叙事游戏中抵达一个结局本作结局 1 / 7已解锁全结局收集任意一款叙事游戏的全部结局本作结局 1 / 7未解锁全站收集率 100%全站 10 款叙事游戏结局图鉴全部收集全站收集 1 / 80 · 1%未解锁",
      "badges": 3,
      "unlockedBadges": 1,
      "badgeIds": [
        "first_clear",
        "all_endings",
        "collection_100"
      ],
      "canvases": [
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 63298
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51678
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51398
        }
      ]
    }
  },
  "title_after_en_click": {
    "lang": {
      "language": "en",
      "stored": "en",
      "initial": "en",
      "supported": [
        "zh",
        "en"
      ],
      "htmlLang": "en",
      "title": "MOUNTAIN WHISPERS",
      "hasPack": true
    },
    "htmlLang": "en",
    "titleH": "MOUNTAIN WHISPERS",
    "newTitleButtons": [
      "Character Gallery",
      "Ending Review",
      "Chapter Select",
      "Achievement Wall"
    ],
    "stored": "en"
  },
  "panels_en": {
    "characters": {
      "title": "Character Gallery",
      "open": true,
      "cjkCount": 0,
      "textSample": "Character Gallery Close Unlocked 1 / 4 characters · Unlocked as the story progresses and saved persistentlyGu XingFolklorist collecting stories in the mountainsAppears in: Chapter One, Chapter Two, Chapter ThreeUnlocked???Meet this character in the story to un",
      "canvases": 4,
      "unlockedCards": 1,
      "lockedCards": 3,
      "unlockedSample": {
        "name": "Gu Xing",
        "role": "Folklorist collecting stories in the mountains",
        "chapters": "Appears in: Chapter One, Chapter Two, Chapter Three"
      },
      "canvasData": {
        "width": 360,
        "height": 420,
        "prefix": "data:image/png;base64,",
        "length": 200594
      }
    },
    "endingsReview": {
      "title": "Ending Review",
      "open": true,
      "cjkCount": 0,
      "textSample": "Ending Review Close Unlocked 1 / 7 endings · Summaries, conditions and this run's pathThis Run's Path1 nodes · Ending: Three Strange TalesNode 1Chapter Three · end_three_talesThree months after the manuscript is mailed, the provincial journal publ… · Three Str",
      "rows": 7,
      "unlockedRows": 1,
      "timelineNodes": 1,
      "unlockedSample": {
        "title": "Three Strange Tales",
        "summary": "One-line summary: You piece together the causes and consequences of the paper coffin, the borrowed l",
        "condition": "Unlock condition: See through the paper coffin, the name in the lamp, and the truth of your own name"
      },
      "timelineSample": "Node 1Chapter Three · end_three_talesThree months after the manuscript is mailed, the provincial journal publ… · Three S"
    },
    "chapters": {
      "title": "Chapter Select",
      "open": true,
      "cjkCount": 0,
      "textSample": "Chapter Select Close Cleared 3 / 3 chapters · Select a cleared chapter to replay from its openingChapter OneCleared · ReplayThe Paper CoffinPaper Effigies Borrow Longevity · The Name on the LidReplay ChapterChapter TwoCleared · ReplayThe Borrowed LampFire Borr",
      "chapters": 3,
      "unlockedChapters": 3,
      "lockedChapters": 0,
      "unlockedEnabled": true,
      "lockedDisabled": true,
      "chapterStates": [
        {
          "n": "1",
          "locked": false,
          "disabled": false
        },
        {
          "n": "2",
          "locked": false,
          "disabled": false
        },
        {
          "n": "3",
          "locked": false,
          "disabled": false
        }
      ]
    },
    "achievements": {
      "title": "Achievement Wall",
      "open": true,
      "cjkCount": 0,
      "textSample": "Achievement Wall Close Narrative achievements 1 / 3 · First Clear / All Endings / 100% Site CollectionFirst ClearReach any ending in a Story Arcade gameThis game: 1 / 7 endingsUnlockedAll EndingsCollect every ending of any Story Arcade gameThis game: 1 / 7 end",
      "badges": 3,
      "unlockedBadges": 1,
      "badgeIds": [
        "first_clear",
        "all_endings",
        "collection_100"
      ],
      "canvases": [
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 63298
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51678
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51398
        }
      ]
    }
  },
  "live_switch": {
    "enTitle": "Character Gallery",
    "zhTitle": "角色图鉴",
    "zhOpen": true,
    "backEnTitle": "Character Gallery",
    "backEnOpen": true,
    "lang": "en"
  },
  "after_reload": {
    "lang": {
      "language": "en",
      "stored": "en",
      "initial": "en",
      "supported": [
        "zh",
        "en"
      ],
      "htmlLang": "en",
      "title": "MOUNTAIN WHISPERS",
      "hasPack": true
    },
    "htmlLang": "en",
    "titleH": "MOUNTAIN WHISPERS",
    "storedChars": "[\"gu\"]",
    "storedChapters": "[1,2,3]",
    "storedTimeline": "{\"nodes\":[\"end_three_tales\"],\"endingId\":\"three_tales\"}",
    "unlockedCharacters": 1,
    "canvases": 4,
    "clearedChapters": 3,
    "timelineCount": 1
  },
  "audit": {
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "resources": [
      "http://localhost:8138/mountain-whispers/static/play68.js",
      "http://localhost:8138/mountain-whispers/static/play68bar.js",
      "http://localhost:8138/mountain-whispers/js/game.js",
      "http://localhost:8138/mountain-whispers/js/data.js",
      "http://localhost:8138/mountain-whispers/js/lang-en.js",
      "http://localhost:8138/mountain-whispers/js/i18n.js",
      "http://localhost:8138/mountain-whispers/js/engine.js",
      "http://localhost:8138/mountain-whispers/js/art.js",
      "http://localhost:8138/mountain-whispers/js/audio.js",
      "http://localhost:8138/mountain-whispers/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "origin": "http://localhost:8138",
    "booterr": []
  },
  "console": "",
  "errors_cmd": ""
}
```

## 3. 控制台与外网审计完整输出

```json
{
  "language_switch_session": {
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "resources": [
      "http://localhost:8138/mountain-whispers/static/play68.js",
      "http://localhost:8138/mountain-whispers/static/play68bar.js",
      "http://localhost:8138/mountain-whispers/js/game.js",
      "http://localhost:8138/mountain-whispers/js/data.js",
      "http://localhost:8138/mountain-whispers/js/lang-en.js",
      "http://localhost:8138/mountain-whispers/js/i18n.js",
      "http://localhost:8138/mountain-whispers/js/engine.js",
      "http://localhost:8138/mountain-whispers/js/art.js",
      "http://localhost:8138/mountain-whispers/js/audio.js",
      "http://localhost:8138/mountain-whispers/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "origin": "http://localhost:8138",
    "booterr": []
  },
  "language_switch_console": "",
  "language_switch_errors": "",
  "autotest_round1": {
    "test": {
      "pass": 49,
      "fail": 0,
      "total": 49,
      "done": true
    },
    "booterr": [],
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "origin": "http://localhost:8138",
    "resources": [
      "http://localhost:8138/mountain-whispers/static/play68.js",
      "http://localhost:8138/mountain-whispers/static/play68bar.js",
      "http://localhost:8138/mountain-whispers/js/game.js",
      "http://localhost:8138/mountain-whispers/js/data.js",
      "http://localhost:8138/mountain-whispers/js/lang-en.js",
      "http://localhost:8138/mountain-whispers/js/i18n.js",
      "http://localhost:8138/mountain-whispers/js/engine.js",
      "http://localhost:8138/mountain-whispers/js/art.js",
      "http://localhost:8138/mountain-whispers/js/audio.js",
      "http://localhost:8138/mountain-whispers/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "browser_console": "",
    "browser_errors": ""
  }
}
```

- 全部资源均来自本地 `http://localhost:8138/mountain-whispers/`，无外链。
- `__NET` fetch/xhr/websocket/beacon=0、external=0；浏览器 console 与 page errors 为空；`__BOOTERR=[]`。
## 4. 终检复跑 autotest 完整输出（全部增强完成后第二轮）

终检阶段重新清空 localStorage 并独立会话运行 `?autotest=1` 的完整输出：

```json
{
  "test": {
    "pass": 49,
    "fail": 0,
    "total": 49,
    "results": [
      {
        "id": "01-boot",
        "ok": true,
        "name": "启动零报错"
      },
      {
        "id": "02-finite",
        "ok": true,
        "name": "推进 120 帧后关键数值有限"
      },
      {
        "id": "03-core-math",
        "ok": true,
        "name": "核心机制数学：条件判断、效果叠加与变量钳制"
      },
      {
        "id": "04-score-progress",
        "ok": true,
        "name": "完成度计分：收集结局提高得分，进度保持 0-100 整数"
      },
      {
        "id": "05-failure",
        "ok": true,
        "name": "失败路径可达：坏结局节点进入 ending 状态"
      },
      {
        "id": "06-win",
        "ok": true,
        "name": "通关路径可达：好/真结局节点完成结局并上报"
      },
      {
        "id": "07-report-sequence",
        "ok": true,
        "name": "上报帧序 ready → progress → event/gameOver → complete"
      },
      {
        "id": "08-best-storage",
        "ok": true,
        "name": "best 纪录局部读写并恢复原值"
      },
      {
        "id": "09-input-simulation",
        "ok": true,
        "name": "输入模拟生效：空格跳字 + 数字键选择改变节点与变量"
      },
      {
        "id": "10-branch-coverage",
        "ok": true,
        "name": "分支覆盖：全部结局可达 + 零死路 + 零孤立节点 + 无假分支"
      },
      {
        "id": "11-branch-ratio",
        "ok": true,
        "name": "分支节点占比 ≥35%"
      },
      {
        "id": "12-branch-count",
        "ok": true,
        "name": "分支节点数 ≥ 40"
      },
      {
        "id": "13-chapter-count",
        "ok": true,
        "name": "章节数 ≥ 3"
      },
      {
        "id": "14-ending-count",
        "ok": true,
        "name": "结局数 ≥ 6"
      },
      {
        "id": "15-hidden-vars",
        "ok": true,
        "name": "隐藏变量影响分支 ≥ 3"
      },
      {
        "id": "16-graph-structure",
        "ok": true,
        "name": "节点图无环且最长路径可达结局"
      },
      {
        "id": "17-graph-snapshot",
        "ok": true,
        "name": "G.graph() 返回只读节点图快照且统计一致"
      },
      {
        "id": "18-save-slots",
        "ok": true,
        "name": "≥3 个手动存档位：保存后变动再读取可精确还原"
      },
      {
        "id": "19-autosave",
        "ok": true,
        "name": "自动存档随节点推进写入 localStorage"
      },
      {
        "id": "20-rollback",
        "ok": true,
        "name": "回溯到已读节点恢复状态且不覆盖任何存档"
      },
      {
        "id": "21-ending-collect-persistence",
        "ok": true,
        "name": "结局图鉴持久化：点亮→清空→再次通关恢复"
      },
      {
        "id": "22-typing-fastforward",
        "ok": true,
        "name": "打字机可跳过，已读快进开关可切换"
      },
      {
        "id": "23-audio-state",
        "ok": true,
        "name": "默认静音且 BGM 状态可切换"
      },
      {
        "id": "24-touch-dom-choice",
        "ok": true,
        "name": "触屏/键鼠双端绑定存在，DOM 点击选项可推进"
      },
      {
        "id": "25-full-playthrough",
        "ok": true,
        "name": "整局自动快进到结局无异常无 NaN"
      },
      {
        "id": "26-restart-reset",
        "ok": true,
        "name": "重新开始后节点、变量、历史复位"
      },
      {
        "id": "27-zero-external-network",
        "ok": true,
        "name": "零外网请求审计通过"
      },
      {
        "id": "28-utf8-chinese",
        "ok": true,
        "name": "UTF-8 中文文案正常渲染无替换字符"
      },
      {
        "id": "29-day-monotonic",
        "ok": true,
        "name": "按天推进（若适用）：日期覆盖且沿节点边单调不倒退"
      },
      {
        "id": "30-no-fake-branch",
        "ok": true,
        "name": "同章节选择必有可感知后果：选项目标与目标文本均不重复"
      },
      {
        "id": "31-daily-seed-two-dates",
        "ok": true,
        "name": "每日挑战种子：UTC 日期纯函数确定、双日期不同、非法日期拒绝"
      },
      {
        "id": "32-daily-start-ui",
        "ok": true,
        "name": "每日挑战开局变体生效并在界面明示"
      },
      {
        "id": "33-branch-graph-page",
        "ok": true,
        "name": "分支图谱：节点图渲染、未解锁置灰、已解锁节点点击回跳"
      },
      {
        "id": "34-author-notes-page",
        "ok": true,
        "name": "作者手记页：创作说明渲染且可开关"
      },
      {
        "id": "35-share-card",
        "ok": true,
        "name": "结局分享卡片：Canvas 渲染图鉴统计并支持下载"
      },
      {
        "id": "36-story-achievements-protocol",
        "ok": true,
        "name": "叙事成就上报：首通 / 全结局 / 收集率 100% 走站点事件协议"
      },
      {
        "id": "37-i18n-pack-completeness",
        "ok": true,
        "name": "英文语言包完整：全部节点/选项/结局/章节/UI 数据有非空 en 且 ≠ zh、无中文残留"
      },
      {
        "id": "38-i18n-ui-switch-en",
        "ok": true,
        "name": "切换 English：标题/界面/剧情/选项即时切换，en 文本非空且无中文残留"
      },
      {
        "id": "39-i18n-switch-back-lossless",
        "ok": true,
        "name": "English ↔ 中文无损切回：节点状态、历史与中文文案完整恢复"
      },
      {
        "id": "40-i18n-preference-persistence",
        "ok": true,
        "name": "语言偏好持久化：写入该款前缀 localStorage，重新读取优先"
      },
      {
        "id": "41-i18n-save-compat",
        "ok": true,
        "name": "中文存档兼容：切 English 后可读取继续，历史文案快照迁移为当前语言"
      },
      {
        "id": "42-ending-compare-table",
        "ok": true,
        "name": "结局对照表：全部结局中英文名称与达成条件对照，面板可达"
      },
      {
        "id": "43-share-card-bilingual",
        "ok": true,
        "name": "结局分享卡片：按当前语言双语渲染，zh/en 出图不同且可下载"
      },
      {
        "id": "44-i18n-title-pause-controls",
        "ok": true,
        "name": "标题画面与暂停菜单：中文/English 控件可点击切换，面板与状态不丢失"
      },
      {
        "id": "45-character-gallery",
        "ok": true,
        "name": "角色图鉴：Canvas 立绘卡、简介/出场章节、随剧情解锁并持久化"
      },
      {
        "id": "46-ending-review",
        "ok": true,
        "name": "多结局对比回顾：已解锁摘要/达成条件 + 本局节点时间线回顾与持久化"
      },
      {
        "id": "47-chapter-select",
        "ok": true,
        "name": "章节直达：未解锁置灰禁用，已通关章节从标题直接重进并持久化"
      },
      {
        "id": "48-achievement-wall",
        "ok": true,
        "name": "成就墙：首通/全结局/收集率三类徽章 Canvas 展示与状态联动"
      },
      {
        "id": "49-enhance-bilingual",
        "ok": true,
        "name": "新增页面双语即时切换：角色图鉴/结局回顾/章节直达/成就墙与标题入口"
      }
    ],
    "done": true
  },
  "booterr": [],
  "net": {
    "fetch": 0,
    "xhr": 0,
    "websocket": 0,
    "beacon": 0,
    "external": 0,
    "requests": []
  },
  "origin": "http://localhost:8138",
  "resources": [
    "http://localhost:8138/mountain-whispers/static/play68.js",
    "http://localhost:8138/mountain-whispers/static/play68bar.js",
    "http://localhost:8138/mountain-whispers/js/game.js",
    "http://localhost:8138/mountain-whispers/js/data.js",
    "http://localhost:8138/mountain-whispers/js/lang-en.js",
    "http://localhost:8138/mountain-whispers/js/i18n.js",
    "http://localhost:8138/mountain-whispers/js/engine.js",
    "http://localhost:8138/mountain-whispers/js/art.js",
    "http://localhost:8138/mountain-whispers/js/audio.js",
    "http://localhost:8138/mountain-whispers/js/autotest.js"
  ],
  "externalResources": [],
  "charset": "UTF-8",
  "console": "",
  "errors_cmd": ""
}
```

## 5. 终检复跑控制台与外网审计完整输出

```json
{
  "autotest_round2": {
    "test": {
      "pass": 49,
      "fail": 0,
      "total": 49,
      "done": true
    },
    "booterr": [],
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "origin": "http://localhost:8138",
    "resources": [
      "http://localhost:8138/mountain-whispers/static/play68.js",
      "http://localhost:8138/mountain-whispers/static/play68bar.js",
      "http://localhost:8138/mountain-whispers/js/game.js",
      "http://localhost:8138/mountain-whispers/js/data.js",
      "http://localhost:8138/mountain-whispers/js/lang-en.js",
      "http://localhost:8138/mountain-whispers/js/i18n.js",
      "http://localhost:8138/mountain-whispers/js/engine.js",
      "http://localhost:8138/mountain-whispers/js/art.js",
      "http://localhost:8138/mountain-whispers/js/audio.js",
      "http://localhost:8138/mountain-whispers/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "browser_console": "",
    "browser_errors": ""
  }
}
```

- 第二轮结果：`pass=49 / total=49 / fail=0 / done=true`；`__NET.external=0`；外网资源 0；控制台与 page errors 为空；`__BOOTERR=[]`。

<!-- END COMPLETE ENHANCE EXCERPT: mountain-whispers -->

### 4.4 thirty-day-startup · Thirty Days of Startup 初创三十天

<!-- BEGIN COMPLETE ENHANCE EXCERPT: thirty-day-startup -->

# thirty-day-startup · v1.3 三项增强交付证据（Thirty Days of Startup 初创三十天）

- 交付目录：`packages/games/thirty-day-startup/`
- 采集日期：2026-12-22（UTC）
- 交付状态：**EVIDENCE COMPLETE** — 角色图鉴 / 多结局对比回顾 / 章节直达（全系列）+ 成就墙（共用引擎，旗舰完整展示）已完成；三项增强后即时 autotest 完整输出、控制台与外网审计、双语切换实测记录齐备。

## 0. 增强交付摘要

| 项目 | 结果 |
|---|---|
| 三项增强后即时 autotest | 49/49，fail=0，done=True（完整输出见 §1） |
| 角色图鉴 | 角色卡 5 位，Canvas 立绘卡 5 张，setup 后解锁 2 位；持久化 `${prefix}chars` |
| 多结局对比回顾 | 7 个结局卡片，本局时间线 1 节点；持久化 `${prefix}timeline` |
| 章节直达 | 章节 5 个，已通关 5 个（可重进），未解锁 0 个（置灰禁用）；持久化 `${prefix}chapters` |
| 成就墙 | Canvas 徽章 3 枚（first_clear, all_endings, collection_100），已解锁 1 枚 |
| 双语实测 | zh 页面标题 `角色图鉴` / `多结局对比回顾` / `章节直达` / `成就墙`；en 页面 CJK 残留 = 0/0/0/0；面板打开时即时切换 en→zh→en 通过；刷新后语言 `en` |
| 控制台/外网审计 | language-switch session：external=0，externalResources=0，__BOOTERR=[]，console=0，errors=0；autotest session：0 / 0 |

## 1. 三项增强完成后即时运行 autotest 完整输出

采集方式：独立 Chromium 会话先清空 localStorage，再打开 `http://localhost:8138/thirty-day-startup/?autotest=1`，轮询 `window.__TEST.done === true` 后读取完整 `window.__TEST`、`__BOOTERR`、`__NET`、性能资源列表、`document.characterSet`、浏览器 console 与 page errors。

```json
{
  "test": {
    "pass": 49,
    "fail": 0,
    "total": 49,
    "results": [
      {
        "id": "01-boot",
        "ok": true,
        "name": "启动零报错"
      },
      {
        "id": "02-finite",
        "ok": true,
        "name": "推进 120 帧后关键数值有限"
      },
      {
        "id": "03-core-math",
        "ok": true,
        "name": "核心机制数学：条件判断、效果叠加与变量钳制"
      },
      {
        "id": "04-score-progress",
        "ok": true,
        "name": "完成度计分：收集结局提高得分，进度保持 0-100 整数"
      },
      {
        "id": "05-failure",
        "ok": true,
        "name": "失败路径可达：坏结局节点进入 ending 状态"
      },
      {
        "id": "06-win",
        "ok": true,
        "name": "通关路径可达：好/真结局节点完成结局并上报"
      },
      {
        "id": "07-report-sequence",
        "ok": true,
        "name": "上报帧序 ready → progress → event/gameOver → complete"
      },
      {
        "id": "08-best-storage",
        "ok": true,
        "name": "best 纪录局部读写并恢复原值"
      },
      {
        "id": "09-input-simulation",
        "ok": true,
        "name": "输入模拟生效：空格跳字 + 数字键选择改变节点与变量"
      },
      {
        "id": "10-branch-coverage",
        "ok": true,
        "name": "分支覆盖：全部结局可达 + 零死路 + 零孤立节点 + 无假分支"
      },
      {
        "id": "11-branch-ratio",
        "ok": true,
        "name": "分支节点占比 ≥35%"
      },
      {
        "id": "12-branch-count",
        "ok": true,
        "name": "分支节点数 ≥ 40"
      },
      {
        "id": "13-chapter-count",
        "ok": true,
        "name": "章节数 ≥ 5"
      },
      {
        "id": "14-ending-count",
        "ok": true,
        "name": "结局数 ≥ 6"
      },
      {
        "id": "15-hidden-vars",
        "ok": true,
        "name": "隐藏变量影响分支 ≥ 3"
      },
      {
        "id": "16-graph-structure",
        "ok": true,
        "name": "节点图无环且最长路径可达结局"
      },
      {
        "id": "17-graph-snapshot",
        "ok": true,
        "name": "G.graph() 返回只读节点图快照且统计一致"
      },
      {
        "id": "18-save-slots",
        "ok": true,
        "name": "≥3 个手动存档位：保存后变动再读取可精确还原"
      },
      {
        "id": "19-autosave",
        "ok": true,
        "name": "自动存档随节点推进写入 localStorage"
      },
      {
        "id": "20-rollback",
        "ok": true,
        "name": "回溯到已读节点恢复状态且不覆盖任何存档"
      },
      {
        "id": "21-ending-collect-persistence",
        "ok": true,
        "name": "结局图鉴持久化：点亮→清空→再次通关恢复"
      },
      {
        "id": "22-typing-fastforward",
        "ok": true,
        "name": "打字机可跳过，已读快进开关可切换"
      },
      {
        "id": "23-audio-state",
        "ok": true,
        "name": "默认静音且 BGM 状态可切换"
      },
      {
        "id": "24-touch-dom-choice",
        "ok": true,
        "name": "触屏/键鼠双端绑定存在，DOM 点击选项可推进"
      },
      {
        "id": "25-full-playthrough",
        "ok": true,
        "name": "整局自动快进到结局无异常无 NaN"
      },
      {
        "id": "26-restart-reset",
        "ok": true,
        "name": "重新开始后节点、变量、历史复位"
      },
      {
        "id": "27-zero-external-network",
        "ok": true,
        "name": "零外网请求审计通过"
      },
      {
        "id": "28-utf8-chinese",
        "ok": true,
        "name": "UTF-8 中文文案正常渲染无替换字符"
      },
      {
        "id": "29-day-monotonic",
        "ok": true,
        "name": "按天推进（若适用）：日期覆盖且沿节点边单调不倒退"
      },
      {
        "id": "30-no-fake-branch",
        "ok": true,
        "name": "同章节选择必有可感知后果：选项目标与目标文本均不重复"
      },
      {
        "id": "31-daily-seed-two-dates",
        "ok": true,
        "name": "每日挑战种子：UTC 日期纯函数确定、双日期不同、非法日期拒绝"
      },
      {
        "id": "32-daily-start-ui",
        "ok": true,
        "name": "每日挑战开局变体生效并在界面明示"
      },
      {
        "id": "33-branch-graph-page",
        "ok": true,
        "name": "分支图谱：节点图渲染、未解锁置灰、已解锁节点点击回跳"
      },
      {
        "id": "34-author-notes-page",
        "ok": true,
        "name": "作者手记页：创作说明渲染且可开关"
      },
      {
        "id": "35-share-card",
        "ok": true,
        "name": "结局分享卡片：Canvas 渲染图鉴统计并支持下载"
      },
      {
        "id": "36-story-achievements-protocol",
        "ok": true,
        "name": "叙事成就上报：首通 / 全结局 / 收集率 100% 走站点事件协议"
      },
      {
        "id": "37-i18n-pack-completeness",
        "ok": true,
        "name": "英文语言包完整：全部节点/选项/结局/章节/UI 数据有非空 en 且 ≠ zh、无中文残留"
      },
      {
        "id": "38-i18n-ui-switch-en",
        "ok": true,
        "name": "切换 English：标题/界面/剧情/选项即时切换，en 文本非空且无中文残留"
      },
      {
        "id": "39-i18n-switch-back-lossless",
        "ok": true,
        "name": "English ↔ 中文无损切回：节点状态、历史与中文文案完整恢复"
      },
      {
        "id": "40-i18n-preference-persistence",
        "ok": true,
        "name": "语言偏好持久化：写入该款前缀 localStorage，重新读取优先"
      },
      {
        "id": "41-i18n-save-compat",
        "ok": true,
        "name": "中文存档兼容：切 English 后可读取继续，历史文案快照迁移为当前语言"
      },
      {
        "id": "42-ending-compare-table",
        "ok": true,
        "name": "结局对照表：全部结局中英文名称与达成条件对照，面板可达"
      },
      {
        "id": "43-share-card-bilingual",
        "ok": true,
        "name": "结局分享卡片：按当前语言双语渲染，zh/en 出图不同且可下载"
      },
      {
        "id": "44-i18n-title-pause-controls",
        "ok": true,
        "name": "标题画面与暂停菜单：中文/English 控件可点击切换，面板与状态不丢失"
      },
      {
        "id": "45-character-gallery",
        "ok": true,
        "name": "角色图鉴：Canvas 立绘卡、简介/出场章节、随剧情解锁并持久化"
      },
      {
        "id": "46-ending-review",
        "ok": true,
        "name": "多结局对比回顾：已解锁摘要/达成条件 + 本局节点时间线回顾与持久化"
      },
      {
        "id": "47-chapter-select",
        "ok": true,
        "name": "章节直达：未解锁置灰禁用，已通关章节从标题直接重进并持久化"
      },
      {
        "id": "48-achievement-wall",
        "ok": true,
        "name": "成就墙：首通/全结局/收集率三类徽章 Canvas 展示与状态联动"
      },
      {
        "id": "49-enhance-bilingual",
        "ok": true,
        "name": "新增页面双语即时切换：角色图鉴/结局回顾/章节直达/成就墙与标题入口"
      }
    ],
    "done": true
  },
  "booterr": [],
  "net": {
    "fetch": 0,
    "xhr": 0,
    "websocket": 0,
    "beacon": 0,
    "external": 0,
    "requests": []
  },
  "origin": "http://localhost:8138",
  "resources": [
    "http://localhost:8138/thirty-day-startup/static/play68.js",
    "http://localhost:8138/thirty-day-startup/static/play68bar.js",
    "http://localhost:8138/thirty-day-startup/js/game.js",
    "http://localhost:8138/thirty-day-startup/js/data.js",
    "http://localhost:8138/thirty-day-startup/js/lang-en.js",
    "http://localhost:8138/thirty-day-startup/js/i18n.js",
    "http://localhost:8138/thirty-day-startup/js/engine.js",
    "http://localhost:8138/thirty-day-startup/js/art.js",
    "http://localhost:8138/thirty-day-startup/js/audio.js",
    "http://localhost:8138/thirty-day-startup/js/autotest.js"
  ],
  "externalResources": [],
  "charset": "UTF-8",
  "console": "",
  "errors_cmd": ""
}
```

## 2. 双语切换实测记录

实测流程：清空 localStorage → 推进解锁角色（进入角色节点）、通关前置章节（进入末章节点）、抵达结局并生成本局路径 → 标题画面按钮打开角色图鉴/结局回顾/章节直达/成就墙（中文）→ 点击标题 `English` → 逐页检查英文页面、无中文残留与 Canvas 数据 → 打开角色图鉴面板时即时切换 en→zh→en → 刷新验证语言与三类进度持久化 → 采集外网/控制台审计。

```json
{
  "game": "thirty-day-startup",
  "url": "http://localhost:8138/thirty-day-startup/",
  "prefix": "tds.",
  "initial": {
    "lang": "zh",
    "titleH": "初创三十天",
    "newTitleButtons": [
      "角色图鉴",
      "结局回顾",
      "章节直达",
      "成就墙"
    ],
    "storageKeys": {
      "lang": null,
      "chars": null,
      "chapters": null,
      "timeline": null
    }
  },
  "setup": {
    "charUnlocked": "[\"lu\",\"zhou\"]",
    "chapters": "[1,2,3,4,5]",
    "timeline": "{\"nodes\":[\"end_series_a\"],\"endingId\":\"series_a\"}",
    "charInfo": {
      "total": 5,
      "unlocked": 2,
      "rows": [
        {
          "key": "zhou",
          "unlocked": true,
          "name": "周野",
          "role": "临时负责人 · 产品合伙人",
          "chapters": [
            1,
            2,
            3,
            4,
            5
          ],
          "chapterLabels": [
            "第一周",
            "第二周",
            "第三周",
            "第四周",
            "第五周"
          ]
        },
        {
          "key": "lu",
          "unlocked": true,
          "name": "陆沉",
          "role": "星火匣创始人 · CEO",
          "chapters": [
            1,
            2,
            3,
            4,
            5
          ],
          "chapterLabels": [
            "第一周",
            "第二周",
            "第三周",
            "第四周",
            "第五周"
          ]
        },
        {
          "key": "su",
          "unlocked": false,
          "name": "",
          "role": "",
          "chapters": [
            1,
            2,
            3,
            4,
            5
          ],
          "chapterLabels": [
            "第一周",
            "第二周",
            "第三周",
            "第四周",
            "第五周"
          ]
        },
        {
          "key": "zhao",
          "unlocked": false,
          "name": "",
          "role": "",
          "chapters": [
            1,
            2,
            4
          ],
          "chapterLabels": [
            "第一周",
            "第二周",
            "第四周"
          ]
        },
        {
          "key": "man",
          "unlocked": false,
          "name": "",
          "role": "",
          "chapters": [
            1,
            2,
            3,
            4,
            5
          ],
          "chapterLabels": [
            "第一周",
            "第二周",
            "第三周",
            "第四周",
            "第五周"
          ]
        }
      ],
      "canvasCount": 0
    },
    "chapterInfo": {
      "total": 5,
      "cleared": 5,
      "chapters": [
        {
          "n": 1,
          "kicker": "第一周",
          "title": "第 1–6 天",
          "sub": "入职 · 四张工位与三十天",
          "unlocked": true,
          "entry": "c1_intro"
        },
        {
          "n": 2,
          "kicker": "第二周",
          "title": "第 7–12 天",
          "sub": "方向 · 客户与抽屉里的秘密",
          "unlocked": true,
          "entry": "c2_intro"
        },
        {
          "n": 3,
          "kicker": "第三周",
          "title": "第 13–18 天",
          "sub": "上线 · 尽调与现金流",
          "unlocked": true,
          "entry": "c3_intro"
        },
        {
          "n": 4,
          "kicker": "第四周",
          "title": "第 19–24 天",
          "sub": "过桥 · 裁员与转型",
          "unlocked": true,
          "entry": "c4_intro"
        },
        {
          "n": 5,
          "kicker": "第五周",
          "title": "第 25–30 天",
          "sub": "倒计时 · 最后的路口",
          "unlocked": true,
          "entry": "c5_intro"
        }
      ]
    },
    "reviewInfo": {
      "rows": [
        {
          "index": 1,
          "id": "series_a",
          "rank": "true",
          "unlocked": true,
          "title": "A 轮钟声",
          "summary": "产品上线，投资人点头，团队愿意留下，抽屉里的秘密也被摊在灯下。三十天后的清晨，星火匣搬进了有落地窗的新办公室，门口挂着那块手写的旧招牌。",
          "condition": "让产品上线、拿到投资意向、团队信任不低于 1，并知道创始人秘密，在发布会上公开一切。"
        },
        {
          "index": 2,
          "id": "acquired",
          "rank": "good",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "拥有投资意向且团队信任不低于 1，选择接受收购。"
        },
        {
          "index": 3,
          "id": "pivot_shop",
          "rank": "good",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "决定转型并让产品上线，选择改做社区小店。"
        },
        {
          "index": 4,
          "id": "bootstrap",
          "rank": "normal",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "产品上线、团队还在，但没有投资意向，选择发布或转型。"
        },
        {
          "index": 5,
          "id": "secret_deal",
          "rank": "normal",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "知道创始人秘密并拿到投资意向，却用秘密换钱或团队不足时接受收购。"
        },
        {
          "index": 6,
          "id": "burnout",
          "rank": "bad",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "产品没有上线或资金见底时，选择硬撑、散伙或转型失败。"
        },
        {
          "index": 7,
          "id": "empty_office",
          "rank": "bad",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "团队信任跌到最低，选择体面散伙或发布会无人撑场。"
        }
      ],
      "timeline": [
        "end_series_a"
      ],
      "timelineCount": 1,
      "endingId": "series_a"
    },
    "achievementInfo": {
      "overall": {
        "collected": 1,
        "total": 80,
        "rate": 1
      },
      "localCollected": 1,
      "totalEndings": 7,
      "badges": [
        {
          "id": "first_clear",
          "unlocked": true,
          "progress": 1,
          "target": 1,
          "titleKey": "achFirstTitle",
          "descKey": "achFirstDesc",
          "title": "首通",
          "desc": "在任意叙事游戏中抵达一个结局"
        },
        {
          "id": "all_endings",
          "unlocked": false,
          "progress": 1,
          "target": 7,
          "titleKey": "achAllTitle",
          "descKey": "achAllDesc",
          "title": "全结局",
          "desc": "收集任意一款叙事游戏的全部结局"
        },
        {
          "id": "collection_100",
          "unlocked": false,
          "progress": 1,
          "target": 80,
          "titleKey": "achCollectionTitle",
          "descKey": "achCollectionDesc",
          "title": "全站收集率 100%",
          "desc": "全站 10 款叙事游戏结局图鉴全部收集"
        }
      ],
      "canvases": 0
    }
  },
  "panels_zh": {
    "characters": {
      "title": "角色图鉴",
      "open": true,
      "cjkCount": 171,
      "textSample": "角色图鉴 关闭 已解锁 2 / 5 位角色 · 随剧情推进自动解锁并持久化周野临时负责人 · 产品合伙人出场章节：第一周、第二周、第三周、第四周、第五周已解锁陆沉星火匣创始人 · CEO出场章节：第一周、第二周、第三周、第四周、第五周已解锁？？？在剧情中与 TA 相遇后解锁出场章节：？？？未解锁？？？在剧情中与 TA 相遇后解锁出场章节：？？？未解锁？？？在剧情中与 TA 相遇后解锁出场章节：？？？未解锁",
      "canvases": 5,
      "unlockedCards": 2,
      "lockedCards": 3,
      "unlockedSample": {
        "name": "周野",
        "role": "临时负责人 · 产品合伙人",
        "chapters": "出场章节：第一周、第二周、第三周、第四周、第五周"
      },
      "canvasData": {
        "width": 360,
        "height": 420,
        "prefix": "data:image/png;base64,",
        "length": 200742
      }
    },
    "endingsReview": {
      "title": "多结局对比回顾",
      "open": true,
      "cjkCount": 648,
      "textSample": "多结局对比回顾 关闭 已解锁 1 / 7 个结局 · 摘要、达成条件与本局路径回顾本局路径时间线共 1 个节点 · 结局：A 轮钟声节点 1第五周 · end_series_a把三十天摊开来讲，原来只需要十九分钟。陆沉讲完代持协议的来龙去脉，老赵在台下第一个鼓… · A 轮钟声结局 01 · 真结局已解锁A 轮钟声一句话摘要：产品上线，投资人点头，团队愿意留下，抽屉里的秘密也被摊在灯下。三十天后的清晨，星火匣搬进了有落地窗的新办公室，门口挂着那块手写的旧招牌。达成条件：让产品上线、拿到投资意向、团队信任不低于 1，",
      "rows": 7,
      "unlockedRows": 1,
      "timelineNodes": 1,
      "unlockedSample": {
        "title": "A 轮钟声",
        "summary": "一句话摘要：产品上线，投资人点头，团队愿意留下，抽屉里的秘密也被摊在灯下。三十天后的清晨，星火匣搬进了有落地窗的新办公室，门口挂着那块手写的旧招牌。",
        "condition": "达成条件：让产品上线、拿到投资意向、团队信任不低于 1，并知道创始人秘密，在发布会上公开一切。"
      },
      "timelineSample": "节点 1第五周 · end_series_a把三十天摊开来讲，原来只需要十九分钟。陆沉讲完代持协议的来龙去脉，老赵在台下第一个鼓… · A 轮钟声"
    },
    "chapters": {
      "title": "章节直达",
      "open": true,
      "cjkCount": 144,
      "textSample": "章节直达 关闭 已通关 5 / 5 章 · 点击已通关章节可从该章开头重进第一周已通关 · 可重进第 1–6 天入职 · 四张工位与三十天重进本章第二周已通关 · 可重进第 7–12 天方向 · 客户与抽屉里的秘密重进本章第三周已通关 · 可重进第 13–18 天上线 · 尽调与现金流重进本章第四周已通关 · 可重进第 19–24 天过桥 · 裁员与转型重进本章第五周已通关 · 可重进第 25–30 天倒计时 · 最后的路口重进本章",
      "chapters": 5,
      "unlockedChapters": 5,
      "lockedChapters": 0,
      "unlockedEnabled": true,
      "lockedDisabled": true,
      "chapterStates": [
        {
          "n": "1",
          "locked": false,
          "disabled": false
        },
        {
          "n": "2",
          "locked": false,
          "disabled": false
        },
        {
          "n": "3",
          "locked": false,
          "disabled": false
        },
        {
          "n": "4",
          "locked": false,
          "disabled": false
        },
        {
          "n": "5",
          "locked": false,
          "disabled": false
        }
      ]
    },
    "achievements": {
      "title": "成就墙",
      "open": true,
      "cjkCount": 94,
      "textSample": "成就墙 关闭 叙事成就 1 / 3 · 首通 / 全结局 / 全站收集率 100%首通在任意叙事游戏中抵达一个结局本作结局 1 / 7已解锁全结局收集任意一款叙事游戏的全部结局本作结局 1 / 7未解锁全站收集率 100%全站 10 款叙事游戏结局图鉴全部收集全站收集 1 / 80 · 1%未解锁",
      "badges": 3,
      "unlockedBadges": 1,
      "badgeIds": [
        "first_clear",
        "all_endings",
        "collection_100"
      ],
      "canvases": [
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 63298
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51678
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51398
        }
      ]
    }
  },
  "title_after_en_click": {
    "lang": {
      "language": "en",
      "stored": "en",
      "initial": "en",
      "supported": [
        "zh",
        "en"
      ],
      "htmlLang": "en",
      "title": "THIRTY DAYS OF STARTUP",
      "hasPack": true
    },
    "htmlLang": "en",
    "titleH": "THIRTY DAYS OF STARTUP",
    "newTitleButtons": [
      "Character Gallery",
      "Ending Review",
      "Chapter Select",
      "Achievement Wall"
    ],
    "stored": "en"
  },
  "panels_en": {
    "characters": {
      "title": "Character Gallery",
      "open": true,
      "cjkCount": 0,
      "textSample": "Character Gallery Close Unlocked 2 / 5 characters · Unlocked as the story progresses and saved persistentlyZhou YeInterim Lead · Product PartnerAppears in: Week One, Week Two, Week Three, Week Four, Week FiveUnlockedLu ChenFounder and CEO of SparkboxAppears in",
      "canvases": 5,
      "unlockedCards": 2,
      "lockedCards": 3,
      "unlockedSample": {
        "name": "Zhou Ye",
        "role": "Interim Lead · Product Partner",
        "chapters": "Appears in: Week One, Week Two, Week Three, Week Four, Week Five"
      },
      "canvasData": {
        "width": 360,
        "height": 420,
        "prefix": "data:image/png;base64,",
        "length": 200742
      }
    },
    "endingsReview": {
      "title": "Ending Review",
      "open": true,
      "cjkCount": 0,
      "textSample": "Ending Review Close Unlocked 1 / 7 endings · Summaries, conditions and this run's pathThis Run's Path1 nodes · Ending: The Series A BellNode 1Week Five · end_series_aLaying out thirty days, it turns out, takes only nineteen minutes. Lu Ch… · The Series A BellE",
      "rows": 7,
      "unlockedRows": 1,
      "timelineNodes": 1,
      "unlockedSample": {
        "title": "The Series A Bell",
        "summary": "One-line summary: The product launches, the investor nods, the team chooses to stay, and the secret ",
        "condition": "Unlock condition: Launch the product, secure investor interest, keep team trust at 1 or above, know "
      },
      "timelineSample": "Node 1Week Five · end_series_aLaying out thirty days, it turns out, takes only nineteen minutes. Lu Ch… · The Series A B"
    },
    "chapters": {
      "title": "Chapter Select",
      "open": true,
      "cjkCount": 0,
      "textSample": "Chapter Select Close Cleared 5 / 5 chapters · Select a cleared chapter to replay from its openingWeek OneCleared · ReplayDays 1-6Onboarding · Four Desks and Thirty DaysReplay ChapterWeek TwoCleared · ReplayDays 7-12Direction · Customers and the Secret in the D",
      "chapters": 5,
      "unlockedChapters": 5,
      "lockedChapters": 0,
      "unlockedEnabled": true,
      "lockedDisabled": true,
      "chapterStates": [
        {
          "n": "1",
          "locked": false,
          "disabled": false
        },
        {
          "n": "2",
          "locked": false,
          "disabled": false
        },
        {
          "n": "3",
          "locked": false,
          "disabled": false
        },
        {
          "n": "4",
          "locked": false,
          "disabled": false
        },
        {
          "n": "5",
          "locked": false,
          "disabled": false
        }
      ]
    },
    "achievements": {
      "title": "Achievement Wall",
      "open": true,
      "cjkCount": 0,
      "textSample": "Achievement Wall Close Narrative achievements 1 / 3 · First Clear / All Endings / 100% Site CollectionFirst ClearReach any ending in a Story Arcade gameThis game: 1 / 7 endingsUnlockedAll EndingsCollect every ending of any Story Arcade gameThis game: 1 / 7 end",
      "badges": 3,
      "unlockedBadges": 1,
      "badgeIds": [
        "first_clear",
        "all_endings",
        "collection_100"
      ],
      "canvases": [
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 63298
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51678
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51398
        }
      ]
    }
  },
  "live_switch": {
    "enTitle": "Character Gallery",
    "zhTitle": "角色图鉴",
    "zhOpen": true,
    "backEnTitle": "Character Gallery",
    "backEnOpen": true,
    "lang": "en"
  },
  "after_reload": {
    "lang": {
      "language": "en",
      "stored": "en",
      "initial": "en",
      "supported": [
        "zh",
        "en"
      ],
      "htmlLang": "en",
      "title": "THIRTY DAYS OF STARTUP",
      "hasPack": true
    },
    "htmlLang": "en",
    "titleH": "THIRTY DAYS OF STARTUP",
    "storedChars": "[\"lu\",\"zhou\"]",
    "storedChapters": "[1,2,3,4,5]",
    "storedTimeline": "{\"nodes\":[\"end_series_a\"],\"endingId\":\"series_a\"}",
    "unlockedCharacters": 2,
    "canvases": 5,
    "clearedChapters": 5,
    "timelineCount": 1
  },
  "audit": {
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "resources": [
      "http://localhost:8138/thirty-day-startup/static/play68.js",
      "http://localhost:8138/thirty-day-startup/static/play68bar.js",
      "http://localhost:8138/thirty-day-startup/js/game.js",
      "http://localhost:8138/thirty-day-startup/js/data.js",
      "http://localhost:8138/thirty-day-startup/js/lang-en.js",
      "http://localhost:8138/thirty-day-startup/js/i18n.js",
      "http://localhost:8138/thirty-day-startup/js/engine.js",
      "http://localhost:8138/thirty-day-startup/js/art.js",
      "http://localhost:8138/thirty-day-startup/js/audio.js",
      "http://localhost:8138/thirty-day-startup/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "origin": "http://localhost:8138",
    "booterr": []
  },
  "console": "",
  "errors_cmd": ""
}
```

## 3. 控制台与外网审计完整输出

```json
{
  "language_switch_session": {
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "resources": [
      "http://localhost:8138/thirty-day-startup/static/play68.js",
      "http://localhost:8138/thirty-day-startup/static/play68bar.js",
      "http://localhost:8138/thirty-day-startup/js/game.js",
      "http://localhost:8138/thirty-day-startup/js/data.js",
      "http://localhost:8138/thirty-day-startup/js/lang-en.js",
      "http://localhost:8138/thirty-day-startup/js/i18n.js",
      "http://localhost:8138/thirty-day-startup/js/engine.js",
      "http://localhost:8138/thirty-day-startup/js/art.js",
      "http://localhost:8138/thirty-day-startup/js/audio.js",
      "http://localhost:8138/thirty-day-startup/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "origin": "http://localhost:8138",
    "booterr": []
  },
  "language_switch_console": "",
  "language_switch_errors": "",
  "autotest_round1": {
    "test": {
      "pass": 49,
      "fail": 0,
      "total": 49,
      "done": true
    },
    "booterr": [],
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "origin": "http://localhost:8138",
    "resources": [
      "http://localhost:8138/thirty-day-startup/static/play68.js",
      "http://localhost:8138/thirty-day-startup/static/play68bar.js",
      "http://localhost:8138/thirty-day-startup/js/game.js",
      "http://localhost:8138/thirty-day-startup/js/data.js",
      "http://localhost:8138/thirty-day-startup/js/lang-en.js",
      "http://localhost:8138/thirty-day-startup/js/i18n.js",
      "http://localhost:8138/thirty-day-startup/js/engine.js",
      "http://localhost:8138/thirty-day-startup/js/art.js",
      "http://localhost:8138/thirty-day-startup/js/audio.js",
      "http://localhost:8138/thirty-day-startup/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "browser_console": "",
    "browser_errors": ""
  }
}
```

- 全部资源均来自本地 `http://localhost:8138/thirty-day-startup/`，无外链。
- `__NET` fetch/xhr/websocket/beacon=0、external=0；浏览器 console 与 page errors 为空；`__BOOTERR=[]`。
## 4. 终检复跑 autotest 完整输出（全部增强完成后第二轮）

终检阶段重新清空 localStorage 并独立会话运行 `?autotest=1` 的完整输出：

```json
{
  "test": {
    "pass": 49,
    "fail": 0,
    "total": 49,
    "results": [
      {
        "id": "01-boot",
        "ok": true,
        "name": "启动零报错"
      },
      {
        "id": "02-finite",
        "ok": true,
        "name": "推进 120 帧后关键数值有限"
      },
      {
        "id": "03-core-math",
        "ok": true,
        "name": "核心机制数学：条件判断、效果叠加与变量钳制"
      },
      {
        "id": "04-score-progress",
        "ok": true,
        "name": "完成度计分：收集结局提高得分，进度保持 0-100 整数"
      },
      {
        "id": "05-failure",
        "ok": true,
        "name": "失败路径可达：坏结局节点进入 ending 状态"
      },
      {
        "id": "06-win",
        "ok": true,
        "name": "通关路径可达：好/真结局节点完成结局并上报"
      },
      {
        "id": "07-report-sequence",
        "ok": true,
        "name": "上报帧序 ready → progress → event/gameOver → complete"
      },
      {
        "id": "08-best-storage",
        "ok": true,
        "name": "best 纪录局部读写并恢复原值"
      },
      {
        "id": "09-input-simulation",
        "ok": true,
        "name": "输入模拟生效：空格跳字 + 数字键选择改变节点与变量"
      },
      {
        "id": "10-branch-coverage",
        "ok": true,
        "name": "分支覆盖：全部结局可达 + 零死路 + 零孤立节点 + 无假分支"
      },
      {
        "id": "11-branch-ratio",
        "ok": true,
        "name": "分支节点占比 ≥35%"
      },
      {
        "id": "12-branch-count",
        "ok": true,
        "name": "分支节点数 ≥ 40"
      },
      {
        "id": "13-chapter-count",
        "ok": true,
        "name": "章节数 ≥ 5"
      },
      {
        "id": "14-ending-count",
        "ok": true,
        "name": "结局数 ≥ 6"
      },
      {
        "id": "15-hidden-vars",
        "ok": true,
        "name": "隐藏变量影响分支 ≥ 3"
      },
      {
        "id": "16-graph-structure",
        "ok": true,
        "name": "节点图无环且最长路径可达结局"
      },
      {
        "id": "17-graph-snapshot",
        "ok": true,
        "name": "G.graph() 返回只读节点图快照且统计一致"
      },
      {
        "id": "18-save-slots",
        "ok": true,
        "name": "≥3 个手动存档位：保存后变动再读取可精确还原"
      },
      {
        "id": "19-autosave",
        "ok": true,
        "name": "自动存档随节点推进写入 localStorage"
      },
      {
        "id": "20-rollback",
        "ok": true,
        "name": "回溯到已读节点恢复状态且不覆盖任何存档"
      },
      {
        "id": "21-ending-collect-persistence",
        "ok": true,
        "name": "结局图鉴持久化：点亮→清空→再次通关恢复"
      },
      {
        "id": "22-typing-fastforward",
        "ok": true,
        "name": "打字机可跳过，已读快进开关可切换"
      },
      {
        "id": "23-audio-state",
        "ok": true,
        "name": "默认静音且 BGM 状态可切换"
      },
      {
        "id": "24-touch-dom-choice",
        "ok": true,
        "name": "触屏/键鼠双端绑定存在，DOM 点击选项可推进"
      },
      {
        "id": "25-full-playthrough",
        "ok": true,
        "name": "整局自动快进到结局无异常无 NaN"
      },
      {
        "id": "26-restart-reset",
        "ok": true,
        "name": "重新开始后节点、变量、历史复位"
      },
      {
        "id": "27-zero-external-network",
        "ok": true,
        "name": "零外网请求审计通过"
      },
      {
        "id": "28-utf8-chinese",
        "ok": true,
        "name": "UTF-8 中文文案正常渲染无替换字符"
      },
      {
        "id": "29-day-monotonic",
        "ok": true,
        "name": "按天推进（若适用）：日期覆盖且沿节点边单调不倒退"
      },
      {
        "id": "30-no-fake-branch",
        "ok": true,
        "name": "同章节选择必有可感知后果：选项目标与目标文本均不重复"
      },
      {
        "id": "31-daily-seed-two-dates",
        "ok": true,
        "name": "每日挑战种子：UTC 日期纯函数确定、双日期不同、非法日期拒绝"
      },
      {
        "id": "32-daily-start-ui",
        "ok": true,
        "name": "每日挑战开局变体生效并在界面明示"
      },
      {
        "id": "33-branch-graph-page",
        "ok": true,
        "name": "分支图谱：节点图渲染、未解锁置灰、已解锁节点点击回跳"
      },
      {
        "id": "34-author-notes-page",
        "ok": true,
        "name": "作者手记页：创作说明渲染且可开关"
      },
      {
        "id": "35-share-card",
        "ok": true,
        "name": "结局分享卡片：Canvas 渲染图鉴统计并支持下载"
      },
      {
        "id": "36-story-achievements-protocol",
        "ok": true,
        "name": "叙事成就上报：首通 / 全结局 / 收集率 100% 走站点事件协议"
      },
      {
        "id": "37-i18n-pack-completeness",
        "ok": true,
        "name": "英文语言包完整：全部节点/选项/结局/章节/UI 数据有非空 en 且 ≠ zh、无中文残留"
      },
      {
        "id": "38-i18n-ui-switch-en",
        "ok": true,
        "name": "切换 English：标题/界面/剧情/选项即时切换，en 文本非空且无中文残留"
      },
      {
        "id": "39-i18n-switch-back-lossless",
        "ok": true,
        "name": "English ↔ 中文无损切回：节点状态、历史与中文文案完整恢复"
      },
      {
        "id": "40-i18n-preference-persistence",
        "ok": true,
        "name": "语言偏好持久化：写入该款前缀 localStorage，重新读取优先"
      },
      {
        "id": "41-i18n-save-compat",
        "ok": true,
        "name": "中文存档兼容：切 English 后可读取继续，历史文案快照迁移为当前语言"
      },
      {
        "id": "42-ending-compare-table",
        "ok": true,
        "name": "结局对照表：全部结局中英文名称与达成条件对照，面板可达"
      },
      {
        "id": "43-share-card-bilingual",
        "ok": true,
        "name": "结局分享卡片：按当前语言双语渲染，zh/en 出图不同且可下载"
      },
      {
        "id": "44-i18n-title-pause-controls",
        "ok": true,
        "name": "标题画面与暂停菜单：中文/English 控件可点击切换，面板与状态不丢失"
      },
      {
        "id": "45-character-gallery",
        "ok": true,
        "name": "角色图鉴：Canvas 立绘卡、简介/出场章节、随剧情解锁并持久化"
      },
      {
        "id": "46-ending-review",
        "ok": true,
        "name": "多结局对比回顾：已解锁摘要/达成条件 + 本局节点时间线回顾与持久化"
      },
      {
        "id": "47-chapter-select",
        "ok": true,
        "name": "章节直达：未解锁置灰禁用，已通关章节从标题直接重进并持久化"
      },
      {
        "id": "48-achievement-wall",
        "ok": true,
        "name": "成就墙：首通/全结局/收集率三类徽章 Canvas 展示与状态联动"
      },
      {
        "id": "49-enhance-bilingual",
        "ok": true,
        "name": "新增页面双语即时切换：角色图鉴/结局回顾/章节直达/成就墙与标题入口"
      }
    ],
    "done": true
  },
  "booterr": [],
  "net": {
    "fetch": 0,
    "xhr": 0,
    "websocket": 0,
    "beacon": 0,
    "external": 0,
    "requests": []
  },
  "origin": "http://localhost:8138",
  "resources": [
    "http://localhost:8138/thirty-day-startup/static/play68.js",
    "http://localhost:8138/thirty-day-startup/static/play68bar.js",
    "http://localhost:8138/thirty-day-startup/js/game.js",
    "http://localhost:8138/thirty-day-startup/js/data.js",
    "http://localhost:8138/thirty-day-startup/js/lang-en.js",
    "http://localhost:8138/thirty-day-startup/js/i18n.js",
    "http://localhost:8138/thirty-day-startup/js/engine.js",
    "http://localhost:8138/thirty-day-startup/js/art.js",
    "http://localhost:8138/thirty-day-startup/js/audio.js",
    "http://localhost:8138/thirty-day-startup/js/autotest.js"
  ],
  "externalResources": [],
  "charset": "UTF-8",
  "console": "",
  "errors_cmd": ""
}
```

## 5. 终检复跑控制台与外网审计完整输出

```json
{
  "autotest_round2": {
    "test": {
      "pass": 49,
      "fail": 0,
      "total": 49,
      "done": true
    },
    "booterr": [],
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "origin": "http://localhost:8138",
    "resources": [
      "http://localhost:8138/thirty-day-startup/static/play68.js",
      "http://localhost:8138/thirty-day-startup/static/play68bar.js",
      "http://localhost:8138/thirty-day-startup/js/game.js",
      "http://localhost:8138/thirty-day-startup/js/data.js",
      "http://localhost:8138/thirty-day-startup/js/lang-en.js",
      "http://localhost:8138/thirty-day-startup/js/i18n.js",
      "http://localhost:8138/thirty-day-startup/js/engine.js",
      "http://localhost:8138/thirty-day-startup/js/art.js",
      "http://localhost:8138/thirty-day-startup/js/audio.js",
      "http://localhost:8138/thirty-day-startup/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "browser_console": "",
    "browser_errors": ""
  }
}
```

- 第二轮结果：`pass=49 / total=49 / fail=0 / done=true`；`__NET.external=0`；外网资源 0；控制台与 page errors 为空；`__BOOTERR=[]`。

<!-- END COMPLETE ENHANCE EXCERPT: thirty-day-startup -->

### 4.5 cat-multiverse · Cat's Multiverse 猫的多重宇宙

<!-- BEGIN COMPLETE ENHANCE EXCERPT: cat-multiverse -->

# cat-multiverse · v1.3 三项增强交付证据（Cat's Multiverse 猫的多重宇宙）

- 交付目录：`packages/games/cat-multiverse/`
- 采集日期：2026-12-22（UTC）
- 交付状态：**EVIDENCE COMPLETE** — 角色图鉴 / 多结局对比回顾 / 章节直达（全系列）+ 成就墙（共用引擎，旗舰完整展示）已完成；三项增强后即时 autotest 完整输出、控制台与外网审计、双语切换实测记录齐备。

## 0. 增强交付摘要

| 项目 | 结果 |
|---|---|
| 三项增强后即时 autotest | 49/49，fail=0，done=True（完整输出见 §1） |
| 角色图鉴 | 角色卡 5 位，Canvas 立绘卡 5 张，setup 后解锁 2 位；持久化 `${prefix}chars` |
| 多结局对比回顾 | 7 个结局卡片，本局时间线 1 节点；持久化 `${prefix}timeline` |
| 章节直达 | 章节 4 个，已通关 4 个（可重进），未解锁 0 个（置灰禁用）；持久化 `${prefix}chapters` |
| 成就墙 | Canvas 徽章 3 枚（first_clear, all_endings, collection_100），已解锁 1 枚 |
| 双语实测 | zh 页面标题 `角色图鉴` / `多结局对比回顾` / `章节直达` / `成就墙`；en 页面 CJK 残留 = 0/0/0/0；面板打开时即时切换 en→zh→en 通过；刷新后语言 `en` |
| 控制台/外网审计 | language-switch session：external=0，externalResources=0，__BOOTERR=[]，console=0，errors=0；autotest session：0 / 0 |

## 1. 三项增强完成后即时运行 autotest 完整输出

采集方式：独立 Chromium 会话先清空 localStorage，再打开 `http://localhost:8138/cat-multiverse/?autotest=1`，轮询 `window.__TEST.done === true` 后读取完整 `window.__TEST`、`__BOOTERR`、`__NET`、性能资源列表、`document.characterSet`、浏览器 console 与 page errors。

```json
{
  "test": {
    "pass": 49,
    "fail": 0,
    "total": 49,
    "results": [
      {
        "id": "01-boot",
        "ok": true,
        "name": "启动零报错"
      },
      {
        "id": "02-finite",
        "ok": true,
        "name": "推进 120 帧后关键数值有限"
      },
      {
        "id": "03-core-math",
        "ok": true,
        "name": "核心机制数学：条件判断、效果叠加与变量钳制"
      },
      {
        "id": "04-score-progress",
        "ok": true,
        "name": "完成度计分：收集结局提高得分，进度保持 0-100 整数"
      },
      {
        "id": "05-failure",
        "ok": true,
        "name": "失败路径可达：坏结局节点进入 ending 状态"
      },
      {
        "id": "06-win",
        "ok": true,
        "name": "通关路径可达：好/真结局节点完成结局并上报"
      },
      {
        "id": "07-report-sequence",
        "ok": true,
        "name": "上报帧序 ready → progress → event/gameOver → complete"
      },
      {
        "id": "08-best-storage",
        "ok": true,
        "name": "best 纪录局部读写并恢复原值"
      },
      {
        "id": "09-input-simulation",
        "ok": true,
        "name": "输入模拟生效：空格跳字 + 数字键选择改变节点与变量"
      },
      {
        "id": "10-branch-coverage",
        "ok": true,
        "name": "分支覆盖：全部结局可达 + 零死路 + 零孤立节点 + 无假分支"
      },
      {
        "id": "11-branch-ratio",
        "ok": true,
        "name": "分支节点占比 ≥35%"
      },
      {
        "id": "12-branch-count",
        "ok": true,
        "name": "分支节点数 ≥ 40"
      },
      {
        "id": "13-chapter-count",
        "ok": true,
        "name": "章节数 ≥ 4"
      },
      {
        "id": "14-ending-count",
        "ok": true,
        "name": "结局数 ≥ 6"
      },
      {
        "id": "15-hidden-vars",
        "ok": true,
        "name": "隐藏变量影响分支 ≥ 3"
      },
      {
        "id": "16-graph-structure",
        "ok": true,
        "name": "节点图无环且最长路径可达结局"
      },
      {
        "id": "17-graph-snapshot",
        "ok": true,
        "name": "G.graph() 返回只读节点图快照且统计一致"
      },
      {
        "id": "18-save-slots",
        "ok": true,
        "name": "≥3 个手动存档位：保存后变动再读取可精确还原"
      },
      {
        "id": "19-autosave",
        "ok": true,
        "name": "自动存档随节点推进写入 localStorage"
      },
      {
        "id": "20-rollback",
        "ok": true,
        "name": "回溯到已读节点恢复状态且不覆盖任何存档"
      },
      {
        "id": "21-ending-collect-persistence",
        "ok": true,
        "name": "结局图鉴持久化：点亮→清空→再次通关恢复"
      },
      {
        "id": "22-typing-fastforward",
        "ok": true,
        "name": "打字机可跳过，已读快进开关可切换"
      },
      {
        "id": "23-audio-state",
        "ok": true,
        "name": "默认静音且 BGM 状态可切换"
      },
      {
        "id": "24-touch-dom-choice",
        "ok": true,
        "name": "触屏/键鼠双端绑定存在，DOM 点击选项可推进"
      },
      {
        "id": "25-full-playthrough",
        "ok": true,
        "name": "整局自动快进到结局无异常无 NaN"
      },
      {
        "id": "26-restart-reset",
        "ok": true,
        "name": "重新开始后节点、变量、历史复位"
      },
      {
        "id": "27-zero-external-network",
        "ok": true,
        "name": "零外网请求审计通过"
      },
      {
        "id": "28-utf8-chinese",
        "ok": true,
        "name": "UTF-8 中文文案正常渲染无替换字符"
      },
      {
        "id": "29-day-monotonic",
        "ok": true,
        "name": "按天推进（若适用）：日期覆盖且沿节点边单调不倒退"
      },
      {
        "id": "30-no-fake-branch",
        "ok": true,
        "name": "同章节选择必有可感知后果：选项目标与目标文本均不重复"
      },
      {
        "id": "31-daily-seed-two-dates",
        "ok": true,
        "name": "每日挑战种子：UTC 日期纯函数确定、双日期不同、非法日期拒绝"
      },
      {
        "id": "32-daily-start-ui",
        "ok": true,
        "name": "每日挑战开局变体生效并在界面明示"
      },
      {
        "id": "33-branch-graph-page",
        "ok": true,
        "name": "分支图谱：节点图渲染、未解锁置灰、已解锁节点点击回跳"
      },
      {
        "id": "34-author-notes-page",
        "ok": true,
        "name": "作者手记页：创作说明渲染且可开关"
      },
      {
        "id": "35-share-card",
        "ok": true,
        "name": "结局分享卡片：Canvas 渲染图鉴统计并支持下载"
      },
      {
        "id": "36-story-achievements-protocol",
        "ok": true,
        "name": "叙事成就上报：首通 / 全结局 / 收集率 100% 走站点事件协议"
      },
      {
        "id": "37-i18n-pack-completeness",
        "ok": true,
        "name": "英文语言包完整：全部节点/选项/结局/章节/UI 数据有非空 en 且 ≠ zh、无中文残留"
      },
      {
        "id": "38-i18n-ui-switch-en",
        "ok": true,
        "name": "切换 English：标题/界面/剧情/选项即时切换，en 文本非空且无中文残留"
      },
      {
        "id": "39-i18n-switch-back-lossless",
        "ok": true,
        "name": "English ↔ 中文无损切回：节点状态、历史与中文文案完整恢复"
      },
      {
        "id": "40-i18n-preference-persistence",
        "ok": true,
        "name": "语言偏好持久化：写入该款前缀 localStorage，重新读取优先"
      },
      {
        "id": "41-i18n-save-compat",
        "ok": true,
        "name": "中文存档兼容：切 English 后可读取继续，历史文案快照迁移为当前语言"
      },
      {
        "id": "42-ending-compare-table",
        "ok": true,
        "name": "结局对照表：全部结局中英文名称与达成条件对照，面板可达"
      },
      {
        "id": "43-share-card-bilingual",
        "ok": true,
        "name": "结局分享卡片：按当前语言双语渲染，zh/en 出图不同且可下载"
      },
      {
        "id": "44-i18n-title-pause-controls",
        "ok": true,
        "name": "标题画面与暂停菜单：中文/English 控件可点击切换，面板与状态不丢失"
      },
      {
        "id": "45-character-gallery",
        "ok": true,
        "name": "角色图鉴：Canvas 立绘卡、简介/出场章节、随剧情解锁并持久化"
      },
      {
        "id": "46-ending-review",
        "ok": true,
        "name": "多结局对比回顾：已解锁摘要/达成条件 + 本局节点时间线回顾与持久化"
      },
      {
        "id": "47-chapter-select",
        "ok": true,
        "name": "章节直达：未解锁置灰禁用，已通关章节从标题直接重进并持久化"
      },
      {
        "id": "48-achievement-wall",
        "ok": true,
        "name": "成就墙：首通/全结局/收集率三类徽章 Canvas 展示与状态联动"
      },
      {
        "id": "49-enhance-bilingual",
        "ok": true,
        "name": "新增页面双语即时切换：角色图鉴/结局回顾/章节直达/成就墙与标题入口"
      }
    ],
    "done": true
  },
  "booterr": [],
  "net": {
    "fetch": 0,
    "xhr": 0,
    "websocket": 0,
    "beacon": 0,
    "external": 0,
    "requests": []
  },
  "origin": "http://localhost:8138",
  "resources": [
    "http://localhost:8138/cat-multiverse/static/play68.js",
    "http://localhost:8138/cat-multiverse/static/play68bar.js",
    "http://localhost:8138/cat-multiverse/js/game.js",
    "http://localhost:8138/cat-multiverse/js/data.js",
    "http://localhost:8138/cat-multiverse/js/lang-en.js",
    "http://localhost:8138/cat-multiverse/js/i18n.js",
    "http://localhost:8138/cat-multiverse/js/engine.js",
    "http://localhost:8138/cat-multiverse/js/art.js",
    "http://localhost:8138/cat-multiverse/js/audio.js",
    "http://localhost:8138/cat-multiverse/js/autotest.js"
  ],
  "externalResources": [],
  "charset": "UTF-8",
  "console": "",
  "errors_cmd": ""
}
```

## 2. 双语切换实测记录

实测流程：清空 localStorage → 推进解锁角色（进入角色节点）、通关前置章节（进入末章节点）、抵达结局并生成本局路径 → 标题画面按钮打开角色图鉴/结局回顾/章节直达/成就墙（中文）→ 点击标题 `English` → 逐页检查英文页面、无中文残留与 Canvas 数据 → 打开角色图鉴面板时即时切换 en→zh→en → 刷新验证语言与三类进度持久化 → 采集外网/控制台审计。

```json
{
  "game": "cat-multiverse",
  "url": "http://localhost:8138/cat-multiverse/",
  "prefix": "cat.",
  "initial": {
    "lang": "zh",
    "titleH": "猫的多重宇宙",
    "newTitleButtons": [
      "角色图鉴",
      "结局回顾",
      "章节直达",
      "成就墙"
    ],
    "storageKeys": {
      "lang": null,
      "chars": null,
      "chapters": null,
      "timeline": null
    }
  },
  "setup": {
    "charUnlocked": "[\"che\",\"tuan\"]",
    "chapters": "[1,2,3,4]",
    "timeline": "{\"nodes\":[\"end_perfect_day\"],\"endingId\":\"perfect_day\"}",
    "charInfo": {
      "total": 5,
      "unlocked": 2,
      "rows": [
        {
          "key": "che",
          "unlocked": true,
          "name": "阿澈",
          "role": "资深铲屎官 · 本日最倒霉人类",
          "chapters": [
            1,
            2,
            3,
            4
          ],
          "chapterLabels": [
            "第一章",
            "第二章",
            "第三章",
            "第四章"
          ]
        },
        {
          "key": "tuan",
          "unlocked": true,
          "name": "团团",
          "role": "橘猫主子 · 多重宇宙总导演",
          "chapters": [
            1,
            3,
            4
          ],
          "chapterLabels": [
            "第一章",
            "第三章",
            "第四章"
          ]
        },
        {
          "key": "boss",
          "unlocked": false,
          "name": "",
          "role": "",
          "chapters": [
            2,
            4
          ],
          "chapterLabels": [
            "第二章",
            "第四章"
          ]
        },
        {
          "key": "captain",
          "unlocked": false,
          "name": "",
          "role": "",
          "chapters": [
            3,
            4
          ],
          "chapterLabels": [
            "第三章",
            "第四章"
          ]
        },
        {
          "key": "emperor",
          "unlocked": false,
          "name": "",
          "role": "",
          "chapters": [
            1,
            4
          ],
          "chapterLabels": [
            "第一章",
            "第四章"
          ]
        }
      ],
      "canvasCount": 0
    },
    "chapterInfo": {
      "total": 4,
      "cleared": 4,
      "chapters": [
        {
          "n": 1,
          "kicker": "第一章",
          "title": "清晨",
          "sub": "冰箱后面的光 · 猫主宇宙",
          "unlocked": true,
          "entry": "c1_intro"
        },
        {
          "n": 2,
          "kicker": "第二章",
          "title": "上午",
          "sub": "猫总公司 · KPI 与猫薄荷",
          "unlocked": true,
          "entry": "c2_intro"
        },
        {
          "n": 3,
          "kicker": "第三章",
          "title": "午后",
          "sub": "太空猫站 · 失重的鱼罐头",
          "unlocked": true,
          "entry": "c3_intro"
        },
        {
          "n": 4,
          "kicker": "第四章",
          "title": "深夜",
          "sub": "猫砂盆边缘 · 所有团团的真相",
          "unlocked": true,
          "entry": "c4_intro"
        }
      ]
    },
    "reviewInfo": {
      "rows": [
        {
          "index": 1,
          "id": "perfect_day",
          "rank": "true",
          "unlocked": true,
          "title": "完美铲屎日",
          "summary": "你听懂了每一只团团的心事，用铃铛和遥控器把坍缩的宇宙叠回冰箱后面。清晨六点五十九分，你准时打开了一罐金枪鱼罐头。团团看了你一眼，第一次主动把爪子搭在你手背上。",
          "condition": "听懂猫语、拿到铃铛与遥控器，并让团团好感达到 2，然后按下遥控器收束宇宙。"
        },
        {
          "index": 2,
          "id": "cat_president",
          "rank": "good",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "拿到铃铛并取得团团好感 2，选择戴上铃铛成立猫国。"
        },
        {
          "index": 3,
          "id": "nine_lives",
          "rank": "good",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "拿到传送门遥控器或猫薄荷，并且团团好感不低于 1，选择收束或跳进传送门。"
        },
        {
          "index": 4,
          "id": "become_cat",
          "rank": "good",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "拿到猫薄荷并把混乱值堆到 2，跳进最大的传送门。"
        },
        {
          "index": 5,
          "id": "work_forever",
          "rank": "normal",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "缺少关键道具时选择收束/成立猫国/跳传送门/谈判，或直接原地躺平。"
        },
        {
          "index": 6,
          "id": "fish_freedom",
          "rank": "normal",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "攒够 3 罐猫罐头并取得团团好感，选择用罐头谈判。"
        },
        {
          "index": 7,
          "id": "litter_void",
          "rank": "bad",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "缺少铃铛/遥控器/猫薄荷且团团好感不足时，强行做决定。"
        }
      ],
      "timeline": [
        "end_perfect_day"
      ],
      "timelineCount": 1,
      "endingId": "perfect_day"
    },
    "achievementInfo": {
      "overall": {
        "collected": 1,
        "total": 80,
        "rate": 1
      },
      "localCollected": 1,
      "totalEndings": 7,
      "badges": [
        {
          "id": "first_clear",
          "unlocked": true,
          "progress": 1,
          "target": 1,
          "titleKey": "achFirstTitle",
          "descKey": "achFirstDesc",
          "title": "首通",
          "desc": "在任意叙事游戏中抵达一个结局"
        },
        {
          "id": "all_endings",
          "unlocked": false,
          "progress": 1,
          "target": 7,
          "titleKey": "achAllTitle",
          "descKey": "achAllDesc",
          "title": "全结局",
          "desc": "收集任意一款叙事游戏的全部结局"
        },
        {
          "id": "collection_100",
          "unlocked": false,
          "progress": 1,
          "target": 80,
          "titleKey": "achCollectionTitle",
          "descKey": "achCollectionDesc",
          "title": "全站收集率 100%",
          "desc": "全站 10 款叙事游戏结局图鉴全部收集"
        }
      ],
      "canvases": 0
    }
  },
  "panels_zh": {
    "characters": {
      "title": "角色图鉴",
      "open": true,
      "cjkCount": 166,
      "textSample": "角色图鉴 关闭 已解锁 2 / 5 位角色 · 随剧情推进自动解锁并持久化阿澈资深铲屎官 · 本日最倒霉人类出场章节：第一章、第二章、第三章、第四章已解锁团团橘猫主子 · 多重宇宙总导演出场章节：第一章、第三章、第四章已解锁？？？在剧情中与 TA 相遇后解锁出场章节：？？？未解锁？？？在剧情中与 TA 相遇后解锁出场章节：？？？未解锁？？？在剧情中与 TA 相遇后解锁出场章节：？？？未解锁",
      "canvases": 5,
      "unlockedCards": 2,
      "lockedCards": 3,
      "unlockedSample": {
        "name": "阿澈",
        "role": "资深铲屎官 · 本日最倒霉人类",
        "chapters": "出场章节：第一章、第二章、第三章、第四章"
      },
      "canvasData": {
        "width": 360,
        "height": 420,
        "prefix": "data:image/png;base64,",
        "length": 201686
      }
    },
    "endingsReview": {
      "title": "多结局对比回顾",
      "open": true,
      "cjkCount": 666,
      "textSample": "多结局对比回顾 关闭 已解锁 1 / 7 个结局 · 摘要、达成条件与本局路径回顾本局路径时间线共 1 个节点 · 结局：完美铲屎日节点 1第四章 · end_perfect_day遥控器红光一闪，冰箱后面的星云像被吸尘器收走一样卷成一个小点。你回到自家厨房，手上还… · 完美铲屎日结局 01 · 真结局已解锁完美铲屎日一句话摘要：你听懂了每一只团团的心事，用铃铛和遥控器把坍缩的宇宙叠回冰箱后面。清晨六点五十九分，你准时打开了一罐金枪鱼罐头。团团看了你一眼，第一次主动把爪子搭在你手背上。达成条件：听懂猫语、拿到铃铛",
      "rows": 7,
      "unlockedRows": 1,
      "timelineNodes": 1,
      "unlockedSample": {
        "title": "完美铲屎日",
        "summary": "一句话摘要：你听懂了每一只团团的心事，用铃铛和遥控器把坍缩的宇宙叠回冰箱后面。清晨六点五十九分，你准时打开了一罐金枪鱼罐头。团团看了你一眼，第一次主动把爪子搭在你手背上。",
        "condition": "达成条件：听懂猫语、拿到铃铛与遥控器，并让团团好感达到 2，然后按下遥控器收束宇宙。"
      },
      "timelineSample": "节点 1第四章 · end_perfect_day遥控器红光一闪，冰箱后面的星云像被吸尘器收走一样卷成一个小点。你回到自家厨房，手上还… · 完美铲屎日"
    },
    "chapters": {
      "title": "章节直达",
      "open": true,
      "cjkCount": 125,
      "textSample": "章节直达 关闭 已通关 4 / 4 章 · 点击已通关章节可从该章开头重进第一章已通关 · 可重进清晨冰箱后面的光 · 猫主宇宙重进本章第二章已通关 · 可重进上午猫总公司 · KPI 与猫薄荷重进本章第三章已通关 · 可重进午后太空猫站 · 失重的鱼罐头重进本章第四章已通关 · 可重进深夜猫砂盆边缘 · 所有团团的真相重进本章",
      "chapters": 4,
      "unlockedChapters": 4,
      "lockedChapters": 0,
      "unlockedEnabled": true,
      "lockedDisabled": true,
      "chapterStates": [
        {
          "n": "1",
          "locked": false,
          "disabled": false
        },
        {
          "n": "2",
          "locked": false,
          "disabled": false
        },
        {
          "n": "3",
          "locked": false,
          "disabled": false
        },
        {
          "n": "4",
          "locked": false,
          "disabled": false
        }
      ]
    },
    "achievements": {
      "title": "成就墙",
      "open": true,
      "cjkCount": 94,
      "textSample": "成就墙 关闭 叙事成就 1 / 3 · 首通 / 全结局 / 全站收集率 100%首通在任意叙事游戏中抵达一个结局本作结局 1 / 7已解锁全结局收集任意一款叙事游戏的全部结局本作结局 1 / 7未解锁全站收集率 100%全站 10 款叙事游戏结局图鉴全部收集全站收集 1 / 80 · 1%未解锁",
      "badges": 3,
      "unlockedBadges": 1,
      "badgeIds": [
        "first_clear",
        "all_endings",
        "collection_100"
      ],
      "canvases": [
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 63298
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51678
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51398
        }
      ]
    }
  },
  "title_after_en_click": {
    "lang": {
      "language": "en",
      "stored": "en",
      "initial": "en",
      "supported": [
        "zh",
        "en"
      ],
      "htmlLang": "en",
      "title": "CAT'S MULTIVERSE",
      "hasPack": true
    },
    "htmlLang": "en",
    "titleH": "CAT'S MULTIVERSE",
    "newTitleButtons": [
      "Character Gallery",
      "Ending Review",
      "Chapter Select",
      "Achievement Wall"
    ],
    "stored": "en"
  },
  "panels_en": {
    "characters": {
      "title": "Character Gallery",
      "open": true,
      "cjkCount": 0,
      "textSample": "Character Gallery Close Unlocked 2 / 5 characters · Unlocked as the story progresses and saved persistentlyAsheVeteran Cat Servant · Today's Unluckiest HumanAppears in: Chapter One, Chapter Two, Chapter Three, Chapter FourUnlockedTuantuanGinger Cat Overlord · ",
      "canvases": 5,
      "unlockedCards": 2,
      "lockedCards": 3,
      "unlockedSample": {
        "name": "Ashe",
        "role": "Veteran Cat Servant · Today's Unluckiest Human",
        "chapters": "Appears in: Chapter One, Chapter Two, Chapter Three, Chapter Four"
      },
      "canvasData": {
        "width": 360,
        "height": 420,
        "prefix": "data:image/png;base64,",
        "length": 201686
      }
    },
    "endingsReview": {
      "title": "Ending Review",
      "open": true,
      "cjkCount": 0,
      "textSample": "Ending Review Close Unlocked 1 / 7 endings · Summaries, conditions and this run's pathThis Run's Path1 nodes · Ending: The Perfect Scooping DayNode 1Chapter Four · end_perfect_dayThe remote flashes red, and the nebula behind the fridge curls into a si… · The P",
      "rows": 7,
      "unlockedRows": 1,
      "timelineNodes": 1,
      "unlockedSample": {
        "title": "The Perfect Scooping Day",
        "summary": "One-line summary: You understood the heart of every Tuantuan and used the bell and remote to fold th",
        "condition": "Unlock condition: Understand cat speech, claim the bell and remote, raise Tuantuan's affection to 2,"
      },
      "timelineSample": "Node 1Chapter Four · end_perfect_dayThe remote flashes red, and the nebula behind the fridge curls into a si… · The Perf"
    },
    "chapters": {
      "title": "Chapter Select",
      "open": true,
      "cjkCount": 0,
      "textSample": "Chapter Select Close Cleared 4 / 4 chapters · Select a cleared chapter to replay from its openingChapter OneCleared · ReplayEarly MorningThe Light Behind the Fridge · Cat Sovereign UniverseReplay ChapterChapter TwoCleared · ReplayMorningCat Corp Headquarters ·",
      "chapters": 4,
      "unlockedChapters": 4,
      "lockedChapters": 0,
      "unlockedEnabled": true,
      "lockedDisabled": true,
      "chapterStates": [
        {
          "n": "1",
          "locked": false,
          "disabled": false
        },
        {
          "n": "2",
          "locked": false,
          "disabled": false
        },
        {
          "n": "3",
          "locked": false,
          "disabled": false
        },
        {
          "n": "4",
          "locked": false,
          "disabled": false
        }
      ]
    },
    "achievements": {
      "title": "Achievement Wall",
      "open": true,
      "cjkCount": 0,
      "textSample": "Achievement Wall Close Narrative achievements 1 / 3 · First Clear / All Endings / 100% Site CollectionFirst ClearReach any ending in a Story Arcade gameThis game: 1 / 7 endingsUnlockedAll EndingsCollect every ending of any Story Arcade gameThis game: 1 / 7 end",
      "badges": 3,
      "unlockedBadges": 1,
      "badgeIds": [
        "first_clear",
        "all_endings",
        "collection_100"
      ],
      "canvases": [
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 63298
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51678
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51398
        }
      ]
    }
  },
  "live_switch": {
    "enTitle": "Character Gallery",
    "zhTitle": "角色图鉴",
    "zhOpen": true,
    "backEnTitle": "Character Gallery",
    "backEnOpen": true,
    "lang": "en"
  },
  "after_reload": {
    "lang": {
      "language": "en",
      "stored": "en",
      "initial": "en",
      "supported": [
        "zh",
        "en"
      ],
      "htmlLang": "en",
      "title": "CAT'S MULTIVERSE",
      "hasPack": true
    },
    "htmlLang": "en",
    "titleH": "CAT'S MULTIVERSE",
    "storedChars": "[\"che\",\"tuan\"]",
    "storedChapters": "[1,2,3,4]",
    "storedTimeline": "{\"nodes\":[\"end_perfect_day\"],\"endingId\":\"perfect_day\"}",
    "unlockedCharacters": 2,
    "canvases": 5,
    "clearedChapters": 4,
    "timelineCount": 1
  },
  "audit": {
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "resources": [
      "http://localhost:8138/cat-multiverse/static/play68.js",
      "http://localhost:8138/cat-multiverse/static/play68bar.js",
      "http://localhost:8138/cat-multiverse/js/game.js",
      "http://localhost:8138/cat-multiverse/js/data.js",
      "http://localhost:8138/cat-multiverse/js/lang-en.js",
      "http://localhost:8138/cat-multiverse/js/i18n.js",
      "http://localhost:8138/cat-multiverse/js/engine.js",
      "http://localhost:8138/cat-multiverse/js/art.js",
      "http://localhost:8138/cat-multiverse/js/audio.js",
      "http://localhost:8138/cat-multiverse/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "origin": "http://localhost:8138",
    "booterr": []
  },
  "console": "",
  "errors_cmd": ""
}
```

## 3. 控制台与外网审计完整输出

```json
{
  "language_switch_session": {
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "resources": [
      "http://localhost:8138/cat-multiverse/static/play68.js",
      "http://localhost:8138/cat-multiverse/static/play68bar.js",
      "http://localhost:8138/cat-multiverse/js/game.js",
      "http://localhost:8138/cat-multiverse/js/data.js",
      "http://localhost:8138/cat-multiverse/js/lang-en.js",
      "http://localhost:8138/cat-multiverse/js/i18n.js",
      "http://localhost:8138/cat-multiverse/js/engine.js",
      "http://localhost:8138/cat-multiverse/js/art.js",
      "http://localhost:8138/cat-multiverse/js/audio.js",
      "http://localhost:8138/cat-multiverse/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "origin": "http://localhost:8138",
    "booterr": []
  },
  "language_switch_console": "",
  "language_switch_errors": "",
  "autotest_round1": {
    "test": {
      "pass": 49,
      "fail": 0,
      "total": 49,
      "done": true
    },
    "booterr": [],
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "origin": "http://localhost:8138",
    "resources": [
      "http://localhost:8138/cat-multiverse/static/play68.js",
      "http://localhost:8138/cat-multiverse/static/play68bar.js",
      "http://localhost:8138/cat-multiverse/js/game.js",
      "http://localhost:8138/cat-multiverse/js/data.js",
      "http://localhost:8138/cat-multiverse/js/lang-en.js",
      "http://localhost:8138/cat-multiverse/js/i18n.js",
      "http://localhost:8138/cat-multiverse/js/engine.js",
      "http://localhost:8138/cat-multiverse/js/art.js",
      "http://localhost:8138/cat-multiverse/js/audio.js",
      "http://localhost:8138/cat-multiverse/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "browser_console": "",
    "browser_errors": ""
  }
}
```

- 全部资源均来自本地 `http://localhost:8138/cat-multiverse/`，无外链。
- `__NET` fetch/xhr/websocket/beacon=0、external=0；浏览器 console 与 page errors 为空；`__BOOTERR=[]`。
## 4. 终检复跑 autotest 完整输出（全部增强完成后第二轮）

终检阶段重新清空 localStorage 并独立会话运行 `?autotest=1` 的完整输出：

```json
{
  "test": {
    "pass": 49,
    "fail": 0,
    "total": 49,
    "results": [
      {
        "id": "01-boot",
        "ok": true,
        "name": "启动零报错"
      },
      {
        "id": "02-finite",
        "ok": true,
        "name": "推进 120 帧后关键数值有限"
      },
      {
        "id": "03-core-math",
        "ok": true,
        "name": "核心机制数学：条件判断、效果叠加与变量钳制"
      },
      {
        "id": "04-score-progress",
        "ok": true,
        "name": "完成度计分：收集结局提高得分，进度保持 0-100 整数"
      },
      {
        "id": "05-failure",
        "ok": true,
        "name": "失败路径可达：坏结局节点进入 ending 状态"
      },
      {
        "id": "06-win",
        "ok": true,
        "name": "通关路径可达：好/真结局节点完成结局并上报"
      },
      {
        "id": "07-report-sequence",
        "ok": true,
        "name": "上报帧序 ready → progress → event/gameOver → complete"
      },
      {
        "id": "08-best-storage",
        "ok": true,
        "name": "best 纪录局部读写并恢复原值"
      },
      {
        "id": "09-input-simulation",
        "ok": true,
        "name": "输入模拟生效：空格跳字 + 数字键选择改变节点与变量"
      },
      {
        "id": "10-branch-coverage",
        "ok": true,
        "name": "分支覆盖：全部结局可达 + 零死路 + 零孤立节点 + 无假分支"
      },
      {
        "id": "11-branch-ratio",
        "ok": true,
        "name": "分支节点占比 ≥35%"
      },
      {
        "id": "12-branch-count",
        "ok": true,
        "name": "分支节点数 ≥ 40"
      },
      {
        "id": "13-chapter-count",
        "ok": true,
        "name": "章节数 ≥ 4"
      },
      {
        "id": "14-ending-count",
        "ok": true,
        "name": "结局数 ≥ 6"
      },
      {
        "id": "15-hidden-vars",
        "ok": true,
        "name": "隐藏变量影响分支 ≥ 3"
      },
      {
        "id": "16-graph-structure",
        "ok": true,
        "name": "节点图无环且最长路径可达结局"
      },
      {
        "id": "17-graph-snapshot",
        "ok": true,
        "name": "G.graph() 返回只读节点图快照且统计一致"
      },
      {
        "id": "18-save-slots",
        "ok": true,
        "name": "≥3 个手动存档位：保存后变动再读取可精确还原"
      },
      {
        "id": "19-autosave",
        "ok": true,
        "name": "自动存档随节点推进写入 localStorage"
      },
      {
        "id": "20-rollback",
        "ok": true,
        "name": "回溯到已读节点恢复状态且不覆盖任何存档"
      },
      {
        "id": "21-ending-collect-persistence",
        "ok": true,
        "name": "结局图鉴持久化：点亮→清空→再次通关恢复"
      },
      {
        "id": "22-typing-fastforward",
        "ok": true,
        "name": "打字机可跳过，已读快进开关可切换"
      },
      {
        "id": "23-audio-state",
        "ok": true,
        "name": "默认静音且 BGM 状态可切换"
      },
      {
        "id": "24-touch-dom-choice",
        "ok": true,
        "name": "触屏/键鼠双端绑定存在，DOM 点击选项可推进"
      },
      {
        "id": "25-full-playthrough",
        "ok": true,
        "name": "整局自动快进到结局无异常无 NaN"
      },
      {
        "id": "26-restart-reset",
        "ok": true,
        "name": "重新开始后节点、变量、历史复位"
      },
      {
        "id": "27-zero-external-network",
        "ok": true,
        "name": "零外网请求审计通过"
      },
      {
        "id": "28-utf8-chinese",
        "ok": true,
        "name": "UTF-8 中文文案正常渲染无替换字符"
      },
      {
        "id": "29-day-monotonic",
        "ok": true,
        "name": "按天推进（若适用）：日期覆盖且沿节点边单调不倒退"
      },
      {
        "id": "30-no-fake-branch",
        "ok": true,
        "name": "同章节选择必有可感知后果：选项目标与目标文本均不重复"
      },
      {
        "id": "31-daily-seed-two-dates",
        "ok": true,
        "name": "每日挑战种子：UTC 日期纯函数确定、双日期不同、非法日期拒绝"
      },
      {
        "id": "32-daily-start-ui",
        "ok": true,
        "name": "每日挑战开局变体生效并在界面明示"
      },
      {
        "id": "33-branch-graph-page",
        "ok": true,
        "name": "分支图谱：节点图渲染、未解锁置灰、已解锁节点点击回跳"
      },
      {
        "id": "34-author-notes-page",
        "ok": true,
        "name": "作者手记页：创作说明渲染且可开关"
      },
      {
        "id": "35-share-card",
        "ok": true,
        "name": "结局分享卡片：Canvas 渲染图鉴统计并支持下载"
      },
      {
        "id": "36-story-achievements-protocol",
        "ok": true,
        "name": "叙事成就上报：首通 / 全结局 / 收集率 100% 走站点事件协议"
      },
      {
        "id": "37-i18n-pack-completeness",
        "ok": true,
        "name": "英文语言包完整：全部节点/选项/结局/章节/UI 数据有非空 en 且 ≠ zh、无中文残留"
      },
      {
        "id": "38-i18n-ui-switch-en",
        "ok": true,
        "name": "切换 English：标题/界面/剧情/选项即时切换，en 文本非空且无中文残留"
      },
      {
        "id": "39-i18n-switch-back-lossless",
        "ok": true,
        "name": "English ↔ 中文无损切回：节点状态、历史与中文文案完整恢复"
      },
      {
        "id": "40-i18n-preference-persistence",
        "ok": true,
        "name": "语言偏好持久化：写入该款前缀 localStorage，重新读取优先"
      },
      {
        "id": "41-i18n-save-compat",
        "ok": true,
        "name": "中文存档兼容：切 English 后可读取继续，历史文案快照迁移为当前语言"
      },
      {
        "id": "42-ending-compare-table",
        "ok": true,
        "name": "结局对照表：全部结局中英文名称与达成条件对照，面板可达"
      },
      {
        "id": "43-share-card-bilingual",
        "ok": true,
        "name": "结局分享卡片：按当前语言双语渲染，zh/en 出图不同且可下载"
      },
      {
        "id": "44-i18n-title-pause-controls",
        "ok": true,
        "name": "标题画面与暂停菜单：中文/English 控件可点击切换，面板与状态不丢失"
      },
      {
        "id": "45-character-gallery",
        "ok": true,
        "name": "角色图鉴：Canvas 立绘卡、简介/出场章节、随剧情解锁并持久化"
      },
      {
        "id": "46-ending-review",
        "ok": true,
        "name": "多结局对比回顾：已解锁摘要/达成条件 + 本局节点时间线回顾与持久化"
      },
      {
        "id": "47-chapter-select",
        "ok": true,
        "name": "章节直达：未解锁置灰禁用，已通关章节从标题直接重进并持久化"
      },
      {
        "id": "48-achievement-wall",
        "ok": true,
        "name": "成就墙：首通/全结局/收集率三类徽章 Canvas 展示与状态联动"
      },
      {
        "id": "49-enhance-bilingual",
        "ok": true,
        "name": "新增页面双语即时切换：角色图鉴/结局回顾/章节直达/成就墙与标题入口"
      }
    ],
    "done": true
  },
  "booterr": [],
  "net": {
    "fetch": 0,
    "xhr": 0,
    "websocket": 0,
    "beacon": 0,
    "external": 0,
    "requests": []
  },
  "origin": "http://localhost:8138",
  "resources": [
    "http://localhost:8138/cat-multiverse/static/play68.js",
    "http://localhost:8138/cat-multiverse/static/play68bar.js",
    "http://localhost:8138/cat-multiverse/js/game.js",
    "http://localhost:8138/cat-multiverse/js/data.js",
    "http://localhost:8138/cat-multiverse/js/lang-en.js",
    "http://localhost:8138/cat-multiverse/js/i18n.js",
    "http://localhost:8138/cat-multiverse/js/engine.js",
    "http://localhost:8138/cat-multiverse/js/art.js",
    "http://localhost:8138/cat-multiverse/js/audio.js",
    "http://localhost:8138/cat-multiverse/js/autotest.js"
  ],
  "externalResources": [],
  "charset": "UTF-8",
  "console": "",
  "errors_cmd": ""
}
```

## 5. 终检复跑控制台与外网审计完整输出

```json
{
  "autotest_round2": {
    "test": {
      "pass": 49,
      "fail": 0,
      "total": 49,
      "done": true
    },
    "booterr": [],
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "origin": "http://localhost:8138",
    "resources": [
      "http://localhost:8138/cat-multiverse/static/play68.js",
      "http://localhost:8138/cat-multiverse/static/play68bar.js",
      "http://localhost:8138/cat-multiverse/js/game.js",
      "http://localhost:8138/cat-multiverse/js/data.js",
      "http://localhost:8138/cat-multiverse/js/lang-en.js",
      "http://localhost:8138/cat-multiverse/js/i18n.js",
      "http://localhost:8138/cat-multiverse/js/engine.js",
      "http://localhost:8138/cat-multiverse/js/art.js",
      "http://localhost:8138/cat-multiverse/js/audio.js",
      "http://localhost:8138/cat-multiverse/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "browser_console": "",
    "browser_errors": ""
  }
}
```

- 第二轮结果：`pass=49 / total=49 / fail=0 / done=true`；`__NET.external=0`；外网资源 0；控制台与 page errors 为空；`__BOOTERR=[]`。

<!-- END COMPLETE ENHANCE EXCERPT: cat-multiverse -->

### 4.6 snowbound-manor · Snowbound Manor 雪困山庄

<!-- BEGIN COMPLETE ENHANCE EXCERPT: snowbound-manor -->

# snowbound-manor · v1.3 三项增强交付证据（Snowbound Manor 雪困山庄）

- 交付目录：`packages/games/snowbound-manor/`
- 采集日期：2026-12-22（UTC）
- 交付状态：**EVIDENCE COMPLETE** — 角色图鉴 / 多结局对比回顾 / 章节直达（全系列）+ 成就墙（共用引擎，旗舰完整展示）已完成；三项增强后即时 autotest 完整输出、控制台与外网审计、双语切换实测记录齐备。

## 0. 增强交付摘要

| 项目 | 结果 |
|---|---|
| 三项增强后即时 autotest | 49/49，fail=0，done=True（完整输出见 §1） |
| 角色图鉴 | 角色卡 5 位，Canvas 立绘卡 5 张，setup 后解锁 2 位；持久化 `${prefix}chars` |
| 多结局对比回顾 | 8 个结局卡片，本局时间线 1 节点；持久化 `${prefix}timeline` |
| 章节直达 | 章节 4 个，已通关 4 个（可重进），未解锁 0 个（置灰禁用）；持久化 `${prefix}chapters` |
| 成就墙 | Canvas 徽章 3 枚（first_clear, all_endings, collection_100），已解锁 1 枚 |
| 双语实测 | zh 页面标题 `角色图鉴` / `多结局对比回顾` / `章节直达` / `成就墙`；en 页面 CJK 残留 = 0/0/0/0；面板打开时即时切换 en→zh→en 通过；刷新后语言 `en` |
| 控制台/外网审计 | language-switch session：external=0，externalResources=0，__BOOTERR=[]，console=0，errors=0；autotest session：0 / 0 |

## 1. 三项增强完成后即时运行 autotest 完整输出

采集方式：独立 Chromium 会话先清空 localStorage，再打开 `http://localhost:8138/snowbound-manor/?autotest=1`，轮询 `window.__TEST.done === true` 后读取完整 `window.__TEST`、`__BOOTERR`、`__NET`、性能资源列表、`document.characterSet`、浏览器 console 与 page errors。

```json
{
  "test": {
    "pass": 49,
    "fail": 0,
    "total": 49,
    "results": [
      {
        "id": "01-boot",
        "ok": true,
        "name": "启动零报错"
      },
      {
        "id": "02-finite",
        "ok": true,
        "name": "推进 120 帧后关键数值有限"
      },
      {
        "id": "03-core-math",
        "ok": true,
        "name": "核心机制数学：条件判断、效果叠加与变量钳制"
      },
      {
        "id": "04-score-progress",
        "ok": true,
        "name": "完成度计分：收集结局提高得分，进度保持 0-100 整数"
      },
      {
        "id": "05-failure",
        "ok": true,
        "name": "失败路径可达：坏结局节点进入 ending 状态"
      },
      {
        "id": "06-win",
        "ok": true,
        "name": "通关路径可达：好/真结局节点完成结局并上报"
      },
      {
        "id": "07-report-sequence",
        "ok": true,
        "name": "上报帧序 ready → progress → event/gameOver → complete"
      },
      {
        "id": "08-best-storage",
        "ok": true,
        "name": "best 纪录局部读写并恢复原值"
      },
      {
        "id": "09-input-simulation",
        "ok": true,
        "name": "输入模拟生效：空格跳字 + 数字键选择改变节点与变量"
      },
      {
        "id": "10-branch-coverage",
        "ok": true,
        "name": "分支覆盖：全部结局可达 + 零死路 + 零孤立节点 + 无假分支"
      },
      {
        "id": "11-branch-ratio",
        "ok": true,
        "name": "分支节点占比 ≥35%"
      },
      {
        "id": "12-branch-count",
        "ok": true,
        "name": "分支节点数 ≥ 40"
      },
      {
        "id": "13-chapter-count",
        "ok": true,
        "name": "章节数 ≥ 4"
      },
      {
        "id": "14-ending-count",
        "ok": true,
        "name": "结局数 ≥ 6"
      },
      {
        "id": "15-hidden-vars",
        "ok": true,
        "name": "隐藏变量影响分支 ≥ 3"
      },
      {
        "id": "16-graph-structure",
        "ok": true,
        "name": "节点图无环且最长路径可达结局"
      },
      {
        "id": "17-graph-snapshot",
        "ok": true,
        "name": "G.graph() 返回只读节点图快照且统计一致"
      },
      {
        "id": "18-save-slots",
        "ok": true,
        "name": "≥3 个手动存档位：保存后变动再读取可精确还原"
      },
      {
        "id": "19-autosave",
        "ok": true,
        "name": "自动存档随节点推进写入 localStorage"
      },
      {
        "id": "20-rollback",
        "ok": true,
        "name": "回溯到已读节点恢复状态且不覆盖任何存档"
      },
      {
        "id": "21-ending-collect-persistence",
        "ok": true,
        "name": "结局图鉴持久化：点亮→清空→再次通关恢复"
      },
      {
        "id": "22-typing-fastforward",
        "ok": true,
        "name": "打字机可跳过，已读快进开关可切换"
      },
      {
        "id": "23-audio-state",
        "ok": true,
        "name": "默认静音且 BGM 状态可切换"
      },
      {
        "id": "24-touch-dom-choice",
        "ok": true,
        "name": "触屏/键鼠双端绑定存在，DOM 点击选项可推进"
      },
      {
        "id": "25-full-playthrough",
        "ok": true,
        "name": "整局自动快进到结局无异常无 NaN"
      },
      {
        "id": "26-restart-reset",
        "ok": true,
        "name": "重新开始后节点、变量、历史复位"
      },
      {
        "id": "27-zero-external-network",
        "ok": true,
        "name": "零外网请求审计通过"
      },
      {
        "id": "28-utf8-chinese",
        "ok": true,
        "name": "UTF-8 中文文案正常渲染无替换字符"
      },
      {
        "id": "29-day-monotonic",
        "ok": true,
        "name": "按天推进（若适用）：日期覆盖且沿节点边单调不倒退"
      },
      {
        "id": "30-no-fake-branch",
        "ok": true,
        "name": "同章节选择必有可感知后果：选项目标与目标文本均不重复"
      },
      {
        "id": "31-daily-seed-two-dates",
        "ok": true,
        "name": "每日挑战种子：UTC 日期纯函数确定、双日期不同、非法日期拒绝"
      },
      {
        "id": "32-daily-start-ui",
        "ok": true,
        "name": "每日挑战开局变体生效并在界面明示"
      },
      {
        "id": "33-branch-graph-page",
        "ok": true,
        "name": "分支图谱：节点图渲染、未解锁置灰、已解锁节点点击回跳"
      },
      {
        "id": "34-author-notes-page",
        "ok": true,
        "name": "作者手记页：创作说明渲染且可开关"
      },
      {
        "id": "35-share-card",
        "ok": true,
        "name": "结局分享卡片：Canvas 渲染图鉴统计并支持下载"
      },
      {
        "id": "36-story-achievements-protocol",
        "ok": true,
        "name": "叙事成就上报：首通 / 全结局 / 收集率 100% 走站点事件协议"
      },
      {
        "id": "37-i18n-pack-completeness",
        "ok": true,
        "name": "英文语言包完整：全部节点/选项/结局/章节/UI 数据有非空 en 且 ≠ zh、无中文残留"
      },
      {
        "id": "38-i18n-ui-switch-en",
        "ok": true,
        "name": "切换 English：标题/界面/剧情/选项即时切换，en 文本非空且无中文残留"
      },
      {
        "id": "39-i18n-switch-back-lossless",
        "ok": true,
        "name": "English ↔ 中文无损切回：节点状态、历史与中文文案完整恢复"
      },
      {
        "id": "40-i18n-preference-persistence",
        "ok": true,
        "name": "语言偏好持久化：写入该款前缀 localStorage，重新读取优先"
      },
      {
        "id": "41-i18n-save-compat",
        "ok": true,
        "name": "中文存档兼容：切 English 后可读取继续，历史文案快照迁移为当前语言"
      },
      {
        "id": "42-ending-compare-table",
        "ok": true,
        "name": "结局对照表：全部结局中英文名称与达成条件对照，面板可达"
      },
      {
        "id": "43-share-card-bilingual",
        "ok": true,
        "name": "结局分享卡片：按当前语言双语渲染，zh/en 出图不同且可下载"
      },
      {
        "id": "44-i18n-title-pause-controls",
        "ok": true,
        "name": "标题画面与暂停菜单：中文/English 控件可点击切换，面板与状态不丢失"
      },
      {
        "id": "45-character-gallery",
        "ok": true,
        "name": "角色图鉴：Canvas 立绘卡、简介/出场章节、随剧情解锁并持久化"
      },
      {
        "id": "46-ending-review",
        "ok": true,
        "name": "多结局对比回顾：已解锁摘要/达成条件 + 本局节点时间线回顾与持久化"
      },
      {
        "id": "47-chapter-select",
        "ok": true,
        "name": "章节直达：未解锁置灰禁用，已通关章节从标题直接重进并持久化"
      },
      {
        "id": "48-achievement-wall",
        "ok": true,
        "name": "成就墙：首通/全结局/收集率三类徽章 Canvas 展示与状态联动"
      },
      {
        "id": "49-enhance-bilingual",
        "ok": true,
        "name": "新增页面双语即时切换：角色图鉴/结局回顾/章节直达/成就墙与标题入口"
      }
    ],
    "done": true
  },
  "booterr": [],
  "net": {
    "fetch": 0,
    "xhr": 0,
    "websocket": 0,
    "beacon": 0,
    "external": 0,
    "requests": []
  },
  "origin": "http://localhost:8138",
  "resources": [
    "http://localhost:8138/snowbound-manor/static/play68.js",
    "http://localhost:8138/snowbound-manor/static/play68bar.js",
    "http://localhost:8138/snowbound-manor/js/game.js",
    "http://localhost:8138/snowbound-manor/js/data.js",
    "http://localhost:8138/snowbound-manor/js/lang-en.js",
    "http://localhost:8138/snowbound-manor/js/i18n.js",
    "http://localhost:8138/snowbound-manor/js/engine.js",
    "http://localhost:8138/snowbound-manor/js/art.js",
    "http://localhost:8138/snowbound-manor/js/audio.js",
    "http://localhost:8138/snowbound-manor/js/autotest.js"
  ],
  "externalResources": [],
  "charset": "UTF-8",
  "console": "",
  "errors_cmd": ""
}
```

## 2. 双语切换实测记录

实测流程：清空 localStorage → 推进解锁角色（进入角色节点）、通关前置章节（进入末章节点）、抵达结局并生成本局路径 → 标题画面按钮打开角色图鉴/结局回顾/章节直达/成就墙（中文）→ 点击标题 `English` → 逐页检查英文页面、无中文残留与 Canvas 数据 → 打开角色图鉴面板时即时切换 en→zh→en → 刷新验证语言与三类进度持久化 → 采集外网/控制台审计。

```json
{
  "game": "snowbound-manor",
  "url": "http://localhost:8138/snowbound-manor/",
  "prefix": "sbm.",
  "initial": {
    "lang": "zh",
    "titleH": "雪困山庄",
    "newTitleButtons": [
      "角色图鉴",
      "结局回顾",
      "章节直达",
      "成就墙"
    ],
    "storageKeys": {
      "lang": null,
      "chars": null,
      "chapters": null,
      "timeline": null
    }
  },
  "setup": {
    "charUnlocked": "[\"qin\",\"guan\"]",
    "chapters": "[1,2,3,4]",
    "timeline": "{\"nodes\":[\"end_true_verdict\"],\"endingId\":\"true_verdict\"}",
    "charInfo": {
      "total": 5,
      "unlocked": 2,
      "rows": [
        {
          "key": "guan",
          "unlocked": true,
          "name": "沈观",
          "role": "受邀上山的推理小说家",
          "chapters": [
            1,
            2,
            3,
            4
          ],
          "chapterLabels": [
            "第一章",
            "第二章",
            "第三章",
            "第四章"
          ]
        },
        {
          "key": "qin",
          "unlocked": true,
          "name": "秦伯",
          "role": "听雪山庄老管家",
          "chapters": [
            1,
            2,
            3,
            4
          ],
          "chapterLabels": [
            "第一章",
            "第二章",
            "第三章",
            "第四章"
          ]
        },
        {
          "key": "qing",
          "unlocked": false,
          "name": "",
          "role": "",
          "chapters": [
            1,
            2,
            4
          ],
          "chapterLabels": [
            "第一章",
            "第二章",
            "第四章"
          ]
        },
        {
          "key": "wen",
          "unlocked": false,
          "name": "",
          "role": "",
          "chapters": [
            1,
            3,
            4
          ],
          "chapterLabels": [
            "第一章",
            "第三章",
            "第四章"
          ]
        },
        {
          "key": "he",
          "unlocked": false,
          "name": "",
          "role": "",
          "chapters": [
            2,
            3,
            4
          ],
          "chapterLabels": [
            "第二章",
            "第三章",
            "第四章"
          ]
        }
      ],
      "canvasCount": 0
    },
    "chapterInfo": {
      "total": 4,
      "cleared": 4,
      "chapters": [
        {
          "n": 1,
          "kicker": "第一章",
          "title": "封山",
          "sub": "暴雪 · 反锁的书房",
          "unlocked": true,
          "entry": "c1_intro"
        },
        {
          "n": 2,
          "kicker": "第二章",
          "title": "雪夜证词",
          "sub": "客厅 · 账本与遗嘱",
          "unlocked": true,
          "entry": "c2_intro"
        },
        {
          "n": 3,
          "kicker": "第三章",
          "title": "密室",
          "sub": "烟道 · 脚印与药瓶",
          "unlocked": true,
          "entry": "c3_intro"
        },
        {
          "n": 4,
          "kicker": "第四章",
          "title": "黎明指认",
          "sub": "雪停之前 · 最后的推理",
          "unlocked": true,
          "entry": "c4_intro"
        }
      ]
    },
    "reviewInfo": {
      "rows": [
        {
          "index": 1,
          "id": "true_verdict",
          "rank": "true",
          "unlocked": true,
          "title": "雪停之后",
          "summary": "药瓶、账本、遗嘱录音与雪地脚印在众人面前拼成一条完整的链。贺川终于垂下肩，承认自己换了喷雾、堵了烟道。雪停时，山下警探推开山庄大门，看见的是一份写得清清楚楚的笔录。",
          "condition": "取得验尸药瓶、旧账本、遗嘱录音与雪地脚印四项证据，线索不少于 4，当众指认贺川。"
        },
        {
          "index": 2,
          "id": "evidence_win",
          "rank": "good",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "取得验尸药瓶与旧账本后，当众指认贺川。"
        },
        {
          "index": 3,
          "id": "silent_witness",
          "rank": "good",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "集齐全部四项证据，但选择封存证据、等雪停交给警方。"
        },
        {
          "index": 4,
          "id": "partial_truth",
          "rank": "normal",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "只掌握验尸/药瓶与部分线索，却不足以形成完整证据链时指认或等到雪停。"
        },
        {
          "index": 5,
          "id": "family_coverup",
          "rank": "normal",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "掌握遗嘱与旧账本，却选择指认长女裴青。"
        },
        {
          "index": 6,
          "id": "snow_trap",
          "rank": "normal",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "掌握雪地脚印与验尸结果，选择用话诈贺川露出马脚。"
        },
        {
          "index": 7,
          "id": "wrong_accuse",
          "rank": "bad",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "证据不足时指认贺川、裴青，或用话诈贺川却没有足够底牌。"
        },
        {
          "index": 8,
          "id": "snow_blind",
          "rank": "bad",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "在最后选择撕毁证据、独自冒雪下山。"
        }
      ],
      "timeline": [
        "end_true_verdict"
      ],
      "timelineCount": 1,
      "endingId": "true_verdict"
    },
    "achievementInfo": {
      "overall": {
        "collected": 1,
        "total": 80,
        "rate": 1
      },
      "localCollected": 1,
      "totalEndings": 8,
      "badges": [
        {
          "id": "first_clear",
          "unlocked": true,
          "progress": 1,
          "target": 1,
          "titleKey": "achFirstTitle",
          "descKey": "achFirstDesc",
          "title": "首通",
          "desc": "在任意叙事游戏中抵达一个结局"
        },
        {
          "id": "all_endings",
          "unlocked": false,
          "progress": 1,
          "target": 8,
          "titleKey": "achAllTitle",
          "descKey": "achAllDesc",
          "title": "全结局",
          "desc": "收集任意一款叙事游戏的全部结局"
        },
        {
          "id": "collection_100",
          "unlocked": false,
          "progress": 1,
          "target": 80,
          "titleKey": "achCollectionTitle",
          "descKey": "achCollectionDesc",
          "title": "全站收集率 100%",
          "desc": "全站 10 款叙事游戏结局图鉴全部收集"
        }
      ],
      "canvases": 0
    }
  },
  "panels_zh": {
    "characters": {
      "title": "角色图鉴",
      "open": true,
      "cjkCount": 164,
      "textSample": "角色图鉴 关闭 已解锁 2 / 5 位角色 · 随剧情推进自动解锁并持久化沈观受邀上山的推理小说家出场章节：第一章、第二章、第三章、第四章已解锁秦伯听雪山庄老管家出场章节：第一章、第二章、第三章、第四章已解锁？？？在剧情中与 TA 相遇后解锁出场章节：？？？未解锁？？？在剧情中与 TA 相遇后解锁出场章节：？？？未解锁？？？在剧情中与 TA 相遇后解锁出场章节：？？？未解锁",
      "canvases": 5,
      "unlockedCards": 2,
      "lockedCards": 3,
      "unlockedSample": {
        "name": "沈观",
        "role": "受邀上山的推理小说家",
        "chapters": "出场章节：第一章、第二章、第三章、第四章"
      },
      "canvasData": {
        "width": 360,
        "height": 420,
        "prefix": "data:image/png;base64,",
        "length": 200430
      }
    },
    "endingsReview": {
      "title": "多结局对比回顾",
      "open": true,
      "cjkCount": 723,
      "textSample": "多结局对比回顾 关闭 已解锁 1 / 8 个结局 · 摘要、达成条件与本局路径回顾本局路径时间线共 1 个节点 · 结局：雪停之后节点 1第四章 · end_true_verdict你把药瓶、账本、录音与后窗脚印依次摆开，连门闩上的线痕都解释得清清楚楚。贺川的辩解在… · 雪停之后结局 01 · 真结局已解锁雪停之后一句话摘要：药瓶、账本、遗嘱录音与雪地脚印在众人面前拼成一条完整的链。贺川终于垂下肩，承认自己换了喷雾、堵了烟道。雪停时，山下警探推开山庄大门，看见的是一份写得清清楚楚的笔录。达成条件：取得验尸药瓶、旧",
      "rows": 8,
      "unlockedRows": 1,
      "timelineNodes": 1,
      "unlockedSample": {
        "title": "雪停之后",
        "summary": "一句话摘要：药瓶、账本、遗嘱录音与雪地脚印在众人面前拼成一条完整的链。贺川终于垂下肩，承认自己换了喷雾、堵了烟道。雪停时，山下警探推开山庄大门，看见的是一份写得清清楚楚的笔录。",
        "condition": "达成条件：取得验尸药瓶、旧账本、遗嘱录音与雪地脚印四项证据，线索不少于 4，当众指认贺川。"
      },
      "timelineSample": "节点 1第四章 · end_true_verdict你把药瓶、账本、录音与后窗脚印依次摆开，连门闩上的线痕都解释得清清楚楚。贺川的辩解在… · 雪停之后"
    },
    "chapters": {
      "title": "章节直达",
      "open": true,
      "cjkCount": 119,
      "textSample": "章节直达 关闭 已通关 4 / 4 章 · 点击已通关章节可从该章开头重进第一章已通关 · 可重进封山暴雪 · 反锁的书房重进本章第二章已通关 · 可重进雪夜证词客厅 · 账本与遗嘱重进本章第三章已通关 · 可重进密室烟道 · 脚印与药瓶重进本章第四章已通关 · 可重进黎明指认雪停之前 · 最后的推理重进本章",
      "chapters": 4,
      "unlockedChapters": 4,
      "lockedChapters": 0,
      "unlockedEnabled": true,
      "lockedDisabled": true,
      "chapterStates": [
        {
          "n": "1",
          "locked": false,
          "disabled": false
        },
        {
          "n": "2",
          "locked": false,
          "disabled": false
        },
        {
          "n": "3",
          "locked": false,
          "disabled": false
        },
        {
          "n": "4",
          "locked": false,
          "disabled": false
        }
      ]
    },
    "achievements": {
      "title": "成就墙",
      "open": true,
      "cjkCount": 94,
      "textSample": "成就墙 关闭 叙事成就 1 / 3 · 首通 / 全结局 / 全站收集率 100%首通在任意叙事游戏中抵达一个结局本作结局 1 / 8已解锁全结局收集任意一款叙事游戏的全部结局本作结局 1 / 8未解锁全站收集率 100%全站 10 款叙事游戏结局图鉴全部收集全站收集 1 / 80 · 1%未解锁",
      "badges": 3,
      "unlockedBadges": 1,
      "badgeIds": [
        "first_clear",
        "all_endings",
        "collection_100"
      ],
      "canvases": [
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 63298
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51678
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51398
        }
      ]
    }
  },
  "title_after_en_click": {
    "lang": {
      "language": "en",
      "stored": "en",
      "initial": "en",
      "supported": [
        "zh",
        "en"
      ],
      "htmlLang": "en",
      "title": "SNOWBOUND MANOR",
      "hasPack": true
    },
    "htmlLang": "en",
    "titleH": "SNOWBOUND MANOR",
    "newTitleButtons": [
      "Character Gallery",
      "Ending Review",
      "Chapter Select",
      "Achievement Wall"
    ],
    "stored": "en"
  },
  "panels_en": {
    "characters": {
      "title": "Character Gallery",
      "open": true,
      "cjkCount": 0,
      "textSample": "Character Gallery Close Unlocked 2 / 5 characters · Unlocked as the story progresses and saved persistentlyShen GuanMystery Novelist Invited Up the MountainAppears in: Chapter One, Chapter Two, Chapter Three, Chapter FourUnlockedOld QinOld Steward of Snowbound",
      "canvases": 5,
      "unlockedCards": 2,
      "lockedCards": 3,
      "unlockedSample": {
        "name": "Shen Guan",
        "role": "Mystery Novelist Invited Up the Mountain",
        "chapters": "Appears in: Chapter One, Chapter Two, Chapter Three, Chapter Four"
      },
      "canvasData": {
        "width": 360,
        "height": 420,
        "prefix": "data:image/png;base64,",
        "length": 200430
      }
    },
    "endingsReview": {
      "title": "Ending Review",
      "open": true,
      "cjkCount": 0,
      "textSample": "Ending Review Close Unlocked 1 / 8 endings · Summaries, conditions and this run's pathThis Run's Path1 nodes · Ending: After the Snow StopsNode 1Chapter Four · end_true_verdictYou lay out the inhaler, the ledger, the recording, and the footprints b… · After th",
      "rows": 8,
      "unlockedRows": 1,
      "timelineNodes": 1,
      "unlockedSample": {
        "title": "After the Snow Stops",
        "summary": "One-line summary: The inhaler bottle, the ledger, the recorded will, and the footprints in the snow ",
        "condition": "Unlock condition: Obtain all four pieces of evidence—autopsy and inhaler, old ledger, will recording"
      },
      "timelineSample": "Node 1Chapter Four · end_true_verdictYou lay out the inhaler, the ledger, the recording, and the footprints b… · After t"
    },
    "chapters": {
      "title": "Chapter Select",
      "open": true,
      "cjkCount": 0,
      "textSample": "Chapter Select Close Cleared 4 / 4 chapters · Select a cleared chapter to replay from its openingChapter OneCleared · ReplayThe Mountain SealedBlizzard · The Locked StudyReplay ChapterChapter TwoCleared · ReplayTestimony on a Snowy NightThe Parlor · Ledger and",
      "chapters": 4,
      "unlockedChapters": 4,
      "lockedChapters": 0,
      "unlockedEnabled": true,
      "lockedDisabled": true,
      "chapterStates": [
        {
          "n": "1",
          "locked": false,
          "disabled": false
        },
        {
          "n": "2",
          "locked": false,
          "disabled": false
        },
        {
          "n": "3",
          "locked": false,
          "disabled": false
        },
        {
          "n": "4",
          "locked": false,
          "disabled": false
        }
      ]
    },
    "achievements": {
      "title": "Achievement Wall",
      "open": true,
      "cjkCount": 0,
      "textSample": "Achievement Wall Close Narrative achievements 1 / 3 · First Clear / All Endings / 100% Site CollectionFirst ClearReach any ending in a Story Arcade gameThis game: 1 / 8 endingsUnlockedAll EndingsCollect every ending of any Story Arcade gameThis game: 1 / 8 end",
      "badges": 3,
      "unlockedBadges": 1,
      "badgeIds": [
        "first_clear",
        "all_endings",
        "collection_100"
      ],
      "canvases": [
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 63298
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51678
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51398
        }
      ]
    }
  },
  "live_switch": {
    "enTitle": "Character Gallery",
    "zhTitle": "角色图鉴",
    "zhOpen": true,
    "backEnTitle": "Character Gallery",
    "backEnOpen": true,
    "lang": "en"
  },
  "after_reload": {
    "lang": {
      "language": "en",
      "stored": "en",
      "initial": "en",
      "supported": [
        "zh",
        "en"
      ],
      "htmlLang": "en",
      "title": "SNOWBOUND MANOR",
      "hasPack": true
    },
    "htmlLang": "en",
    "titleH": "SNOWBOUND MANOR",
    "storedChars": "[\"qin\",\"guan\"]",
    "storedChapters": "[1,2,3,4]",
    "storedTimeline": "{\"nodes\":[\"end_true_verdict\"],\"endingId\":\"true_verdict\"}",
    "unlockedCharacters": 2,
    "canvases": 5,
    "clearedChapters": 4,
    "timelineCount": 1
  },
  "audit": {
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "resources": [
      "http://localhost:8138/snowbound-manor/static/play68.js",
      "http://localhost:8138/snowbound-manor/static/play68bar.js",
      "http://localhost:8138/snowbound-manor/js/game.js",
      "http://localhost:8138/snowbound-manor/js/data.js",
      "http://localhost:8138/snowbound-manor/js/lang-en.js",
      "http://localhost:8138/snowbound-manor/js/i18n.js",
      "http://localhost:8138/snowbound-manor/js/engine.js",
      "http://localhost:8138/snowbound-manor/js/art.js",
      "http://localhost:8138/snowbound-manor/js/audio.js",
      "http://localhost:8138/snowbound-manor/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "origin": "http://localhost:8138",
    "booterr": []
  },
  "console": "",
  "errors_cmd": ""
}
```

## 3. 控制台与外网审计完整输出

```json
{
  "language_switch_session": {
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "resources": [
      "http://localhost:8138/snowbound-manor/static/play68.js",
      "http://localhost:8138/snowbound-manor/static/play68bar.js",
      "http://localhost:8138/snowbound-manor/js/game.js",
      "http://localhost:8138/snowbound-manor/js/data.js",
      "http://localhost:8138/snowbound-manor/js/lang-en.js",
      "http://localhost:8138/snowbound-manor/js/i18n.js",
      "http://localhost:8138/snowbound-manor/js/engine.js",
      "http://localhost:8138/snowbound-manor/js/art.js",
      "http://localhost:8138/snowbound-manor/js/audio.js",
      "http://localhost:8138/snowbound-manor/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "origin": "http://localhost:8138",
    "booterr": []
  },
  "language_switch_console": "",
  "language_switch_errors": "",
  "autotest_round1": {
    "test": {
      "pass": 49,
      "fail": 0,
      "total": 49,
      "done": true
    },
    "booterr": [],
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "origin": "http://localhost:8138",
    "resources": [
      "http://localhost:8138/snowbound-manor/static/play68.js",
      "http://localhost:8138/snowbound-manor/static/play68bar.js",
      "http://localhost:8138/snowbound-manor/js/game.js",
      "http://localhost:8138/snowbound-manor/js/data.js",
      "http://localhost:8138/snowbound-manor/js/lang-en.js",
      "http://localhost:8138/snowbound-manor/js/i18n.js",
      "http://localhost:8138/snowbound-manor/js/engine.js",
      "http://localhost:8138/snowbound-manor/js/art.js",
      "http://localhost:8138/snowbound-manor/js/audio.js",
      "http://localhost:8138/snowbound-manor/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "browser_console": "",
    "browser_errors": ""
  }
}
```

- 全部资源均来自本地 `http://localhost:8138/snowbound-manor/`，无外链。
- `__NET` fetch/xhr/websocket/beacon=0、external=0；浏览器 console 与 page errors 为空；`__BOOTERR=[]`。
## 4. 终检复跑 autotest 完整输出（全部增强完成后第二轮）

终检阶段重新清空 localStorage 并独立会话运行 `?autotest=1` 的完整输出：

```json
{
  "test": {
    "pass": 49,
    "fail": 0,
    "total": 49,
    "results": [
      {
        "id": "01-boot",
        "ok": true,
        "name": "启动零报错"
      },
      {
        "id": "02-finite",
        "ok": true,
        "name": "推进 120 帧后关键数值有限"
      },
      {
        "id": "03-core-math",
        "ok": true,
        "name": "核心机制数学：条件判断、效果叠加与变量钳制"
      },
      {
        "id": "04-score-progress",
        "ok": true,
        "name": "完成度计分：收集结局提高得分，进度保持 0-100 整数"
      },
      {
        "id": "05-failure",
        "ok": true,
        "name": "失败路径可达：坏结局节点进入 ending 状态"
      },
      {
        "id": "06-win",
        "ok": true,
        "name": "通关路径可达：好/真结局节点完成结局并上报"
      },
      {
        "id": "07-report-sequence",
        "ok": true,
        "name": "上报帧序 ready → progress → event/gameOver → complete"
      },
      {
        "id": "08-best-storage",
        "ok": true,
        "name": "best 纪录局部读写并恢复原值"
      },
      {
        "id": "09-input-simulation",
        "ok": true,
        "name": "输入模拟生效：空格跳字 + 数字键选择改变节点与变量"
      },
      {
        "id": "10-branch-coverage",
        "ok": true,
        "name": "分支覆盖：全部结局可达 + 零死路 + 零孤立节点 + 无假分支"
      },
      {
        "id": "11-branch-ratio",
        "ok": true,
        "name": "分支节点占比 ≥35%"
      },
      {
        "id": "12-branch-count",
        "ok": true,
        "name": "分支节点数 ≥ 40"
      },
      {
        "id": "13-chapter-count",
        "ok": true,
        "name": "章节数 ≥ 4"
      },
      {
        "id": "14-ending-count",
        "ok": true,
        "name": "结局数 ≥ 6"
      },
      {
        "id": "15-hidden-vars",
        "ok": true,
        "name": "隐藏变量影响分支 ≥ 3"
      },
      {
        "id": "16-graph-structure",
        "ok": true,
        "name": "节点图无环且最长路径可达结局"
      },
      {
        "id": "17-graph-snapshot",
        "ok": true,
        "name": "G.graph() 返回只读节点图快照且统计一致"
      },
      {
        "id": "18-save-slots",
        "ok": true,
        "name": "≥3 个手动存档位：保存后变动再读取可精确还原"
      },
      {
        "id": "19-autosave",
        "ok": true,
        "name": "自动存档随节点推进写入 localStorage"
      },
      {
        "id": "20-rollback",
        "ok": true,
        "name": "回溯到已读节点恢复状态且不覆盖任何存档"
      },
      {
        "id": "21-ending-collect-persistence",
        "ok": true,
        "name": "结局图鉴持久化：点亮→清空→再次通关恢复"
      },
      {
        "id": "22-typing-fastforward",
        "ok": true,
        "name": "打字机可跳过，已读快进开关可切换"
      },
      {
        "id": "23-audio-state",
        "ok": true,
        "name": "默认静音且 BGM 状态可切换"
      },
      {
        "id": "24-touch-dom-choice",
        "ok": true,
        "name": "触屏/键鼠双端绑定存在，DOM 点击选项可推进"
      },
      {
        "id": "25-full-playthrough",
        "ok": true,
        "name": "整局自动快进到结局无异常无 NaN"
      },
      {
        "id": "26-restart-reset",
        "ok": true,
        "name": "重新开始后节点、变量、历史复位"
      },
      {
        "id": "27-zero-external-network",
        "ok": true,
        "name": "零外网请求审计通过"
      },
      {
        "id": "28-utf8-chinese",
        "ok": true,
        "name": "UTF-8 中文文案正常渲染无替换字符"
      },
      {
        "id": "29-day-monotonic",
        "ok": true,
        "name": "按天推进（若适用）：日期覆盖且沿节点边单调不倒退"
      },
      {
        "id": "30-no-fake-branch",
        "ok": true,
        "name": "同章节选择必有可感知后果：选项目标与目标文本均不重复"
      },
      {
        "id": "31-daily-seed-two-dates",
        "ok": true,
        "name": "每日挑战种子：UTC 日期纯函数确定、双日期不同、非法日期拒绝"
      },
      {
        "id": "32-daily-start-ui",
        "ok": true,
        "name": "每日挑战开局变体生效并在界面明示"
      },
      {
        "id": "33-branch-graph-page",
        "ok": true,
        "name": "分支图谱：节点图渲染、未解锁置灰、已解锁节点点击回跳"
      },
      {
        "id": "34-author-notes-page",
        "ok": true,
        "name": "作者手记页：创作说明渲染且可开关"
      },
      {
        "id": "35-share-card",
        "ok": true,
        "name": "结局分享卡片：Canvas 渲染图鉴统计并支持下载"
      },
      {
        "id": "36-story-achievements-protocol",
        "ok": true,
        "name": "叙事成就上报：首通 / 全结局 / 收集率 100% 走站点事件协议"
      },
      {
        "id": "37-i18n-pack-completeness",
        "ok": true,
        "name": "英文语言包完整：全部节点/选项/结局/章节/UI 数据有非空 en 且 ≠ zh、无中文残留"
      },
      {
        "id": "38-i18n-ui-switch-en",
        "ok": true,
        "name": "切换 English：标题/界面/剧情/选项即时切换，en 文本非空且无中文残留"
      },
      {
        "id": "39-i18n-switch-back-lossless",
        "ok": true,
        "name": "English ↔ 中文无损切回：节点状态、历史与中文文案完整恢复"
      },
      {
        "id": "40-i18n-preference-persistence",
        "ok": true,
        "name": "语言偏好持久化：写入该款前缀 localStorage，重新读取优先"
      },
      {
        "id": "41-i18n-save-compat",
        "ok": true,
        "name": "中文存档兼容：切 English 后可读取继续，历史文案快照迁移为当前语言"
      },
      {
        "id": "42-ending-compare-table",
        "ok": true,
        "name": "结局对照表：全部结局中英文名称与达成条件对照，面板可达"
      },
      {
        "id": "43-share-card-bilingual",
        "ok": true,
        "name": "结局分享卡片：按当前语言双语渲染，zh/en 出图不同且可下载"
      },
      {
        "id": "44-i18n-title-pause-controls",
        "ok": true,
        "name": "标题画面与暂停菜单：中文/English 控件可点击切换，面板与状态不丢失"
      },
      {
        "id": "45-character-gallery",
        "ok": true,
        "name": "角色图鉴：Canvas 立绘卡、简介/出场章节、随剧情解锁并持久化"
      },
      {
        "id": "46-ending-review",
        "ok": true,
        "name": "多结局对比回顾：已解锁摘要/达成条件 + 本局节点时间线回顾与持久化"
      },
      {
        "id": "47-chapter-select",
        "ok": true,
        "name": "章节直达：未解锁置灰禁用，已通关章节从标题直接重进并持久化"
      },
      {
        "id": "48-achievement-wall",
        "ok": true,
        "name": "成就墙：首通/全结局/收集率三类徽章 Canvas 展示与状态联动"
      },
      {
        "id": "49-enhance-bilingual",
        "ok": true,
        "name": "新增页面双语即时切换：角色图鉴/结局回顾/章节直达/成就墙与标题入口"
      }
    ],
    "done": true
  },
  "booterr": [],
  "net": {
    "fetch": 0,
    "xhr": 0,
    "websocket": 0,
    "beacon": 0,
    "external": 0,
    "requests": []
  },
  "origin": "http://localhost:8138",
  "resources": [
    "http://localhost:8138/snowbound-manor/static/play68.js",
    "http://localhost:8138/snowbound-manor/static/play68bar.js",
    "http://localhost:8138/snowbound-manor/js/game.js",
    "http://localhost:8138/snowbound-manor/js/data.js",
    "http://localhost:8138/snowbound-manor/js/lang-en.js",
    "http://localhost:8138/snowbound-manor/js/i18n.js",
    "http://localhost:8138/snowbound-manor/js/engine.js",
    "http://localhost:8138/snowbound-manor/js/art.js",
    "http://localhost:8138/snowbound-manor/js/audio.js",
    "http://localhost:8138/snowbound-manor/js/autotest.js"
  ],
  "externalResources": [],
  "charset": "UTF-8",
  "console": "",
  "errors_cmd": ""
}
```

## 5. 终检复跑控制台与外网审计完整输出

```json
{
  "autotest_round2": {
    "test": {
      "pass": 49,
      "fail": 0,
      "total": 49,
      "done": true
    },
    "booterr": [],
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "origin": "http://localhost:8138",
    "resources": [
      "http://localhost:8138/snowbound-manor/static/play68.js",
      "http://localhost:8138/snowbound-manor/static/play68bar.js",
      "http://localhost:8138/snowbound-manor/js/game.js",
      "http://localhost:8138/snowbound-manor/js/data.js",
      "http://localhost:8138/snowbound-manor/js/lang-en.js",
      "http://localhost:8138/snowbound-manor/js/i18n.js",
      "http://localhost:8138/snowbound-manor/js/engine.js",
      "http://localhost:8138/snowbound-manor/js/art.js",
      "http://localhost:8138/snowbound-manor/js/audio.js",
      "http://localhost:8138/snowbound-manor/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "browser_console": "",
    "browser_errors": ""
  }
}
```

- 第二轮结果：`pass=49 / total=49 / fail=0 / done=true`；`__NET.external=0`；外网资源 0；控制台与 page errors 为空；`__BOOTERR=[]`。

<!-- END COMPLETE ENHANCE EXCERPT: snowbound-manor -->

### 4.7 sect-of-blades · Sect of Blades 门派恩怨录

<!-- BEGIN COMPLETE ENHANCE EXCERPT: sect-of-blades -->

# sect-of-blades · v1.3 三项增强交付证据（Sect of Blades 门派恩怨录）

- 交付目录：`packages/games/sect-of-blades/`
- 采集日期：2026-12-22（UTC）
- 交付状态：**EVIDENCE COMPLETE** — 角色图鉴 / 多结局对比回顾 / 章节直达（全系列）+ 成就墙（共用引擎，旗舰完整展示）已完成；三项增强后即时 autotest 完整输出、控制台与外网审计、双语切换实测记录齐备。

## 0. 增强交付摘要

| 项目 | 结果 |
|---|---|
| 三项增强后即时 autotest | 49/49，fail=0，done=True（完整输出见 §1） |
| 角色图鉴 | 角色卡 5 位，Canvas 立绘卡 5 张，setup 后解锁 1 位；持久化 `${prefix}chars` |
| 多结局对比回顾 | 7 个结局卡片，本局时间线 1 节点；持久化 `${prefix}timeline` |
| 章节直达 | 章节 3 个，已通关 3 个（可重进），未解锁 0 个（置灰禁用）；持久化 `${prefix}chapters` |
| 成就墙 | Canvas 徽章 3 枚（first_clear, all_endings, collection_100），已解锁 1 枚 |
| 双语实测 | zh 页面标题 `角色图鉴` / `多结局对比回顾` / `章节直达` / `成就墙`；en 页面 CJK 残留 = 0/0/0/0；面板打开时即时切换 en→zh→en 通过；刷新后语言 `en` |
| 控制台/外网审计 | language-switch session：external=0，externalResources=0，__BOOTERR=[]，console=0，errors=0；autotest session：0 / 0 |

## 1. 三项增强完成后即时运行 autotest 完整输出

采集方式：独立 Chromium 会话先清空 localStorage，再打开 `http://localhost:8138/sect-of-blades/?autotest=1`，轮询 `window.__TEST.done === true` 后读取完整 `window.__TEST`、`__BOOTERR`、`__NET`、性能资源列表、`document.characterSet`、浏览器 console 与 page errors。

```json
{
  "test": {
    "pass": 49,
    "fail": 0,
    "total": 49,
    "results": [
      {
        "id": "01-boot",
        "ok": true,
        "name": "启动零报错"
      },
      {
        "id": "02-finite",
        "ok": true,
        "name": "推进 120 帧后关键数值有限"
      },
      {
        "id": "03-core-math",
        "ok": true,
        "name": "核心机制数学：条件判断、效果叠加与变量钳制"
      },
      {
        "id": "04-score-progress",
        "ok": true,
        "name": "完成度计分：收集结局提高得分，进度保持 0-100 整数"
      },
      {
        "id": "05-failure",
        "ok": true,
        "name": "失败路径可达：坏结局节点进入 ending 状态"
      },
      {
        "id": "06-win",
        "ok": true,
        "name": "通关路径可达：好/真结局节点完成结局并上报"
      },
      {
        "id": "07-report-sequence",
        "ok": true,
        "name": "上报帧序 ready → progress → event/gameOver → complete"
      },
      {
        "id": "08-best-storage",
        "ok": true,
        "name": "best 纪录局部读写并恢复原值"
      },
      {
        "id": "09-input-simulation",
        "ok": true,
        "name": "输入模拟生效：空格跳字 + 数字键选择改变节点与变量"
      },
      {
        "id": "10-branch-coverage",
        "ok": true,
        "name": "分支覆盖：全部结局可达 + 零死路 + 零孤立节点 + 无假分支"
      },
      {
        "id": "11-branch-ratio",
        "ok": true,
        "name": "分支节点占比 ≥35%"
      },
      {
        "id": "12-branch-count",
        "ok": true,
        "name": "分支节点数 ≥ 40"
      },
      {
        "id": "13-chapter-count",
        "ok": true,
        "name": "章节数 ≥ 3"
      },
      {
        "id": "14-ending-count",
        "ok": true,
        "name": "结局数 ≥ 6"
      },
      {
        "id": "15-hidden-vars",
        "ok": true,
        "name": "隐藏变量影响分支 ≥ 3"
      },
      {
        "id": "16-graph-structure",
        "ok": true,
        "name": "节点图无环且最长路径可达结局"
      },
      {
        "id": "17-graph-snapshot",
        "ok": true,
        "name": "G.graph() 返回只读节点图快照且统计一致"
      },
      {
        "id": "18-save-slots",
        "ok": true,
        "name": "≥3 个手动存档位：保存后变动再读取可精确还原"
      },
      {
        "id": "19-autosave",
        "ok": true,
        "name": "自动存档随节点推进写入 localStorage"
      },
      {
        "id": "20-rollback",
        "ok": true,
        "name": "回溯到已读节点恢复状态且不覆盖任何存档"
      },
      {
        "id": "21-ending-collect-persistence",
        "ok": true,
        "name": "结局图鉴持久化：点亮→清空→再次通关恢复"
      },
      {
        "id": "22-typing-fastforward",
        "ok": true,
        "name": "打字机可跳过，已读快进开关可切换"
      },
      {
        "id": "23-audio-state",
        "ok": true,
        "name": "默认静音且 BGM 状态可切换"
      },
      {
        "id": "24-touch-dom-choice",
        "ok": true,
        "name": "触屏/键鼠双端绑定存在，DOM 点击选项可推进"
      },
      {
        "id": "25-full-playthrough",
        "ok": true,
        "name": "整局自动快进到结局无异常无 NaN"
      },
      {
        "id": "26-restart-reset",
        "ok": true,
        "name": "重新开始后节点、变量、历史复位"
      },
      {
        "id": "27-zero-external-network",
        "ok": true,
        "name": "零外网请求审计通过"
      },
      {
        "id": "28-utf8-chinese",
        "ok": true,
        "name": "UTF-8 中文文案正常渲染无替换字符"
      },
      {
        "id": "29-day-monotonic",
        "ok": true,
        "name": "按天推进（若适用）：日期覆盖且沿节点边单调不倒退"
      },
      {
        "id": "30-no-fake-branch",
        "ok": true,
        "name": "同章节选择必有可感知后果：选项目标与目标文本均不重复"
      },
      {
        "id": "31-daily-seed-two-dates",
        "ok": true,
        "name": "每日挑战种子：UTC 日期纯函数确定、双日期不同、非法日期拒绝"
      },
      {
        "id": "32-daily-start-ui",
        "ok": true,
        "name": "每日挑战开局变体生效并在界面明示"
      },
      {
        "id": "33-branch-graph-page",
        "ok": true,
        "name": "分支图谱：节点图渲染、未解锁置灰、已解锁节点点击回跳"
      },
      {
        "id": "34-author-notes-page",
        "ok": true,
        "name": "作者手记页：创作说明渲染且可开关"
      },
      {
        "id": "35-share-card",
        "ok": true,
        "name": "结局分享卡片：Canvas 渲染图鉴统计并支持下载"
      },
      {
        "id": "36-story-achievements-protocol",
        "ok": true,
        "name": "叙事成就上报：首通 / 全结局 / 收集率 100% 走站点事件协议"
      },
      {
        "id": "37-i18n-pack-completeness",
        "ok": true,
        "name": "英文语言包完整：全部节点/选项/结局/章节/UI 数据有非空 en 且 ≠ zh、无中文残留"
      },
      {
        "id": "38-i18n-ui-switch-en",
        "ok": true,
        "name": "切换 English：标题/界面/剧情/选项即时切换，en 文本非空且无中文残留"
      },
      {
        "id": "39-i18n-switch-back-lossless",
        "ok": true,
        "name": "English ↔ 中文无损切回：节点状态、历史与中文文案完整恢复"
      },
      {
        "id": "40-i18n-preference-persistence",
        "ok": true,
        "name": "语言偏好持久化：写入该款前缀 localStorage，重新读取优先"
      },
      {
        "id": "41-i18n-save-compat",
        "ok": true,
        "name": "中文存档兼容：切 English 后可读取继续，历史文案快照迁移为当前语言"
      },
      {
        "id": "42-ending-compare-table",
        "ok": true,
        "name": "结局对照表：全部结局中英文名称与达成条件对照，面板可达"
      },
      {
        "id": "43-share-card-bilingual",
        "ok": true,
        "name": "结局分享卡片：按当前语言双语渲染，zh/en 出图不同且可下载"
      },
      {
        "id": "44-i18n-title-pause-controls",
        "ok": true,
        "name": "标题画面与暂停菜单：中文/English 控件可点击切换，面板与状态不丢失"
      },
      {
        "id": "45-character-gallery",
        "ok": true,
        "name": "角色图鉴：Canvas 立绘卡、简介/出场章节、随剧情解锁并持久化"
      },
      {
        "id": "46-ending-review",
        "ok": true,
        "name": "多结局对比回顾：已解锁摘要/达成条件 + 本局节点时间线回顾与持久化"
      },
      {
        "id": "47-chapter-select",
        "ok": true,
        "name": "章节直达：未解锁置灰禁用，已通关章节从标题直接重进并持久化"
      },
      {
        "id": "48-achievement-wall",
        "ok": true,
        "name": "成就墙：首通/全结局/收集率三类徽章 Canvas 展示与状态联动"
      },
      {
        "id": "49-enhance-bilingual",
        "ok": true,
        "name": "新增页面双语即时切换：角色图鉴/结局回顾/章节直达/成就墙与标题入口"
      }
    ],
    "done": true
  },
  "booterr": [],
  "net": {
    "fetch": 0,
    "xhr": 0,
    "websocket": 0,
    "beacon": 0,
    "external": 0,
    "requests": []
  },
  "origin": "http://localhost:8138",
  "resources": [
    "http://localhost:8138/sect-of-blades/static/play68.js",
    "http://localhost:8138/sect-of-blades/static/play68bar.js",
    "http://localhost:8138/sect-of-blades/js/game.js",
    "http://localhost:8138/sect-of-blades/js/data.js",
    "http://localhost:8138/sect-of-blades/js/lang-en.js",
    "http://localhost:8138/sect-of-blades/js/i18n.js",
    "http://localhost:8138/sect-of-blades/js/engine.js",
    "http://localhost:8138/sect-of-blades/js/art.js",
    "http://localhost:8138/sect-of-blades/js/audio.js",
    "http://localhost:8138/sect-of-blades/js/autotest.js"
  ],
  "externalResources": [],
  "charset": "UTF-8",
  "console": "",
  "errors_cmd": ""
}
```

## 2. 双语切换实测记录

实测流程：清空 localStorage → 推进解锁角色（进入角色节点）、通关前置章节（进入末章节点）、抵达结局并生成本局路径 → 标题画面按钮打开角色图鉴/结局回顾/章节直达/成就墙（中文）→ 点击标题 `English` → 逐页检查英文页面、无中文残留与 Canvas 数据 → 打开角色图鉴面板时即时切换 en→zh→en → 刷新验证语言与三类进度持久化 → 采集外网/控制台审计。

```json
{
  "game": "sect-of-blades",
  "url": "http://localhost:8138/sect-of-blades/",
  "prefix": "wud.",
  "initial": {
    "lang": "zh",
    "titleH": "门派恩怨录",
    "newTitleButtons": [
      "角色图鉴",
      "结局回顾",
      "章节直达",
      "成就墙"
    ],
    "storageKeys": {
      "lang": null,
      "chars": null,
      "chapters": null,
      "timeline": null
    }
  },
  "setup": {
    "charUnlocked": "[\"ye\"]",
    "chapters": "[1,2,3]",
    "timeline": "{\"nodes\":[\"end_clear_name\"],\"endingId\":\"clear_name\"}",
    "charInfo": {
      "total": 5,
      "unlocked": 1,
      "rows": [
        {
          "key": "ye",
          "unlocked": true,
          "name": "叶昭",
          "role": "青锋门掌门首徒",
          "chapters": [
            1,
            2,
            3
          ],
          "chapterLabels": [
            "第一章",
            "第二章",
            "第三章"
          ]
        },
        {
          "key": "su",
          "unlocked": false,
          "name": "",
          "role": "",
          "chapters": [
            1,
            2,
            3
          ],
          "chapterLabels": [
            "第一章",
            "第二章",
            "第三章"
          ]
        },
        {
          "key": "tie",
          "unlocked": false,
          "name": "",
          "role": "",
          "chapters": [
            1,
            2,
            3
          ],
          "chapterLabels": [
            "第一章",
            "第二章",
            "第三章"
          ]
        },
        {
          "key": "xuan",
          "unlocked": false,
          "name": "",
          "role": "",
          "chapters": [
            2,
            3
          ],
          "chapterLabels": [
            "第二章",
            "第三章"
          ]
        },
        {
          "key": "shen",
          "unlocked": false,
          "name": "",
          "role": "",
          "chapters": [
            2,
            3
          ],
          "chapterLabels": [
            "第二章",
            "第三章"
          ]
        }
      ],
      "canvasCount": 0
    },
    "chapterInfo": {
      "total": 3,
      "cleared": 3,
      "chapters": [
        {
          "n": 1,
          "kicker": "第一章",
          "title": "归山",
          "sub": "青锋门 · 掌门遇害",
          "unlocked": true,
          "entry": "c1_intro"
        },
        {
          "n": 2,
          "kicker": "第二章",
          "title": "三派会审",
          "sub": "玄水阁 · 铁衣山庄 · 听雪楼",
          "unlocked": true,
          "entry": "c2_intro"
        },
        {
          "n": 3,
          "kicker": "第三章",
          "title": "照夜剑下",
          "sub": "旧盟约 · 最后的裁决",
          "unlocked": true,
          "entry": "c3_intro"
        }
      ]
    },
    "reviewInfo": {
      "rows": [
        {
          "index": 1,
          "id": "clear_name",
          "rank": "true",
          "unlocked": true,
          "title": "清名",
          "summary": "令牌、盟书、人证与照夜剑在祠堂上一一摆开，三十年前的旧账与今夜的误会都被说清。青锋门没有散，照夜剑重新归鞘，三派在师父牌位前重立盟约。",
          "condition": "集齐掌门令牌、旧盟约、人证与照夜剑，并保有江湖声望，开祠堂当众公布真相。"
        },
        {
          "index": 2,
          "id": "blade_returns",
          "rank": "good",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "同时拥有照夜剑与掌门令牌，选择夺回照夜剑并重立青锋门。"
        },
        {
          "index": 3,
          "id": "alliance_keep",
          "rank": "good",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "拥有旧盟约与人证，选择开祠堂公布真相或与三派签下新盟约。"
        },
        {
          "index": 4,
          "id": "lone_swordsman",
          "rank": "normal",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "得到照夜剑却缺少令牌，或江湖声望不足时选择夺剑/归隐。"
        },
        {
          "index": 5,
          "id": "sect_falls",
          "rank": "normal",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "拥有声望或盟约，却不足以让所有人满意时选择开祠堂、签约或遣散弟子。"
        },
        {
          "index": 6,
          "id": "wrong_arbiter",
          "rank": "bad",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "缺少关键证物或声望时开祠堂、夺剑或签约。"
        },
        {
          "index": 7,
          "id": "blood_debt",
          "rank": "bad",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "在最后选择拔剑复仇。"
        }
      ],
      "timeline": [
        "end_clear_name"
      ],
      "timelineCount": 1,
      "endingId": "clear_name"
    },
    "achievementInfo": {
      "overall": {
        "collected": 1,
        "total": 80,
        "rate": 1
      },
      "localCollected": 1,
      "totalEndings": 7,
      "badges": [
        {
          "id": "first_clear",
          "unlocked": true,
          "progress": 1,
          "target": 1,
          "titleKey": "achFirstTitle",
          "descKey": "achFirstDesc",
          "title": "首通",
          "desc": "在任意叙事游戏中抵达一个结局"
        },
        {
          "id": "all_endings",
          "unlocked": false,
          "progress": 1,
          "target": 7,
          "titleKey": "achAllTitle",
          "descKey": "achAllDesc",
          "title": "全结局",
          "desc": "收集任意一款叙事游戏的全部结局"
        },
        {
          "id": "collection_100",
          "unlocked": false,
          "progress": 1,
          "target": 80,
          "titleKey": "achCollectionTitle",
          "descKey": "achCollectionDesc",
          "title": "全站收集率 100%",
          "desc": "全站 10 款叙事游戏结局图鉴全部收集"
        }
      ],
      "canvases": 0
    }
  },
  "panels_zh": {
    "characters": {
      "title": "角色图鉴",
      "open": true,
      "cjkCount": 149,
      "textSample": "角色图鉴 关闭 已解锁 1 / 5 位角色 · 随剧情推进自动解锁并持久化叶昭青锋门掌门首徒出场章节：第一章、第二章、第三章已解锁？？？在剧情中与 TA 相遇后解锁出场章节：？？？未解锁？？？在剧情中与 TA 相遇后解锁出场章节：？？？未解锁？？？在剧情中与 TA 相遇后解锁出场章节：？？？未解锁？？？在剧情中与 TA 相遇后解锁出场章节：？？？未解锁",
      "canvases": 5,
      "unlockedCards": 1,
      "lockedCards": 4,
      "unlockedSample": {
        "name": "叶昭",
        "role": "青锋门掌门首徒",
        "chapters": "出场章节：第一章、第二章、第三章"
      },
      "canvasData": {
        "width": 360,
        "height": 420,
        "prefix": "data:image/png;base64,",
        "length": 199494
      }
    },
    "endingsReview": {
      "title": "多结局对比回顾",
      "open": true,
      "cjkCount": 634,
      "textSample": "多结局对比回顾 关闭 已解锁 1 / 7 个结局 · 摘要、达成条件与本局路径回顾本局路径时间线共 1 个节点 · 结局：清名节点 1第三章 · end_clear_name令牌、盟书、人证与照夜剑在祠堂上一字排开。铁手当众认下藏剑之过，玄微交出与山外来客往… · 清名结局 01 · 真结局已解锁清名一句话摘要：令牌、盟书、人证与照夜剑在祠堂上一一摆开，三十年前的旧账与今夜的误会都被说清。青锋门没有散，照夜剑重新归鞘，三派在师父牌位前重立盟约。达成条件：集齐掌门令牌、旧盟约、人证与照夜剑，并保有江湖声望，开祠堂当众",
      "rows": 7,
      "unlockedRows": 1,
      "timelineNodes": 1,
      "unlockedSample": {
        "title": "清名",
        "summary": "一句话摘要：令牌、盟书、人证与照夜剑在祠堂上一一摆开，三十年前的旧账与今夜的误会都被说清。青锋门没有散，照夜剑重新归鞘，三派在师父牌位前重立盟约。",
        "condition": "达成条件：集齐掌门令牌、旧盟约、人证与照夜剑，并保有江湖声望，开祠堂当众公布真相。"
      },
      "timelineSample": "节点 1第三章 · end_clear_name令牌、盟书、人证与照夜剑在祠堂上一字排开。铁手当众认下藏剑之过，玄微交出与山外来客往… · 清名"
    },
    "chapters": {
      "title": "章节直达",
      "open": true,
      "cjkCount": 99,
      "textSample": "章节直达 关闭 已通关 3 / 3 章 · 点击已通关章节可从该章开头重进第一章已通关 · 可重进归山青锋门 · 掌门遇害重进本章第二章已通关 · 可重进三派会审玄水阁 · 铁衣山庄 · 听雪楼重进本章第三章已通关 · 可重进照夜剑下旧盟约 · 最后的裁决重进本章",
      "chapters": 3,
      "unlockedChapters": 3,
      "lockedChapters": 0,
      "unlockedEnabled": true,
      "lockedDisabled": true,
      "chapterStates": [
        {
          "n": "1",
          "locked": false,
          "disabled": false
        },
        {
          "n": "2",
          "locked": false,
          "disabled": false
        },
        {
          "n": "3",
          "locked": false,
          "disabled": false
        }
      ]
    },
    "achievements": {
      "title": "成就墙",
      "open": true,
      "cjkCount": 94,
      "textSample": "成就墙 关闭 叙事成就 1 / 3 · 首通 / 全结局 / 全站收集率 100%首通在任意叙事游戏中抵达一个结局本作结局 1 / 7已解锁全结局收集任意一款叙事游戏的全部结局本作结局 1 / 7未解锁全站收集率 100%全站 10 款叙事游戏结局图鉴全部收集全站收集 1 / 80 · 1%未解锁",
      "badges": 3,
      "unlockedBadges": 1,
      "badgeIds": [
        "first_clear",
        "all_endings",
        "collection_100"
      ],
      "canvases": [
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 63298
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51678
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51398
        }
      ]
    }
  },
  "title_after_en_click": {
    "lang": {
      "language": "en",
      "stored": "en",
      "initial": "en",
      "supported": [
        "zh",
        "en"
      ],
      "htmlLang": "en",
      "title": "SECT OF BLADES",
      "hasPack": true
    },
    "htmlLang": "en",
    "titleH": "SECT OF BLADES",
    "newTitleButtons": [
      "Character Gallery",
      "Ending Review",
      "Chapter Select",
      "Achievement Wall"
    ],
    "stored": "en"
  },
  "panels_en": {
    "characters": {
      "title": "Character Gallery",
      "open": true,
      "cjkCount": 0,
      "textSample": "Character Gallery Close Unlocked 1 / 5 characters · Unlocked as the story progresses and saved persistentlyYe ZhaoSenior Disciple of the Azure Edge SectAppears in: Chapter One, Chapter Two, Chapter ThreeUnlocked???Meet this character in the story to unlockAppe",
      "canvases": 5,
      "unlockedCards": 1,
      "lockedCards": 4,
      "unlockedSample": {
        "name": "Ye Zhao",
        "role": "Senior Disciple of the Azure Edge Sect",
        "chapters": "Appears in: Chapter One, Chapter Two, Chapter Three"
      },
      "canvasData": {
        "width": 360,
        "height": 420,
        "prefix": "data:image/png;base64,",
        "length": 199494
      }
    },
    "endingsReview": {
      "title": "Ending Review",
      "open": true,
      "cjkCount": 0,
      "textSample": "Ending Review Close Unlocked 1 / 7 endings · Summaries, conditions and this run's pathThis Run's Path1 nodes · Ending: A Clear NameNode 1Chapter Three · end_clear_nameThe token, the covenant, the witness, and the Nightglow Sword lie in a r… · A Clear NameEndin",
      "rows": 7,
      "unlockedRows": 1,
      "timelineNodes": 1,
      "unlockedSample": {
        "title": "A Clear Name",
        "summary": "One-line summary: The token, the covenant, the witness, and the Nightglow Sword are laid out one by ",
        "condition": "Unlock condition: Collect the Sect Master's Token, the Old Covenant, the Witness, and the Nightglow "
      },
      "timelineSample": "Node 1Chapter Three · end_clear_nameThe token, the covenant, the witness, and the Nightglow Sword lie in a r… · A Clear "
    },
    "chapters": {
      "title": "Chapter Select",
      "open": true,
      "cjkCount": 0,
      "textSample": "Chapter Select Close Cleared 3 / 3 chapters · Select a cleared chapter to replay from its openingChapter OneCleared · ReplayReturn to the MountainAzure Edge Sect · The Master Is SlainReplay ChapterChapter TwoCleared · ReplayThe Three-Sect TribunalBlackwater Pa",
      "chapters": 3,
      "unlockedChapters": 3,
      "lockedChapters": 0,
      "unlockedEnabled": true,
      "lockedDisabled": true,
      "chapterStates": [
        {
          "n": "1",
          "locked": false,
          "disabled": false
        },
        {
          "n": "2",
          "locked": false,
          "disabled": false
        },
        {
          "n": "3",
          "locked": false,
          "disabled": false
        }
      ]
    },
    "achievements": {
      "title": "Achievement Wall",
      "open": true,
      "cjkCount": 0,
      "textSample": "Achievement Wall Close Narrative achievements 1 / 3 · First Clear / All Endings / 100% Site CollectionFirst ClearReach any ending in a Story Arcade gameThis game: 1 / 7 endingsUnlockedAll EndingsCollect every ending of any Story Arcade gameThis game: 1 / 7 end",
      "badges": 3,
      "unlockedBadges": 1,
      "badgeIds": [
        "first_clear",
        "all_endings",
        "collection_100"
      ],
      "canvases": [
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 63298
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51678
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51398
        }
      ]
    }
  },
  "live_switch": {
    "enTitle": "Character Gallery",
    "zhTitle": "角色图鉴",
    "zhOpen": true,
    "backEnTitle": "Character Gallery",
    "backEnOpen": true,
    "lang": "en"
  },
  "after_reload": {
    "lang": {
      "language": "en",
      "stored": "en",
      "initial": "en",
      "supported": [
        "zh",
        "en"
      ],
      "htmlLang": "en",
      "title": "SECT OF BLADES",
      "hasPack": true
    },
    "htmlLang": "en",
    "titleH": "SECT OF BLADES",
    "storedChars": "[\"ye\"]",
    "storedChapters": "[1,2,3]",
    "storedTimeline": "{\"nodes\":[\"end_clear_name\"],\"endingId\":\"clear_name\"}",
    "unlockedCharacters": 1,
    "canvases": 5,
    "clearedChapters": 3,
    "timelineCount": 1
  },
  "audit": {
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "resources": [
      "http://localhost:8138/sect-of-blades/static/play68.js",
      "http://localhost:8138/sect-of-blades/static/play68bar.js",
      "http://localhost:8138/sect-of-blades/js/game.js",
      "http://localhost:8138/sect-of-blades/js/data.js",
      "http://localhost:8138/sect-of-blades/js/lang-en.js",
      "http://localhost:8138/sect-of-blades/js/i18n.js",
      "http://localhost:8138/sect-of-blades/js/engine.js",
      "http://localhost:8138/sect-of-blades/js/art.js",
      "http://localhost:8138/sect-of-blades/js/audio.js",
      "http://localhost:8138/sect-of-blades/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "origin": "http://localhost:8138",
    "booterr": []
  },
  "console": "",
  "errors_cmd": ""
}
```

## 3. 控制台与外网审计完整输出

```json
{
  "language_switch_session": {
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "resources": [
      "http://localhost:8138/sect-of-blades/static/play68.js",
      "http://localhost:8138/sect-of-blades/static/play68bar.js",
      "http://localhost:8138/sect-of-blades/js/game.js",
      "http://localhost:8138/sect-of-blades/js/data.js",
      "http://localhost:8138/sect-of-blades/js/lang-en.js",
      "http://localhost:8138/sect-of-blades/js/i18n.js",
      "http://localhost:8138/sect-of-blades/js/engine.js",
      "http://localhost:8138/sect-of-blades/js/art.js",
      "http://localhost:8138/sect-of-blades/js/audio.js",
      "http://localhost:8138/sect-of-blades/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "origin": "http://localhost:8138",
    "booterr": []
  },
  "language_switch_console": "",
  "language_switch_errors": "",
  "autotest_round1": {
    "test": {
      "pass": 49,
      "fail": 0,
      "total": 49,
      "done": true
    },
    "booterr": [],
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "origin": "http://localhost:8138",
    "resources": [
      "http://localhost:8138/sect-of-blades/static/play68.js",
      "http://localhost:8138/sect-of-blades/static/play68bar.js",
      "http://localhost:8138/sect-of-blades/js/game.js",
      "http://localhost:8138/sect-of-blades/js/data.js",
      "http://localhost:8138/sect-of-blades/js/lang-en.js",
      "http://localhost:8138/sect-of-blades/js/i18n.js",
      "http://localhost:8138/sect-of-blades/js/engine.js",
      "http://localhost:8138/sect-of-blades/js/art.js",
      "http://localhost:8138/sect-of-blades/js/audio.js",
      "http://localhost:8138/sect-of-blades/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "browser_console": "",
    "browser_errors": ""
  }
}
```

- 全部资源均来自本地 `http://localhost:8138/sect-of-blades/`，无外链。
- `__NET` fetch/xhr/websocket/beacon=0、external=0；浏览器 console 与 page errors 为空；`__BOOTERR=[]`。
## 4. 终检复跑 autotest 完整输出（全部增强完成后第二轮）

终检阶段重新清空 localStorage 并独立会话运行 `?autotest=1` 的完整输出：

```json
{
  "test": {
    "pass": 49,
    "fail": 0,
    "total": 49,
    "results": [
      {
        "id": "01-boot",
        "ok": true,
        "name": "启动零报错"
      },
      {
        "id": "02-finite",
        "ok": true,
        "name": "推进 120 帧后关键数值有限"
      },
      {
        "id": "03-core-math",
        "ok": true,
        "name": "核心机制数学：条件判断、效果叠加与变量钳制"
      },
      {
        "id": "04-score-progress",
        "ok": true,
        "name": "完成度计分：收集结局提高得分，进度保持 0-100 整数"
      },
      {
        "id": "05-failure",
        "ok": true,
        "name": "失败路径可达：坏结局节点进入 ending 状态"
      },
      {
        "id": "06-win",
        "ok": true,
        "name": "通关路径可达：好/真结局节点完成结局并上报"
      },
      {
        "id": "07-report-sequence",
        "ok": true,
        "name": "上报帧序 ready → progress → event/gameOver → complete"
      },
      {
        "id": "08-best-storage",
        "ok": true,
        "name": "best 纪录局部读写并恢复原值"
      },
      {
        "id": "09-input-simulation",
        "ok": true,
        "name": "输入模拟生效：空格跳字 + 数字键选择改变节点与变量"
      },
      {
        "id": "10-branch-coverage",
        "ok": true,
        "name": "分支覆盖：全部结局可达 + 零死路 + 零孤立节点 + 无假分支"
      },
      {
        "id": "11-branch-ratio",
        "ok": true,
        "name": "分支节点占比 ≥35%"
      },
      {
        "id": "12-branch-count",
        "ok": true,
        "name": "分支节点数 ≥ 40"
      },
      {
        "id": "13-chapter-count",
        "ok": true,
        "name": "章节数 ≥ 3"
      },
      {
        "id": "14-ending-count",
        "ok": true,
        "name": "结局数 ≥ 6"
      },
      {
        "id": "15-hidden-vars",
        "ok": true,
        "name": "隐藏变量影响分支 ≥ 3"
      },
      {
        "id": "16-graph-structure",
        "ok": true,
        "name": "节点图无环且最长路径可达结局"
      },
      {
        "id": "17-graph-snapshot",
        "ok": true,
        "name": "G.graph() 返回只读节点图快照且统计一致"
      },
      {
        "id": "18-save-slots",
        "ok": true,
        "name": "≥3 个手动存档位：保存后变动再读取可精确还原"
      },
      {
        "id": "19-autosave",
        "ok": true,
        "name": "自动存档随节点推进写入 localStorage"
      },
      {
        "id": "20-rollback",
        "ok": true,
        "name": "回溯到已读节点恢复状态且不覆盖任何存档"
      },
      {
        "id": "21-ending-collect-persistence",
        "ok": true,
        "name": "结局图鉴持久化：点亮→清空→再次通关恢复"
      },
      {
        "id": "22-typing-fastforward",
        "ok": true,
        "name": "打字机可跳过，已读快进开关可切换"
      },
      {
        "id": "23-audio-state",
        "ok": true,
        "name": "默认静音且 BGM 状态可切换"
      },
      {
        "id": "24-touch-dom-choice",
        "ok": true,
        "name": "触屏/键鼠双端绑定存在，DOM 点击选项可推进"
      },
      {
        "id": "25-full-playthrough",
        "ok": true,
        "name": "整局自动快进到结局无异常无 NaN"
      },
      {
        "id": "26-restart-reset",
        "ok": true,
        "name": "重新开始后节点、变量、历史复位"
      },
      {
        "id": "27-zero-external-network",
        "ok": true,
        "name": "零外网请求审计通过"
      },
      {
        "id": "28-utf8-chinese",
        "ok": true,
        "name": "UTF-8 中文文案正常渲染无替换字符"
      },
      {
        "id": "29-day-monotonic",
        "ok": true,
        "name": "按天推进（若适用）：日期覆盖且沿节点边单调不倒退"
      },
      {
        "id": "30-no-fake-branch",
        "ok": true,
        "name": "同章节选择必有可感知后果：选项目标与目标文本均不重复"
      },
      {
        "id": "31-daily-seed-two-dates",
        "ok": true,
        "name": "每日挑战种子：UTC 日期纯函数确定、双日期不同、非法日期拒绝"
      },
      {
        "id": "32-daily-start-ui",
        "ok": true,
        "name": "每日挑战开局变体生效并在界面明示"
      },
      {
        "id": "33-branch-graph-page",
        "ok": true,
        "name": "分支图谱：节点图渲染、未解锁置灰、已解锁节点点击回跳"
      },
      {
        "id": "34-author-notes-page",
        "ok": true,
        "name": "作者手记页：创作说明渲染且可开关"
      },
      {
        "id": "35-share-card",
        "ok": true,
        "name": "结局分享卡片：Canvas 渲染图鉴统计并支持下载"
      },
      {
        "id": "36-story-achievements-protocol",
        "ok": true,
        "name": "叙事成就上报：首通 / 全结局 / 收集率 100% 走站点事件协议"
      },
      {
        "id": "37-i18n-pack-completeness",
        "ok": true,
        "name": "英文语言包完整：全部节点/选项/结局/章节/UI 数据有非空 en 且 ≠ zh、无中文残留"
      },
      {
        "id": "38-i18n-ui-switch-en",
        "ok": true,
        "name": "切换 English：标题/界面/剧情/选项即时切换，en 文本非空且无中文残留"
      },
      {
        "id": "39-i18n-switch-back-lossless",
        "ok": true,
        "name": "English ↔ 中文无损切回：节点状态、历史与中文文案完整恢复"
      },
      {
        "id": "40-i18n-preference-persistence",
        "ok": true,
        "name": "语言偏好持久化：写入该款前缀 localStorage，重新读取优先"
      },
      {
        "id": "41-i18n-save-compat",
        "ok": true,
        "name": "中文存档兼容：切 English 后可读取继续，历史文案快照迁移为当前语言"
      },
      {
        "id": "42-ending-compare-table",
        "ok": true,
        "name": "结局对照表：全部结局中英文名称与达成条件对照，面板可达"
      },
      {
        "id": "43-share-card-bilingual",
        "ok": true,
        "name": "结局分享卡片：按当前语言双语渲染，zh/en 出图不同且可下载"
      },
      {
        "id": "44-i18n-title-pause-controls",
        "ok": true,
        "name": "标题画面与暂停菜单：中文/English 控件可点击切换，面板与状态不丢失"
      },
      {
        "id": "45-character-gallery",
        "ok": true,
        "name": "角色图鉴：Canvas 立绘卡、简介/出场章节、随剧情解锁并持久化"
      },
      {
        "id": "46-ending-review",
        "ok": true,
        "name": "多结局对比回顾：已解锁摘要/达成条件 + 本局节点时间线回顾与持久化"
      },
      {
        "id": "47-chapter-select",
        "ok": true,
        "name": "章节直达：未解锁置灰禁用，已通关章节从标题直接重进并持久化"
      },
      {
        "id": "48-achievement-wall",
        "ok": true,
        "name": "成就墙：首通/全结局/收集率三类徽章 Canvas 展示与状态联动"
      },
      {
        "id": "49-enhance-bilingual",
        "ok": true,
        "name": "新增页面双语即时切换：角色图鉴/结局回顾/章节直达/成就墙与标题入口"
      }
    ],
    "done": true
  },
  "booterr": [],
  "net": {
    "fetch": 0,
    "xhr": 0,
    "websocket": 0,
    "beacon": 0,
    "external": 0,
    "requests": []
  },
  "origin": "http://localhost:8138",
  "resources": [
    "http://localhost:8138/sect-of-blades/static/play68.js",
    "http://localhost:8138/sect-of-blades/static/play68bar.js",
    "http://localhost:8138/sect-of-blades/js/game.js",
    "http://localhost:8138/sect-of-blades/js/data.js",
    "http://localhost:8138/sect-of-blades/js/lang-en.js",
    "http://localhost:8138/sect-of-blades/js/i18n.js",
    "http://localhost:8138/sect-of-blades/js/engine.js",
    "http://localhost:8138/sect-of-blades/js/art.js",
    "http://localhost:8138/sect-of-blades/js/audio.js",
    "http://localhost:8138/sect-of-blades/js/autotest.js"
  ],
  "externalResources": [],
  "charset": "UTF-8",
  "console": "",
  "errors_cmd": ""
}
```

## 5. 终检复跑控制台与外网审计完整输出

```json
{
  "autotest_round2": {
    "test": {
      "pass": 49,
      "fail": 0,
      "total": 49,
      "done": true
    },
    "booterr": [],
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "origin": "http://localhost:8138",
    "resources": [
      "http://localhost:8138/sect-of-blades/static/play68.js",
      "http://localhost:8138/sect-of-blades/static/play68bar.js",
      "http://localhost:8138/sect-of-blades/js/game.js",
      "http://localhost:8138/sect-of-blades/js/data.js",
      "http://localhost:8138/sect-of-blades/js/lang-en.js",
      "http://localhost:8138/sect-of-blades/js/i18n.js",
      "http://localhost:8138/sect-of-blades/js/engine.js",
      "http://localhost:8138/sect-of-blades/js/art.js",
      "http://localhost:8138/sect-of-blades/js/audio.js",
      "http://localhost:8138/sect-of-blades/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "browser_console": "",
    "browser_errors": ""
  }
}
```

- 第二轮结果：`pass=49 / total=49 / fail=0 / done=true`；`__NET.external=0`；外网资源 0；控制台与 page errors 为空；`__BOOTERR=[]`。

<!-- END COMPLETE ENHANCE EXCERPT: sect-of-blades -->

### 4.8 day-loop · The Nth Day 同一天的第 N 次轮回

<!-- BEGIN COMPLETE ENHANCE EXCERPT: day-loop -->

# day-loop · v1.3 三项增强交付证据（The Nth Day 同一天的第 N 次轮回）

- 交付目录：`packages/games/day-loop/`
- 采集日期：2026-12-22（UTC）
- 交付状态：**EVIDENCE COMPLETE** — 角色图鉴 / 多结局对比回顾 / 章节直达（全系列）+ 成就墙（共用引擎，旗舰完整展示）已完成；三项增强后即时 autotest 完整输出、控制台与外网审计、双语切换实测记录齐备。

## 0. 增强交付摘要

| 项目 | 结果 |
|---|---|
| 三项增强后即时 autotest | 49/49，fail=0，done=True（完整输出见 §1） |
| 角色图鉴 | 角色卡 3 位，Canvas 立绘卡 3 张，setup 后解锁 1 位；持久化 `${prefix}chars` |
| 多结局对比回顾 | 7 个结局卡片，本局时间线 1 节点；持久化 `${prefix}timeline` |
| 章节直达 | 章节 3 个，已通关 3 个（可重进），未解锁 0 个（置灰禁用）；持久化 `${prefix}chapters` |
| 成就墙 | Canvas 徽章 3 枚（first_clear, all_endings, collection_100），已解锁 1 枚 |
| 双语实测 | zh 页面标题 `角色图鉴` / `多结局对比回顾` / `章节直达` / `成就墙`；en 页面 CJK 残留 = 0/0/0/0；面板打开时即时切换 en→zh→en 通过；刷新后语言 `en` |
| 控制台/外网审计 | language-switch session：external=0，externalResources=0，__BOOTERR=[]，console=0，errors=0；autotest session：0 / 0 |

## 1. 三项增强完成后即时运行 autotest 完整输出

采集方式：独立 Chromium 会话先清空 localStorage，再打开 `http://localhost:8138/day-loop/?autotest=1`，轮询 `window.__TEST.done === true` 后读取完整 `window.__TEST`、`__BOOTERR`、`__NET`、性能资源列表、`document.characterSet`、浏览器 console 与 page errors。

```json
{
  "test": {
    "pass": 49,
    "fail": 0,
    "total": 49,
    "results": [
      {
        "id": "01-boot",
        "ok": true,
        "name": "启动零报错"
      },
      {
        "id": "02-finite",
        "ok": true,
        "name": "推进 120 帧后关键数值有限"
      },
      {
        "id": "03-core-math",
        "ok": true,
        "name": "核心机制数学：条件判断、效果叠加与变量钳制"
      },
      {
        "id": "04-score-progress",
        "ok": true,
        "name": "完成度计分：收集结局提高得分，进度保持 0-100 整数"
      },
      {
        "id": "05-failure",
        "ok": true,
        "name": "失败路径可达：坏结局节点进入 ending 状态"
      },
      {
        "id": "06-win",
        "ok": true,
        "name": "通关路径可达：好/真结局节点完成结局并上报"
      },
      {
        "id": "07-report-sequence",
        "ok": true,
        "name": "上报帧序 ready → progress → event/gameOver → complete"
      },
      {
        "id": "08-best-storage",
        "ok": true,
        "name": "best 纪录局部读写并恢复原值"
      },
      {
        "id": "09-input-simulation",
        "ok": true,
        "name": "输入模拟生效：空格跳字 + 数字键选择改变节点与变量"
      },
      {
        "id": "10-branch-coverage",
        "ok": true,
        "name": "分支覆盖：全部结局可达 + 零死路 + 零孤立节点 + 无假分支"
      },
      {
        "id": "11-branch-ratio",
        "ok": true,
        "name": "分支节点占比 ≥35%"
      },
      {
        "id": "12-branch-count",
        "ok": true,
        "name": "分支节点数 ≥ 40"
      },
      {
        "id": "13-chapter-count",
        "ok": true,
        "name": "章节数 ≥ 3"
      },
      {
        "id": "14-ending-count",
        "ok": true,
        "name": "结局数 ≥ 6"
      },
      {
        "id": "15-hidden-vars",
        "ok": true,
        "name": "隐藏变量影响分支 ≥ 3"
      },
      {
        "id": "16-graph-structure",
        "ok": true,
        "name": "节点图无环且最长路径可达结局"
      },
      {
        "id": "17-graph-snapshot",
        "ok": true,
        "name": "G.graph() 返回只读节点图快照且统计一致"
      },
      {
        "id": "18-save-slots",
        "ok": true,
        "name": "≥3 个手动存档位：保存后变动再读取可精确还原"
      },
      {
        "id": "19-autosave",
        "ok": true,
        "name": "自动存档随节点推进写入 localStorage"
      },
      {
        "id": "20-rollback",
        "ok": true,
        "name": "回溯到已读节点恢复状态且不覆盖任何存档"
      },
      {
        "id": "21-ending-collect-persistence",
        "ok": true,
        "name": "结局图鉴持久化：点亮→清空→再次通关恢复"
      },
      {
        "id": "22-typing-fastforward",
        "ok": true,
        "name": "打字机可跳过，已读快进开关可切换"
      },
      {
        "id": "23-audio-state",
        "ok": true,
        "name": "默认静音且 BGM 状态可切换"
      },
      {
        "id": "24-touch-dom-choice",
        "ok": true,
        "name": "触屏/键鼠双端绑定存在，DOM 点击选项可推进"
      },
      {
        "id": "25-full-playthrough",
        "ok": true,
        "name": "整局自动快进到结局无异常无 NaN"
      },
      {
        "id": "26-restart-reset",
        "ok": true,
        "name": "重新开始后节点、变量、历史复位"
      },
      {
        "id": "27-zero-external-network",
        "ok": true,
        "name": "零外网请求审计通过"
      },
      {
        "id": "28-utf8-chinese",
        "ok": true,
        "name": "UTF-8 中文文案正常渲染无替换字符"
      },
      {
        "id": "29-day-monotonic",
        "ok": true,
        "name": "按天推进（若适用）：日期覆盖且沿节点边单调不倒退"
      },
      {
        "id": "30-no-fake-branch",
        "ok": true,
        "name": "同章节选择必有可感知后果：选项目标与目标文本均不重复"
      },
      {
        "id": "31-daily-seed-two-dates",
        "ok": true,
        "name": "每日挑战种子：UTC 日期纯函数确定、双日期不同、非法日期拒绝"
      },
      {
        "id": "32-daily-start-ui",
        "ok": true,
        "name": "每日挑战开局变体生效并在界面明示"
      },
      {
        "id": "33-branch-graph-page",
        "ok": true,
        "name": "分支图谱：节点图渲染、未解锁置灰、已解锁节点点击回跳"
      },
      {
        "id": "34-author-notes-page",
        "ok": true,
        "name": "作者手记页：创作说明渲染且可开关"
      },
      {
        "id": "35-share-card",
        "ok": true,
        "name": "结局分享卡片：Canvas 渲染图鉴统计并支持下载"
      },
      {
        "id": "36-story-achievements-protocol",
        "ok": true,
        "name": "叙事成就上报：首通 / 全结局 / 收集率 100% 走站点事件协议"
      },
      {
        "id": "37-i18n-pack-completeness",
        "ok": true,
        "name": "英文语言包完整：全部节点/选项/结局/章节/UI 数据有非空 en 且 ≠ zh、无中文残留"
      },
      {
        "id": "38-i18n-ui-switch-en",
        "ok": true,
        "name": "切换 English：标题/界面/剧情/选项即时切换，en 文本非空且无中文残留"
      },
      {
        "id": "39-i18n-switch-back-lossless",
        "ok": true,
        "name": "English ↔ 中文无损切回：节点状态、历史与中文文案完整恢复"
      },
      {
        "id": "40-i18n-preference-persistence",
        "ok": true,
        "name": "语言偏好持久化：写入该款前缀 localStorage，重新读取优先"
      },
      {
        "id": "41-i18n-save-compat",
        "ok": true,
        "name": "中文存档兼容：切 English 后可读取继续，历史文案快照迁移为当前语言"
      },
      {
        "id": "42-ending-compare-table",
        "ok": true,
        "name": "结局对照表：全部结局中英文名称与达成条件对照，面板可达"
      },
      {
        "id": "43-share-card-bilingual",
        "ok": true,
        "name": "结局分享卡片：按当前语言双语渲染，zh/en 出图不同且可下载"
      },
      {
        "id": "44-i18n-title-pause-controls",
        "ok": true,
        "name": "标题画面与暂停菜单：中文/English 控件可点击切换，面板与状态不丢失"
      },
      {
        "id": "45-character-gallery",
        "ok": true,
        "name": "角色图鉴：Canvas 立绘卡、简介/出场章节、随剧情解锁并持久化"
      },
      {
        "id": "46-ending-review",
        "ok": true,
        "name": "多结局对比回顾：已解锁摘要/达成条件 + 本局节点时间线回顾与持久化"
      },
      {
        "id": "47-chapter-select",
        "ok": true,
        "name": "章节直达：未解锁置灰禁用，已通关章节从标题直接重进并持久化"
      },
      {
        "id": "48-achievement-wall",
        "ok": true,
        "name": "成就墙：首通/全结局/收集率三类徽章 Canvas 展示与状态联动"
      },
      {
        "id": "49-enhance-bilingual",
        "ok": true,
        "name": "新增页面双语即时切换：角色图鉴/结局回顾/章节直达/成就墙与标题入口"
      }
    ],
    "done": true
  },
  "booterr": [],
  "net": {
    "fetch": 0,
    "xhr": 0,
    "websocket": 0,
    "beacon": 0,
    "external": 0,
    "requests": []
  },
  "origin": "http://localhost:8138",
  "resources": [
    "http://localhost:8138/day-loop/static/play68.js",
    "http://localhost:8138/day-loop/static/play68bar.js",
    "http://localhost:8138/day-loop/js/game.js",
    "http://localhost:8138/day-loop/js/data.js",
    "http://localhost:8138/day-loop/js/lang-en.js",
    "http://localhost:8138/day-loop/js/i18n.js",
    "http://localhost:8138/day-loop/js/engine.js",
    "http://localhost:8138/day-loop/js/art.js",
    "http://localhost:8138/day-loop/js/audio.js",
    "http://localhost:8138/day-loop/js/autotest.js"
  ],
  "externalResources": [],
  "charset": "UTF-8",
  "console": "",
  "errors_cmd": ""
}
```

## 2. 双语切换实测记录

实测流程：清空 localStorage → 推进解锁角色（进入角色节点）、通关前置章节（进入末章节点）、抵达结局并生成本局路径 → 标题画面按钮打开角色图鉴/结局回顾/章节直达/成就墙（中文）→ 点击标题 `English` → 逐页检查英文页面、无中文残留与 Canvas 数据 → 打开角色图鉴面板时即时切换 en→zh→en → 刷新验证语言与三类进度持久化 → 采集外网/控制台审计。

```json
{
  "game": "day-loop",
  "url": "http://localhost:8138/day-loop/",
  "prefix": "lop.",
  "initial": {
    "lang": "zh",
    "titleH": "同一天的第 N 次轮回",
    "newTitleButtons": [
      "角色图鉴",
      "结局回顾",
      "章节直达",
      "成就墙"
    ],
    "storageKeys": {
      "lang": null,
      "chars": null,
      "chapters": null,
      "timeline": null
    }
  },
  "setup": {
    "charUnlocked": "[\"cheng\"]",
    "chapters": "[1,2,3]",
    "timeline": "{\"nodes\":[\"end_broken_loop\"],\"endingId\":\"broken_loop\"}",
    "charInfo": {
      "total": 3,
      "unlocked": 1,
      "rows": [
        {
          "key": "cheng",
          "unlocked": true,
          "name": "程野",
          "role": "被困在同一天的普通上班族",
          "chapters": [
            1,
            2,
            3
          ],
          "chapterLabels": [
            "第一章",
            "第二章",
            "第三章"
          ]
        },
        {
          "key": "xia",
          "unlocked": false,
          "name": "",
          "role": "",
          "chapters": [
            1,
            2,
            3
          ],
          "chapterLabels": [
            "第一章",
            "第二章",
            "第三章"
          ]
        },
        {
          "key": "luo",
          "unlocked": false,
          "name": "",
          "role": "",
          "chapters": [
            2
          ],
          "chapterLabels": [
            "第二章"
          ]
        }
      ],
      "canvasCount": 0
    },
    "chapterInfo": {
      "total": 3,
      "cleared": 3,
      "chapters": [
        {
          "n": 1,
          "kicker": "第一章",
          "title": "第七次七点",
          "sub": "同一杯豆浆 · 同一声刹车",
          "unlocked": true,
          "entry": "c1_intro"
        },
        {
          "n": 2,
          "kicker": "第二章",
          "title": "14:20 的裂缝",
          "sub": "储物柜 · 钟楼锚点",
          "unlocked": true,
          "entry": "c2_intro"
        },
        {
          "n": 3,
          "kicker": "第三章",
          "title": "21:47",
          "sub": "钟楼之上 · 今天的答案",
          "unlocked": true,
          "entry": "c3_intro"
        }
      ]
    },
    "reviewInfo": {
      "rows": [
        {
          "index": 1,
          "id": "broken_loop",
          "rank": "true",
          "unlocked": true,
          "title": "第零次清晨",
          "summary": "笔记、真相、钥匙与钟楼锚点同时归位，21:47 的钟声第一次没有把时间拨回 7:00。第二天早晨，你在自己的床上自然醒来，手机里没有那条警告，窗外也没有那只等你的橘猫。",
          "condition": "集齐循环笔记、事故真相、储物柜钥匙与钟楼锚点，选择带所有人离开事故点或销毁钟楼核心。"
        },
        {
          "index": 2,
          "id": "stop_disaster",
          "rank": "good",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "掌握事故真相与钟楼锚点，选择打破循环或销毁核心。"
        },
        {
          "index": 3,
          "id": "shared_dawn",
          "rank": "good",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "掌握钟楼锚点并取得夏栀信任 2，选择留在循环里陪她。"
        },
        {
          "index": 4,
          "id": "one_more_day",
          "rank": "normal",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "只掌握锚点或部分信任时，选择打破循环或陪伴。"
        },
        {
          "index": 5,
          "id": "become_anchor",
          "rank": "normal",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "拥有循环笔记与钟楼锚点，选择把锚点交出去、自己留下。"
        },
        {
          "index": 6,
          "id": "lost_self",
          "rank": "bad",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "在证据不足时销毁钟楼核心、留下锚点，或放弃抵抗等待第 100 次。"
        },
        {
          "index": 7,
          "id": "loop_forever",
          "rank": "bad",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "缺少锚点或真相时，选择打破循环、陪伴或放弃抵抗。"
        }
      ],
      "timeline": [
        "end_broken_loop"
      ],
      "timelineCount": 1,
      "endingId": "broken_loop"
    },
    "achievementInfo": {
      "overall": {
        "collected": 1,
        "total": 80,
        "rate": 1
      },
      "localCollected": 1,
      "totalEndings": 7,
      "badges": [
        {
          "id": "first_clear",
          "unlocked": true,
          "progress": 1,
          "target": 1,
          "titleKey": "achFirstTitle",
          "descKey": "achFirstDesc",
          "title": "首通",
          "desc": "在任意叙事游戏中抵达一个结局"
        },
        {
          "id": "all_endings",
          "unlocked": false,
          "progress": 1,
          "target": 7,
          "titleKey": "achAllTitle",
          "descKey": "achAllDesc",
          "title": "全结局",
          "desc": "收集任意一款叙事游戏的全部结局"
        },
        {
          "id": "collection_100",
          "unlocked": false,
          "progress": 1,
          "target": 80,
          "titleKey": "achCollectionTitle",
          "descKey": "achCollectionDesc",
          "title": "全站收集率 100%",
          "desc": "全站 10 款叙事游戏结局图鉴全部收集"
        }
      ],
      "canvases": 0
    }
  },
  "panels_zh": {
    "characters": {
      "title": "角色图鉴",
      "open": true,
      "cjkCount": 106,
      "textSample": "角色图鉴 关闭 已解锁 1 / 3 位角色 · 随剧情推进自动解锁并持久化程野被困在同一天的普通上班族出场章节：第一章、第二章、第三章已解锁？？？在剧情中与 TA 相遇后解锁出场章节：？？？未解锁？？？在剧情中与 TA 相遇后解锁出场章节：？？？未解锁",
      "canvases": 3,
      "unlockedCards": 1,
      "lockedCards": 2,
      "unlockedSample": {
        "name": "程野",
        "role": "被困在同一天的普通上班族",
        "chapters": "出场章节：第一章、第二章、第三章"
      },
      "canvasData": {
        "width": 360,
        "height": 420,
        "prefix": "data:image/png;base64,",
        "length": 200290
      }
    },
    "endingsReview": {
      "title": "多结局对比回顾",
      "open": true,
      "cjkCount": 653,
      "textSample": "多结局对比回顾 关闭 已解锁 1 / 7 个结局 · 摘要、达成条件与本局路径回顾本局路径时间线共 1 个节点 · 结局：第零次清晨节点 1第三章 · end_broken_loop21:47 的钟声响起，却第一次没有把时间拨回原点。夏栀和孩子站在安全线外，钟楼顶端… · 第零次清晨结局 01 · 真结局已解锁第零次清晨一句话摘要：笔记、真相、钥匙与钟楼锚点同时归位，21:47 的钟声第一次没有把时间拨回 7:00。第二天早晨，你在自己的床上自然醒来，手机里没有那条警告，窗外也没有那只等你的橘猫。达成条件：集齐循环",
      "rows": 7,
      "unlockedRows": 1,
      "timelineNodes": 1,
      "unlockedSample": {
        "title": "第零次清晨",
        "summary": "一句话摘要：笔记、真相、钥匙与钟楼锚点同时归位，21:47 的钟声第一次没有把时间拨回 7:00。第二天早晨，你在自己的床上自然醒来，手机里没有那条警告，窗外也没有那只等你的橘猫。",
        "condition": "达成条件：集齐循环笔记、事故真相、储物柜钥匙与钟楼锚点，选择带所有人离开事故点或销毁钟楼核心。"
      },
      "timelineSample": "节点 1第三章 · end_broken_loop21:47 的钟声响起，却第一次没有把时间拨回原点。夏栀和孩子站在安全线外，钟楼顶端… · 第零次清晨"
    },
    "chapters": {
      "title": "章节直达",
      "open": true,
      "cjkCount": 98,
      "textSample": "章节直达 关闭 已通关 3 / 3 章 · 点击已通关章节可从该章开头重进第一章已通关 · 可重进第七次七点同一杯豆浆 · 同一声刹车重进本章第二章已通关 · 可重进14:20 的裂缝储物柜 · 钟楼锚点重进本章第三章已通关 · 可重进21:47钟楼之上 · 今天的答案重进本章",
      "chapters": 3,
      "unlockedChapters": 3,
      "lockedChapters": 0,
      "unlockedEnabled": true,
      "lockedDisabled": true,
      "chapterStates": [
        {
          "n": "1",
          "locked": false,
          "disabled": false
        },
        {
          "n": "2",
          "locked": false,
          "disabled": false
        },
        {
          "n": "3",
          "locked": false,
          "disabled": false
        }
      ]
    },
    "achievements": {
      "title": "成就墙",
      "open": true,
      "cjkCount": 94,
      "textSample": "成就墙 关闭 叙事成就 1 / 3 · 首通 / 全结局 / 全站收集率 100%首通在任意叙事游戏中抵达一个结局本作结局 1 / 7已解锁全结局收集任意一款叙事游戏的全部结局本作结局 1 / 7未解锁全站收集率 100%全站 10 款叙事游戏结局图鉴全部收集全站收集 1 / 80 · 1%未解锁",
      "badges": 3,
      "unlockedBadges": 1,
      "badgeIds": [
        "first_clear",
        "all_endings",
        "collection_100"
      ],
      "canvases": [
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 63298
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51678
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51398
        }
      ]
    }
  },
  "title_after_en_click": {
    "lang": {
      "language": "en",
      "stored": "en",
      "initial": "en",
      "supported": [
        "zh",
        "en"
      ],
      "htmlLang": "en",
      "title": "THE NTH DAY",
      "hasPack": true
    },
    "htmlLang": "en",
    "titleH": "THE NTH DAY",
    "newTitleButtons": [
      "Character Gallery",
      "Ending Review",
      "Chapter Select",
      "Achievement Wall"
    ],
    "stored": "en"
  },
  "panels_en": {
    "characters": {
      "title": "Character Gallery",
      "open": true,
      "cjkCount": 0,
      "textSample": "Character Gallery Close Unlocked 1 / 3 characters · Unlocked as the story progresses and saved persistentlyCheng YeAn ordinary office worker trapped in the same dayAppears in: Chapter One, Chapter Two, Chapter ThreeUnlocked???Meet this character in the story t",
      "canvases": 3,
      "unlockedCards": 1,
      "lockedCards": 2,
      "unlockedSample": {
        "name": "Cheng Ye",
        "role": "An ordinary office worker trapped in the same day",
        "chapters": "Appears in: Chapter One, Chapter Two, Chapter Three"
      },
      "canvasData": {
        "width": 360,
        "height": 420,
        "prefix": "data:image/png;base64,",
        "length": 200290
      }
    },
    "endingsReview": {
      "title": "Ending Review",
      "open": true,
      "cjkCount": 0,
      "textSample": "Ending Review Close Unlocked 1 / 7 endings · Summaries, conditions and this run's pathThis Run's Path1 nodes · Ending: The Zeroth MorningNode 1Chapter Three · end_broken_loopAt 21:47 the bell sounds, yet for the first time it does not turn time b… · The Zeroth",
      "rows": 7,
      "unlockedRows": 1,
      "timelineNodes": 1,
      "unlockedSample": {
        "title": "The Zeroth Morning",
        "summary": "One-line summary: The notes, the truth, the key, and the clock tower anchor all fall into place at o",
        "condition": "Unlock condition: Gather the loop notes, the truth of the accident, the locker key, and the clock to"
      },
      "timelineSample": "Node 1Chapter Three · end_broken_loopAt 21:47 the bell sounds, yet for the first time it does not turn time b… · The Zer"
    },
    "chapters": {
      "title": "Chapter Select",
      "open": true,
      "cjkCount": 0,
      "textSample": "Chapter Select Close Cleared 3 / 3 chapters · Select a cleared chapter to replay from its openingChapter OneCleared · ReplayThe Seventh 7:00The Same Cup of Soy Milk · The Same Sound of BrakesReplay ChapterChapter TwoCleared · ReplayThe Crack at 14:20The Locker",
      "chapters": 3,
      "unlockedChapters": 3,
      "lockedChapters": 0,
      "unlockedEnabled": true,
      "lockedDisabled": true,
      "chapterStates": [
        {
          "n": "1",
          "locked": false,
          "disabled": false
        },
        {
          "n": "2",
          "locked": false,
          "disabled": false
        },
        {
          "n": "3",
          "locked": false,
          "disabled": false
        }
      ]
    },
    "achievements": {
      "title": "Achievement Wall",
      "open": true,
      "cjkCount": 0,
      "textSample": "Achievement Wall Close Narrative achievements 1 / 3 · First Clear / All Endings / 100% Site CollectionFirst ClearReach any ending in a Story Arcade gameThis game: 1 / 7 endingsUnlockedAll EndingsCollect every ending of any Story Arcade gameThis game: 1 / 7 end",
      "badges": 3,
      "unlockedBadges": 1,
      "badgeIds": [
        "first_clear",
        "all_endings",
        "collection_100"
      ],
      "canvases": [
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 63298
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51678
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51398
        }
      ]
    }
  },
  "live_switch": {
    "enTitle": "Character Gallery",
    "zhTitle": "角色图鉴",
    "zhOpen": true,
    "backEnTitle": "Character Gallery",
    "backEnOpen": true,
    "lang": "en"
  },
  "after_reload": {
    "lang": {
      "language": "en",
      "stored": "en",
      "initial": "en",
      "supported": [
        "zh",
        "en"
      ],
      "htmlLang": "en",
      "title": "THE NTH DAY",
      "hasPack": true
    },
    "htmlLang": "en",
    "titleH": "THE NTH DAY",
    "storedChars": "[\"cheng\"]",
    "storedChapters": "[1,2,3]",
    "storedTimeline": "{\"nodes\":[\"end_broken_loop\"],\"endingId\":\"broken_loop\"}",
    "unlockedCharacters": 1,
    "canvases": 3,
    "clearedChapters": 3,
    "timelineCount": 1
  },
  "audit": {
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "resources": [
      "http://localhost:8138/day-loop/static/play68.js",
      "http://localhost:8138/day-loop/static/play68bar.js",
      "http://localhost:8138/day-loop/js/game.js",
      "http://localhost:8138/day-loop/js/data.js",
      "http://localhost:8138/day-loop/js/lang-en.js",
      "http://localhost:8138/day-loop/js/i18n.js",
      "http://localhost:8138/day-loop/js/engine.js",
      "http://localhost:8138/day-loop/js/art.js",
      "http://localhost:8138/day-loop/js/audio.js",
      "http://localhost:8138/day-loop/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "origin": "http://localhost:8138",
    "booterr": []
  },
  "console": "",
  "errors_cmd": ""
}
```

## 3. 控制台与外网审计完整输出

```json
{
  "language_switch_session": {
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "resources": [
      "http://localhost:8138/day-loop/static/play68.js",
      "http://localhost:8138/day-loop/static/play68bar.js",
      "http://localhost:8138/day-loop/js/game.js",
      "http://localhost:8138/day-loop/js/data.js",
      "http://localhost:8138/day-loop/js/lang-en.js",
      "http://localhost:8138/day-loop/js/i18n.js",
      "http://localhost:8138/day-loop/js/engine.js",
      "http://localhost:8138/day-loop/js/art.js",
      "http://localhost:8138/day-loop/js/audio.js",
      "http://localhost:8138/day-loop/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "origin": "http://localhost:8138",
    "booterr": []
  },
  "language_switch_console": "",
  "language_switch_errors": "",
  "autotest_round1": {
    "test": {
      "pass": 49,
      "fail": 0,
      "total": 49,
      "done": true
    },
    "booterr": [],
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "origin": "http://localhost:8138",
    "resources": [
      "http://localhost:8138/day-loop/static/play68.js",
      "http://localhost:8138/day-loop/static/play68bar.js",
      "http://localhost:8138/day-loop/js/game.js",
      "http://localhost:8138/day-loop/js/data.js",
      "http://localhost:8138/day-loop/js/lang-en.js",
      "http://localhost:8138/day-loop/js/i18n.js",
      "http://localhost:8138/day-loop/js/engine.js",
      "http://localhost:8138/day-loop/js/art.js",
      "http://localhost:8138/day-loop/js/audio.js",
      "http://localhost:8138/day-loop/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "browser_console": "",
    "browser_errors": ""
  }
}
```

- 全部资源均来自本地 `http://localhost:8138/day-loop/`，无外链。
- `__NET` fetch/xhr/websocket/beacon=0、external=0；浏览器 console 与 page errors 为空；`__BOOTERR=[]`。
## 4. 终检复跑 autotest 完整输出（全部增强完成后第二轮）

终检阶段重新清空 localStorage 并独立会话运行 `?autotest=1` 的完整输出：

```json
{
  "test": {
    "pass": 49,
    "fail": 0,
    "total": 49,
    "results": [
      {
        "id": "01-boot",
        "ok": true,
        "name": "启动零报错"
      },
      {
        "id": "02-finite",
        "ok": true,
        "name": "推进 120 帧后关键数值有限"
      },
      {
        "id": "03-core-math",
        "ok": true,
        "name": "核心机制数学：条件判断、效果叠加与变量钳制"
      },
      {
        "id": "04-score-progress",
        "ok": true,
        "name": "完成度计分：收集结局提高得分，进度保持 0-100 整数"
      },
      {
        "id": "05-failure",
        "ok": true,
        "name": "失败路径可达：坏结局节点进入 ending 状态"
      },
      {
        "id": "06-win",
        "ok": true,
        "name": "通关路径可达：好/真结局节点完成结局并上报"
      },
      {
        "id": "07-report-sequence",
        "ok": true,
        "name": "上报帧序 ready → progress → event/gameOver → complete"
      },
      {
        "id": "08-best-storage",
        "ok": true,
        "name": "best 纪录局部读写并恢复原值"
      },
      {
        "id": "09-input-simulation",
        "ok": true,
        "name": "输入模拟生效：空格跳字 + 数字键选择改变节点与变量"
      },
      {
        "id": "10-branch-coverage",
        "ok": true,
        "name": "分支覆盖：全部结局可达 + 零死路 + 零孤立节点 + 无假分支"
      },
      {
        "id": "11-branch-ratio",
        "ok": true,
        "name": "分支节点占比 ≥35%"
      },
      {
        "id": "12-branch-count",
        "ok": true,
        "name": "分支节点数 ≥ 40"
      },
      {
        "id": "13-chapter-count",
        "ok": true,
        "name": "章节数 ≥ 3"
      },
      {
        "id": "14-ending-count",
        "ok": true,
        "name": "结局数 ≥ 6"
      },
      {
        "id": "15-hidden-vars",
        "ok": true,
        "name": "隐藏变量影响分支 ≥ 3"
      },
      {
        "id": "16-graph-structure",
        "ok": true,
        "name": "节点图无环且最长路径可达结局"
      },
      {
        "id": "17-graph-snapshot",
        "ok": true,
        "name": "G.graph() 返回只读节点图快照且统计一致"
      },
      {
        "id": "18-save-slots",
        "ok": true,
        "name": "≥3 个手动存档位：保存后变动再读取可精确还原"
      },
      {
        "id": "19-autosave",
        "ok": true,
        "name": "自动存档随节点推进写入 localStorage"
      },
      {
        "id": "20-rollback",
        "ok": true,
        "name": "回溯到已读节点恢复状态且不覆盖任何存档"
      },
      {
        "id": "21-ending-collect-persistence",
        "ok": true,
        "name": "结局图鉴持久化：点亮→清空→再次通关恢复"
      },
      {
        "id": "22-typing-fastforward",
        "ok": true,
        "name": "打字机可跳过，已读快进开关可切换"
      },
      {
        "id": "23-audio-state",
        "ok": true,
        "name": "默认静音且 BGM 状态可切换"
      },
      {
        "id": "24-touch-dom-choice",
        "ok": true,
        "name": "触屏/键鼠双端绑定存在，DOM 点击选项可推进"
      },
      {
        "id": "25-full-playthrough",
        "ok": true,
        "name": "整局自动快进到结局无异常无 NaN"
      },
      {
        "id": "26-restart-reset",
        "ok": true,
        "name": "重新开始后节点、变量、历史复位"
      },
      {
        "id": "27-zero-external-network",
        "ok": true,
        "name": "零外网请求审计通过"
      },
      {
        "id": "28-utf8-chinese",
        "ok": true,
        "name": "UTF-8 中文文案正常渲染无替换字符"
      },
      {
        "id": "29-day-monotonic",
        "ok": true,
        "name": "按天推进（若适用）：日期覆盖且沿节点边单调不倒退"
      },
      {
        "id": "30-no-fake-branch",
        "ok": true,
        "name": "同章节选择必有可感知后果：选项目标与目标文本均不重复"
      },
      {
        "id": "31-daily-seed-two-dates",
        "ok": true,
        "name": "每日挑战种子：UTC 日期纯函数确定、双日期不同、非法日期拒绝"
      },
      {
        "id": "32-daily-start-ui",
        "ok": true,
        "name": "每日挑战开局变体生效并在界面明示"
      },
      {
        "id": "33-branch-graph-page",
        "ok": true,
        "name": "分支图谱：节点图渲染、未解锁置灰、已解锁节点点击回跳"
      },
      {
        "id": "34-author-notes-page",
        "ok": true,
        "name": "作者手记页：创作说明渲染且可开关"
      },
      {
        "id": "35-share-card",
        "ok": true,
        "name": "结局分享卡片：Canvas 渲染图鉴统计并支持下载"
      },
      {
        "id": "36-story-achievements-protocol",
        "ok": true,
        "name": "叙事成就上报：首通 / 全结局 / 收集率 100% 走站点事件协议"
      },
      {
        "id": "37-i18n-pack-completeness",
        "ok": true,
        "name": "英文语言包完整：全部节点/选项/结局/章节/UI 数据有非空 en 且 ≠ zh、无中文残留"
      },
      {
        "id": "38-i18n-ui-switch-en",
        "ok": true,
        "name": "切换 English：标题/界面/剧情/选项即时切换，en 文本非空且无中文残留"
      },
      {
        "id": "39-i18n-switch-back-lossless",
        "ok": true,
        "name": "English ↔ 中文无损切回：节点状态、历史与中文文案完整恢复"
      },
      {
        "id": "40-i18n-preference-persistence",
        "ok": true,
        "name": "语言偏好持久化：写入该款前缀 localStorage，重新读取优先"
      },
      {
        "id": "41-i18n-save-compat",
        "ok": true,
        "name": "中文存档兼容：切 English 后可读取继续，历史文案快照迁移为当前语言"
      },
      {
        "id": "42-ending-compare-table",
        "ok": true,
        "name": "结局对照表：全部结局中英文名称与达成条件对照，面板可达"
      },
      {
        "id": "43-share-card-bilingual",
        "ok": true,
        "name": "结局分享卡片：按当前语言双语渲染，zh/en 出图不同且可下载"
      },
      {
        "id": "44-i18n-title-pause-controls",
        "ok": true,
        "name": "标题画面与暂停菜单：中文/English 控件可点击切换，面板与状态不丢失"
      },
      {
        "id": "45-character-gallery",
        "ok": true,
        "name": "角色图鉴：Canvas 立绘卡、简介/出场章节、随剧情解锁并持久化"
      },
      {
        "id": "46-ending-review",
        "ok": true,
        "name": "多结局对比回顾：已解锁摘要/达成条件 + 本局节点时间线回顾与持久化"
      },
      {
        "id": "47-chapter-select",
        "ok": true,
        "name": "章节直达：未解锁置灰禁用，已通关章节从标题直接重进并持久化"
      },
      {
        "id": "48-achievement-wall",
        "ok": true,
        "name": "成就墙：首通/全结局/收集率三类徽章 Canvas 展示与状态联动"
      },
      {
        "id": "49-enhance-bilingual",
        "ok": true,
        "name": "新增页面双语即时切换：角色图鉴/结局回顾/章节直达/成就墙与标题入口"
      }
    ],
    "done": true
  },
  "booterr": [],
  "net": {
    "fetch": 0,
    "xhr": 0,
    "websocket": 0,
    "beacon": 0,
    "external": 0,
    "requests": []
  },
  "origin": "http://localhost:8138",
  "resources": [
    "http://localhost:8138/day-loop/static/play68.js",
    "http://localhost:8138/day-loop/static/play68bar.js",
    "http://localhost:8138/day-loop/js/game.js",
    "http://localhost:8138/day-loop/js/data.js",
    "http://localhost:8138/day-loop/js/lang-en.js",
    "http://localhost:8138/day-loop/js/i18n.js",
    "http://localhost:8138/day-loop/js/engine.js",
    "http://localhost:8138/day-loop/js/art.js",
    "http://localhost:8138/day-loop/js/audio.js",
    "http://localhost:8138/day-loop/js/autotest.js"
  ],
  "externalResources": [],
  "charset": "UTF-8",
  "console": "",
  "errors_cmd": ""
}
```

## 5. 终检复跑控制台与外网审计完整输出

```json
{
  "autotest_round2": {
    "test": {
      "pass": 49,
      "fail": 0,
      "total": 49,
      "done": true
    },
    "booterr": [],
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "origin": "http://localhost:8138",
    "resources": [
      "http://localhost:8138/day-loop/static/play68.js",
      "http://localhost:8138/day-loop/static/play68bar.js",
      "http://localhost:8138/day-loop/js/game.js",
      "http://localhost:8138/day-loop/js/data.js",
      "http://localhost:8138/day-loop/js/lang-en.js",
      "http://localhost:8138/day-loop/js/i18n.js",
      "http://localhost:8138/day-loop/js/engine.js",
      "http://localhost:8138/day-loop/js/art.js",
      "http://localhost:8138/day-loop/js/audio.js",
      "http://localhost:8138/day-loop/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "browser_console": "",
    "browser_errors": ""
  }
}
```

- 第二轮结果：`pass=49 / total=49 / fail=0 / done=true`；`__NET.external=0`；外网资源 0；控制台与 page errors 为空；`__BOOTERR=[]`。

<!-- END COMPLETE ENHANCE EXCERPT: day-loop -->

### 4.9 last-bus · The Last Bus 末班车

<!-- BEGIN COMPLETE ENHANCE EXCERPT: last-bus -->

# last-bus · v1.3 三项增强交付证据（The Last Bus 末班车）

- 交付目录：`packages/games/last-bus/`
- 采集日期：2026-12-22（UTC）
- 交付状态：**EVIDENCE COMPLETE** — 角色图鉴 / 多结局对比回顾 / 章节直达（全系列）+ 成就墙（共用引擎，旗舰完整展示）已完成；三项增强后即时 autotest 完整输出、控制台与外网审计、双语切换实测记录齐备。

## 0. 增强交付摘要

| 项目 | 结果 |
|---|---|
| 三项增强后即时 autotest | 49/49，fail=0，done=True（完整输出见 §1） |
| 角色图鉴 | 角色卡 4 位，Canvas 立绘卡 4 张，setup 后解锁 1 位；持久化 `${prefix}chars` |
| 多结局对比回顾 | 7 个结局卡片，本局时间线 1 节点；持久化 `${prefix}timeline` |
| 章节直达 | 章节 3 个，已通关 3 个（可重进），未解锁 0 个（置灰禁用）；持久化 `${prefix}chapters` |
| 成就墙 | Canvas 徽章 3 枚（first_clear, all_endings, collection_100），已解锁 1 枚 |
| 双语实测 | zh 页面标题 `角色图鉴` / `多结局对比回顾` / `章节直达` / `成就墙`；en 页面 CJK 残留 = 0/0/0/0；面板打开时即时切换 en→zh→en 通过；刷新后语言 `en` |
| 控制台/外网审计 | language-switch session：external=0，externalResources=0，__BOOTERR=[]，console=0，errors=0；autotest session：0 / 0 |

## 1. 三项增强完成后即时运行 autotest 完整输出

采集方式：独立 Chromium 会话先清空 localStorage，再打开 `http://localhost:8138/last-bus/?autotest=1`，轮询 `window.__TEST.done === true` 后读取完整 `window.__TEST`、`__BOOTERR`、`__NET`、性能资源列表、`document.characterSet`、浏览器 console 与 page errors。

```json
{
  "test": {
    "pass": 49,
    "fail": 0,
    "total": 49,
    "results": [
      {
        "id": "01-boot",
        "ok": true,
        "name": "启动零报错"
      },
      {
        "id": "02-finite",
        "ok": true,
        "name": "推进 120 帧后关键数值有限"
      },
      {
        "id": "03-core-math",
        "ok": true,
        "name": "核心机制数学：条件判断、效果叠加与变量钳制"
      },
      {
        "id": "04-score-progress",
        "ok": true,
        "name": "完成度计分：收集结局提高得分，进度保持 0-100 整数"
      },
      {
        "id": "05-failure",
        "ok": true,
        "name": "失败路径可达：坏结局节点进入 ending 状态"
      },
      {
        "id": "06-win",
        "ok": true,
        "name": "通关路径可达：好/真结局节点完成结局并上报"
      },
      {
        "id": "07-report-sequence",
        "ok": true,
        "name": "上报帧序 ready → progress → event/gameOver → complete"
      },
      {
        "id": "08-best-storage",
        "ok": true,
        "name": "best 纪录局部读写并恢复原值"
      },
      {
        "id": "09-input-simulation",
        "ok": true,
        "name": "输入模拟生效：空格跳字 + 数字键选择改变节点与变量"
      },
      {
        "id": "10-branch-coverage",
        "ok": true,
        "name": "分支覆盖：全部结局可达 + 零死路 + 零孤立节点 + 无假分支"
      },
      {
        "id": "11-branch-ratio",
        "ok": true,
        "name": "分支节点占比 ≥35%"
      },
      {
        "id": "12-branch-count",
        "ok": true,
        "name": "分支节点数 ≥ 40"
      },
      {
        "id": "13-chapter-count",
        "ok": true,
        "name": "章节数 ≥ 3"
      },
      {
        "id": "14-ending-count",
        "ok": true,
        "name": "结局数 ≥ 6"
      },
      {
        "id": "15-hidden-vars",
        "ok": true,
        "name": "隐藏变量影响分支 ≥ 3"
      },
      {
        "id": "16-graph-structure",
        "ok": true,
        "name": "节点图无环且最长路径可达结局"
      },
      {
        "id": "17-graph-snapshot",
        "ok": true,
        "name": "G.graph() 返回只读节点图快照且统计一致"
      },
      {
        "id": "18-save-slots",
        "ok": true,
        "name": "≥3 个手动存档位：保存后变动再读取可精确还原"
      },
      {
        "id": "19-autosave",
        "ok": true,
        "name": "自动存档随节点推进写入 localStorage"
      },
      {
        "id": "20-rollback",
        "ok": true,
        "name": "回溯到已读节点恢复状态且不覆盖任何存档"
      },
      {
        "id": "21-ending-collect-persistence",
        "ok": true,
        "name": "结局图鉴持久化：点亮→清空→再次通关恢复"
      },
      {
        "id": "22-typing-fastforward",
        "ok": true,
        "name": "打字机可跳过，已读快进开关可切换"
      },
      {
        "id": "23-audio-state",
        "ok": true,
        "name": "默认静音且 BGM 状态可切换"
      },
      {
        "id": "24-touch-dom-choice",
        "ok": true,
        "name": "触屏/键鼠双端绑定存在，DOM 点击选项可推进"
      },
      {
        "id": "25-full-playthrough",
        "ok": true,
        "name": "整局自动快进到结局无异常无 NaN"
      },
      {
        "id": "26-restart-reset",
        "ok": true,
        "name": "重新开始后节点、变量、历史复位"
      },
      {
        "id": "27-zero-external-network",
        "ok": true,
        "name": "零外网请求审计通过"
      },
      {
        "id": "28-utf8-chinese",
        "ok": true,
        "name": "UTF-8 中文文案正常渲染无替换字符"
      },
      {
        "id": "29-day-monotonic",
        "ok": true,
        "name": "按天推进（若适用）：日期覆盖且沿节点边单调不倒退"
      },
      {
        "id": "30-no-fake-branch",
        "ok": true,
        "name": "同章节选择必有可感知后果：选项目标与目标文本均不重复"
      },
      {
        "id": "31-daily-seed-two-dates",
        "ok": true,
        "name": "每日挑战种子：UTC 日期纯函数确定、双日期不同、非法日期拒绝"
      },
      {
        "id": "32-daily-start-ui",
        "ok": true,
        "name": "每日挑战开局变体生效并在界面明示"
      },
      {
        "id": "33-branch-graph-page",
        "ok": true,
        "name": "分支图谱：节点图渲染、未解锁置灰、已解锁节点点击回跳"
      },
      {
        "id": "34-author-notes-page",
        "ok": true,
        "name": "作者手记页：创作说明渲染且可开关"
      },
      {
        "id": "35-share-card",
        "ok": true,
        "name": "结局分享卡片：Canvas 渲染图鉴统计并支持下载"
      },
      {
        "id": "36-story-achievements-protocol",
        "ok": true,
        "name": "叙事成就上报：首通 / 全结局 / 收集率 100% 走站点事件协议"
      },
      {
        "id": "37-i18n-pack-completeness",
        "ok": true,
        "name": "英文语言包完整：全部节点/选项/结局/章节/UI 数据有非空 en 且 ≠ zh、无中文残留"
      },
      {
        "id": "38-i18n-ui-switch-en",
        "ok": true,
        "name": "切换 English：标题/界面/剧情/选项即时切换，en 文本非空且无中文残留"
      },
      {
        "id": "39-i18n-switch-back-lossless",
        "ok": true,
        "name": "English ↔ 中文无损切回：节点状态、历史与中文文案完整恢复"
      },
      {
        "id": "40-i18n-preference-persistence",
        "ok": true,
        "name": "语言偏好持久化：写入该款前缀 localStorage，重新读取优先"
      },
      {
        "id": "41-i18n-save-compat",
        "ok": true,
        "name": "中文存档兼容：切 English 后可读取继续，历史文案快照迁移为当前语言"
      },
      {
        "id": "42-ending-compare-table",
        "ok": true,
        "name": "结局对照表：全部结局中英文名称与达成条件对照，面板可达"
      },
      {
        "id": "43-share-card-bilingual",
        "ok": true,
        "name": "结局分享卡片：按当前语言双语渲染，zh/en 出图不同且可下载"
      },
      {
        "id": "44-i18n-title-pause-controls",
        "ok": true,
        "name": "标题画面与暂停菜单：中文/English 控件可点击切换，面板与状态不丢失"
      },
      {
        "id": "45-character-gallery",
        "ok": true,
        "name": "角色图鉴：Canvas 立绘卡、简介/出场章节、随剧情解锁并持久化"
      },
      {
        "id": "46-ending-review",
        "ok": true,
        "name": "多结局对比回顾：已解锁摘要/达成条件 + 本局节点时间线回顾与持久化"
      },
      {
        "id": "47-chapter-select",
        "ok": true,
        "name": "章节直达：未解锁置灰禁用，已通关章节从标题直接重进并持久化"
      },
      {
        "id": "48-achievement-wall",
        "ok": true,
        "name": "成就墙：首通/全结局/收集率三类徽章 Canvas 展示与状态联动"
      },
      {
        "id": "49-enhance-bilingual",
        "ok": true,
        "name": "新增页面双语即时切换：角色图鉴/结局回顾/章节直达/成就墙与标题入口"
      }
    ],
    "done": true
  },
  "booterr": [],
  "net": {
    "fetch": 0,
    "xhr": 0,
    "websocket": 0,
    "beacon": 0,
    "external": 0,
    "requests": []
  },
  "origin": "http://localhost:8138",
  "resources": [
    "http://localhost:8138/last-bus/static/play68.js",
    "http://localhost:8138/last-bus/static/play68bar.js",
    "http://localhost:8138/last-bus/js/game.js",
    "http://localhost:8138/last-bus/js/data.js",
    "http://localhost:8138/last-bus/js/lang-en.js",
    "http://localhost:8138/last-bus/js/i18n.js",
    "http://localhost:8138/last-bus/js/engine.js",
    "http://localhost:8138/last-bus/js/art.js",
    "http://localhost:8138/last-bus/js/audio.js",
    "http://localhost:8138/last-bus/js/autotest.js"
  ],
  "externalResources": [],
  "charset": "UTF-8",
  "console": "",
  "errors_cmd": ""
}
```

## 2. 双语切换实测记录

实测流程：清空 localStorage → 推进解锁角色（进入角色节点）、通关前置章节（进入末章节点）、抵达结局并生成本局路径 → 标题画面按钮打开角色图鉴/结局回顾/章节直达/成就墙（中文）→ 点击标题 `English` → 逐页检查英文页面、无中文残留与 Canvas 数据 → 打开角色图鉴面板时即时切换 en→zh→en → 刷新验证语言与三类进度持久化 → 采集外网/控制台审计。

```json
{
  "game": "last-bus",
  "url": "http://localhost:8138/last-bus/",
  "prefix": "bus.",
  "initial": {
    "lang": "zh",
    "titleH": "末班车",
    "newTitleButtons": [
      "角色图鉴",
      "结局回顾",
      "章节直达",
      "成就墙"
    ],
    "storageKeys": {
      "lang": null,
      "chars": null,
      "chapters": null,
      "timeline": null
    }
  },
  "setup": {
    "charUnlocked": "[\"lin\"]",
    "chapters": "[1,2,3]",
    "timeline": "{\"nodes\":[\"end_dawn_terminal\"],\"endingId\":\"dawn_terminal\"}",
    "charInfo": {
      "total": 4,
      "unlocked": 1,
      "rows": [
        {
          "key": "lin",
          "unlocked": true,
          "name": "林晚",
          "role": "夜班编辑 · 误上末班车的人",
          "chapters": [
            1,
            2,
            3
          ],
          "chapterLabels": [
            "第一章",
            "第二章",
            "第三章"
          ]
        },
        {
          "key": "zhou",
          "unlocked": false,
          "name": "",
          "role": "",
          "chapters": [
            1,
            2,
            3
          ],
          "chapterLabels": [
            "第一章",
            "第二章",
            "第三章"
          ]
        },
        {
          "key": "ning",
          "unlocked": false,
          "name": "",
          "role": "",
          "chapters": [
            1,
            3
          ],
          "chapterLabels": [
            "第一章",
            "第三章"
          ]
        },
        {
          "key": "mei",
          "unlocked": false,
          "name": "",
          "role": "",
          "chapters": [
            2,
            3
          ],
          "chapterLabels": [
            "第二章",
            "第三章"
          ]
        }
      ],
      "canvasCount": 0
    },
    "chapterInfo": {
      "total": 3,
      "cleared": 3,
      "chapters": [
        {
          "n": 1,
          "kicker": "第一章",
          "title": "23:40 的站牌",
          "sub": "404 路 · 不该存在的末班车",
          "unlocked": true,
          "entry": "c1_intro"
        },
        {
          "n": 2,
          "kicker": "第二章",
          "title": "404 路",
          "sub": "纸飞机 · 青菜巷 · 雾中的桥",
          "unlocked": true,
          "entry": "c2_intro"
        },
        {
          "n": 3,
          "kicker": "第三章",
          "title": "终点站的灯",
          "sub": "旧报社 · 天亮以前",
          "unlocked": true,
          "entry": "c3_intro"
        }
      ]
    },
    "reviewInfo": {
      "rows": [
        {
          "index": 1,
          "id": "dawn_terminal",
          "rank": "true",
          "unlocked": true,
          "title": "天亮终点站",
          "summary": "你按着旧线路图，把阿宁、梅姨、周宁和老周一一送到站，又在旧报社前稳稳停下车。天亮时，404 路的末班车终于开到了终点，老周在乘客席上安静地睡了一觉。",
          "condition": "集齐旧车票、乘客名单、下车铃与旧线路图，并有一定共情，按线路图把车开回正确终点。"
        },
        {
          "index": 2,
          "id": "free_rides",
          "rank": "good",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "拥有旧线路图与乘客名单（或高共情与名单），选择按图开车或陪伴乘客。"
        },
        {
          "index": 3,
          "id": "next_stop",
          "rank": "good",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "同时持有旧车票与下车铃，选择拉铃在下一站下车。"
        },
        {
          "index": 4,
          "id": "seat_swap",
          "rank": "normal",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "拥有下车铃与共情或较高共情时，选择按铃或陪伴却缺少关键车票/线路图。"
        },
        {
          "index": 5,
          "id": "loop_line",
          "rank": "normal",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "拥有旧线路图（或按图开车缺少名单/共情）时，选择按图开车或接过方向盘。"
        },
        {
          "index": 6,
          "id": "missing_stop",
          "rank": "bad",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "缺少线路图/车票等关键线索时，选择按图开车或在下一站下车。"
        },
        {
          "index": 7,
          "id": "empty_bus",
          "rank": "bad",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "缺少共情或线路图时，选择陪伴、接过方向盘或关掉车灯。"
        }
      ],
      "timeline": [
        "end_dawn_terminal"
      ],
      "timelineCount": 1,
      "endingId": "dawn_terminal"
    },
    "achievementInfo": {
      "overall": {
        "collected": 1,
        "total": 80,
        "rate": 1
      },
      "localCollected": 1,
      "totalEndings": 7,
      "badges": [
        {
          "id": "first_clear",
          "unlocked": true,
          "progress": 1,
          "target": 1,
          "titleKey": "achFirstTitle",
          "descKey": "achFirstDesc",
          "title": "首通",
          "desc": "在任意叙事游戏中抵达一个结局"
        },
        {
          "id": "all_endings",
          "unlocked": false,
          "progress": 1,
          "target": 7,
          "titleKey": "achAllTitle",
          "descKey": "achAllDesc",
          "title": "全结局",
          "desc": "收集任意一款叙事游戏的全部结局"
        },
        {
          "id": "collection_100",
          "unlocked": false,
          "progress": 1,
          "target": 80,
          "titleKey": "achCollectionTitle",
          "descKey": "achCollectionDesc",
          "title": "全站收集率 100%",
          "desc": "全站 10 款叙事游戏结局图鉴全部收集"
        }
      ],
      "canvases": 0
    }
  },
  "panels_zh": {
    "characters": {
      "title": "角色图鉴",
      "open": true,
      "cjkCount": 129,
      "textSample": "角色图鉴 关闭 已解锁 1 / 4 位角色 · 随剧情推进自动解锁并持久化林晚夜班编辑 · 误上末班车的人出场章节：第一章、第二章、第三章已解锁？？？在剧情中与 TA 相遇后解锁出场章节：？？？未解锁？？？在剧情中与 TA 相遇后解锁出场章节：？？？未解锁？？？在剧情中与 TA 相遇后解锁出场章节：？？？未解锁",
      "canvases": 4,
      "unlockedCards": 1,
      "lockedCards": 3,
      "unlockedSample": {
        "name": "林晚",
        "role": "夜班编辑 · 误上末班车的人",
        "chapters": "出场章节：第一章、第二章、第三章"
      },
      "canvasData": {
        "width": 360,
        "height": 420,
        "prefix": "data:image/png;base64,",
        "length": 197562
      }
    },
    "endingsReview": {
      "title": "多结局对比回顾",
      "open": true,
      "cjkCount": 683,
      "textSample": "多结局对比回顾 关闭 已解锁 1 / 7 个结局 · 摘要、达成条件与本局路径回顾本局路径时间线共 1 个节点 · 结局：天亮终点站节点 1第三章 · end_dawn_terminal旧线路图上的五个站名一一被划掉。纸飞机飞进了站台的灯里，青菜巷七楼的窗户亮起暖光，周… · 天亮终点站结局 01 · 真结局已解锁天亮终点站一句话摘要：你按着旧线路图，把阿宁、梅姨、周宁和老周一一送到站，又在旧报社前稳稳停下车。天亮时，404 路的末班车终于开到了终点，老周在乘客席上安静地睡了一觉。达成条件：集齐旧车票、乘客名单、下",
      "rows": 7,
      "unlockedRows": 1,
      "timelineNodes": 1,
      "unlockedSample": {
        "title": "天亮终点站",
        "summary": "一句话摘要：你按着旧线路图，把阿宁、梅姨、周宁和老周一一送到站，又在旧报社前稳稳停下车。天亮时，404 路的末班车终于开到了终点，老周在乘客席上安静地睡了一觉。",
        "condition": "达成条件：集齐旧车票、乘客名单、下车铃与旧线路图，并有一定共情，按线路图把车开回正确终点。"
      },
      "timelineSample": "节点 1第三章 · end_dawn_terminal旧线路图上的五个站名一一被划掉。纸飞机飞进了站台的灯里，青菜巷七楼的窗户亮起暖光，周… · 天亮终点站"
    },
    "chapters": {
      "title": "章节直达",
      "open": true,
      "cjkCount": 99,
      "textSample": "章节直达 关闭 已通关 3 / 3 章 · 点击已通关章节可从该章开头重进第一章已通关 · 可重进23:40 的站牌404 路 · 不该存在的末班车重进本章第二章已通关 · 可重进404 路纸飞机 · 青菜巷 · 雾中的桥重进本章第三章已通关 · 可重进终点站的灯旧报社 · 天亮以前重进本章",
      "chapters": 3,
      "unlockedChapters": 3,
      "lockedChapters": 0,
      "unlockedEnabled": true,
      "lockedDisabled": true,
      "chapterStates": [
        {
          "n": "1",
          "locked": false,
          "disabled": false
        },
        {
          "n": "2",
          "locked": false,
          "disabled": false
        },
        {
          "n": "3",
          "locked": false,
          "disabled": false
        }
      ]
    },
    "achievements": {
      "title": "成就墙",
      "open": true,
      "cjkCount": 94,
      "textSample": "成就墙 关闭 叙事成就 1 / 3 · 首通 / 全结局 / 全站收集率 100%首通在任意叙事游戏中抵达一个结局本作结局 1 / 7已解锁全结局收集任意一款叙事游戏的全部结局本作结局 1 / 7未解锁全站收集率 100%全站 10 款叙事游戏结局图鉴全部收集全站收集 1 / 80 · 1%未解锁",
      "badges": 3,
      "unlockedBadges": 1,
      "badgeIds": [
        "first_clear",
        "all_endings",
        "collection_100"
      ],
      "canvases": [
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 63298
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51678
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51398
        }
      ]
    }
  },
  "title_after_en_click": {
    "lang": {
      "language": "en",
      "stored": "en",
      "initial": "en",
      "supported": [
        "zh",
        "en"
      ],
      "htmlLang": "en",
      "title": "THE LAST BUS",
      "hasPack": true
    },
    "htmlLang": "en",
    "titleH": "THE LAST BUS",
    "newTitleButtons": [
      "Character Gallery",
      "Ending Review",
      "Chapter Select",
      "Achievement Wall"
    ],
    "stored": "en"
  },
  "panels_en": {
    "characters": {
      "title": "Character Gallery",
      "open": true,
      "cjkCount": 0,
      "textSample": "Character Gallery Close Unlocked 1 / 4 characters · Unlocked as the story progresses and saved persistentlyLin WanNight-shift editor · the one who boarded the last bus by mistakeAppears in: Chapter One, Chapter Two, Chapter ThreeUnlocked???Meet this character ",
      "canvases": 4,
      "unlockedCards": 1,
      "lockedCards": 3,
      "unlockedSample": {
        "name": "Lin Wan",
        "role": "Night-shift editor · the one who boarded the last bus by mistake",
        "chapters": "Appears in: Chapter One, Chapter Two, Chapter Three"
      },
      "canvasData": {
        "width": 360,
        "height": 420,
        "prefix": "data:image/png;base64,",
        "length": 197562
      }
    },
    "endingsReview": {
      "title": "Ending Review",
      "open": true,
      "cjkCount": 0,
      "textSample": "Ending Review Close Unlocked 1 / 7 endings · Summaries, conditions and this run's pathThis Run's Path1 nodes · Ending: Dawn TerminalNode 1Chapter Three · end_dawn_terminalOne by one, the five stop names on the old route map are crossed off. Th… · Dawn Terminal",
      "rows": 7,
      "unlockedRows": 1,
      "timelineNodes": 1,
      "unlockedSample": {
        "title": "Dawn Terminal",
        "summary": "One-line summary: Following the old route map, you deliver A Ning, Aunt Mei, Zhou Ning, and Old Zhou",
        "condition": "Unlock condition: Gather the old ticket, the passenger roster, the stop bell, and the old route map,"
      },
      "timelineSample": "Node 1Chapter Three · end_dawn_terminalOne by one, the five stop names on the old route map are crossed off. Th… · Dawn "
    },
    "chapters": {
      "title": "Chapter Select",
      "open": true,
      "cjkCount": 0,
      "textSample": "Chapter Select Close Cleared 3 / 3 chapters · Select a cleared chapter to replay from its openingChapter OneCleared · ReplayThe Bus Stop at 23:40Route 404 · The Last Bus That Should Not ExistReplay ChapterChapter TwoCleared · ReplayRoute 404The Paper Airplane ",
      "chapters": 3,
      "unlockedChapters": 3,
      "lockedChapters": 0,
      "unlockedEnabled": true,
      "lockedDisabled": true,
      "chapterStates": [
        {
          "n": "1",
          "locked": false,
          "disabled": false
        },
        {
          "n": "2",
          "locked": false,
          "disabled": false
        },
        {
          "n": "3",
          "locked": false,
          "disabled": false
        }
      ]
    },
    "achievements": {
      "title": "Achievement Wall",
      "open": true,
      "cjkCount": 0,
      "textSample": "Achievement Wall Close Narrative achievements 1 / 3 · First Clear / All Endings / 100% Site CollectionFirst ClearReach any ending in a Story Arcade gameThis game: 1 / 7 endingsUnlockedAll EndingsCollect every ending of any Story Arcade gameThis game: 1 / 7 end",
      "badges": 3,
      "unlockedBadges": 1,
      "badgeIds": [
        "first_clear",
        "all_endings",
        "collection_100"
      ],
      "canvases": [
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 63298
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51678
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51398
        }
      ]
    }
  },
  "live_switch": {
    "enTitle": "Character Gallery",
    "zhTitle": "角色图鉴",
    "zhOpen": true,
    "backEnTitle": "Character Gallery",
    "backEnOpen": true,
    "lang": "en"
  },
  "after_reload": {
    "lang": {
      "language": "en",
      "stored": "en",
      "initial": "en",
      "supported": [
        "zh",
        "en"
      ],
      "htmlLang": "en",
      "title": "THE LAST BUS",
      "hasPack": true
    },
    "htmlLang": "en",
    "titleH": "THE LAST BUS",
    "storedChars": "[\"lin\"]",
    "storedChapters": "[1,2,3]",
    "storedTimeline": "{\"nodes\":[\"end_dawn_terminal\"],\"endingId\":\"dawn_terminal\"}",
    "unlockedCharacters": 1,
    "canvases": 4,
    "clearedChapters": 3,
    "timelineCount": 1
  },
  "audit": {
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "resources": [
      "http://localhost:8138/last-bus/static/play68.js",
      "http://localhost:8138/last-bus/static/play68bar.js",
      "http://localhost:8138/last-bus/js/game.js",
      "http://localhost:8138/last-bus/js/data.js",
      "http://localhost:8138/last-bus/js/lang-en.js",
      "http://localhost:8138/last-bus/js/i18n.js",
      "http://localhost:8138/last-bus/js/engine.js",
      "http://localhost:8138/last-bus/js/art.js",
      "http://localhost:8138/last-bus/js/audio.js",
      "http://localhost:8138/last-bus/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "origin": "http://localhost:8138",
    "booterr": []
  },
  "console": "",
  "errors_cmd": ""
}
```

## 3. 控制台与外网审计完整输出

```json
{
  "language_switch_session": {
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "resources": [
      "http://localhost:8138/last-bus/static/play68.js",
      "http://localhost:8138/last-bus/static/play68bar.js",
      "http://localhost:8138/last-bus/js/game.js",
      "http://localhost:8138/last-bus/js/data.js",
      "http://localhost:8138/last-bus/js/lang-en.js",
      "http://localhost:8138/last-bus/js/i18n.js",
      "http://localhost:8138/last-bus/js/engine.js",
      "http://localhost:8138/last-bus/js/art.js",
      "http://localhost:8138/last-bus/js/audio.js",
      "http://localhost:8138/last-bus/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "origin": "http://localhost:8138",
    "booterr": []
  },
  "language_switch_console": "",
  "language_switch_errors": "",
  "autotest_round1": {
    "test": {
      "pass": 49,
      "fail": 0,
      "total": 49,
      "done": true
    },
    "booterr": [],
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "origin": "http://localhost:8138",
    "resources": [
      "http://localhost:8138/last-bus/static/play68.js",
      "http://localhost:8138/last-bus/static/play68bar.js",
      "http://localhost:8138/last-bus/js/game.js",
      "http://localhost:8138/last-bus/js/data.js",
      "http://localhost:8138/last-bus/js/lang-en.js",
      "http://localhost:8138/last-bus/js/i18n.js",
      "http://localhost:8138/last-bus/js/engine.js",
      "http://localhost:8138/last-bus/js/art.js",
      "http://localhost:8138/last-bus/js/audio.js",
      "http://localhost:8138/last-bus/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "browser_console": "",
    "browser_errors": ""
  }
}
```

- 全部资源均来自本地 `http://localhost:8138/last-bus/`，无外链。
- `__NET` fetch/xhr/websocket/beacon=0、external=0；浏览器 console 与 page errors 为空；`__BOOTERR=[]`。
## 4. 终检复跑 autotest 完整输出（全部增强完成后第二轮）

终检阶段重新清空 localStorage 并独立会话运行 `?autotest=1` 的完整输出：

```json
{
  "test": {
    "pass": 49,
    "fail": 0,
    "total": 49,
    "results": [
      {
        "id": "01-boot",
        "ok": true,
        "name": "启动零报错"
      },
      {
        "id": "02-finite",
        "ok": true,
        "name": "推进 120 帧后关键数值有限"
      },
      {
        "id": "03-core-math",
        "ok": true,
        "name": "核心机制数学：条件判断、效果叠加与变量钳制"
      },
      {
        "id": "04-score-progress",
        "ok": true,
        "name": "完成度计分：收集结局提高得分，进度保持 0-100 整数"
      },
      {
        "id": "05-failure",
        "ok": true,
        "name": "失败路径可达：坏结局节点进入 ending 状态"
      },
      {
        "id": "06-win",
        "ok": true,
        "name": "通关路径可达：好/真结局节点完成结局并上报"
      },
      {
        "id": "07-report-sequence",
        "ok": true,
        "name": "上报帧序 ready → progress → event/gameOver → complete"
      },
      {
        "id": "08-best-storage",
        "ok": true,
        "name": "best 纪录局部读写并恢复原值"
      },
      {
        "id": "09-input-simulation",
        "ok": true,
        "name": "输入模拟生效：空格跳字 + 数字键选择改变节点与变量"
      },
      {
        "id": "10-branch-coverage",
        "ok": true,
        "name": "分支覆盖：全部结局可达 + 零死路 + 零孤立节点 + 无假分支"
      },
      {
        "id": "11-branch-ratio",
        "ok": true,
        "name": "分支节点占比 ≥35%"
      },
      {
        "id": "12-branch-count",
        "ok": true,
        "name": "分支节点数 ≥ 40"
      },
      {
        "id": "13-chapter-count",
        "ok": true,
        "name": "章节数 ≥ 3"
      },
      {
        "id": "14-ending-count",
        "ok": true,
        "name": "结局数 ≥ 6"
      },
      {
        "id": "15-hidden-vars",
        "ok": true,
        "name": "隐藏变量影响分支 ≥ 3"
      },
      {
        "id": "16-graph-structure",
        "ok": true,
        "name": "节点图无环且最长路径可达结局"
      },
      {
        "id": "17-graph-snapshot",
        "ok": true,
        "name": "G.graph() 返回只读节点图快照且统计一致"
      },
      {
        "id": "18-save-slots",
        "ok": true,
        "name": "≥3 个手动存档位：保存后变动再读取可精确还原"
      },
      {
        "id": "19-autosave",
        "ok": true,
        "name": "自动存档随节点推进写入 localStorage"
      },
      {
        "id": "20-rollback",
        "ok": true,
        "name": "回溯到已读节点恢复状态且不覆盖任何存档"
      },
      {
        "id": "21-ending-collect-persistence",
        "ok": true,
        "name": "结局图鉴持久化：点亮→清空→再次通关恢复"
      },
      {
        "id": "22-typing-fastforward",
        "ok": true,
        "name": "打字机可跳过，已读快进开关可切换"
      },
      {
        "id": "23-audio-state",
        "ok": true,
        "name": "默认静音且 BGM 状态可切换"
      },
      {
        "id": "24-touch-dom-choice",
        "ok": true,
        "name": "触屏/键鼠双端绑定存在，DOM 点击选项可推进"
      },
      {
        "id": "25-full-playthrough",
        "ok": true,
        "name": "整局自动快进到结局无异常无 NaN"
      },
      {
        "id": "26-restart-reset",
        "ok": true,
        "name": "重新开始后节点、变量、历史复位"
      },
      {
        "id": "27-zero-external-network",
        "ok": true,
        "name": "零外网请求审计通过"
      },
      {
        "id": "28-utf8-chinese",
        "ok": true,
        "name": "UTF-8 中文文案正常渲染无替换字符"
      },
      {
        "id": "29-day-monotonic",
        "ok": true,
        "name": "按天推进（若适用）：日期覆盖且沿节点边单调不倒退"
      },
      {
        "id": "30-no-fake-branch",
        "ok": true,
        "name": "同章节选择必有可感知后果：选项目标与目标文本均不重复"
      },
      {
        "id": "31-daily-seed-two-dates",
        "ok": true,
        "name": "每日挑战种子：UTC 日期纯函数确定、双日期不同、非法日期拒绝"
      },
      {
        "id": "32-daily-start-ui",
        "ok": true,
        "name": "每日挑战开局变体生效并在界面明示"
      },
      {
        "id": "33-branch-graph-page",
        "ok": true,
        "name": "分支图谱：节点图渲染、未解锁置灰、已解锁节点点击回跳"
      },
      {
        "id": "34-author-notes-page",
        "ok": true,
        "name": "作者手记页：创作说明渲染且可开关"
      },
      {
        "id": "35-share-card",
        "ok": true,
        "name": "结局分享卡片：Canvas 渲染图鉴统计并支持下载"
      },
      {
        "id": "36-story-achievements-protocol",
        "ok": true,
        "name": "叙事成就上报：首通 / 全结局 / 收集率 100% 走站点事件协议"
      },
      {
        "id": "37-i18n-pack-completeness",
        "ok": true,
        "name": "英文语言包完整：全部节点/选项/结局/章节/UI 数据有非空 en 且 ≠ zh、无中文残留"
      },
      {
        "id": "38-i18n-ui-switch-en",
        "ok": true,
        "name": "切换 English：标题/界面/剧情/选项即时切换，en 文本非空且无中文残留"
      },
      {
        "id": "39-i18n-switch-back-lossless",
        "ok": true,
        "name": "English ↔ 中文无损切回：节点状态、历史与中文文案完整恢复"
      },
      {
        "id": "40-i18n-preference-persistence",
        "ok": true,
        "name": "语言偏好持久化：写入该款前缀 localStorage，重新读取优先"
      },
      {
        "id": "41-i18n-save-compat",
        "ok": true,
        "name": "中文存档兼容：切 English 后可读取继续，历史文案快照迁移为当前语言"
      },
      {
        "id": "42-ending-compare-table",
        "ok": true,
        "name": "结局对照表：全部结局中英文名称与达成条件对照，面板可达"
      },
      {
        "id": "43-share-card-bilingual",
        "ok": true,
        "name": "结局分享卡片：按当前语言双语渲染，zh/en 出图不同且可下载"
      },
      {
        "id": "44-i18n-title-pause-controls",
        "ok": true,
        "name": "标题画面与暂停菜单：中文/English 控件可点击切换，面板与状态不丢失"
      },
      {
        "id": "45-character-gallery",
        "ok": true,
        "name": "角色图鉴：Canvas 立绘卡、简介/出场章节、随剧情解锁并持久化"
      },
      {
        "id": "46-ending-review",
        "ok": true,
        "name": "多结局对比回顾：已解锁摘要/达成条件 + 本局节点时间线回顾与持久化"
      },
      {
        "id": "47-chapter-select",
        "ok": true,
        "name": "章节直达：未解锁置灰禁用，已通关章节从标题直接重进并持久化"
      },
      {
        "id": "48-achievement-wall",
        "ok": true,
        "name": "成就墙：首通/全结局/收集率三类徽章 Canvas 展示与状态联动"
      },
      {
        "id": "49-enhance-bilingual",
        "ok": true,
        "name": "新增页面双语即时切换：角色图鉴/结局回顾/章节直达/成就墙与标题入口"
      }
    ],
    "done": true
  },
  "booterr": [],
  "net": {
    "fetch": 0,
    "xhr": 0,
    "websocket": 0,
    "beacon": 0,
    "external": 0,
    "requests": []
  },
  "origin": "http://localhost:8138",
  "resources": [
    "http://localhost:8138/last-bus/static/play68.js",
    "http://localhost:8138/last-bus/static/play68bar.js",
    "http://localhost:8138/last-bus/js/game.js",
    "http://localhost:8138/last-bus/js/data.js",
    "http://localhost:8138/last-bus/js/lang-en.js",
    "http://localhost:8138/last-bus/js/i18n.js",
    "http://localhost:8138/last-bus/js/engine.js",
    "http://localhost:8138/last-bus/js/art.js",
    "http://localhost:8138/last-bus/js/audio.js",
    "http://localhost:8138/last-bus/js/autotest.js"
  ],
  "externalResources": [],
  "charset": "UTF-8",
  "console": "",
  "errors_cmd": ""
}
```

## 5. 终检复跑控制台与外网审计完整输出

```json
{
  "autotest_round2": {
    "test": {
      "pass": 49,
      "fail": 0,
      "total": 49,
      "done": true
    },
    "booterr": [],
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "origin": "http://localhost:8138",
    "resources": [
      "http://localhost:8138/last-bus/static/play68.js",
      "http://localhost:8138/last-bus/static/play68bar.js",
      "http://localhost:8138/last-bus/js/game.js",
      "http://localhost:8138/last-bus/js/data.js",
      "http://localhost:8138/last-bus/js/lang-en.js",
      "http://localhost:8138/last-bus/js/i18n.js",
      "http://localhost:8138/last-bus/js/engine.js",
      "http://localhost:8138/last-bus/js/art.js",
      "http://localhost:8138/last-bus/js/audio.js",
      "http://localhost:8138/last-bus/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "browser_console": "",
    "browser_errors": ""
  }
}
```

- 第二轮结果：`pass=49 / total=49 / fail=0 / done=true`；`__NET.external=0`；外网资源 0；控制台与 page errors 为空；`__BOOTERR=[]`。

<!-- END COMPLETE ENHANCE EXCERPT: last-bus -->

### 4.10 dark-fairytales · Dark Fairytales 黑暗童话集

<!-- BEGIN COMPLETE ENHANCE EXCERPT: dark-fairytales -->

# dark-fairytales · v1.3 三项增强交付证据（Dark Fairytales 黑暗童话集）

- 交付目录：`packages/games/dark-fairytales/`
- 采集日期：2026-12-22（UTC）
- 交付状态：**EVIDENCE COMPLETE** — 角色图鉴 / 多结局对比回顾 / 章节直达（全系列）+ 成就墙（共用引擎，旗舰完整展示）已完成；三项增强后即时 autotest 完整输出、控制台与外网审计、双语切换实测记录齐备。

## 0. 增强交付摘要

| 项目 | 结果 |
|---|---|
| 三项增强后即时 autotest | 49/49，fail=0，done=True（完整输出见 §1） |
| 角色图鉴 | 角色卡 6 位，Canvas 立绘卡 6 张，setup 后解锁 1 位；持久化 `${prefix}chars` |
| 多结局对比回顾 | 8 个结局卡片，本局时间线 1 节点；持久化 `${prefix}timeline` |
| 章节直达 | 章节 4 个，已通关 4 个（可重进），未解锁 0 个（置灰禁用）；持久化 `${prefix}chapters` |
| 成就墙 | Canvas 徽章 3 枚（first_clear, all_endings, collection_100），已解锁 1 枚 |
| 双语实测 | zh 页面标题 `角色图鉴` / `多结局对比回顾` / `章节直达` / `成就墙`；en 页面 CJK 残留 = 0/0/0/0；面板打开时即时切换 en→zh→en 通过；刷新后语言 `en` |
| 控制台/外网审计 | language-switch session：external=0，externalResources=0，__BOOTERR=[]，console=0，errors=0；autotest session：0 / 0 |

## 1. 三项增强完成后即时运行 autotest 完整输出

采集方式：独立 Chromium 会话先清空 localStorage，再打开 `http://localhost:8138/dark-fairytales/?autotest=1`，轮询 `window.__TEST.done === true` 后读取完整 `window.__TEST`、`__BOOTERR`、`__NET`、性能资源列表、`document.characterSet`、浏览器 console 与 page errors。

```json
{
  "test": {
    "pass": 49,
    "fail": 0,
    "total": 49,
    "results": [
      {
        "id": "01-boot",
        "ok": true,
        "name": "启动零报错"
      },
      {
        "id": "02-finite",
        "ok": true,
        "name": "推进 120 帧后关键数值有限"
      },
      {
        "id": "03-core-math",
        "ok": true,
        "name": "核心机制数学：条件判断、效果叠加与变量钳制"
      },
      {
        "id": "04-score-progress",
        "ok": true,
        "name": "完成度计分：收集结局提高得分，进度保持 0-100 整数"
      },
      {
        "id": "05-failure",
        "ok": true,
        "name": "失败路径可达：坏结局节点进入 ending 状态"
      },
      {
        "id": "06-win",
        "ok": true,
        "name": "通关路径可达：好/真结局节点完成结局并上报"
      },
      {
        "id": "07-report-sequence",
        "ok": true,
        "name": "上报帧序 ready → progress → event/gameOver → complete"
      },
      {
        "id": "08-best-storage",
        "ok": true,
        "name": "best 纪录局部读写并恢复原值"
      },
      {
        "id": "09-input-simulation",
        "ok": true,
        "name": "输入模拟生效：空格跳字 + 数字键选择改变节点与变量"
      },
      {
        "id": "10-branch-coverage",
        "ok": true,
        "name": "分支覆盖：全部结局可达 + 零死路 + 零孤立节点 + 无假分支"
      },
      {
        "id": "11-branch-ratio",
        "ok": true,
        "name": "分支节点占比 ≥35%"
      },
      {
        "id": "12-branch-count",
        "ok": true,
        "name": "分支节点数 ≥ 40"
      },
      {
        "id": "13-chapter-count",
        "ok": true,
        "name": "章节数 ≥ 4"
      },
      {
        "id": "14-ending-count",
        "ok": true,
        "name": "结局数 ≥ 6"
      },
      {
        "id": "15-hidden-vars",
        "ok": true,
        "name": "隐藏变量影响分支 ≥ 3"
      },
      {
        "id": "16-graph-structure",
        "ok": true,
        "name": "节点图无环且最长路径可达结局"
      },
      {
        "id": "17-graph-snapshot",
        "ok": true,
        "name": "G.graph() 返回只读节点图快照且统计一致"
      },
      {
        "id": "18-save-slots",
        "ok": true,
        "name": "≥3 个手动存档位：保存后变动再读取可精确还原"
      },
      {
        "id": "19-autosave",
        "ok": true,
        "name": "自动存档随节点推进写入 localStorage"
      },
      {
        "id": "20-rollback",
        "ok": true,
        "name": "回溯到已读节点恢复状态且不覆盖任何存档"
      },
      {
        "id": "21-ending-collect-persistence",
        "ok": true,
        "name": "结局图鉴持久化：点亮→清空→再次通关恢复"
      },
      {
        "id": "22-typing-fastforward",
        "ok": true,
        "name": "打字机可跳过，已读快进开关可切换"
      },
      {
        "id": "23-audio-state",
        "ok": true,
        "name": "默认静音且 BGM 状态可切换"
      },
      {
        "id": "24-touch-dom-choice",
        "ok": true,
        "name": "触屏/键鼠双端绑定存在，DOM 点击选项可推进"
      },
      {
        "id": "25-full-playthrough",
        "ok": true,
        "name": "整局自动快进到结局无异常无 NaN"
      },
      {
        "id": "26-restart-reset",
        "ok": true,
        "name": "重新开始后节点、变量、历史复位"
      },
      {
        "id": "27-zero-external-network",
        "ok": true,
        "name": "零外网请求审计通过"
      },
      {
        "id": "28-utf8-chinese",
        "ok": true,
        "name": "UTF-8 中文文案正常渲染无替换字符"
      },
      {
        "id": "29-day-monotonic",
        "ok": true,
        "name": "按天推进（若适用）：日期覆盖且沿节点边单调不倒退"
      },
      {
        "id": "30-no-fake-branch",
        "ok": true,
        "name": "同章节选择必有可感知后果：选项目标与目标文本均不重复"
      },
      {
        "id": "31-daily-seed-two-dates",
        "ok": true,
        "name": "每日挑战种子：UTC 日期纯函数确定、双日期不同、非法日期拒绝"
      },
      {
        "id": "32-daily-start-ui",
        "ok": true,
        "name": "每日挑战开局变体生效并在界面明示"
      },
      {
        "id": "33-branch-graph-page",
        "ok": true,
        "name": "分支图谱：节点图渲染、未解锁置灰、已解锁节点点击回跳"
      },
      {
        "id": "34-author-notes-page",
        "ok": true,
        "name": "作者手记页：创作说明渲染且可开关"
      },
      {
        "id": "35-share-card",
        "ok": true,
        "name": "结局分享卡片：Canvas 渲染图鉴统计并支持下载"
      },
      {
        "id": "36-story-achievements-protocol",
        "ok": true,
        "name": "叙事成就上报：首通 / 全结局 / 收集率 100% 走站点事件协议"
      },
      {
        "id": "37-i18n-pack-completeness",
        "ok": true,
        "name": "英文语言包完整：全部节点/选项/结局/章节/UI 数据有非空 en 且 ≠ zh、无中文残留"
      },
      {
        "id": "38-i18n-ui-switch-en",
        "ok": true,
        "name": "切换 English：标题/界面/剧情/选项即时切换，en 文本非空且无中文残留"
      },
      {
        "id": "39-i18n-switch-back-lossless",
        "ok": true,
        "name": "English ↔ 中文无损切回：节点状态、历史与中文文案完整恢复"
      },
      {
        "id": "40-i18n-preference-persistence",
        "ok": true,
        "name": "语言偏好持久化：写入该款前缀 localStorage，重新读取优先"
      },
      {
        "id": "41-i18n-save-compat",
        "ok": true,
        "name": "中文存档兼容：切 English 后可读取继续，历史文案快照迁移为当前语言"
      },
      {
        "id": "42-ending-compare-table",
        "ok": true,
        "name": "结局对照表：全部结局中英文名称与达成条件对照，面板可达"
      },
      {
        "id": "43-share-card-bilingual",
        "ok": true,
        "name": "结局分享卡片：按当前语言双语渲染，zh/en 出图不同且可下载"
      },
      {
        "id": "44-i18n-title-pause-controls",
        "ok": true,
        "name": "标题画面与暂停菜单：中文/English 控件可点击切换，面板与状态不丢失"
      },
      {
        "id": "45-character-gallery",
        "ok": true,
        "name": "角色图鉴：Canvas 立绘卡、简介/出场章节、随剧情解锁并持久化"
      },
      {
        "id": "46-ending-review",
        "ok": true,
        "name": "多结局对比回顾：已解锁摘要/达成条件 + 本局节点时间线回顾与持久化"
      },
      {
        "id": "47-chapter-select",
        "ok": true,
        "name": "章节直达：未解锁置灰禁用，已通关章节从标题直接重进并持久化"
      },
      {
        "id": "48-achievement-wall",
        "ok": true,
        "name": "成就墙：首通/全结局/收集率三类徽章 Canvas 展示与状态联动"
      },
      {
        "id": "49-enhance-bilingual",
        "ok": true,
        "name": "新增页面双语即时切换：角色图鉴/结局回顾/章节直达/成就墙与标题入口"
      }
    ],
    "done": true
  },
  "booterr": [],
  "net": {
    "fetch": 0,
    "xhr": 0,
    "websocket": 0,
    "beacon": 0,
    "external": 0,
    "requests": []
  },
  "origin": "http://localhost:8138",
  "resources": [
    "http://localhost:8138/dark-fairytales/static/play68.js",
    "http://localhost:8138/dark-fairytales/static/play68bar.js",
    "http://localhost:8138/dark-fairytales/js/game.js",
    "http://localhost:8138/dark-fairytales/js/data.js",
    "http://localhost:8138/dark-fairytales/js/lang-en.js",
    "http://localhost:8138/dark-fairytales/js/i18n.js",
    "http://localhost:8138/dark-fairytales/js/engine.js",
    "http://localhost:8138/dark-fairytales/js/art.js",
    "http://localhost:8138/dark-fairytales/js/audio.js",
    "http://localhost:8138/dark-fairytales/js/autotest.js"
  ],
  "externalResources": [],
  "charset": "UTF-8",
  "console": "",
  "errors_cmd": ""
}
```

## 2. 双语切换实测记录

实测流程：清空 localStorage → 推进解锁角色（进入角色节点）、通关前置章节（进入末章节点）、抵达结局并生成本局路径 → 标题画面按钮打开角色图鉴/结局回顾/章节直达/成就墙（中文）→ 点击标题 `English` → 逐页检查英文页面、无中文残留与 Canvas 数据 → 打开角色图鉴面板时即时切换 en→zh→en → 刷新验证语言与三类进度持久化 → 采集外网/控制台审计。

```json
{
  "game": "dark-fairytales",
  "url": "http://localhost:8138/dark-fairytales/",
  "prefix": "fai.",
  "initial": {
    "lang": "zh",
    "titleH": "黑暗童话集",
    "newTitleButtons": [
      "角色图鉴",
      "结局回顾",
      "章节直达",
      "成就墙"
    ],
    "storageKeys": {
      "lang": null,
      "chars": null,
      "chapters": null,
      "timeline": null
    }
  },
  "setup": {
    "charUnlocked": "[\"li\"]",
    "chapters": "[1,2,3,4]",
    "timeline": "{\"nodes\":[\"end_rewrite_dawn\"],\"endingId\":\"rewrite_dawn\"}",
    "charInfo": {
      "total": 6,
      "unlocked": 1,
      "rows": [
        {
          "key": "li",
          "unlocked": true,
          "name": "苏梨",
          "role": "夜班图书管理员",
          "chapters": [
            1,
            2,
            3,
            4
          ],
          "chapterLabels": [
            "第一章",
            "第二章",
            "第三章",
            "第四章"
          ]
        },
        {
          "key": "hood",
          "unlocked": false,
          "name": "",
          "role": "",
          "chapters": [
            1
          ],
          "chapterLabels": [
            "第一章"
          ]
        },
        {
          "key": "wolf",
          "unlocked": false,
          "name": "",
          "role": "",
          "chapters": [
            1
          ],
          "chapterLabels": [
            "第一章"
          ]
        },
        {
          "key": "spin",
          "unlocked": false,
          "name": "",
          "role": "",
          "chapters": [
            2
          ],
          "chapterLabels": [
            "第二章"
          ]
        },
        {
          "key": "mermaid",
          "unlocked": false,
          "name": "",
          "role": "",
          "chapters": [
            3
          ],
          "chapterLabels": [
            "第三章"
          ]
        },
        {
          "key": "witch",
          "unlocked": false,
          "name": "",
          "role": "",
          "chapters": [
            3,
            4
          ],
          "chapterLabels": [
            "第三章",
            "第四章"
          ]
        }
      ],
      "canvasCount": 0
    },
    "chapterInfo": {
      "total": 4,
      "cleared": 4,
      "chapters": [
        {
          "n": 1,
          "kicker": "第一章",
          "title": "小红帽的篮子",
          "sub": "没寄出的信 · 森林的规矩",
          "unlocked": true,
          "entry": "c1_intro"
        },
        {
          "n": 2,
          "kicker": "第二章",
          "title": "睡美人的纺锤",
          "sub": "百年一觉 · 谁想醒来",
          "unlocked": true,
          "entry": "c2_intro"
        },
        {
          "n": 3,
          "kicker": "第三章",
          "title": "人鱼公主的刀",
          "sub": "名字与潮水 · 契约的例外",
          "unlocked": true,
          "entry": "c3_intro"
        },
        {
          "n": 4,
          "kicker": "第四章",
          "title": "糖果屋的炉火",
          "sub": "面包房 · 最后的结尾",
          "unlocked": true,
          "entry": "c4_intro"
        }
      ]
    },
    "reviewInfo": {
      "rows": [
        {
          "index": 1,
          "id": "rewrite_dawn",
          "rank": "true",
          "unlocked": true,
          "title": "重写黎明",
          "summary": "你把原版书页、羽毛笔、真名与蜡烛带回了图书馆，没有涂掉任何人的结局，只在空白处写下新的可能。天亮时，四本书的书脊依次亮起，书页里传出小红帽、薇拉、汐与玛尔塔的声音：她们都记得自己是谁。",
          "condition": "集齐羽毛笔、原版书页、真名与蜡烛，并保持仁慈，合上四本童话把原版书页归还图书馆。"
        },
        {
          "index": 2,
          "id": "original_end",
          "rank": "good",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "拥有原版书页与羽毛笔，选择合上童话归还书页。"
        },
        {
          "index": 3,
          "id": "storyteller",
          "rank": "good",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "拥有羽毛笔与蜡烛（或真名与羽毛笔），选择改写结局或把名字写进书里。"
        },
        {
          "index": 4,
          "id": "burn_books",
          "rank": "normal",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "同时拥有蜡烛与原版书页，选择烧掉所有黑暗童话。"
        },
        {
          "index": 5,
          "id": "ink_sea",
          "rank": "normal",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "改写页数达到 2 并选择留在图书馆，或只有羽毛笔却缺少蜡烛时选择改写。"
        },
        {
          "index": 6,
          "id": "dark_pages",
          "rank": "bad",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "缺少羽毛笔时选择改写，或只有蜡烛却缺少原版书页时选择烧书。"
        },
        {
          "index": 7,
          "id": "silent_library",
          "rank": "bad",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "缺少关键道具时合上童话、烧书、写名字或留在图书馆。"
        },
        {
          "index": 8,
          "id": "lost_child",
          "rank": "bad",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "缺少原版书页与真名时，选择合上童话、写名字或留在图书馆。"
        }
      ],
      "timeline": [
        "end_rewrite_dawn"
      ],
      "timelineCount": 1,
      "endingId": "rewrite_dawn"
    },
    "achievementInfo": {
      "overall": {
        "collected": 1,
        "total": 80,
        "rate": 1
      },
      "localCollected": 1,
      "totalEndings": 8,
      "badges": [
        {
          "id": "first_clear",
          "unlocked": true,
          "progress": 1,
          "target": 1,
          "titleKey": "achFirstTitle",
          "descKey": "achFirstDesc",
          "title": "首通",
          "desc": "在任意叙事游戏中抵达一个结局"
        },
        {
          "id": "all_endings",
          "unlocked": false,
          "progress": 1,
          "target": 8,
          "titleKey": "achAllTitle",
          "descKey": "achAllDesc",
          "title": "全结局",
          "desc": "收集任意一款叙事游戏的全部结局"
        },
        {
          "id": "collection_100",
          "unlocked": false,
          "progress": 1,
          "target": 80,
          "titleKey": "achCollectionTitle",
          "descKey": "achCollectionDesc",
          "title": "全站收集率 100%",
          "desc": "全站 10 款叙事游戏结局图鉴全部收集"
        }
      ],
      "canvases": 0
    }
  },
  "panels_zh": {
    "characters": {
      "title": "角色图鉴",
      "open": true,
      "cjkCount": 177,
      "textSample": "角色图鉴 关闭 已解锁 1 / 6 位角色 · 随剧情推进自动解锁并持久化苏梨夜班图书管理员出场章节：第一章、第二章、第三章、第四章已解锁？？？在剧情中与 TA 相遇后解锁出场章节：？？？未解锁？？？在剧情中与 TA 相遇后解锁出场章节：？？？未解锁？？？在剧情中与 TA 相遇后解锁出场章节：？？？未解锁？？？在剧情中与 TA 相遇后解锁出场章节：？？？未解锁？？？在剧情中与 TA 相遇后解锁出场章节：？？？未解锁",
      "canvases": 6,
      "unlockedCards": 1,
      "lockedCards": 5,
      "unlockedSample": {
        "name": "苏梨",
        "role": "夜班图书管理员",
        "chapters": "出场章节：第一章、第二章、第三章、第四章"
      },
      "canvasData": {
        "width": 360,
        "height": 420,
        "prefix": "data:image/png;base64,",
        "length": 197626
      }
    },
    "endingsReview": {
      "title": "多结局对比回顾",
      "open": true,
      "cjkCount": 762,
      "textSample": "多结局对比回顾 关闭 已解锁 1 / 8 个结局 · 摘要、达成条件与本局路径回顾本局路径时间线共 1 个节点 · 结局：重写黎明节点 1第四章 · end_rewrite_dawn你没有抹掉任何人的原版，只在空白处添上新的可能。四本书依次亮起，小红帽在森林里把信投… · 重写黎明结局 01 · 真结局已解锁重写黎明一句话摘要：你把原版书页、羽毛笔、真名与蜡烛带回了图书馆，没有涂掉任何人的结局，只在空白处写下新的可能。天亮时，四本书的书脊依次亮起，书页里传出小红帽、薇拉、汐与玛尔塔的声音：她们都记得自己是谁。达成条",
      "rows": 8,
      "unlockedRows": 1,
      "timelineNodes": 1,
      "unlockedSample": {
        "title": "重写黎明",
        "summary": "一句话摘要：你把原版书页、羽毛笔、真名与蜡烛带回了图书馆，没有涂掉任何人的结局，只在空白处写下新的可能。天亮时，四本书的书脊依次亮起，书页里传出小红帽、薇拉、汐与玛尔塔的声音：她们都记得自己是谁。",
        "condition": "达成条件：集齐羽毛笔、原版书页、真名与蜡烛，并保持仁慈，合上四本童话把原版书页归还图书馆。"
      },
      "timelineSample": "节点 1第四章 · end_rewrite_dawn你没有抹掉任何人的原版，只在空白处添上新的可能。四本书依次亮起，小红帽在森林里把信投… · 重写黎明"
    },
    "chapters": {
      "title": "章节直达",
      "open": true,
      "cjkCount": 137,
      "textSample": "章节直达 关闭 已通关 4 / 4 章 · 点击已通关章节可从该章开头重进第一章已通关 · 可重进小红帽的篮子没寄出的信 · 森林的规矩重进本章第二章已通关 · 可重进睡美人的纺锤百年一觉 · 谁想醒来重进本章第三章已通关 · 可重进人鱼公主的刀名字与潮水 · 契约的例外重进本章第四章已通关 · 可重进糖果屋的炉火面包房 · 最后的结尾重进本章",
      "chapters": 4,
      "unlockedChapters": 4,
      "lockedChapters": 0,
      "unlockedEnabled": true,
      "lockedDisabled": true,
      "chapterStates": [
        {
          "n": "1",
          "locked": false,
          "disabled": false
        },
        {
          "n": "2",
          "locked": false,
          "disabled": false
        },
        {
          "n": "3",
          "locked": false,
          "disabled": false
        },
        {
          "n": "4",
          "locked": false,
          "disabled": false
        }
      ]
    },
    "achievements": {
      "title": "成就墙",
      "open": true,
      "cjkCount": 94,
      "textSample": "成就墙 关闭 叙事成就 1 / 3 · 首通 / 全结局 / 全站收集率 100%首通在任意叙事游戏中抵达一个结局本作结局 1 / 8已解锁全结局收集任意一款叙事游戏的全部结局本作结局 1 / 8未解锁全站收集率 100%全站 10 款叙事游戏结局图鉴全部收集全站收集 1 / 80 · 1%未解锁",
      "badges": 3,
      "unlockedBadges": 1,
      "badgeIds": [
        "first_clear",
        "all_endings",
        "collection_100"
      ],
      "canvases": [
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 63298
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51678
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51398
        }
      ]
    }
  },
  "title_after_en_click": {
    "lang": {
      "language": "en",
      "stored": "en",
      "initial": "en",
      "supported": [
        "zh",
        "en"
      ],
      "htmlLang": "en",
      "title": "DARK FAIRYTALES",
      "hasPack": true
    },
    "htmlLang": "en",
    "titleH": "DARK FAIRYTALES",
    "newTitleButtons": [
      "Character Gallery",
      "Ending Review",
      "Chapter Select",
      "Achievement Wall"
    ],
    "stored": "en"
  },
  "panels_en": {
    "characters": {
      "title": "Character Gallery",
      "open": true,
      "cjkCount": 0,
      "textSample": "Character Gallery Close Unlocked 1 / 6 characters · Unlocked as the story progresses and saved persistentlySu LiNight-shift librarianAppears in: Chapter One, Chapter Two, Chapter Three, Chapter FourUnlocked???Meet this character in the story to unlockAppears i",
      "canvases": 6,
      "unlockedCards": 1,
      "lockedCards": 5,
      "unlockedSample": {
        "name": "Su Li",
        "role": "Night-shift librarian",
        "chapters": "Appears in: Chapter One, Chapter Two, Chapter Three, Chapter Four"
      },
      "canvasData": {
        "width": 360,
        "height": 420,
        "prefix": "data:image/png;base64,",
        "length": 197626
      }
    },
    "endingsReview": {
      "title": "Ending Review",
      "open": true,
      "cjkCount": 0,
      "textSample": "Ending Review Close Unlocked 1 / 8 endings · Summaries, conditions and this run's pathThis Run's Path1 nodes · Ending: Rewriting DawnNode 1Chapter Four · end_rewrite_dawnYou erase no one's original, only add new possibilities in the margins. … · Rewriting Dawn",
      "rows": 8,
      "unlockedRows": 1,
      "timelineNodes": 1,
      "unlockedSample": {
        "title": "Rewriting Dawn",
        "summary": "One-line summary: You bring the original pages, the quill, the true name, and the candle back to the",
        "condition": "Unlock condition: Gather the quill, the original pages, the true name, and the candle, keep your mer"
      },
      "timelineSample": "Node 1Chapter Four · end_rewrite_dawnYou erase no one's original, only add new possibilities in the margins. … · Rewriti"
    },
    "chapters": {
      "title": "Chapter Select",
      "open": true,
      "cjkCount": 0,
      "textSample": "Chapter Select Close Cleared 4 / 4 chapters · Select a cleared chapter to replay from its openingChapter OneCleared · ReplayLittle Red Riding Hood's BasketThe Unsent Letters · The Rules of the ForestReplay ChapterChapter TwoCleared · ReplayThe Sleeping Beauty'",
      "chapters": 4,
      "unlockedChapters": 4,
      "lockedChapters": 0,
      "unlockedEnabled": true,
      "lockedDisabled": true,
      "chapterStates": [
        {
          "n": "1",
          "locked": false,
          "disabled": false
        },
        {
          "n": "2",
          "locked": false,
          "disabled": false
        },
        {
          "n": "3",
          "locked": false,
          "disabled": false
        },
        {
          "n": "4",
          "locked": false,
          "disabled": false
        }
      ]
    },
    "achievements": {
      "title": "Achievement Wall",
      "open": true,
      "cjkCount": 0,
      "textSample": "Achievement Wall Close Narrative achievements 1 / 3 · First Clear / All Endings / 100% Site CollectionFirst ClearReach any ending in a Story Arcade gameThis game: 1 / 8 endingsUnlockedAll EndingsCollect every ending of any Story Arcade gameThis game: 1 / 8 end",
      "badges": 3,
      "unlockedBadges": 1,
      "badgeIds": [
        "first_clear",
        "all_endings",
        "collection_100"
      ],
      "canvases": [
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 63298
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51678
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51398
        }
      ]
    }
  },
  "live_switch": {
    "enTitle": "Character Gallery",
    "zhTitle": "角色图鉴",
    "zhOpen": true,
    "backEnTitle": "Character Gallery",
    "backEnOpen": true,
    "lang": "en"
  },
  "after_reload": {
    "lang": {
      "language": "en",
      "stored": "en",
      "initial": "en",
      "supported": [
        "zh",
        "en"
      ],
      "htmlLang": "en",
      "title": "DARK FAIRYTALES",
      "hasPack": true
    },
    "htmlLang": "en",
    "titleH": "DARK FAIRYTALES",
    "storedChars": "[\"li\"]",
    "storedChapters": "[1,2,3,4]",
    "storedTimeline": "{\"nodes\":[\"end_rewrite_dawn\"],\"endingId\":\"rewrite_dawn\"}",
    "unlockedCharacters": 1,
    "canvases": 6,
    "clearedChapters": 4,
    "timelineCount": 1
  },
  "audit": {
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "resources": [
      "http://localhost:8138/dark-fairytales/static/play68.js",
      "http://localhost:8138/dark-fairytales/static/play68bar.js",
      "http://localhost:8138/dark-fairytales/js/game.js",
      "http://localhost:8138/dark-fairytales/js/data.js",
      "http://localhost:8138/dark-fairytales/js/lang-en.js",
      "http://localhost:8138/dark-fairytales/js/i18n.js",
      "http://localhost:8138/dark-fairytales/js/engine.js",
      "http://localhost:8138/dark-fairytales/js/art.js",
      "http://localhost:8138/dark-fairytales/js/audio.js",
      "http://localhost:8138/dark-fairytales/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "origin": "http://localhost:8138",
    "booterr": []
  },
  "console": "",
  "errors_cmd": ""
}
```

## 3. 控制台与外网审计完整输出

```json
{
  "language_switch_session": {
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "resources": [
      "http://localhost:8138/dark-fairytales/static/play68.js",
      "http://localhost:8138/dark-fairytales/static/play68bar.js",
      "http://localhost:8138/dark-fairytales/js/game.js",
      "http://localhost:8138/dark-fairytales/js/data.js",
      "http://localhost:8138/dark-fairytales/js/lang-en.js",
      "http://localhost:8138/dark-fairytales/js/i18n.js",
      "http://localhost:8138/dark-fairytales/js/engine.js",
      "http://localhost:8138/dark-fairytales/js/art.js",
      "http://localhost:8138/dark-fairytales/js/audio.js",
      "http://localhost:8138/dark-fairytales/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "origin": "http://localhost:8138",
    "booterr": []
  },
  "language_switch_console": "",
  "language_switch_errors": "",
  "autotest_round1": {
    "test": {
      "pass": 49,
      "fail": 0,
      "total": 49,
      "done": true
    },
    "booterr": [],
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "origin": "http://localhost:8138",
    "resources": [
      "http://localhost:8138/dark-fairytales/static/play68.js",
      "http://localhost:8138/dark-fairytales/static/play68bar.js",
      "http://localhost:8138/dark-fairytales/js/game.js",
      "http://localhost:8138/dark-fairytales/js/data.js",
      "http://localhost:8138/dark-fairytales/js/lang-en.js",
      "http://localhost:8138/dark-fairytales/js/i18n.js",
      "http://localhost:8138/dark-fairytales/js/engine.js",
      "http://localhost:8138/dark-fairytales/js/art.js",
      "http://localhost:8138/dark-fairytales/js/audio.js",
      "http://localhost:8138/dark-fairytales/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "browser_console": "",
    "browser_errors": ""
  }
}
```

- 全部资源均来自本地 `http://localhost:8138/dark-fairytales/`，无外链。
- `__NET` fetch/xhr/websocket/beacon=0、external=0；浏览器 console 与 page errors 为空；`__BOOTERR=[]`。
## 4. 终检复跑 autotest 完整输出（全部增强完成后第二轮）

终检阶段重新清空 localStorage 并独立会话运行 `?autotest=1` 的完整输出：

```json
{
  "test": {
    "pass": 49,
    "fail": 0,
    "total": 49,
    "results": [
      {
        "id": "01-boot",
        "ok": true,
        "name": "启动零报错"
      },
      {
        "id": "02-finite",
        "ok": true,
        "name": "推进 120 帧后关键数值有限"
      },
      {
        "id": "03-core-math",
        "ok": true,
        "name": "核心机制数学：条件判断、效果叠加与变量钳制"
      },
      {
        "id": "04-score-progress",
        "ok": true,
        "name": "完成度计分：收集结局提高得分，进度保持 0-100 整数"
      },
      {
        "id": "05-failure",
        "ok": true,
        "name": "失败路径可达：坏结局节点进入 ending 状态"
      },
      {
        "id": "06-win",
        "ok": true,
        "name": "通关路径可达：好/真结局节点完成结局并上报"
      },
      {
        "id": "07-report-sequence",
        "ok": true,
        "name": "上报帧序 ready → progress → event/gameOver → complete"
      },
      {
        "id": "08-best-storage",
        "ok": true,
        "name": "best 纪录局部读写并恢复原值"
      },
      {
        "id": "09-input-simulation",
        "ok": true,
        "name": "输入模拟生效：空格跳字 + 数字键选择改变节点与变量"
      },
      {
        "id": "10-branch-coverage",
        "ok": true,
        "name": "分支覆盖：全部结局可达 + 零死路 + 零孤立节点 + 无假分支"
      },
      {
        "id": "11-branch-ratio",
        "ok": true,
        "name": "分支节点占比 ≥35%"
      },
      {
        "id": "12-branch-count",
        "ok": true,
        "name": "分支节点数 ≥ 40"
      },
      {
        "id": "13-chapter-count",
        "ok": true,
        "name": "章节数 ≥ 4"
      },
      {
        "id": "14-ending-count",
        "ok": true,
        "name": "结局数 ≥ 6"
      },
      {
        "id": "15-hidden-vars",
        "ok": true,
        "name": "隐藏变量影响分支 ≥ 3"
      },
      {
        "id": "16-graph-structure",
        "ok": true,
        "name": "节点图无环且最长路径可达结局"
      },
      {
        "id": "17-graph-snapshot",
        "ok": true,
        "name": "G.graph() 返回只读节点图快照且统计一致"
      },
      {
        "id": "18-save-slots",
        "ok": true,
        "name": "≥3 个手动存档位：保存后变动再读取可精确还原"
      },
      {
        "id": "19-autosave",
        "ok": true,
        "name": "自动存档随节点推进写入 localStorage"
      },
      {
        "id": "20-rollback",
        "ok": true,
        "name": "回溯到已读节点恢复状态且不覆盖任何存档"
      },
      {
        "id": "21-ending-collect-persistence",
        "ok": true,
        "name": "结局图鉴持久化：点亮→清空→再次通关恢复"
      },
      {
        "id": "22-typing-fastforward",
        "ok": true,
        "name": "打字机可跳过，已读快进开关可切换"
      },
      {
        "id": "23-audio-state",
        "ok": true,
        "name": "默认静音且 BGM 状态可切换"
      },
      {
        "id": "24-touch-dom-choice",
        "ok": true,
        "name": "触屏/键鼠双端绑定存在，DOM 点击选项可推进"
      },
      {
        "id": "25-full-playthrough",
        "ok": true,
        "name": "整局自动快进到结局无异常无 NaN"
      },
      {
        "id": "26-restart-reset",
        "ok": true,
        "name": "重新开始后节点、变量、历史复位"
      },
      {
        "id": "27-zero-external-network",
        "ok": true,
        "name": "零外网请求审计通过"
      },
      {
        "id": "28-utf8-chinese",
        "ok": true,
        "name": "UTF-8 中文文案正常渲染无替换字符"
      },
      {
        "id": "29-day-monotonic",
        "ok": true,
        "name": "按天推进（若适用）：日期覆盖且沿节点边单调不倒退"
      },
      {
        "id": "30-no-fake-branch",
        "ok": true,
        "name": "同章节选择必有可感知后果：选项目标与目标文本均不重复"
      },
      {
        "id": "31-daily-seed-two-dates",
        "ok": true,
        "name": "每日挑战种子：UTC 日期纯函数确定、双日期不同、非法日期拒绝"
      },
      {
        "id": "32-daily-start-ui",
        "ok": true,
        "name": "每日挑战开局变体生效并在界面明示"
      },
      {
        "id": "33-branch-graph-page",
        "ok": true,
        "name": "分支图谱：节点图渲染、未解锁置灰、已解锁节点点击回跳"
      },
      {
        "id": "34-author-notes-page",
        "ok": true,
        "name": "作者手记页：创作说明渲染且可开关"
      },
      {
        "id": "35-share-card",
        "ok": true,
        "name": "结局分享卡片：Canvas 渲染图鉴统计并支持下载"
      },
      {
        "id": "36-story-achievements-protocol",
        "ok": true,
        "name": "叙事成就上报：首通 / 全结局 / 收集率 100% 走站点事件协议"
      },
      {
        "id": "37-i18n-pack-completeness",
        "ok": true,
        "name": "英文语言包完整：全部节点/选项/结局/章节/UI 数据有非空 en 且 ≠ zh、无中文残留"
      },
      {
        "id": "38-i18n-ui-switch-en",
        "ok": true,
        "name": "切换 English：标题/界面/剧情/选项即时切换，en 文本非空且无中文残留"
      },
      {
        "id": "39-i18n-switch-back-lossless",
        "ok": true,
        "name": "English ↔ 中文无损切回：节点状态、历史与中文文案完整恢复"
      },
      {
        "id": "40-i18n-preference-persistence",
        "ok": true,
        "name": "语言偏好持久化：写入该款前缀 localStorage，重新读取优先"
      },
      {
        "id": "41-i18n-save-compat",
        "ok": true,
        "name": "中文存档兼容：切 English 后可读取继续，历史文案快照迁移为当前语言"
      },
      {
        "id": "42-ending-compare-table",
        "ok": true,
        "name": "结局对照表：全部结局中英文名称与达成条件对照，面板可达"
      },
      {
        "id": "43-share-card-bilingual",
        "ok": true,
        "name": "结局分享卡片：按当前语言双语渲染，zh/en 出图不同且可下载"
      },
      {
        "id": "44-i18n-title-pause-controls",
        "ok": true,
        "name": "标题画面与暂停菜单：中文/English 控件可点击切换，面板与状态不丢失"
      },
      {
        "id": "45-character-gallery",
        "ok": true,
        "name": "角色图鉴：Canvas 立绘卡、简介/出场章节、随剧情解锁并持久化"
      },
      {
        "id": "46-ending-review",
        "ok": true,
        "name": "多结局对比回顾：已解锁摘要/达成条件 + 本局节点时间线回顾与持久化"
      },
      {
        "id": "47-chapter-select",
        "ok": true,
        "name": "章节直达：未解锁置灰禁用，已通关章节从标题直接重进并持久化"
      },
      {
        "id": "48-achievement-wall",
        "ok": true,
        "name": "成就墙：首通/全结局/收集率三类徽章 Canvas 展示与状态联动"
      },
      {
        "id": "49-enhance-bilingual",
        "ok": true,
        "name": "新增页面双语即时切换：角色图鉴/结局回顾/章节直达/成就墙与标题入口"
      }
    ],
    "done": true
  },
  "booterr": [],
  "net": {
    "fetch": 0,
    "xhr": 0,
    "websocket": 0,
    "beacon": 0,
    "external": 0,
    "requests": []
  },
  "origin": "http://localhost:8138",
  "resources": [
    "http://localhost:8138/dark-fairytales/static/play68.js",
    "http://localhost:8138/dark-fairytales/static/play68bar.js",
    "http://localhost:8138/dark-fairytales/js/game.js",
    "http://localhost:8138/dark-fairytales/js/data.js",
    "http://localhost:8138/dark-fairytales/js/lang-en.js",
    "http://localhost:8138/dark-fairytales/js/i18n.js",
    "http://localhost:8138/dark-fairytales/js/engine.js",
    "http://localhost:8138/dark-fairytales/js/art.js",
    "http://localhost:8138/dark-fairytales/js/audio.js",
    "http://localhost:8138/dark-fairytales/js/autotest.js"
  ],
  "externalResources": [],
  "charset": "UTF-8",
  "console": "",
  "errors_cmd": ""
}
```

## 5. 终检复跑控制台与外网审计完整输出

```json
{
  "autotest_round2": {
    "test": {
      "pass": 49,
      "fail": 0,
      "total": 49,
      "done": true
    },
    "booterr": [],
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "origin": "http://localhost:8138",
    "resources": [
      "http://localhost:8138/dark-fairytales/static/play68.js",
      "http://localhost:8138/dark-fairytales/static/play68bar.js",
      "http://localhost:8138/dark-fairytales/js/game.js",
      "http://localhost:8138/dark-fairytales/js/data.js",
      "http://localhost:8138/dark-fairytales/js/lang-en.js",
      "http://localhost:8138/dark-fairytales/js/i18n.js",
      "http://localhost:8138/dark-fairytales/js/engine.js",
      "http://localhost:8138/dark-fairytales/js/art.js",
      "http://localhost:8138/dark-fairytales/js/audio.js",
      "http://localhost:8138/dark-fairytales/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "browser_console": "",
    "browser_errors": ""
  }
}
```

- 第二轮结果：`pass=49 / total=49 / fail=0 / done=true`；`__NET.external=0`；外网资源 0；控制台与 page errors 为空；`__BOOTERR=[]`。

<!-- END COMPLETE ENHANCE EXCERPT: dark-fairytales -->

---

终检结论：10 款三项增强与站点汇总卡全部通过，49 条 autotest ×2、双语实测、Canvas 图鉴/徽章、外网审计、全部门禁与全站页面回归均通过。
