/* Numa Grid Workshop — pure, deterministic constraint solver. No DOM dependencies. */
export const SIZES = [4, 6, 9];
export const DIFFICULTIES = ['tutorial', 'easy', 'medium', 'hard', 'expert'];
export const DEFAULT_MAX_NODES = 200000;

const popcount = (x) => {
  let n = 0;
  while (x) { x &= x - 1; n++; }
  return n;
};
const bitValues = (mask, n, out = []) => {
  for (let d = 1; d <= n; d++) if (mask & (1 << (d - 1))) out.push(d);
  return out;
};
const chineseSize = (n) => `尺寸必须是 4、6 或 9，收到 ${String(n)}`;

/** Validate dimensions, a flat region-id map, givens, and optionally a solution. */
export function validateGrid(level, { connected = false, requireSolution = false } = {}) {
  if (!level || typeof level !== 'object') return { ok: false, error: '题目数据必须是对象' };
  const n = Number(level.size ?? level.n);
  if (!SIZES.includes(n)) return { ok: false, error: chineseSize(level.size ?? level.n) };
  const cells = n * n;
  const givens = level.givens ?? level.grid;
  if (!Array.isArray(givens) || givens.length !== cells) {
    return { ok: false, error: `已知数数组必须恰好包含 ${cells} 格` };
  }
  if (givens.some((v) => !Number.isInteger(v) || v < 0 || v > n) || Array.from({ length: cells }, (_, i) => i).some((i) => !Object.hasOwn(givens, i))) {
    return { ok: false, error: `已知数只能是 0 到 ${n} 的整数，且数组不能含空槽` };
  }
  if (!Array.isArray(level.regions) || level.regions.length !== cells) {
    return { ok: false, error: `区域数组必须恰好包含 ${cells} 格` };
  }
  if (level.regions.some((v) => !Number.isInteger(v) || v < 0 || v >= n) || Array.from({ length: cells }, (_, i) => i).some((i) => !Object.hasOwn(level.regions, i))) {
    return { ok: false, error: `区域编号必须是 0 到 ${n - 1} 的整数，且数组不能含空槽` };
  }
  const counts = Array(n).fill(0);
  for (const id of level.regions) counts[id]++;
  for (let r = 0; r < n; r++) {
    if (counts[r] !== n) return { ok: false, error: `区域 ${r + 1} 应有 ${n} 格，实际为 ${counts[r]} 格` };
  }
  if (connected) {
    for (let id = 0; id < n; id++) {
      const start = level.regions.indexOf(id);
      const seen = new Set([start]);
      const queue = [start];
      for (let q = 0; q < queue.length; q++) {
        const c = queue[q], r = Math.floor(c / n), col = c % n;
        for (const next of [c - 1, c + 1, c - n, c + n]) {
          if (next < 0 || next >= cells || seen.has(next) || level.regions[next] !== id) continue;
          const nr = Math.floor(next / n), nc = next % n;
          if (Math.abs(nr - r) + Math.abs(nc - col) !== 1) continue;
          seen.add(next); queue.push(next);
        }
      }
      if (seen.size !== n) return { ok: false, error: `区域 ${id + 1} 必须四向连通` };
    }
  }
  const unitError = checkUnits(givens, level.regions, n, true);
  if (unitError) return { ok: false, error: unitError };
  const solution = level.solution;
  if (requireSolution && !Array.isArray(solution)) return { ok: false, error: '缺少完整解答' };
  if (solution != null) {
    if (!Array.isArray(solution) || solution.length !== cells || solution.some((v) => !Number.isInteger(v) || v < 1 || v > n) || Array.from({ length: cells }, (_, i) => i).some((i) => !Object.hasOwn(solution, i))) {
      return { ok: false, error: `解答必须是由 1 到 ${n} 组成的 ${cells} 格稠密数组` };
    }
    const solutionError = checkUnits(solution, level.regions, n, false);
    if (solutionError) return { ok: false, error: `解答无效：${solutionError}` };
    for (let i = 0; i < cells; i++) {
      if (givens[i] && givens[i] !== solution[i]) return { ok: false, error: `第 ${i + 1} 格的已知数与解答不一致` };
    }
  }
  return { ok: true, size: n };
}

function checkUnits(grid, regions, n, blanks) {
  const full = (1 << n) - 1;
  const check = (values, label) => {
    let mask = 0;
    for (const value of values) {
      if (!value) { if (blanks) continue; return `${label}仍有空格`; }
      const bit = 1 << (value - 1);
      if (mask & bit) return `${label}出现重复数字 ${value}`;
      mask |= bit;
    }
    if (!blanks && mask !== full) return `${label}没有恰好包含 1 到 ${n}`;
    return '';
  };
  for (let r = 0; r < n; r++) {
    const error = check(grid.slice(r * n, r * n + n), `第 ${r + 1} 行`);
    if (error) return error;
  }
  for (let c = 0; c < n; c++) {
    const values = Array.from({ length: n }, (_, r) => grid[r * n + c]);
    const error = check(values, `第 ${c + 1} 列`);
    if (error) return error;
  }
  for (let id = 0; id < n; id++) {
    const values = [];
    for (let i = 0; i < n * n; i++) if (regions[i] === id) values.push(grid[i]);
    const error = check(values, `区域 ${id + 1}`);
    if (error) return error;
  }
  return '';
}

/** Standard block map; blockRows × blockCols describes each block. */
export function blockRegions(n, blockRows, blockCols) {
  if (!SIZES.includes(n) || !Number.isInteger(blockRows) || !Number.isInteger(blockCols) || blockRows * blockCols !== n) {
    throw new Error('标准宫尺寸无效');
  }
  return Array.from({ length: n * n }, (_, i) => {
    const r = Math.floor(i / n), c = i % n;
    return Math.floor(r / blockRows) * (n / blockCols) + Math.floor(c / blockCols);
  });
}

export function defaultBlocks(n) {
  return n === 4 ? [2, 2] : n === 6 ? [2, 3] : [3, 3];
}

/**
 * Solve a level with MRV backtracking, singleton and hidden-single propagation.
 * count is the number found (bounded by maxSolutions), not a claimed total when capped.
 * exhausted means the search tree was completely traversed. unique requires exhaustion.
 * unknown means this invocation could not decide zero/unique/non-unique status.
 */
export function solveGrid(level, { maxSolutions = 2, maxNodes = DEFAULT_MAX_NODES } = {}) {
  const valid = validateGrid(level);
  if (!valid.ok) {
    return { valid: false, error: valid.error, solutions: [], count: 0, unique: false, exhausted: false, unknown: true, nodes: 0, capped: false };
  }
  if (!Number.isInteger(maxSolutions) || maxSolutions < 1 || maxSolutions > 100) {
    return { valid: false, error: 'maxSolutions 必须是 1 到 100 的整数', solutions: [], count: 0, unique: false, exhausted: false, unknown: true, nodes: 0, capped: false };
  }
  if (!Number.isInteger(maxNodes) || maxNodes < 1 || maxNodes > 10000000) {
    return { valid: false, error: 'maxNodes 必须是 1 到 10000000 的整数', solutions: [], count: 0, unique: false, exhausted: false, unknown: true, nodes: 0, capped: false };
  }
  const n = valid.size, cells = n * n, full = (1 << n) - 1;
  const grid = level.givens ? level.givens.slice() : level.grid.slice();
  const regions = level.regions;
  const rows = Array(n).fill(0), cols = Array(n).fill(0), boxes = Array(n).fill(0);
  const trail = [];
  const solutions = [];
  let nodes = 0, capped = false;

  function candidates(i) {
    const r = Math.floor(i / n), c = i % n;
    return full & ~(rows[r] | cols[c] | boxes[regions[i]]);
  }
  function assign(i, value) {
    const bit = 1 << (value - 1), r = Math.floor(i / n), c = i % n, b = regions[i];
    if (grid[i] || (rows[r] | cols[c] | boxes[b]) & bit) return false;
    trail.push(i);
    grid[i] = value; rows[r] |= bit; cols[c] |= bit; boxes[b] |= bit;
    return true;
  }
  function undo(mark) {
    while (trail.length > mark) {
      const i = trail.pop(), value = grid[i], bit = 1 << (value - 1);
      const r = Math.floor(i / n), c = i % n, b = regions[i];
      grid[i] = 0; rows[r] &= ~bit; cols[c] &= ~bit; boxes[b] &= ~bit;
    }
  }
  for (let i = 0; i < cells; i++) {
    if (grid[i]) {
      const value = grid[i]; grid[i] = 0;
      if (!assign(i, value)) return { valid: false, error: '已知数冲突', solutions: [], count: 0, unique: false, exhausted: false, unknown: true, nodes: 0, capped: false };
    }
  }

  function propagate() {
    let changed = true;
    while (changed) {
      changed = false;
      for (let i = 0; i < cells; i++) {
        if (grid[i]) continue;
        const mask = candidates(i);
        if (!mask) return false;
        if ((mask & (mask - 1)) === 0) {
          if (!assign(i, bitValues(mask, n)[0])) return false;
          changed = true;
        }
      }
      // Hidden singles in every row, column and region unit.
      for (let unitType = 0; unitType < 3; unitType++) {
        for (let u = 0; u < n; u++) {
          for (let d = 1; d <= n; d++) {
            const bit = 1 << (d - 1);
            let found = false, place = -1, amount = 0;
            for (let k = 0; k < n; k++) {
              const i = unitType === 0 ? u * n + k : unitType === 1 ? k * n + u : regionCell(u, k);
              if (grid[i] === d) { found = true; break; }
              if (!grid[i] && (candidates(i) & bit)) { place = i; amount++; }
            }
            if (!found && amount === 0) return false;
            if (!found && amount === 1) {
              if (!assign(place, d)) return false;
              changed = true;
            }
          }
        }
      }
    }
    return true;
  }
  const regionCells = Array.from({ length: n }, () => []);
  for (let i = 0; i < cells; i++) regionCells[regions[i]].push(i);
  function regionCell(id, k) { return regionCells[id][k]; }

  function search() {
    if (capped || solutions.length >= maxSolutions) return;
    if (nodes >= maxNodes) { capped = true; return; }
    nodes++;
    const mark = trail.length;
    if (!propagate()) { undo(mark); return; }
    let best = -1, bestMask = 0, bestCount = n + 1;
    for (let i = 0; i < cells; i++) {
      if (grid[i]) continue;
      const mask = candidates(i), count = popcount(mask);
      if (count < bestCount) { best = i; bestMask = mask; bestCount = count; if (count === 2) break; }
    }
    if (best < 0) {
      solutions.push(grid.slice());
      undo(mark);
      return;
    }
    for (const value of bitValues(bestMask, n)) {
      const branch = trail.length;
      if (assign(best, value)) search();
      undo(branch);
      if (capped || solutions.length >= maxSolutions) break;
    }
    undo(mark);
  }
  search();
  const reachedSolutionLimit = solutions.length >= maxSolutions;
  const exhausted = !capped && !reachedSolutionLimit;
  const count = solutions.length;
  const unique = exhausted && count === 1;
  const unknown = !exhausted && count < 2;
  return {
    valid: true, solutions, solution: solutions[0] ? solutions[0].slice() : null,
    count, unique, exhausted, unknown, nodes, capped,
  };
}

export function candidateMask(grid, regions, n, index) {
  const full = (1 << n) - 1;
  let used = 0;
  const r = Math.floor(index / n), c = index % n;
  for (let i = 0; i < grid.length; i++) {
    if (!grid[i]) continue;
    if (Math.floor(i / n) === r || i % n === c || regions[i] === regions[index]) used |= 1 << (grid[i] - 1);
  }
  return full & ~used;
}

export function conflictsFor(grid, regions, n, index) {
  const value = grid[index];
  if (!value) return [];
  const result = [], r = Math.floor(index / n), c = index % n;
  for (let i = 0; i < grid.length; i++) {
    if (i !== index && grid[i] === value && (Math.floor(i / n) === r || i % n === c || regions[i] === regions[index])) result.push(i);
  }
  return result;
}
