// Deterministic browser verification. The first executable statement disables real auto updates.
import {
  createEmptyLevel, cloneLevel, createState, reduceMove, replayMoves, solveLevel,
  scoreFor, starsFor, goalsFilled, findDeadlocks
} from './logic.js';
import { OFFICIAL_LEVELS } from './levels.js';
import { encodeLevel, decodeLevel, checksum, bytesToBase64Url, base64UrlToBytes } from './share.js';
import { seedFromDate, getVariant, getDailyLevel, calculateStreak, recentDates, addUTCDate } from './daily.js';

const nap = () => new Promise(resolve => {
  const channel = new MessageChannel(); channel.port1.onmessage = () => { channel.port1.close(); channel.port2.close(); resolve(); }; channel.port2.postMessage(0);
});
const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export async function runAutotest(G) {
  G.setNoAuto(true);
  const originalStorage = [];
  for (let i = 0; i < localStorage.length; i++) { const key = localStorage.key(i); originalStorage.push([key, localStorage.getItem(key)]); }
  const originalKeys = new Set(originalStorage.map(([key]) => key)); G.audio.setMuted(true);
  const reportEl = document.getElementById('test-report'); reportEl.classList.remove('hidden');
  window.__TEST = { pass: 0, fail: 0, total: 0, results: [], done: false };
  const updateReport = () => {
    const t = window.__TEST; reportEl.textContent = `箱造工坊自测 ${t.pass}/${t.total} 通过 · ${t.fail} 失败${t.done ? ' · 完成' : ''}\n` + t.results.map(r => `${r.ok ? 'PASS' : 'FAIL'} ${r.id} ${r.name}${r.detail ? ` — ${r.detail}` : ''}`).join('\n'); reportEl.scrollTop = reportEl.scrollHeight;
  };
  function check(id, name, condition) {
    let ok = false, detail = '';
    try { const value = typeof condition === 'function' ? condition() : condition; ok = value === true; if (!ok && value !== false && value !== undefined) detail = String(value); }
    catch (error) { ok = false; detail = String(error && error.message || error); }
    const result = { id, ok, name }; if (detail) result.detail = detail; window.__TEST.results.push(result); window.__TEST.total++; window.__TEST[ok ? 'pass' : 'fail']++; updateReport(); return ok;
  }
  function restoreStorage() {
    localStorage.clear(); for (const [key, value] of originalStorage) localStorage.setItem(key, value); G.storage.reloadAll();
  }
  const blank = () => { const level = createEmptyLevel('自测蓝图'); level.id = 'autotest'; return level; };
  const custom = (rows, par = 1) => ({ ...createEmptyLevel('测试关卡'), id: 'autotest-custom', rows, par, settings: { nodeCap: 50000, animMs: 60 } });
  const deadLevel = () => custom([
    '#######',
    '##    #',
    '# $@ .#',
    '#     #',
    '#######'
  ]);
  let finalCleanupDone = false;
  try {
    // Mandatory first eight, in the required order.
    check('01-boot', '启动零报错', () => Array.isArray(G.err) && G.err === window.__BOOTERR && G.err.length === 0);
    G.load(0); G.upd(120);
    check('02-finite', '推进 120 帧后关键数值有限', () => {
      const s = G.state(); return Number.isFinite(s.player.x) && Number.isFinite(s.player.y) && Number.isFinite(s.score) && Number.isFinite(s.shake) && Number.isFinite(s.hitstop) && s.frame >= 120;
    });
    check('03-core-math', '核心机制数学：推动计数、墙阻与双箱阻挡', () => {
      const first = createState(OFFICIAL_LEVELS[0]), push = reduceMove(OFFICIAL_LEVELS[0], first, 'R');
      const left = reduceMove(OFFICIAL_LEVELS[0], first, 'L'), wall = reduceMove(OFFICIAL_LEVELS[0], left.state, 'L');
      const two = custom(['#######', '#     #', '# @$$.#', '#  .  #', '#######']);
      const blocked = reduceMove(two, createState(two), 'R');
      return push.moved && push.pushed && push.state.moves === 1 && push.state.pushes === 1 && push.state.status === 'won' && left.moved && !wall.moved && wall.state.moves === 1 && !blocked.moved && !blocked.pushed;
    });
    check('04-economy', '经济 / 得分：按步数、推动、par 精确结算', () => {
      const level = OFFICIAL_LEVELS[0], state = replayMoves(level, 'R').state;
      const expected = 1000 + 150 + Math.max(0, level.par - 1) * 50 + Math.max(0, level.par * 8 - 1) * 5;
      return scoreFor(level, state) === expected && scoreFor(level, state) === 1185 && starsFor(level, state) === 3 && scoreFor(level, createState(level)) === 0;
    });
    check('05-failure', '失败路径：非目标死角触发死锁且可撤销', () => {
      G.load(deadLevel()); const moved = G.move('L'); const visible = !document.getElementById('result-screen').classList.contains('hidden');
      const dead = moved.state.status === 'deadlock' && G.state().deadlocked && document.getElementById('result-title').textContent.includes('卡死');
      return dead && visible && G.undo() && G.state().status === 'playing';
    });
    check('06-win', '胜利路径：真实推动填满目标触发 complete', () => { G.load(0); const result = G.move('R'); return result.pushed && G.state().status === 'won' && G.state().goals === 1 && !document.getElementById('result-screen').classList.contains('hidden'); });
    check('07-report-sequence', '上报帧序 ready → progress → gameOver', () => {
      const frames = []; G.setReportTarget(frame => frames.push(frame)); G.load(deadLevel()); G.move('L'); G.setReportTarget(null);
      return equal(frames.map(f => f.kind), ['ready', 'progress', 'gameOver']) && Number.isInteger(frames[1].score) && Number.isInteger(frames[2].progress) && frames[2].reason === 'deadlock';
    });
    check('08-best-storage', 'best 纪录 localStorage 写入、重读并恢复原值', () => {
      const raw = localStorage.getItem('cfw.best'); G.storage.setBest('autotest', { score: 123456, moves: 9, pushes: 3, stars: 2 });
      const loaded = G.storage.loadBest(), wrote = loaded.autotest?.score === 123456 && G.storage.getBest('autotest') === 123456;
      if (raw === null) localStorage.removeItem('cfw.best'); else localStorage.setItem('cfw.best', raw); const restored = G.storage.loadBest();
      return wrote && (localStorage.getItem('cfw.best') === raw) && equal(restored, raw ? JSON.parse(raw) : {});
    });

    check('09-input-simulation', '输入模拟生效：G.press 同时改变玩家与箱子', () => {
      G.load(0); const before = G.state(); const accepted = G.press('ArrowRight'); G.upd(1); const after = G.state();
      return accepted && after.player.x === before.player.x + 1 && !equal(after.crates, before.crates) && after.pushes === 1;
    });
    const shareLevel = cloneLevel(OFFICIAL_LEVELS[13]), shareCode = encodeLevel(shareLevel);
    check('10-share-roundtrip', '分享码合法往返且全部支持字段精确一致', () => equal(decodeLevel(shareCode), shareLevel) && shareCode.startsWith('LGW1-cratecraft-'));
    check('11-share-payload-tamper', '拒绝载荷篡改并给出中文校验错误', () => {
      const match = /^(LGW1-cratecraft-)([A-Za-z0-9_-]+)-([A-Za-z0-9_-]{4})$/.exec(shareCode), payload = match[2], i = Math.min(20, payload.length - 1);
      const changed = payload.slice(0, i) + (payload[i] === 'A' ? 'B' : 'A') + payload.slice(i + 1);
      try { decodeLevel(match[1] + changed + '-' + match[3]); return false; } catch (e) { return e.code === 'CHECKSUM' && /校验和|篡改/.test(e.message); }
    });
    check('12-share-checksum-tamper', '拒绝校验和篡改', () => {
      const code = shareCode.slice(0, -1) + (shareCode.endsWith('A') ? 'B' : 'A'); try { decodeLevel(code); return false; } catch (e) { return e.code === 'CHECKSUM'; }
    });
    check('13-share-namespace-tamper', '拒绝命名空间篡改并给出中文错误', () => {
      try { decodeLevel(shareCode.replace('LGW1-cratecraft-', 'LGW1-other-')); return false; } catch (e) { return e.code === 'NAMESPACE' && /命名空间错误/.test(e.message); }
    });
    check('13b-share-canonical', '拒绝带空白但校验正确的非规范 JSON', () => {
      const match = /^(LGW1-cratecraft-)([A-Za-z0-9_-]+)-([A-Za-z0-9_-]{4})$/.exec(shareCode), text = new TextDecoder().decode(base64UrlToBytes(match[2]));
      const payload = bytesToBase64Url(new TextEncoder().encode(`{ ${text.slice(1, -1)} }`));
      try { decodeLevel(`${match[1]}${payload}-${checksum(payload)}`); return false; } catch (e) { return e.code === 'CANONICAL'; }
    });
    check('13c-share-overlays', '分享保留 * 箱在目标与 + 玩家在目标', () => {
      const level = custom(['#######', '# *   #', '# +$  #', '#     #', '#######'], 2); level.name = '重叠字符＆蓝图'; level.hint = 'UTF-8 中文与符号'; level.settings = { nodeCap: 12345, animMs: 170 };
      return equal(decodeLevel(encodeLevel(level)), level);
    });

    // Mandatory runtime solve + production reducer replay for every official level.
    const officialResults = [];
    for (let i = 0; i < OFFICIAL_LEVELS.length; i++) {
      const level = OFFICIAL_LEVELS[i], solution = solveLevel(level), replay = solution.ok ? replayMoves(level, solution.moves) : { ok: false };
      officialResults.push({ solution, replay });
      check(`official-${String(i + 1).padStart(2, '0')}`, `官方 ${i + 1}「${level.name}」运行时求解并经生产 reducer 回放`, () => solution.ok && replay.ok && replay.state.status === 'won' && replay.steps === solution.moves.length && replay.state.pushes === solution.pushCount && level.par === solution.pushCount && starsFor(level, replay.state) === 3);
      if (i % 4 === 3) await nap();
    }
    check('official-all', '全部24官办关全部可解', () => officialResults.length === 24 && officialResults.every(r => r.solution.ok && r.replay.ok && r.replay.state.status === 'won'));
    check('official-three-star', '全部24官办关求解路线均可获得三星', () => officialResults.every((r, i) => starsFor(OFFICIAL_LEVELS[i], r.replay.state) === 3));
    check('official-count', '官方关卡严格为 24 且 id 唯一', () => OFFICIAL_LEVELS.length === 24 && new Set(OFFICIAL_LEVELS.map(l => l.id)).size === 24);
    check('official-difficulty-curve', '难度随关号递增：par 档间严格递增、档内非降、逐关在档位窗口内且 nodes ≤ 40000', () => {
      const windows = [[1, 4], [5, 8], [9, 12], [13, 15], [16, 18], [19, Infinity]];
      const tiers = [0, 1, 2, 3, 4, 5].map(t => OFFICIAL_LEVELS.slice(t * 4, t * 4 + 4).map(l => l.par));
      const inWindowAndRising = tiers.every((tier, t) => tier.every((p, k) => p >= windows[t][0] && p <= windows[t][1] && (k === 0 || p >= tier[k - 1])));
      const strictlyAcross = tiers.every((tier, t) => t === 0 || Math.max(...tiers[t - 1]) < Math.min(...tier));
      const budget = officialResults.every((r, i) => r.solution.ok && r.solution.nodes <= 40000 && r.solution.pushCount === OFFICIAL_LEVELS[i].par);
      return inWindowAndRising && strictlyAcross && budget;
    });

    check('daily-seed-pure', '每日种子纯函数稳定且严格拒绝非法 UTC 日期', () => {
      const date = '2024-02-29', seed = seedFromDate(date), a = getVariant(date), b = getVariant(date);
      const randomA = G.daily.prng(seed), randomB = G.daily.prng(seed), sequenceStable = [0, 1, 2, 3].every(() => randomA() === randomB());
      const invalid = ['2023-02-29', '2024-02-30', '2024-04-31', '2024-1-01', '2024/01/01', ' 2024-01-01', '2024-01-01T00:00:00Z', ''];
      return Number.isInteger(seed) && seed >= 0 && seed <= 0xffffffff && equal(a, b) && equal(getDailyLevel(date), getDailyLevel(date)) && sequenceStable && invalid.every(value => {
        try { seedFromDate(value); return false; } catch (error) { return error.code === 'DAILY_DATE'; }
      });
    });
    check('daily-double-date', '两个指定日期产生不同种子及不同官方关或实际修正', () => {
      const a = getVariant('2026-12-04'), b = getVariant('2026-12-05');
      return a.seed !== b.seed && !equal(a, b) && (a.levelIndex !== b.levelIndex || a.modifier.id !== b.modifier.id);
    });
    check('daily-start-variant', '实际每日开始生成镜像棋盘、Par/计分修正且生产求解器可解、全部 Par 不低于最小推动', () => {
      const date = '2026-12-05', expected = getVariant(date), originalRows = [...OFFICIAL_LEVELS[expected.levelIndex].rows];
      const started = G.daily.start(date), state = G.state(), panel = document.getElementById('daily-session').textContent, solution = G.solve();
      const parSafety = OFFICIAL_LEVELS.every((level, index) => {
        const deltas = new Set();
        for (let offset = 0; offset < 40; offset++) {
          const candidate = getVariant(addUTCDate('2026-01-01', offset), [level]); deltas.add(candidate.modifier.parDelta);
          if (candidate.modifier.targetPar < officialResults[index].solution.pushCount) return false;
        }
        return deltas.has(0) && deltas.has(1) && deltas.has(2);
      });
      const expectedRows = originalRows.map(row => [...row].reverse().join(''));
      const mirrored = expected.modifier.mirrored && equal(state.level.rows, expectedRows) && equal(state.level.rows, getDailyLevel(date).rows);
      const loaded = state.mode === 'play' && state.currentOfficial === expected.levelIndex && state.level.id === expected.levelId && state.level.par === expected.modifier.targetPar && equal(started, expected) && equal(state.daily, expected);
      const visible = panel.includes(`${date} UTC`) && panel.includes(expected.seedHex) && panel.includes(expected.levelName) && panel.includes(expected.modifier.label);
      const solved = solution.ok && replayMoves(state.level, solution.moves).ok && equal(OFFICIAL_LEVELS[expected.levelIndex].rows, originalRows);
      const themed = document.getElementById('stage-wrap').dataset.dailyTheme === expected.modifier.theme; G.showTitle();
      return loaded && mirrored && visible && solved && themed && parSafety;
    });
    check('daily-calendar-streak', 'UTC 日历跨闰日连续 streak、断档与最近周计算正确', () => {
      const dates = ['2024-02-27', '2024-02-28', '2024-02-29', '2024-03-01'];
      return calculateStreak(dates, '2024-03-01') === 4 && calculateStreak(dates, '2024-03-02') === 4 &&
        calculateStreak(['2024-02-27', '2024-02-28', '2024-03-01'], '2024-03-01') === 1 &&
        equal(recentDates('2024-03-01', 3), ['2024-02-28', '2024-02-29', '2024-03-01']) &&
        addUTCDate('2023-12-31', 1) === '2024-01-01' && addUTCDate('2024-02-29', 1) === '2024-03-01';
    });
    check('daily-genuine-completion', '每日未游玩不打卡，真实求解路线归位写 best、日历、streak 并可重读', () => {
      const date = G.daily.today();
      localStorage.setItem('cfw.daily', JSON.stringify({ version: 1, dates: [] })); localStorage.setItem('cfw.dailyBest', '{}'); G.daily.reload();
      const variant = G.daily.start(date); G.upd(30);
      const unplayedClean = G.state().moves === 0 && !G.daily.state().dates.includes(date) && !G.daily.state().best[date];
      const solution = G.solve(); for (const direction of solution.moves) G.move(direction);
      const completedState = G.state(), progress = G.daily.state();
      const storedDates = JSON.parse(localStorage.getItem('cfw.daily') || '{}').dates || [], storedBest = JSON.parse(localStorage.getItem('cfw.dailyBest') || '{}')[date];
      const scoreApplied = completedState.score === Math.round(completedState.baseScore * variant.modifier.scoreMultiplier);
      const marked = solution.ok && completedState.status === 'won' && equal(progress.dates, [date]) && equal(storedDates, [date]) && !!storedBest && storedBest.seed === variant.seed && storedBest.levelIndex === variant.levelIndex && storedBest.score === completedState.score && storedBest.moves === completedState.moves;
      G.daily.reload(); const calendarMarked = G.daily.calendar(date).find(day => day.date === date)?.complete; G.showTitle();
      const cell = document.querySelector(`.daily-day[data-date="${date}"]`), streak = G.daily.state().streak, cellDone = !!cell?.classList.contains('done');
      const bestVisible = !!storedBest && document.getElementById('daily-best').textContent.includes(String(storedBest.score));
      return unplayedClean && marked && scoreApplied && calendarMarked && streak === 1 && cellDone && bestVisible;
    });

    check('push-no-pulling', '推箱规则：离开相邻箱子不会拉箱', () => {
      const level = OFFICIAL_LEVELS[0], state = createState(level), result = reduceMove(level, state, 'L');
      return result.moved && !result.pushed && equal(result.state.crates, state.crates) && result.state.pushes === 0;
    });
    check('push-two-blocked', '推箱规则：不能一次推动两只箱子', () => {
      const level = custom(['#######', '#     #', '# @$$.#', '#  .  #', '#######']); const before = createState(level), result = reduceMove(level, before, 'R');
      return !result.moved && /一次只能/.test(result.reason) && equal(result.state.crates, before.crates) && result.state.moves === 0;
    });
    check('push-wall-blocked', '推箱规则：墙后箱不能推且计数不变', () => {
      const level = custom(['#######', '#     #', '# @$#.#', '#     #', '#######']); const before = createState(level), result = reduceMove(level, before, 'R');
      return !result.moved && /前方是墙/.test(result.reason) && result.state.moves === 0 && result.state.pushes === 0;
    });
    check('canonical-overlays', '规范字符 * 与 + 正确计入目标、箱子和玩家', () => {
      const level = custom(['#######', '# *   #', '# +$  #', '#     #', '#######'], 2), state = createState(level);
      return state.crates.length === 2 && goalsFilled(level, state.crates) === 1 && state.status === 'playing';
    });
    check('play-undo-redo', '游玩撤销 / 重做恢复完整箱子与计数快照', () => {
      G.load(3); const before = G.state(); G.move('U'); const after = G.state(); const undone = G.undo() && G.state().moves === 0 && equal(G.state().crates, before.crates);
      return undone && after.pushes === 1 && G.redo() && G.state().moves === 1 && equal(G.state().crates, after.crates);
    });
    check('deadlock-restart', '死锁后撤销、再次死锁与重开均可达', () => {
      G.load(deadLevel()); G.move('L'); const dead = G.state().status === 'deadlock'; G.undo(); const undone = G.state().status === 'playing'; G.move('L'); G.restart();
      return dead && undone && G.state().status === 'playing' && G.state().moves === 0 && G.state().undo === 0;
    });
    check('solver-cap', '求解节点上限明确说明不证明不可解', () => {
      const result = solveLevel(blank(), { maxNodes: 1 }); return !result.ok && /上限/.test(result.reason) && /不代表/.test(result.reason);
    });
    check('solver-mutable-level', '同一可变关卡对象修改 rows 后求解不使用陈旧缓存', () => {
      const level = blank(), before = solveLevel(level); const grid = level.rows.map(r => r.split('')); grid[3][3] = '#'; grid[4][2] = '#'; grid[4][4] = '#'; level.rows = grid.map(r => r.join(''));
      const after = solveLevel(level); return before.ok && before.moves === 'RRRR' && !after.ok;
    });
    check('simple-freeze-deadlock', '完全堵塞的 2×2 冻结方块被识别', () => {
      const level = custom(['########', '#      #', '# @    #', '# $$ . #', '# ## . #', '#      #', '########'], 2), state = createState(level);
      return state.status === 'deadlock' && state.deadlockCrates.length === 2 && findDeadlocks(level, state.crates).length === 2;
    });
    check('hint-real-solver', '提示调用求解器且不直接改局面', () => {
      G.load(0); const before = G.state(), dir = G.hint(); return dir === 'R' && G.state().moves === before.moves && equal(G.state().crates, before.crates);
    });
    check('apply-solution-real-path', '演示解法排队执行真实 UDLR 路线直到获胜', () => {
      G.load(3); const solution = G.solve(), queued = G.applySolution(solution.moves); G.upd(400); const s = G.state();
      return queued === solution.moves && s.status === 'won' && s.moves === solution.moves.length && s.queued === 0 && !s.demonstrating;
    });
    check('noauto-deterministic', 'noAuto 下手动推进可重复且真实 rAF 不插入移动', () => {
      G.load(0); G.press('R'); G.upd(1); const a = { moves: G.state().moves, crates: G.state().crates, score: G.state().score }; G.restart(); G.press('R'); G.upd(1);
      return equal(a, { moves: G.state().moves, crates: G.state().crates, score: G.state().score }) && G.state().noAuto;
    });
    check('push-fx', '推动触发 hit-stop、震屏与有限特效状态', () => { G.load(0); G.press('R'); G.upd(1); const s = G.state(); return s.hitstop === 4 && s.shake > 0 && Number.isFinite(s.shake); });

    G.openEditor(blank());
    check('editor-place', '编辑器绘制木箱与墙', () => G.editor.placeEntity('crate', 5, 2) && G.editor.charAt(5, 2) === '$' && G.editor.setTile(6, 2, '#') && G.editor.charAt(6, 2) === '#');
    check('editor-delete', '编辑器删除实体与目标', () => {
      G.editor.paint(5, 2, 'goal'); const overlay = G.editor.charAt(5, 2) === '*'; G.editor.deleteAt(5, 2); const goal = G.editor.charAt(5, 2) === '.'; G.editor.deleteAt(5, 2);
      return overlay && goal && G.editor.charAt(5, 2) === ' ';
    });
    check('editor-player-unique', '绘制玩家会移动唯一玩家而非复制', () => {
      const before = G.editor.level.rows.join('').split('').filter(c => c === '@' || c === '+').length; G.editor.paint(2, 2, 'player'); const after = G.editor.level.rows.join('').split('').filter(c => c === '@' || c === '+').length;
      return before === 1 && after === 1 && G.editor.charAt(2, 2) === '@';
    });
    check('editor-drag', '选择拖动实体改变坐标', () => {
      G.openEditor(blank()); G.editor.placeEntity('crate', 4, 2); return G.editor.moveEntity(4, 2, 5, 2) && G.editor.charAt(5, 2) === '$' && G.editor.charAt(4, 2) === ' ';
    });
    check('editor-undo', '编辑器撤销恢复拖动前坐标', () => G.editor.undo() && G.editor.charAt(4, 2) === '$' && G.editor.charAt(5, 2) === ' ');
    check('editor-redo', '编辑器重做恢复拖动后坐标', () => G.editor.redo() && G.editor.charAt(5, 2) === '$');
    check('editor-goal-layer', '拖上 / 拖离目标时保留底层目标', () => {
      G.openEditor(blank()); G.editor.paint(5, 3, 'goal'); G.editor.placeEntity('crate', 4, 3); const onto = G.editor.moveEntity(4, 3, 5, 3) && G.editor.charAt(5, 3) === '*';
      return onto && G.editor.moveEntity(5, 3, 5, 4) && G.editor.charAt(5, 3) === '.' && G.editor.charAt(5, 4) === '$';
    });
    check('editor-resize', '棋盘尺寸有界调整且可撤销', () => {
      G.openEditor(blank()); const resized = G.editor.resize(10, 7) && G.editor.level.rows.length === 7 && G.editor.level.rows[0].length === 10;
      return resized && G.editor.undo() && G.editor.level.rows.length === 6 && G.editor.level.rows[0].length === 8;
    });
    check('editor-params', 'par、求解上限与动画参数有界修改', () => {
      G.openEditor(blank()); G.editor.setPar(7); G.editor.setSettings({ nodeCap: 23000, animMs: 120 }); G.editor.rename('参数蓝图'); G.editor.setHint('新的中文提示');
      return G.editor.level.par === 7 && G.editor.level.settings.nodeCap === 23000 && G.editor.level.settings.animMs === 120 && G.editor.level.name === '参数蓝图';
    });
    check('editor-validation-error', '严格校验给出有用中文错误', () => {
      G.openEditor(blank()); G.editor.deleteAt(1, 4); const result = G.editor.validate({ search: false }); return !result.ok && /玩家/.test(result.message);
    });
    check('editor-schema-bound', '分享编码拒绝未知字符', () => {
      const level = blank(); level.rows[1] = '#  X   #'; try { encodeLevel(level); return false; } catch (e) { return /未知字符/.test(e.message); }
    });
    check('editor-count-validation', '严格校验拒绝箱子与目标数量不配平', () => {
      const level = blank(); const row = level.rows[4].split(''); row[6] = ' '; level.rows[4] = row.join('');
      try { encodeLevel(level); return false; } catch (e) { return /数量相同/.test(e.message); }
    });
    check('editor-solver-validation', '自定义蓝图验证返回可真实回放路线', () => {
      G.openEditor(blank()); const result = G.editor.validate(); return result.ok && replayMoves(G.editor.level, result.moves).ok;
    });

    G.openEditor(blank());
    check('slot-save', '存档槽 1 保存并重读', () => { G.storage.saveSlot(0, G.editor.level); return G.storage.readSlots()[0].level.name === '自测蓝图'; });
    check('slot-overwrite', '存档槽覆盖保存最新蓝图', () => { G.editor.rename('覆盖蓝图'); G.storage.saveSlot(0, G.editor.level); return G.storage.readSlots()[0].name === '覆盖蓝图'; });
    check('slot-rename', '存档槽重命名同步蓝图名称', () => { G.storage.renameSlot(0, '改名蓝图'); const s = G.storage.readSlots()[0]; return s.name === '改名蓝图' && s.level.name === '改名蓝图'; });
    check('slot-load', '存档槽载入的是存储中的完整副本', () => { const stored = G.storage.readSlots()[0]; G.openEditor(stored.level); return G.editor.level.name === '改名蓝图' && equal(G.editor.level, stored.level); });
    check('slot-delete', '存档槽删除', () => G.storage.deleteSlot(0) && G.storage.readSlots()[0] === null);
    check('slot-three', '三个本地槽位均可独立保存', () => {
      G.storage.saveSlot(0, blank(), '甲'); G.storage.saveSlot(1, blank(), '乙'); G.storage.saveSlot(2, blank(), '丙'); const slots = G.storage.readSlots();
      return slots.length === 3 && slots.map(s => s.name).join(',') === '甲,乙,丙';
    });

    check('pause-freeze', '暂停冻结输入与逻辑，继续后恢复', () => {
      G.load(0); G.togglePause(true); const accepted = G.press('ArrowRight'); G.upd(20); const frozen = G.state().moves === 0 && G.state().queued === 0; G.togglePause(false); G.press('ArrowRight'); G.upd(1);
      return !accepted && frozen && G.state().moves === 1;
    });
    check('audio-state', '音频默认静音、模式切换且测试不创建上下文', () => {
      const initially = G.audio.state().muted; G.audio.setMode('play'); const play = G.audio.state().mode === 'play'; G.audio.setMode('editor');
      return initially && play && G.audio.state().mode === 'editor' && !G.audio.state().created && G.audio.state().noAuto;
    });
    check('pointer-touch', '真实触屏方向按钮 pointer 事件推动玩家与箱子', () => {
      G.load(0); const button = document.querySelector('[data-dir="R"]'), before = G.state();
      button.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 77, pointerType: 'touch' })); G.upd(1); button.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 77, pointerType: 'touch' }));
      return G.touchBound && G.state().player.x === before.player.x + 1 && G.state().pushes === 1 && !button.classList.contains('active');
    });
    check('keyboard-binding', '真实 window keydown 事件驱动方向输入', () => {
      G.load(0); window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight', bubbles: true })); G.upd(1); window.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowRight', bubbles: true })); return G.state().pushes === 1 && G.state().status === 'won';
    });
    check('restart-reset', '重开重置步数、推动、箱子与出生位置', () => {
      G.load(3); G.move('U'); G.restart(); const s = G.state(), fresh = createState(OFFICIAL_LEVELS[3]); return s.moves === 0 && s.pushes === 0 && equal(s.crates, fresh.crates) && s.player.index === fresh.player;
    });
    check('editor-test-toggle', '测试 / 返回工坊保留原始蓝图且不改官办关', () => {
      const original = cloneLevel(OFFICIAL_LEVELS[0]); G.openEditor(original); const edited = cloneLevel(G.editor.level); const tested = G.test() && G.state().testing; G.move('R'); G.openEditor();
      return tested && G.state().mode === 'editor' && equal(G.editor.level, edited) && equal(OFFICIAL_LEVELS[0], original);
    });
    check('editor-noop-redo', '空删除笔画不清空重做栈', () => {
      G.openEditor(blank()); G.editor.placeEntity('crate', 5, 2); G.editor.undo(); const before = G.editor.redoStack.length, canvas = document.getElementById('game'), rect = canvas.getBoundingClientRect(), l = G.boardLayout();
      const point = { clientX: rect.left + (l.x + 5.5 * l.cell) * rect.width / canvas.width, clientY: rect.top + (l.y + 1.5 * l.cell) * rect.height / canvas.height };
      G.editor.setTool('erase'); canvas.dispatchEvent(new PointerEvent('pointerdown', { ...point, bubbles: true, pointerId: 91, button: 0, buttons: 1 })); window.dispatchEvent(new PointerEvent('pointerup', { ...point, bubbles: true, pointerId: 91, button: 0, buttons: 0 }));
      return before === 1 && G.editor.redoStack.length === before && G.editor.stroke === null && G.editor.redo();
    });
    check('editor-outside-release', '画布外释放结束笔画，后续 hover 不误绘', () => {
      G.openEditor(blank()); const canvas = document.getElementById('game'), rect = canvas.getBoundingClientRect(), l = G.boardLayout();
      const point = (x, y) => ({ clientX: rect.left + (l.x + (x + .5) * l.cell) * rect.width / canvas.width, clientY: rect.top + (l.y + (y + .5) * l.cell) * rect.height / canvas.height });
      G.editor.setTool('wall'); canvas.dispatchEvent(new PointerEvent('pointerdown', { ...point(4, 1), bubbles: true, pointerId: 92, button: 0, buttons: 1 })); window.dispatchEvent(new PointerEvent('pointerup', { ...point(4, 1), bubbles: true, pointerId: 92, button: 0, buttons: 0 }));
      canvas.dispatchEvent(new PointerEvent('pointermove', { ...point(5, 1), bubbles: true, pointerId: 92, button: 0, buttons: 0 }));
      return G.editor.stroke === null && G.editor.charAt(4, 1) === '#' && G.editor.charAt(5, 1) === ' ';
    });

    check('share-modal-export', '导出对话框包含可解码的完整分享码', () => {
      G.openEditor(blank()); const code = G.share.export(), area = document.getElementById('export-code'); const ok = code.startsWith('LGW1-cratecraft-') && area.value === code && equal(decodeLevel(area.value), G.editor.level); document.getElementById('modal-close').click(); return ok;
    });
    check('share-modal-import-error', '导入对话框显示明确中文篡改错误', () => {
      G.share.import(); document.getElementById('import-code').value = shareCode.slice(0, -1) + (shareCode.endsWith('A') ? 'B' : 'A'); document.getElementById('import-confirm').click();
      const el = document.getElementById('import-error'), ok = !el.classList.contains('hidden') && /校验和/.test(el.textContent); document.getElementById('modal-close').click(); return ok;
    });
    check('storage-prefix', '测试新增本地键全部使用 cfw 唯一前缀', () => {
      for (let i = 0; i < localStorage.length; i++) { const key = localStorage.key(i); if (!originalKeys.has(key) && !key.startsWith('cfw')) return false; } return true;
    });
    check('bridge-aliases', '本地平台桥接 home / share 别名存在', () => {
      const names = G.bridge.names(); return names.clickMore === 'function' && names.dp_share === 'function' && names.play68_share === 'function';
    });
    check('report-complete-sequence', '通关上报 ready → progress → complete', () => {
      const frames = []; G.setReportTarget(frame => frames.push(frame)); G.load(0); G.move('R'); G.setReportTarget(null);
      return equal(frames.map(f => f.kind), ['ready', 'progress', 'complete']) && frames[2].progress === 100 && Number.isInteger(frames[2].score);
    });
    check('network-zero', '__NET 审计外网请求为零', () => window.__NET.external === 0 && window.__NET.requests.every(r => !r.external));
    check('no-late-boot-errors', '全部交互后仍无启动 / 异步错误', () => G.err.length === 0);

    restoreStorage(); G.setReportTarget(null); G.clearInputs(); G.showTitle(); finalCleanupDone = true;
    const storageRestored = localStorage.length === originalStorage.length && originalStorage.every(([key, value]) => localStorage.getItem(key) === value);
    check('final-title', '恢复全部 localStorage 原值并返回标题画面', () => finalCleanupDone && storageRestored && G.state().mode === 'title' && !document.getElementById('title-screen').classList.contains('hidden'));
  } catch (error) {
    check('harness-error', '自测框架异常', () => { throw error; });
  } finally {
    if (!finalCleanupDone) { try { restoreStorage(); G.setReportTarget(null); G.clearInputs(); G.showTitle(); } catch { /* Last-resort cleanup. */ } }
    window.__TEST.done = true; updateReport();
  }
  return window.__TEST;
}
