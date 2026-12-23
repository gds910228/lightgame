# DELIVERED glass-orchard · Glass Orchard《玻璃果园》

- 类型：Story Arcade 旗舰（悬疑）+ 可复用叙事引擎样板
- 目录：`packages/games/glass-orchard/`
- localStorage 前缀：`gor.`
- 提交信息：`feat(game): glass-orchard Glass Orchard`

## 1. 引擎设计

可复用叙事引擎拆分为 6 个模块：

| 模块 | 职责 |
|---|---|
| `js/engine.js` | 纯逻辑节点图状态机：节点类型推断（ending/choice/branch/story）、`next` / `choices` / `branch` 条件跳转、变量效果与好感度钳制、`analyzeGraph` 全图校验与状态空间探索、深冻结 `graphSnapshot`、存档清洗 `sanitizeSave`、完成度计分。 |
| `js/data.js` | 独立剧情节点数据（131 节点、5 章、10 结局、4 隐藏变量 + 1 可见好感度），与引擎完全分离。 |
| `js/art.js` | Canvas 程序化场景（果园/温室/室内/山村/标本室/黎明等）与角色立绘（表情、呼吸、眨眼）。 |
| `js/audio.js` | WebAudio 合成 SFX 与 11 种 BGM 状态（按节点 `bgm` 切换），首次手势解锁，默认静音可持久化。 |
| `js/autotest.js` | `?autotest=1` 36 条断言（v1.1），含节点图遍历分支覆盖、状态空间全结局可达、输入模拟、图鉴持久化、存档/回溯、网络审计。 |
| `js/game.js` | DOM 壳层：标题/对话/选项/结局/图鉴/存档/回溯/菜单，自动存档、3 手动槽位、打字机/已读快进、上报协议、平台桥与 `window.G` 钩子。 |

叙事引擎特性：分支/跳转/条件跳转、变量与好感度、文本+立绘+场景渲染、BGM 状态切换、自动存档、3 槽手动存档、回溯到任意已读节点（不覆盖存档）、10 结局收集图鉴（localStorage 持久化）、打字机可跳过、已读文本快进、触屏+键鼠双端、断网可玩、零外部请求。

## 2. 剧情大纲

1. **第一章 · 遗嘱与雨夜**：沈夏回雾岭镇继承外婆沈砚秋的玻璃果园；遗嘱背面写着「别让第三千颗果子留在树上」；初见守园人；摘下会说话的玻璃果；工具间发现 LX-7 铜牌。
2. **第二章 · 温室里的第三人**：写有「林栀」的玻璃果、旧提灯与刻满日期的墙、标本室锁孔 LX-7、园丁的热茶与倒影中重叠的影子。
3. **第三章 · 被删去的名字**：镇档案馆被裁掉的雨夜记录、林栀字条「去问园丁」、镇民集体遗忘林栀；园丁摘帽露出林栀的脸。
4. **第四章 · 标本室**：钥匙或通风窗进入标本室；林栀自愿封存记忆的影像；外婆的录音与字条；暴雨中玻璃心出现裂纹。
5. **第五章 · 晨雾散场**：黎明玻璃果共鸣；林栀残影与外婆的信；围绕玻璃心的最终抉择，分岔至 10 个结局。

隐藏变量：`shard` 记忆碎片（0–4）、`key` 铜钥匙、`truth` 识破真相、`lamp` 旧提灯；可见 `bond` 与林栀的羁绊（-1–4）。全部 4 个隐藏变量均被条件分支引用（含第二章末 `c2_lamp_route` 与第五章 6 条终局路由）。

结局：`true_dawn` 晨雾散场、`glass_heart` 玻璃标本、`sister_return` 第七年的林栀、`morning_leave` 普通的清晨、`ash_garden` 灰烬园、`new_gardener` 新园丁、`echo_name` 回声里的名字、`leave_fog` 离开雾岭、`silent_orchard` 沉默的果园、`endless_rain` 无尽雨夜。

## 3. 节点图统计（实测）

| 指标 | 数值 |
|---|---:|
| 节点总数 | 131 |
| 分支节点（choice） | 64 |
| 分支节点占比 | 48.9% |
| 线性节点（story） | 50 |
| 条件跳转节点（branch） | 7 |
| 结局数 / 结局节点 | 10 / 10 |
| 章节数 | 5 |
| 隐藏变量影响分支数 | 4 |
| 最长路径（全节点 / 渲染节点） | 74 / 72 |
| 状态空间探索状态数 | 3066 |
| 全结局可达 / 零死路 / 零孤立 / 无假分支 | PASS |

## 4. 验证清单

- [x] `analyzeGraph`：`errors=[]`、`allEndingsReachable=true`、`orphans=[]`、`deadEnds=[]`、`stateDeadEnds=[]`、`fakeBranches=[]`、`cycles=false`。
- [x] `?autotest=1` 连续两轮 49/49 通过（v1.3 增强扩展；首轮 30 条见历史报告），`window.__BOOTERR=[]`，控制台 0 error/warning。
- [x] 零外网：`window.__NET.external=0`，资源请求仅本地 8 个文件。
- [x] 真实路径走查：43 步选择抵达 `true_dawn`；新开一局 43 步选择抵达 `leave_fog`；`gor.collect` 持久化两项并可在图鉴查看。
- [x] 输入模拟、分支覆盖、结局收集持久化、3 槽档、自动档、回溯不覆盖存档、只读 `G.graph()` 全部由 autotest 断言。
- [x] 封面 `thumbnail.jpg`：1280×720 实机剧情画面（第三章 `c3_b5` 分支）缩放至 640×360 JPEG。
- [x] 元数据 `metadata.json`：id=目录名、category 含 `Story`、英文 description/controls、缩略图相对路径。
- [ ] 人工长时间试玩与全部 10 结局逐一体验（状态搜索已证明可达，人工走查覆盖 2 条真实路径）。

## 5. v1.1 叙事集群追加

- 追加 v1.1：十章 / 205 分支节点 / 14 结局；新增分支图谱、每日挑战、作者手记、结局分享卡片与叙事成就上报；自测 49 条断言。
- 完整证据见 `glass-orchard-delivery.md`。

## 6. v1.2 双语语言包（中 / English）

- 新增 `js/lang-en.js`（English language pack）与共享 `js/i18n.js` 运行时；全部剧情节点、选项、结局、章节、变量、角色、场景、每日挑战修正、作者手记与 UI 文案均提供 en，与 `js/data.js` 中文并存。
- 标题画面 `#title-lang-zh` / `#title-lang-en` 与暂停菜单 `#menu-lang-zh` / `#menu-lang-en` 提供「中文 / English」切换，偏好写入 `localStorage` 的 `{prefix}lang`；切换即时重绘剧情/界面，不丢失节点、变量、历史与存档。
- 存档兼容：`v: 1` schema 与语言中立字段保持不变；旧中文存档的 `history[].text/speaker` 显示快照在加载时按 `nodeId` 由当前语言节点重新水合，`daily` 修正按 `modifierId` 重新本地化，旧中文存档可直接切 English 继续。
- 术语表与迁移方案详见 `packages/games/glass-orchard/DESIGN.md`。
- autotest 44 条（新增 37–44：语言包完整性、切 English、切回中文无损、偏好持久化、旧存档兼容、结局对照表、双语分享卡片、标题/暂停切换控件），连续两轮 49/49。
- 证据：`glass-orchard-i18n.md`（两轮完整输出、语言切换实测记录、外网审计）。

## 7. v1.3 增强（角色图鉴 / 多结局回顾 / 章节直达 / 成就墙）

- 新增角色图鉴（Canvas 程序化立绘卡、一句话简介、出场章节、进入剧情解锁并持久化 `{prefix}chars`）、多结局对比回顾（已解锁摘要/条件 + 本局节点时间线，持久化 `{prefix}timeline`）、章节直达（已通关章节从标题重进、未解锁置灰禁用，持久化 `{prefix}chapters`）与三徽章成就墙（Canvas 徽章）。
- 新页面与文案双语即时切换；autotest 扩展至 49 条（新增 45–49）。
- 证据：`glass-orchard-enhance.md`（即时完整 autotest、双语切换实测、控制台/外网审计），终检见 `final-check-report.md`。

