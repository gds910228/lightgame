// Tiltmaze Workshop — exactly twenty authored mechanical maze blueprints.
// Geometry is data only; all solutions execute in the production MazeEngine.
import { COLS, ROWS, DEFAULT_PHYSICS, cloneLevel, validateLevel, replayPath, findPath } from './physics.js';
import { REFERENCES } from './references.js';

const row = code => code.repeat(COLS);
function base(index, name, hint, par = 20, physics = {}) {
  const grid = Array.from({ length: ROWS }, (_, y) => y === 0 || y === ROWS - 1 ? row('w') : `w${'f'.repeat(COLS - 2)}w`);
  return {
    v: 1, id: `official-${String(index).padStart(2, '0')}`, name, hint, grid,
    items: [{ type: 'start', x: 80, y: 288 }, { type: 'goal', x: 880, y: 288 }],
    par, physics: { ...DEFAULT_PHYSICS, timeLimit: 90, ...physics }
  };
}
function put(level, x, y, code) {
  const source = level.grid[y]; level.grid[y] = source.slice(0, x) + code + source.slice(x + 1);
}
function fill(level, x, y, w, h, code) { for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) put(level, xx, yy, code); }
function wall(level, x, y, w = 1, h = 1) { fill(level, x, y, w, h, 'w'); }
function hazard(level, x, y, w = 1, h = 1) { fill(level, x, y, w, h, 'h'); }
function voidRect(level, x, y, w = 1, h = 1) { fill(level, x, y, w, h, '.'); }
function startGoal(level, sx, sy, gx, gy) {
  Object.assign(level.items.find(item => item.type === 'start'), { x: (sx + 0.5) * TILE, y: (sy + 0.5) * TILE });
  Object.assign(level.items.find(item => item.type === 'goal'), { x: (gx + 0.5) * TILE, y: (gy + 0.5) * TILE });
}
const TILE = 32;
function portalPair(level, ax, ay, bx, by, prefix = 'p') {
  level.items.push({ type: 'portal', id: `${prefix}a`, pair: `${prefix}b`, x: ax, y: ay }, { type: 'portal', id: `${prefix}b`, pair: `${prefix}a`, x: bx, y: by });
}
function gate(level, id, x, y, w, h, dir) { level.items.push({ type: 'gate', id, x, y, w, h, dir }); }
function mover(level, id, ax, ay, bx, by, w = 28, h = 64, speed = 70, phase = 0) {
  level.items.push({ type: 'mover', id, ax, ay, bx, by, w, h, speed, phase });
}

export function buildOfficialLevels() {
  const all = [];
  let l;
  l = base(1, '初次倾斜', '按住 → / D 施加向东倾斜；松键回中立，利用摩擦停在终点', 16); all.push(l);
  l = base(2, '惯性绕柱', '中央隔离墙下方留有通道；提前反向倾斜可以刹车', 24); wall(l, 14, 1, 2, 12); all.push(l);
  l = base(3, '折线回廊', '先向北绕过上墙，再向南穿下墙，斜向输入可组合两轴', 34); wall(l, 9, 6, 1, 11); wall(l, 20, 1, 1, 11); startGoal(l, 2, 9, 27, 8); all.push(l);
  l = base(4, '琥珀齿区', '危险区会立即终止本轮；从上方安全地板绕行', 26); hazard(l, 11, 6, 8, 6); all.push(l);
  l = base(5, '断桥视线', '深蓝虚空不可承托小球，沿两段狭窄地板桥通过', 30); voidRect(l, 10, 1, 3, 16); fill(l, 10, 3, 3, 2, 'f'); voidRect(l, 19, 1, 3, 16); fill(l, 19, 12, 3, 2, 'f'); all.push(l);
  l = base(6, '成对空间', '进入青色 A 门会从琥珀色 B 门离开；动量保留且有冷却', 24); wall(l, 15, 1, 1, 16); portalPair(l, 384, 288, 592, 288); all.push(l);
  l = base(7, '顺向东门', '箭头向东的单向门只允许从左向右穿越，逆向会被实体阻挡', 24); wall(l, 15, 1, 1, 7); wall(l, 15, 10, 1, 7); gate(l, 'east', 490, 256, 12, 64, 0); all.push(l);
  l = base(8, '逆向西门', '这次从右向左出发；观察箭头，而不是把它当普通墙', 24); wall(l, 14, 1, 1, 7); wall(l, 14, 10, 1, 7); gate(l, 'west', 458, 256, 12, 64, 2); startGoal(l, 27, 9, 2, 9); all.push(l);
  l = base(9, '巡轨挡板', '移动挡板按固定端点、速度和相位往返；时间与位置同属模拟状态', 28); wall(l, 15, 1, 1, 6); wall(l, 15, 11, 1, 6); mover(l, 'lift', 496, 224, 496, 352, 30, 70, 82, 0.12); all.push(l);
  l = base(10, '双轴工位', '两台不同相位的移动平台构成可重复的时间窗口', 34); wall(l, 10, 1, 1, 12); wall(l, 20, 5, 1, 12); mover(l, 'north', 336, 416, 336, 496, 32, 54, 92, 0); mover(l, 'south', 656, 80, 656, 160, 32, 54, 76, 0.45); all.push(l);
  l = base(11, '门后单行线', '先穿过成对空间，再按箭头方向通过单向门', 32); wall(l, 13, 1, 1, 16); wall(l, 21, 1, 1, 7); wall(l, 21, 10, 1, 7); portalPair(l, 320, 288, 528, 288); gate(l, 'exit', 682, 256, 12, 64, 0); all.push(l);
  l = base(12, '热源巡轨', '危险齿区收窄通道，移动挡板要求控制接近速度', 34); hazard(l, 13, 1, 4, 6); hazard(l, 13, 11, 4, 6); mover(l, 'shuttle', 384, 240, 640, 240, 64, 30, 96, 0.25); all.push(l);
  l = base(13, '三段错位', '三道错位墙要求连续的南北换向，观察动量而不是猛按到底', 42); wall(l, 7, 1, 1, 13); wall(l, 14, 4, 1, 13); wall(l, 22, 1, 1, 13); startGoal(l, 2, 3, 27, 14); all.push(l);
  l = base(14, '低摩实验', '较低摩擦让滑行更长；提前回中立或反向刹车', 24, { friction: 0.55, timeLimit: 90 }); wall(l, 13, 5, 4, 8); all.push(l);
  l = base(15, '高摩刹车站', '高摩擦更快消去动量，适合细修短廊中的入弯', 34, { friction: 1.8, tilt: 410, timeLimit: 90 }); wall(l, 9, 1, 2, 12); wall(l, 19, 5, 2, 12); all.push(l);
  l = base(16, '双门冷却', '传送后冷却会持续倒数；离开出口再折返不会瞬间来回跳动', 38); wall(l, 12, 1, 1, 16); wall(l, 22, 1, 1, 16); portalPair(l, 288, 176, 496, 400, 'a'); portalPair(l, 592, 176, 752, 400, 'b'); all.push(l);
  l = base(17, '方向双闸', '两道东行门都必须按顺序穿越；从右侧折返会被实体阻挡', 16); wall(l, 12, 1, 1, 7); wall(l, 12, 10, 1, 7); gate(l, 'firstEast', 394, 256, 12, 64, 0); wall(l, 19, 1, 1, 7); wall(l, 19, 10, 1, 7); gate(l, 'secondEast', 618, 256, 12, 64, 0); startGoal(l, 2, 9, 27, 9); all.push(l);
  l = base(18, '相位矩阵', '三台挡板的相位固定；同一份输入每次都会得到同一条轨迹', 46); mover(l, 'm1', 320, 160, 320, 416, 34, 70, 84, 0); mover(l, 'm2', 496, 416, 496, 160, 34, 70, 72, 0.33); mover(l, 'm3', 672, 160, 672, 416, 34, 70, 96, 0.66); hazard(l, 14, 7, 2, 4); all.push(l);
  l = base(19, '机关总装', '组合危险区、传送门、单向门和巡轨挡板；可随时 R 重置时间轴', 52); hazard(l, 8, 4, 3, 3); wall(l, 13, 1, 1, 16); portalPair(l, 336, 288, 528, 288); wall(l, 22, 1, 1, 6); wall(l, 22, 11, 1, 6); mover(l, 'press', 624, 192, 624, 384, 34, 64, 88, 0.2); gate(l, 'finalEast', 714, 256, 12, 64, 0); all.push(l);
  l = base(20, '重力迷宫终稿', '最终综合蓝图：读方向、等窗口、保留刹车余量，真实进入终点才完成', 60, { tilt: 370, friction: 1.05, timeLimit: 110 }); wall(l, 7, 1, 1, 12); hazard(l, 10, 2, 3, 3); wall(l, 14, 1, 1, 16); portalPair(l, 368, 400, 544, 176); mover(l, 'coreA', 624, 160, 624, 416, 34, 66, 88, 0.15); wall(l, 23, 1, 1, 6); wall(l, 23, 11, 1, 6); gate(l, 'masterEast', 746, 256, 12, 64, 0); mover(l, 'coreB', 816, 192, 816, 384, 28, 58, 72, 0.6); startGoal(l, 2, 9, 27, 9); all.push(l);
  // Par targets are tuned from the final measured replays, with a small learning allowance.
  const parTargets = [6, 10, 14, 9, 14, 6, 6, 6, 8, 14, 6, 8, 18, 9, 15, 11, 7, 12, 7, 12];
  return all.map((level, index) => validateLevel({ ...level, par: parTargets[index] }));
}

export const OFFICIAL_LEVELS = buildOfficialLevels().map((level, index) => {
  const ref = REFERENCES[index];
  return Object.freeze(ref ? { ...level, ref: ref.map(run => [...run]) } : level);
});
export function bareOfficialLevel(index) { const level = cloneLevel(OFFICIAL_LEVELS[index]); delete level.ref; return level; }
export function validateOfficialLevels() {
  if (OFFICIAL_LEVELS.length !== 20) throw new Error(`官方关卡数量应为 20，实际 ${OFFICIAL_LEVELS.length}`);
  return OFFICIAL_LEVELS.map((level, index) => {
    const sampled = findPath(level, { maxNodes: 1 });
    const replay = replayPath(level, level.ref || []);
    return {
      index, id: level.id, name: level.name, par: level.par, ok: sampled.ok && replay.ok,
      path: replay.path || [], frames: replay.frames, seconds: replay.frames / 60,
      tilts: replay.world?.tiltCount || 0, eventCounts: replay.eventCounts || {}, reason: replay.reason
    };
  });
}
