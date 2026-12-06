// In-page deterministic verification. The first executable statement disables real auto updates.
import { Machine, createEmptyLevel, cloneLevel, validateLevel, simulateMachine } from './physics.js';
import { OFFICIAL_LEVELS } from './levels.js';
import { encodeLevel, decodeLevel, checksum, bytesToBase64Url, base64UrlToBytes } from './share.js';
import { seedFromDate, getVariant, calculateStreak, recentDates, addUTCDate } from './daily.js';

const nap = () => new Promise(resolve => {
  const channel = new MessageChannel(); channel.port1.onmessage = () => { channel.port1.close(); channel.port2.close(); resolve(); }; channel.port2.postMessage(0);
});
const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const source = (id = 'S', x = 100, y = 50, vx = 0, vy = 0) => ({ id, type: 'source', x, y, vx, vy });
const light = (id = 'L', x = 900, y = 60, channel = 'A') => ({ id, type: 'light', x, y, r: 18, channel });
function fixture(components, settings = {}) {
  return { v: 1, id: 'fixture', name: '物理夹具', hint: '', settings: { gravity: 760, speed: 1, maxFrames: 600, marbleLimit: 4, ...settings }, components, requiredEvents: [] };
}

export async function runAutotest(G) {
  G.setNoAuto(true);
  const originalTitle = document.title, originalStorage = [];
  for (let i = 0; i < localStorage.length; i++) { const key = localStorage.key(i); originalStorage.push([key, localStorage.getItem(key)]); }
  const originalKeys = new Set(originalStorage.map(([key]) => key)), originalMute = localStorage.getItem('mrw.mute');
  G.audio.setMuted(true);
  const reportEl = document.getElementById('test-report'); reportEl.classList.remove('hidden');
  window.__TEST = { pass: 0, fail: 0, total: 0, results: [], done: false };
  const updateReport = () => {
    const t = window.__TEST; reportEl.textContent = `珠链工坊自测 ${t.pass}/${t.total} 通过 · ${t.fail} 失败${t.done ? ' · 完成' : ''}\n` + t.results.map(r => `${r.ok ? 'PASS' : 'FAIL'} ${r.id} ${r.name}${r.detail ? ` — ${r.detail}` : ''}`).join('\n'); reportEl.scrollTop = reportEl.scrollHeight;
  };
  function check(id, name, condition) {
    let ok = false, detail = '';
    try { const value = typeof condition === 'function' ? condition() : condition; ok = value === true; if (!ok && value !== false && value !== undefined) detail = String(value); }
    catch (error) { ok = false; detail = String(error && error.message || error); }
    const result = { id, ok, name }; if (detail) result.detail = detail; window.__TEST.results.push(result); window.__TEST.total++; window.__TEST[ok ? 'pass' : 'fail']++; updateReport(); return ok;
  }
  function restoreStorage() {
    localStorage.clear(); for (const [key, value] of originalStorage) localStorage.setItem(key, value); G.storage.reloadAll();
    if (originalMute === null && !originalKeys.has('mrw.mute')) G.audio.muted = false;
  }
  const falling = () => fixture([source(), light()]);
  let finalCleanupDone = false;
  try {
    // Mandatory first eight, in the required order.
    check('01-boot', '启动零报错', () => Array.isArray(G.err) && G.err === window.__BOOTERR && G.err.length === 0);
    G.load(0); G.start(); G.upd(120);
    check('02-finite', '推进 120 帧后弹珠、分数和事件数值有限', () => {
      const s = G.state(); return s.frame === 120 && s.marbles.every(m => ['x', 'y', 'vx', 'vy', 'r'].every(k => Number.isFinite(m[k]))) && Number.isFinite(s.score);
    });
    check('03-core-math', '核心数学：重力积分、固定帧计数、速度上限', () => {
      const level = falling(); level.settings.gravity = 600; const w = new Machine(level); w.releaseAll(); w.step(); const m = w.marbles[0];
      const integrated = Math.abs(m.y - (50 + (5 * .9999 + (5 * .9999 + 5) * .9999) / 120)) < 1e-9 && Math.abs(m.vy - (5 * .9999 + 5) * .9999) < 1e-9 && w.frame === 1;
      m.vx = 2000; m.vy = -2000; w.step(); return integrated && Math.hypot(m.vx, m.vy) <= 980.000001 && w.frame === 2;
    });
    check('04-economy', '计分系统：目标、时间和弹珠数量进入精确公式', () => {
      const r = simulateMachine(OFFICIAL_LEVELS[0]), expected = 1000 + Math.max(0, 2400 - Math.floor(r.frames / 3)) + 600;
      return r.status === 'win' && r.marblesReleased === 1 && r.score === expected && simulateMachine(OFFICIAL_LEVELS[0]).score === expected;
    });
    check('05-failure', '失败路径：弹珠离开边界产生真实 fail', () => {
      const r = simulateMachine(falling()); return r.status === 'fail' && r.events.some(e => e.type === 'marbleLost') && r.goalFrames.L === -1;
    });
    check('06-win', '胜利路径：生产机关真实运行至 complete', () => {
      G.load(0); G.start(); G.upd(700); const s = G.state(); return s.status === 'won' && s.goals === 1 && s.frame > 300 && s.events.some(e => e.type === 'trigger') && s.events.some(e => e.type === 'goal');
    });
    check('07-report-sequence', '上报帧序 ready → progress → gameOver', () => {
      const frames = []; G.setReportTarget(frame => frames.push(frame)); G.load(falling()); G.start(); G.upd(220); G.setReportTarget(null);
      return equal(frames.map(f => f.kind), ['ready', 'progress', 'gameOver']) && Number.isInteger(frames[1].score) && frames[2].reason === 'lost';
    });
    check('08-best-storage', 'best 纪录写入、重读并恢复原值', () => {
      const raw = localStorage.getItem('mrw.best'); G.storage.setBest('autotest', 123456, 100, 1); const loaded = G.storage.loadBest();
      const wrote = loaded.autotest?.score === 123456 && loaded.autotest.frames === 100 && G.storage.getBest('autotest') === 123456;
      if (raw === null) localStorage.removeItem('mrw.best'); else localStorage.setItem('mrw.best', raw); G.storage.loadBest();
      return wrote && localStorage.getItem('mrw.best') === raw;
    });

    check('09-input-simulation', '输入模拟生效：G.press 释放并推进真实弹珠', () => {
      G.load(0); const accepted = G.press('Space'); G.upd(8); const s = G.state(), src = s.level.components.find(c => c.type === 'source');
      return accepted && s.running && s.released === 1 && s.frame === 8 && Math.hypot(s.marbles[0].x - src.x, s.marbles[0].y - src.y) > 2;
    });
    const shareLevel = cloneLevel(OFFICIAL_LEVELS[19]), shareCode = encodeLevel(shareLevel);
    check('10-share-roundtrip', '分享码全部支持字段精确往返', () => equal(decodeLevel(shareCode), shareLevel));
    check('11-share-payload-tamper', '拒绝载荷篡改并给出中文校验错误', () => {
      const match = /^(LGW1-marblerelay-)([A-Za-z0-9_-]+)-([A-Za-z0-9_-]{4})$/.exec(shareCode), payload = match[2], i = Math.min(30, payload.length - 1), changed = payload.slice(0, i) + (payload[i] === 'A' ? 'B' : 'A') + payload.slice(i + 1);
      try { decodeLevel(match[1] + changed + '-' + match[3]); return false; } catch (e) { return e.code === 'CHECKSUM' && /校验和|篡改/.test(e.message); }
    });
    check('12-share-checksum-tamper', '拒绝校验和篡改', () => {
      const changed = shareCode.slice(0, -1) + (shareCode.endsWith('A') ? 'B' : 'A'); try { decodeLevel(changed); return false; } catch (e) { return e.code === 'CHECKSUM'; }
    });
    check('13-share-namespace-tamper', '拒绝命名空间篡改', () => {
      try { decodeLevel(shareCode.replace('LGW1-marblerelay-', 'LGW1-other-')); return false; } catch (e) { return e.code === 'NAMESPACE' && /命名空间错误/.test(e.message); }
    });
    check('13b-share-canonical', '拒绝校验正确但带空白的非规范 JSON', () => {
      const match = /^(LGW1-marblerelay-)([A-Za-z0-9_-]+)-([A-Za-z0-9_-]{4})$/.exec(shareCode), json = new TextDecoder().decode(base64UrlToBytes(match[2])), spaced = `{ ${json.slice(1, -1)} }`, payload = bytesToBase64Url(new TextEncoder().encode(spaced));
      try { decodeLevel(`${match[1]}${payload}-${checksum(payload)}`); return false; } catch (e) { return e.code === 'CANONICAL'; }
    });

    const officialResults = [];
    for (let i = 0; i < OFFICIAL_LEVELS.length; i++) {
      const level = OFFICIAL_LEVELS[i], result = simulateMachine(level); officialResults.push(result);
      check(`official-${String(i + 1).padStart(2, '0')}`, `官方 ${i + 1}「${level.name}」真实物理与必需事件完整`, () => result.status === 'win' && result.frames > 0 && result.requiredEventsSatisfied && Object.values(result.goalFrames).every(f => f > 0) && result.events.some(e => e.type === 'goal'));
      if (i % 4 === 3) await nap();
    }
    check('official-all', '全部20官办机关全部可解', () => officialResults.length === 20 && officialResults.every(r => r.status === 'win' && r.requiredEventsSatisfied));
    check('official-determinism', '全部官方机关完整事件序列、目标帧和分数确定性一致', () => OFFICIAL_LEVELS.every((level, i) => {
      const r = simulateMachine(level), a = officialResults[i]; return equal([r.status, r.frames, r.goalFrames, r.events, r.score], [a.status, a.frames, a.goalFrames, a.events, a.score]);
    }));

    check('daily-seed-pure', '每日种子纯函数稳定且严格拒绝非法 UTC 日期', () => {
      const date = '2024-02-29', seed = seedFromDate(date), a = getVariant(date), b = getVariant(date);
      const randomA = G.daily.prng(seed), randomB = G.daily.prng(seed), sequenceStable = [0, 1, 2, 3].every(() => randomA() === randomB());
      const invalid = ['2023-02-29', '2024-02-30', '2024-04-31', '2024-1-01', '2024/01/01', ' 2024-01-01', '2024-01-01T00:00:00Z', ''];
      return Number.isInteger(seed) && seed >= 0 && seed <= 0xffffffff && equal(a, b) && sequenceStable && invalid.every(value => {
        try { seedFromDate(value); return false; } catch (error) { return error.code === 'DAILY_DATE'; }
      });
    });
    check('daily-double-date', '两个指定日期产生不同种子及不同机关或实际修正', () => {
      const a = getVariant('2026-12-04'), b = getVariant('2026-12-05');
      return a.seed !== b.seed && !equal(a, b) && (a.levelIndex !== b.levelIndex || a.modifier.id !== b.modifier.id);
    });
    check('daily-start-variant', '实际每日开始载入所选机关、计分/时间/视觉修正且模拟数据不变', () => {
      const date = '2026-12-05', expected = getVariant(date), started = G.daily.start(date), state = G.state(), panel = document.getElementById('daily-session').textContent;
      const simulationUnchanged = equal(state.level, OFFICIAL_LEVELS[expected.levelIndex]);
      const visible = panel.includes(`${date} UTC`) && panel.includes(expected.seedHex) && panel.includes(expected.levelName) && panel.includes(expected.modifier.label) && panel.includes(expected.modifier.targetSeconds.toFixed(1));
      const loaded = state.mode === 'play' && state.running && state.currentOfficial === expected.levelIndex && state.level.id === expected.levelId && equal(started, expected) && equal(state.daily, expected);
      const themed = document.getElementById('stage-wrap').dataset.dailyTheme === expected.modifier.theme; G.showTitle();
      return loaded && simulationUnchanged && visible && themed;
    });
    check('daily-calendar-streak', 'UTC 日历跨闰日连续 streak、断档与最近周计算正确', () => {
      const dates = ['2024-02-27', '2024-02-28', '2024-02-29', '2024-03-01'];
      return calculateStreak(dates, '2024-03-01') === 4 && calculateStreak(dates, '2024-03-02') === 4 &&
        calculateStreak(['2024-02-27', '2024-02-28', '2024-03-01'], '2024-03-01') === 1 &&
        equal(recentDates('2024-03-01', 3), ['2024-02-28', '2024-02-29', '2024-03-01']) &&
        addUTCDate('2023-12-31', 1) === '2024-01-01' && addUTCDate('2024-02-29', 1) === '2024-03-01';
    });
    check('daily-genuine-completion', '每日未模拟不打卡，真实必需事件接力写 best、日历、streak 并可重读', () => {
      const date = G.daily.today();
      localStorage.setItem('mrw.daily', JSON.stringify({ version: 1, dates: [] })); localStorage.setItem('mrw.dailyBest', '{}'); G.daily.reload();
      const variant = G.daily.start(date); G.stop(); G.upd(30);
      const unplayedClean = G.state().frame === 0 && !G.daily.state().dates.includes(date) && !G.daily.state().best[date];
      G.restart(); G.start(); G.upd(OFFICIAL_LEVELS[variant.levelIndex].settings.maxFrames * 2 + 600);
      const completedState = G.state(), progress = G.daily.state();
      const storedDates = JSON.parse(localStorage.getItem('mrw.daily') || '{}').dates || [], storedBest = JSON.parse(localStorage.getItem('mrw.dailyBest') || '{}')[date];
      const scoreApplied = completedState.score === Math.round(completedState.baseScore * variant.modifier.scoreMultiplier);
      const marked = completedState.status === 'won' && completedState.goals === completedState.totalGoals && completedState.events.some(event => event.type === 'goal') && equal(progress.dates, [date]) && equal(storedDates, [date]) && !!storedBest && storedBest.seed === variant.seed && storedBest.levelIndex === variant.levelIndex && storedBest.score === completedState.score && storedBest.frames === completedState.frame;
      G.daily.reload(); const calendarMarked = G.daily.calendar(date).find(day => day.date === date)?.complete; G.showTitle();
      const cell = document.querySelector(`.daily-day[data-date="${date}"]`), streak = G.daily.state().streak, cellDone = !!cell?.classList.contains('done');
      const bestVisible = !!storedBest && document.getElementById('daily-best').textContent.includes(String(storedBest.score));
      return unplayedClean && marked && scoreApplied && calendarMarked && streak === 1 && cellDone && bestVisible;
    });

    check('physics-gravity', '重力参数真实改变固定步长落体位移', () => {
      const low = new Machine(falling()), highLevel = falling(); highLevel.settings.gravity = 1200; const high = new Machine(highLevel); low.releaseAll(); high.releaseAll();
      for (let i = 0; i < 20; i++) { low.step(); high.step(); } return high.marbles[0].y > low.marbles[0].y + 20 && high.marbles[0].vy > low.marbles[0].vy;
    });
    check('physics-ramp-collision', '斜坡线段碰撞承托并反射弹珠', () => {
      const ramp = { id: 'R', type: 'ramp', x: 100, y: 150, length: 220, angle: 0 }, w = new Machine(fixture([source(), ramp, light()])); w.releaseAll(); let bounced = false;
      for (let i = 0; i < 90; i++) { w.step(); if (w.frameEvents.some(e => e.type === 'rampHit') && w.marbles[0].vy < 0) bounced = true; }
      const m = w.marbles[0]; return bounced && m.y < 150 && Math.abs(m.y - 140.5) < .1 && w.events.some(e => e.type === 'rampHit');
    });
    check('physics-gear-impulse', '旋转齿轮接触施加切向冲量', () => {
      const gear = { id: 'G', type: 'gear', x: 100, y: 120, r: 30, speed: 2.4, dir: 1, angle: 0, link: '' }, w = new Machine(fixture([source(), gear, light()])); w.releaseAll(); let maxVx = 0;
      for (let i = 0; i < 80; i++) { w.step(); maxVx = Math.max(maxVx, w.marbles[0].vx); } return maxVx > 40 && w.events.some(e => e.type === 'gearHit' && e.impact > 0);
    });
    check('physics-belt-transport', '皮带表面速度真实输送弹珠', () => {
      const belt = { id: 'B', type: 'belt', x: 200, y: 150, length: 300, angle: 0, speed: 100, dir: 1, channel: '' }, w = new Machine(fixture([source('S', 70, 50), belt, light()])); w.releaseAll();
      for (let i = 0; i < 100; i++) w.step(); return w.marbles[0].x > 150 && w.events.some(e => e.type === 'beltContact');
    });
    check('physics-trigger-link', '触发接触按 trigger → light → goal 顺序执行', () => {
      const trigger = { id: 'T', type: 'trigger', x: 100, y: 100, r: 16, channel: 'A', link: 'L' }, r = simulateMachine(fixture([source(), trigger, light('L', 150, 60)])), types = r.events.map(e => e.type);
      return r.status === 'win' && types.indexOf('trigger') >= 0 && types.indexOf('trigger') < types.indexOf('light') && types.indexOf('light') < types.indexOf('goal');
    });
    check('goal-light', '点灯目标只能由命名频道接触链完成', () => {
      const trigger = { id: 'T', type: 'trigger', x: 100, y: 100, r: 16, channel: 'A', link: 'L' }, r = simulateMachine(fixture([source(), trigger, light('L', 150, 60)])); return r.status === 'win' && r.goalFrames.L === 16 && r.events.find(e => e.type === 'goal').cause === 'trigger:T';
    });
    check('goal-target', '靶心目标由真实弹珠撞击完成', () => {
      const target = { id: 'X', type: 'target', x: 100, y: 120, r: 25 }, r = simulateMachine(fixture([source(), target])); return r.status === 'win' && r.events.some(e => e.type === 'targetHit' && e.impact > 4) && r.events.find(e => e.type === 'goal').cause === 'marble-impact';
    });
    check('goal-bin', '运输箱要求真实进入并连续保持', () => {
      const bin = { id: 'N', type: 'bin', x: 100, y: 140, w: 90, h: 90, hold: 20 }, r = simulateMachine(fixture([source(), bin])), enter = r.events.find(e => e.type === 'binEnter');
      return r.status === 'win' && enter && r.goalFrames.N === enter.frame + 19 && r.events.find(e => e.type === 'goal').cause === 'contained:M1';
    });
    check('belt-channel-activation', '频道触发器启动皮带且表面速度由零变为设定值', () => {
      const trigger = { id: 'T', type: 'trigger', x: 100, y: 100, r: 16, channel: 'A', link: 'B' }, belt = { id: 'B', type: 'belt', x: 200, y: 180, length: 300, angle: 0, speed: 110, dir: 1, channel: 'A' }, target = { id: 'X', type: 'target', x: 900, y: 400, r: 25 };
      const w = new Machine(fixture([source(), trigger, belt, target])); const before = w.beltVelocity(belt); w.releaseAll();
      for (let i = 0; i < 80; i++) w.step(); return before === 0 && w.channels.has('A') && w.beltVelocity(belt) === 110 && w.events.some(e => e.type === 'beltOn') && w.events.some(e => e.type === 'beltContact');
    });
    check('gate-channel-activation', '实体闸门由真实触发频道打开', () => {
      const trigger = { id: 'T', type: 'trigger', x: 100, y: 100, r: 16, channel: 'A', link: 'D' }, gate = { id: 'D', type: 'gate', x: 100, y: 180, length: 80, angle: 0, channel: 'A' }, r = simulateMachine(fixture([source(), trigger, gate, light('L', 900, 60, 'Z')]));
      return r.events.some(e => e.type === 'gateOpen' && e.component === 'D') && r.status === 'fail';
    });
    check('release-after-loss', '丢失后剩余弹珠可继续释放并恢复运行', () => {
      const w = new Machine(falling()); w.release(); while (w.status !== 'lost') w.step(); const failed = w.status === 'lost' && w.released === 1, next = w.release();
      return failed && !!next && w.status === 'running' && w.released === 2 && w.marbles.filter(m => m.alive).length === 1;
    });
    check('release-after-loss-ui', 'gameOver 后释放按钮恢复机械并隐藏结算', () => {
      G.load(falling()); G.start(); G.upd(220); const failed = G.state().status === 'lost' && !document.getElementById('result-screen').classList.contains('hidden'), released = G.release();
      return failed && released && G.state().status === 'running' && G.state().released === 2 && document.getElementById('result-screen').classList.contains('hidden');
    });
    check('simulation-timeout', '有界模拟返回 timeout 而非伪造成功或失败', () => {
      const ramp = { id: 'R', type: 'ramp', x: 100, y: 150, length: 220, angle: 0 }, r = simulateMachine(fixture([source(), ramp, light()]), { maxFrames: 60 }); return r.status === 'timeout' && r.frames === 60 && r.goalFrames.L === -1;
    });
    check('live-timeout-gameOver', '实时壳的有界超时进入结果面板并上报 gameOver', () => {
      const ramp = { id: 'R', type: 'ramp', x: 100, y: 150, length: 220, angle: 0 }, level = fixture([source(), ramp, light()]), frames = []; level.settings.maxFrames = 60; G.setReportTarget(f => frames.push(f));
      G.load(level); G.start(); G.upd(70); G.setReportTarget(null);
      return G.state().status === 'timeout' && G.state().frame === 60 && !document.getElementById('result-screen').classList.contains('hidden') && frames.map(f => f.kind).join(',') === 'ready,progress,gameOver' && frames.at(-1).reason === 'timeout';
    });

    G.openEditor(createEmptyLevel('自测机械')); G.editor.level.id = 'autotest';
    check('editor-place', '编辑器放置构件并生成唯一 id', () => { const n = G.editor.level.components.length; return G.editor.place('target', 500, 100) && G.editor.level.components.length === n + 1 && new Set(G.editor.level.components.map(c => c.id)).size === n + 1; });
    check('editor-delete', '编辑器删除选中和指定构件', () => { const n = G.editor.level.components.length; return G.editor.delete(G.editor.selected) && G.editor.level.components.length === n - 1; });
    let editIndex;
    check('editor-drag', '选择并拖动构件改变坐标', () => {
      G.editor.place('gear', 400, 100); editIndex = G.editor.selected; return G.editor.move(editIndex, 450, 115) && G.editor.level.components[editIndex].x === 450 && G.editor.level.components[editIndex].y === 115;
    });
    check('editor-undo', '撤销恢复拖动前坐标', () => G.editor.undo() && G.editor.level.components[editIndex].x === 400);
    check('editor-redo', '重做恢复拖动后坐标', () => G.editor.redo() && G.editor.level.components[editIndex].x === 450);
    check('editor-rotate', '斜坡、齿轮和皮带均可旋转', () => {
      G.openEditor(createEmptyLevel()); const results = [];
      for (const type of ['ramp', 'gear', 'belt']) { G.editor.selected = G.editor.level.components.findIndex(c => c.type === type); const old = G.editor.selectedComponent().angle; results.push(G.editor.rotateSelected(15) && G.editor.selectedComponent().angle !== old); }
      return results.every(Boolean);
    });
    check('editor-params', '齿轮、皮带、触发器和全局参数有界修改', () => {
      G.openEditor(createEmptyLevel()); let i = G.editor.level.components.findIndex(c => c.type === 'gear'); G.editor.selected = i; G.editor.updateSelected({ speed: 3.5, dir: -1, angle: 30 });
      const gearOK = G.editor.level.components[i].speed === 3.5 && G.editor.level.components[i].dir === -1;
      i = G.editor.level.components.findIndex(c => c.type === 'belt'); G.editor.selected = i; G.editor.updateSelected({ speed: 125, dir: -1 }); const beltOK = G.editor.level.components[i].speed === 125 && G.editor.level.components[i].dir === -1;
      G.editor.setSettings({ gravity: 900, speed: 1.25, maxFrames: 1800, marbleLimit: 5 }); return gearOK && beltOK && G.editor.level.settings.gravity === 900 && G.editor.level.settings.speed === 1.25 && G.editor.level.settings.marbleLimit === 5;
    });
    check('editor-schema-ids', '验证拒绝重复 id 和缺失弹珠源/目标', () => {
      const duplicate = createEmptyLevel(); duplicate.components.push({ ...duplicate.components[0] }); let duplicateRejected = false; try { validateLevel(duplicate); } catch (e) { duplicateRejected = /重复/.test(e.message); }
      const noSource = createEmptyLevel(); noSource.components = noSource.components.filter(c => c.type !== 'source'); let sourceRejected = false; try { validateLevel(noSource); } catch (e) { sourceRejected = /弹珠源/.test(e.message); }
      const noGoal = createEmptyLevel(); noGoal.components = noGoal.components.filter(c => c.type !== 'light'); let goalRejected = false; try { validateLevel(noGoal); } catch (e) { goalRejected = /目标/.test(e.message); } return duplicateRejected && sourceRejected && goalRejected;
    });
    check('editor-schema-references', '验证拒绝损坏的齿轮/触发器引用与越界构件', () => {
      const badRef = createEmptyLevel(); badRef.components.find(c => c.type === 'gear').link = 'NOPE'; let refRejected = false; try { validateLevel(badRef); } catch (e) { refRejected = /引用/.test(e.message); }
      const outside = createEmptyLevel(); outside.components.find(c => c.type === 'source').x = 999; let boundRejected = false; try { validateLevel(outside); } catch (e) { boundRejected = /坐标|边界/.test(e.message); } return refRejected && boundRejected;
    });
    check('editor-component-cap', '验证执行构件数量上限', () => {
      const level = createEmptyLevel(); for (let i = 0; i < 40; i++) level.components.push({ ...level.components.find(c => c.type === 'ramp'), id: `RR${i}` });
      try { validateLevel(level); return false; } catch (e) { return /斜坡最多 40/.test(e.message); }
    });
    check('editor-same-simulator', '编辑器验证直接调用生产模拟器', () => { G.openEditor(OFFICIAL_LEVELS[0]); const result = G.editor.validate(); return result.ok && result.result.status === 'win' && result.result.frames === officialResults[0].frames && equal(result.result.goalFrames, officialResults[0].goalFrames); });
    check('editor-timeout-honesty', '验证超时明确声明不是数学不可解证明', () => {
      const ramp = { id: 'R', type: 'ramp', x: 100, y: 150, length: 220, angle: 0 }; G.openEditor(fixture([source(), ramp, light()])); const result = G.editor.validate({ maxFrames: 60 });
      return !result.ok && result.status === 'timeout' && /不等于数学上的不可解证明/.test(result.message);
    });
    check('editor-immediate-toggle', '即时验证开关在编辑后调用同一模拟器', () => {
      G.openEditor(createEmptyLevel('即时机械')); G.editor.setImmediateTest(true); G.editor.rename('即时机械已改'); const message = document.getElementById('validation-text').textContent; G.editor.setImmediateTest(false); return /真实物理验证通过/.test(message);
    });
    check('editor-noop-redo', '空删除操作不清空重做栈', () => {
      G.openEditor(createEmptyLevel()); G.editor.place('target', 500, 100); G.editor.undo(); const before = G.editor.redoStack.length, canvas = document.getElementById('game'), rect = canvas.getBoundingClientRect();
      const p = { clientX: rect.left + 900 * rect.width / 960, clientY: rect.top + 500 * rect.height / 540 };
      G.editor.setTool('erase'); canvas.dispatchEvent(new PointerEvent('pointerdown', { ...p, bubbles: true, pointerId: 91, button: 0, buttons: 1 })); window.dispatchEvent(new PointerEvent('pointerup', { ...p, bubbles: true, pointerId: 91, button: 0, buttons: 0 }));
      return before === 1 && G.editor.redoStack.length === before && G.editor.redo();
    });
    check('editor-outside-release', '画布外释放结束拖动且后续移动不误改', () => {
      G.openEditor(createEmptyLevel()); const canvas = document.getElementById('game'), rect = canvas.getBoundingClientRect(), point = (x, y) => ({ clientX: rect.left + x * rect.width / 960, clientY: rect.top + y * rect.height / 540 });
      G.editor.setTool('select'); const src = G.editor.level.components.find(c => c.type === 'source'); canvas.dispatchEvent(new PointerEvent('pointerdown', { ...point(src.x, src.y), bubbles: true, pointerId: 92, button: 0, buttons: 1 }));
      canvas.dispatchEvent(new PointerEvent('pointermove', { ...point(100, 80), bubbles: true, pointerId: 92, button: 0, buttons: 1 })); window.dispatchEvent(new PointerEvent('pointerup', { ...point(-20, -20), bubbles: true, pointerId: 92, button: 0, buttons: 0 }));
      const x = G.editor.level.components.find(c => c.type === 'source').x; canvas.dispatchEvent(new PointerEvent('pointermove', { ...point(200, 90), bubbles: true, pointerId: 92, button: 0, buttons: 0 }));
      return G.editor.drag === null && x === 100 && G.editor.level.components.find(c => c.type === 'source').x === 100;
    });
    check('editor-test-toggle', '立即测试与返回编辑器保持独立状态', () => {
      G.openEditor(createEmptyLevel('独立编辑')); const tested = G.test() && G.state().mode === 'play' && G.state().testing && G.state().running; G.openEditor(); return tested && G.state().mode === 'editor' && G.editor.level.name === '独立编辑' && G.state().status === 'none';
    });

    G.openEditor(createEmptyLevel('槽位机械'));
    check('slot-three-save', '三个槽位均可保存并重读', () => { for (let i = 0; i < 3; i++) G.storage.saveSlot(i, G.editor.level, `槽位${i + 1}`); return G.storage.readSlots().every((s, i) => s.name === `槽位${i + 1}`); });
    check('slot-overwrite', '槽位覆盖写入新机关', () => { G.editor.rename('覆盖机械'); G.storage.saveSlot(0, G.editor.level); return G.storage.readSlots()[0].level.name === '覆盖机械'; });
    check('slot-rename', '槽位重命名同步内部机关名称', () => { G.storage.renameSlot(0, '改名机械'); const s = G.storage.readSlots()[0]; return s.name === '改名机械' && s.level.name === '改名机械'; });
    check('slot-load', '槽位载入进入独立编辑状态', () => { G.openEditor(G.storage.readSlots()[0].level); return G.editor.level.name === '改名机械' && G.state().mode === 'editor'; });
    check('slot-delete', '三个槽位均可删除', () => { for (let i = 0; i < 3; i++) G.storage.deleteSlot(i); return G.storage.readSlots().every(s => s === null); });
    check('pause-freeze', '暂停冻结物理，继续后恢复', () => {
      G.load(0); G.start(); G.togglePause(true); const frame = G.state().frame; G.upd(20); const frozen = G.state().frame === frame; G.togglePause(false); G.upd(2); return frozen && G.state().frame === frame + 2;
    });
    check('stop-run', '停止冻结当前帧，运行可从同帧继续', () => {
      G.load(0); G.start(); G.upd(20); G.stop(); const f = G.state().frame; G.upd(10); const stopped = G.state().frame === f; G.start(); G.upd(2); return stopped && G.state().frame === f + 2;
    });
    check('audio-state', '音频静音、模式切换且自测不创建上下文', () => {
      const initially = G.audio.state().muted; G.audio.setMode('play'); const play = G.audio.state().mode === 'play'; G.audio.setMode('editor'); return initially && play && G.audio.state().mode === 'editor' && !G.audio.state().created && G.audio.state().noAuto;
    });
    check('touch-release-reset', '真实触屏指针按钮释放弹珠并重置', () => {
      G.load(0); const release = document.querySelector('[data-action="release"]'), reset = document.querySelector('[data-action="reset"]');
      release.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 77, pointerType: 'touch' })); G.upd(6); release.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 77, pointerType: 'touch' }));
      const released = G.state().released === 1 && G.state().frame === 6; reset.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 78, pointerType: 'touch' })); reset.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 78, pointerType: 'touch' }));
      return G.touchBound && released && G.state().frame === 0 && G.state().released === 0;
    });
    check('touch-run', '触屏运行按钮启动真实机械', () => {
      G.load(0); const run = document.querySelector('[data-action="run"]'); run.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 79, pointerType: 'touch' })); run.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 79, pointerType: 'touch' })); G.upd(3); return G.state().running && G.state().released === 1 && G.state().frame === 3;
    });
    check('restart-reset', '重开重置帧数、分数、目标与弹珠', () => {
      G.load(0); G.start(); G.upd(30); G.restart(); const s = G.state(); return s.frame === 0 && s.score === 0 && s.goals === 0 && s.released === 0 && !s.running && s.marbles.length === 0;
    });
    check('share-modal-flow', '导出/导入弹窗完成完整 UI 往返', () => {
      G.openEditor(createEmptyLevel('弹窗机械')); const code = G.share.export(), shown = !!code && !document.getElementById('modal-backdrop').classList.contains('hidden') && document.getElementById('export-code').value === code;
      document.getElementById('modal-close').click(); G.share.import(); document.getElementById('import-code').value = code; document.getElementById('import-confirm').click();
      return shown && G.editor.level.name === '弹窗机械' && G.share.encode(G.editor.level) === code && document.getElementById('modal-backdrop').classList.contains('hidden');
    });
    check('report-complete-sequence', '通关上报 ready → progress → complete', () => {
      const frames = []; G.setReportTarget(frame => frames.push(frame)); G.load(0); G.start(); G.upd(700); G.setReportTarget(null); const kinds = frames.map(f => f.kind);
      return kinds[0] === 'ready' && kinds.at(-1) === 'complete' && kinds.includes('progress') && kinds.indexOf('progress') < kinds.length - 1 && frames.at(-1).progress === 100 && Number.isInteger(frames.at(-1).score);
    });
    check('bridge-aliases', '平台 home/share 与别名存在', () => {
      const names = G.bridge.names(); return names.clickMore === 'function' && names.dp_share === 'function' && names.play68_share === 'function' && 'handleGlobalShare' in names;
    });
    check('storage-prefix', '测试新增本地键全部使用 mrw 唯一前缀', () => {
      for (let i = 0; i < localStorage.length; i++) { const key = localStorage.key(i); if (!originalKeys.has(key) && !key.startsWith('mrw')) return false; } return true;
    });
    check('network-zero', '__NET 审计外网请求为零', () => window.__NET.external === 0 && window.__NET.requests.every(r => !r.external));
    G.load(0); G.start(); const frozenFrame = G.state().frame; await nap(); await nap();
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
