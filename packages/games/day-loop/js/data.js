// 同一天的第 N 次轮回 剧情节点数据 —— 数据与叙事引擎完全分离。
export const STORY = {
  "id": "day-loop",
  "title": "同一天的第 N 次轮回",
  "enTitle": "THE NTH DAY",
  "subtitle": "7:00 的钟楼 · 三章时间循环互动叙事",
  "intro": "早上 7:00，程野在同一间卧室醒来，手机里是同一条警告：「今天 21:47，别去地铁站。」每天这个时候，钟楼都会把时间拨回原点；而街角那个爱喝豆浆的女孩夏栀，似乎也记得一些不该记得的事。",
  "prefix": "lop.",
  "version": "1.0.0",
  "spec": {
    "minChapters": 3,
    "minBranchNodes": 40,
    "minEndings": 6,
    "minHiddenVarsAffectingBranches": 3,
    "assertions": 49
  },
  "dayLabel": null,
  "chapters": [
    {
      "n": 1,
      "kicker": "第一章",
      "title": "第七次七点",
      "sub": "同一杯豆浆 · 同一声刹车"
    },
    {
      "n": 2,
      "kicker": "第二章",
      "title": "14:20 的裂缝",
      "sub": "储物柜 · 钟楼锚点"
    },
    {
      "n": 3,
      "kicker": "第三章",
      "title": "21:47",
      "sub": "钟楼之上 · 今天的答案"
    }
  ],
  "vars": {
    "loops": {
      "init": 0,
      "min": 0,
      "max": 5,
      "hidden": false,
      "label": "循环次数"
    },
    "trust": {
      "init": 0,
      "min": 0,
      "max": 2,
      "hidden": false,
      "label": "夏栀信任"
    },
    "note": {
      "init": false,
      "hidden": true,
      "label": "循环笔记"
    },
    "truth": {
      "init": false,
      "hidden": true,
      "label": "事故真相"
    },
    "key": {
      "init": false,
      "hidden": true,
      "label": "储物柜钥匙"
    },
    "anchor": {
      "init": false,
      "hidden": true,
      "label": "钟楼锚点"
    }
  },
  "characters": {
    "cheng": {
      "name": "程野",
      "role": "被困在同一天的普通上班族",
      "hair": "#2b2c31",
      "hair2": "#484a52",
      "skin": "#efd0bc",
      "skinShade": "#cfa48d",
      "cloth": "#3a4d5c",
      "cloth2": "#1f2b34",
      "accent": "#f0b45a",
      "eye": "#3b3d40",
      "style": "short",
      "accessory": "pin",
      "defaultFace": "calm",
      "seed": 0.1
    },
    "xia": {
      "name": "夏栀",
      "role": "每天在街口等车的女孩",
      "hair": "#302936",
      "hair2": "#50445a",
      "skin": "#f3d4c0",
      "skinShade": "#d3a993",
      "cloth": "#5a4a62",
      "cloth2": "#2e2436",
      "accent": "#ffcf8a",
      "eye": "#473a42",
      "style": "long",
      "accessory": "clip",
      "defaultFace": "calm",
      "seed": 0.4
    },
    "luo": {
      "name": "老罗",
      "role": "街角修表摊老人",
      "hair": "#98958e",
      "hair2": "#b6b3ab",
      "skin": "#e2c2a8",
      "skinShade": "#bd9a80",
      "cloth": "#4a443b",
      "cloth2": "#2a261f",
      "accent": "#c9a25e",
      "eye": "#3b352c",
      "style": "short",
      "accessory": "glasses",
      "defaultFace": "calm",
      "seed": 0.65
    }
  },
  "theme": {
    "titleScene": "clock_room",
    "titlePortrait": "",
    "titleBgm": "mystery",
    "ui": {
      "accent": "#f0b45a",
      "accent2": "#8fd9cf",
      "ink": "#080b10"
    },
    "palette": {
      "top": "#0d1420",
      "bottom": "#1f2d3a"
    }
  },
  "scenes": {
    "bedroom": {
      "type": "room",
      "name": "程野的卧室",
      "bgm": "mystery",
      "palette": {
        "wall": "#22252d",
        "top": "#14161c",
        "bottom": "#0b0c10",
        "lamp": "#ffcf87"
      }
    },
    "morning_street": {
      "type": "road",
      "name": "清晨街道",
      "bgm": "office",
      "palette": {
        "top": "#1c2c40",
        "bottom": "#c08a63"
      }
    },
    "cafe_loop": {
      "type": "loft",
      "name": "街角咖啡馆",
      "bgm": "calm",
      "palette": {
        "top": "#231c28",
        "bottom": "#342838",
        "accent": "#ffcf87"
      }
    },
    "subway_platform": {
      "type": "station",
      "name": "地铁站台",
      "bgm": "danger",
      "palette": {
        "planet": "#6d86b0",
        "warn": "#ffb347"
      }
    },
    "clock_room": {
      "type": "room",
      "name": "钟楼机房",
      "bgm": "mystery",
      "palette": {
        "wall": "#26231f",
        "top": "#161411",
        "bottom": "#0b0a08",
        "lamp": "#ffd08a"
      }
    },
    "loop_void": {
      "type": "portal",
      "name": "循环裂隙",
      "bgm": "danger",
      "palette": {},
      "tint": "rgba(120,150,230,0.16)"
    }
  },
  "endings": [
    {
      "id": "broken_loop",
      "title": "第零次清晨",
      "rank": "true",
      "subtitle": "真结局 · 今天终于成为昨天",
      "desc": "笔记、真相、钥匙与钟楼锚点同时归位，21:47 的钟声第一次没有把时间拨回 7:00。第二天早晨，你在自己的床上自然醒来，手机里没有那条警告，窗外也没有那只等你的橘猫。",
      "hint": "集齐循环笔记、事故真相、储物柜钥匙与钟楼锚点，选择带所有人离开事故点或销毁钟楼核心。"
    },
    {
      "id": "stop_disaster",
      "title": "提前一分钟",
      "rank": "good",
      "subtitle": "好结局 · 事故没有发生",
      "desc": "你把时间停在 21:46，提前一分钟拦下了坠落的广告牌。夏栀和孩子都平安无事，循环在清晨自然散去。虽然有些记忆仍然模糊，但街角咖啡馆的挂钟重新走了起来。",
      "hint": "掌握事故真相与钟楼锚点，选择打破循环或销毁核心。"
    },
    {
      "id": "shared_dawn",
      "title": "两个人的第 N 天",
      "rank": "good",
      "subtitle": "好结局 · 明天一起醒来",
      "desc": "你选择留在循环里陪夏栀度过今天，而她握住了你的手。钟楼齿轮在两人的呼吸声里慢下来，第二天 7:00，闹钟响起时，门外传来了熟悉的敲门声。",
      "hint": "掌握钟楼锚点并取得夏栀信任 2，选择留在循环里陪她。"
    },
    {
      "id": "one_more_day",
      "title": "再循环一天",
      "rank": "normal",
      "subtitle": "普通结局 · 明天还会再来",
      "desc": "你找到了锚点，却没能把今天的答案说完整。钟楼照旧在 21:47 把时间拨回 7:00，你带着模糊的记忆再次醒来，决定明天再试一次。",
      "hint": "只掌握锚点或部分信任时，选择打破循环或陪伴。"
    },
    {
      "id": "become_anchor",
      "title": "成为锚点",
      "rank": "normal",
      "subtitle": "普通结局 · 你留在了钟楼里",
      "desc": "你把旧表交了出去，自己坐进钟楼机房。指针从此不再停摆，街上的人继续过着普通的每一天，只有夏栀偶尔会在钟楼下抬头，觉得那里好像有人在等她。",
      "hint": "拥有循环笔记与钟楼锚点，选择把锚点交出去、自己留下。"
    },
    {
      "id": "lost_self",
      "title": "第 99 次",
      "rank": "bad",
      "subtitle": "坏结局 · 记不清这是第几次了",
      "desc": "你在一次次循环里丢掉了线索，也丢掉了自己。闹钟再次响起时，你已经不记得父亲的脸、夏栀的名字，只觉得这一天漫长得没有尽头。",
      "hint": "在证据不足时销毁钟楼核心、留下锚点，或放弃抵抗等待第 100 次。"
    },
    {
      "id": "loop_forever",
      "title": "永远 7:00",
      "rank": "bad",
      "subtitle": "坏结局 · 同一天没有尽头",
      "desc": "你没有找到锚点，也没有留住夏栀的信任。21:47 的刹车声照常响起，钟楼把时间拨回原点，7:00 的闹钟再一次准时响起。",
      "hint": "缺少锚点或真相时，选择打破循环、陪伴或放弃抵抗。"
    }
  ],
  "dailyMods": [
    {
      "id": "loop-head",
      "label": "预知开局：循环笔记 +1",
      "desc": "开局即拥有循环笔记",
      "effects": {
        "note": true
      }
    },
    {
      "id": "loop-truth",
      "label": "真相先觉：开局了解事故真相",
      "desc": "开局即掌握事故真相",
      "effects": {
        "truth": true
      }
    },
    {
      "id": "loop-key",
      "label": "钥匙在身：开局持有储物柜钥匙",
      "desc": "开局即持有 34 号钥匙",
      "effects": {
        "key": true
      }
    },
    {
      "id": "loop-anchor",
      "label": "锚点已定：开局掌握钟楼锚点",
      "desc": "开局即了解钟楼锚点",
      "effects": {
        "anchor": true
      }
    },
    {
      "id": "loop-trust",
      "label": "似曾相识：夏栀信任 +1",
      "desc": "夏栀开局更信任你",
      "effects": {
        "trust": 1
      }
    },
    {
      "id": "loop-tired",
      "label": "疲惫开局：循环次数 +1",
      "desc": "你已经在循环里待得更久",
      "effects": {
        "loops": 1
      }
    },
    {
      "id": "loop-calm",
      "label": "普通清晨：无额外修正",
      "desc": "7:00 照常到来",
      "effects": {}
    }
  ],
  "authorNotes": {
    "title": "同一天的第 N 次轮回 · 作者手记",
    "intro": "一个被困在 7:00 的上班族，一座停在 21:47 的钟楼，一份被父亲留在储物柜里的旧笔记。",
    "sections": [
      {
        "title": "创作缘起",
        "body": "时间循环最迷人的不是重复，而是每一次重来都能多看见一点别人。程野从只想离开这一天，到愿意留下来陪夏栀把今天过完，这是整个故事真正的前进。"
      },
      {
        "title": "三章结构",
        "body": "第一章用重复的日常建立规则与违和感；第二章借 14:20 的挂钟裂缝与 34 号储物柜揭开父亲留下的线索；第三章在 21:47 前把选择收拢到钟楼机房。"
      },
      {
        "title": "分支设计思路",
        "body": "循环次数与夏栀信任是可见数值，循环笔记、事故真相、储物柜钥匙与钟楼锚点是四个隐藏要素。打破循环、销毁核心、留下陪伴、交出锚点与放弃抵抗五条路线，分别检验信息与信任。"
      },
      {
        "title": "实现备注",
        "body": "钟楼锚点与循环裂隙由 Canvas 程序化绘制，BGM 会随剧情节奏在 mystery/danger/dawn 间切换。每日挑战以 UTC 日期种子决定开局修正，不使用任何随机数。"
      }
    ]
  },
  "start": "c1_intro",
  "nodes": {
    "c1_intro": {
      "ch": 1,
      "scene": "bedroom",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "7:00，闹钟响起。你叫程野，是这条街上最普通不过的上班族。手机里躺着一条你每天都收到的消息：「今天 21:47，别去地铁站。」",
      "next": "c1_b1"
    },
    "c1_b1": {
      "ch": 1,
      "scene": "bedroom",
      "bgm": "mystery",
      "sp": "程野",
      "p": "cheng",
      "face": "calm",
      "t": "7:00，闹钟准时响起。你睁开眼，看见天花板上那道和昨天一模一样的裂缝，手机里躺着同一条未读消息：「今天 21:47，别去地铁站。」",
      "choices": [
        {
          "t": "把这句话和时间记进备忘录",
          "next": "c1_b1_a",
          "eff": {
            "note": true
          }
        },
        {
          "t": "先起床拉开窗帘看看外面",
          "next": "c1_b1_b",
          "eff": {
            "trust": 1
          }
        }
      ]
    },
    "c1_b1_a": {
      "ch": 1,
      "scene": "bedroom",
      "bgm": "mystery",
      "sp": "程野",
      "p": "cheng",
      "face": "calm",
      "t": "备忘录里已经有六条一模一样的记录，每一条都写着「7:00 醒来」。你盯着屏幕看了几秒，手指有点发凉。",
      "choices": [
        {
          "t": "把所有记录从头核对一遍",
          "next": "c1_b2",
          "eff": {
            "note": true
          }
        },
        {
          "t": "写下今天的日期，提醒自己别忘",
          "next": "c1_b1_as",
          "eff": {
            "trust": 1
          }
        }
      ]
    },
    "c1_b1_as": {
      "ch": 1,
      "scene": "bedroom",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "日期确实停在同一页。窗外阳光很好，楼下那只橘猫正蹲在垃圾桶盖上，姿势和前六天没有丝毫差别。",
      "next": "c1_b2"
    },
    "c1_b1_b": {
      "ch": 1,
      "scene": "bedroom",
      "bgm": "mystery",
      "sp": "程野",
      "p": "cheng",
      "face": "calm",
      "t": "窗外是普通的清晨，早点摊冒着热气，上班的人低头赶路。只有楼下那只橘猫抬头看了你一眼，像在确认你是不是也醒了。",
      "choices": [
        {
          "t": "下楼去喂那只橘猫",
          "next": "c1_b2",
          "eff": {
            "trust": 1
          }
        },
        {
          "t": "留意街上有没有不对劲的地方",
          "next": "c1_b1_bs",
          "eff": {
            "truth": true
          }
        }
      ]
    },
    "c1_b1_bs": {
      "ch": 1,
      "scene": "bedroom",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "街角钟楼的指针停在一个奇怪的位置。你数了数，钟面下方似乎刻着一行很小的字，被晨光晒得发白。",
      "next": "c1_b2"
    },
    "c1_b2": {
      "ch": 1,
      "scene": "morning_street",
      "bgm": "office",
      "sp": "程野",
      "p": "cheng",
      "face": "calm",
      "t": "早上八点，街口那辆 404 路公交照例进站。穿浅色外套的女孩夏栀站在站牌下，手里捧着一杯热豆浆，像是等了你很久。",
      "choices": [
        {
          "t": "走过去和夏栀打招呼",
          "next": "c1_b2_a",
          "eff": {
            "trust": 1
          }
        },
        {
          "t": "先去追那辆 404 路公交",
          "next": "c1_b2_b",
          "eff": {
            "loops": 1
          }
        }
      ]
    },
    "c1_b2_a": {
      "ch": 1,
      "scene": "morning_street",
      "bgm": "office",
      "sp": "程野",
      "p": "cheng",
      "face": "calm",
      "t": "夏栀看见你，眼睛亮了一下：「今天也这么早？你昨天不是说要去地铁站附近看看吗？」她顿住，「昨天……我怎么会说昨天？」",
      "choices": [
        {
          "t": "问她记不记得昨天发生过什么",
          "next": "c1_b3",
          "eff": {
            "truth": true
          }
        },
        {
          "t": "告诉她你记得很清楚",
          "next": "c1_b2_as",
          "eff": {
            "trust": 1
          }
        }
      ]
    },
    "c1_b2_as": {
      "ch": 1,
      "scene": "morning_street",
      "bgm": "office",
      "sp": "",
      "p": "",
      "t": "夏栀捧着豆浆想了想：「好像每次说到昨天，脑子就空一块。不过看见你，我又觉得今天一定会顺利。」",
      "next": "c1_b3"
    },
    "c1_b2_b": {
      "ch": 1,
      "scene": "morning_street",
      "bgm": "office",
      "sp": "程野",
      "p": "cheng",
      "face": "calm",
      "t": "你挤上公交，车厢里空荡荡的，司机从后视镜看了你一眼：「小伙子，今天第七趟了吧？」你愣在原地。",
      "choices": [
        {
          "t": "问司机怎么知道是第七趟",
          "next": "c1_b3",
          "eff": {
            "note": true
          }
        },
        {
          "t": "先坐到终点站看看",
          "next": "c1_b2_bs",
          "eff": {
            "truth": true
          }
        }
      ]
    },
    "c1_b2_bs": {
      "ch": 1,
      "scene": "morning_street",
      "bgm": "office",
      "sp": "",
      "p": "",
      "t": "司机没再说话，只把车停在终点站。站牌背后贴着一张旧告示：「钟楼维修，禁止入内。」落款日期被雨水泡得看不清。",
      "next": "c1_b3"
    },
    "c1_b3": {
      "ch": 1,
      "scene": "cafe_loop",
      "bgm": "calm",
      "sp": "夏栀",
      "p": "xia",
      "face": "calm",
      "t": "中午，你和夏栀躲进街角咖啡馆。老板娘端来两杯拿铁，杯垫上印着店里的座右铭：「今天也要好好过。」夏栀盯着那行字笑了一下：「听着像在催我们。」",
      "choices": [
        {
          "t": "告诉夏栀，你可能被困在同一天里",
          "next": "c1_b3_a",
          "eff": {
            "trust": 1
          }
        },
        {
          "t": "先不惊动她，观察她每天的习惯",
          "next": "c1_b3_b",
          "eff": {
            "note": true
          }
        }
      ]
    },
    "c1_b3_a": {
      "ch": 1,
      "scene": "cafe_loop",
      "bgm": "calm",
      "sp": "夏栀",
      "p": "xia",
      "face": "calm",
      "t": "夏栀听完没有害怕，只把豆浆杯转了半圈：「难怪。我总觉得这杯豆浆我喝过很多次，每次都是同一个温度。」",
      "choices": [
        {
          "t": "问她是否记得晚上 21:47",
          "next": "c1_b4",
          "eff": {
            "truth": true
          }
        },
        {
          "t": "请她帮你一起记住今天的细节",
          "next": "c1_b3_as",
          "eff": {
            "trust": 1
          }
        }
      ]
    },
    "c1_b3_as": {
      "ch": 1,
      "scene": "cafe_loop",
      "bgm": "calm",
      "sp": "",
      "p": "",
      "t": "「21:47……」夏栀的手指停在杯沿，「地铁站，脚手架。每次我赶到那里，都会看见同一个孩子站在警戒线里。」",
      "next": "c1_b4"
    },
    "c1_b3_b": {
      "ch": 1,
      "scene": "cafe_loop",
      "bgm": "calm",
      "sp": "夏栀",
      "p": "xia",
      "face": "calm",
      "t": "夏栀每天十一点都会把靠窗的位置让给一位老人，十二点会喂门口的三花猫，下午三点会去钟楼下的旧书摊翻同一本画册。",
      "choices": [
        {
          "t": "把她每天的习惯记下来",
          "next": "c1_b4",
          "eff": {
            "note": true
          }
        },
        {
          "t": "陪她一起去喂门口的三花猫",
          "next": "c1_b3_bs",
          "eff": {
            "trust": 1
          }
        }
      ]
    },
    "c1_b3_bs": {
      "ch": 1,
      "scene": "cafe_loop",
      "bgm": "calm",
      "sp": "",
      "p": "",
      "t": "三花猫吃完猫粮，忽然抬头朝钟楼方向叫了一声。夏栀摸摸它的头：「它最近总这样，像在提醒我们什么。」",
      "next": "c1_b4"
    },
    "c1_b4": {
      "ch": 1,
      "scene": "morning_street",
      "bgm": "mystery",
      "sp": "程野",
      "p": "cheng",
      "face": "shock",
      "t": "下午两点二十分，咖啡馆墙上的挂钟忽然停了。钟面玻璃映出街对面的钟楼，塔尖上有一道不属于这个季节的光，一闪即逝。",
      "choices": [
        {
          "t": "立刻冲向钟楼",
          "next": "c1_b4_a",
          "eff": {
            "truth": true
          }
        },
        {
          "t": "先检查咖啡馆的挂钟与日历",
          "next": "c1_b4_b",
          "eff": {
            "key": true
          }
        }
      ]
    },
    "c1_b4_a": {
      "ch": 1,
      "scene": "morning_street",
      "bgm": "mystery",
      "sp": "程野",
      "p": "cheng",
      "face": "shock",
      "t": "钟楼大门上了锁，门缝里透出机械转动的声音。你抬头看塔顶，那只常年不走的钟，此刻指针正轻轻颤着。",
      "choices": [
        {
          "t": "顺着外墙的旧梯子往上爬",
          "next": "c1_b5",
          "eff": {
            "anchor": true
          }
        },
        {
          "t": "先记下钟面指针的位置",
          "next": "c1_b4_as",
          "eff": {
            "note": true
          }
        }
      ]
    },
    "c1_b4_as": {
      "ch": 1,
      "scene": "morning_street",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "梯子尽头的机房里，一排巨大的黄铜齿轮缓缓转动。正中央的齿轮上刻着「锚」，旁边挂着一把生锈的小钥匙。",
      "next": "c1_b5"
    },
    "c1_b4_b": {
      "ch": 1,
      "scene": "morning_street",
      "bgm": "mystery",
      "sp": "程野",
      "p": "cheng",
      "face": "shock",
      "t": "咖啡馆挂钟的背面贴着一张维修单：「404 路末班车司机程师傅，钟楼钥匙一把，寄存于地铁站储物柜 34 号。」",
      "choices": [
        {
          "t": "记下储物柜号码与名字",
          "next": "c1_b5",
          "eff": {
            "key": true
          }
        },
        {
          "t": "问老板娘维修单是谁留下的",
          "next": "c1_b4_bs",
          "eff": {
            "trust": 1
          }
        }
      ]
    },
    "c1_b4_bs": {
      "ch": 1,
      "scene": "morning_street",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "老板娘一边擦杯子一边说：「很多年前的事了。那位师傅说，钟楼要是再走起来，就说明有人要回来了。」",
      "next": "c1_b5"
    },
    "c1_b5": {
      "ch": 1,
      "scene": "subway_platform",
      "bgm": "danger",
      "sp": "程野",
      "p": "cheng",
      "face": "shock",
      "t": "晚上九点四十七分，地铁站出口传来刺耳的刹车声。脚手架上的广告牌正在坠落，夏栀已经冲过去抱住了一个吓呆的孩子。",
      "choices": [
        {
          "t": "冲过去把夏栀和孩子一起拉出来",
          "next": "c1_b5_a",
          "eff": {
            "trust": 1,
            "loops": 1
          }
        },
        {
          "t": "停在原地，记下事故发生的每个细节",
          "next": "c1_b5_b",
          "eff": {
            "truth": true
          }
        }
      ]
    },
    "c1_b5_a": {
      "ch": 1,
      "scene": "subway_platform",
      "bgm": "danger",
      "sp": "程野",
      "p": "cheng",
      "face": "shock",
      "t": "你扑过去时，广告牌擦着夏栀的肩膀砸在地上。孩子吓哭了，夏栀却抬头朝你笑了一下：「还好，今天赶上了。」",
      "choices": [
        {
          "t": "把夏栀和孩子带到安全的地方",
          "next": "c2_intro",
          "eff": {
            "trust": 1
          }
        },
        {
          "t": "回头看一眼事故发生的源头",
          "next": "c1_b5_as",
          "eff": {
            "truth": true
          }
        }
      ]
    },
    "c1_b5_as": {
      "ch": 1,
      "scene": "subway_platform",
      "bgm": "danger",
      "sp": "",
      "p": "",
      "t": "你看见脚手架顶端的锁扣被人动过手脚，切口平整，不像意外。还没等你细看，眼前忽然一黑，闹钟响了。",
      "next": "c2_intro"
    },
    "c1_b5_b": {
      "ch": 1,
      "scene": "subway_platform",
      "bgm": "danger",
      "sp": "程野",
      "p": "cheng",
      "face": "shock",
      "t": "广告牌坠落的瞬间，你注意到钟楼方向亮了一下。夏栀的身影被灰尘吞没，周围的声音像被按了静音键，然后闹钟响了。",
      "choices": [
        {
          "t": "记住钟楼亮起的时间",
          "next": "c2_intro",
          "eff": {
            "anchor": true
          }
        },
        {
          "t": "把锁扣被人动过手脚记下来",
          "next": "c1_b5_bs",
          "eff": {
            "truth": true
          }
        }
      ]
    },
    "c1_b5_bs": {
      "ch": 1,
      "scene": "subway_platform",
      "bgm": "danger",
      "sp": "",
      "p": "",
      "t": "闹钟把你拉回 7:00。天花板上还是那道裂缝，手机里还是那条消息，只是这一次，你确定自己看见有人对脚手架动过手。",
      "next": "c2_intro"
    },
    "c2_intro": {
      "ch": 2,
      "scene": "cafe_loop",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "第七次循环，你终于不再慌着逃。14:20 的挂钟裂缝、钟楼顶端的齿轮、地铁站 34 号储物柜——这条街上的每一个时间，都像被谁调慢了一分钟。",
      "next": "c2_b1"
    },
    "c2_b1": {
      "ch": 2,
      "scene": "subway_platform",
      "bgm": "mystery",
      "sp": "程野",
      "p": "cheng",
      "face": "calm",
      "t": "这一次，你决定先去找维修单上的储物柜。地铁站旧储物区灯光昏暗，34 号柜门虚掩着，里面放着一本写满字的旧笔记本和一张父亲的工作证。",
      "choices": [
        {
          "t": "用找到的钥匙打开 34 号柜",
          "next": "c2_b1_a",
          "eff": {
            "key": true
          }
        },
        {
          "t": "先去找夏栀，把今天的发现告诉她",
          "next": "c2_b1_b",
          "eff": {
            "trust": 1
          }
        }
      ]
    },
    "c2_b1_a": {
      "ch": 2,
      "scene": "subway_platform",
      "bgm": "mystery",
      "sp": "程野",
      "p": "cheng",
      "face": "calm",
      "t": "柜门打开，里面果然躺着一本旧笔记本，封皮上写着：「给下一个发现钟楼停摆的人」。第一页画着整条街的钟表位置。",
      "choices": [
        {
          "t": "把笔记本和父亲的工作证收好",
          "next": "c2_b2",
          "eff": {
            "note": true
          }
        },
        {
          "t": "翻看工作证背面有没有留言",
          "next": "c2_b1_as",
          "eff": {
            "truth": true
          }
        }
      ]
    },
    "c2_b1_as": {
      "ch": 2,
      "scene": "subway_platform",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "工作证背面写着一行字：「钟楼是锚，咖啡店是针，储物柜是门。别让针停在 21:47。」字迹是父亲的。",
      "next": "c2_b2"
    },
    "c2_b1_b": {
      "ch": 2,
      "scene": "subway_platform",
      "bgm": "mystery",
      "sp": "程野",
      "p": "cheng",
      "face": "calm",
      "t": "你找到夏栀时，她正蹲在钟楼脚下看那只三花猫。她见你跑来，先递给你一瓶水：「你今天跑得比昨天还急。」",
      "choices": [
        {
          "t": "问她怎么知道昨天的事",
          "next": "c2_b2",
          "eff": {
            "truth": true
          }
        },
        {
          "t": "把水接过来，先缓一口气",
          "next": "c2_b1_bs",
          "eff": {
            "trust": 1
          }
        }
      ]
    },
    "c2_b1_bs": {
      "ch": 2,
      "scene": "subway_platform",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "夏栀自己也愣住了：「我不知道……就是觉得这句话我说过很多遍。程野，我们是不是忘了什么很重要的事？」",
      "next": "c2_b2"
    },
    "c2_b2": {
      "ch": 2,
      "scene": "cafe_loop",
      "bgm": "mystery",
      "sp": "程野",
      "p": "cheng",
      "face": "calm",
      "t": "旧笔记本的规则写得很清楚：循环由钟楼锚点维持，每天 21:47 锚点会把时间拨回 7:00；若想离开，必须在 21:47 前让锚点归零，或者把它交给下一个人。",
      "choices": [
        {
          "t": "仔细读完所有规则与留白",
          "next": "c2_b2_a",
          "eff": {
            "note": true
          }
        },
        {
          "t": "用手机把关键页拍下来",
          "next": "c2_b2_b",
          "eff": {
            "truth": true
          }
        }
      ]
    },
    "c2_b2_a": {
      "ch": 2,
      "scene": "cafe_loop",
      "bgm": "mystery",
      "sp": "程野",
      "p": "cheng",
      "face": "calm",
      "t": "规则最后一页画着两个齿轮，一大一小，旁边写着：「大齿轮是钟楼，小齿轮是人心。只有两边同时停下，今天才会结束。」",
      "choices": [
        {
          "t": "把「人心」两个字圈出来",
          "next": "c2_b3",
          "eff": {
            "note": true
          }
        },
        {
          "t": "对照笔记本上的钟表位置图",
          "next": "c2_b2_as",
          "eff": {
            "truth": true
          }
        }
      ]
    },
    "c2_b2_as": {
      "ch": 2,
      "scene": "cafe_loop",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "图上把咖啡馆的挂钟标成「针」：每天 14:20 它都会停一次，那是锚点松动的缝隙，也是唯一能进入钟楼机房的时间。",
      "next": "c2_b3"
    },
    "c2_b2_b": {
      "ch": 2,
      "scene": "cafe_loop",
      "bgm": "mystery",
      "sp": "程野",
      "p": "cheng",
      "face": "calm",
      "t": "拍完照，你发现笔记本最后一页夹着一张旧照片：父亲站在钟楼前，身边还有一个扎马尾的小女孩，眉眼像极了夏栀。",
      "choices": [
        {
          "t": "问夏栀认不认识照片里的人",
          "next": "c2_b3",
          "eff": {
            "truth": true
          }
        },
        {
          "t": "把照片小心收好",
          "next": "c2_b2_bs",
          "eff": {
            "trust": 1
          }
        }
      ]
    },
    "c2_b2_bs": {
      "ch": 2,
      "scene": "cafe_loop",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "夏栀接过照片看了很久，轻声说：「这好像是我小时候。可我不记得自己去过钟楼。」",
      "next": "c2_b3"
    },
    "c2_b3": {
      "ch": 2,
      "scene": "morning_street",
      "bgm": "mystery",
      "sp": "老罗",
      "p": "luo",
      "face": "calm",
      "t": "街角修表摊的老罗头也不抬地说：「今天第七次见你了，小伙子。钟楼以前也走过，后来停了。停的那天，有个修表匠把自己锁在了机房里。」",
      "choices": [
        {
          "t": "相信老罗，请他多说些当年的事",
          "next": "c2_b3_a",
          "eff": {
            "trust": 1
          }
        },
        {
          "t": "趁他不注意，溜进钟楼机房查看",
          "next": "c2_b3_b",
          "eff": {
            "truth": true
          }
        }
      ]
    },
    "c2_b3_a": {
      "ch": 2,
      "scene": "morning_street",
      "bgm": "mystery",
      "sp": "老罗",
      "p": "luo",
      "face": "calm",
      "t": "老罗放下镊子：「你父亲当年说，钟楼不能停，停了就会有人困在同一天。可他自己又去把钟拨停了，说是为了救一个小姑娘。」",
      "choices": [
        {
          "t": "问那个小姑娘后来怎么样了",
          "next": "c2_b4",
          "eff": {
            "truth": true
          }
        },
        {
          "t": "请老罗帮忙照看钟楼入口",
          "next": "c2_b3_as",
          "eff": {
            "trust": 1
          }
        }
      ]
    },
    "c2_b3_as": {
      "ch": 2,
      "scene": "morning_street",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "老罗摇头：「不知道。只记得那之后，钟楼再没走过，街上倒是多了个爱喝豆浆的姑娘，每天准时从这儿路过。」",
      "next": "c2_b4"
    },
    "c2_b3_b": {
      "ch": 2,
      "scene": "morning_street",
      "bgm": "mystery",
      "sp": "老罗",
      "p": "luo",
      "face": "calm",
      "t": "机房里的黄铜齿轮比想象中安静。你蹲在齿轮箱旁，看见内侧刻着一行新漆的字：「第 7 次之前，把钥匙交给值得信任的人。」",
      "choices": [
        {
          "t": "把齿轮箱里的旧钥匙取出来",
          "next": "c2_b4",
          "eff": {
            "key": true
          }
        },
        {
          "t": "查看齿轮上刻着的日期",
          "next": "c2_b3_bs",
          "eff": {
            "note": true
          }
        }
      ]
    },
    "c2_b3_bs": {
      "ch": 2,
      "scene": "morning_street",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "日期正好是七年前。那天之后，钟楼的钟就再没有走过，而父亲的修表摊也再没有开过。",
      "next": "c2_b4"
    },
    "c2_b4": {
      "ch": 2,
      "scene": "clock_room",
      "bgm": "mystery",
      "sp": "程野",
      "p": "cheng",
      "face": "calm",
      "t": "14:20，咖啡馆挂钟再次停摆。你和夏栀顺着旧梯子爬上钟楼机房，巨大的齿轮正缓慢转动，中央那颗刻着「锚」的齿轮却纹丝不动。",
      "choices": [
        {
          "t": "检查中央齿轮的卡榫，尝试重新设定锚点",
          "next": "c2_b4_a",
          "eff": {
            "anchor": true
          }
        },
        {
          "t": "检查咖啡馆挂钟与钟楼齿轮的连线",
          "next": "c2_b4_b",
          "eff": {
            "key": true
          }
        }
      ]
    },
    "c2_b4_a": {
      "ch": 2,
      "scene": "clock_room",
      "bgm": "mystery",
      "sp": "程野",
      "p": "cheng",
      "face": "calm",
      "t": "你在齿轮背后找到一枚松脱的卡榫。把它推回原位时，整座钟楼轻轻震了一下，塔顶那只长针往前跳了一格。",
      "choices": [
        {
          "t": "把卡榫固定好，记住新的指针位置",
          "next": "c2_b5",
          "eff": {
            "anchor": true
          }
        },
        {
          "t": "观察齿轮转动时有没有别的异常",
          "next": "c2_b4_as",
          "eff": {
            "note": true
          }
        }
      ]
    },
    "c2_b4_as": {
      "ch": 2,
      "scene": "clock_room",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "指针停在了 21:46。只差一分钟——你忽然明白，只要让锚点多停一分钟，21:47 也许就不会发生。",
      "next": "c2_b5"
    },
    "c2_b4_b": {
      "ch": 2,
      "scene": "clock_room",
      "bgm": "mystery",
      "sp": "程野",
      "p": "cheng",
      "face": "calm",
      "t": "连线另一端一直延伸到咖啡馆的天花板。挂钟背面藏着一只小木盒，里面是一张旧车票和一把刻着「34」的钥匙。",
      "choices": [
        {
          "t": "把木盒和车票一起收好",
          "next": "c2_b5",
          "eff": {
            "key": true
          }
        },
        {
          "t": "把连线重新接稳",
          "next": "c2_b4_bs",
          "eff": {
            "anchor": true
          }
        }
      ]
    },
    "c2_b4_bs": {
      "ch": 2,
      "scene": "clock_room",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "连线接稳后，挂钟的秒针重新走了起来。楼下传来老板娘的声音：「咦，今天这钟怎么慢了一分钟？」",
      "next": "c2_b5"
    },
    "c2_b5": {
      "ch": 2,
      "scene": "subway_platform",
      "bgm": "sad",
      "sp": "夏栀",
      "p": "xia",
      "face": "sad",
      "t": "傍晚，夏栀坐在站台长椅上，手里攥着一张旧报纸。报纸头版写着七年前的一则新闻：「地铁站脚手架事故，一名女孩获救，修表匠失踪。」",
      "choices": [
        {
          "t": "答应夏栀，这一次一定救下所有人",
          "next": "c2_b5_a",
          "eff": {
            "trust": 1
          }
        },
        {
          "t": "追问她是不是记得七年前的事",
          "next": "c2_b5_b",
          "eff": {
            "truth": true
          }
        }
      ]
    },
    "c2_b5_a": {
      "ch": 2,
      "scene": "subway_platform",
      "bgm": "sad",
      "sp": "夏栀",
      "p": "xia",
      "face": "sad",
      "t": "夏栀低头看着报纸：「我总觉得那个被救的女孩是我。可我不记得救我的那个人长什么样，只记得他手腕上戴着一块旧表。」",
      "choices": [
        {
          "t": "告诉她，那个人是你父亲",
          "next": "c2_b6",
          "eff": {
            "truth": true
          }
        },
        {
          "t": "轻轻握住她的手，说这次一起面对",
          "next": "c2_b5_as",
          "eff": {
            "trust": 1
          }
        }
      ]
    },
    "c2_b5_as": {
      "ch": 2,
      "scene": "subway_platform",
      "bgm": "sad",
      "sp": "",
      "p": "",
      "t": "夏栀抬起头，眼里有泪光，却笑了一下：「怪不得我每天都想在这条街上多待一会儿。原来我一直在等一个不认识的人回来。」",
      "next": "c2_b6"
    },
    "c2_b5_b": {
      "ch": 2,
      "scene": "subway_platform",
      "bgm": "sad",
      "sp": "夏栀",
      "p": "xia",
      "face": "sad",
      "t": "「我记得钟楼，记得脚手架，记得一个穿工装的男人把我推开。」夏栀声音很轻，「可每次想到他的脸，脑子就像被按了暂停。」",
      "choices": [
        {
          "t": "把父亲的照片拿给她看",
          "next": "c2_b6",
          "eff": {
            "truth": true
          }
        },
        {
          "t": "告诉她记忆可以慢慢想，不必急",
          "next": "c2_b5_bs",
          "eff": {
            "trust": 1
          }
        }
      ]
    },
    "c2_b5_bs": {
      "ch": 2,
      "scene": "subway_platform",
      "bgm": "sad",
      "sp": "",
      "p": "",
      "t": "夏栀看着照片上的人，手指轻轻碰了碰：「是他。我就知道他不是一个普通的修表匠。」",
      "next": "c2_b6"
    },
    "c2_b6": {
      "ch": 2,
      "scene": "bedroom",
      "bgm": "office",
      "sp": "程野",
      "p": "cheng",
      "face": "calm",
      "t": "又一次 7:00。你在备忘录里写下所有线索，把笔记本摊在床头。窗外那只橘猫照例蹲在垃圾桶上，只是这次它朝你叫了一声。",
      "choices": [
        {
          "t": "把笔记整理成一份行动清单",
          "next": "c2_b6_a",
          "eff": {
            "note": true,
            "anchor": true
          }
        },
        {
          "t": "先躺回去多睡十分钟，保存体力",
          "next": "c2_b6_b",
          "eff": {
            "trust": 1,
            "loops": 1
          }
        }
      ]
    },
    "c2_b6_a": {
      "ch": 2,
      "scene": "bedroom",
      "bgm": "office",
      "sp": "程野",
      "p": "cheng",
      "face": "calm",
      "t": "清单写满一整页：14:20 钟楼机房、34 号储物柜、咖啡馆挂钟、21:46 锚点。每一条后面都画了一个小勾。",
      "choices": [
        {
          "t": "把清单折好放进胸前的口袋",
          "next": "c3_intro",
          "eff": {
            "note": true
          }
        },
        {
          "t": "对着清单默念一遍今天的顺序",
          "next": "c2_b6_as",
          "eff": {
            "anchor": true
          }
        }
      ]
    },
    "c2_b6_as": {
      "ch": 2,
      "scene": "bedroom",
      "bgm": "office",
      "sp": "",
      "p": "",
      "t": "窗外阳光照进来，备忘录上的字像在发光。你忽然觉得，这一天也许不是牢笼，而是一道反复给你改正机会的题。",
      "next": "c3_intro"
    },
    "c2_b6_b": {
      "ch": 2,
      "scene": "bedroom",
      "bgm": "office",
      "sp": "程野",
      "p": "cheng",
      "face": "calm",
      "t": "你闭上眼，却睡不着。脑海里反复闪过 21:47 的画面：坠落的广告牌、冲出去的夏栀、还有钟楼顶端那道短暂的光。",
      "choices": [
        {
          "t": "干脆起身，提前去钟楼守着",
          "next": "c3_intro",
          "eff": {
            "truth": true
          }
        },
        {
          "t": "给自己泡杯咖啡，稳住呼吸",
          "next": "c2_b6_bs",
          "eff": {
            "trust": 1
          }
        }
      ]
    },
    "c2_b6_bs": {
      "ch": 2,
      "scene": "bedroom",
      "bgm": "office",
      "sp": "",
      "p": "",
      "t": "咖啡的热气让房间暖了一些。你看着杯底沉下去的渣，忽然想起父亲以前说过：修表的人不能急，越急，针越容易断。",
      "next": "c3_intro"
    },
    "c3_intro": {
      "ch": 3,
      "scene": "clock_room",
      "bgm": "danger",
      "sp": "",
      "p": "",
      "t": "21:30，钟楼机房。巨大的齿轮在你面前缓缓转动，中央刻着「锚」字的齿轮正一下一下发亮。楼下，夏栀已经站在地铁站出口。",
      "next": "c3_b1"
    },
    "c3_b1": {
      "ch": 3,
      "scene": "clock_room",
      "bgm": "danger",
      "sp": "程野",
      "p": "cheng",
      "face": "calm",
      "t": "21:30，钟楼机房。中央齿轮上的「锚」字亮起微光，指针已经指向 21:46。楼下传来地铁进站的提示音，夏栀正站在站台出口。",
      "choices": [
        {
          "t": "把锚点卡榫固定住，让时间停在 21:46",
          "next": "c3_b1_a",
          "eff": {
            "anchor": true
          }
        },
        {
          "t": "先去 34 号储物柜取回父亲的旧表",
          "next": "c3_b1_b",
          "eff": {
            "key": true
          }
        }
      ]
    },
    "c3_b1_a": {
      "ch": 3,
      "scene": "clock_room",
      "bgm": "danger",
      "sp": "程野",
      "p": "cheng",
      "face": "calm",
      "t": "你用力按下卡榫，齿轮发出清脆的一声。墙上的挂钟停在 21:46，整条街的声音像被拉长了一拍。",
      "choices": [
        {
          "t": "把指针又往前拨了一格",
          "next": "c3_b2",
          "eff": {
            "anchor": true
          }
        },
        {
          "t": "守在齿轮旁，等夏栀的信号",
          "next": "c3_b1_as",
          "eff": {
            "trust": 1
          }
        }
      ]
    },
    "c3_b1_as": {
      "ch": 3,
      "scene": "clock_room",
      "bgm": "danger",
      "sp": "",
      "p": "",
      "t": "指针停在 21:47 前一格。你听见楼下有人在喊你的名字，声音穿过玻璃，清清楚楚。",
      "next": "c3_b2"
    },
    "c3_b1_b": {
      "ch": 3,
      "scene": "clock_room",
      "bgm": "danger",
      "sp": "程野",
      "p": "cheng",
      "face": "calm",
      "t": "34 号柜里除了旧表，还有一张折好的便条：「表停的时候，锚就会松。别怕，把它交给你信的人。」",
      "choices": [
        {
          "t": "把旧表戴到手腕上",
          "next": "c3_b2",
          "eff": {
            "key": true
          }
        },
        {
          "t": "把便条收好，快步赶回钟楼",
          "next": "c3_b1_bs",
          "eff": {
            "truth": true
          }
        }
      ]
    },
    "c3_b1_bs": {
      "ch": 3,
      "scene": "clock_room",
      "bgm": "danger",
      "sp": "",
      "p": "",
      "t": "旧表贴在手腕上，秒针走得很稳。你忽然听见表壳里传来很轻的滴答声，和钟楼齿轮的节奏一模一样。",
      "next": "c3_b2"
    },
    "c3_b2": {
      "ch": 3,
      "scene": "clock_room",
      "bgm": "sad",
      "sp": "夏栀",
      "p": "xia",
      "face": "calm",
      "t": "夏栀也爬上了钟楼。她看见你手腕上的旧表，愣了一下：「这块表……我小时候见过。那个把我推开的人，手腕上就戴着它。」",
      "choices": [
        {
          "t": "听夏栀把她记得的事说完",
          "next": "c3_b2_a",
          "eff": {
            "trust": 1
          }
        },
        {
          "t": "把旧表与钟楼齿轮的纹路对照",
          "next": "c3_b2_b",
          "eff": {
            "truth": true
          }
        }
      ]
    },
    "c3_b2_a": {
      "ch": 3,
      "scene": "clock_room",
      "bgm": "sad",
      "sp": "夏栀",
      "p": "xia",
      "face": "calm",
      "t": "夏栀靠着机房的墙慢慢坐下：「原来循环不是钟楼的错。是我一直不敢让那一天结束，才会把所有人一起拉回来。」",
      "choices": [
        {
          "t": "告诉她，这不是她的错",
          "next": "c3_b3",
          "eff": {
            "trust": 1
          }
        },
        {
          "t": "问她愿不愿意让今天真正过去",
          "next": "c3_b2_as",
          "eff": {
            "truth": true
          }
        }
      ]
    },
    "c3_b2_as": {
      "ch": 3,
      "scene": "clock_room",
      "bgm": "sad",
      "sp": "",
      "p": "",
      "t": "「愿意。」夏栀看着窗外，「可我不想再有人替我挡。这一次，我们一起把该救的人救出来，然后好好告别。」",
      "next": "c3_b3"
    },
    "c3_b2_b": {
      "ch": 3,
      "scene": "clock_room",
      "bgm": "sad",
      "sp": "夏栀",
      "p": "xia",
      "face": "calm",
      "t": "旧表背面的刻纹和齿轮上的「锚」字完全吻合。你终于明白父亲留下的不是坏掉的钟，而是一个可以交到别人手里的选择。",
      "choices": [
        {
          "t": "把表放进齿轮中央的凹槽",
          "next": "c3_b3",
          "eff": {
            "anchor": true
          }
        },
        {
          "t": "先把表壳里的纸条取出来",
          "next": "c3_b2_bs",
          "eff": {
            "note": true
          }
        }
      ]
    },
    "c3_b2_bs": {
      "ch": 3,
      "scene": "clock_room",
      "bgm": "sad",
      "sp": "",
      "p": "",
      "t": "纸条上写着：「如果看到这张纸条的人还在犹豫，就想想你为什么要回来。答案不在钟里，在人身上。」",
      "next": "c3_b3"
    },
    "c3_b3": {
      "ch": 3,
      "scene": "subway_platform",
      "bgm": "danger",
      "sp": "程野",
      "p": "cheng",
      "face": "shock",
      "t": "21:46，站台出口传来熟悉的刹车声。脚手架上的广告牌开始倾斜，一个孩子追着气球跑进警戒线，夏栀已经迈出脚步。",
      "choices": [
        {
          "t": "冲过去，先把孩子抱离警戒线",
          "next": "c3_b3_a",
          "eff": {
            "truth": true
          }
        },
        {
          "t": "一把拉住夏栀，不让她独自冲过去",
          "next": "c3_b3_b",
          "eff": {
            "trust": 1
          }
        }
      ]
    },
    "c3_b3_a": {
      "ch": 3,
      "scene": "subway_platform",
      "bgm": "danger",
      "sp": "程野",
      "p": "cheng",
      "face": "shock",
      "t": "你抢先抱起孩子退到安全线外。夏栀紧跟着赶到，伸手去扶摇摇欲坠的广告牌，你反手把她也拉进怀里。",
      "choices": [
        {
          "t": "朝楼上大喊，让钟楼停下锚点",
          "next": "c3_b4",
          "eff": {
            "anchor": true
          }
        },
        {
          "t": "回头看向人群里那个动过手脚的人",
          "next": "c3_b3_as",
          "eff": {
            "truth": true
          }
        }
      ]
    },
    "c3_b3_as": {
      "ch": 3,
      "scene": "subway_platform",
      "bgm": "danger",
      "sp": "",
      "p": "",
      "t": "广告牌轰然落地，碎片四溅，却没有人受伤。你看见附近一个戴灰帽子的男人悄悄退进人群，手里还攥着半截工具。",
      "next": "c3_b4"
    },
    "c3_b3_b": {
      "ch": 3,
      "scene": "subway_platform",
      "bgm": "danger",
      "sp": "程野",
      "p": "cheng",
      "face": "shock",
      "t": "你死死拉住夏栀。她挣了一下，很快安静下来，回头看着你：「可孩子还在里面。」她眼里没有责怪，只有着急。",
      "choices": [
        {
          "t": "告诉她，这次换你去救",
          "next": "c3_b4",
          "eff": {
            "truth": true
          }
        },
        {
          "t": "拉着她一起冲过去，两个人一起救",
          "next": "c3_b3_bs",
          "eff": {
            "trust": 1
          }
        }
      ]
    },
    "c3_b3_bs": {
      "ch": 3,
      "scene": "subway_platform",
      "bgm": "danger",
      "sp": "",
      "p": "",
      "t": "你们一左一右抱起孩子退开，广告牌在身后砸得粉碎。夏栀喘着气笑起来：「原来两个人一起，真的来得及。」",
      "next": "c3_b4"
    },
    "c3_b4": {
      "ch": 3,
      "scene": "clock_room",
      "bgm": "mystery",
      "sp": "夏栀",
      "p": "xia",
      "face": "calm",
      "t": "危险过去，钟楼上的指针仍停在 21:47 前。旧表在你手腕上轻轻震动，像在等一个最后的答案。夏栀站在你身边，手心里全是汗。",
      "choices": [
        {
          "t": "告诉夏栀，只要记住今天，就能一起打破循环",
          "next": "c3_b4_a",
          "eff": {
            "note": true
          }
        },
        {
          "t": "把旧表交给夏栀，自己留下稳定锚点",
          "next": "c3_b4_b",
          "eff": {
            "trust": 1
          }
        }
      ]
    },
    "c3_b4_a": {
      "ch": 3,
      "scene": "clock_room",
      "bgm": "mystery",
      "sp": "夏栀",
      "p": "xia",
      "face": "calm",
      "t": "「我听得到。」夏栀闭了闭眼，「今天发生的每一件事，我都记得。原来不是我不能结束这一天，是以前没有人陪我一起记得。」",
      "choices": [
        {
          "t": "把笔记本上的线索一条条说给她听",
          "next": "c3_b5",
          "eff": {
            "note": true
          }
        },
        {
          "t": "把旧表递到她面前",
          "next": "c3_b4_as",
          "eff": {
            "truth": true
          }
        }
      ]
    },
    "c3_b4_as": {
      "ch": 3,
      "scene": "clock_room",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "夏栀接过旧表，却没有戴，只把它握在掌心：「那就一起记。明天醒来的时候，我会记得你，你也会记得我。」",
      "next": "c3_b5"
    },
    "c3_b4_b": {
      "ch": 3,
      "scene": "clock_room",
      "bgm": "mystery",
      "sp": "夏栀",
      "p": "xia",
      "face": "calm",
      "t": "你把表按在齿轮中央。机房里响起沉稳的滴答声，像一颗心慢慢找回自己的节拍。",
      "choices": [
        {
          "t": "让夏栀站到安全的地方",
          "next": "c3_b5",
          "eff": {
            "trust": 1
          }
        },
        {
          "t": "把锚点最后的刻度调准",
          "next": "c3_b4_bs",
          "eff": {
            "anchor": true
          }
        }
      ]
    },
    "c3_b4_bs": {
      "ch": 3,
      "scene": "clock_room",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "夏栀退到门口，却没有离开。她看着你的背影，轻声说：「程野，不管今天重来多少次，我都会来这里找你。」",
      "next": "c3_b5"
    },
    "c3_b5": {
      "ch": 3,
      "scene": "clock_room",
      "bgm": "dawn",
      "sp": "程野",
      "p": "cheng",
      "face": "calm",
      "t": "天快亮了。钟楼外的天色从墨蓝转向灰白，街上的灯一盏盏熄灭。你手里的旧表、父亲的笔记本和那把 34 号钥匙，都安静地躺在机房的工作台上。",
      "choices": [
        {
          "t": "把所有线索重新整理一遍，准备结束循环",
          "next": "c3_b5_a",
          "eff": {
            "note": true
          }
        },
        {
          "t": "走去窗边，握住夏栀的手",
          "next": "c3_b5_b",
          "eff": {
            "trust": 1
          }
        }
      ]
    },
    "c3_b5_a": {
      "ch": 3,
      "scene": "clock_room",
      "bgm": "dawn",
      "sp": "程野",
      "p": "cheng",
      "face": "calm",
      "t": "你把笔记本翻到最后一页，在父亲的字迹下面写下今天的日期。笔尖停住时，你终于知道该在下面补上什么。",
      "choices": [
        {
          "t": "写下「今天到此为止」",
          "next": "c3_final",
          "eff": {
            "truth": true
          }
        },
        {
          "t": "把旧表摆回工作台中央",
          "next": "c3_b5_as",
          "eff": {
            "anchor": true
          }
        }
      ]
    },
    "c3_b5_as": {
      "ch": 3,
      "scene": "clock_room",
      "bgm": "dawn",
      "sp": "",
      "p": "",
      "t": "字迹落在纸上，机房的齿轮同时慢了下来。夏栀在身后轻轻吸了口气：「外面天亮了。」",
      "next": "c3_final"
    },
    "c3_b5_b": {
      "ch": 3,
      "scene": "clock_room",
      "bgm": "dawn",
      "sp": "程野",
      "p": "cheng",
      "face": "calm",
      "t": "夏栀的手很暖。你们站在钟楼窗边，看着街道从灰蓝慢慢亮起来，早点摊的灯重新亮起，第一班公交缓缓驶进站。",
      "choices": [
        {
          "t": "对她说明天见",
          "next": "c3_final",
          "eff": {
            "trust": 1
          }
        },
        {
          "t": "把旧表递给她看",
          "next": "c3_b5_bs",
          "eff": {
            "key": true
          }
        }
      ]
    },
    "c3_b5_bs": {
      "ch": 3,
      "scene": "clock_room",
      "bgm": "dawn",
      "sp": "",
      "p": "",
      "t": "夏栀低头看着表盘，秒针正一格一格往前走。她笑了：「这次它真的在走。程野，我们好像真的走到明天了。」",
      "next": "c3_final"
    },
    "c3_final": {
      "ch": 3,
      "scene": "clock_room",
      "bgm": "dawn",
      "sp": "程野",
      "p": "cheng",
      "face": "calm",
      "t": "21:47 前的最后几秒，旧表在你腕上滴答作响。夏栀站在你身边，钟楼外整条街的灯都亮着。你必须做出选择。",
      "choices": [
        {
          "t": "带所有人离开事故点，把锚点归零",
          "next": "c3_route_break"
        },
        {
          "t": "销毁钟楼核心，让循环停下",
          "next": "c3_route_destroy"
        },
        {
          "t": "留在循环里，陪夏栀度过今天",
          "next": "c3_route_save"
        },
        {
          "t": "把锚点交给夏栀，自己留在钟楼",
          "next": "c3_route_anchor"
        },
        {
          "t": "放弃抵抗，等待第 100 次循环",
          "next": "c3_route_giveup"
        }
      ]
    },
    "c3_route_break": {
      "ch": 3,
      "scene": "clock_room",
      "bgm": "dawn",
      "sp": "",
      "p": "",
      "t": "【归零锚点】你按住中央齿轮，准备让时间往前走。",
      "branch": [
        {
          "if": {
            "note": true,
            "truth": true,
            "key": true,
            "anchor": true
          },
          "next": "end_broken_loop"
        },
        {
          "if": {
            "truth": true,
            "anchor": true
          },
          "next": "end_stop_disaster"
        },
        {
          "if": {
            "anchor": true
          },
          "next": "end_one_more_day"
        }
      ],
      "else": "end_loop_forever"
    },
    "c3_route_destroy": {
      "ch": 3,
      "scene": "clock_room",
      "bgm": "danger",
      "sp": "",
      "p": "",
      "t": "【销毁核心】你举起扳手，对准钟楼核心的固定销。",
      "branch": [
        {
          "if": {
            "anchor": true,
            "truth": true,
            "note": true,
            "key": true
          },
          "next": "end_broken_loop"
        },
        {
          "if": {
            "truth": true,
            "key": true
          },
          "next": "end_stop_disaster"
        }
      ],
      "else": "end_lost_self"
    },
    "c3_route_save": {
      "ch": 3,
      "scene": "subway_platform",
      "bgm": "sad",
      "sp": "",
      "p": "",
      "t": "【留下陪伴】你没有去碰锚点，只是朝夏栀伸出手。",
      "branch": [
        {
          "if": {
            "anchor": true,
            "trust": {
              "gte": 2
            }
          },
          "next": "end_shared_dawn"
        },
        {
          "if": {
            "trust": {
              "gte": 1
            }
          },
          "next": "end_one_more_day"
        }
      ],
      "else": "end_loop_forever"
    },
    "c3_route_anchor": {
      "ch": 3,
      "scene": "clock_room",
      "bgm": "sad",
      "sp": "",
      "p": "",
      "t": "【交出锚点】你把旧表放进夏栀掌心，自己坐回齿轮旁。",
      "branch": [
        {
          "if": {
            "note": true,
            "anchor": true
          },
          "next": "end_become_anchor"
        }
      ],
      "else": "end_lost_self"
    },
    "c3_route_giveup": {
      "ch": 3,
      "scene": "loop_void",
      "bgm": "sad",
      "sp": "",
      "p": "",
      "t": "【放弃抵抗】你松开手，任由钟声把时间拨回原点。",
      "branch": [
        {
          "if": {
            "loops": {
              "gte": 3
            }
          },
          "next": "end_lost_self"
        }
      ],
      "else": "end_loop_forever"
    },
    "end_broken_loop": {
      "ch": 3,
      "scene": "morning_street",
      "bgm": "dawn",
      "sp": "",
      "p": "cheng",
      "face": "smile",
      "ending": "broken_loop",
      "t": "21:47 的钟声响起，却第一次没有把时间拨回原点。夏栀和孩子站在安全线外，钟楼顶端的齿轮缓缓停下，旧表在腕上走完了最后一格。第二天早上，你在自己的床上自然醒来，手机里没有那条警告；窗外阳光很好，街角咖啡馆的挂钟正指向 7:01。"
    },
    "end_stop_disaster": {
      "ch": 3,
      "scene": "subway_platform",
      "bgm": "hope",
      "sp": "",
      "p": "xia",
      "face": "smile",
      "ending": "stop_disaster",
      "t": "你把锚点停在 21:46，提前一分钟拉走了孩子。广告牌砸在空地上，夏栀喘着气笑起来。钟楼在晨光里安静下来，循环像一场退去的潮水；有些记忆还模糊着，但明天已经真的到来。"
    },
    "end_shared_dawn": {
      "ch": 3,
      "scene": "bedroom",
      "bgm": "dawn",
      "sp": "",
      "p": "xia",
      "face": "smile",
      "ending": "shared_dawn",
      "t": "你没有去碰锚点，只是握住夏栀的手。钟楼齿轮在两个人的呼吸声里慢慢停下，21:47 过去时，整条街的灯同时亮起。第二天 7:00，闹钟响过之后，门外传来熟悉的敲门声：「程野，今天也一起走吧。」"
    },
    "end_one_more_day": {
      "ch": 3,
      "scene": "bedroom",
      "bgm": "sad",
      "sp": "",
      "p": "cheng",
      "face": "calm",
      "ending": "one_more_day",
      "t": "你在最后一刻犹豫了。钟声照常响起，22:00 的街道像被橡皮擦去，你再次在 7:00 醒来。备忘录里多了一行字：「下次，把话说完。」你翻身坐起，决定再试一次。"
    },
    "end_become_anchor": {
      "ch": 3,
      "scene": "clock_room",
      "bgm": "sad",
      "sp": "",
      "p": "cheng",
      "face": "sad",
      "ending": "become_anchor",
      "t": "你把旧表放进夏栀掌心，自己坐回齿轮旁。指针从此不再停摆，钟楼每天准时敲响，街上的人继续过着普通的每一天。只有夏栀偶尔路过钟楼时会抬头停一会儿，觉得那里好像有人在等她。"
    },
    "end_lost_self": {
      "ch": 3,
      "scene": "loop_void",
      "bgm": "danger",
      "sp": "",
      "p": "",
      "ending": "lost_self",
      "t": "一次又一次的重来把你的记忆磨成了碎屑。闹钟再次响起时，你看着备忘录里陌生的名字，只觉得这一天漫长得望不到头。窗外那只橘猫照旧蹲在垃圾桶上，而你终于不再记得自己为什么要醒来。"
    },
    "end_loop_forever": {
      "ch": 3,
      "scene": "bedroom",
      "bgm": "danger",
      "sp": "",
      "p": "cheng",
      "face": "shock",
      "ending": "loop_forever",
      "t": "21:47 的刹车声照常响起。你没能把锚点归零，也没能留住夏栀的信任，钟楼把时间拨回原点。7:00，闹钟准时响起；手机里躺着同一条消息：「今天 21:47，别去地铁站。」"
    }
  }
};
