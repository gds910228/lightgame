// 末班车 剧情节点数据 —— 数据与叙事引擎完全分离。
export const STORY = {
  "id": "last-bus",
  "title": "末班车",
  "enTitle": "THE LAST BUS",
  "subtitle": "404 路 · 三章都市怪谈互动叙事",
  "intro": "23:40，夜班编辑林晚在站牌下等到了 404 路末班车。车门吱呀打开，司机只说了一句：「往里走，别问终点。」车上坐着抱纸飞机的男孩、提菜篮的阿姨、靠窗的白衣女人——每个人都有一张旧车票，而终点站根本不在任何地图上。",
  "prefix": "bus.",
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
      "title": "23:40 的站牌",
      "sub": "404 路 · 不该存在的末班车"
    },
    {
      "n": 2,
      "kicker": "第二章",
      "title": "404 路",
      "sub": "纸飞机 · 青菜巷 · 雾中的桥"
    },
    {
      "n": 3,
      "kicker": "第三章",
      "title": "终点站的灯",
      "sub": "旧报社 · 天亮以前"
    }
  ],
  "vars": {
    "fare": {
      "init": 1,
      "min": 0,
      "max": 3,
      "hidden": false,
      "label": "车票据点"
    },
    "empathy": {
      "init": 0,
      "min": 0,
      "max": 2,
      "hidden": false,
      "label": "乘客共情"
    },
    "ticket": {
      "init": false,
      "hidden": true,
      "label": "旧车票"
    },
    "roster": {
      "init": false,
      "hidden": true,
      "label": "乘客名单"
    },
    "bell": {
      "init": false,
      "hidden": true,
      "label": "下车铃"
    },
    "map": {
      "init": false,
      "hidden": true,
      "label": "旧线路图"
    }
  },
  "characters": {
    "lin": {
      "name": "林晚",
      "role": "夜班编辑 · 误上末班车的人",
      "hair": "#2c2a36",
      "hair2": "#4a4758",
      "skin": "#f0d0bc",
      "skinShade": "#cfa48d",
      "cloth": "#3c4c64",
      "cloth2": "#1e2a38",
      "accent": "#e8b45a",
      "eye": "#3c3c48",
      "style": "bob",
      "accessory": "glasses",
      "defaultFace": "calm",
      "seed": 0.1
    },
    "zhou": {
      "name": "老周",
      "role": "404 路末班车司机",
      "hair": "#8f8d88",
      "hair2": "#b0ada7",
      "skin": "#dfc0a7",
      "skinShade": "#ba967d",
      "cloth": "#3e454c",
      "cloth2": "#20252a",
      "accent": "#d0a35e",
      "eye": "#3b352e",
      "style": "short",
      "accessory": "scarf",
      "defaultFace": "calm",
      "seed": 0.3
    },
    "ning": {
      "name": "阿宁",
      "role": "抱纸飞机的乘客男孩",
      "hair": "#3a2e2a",
      "hair2": "#5c4840",
      "skin": "#f2d3c0",
      "skinShade": "#d0a58f",
      "cloth": "#4b6a7a",
      "cloth2": "#263a44",
      "accent": "#ffd08a",
      "eye": "#47382f",
      "style": "short",
      "accessory": "pin",
      "defaultFace": "calm",
      "seed": 0.5
    },
    "mei": {
      "name": "梅姨",
      "role": "提菜篮的乘客",
      "hair": "#4a4038",
      "hair2": "#6e5e52",
      "skin": "#e9c8b0",
      "skinShade": "#c59e86",
      "cloth": "#5a4a52",
      "cloth2": "#30272c",
      "accent": "#c98a6a",
      "eye": "#3f352e",
      "style": "bun",
      "accessory": "scarf",
      "defaultFace": "sad",
      "seed": 0.7
    }
  },
  "theme": {
    "titleScene": "bus_stop",
    "titlePortrait": "",
    "titleBgm": "mystery",
    "ui": {
      "accent": "#e8b45a",
      "accent2": "#8fc6d9",
      "ink": "#070b10"
    },
    "palette": {
      "top": "#0a111a",
      "bottom": "#1b2a38"
    }
  },
  "scenes": {
    "bus_stop": {
      "type": "road",
      "name": "23:40 的站牌",
      "bgm": "mystery",
      "palette": {
        "top": "#111c2a",
        "bottom": "#3f5264"
      }
    },
    "bus_inside": {
      "type": "room",
      "name": "404 路车厢",
      "bgm": "mystery",
      "palette": {
        "wall": "#1b2632",
        "top": "#0e1720",
        "bottom": "#070c12",
        "lamp": "#ffcf87"
      }
    },
    "tunnel": {
      "type": "road",
      "name": "雨雾公路",
      "bgm": "tense",
      "palette": {
        "top": "#0a1218",
        "bottom": "#2a3640"
      }
    },
    "river_bridge": {
      "type": "forest",
      "name": "跨江旧桥",
      "bgm": "sad",
      "palette": {
        "top": "#0d1822",
        "bottom": "#324252",
        "window": "#ffcf87"
      }
    },
    "terminal": {
      "type": "station",
      "name": "终点站旧报社",
      "bgm": "dawn",
      "palette": {
        "planet": "#7ba7c9",
        "warn": "#ffcf87"
      }
    }
  },
  "endings": [
    {
      "id": "dawn_terminal",
      "title": "天亮终点站",
      "rank": "true",
      "subtitle": "真结局 · 把每一位乘客送到该下的站",
      "desc": "你按着旧线路图，把阿宁、梅姨、周宁和老周一一送到站，又在旧报社前稳稳停下车。天亮时，404 路的末班车终于开到了终点，老周在乘客席上安静地睡了一觉。",
      "hint": "集齐旧车票、乘客名单、下车铃与旧线路图，并有一定共情，按线路图把车开回正确终点。"
    },
    {
      "id": "free_rides",
      "title": "送他们下车",
      "rank": "good",
      "subtitle": "好结局 · 每一站都有人接",
      "desc": "你陪着每位乘客把未说完的话说完，纸飞机飞到了妈妈手里，萝卜汤送到了七楼，老周也终于听见那句「不是你的错」。车到终点时，车上的人都在笑。",
      "hint": "拥有旧线路图与乘客名单（或高共情与名单），选择按图开车或陪伴乘客。"
    },
    {
      "id": "next_stop",
      "title": "下一站，回家",
      "rank": "good",
      "subtitle": "好结局 · 记者在旧报社下车",
      "desc": "你拿着旧车票按响下车铃，在旧报社站稳稳下车。二楼那盏灯还亮着，桌上摆着十年前没写完的稿子。你坐下来，替那趟末班车写完了最后一段。",
      "hint": "同时持有旧车票与下车铃，选择拉铃在下一站下车。"
    },
    {
      "id": "seat_swap",
      "title": "替班乘客",
      "rank": "normal",
      "subtitle": "普通结局 · 你留在了这趟车上",
      "desc": "你选择陪乘客走完这一程，却在最后一刻错过了自己的站。车门合上时，你发现手里多了一张写着「林晚」的旧车票，座位旁的空位正等着下一位夜归人。",
      "hint": "拥有下车铃与共情或较高共情时，选择按铃或陪伴却缺少关键车票/线路图。"
    },
    {
      "id": "loop_line",
      "title": "404 路夜班",
      "rank": "normal",
      "subtitle": "普通结局 · 你接过了方向盘",
      "desc": "你接过老周的方向盘，把车开回了雨夜的起点。404 路从此多了一位年轻的夜班司机，每晚 23:40 准时在站牌下停下，等着下一个赶末班车的人。",
      "hint": "拥有旧线路图（或按图开车缺少名单/共情）时，选择按图开车或接过方向盘。"
    },
    {
      "id": "missing_stop",
      "title": "不存在的站",
      "rank": "bad",
      "subtitle": "坏结局 · 在雾里错按了铃",
      "desc": "你没有线路图，也没能看清车票上的站名。车在雾里停下，车门打开后外面只有一片白茫茫的雨。你听见自己的名字在报站器里响了一遍，随后被雾吞没。",
      "hint": "缺少线路图/车票等关键线索时，选择按图开车或在下一站下车。"
    },
    {
      "id": "empty_bus",
      "title": "空车",
      "rank": "bad",
      "subtitle": "坏结局 · 车灯熄灭之后",
      "desc": "你没能把乘客送下车，也没能接过方向盘。终点站的灯一盏盏熄灭，车厢里的座位慢慢空了下来。等天亮时，有人发现 404 路末班车停在站牌旁，车上一个人也没有。",
      "hint": "缺少共情或线路图时，选择陪伴、接过方向盘或关掉车灯。"
    }
  ],
  "dailyMods": [
    {
      "id": "bus-ticket",
      "label": "旧票在手：开局持有旧车票",
      "desc": "开局即拿到旧车票",
      "effects": {
        "ticket": true
      }
    },
    {
      "id": "bus-roster",
      "label": "名单在册：开局持有乘客名单",
      "desc": "开局即拿到乘客名单",
      "effects": {
        "roster": true
      }
    },
    {
      "id": "bus-bell",
      "label": "铃声清亮：开局持有下车铃",
      "desc": "开局即可使用下车铃",
      "effects": {
        "bell": true
      }
    },
    {
      "id": "bus-map",
      "label": "线路图完备：开局持有旧线路图",
      "desc": "开局即拿到旧线路图",
      "effects": {
        "map": true
      }
    },
    {
      "id": "bus-empathy",
      "label": "夜班善意：乘客共情 +1",
      "desc": "开局共情 +1",
      "effects": {
        "empathy": 1
      }
    },
    {
      "id": "bus-fare",
      "label": "多投一币：车票据点 +1",
      "desc": "开局多一枚车票印记",
      "effects": {
        "fare": 1
      }
    },
    {
      "id": "bus-calm",
      "label": "雨夜如常：无额外修正",
      "desc": "末班车准时进站",
      "effects": {}
    }
  ],
  "authorNotes": {
    "title": "末班车 · 作者手记",
    "intro": "一辆只在雨夜出现的 404 路，一张写着乘客名字的旧车票，还有一位开了十年夜班车的司机。",
    "sections": [
      {
        "title": "创作缘起",
        "body": "都市怪谈最动人的地方，不是鬼，而是没来得及说出口的话。末班车上的乘客都在等一个站，老周在等一句原谅，而林晚在等一篇写完的稿子。"
      },
      {
        "title": "三章结构",
        "body": "第一章让读者和主角一起误上末班车，建立车票、名单与报站规则；第二章逐站送阿宁与梅姨下车，揭开老周与十年前事故；第三章抵达终点站，让记者与司机各自完成告别。"
      },
      {
        "title": "分支设计思路",
        "body": "车票据点与共情是两条明线，旧车票、乘客名单、下车铃与旧线路图是四个隐藏要素。按图开车、拉铃下车、陪伴乘客、接过方向盘与关灯结束五条路线，决定谁能到站、谁会被留下。"
      },
      {
        "title": "实现备注",
        "body": "404 路车厢、雨雾公路、跨江旧桥与终点站全部由 Canvas 程序化绘制；BGM 随雨夜与晨光切换，分支图谱与每日挑战沿用系列通用壳层。"
      }
    ]
  },
  "start": "c1_intro",
  "nodes": {
    "c1_intro": {
      "ch": 1,
      "scene": "bus_stop",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "23:40，雨下得很密。你抱着刚改完的稿子冲出写字楼，站牌下只有一盏忽明忽暗的路灯。一辆没有线路号的旧公交缓缓停在面前，车门吱呀打开。",
      "next": "c1_b1"
    },
    "c1_b1": {
      "ch": 1,
      "scene": "bus_stop",
      "bgm": "mystery",
      "sp": "林晚",
      "p": "lin",
      "face": "calm",
      "t": "23:40，写字楼的灯只剩你这一层还亮着。你赶在末班车关门前冲到站牌下，一辆没有线路号的旧公交正好停在面前，车门吱呀打开。",
      "choices": [
        {
          "t": "上车投币，找个靠窗的位置坐下",
          "next": "c1_b1_a",
          "eff": {
            "fare": 1
          }
        },
        {
          "t": "先看清站牌上的线路与末班时间",
          "next": "c1_b1_b",
          "eff": {
            "map": true
          }
        }
      ]
    },
    "c1_b1_a": {
      "ch": 1,
      "scene": "bus_stop",
      "bgm": "mystery",
      "sp": "林晚",
      "p": "lin",
      "face": "calm",
      "t": "投币箱发出一声闷响。司机老周头也不抬：「往里走，别问终点。」车厢里坐着几个人，安静得只能听见雨刷摆动的声音。",
      "choices": [
        {
          "t": "在后排靠窗的位置坐下",
          "next": "c1_b2",
          "eff": {
            "empathy": 1
          }
        },
        {
          "t": "问老周这辆车开往哪里",
          "next": "c1_b1_as",
          "eff": {
            "ticket": true
          }
        }
      ]
    },
    "c1_b1_as": {
      "ch": 1,
      "scene": "bus_stop",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "老周从后视镜里看了你一眼，递来一张旧车票：「上面写着站名。看清了再问。」车票边缘已经磨得发白。",
      "next": "c1_b2"
    },
    "c1_b1_b": {
      "ch": 1,
      "scene": "bus_stop",
      "bgm": "mystery",
      "sp": "林晚",
      "p": "lin",
      "face": "calm",
      "t": "站牌上没有 404 路。最底下一行用红漆写着「末班 23:40」，旁边贴着一张泛黄的手写告示：「雨夜加开，只送该回家的人。」",
      "choices": [
        {
          "t": "把告示上的字拍下来",
          "next": "c1_b2",
          "eff": {
            "roster": true
          }
        },
        {
          "t": "记下站牌旁生锈的旧线路图",
          "next": "c1_b1_bs",
          "eff": {
            "map": true
          }
        }
      ]
    },
    "c1_b1_bs": {
      "ch": 1,
      "scene": "bus_stop",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "旧线路图上有五个站名，最后一个被人用黑笔涂掉，只留下一个模糊的「终」字。你听见身后车门合拢的声音。",
      "next": "c1_b2"
    },
    "c1_b2": {
      "ch": 1,
      "scene": "bus_inside",
      "bgm": "mystery",
      "sp": "林晚",
      "p": "lin",
      "face": "calm",
      "t": "车厢里一共四位乘客：靠门坐着一个抱纸飞机的男孩，中间是提着菜篮的梅姨，靠窗的白衣女人一直望着雨幕，还有一个空座位像在等谁。",
      "choices": [
        {
          "t": "和司机老周搭话，问这趟车的规矩",
          "next": "c1_b2_a",
          "eff": {
            "ticket": true
          }
        },
        {
          "t": "远远观察每一位乘客",
          "next": "c1_b2_b",
          "eff": {
            "roster": true
          }
        }
      ]
    },
    "c1_b2_a": {
      "ch": 1,
      "scene": "bus_inside",
      "bgm": "mystery",
      "sp": "林晚",
      "p": "lin",
      "face": "calm",
      "t": "老周说：「这车只认票，不认人。每个人手上都有一张票，票上写着他们该下的站。到站了，铃会响。」",
      "choices": [
        {
          "t": "问自己的票上写着哪一站",
          "next": "c1_b3",
          "eff": {
            "ticket": true
          }
        },
        {
          "t": "问那空座位是留给谁的",
          "next": "c1_b2_as",
          "eff": {
            "empathy": 1
          }
        }
      ]
    },
    "c1_b2_as": {
      "ch": 1,
      "scene": "bus_inside",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "老周没有回答，只抬手指了指后视镜。镜子里，空座位上方似乎浮着一层很淡的雾。",
      "next": "c1_b3"
    },
    "c1_b2_b": {
      "ch": 1,
      "scene": "bus_inside",
      "bgm": "mystery",
      "sp": "林晚",
      "p": "lin",
      "face": "calm",
      "t": "男孩阿宁把纸飞机贴在胸口，嘴里小声念着「妈妈在纸飞机站等我」；梅姨不停把菜篮里的青菜摆正；白衣女人手里攥着一张旧照片。",
      "choices": [
        {
          "t": "把乘客的样子记进采访本",
          "next": "c1_b3",
          "eff": {
            "roster": true
          }
        },
        {
          "t": "朝男孩的方向轻轻笑了笑",
          "next": "c1_b2_bs",
          "eff": {
            "empathy": 1
          }
        }
      ]
    },
    "c1_b2_bs": {
      "ch": 1,
      "scene": "bus_inside",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "阿宁看见你在笑，鼓起勇气把纸飞机举高了一点，又飞快地收了回去。",
      "next": "c1_b3"
    },
    "c1_b3": {
      "ch": 1,
      "scene": "bus_inside",
      "bgm": "mystery",
      "sp": "林晚",
      "p": "lin",
      "face": "calm",
      "t": "老周趁红灯把一张车票递到你手里。票面写着「林晚，终点站」，背面却密密麻麻写着一串名字：阿宁、梅姨、周德海……你的名字在最后。",
      "choices": [
        {
          "t": "收好车票，把背面的名单记下来",
          "next": "c1_b3_a",
          "eff": {
            "ticket": true,
            "roster": true
          }
        },
        {
          "t": "把车票还给老周，问他这些名字是谁",
          "next": "c1_b3_b",
          "eff": {
            "roster": true
          }
        }
      ]
    },
    "c1_b3_a": {
      "ch": 1,
      "scene": "bus_inside",
      "bgm": "mystery",
      "sp": "林晚",
      "p": "lin",
      "face": "calm",
      "t": "你借着车窗外的路灯看清名单，一共七个人。最后两行被雨水晕开，只能辨认出「周」和「林」。",
      "choices": [
        {
          "t": "把名单仔细抄进采访本",
          "next": "c1_b4",
          "eff": {
            "roster": true
          }
        },
        {
          "t": "把车票夹进手机壳里",
          "next": "c1_b3_as",
          "eff": {
            "ticket": true
          }
        }
      ]
    },
    "c1_b3_as": {
      "ch": 1,
      "scene": "bus_inside",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "车票背面在你掌心微微发烫。你忽然想起白天主编说的话：「今晚的稿子，写一条回家的路。」",
      "next": "c1_b4"
    },
    "c1_b3_b": {
      "ch": 1,
      "scene": "bus_inside",
      "bgm": "mystery",
      "sp": "林晚",
      "p": "lin",
      "face": "calm",
      "t": "老周接过车票，没有收回去，只轻声说：「名单是这趟车要送的人。有人上车，就有人下车。你是最后一个。」",
      "choices": [
        {
          "t": "问最后一个是什么意思",
          "next": "c1_b4",
          "eff": {
            "map": true
          }
        },
        {
          "t": "问前几个人都在哪一站下",
          "next": "c1_b3_bs",
          "eff": {
            "roster": true
          }
        }
      ]
    },
    "c1_b3_bs": {
      "ch": 1,
      "scene": "bus_inside",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "老周看着前方的雨幕：「阿宁在纸飞机站，梅姨在青菜巷，至于后面两位……要看你愿不愿意让他们下车。」",
      "next": "c1_b4"
    },
    "c1_b4": {
      "ch": 1,
      "scene": "bus_inside",
      "bgm": "tense",
      "sp": "老周",
      "p": "zhou",
      "face": "calm",
      "t": "公交车驶入一段没有路灯的路。报站器忽然响起，声音沙哑：「下一站，纸飞机站。」你看向窗外，站牌上却写着「建设中」。",
      "choices": [
        {
          "t": "问老周报站器是不是坏了",
          "next": "c1_b4_a",
          "eff": {
            "map": true
          }
        },
        {
          "t": "凑近车窗看外面有没有站牌",
          "next": "c1_b4_b",
          "eff": {
            "bell": true
          }
        }
      ]
    },
    "c1_b4_a": {
      "ch": 1,
      "scene": "bus_inside",
      "bgm": "tense",
      "sp": "老周",
      "p": "zhou",
      "face": "calm",
      "t": "老周摇摇头：「报站器没坏。地图上没有的站，车也得停。有人要在这里下车。」",
      "choices": [
        {
          "t": "把头探出窗外寻找站牌",
          "next": "c1_b5",
          "eff": {
            "map": true
          }
        },
        {
          "t": "问车上的乘客谁要在纸飞机站下",
          "next": "c1_b4_as",
          "eff": {
            "roster": true
          }
        }
      ]
    },
    "c1_b4_as": {
      "ch": 1,
      "scene": "bus_inside",
      "bgm": "tense",
      "sp": "",
      "p": "",
      "t": "雨幕里，一根旧站牌从雾中慢慢显出来，蓝底白字写着「纸飞机站」，站牌下空无一人。",
      "next": "c1_b5"
    },
    "c1_b4_b": {
      "ch": 1,
      "scene": "bus_inside",
      "bgm": "tense",
      "sp": "老周",
      "p": "zhou",
      "face": "calm",
      "t": "车窗上方嵌着一排旧式下车铃，铜制按钮被磨得发亮。铃绳上系着一条褪色的红布，像有人每天都会擦拭它。",
      "choices": [
        {
          "t": "伸手碰了碰下车铃",
          "next": "c1_b5",
          "eff": {
            "bell": true
          }
        },
        {
          "t": "记下按钮旁刻着的站名",
          "next": "c1_b4_bs",
          "eff": {
            "roster": true
          }
        }
      ]
    },
    "c1_b4_bs": {
      "ch": 1,
      "scene": "bus_inside",
      "bgm": "tense",
      "sp": "",
      "p": "",
      "t": "铃铛旁刻着五个站名，前三个清晰，后两个被人用刀划得模糊。你数了数，车上的座位正好也少两个。",
      "next": "c1_b5"
    },
    "c1_b5": {
      "ch": 1,
      "scene": "bus_inside",
      "bgm": "sad",
      "sp": "阿宁",
      "p": "ning",
      "face": "calm",
      "t": "车缓缓停下。抱纸飞机的男孩阿宁站起来，却迟迟没有走向车门。他小声说：「阿姨说，纸飞机飞到天上，妈妈就能看见。可我折了好多只，都没飞起来。」",
      "choices": [
        {
          "t": "蹲下来，帮阿宁把纸飞机折好",
          "next": "c1_b5_a",
          "eff": {
            "empathy": 1
          }
        },
        {
          "t": "问他妈妈在纸飞机站做什么",
          "next": "c1_b5_b",
          "eff": {
            "roster": true
          }
        }
      ]
    },
    "c1_b5_a": {
      "ch": 1,
      "scene": "bus_inside",
      "bgm": "sad",
      "sp": "阿宁",
      "p": "ning",
      "face": "calm",
      "t": "你接过那张皱巴巴的作业纸，三两下折出一只尖头纸飞机。阿宁眼睛亮了：「姐姐好厉害！妈妈说，飞得最远的那架能送到天上。」",
      "choices": [
        {
          "t": "陪阿宁一起把纸飞机掷出去",
          "next": "c2_intro",
          "eff": {
            "empathy": 1
          }
        },
        {
          "t": "问他想对妈妈说什么",
          "next": "c1_b5_as",
          "eff": {
            "roster": true
          }
        }
      ]
    },
    "c1_b5_as": {
      "ch": 1,
      "scene": "bus_inside",
      "bgm": "sad",
      "sp": "",
      "p": "",
      "t": "纸飞机穿过车窗的缝隙，在雨幕里绕了一个圈，竟然平稳地飞向站牌上方。阿宁拍着手笑了：「飞到了！妈妈看见了！」",
      "next": "c2_intro"
    },
    "c1_b5_b": {
      "ch": 1,
      "scene": "bus_inside",
      "bgm": "sad",
      "sp": "阿宁",
      "p": "ning",
      "face": "calm",
      "t": "阿宁低头捏着衣角：「妈妈在站台那边等我。她说如果下雨，就让我坐 404 路去找她，不要一个人跑。」",
      "choices": [
        {
          "t": "牵着他的手送他到车门口",
          "next": "c2_intro",
          "eff": {
            "empathy": 1
          }
        },
        {
          "t": "把他说的话记进采访本",
          "next": "c1_b5_bs",
          "eff": {
            "roster": true
          }
        }
      ]
    },
    "c1_b5_bs": {
      "ch": 1,
      "scene": "bus_inside",
      "bgm": "sad",
      "sp": "",
      "p": "",
      "t": "你在采访本上写下「阿宁，纸飞机站」。字迹刚落，车门外忽然亮起一盏小灯。",
      "next": "c2_intro"
    },
    "c2_intro": {
      "ch": 2,
      "scene": "bus_inside",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "车厢里灯光昏黄，报站器报出的站名一个比一个陌生。纸飞机、菜篮、旧车票和一张空座位，都在提醒你这趟车并不普通。",
      "next": "c2_b1"
    },
    "c2_b1": {
      "ch": 2,
      "scene": "bus_inside",
      "bgm": "sad",
      "sp": "梅姨",
      "p": "mei",
      "face": "calm",
      "t": "车门重新关上，梅姨把菜篮往脚边挪了挪。篮子里是几棵小青菜、一袋豆腐皮和一只掉了漆的保温桶。她说：「我儿子今晚加班，我给他送点热的。」",
      "choices": [
        {
          "t": "帮梅姨把菜篮提到座位上放稳",
          "next": "c2_b1_a",
          "eff": {
            "empathy": 1
          }
        },
        {
          "t": "问她儿子住在哪一站",
          "next": "c2_b1_b",
          "eff": {
            "roster": true
          }
        }
      ]
    },
    "c2_b1_a": {
      "ch": 2,
      "scene": "bus_inside",
      "bgm": "sad",
      "sp": "梅姨",
      "p": "mei",
      "face": "calm",
      "t": "菜篮比看上去重，保温桶里还温着汤。梅姨笑着说：「他总说公司楼下的外卖不好吃。我就想，反正我也睡不着，送一趟呗。」",
      "choices": [
        {
          "t": "夸她煮的汤闻起来很香",
          "next": "c2_b2",
          "eff": {
            "empathy": 1
          }
        },
        {
          "t": "问她平时是不是也坐这趟车",
          "next": "c2_b1_as",
          "eff": {
            "roster": true
          }
        }
      ]
    },
    "c2_b1_as": {
      "ch": 2,
      "scene": "bus_inside",
      "bgm": "sad",
      "sp": "",
      "p": "",
      "t": "梅姨愣了一下：「平时……我记不清了。好像坐过很多次，又好像今天是第一次。小同志，你知道青菜巷在哪吗？」",
      "next": "c2_b2"
    },
    "c2_b1_b": {
      "ch": 2,
      "scene": "bus_inside",
      "bgm": "sad",
      "sp": "梅姨",
      "p": "mei",
      "face": "calm",
      "t": "「青菜巷 7 号楼。」梅姨脱口而出，自己也怔了怔，「怪了，这地址我念叨了好多年，可那栋楼前年就拆了。」",
      "choices": [
        {
          "t": "问她儿子现在在哪里工作",
          "next": "c2_b2",
          "eff": {
            "roster": true
          }
        },
        {
          "t": "安慰她，说今晚一定能送到",
          "next": "c2_b1_bs",
          "eff": {
            "empathy": 1
          }
        }
      ]
    },
    "c2_b1_bs": {
      "ch": 2,
      "scene": "bus_inside",
      "bgm": "sad",
      "sp": "",
      "p": "",
      "t": "梅姨抱着保温桶点了点头。车厢的灯闪了一下，你看见她脚边的菜篮影子微微透明。",
      "next": "c2_b2"
    },
    "c2_b2": {
      "ch": 2,
      "scene": "bus_inside",
      "bgm": "mystery",
      "sp": "林晚",
      "p": "lin",
      "face": "calm",
      "t": "靠窗的白衣女人终于转过头。她脸色很白，手里攥着一张旧车票，票面日期是十年前的 11 月 17 日，站名一栏写着「终点」。",
      "choices": [
        {
          "t": "请她把旧车票给自己看看",
          "next": "c2_b2_a",
          "eff": {
            "ticket": true
          }
        },
        {
          "t": "问她是否也在等某一站",
          "next": "c2_b2_b",
          "eff": {
            "map": true
          }
        }
      ]
    },
    "c2_b2_a": {
      "ch": 2,
      "scene": "bus_inside",
      "bgm": "mystery",
      "sp": "林晚",
      "p": "lin",
      "face": "calm",
      "t": "旧车票的纸质和你的那张一模一样，只是日期早了十年。背面也写着一串名字，最上面一行被划掉了，只剩一个「周」字。",
      "choices": [
        {
          "t": "把旧车票与自己的车票并排比较",
          "next": "c2_b3",
          "eff": {
            "ticket": true
          }
        },
        {
          "t": "问她认不认识司机老周",
          "next": "c2_b2_as",
          "eff": {
            "roster": true
          }
        }
      ]
    },
    "c2_b2_as": {
      "ch": 2,
      "scene": "bus_inside",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "两张车票的边角纹路完全吻合，像出自同一台老式售票机。你抬头时，老周正从后视镜里看着那张旧票，眼神很沉。",
      "next": "c2_b3"
    },
    "c2_b2_b": {
      "ch": 2,
      "scene": "bus_inside",
      "bgm": "mystery",
      "sp": "林晚",
      "p": "lin",
      "face": "calm",
      "t": "白衣女人轻声说：「我等的不是站。我在等一个人把车开到终点，然后告诉我，那天不是他的错。」",
      "choices": [
        {
          "t": "问她十年前发生了什么",
          "next": "c2_b3",
          "eff": {
            "map": true
          }
        },
        {
          "t": "看向驾驶座上的老周",
          "next": "c2_b2_bs",
          "eff": {
            "roster": true
          }
        }
      ]
    },
    "c2_b2_bs": {
      "ch": 2,
      "scene": "bus_inside",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "老周握着方向盘的手紧了一下，喉结动了动，却什么也没说。雨刷一下一下刮过玻璃，像在数着时间。",
      "next": "c2_b3"
    },
    "c2_b3": {
      "ch": 2,
      "scene": "bus_inside",
      "bgm": "tense",
      "sp": "",
      "p": "",
      "face": "calm",
      "t": "车厢广播忽然响起：「下一站，不存在站。请要下车的乘客提前按铃。」声音落下，车厢里所有灯同时暗了一瞬。",
      "choices": [
        {
          "t": "起身按响下车铃，看看会发生什么",
          "next": "c2_b3_a",
          "eff": {
            "bell": true
          }
        },
        {
          "t": "走到驾驶座旁查看线路面板",
          "next": "c2_b3_b",
          "eff": {
            "map": true
          }
        }
      ]
    },
    "c2_b3_a": {
      "ch": 2,
      "scene": "bus_inside",
      "bgm": "tense",
      "sp": "",
      "p": "",
      "face": "calm",
      "t": "你按下铜制按钮，铃声响了三下，清脆得像从很远的地方传来。车厢里没有人起身，白衣女人却轻轻抬起了头。",
      "choices": [
        {
          "t": "又按了一下，听清铃声的节奏",
          "next": "c2_b4",
          "eff": {
            "bell": true
          }
        },
        {
          "t": "按完铃立刻看向车门",
          "next": "c2_b3_as",
          "eff": {
            "empathy": 1
          }
        }
      ]
    },
    "c2_b3_as": {
      "ch": 2,
      "scene": "bus_inside",
      "bgm": "tense",
      "sp": "",
      "p": "",
      "t": "三下铃声之后，车门上方的小灯亮了亮，浮现出一行字：「下一站：终点。请勿提前下车。」字迹很快又暗了下去。",
      "next": "c2_b4"
    },
    "c2_b3_b": {
      "ch": 2,
      "scene": "bus_inside",
      "bgm": "tense",
      "sp": "",
      "p": "",
      "face": "calm",
      "t": "驾驶座旁的线路面板上贴着 404 路的旧线路图，五个站名被红色铅笔圈出，最后一个圈旁写着：「不要让他们空着下车。」",
      "choices": [
        {
          "t": "把线路图上的站名记下来",
          "next": "c2_b4",
          "eff": {
            "map": true
          }
        },
        {
          "t": "问老周「空着下车」是什么意思",
          "next": "c2_b3_bs",
          "eff": {
            "ticket": true
          }
        }
      ]
    },
    "c2_b3_bs": {
      "ch": 2,
      "scene": "bus_inside",
      "bgm": "tense",
      "sp": "",
      "p": "",
      "t": "老周低声说：「这车上的人，都是心里还欠着一句话的。要是没人替他们把话送到，他们下了车，也到不了该去的地方。」",
      "next": "c2_b4"
    },
    "c2_b4": {
      "ch": 2,
      "scene": "bus_inside",
      "bgm": "sad",
      "sp": "老周",
      "p": "zhou",
      "face": "sad",
      "t": "公交车驶上一座旧桥。桥下没有水，只有一片浓得化不开的雾。老周忽然说：「十年前也是这样的雨夜，我开着这趟末班车，车上坐满了人。」",
      "choices": [
        {
          "t": "安静听老周把当年的事说完",
          "next": "c2_b4_a",
          "eff": {
            "empathy": 1
          }
        },
        {
          "t": "问他当年为什么会出事",
          "next": "c2_b4_b",
          "eff": {
            "map": true
          }
        }
      ]
    },
    "c2_b4_a": {
      "ch": 2,
      "scene": "bus_inside",
      "bgm": "sad",
      "sp": "老周",
      "p": "zhou",
      "face": "sad",
      "t": "「那天桥面塌了一段，我本来可以停车。」老周声音很哑，「可我看见后面有辆救护车，就想着再往前开一点，至少把车送到对岸。结果……」",
      "choices": [
        {
          "t": "告诉他，那不是他一个人的错",
          "next": "c2_b5",
          "eff": {
            "empathy": 1
          }
        },
        {
          "t": "问他车上的人后来怎么样了",
          "next": "c2_b4_as",
          "eff": {
            "roster": true
          }
        }
      ]
    },
    "c2_b4_as": {
      "ch": 2,
      "scene": "bus_inside",
      "bgm": "sad",
      "sp": "",
      "p": "",
      "t": "老周沉默了很久，肩膀慢慢松下来：「没人怪我。可我总觉得，那趟车还没开到终点，我就一直得开下去。」",
      "next": "c2_b5"
    },
    "c2_b4_b": {
      "ch": 2,
      "scene": "bus_inside",
      "bgm": "sad",
      "sp": "老周",
      "p": "zhou",
      "face": "sad",
      "t": "「地图上的终点站早就拆了，可只要还有人记得那趟车，它就会在雨夜开出来。」老周指了指线路图最末端的红圈。",
      "choices": [
        {
          "t": "请他把旧线路图借给自己看",
          "next": "c2_b5",
          "eff": {
            "map": true
          }
        },
        {
          "t": "问他要怎样才能把这趟车开到终点",
          "next": "c2_b4_bs",
          "eff": {
            "ticket": true
          }
        }
      ]
    },
    "c2_b4_bs": {
      "ch": 2,
      "scene": "bus_inside",
      "bgm": "sad",
      "sp": "",
      "p": "",
      "t": "老周从仪表盘下抽出一张折了很多折的旧线路图：「终点不在图上。得有人替车上的人把最后一站补上。」",
      "next": "c2_b5"
    },
    "c2_b5": {
      "ch": 2,
      "scene": "bus_inside",
      "bgm": "mystery",
      "sp": "林晚",
      "p": "lin",
      "face": "calm",
      "t": "旧线路图的夹层里掉出一张泛黄的值班表，上面列着十年前那趟末班车的乘客名单：周德海、梅秀兰、阿宁……最下面写着「记者：林晚」。",
      "choices": [
        {
          "t": "展开线路图，仔细核对五个站名",
          "next": "c2_b5_a",
          "eff": {
            "map": true
          }
        },
        {
          "t": "把乘客名单与车上的人一一对应",
          "next": "c2_b5_b",
          "eff": {
            "roster": true
          }
        }
      ]
    },
    "c2_b5_a": {
      "ch": 2,
      "scene": "bus_inside",
      "bgm": "mystery",
      "sp": "林晚",
      "p": "lin",
      "face": "calm",
      "t": "线路图上的五个站名依次是：纸飞机站、青菜巷、旧报社、跨江桥、终点。前几个站你已经听过，只有「旧报社」还空着。",
      "choices": [
        {
          "t": "把线路图铺在膝盖上记住走向",
          "next": "c2_b6",
          "eff": {
            "map": true
          }
        },
        {
          "t": "问老周旧报社是谁该下的站",
          "next": "c2_b5_as",
          "eff": {
            "roster": true
          }
        }
      ]
    },
    "c2_b5_as": {
      "ch": 2,
      "scene": "bus_inside",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "老周看了一眼最后那排空座位：「旧报社，是给一个总写别人回家故事、自己却总错过末班车的记者留的。」",
      "next": "c2_b6"
    },
    "c2_b5_b": {
      "ch": 2,
      "scene": "bus_inside",
      "bgm": "mystery",
      "sp": "林晚",
      "p": "lin",
      "face": "calm",
      "t": "名单上七个人，车上正好七张票。你数到最后一行时，手指停住了——「林晚」两个字，赫然印在值班表最下面。",
      "choices": [
        {
          "t": "把名单收好，问老周这是怎么回事",
          "next": "c2_b6",
          "eff": {
            "roster": true
          }
        },
        {
          "t": "把名单和值班表拍照留存",
          "next": "c2_b5_bs",
          "eff": {
            "ticket": true
          }
        }
      ]
    },
    "c2_b5_bs": {
      "ch": 2,
      "scene": "bus_inside",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "老周没有意外：「十年前那篇关于末班车的报道，是你写的。你写完就上了车，说要亲自看看这趟车到底开往哪里。」",
      "next": "c2_b6"
    },
    "c2_b6": {
      "ch": 2,
      "scene": "bus_inside",
      "bgm": "danger",
      "sp": "",
      "p": "",
      "face": "calm",
      "t": "雾越来越浓，车窗外开始重复出现同一棵歪脖子树。车厢里的灯光忽明忽暗，梅姨的菜篮边缘慢慢变得透明，阿宁的纸飞机也停在半空不动了。",
      "choices": [
        {
          "t": "请老周立刻停车，别让雾把大家吞了",
          "next": "c2_b6_a",
          "eff": {
            "bell": true
          }
        },
        {
          "t": "先安抚乘客，让他们别害怕",
          "next": "c2_b6_b",
          "eff": {
            "empathy": 1
          }
        }
      ]
    },
    "c2_b6_a": {
      "ch": 2,
      "scene": "bus_inside",
      "bgm": "danger",
      "sp": "",
      "p": "",
      "face": "calm",
      "t": "「停车！」你喊了一声。老周踩下刹车，公交车在雾里滑行了一段，稳稳停住。车厢重新亮起灯，透明的地方慢慢恢复原样。",
      "choices": [
        {
          "t": "按响下车铃，确认车门还能打开",
          "next": "c3_intro",
          "eff": {
            "bell": true
          }
        },
        {
          "t": "回头查看每位乘客是否安好",
          "next": "c2_b6_as",
          "eff": {
            "empathy": 1
          }
        }
      ]
    },
    "c2_b6_as": {
      "ch": 2,
      "scene": "bus_inside",
      "bgm": "danger",
      "sp": "",
      "p": "",
      "t": "铃声响起，车门咔哒一声弹开一条缝。雾从门缝外涌进来，却没有吹散车里的人，反而像在门外犹豫着不敢进来。",
      "next": "c3_intro"
    },
    "c2_b6_b": {
      "ch": 2,
      "scene": "bus_inside",
      "bgm": "danger",
      "sp": "",
      "p": "",
      "face": "calm",
      "t": "你压低声音对大家说：「只是雾大，车还没到站。都坐稳，我替你们看着。」阿宁攥紧纸飞机，梅姨把保温桶抱进怀里。",
      "choices": [
        {
          "t": "给每个人讲一句宽心的话",
          "next": "c3_intro",
          "eff": {
            "empathy": 1
          }
        },
        {
          "t": "把乘客名单重新点一遍",
          "next": "c2_b6_bs",
          "eff": {
            "roster": true
          }
        }
      ]
    },
    "c2_b6_bs": {
      "ch": 2,
      "scene": "bus_inside",
      "bgm": "danger",
      "sp": "",
      "p": "",
      "t": "名单上七个名字，车上七个人。合上本子时，你忽然发现自己的名字写在最后一行，墨迹还是新的。",
      "next": "c3_intro"
    },
    "c3_intro": {
      "ch": 3,
      "scene": "terminal",
      "bgm": "dawn",
      "sp": "",
      "p": "",
      "t": "雾在车窗外慢慢散开，远处露出一排亮着灯的旧房子。线路图上的最后一站终于被翻开，而天亮之前，你还要决定这辆车的终点。",
      "next": "c3_b1"
    },
    "c3_b1": {
      "ch": 3,
      "scene": "bus_inside",
      "bgm": "sad",
      "sp": "阿宁",
      "p": "ning",
      "face": "smile",
      "t": "雾散开一些，车窗外的雨停了。阿宁把折好的纸飞机举到窗边，机翼上歪歪扭扭写着一行字：「妈妈，我今天没有一个人乱跑。」",
      "choices": [
        {
          "t": "帮他把纸飞机稳稳掷出窗外",
          "next": "c3_b1_a",
          "eff": {
            "empathy": 1
          }
        },
        {
          "t": "记住纸飞机上的那行字",
          "next": "c3_b1_b",
          "eff": {
            "roster": true
          }
        }
      ]
    },
    "c3_b1_a": {
      "ch": 3,
      "scene": "bus_inside",
      "bgm": "sad",
      "sp": "阿宁",
      "p": "ning",
      "face": "smile",
      "t": "纸飞机顺着夜风飞出去，在纸飞机站的旧站牌上空盘了两圈，迟迟没有落下，像在等谁伸手接住。",
      "choices": [
        {
          "t": "陪阿宁一起朝纸飞机挥手",
          "next": "c3_b2",
          "eff": {
            "empathy": 1
          }
        },
        {
          "t": "轻声告诉他，妈妈一定看见了",
          "next": "c3_b1_as",
          "eff": {
            "empathy": 1
          }
        }
      ]
    },
    "c3_b1_as": {
      "ch": 3,
      "scene": "bus_inside",
      "bgm": "sad",
      "sp": "",
      "p": "",
      "t": "站牌方向亮起一点暖光，一只温柔的手从光里伸出来，接住了那架纸飞机。阿宁睁大眼睛，回头朝你笑：「姐姐，妈妈接住了！」",
      "next": "c3_b2"
    },
    "c3_b1_b": {
      "ch": 3,
      "scene": "bus_inside",
      "bgm": "sad",
      "sp": "阿宁",
      "p": "ning",
      "face": "smile",
      "t": "你记下那行字，又添了一句：「阿宁很勇敢，今天没有哭。」写完时，纸飞机刚好飞进站牌的灯光里。",
      "choices": [
        {
          "t": "把采访本合上，送他下车",
          "next": "c3_b2",
          "eff": {
            "empathy": 1
          }
        },
        {
          "t": "提醒他下车别忘带书包",
          "next": "c3_b1_bs",
          "eff": {
            "roster": true
          }
        }
      ]
    },
    "c3_b1_bs": {
      "ch": 3,
      "scene": "bus_inside",
      "bgm": "sad",
      "sp": "",
      "p": "",
      "t": "阿宁背起小书包，走到车门口又回头：「姐姐，你要记得下车哦。」他说完蹦蹦跳跳地跑进了那团暖光里。",
      "next": "c3_b2"
    },
    "c3_b2": {
      "ch": 3,
      "scene": "bus_inside",
      "bgm": "sad",
      "sp": "梅姨",
      "p": "mei",
      "face": "sad",
      "t": "下一站是青菜巷。车停稳后，梅姨提着菜篮站起来，却望着窗外空荡荡的街口发呆：「楼都拆了，我该往哪儿走呢？」",
      "choices": [
        {
          "t": "帮梅姨提菜篮，陪她走到站台边",
          "next": "c3_b2_a",
          "eff": {
            "empathy": 1
          }
        },
        {
          "t": "站在车门口，替她按着开门铃",
          "next": "c3_b2_b",
          "eff": {
            "bell": true
          }
        }
      ]
    },
    "c3_b2_a": {
      "ch": 3,
      "scene": "bus_inside",
      "bgm": "sad",
      "sp": "梅姨",
      "p": "mei",
      "face": "sad",
      "t": "你接过菜篮，陪梅姨走到站台边。雾里慢慢显出一栋旧楼的门洞，七楼的窗户亮着灯，一个年轻人的影子正在窗边张望。",
      "choices": [
        {
          "t": "把保温桶递到她手里",
          "next": "c3_b3",
          "eff": {
            "empathy": 1
          }
        },
        {
          "t": "朝楼上挥了挥手",
          "next": "c3_b2_as",
          "eff": {
            "empathy": 1
          }
        }
      ]
    },
    "c3_b2_as": {
      "ch": 3,
      "scene": "bus_inside",
      "bgm": "sad",
      "sp": "",
      "p": "",
      "t": "梅姨接过保温桶，眼眶红了：「谢谢你啊小同志。我儿子最爱喝我煮的萝卜汤，今晚应该还热着。」她说完朝楼里走去，脚步轻快了许多。",
      "next": "c3_b3"
    },
    "c3_b2_b": {
      "ch": 3,
      "scene": "bus_inside",
      "bgm": "sad",
      "sp": "梅姨",
      "p": "mei",
      "face": "sad",
      "t": "你按着开门铃，车门稳稳停住。梅姨跨下车前回头看了你一眼：「小姑娘，你也早点回家，别总熬夜写稿子。」",
      "choices": [
        {
          "t": "答应她，今晚一定回家",
          "next": "c3_b3",
          "eff": {
            "empathy": 1
          }
        },
        {
          "t": "目送她走进楼道",
          "next": "c3_b2_bs",
          "eff": {
            "roster": true
          }
        }
      ]
    },
    "c3_b2_bs": {
      "ch": 3,
      "scene": "bus_inside",
      "bgm": "sad",
      "sp": "",
      "p": "",
      "t": "楼道里的声控灯一层层亮起来，一直亮到七楼。你闻到风里飘来一点萝卜汤的味道，暖得让人鼻子发酸。",
      "next": "c3_b3"
    },
    "c3_b3": {
      "ch": 3,
      "scene": "bus_inside",
      "bgm": "mystery",
      "sp": "白衣女人",
      "p": "",
      "face": "sad",
      "t": "车门再次合拢。白衣女人站起来，走到驾驶座旁，把那张十年前的旧车票轻轻放在仪表盘上：「周师傅，我到了。你不必再开了。」",
      "choices": [
        {
          "t": "安静听她把话说完",
          "next": "c3_b3_a",
          "eff": {
            "empathy": 1
          }
        },
        {
          "t": "问她叫什么名字，好记进名单",
          "next": "c3_b3_b",
          "eff": {
            "roster": true
          }
        }
      ]
    },
    "c3_b3_a": {
      "ch": 3,
      "scene": "bus_inside",
      "bgm": "mystery",
      "sp": "白衣女人",
      "p": "",
      "face": "sad",
      "t": "「那天我坐在第三排。」她说，「车停下来的时候，是你把我从窗边拉出去的。后来我一直没来得及说声谢谢。」",
      "choices": [
        {
          "t": "替她把话补完：「你平安就好」",
          "next": "c3_b4",
          "eff": {
            "empathy": 1
          }
        },
        {
          "t": "请老周回头看她一眼",
          "next": "c3_b3_as",
          "eff": {
            "empathy": 1
          }
        }
      ]
    },
    "c3_b3_as": {
      "ch": 3,
      "scene": "bus_inside",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "老周慢慢转过身，看着白衣女人。他看了很久，终于哑着嗓子说：「你没事就好。是我该说对不起。」女人摇了摇头，笑了。",
      "next": "c3_b4"
    },
    "c3_b3_b": {
      "ch": 3,
      "scene": "bus_inside",
      "bgm": "mystery",
      "sp": "白衣女人",
      "p": "",
      "face": "sad",
      "t": "「我叫周宁。」她说，「名单上应该有我的名字。麻烦你告诉下一趟车，周宁平安到家了。」",
      "choices": [
        {
          "t": "在名单上她的名字旁画了一个勾",
          "next": "c3_b4",
          "eff": {
            "roster": true
          }
        },
        {
          "t": "替她把旧车票收好",
          "next": "c3_b3_bs",
          "eff": {
            "ticket": true
          }
        }
      ]
    },
    "c3_b3_bs": {
      "ch": 3,
      "scene": "bus_inside",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "你画下勾的一刻，白衣女人的身影慢慢变得明亮，像雨后的月光。她朝你和老周点了点头，轻轻坐回座位，不再看窗外。",
      "next": "c3_b4"
    },
    "c3_b4": {
      "ch": 3,
      "scene": "bus_inside",
      "bgm": "mystery",
      "sp": "老周",
      "p": "zhou",
      "face": "calm",
      "t": "车驶近跨江桥。老周把车停在桥头，从方向盘上抬起手：「前面就是终点。这趟车我开了十年，今天该有人替我把它开完。」",
      "choices": [
        {
          "t": "接过老周手里的方向盘",
          "next": "c3_b4_a",
          "eff": {
            "map": true
          }
        },
        {
          "t": "把旧车票还给老周，请他一起坐到终点",
          "next": "c3_b4_b",
          "eff": {
            "ticket": true
          }
        }
      ]
    },
    "c3_b4_a": {
      "ch": 3,
      "scene": "bus_inside",
      "bgm": "mystery",
      "sp": "老周",
      "p": "zhou",
      "face": "calm",
      "t": "方向盘入手比想象中稳。老周让出驾驶位，在旁边的折叠椅上坐下：「路不长。照着线路图，别让灯灭了就行。」",
      "choices": [
        {
          "t": "把线路图摊在仪表盘旁",
          "next": "c3_b5",
          "eff": {
            "map": true
          }
        },
        {
          "t": "先确认刹车和车灯都正常",
          "next": "c3_b4_as",
          "eff": {
            "ticket": true
          }
        }
      ]
    },
    "c3_b4_as": {
      "ch": 3,
      "scene": "bus_inside",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "你踩下油门，公交车缓缓驶上桥面。桥下的雾向两边分开，露出远处一排亮着灯的旧房子。",
      "next": "c3_b5"
    },
    "c3_b4_b": {
      "ch": 3,
      "scene": "bus_inside",
      "bgm": "mystery",
      "sp": "老周",
      "p": "zhou",
      "face": "calm",
      "t": "老周接过旧车票，手指在票面上摩挲了很久。他抬头看你：「你真要让我坐到终点？我已经很多年没坐在乘客席上了。」",
      "choices": [
        {
          "t": "告诉他，今晚他不用再开",
          "next": "c3_b5",
          "eff": {
            "empathy": 1
          }
        },
        {
          "t": "请他指给自己看终点站的方向",
          "next": "c3_b4_bs",
          "eff": {
            "map": true
          }
        }
      ]
    },
    "c3_b4_bs": {
      "ch": 3,
      "scene": "bus_inside",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "老周指了指桥对岸浮在雾里的灯光：「看见那排灯了吗？那才是这趟车该到的地方。以前我总开到一半就停，怕看见它。」",
      "next": "c3_b5"
    },
    "c3_b5": {
      "ch": 3,
      "scene": "bus_inside",
      "bgm": "dawn",
      "sp": "林晚",
      "p": "lin",
      "face": "calm",
      "t": "天边泛起灰白。车厢里只剩下你、老周，以及那份写满名字的乘客名单。线路图的最后一页折着，似乎还有一句话没被翻开。",
      "choices": [
        {
          "t": "翻开线路图最后一页",
          "next": "c3_b5_a",
          "eff": {
            "map": true
          }
        },
        {
          "t": "握紧手里的下车铃",
          "next": "c3_b5_b",
          "eff": {
            "bell": true
          }
        }
      ]
    },
    "c3_b5_a": {
      "ch": 3,
      "scene": "bus_inside",
      "bgm": "dawn",
      "sp": "林晚",
      "p": "lin",
      "face": "calm",
      "t": "线路图最后一页画着一间小小的旧报社，旁边写着一行字：「记者林晚，终点站到了。稿子可以明早再写。」",
      "choices": [
        {
          "t": "把这句话轻轻念出来",
          "next": "c3_final",
          "eff": {
            "empathy": 1
          }
        },
        {
          "t": "把线路图折好放进包里",
          "next": "c3_b5_as",
          "eff": {
            "map": true
          }
        }
      ]
    },
    "c3_b5_as": {
      "ch": 3,
      "scene": "bus_inside",
      "bgm": "dawn",
      "sp": "",
      "p": "",
      "t": "念完这句话，车窗外真的出现了一栋旧楼，二楼窗户亮着灯，门口的旧牌子上写着「雾岭晚报」。你忽然想起，自己已经十年没回过这里。",
      "next": "c3_final"
    },
    "c3_b5_b": {
      "ch": 3,
      "scene": "bus_inside",
      "bgm": "dawn",
      "sp": "林晚",
      "p": "lin",
      "face": "calm",
      "t": "你握住铜制铃铛，掌心被磨得发热。车厢里很安静，只有发动机低低的震动声，像谁在轻轻哼一首老歌。",
      "choices": [
        {
          "t": "把铃绳上的红布重新系好",
          "next": "c3_final",
          "eff": {
            "bell": true
          }
        },
        {
          "t": "回头看了一眼空着的乘客席",
          "next": "c3_b5_bs",
          "eff": {
            "empathy": 1
          }
        }
      ]
    },
    "c3_b5_bs": {
      "ch": 3,
      "scene": "bus_inside",
      "bgm": "dawn",
      "sp": "",
      "p": "",
      "t": "空座位上不知何时多了一束灯光。老周坐在折叠椅上，闭着眼，嘴角带着一点很浅的笑意。",
      "next": "c3_final"
    },
    "c3_final": {
      "ch": 3,
      "scene": "bus_inside",
      "bgm": "dawn",
      "sp": "林晚",
      "p": "lin",
      "face": "calm",
      "t": "天快亮了，404 路缓缓驶向桥对岸。车厢里还坐着老周，名单上还有名字没被划完。你坐在驾驶位旁，必须在天亮前决定这趟车的终点。",
      "choices": [
        {
          "t": "按旧线路图把车开回正确终点",
          "next": "c3_route_map"
        },
        {
          "t": "拉响下车铃，在下一站下车",
          "next": "c3_route_bell"
        },
        {
          "t": "留下来陪乘客们完成最后的愿望",
          "next": "c3_route_empathy"
        },
        {
          "t": "接过老周的方向盘，继续开这趟夜班",
          "next": "c3_route_drive"
        },
        {
          "t": "关掉车灯，让一切停在这一站",
          "next": "end_empty_bus"
        }
      ]
    },
    "c3_route_map": {
      "ch": 3,
      "scene": "terminal",
      "bgm": "dawn",
      "sp": "",
      "p": "",
      "t": "【按图开车】你把旧线路图摊在仪表盘上，缓缓驶向终点。",
      "branch": [
        {
          "if": {
            "ticket": true,
            "roster": true,
            "bell": true,
            "map": true,
            "empathy": {
              "gte": 1
            }
          },
          "next": "end_dawn_terminal"
        },
        {
          "if": {
            "map": true,
            "roster": true
          },
          "next": "end_free_rides"
        },
        {
          "if": {
            "map": true
          },
          "next": "end_loop_line"
        }
      ],
      "else": "end_missing_stop"
    },
    "c3_route_bell": {
      "ch": 3,
      "scene": "bus_inside",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "【拉铃下车】你伸手按响了铜制下车铃。",
      "branch": [
        {
          "if": {
            "ticket": true,
            "bell": true
          },
          "next": "end_next_stop"
        },
        {
          "if": {
            "bell": true,
            "empathy": {
              "gte": 1
            }
          },
          "next": "end_seat_swap"
        }
      ],
      "else": "end_missing_stop"
    },
    "c3_route_empathy": {
      "ch": 3,
      "scene": "bus_inside",
      "bgm": "sad",
      "sp": "",
      "p": "",
      "t": "【陪伴乘客】你回到车厢，挨个问乘客还有什么没说完的话。",
      "branch": [
        {
          "if": {
            "roster": true,
            "empathy": {
              "gte": 2
            }
          },
          "next": "end_free_rides"
        },
        {
          "if": {
            "empathy": {
              "gte": 1
            }
          },
          "next": "end_seat_swap"
        }
      ],
      "else": "end_empty_bus"
    },
    "c3_route_drive": {
      "ch": 3,
      "scene": "bus_inside",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "【接过方向盘】你坐上驾驶位，握住还带着老周体温的方向盘。",
      "branch": [
        {
          "if": {
            "map": true
          },
          "next": "end_loop_line"
        }
      ],
      "else": "end_empty_bus"
    },
    "end_dawn_terminal": {
      "ch": 3,
      "scene": "terminal",
      "bgm": "dawn",
      "sp": "",
      "p": "lin",
      "face": "smile",
      "ending": "dawn_terminal",
      "t": "旧线路图上的五个站名一一被划掉。纸飞机飞进了站台的灯里，青菜巷七楼的窗户亮起暖光，周宁在跨江桥头安静地朝老周挥手。天光大亮时，404 路稳稳停在旧报社门前。老周在乘客席上睡着了，你在他身边放好旧车票，推开车门，稿子的最后一行已经想好了。"
    },
    "end_free_rides": {
      "ch": 3,
      "scene": "terminal",
      "bgm": "hope",
      "sp": "",
      "p": "lin",
      "face": "smile",
      "ending": "free_rides",
      "t": "你陪阿宁把纸飞机掷向天空，帮梅姨把保温桶送到七楼，替周宁把旧车票放到仪表盘上。老周终于听见那句「不是你的错」，肩膀像卸下了一座桥。终点站的灯一盏盏亮起来，车厢里很安静，却一点也不冷。"
    },
    "end_next_stop": {
      "ch": 3,
      "scene": "terminal",
      "bgm": "dawn",
      "sp": "",
      "p": "lin",
      "face": "smile",
      "ending": "next_stop",
      "t": "你按响下车铃，在旧报社站稳稳下车。二楼那盏灯还亮着，桌上摆着十年前没写完的稿子，标题是《末班车》。你坐下来，替那趟 404 路写完了最后一段，也替自己写下了回家的方向。"
    },
    "end_seat_swap": {
      "ch": 3,
      "scene": "bus_inside",
      "bgm": "sad",
      "sp": "",
      "p": "lin",
      "face": "sad",
      "ending": "seat_swap",
      "t": "你选择陪乘客走完这一程，却在最后一刻错过了自己的站。车门合拢时，你手里多了一张写着「林晚」的旧车票。广播温柔地响起：「下一站，旧报社。」你看了看身旁的空座位，忽然笑了——这趟车，总得有人接着陪下去。"
    },
    "end_loop_line": {
      "ch": 3,
      "scene": "bus_stop",
      "bgm": "mystery",
      "sp": "",
      "p": "lin",
      "face": "calm",
      "ending": "loop_line",
      "t": "你接过方向盘，把 404 路开回了雨夜的起点。老周在终点站下了车，车灯照亮空空的站牌。从此每晚 23:40，这辆没有线路号的旧公交都会准时出现，等着下一个抱着稿子赶末班车的人。"
    },
    "end_missing_stop": {
      "ch": 3,
      "scene": "tunnel",
      "bgm": "danger",
      "sp": "",
      "p": "",
      "ending": "missing_stop",
      "t": "你没有看清车票上的站名，也没有线路图指路。车在雨雾里停下，车门打开后外面只有白茫茫的一片。报站器念出你的名字，声音被雨声吞没。你往前迈了一步，站牌和车灯一起消失在了雾里。"
    },
    "end_empty_bus": {
      "ch": 3,
      "scene": "bus_stop",
      "bgm": "sad",
      "sp": "",
      "p": "",
      "ending": "empty_bus",
      "t": "车灯灭了。终点站的灯一盏盏暗下去，车厢里的座位慢慢空了出来，只剩一张旧车票落在过道上。天亮时，早班清洁工发现 404 路末班车停在站牌旁，车门开着，车上一个人也没有，雨刷还在一下一下摆动。"
    }
  }
};
