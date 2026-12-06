#!/usr/bin/env node
// Difficulty + hygiene audit for the 60 official blueprints: asserts AC-L1..L7 and prints the per-level table.
// Exit code 1 when any acceptance rule fails.
//   node scripts/audit-levels.mjs [--quick]
//   --quick skips the slow parts (AC-L7 leave-one-waypoint-out, the no-waypoint search, the editor report and
//   the second-seed tolerance), which are exactly the parts a full acceptance run must not skip.
import { OFFICIAL_LEVELS, LEVEL_DEFS } from '../js/levels.js';
import { OLD_OFFICIAL_LEVELS } from './reference/official-levels-before-20261205.mjs';
import { compressReference, expandReference, findBuriedEntities, findReachability, maskInput, PlatformWorld, replayReference } from '../js/physics.js';
import { ACTS, actOf, jitterRate, measure, tolerance } from './difficulty.mjs';
import { routeFacts, shapeLevel, solvePolished } from './kit.mjs';

const quick = process.argv.includes('--quick');
const problems = [];
const fail = message => problems.push(message);
// AC-L7 re-solve budget: at least the authoring budget plus one finer plan.
const L7_PLANS = [[4, 4000, 240], [3, 6000, 300], [2, 9000, 360], [1, 12000, 420], [1, 16000, 460]];
const jumpCount = frames => frames.reduce((n, m, i) => n + ((m & 4) && !(i && frames[i - 1] & 4) ? 1 : 0), 0);
const pad = (s, n) => String(s).padEnd(n);

// --- AC-L1, calibrated on the frozen pre-change table: the detector must flag exactly the historical 74 coins
// (44 in non-empty tiles: 24 '#', 12 '=', 7 'C', 1 slope; 30 sharing a cell), spread over 40 levels. ---
{
  const oldFlagged = OLD_OFFICIAL_LEVELS.flatMap(level => findBuriedEntities(level));
  const coins = oldFlagged.filter(f => f.entity.type === 'coin');
  const byTile = {};
  for (const f of coins) if (f.reason === 'tile') byTile[f.tile] = (byTile[f.tile] || 0) + 1;
  const tileTotal = coins.filter(f => f.reason === 'tile').length, sharedTotal = coins.filter(f => f.reason === 'shared').length;
  const oldLevels = OLD_OFFICIAL_LEVELS.filter(level => findBuriedEntities(level).length);
  if (coins.length !== 74) fail(`AC-L1 校准：旧数据应报出 74 枚金币，实际 ${coins.length}`);
  if (tileTotal !== 44 || sharedTotal !== 30) fail(`AC-L1 校准：旧数据 44 嵌格 + 30 同格，实际 ${tileTotal} + ${sharedTotal}`);
  for (const [ch, n] of [['#', 24], ['=', 12], ['C', 7], ['\\', 1]]) {
    if ((byTile[ch] || 0) !== n) fail(`AC-L1 校准：旧数据嵌在 ${JSON.stringify(ch)} 格的金币应 ${n} 枚，实际 ${byTile[ch] || 0}`);
  }
  if (oldLevels.length !== 40) fail(`AC-L1 校准：旧数据分布在 40 关，实际 ${oldLevels.length} 关`);
}

// --- Per-level facts and measurements. ---
const rows = [];
if (OFFICIAL_LEVELS.length !== LEVEL_DEFS.length) fail(`官办关数量 ${OFFICIAL_LEVELS.length} ≠ 关卡表 ${LEVEL_DEFS.length}`);
OFFICIAL_LEVELS.forEach((level, i) => {
  const act = actOf(i), id = `official-${String(i + 1).padStart(2, '0')}`;
  if (level.id !== id) fail(`${id}: id 不连续（实际 ${level.id}）`);
  if (!Array.isArray(level.ref)) { fail(`${id}: 缺少参考路线`); return; }
  const facts = routeFacts(level);
  const replay = replayReference(level);
  if (!replay.ok || facts.status !== 'complete') fail(`${id}「${level.name}」参考路线未抵达终点：${replay.reason}`);
  const buried = findBuriedEntities(level);
  for (const b of buried) fail(`${id}「${level.name}」${b.entity.type}(${b.entity.x},${b.entity.y}) ${b.reason === 'tile' ? `嵌在 ${JSON.stringify(b.tile)} 格内` : '与其他实体同格'}`);
  const coinTotal = level.entities.filter(e => e.type === 'coin').length;
  if (facts.coins !== coinTotal || coinTotal === 0) fail(`${id}「${level.name}」金币未按参考路线全部收集：${facts.coins}/${coinTotal}`);
  if (i === 0 && !level.entities.some(e => e.type === 'coin' && e.x === 6 && e.y === 19)) fail('C1：第 1 关格 (6,19) 必须有一枚金币');
  const m = measure(level);
  if (!quick) m.tolerance = tolerance(level, { samples: 80 }); // band arbiter: 80 samples, seed 1
  const inBand = m.tolerance >= act.tolerance[0] && m.tolerance <= act.tolerance[1];
  if (!inBand) fail(`${id}「${level.name}」T=${m.tolerance} 不在第 ${act.act} 幕区间 [${act.tolerance[0]}, ${act.tolerance[1]}]`);
  const t2 = quick ? null : tolerance(level, { samples: 80, seed: 97531 }); // robustness report
  // AC-L3 premise: zero-noise success must be exactly 100% — any jitter machinery that lets the nominal route
  // fail without noise is a broken sampler, not a hard level.
  if (jitterRate(level, 0, 10) !== 1) fail(`${id}「${level.name}」零噪声成功率 < 100%(度量失效)`);
  rows.push({ i, level, act, facts, m, coinTotal, t2, inBand });
});

// --- Per-act aggregates: the difficulty curve. ---
const actRows = number => rows.filter(r => r.act.act === number);
const avg = (list, pick) => list.length ? list.reduce((s, r) => s + pick(r), 0) / list.length : 0;
const stats = ACTS.map(a => {
  const list = actRows(a.act);
  return {
    act: a.act, theme: a.theme, n: list.length, t: avg(list, r => r.m.tolerance), t2: avg(list, r => r.t2 ?? r.m.tolerance),
    mash: avg(list, r => r.m.mash), frames: avg(list, r => r.facts.frames),
    vertical: list.filter(r => r.m.minStandRow <= 14).length
  };
});
for (let k = 1; k < stats.length; k++) {
  const a = stats[k - 1], b = stats[k];
  if (!(b.t < a.t)) fail(`第 ${b.act} 幕 T 均值 ${b.t.toFixed(1)} 未严格低于第 ${a.act} 幕 ${a.t.toFixed(1)}`);
  if (!(b.frames > a.frames)) fail(`第 ${b.act} 幕完成帧均值 ${b.frames.toFixed(0)} 未严格高于第 ${a.act} 幕 ${a.frames.toFixed(0)}`);
  if (b.mash > a.mash + 1e-9) fail(`第 ${b.act} 幕 mash 均值 ${b.mash.toFixed(3)} 高于第 ${a.act} 幕 ${a.mash.toFixed(3)}`);
}
if (stats[0].t < 3 * stats[5].t) fail(`第 1 幕 T 均值 ${stats[0].t.toFixed(1)} < 3 × 第 6 幕 ${stats[5].t.toFixed(1)}`);
if (stats[5].frames < 2 * stats[0].frames) fail(`第 6 幕完成帧均值 ${stats[5].frames.toFixed(0)} 不足第 1 幕 ${stats[0].frames.toFixed(0)} 的 2 倍`);
if (stats[0].mash - stats[5].mash < 0.60) fail(`mash 均值 第1幕 − 第6幕 = ${(stats[0].mash - stats[5].mash).toFixed(3)} < 0.60`);
for (const s of stats.slice(2)) if (s.vertical < 6) fail(`第 ${s.act} 幕立体关（站立行 ≤ 14）只有 ${s.vertical} 关，少于 6`);

// --- Report-only: delayed-start survival (AC-L3 辅助,补 mash 饱和后的机关时机覆盖). ---
// mash 在第 4–6 幕饱和为 0,巡逻机的时机压力既不进 T(T 采样去巡逻机)也不进 mash(已饱和)。
// 把参考路线整体延迟 k 帧再在真实关卡(含巡逻机)上重放,存活率衡量"晚了一拍还能不能过"。
function delaySurvival(level) {
  const frames = expandReference(level.ref), last = frames[frames.length - 1] ?? 0;
  let ok = 0;
  for (let k = 0; k <= 90; k += 10) {
    const world = new PlatformWorld(level);
    for (let i = 0; i < k && world.status === 'playing'; i++) world.step(maskInput(0));
    for (let i = 0; i < frames.length && world.status === 'playing'; i++) world.step(maskInput(frames[i]));
    for (let i = 0; i < 240 && world.status === 'playing'; i++) world.step(maskInput(last));
    if (world.status === 'complete') ok++;
  }
  return ok / 10;
}
const delayRows = [];

// --- AC-L7 + report-only searches (the slow half; skipped by --quick). ---
const l7 = { necessary: 0, equivalent: 0, bypass: 0, perLevel: [] };
let editorSolvable = 0, noWaypoint = [];
if (!quick && rows.length === OFFICIAL_LEVELS.length) {
  for (const level of OFFICIAL_LEVELS) delayRows.push(delaySurvival(level));
  for (let i = 10; i < 60; i++) {
    const level = OFFICIAL_LEVELS[i];
    const { authored, waypoints } = shapeLevel(i + 1, LEVEL_DEFS[i]);
    // Re-solve on the real level (patrol bots included, coins dropped): a waypoint that only dodges a bot is
    // genuinely removable, and stripping bots here would classify every bot-dodge waypoint as bypassable.
    const authoredNoCoins = { ...authored, entities: authored.entities.filter(e => e.type !== 'coin') };
    // Same sampler settings as the act bands (40 samples): the tolerance comparison between the reference route
    // and a bypass route must not drown in sampling noise.
    const refT = tolerance(level, { samples: 40 }), refJumps = rows[i].facts.jumps;
    const counts = { necessary: 0, equivalent: 0, bypass: 0 };
    for (let w = 1; w < waypoints.length - 1; w++) {
      const trimmed = waypoints.filter((_, k) => k !== w);
      const solved = solvePolished(authoredNoCoins, trimmed, { plans: L7_PLANS });
      if (!solved.ok) { counts.necessary++; continue; }
      const jumps = jumpCount(solved.frames);
      if (jumps < refJumps - 1) { counts.bypass++; continue; }
      const variantLevel = { ...level, entities: level.entities.filter(e => e.type !== 'coin'), ref: compressReference(solved.frames) };
      let t = tolerance(variantLevel, { samples: 40 });
      // 1.5× is the artifact threshold: route-choice noise on the same terrain measures ≤1.45× (measured on the
      // full roster at 40 samples), while fabricated difficulty measured 1.7–9× before the level fixes.
      // Boundary ratios sit inside the sampler noise band, so they get a second seed and the mean decides.
      if (t > 1.3 * refT && t <= 1.7 * refT) {
        const t2 = tolerance(variantLevel, { samples: 40, seed: 97531 });
        t = (t + t2) / 2;
      }
      if (t > 1.5 * refT) counts.bypass++;
      else counts.equivalent++;
    }
    l7.necessary += counts.necessary; l7.equivalent += counts.equivalent; l7.bypass += counts.bypass;
    l7.perLevel.push({ index: i + 1, name: level.name, ...counts });
    if (counts.bypass) fail(`AC-L7：第 ${i + 1} 关「${level.name}」有 ${counts.bypass} 个航点可被绕过`);
    process.stdout.write(`L7 ${String(i + 1).padStart(2, '0')} ${pad(level.name, 9)} 必要${counts.necessary} 等价${counts.equivalent} 绕过${counts.bypass}\n`);
  }
  // Report-only: one search with the goal as the only waypoint; a cap there is explicitly "unverified".
  for (let i = 0; i < 60; i++) {
    const { authored, waypoints } = shapeLevel(i + 1, LEVEL_DEFS[i]);
    const authoredNoCoins = { ...authored, entities: authored.entities.filter(e => e.type !== 'coin') };
    const solo = solvePolished(authoredNoCoins, [waypoints[waypoints.length - 1]], { plans: L7_PLANS });
    noWaypoint.push(solo.ok ? `${solo.frames.length}f` : '未验证');
  }
  // Report-only: can the editor's bounded coarse search solve each official level (ref removed)?
  for (const level of OFFICIAL_LEVELS) {
    const bare = { ...level, ref: undefined };
    let r = findReachability(bare, { useRef: false, maxNodes: 1800, maxFrames: 1800, quantum: 6 });
    if (!r.ok) r = findReachability(bare, { useRef: false, maxNodes: 3600, maxFrames: 2400, quantum: 2 });
    if (r.ok) editorSolvable++;
  }
}

// --- Report. ---
console.log(' #  名称          幕   帧  起跳 RLE段   T   T(种子2) mash  金币 最高站立行');
for (const r of rows) {
  console.log(`${String(r.i + 1).padStart(2)}  ${pad(r.level.name, 9)} ${r.act.act} ${String(r.facts.frames).padStart(5)} ${String(r.facts.jumps).padStart(4)} ${String(r.level.ref.length).padStart(4)} ${String(r.m.tolerance).padStart(4)}${r.inBand ? ' ' : '!'} ${r.t2 === null ? '  -' : String(r.t2).padStart(4)}  ${r.m.mash.toFixed(2)} ${String(r.facts.coins).padStart(3)}/${String(r.coinTotal).padEnd(3)} ${String(r.m.minStandRow).padStart(4)}`);
}
console.log('\n幕  主题        T均值  T均值(种子2)  mash均值  完成帧均值  立体关数');
for (const s of stats) console.log(` ${s.act}  ${pad(s.theme, 8)} ${s.t.toFixed(1).padStart(6)}  ${s.t2.toFixed(1).padStart(8)}  ${s.mash.toFixed(2).padStart(6)}  ${s.frames.toFixed(0).padStart(8)}  ${s.vertical}`);
if (!quick && rows.length === OFFICIAL_LEVELS.length) {
  console.log('\n延迟启动存活率（报告项，参考路线整体延迟 k=0..90 帧在含巡逻机真实关卡上的重放存活率，幕均值）: ' + ACTS.map((a, i) => `幕${a.act}=${(delayRows.slice(i * 10, i * 10 + 10).reduce((x, y) => x + y, 0) / 10).toFixed(2)}`).join(' '));
  console.log(`AC-L7 逐航点重解：必要 ${l7.necessary} · 等价 ${l7.equivalent} · 绕过 ${l7.bypass}（要求 0）`);
  for (const p of l7.perLevel) console.log(`  ${String(p.index).padStart(2)} ${pad(p.name, 9)} 必要${p.necessary} 等价${p.equivalent} 绕过${p.bypass}`);
  console.log(`无航点搜索（报告项）：${noWaypoint.map((s, i) => `${i + 1}:${s}`).join(' ')}`);
  console.log(`编辑器粗搜索可解率（报告项）：${editorSolvable}/60`);
}
if (problems.length) {
  console.log(`\nAUDIT FAIL (${problems.length})`);
  for (const p of problems) console.log(' - ' + p);
  process.exitCode = 1;
} else console.log(`\nAUDIT PASS — 60/60 可解、零嵌入实体、金币全收，6 幕容差带/帧数/立体度/mash 达标${quick ? '（--quick：未跑 AC-L7、无航点搜索、编辑器报告与第二种子）' : '、AC-L7 零绕过'}`);
