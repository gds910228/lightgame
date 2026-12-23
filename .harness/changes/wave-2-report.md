# 波次二自检报告（Wave 2）

日期：2026-12-22
范围：`mountain-whispers`（L2 民俗）+ `thirty-day-startup`（L3 职场）

## 1. 结论

| 游戏 | 独立提交 | 节点图校验 | autotest（连续两轮） | 控制台 | 外网请求 | 封面 |
|---|---|---|---|---:|---:|---|
| `mountain-whispers` Mountain Whispers《山村志怪录》 | `4c29a93 feat(game): mountain-whispers Mountain Whispers` | PASS（0 errors） | 30/30、30/30 | 0 error / 0 warning | 0 | 实机剧情截图 640×360 JPEG |
| `thirty-day-startup` Thirty Days of Startup《初创三十天》 | `ee42f27 feat(game): thirty-day-startup Thirty Days of Startup` | PASS（0 errors） | 30/30、30/30 | 0 error / 0 warning | 0 | 实机剧情截图 640×360 JPEG |

集成状态：两款均执行 `npm run sync-games`、`npm run build:games:list`（两遍）、`npm run validate:games` 全绿，sitemap 从 games.json 再生；当前 `games.json` 126 条、`sitemap.xml` 127 条（首页 + 126 游戏），两款均在列表中且缩略图路径归一化。

## 2. autotest 结果摘录

### mountain-whispers（30 条，两轮全过）
- 第一轮：`pass:30, fail:0, total:30, done:true`，`__BOOTERR:[]`，`__NET.external:0`。
- 第二轮：`pass:30, fail:0, total:30, done:true`，`__BOOTERR:[]`，`__NET.external:0`。
- 强制 8 条 + 输入模拟、分支覆盖、结局图鉴持久化均通过；7 结局状态搜索全部可达；`oath` 条件跳转（`c2_oath_route`）与终局 4 条条件路由均纳入状态空间探索。

### thirty-day-startup（30 条，两轮全过）
- 第一轮：`pass:30, fail:0, total:30, done:true`，`__BOOTERR:[]`，`__NET.external:0`。
- 第二轮：`pass:30, fail:0, total:30, done:true`，`__BOOTERR:[]`，`__NET.external:0`。
- 按天推进断言通过：`day` 覆盖 1–30 且所有边单调不倒退；现金流条件跳转 `c3_cash_route`、终局 5 条路由与 7 结局全部可达。

## 3. 控制台与外网审计摘录

- `agent-browser console`：两款两轮均无 error / warning。
- 页面内审计：`window.__NET = {fetch:0,xhr:0,websocket:0,beacon:0,external:0,requests:[]}`。
- 资源加载全部为同源本地文件（`static/play68*.js` 与 `js/{game,engine,data,art,audio,autotest}.js`），无外部字体、图片、音频或 CDN。

## 4. 节点图统计

| 游戏 | 节点总数 | 分支节点 | 占比 | 线性节点 | 条件跳转 | 章节 | 结局 | 隐藏变量（影响分支） | 最长路径（全/渲染） | 状态数 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|---:|
| mountain-whispers | 98 | 49 | 50.0% | 37 | 5 | 3 | 7 | 4（4） | 56 / 54 | 1924 |
| thirty-day-startup | 103 | 49 | 47.6% | 41 | 6 | 5（30 天） | 7 | 4（4） | 58 / 56 | 4508 |

两款均满足：全结局可达、零死路（含条件死路）、零孤立节点、无假分支、无环。

## 5. 遗留问题与决策记录

- `thirty-day-startup` 终局两处选项最初共用同一目标 `c5_final`，被 `analyzeGraph` 判为假分支；已拆出独立后果节点 `c5_b2_as` / `c5_b2_bs`（节点总数 101 → 103，分支占比 47.6%），复验通过。
- 其余遗留同波次一：未逐一人工体验全部结局、音色与真机触控仅做机制/绑定验证。
