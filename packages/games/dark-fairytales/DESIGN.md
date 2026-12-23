# 黑暗童话集 · Dark Fairytales — 设计文档

> Story Arcade · 童话新编题材。复用旗舰叙事引擎，剧情数据独立为 `js/data.js`。

## 1. 引擎与玩法设计

- 通用节点图状态机、隐藏变量与可见数值；Canvas 程序化场景与立绘；WebAudio BGM/SFX；自动存档、3 手动槽、已读回溯、8 结局图鉴持久化；平台桥与上报协议；`window.G` 含 `jumpTo(nodeId)` 与只读 `graph()`。
- 叙事集群通用功能：**分支图谱**（已解锁节点可点击回跳、未解锁置灰）、**每日挑战**（UTC 日期 `seedFromDate` 纯函数开局修正并在 UI 明示）、**作者手记**页、**结局分享卡片**（Canvas 可下载）、**叙事成就上报**（首通/全结局/收集率 100%）。
- 可见变量：`pages` 改写页数（0–3）、`mercy` 仁慈（-1–2）。隐藏变量：`quill` 羽毛笔、`original` 原版书页、`name` 真名、`candle` 蜡烛；全部影响终局。
- 场景：旧图书馆、森林书页、沉睡城堡、人鱼的海、糖果屋。立绘：苏梨、小红帽、狼先生、纺锤女巫、人鱼公主、糖果屋女巫。

## 2. 剧情大纲

| 章节 | 标题 | 要点 |
|---|---|---|
| 第一章 | 小红帽的篮子 | 闭馆后四本童话滑落、森林岔路、没寄出的信、狼先生的森林条例、外婆的空屋。 |
| 第二章 | 睡美人的纺锤 | 停在午夜的城堡、纺锤女巫的「诅咒」、公主的半睁双眼、百年结局的改写页、银线与蜡烛。 |
| 第三章 | 人鱼公主的刀 | 以声换腿的契约、短刀与真名、海边女巫、叫出「汐」的名字、晨光中的选择。 |
| 第四章 | 糖果屋的炉火 | 糖霜小屋、面包房女巫玛尔塔、炉火里的旧书、孩子们自己写下的结尾、天亮前归还四本书。 |

结局 8 个：`rewrite_dawn` 重写黎明（真）、`original_end` 原版结局（好）、`storyteller` 新的说书人（好）、`burn_books` 焚书（普通）、`ink_sea` 墨海（普通）、`dark_pages` 黑页（坏）、`silent_library` 无声图书馆（坏）、`lost_child` 走失的读者（坏）。

## 3. 节点图统计（实测）

| 指标 | 数值 |
|---|---:|
| 总节点数 | 98 |
| 分支节点（choice） | 49 |
| 分支节点占比 | 50.0% |
| 线性节点（story） | 36 |
| 条件跳转节点（branch） | 5 |
| 结局数 / 结局节点 | 8 / 8 |
| 章节数 | 4 |
| 隐藏变量 / 影响分支 | 4 / 4 |
| 最长路径（全节点 / 渲染节点） | 55 / 54 |
| 状态空间探索状态数 | 2287 |
| 全结局可达 / 零死路 / 零孤立 / 无假分支 | PASS |

## 4. 验证清单

### 4.1 实测过

- [x] 节点图校验 `errors=[]`：8 结局全部可达、零孤立、零死路、零条件死路、零假分支、无环。
- [x] 浏览器 `?autotest=1` 连续 2 轮 36/36 通过。
- [x] 控制台两轮 0 error / 0 warning，`__BOOTERR=[]`。
- [x] 零外网：`__NET.external=0`，资源仅本地模块。
- [x] 实机截图 `thumbnail.jpg`：第二章 `c2_b2` 纺锤女巫塔楼分支画面，1280×720 缩至 640×360 JPEG。
- [x] 中文 UTF-8 渲染正常。

### 4.2 仅确认不报错（未长时间人工试玩）

- 音色与 BGM 听感；真实手机触控（已验证绑定与 DOM 选择）；8 结局人工逐一体验。

### 4.3 需人工试玩

- 童话新编文案口味与四章节奏；极端小屏排版。

## v1.2 双语语言包（中 / English）

### 语言包架构与切换

- 中文原稿保留在 `js/data.js`；English language pack 独立在 `js/lang-en.js`，导出 `EN_PACK`，包含全部节点正文、选项、结局标题/副标题/描述/提示、章节、变量、角色、场景、每日挑战修正、作者手记、界面词典与术语表。
- 共享运行时 `js/i18n.js` 提供 `normalizeLang()`、`localizeStory()`、`uiText()` 与中英 UI 字典；`localizeStory(base, EN_PACK, 'en')` 仅生成显示层对象，不改动节点 ID、变量、效果、条件等逻辑数据。
- 标题画面 `#title-lang-zh` / `#title-lang-en` 与暂停菜单 `#menu-lang-zh` / `#menu-lang-en` 均提供「中文 / English」切换按钮（`aria-pressed` 标示当前项，按钮可键盘聚焦与触屏点击；另支持 `L` 键切换）。
- 切换后立即重绘标题、HUD、对白、选项、章节横幅、结局页、图鉴、存档位、回溯、菜单、分支图谱、作者手记、分享卡片、结局对照表，并更新 `<html lang>`、`document.title` 与画布无障碍标签；不重置当前节点、变量、历史或存档。
- 语言偏好持久化于 `localStorage` 的 `fai.lang` 键（本作前缀 `fai.`，值为 `zh` / `en`）；初始化优先级：已保存偏好 → URL `?lang=`（站点设置中心通过 iframe 查询参数传入）→ 默认 `zh`。站点设置中心使用同一 `en` / `zh` 语言值与即时切换语义。

### 存档兼容与迁移方案

- 本作存档 schema 保持 `v: 1`，核心字段 `nodeId / vars / chapter / day / ended / endingId / history` 全部语言中立，不新增必需字段；旧中文存档可直接读取。
- 存档中的 `history[].text` / `history[].speaker` 属于显示用文案快照（旧中文存档因此包含中文）：`sanitizeSave()` 与 `restoreFromSave()` 读取时按 `nodeId` 从当前语言 `story.nodes` 重新水合文案，不依赖旧快照内容；回溯列表与存档位预览同样从当前语言节点取文。
- `daily.label` / `daily.desc` 也是显示快照：`refreshDailyVariant()` 按 `modifierId` 在当前语言 `story.dailyMods` 中重新定位标签；旧存档的日期、种子、`modifierId` 与 `effects` 保留。
- 因此中文存档在 English 模式继续游戏会显示 English，切回中文亦恢复；无需破坏性迁移，也不会修改原有数值。

### 术语表（专有名词统一）

| 中文 | English | 类型 |
|---|---|---|
| 苏梨 | Su Li | character |
| 小红帽 | Little Red Riding Hood | character |
| 狼先生 | Mr. Wolf | character |
| 纺锤女巫 | The Spindle Witch | character |
| 人鱼公主 | The Mermaid Princess | character |
| 糖果屋女巫 | The Candy House Witch | character |
| 女巫 | The Sea Witch | character |
| 薇拉 | Vera | character |
| 汐 | Xi | character |
| 玛尔塔 | Marta | character |
| 汉塞尔 | Hansel | character |
| 格蕾特 | Gretel | character |
| 旧图书馆 | The Old Library | place |
| 森林 | The Forest | place |
| 沉睡城堡 | The Sleeping Castle | place |
| 人鱼的海 | The Mermaid's Sea | place |
| 糖果屋 | The Candy House | place |
| 面包房 | The Bakery | place |
| 原版书页 | Original Pages | item |
| 羽毛笔 | Quill | item |
| 蜡烛 | Candle | item |
| 改写页 | Rewrite Pages | item |
| 真名 | True Name | term |
| 契约 | The Contract | term |
| 黑暗童话 | Dark Fairy Tales | term |
| 重写黎明 | Rewriting Dawn | term |

### v1.2 验证清单

- [x] autotest 扩展至 44 条：37 语言包完整性（全部节点/选项/结局/章节/变量/角色/场景/每日/手记 en 非空且 ≠ zh、无 CJK/fullwidth 残留）；38 切 English 界面/剧情/选项即时切换；39 切回中文无损；40 偏好持久化；41 中文旧存档兼容；42 结局对照表中英文名称与条件；43 分享卡片双语出图；44 标题/暂停菜单按钮实测。
- [x] 连续两轮 49/49 通过，控制台 0 error/warning，`__NET.external=0`。
- [x] 证据：`dark-fairytales-i18n.md`（两轮完整输出、语言切换实测记录、外网审计、术语对照）；全站汇总见 `final-check-report.md`。

## v1.3 角色图鉴 / 多结局回顾 / 章节直达 / 成就墙

- **角色图鉴**：`#btn-characters-title` 与暂停菜单打开面板；每位角色用 `drawPortraitCard()` 在 Canvas 程序化绘制立绘卡（锁定态灰度剪影 + 锁图标，未解锁显示 `???`），附一句话简介（`characters[key].role`）与出场章节（由节点 `p` 与 `ch` 推导）。进入含 `p` 的节点即解锁并写入 `localStorage` 的 `{prefix}chars`，读取时兼容历史 `read` 记录迁移。
- **多结局对比回顾**：面板列出全部结局卡（已解锁：标题 / 一句话摘要 = `desc` / 达成条件 = `hint`；未解锁：`???` + 解锁提示），并展示本局（或最近一局）节点序列时间线（章节、节点 ID、正文摘要、结局标记）。时间线持久化于 `{prefix}timeline`，回退/读档/结局都会同步；`history` 为主、无当前流程时回退最近时间线。
- **章节直达**：标题画面 `#btn-chapters-title` 打开面板；章节条目按 `chapters` 顺序展示，已通关章节可点击从该章入口节点重进，未解锁章节渲染为禁用置灰按钮（`disabled` + `aria-disabled=true`）。进入更高章节时自动标记前置章节通关，抵达结局时标记当前章节；持久化于 `{prefix}chapters`。
- **成就墙**：三类叙事成就（首通 / 全结局 / 全站收集率 100%）以 `drawAchievementBadge()` Canvas 程序化绘制徽章（金/青/粉三色，锁定态灰化加锁）；状态由本作结局收集与全站 10 款 `{prefix}collect` 聚合计算，展示逐项进度。
- **双语覆盖**：以上页面与按钮、状态、提示全部由 `js/i18n.js` 中英词典 + 当前 `localizeStory()` 数据渲染；切换语言时即使面板打开也即时重绘（`setLanguage` 末尾 `renderPanel()`）。autotest 扩展至 49 条（45–49 覆盖角色图鉴 / 结局回顾 / 章节直达 / 成就墙 / 新页面双语切换）。
- **快捷键**：`C` 角色图鉴、`R` 结局回顾、`J` 章节直达、`A` 成就墙。
- 证据见 `.harness/changes/dark-fairytales-enhance.md`。

