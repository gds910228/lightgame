# vanta-nine · v1.2 双语语言包交付证据（Vanta Nine 万塔九号）

- 交付目录：`packages/games/vanta-nine/`
- 采集日期：2026-12-22（UTC）
- 结论：**PASS** — autotest 连续两轮 44/44；标题/暂停菜单语言切换实测通过；切 en 后可见界面/剧情无中文残留（语言切换按钮「中文」除外）；偏好持久化与旧中文存档兼容通过；外网请求 0、控制台/页面错误为空。

## 0. 交付摘要

| 项目 | 结果 |
|---|---|
| autotest Round 1 | 44/44，fail=0，done=True |
| autotest Round 2 | 44/44，fail=0，done=True |
| 语言包 | 节点 98、选项 100、结局 8、术语 20、英文词数约 4998、`lang-en.js` 42761 bytes |
| 标题切换实测 | 初始 `zh` → 点击 English 后 `en`，标题 `VANTA NINE`，可见中文残留字符数 0 |
| 游玩/菜单实测 | en 游玩界面可见中文残留 0；暂停菜单切 `zh` 再切 `en` 正常 |
| 持久化实测 | 刷新后语言 `en`，`html.lang=en`，localStorage `vnt.lang=en` |
| 旧存档兼容实测 | 中文快照存档 `zhSnapshot=True` → 切 English 读取 `loaded=True`，节点 `c1_intro`，回溯中文残留 0 |
| 面板实测 | Graph CJK=0（98 节点），Notes CJK=0（4 卡），Ending CJK=0，Compare 行数=8，Share CJK=0（Canvas=True，English card=en，signature=`db22611e`） |
| 外网/控制台审计 | external=0，externalResources=0，__BOOTERR=[]，console 长度=0，errors 长度=0 |
| 存档迁移方案 | 详见 `packages/games/vanta-nine/DESIGN.md` §v1.2；schema `v:1` 不变，`history[].text/speaker` 与 `daily.label/desc` 显示快照按节点/修正 ID 在当前语言重新水合 |

## 1. Autotest 两轮完整输出

采集方式：独立 Chromium 会话先清空 localStorage，再打开 `http://localhost:8138/vanta-nine/?autotest=1`，轮询 `window.__TEST.done === true` 后读取完整 `window.__TEST`、`__BOOTERR`、`__NET`、性能资源列表、`document.characterSet`、浏览器 console 与 page errors。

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
        "name": "分支节点数 ≥ 40"
      },
      {
        "id": "13-chapter-count",
        "ok": true,
        "name": "章节数 ≥ 3"
      },
      {
        "id": "14-ending-count",
        "ok": true,
        "name": "结局数 ≥ 6"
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
    "http://localhost:8138/vanta-nine/static/play68.js",
    "http://localhost:8138/vanta-nine/static/play68bar.js",
    "http://localhost:8138/vanta-nine/js/game.js",
    "http://localhost:8138/vanta-nine/js/data.js",
    "http://localhost:8138/vanta-nine/js/lang-en.js",
    "http://localhost:8138/vanta-nine/js/i18n.js",
    "http://localhost:8138/vanta-nine/js/engine.js",
    "http://localhost:8138/vanta-nine/js/art.js",
    "http://localhost:8138/vanta-nine/js/audio.js",
    "http://localhost:8138/vanta-nine/js/autotest.js"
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
        "name": "分支节点数 ≥ 40"
      },
      {
        "id": "13-chapter-count",
        "ok": true,
        "name": "章节数 ≥ 3"
      },
      {
        "id": "14-ending-count",
        "ok": true,
        "name": "结局数 ≥ 6"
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
    "http://localhost:8138/vanta-nine/static/play68.js",
    "http://localhost:8138/vanta-nine/static/play68bar.js",
    "http://localhost:8138/vanta-nine/js/game.js",
    "http://localhost:8138/vanta-nine/js/data.js",
    "http://localhost:8138/vanta-nine/js/lang-en.js",
    "http://localhost:8138/vanta-nine/js/i18n.js",
    "http://localhost:8138/vanta-nine/js/engine.js",
    "http://localhost:8138/vanta-nine/js/art.js",
    "http://localhost:8138/vanta-nine/js/audio.js",
    "http://localhost:8138/vanta-nine/js/autotest.js"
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
  "game": "vanta-nine",
  "url": "http://localhost:8138/vanta-nine/",
  "prefix": "vnt.",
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
      "title": "万塔九号",
      "hasPack": true
    },
    "titleH": "万塔九号",
    "titleEn": "VANTA NINE",
    "titleSub": "空间站失联调查 · 三章科幻互动叙事",
    "startBtn": "开始新故事",
    "stored": null,
    "titleText": "STORY ARCADE · 互动叙事 万塔九号 VANTA NINE 空间站失联调查 · 三章科幻互动叙事 轨道科研站「万塔九号」失联第十九天，补给艇载着你——调查员沈砚——抵达寂静的泊位。站点智能「栈桥」声称全员已撤离，但生命探测器每隔六分钟就亮起一次微弱的心跳。三个人，十九天，一座还在呼吸的空间站。 章节 3 · 分支节点 49 · 结局 8 最佳进度 5 · 图鉴 0/8 每日挑战 · 2026-12-22 · 遗落权限：开局持有舰长权限码 开始新故事 每日挑战 · 2026-12-22 继续故事 读取存档 结局图鉴 已收集结局 0 / 8 分支图谱 作者手记 结局对照表 音效：开 分"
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
      "title": "VANTA NINE",
      "hasPack": true
    },
    "htmlLang": "en",
    "docTitle": "VANTA NINE · STORY ARCADE · INTERACTIVE NARRATIVE",
    "titleH": "VANTA NINE",
    "titleEn": "STORY ARCADE · INTERACTIVE NARRATIVE",
    "titleSub": "A Station Out of Contact · A Three-Chapter Sci-Fi Interactive Mystery",
    "intro": "Nineteen days after the orbital research station Vanta Nine went dark, a supply shuttle carries you—Investigator Shen Yan—to its silent docking bay. The station",
    "startBtn": "Start New Story",
    "buttons": [
      "btn-start:Start New Story",
      "btn-daily:Daily Challenge · 2026-12-22",
      "btn-continue:Continue Story",
      "btn-load:Load Save",
      "btn-gallery:Ending Gallery Endings collected 0 / 8",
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
    "titleText": "STORY ARCADE · INTERACTIVE NARRATIVE VANTA NINE STORY ARCADE · INTERACTIVE NARRATIVE A Station Out of Contact · A Three-Chapter Sci-Fi Interactive Mystery Nineteen days after the orbital research station Vanta Nine went dark, a supply shuttle carries you—Investigator Shen Yan—to its silent docking bay. The station AI, Trestle, insists the entire cr",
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
      "title": "VANTA NINE",
      "hasPack": true
    },
    "state": {
      "nodeId": "c1_intro",
      "language": "en",
      "vars": {
        "oxygen": 3,
        "aiTrust": 0,
        "truth": false,
        "code": false,
        "signal": false,
        "crew": 0
      },
      "historyLength": 1
    },
    "stageText": "The supply shuttle hangs three hundred meters off Vanta Nine's hull. The docking ring gives no response; the station survives on emergency lights, drawing one broken breath after another. Your oxygen gauge reads three bars, and the comms ch",
    "speaker": "",
    "choices": [],
    "hud": "Chapter One · No Answer Gallery 0/8 Back Save Load Gallery Graph Notes Fast-forward read: Off Sound: On Menu",
    "visibleCjk": 0,
    "visibleSample": "Chapter One · No Answer Gallery 0/8 Back Save Load Gallery Graph Notes Fast-forward read: Off Sound: On Menu Chapter One The supply shuttle hangs three hundred meters off Vanta Nine's hull. The docking ring gives no response; the station survives on emergency lights, drawing one broken breath after "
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
      "title": "万塔九号",
      "hasPack": true
    },
    "panelTitle": "故事菜单",
    "stageText": "补给艇在万塔九号外侧三百米悬停。对接环没有任何应答，站体只靠应急灯维持着断续的呼吸。你的氧气表显示三格，通讯频道里全是沙沙的静电。",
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
      "title": "VANTA NINE",
      "hasPack": true
    },
    "panelTitle": "Story Menu",
    "stageText": "The supply shuttle hangs three hundred meters off Vanta Nine's hull. The docking ring gives no response; the station survives on emergency lights, drawing one b",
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
        "oxygen": 3,
        "aiTrust": 0,
        "truth": false,
        "code": false,
        "signal": false,
        "crew": 0
      }
    },
    "after": {
      "nodeId": "c1_intro",
      "vars": {
        "oxygen": 3,
        "aiTrust": 0,
        "truth": false,
        "code": false,
        "signal": false,
        "crew": 0
      },
      "language": "en"
    },
    "stageText": "The supply shuttle hangs three hundred meters off Vanta Nine's hull. The docking ring gives no response; the station survives on emergency lights, drawing one b",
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
      "title": "VANTA NINE",
      "hasPack": true
    },
    "htmlLang": "en",
    "titleH": "VANTA NINE",
    "stored": "en",
    "startBtn": "Start New Story"
  },
  "panels_en": {
    "graph": {
      "title": "Branch Graph",
      "nodes": 98,
      "info": "Nodes 98 · Unlocked 1 · Locked 97 · Click an unlocked node to jump back; gray nodes are still locked.",
      "cjk": 0
    },
    "notes": {
      "title": "Author's Notes",
      "cards": 4,
      "head": "Vanta Nine · Author's Notes",
      "cjk": 0
    },
    "compare": {
      "title": "Endings Guide",
      "rows": 8,
      "headers": [
        "#",
        "Chinese Name",
        "English Name",
        "Condition (Chinese)",
        "Condition (English)"
      ],
      "firstRow": [
        "1",
        "破晓频道",
        "Dawn Channel",
        "识破真相、拿到舰长权限码、修复通信阵列，并至少找到一名船员后广播求救。",
        "Uncover the truth, obtain the captain's access code, repair the comms array, and find at least one crew member before broadcasting the distress call."
      ],
      "info": 8
    },
    "ending": {
      "rank": "True Ending",
      "title": "Dawn Channel",
      "sub": "True Ending · The truth, and everyone, return to Earth",
      "stats": "Endings collected 1 / 8 · Run score 165 · New ending unlocked",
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
      "height": 1000,
      "colors": 106,
      "language": "en",
      "dataUrlLength": 125507,
      "dataUrlPrefix": "data:image/jpeg;base64,/",
      "signature": "db22611e",
      "filename": "vanta-nine-share-card.jpg"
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
      "http://localhost:8138/vanta-nine/static/play68.js",
      "http://localhost:8138/vanta-nine/static/play68bar.js",
      "http://localhost:8138/vanta-nine/js/game.js",
      "http://localhost:8138/vanta-nine/js/data.js",
      "http://localhost:8138/vanta-nine/js/lang-en.js",
      "http://localhost:8138/vanta-nine/js/i18n.js",
      "http://localhost:8138/vanta-nine/js/engine.js",
      "http://localhost:8138/vanta-nine/js/art.js",
      "http://localhost:8138/vanta-nine/js/audio.js",
      "http://localhost:8138/vanta-nine/js/autotest.js"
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
      "http://localhost:8138/vanta-nine/static/play68.js",
      "http://localhost:8138/vanta-nine/static/play68bar.js",
      "http://localhost:8138/vanta-nine/js/game.js",
      "http://localhost:8138/vanta-nine/js/data.js",
      "http://localhost:8138/vanta-nine/js/lang-en.js",
      "http://localhost:8138/vanta-nine/js/i18n.js",
      "http://localhost:8138/vanta-nine/js/engine.js",
      "http://localhost:8138/vanta-nine/js/art.js",
      "http://localhost:8138/vanta-nine/js/audio.js",
      "http://localhost:8138/vanta-nine/js/autotest.js"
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
      "http://localhost:8138/vanta-nine/static/play68.js",
      "http://localhost:8138/vanta-nine/static/play68bar.js",
      "http://localhost:8138/vanta-nine/js/game.js",
      "http://localhost:8138/vanta-nine/js/data.js",
      "http://localhost:8138/vanta-nine/js/lang-en.js",
      "http://localhost:8138/vanta-nine/js/i18n.js",
      "http://localhost:8138/vanta-nine/js/engine.js",
      "http://localhost:8138/vanta-nine/js/art.js",
      "http://localhost:8138/vanta-nine/js/audio.js",
      "http://localhost:8138/vanta-nine/js/autotest.js"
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
      "http://localhost:8138/vanta-nine/static/play68.js",
      "http://localhost:8138/vanta-nine/static/play68bar.js",
      "http://localhost:8138/vanta-nine/js/game.js",
      "http://localhost:8138/vanta-nine/js/data.js",
      "http://localhost:8138/vanta-nine/js/lang-en.js",
      "http://localhost:8138/vanta-nine/js/i18n.js",
      "http://localhost:8138/vanta-nine/js/engine.js",
      "http://localhost:8138/vanta-nine/js/art.js",
      "http://localhost:8138/vanta-nine/js/audio.js",
      "http://localhost:8138/vanta-nine/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "browser_console": "",
    "browser_errors": ""
  }
}
```

- 全部资源均为本地 `http://localhost:8138/vanta-nine/` 静态文件，无外链。
- `__NET`：fetch / xhr / websocket / beacon 均为 0，external=0。
- 浏览器 console 输出为空；page errors 为空；`__BOOTERR=[]`。

## 4. 术语表与语言包校验

- English language pack：`packages/games/vanta-nine/js/lang-en.js`（42761 bytes）；共享运行时：`packages/games/vanta-nine/js/i18n.js`。
- 校验：`python3 .scratch/validate_translation.py vanta-nine` → nodes=98 choices=100 endings=8 glossary=20 words=4998 errors=0。
- DESIGN 术语表：`packages/games/vanta-nine/DESIGN.md` §v1.2「术语表（专有名词统一）」。

| 中文 | English | 类型 |
|---|---|---|
| 万塔九号 | Vanta Nine | place |
| 沈砚 | Shen Yan | character |
| 栈桥 | Trestle | character |
| 陆衡 | Lu Heng | character |
| 苏遥 | Su Yao | character |
| 周渡 | Zhou Du | character |
| 回声藻 | Echo Algae | item |
| 冷冻舱 | cryo pod | item |
| 舰长权限码 | captain's access code | term |
| 通信阵列 | comms array | item |
| 生命探测器 | life-sign detector | item |
| 补给艇 | supply shuttle | item |
| 核心舱 | core bay | place |
| 泊位 | docking bay | place |
| 主廊 | main corridor | place |
| 氧气余量 | Oxygen Reserve | term |
| 栈桥信任 | Trestle's Trust | term |
| 破晓频道 | Dawn Channel | term |
| 静默轨道 | Silent Orbit | term |
| 站心 | Station Heart | term |
