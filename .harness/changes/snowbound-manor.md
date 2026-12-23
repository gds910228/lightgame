# DELIVERED snowbound-manor · Snowbound Manor《雪困山庄》

- 类型：Story Arcade L5 悬疑（暴风雪山庄 Closed Circle，与旗舰不同手法）
- 目录：`packages/games/snowbound-manor/`
- localStorage 前缀：`sbm.`
- 提交信息：`feat(game): snowbound-manor Snowbound Manor`

## 1. 引擎设计

复用旗舰叙事引擎（`js/engine.js`、`art.js`、`audio.js`、`game.js`、`autotest.js`），数据独立于 `js/data.js`。本作采用本格封闭圆环搜证玩法：可见 `clues`（线索 0–5）、`trust`（配合 -1–2）；隐藏证物 `body / ledger / letter / alibi` 全部影响分支。第三章 `c3_mid_route` 按是否取得验尸药瓶线索切换文本分支；终局 5 个选择进入 4 条条件路由与 1 条雪盲直达结局。

## 2. 剧情大纲

- 第一章 · 封山：听雪山庄、门厅脚印、反锁书房、尸体与哮喘喷雾、温岚初检发现药瓶被换。
- 第二章 · 雪夜证词：客厅证词、裴青与遗嘱、贺川提议回房、深夜旧账本与未签字公开声明。
- 第三章 · 密室：烟道堵布、门闩线痕、验尸细节与药箱缺口、条件跳转、贺川靴底雪泥、后窗脚印与录音笔。
- 第四章 · 黎明指认：复原密室手法、贺川抢烧账本、裴青交出遗嘱、证据链核对与最终抉择。

结局 8 个：`true_verdict` 雪停之后、`evidence_win` 铁证如山、`silent_witness` 沉默的证人、`partial_truth` 未竟的推理、`family_coverup` 家族体面、`snow_trap` 雪夜对质、`wrong_accuse` 错认、`snow_blind` 雪盲。

## 3. 节点图统计（实测）

| 指标 | 数值 |
|---|---:|
| 节点总数 | 100 |
| 分支节点 | 49 |
| 分支占比 | 49.0% |
| 线性节点 | 38 |
| 条件跳转节点 | 5 |
| 结局数 | 8 |
| 章节数 | 4 |
| 隐藏变量影响分支 | 4 |
| 最长路径（全节点 / 渲染节点） | 57 / 55 |
| 状态空间探索状态数 | 1156 |
| 分支覆盖 | 全结局可达 / 零死路 / 零孤立 / 无假分支 |

## 4. 验证清单

- [x] `analyzeGraph` 无错误；8 结局全部可达。
- [x] `?autotest=1` 连续两轮 49/49 通过（v1.3 增强扩展；首轮 30 条见历史报告），控制台 0 error/warning，`__NET.external=0`。
- [x] 输入模拟、分支覆盖、结局收集持久化、3 槽存档、自动存档、回溯不覆盖存档、只读 `G.graph()` 断言全部通过。
- [x] 封面 `thumbnail.jpg` 为实机剧情截图（`c3_b3`）640×360 JPEG。
- [x] `metadata.json` 与集成管线（sync / list ×2 / validate / games.json / sitemap）完成。
- [ ] 人工逐一体验全部 8 结局（状态搜索证明可达）。

## 5. v1.1 叙事集群追加

- 追加 v1.1：分支图谱、每日挑战、作者手记、结局分享卡片与叙事成就上报；自测 49 条断言。
- 完整证据见 `snowbound-manor-delivery.md`。

## 6. v1.2 双语语言包（中 / English）

- 新增 `js/lang-en.js`（English language pack）与共享 `js/i18n.js` 运行时；全部剧情节点、选项、结局、章节、变量、角色、场景、每日挑战修正、作者手记与 UI 文案均提供 en，与 `js/data.js` 中文并存。
- 标题画面 `#title-lang-zh` / `#title-lang-en` 与暂停菜单 `#menu-lang-zh` / `#menu-lang-en` 提供「中文 / English」切换，偏好写入 `localStorage` 的 `{prefix}lang`；切换即时重绘剧情/界面，不丢失节点、变量、历史与存档。
- 存档兼容：`v: 1` schema 与语言中立字段保持不变；旧中文存档的 `history[].text/speaker` 显示快照在加载时按 `nodeId` 由当前语言节点重新水合，`daily` 修正按 `modifierId` 重新本地化，旧中文存档可直接切 English 继续。
- 术语表与迁移方案详见 `packages/games/snowbound-manor/DESIGN.md`。
- autotest 44 条（新增 37–44：语言包完整性、切 English、切回中文无损、偏好持久化、旧存档兼容、结局对照表、双语分享卡片、标题/暂停切换控件），连续两轮 49/49。
- 证据：`snowbound-manor-i18n.md`（两轮完整输出、语言切换实测记录、外网审计）。

## 7. v1.3 增强（角色图鉴 / 多结局回顾 / 章节直达 / 成就墙）

- 新增角色图鉴（Canvas 程序化立绘卡、一句话简介、出场章节、进入剧情解锁并持久化 `{prefix}chars`）、多结局对比回顾（已解锁摘要/条件 + 本局节点时间线，持久化 `{prefix}timeline`）、章节直达（已通关章节从标题重进、未解锁置灰禁用，持久化 `{prefix}chapters`）与三徽章成就墙（Canvas 徽章）。
- 新页面与文案双语即时切换；autotest 扩展至 49 条（新增 45–49）。
- 证据：`snowbound-manor-enhance.md`（即时完整 autotest、双语切换实测、控制台/外网审计），终检见 `final-check-report.md`。

