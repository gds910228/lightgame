// 冻结参照：2026-12-05 求解器升级之前的生产 solveLevel（朴素推动 BFS），逐字副本。
// 用途：仅供 scripts/solver-differential.mjs 做差分比对；运行时（js/）不得引用本文件。
// 本文件自包含——不 import js/ 下任何模块，规则辅助函数（modelFor / findDeadlocks /
// reduceMove / replayMoves 等）也按当时的 logic.js 原样冻结，以免日后 logic.js 变动悄悄改变参照语义。
// 注意：这里刻意保留旧写法（例如每节点新建两个 Int32Array、用字符串做状态键），不要“优化”它。

const DIRECTIONS = Object.freeze({ U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] });
const DIR_ORDER = ['U', 'L', 'R', 'D'];

export function cloneLevel(level) {
  return { ...level, rows: [...level.rows], settings: { ...level.settings } };
}

/** Canonical rows: # wall, space floor, . goal, $ crate, * crate-on-goal, @ player, + player-on-goal. */
export function validateLevel(level) {
  const plain = value => !!value && Object.getPrototypeOf(value) === Object.prototype && !Array.isArray(value);
  if (!plain(level)) throw new Error('关卡必须是普通对象');
  if (level.v !== 1) throw new Error('关卡版本 v 必须为 1');
  if (!Array.isArray(level.rows) || level.rows.length < 5 || level.rows.length > 10) throw new Error('棋盘行数须在 5–10 之间');
  if (!level.rows.every(row => typeof row === 'string')) throw new Error('每一行棋盘都必须是字符串');
  const cols = level.rows[0].length;
  if (cols < 6 || cols > 14) throw new Error('棋盘列数须在 6–14 之间');
  if (level.rows.some(row => row.length !== cols)) throw new Error('棋盘必须是等宽矩形，每行字符数必须一致');
  if (level.rows.some(row => /[^ #.$*@+]/.test(row))) throw new Error('棋盘含未知字符；仅支持 #、空格、.、$、*、@、+');
  let players = 0, crates = 0, goals = 0;
  for (const row of level.rows) for (const ch of row) {
    if (ch === '@' || ch === '+') players++;
    if (ch === '$' || ch === '*') crates++;
    if (ch === '.' || ch === '*' || ch === '+') goals++;
  }
  if (players !== 1) throw new Error(`必须有且仅有一个玩家（@ 或 +），当前 ${players} 个`);
  if (crates < 1 || goals < 1 || crates !== goals) throw new Error(`箱子与目标必须数量相同且非零，当前箱子 ${crates} 个、目标 ${goals} 个`);
  return cloneLevel(level);
}

export function modelFor(level) {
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
  return { level: checked, rows, cols, size, walls, goals, initialPlayer: player, initialCrates: crates.sort((a, b) => a - b) };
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
  const map = { ARROWUP: 'U', W: 'U', UP: 'U', ARROWDOWN: 'D', S: 'D', DOWN: 'D', ARROWLEFT: 'L', A: 'L', LEFT: 'L', ARROWRIGHT: 'R', D: 'R', RIGHT: 'R' };
  if (value === 'D') return 'D';
  return DIRECTIONS[value] ? value : map[value] || null;
}

function xy(model, index) { return { x: index % model.cols, y: Math.floor(index / model.cols) }; }
function cellIndex(model, x, y) { return y * model.cols + x; }
function goalsFilled(model, crates) { let count = 0; for (const c of crates) if (model.goals.has(c)) count++; return count; }
function isWon(model, crates) { return goalsFilled(model, crates) === model.goals.size; }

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

function stateKey(player, crates) { return `${player}|${crates.join(',')}`; }

/**
 * Breadth-first search over pushes. Walking is searched per node with crate-aware
 * player reachability; parent segments reconstruct the complete UDLR walk/push path.
 */
export function solveLevel(level, options = {}) {
  const m = modelFor(level), maxNodes = Math.max(1, Math.min(200000, Math.floor(options.maxNodes || level.settings.nodeCap)));
  const initial = options.initial || createState(level);
  if (initial.status === 'won') return { ok: true, moves: '', pushCount: 0, nodes: 0, reason: '已经完成', state: cloneState(initial) };
  const start = { player: initial.player, crates: [...initial.crates].sort((a, b) => a - b) };
  const queue = [start], seen = new Map([[stateKey(start.player, start.crates), 0]]), parents = [{ prev: -1, path: '' }];
  let cursor = 0, capHit = false;
  const reconstruct = index => {
    const parts = [];
    while (index > 0) { parts.push(parents[index].path); index = parents[index].prev; }
    return parts.reverse().join('');
  };
  while (cursor < queue.length) {
    const node = queue[cursor], nodeIndex = cursor++;
    const parent = new Int32Array(m.size), via = new Int8Array(m.size); parent.fill(-2); via.fill(-1);
    const boxes = new Set(node.crates), walk = [node.player]; parent[node.player] = -1;
    for (let q = 0; q < walk.length; q++) {
      const at = walk[q], { x, y } = xy(m, at);
      for (let d = 0; d < 4; d++) {
        const [dx, dy] = DIRECTIONS[DIR_ORDER[d]], nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= m.cols || ny >= m.rows) continue;
        const ni = cellIndex(m, nx, ny);
        if (m.walls[ni] || boxes.has(ni) || parent[ni] !== -2) continue;
        parent[ni] = at; via[ni] = d; walk.push(ni);
      }
    }
    const walkPath = target => {
      if (target === node.player) return '';
      if (parent[target] === -2) return null;
      const chars = []; let at = target;
      while (at !== node.player) { chars.push(DIR_ORDER[via[at]]); at = parent[at]; }
      return chars.reverse().join('');
    };
    for (const crate of node.crates) {
      const { x, y } = xy(m, crate);
      for (const dir of DIR_ORDER) {
        const [dx, dy] = DIRECTIONS[dir], sx = x - dx, sy = y - dy, tx = x + dx, ty = y + dy;
        if (sx < 0 || sy < 0 || sx >= m.cols || sy >= m.rows || tx < 0 || ty < 0 || tx >= m.cols || ty >= m.rows) continue;
        const stand = cellIndex(m, sx, sy), target = cellIndex(m, tx, ty);
        if (m.walls[stand] || boxes.has(stand) || m.walls[target] || boxes.has(target) || parent[stand] === -2) continue;
        const crates = node.crates.filter(c => c !== crate); crates.push(target); crates.sort((a, b) => a - b);
        const key = stateKey(crate, crates); if (seen.has(key)) continue;
        if (!isWon(m, crates) && findDeadlocks(m, crates).length) continue;
        const segment = walkPath(stand) + dir;
        const index = queue.length; queue.push({ player: crate, crates }); parents.push({ prev: nodeIndex, path: segment }); seen.set(key, index);
        if (isWon(m, crates)) {
          const moves = reconstruct(index), replay = replayMoves(m.level, moves, initial);
          if (!replay.ok) return { ok: false, moves: '', pushCount: 0, nodes: queue.length, reason: `求解器内部回放失败：${replay.reason}` };
          return { ok: true, moves, pushCount: parents[index] ? countPushes(parents, index) : 0, nodes: queue.length, reason: '', state: replay.state };
        }
        if (queue.length >= maxNodes) { capHit = true; break; }
      }
      if (capHit) break;
    }
    if (capHit) break;
  }
  return { ok: false, moves: '', pushCount: 0, nodes: queue.length, reason: capHit ? `搜索达到 ${maxNodes} 个推动状态上限；未找到解不代表关卡不可解` : '推动状态空间已搜索完毕，未找到可完成路线' };
}

function countPushes(parents, index) { let n = 0; while (index > 0) { n++; index = parents[index].prev; } return n; }
