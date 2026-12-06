// Leapforge Workshop — the sixty official blueprints.
// Terrain and patrol bots come from LEVEL_DEFS; the golden input and the coins laid along it live in
// references.js, written once by scripts/author-levels.mjs. Nothing is solved at startup.
import { validateLevel, replayReference, findReachability } from './physics.js';
import { blueprint, at, stand, air, overSpring, exitPortal, spans, pits, ledges, spikeStrips, ltr, rtl, twoStorey } from './blueprint.js';
import { REFERENCES } from './references.js';

/**
 * Level table in play order. `make(b)` shapes a blueprint that already carries a full ground, the spawn at (2,19)
 * and the goal at (38,19), then returns the author waypoints of the intended route (the authoring scripts append
 * the goal). Six acts of ten; inside an act the levels are ordered by decreasing takeoff forgiveness.
 */
export const LEVEL_DEFS = Object.freeze([
  // ---- 第一幕 · 入门（1–10）：每关只引入一个新念头 ----
  { key: 'walk', name: '第一步', hint: '按住 → / D 向右移动，沿金币走到琥珀色终点门', coinAnchors: [[6, 19]], make: b => [at(10, 19, 3), at(22, 19, 3), at(32, 19, 3)] },
  { key: 'wall', name: '越过刻度', hint: '按 空格 / W / ↑ 跳跃，越过一格高的短墙',
    make: b => { b.column(18, 1);
      return [at(12, 19, 3), at(26, 19, 3)]; } },
  { key: 'pit', name: '留空一格', hint: '在空中继续按住方向键，跨过两格宽的缺口',
    make: b => { b.pit(17, 18);
      return [at(11, 19, 3), at(24, 19, 3)]; } },
  { key: 'oneway', name: '单向桥', hint: '青色单向板会从上方托住你；按住 ↓ 可穿过板面落到下层',
    make: b => { b.pit(15, 23); b.oneway(15, 23, 19);
      return [at(11, 19, 2), stand(16, 19, 2), stand(21, 19, 2)]; } },
  { key: 'slope', name: '斜面读法', hint: '斜面会连续改变高度，直接走上去，无需每一格都起跳',
    make: b => { b.hill(15, 4);
      return [at(11, 19, 2), at(17, 18, 2), at(25, 19, 2)]; } },
  { key: 'spring', name: '弹簧常数', hint: '落到橙色弹簧上会被高高弹起，借此翻过高墙',
    make: b => { b.spring(13, 19, 680); b.column(16, 4);
      return [overSpring(13, 19), at(22, 19, 2)]; } },
  { key: 'enemy', name: '从上而下', hint: '从上方踩中巡逻机可将其击毁，并借反弹继续前进',
    make: b => { b.enemy(19, 19, 1, 2);
      return [at(11, 19, 2), air(19, 17, 1, 2), at(26, 19, 2)]; } },
  { key: 'spikes', name: '红色禁区', hint: '尖刺不可踩踏；提前起跳，留意落点',
    make: b => { b.spikes(18, 19, 19); b.pit(30, 31);
      return [at(13, 19, 2), at(25, 19, 3), at(36, 19, 2)]; } },
  { key: 'portals', name: '成对空间', hint: '走进蓝色 A 门，会从琥珀色 B 门走出',
    make: b => { b.fullWall(24); b.portals(14, 19, 30, 19);
      return [exitPortal(30, 19)]; } },
  { key: 'finale', name: '结业蓝图', hint: '组合缺口、斜面、弹簧与尖刺，保持节奏',
    make: b => { b.pit(9, 10); b.hill(15, 3); b.spring(23, 19, 560); b.column(27, 3); b.spikes(33, 34, 19);
      return [at(5, 19, 2), at(12, 19, 2), at(17, 18, 3), overSpring(23, 19), at(30, 19)]; } },

  // ---- 第二幕 · 基础组合（11–20）：两三个基础念头在地面上串起来 ----
  { key: 'gaps-walls', name: '缝与墙', hint: '缺口与矮墙交替出现，每次落地都要准备下一次起跳',
    make: b => { b.pit(9, 10); b.column(15, 1); b.pit(20, 21); b.block(26, 18, 27, 19); b.pit(31, 32);
      return [at(5, 19, 2), at(12, 19, 3), at(17, 19, 2), at(23, 19, 2), at(29, 19), at(35, 19, 2)]; } },
  { key: 'twin-peaks', name: '双峰', hint: '顺斜面上下，再跨过两座坡之间的四格断层',
    make: b => { b.hill(7, 4); b.pit(15, 18); b.hill(22, 4);
      return [at(4, 19, 2), at(9, 18, 3), at(19, 19, 2), at(25, 18, 3), at(31, 19, 2)]; } },
  { key: 'spike-ditch', name: '刺沟', hint: '两段两格宽的尖刺前后各留一小片空地，起跳位置要分别调整',
    make: b => { b.spikes(12, 13, 19); b.spikes(24, 25, 19);
      return [at(8, 19, 2), at(18, 19, 3), at(31, 19, 3)]; } },
  { key: 'spring-walls', name: '弹簧墙', hint: '两次弹射各翻一道高墙，墙后还藏着缺口',
    make: b => { b.spring(9, 19, 680); b.column(12, 4); b.pit(17, 20); b.spring(25, 19, 620); b.column(28, 3); b.pit(32, 35);
      return [overSpring(9, 19), at(15, 19, 2), at(22, 19, 3), overSpring(25, 19), at(31, 19), at(37, 19)]; } },
  { key: 'door-gap', name: '门与缝', hint: '传送之后别急着冲：出口后面还有缺口和矮墙',
    make: b => { b.fullWall(18); b.portals(10, 19, 24, 19); b.pit(28, 31); b.column(34, 1);
      return [exitPortal(24, 19), at(27, 19, 2), at(32, 19, 2), at(37, 19)]; } },
  { key: 'broken-bridge', name: '断桥', hint: '两段单向板之间是深渊，落点比距离更重要',
    make: b => { b.pit(11, 27); b.oneway(11, 17, 19); b.oneway(22, 27, 19);
      return [at(8, 19, 2), stand(11, 19, 4), stand(22, 19, 4), at(31, 19, 2)]; } },
  { key: 'patrol-trio', name: '巡逻三连', hint: '观察巡逻机的转向时机，逐台越过，中间还有缺口',
    make: b => { b.enemy(12, 19, 1, 2); b.pit(18, 20); b.enemy(26, 19, -1, 2); b.pit(31, 33);
      return [at(7, 19, 2), air(12, 17, 1, 2), at(16, 19), at(24, 19, 2), air(26, 17, 1, 2), at(30, 19), at(36, 19, 2)]; } },
  { key: 'steps', name: '台阶起落', hint: '两级台阶逐级起跳，下台阶后大胆落下',
    make: b => { b.block(11, 19, 12, 19); b.block(13, 18, 14, 19); b.block(15, 19, 16, 19); b.pit(20, 21); b.block(26, 18, 27, 19); b.pit(31, 33);
      return [at(7, 19, 2), at(11, 18, 2), at(13, 17, 2), at(15, 18, 2), at(18, 19), at(24, 19, 3), at(26, 17, 2), at(29, 19), at(35, 19, 2)]; } },
  { key: 'spring-relay', name: '弹簧接力', hint: '先跨缺口再踩弹簧上高台；从高台落下后还有第二次弹射',
    make: b => { b.pit(7, 9); b.spring(12, 19, 560); b.ledge(14, 18, 17); b.pit(26, 29); b.spring(32, 19, 560); b.ledge(34, 38, 17); b.place('goal', 37, 16);
      return [at(5, 19, 2), at(11, 19), overSpring(12, 19), stand(15, 17, 3), at(24, 19, 2), at(31, 19), overSpring(32, 19), stand(36, 17, 3)]; } },
  { key: 'medley', name: '小综合', hint: '矮墙、缺口、巡逻机、尖刺连成一条线',
    make: b => { b.column(9, 1); b.pit(13, 14); b.enemy(18, 19, -1, 3); b.spikes(26, 27, 19); b.pit(32, 34);
      return [at(6, 19, 2), at(12, 19, 2), at(16, 19), air(18, 17, 1, 2), at(23, 19, 2), at(30, 19, 3), at(37, 19)]; } },

  // ---- 第三幕 · 立体平台（21–30）：离开地面——踏石、攀爬、下落、双层 ----
  { key: 'up-door', name: '上行门', hint: '高台跳不上去，走进 A 门从高处的 B 门出来，再跨过高台的断层',
    make: b => { b.portals(12, 19, 22, 13); b.ledge(19, 23, 14); b.ledge(28, 30, 14); b.ledge(33, 38, 14); b.place('goal', 36, 13);
      return [at(8, 19, 2), exitPortal(22, 13), at(21, 13, 2), stand(29, 14, 2), stand(36, 14, 3)]; } },
  { key: 'tower-right', name: '登塔右行', hint: '逐级跳上悬空平台，终点在高处的长台上',
    make: b => { b.ledge(7, 10, 18); b.ledge(12, 15, 16); b.ledge(17, 20, 14); b.ledge(22, 25, 12); b.ledge(27, 30, 11); b.ledge(35, 38, 11); b.place('goal', 37, 10);
      return [at(3, 19, 2), stand(7, 18, 3), stand(12, 16, 3), stand(17, 14, 3), stand(22, 12, 3), stand(28, 11, 3), stand(36, 11, 2)]; } },
  { key: 'portal-momentum', name: '门后动量', hint: '走进门时的速度会被带走：跑着进门才能落到高台上',
    make: b => { b.portals(10, 19, 6, 9); b.ledge(8, 12, 13); b.ledge(16, 19, 12); b.ledge(23, 26, 12); b.spikes(14, 30, 19); b.place('goal', 26, 11);
      return [exitPortal(6, 9), stand(9, 13, 3), stand(16, 12, 4), stand(23, 12, 4)]; } },
  { key: 'high-walk', name: '高台巡礼', hint: '地面铺满尖刺，只能沿单向板一路向上再落下',
    make: b => { b.spikes(11, 30, 19); b.oneway(12, 15, 18); b.oneway(18, 21, 17); b.oneway(25, 28, 17);
      return [at(8, 19, 2), stand(12, 18, 3), stand(18, 17, 3), stand(25, 17, 3), at(33, 19, 2)]; } },
  { key: 'stones', name: '踏石过坑', hint: '三格宽的踏石等距排开，保持均匀的起跳节奏',
    make: b => { b.pit(8, 31); b.ledge(11, 13, 19); b.ledge(17, 19, 19); b.ledge(23, 25, 19); b.ledge(29, 31, 19);
      return [at(4, 19, 2), stand(11, 19, 3), stand(17, 19, 3), stand(23, 19, 3), stand(29, 19, 3)]; } },
  { key: 'spike-blocks', name: '回落刺阵', hint: '方块之间全是尖刺，踩着方块顶一路跳过去',
    make: b => { for (const x of [11, 16, 21, 26, 31]) b.block(x, 19, x + 1, 19); for (const x of [14, 19, 24, 29]) b.spikes(x, x + 1, 19);
      return [at(8, 19, 2), at(11, 18, 2), at(16, 18, 2), at(21, 18, 2), at(26, 18, 2), at(31, 18, 2), at(36, 19)]; } },
  { key: 'low-ceiling-cliffs', name: '低顶断崖', hint: '低顶之下四格宽的缺口也只能短助跑，落脚处只有两格',
    make: b => { b.block(8, 33, 16, 16); b.pit(11, 13); b.pit(17, 20); b.pit(24, 27); b.pit(31, 32);
      return [at(9, 19), at(14, 19, 2), at(21, 19, 2), at(28, 19, 2), at(35, 19, 2)]; } },
  { key: 'two-storey-stones', name: '双层踏石', hint: '先沿地面越过缺口，乘弹簧上二层，再踩着二层缺口间的石台向左走', make: b => twoStorey(b, spans(0, [9, 3, 7, 3, 18]), spans(0, [6, 3, 5, 3, 5, 3, 8])) },
  { key: 'down-tower', name: '顺塔而下', hint: '从塔顶出发，逐层向下跳；脚下地面铺满尖刺，别掉下去',
    make: b => { b.spikes(7, 27, 19); b.ledge(0, 6, 8); b.ledge(12, 14, 11); b.ledge(20, 22, 14); b.place('spawn', 2, 7);
      return [stand(2, 8, 3), stand(13, 11, 2), stand(21, 14, 2), at(31, 19, 3)]; } },
  { key: 'spring-tower', name: '弹簧塔', hint: '先越过缺口，再借两枚接力弹簧登上塔顶',
    make: b => { b.pit(6, 10); b.spring(13, 19, 760); b.ledge(17, 21, 15); b.spring(19, 14, 760); b.ledge(22, 28, 8); b.place('goal', 27, 7);
      return [at(5, 19, 2), at(11, 19, 2), overSpring(13, 19), stand(18, 15, 3), overSpring(19, 14), stand(23, 7, 4)]; } },

  // ---- 第四幕 · 精密跳跃（31–40）：窄落点、四格缝、低顶与混合障碍 ----
  { key: 'spike-tips', name: '刺尖连跳', hint: '方块之间隔着三格尖刺，每次都要跳满又不跳过',
    make: b => { for (const x of [11, 17, 23, 29]) b.block(x, 19, x + 1, 19); for (const x of [14, 20, 26]) b.spikes(x, x + 2, 19);
      return [at(8, 19, 2), at(11, 18, 2), at(17, 18, 2), at(23, 18, 2), at(29, 18, 2), at(35, 19)]; } },
  { key: 'four-gaps', name: '四格连缝', hint: '四格宽的缺口连续出现，中间只剩两格落脚',
    make: b => { b.pit(9, 12); b.pit(15, 18); b.pit(21, 24); b.pit(27, 30);
      return [at(6, 19, 2), at(13, 19, 2), at(19, 19, 2), at(25, 19, 2), at(34, 19, 3)]; } },
  { key: 'spring-target', name: '弹簧靶', hint: '弹簧把人抛得很高，空中要控制水平速度才能落到两格宽的窄台上',
    make: b => { b.pit(11, 39); b.spring(8, 19, 760); b.ledge(12, 13, 15); b.ledge(18, 19, 15); b.ledge(25, 26, 15); b.ledge(32, 39, 15); b.place('goal', 37, 14);
      return [overSpring(8, 19), stand(12, 15, 2), stand(18, 15, 2), stand(25, 15, 2), stand(32, 15, 8)]; } },
  { key: 'patrol-gallery', name: '巡逻回廊', hint: '底层是两格落脚的四格缺口；二层回廊有巡逻机把守，看准时机再跃过',
    make: b => { const lower = spans(0, [9, 4, 2, 4, 2, 4, 15]); pits(b, lower);
      b.spring(36, 19, 760); ledges(b, [[0, 5], [9, 13], [17, 21], [25, 32]], 14); b.enemy(11, 13, -1, 1); b.enemy(29, 13, -1, 3); b.block(0, 12, 0, 13); b.place('goal', 1, 13);
      return [...ltr(lower, 19), at(34, 19, 2), overSpring(36, 19), at(25, 13, 3), air(29, 11, 1, 2), at(21, 13, 3), air(11, 11, 1, 2), at(4, 13, 2)]; } },
  { key: 'stair-gallery', name: '阶梯双廊', hint: '地面越过巡逻机与缺口，顺三级台阶登上二层，再向左连续跳过尖刺',
    make: b => { b.enemy(9, 19, 1, 2); b.pit(13, 16); b.enemy(20, 19, -1, 1); b.block(24, 18, 25, 19); b.block(26, 16, 27, 19); b.block(28, 14, 34, 19); b.ledge(0, 23, 14); b.spikes(5, 6, 13); b.spikes(11, 12, 13); b.spikes(17, 18, 13); b.block(0, 12, 0, 13); b.place('goal', 1, 13);
      return [at(6, 19, 2), air(9, 17, 1, 2), at(11, 19, 2), at(19, 19, 2), air(20, 17, 1, 2), stand(24, 18, 2), stand(26, 16, 2), stand(28, 14, 7), at(20, 13, 2), at(14, 13, 2), at(8, 13, 2), at(3, 13, 2)]; } },
  { key: 'two-storey-narrow', name: '双层窄台', hint: '底层两格落脚的四格缺口连成串，二层换成悬空的窄石台', make: b => twoStorey(b, spans(0, [9, 4, 2, 4, 2, 4, 15]), [[31, 32], [26, 27], [21, 22], [16, 17], [0, 11]]) },
  { key: 'cube-mix', name: '立体综合', hint: '之字攀升上高层，越过巡逻机，再按 ↓ 从单向板落到唯一的空格终点门前',
    make: b => { b.ledge(12, 13, 18); b.ledge(16, 17, 16); b.ledge(12, 13, 14); b.oneway(16, 30, 13); b.enemy(27, 14, -1, 2); b.spikes(16, 24, 19); b.spikes(26, 30, 19); b.place('goal', 25, 19);
      return [at(8, 19, 2), stand(12, 18, 2), stand(16, 16, 2), stand(12, 14, 2), stand(17, 13, 3), air(27, 10, 1, 2), at(25, 19)]; } },
  { key: 'deep-valley', name: '直落深谷', hint: '跃下五格深谷落到谷底窄道，再攀回地面乘弹簧上二层',
    make: b => { pits(b, [[0, 14], [31, 39]]); b.block(20, 21, 28, 21);
      b.spring(36, 19, 760); ledges(b, [[30, 32], [23, 25], [16, 18], [9, 11], [0, 4]], 14); b.block(0, 12, 0, 13); b.place('goal', 1, 13);
      return [at(23, 20, 4), at(34, 19, 3), overSpring(36, 19), at(30, 13, 3), at(23, 13, 3), at(16, 13, 3), at(9, 13, 3), at(2, 13, 2)]; } },
  { key: 'zigzag', name: '之字攀升', hint: '左右交替的两格平台逐级升高，每次都是向上两格的斜跳',
    make: b => { b.ledge(12, 13, 18); b.ledge(15, 16, 16); b.ledge(12, 13, 14); b.ledge(15, 16, 12); b.ledge(12, 13, 10); b.ledge(15, 16, 8); b.place('goal', 16, 7);
      return [at(8, 19, 2), stand(12, 18, 2), stand(15, 16, 2), stand(12, 14, 2), stand(15, 12, 2), stand(12, 10, 2)]; } },
  { key: 'door-two-storey', name: '传送双层', hint: '底层连跨两道四格缺口，走进 A 门来到二层，再向左跳过二层的三道缺口',
    make: b => { const lower = spans(0, [10, 4, 5, 4, 17]), upper = spans(0, [8, 4, 5, 4, 5, 4, 6]); pits(b, lower); ledges(b, upper, 14); b.portals(36, 19, 34, 13); b.block(0, 12, 0, 13); b.place('goal', 1, 13);
      return [...ltr(lower, 19), exitPortal(34, 13), at(30, 13, 4), ...rtl(upper, 13)]; } },

  // ---- 第五幕 · 高压机关（41–50）：两层或三层楼上的长串紧关节 ----
  { key: 'zigzag-tower', name: '之字高塔', hint: '从右侧倒着走上弹簧，荡上二层；二层还有两道四格缺口等着你',
    make: b => { const lower = spans(0, [9, 3, 4, 3, 17]); pits(b, lower); ledges(b, [[0, 4], [10, 14], [20, 30]], 14); b.spring(34, 19, 680); b.block(0, 12, 0, 13); b.place('goal', 1, 13);
      return [...ltr(lower, 19), at(36, 19, 2), overSpring(34, 19), at(20, 13, 11), at(10, 13, 5), at(0, 13, 5)]; } },
  { key: 'crown-walk', name: '柱顶一线', hint: '中层交替铺着尖刺与断崖，顶层只剩一格宽的石柱连成一串',
    make: b => { const lower = spans(0, [9, 4, 2, 4, 2, 4, 15]), upper = [[5, 9], [14, 14], [19, 19], [24, 24], [29, 29], [34, 39]]; pits(b, lower); ledges(b, [[0, 5], [9, 13], [16, 20], [26, 32]], 14); spikeStrips(b, 13, [[6, 8], [14, 15]]);
      b.spring(36, 19, 760); b.spring(2, 13, 760); ledges(b, upper, 8); b.place('goal', 38, 7);
      return [...ltr(lower, 19), at(34, 19, 2), overSpring(36, 19), at(28, 13, 3), at(18, 13, 3), at(11, 13, 3), at(3, 13, 3), overSpring(2, 13), at(6, 7, 3), at(14, 7), at(19, 7), at(24, 7), at(29, 7), at(36, 7, 3)]; } },
  { key: 'master-one', name: '大师验收·一', hint: '跃下深谷后是一线石台，顶层还要连跳四格缺口',
    make: b => { pits(b, [[0, 14], [30, 39]]); b.block(20, 21, 28, 21); ledges(b, [[31, 31], [25, 25], [19, 19], [13, 13], [7, 7], [0, 2]], 14);
      b.spring(36, 19, 760); b.spring(2, 13, 760); ledges(b, [[5, 8], [12, 15], [19, 22], [26, 29], [33, 39]], 8); b.place('goal', 38, 7);
      return [at(23, 20, 4), at(33, 19, 3), at(35, 19, 1), overSpring(36, 19), at(31, 13), at(25, 13), at(19, 13), at(13, 13), at(7, 13), overSpring(2, 13), at(6, 7, 3), at(13, 7, 2), at(20, 7, 2), at(27, 7, 2), at(35, 7, 3)]; } },
  { key: 'three-storey-mid', name: '三层·中', hint: '三段楼层三种考题：四格缺口、窄石台、尖刺',
    make: b => { const lower = spans(0, [9, 4, 2, 4, 2, 4, 15]), mid = [[31, 32], [26, 27], [21, 22], [16, 17], [11, 12], [0, 7]], upper = [[5, 8], [11, 15], [18, 22], [25, 39]]; pits(b, lower); ledges(b, mid, 14);
      b.spring(36, 19, 760); b.spring(2, 13, 760); ledges(b, upper, 8); spikeStrips(b, 7, [[9, 10], [16, 17], [23, 24]]); b.place('goal', 38, 7);
      return [...ltr(lower, 19), at(33, 19, 3), overSpring(36, 19), at(28, 13, 3), at(21, 13, 2), at(16, 13, 2), at(11, 13, 2), at(3, 13, 3), overSpring(2, 13), at(5, 7, 3), at(12, 7, 3), at(19, 7, 3), at(28, 7, 3)]; } },
  { key: 'one-tile-path', name: '一线天', hint: '只有一格宽的石台架在深渊上；二层地面则铺满三格宽的尖刺',
    make: b => { const lower = [[0, 7], [12, 12], [17, 17], [22, 22], [27, 27], [33, 39]]; pits(b, lower);
      b.spring(36, 19, 760); ledges(b, [[0, 4], [8, 11], [15, 18], [22, 35]], 14); spikeStrips(b, 13, [[5, 7], [12, 14], [19, 21]]); b.block(0, 12, 0, 13); b.place('goal', 1, 13);
      return [...ltr(lower, 19), at(33, 19, 3), overSpring(36, 19), at(30, 13, 3), at(16, 13, 3), at(9, 13, 3), at(2, 13, 2)]; } },
  { key: 'narrow-stones', name: '窄台过渊', hint: '第一道就是五格深渊，其后每块踏石都只有两格宽',
    make: b => { b.pit(8, 36); b.ledge(13, 14, 19); b.ledge(19, 20, 19); b.ledge(25, 26, 19); b.ledge(31, 32, 19);
      return [at(4, 19, 2), stand(13, 19, 2), stand(19, 19, 2), stand(25, 19, 2), stand(31, 19, 2), at(38, 19)]; } },
  { key: 'ceiling-obstacles', name: '红区踏格', hint: '三格宽的红色禁区连成一片，之间只有两格安全格，落脚就得起跳',
    make: b => { b.spikes(13, 15, 19); b.spikes(18, 20, 19); b.spikes(23, 25, 19); b.spikes(28, 30, 19);
      return [at(9, 19, 2), at(16, 19, 2), at(21, 19, 2), at(26, 19, 2), at(31, 19, 2), at(36, 19, 3)]; } },
  { key: 'cliff-road', name: '断崖长路', hint: '五格宽的断崖一个接一个；乘弹簧上二层后，缺口更宽、石台更窄', make: b => twoStorey(b, spans(0, [8, 5, 5, 5, 5, 5, 7]), [[30, 32], [22, 24], [14, 16], [0, 9]]) },
  { key: 'midterm', name: '中期验收', hint: '一格踏石、四格与五格断崖、单向板爬升，落到一块窄板上收尾',
    make: b => { b.pit(9, 12); b.ledge(14, 14, 19); b.pit(15, 18); b.ledge(19, 19, 19); b.pit(23, 27); b.oneway(33, 38, 18); b.oneway(34, 37, 16); b.place('goal', 37, 15);
      return [at(6, 19, 2), stand(14, 19, 1), stand(19, 19, 1), at(20, 19, 2), at(28, 19, 2), stand(34, 18, 3)]; } },
  { key: 'spike-avenue', name: '刺林长街', hint: '三格宽的尖刺连续出现，落脚处越来越窄', make: b => twoStorey(b, spans(0, [9, 3, 4, 3, 3, 3, 3, 3, 12]), [[27, 32], [19, 22], [11, 14], [3, 6], [0, 1]]) },

  // ---- 第六幕 · 大师验收（51–60）：三层楼 + 最紧的关节 ----
  { key: 'one-tile-extreme', name: '一线天·极', hint: '一格宽的石台从底层排到顶层，中间没有一步是宽的',
    make: b => { pits(b, [[0, 7], [12, 12], [17, 17], [22, 22], [27, 27], [33, 39]]); ledges(b, [[31, 31], [26, 26], [21, 21], [16, 16], [11, 11], [7, 7], [0, 2]], 14);
      b.spring(36, 19, 760); b.spring(2, 13, 760); ledges(b, [[5, 10], [16, 16], [22, 22], [28, 28], [33, 39]], 8); b.place('goal', 38, 7);
      return [...ltr([[0, 7], [12, 12], [17, 17], [22, 22], [27, 27], [33, 39]], 19), at(34, 19, 2), overSpring(36, 19), at(31, 13), at(26, 13), at(21, 13), at(16, 13), at(11, 13), at(7, 13), overSpring(2, 13), at(6, 7, 3), at(16, 7), at(22, 7), at(28, 7), at(35, 7, 3)];} },
  { key: 'spike-forest', name: '刺林', hint: '三层楼每一层都铺着三格宽的尖刺，一路跳到底',
    make: b => { pits(b, [[0, 7], [11, 15], [19, 23], [27, 39]]); spikeStrips(b, 19, [[8, 10], [16, 18], [24, 26]]); ledges(b, [[0, 5], [9, 13], [17, 21], [25, 32]], 14); spikeStrips(b, 13, [[6, 8], [14, 16], [22, 24]]);
      b.spring(36, 19, 760); b.spring(2, 13, 760); ledges(b, [[5, 9], [13, 17], [21, 25], [29, 39]], 8); spikeStrips(b, 7, [[10, 12], [18, 20], [26, 28]]); b.place('goal', 38, 7);
      return [at(11, 19, 3), at(19, 19, 3), at(28, 19, 3), at(34, 19, 2), overSpring(36, 19), at(28, 13, 3), at(26, 13, 3), at(17, 13, 3), at(9, 13, 3), at(2, 13, 2), overSpring(2, 13), at(5, 7, 3), at(6, 7, 3), at(13, 7, 3), at(21, 7, 3), at(30, 7, 3)]; } },
  { key: 'valley-three', name: '深谷三叠', hint: '跃下深谷、越过断崖，再乘两次弹簧穿过窄石台与尖刺',
    make: b => { pits(b, [[0, 14], [30, 39]]); b.block(20, 21, 28, 21); ledges(b, [[31, 32], [25, 26], [19, 20], [13, 14], [7, 8], [0, 2]], 14);
      b.spring(36, 19, 760); b.spring(2, 13, 760); ledges(b, [[5, 9], [13, 17], [21, 25], [29, 39]], 8); spikeStrips(b, 7, [[10, 12], [18, 20], [26, 28]]); b.place('goal', 38, 7);
      return [at(23, 20, 4), at(33, 19, 3), at(35, 19, 1), overSpring(36, 19), at(31, 13, 2), at(25, 13, 2), at(19, 13, 2), at(13, 13, 2), at(7, 13, 2), overSpring(2, 13), at(6, 7, 3), at(14, 7, 3), at(22, 7, 3), at(32, 7, 3)]; } },
  { key: 'master-two', name: '大师验收·二', hint: '底层刺、中层窄石、顶层断崖，三段都要一气呵成',
    make: b => { pits(b, [[0, 7], [11, 15], [19, 23], [27, 39]]); spikeStrips(b, 19, [[8, 10], [16, 18], [24, 26]]); ledges(b, [[31, 32], [26, 27], [21, 22], [16, 17], [11, 12], [6, 7], [0, 2]], 14);
      b.spring(36, 19, 760); b.spring(2, 13, 760); const upper = spans(5, [5, 5, 2, 5, 2, 5, 11]); ledges(b, upper, 8); b.place('goal', 38, 7);
      return [at(11, 19, 3), at(19, 19, 3), at(28, 19, 3), at(34, 19, 2), overSpring(36, 19), at(31, 13, 2), at(26, 13, 2), at(21, 13, 2), at(16, 13, 2), at(11, 13, 2), at(6, 13, 2), overSpring(2, 13), at(5, 7, 3), ...ltr(upper, 7)]; } },
  { key: 'spike-crown', name: '刺顶窄柱', hint: '底层是两格宽的尖刺，中层是一格宽的石柱，顶层的断崖后只剩两格落脚',
    make: b => { const lower = spans(0, [9, 2, 4, 2, 4, 2, 17]), upper = spans(5, [6, 5, 2, 5, 2, 5, 10]); pits(b, lower); spikeStrips(b, 19, [[9, 10], [15, 16], [21, 22]]); ledges(b, [[31, 31], [25, 25], [19, 19], [13, 13], [7, 7], [0, 2]], 14);
      b.spring(36, 19, 760); b.spring(2, 13, 760); ledges(b, upper, 8); b.place('goal', 38, 7);
      return [...ltr(lower, 19), at(34, 19, 2), overSpring(36, 19), at(31, 13), at(25, 13), at(19, 13), at(13, 13), at(7, 13), overSpring(2, 13), at(6, 7, 3), ...ltr(upper, 7)]; } },
  { key: 'valley-thread', name: '深谷一线', hint: '跃下深谷后是一线石台，顶层的五格断崖之间只剩两格落脚',
    make: b => { pits(b, [[0, 14], [30, 39]]); b.block(20, 21, 28, 21); ledges(b, [[31, 31], [25, 25], [19, 19], [13, 13], [7, 7], [0, 2]], 14);
      b.spring(36, 19, 760); b.spring(2, 13, 760); const upper = spans(5, [6, 5, 2, 5, 2, 5, 10]); ledges(b, upper, 8); b.place('goal', 38, 7);
      return [at(23, 20, 4), at(33, 19, 3), at(35, 19, 1), overSpring(36, 19), at(31, 13), at(25, 13), at(19, 13), at(13, 13), at(7, 13), overSpring(2, 13), at(6, 7, 3), ...ltr(upper, 7)]; } },
  { key: 'master-three', name: '大师验收·三', hint: '毕业考：五格断崖只有一格落脚，其上还有一线石台与尖刺',
    make: b => { const lower = spans(0, [8, 5, 1, 5, 1, 5, 14]); pits(b, lower); ledges(b, [[31, 31], [26, 26], [21, 21], [16, 16], [11, 11], [7, 7], [0, 2]], 14);
      b.spring(36, 19, 760); b.spring(2, 13, 760); ledges(b, [[5, 9], [13, 17], [21, 25], [29, 39]], 8); spikeStrips(b, 7, [[10, 12], [18, 20], [26, 28]]); b.place('goal', 38, 7);
      return [...ltr(lower, 19), at(34, 19, 2), overSpring(36, 19), at(31, 13), at(26, 13), at(21, 13), at(16, 13), at(11, 13), at(7, 13), overSpring(2, 13), at(6, 7, 3), at(14, 7, 3), at(22, 7, 3), at(32, 7, 3)]; } },
  { key: 'narrow-three', name: '窄石三叠', hint: '断崖、窄石、四格缝轮番上阵，三层楼没有一步是宽的',
    make: b => { const lower = spans(0, [9, 5, 3, 5, 18]), mid = [[31, 32], [25, 26], [19, 20], [13, 14], [7, 8], [0, 2]], upper = spans(5, [5, 4, 2, 4, 2, 4, 2, 4, 8]); pits(b, lower); ledges(b, mid, 14);
      b.spring(36, 19, 760); b.spring(2, 13, 760); ledges(b, upper, 8); b.place('goal', 38, 7);
      return [...ltr(lower, 19), at(33, 19, 3), overSpring(36, 19), at(28, 13, 5), at(19, 13, 2), at(13, 13, 2), at(7, 13, 2), overSpring(2, 13), at(5, 7, 5), ...ltr(upper, 7)]; } },
  { key: 'cliff-relay', name: '断崖接力', hint: '五格断崖之间只有两格落脚，二层换成更窄更远的石台', make: b => twoStorey(b, spans(0, [8, 5, 2, 5, 2, 5, 13]), [[31, 32], [24, 25], [17, 18], [10, 11], [0, 4]]) },
  { key: 'stone-maze', name: '窄石迷廊', hint: '五格宽的缺口隔开两格宽的石台，连走两层',
    make: b => { const lower = spans(0, [8, 5, 2, 5, 2, 5, 13]), mid = [[31, 32], [24, 25], [17, 18], [10, 11], [0, 4]], upper = spans(5, [5, 3, 4, 3, 4, 3, 9]); pits(b, lower); ledges(b, mid, 14);
      b.spring(36, 19, 760); b.spring(2, 13, 760); ledges(b, upper, 8); b.place('goal', 38, 7);
      return [...ltr(lower, 19), at(34, 19, 2), overSpring(36, 19), at(31, 13, 2), at(24, 13, 2), at(17, 13, 2), at(10, 13, 2), at(2, 13, 2), overSpring(2, 13), at(5, 7, 3), ...ltr(upper, 7)]; } },
]);

/** Terrain and patrol bots of every official level, built from the table and schema-validated. */
export function buildOfficialLevels() {
  return LEVEL_DEFS.map((def, index) => {
    const b = blueprint(index + 1, def.name, def.hint);
    b.ground(); b.spawn(2, 19); b.goal(38, 19);
    def.make(b);
    return b.build();
  });
}

const coin = ([x, y]) => ({ type: 'coin', x, y });

/** A terrain-only level plus its author-time data: the coins of the golden path and the reference input. */
export function withReference(level, data) {
  if (!data) return Object.freeze(level);
  return Object.freeze(validateLevel({ ...level, entities: [...level.entities, ...data.coins.map(coin)], ref: data.ref }));
}

/** The playable levels for an author-time data table (one entry per level, in order). */
export function officialLevelsFrom(references) {
  return Object.freeze(buildOfficialLevels().map((level, index) => withReference(level, references[index])));
}

export const OFFICIAL_LEVELS = officialLevelsFrom(REFERENCES);

export function validateOfficialLevels() {
  if (OFFICIAL_LEVELS.length !== 60) throw new Error(`官方关卡数量应为 60，实际 ${OFFICIAL_LEVELS.length}`);
  return OFFICIAL_LEVELS.map((level, index) => {
    const result = replayReference(level);
    return { index, id: level.id, name: level.name, ...result };
  });
}

export function solveCustomLevel(level, options) {
  return findReachability(validateLevel(level, { allowRef: false }), options);
}
