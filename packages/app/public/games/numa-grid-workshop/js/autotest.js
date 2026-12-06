import { solveGrid, blockRegions, candidateMask, conflictsFor, validateGrid } from './solver.js';
import { canonicalJson } from './share.js';
import { seedFromDate, getVariant, getDailyLevel, calculateStreak, recentDates, addUTCDate } from './daily.js';

const nap = () => new Promise((resolve) => {
  const channel = new MessageChannel();
  channel.port1.onmessage = () => { channel.port1.close(); channel.port2.close(); resolve(); };
  channel.port2.postMessage(0);
});
const assert = (condition, message = '断言未满足') => { if (!condition) throw new Error(message); };
const equal = (a, b, message = '数值不相等') => assert(Object.is(a, b), `${message}: ${a} !== ${b}`);
const deepEqual = (a, b, message = '结构不相等') => assert(JSON.stringify(a) === JSON.stringify(b), message);
const throwsChinese = (fn, pattern) => {
  let error = null; try { fn(); } catch (caught) { error = caught; }
  assert(error instanceof Error, '应当抛出中文错误'); assert(/[㐀-鿿]/.test(error.message), `错误不是中文：${error.message}`);
  if (pattern) assert(pattern.test(error.message), `错误内容不符：${error.message}`);
};
function payloadOf(code) { return /^(?:LGW1-numagrid-)([A-Za-z0-9_-]+)-([A-Za-z0-9_-]{4})$/.exec(code)[1]; }
function encodeBytes(text) {
  const bytes = new TextEncoder().encode(text); let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export async function runAutotest(G) {
  G.setNoAuto(true);
  const report = document.getElementById('test-report');
  const originalTitle = document.title;
  const originalStorage = {};
  for (let i = 0; i < localStorage.length; i++) { const key = localStorage.key(i); originalStorage[key] = localStorage.getItem(key); }
  G.audio.setMuted(true);
  const captured = [];
  G.setReportTarget((frame) => captured.push(frame));
  const T = window.__TEST;
  let restored = false;
  const officialResults = [];

  async function test(id, name, fn) {
    try { await fn(); T.results.push({ id, ok: true, name }); T.pass++; }
    catch (error) { T.results.push({ id, ok: false, name, detail: String(error?.message || error) }); T.fail++; }
    T.total++;
    const lines = T.results.slice(-32).map((r) => `${r.ok ? 'PASS' : 'FAIL'} ${r.id} ${r.name}${r.detail ? ` — ${r.detail}` : ''}`);
    report.textContent = `数澜谜盘自测 ${T.pass}/${T.total}，失败 ${T.fail}\n${lines.join('\n')}`;
    await nap();
  }
  function load(id = 'ngw-001') { return G.load(id); }
  function firstEmpty() { const s = G.state(); return s.grid.findIndex((v) => !v); }
  function correctFill(index = firstEmpty()) { const s = G.state(); G.select(index); return G.input(s.level.solution[index]); }
  function wrongValue(index) { const s = G.state(), n = s.size, solution = s.level.solution[index]; return solution % n + 1; }
  function wrongChoice(index, ordinal) { const s = G.state(), values = []; for (let d = 1; d <= s.size; d++) if (d !== s.level.solution[index]) values.push(d); return values[ordinal % values.length]; }
  function cellPoint(index) {
    const s = G.state(), n = s.mode === 'editor' ? s.editor.draft.size : s.size, canvas = document.getElementById('board'), rect = canvas.getBoundingClientRect();
    const pad = 10, side = (rect.width - pad * 2) / n;
    return { x: rect.left + pad + (index % n + .5) * side, y: rect.top + pad + (Math.floor(index / n) + .5) * side };
  }
  function wrongGiven(level) {
    for (let i = 0; i < level.givens.length; i++) if (!level.givens[i]) {
      const mask = candidateMask(level.givens, level.regions, level.size, i);
      for (let d = 1; d <= level.size; d++) if (d !== level.solution[i] && (mask & (1 << (d - 1)))) return { index: i, value: d };
    }
    return null;
  }
  function playable(level, name = '往返测试') {
    return { size: level.size, blockRows: level.blockRows, blockCols: level.blockCols, regions: level.regions.slice(), givens: level.givens.slice(), solution: level.solution.slice(), settings: { name, variant: level.variant, difficulty: level.difficulty, mistakeLimit: 4, notes: true } };
  }

  try {
    await test('01-boot', '启动零报错且调试钩子完整', async () => {
      assert(G.err === window.__BOOTERR && G.err.length === 0, 'BOOTERR 非空');
      for (const key of ['step', 'upd', 'press', 'setNoAuto', 'setReportTarget', 'state', 'load', 'input', 'move', 'select', 'notes', 'undo', 'reset', 'solve', 'hint']) assert(typeof G[key] === 'function', `缺少 G.${key}`);
      equal(G.levels.length, 100, '官办题数量');
    });
    await test('02-finite', '固定步进后全部关键数值有限', async () => {
      load(); const s = G.step(120); assert(Number.isFinite(s.score) && Number.isFinite(s.elapsed) && Number.isFinite(s.progress));
      assert(Number.isInteger(s.selected) && s.grid.every((v) => Number.isInteger(v))); assert(Number.isFinite(s.fx.shake) && Number.isFinite(s.fx.hitstop));
    });
    await test('03-core-math', '核心单元数学、候选与唯一解', async () => {
      for (const [n, br, bc] of [[4, 2, 2], [6, 2, 3], [6, 3, 2], [9, 3, 3]]) {
        const regions = blockRegions(n, br, bc); equal(regions.length, n * n);
        for (let id = 0; id < n; id++) equal(regions.filter((x) => x === id).length, n, '区域格数');
      }
      const level = G.levels[0], empty = level.givens.findIndex((v) => !v), mask = candidateMask(level.givens, level.regions, level.size, empty);
      assert(mask > 0 && mask < (1 << level.size) - 1 + 1, '候选位掩码异常');
      const result = solveGrid(level, { maxSolutions: 2, maxNodes: 200000 }); assert(result.unique && result.exhausted && result.count === 1);
    });
    await test('04-economy', '得分随正确填数增加并计入失误扣分', async () => {
      load(); correctFill(); equal(G.state().score, 100); correctFill(); equal(G.state().score, 200);
      const index = firstEmpty(); G.select(index); G.input(wrongValue(index)); equal(G.state().score, 80); equal(G.state().mistakes, 1);
    });
    await test('05-failure', '三次错误值可达失败且撤销恢复', async () => {
      captured.length = 0; load(); const index = firstEmpty(); G.select(index); const wrong = wrongValue(index);
      for (let k = 0; k < 3; k++) G.input(wrongChoice(index, k)); equal(G.state().status, 'gameOver'); equal(G.state().mistakes, 3);
      assert(G.press('KeyZ'), '失败后应可用 Z 撤销'); equal(G.state().status, 'progress'); equal(G.state().mistakes, 2);
      G.input(wrong); equal(G.state().status, 'gameOver'); G.press('KeyR'); equal(G.state().status, 'ready'); equal(G.state().mistakes, 0);
    });
    await test('06-win', '真实填满正确盘面触发完成', async () => {
      captured.length = 0; load(); for (let i = 0; i < G.state().grid.length; i++) if (!G.state().grid[i]) correctFill(i);
      equal(G.state().status, 'complete'); equal(G.state().progress, 100); assert(G.state().score > 0); assert(G.state().best >= G.state().score);
    });
    await test('07-report-sequence', 'ready→progress→gameOver/complete 帧序', async () => {
      const failure = captured.slice(); // Current capture is the winning run; explicitly capture failure too.
      assert(failure[0]?.kind === 'ready' && failure.at(-1)?.kind === 'complete', '完成上报帧序错误');
      assert(failure.some((f) => f.kind === 'progress'), '缺少 progress');
      captured.length = 0; load(); const i = firstEmpty(); G.select(i); for (let k = 0; k < 3; k++) G.input(wrongChoice(i, k));
      deepEqual(captured.map((f) => f.kind).filter((k, i, a) => k === 'ready' || k === 'gameOver' || (k === 'progress' && i === 1)), ['ready', 'progress', 'gameOver']);
      assert(Number.isInteger(captured.at(-1).score));
    });
    await test('08-best-storage', 'ngw.best 最佳纪录读写', async () => {
      G.storage.setBest(12345); equal(localStorage.getItem('ngw.best'), '12345'); localStorage.setItem('ngw.best', '777'); equal(G.storage.loadBest(), 777); equal(G.storage.getBest(), 777);
    });
    await test('09-input-simulation', 'G.press 产生选格、填数与候选变化', async () => {
      load(); G.select(0); const before = G.state().selected; G.press('ArrowRight'); assert(G.state().selected !== before, '方向键未移动');
      const i = firstEmpty(), s = G.state(); G.select(i); G.press(`Digit${s.level.solution[i]}`); equal(G.state().grid[i], s.level.solution[i], '数字键未填数');
      const empty = firstEmpty(); G.select(empty); G.press('KeyN', 'Digit1'); assert(G.state().notes[empty].includes(1), '候选键未生效');
    });
    await test('10-size-math', '4/6/9 尺寸和 2×3、3×2 宫', async () => {
      const regions = blockRegions(6, 3, 2); equal(validateGrid({ size: 6, regions, givens: Array(36).fill(0) }).ok, true);
      throwsChinese(() => blockRegions(9, 2, 3), /宫尺寸/);
    });
    await test('11-candidates', '候选排除行列区域已用数字', async () => {
      const l = G.levels[0], i = l.givens.findIndex((v) => !v), mask = candidateMask(l.givens, l.regions, l.size, i);
      for (let k = 0; k < l.givens.length; k++) if (l.givens[k] && (Math.floor(k / l.size) === Math.floor(i / l.size) || k % l.size === i % l.size || l.regions[k] === l.regions[i])) equal(mask & (1 << (l.givens[k] - 1)), 0);
    });
    await test('12-multi-solution', '多空题诚实报告至少两个解', async () => {
      const r = solveGrid({ size: 4, regions: blockRegions(4, 2, 2), givens: Array(16).fill(0) }, { maxSolutions: 2, maxNodes: 10000 });
      equal(r.count, 2); equal(r.unique, false); equal(r.exhausted, false); equal(r.unknown, false);
    });
    await test('13-no-solution', '非冲突但错误的额外线索穷举无解', async () => {
      const l = G.levels.find((item) => item.size === 4 && wrongGiven(item)), givens = l.givens.slice(), extra = wrongGiven(l);
      assert(extra, '未找到非冲突错误格'); givens[extra.index] = extra.value;
      const r = solveGrid({ size: l.size, regions: l.regions, givens }, { maxSolutions: 2, maxNodes: 200000 });
      equal(r.count, 0); equal(r.exhausted, true); equal(r.unique, false); equal(r.unknown, false);
    });
    await test('14-node-cap', '节点耗尽返回 unknown 而非无解', async () => {
      const r = solveGrid({ size: 9, regions: blockRegions(9, 3, 3), givens: Array(81).fill(0) }, { maxSolutions: 2, maxNodes: 1 });
      equal(r.nodes, 1); equal(r.capped, true); equal(r.exhausted, false); equal(r.unknown, true); equal(r.count, 0);
    });
    await test('15-invalid-schema', '无效尺寸、已知数和区域均有严格错误', async () => {
      for (const l of [{ size: 5, regions: [], givens: [] }, { size: 4, regions: blockRegions(4, 2, 2), givens: [9] }, { size: 4, regions: Array(16).fill(0), givens: Array(16).fill(0) }, { size: 4, regions: blockRegions(4, 2, 2), givens: Array(16) }]) {
        const r = solveGrid(l); equal(r.valid, false); assert(/[㐀-鿿]/.test(r.error));
      }
    });
    await test('16-region-variants', '标准及四向连通不规则区域均为有效分区', async () => {
      for (const variant of ['block', 'jigsaw']) {
        const list = G.levels.filter((l) => l.variant === variant); assert(list.length >= 40);
        for (const l of list.slice(0, 5)) assert(validateGrid(l, { connected: true, requireSolution: true }).ok);
      }
    });
    await test('17-solver-determinism', '同题重复求解节点与解完全一致', async () => {
      const a = solveGrid(G.levels[80]), b = solveGrid(G.levels[80]); equal(a.nodes, b.nodes); deepEqual(a.solution, b.solution); equal(a.unique, b.unique);
    });
    await test('18-notes-delete', '候选笔记可切换删除且不计失误', async () => {
      load(); const i = firstEmpty(); G.select(i); G.notes(); G.input(1); assert(G.state().notes[i].includes(1)); equal(G.state().mistakes, 0);
      G.input(1); assert(!G.state().notes[i].includes(1)); G.input(2); G.notes(); G.input(0); equal(G.state().notes[i].length, 0);
    });
    await test('19-hint-solver', '提示来自当前盘面的穷举唯一解', async () => {
      load(); const result = G.hint(); assert(result && result.unique && result.exhausted); equal(G.state().grid[result.placed], G.state().level.solution[result.placed]); equal(G.state().hints, 1); equal(G.state().score, 25);
    });
    await test('20-hint-deadend', '错误当前盘面不会被伪造成有解提示', async () => {
      load(); const i = firstEmpty(); G.select(i); G.input(wrongValue(i)); equal(G.hint(), false); equal(G.state().hints, 0);
    });
    await test('21-play-undo', '填数历史恢复格子、失误与选择', async () => {
      load(); const i = firstEmpty(); G.select(i); const value = wrongValue(i); G.input(value); const before = G.state().history; assert(before > 0); equal(G.input(value), false); equal(G.state().mistakes, 1); G.undo(); equal(G.state().grid[i], 0); equal(G.state().mistakes, 0);
    });
    await test('22-restart-reset', '重置与重开清空所有局内状态', async () => {
      load(); correctFill(); G.hint(); G.upd(30); G.reset(); const s = G.state(); equal(s.status, 'ready'); equal(s.mistakes, 0); equal(s.hints, 0); equal(s.correct, 0); equal(s.elapsed, 0); equal(s.history, 0);
    });
    await test('23-pause', '暂停冻结计时且可恢复', async () => {
      load(); G.upd(30); const elapsed = G.state().elapsed; G.togglePause(true); G.upd(60); equal(G.state().elapsed, elapsed); assert(G.state().paused); G.togglePause(false); G.upd(30); assert(G.state().elapsed > elapsed);
    });
    await test('24-audio', '静音切换与 ngw.mute 持久化且无手势音频上下文', async () => {
      equal(G.state().audio.unlocked, false); const old = G.state().muted; G.audio.toggle(); equal(localStorage.getItem('ngw.mute'), G.state().muted ? '1' : '0'); G.audio.setMuted(old); equal(G.state().audio.unlocked, false);
    });
    await test('25-touch-pointer', 'Canvas 指针点选真实改变选格', async () => {
      load('ngw-021'); G.step(1); const canvas = document.getElementById('board'), p = cellPoint(7), before = G.state().selected;
      canvas.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: p.x, clientY: p.y, pointerId: 7 })); equal(G.state().selected, 7); assert(G.state().selected !== before || before === 7);
      assert(document.querySelectorAll('#numpad [data-number]').length === 6, '触屏数字键数量错误');
    });
    await test('26-touch-numpad', '触屏数字按钮实际填入值', async () => {
      load(); const i = firstEmpty(), value = G.state().level.solution[i]; G.select(i); document.querySelector(`#numpad [data-number="${value}"]`).click(); equal(G.state().grid[i], value);
    });
    await test('27-delete-key', 'Delete 键删除用户填数', async () => {
      load(); const i = firstEmpty(); correctFill(i); G.select(i); G.press('Delete'); equal(G.state().grid[i], 0);
    });
    await test('28-peer-notes', '正确填数清理同单元候选', async () => {
      load(); const i = firstEmpty(), s = G.state(), n = s.size, value = s.level.solution[i];
      const peer = s.grid.findIndex((v, k) => !v && k !== i && (Math.floor(k / n) === Math.floor(i / n) || k % n === i % n || s.level.regions[k] === s.level.regions[i]));
      G.select(peer); if (!G.state().notesMode) G.notes(); G.input(value); G.select(i); if (G.state().notesMode) G.notes(); G.input(value); assert(!G.state().notes[peer].includes(value));
    });
    await test('29-conflicts', '冲突高亮数学识别同行同区重复', async () => {
      const l = G.levels[0], grid = l.givens.slice(), i = grid.findIndex((v) => !v), row = Math.floor(i / l.size) * l.size;
      const j = Array.from({ length: l.size }, (_, k) => row + k).find((k) => k !== i && grid[k]); assert(j != null, '行内没有已知数'); grid[i] = grid[j]; assert(conflictsFor(grid, l.regions, l.size, i).includes(j));
    });
    await test('30-editor-place-delete', '编辑放置与删除线索入历史', async () => {
      G.editor.blank(4); equal(G.editor.state().past, 0); G.editor.setClue(0, 1); equal(G.editor.state().draft.givens[0], 1); equal(G.editor.state().past, 1); G.editor.remove(0); equal(G.editor.state().draft.givens[0], 0); equal(G.editor.state().past, 2);
    });
    await test('31-editor-drag-api', '线索拖移交换到空格且只入栈一次', async () => {
      G.editor.blank(4); G.editor.setClue(0, 2); const past = G.editor.state().past; assert(G.editor.moveClue(0, 1)); equal(G.editor.state().draft.givens[0], 0); equal(G.editor.state().draft.givens[1], 2); equal(G.editor.state().past, past + 1);
    });
    await test('32-editor-history', '编辑撤销与重做恢复线索', async () => {
      G.editor.undo(); equal(G.editor.state().draft.givens[1], 0); G.editor.redo(); equal(G.editor.state().draft.givens[1], 2);
    });
    await test('33-editor-noop-redo', '无变化操作不清空 redo', async () => {
      G.editor.blank(4); G.editor.setClue(0, 1); G.editor.undo(); const future = G.editor.state().future; equal(G.editor.setClue(0, 0), false); equal(G.editor.state().future, future); G.editor.redo(); equal(G.editor.state().draft.givens[0], 1);
    });
    await test('34-editor-outside-release', '拖出画布释放不移动且不卡住', async () => {
      G.editor.blank(4); G.editor.setClue(0, 1); G.step(1); const past = G.editor.state().past, a = cellPoint(0), b = cellPoint(1);
      G.editor.pointer('down', a.x, a.y); G.editor.pointer('move', b.x, b.y); G.editor.pointer('up', -100, -100);
      equal(G.editor.state().draft.givens[0], 1); equal(G.editor.state().draft.givens[1], 0); equal(G.editor.state().dragging, null); equal(G.editor.state().past, past);
    });
    await test('35-editor-pointer-drag', '真实指针路径拖移线索', async () => {
      G.editor.blank(4); G.editor.setClue(0, 3); G.step(1); const a = cellPoint(0), b = cellPoint(1), past = G.editor.state().past;
      G.editor.pointer('down', a.x, a.y); G.editor.pointer('move', b.x, b.y); G.editor.pointer('up', b.x, b.y);
      equal(G.editor.state().draft.givens[0], 0); equal(G.editor.state().draft.givens[1], 3); equal(G.editor.state().past, past + 1); equal(G.editor.state().dragging, null);
      const c = cellPoint(1), d = cellPoint(2); G.editor.pointer('down', c.x, c.y); G.editor.pointer('up', d.x, d.y); equal(G.editor.state().draft.givens[1], 0); equal(G.editor.state().draft.givens[2], 3);
    });
    await test('36-editor-region-stroke', '区域笔刷整段只入栈一次并可撤销', async () => {
      G.editor.blank(4); G.editor.setTool('region'); G.editor.setRegion(1); G.step(1); const before = G.editor.state().draft.regions.slice(), past = G.editor.state().past;
      const a = cellPoint(0), b = cellPoint(1); G.editor.pointer('down', a.x, a.y); G.editor.pointer('move', b.x, b.y); G.editor.pointer('up', b.x, b.y);
      equal(G.editor.state().draft.regions[0], 1); equal(G.editor.state().draft.regions[1], 1); equal(G.editor.state().past, past + 1); G.editor.undo(); deepEqual(G.editor.state().draft.regions, before);
    });
    await test('37-editor-size-blocks', '尺寸切换及两种六格宫真实重排', async () => {
      G.editor.blank(9); G.editor.select(80); G.editor.setRegion(8); G.editor.configure({ size: 4 }); equal(G.editor.state().selected, 15); equal(G.editor.state().activeRegion, 3);
      G.editor.undo(); G.editor.redo(); equal(G.editor.state().selected, 15); equal(G.editor.state().activeRegion, 3);
      G.editor.configure({ size: 6 }); G.editor.configure({ blockRows: 3, blockCols: 2 }); equal(G.editor.state().draft.size, 6); equal(G.editor.state().draft.blockRows, 3); equal(G.editor.state().draft.regions.length, 36);
      G.editor.paint(0, 1); equal(G.editor.state().draft.settings.variant, 'jigsaw'); G.editor.configure({ variant: 'block' }); deepEqual(G.editor.state().draft.regions, blockRegions(6, 3, 2));
      throwsChinese(() => G.editor.configure({ size: 5 }), /尺寸/);
    });
    await test('38-editor-strict-errors', '多解、无解和非法分区均拒绝测试', async () => {
      G.editor.blank(4); G.editor.setClue(0, 1); let r = G.editor.test(); equal(r.ok, false); assert(/多个解/.test(r.error));
      const source = G.levels.find((item) => item.size === 4 && wrongGiven(item)), official = playable(source), extra = wrongGiven(official); assert(extra, '未找到非冲突错误格');
      official.givens[extra.index] = extra.value;
      official.solution = null; G.editor.load(official); r = G.editor.test(); equal(r.ok, false); assert(/无解/.test(r.error));
      G.editor.blank(4); G.editor.paint(0, 1); r = G.editor.test(); equal(r.ok, false); assert(/区域/.test(r.error));
      const full = playable(G.levels[0]); full.givens = full.solution.slice(); full.solution = null; G.editor.load(full); r = G.editor.test(); equal(r.ok, false); assert(/空格/.test(r.error));
    });
    await test('39-editor-params', '名称、难度、容错与笔记参数真实保存', async () => {
      G.editor.blank(4); G.editor.setSettings({ name: '参数谜盘', difficulty: 'hard', mistakeLimit: 5, notes: false }); const s = G.editor.state().draft.settings;
      equal(s.name, '参数谜盘'); equal(s.difficulty, 'hard'); equal(s.mistakeLimit, 5); equal(s.notes, false); throwsChinese(() => G.editor.setSettings({ mistakeLimit: 20 }), /容错/);
    });
    await test('40-editor-test-toggle', '唯一解测试进入玩法并可返回原稿', async () => {
      const source = G.levels[1], original = playable(source); original.id = source.id; original.clues = source.clues; original.nodes = source.nodes; G.editor.load(original); const r = G.editor.test(); assert(r.ok && r.unique); equal(G.state().mode, 'play');
      equal(G.state().levelId, 'custom'); equal(G.state().level.clues, null); for (let i = 0; i < 16; i++) if (!G.state().grid[i]) correctFill(i); equal(G.state().status, 'complete'); assert(!G.state().completed.includes(source.id), '编辑题误记官题完成');
      G.openEditor(); equal(G.state().mode, 'editor'); deepEqual(G.editor.state().draft.givens, original.givens);
    });
    let sharedCode = '', sharedLevel = null;
    await test('41-share-roundtrip', 'LGW1 全字段规范往返', async () => {
      sharedLevel = playable(G.levels[91], '全部字段✓'); sharedCode = G.share.encode(sharedLevel); const decoded = G.share.decode(sharedCode);
      assert(/^LGW1-numagrid-[A-Za-z0-9_-]+-[A-Za-z0-9_-]{4}$/.test(sharedCode)); equal(decoded.size, sharedLevel.size); equal(decoded.blockRows, sharedLevel.blockRows); equal(decoded.blockCols, sharedLevel.blockCols); deepEqual(decoded.regions, sharedLevel.regions); deepEqual(decoded.givens, sharedLevel.givens); deepEqual(decoded.solution, sharedLevel.solution); deepEqual(decoded.settings, sharedLevel.settings);
    });
    await test('42-share-checksum-tamper', '校验和篡改被中文拒绝', async () => {
      const tampered = sharedCode.slice(0, -1) + (sharedCode.at(-1) === 'A' ? 'B' : 'A'); throwsChinese(() => G.share.decode(tampered), /校验和/);
    });
    await test('43-share-payload-tamper', '载荷篡改即使重算外层仍被 schema 拒绝', async () => {
      const payload = payloadOf(sharedCode), at = Math.floor(payload.length / 2), changed = payload.slice(0, at) + (payload[at] === 'A' ? 'B' : 'A') + payload.slice(at + 1);
      throwsChinese(() => G.share.decode(G.share.sealPayload(changed)), /载荷|JSON|规范|schema|字段|区域|已知数/);
    });
    await test('44-share-namespace', '错误命名空间与锚定结构被拒绝', async () => {
      throwsChinese(() => G.share.decode(sharedCode.replace('LGW1-numagrid-', 'LGW1-other-')), /命名空间|结构/); throwsChinese(() => G.share.decode(`${sharedCode}-extra`), /结构/);
    });
    await test('45-share-canonical', '非规范空白 JSON 即使校验正确也拒绝', async () => {
      const payload = payloadOf(sharedCode), binary = atob(payload.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - payload.length % 4) % 4));
      const object = JSON.parse(new TextDecoder().decode(Uint8Array.from(binary, (c) => c.charCodeAt(0))));
      const noncanonical = encodeBytes(JSON.stringify(object, null, 1)); throwsChinese(() => G.share.decode(G.share.sealPayload(noncanonical)), /规范/);
    });
    await test('46-share-bounds', '超长分享码与稀疏数组有界拒绝', async () => { throwsChinese(() => G.share.decode(`LGW1-numagrid-${'A'.repeat(25000)}-AAAA`), /上限|结构/); throwsChinese(() => G.share.encode({ size: 4, regions: blockRegions(4, 2, 2), givens: Array(16) }), /空槽/); throwsChinese(() => canonicalJson(Array(2)), /稀疏/); });
    await test('47-share-solution-schema', '解答与线索不一致的载荷被拒绝', async () => {
      const object = JSON.parse(JSON.stringify({ n: 'numagrid', v: 1, ...sharedLevel }));
      const given = object.givens.findIndex(Boolean); object.solution[given] = object.solution[given] % object.size + 1;
      throwsChinese(() => G.share.decode(G.share.sealPayload(encodeBytes(canonicalJson(object)))), /不一致|无效/);
    });
    await test('48-slots', '三槽保存、覆盖、载入、重命名、删除', async () => {
      G.editor.load(playable(G.levels[0], '槽位原稿')); const workingName = G.editor.state().draft.settings.name, workingPast = G.editor.state().past;
      G.storage.saveSlot(0, '一号', false); equal(G.editor.state().draft.settings.name, workingName); equal(G.editor.state().past, workingPast);
      G.storage.saveSlot(1, '二号', false); G.storage.saveSlot(2, '三号', false); equal(G.storage.readSlots().filter(Boolean).length, 3);
      throwsChinese(() => G.storage.saveSlot(0, '重复', false), /覆盖/); G.storage.saveSlot(0, '覆盖稿', true); equal(G.storage.readSlots()[0].name, '覆盖稿');
      G.storage.renameSlot(1, '新名字'); equal(G.storage.readSlots()[1].name, '新名字'); equal(G.storage.loadSlot(1).settings.name, '新名字');
      assert(G.storage.deleteSlot(2)); equal(G.storage.readSlots()[2], null); G.storage.deleteSlot(0); G.storage.deleteSlot(1);
    });
    await test('49-slot-validation', '损坏槽位数据安全视为空', async () => { localStorage.setItem('ngw.slots', '{bad'); deepEqual(G.storage.readSlots(), [null, null, null]); });
    await test('50-modals', '分享导出导入与存档模态框开合', async () => {
      G.editor.load(playable(G.levels[0])); document.getElementById('export-button').click(); assert(!document.getElementById('modal').classList.contains('hidden')); assert(document.getElementById('share-output').value.startsWith('LGW1-numagrid-'));
      const code = document.getElementById('share-output').value; document.getElementById('modal-close').click(); assert(document.getElementById('modal').classList.contains('hidden'));
      document.getElementById('import-button').click(); document.getElementById('share-input').value = code; document.getElementById('confirm-import').click(); equal(G.editor.state().draft.settings.name, '往返测试');
      document.getElementById('slots-button').click(); assert(document.querySelectorAll('.slot-card').length === 3); document.getElementById('modal-close').click();
    });
    await test('51-picker-filters', '100 题选择器尺寸和难度筛选', async () => {
      const size = document.getElementById('size-filter'), difficulty = document.getElementById('difficulty-filter'); size.value = '4'; size.dispatchEvent(new Event('change')); equal(document.querySelectorAll('#puzzle-list [data-level]').length, 20);
      size.value = 'all'; difficulty.value = 'tutorial'; size.dispatchEvent(new Event('change')); difficulty.dispatchEvent(new Event('change')); equal(document.getElementById('filter-count').textContent, '20'); difficulty.value = 'all'; difficulty.dispatchEvent(new Event('change')); equal(document.getElementById('filter-count').textContent, '100');
    });
    await test('52-report-gameOver', '失败终帧仅一次并含整数得分', async () => {
      captured.length = 0; load(); const i = firstEmpty(); G.select(i); for (let k = 0; k < 3; k++) G.input(wrongChoice(i, k)); equal(captured.filter((f) => f.kind === 'gameOver').length, 1); assert(Number.isInteger(captured.at(-1).score));
    });
    await test('53-report-complete', '完成终帧仅一次且 progress=100', async () => {
      captured.length = 0; load(); for (let i = 0; i < 16; i++) if (!G.state().grid[i]) correctFill(i); equal(captured.filter((f) => f.kind === 'complete').length, 1); equal(captured.at(-1).progress, 100);
    });
    await test('54-bridge', 'play68 分享桥接与首页别名存在', async () => {
      for (const name of ['goHome', 'clickMore', 'dp_share', 'play68_share']) equal(typeof window[name], 'function'); const original = window.play68_share; let received = -1; window.play68_share = (score) => { received = score; };
      try { G.bridge.share(321); equal(received, 321); } finally { window.play68_share = original; } assert(G.bridge.names().includes('dp_share'));
    });
    await test('55-network-zero', 'fetch/XHR/WebSocket/beacon 外网请求为零', async () => { equal(window.__NET.external, 0); equal(window.__NET.requests.length, 0); });
    await test('56-no-auto', 'noAuto 屏蔽 rAF 逻辑且手动 upd 可推进', async () => {
      const before = G.state().frame; await nap(); await nap(); equal(G.state().frame, before); G.upd(2); equal(G.state().frame, before + 2);
    });
    await test('57-feedback', '正确填数触发 hitstop、粒子与有界震动', async () => {
      load(); correctFill(); assert(G.state().fx.hitstop > 0); assert(G.state().fx.particles > 0); assert(G.state().fx.shake <= 5); G.step(120); assert(G.state().fx.particles <= 90); assert(Number.isFinite(G.state().fx.shake));
    });
    await test('58-state-detached', '状态快照不可反向篡改内部盘面', async () => {
      load(); const s = G.state(); s.grid[0] = 99; s.editor.draft.givens[0] = 99; assert(G.state().grid[0] !== 99); assert(G.state().editor.draft.givens[0] !== 99);
    });
    await test('59-editor-cancel', 'pointercancel 回滚未提交区域笔刷', async () => {
      G.editor.blank(4); G.editor.setTool('region'); G.editor.setRegion(2); G.step(1); const before = G.editor.state().draft.regions.slice(), p = cellPoint(0);
      G.editor.pointer('down', p.x, p.y); G.editor.pointer('cancel', 0, 0); deepEqual(G.editor.state().draft.regions, before); equal(G.editor.state().painting, false);
    });
    await test('60-storage-completed', '完成题号进入 ngw.completed 并可重载', async () => {
      load(); for (let i = 0; i < 16; i++) if (!G.state().grid[i]) correctFill(i); assert(JSON.parse(localStorage.getItem('ngw.completed')).includes('ngw-001')); G.storage.reloadAll(); assert(G.state().completed.includes('ngw-001'));
    });

    for (let index = 0; index < G.levels.length; index++) {
      const level = G.levels[index];
      await test(`official-${String(index + 1).padStart(3, '0')}`, `${level.id} ${level.size}×${level.size} ${level.difficulty} 唯一解`, async () => {
        const result = solveGrid(level, { maxSolutions: 2, maxNodes: 200000 }); officialResults.push({ level, result });
        assert(result.valid, result.error); equal(result.count, 1, '解数量'); equal(result.unique, true, '唯一性'); equal(result.exhausted, true, '穷举完成'); equal(result.unknown, false, '未知状态');
        assert(result.solution && result.solution.every((v, i) => v === level.solution[i]), '求解结果与内嵌解答不同'); assert(result.nodes <= 200000, '节点超限');
      });
    }
    await test('official-all', '全部100官办题全部可解', async () => {
      equal(officialResults.length, 100); equal(officialResults.filter(({ result }) => result.valid && result.count === 1 && result.solution).length, 100);
      for (const n of [4, 6, 9]) assert(officialResults.some(({ level }) => level.size === n));
    });
    await test('official-unique-aggregate', '100/100 穷举唯一且解答匹配', async () => {
      equal(officialResults.filter(({ result, level }) => result.unique && result.exhausted && !result.unknown && result.solution.every((v, i) => v === level.solution[i])).length, 100);
      const ids = new Set(officialResults.map(({ level }) => level.id)); equal(ids.size, 100);
    });
    await test('daily-seed-pure', '每日种子纯函数稳定且严格拒绝非法 UTC 日期', async () => {
      const date = '2024-02-29', seed = seedFromDate(date), a = getVariant(date), b = getVariant(date), randomA = G.daily.prng(seed), randomB = G.daily.prng(seed);
      const sequenceStable = [0, 1, 2, 3].every(() => randomA() === randomB());
      const invalid = ['2023-02-29', '2024-02-30', '2024-04-31', '2024-1-01', '2024/01/01', ' 2024-01-01', '2024-01-01T00:00:00Z', ''];
      assert(Number.isInteger(seed) && seed >= 0 && seed <= 0xffffffff); deepEqual(a, b); deepEqual(getDailyLevel(date), getDailyLevel(date)); assert(sequenceStable);
      for (const value of invalid) { let rejected = false; try { seedFromDate(value); } catch (error) { rejected = error.code === 'DAILY_DATE'; } assert(rejected, `接受非法日期 ${value}`); }
    });
    await test('daily-double-date', '两个指定日期产生不同种子及不同实际重标谜盘', async () => {
      const a = getVariant('2026-12-04'), b = getVariant('2026-12-05');
      assert(a.seed !== b.seed); assert(JSON.stringify(a) !== JSON.stringify(b)); assert(JSON.stringify(getDailyLevel(a.date)) !== JSON.stringify(getDailyLevel(b.date)));
      assert(a.levelIndex !== b.levelIndex || a.modifier.id !== b.modifier.id);
    });
    await test('daily-start-variant', '实际每日同时重标线索与解答、区域不变、穷举唯一且提示来自当前求解器', async () => {
      const date = '2026-12-05', expected = getVariant(date), expectedDaily = getDailyLevel(date), original = G.levels[expected.levelIndex], snapshot = JSON.stringify(G.levels);
      const started = G.daily.start(date), state = G.state(), panel = document.getElementById('daily-session').textContent, map = expected.modifier.digitMap;
      deepEqual(started, expected); deepEqual(state.daily, expected); equal(state.mode, 'play'); equal(state.officialIndex, expected.levelIndex); equal(state.levelId, expected.levelId); equal(state.level.par, expected.modifier.targetPar);
      equal(state.size, original.size); equal(state.level.variant, original.variant); deepEqual(state.level.regions, original.regions);
      for (let i = 0; i < state.level.givens.length; i++) {
        equal(state.level.givens[i], original.givens[i] ? map[original.givens[i] - 1] : 0); equal(state.level.solution[i], map[original.solution[i] - 1]);
        equal(expectedDaily.givens[i], state.level.givens[i]); equal(expectedDaily.solution[i], state.level.solution[i]);
      }
      const valid = validateGrid(state.level, { connected: true, requireSolution: true }); assert(valid.ok, valid.error);
      const result = solveGrid(state.level, { maxSolutions: 2, maxNodes: 200000 }); assert(result.valid && result.unique && result.exhausted && result.count === 1 && !result.unknown); deepEqual(result.solution, state.level.solution);
      const hintIndex = state.level.givens.findIndex((given, index) => !given && original.solution[index] !== state.level.solution[index]); assert(hintIndex >= 0, '没有可区分原答案的重标空格');
      G.select(hintIndex); const beforeHint = G.state().grid.slice(), hinted = G.hint();
      assert(hinted && hinted.unique && hinted.exhausted && hinted.placed === hintIndex); deepEqual(hinted.solution, expectedDaily.solution); equal(G.state().grid[hintIndex], expectedDaily.solution[hintIndex]); assert(G.state().grid[hintIndex] !== original.solution[hintIndex]);
      const currentResult = solveGrid({ size: state.size, regions: state.level.regions, givens: beforeHint }, { maxSolutions: 2, maxNodes: 200000 }); deepEqual(hinted.solution, currentResult.solution);
      let allMapped = true;
      for (const official of G.levels) {
        const daily = getDailyLevel(date, [official]), variant = getVariant(date, [official]), digits = variant.modifier.digitMap;
        if (!validateGrid(daily, { connected: true, requireSolution: true }).ok || daily.size !== official.size || daily.variant !== official.variant || JSON.stringify(daily.regions) !== JSON.stringify(official.regions)) { allMapped = false; break; }
        for (let i = 0; i < daily.givens.length; i++) if (daily.givens[i] !== (official.givens[i] ? digits[official.givens[i] - 1] : 0) || daily.solution[i] !== digits[official.solution[i] - 1]) { allMapped = false; break; }
        if (!allMapped) break;
      }
      assert(allMapped, '100 题重标映射或区域保持失败'); equal(JSON.stringify(G.levels), snapshot, '每日生成篡改官办数据');
      assert(panel.includes(`${date} UTC`) && panel.includes(expected.seedHex) && panel.includes(expected.levelName) && panel.includes(expected.modifier.label)); equal(document.getElementById('canvas-frame').dataset.dailyTheme, expected.modifier.theme); G.showTitle();
    });
    await test('daily-calendar-streak', 'UTC 日历跨闰日连续 streak、断档与最近周计算正确', async () => {
      const dates = ['2024-02-27', '2024-02-28', '2024-02-29', '2024-03-01'];
      equal(calculateStreak(dates, '2024-03-01'), 4); equal(calculateStreak(dates, '2024-03-02'), 4); equal(calculateStreak(['2024-02-27', '2024-02-28', '2024-03-01'], '2024-03-01'), 1);
      deepEqual(recentDates('2024-03-01', 3), ['2024-02-28', '2024-02-29', '2024-03-01']); equal(addUTCDate('2023-12-31', 1), '2024-01-01'); equal(addUTCDate('2024-02-29', 1), '2024-03-01');
    });
    await test('daily-genuine-completion', '每日失误失败不打卡，真实填满写 best、日历、streak 并可重读且不污染官办纪录', async () => {
      const date = G.daily.today(), ordinaryBest = localStorage.getItem('ngw.best'), ordinaryCompleted = localStorage.getItem('ngw.completed');
      localStorage.setItem('ngw.daily', JSON.stringify({ version: 1, dates: [] })); localStorage.setItem('ngw.dailyBest', '{}'); G.daily.reload();
      const variant = G.daily.start(date); G.upd(30); const unplayedClean = G.state().correct === 0 && !G.daily.state().dates.includes(date) && !G.daily.state().best[date];
      const index = firstEmpty(); G.select(index); for (let k = 0; k < 3; k++) G.input(wrongChoice(index, k));
      const failedClean = G.state().status === 'gameOver' && !G.daily.state().dates.includes(date) && !G.daily.state().best[date];
      G.restart(); const restarted = G.state().status === 'ready' && G.state().daily?.date === date && G.state().levelId === variant.levelId;
      for (let i = 0; i < G.state().grid.length; i++) if (!G.state().grid[i]) correctFill(i);
      const completedState = G.state(), progress = G.daily.state(), storedDates = JSON.parse(localStorage.getItem('ngw.daily') || '{}').dates || [], storedBest = JSON.parse(localStorage.getItem('ngw.dailyBest') || '{}')[date];
      const scoreApplied = completedState.score === Math.round(completedState.baseScore * variant.modifier.scoreMultiplier);
      const marked = completedState.status === 'complete' && completedState.progress === 100 && JSON.stringify(progress.dates) === JSON.stringify([date]) && JSON.stringify(storedDates) === JSON.stringify([date]) && !!storedBest && storedBest.seed === variant.seed && storedBest.levelIndex === variant.levelIndex && storedBest.score === completedState.score && storedBest.time === Math.floor(completedState.elapsed);
      const ordinarySeparate = localStorage.getItem('ngw.best') === ordinaryBest && localStorage.getItem('ngw.completed') === ordinaryCompleted;
      G.daily.reload(); const reloaded = G.daily.state().best[date], calendarMarked = G.daily.calendar(date).find((day) => day.date === date)?.complete; G.showTitle();
      const cell = document.querySelector(`.daily-day[data-date="${date}"]`), streak = G.daily.state().streak, cellDone = !!cell?.classList.contains('done'), bestVisible = !!storedBest && document.getElementById('daily-best').textContent.includes(String(storedBest.score));
      assert(unplayedClean && failedClean && restarted && marked && scoreApplied && ordinarySeparate && !!reloaded && reloaded.score === storedBest.score && calendarMarked && streak === 1 && cellDone && bestVisible, JSON.stringify({ unplayedClean, failedClean, restarted, marked, scoreApplied, ordinarySeparate, reloaded, calendarMarked, streak, cellDone, bestVisible }));
    });
    await test('61-distribution', '尺寸、五档难度和两类区域分布完整', async () => {
      for (const difficulty of ['tutorial', 'easy', 'medium', 'hard', 'expert']) equal(G.levels.filter((l) => l.difficulty === difficulty).length, 20);
      equal(G.levels.filter((l) => l.variant === 'jigsaw').length, 50); equal(G.levels.filter((l) => l.variant === 'block').length, 50);
    });
    await test('62-late-errors', '完整百题测试后仍无启动或控制台陷阱错误', async () => { equal(G.err.length, 0); equal(window.__BOOTERR.length, 0); });
    await test('final-title', '恢复原始存储、上报目标、标题与标题画面', async () => {
      localStorage.clear(); for (const [key, value] of Object.entries(originalStorage)) localStorage.setItem(key, value);
      G.storage.reloadAll(); G.setReportTarget(null); G.showTitle(); document.title = originalTitle; restored = true;
      const current = {}; for (let i = 0; i < localStorage.length; i++) { const key = localStorage.key(i); current[key] = localStorage.getItem(key); }
      deepEqual(current, originalStorage, 'localStorage 未精确恢复'); equal(document.title, originalTitle); equal(G.state().mode, 'title'); assert(!document.getElementById('title-screen').classList.contains('hidden'));
    });
  } finally {
    if (!restored) {
      localStorage.clear(); for (const [key, value] of Object.entries(originalStorage)) localStorage.setItem(key, value);
      G.storage.reloadAll(); G.setReportTarget(null); G.showTitle(); document.title = originalTitle;
    }
    report.textContent = `${T.fail ? 'FAIL' : 'PASS'} 数澜谜盘：${T.pass}/${T.total} 通过，${T.fail} 失败\n` + report.textContent;
    T.done = true;
  }
}
