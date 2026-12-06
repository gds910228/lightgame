import { LEVELS, LEVEL_BY_ID } from './levels.js';
import { solveGrid, validateGrid, candidateMask, defaultBlocks } from './solver.js';
import { encodeShare, decodeShare, defaultSettings, canonicalJson, checksum, sealPayload } from './share.js';
import { NumaEditor } from './editor.js';
import { NumaAudio } from './audio.js';
import { BoardRenderer } from './renderer.js';
import {
  seedFromDate, getVariant, getDailyLevel, dailyPRNG, utcToday, addUTCDate,
  recentDates, calculateStreak, isValidUTCDate
} from './daily.js';

const $ = (id) => document.getElementById(id);
const clone = (value) => JSON.parse(JSON.stringify(value));
const params = new URLSearchParams(location.search);
const testing = params.get('autotest') === '1';
const DIFFICULTY_ZH = { tutorial: '启蒙', easy: '简单', medium: '中等', hard: '困难', expert: '专家', custom: '自定义' };
const STORAGE = { best: 'ngw.best', slots: 'ngw.slots', mute: 'ngw.mute', completed: 'ngw.completed', daily: 'ngw.daily', dailyBest: 'ngw.dailyBest' };
const canvas = $('board');
const renderer = new BoardRenderer(canvas);
let noAuto = false, reportTarget = null, mode = 'title', status = 'ready', paused = false;
let level = null, grid = [], notes = [], wrong = new Set(), selected = 0, notesMode = false;
let history = [], mistakes = 0, hints = 0, elapsed = 0, score = 0, frame = 0, hitstop = 0;
let fromEditor = false, lastNumpadSize = 0, toastFrame = 0, pointerActive = false;
let reports = [], activeDaily = null, currentOfficial = -1;
let best = safeNumber(STORAGE.best, 0), completed = readCompleted();
let dailyProgress = loadDailyProgress(), dailyBestMap = loadDailyBest();
const audio = new NumaAudio(safeGet(STORAGE.mute) === '1');

function safeGet(key) { try { return localStorage.getItem(key); } catch { return null; } }
function safeSet(key, value) { try { localStorage.setItem(key, String(value)); return true; } catch { return false; } }
function safeNumber(key, fallback) { const value = Number(safeGet(key)); return Number.isFinite(value) && value >= 0 ? Math.floor(value) : fallback; }
function readCompleted() { try { const a = JSON.parse(safeGet(STORAGE.completed) || '[]'); return new Set(Array.isArray(a) ? a.filter((id) => LEVEL_BY_ID.has(id)) : []); } catch { return new Set(); } }
function saveCompleted() { safeSet(STORAGE.completed, JSON.stringify([...completed].slice(-100))); }
function updateBest(value) { const previous = best; best = Math.max(best, Math.floor(value)); safeSet(STORAGE.best, best); syncBest(); if (best !== previous) globalThis.play68_submitScore?.(best); return best; }
function syncBest() { $('top-best').textContent = best; $('title-best').textContent = best; }

function loadDailyProgress() {
  try {
    const value = JSON.parse(safeGet(STORAGE.daily) || '{}');
    const dates = Array.isArray(value.dates) ? value.dates.filter(isValidUTCDate) : [];
    return { dates: [...new Set(dates)].sort() };
  } catch { return { dates: [] }; }
}
function loadDailyBest() {
  try {
    const value = JSON.parse(safeGet(STORAGE.dailyBest) || '{}'), out = {};
    if (!value || typeof value !== 'object' || Array.isArray(value)) return out;
    for (const [date, entry] of Object.entries(value)) {
      if (!isValidUTCDate(date) || !entry || typeof entry !== 'object') continue;
      if (![entry.score, entry.time, entry.hints, entry.mistakes].every(Number.isInteger) || entry.score < 0 || entry.time < 0 || entry.hints < 0 || entry.mistakes < 0) continue;
      out[date] = {
        score: entry.score, time: entry.time, hints: entry.hints, mistakes: entry.mistakes,
        levelIndex: Number.isInteger(entry.levelIndex) ? entry.levelIndex : 0,
        seed: Number.isInteger(entry.seed) ? entry.seed >>> 0 : 0,
        modifierId: typeof entry.modifierId === 'string' ? entry.modifierId.slice(0, 120) : '',
        completedAt: typeof entry.completedAt === 'string' ? entry.completedAt.slice(0, 30) : '',
      };
    }
    return out;
  } catch { return {}; }
}
function persistDaily() {
  try {
    localStorage.setItem(STORAGE.daily, JSON.stringify({ version: 1, dates: dailyProgress.dates }));
    localStorage.setItem(STORAGE.dailyBest, JSON.stringify(dailyBestMap)); return true;
  } catch { return false; }
}
function copyVariant(variant) { return variant ? clone(variant) : null; }
function markDailyComplete(variant, finalScore) {
  // This path is reached only after every non-given cell was genuinely filled.
  const expected = variant ? getDailyLevel(variant.date) : null;
  const actualGrid = !!variant && !fromEditor && status === 'complete' && currentOfficial === variant.levelIndex && level?.id === variant.levelId && grid.every((value, index) => value === level.solution[index]);
  const actualVariant = !!expected && level.givens.every((value, index) => value === expected.givens[index]) && level.solution.every((value, index) => value === expected.solution[index]) && level.regions.every((value, index) => value === expected.regions[index]);
  if (!actualGrid || !actualVariant) return false;
  if (!dailyProgress.dates.includes(variant.date)) dailyProgress.dates = [...dailyProgress.dates, variant.date].sort();
  const time = Math.max(0, Math.floor(elapsed)), previous = dailyBestMap[variant.date];
  if (!previous || finalScore > previous.score || (finalScore === previous.score && time < previous.time)) {
    dailyBestMap[variant.date] = { score: finalScore, time, hints, mistakes, levelIndex: variant.levelIndex, seed: variant.seed, modifierId: variant.modifier.id, completedAt: new Date().toISOString() };
  }
  persistDaily(); renderDailyPanel(); updateDailySession(); return true;
}
function renderDailyPanel() {
  const today = utcToday(), variant = getVariant(today);
  $('daily-date').textContent = `${today} · UTC`; $('daily-seed').textContent = `SEED ${variant.seedHex}`;
  $('daily-level').textContent = `${String(variant.levelNumber).padStart(3, '0')} · ${variant.levelName}`;
  $('daily-modifier').textContent = variant.modifier.label;
  $('daily-par').textContent = `挑战目标 ${variant.modifier.targetPar} 秒 · 数字重标保持穷举唯一`;
  $('daily-streak').textContent = calculateStreak(dailyProgress.dates, today); $('daily-total').textContent = dailyProgress.dates.length;
  const best = dailyBestMap[today]; $('daily-best').textContent = best ? `${best.score} 分 / ${formatTime(best.time)}` : '—';
  $('daily-start').textContent = dailyProgress.dates.includes(today) ? '重温今日挑战' : '开始今日挑战';
  const calendar = $('daily-calendar'); calendar.textContent = ''; const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
  for (const date of recentDates(today, 7)) {
    const cell = document.createElement('div'), done = dailyProgress.dates.includes(date);
    cell.className = `daily-day${done ? ' done' : ''}${date === today ? ' today' : ''}`;
    cell.dataset.date = date; cell.setAttribute('aria-label', `${date}${done ? ' 已完成' : ' 未完成'}`);
    const weekday = new Date(`${date}T00:00:00.000Z`).getUTCDay();
    cell.innerHTML = `<span>周${weekdays[weekday]}</span><b>${date.slice(8)}</b><small>${done ? '✓' : '·'}</small>`;
    calendar.appendChild(cell);
  }
}
function updateDailySession() {
  const panel = $('daily-session'); panel.classList.toggle('hidden', !activeDaily);
  if (!activeDaily) { panel.textContent = ''; return; }
  const best = dailyBestMap[activeDaily.date];
  panel.textContent = `每日挑战 · ${activeDaily.date} UTC · SEED ${activeDaily.seedHex} · 第 ${activeDaily.levelNumber} 题「${activeDaily.levelName}」 · ${activeDaily.modifier.label} · 目标 ${activeDaily.modifier.targetPar} 秒 · 每日最佳 ${best ? `${best.score} 分` : '—'}`;
}
function startDaily(dateStr = utcToday()) {
  const variant = getVariant(dateStr);
  loadLevel(getDailyLevel(dateStr), { daily: variant, officialIndex: variant.levelIndex });
  toast(`每日挑战 ${variant.date}：${variant.modifier.label}`); return copyVariant(variant);
}

function report(kind, payload = {}) {
  const message = { kind, ...payload };
  reports.push(message); if (reports.length > 160) reports.shift();
  try {
    if (reportTarget) reportTarget(message);
    else if (window.parent !== window) window.parent.postMessage({ source: 'lightgame', type: 'lightgame:report', payload: message }, '*');
  } catch { /* Embedding failures never interrupt play. */ }
}
function reportProgress() {
  if (!level) return;
  report('progress', { levelId: level.id || 'custom', score: scoreNow(), progress: Math.round(progress() * 100) / 100 });
}
function toast(message, error = false) {
  const el = $('toast'); el.textContent = message; el.classList.toggle('error', error); el.classList.add('show'); toastFrame = 150;
}
function formatTime(seconds) { const s = Math.max(0, Math.floor(seconds)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }
function correctCount() {
  if (!level?.solution) return 0;
  let count = 0;
  for (let i = 0; i < grid.length; i++) if (!level.givens[i] && grid[i] === level.solution[i]) count++;
  return count;
}
function blankCount() { return level ? level.givens.filter((v) => !v).length : 0; }
function progress() { const blanks = blankCount(); return blanks ? correctCount() / blanks * 100 : 0; }
function timeBonus() { return status === 'complete' ? Math.max(0, (level?.par || level?.size ** 2 * 10 || 0) - Math.floor(elapsed)) * 2 : 0; }
function baseScoreNow() { return Math.max(0, correctCount() * 100 - mistakes * 120 - hints * 75 + timeBonus()); }
function scoreNow() { return Math.round(baseScoreNow() * (activeDaily?.modifier.scoreMultiplier || 1)); }
function isActive() { return mode === 'play' && ['ready', 'progress'].includes(status) && !paused; }

function officialToPlayable(input) {
  const n = input.size;
  return {
    ...clone(input), id: input.id || 'custom', size: n,
    settings: { ...defaultSettings(n), name: input.settings?.name || `${DIFFICULTY_ZH[input.difficulty] || '自定义'} · ${n}×${n} ${input.variant === 'jigsaw' ? '异形谜盘' : '标准谜盘'}`, variant: input.variant || input.settings?.variant || 'block', difficulty: input.difficulty || input.settings?.difficulty || 'custom', ...(input.settings || {}) },
    par: input.par || n * n * (input.difficulty === 'expert' ? 18 : input.difficulty === 'hard' ? 15 : 10),
  };
}
function loadLevel(input, options = {}) {
  activeDaily = options.daily ? getVariant(options.daily.date) : null;
  let source = activeDaily ? getDailyLevel(activeDaily.date) : input;
  if (!activeDaily) {
    if (typeof input === 'string') source = LEVEL_BY_ID.get(input);
    else if (typeof input === 'number') source = LEVELS[Math.max(0, Math.min(LEVELS.length - 1, Math.floor(input)))];
  }
  if (!source) throw new Error('找不到指定题目');
  currentOfficial = activeDaily ? activeDaily.levelIndex : LEVELS.findIndex((item) => item.id === source.id);
  level = officialToPlayable(source);
  const valid = validateGrid(level, { connected: true, requireSolution: true });
  if (!valid.ok) throw new Error(valid.error);
  grid = level.givens.slice(); notes = Array.from({ length: grid.length }, () => new Set()); wrong = new Set();
  selected = level.givens.findIndex((v) => !v); if (selected < 0) selected = 0;
  history = []; mistakes = 0; hints = 0; elapsed = 0; score = 0; hitstop = 0; paused = false; notesMode = false;
  status = 'ready'; mode = 'play'; fromEditor = !!options.fromEditor;
  $('result-screen').classList.add('hidden'); $('pause-screen').classList.add('hidden'); $('title-screen').classList.add('hidden');
  $('play-status').textContent = activeDaily ? '每日数字已确定性重标；提示始终从当前盘面运行真实求解器。' : '选择空格填数；同单元会高亮，提示来自当前唯一解。';
  if (activeDaily) $('canvas-frame').dataset.dailyTheme = activeDaily.modifier.theme; else $('canvas-frame').removeAttribute('data-daily-theme');
  updateDailySession(); setModeClass(); syncModeUI(); render();
  report('ready', { levelId: level.id, size: level.size, score: 0, progress: 0, ...(activeDaily ? { daily: { date: activeDaily.date, seed: activeDaily.seed, modifier: activeDaily.modifier.id } } : {}) });
  return getState();
}
function restart() { return level && loadLevel(level, { fromEditor, daily: activeDaily }); }
function showTitle() {
  mode = 'title'; status = 'ready'; paused = false; pointerActive = false; activeDaily = null; currentOfficial = -1;
  toastFrame = 0; $('toast').classList.remove('show', 'error'); $('toast').textContent = '';
  $('canvas-frame').removeAttribute('data-daily-theme'); updateDailySession();
  $('title-screen').classList.remove('hidden'); $('pause-screen').classList.add('hidden'); $('result-screen').classList.add('hidden');
  setModeClass(); syncModeUI(); renderDailyPanel(); render();
}
function setModeClass() {
  document.body.classList.remove('title-mode', 'play-mode', 'editor-mode'); document.body.classList.add(`${mode}-mode`);
  $('nav-play').classList.toggle('active', mode !== 'editor'); $('nav-editor').classList.toggle('active', mode === 'editor');
}
function syncModeUI() {
  $('title-screen').classList.toggle('hidden', mode !== 'title');
  if (mode !== 'play') { $('pause-screen').classList.add('hidden'); $('result-screen').classList.add('hidden'); }
  syncEditorUI();
}
function showResult() {
  if (status === 'complete') {
    $('result-seal').textContent = '成'; $('result-title').textContent = '谜盘完成';
    const shownBest = activeDaily ? (dailyBestMap[activeDaily.date]?.score || 0) : best;
    $('result-meta').textContent = `${formatTime(elapsed)} · ${hints} 次提示 · ${mistakes} 次失误 · ${activeDaily ? '每日最佳' : '最佳'} ${shownBest}`;
    $('result-undo').classList.add('hidden'); $('restart-button').textContent = activeDaily ? '再挑战一次' : '再来一局';
  } else {
    $('result-seal').textContent = '误'; $('result-title').textContent = '墨迹已满';
    $('result-meta').textContent = `失误达到 ${level.settings.mistakeLimit} 次 · 可撤销最后一笔或重新开局`;
    $('result-undo').classList.remove('hidden'); $('restart-button').textContent = '重新开局';
  }
  $('result-score').textContent = scoreNow(); $('result-screen').classList.remove('hidden');
}
function completeGame() {
  if (status === 'complete') return;
  status = 'complete'; score = scoreNow();
  if (activeDaily) markDailyComplete(activeDaily, score);
  else {
    updateBest(score);
    if (!fromEditor && level.id && LEVEL_BY_ID.has(level.id)) { completed.add(level.id); saveCompleted(); renderPuzzleList(); }
  }
  reportProgress(); report('complete', { levelId: level.id, score, progress: 100, time: Math.floor(elapsed), hints, mistakes, ...(activeDaily ? { daily: { date: activeDaily.date, seed: activeDaily.seed, streak: calculateStreak(dailyProgress.dates, activeDaily.date) } } : {}) });
  audio.sfx('complete'); renderer.burst(selected, '#d69b3c', 28); showResult();
}
function gameOver() {
  if (status === 'gameOver') return;
  status = 'gameOver'; score = scoreNow(); reportProgress(); report('gameOver', { levelId: level.id, score, progress: Math.round(progress()), reason: 'mistake-limit', mistakes });
  audio.sfx('gameOver'); showResult();
}
function playSnapshot() {
  return { grid: grid.slice(), notes: notes.map((set) => [...set]), wrong: [...wrong], mistakes, hints, elapsed, status, selected };
}
function pushPlayHistory() { history.push(playSnapshot()); if (history.length > 120) history.shift(); }
function undoPlay() {
  if (mode !== 'play' || !history.length) return false;
  const previous = history.pop();
  grid = previous.grid.slice(); notes = previous.notes.map((a) => new Set(a)); wrong = new Set(previous.wrong);
  mistakes = previous.mistakes; hints = previous.hints; elapsed = previous.elapsed; status = previous.status; selected = previous.selected;
  paused = false; score = scoreNow(); $('result-screen').classList.add('hidden'); $('pause-screen').classList.add('hidden');
  audio.sfx('undo'); reportProgress(); toast('已撤销上一笔'); render(); return true;
}
function selectCell(index) {
  if (!level || !Number.isInteger(index) || index < 0 || index >= grid.length) return false;
  selected = index; audio.sfx('click'); render(); return true;
}
function moveSelection(dr, dc) {
  const n = mode === 'editor' ? editor.draft.size : level?.size;
  if (!n) return false;
  const current = mode === 'editor' ? editor.selected : selected;
  const r = Math.floor(current / n), c = current % n;
  const nr = Math.max(0, Math.min(n - 1, r + dr)), nc = Math.max(0, Math.min(n - 1, c + dc));
  return mode === 'editor' ? editor.select(nr * n + nc) : selectCell(nr * n + nc);
}
function clearPeerNotes(index, value) {
  const n = level.size, r = Math.floor(index / n), c = index % n;
  for (let i = 0; i < grid.length; i++) if (Math.floor(i / n) === r || i % n === c || level.regions[i] === level.regions[index]) notes[i].delete(value);
}
function inputValue(value) {
  if (!isActive() || !level) return false;
  const n = level.size, index = selected;
  if (!Number.isInteger(value) || value < 0 || value > n) return false;
  if (level.givens[index]) { toast('琥珀印记是固定线索，不能修改', true); return false; }
  if (notesMode && value > 0) {
    if (!level.settings.notes) { toast('本题已关闭候选笔记', true); return false; }
    if (grid[index]) return false;
    pushPlayHistory();
    if (notes[index].has(value)) notes[index].delete(value); else notes[index].add(value);
    audio.sfx('click'); render(); return true;
  }
  if (value === 0) {
    if (!grid[index] && !notes[index].size && !wrong.has(index)) return false;
    pushPlayHistory(); grid[index] = 0; notes[index].clear(); wrong.delete(index); score = scoreNow(); audio.sfx('undo'); reportProgress(); render(); return true;
  }
  if (grid[index] === value) return false;
  pushPlayHistory(); notes[index].clear(); grid[index] = value;
  if (!level.solution || value !== level.solution[index]) {
    wrong.add(index); mistakes++; status = 'progress'; hitstop = .075; renderer.burst(index, '#b74e42', 9); audio.sfx('error'); score = scoreNow();
    if (mistakes >= level.settings.mistakeLimit) gameOver(); else { reportProgress(); toast(`此数与唯一解不符，还可失误 ${level.settings.mistakeLimit - mistakes} 次`, true); }
  } else {
    wrong.delete(index); status = 'progress'; clearPeerNotes(index, value); hitstop = .06; renderer.burst(index); audio.sfx('fill'); score = scoreNow();
    if (grid.every((v, i) => v === level.solution[i])) completeGame(); else reportProgress();
  }
  render(); return true;
}
function toggleNotes() {
  if (!isActive()) return false;
  if (!level.settings.notes) { toast('本题已关闭候选笔记', true); return false; }
  notesMode = !notesMode; audio.sfx('click'); render(); return notesMode;
}
function solveCurrent({ maxNodes = 200000 } = {}) {
  if (!level) return { valid: false, error: '尚未载入题目', solutions: [], count: 0, unique: false, exhausted: false, unknown: true };
  return solveGrid({ size: level.size, regions: level.regions, givens: grid }, { maxSolutions: 2, maxNodes });
}
function hint() {
  if (!isActive()) return false;
  const result = solveCurrent();
  if (!result.valid || (result.exhausted && result.count === 0)) { toast('当前盘面无解，请撤销错误填数', true); return false; }
  if (result.unknown) { toast('求解节点达到上限，暂不能证明唯一解', true); return false; }
  if (!result.unique) { toast('当前盘面并非唯一解，无法给出确定提示', true); return false; }
  let index = selected;
  if (grid[index] === result.solution[index]) index = grid.findIndex((v, i) => v !== result.solution[i]);
  if (index < 0) return false;
  pushPlayHistory(); hints++; grid[index] = result.solution[index]; wrong.delete(index); notes[index].clear(); selected = index;
  clearPeerNotes(index, grid[index]); status = 'progress'; score = scoreNow(); renderer.burst(index, '#d69b3c', 16); audio.sfx('hint');
  $('play-status').textContent = `求解器在 r${Math.floor(index / level.size) + 1}c${index % level.size + 1} 找到唯一候选。`;
  if (grid.every((v, i) => v === level.solution[i])) completeGame(); else reportProgress();
  render(); return { ...result, placed: index };
}
function togglePause(force) {
  if (mode !== 'play' || !['ready', 'progress'].includes(status)) return false;
  paused = typeof force === 'boolean' ? force : !paused;
  $('pause-screen').classList.toggle('hidden', !paused); $('pause-button').textContent = paused ? '继续 P' : '暂停 P'; render(); return paused;
}
function toggleMute() { const muted = audio.toggle(); safeSet(STORAGE.mute, muted ? '1' : '0'); syncMute(); return muted; }
function syncMute() { $('mute-button').textContent = audio.muted ? '×' : '♪'; $('mute-button').setAttribute('aria-label', audio.muted ? '取消静音' : '静音'); }

const editor = new NumaEditor(9, () => { if (mode === 'editor') render(); });
function openEditor(source) {
  activeDaily = null; currentOfficial = -1; $('canvas-frame').removeAttribute('data-daily-theme'); updateDailySession();
  if (source) editor.load(officialToPlayable(source));
  else if (mode === 'play' && level) editor.load(level);
  mode = 'editor'; status = 'ready'; paused = false; level = editor.draft;
  setModeClass(); syncModeUI(); $('editor-status').textContent = '先放置线索，再测试唯一解。'; $('editor-status').classList.remove('error'); render();
}
function editorError(message) { $('editor-status').textContent = message; $('editor-status').classList.add('error'); toast(message, true); }
function editorOkay(message) { $('editor-status').textContent = message; $('editor-status').classList.remove('error'); toast(message); }
function checkEditorUnique() {
  const draft = editor.draft;
  const valid = validateGrid(draft, { connected: true });
  if (!valid.ok) return { ok: false, error: valid.error };
  if (!draft.givens.some(Boolean)) return { ok: false, error: '至少放置一个已知数线索' };
  if (draft.givens.every(Boolean)) return { ok: false, error: '题目没有可填空格：请至少撤去一个线索' };
  const result = solveGrid({ size: draft.size, regions: draft.regions, givens: draft.givens }, { maxSolutions: 2, maxNodes: 200000 });
  if (result.unknown) return { ok: false, error: `无法判定：求解已达到 ${result.nodes} 节点上限，请增加线索或调整区域`, result };
  if (result.count === 0) return { ok: false, error: '此题无解：请检查行、列、区域和已知数', result };
  if (result.count > 1 || !result.unique || !result.exhausted) return { ok: false, error: '此题有多个解：请增加线索后再测试', result };
  if (!result.exhausted || result.count !== 1) return { ok: false, error: '唯一解证明未完成', result };
  return { ok: true, result };
}
function testEditor() {
  const checked = checkEditorUnique();
  if (!checked.ok) { editorError(checked.error); return checked; }
  editor.draft.solution = checked.result.solution.slice();
  editorOkay(`唯一解验证通过：${checked.result.nodes} 节点，进入测试玩法`);
  loadLevel({ ...editor.snapshot(), id: 'custom', clues: null, nodes: null, generation: null, solution: checked.result.solution }, { fromEditor: true });
  return { ok: true, ...checked.result };
}
function exportEditor() {
  const checked = checkEditorUnique();
  if (!checked.ok) { editorError(checked.error); throw new Error(checked.error); }
  editor.draft.solution = checked.result.solution.slice();
  return encodeShare(editor.draft);
}
function importEditor(code) {
  try {
    const imported = decodeShare(code);
    const result = solveGrid(imported, { maxSolutions: 2, maxNodes: 200000 });
    if (result.unknown) throw new Error('导入题目超过求解节点上限，唯一性未知');
    if (!result.unique || !result.exhausted || result.count !== 1) throw new Error(result.count ? '导入题目有多个解，已拒绝' : '导入题目无解，已拒绝');
    imported.solution = result.solution.slice(); openEditor(imported); editorOkay('分享谜盘已导入，并通过唯一解复核'); return true;
  } catch (error) { editorError(error.message); throw error; }
}

function readSlots() {
  try {
    const data = JSON.parse(safeGet(STORAGE.slots) || '[null,null,null]');
    if (!Array.isArray(data) || data.length !== 3) return [null, null, null];
    return data.map((slot) => {
      if (slot === null) return null;
      if (!slot || typeof slot.name !== 'string' || !Number.isInteger(slot.updated) || typeof slot.code !== 'string') return null;
      try { decodeShare(slot.code); return { name: slot.name.slice(0, 32), updated: slot.updated, code: slot.code }; } catch { return null; }
    });
  } catch { return [null, null, null]; }
}
function writeSlots(slots) { if (!safeSet(STORAGE.slots, JSON.stringify(slots))) throw new Error('浏览器存档不可写'); }
function saveSlot(index, name = editor.draft.settings.name, overwrite = false) {
  if (!Number.isInteger(index) || index < 0 || index > 2) throw new Error('存档位只能是 1、2、3');
  const slots = readSlots();
  if (slots[index] && !overwrite) throw new Error('该存档位已有内容，请明确选择覆盖');
  const cleanName = String(name || '').trim();
  if (!cleanName || [...cleanName].length > 32) throw new Error('存档名称须为 1 到 32 个字符');
  const namedDraft = editor.snapshot(); namedDraft.settings.name = cleanName;
  const code = encodeShare(namedDraft);
  slots[index] = { name: cleanName, updated: Date.now(), code }; writeSlots(slots); return clone(slots[index]);
}
function loadSlot(index) {
  const slots = readSlots(); if (!slots[index]) throw new Error('该存档位为空');
  const loaded = decodeShare(slots[index].code); openEditor(loaded); editorOkay(`已载入存档位 ${index + 1}`); return clone(loaded);
}
function renameSlot(index, name) {
  const slots = readSlots(); if (!slots[index]) throw new Error('该存档位为空');
  const clean = String(name || '').trim(); if (!clean || [...clean].length > 32) throw new Error('存档名称须为 1 到 32 个字符');
  const saved = decodeShare(slots[index].code); saved.settings.name = clean;
  slots[index].name = clean; slots[index].code = encodeShare(saved); writeSlots(slots); return true;
}
function deleteSlot(index) { const slots = readSlots(); if (!slots[index]) return false; slots[index] = null; writeSlots(slots); return true; }
function reloadAll() { best = safeNumber(STORAGE.best, 0); completed = readCompleted(); dailyProgress = loadDailyProgress(); dailyBestMap = loadDailyBest(); audio.setMuted(safeGet(STORAGE.mute) === '1'); syncBest(); syncMute(); renderDailyPanel(); updateDailySession(); renderPuzzleList(); }

function renderPuzzleList() {
  const size = $('size-filter').value, difficulty = $('difficulty-filter').value;
  const filtered = LEVELS.filter((l) => (size === 'all' || l.size === Number(size)) && (difficulty === 'all' || l.difficulty === difficulty));
  $('filter-count').textContent = filtered.length;
  $('puzzle-list').innerHTML = filtered.map((l) => `<button role="listitem" class="puzzle-button ${l.variant === 'jigsaw' ? 'jigsaw' : ''} ${completed.has(l.id) ? 'done' : ''} ${level?.id === l.id ? 'active' : ''}" data-level="${l.id}" title="${l.id} · ${l.size}×${l.size} · ${DIFFICULTY_ZH[l.difficulty]} · ${l.clues}线索 / ${l.nodes}节点">${Number(l.id.slice(-3))}</button>`).join('');
}
function syncNumpad(container, n, editorMode = false) {
  container.innerHTML = Array.from({ length: n }, (_, i) => `<button class="number-button" data-number="${i + 1}" aria-label="${editorMode ? '线索' : '填写'} ${i + 1}">${i + 1}</button>`).join('');
}
function syncEditorUI() {
  if (!editor) return;
  const d = editor.draft;
  $('editor-size').value = d.size;
  const blockOptions = d.size === 4 ? [[2, 2]] : d.size === 6 ? [[2, 3], [3, 2]] : [[3, 3]];
  const signature = `${d.size}:${d.blockRows}x${d.blockCols}`;
  if ($('editor-blocks').dataset.signature !== signature) {
    $('editor-blocks').innerHTML = blockOptions.map(([r, c]) => `<option value="${r}x${c}">${r} 行 × ${c} 列</option>`).join('');
    $('editor-blocks').value = `${d.blockRows}x${d.blockCols}`; $('editor-blocks').dataset.signature = signature;
  }
  $('editor-variant').value = d.settings.variant;
  if (document.activeElement !== $('param-name')) $('param-name').value = d.settings.name;
  $('param-difficulty').value = d.settings.difficulty; $('param-mistakes').value = d.settings.mistakeLimit; $('param-notes').checked = d.settings.notes;
  if ($('region-brush').options.length !== d.size) $('region-brush').innerHTML = Array.from({ length: d.size }, (_, i) => `<option value="${i}">区域 ${i + 1}</option>`).join('');
  $('region-brush').value = editor.activeRegion;
  document.querySelectorAll('[data-tool]').forEach((button) => button.classList.toggle('active', button.dataset.tool === editor.tool));
  for (const id of ['editor-undo', 'editor-undo-side']) $(id).disabled = !editor.past.length;
  for (const id of ['editor-redo', 'editor-redo-side']) $(id).disabled = !editor.future.length;
}
function syncUI() {
  syncBest(); syncMute();
  const activeLevel = mode === 'editor' ? editor.draft : level;
  if (mode === 'title') {
    $('current-title').textContent = '数澜谜盘'; $('current-subtitle').textContent = '以数入格，让每条线索各归其位';
  } else if (activeLevel) {
    const n = activeLevel.size;
    if (lastNumpadSize !== n) { syncNumpad($('numpad'), n); syncNumpad($('editor-numpad'), n, true); lastNumpadSize = n; }
    if (mode === 'editor') {
      $('current-title').textContent = activeLevel.settings.name; $('current-subtitle').textContent = `${n}×${n} · ${activeLevel.settings.variant === 'jigsaw' ? '不规则区域' : '标准宫'} · 编辑与测试分离`;
    } else {
      $('current-title').textContent = activeDaily ? `每日挑战 · ${activeDaily.date}` : activeLevel.settings.name; $('current-subtitle').textContent = activeDaily ? `${activeLevel.id} · ${n}×${n} · ${DIFFICULTY_ZH[activeLevel.settings.difficulty] || '自定义'} · UTC` : `${activeLevel.id || 'custom'} · ${n}×${n} · ${DIFFICULTY_ZH[activeLevel.settings.difficulty] || '自定义'}`;
      $('inspector-title').textContent = activeDaily ? '每日解题札记' : DIFFICULTY_ZH[activeLevel.settings.difficulty] || '解题札记';
      $('level-badges').innerHTML = `${activeDaily ? '<span class="level-badge amber">UTC 每日</span>' : ''}<span class="level-badge">${n}×${n}</span><span class="level-badge amber">${activeLevel.settings.variant === 'jigsaw' ? '不规则区域' : '标准宫'}</span><span class="level-badge">${DIFFICULTY_ZH[activeLevel.settings.difficulty]}</span>`;
      $('measured-label').textContent = activeDaily ? `${activeLevel.clues} 线索 · 数字重标` : activeLevel.clues != null ? `${activeLevel.clues} / ${activeLevel.nodes}` : '自定义';
    }
  } else { $('current-title').textContent = '数澜谜盘'; $('current-subtitle').textContent = '以数入格，让每条线索各归其位'; }
  score = scoreNow(); $('score-value').textContent = score; $('time-value').textContent = formatTime(elapsed);
  $('mistake-value').textContent = `${mistakes}/${level?.settings.mistakeLimit || 3}`; $('hint-value').textContent = hints;
  $('progress-label').textContent = `${Math.round(progress())}%`; $('progress-fill').style.width = `${progress()}%`;
  $('notes-button').classList.toggle('active', notesMode); $('pause-button').classList.toggle('active', paused);
  $('pause-button').textContent = paused ? '继续 P' : '暂停 P';
  if (toastFrame > 0 && --toastFrame === 0) $('toast').classList.remove('show');
}
function render() {
  renderer.resize();
  const viewLevel = mode === 'editor' ? editor.draft : level;
  renderer.draw({ level: viewLevel, grid: mode === 'editor' ? editor.draft.givens : grid, notes, selected: mode === 'editor' ? editor.selected : selected, mode, wrong, editor: editor.state() });
  syncUI();
}
function update(dt) {
  frame++;
  if (hitstop > 0) hitstop = Math.max(0, hitstop - dt); else if (isActive()) elapsed += dt;
  renderer.update(dt); audio.update(dt, isActive() && !noAuto);
}

function handleKey(code) {
  if (code === 'KeyM' || code === 'm' || code === 'M') { toggleMute(); return true; }
  if (mode === 'editor') {
    if (code.startsWith('Arrow')) { moveSelection(code === 'ArrowUp' ? -1 : code === 'ArrowDown' ? 1 : 0, code === 'ArrowLeft' ? -1 : code === 'ArrowRight' ? 1 : 0); return true; }
    const digit = keyDigit(code); if (digit != null && digit <= editor.draft.size) { editor.setClue(editor.selected, digit); return true; }
    if (['Backspace', 'Delete', 'Digit0'].includes(code)) { editor.setClue(editor.selected, 0); return true; }
    if (code === 'KeyZ') return editor.undo(); if (code === 'KeyY') return editor.redo(); if (code === 'KeyT') { testEditor(); return true; }
    return false;
  }
  if (mode !== 'play') return false;
  if (code.startsWith('Arrow')) { moveSelection(code === 'ArrowUp' ? -1 : code === 'ArrowDown' ? 1 : 0, code === 'ArrowLeft' ? -1 : code === 'ArrowRight' ? 1 : 0); return true; }
  if (code === 'KeyP' || code === 'Space') { togglePause(); return true; }
  if (code === 'KeyR') { restart(); return true; }
  if (code === 'KeyZ' && (['gameOver', 'complete'].includes(status) || isActive())) return undoPlay();
  if (!isActive()) return false;
  const digit = keyDigit(code); if (digit != null && digit <= level.size) return inputValue(digit);
  if (['Backspace', 'Delete', 'Digit0'].includes(code)) return inputValue(0);
  if (code === 'KeyN') return toggleNotes();
  if (code === 'KeyH') return !!hint(); return false;
}
function keyDigit(code) { const match = /^(?:Digit|Numpad)?([0-9])$/.exec(code); return match ? Number(match[1]) : null; }

function editorPointer(type, clientX, clientY) {
  const index = renderer.cellFromClient(clientX, clientY);
  if (type === 'down' && index >= 0 && mode === 'editor') { pointerActive = true; editor.pointerDown(index); }
  else if (type === 'move' && pointerActive && mode === 'editor') editor.pointerMove(index);
  else if (type === 'up' && pointerActive) { pointerActive = false; if (mode === 'editor') editor.pointerUp(index); }
  else if (type === 'cancel' && pointerActive) { pointerActive = false; if (mode === 'editor') editor.pointerCancel(); }
  return index;
}
canvas.addEventListener('pointerdown', (event) => {
  event.preventDefault(); audio.unlock(); canvas.focus({ preventScroll: true });
  if (mode === 'editor') editorPointer('down', event.clientX, event.clientY);
  else if (mode === 'play') { const index = renderer.cellFromClient(event.clientX, event.clientY); if (index >= 0) selectCell(index); }
  try { canvas.setPointerCapture(event.pointerId); } catch { /* Synthetic pointers need no capture. */ }
});
canvas.addEventListener('pointermove', (event) => { if (mode === 'editor' && pointerActive) editorPointer('move', event.clientX, event.clientY); });
canvas.addEventListener('pointerup', (event) => { if (mode === 'editor') editorPointer('up', event.clientX, event.clientY); });
canvas.addEventListener('pointercancel', () => { if (mode === 'editor') editorPointer('cancel', 0, 0); });
window.addEventListener('pointerup', (event) => { if (pointerActive && mode === 'editor') editorPointer('up', event.clientX, event.clientY); });
window.addEventListener('blur', () => { if (pointerActive && mode === 'editor') editorPointer('cancel', 0, 0); });
window.addEventListener('keydown', (event) => {
  if (!$('modal').classList.contains('hidden')) { if (event.code === 'Escape') closeModal(); return; }
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
  if (event.ctrlKey || event.metaKey) {
    if (event.code === 'KeyZ' && mode === 'editor') { event.preventDefault(); event.shiftKey ? editor.redo() : editor.undo(); } return;
  }
  audio.unlock(); if (handleKey(event.code)) event.preventDefault();
});

document.querySelectorAll('.numpad').forEach((pad) => pad.addEventListener('click', (event) => {
  const button = event.target.closest('[data-number]'); if (!button) return; audio.unlock();
  if (pad.id === 'editor-numpad' && mode === 'editor') editor.setClue(editor.selected, Number(button.dataset.number));
  else inputValue(Number(button.dataset.number));
}));
$('puzzle-list').addEventListener('click', (event) => { const button = event.target.closest('[data-level]'); if (button) loadLevel(button.dataset.level); });
for (const id of ['size-filter', 'difficulty-filter']) $(id).addEventListener('change', renderPuzzleList);
$('start-button').onclick = () => loadLevel(LEVELS[0]); $('daily-start').onclick = () => startDaily(); $('title-editor-button').onclick = () => openEditor();
$('nav-editor').onclick = () => openEditor(); $('nav-play').onclick = () => mode === 'editor' ? showTitle() : showTitle();
$('home-button').onclick = showTitle; $('leave-editor').onclick = showTitle;
$('notes-button').onclick = () => inputValue && toggleNotes(); $('delete-button').onclick = () => inputValue(0); $('hint-button').onclick = hint;
$('undo-button').onclick = undoPlay; $('reset-button').onclick = restart; $('pause-button').onclick = () => togglePause();
$('resume-button').onclick = () => togglePause(false); $('pause-title-button').onclick = showTitle; $('result-title-button').onclick = showTitle;
$('restart-button').onclick = restart; $('result-undo').onclick = undoPlay; $('mute-button').onclick = toggleMute;
$('picker-button').onclick = () => document.querySelector('.library').scrollIntoView({ behavior: noAuto ? 'auto' : 'smooth', block: 'start' });
$('editor-delete').onclick = () => editor.setClue(editor.selected, 0); $('editor-undo').onclick = () => editor.undo(); $('editor-redo').onclick = () => editor.redo();
$('editor-undo-side').onclick = () => editor.undo(); $('editor-redo-side').onclick = () => editor.redo(); $('editor-test').onclick = () => mode === 'editor' ? testEditor() : openEditor();
$('editor-test-bottom').onclick = testEditor;
$('editor-size').onchange = (event) => { try { editor.configure({ size: Number(event.target.value) }); lastNumpadSize = 0; render(); } catch (error) { editorError(error.message); } };
$('editor-blocks').onchange = (event) => { const [blockRows, blockCols] = event.target.value.split('x').map(Number); editor.configure({ blockRows, blockCols }); };
$('editor-variant').onchange = (event) => { editor.configure({ variant: event.target.value }); if (event.target.value === 'jigsaw') editor.setTool('region'); };
document.querySelectorAll('[data-tool]').forEach((button) => button.onclick = () => editor.setTool(button.dataset.tool));
$('region-brush').onchange = (event) => editor.setActiveRegion(Number(event.target.value));
$('param-name').onchange = (event) => { try { editor.setSettings({ name: event.target.value }); } catch (error) { editorError(error.message); syncEditorUI(); } };
$('param-difficulty').onchange = (event) => editor.setSettings({ difficulty: event.target.value });
$('param-mistakes').onchange = (event) => { try { editor.setSettings({ mistakeLimit: Number(event.target.value) }); } catch (error) { editorError(error.message); syncEditorUI(); } };
$('param-notes').onchange = (event) => editor.setSettings({ notes: event.target.checked });

function openModal(title, html = '') { $('modal-title').textContent = title; $('modal-body').innerHTML = html; $('modal').classList.remove('hidden'); }
function closeModal() { $('modal').classList.add('hidden'); $('modal-body').innerHTML = ''; }
$('modal-close').onclick = closeModal; $('modal').addEventListener('click', (event) => { if (event.target === $('modal')) closeModal(); });
function showExport() {
  try {
    const code = exportEditor(); openModal('导出规范分享码', '<p class="editor-hint">LGW1-numagrid · 规范 UTF-8 JSON · Base64URL · FNV1a 低 24 位校验</p><textarea id="share-output" readonly aria-label="分享码"></textarea><div class="modal-actions"><button class="primary-button" id="copy-share">复制分享码</button></div>');
    $('share-output').value = code; $('copy-share').onclick = async () => { $('share-output').select(); try { if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(code); toast('分享码已复制'); } else toast('已选中文本，请使用系统复制命令'); } catch { toast('请使用系统复制命令复制已选文本'); } };
  } catch { /* editorError already displayed the strict Chinese reason. */ }
}
function showImport() {
  openModal('导入分享谜盘', '<p class="editor-hint">将检查命名空间、规范编码、校验和、区域分区与唯一解。非唯一解不会进入工坊。</p><textarea id="share-input" placeholder="粘贴 LGW1-numagrid-... 分享码"></textarea><p class="status-line" id="import-error"></p><div class="modal-actions"><button class="primary-button" id="confirm-import">验证并导入</button></div>');
  $('confirm-import').onclick = () => { try { importEditor($('share-input').value); closeModal(); } catch (error) { $('import-error').textContent = error.message; $('import-error').classList.add('error'); } };
}
function showSlots() {
  const slots = readSlots();
  openModal('三个本地存档位', '<p class="editor-hint">仅保存于此浏览器的 ngw.slots；覆盖、重命名和删除都会立即生效。</p><div class="slot-list">' + slots.map((slot, i) => `<div class="slot-card"><div class="slot-head"><strong>档位 ${i + 1} · ${slot ? escapeHtml(slot.name) : '空'}</strong><small>${slot ? new Date(slot.updated).toLocaleDateString('zh-CN') : '可保存'}</small></div><input class="slot-name" data-name-slot="${i}" maxlength="32" value="${slot ? escapeHtml(slot.name) : escapeHtml(editor.draft.settings.name)}" aria-label="档位 ${i + 1} 名称"><div class="slot-actions"><button class="small-button" data-slot-action="save" data-slot="${i}">保存</button>${slot ? `<button class="small-button" data-slot-action="overwrite" data-slot="${i}">覆盖</button><button class="small-button" data-slot-action="load" data-slot="${i}">载入</button><button class="small-button" data-slot-action="rename" data-slot="${i}">重命名</button><button class="small-button" data-slot-action="delete" data-slot="${i}">删除</button>` : ''}</div></div>`).join('') + '</div><p class="status-line" id="slot-status"></p>');
}
function escapeHtml(value) { return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]); }
$('modal-body').addEventListener('click', (event) => {
  const button = event.target.closest('[data-slot-action]'); if (!button) return;
  const index = Number(button.dataset.slot), action = button.dataset.slotAction, name = document.querySelector(`[data-name-slot="${index}"]`)?.value;
  try {
    if (action === 'save') saveSlot(index, name, false); else if (action === 'overwrite') saveSlot(index, name, true);
    else if (action === 'load') { loadSlot(index); closeModal(); return; } else if (action === 'rename') renameSlot(index, name); else if (action === 'delete') deleteSlot(index);
    showSlots(); $('slot-status').textContent = '操作完成';
  } catch (error) { $('slot-status').textContent = error.message; $('slot-status').classList.add('error'); }
});
$('export-button').onclick = showExport; $('import-button').onclick = showImport; $('slots-button').onclick = showSlots;
$('bridge-share').onclick = () => globalThis.play68_share?.(scoreNow()); $('bridge-more').onclick = () => globalThis.clickMore?.(); $('bridge-home').onclick = () => globalThis.goHome?.();

let accumulator = 0, lastTime = 0;
function loop(time) {
  requestAnimationFrame(loop);
  if (noAuto) { lastTime = time; accumulator = 0; return; }
  const delta = Math.min(.1, Math.max(0, (time - lastTime) / 1000 || 0)); lastTime = time; accumulator += delta;
  let steps = 0; while (accumulator >= 1 / 60 && steps < 6) { update(1 / 60); accumulator -= 1 / 60; steps++; }
  render();
}
document.addEventListener('visibilitychange', () => { accumulator = 0; lastTime = performance.now(); });
window.addEventListener('resize', () => { renderer.resize(); render(); });

function getState() {
  return {
    mode, status, frame, score: scoreNow(), baseScore: baseScoreNow(), paused, testing, noAuto, officialIndex: currentOfficial,
    daily: copyVariant(activeDaily), dailyStreak: calculateStreak(dailyProgress.dates, utcToday()), dailyBest: activeDaily ? (dailyBestMap[activeDaily.date]?.score || 0) : 0,
    levelId: level?.id || null, size: (mode === 'editor' ? editor.draft.size : level?.size) || null,
    level: level ? clone(level) : null, grid: grid.slice(), selected, notes: notes.map((set) => [...set].sort((a, b) => a - b)),
    wrong: [...wrong], mistakes, hints, elapsed, progress: progress(), correct: correctCount(), blanks: blankCount(), notesMode,
    history: history.length, best, completed: [...completed], muted: audio.muted, audio: audio.state(),
    editor: editor.state(), fx: { particles: renderer.particles.length, shake: renderer.shake, hitstop },
  };
}
function setNoAuto(value) { noAuto = !!value; accumulator = 0; lastTime = performance.now(); document.body.classList.toggle('no-auto', noAuto); return noAuto; }
const G = {
  err: window.__BOOTERR,
  step(n = 60, dt = 1 / 60) { for (let i = 0; i < n; i++) { update(dt); render(); } return getState(); },
  upd(n = 30, dt = 1 / 60) { for (let i = 0; i < n; i++) update(dt); return getState(); },
  press(...codes) { let accepted = false; for (const code of codes) accepted = handleKey(code) || accepted; render(); return accepted; },
  setNoAuto, setReportTarget(fn) { reportTarget = typeof fn === 'function' ? fn : null; reports.length = 0; },
  state: getState,
  load: loadLevel, input: inputValue, move: moveSelection, select: selectCell, notes: toggleNotes, undo: undoPlay,
  reset: restart, restart, solve: solveCurrent, hint,
  showTitle, openEditor, test: testEditor, togglePause, levels: LEVELS, reports,
  daily: {
    seedFromDate, getVariant, getDailyLevel, prng: dailyPRNG, start: startDaily, today: utcToday,
    addUTCDate, recentDates, calculateStreak, isValidUTCDate,
    state: () => ({ active: copyVariant(activeDaily), dates: [...dailyProgress.dates], best: clone(dailyBestMap), streak: calculateStreak(dailyProgress.dates, utcToday()) }),
    calendar: (date = utcToday()) => recentDates(date, 7).map((day) => ({ date: day, complete: dailyProgress.dates.includes(day) })),
    reload: () => { dailyProgress = loadDailyProgress(); dailyBestMap = loadDailyBest(); renderDailyPanel(); updateDailySession(); },
  },
  editor: {
    state: () => editor.state(), select: (i) => editor.select(i), setClue: (i, v) => { const result = editor.setClue(i, v); render(); return result; },
    place: (i, v) => editor.setClue(i, v), remove: (i) => editor.setClue(i, 0), moveClue: (a, b) => editor.moveClue(a, b),
    paint: (i, r) => editor.paintCell(i, r), setTool: (tool) => editor.setTool(tool), setRegion: (r) => editor.setActiveRegion(r),
    configure: (options) => { const result = editor.configure(options); lastNumpadSize = 0; render(); return result; }, setSettings: (patch) => editor.setSettings(patch),
    undo: () => editor.undo(), redo: () => editor.redo(), load: (l) => openEditor(l), blank: (n = 9) => openEditor(editor.blank(n)),
    pointer: editorPointer, test: testEditor, export: exportEditor, import: importEditor,
  },
  share: { encode: encodeShare, decode: decodeShare, export: exportEditor, import: importEditor, canonicalJson, checksum, sealPayload },
  storage: { getBest: () => best, setBest: updateBest, loadBest: () => { best = safeNumber(STORAGE.best, 0); syncBest(); return best; }, reloadAll, readSlots, saveSlot, loadSlot, renameSlot, deleteSlot },
  audio: { state: () => audio.state(), toggle: toggleMute, setMuted: (v) => { audio.setMuted(v); safeSet(STORAGE.mute, audio.muted ? '1' : '0'); syncMute(); return audio.muted; }, unlock: () => audio.unlock() },
  bridge: { share: (value = scoreNow()) => globalThis.play68_share?.(value), home: () => globalThis.goHome?.(), names: () => ['clickMore', 'dp_share', 'play68_share', 'goHome'].filter((name) => typeof globalThis[name] === 'function').concat((() => { try { return typeof window.parent.handleGlobalShare === 'function' ? ['handleGlobalShare'] : []; } catch { return []; } })()) },
};
window.G = G;

syncBest(); globalThis.play68_submitScore?.(best); syncMute(); renderDailyPanel(); renderPuzzleList(); setModeClass(); syncModeUI(); render(); requestAnimationFrame(loop);
if (params.has('daily')) {
  try { startDaily(params.get('daily')); } catch (error) { window.__BOOTERR.push(String(error?.message || error)); showTitle(); toast(error.message, true); }
} else if (testing) {
  window.__TEST = { pass: 0, fail: 0, total: 0, results: [], done: false };
  $('test-report').classList.remove('hidden'); audio.setMuted(true);
  import('./autotest.js').then(({ runAutotest }) => runAutotest(G)).catch((error) => {
    window.__BOOTERR.push(String(error?.stack || error)); window.__TEST.fail++; window.__TEST.total++; window.__TEST.done = true;
    $('test-report').textContent = `BOOTERR ${error?.message || error}`;
  });
} else if (params.get('shot') === 'play') {
  loadLevel('ngw-092');
  let filled = 0;
  for (let i = 0; i < grid.length && filled < 7; i++) if (!level.givens[i]) { selected = i; inputValue(level.solution[i]); filled++; }
  const empty = grid.findIndex((v) => !v); if (empty >= 0) { selected = empty; const mask = candidateMask(grid, level.regions, level.size, empty); for (let d = 1; d <= level.size; d++) if (mask & (1 << (d - 1))) notes[empty].add(d); }
  setNoAuto(true); render();
} else if (params.get('shot') === 'editor') {
  openEditor(LEVEL_BY_ID.get('ngw-048'));
  editor.setTool('clue'); const movable = editor.draft.givens.findIndex((v, i) => v && !editor.draft.givens[i + 1] && Math.floor(i / 6) === Math.floor((i + 1) / 6));
  if (movable >= 0) editor.moveClue(movable, movable + 1); editor.select(movable + 1); setNoAuto(true); render();
} else if (params.get('code')) {
  try { importEditor(params.get('code')); } catch { /* Visible Chinese error remains in the editor inspector. */ }
}
