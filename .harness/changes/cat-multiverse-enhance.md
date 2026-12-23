# cat-multiverse · v1.3 三项增强交付证据（Cat's Multiverse 猫的多重宇宙）

- 交付目录：`packages/games/cat-multiverse/`
- 采集日期：2026-12-22（UTC）
- 交付状态：**EVIDENCE COMPLETE** — 角色图鉴 / 多结局对比回顾 / 章节直达（全系列）+ 成就墙（共用引擎，旗舰完整展示）已完成；三项增强后即时 autotest 完整输出、控制台与外网审计、双语切换实测记录齐备。

## 0. 增强交付摘要

| 项目 | 结果 |
|---|---|
| 三项增强后即时 autotest | 49/49，fail=0，done=True（完整输出见 §1） |
| 角色图鉴 | 角色卡 5 位，Canvas 立绘卡 5 张，setup 后解锁 2 位；持久化 `${prefix}chars` |
| 多结局对比回顾 | 7 个结局卡片，本局时间线 1 节点；持久化 `${prefix}timeline` |
| 章节直达 | 章节 4 个，已通关 4 个（可重进），未解锁 0 个（置灰禁用）；持久化 `${prefix}chapters` |
| 成就墙 | Canvas 徽章 3 枚（first_clear, all_endings, collection_100），已解锁 1 枚 |
| 双语实测 | zh 页面标题 `角色图鉴` / `多结局对比回顾` / `章节直达` / `成就墙`；en 页面 CJK 残留 = 0/0/0/0；面板打开时即时切换 en→zh→en 通过；刷新后语言 `en` |
| 控制台/外网审计 | language-switch session：external=0，externalResources=0，__BOOTERR=[]，console=0，errors=0；autotest session：0 / 0 |

## 1. 三项增强完成后即时运行 autotest 完整输出

采集方式：独立 Chromium 会话先清空 localStorage，再打开 `http://localhost:8138/cat-multiverse/?autotest=1`，轮询 `window.__TEST.done === true` 后读取完整 `window.__TEST`、`__BOOTERR`、`__NET`、性能资源列表、`document.characterSet`、浏览器 console 与 page errors。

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
        "name": "章节数 ≥ 4"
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
    "http://localhost:8138/cat-multiverse/static/play68.js",
    "http://localhost:8138/cat-multiverse/static/play68bar.js",
    "http://localhost:8138/cat-multiverse/js/game.js",
    "http://localhost:8138/cat-multiverse/js/data.js",
    "http://localhost:8138/cat-multiverse/js/lang-en.js",
    "http://localhost:8138/cat-multiverse/js/i18n.js",
    "http://localhost:8138/cat-multiverse/js/engine.js",
    "http://localhost:8138/cat-multiverse/js/art.js",
    "http://localhost:8138/cat-multiverse/js/audio.js",
    "http://localhost:8138/cat-multiverse/js/autotest.js"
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
  "game": "cat-multiverse",
  "url": "http://localhost:8138/cat-multiverse/",
  "prefix": "cat.",
  "initial": {
    "lang": "zh",
    "titleH": "猫的多重宇宙",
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
    "charUnlocked": "[\"che\",\"tuan\"]",
    "chapters": "[1,2,3,4]",
    "timeline": "{\"nodes\":[\"end_perfect_day\"],\"endingId\":\"perfect_day\"}",
    "charInfo": {
      "total": 5,
      "unlocked": 2,
      "rows": [
        {
          "key": "che",
          "unlocked": true,
          "name": "阿澈",
          "role": "资深铲屎官 · 本日最倒霉人类",
          "chapters": [
            1,
            2,
            3,
            4
          ],
          "chapterLabels": [
            "第一章",
            "第二章",
            "第三章",
            "第四章"
          ]
        },
        {
          "key": "tuan",
          "unlocked": true,
          "name": "团团",
          "role": "橘猫主子 · 多重宇宙总导演",
          "chapters": [
            1,
            3,
            4
          ],
          "chapterLabels": [
            "第一章",
            "第三章",
            "第四章"
          ]
        },
        {
          "key": "boss",
          "unlocked": false,
          "name": "",
          "role": "",
          "chapters": [
            2,
            4
          ],
          "chapterLabels": [
            "第二章",
            "第四章"
          ]
        },
        {
          "key": "captain",
          "unlocked": false,
          "name": "",
          "role": "",
          "chapters": [
            3,
            4
          ],
          "chapterLabels": [
            "第三章",
            "第四章"
          ]
        },
        {
          "key": "emperor",
          "unlocked": false,
          "name": "",
          "role": "",
          "chapters": [
            1,
            4
          ],
          "chapterLabels": [
            "第一章",
            "第四章"
          ]
        }
      ],
      "canvasCount": 0
    },
    "chapterInfo": {
      "total": 4,
      "cleared": 4,
      "chapters": [
        {
          "n": 1,
          "kicker": "第一章",
          "title": "清晨",
          "sub": "冰箱后面的光 · 猫主宇宙",
          "unlocked": true,
          "entry": "c1_intro"
        },
        {
          "n": 2,
          "kicker": "第二章",
          "title": "上午",
          "sub": "猫总公司 · KPI 与猫薄荷",
          "unlocked": true,
          "entry": "c2_intro"
        },
        {
          "n": 3,
          "kicker": "第三章",
          "title": "午后",
          "sub": "太空猫站 · 失重的鱼罐头",
          "unlocked": true,
          "entry": "c3_intro"
        },
        {
          "n": 4,
          "kicker": "第四章",
          "title": "深夜",
          "sub": "猫砂盆边缘 · 所有团团的真相",
          "unlocked": true,
          "entry": "c4_intro"
        }
      ]
    },
    "reviewInfo": {
      "rows": [
        {
          "index": 1,
          "id": "perfect_day",
          "rank": "true",
          "unlocked": true,
          "title": "完美铲屎日",
          "summary": "你听懂了每一只团团的心事，用铃铛和遥控器把坍缩的宇宙叠回冰箱后面。清晨六点五十九分，你准时打开了一罐金枪鱼罐头。团团看了你一眼，第一次主动把爪子搭在你手背上。",
          "condition": "听懂猫语、拿到铃铛与遥控器，并让团团好感达到 2，然后按下遥控器收束宇宙。"
        },
        {
          "index": 2,
          "id": "cat_president",
          "rank": "good",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "拿到铃铛并取得团团好感 2，选择戴上铃铛成立猫国。"
        },
        {
          "index": 3,
          "id": "nine_lives",
          "rank": "good",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "拿到传送门遥控器或猫薄荷，并且团团好感不低于 1，选择收束或跳进传送门。"
        },
        {
          "index": 4,
          "id": "become_cat",
          "rank": "good",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "拿到猫薄荷并把混乱值堆到 2，跳进最大的传送门。"
        },
        {
          "index": 5,
          "id": "work_forever",
          "rank": "normal",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "缺少关键道具时选择收束/成立猫国/跳传送门/谈判，或直接原地躺平。"
        },
        {
          "index": 6,
          "id": "fish_freedom",
          "rank": "normal",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "攒够 3 罐猫罐头并取得团团好感，选择用罐头谈判。"
        },
        {
          "index": 7,
          "id": "litter_void",
          "rank": "bad",
          "unlocked": false,
          "title": "？？？",
          "summary": "尚未解锁该结局，通关对应路线后查看摘要与回顾。",
          "condition": "缺少铃铛/遥控器/猫薄荷且团团好感不足时，强行做决定。"
        }
      ],
      "timeline": [
        "end_perfect_day"
      ],
      "timelineCount": 1,
      "endingId": "perfect_day"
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
      "cjkCount": 166,
      "textSample": "角色图鉴 关闭 已解锁 2 / 5 位角色 · 随剧情推进自动解锁并持久化阿澈资深铲屎官 · 本日最倒霉人类出场章节：第一章、第二章、第三章、第四章已解锁团团橘猫主子 · 多重宇宙总导演出场章节：第一章、第三章、第四章已解锁？？？在剧情中与 TA 相遇后解锁出场章节：？？？未解锁？？？在剧情中与 TA 相遇后解锁出场章节：？？？未解锁？？？在剧情中与 TA 相遇后解锁出场章节：？？？未解锁",
      "canvases": 5,
      "unlockedCards": 2,
      "lockedCards": 3,
      "unlockedSample": {
        "name": "阿澈",
        "role": "资深铲屎官 · 本日最倒霉人类",
        "chapters": "出场章节：第一章、第二章、第三章、第四章"
      },
      "canvasData": {
        "width": 360,
        "height": 420,
        "prefix": "data:image/png;base64,",
        "length": 201686
      }
    },
    "endingsReview": {
      "title": "多结局对比回顾",
      "open": true,
      "cjkCount": 666,
      "textSample": "多结局对比回顾 关闭 已解锁 1 / 7 个结局 · 摘要、达成条件与本局路径回顾本局路径时间线共 1 个节点 · 结局：完美铲屎日节点 1第四章 · end_perfect_day遥控器红光一闪，冰箱后面的星云像被吸尘器收走一样卷成一个小点。你回到自家厨房，手上还… · 完美铲屎日结局 01 · 真结局已解锁完美铲屎日一句话摘要：你听懂了每一只团团的心事，用铃铛和遥控器把坍缩的宇宙叠回冰箱后面。清晨六点五十九分，你准时打开了一罐金枪鱼罐头。团团看了你一眼，第一次主动把爪子搭在你手背上。达成条件：听懂猫语、拿到铃铛",
      "rows": 7,
      "unlockedRows": 1,
      "timelineNodes": 1,
      "unlockedSample": {
        "title": "完美铲屎日",
        "summary": "一句话摘要：你听懂了每一只团团的心事，用铃铛和遥控器把坍缩的宇宙叠回冰箱后面。清晨六点五十九分，你准时打开了一罐金枪鱼罐头。团团看了你一眼，第一次主动把爪子搭在你手背上。",
        "condition": "达成条件：听懂猫语、拿到铃铛与遥控器，并让团团好感达到 2，然后按下遥控器收束宇宙。"
      },
      "timelineSample": "节点 1第四章 · end_perfect_day遥控器红光一闪，冰箱后面的星云像被吸尘器收走一样卷成一个小点。你回到自家厨房，手上还… · 完美铲屎日"
    },
    "chapters": {
      "title": "章节直达",
      "open": true,
      "cjkCount": 125,
      "textSample": "章节直达 关闭 已通关 4 / 4 章 · 点击已通关章节可从该章开头重进第一章已通关 · 可重进清晨冰箱后面的光 · 猫主宇宙重进本章第二章已通关 · 可重进上午猫总公司 · KPI 与猫薄荷重进本章第三章已通关 · 可重进午后太空猫站 · 失重的鱼罐头重进本章第四章已通关 · 可重进深夜猫砂盆边缘 · 所有团团的真相重进本章",
      "chapters": 4,
      "unlockedChapters": 4,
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
      "title": "CAT'S MULTIVERSE",
      "hasPack": true
    },
    "htmlLang": "en",
    "titleH": "CAT'S MULTIVERSE",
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
      "textSample": "Character Gallery Close Unlocked 2 / 5 characters · Unlocked as the story progresses and saved persistentlyAsheVeteran Cat Servant · Today's Unluckiest HumanAppears in: Chapter One, Chapter Two, Chapter Three, Chapter FourUnlockedTuantuanGinger Cat Overlord · ",
      "canvases": 5,
      "unlockedCards": 2,
      "lockedCards": 3,
      "unlockedSample": {
        "name": "Ashe",
        "role": "Veteran Cat Servant · Today's Unluckiest Human",
        "chapters": "Appears in: Chapter One, Chapter Two, Chapter Three, Chapter Four"
      },
      "canvasData": {
        "width": 360,
        "height": 420,
        "prefix": "data:image/png;base64,",
        "length": 201686
      }
    },
    "endingsReview": {
      "title": "Ending Review",
      "open": true,
      "cjkCount": 0,
      "textSample": "Ending Review Close Unlocked 1 / 7 endings · Summaries, conditions and this run's pathThis Run's Path1 nodes · Ending: The Perfect Scooping DayNode 1Chapter Four · end_perfect_dayThe remote flashes red, and the nebula behind the fridge curls into a si… · The P",
      "rows": 7,
      "unlockedRows": 1,
      "timelineNodes": 1,
      "unlockedSample": {
        "title": "The Perfect Scooping Day",
        "summary": "One-line summary: You understood the heart of every Tuantuan and used the bell and remote to fold th",
        "condition": "Unlock condition: Understand cat speech, claim the bell and remote, raise Tuantuan's affection to 2,"
      },
      "timelineSample": "Node 1Chapter Four · end_perfect_dayThe remote flashes red, and the nebula behind the fridge curls into a si… · The Perf"
    },
    "chapters": {
      "title": "Chapter Select",
      "open": true,
      "cjkCount": 0,
      "textSample": "Chapter Select Close Cleared 4 / 4 chapters · Select a cleared chapter to replay from its openingChapter OneCleared · ReplayEarly MorningThe Light Behind the Fridge · Cat Sovereign UniverseReplay ChapterChapter TwoCleared · ReplayMorningCat Corp Headquarters ·",
      "chapters": 4,
      "unlockedChapters": 4,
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
      "title": "CAT'S MULTIVERSE",
      "hasPack": true
    },
    "htmlLang": "en",
    "titleH": "CAT'S MULTIVERSE",
    "storedChars": "[\"che\",\"tuan\"]",
    "storedChapters": "[1,2,3,4]",
    "storedTimeline": "{\"nodes\":[\"end_perfect_day\"],\"endingId\":\"perfect_day\"}",
    "unlockedCharacters": 2,
    "canvases": 5,
    "clearedChapters": 4,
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
      "http://localhost:8138/cat-multiverse/static/play68.js",
      "http://localhost:8138/cat-multiverse/static/play68bar.js",
      "http://localhost:8138/cat-multiverse/js/game.js",
      "http://localhost:8138/cat-multiverse/js/data.js",
      "http://localhost:8138/cat-multiverse/js/lang-en.js",
      "http://localhost:8138/cat-multiverse/js/i18n.js",
      "http://localhost:8138/cat-multiverse/js/engine.js",
      "http://localhost:8138/cat-multiverse/js/art.js",
      "http://localhost:8138/cat-multiverse/js/audio.js",
      "http://localhost:8138/cat-multiverse/js/autotest.js"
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
      "http://localhost:8138/cat-multiverse/static/play68.js",
      "http://localhost:8138/cat-multiverse/static/play68bar.js",
      "http://localhost:8138/cat-multiverse/js/game.js",
      "http://localhost:8138/cat-multiverse/js/data.js",
      "http://localhost:8138/cat-multiverse/js/lang-en.js",
      "http://localhost:8138/cat-multiverse/js/i18n.js",
      "http://localhost:8138/cat-multiverse/js/engine.js",
      "http://localhost:8138/cat-multiverse/js/art.js",
      "http://localhost:8138/cat-multiverse/js/audio.js",
      "http://localhost:8138/cat-multiverse/js/autotest.js"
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
      "http://localhost:8138/cat-multiverse/static/play68.js",
      "http://localhost:8138/cat-multiverse/static/play68bar.js",
      "http://localhost:8138/cat-multiverse/js/game.js",
      "http://localhost:8138/cat-multiverse/js/data.js",
      "http://localhost:8138/cat-multiverse/js/lang-en.js",
      "http://localhost:8138/cat-multiverse/js/i18n.js",
      "http://localhost:8138/cat-multiverse/js/engine.js",
      "http://localhost:8138/cat-multiverse/js/art.js",
      "http://localhost:8138/cat-multiverse/js/audio.js",
      "http://localhost:8138/cat-multiverse/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "browser_console": "",
    "browser_errors": ""
  }
}
```

- 全部资源均来自本地 `http://localhost:8138/cat-multiverse/`，无外链。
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
        "name": "章节数 ≥ 4"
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
    "http://localhost:8138/cat-multiverse/static/play68.js",
    "http://localhost:8138/cat-multiverse/static/play68bar.js",
    "http://localhost:8138/cat-multiverse/js/game.js",
    "http://localhost:8138/cat-multiverse/js/data.js",
    "http://localhost:8138/cat-multiverse/js/lang-en.js",
    "http://localhost:8138/cat-multiverse/js/i18n.js",
    "http://localhost:8138/cat-multiverse/js/engine.js",
    "http://localhost:8138/cat-multiverse/js/art.js",
    "http://localhost:8138/cat-multiverse/js/audio.js",
    "http://localhost:8138/cat-multiverse/js/autotest.js"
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
      "http://localhost:8138/cat-multiverse/static/play68.js",
      "http://localhost:8138/cat-multiverse/static/play68bar.js",
      "http://localhost:8138/cat-multiverse/js/game.js",
      "http://localhost:8138/cat-multiverse/js/data.js",
      "http://localhost:8138/cat-multiverse/js/lang-en.js",
      "http://localhost:8138/cat-multiverse/js/i18n.js",
      "http://localhost:8138/cat-multiverse/js/engine.js",
      "http://localhost:8138/cat-multiverse/js/art.js",
      "http://localhost:8138/cat-multiverse/js/audio.js",
      "http://localhost:8138/cat-multiverse/js/autotest.js"
    ],
    "externalResources": [],
    "charset": "UTF-8",
    "browser_console": "",
    "browser_errors": ""
  }
}
```

- 第二轮结果：`pass=49 / total=49 / fail=0 / done=true`；`__NET.external=0`；外网资源 0；控制台与 page errors 为空；`__BOOTERR=[]`。

