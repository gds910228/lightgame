// Frozen copy of js/levels.js as it was before the 2026-12-05 level redesign (the table and both reference sets).
// Used by scripts/audit-levels.mjs as a calibration fixture for findBuriedEntities(). Do not edit; original header follows.
// Leapforge Workshop — sixty authored blueprints and deterministic reference inputs.
// REFERENCES below was generated at author time with findReachability(), then every entry
// was replayed through replayReference(). No solving is performed during normal startup.
import { COLS, ROWS, DEFAULT_PHYSICS, validateLevel, replayReference, findReachability } from '../../js/physics.js';
import { EXPANSION_REFERENCES } from './expansion-references-before-20261205.mjs';

const row = (fill = '.') => fill.repeat(COLS);
function blueprint(index, name, hint, physics = {}) {
  const tiles = Array.from({ length: ROWS }, (_, y) => y >= 20 ? row('#') : row());
  return {
    v: 1, id: `official-${String(index).padStart(2, '0')}`, name, hint, tiles,
    entities: [{ type: 'spawn', x: 2, y: 19 }, { type: 'goal', x: 37, y: 19 }],
    physics: { ...DEFAULT_PHYSICS, ...physics }
  };
}
function put(l, x, y, ch) {
  const r = l.tiles[y];
  l.tiles[y] = r.slice(0, x) + ch + r.slice(x + 1);
}
function fill(l, x0, y0, x1, y1, ch) {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(l, x, y, ch);
}
function gap(l, x, w) { fill(l, x, 19, x + w - 1, 21, '.'); }
function wall(l, x, h, ch = '#') { fill(l, x, 20 - h, x, 19, ch); }
function fullWall(l, x) { fill(l, x, 0, x, 19, '#'); }
function add(l, type, x, y = 19, extra = {}) { l.entities.push({ type, x, y, ...extra }); }
function coins(l, xs, y = 19) { for (const x of xs) add(l, 'coin', x, y); }
function hill(l, x, width = 4) {
  put(l, x, 19, '/');
  fill(l, x + 1, 19, x + width, 19, '#');
  put(l, x + width + 1, 19, '\\');
}
function oneWayBridge(l, x, w) {
  gap(l, x, w);
  fill(l, x, 19, x + w - 1, 19, '=');
}
function stairs(l, x, heights, ch = '#') {
  heights.forEach((h, i) => wall(l, x + i, h, ch));
}

function buildOfficialLevels() {
  const all = [];
  let l;
  // 1–10: each lesson introduces exactly one important new idea before combining them.
  l = blueprint(1, '第一步', '按住 → / D 向右移动，收集金币并走进终点门'); coins(l, [6, 12, 20, 29]); all.push(l);
  l = blueprint(2, '越过刻度', '按 空格 / W / ↑ 跳跃；短墙是第一道练习题'); wall(l, 14, 1); coins(l, [7, 14, 25]); all.push(l);
  l = blueprint(3, '留空一格', '在空中继续按方向键，跨过两格宽的缺口'); gap(l, 13, 2); coins(l, [8, 13, 16, 27]); all.push(l);
  l = blueprint(4, '单向桥', '从下方跳上青色单向板；按 ↓ 可穿过板面下落'); oneWayBridge(l, 12, 6); coins(l, [10, 14, 18, 27]); all.push(l);
  l = blueprint(5, '斜面读法', '斜面会连续改变高度，无需每一格都起跳'); hill(l, 11, 4); coins(l, [8, 13, 18, 26]); add(l, 'coin', 13, 18); all.push(l);
  l = blueprint(6, '弹簧常数', '落在橙色弹簧上获得更高初速度，翻越高墙'); add(l, 'spring', 13, 19, { power: 680 }); wall(l, 18, 5); coins(l, [9, 13, 22, 29]); all.push(l);
  l = blueprint(7, '从上而下', '下落时踩中巡逻机可将其击毁，并反弹得分'); add(l, 'enemy', 15, 19, { dir: 1, range: 2 }); coins(l, [8, 15, 24, 31]); all.push(l);
  l = blueprint(8, '红色禁区', '尖刺不可踩踏；提前起跳，注意落点'); for (const x of [12, 13, 24, 25]) add(l, 'spike', x); coins(l, [9, 15, 21, 28]); all.push(l);
  l = blueprint(9, '成对空间', '进入蓝色 A 门会从琥珀色 B 门离开；动量保留'); fullWall(l, 21); add(l, 'portalA', 14); add(l, 'portalB', 26); coins(l, [9, 14, 26, 32]); all.push(l);
  l = blueprint(10, '结业蓝图', '组合缺口、斜面、弹簧、巡逻机与尖刺，保持节奏'); gap(l, 8, 2); hill(l, 14, 3); add(l, 'spring', 22, 19, { power: 560 }); wall(l, 26, 3); add(l, 'enemy', 30, 19, { dir: -1, range: 2 }); add(l, 'spike', 34); coins(l, [7, 12, 16, 22, 30, 35]); all.push(l);

  l = blueprint(11, '三级台阶', '逐级起跳比一次猛冲更稳定'); stairs(l, 12, [1, 2, 3, 2, 1]); coins(l, [10, 13, 15, 19, 28]); all.push(l);
  l = blueprint(12, '双缝', '落地后重新按跳；持续按住不会自动连跳'); gap(l, 10, 2); gap(l, 21, 3); coins(l, [8, 13, 19, 26, 32]); all.push(l);
  l = blueprint(13, '橙线弹射', '弹簧能保留水平速度，空中及时修正方向'); add(l, 'spring', 11, 19, { power: 720 }); wall(l, 17, 6); gap(l, 25, 2); coins(l, [8, 12, 20, 29]); all.push(l);
  l = blueprint(14, '门的另一侧', '先跨缺口，再利用传送门穿过实体隔离墙'); gap(l, 9, 3); fullWall(l, 23); add(l, 'portalA', 17); add(l, 'portalB', 28); coins(l, [8, 14, 18, 29, 34]); all.push(l);
  l = blueprint(15, '巡逻时段', '观察巡逻机转向，再选择踩击或从头顶越过'); add(l, 'enemy', 11, 19, { dir: 1, range: 2 }); add(l, 'enemy', 21, 19, { dir: -1, range: 3 }); add(l, 'enemy', 30, 19, { dir: 1, range: 1 }); coins(l, [8, 16, 25, 34]); all.push(l);
  l = blueprint(16, '板上巡逻', '单向板能托住你；下落踩击可清除巡逻机'); oneWayBridge(l, 13, 8); add(l, 'enemy', 26, 19, { dir: -1, range: 2 }); coins(l, [10, 15, 19, 25, 32]); all.push(l);
  l = blueprint(17, '悬崖切面', '深色悬崖与实体方块碰撞相同，但边缘更易辨认'); stairs(l, 10, [1, 2, 2, 3], 'C'); gap(l, 23, 2); wall(l, 30, 2, 'C'); coins(l, [9, 13, 20, 27, 34]); all.push(l);
  l = blueprint(18, '起伏标尺', '顺斜面助跑，再跨过坡后的缺口'); hill(l, 8, 4); gap(l, 19, 3); hill(l, 27, 3); coins(l, [10, 15, 21, 29, 34]); all.push(l);
  l = blueprint(19, '针刺走廊', '用单向板越过密集尖刺，落下前观察安全区'); for (const x of [11, 12, 13, 14, 15, 16, 17]) add(l, 'spike', x); fill(l, 11, 18, 17, 18, '='); gap(l, 26, 2); coins(l, [9, 14, 22, 30]); all.push(l);
  l = blueprint(20, '空间折页', '传送后立刻调整落点，避开出口旁的巡逻机'); fullWall(l, 19); add(l, 'portalA', 13); add(l, 'portalB', 25); add(l, 'enemy', 29, 19, { dir: 1, range: 2 }); gap(l, 33, 2); coins(l, [10, 14, 26, 32, 36]); all.push(l);

  l = blueprint(21, '低重力试验', '较低重力带来更长滞空；提前松开方向键', { gravity: 1050, jump: 450, speed: 190 }); gap(l, 11, 3); gap(l, 23, 3); wall(l, 31, 2); coins(l, [9, 13, 20, 25, 34]); all.push(l);
  l = blueprint(22, '重核车间', '高重力缩短滞空，更强的跳跃初速度补偿高度', { gravity: 1900, jump: 560, speed: 200 }); wall(l, 12, 2); gap(l, 19, 3); add(l, 'spike', 27); coins(l, [10, 14, 21, 29, 34]); all.push(l);
  l = blueprint(23, '高速公差', '高速下提早起跳，空中反向输入可以刹车', { speed: 235, jump: 490 }); gap(l, 9, 3); add(l, 'enemy', 18, 19, { dir: -1, range: 2 }); gap(l, 27, 3); coins(l, [8, 14, 22, 31]); all.push(l);
  l = blueprint(24, '双重弹射', '连续利用两枚弹簧越过两段高墙'); add(l, 'spring', 11, 19, { power: 700 }); wall(l, 14, 5); add(l, 'spring', 23, 19, { power: 700 }); wall(l, 27, 5); coins(l, [8, 12, 18, 23, 32]); all.push(l);
  l = blueprint(25, '蓝琥珀回路', '传送门之后仍有挑战：落点、敌人和缺口'); fullWall(l, 17); add(l, 'portalA', 11); add(l, 'portalB', 22); add(l, 'enemy', 26, 19, { dir: -1, range: 2 }); gap(l, 31, 3); coins(l, [9, 12, 23, 29, 35]); all.push(l);
  l = blueprint(26, '折返阶梯', '悬崖台阶与高低差要求控制每次落点'); stairs(l, 9, [1, 2, 3, 2, 1], 'C'); wall(l, 21, 2); stairs(l, 28, [2, 1], '#'); add(l, 'spike', 24); coins(l, [8, 12, 19, 26, 32]); all.push(l);
  l = blueprint(27, '斜面与红区', '坡顶起跳可扩大安全窗口'); hill(l, 7, 4); for (const x of [17, 18, 19]) add(l, 'spike', x); hill(l, 24, 4); add(l, 'enemy', 33, 19, { dir: -1, range: 1 }); coins(l, [9, 14, 20, 27, 35]); all.push(l);
  l = blueprint(28, '浮板跨距', '单向板之间需要连续两次主动跳跃'); oneWayBridge(l, 9, 5); gap(l, 20, 3); fill(l, 20, 18, 22, 18, '='); gap(l, 29, 2); coins(l, [8, 12, 18, 21, 28, 34]); all.push(l);
  l = blueprint(29, '总装压力测试', '多种机关连续出现，别在空中慌乱换向'); gap(l, 7, 2); wall(l, 13, 2); add(l, 'spring', 18, 19, { power: 680 }); wall(l, 23, 5); add(l, 'enemy', 28, 19, { dir: 1, range: 2 }); for (const x of [33, 34]) add(l, 'spike', x); coins(l, [7, 12, 18, 26, 31, 36]); all.push(l);
  l = blueprint(30, '跃铸终稿', '最终蓝图：读地形、用弹簧、穿门并安全落地'); hill(l, 6, 3); gap(l, 13, 2); add(l, 'spring', 18, 19, { power: 720 }); fullWall(l, 23); add(l, 'portalA', 20); add(l, 'portalB', 27); add(l, 'enemy', 30, 19, { dir: -1, range: 2 }); gap(l, 33, 2); coins(l, [8, 12, 18, 21, 28, 32, 36]); all.push(l);

  // 31–60: longer combinations, tighter recovery windows and broader physics tuning.
  l = blueprint(31, '双线节拍', '墙与缺口交替出现，每次落地都要准备下一次起跳', { speed: 195 }); gap(l, 7, 2); wall(l, 13, 1); gap(l, 19, 3); wall(l, 28, 2); coins(l, [7, 13, 20, 28, 34]); all.push(l);
  l = blueprint(32, '悬崖连阶', '攀上深色台阶，跨过断层后控制高差落点'); stairs(l, 6, [1, 2, 3, 2], 'C'); gap(l, 17, 3); wall(l, 26, 2, 'C'); add(l, 'spike', 31); coins(l, [7, 10, 18, 26, 34]); all.push(l);
  l = blueprint(33, '浮空走廊', '借高单向板越过刺阵，随后连续跨越两处缺口'); for (let x = 10; x <= 15; x++) add(l, 'spike', x); fill(l, 10, 18, 15, 18, '='); gap(l, 22, 3); oneWayBridge(l, 30, 4); coins(l, [8, 12, 20, 25, 32, 36]); all.push(l);
  l = blueprint(34, '弹越双重门', '先弹越高墙，再借成对传送门穿过隔离结构'); add(l, 'spring', 9, 19, { power: 700 }); wall(l, 14, 5); fullWall(l, 25); add(l, 'portalA', 20); add(l, 'portalB', 29); gap(l, 33, 2); coins(l, [8, 10, 17, 21, 29, 35]); all.push(l);
  l = blueprint(35, '低轨巡逻', '巡逻机与红区交错，选择踩击或留出完整跳跃距离'); add(l, 'enemy', 10, 19, { dir: 1, range: 2 }); add(l, 'spike', 15); add(l, 'spike', 16); add(l, 'enemy', 22, 19, { dir: -1, range: 2 }); add(l, 'spike', 28); add(l, 'enemy', 32, 19, { dir: 1, range: 1 }); coins(l, [8, 12, 18, 24, 30, 35]); all.push(l);
  l = blueprint(36, '轻羽长跨', '低重力延长滞空，宽缺口后接连续坡面', { gravity: 950, jump: 440, speed: 200 }); gap(l, 9, 4); gap(l, 22, 4); hill(l, 30, 3); coins(l, [8, 12, 20, 25, 31, 35]); all.push(l);
  l = blueprint(37, '重锤短窗', '高重力要求果断起跳，高初速度只补偿高度不延长等待', { gravity: 2050, jump: 610, speed: 190 }); gap(l, 10, 3); wall(l, 17, 2); gap(l, 23, 3); add(l, 'spike', 30); add(l, 'spike', 31); coins(l, [8, 12, 18, 25, 32, 35]); all.push(l);
  l = blueprint(38, '极速折线', '高速穿越缺口与巡逻线，提前决定每次起跳位置', { speed: 255, jump: 510, gravity: 1600 }); gap(l, 7, 3); wall(l, 15, 2); add(l, 'enemy', 21, 19, { dir: -1, range: 1 }); gap(l, 27, 4); add(l, 'spike', 34); coins(l, [8, 14, 20, 25, 30, 36]); all.push(l);
  l = blueprint(39, '门后弹床', '传送只解决隔离墙，出口后的弹簧与高墙仍需处理'); fullWall(l, 16); add(l, 'portalA', 11); add(l, 'portalB', 21); add(l, 'spring', 25, 19, { power: 740 }); wall(l, 30, 6); gap(l, 34, 2); coins(l, [9, 12, 22, 25, 31, 36]); all.push(l);
  l = blueprint(40, '十构总装', '坡面、缺口、浮板、弹簧和巡逻机组成第一段综合考核'); hill(l, 5, 3); gap(l, 12, 3); oneWayBridge(l, 20, 5); add(l, 'spring', 28, 19, { power: 690 }); wall(l, 32, 4); add(l, 'enemy', 35, 19, { dir: -1, range: 1 }); coins(l, [7, 13, 18, 22, 28, 34, 36]); all.push(l);

  l = blueprint(41, '折页高差', '先读悬崖台阶，再从门后落点跨越大缝'); stairs(l, 5, [1, 2, 3, 2], 'C'); fullWall(l, 20); add(l, 'portalA', 14); add(l, 'portalB', 25); gap(l, 30, 3); add(l, 'enemy', 28, 19, { dir: -1, range: 1 }); coins(l, [7, 11, 15, 26, 29, 34]); all.push(l);
  l = blueprint(42, '双弹簧矩阵', '两段高墙之间夹着缺口，弹射后的水平修正同样重要'); add(l, 'spring', 8, 19, { power: 720 }); wall(l, 12, 6); gap(l, 17, 3); add(l, 'spring', 24, 19, { power: 760 }); wall(l, 29, 7); add(l, 'spike', 34); add(l, 'spike', 35); coins(l, [8, 14, 19, 24, 31, 36]); all.push(l);
  l = blueprint(43, '浮板坠道', '不同高度的单向板连续承托，离开板面后立刻面对巡逻机'); oneWayBridge(l, 7, 5); gap(l, 16, 7); fill(l, 16, 18, 22, 18, '='); for (let x = 17; x <= 21; x++) add(l, 'spike', x); add(l, 'enemy', 27, 19, { dir: 1, range: 2 }); gap(l, 32, 3); coins(l, [8, 14, 18, 24, 28, 34]); all.push(l);
  l = blueprint(44, '羽毛远距', '极低重力与较慢跳跃形成长弧线，别过早反向刹车', { gravity: 800, jump: 420, speed: 170 }); gap(l, 6, 5); gap(l, 18, 5); gap(l, 30, 4); coins(l, [7, 10, 17, 21, 28, 33, 36]); all.push(l);
  l = blueprint(45, '重核精密线', '高重力和高速度压缩反应窗口，短墙会改变下一次起跳节奏', { gravity: 2200, jump: 630, speed: 215 }); gap(l, 8, 2); wall(l, 13, 2); gap(l, 17, 3); add(l, 'spike', 23); gap(l, 26, 3); wall(l, 32, 2); coins(l, [8, 13, 19, 24, 28, 33, 36]); all.push(l);
  l = blueprint(46, '超高速跨距', '最高速蓝图的连续四格缺口，巡逻机封住舒适落点', { speed: 275, jump: 540, gravity: 1650 }); gap(l, 6, 4); add(l, 'enemy', 14, 19, { dir: -1, range: 1 }); gap(l, 18, 4); add(l, 'enemy', 25, 19, { dir: 1, range: 1 }); gap(l, 29, 4); coins(l, [7, 12, 16, 20, 26, 31, 36]); all.push(l);
  l = blueprint(47, '坡顶红区', '三组坡面之间布置尖刺，利用坡顶高度扩大安全窗口'); hill(l, 4, 4); for (const x of [12, 13, 14]) add(l, 'spike', x); hill(l, 17, 4); hill(l, 27, 3); add(l, 'enemy', 34, 19, { dir: -1, range: 1 }); coins(l, [6, 9, 15, 19, 24, 29, 35]); all.push(l);
  l = blueprint(48, '空间弹射序列', '坡后与缺口之后穿门，再用出口弹簧翻越高墙'); hill(l, 5, 3); gap(l, 12, 3); fullWall(l, 22); add(l, 'portalA', 17); add(l, 'portalB', 27); add(l, 'spring', 30, 19, { power: 720 }); wall(l, 34, 5); coins(l, [7, 13, 18, 28, 30, 35, 36]); all.push(l);
  l = blueprint(49, '深崖弹射', '悬崖台阶、断层、高墙与巡逻机要求连续恢复节奏'); stairs(l, 5, [1, 2, 3, 4, 3], 'C'); gap(l, 15, 3); add(l, 'spring', 22, 19, { power: 700 }); wall(l, 26, 5); add(l, 'enemy', 31, 19, { dir: 1, range: 1 }); add(l, 'spike', 34); coins(l, [7, 10, 16, 22, 28, 32, 36]); all.push(l);
  l = blueprint(50, '半程总装', '浮板接传送，传送后立刻弹射并处理终点前巡逻机', { speed: 205 }); gap(l, 6, 2); oneWayBridge(l, 12, 5); fullWall(l, 23); add(l, 'portalA', 19); add(l, 'portalB', 27); add(l, 'spring', 30, 19, { power: 680 }); wall(l, 33, 4); add(l, 'enemy', 35, 19, { dir: -1, range: 1 }); coins(l, [7, 13, 18, 20, 28, 30, 34, 36]); all.push(l);

  l = blueprint(51, '窄窗连跳', '五处缺口没有长休息段，保持输入节拍而非按住跳跃', { speed: 220, jump: 500 }); gap(l, 5, 2); gap(l, 11, 3); gap(l, 18, 2); gap(l, 24, 3); gap(l, 31, 3); coins(l, [6, 12, 17, 21, 26, 30, 34, 36]); all.push(l);
  l = blueprint(52, '重核刺阵', '短墙分割多组尖刺，高重力下必须准确选择落点', { gravity: 2000, jump: 600, speed: 200 }); for (const x of [8, 9, 15, 16, 17, 25, 26]) add(l, 'spike', x); wall(l, 12, 1); wall(l, 21, 2); gap(l, 30, 3); coins(l, [7, 11, 14, 19, 23, 28, 33, 36]); all.push(l);
  l = blueprint(53, '高板接力', '高低浮板交替承托，末端尖刺与巡逻机限制直接落地'); oneWayBridge(l, 6, 4); gap(l, 14, 5); fill(l, 14, 18, 18, 18, '='); oneWayBridge(l, 24, 4); add(l, 'spike', 30); add(l, 'spike', 31); add(l, 'enemy', 34, 19, { dir: -1, range: 1 }); coins(l, [7, 12, 16, 22, 25, 29, 33, 36]); all.push(l);
  l = blueprint(54, '弹射回廊', '高墙与墙后缺口连续出现，第二次弹射力度更强'); add(l, 'spring', 6, 19, { power: 750 }); wall(l, 10, 6); gap(l, 15, 3); add(l, 'spring', 21, 19, { power: 800 }); wall(l, 26, 7); add(l, 'enemy', 31, 19, { dir: 1, range: 1 }); gap(l, 34, 2); coins(l, [6, 12, 16, 21, 28, 32, 36]); all.push(l);
  l = blueprint(55, '门后三项', '传送出口之后连续安排缺口、巡逻机和坡面'); fullWall(l, 18); add(l, 'portalA', 12); add(l, 'portalB', 24); gap(l, 27, 3); add(l, 'enemy', 31, 19, { dir: -1, range: 1 }); hill(l, 33, 2); coins(l, [9, 13, 23, 25, 28, 32, 35]); all.push(l);
  l = blueprint(56, '轻风高速', '低重力叠加高速，五格宽跨距中还要避开巡逻落点', { gravity: 900, jump: 450, speed: 265 }); gap(l, 7, 5); add(l, 'enemy', 15, 19, { dir: 1, range: 1 }); gap(l, 19, 5); add(l, 'enemy', 27, 19, { dir: -1, range: 1 }); gap(l, 31, 4); coins(l, [8, 13, 17, 21, 26, 29, 34, 36]); all.push(l);
  l = blueprint(57, '悬崖大师线', '攀崖、跨缝、弹越高墙，最后从坡面跃过终点前尖刺'); stairs(l, 4, [1, 2, 3, 4], 'C'); gap(l, 13, 3); add(l, 'spring', 19, 19, { power: 760 }); wall(l, 24, 7); hill(l, 29, 3); add(l, 'spike', 35); coins(l, [6, 9, 14, 19, 26, 30, 34, 36]); all.push(l);
  l = blueprint(58, '机关矩阵', '坡面、红区、浮板、传送和弹簧依次组合，没有单一万能节拍'); gap(l, 5, 2); hill(l, 10, 3); add(l, 'spike', 16); add(l, 'spike', 17); oneWayBridge(l, 21, 4); fullWall(l, 29); add(l, 'portalA', 26); add(l, 'portalB', 31); add(l, 'spring', 33, 19, { power: 650 }); wall(l, 35, 4); coins(l, [6, 12, 18, 22, 26, 31, 33, 36]); all.push(l);
  l = blueprint(59, '终线预审', '高速三段缺口配短墙与巡逻机，末端红区要求保留主动跳跃', { speed: 250, gravity: 1700, jump: 540 }); gap(l, 6, 3); wall(l, 12, 2); gap(l, 16, 3); add(l, 'enemy', 22, 19, { dir: -1, range: 1 }); wall(l, 24, 2); gap(l, 28, 3); add(l, 'spike', 33); add(l, 'spike', 34); add(l, 'enemy', 35, 19, { dir: 1, range: 1 }); coins(l, [7, 12, 17, 21, 25, 29, 32, 36]); all.push(l);
  l = blueprint(60, '跃铸大师', '大师终稿：坡、浮板、弹射、传送、断层、巡逻与红区连续验收', { speed: 240, gravity: 1650, jump: 520 }); hill(l, 4, 3); oneWayBridge(l, 10, 3); add(l, 'spring', 16, 19, { power: 740 }); wall(l, 20, 6); fullWall(l, 27); add(l, 'portalA', 24); add(l, 'portalB', 30); gap(l, 32, 2); add(l, 'enemy', 34, 19, { dir: -1, range: 1 }); add(l, 'spike', 36); coins(l, [6, 11, 15, 16, 22, 25, 30, 34, 36]); all.push(l);
  return all.map(level => validateLevel(level));
}

// [button mask, frame count]; bits: left=1, right=2, jump=4, down=8.
const REFERENCES = [[[2,120],[2,120],[2,30]],[[2,84],[6,6],[2,120],[2,60]],[[2,90],[6,6],[2,120],[2,54]],[[2,78],[6,6],[2,30],[10,6],[6,6],[2,120],[2,24]],[[2,72],[4,6],[2,42],[6,6],[2,30],[6,6],[2,30],[6,6],[2,78]],[[2,120],[2,120],[2,30]],[[2,102],[6,6],[2,120],[2,42]],[[2,72],[6,6],[2,84],[6,6],[2,102]],[[2,120],[2,54]],[[2,48],[6,6],[2,42],[6,6],[2,120],[6,6],[2,18],[1,12],[2,6],[6,6],[2,24]],[[2,72],[6,6],[2,12],[1,6],[4,6],[2,120],[2,66]],[[2,66],[6,6],[2,78],[6,6],[2,114]],[[2,1],[6,1],[2,36],[6,1],[2,76],[6,1],[2,50],[6,1],[2,36],[6,1],[2,36],[6,1],[2,29]],[[2,60],[6,6],[2,114]],[[2,72],[6,6],[2,48],[4,6],[2,78],[6,6],[2,60]],[[2,90],[6,6],[2,42],[10,6],[6,6],[2,42],[6,6],[2,72]],[[2,54],[6,6],[2,18],[6,6],[2,90],[6,6],[2,36],[6,6],[2,66]],[[2,48],[6,6],[2,84],[6,6],[2,48],[6,6],[2,36],[6,6],[2,30]],[[2,60],[6,6],[2,48],[10,6],[2,6],[6,6],[2,30],[6,6],[2,30],[6,6],[2,66]],[[2,78],[6,6],[2,24],[6,6],[2,24],[1,6],[6,6],[2,30]],[[2,72],[6,6],[2,42],[6,6],[2,30],[1,12],[2,12],[6,6],[2,42],[6,6],[2,60]],[[2,66],[6,6],[2,24],[6,6],[2,24],[1,6],[6,6],[2,48],[6,6],[2,24],[6,6],[2,42]],[[2,48],[6,6],[2,30],[6,6],[2,30],[6,6],[2,24],[1,12],[2,6],[6,6],[2,54]],[[2,120],[6,6],[2,96],[6,6],[2,42]],[[2,78],[6,6],[2,54],[6,6],[2,36]],[[2,48],[6,6],[2,12],[1,6],[4,6],[2,78],[6,6],[2,24],[1,6],[6,6],[2,30],[6,6],[2,30],[6,6],[2,48]],[[2,42],[6,6],[2,42],[6,6],[2,18],[1,12],[6,6],[2,60],[6,6],[2,42],[6,6],[2,48]],[[2,60],[6,6],[2,24],[10,6],[2,48],[6,6],[2,66],[6,6],[2,48]],[[2,42],[6,6],[2,30],[6,6],[2,120],[2,36],[6,6],[2,36]],[[2,30],[6,6],[2,54],[6,6],[2,72],[1,6],[4,6],[1,6],[2,30],[6,6],[2,48]]];

const ALL_REFERENCES = [...REFERENCES, ...EXPANSION_REFERENCES];

/** The frozen pre-change table (60 levels with their old reference inputs), used as the AC-L1 calibration fixture. */
export const OLD_OFFICIAL_LEVELS = buildOfficialLevels().map((level, index) => {
  const ref = ALL_REFERENCES[index];
  return ref ? Object.freeze({ ...level, ref }) : level;
});

