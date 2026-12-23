# thirty-day-startup · v1.3 三项增强交付证据（Thirty Days of Startup 初创三十天）

- 交付目录：`packages/games/thirty-day-startup/`
- 采集日期：2026-12-22（UTC）
- 交付状态：**EVIDENCE COMPLETE** — 角色图鉴 / 多结局对比回顾 / 章节直达（全系列）+ 成就墙（共用引擎，旗舰完整展示）已完成；三项增强后即时 autotest 完整输出、控制台与外网审计、双语切换实测记录齐备。

## 0. 增强交付摘要

| 项目 | 结果 |
|---|---|
| 三项增强后即时 autotest | 49/49，fail=0，done=True（完整输出见 §1） |
| 角色图鉴 | 角色卡 5 位，Canvas 立绘卡 5 张，setup 后解锁 2 位；持久化 `${prefix}chars` |
| 多结局对比回顾 | 7 个结局卡片，本局时间线 1 节点；持久化 `${prefix}timeline` |
| 章节直达 | 章节 5 个，已通关 5 个（可重进），未解锁 0 个（置灰禁用）；持久化 `${prefix}chapters` |
| 成就墙 | Canvas 徽章 3 枚（first_clear, all_endings, collection_100），已解锁 1 枚 |
| 双语实测 | zh 页面标题 `角色图鉴` / `多结局对比回顾` / `章节直达` / `成就墙`；en 页面 CJK 残留 = 0/0/0/0；面板打开时即时切换 en→zh→en 通过；刷新后语言 `en` |
| 控制台/外网审计 | language-switch session：external=0，externalResources=0，__BOOTERR=[]，console=0，errors=0；autotest session：0 / 0 |

## 1. 三项增强完成后即时运行 autotest 完整输出

采集方式：独立 Chromium 会话先清空 localStorage，再打开 `http://localhost:8138/thirty-day-startup/?autotest=1`，轮询 `window.__TEST.done === true` 后读取完整 `window.__TEST`、`__BOOTERR`、`__NET`、性能资源列表、`document.characterSet`、浏览器 console 与 page errors。

```json
{
  "test": {
    "pass": 49,
    "fail": 0,
    "total": 49,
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
        "name": "章节数 ≥ 5"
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
      },
      {
        "id": "45-character-gallery",
        "ok": true,
        "name": "角色图鉴：Canvas 立绘卡、简介/出场章节、随剧情解锁并持久化"
      },
      {
        "id": "46-ending-review",
        "ok": true,
        "name": "多结局对比回顾：已解锁摘要/达成条件 + 本局节点时间线回顾与持久化"
      },
      {
        "id": "47-chapter-select",
        "ok": true,
        "name": "章节直达：未解锁置灰禁用，已通关章节从标题直接重进并持久化"
      },
      {
        "id": "48-achievement-wall",
        "ok": true,
        "name": "成就墙：首通/全结局/收集率三类徽章 Canvas 展示与状态联动"
      },
      {
        "id": "49-enhance-bilingual",
        "ok": true,
        "name": "新增页面双语即时切换：角色图鉴/结局回顾/章节直达/成就墙与标题入口"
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
    "http://localhost:8138/thirty-day-startup/static/play68.js",
    "http://localhost:8138/thirty-day-startup/static/play68bar.js",
    "http://localhost:8138/thirty-day-startup/js/game.js",
    "http://localhost:8138/thirty-day-startup/js/data.js",
    "http://localhost:8138/thirty-day-startup/js/lang-en.js",
    "http://localhost:8138/thirty-day-startup/js/i18n.js",
    "http://localhost:8138/thirty-day-startup/js/engine.js",
    "http://localhost:8138/thirty-day-startup/js/art.js",
    "http://localhost:8138/thirty-day-startup/js/audio.js",
    "http://localhost:8138/thirty-day-startup/js/autotest.js"
  ],
  "externalResources": [],
  "charset": "UTF-8",
  "console": "",
  "errors_cmd": ""
}
```

## 2. 双语切换实测记录

实测流程：清空 localStorage → 推进解锁角色（进入角色节点）、通关前置章节（进入末章节点）、抵达结局并生成本局路径 → 标题画面按钮打开角色图鉴/结局回顾/章节直达/成就墙（中文）→ 点击标题 `English` → 逐页检查英文页面、无中文残留与 Canvas 数据 → 打开角色图鉴面板时即时切换 en→zh→en → 刷新验证语言与三类进度持久化 → 采集外网/控制台审计。

```json
{
  "game": "thirty-day-startup",
  "url": "http://localhost:8138/thirty-day-startup/",
  "prefix": "tds.",
  "initial": {
    "lang": "zh",
    "titleH": "初创三十天",
    "newTitleButtons": [
      "角色图鉴",
      "结局回顾",
      "章节直达",
      "成就墙"
    ],
    "storageKeys": {
      "lang": null,
      "chars": null,
      "chapters": null,
      "timeline": null
    }
  },
  "setup": {
    "charUnlocked": "[\"lu\",\"zhou\"]",
    "chapters": "[1,2,3,4,5]",
    "timeline": "{\"nodes\":[\"end_series_a\"],\"endingId\":\"series_a\"}",
    "charInfo": {
      "total": 5,
      "unlocked": 2,
      "rows": [
        {
          "key": "zhou",
          "unlocked": true,
          "name": "周野",
          "role": "临时负责人 · 产品合伙人",
          "chapters": [
            1,
            2,
            3,
            4,
            5
          ],
          "chapterLabels": [
            "第一周",
            "第二周",
            "第三周",
            "第四周",
            "第五周"
          ]
        },
        {
          "key": "lu",
          "unlocked": true,
          "name": "陆沉",
          "role": "星火匣创始人 · CEO",
          "chapters": [
            1,
            2,
            3,
            4,
            5
          ],
          "chapterLabels": [
            "第一周",
            "第二周",
            "第三周",
            "第四周",
            "第五周"
          ]
        },
        {
          "key": "su",
          "unlocked": false,
          "name": "",
          "role": "",
          "chapters": [
            1,
            2,
            3,
            4,
            5
          ],
          "chapterLabels": [
            "第一周",
            "第二周",
            "第三周",
            "第四周",
            "第五周"
          ]
        },
        {
          "key": "zhao",
          "unlocked": false,
          "name": "",
          "role": "",
          "chapters": [
            1,
            2,
            4
          ],
          "chapterLabels": [
            "第一周",
            "第二周",
            "第四周"
          ]
        },
        {
          "key": "man",
          "unlocked": false,
          "name": "",
          "role": "",
          "chapters": [
            1,
            2,
            3,
            4,
            5
          ],
          "chapterLabels": [
            "第一周",
            "第二周",
            "第三周",
            "第四周",
            "第五周"
          ]
        }
      ],
      "canvasCount": 0
    },
    "chapterInfo": {
      "total": 5,
      "cleared": 5,
      "chapters": [
        {
          "n": 1,
          "kicker": "第一周",
          "title": "第 1–6 天",
          "sub": "入职 · 四张工位与三十天",
          "unlocked": true,
          "entry": "c1_intro"
        },
        {
          "n": 2,
          "kicker": "第二周",
          "title": "第 7–12 天",
          "sub": "方向 · 客户与抽屉里的秘密",
          "unlocked": true,
          "entry": "c2_intro"
        },
        {
          "n": 3,
          "kicker": "第三周",
          "title": "第 13–18 天",
          "sub": "上线 · 尽调与现金流",
          "unlocked": true,
          "entry": "c3_intro"
        },
        {
          "n": 4,
          "kicker": "第四周",
          "title": "第 19–24 天",
          "sub": "过桥 · 裁员与转型",
          "unlocked": true,
          "entry": "c4_intro"
        },
        {
          "n": 5,
          "kicker": "第五周",
          "title": "第 25–30 天",
          "sub": "倒计时 · 最后的路口",
          "unlocked": true,
          "entry": "c5_intro"
        }
      ]
    },
    "reviewInfo": {
      "rows": [
        {
          "index": 1,
          "id": "series_a",
          "rank": "true",
          "unlocked": true,
          "title": "A 轮钟声",
          "summary": "产品上线，投资人点头，团队愿意留下，抽屉里的秘密也被摊在灯下。三十天后的清晨，星火匣搬进了有落地窗的新办公室，门口挂着那块手写的旧招牌。",
          "condition": "让产品上线、拿到投资意向、团队信任不低于 1，并知道创始人秘密，在发布会上公开一切。"
        },
        {
          "index": 2,
          "id": "acquired",
          "rank": "good",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "拥有投资意向且团队信任不低于 1，选择接受收购。"
        },
        {
          "index": 3,
          "id": "pivot_shop",
          "rank": "good",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "决定转型并让产品上线，选择改做社区小店。"
        },
        {
          "index": 4,
          "id": "bootstrap",
          "rank": "normal",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "产品上线、团队还在，但没有投资意向，选择发布或转型。"
        },
        {
          "index": 5,
          "id": "secret_deal",
          "rank": "normal",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "知道创始人秘密并拿到投资意向，却用秘密换钱或团队不足时接受收购。"
        },
        {
          "index": 6,
          "id": "burnout",
          "rank": "bad",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "产品没有上线或资金见底时，选择硬撑、散伙或转型失败。"
        },
        {
          "index": 7,
          "id": "empty_office",
          "rank": "bad",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "团队信任跌到最低，选择体面散伙或发布会无人撑场。"
        }
      ],
      "timeline": [
        "end_series_a"
      ],
      "timelineCount": 1,
      "endingId": "series_a"
    },
    "achievementInfo": {
      "overall": {
        "collected": 1,
        "total": 80,
        "rate": 1
      },
      "localCollected": 1,
      "totalEndings": 7,
      "badges": [
        {
          "id": "first_clear",
          "unlocked": true,
          "progress": 1,
          "target": 1,
          "titleKey": "achFirstTitle",
          "descKey": "achFirstDesc",
          "title": "首通",
          "desc": "在任意叙事游戏中抵达一个结局"
        },
        {
          "id": "all_endings",
          "unlocked": false,
          "progress": 1,
          "target": 7,
          "titleKey": "achAllTitle",
          "descKey": "achAllDesc",
          "title": "全结局",
          "desc": "收集任意一款叙事游戏的全部结局"
        },
        {
          "id": "collection_100",
          "unlocked": false,
          "progress": 1,
          "target": 80,
          "titleKey": "achCollectionTitle",
          "descKey": "achCollectionDesc",
          "title": "全站收集率 100%",
          "desc": "全站 10 款叙事游戏结局图鉴全部收集"
        }
      ],
      "canvases": 0
    }
  },
  "panels_zh": {
    "characters": {
      "title": "角色图鉴",
      "open": true,
      "cjkCount": 171,
      "textSample": "角色图鉴 关闭 已解锁 2 / 5 位角色 · 随剧情推进自动解锁并持久化周野临时负责人 · 产品合伙人出场章节：第一周、第二周、第三周、第四周、第五周已解锁陆沉星火匣创始人 · CEO出场章节：第一周、第二周、第三周、第四周、第五周已解锁？？？在剧情中与 TA 相遇后解锁出场章节：？？？未解锁？？？在剧情中与 TA 相遇后解锁出场章节：？？？未解锁？？？在剧情中与 TA 相遇后解锁出场章节：？？？未解锁",
      "canvases": 5,
      "unlockedCards": 2,
      "lockedCards": 3,
      "unlockedSample": {
        "name": "周野",
        "role": "临时负责人 · 产品合伙人",
        "chapters": "出场章节：第一周、第二周、第三周、第四周、第五周"
      },
      "canvasData": {
        "width": 360,
        "height": 420,
        "prefix": "data:image/png;base64,",
        "length": 200742
      }
    },
    "endingsReview": {
      "title": "多结局对比回顾",
      "open": true,
      "cjkCount": 648,
      "textSample": "多结局对比回顾 关闭 已解锁 1 / 7 个结局 · 摘要、达成条件与本局路径回顾本局路径时间线共 1 个节点 · 结局：A 轮钟声节点 1第五周 · end_series_a把三十天摊开来讲，原来只需要十九分钟。陆沉讲完代持协议的来龙去脉，老赵在台下第一个鼓… · A 轮钟声结局 01 · 真结局已解锁A 轮钟声一句话摘要：产品上线，投资人点头，团队愿意留下，抽屉里的秘密也被摊在灯下。三十天后的清晨，星火匣搬进了有落地窗的新办公室，门口挂着那块手写的旧招牌。达成条件：让产品上线、拿到投资意向、团队信任不低于 1，",
      "rows": 7,
      "unlockedRows": 1,
      "timelineNodes": 1,
      "unlockedSample": {
        "title": "A 轮钟声",
        "summary": "一句话摘要：产品上线，投资人点头，团队愿意留下，抽屉里的秘密也被摊在灯下。三十天后的清晨，星火匣搬进了有落地窗的新办公室，门口挂着那块手写的旧招牌。",
        "condition": "达成条件：让产品上线、拿到投资意向、团队信任不低于 1，并知道创始人秘密，在发布会上公开一切。"
      },
      "timelineSample": "节点 1第五周 · end_series_a把三十天摊开来讲，原来只需要十九分钟。陆沉讲完代持协议的来龙去脉，老赵在台下第一个鼓… · A 轮钟声"
    },
    "chapters": {
      "title": "章节直达",
      "open": true,
      "cjkCount": 144,
      "textSample": "章节直达 关闭 已通关 5 / 5 章 · 点击已通关章节可从该章开头重进第一周已通关 · 可重进第 1–6 天入职 · 四张工位与三十天重进本章第二周已通关 · 可重进第 7–12 天方向 · 客户与抽屉里的秘密重进本章第三周已通关 · 可重进第 13–18 天上线 · 尽调与现金流重进本章第四周已通关 · 可重进第 19–24 天过桥 · 裁员与转型重进本章第五周已通关 · 可重进第 25–30 天倒计时 · 最后的路口重进本章",
      "chapters": 5,
      "unlockedChapters": 5,
      "lockedChapters": 0,
      "unlockedEnabled": true,
      "lockedDisabled": true,
      "chapterStates": [
        {
          "n": "1",
          "locked": false,
          "disabled": false
        },
        {
          "n": "2",
          "locked": false,
          "disabled": false
        },
        {
          "n": "3",
          "locked": false,
          "disabled": false
        },
        {
          "n": "4",
          "locked": false,
          "disabled": false
        },
        {
          "n": "5",
          "locked": false,
          "disabled": false
        }
      ]
    },
    "achievements": {
      "title": "成就墙",
      "open": true,
      "cjkCount": 94,
      "textSample": "成就墙 关闭 叙事成就 1 / 3 · 首通 / 全结局 / 全站收集率 100%首通在任意叙事游戏中抵达一个结局本作结局 1 / 7已解锁全结局收集任意一款叙事游戏的全部结局本作结局 1 / 7未解锁全站收集率 100%全站 10 款叙事游戏结局图鉴全部收集全站收集 1 / 80 · 1%未解锁",
      "badges": 3,
      "unlockedBadges": 1,
      "badgeIds": [
        "first_clear",
        "all_endings",
        "collection_100"
      ],
      "canvases": [
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 63298
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51678
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51398
        }
      ]
    }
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
      "title": "THIRTY DAYS OF STARTUP",
      "hasPack": true
    },
    "htmlLang": "en",
    "titleH": "THIRTY DAYS OF STARTUP",
    "newTitleButtons": [
      "Character Gallery",
      "Ending Review",
      "Chapter Select",
      "Achievement Wall"
    ],
    "stored": "en"
  },
  "panels_en": {
    "characters": {
      "title": "Character Gallery",
      "open": true,
      "cjkCount": 0,
      "textSample": "Character Gallery Close Unlocked 2 / 5 characters · Unlocked as the story progresses and saved persistentlyZhou YeInterim Lead · Product PartnerAppears in: Week One, Week Two, Week Three, Week Four, Week FiveUnlockedLu ChenFounder and CEO of SparkboxAppears in",
      "canvases": 5,
      "unlockedCards": 2,
      "lockedCards": 3,
      "unlockedSample": {
        "name": "Zhou Ye",
        "role": "Interim Lead · Product Partner",
        "chapters": "Appears in: Week One, Week Two, Week Three, Week Four, Week Five"
      },
      "canvasData": {
        "width": 360,
        "height": 420,
        "prefix": "data:image/png;base64,",
        "length": 200742
      }
    },
    "endingsReview": {
      "title": "Ending Review",
      "open": true,
      "cjkCount": 0,
      "textSample": "Ending Review Close Unlocked 1 / 7 endings · Summaries, conditions and this run's pathThis Run's Path1 nodes · Ending: The Series A BellNode 1Week Five · end_series_aLaying out thirty days, it turns out, takes only nineteen minutes. Lu Ch… · The Series A BellE",
      "rows": 7,
      "unlockedRows": 1,
      "timelineNodes": 1,
      "unlockedSample": {
        "title": "The Series A Bell",
        "summary": "One-line summary: The product launches, the investor nods, the team chooses to stay, and the secret ",
        "condition": "Unlock condition: Launch the product, secure investor interest, keep team trust at 1 or above, know "
      },
      "timelineSample": "Node 1Week Five · end_series_aLaying out thirty days, it turns out, takes only nineteen minutes. Lu Ch… · The Series A B"
    },
    "chapters": {
      "title": "Chapter Select",
      "open": true,
      "cjkCount": 0,
      "textSample": "Chapter Select Close Cleared 5 / 5 chapters · Select a cleared chapter to replay from its openingWeek OneCleared · ReplayDays 1-6Onboarding · Four Desks and Thirty DaysReplay ChapterWeek TwoCleared · ReplayDays 7-12Direction · Customers and the Secret in the D",
      "chapters": 5,
      "unlockedChapters": 5,
      "lockedChapters": 0,
      "unlockedEnabled": true,
      "lockedDisabled": true,
      "chapterStates": [
        {
          "n": "1",
          "locked": false,
          "disabled": false
        },
        {
          "n": "2",
          "locked": false,
          "disabled": false
        },
        {
          "n": "3",
          "locked": false,
          "disabled": false
        },
        {
          "n": "4",
          "locked": false,
          "disabled": false
        },
        {
          "n": "5",
          "locked": false,
          "disabled": false
        }
      ]
    },
    "achievements": {
      "title": "Achievement Wall",
      "open": true,
      "cjkCount": 0,
      "textSample": "Achievement Wall Close Narrative achievements 1 / 3 · First Clear / All Endings / 100% Site CollectionFirst ClearReach any ending in a Story Arcade gameThis game: 1 / 7 endingsUnlockedAll EndingsCollect every ending of any Story Arcade gameThis game: 1 / 7 end",
      "badges": 3,
      "unlockedBadges": 1,
      "badgeIds": [
        "first_clear",
        "all_endings",
        "collection_100"
      ],
      "canvases": [
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 63298
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51678
        },
        {
          "width": 180,
          "height": 180,
          "prefix": "data:image/png;base64,",
          "length": 51398
        }
      ]
    }
  },
  "live_switch": {
    "enTitle": "Character Gallery",
    "zhTitle": "角色图鉴",
    "zhOpen": true,
    "backEnTitle": "Character Gallery",
    "backEnOpen": true,
    "lang": "en"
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
      "title": "THIRTY DAYS OF STARTUP",
      "hasPack": true
    },
    "htmlLang": "en",
    "titleH": "THIRTY DAYS OF STARTUP",
    "storedChars": "[\"lu\",\"zhou\"]",
    "storedChapters": "[1,2,3,4,5]",
    "storedTimeline": "{\"nodes\":[\"end_series_a\"],\"endingId\":\"series_a\"}",
    "unlockedCharacters": 2,
    "canvases": 5,
    "clearedChapters": 5,
    "timelineCount": 1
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
      "http://localhost:8138/thirty-day-startup/static/play68.js",
      "http://localhost:8138/thirty-day-startup/static/play68bar.js",
      "http://localhost:8138/thirty-day-startup/js/game.js",
      "http://localhost:8138/thirty-day-startup/js/data.js",
      "http://localhost:8138/thirty-day-startup/js/lang-en.js",
      "http://localhost:8138/thirty-day-startup/js/i18n.js",
      "http://localhost:8138/thirty-day-startup/js/engine.js",
      "http://localhost:8138/thirty-day-startup/js/art.js",
      "http://localhost:8138/thirty-day-startup/js/audio.js",
      "http://localhost:8138/thirty-day-startup/js/autotest.js"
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

## 3. 控制台与外网审计完整输出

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
      "http://localhost:8138/thirty-day-startup/static/play68.js",
      "http://localhost:8138/thirty-day-startup/static/play68bar.js",
      "http://localhost:8138/thirty-day-startup/js/game.js",
      "http://localhost:8138/thirty-day-startup/js/data.js",
      "http://localhost:8138/thirty-day-startup/js/lang-en.js",
      "http://localhost:8138/thirty-day-startup/js/i18n.js",
      "http://localhost:8138/thirty-day-startup/js/engine.js",
      "http://localhost:8138/thirty-day-startup/js/art.js",
      "http://localhost:8138/thirty-day-startup/js/audio.js",
      "http://localhost:8138/thirty-day-startup/js/autotest.js"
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
      "pass": 49,
      "fail": 0,
      "total": 49,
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
      "http://localhost:8138/thirty-day-startup/static/play68.js",
      "http://localhost:8138/thirty-day-startup/static/play68bar.js",
      "http://localhost:8138/thirty-day-startup/js/game.js",
      "http://localhost:8138/thirty-day-startup/js/data.js",
      "http://localhost:8138/thirty-day-startup/js/lang-en.js",
      "http://localhost:8138/thirty-day-startup/js/i18n.js",
      "http://localhost:8138/thirty-day-startup/js/engine.js",
      "http://localhost:8138/thirty-day-startup/js/art.js",
      "http://localhost:8138/thirty-day-startup/js/audio.js",
      "http://localhost:8138/thirty-day-startup/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "browser_console": "",
    "browser_errors": ""
  }
}
```

- 全部资源均来自本地 `http://localhost:8138/thirty-day-startup/`，无外链。
- `__NET` fetch/xhr/websocket/beacon=0、external=0；浏览器 console 与 page errors 为空；`__BOOTERR=[]`。
## 4. 终检复跑 autotest 完整输出（全部增强完成后第二轮）

终检阶段重新清空 localStorage 并独立会话运行 `?autotest=1` 的完整输出：

```json
{
  "test": {
    "pass": 49,
    "fail": 0,
    "total": 49,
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
        "name": "章节数 ≥ 5"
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
      },
      {
        "id": "45-character-gallery",
        "ok": true,
        "name": "角色图鉴：Canvas 立绘卡、简介/出场章节、随剧情解锁并持久化"
      },
      {
        "id": "46-ending-review",
        "ok": true,
        "name": "多结局对比回顾：已解锁摘要/达成条件 + 本局节点时间线回顾与持久化"
      },
      {
        "id": "47-chapter-select",
        "ok": true,
        "name": "章节直达：未解锁置灰禁用，已通关章节从标题直接重进并持久化"
      },
      {
        "id": "48-achievement-wall",
        "ok": true,
        "name": "成就墙：首通/全结局/收集率三类徽章 Canvas 展示与状态联动"
      },
      {
        "id": "49-enhance-bilingual",
        "ok": true,
        "name": "新增页面双语即时切换：角色图鉴/结局回顾/章节直达/成就墙与标题入口"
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
    "http://localhost:8138/thirty-day-startup/static/play68.js",
    "http://localhost:8138/thirty-day-startup/static/play68bar.js",
    "http://localhost:8138/thirty-day-startup/js/game.js",
    "http://localhost:8138/thirty-day-startup/js/data.js",
    "http://localhost:8138/thirty-day-startup/js/lang-en.js",
    "http://localhost:8138/thirty-day-startup/js/i18n.js",
    "http://localhost:8138/thirty-day-startup/js/engine.js",
    "http://localhost:8138/thirty-day-startup/js/art.js",
    "http://localhost:8138/thirty-day-startup/js/audio.js",
    "http://localhost:8138/thirty-day-startup/js/autotest.js"
  ],
  "externalResources": [],
  "charset": "UTF-8",
  "console": "",
  "errors_cmd": ""
}
```

## 5. 终检复跑控制台与外网审计完整输出

```json
{
  "autotest_round2": {
    "test": {
      "pass": 49,
      "fail": 0,
      "total": 49,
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
      "http://localhost:8138/thirty-day-startup/static/play68.js",
      "http://localhost:8138/thirty-day-startup/static/play68bar.js",
      "http://localhost:8138/thirty-day-startup/js/game.js",
      "http://localhost:8138/thirty-day-startup/js/data.js",
      "http://localhost:8138/thirty-day-startup/js/lang-en.js",
      "http://localhost:8138/thirty-day-startup/js/i18n.js",
      "http://localhost:8138/thirty-day-startup/js/engine.js",
      "http://localhost:8138/thirty-day-startup/js/art.js",
      "http://localhost:8138/thirty-day-startup/js/audio.js",
      "http://localhost:8138/thirty-day-startup/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "browser_console": "",
    "browser_errors": ""
  }
}
```

- 第二轮结果：`pass=49 / total=49 / fail=0 / done=true`；`__NET.external=0`；外网资源 0；控制台与 page errors 为空；`__BOOTERR=[]`。

