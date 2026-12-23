# 山村志怪录 · Mountain Whispers — 设计文档

> Story Arcade · L2 民俗题材。复用旗舰叙事引擎，剧情数据独立为 `js/data.js`。

## 1. 引擎与玩法设计

- 通用节点图状态机（story/choice/branch/ending），条件与效果、隐藏变量与可见好感度；场景与立绘 Canvas 程序化绘制，WebAudio 合成 BGM 状态与 SFX；自动存档、3 手动槽、已读回溯、7 结局图鉴持久化；平台桥与上报协议；`window.G` 含 `jumpTo(nodeId)` 与只读 `graph()`。
- 可见变量：`karma` 村民信任（-2–3，初始 0）。隐藏变量：`paper` 纸棺真相、`lamp` 灯中名字、`name` 看见自己的名字、`oath` 守山之约；四个隐藏变量全部被条件分支引用（`oath` 驱动第二章 `c2_oath_route` 条件跳转，其余驱动第五章终局路由）。
- 场景：进山小路、回龙村口、纸扎铺、村长家堂屋、夜山路、后山山神庙、暴雨后山、黎明村口、落雪后山等，均程序化绘制。
- 立绘：顾行（民俗学者）、阿禾（纸扎铺学徒）、七叔（老猎人）、山魈（山神影子）。

## 2. 剧情大纲

| 章节 | 标题 | 要点 |
|---|---|---|
| 第一章 | 纸棺 | 村口白幡纸人、给活人办的借寿丧礼、纸棺内的人名表与写着自己名字的纸人、半夜自己上门认门的纸棺、七叔讲述「纸、灯、山」三祭。 |
| 第二章 | 借灯 | 井台借灯传说、雨夜三下敲门、跟提灯人上山、灯骨上的名字、阿禾坦白父母名字也在灯上、自己的名字浮上灯纸。 |
| 第三章 | 山魈 | 后山山神庙与刻字山魈像、无字石碑名单、山雨骤至纸棺灯棚被吹倒、山魈现身并念出「顾行」、黎明前的最后选择。 |

结局 7 个：`three_tales` 三则志怪（真）、`borrowed_light` 借灯人（好）、`paper_effigy` 纸人归乡（好）、`mountain_keeper` 守山人（普通）、`quiet_record` 无字县志（普通）、`forgotten_name` 被忘掉的人（坏）、`dead_lantern` 灭灯（坏）。

## 3. 节点图统计（实测）

| 指标 | 数值 |
|---|---:|
| 总节点数 | 98 |
| 分支节点（choice） | 49 |
| 分支节点占比 | 50.0% |
| 线性节点（story） | 37 |
| 条件跳转节点（branch） | 5 |
| 结局数 / 结局节点 | 7 / 7 |
| 章节数 | 3 |
| 隐藏变量 / 影响分支 | 4 / 4 |
| 最长路径（全节点 / 渲染节点） | 56 / 54 |
| 状态空间探索状态数 | 1924 |
| 全结局可达 / 零死路 / 零孤立 / 无假分支 | PASS |

## 4. 验证清单

### 4.1 实测过

- [x] 节点图校验 `errors=[]`：7 结局全部可达、零孤立、零死路、零条件死路、零假分支、无环。
- [x] 浏览器 `?autotest=1` 连续 2 轮 36/36 通过。
- [x] 控制台两轮 0 error / 0 warning，`__BOOTERR=[]`。
- [x] 零外网：`__NET.external=0`，资源仅本地模块。
- [x] 实机截图 `thumbnail.jpg`：第三章 `c3_b4` 山魈现身分支画面，1280×720 缩至 640×360 JPEG。
- [x] 中文 UTF-8 渲染正常。

### 4.2 仅确认不报错（未长时间人工试玩）

- 音色与 BGM 听感；真实手机触控（已验证事件绑定与 DOM 选择路径）；7 结局人工逐一体验。

### 4.3 需人工试玩

- 文案阅读节奏与民俗氛围偏好；极端小屏排版。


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
- 语言偏好持久化于 `localStorage` 的 `mtw.lang` 键（本作前缀 `mtw.`，值为 `zh` / `en`）；初始化优先级：已保存偏好 → URL `?lang=`（站点设置中心通过 iframe 查询参数传入）→ 默认 `zh`。站点设置中心使用同一 `en` / `zh` 语言值与即时切换语义。

### 存档兼容与迁移方案

- 本作存档 schema 保持 `v: 1`，核心字段 `nodeId / vars / chapter / day / ended / endingId / history` 全部语言中立，不新增必需字段；旧中文存档可直接读取。
- 存档中的 `history[].text` / `history[].speaker` 属于显示用文案快照（旧中文存档因此包含中文）：`sanitizeSave()` 与 `restoreFromSave()` 读取时按 `nodeId` 从当前语言 `story.nodes` 重新水合文案，不依赖旧快照内容；回溯列表与存档位预览同样从当前语言节点取文。
- `daily.label` / `daily.desc` 也是显示快照：`refreshDailyVariant()` 按 `modifierId` 在当前语言 `story.dailyMods` 中重新定位标签；旧存档的日期、种子、`modifierId` 与 `effects` 保留。
- 因此中文存档在 English 模式继续游戏会显示 English，切回中文亦恢复；无需破坏性迁移，也不会修改原有数值。

### 术语表（专有名词统一）

| 中文 | English | 类型 |
|---|---|---|
| 回龙村 | Huilong Village | place |
| 顾行 | Gu Xing | character |
| 阿禾 | Ahe | character |
| 七叔 | Uncle Qi | character |
| 山魈 | Shanxiao | character |
| 纸棺 | Paper Coffin | item |
| 借灯 | Borrowed Lamp | term |
| 纸扎铺 | Paper Effigy Shop | place |
| 山神庙 | Mountain God Shrine | place |
| 后山 | Back Mountain | place |
| 纸人 | Paper Effigy | item |
| 县志 | County Gazetteer | item |
| 守山人 | Mountain Keeper | term |
| 守山之约 | Mountain Oath | term |
| 灯中名字 | Name in the Lamp | term |
| 借寿 | Borrowed Longevity | term |
| 灯纸 | Lamp Paper | item |
| 三则志怪 | Three Strange Tales | term |
| 纸鹤 | Paper Crane | item |
| 祠堂 | Ancestral Hall | place |

### v1.2 验证清单

- [x] autotest 扩展至 44 条：37 语言包完整性（全部节点/选项/结局/章节/变量/角色/场景/每日/手记 en 非空且 ≠ zh、无 CJK/fullwidth 残留）；38 切 English 界面/剧情/选项即时切换；39 切回中文无损；40 偏好持久化；41 中文旧存档兼容；42 结局对照表中英文名称与条件；43 分享卡片双语出图；44 标题/暂停菜单按钮实测。
- [x] 连续两轮 49/49 通过，控制台 0 error/warning，`__NET.external=0`。
- [x] 证据：`mountain-whispers-i18n.md`（两轮完整输出、语言切换实测记录、外网审计、术语对照）；全站汇总见 `final-check-report.md`。

## v1.3 角色图鉴 / 多结局回顾 / 章节直达 / 成就墙

- **角色图鉴**：`#btn-characters-title` 与暂停菜单打开面板；每位角色用 `drawPortraitCard()` 在 Canvas 程序化绘制立绘卡（锁定态灰度剪影 + 锁图标，未解锁显示 `???`），附一句话简介（`characters[key].role`）与出场章节（由节点 `p` 与 `ch` 推导）。进入含 `p` 的节点即解锁并写入 `localStorage` 的 `{prefix}chars`，读取时兼容历史 `read` 记录迁移。
- **多结局对比回顾**：面板列出全部结局卡（已解锁：标题 / 一句话摘要 = `desc` / 达成条件 = `hint`；未解锁：`???` + 解锁提示），并展示本局（或最近一局）节点序列时间线（章节、节点 ID、正文摘要、结局标记）。时间线持久化于 `{prefix}timeline`，回退/读档/结局都会同步；`history` 为主、无当前流程时回退最近时间线。
- **章节直达**：标题画面 `#btn-chapters-title` 打开面板；章节条目按 `chapters` 顺序展示，已通关章节可点击从该章入口节点重进，未解锁章节渲染为禁用置灰按钮（`disabled` + `aria-disabled=true`）。进入更高章节时自动标记前置章节通关，抵达结局时标记当前章节；持久化于 `{prefix}chapters`。
- **成就墙**：三类叙事成就（首通 / 全结局 / 全站收集率 100%）以 `drawAchievementBadge()` Canvas 程序化绘制徽章（金/青/粉三色，锁定态灰化加锁）；状态由本作结局收集与全站 10 款 `{prefix}collect` 聚合计算，展示逐项进度。
- **双语覆盖**：以上页面与按钮、状态、提示全部由 `js/i18n.js` 中英词典 + 当前 `localizeStory()` 数据渲染；切换语言时即使面板打开也即时重绘（`setLanguage` 末尾 `renderPanel()`）。autotest 扩展至 49 条（45–49 覆盖角色图鉴 / 结局回顾 / 章节直达 / 成就墙 / 新页面双语切换）。
- **快捷键**：`C` 角色图鉴、`R` 结局回顾、`J` 章节直达、`A` 成就墙。
- 证据见 `.harness/changes/mountain-whispers-enhance.md`。

