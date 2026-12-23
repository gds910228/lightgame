# glass-orchard · v1.2 双语语言包交付证据（Glass Orchard 玻璃果园）

- 交付目录：`packages/games/glass-orchard/`
- 采集日期：2026-12-22（UTC）
- 结论：**PASS** — autotest 连续两轮 44/44；标题/暂停菜单语言切换实测通过；切 en 后可见界面/剧情无中文残留（语言切换按钮「中文」除外）；偏好持久化与旧中文存档兼容通过；外网请求 0、控制台/页面错误为空。

## 0. 交付摘要

| 项目 | 结果 |
|---|---|
| autotest Round 1 | 44/44，fail=0，done=True |
| autotest Round 2 | 44/44，fail=0，done=True |
| 语言包 | 节点 378、选项 418、结局 14、术语 26、英文词数约 17809、`lang-en.js` 138565 bytes |
| 标题切换实测 | 初始 `zh` → 点击 English 后 `en`，标题 `GLASS ORCHARD`，可见中文残留字符数 0 |
| 游玩/菜单实测 | en 游玩界面可见中文残留 0；暂停菜单切 `zh` 再切 `en` 正常 |
| 持久化实测 | 刷新后语言 `en`，`html.lang=en`，localStorage `gor.lang=en` |
| 旧存档兼容实测 | 中文快照存档 `zhSnapshot=True` → 切 English 读取 `loaded=True`，节点 `c1_intro`，回溯中文残留 0 |
| 面板实测 | Graph CJK=0（378 节点），Notes CJK=0（4 卡），Ending CJK=0，Compare 行数=14，Share CJK=0（Canvas=True，English card=en，signature=`10f940ee`） |
| 外网/控制台审计 | external=0，externalResources=0，__BOOTERR=[]，console 长度=0，errors 长度=0 |
| 存档迁移方案 | 详见 `packages/games/glass-orchard/DESIGN.md` §v1.2；schema `v:1` 不变，`history[].text/speaker` 与 `daily.label/desc` 显示快照按节点/修正 ID 在当前语言重新水合 |

## 1. Autotest 两轮完整输出

采集方式：独立 Chromium 会话先清空 localStorage，再打开 `http://localhost:8138/glass-orchard/?autotest=1`，轮询 `window.__TEST.done === true` 后读取完整 `window.__TEST`、`__BOOTERR`、`__NET`、性能资源列表、`document.characterSet`、浏览器 console 与 page errors。

### Round 1 完整 JSON

```json
{
  "test": {
    "pass": 44,
    "fail": 0,
    "total": 44,
    "results": [
      {
        "id": "01-boot",
        "ok": true,
        "name": "启动零报错"
      },
      {
        "id": "02-finite",
        "ok": true,
        "name": "推进 120 帧后关键数值有限"
      },
      {
        "id": "03-core-math",
        "ok": true,
        "name": "核心机制数学：条件判断、效果叠加与变量钳制"
      },
      {
        "id": "04-score-progress",
        "ok": true,
        "name": "完成度计分：收集结局提高得分，进度保持 0-100 整数"
      },
      {
        "id": "05-failure",
        "ok": true,
        "name": "失败路径可达：坏结局节点进入 ending 状态"
      },
      {
        "id": "06-win",
        "ok": true,
        "name": "通关路径可达：好/真结局节点完成结局并上报"
      },
      {
        "id": "07-report-sequence",
        "ok": true,
        "name": "上报帧序 ready → progress → event/gameOver → complete"
      },
      {
        "id": "08-best-storage",
        "ok": true,
        "name": "best 纪录局部读写并恢复原值"
      },
      {
        "id": "09-input-simulation",
        "ok": true,
        "name": "输入模拟生效：空格跳字 + 数字键选择改变节点与变量"
      },
      {
        "id": "10-branch-coverage",
        "ok": true,
        "name": "分支覆盖：全部结局可达 + 零死路 + 零孤立节点 + 无假分支"
      },
      {
        "id": "11-branch-ratio",
        "ok": true,
        "name": "分支节点占比 ≥35%"
      },
      {
        "id": "12-branch-count",
        "ok": true,
        "name": "分支节点数 ≥ 200"
      },
      {
        "id": "13-chapter-count",
        "ok": true,
        "name": "章节数 ≥ 10"
      },
      {
        "id": "14-ending-count",
        "ok": true,
        "name": "结局数 ≥ 14"
      },
      {
        "id": "15-hidden-vars",
        "ok": true,
        "name": "隐藏变量影响分支 ≥ 3"
      },
      {
        "id": "16-graph-structure",
        "ok": true,
        "name": "节点图无环且最长路径可达结局"
      },
      {
        "id": "17-graph-snapshot",
        "ok": true,
        "name": "G.graph() 返回只读节点图快照且统计一致"
      },
      {
        "id": "18-save-slots",
        "ok": true,
        "name": "≥3 个手动存档位：保存后变动再读取可精确还原"
      },
      {
        "id": "19-autosave",
        "ok": true,
        "name": "自动存档随节点推进写入 localStorage"
      },
      {
        "id": "20-rollback",
        "ok": true,
        "name": "回溯到已读节点恢复状态且不覆盖任何存档"
      },
      {
        "id": "21-ending-collect-persistence",
        "ok": true,
        "name": "结局图鉴持久化：点亮→清空→再次通关恢复"
      },
      {
        "id": "22-typing-fastforward",
        "ok": true,
        "name": "打字机可跳过，已读快进开关可切换"
      },
      {
        "id": "23-audio-state",
        "ok": true,
        "name": "默认静音且 BGM 状态可切换"
      },
      {
        "id": "24-touch-dom-choice",
        "ok": true,
        "name": "触屏/键鼠双端绑定存在，DOM 点击选项可推进"
      },
      {
        "id": "25-full-playthrough",
        "ok": true,
        "name": "整局自动快进到结局无异常无 NaN"
      },
      {
        "id": "26-restart-reset",
        "ok": true,
        "name": "重新开始后节点、变量、历史复位"
      },
      {
        "id": "27-zero-external-network",
        "ok": true,
        "name": "零外网请求审计通过"
      },
      {
        "id": "28-utf8-chinese",
        "ok": true,
        "name": "UTF-8 中文文案正常渲染无替换字符"
      },
      {
        "id": "29-day-monotonic",
        "ok": true,
        "name": "按天推进（若适用）：日期覆盖且沿节点边单调不倒退"
      },
      {
        "id": "30-no-fake-branch",
        "ok": true,
        "name": "同章节选择必有可感知后果：选项目标与目标文本均不重复"
      },
      {
        "id": "31-daily-seed-two-dates",
        "ok": true,
        "name": "每日挑战种子：UTC 日期纯函数确定、双日期不同、非法日期拒绝"
      },
      {
        "id": "32-daily-start-ui",
        "ok": true,
        "name": "每日挑战开局变体生效并在界面明示"
      },
      {
        "id": "33-branch-graph-page",
        "ok": true,
        "name": "分支图谱：节点图渲染、未解锁置灰、已解锁节点点击回跳"
      },
      {
        "id": "34-author-notes-page",
        "ok": true,
        "name": "作者手记页：创作说明渲染且可开关"
      },
      {
        "id": "35-share-card",
        "ok": true,
        "name": "结局分享卡片：Canvas 渲染图鉴统计并支持下载"
      },
      {
        "id": "36-story-achievements-protocol",
        "ok": true,
        "name": "叙事成就上报：首通 / 全结局 / 收集率 100% 走站点事件协议"
      },
      {
        "id": "37-i18n-pack-completeness",
        "ok": true,
        "name": "英文语言包完整：全部节点/选项/结局/章节/UI 数据有非空 en 且 ≠ zh、无中文残留"
      },
      {
        "id": "38-i18n-ui-switch-en",
        "ok": true,
        "name": "切换 English：标题/界面/剧情/选项即时切换，en 文本非空且无中文残留"
      },
      {
        "id": "39-i18n-switch-back-lossless",
        "ok": true,
        "name": "English ↔ 中文无损切回：节点状态、历史与中文文案完整恢复"
      },
      {
        "id": "40-i18n-preference-persistence",
        "ok": true,
        "name": "语言偏好持久化：写入该款前缀 localStorage，重新读取优先"
      },
      {
        "id": "41-i18n-save-compat",
        "ok": true,
        "name": "中文存档兼容：切 English 后可读取继续，历史文案快照迁移为当前语言"
      },
      {
        "id": "42-ending-compare-table",
        "ok": true,
        "name": "结局对照表：全部结局中英文名称与达成条件对照，面板可达"
      },
      {
        "id": "43-share-card-bilingual",
        "ok": true,
        "name": "结局分享卡片：按当前语言双语渲染，zh/en 出图不同且可下载"
      },
      {
        "id": "44-i18n-title-pause-controls",
        "ok": true,
        "name": "标题画面与暂停菜单：中文/English 控件可点击切换，面板与状态不丢失"
      }
    ],
    "done": true
  },
  "booterr": [],
  "net": {
    "fetch": 0,
    "xhr": 0,
    "websocket": 0,
    "beacon": 0,
    "external": 0,
    "requests": []
  },
  "origin": "http://localhost:8138",
  "resources": [
    "http://localhost:8138/glass-orchard/static/play68.js",
    "http://localhost:8138/glass-orchard/static/play68bar.js",
    "http://localhost:8138/glass-orchard/js/game.js",
    "http://localhost:8138/glass-orchard/js/data.js",
    "http://localhost:8138/glass-orchard/js/lang-en.js",
    "http://localhost:8138/glass-orchard/js/i18n.js",
    "http://localhost:8138/glass-orchard/js/engine.js",
    "http://localhost:8138/glass-orchard/js/art.js",
    "http://localhost:8138/glass-orchard/js/audio.js",
    "http://localhost:8138/glass-orchard/js/autotest.js"
  ],
  "externalResources": [],
  "charset": "UTF-8",
  "console": "",
  "errors_cmd": ""
}
```

### Round 2 完整 JSON

```json
{
  "test": {
    "pass": 44,
    "fail": 0,
    "total": 44,
    "results": [
      {
        "id": "01-boot",
        "ok": true,
        "name": "启动零报错"
      },
      {
        "id": "02-finite",
        "ok": true,
        "name": "推进 120 帧后关键数值有限"
      },
      {
        "id": "03-core-math",
        "ok": true,
        "name": "核心机制数学：条件判断、效果叠加与变量钳制"
      },
      {
        "id": "04-score-progress",
        "ok": true,
        "name": "完成度计分：收集结局提高得分，进度保持 0-100 整数"
      },
      {
        "id": "05-failure",
        "ok": true,
        "name": "失败路径可达：坏结局节点进入 ending 状态"
      },
      {
        "id": "06-win",
        "ok": true,
        "name": "通关路径可达：好/真结局节点完成结局并上报"
      },
      {
        "id": "07-report-sequence",
        "ok": true,
        "name": "上报帧序 ready → progress → event/gameOver → complete"
      },
      {
        "id": "08-best-storage",
        "ok": true,
        "name": "best 纪录局部读写并恢复原值"
      },
      {
        "id": "09-input-simulation",
        "ok": true,
        "name": "输入模拟生效：空格跳字 + 数字键选择改变节点与变量"
      },
      {
        "id": "10-branch-coverage",
        "ok": true,
        "name": "分支覆盖：全部结局可达 + 零死路 + 零孤立节点 + 无假分支"
      },
      {
        "id": "11-branch-ratio",
        "ok": true,
        "name": "分支节点占比 ≥35%"
      },
      {
        "id": "12-branch-count",
        "ok": true,
        "name": "分支节点数 ≥ 200"
      },
      {
        "id": "13-chapter-count",
        "ok": true,
        "name": "章节数 ≥ 10"
      },
      {
        "id": "14-ending-count",
        "ok": true,
        "name": "结局数 ≥ 14"
      },
      {
        "id": "15-hidden-vars",
        "ok": true,
        "name": "隐藏变量影响分支 ≥ 3"
      },
      {
        "id": "16-graph-structure",
        "ok": true,
        "name": "节点图无环且最长路径可达结局"
      },
      {
        "id": "17-graph-snapshot",
        "ok": true,
        "name": "G.graph() 返回只读节点图快照且统计一致"
      },
      {
        "id": "18-save-slots",
        "ok": true,
        "name": "≥3 个手动存档位：保存后变动再读取可精确还原"
      },
      {
        "id": "19-autosave",
        "ok": true,
        "name": "自动存档随节点推进写入 localStorage"
      },
      {
        "id": "20-rollback",
        "ok": true,
        "name": "回溯到已读节点恢复状态且不覆盖任何存档"
      },
      {
        "id": "21-ending-collect-persistence",
        "ok": true,
        "name": "结局图鉴持久化：点亮→清空→再次通关恢复"
      },
      {
        "id": "22-typing-fastforward",
        "ok": true,
        "name": "打字机可跳过，已读快进开关可切换"
      },
      {
        "id": "23-audio-state",
        "ok": true,
        "name": "默认静音且 BGM 状态可切换"
      },
      {
        "id": "24-touch-dom-choice",
        "ok": true,
        "name": "触屏/键鼠双端绑定存在，DOM 点击选项可推进"
      },
      {
        "id": "25-full-playthrough",
        "ok": true,
        "name": "整局自动快进到结局无异常无 NaN"
      },
      {
        "id": "26-restart-reset",
        "ok": true,
        "name": "重新开始后节点、变量、历史复位"
      },
      {
        "id": "27-zero-external-network",
        "ok": true,
        "name": "零外网请求审计通过"
      },
      {
        "id": "28-utf8-chinese",
        "ok": true,
        "name": "UTF-8 中文文案正常渲染无替换字符"
      },
      {
        "id": "29-day-monotonic",
        "ok": true,
        "name": "按天推进（若适用）：日期覆盖且沿节点边单调不倒退"
      },
      {
        "id": "30-no-fake-branch",
        "ok": true,
        "name": "同章节选择必有可感知后果：选项目标与目标文本均不重复"
      },
      {
        "id": "31-daily-seed-two-dates",
        "ok": true,
        "name": "每日挑战种子：UTC 日期纯函数确定、双日期不同、非法日期拒绝"
      },
      {
        "id": "32-daily-start-ui",
        "ok": true,
        "name": "每日挑战开局变体生效并在界面明示"
      },
      {
        "id": "33-branch-graph-page",
        "ok": true,
        "name": "分支图谱：节点图渲染、未解锁置灰、已解锁节点点击回跳"
      },
      {
        "id": "34-author-notes-page",
        "ok": true,
        "name": "作者手记页：创作说明渲染且可开关"
      },
      {
        "id": "35-share-card",
        "ok": true,
        "name": "结局分享卡片：Canvas 渲染图鉴统计并支持下载"
      },
      {
        "id": "36-story-achievements-protocol",
        "ok": true,
        "name": "叙事成就上报：首通 / 全结局 / 收集率 100% 走站点事件协议"
      },
      {
        "id": "37-i18n-pack-completeness",
        "ok": true,
        "name": "英文语言包完整：全部节点/选项/结局/章节/UI 数据有非空 en 且 ≠ zh、无中文残留"
      },
      {
        "id": "38-i18n-ui-switch-en",
        "ok": true,
        "name": "切换 English：标题/界面/剧情/选项即时切换，en 文本非空且无中文残留"
      },
      {
        "id": "39-i18n-switch-back-lossless",
        "ok": true,
        "name": "English ↔ 中文无损切回：节点状态、历史与中文文案完整恢复"
      },
      {
        "id": "40-i18n-preference-persistence",
        "ok": true,
        "name": "语言偏好持久化：写入该款前缀 localStorage，重新读取优先"
      },
      {
        "id": "41-i18n-save-compat",
        "ok": true,
        "name": "中文存档兼容：切 English 后可读取继续，历史文案快照迁移为当前语言"
      },
      {
        "id": "42-ending-compare-table",
        "ok": true,
        "name": "结局对照表：全部结局中英文名称与达成条件对照，面板可达"
      },
      {
        "id": "43-share-card-bilingual",
        "ok": true,
        "name": "结局分享卡片：按当前语言双语渲染，zh/en 出图不同且可下载"
      },
      {
        "id": "44-i18n-title-pause-controls",
        "ok": true,
        "name": "标题画面与暂停菜单：中文/English 控件可点击切换，面板与状态不丢失"
      }
    ],
    "done": true
  },
  "booterr": [],
  "net": {
    "fetch": 0,
    "xhr": 0,
    "websocket": 0,
    "beacon": 0,
    "external": 0,
    "requests": []
  },
  "origin": "http://localhost:8138",
  "resources": [
    "http://localhost:8138/glass-orchard/static/play68.js",
    "http://localhost:8138/glass-orchard/static/play68bar.js",
    "http://localhost:8138/glass-orchard/js/game.js",
    "http://localhost:8138/glass-orchard/js/data.js",
    "http://localhost:8138/glass-orchard/js/lang-en.js",
    "http://localhost:8138/glass-orchard/js/i18n.js",
    "http://localhost:8138/glass-orchard/js/engine.js",
    "http://localhost:8138/glass-orchard/js/art.js",
    "http://localhost:8138/glass-orchard/js/audio.js",
    "http://localhost:8138/glass-orchard/js/autotest.js"
  ],
  "externalResources": [],
  "charset": "UTF-8",
  "console": "",
  "errors_cmd": ""
}
```

## 2. 语言切换实测记录

实测流程：清空 localStorage 启动（默认中文）→ 点击标题画面 `English` → 开始新故事并检查对白/选项/HUD → 打开暂停菜单检查语言按钮并切回 `中文`、再切 `English` → 中文存档快照 → 切 English 读取并检查回溯迁移 → 刷新页面验证偏好持久化 → 检查 English 模式下分支图谱、作者手记、结局对照表、结局页、分享卡片与下载按钮 → 读取外网审计。

### 2.1 实测记录完整 JSON

```json
{
  "game": "glass-orchard",
  "url": "http://localhost:8138/glass-orchard/",
  "prefix": "gor.",
  "initial": {
    "lang": {
      "language": "zh",
      "stored": null,
      "initial": "zh",
      "supported": [
        "zh",
        "en"
      ],
      "htmlLang": "zh-CN",
      "title": "玻璃果园",
      "hasPack": true
    },
    "titleH": "玻璃果园",
    "titleEn": "GLASS ORCHARD",
    "titleSub": "雾岭镇 · 十章悬疑互动叙事",
    "startBtn": "开始新故事",
    "stored": null,
    "titleText": "STORY ARCADE · 互动叙事 玻璃果园 GLASS ORCHARD 雾岭镇 · 十章悬疑互动叙事 外婆沈砚秋去世后，你回到多雨的雾岭镇，继承一座只在雨夜结果的玻璃果园。每一颗玻璃果里，都封着一段被人悄悄删去的记忆。七年前好友林栀失踪的那个雨夜，似乎也结在其中一颗果子里。 章节 10 · 分支节点 205 · 结局 14 最佳进度 5 · 图鉴 0/14 每日挑战 · 2026-12-22 · 旧灯未熄：旧提灯开局点亮 开始新故事 每日挑战 · 2026-12-22 继续故事 读取存档 结局图鉴 已收集结局 0 / 14 分支图谱 作者手记 结局对照表 音效：开 分享进度 返回首页 纯"
  },
  "title_after_en_click": {
    "lang": {
      "language": "en",
      "stored": "en",
      "initial": "en",
      "supported": [
        "zh",
        "en"
      ],
      "htmlLang": "en",
      "title": "GLASS ORCHARD",
      "hasPack": true
    },
    "htmlLang": "en",
    "docTitle": "GLASS ORCHARD · STORY ARCADE · INTERACTIVE NARRATIVE",
    "titleH": "GLASS ORCHARD",
    "titleEn": "STORY ARCADE · INTERACTIVE NARRATIVE",
    "titleSub": "Mistridge Town · A Ten-Chapter Interactive Suspense Story",
    "intro": "After your grandmother Shen Yanqiu passes away, you return to rainy Mistridge Town and inherit a glass orchard that bears fruit only on rainy nights. Each glass",
    "startBtn": "Start New Story",
    "buttons": [
      "btn-start:Start New Story",
      "btn-daily:Daily Challenge · 2026-12-22",
      "btn-continue:Continue Story",
      "btn-load:Load Save",
      "btn-gallery:Ending Gallery Endings collected 0 / 14",
      "btn-graph-title:Branch Graph",
      "btn-notes-title:Author's Notes",
      "btn-compare-title:Endings Guide",
      "btn-mute-title:Sound: On",
      "btn-share-title:Share Progress",
      "btn-home-title:Back to Home",
      "title-lang-zh:中文",
      "title-lang-en:English"
    ],
    "langButtons": [
      {
        "id": "title-lang-zh",
        "text": "中文",
        "pressed": "false",
        "tag": "BUTTON"
      },
      {
        "id": "title-lang-en",
        "text": "English",
        "pressed": "true",
        "tag": "BUTTON"
      }
    ],
    "visibleCjk": 0,
    "titleText": "STORY ARCADE · INTERACTIVE NARRATIVE GLASS ORCHARD STORY ARCADE · INTERACTIVE NARRATIVE Mistridge Town · A Ten-Chapter Interactive Suspense Story After your grandmother Shen Yanqiu passes away, you return to rainy Mistridge Town and inherit a glass orchard that bears fruit only on rainy nights. Each glass fruit holds a memory someone quietly erased",
    "stored": "en"
  },
  "play_en": {
    "lang": {
      "language": "en",
      "stored": "en",
      "initial": "en",
      "supported": [
        "zh",
        "en"
      ],
      "htmlLang": "en",
      "title": "GLASS ORCHARD",
      "hasPack": true
    },
    "state": {
      "nodeId": "c1_intro",
      "language": "en",
      "vars": {
        "shard": 0,
        "key": false,
        "truth": false,
        "lamp": false,
        "bond": 0
      },
      "historyLength": 1
    },
    "stageText": "Seven years later, you are standing once again at the crossroads of Mistridge Town. Rain slants across your old suitcase, and the last message on your phone is from your grandmother's lawyer: \"The Glass Orchard passes to you. Please come an",
    "speaker": "",
    "choices": [],
    "hud": "Chapter 1 · The Will and the Rainy Night Gallery 0/14 Back Save Load Gallery Graph Notes Fast-forward read: Off Sound: On Menu",
    "visibleCjk": 0,
    "visibleSample": "Chapter 1 · The Will and the Rainy Night Gallery 0/14 Back Save Load Gallery Graph Notes Fast-forward read: Off Sound: On Menu Chapter 1 Seven years later, you are standing once again at the crossroads of Mistridge Town. Rain slants across your old suitcase, and the last message on your phone is fro"
  },
  "pause_menu_en": {
    "panelTitle": "Story Menu",
    "langControls": [
      {
        "id": "menu-lang-zh",
        "text": "中文",
        "pressed": "false",
        "active": false,
        "tag": "BUTTON"
      },
      {
        "id": "menu-lang-en",
        "text": "English",
        "pressed": "true",
        "active": true,
        "tag": "BUTTON"
      }
    ],
    "menuButtons": [
      "Continue Story",
      "Manual Save",
      "Load Save",
      "Read-Node Rewind",
      "Ending Gallery",
      "Branch Graph",
      "Author's Notes",
      "Ending Share Card",
      "Endings Guide",
      "Share Current Progress",
      "Back to Title"
    ],
    "visibleCjk": 0
  },
  "pause_menu_after_zh": {
    "lang": {
      "language": "zh",
      "stored": "zh",
      "initial": "zh",
      "supported": [
        "zh",
        "en"
      ],
      "htmlLang": "zh-CN",
      "title": "玻璃果园",
      "hasPack": true
    },
    "panelTitle": "故事菜单",
    "stageText": "七年后，你再次站在雾岭镇的路口。雨丝斜斜地落在旧行李箱上，手机里最后一条消息是外婆的律师发来的：「玻璃果园由你继承，请务必亲自来看一眼。」",
    "zhActive": true,
    "titleZhPressed": "true",
    "panelStillOpen": true,
    "nodeId": "c1_intro"
  },
  "pause_menu_back_en": {
    "lang": {
      "language": "en",
      "stored": "en",
      "initial": "en",
      "supported": [
        "zh",
        "en"
      ],
      "htmlLang": "en",
      "title": "GLASS ORCHARD",
      "hasPack": true
    },
    "panelTitle": "Story Menu",
    "stageText": "Seven years later, you are standing once again at the crossroads of Mistridge Town. Rain slants across your old suitcase, and the last message on your phone is ",
    "enActive": true,
    "visibleCjk": 0,
    "panelStillOpen": true
  },
  "save_compat": {
    "saved": true,
    "loaded": true,
    "zhSnapshot": true,
    "before": {
      "nodeId": "c1_intro",
      "vars": {
        "shard": 0,
        "key": false,
        "truth": false,
        "lamp": false,
        "bond": 0
      }
    },
    "after": {
      "nodeId": "c1_intro",
      "vars": {
        "shard": 0,
        "key": false,
        "truth": false,
        "lamp": false,
        "bond": 0
      },
      "language": "en"
    },
    "stageText": "Seven years later, you are standing once again at the crossroads of Mistridge Town. Rain slants across your old suitcase, and the last message on your phone is ",
    "backlogRows": 1,
    "backlogCjk": 0,
    "stored": "en"
  },
  "after_reload": {
    "lang": {
      "language": "en",
      "stored": "en",
      "initial": "en",
      "supported": [
        "zh",
        "en"
      ],
      "htmlLang": "en",
      "title": "GLASS ORCHARD",
      "hasPack": true
    },
    "htmlLang": "en",
    "titleH": "GLASS ORCHARD",
    "stored": "en",
    "startBtn": "Start New Story"
  },
  "panels_en": {
    "graph": {
      "title": "Branch Graph",
      "nodes": 378,
      "info": "Nodes 378 · Unlocked 1 · Locked 377 · Click an unlocked node to jump back; gray nodes are still locked.",
      "cjk": 0
    },
    "notes": {
      "title": "Author's Notes",
      "cards": 4,
      "head": "Glass Orchard · Author's Notes",
      "cjk": 0
    },
    "compare": {
      "title": "Endings Guide",
      "rows": 14,
      "headers": [
        "#",
        "Chinese Name",
        "English Name",
        "Condition (Chinese)",
        "Condition (English)"
      ],
      "firstRow": [
        "1",
        "晨雾散场",
        "The Morning Mist Clears",
        "收集足够的记忆碎片，找到铜钥匙，识破真相，并让林栀愿意相信你。",
        "Collect enough memory shards, find the brass key, see through the truth, and make Lin Zhi willing to trust you."
      ],
      "info": 14
    },
    "ending": {
      "rank": "True Ending",
      "title": "The Morning Mist Clears",
      "sub": "True Ending · Memories Belong to the Living",
      "stats": "Endings collected 1 / 14 · Run score 200 · New ending unlocked",
      "cjk": 0
    },
    "sharePanel": {
      "note": "Procedurally rendered on Canvas with the ending gallery and collection stats; downloadable.",
      "hasCanvas": true,
      "hasDownload": true,
      "cjk": 0
    },
    "card": {
      "width": 900,
      "height": 1178,
      "colors": 139,
      "language": "en",
      "dataUrlLength": 177103,
      "dataUrlPrefix": "data:image/jpeg;base64,/",
      "signature": "10f940ee",
      "filename": "glass-orchard-share-card.jpg"
    }
  },
  "audit": {
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "resources": [
      "http://localhost:8138/glass-orchard/static/play68.js",
      "http://localhost:8138/glass-orchard/static/play68bar.js",
      "http://localhost:8138/glass-orchard/js/game.js",
      "http://localhost:8138/glass-orchard/js/data.js",
      "http://localhost:8138/glass-orchard/js/lang-en.js",
      "http://localhost:8138/glass-orchard/js/i18n.js",
      "http://localhost:8138/glass-orchard/js/engine.js",
      "http://localhost:8138/glass-orchard/js/art.js",
      "http://localhost:8138/glass-orchard/js/audio.js",
      "http://localhost:8138/glass-orchard/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "origin": "http://localhost:8138",
    "booterr": []
  },
  "console": "",
  "errors_cmd": ""
}
```

## 3. 外网审计完整输出

```json
{
  "language_switch_session": {
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "resources": [
      "http://localhost:8138/glass-orchard/static/play68.js",
      "http://localhost:8138/glass-orchard/static/play68bar.js",
      "http://localhost:8138/glass-orchard/js/game.js",
      "http://localhost:8138/glass-orchard/js/data.js",
      "http://localhost:8138/glass-orchard/js/lang-en.js",
      "http://localhost:8138/glass-orchard/js/i18n.js",
      "http://localhost:8138/glass-orchard/js/engine.js",
      "http://localhost:8138/glass-orchard/js/art.js",
      "http://localhost:8138/glass-orchard/js/audio.js",
      "http://localhost:8138/glass-orchard/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "origin": "http://localhost:8138",
    "booterr": []
  },
  "language_switch_console": "",
  "language_switch_errors": "",
  "autotest_round1": {
    "test": {
      "pass": 44,
      "fail": 0,
      "total": 44,
      "done": true
    },
    "booterr": [],
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "origin": "http://localhost:8138",
    "resources": [
      "http://localhost:8138/glass-orchard/static/play68.js",
      "http://localhost:8138/glass-orchard/static/play68bar.js",
      "http://localhost:8138/glass-orchard/js/game.js",
      "http://localhost:8138/glass-orchard/js/data.js",
      "http://localhost:8138/glass-orchard/js/lang-en.js",
      "http://localhost:8138/glass-orchard/js/i18n.js",
      "http://localhost:8138/glass-orchard/js/engine.js",
      "http://localhost:8138/glass-orchard/js/art.js",
      "http://localhost:8138/glass-orchard/js/audio.js",
      "http://localhost:8138/glass-orchard/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "browser_console": "",
    "browser_errors": ""
  },
  "autotest_round2": {
    "test": {
      "pass": 44,
      "fail": 0,
      "total": 44,
      "done": true
    },
    "booterr": [],
    "net": {
      "fetch": 0,
      "xhr": 0,
      "websocket": 0,
      "beacon": 0,
      "external": 0,
      "requests": []
    },
    "origin": "http://localhost:8138",
    "resources": [
      "http://localhost:8138/glass-orchard/static/play68.js",
      "http://localhost:8138/glass-orchard/static/play68bar.js",
      "http://localhost:8138/glass-orchard/js/game.js",
      "http://localhost:8138/glass-orchard/js/data.js",
      "http://localhost:8138/glass-orchard/js/lang-en.js",
      "http://localhost:8138/glass-orchard/js/i18n.js",
      "http://localhost:8138/glass-orchard/js/engine.js",
      "http://localhost:8138/glass-orchard/js/art.js",
      "http://localhost:8138/glass-orchard/js/audio.js",
      "http://localhost:8138/glass-orchard/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "browser_console": "",
    "browser_errors": ""
  }
}
```

- 全部资源均为本地 `http://localhost:8138/glass-orchard/` 静态文件，无外链。
- `__NET`：fetch / xhr / websocket / beacon 均为 0，external=0。
- 浏览器 console 输出为空；page errors 为空；`__BOOTERR=[]`。

## 4. 术语表与语言包校验

- English language pack：`packages/games/glass-orchard/js/lang-en.js`（138565 bytes）；共享运行时：`packages/games/glass-orchard/js/i18n.js`。
- 校验：`python3 .scratch/validate_translation.py glass-orchard` → nodes=378 choices=418 endings=14 glossary=26 words=17809 errors=0。
- DESIGN 术语表：`packages/games/glass-orchard/DESIGN.md` §v1.2「术语表（专有名词统一）」。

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
