# DELIVERED dark-fairytales · Dark Fairytales

- 类型：Story Arcade L 童话新编（黑暗童话集）
- 目录：`packages/games/dark-fairytales/`
- localStorage 前缀：`fai.`
- 提交信息：`feat(game): dark-fairytales Dark Fairytales`

## 1. 引擎设计

复用 Story Arcade 叙事引擎（`js/engine.js`、`art.js`、`audio.js`、`game.js`、`autotest.js`），剧情数据独立在 `js/data.js`。包含分支/条件跳转/变量、自动存档、3 手动槽、已读回溯、结局图鉴持久化、分支图谱（已解锁可点击回跳/未解锁置灰）、UTC 日期种子每日挑战、作者手记、Canvas 结局分享卡片与叙事成就事件上报。自测套件共 44 条断言。

## 2. 剧情大纲

旧图书馆四本童话：小红帽、睡美人、人鱼、糖果屋，5 条终局路线 8 结局。

节点图统计：98 节点 / 49 分支（50.0%）/ 8 结局 / 4 章 / 隐藏变量 quill、original、name、candle。

## 3. 交付验证

- `analyzeGraph`：全结局可达、零死路、零孤立、无假分支、无环。
- `?autotest=1` 连续两轮 49/49 通过；控制台 0 error/warning；零外网请求。
- 完整两轮 autotest 输出、门禁输出、控制台/外网审计与节点图详细统计见 `dark-fairytales-delivery.md`。
- 封面 `thumbnail.jpg` 为 1280×720 实机剧情分支截图缩放 640×360 JPEG。

## 6. v1.2 双语语言包（中 / English）

- 新增 `js/lang-en.js`（English language pack）与共享 `js/i18n.js` 运行时；全部剧情节点、选项、结局、章节、变量、角色、场景、每日挑战修正、作者手记与 UI 文案均提供 en，与 `js/data.js` 中文并存。
- 标题画面 `#title-lang-zh` / `#title-lang-en` 与暂停菜单 `#menu-lang-zh` / `#menu-lang-en` 提供「中文 / English」切换，偏好写入 `localStorage` 的 `{prefix}lang`；切换即时重绘剧情/界面，不丢失节点、变量、历史与存档。
- 存档兼容：`v: 1` schema 与语言中立字段保持不变；旧中文存档的 `history[].text/speaker` 显示快照在加载时按 `nodeId` 由当前语言节点重新水合，`daily` 修正按 `modifierId` 重新本地化，旧中文存档可直接切 English 继续。
- 术语表与迁移方案详见 `packages/games/dark-fairytales/DESIGN.md`。
- autotest 44 条（新增 37–44：语言包完整性、切 English、切回中文无损、偏好持久化、旧存档兼容、结局对照表、双语分享卡片、标题/暂停切换控件），连续两轮 49/49。
- 证据：`dark-fairytales-i18n.md`（两轮完整输出、语言切换实测记录、外网审计）。

## 7. v1.3 增强（角色图鉴 / 多结局回顾 / 章节直达 / 成就墙）

- 新增角色图鉴（Canvas 程序化立绘卡、一句话简介、出场章节、进入剧情解锁并持久化 `{prefix}chars`）、多结局对比回顾（已解锁摘要/条件 + 本局节点时间线，持久化 `{prefix}timeline`）、章节直达（已通关章节从标题重进、未解锁置灰禁用，持久化 `{prefix}chapters`）与三徽章成就墙（Canvas 徽章）。
- 新页面与文案双语即时切换；autotest 扩展至 49 条（新增 45–49）。
- 证据：`dark-fairytales-enhance.md`（即时完整 autotest、双语切换实测、控制台/外网审计），终检见 `final-check-report.md`。

