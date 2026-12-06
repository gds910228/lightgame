// In-page deterministic verification. The first executable statement disables real auto updates.
import { PlatformWorld, createEmptyLevel, cloneLevel, replayReference, compressReference, findBuriedEntities } from './physics.js';
import { tolerance } from '../scripts/difficulty.mjs';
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
  for (let i = 0; i < localStorage.length; i++) { const key = localStorage.key(i); originalStorage.push([key, localStorage.getItem(key)]); }
  const originalKeys = new Set(originalStorage.map(([key]) => key));
  const originalMute = localStorage.getItem('lfw.mute');
  G.audio.setMuted(true);
  const reportEl = document.getElementById('test-report'); reportEl.classList.remove('hidden');
  window.__TEST = { pass: 0, fail: 0, total: 0, results: [], done: false };
  const updateReport = () => {
    const t = window.__TEST;
    reportEl.textContent = `跃铸工坊自测 ${t.pass}/${t.total} 通过 · ${t.fail} 失败${t.done ? ' · 完成' : ''}\n` + t.results.map(r => `${r.ok ? 'PASS' : 'FAIL'} ${r.id} ${r.name}${r.detail ? ` — ${r.detail}` : ''}`).join('\n');
    reportEl.scrollTop = reportEl.scrollHeight;
  };
  function check(id, name, condition) {
    let ok = false, detail = '';
    try {
      const value = typeof condition === 'function' ? condition() : condition;
      ok = value === true; if (!ok && value !== false && value !== undefined) detail = String(value);
    } catch (error) { ok = false; detail = String(error && error.message || error); }
    const result = { id, ok, name }; if (detail) result.detail = detail;
    window.__TEST.results.push(result); window.__TEST.total++; window.__TEST[ok ? 'pass' : 'fail']++; updateReport();
    return ok;
  }
  function restoreStorage() {
    localStorage.clear();
    for (const [key, value] of originalStorage) localStorage.setItem(key, value);
    if (G.storage.reloadAll) G.storage.reloadAll(); else { G.storage.loadBest(); G.audio.muted = originalMute === '1'; }
  }
  const blank = () => { const level = createEmptyLevel('自测蓝图'); level.id = 'autotest'; return level; };
  let finalCleanupDone = false;
  try {
    // Mandatory first eight, in the specified order.
    check('01-boot', '启动零报错', () => Array.isArray(G.err) && G.err === window.__BOOTERR && G.err.length === 0);
    G.load(0); G.upd(120);
    check('02-finite', '推进 120 帧后关键数值有限', () => {
      const s = G.state(), p = s.player;
      return ['x', 'y', 'vx', 'vy'].every(k => Number.isFinite(p[k])) && Number.isFinite(s.score) && s.frame === 120;
    });
    check('03-core-math', '核心机制数学：跳跃冲量、速度上限、固定帧计数', () => {
      const w = new PlatformWorld(blank()); w.step({}); w.step({ jump: true });
      const jump = w.player.vy === -blank().physics.jump + blank().physics.gravity / 60;
      for (let i = 0; i < 30; i++) w.step({ right: true });
      const speed = Math.abs(w.player.vx) <= w.level.physics.speed + 1e-8 && w.player.vx > 0;
      const before = w.frame; w.step({}); return jump && speed && w.frame === before + 1;
    });
    check('04-economy', '经济系统：金币收集精确增加 100 分', () => {
      const level = blank(); level.entities.push({ type: 'coin', x: 2, y: 19 });
      const w = new PlatformWorld(level); w.step({}); return w.coinCount === 1 && w.score === 100 && !w.coins.find(c => c.x === 2 * 24 + 6).alive;
    });
    check('05-failure', '失败路径：尖刺碰撞触发 gameOver 状态', () => {
      const level = blank(); level.entities.push({ type: 'spike', x: 2, y: 19 });
      const w = new PlatformWorld(level); w.step({}); return w.status === 'dead' && w.deathReason.includes('尖刺');
    });
    check('06-win', '胜利路径：抵达终点触发 complete', () => { G.load(0); return G.forceWin() && G.state().status === 'complete'; });
    check('07-report-sequence', '上报帧序 ready → progress → gameOver', () => {
      const frames = []; G.setReportTarget(frame => frames.push(frame)); G.load(0);
      G.setPlayer(6 * 24 + 6, 19 * 24 + 6); G.upd(1); G.forceFail(); G.setReportTarget(null);
      const kinds = frames.map(f => f.kind);
      return equal(kinds, ['ready', 'progress', 'gameOver']) && Number.isInteger(frames[1].score) && Number.isInteger(frames[2].progress);
    });
    check('08-best-storage', 'best 纪录写入、重读并恢复原值', () => {
      const raw = localStorage.getItem('lfw.best');
      G.storage.setBest('autotest', 123456); const loaded = G.storage.loadBest();
      const wrote = loaded.autotest === 123456 && G.storage.getBest('autotest') === 123456;
      if (raw === null) localStorage.removeItem('lfw.best'); else localStorage.setItem('lfw.best', raw);
      const restored = G.storage.loadBest(); const old = raw ? (JSON.parse(raw).autotest || 0) : 0;
      return wrote && G.storage.getBest('autotest') === old && (restored.autotest || 0) === old;
    });

    check('09-input-simulation', '输入模拟生效：G.press 推动玩家位置', () => {
      G.load(0); G.upd(2); const x = G.state().player.x; G.press('ArrowRight'); G.upd(10); const after = G.state().player.x; G.clearInputs(); return after > x + 5;
    });
    const shareLevel = cloneLevel(OFFICIAL_LEVELS[9]), shareCode = encodeLevel(shareLevel);
    check('10-share-roundtrip', '分享码合法往返且全部字段精确一致', () => equal(decodeLevel(shareCode), shareLevel));
    check('11-share-payload-tamper', '拒绝载荷篡改', () => {
      const match = /^(LGW1-leapforge-)([A-Za-z0-9_-]+)-([A-Za-z0-9_-]{4})$/.exec(shareCode);
      const payload = match[2], i = Math.min(20, payload.length - 1);
      const changed = payload.slice(0, i) + (payload[i] === 'A' ? 'B' : 'A') + payload.slice(i + 1);
      try { decodeLevel(match[1] + changed + '-' + match[3]); return false; } catch (e) { return e.code === 'CHECKSUM' && /校验和|篡改/.test(e.message); }
    });
    check('12-share-checksum-tamper', '拒绝校验和篡改', () => {
      const code = shareCode.slice(0, -1) + (shareCode.endsWith('A') ? 'B' : 'A');
      try { decodeLevel(code); return false; } catch (e) { return e.code === 'CHECKSUM'; }
    });
    check('13-share-namespace-tamper', '拒绝命名空间篡改并给出中文错误', () => {
      try { decodeLevel(shareCode.replace('LGW1-leapforge-', 'LGW1-other-')); return false; }
      catch (e) { return e.code === 'NAMESPACE' && /命名空间错误/.test(e.message); }
    });
    check('13b-share-canonical', '拒绝带空白但校验正确的非规范 JSON', () => {
      const match = /^(LGW1-leapforge-)([A-Za-z0-9_-]+)-([A-Za-z0-9_-]{4})$/.exec(shareCode);
      const text = new TextDecoder().decode(base64UrlToBytes(match[2]));
      const spaced = `{ ${text.slice(1, -1)} }`;
      const payload = bytesToBase64Url(new TextEncoder().encode(spaced));
      try { decodeLevel(`${match[1]}${payload}-${checksum(payload)}`); return false; } catch (e) { return e.code === 'CANONICAL'; }
    });

    // Every official reference is replayed through the exact production physics.
    const officialResults = [];
    for (let i = 0; i < OFFICIAL_LEVELS.length; i++) {
      const level = OFFICIAL_LEVELS[i], result = replayReference(level); officialResults.push(result);
      check(`official-${String(i + 1).padStart(2, '0')}`, `官方 ${i + 1}「${level.name}」参考输入真实物理抵达终点`, () => result.ok && result.frames > 0 && result.world.status === 'complete');
      if (i % 5 === 4) await nap();
    }
    check('official-all', '全部 60 官办关全部可解', () => OFFICIAL_LEVELS.length === 60 && officialResults.length === 60 && officialResults.every(result => result.ok && result.world.status === 'complete') && OFFICIAL_LEVELS.every((level, index) => level.id === `official-${String(index + 1).padStart(2, '0')}` && Array.isArray(level.ref)));
    check('official-entities-unburied', '官办关零嵌入实体：金币与机关都不藏在砖里', () =>
      OFFICIAL_LEVELS.every(level => findBuriedEntities(level).length === 0));
    check('official-coins-all-collected', '官办关参考路线金币收集率 100%', () =>
      officialResults.every((result, i) => result.ok && result.world.coinCount === OFFICIAL_LEVELS[i].entities.filter(e => e.type === 'coin').length));
    // In-page difficulty curve: act means of the forgiveness radius must fall strictly from act 1 to act 6 and
    // act 1 must allow at least 3× the noise of act 6. Per-level band membership is the Node audit's job
    // (scripts/audit-levels.mjs), which runs the same metric at its own calibrated sampling rate.
    const tolerances = [];
    for (let i = 0; i < OFFICIAL_LEVELS.length; i++) { tolerances.push(tolerance(OFFICIAL_LEVELS[i], { samples: 16 })); if (i % 5 === 4) await nap(); }
    check('difficulty-curve', '难度曲线：逐关容差为正且六幕均值严格递减、首幕 ≥ 3× 末幕', () => {
      const means = [0, 1, 2, 3, 4, 5].map(a => tolerances.slice(a * 10, a * 10 + 10).reduce((s, t) => s + t, 0) / 10);
      return tolerances.every(t => t > 0) && means.every((t, a) => a === 0 || t < means[a - 1]) && means[0] >= 3 * means[5];
    });
    check('daily-seed-pure', '每日种子纯函数稳定且严格拒绝非法 UTC 日期', () => {
      const date = '2024-02-29', seed = seedFromDate(date), a = getVariant(date), b = getVariant(date);
      const randomA = G.daily.prng(seed), randomB = G.daily.prng(seed);
      const sequenceStable = [0, 1, 2, 3].every(() => randomA() === randomB());
      const invalid = ['2023-02-29', '2024-02-30', '2024-1-01', '2024/01/01', ' 2024-01-01', '2024-01-01T00:00:00Z', ''];
      return Number.isInteger(seed) && seed >= 0 && seed <= 0xffffffff && equal(a, b) && sequenceStable && invalid.every(value => {
        try { seedFromDate(value); return false; } catch (error) { return error.code === 'DAILY_DATE'; }
      });
    });
    check('daily-double-date', '两个指定日期产生不同种子及不同关卡或实际修正', () => {
      const a = getVariant('2026-12-04'), b = getVariant('2026-12-05');
      return a.seed !== b.seed && !equal(a, b) && (a.levelIndex !== b.levelIndex || a.modifier.id !== b.modifier.id);
    });
    check('daily-start-variant', '实际每日开始载入所选 60 关变体、修正与 UTC 信息', () => {
      const date = '2031-05-17', expected = getVariant(date), started = G.daily.start(date), state = G.state();
      const panel = document.getElementById('daily-session').textContent;
      const physicsUnchanged = equal(state.level.physics, OFFICIAL_LEVELS[expected.levelIndex].physics);
      const visible = panel.includes(`${date} UTC`) && panel.includes(expected.seedHex) && panel.includes(expected.levelName) && panel.includes(expected.modifier.label);
      const loaded = state.mode === 'play' && state.currentOfficial === expected.levelIndex && state.level.id === expected.levelId && equal(started, expected) && equal(state.daily, expected);
      const themed = document.getElementById('stage-wrap').dataset.dailyTheme === expected.modifier.theme;
      G.showTitle(); return loaded && physicsUnchanged && visible && themed;
    });
    check('daily-calendar-streak', 'UTC 日历跨闰日连续 streak 与最近周计算正确', () => {
      const dates = ['2024-02-27', '2024-02-28', '2024-02-29', '2024-03-01'];
      return calculateStreak(dates, '2024-03-01') === 4 && calculateStreak(dates, '2024-03-02') === 4 &&
        calculateStreak(['2024-02-27', '2024-02-28', '2024-03-01'], '2024-03-01') === 1 &&
        equal(recentDates('2024-03-01', 3), ['2024-02-28', '2024-02-29', '2024-03-01']) &&
        addUTCDate('2023-12-31', 1) === '2024-01-01' && addUTCDate('2024-02-29', 1) === '2024-03-01';
    });
    check('daily-genuine-completion', '每日失败不打卡，真实参考输入通关写 best、日历、streak 并可重读', () => {
      const date = G.daily.today();
      // Isolate daily records only; the harness restores every original localStorage value at the end.
      localStorage.setItem('lfw.daily', JSON.stringify({ version: 1, dates: [] }));
      localStorage.setItem('lfw.dailyBest', '{}'); G.daily.reload();
      const variant = G.daily.start(date); G.forceFail();
      const failedClean = !G.daily.state().dates.includes(date) && !G.daily.state().best[date];
      G.restart(); document.getElementById('replay-btn').click();
      const frames = OFFICIAL_LEVELS[variant.levelIndex].ref.reduce((sum, run) => sum + run[1], 0);
      G.upd(frames + 900);
      const completedState = G.state(), progress = G.daily.state();
      const storedDates = JSON.parse(localStorage.getItem('lfw.daily') || '{}').dates || [];
      const storedBest = JSON.parse(localStorage.getItem('lfw.dailyBest') || '{}')[date];
      const scoreApplied = completedState.score === Math.round(completedState.baseScore * variant.modifier.scoreMultiplier);
      const marked = completedState.status === 'complete' && equal(progress.dates, [date]) && equal(storedDates, [date]) &&
        !!storedBest && storedBest.seed === variant.seed && storedBest.levelIndex === variant.levelIndex && storedBest.score === completedState.score;
      G.daily.reload(); const calendarMarked = G.daily.calendar(date).find(day => day.date === date)?.complete;
      G.showTitle();
      const cell = document.querySelector(`.daily-day[data-date="${date}"]`);
      return failedClean && marked && scoreApplied && calendarMarked && G.daily.state().streak === 1 && !!cell?.classList.contains('done');
    });

    check('terrain-solid', '实体与悬崖图块阻挡水平移动', () => {
      const level = blank(); level.tiles[19] = level.tiles[19].slice(0, 5) + 'C' + level.tiles[19].slice(6);
      const w = new PlatformWorld(level); for (let i = 0; i < 100; i++) w.step({ right: true });
      return w.player.x + w.player.w <= 5 * 24 + 0.001 && w.player.vx === 0;
    });
    check('terrain-slope', '右升斜面连续抬升玩家并落到高台', () => {
      const level = blank(); let row = level.tiles[19].split(''); row[4] = '/'; for (let x = 5; x <= 7; x++) row[x] = '#'; row[8] = '\\'; level.tiles[19] = row.join('');
      const w = new PlatformWorld(level), initialY = w.player.y; let minY = initialY;
      for (let i = 0; i < 55; i++) { w.step({ right: true }); minY = Math.min(minY, w.player.y); }
      return minY < initialY - 18 && Number.isFinite(w.player.y);
    });
    check('terrain-oneway', '单向板从上方托住玩家', () => {
      const level = blank(); level.entities.find(e => e.type === 'spawn').y = 15; let row = level.tiles[17].split(''); row[2] = '='; level.tiles[17] = row.join('');
      const w = new PlatformWorld(level); for (let i = 0; i < 45; i++) w.step({}); return w.player.grounded && Math.abs(w.player.y - (17 * 24 - 22)) < 0.001;
    });
    check('terrain-oneway-drop', '按下方向可穿过单向板', () => {
      const level = blank(); level.entities.find(e => e.type === 'spawn').y = 15; let row = level.tiles[17].split(''); row[2] = '='; level.tiles[17] = row.join('');
      const w = new PlatformWorld(level); for (let i = 0; i < 45; i++) w.step({}); for (let i = 0; i < 25; i++) w.step({ down: true }); return w.player.y > 450;
    });
    check('entity-spring', '弹簧给予设定的向上初速度', () => {
      const level = blank(); level.entities.push({ type: 'spring', x: 2, y: 19, power: 650 }); const w = new PlatformWorld(level); const events = w.step({});
      return events.some(e => e.type === 'spring') && w.player.vy < -600;
    });
    check('entity-portal', '成对传送门移动玩家并设置冷却', () => {
      const level = blank(); level.entities.push({ type: 'portalA', x: 2, y: 19 }, { type: 'portalB', x: 10, y: 19 }); const w = new PlatformWorld(level); const events = w.step({});
      return events.some(e => e.type === 'portal') && w.player.x > 9 * 24 && w.portalCooldown === 32;
    });
    check('entity-enemy-stomp', '从上方踩击敌人并增加 200 分', () => {
      const level = blank(); level.entities.push({ type: 'enemy', x: 3, y: 19, dir: 1, range: 1 }); const w = new PlatformWorld(level), e = w.enemies[0];
      w.player.x = e.x; w.player.y = e.y - w.player.h - 4; w.player.vy = 150; let events = [];
      for (let i = 0; i < 3 && e.alive; i++) events = w.step({});
      return !e.alive && w.stomps === 1 && w.score === 200 && events.some(ev => ev.type === 'stomp');
    });
    check('entity-enemy-hit', '侧面接触敌人走失败路径', () => {
      const level = blank(); level.entities.push({ type: 'enemy', x: 3, y: 19, dir: 1, range: 1 }); const w = new PlatformWorld(level), e = w.enemies[0];
      w.player.x = e.x; w.player.y = e.y; w.player.vy = 0; w.step({}); return w.status === 'dead' && /巡逻机/.test(w.deathReason);
    });
    check('movement-coyote', '离开边缘后的土狼时间允许起跳', () => {
      const level = blank(); level.tiles[20] = '#'.repeat(4) + '.'.repeat(36); level.tiles[21] = '#'.repeat(4) + '.'.repeat(36);
      const w = new PlatformWorld(level); w.step({}); w.step({});
      for (let i = 0; i < 60 && w.player.grounded; i++) w.step({ right: true });
      const events = w.step({ right: true, jump: true }); return events.some(e => e.type === 'jump') && w.player.vy < 0;
    });
    check('movement-buffer', '落地前按跳由输入缓冲触发起跳', () => {
      const w = new PlatformWorld(blank()); w.player.y = 452; w.player.vy = 0; let jumped = false;
      for (let i = 0; i < 9; i++) { const events = w.step({ jump: i === 0 }); if (events.some(e => e.type === 'jump')) { jumped = true; break; } }
      return jumped && w.player.vy < 0;
    });

    G.openEditor(blank());
    check('editor-place', '编辑器放置实体', () => { const n = G.editor.level.entities.length; return G.editor.placeEntity('coin', 5, 10) && G.editor.level.entities.length === n + 1; });
    check('editor-delete', '编辑器删除实体', () => { const n = G.editor.level.entities.length; return G.editor.deleteAt(5, 10) && G.editor.level.entities.length === n - 1; });
    let editIndex = G.editor.level.entities.length;
    check('editor-drag', '编辑器拖动实体改变坐标', () => {
      G.editor.placeEntity('enemy', 4, 10, { dir: 1, range: 2 }); editIndex = G.editor.level.entities.length - 1;
      return G.editor.moveEntity(editIndex, 6, 11) && G.editor.level.entities[editIndex].x === 6;
    });
    check('editor-undo', '撤销恢复拖动前坐标', () => G.editor.undo() && G.editor.level.entities[editIndex].x === 4);
    check('editor-redo', '重做恢复拖动后坐标', () => G.editor.redo() && G.editor.level.entities[editIndex].x === 6);
    check('editor-params', '物理与实体参数有界修改', () => {
      G.editor.selected = editIndex; G.editor.setPhysics({ gravity: 1600, jump: 500, speed: 200 }); G.editor.updateSelected({ dir: -1, range: 5 });
      const e = G.editor.level.entities[editIndex]; return G.editor.level.physics.gravity === 1600 && G.editor.level.physics.jump === 500 && e.dir === -1 && e.range === 5;
    });
    check('editor-schema-bound', '数据结构拒绝越界坐标和未知字段', () => {
      const bad = blank(); bad.entities.push({ type: 'coin', x: 99, y: 2 });
      try { G.share.encode(bad); return false; } catch (e) { return /坐标越界/.test(e.message); }
    });
    check('custom-reachability', '无 ref 自定义关卡粗搜索找到真实可达路线', () => {
      const result = G.reachability(blank(), { maxNodes: 400, maxFrames: 600 }); return result.ok && replayReference({ ...blank(), ref: result.ref }).ok;
    });
    check('custom-search-cap', '搜索达上限明确声明不证明不可通', () => {
      const level = blank(); level.tiles = level.tiles.map((row, y) => y < 20 ? row.slice(0, 10) + '#' + row.slice(11) : row);
      const result = G.reachability(level, { maxNodes: 50, maxFrames: 120 }); return !result.ok && /不代表关卡不可通/.test(result.reason);
    });

    check('editor-ref-less-level13', '移除 ref 后第 13 关经自适应细粒度验证仍可达', () => {
      G.openEditor(OFFICIAL_LEVELS[12]); const result = G.editor.validate();
      return result.ok && replayReference({ ...G.editor.level, ref: result.ref }).ok;
    });

    G.openEditor(blank());
    check('slot-save', '存档槽 1 保存并重读', () => { G.storage.saveSlot(0, G.editor.level); return G.storage.readSlots()[0].level.name === '自测蓝图'; });
    check('slot-rename', '存档槽重命名同步蓝图名称', () => { G.storage.renameSlot(0, '改名蓝图'); return G.storage.readSlots()[0].name === '改名蓝图' && G.storage.readSlots()[0].level.name === '改名蓝图'; });
    check('slot-delete', '存档槽删除', () => G.storage.deleteSlot(0) && G.storage.readSlots()[0] === null);
    check('pause-freeze', '暂停停止逻辑推进，继续后恢复', () => {
      G.load(0); G.togglePause(true); const frame = G.state().frame; G.upd(20); const frozen = G.state().frame === frame; G.togglePause(false); G.upd(2); return frozen && G.state().frame === frame + 2;
    });
    check('audio-state', '音频默认静音、模式切换且测试不创建上下文', () => {
      const initially = G.audio.state().muted; G.audio.setMode('play'); const play = G.audio.state().mode === 'play'; G.audio.setMode('editor'); return initially && play && G.audio.state().mode === 'editor' && !G.audio.state().created && G.audio.state().noAuto;
    });
    check('pointer-binding', '真实触屏按钮指针事件推动玩家', () => {
      G.load(0); G.upd(2); const x = G.state().player.x, button = document.querySelector('[data-key="right"]');
      button.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 77, pointerType: 'touch' })); G.upd(10);
      button.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 77, pointerType: 'touch' })); return G.touchBound && G.state().player.x > x + 5;
    });
    check('slope-tool-binding', '左升坡工具值为单反斜杠且可选择', () => {
      const button = [...document.querySelectorAll('.tool')].find(el => el.textContent.includes('左升坡'));
      return button.dataset.tool === '\\' && button.dataset.tool.length === 1 && G.editor.setTool(button.dataset.tool);
    });
    check('editor-noop-redo', '空删除笔画不清空重做栈', () => {
      G.openEditor(blank()); G.editor.placeEntity('coin', 5, 5); G.editor.undo();
      const before = G.editor.redoStack.length, canvas = document.getElementById('game'), rect = canvas.getBoundingClientRect();
      const point = { clientX: rect.left + 30.5 * rect.width / 40, clientY: rect.top + 5.5 * rect.height / 22 };
      G.editor.setTool('erase'); canvas.dispatchEvent(new PointerEvent('pointerdown', { ...point, bubbles: true, pointerId: 91, button: 0, buttons: 1 }));
      window.dispatchEvent(new PointerEvent('pointerup', { ...point, bubbles: true, pointerId: 91, button: 0, buttons: 0 }));
      return before === 1 && G.editor.redoStack.length === before && G.editor.stroke === null && G.editor.redo();
    });
    check('editor-outside-release', '画布外释放结束笔画，hover 不会误绘', () => {
      G.openEditor(blank()); const canvas = document.getElementById('game'), rect = canvas.getBoundingClientRect();
      const point = (x, y) => ({ clientX: rect.left + (x + .5) * rect.width / 40, clientY: rect.top + (y + .5) * rect.height / 22 });
      G.editor.setTool('#'); canvas.dispatchEvent(new PointerEvent('pointerdown', { ...point(20, 5), bubbles: true, pointerId: 92, button: 0, buttons: 1 }));
      window.dispatchEvent(new PointerEvent('pointerup', { ...point(20, 5), bubbles: true, pointerId: 92, button: 0, buttons: 0 }));
      canvas.dispatchEvent(new PointerEvent('pointermove', { ...point(21, 5), bubbles: true, pointerId: 92, button: 0, buttons: 0 }));
      return G.editor.stroke === null && G.editor.level.tiles[5][20] === '#' && G.editor.level.tiles[5][21] === '.';
    });
    check('restart-reset', '重开重置分数、金币、帧数与出生位置', () => {
      G.load(0); G.press('ArrowRight'); G.upd(20); G.restart(); const s = G.state();
      return s.frame === 0 && s.score === 0 && s.coins === 0 && Math.abs(s.player.x - (2 * 24 + 4)) < 0.001;
    });
    check('editor-test-toggle', '工坊测试与返回编辑器切换', () => { G.openEditor(blank()); const tested = G.test() && G.state().mode === 'play' && G.state().testing; G.openEditor(); return tested && G.state().mode === 'editor'; });
    check('storage-prefix', '测试新增本地键全部使用 lfw 唯一前缀', () => {
      for (let i = 0; i < localStorage.length; i++) { const key = localStorage.key(i); if (!originalKeys.has(key) && !key.startsWith('lfw')) return false; } return true;
    });
    check('bridge-aliases', '本地平台桥接 home/share 别名存在', () => {
      const names = G.bridge.names(); return names.clickMore === 'function' && names.dp_share === 'function' && names.play68_share === 'function';
    });
    check('report-complete-sequence', '通关上报 ready → progress → complete', () => {
      const frames = []; G.setReportTarget(frame => frames.push(frame)); G.load(0); G.forceWin(); G.setReportTarget(null);
      return equal(frames.map(f => f.kind), ['ready', 'progress', 'complete']) && frames[2].progress === 100;
    });
    check('network-zero', '__NET 审计外网请求为零', () => window.__NET.external === 0 && window.__NET.requests.every(r => !r.external));
    check('no-late-boot-errors', '全部交互后仍无控制台启动错误', () => G.err.length === 0);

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
