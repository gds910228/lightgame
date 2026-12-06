#!/usr/bin/env node
// Cratecraft Workshop —— 求解器差分测试。
//
// 参照 = scripts/reference/solve-level-bfs-20261205.mjs（2026-12-05 求解器升级之前的生产 BFS，冻结副本）；
// 被测 = js/logic.js 的 solveLevel（推动数最优 A*），可用 --impl=<模块路径> 换成别的实现做自检 / 反例实验。
//
// 执行方式（内存纪律）：单进程、顺序执行，同一时刻只有一个求解在跑；每比对完一条立刻把结果追加落盘。
// 中断（超时 / 被杀 / 内存不足）后重跑同一条命令会从断点续跑，不从头来。建议：
//   timeout 3600 node --max-old-space-size=2048 scripts/solver-differential.mjs
//
// 比对集（固定种子，可复现；会打印集合指纹以便核对两次运行一致）：
//   旧 24 官办关、新 24 官办关、逆向拉箱生成盘（天然可解）、随机盘（多数不可解）、含 * / + 叠加字符的盘、
//   扰动盘（从可解盘出发做 1–3 次“合法且不报警”的推动，大多看着没事其实已不可解），
//   以及上述盘的中局（solveLevel 的 initial 入参）：沿解路径每次推动之后的局面 + 随机合法游走后的局面。
// 比对项：ok、pushCount（最少推动数）、moves 经生产 replayMoves 回放为 won 且推动数一致。
//   旧 BFS 达上限而新 A* 解出的盘单独统计（只校验新解回放；旧实现无法验证最优性），不计入不一致。
//   小盘额外用“无任何剪枝的穷举”（kit.solveExhaustive）做地面真值复核，确认两边剪枝都没有误杀。
// 任何真不一致 → 退出码 1；比对集没跑完 → 退出码 3；全部跑完且一致 → 退出码 0。
//
// 用法：
//   node scripts/solver-differential.mjs                      全量（断点续跑）
//   node scripts/solver-differential.mjs --quick              开发用缩小样本
//   node scripts/solver-differential.mjs --cap=400            换节点上限（小上限可大量触发“达上限 / 穷尽”分支）
//   node scripts/solver-differential.mjs --max-new=300        本次最多新跑 300 条，然后以退出码 3 结束（分段续跑）
//   node scripts/solver-differential.mjs --summarize          不跑新的，只汇总已落盘的结果
//   node scripts/solver-differential.mjs --impl=<模块路径> --out=<目录>
import { createHash } from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  rng, generateDirected, wallPattern, crop, randomBoard, makeLevel, boardStats,
  renderState, movePlayerOntoGoal, legalPushes, solveExhaustive
} from './kit.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(here, '..', '..', '..', '..'); // scripts/ → cratecraft-workshop/ → games/ → packages/ → 仓库根
const REFERENCE = path.join(here, 'reference', 'solve-level-bfs-20261205.mjs');
const PRODUCTION = path.join(here, '..', 'js', 'logic.js');
const SEED = 20261205;
const EXHAUSTIVE_MAX_AREA = 60, EXHAUSTIVE_MAX_CRATES = 3;
const CATEGORY_LABEL = {
  bothOk: '都可解（最少推动数、回放一致）',
  oldCappedNewSolved: '旧达上限 / 新解出（仅校验回放；旧实现无法验证最优性）',
  oldFailedNewSolved: '旧判无解 / 新解出',
  oldSolvedNewFailed: '旧解出 / 新失败（含新达上限）',
  bothExhausted: '都不可解·均穷尽',
  oldExhaustedNewCapped: '都无解·旧穷尽而新达上限（新无结论）',
  oldCappedNewExhausted: '都无解·旧达上限而新穷尽（旧无结论）',
  bothCapped: '都达上限·均无结论',
  harnessError: '比对过程异常'
};

function parseArgs(argv) {
  const out = {};
  for (const raw of argv) {
    if (!raw.startsWith('--')) continue;
    const i = raw.indexOf('='), key = i < 0 ? raw.slice(2) : raw.slice(2, i);
    out[key] = i < 0 ? 'true' : raw.slice(i + 1);
  }
  return out;
}
const pct = (list, p) => { if (!list.length) return 0; const s = [...list].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
const fmtMs = ms => ms >= 10000 ? `${(ms / 1000).toFixed(1)} s` : `${ms.toFixed(0)} ms`;

// ---------------------------------------------------------------- 参数与模块
const args = parseArgs(process.argv.slice(2));
const opts = {
  quick: args.quick === 'true',
  cap: Math.max(100, Math.min(200000, Number(args.cap) || 50000)),
  implPath: path.resolve(args.impl || PRODUCTION),
  outDir: path.resolve(args.out || path.join(REPO, '.scratch', 'workshop-fix', 'crate-diff')),
  exhaustive: args['no-exhaustive'] !== 'true',
  maxNew: Number.isFinite(Number(args['max-new'])) && args['max-new'] !== undefined ? Math.max(0, Number(args['max-new'])) : Infinity,
  summarize: args.summarize === 'true'
};
const SIZES = opts.quick
  ? { reverse: 120, random: 100, mutated: 60, along: 1, walks: 1 }
  : { reverse: 600, random: 500, mutated: 400, along: 2, walks: 2 };

const reference = await import(pathToFileURL(REFERENCE).href);
const production = await import(pathToFileURL(PRODUCTION).href);        // 回放校验与中局构造永远用真正的生产模块
const implementation = await import(pathToFileURL(opts.implPath).href); // 被测实现（默认就是生产模块）
const { createState, reduceMove } = production;

// ---------------------------------------------------------------- 构造比对集（确定性）
const cases = [], groupCount = new Map();
const add = (group, rows, initial = null) => {
  cases.push({ group, rows, initial: initial ? { player: initial.player, crates: [...initial.crates], moves: initial.moves, pushes: initial.pushes, status: initial.status } : null });
  groupCount.set(group, (groupCount.get(group) || 0) + 1);
};
const random = rng(SEED);
const styles = ['none', 'pillars', 'bars', 'rooms', 'mirror', 'rot', 'scatter'];
const densityOf = () => [0.08, 0.14, 0.2][Math.floor(random() * 3)];
const styleOf = () => styles[Math.floor(random() * styles.length)];

/**
 * 收集中局：沿解路径（每次推动之后）+ 随机合法游走（含推箱）。
 * 只收 status 仍为 playing 的局面，即游戏内检测器没有报警的局面；路径中局用生产求解器的解来走，保证比对集与 --impl 无关。
 */
function addMidStates(group, level, { along = 1, walks = 1, everyPush = 1 } = {}) {
  const state0 = createState(level);
  if (state0.status !== 'playing') return;
  const solution = production.solveLevel(level);
  if (solution.ok && solution.moves) {
    let state = state0, pushIndex = 0; const afterPush = [];
    for (const ch of solution.moves) { const r = reduceMove(level, state, ch); if (!r.moved) break; state = r.state; if (r.pushed) afterPush.push({ state, index: ++pushIndex }); }
    const total = afterPush.length;
    const wanted = everyPush > 1
      ? [...new Set([...afterPush.map(p => p.index).filter(i => (i - 1) % everyPush === 0), total])]
      : along <= 1 ? [Math.ceil(total / 2)] : [...new Set([1, Math.ceil(total / 3), Math.ceil(total * 2 / 3), Math.max(1, total - 1)])];
    for (const p of afterPush) if (wanted.includes(p.index) && p.state.status === 'playing') add(group, level.rows, p.state);
  }
  for (let w = 0; w < walks; w++) {
    let state = state0, pushes = 0; const target = 1 + Math.floor(random() * 2);
    for (let step = 0; step < 200 && pushes < target; step++) {
      const r = reduceMove(level, state, 'UDLR'[Math.floor(random() * 4)]);
      if (!r.moved) continue;
      state = r.state; if (r.pushed) pushes++;
      if (state.status !== 'playing') break;
    }
    if (pushes > 0 && state.status === 'playing') add(group, level.rows, state);
  }
}

// 1) 旧 24 关 + 新 24 关（各含中局：旧关沿解路径每次推动都收；新关每 3 次推动收 1 个 + 最后一个）
const { oldOfficialLevels } = await import(pathToFileURL(path.join(here, 'reference', 'official-levels-before-20261205.mjs')).href);
const { OFFICIAL_LEVELS } = await import(pathToFileURL(PRODUCTION.replace(/logic\.js$/, 'levels.js')).href);
for (const level of oldOfficialLevels()) { add('旧官办', level.rows); addMidStates('旧官办·中局', level, { walks: SIZES.walks, everyPush: 1 }); }
for (const level of OFFICIAL_LEVELS) { add('新官办', level.rows); addMidStates('新官办·中局', level, { walks: SIZES.walks, everyPush: 3 }); }

// 2) 逆向拉箱生成盘（天然可解）+ 中局。约三成把玩家挪到空目标格上（含 +），约两成允许箱子停在别的目标上（含 *）
const solvableBoards = [];
for (let tries = 0; tries < 40000 && (groupCount.get('逆向生成') || 0) < SIZES.reverse; tries++) {
  const cols = 6 + Math.floor(random() * 9), rows = 5 + Math.floor(random() * 6), crates = 1 + Math.floor(random() * 5);
  const gen = generateDirected(random, {
    cols, rows, crates, wallCells: wallPattern(random, cols - 2, rows - 2, styleOf(), densityOf()),
    minDist: 1 + Math.floor(random() * 6), maxPulls: 70, allowOverlay: random() < 0.2
  });
  if (!gen) continue;
  const board = crop(gen.rows);
  if (board[0].length < 6 || board[0].length > 14 || board.length < 5 || board.length > 10 || boardStats(board).crates !== crates) continue;
  const rows2 = random() < 0.3 ? (movePlayerOntoGoal(board, random) || board) : board;
  add('逆向生成', rows2); solvableBoards.push(rows2);
}
for (const rows of solvableBoards) addMidStates('逆向·中局', makeLevel(rows), { along: SIZES.along, walks: SIZES.walks });

// 3) 随机盘（多数不可解；一半必有一个目标压在箱子下面得到 *；部分把玩家挪到目标上得到 +）+ 中局
const randomBoards = [];
for (let tries = 0; tries < 40000 && (groupCount.get('随机盘') || 0) < SIZES.random; tries++) {
  const cols = 6 + Math.floor(random() * 9), rows = 5 + Math.floor(random() * 6), crates = 1 + Math.floor(random() * 5);
  const board = randomBoard(random, cols, rows, crates, random() * 0.3, { goalUnderCrate: random() < 0.5 });
  if (!board) continue;
  const rows2 = random() < 0.25 ? (movePlayerOntoGoal(board, random) || board) : board;
  add('随机盘', rows2); randomBoards.push(rows2);
}
for (const rows of randomBoards) addMidStates('随机·中局', makeLevel(rows), { along: SIZES.along, walks: SIZES.walks });

// 4) 扰动盘：从可解盘出发做 1–3 次合法推动，且游戏内检测器不报警——大多“看着没事其实已不可解”+ 中局
const mutatedBoards = [];
for (let tries = 0; tries < 40000 && (groupCount.get('扰动盘') || 0) < SIZES.mutated; tries++) {
  const source = solvableBoards[Math.floor(random() * solvableBoards.length)];
  const level = makeLevel(source); let state = createState(level), ok = state.status === 'playing';
  const pushes = 1 + Math.floor(random() * 3);
  for (let p = 0; ok && p < pushes; p++) {
    const options = legalPushes(level.rows, state.crates, state.player);
    if (!options.length) { ok = false; break; }
    const pick = options[Math.floor(random() * options.length)];
    const moved = reduceMove(level, { ...state, player: pick.stand }, pick.dir);
    if (!moved.pushed || moved.state.status !== 'playing') { ok = false; break; }
    state = moved.state;
  }
  if (!ok) continue;
  const rows = renderState(level.rows, state.crates, state.player);
  if (rows[0].length < 6 || rows[0].length > 14 || rows.length < 5 || rows.length > 10 || rows.join('/') === source.join('/')) continue;
  add('扰动盘', rows); mutatedBoards.push(rows);
}
for (const rows of mutatedBoards) addMidStates('扰动·中局', makeLevel(rows), { along: SIZES.along, walks: SIZES.walks });

// 比对集指纹：同一份代码 + 同一种子 + 同一规模必须得到同一指纹
const fingerprint = createHash('sha256').update(cases.map(c => `${c.group}|${c.rows.join('/')}|${c.initial ? `${c.initial.player}:${c.initial.crates.join(',')}` : ''}`).join('\n')).digest('hex').slice(0, 16);
const boards = cases.filter(c => !c.initial), mids = cases.filter(c => c.initial);
const hasStar = boards.filter(c => c.rows.join('').includes('*')).length, hasPlus = boards.filter(c => c.rows.join('').includes('+')).length;

// ---------------------------------------------------------------- 逐条比对
function replayValid(level, result, initial) {
  const replay = production.replayMoves(level, result.moves, initial || null);
  return replay.ok && replay.state.status === 'won' && replay.steps === result.moves.length && replay.state.pushes - (initial ? initial.pushes : 0) === result.pushCount;
}

/** 比对一条用例；返回可落盘的结果对象（mismatch 非空即真不一致）。 */
function compareCase(c) {
  const level = makeLevel(c.rows, { settings: { nodeCap: opts.cap, animMs: 110 } });
  const options = c.initial ? { maxNodes: opts.cap, initial: c.initial } : { maxNodes: opts.cap };
  let oldMs = 0, newMs = 0, old, nu;
  try { const t0 = performance.now(); old = reference.solveLevel(level, options); oldMs = performance.now() - t0; } catch (error) { return harnessError(c, `参照实现抛出异常：${error && error.message}`); }
  try { const t1 = performance.now(); nu = implementation.solveLevel(level, options); newMs = performance.now() - t1; } catch (error) { return harnessError(c, `被测实现抛出异常：${error && error.message}`); }
  const oldCap = !old.ok && /上限/.test(old.reason), newCap = !nu.ok && /上限/.test(nu.reason);
  let category, mismatch = '';
  if (old.ok && nu.ok) {
    category = 'bothOk';
    if (old.pushCount !== nu.pushCount) mismatch = `最少推动数不一致：旧 ${old.pushCount} / 新 ${nu.pushCount}`;
  } else if (!old.ok && nu.ok) {
    category = oldCap ? 'oldCappedNewSolved' : 'oldFailedNewSolved';
    if (!oldCap) mismatch = `旧实现已穷尽判定无解（${old.reason}），新实现却解出 ${nu.pushCount} 推`;
  } else if (old.ok && !nu.ok) {
    category = 'oldSolvedNewFailed';
    mismatch = `旧实现解出 ${old.pushCount} 推，新实现失败（${nu.reason}）`;
  } else category = oldCap && newCap ? 'bothCapped' : oldCap ? 'oldCappedNewExhausted' : newCap ? 'oldExhaustedNewCapped' : 'bothExhausted';
  if (!mismatch && nu.ok && !replayValid(level, nu, c.initial)) mismatch = '新解经生产 replayMoves 回放未获胜或推动数不一致';
  if (!mismatch && old.ok && !replayValid(level, old, c.initial)) mismatch = '旧解经生产 replayMoves 回放未获胜或推动数不一致（参照或回放器有问题）';
  // 游戏内死锁检测器没有报警（status 仍为 playing）、但新实现确证已不可解的局面
  const unflagged = c.initial ? c.initial.status === 'playing' : production.createState(level).status === 'playing';
  const out = {
    group: c.group, mid: !!c.initial, category, oldCap, newCap, mismatch, oldMs: Math.round(oldMs * 100) / 100, newMs: Math.round(newMs * 100) / 100,
    oldNodes: old.nodes || 0, newNodes: nu.nodes || 0, newExpanded: nu.expanded || 0,
    silentDead: unflagged && !nu.ok && !newCap
  };
  if (opts.exhaustive) {
    const crates = c.initial ? c.initial.crates.length : boardStats(c.rows).crates;
    if (c.rows[0].length * c.rows.length <= EXHAUSTIVE_MAX_AREA && crates <= EXHAUSTIVE_MAX_CRATES) {
      const truth = solveExhaustive(c.rows, c.initial);
      if (truth.unresolved) out.truth = 'unresolved';
      else {
        out.truth = 'checked';
        if (!newCap && (truth.ok !== nu.ok || (truth.ok && truth.pushCount !== nu.pushCount))) {
          out.truthNewMismatch = true;
          mismatch ||= `无剪枝穷举结果（ok=${truth.ok}${truth.ok ? `，${truth.pushCount} 推` : ''}）与新实现不一致`;
        }
        if (!oldCap && (truth.ok !== old.ok || (truth.ok && truth.pushCount !== old.pushCount))) {
          out.truthOldMismatch = true;
          mismatch ||= `无剪枝穷举结果（ok=${truth.ok}${truth.ok ? `，${truth.pushCount} 推` : ''}）与旧实现不一致`;
        }
      }
    }
  }
  out.mismatch = mismatch;
  if (mismatch) { out.rows = c.rows; out.initial = c.initial; }
  return out;
}
function harnessError(c, message) {
  return { group: c.group, mid: !!c.initial, category: 'harnessError', oldCap: false, newCap: false, mismatch: message, oldMs: 0, newMs: 0, oldNodes: 0, newNodes: 0, newExpanded: 0, silentDead: false, rows: c.rows, initial: c.initial };
}

// ---------------------------------------------------------------- 落盘、续跑
fs.mkdirSync(opts.outDir, { recursive: true });
const implTag = opts.implPath === path.resolve(PRODUCTION) ? 'prod' : path.basename(opts.implPath).replace(/\.[a-z]+$/i, '');
const tag = `${opts.quick ? 'quick-' : 'full-'}cap${opts.cap}-${implTag}-${fingerprint}`;
const resultsPath = path.join(opts.outDir, `results-${tag}.jsonl`), summaryPath = path.join(opts.outDir, `summary-${tag}.json`);
if (!fs.existsSync(resultsPath)) fs.writeFileSync(path.join(opts.outDir, `cases-${tag}.json`), JSON.stringify(cases.map(c => ({ group: c.group, rows: c.rows, initial: c.initial }))));

/** 读回已落盘的结果：下标 → 结果。截断 / 损坏的行直接丢弃，对应的用例会在本次重跑。 */
function loadDone() {
  const done = new Map();
  if (!fs.existsSync(resultsPath)) return done;
  const lines = fs.readFileSync(resultsPath, 'utf8').split('\n');
  for (const line of lines) {
    if (!line.trim()) continue;
    try { const r = JSON.parse(line); if (Number.isInteger(r.i) && r.i >= 0 && r.i < cases.length && typeof r.category === 'string' && 'mismatch' in r) done.set(r.i, r); } catch { /* 截断行 */ }
  }
  return done;
}
let done = loadDone();
const record = (i, result) => {
  const line = JSON.stringify({ i, ...result });
  fs.appendFileSync(resultsPath, line + '\n');
  done.set(i, { i, ...result });
};
// 上次若在写最后一行时被中断，文件末尾会留下半行；先截到最后一个完整换行处，再继续追加。
if (fs.existsSync(resultsPath)) {
  const raw = fs.readFileSync(resultsPath, 'utf8');
  if (raw.length && !raw.endsWith('\n')) fs.writeFileSync(resultsPath, raw.slice(0, raw.lastIndexOf('\n') + 1));
}

console.log('== Cratecraft 求解器差分测试 ==');
console.log(`参照：${path.relative(process.cwd(), REFERENCE)}（改动前生产 BFS 冻结副本）`);
console.log(`被测：${path.relative(process.cwd(), opts.implPath)}`);
console.log(`节点上限：两份实现均取 ${opts.cap}（生产默认 nodeCap 为 50000）| 单进程顺序执行${opts.quick ? ' | --quick 缩小样本' : ''}`);
console.log(`比对集：${cases.length} 条 = 初始局面 ${boards.length} + 中局 ${mids.length}；含 * 的盘 ${hasStar}、含 + 的盘 ${hasPlus}；指纹 ${fingerprint}`);
for (const [group, count] of groupCount) console.log(`   ${group.padEnd(8, '　')} ${String(count).padStart(5)}`);
console.log(`结果文件：${path.relative(process.cwd(), resultsPath)}`);

// 已落盘的结果必须属于同一比对集：条数或指纹对不上就作废重来
if ([...done.keys()].some(i => i >= cases.length)) { console.log('已落盘结果与当前比对集不符，忽略旧结果。'); done = new Map(); }

if (!opts.summarize) {
  const pending = cases.map((_, i) => i).filter(i => !done.has(i));
  console.log(`已完成 ${done.size} / ${cases.length}，本次待跑 ${Math.min(pending.length, opts.maxNew)} 条`);
  const started = performance.now(); let ran = 0;
  for (const i of pending) {
    if (ran >= opts.maxNew) break;
    record(i, compareCase(cases[i])); ran++;
    if (ran % 25 === 0 || i === cases.length - 1) {
      const elapsed = performance.now() - started, left = pending.length - ran, rate = elapsed / ran;
      console.log(`   进度 ${done.size}/${cases.length}（本次 ${ran}）| 已用 ${fmtMs(elapsed)} | 预计还需 ${fmtMs(rate * Math.min(left, opts.maxNew - ran))}`);
    }
  }
}

// ---------------------------------------------------------------- 汇总
const results = [...done.values()];
const count = predicate => results.filter(predicate).length;
const sum = (predicate, field) => results.filter(predicate).reduce((total, r) => total + (r[field] || 0), 0);
const mismatches = results.filter(r => r.mismatch);
console.log('\n-- 结果 --');
for (const key of Object.keys(CATEGORY_LABEL)) {
  const n = count(r => r.category === key);
  if (n) console.log(`   ${CATEGORY_LABEL[key].padEnd(32, '　')} ${String(n).padStart(6)}`);
}
console.log(`   其中中局 ${count(r => r.mid)} 条（已跑）；“无警告但确已不可解”的局面 ${count(r => r.silentDead)} 条（新实现均给出“已穷尽”）`);
console.log(`耗时合计：旧 ${fmtMs(sum(() => true, 'oldMs'))}，新 ${fmtMs(sum(() => true, 'newMs'))}；单条最大：旧 ${fmtMs(Math.max(0, ...results.map(r => r.oldMs || 0)))}，新 ${fmtMs(Math.max(0, ...results.map(r => r.newMs || 0)))}`);
console.log(`节点合计：旧 ${sum(() => true, 'oldNodes')}，新 ${sum(() => true, 'newNodes')}（新实现展开 ${sum(() => true, 'newExpanded')}）`);
const truthChecked = count(r => r.truth === 'checked');
console.log(`无剪枝穷举复核：小盘 ${truthChecked} 条得到确证（另 ${count(r => r.truth === 'unresolved')} 条超穷举上限、无结论）；与新实现不一致 ${count(r => r.truthNewMismatch)}，与旧实现不一致 ${count(r => r.truthOldMismatch)}`);
console.log('\n-- 分组 --');
for (const [group] of groupCount) {
  const rows = results.filter(r => r.group === group);
  console.log(`   ${group.padEnd(8, '　')} 已跑 ${String(rows.length).padStart(5)}/${groupCount.get(group)} | 可解 ${String(count(r => r.group === group && (r.category === 'bothOk' || r.category === 'oldCappedNewSolved'))).padStart(5)} | 不一致 ${count(r => r.group === group && r.mismatch)}`);
}
console.log(`\n不一致：${mismatches.length}`);
for (const r of mismatches.slice(0, 20)) {
  console.log(`   #${r.i} [${r.group}] ${r.mismatch}`);
  if (r.rows) { console.log(r.rows.map(row => '      ' + row).join('\n')); if (r.initial) console.log(`      中局 player=${r.initial.player} crates=${r.initial.crates.join(',')}`); }
}
const complete = results.length === cases.length;
const summary = {
  reference: path.relative(process.cwd(), REFERENCE), implementation: path.relative(process.cwd(), opts.implPath), cap: opts.cap, quick: opts.quick, seed: SEED, fingerprint,
  total: cases.length, done: results.length, boards: boards.length, midStates: mids.length, hasStar, hasPlus,
  groups: Object.fromEntries(groupCount), categories: Object.fromEntries(Object.keys(CATEGORY_LABEL).map(key => [key, count(r => r.category === key)])),
  silentDead: count(r => r.silentDead), mismatches: mismatches.length,
  oldMs: Math.round(sum(() => true, 'oldMs')), newMs: Math.round(sum(() => true, 'newMs')), oldNodes: sum(() => true, 'oldNodes'), newNodes: sum(() => true, 'newNodes'), newExpanded: sum(() => true, 'newExpanded'),
  truthChecked, truthNewMismatch: count(r => r.truthNewMismatch), truthOldMismatch: count(r => r.truthOldMismatch)
};
fs.writeFileSync(summaryPath, JSON.stringify(summary, null, 1));
console.log(`摘要已写入 ${path.relative(process.cwd(), summaryPath)}`);
if (!complete) { console.log(`RESULT: INCOMPLETE（还差 ${cases.length - results.length} 条；重跑同一命令续跑）`); process.exit(3); }
console.log(mismatches.length ? 'RESULT: MISMATCH' : 'RESULT: CONSISTENT');
process.exit(mismatches.length ? 1 : 0);
