// Exactly 24 authored official boards. Solutions below are evidence, never substituted for solver verification.
import { cloneLevel } from './core.js';
export const OFFICIAL_LEVELS = [
  {
    "v": 1,
    "id": "pentapatch-01",
    "name": "一针起锦",
    "hint": "认准轮廓，旋转锦片后嵌入五格纹样。",
    "rows": 1,
    "cols": 5,
    "mask": [
      "#####"
    ],
    "pieces": [
      "I"
    ],
    "unique": true,
    "maxNodes": 500000,
    "parTime": 45,
    "solution": [
      {
        "piece": "I",
        "orientation": 0,
        "x": 0,
        "y": 0
      }
    ]
  },
  {
    "v": 1,
    "id": "pentapatch-02",
    "name": "长绫初展",
    "hint": "认准轮廓，旋转锦片后嵌入五格纹样。",
    "rows": 4,
    "cols": 2,
    "mask": [
      "#.",
      "#.",
      "#.",
      "##"
    ],
    "pieces": [
      "L"
    ],
    "unique": true,
    "maxNodes": 500000,
    "parTime": 45,
    "solution": [
      {
        "piece": "L",
        "orientation": 0,
        "x": 0,
        "y": 0
      }
    ]
  },
  {
    "v": 1,
    "id": "pentapatch-03",
    "name": "青笠小雨",
    "hint": "认准轮廓，旋转锦片后嵌入五格纹样。",
    "rows": 3,
    "cols": 3,
    "mask": [
      "###",
      ".#.",
      ".#."
    ],
    "pieces": [
      "T"
    ],
    "unique": true,
    "maxNodes": 500000,
    "parTime": 45,
    "solution": [
      {
        "piece": "T",
        "orientation": 0,
        "x": 0,
        "y": 0
      }
    ]
  },
  {
    "v": 1,
    "id": "pentapatch-04",
    "name": "同心花窗",
    "hint": "认准轮廓，旋转锦片后嵌入五格纹样。",
    "rows": 3,
    "cols": 3,
    "mask": [
      ".#.",
      "###",
      ".#."
    ],
    "pieces": [
      "X"
    ],
    "unique": true,
    "maxNodes": 500000,
    "parTime": 45,
    "solution": [
      {
        "piece": "X",
        "orientation": 0,
        "x": 0,
        "y": 0
      }
    ]
  },
  {
    "v": 1,
    "id": "pentapatch-05",
    "name": "双片相逢",
    "hint": "先找只能容纳某一片的凹角，再逐片合缝。",
    "rows": 3,
    "cols": 6,
    "mask": [
      "######",
      "###...",
      ".#...."
    ],
    "pieces": [
      "F",
      "I"
    ],
    "unique": true,
    "maxNodes": 500000,
    "parTime": 80,
    "solution": [
      {
        "piece": "F",
        "orientation": 3,
        "x": 0,
        "y": 0
      },
      {
        "piece": "I",
        "orientation": 0,
        "x": 1,
        "y": 0
      }
    ]
  },
  {
    "v": 1,
    "id": "pentapatch-06",
    "name": "珊瑚双扣",
    "hint": "先找只能容纳某一片的凹角，再逐片合缝。",
    "rows": 5,
    "cols": 4,
    "mask": [
      "...#",
      "..##",
      ".##.",
      "###.",
      ".##."
    ],
    "pieces": [
      "F",
      "N"
    ],
    "unique": true,
    "maxNodes": 500000,
    "parTime": 80,
    "solution": [
      {
        "piece": "F",
        "orientation": 6,
        "x": 0,
        "y": 2
      },
      {
        "piece": "N",
        "orientation": 1,
        "x": 2,
        "y": 0
      }
    ]
  },
  {
    "v": 1,
    "id": "pentapatch-07",
    "name": "并蒂新样",
    "hint": "先找只能容纳某一片的凹角，再逐片合缝。",
    "rows": 4,
    "cols": 3,
    "mask": [
      "###",
      "##.",
      "###",
      "#.#"
    ],
    "pieces": [
      "P",
      "U"
    ],
    "unique": true,
    "maxNodes": 500000,
    "parTime": 80,
    "solution": [
      {
        "piece": "P",
        "orientation": 7,
        "x": 0,
        "y": 0
      },
      {
        "piece": "U",
        "orientation": 2,
        "x": 0,
        "y": 2
      }
    ]
  },
  {
    "v": 1,
    "id": "pentapatch-08",
    "name": "玉尺成双",
    "hint": "先找只能容纳某一片的凹角，再逐片合缝。",
    "rows": 5,
    "cols": 5,
    "mask": [
      "#....",
      "##...",
      ".#..#",
      ".####",
      "...#."
    ],
    "pieces": [
      "F",
      "N"
    ],
    "unique": true,
    "maxNodes": 500000,
    "parTime": 80,
    "solution": [
      {
        "piece": "F",
        "orientation": 5,
        "x": 2,
        "y": 2
      },
      {
        "piece": "N",
        "orientation": 7,
        "x": 0,
        "y": 0
      }
    ]
  },
  {
    "v": 1,
    "id": "pentapatch-09",
    "name": "织云两色",
    "hint": "先找只能容纳某一片的凹角，再逐片合缝。",
    "rows": 5,
    "cols": 3,
    "mask": [
      ".#.",
      "###",
      "##.",
      "##.",
      "##."
    ],
    "pieces": [
      "P",
      "X"
    ],
    "unique": true,
    "maxNodes": 500000,
    "parTime": 80,
    "solution": [
      {
        "piece": "P",
        "orientation": 6,
        "x": 0,
        "y": 2
      },
      {
        "piece": "X",
        "orientation": 0,
        "x": 0,
        "y": 0
      }
    ]
  },
  {
    "v": 1,
    "id": "pentapatch-10",
    "name": "相邻成趣",
    "hint": "先找只能容纳某一片的凹角，再逐片合缝。",
    "rows": 5,
    "cols": 5,
    "mask": [
      "...#.",
      "...#.",
      "#.###",
      "###..",
      "..#.."
    ],
    "pieces": [
      "T",
      "Z"
    ],
    "unique": true,
    "maxNodes": 500000,
    "parTime": 80,
    "solution": [
      {
        "piece": "T",
        "orientation": 2,
        "x": 2,
        "y": 0
      },
      {
        "piece": "Z",
        "orientation": 3,
        "x": 0,
        "y": 2
      }
    ]
  },
  {
    "v": 1,
    "id": "pentapatch-11",
    "name": "三瓣春信",
    "hint": "先找只能容纳某一片的凹角，再逐片合缝。",
    "rows": 6,
    "cols": 5,
    "mask": [
      "..#..",
      "###.#",
      ".##.#",
      "..#.#",
      "..###",
      "..#.#"
    ],
    "pieces": [
      "F",
      "I",
      "Y"
    ],
    "unique": true,
    "maxNodes": 500000,
    "parTime": 105,
    "solution": [
      {
        "piece": "F",
        "orientation": 5,
        "x": 0,
        "y": 0
      },
      {
        "piece": "I",
        "orientation": 1,
        "x": 4,
        "y": 1
      },
      {
        "piece": "Y",
        "orientation": 2,
        "x": 2,
        "y": 2
      }
    ]
  },
  {
    "v": 1,
    "id": "pentapatch-12",
    "name": "回廊三折",
    "hint": "先找只能容纳某一片的凹角，再逐片合缝。",
    "rows": 5,
    "cols": 6,
    "mask": [
      "..##..",
      "..#...",
      "#.####",
      "###.##",
      "..#.#."
    ],
    "pieces": [
      "P",
      "U",
      "Z"
    ],
    "unique": true,
    "maxNodes": 500000,
    "parTime": 105,
    "solution": [
      {
        "piece": "P",
        "orientation": 0,
        "x": 4,
        "y": 2
      },
      {
        "piece": "U",
        "orientation": 1,
        "x": 2,
        "y": 0
      },
      {
        "piece": "Z",
        "orientation": 3,
        "x": 0,
        "y": 2
      }
    ]
  },
  {
    "v": 1,
    "id": "pentapatch-13",
    "name": "花窗三角",
    "hint": "先找只能容纳某一片的凹角，再逐片合缝。",
    "rows": 5,
    "cols": 5,
    "mask": [
      "..###",
      "..#.#",
      "..##.",
      "####.",
      "#.###"
    ],
    "pieces": [
      "T",
      "U",
      "Z"
    ],
    "unique": true,
    "maxNodes": 500000,
    "parTime": 105,
    "solution": [
      {
        "piece": "T",
        "orientation": 2,
        "x": 2,
        "y": 2
      },
      {
        "piece": "U",
        "orientation": 2,
        "x": 2,
        "y": 0
      },
      {
        "piece": "Z",
        "orientation": 1,
        "x": 0,
        "y": 2
      }
    ]
  },
  {
    "v": 1,
    "id": "pentapatch-14",
    "name": "锦瑟三音",
    "hint": "先找只能容纳某一片的凹角，再逐片合缝。",
    "rows": 5,
    "cols": 6,
    "mask": [
      ".#####",
      "....#.",
      "#..##.",
      "#####.",
      "#....."
    ],
    "pieces": [
      "I",
      "P",
      "T"
    ],
    "unique": true,
    "maxNodes": 500000,
    "parTime": 105,
    "solution": [
      {
        "piece": "I",
        "orientation": 0,
        "x": 1,
        "y": 0
      },
      {
        "piece": "P",
        "orientation": 2,
        "x": 3,
        "y": 1
      },
      {
        "piece": "T",
        "orientation": 3,
        "x": 0,
        "y": 2
      }
    ]
  },
  {
    "v": 1,
    "id": "pentapatch-15",
    "name": "三色绣墩",
    "hint": "先找只能容纳某一片的凹角，再逐片合缝。",
    "rows": 6,
    "cols": 7,
    "mask": [
      ".#.....",
      "##.....",
      "###....",
      "..#....",
      "..####.",
      "...####"
    ],
    "pieces": [
      "P",
      "V",
      "Y"
    ],
    "unique": true,
    "maxNodes": 500000,
    "parTime": 105,
    "solution": [
      {
        "piece": "P",
        "orientation": 2,
        "x": 0,
        "y": 0
      },
      {
        "piece": "V",
        "orientation": 0,
        "x": 2,
        "y": 2
      },
      {
        "piece": "Y",
        "orientation": 1,
        "x": 3,
        "y": 4
      }
    ]
  },
  {
    "v": 1,
    "id": "pentapatch-16",
    "name": "四合如意",
    "hint": "窄角与边缘是线索；卡住时撤销上一片。",
    "rows": 4,
    "cols": 8,
    "mask": [
      "#.##.#..",
      "######..",
      "#.######",
      "##...#.."
    ],
    "pieces": [
      "F",
      "L",
      "U",
      "Y"
    ],
    "unique": true,
    "maxNodes": 500000,
    "parTime": 130,
    "solution": [
      {
        "piece": "F",
        "orientation": 6,
        "x": 1,
        "y": 0
      },
      {
        "piece": "L",
        "orientation": 0,
        "x": 0,
        "y": 0
      },
      {
        "piece": "U",
        "orientation": 0,
        "x": 3,
        "y": 0
      },
      {
        "piece": "Y",
        "orientation": 3,
        "x": 4,
        "y": 2
      }
    ]
  },
  {
    "v": 1,
    "id": "pentapatch-17",
    "name": "四季拼花",
    "hint": "窄角与边缘是线索；卡住时撤销上一片。",
    "rows": 7,
    "cols": 7,
    "mask": [
      ".####..",
      "..#.##.",
      "..###..",
      "###.#..",
      "#...###",
      "......#",
      "......#"
    ],
    "pieces": [
      "F",
      "V",
      "Y",
      "Z"
    ],
    "unique": true,
    "maxNodes": 500000,
    "parTime": 130,
    "solution": [
      {
        "piece": "F",
        "orientation": 0,
        "x": 3,
        "y": 1
      },
      {
        "piece": "V",
        "orientation": 2,
        "x": 4,
        "y": 4
      },
      {
        "piece": "Y",
        "orientation": 3,
        "x": 1,
        "y": 0
      },
      {
        "piece": "Z",
        "orientation": 1,
        "x": 0,
        "y": 2
      }
    ]
  },
  {
    "v": 1,
    "id": "pentapatch-18",
    "name": "竹影四重",
    "hint": "窄角与边缘是线索；卡住时撤销上一片。",
    "rows": 8,
    "cols": 6,
    "mask": [
      ".....#",
      ".....#",
      ".....#",
      ".#...#",
      ".###.#",
      "..##.#",
      "..####",
      "###..#"
    ],
    "pieces": [
      "I",
      "T",
      "V",
      "Z"
    ],
    "unique": true,
    "maxNodes": 500000,
    "parTime": 130,
    "solution": [
      {
        "piece": "I",
        "orientation": 1,
        "x": 5,
        "y": 0
      },
      {
        "piece": "T",
        "orientation": 1,
        "x": 3,
        "y": 5
      },
      {
        "piece": "V",
        "orientation": 3,
        "x": 0,
        "y": 5
      },
      {
        "piece": "Z",
        "orientation": 3,
        "x": 1,
        "y": 3
      }
    ]
  },
  {
    "v": 1,
    "id": "pentapatch-19",
    "name": "四方团纹",
    "hint": "窄角与边缘是线索；卡住时撤销上一片。",
    "rows": 6,
    "cols": 6,
    "mask": [
      "#..##.",
      "#..#.#",
      "######",
      ".#...#",
      ".##..#",
      "##...#"
    ],
    "pieces": [
      "F",
      "I",
      "U",
      "V"
    ],
    "unique": true,
    "maxNodes": 500000,
    "parTime": 130,
    "solution": [
      {
        "piece": "F",
        "orientation": 2,
        "x": 0,
        "y": 3
      },
      {
        "piece": "I",
        "orientation": 1,
        "x": 5,
        "y": 1
      },
      {
        "piece": "U",
        "orientation": 1,
        "x": 3,
        "y": 0
      },
      {
        "piece": "V",
        "orientation": 0,
        "x": 0,
        "y": 0
      }
    ]
  },
  {
    "v": 1,
    "id": "pentapatch-20",
    "name": "六曲屏风",
    "hint": "窄角与边缘是线索；卡住时撤销上一片。",
    "rows": 8,
    "cols": 7,
    "mask": [
      "..#.##.",
      "####.##",
      "#.#####",
      "....##.",
      "....###",
      ".#####.",
      ".#..###",
      ".....#."
    ],
    "pieces": [
      "F",
      "L",
      "T",
      "W",
      "X",
      "Z"
    ],
    "unique": true,
    "maxNodes": 500000,
    "parTime": 180,
    "solution": [
      {
        "piece": "F",
        "orientation": 1,
        "x": 2,
        "y": 1
      },
      {
        "piece": "L",
        "orientation": 1,
        "x": 1,
        "y": 5
      },
      {
        "piece": "T",
        "orientation": 2,
        "x": 4,
        "y": 2
      },
      {
        "piece": "W",
        "orientation": 2,
        "x": 4,
        "y": 0
      },
      {
        "piece": "X",
        "orientation": 0,
        "x": 4,
        "y": 5
      },
      {
        "piece": "Z",
        "orientation": 1,
        "x": 0,
        "y": 0
      }
    ]
  },
  {
    "v": 1,
    "id": "pentapatch-21",
    "name": "六色花朝",
    "hint": "窄角与边缘是线索；卡住时撤销上一片。",
    "rows": 9,
    "cols": 7,
    "mask": [
      ".######",
      ".#.#..#",
      "####..#",
      "...##.#",
      "....###",
      ".....#.",
      ".#..##.",
      ".####..",
      ".##...."
    ],
    "pieces": [
      "L",
      "P",
      "T",
      "U",
      "V",
      "W"
    ],
    "unique": true,
    "maxNodes": 500000,
    "parTime": 180,
    "solution": [
      {
        "piece": "L",
        "orientation": 2,
        "x": 2,
        "y": 0
      },
      {
        "piece": "P",
        "orientation": 6,
        "x": 1,
        "y": 6
      },
      {
        "piece": "T",
        "orientation": 2,
        "x": 0,
        "y": 0
      },
      {
        "piece": "U",
        "orientation": 0,
        "x": 4,
        "y": 3
      },
      {
        "piece": "V",
        "orientation": 2,
        "x": 4,
        "y": 0
      },
      {
        "piece": "W",
        "orientation": 3,
        "x": 3,
        "y": 5
      }
    ]
  },
  {
    "v": 1,
    "id": "pentapatch-22",
    "name": "八珍绣匣",
    "hint": "从受限最多的角落开始，必要时使用真实求解提示。",
    "rows": 10,
    "cols": 9,
    "mask": [
      ".#.......",
      ".###..#..",
      ".#...###.",
      "##....#.#",
      ".##..####",
      ".##..##.#",
      "..####..#",
      "...#.#.##",
      "...#..###",
      ".....##.#"
    ],
    "pieces": [
      "F",
      "I",
      "N",
      "T",
      "W",
      "X",
      "Y",
      "Z"
    ],
    "unique": true,
    "maxNodes": 500000,
    "parTime": 230,
    "solution": [
      {
        "piece": "F",
        "orientation": 4,
        "x": 0,
        "y": 3
      },
      {
        "piece": "I",
        "orientation": 1,
        "x": 8,
        "y": 5
      },
      {
        "piece": "N",
        "orientation": 7,
        "x": 2,
        "y": 5
      },
      {
        "piece": "T",
        "orientation": 3,
        "x": 1,
        "y": 0
      },
      {
        "piece": "W",
        "orientation": 3,
        "x": 5,
        "y": 7
      },
      {
        "piece": "X",
        "orientation": 0,
        "x": 5,
        "y": 1
      },
      {
        "piece": "Y",
        "orientation": 6,
        "x": 4,
        "y": 4
      },
      {
        "piece": "Z",
        "orientation": 1,
        "x": 6,
        "y": 3
      }
    ]
  },
  {
    "v": 1,
    "id": "pentapatch-23",
    "name": "十全锦幄",
    "hint": "从受限最多的角落开始，必要时使用真实求解提示。",
    "rows": 10,
    "cols": 11,
    "mask": [
      "..####.###.",
      "..#..###.#.",
      "..#.##..###",
      ".####.....#",
      "....#.#####",
      "..#.#.#....",
      ".#######...",
      "##.##.#....",
      "##.###.....",
      "...#......."
    ],
    "pieces": [
      "F",
      "I",
      "L",
      "P",
      "N",
      "T",
      "V",
      "X",
      "Y",
      "Z"
    ],
    "unique": true,
    "maxNodes": 500000,
    "parTime": 280,
    "solution": [
      {
        "piece": "F",
        "orientation": 1,
        "x": 8,
        "y": 1
      },
      {
        "piece": "I",
        "orientation": 0,
        "x": 6,
        "y": 4
      },
      {
        "piece": "L",
        "orientation": 4,
        "x": 1,
        "y": 0
      },
      {
        "piece": "P",
        "orientation": 2,
        "x": 0,
        "y": 6
      },
      {
        "piece": "N",
        "orientation": 6,
        "x": 6,
        "y": 0
      },
      {
        "piece": "T",
        "orientation": 3,
        "x": 3,
        "y": 7
      },
      {
        "piece": "V",
        "orientation": 2,
        "x": 3,
        "y": 0
      },
      {
        "piece": "X",
        "orientation": 0,
        "x": 5,
        "y": 5
      },
      {
        "piece": "Y",
        "orientation": 0,
        "x": 3,
        "y": 2
      },
      {
        "piece": "Z",
        "orientation": 3,
        "x": 2,
        "y": 5
      }
    ]
  },
  {
    "v": 1,
    "id": "pentapatch-24",
    "name": "十二锦章",
    "hint": "从受限最多的角落开始，必要时使用真实求解提示。",
    "rows": 10,
    "cols": 10,
    "mask": [
      "....######",
      "..#######.",
      "..###.##..",
      ".####.##..",
      ".####.##..",
      "####.#.###",
      "...######.",
      "...###.###",
      "..####....",
      "..######.."
    ],
    "pieces": [
      "F",
      "I",
      "L",
      "P",
      "N",
      "T",
      "U",
      "V",
      "W",
      "X",
      "Y",
      "Z"
    ],
    "unique": true,
    "maxNodes": 500000,
    "parTime": 330,
    "solution": [
      {
        "piece": "F",
        "orientation": 7,
        "x": 2,
        "y": 7
      },
      {
        "piece": "I",
        "orientation": 0,
        "x": 3,
        "y": 9
      },
      {
        "piece": "L",
        "orientation": 6,
        "x": 4,
        "y": 0
      },
      {
        "piece": "P",
        "orientation": 0,
        "x": 2,
        "y": 1
      },
      {
        "piece": "N",
        "orientation": 5,
        "x": 6,
        "y": 2
      },
      {
        "piece": "T",
        "orientation": 2,
        "x": 0,
        "y": 3
      },
      {
        "piece": "U",
        "orientation": 1,
        "x": 8,
        "y": 5
      },
      {
        "piece": "V",
        "orientation": 2,
        "x": 5,
        "y": 1
      },
      {
        "piece": "W",
        "orientation": 2,
        "x": 3,
        "y": 6
      },
      {
        "piece": "X",
        "orientation": 0,
        "x": 2,
        "y": 3
      },
      {
        "piece": "Y",
        "orientation": 5,
        "x": 6,
        "y": 0
      },
      {
        "piece": "Z",
        "orientation": 3,
        "x": 5,
        "y": 5
      }
    ]
  }
];
export const OFFICIAL_MEASUREMENTS = [
  {
    "level": 1,
    "pieces": 1,
    "rows": 1,
    "cols": 5,
    "nodes": 2,
    "count": 1,
    "attempts": 0
  },
  {
    "level": 2,
    "pieces": 1,
    "rows": 4,
    "cols": 2,
    "nodes": 2,
    "count": 1,
    "attempts": 0
  },
  {
    "level": 3,
    "pieces": 1,
    "rows": 3,
    "cols": 3,
    "nodes": 2,
    "count": 1,
    "attempts": 0
  },
  {
    "level": 4,
    "pieces": 1,
    "rows": 3,
    "cols": 3,
    "nodes": 2,
    "count": 1,
    "attempts": 0
  },
  {
    "level": 5,
    "pieces": 2,
    "rows": 3,
    "cols": 6,
    "nodes": 3,
    "count": 1,
    "attempts": 1
  },
  {
    "level": 6,
    "pieces": 2,
    "rows": 5,
    "cols": 4,
    "nodes": 3,
    "count": 1,
    "attempts": 1
  },
  {
    "level": 7,
    "pieces": 2,
    "rows": 4,
    "cols": 3,
    "nodes": 3,
    "count": 1,
    "attempts": 1
  },
  {
    "level": 8,
    "pieces": 2,
    "rows": 5,
    "cols": 5,
    "nodes": 3,
    "count": 1,
    "attempts": 1
  },
  {
    "level": 9,
    "pieces": 2,
    "rows": 5,
    "cols": 3,
    "nodes": 4,
    "count": 1,
    "attempts": 1
  },
  {
    "level": 10,
    "pieces": 2,
    "rows": 5,
    "cols": 5,
    "nodes": 3,
    "count": 1,
    "attempts": 1
  },
  {
    "level": 11,
    "pieces": 3,
    "rows": 6,
    "cols": 5,
    "nodes": 4,
    "count": 1,
    "attempts": 1
  },
  {
    "level": 12,
    "pieces": 3,
    "rows": 5,
    "cols": 6,
    "nodes": 4,
    "count": 1,
    "attempts": 1
  },
  {
    "level": 13,
    "pieces": 3,
    "rows": 5,
    "cols": 5,
    "nodes": 4,
    "count": 1,
    "attempts": 1
  },
  {
    "level": 14,
    "pieces": 3,
    "rows": 5,
    "cols": 6,
    "nodes": 4,
    "count": 1,
    "attempts": 1
  },
  {
    "level": 15,
    "pieces": 3,
    "rows": 6,
    "cols": 7,
    "nodes": 4,
    "count": 1,
    "attempts": 1
  },
  {
    "level": 16,
    "pieces": 4,
    "rows": 4,
    "cols": 8,
    "nodes": 7,
    "count": 1,
    "attempts": 1
  },
  {
    "level": 17,
    "pieces": 4,
    "rows": 7,
    "cols": 7,
    "nodes": 5,
    "count": 1,
    "attempts": 2
  },
  {
    "level": 18,
    "pieces": 4,
    "rows": 8,
    "cols": 6,
    "nodes": 5,
    "count": 1,
    "attempts": 1
  },
  {
    "level": 19,
    "pieces": 4,
    "rows": 6,
    "cols": 6,
    "nodes": 5,
    "count": 1,
    "attempts": 1
  },
  {
    "level": 20,
    "pieces": 6,
    "rows": 8,
    "cols": 7,
    "nodes": 7,
    "count": 1,
    "attempts": 1
  },
  {
    "level": 21,
    "pieces": 6,
    "rows": 9,
    "cols": 7,
    "nodes": 11,
    "count": 1,
    "attempts": 1
  },
  {
    "level": 22,
    "pieces": 8,
    "rows": 10,
    "cols": 9,
    "nodes": 9,
    "count": 1,
    "attempts": 2
  },
  {
    "level": 23,
    "pieces": 10,
    "rows": 10,
    "cols": 11,
    "nodes": 22,
    "count": 1,
    "attempts": 1
  },
  {
    "level": 24,
    "pieces": 12,
    "rows": 10,
    "cols": 10,
    "nodes": 1610,
    "count": 1,
    "attempts": 1
  }
];
export function getOfficial(index=0){if(!Number.isInteger(index)||index<0||index>=OFFICIAL_LEVELS.length)throw new Error('官办关序号必须为 0–23');return cloneLevel(OFFICIAL_LEVELS[index]);}
export function validateOfficialLevels(verify){if(OFFICIAL_LEVELS.length!==24||new Set(OFFICIAL_LEVELS.map(l=>l.id)).size!==24)throw new Error('官办关必须恰好 24 个且 id 唯一');return OFFICIAL_LEVELS.map(verify);}
