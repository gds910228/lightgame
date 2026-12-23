// 门派恩怨录 剧情节点数据 —— 数据与叙事引擎完全分离。
export const STORY = {
  "id": "sect-of-blades",
  "title": "门派恩怨录",
  "enTitle": "SECT OF BLADES",
  "subtitle": "青锋门 · 三章武侠互动叙事",
  "intro": "青锋门掌门顾长风死于后山，镇派之剑「照夜」下落不明。离家七年的首徒叶昭赶回山门，面对三派会审与三十年前的旧盟约，必须在刀剑与人心之间做出选择。",
  "prefix": "wud.",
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
      "title": "归山",
      "sub": "青锋门 · 掌门遇害"
    },
    {
      "n": 2,
      "kicker": "第二章",
      "title": "三派会审",
      "sub": "玄水阁 · 铁衣山庄 · 听雪楼"
    },
    {
      "n": 3,
      "kicker": "第三章",
      "title": "照夜剑下",
      "sub": "旧盟约 · 最后的裁决"
    }
  ],
  "vars": {
    "favor": {
      "init": 0,
      "min": -1,
      "max": 3,
      "hidden": false,
      "label": "江湖声望"
    },
    "grudge": {
      "init": 0,
      "min": 0,
      "max": 3,
      "hidden": false,
      "label": "恩怨值"
    },
    "token": {
      "init": false,
      "hidden": true,
      "label": "掌门令牌"
    },
    "oath": {
      "init": false,
      "hidden": true,
      "label": "旧盟约"
    },
    "witness": {
      "init": false,
      "hidden": true,
      "label": "人证"
    },
    "blade": {
      "init": false,
      "hidden": true,
      "label": "照夜剑"
    }
  },
  "characters": {
    "ye": {
      "name": "叶昭",
      "role": "青锋门掌门首徒",
      "hair": "#29251f",
      "hair2": "#494134",
      "skin": "#edccb6",
      "skinShade": "#cca088",
      "cloth": "#374b58",
      "cloth2": "#1d2b34",
      "accent": "#e0b45c",
      "eye": "#3d362c",
      "style": "short",
      "accessory": "scarf",
      "defaultFace": "calm",
      "seed": 0.15
    },
    "su": {
      "name": "苏晚",
      "role": "青锋门小师妹",
      "hair": "#2e2832",
      "hair2": "#4c4152",
      "skin": "#f2d3c0",
      "skinShade": "#d2a892",
      "cloth": "#5a4658",
      "cloth2": "#2d2330",
      "accent": "#e8a06a",
      "eye": "#463842",
      "style": "long",
      "accessory": "clip",
      "defaultFace": "sad",
      "seed": 0.35
    },
    "tie": {
      "name": "铁手",
      "role": "铁衣山庄庄主",
      "hair": "#3a3a3c",
      "hair2": "#5a5a5d",
      "skin": "#d9b69c",
      "skinShade": "#b28c72",
      "cloth": "#3c3a3a",
      "cloth2": "#1e1d1d",
      "accent": "#a86a4e",
      "eye": "#3a3028",
      "style": "short",
      "accessory": "scarf",
      "defaultFace": "stern",
      "seed": 0.55
    },
    "xuan": {
      "name": "玄微",
      "role": "玄水阁阁主",
      "hair": "#2f3136",
      "hair2": "#4c5058",
      "skin": "#ebcbb4",
      "skinShade": "#c7a18a",
      "cloth": "#2d4b52",
      "cloth2": "#172a2e",
      "accent": "#8fd0c8",
      "eye": "#374044",
      "style": "long",
      "accessory": "pin",
      "defaultFace": "calm",
      "seed": 0.7
    },
    "shen": {
      "name": "沈听雪",
      "role": "听雪楼楼主",
      "hair": "#26222a",
      "hair2": "#453e4c",
      "skin": "#f1d2bf",
      "skinShade": "#cfa58f",
      "cloth": "#4a3548",
      "cloth2": "#281b28",
      "accent": "#d9a8c0",
      "eye": "#423440",
      "style": "bun",
      "accessory": "clip",
      "defaultFace": "calm",
      "seed": 0.85
    }
  },
  "theme": {
    "titleScene": "mountain_gate",
    "titlePortrait": "",
    "titleBgm": "mystery",
    "ui": {
      "accent": "#e0b45c",
      "accent2": "#8fd9cf",
      "ink": "#0a0c10"
    },
    "palette": {
      "top": "#0f1a22",
      "bottom": "#233844"
    }
  },
  "scenes": {
    "mountain_gate": {
      "type": "forest",
      "name": "青锋山门",
      "bgm": "mystery",
      "palette": {
        "top": "#14212b",
        "bottom": "#324654",
        "window": "#ffcf87"
      }
    },
    "sect_hall": {
      "type": "manor",
      "name": "青锋门正厅",
      "bgm": "tense",
      "palette": {}
    },
    "courtyard": {
      "type": "manor",
      "name": "演武场",
      "bgm": "tense",
      "palette": {},
      "tint": "rgba(60,90,120,0.18)"
    },
    "inn": {
      "type": "room",
      "name": "山脚客栈",
      "bgm": "mystery",
      "palette": {
        "wall": "#242a2c",
        "top": "#141a1c",
        "bottom": "#0a0d0e",
        "lamp": "#ffcf87"
      }
    },
    "cliff": {
      "type": "forest",
      "name": "后山断崖",
      "bgm": "danger",
      "palette": {
        "top": "#111a22",
        "bottom": "#2a3944",
        "window": "#ffb66b"
      }
    }
  },
  "endings": [
    {
      "id": "clear_name",
      "title": "清名",
      "rank": "true",
      "subtitle": "真结局 · 青锋门与旧盟约都得以保全",
      "desc": "令牌、盟书、人证与照夜剑在祠堂上一一摆开，三十年前的旧账与今夜的误会都被说清。青锋门没有散，照夜剑重新归鞘，三派在师父牌位前重立盟约。",
      "hint": "集齐掌门令牌、旧盟约、人证与照夜剑，并保有江湖声望，开祠堂当众公布真相。"
    },
    {
      "id": "blade_returns",
      "title": "照夜归鞘",
      "rank": "good",
      "subtitle": "好结局 · 剑回青锋门",
      "desc": "你手握令牌与照夜剑，在众目睽睽下重立青锋门。旧账仍待清算，但至少剑没有落进旁人手里，山门前的白幡也终于可以换成新旗。",
      "hint": "同时拥有照夜剑与掌门令牌，选择夺回照夜剑并重立青锋门。"
    },
    {
      "id": "alliance_keep",
      "title": "旧盟新约",
      "rank": "good",
      "subtitle": "好结局 · 三派重新坐到一张桌前",
      "desc": "盟书与人证让三派无法再互相推诿。玄水阁、铁衣山庄与听雪楼在青锋门重签盟约，照夜剑由三派共守，山外的豺狼再不敢轻举妄动。",
      "hint": "拥有旧盟约与人证，选择开祠堂公布真相或与三派签下新盟约。"
    },
    {
      "id": "lone_swordsman",
      "title": "孤剑",
      "rank": "normal",
      "subtitle": "普通结局 · 一个人带剑离开",
      "desc": "你带走了照夜剑，却没有足够的令牌或声望重立门派。青锋门的弟子各自散去，你背着剑走过很多山，偶尔在雨夜想起山门前的白幡。",
      "hint": "得到照夜剑却缺少令牌，或江湖声望不足时选择夺剑/归隐。"
    },
    {
      "id": "sect_falls",
      "title": "散门",
      "rank": "normal",
      "subtitle": "普通结局 · 门派散了，人还在",
      "desc": "青锋门的牌匾被摘了下来，弟子们带着各自的剑谱下山谋生。师父留下的那句「门下弟子不能死」做到了，只是山门前再也没有人每日扫地。",
      "hint": "拥有声望或盟约，却不足以让所有人满意时选择开祠堂、签约或遣散弟子。"
    },
    {
      "id": "wrong_arbiter",
      "title": "错断",
      "rank": "bad",
      "subtitle": "坏结局 · 真凶趁乱离山",
      "desc": "证据不足的会审成了三派互相攻讦的闹剧。铁手拂袖而去，真正的黑手趁夜离开青锋山，师父的死因被写成一笔糊涂账。",
      "hint": "缺少关键证物或声望时开祠堂、夺剑或签约。"
    },
    {
      "id": "blood_debt",
      "title": "血债",
      "rank": "bad",
      "subtitle": "坏结局 · 仇恨比剑更快",
      "desc": "你拔剑复仇，山门内外血染青石。仇是报了，旧盟约也彻底作废，青锋门从此只剩一个被江湖忌惮的名号。",
      "hint": "在最后选择拔剑复仇。"
    }
  ],
  "dailyMods": [
    {
      "id": "sect-favor",
      "label": "声望开局：江湖声望 +1",
      "desc": "三派更愿意听你说话",
      "effects": {
        "favor": 1
      }
    },
    {
      "id": "sect-token",
      "label": "令牌在手：开局持有掌门令牌",
      "desc": "开局即持有青锋令",
      "effects": {
        "token": true
      }
    },
    {
      "id": "sect-oath",
      "label": "旧盟在身：开局持有旧盟约",
      "desc": "开局即了解盟书内容",
      "effects": {
        "oath": true
      }
    },
    {
      "id": "sect-witness",
      "label": "人证在先：开局掌握人证",
      "desc": "开局即掌握关键证词",
      "effects": {
        "witness": true
      }
    },
    {
      "id": "sect-blade",
      "label": "照夜在握：开局持有照夜剑",
      "desc": "开局即找回照夜剑",
      "effects": {
        "blade": true
      }
    },
    {
      "id": "sect-grudge",
      "label": "旧怨难消：恩怨值 +1",
      "desc": "江湖旧怨更深一层",
      "effects": {
        "grudge": 1
      }
    },
    {
      "id": "sect-calm",
      "label": "风平浪静：无额外修正",
      "desc": "青锋山照常迎客",
      "effects": {}
    }
  ],
  "authorNotes": {
    "title": "门派恩怨录 · 作者手记",
    "intro": "一座山门，一把剑，三十年前的一纸盟约，以及三派各自不肯先低头的脸面。",
    "sections": [
      {
        "title": "创作缘起",
        "body": "想写一个没有绝对反派的武侠故事：每个人都欠着别人一点东西，也都怕先说出口就输了。主角叶昭离家七年，回来时面对的不是简单的杀师仇人，而是三派共同维护的旧秩序。"
      },
      {
        "title": "三章结构",
        "body": "第一章归山收束现场证据，让师父的死、令牌与盟书逐一浮出；第二章三派会审把矛盾搬到台面，铁手、玄微、沈听雪各怀心思；第三章照夜剑下揭开旧盟约与山外之敌，把选择交还给主角。"
      },
      {
        "title": "分支设计思路",
        "body": "江湖声望与恩怨值是两条明线，掌门令牌、旧盟约、人证与照夜剑四件隐藏证物决定终局。开祠堂、夺剑、立盟、复仇与归隐五条路线，分别检验证据、声望与人心。"
      },
      {
        "title": "实现备注",
        "body": "全作场景、人物与音效都由 Canvas/WebAudio 程序化生成；分支图谱可查看所有已解锁与未解锁节点，每日挑战由 UTC 日期种子决定开局修正。"
      }
    ]
  },
  "start": "c1_intro",
  "nodes": {
    "c1_intro": {
      "ch": 1,
      "scene": "mountain_gate",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "七年未归，青锋山的石阶还是那么长。山门前挂着白幡，师父顾长风的死讯像一块石头压在胸口。你握紧腰间的旧剑，一步步走上山去。",
      "next": "c1_b1"
    },
    "c1_b1": {
      "ch": 1,
      "scene": "mountain_gate",
      "bgm": "mystery",
      "sp": "叶昭",
      "p": "ye",
      "face": "calm",
      "t": "七年未归，青锋山的石阶被雨水冲得发白。山门前的白幡在风里翻卷，守门弟子认得你，哑着嗓子喊了一声「大师兄」，便再也说不出话。",
      "choices": [
        {
          "t": "快步上山，先去灵堂看师父",
          "next": "c1_b1_a",
          "eff": {
            "favor": 1
          }
        },
        {
          "t": "先在门口问清山上出了什么事",
          "next": "c1_b1_b",
          "eff": {
            "witness": true
          }
        }
      ]
    },
    "c1_b1_a": {
      "ch": 1,
      "scene": "mountain_gate",
      "bgm": "mystery",
      "sp": "叶昭",
      "p": "ye",
      "face": "calm",
      "t": "灵堂设在正厅，白烛烧到一半。顾长风躺在棺中，衣襟整齐，胸口没有刀口，右手却死死攥着一块衣角。",
      "choices": [
        {
          "t": "俯身细看师父攥着的那块布",
          "next": "c1_b2",
          "eff": {
            "witness": true
          }
        },
        {
          "t": "在棺边找到师父的掌门令牌",
          "next": "c1_b1_as",
          "eff": {
            "token": true
          }
        }
      ]
    },
    "c1_b1_as": {
      "ch": 1,
      "scene": "mountain_gate",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "布角绣着半枚玄水纹，针脚却不是玄水阁的绣法。你把布角记在心里，又把令牌收进袖中。",
      "next": "c1_b2"
    },
    "c1_b1_b": {
      "ch": 1,
      "scene": "mountain_gate",
      "bgm": "mystery",
      "sp": "叶昭",
      "p": "ye",
      "face": "calm",
      "t": "守门弟子说，师父昨夜独自去了后山，回来时只说「照夜剑不能落在旁人手里」，今日清晨便没了气息。",
      "choices": [
        {
          "t": "问昨夜还有谁上过山",
          "next": "c1_b2",
          "eff": {
            "favor": 1
          }
        },
        {
          "t": "问他有没有看见外人",
          "next": "c1_b1_bs",
          "eff": {
            "witness": true
          }
        }
      ]
    },
    "c1_b1_bs": {
      "ch": 1,
      "scene": "mountain_gate",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "弟子想了想：「听雪楼的人今早到得最早，铁衣山庄和玄水阁是午后到的。他们都说，是来给师父送行的。」",
      "next": "c1_b2"
    },
    "c1_b2": {
      "ch": 1,
      "scene": "sect_hall",
      "bgm": "mystery",
      "sp": "苏晚",
      "p": "su",
      "face": "sad",
      "t": "小师妹苏晚跪在灵前，眼睛哭得通红。她抬头看你：「大师兄，师父不是病死的。昨夜我看见有人从后山下来，披着铁衣山庄的斗篷。」",
      "choices": [
        {
          "t": "扶她起来，请她把看到的都说清楚",
          "next": "c1_b2_a",
          "eff": {
            "witness": true
          }
        },
        {
          "t": "先问她有没有把这事告诉别人",
          "next": "c1_b2_b",
          "eff": {
            "favor": 1
          }
        }
      ]
    },
    "c1_b2_a": {
      "ch": 1,
      "scene": "sect_hall",
      "bgm": "mystery",
      "sp": "苏晚",
      "p": "su",
      "face": "sad",
      "t": "苏晚攥着你的袖子，声音发颤：「那人左脚有点跛，走路时肩上会晃。我躲在树后，没敢看清脸，只看见他袖口沾着剑油。」",
      "choices": [
        {
          "t": "把她的证词一字一句记下",
          "next": "c1_b3",
          "eff": {
            "witness": true
          }
        },
        {
          "t": "安慰她，承诺会护她周全",
          "next": "c1_b2_as",
          "eff": {
            "favor": 1
          }
        }
      ]
    },
    "c1_b2_as": {
      "ch": 1,
      "scene": "sect_hall",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "苏晚抹了把眼泪：「大师兄，你走了以后，师父总说青锋门不能散。他每晚都去擦那把照夜剑，说等有人回来再交出去。」",
      "next": "c1_b3"
    },
    "c1_b2_b": {
      "ch": 1,
      "scene": "sect_hall",
      "bgm": "mystery",
      "sp": "苏晚",
      "p": "su",
      "face": "sad",
      "t": "苏晚摇头：「我不敢说。三派都在山上，我怕说了，他们先动手。」她顿了顿，「可师父的令牌呢？没有令牌，没人能开祠堂。」",
      "choices": [
        {
          "t": "告诉她令牌在自己手里",
          "next": "c1_b3",
          "eff": {
            "token": true
          }
        },
        {
          "t": "让她先回房，别在灵前久留",
          "next": "c1_b2_bs",
          "eff": {
            "favor": 1
          }
        }
      ]
    },
    "c1_b2_bs": {
      "ch": 1,
      "scene": "sect_hall",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "苏晚点点头，临走前把一支旧簪子塞给你：「这是师父前些天让我收好的，说万一你回来，就交给你。」",
      "next": "c1_b3"
    },
    "c1_b3": {
      "ch": 1,
      "scene": "sect_hall",
      "bgm": "tense",
      "sp": "铁手",
      "p": "tie",
      "face": "stern",
      "t": "午时刚过，三派使者陆续到了正厅。铁衣山庄庄主铁手披着黑色斗篷，左脚步伐微跛；玄水阁主玄微摇着折扇；听雪楼楼主沈听雪独自站在廊下，没有进门。",
      "choices": [
        {
          "t": "以礼相迎，请三派先到偏厅用茶",
          "next": "c1_b3_a",
          "eff": {
            "favor": 1
          }
        },
        {
          "t": "拦在灵堂门口，冷声问他们的来意",
          "next": "c1_b3_b",
          "eff": {
            "grudge": 1
          }
        }
      ]
    },
    "c1_b3_a": {
      "ch": 1,
      "scene": "sect_hall",
      "bgm": "tense",
      "sp": "铁手",
      "p": "tie",
      "face": "stern",
      "t": "你压住火气，朝三派拱手：「家师灵前，不谈刀剑。诸位远道而来，先请用茶。」铁手哼了一声，率先走进偏厅。",
      "choices": [
        {
          "t": "留意铁手走路时的肩背",
          "next": "c1_b4",
          "eff": {
            "witness": true
          }
        },
        {
          "t": "请沈听雪单独留下说话",
          "next": "c1_b3_as",
          "eff": {
            "favor": 1
          }
        }
      ]
    },
    "c1_b3_as": {
      "ch": 1,
      "scene": "sect_hall",
      "bgm": "tense",
      "sp": "",
      "p": "",
      "t": "沈听雪停住脚步，看了你一眼：「你比你师父沉得住气。有些账不该在灵前算，但有些剑，今夜就会自己找上门。」",
      "next": "c1_b4"
    },
    "c1_b3_b": {
      "ch": 1,
      "scene": "sect_hall",
      "bgm": "tense",
      "sp": "铁手",
      "p": "tie",
      "face": "stern",
      "t": "铁手在灵堂门口停住，冷冷道：「顾长风活着时压着三派的旧账，如今他死了，青锋门总得给江湖一个交代。」",
      "choices": [
        {
          "t": "反问他什么旧账",
          "next": "c1_b4",
          "eff": {
            "witness": true
          }
        },
        {
          "t": "请他到偏厅把话说清楚",
          "next": "c1_b3_bs",
          "eff": {
            "favor": 1
          }
        }
      ]
    },
    "c1_b3_bs": {
      "ch": 1,
      "scene": "sect_hall",
      "bgm": "tense",
      "sp": "",
      "p": "",
      "t": "铁手甩袖进了偏厅，玄微在旁边笑了笑：「年轻人，旧账这种东西，翻起来是要见血的。」",
      "next": "c1_b4"
    },
    "c1_b4": {
      "ch": 1,
      "scene": "sect_hall",
      "bgm": "mystery",
      "sp": "苏晚",
      "p": "su",
      "face": "calm",
      "t": "灵堂偏室供着历代掌门牌位。你在师父的旧书案下找到一只铁匣，匣中压着半张发黄的盟书，抬头写着「三派共守照夜剑」五个字。",
      "choices": [
        {
          "t": "收起盟书残页，留作证物",
          "next": "c1_b4_a",
          "eff": {
            "oath": true
          }
        },
        {
          "t": "把盟书交给苏晚保管",
          "next": "c1_b4_b",
          "eff": {
            "favor": 1
          }
        }
      ]
    },
    "c1_b4_a": {
      "ch": 1,
      "scene": "sect_hall",
      "bgm": "mystery",
      "sp": "苏晚",
      "p": "su",
      "face": "calm",
      "t": "盟书残缺处盖着三派印鉴，下方有一行小字：「剑归青锋，盟约共守，违者天下共讨。」落款是三十年前。",
      "choices": [
        {
          "t": "记住盟书上的三派印鉴",
          "next": "c1_b5",
          "eff": {
            "oath": true
          }
        },
        {
          "t": "把盟书藏进贴身内袋",
          "next": "c1_b4_as",
          "eff": {
            "favor": 1
          }
        }
      ]
    },
    "c1_b4_as": {
      "ch": 1,
      "scene": "sect_hall",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "盟书上的火漆印还很完整，你忽然明白师父为什么说照夜剑不能落在旁人手里——那把剑从来不只是青锋门的剑。",
      "next": "c1_b5"
    },
    "c1_b4_b": {
      "ch": 1,
      "scene": "sect_hall",
      "bgm": "mystery",
      "sp": "苏晚",
      "p": "su",
      "face": "calm",
      "t": "苏晚捧着盟书，手有些发抖：「师父说过，这盟书要是现世，三派都得认。可要是落在坏人手里，也能反过来咬我们一口。」",
      "choices": [
        {
          "t": "让她把盟书藏到只有我们知道的地方",
          "next": "c1_b5",
          "eff": {
            "favor": 1
          }
        },
        {
          "t": "提醒她别让任何人看见",
          "next": "c1_b4_bs",
          "eff": {
            "oath": true
          }
        }
      ]
    },
    "c1_b4_bs": {
      "ch": 1,
      "scene": "sect_hall",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "苏晚把盟书贴身收好，认真点了点头。她看起来比七年前瘦了许多，眼神却比从前更稳。",
      "next": "c1_b5"
    },
    "c1_b5": {
      "ch": 1,
      "scene": "courtyard",
      "bgm": "tense",
      "sp": "叶昭",
      "p": "ye",
      "face": "calm",
      "t": "入夜后雨停了，演武场的青石板上却有一串湿脚印，从后山方向一直延伸到兵器房后面。脚印一深一浅，左脚明显更重。",
      "choices": [
        {
          "t": "沿着脚印一路追过去",
          "next": "c1_b5_a",
          "eff": {
            "witness": true
          }
        },
        {
          "t": "先回房清点师父留下的剑谱",
          "next": "c1_b5_b",
          "eff": {
            "favor": 1
          }
        }
      ]
    },
    "c1_b5_a": {
      "ch": 1,
      "scene": "courtyard",
      "bgm": "tense",
      "sp": "叶昭",
      "p": "ye",
      "face": "calm",
      "t": "脚印停在兵器房后的墙根，墙下扔着一只沾了泥土的护腕，内侧绣着铁衣山庄的云纹，边缘还蹭着新鲜的剑油。",
      "choices": [
        {
          "t": "把护腕收好作为证物",
          "next": "c2_intro",
          "eff": {
            "witness": true
          }
        },
        {
          "t": "顺着墙头查看翻越痕迹",
          "next": "c1_b5_as",
          "eff": {
            "favor": 1
          }
        }
      ]
    },
    "c1_b5_as": {
      "ch": 1,
      "scene": "courtyard",
      "bgm": "tense",
      "sp": "",
      "p": "",
      "t": "墙头瓦片被踩碎了两片，泥里还留着半个鞋印。你比了比大小，和铁手留在偏厅门口的脚印几乎一样。",
      "next": "c2_intro"
    },
    "c1_b5_b": {
      "ch": 1,
      "scene": "courtyard",
      "bgm": "tense",
      "sp": "叶昭",
      "p": "ye",
      "face": "calm",
      "t": "剑谱架最上层空着一格，标签写着「照夜」。旁边压着一张师父的字条：「剑在人在，剑失门散。」",
      "choices": [
        {
          "t": "把字条收好",
          "next": "c2_intro",
          "eff": {
            "token": true
          }
        },
        {
          "t": "记下剑谱架的摆放",
          "next": "c1_b5_bs",
          "eff": {
            "favor": 1
          }
        }
      ]
    },
    "c1_b5_bs": {
      "ch": 1,
      "scene": "courtyard",
      "bgm": "tense",
      "sp": "",
      "p": "",
      "t": "你合上剑谱，忽然听见后山传来一声极轻的剑鸣，像有什么东西被夜风惊动。",
      "next": "c2_intro"
    },
    "c2_intro": {
      "ch": 2,
      "scene": "sect_hall",
      "bgm": "tense",
      "sp": "",
      "p": "",
      "t": "三派使者齐聚青锋门，验尸、问证、翻旧账，正厅里的白烛烧了一夜。每个人都在等你开口，也都在等你出错。",
      "next": "c2_b1"
    },
    "c2_b1": {
      "ch": 2,
      "scene": "sect_hall",
      "bgm": "tense",
      "sp": "玄微",
      "p": "xuan",
      "face": "calm",
      "t": "次日清晨，三派在青锋门正厅会审。玄水阁主玄微摇着折扇先开口：「顾掌门尸骨未寒，照夜剑却不见了。青锋门总得有个说法。」",
      "choices": [
        {
          "t": "请出昨夜找到的护腕与人证",
          "next": "c2_b1_a",
          "eff": {
            "witness": true
          }
        },
        {
          "t": "冷笑反问玄水阁昨夜的动向",
          "next": "c2_b1_b",
          "eff": {
            "grudge": 1
          }
        }
      ]
    },
    "c2_b1_a": {
      "ch": 2,
      "scene": "sect_hall",
      "bgm": "tense",
      "sp": "玄微",
      "p": "xuan",
      "face": "calm",
      "t": "你把护腕放在桌上，又把苏晚的证词说了一遍。厅里安静下来，铁手的手指在扶手上收紧了一瞬。",
      "choices": [
        {
          "t": "请苏晚当众再说一遍",
          "next": "c2_b2",
          "eff": {
            "witness": true
          }
        },
        {
          "t": "观察三派各自的反应",
          "next": "c2_b1_as",
          "eff": {
            "favor": 1
          }
        }
      ]
    },
    "c2_b1_as": {
      "ch": 2,
      "scene": "sect_hall",
      "bgm": "tense",
      "sp": "",
      "p": "",
      "t": "苏晚声音不大，却把「左脚跛、肩背晃、袖口有剑油」说得清清楚楚。铁手没有抬头，只把左腿往袍子底下收了收。",
      "next": "c2_b2"
    },
    "c2_b1_b": {
      "ch": 2,
      "scene": "sect_hall",
      "bgm": "tense",
      "sp": "玄微",
      "p": "xuan",
      "face": "calm",
      "t": "「玄水阁昨夜可有人上山？」你盯着玄微。他折扇一合，笑得滴水不漏：「叶少侠这是要审我？」",
      "choices": [
        {
          "t": "请他把话说清楚",
          "next": "c2_b2",
          "eff": {
            "favor": 1
          }
        },
        {
          "t": "记下他的反应，暂不追问",
          "next": "c2_b1_bs",
          "eff": {
            "witness": true
          }
        }
      ]
    },
    "c2_b1_bs": {
      "ch": 2,
      "scene": "sect_hall",
      "bgm": "tense",
      "sp": "",
      "p": "",
      "t": "玄微不再接话，只把折扇在掌心敲了两下。你注意到他扇骨上沾着一点暗红，像干掉的印泥。",
      "next": "c2_b2"
    },
    "c2_b2": {
      "ch": 2,
      "scene": "sect_hall",
      "bgm": "mystery",
      "sp": "沈听雪",
      "p": "shen",
      "face": "calm",
      "t": "听雪楼楼主沈听雪一直坐在角落，此刻忽然开口：「照夜剑是三派共守之物，青锋门若拿不出掌门令牌，就没有资格主持大局。」",
      "choices": [
        {
          "t": "取出掌门令牌，放在案上",
          "next": "c2_b2_a",
          "eff": {
            "token": true
          }
        },
        {
          "t": "暂不亮令牌，反问她为何急着要",
          "next": "c2_b2_b",
          "eff": {
            "favor": 1
          }
        }
      ]
    },
    "c2_b2_a": {
      "ch": 2,
      "scene": "sect_hall",
      "bgm": "mystery",
      "sp": "沈听雪",
      "p": "shen",
      "face": "calm",
      "t": "令牌落在案上，发出清脆的一声。三派使者同时起身，玄微的折扇停在半空，铁手的脸色沉了下去。",
      "choices": [
        {
          "t": "请三派验明令牌真伪",
          "next": "c2_b3",
          "eff": {
            "token": true
          }
        },
        {
          "t": "把令牌收回袖中，说明开祠堂的规矩",
          "next": "c2_b2_as",
          "eff": {
            "favor": 1
          }
        }
      ]
    },
    "c2_b2_as": {
      "ch": 2,
      "scene": "sect_hall",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "沈听雪看了一眼令牌，缓缓点头：「青锋令是真的。既然如此，今夜子时开祠堂，三派共审。」",
      "next": "c2_b3"
    },
    "c2_b2_b": {
      "ch": 2,
      "scene": "sect_hall",
      "bgm": "mystery",
      "sp": "沈听雪",
      "p": "shen",
      "face": "calm",
      "t": "「沈楼主急什么？」你看着她，「照夜剑若是落在贼人手里，最急着找剑的人，往往最怕别人先找到。」",
      "choices": [
        {
          "t": "盯着她的眼睛等一个回答",
          "next": "c2_b3",
          "eff": {
            "witness": true
          }
        },
        {
          "t": "给她留个台阶，请她坐下说",
          "next": "c2_b2_bs",
          "eff": {
            "favor": 1
          }
        }
      ]
    },
    "c2_b2_bs": {
      "ch": 2,
      "scene": "sect_hall",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "沈听雪沉默片刻，忽然笑了一下：「你师父没看错人。那我也提醒你一句：今夜之前，别让任何人单独碰那把剑。」",
      "next": "c2_b3"
    },
    "c2_b3": {
      "ch": 2,
      "scene": "inn",
      "bgm": "mystery",
      "sp": "沈听雪",
      "p": "shen",
      "face": "calm",
      "t": "午后，沈听雪约你在山脚客栈见面。她把一杯茶推到你面前：「铁衣山庄欠青锋门一条命，玄水阁欠一把剑。三十年前的盟书，你找到了吧？」",
      "choices": [
        {
          "t": "承认盟书在自己手里，请她共守盟约",
          "next": "c2_b3_a",
          "eff": {
            "oath": true
          }
        },
        {
          "t": "不置可否，先试探她的立场",
          "next": "c2_b3_b",
          "eff": {
            "witness": true
          }
        }
      ]
    },
    "c2_b3_a": {
      "ch": 2,
      "scene": "inn",
      "bgm": "mystery",
      "sp": "沈听雪",
      "p": "shen",
      "face": "calm",
      "t": "「盟书在我手里。」你直视她，「听雪楼若愿意守约，今夜祠堂上，我请沈楼主作见证。」",
      "choices": [
        {
          "t": "请她在盟书上补一个听雪楼的印",
          "next": "c2_b4",
          "eff": {
            "oath": true
          }
        },
        {
          "t": "问她听雪楼想要什么",
          "next": "c2_b3_as",
          "eff": {
            "favor": 1
          }
        }
      ]
    },
    "c2_b3_as": {
      "ch": 2,
      "scene": "inn",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "沈听雪没有立刻答应，只把茶盏转了半圈：「我要青锋门活着。听雪楼和青锋门斗了十年，斗到最后，发现山外还有人盯着这块地。」",
      "next": "c2_b4"
    },
    "c2_b3_b": {
      "ch": 2,
      "scene": "inn",
      "bgm": "mystery",
      "sp": "沈听雪",
      "p": "shen",
      "face": "calm",
      "t": "「沈楼主觉得，谁最想看见青锋门倒下？」你问。她笑了笑：「你心里已经有答案了，只是还缺一个人证。」",
      "choices": [
        {
          "t": "请她把知道的都说出来",
          "next": "c2_b4",
          "eff": {
            "witness": true
          }
        },
        {
          "t": "敬她一杯茶，谢她提醒",
          "next": "c2_b3_bs",
          "eff": {
            "favor": 1
          }
        }
      ]
    },
    "c2_b3_bs": {
      "ch": 2,
      "scene": "inn",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "沈听雪端起茶抿了一口：「铁手左腿的旧伤，是三十年前替顾长风挡刀落下的。这件事，只有我们几个老家伙知道。」",
      "next": "c2_b4"
    },
    "c2_b4": {
      "ch": 2,
      "scene": "courtyard",
      "bgm": "danger",
      "sp": "叶昭",
      "p": "ye",
      "face": "calm",
      "t": "傍晚，你在兵器房后的枯井里发现一只被油布裹住的长匣。匣盖刻着「照夜」，锁已经被人撬开，里面的剑却不在。",
      "choices": [
        {
          "t": "追查剑匣上的撬痕与指纹",
          "next": "c2_b4_a",
          "eff": {
            "blade": true
          }
        },
        {
          "t": "把剑匣带回正厅，先稳住局势",
          "next": "c2_b4_b",
          "eff": {
            "favor": 1
          }
        }
      ]
    },
    "c2_b4_a": {
      "ch": 2,
      "scene": "courtyard",
      "bgm": "danger",
      "sp": "叶昭",
      "p": "ye",
      "face": "calm",
      "t": "撬痕很新，工具是铁衣山庄惯用的短刃。匣底还沾着一点剑油，和你在护腕上看见的是同一种。",
      "choices": [
        {
          "t": "把剑匣带到祠堂前展示",
          "next": "c2_b5",
          "eff": {
            "blade": true
          }
        },
        {
          "t": "沿着井边的拖痕继续找",
          "next": "c2_b4_as",
          "eff": {
            "witness": true
          }
        }
      ]
    },
    "c2_b4_as": {
      "ch": 2,
      "scene": "courtyard",
      "bgm": "danger",
      "sp": "",
      "p": "",
      "t": "拖痕一路延伸到后山断崖，崖边有新鲜剑痕。剑应该被人带走了，但带走它的人似乎并不熟悉青锋门的剑路。",
      "next": "c2_b5"
    },
    "c2_b4_b": {
      "ch": 2,
      "scene": "courtyard",
      "bgm": "danger",
      "sp": "叶昭",
      "p": "ye",
      "face": "calm",
      "t": "你把剑匣放在正厅案上，众人哗然。铁手盯着空匣，嘴唇抿成一条线；玄微却摇着扇子说：「空匣可算不得证据。」",
      "choices": [
        {
          "t": "请三派一同验看剑匣",
          "next": "c2_b5",
          "eff": {
            "witness": true
          }
        },
        {
          "t": "当众封存剑匣，等祠堂开审",
          "next": "c2_b4_bs",
          "eff": {
            "favor": 1
          }
        }
      ]
    },
    "c2_b4_bs": {
      "ch": 2,
      "scene": "courtyard",
      "bgm": "danger",
      "sp": "",
      "p": "",
      "t": "你贴上封条，三派各按了一个手印。封条贴好时，沈听雪在人群后朝你轻轻点了点头。",
      "next": "c2_b5"
    },
    "c2_b5": {
      "ch": 2,
      "scene": "inn",
      "bgm": "sad",
      "sp": "苏晚",
      "p": "su",
      "face": "sad",
      "t": "夜里苏晚找到你，手里攥着一封被雨打湿的信：「大师兄，这是师父遇害前一天写的。他没让我交给任何人，只说等他出事再给你。」",
      "choices": [
        {
          "t": "当着苏晚的面拆开信读",
          "next": "c2_b5_a",
          "eff": {
            "witness": true
          }
        },
        {
          "t": "先问她为什么现在才拿出来",
          "next": "c2_b5_b",
          "eff": {
            "favor": 1
          }
        }
      ]
    },
    "c2_b5_a": {
      "ch": 2,
      "scene": "inn",
      "bgm": "sad",
      "sp": "苏晚",
      "p": "su",
      "face": "sad",
      "t": "信里写着：「照夜剑下藏旧盟。铁手当年替我挡刀，我欠他一条命；可那晚他上山，不是为了还命，而是为了逼我交剑。若我出事，去问断崖上的剑痕。」",
      "choices": [
        {
          "t": "把信和护腕放在一起对照",
          "next": "c2_b6",
          "eff": {
            "witness": true
          }
        },
        {
          "t": "请苏晚把信贴身收好",
          "next": "c2_b5_as",
          "eff": {
            "favor": 1
          }
        }
      ]
    },
    "c2_b5_as": {
      "ch": 2,
      "scene": "inn",
      "bgm": "sad",
      "sp": "",
      "p": "",
      "t": "信纸背面还有一行小字：「昭儿若回来，告诉他，青锋门可以散，但门下弟子不能死。」苏晚看完，眼泪又掉了下来。",
      "next": "c2_b6"
    },
    "c2_b5_b": {
      "ch": 2,
      "scene": "inn",
      "bgm": "sad",
      "sp": "苏晚",
      "p": "su",
      "face": "sad",
      "t": "「我怕拿出来，他们连你也一起害。」苏晚低声说，「可方才沈楼主来找我，说今夜之前，必须有人把真相摆到祠堂上。」",
      "choices": [
        {
          "t": "告诉她你明白，不会怪她",
          "next": "c2_b6",
          "eff": {
            "favor": 1
          }
        },
        {
          "t": "请她今晚站在你身边作证",
          "next": "c2_b5_bs",
          "eff": {
            "witness": true
          }
        }
      ]
    },
    "c2_b5_bs": {
      "ch": 2,
      "scene": "inn",
      "bgm": "sad",
      "sp": "",
      "p": "",
      "t": "苏晚用力点头，把信折好塞进袖口：「我不怕了。师父说青锋门的人不能只守着剑，还得守着话。」",
      "next": "c2_b6"
    },
    "c2_b6": {
      "ch": 2,
      "scene": "mountain_gate",
      "bgm": "danger",
      "sp": "铁手",
      "p": "tie",
      "face": "stern",
      "t": "雨又下了起来。铁手带着铁衣山庄的弟子堵在山门口，扬言若今夜祠堂审不出结果，就放火烧了青锋门，把照夜剑逼出来。",
      "choices": [
        {
          "t": "独自守在山门前，寸步不让",
          "next": "c2_b6_a",
          "eff": {
            "favor": 1
          }
        },
        {
          "t": "让开山门，请三派一同去后山断崖找剑",
          "next": "c2_b6_b",
          "eff": {
            "grudge": 1
          }
        }
      ]
    },
    "c2_b6_a": {
      "ch": 2,
      "scene": "mountain_gate",
      "bgm": "danger",
      "sp": "铁手",
      "p": "tie",
      "face": "stern",
      "t": "你横剑站在雨里，声音不大却传得很远：「青锋门的人还没死绝。谁想进门，先问过我手里的剑。」铁手眯起眼，与你在雨里对持。",
      "choices": [
        {
          "t": "报出师父教你的青锋剑诀",
          "next": "c3_intro",
          "eff": {
            "favor": 1
          }
        },
        {
          "t": "盯着他左腿的旧伤看",
          "next": "c2_b6_as",
          "eff": {
            "witness": true
          }
        }
      ]
    },
    "c2_b6_as": {
      "ch": 2,
      "scene": "mountain_gate",
      "bgm": "danger",
      "sp": "",
      "p": "",
      "t": "铁手听完剑诀，神色变了几变，最终抬手让弟子退后：「罢了。今夜祠堂，我倒要看看你能审出什么。」",
      "next": "c3_intro"
    },
    "c2_b6_b": {
      "ch": 2,
      "scene": "mountain_gate",
      "bgm": "danger",
      "sp": "铁手",
      "p": "tie",
      "face": "stern",
      "t": "铁手冷笑：「一起找？好。找到了剑，可别怪我先下手为强。」他挥手带着弟子绕向后山，脚步比来时快了许多。",
      "choices": [
        {
          "t": "悄悄跟在铁衣山庄后面",
          "next": "c3_intro",
          "eff": {
            "blade": true
          }
        },
        {
          "t": "先回正厅布置祠堂",
          "next": "c2_b6_bs",
          "eff": {
            "favor": 1
          }
        }
      ]
    },
    "c2_b6_bs": {
      "ch": 2,
      "scene": "mountain_gate",
      "bgm": "danger",
      "sp": "",
      "p": "",
      "t": "你回到正厅，把灵堂的灯一盏盏点亮。白烛的火苗晃了晃，映得师父的牌位格外清晰。",
      "next": "c3_intro"
    },
    "c3_intro": {
      "ch": 3,
      "scene": "cliff",
      "bgm": "danger",
      "sp": "",
      "p": "",
      "t": "子时将近，后山断崖风雨交加。照夜剑的寒光在石缝里若隐若现，三十年前的盟约与今夜的真相，都将在天亮前见分晓。",
      "next": "c3_b1"
    },
    "c3_b1": {
      "ch": 3,
      "scene": "cliff",
      "bgm": "danger",
      "sp": "叶昭",
      "p": "ye",
      "face": "calm",
      "t": "子时将近，后山断崖上风雨交加。崖边石壁留着三道极深的剑痕，剑痕边缘发黑，像是被人用内力硬生生震出来的。",
      "choices": [
        {
          "t": "细看崖边剑痕的走向",
          "next": "c3_b1_a",
          "eff": {
            "blade": true
          }
        },
        {
          "t": "在崖边寻找旧盟书的另一半",
          "next": "c3_b1_b",
          "eff": {
            "oath": true
          }
        }
      ]
    },
    "c3_b1_a": {
      "ch": 3,
      "scene": "cliff",
      "bgm": "danger",
      "sp": "叶昭",
      "p": "ye",
      "face": "calm",
      "t": "三道剑痕看似凌乱，细看却都是同一个起手式——青锋门的「照夜」。可最后一剑收势不稳，像是使剑的人左腿吃不住力。",
      "choices": [
        {
          "t": "顺着剑痕找到崖缝里的剑鞘",
          "next": "c3_b2",
          "eff": {
            "blade": true
          }
        },
        {
          "t": "把剑痕拓下来带给众人看",
          "next": "c3_b1_as",
          "eff": {
            "witness": true
          }
        }
      ]
    },
    "c3_b1_as": {
      "ch": 3,
      "scene": "cliff",
      "bgm": "danger",
      "sp": "",
      "p": "",
      "t": "崖缝里卡着一只旧剑鞘，鞘口沾着雨水和暗红的血。鞘身刻着「照夜」，内衬却被人塞了一角铁衣山庄的布。",
      "next": "c3_b2"
    },
    "c3_b1_b": {
      "ch": 3,
      "scene": "cliff",
      "bgm": "danger",
      "sp": "叶昭",
      "p": "ye",
      "face": "calm",
      "t": "崖边石缝里压着半张盟书，和你在师父书案下找到的残页正好能拼合。拼合处写着：「三派共守，剑不轻出；若出，必为护人。」",
      "choices": [
        {
          "t": "把盟书两半拼在一起",
          "next": "c3_b2",
          "eff": {
            "oath": true
          }
        },
        {
          "t": "记住盟书最后一句",
          "next": "c3_b1_bs",
          "eff": {
            "favor": 1
          }
        }
      ]
    },
    "c3_b1_bs": {
      "ch": 3,
      "scene": "cliff",
      "bgm": "danger",
      "sp": "",
      "p": "",
      "t": "两半盟书合在一起，三派印鉴完整无缺。你忽然觉得，师父把盟书拆成两半，或许就是怕有人只拿走其中一半。",
      "next": "c3_b2"
    },
    "c3_b2": {
      "ch": 3,
      "scene": "cliff",
      "bgm": "mystery",
      "sp": "铁手",
      "p": "tie",
      "face": "shock",
      "t": "断崖另一侧的石隙里忽然透出一线寒光。照夜剑插在石缝中，剑身映着雨夜的火把，像一截被藏起来的月光。铁手已经先一步赶到，正伸手去握剑柄。",
      "choices": [
        {
          "t": "抢上前去，先握住剑柄",
          "next": "c3_b2_a",
          "eff": {
            "blade": true
          }
        },
        {
          "t": "停步喝止，请三派一同验剑",
          "next": "c3_b2_b",
          "eff": {
            "favor": 1
          }
        }
      ]
    },
    "c3_b2_a": {
      "ch": 3,
      "scene": "cliff",
      "bgm": "mystery",
      "sp": "铁手",
      "p": "tie",
      "face": "shock",
      "t": "你一步踏出，手掌先一步按住剑柄。剑身嗡鸣，一股熟悉的寒意顺着手臂窜上来。铁手的手停在半空，脸色难看到了极点。",
      "choices": [
        {
          "t": "把剑拔出石缝",
          "next": "c3_b3",
          "eff": {
            "blade": true
          }
        },
        {
          "t": "握住剑柄，先不拔剑",
          "next": "c3_b2_as",
          "eff": {
            "token": true
          }
        }
      ]
    },
    "c3_b2_as": {
      "ch": 3,
      "scene": "cliff",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "照夜剑离开石缝，剑身上的雨水自动滑落，一滴不沾。你握剑而立，崖边三派弟子不由自主地后退了半步。",
      "next": "c3_b3"
    },
    "c3_b2_b": {
      "ch": 3,
      "scene": "cliff",
      "bgm": "mystery",
      "sp": "铁手",
      "p": "tie",
      "face": "shock",
      "t": "「住手。」你喝了一声，「照夜剑是三派共守之物，不是谁先抢到就归谁。请诸位一同上前验剑。」",
      "choices": [
        {
          "t": "请沈听雪与玄微一同查看剑身",
          "next": "c3_b3",
          "eff": {
            "witness": true
          }
        },
        {
          "t": "让苏晚把剑匣送上来",
          "next": "c3_b2_bs",
          "eff": {
            "favor": 1
          }
        }
      ]
    },
    "c3_b2_bs": {
      "ch": 3,
      "scene": "cliff",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "剑身靠近火把时，照出一层极淡的血纹。沈听雪看了一眼，低声说：「这血不是师父的。剑在今晚之前被人用过。」",
      "next": "c3_b3"
    },
    "c3_b3": {
      "ch": 3,
      "scene": "cliff",
      "bgm": "sad",
      "sp": "铁手",
      "p": "tie",
      "face": "sad",
      "t": "铁手忽然仰头大笑，笑声在雨里显得苍凉：「是，我昨夜上过山。我只要顾长风把剑交出来，让我带人挡住山外那些豺狼！可我没想过他会死！」",
      "choices": [
        {
          "t": "当众追问那一夜的经过",
          "next": "c3_b3_a",
          "eff": {
            "witness": true
          }
        },
        {
          "t": "先问他为什么笃定山外有人",
          "next": "c3_b3_b",
          "eff": {
            "favor": 1
          }
        }
      ]
    },
    "c3_b3_a": {
      "ch": 3,
      "scene": "cliff",
      "bgm": "sad",
      "sp": "铁手",
      "p": "tie",
      "face": "sad",
      "t": "「我上山时，师父已经倒在演武场边，手里攥着衣角。」铁手咬牙，「我伸手去扶，才发现他还有一口气，说了一句『剑在崖上』，就走了。」",
      "choices": [
        {
          "t": "问清他离开时师父是否还活着",
          "next": "c3_b4",
          "eff": {
            "witness": true
          }
        },
        {
          "t": "把他说的经过与剑痕对照",
          "next": "c3_b3_as",
          "eff": {
            "blade": true
          }
        }
      ]
    },
    "c3_b3_as": {
      "ch": 3,
      "scene": "cliff",
      "bgm": "sad",
      "sp": "",
      "p": "",
      "t": "「所以剑是你藏的？」你问。铁手沉默片刻：「是我藏的。我怕剑落到别人手里，宁可先放在崖上。可我没想到，这会让青锋门背上杀师的嫌疑。」",
      "next": "c3_b4"
    },
    "c3_b3_b": {
      "ch": 3,
      "scene": "cliff",
      "bgm": "sad",
      "sp": "铁手",
      "p": "tie",
      "face": "sad",
      "t": "「山外有人在收各派的旧账本。」铁手压低声音，「玄水阁前些天丢了一批货，听雪楼的暗桩也折了三个。顾长风说照夜剑能镇住场面，我急昏了头。」",
      "choices": [
        {
          "t": "请他把山外的事当众说清",
          "next": "c3_b4",
          "eff": {
            "favor": 1
          }
        },
        {
          "t": "先把他稳住，别让局面失控",
          "next": "c3_b3_bs",
          "eff": {
            "witness": true
          }
        }
      ]
    },
    "c3_b3_bs": {
      "ch": 3,
      "scene": "cliff",
      "bgm": "sad",
      "sp": "",
      "p": "",
      "t": "铁手渐渐平静下来，雨水顺着他的斗篷往下淌。他看了一眼灵堂方向，低声道：「我欠顾长风一条命，这条命，今天先记在青锋门账上。」",
      "next": "c3_b4"
    },
    "c3_b4": {
      "ch": 3,
      "scene": "courtyard",
      "bgm": "tense",
      "sp": "玄微",
      "p": "xuan",
      "face": "calm",
      "t": "回到正厅，三派议事已近尾声。玄微摇着折扇道：「既然铁手认了藏剑，这案子便了了。照夜剑由三派共管，青锋门另立掌门便是。」",
      "choices": [
        {
          "t": "坚持先把案情与盟约全部说清",
          "next": "c3_b4_a",
          "eff": {
            "favor": 1
          }
        },
        {
          "t": "拍案而起，要求按盟书逐条清算",
          "next": "c3_b4_b",
          "eff": {
            "grudge": 1
          }
        }
      ]
    },
    "c3_b4_a": {
      "ch": 3,
      "scene": "courtyard",
      "bgm": "tense",
      "sp": "玄微",
      "p": "xuan",
      "face": "calm",
      "t": "「急什么？」你把盟书摊在案上，「师父之死尚未查明，山外还有人盯着三派的旧账。玄水阁主这么急着结案，是怕查出什么？」",
      "choices": [
        {
          "t": "请苏晚把师父的信读出来",
          "next": "c3_b5",
          "eff": {
            "witness": true
          }
        },
        {
          "t": "请沈听雪说说山外的动静",
          "next": "c3_b4_as",
          "eff": {
            "favor": 1
          }
        }
      ]
    },
    "c3_b4_as": {
      "ch": 3,
      "scene": "courtyard",
      "bgm": "tense",
      "sp": "",
      "p": "",
      "t": "苏晚展开信纸，声音清清楚楚传遍正厅。读到最后一句「青锋门可以散，门下弟子不能死」时，连玄水阁的弟子都低下了头。",
      "next": "c3_b5"
    },
    "c3_b4_b": {
      "ch": 3,
      "scene": "courtyard",
      "bgm": "tense",
      "sp": "玄微",
      "p": "xuan",
      "face": "calm",
      "t": "玄微的折扇吧嗒一声合上。他看了看铁手，又看了看沈听雪，忽然笑道：「好，好一个青锋门。那今夜就把话都说透。」",
      "choices": [
        {
          "t": "让他把玄水阁的旧账交代清楚",
          "next": "c3_b5",
          "eff": {
            "oath": true
          }
        },
        {
          "t": "警告他别想趁乱脱身",
          "next": "c3_b4_bs",
          "eff": {
            "favor": 1
          }
        }
      ]
    },
    "c3_b4_bs": {
      "ch": 3,
      "scene": "courtyard",
      "bgm": "tense",
      "sp": "",
      "p": "",
      "t": "玄微沉默半晌，终于收起笑意：「玄水阁先前确实有人与山外来客接触。我回去便查，七日内给青锋门一个交代。」",
      "next": "c3_b5"
    },
    "c3_b5": {
      "ch": 3,
      "scene": "sect_hall",
      "bgm": "mystery",
      "sp": "叶昭",
      "p": "ye",
      "face": "calm",
      "t": "天将破晓，雨停了。正厅里的白烛烧到尽头，弟子们站在廊下等着你的决定。祠堂的门已经打开，师父的牌位前摆着照夜剑、盟书和那块绣着水纹的布角。",
      "choices": [
        {
          "t": "把所有人请进祠堂，准备开审",
          "next": "c3_b5_a",
          "eff": {
            "favor": 1
          }
        },
        {
          "t": "独自留在廊下，先把剑擦一遍",
          "next": "c3_b5_b",
          "eff": {
            "blade": true
          }
        }
      ]
    },
    "c3_b5_a": {
      "ch": 3,
      "scene": "sect_hall",
      "bgm": "mystery",
      "sp": "叶昭",
      "p": "ye",
      "face": "calm",
      "t": "你站在祠堂门槛上，回头看了一眼院中的弟子。有人攥着剑柄，有人眼眶通红，却没有一个人离开。",
      "choices": [
        {
          "t": "请苏晚站到师兄弟们身边",
          "next": "c3_final",
          "eff": {
            "favor": 1
          }
        },
        {
          "t": "把照夜剑供到师父牌位前",
          "next": "c3_b5_as",
          "eff": {
            "blade": true
          }
        }
      ]
    },
    "c3_b5_as": {
      "ch": 3,
      "scene": "sect_hall",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "苏晚走进人群，师兄弟们下意识让出一条路。她抬起头，朝你点了点头。",
      "next": "c3_final"
    },
    "c3_b5_b": {
      "ch": 3,
      "scene": "sect_hall",
      "bgm": "mystery",
      "sp": "叶昭",
      "p": "ye",
      "face": "calm",
      "t": "你解下外袍，细细擦去剑身上的水痕。剑身映出你的脸，也映出廊下那一排年轻的身影。",
      "choices": [
        {
          "t": "把剑收回鞘中，走向祠堂",
          "next": "c3_final",
          "eff": {
            "favor": 1
          }
        },
        {
          "t": "握紧剑柄，试着挥出一式",
          "next": "c3_b5_bs",
          "eff": {
            "token": true
          }
        }
      ]
    },
    "c3_b5_bs": {
      "ch": 3,
      "scene": "sect_hall",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "剑锋划破晨雾，没有发出一点声音。你收剑入鞘，心里忽然很静，像师父当年站在演武场边看你练剑时那样。",
      "next": "c3_final"
    },
    "c3_final": {
      "ch": 3,
      "scene": "sect_hall",
      "bgm": "dawn",
      "sp": "叶昭",
      "p": "ye",
      "face": "calm",
      "t": "天光从祠堂窗缝里漏进来，照在师父的牌位与照夜剑上。三派与青锋门弟子都在等你做最后决定。",
      "choices": [
        {
          "t": "在祠堂当众公布真相，按旧盟约裁决",
          "next": "c3_route_truth"
        },
        {
          "t": "夺回照夜剑，重立青锋门",
          "next": "c3_route_blade"
        },
        {
          "t": "与三派签下新盟约，共守照夜剑",
          "next": "c3_route_oath"
        },
        {
          "t": "拔剑复仇，血洗仇家",
          "next": "end_blood_debt"
        },
        {
          "t": "遣散弟子，封剑归隐",
          "next": "c3_route_retire"
        }
      ]
    },
    "c3_route_truth": {
      "ch": 3,
      "scene": "sect_hall",
      "bgm": "dawn",
      "sp": "",
      "p": "",
      "t": "【开祠堂】你请众人入祠堂，把证物逐件摆上案。",
      "branch": [
        {
          "if": {
            "token": true,
            "oath": true,
            "witness": true,
            "blade": true,
            "favor": {
              "gte": 1
            }
          },
          "next": "end_clear_name"
        },
        {
          "if": {
            "oath": true,
            "witness": true
          },
          "next": "end_alliance_keep"
        },
        {
          "if": {
            "witness": true,
            "favor": {
              "gte": 1
            }
          },
          "next": "end_sect_falls"
        }
      ],
      "else": "end_wrong_arbiter"
    },
    "c3_route_blade": {
      "ch": 3,
      "scene": "sect_hall",
      "bgm": "dawn",
      "sp": "",
      "p": "",
      "t": "【夺剑立门】你握住照夜剑，缓缓起身。",
      "branch": [
        {
          "if": {
            "blade": true,
            "token": true
          },
          "next": "end_blade_returns"
        },
        {
          "if": {
            "blade": true
          },
          "next": "end_lone_swordsman"
        }
      ],
      "else": "end_wrong_arbiter"
    },
    "c3_route_oath": {
      "ch": 3,
      "scene": "sect_hall",
      "bgm": "dawn",
      "sp": "",
      "p": "",
      "t": "【重签盟约】你展开盟书，请三派重新落印。",
      "branch": [
        {
          "if": {
            "oath": true,
            "witness": true
          },
          "next": "end_alliance_keep"
        },
        {
          "if": {
            "oath": true,
            "favor": {
              "gte": 1
            }
          },
          "next": "end_sect_falls"
        }
      ],
      "else": "end_wrong_arbiter"
    },
    "c3_route_retire": {
      "ch": 3,
      "scene": "sect_hall",
      "bgm": "sad",
      "sp": "",
      "p": "",
      "t": "【封剑归隐】你解下掌门令牌，放在师父牌位前。",
      "branch": [
        {
          "if": {
            "favor": {
              "gte": 1
            }
          },
          "next": "end_sect_falls"
        }
      ],
      "else": "end_lone_swordsman"
    },
    "end_clear_name": {
      "ch": 3,
      "scene": "sect_hall",
      "bgm": "dawn",
      "sp": "",
      "p": "ye",
      "face": "smile",
      "ending": "clear_name",
      "t": "令牌、盟书、人证与照夜剑在祠堂上一字排开。铁手当众认下藏剑之过，玄微交出与山外来客往来的人名，沈听雪补上听雪楼的印。师父牌位前的白烛烧尽了最后一截，晨光正好落在「青锋」二字的牌匾上。山门重开，照夜归鞘，三派在牌位前重立旧盟。"
    },
    "end_blade_returns": {
      "ch": 3,
      "scene": "sect_hall",
      "bgm": "hope",
      "sp": "",
      "p": "su",
      "face": "smile",
      "ending": "blade_returns",
      "t": "你左手令牌，右手照夜，站在祠堂中央。三派无人再敢轻慢青锋门，弟子们重新站成两列，苏晚把新缝的旗子挂上山门。旧账尚未算完，但青锋门的剑终于回到该在的地方。"
    },
    "end_alliance_keep": {
      "ch": 3,
      "scene": "sect_hall",
      "bgm": "hope",
      "sp": "",
      "p": "shen",
      "face": "calm",
      "ending": "alliance_keep",
      "t": "盟书摊在案上，人证站在阶前，三派的印鉴一一落定。玄水阁、铁衣山庄与听雪楼重新坐到同一张桌前，照夜剑由三派共守。山外的豺狼听说了消息，终究没敢再踏进青锋山一步。"
    },
    "end_lone_swordsman": {
      "ch": 3,
      "scene": "mountain_gate",
      "bgm": "sad",
      "sp": "",
      "p": "ye",
      "face": "sad",
      "ending": "lone_swordsman",
      "t": "你背着照夜剑独自下了山。身后青锋门的白幡在风里慢慢垂下，弟子们有的回家，有的投奔别派。你走过很多山路，偶尔拔剑，剑光里总映着那年雨夜的灵堂。"
    },
    "end_sect_falls": {
      "ch": 3,
      "scene": "mountain_gate",
      "bgm": "sad",
      "sp": "",
      "p": "su",
      "face": "sad",
      "ending": "sect_falls",
      "t": "青锋门的牌匾被郑重摘下，弟子们各自带着剑谱下山谋生。苏晚把师父的旧剑谱分给每一个师弟，说青锋门可以散，但学过的剑不会忘。山门前从此少了扫地的少年，多了一段江湖传说。"
    },
    "end_wrong_arbiter": {
      "ch": 3,
      "scene": "sect_hall",
      "bgm": "danger",
      "sp": "",
      "p": "",
      "ending": "wrong_arbiter",
      "t": "祠堂上的争执越吵越凶，没有证据支撑的指控很快变成三派互相攻讦。铁手拂袖离山，玄微趁夜色带人退走，真正的黑手混在人群里下了山。师父的死因最终被写成一本糊涂账，青锋门的牌匾蒙了灰。"
    },
    "end_blood_debt": {
      "ch": 3,
      "scene": "courtyard",
      "bgm": "danger",
      "sp": "",
      "p": "ye",
      "face": "shock",
      "ending": "blood_debt",
      "t": "你拔剑复仇，青石板上很快溅满血色。仇是报了，旧盟约也在刀光里碎成纸屑。三派从此对青锋门又惧又恨，山门终日紧闭，江湖只记得一个杀红了眼的年轻人和一柄不肯归鞘的剑。"
    }
  }
};
