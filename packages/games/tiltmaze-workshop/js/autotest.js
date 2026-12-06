// In-page deterministic verification. The first executable statement disables real auto updates.
import { MazeEngine, createEmptyLevel, cloneLevel, replayPath, findPath, calculateScore, moverPose, plannerKey, validateLevel, PORTAL_COOLDOWN, BALL_RADIUS } from './physics.js';
import { OFFICIAL_LEVELS } from './levels.js';
import { encodeLevel, decodeLevel, checksum, bytesToBase64Url, base64UrlToBytes } from './share.js';
import { seedFromDate, getVariant, calculateStreak, recentDates, addUTCDate } from './daily.js';
const nap = () => new Promise(resolve => { const channel = new MessageChannel(); channel.port1.onmessage = () => { channel.port1.close(); channel.port2.close(); resolve(); }; channel.port2.postMessage(0); });
const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function tile(level, x, y, code) { const row = level.grid[y]; level.grid[y] = row.slice(0, x) + code + row.slice(x + 1); }
function hazardLevel() { const level = createEmptyLevel('自测危险区'); level.id = 'autotest-hazard'; tile(level, 3, 9, 'h'); return level; }
function blank() { const level = createEmptyLevel('自测蓝图'); level.id = 'autotest'; return level; }

export async function runAutotest(G) {
  G.setNoAuto(true);
  const originalStorage = []; for (let i = 0; i < localStorage.length; i++) { const key = localStorage.key(i); originalStorage.push([key, localStorage.getItem(key)]); }
  const originalKeys = new Set(originalStorage.map(([key]) => key)); G.audio.setMuted(true);
  const reportEl = document.getElementById('test-report'); reportEl.classList.remove('hidden');
  window.__TEST = { pass: 0, fail: 0, total: 0, results: [], done: false };
  const updateReport = () => { const t = window.__TEST; reportEl.textContent = `重力迷宫工坊自测 ${t.pass}/${t.total} 通过 · ${t.fail} 失败${t.done ? ' · 完成' : ''}\n` + t.results.map(r => `${r.ok ? 'PASS' : 'FAIL'} ${r.id} ${r.name}${r.detail ? ` — ${r.detail}` : ''}`).join('\n'); reportEl.scrollTop = reportEl.scrollHeight; };
  function check(id, name, condition) {
    let ok = false, detail = '';
    try { const value = typeof condition === 'function' ? condition() : condition; ok = value === true; if (!ok && value !== false && value !== undefined) detail = String(value); }
    catch (error) { ok = false; detail = String(error && error.message || error); }
    const result = { id, ok, name }; if (detail) result.detail = detail; window.__TEST.results.push(result); window.__TEST.total++; window.__TEST[ok ? 'pass' : 'fail']++; updateReport(); return ok;
  }
  function restoreStorage() { localStorage.clear(); for (const [key, value] of originalStorage) localStorage.setItem(key, value); G.storage.reloadAll(); }
  let finalCleanupDone = false;
  try {
    // Mandatory first eight, in order. Victory uses an actual embedded physics path, never forceWin.
    check('01-boot', '启动零报错', () => Array.isArray(G.err) && G.err === window.__BOOTERR && G.err.length === 0);
    G.load(0); G.upd(60);
    check('02-finite', '推进 60 帧后球、时间、分数和移动平台数值有限', () => {
      const s = G.state(); return ['x', 'y', 'vx', 'vy'].every(key => Number.isFinite(s.ball[key])) && Number.isFinite(s.time) && Number.isFinite(s.score) && s.frame === 60 && s.movers.every(m => Number.isFinite(m.x) && Number.isFinite(m.y));
    });
    check('03-core-math', '核心数学：有界倾斜加速度、动量累积、对角归一与中立摩擦', () => {
      const level = blank(), w = new MazeEngine(level); w.step(1); const v1 = w.ball.vx, a = w.acceleration.x;
      w.step(1); const momentum = w.ball.vx > v1; const speedBefore = Math.hypot(w.ball.vx, w.ball.vy); w.step(0);
      const friction = Math.hypot(w.ball.vx, w.ball.vy) < speedBefore; const d = new MazeEngine(level); d.step(2);
      return a === level.physics.tilt && v1 > 0 && momentum && friction && Math.abs(Math.hypot(d.acceleration.x, d.acceleration.y) - level.physics.tilt) < 1e-8;
    });
    check('04-economy', '计分系统：时间、Par 与倾斜次数真实影响分数', () => {
      const level = blank(), base = calculateScore(level, 300, 10, 18); return calculateScore(level, 600, 10, 18) < base && calculateScore(level, 300, 30, 18) < base && calculateScore(level, 300, 10, 30) > base && base > 0;
    });
    check('05-failure', '失败路径：真实倾斜滚入危险区触发 gameOver 状态', () => { G.load(hazardLevel()); G.press('ArrowRight'); G.upd(180); return G.state().status === 'failed' && /危险/.test(G.state().failureReason); });
    check('06-win', '胜利路径：官方参考宏倾斜实际物理捕获终点', () => {
      G.load(0); G.startReplay(); const frames = OFFICIAL_LEVELS[0].ref.reduce((sum, run) => sum + run[1], 0); G.upd(frames + 60);
      return G.state().status === 'complete' && G.state().eventCounts.complete === 1 && G.state().ball.x > 800;
    });
    check('07-report-sequence', '上报帧序 ready → progress → gameOver', () => {
      const frames = []; G.setReportTarget(frame => frames.push(frame)); G.load(hazardLevel()); G.press('ArrowRight'); G.upd(180); G.setReportTarget(null);
      return equal(frames.map(frame => frame.kind), ['ready', 'progress', 'gameOver']) && Number.isInteger(frames[1].score) && Number.isInteger(frames[2].progress);
    });
    check('08-best-storage', 'best 纪录写入、重读并恢复原值', () => {
      const raw = localStorage.getItem('tmw.best'); G.storage.setBest('autotest', 123456, 300, 12); const loaded = G.storage.loadBest();
      const wrote = loaded.autotest?.score === 123456 && G.storage.getBest('autotest') === 123456;
      if (raw === null) localStorage.removeItem('tmw.best'); else localStorage.setItem('tmw.best', raw); const restored = G.storage.loadBest();
      let old = 0; try { const value = JSON.parse(raw || '{}').autotest; old = typeof value === 'number' ? value : value?.score || 0; } catch { old = 0; }
      return wrote && G.storage.getBest('autotest') === old && (restored.autotest?.score || 0) === old;
    });
    check('09-input-simulation', '输入模拟生效：G.press 改变加速度并推动球位置', () => {
      G.load(0); G.upd(2); const x = G.state().ball.x; G.press('ArrowRight'); G.upd(1); const acceleration = G.state().acceleration.x; G.upd(9); const after = G.state().ball.x; G.clearInputs();
      return acceleration > 0 && after > x + 2;
    });
    const shareLevel = cloneLevel(OFFICIAL_LEVELS[19]), shareCode = encodeLevel(shareLevel);
    check('10-share-roundtrip', '分享码完整往返，20 关全部字段与参考 RLE 精确一致', () => equal(decodeLevel(shareCode), shareLevel));
    check('11-share-payload-tamper', '拒绝载荷篡改', () => {
      const match = /^(LGW1-tiltmaze-)([A-Za-z0-9_-]+)-([A-Za-z0-9_-]{4})$/.exec(shareCode), payload = match[2], i = Math.min(20, payload.length - 1), changed = payload.slice(0, i) + (payload[i] === 'A' ? 'B' : 'A') + payload.slice(i + 1);
      try { decodeLevel(match[1] + changed + '-' + match[3]); return false; } catch (error) { return error.code === 'CHECKSUM' && /校验和|篡改/.test(error.message); }
    });
    check('12-share-checksum-tamper', '拒绝校验和篡改', () => {
      const code = shareCode.slice(0, -1) + (shareCode.endsWith('A') ? 'B' : 'A'); try { decodeLevel(code); return false; } catch (error) { return error.code === 'CHECKSUM'; }
    });
    check('13-share-namespace-tamper', '拒绝命名空间篡改并给出中文错误', () => {
      try { decodeLevel(shareCode.replace('LGW1-tiltmaze-', 'LGW1-other-')); return false; } catch (error) { return error.code === 'NAMESPACE' && /命名空间错误/.test(error.message); }
    });
    check('13b-share-canonical', '拒绝带空白但校验正确的非规范 JSON 与带空白分享码', () => {
      const match = /^(LGW1-tiltmaze-)([A-Za-z0-9_-]+)-([A-Za-z0-9_-]{4})$/.exec(shareCode), json = new TextDecoder().decode(base64UrlToBytes(match[2])), spaced = `{ ${json.slice(1, -1)} }`, payload = bytesToBase64Url(new TextEncoder().encode(spaced));
      try { decodeLevel(`${match[1]}${payload}-${checksum(payload)}`); return false; } catch (error) { if (error.code !== 'CANONICAL') return false; }
      try { decodeLevel(` ${shareCode}`); return false; } catch (error) { return error.code === 'CANONICAL'; }
    });

    const officialResults = [];
    for (let index = 0; index < OFFICIAL_LEVELS.length; index++) {
      const level = OFFICIAL_LEVELS[index], result = replayPath(level); officialResults.push(result);
      check(`official-${String(index + 1).padStart(2, '0')}`, `官方 ${index + 1}「${level.name}」参考倾斜路径真实物理抵达终点`, () => result.ok && result.frames > 0 && result.world.status === 'complete' && Array.isArray(level.ref));
      if (index % 5 === 4) await nap();
    }
    check('official-all', '全部20官办关全部可解', () => OFFICIAL_LEVELS.length === 20 && officialResults.length === 20 && officialResults.every(result => result.ok && result.world.status === 'complete') && OFFICIAL_LEVELS.every((level, index) => level.id === `official-${String(index + 1).padStart(2, '0')}` && level.ref.length > 0));
    check('official-mechanism-events', '官方路线实际验证传送门、允许方向穿越和移动平台固体碰撞', () => officialResults[5].eventCounts.portal >= 1 && officialResults[6].eventCounts.gateAllow >= 1 && officialResults[8].eventCounts.mover >= 1 && officialResults[15].eventCounts.portal === 2 && officialResults[16].eventCounts.gateAllow >= 2 && officialResults[18].eventCounts.portal >= 1 && officialResults[18].eventCounts.gateAllow >= 1 && officialResults[18].eventCounts.mover >= 1);

    check('daily-seed-pure', '每日种子纯函数稳定且严格拒绝非法 UTC 日期', () => {
      const date = '2024-02-29', seed = seedFromDate(date), a = getVariant(date), b = getVariant(date), randomA = G.daily.prng(seed), randomB = G.daily.prng(seed);
      const sequenceStable = [0, 1, 2, 3].every(() => randomA() === randomB()), invalid = ['2023-02-29', '2024-02-30', '2024-1-01', '2024/01/01', ' 2024-01-01', '2024-01-01T00:00:00Z', ''];
      return Number.isInteger(seed) && seed >= 0 && seed <= 0xffffffff && equal(a, b) && sequenceStable && invalid.every(value => { try { seedFromDate(value); return false; } catch (error) { return error.code === 'DAILY_DATE'; } });
    });
    check('daily-double-date', '两个指定日期产生不同种子及不同关卡或实际修正', () => {
      const a = getVariant('2026-12-04'), b = getVariant('2026-12-05'); return a.seed !== b.seed && !equal(a, b) && (a.levelIndex !== b.levelIndex || a.modifier.id !== b.modifier.id);
    });
    check('daily-start-variant', '实际每日开始载入所选 20 关变体、修正与 UTC 信息', () => {
      const date = '2031-05-17', expected = getVariant(date), started = G.daily.start(date), state = G.state(), panel = document.getElementById('daily-session').textContent;
      const physicsUnchanged = equal(state.level.physics, OFFICIAL_LEVELS[expected.levelIndex].physics) && equal(state.level.ref, OFFICIAL_LEVELS[expected.levelIndex].ref);
      const visible = panel.includes(`${date} UTC`) && panel.includes(expected.seedHex) && panel.includes(expected.levelName) && panel.includes(expected.modifier.label);
      const loaded = state.mode === 'play' && state.currentOfficial === expected.levelIndex && state.level.id === expected.levelId && equal(started, expected) && equal(state.daily, expected);
      const themed = document.getElementById('stage-wrap').dataset.dailyTheme === expected.modifier.theme; G.showTitle(); return loaded && physicsUnchanged && visible && themed;
    });
    check('daily-calendar-streak', 'UTC 日历跨闰日连续 streak 与最近周计算正确', () => {
      const dates = ['2024-02-27', '2024-02-28', '2024-02-29', '2024-03-01'];
      return calculateStreak(dates, '2024-03-01') === 4 && calculateStreak(dates, '2024-03-02') === 4 && calculateStreak(['2024-02-27', '2024-02-28', '2024-03-01'], '2024-03-01') === 1 && equal(recentDates('2024-03-01', 3), ['2024-02-28', '2024-02-29', '2024-03-01']) && addUTCDate('2023-12-31', 1) === '2024-01-01' && addUTCDate('2024-02-29', 1) === '2024-03-01';
    });
    check('daily-genuine-completion', '每日超时不打卡，真实参考通关写 best、日历、streak 并可重读', () => {
      const date = G.daily.today(); localStorage.setItem('tmw.daily', JSON.stringify({ version: 1, dates: [] })); localStorage.setItem('tmw.dailyBest', '{}'); G.daily.reload();
      const variant = G.daily.start(date); G.upd(G.state().level.physics.timeLimit * 60 + 2); const failedClean = G.state().status === 'failed' && !G.daily.state().dates.includes(date) && !G.daily.state().best[date];
      G.restart(); G.startReplay(); const frames = OFFICIAL_LEVELS[variant.levelIndex].ref.reduce((sum, run) => sum + run[1], 0); G.upd(frames + 240);
      const completedState = G.state(), progress = G.daily.state(), storedDates = JSON.parse(localStorage.getItem('tmw.daily') || '{}').dates || [], storedBest = JSON.parse(localStorage.getItem('tmw.dailyBest') || '{}')[date];
      const scoreApplied = completedState.score === Math.round(completedState.baseScore * variant.modifier.scoreMultiplier);
      const marked = completedState.status === 'complete' && equal(progress.dates, [date]) && equal(storedDates, [date]) && !!storedBest && storedBest.seed === variant.seed && storedBest.levelIndex === variant.levelIndex && storedBest.score === completedState.score;
      G.daily.reload(); const calendarMarked = G.daily.calendar(date).find(day => day.date === date)?.complete; G.showTitle(); const cell = document.querySelector(`.daily-day[data-date="${date}"]`);
      return failedClean && marked && scoreApplied && calendarMarked && G.daily.state().streak === 1 && !!cell?.classList.contains('done');
    });

    check('physics-friction-neutral', '中立输入持续摩擦减速且动量不会凭空增加', () => {
      const w = new MazeEngine(blank()); for (let i = 0; i < 15; i++) w.step(1); const before = Math.hypot(w.ball.vx, w.ball.vy); for (let i = 0; i < 20; i++) w.step(0); const after = Math.hypot(w.ball.vx, w.ball.vy); return before > 50 && after < before;
    });
    check('physics-wall-collision', '圆形小球与实体墙碰撞并留在墙外', () => {
      const level = blank(); tile(level, 5, 8, 'w'); tile(level, 5, 9, 'w'); tile(level, 5, 10, 'w'); const w = new MazeEngine(level); let events = [];
      for (let i = 0; i < 100; i++) events.push(...w.step(1)); return events.some(event => event.type === 'wall') && w.ball.x <= 160 - BALL_RADIUS + .02 && Number.isFinite(w.ball.vx);
    });
    check('physics-portal-cooldown', '成对传送门保留动量并设置真实冷却，不会出口立即回跳', () => {
      const w = new MazeEngine(OFFICIAL_LEVELS[5]), portal = w.portals[0]; w.ball.x = portal.x; w.ball.y = portal.y; w.ball.vx = 100; const events = w.step(0), target = w.portals.find(item => item.id === portal.pair);
      const teleported = events.some(event => event.type === 'portal') && Math.hypot(w.ball.x - target.x, w.ball.y - target.y) < 1 && w.portalCooldown === PORTAL_COOLDOWN && w.ball.vx > 0;
      const more = w.step(0); return teleported && w.portalCooldown === PORTAL_COOLDOWN - 1 && !more.some(event => event.type === 'portal');
    });
    check('physics-gate-both-directions', '单向门允许顺向穿越并真实阻挡逆向穿越', () => {
      const allowed = replayPath(OFFICIAL_LEVELS[6]); const w = new MazeEngine(OFFICIAL_LEVELS[6]), gate = w.gates[0]; w.ball.x = gate.x + gate.w + 28; w.ball.y = gate.y + gate.h / 2; w.ball.vx = 0; w.ball.vy = 0; let events = [];
      for (let i = 0; i < 45; i++) events.push(...w.step(5));
      return allowed.ok && allowed.eventCounts.gateAllow > 0 && events.some(event => event.type === 'gateBlock') && w.ball.x >= gate.x + gate.w + BALL_RADIUS - .02;
    });
    check('physics-mover-time-collision', '移动平台端点/速度/相位确定，时间进入状态且官方路线发生碰撞', () => {
      const level = OFFICIAL_LEVELS[8], mover = level.items.find(item => item.type === 'mover'), a = moverPose(mover, 0), b = moverPose(mover, 1), again = moverPose(mover, 1), w = new MazeEngine(level), key0 = plannerKey(w); w.step(0); const key1 = plannerKey(w), replay = replayPath(level);
      return !equal(a, b) && equal(b, again) && key0 !== key1 && key0.includes('lift') && key1.includes('lift') && replay.ok && replay.eventCounts.mover > 0;
    });
    check('physics-out-of-bounds', '虚空与画布外路径可达并触发失败', () => {
      const level = blank(); tile(level, 3, 9, '.'); const w = new MazeEngine(level); let events = []; for (let i = 0; i < 120 && w.status === 'playing'; i++) events.push(...w.step(1));
      return w.status === 'failed' && events.some(event => event.type === 'outOfBounds') && /边界/.test(w.failureReason);
    });
    check('physics-timeout', '时限耗尽走真实 timeout / gameOver 路径', () => {
      const level = blank(); level.physics.timeLimit = 15; level.par = 15; const w = new MazeEngine(level); let events = []; for (let i = 0; i < 900; i++) events.push(...w.step(0));
      return w.status === 'failed' && w.frame === 900 && events.some(event => event.type === 'timeout') && /时限/.test(w.failureReason);
    });
    check('planner-custom-path', '无 ref 自定义迷宫有界搜索找到并重放真实路径', () => {
      const level = blank(), result = findPath(level, { maxNodes: 500, quantum: 10, useReference: false }); return result.ok && result.source === 'search' && replayPath({ ...level, ref: result.path }).ok;
    });
    check('planner-cap-honest', '搜索达到预算明确声明不代表不可解', () => {
      const result = findPath(blank(), { maxNodes: 1, quantum: 2, useReference: false }); return !result.ok && result.capped && /不代表关卡不可解/.test(result.reason);
    });
    check('schema-references-bounds', '严格 schema 拒绝越界、未知字段与坏传送门引用', () => {
      const bad = blank(); bad.items[0].x = 9999; try { encodeLevel(bad); return false; } catch (error) { if (!/坐标/.test(error.message)) return false; }
      const badPortal = blank(); badPortal.items.push({ type: 'portal', id: 'pa', pair: 'missing', x: 200, y: 200 }, { type: 'portal', id: 'pb', pair: 'pb', x: 300, y: 200 });
      try { validateLevel(badPortal); return false; } catch (error) { return /配对|引用/.test(error.message); }
    });

    G.openEditor(blank());
    check('editor-paint', '编辑器绘制地板、墙、危险区并可删除为虚空', () => {
      const changed = G.editor.setTile(5, 5, 'w') && G.editor.setTile(6, 5, 'h') && G.editor.setTile(7, 5, 'w') && G.editor.setTile(7, 5, 'f'); const deleted = G.editor.setTile(5, 5, '.'); return changed && deleted && G.editor.level.grid[5][6] === 'h' && G.editor.level.grid[5][5] === '.';
    });
    check('editor-portal-pair', '编辑器两次放置自动形成双向配对引用', () => {
      G.openEditor(blank()); const a = G.editor.placeItem('portal', 240, 200), b = G.editor.placeItem('portal', 400, 200), portals = G.editor.level.items.filter(item => item.type === 'portal');
      return a && b && portals.length === 2 && portals[0].pair === portals[1].id && portals[1].pair === portals[0].id && !!validateLevel(G.editor.level, { allowRef: false });
    });
    check('editor-delete-reference', '删除传送门会清除另一端配对引用，不产生悬空引用', () => {
      const removed = G.editor.deleteAt(240, 200), portals = G.editor.level.items.filter(item => item.type === 'portal'); return removed && portals.length === 1 && portals[0].pair === '';
    });
    let moverIndex = -1;
    check('editor-place-drag', '移动平台放置与整体拖动改变确定性端点', () => {
      G.openEditor(blank()); G.editor.placeItem('mover', 320, 240); moverIndex = G.editor.level.items.length - 1; const before = { ...G.editor.level.items[moverIndex] }; G.editor.moveItem(moverIndex, 360, 280); const after = G.editor.level.items[moverIndex]; return after.ax === before.ax + 40 && after.ay === before.ay + 40 && after.bx === before.bx + 40 && after.by === before.by + 40;
    });
    check('editor-undo', '撤销恢复平台拖动前端点', () => G.editor.undo() && G.editor.level.items[moverIndex].ax === 320 && G.editor.level.items[moverIndex].ay === 240);
    check('editor-redo', '重做恢复平台拖动后端点', () => G.editor.redo() && G.editor.level.items[moverIndex].ax === 360 && G.editor.level.items[moverIndex].ay === 280);
    check('editor-mover-params', 'B 端、速度、相位、尺寸与全局倾斜/摩擦/时限有界修改', () => {
      G.editor.selected = moverIndex; const endpoint = G.editor.moveMoverEndpoint(moverIndex, 560, 360), props = G.editor.updateSelected({ speed: 120, phase: .45, w: 40, h: 72 }); G.editor.setPhysics({ tilt: 420, friction: 1.4, timeLimit: 100 }); G.editor.setRules({ par: 22 });
      const mover = G.editor.level.items[moverIndex]; return endpoint && props && mover.bx === 560 && mover.by === 360 && mover.speed === 120 && mover.phase === .45 && mover.w === 40 && G.editor.level.physics.tilt === 420 && G.editor.level.physics.friction === 1.4 && G.editor.level.physics.timeLimit === 100 && G.editor.level.par === 22;
    });
    check('editor-gate-direction', '单向门方向检查器更新四种方向', () => {
      G.openEditor(blank()); G.editor.placeItem('gate', 400, 280); G.editor.selected = G.editor.level.items.length - 1; G.editor.updateSelected({ dir: 2 }); return G.editor.selectedItem().dir === 2;
    });
    check('editor-noop-redo', '空删除笔画不清空重做栈', () => {
      G.openEditor(blank()); G.editor.placeItem('gate', 400, 200); G.editor.undo(); tile(G.editor.level, 5, 5, '.'); const before = G.editor.redoStack.length, canvas = document.getElementById('game'), rect = canvas.getBoundingClientRect(), point = { clientX: rect.left + 5.5 * rect.width / 30, clientY: rect.top + 5.5 * rect.height / 18 };
      G.editor.setTool('erase'); canvas.dispatchEvent(new PointerEvent('pointerdown', { ...point, bubbles: true, pointerId: 91, button: 0, buttons: 1 })); window.dispatchEvent(new PointerEvent('pointerup', { ...point, bubbles: true, pointerId: 91, button: 0, buttons: 0 }));
      return before === 1 && G.editor.redoStack.length === before && G.editor.stroke === null && G.editor.redo();
    });
    check('editor-outside-release', '画布外释放结束笔画，hover 不会误绘', () => {
      G.openEditor(blank()); const canvas = document.getElementById('game'), rect = canvas.getBoundingClientRect(), point = (x, y) => ({ clientX: rect.left + (x + .5) * rect.width / 30, clientY: rect.top + (y + .5) * rect.height / 18 });
      G.editor.setTool('h'); canvas.dispatchEvent(new PointerEvent('pointerdown', { ...point(20, 5), bubbles: true, pointerId: 92, button: 0, buttons: 1 })); window.dispatchEvent(new PointerEvent('pointerup', { ...point(20, 5), bubbles: true, pointerId: 92, button: 0, buttons: 0 })); canvas.dispatchEvent(new PointerEvent('pointermove', { ...point(21, 5), bubbles: true, pointerId: 92, button: 0, buttons: 0 }));
      return G.editor.stroke === null && G.editor.level.grid[5][20] === 'h' && G.editor.level.grid[5][21] === 'f';
    });
    G.openEditor(blank());
    check('slot-save-overwrite-load', '存档槽保存、覆盖与重读完整蓝图', () => {
      G.storage.saveSlot(0, G.editor.level); G.editor.rename('覆盖蓝图'); G.storage.saveSlot(0, G.editor.level); const slot = G.storage.readSlots()[0]; G.openEditor(slot.level); return slot.name === '覆盖蓝图' && G.editor.level.name === '覆盖蓝图';
    });
    check('slot-rename', '存档槽重命名同步蓝图名称', () => { G.storage.renameSlot(0, '改名迷宫'); return G.storage.readSlots()[0].name === '改名迷宫' && G.storage.readSlots()[0].level.name === '改名迷宫'; });
    check('slot-delete', '存档槽删除且三槽上限稳定', () => G.storage.deleteSlot(0) && G.storage.readSlots().length === 3 && G.storage.readSlots()[0] === null);
    check('pause-freeze', '暂停停止逻辑推进，继续后恢复', () => {
      G.load(0); G.press('ArrowRight'); G.upd(5); G.togglePause(true); const frame = G.state().frame, x = G.state().ball.x; G.upd(20); const frozen = G.state().frame === frame && G.state().ball.x === x; G.togglePause(false); G.upd(2); return frozen && G.state().frame === frame + 2;
    });
    check('audio-state', '音频默认静音、模式切换且测试不创建上下文', () => {
      const initially = G.audio.state().muted; G.audio.setMode('play'); const play = G.audio.state().mode === 'play'; G.audio.setMode('editor'); return initially && play && G.audio.state().mode === 'editor' && !G.audio.state().created && G.audio.state().noAuto;
    });
    check('touch-tilt-pad', '真实触屏 pointer 事件驱动倾斜，回中立按钮存在', () => {
      G.load(0); G.upd(2); const x = G.state().ball.x, button = document.querySelector('[data-dir="1"]'); button.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 77, pointerType: 'touch' })); G.upd(12); button.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 77, pointerType: 'touch' }));
      return G.touchBound && G.state().ball.x > x + 2 && !!document.querySelector('[data-dir="0"]');
    });
    check('restart-reset', '重开重置时间、倾斜计数、速度、冷却与出生位置', () => {
      G.load(5); G.press('ArrowRight'); G.upd(60); G.restart(); const s = G.state(); return s.frame === 0 && s.tilts === 0 && s.portalCooldown === 0 && s.ball.vx === 0 && s.ball.x === 80 && s.ball.y === 288;
    });
    check('editor-test-toggle', '工坊测试与返回编辑器切换，无强制胜利入口', () => { G.openEditor(blank()); const tested = G.test() && G.state().mode === 'play' && G.state().testing; G.openEditor(); return tested && G.state().mode === 'editor' && typeof G.forceWin === 'undefined'; });
    check('storage-prefix', '测试新增本地键全部使用 tmw 唯一前缀', () => { for (let i = 0; i < localStorage.length; i++) { const key = localStorage.key(i); if (!originalKeys.has(key) && !key.startsWith('tmw')) return false; } return true; });
    check('bridge-aliases', '本地平台桥接 home/share 别名存在', () => { const names = G.bridge.names(); return names.clickMore === 'function' && names.dp_share === 'function' && names.play68_share === 'function'; });
    check('report-complete-sequence', '通关上报 ready → progress → complete 且 replay 不重复 ready', () => {
      const frames = []; G.setReportTarget(frame => frames.push(frame)); G.load(0); G.startReplay(); const count = OFFICIAL_LEVELS[0].ref.reduce((sum, run) => sum + run[1], 0); G.upd(count + 60); G.setReportTarget(null);
      const kinds = frames.map(frame => frame.kind); return kinds[0] === 'ready' && kinds.at(-1) === 'complete' && kinds.filter(kind => kind === 'ready').length === 1 && kinds.includes('progress') && frames.at(-1).progress === 100;
    });
    check('shot-scenes-real', 'shot=play 使用真实中段物理状态且 shot=editor 使用完整 20 关蓝图', () => {
      G.load(18); G.startReplay(); G.upd(72); const play = G.state().status === 'playing' && G.state().frame > 0 && G.state().replaying; G.openEditor(OFFICIAL_LEVELS[19]); return play && G.editor.level.id === 'official-20' && G.editor.level.items.some(item => item.type === 'mover');
    });
    check('network-zero', '__NET 审计外网请求为零', () => window.__NET.external === 0 && window.__NET.requests.every(request => !request.external));
    check('no-late-boot-errors', '全部交互后仍无控制台启动错误', () => G.err.length === 0);

    restoreStorage(); G.setReportTarget(null); G.clearInputs(); G.showTitle(); finalCleanupDone = true;
    const storageRestored = localStorage.length === originalStorage.length && originalStorage.every(([key, value]) => localStorage.getItem(key) === value);
    check('final-title', '恢复全部 localStorage 原值并返回标题画面', () => finalCleanupDone && storageRestored && G.state().mode === 'title' && !document.getElementById('title-screen').classList.contains('hidden'));
  } catch (error) { check('harness-error', '自测框架异常', () => { throw error; }); }
  finally {
    if (!finalCleanupDone) { try { restoreStorage(); G.setReportTarget(null); G.clearInputs(); G.showTitle(); } catch { /* Last-resort cleanup. */ } }
    window.__TEST.done = true; updateReport();
  }
  return window.__TEST;
}
