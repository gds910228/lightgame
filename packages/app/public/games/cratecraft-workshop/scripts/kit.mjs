// Cratecraft Workshop —— Node 侧共享纯工具（无 DOM、无第三方依赖）。
// 供 scripts/generate-levels.mjs、audit-levels.mjs、solver-differential.mjs 复用；运行时 js/ 不得引用。
// 约定：所有函数都是确定性的——随机数只来自显式传入的 rng，同一 seeds 得到同一结果，以便固定种子复现。
import { createState, reduceMove, solveLevel as productionSolve } from '../js/logic.js';

/** Mulberry32 风格的 uint32 PRNG：返回 [0, 1) 浮点。 */
export function rng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 上 / 右 / 下 / 左 四个方向。 */
export const DIR4 = [[0, -1], [1, 0], [0, 1], [-1, 0]];

/**
 * 墙型模板：返回内部区域（W×H，不含外圈）里要放墙的格子下标数组。
 * style：none 无内墙 | pillars 等距立柱 | bars 带门洞的横隔断 | rooms 带门洞的十字隔断 | mirror 镜像线段 | rot 旋转对称线段 | scatter 随机短线
 */
export function wallPattern(random, W, H, style, density) {
  const cells = new Set();
  const put = (x, y) => { if (x >= 0 && x < W && y >= 0 && y < H) cells.add(y * W + x); };
  if (style === 'none') return [];
  if (style === 'pillars') {
    for (let y = 2; y < H - 1; y += 3) for (let x = 2; x < W - 1; x += 3) if (random() < 0.8) put(x, y);
    return [...cells];
  }
  if (style === 'bars') {
    // 每隔 2–3 行放一条横隔断，留 1–2 个门洞。
    for (let y = 2; y < H - 1; y += 2 + Math.floor(random() * 2)) {
      const doors = new Set([1 + Math.floor(random() * (W - 2))]);
      if (W >= 9 && random() < 0.5) doors.add(1 + Math.floor(random() * (W - 2)));
      for (let x = 0; x < W; x++) if (!doors.has(x)) put(x, y);
    }
    return [...cells];
  }
  if (style === 'rooms') {
    // 一条竖隔断 + 一条横隔断，各留门洞，把内部分成四个房间。
    const vx = 3 + Math.floor(random() * Math.max(1, W - 6)), hy = 2 + Math.floor(random() * Math.max(1, H - 4));
    for (let y = 0; y < H; y++) if (y !== Math.floor(H / 2)) put(vx, y);
    for (let x = 0; x < W; x++) if (x !== Math.floor(W / 2)) put(x, hy);
    return [...cells];
  }
  const n = Math.round(W * H * density);
  for (let i = 0; i < n; i++) {
    const x = Math.floor(random() * W), y = Math.floor(random() * H), len = 1 + Math.floor(random() * 3), horiz = random() < 0.5;
    for (let k = 0; k < len; k++) {
      const xx = horiz ? x + k : x, yy = horiz ? y : y + k;
      put(xx, yy);
      if (style === 'mirror') put(W - 1 - xx, yy);
      if (style === 'rot') put(W - 1 - xx, H - 1 - yy);
    }
  }
  return [...cells];
}

/** 裁掉四周用不到的墙，只保留一圈边界。 */
export function crop(rows) {
  let x0 = Infinity, x1 = -1, y0 = Infinity, y1 = -1;
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '#') { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }));
  return rows.slice(Math.max(0, y0 - 1), y1 + 2).map(r => r.slice(Math.max(0, x0 - 1), x1 + 2));
}

/** 左右镜像（逐行反转字符）。 */
export function mirrorRows(rows) { return rows.map(row => [...row].reverse().join('')); }

/** 棋盘去重键：自身与左右镜像中字典序较小者。 */
export function boardKey(rows) {
  const a = rows.join('/'), b = mirrorRows(rows).join('/');
  return a < b ? a : b;
}

export function boardStats(rows) {
  let crates = 0, goals = 0, walls = 0, floor = 0;
  for (const row of rows) for (const ch of row) {
    if (ch === '$' || ch === '*') crates++;
    if (ch === '.' || ch === '*' || ch === '+') goals++;
    if (ch === '#') walls++; else floor++;
  }
  return { cols: rows[0].length, rows: rows.length, area: rows[0].length * rows.length, crates, goals, walls, floor };
}

/** 把字符串棋盘包成可交给生产 solveLevel / validateLevel 的关卡对象。 */
export function makeLevel(rows, extra = {}) {
  return { v: 1, id: extra.id || 'generated', name: extra.name || '生成盘', hint: extra.hint || '', rows, par: extra.par || 1, settings: { nodeCap: 50000, animMs: 110, ...(extra.settings || {}) } };
}

/** 从玩家出发的可行走连通区（箱子为障碍）。返回 Set。 */
export function playerRegion(rows, player, crateSet) {
  const W = rows[0].length, H = rows.length, seen = new Set([player]), queue = [player];
  for (let q = 0; q < queue.length; q++) {
    const at = queue[q], x = at % W, y = (at / W) | 0;
    for (const [dx, dy] of DIR4) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const ni = ny * W + nx;
      if (seen.has(ni) || rows[ny][nx] === '#' || crateSet.has(ni)) continue;
      seen.add(ni); queue.push(ni);
    }
  }
  return seen;
}

/** 玩家一开始就到不了的地板格数量（美观项：封闭死角越少越好）。 */
export function unreachableFloor(rows) {
  const W = rows[0].length, H = rows.length;
  let player = -1; const crates = new Set();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const ch = rows[y][x]; if (ch === '@' || ch === '+') player = y * W + x; if (ch === '$' || ch === '*') crates.add(y * W + x); }
  const region = playerRegion(rows, player, crates);
  let n = 0;
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (rows[y][x] !== '#' && !crates.has(i) && !region.has(i)) n++; }
  return n;
}

/**
 * 带方向惯性的逆向拉箱生成：从“全部箱子在目标上”的终局出发，反复把箱子从目标拉远。
 * 拉箱序列反过来读就是一条合法推箱解，所以产物天然可解（仍须由生产求解器复核）。
 * cfg：{ cols, rows, crates, wallCells, minDist, momentum, maxPulls, allowOverlay }
 *   minDist：每只箱子离自己目标的最小曼哈顿距离（数字，或 [lo, hi] 每只箱子随机取）
 * 返回 { rows, pulls } 或 null（没拉够）。
 */
export function generateDirected(random, cfg) {
  const { cols, rows, crates, wallCells = [], momentum = 0.7 } = cfg;
  const W = cols - 2, H = rows - 2;
  const grid = Array.from({ length: H }, () => Array(W).fill(' '));
  for (const i of wallCells) if (i >= 0 && i < W * H) grid[(i / W) | 0][i % W] = '#';
  const free = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (grid[y][x] === ' ') free.push(y * W + x);
  if (free.length < crates * 3 + 2) return null;
  for (let i = free.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [free[i], free[j]] = [free[j], free[i]]; }
  const goals = free.slice(0, crates), playerStart = free[crates];
  const walkable = i => grid[(i / W) | 0][i % W] === ' ';
  const positions = goals.slice(), crateSet = new Set(positions), lastDir = new Array(crates).fill(-1);
  const minDist = positions.map(() => Array.isArray(cfg.minDist) ? cfg.minDist[0] + Math.floor(random() * (cfg.minDist[1] - cfg.minDist[0] + 1)) : cfg.minDist);
  let player = playerStart, total = 0;
  const reachable = from => {
    const seen = new Set([from]), queue = [from];
    for (let qi = 0; qi < queue.length; qi++) {
      const at = queue[qi], x = at % W, y = (at / W) | 0;
      for (const [dx, dy] of DIR4) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const ni = ny * W + nx;
        if (seen.has(ni) || !walkable(ni) || crateSet.has(ni)) continue;
        seen.add(ni); queue.push(ni);
      }
    }
    return seen;
  };
  const maxPulls = cfg.maxPulls || crates * 16;
  for (let step = 0; step < maxPulls; step++) {
    const reach = reachable(player), options = [];
    let allFar = true;
    for (let i = 0; i < crates; i++) {
      const c = positions[i], gx = goals[i] % W, gy = (goals[i] / W) | 0, x = c % W, y = (c / W) | 0;
      const dist = Math.abs(x - gx) + Math.abs(y - gy);
      if (dist >= minDist[i]) continue;
      allFar = false;
      for (let d = 0; d < 4; d++) {
        const [dx, dy] = DIR4[d], px = x + dx, py = y + dy, qx = x + 2 * dx, qy = y + 2 * dy;
        if (px < 0 || py < 0 || px >= W || py >= H || qx < 0 || qy < 0 || qx >= W || qy >= H) continue;
        if (!walkable(py * W + px) || !walkable(qy * W + qx) || crateSet.has(py * W + px) || crateSet.has(qy * W + qx)) continue;
        if (!reach.has(py * W + px)) continue;
        const away = Math.abs(px - gx) + Math.abs(py - gy) - dist;
        let weight = away > 0 ? 3 : away === 0 ? 1 : 0.35;
        if (d === lastDir[i]) weight *= 1 + momentum * 4;
        options.push({ i, d, p: py * W + px, q: qy * W + qx, weight });
      }
    }
    if (allFar || !options.length) break;
    let sum = 0; for (const o of options) sum += o.weight;
    let u = random() * sum, pick = options[0];
    for (const o of options) { u -= o.weight; if (u <= 0) { pick = o; break; } }
    crateSet.delete(positions[pick.i]); positions[pick.i] = pick.p; crateSet.add(pick.p); player = pick.q; lastDir[pick.i] = pick.d; total++;
  }
  if (positions.some((c, i) => Math.abs(c % W - goals[i] % W) + Math.abs(((c / W) | 0) - ((goals[i] / W) | 0)) < minDist[i])) return null;
  const out = grid.map(row => row.map(ch => ch === '#' ? '#' : ' '));
  for (const g of goals) out[(g / W) | 0][g % W] = '.';
  for (const c of positions) { const x = c % W, y = (c / W) | 0; out[y][x] = out[y][x] === '.' ? '*' : '$'; }
  if (!cfg.allowOverlay && out.some(row => row.includes('*'))) return null;
  // 玩家可放在起始连通区的任意格（连通区归一化后等价）：默认放到连通区最靠下的行里最靠左的非目标格，观感更整齐。
  const region = [...reachable(player)].filter(i => out[(i / W) | 0][i % W] === ' ').sort((a, b) => ((b / W) | 0) - ((a / W) | 0) || a - b);
  const start = cfg.playerCell && region.includes(cfg.playerCell) ? cfg.playerCell : region[0];
  if (start === undefined) return null;
  out[(start / W) | 0][start % W] = '@';
  return { rows: ['#'.repeat(cols), ...out.map(r => '#' + r.join('') + '#'), '#'.repeat(cols)].map(r => r), pulls: total, goals, positions };
}

/**
 * 随机盘：随机内墙 + 随机摆放，多数不可解。
 * opts.goalUnderCrate：为 true 时必有一个目标压在箱子下面（得到 *）；箱子数与目标数始终相等。
 * （2026-12-05 修正：旧写法在已配平的盘上再追加一个目标，产出箱子数 ≠ 目标数的非法盘，进求解器会抛校验异常。）
 */
export function randomBoard(random, cols, rows, crates, wallRatio, opts = {}) {
  const W = cols - 2, H = rows - 2, grid = Array.from({ length: H }, () => Array(W).fill(' '));
  const nWalls = Math.round(W * H * wallRatio);
  for (let i = 0; i < nWalls; i++) grid[Math.floor(random() * H)][Math.floor(random() * W)] = '#';
  const free = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (grid[y][x] === ' ') free.push(y * W + x);
  if (free.length < crates * 2 + 2) return null;
  for (let i = free.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [free[i], free[j]] = [free[j], free[i]]; }
  const player = free[0], crateCells = free.slice(1, 1 + crates);
  const goalCells = free.slice(1 + crates, 1 + crates * 2);
  if (opts.goalUnderCrate) goalCells[crates - 1] = crateCells[Math.floor(random() * crates)];
  const draw = (i, ch) => { grid[(i / W) | 0][i % W] = ch; };
  for (const g of goalCells) draw(g, '.');
  for (const c of crateCells) draw(c, grid[(c / W) | 0][c % W] === '.' ? '*' : '$');
  draw(player, grid[(player / W) | 0][player % W] === '.' ? '+' : '@');
  return ['#'.repeat(cols), ...grid.map(r => '#' + r.join('') + '#'), '#'.repeat(cols)];
}

/**
 * 无任何剪枝的穷举参照（小盘地面真值）：只按“箱子集合 + 玩家连通区”归一化状态——这是精确等价，不是剪枝。
 * 不用死格表、不用死锁规则，因此 ok / 最少推动数可以独立印证两个求解器的剪枝都没有误杀。
 * 返回 { ok:true, pushCount } / { ok:false, unresolved:false }（确证不可解）/ { ok:false, unresolved:true }（超出 maxStates，无结论）。
 *
 * 暂存缓冲区单一归属（2026-12-05 修正）：旧写法在枚举同一节点的各个推动时用同一组 par / box 缓冲区去算子节点连通区，
 * 算完第一个子节点后父节点的可达表就被覆盖，后续推动被漏枚举——正是“子节点 flood-fill 覆盖父节点可达表”的老问题。
 * 现在被展开节点独占 parN / boxN / fifoN，子节点独占 parC / boxC / fifoC。
 */
export function solveExhaustive(rows, initial = null, maxStates = 400000) {
  const W = rows[0].length, H = rows.length, size = W * H;
  const wall = new Uint8Array(size), goal = new Uint8Array(size);
  let player0 = -1, goalCount = 0; const crates0 = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const ch = rows[y][x], i = y * W + x;
    if (ch === '#') wall[i] = 1;
    if (ch === '.' || ch === '*' || ch === '+') { goal[i] = 1; goalCount++; }
    if (ch === '$' || ch === '*') crates0.push(i);
    if (ch === '@' || ch === '+') player0 = i;
  }
  const crates = (initial ? [...initial.crates] : crates0).sort((a, b) => a - b), player = initial ? initial.player : player0;
  const parN = new Int32Array(size), boxN = new Uint8Array(size), fifoN = new Int32Array(size);
  const parC = new Int32Array(size), boxC = new Uint8Array(size), fifoC = new Int32Array(size);
  /** 求玩家连通区代表格；显式写入调用方给定的三块缓冲区（par[i]：-2 到不了 / -1 起点 / 其余为来路）。 */
  const region = (start, cs, par, box, fifo) => {
    box.fill(0); for (const c of cs) box[c] = 1;
    par.fill(-2); let head = 0, tail = 0; fifo[tail++] = start; par[start] = -1; let min = start;
    while (head < tail) {
      const at = fifo[head++], x = at % W, y = (at / W) | 0;
      for (const [dx, dy] of DIR4) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const n = ny * W + nx;
        if (par[n] !== -2 || wall[n] || box[n]) continue;
        par[n] = at; fifo[tail++] = n; if (n < min) min = n;
      }
    }
    return min;
  };
  const won = cs => { let n = 0; for (const c of cs) if (goal[c]) n++; return n === goalCount; };
  if (won(crates)) return { ok: true, pushCount: 0 };
  const queue = [{ crates, player, g: 0 }], seen = new Set([region(player, crates, parN, boxN, fifoN) + ':' + crates.join(',')]);
  for (let q = 0; q < queue.length; q++) {
    const node = queue[q];
    region(node.player, node.crates, parN, boxN, fifoN);
    for (let k = 0; k < node.crates.length; k++) {
      const c = node.crates[k], x = c % W, y = (c / W) | 0;
      for (const [dx, dy] of DIR4) {
        const sx = x - dx, sy = y - dy, tx = x + dx, ty = y + dy;
        if (sx < 0 || sy < 0 || sx >= W || sy >= H || tx < 0 || ty < 0 || tx >= W || ty >= H) continue;
        const stand = sy * W + sx, target = ty * W + tx;
        if (parN[stand] === -2 || wall[target] || boxN[target]) continue;
        const child = node.crates.slice(); child[k] = target; child.sort((a, b) => a - b);
        if (won(child)) return { ok: true, pushCount: node.g + 1 };
        // 子节点只动用属于自己的 parC / boxC / fifoC，父节点的 parN / boxN 在整个枚举期间保持有效。
        const key = region(c, child, parC, boxC, fifoC) + ':' + child.join(',');
        if (seen.has(key)) continue;
        seen.add(key);
        if (queue.length >= maxStates) return { ok: false, unresolved: true };
        queue.push({ crates: child, player: c, g: node.g + 1 });
      }
    }
  }
  return { ok: false, unresolved: false };
}

/** 把一个局面（箱子数组 + 玩家格）画回字符串棋盘；目标层保留，原来的 $ * @ + 先清掉。 */
export function renderState(rows, crates, player) {
  const base = rows.map(row => [...row].map(ch => ch === '*' ? '.' : ch === '+' ? '.' : ch === '$' || ch === '@' ? ' ' : ch));
  for (const c of crates) base[(c / base[0].length) | 0][c % base[0].length] = base[(c / base[0].length) | 0][c % base[0].length] === '.' ? '*' : '$';
  base[(player / base[0].length) | 0][player % base[0].length] = base[(player / base[0].length) | 0][player % base[0].length] === '.' ? '+' : '@';
  return base.map(r => r.join(''));
}

/** 把玩家挪到起始连通区内随机一个空目标格上（得到含 + 的盘；连通区归一化后与原盘等价，可解性不变）。 */
export function movePlayerOntoGoal(rows, random) {
  const W = rows[0].length, H = rows.length, grid = rows.map(r => r.split(''));
  let player = -1; const crates = new Set();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const ch = grid[y][x]; if (ch === '@' || ch === '+') player = y * W + x; if (ch === '$' || ch === '*') crates.add(y * W + x); }
  const options = [...playerRegion(rows, player, crates)].filter(i => grid[(i / W) | 0][i % W] === '.');
  if (!options.length) return null;
  const target = options[Math.floor(random() * options.length)];
  grid[(player / W) | 0][player % W] = grid[(player / W) | 0][player % W] === '+' ? '.' : ' ';
  grid[(target / W) | 0][target % W] = '+';
  return grid.map(r => r.join(''));
}

/** 列出当前局面玩家连通区内所有合法推动：[{ crate, dir, stand, target }]。 */
export function legalPushes(rows, crates, player) {
  const W = rows[0].length, H = rows.length, box = new Set(crates), region = playerRegion(rows, player, box), out = [];
  for (const c of crates) {
    const x = c % W, y = (c / W) | 0;
    for (const [name, [dx, dy]] of [['U', [0, -1]], ['R', [1, 0]], ['D', [0, 1]], ['L', [-1, 0]]]) {
      const sx = x - dx, sy = y - dy, tx = x + dx, ty = y + dy;
      if (sx < 0 || sy < 0 || sx >= W || sy >= H || tx < 0 || ty < 0 || tx >= W || ty >= H) continue;
      const stand = sy * W + sx, target = ty * W + tx;
      if (rows[sy][sx] === '#' || rows[ty][tx] === '#' || box.has(target) || !region.has(stand)) continue;
      out.push({ crate: c, dir: name, stand, target });
    }
  }
  return out;
}

// ---------------------------------------------------------------- 档位规则、下界与“静默陷阱”度量

/** 24 关 = 6 档 × 4。parMin / parMax 是该档 par（最少推动数）的闭区间；parMax 为 null 表示只设下限。 */
export const TIERS = Object.freeze([
  { tier: 1, from: 1, to: 4, cratesMin: 1, parMin: 1, parMax: 4 },
  { tier: 2, from: 5, to: 8, cratesMin: 1, parMin: 5, parMax: 8 },
  { tier: 3, from: 9, to: 12, cratesMin: 2, parMin: 9, parMax: 12 },
  { tier: 4, from: 13, to: 16, cratesMin: 3, parMin: 13, parMax: 15 },
  { tier: 5, from: 17, to: 20, cratesMin: 4, parMin: 16, parMax: 18 },
  { tier: 6, from: 21, to: 24, cratesMin: 4, parMin: 19, parMax: null, minCols: 12, minRows: 8 }
]);
/** 官办关硬预算：每关生产求解器 nodes 上限。 */
export const NODE_BUDGET = 40000;
/** 关号（1 起）所属档位规则。 */
export function tierOf(levelNumber) { return TIERS[Math.floor((levelNumber - 1) / 4)] || null; }
export function inSchema(rows) { return !!rows && rows[0].length >= 6 && rows[0].length <= 14 && rows.length >= 5 && rows.length <= 10; }
export function hasCjk(text) { return /[\u4e00-\u9fff]/.test(String(text)); }

/**
 * 单箱推动距离表（与生产 solveLevel 的 pullDistances 同构）：从 sources（一组目标格）反向“拉箱”做多源 BFS，
 * 得到每个格子到这组目标里最近一个的最少推动数；忽略其它箱子与玩家站位，-1 表示到不了。
 */
export function pullDistances(rows, sources) {
  const W = rows[0].length, H = rows.length, size = W * H, walls = new Uint8Array(size);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (rows[y][x] === '#') walls[y * W + x] = 1;
  const table = new Int32Array(size).fill(-1), queue = [];
  for (const g of sources) { if (!walls[g]) { table[g] = 0; queue.push(g); } }
  for (let q = 0; q < queue.length; q++) {
    const t = queue[q], tx = t % W, ty = (t / W) | 0;
    for (const [dx, dy] of DIR4) {
      const sx = tx - dx, sy = ty - dy, bx = sx - dx, by = sy - dy;
      if (sx < 0 || sy < 0 || sx >= W || sy >= H || bx < 0 || by < 0 || bx >= W || by >= H) continue;
      const s = sy * W + sx;
      if (table[s] !== -1 || walls[s] || walls[by * W + bx]) continue;
      table[s] = table[t] + 1; queue.push(s);
    }
  }
  return table;
}

/**
 * 最少推动数下界（与生产 A* 的启发式同一口径）：箱子 ↔ 目标的最小代价完美匹配，代价取单箱推动距离。
 * 真实 par 一定 ≥ 该下界。返回 { bound, nearest }：bound 为 -1 表示有箱子到不了任何目标（必不可解）；
 * nearest[i] 为第 i 只箱子到最近目标的距离。箱子或目标超过 12 个时不做匹配，返回 null。
 */
export function pushLowerBound(rows) {
  const W = rows[0].length, H = rows.length;
  const crates = [], goals = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const ch = rows[y][x];
    if (ch === '$' || ch === '*') crates.push(y * W + x);
    if (ch === '.' || ch === '*' || ch === '+') goals.push(y * W + x);
  }
  if (crates.length !== goals.length || crates.length > 12) return null;
  const tables = goals.map(g => pullDistances(rows, [g]));
  const n = crates.length, full = 1 << n;
  const dp = new Int32Array(full).fill(-1); dp[0] = 0;
  for (let k = 0; k < n; k++) {
    for (let mask = 0; mask < full; mask++) {
      if (dp[mask] < 0 || popcount(mask) !== k) continue;
      for (let j = 0; j < n; j++) {
        if (mask & (1 << j)) continue;
        const cost = tables[j][crates[k]]; if (cost < 0) continue;
        const next = mask | (1 << j), total = dp[mask] + cost;
        if (dp[next] < 0 || total < dp[next]) dp[next] = total;
      }
    }
  }
  const nearest = crates.map(c => Math.min(...tables.map(t => t[c])));
  return { bound: dp[full - 1], nearest };
}
function popcount(v) { let n = 0; for (; v; v &= v - 1) n++; return n; }

/**
 * 从开局出发、长度 1..depth 的合法推动序列，只保留“推动之后游戏内死锁检测器没有报警”的局面
 * （status 仍为 playing；被报警的死锁局与获胜局都不算）。返回 [{ seq: ['U','R'], state }]。
 */
export function silentPushSequences(level, depth = 2) {
  const out = [], start = createState(level);
  if (start.status !== 'playing') return out;
  const walk = (state, seq) => {
    for (const p of legalPushes(level.rows, state.crates, state.player)) {
      const r = reduceMove(level, { ...state, player: p.stand }, p.dir);
      if (!r.pushed || r.state.status !== 'playing') continue;
      out.push({ seq: [...seq, p.dir], state: r.state });
      if (seq.length + 1 < depth) walk(r.state, [...seq, p.dir]);
    }
  };
  walk(start, []);
  return out;
}

/** 求解一个中局并归类：solvable / unsolvable（确证已穷尽）/ unknown（达上限）/ error（其它失败原因）。 */
export function verdictOf(solve, level, state, maxNodes) {
  const r = solve(level, { initial: state, maxNodes });
  if (r.ok) return 'solvable';
  if (r.reason === EXHAUSTED_REASON) return 'unsolvable';
  return /上限/.test(r.reason) ? 'unknown' : 'error';
}
const EXHAUSTED_REASON = '推动状态空间已搜索完毕，未找到可完成路线';

/** 局面键：箱子集合 + 玩家连通区代表格（连通区内下标最小的格子）。同一键的中局可解性完全相同，用于去重复用求解结果。 */
function stateKeyOf(rows, state) {
  const crates = new Set(state.crates);
  let min = Infinity;
  for (const cell of playerRegion(rows, state.player, crates)) if (cell < min) min = cell;
  return `${min}:${[...state.crates].sort((a, b) => a - b).join(',')}`;
}

/**
 * “静默陷阱”度量（AC-C5）：合法、游戏内不报警、但之后已不可解的 1–2 步推动序列数。
 * 求解器达上限的记为 unknown 单列，不计入陷阱。depth1 / depth2 分别统计长度 1 与长度 2 的序列；traps = 两层之和。
 * 两处省力但不改变结论：① 已确证无解的 1 步局面，其所有 2 步后续必然无解，直接继承结论、不再求解（inherited 计数）；
 * ② 同一局面（箱子集合 + 玩家连通区）经不同推动顺序到达时只求解一次（cached 计数）。
 * solve 默认是生产 solveLevel（差分测试可换成别的实现）。
 */
export function silentTraps(level, { solve = productionSolve, maxNodes = 50000, depth = 2 } = {}) {
  const empty = () => ({ legal: 0, traps: 0, unknown: 0, solvable: 0, error: 0 });
  const out = { depth1: empty(), depth2: empty(), traps: 0, unknown: 0, error: 0, solves: 0, inherited: 0, cached: 0 };
  const cache = new Map();
  const verdict = state => {
    const key = stateKeyOf(level.rows, state);
    if (cache.has(key)) { out.cached++; return cache.get(key); }
    const v = verdictOf(solve, level, state, maxNodes);
    out.solves++; cache.set(key, v); return v;
  };
  const tally = (bucket, v) => {
    bucket.legal++;
    if (v === 'unsolvable') { bucket.traps++; out.traps++; }
    else if (v === 'unknown') { bucket.unknown++; out.unknown++; }
    else if (v === 'solvable') bucket.solvable++;
    else { bucket.error++; out.error++; }
  };
  const first = silentPushSequences(level, 1);
  for (const { state } of first) state.verdict = verdict(state);
  for (const { state } of first) tally(out.depth1, state.verdict);
  if (depth >= 2) {
    for (const { state: s1 } of first) {
      for (const p of legalPushes(level.rows, s1.crates, s1.player)) {
        const r = reduceMove(level, { ...s1, player: p.stand }, p.dir);
        if (!r.pushed || r.state.status !== 'playing') continue;
        if (s1.verdict === 'unsolvable') { out.inherited++; tally(out.depth2, 'unsolvable'); continue; }
        tally(out.depth2, verdict(r.state));
      }
    }
  }
  return out;
}
