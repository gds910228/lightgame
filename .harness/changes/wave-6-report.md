# Wave 6 增强交付报告（Story Arcade v1.3）

- 日期：2026-12-22（UTC）
- 范围：既有 10 款全部增强（角色图鉴、多结局对比回顾、章节直达、成就墙共用引擎），`/stories` 全站收集率汇总卡，全站回归。不新增游戏。
- 结论：10 款 autotest 各两轮 **49/49**；增强页面 Canvas/持久化/双语实测通过；全站 132 款门禁通过；19 条既有页面回归 0 console/page error。完整输出见各款 `<id>-enhance.md` 与 `final-check-report.md`。

## 1. 提交记录（未 push）

| 游戏 | 提交 | 增强内容 | 两轮 autotest |
|---|---|---|---|
| `glass-orchard` | `a34451a feat(game): glass-orchard character gallery, ending review and chapter replay` | 角色图鉴 / 结局回顾 / 章节直达 / 成就墙（3 Canvas 徽章） | 49/49 ×2 |
| `vanta-nine` | `9f43192 feat(game): vanta-nine character gallery, ending review and chapter replay` | 同上（共用增强引擎） | 49/49 ×2 |
| `mountain-whispers` | `0999b01 feat(game): mountain-whispers character gallery, ending review and chapter replay` | 同上 | 49/49 ×2 |
| `thirty-day-startup` | `1b766c3 feat(game): thirty-day-startup character gallery, ending review and chapter replay` | 同上 | 49/49 ×2 |
| `cat-multiverse` | `7233471 feat(game): cat-multiverse character gallery, ending review and chapter replay` | 同上 | 49/49 ×2 |
| `snowbound-manor` | `60d7164 feat(game): snowbound-manor character gallery, ending review and chapter replay` | 同上 | 49/49 ×2 |
| `sect-of-blades` | `359c7cb feat(game): sect-of-blades character gallery, ending review and chapter replay` | 同上 | 49/49 ×2 |
| `day-loop` | `9b6982f feat(game): day-loop character gallery, ending review and chapter replay` | 同上 | 49/49 ×2 |
| `last-bus` | `a4889da feat(game): last-bus character gallery, ending review and chapter replay` | 同上 | 49/49 ×2 |
| `dark-fairytales` | `612cdfc feat(game): dark-fairytales character gallery, ending review and chapter replay` | 同上 | 49/49 ×2 |
| 站点 | `49dbf26 feat(app): add site collection rate summary card to stories` | `/stories` 全站收集率汇总卡 | — |

## 2. 功能交付摘要

- **角色图鉴**：`drawPortraitCard()` Canvas 程序化立绘卡（锁定态灰度剪影+锁图标），角色名、一句话简介（`role`）、出场章节（节点 `p`/`ch` 推导）；进入节点即解锁，持久化 `{prefix}chars`。
- **多结局对比回顾**：全结局卡片，已解锁展示摘要（`desc`）与达成条件（`hint`），未解锁 `???`；展示本局/最近一局节点序列时间线（章节、节点 ID、正文摘要、结局标记），持久化 `{prefix}timeline`。
- **章节直达**：标题画面打开章节列表；已通关章节可点击从入口节点重进，未解锁章节 `disabled` + 置灰 + `aria-disabled=true`；持久化 `{prefix}chapters`。
- **成就墙**：首通 / 全结局 / 全站收集率 100% 三枚 Canvas 程序化徽章（`drawAchievementBadge()`，锁定态灰化+锁），旗舰完整展示 14 结局与全站 80 结局聚合进度。
- **`/stories` 汇总卡**：`SITE COLLECTION RATE` 卡展示总进度条、`totalCollected / 80 · percent` 与 10 款逐款完成度卡；实测 fresh 0/80 0%，写入 15 结局后 15/80 19%、glass 14/14 100%。
- **双语覆盖**：新增页面/按钮/提示全部纳入中英词典（202 键中英对齐），切换即时重绘（含面板打开时）；en 四页面 CJK 残留 0。

## 3. 验证与证据

- 强制节奏：每款完成后即时 autotest 完整输出写入 `<id>-enhance.md` §1；终检复跑输出追加 §4–5；每份证据均含双语切换实测完整 JSON、控制台与外网审计完整输出。
- 终检门禁：sync / build-list×2 / validate（132）/ sitemap（133）/ lint（0 warning）/ test（244 passed）/ build（exit 0，`dist/assets/index-BmDu3DAT.js`）全部通过。
- 全站回归：19 条既有路由渲染成功、console/page errors 为空；外部资源仅站点既有 Google Tag Manager/Analytics；游戏自身 `__NET.external=0`、外网资源 0。
- 10 款 autotest：每款新增 45–49（角色图鉴 / 结局回顾 / 章节直达 / 成就墙 / 新页面双语切换），连续两轮 49/49。
