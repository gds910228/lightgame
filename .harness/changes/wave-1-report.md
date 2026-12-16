# 玩家中心专项 · 波次一自检报告

日期：2026-12-11
范围：M1 `global-search` + M2 `facet-browse` + M3 `player-hub`
基线：`7b4599b`（原始仓库），运行时资产自托管：`5e783a0`

## 1. 结论

| 模块 | 独立提交 | 测试（连续两轮） | lint | build | 浏览器冒烟 | 控制台 | 外网 |
|---|---|---|---|---:|---|---:|---:|
| M1 global-search | `e25f51f feat(app): global-search Global search page with fuzzy matching and hotkey` | 18 files/用例 ×2 全过 | 0 error / 0 warning | ✅ | `/search` 搜索/无结果/`/` 热键 | 0 | 0 |
| M2 facet-browse | `ee9b390 feat(app): facet-browse Shareable multi-facet catalog filtering` | 24 用例 ×2 全过 | 0 error / 0 warning | ✅ | 122→5→5→tag→清空/深链 | 0 | 0 |
| M3 player-hub | `f7fa3e9 feat(app): player-hub Aggregated local player profile and records` | 9+9 用例 ×2 全过 | 0 error / 0 warning | ✅ | 统计/收藏/置顶/跨专区一致 | 0 | 0 |

全量测试：**111 tests / 9 files**，连续两轮全过。`npm run lint`、`npm run test`、`npm run build` 三绿。
`npm run validate:games`：**122 games passed**。数量保持 **games.json 122 / metadata 122 / 目录 123**（123 = 122 游戏目录 + README.md）。

## 2. 模块交付摘要

### M1 global-search

- `/search?q=...`，Header 搜索框与 `/` 全局热键；标题/描述/标签/分类模糊搜索。
- 归一化 + 分词 AND + 字段权重 + 子序列/编辑距离容错；关键词 `<mark>` 高亮。
- 空态热门词/搜索建议；无结果建议来自真实 tags/categories/titles。
- 最近搜索 `srch.recent`（最多 8 条，可清空）；旧 `?search=` 兼容读取（回归断言）。
- 冒烟：`neon` 4 条结果、`sokoban` 命中 Cratecraft、`zzzzzz` 出现建议与 Browse 链接、
  `/` 聚焦 `#desktop-header-search`。

### M2 facet-browse

- `/browse`；品类/专区、标签、单人/双人/多人多维组合；URL 参数 `q/category/tag/players/sort`。
- 维度内 OR，跨维度 AND；Players 维度内 AND。玩家模式由 metadata 推断（Duel = single+two-player）。
- Active chips、Clear all、Share view（剪贴板）、Saved filters `brws.saved`（最多 12）。
- 0 结果空态；移动端结果优先 + Filters 锚点；标签默认 18 个，可展开全部 320 个。
- 冒烟：初始 122 → Duel 5 → +Two Player 5 → +tag duel 5 → 深链 5 → Clear all 122。

### M3 player-hub

- `/profile`；Header 头像 / 移动菜单 / 底部 Player 入口。
- 统计卡：11 plays / 4 games / 18m / 3 favorites / 3/12 achievements / 16 duel matches（seed 数据）。
- Recent（4 张）、Favorites（3 款）、Achievements 进度与最近解锁、Duel 5 款明细、Workshop 8 款明细。
- 置顶 `prof.pinned`：1 → 2（点击后持久化，刷新仍在）。
- 跨专区一致性：`/duels/records` 同为 16 场；`/achievements` 同为 3/12。
- 顺带修复既有 `FavoritesContext` 在 StrictMode 下先用 `[]` 覆盖旧收藏的竞态；旧收藏刷新后保留。

## 3. 控制台与外网审计摘录

逐路由 CDP 审计（每路由独立新标签、独立加载）：

```text
ok   /                                      errors=0 external=0
ok   /workshops                             errors=0 external=0
ok   /game/duel-tank-arena                  errors=0 external=0
ok   /duels                                 errors=0 external=0
ok   /duels/records                         errors=0 external=0
ok   /achievements                          errors=0 external=0
ok   /about                                 errors=0 external=0
ok   /privacy-policy                        errors=0 external=0
ok   /terms-of-service                      errors=0 external=0
ok   /contact                               errors=0 external=0
ok   /search?q=neon                         errors=0 external=0
ok   /browse                                errors=0 external=0
ok   /profile                               errors=0 external=0
ok   /this-route-does-not-exist             errors=0 external=0
ALL_OK
```

证据：`.scratch/audit/wave1-1.json` … `wave1-14.json`、`wave1-regression.jsonl`。
截图：`.scratch/shots/m1-search.png`、`m1-search-mobile.png`、`m2-browse.png`、
`m2-browse-mobile.png`、`m3-profile.png`、`m3-profile-mobile.png`。

## 4. 全站既有页面回归

- `/` 首页、`/workshops`、`/game/duel-tank-arena`、`/duels`、`/duels/records`、
  `/achievements`、`/about`、`/privacy-policy`、`/terms-of-service`、`/contact`、404 全部可达。
- 每页控制台 0 error、外网 0；首页分类栏、收藏入口、成就入口、反馈入口仍在。
- 修复 `GameCard` 在图片被导航中断时的 `console.error`（非功能错误），避免全站列表刷错误日志。
- 既有 `/?favorites=true`、`/?category=`、`/?search=` 均保留；Header 搜索改为直达 `/search`。

## 5. 运行时零外网治理

原 `index.html` 依赖 Google Fonts / FontAwesome CDN / Google Analytics。已：
- 自托管 FontAwesome CSS + 4 个 woff2；
- 自托管 Press Start 2P / Space Grotesk 的 8 个 woff2；
- 移除 GA 与外部 preconnect/dns-prefetch。

自托管资产位于 `packages/app/public/vendor/`，不是 npm 运行时依赖；`dependencies` 未新增。

## 6. 遗留问题（非阻断）

- 搜索为启发式模糊匹配，不覆盖游戏内关卡名/拼音。
- 玩家模式由 metadata 推断，非运行时能力探测。
- 工坊记录只覆盖 8 款 `Workshop` 分类游戏。
- `index.html` 仍保留 OG 图片等绝对 URL 元数据（不产生请求）。
- React Router v6 的 Future Flag 警告仍在控制台输出（warning，不是 error）。

**波次一无阻断遗留，直接进入波次二（M4 + M5 + M6）。**
