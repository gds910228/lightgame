// 黑暗童话集 剧情节点数据 —— 数据与叙事引擎完全分离。
export const STORY = {
  "id": "dark-fairytales",
  "title": "黑暗童话集",
  "enTitle": "DARK FAIRYTALES",
  "subtitle": "四本被改写的童话 · 四章童话新编互动叙事",
  "intro": "闭馆后的旧图书馆，四本童话自己滑下书架。小红帽的篮子里装着没寄出的信，睡美人的纺锤缝着别人的梦，人鱼公主的刀刻着契约的例外，糖果屋的炉火并不烤人。你是今晚唯一的读者——打算替她们改写，还是把故事读完？",
  "prefix": "fai.",
  "version": "1.0.0",
  "spec": {
    "minChapters": 4,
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
      "title": "小红帽的篮子",
      "sub": "没寄出的信 · 森林的规矩"
    },
    {
      "n": 2,
      "kicker": "第二章",
      "title": "睡美人的纺锤",
      "sub": "百年一觉 · 谁想醒来"
    },
    {
      "n": 3,
      "kicker": "第三章",
      "title": "人鱼公主的刀",
      "sub": "名字与潮水 · 契约的例外"
    },
    {
      "n": 4,
      "kicker": "第四章",
      "title": "糖果屋的炉火",
      "sub": "面包房 · 最后的结尾"
    }
  ],
  "vars": {
    "pages": {
      "init": 0,
      "min": 0,
      "max": 3,
      "hidden": false,
      "label": "改写页数"
    },
    "mercy": {
      "init": 0,
      "min": -1,
      "max": 2,
      "hidden": false,
      "label": "仁慈"
    },
    "quill": {
      "init": false,
      "hidden": true,
      "label": "羽毛笔"
    },
    "original": {
      "init": false,
      "hidden": true,
      "label": "原版书页"
    },
    "name": {
      "init": false,
      "hidden": true,
      "label": "真名"
    },
    "candle": {
      "init": false,
      "hidden": true,
      "label": "蜡烛"
    }
  },
  "characters": {
    "li": {
      "name": "苏梨",
      "role": "夜班图书管理员",
      "hair": "#2c2a36",
      "hair2": "#4b4558",
      "skin": "#f1d2bf",
      "skinShade": "#d0a690",
      "cloth": "#3e4b58",
      "cloth2": "#202932",
      "accent": "#e6b45c",
      "eye": "#3d3a44",
      "style": "bob",
      "accessory": "glasses",
      "defaultFace": "calm",
      "seed": 0.1
    },
    "hood": {
      "name": "小红帽",
      "role": "森林里的送信女孩",
      "hair": "#5a3d2e",
      "hair2": "#7a5640",
      "skin": "#f3d4c0",
      "skinShade": "#d3a993",
      "cloth": "#a84a45",
      "cloth2": "#5c2725",
      "accent": "#ffd08a",
      "eye": "#4b352e",
      "style": "long",
      "accessory": "scarf",
      "defaultFace": "calm",
      "seed": 0.3
    },
    "wolf": {
      "name": "狼先生",
      "role": "森林规矩的执行者",
      "hair": "#4a4a4e",
      "hair2": "#6d6d72",
      "skin": "#d9c0aa",
      "skinShade": "#b49a85",
      "cloth": "#3a3c42",
      "cloth2": "#1e2024",
      "accent": "#c9a25e",
      "eye": "#3a342e",
      "style": "messy",
      "accessory": "scarf",
      "defaultFace": "stern",
      "seed": 0.5
    },
    "spin": {
      "name": "纺锤女巫",
      "role": "塔楼上的织梦人",
      "hair": "#3a2a45",
      "hair2": "#5a4468",
      "skin": "#ecd0be",
      "skinShade": "#c8a794",
      "cloth": "#4b3a58",
      "cloth2": "#281e30",
      "accent": "#c8a0e0",
      "eye": "#40344a",
      "style": "long",
      "accessory": "clip",
      "defaultFace": "calm",
      "seed": 0.65
    },
    "mermaid": {
      "name": "人鱼公主",
      "role": "海面上的歌者",
      "hair": "#2b4a55",
      "hair2": "#46707c",
      "skin": "#f0d4c4",
      "skinShade": "#cfa893",
      "cloth": "#2f6670",
      "cloth2": "#183940",
      "accent": "#8fe3d1",
      "eye": "#2f4b52",
      "style": "long",
      "accessory": "pin",
      "defaultFace": "sad",
      "seed": 0.8
    },
    "witch": {
      "name": "糖果屋女巫",
      "role": "森林面包房的主人",
      "hair": "#9a958c",
      "hair2": "#b8b3a9",
      "skin": "#e9cbb4",
      "skinShade": "#c5a08a",
      "cloth": "#5a4638",
      "cloth2": "#30251d",
      "accent": "#e8a05e",
      "eye": "#3f342b",
      "style": "bun",
      "accessory": "glasses",
      "defaultFace": "calm",
      "seed": 0.92
    }
  },
  "theme": {
    "titleScene": "library",
    "titlePortrait": "",
    "titleBgm": "mystery",
    "ui": {
      "accent": "#e6b45c",
      "accent2": "#c8a0e0",
      "ink": "#080710"
    },
    "palette": {
      "top": "#140f1e",
      "bottom": "#251b34"
    }
  },
  "scenes": {
    "library": {
      "type": "room",
      "name": "旧图书馆",
      "bgm": "mystery",
      "palette": {
        "wall": "#242030",
        "top": "#14111c",
        "bottom": "#0a080f",
        "lamp": "#ffcf87"
      }
    },
    "forest_story": {
      "type": "forest",
      "name": "森林书页",
      "bgm": "mystery",
      "palette": {
        "top": "#0e1a18",
        "bottom": "#243a34",
        "window": "#ffb66b"
      }
    },
    "castle": {
      "type": "manor",
      "name": "沉睡城堡",
      "bgm": "mystery",
      "palette": {},
      "tint": "rgba(80,90,160,0.16)"
    },
    "sea_story": {
      "type": "station",
      "name": "人鱼的海",
      "bgm": "sad",
      "palette": {
        "planet": "#3c7fa0",
        "warn": "#8fe3d1"
      }
    },
    "candy_story": {
      "type": "loft",
      "name": "糖果屋",
      "bgm": "tense",
      "palette": {
        "top": "#2a1a1c",
        "bottom": "#3c262a",
        "accent": "#ffbf7a"
      }
    }
  },
  "endings": [
    {
      "id": "rewrite_dawn",
      "title": "重写黎明",
      "rank": "true",
      "subtitle": "真结局 · 四个故事都学会了说不",
      "desc": "你把原版书页、羽毛笔、真名与蜡烛带回了图书馆，没有涂掉任何人的结局，只在空白处写下新的可能。天亮时，四本书的书脊依次亮起，书页里传出小红帽、薇拉、汐与玛尔塔的声音：她们都记得自己是谁。",
      "hint": "集齐羽毛笔、原版书页、真名与蜡烛，并保持仁慈，合上四本童话把原版书页归还图书馆。"
    },
    {
      "id": "original_end",
      "title": "原版结局",
      "rank": "good",
      "subtitle": "好结局 · 故事回到原来的样子",
      "desc": "你把原版书页和羽毛笔放回桌上，没有强行改变任何人的命运。四本童话安静地合上，书页里的角色得以按自己的节奏继续生活——哪怕那仍是原来的结局，至少这一次有人认真读完了。",
      "hint": "拥有原版书页与羽毛笔，选择合上童话归还书页。"
    },
    {
      "id": "storyteller",
      "title": "新的说书人",
      "rank": "good",
      "subtitle": "好结局 · 图书馆有了新的守夜人",
      "desc": "你用羽毛笔和蜡烛点亮了最后一页，把自己的声音留在书里。从此旧图书馆的夜班多了一个会讲故事的图书管理员，每本童话翻页时都会先问一句：「今天想听哪一种结局？」",
      "hint": "拥有羽毛笔与蜡烛（或真名与羽毛笔），选择改写结局或把名字写进书里。"
    },
    {
      "id": "burn_books",
      "title": "焚书",
      "rank": "normal",
      "subtitle": "普通结局 · 炉火吞掉了旧故事",
      "desc": "你点燃蜡烛，烧掉了所有黑暗童话。火焰里传来纸页翻动的声音，旧图书馆安静下来。没有故事再吓人，也没有故事再等人来读——书架上只剩下四本没有字的册子。",
      "hint": "同时拥有蜡烛与原版书页，选择烧掉所有黑暗童话。"
    },
    {
      "id": "ink_sea",
      "title": "墨海",
      "rank": "normal",
      "subtitle": "普通结局 · 写到分不清哪一页是现实",
      "desc": "你不停地改写，却忘了给故事留白。墨水从书页漫出来，淹没了图书馆的地板，也淹没了你的影子。你听见小红帽、睡美人和人鱼在墨海里喊你的名字，却想不起自己是谁。",
      "hint": "改写页数达到 2 并选择留在图书馆，或只有羽毛笔却缺少蜡烛时选择改写。"
    },
    {
      "id": "dark_pages",
      "title": "黑页",
      "rank": "bad",
      "subtitle": "坏结局 · 故事反过来读你",
      "desc": "你点燃蜡烛却没能保住原版，或没有羽毛笔就强行改写。火焰把书页烧成黑色，字迹从纸上爬起来，开始一页页重新描写你的结局。天亮时，图书馆里多了一本没有封皮的新书。",
      "hint": "缺少羽毛笔时选择改写，或只有蜡烛却缺少原版书页时选择烧书。"
    },
    {
      "id": "silent_library",
      "title": "无声图书馆",
      "rank": "bad",
      "subtitle": "坏结局 · 所有故事都不再开口",
      "desc": "你没有留下自己的名字，也没有把真名还给他们。四本书合上后再也没有翻开，借阅卡上的墨迹慢慢褪去，旧图书馆从此只剩下一排排安静的书脊。",
      "hint": "缺少关键道具时合上童话、烧书、写名字或留在图书馆。"
    },
    {
      "id": "lost_child",
      "title": "走失的读者",
      "rank": "bad",
      "subtitle": "坏结局 · 你留在了故事里",
      "desc": "你既没有原版书页，也没有留下真名与羽毛笔。四本书合上时，你被夹在了书页之间，成为下一个在森林岔路口问路的人。图书馆的借阅卡上，多了一行没人认识的名字。",
      "hint": "缺少原版书页与真名时，选择合上童话、写名字或留在图书馆。"
    }
  ],
  "dailyMods": [
    {
      "id": "fairy-quill",
      "label": "羽毛在手：开局持有羽毛笔",
      "desc": "开局即拿到羽毛笔",
      "effects": {
        "quill": true
      }
    },
    {
      "id": "fairy-original",
      "label": "原版书页：开局持有原版书页",
      "desc": "开局即拿到原版书页",
      "effects": {
        "original": true
      }
    },
    {
      "id": "fairy-name",
      "label": "真名在心：开局知晓真名",
      "desc": "开局即知晓角色真名",
      "effects": {
        "name": true
      }
    },
    {
      "id": "fairy-candle",
      "label": "烛火在手：开局持有蜡烛",
      "desc": "开局即拿到蜡烛",
      "effects": {
        "candle": true
      }
    },
    {
      "id": "fairy-mercy",
      "label": "温柔读者：仁慈 +1",
      "desc": "开局仁慈 +1",
      "effects": {
        "mercy": 1
      }
    },
    {
      "id": "fairy-pages",
      "label": "改写之笔：改写页数 +1",
      "desc": "开局已改写一页",
      "effects": {
        "pages": 1
      }
    },
    {
      "id": "fairy-calm",
      "label": "寻常夜晚：无额外修正",
      "desc": "旧图书馆照常闭馆",
      "effects": {}
    }
  ],
  "authorNotes": {
    "title": "黑暗童话集 · 作者手记",
    "intro": "四本被读者改写过很多次的童话，四个不肯按结局走的角色，以及一间只在夜里醒来的旧图书馆。",
    "sections": [
      {
        "title": "创作缘起",
        "body": "想写一套不靠血腥吓人的黑暗童话：真正的黑不是吃掉谁，而是所有人都默认故事只能那样结束。小红帽、睡美人、人鱼和糖果屋女巫，都在问同一个问题：结局能不能换一种写法？"
      },
      {
        "title": "四章结构",
        "body": "每一章是一则完整短篇，也各贡献一件关键道具：小红帽的篮子藏着原版书页，睡美人的纺锤留下真名与蜡烛，人鱼公主的刀刻着契约例外，糖果屋的炉火补完最后一页。四章读完，读者手里正好凑齐改变结局的东西。"
      },
      {
        "title": "分支设计思路",
        "body": "改写页数与仁慈是可见数值，羽毛笔、原版书页、真名与蜡烛是四个隐藏要素。还书、改写、焚书、署名与守夜五条路线互相交叉，决定故事是被保存、被重写，还是被烧成黑页。"
      },
      {
        "title": "实现备注",
        "body": "森林、城堡、海面与糖果屋都由 Canvas 程序化绘制；分支图谱按章节铺开全部节点，已解锁节点可点击回跳；每日挑战由 UTC 日期种子生成开局修正，不使用 Math.random。"
      }
    ]
  },
  "start": "c1_intro",
  "nodes": {
    "c1_intro": {
      "ch": 1,
      "scene": "library",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "闭馆后的旧图书馆安静得能听见纸页呼吸。四本童话从书架滑落，小红帽的篮子先翻开了第一页。",
      "next": "c1_b1"
    },
    "c1_b1": {
      "ch": 1,
      "scene": "library",
      "bgm": "mystery",
      "sp": "苏梨",
      "p": "li",
      "face": "calm",
      "t": "闭馆钟敲过十一下，旧图书馆的灯只剩最后一盏。你整理还书车时，发现四本童话自己从书架上滑了下来，封皮上分别写着：小红帽、睡美人、人鱼、糖果屋。",
      "choices": [
        {
          "t": "拿起桌上那支旧羽毛笔",
          "next": "c1_b1_a",
          "eff": {
            "quill": true
          }
        },
        {
          "t": "翻开最上面那本童话的原版书页",
          "next": "c1_b1_b",
          "eff": {
            "original": true
          }
        }
      ]
    },
    "c1_b1_a": {
      "ch": 1,
      "scene": "library",
      "bgm": "mystery",
      "sp": "苏梨",
      "p": "li",
      "face": "calm",
      "t": "羽毛笔入手很轻，笔尖却已经沾了墨。书页空白处浮出一行小字：「读者，你打算替她们改写，还是把故事读完？」",
      "choices": [
        {
          "t": "把羽毛笔别在耳后",
          "next": "c1_b2",
          "eff": {
            "quill": true
          }
        },
        {
          "t": "先把四本书按顺序排好",
          "next": "c1_b1_as",
          "eff": {
            "pages": 1
          }
        }
      ]
    },
    "c1_b1_as": {
      "ch": 1,
      "scene": "library",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "四本书的次序不是出版顺序，而是按「谁先学会说不」排的。你刚排好，第一本《小红帽》便自己翻开了。",
      "next": "c1_b2"
    },
    "c1_b1_b": {
      "ch": 1,
      "scene": "library",
      "bgm": "mystery",
      "sp": "苏梨",
      "p": "li",
      "face": "calm",
      "t": "原版《小红帽》的插画里，外婆家的窗户正亮着灯。书页边缘有一行铅笔批注：「篮子里的东西，从来不只是面包。」",
      "choices": [
        {
          "t": "把原版书页夹进笔记本",
          "next": "c1_b2",
          "eff": {
            "original": true
          }
        },
        {
          "t": "抬头看向窗外漆黑的森林",
          "next": "c1_b1_bs",
          "eff": {
            "mercy": 1
          }
        }
      ]
    },
    "c1_b1_bs": {
      "ch": 1,
      "scene": "library",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "窗外的树影动了动，像是有人正提着一只篮子从书页里走出来。你听见一个女孩轻声问：「姐姐，你知道去外婆家该走哪条路吗？」",
      "next": "c1_b2"
    },
    "c1_b2": {
      "ch": 1,
      "scene": "forest_story",
      "bgm": "mystery",
      "sp": "小红帽",
      "p": "hood",
      "face": "calm",
      "t": "你落进一片墨绿色的森林。小红帽站在岔路口，篮子里没有面包，而是装着几封没有寄出的信。她说：「狼先生说，外婆已经搬到森林深处了。」",
      "choices": [
        {
          "t": "陪小红帽走大路，先把信送到",
          "next": "c1_b2_a",
          "eff": {
            "mercy": 1
          }
        },
        {
          "t": "记下她篮子里的信与地址",
          "next": "c1_b2_b",
          "eff": {
            "pages": 1
          }
        }
      ]
    },
    "c1_b2_a": {
      "ch": 1,
      "scene": "forest_story",
      "bgm": "mystery",
      "sp": "小红帽",
      "p": "hood",
      "face": "calm",
      "t": "你们沿着大路走。小红帽一边走一边念信上的名字：外婆、猎人、邻居、还有「给未来的自己」。她说外婆总把想说的话写成信，却不敢寄出去。",
      "choices": [
        {
          "t": "告诉她，信可以慢慢寄",
          "next": "c1_b3",
          "eff": {
            "mercy": 1
          }
        },
        {
          "t": "帮她把散开的信重新叠好",
          "next": "c1_b2_as",
          "eff": {
            "mercy": 1
          }
        }
      ]
    },
    "c1_b2_as": {
      "ch": 1,
      "scene": "forest_story",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "小红帽把信抱在怀里，忽然抬头：「那狼先生为什么总在小路上等我？他说他认得每一封信的味道。」",
      "next": "c1_b3"
    },
    "c1_b2_b": {
      "ch": 1,
      "scene": "forest_story",
      "bgm": "mystery",
      "sp": "小红帽",
      "p": "hood",
      "face": "calm",
      "t": "你记下每封信的收件人，发现最后一封没有名字，只写着：「给愿意听完故事的人。」墨迹很新，像刚刚写上去的。",
      "choices": [
        {
          "t": "把这封信单独收好",
          "next": "c1_b3",
          "eff": {
            "original": true
          }
        },
        {
          "t": "问小红帽愿不愿意自己念这封信",
          "next": "c1_b2_bs",
          "eff": {
            "mercy": 1
          }
        }
      ]
    },
    "c1_b2_bs": {
      "ch": 1,
      "scene": "forest_story",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "小红帽摇摇头：「我不认识很多字。外婆说，故事要有人听，才算真的发生过。」",
      "next": "c1_b3"
    },
    "c1_b3": {
      "ch": 1,
      "scene": "forest_story",
      "bgm": "tense",
      "sp": "狼先生",
      "p": "wolf",
      "face": "calm",
      "t": "小路尽头，狼先生披着旧披风坐在树桩上，手里拿着一本破了角的《森林管理条例》。他抬头看你：「新来的读者？这条路上，每个故事都得按规矩走。」",
      "choices": [
        {
          "t": "坐下来和狼先生谈条件",
          "next": "c1_b3_a",
          "eff": {
            "quill": true
          }
        },
        {
          "t": "要求他拿出原版书页核对规矩",
          "next": "c1_b3_b",
          "eff": {
            "original": true
          }
        }
      ]
    },
    "c1_b3_a": {
      "ch": 1,
      "scene": "forest_story",
      "bgm": "tense",
      "sp": "狼先生",
      "p": "wolf",
      "face": "calm",
      "t": "「规矩是谁定的？」你问。狼先生翻到条例最后一页：「上一个读者。他说，小红帽必须遇到狼，外婆必须被吃掉，故事才算完整。」",
      "choices": [
        {
          "t": "问他愿不愿意换一条规矩",
          "next": "c1_b4",
          "eff": {
            "quill": true
          }
        },
        {
          "t": "指着条例上的涂改痕迹",
          "next": "c1_b3_as",
          "eff": {
            "pages": 1
          }
        }
      ]
    },
    "c1_b3_as": {
      "ch": 1,
      "scene": "forest_story",
      "bgm": "tense",
      "sp": "",
      "p": "",
      "t": "狼先生沉默了一会儿，把披风往身上拢了拢：「我其实不喜欢吃外婆。她做的苹果派很好吃。可每次不按规矩走，书页就会把我重写一遍。」",
      "next": "c1_b4"
    },
    "c1_b3_b": {
      "ch": 1,
      "scene": "forest_story",
      "bgm": "tense",
      "sp": "狼先生",
      "p": "wolf",
      "face": "calm",
      "t": "原版书页上写着：「小红帽应走大路，狼先生应从小路先行。」下面有人用黑墨水补了一句：「例外：若读者愿意替她们提篮子。」",
      "choices": [
        {
          "t": "把「例外」那一行指给狼先生看",
          "next": "c1_b4",
          "eff": {
            "original": true
          }
        },
        {
          "t": "把书页折好收进怀里",
          "next": "c1_b3_bs",
          "eff": {
            "original": true
          }
        }
      ]
    },
    "c1_b3_bs": {
      "ch": 1,
      "scene": "forest_story",
      "bgm": "tense",
      "sp": "",
      "p": "",
      "t": "狼先生凑过来看了很久，耳朵慢慢垂下来：「原来还可以这样写。那个读者可没告诉我。」",
      "next": "c1_b4"
    },
    "c1_b4": {
      "ch": 1,
      "scene": "forest_story",
      "bgm": "sad",
      "sp": "小红帽",
      "p": "hood",
      "face": "calm",
      "t": "外婆家的门虚掩着。屋里没有狼，也没有被吃掉的痕迹，只有一张空床和一篮还没织完的毛线。小红帽站在门口，小声说：「外婆是不是已经不在故事里了？」",
      "choices": [
        {
          "t": "蹲下来告诉她，故事可以重写",
          "next": "c1_b4_a",
          "eff": {
            "mercy": 1
          }
        },
        {
          "t": "把改写页翻到最后一页",
          "next": "c1_b4_b",
          "eff": {
            "pages": 1
          }
        }
      ]
    },
    "c1_b4_a": {
      "ch": 1,
      "scene": "forest_story",
      "bgm": "sad",
      "sp": "小红帽",
      "p": "hood",
      "face": "calm",
      "t": "「外婆可能只是搬到别的地方去了。」你轻声说，「但你可以把想说的话写下来，寄给未来的自己。」小红帽用力点头，从篮子里拿出那封没有名字的信。",
      "choices": [
        {
          "t": "陪她把信放进门口的信箱",
          "next": "c2_intro",
          "eff": {
            "mercy": 1
          }
        },
        {
          "t": "把篮子里的信一封封排好",
          "next": "c1_b4_as",
          "eff": {
            "mercy": 1
          }
        }
      ]
    },
    "c1_b4_as": {
      "ch": 1,
      "scene": "forest_story",
      "bgm": "sad",
      "sp": "",
      "p": "",
      "t": "信落进信箱时，屋里传来一声很轻的叹息，像有人终于放下了手里的毛线。窗外，狼先生提着一只苹果派从森林里走过。",
      "next": "c2_intro"
    },
    "c1_b4_b": {
      "ch": 1,
      "scene": "forest_story",
      "bgm": "sad",
      "sp": "小红帽",
      "p": "hood",
      "face": "calm",
      "t": "改写页上原本写着「狼吃外婆」，字迹被水晕开了一半。你在旁边空白处补了一句：「或者，外婆只是去旅行了。」",
      "choices": [
        {
          "t": "把羽毛笔收回耳后",
          "next": "c2_intro",
          "eff": {
            "quill": true
          }
        },
        {
          "t": "在页脚画一只小篮子",
          "next": "c1_b4_bs",
          "eff": {
            "mercy": 1
          }
        }
      ]
    },
    "c1_b4_bs": {
      "ch": 1,
      "scene": "forest_story",
      "bgm": "sad",
      "sp": "",
      "p": "",
      "t": "墨迹干透时，第一本书轻轻合上。森林像一张被翻过去的纸，你回到了图书馆的长桌前。",
      "next": "c2_intro"
    },
    "c2_intro": {
      "ch": 2,
      "scene": "castle",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "第二本书把你带到一座钟停的城堡。塔楼上的纺车慢悠悠地转，像在问每一个读到这一页的人：你想叫醒她吗？",
      "next": "c2_b1"
    },
    "c2_b1": {
      "ch": 2,
      "scene": "castle",
      "bgm": "mystery",
      "sp": "苏梨",
      "p": "li",
      "face": "calm",
      "t": "第二本《睡美人》摊开在桌上。城堡的钟停在午夜十二点，所有蜡烛都烧到一半。你听见塔楼里传来纺车转动的声音，一下一下，不紧不慢。",
      "choices": [
        {
          "t": "读完这一页的原版文字",
          "next": "c2_b1_a",
          "eff": {
            "original": true
          }
        },
        {
          "t": "点亮桌角的旧蜡烛",
          "next": "c2_b1_b",
          "eff": {
            "candle": true
          }
        }
      ]
    },
    "c2_b1_a": {
      "ch": 2,
      "scene": "castle",
      "bgm": "mystery",
      "sp": "苏梨",
      "p": "li",
      "face": "calm",
      "t": "原版写着：公主因纺锤刺伤而沉睡百年，直到王子吻醒她。可是页边有一行小字：「没有人问过公主，她到底想不想醒。」",
      "choices": [
        {
          "t": "把这句话记在心里",
          "next": "c2_b2",
          "eff": {
            "mercy": 1
          }
        },
        {
          "t": "翻到下一页看谁在转动纺锤",
          "next": "c2_b1_as",
          "eff": {
            "original": true
          }
        }
      ]
    },
    "c2_b1_as": {
      "ch": 2,
      "scene": "castle",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "下一页画着塔楼上的纺锤女巫。她站在阴影里，手指缠着线，线头一直连到城堡每个人的梦里。",
      "next": "c2_b2"
    },
    "c2_b1_b": {
      "ch": 2,
      "scene": "castle",
      "bgm": "mystery",
      "sp": "苏梨",
      "p": "li",
      "face": "calm",
      "t": "烛火亮起，城堡的走廊在暖光里显形。墙上挂着许多画像，画中人都闭着眼，神情安静得不像被困，倒像终于可以休息。",
      "choices": [
        {
          "t": "举着蜡烛往塔楼走",
          "next": "c2_b2",
          "eff": {
            "candle": true
          }
        },
        {
          "t": "看清最近一幅画像上的名字",
          "next": "c2_b1_bs",
          "eff": {
            "name": true
          }
        }
      ]
    },
    "c2_b1_bs": {
      "ch": 2,
      "scene": "castle",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "画像角落写着「薇拉」。你把这个名字记在心里，烛火轻轻晃了一下，像有人在暗处点了点头。",
      "next": "c2_b2"
    },
    "c2_b2": {
      "ch": 2,
      "scene": "castle",
      "bgm": "mystery",
      "sp": "纺锤女巫",
      "p": "spin",
      "face": "calm",
      "t": "塔楼顶上，纺锤女巫坐在一圈线团中间。她抬头看你：「你是来叫醒她的，还是来替她续上这一觉的？」纺锤上的线在烛光里泛着银光。",
      "choices": [
        {
          "t": "先听女巫讲完她的诅咒",
          "next": "c2_b2_a",
          "eff": {
            "mercy": 1
          }
        },
        {
          "t": "要求把诅咒的原文拿出来看",
          "next": "c2_b2_b",
          "eff": {
            "original": true
          }
        }
      ]
    },
    "c2_b2_a": {
      "ch": 2,
      "scene": "castle",
      "bgm": "mystery",
      "sp": "纺锤女巫",
      "p": "spin",
      "face": "calm",
      "t": "「我下的不是诅咒。」女巫说，「国王要她一辈子待在城堡里，学礼仪、嫁王子。我只是给了她一张可以随时睡着的床。」",
      "choices": [
        {
          "t": "问她为什么要把整座城堡一起弄睡",
          "next": "c2_b3",
          "eff": {
            "mercy": 1
          }
        },
        {
          "t": "问她那个被刺伤的公主叫什么名字",
          "next": "c2_b2_as",
          "eff": {
            "name": true
          }
        }
      ]
    },
    "c2_b2_as": {
      "ch": 2,
      "scene": "castle",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "「因为她们也累了。」女巫指了指窗外，「你听听，这座城堡里，有谁是真的醒着的？公主睡着以后，厨师终于不用再烤面包，侍女终于不用再擦银器。」",
      "next": "c2_b3"
    },
    "c2_b2_b": {
      "ch": 2,
      "scene": "castle",
      "bgm": "mystery",
      "sp": "纺锤女巫",
      "p": "spin",
      "face": "calm",
      "t": "原版契约写得很简单：纺锤刺破手指，公主沉睡百年，王国一同沉睡。落款处签着国王的名字，公主的那一栏空着。",
      "choices": [
        {
          "t": "问女巫为什么公主那栏没签名",
          "next": "c2_b3",
          "eff": {
            "mercy": 1
          }
        },
        {
          "t": "把契约原文抄下来",
          "next": "c2_b2_bs",
          "eff": {
            "original": true
          }
        }
      ]
    },
    "c2_b2_bs": {
      "ch": 2,
      "scene": "castle",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "女巫笑了笑：「因为那时候她还不会写字。现在她学会了吗？我也不知道。」",
      "next": "c2_b3"
    },
    "c2_b3": {
      "ch": 2,
      "scene": "castle",
      "bgm": "sad",
      "sp": "苏梨",
      "p": "li",
      "face": "calm",
      "t": "你沿着线团走到塔楼尽头，看见沉睡的公主躺在床上。她并没有闭紧双眼，而是半睁着，静静望着天花板，像在听整座城堡的呼吸。",
      "choices": [
        {
          "t": "轻声问她，想不想醒来",
          "next": "c2_b3_a",
          "eff": {
            "mercy": 1
          }
        },
        {
          "t": "翻到改写页，准备替她改结局",
          "next": "c2_b3_b",
          "eff": {
            "pages": 1
          }
        }
      ]
    },
    "c2_b3_a": {
      "ch": 2,
      "scene": "castle",
      "bgm": "sad",
      "sp": "苏梨",
      "p": "li",
      "face": "calm",
      "t": "公主的睫毛动了动。她轻声说：「我不是醒不过来。我只是不知道醒了以后，该去哪里。」她侧过头看你，「你能帮我写一个不用嫁给王子的结局吗？」",
      "choices": [
        {
          "t": "点头答应，告诉她可以写自己的故事",
          "next": "c2_b4",
          "eff": {
            "mercy": 1
          }
        },
        {
          "t": "把羽毛笔递到她枕边",
          "next": "c2_b3_as",
          "eff": {
            "quill": true
          }
        }
      ]
    },
    "c2_b3_as": {
      "ch": 2,
      "scene": "castle",
      "bgm": "sad",
      "sp": "",
      "p": "",
      "t": "公主看着羽毛笔，眼里第一次有了光。她伸手碰了碰笔尖，小声说：「那我先写一句：今天，我想去看看城堡外面。」",
      "next": "c2_b4"
    },
    "c2_b3_b": {
      "ch": 2,
      "scene": "castle",
      "bgm": "sad",
      "sp": "苏梨",
      "p": "li",
      "face": "calm",
      "t": "改写页上有一行已经写好的字：「百年后，王子骑马而来……」你提笔停在半空，忽然觉得这句话不像结局，更像另一道命令。",
      "choices": [
        {
          "t": "把「王子」两个字轻轻划掉",
          "next": "c2_b4",
          "eff": {
            "pages": 1
          }
        },
        {
          "t": "先合上改写页，听公主自己说",
          "next": "c2_b3_bs",
          "eff": {
            "mercy": 1
          }
        }
      ]
    },
    "c2_b3_bs": {
      "ch": 2,
      "scene": "castle",
      "bgm": "sad",
      "sp": "",
      "p": "",
      "t": "公主慢慢坐起来，床头那根纺锤滚落在地。她看着你的眼睛：「谢谢你没有替我写完。」",
      "next": "c2_b4"
    },
    "c2_b4": {
      "ch": 2,
      "scene": "castle",
      "bgm": "calm",
      "sp": "纺锤女巫",
      "p": "spin",
      "face": "smile",
      "t": "城堡的钟开始走动。女巫把纺锤收进袖口，递给你一小截银线：「这是她的梦。带在身上，写故事的时候别写得太满。」",
      "choices": [
        {
          "t": "收下银线，把纺锤原页收好",
          "next": "c2_b4_a",
          "eff": {
            "original": true
          }
        },
        {
          "t": "向女巫借一支她特制的蜡烛",
          "next": "c2_b4_b",
          "eff": {
            "candle": true
          }
        }
      ]
    },
    "c2_b4_a": {
      "ch": 2,
      "scene": "castle",
      "bgm": "calm",
      "sp": "纺锤女巫",
      "p": "spin",
      "face": "smile",
      "t": "银线很细，却怎么也扯不断。你把它卷好，和《睡美人》的原版书页放在一起，书页上「无人问过公主」那行字已经淡了一点。",
      "choices": [
        {
          "t": "把银线系在笔记本上",
          "next": "c3_intro",
          "eff": {
            "original": true
          }
        },
        {
          "t": "对女巫说一声谢谢",
          "next": "c2_b4_as",
          "eff": {
            "mercy": 1
          }
        }
      ]
    },
    "c2_b4_as": {
      "ch": 2,
      "scene": "castle",
      "bgm": "calm",
      "sp": "",
      "p": "",
      "t": "女巫摆摆手：「不用谢。下一个故事里，你还会遇到一个不肯按结局走的人。到时候别忘了，先问问她叫什么。」",
      "next": "c3_intro"
    },
    "c2_b4_b": {
      "ch": 2,
      "scene": "castle",
      "bgm": "calm",
      "sp": "纺锤女巫",
      "p": "spin",
      "face": "smile",
      "t": "女巫从纺车下取出一支没点燃的蜡烛：「这是用噩梦做的，点着能照见故事里藏起来的名字。不过照见以后，你得自己决定要不要叫出来。」",
      "choices": [
        {
          "t": "把蜡烛小心收好",
          "next": "c3_intro",
          "eff": {
            "candle": true
          }
        },
        {
          "t": "问女巫照见名字后会怎样",
          "next": "c2_b4_bs",
          "eff": {
            "name": true
          }
        }
      ]
    },
    "c2_b4_bs": {
      "ch": 2,
      "scene": "castle",
      "bgm": "calm",
      "sp": "",
      "p": "",
      "t": "「名字被念出来，故事就再也回不到原来的写法了。」女巫笑了一下，「不过有些故事，本来就不该回到原来的写法。」",
      "next": "c3_intro"
    },
    "c3_intro": {
      "ch": 3,
      "scene": "sea_story",
      "bgm": "sad",
      "sp": "",
      "p": "",
      "t": "第三本书是一片深蓝的海。人鱼公主坐在礁石上唱歌，脚边放着一把银亮的短刀，刀柄刻着契约的例外。",
      "next": "c3_b1"
    },
    "c3_b1": {
      "ch": 3,
      "scene": "sea_story",
      "bgm": "sad",
      "sp": "苏梨",
      "p": "li",
      "face": "calm",
      "t": "第三本书是一片深蓝色的海。你站在礁石上，听见人鱼公主在浪里唱歌。她的尾鳍缠着海藻，手里握着一把从女巫那里换来的短刀。",
      "choices": [
        {
          "t": "坐在礁石上，安静听她唱完",
          "next": "c3_b1_a",
          "eff": {
            "mercy": 1
          }
        },
        {
          "t": "翻开原版书页核对这场交易",
          "next": "c3_b1_b",
          "eff": {
            "original": true
          }
        }
      ]
    },
    "c3_b1_a": {
      "ch": 3,
      "scene": "sea_story",
      "bgm": "sad",
      "sp": "苏梨",
      "p": "li",
      "face": "calm",
      "t": "歌声停下，人鱼公主浮出水面：「你也是来劝我用刀的吧？女巫说，只要把刀刺进王子的心口，我的尾巴就能回来。」",
      "choices": [
        {
          "t": "告诉她，尾巴不是唯一的答案",
          "next": "c3_b2",
          "eff": {
            "mercy": 1
          }
        },
        {
          "t": "问她唱歌的时候在想什么",
          "next": "c3_b1_as",
          "eff": {
            "mercy": 1
          }
        }
      ]
    },
    "c3_b1_as": {
      "ch": 3,
      "scene": "sea_story",
      "bgm": "sad",
      "sp": "",
      "p": "",
      "t": "「我在想海底的珊瑚，还有姐姐们编的头发。」她低头看着刀，「我其实不想杀谁。我只是不想变成泡沫。」",
      "next": "c3_b2"
    },
    "c3_b1_b": {
      "ch": 3,
      "scene": "sea_story",
      "bgm": "sad",
      "sp": "苏梨",
      "p": "li",
      "face": "calm",
      "t": "原版写着：人鱼公主用声音换双腿，若王子娶别人，她将在日出时化为泡沫；女巫给的刀可以让她回到海里，但必须用王子的血。",
      "choices": [
        {
          "t": "把原版上的条件指给她看",
          "next": "c3_b2",
          "eff": {
            "original": true
          }
        },
        {
          "t": "把刀从她手里轻轻拿开",
          "next": "c3_b1_bs",
          "eff": {
            "mercy": 1
          }
        }
      ]
    },
    "c3_b1_bs": {
      "ch": 3,
      "scene": "sea_story",
      "bgm": "sad",
      "sp": "",
      "p": "",
      "t": "人鱼公主没有反抗，只看着刀尖：「女巫说，这是唯一能让我回家的办法。可我连家在哪里都快忘了。」",
      "next": "c3_b2"
    },
    "c3_b2": {
      "ch": 3,
      "scene": "sea_story",
      "bgm": "mystery",
      "sp": "人鱼公主",
      "p": "mermaid",
      "face": "sad",
      "t": "海浪把一把银亮的短刀推到沙滩上。刀柄刻着女巫的记号，也刻着一行更小的字。人鱼公主站在浅水里，双脚第一次踩在沙上，却疼得发白。",
      "choices": [
        {
          "t": "劝她放下刀，先想想要什么",
          "next": "c3_b2_a",
          "eff": {
            "mercy": 1
          }
        },
        {
          "t": "打开改写页，替她写一个新结局",
          "next": "c3_b2_b",
          "eff": {
            "pages": 1
          }
        }
      ]
    },
    "c3_b2_a": {
      "ch": 3,
      "scene": "sea_story",
      "bgm": "mystery",
      "sp": "人鱼公主",
      "p": "mermaid",
      "face": "sad",
      "t": "「你想要的是王子，还是只是不想消失？」你问。人鱼公主愣住，脚趾在沙里蜷了蜷：「我……我想继续唱歌。就算没有观众，也想唱。」",
      "choices": [
        {
          "t": "告诉她，那就把歌写下来",
          "next": "c3_b3",
          "eff": {
            "quill": true
          }
        },
        {
          "t": "扶她坐到礁石上歇一会儿",
          "next": "c3_b2_as",
          "eff": {
            "mercy": 1
          }
        }
      ]
    },
    "c3_b2_as": {
      "ch": 3,
      "scene": "sea_story",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "人鱼公主接过羽毛笔，在湿透的纸页上写下一行字：「今天，我选择不把刀刺进任何人的心口。」墨迹被海水晕开，却没有消失。",
      "next": "c3_b3"
    },
    "c3_b2_b": {
      "ch": 3,
      "scene": "sea_story",
      "bgm": "mystery",
      "sp": "人鱼公主",
      "p": "mermaid",
      "face": "sad",
      "t": "改写页上原来的结局是「化为泡沫」。你提笔在旁边写下：「她可以回到海里，也可以留在岸上，只要她自己愿意。」",
      "choices": [
        {
          "t": "把写好的新页折好",
          "next": "c3_b3",
          "eff": {
            "pages": 1
          }
        },
        {
          "t": "先问人鱼公主要不要署名",
          "next": "c3_b2_bs",
          "eff": {
            "name": true
          }
        }
      ]
    },
    "c3_b2_bs": {
      "ch": 3,
      "scene": "sea_story",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "「我叫汐。」她说，「这是女巫给我起的名字。她说潮水来了又走，但海不会忘记每一朵浪。」",
      "next": "c3_b3"
    },
    "c3_b3": {
      "ch": 3,
      "scene": "sea_story",
      "bgm": "mystery",
      "sp": "女巫",
      "p": "witch",
      "face": "calm",
      "t": "海边的礁石洞里住着另一位女巫，她正在熬一锅蓝色的药。见你进来，她头也不抬：「来问名字的？还是来讨价还价的？」",
      "choices": [
        {
          "t": "问她人鱼公主的真名是什么",
          "next": "c3_b3_a",
          "eff": {
            "name": true
          }
        },
        {
          "t": "检查短刀上的刻字与契约",
          "next": "c3_b3_b",
          "eff": {
            "original": true
          }
        }
      ]
    },
    "c3_b3_a": {
      "ch": 3,
      "scene": "sea_story",
      "bgm": "mystery",
      "sp": "女巫",
      "p": "witch",
      "face": "calm",
      "t": "女巫放下木勺：「她叫汐。不过那是我给她起的。她自己原来的名字，被海底的风带走了。你要是能叫出来，她就可以不用变成泡沫。」",
      "choices": [
        {
          "t": "把「汐」记进笔记本",
          "next": "c3_b4",
          "eff": {
            "name": true
          }
        },
        {
          "t": "问她为什么肯把名字告诉陌生人",
          "next": "c3_b3_as",
          "eff": {
            "mercy": 1
          }
        }
      ]
    },
    "c3_b3_as": {
      "ch": 3,
      "scene": "sea_story",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "「因为上一个读者只问了怎么交易，没人问过她叫什么。」女巫把药锅盖好，「名字这东西，本来就是用来被人记住的。」",
      "next": "c3_b4"
    },
    "c3_b3_b": {
      "ch": 3,
      "scene": "sea_story",
      "bgm": "mystery",
      "sp": "女巫",
      "p": "witch",
      "face": "calm",
      "t": "刀柄上的刻字写着：「以声换足，以血换尾，契约不可逆。」可最底下还有一行几乎被磨掉的细字：「若有人愿意叫出她的真名，契约可解。」",
      "choices": [
        {
          "t": "把契约上的例外抄下来",
          "next": "c3_b4",
          "eff": {
            "original": true
          }
        },
        {
          "t": "把短刀留在礁石上，不带回海里",
          "next": "c3_b3_bs",
          "eff": {
            "mercy": 1
          }
        }
      ]
    },
    "c3_b3_bs": {
      "ch": 3,
      "scene": "sea_story",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "女巫看了你一眼：「刀留下，契约就少了一半。剩下那一半，得看有没有人记得她的名字。」",
      "next": "c3_b4"
    },
    "c3_b4": {
      "ch": 3,
      "scene": "sea_story",
      "bgm": "dawn",
      "sp": "人鱼公主",
      "p": "mermaid",
      "face": "smile",
      "t": "东方泛起鱼肚白，海面渐渐平静。人鱼公主站在沙滩上，脚踝已经被浪花打湿。远处传来王子的船鸣，可她没有再看那个方向。",
      "choices": [
        {
          "t": "大声叫出她的名字「汐」",
          "next": "c3_b4_a",
          "eff": {
            "name": true,
            "mercy": 1
          }
        },
        {
          "t": "把短刀收进深海，让它不再被找到",
          "next": "c3_b4_b",
          "eff": {
            "candle": true
          }
        }
      ]
    },
    "c3_b4_a": {
      "ch": 3,
      "scene": "sea_story",
      "bgm": "dawn",
      "sp": "人鱼公主",
      "p": "mermaid",
      "face": "smile",
      "t": "「汐——」你的声音越过海浪。她猛地回头，眼里亮起和刚才完全不同的光。她的双腿稳稳站在沙上，尾鳍的影子却仍留在身后。",
      "choices": [
        {
          "t": "再叫一遍，让她记住自己的名字",
          "next": "c4_intro",
          "eff": {
            "name": true
          }
        },
        {
          "t": "朝她挥挥手，笑一下",
          "next": "c3_b4_as",
          "eff": {
            "mercy": 1
          }
        }
      ]
    },
    "c3_b4_as": {
      "ch": 3,
      "scene": "sea_story",
      "bgm": "dawn",
      "sp": "",
      "p": "",
      "t": "「汐。」她跟着念了一遍，声音清亮得像海面上第一道晨光。「原来我叫汐。谢谢你，姐姐。」",
      "next": "c4_intro"
    },
    "c3_b4_b": {
      "ch": 3,
      "scene": "sea_story",
      "bgm": "dawn",
      "sp": "人鱼公主",
      "p": "mermaid",
      "face": "smile",
      "t": "短刀沉入深海，海面冒起一串气泡。人鱼公主低头看着自己的手，又抬头朝你笑：「没有刀，我也能自己选。」",
      "choices": [
        {
          "t": "把原版书页折好，准备回到图书馆",
          "next": "c4_intro",
          "eff": {
            "original": true
          }
        },
        {
          "t": "最后看一眼海面上的晨光",
          "next": "c3_b4_bs",
          "eff": {
            "candle": true
          }
        }
      ]
    },
    "c3_b4_bs": {
      "ch": 3,
      "scene": "sea_story",
      "bgm": "dawn",
      "sp": "",
      "p": "",
      "t": "晨光铺满海面，第三本书轻轻合上。你听见潮水退去后，沙滩上留下一行字：「汐，今天也很好。」",
      "next": "c4_intro"
    },
    "c4_intro": {
      "ch": 4,
      "scene": "candy_story",
      "bgm": "tense",
      "sp": "",
      "p": "",
      "t": "最后一本书沾着糖霜。糖果屋的炉火很暖，窗台上放着半块姜饼，门后传来一个苍老而疲惫的声音。",
      "next": "c4_b1"
    },
    "c4_b1": {
      "ch": 4,
      "scene": "candy_story",
      "bgm": "mystery",
      "sp": "苏梨",
      "p": "li",
      "face": "calm",
      "t": "最后一本书的封面沾着糖霜。你推开书页里的木门，眼前是一座用姜饼和糖砖搭成的小屋，窗户里透出炉火的暖光，烟囱冒着甜腻的烟。",
      "choices": [
        {
          "t": "点亮蜡烛，看清糖果屋的构造",
          "next": "c4_b1_a",
          "eff": {
            "candle": true
          }
        },
        {
          "t": "先在门口翻找原版书页",
          "next": "c4_b1_b",
          "eff": {
            "original": true
          }
        }
      ]
    },
    "c4_b1_a": {
      "ch": 4,
      "scene": "candy_story",
      "bgm": "mystery",
      "sp": "苏梨",
      "p": "li",
      "face": "calm",
      "t": "烛光下，糖果屋的墙壁上写满了名字：汉塞尔、格蕾特、还有前面几个没来得及逃出去的孩子。每个名字后面都画着一个小勾。",
      "choices": [
        {
          "t": "把墙上的名字一一记下",
          "next": "c4_b2",
          "eff": {
            "name": true
          }
        },
        {
          "t": "举着蜡烛绕屋子走一圈",
          "next": "c4_b1_as",
          "eff": {
            "candle": true
          }
        }
      ]
    },
    "c4_b1_as": {
      "ch": 4,
      "scene": "candy_story",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "屋后有一扇小窗，窗台上放着半块没吃完的姜饼。蜡泪滴在窗沿，照出一行被糖霜盖住的字：「炉火不是用来烤人的。」",
      "next": "c4_b2"
    },
    "c4_b1_b": {
      "ch": 4,
      "scene": "candy_story",
      "bgm": "mystery",
      "sp": "苏梨",
      "p": "li",
      "face": "calm",
      "t": "原版书页写着：女巫用糖果屋引诱孩子，把他们关进笼子，准备塞进烤箱。页脚却有人补了一句：「可如果孩子先学会了说不呢？」",
      "choices": [
        {
          "t": "把原版书页收进怀里",
          "next": "c4_b2",
          "eff": {
            "original": true
          }
        },
        {
          "t": "把门口散落的糖砖搬开",
          "next": "c4_b1_bs",
          "eff": {
            "mercy": 1
          }
        }
      ]
    },
    "c4_b1_bs": {
      "ch": 4,
      "scene": "candy_story",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "糖砖下面压着一把小小的铜钥匙，钥匙柄上刻着一只姜饼人。你刚拿起钥匙，屋里传来一个苍老的声音：「谁在外面？」",
      "next": "c4_b2"
    },
    "c4_b2": {
      "ch": 4,
      "scene": "candy_story",
      "bgm": "sad",
      "sp": "糖果屋女巫",
      "p": "witch",
      "face": "calm",
      "t": "屋里坐着一位白发女巫，正往炉子里添柴。两个瘦小的孩子缩在角落，手里攥着半块面包。女巫看见你，叹了口气：「又来一个要替他们出头的。」",
      "choices": [
        {
          "t": "先蹲下检查两个孩子有没有受伤",
          "next": "c4_b2_a",
          "eff": {
            "mercy": 1
          }
        },
        {
          "t": "问女巫为什么要把孩子关起来",
          "next": "c4_b2_b",
          "eff": {
            "original": true
          }
        }
      ]
    },
    "c4_b2_a": {
      "ch": 4,
      "scene": "candy_story",
      "bgm": "sad",
      "sp": "糖果屋女巫",
      "p": "witch",
      "face": "calm",
      "t": "男孩的手臂擦破了皮，女孩紧紧抱着半块面包。你把面包掰成两半，他们才慢慢松开手。女巫看着这一幕，往炉子里又添了一根柴。",
      "choices": [
        {
          "t": "轻声告诉孩子，炉火不烤人",
          "next": "c4_b3",
          "eff": {
            "mercy": 1
          }
        },
        {
          "t": "把铜钥匙放进男孩手心",
          "next": "c4_b2_as",
          "eff": {
            "mercy": 1
          }
        }
      ]
    },
    "c4_b2_as": {
      "ch": 4,
      "scene": "candy_story",
      "bgm": "sad",
      "sp": "",
      "p": "",
      "t": "「爸爸妈妈说，只要顺着糖纸走，就能找到回家的路。」男孩小声说，「可我们走了很久，只找到这里。」",
      "next": "c4_b3"
    },
    "c4_b2_b": {
      "ch": 4,
      "scene": "candy_story",
      "bgm": "sad",
      "sp": "糖果屋女巫",
      "p": "witch",
      "face": "calm",
      "t": "女巫慢慢搅着锅里的糖浆：「我本来只想吓唬他们，让他们别再往森林深处跑。可故事一旦有人读，就会按读到的样子长出来。」",
      "choices": [
        {
          "t": "问她是否也被故事困住了",
          "next": "c4_b3",
          "eff": {
            "mercy": 1
          }
        },
        {
          "t": "把原版书页上的字念给她听",
          "next": "c4_b2_bs",
          "eff": {
            "original": true
          }
        }
      ]
    },
    "c4_b2_bs": {
      "ch": 4,
      "scene": "candy_story",
      "bgm": "sad",
      "sp": "",
      "p": "",
      "t": "「读的人多了，我就成了他们心里的坏女巫。」女巫苦笑，「其实我只是不想再看见孩子在森林里迷路。」",
      "next": "c4_b3"
    },
    "c4_b3": {
      "ch": 4,
      "scene": "candy_story",
      "bgm": "mystery",
      "sp": "糖果屋女巫",
      "p": "witch",
      "face": "sad",
      "t": "炉火忽然旺了起来，烤箱门自己打开，里面没有火，只有一本被烤得发烫的旧书。女巫把书抽出来，封皮上写着她的名字，却被糖浆糊住了。",
      "choices": [
        {
          "t": "问女巫她真正的名字",
          "next": "c4_b3_a",
          "eff": {
            "name": true
          }
        },
        {
          "t": "把旧书翻到最后一页",
          "next": "c4_b3_b",
          "eff": {
            "original": true,
            "quill": true
          }
        }
      ]
    },
    "c4_b3_a": {
      "ch": 4,
      "scene": "candy_story",
      "bgm": "mystery",
      "sp": "糖果屋女巫",
      "p": "witch",
      "face": "sad",
      "t": "女巫愣了很久：「很久没人问这个了。我叫玛尔塔。以前是个烤面包的，后来森林里的孩子总迷路，我就在这儿搭了间屋子，给他们留块热面包。」",
      "choices": [
        {
          "t": "叫一声「玛尔塔」，把名字还给她",
          "next": "c4_b4",
          "eff": {
            "name": true
          }
        },
        {
          "t": "把炉火拨小一点，让她慢慢说",
          "next": "c4_b3_as",
          "eff": {
            "mercy": 1
          }
        }
      ]
    },
    "c4_b3_as": {
      "ch": 4,
      "scene": "candy_story",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "听到自己的名字，女巫眼里的疲惫散了一些。她把旧书合上，封皮的糖霜簌簌落下，露出「玛尔塔的面包房」几个字。",
      "next": "c4_b4"
    },
    "c4_b3_b": {
      "ch": 4,
      "scene": "candy_story",
      "bgm": "mystery",
      "sp": "糖果屋女巫",
      "p": "witch",
      "face": "sad",
      "t": "旧书最后一页没有结局，只有一行空白。女巫把羽毛笔推到你面前：「这本故事缺个结尾。你来写，还是让两个孩子自己写？」",
      "choices": [
        {
          "t": "把羽毛笔递给胆大的女孩",
          "next": "c4_b4",
          "eff": {
            "mercy": 1
          }
        },
        {
          "t": "在空白处写下「面包房今日营业」",
          "next": "c4_b3_bs",
          "eff": {
            "pages": 1
          }
        }
      ]
    },
    "c4_b3_bs": {
      "ch": 4,
      "scene": "candy_story",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "女孩接过笔，歪歪扭扭写下：「我们吃饱了，然后回家。」糖霜落在字上，竟像撒了一层糖粉。",
      "next": "c4_b4"
    },
    "c4_b4": {
      "ch": 4,
      "scene": "library",
      "bgm": "dawn",
      "sp": "苏梨",
      "p": "li",
      "face": "calm",
      "t": "四本书都合上了，图书馆的窗外泛起微光。桌上摆着羽毛笔、原版书页、半截蜡烛和几页被改写的纸。书架深处，似乎还有什么在轻声翻页。",
      "choices": [
        {
          "t": "把羽毛笔收进笔筒，整理四本书",
          "next": "c4_b4_a",
          "eff": {
            "quill": true
          }
        },
        {
          "t": "在借阅卡上写下自己的名字",
          "next": "c4_b4_b",
          "eff": {
            "name": true
          }
        }
      ]
    },
    "c4_b4_a": {
      "ch": 4,
      "scene": "library",
      "bgm": "dawn",
      "sp": "苏梨",
      "p": "li",
      "face": "calm",
      "t": "你把四本书按原来的顺序放回书架。每放回一本，书脊就亮一下，像在向你道别，又像在等你下次再来。",
      "choices": [
        {
          "t": "最后检查一遍原版书页",
          "next": "c4_final",
          "eff": {
            "original": true
          }
        },
        {
          "t": "把改写页夹回对应的书里",
          "next": "c4_b4_as",
          "eff": {
            "pages": 1
          }
        }
      ]
    },
    "c4_b4_as": {
      "ch": 4,
      "scene": "library",
      "bgm": "dawn",
      "sp": "",
      "p": "",
      "t": "改写页上的字迹安静地躺在书页间。你忽然觉得，故事并没有被改坏，它只是多了几种活法。",
      "next": "c4_final"
    },
    "c4_b4_b": {
      "ch": 4,
      "scene": "library",
      "bgm": "dawn",
      "sp": "苏梨",
      "p": "li",
      "face": "calm",
      "t": "借阅卡上已经有了很多名字，最新的一个空行正等着你。你提笔写下「苏梨」，墨迹落在纸上，像在图书馆的夜里点了一盏小灯。",
      "choices": [
        {
          "t": "在旁边添上今天的日期",
          "next": "c4_final",
          "eff": {
            "pages": 1
          }
        },
        {
          "t": "合上借阅卡，看向窗外",
          "next": "c4_b4_bs",
          "eff": {
            "mercy": 1
          }
        }
      ]
    },
    "c4_b4_bs": {
      "ch": 4,
      "scene": "library",
      "bgm": "dawn",
      "sp": "",
      "p": "",
      "t": "窗外天色微明，街道上传来第一班公交的声音。图书馆里很安静，四本书在书架上安静地呼吸。",
      "next": "c4_final"
    },
    "c4_final": {
      "ch": 4,
      "scene": "library",
      "bgm": "dawn",
      "sp": "苏梨",
      "p": "li",
      "face": "calm",
      "t": "天快亮了，四本童话整整齐齐摆在长桌上。羽毛笔、原版书页、半截蜡烛和写满字的改写页都在手边。你作为今晚唯一的读者，要替这些故事做一个最后的决定。",
      "choices": [
        {
          "t": "合上四本童话，把原版书页还给图书馆",
          "next": "c4_route_return"
        },
        {
          "t": "用羽毛笔改写最后一个结局",
          "next": "c4_route_rewrite"
        },
        {
          "t": "点燃蜡烛，烧掉所有黑暗童话",
          "next": "c4_route_burn"
        },
        {
          "t": "把自己的名字写进书里",
          "next": "c4_route_name"
        },
        {
          "t": "留在图书馆，成为新的守书人",
          "next": "c4_route_stay"
        }
      ]
    },
    "c4_route_return": {
      "ch": 4,
      "scene": "library",
      "bgm": "dawn",
      "sp": "",
      "p": "",
      "t": "【合书归还】你把四本童话一本本合上，准备放回书架。",
      "branch": [
        {
          "if": {
            "original": true,
            "quill": true,
            "name": true,
            "candle": true,
            "mercy": {
              "gte": 1
            }
          },
          "next": "end_rewrite_dawn"
        },
        {
          "if": {
            "original": true,
            "quill": true
          },
          "next": "end_original_end"
        },
        {
          "if": {
            "original": true
          },
          "next": "end_silent_library"
        }
      ],
      "else": "end_lost_child"
    },
    "c4_route_rewrite": {
      "ch": 4,
      "scene": "library",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "【提笔改写】你拔开羽毛笔帽，在最后一页空白处停下笔尖。",
      "branch": [
        {
          "if": {
            "quill": true,
            "candle": true
          },
          "next": "end_storyteller"
        },
        {
          "if": {
            "quill": true
          },
          "next": "end_ink_sea"
        }
      ],
      "else": "end_dark_pages"
    },
    "c4_route_burn": {
      "ch": 4,
      "scene": "library",
      "bgm": "danger",
      "sp": "",
      "p": "",
      "t": "【点火焚书】你划亮火柴，把火苗凑近书页边角。",
      "branch": [
        {
          "if": {
            "candle": true,
            "original": true
          },
          "next": "end_burn_books"
        },
        {
          "if": {
            "candle": true
          },
          "next": "end_dark_pages"
        }
      ],
      "else": "end_silent_library"
    },
    "c4_route_name": {
      "ch": 4,
      "scene": "library",
      "bgm": "mystery",
      "sp": "",
      "p": "",
      "t": "【写下名字】你拿起借阅卡，在第一行写下自己的真名。",
      "branch": [
        {
          "if": {
            "name": true,
            "quill": true
          },
          "next": "end_storyteller"
        },
        {
          "if": {
            "name": true
          },
          "next": "end_silent_library"
        }
      ],
      "else": "end_lost_child"
    },
    "c4_route_stay": {
      "ch": 4,
      "scene": "library",
      "bgm": "sad",
      "sp": "",
      "p": "",
      "t": "【留守图书馆】你把椅子挪回长桌旁，替四本书压好书签。",
      "branch": [
        {
          "if": {
            "pages": {
              "gte": 2
            }
          },
          "next": "end_ink_sea"
        },
        {
          "if": {
            "mercy": {
              "gte": 1
            }
          },
          "next": "end_silent_library"
        }
      ],
      "else": "end_lost_child"
    },
    "end_rewrite_dawn": {
      "ch": 4,
      "scene": "library",
      "bgm": "dawn",
      "sp": "",
      "p": "li",
      "face": "smile",
      "ending": "rewrite_dawn",
      "t": "你没有抹掉任何人的原版，只在空白处添上新的可能。四本书依次亮起，小红帽在森林里把信投进信箱，薇拉推开城堡的门，汐在晨光里叫出自己的名字，玛尔塔的面包房重新挂上招牌。天亮时，旧图书馆的借阅卡上多了一行字：「苏梨，读完，并记得。」"
    },
    "end_original_end": {
      "ch": 4,
      "scene": "library",
      "bgm": "dawn",
      "sp": "",
      "p": "li",
      "face": "calm",
      "ending": "original_end",
      "t": "你把原版书页与羽毛笔放回桌上，没有替任何人改写命运。四本童话安静地合上，书脊上的微光暖了很久。故事仍是原来的样子，可这一次，有人认真读完了每一页，也记住了每个角色的名字。"
    },
    "end_storyteller": {
      "ch": 4,
      "scene": "library",
      "bgm": "hope",
      "sp": "",
      "p": "li",
      "face": "smile",
      "ending": "storyteller",
      "t": "你提笔在最后一页写下自己的声音，烛火把字迹照得发亮。从此旧图书馆的夜班多了一位爱讲故事的图书管理员，每本童话翻页时都会先问一句：「今天想听哪一种结局？」而柜台上总放着一支羽毛笔，等人来接。"
    },
    "end_burn_books": {
      "ch": 4,
      "scene": "library",
      "bgm": "danger",
      "sp": "",
      "p": "",
      "ending": "burn_books",
      "t": "烛火落在书页上，四本童话一本本卷起边角。火焰里传来纸页翻动和轻声叹息，最后只剩四本没有字的册子。图书馆安静下来，没有故事再吓人，也没有故事再等谁来读。"
    },
    "end_ink_sea": {
      "ch": 4,
      "scene": "library",
      "bgm": "mystery",
      "sp": "",
      "p": "li",
      "face": "sad",
      "ending": "ink_sea",
      "t": "你写得太多了。墨水从书页间漫出来，漫过桌沿、地板和脚踝，最后淹没了整间图书馆。小红帽、薇拉、汐和玛尔塔的声音在墨海里喊你的名字，可你低头时，已经不记得自己是谁。"
    },
    "end_dark_pages": {
      "ch": 4,
      "scene": "library",
      "bgm": "danger",
      "sp": "",
      "p": "",
      "ending": "dark_pages",
      "t": "没有羽毛笔的改写，或者没有原版的火焰，让书页彻底烧成了黑色。字迹从纸面上爬起来，一页页重新描写你的样子。天亮时，图书馆里多了一本没有封皮的新书，第一页写着：「读者，苏梨。」"
    },
    "end_silent_library": {
      "ch": 4,
      "scene": "library",
      "bgm": "sad",
      "sp": "",
      "p": "",
      "ending": "silent_library",
      "t": "你把书放回书架，没有留下名字，也没有说出谁的真名。四本书合上后再也没有翻开，借阅卡上的墨迹慢慢褪去。旧图书馆从此只剩下一排排安静的书脊，和一张空着的夜班椅。"
    },
    "end_lost_child": {
      "ch": 4,
      "scene": "forest_story",
      "bgm": "sad",
      "sp": "",
      "p": "li",
      "face": "sad",
      "ending": "lost_child",
      "t": "你既没有带回原版书页，也没有留下自己的名字。四本书合上的瞬间，你被夹进了书页之间，成了下一个在森林岔路口问路的人。借阅卡上多了一行没人认识的名字，而图书馆的灯还亮着。"
    }
  }
};
