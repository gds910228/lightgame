// Visible deterministic browser verification. First executable statement disables real auto updates.
import { WIDTH, HEIGHT, SUBSTEPS, MAX_SPEED, Pinball, createEmptyTable, cloneTable, validateSchema, sampleTable, validateTable, validateOfficialTable } from './physics.js';
import { OFFICIAL_TABLES } from './levels.js';
import { encodeTable, decodeTable, checksum, bytesToBase64Url, base64UrlToBytes } from './share.js';
import { seedFromDate, getVariant, calculateStreak, recentDates, addUTCDate } from './daily.js';

const nap = () => new Promise(resolve => { const channel = new MessageChannel(); channel.port1.onmessage = () => { channel.port1.close(); channel.port2.close(); resolve(); }; channel.port2.postMessage(0); });
const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const launcher = (id = 'L', x = 100, y = 700, power = 500) => ({ id, type: 'launcher', x, y, angle: -90, power });
const drain = (id = 'D', x = 300, y = 810) => ({ id, type: 'drain', x, y, length: 100, angle: 0 });
const wall = (id = 'W', x = 500, y = 400) => ({ id, type: 'wall', x, y, length: 120, angle: 90, thickness: 8 });
function fixture(components, settings = {}) {
  return { v: 1, id: 'fixture', name: '物理夹具', hint: '', settings: { gravity: 720, balls: 3, goalScore: 100000, goalRings: 0, goalTargets: 0, comboWindow: 150, comboCap: 4, maxFrames: 600, ...settings }, components: [launcher(), drain(), wall('W0', 50, 400), ...components], requiredEvents: [], reference: null };
}
function falling(balls = 1) { return fixture([wall()], { balls }); }

export async function runAutotest(G) {
  G.setNoAuto(true);
  const originalTitle = document.title, originalStorage = [];
  for (let i = 0; i < localStorage.length; i++) { const key = localStorage.key(i); originalStorage.push([key, localStorage.getItem(key)]); }
  const originalKeys = new Set(originalStorage.map(([key]) => key)), originalMute = localStorage.getItem('plw.mute');
  G.audio.setMuted(true);
  const reportEl = document.getElementById('test-report'); reportEl.classList.remove('hidden');
  window.__TEST = { pass: 0, fail: 0, total: 0, results: [], done: false };
  const updateReport = () => { const t = window.__TEST; reportEl.textContent = `霓针弹台自测 ${t.pass}/${t.total} 通过 · ${t.fail} 失败${t.done ? ' · 完成' : ''}\n` + t.results.map(r => `${r.ok ? 'PASS' : 'FAIL'} ${r.id} ${r.name}${r.detail ? ` — ${r.detail}` : ''}`).join('\n'); reportEl.scrollTop = reportEl.scrollHeight; };
  function check(id, name, condition) {
    let ok = false, detail = '';
    try { const value = typeof condition === 'function' ? condition() : condition; ok = value === true; if (!ok && value !== false && value !== undefined) detail = String(value); }
    catch (error) { ok = false; detail = String(error?.message || error); }
    const result = { id, ok, name }; if (detail) result.detail = detail; window.__TEST.results.push(result); window.__TEST.total++; window.__TEST[ok ? 'pass' : 'fail']++; updateReport(); return ok;
  }
  function restoreStorage() { localStorage.clear(); for (const [key, value] of originalStorage) localStorage.setItem(key, value); G.storage.reloadAll(); if (originalMute === null && !originalKeys.has('plw.mute')) G.audio.muted = false; }
  let finalCleanupDone = false;
  try {
    // Mandatory first eight, in order.
    check('01-boot', '启动零报错', () => Array.isArray(G.err) && G.err === window.__BOOTERR && G.err.length === 0);
    G.load(0); G.launch(); G.upd(120);
    check('02-finite', '真实推进后弹球、挡板、分数均为有限数值', () => { const s = G.state(); return s.frame > 60 && s.balls.every(b => ['x', 'y', 'vx', 'vy', 'r'].every(k => Number.isFinite(b[k]))) && Object.values(s.flippers.angles).every(Number.isFinite) && Number.isFinite(s.score); });
    check('03-core-math', '核心数学：三子步重力积分、帧计数与速度上限', () => {
      const w = new Pinball(falling()), b = w.launch(); b.x = 100; b.y = 100; b.px = 100; b.py = 100; b.vx = 0; b.vy = 0;
      let expectedY = 100, expectedVy = 0; for (let i = 0; i < SUBSTEPS; i++) { expectedVy += 720 / 180; expectedVy *= .9997; expectedY += expectedVy / 180; }
      w.step(); const integrated = Math.abs(b.y - expectedY) < 1e-9 && Math.abs(b.vy - expectedVy) < 1e-9 && w.frame === 1;
      b.vx = 3000; b.vy = -3000; w.step(); return integrated && Math.hypot(b.vx, b.vy) <= MAX_SPEED + 1e-6 && w.frame === 2;
    });
    check('04-economy', '计分经济：所有得分只来自碰撞事件且倍率进入公式', () => {
      const r = sampleTable(OFFICIAL_TABLES[0]), scoring = r.events.filter(e => e.points > 0);
      return r.status === 'win' && scoring.reduce((sum, e) => sum + e.points, 0) === r.score && scoring.some(e => e.multiplier > 1 && e.points > 100) && r.score >= OFFICIAL_TABLES[0].settings.goalScore;
    });
    check('05-failure', '失败路径：真实失球耗尽唯一命数后 gameOver', () => {
      const w = new Pinball(falling()); w.launch(); for (let i = 0; i < 300 && w.status !== 'gameOver'; i++) w.step();
      return w.status === 'gameOver' && w.drained === 1 && w.events.some(e => e.type === 'drain') && !w.events.some(e => e.type === 'complete');
    });
    check('06-win', '胜利路径：官方参考输入经真实物理进入 complete', () => {
      G.load(0); const accepted = G.startReference(); G.upd(500); const s = G.state();
      return accepted && s.status === 'complete' && s.ringCount >= 1 && s.targetCount >= 1 && s.events.some(e => e.type === 'flipperHit') && s.events.some(e => e.type === 'complete');
    });
    check('07-report-sequence', '上报帧序 ready → progress → gameOver', () => {
      const frames = []; G.setReportTarget(f => frames.push(f)); G.load(falling()); G.launch(); G.upd(350); G.setReportTarget(null);
      return equal(frames.map(f => f.kind), ['ready', 'progress', 'gameOver']) && Number.isInteger(frames[1].score) && frames[2].reason === 'drained';
    });
    check('08-best-storage', 'plw best 纪录写入、重读并恢复原值', () => {
      const raw = localStorage.getItem('plw.best'); G.storage.setBest('autotest', 123456, 100, 2); const loaded = G.storage.loadBest();
      const wrote = loaded.autotest?.score === 123456 && loaded.autotest.frames === 100 && G.storage.getBest('autotest') === 123456;
      if (raw === null) localStorage.removeItem('plw.best'); else localStorage.setItem('plw.best', raw); G.storage.reloadAll(); return wrote && localStorage.getItem('plw.best') === raw;
    });

    check('09-input-simulation', '输入模拟生效：G.press 改变挡板角度并真实发射', () => {
      G.load(0); const rest = G.state().flippers.angles.F1, flip = G.press('ArrowLeft'); G.upd(4); const moved = G.state().flippers.left && G.state().flippers.angles.F1 !== rest;
      G.setFlipper('left', false); const launched = G.press('Space'); return flip && moved && launched && G.state().ballsUsed === 1 && G.state().balls[0].vy < 0;
    });
    const shareTable = cloneTable(OFFICIAL_TABLES[19]), shareCode = encodeTable(shareTable);
    check('10-share-roundtrip', '分享码全部字段、Unicode 与参考输入精确往返', () => equal(decodeTable(shareCode), shareTable));
    check('11-share-payload-tamper', '拒绝载荷篡改并给出中文校验错误', () => {
      const m = /^(LGW1-pinlight-)([A-Za-z0-9_-]+)-([A-Za-z0-9_-]{4})$/.exec(shareCode), payload = m[2], i = Math.min(40, payload.length - 1), changed = payload.slice(0, i) + (payload[i] === 'A' ? 'B' : 'A') + payload.slice(i + 1);
      try { decodeTable(m[1] + changed + '-' + m[3]); return false; } catch (e) { return e.code === 'CHECKSUM' && /校验和|篡改/.test(e.message); }
    });
    check('12-share-checksum-tamper', '拒绝校验和篡改', () => { const changed = shareCode.slice(0, -1) + (shareCode.endsWith('A') ? 'B' : 'A'); try { decodeTable(changed); return false; } catch (e) { return e.code === 'CHECKSUM'; } });
    check('13-share-namespace-tamper', '拒绝命名空间篡改', () => { try { decodeTable(shareCode.replace('LGW1-pinlight-', 'LGW1-other-')); return false; } catch (e) { return e.code === 'NAMESPACE' && /命名空间错误/.test(e.message); } });
    check('13b-share-canonical', '拒绝校验正确但带空白的非规范 JSON', () => {
      const m = /^(LGW1-pinlight-)([A-Za-z0-9_-]+)-([A-Za-z0-9_-]{4})$/.exec(shareCode), json = new TextDecoder().decode(base64UrlToBytes(m[2])), spaced = `{ ${json.slice(1, -1)} }`, payload = bytesToBase64Url(new TextEncoder().encode(spaced));
      try { decodeTable(`${m[1]}${payload}-${checksum(payload)}`); return false; } catch (e) { return e.code === 'CANONICAL'; }
    });
    check('13c-share-bounds', '拒绝超长码和非法 base64url 载荷', () => {
      let long = false, payload = false; try { decodeTable('LGW1-pinlight-A'.repeat(30001)); } catch (e) { long = e.code === 'BOUND' || e.code === 'FORMAT'; }
      try { decodeTable('LGW1-pinlight-AAAAA-AAAA'); } catch (e) { payload = e.code === 'CHECKSUM' || e.code === 'PAYLOAD'; } return long && payload;
    });

    const officialResults = [];
    for (let i = 0; i < OFFICIAL_TABLES.length; i++) {
      const table = OFFICIAL_TABLES[i], result = validateOfficialTable(table); officialResults.push(result);
      check(`official-${String(i + 1).padStart(2, '0')}`, `官方 ${i + 1}「${table.name}」采样真实通关且完整物理事件`, () => result.status === 'win' && result.frames > 0 && result.score >= table.settings.goalScore && result.rings >= table.settings.goalRings && result.targets >= table.settings.goalTargets && result.requiredEventsSatisfied && result.events.some(e => e.type === 'flipperHit') && result.events.some(e => e.type === 'slingshot'));
      if (i % 4 === 3) await nap();
    }
    check('official-all', '全部20官办台全部可解', () => officialResults.length === 20 && officialResults.every(r => r.status === 'win' && r.requiredEventsSatisfied));
    check('official-determinism', '全部官方完整事件、帧数与分数确定一致', () => OFFICIAL_TABLES.every((table, i) => { const r = sampleTable(table), a = officialResults[i]; return equal([r.status, r.frames, r.score, r.ballsUsed, r.events], [a.status, a.frames, a.score, a.ballsUsed, a.events]); }));
    check('official-final-multiball', '第20台参考输入真实使用三球完成高目标', () => officialResults[19].status === 'win' && officialResults[19].ballsUsed === 3 && officialResults[19].events.filter(e => e.type === 'launch').length === 3);

    check('daily-seed-pure', '每日种子纯函数稳定且严格拒绝非法 UTC 日期', () => {
      const date = '2024-02-29', seed = seedFromDate(date), a = getVariant(date), b = getVariant(date);
      const randomA = G.daily.prng(seed), randomB = G.daily.prng(seed), sequenceStable = [0, 1, 2, 3].every(() => randomA() === randomB());
      const invalid = ['2023-02-29', '2024-02-30', '2024-04-31', '2024-1-01', '2024/01/01', ' 2024-01-01', '2024-01-01T00:00:00Z', ''];
      return Number.isInteger(seed) && seed >= 0 && seed <= 0xffffffff && equal(a, b) && sequenceStable && invalid.every(value => {
        try { seedFromDate(value); return false; } catch (error) { return error.code === 'DAILY_DATE'; }
      });
    });
    check('daily-double-date', '两个指定日期产生不同种子及不同弹台或实际修正', () => {
      const a = getVariant('2026-12-04'), b = getVariant('2026-12-05');
      return a.seed !== b.seed && !equal(a, b) && (a.levelIndex !== b.levelIndex || a.modifier.id !== b.modifier.id);
    });
    check('daily-start-variant', '实际每日开始载入所选弹台、计分/时间/视觉修正且参考物理不变', () => {
      const date = '2026-12-05', expected = getVariant(date), started = G.daily.start(date), state = G.state(), panel = document.getElementById('daily-session').textContent;
      const physicsUnchanged = equal(state.table, OFFICIAL_TABLES[expected.levelIndex]) && equal(state.table.reference, OFFICIAL_TABLES[expected.levelIndex].reference);
      const visible = panel.includes(`${date} UTC`) && panel.includes(expected.seedHex) && panel.includes(expected.levelName) && panel.includes(expected.modifier.label) && panel.includes(expected.modifier.targetSeconds.toFixed(1));
      const loaded = state.mode === 'play' && state.officialIndex === expected.levelIndex && state.table.id === expected.levelId && equal(started, expected) && equal(state.daily, expected);
      const referenceReady = !!state.table.reference && G.startReference() && G.state().referenceActive;
      const themed = document.getElementById('stage-wrap').dataset.dailyTheme === expected.modifier.theme; G.showTitle();
      return loaded && physicsUnchanged && visible && referenceReady && themed;
    });
    check('daily-calendar-streak', 'UTC 日历跨闰日连续 streak、断档与最近周计算正确', () => {
      const dates = ['2024-02-27', '2024-02-28', '2024-02-29', '2024-03-01'];
      return calculateStreak(dates, '2024-03-01') === 4 && calculateStreak(dates, '2024-03-02') === 4 &&
        calculateStreak(['2024-02-27', '2024-02-28', '2024-03-01'], '2024-03-01') === 1 &&
        equal(recentDates('2024-03-01', 3), ['2024-02-28', '2024-02-29', '2024-03-01']) &&
        addUTCDate('2023-12-31', 1) === '2024-01-01' && addUTCDate('2024-02-29', 1) === '2024-03-01';
    });
    check('daily-genuine-completion', '每日真实失球失败不打卡，参考输入物理通关写 best、日历、streak 并可重读', () => {
      const date = G.daily.today();
      localStorage.setItem('plw.daily', JSON.stringify({ version: 1, dates: [] })); localStorage.setItem('plw.dailyBest', '{}'); G.daily.reload();
      const variant = G.daily.start(date), table = OFFICIAL_TABLES[variant.levelIndex];
      for (let ball = 0; ball < table.settings.balls && !['complete', 'gameOver'].includes(G.state().status); ball++) { G.launch(); G.upd(table.settings.maxFrames + 200); }
      const failedClean = G.state().status === 'gameOver' && !G.daily.state().dates.includes(date) && !G.daily.state().best[date];
      G.restart(); const referenceAccepted = G.startReference(); G.upd(table.settings.maxFrames * 2 + 1200);
      const completedState = G.state(), progress = G.daily.state();
      const storedDates = JSON.parse(localStorage.getItem('plw.daily') || '{}').dates || [], storedBest = JSON.parse(localStorage.getItem('plw.dailyBest') || '{}')[date];
      const scoreApplied = completedState.score === Math.round(completedState.baseScore * variant.modifier.scoreMultiplier);
      const genuineReference = referenceAccepted && completedState.events.some(event => event.type === 'launch') && completedState.events.some(event => event.type === 'flipperHit') && completedState.events.some(event => event.type === 'complete');
      const marked = completedState.status === 'complete' && genuineReference && equal(progress.dates, [date]) && equal(storedDates, [date]) && !!storedBest && storedBest.seed === variant.seed && storedBest.levelIndex === variant.levelIndex && storedBest.score === completedState.score && storedBest.frames === completedState.frame;
      G.daily.reload(); const calendarMarked = G.daily.calendar(date).find(day => day.date === date)?.complete; G.showTitle();
      const cell = document.querySelector(`.daily-day[data-date="${date}"]`), streak = G.daily.state().streak, cellDone = !!cell?.classList.contains('done');
      const bestVisible = !!storedBest && document.getElementById('daily-best').textContent.includes(String(storedBest.score));
      const passed = failedClean && marked && scoreApplied && calendarMarked && streak === 1 && cellDone && bestVisible;
      return passed || JSON.stringify({ date, variant, failedClean, marked, scoreApplied, calendarMarked, streak, cellDone, bestVisible, completedState, progress, storedDates, storedBest });
    });

    check('physics-gravity', '重力参数真实改变固定步长落体位移', () => {
      const low = new Pinball(falling()), high = new Pinball(fixture([wall()], { gravity: 1200 })), a = low.launch(), b = high.launch(); a.vy = b.vy = 0;
      for (let i = 0; i < 20; i++) { low.step(); high.step(); } return b.y > a.y + 15 && b.vy > a.vy;
    });
    check('physics-flipper-motion', '挡板弹簧驱动实际角度且有界运动', () => {
      const f = { id: 'F', type: 'flipper', x: 150, y: 400, side: 'left', length: 100, rest: 0, active: -45, spring: 18, power: 180 }, w = new Pinball(fixture([f, wall()])); w.launch(); w.setFlipper('left', true); const before = w.flippers.get('F').angle; w.step();
      return w.flippers.get('F').angle < before && Number.isFinite(w.flippers.get('F').omega) && G.state().flippers !== null;
    });
    check('physics-flipper-collision', '运动挡板线段以表面速度真实击打球', () => {
      const f = { id: 'F', type: 'flipper', x: 150, y: 300, side: 'left', length: 100, rest: 0, active: -45, spring: 18, power: 180 }, w = new Pinball(fixture([f, wall()])), b = w.launch();
      b.x = 205; b.y = 270; b.px = 205; b.py = 270; b.vx = 0; b.vy = 120; w.setFlipper('left', true); for (let i = 0; i < 20; i++) w.step();
      return w.events.some(e => e.type === 'flipperHit' && e.impact > 0) && Math.hypot(b.vx, b.vy) > 120;
    });
    check('physics-launcher', '发射器角度、力度和瞄准偏移产生真实初速度', () => {
      const w = new Pinball(fixture([wall()])), b = w.launch(900, 5), event = w.events[0]; const x = b.x, y = b.y; for (let i = 0; i < 4; i++) w.step();
      return event.type === 'launch' && event.power === 900 && event.aim === 5 && b.vx > 0 && b.vy < 0 && Math.hypot(b.x - x, b.y - y) > 30;
    });
    check('physics-kicker', 'kicker 实体接触施加冲量并计分', () => {
      const k = { id: 'K', type: 'kicker', x: 100, y: 200, length: 120, angle: 0, mode: 'kicker', power: 400, score: 50 }, w = new Pinball(fixture([k, wall()])), b = w.launch(); b.x = 100; b.y = 180; b.px = 100; b.py = 180; b.vx = 0; b.vy = 200;
      for (let i = 0; i < 8; i++) w.step(); return w.events.some(e => e.type === 'kicker' && e.points >= 50) && b.vy < 0 && w.score > 0;
    });
    check('physics-slingshot-cooldown', '软接触不吞掉下一帧强弹弓碰撞', () => {
      const k = { id: 'K', type: 'kicker', x: 100, y: 200, length: 120, angle: 0, mode: 'slingshot', power: 400, score: 50 }, w = new Pinball(fixture([k, wall()])), b = w.launch();
      w.frame = 1; b.x = 100; b.y = 190; b.px = 100; b.py = 190; b.vx = 0; b.vy = 1; w.collideSegment(b, k, 'kicker'); const softConsumed = w.contacts.has('B1:K');
      w.frame = 2; b.x = 100; b.y = 190; b.px = 100; b.py = 190; b.vx = 0; b.vy = 200; w.collideSegment(b, k, 'kicker');
      return !softConsumed && w.frameEvents.some(e => e.type === 'slingshot') && b.vy < 0;
    });
    check('physics-ring-crossing', '弹环使用扫掠线段进入检测并真实计分', () => {
      const r = { id: 'R', type: 'ring', x: 100, y: 150, r: 22, angle: -90, score: 250 }, w = new Pinball(fixture([r, wall()])), b = w.launch(); b.x = 100; b.y = 100; b.px = 100; b.py = 100; b.vx = 0; b.vy = 400;
      for (let i = 0; i < 15; i++) w.step(); return w.events.some(e => e.type === 'ring' && e.points === 250) && w.rings.has('R') && w.score === 250;
    });
    check('physics-gate-direction', '转向门顺向通过、逆向实体反弹', () => {
      const g = { id: 'G', type: 'gate', x: 100, y: 200, length: 100, angle: 0, dir: 1 }, w = new Pinball(fixture([g, wall()])), b = w.launch();
      w.frame = 1; b.x = 100; b.y = 220; b.px = 100; b.py = 180; b.vx = 0; b.vy = 300; w.collideGate(b, g); const passed = w.frameEvents.some(e => e.type === 'gatePass');
      w.frameEvents = []; w.frame = 2; b.x = 100; b.y = 190; b.px = 100; b.py = 220; b.vx = 0; b.vy = -300; w.collideGate(b, g);
      return passed && w.frameEvents.some(e => e.type === 'gateBlock') && b.vy > 0;
    });
    check('physics-bumper', '缓冲柱碰撞反射、冲量与得分同时发生', () => {
      const c = { id: 'B', type: 'bumper', x: 100, y: 200, r: 25, power: 350, score: 100 }, w = new Pinball(fixture([wall(), c])), b = w.launch(); b.x = 100; b.y = 165; b.px = 100; b.py = 165; b.vx = 0; b.vy = 180;
      for (let i = 0; i < 8; i++) w.step(); return w.events.some(e => e.type === 'bumper' && e.points === 100) && b.vy < 0 && w.score === 100;
    });
    check('physics-target-goal', '靶标由真实圆碰撞达成目标而非直接赋值', () => {
      const t = { id: 'T', type: 'target', x: 100, y: 200, r: 24, score: 250 }, w = new Pinball(fixture([wall(), t], { goalScore: 1, goalTargets: 1 })), b = w.launch(); b.x = 100; b.y = 165; b.px = 100; b.py = 165; b.vx = 0; b.vy = 200;
      for (let i = 0; i < 10; i++) w.step(); return w.status === 'complete' && w.events.some(e => e.type === 'target' && e.first) && w.events.at(-1).type === 'complete';
    });
    check('physics-wall-collision', '实体墙最近点碰撞改变法向速度', () => {
      const c = { id: 'HW', type: 'wall', x: 100, y: 200, length: 180, angle: 0, thickness: 8 }, w = new Pinball(fixture([c, wall()])), b = w.launch(); b.x = 100; b.y = 175; b.px = 100; b.py = 175; b.vx = 0; b.vy = 200;
      for (let i = 0; i < 8; i++) w.step(); return w.events.some(e => e.type === 'wallHit' && e.component === 'HW') && b.vy < 0;
    });
    check('physics-drain-sensor', '排水口扫掠触发明确 D1 失球事件与原因', () => {
      const d = drain('D1', 100, 300), w = new Pinball(fixture([d, wall()])), b = w.launch(); b.x = 100; b.y = 270; b.px = 100; b.py = 270; b.vx = 0; b.vy = 300;
      for (let i = 0; i < 10; i++) w.step(); return w.events.some(e => e.type === 'drain' && e.component === 'D1' && e.reason === '落入排水口') && !b.alive;
    });
    check('physics-out-of-bounds', '离开弹台边界同样真实失球', () => {
      const w = new Pinball(falling()), b = w.launch(); b.x = 700; b.y = 100; b.vx = 100; b.vy = 0; w.step(); return !b.alive && w.events.some(e => e.type === 'drain' && e.reason === '离开弹台边界');
    });
    check('physics-multiball-lives', '多球命数在失球后等待发射并最终耗尽', () => {
      const w = new Pinball(falling(2)); w.launch(); while (w.status === 'running') w.step(); const ready = w.status === 'ready' && w.ballsUsed === 1; w.launch(); while (w.status === 'running') w.step();
      return ready && w.status === 'gameOver' && w.ballsUsed === 2 && w.drained === 2;
    });
    check('physics-combo-cap', '连击倍率由真实碰撞提升且严格封顶', () => {
      const c = { id: 'B', type: 'bumper', x: 100, y: 200, r: 25, power: 100, score: 100 }, w = new Pinball(fixture([wall(), c], { comboCap: 3 })), b = w.launch();
      for (let i = 0; i < 10; i++) { w.frame += 13; b.x = 100; b.y = 167; b.vx = 0; b.vy = 180; w.collideCircle(b, c, 'bumper'); }
      return w.combo === 10 && w.multiplier === 3 && w.events.filter(e => e.type === 'bumper').every(e => e.multiplier <= 3);
    });
    check('physics-combo-expiry', '超过连击窗口后下一次碰撞倍率归一', () => {
      const c = { id: 'B', type: 'bumper', x: 100, y: 200, r: 25, power: 100, score: 100 }, w = new Pinball(fixture([wall(), c])), b = w.launch();
      for (let i = 0; i < 5; i++) { w.frame += 13; b.x = 100; b.y = 167; b.vx = 0; b.vy = 180; w.collideCircle(b, c, 'bumper'); }
      w.frame += 200; b.x = 100; b.y = 167; b.vx = 0; b.vy = 180; w.collideCircle(b, c, 'bumper'); return w.multiplier === 1 && w.combo === 1;
    });
    check('validation-honest-cap', '有界无结果明确不是不可解证明', () => { const r = validateTable(falling(), { maxSamples: 1, maxFrames: 1 }); return !r.ok && r.status === 'timeout' && /不是不可解证明/.test(r.message) && r.result.score === 0; });
    check('validation-no-score-cheat', '无得分碰撞布局不会凭参考或目标直接成功', () => { const table = falling(); table.reference = { power: 500, aim: 0, script: [{ f: 0, l: 0, r: 0 }] }; table.settings.goalScore = 1; const r = sampleTable(table, { maxFrames: 120 }); return r.status !== 'win' && r.score === 0 && !r.events.some(e => e.type === 'complete'); });

    G.openEditor(createEmptyTable('自测弹台')); G.editor.level.id = 'autotest';
    check('editor-place', '编辑器放置构件并生成唯一 id', () => { const n = G.editor.level.components.length; return G.editor.place('target', 350, 200) && G.editor.level.components.length === n + 1 && new Set(G.editor.level.components.map(c => c.id)).size === n + 1; });
    check('editor-delete', '编辑器删除选中构件', () => { const n = G.editor.level.components.length; return G.editor.delete(G.editor.selected) && G.editor.level.components.length === n - 1; });
    let editIndex;
    check('editor-drag', '选择拖动改变构件坐标', () => { G.editor.place('bumper', 350, 200); editIndex = G.editor.selected; return G.editor.move(editIndex, 400, 225) && G.editor.level.components[editIndex].x === 400 && G.editor.level.components[editIndex].y === 225; });
    check('editor-undo', '撤销恢复拖动前坐标', () => G.editor.undo() && G.editor.level.components[editIndex].x === 350);
    check('editor-redo', '重做恢复拖动后坐标', () => G.editor.redo() && G.editor.level.components[editIndex].x === 400);
    check('editor-rotate', '挡板、墙、弹环和转向门均可旋转', () => {
      G.openEditor(createEmptyTable()); const results = [];
      for (const type of ['flipper', 'wall', 'ring', 'gate']) { if (type === 'wall') G.editor.place('wall', 300, 400); else G.editor.selected = G.editor.level.components.findIndex(c => c.type === type); const c = G.editor.selectedComponent(), old = c.type === 'flipper' ? c.rest : c.angle; results.push(G.editor.rotateSelected(15) && (c.type === 'flipper' ? G.editor.selectedComponent().rest : G.editor.selectedComponent().angle) !== old); }
      return results.every(Boolean);
    });
    check('editor-component-params', '挡板、发射器、弹弓、弹环、门与缓冲柱参数有界修改', () => {
      G.openEditor(createEmptyTable()); const update = (type, props) => { G.editor.selected = G.editor.level.components.findIndex(c => c.type === type); return G.editor.updateSelected(props); };
      return update('flipper', { side: 'left', length: 130, spring: 22, power: 210 }) && update('launcher', { power: 990 }) && update('kicker', { mode: 'kicker', power: 420, score: 120 }) && update('ring', { r: 30, score: 330 }) && update('gate', { dir: 1, length: 80 }) && update('bumper', { power: 390, score: 140 });
    });
    check('editor-global-params', '重力、命数、目标、连击与帧上限可编辑', () => {
      G.openEditor(createEmptyTable()); const ok = G.editor.setSettings({ gravity: 900, balls: 4, goalScore: 2300, goalRings: 1, goalTargets: 1, comboWindow: 170, comboCap: 5, maxFrames: 1500 }); const s = G.editor.level.settings;
      return ok && s.gravity === 900 && s.balls === 4 && s.goalScore === 2300 && s.comboWindow === 170 && s.comboCap === 5 && s.maxFrames === 1500;
    });
    check('editor-schema-ids', 'schema 拒绝重复 id、未知字段和缺失发射器', () => {
      const duplicate = createEmptyTable(); duplicate.components.push({ ...duplicate.components[0] }); let a = false; try { validateSchema(duplicate); } catch (e) { a = /重复/.test(e.message); }
      const unknown = createEmptyTable(); unknown.components[0].cheat = true; let b = false; try { validateSchema(unknown); } catch (e) { b = /未知字段/.test(e.message); }
      const missing = createEmptyTable(); missing.components = missing.components.filter(c => c.type !== 'launcher'); let c = false; try { validateSchema(missing); } catch (e) { c = /发射器/.test(e.message); } return a && b && c;
    });
    check('editor-flipper-swept-bounds', 'schema 检查挡板完整扫掠弧而非仅端点', () => {
      const table = createEmptyTable(), f = table.components.find(c => c.type === 'flipper'); Object.assign(f, { x: 100, y: 70, length: 80, rest: 0, active: -180 });
      try { validateSchema(table); return false; } catch (e) { return /边界/.test(e.message); }
    });
    check('editor-same-sampler', '自定义验证与官方采样使用同一生产物理', () => { G.openEditor(OFFICIAL_TABLES[0]); const r = G.editor.validate(); return r.ok && r.result.status === 'win' && r.result.frames === officialResults[0].frames && equal(r.result.events, officialResults[0].events); });
    check('editor-timeout-honesty', '编辑器未找到结果保留诚实上限说明', () => { G.openEditor(falling()); const r = G.editor.validate({ maxSamples: 1, maxFrames: 1 }); return !r.ok && r.status === 'timeout' && /不是不可解证明/.test(r.message); });
    check('editor-immediate-toggle', '即时验证开关在编辑后调用同一采样器', () => { G.openEditor(OFFICIAL_TABLES[0]); G.editor.setImmediateTest(true); G.editor.rename('即时弹台'); const message = document.getElementById('validation-text').textContent; G.editor.setImmediateTest(false); return /真实物理采样通过/.test(message); });
    check('editor-noop-redo', '空删除不清空重做栈', () => {
      G.openEditor(createEmptyTable()); G.editor.place('target', 350, 200); G.editor.undo(); const before = G.editor.redoStack.length, canvas = document.getElementById('game'), rect = canvas.getBoundingClientRect(), p = { clientX: rect.left + 590 * rect.width / WIDTH, clientY: rect.top + 800 * rect.height / HEIGHT };
      G.editor.setTool('erase'); canvas.dispatchEvent(new PointerEvent('pointerdown', { ...p, bubbles: true, pointerId: 91, button: 0, buttons: 1 })); window.dispatchEvent(new PointerEvent('pointerup', { ...p, bubbles: true, pointerId: 91, button: 0, buttons: 0 })); return before === 1 && G.editor.redoStack.length === before && G.editor.redo();
    });
    check('editor-outside-release', '画布外释放结束拖动且后续移动不误改', () => {
      G.openEditor(createEmptyTable()); const canvas = document.getElementById('game'), rect = canvas.getBoundingClientRect(), point = (x, y) => ({ clientX: rect.left + x * rect.width / WIDTH, clientY: rect.top + y * rect.height / HEIGHT });
      G.editor.setTool('select'); const src = G.editor.level.components.find(c => c.type === 'launcher'); canvas.dispatchEvent(new PointerEvent('pointerdown', { ...point(src.x, src.y), bubbles: true, pointerId: 92, button: 0, buttons: 1 }));
      canvas.dispatchEvent(new PointerEvent('pointermove', { ...point(520, 700), bubbles: true, pointerId: 92, button: 0, buttons: 1 })); window.dispatchEvent(new PointerEvent('pointerup', { ...point(-20, -20), bubbles: true, pointerId: 92, button: 0, buttons: 0 }));
      const x = G.editor.level.components.find(c => c.type === 'launcher').x; canvas.dispatchEvent(new PointerEvent('pointermove', { ...point(450, 650), bubbles: true, pointerId: 92, button: 0, buttons: 0 })); return G.editor.drag === null && x === 520 && G.editor.level.components.find(c => c.type === 'launcher').x === 520;
    });
    check('editor-test-toggle', '立即测试与返回编辑器状态分离', () => { G.openEditor(createEmptyTable('独立弹台')); const tested = G.test() && G.state().mode === 'play' && G.state().testing; G.openEditor(); return tested && G.state().mode === 'editor' && G.editor.level.name === '独立弹台' && G.state().status === 'none'; });

    G.openEditor(createEmptyTable('槽位弹台'));
    check('slot-three-save', '三个本地槽位均可保存并重读', () => { for (let i = 0; i < 3; i++) G.storage.saveSlot(i, G.editor.level, `槽位${i + 1}`); return G.storage.readSlots().every((s, i) => s.name === `槽位${i + 1}` && s.table.reference === null); });
    check('slot-overwrite', '槽位覆盖写入新蓝图', () => { G.editor.rename('覆盖弹台'); G.storage.saveSlot(0, G.editor.level); return G.storage.readSlots()[0].table.name === '覆盖弹台'; });
    check('slot-rename', '槽位重命名同步蓝图名称', () => { G.storage.renameSlot(0, '改名弹台'); const s = G.storage.readSlots()[0]; return s.name === '改名弹台' && s.table.name === '改名弹台'; });
    check('slot-load', '槽位载入进入独立编辑状态', () => { G.openEditor(G.storage.loadSlot(0)); return G.editor.level.name === '改名弹台' && G.state().mode === 'editor'; });
    check('slot-delete', '三个槽位均可删除', () => { for (let i = 0; i < 3; i++) G.storage.deleteSlot(i); return G.storage.readSlots().every(s => s === null); });
    check('pause-freeze', '暂停冻结物理，继续后恢复', () => { G.load(0); G.launch(); G.upd(5); G.togglePause(true); const frame = G.state().frame; G.upd(20); const frozen = G.state().frame === frame; G.togglePause(false); G.upd(2); return frozen && G.state().frame === frame + 2; });
    check('audio-state', '音频静音、模式切换且自测不创建上下文', () => { const initially = G.audio.state().muted; G.audio.setMode('play'); const play = G.audio.state().mode === 'play'; G.audio.setMode('editor'); return initially && play && G.audio.state().mode === 'editor' && !G.audio.state().created && G.audio.state().noAuto; });
    check('touch-flippers-launch', '触屏左右挡板与发射按钮产生断言状态变化', () => {
      G.load(0); const left = document.querySelector('[data-action="left"]'), right = document.querySelector('[data-action="right"]'), launch = document.querySelector('[data-action="launch"]');
      left.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 77, pointerType: 'touch' })); const l = G.state().flippers.left; left.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 77, pointerType: 'touch' }));
      right.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 78, pointerType: 'touch' })); const r = G.state().flippers.right; right.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 78, pointerType: 'touch' }));
      launch.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 79, pointerType: 'touch' })); launch.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 79, pointerType: 'touch' })); G.upd(4);
      return G.touchBound && l && r && !G.state().flippers.left && !G.state().flippers.right && G.state().ballsUsed === 1 && G.state().balls[0].y < 730;
    });
    check('restart-reset', '重开重置帧数、分数、目标、连击与弹球', () => { G.load(0); G.launch(); G.upd(30); G.restart(); const s = G.state(); return s.frame === 0 && s.score === 0 && s.ringCount === 0 && s.targetCount === 0 && s.ballsUsed === 0 && s.balls.length === 0 && s.combo === 0; });
    check('share-modal-flow', '导出/导入弹窗完成完整 UI 往返', () => {
      G.openEditor(createEmptyTable('弹窗弹台')); const code = G.share.export(), shown = !!code && !document.getElementById('modal-backdrop').classList.contains('hidden') && document.getElementById('export-code').value === code;
      document.getElementById('modal-close').click(); G.share.import(); document.getElementById('import-code').value = code; document.getElementById('import-confirm').click(); return shown && G.editor.level.name === '弹窗弹台' && G.share.encode(G.editor.level) === code && document.getElementById('modal-backdrop').classList.contains('hidden');
    });
    check('report-complete-sequence', '通关上报 ready → progress → complete', () => {
      const frames = []; G.setReportTarget(f => frames.push(f)); G.load(0); G.startReference(); G.upd(500); G.setReportTarget(null); const kinds = frames.map(f => f.kind);
      return kinds[0] === 'ready' && kinds.at(-1) === 'complete' && kinds.includes('progress') && kinds.indexOf('progress') < kinds.length - 1 && frames.at(-1).progress === 100 && Number.isInteger(frames.at(-1).score);
    });
    check('bridge-aliases', '平台 home/share 与全部别名存在', () => { const names = G.bridge.names(); return names.clickMore === 'function' && names.dp_share === 'function' && names.play68_share === 'function' && names.goHome === 'function' && 'handleGlobalShare' in names; });
    check('storage-prefix', '测试新增本地键全部使用 plw 唯一前缀', () => { for (let i = 0; i < localStorage.length; i++) { const key = localStorage.key(i); if (!originalKeys.has(key) && !key.startsWith('plw')) return false; } return true; });
    check('network-zero', '__NET 审计外网请求为零', () => window.__NET.external === 0 && window.__NET.requests.every(r => !r.external));
    G.load(0); G.launch(); const frozenFrame = G.state().frame; await nap(); await nap();
    check('no-auto-rAF', 'MessageChannel 等待期间 noAuto 实际帧不变', () => G.state().frame === frozenFrame && G.state().noAuto && G.audio.state().noAuto);
    check('no-late-boot-errors', '全部交互后仍无启动或未捕获错误', () => G.err.length === 0);

    restoreStorage(); G.setReportTarget(null); G.showTitle(); document.title = originalTitle; finalCleanupDone = true;
    const storageRestored = localStorage.length === originalStorage.length && originalStorage.every(([key, value]) => localStorage.getItem(key) === value);
    check('final-title', '恢复全部 localStorage 原值、文档标题和标题画面', () => finalCleanupDone && storageRestored && document.title === originalTitle && G.state().mode === 'title' && !document.getElementById('title-screen').classList.contains('hidden'));
  } catch (error) {
    check('harness-error', '自测框架异常', () => { throw error; });
  } finally {
    if (!finalCleanupDone) { try { restoreStorage(); G.setReportTarget(null); G.showTitle(); document.title = originalTitle; } catch {} }
    window.__TEST.done = true; updateReport();
  }
  return window.__TEST;
}
