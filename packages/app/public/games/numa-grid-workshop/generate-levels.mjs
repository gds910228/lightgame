// Deterministic author-time generator. Runtime play never imports or runs this file.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { blockRegions, defaultBlocks, solveGrid, validateGrid } from './js/solver.js';

const SEED = 0x4e554d41; // "NUMA"
let randomState = SEED >>> 0;
function random() {
  let x = randomState;
  x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
  randomState = x >>> 0;
  return randomState / 4294967296;
}
const int = (n) => Math.floor(random() * n);
function shuffle(values) {
  const a = values.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = int(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const range = (n) => Array.from({ length: n }, (_, i) => i);

function standardSolution(n, br, bc) {
  const bands = shuffle(range(n / br));
  const rows = bands.flatMap((band) => shuffle(range(br).map((r) => band * br + r)));
  const stacks = shuffle(range(n / bc));
  const cols = stacks.flatMap((stack) => shuffle(range(bc).map((c) => stack * bc + c)));
  const digits = shuffle(range(n).map((v) => v + 1));
  const pattern = (r, c) => (bc * (r % br) + Math.floor(r / br) + c) % n;
  return rows.flatMap((r) => cols.map((c) => digits[pattern(r, c)]));
}

function growRegions(n) {
  // A randomized Warnsdorff Hamiltonian path, cut into N connected N-cell regions.
  // This avoids the stranded-cell failures of unconstrained multi-source growth.
  for (let attempt = 0; attempt < 60; attempt++) {
    const path = [int(n * n)];
    const visited = new Set(path);
    let steps = 0;
    const neighbors = (cell) => {
      const r = Math.floor(cell / n), c = cell % n;
      return [cell - 1, cell + 1, cell - n, cell + n].filter((next) => {
        if (next < 0 || next >= n * n) return false;
        const nr = Math.floor(next / n), nc = next % n;
        return Math.abs(nr - r) + Math.abs(nc - c) === 1;
      });
    };
    function walk() {
      if (path.length === n * n) return true;
      if (++steps > 60000) return false;
      const options = neighbors(path[path.length - 1]).filter((cell) => !visited.has(cell));
      const ranked = options.map((cell) => ({ cell, noise: random(), degree: neighbors(cell).filter((x) => !visited.has(x)).length }));
      ranked.sort((a, b) => a.degree - b.degree || a.noise - b.noise);
      for (const { cell } of ranked) {
        visited.add(cell); path.push(cell);
        if (walk()) return true;
        path.pop(); visited.delete(cell);
      }
      return false;
    }
    if (!walk()) continue;
    const regions = Array(n * n);
    path.forEach((cell, position) => { regions[cell] = Math.floor(position / n); });
    if (validateGrid({ size: n, regions, givens: Array(n * n).fill(0) }, { connected: true }).ok) return regions;
  }
  throw new Error(`无法为 ${n}×${n} 生成连通区域`);
}

const targets = {
  4: [12, 10, 8, 6, 5],
  6: [24, 20, 16, 13, 11],
  9: [42, 34, 28, 24, 21],
};
const nodeTargets = {
  4: [2, 8, 20, 45, 90],
  6: [10, 45, 140, 450, 1100],
  9: [35, 180, 650, 2200, 6500],
};
const difficultyNames = ['tutorial', 'easy', 'medium', 'hard', 'expert'];

function makeCandidate(n, difficulty, variant, blockFlip, serial) {
  const [br, bc] = n === 6 && blockFlip ? [3, 2] : defaultBlocks(n);
  let regions, solution;
  if (variant === 'block') {
    regions = blockRegions(n, br, bc);
    solution = standardSolution(n, br, bc);
  } else {
    for (let retry = 0; retry < 20; retry++) {
      regions = growRegions(n);
      const result = solveGrid({ size: n, regions, givens: Array(n * n).fill(0) }, { maxSolutions: 1, maxNodes: 250000 });
      if (result.solution) { solution = result.solution; break; }
    }
    if (!solution) throw new Error('不规则区域未能生成完整解');
  }
  const givens = solution.slice();
  const target = targets[n][difficulty];
  for (const cell of shuffle(range(n * n))) {
    if (givens.filter(Boolean).length <= target) break;
    const old = givens[cell]; givens[cell] = 0;
    const checked = solveGrid({ size: n, regions, givens }, { maxSolutions: 2, maxNodes: 100000 });
    if (!checked.unique || !checked.exhausted || checked.solution.some((v, i) => v !== solution[i])) givens[cell] = old;
  }
  const measured = solveGrid({ size: n, regions, givens }, { maxSolutions: 2, maxNodes: 200000 });
  if (!measured.unique || !measured.exhausted || measured.count !== 1) throw new Error('候选题未通过唯一解验证');
  const clues = givens.filter(Boolean).length;
  const clueCost = Math.abs(clues - target) * 2.5;
  const nodeCost = Math.abs(Math.log2((measured.nodes + 1) / (nodeTargets[n][difficulty] + 1)));
  return {
    id: `ngw-${String(serial).padStart(3, '0')}`,
    size: n, variant, blockRows: br, blockCols: bc, difficulty: difficultyNames[difficulty],
    regions, givens, solution, clues, nodes: measured.nodes,
    generation: { seed: SEED, candidate: serial, targetClues: target, score: +(clueCost + nodeCost).toFixed(4) },
  };
}

const plan = [];
for (const [n, perDifficulty] of [[4, 4], [6, 6], [9, 10]]) {
  for (let d = 0; d < 5; d++) {
    for (let k = 0; k < perDifficulty; k++) plan.push({ n, d, variant: k % 2 ? 'jigsaw' : 'block', flip: k % 4 >= 2 });
  }
}
const levels = [];
for (let p = 0; p < plan.length; p++) {
  const item = plan[p];
  const candidates = [];
  const poolSize = item.d >= 3 ? 12 : item.d === 2 ? 5 : 3;
  for (let c = 0; c < poolSize; c++) candidates.push(makeCandidate(item.n, item.d, item.variant, item.flip, p * 12 + c + 1));
  candidates.sort((a, b) => a.generation.score - b.generation.score || a.nodes - b.nodes);
  const chosen = candidates[0];
  chosen.id = `ngw-${String(levels.length + 1).padStart(3, '0')}`;
  chosen.generation.selectedFrom = candidates.length;
  delete chosen.generation.candidate;
  levels.push(chosen);
  console.log(`${chosen.id} ${chosen.size}x${chosen.size} ${chosen.difficulty} ${chosen.variant} clues=${chosen.clues} nodes=${chosen.nodes}`);
}
if (levels.length !== 100) throw new Error('题目数量不是 100');
const distribution = {};
for (const l of levels) {
  const key = `${l.size}/${l.difficulty}/${l.variant}`;
  distribution[key] = (distribution[key] || 0) + 1;
}
const body = `// GENERATED by generate-levels.mjs with xorshift32 seed 0x${SEED.toString(16).toUpperCase()}.\n` +
  `// Static, author-selected unique puzzles. Do not regenerate during play.\n` +
  `export const LEVELS = ${JSON.stringify(levels)};\n` +
  `export const LEVEL_BY_ID = new Map(LEVELS.map((level) => [level.id, level]));\n` +
  `export const DISTRIBUTION = ${JSON.stringify(distribution)};\n`;
const output = fileURLToPath(new URL('./js/levels.js', import.meta.url));
writeFileSync(output, body, 'utf8');
console.log(`Wrote ${levels.length} levels to ${output}; final RNG ${randomState}`);
