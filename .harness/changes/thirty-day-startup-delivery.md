# thirty-day-startup · v1.1 交付证据（Thirty Days of Startup 初创三十天）

- 交付目录：`packages/games/thirty-day-startup/`
- 采集日期：2026-12-22（UTC）
- 结论：四项证据齐全，autotest 连续两轮 36/36，控制台 0 error/warning，外网请求 0，节点图 0 错误。

## 0. 交付摘要

| 项目 | 结果 |
|---|---|
| autotest Round 1 | 36/36，fail=0，done=True |
| autotest Round 2 | 36/36，fail=0，done=True |
| 控制台 / BOOTERR | console=""（0 字符），errors=""，booterr=[]（两轮一致） |
| 外网请求 | external=0，externalResources=0 |
| 节点图 | 103 节点 / 49 分支（47.6%）/ 5 章 / 7 结局 |
| 桥接字段 | storyPrefix=`tds.`，endingCount=7 |
| 门禁 | sync / build-list×2 / validate / sitemap / lint / test / build 全部 exit 0 |

## 1. Autotest 两轮完整输出

采集方式：独立 Chromium 会话打开 `http://localhost:8138/thirty-day-startup/?autotest=1`，轮询 `window.__TEST.done === true` 后读取完整的 `window.__TEST`、`__BOOTERR`、`__NET`、性能资源列表、`document.characterSet`、浏览器 console 与 page errors。

### Round 1 完整 JSON

```json
{
  "test": {
    "pass": 36,
    "fail": 0,
    "total": 36,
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

### Round 2 完整 JSON

```json
{
  "test": {
    "pass": 36,
    "fail": 0,
    "total": 36,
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

## 2. 门禁完整输出

完整命令与退出码：

| 命令 | 退出码 |
|---|---:|
| `npm run sync-games` | 0 |
| `npm run build:games:list（第 1 轮）` | 0 |
| `npm run build:games:list（第 2 轮）` | 0 |
| `npm run validate:games` | 0 |
| `node .scratch/regen-sitemap.mjs` | 0 |
| `npm run lint` | 0 |
| `npm run test` | 0 |
| `npm run build` | 0 |

### 本游戏集成记录

- sitemap：`<loc>https://games.misitebo.win/game/thirty-day-startup</loc>`
- games.json 条目：

```json
{
  "id": "thirty-day-startup",
  "title": "Thirty Days of Startup 初创三十天",
  "category": [
    "Story",
    "Workplace",
    "Simulation"
  ],
  "description": "A day-by-day workplace survival story: take over a four-desk startup with thirty days of runway, balance product, runway, team trust and investor interest, uncover the founder's secret, and steer the company through days 1-30 across 49 branching choices and 7 endings. Built on the reusable Story Arcade narrative engine with hidden variables, autosave, three manual save slots, read-node rewind, and persistent ending gallery.",
  "controls": "Click, tap, Space or Enter to skip typewriter text and advance. Choose options by clicking, tapping, or pressing number keys 1-5. Press F to toggle fast-forward for read text, M to mute, B for read-node rewind, S for save slots, H for the ending gallery, and Esc for the menu. Supports touch and keyboard or mouse.",
  "image": "/games/thirty-day-startup/thumbnail.jpg",
  "thumbnail": "/games/thirty-day-startup/thumbnail.jpg",
  "tags": [
    "story",
    "interactive-fiction",
    "workplace",
    "startup",
    "simulation",
    "branching",
    "canvas",
    "story-arcade"
  ],
  "author": "LightGame",
  "version": "1.1.0",
  "storyPrefix": "tds.",
  "endingCount": 7,
  "path": "/games/thirty-day-startup/index.html",
  "type": "local"
}
```

### 2.1 `npm run sync-games` 完整输出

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

### 2.2 `npm run build:games:list` 第 1 轮完整输出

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

### 2.3 `npm run build:games:list` 第 2 轮完整输出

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

### 2.4 `npm run validate:games` 完整输出

```text

> lightgame-monorepo@1.1.0 validate:games
> node scripts/validate-games.js

✅ All games passed validation. Total: 132
```

### 2.5 sitemap 生成完整输出

```text
sitemap regenerated: 133 urls (132 games)
```

### 2.6 `npm run lint` 完整输出

```text

> lightgame-monorepo@1.1.0 lint
> npm run lint --workspace=packages/app


> lightgame@0.1.0 lint
> eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0
```

### 2.7 `npm run test` 完整输出

```text

> lightgame-monorepo@1.1.0 test
> npm run test --workspace=packages/app


> lightgame@0.1.0 test
> vitest run


 RUN  v1.6.1 /mnt/tos/workspace/packages/app

 ✓ src/services/__tests__/favoriteLists.test.ts  (20 tests) 9ms
 ✓ src/services/__tests__/compareService.test.ts  (13 tests) 9ms
 ✓ src/services/__tests__/browseFilters.test.ts  (24 tests) 18ms
 ✓ src/services/__tests__/weeklyActivity.test.ts  (17 tests) 21ms
 ✓ src/services/__tests__/reviewStorage.test.ts  (16 tests) 10ms
 ✓ src/services/__tests__/recommendationEngine.test.ts  (13 tests) 9ms
 ✓ src/services/__tests__/backupService.test.ts  (13 tests) 6ms
 ✓ src/services/__tests__/searchService.test.ts  (18 tests) 15ms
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

 ✓ src/services/__tests__/progressStorage.test.ts  (18 tests) 149ms
 ✓ src/services/__tests__/playerProfile.test.ts  (9 tests) 7ms
 ✓ src/services/__tests__/storyProgress.test.ts  (9 tests) 7ms
 ✓ src/services/__tests__/achievementEngine.test.ts  (11 tests) 7ms
 ✓ src/i18n/__tests__/i18n.test.ts  (11 tests) 6ms
 ✓ src/services/__tests__/workshopRecords.test.ts  (9 tests) 6ms
 ✓ src/services/__tests__/accessibility.test.ts  (12 tests) 6ms
 ✓ src/services/__tests__/settingsStorage.test.ts  (9 tests) 6ms
 ✓ src/services/__tests__/gameMessageProtocol.test.ts  (9 tests) 4ms
 ✓ src/services/__tests__/duelRecords.test.ts  (4 tests) 6ms
 ✓ src/services/__tests__/format.test.ts  (9 tests) 7ms

 Test Files  19 passed (19)
      Tests  244 passed (244)
   Start at  10:30:49
   Duration  68.16s (transform 2.39s, setup 2ms, collect 12.81s, tests 308ms, environment 3ms, prepare 132.61s)
```

### 2.8 `npm run build` 完整输出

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
dist/assets/index-C5NNZTlr.css   63.23 kB │ gzip:  11.60 kB
dist/assets/index-CXKoXYX9.js   664.23 kB │ gzip: 195.36 kB

(!) Some chunks are larger than 500 kB after minification. Consider:
- Using dynamic import() to code-split the application
- Use build.rollupOptions.output.manualChunks to improve chunking: https://rollupjs.org/configuration-options/#output-manualchunks
- Adjust chunk size limit for this warning via build.chunkSizeWarningLimit.
✓ built in 4m 51s
```

## 3. 控制台与外网审计输出

两轮浏览器审计完整字段（控制台与 page errors 均为空字符串）：

```json
{
  "round1": {
    "test": {
      "pass": 36,
      "fail": 0,
      "total": 36,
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
      "http://localhost:8138/thirty-day-startup/js/engine.js",
      "http://localhost:8138/thirty-day-startup/js/art.js",
      "http://localhost:8138/thirty-day-startup/js/audio.js",
      "http://localhost:8138/thirty-day-startup/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "browser_console": "",
    "browser_errors": ""
  },
  "round2": {
    "test": {
      "pass": 36,
      "fail": 0,
      "total": 36,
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

- `__NET`：无 fetch / xhr / websocket / beacon，`external=0`。
- 资源列表全部为本地 `http://localhost:8138` 下的静态文件，无外链。
- 浏览器 `console` 输出为空；`errors` 输出为空；`__BOOTERR=[]`。
- 文档字符集：`UTF-8`。

## 4. 节点图统计完整输出

```json
{
  "id": "thirty-day-startup",
  "nodes": 103,
  "branches": 49,
  "ratio": 0.476,
  "story": 41,
  "branchJump": 6,
  "endings": 7,
  "endingNodes": 7,
  "chapters": 5,
  "hidden": [
    "launch",
    "investor",
    "secret",
    "pivot"
  ],
  "hiddenAffecting": [
    "launch",
    "investor",
    "secret",
    "pivot"
  ],
  "longest": 58,
  "longestRendered": 56,
  "allEndingsReachable": true,
  "endingReachability": {
    "series_a": true,
    "acquired": true,
    "pivot_shop": true,
    "bootstrap": true,
    "secret_deal": true,
    "burnout": true,
    "empty_office": true
  },
  "orphans": [],
  "deadEnds": [],
  "stateDeadEnds": [],
  "fakeBranches": [],
  "missingTargets": [],
  "cycles": false,
  "stateCount": 4508,
  "stateLimitHit": false,
  "errors": []
}
```

验证结论：`allEndingsReachable=true`，`errors=[]`，`orphans=[]`，`deadEnds=[]`，`stateDeadEnds=[]`，`fakeBranches=[]`，`missingTargets=[]`，`cycles=false`。
