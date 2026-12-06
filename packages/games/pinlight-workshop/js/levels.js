// Exactly 20 official tables. References contain inputs only, never outcomes or score awards.
import { cloneTable } from './physics.js';

const NAMES = [
  '青火初燃', '珊瑚回廊', '黄铜脉冲', '双环练习', '弹弓黎明',
  '光轨折返', '蓝调靶场', '电弧花园', '雨夜加速', '霓彩连锁',
  '深蓝海市', '赤线磁场', '镜厅回响', '双翼回路', '午夜快充',
  '星图矩阵', '珊瑚风暴', '黄铜极限', '光谱总线', '霓针总装'
];
const HINTS = [
  '沿发射通道上行，借顶部斜壁进入弹环。', '弹环后留意缓冲柱，低位挡板能救球。',
  '让连续碰撞点亮倍率。', '穿过弹环并击中靶标，别放过连击窗口。',
  '弹射器会把球送回霓虹上层。', '挡板不是装饰：在球落下时抬起它。',
  '靶标分数很高，瞄准比乱拍更有效。', '青蓝弹环与珊瑚弹射器构成主回路。',
  '发射力度决定第一条路线。', '保持碰撞节奏，倍率最高四倍。',
  '更高重力下，提前准备挡板。', '转向门只许上行，回落时会被截住。',
  '观察靶标与缓冲柱形成的反射角。', '左右挡板交替接球。',
  '短促抬板比一直按住更有力量。', '多个得分源可在一球内完成目标。',
  '珊瑚色弹弓是重返上层的关键。', '目标分提高，连击管理更重要。',
  '走完弹环、靶标与弹弓的完整光路。', '最终蓝图：用同一套真实物理点亮全台。'
];

function baseComponents(variant) {
  const shift = -14, lift = 0;
  return [
    { id: 'L1', type: 'launcher', x: 535, y: 730, angle: -90, power: 1080 },
    { id: 'F1', type: 'flipper', x: 145, y: 700, side: 'left', length: 125, rest: 20, active: -27, spring: 18, power: 180 },
    { id: 'F2', type: 'flipper', x: 455, y: 700, side: 'right', length: 125, rest: 160, active: 207, spring: 18, power: 180 },
    { id: 'K1', type: 'kicker', x: 145 + shift * .25, y: 548, length: 112, angle: -28, mode: 'slingshot', power: 390, score: 90 + variant * 2 },
    { id: 'K2', type: 'kicker', x: 455 - shift * .25, y: 548, length: 112, angle: -152, mode: 'slingshot', power: 390, score: 90 + variant * 2 },
    { id: 'R1', type: 'ring', x: 458 + shift, y: 205 - lift, r: 32, angle: -115, score: 320 + variant * 5 },
    { id: 'R2', type: 'ring', x: 300 + (variant % 5) * 3, y: 150, r: 23, angle: -45, score: 180 + variant * 3 },
    { id: 'G1', type: 'gate', x: 535, y: 260, length: 60, angle: 0, dir: -1 },
    { id: 'B1', type: 'bumper', x: 415 + shift * .45, y: 290, r: 31, power: 360, score: 110 },
    { id: 'B2', type: 'bumper', x: 210 + (variant % 5) * 12, y: 350, r: 26, power: 330, score: 90 + variant },
    { id: 'K3', type: 'kicker', x: 330, y: 600, length: 80, angle: 90, mode: 'kicker', power: 300 + variant * 2, score: 60 + variant },
    { id: 'T1', type: 'target', x: 445 + shift * .25, y: 570, r: 25, score: 300 + variant * 5 },
    { id: 'W1', type: 'wall', x: 35, y: 400, length: 720, angle: 90, thickness: 10 },
    { id: 'W2', type: 'wall', x: 565, y: 400, length: 720, angle: 90, thickness: 10 },
    { id: 'W3', type: 'wall', x: 180, y: 40, length: 290, angle: 0, thickness: 10 },
    { id: 'W4', type: 'wall', x: 440, y: 90, length: 250, angle: 20, thickness: 10 },
    { id: 'W5', type: 'wall', x: 500, y: 490, length: 470, angle: 90, thickness: 8 },
    { id: 'W6', type: 'wall', x: 102, y: 735, length: 165, angle: 55, thickness: 8 },
    { id: 'W7', type: 'wall', x: 430, y: 735, length: 150, angle: 120, thickness: 8 },
    { id: 'W8', type: 'wall', x: 230 + (variant % 5) * 10, y: 620, length: 80, angle: 90, thickness: 6 },
    { id: 'D1', type: 'drain', x: 300, y: 790, length: 155, angle: 0 }
  ];
}

const GOALS = [900, 1200, 1500, 1800, 2200, 2600, 3000, 3400, 3800, 4200, 4600, 5000, 5400, 5800, 6200, 6600, 7000, 7400, 8200, 10500];

function official(index) {
  const n = index + 1, gravity = 720;
  return {
    v: 1, id: `pinlight-${String(n).padStart(2, '0')}`, name: NAMES[index], hint: HINTS[index],
    settings: { gravity, balls: 3, goalScore: GOALS[index], goalRings: index >= 3 ? 2 : 1, goalTargets: 1, comboWindow: 150, comboCap: index > 14 ? 5 : 4, maxFrames: 1200 },
    components: baseComponents(index),
    requiredEvents: ['launch', 'gatePass', 'ring', 'bumper', 'slingshot', 'flipperHit', 'target'],
    reference: { power: 1080, aim: 0, script: [
      { f: 0, l: 0, r: 0 }, { f: 78, l: 1, r: 1 }, { f: 96, l: 0, r: 0 },
      { f: 112, l: 1, r: 1 }, { f: 128, l: 0, r: 0 }, { f: 150, l: 1, r: 1 }, { f: 168, l: 0, r: 0 },
      { f: 195, l: 1, r: 1 }, { f: 213, l: 0, r: 0 }, { f: 240, l: 1, r: 1 }, { f: 258, l: 0, r: 0 },
      { f: 318, l: 0, r: 1 }, { f: 340, l: 0, r: 0 }, { f: 360, l: 1, r: 1 }, { f: 380, l: 0, r: 0 }
    ] }
  };
}

export const OFFICIAL_TABLES = Array.from({ length: 20 }, (_, i) => official(i));
export const OFFICIAL_LEVELS = OFFICIAL_TABLES;
export function getOfficial(index) { return cloneTable(OFFICIAL_TABLES[index]); }
export function validateOfficialLevels(validateOfficialTable) {
  if (OFFICIAL_TABLES.length !== 20 || new Set(OFFICIAL_TABLES.map(t => t.id)).size !== 20) throw new Error('官办弹台必须恰好 20 个且 id 唯一');
  return OFFICIAL_TABLES.map(table => validateOfficialTable(table));
}
