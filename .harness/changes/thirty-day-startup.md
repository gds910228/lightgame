# DELIVERED thirty-day-startup · Thirty Days of Startup《初创三十天》

- 类型：Story Arcade L3 职场（初创公司 30 天生存记，按天推进）
- 目录：`packages/games/thirty-day-startup/`
- localStorage 前缀：`tds.`
- 提交信息：`feat(game): thirty-day-startup Thirty Days of Startup`

## 1. 引擎设计

复用旗舰叙事引擎（`js/engine.js`、`art.js`、`audio.js`、`game.js`、`autotest.js`），数据独立于 `js/data.js`。按天推进：每个节点带 `day` 字段，覆盖第 1–30 天且沿所有边单调不倒退；HUD 显示「第 N 天」，章节为五周（每章 6 天）。可见数值 `runway / product / team`；隐藏变量 `launch / investor / secret / pivot` 全部影响分支。第三章末 `c3_cash_route` 按资金条件跳转；终局 5 条路由各按隐藏变量分流。

## 2. 剧情大纲

- 第一周（1–6 天）：入职星火匣、查账/团建、面馆定制单、工资与预算冲突、老赵来电。
- 第二周（7–12 天）：定制 vs 通用、竞品抢跑、苏晴 offer、抽屉里的股权代持协议。
- 第三周（13–18 天）：尽调、上线窗口、首批用户、现金流条件跳转。
- 第四周（19–24 天）：过桥贷款/裁员、陆沉坦白、社区小店转型。
- 第五周（25–30 天）：最后冲刺、秘密摊牌、发布会最终抉择。

结局 7 个：`series_a` A 轮钟声、`acquired` 第三十天的手柄、`pivot_shop` 转角的咖啡小店、`bootstrap` 细水长流、`secret_deal` 抽屉里的协议、`burnout` 资金见底、`empty_office` 空工位。

## 3. 节点图统计（实测）

| 指标 | 数值 |
|---|---:|
| 节点总数 | 103 |
| 分支节点 | 49 |
| 分支占比 | 47.6% |
| 线性节点 | 41 |
| 条件跳转节点 | 6 |
| 结局数 | 7 |
| 章节数 | 5（30 天） |
| 隐藏变量影响分支 | 4 |
| 最长路径（全节点 / 渲染节点） | 58 / 56 |
| 状态空间探索状态数 | 4508 |
| 分支覆盖 | 全结局可达 / 零死路 / 零孤立 / 无假分支 |

## 4. 验证清单

- [x] `analyzeGraph` 无错误；7 结局全部可达；日期 1–30 全覆盖且沿边单调。
- [x] `?autotest=1` 连续两轮 49/49 通过（v1.3 增强扩展；首轮 30 条见历史报告），控制台 0 error/warning，`__NET.external=0`。
- [x] 输入模拟、分支覆盖、结局收集持久化、3 槽存档、自动存档、回溯不覆盖存档、只读 `G.graph()` 断言全部通过。
- [x] 封面 `thumbnail.jpg` 为实机剧情截图（第 21 天 `c4_b2`）640×360 JPEG。
- [x] `metadata.json` 与集成管线（sync / list ×2 / validate / games.json / sitemap）完成。
- [ ] 人工逐一体验全部 7 结局（状态搜索证明可达）。

## 5. v1.1 叙事集群追加

- 追加 v1.1：分支图谱、每日挑战、作者手记、结局分享卡片与叙事成就上报；自测 49 条断言。
- 完整证据见 `thirty-day-startup-delivery.md`。

## 6. v1.2 双语语言包（中 / English）

- 新增 `js/lang-en.js`（English language pack）与共享 `js/i18n.js` 运行时；全部剧情节点、选项、结局、章节、变量、角色、场景、每日挑战修正、作者手记与 UI 文案均提供 en，与 `js/data.js` 中文并存。
- 标题画面 `#title-lang-zh` / `#title-lang-en` 与暂停菜单 `#menu-lang-zh` / `#menu-lang-en` 提供「中文 / English」切换，偏好写入 `localStorage` 的 `{prefix}lang`；切换即时重绘剧情/界面，不丢失节点、变量、历史与存档。
- 存档兼容：`v: 1` schema 与语言中立字段保持不变；旧中文存档的 `history[].text/speaker` 显示快照在加载时按 `nodeId` 由当前语言节点重新水合，`daily` 修正按 `modifierId` 重新本地化，旧中文存档可直接切 English 继续。
- 术语表与迁移方案详见 `packages/games/thirty-day-startup/DESIGN.md`。
- autotest 44 条（新增 37–44：语言包完整性、切 English、切回中文无损、偏好持久化、旧存档兼容、结局对照表、双语分享卡片、标题/暂停切换控件），连续两轮 49/49。
- 证据：`thirty-day-startup-i18n.md`（两轮完整输出、语言切换实测记录、外网审计）。

## 7. v1.3 增强（角色图鉴 / 多结局回顾 / 章节直达 / 成就墙）

- 新增角色图鉴（Canvas 程序化立绘卡、一句话简介、出场章节、进入剧情解锁并持久化 `{prefix}chars`）、多结局对比回顾（已解锁摘要/条件 + 本局节点时间线，持久化 `{prefix}timeline`）、章节直达（已通关章节从标题重进、未解锁置灰禁用，持久化 `{prefix}chapters`）与三徽章成就墙（Canvas 徽章）。
- 新页面与文案双语即时切换；autotest 扩展至 49 条（新增 45–49）。
- 证据：`thirty-day-startup-enhance.md`（即时完整 autotest、双语切换实测、控制台/外网审计），终检见 `final-check-report.md`。

