// In-page deterministic verification. The first executable statement disables real auto updates.
import {
  WIDTH, HEIGHT, GolfEngine, createEmptyLevel, cloneLevel, terrainAt,
  sampleHole, replayShots, calculateScore, relativeToPar, formatRelative
} from './physics.js';
import { OFFICIAL_LEVELS } from './levels.js';
import { encodeLevel, decodeLevel, checksum, bytesToBase64Url, base64UrlToBytes } from './share.js';
import { seedFromDate, getVariant, calculateStreak, recentDates, addUTCDate } from './daily.js';

const nap = () => new Promise(resolve => {
  const channel = new MessageChannel();
  channel.port1.onmessage = () => { channel.port1.close(); channel.port2.close(); resolve(); };
  channel.port2.postMessage(0);
});
const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export async function runAutotest(G) {
  G.setNoAuto(true);
  const originalStorage = [];
  for (let index = 0; index < localStorage.length; index++) { const key = localStorage.key(index); originalStorage.push([key, localStorage.getItem(key)]); }
  const originalKeys = new Set(originalStorage.map(([key]) => key));
  G.audio.setMuted(true);
  const reportElement = document.getElementById('test-report'); reportElement.classList.remove('hidden');
  window.__TEST = { pass: 0, fail: 0, total: 0, results: [], done: false };
  const updateReport = () => {
    const test = window.__TEST;
    reportElement.textContent = `迷你高尔夫工坊自测 ${test.pass}/${test.total} 通过 · ${test.fail} 失败${test.done ? ' · 完成' : ''}\n` + test.results.map(result => `${result.ok ? 'PASS' : 'FAIL'} ${result.id} ${result.name}${result.detail ? ` — ${result.detail}` : ''}`).join('\n');
    reportElement.scrollTop = reportElement.scrollHeight;
  };
  function check(id, name, condition) {
    let ok = false, detail = '';
    try {
      const value = typeof condition === 'function' ? condition() : condition;
      ok = value === true; if (!ok && value !== false && value !== undefined) detail = String(value);
    } catch (error) { ok = false; detail = String(error && error.message || error); }
    const result = { id, ok, name }; if (detail) result.detail = detail;
    window.__TEST.results.push(result); window.__TEST.total++; window.__TEST[ok ? 'pass' : 'fail']++; updateReport(); return ok;
  }
  function restoreStorage() {
    localStorage.clear(); for (const [key, value] of originalStorage) localStorage.setItem(key, value);
    G.storage.reloadAll();
  }
  const blank = () => { const level = createEmptyLevel('自测球道'); level.id = 'autotest'; return level; };
  const allTerrain = (level, code) => { level.terrain = level.terrain.map(() => code.repeat(30)); return level; };
  let finalCleanupDone = false;
  try {
    // Mandatory first eight, in the required order.
    check('01-boot', '启动零报错', () => Array.isArray(G.err) && G.err === window.__BOOTERR && G.err.length === 0);
    G.load(0); G.upd(120);
    check('02-finite', '推进 120 帧后球位置、速度、杆数与分数均有限', () => {
      const state = G.state(); return ['x', 'y', 'vx', 'vy'].every(key => Number.isFinite(state.ball[key])) && Number.isFinite(state.score) && state.frame === 120;
    });
    check('03-core-math', '核心物理数学：击球冲量、方向、静止锁定与固定帧', () => {
      const engine = new GolfEngine(blank()), expected = 720 * (0.12 + 0.88 * 0.5);
      const first = engine.shoot(0, 0.5), locked = !engine.shoot(0, 1) && engine.strokes === 1;
      const impulse = Math.abs(engine.ball.vx - expected) < 1e-8 && Math.abs(engine.ball.vy) < 1e-8;
      const frame = engine.frame; engine.step(); return first && locked && impulse && engine.frame === frame + 1 && engine.ball.vx < expected;
    });
    check('04-economy', '计分与相对标准杆：多杆和罚杆降低分数', () => {
      const level = blank(); const onPar = calculateScore(level, 2, 0, 0), over = calculateScore(level, 3, 0, 0), penalty = calculateScore(level, 3, 1, 0);
      return onPar === 5000 && over < onPar && penalty < over && relativeToPar(2, 2) === 0 && formatRelative(-1) === '-1' && formatRelative(2) === '+2';
    });
    check('05-failure', '失败路径：真实击球静止后达到最大杆数', () => {
      const level = blank(); level.par = 1; level.maxStrokes = 1;
      const engine = new GolfEngine(level), result = engine.simulateShot(90, 0.18);
      return result.outcome === 'failed' && engine.status === 'failed' && engine.strokes === 1 && /最大杆数|上限/.test(engine.failureReason);
    });
    check('06-win', '胜利路径：官方参考击球实际低速进入球洞', () => {
      const replay = replayShots(OFFICIAL_LEVELS[0], OFFICIAL_LEVELS[0].ref);
      return replay.ok && replay.engine.status === 'complete' && replay.engine.lastOutcome === 'cup' && replay.frames > 0;
    });
    check('07-report-sequence', '上报帧序 ready → progress → gameOver', () => {
      const level = blank(); level.par = 1; level.maxStrokes = 1;
      const frames = []; G.setReportTarget(frame => frames.push(frame)); G.load(level); G.shoot(90, 0.18); G.upd(1200); G.setReportTarget(null);
      const kinds = frames.map(frame => frame.kind);
      return equal(kinds, ['ready', 'progress', 'gameOver']) && Number.isInteger(frames[1].score) && Number.isInteger(frames[2].progress) && G.state().status === 'failed';
    });
    check('08-best-storage', 'best 纪录写入、重读并恢复原值', () => {
      const raw = localStorage.getItem('pfw.best');
      G.storage.setBest('autotest', 123456); const loaded = G.storage.loadBest();
      const wrote = loaded.autotest === 123456 && G.storage.getBest('autotest') === 123456;
      if (raw === null) localStorage.removeItem('pfw.best'); else localStorage.setItem('pfw.best', raw);
      const restored = G.storage.loadBest(), old = raw ? (JSON.parse(raw).autotest || 0) : 0;
      return wrote && G.storage.getBest('autotest') === old && (restored.autotest || 0) === old;
    });

    check('09-input-simulation', '输入模拟生效：G.press 改变角度、力度并实际击球', () => {
      G.load(0); const angle = G.state().aim.angle, power = G.state().aim.power;
      G.press('ArrowRight'); G.upd(3); const turned = G.state().aim.angle > angle;
      G.press('ArrowUp'); G.upd(3); const stronger = G.state().aim.power > power;
      G.press('Space'); G.upd(1); return turned && stronger && G.state().strokes === 1 && G.state().status === 'moving';
    });
    const shareLevel = cloneLevel(OFFICIAL_LEVELS[8]), shareCode = encodeLevel(shareLevel);
    check('10-share-roundtrip', '分享码含地形、区域、参考击球的完整精确往返', () => equal(decodeLevel(shareCode), shareLevel));
    check('11-share-payload-tamper', '拒绝载荷篡改', () => {
      const match = /^(LGW1-puttforge-)([A-Za-z0-9_-]+)-([A-Za-z0-9_-]{4})$/.exec(shareCode), payload = match[2], index = Math.min(20, payload.length - 1);
      const changed = payload.slice(0, index) + (payload[index] === 'A' ? 'B' : 'A') + payload.slice(index + 1);
      try { decodeLevel(match[1] + changed + '-' + match[3]); return false; } catch (error) { return error.code === 'CHECKSUM' && /校验和|篡改/.test(error.message); }
    });
    check('12-share-checksum-tamper', '拒绝校验和篡改', () => {
      const code = shareCode.slice(0, -1) + (shareCode.endsWith('A') ? 'B' : 'A');
      try { decodeLevel(code); return false; } catch (error) { return error.code === 'CHECKSUM'; }
    });
    check('13-share-namespace-tamper', '拒绝命名空间篡改并给出中文错误', () => {
      try { decodeLevel(shareCode.replace('LGW1-puttforge-', 'LGW1-other-')); return false; }
      catch (error) { return error.code === 'NAMESPACE' && /命名空间错误/.test(error.message); }
    });
    check('13b-share-canonical', '拒绝带空白但校验正确的非规范 JSON', () => {
      const match = /^(LGW1-puttforge-)([A-Za-z0-9_-]+)-([A-Za-z0-9_-]{4})$/.exec(shareCode);
      const text = new TextDecoder().decode(base64UrlToBytes(match[2])), spaced = `{ ${text.slice(1, -1)} }`;
      const payload = bytesToBase64Url(new TextEncoder().encode(spaced));
      try { decodeLevel(`${match[1]}${payload}-${checksum(payload)}`); return false; } catch (error) { return error.code === 'CANONICAL'; }
    });

    // Every official hole uses the public sampler and then a second fresh actual shot replay.
    const officialResults = [];
    for (let index = 0; index < OFFICIAL_LEVELS.length; index++) {
      const level = OFFICIAL_LEVELS[index], sampled = sampleHole(level, { maxNodes: 1, maxShots: level.maxStrokes });
      const replay = sampled.ok ? replayShots(level, sampled.shots) : sampled.replay;
      officialResults.push({ sampled, replay });
      check(`official-${String(index + 1).padStart(2, '0')}`, `官方 ${index + 1}「${level.name}」采样击球列表真实重放进洞`, () => sampled.ok && sampled.source === 'reference' && sampled.shots.length > 0 && replay?.ok && replay.engine.status === 'complete' && replay.shots.length === sampled.shots.length);
      if (index % 4 === 3) await nap();
    }
    check('official-all', '全部24官办洞全部可解', () => OFFICIAL_LEVELS.length === 24 && officialResults.length === 24 && officialResults.every(result => result.sampled.ok && result.replay.ok) && OFFICIAL_LEVELS.every((level, index) => level.id === `official-${String(index + 1).padStart(2, '0')}` && Array.isArray(level.ref)));

    check('daily-seed-pure', '每日种子纯函数稳定且严格拒绝非法 UTC 日期', () => {
      const date = '2024-02-29', seed = seedFromDate(date), a = getVariant(date), b = getVariant(date);
      const randomA = G.daily.prng(seed), randomB = G.daily.prng(seed), sequenceStable = [0, 1, 2, 3].every(() => randomA() === randomB());
      const invalid = ['2023-02-29', '2024-02-30', '2024-1-01', '2024/01/01', ' 2024-01-01', '2024-01-01T00:00:00Z', ''];
      return Number.isInteger(seed) && seed >= 0 && seed <= 0xffffffff && equal(a, b) && sequenceStable && invalid.every(value => {
        try { seedFromDate(value); return false; } catch (error) { return error.code === 'DAILY_DATE'; }
      });
    });
    check('daily-double-date', '两个指定日期产生不同种子及不同洞号或实际修正', () => {
      const a = getVariant('2026-12-04'), b = getVariant('2026-12-05');
      return a.seed !== b.seed && !equal(a, b) && (a.levelIndex !== b.levelIndex || a.modifier.id !== b.modifier.id);
    });
    check('daily-start-variant', '实际每日开始载入所选 24 洞变体、目标 Par、天气和 UTC 信息', () => {
      const date = '2031-05-17', expected = getVariant(date), started = G.daily.start(date), state = G.state(), panel = document.getElementById('daily-session').textContent;
      const physicsUnchanged = equal(state.level.physics, OFFICIAL_LEVELS[expected.levelIndex].physics) && equal(state.level.terrain, OFFICIAL_LEVELS[expected.levelIndex].terrain);
      const visible = panel.includes(`${expected.date} UTC`) && panel.includes(expected.seedHex) && panel.includes(expected.levelName) && panel.includes(expected.modifier.label) && panel.includes(`Par ${expected.modifier.targetPar}`);
      const loaded = state.mode === 'play' && state.currentOfficial === expected.levelIndex && state.level.id === expected.levelId && equal(started, expected) && equal(state.daily, expected);
      const themed = document.getElementById('stage-wrap').dataset.dailyTheme === expected.modifier.theme; G.showTitle();
      return loaded && physicsUnchanged && visible && themed;
    });
    check('daily-calendar-streak', 'UTC 日历跨闰日连续 streak 与最近周计算正确', () => {
      const dates = ['2024-02-27', '2024-02-28', '2024-02-29', '2024-03-01'];
      return calculateStreak(dates, '2024-03-01') === 4 && calculateStreak(dates, '2024-03-02') === 4 && calculateStreak(['2024-02-27', '2024-02-28', '2024-03-01'], '2024-03-01') === 1 && equal(recentDates('2024-03-01', 3), ['2024-02-28', '2024-02-29', '2024-03-01']) && addUTCDate('2023-12-31', 1) === '2024-01-01' && addUTCDate('2024-02-29', 1) === '2024-03-01';
    });
    check('daily-genuine-completion', '每日失败不打卡，真实参考击球进洞写 best、日历、streak 并可重读', () => {
      const date = G.daily.today(); localStorage.setItem('pfw.daily', JSON.stringify({ version: 1, dates: [] })); localStorage.setItem('pfw.dailyBest', '{}'); G.daily.reload();
      const variant = G.daily.start(date), max = G.state().level.maxStrokes;
      for (let shot = 0; shot < max && G.state().status !== 'failed' && G.state().status !== 'complete'; shot++) { G.shoot(90, 0.18); G.upd(1400); }
      const failedClean = G.state().status === 'failed' && !G.daily.state().dates.includes(date) && !G.daily.state().best[date];
      G.restart(); G.startReplay(); G.upd(14000);
      const completedState = G.state(), progress = G.daily.state();
      const storedDates = JSON.parse(localStorage.getItem('pfw.daily') || '{}').dates || [], storedBest = JSON.parse(localStorage.getItem('pfw.dailyBest') || '{}')[date];
      const scoreApplied = completedState.score === Math.round(completedState.baseScore * variant.modifier.scoreMultiplier);
      const marked = completedState.status === 'complete' && equal(progress.dates, [date]) && equal(storedDates, [date]) && !!storedBest && storedBest.seed === variant.seed && storedBest.levelIndex === variant.levelIndex && storedBest.score === completedState.score;
      G.daily.reload(); const calendarMarked = G.daily.calendar(date).find(day => day.date === date)?.complete; G.showTitle();
      const cell = document.querySelector(`.daily-day[data-date="${date}"]`), streak = G.daily.state().streak, cellDone = !!cell?.classList.contains('done');
      const bestVisible = !!storedBest && document.getElementById('daily-best').textContent.includes(String(storedBest.score));
      const passed = failedClean && marked && scoreApplied && calendarMarked && streak === 1 && cellDone && bestVisible;
      return passed || JSON.stringify({ date, variant, failedClean, marked, scoreApplied, calendarMarked, streak, cellDone, bestVisible, completedState, progress, storedDates, storedBest });
    });

    check('terrain-friction', '地形摩擦：冰面 > 球道 > 长草 > 沙地保速顺序', () => {
      function speed(code) { const engine = new GolfEngine(allTerrain(blank(), code)); engine.shoot(0, 0.4); engine.drainEvents(); for (let index = 0; index < 10; index++) engine.step(); return Math.hypot(engine.ball.vx, engine.ball.vy); }
      const fairway = speed('f'), rough = speed('r'), sand = speed('s'), ice = speed('i');
      return ice > fairway && fairway > rough && rough > sand;
    });
    check('slope-acceleration', '方向坡区对生产小球施加对应加速度', () => {
      const plain = new GolfEngine(blank()), level = blank(); level.items.push({ type: 'slope', x: 64, y: 256, w: 160, h: 64, angle: 0, strength: 120 });
      const sloped = new GolfEngine(level); plain.shoot(0, 0.2); sloped.shoot(0, 0.2); plain.drainEvents(); sloped.drainEvents();
      for (let index = 0; index < 10; index++) { plain.step(); sloped.step(); } return sloped.ball.vx > plain.ball.vx + 5 && sloped.ball.x > plain.ball.x;
    });
    check('wind-acceleration', '方向风区产生横向加速度而非直接改位置', () => {
      const level = blank(); level.items.push({ type: 'wind', x: 64, y: 256, w: 160, h: 64, angle: 90, strength: 100 });
      const engine = new GolfEngine(level); engine.shoot(0, 0.2); engine.drainEvents(); for (let index = 0; index < 10; index++) engine.step();
      return engine.ball.vy > 5 && engine.ball.y > 288 && engine.ball.x > 96;
    });
    check('wall-collision', '石墙碰撞改变速度方向且球不穿墙', () => {
      const level = blank(); level.items.push({ type: 'wall', x: 320, y: 256, w: 32, h: 64 });
      const engine = new GolfEngine(level); engine.shoot(0, 0.5); engine.drainEvents(); let hit = false, reflected = false;
      for (let index = 0; index < 100 && !hit; index++) { const events = engine.step(); hit = events.some(event => event.type === 'wall'); if (hit) reflected = engine.ball.vx < 0 && engine.ball.x + 7 <= 320.01; }
      return hit && reflected;
    });
    check('bumper-collision', '弹垫真实碰撞并反向加速', () => {
      const level = blank(); level.items.push({ type: 'bumper', x: 320, y: 288, r: 22 });
      const engine = new GolfEngine(level); engine.shoot(0, 0.5); engine.drainEvents(); let hit = false, reflected = false;
      for (let index = 0; index < 100 && !hit; index++) { const events = engine.step(); hit = events.some(event => event.type === 'bumper'); if (hit) reflected = engine.ball.vx < 0; }
      return hit && reflected;
    });
    check('hazard-reset', '水域实际触发罚杆并回到上一静止落点', () => {
      const level = blank(); const source = level.terrain[9]; level.terrain[9] = source.slice(0, 6) + 'w' + source.slice(7);
      const engine = new GolfEngine(level), result = engine.simulateShot(0, 0.4);
      return result.outcome === 'hazard' && engine.penalties === 1 && engine.strokes === 2 && engine.ball.x === 96 && engine.ball.y === 288 && engine.status === 'ready';
    });
    check('cup-speed-gate', '高速掠过球洞不算，低速物理进入才完成', () => {
      const fast = new GolfEngine(blank()); fast.ball = { x: fast.cup.x - 8, y: fast.cup.y, vx: 180, vy: 0 }; fast.status = 'moving'; fast.strokes = 1; fast.step();
      const fastRejected = fast.status === 'moving';
      const slow = new GolfEngine(blank()); slow.ball = { x: slow.cup.x - 8, y: slow.cup.y, vx: 50, vy: 0 }; slow.status = 'moving'; slow.strokes = 1; slow.step();
      return fastRejected && slow.status === 'complete' && slow.lastOutcome === 'cup' && slow.strokes === 1;
    });
    check('shot-only-at-rest', '滚动中拒绝再次击球，静止后才接受下一杆', () => {
      const engine = new GolfEngine(blank()); const first = engine.shoot(0, 0.3), second = engine.shoot(0, 0.3);
      for (let index = 0; index < 1000 && engine.status === 'moving'; index++) engine.step();
      return first && !second && engine.strokes === 1 && engine.status === 'ready';
    });
    check('shot-power-quantization', '任意力度先量化再驱动物理，记录可精确重放且终局帧冻结', () => {
      const level = blank(), engine = new GolfEngine(level), result = engine.simulateShot(0, 0.6184);
      const recorded = engine.shotHistory[0][1] === 0.618, replayed = replayShots(level, engine.shotHistory).ok;
      const frame = engine.frame, movingFrames = engine.movingFrames; for (let index = 0; index < 100; index++) engine.step();
      return result.outcome === 'cup' && recorded && replayed && engine.frame === frame && engine.movingFrames === movingFrames;
    });

    G.openEditor(blank());
    check('editor-place-delete', '编辑器放置并删除墙、弹垫和方向区域', () => {
      const initial = G.editor.level.items.length;
      const wall = G.editor.placeItem('wall', 320, 240), bumper = G.editor.placeItem('bumper', 420, 240), zone = G.editor.placeItem('slope', 540, 240);
      const placed = G.editor.level.items.length === initial + 3;
      const deleted = G.editor.deleteAt(420, 240) && G.editor.level.items.length === initial + 2;
      return wall && bumper && zone && placed && deleted;
    });
    check('editor-tee-cup-drag', '发球台与球洞可选择拖动，撤销重做恢复坐标', () => {
      G.openEditor(blank()); const teeIndex = G.editor.level.items.findIndex(item => item.type === 'tee');
      const moved = G.editor.moveItem(teeIndex, 128, 304), after = G.editor.level.items[teeIndex].x === 128;
      const undone = G.editor.undo() && G.editor.level.items.find(item => item.type === 'tee').x === 96;
      const redone = G.editor.redo() && G.editor.level.items.find(item => item.type === 'tee').x === 128; return moved && after && undone && redone;
    });
    check('editor-zone-rules-params', '区域角度/强度、杆数与全局物理参数有界修改', () => {
      G.openEditor(blank()); G.editor.placeItem('wind', 400, 240); G.editor.updateSelected({ angle: 135, strength: 90, w: 160, h: 96 });
      G.editor.setRules({ par: 3, maxStrokes: 7 }); G.editor.setPhysics({ frictionScale: 1.2, maxShot: 760, cupSpeed: 85 });
      const level = G.editor.level, zone = level.items.find(item => item.type === 'wind');
      return zone.angle === 135 && zone.strength === 90 && zone.w === 160 && level.par === 3 && level.maxStrokes === 7 && level.physics.frictionScale === 1.2 && level.physics.maxShot === 760 && level.physics.cupSpeed === 85;
    });
    check('editor-schema-bound', '数据结构拒绝越界构件、未知字段与中文错误', () => {
      const bad = blank(); bad.items.push({ type: 'bumper', x: 9999, y: 200, r: 20 });
      try { G.share.encode(bad); return false; } catch (error) { return /坐标|范围/.test(error.message); }
    });
    check('custom-sampler', '无 ref 自定义球道有界采样返回真实可重放击球列表', () => {
      const level = blank(), result = sampleHole(level, { maxNodes: 900, maxShots: 4, useReference: false });
      return result.ok && result.source === 'search' && result.shots.length > 0 && replayShots(level, result.shots).ok;
    });
    check('custom-search-cap', '搜索达上限明确声明不证明不可解', () => {
      const level = blank(); level.items.push({ type: 'wall', x: 448, y: 0, w: 32, h: HEIGHT });
      const result = sampleHole(level, { maxNodes: 40, maxShots: 3, useReference: false }); return !result.ok && result.capped && /不代表关卡不可解/.test(result.reason);
    });
    check('editor-noop-redo', '空删除笔画不会清空重做栈', () => {
      G.openEditor(blank()); const source = G.editor.level.terrain[5]; G.editor.level.terrain[5] = source.slice(0, 20) + 'r' + source.slice(21);
      G.editor.placeItem('bumper', 300, 200); G.editor.undo(); const before = G.editor.redoStack.length, canvas = document.getElementById('game'), rect = canvas.getBoundingClientRect();
      const point = { clientX: rect.left + 20.5 * rect.width / 30, clientY: rect.top + 5.5 * rect.height / 18 };
      G.editor.setTool('erase'); canvas.dispatchEvent(new PointerEvent('pointerdown', { ...point, bubbles: true, pointerId: 91, button: 0, buttons: 1 })); window.dispatchEvent(new PointerEvent('pointerup', { ...point, bubbles: true, pointerId: 91, button: 0, buttons: 0 }));
      return before === 1 && G.editor.redoStack.length === before && G.editor.stroke === null && G.editor.redo();
    });
    check('editor-outside-release', '地形刷在画布外释放后结束，不会残留绘制', () => {
      G.openEditor(blank()); const canvas = document.getElementById('game'), rect = canvas.getBoundingClientRect();
      const point = (x, y) => ({ clientX: rect.left + (x + 0.5) * rect.width / 30, clientY: rect.top + (y + 0.5) * rect.height / 18 });
      G.editor.setTool('s'); canvas.dispatchEvent(new PointerEvent('pointerdown', { ...point(20, 5), bubbles: true, pointerId: 92, button: 0, buttons: 1 })); window.dispatchEvent(new PointerEvent('pointerup', { ...point(20, 5), bubbles: true, pointerId: 92, button: 0, buttons: 0 })); canvas.dispatchEvent(new PointerEvent('pointermove', { ...point(21, 5), bubbles: true, pointerId: 92, button: 0, buttons: 0 }));
      return G.editor.stroke === null && G.editor.level.terrain[5][20] === 's' && G.editor.level.terrain[5][21] === 'f';
    });

    G.openEditor(blank());
    check('slot-three-save-load', '三个槽位均可保存并严格重读', () => {
      for (let index = 0; index < 3; index++) { const level = blank(); level.name = `槽位球道${index + 1}`; G.storage.saveSlot(index, level); }
      return G.storage.readSlots().every((slot, index) => slot?.level.name === `槽位球道${index + 1}`);
    });
    check('slot-overwrite-rename', '槽位覆盖与重命名同步球道名称', () => {
      const replacement = blank(); replacement.name = '覆盖球道'; G.storage.saveSlot(0, replacement); G.storage.renameSlot(0, '改名球道');
      const slot = G.storage.readSlots()[0]; return slot.name === '改名球道' && slot.level.name === '改名球道';
    });
    check('slot-delete', '三个槽位均可删除', () => { for (let index = 0; index < 3; index++) G.storage.deleteSlot(index); return G.storage.readSlots().every(slot => slot === null); });
    check('pause-freeze', '暂停停止逻辑推进，继续后恢复', () => {
      G.load(0); G.press('Space'); G.upd(1); G.togglePause(true); const frame = G.state().frame; G.upd(20); const frozen = G.state().frame === frame; G.togglePause(false); G.upd(2); return frozen && G.state().frame === frame + 2;
    });
    check('audio-state', '音频默认静音、模式切换且测试不创建上下文', () => {
      const initially = G.audio.state().muted; G.audio.setMode('play'); const play = G.audio.state().mode === 'play'; G.audio.setMode('editor'); return initially && play && G.audio.state().mode === 'editor' && !G.audio.state().created && G.audio.state().noAuto;
    });
    check('touch-binding', '真实触屏按钮指针事件调整瞄准并击球', () => {
      G.load(0); const angle = G.state().aim.angle, right = document.querySelector('[data-key="right"]');
      right.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 77, pointerType: 'touch' })); G.upd(4); right.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 77, pointerType: 'touch' }));
      const turned = G.state().aim.angle > angle, shot = document.querySelector('[data-key="shoot"]');
      shot.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 78, pointerType: 'touch' })); G.upd(1); shot.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 78, pointerType: 'touch' }));
      return G.touchBound && turned && G.state().strokes === 1;
    });
    check('restart-reset', '重开重置杆数、帧数、罚杆与发球位置', () => {
      G.load(0); G.press('Space'); G.upd(20); G.restart(); const state = G.state(); return state.frame === 0 && state.strokes === 0 && state.penalties === 0 && state.ball.x === 96 && state.ball.y === 288 && state.status === 'ready';
    });
    check('editor-test-toggle', '工坊测试与返回编辑器切换', () => { G.openEditor(blank()); const tested = G.test() && G.state().mode === 'play' && G.state().testing; G.openEditor(); return tested && G.state().mode === 'editor'; });
    check('report-complete-sequence', '通关上报 ready → progress → complete', () => {
      const frames = []; G.setReportTarget(frame => frames.push(frame)); G.load(0); G.startReplay(); G.upd(12000); G.setReportTarget(null);
      const kinds = frames.map(frame => frame.kind); return equal(kinds, ['ready', 'progress', 'complete']) && frames[2].progress === 100 && G.state().status === 'complete';
    });
    check('storage-prefix', '测试新增本地键全部使用 pfw 唯一前缀', () => {
      for (let index = 0; index < localStorage.length; index++) { const key = localStorage.key(index); if (!originalKeys.has(key) && !key.startsWith('pfw.')) return false; } return true;
    });
    check('bridge-aliases', '本地平台桥接 home/share 别名存在', () => {
      const names = G.bridge.names(); return names.clickMore === 'function' && names.dp_share === 'function' && names.play68_share === 'function';
    });
    check('network-zero', '__NET 审计外网请求为零', () => window.__NET.external === 0 && window.__NET.requests.every(request => !request.external));
    check('no-late-boot-errors', '全部交互后仍无启动或未捕获错误', () => G.err.length === 0);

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
