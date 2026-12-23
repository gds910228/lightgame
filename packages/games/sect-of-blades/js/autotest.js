// In-page deterministic verification for Story Arcade.
// The first executable statement disables all real-time auto progression.
import { STORY } from './data.js';
import { EN_PACK } from './lang-en.js';
import {
  analyzeGraph, nodeKind, nodeEdges, checkCond, applyEffects, freshVars, freshState,
  availableChoices, choose, completionScore, progressPercent, seedFromDate, getDailyVariant, utcToday
} from './engine.js';

const nap = () => new Promise(resolve => {
  const channel = new MessageChannel();
  channel.port1.onmessage = () => { channel.port1.close(); channel.port2.close(); resolve(); };
  channel.port2.postMessage(0);
});
const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function findChoiceNode(predicate) {
  for (const [id, node] of Object.entries(STORY.nodes)) {
    if (nodeKind(node) === 'choice' && predicate(node, id)) return id;
  }
  return null;
}
function chapterEntryNodeForTest(n) {
  for (const id of Object.keys(STORY.nodes)) if (Number(STORY.nodes[id].ch) === Number(n)) return id;
  return null;
}
function findEndingNode(ranks) {
  const ending = (STORY.endings || []).find(end => ranks.includes(end.rank));
  if (!ending) return null;
  for (const [id, node] of Object.entries(STORY.nodes)) {
    if (nodeKind(node) === 'ending' && node.ending === ending.id) return id;
  }
  return null;
}

export async function runAutotest(G) {
  G.setNoAuto(true);
  const originalStorage = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    originalStorage.push([key, localStorage.getItem(key)]);
  }
  const originalMute = localStorage.getItem(STORY.prefix + 'mute');
  const originalLanguage = G.langInfo ? G.langInfo().language : 'zh';
  G.audio.setMuted(true, false);
  const reportEl = document.getElementById('test-report');
  reportEl.classList.remove('hidden');
  window.__TEST = { pass: 0, fail: 0, total: 0, results: [], done: false };

  const updateReport = () => {
    const t = window.__TEST;
    reportEl.textContent = `${STORY.title} 自测 ${t.pass}/${t.total} 通过 · ${t.fail} 失败${t.done ? ' · 完成' : ''}\n` +
      t.results.map(r => `${r.ok ? 'PASS' : 'FAIL'} ${r.id} ${r.name}${r.detail ? ` — ${r.detail}` : ''}`).join('\n');
    reportEl.scrollTop = reportEl.scrollHeight;
  };
  function check(id, name, condition) {
    let ok = false, detail = '';
    try {
      const value = typeof condition === 'function' ? condition() : condition;
      ok = value === true;
      if (!ok && value !== false && value !== undefined) detail = String(value);
    } catch (error) {
      ok = false;
      detail = String((error && error.message) || error);
    }
    const result = { id, ok, name };
    if (detail) result.detail = detail;
    window.__TEST.results.push(result);
    window.__TEST.total++;
    window.__TEST[ok ? 'pass' : 'fail']++;
    updateReport();
    return ok;
  }
  function restoreStorage() {
    localStorage.clear();
    for (const [key, value] of originalStorage) localStorage.setItem(key, value);
    G.storage.reloadAll();
    try { if (G.setLanguage) G.setLanguage(originalLanguage, { persist: false, force: true, silent: true }); } catch { /* ignore */ }
    try { G.audio.setMuted(originalMute === '1', false); } catch { /* ignore */ }
  }

  const stats = analyzeGraph(STORY);
  const prefix = STORY.prefix;
  const spec = STORY.spec || {};
  const badEndingNode = findEndingNode(['bad']);
  const winEndingNode = findEndingNode(['true', 'good', 'normal']);
  const inputChoiceNode = findChoiceNode(node =>
    node.choices.some(c => !c.req && c.eff && Object.keys(c.eff).length > 0) &&
    node.choices[0] && !node.choices[0].req && node.choices[0].eff && Object.keys(node.choices[0].eff).length > 0
  ) || findChoiceNode(node => node.choices[0] && !node.choices[0].req);

  try {
    // 01-08: mandatory first eight assertions.
    check('01-boot', '启动零报错', () => Array.isArray(G.err) && G.err === window.__BOOTERR && G.err.length === 0);
    G.startNew();
    G.step(120);
    check('02-finite', '推进 120 帧后关键数值有限', () => {
      const s = G.state();
      const varsOk = Object.values(s.vars).every(v => (typeof v === 'number' ? Number.isFinite(v) : true));
      return varsOk && Number.isFinite(s.score) && Number.isFinite(s.progress) && !!STORY.nodes[s.nodeId] && s.depth >= 1;
    });
    check('03-core-math', '核心机制数学：条件判断、效果叠加与变量钳制', () => {
      const cond = checkCond({ shard: 2, key: true }, { shard: { gte: 2 }, key: true }) === true &&
        checkCond({ shard: 1, key: true }, { shard: { gte: 2 } }) === false &&
        checkCond({ shard: 3 }, { shard: { lt: 3 } }) === false &&
        checkCond({ shard: 3 }, { shard: { in: [1, 2, 3] } }) === true;
      const defs = { a: { init: 1, min: 0, max: 3, hidden: true }, flag: { init: false } };
      const vars = { a: 1, flag: false };
      applyEffects(vars, { a: 5, flag: true }, defs);
      const clampOk = vars.a === 3 && vars.flag === true;
      applyEffects(vars, { a: -10 }, defs);
      const floorOk = vars.a === 0;
      const scoreOk = completionScore(STORY, [], 1, false) < completionScore(STORY, [STORY.endings[0].id], 1, false);
      return cond && clampOk && floorOk && scoreOk;
    });
    check('04-score-progress', '完成度计分：收集结局提高得分，进度保持 0-100 整数', () => {
      const total = STORY.endings.length;
      const s0 = completionScore(STORY, [], 1, false);
      const s1 = completionScore(STORY, [STORY.endings[0].id], Math.min(2, STORY.chapters.length), false);
      const s2 = completionScore(STORY, STORY.endings.map(e => e.id), STORY.chapters.length, true);
      const p0 = progressPercent(STORY, [], 1, false);
      const p1 = progressPercent(STORY, STORY.endings.map(e => e.id), STORY.chapters.length, true);
      return Number.isInteger(s0) && s1 > s0 && s2 > s1 && total > 0 &&
        Number.isInteger(p0) && Number.isInteger(p1) && p0 >= 0 && p1 <= 100 && p1 > p0;
    });
    check('05-failure', '失败路径可达：坏结局节点进入 ending 状态', () => {
      if (!badEndingNode) return '缺少 bad 结局';
      G.jumpTo(badEndingNode, { fresh: true });
      const s = G.state();
      return s.ended === true && !!s.endingId && s.mode === 'ending' && s.collected.includes(s.endingId);
    });
    check('06-win', '通关路径可达：好/真结局节点完成结局并上报', () => {
      if (!winEndingNode) return '缺少通关结局';
      const before = G.reports.length;
      G.jumpTo(winEndingNode, { fresh: true });
      const s = G.state();
      const frames = G.reports.slice(before).map(f => f.kind);
      return s.ended === true && s.mode === 'ending' && s.collected.length >= 1 &&
        frames.includes('gameOver') && frames.includes('complete');
    });
    check('07-report-sequence', '上报帧序 ready → progress → event/gameOver → complete', () => {
      const frames = [];
      G.setReportTarget(frame => frames.push(frame));
      if (!winEndingNode) { G.setReportTarget(null); return '缺少通关结局'; }
      G.jumpTo(winEndingNode, { fresh: true });
      G.setReportTarget(null);
      const kinds = frames.map(f => f.kind);
      const allKinds = G.reports.map(f => f.kind);
      const pi = kinds.indexOf('progress'), gi = kinds.indexOf('gameOver'), ci = kinds.indexOf('complete');
      const readyIdx = allKinds.indexOf('ready');
      const firstProgress = allKinds.indexOf('progress');
      const scoresInteger = frames.every(f => f.score === undefined || Number.isInteger(f.score));
      const progressInteger = frames.every(f => f.progress === undefined || (Number.isInteger(f.progress) && f.progress >= 0 && f.progress <= 100));
      return readyIdx === 0 && firstProgress > readyIdx && pi >= 0 && gi > pi && ci > gi && scoresInteger && progressInteger;
    });
    check('08-best-storage', 'best 纪录局部读写并恢复原值', () => {
      const key = prefix + 'best';
      const raw = localStorage.getItem(key);
      G.storage.setBest(123456);
      const wrote = G.storage.getBest() === 123456 && localStorage.getItem(key) === '123456';
      if (raw === null) localStorage.removeItem(key); else localStorage.setItem(key, raw);
      const old = raw === null ? 0 : Math.floor(Number(raw) || 0);
      G.storage.loadBest();
      return wrote && G.storage.getBest() === old && /^[a-z0-9]{3,4}\.$/.test(prefix);
    });
    await nap();

    check('09-input-simulation', '输入模拟生效：空格跳字 + 数字键选择改变节点与变量', () => {
      if (!inputChoiceNode) return '找不到带效果的可模拟选项节点';
      G.jumpTo(inputChoiceNode, { fresh: true });
      const beforeType = G.state();
      const skipped = beforeType.typing.done ? true : (G.press('Space') && G.state().typing.done);
      const before = G.state();
      const pressed = G.press('Digit1');
      const after = G.state();
      return skipped && pressed === true && after.nodeId !== before.nodeId &&
        after.depth > before.depth && !equal(after.vars, before.vars);
    });

    check('10-branch-coverage', '分支覆盖：全部结局可达 + 零死路 + 零孤立节点 + 无假分支', () => {
      return stats.allEndingsReachable && stats.orphans.length === 0 && stats.deadEnds.length === 0 &&
        stats.stateDeadEnds.length === 0 && stats.fakeBranches.length === 0 && stats.missingTargets.length === 0 &&
        stats.errors.length === 0 && !stats.stateLimitHit;
    });
    check('11-branch-ratio', '分支节点占比 ≥35%', () => stats.branchRatio >= 0.35);
    check('12-branch-count', `分支节点数 ≥ ${spec.minBranchNodes || 40}`, () => stats.branchCount >= (spec.minBranchNodes || 40));
    check('13-chapter-count', `章节数 ≥ ${spec.minChapters || 3}`, () => stats.chapterCount >= (spec.minChapters || 3));
    check('14-ending-count', `结局数 ≥ ${spec.minEndings || 6}`, () => stats.endingCount >= (spec.minEndings || 6));
    check('15-hidden-vars', `隐藏变量影响分支 ≥ ${spec.minHiddenVarsAffectingBranches || 3}`, () =>
      stats.hiddenVarsAffectingBranches.length >= (spec.minHiddenVarsAffectingBranches || 3));
    check('16-graph-structure', '节点图无环且最长路径可达结局', () =>
      stats.cycles === false && stats.longestPath > 0 && stats.longestRenderedPath > 0 &&
      stats.nodeCount === Object.keys(STORY.nodes).length && stats.allEndingsReachable);
    check('17-graph-snapshot', 'G.graph() 返回只读节点图快照且统计一致', () => {
      const g = G.graph();
      let immutable = false;
      try { 'use strict'; g.nodes.push({}); } catch { immutable = true; }
      return Object.isFrozen(g) && Object.isFrozen(g.nodes) && Object.isFrozen(g.nodes[0]) && Object.isFrozen(g.stats) &&
        immutable && g.nodes.length === stats.nodeCount && g.stats.branchCount === stats.branchCount &&
        g.stats.longestPath === stats.longestPath && g.stats.endingCount === stats.endingCount;
    });
    check('18-save-slots', '≥3 个手动存档位：保存后变动再读取可精确还原', () => {
      G.jumpTo(inputChoiceNode, { fresh: true });
      const before = G.state();
      const saved0 = G.saveSlot(0);
      G.saveSlot(1); G.saveSlot(2);
      const raw = JSON.parse(localStorage.getItem(prefix + 'slots') || '[]');
      G.skip();
      if (G.state().kind === 'choice') G.choose(0); else G.advance();
      const changed = G.state().nodeId !== before.nodeId || !equal(G.state().vars, before.vars);
      const loaded = G.loadSlot(0);
      const after = G.state();
      return saved0 && loaded && changed && after.nodeId === before.nodeId && equal(after.vars, before.vars) &&
        Array.isArray(raw) && raw.length === 3 && raw.every(Boolean) && G.state().saveSlots.length === 3;
    });
    check('19-autosave', '自动存档随节点推进写入 localStorage', () => {
      G.jumpTo(STORY.start, { fresh: true });
      const s = G.state();
      const raw = localStorage.getItem(prefix + 'auto');
      let parsed = null;
      try { parsed = JSON.parse(raw || 'null'); } catch { parsed = null; }
      return !!raw && !!parsed && parsed.game === STORY.id && parsed.nodeId === s.nodeId && s.autoSave === true;
    });
    check('20-rollback', '回溯到已读节点恢复状态且不覆盖任何存档', () => {
      G.startNew();
      for (let i = 0; i < 5 && !G.state().ended; i++) {
        G.skip();
        const kind = G.state().kind;
        if (kind === 'story') G.advance();
        else if (kind === 'choice') G.choose(0);
        else break;
      }
      const beforeAuto = localStorage.getItem(prefix + 'auto');
      const beforeSlots = localStorage.getItem(prefix + 'slots');
      const historyLen = G.state().historyLength;
      const target = STORY.start;
      const ok = G.rollbackTo(target);
      const s = G.state();
      return ok && historyLen >= 2 && s.nodeId === target && s.historyLength === 1 && s.ended === false &&
        localStorage.getItem(prefix + 'auto') === beforeAuto && localStorage.getItem(prefix + 'slots') === beforeSlots;
    });
    check('21-ending-collect-persistence', '结局图鉴持久化：点亮→清空→再次通关恢复', () => {
      if (!winEndingNode) return '缺少通关结局';
      const endingId = STORY.nodes[winEndingNode].ending;
      G.storage.clearCollect();
      const cleared1 = G.storage.collect().length === 0 &&
        JSON.parse(localStorage.getItem(prefix + 'collect') || '[]').length === 0;
      G.jumpTo(winEndingNode, { fresh: true });
      const lit1 = G.storage.collect().includes(endingId) &&
        JSON.parse(localStorage.getItem(prefix + 'collect') || '[]').includes(endingId);
      G.storage.clearCollect();
      const cleared2 = G.storage.collect().length === 0;
      G.jumpTo(winEndingNode, { fresh: true });
      const lit2 = G.storage.collect().includes(endingId) &&
        JSON.parse(localStorage.getItem(prefix + 'collect') || '[]').includes(endingId);
      return cleared1 && lit1 && cleared2 && lit2;
    });
    check('22-typing-fastforward', '打字机可跳过，已读快进开关可切换', () => {
      G.startNew();
      const t0 = G.state().typing;
      const skipped = t0.done ? true : (G.skip() && G.state().typing.done);
      G.toggleFastForward(true);
      const on = G.state().fastForward === true;
      G.toggleFastForward(false);
      const off = G.state().fastForward === false;
      return skipped && on && off;
    });
    check('23-audio-state', '默认静音且 BGM 状态可切换', () => {
      const muted = G.state().muted === true;
      G.audio.setBgm('tense');
      const switched = G.audio.state().bgm === 'tense' && G.audio.state().bgmLog.includes('tense');
      G.audio.setBgm('calm');
      return muted && switched && G.audio.state().bgm === 'calm';
    });
    check('24-touch-dom-choice', '触屏/键鼠双端绑定存在，DOM 点击选项可推进', () => {
      if (!inputChoiceNode) return '缺少选项节点';
      G.jumpTo(inputChoiceNode, { fresh: true });
      G.skip();
      const dom = G.testDom();
      const before = G.state().nodeId;
      const clicked = G.clickChoice(0);
      const after = G.state().nodeId;
      return G.state().touchBound === true && dom.choiceCount >= 2 && clicked && after !== before;
    });
    check('25-full-playthrough', '整局自动快进到结局无异常无 NaN', () => {
      G.startNew();
      let guard = 0;
      while (!G.state().ended && guard++ < 500) {
        G.skip();
        const s = G.state();
        if (s.kind === 'story') G.advance();
        else if (s.kind === 'choice') G.choose(0);
        else break;
        const vars = G.state().vars;
        if (!Object.values(vars).every(v => (typeof v === 'number' ? Number.isFinite(v) : true))) return '出现 NaN';
      }
      const s = G.state();
      return s.ended === true && !!s.endingId && G.err.length === 0 && guard < 500;
    });
    check('26-restart-reset', '重新开始后节点、变量、历史复位', () => {
      G.startNew();
      const s = G.state();
      return s.nodeId === STORY.start && equal(s.vars, freshState(STORY).vars) &&
        s.ended === false && s.historyLength === 1 && s.mode === 'play';
    });
    check('27-zero-external-network', '零外网请求审计通过', () => {
      const net = window.__NET;
      const externalResources = performance.getEntriesByType('resource').filter(entry => {
        if (!/^https?:/i.test(entry.name)) return false;
        try { return new URL(entry.name).origin !== location.origin; } catch { return true; }
      });
      return !!net && net.external === 0 && net.requests.every(r => !r.external) && externalResources.length === 0;
    });
    check('28-utf8-chinese', 'UTF-8 中文文案正常渲染无替换字符', () => {
      const hasChinese = /[一-鿿]/.test(STORY.title) && /[一-鿿]/.test(String(STORY.nodes[STORY.start].t || ''));
      return document.characterSet.toUpperCase() === 'UTF-8' && hasChinese && !document.body.textContent.includes('�') &&
        G.testDom().speakerText !== undefined;
    });
    check('29-day-monotonic', '按天推进（若适用）：日期覆盖且沿节点边单调不倒退', () => {
      if (!STORY.dayLabel) return true;
      const maxDay = spec.days || 30;
      const dayNodes = Object.entries(STORY.nodes).filter(([, node]) => Number.isFinite(node.day));
      if (!dayNodes.length) return false;
      const daysPresent = new Set(dayNodes.map(([, node]) => node.day));
      const allEdgesMonotonic = dayNodes.every(([id, node]) => nodeEdges(node).every(edge => {
        const target = STORY.nodes[edge.to];
        if (!target || !Number.isFinite(target.day)) return true;
        return target.day >= node.day;
      }));
      let contiguous = true;
      for (let d = 1; d <= maxDay; d++) if (!daysPresent.has(d)) contiguous = false;
      return allEdgesMonotonic && contiguous && Math.max(...daysPresent) <= maxDay && Math.min(...daysPresent) >= 1;
    });
    check('30-no-fake-branch', '同章节选择必有可感知后果：选项目标与目标文本均不重复', () => {
      if (stats.fakeBranches.length > 0) return false;
      for (const node of Object.values(STORY.nodes)) {
        if (nodeKind(node) !== 'choice') continue;
        const targets = node.choices.map(c => c.next);
        if (new Set(targets).size !== targets.length) return false;
        const texts = targets.map(id => String(STORY.nodes[id].t || '').trim());
        if (new Set(texts).size !== texts.length) return false;
      }
      return true;
    });
    check('31-daily-seed-two-dates', '每日挑战种子：UTC 日期纯函数确定、双日期不同、非法日期拒绝', () => {
      const d1 = '2026-12-22', d2 = '2026-12-23';
      const s1 = seedFromDate(d1), s1b = seedFromDate(d1), s2 = seedFromDate(d2);
      const v1 = getDailyVariant(STORY, d1), v1b = getDailyVariant(STORY, d1), v2 = getDailyVariant(STORY, d2);
      const invalid = ['2023-02-29', '2024-02-30', '2024-1-01', '2024/01/01', ' 2024-01-01', ''];
      const rejected = invalid.every(value => {
        try { seedFromDate(value); return false; } catch (error) { return error.code === 'DAILY_DATE'; }
      });
      const hasMods = Array.isArray(STORY.dailyMods) && STORY.dailyMods.length > 0;
      return Number.isInteger(s1) && s1 >= 0 && s1 <= 0xffffffff && s1 === s1b && s1 !== s2 &&
        v1.seed === s1 && v1.date === d1 && v1.modifierId === v1b.modifierId && v1.label &&
        v2.date === d2 && v2.seed === s2 && v2.label && v1.modifierId !== v2.modifierId &&
        rejected && hasMods;
    });
    check('32-daily-start-ui', '每日挑战开局变体生效并在界面明示', () => {
      const date = '2026-12-22';
      const expected = getDailyVariant(STORY, date);
      const localized = G.dailyInfo(date);
      const vars = freshVars(STORY);
      applyEffects(vars, expected.effects, STORY.vars);
      const started = G.startDaily(date);
      const s = G.state();
      const hudText = document.getElementById('hud-daily') ? document.getElementById('hud-daily').textContent : '';
      const applied = JSON.stringify(s.vars) === JSON.stringify(vars);
      G.startNew();
      const reset = G.state().daily === null && document.getElementById('hud-daily').classList.contains('hidden');
      return started.date === date && s.daily && s.daily.date === date && s.daily.seed === expected.seed &&
        s.daily.modifierId === expected.modifierId && applied && hudText.includes(date) &&
        hudText.includes(started.label) && hudText.includes(localized.label) && reset;
    });
    check('33-branch-graph-page', '分支图谱：节点图渲染、未解锁置灰、已解锁节点点击回跳', () => {
      G.storage.clearRead();
      G.jumpTo(STORY.start, { fresh: true });
      G.jumpTo(inputChoiceNode, { fresh: true });
      G.openPanel('graph');
      const total = Object.keys(STORY.nodes).length;
      const nodeEls = document.querySelectorAll('.graph-node');
      const unlockedEls = document.querySelectorAll('.graph-node.unlocked');
      const lockedEls = document.querySelectorAll('.graph-node.locked');
      const before = G.state().nodeId;
      const lockedEl = lockedEls[0];
      if (lockedEl) lockedEl.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      const lockedNoEffect = G.state().nodeId === before && lockedEl && !lockedEl.hasAttribute('role');
      const startEl = document.querySelector(`.graph-node[data-node-id="${STORY.start}"]`);
      const startUnlocked = !!startEl && startEl.classList.contains('unlocked') && startEl.getAttribute('role') === 'button';
      if (startEl) startEl.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      const after = G.state();
      const closed = document.getElementById('panel-backdrop').classList.contains('hidden');
      return nodeEls.length === total && unlockedEls.length >= 2 && lockedEls.length > 0 &&
        lockedNoEffect && startUnlocked && after.nodeId === STORY.start && closed;
    });
    check('34-author-notes-page', '作者手记页：创作说明渲染且可开关', () => {
      G.openPanel('notes');
      const body = document.getElementById('panel-body');
      const txt = body ? body.textContent : '';
      const notes = G.notes();
      const cardCount = body ? body.querySelectorAll('.note-card').length : 0;
      G.closePanel();
      return txt.length > 20 && cardCount >= 1 && (!!notes.title || !!notes.intro) && document.getElementById('panel-backdrop').classList.contains('hidden');
    });
    check('35-share-card', '结局分享卡片：Canvas 渲染图鉴统计并支持下载', () => {
      G.storage.clearCollect();
      if (winEndingNode) G.jumpTo(winEndingNode, { fresh: true });
      const card = G.shareCard();
      const endingBtn = !!document.getElementById('end-share');
      G.openPanel('share');
      const hasCanvas = !!document.querySelector('#panel-body canvas.share-canvas');
      const hasDownload = !!document.getElementById('share-download');
      G.closePanel();
      return card.dataUrlPrefix.startsWith('data:image/jpeg') && card.width > 0 && card.height > 0 &&
        card.dataUrlLength > 1000 && card.colors > 4 && typeof G.downloadShareCard === 'function' &&
        endingBtn && hasCanvas && hasDownload;
    });
    check('36-story-achievements-protocol', '叙事成就上报：首通 / 全结局 / 收集率 100% 走站点事件协议', () => {
      const before = G.reports.length;
      G.storage.clearCollect();
      const endingIds = Object.entries(STORY.nodes).filter(([, node]) => nodeKind(node) === 'ending').map(([id]) => id);
      for (const id of endingIds) G.jumpTo(id, { fresh: true });
      const frames = G.reports.slice(before);
      const firstClear = frames.some(f => f.kind === 'event' && f.event === 'story:first_clear' && f.data && typeof f.data === 'object');
      const allEnd = frames.some(f => f.kind === 'event' && f.event === 'story:all_endings' && f.data && f.data.collectionRate === 100);
      const coll100 = frames.some(f => f.kind === 'event' && f.event === 'story:collection_100' && f.data && f.data.collectionRate === 100);
      const progressData = frames.some(f => f.kind === 'progress' && f.data && typeof f.data === 'object' && f.data.story === true && Number.isInteger(f.data.totalEndings));
      const gameOverScore = frames.some(f => f.kind === 'gameOver' && typeof f.score === 'number');
      const allCollected = G.storage.collect().length === STORY.endings.length;
      return firstClear && allEnd && coll100 && progressData && gameOverScore && allCollected;
    });

    check('37-i18n-pack-completeness', '英文语言包完整：全部节点/选项/结局/章节/UI 数据有非空 en 且 ≠ zh、无中文残留', () => {
      const cjk = /[㐀-鿿　-〿！-｠]/;
      const bad = [];
      if (!EN_PACK || typeof EN_PACK !== 'object') return '缺少 EN_PACK';
      const scan = (value, path, options = {}) => {
        if (typeof value === 'string') {
          if (!value.trim()) {
            const spMatch = /^nodes\.([^.]+)\.sp$/.exec(path);
            if (spMatch && !String((STORY.nodes[spMatch[1]] || {}).sp || '').trim()) return;
            bad.push(`${path}:empty`);
          } else if (cjk.test(value)) bad.push(`${path}:cjk`);
        } else if (Array.isArray(value)) {
          value.forEach((v, i) => scan(v, `${path}[${i}]`, options));
        } else if (value && typeof value === 'object') {
          for (const [k, v] of Object.entries(value)) {
            if (options.glossary && k === 'zh') continue;
            scan(v, path ? `${path}.${k}` : k, options);
          }
        }
      };
      const packCheck = JSON.parse(JSON.stringify(EN_PACK));
      packCheck.glossary = (packCheck.glossary || []).map(g => ({ en: g.en, type: g.type }));
      scan(packCheck, '');
      const nodesOk = Object.keys(STORY.nodes).every(id => {
        const src = STORY.nodes[id], tr = EN_PACK.nodes && EN_PACK.nodes[id];
        if (!tr || typeof tr.t !== 'string' || !tr.t.trim() || tr.t.trim() === String(src.t || '').trim()) return false;
        if (Array.isArray(src.choices)) {
          if (!Array.isArray(tr.choices) || tr.choices.length !== src.choices.length) return false;
          if (tr.choices.some((c, i) => typeof c !== 'string' || !c.trim() || c.trim() === String(src.choices[i].t || '').trim())) return false;
        }
        if (String(src.sp || '').trim() && (typeof tr.sp !== 'string' || !tr.sp.trim())) return false;
        return true;
      });
      const endingsOk = (STORY.endings || []).every(e => {
        const tr = EN_PACK.endings && EN_PACK.endings[e.id];
        return !!tr && ['title', 'subtitle', 'desc', 'hint'].every(f => typeof tr[f] === 'string' && tr[f].trim() && tr[f].trim() !== String(e[f] || '').trim());
      });
      const chaptersOk = (STORY.chapters || []).length === (EN_PACK.chapters || []).length &&
        (STORY.chapters || []).every((c, i) => {
          const tr = EN_PACK.chapters[i] || {};
          return ['kicker', 'title', 'sub'].every(f => typeof tr[f] === 'string' && tr[f].trim() && tr[f].trim() !== String(c[f] || '').trim());
        });
      const varsOk = Object.keys(STORY.vars || {}).every(k => {
        const tr = EN_PACK.vars && EN_PACK.vars[k];
        return typeof tr === 'string' && tr.trim() && tr.trim() !== String(STORY.vars[k].label || '').trim();
      });
      const charactersOk = Object.keys(STORY.characters || {}).every(k => {
        const tr = EN_PACK.characters && EN_PACK.characters[k];
        return tr && ['name', 'role'].every(f => typeof tr[f] === 'string' && tr[f].trim() && tr[f].trim() !== String(STORY.characters[k][f] || '').trim());
      });
      const scenesOk = Object.keys(STORY.scenes || {}).every(k => typeof (EN_PACK.scenes && EN_PACK.scenes[k]) === 'string' && EN_PACK.scenes[k].trim() && EN_PACK.scenes[k].trim() !== String(STORY.scenes[k].name || '').trim());
      const dailyOk = (STORY.dailyMods || []).every(m => {
        const tr = EN_PACK.dailyMods && EN_PACK.dailyMods[m.id];
        return tr && ['label', 'desc'].every(f => typeof tr[f] === 'string' && tr[f].trim() && tr[f].trim() !== String(m[f] || '').trim());
      });
      const notesOk = (() => {
        const s = STORY.authorNotes || {}, t = EN_PACK.authorNotes || {};
        if (!t.title || !t.intro || !Array.isArray(t.sections) || t.sections.length !== (s.sections || []).length) return false;
        if (t.title.trim() === String(s.title || '').trim() || t.intro.trim() === String(s.intro || '').trim()) return false;
        return t.sections.every((sec, i) => sec && typeof sec.title === 'string' && sec.title.trim() && typeof sec.body === 'string' && sec.body.trim() && sec.title.trim() !== String(s.sections[i].title || '').trim());
      })();
      const speakersOk = (() => {
        const seen = new Map();
        for (const node of Object.values(STORY.nodes)) {
          const zh = String(node.sp || '');
          if (!zh) continue;
          const tr = EN_PACK.nodes && EN_PACK.nodes[Object.keys(STORY.nodes).find(k => STORY.nodes[k] === node)];
          if (!tr || typeof tr.sp !== 'string' || !tr.sp.trim()) return false;
          if (seen.has(zh) && seen.get(zh) !== tr.sp) return false;
          seen.set(zh, tr.sp);
        }
        return Object.entries(STORY.characters || {}).every(([k, c]) => !seen.has(c.name) || seen.get(c.name) === (EN_PACK.characters[k] || {}).name);
      })();
      if (bad.length) return bad.slice(0, 5).join('; ');
      return nodesOk && endingsOk && chaptersOk && varsOk && charactersOk && scenesOk && dailyOk && notesOk && speakersOk;
    });

    check('38-i18n-ui-switch-en', '切换 English：标题/界面/剧情/选项即时切换，en 文本非空且无中文残留', () => {
      const cjk = /[㐀-鿿　-〿！-｠]/;
      const stripLang = root => {
        const clone = root.cloneNode(true);
        clone.querySelectorAll('.lang-switch, .menu-lang').forEach(node => node.remove());
        return clone.textContent || '';
      };
      G.storage.clearCollect();
      G.showTitle();
      G.setLanguage('en', { force: true, silent: true });
      const startBtn = document.getElementById('btn-start');
      const titleH = document.getElementById('title-h');
      const titleScreen = document.getElementById('title-screen');
      const titleOk = G.language() === 'en' && document.documentElement.lang === 'en' &&
        titleH && titleH.textContent === EN_PACK.story.title && startBtn && startBtn.textContent === 'Start New Story' &&
        !cjk.test(stripLang(titleScreen)) && document.getElementById('title-lang-en').getAttribute('aria-pressed') === 'true';
      G.jumpTo(STORY.start, { fresh: true, noAutoSave: true });
      G.skip();
      const startTr = EN_PACK.nodes[STORY.start];
      const startDom = G.testDom();
      const startOk = startDom.stageText === startTr.t && (startTr.sp ? startDom.speakerText === startTr.sp : startDom.speakerText === '');
      if (!inputChoiceNode) return '缺少选项节点';
      G.jumpTo(inputChoiceNode, { fresh: true, noAutoSave: true });
      G.skip();
      const tr = EN_PACK.nodes[inputChoiceNode];
      const labels = [...document.querySelectorAll('#choices .choice-label')].map(el => el.textContent);
      const choicesOk = labels.length === tr.choices.length && labels.every((t, i) => t === tr.choices[i]);
      const visibleText = root => {
        const clone = root.cloneNode(true);
        clone.querySelectorAll('.hidden').forEach(node => node.remove());
        return clone.textContent || '';
      };
      const visible = `${visibleText(document.getElementById('hud'))} ${visibleText(document.getElementById('dialogue'))}`;
      const ok38 = titleOk && startOk && choicesOk && !cjk.test(visible) && G.testDom().stageText === tr.t &&
        localStorage.getItem(prefix + 'lang') === 'en' && G.langInfo().language === 'en';
      return ok38 ? true : JSON.stringify({ titleOk, startOk, choicesOk, visibleCjk: cjk.test(visible), stageMatch: G.testDom().stageText === tr.t, stored: localStorage.getItem(prefix + 'lang'), lang: G.langInfo().language });
    });

    check('39-i18n-switch-back-lossless', 'English ↔ 中文无损切回：节点状态、历史与中文文案完整恢复', () => {
      G.showTitle();
      G.setLanguage('zh', { force: true, silent: true });
      if (!inputChoiceNode) return '缺少选项节点';
      G.jumpTo(inputChoiceNode, { fresh: true, noAutoSave: true });
      G.skip();
      const zhState = G.state();
      const zhDom = G.testDom();
      const zhLabels = [...document.querySelectorAll('#choices .choice-label')].map(el => el.textContent);
      const zhTitleH = document.getElementById('title-h').textContent;
      const zhStart = document.getElementById('btn-start').textContent;
      G.setLanguage('en', { force: true, silent: true });
      const midState = G.state();
      const enText = G.testDom().stageText;
      const tr = EN_PACK.nodes[inputChoiceNode];
      const enOk = midState.nodeId === zhState.nodeId && equal(midState.vars, zhState.vars) &&
        midState.historyLength === zhState.historyLength && enText === tr.t && G.language() === 'en';
      G.setLanguage('zh', { force: true, silent: true });
      const backState = G.state();
      const backDom = G.testDom();
      const backLabels = [...document.querySelectorAll('#choices .choice-label')].map(el => el.textContent);
      const ok39 = enOk && backState.nodeId === zhState.nodeId && equal(backState.vars, zhState.vars) &&
        backState.historyLength === zhState.historyLength && backDom.stageText === zhDom.stageText &&
        backDom.speakerText === zhDom.speakerText && equal(backLabels, zhLabels) &&
        document.getElementById('title-h').textContent === zhTitleH &&
        document.getElementById('btn-start').textContent === zhStart &&
        G.language() === 'zh' && document.documentElement.lang === 'zh-CN';
      return ok39 ? true : JSON.stringify({ enOk, midState, midText: enText, trText: tr.t, nodeEq: backState.nodeId === zhState.nodeId, varsEq: equal(backState.vars, zhState.vars), histEq: backState.historyLength === zhState.historyLength, textEq: backDom.stageText === zhDom.stageText, speakerEq: backDom.speakerText === zhDom.speakerText, labelsEq: equal(backLabels, zhLabels), titleH: document.getElementById('title-h').textContent, zhTitleH, start: document.getElementById('btn-start').textContent, zhStart, lang: G.language(), htmlLang: document.documentElement.lang });
    });

    check('40-i18n-preference-persistence', '语言偏好持久化：写入该款前缀 localStorage，重新读取优先', () => {
      G.showTitle();
      G.setLanguage('en', { force: true, silent: true });
      const savedEn = localStorage.getItem(prefix + 'lang') === 'en' && G.langInfo().stored === 'en' && G.langInfo().initial === 'en';
      G.setLanguage('zh', { persist: false, force: true, silent: true });
      const prefKept = localStorage.getItem(prefix + 'lang') === 'en' && G.langInfo().stored === 'en' && G.langInfo().initial === 'en';
      G.setLanguage(G.langInfo().initial, { force: true, silent: true });
      const restored = G.language() === 'en' && localStorage.getItem(prefix + 'lang') === 'en' && document.documentElement.lang === 'en';
      G.setLanguage('zh', { force: true, silent: true });
      const savedZh = localStorage.getItem(prefix + 'lang') === 'zh' && G.langInfo().initial === 'zh' && G.language() === 'zh';
      return savedEn && prefKept && restored && savedZh && /^[a-z0-9]{3,4}\.$/.test(prefix);
    });

    check('41-i18n-save-compat', '中文存档兼容：切 English 后可读取继续，历史文案快照迁移为当前语言', () => {
      const cjk = /[㐀-鿿　-〿！-｠]/;
      G.showTitle();
      G.setLanguage('zh', { force: true, silent: true });
      if (!inputChoiceNode) return '缺少选项节点';
      G.jumpTo(inputChoiceNode, { fresh: true, noAutoSave: true });
      G.skip();
      const before = G.state();
      const saved = G.saveSlot(0);
      const rawSlots = JSON.parse(localStorage.getItem(prefix + 'slots') || '[]');
      const legacyHasZhSnapshot = !!(rawSlots[0] && Array.isArray(rawSlots[0].history) && rawSlots[0].history.some(h => cjk.test(String(h.text || ''))));
      G.setLanguage('en', { force: true, silent: true });
      const loaded = G.loadSlot(0);
      G.skip();
      const after = G.state();
      const tr = EN_PACK.nodes[inputChoiceNode];
      const labels = [...document.querySelectorAll('#choices .choice-label')].map(el => el.textContent);
      const choicesOk = labels.length === (tr.choices || []).length && labels.every((t, i) => t === tr.choices[i]);
      G.openPanel('backlog');
      const backlogText = document.getElementById('panel-body').textContent || '';
      const backlogRows = document.querySelectorAll('.backlog-item').length;
      G.closePanel();
      return saved && loaded && legacyHasZhSnapshot && after.nodeId === before.nodeId && equal(after.vars, before.vars) &&
        G.testDom().stageText === tr.t && choicesOk && backlogRows >= 1 && !cjk.test(backlogText) &&
        G.language() === 'en' && JSON.parse(localStorage.getItem(prefix + 'slots') || '[]')[0].nodeId === before.nodeId;
    });

    check('42-ending-compare-table', '结局对照表：全部结局中英文名称与达成条件对照，面板可达', () => {
      G.showTitle();
      G.setLanguage('zh', { force: true, silent: true });
      G.openPanel('compare');
      const rows = [...document.querySelectorAll('.compare-table tbody tr')];
      const info = G.comparePageInfo();
      const endings = STORY.endings || [];
      const rowsOk = rows.length === endings.length && rows.every((tr, i) => {
        const cells = [...tr.querySelectorAll('td')].map(td => td.textContent);
        const en = (EN_PACK.endings && EN_PACK.endings[endings[i].id]) || {};
        const zh = endings[i];
        return cells.length === 5 && cells[1] === zh.title && cells[2] === en.title &&
          cells[3] === (zh.hint || '') && cells[4] === (en.hint || '') &&
          cells[1] && cells[2] && cells[1] !== cells[2] && cells[3] && cells[4] && cells[3] !== cells[4];
      });
      const infoOk = info.panelOpen && info.rowCount === endings.length && info.rows.length === endings.length &&
        info.rows.every(r => r.zhTitle && r.enTitle && r.zhCondition && r.enCondition && r.zhTitle !== r.enTitle);
      G.closePanel();
      G.setLanguage('en', { force: true, silent: true });
      G.openPanel('compare');
      const enTitle = document.getElementById('panel-title').textContent;
      const enRows = document.querySelectorAll('.compare-table tbody tr').length;
      const enHeaders = [...document.querySelectorAll('.compare-table th')].map(th => th.textContent);
      G.closePanel();
      G.setLanguage('zh', { force: true, silent: true });
      return rowsOk && infoOk && enRows === endings.length && enTitle === 'Endings Guide' &&
        enHeaders.includes('Chinese Name') && enHeaders.includes('English Name');
    });

    check('43-share-card-bilingual', '结局分享卡片：按当前语言双语渲染，zh/en 出图不同且可下载', () => {
      const cjk = /[㐀-鿿　-〿！-｠]/;
      G.showTitle();
      G.setLanguage('zh', { force: true, silent: true });
      if (!winEndingNode) return '缺少通关结局';
      G.jumpTo(winEndingNode, { fresh: true, noAutoSave: true });
      const zhCard = G.shareCard();
      G.setLanguage('en', { force: true, silent: true });
      const enCard = G.shareCard();
      G.openPanel('share');
      const sharePanel = document.getElementById('panel-body');
      const panelText = sharePanel ? sharePanel.textContent : '';
      const hasCanvas = !!document.querySelector('#panel-body canvas.share-canvas');
      const hasDownload = !!document.getElementById('share-download');
      G.closePanel();
      G.setLanguage('zh', { force: true, silent: true });
      return zhCard.language === 'zh' && enCard.language === 'en' &&
        zhCard.dataUrlPrefix.startsWith('data:image/jpeg') && enCard.dataUrlPrefix.startsWith('data:image/jpeg') &&
        zhCard.width === enCard.width && zhCard.height === enCard.height &&
        zhCard.colors > 4 && enCard.colors > 4 && zhCard.dataUrlLength > 1000 && enCard.dataUrlLength > 1000 &&
        zhCard.signature && enCard.signature && zhCard.signature !== enCard.signature &&
        hasCanvas && hasDownload && !cjk.test(panelText) && typeof G.downloadShareCard === 'function';
    });

    check('44-i18n-title-pause-controls', '标题画面与暂停菜单：中文/English 控件可点击切换，面板与状态不丢失', () => {
      const cjk = /[㐀-鿿　-〿！-｠]/;
      G.showTitle();
      G.setLanguage('zh', { force: true, silent: true });
      const titleZh = document.getElementById('title-lang-zh');
      const titleEn = document.getElementById('title-lang-en');
      const titleControls = !!titleZh && !!titleEn && titleZh.textContent.trim() === '中文' &&
        titleEn.textContent.trim() === 'English' && titleZh.getAttribute('aria-pressed') === 'true' &&
        titleZh.tagName === 'BUTTON' && titleEn.tagName === 'BUTTON';
      titleEn.click();
      const titleSwitched = G.language() === 'en' && document.getElementById('title-h').textContent === EN_PACK.story.title &&
        document.getElementById('title-lang-en').getAttribute('aria-pressed') === 'true' &&
        document.getElementById('title-lang-zh').getAttribute('aria-pressed') === 'false' &&
        !cjk.test(document.getElementById('title-lang-en').parentElement.cloneNode(true).textContent.replace(/中文/g, ''));
      G.startNew();
      G.skip();
      const before = G.state();
      G.openPanel('menu');
      const menuZh = document.getElementById('menu-lang-zh');
      const menuEn = document.getElementById('menu-lang-en');
      const menuControls = !!menuZh && !!menuEn && menuZh.textContent.trim() === '中文' &&
        menuEn.textContent.trim() === 'English' && menuEn.classList.contains('active') &&
        document.getElementById('panel-title').textContent === 'Story Menu';
      if (!menuZh) return '缺少暂停菜单语言按钮';
      menuZh.click();
      const after = G.state();
      const menuStayed = !document.getElementById('panel-backdrop').classList.contains('hidden') &&
        document.getElementById('panel-title').textContent === '故事菜单';
      const zhText = STORY.nodes[after.nodeId] ? STORY.nodes[after.nodeId].t : '';
      const stateKept = after.nodeId === before.nodeId && equal(after.vars, before.vars) && G.language() === 'zh';
      const switchBack = document.getElementById('menu-lang-zh').classList.contains('active') &&
        document.getElementById('title-lang-zh').getAttribute('aria-pressed') === 'true' &&
        G.testDom().stageText === zhText;
      G.closePanel();
      const ok44 = titleControls && titleSwitched && menuControls && menuStayed && stateKept && switchBack;
      return ok44 ? true : JSON.stringify({ titleControls, titleSwitched, menuControls, menuStayed, stateKept, switchBack });
    });

    check('45-character-gallery', '角色图鉴：Canvas 立绘卡、简介/出场章节、随剧情解锁并持久化', () => {
      G.showTitle();
      G.setLanguage('zh', { force: true, silent: true });
      G.storage.clearRead();
      G.storage.clearChars();
      G.storage.reloadAll();
      G.openPanel('characters');
      const initial = G.charactersPageInfo();
      const canvases = [...document.querySelectorAll('.char-card canvas.char-canvas')];
      const dataUrls = canvases.map(c => c.toDataURL('image/png'));
      const canvasOk = canvases.length === initial.total && canvases.every((c, i) => c.width > 0 && c.height > 0 && /^data:image\/png/.test(dataUrls[i]) && dataUrls[i].length > 1000);
      const initialLocked = document.querySelectorAll('.char-card.locked').length === initial.total;
      const lockedName = document.querySelector('.char-card.locked .char-name');
      const lockedHint = document.querySelector('.char-card.locked .char-role');
      const lockedDom = !!lockedName && lockedName.textContent === '？？？' && !!lockedHint && lockedHint.textContent.length > 3;
      G.closePanel();
      const targetEntry = Object.entries(STORY.nodes).find(([, n]) => n.p && STORY.characters[n.p] && nodeKind(n) !== 'branch');
      if (!targetEntry) return '找不到带角色的节点';
      const charId = targetEntry[1].p;
      const charDef = STORY.characters[charId];
      G.jumpTo(targetEntry[0], { fresh: true, noAutoSave: true });
      const storedChars = JSON.parse(localStorage.getItem(prefix + 'chars') || '[]');
      G.openPanel('characters');
      const after = G.charactersPageInfo();
      const unlockedCard = document.querySelector(`.char-card[data-character="${charId}"]`);
      const unlockedDom = !!unlockedCard && unlockedCard.classList.contains('unlocked') &&
        unlockedCard.querySelector('.char-name').textContent === charDef.name &&
        unlockedCard.querySelector('.char-role').textContent === (charDef.role || '') &&
        unlockedCard.querySelector('.char-chapters').textContent.includes('出场章节：') &&
        unlockedCard.querySelector('.char-badge').textContent === '已解锁' &&
        unlockedCard.querySelector('canvas.char-canvas').toDataURL('image/png') !== dataUrls[0];
      const infoOk = after.rows.some(r => r.key === charId && r.unlocked && r.chapters.length > 0 && r.chapterLabels.length > 0);
      G.storage.reloadAll();
      G.openPanel('characters');
      const persisted = G.charactersPageInfo().rows.some(r => r.key === charId && r.unlocked) && storedChars.includes(charId);
      G.closePanel();
      return initial.total > 0 && initialLocked && lockedDom && canvasOk && after.unlocked >= 1 && unlockedDom && infoOk && persisted;
    });

    check('46-ending-review', '多结局对比回顾：已解锁摘要/达成条件 + 本局节点时间线回顾与持久化', () => {
      G.showTitle();
      G.setLanguage('zh', { force: true, silent: true });
      G.storage.clearCollect();
      G.storage.clearTimeline();
      if (!winEndingNode) return '缺少通关结局';
      G.jumpTo(winEndingNode, { fresh: true, noAutoSave: true });
      const endedState = G.state();
      const endingId = endedState.endingId;
      const endingDef = STORY.endings.find(e => e.id === endingId);
      const timelineState = endedState.timeline;
      G.openPanel('endingsReview');
      const rows = [...document.querySelectorAll('.review-card')];
      const info = G.endingsReviewInfo();
      const timelineEls = [...document.querySelectorAll('.review-timeline .timeline-node')];
      const unlockedRow = document.querySelector(`.review-card[data-ending-id="${endingId}"]`);
      const unlockedDom = !!unlockedRow && unlockedRow.classList.contains('unlocked') &&
        unlockedRow.querySelector('.review-card-title').textContent === endingDef.title &&
        unlockedRow.querySelector('.review-card-summary').textContent.includes((endingDef.desc || '').slice(0, 12)) &&
        unlockedRow.querySelector('.review-card-condition').textContent.includes((endingDef.hint || '').slice(0, 8));
      const lockedRow = document.querySelector('.review-card.locked');
      const lockedDom = !!lockedRow && lockedRow.querySelector('.review-card-title').textContent === '？？？' &&
        lockedRow.querySelector('.review-card-summary').textContent.length > 4;
      const timelineOk = info.timelineCount >= 1 && timelineEls.length === info.timelineCount &&
        info.timeline.includes(endedState.nodeId) && timelineEls.some(el => el.dataset.nodeId === endedState.nodeId) &&
        timelineState.includes(endedState.nodeId);
      const summaryText = document.querySelector('.review-wrap .panel-note').textContent;
      G.closePanel();
      G.showTitle();
      const titleInfo = G.endingsReviewInfo();
      const persistedTimeline = titleInfo.timelineCount >= 1 && titleInfo.timeline.includes(endedState.nodeId);
      return rows.length === STORY.endings.length && info.rows.length === STORY.endings.length &&
        summaryText.includes(String(STORY.endings.length)) && unlockedDom && lockedDom && timelineOk && persistedTimeline;
    });

    check('47-chapter-select', '章节直达：未解锁置灰禁用，已通关章节从标题直接重进并持久化', () => {
      G.showTitle();
      G.setLanguage('zh', { force: true, silent: true });
      G.storage.clearChapters();
      G.storage.reloadAll();
      G.openPanel('chapters');
      const info0 = G.chapterSelectInfo();
      const cards0 = [...document.querySelectorAll('.chapter-card')];
      const allLocked0 = cards0.length === STORY.chapters.length && cards0.every(b => b.disabled && b.classList.contains('locked') && b.getAttribute('aria-disabled') === 'true');
      const titleOpened = document.getElementById('panel-title').textContent === '章节直达';
      G.closePanel();
      const chapterNums = (STORY.chapters || []).map(c => Number(c.n)).sort((a, b) => a - b);
      const lastCh = chapterNums[chapterNums.length - 1];
      const lastNode = Object.entries(STORY.nodes).find(([, n]) => Number(n.ch) === lastCh && nodeKind(n) !== 'branch');
      if (!lastNode) return '找不到末章节点';
      G.jumpTo(lastNode[0], { fresh: true, noAutoSave: true });
      const clearedStored = JSON.parse(localStorage.getItem(prefix + 'chapters') || '[]');
      G.showTitle();
      G.openPanel('chapters');
      const info1 = G.chapterSelectInfo();
      const unlockedCards = [...document.querySelectorAll('.chapter-card.unlocked')];
      const lockedCards = [...document.querySelectorAll('.chapter-card.locked')];
      const domStates = unlockedCards.length === info1.cleared && lockedCards.length === info1.total - info1.cleared &&
        unlockedCards.every(b => !b.disabled && b.getAttribute('aria-disabled') === 'false') &&
        lockedCards.every(b => b.disabled && b.getAttribute('aria-disabled') === 'true');
      const firstUnlocked = unlockedCards[0];
      const targetN = firstUnlocked ? Number(firstUnlocked.dataset.chapter) : 0;
      if (firstUnlocked) firstUnlocked.click();
      const s = G.state();
      const started = s.mode === 'play' && Number(s.chapter) === targetN && targetN === 1 &&
        document.getElementById('panel-backdrop').classList.contains('hidden') &&
        s.nodeId === chapterEntryNodeForTest(targetN);
      return info0.total === STORY.chapters.length && info0.cleared === 0 && allLocked0 && titleOpened &&
        info1.cleared === chapterNums.length - 1 && domStates && targetN === 1 &&
        clearedStored.includes(1) && clearedStored.length === chapterNums.length - 1 && started;
    });

    check('48-achievement-wall', '成就墙：首通/全结局/收集率三类徽章 Canvas 展示与状态联动', () => {
      G.showTitle();
      G.setLanguage('zh', { force: true, silent: true });
      G.storage.clearCollect();
      G.openPanel('achievements');
      const cards0 = [...document.querySelectorAll('.achievement-card')];
      const canvases0 = cards0.map(c => c.querySelector('canvas.achievement-badge-canvas'));
      const urls0 = canvases0.map(c => c ? c.toDataURL('image/png') : '');
      const canvasOk0 = cards0.length === 3 && canvases0.every((c, i) => !!c && c.width > 0 && c.height > 0 && /^data:image\/png/.test(urls0[i]) && urls0[i].length > 1500);
      const info0 = G.achievementWallInfo();
      const first0 = info0.badges.find(b => b.id === 'first_clear');
      const all0 = info0.badges.find(b => b.id === 'all_endings');
      const cardFirst0 = document.querySelector('.achievement-card[data-badge="first_clear"]');
      const dom0 = !!cardFirst0 && cardFirst0.classList.contains('locked') &&
        cardFirst0.querySelector('.ach-title').textContent === '首通' &&
        cardFirst0.querySelector('.ach-progress').textContent.includes('0 /');
      G.closePanel();
      if (!winEndingNode) return '缺少通关结局';
      G.jumpTo(winEndingNode, { fresh: true, noAutoSave: true });
      G.openPanel('achievements');
      const info1 = G.achievementWallInfo();
      const first1 = info1.badges.find(b => b.id === 'first_clear');
      const cardFirst1 = document.querySelector('.achievement-card[data-badge="first_clear"]');
      const firstCanvas1 = cardFirst1 ? cardFirst1.querySelector('canvas.achievement-badge-canvas') : null;
      const dom1 = !!cardFirst1 && cardFirst1.classList.contains('unlocked') &&
        cardFirst1.querySelector('.ach-status').textContent === '已解锁' &&
        firstCanvas1 && firstCanvas1.toDataURL('image/png') !== urls0[0];
      G.closePanel();
      const endingIds = Object.entries(STORY.nodes).filter(([, n]) => nodeKind(n) === 'ending').map(([id]) => id);
      for (const id of endingIds) G.jumpTo(id, { fresh: true, noAutoSave: true });
      G.openPanel('achievements');
      const info2 = G.achievementWallInfo();
      const all2 = info2.badges.find(b => b.id === 'all_endings');
      const coll2 = info2.badges.find(b => b.id === 'collection_100');
      const cardAll2 = document.querySelector('.achievement-card[data-badge="all_endings"]');
      const domAll2 = !!cardAll2 && cardAll2.classList.contains('unlocked');
      const consistent = info2.badges.length === 3 && !!coll2 &&
        coll2.unlocked === (info2.overall.collected >= info2.overall.total) &&
        info2.canvases === 3 && info2.localCollected === STORY.endings.length;
      G.closePanel();
      return canvasOk0 && info0.canvases === 3 && !!first0 && !first0.unlocked && !!all0 && !all0.unlocked && dom0 &&
        !!first1 && first1.unlocked && dom1 && !!all2 && all2.unlocked && domAll2 && consistent;
    });

    check('49-enhance-bilingual', '新增页面双语即时切换：角色图鉴/结局回顾/章节直达/成就墙与标题入口', () => {
      const cjk = /[㐀-鿿　-〿！-｠]/;
      const strip = root => { const c = root.cloneNode(true); c.querySelectorAll('.menu-lang').forEach(n => n.remove()); return c.textContent || ''; };
      G.showTitle();
      G.setLanguage('zh', { force: true, silent: true });
      G.openPanel('characters');
      const zhTitle = document.getElementById('panel-title').textContent;
      G.setLanguage('en', { force: true, silent: true });
      const enPanelTitle = document.getElementById('panel-title').textContent;
      const enPanelOpen = !document.getElementById('panel-backdrop').classList.contains('hidden');
      const enPanelText = strip(document.getElementById('panel'));
      const enOpen = enPanelOpen && enPanelTitle === 'Character Gallery' && !cjk.test(enPanelText);
      G.closePanel();
      const titles = [
        ['endingsReview', 'Ending Review'],
        ['chapters', 'Chapter Select'],
        ['achievements', 'Achievement Wall']
      ];
      const checks = [];
      for (const [kind, expected] of titles) {
        G.openPanel(kind);
        const title = document.getElementById('panel-title').textContent;
        const text = strip(document.getElementById('panel'));
        checks.push(title === expected && !cjk.test(text));
        G.closePanel();
      }
      G.openPanel('achievements');
      G.setLanguage('zh', { force: true, silent: true });
      const backZh = document.getElementById('panel-title').textContent === '成就墙' &&
        !document.getElementById('panel-backdrop').classList.contains('hidden');
      G.closePanel();
      G.setLanguage('en', { force: true, silent: true });
      const titleButtons = ['btn-characters-title', 'btn-review-title', 'btn-chapters-title', 'btn-achievements-title']
        .map(id => document.getElementById(id).textContent);
      const buttonsOk = JSON.stringify(titleButtons) === JSON.stringify(['Character Gallery', 'Ending Review', 'Chapter Select', 'Achievement Wall']);
      G.setLanguage('zh', { force: true, silent: true });
      const zhButtons = ['btn-characters-title', 'btn-review-title', 'btn-chapters-title', 'btn-achievements-title']
        .map(id => document.getElementById(id).textContent);
      const ok49 = zhTitle === '角色图鉴' && enOpen && checks.every(Boolean) && backZh && buttonsOk &&
        JSON.stringify(zhButtons) === JSON.stringify(['角色图鉴', '结局回顾', '章节直达', '成就墙']);
      return ok49 ? true : JSON.stringify({ zhTitle, enOpen, enPanelTitle, enPanelOpen, enCjkSample: enPanelText.slice(0,200), checks, backZh, buttonsOk, titleButtons, zhButtons });
    });

    await nap();
  } catch (error) {
    check('99-suite', '自测套件运行无异常', () => String((error && error.stack) || error));
  } finally {
    restoreStorage();
    try { G.showTitle(); } catch { /* ignore */ }
    window.__TEST.done = true;
    updateReport();
  }
  return window.__TEST;
}
