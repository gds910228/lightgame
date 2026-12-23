# 玻璃果园 · Glass Orchard — 设计文档

> Story Arcade 旗舰作品 & 可复用叙事引擎样板。纯前端 vanilla JS / DOM / Canvas / WebAudio，运行时零外部请求。

## 1. 引擎设计（`js/engine.js`，可复用）

- **节点图状态机**：`STORY.nodes` 以对象存储节点；节点类型由字段推断：`ending`（结局节点）、`choices`（分支节点）、`branch`（条件跳转节点）、其余为 `story`（线性叙述节点）。
- **分支 / 跳转 / 条件跳转**：`next` 线性推进；`choices[].next` 分支；`branch` 节点按 `if` 条件依次求值，命中即跳，否则走 `else`。
- **变量与好感度**：`vars` 声明初始值、上下界、是否隐藏。效果中数值为增量并钳制到 `[min, max]`，布尔/字符串为赋值。
- **文本 / 立绘 / 场景渲染**：`art.js` 全程序化 Canvas 绘制，含果园、温室、室内、老井、城镇、标本室等场景与带表情/呼吸/眨眼的人物立绘。
- **BGM 状态切换**：`audio.js` 使用 WebAudio 合成，按节点 `bgm` 切换；首次用户手势后创建 AudioContext，默认静音并持久化。
- **自动存档 / 多槽手存档 / 回溯**：每次进入节点写 `gor.auto`；3 个手动槽 `gor.slots`；回溯面板可回退任意已读节点，且**不写入自动存档、不触碰手动槽位**。
- **结局收集图鉴**：`gor.collect` 持久化已点亮结局；图鉴展示已解锁标题/说明与未解锁提示。
- **打字机 / 已读快进**：文本逐字显示可点击/空格跳过；已读节点存 `gor.read`；开启「快进已读」后已读文本瞬时显示并可在非测试模式自动推进。
- **平台桥与上报**：`static/play68*.js` 自包含实现 `window.parent.handleGlobalShare(score)`、`parent.location.href='/'` 返回首页，保留 `goHome / clickMore / dp_share / play68_share` 别名；上报 `ready → progress → event/gameOver → complete`，progress/event 携带 `data` 对象以对接站点协议；叙事得分按已收集结局数与章节进度计算。
- **G 调试钩子**：`window.G` 暴露 `err/step/upd/press/setNoAuto/setReportTarget/state`，叙事扩展 `jumpTo(nodeId)` 与只读 `graph()`，另有 `startDaily/dailyInfo/shareCard/downloadShareCard/graphJumpTo/notes/storage/audio/engine/bridge`。
- **自测套件**：`?autotest=1` → `window.__TEST = {pass, fail, total, results, done}`，共 36 条断言（前 8 条强制 + 输入模拟 + 分支覆盖 + 图鉴持久化 + 每日挑战双日期 + 分支图谱 + 作者手记 + 分享卡片 + 成就事件上报）。

### 叙事集群追加功能（v1.1）

- **分支图谱**：SVG 按章节列渲染全部节点与连线，已解锁节点可点击回跳（优先回溯当前历史，否则跳转），未解锁节点置灰不可点。
- **每日挑战**：`seedFromDate(dateStr)` 为纯函数，严格校验 UTC 日期并输出 32 位哈希；`getDailyVariant` 从 `story.dailyMods` 选开局修正，界面显示日期与修正标签；不使用 `Math.random`。
- **作者手记**：标题/HUD/菜单可进入，展示创作缘起、章节结构、分支设计思路与实现备注，触屏与键盘可达。
- **结局分享卡片**：Canvas 程序化渲染标题、收集统计、全部结局图鉴（已解锁/未解锁），支持下载 JPEG。
- **叙事成就上报**：结局时上报 `story:ending_unlocked`，首次通关上报 `story:first_clear`，集齐全部结局上报 `story:all_endings` 与 `story:collection_100`，站点成就系统据此解锁「首通 / 全结局 / 收集率 100%」三类成就。

## 2. 剧情大纲（十章 · 14 结局）

舞台：多雨的雾岭镇与外婆沈砚秋留下的「听雨玻璃果园」。玻璃果封存镇民自愿删除的记忆，七年前好友林栀在雨夜失踪，只留下一名沉默的「园丁」。

| 章节 | 标题 | 剧情要点 |
|---|---|---|
| 第一章 | 遗嘱与雨夜 | 归乡继承果园；遗嘱背面的字、初见园丁、会说话的玻璃果、LX-7 铜牌。 |
| 第二章 | 温室里的第三人 | 写有「林栀」的玻璃果、旧提灯与刻满日期的墙、标本室锁孔、园丁的热茶与倒影。 |
| 第三章 | 被删去的名字 | 档案馆被裁镇志、林栀字条「别让外婆把第三千颗果子封上」、镇民遗忘、园丁摘帽露出林栀的脸。 |
| 第四章 | 标本室 | 钥匙或通风窗进入标本室；林栀自愿封存影像、外婆的录音、暴雨中玻璃心第一道裂纹。 |
| 第五章 | 地窖与旧井 | 温室后墙下的地窖、贴名字的玻璃罐、老井里的星光、第三千颗原始记录、藤椅与外婆录音机。 |
| 第六章 | 镇上的雨 | 旧水道通往雾岭镇；王婶的豆腐摊与玻璃灯、老邮差七年未寄信、钟楼停在 02:17、七年前幻影。 |
| 第七章 | 外婆的账本 | 老宅书房三十年账本、阿远与三十年前山洪、十九片蓝花瓣、夏夏的旧木箱、外婆录音。 |
| 第八章 | 玻璃温室的夜 | 悬空玻璃果、林栀残影与园丁的两半、玻璃心记忆回流、旧提灯点亮、镇民提灯而来。 |
| 第九章 | 雨停之前 | 果园门口十九盏灯、园丁交出长剪、镇民选择取回记忆、林栀完整归来、外婆最后的话、班车与信。 |
| 第十章 | 晨雾散场 | 黎明前玻璃果共鸣；围绕玻璃心的最终抉择，通向 14 个结局。 |

**隐藏变量（均影响分支）**：`shard`（记忆碎片 0–4）、`key`（铜钥匙）、`truth`（识破真相）、`lamp`（旧提灯）；可见 `bond`（与林栀羁绊 -1–4）。

**结局（14）**：`true_dawn` 晨雾散场（真）、`glass_heart` 玻璃标本（好）、`sister_return` 第七年的林栀（好）、`morning_leave` 普通的清晨（好）、`ash_garden` 灰烬园（普通）、`new_gardener` 新园丁（普通）、`echo_name` 回声里的名字（普通）、`leave_fog` 离开雾岭（坏）、`silent_orchard` 沉默的果园（坏）、`endless_rain` 无尽雨夜（坏）、`moon_garden` 月下果园（隐藏）、`paper_lantern` 纸灯长明（好）、`fading_ink` 褪色的字迹（普通）、`last_orchard` 最后的果园（坏）。

## 3. 节点图统计（`node .scratch/validate-story.mjs packages/games/glass-orchard` 实测）

| 指标 | 数值 |
|---|---:|
| 总节点数 | 378 |
| 分支节点数（choice 节点） | 205 |
| 分支节点占比 | 54.2%（≥35%） |
| 线性叙述节点（story） | 149 |
| 条件跳转节点（branch） | 10 |
| 结局节点 / 结局定义 | 14 / 14 |
| 章节数 | 10 |
| 隐藏变量 / 影响分支的隐藏变量 | 4 / 4 |
| 最长路径（含条件节点，节点数） | 220 |
| 最长路径（仅渲染节点，节点数） | 218 |
| 状态空间探索状态数 | 8528 |
| 全结局可达 / 零死路 / 零孤立节点 / 无假分支 | 全部通过 |

## 4. 验证清单

### 4.1 实测过

- [x] 节点图静态校验：`errors=[]`，378 节点、205 分支（54.2%）、10 章、14 结局全部可达、0 孤立、0 死路、0 条件死路、0 假分支、0 缺失目标、无环。
- [x] 浏览器 `?autotest=1` 连续 2 轮 36/36 通过（含每日挑战双日期、分支图谱点击回跳、作者手记、分享卡片、成就事件）。
- [x] 浏览器控制台：两轮 0 error / 0 warning（`window.__BOOTERR=[]`）。
- [x] 零外网请求：`window.__NET.external=0`、`requests=[]`；资源仅本地模块。
- [x] 结局收集持久化、3 槽存档、自动存档、回溯不覆盖存档、输入模拟、只读 `G.graph()` 均通过断言。
- [x] 实机截图 `thumbnail.jpg`：1280×720 实机剧情画面缩放 640×360 JPEG；标题页截图验证通过。
- [x] 中文显示：`document.characterSet=UTF-8`，无替换字符。

### 4.2 仅确认不报错（未长时间人工试玩）

- 音效实际听感与 BGM 循环听感。
- 移动端真机触控手势（已验证 pointerdown、DOM 选项点击路径与响应式布局）。
- 14 个结局的完整人工流程（状态搜索证明全部可达）。

### 4.3 需人工试玩

- 14 个结局的文案体验与节奏偏好；极端窄屏/横屏设备文字可读性。

## v1.2 双语语言包（中 / English）

### 语言包架构与切换

- 中文原稿保留在 `js/data.js`；English language pack 独立在 `js/lang-en.js`，导出 `EN_PACK`，包含全部节点正文、选项、结局标题/副标题/描述/提示、章节、变量、角色、场景、每日挑战修正、作者手记、界面词典与术语表。
- 共享运行时 `js/i18n.js` 提供 `normalizeLang()`、`localizeStory()`、`uiText()` 与中英 UI 字典；`localizeStory(base, EN_PACK, 'en')` 仅生成显示层对象，不改动节点 ID、变量、效果、条件等逻辑数据。
- 标题画面 `#title-lang-zh` / `#title-lang-en` 与暂停菜单 `#menu-lang-zh` / `#menu-lang-en` 均提供「中文 / English」切换按钮（`aria-pressed` 标示当前项，按钮可键盘聚焦与触屏点击；另支持 `L` 键切换）。
- 切换后立即重绘标题、HUD、对白、选项、章节横幅、结局页、图鉴、存档位、回溯、菜单、分支图谱、作者手记、分享卡片、结局对照表，并更新 `<html lang>`、`document.title` 与画布无障碍标签；不重置当前节点、变量、历史或存档。
- 语言偏好持久化于 `localStorage` 的 `gor.lang` 键（本作前缀 `gor.`，值为 `zh` / `en`）；初始化优先级：已保存偏好 → URL `?lang=`（站点设置中心通过 iframe 查询参数传入）→ 默认 `zh`。站点设置中心使用同一 `en` / `zh` 语言值与即时切换语义。

### 存档兼容与迁移方案

- 本作存档 schema 保持 `v: 1`，核心字段 `nodeId / vars / chapter / day / ended / endingId / history` 全部语言中立，不新增必需字段；旧中文存档可直接读取。
- 存档中的 `history[].text` / `history[].speaker` 属于显示用文案快照（旧中文存档因此包含中文）：`sanitizeSave()` 与 `restoreFromSave()` 读取时按 `nodeId` 从当前语言 `story.nodes` 重新水合文案，不依赖旧快照内容；回溯列表与存档位预览同样从当前语言节点取文。
- `daily.label` / `daily.desc` 也是显示快照：`refreshDailyVariant()` 按 `modifierId` 在当前语言 `story.dailyMods` 中重新定位标签；旧存档的日期、种子、`modifierId` 与 `effects` 保留。
- 因此中文存档在 English 模式继续游戏会显示 English，切回中文亦恢复；无需破坏性迁移，也不会修改原有数值。

### 术语表（专有名词统一）

| 中文 | English | 类型 |
|---|---|---|
| 沈夏 | Shen Xia | character |
| 夏夏 | Xiaxia | character |
| 林栀 | Lin Zhi | character |
| 沈砚秋 | Shen Yanqiu | character |
| 园丁 | Gardener | character |
| 王婶 | Aunt Wang | character |
| 阿远 | A Yuan | character |
| 雾岭镇 | Mistridge Town | place |
| 雾岭 | Mistridge | place |
| 玻璃果园 | Glass Orchard | place |
| 玻璃温室 | Glass Greenhouse | place |
| 标本室 | Specimen Room | place |
| 地窖 | Cellar | place |
| 老井 | Old Well | place |
| 镇档案馆 | Town Archive | place |
| 回龙旧巷 | Huilong Old Lane | place |
| 玻璃果 | Glass Fruit | item |
| 玻璃树 | Glass Tree | item |
| 玻璃心 | Glass Heart | item |
| 铜钥匙 | Brass Key | item |
| 旧提灯 | Old Lantern | item |
| 记忆碎片 | Memory Shard | item |
| 第三千颗 | Three Thousandth | item |
| 守园人 | Orchard Keeper | term |
| 记忆回流 | Memory Return | term |
| 羁绊 | Bond | term |

### v1.2 验证清单

- [x] autotest 扩展至 44 条：37 语言包完整性（全部节点/选项/结局/章节/变量/角色/场景/每日/手记 en 非空且 ≠ zh、无 CJK/fullwidth 残留）；38 切 English 界面/剧情/选项即时切换；39 切回中文无损；40 偏好持久化；41 中文旧存档兼容；42 结局对照表中英文名称与条件；43 分享卡片双语出图；44 标题/暂停菜单按钮实测。
- [x] 连续两轮 49/49 通过，控制台 0 error/warning，`__NET.external=0`。
- [x] 证据：`glass-orchard-i18n.md`（两轮完整输出、语言切换实测记录、外网审计、术语对照）；全站汇总见 `final-check-report.md`。

### 旗舰专属：结局对照表与双语分享卡片

- 标题画面与暂停菜单均提供「结局对照表 / Endings Guide」入口；面板逐行列出全部 14 个结局的**中文名称、English Name、中文达成条件、English condition**，通过 `G.comparePageInfo()` 可读取结构化行数据；autotest 42 校验全部行。
- 结局分享卡片 `buildShareCardCanvas()` 按当前 `lang` 取标题、UI、结局名称/提示语、锁定占位与页脚；`G.shareCard()` 返回 `language` 与 `signature`，autotest 43 验证 zh/en 出图不同、尺寸一致、含可下载按钮。

## v1.3 角色图鉴 / 多结局回顾 / 章节直达 / 成就墙

- **角色图鉴**：`#btn-characters-title` 与暂停菜单打开面板；每位角色用 `drawPortraitCard()` 在 Canvas 程序化绘制立绘卡（锁定态灰度剪影 + 锁图标，未解锁显示 `???`），附一句话简介（`characters[key].role`）与出场章节（由节点 `p` 与 `ch` 推导）。进入含 `p` 的节点即解锁并写入 `localStorage` 的 `{prefix}chars`，读取时兼容历史 `read` 记录迁移。
- **多结局对比回顾**：面板列出全部结局卡（已解锁：标题 / 一句话摘要 = `desc` / 达成条件 = `hint`；未解锁：`???` + 解锁提示），并展示本局（或最近一局）节点序列时间线（章节、节点 ID、正文摘要、结局标记）。时间线持久化于 `{prefix}timeline`，回退/读档/结局都会同步；`history` 为主、无当前流程时回退最近时间线。
- **章节直达**：标题画面 `#btn-chapters-title` 打开面板；章节条目按 `chapters` 顺序展示，已通关章节可点击从该章入口节点重进，未解锁章节渲染为禁用置灰按钮（`disabled` + `aria-disabled=true`）。进入更高章节时自动标记前置章节通关，抵达结局时标记当前章节；持久化于 `{prefix}chapters`。
- **成就墙**：三类叙事成就（首通 / 全结局 / 全站收集率 100%）以 `drawAchievementBadge()` Canvas 程序化绘制徽章（金/青/粉三色，锁定态灰化加锁）；状态由本作结局收集与全站 10 款 `{prefix}collect` 聚合计算，展示逐项进度。
- **双语覆盖**：以上页面与按钮、状态、提示全部由 `js/i18n.js` 中英词典 + 当前 `localizeStory()` 数据渲染；切换语言时即使面板打开也即时重绘（`setLanguage` 末尾 `renderPanel()`）。autotest 扩展至 49 条（45–49 覆盖角色图鉴 / 结局回顾 / 章节直达 / 成就墙 / 新页面双语切换）。
- **快捷键**：`C` 角色图鉴、`R` 结局回顾、`J` 章节直达、`A` 成就墙。
- 证据见 `.harness/changes/glass-orchard-enhance.md`。

