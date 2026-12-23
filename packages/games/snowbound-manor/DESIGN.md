# 雪困山庄 · Snowbound Manor — 设计文档

> Story Arcade · L5 悬疑（与旗舰不同的本格封闭圆环 / 暴风雪山庄手法）。复用旗舰叙事引擎，剧情数据独立为 `js/data.js`。

## 1. 引擎与玩法设计

- 通用节点图状态机（story/choice/branch/ending）、隐藏证据变量与可见线索值、条件路由；Canvas 程序化场景（封山雪路、山庄大厅、壁炉客厅、书房、客房、后窗雪地、黎明大厅）与立绘（沈观、秦伯、裴青、温岚、贺川）；WebAudio BGM 状态与 SFX；自动存档、3 手动槽、已读回溯、8 结局图鉴持久化；平台桥与上报协议；`window.G` 含 `jumpTo(nodeId)` 与只读 `graph()`。
- 与旗舰《玻璃果园》的差异：旗舰是记忆/心理悬疑与状态变量选择；本作采用**本格封闭圆环（Closed Circle）**结构——暴雪封山、密室命案、限定嫌疑人与可验证的物证链（药瓶/验尸、旧账本、遗嘱录音、雪地脚印与不在场），最终以「证据是否充分 + 指认对象」决定结局，玩法侧重搜证与推理而非记忆碎片。
- 可见数值：`clues` 线索（0–5）、`trust` 众人配合（-1–2）。隐藏证物：`body` 验尸与药瓶、`ledger` 旧账本、`letter` 遗嘱与录音、`alibi` 雪地脚印与不在场；四个隐藏变量全部影响中段条件跳转（`c3_mid_route`）与终局 4 条路由。
- 每个抉择节点至少 2 个选项、选项目标与目标文本互不相同；全图无环、无死路、无孤立节点。

## 2. 剧情大纲

推理小说家沈观受邀来到听雪山庄，暴雪封山。主人裴鹤年死在反锁的书房，哮喘喷雾滚落在地。你需要在雪停前查清药瓶、烟道、门闩线与后窗脚印的真相。

| 章节 | 标题 | 要点 |
|---|---|---|
| 第一章 | 封山 | 门厅雪泥脚印、书房门反锁、尸体与喷雾、温岚初检发现药瓶被换。 |
| 第二章 | 雪夜证词 | 停电烛光下的证词、裴青提及遗嘱、贺川提议各自回房、深夜旧账本与未签字声明。 |
| 第三章 | 密室 | 烟道堵布、门闩线痕、温岚验尸细节与药箱缺口、`c3_mid_route` 条件跳转、贺川靴底雪泥、后窗脚印与录音笔。 |
| 第四章 | 黎明指认 | 复盘密室手法、贺川抢烧账本、裴青交出遗嘱、证据链核对与最终指认。 |

结局 8 个：`true_verdict` 雪停之后（真）、`evidence_win` 铁证如山（好）、`silent_witness` 沉默的证人（好）、`partial_truth` 未竟的推理（普通）、`family_coverup` 家族体面（普通）、`snow_trap` 雪夜对质（普通）、`wrong_accuse` 错认（坏）、`snow_blind` 雪盲（坏）。

## 3. 节点图统计（实测）

| 指标 | 数值 |
|---|---:|
| 总节点数 | 100 |
| 分支节点（choice） | 49 |
| 分支节点占比 | 49.0% |
| 线性节点（story） | 38 |
| 条件跳转节点（branch） | 5 |
| 结局数 / 结局节点 | 8 / 8 |
| 章节数 | 4 |
| 隐藏变量 / 影响分支 | 4 / 4 |
| 最长路径（全节点 / 渲染节点） | 57 / 55 |
| 状态空间探索状态数 | 1156 |
| 全结局可达 / 零死路 / 零孤立 / 无假分支 | PASS |

## 4. 验证清单

### 4.1 实测过

- [x] 节点图校验 `errors=[]`：8 结局全部可达、零孤立、零死路、零条件死路、零假分支、无环。
- [x] 浏览器 `?autotest=1` 连续 2 轮 36/36 通过。
- [x] 控制台两轮 0 error / 0 warning，`__BOOTERR=[]`。
- [x] 零外网：`__NET.external=0`；资源仅本地模块。
- [x] 实机截图 `thumbnail.jpg`：第三章 `c3_b3` 壁炉客厅贺川发难分支画面，1280×720 缩至 640×360 JPEG。
- [x] 中文 UTF-8 渲染正常。

### 4.2 仅确认不报错（未长时间人工试玩）

- 音色与 BGM 听感；真实手机触控（已验证绑定与 DOM 选择）；8 结局人工逐一体验。

### 4.3 需人工试玩

- 推理难度与线索公平性体验；极端小屏排版。


## 5. 叙事集群追加功能（v1.1）

- **分支图谱**：按章节渲染 SVG 节点图，已解锁（已读）节点可点击回跳，未解锁节点置灰不可点；已由 autotest 第 33 条断言。
- **每日挑战**：`seedFromDate(dateStr)` UTC 日期纯函数选择 `dailyMods` 开局变体，标题页与 HUD 明示日期和修正；双日期确定性由 autotest 第 31/32 条断言。
- **作者手记**：标题/HUD/菜单可打开创作说明与分支设计思路，触屏与键盘可达（autotest 第 34 条）。
- **结局分享卡片**：Canvas 渲染结局图鉴与收集统计，面板内可下载 JPEG（autotest 第 35 条）。
- **叙事成就上报**：通关、全结局、收集率 100% 分别上报 `story:first_clear` / `story:all_endings` / `story:collection_100` 事件并携带 progress data，接入站内成就系统（autotest 第 36 条）。
- **自测套件**：共 36 条断言，前 8 条强制 + 输入模拟 + 分支覆盖 + 图鉴持久化 + 上述新增功能断言；连续两轮全过。

## v1.2 双语语言包（中 / English）

### 语言包架构与切换

- 中文原稿保留在 `js/data.js`；English language pack 独立在 `js/lang-en.js`，导出 `EN_PACK`，包含全部节点正文、选项、结局标题/副标题/描述/提示、章节、变量、角色、场景、每日挑战修正、作者手记、界面词典与术语表。
- 共享运行时 `js/i18n.js` 提供 `normalizeLang()`、`localizeStory()`、`uiText()` 与中英 UI 字典；`localizeStory(base, EN_PACK, 'en')` 仅生成显示层对象，不改动节点 ID、变量、效果、条件等逻辑数据。
- 标题画面 `#title-lang-zh` / `#title-lang-en` 与暂停菜单 `#menu-lang-zh` / `#menu-lang-en` 均提供「中文 / English」切换按钮（`aria-pressed` 标示当前项，按钮可键盘聚焦与触屏点击；另支持 `L` 键切换）。
- 切换后立即重绘标题、HUD、对白、选项、章节横幅、结局页、图鉴、存档位、回溯、菜单、分支图谱、作者手记、分享卡片、结局对照表，并更新 `<html lang>`、`document.title` 与画布无障碍标签；不重置当前节点、变量、历史或存档。
- 语言偏好持久化于 `localStorage` 的 `sbm.lang` 键（本作前缀 `sbm.`，值为 `zh` / `en`）；初始化优先级：已保存偏好 → URL `?lang=`（站点设置中心通过 iframe 查询参数传入）→ 默认 `zh`。站点设置中心使用同一 `en` / `zh` 语言值与即时切换语义。

### 存档兼容与迁移方案

- 本作存档 schema 保持 `v: 1`，核心字段 `nodeId / vars / chapter / day / ended / endingId / history` 全部语言中立，不新增必需字段；旧中文存档可直接读取。
- 存档中的 `history[].text` / `history[].speaker` 属于显示用文案快照（旧中文存档因此包含中文）：`sanitizeSave()` 与 `restoreFromSave()` 读取时按 `nodeId` 从当前语言 `story.nodes` 重新水合文案，不依赖旧快照内容；回溯列表与存档位预览同样从当前语言节点取文。
- `daily.label` / `daily.desc` 也是显示快照：`refreshDailyVariant()` 按 `modifierId` 在当前语言 `story.dailyMods` 中重新定位标签；旧存档的日期、种子、`modifierId` 与 `effects` 保留。
- 因此中文存档在 English 模式继续游戏会显示 English，切回中文亦恢复；无需破坏性迁移，也不会修改原有数值。

### 术语表（专有名词统一）

| 中文 | English | 类型 |
|---|---|---|
| 沈观 | Shen Guan | character |
| 秦伯 | Old Qin | character |
| 裴青 | Pei Qing | character |
| 温岚 | Wen Lan | character |
| 贺川 | He Chuan | character |
| 裴鹤年 | Pei Henian | character |
| 听雪山庄 | Snowbound Manor | place |
| 书房 | The Study | place |
| 壁炉客厅 | Fireside Parlor | place |
| 后窗雪地 | Snowy Yard | place |
| 烟道 | The Flue | place |
| 哮喘喷雾 | Asthma Inhaler | item |
| 旧账本 | Old Ledger | item |
| 遗嘱录音 | Recorded Will | item |
| 雪地脚印 | Snow Footprints | item |
| 密室 | Locked Room | term |
| 不在场证明 | Alibi | term |
| 旧案公开条款 | Old Case Disclosure Clause | term |

### v1.2 验证清单

- [x] autotest 扩展至 44 条：37 语言包完整性（全部节点/选项/结局/章节/变量/角色/场景/每日/手记 en 非空且 ≠ zh、无 CJK/fullwidth 残留）；38 切 English 界面/剧情/选项即时切换；39 切回中文无损；40 偏好持久化；41 中文旧存档兼容；42 结局对照表中英文名称与条件；43 分享卡片双语出图；44 标题/暂停菜单按钮实测。
- [x] 连续两轮 49/49 通过，控制台 0 error/warning，`__NET.external=0`。
- [x] 证据：`snowbound-manor-i18n.md`（两轮完整输出、语言切换实测记录、外网审计、术语对照）；全站汇总见 `final-check-report.md`。

## v1.3 角色图鉴 / 多结局回顾 / 章节直达 / 成就墙

- **角色图鉴**：`#btn-characters-title` 与暂停菜单打开面板；每位角色用 `drawPortraitCard()` 在 Canvas 程序化绘制立绘卡（锁定态灰度剪影 + 锁图标，未解锁显示 `???`），附一句话简介（`characters[key].role`）与出场章节（由节点 `p` 与 `ch` 推导）。进入含 `p` 的节点即解锁并写入 `localStorage` 的 `{prefix}chars`，读取时兼容历史 `read` 记录迁移。
- **多结局对比回顾**：面板列出全部结局卡（已解锁：标题 / 一句话摘要 = `desc` / 达成条件 = `hint`；未解锁：`???` + 解锁提示），并展示本局（或最近一局）节点序列时间线（章节、节点 ID、正文摘要、结局标记）。时间线持久化于 `{prefix}timeline`，回退/读档/结局都会同步；`history` 为主、无当前流程时回退最近时间线。
- **章节直达**：标题画面 `#btn-chapters-title` 打开面板；章节条目按 `chapters` 顺序展示，已通关章节可点击从该章入口节点重进，未解锁章节渲染为禁用置灰按钮（`disabled` + `aria-disabled=true`）。进入更高章节时自动标记前置章节通关，抵达结局时标记当前章节；持久化于 `{prefix}chapters`。
- **成就墙**：三类叙事成就（首通 / 全结局 / 全站收集率 100%）以 `drawAchievementBadge()` Canvas 程序化绘制徽章（金/青/粉三色，锁定态灰化加锁）；状态由本作结局收集与全站 10 款 `{prefix}collect` 聚合计算，展示逐项进度。
- **双语覆盖**：以上页面与按钮、状态、提示全部由 `js/i18n.js` 中英词典 + 当前 `localizeStory()` 数据渲染；切换语言时即使面板打开也即时重绘（`setLanguage` 末尾 `renderPanel()`）。autotest 扩展至 49 条（45–49 覆盖角色图鉴 / 结局回顾 / 章节直达 / 成就墙 / 新页面双语切换）。
- **快捷键**：`C` 角色图鉴、`R` 结局回顾、`J` 章节直达、`A` 成就墙。
- 证据见 `.harness/changes/snowbound-manor-enhance.md`。

