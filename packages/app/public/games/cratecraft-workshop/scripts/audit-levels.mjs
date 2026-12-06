#!/usr/bin/env node
// Cratecraft Workshop —— 官办关审计：断言 AC-C1~C4,报告 AC-C5(静默陷阱)与 par × 预算交叉表。
// 任何违例都计入问题清单并以退出码 1 结束。用法：node scripts/audit-levels.mjs [--quick]
//   --quick 跳过候选池交叉表与静默陷阱(两者是报告项,不是门禁)。
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { OFFICIAL_LEVELS } from '../js/levels.js';
import { oldOfficialLevels } from './reference/official-levels-before-20261205.mjs';
import { boardKey, boardStats, inSchema, TIERS, NODE_BUDGET, silentTraps } from './kit.mjs';
import { solveLevel, replayMoves, starsFor } from '../js/logic.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const quick = process.argv.includes('--quick');
const problems = [];
const fail = message => problems.push(message);
const old = oldOfficialLevels();
const oldKeys = new Map(old.map(l => [boardKey(l.rows), l.name]));
// 已知教学对：旧第 1/2 关互为左右镜像（向右推/向左推），「档 1 原样原序」决议下保留，是唯一的镜像豁免。
const teachingPair = new Set([boardKey(old[0].rows)]);

if (OFFICIAL_LEVELS.length !== 24) fail(`官办关数量应为 24，实际 ${OFFICIAL_LEVELS.length}`);

// ---- 逐关：AC-C2 可解且最优、AC-C3 预算、AC-C4 卫生、分档窗口。 ----
const rows = [];
OFFICIAL_LEVELS.forEach((level, i) => {
  const tier = TIERS[Math.floor(i / 4)], id = `official-${String(i + 1).padStart(2, '0')}`;
  if (level.id !== id) fail(`${id}: id 不连续（实际 ${level.id}）`);
  const t0 = performance.now(), solution = solveLevel(level), ms = performance.now() - t0;
  const replay = solution.ok ? replayMoves(level, solution.moves) : { ok: false, state: null };
  const stats = boardStats(level.rows);
  if (!solution.ok) fail(`${id}「${level.name}」求解失败：${solution.reason}`);
  else {
    if (solution.pushCount !== level.par) fail(`${id}「${level.name}」par ${level.par} ≠ 最少推动数 ${solution.pushCount}`);
    if (solution.nodes > NODE_BUDGET) fail(`${id}「${level.name}」nodes ${solution.nodes} 超过硬门禁 ${NODE_BUDGET}`);
    if (!replay.ok || replay.state.status !== 'won') fail(`${id}「${level.name}」回放未获胜：${replay.reason || ''}`);
    else if (replay.state.pushes !== solution.pushCount) fail(`${id}「${level.name}」回放推动数 ${replay.state.pushes} ≠ ${solution.pushCount}`);
    else if (starsFor(level, replay.state) !== 3) fail(`${id}「${level.name}」求解路线拿不到三星`);
  }
  if (level.par < tier.parMin || (tier.parMax !== null && level.par > tier.parMax)) fail(`${id} par ${level.par} 不在档 ${tier.tier} 窗口 [${tier.parMin}, ${tier.parMax ?? '∞'}]`);
  if (stats.crates < tier.cratesMin) fail(`${id} 箱数 ${stats.crates} 低于档位下限 ${tier.cratesMin}`);
  if (tier.minCols && (stats.cols < tier.minCols || stats.rows < tier.minRows)) fail(`${id} 尺寸 ${stats.cols}×${stats.rows} 低于档位下限 ${tier.minCols}×${tier.minRows}`);
  if (!inSchema(level.rows)) fail(`${id} 棋盘 ${stats.cols}×${stats.rows} 超出 schema（6–14 列 × 5–10 行）`);
  if (!/[\u4e00-\u9fff]/.test(level.name)) fail(`${id} 名称不含中文`);
  if (!/[\u4e00-\u9fff]/.test(level.hint || '')) fail(`${id} 提示不含中文`);
  if (level.rows.join('').includes('*')) fail(`${id} 开局有箱子已在目标上`);
  rows.push({ i, level, tier, solution, ms, stats, key: boardKey(level.rows) });
});

// ---- AC-C1 档间严格递增、档内非降、箱数下限与最小面积非降、档 6 面积下限。 ----
for (let t = 0; t < 6; t++) {
  const slice = rows.slice(t * 4, t * 4 + 4), pars = slice.map(r => r.level.par);
  pars.forEach((p, k) => { if (k && p < pars[k - 1]) fail(`档 ${t + 1} 第 ${k + 1} 关 par ${p} 低于上一关 ${pars[k - 1]}（档内须非降）`); });
  if (t) {
    const before = rows.slice((t - 1) * 4, t * 4);
    if (Math.max(...before.map(r => r.level.par)) >= Math.min(...pars)) fail(`档 ${t} 最大 par 不低于档 ${t + 1} 最小 par（档间须严格递增）`);
    const area = r => r.level.rows.length * r.level.rows[0].length;
    if (Math.min(...before.map(area)) > Math.min(...slice.map(area))) fail(`档 ${t + 1} 最小面积低于档 ${t}`);
  }
}

// ---- AC-C1 保留与生成的布局：档 1 = 旧 1–4 原样原序；档 2 全部来自旧 5/10/11/13/17/20；档 3 含旧 18；档 4–6 全新生成。 ----
const keyOf = level => boardKey(level.rows);
rows.slice(0, 4).forEach((r, k) => { if (r.key !== keyOf(old[k])) fail(`第 ${k + 1} 关应是旧第 ${k + 1} 关原样，实际不是`); });
rows.slice(4, 8).forEach(r => { if (![4, 9, 10, 12, 16, 19].some(idx => keyOf(old[idx]) === r.key)) fail(`第 ${r.i + 1} 关不在允许保留的旧关（5/10/11/13/17/20）之列`); });
if (keyOf(old[17]) !== rows[11].key) fail('第 12 关应是旧第 18 关');
rows.slice(12).forEach(r => { if (oldKeys.has(r.key)) fail(`第 ${r.i + 1} 关复用了旧关（档 4–6 应全新生成）`); });

// ---- AC-C4 重复棋盘（含左右镜像；旧 1/2 教学对除外）。 ----
{
  const seen = new Map();
  for (const r of rows) {
    if (seen.has(r.key) && !(r.key === [...teachingPair][0] && seen.get(r.key).i <= 1 && r.i <= 1)) {
      fail(`第 ${seen.get(r.key).i + 1} 关与第 ${r.i + 1} 关棋盘重复（含左右镜像）`);
    } else seen.set(r.key, r);
  }
}

// ---- 报告项：par × 预算交叉表（候选池）与静默陷阱（AC-C5）。 ----
let crossTable = '', traps = [];
if (!quick) {
  const dir = path.resolve(here, '..', '..', '..', '..', '.scratch', 'workshop-fix', 'crate-candidates');
  const records = [];
  for (const f of fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => /^cand-T\d-seed\d+\.jsonl$/.test(f)).sort() : []) {
    for (const line of fs.readFileSync(path.join(dir, f), 'utf8').split('\n')) {
      if (!line.trim()) continue;
      try { records.push(JSON.parse(line)); } catch { /* 截断行 */ }
    }
  }
  const bucket = par => par <= 4 ? '1–4' : par <= 8 ? '5–8' : par <= 12 ? '9–12' : par <= 15 ? '13–15' : par <= 18 ? '16–18' : par <= 20 ? '19–20' : '≥21';
  const buckets = ['1–4', '5–8', '9–12', '13–15', '16–18', '19–20', '≥21'];
  const solved = records.filter(r => r.ok);
  const median = list => { if (!list.length) return 0; const s = [...list].sort((a, b) => a - b); return s[Math.floor((s.length - 1) / 2)]; };
  const p90 = list => { if (!list.length) return 0; const s = [...list].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(s.length * 0.9))]; };
  crossTable += `候选池 ${records.length} 次尝试，解出 ${solved.length}，在求解上限内未解出（必然超预算）${records.filter(r => r.why === 'cap').length}\n`;
  crossTable += '| par 档位 | 盘数 | nodes 中位 | nodes p90 | nodes 最大 | 耗时中位 | 耗时最大 | ≤40000 | 占比 |\n|---|---:|---:|---:|---:|---:|---:|---:|---:|\n';
  for (const b of buckets) {
    const rs = solved.filter(r => bucket(r.par) === b);
    if (!rs.length) continue;
    const nodes = rs.map(r => r.nodes), ms = rs.map(r => r.ms), within = rs.filter(r => r.nodes <= NODE_BUDGET).length;
    crossTable += `| ${b} | ${rs.length} | ${median(nodes)} | ${p90(nodes)} | ${Math.max(...nodes)} | ${median(ms).toFixed(0)}ms | ${Math.max(...ms).toFixed(0)}ms | ${within} | ${(within / rs.length * 100).toFixed(0)}% |\n`;
  }
  // AC-C5：静默陷阱 = 合法但在游戏内死锁检测器不报警、随后被证实不可解的 1–2 步推动序列；求解器达上限记"未知"。
  traps = rows.map(r => {
    const result = silentTraps(r.level);
    return { i: r.i + 1, name: r.level.name, tier: r.tier.tier, ...result };
  });
}

// ---- 报告。 ----
console.log(' #  名称        档  尺寸   箱 par nodes  耗时   三星');
for (const r of rows) {
  const stars = r.solution.ok && r.solution.nodes <= NODE_BUDGET ? starsFor(r.level, replayMoves(r.level, r.solution.moves).state) : 0;
  console.log(`${String(r.i + 1).padStart(2)}  ${r.level.name.padEnd(6, '　')} ${r.tier.tier}  ${`${r.stats.cols}×${r.stats.rows}`.padStart(5)}  ${String(r.stats.crates).padStart(2)} ${String(r.level.par).padStart(3)} ${String(r.solution.nodes ?? '-').padStart(6)} ${`${Math.round(r.ms)}ms`.padStart(7)}  ${stars}`);
}
const totalMs = rows.reduce((s, r) => s + r.ms, 0);
console.log(`\n生产求解器 24 关合计 ${(totalMs / 1000).toFixed(2)} s，单关最大 ${Math.max(...rows.map(r => r.ms)).toFixed(0)} ms，nodes 最大 ${Math.max(...rows.map(r => r.solution?.nodes ?? 0))}（硬门禁 ${NODE_BUDGET}）。`);
if (crossTable) {
  console.log('\n## par × 预算交叉表（生成候选池，报告项）\n' + crossTable);
  const med = list => { const s = [...list].sort((a, b) => a - b); return s.length ? s[Math.floor((s.length - 1) / 2)] : null; };
  const early = traps.filter(t => t.tier <= 3 && t.unknown === 0).map(t => t.traps);
  const late = traps.filter(t => t.tier >= 5 && t.unknown === 0).map(t => t.traps);
  console.log('## 静默陷阱（AC-C5 报告项，逐关）');
  for (const t of traps) console.log(`  ${String(t.i).padStart(2)} ${t.name.padEnd(6, '　')} 档${t.tier} 陷阱 ${t.traps}${t.unknown ? `（未知 ${t.unknown}）` : ''}`);
  console.log(`档 1–3 中位 ${med(early)}，档 5–6 中位 ${med(late)}（期望后者更大；做不到即如实呈现）`);
}
if (problems.length) {
  console.log(`\nAUDIT FAIL (${problems.length})`);
  for (const p of problems) console.log(' - ' + p);
  process.exitCode = 1;
} else console.log(`\nAUDIT PASS — 24 关全部由生产求解器解出且 par 精确、nodes ≤ ${NODE_BUDGET}、回放获胜、三星可达；分档严格递增、卫生规则通过（旧 1/2 教学镜像对除外，已知情保留）。`);
