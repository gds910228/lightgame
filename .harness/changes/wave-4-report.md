# Wave 4 追加需求交付报告（Story Arcade v1.1）

- 日期：2026-12-22（UTC）
- 范围：新增 4 款叙事游戏 + 既有 6 款 v1.1 扩展 + 站点 `/stories` 与叙事成就集成
- 结论：全部通过；每款独立 commit，仅提交未 push。完整门禁、两轮 autotest、控制台/外网审计与节点图原始输出见各款 `<id>-delivery.md`，全站汇总见 `final-check-report.md`。

## 1. 新增 4 款（独立闭环）

| 游戏 | 提交 | 章节 | 节点 | 分支 | 结局 | 两轮 autotest | 节点图 |
|---|---|---:|---:|---:|---:|---|---|
| `sect-of-blades` Sect of Blades《门派恩怨录》 | `0e95e65 feat(game): sect-of-blades Sect of Blades` | 3 | 95 | 49（51.6%） | 7 | 36/36、36/36 | 全结局可达，0 错误 |
| `day-loop` The Nth Day《同一天的第 N 次轮回》 | `64ef57a feat(game): day-loop The Nth Day` | 3 | 96 | 49（51.0%） | 7 | 36/36、36/36 | 全结局可达，0 错误 |
| `last-bus` The Last Bus《末班车》 | `63c6319 feat(game): last-bus The Last Bus` | 3 | 95 | 49（51.6%） | 7 | 36/36、36/36 | 全结局可达，0 错误 |
| `dark-fairytales` Dark Fairytales《黑暗童话集》 | `22f0f5f feat(game): dark-fairytales Dark Fairytales` | 4 | 98 | 49（50.0%） | 8 | 36/36、36/36 | 全结局可达，0 错误 |

- localStorage 前缀：`wud.` / `lop.` / `bus.` / `fai.`，互不冲突。
- 每款均含：分支图谱、UTC 日期种子每日挑战、作者手记、Canvas 结局分享卡片、叙事成就上报、36 条 autotest、G 钩子、DESIGN.md、metadata、实机缩略图、`<id>.md` 与 `<id>-delivery.md`。

## 2. 既有 6 款 v1.1 升级

| 游戏 | 提交 | 章节 | 节点 | 分支 | 结局 | 两轮 autotest |
|---|---|---:|---:|---:|---:|---|
| `glass-orchard` Glass Orchard《玻璃果园》 | `d671c15 feat(game): glass-orchard story arcade v1.1` | 10 | 378 | 205（54.2%） | 14 | 36/36、36/36 |
| `vanta-nine` Vanta Nine《万塔九号》 | `99ef9dd feat(game): vanta-nine story arcade v1.1` | 3 | 98 | 49（50.0%） | 8 | 36/36、36/36 |
| `mountain-whispers` Mountain Whispers《山村志怪录》 | `3d88931 feat(game): mountain-whispers story arcade v1.1` | 3 | 98 | 49（50.0%） | 7 | 36/36、36/36 |
| `thirty-day-startup` Thirty Days of Startup《初创三十天》 | `f7c5464 feat(game): thirty-day-startup story arcade v1.1` | 5 | 103 | 49（47.6%） | 7 | 36/36、36/36 |
| `cat-multiverse` Cat's Multiverse《猫的多重宇宙》 | `da3e006 feat(game): cat-multiverse story arcade v1.1` | 4 | 96 | 49（51.0%） | 7 | 36/36、36/36 |
| `snowbound-manor` Snowbound Manor《雪困山庄》 | `664c790 feat(game): snowbound-manor story arcade v1.1` | 4 | 100 | 49（49.0%） | 8 | 36/36、36/36 |

- 6 款与原 4 款新作合计 10 款，全部接入：分支图谱、每日挑战、作者手记、结局分享卡片、叙事成就上报；autotest 扩展至 36 条（31–36 为追加断言）。
- 旗舰额外扩写至 10 章、205 分支节点、14 结局，全部结局可达。

## 3. 站点集成

- 提交：`f70e670 feat(app): add stories landing page and narrative achievements`
- `/stories` 落地页按 `Story` 分类展示 10 款游戏、各款结局收集进度与总图鉴完成度；Header 与 MobileMenu 加入口。
- 站点叙事成就：`Story First Clear`、`Every Ending`、`Story Arcade 100%`，通过 `lightgame:report` 的 `progress`/`event` 帧上报；端到端验证见 `final-check-report.md` §3.3。
- 集成产物：`games.json` 132 条、`sitemap.xml` 133 URL、`dist/games` 132 款、单元测试 244 通过、lint/build 全绿。
