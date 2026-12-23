# DELIVERED vanta-nine · Vanta Nine《万塔九号》

- 类型：Story Arcade L1 科幻（空间站失联调查）
- 目录：`packages/games/vanta-nine/`
- localStorage 前缀：`vnt.`
- 提交信息：`feat(game): vanta-nine Vanta Nine`

## 1. 引擎设计

复用旗舰叙事引擎：`js/engine.js`（节点图状态机、条件/效果、全图校验与状态空间探索、冻结 `graphSnapshot`）、`js/art.js`（程序化场景与立绘）、`js/audio.js`（WebAudio BGM 状态与 SFX）、`js/game.js`（UI/输入/存档/回溯/图鉴/上报/G 钩子）、`js/autotest.js`（v1.3 共 49 条断言）。剧情数据独立在 `js/data.js`。

特色：可见资源 `oxygen`（氧气）与 `aiTrust`（栈桥信任）；隐藏变量 `truth`（真相）、`code`（舰长权限码）、`signal`（通信修复）、`crew`（找到的船员数），全部影响分支与结局；第二章氧气耗尽触发 `c2_air_route` 条件跳转文本分歧。

## 2. 剧情大纲

- 第一章 · 无人应答：泊位对接、站点智能栈桥、漂浮咖啡杯、被微陨石撕开的通信阵列、黑匣子警告。
- 第二章 · 静默舱段：医疗舱权限卡、中继器、三具冷冻舱（苏遥、周渡、空置的第三舱）、氧气检查、栈桥承认回声藻、核心过载。
- 第三章 · 九号回响：核心舱回声藻、陆衡日志、唤醒周渡、栈桥坦白、倒计时中的最终抉择。

结局 8 个：`open_channel` 破晓频道、`silent_orbit` 静默轨道、`station_heart` 站心、`bridge_keep` 新栈桥、`sleeper_echo` 一人份的黎明、`lonely_return` 孤独返航、`signal_ghost` 幽灵信标、`vanta_silence` 万塔永夜。

## 3. 节点图统计（实测）

| 指标 | 数值 |
|---|---:|
| 节点总数 | 98 |
| 分支节点 | 49 |
| 分支占比 | 50.0% |
| 线性节点 | 37 |
| 条件跳转节点 | 4 |
| 结局数 | 8 |
| 章节数 | 3 |
| 隐藏变量影响分支 | 4 |
| 最长路径（全节点 / 渲染节点） | 56 / 54 |
| 状态空间探索状态数 | 5721 |
| 分支覆盖 | 全结局可达 / 零死路 / 零孤立 / 无假分支 |

## 4. 验证清单

- [x] `analyzeGraph` 无错误；8 结局全部可达。
- [x] `?autotest=1` 连续两轮 49/49 通过（v1.3 增强扩展；首轮 30 条见历史报告），控制台 0 error/warning，`__NET.external=0`。
- [x] 输入模拟、分支覆盖、结局收集持久化、3 槽存档、自动存档、回溯不覆盖存档、只读 `G.graph()` 断言全部通过。
- [x] 封面 `thumbnail.jpg` 为实机剧情截图（`c2_b3` 冷冻舱分支）640×360 JPEG。
- [x] `metadata.json`：id=目录名、category 含 `Story`、英文描述/操作、相对缩略图路径。
- [x] 集成管线：sync-games / build:games:list ×2 / validate:games 全绿，games.json 与 sitemap.xml 均含本款。
- [ ] 人工逐一体验全部 8 结局（状态搜索证明可达）。

## 5. v1.1 叙事集群追加

- 追加 v1.1：分支图谱、每日挑战、作者手记、结局分享卡片与叙事成就上报；自测 49 条断言。
- 完整证据见 `vanta-nine-delivery.md`。

## 6. v1.2 双语语言包（中 / English）

- 新增 `js/lang-en.js`（English language pack）与共享 `js/i18n.js` 运行时；全部剧情节点、选项、结局、章节、变量、角色、场景、每日挑战修正、作者手记与 UI 文案均提供 en，与 `js/data.js` 中文并存。
- 标题画面 `#title-lang-zh` / `#title-lang-en` 与暂停菜单 `#menu-lang-zh` / `#menu-lang-en` 提供「中文 / English」切换，偏好写入 `localStorage` 的 `{prefix}lang`；切换即时重绘剧情/界面，不丢失节点、变量、历史与存档。
- 存档兼容：`v: 1` schema 与语言中立字段保持不变；旧中文存档的 `history[].text/speaker` 显示快照在加载时按 `nodeId` 由当前语言节点重新水合，`daily` 修正按 `modifierId` 重新本地化，旧中文存档可直接切 English 继续。
- 术语表与迁移方案详见 `packages/games/vanta-nine/DESIGN.md`。
- autotest 44 条（新增 37–44：语言包完整性、切 English、切回中文无损、偏好持久化、旧存档兼容、结局对照表、双语分享卡片、标题/暂停切换控件），连续两轮 49/49。
- 证据：`vanta-nine-i18n.md`（两轮完整输出、语言切换实测记录、外网审计）。

## 7. v1.3 增强（角色图鉴 / 多结局回顾 / 章节直达 / 成就墙）

- 新增角色图鉴（Canvas 程序化立绘卡、一句话简介、出场章节、进入剧情解锁并持久化 `{prefix}chars`）、多结局对比回顾（已解锁摘要/条件 + 本局节点时间线，持久化 `{prefix}timeline`）、章节直达（已通关章节从标题重进、未解锁置灰禁用，持久化 `{prefix}chapters`）与三徽章成就墙（Canvas 徽章）。
- 新页面与文案双语即时切换；autotest 扩展至 49 条（新增 45–49）。
- 证据：`vanta-nine-enhance.md`（即时完整 autotest、双语切换实测、控制台/外网审计），终检见 `final-check-report.md`。

