// Cratecraft Workshop — pure Sokoban rules and push-optimal A* solver. No DOM dependencies.
export const MIN_COLS = 6, MAX_COLS = 14, MIN_ROWS = 5, MAX_ROWS = 10;
export const DEFAULT_SETTINGS = Object.freeze({ nodeCap: 50000, animMs: 110 });
export const DIRECTIONS = Object.freeze({ U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] });
const DIR_ORDER = ['U', 'L', 'R', 'D'];
const LEVEL_KEYS = ['v', 'id', 'name', 'hint', 'rows', 'par', 'settings'];
const SETTING_KEYS = ['nodeCap', 'animMs'];

export class LevelError extends Error {
  constructor(code, message) { super(message); this.name = 'LevelError'; this.code = code; }
}
const fail = (code, message) => { throw new LevelError(code, message); };
const plain = value => !!value && Object.getPrototypeOf(value) === Object.prototype && !Array.isArray(value);

export function cloneLevel(level) {
  return { ...level, rows: [...level.rows], settings: { ...level.settings } };
}

/** Canonical rows: # wall, space floor, . goal, $ crate, * crate-on-goal, @ player, + player-on-goal. */
export function validateLevel(level) {
  if (!plain(level)) fail('SCHEMA', '关卡必须是普通对象');
  const keys = Object.keys(level);
  if (keys.some(k => !LEVEL_KEYS.includes(k)) || LEVEL_KEYS.some(k => !keys.includes(k))) fail('SCHEMA', '关卡字段必须且只能为 v、id、name、hint、rows、par、settings');
  if (level.v !== 1) fail('SCHEMA', '关卡版本 v 必须为 1');
  if (typeof level.id !== 'string' || !/^[A-Za-z0-9_-]{1,40}$/.test(level.id)) fail('ID', '关卡 id 须为 1–40 位字母、数字、下划线或连字符');
  if (typeof level.name !== 'string' || level.name.length < 1 || level.name.length > 24 || /[\u0000-\u001f]/.test(level.name)) fail('NAME', '蓝图名称须为 1–24 字且不能含控制字符');
  if (typeof level.hint !== 'string' || level.hint.length > 100 || /[\u0000-\u001f]/.test(level.hint)) fail('HINT', '提示最长 100 字且不能含控制字符');
  if (!Array.isArray(level.rows) || level.rows.length < MIN_ROWS || level.rows.length > MAX_ROWS) fail('ROWS', `棋盘行数须在 ${MIN_ROWS}–${MAX_ROWS} 之间`);
  if (!level.rows.every(row => typeof row === 'string')) fail('ROWS', '每一行棋盘都必须是字符串');
  const cols = level.rows[0].length;
  if (cols < MIN_COLS || cols > MAX_COLS) fail('COLS', `棋盘列数须在 ${MIN_COLS}–${MAX_COLS} 之间`);
  if (level.rows.some(row => row.length !== cols)) fail('RECT', '棋盘必须是等宽矩形，每行字符数必须一致');
  if (level.rows.some(row => /[^ #.$*@+]/.test(row))) fail('CHAR', '棋盘含未知字符；仅支持 #、空格、.、$、*、@、+');
  let players = 0, crates = 0, goals = 0;
  for (const row of level.rows) for (const ch of row) {
    if (ch === '@' || ch === '+') players++;
    if (ch === '$' || ch === '*') crates++;
    if (ch === '.' || ch === '*' || ch === '+') goals++;
  }
  if (players !== 1) fail('PLAYER', `必须有且仅有一个玩家（@ 或 +），当前 ${players} 个`);
  if (crates < 1 || goals < 1 || crates !== goals) fail('COUNT', `箱子与目标必须数量相同且非零，当前箱子 ${crates} 个、目标 ${goals} 个`);
  if (!Number.isInteger(level.par) || level.par < 1 || level.par > 9999) fail('PAR', '标准推动数 par 须为 1–9999 的整数');
  if (!plain(level.settings)) fail('SETTINGS', 'settings 必须是普通对象');
  const sk = Object.keys(level.settings);
  if (sk.some(k => !SETTING_KEYS.includes(k)) || SETTING_KEYS.some(k => !sk.includes(k))) fail('SETTINGS', 'settings 必须且只能包含 nodeCap、animMs');
  if (!Number.isInteger(level.settings.nodeCap) || level.settings.nodeCap < 100 || level.settings.nodeCap > 200000) fail('SETTINGS', '求解节点上限须为 100–200000 的整数');
  if (!Number.isInteger(level.settings.animMs) || level.settings.animMs < 60 || level.settings.animMs > 240) fail('SETTINGS', '推动动画时长须为 60–240 毫秒的整数');
  return cloneLevel(level);
}

export function createEmptyLevel(name = '未命名蓝图', cols = 8, rows = 6) {
  cols = Math.max(MIN_COLS, Math.min(MAX_COLS, Math.round(cols)));
  rows = Math.max(MIN_ROWS, Math.min(MAX_ROWS, Math.round(rows)));
  const grid = Array.from({ length: rows }, (_, y) => Array.from({ length: cols }, (_, x) => x === 0 || y === 0 || x === cols - 1 || y === rows - 1 ? '#' : ' '));
  const py = rows - 2;
  grid[py][1] = '@'; grid[py][Math.min(3, cols - 3)] = '$'; grid[py][cols - 2] = '.';
  return { v: 1, id: 'custom', name, hint: '把所有木箱推到青色目标位', rows: grid.map(row => row.join('')), par: Math.max(1, cols - 4), settings: { ...DEFAULT_SETTINGS } };
}

export function modelFor(level) {
  // Levels are intentionally mutable in the editor: derive from current contents every time.
  const checked = validateLevel(level);
  const rows = checked.rows.length, cols = checked.rows[0].length, size = rows * cols;
  const walls = new Uint8Array(size), goals = new Set();
  let player = -1; const crates = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const i = y * cols + x, ch = checked.rows[y][x];
    if (ch === '#') walls[i] = 1;
    if (ch === '.' || ch === '*' || ch === '+') goals.add(i);
    if (ch === '$' || ch === '*') crates.push(i);
    if (ch === '@' || ch === '+') player = i;
  }
  const model = { level: checked, rows, cols, size, walls, goals, initialPlayer: player, initialCrates: crates.sort((a, b) => a - b) };
  return model;
}

export function createState(level) {
  const m = modelFor(level);
  const base = { player: m.initialPlayer, crates: [...m.initialCrates], moves: 0, pushes: 0, status: 'playing', deadlocked: false, deadlockCrates: [] };
  if (isWon(m, base.crates)) base.status = 'won';
  else { const dead = findDeadlocks(m, base.crates); base.deadlocked = dead.length > 0; base.deadlockCrates = dead; if (dead.length) base.status = 'deadlock'; }
  return base;
}

export function cloneState(state) {
  return { ...state, crates: [...state.crates], deadlockCrates: [...(state.deadlockCrates || [])] };
}

export function normalizeDirection(direction) {
  const value = String(direction || '').toUpperCase();
  const map = { ARROWUP: 'U', W: 'U', UP: 'U', ARROWDOWN: 'D', S: 'D', DOWN: 'D', ARROWLEFT: 'L', A: 'L', LEFT: 'L', ARROWRIGHT: 'R', RIGHT: 'R' };
  // A bare D always means Down in a UDLR path; the UI maps KeyD to R before this function.
  if (value === 'D') return 'D';
  return DIRECTIONS[value] ? value : map[value] || null;
}

export function xy(model, index) { return { x: index % model.cols, y: Math.floor(index / model.cols) }; }
export function cellIndex(model, x, y) { return y * model.cols + x; }
export function goalsFilled(levelOrModel, crates) {
  const m = levelOrModel.walls ? levelOrModel : modelFor(levelOrModel);
  let count = 0; for (const c of crates) if (m.goals.has(c)) count++;
  return count;
}
export function isWon(model, crates) { return goalsFilled(model, crates) === model.goals.size; }

/** Conservative deadlocks: non-goal corners and completely blocked 2×2 freeze squares. */
export function findDeadlocks(levelOrModel, crates) {
  const m = levelOrModel.walls ? levelOrModel : modelFor(levelOrModel);
  const box = new Set(crates), dead = new Set();
  if (isWon(m, crates)) return [];
  const blocked = i => i < 0 || i >= m.size || m.walls[i] === 1;
  for (const c of crates) {
    if (m.goals.has(c)) continue;
    const { x, y } = xy(m, c);
    const up = y === 0 || blocked(c - m.cols), down = y === m.rows - 1 || blocked(c + m.cols);
    const left = x === 0 || blocked(c - 1), right = x === m.cols - 1 || blocked(c + 1);
    if ((up || down) && (left || right)) dead.add(c);
  }
  for (let y = 0; y < m.rows - 1; y++) for (let x = 0; x < m.cols - 1; x++) {
    const cells = [cellIndex(m, x, y), cellIndex(m, x + 1, y), cellIndex(m, x, y + 1), cellIndex(m, x + 1, y + 1)];
    if (!cells.every(i => blocked(i) || box.has(i))) continue;
    for (const i of cells) if (box.has(i) && !m.goals.has(i)) dead.add(i);
  }
  return [...dead].sort((a, b) => a - b);
}

/** Production reducer: one UDLR step, including push rules, counters, win and deadlock. */
export function reduceMove(level, state, direction) {
  const m = modelFor(level), dir = normalizeDirection(direction);
  if (!dir) return { state: cloneState(state), moved: false, pushed: false, reason: '未知方向' };
  if (state.status !== 'playing') return { state: cloneState(state), moved: false, pushed: false, reason: state.status === 'won' ? '已经完成' : '箱子已卡死，请撤销或重开' };
  const [dx, dy] = DIRECTIONS[dir], p = xy(m, state.player), nx = p.x + dx, ny = p.y + dy;
  if (nx < 0 || ny < 0 || nx >= m.cols || ny >= m.rows) return { state: cloneState(state), moved: false, pushed: false, reason: '仓库边界不可通行' };
  const next = cellIndex(m, nx, ny), boxes = new Set(state.crates);
  if (m.walls[next]) return { state: cloneState(state), moved: false, pushed: false, reason: '前方是墙' };
  let crates = [...state.crates], pushed = false;
  if (boxes.has(next)) {
    const bx = nx + dx, by = ny + dy;
    if (bx < 0 || by < 0 || bx >= m.cols || by >= m.rows) return { state: cloneState(state), moved: false, pushed: false, reason: '箱子已抵住仓库边界' };
    const beyond = cellIndex(m, bx, by);
    if (m.walls[beyond]) return { state: cloneState(state), moved: false, pushed: false, reason: '箱子前方是墙' };
    if (boxes.has(beyond)) return { state: cloneState(state), moved: false, pushed: false, reason: '一次只能推动一只箱子' };
    crates = crates.filter(c => c !== next); crates.push(beyond); crates.sort((a, b) => a - b); pushed = true;
  }
  const out = { player: next, crates, moves: (state.moves || 0) + 1, pushes: (state.pushes || 0) + (pushed ? 1 : 0), status: 'playing', deadlocked: false, deadlockCrates: [] };
  if (isWon(m, crates)) out.status = 'won';
  else {
    const dead = findDeadlocks(m, crates); out.deadlocked = dead.length > 0; out.deadlockCrates = dead;
    if (dead.length) out.status = 'deadlock';
  }
  return { state: out, moved: true, pushed, direction: dir, from: state.player, to: next, crateFrom: pushed ? next : -1, crateTo: pushed ? next + dy * m.cols + dx : -1, reason: '' };
}

export function replayMoves(level, moves, initial = null) {
  let state = initial ? cloneState(initial) : createState(level);
  if (typeof moves !== 'string' || !/^[UDLR]*$/i.test(moves)) return { ok: false, state, steps: 0, reason: '路线必须只包含 U、D、L、R' };
  let steps = 0;
  for (const raw of moves) {
    if (state.status === 'won') break;
    const result = reduceMove(level, state, raw.toUpperCase());
    if (!result.moved) return { ok: false, state, steps, reason: `第 ${steps + 1} 步无法移动：${result.reason}` };
    state = result.state; steps++;
    if (state.status === 'deadlock' && steps < moves.length) return { ok: false, state, steps, reason: `第 ${steps} 步后出现死锁` };
  }
  return { ok: state.status === 'won', state, steps, reason: state.status === 'won' ? '' : '路线结束时尚未填满所有目标' };
}

export function scoreFor(level, state) {
  const m = modelFor(level), filled = goalsFilled(m, state.crates);
  if (state.status !== 'won') return filled * 150;
  const parBonus = Math.max(0, level.par - state.pushes) * 50;
  const careBonus = Math.max(0, level.par * 8 - state.moves) * 5;
  return 1000 + m.goals.size * 150 + parBonus + careBonus;
}
export function starsFor(level, state) {
  if (state.status !== 'won') return 0;
  if (state.pushes <= level.par && state.moves <= level.par * 8) return 3;
  if (state.pushes <= Math.ceil(level.par * 1.6)) return 2;
  return 1;
}

/** 二叉最小堆：f 升序；f 相同时优先 g 更大（离目标更近），再按插入序号——出堆顺序完全确定。 */
class SearchHeap {
  constructor() { this.items = []; }
  get length() { return this.items.length; }
  static before(a, b) { return a.f !== b.f ? a.f < b.f : a.g !== b.g ? a.g > b.g : a.order < b.order; }
  push(node) {
    const a = this.items; a.push(node); let i = a.length - 1;
    while (i > 0) { const p = (i - 1) >> 1; if (!SearchHeap.before(node, a[p])) break; a[i] = a[p]; i = p; }
    a[i] = node;
  }
  pop() {
    const a = this.items, top = a[0], last = a.pop();
    if (a.length) {
      let i = 0;
      for (;;) {
        const l = i * 2 + 1, r = l + 1; if (l >= a.length) break;
        const c = r < a.length && SearchHeap.before(a[r], a[l]) ? r : l;
        if (!SearchHeap.before(a[c], last)) break;
        a[i] = a[c]; i = c;
      }
      a[i] = last;
    }
    return top;
  }
}

const CAP_REASON = maxNodes => `搜索达到 ${maxNodes} 个推动状态上限；未找到解不代表关卡不可解`;
const EXHAUSTED_REASON = '推动状态空间已搜索完毕，未找到可完成路线';

/**
 * 推动数最优 A* 求解器（提示 / 演示 / 官办校验共用）。无 DOM 依赖。
 *
 * 状态 =（箱子集合，玩家连通区代表格）。玩家在同一连通区内站在哪里，不影响之后能做哪些推动，
 * 所以取连通区内下标最小的格子作代表，把等价状态合并。
 *
 * 预计算两张表——都从目标出发反向“拉箱”求得，忽略其它箱子与玩家站位，因此只是下界：
 *   goalDist[j][i]  单箱从格子 i 推到第 j 个目标的最少推动数，-1 表示到不了；
 *   dist[i]         单箱从格子 i 推到最近目标的最少推动数，-1 即“死格”——箱子进去就再也到不了任何目标。
 * dist 兼作死格剪枝。启发式 h 取“箱子 → 目标”最小代价完美匹配的总代价：它 ≥ Σ dist[箱子]，
 * 仍可采纳且一致（一次推动只让匹配代价最多减 1），所以首次生成获胜局面时的推动数就是最少推动数。
 *
 * 暂存缓冲区单一归属（历史教训：子节点连通区的 flood-fill 覆盖了父节点的可达表，造成错误剪枝与内存爆炸）：
 *   被展开节点独占 parN / boxN / fifoN；子节点独占 parC / boxC / fifoC；死锁扫描独占 boxD。
 *   region() 一律显式接收缓冲区参数，没有任何共享的默认缓冲区。
 *
 * 返回 { ok, moves, pushCount, nodes, expanded, reason, state }：
 *   nodes    堆插入次数（含起始节点；被剪枝或没有改进的子节点不计入）；
 *   expanded 实际出堆并展开的节点数；
 *   reason   “达上限 / 已穷尽”两条原因保持原文案。返回前一律用生产 replayMoves 回放，回放不获胜按内部失败处理。
 * 同一状态若被更少推动数再次到达，会更新 best 并重新入堆；出堆时 g 已过期的条目直接跳过（惰性重开）。
 * moves 的各段步行最短，但不保证是同推动数解中全局步数最少的。
 */
export function solveLevel(level, options = {}) {
  const m = modelFor(level), maxNodes = Math.max(1, Math.min(200000, Math.floor(options.maxNodes || level.settings.nodeCap)));
  const initial = options.initial || createState(level);
  if (initial.status === 'won') return { ok: true, moves: '', pushCount: 0, nodes: 0, expanded: 0, reason: '已经完成', state: cloneState(initial) };
  const W = m.cols, H = m.rows, size = m.size, walls = m.walls, goals = [...m.goals], goalCount = goals.length;
  const goal = new Uint8Array(size); for (const g of goals) goal[g] = 1;

  /** 从一组目标格出发反向拉箱的多源 BFS，得到每个格子到“这组目标里最近一个”的最少推动数。 */
  const pullDistances = sources => {
    const table = new Int32Array(size).fill(-1), queue = [];
    for (const g of sources) { table[g] = 0; queue.push(g); }
    // 箱子在 s、被拉到 t：玩家站在 s 的外侧 b（s 再往外一格），s 与 b 都不能是墙也不能越界。
    for (let q = 0; q < queue.length; q++) {
      const t = queue[q], tx = t % W, ty = (t / W) | 0;
      for (const dir of DIR_ORDER) {
        const [dx, dy] = DIRECTIONS[dir], sx = tx - dx, sy = ty - dy, bx = sx - dx, by = sy - dy;
        if (sx < 0 || sy < 0 || sx >= W || sy >= H || bx < 0 || by < 0 || bx >= W || by >= H) continue;
        const s = sy * W + sx;
        if (table[s] !== -1 || walls[s] || walls[by * W + bx]) continue;
        table[s] = table[t] + 1; queue.push(s);
      }
    }
    return table;
  };
  const dist = pullDistances(goals);
  // 箱子超过 6 只时指派下界的枚举开销过大，退回较松的 Σ dist 下界（仍可采纳）。
  const goalDist = initial.crates.length <= 6 ? goals.map(g => pullDistances([g])) : null;
  const sumBound = crates => { let h = 0; for (let i = 0; i < crates.length; i++) h += dist[crates[i]]; return h; };
  const taken = new Uint8Array(goalCount);
  const matchingBound = crates => {
    let best = Infinity;
    const assign = (k, cost) => {
      if (cost >= best) return;
      if (k === crates.length) { best = cost; return; }
      const row = crates[k];
      for (let j = 0; j < goalCount; j++) {
        const d = goalDist[j][row];
        if (taken[j] || d < 0) continue;
        taken[j] = 1; assign(k + 1, cost + d); taken[j] = 0;
      }
    };
    assign(0, 0);
    return Number.isFinite(best) ? best : sumBound(crates);
  };
  const lowerBound = goalDist ? matchingBound : sumBound;

  const parN = new Int32Array(size), boxN = new Uint8Array(size), fifoN = new Int32Array(size);
  const parC = new Int32Array(size), boxC = new Uint8Array(size), fifoC = new Int32Array(size);
  const boxD = new Uint8Array(size);
  /**
   * 求玩家从 start 出发的步行连通区（箱子为障碍）。显式写入调用方给定的三块缓冲区：
   * par[i] = 来路上的上一格（起点为 -1，到不了为 -2）；box = 本次的箱子位图；fifo = 队列。
   * 返回连通区内下标最小的格子，作为状态键里的代表格。
   */
  const region = (start, crates, par, box, fifo) => {
    box.fill(0); for (let i = 0; i < crates.length; i++) box[crates[i]] = 1;
    par.fill(-2); let head = 0, tail = 0; fifo[tail++] = start; par[start] = -1; let min = start;
    while (head < tail) {
      const at = fifo[head++], x = at % W, y = (at / W) | 0;
      if (x > 0) { const n = at - 1; if (par[n] === -2 && !walls[n] && !box[n]) { par[n] = at; fifo[tail++] = n; if (n < min) min = n; } }
      if (x < W - 1) { const n = at + 1; if (par[n] === -2 && !walls[n] && !box[n]) { par[n] = at; fifo[tail++] = n; if (n < min) min = n; } }
      if (y > 0) { const n = at - W; if (par[n] === -2 && !walls[n] && !box[n]) { par[n] = at; fifo[tail++] = n; if (n < min) min = n; } }
      if (y < H - 1) { const n = at + W; if (par[n] === -2 && !walls[n] && !box[n]) { par[n] = at; fifo[tail++] = n; if (n < min) min = n; } }
    }
    return min;
  };
  // 与生产 findDeadlocks 相同的保守规则：非目标角落，或被墙 / 箱子完全占满且含非目标箱子的 2×2 块。棋盘边界按墙处理。
  const isDead = crates => {
    let onGoal = 0;
    for (let i = 0; i < crates.length; i++) if (goal[crates[i]]) onGoal++;
    if (onGoal === goalCount) return false;
    boxD.fill(0); for (let i = 0; i < crates.length; i++) boxD[crates[i]] = 1;
    for (let i = 0; i < crates.length; i++) {
      const c = crates[i]; if (goal[c]) continue;
      const x = c % W, y = (c / W) | 0;
      const up = y === 0 || walls[c - W] === 1, down = y === H - 1 || walls[c + W] === 1, left = x === 0 || walls[c - 1] === 1, right = x === W - 1 || walls[c + 1] === 1;
      if ((up || down) && (left || right)) return true;
    }
    for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) {
      const a = y * W + x, b = a + 1, c = a + W, d = c + 1;
      if ((walls[a] || boxD[a]) && (walls[b] || boxD[b]) && (walls[c] || boxD[c]) && (walls[d] || boxD[d])) {
        if ((boxD[a] && !goal[a]) || (boxD[b] && !goal[b]) || (boxD[c] && !goal[c]) || (boxD[d] && !goal[d])) return true;
      }
    }
    return false;
  };
  const onGoals = crates => { let n = 0; for (let i = 0; i < crates.length; i++) if (goal[crates[i]]) n++; return n; };
  const keyOf = (min, crates) => { let s = String.fromCharCode(min + 1); for (let i = 0; i < crates.length; i++) s += String.fromCharCode(crates[i] + 1); return s; };
  // 从被展开节点的玩家格走到推箱站位格的最短路，读的是该节点自己的可达表 parN。返回 null 表示内部不一致。
  const walkTo = (from, to) => {
    let length = 0, at = to;
    while (at !== from) { if (parN[at] < 0 || length > size) return null; at = parN[at]; length++; }
    const chars = new Array(length); at = to;
    for (let i = length - 1; i >= 0; i--) { const p = parN[at]; chars[i] = p - at === W ? 'U' : p - at === -W ? 'D' : p - at === 1 ? 'L' : 'R'; at = p; }
    return chars.join('');
  };

  const startCrates = Int16Array.from([...initial.crates].sort((a, b) => a - b));
  // 起始局面已有箱子在死格或已冻结：无论怎么推都到不了目标，直接按“已穷尽”返回。
  if (startCrates.some(c => dist[c] < 0) || isDead(startCrates)) return { ok: false, moves: '', pushCount: 0, nodes: 1, expanded: 0, reason: EXHAUSTED_REASON };

  const heap = new SearchHeap(), best = new Map();
  const startKey = keyOf(region(initial.player, startCrates, parC, boxC, fifoC), startCrates);
  heap.push({ key: startKey, crates: startCrates, player: initial.player, prev: null, path: '', g: 0, f: lowerBound(startCrates), order: 0 });
  best.set(startKey, 0);
  let order = 1, inserted = 1, expanded = 0, capHit = false, internalError = false, result = null;
  outer: while (heap.length) {
    const node = heap.pop();
    if (node.g > best.get(node.key)) continue; // 过期条目：同一状态已被更少推动数重新到达
    expanded++;
    region(node.player, node.crates, parN, boxN, fifoN);
    const crates = node.crates, n = crates.length;
    for (let k = 0; k < n; k++) {
      const c = crates[k], x = c % W, y = (c / W) | 0;
      for (const dir of DIR_ORDER) {
        const [dx, dy] = DIRECTIONS[dir], sx = x - dx, sy = y - dy, tx = x + dx, ty = y + dy;
        if (sx < 0 || sy < 0 || sx >= W || sy >= H || tx < 0 || ty < 0 || tx >= W || ty >= H) continue;
        const stand = sy * W + sx, target = ty * W + tx;
        if (parN[stand] === -2 || walls[target] || boxN[target]) continue;
        if (dist[target] < 0) continue; // 死格
        const child = Int16Array.from(crates); child[k] = target; child.sort();
        const key = keyOf(region(c, child, parC, boxC, fifoC), child), g = node.g + 1;
        const known = best.get(key);
        if (known !== undefined && known <= g) continue;
        best.set(key, g);
        // 步行段必须在本节点的可达表（parN）被下一次展开覆盖之前算好。
        const path = walkTo(node.player, stand);
        if (path === null) { internalError = true; break outer; }
        if (onGoals(child) === goalCount) { result = { g, node, path: path + dir }; break outer; }
        if (isDead(child)) continue;
        heap.push({ key, crates: child, player: c, prev: node, path: path + dir, g, f: g + lowerBound(child), order: order++ });
        inserted++;
        if (inserted >= maxNodes) { capHit = true; break outer; }
      }
    }
  }
  if (result) {
    const parts = []; for (let at = result.node; at; at = at.prev) if (at.prev) parts.push(at.path);
    parts.reverse(); parts.push(result.path);
    const moves = parts.join(''), replay = replayMoves(m.level, moves, initial);
    if (!replay.ok) return { ok: false, moves: '', pushCount: 0, nodes: inserted, expanded, reason: `求解器内部回放失败：${replay.reason}` };
    return { ok: true, moves, pushCount: result.g, nodes: inserted, expanded, reason: '', state: replay.state };
  }
  if (internalError) return { ok: false, moves: '', pushCount: 0, nodes: inserted, expanded, reason: '求解器内部错误：步行路径重建失败' };
  return { ok: false, moves: '', pushCount: 0, nodes: inserted, expanded, reason: capHit ? CAP_REASON(maxNodes) : EXHAUSTED_REASON };
}

export function cellName(level, index) {
  const m = modelFor(level), { x, y } = xy(m, index); return `第 ${y + 1} 行、第 ${x + 1} 列`;
}
