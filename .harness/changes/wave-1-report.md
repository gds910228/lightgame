# 波次一自检报告（Wave 1）

日期：2026-12-22
范围：`glass-orchard`（F 旗舰 + 叙事引擎）+ `vanta-nine`（L1 科幻）

## 1. 结论

| 游戏 | 独立提交 | 节点图校验 | autotest（连续两轮） | 控制台 | 外网请求 | 封面 |
|---|---|---|---|---:|---:|---|
| `glass-orchard` Glass Orchard《玻璃果园》 | `5a805a9 feat(game): glass-orchard Glass Orchard` | PASS（0 errors） | 30/30、30/30 | 0 error / 0 warning | 0（本地资源 8 个） | 实机剧情截图 640×360 JPEG |
| `vanta-nine` Vanta Nine《万塔九号》 | `326748c feat(game): vanta-nine Vanta Nine` | PASS（0 errors） | 30/30、30/30 | 0 error / 0 warning | 0 | 实机剧情截图 640×360 JPEG |

集成状态：`npm run sync-games`、`npm run build:games:list`（跑两遍）、`npm run validate:games` 全绿；`games.json` 124 条、`sitemap.xml` 125 条（首页 + 124 游戏），两款均在列表中且 thumbnail 路径归一化为 `/games/<id>/thumbnail.jpg`。

## 2. autotest 结果摘录

### glass-orchard（30 条，两轮全过）
- 第一轮：`pass:30, fail:0, total:30, done:true`，`__BOOTERR:[]`，`__NET.external:0`，`requests:[]`。
- 第二轮：`pass:30, fail:0, total:30, done:true`，`__BOOTERR:[]`，`__NET.external:0`。
- 强制项：01 启动零报错、02 数值有限、03 核心机制数学、04 完成度计分、05 坏结局可达、06 通关结局可达、07 上报帧序 ready→progress→event→gameOver→complete、08 best localStorage 读写还原。
- 叙事特化：09 输入模拟（Space 跳字 + Digit1 选中后节点/深度/变量变化）、10 分支覆盖（全结局可达 + 零死路 + 零孤立 + 无假分支）、11–15 分支占比/数量/章节/结局/隐藏变量、17 只读 `G.graph()`、18 三槽存档、19 自动存档、20 回溯不覆盖存档、21 结局图鉴持久化、25 整局自动推进无 NaN。
- 真实路径走查：浏览器中以真实引擎游玩 43 步选择抵达 `true_dawn`，新开一局 43 步抵达 `leave_fog`，`gor.collect` 依次记录 `["true_dawn","leave_fog"]`，图鉴面板开合正常。

### vanta-nine（30 条，两轮全过）
- 第一轮：`pass:30, fail:0, total:30, done:true`，`__BOOTERR:[]`，`__NET.external:0`。
- 第二轮：`pass:30, fail:0, total:30, done:true`，`__BOOTERR:[]`，`__NET.external:0`。
- 含氧气条件分支（`c2_air_route`）与 8 结局状态搜索；输入模拟、分支覆盖、图鉴持久化、存档/回溯、网络审计均通过。

## 3. 控制台与外网审计摘录

- `agent-browser console`：两轮均无 error / warning 输出。
- `agent-browser errors`：无页面异常。
- 页面内审计：`window.__NET = {fetch:0,xhr:0,websocket:0,beacon:0,external:0,requests:[]}`。
- `performance.getEntriesByType('resource')`：仅同源本地 `static/play68*.js` 与 `js/{game,engine,data,art,audio,autotest}.js`。
- 无外部图片、字体、CDN、WebAudio 素材请求。

## 4. 节点图统计

| 游戏 | 节点总数 | 分支节点 | 占比 | 线性节点 | 条件跳转 | 章节 | 结局 | 隐藏变量（影响分支） | 最长路径（全/渲染） | 状态数 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|---:|
| glass-orchard | 131 | 64 | 48.9% | 50 | 7 | 5 | 10 | 4（4） | 74 / 72 | 3066 |
| vanta-nine | 98 | 49 | 50.0% | 37 | 4 | 3 | 8 | 4（4） | 56 / 54 | 5721 |

两款均满足：全结局可达、零死路（含条件死路）、零孤立节点、无假分支（同节点选项目标及目标文本均不重复）、无环。

## 5. 遗留问题与决策记录

- **sitemap 再生**：仓库无生成器脚本，新增 `.scratch/regen-sitemap.mjs`（不入库）从 `games.json` 拼接生成 1 首页 + N 游戏条目，已有条目保留原 lastmod，新条目使用 2026-12-22。
- **旧波次报告同名**：仓库原 `.harness/changes/wave-1/2/3/4-report.md` 属于玩家中心等历史任务，本任务按验收口径覆盖写入 `wave-1/2/3-report.md`。
- **封面**：环境具备 Chromium 自动化能力，均使用 1280×720 实机剧情分支画面截图后 Lanczos 缩放 640×360 JPEG，未使用纯色占位。
- **人工体验**：尚未逐一人工通关全部结局（状态空间搜索已证明可达，旗舰另做两条真实路径走查）；音色与真机触控仅做机制/绑定验证。
