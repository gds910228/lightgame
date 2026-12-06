import { LEVELS } from './js/levels.js';
import { solveGrid, validateGrid } from './js/solver.js';
import { getVariant, getDailyLevel } from './js/daily.js';

if (LEVELS.length !== 100) throw new Error(`Expected 100 levels, got ${LEVELS.length}`);
const summary = {};
let maxNodes = 0;
for (const [index, level] of LEVELS.entries()) {
  const valid = validateGrid(level, { connected: true, requireSolution: true });
  if (!valid.ok) throw new Error(`${level.id}: ${valid.error}`);
  const result = solveGrid(level, { maxSolutions: 2, maxNodes: 200000 });
  if (!result.unique || !result.exhausted || result.count !== 1 || result.unknown) throw new Error(`${level.id}: not exhaustively unique`);
  if (result.solution.some((v, i) => v !== level.solution[i])) throw new Error(`${level.id}: solution mismatch`);
  if (result.nodes > 200000) throw new Error(`${level.id}: node cap exceeded`);
  maxNodes = Math.max(maxNodes, result.nodes);
  const key = `${level.size}×${level.size} ${level.difficulty}`;
  summary[key] ??= { count: 0, clues: [Infinity, 0], nodes: [Infinity, 0], block: 0, jigsaw: 0 };
  const row = summary[key]; row.count++;
  row.clues = [Math.min(row.clues[0], level.clues), Math.max(row.clues[1], level.clues)];
  row.nodes = [Math.min(row.nodes[0], result.nodes), Math.max(row.nodes[1], result.nodes)];
  row[level.variant]++;
  if ((index + 1) % 10 === 0) console.log(`verified ${index + 1}/100`);
}
for (const official of LEVELS) {
  const variant = getVariant('2026-12-05', [official]), daily = getDailyLevel('2026-12-05', [official]), map = variant.modifier.digitMap;
  const valid = validateGrid(daily, { connected: true, requireSolution: true });
  if (!valid.ok) throw new Error(`${official.id} daily: ${valid.error}`);
  if (daily.size !== official.size || daily.variant !== official.variant || daily.regions.some((value, index) => value !== official.regions[index])) throw new Error(`${official.id} daily: dimensions/regions changed`);
  for (let i = 0; i < daily.givens.length; i++) {
    if (daily.givens[i] !== (official.givens[i] ? map[official.givens[i] - 1] : 0) || daily.solution[i] !== map[official.solution[i] - 1]) throw new Error(`${official.id} daily: inconsistent digit relabel`);
  }
  const result = solveGrid(daily, { maxSolutions: 2, maxNodes: 200000 });
  if (!result.unique || !result.exhausted || result.count !== 1 || result.unknown || result.solution.some((value, index) => value !== daily.solution[index])) throw new Error(`${official.id} daily: not exhaustively unique`);
}
console.log('PASS: 100/100 deterministic digit-relabel daily variants exhaustively unique');
console.table(Object.entries(summary).map(([group, row]) => ({ group, ...row, clues: row.clues.join('–'), nodes: row.nodes.join('–') })));
console.log(`PASS: 100/100 exhaustively unique; max nodes ${maxNodes}`);
