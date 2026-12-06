#!/usr/bin/env node
// Cratecraft Workshop —— 官办关候选生成器与选关（固定种子、可复现、边生成边落盘、可续跑）。
//
// 子命令：
//   candidates   生成某一档的候选盘，每尝试一次就追加一行到 <out>/cand-<档>-seed<种子>.jsonl（中断后重跑同一命令从断点续）
//                node scripts/generate-levels.mjs candidates --tier=6 --count=400 [--seed=20261205] [--cap=100000]
//   table        汇总 <out> 下全部候选：生成漏斗、par × 预算交叉表      node scripts/generate-levels.mjs table
//   select       按 6 档 × 4 的规则选关，打印完整 24 关表；--write 直接写入 js/levels.js；--draft 允许尚未命名的候选入选
//
// 候选来源：kit.generateDirected（带方向惯性的逆向拉箱，产物天然可解）+ kit.wallPattern（墙型模板）。
// 每个候选都由生产 solveLevel（js/logic.js）现场求解，par 取最少推动数；匹配下界（kit.pushLowerBound）用来提前筛掉不在档位窗口的盘。
// 保留并重排的旧关取自 scripts/reference/official-levels-before-20261205.mjs（改动前 24 关的冻结副本）。
// 名称与提示写在 scripts/official-curated.mjs（按棋盘指纹 boardId 索引），保证同一种子重跑得到逐字相同的 levels.js。
import path from 'node:path';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import {
  rng, generateDirected, wallPattern, crop, makeLevel, boardStats, boardKey, unreachableFloor, pushLowerBound,
  inSchema, TIERS, NODE_BUDGET
} from './kit.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(here, '..', '..', '..', '..');
const { solveLevel, replayMoves, starsFor } = await import(new URL('../js/logic.js', import.meta.url).href);
const { oldOfficialLevels } = await import(new URL('./reference/official-levels-before-20261205.mjs', import.meta.url).href);
const { CURATED } = await import(new URL('./official-curated.mjs', import.meta.url).href).catch(error => {
  if (error.code !== 'ERR_MODULE_NOT_FOUND') throw error;
  return { CURATED: {} };
});
const DEFAULT_OUT = path.join(REPO, '.scratch', 'workshop-fix', 'crate-candidates');
const DENSITIES = [0.08, 0.14, 0.2];

/** 各档生成配置：sizes = [列, 行]（含外圈墙），crates = [下限, 上限]，minDistByCrates = 按箱数选“每只箱子离自己目标的最小曼哈顿距离”区间，
 *  lbWindow = 匹配下界的筛选窗口（真实 par ≥ 下界，所以窗口上界就是想要的最大 par，下界留出绕路余量）。 */
const CONFIGS = {
  3: { sizes: [[10, 7], [10, 8], [11, 7], [11, 8]], crates: [2, 3], minDistByCrates: { 2: [[4, 5], [5, 5]], 3: [[3, 4], [3, 3]] }, lbWindow: [7, 12], maxPulls: 60 },
  4: { sizes: [[10, 8], [11, 8], [11, 9], [12, 8]], crates: [3, 3], minDistByCrates: { 3: [[4, 5]] }, lbWindow: [11, 15], maxPulls: 70 },
  5: { sizes: [[11, 9], [12, 8], [12, 9]], crates: [4, 4], minDistByCrates: { 4: [[4, 4], [4, 5]] }, lbWindow: [14, 18], maxPulls: 80 },
  6: { sizes: [[12, 8], [12, 9], [13, 9], [14, 9], [12, 10], [13, 10]], crates: [4, 4], minDistByCrates: { 4: [[5, 5], [5, 6]] }, lbWindow: [17, 20], maxPulls: 96 }
};
/** 墙型权重：结构化的隔断 / 房间 / 立柱为主，纯空场（none）只留一小部分。 */
const STYLE_WEIGHTS = [['none', 8], ['pillars', 17], ['bars', 25], ['rooms', 25], ['mirror', 10], ['rot', 10], ['scatter', 5]];
/** 各档 4 个席位的目标 par（按关号非降）；找不到恰好等于目标值的候选时退而取“不低于上一关且仍在档位窗口”的候选。 */
const TARGET_PAR = { 3: [9, 10, 11, 12], 4: [13, 14, 15, 15], 5: [16, 17, 18, 18], 6: [19, 19, 20, 20] };
/** 各档席位的偏好尺寸与箱数（档内由小到大；旧关占据的席位用 null）。 */
const SIZE_ORDER = { 3: [[10, 7], [10, 8], [11, 7], null], 4: [[10, 8], [11, 8], [11, 8], [12, 8]], 5: [[12, 8], [12, 8], [12, 9], [12, 9]], 6: [[12, 9], [12, 9], [13, 9], [12, 10]] };
const CRATES_ORDER = { 3: [2, 2, 3, null], 4: [3, 3, 3, 3], 5: [4, 4, 4, 4], 6: [4, 4, 4, 4] };

function parseArgs(argv) {
  const out = {};
  for (const raw of argv) {
    if (!raw.startsWith('--')) continue;
    const i = raw.indexOf('='), key = i < 0 ? raw.slice(2) : raw.slice(2, i);
    out[key] = i < 0 ? 'true' : raw.slice(i + 1);
  }
  return out;
}
const pick = (random, list) => list[Math.floor(random() * list.length)];
const pickInt = (random, [lo, hi]) => lo + Math.floor(random() * (hi - lo + 1));
/** 按权重取一个 [值, 权重]。 */
function pickWeighted(random, pairs) {
  let u = random() * pairs.reduce((sum, [, w]) => sum + w, 0);
  for (const [value, weight] of pairs) { u -= weight; if (u <= 0) return value; }
  return pairs[pairs.length - 1][0];
}
const median = list => { if (!list.length) return 0; const s = [...list].sort((a, b) => a - b); return s[Math.floor((s.length - 1) / 2)]; };
const pct = (list, p) => { if (!list.length) return 0; const s = [...list].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
/** 棋盘指纹：自身与左右镜像中字典序较小者的 sha256 前 12 位；official-curated.mjs 用它索引名称与提示。 */
export const boardId = rows => createHash('sha256').update(boardKey(rows)).digest('hex').slice(0, 12);
/** 第 i 次尝试专用的随机流：种子、档位、序号三者决定，续跑时彼此互不影响。 */
const attemptRng = (seed, tier, i) => rng((seed ^ Math.imul(i + 1, 0x9E3779B1) ^ Math.imul(tier + 7, 0x85EBCA77)) >>> 0);
const parBucket = par => par <= 4 ? '1–4' : par <= 8 ? '5–8' : par <= 12 ? '9–12' : par <= 15 ? '13–15' : par <= 18 ? '16–18' : par <= 20 ? '19–20' : '≥21';
const BUCKETS = ['1–4', '5–8', '9–12', '13–15', '16–18', '19–20', '≥21'];
const EARLY = ['gen', 'schema', 'size', 'lb']; // 这些原因在求解之前就被筛掉，不产生求解耗时

// ================================================================ candidates
function runCandidates(args) {
  const tier = Number(args.tier || 0), cfg = CONFIGS[tier];
  if (!cfg) { console.error('用法：candidates --tier=3|4|5|6 --count=<尝试次数> [--seed=20261205] [--cap=100000]'); process.exit(2); }
  const seed = Number(args.seed) || 20261205, count = Number(args.count) || 200, cap = Math.max(100, Math.min(200000, Number(args.cap) || 100000));
  const outDir = path.resolve(args.out || DEFAULT_OUT), file = path.join(outDir, `cand-T${tier}-seed${seed}.jsonl`);
  fs.mkdirSync(outDir, { recursive: true });
  // 上次若在写最后一行时被中断，文件末尾会留下半行；先截到最后一个完整换行处，再继续追加。
  if (fs.existsSync(file)) {
    const raw = fs.readFileSync(file, 'utf8');
    if (raw.length && !raw.endsWith('\n')) fs.writeFileSync(file, raw.slice(0, raw.lastIndexOf('\n') + 1));
  }
  const done = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split('\n').filter(l => l.trim()).length : 0;
  const rule = TIERS[tier - 1];
  console.log(`== 候选生成：档 ${tier}（par ${rule.parMin}–${rule.parMax ?? '∞'}，箱数 ≥ ${rule.cratesMin}）| 尝试序号 ${done}→${count} | 求解上限 ${cap} | 文件 ${path.relative(process.cwd(), file)}`);
  const fd = fs.openSync(file, 'a');
  const started = performance.now();
  for (let i = done; i < count; i++) {
    const random = attemptRng(seed, tier, i), [cols, rows] = pick(random, cfg.sizes), crates = pickInt(random, cfg.crates), minDist = pick(random, cfg.minDistByCrates[crates]);
    const style = pickWeighted(random, STYLE_WEIGHTS), density = pick(random, DENSITIES), momentum = pick(random, [0.5, 0.7, 0.85]);
    const record = { i, size: `${cols}x${rows}`, crates, minDist: minDist.join('-'), style, density };
    const gen = generateDirected(random, { cols, rows, crates, wallCells: wallPattern(random, cols - 2, rows - 2, style, density), minDist, maxPulls: cfg.maxPulls, momentum });
    if (!gen) { fs.writeSync(fd, JSON.stringify({ ...record, why: 'gen' }) + '\n'); continue; }
    const board = crop(gen.rows), stats = boardStats(board);
    record.crop = `${stats.cols}x${stats.rows}`; record.pulls = gen.pulls;
    if (!inSchema(board) || stats.crates !== crates) { fs.writeSync(fd, JSON.stringify({ ...record, why: 'schema' }) + '\n'); continue; }
    if (rule.minCols && (stats.cols < rule.minCols || stats.rows < rule.minRows)) { fs.writeSync(fd, JSON.stringify({ ...record, why: 'size' }) + '\n'); continue; }
    const lb = pushLowerBound(board);
    record.lb = lb.bound;
    if (lb.bound < cfg.lbWindow[0] || lb.bound > cfg.lbWindow[1]) { fs.writeSync(fd, JSON.stringify({ ...record, why: 'lb' }) + '\n'); continue; }
    const level = makeLevel(board, { settings: { nodeCap: cap, animMs: 110 } });
    const t0 = performance.now(); const solution = solveLevel(level, { maxNodes: cap }); record.ms = Math.round((performance.now() - t0) * 10) / 10;
    record.nodes = solution.nodes; record.expanded = solution.expanded;
    if (!solution.ok) { fs.writeSync(fd, JSON.stringify({ ...record, why: /上限/.test(solution.reason) ? 'cap' : 'unsolved', reason: solution.reason }) + '\n'); continue; }
    const replay = replayMoves(level, solution.moves);
    record.ok = true; record.par = solution.pushCount; record.moves = solution.moves.length; record.replay = replay.ok && replay.state.pushes === solution.pushCount; record.stars = starsFor(level, replay.state);
    record.pockets = unreachableFloor(board); record.rows = board;
    fs.writeSync(fd, JSON.stringify(record) + '\n');
    if ((i + 1) % 50 === 0) console.log(`   进度 ${i + 1}/${count} | 已用 ${((performance.now() - started) / 1000).toFixed(0)} s`);
  }
  fs.closeSync(fd);
  const lines = fs.readFileSync(file, 'utf8').split('\n').filter(l => l.trim()).map(l => JSON.parse(l));
  const solved = lines.filter(l => l.ok), inWindow = solved.filter(l => l.par >= rule.parMin && (rule.parMax === null || l.par <= rule.parMax));
  console.log(`完成：尝试 ${lines.length}，生成成功 ${lines.filter(l => !['gen', 'schema', 'size'].includes(l.why)).length}，下界窗口内 ${lines.filter(l => !EARLY.includes(l.why)).length}，解出 ${solved.length}，par 落在档位窗口 ${inWindow.length}，其中 nodes ≤ ${NODE_BUDGET}：${inWindow.filter(l => l.nodes <= NODE_BUDGET).length}；本次耗时 ${((performance.now() - started) / 1000).toFixed(1)} s`);
}

// ================================================================ table
function readAll(outDir) {
  const files = fs.existsSync(outDir) ? fs.readdirSync(outDir).filter(f => /^cand-T\d-seed\d+\.jsonl$/.test(f)).sort() : [];
  const records = [];
  for (const f of files) {
    const tier = Number(/^cand-T(\d)/.exec(f)[1]);
    for (const line of fs.readFileSync(path.join(outDir, f), 'utf8').split('\n')) { if (!line.trim()) continue; try { records.push({ ...JSON.parse(line), file: f, tier }); } catch { /* 截断行 */ } }
  }
  return { files, records };
}
function runTable(args) {
  const outDir = path.resolve(args.out || DEFAULT_OUT), { files, records } = readAll(outDir);
  if (!records.length) { console.log(`${outDir} 下没有候选记录。`); process.exit(1); }
  console.log(`== 候选汇总：${files.length} 个文件，${records.length} 次尝试 ==\n`);
  console.log('### 生成漏斗（按候选文件；“生成成功”= 逆向拉箱拉够了距离且通过 schema 与档位尺寸下限）\n');
  console.log('| 文件 | 尝试 | 生成成功 | 下界窗口内 | 解出 | par 在档位窗口 | 档位窗口内且 nodes ≤ 40000 |');
  console.log('|---|---:|---:|---:|---:|---:|---:|');
  for (const f of files) {
    const rs = records.filter(r => r.file === f), rule = TIERS[rs[0].tier - 1];
    const generated = rs.filter(r => !['gen', 'schema', 'size'].includes(r.why)).length, lbWindow = rs.filter(r => !EARLY.includes(r.why)).length;
    const solved = rs.filter(r => r.ok), inWindow = solved.filter(l => l.par >= rule.parMin && (rule.parMax === null || l.par <= rule.parMax));
    console.log(`| ${f} | ${rs.length} | ${generated}（${(generated / rs.length * 100).toFixed(0)}%） | ${lbWindow} | ${solved.length} | ${inWindow.length} | ${inWindow.filter(l => l.nodes <= NODE_BUDGET).length} |`);
  }
  const solved = records.filter(r => r.ok);
  console.log('\n### par × 预算交叉表（全部已解出的候选盘；nodes / 耗时取生产 solveLevel 实测，nodeCap = 生成时的求解上限）\n');
  console.log('| par 档位 | 盘数 | nodes 中位 | nodes p90 | nodes 最大 | 耗时中位 | 耗时最大 | nodes ≤ 40000 | 占比 |');
  console.log('|---|---:|---:|---:|---:|---:|---:|---:|---:|');
  for (const bucket of BUCKETS) {
    const rs = solved.filter(r => parBucket(r.par) === bucket); if (!rs.length) continue;
    const nodes = rs.map(r => r.nodes), ms = rs.map(r => r.ms), within = rs.filter(r => r.nodes <= NODE_BUDGET).length;
    console.log(`| ${bucket} | ${rs.length} | ${median(nodes)} | ${pct(nodes, 0.9)} | ${Math.max(...nodes)} | ${median(ms).toFixed(0)} ms | ${Math.max(...ms).toFixed(0)} ms | ${within} | ${(within / rs.length * 100).toFixed(0)}% |`);
  }
  console.log(`\n另有 ${records.filter(r => r.why === 'cap').length} 个下界窗口内的盘在求解上限内没解出（记为 cap，par 未知；它们必然超预算，不进交叉表）。`);
  console.log('\n### par × 尺寸 × 箱数（已解出的候选）\n');
  console.log('| 尺寸 | 箱数 | 盘数 | par 最小 | par 中位 | par 最大 | par ≥ 19 | par ≥ 19 且 nodes ≤ 40000 |');
  console.log('|---|---:|---:|---:|---:|---:|---:|---:|');
  const groups = new Map();
  for (const r of solved) { const k = `${r.crop}|${r.crates}`; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(r); }
  for (const [k, rs] of [...groups.entries()].sort()) {
    const pars = rs.map(r => r.par), high = rs.filter(r => r.par >= 19);
    console.log(`| ${k.split('|')[0]} | ${k.split('|')[1]} | ${rs.length} | ${Math.min(...pars)} | ${median(pars)} | ${Math.max(...pars)} | ${high.length} | ${high.filter(r => r.nodes <= NODE_BUDGET).length} |`);
  }
}

// ================================================================ select
/** 选关时的卫生与预算规则（单盘即可判定的部分）；返回不满足的原因，空数组 = 合格。 */
function eligibleStatic(record, rule) {
  const reasons = [], level = makeLevel(record.rows, { par: record.par }), fresh = solveLevel(level);
  if (!fresh.ok) reasons.push('生产求解器解不出');
  else {
    if (fresh.pushCount !== record.par) reasons.push(`复解 par ${fresh.pushCount} ≠ 记录 ${record.par}`);
    if (fresh.nodes > NODE_BUDGET) reasons.push(`nodes ${fresh.nodes} 超预算`);
    const replay = replayMoves(level, fresh.moves);
    if (!replay.ok || replay.state.pushes !== fresh.pushCount) reasons.push('回放不一致');
    else if (starsFor(level, replay.state) !== 3) reasons.push('求解路线拿不到三星');
  }
  if (record.par < rule.parMin || (rule.parMax !== null && record.par > rule.parMax)) reasons.push(`par ${record.par} 不在档位窗口`);
  const stats = boardStats(record.rows);
  if (stats.crates < rule.cratesMin) reasons.push(`箱数 ${stats.crates} 低于档位下限`);
  if (rule.minCols && (stats.cols < rule.minCols || stats.rows < rule.minRows)) reasons.push('尺寸低于档位下限');
  if (record.rows.join('').includes('*')) reasons.push('开局有箱子在目标上');
  if (record.pockets > 0) reasons.push(`有 ${record.pockets} 个封闭死角`);
  if (record.moves > record.par * 6 + 10) reasons.push(`解步数 ${record.moves} 偏长`);
  return reasons;
}

/** 保留并重排的旧关：[新关号, 旧关下标]。档 1 原样原序；档 2 按 par 5/6/7/8 升序；旧第 18 关（par 12）放第 12 关。 */
const RETAINED = [[1, 0], [2, 1], [3, 2], [4, 3], [5, 19], [6, 16], [7, 10], [8, 9], [12, 17]];
/** 由候选里选出的生成席位（关号）。 */
export const GENERATED_SLOTS = [9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24];

/**
 * 选关（纯函数，可复现）：保留关按 RETAINED 重排；生成席位由 curated（official-curated.mjs）逐关指定候选盘的棋盘指纹，
 * 这里只做校验——被指定的盘必须出现在候选记录里，且通过全部卫生与预算规则；没有指定人选的席位按规则自动挑一张并列为“待命名”。
 * 返回 { chosen, problems, uncurated }。
 */
export function selectLevels({ records, curated, draft = false }) {
  const old = oldOfficialLevels(), chosen = [], problems = [], uncurated = [], usedKeys = new Set();
  const add = (levelNumber, rows, par, name, hint, source) => {
    const tier = Math.floor((levelNumber - 1) / 4) + 1;
    chosen.push({ levelNumber, tier, rows, par, name, hint, source });
    usedKeys.add(boardKey(rows));
  };
  for (const [levelNumber, index] of RETAINED) add(levelNumber, old[index].rows, old[index].par, old[index].name, old[index].hint, `旧第 ${index + 1} 关`);
  const byId = new Map();
  for (const r of records) if (r.ok) byId.set(boardId(r.rows), r);
  const pickFor = levelNumber => {
    const rule = TIERS[Math.floor((levelNumber - 1) / 4)], slot = (levelNumber - 1) % 4;
    const entry = Object.entries(curated).find(([, c]) => c.slot === levelNumber);
    if (entry) {
      const [id, c] = entry, record = byId.get(id);
      if (!record) { problems.push(`第 ${levelNumber} 关：official-curated 指定的棋盘 ${id} 不在候选文件里（候选被删或种子变了）`); return; }
      const reasons = eligibleStatic(record, rule);
      if (usedKeys.has(boardKey(record.rows))) reasons.push('与前面某关重复（含左右镜像）');
      if (reasons.length) { problems.push(`第 ${levelNumber} 关（${record.file}#${record.i}）不合格：${reasons.join('；')}`); return; }
      add(levelNumber, record.rows, record.par, c.name, c.hint, `${record.file}#${record.i}`);
      return;
    }
    // 自动挑选（尚未命名时）：par 恰等于目标值 > 偏好尺寸 > 偏好箱数 > nodes 高者优先（封顶 25000）> 序号
    const fresh = records.filter(r => r.ok && r.tier === rule.tier && !usedKeys.has(boardKey(r.rows)) && !eligibleStatic(r, rule).length);
    if (!fresh.length) { problems.push(`第 ${levelNumber} 关：没有合格候选`); return; }
    const size = SIZE_ORDER[rule.tier][slot], crates = CRATES_ORDER[rule.tier][slot];
    fresh.sort((a, b) => (a.par !== TARGET_PAR[rule.tier][slot]) - (b.par !== TARGET_PAR[rule.tier][slot])
      || (size && a.crop !== `${size[0]}x${size[1]}`) - (size && b.crop !== `${size[0]}x${size[1]}`)
      || (a.crates !== crates) - (b.crates !== crates)
      || Math.min(b.nodes, 25000) - Math.min(a.nodes, 25000) || a.i - b.i);
    const record = fresh[0];
    add(levelNumber, record.rows, record.par, '（未命名）', '', `${record.file}#${record.i}`);
    uncurated.push({ levelNumber, id: boardId(record.rows), record });
  };
  for (const levelNumber of GENERATED_SLOTS) pickFor(levelNumber);
  chosen.sort((a, b) => a.levelNumber - b.levelNumber);
  // 跨关规则：档内 par 非降、档间严格递增、箱数下限与最小面积非降、第 6 档 ≥ 12×8
  for (let k = 0; k < chosen.length; k++) {
    const c = chosen[k]; if (!c) continue;
    const rule = TIERS[c.tier - 1], stats = boardStats(c.rows), prev = chosen[k - 1];
    if (c.par < rule.parMin || (rule.parMax !== null && c.par > rule.parMax)) problems.push(`第 ${c.levelNumber} 关 par ${c.par} 不在档 ${c.tier} 窗口`);
    if (prev && prev.tier === c.tier && c.par < prev.par) problems.push(`第 ${c.levelNumber} 关 par ${c.par} 低于上一关 ${prev.par}（档内须非降）`);
    if (stats.crates < rule.cratesMin) problems.push(`第 ${c.levelNumber} 关箱数 ${stats.crates} 低于档位下限`);
    if (rule.minCols && (stats.cols < rule.minCols || stats.rows < rule.minRows)) problems.push(`第 ${c.levelNumber} 关尺寸低于档位下限`);
  }
  for (let t = 2; t <= 6; t++) {
    const before = chosen.filter(c => c.tier === t - 1), current = chosen.filter(c => c.tier === t);
    if (before.length && current.length) {
      if (Math.max(...before.map(c => c.par)) >= Math.min(...current.map(c => c.par))) problems.push(`档 ${t - 1} 最大 par 不低于档 ${t} 最小 par`);
      const area = c => c.rows[0].length * c.rows.length;
      if (Math.min(...before.map(area)) > Math.min(...current.map(area))) problems.push(`档 ${t} 最小面积低于档 ${t - 1}`);
    }
  }
  // 旧第 1/2 关互为左右镜像（一关教向右推、一关教向左推，属刻意的教学对），是「档 1 原样原序」决议下的
  // 唯一镜像豁免；除此之外不允许任何重复棋盘（AC-C4）。
  const teachingPair = boardKey(old[0].rows);
  const duplicate = chosen.filter(c => boardKey(c.rows) === teachingPair);
  if (new Set(chosen.map(c => boardKey(c.rows))).size !== chosen.length - Math.max(0, duplicate.length - 1)) {
    problems.push('存在重复棋盘（含左右镜像；旧第 1/2 关教学对除外）');
  }
  if (uncurated.length && !draft) problems.push(`有 ${uncurated.length} 个席位尚未在 official-curated.mjs 指定并命名`);
  return { chosen, problems, uncurated };
}

function runSelect(args) {
  const outDir = path.resolve(args.out || DEFAULT_OUT), { records } = readAll(outDir);
  const { chosen, problems, uncurated } = selectLevels({ records, curated: CURATED, draft: args.draft === 'true' });
  for (const u of uncurated) {
    console.error(`第 ${u.levelNumber} 关尚未指定候选，自动挑中了 ${u.record.file}#${u.record.i}（par ${u.record.par}，nodes ${u.record.nodes}），请在 scripts/official-curated.mjs 加上：`);
    console.error(`  '${u.id}': { slot: ${u.levelNumber}, name: '…', hint: '…' },`);
    console.error(u.record.rows.map(row => '      ' + row).join('\n'));
  }
  if (problems.length) { for (const p of problems) console.error('✗ ' + p); console.error(`\n选关未通过（${problems.length} 个问题）。`); process.exit(1); }
  console.log('\n| # | 档 | 名称 | 尺寸 | 箱 | par | nodes | 解步数 | 来源 |');
  console.log('|---:|---:|---|---|---:|---:|---:|---:|---|');
  for (const c of chosen) {
    const level = makeLevel(c.rows, { name: c.name, hint: c.hint, par: c.par }), s = solveLevel(level), stats = boardStats(c.rows);
    console.log(`| ${c.levelNumber} | ${c.tier} | ${c.name} | ${stats.cols}×${stats.rows} | ${stats.crates} | ${c.par} | ${s.nodes} | ${s.moves.length} | ${c.source} |`);
  }
  if (args.write === 'true') { fs.writeFileSync(path.join(here, '..', 'js', 'levels.js'), renderLevelsFile(chosen)); console.log(`\n已写入 js/levels.js（${chosen.length} 关）。`); }
  else console.log('\n（未加 --write，只打印；加 --write 写入 js/levels.js）');
}
function renderLevelsFile(chosen) {
  const entries = chosen.map(c => {
    const rows = c.rows.map(row => `    '${row}'`).join(',\n');
    return `  ['${c.name}', '${c.hint}', [\n${rows}\n  ], ${c.par}]`;
  });
  return `// Cratecraft Workshop — exactly 24 official Sokoban boards, arranged as 6 difficulty tiers of 4.
// 关卡由 scripts/generate-levels.mjs select --write 生成，请勿手改：6 档 × 4，par = 生产求解器的最少推动数，
// 档间严格递增（上一档最大 par < 下一档最小 par），档内按关号非降。各档规则见 scripts/kit.mjs 的 TIERS。
// 保留并重排的旧关：第 1–4 关（原样原序）、第 5–8 关（旧 20 / 17 / 11 / 10）、第 12 关（旧 18）；其余为逆向拉箱生成后筛选。
// No reference flags: validateOfficialLevels() invokes the runtime solver and replays every path.
import { DEFAULT_SETTINGS, validateLevel, solveLevel, replayMoves } from './logic.js';

function official(index, name, hint, rows, par, settings = {}) {
  return validateLevel({
    v: 1, id: \`official-\${String(index).padStart(2, '0')}\`, name, hint, rows, par,
    settings: { ...DEFAULT_SETTINGS, ...settings }
  });
}

const definitions = [
${entries.join(',\n')}
];

export const OFFICIAL_LEVELS = Object.freeze(definitions.map((d, i) => {
  const level = official(i + 1, d[0], d[1], d[2], d[3]);
  Object.freeze(level.rows); Object.freeze(level.settings); return Object.freeze(level);
}));

export function validateOfficialLevels(options = {}) {
  if (OFFICIAL_LEVELS.length !== 24) throw new Error(\`官方关卡数量应为 24，实际 \${OFFICIAL_LEVELS.length}\`);
  return OFFICIAL_LEVELS.map((level, index) => {
    const solution = solveLevel(level, { maxNodes: options.maxNodes || level.settings.nodeCap });
    const replay = solution.ok ? replayMoves(level, solution.moves) : { ok: false, state: null, reason: solution.reason };
    return { index, id: level.id, name: level.name, ok: solution.ok && replay.ok && replay.state.status === 'won', solution, replay };
  });
}
`;
}

// ================================================================ 入口（被 import 时不执行命令行逻辑）
const isMain = !!process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = parseArgs(process.argv.slice(2)), command = process.argv[2];
  if (command === 'candidates') runCandidates(args);
  else if (command === 'table') runTable(args);
  else if (command === 'select') runSelect(args);
  else { console.log('用法：node scripts/generate-levels.mjs candidates --tier=N --count=N | table | select [--write] [--draft]'); process.exit(2); }
}
