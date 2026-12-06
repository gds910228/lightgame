// Cratecraft Workshop — UI, fixed-step shell, rendering, reports, storage and debug API.
import {
  MIN_COLS, MAX_COLS, MIN_ROWS, MAX_ROWS, createEmptyLevel, cloneLevel, validateLevel,
  createState, cloneState, reduceMove, replayMoves, solveLevel, scoreFor, starsFor,
  goalsFilled, modelFor, normalizeDirection
} from './logic.js';
import { OFFICIAL_LEVELS, validateOfficialLevels } from './levels.js';
import { CrateEditor } from './editor.js';
import { encodeLevel, decodeLevel } from './share.js';
import { CrateAudio } from './audio.js';
import { runAutotest } from './autotest.js';
import {
  seedFromDate, getVariant, getDailyLevel, dailyPRNG, utcToday, addUTCDate,
  recentDates, calculateStreak, isValidUTCDate
} from './daily.js';

const $ = id => document.getElementById(id), canvas = $('game'), ctx = canvas.getContext('2d');
const WIDTH = 960, HEIGHT = 600, DT = 1 / 60;
const audio = new CrateAudio(), reports = [], touchPointers = new Map();
const particles = Array.from({ length: 180 }, () => ({ alive: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, max: 1, color: '#67d8c5', size: 2 }));
let particleCursor = 0, visualFrame = 0, mode = 'title', world = null, currentLevel = cloneLevel(OFFICIAL_LEVELS[0]);
let currentOfficial = -1, testing = false, paused = false, noAuto = false, reportTarget = null, progressReported = false, activeDaily = null;
let hitstop = 0, shake = 0, accumulator = 0, lastTime = performance.now(), toastFrames = 0, hintFrames = 0, hintDirection = null;
let moveQueue = [], demonstrating = false, moveCooldown = 0, transition = null, lastDirection = 'R', statusMessage = '';
let playUndo = [], playRedo = [];
const BEST_KEY = 'cfw.best', SLOTS_KEY = 'cfw.slots', COMPLETE_KEY = 'cfw.completed';
const DAILY_KEY = 'cfw.daily', DAILY_BEST_KEY = 'cfw.dailyBest';
let bestMap = loadBestMap(), completed = loadCompleted();
let dailyProgress = loadDailyProgress(), dailyBestMap = loadDailyBest();

function safeParse(text, fallback) { try { return JSON.parse(text); } catch { return fallback; } }
function cleanRecord(value) {
  if (Number.isInteger(value) && value >= 0) return { score: value, moves: 0, pushes: 0, stars: 0 };
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const score = value.score, moves = value.moves, pushes = value.pushes, stars = value.stars;
  if (![score, moves, pushes, stars].every(Number.isInteger) || score < 0 || score > 999999999 || moves < 0 || pushes < 0 || stars < 0 || stars > 3) return null;
  return { score, moves, pushes, stars };
}
function loadBestMap() {
  try {
    const raw = safeParse(localStorage.getItem(BEST_KEY) || '{}', {}), out = {};
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    for (const [id, value] of Object.entries(raw)) if (/^[A-Za-z0-9_-]{1,40}$/.test(id)) { const record = cleanRecord(value); if (record) out[id] = record; }
    return out;
  } catch { return {}; }
}
function loadCompleted() {
  try { const value = safeParse(localStorage.getItem(COMPLETE_KEY) || '{}', {}); return value && typeof value === 'object' && !Array.isArray(value) ? value : {}; }
  catch { return {}; }
}
function persistBest() { try { localStorage.setItem(BEST_KEY, JSON.stringify(bestMap)); } catch { /* Keep in memory. */ } }
function getRecord(id = currentLevel?.id || 'custom') { return bestMap[id] || { score: 0, moves: 0, pushes: 0, stars: 0 }; }
function getBest(id) { return getRecord(id).score; }
function setBest(id, value, moves = 0, pushes = 0, stars = 0) {
  if (!/^[A-Za-z0-9_-]{1,40}$/.test(id)) return false;
  const next = cleanRecord(typeof value === 'object' ? value : { score: Math.floor(Number(value) || 0), moves, pushes, stars }); if (!next) return false;
  const old = getRecord(id), improved = next.score > old.score || (next.score === old.score && next.score > 0 && (!old.moves || (next.moves > 0 && next.moves < old.moves)));
  if (!improved) return false; bestMap[id] = next; persistBest(); updateBestLabels(); return true;
}
function updateBestLabels() {
  const values = Object.values(bestMap); $('title-best').textContent = String(values.reduce((m, r) => Math.max(m, r.score), 0));
  $('title-stars').textContent = `${OFFICIAL_LEVELS.reduce((sum, l) => sum + (bestMap[l.id]?.stars || 0), 0)} / 72`;
}
function readSlots() {
  try {
    const data = safeParse(localStorage.getItem(SLOTS_KEY) || '[]', []); if (!Array.isArray(data)) return [null, null, null];
    return [0, 1, 2].map(i => {
      const slot = data[i]; if (!slot || typeof slot.name !== 'string' || !slot.level) return null;
      try { return { name: slot.name.slice(0, 24), updated: String(slot.updated || ''), level: validateLevel(slot.level) }; } catch { return null; }
    });
  } catch { return [null, null, null]; }
}
function writeSlots(slots) { try { localStorage.setItem(SLOTS_KEY, JSON.stringify(slots)); return true; } catch { return false; } }

function loadDailyProgress() {
  try {
    const value = safeParse(localStorage.getItem(DAILY_KEY) || '{}', {});
    const dates = Array.isArray(value.dates) ? value.dates.filter(isValidUTCDate) : [];
    return { dates: [...new Set(dates)].sort() };
  } catch { return { dates: [] }; }
}
function loadDailyBest() {
  try {
    const value = safeParse(localStorage.getItem(DAILY_BEST_KEY) || '{}', {}), out = {};
    if (!value || typeof value !== 'object' || Array.isArray(value)) return out;
    for (const [date, entry] of Object.entries(value)) {
      if (!isValidUTCDate(date) || !entry || typeof entry !== 'object') continue;
      if (![entry.score, entry.moves, entry.pushes].every(Number.isInteger) || entry.score < 0 || entry.moves < 1 || entry.pushes < 1) continue;
      out[date] = {
        score: entry.score, moves: entry.moves, pushes: entry.pushes,
        stars: Number.isInteger(entry.stars) ? Math.max(0, Math.min(3, entry.stars)) : 0,
        levelIndex: Number.isInteger(entry.levelIndex) ? entry.levelIndex : 0,
        seed: Number.isInteger(entry.seed) ? entry.seed >>> 0 : 0,
        modifierId: typeof entry.modifierId === 'string' ? entry.modifierId.slice(0, 80) : '',
        completedAt: typeof entry.completedAt === 'string' ? entry.completedAt.slice(0, 30) : ''
      };
    }
    return out;
  } catch { return {}; }
}
function persistDaily() {
  try {
    localStorage.setItem(DAILY_KEY, JSON.stringify({ version: 1, dates: dailyProgress.dates }));
    localStorage.setItem(DAILY_BEST_KEY, JSON.stringify(dailyBestMap)); return true;
  } catch { return false; }
}
function copyVariant(variant) { return variant ? JSON.parse(JSON.stringify(variant)) : null; }
function baseScore() { return world ? scoreFor(currentLevel, world) : 0; }
function dailyScore() { return Math.round(baseScore() * (activeDaily?.modifier.scoreMultiplier || 1)); }
function markDailyComplete(variant, score) {
  // Reached only from the real reducer's won transition for the selected official grid.
  if (!variant || world?.status !== 'won' || currentOfficial !== variant.levelIndex || currentLevel.id !== variant.levelId) return false;
  if (!dailyProgress.dates.includes(variant.date)) dailyProgress.dates = [...dailyProgress.dates, variant.date].sort();
  const previous = dailyBestMap[variant.date];
  if (!previous || score > previous.score || (score === previous.score && world.moves < previous.moves)) {
    dailyBestMap[variant.date] = {
      score, moves: world.moves, pushes: world.pushes, stars: starsFor(currentLevel, world),
      levelIndex: variant.levelIndex, seed: variant.seed, modifierId: variant.modifier.id,
      completedAt: new Date().toISOString()
    };
  }
  persistDaily(); renderDailyPanel(); updateDailySession(); return true;
}
function renderDailyPanel() {
  const today = utcToday(), variant = getVariant(today);
  text('daily-date', `${today} · UTC`); text('daily-seed', `SEED ${variant.seedHex}`);
  text('daily-level', `${String(variant.levelNumber).padStart(2, '0')} · ${variant.levelName}`);
  text('daily-modifier', variant.modifier.label);
  text('daily-par', `目标 Par ${variant.modifier.targetPar} 推 · 镜像保持可解`);
  text('daily-streak', calculateStreak(dailyProgress.dates, today)); text('daily-total', dailyProgress.dates.length);
  const best = dailyBestMap[today]; text('daily-best', best ? `${best.score} 分 / ${best.moves} 步` : '—');
  $('daily-start').textContent = dailyProgress.dates.includes(today) ? '重温今日挑战' : '开始今日挑战';
  const calendar = $('daily-calendar'); calendar.textContent = '';
  const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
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
  panel.textContent = `每日挑战 · ${activeDaily.date} UTC · SEED ${activeDaily.seedHex} · 第 ${activeDaily.levelNumber} 关「${activeDaily.levelName}」 · ${activeDaily.modifier.label} · 目标 Par ${activeDaily.modifier.targetPar} · 每日最佳 ${best ? `${best.score} 分` : '—'}`;
}
function startDaily(dateStr = utcToday()) {
  const variant = getVariant(dateStr);
  loadLevel(getDailyLevel(dateStr), { officialIndex: variant.levelIndex, daily: variant });
  toast(`每日挑战 ${variant.date}：${variant.modifier.label}`);
  return copyVariant(variant);
}

function report(kind, payload = {}) {
  const frame = { kind, ...payload }; if (frame.score !== undefined) frame.score = Math.max(0, Math.floor(frame.score)); reports.push(frame); if (reports.length > 300) reports.shift();
  try {
    if (reportTarget) reportTarget(frame);
    else if (window.parent !== window) window.parent.postMessage({ source: 'lightgame', type: 'lightgame:report', payload: frame }, '*');
  } catch { /* Reporting never interrupts play. */ }
}
function progressValue() { return world ? Math.round(goalsFilled(currentLevel, world.crates) / modelFor(currentLevel).goals.size * 100) : 0; }
function reportProgress() {
  if (!world) return; report('progress', { score: dailyScore(), progress: progressValue(), moves: world.moves, pushes: world.pushes }); progressReported = true;
}
function text(id, value) { const el = $(id), s = String(value); if (el.textContent !== s) el.textContent = s; }
function toast(message, error = false) { const el = $('toast'); el.textContent = message; el.classList.toggle('error', !!error); el.classList.add('show'); toastFrames = 180; }
function closeModal() { $('modal-backdrop').classList.add('hidden'); }
function showModal(title, html) { $('modal-title').textContent = title; $('modal-content').innerHTML = html; $('modal-backdrop').classList.remove('hidden'); }
function escapeHTML(value) { return String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch])); }

function boardLayout(level = mode === 'editor' ? editor.level : currentLevel) {
  const rows = level?.rows.length || 6, cols = level?.rows[0].length || 8;
  const cell = Math.max(24, Math.min(78, Math.floor(Math.min((WIDTH - 110) / cols, (HEIGHT - 125) / rows))));
  return { cols, rows, cell, x: Math.round((WIDTH - cols * cell) / 2), y: Math.round(65 + (HEIGHT - 125 - rows * cell) / 2) };
}
const editor = new CrateEditor(canvas, {
  getLayout: () => boardLayout(editor.level),
  onChange: level => { syncInspector(level); updateHistoryButtons(); syncSelection(); },
  onSelect: () => syncSelection()
});
editor.load(createEmptyLevel());

function syncInspector(level = editor.level) {
  if (!level) return; $('level-name').value = level.name; $('level-hint').value = level.hint;
  $('cols-input').value = level.rows[0].length; $('rows-input').value = level.rows.length; $('par-input').value = level.par;
  $('nodecap-input').value = Math.max(1000, Math.min(100000, level.settings.nodeCap)); $('nodecap-value').textContent = level.settings.nodeCap;
  $('anim-input').value = level.settings.animMs; $('anim-value').textContent = `${level.settings.animMs} ms`;
  text('hud-level', level.name); text('hud-par', level.par); text('hud-hint', level.hint || '把所有木箱推到目标位');
}
function updateHistoryButtons() { $('undo-btn').disabled = !editor.undoStack.length; $('redo-btn').disabled = !editor.redoStack.length; }
function syncSelection() {
  const e = editor.selectedEntity(); $('selection-empty').classList.toggle('hidden', !!e); $('selection-controls').classList.toggle('hidden', !e);
  if (e) $('selected-label').value = `${e.type === 'crate' ? '木箱' : '玩家'} · (${e.x + 1}, ${e.y + 1})`;
}
function validationMessage(result) { const el = $('validation-text'); el.textContent = result.message; el.classList.toggle('ok', result.ok); el.classList.toggle('bad', !result.ok); }

function setMode(next) {
  mode = next; document.body.classList.remove('title-mode', 'level-mode', 'editor-mode', 'play-mode'); document.body.classList.add(`${next === 'levels' ? 'level' : next}-mode`);
  $('title-screen').classList.toggle('hidden', next !== 'title'); $('level-screen').classList.toggle('hidden', next !== 'levels'); if (next !== 'play') $('result-screen').classList.add('hidden');
  $('editor-actions').classList.toggle('hidden', next !== 'editor'); $('play-actions').classList.toggle('hidden', next !== 'play'); $('inspector-panel').classList.toggle('hidden', next === 'play');
  editor.setActive(next === 'editor');
  for (const [id, active] of [['nav-title', next === 'title'], ['nav-levels', next === 'levels'], ['nav-editor', next === 'editor']]) $(id).classList.toggle('active', active);
  $('pause-btn').disabled = next !== 'play'; $('back-editor-btn').classList.toggle('hidden', !testing);
  text('mode-label', next === 'editor' ? 'BLUEPRINT / EDIT' : next === 'play' ? (testing ? 'WORKSHOP / TEST' : activeDaily ? `DAILY / ${activeDaily.date}` : `ARCHIVE / ${String(currentOfficial + 1).padStart(2, '0')}`) : 'BLUEPRINT / 24');
  text('hud-state', next === 'editor' ? '编辑中' : next === 'play' ? (paused ? '已暂停' : '运行中') : '待机');
  audio.setMode(next === 'play' ? 'play' : next === 'editor' ? 'editor' : 'title'); updateHUD();
}
function showTitle() {
  testing = false; paused = false; activeDaily = null; clearInputs(); closeModal(); $('stage-wrap').removeAttribute('data-daily-theme'); updateDailySession(); setMode('title'); updateBestLabels(); renderDailyPanel(); toastFrames = 0; $('toast').classList.remove('show'); $('pause-btn').textContent = 'Ⅱ';
}
function openLevels() { buildLevelGrid(); setMode('levels'); }
function enterEditor(level = null) {
  if (level) editor.load(level); currentLevel = cloneLevel(editor.level); currentOfficial = -1; activeDaily = null; testing = false; paused = false; world = null; clearInputs(); playUndo = []; playRedo = []; transition = null;
  $('stage-wrap').removeAttribute('data-daily-theme'); updateDailySession();
  syncInspector(); setMode('editor'); $('result-screen').classList.add('hidden'); text('hud-score', '000000'); text('hud-moves', 0); text('hud-pushes', 0);
}
function loadLevel(level, options = {}) {
  activeDaily = options.daily ? getVariant(options.daily.date) : null;
  const checked = validateLevel(activeDaily ? getDailyLevel(activeDaily.date) : level); currentLevel = cloneLevel(checked); currentOfficial = Number.isInteger(options.officialIndex) ? options.officialIndex : -1; testing = !!options.test;
  world = createState(currentLevel); paused = false; hitstop = 0; shake = 0; clearInputs(); clearParticles(); playUndo = []; playRedo = []; transition = null; moveCooldown = 0; progressReported = false; statusMessage = '';
  if (activeDaily) $('stage-wrap').dataset.dailyTheme = activeDaily.modifier.theme; else $('stage-wrap').removeAttribute('data-daily-theme');
  updateDailySession(); $('result-screen').classList.add('hidden'); $('pause-btn').textContent = 'Ⅱ'; setMode('play'); syncInspector(currentLevel); updateHUD();
  report('ready', { game: 'cratecraft-workshop', level: currentLevel.id, ...(activeDaily ? { daily: { date: activeDaily.date, seed: activeDaily.seed, modifier: activeDaily.modifier.id } } : {}) }); if (world.status === 'deadlock') finishTerminal(false); return world;
}
function restart() { return currentLevel ? loadLevel(currentLevel, { officialIndex: currentOfficial, test: testing, daily: activeDaily }) : null; }
function testBlueprint() {
  const valid = editor.validate({ search: false }); if (!valid.ok) { validationMessage(valid); toast(valid.message, true); return false; }
  loadLevel(editor.level, { test: true }); toast('测试开始：方向键推箱，Z 撤销，R 重开'); return true;
}
function buildLevelGrid() {
  const grid = $('level-grid'); grid.textContent = '';
  OFFICIAL_LEVELS.forEach((level, index) => {
    const button = document.createElement('button'), record = getRecord(level.id); button.className = 'level-item';
    button.innerHTML = `<span class="num">${String(index + 1).padStart(2, '0')} / 24</span>${completed[level.id] ? `<span class="medal">${'★'.repeat(record.stars || 1)}</span>` : ''}<strong>${escapeHTML(level.name)}</strong><small>par ${level.par} · ${escapeHTML(level.hint)}</small>`;
    button.addEventListener('click', () => { audio.play('click'); loadLevel(level, { officialIndex: index }); }); grid.appendChild(button);
  });
}

function spawnParticlesAt(index, color, count = 10, force = 110) {
  const l = boardLayout(currentLevel), x = l.x + (index % l.cols + .5) * l.cell, y = l.y + (Math.floor(index / l.cols) + .5) * l.cell;
  for (let i = 0; i < count; i++) {
    const p = particles[particleCursor++ % particles.length], angle = i / Math.max(1, count) * Math.PI * 2 + visualFrame * .13;
    p.alive = true; p.x = x; p.y = y; p.vx = Math.cos(angle) * force * (.45 + i % 3 * .2); p.vy = Math.sin(angle) * force - 35;
    p.life = p.max = .35 + i % 4 * .06; p.color = color; p.size = 2 + i % 3;
  }
}
function clearParticles() { for (const p of particles) p.alive = false; }
function updateFX(dt) {
  if (transition) transition.elapsed += dt;
  for (const p of particles) if (p.alive) { p.life -= dt; if (p.life <= 0) { p.alive = false; continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 330 * dt; p.vx *= .985; }
  shake = Math.max(0, shake - 22 * dt); if (toastFrames > 0 && --toastFrames === 0) $('toast').classList.remove('show'); if (hintFrames > 0 && --hintFrames === 0) hintDirection = null;
}
function finishTerminal(won) {
  if (!world) return;
  if (won) {
    const score = dailyScore(), stars = starsFor(currentLevel, world); audio.play('win'); hitstop = 4; shake = 6; spawnParticlesAt(world.player, '#f2c078', 40, 180);
    if (activeDaily) markDailyComplete(activeDaily, score);
    else {
      setBest(currentLevel.id, { score, moves: world.moves, pushes: world.pushes, stars });
      if (currentOfficial >= 0) { completed[currentLevel.id] = true; try { localStorage.setItem(COMPLETE_KEY, JSON.stringify(completed)); } catch { /* Optional. */ } }
    }
    if (!progressReported) reportProgress(); report('complete', { score, progress: 100, moves: world.moves, pushes: world.pushes, stars, ...(activeDaily ? { daily: { date: activeDaily.date, seed: activeDaily.seed, streak: calculateStreak(dailyProgress.dates, activeDaily.date) } } : {}) });
  } else { audio.play('deadlock'); hitstop = 5; shake = 8; spawnParticlesAt(world.deadlockCrates[0] ?? world.player, '#ef7d70', 28, 170); report('gameOver', { score: dailyScore(), progress: progressValue(), reason: 'deadlock' }); }
  showResult(won);
}
function showResult(won) {
  const score = dailyScore(), stars = starsFor(currentLevel, world);
  $('result-symbol').textContent = won ? '◎' : '×'; $('result-title').textContent = won ? '归位完成' : '木箱卡死了';
  $('result-message').textContent = won ? (currentOfficial >= 0 ? `“${currentLevel.name}”已完成。标准 ${currentLevel.par} 次推动，本次 ${world.pushes} 次。` : '自定义蓝图已通过真实推箱流程。可以继续编辑或分享。') : '箱子进入非目标死角或冻结方块。此局已上报 gameOver；撤销一步或重新开始仍然可用。';
  $('result-score').textContent = score; $('result-moves').textContent = world.moves; $('result-pushes').textContent = world.pushes; $('result-stars').textContent = won ? '★'.repeat(stars) : '—';
  $('result-next').classList.toggle('hidden', !won || !!activeDaily || currentOfficial < 0 || currentOfficial >= 23); $('result-undo').disabled = !playUndo.length;
  $('result-editor').textContent = testing ? '返回工坊' : '编辑此关'; $('result-screen').classList.remove('hidden'); text('hud-state', won ? '已完成' : '死锁 / gameOver'); audio.setMode(won ? 'result' : 'deadlock');
}
function performMove(direction) {
  if (mode !== 'play' || !world || paused || world.status !== 'playing') return { moved: false, reason: paused ? '游戏已暂停' : '当前状态不能移动' };
  const result = reduceMove(currentLevel, world, direction), layout = boardLayout(currentLevel);
  if (!result.moved) { statusMessage = result.reason; audio.play('bump'); shake = Math.max(shake, 2); spawnParticlesAt(world.player, '#9bb5ae', 4, 45); updateHUD(); return result; }
  playUndo.push(cloneState(world)); if (playUndo.length > 400) playUndo.shift(); playRedo = []; world = result.state; lastDirection = result.direction;
  transition = { ...result, elapsed: 0, duration: currentLevel.settings.animMs / 1000 }; moveCooldown = Math.max(1, Math.round(currentLevel.settings.animMs / 1000 / DT)); statusMessage = '';
  if (result.pushed) {
    audio.play('push'); hitstop = 4; shake = Math.max(shake, 3.5); spawnParticlesAt(result.crateTo, modelFor(currentLevel).goals.has(result.crateTo) ? '#67d8c5' : '#d49a5b', 12, 105);
    if (modelFor(currentLevel).goals.has(result.crateTo)) audio.play('goal'); reportProgress();
  } else audio.play('step');
  if (world.status === 'deadlock') finishTerminal(false); else if (world.status === 'won') finishTerminal(true); updateHUD(); return result;
}
function undoPlay() {
  if (mode !== 'play' || !world || !playUndo.length) return false; playRedo.push(cloneState(world)); world = playUndo.pop(); clearInputs(); transition = null; hitstop = 0; moveCooldown = 0; $('result-screen').classList.add('hidden');
  audio.play('undo'); audio.setMode('play'); statusMessage = '已撤销一步'; updateHUD(); return true;
}
function redoPlay() {
  if (mode !== 'play' || !world || !playRedo.length) return false; playUndo.push(cloneState(world)); world = playRedo.pop(); clearInputs(); transition = null; moveCooldown = 0;
  if (world.status === 'won') finishTerminal(true); else if (world.status === 'deadlock') finishTerminal(false); else { $('result-screen').classList.add('hidden'); audio.setMode('play'); } updateHUD(); return true;
}
function solveCurrent() {
  if (!world || world.status !== 'playing') return { ok: false, moves: '', reason: '当前局面已经结束，请撤销或重开' };
  return solveLevel(currentLevel, { initial: world, maxNodes: currentLevel.settings.nodeCap });
}
function hint() {
  const result = solveCurrent(); if (!result.ok || !result.moves) { toast(result.reason || '当前已经无需移动', true); return ''; }
  const names = { U: '向上', D: '向下', L: '向左', R: '向右' }; hintDirection = result.moves[0]; hintFrames = 240;
  toast(`求解器建议：${names[hintDirection]}。完整解还需 ${result.moves.length} 步 / ${result.pushCount} 次推动`); return hintDirection;
}
function applySolution(moves) {
  if (mode !== 'play' || !world || world.status !== 'playing' || paused) return '';
  let path = moves;
  if (path === undefined) { const result = solveCurrent(); if (!result.ok) { toast(result.reason, true); return ''; } path = result.moves; }
  if (typeof path !== 'string' || !/^[UDLR]+$/i.test(path)) { toast('演示路线必须是非空 UDLR 字符串', true); return ''; }
  moveQueue = [...path.toUpperCase()]; demonstrating = true; moveCooldown = 0; toast(`演示 ${path.length} 步真实路线；可随时按方向键接管`); return path.toUpperCase();
}

function update(dt) {
  visualFrame++; updateFX(dt);
  if (mode === 'play' && world && !paused) {
    if (hitstop > 0) hitstop--;
    else if (moveCooldown > 0) moveCooldown--;
    else if (moveQueue.length && world.status === 'playing') { const dir = moveQueue.shift(); performMove(dir); if (!moveQueue.length) demonstrating = false; }
    else if (demonstrating) demonstrating = false;
    audio.update(dt); updateHUD();
  }
}
function updateHUD() {
  if (world && currentLevel) {
    text('hud-level', currentLevel.name); text('hud-goals', `${goalsFilled(currentLevel, world.crates)}/${modelFor(currentLevel).goals.size}`); text('hud-moves', world.moves); text('hud-pushes', world.pushes);
    text('hud-par', currentLevel.par); text('hud-score', String(dailyScore()).padStart(6, '0')); text('hud-hint', statusMessage || currentLevel.hint);
    text('hud-state', paused ? '已暂停' : world.status === 'won' ? '已完成' : world.status === 'deadlock' ? '死锁 / gameOver' : demonstrating ? '求解演示' : '运行中');
    $('play-undo-btn').disabled = !playUndo.length; $('play-redo-btn').disabled = !playRedo.length; $('hint-btn').disabled = world.status !== 'playing'; $('solve-btn').disabled = world.status !== 'playing';
  } else if (currentLevel) { text('hud-level', currentLevel.name); text('hud-par', currentLevel.par); text('hud-goals', `${modelFor(currentLevel).goals.size ? 0 : 0}/${modelFor(currentLevel).goals.size}`); }
}
function togglePause(force) {
  if (mode !== 'play' || !world || world.status !== 'playing') return false; paused = force === undefined ? !paused : !!force; clearInputs();
  text('hud-state', paused ? '已暂停' : '运行中'); $('pause-btn').textContent = paused ? '▶' : 'Ⅱ'; $('pause-btn').setAttribute('aria-label', paused ? '继续' : '暂停'); return paused;
}
function clearInputs() { moveQueue = []; demonstrating = false; touchPointers.clear(); document.querySelectorAll('.touch-key.active').forEach(el => el.classList.remove('active')); }
function normalizeCode(code) {
  return ({ ArrowUp: 'U', KeyW: 'U', w: 'U', U: 'U', ArrowDown: 'D', KeyS: 'D', s: 'D', D: 'D', ArrowLeft: 'L', KeyA: 'L', a: 'L', L: 'L', ArrowRight: 'R', KeyD: 'R', d: 'R', R: 'R' })[code] || null;
}
function press(...codes) {
  let accepted = false;
  for (const code of codes.flat()) {
    const dir = normalizeCode(code);
    if (dir && mode === 'play' && !paused && world?.status === 'playing') { if (demonstrating) clearInputs(); moveQueue.push(dir); accepted = true; }
    else if (code === 'KeyZ' || code === 'z' || code === 'undo') { undoPlay(); accepted = true; }
    else if (code === 'KeyY' || code === 'y' || code === 'redo') { redoPlay(); accepted = true; }
    else if (code === 'KeyR' || code === 'r' || code === 'reset') { restart(); accepted = true; }
    else if (code === 'KeyP' || code === 'p') { togglePause(); accepted = true; }
    else if (code === 'KeyM' || code === 'm') { updateMuteButton(audio.toggleMute()); accepted = true; }
  }
  return accepted;
}
function updateMuteButton(muted = audio.muted) { $('mute-btn').textContent = muted ? '×' : '♪'; $('mute-btn').title = muted ? '取消静音（M）' : '静音（M）'; $('mute-btn').setAttribute('aria-label', muted ? '取消静音' : '静音'); }

// Static warehouse-blueprint layer; board terrain is separately cached per level.
const background = document.createElement('canvas'); background.width = WIDTH; background.height = HEIGHT; const bg = background.getContext('2d');
bg.fillStyle = '#102f33'; bg.fillRect(0, 0, WIDTH, HEIGHT); bg.strokeStyle = 'rgba(103,216,197,.07)'; bg.lineWidth = 1;
for (let x = 0; x <= WIDTH; x += 30) { bg.beginPath(); bg.moveTo(x + .5, 0); bg.lineTo(x + .5, HEIGHT); bg.stroke(); }
for (let y = 0; y <= HEIGHT; y += 30) { bg.beginPath(); bg.moveTo(0, y + .5); bg.lineTo(WIDTH, y + .5); bg.stroke(); }
bg.strokeStyle = 'rgba(242,192,120,.13)'; for (let x = 0; x <= WIDTH; x += 150) { bg.beginPath(); bg.moveTo(x + .5, 0); bg.lineTo(x + .5, HEIGHT); bg.stroke(); }
bg.fillStyle = '#74a79e'; bg.font = '10px ui-monospace,monospace'; bg.fillText('CFW / WAREHOUSE BLUEPRINT', 22, 28); bg.fillText('SCALE 1:1  ·  PUSH ONLY', WIDTH - 205, HEIGHT - 18);
bg.strokeStyle = '#567a72'; bg.beginPath(); bg.moveTo(22, 40); bg.lineTo(WIDTH - 22, 40); bg.stroke();
const terrain = document.createElement('canvas'); terrain.width = WIDTH; terrain.height = HEIGHT; const terrainCtx = terrain.getContext('2d'); let terrainKey = '';
function rebuildTerrain(level) {
  const l = boardLayout(level), key = `${level.rows.join('|')}@${l.x},${l.y},${l.cell}`; if (key === terrainKey) return; terrainKey = key; terrainCtx.clearRect(0, 0, WIDTH, HEIGHT);
  terrainCtx.fillStyle = '#0a2227aa'; terrainCtx.fillRect(l.x - 12, l.y - 12, l.cols * l.cell + 24, l.rows * l.cell + 24);
  terrainCtx.strokeStyle = '#8b7758'; terrainCtx.lineWidth = 2; terrainCtx.strokeRect(l.x - 9, l.y - 9, l.cols * l.cell + 18, l.rows * l.cell + 18);
  for (let y = 0; y < l.rows; y++) for (let x = 0; x < l.cols; x++) {
    const ch = level.rows[y][x], px = l.x + x * l.cell, py = l.y + y * l.cell;
    terrainCtx.fillStyle = (x + y) % 2 ? '#315552' : '#345b56'; terrainCtx.fillRect(px, py, l.cell, l.cell);
    terrainCtx.fillStyle = 'rgba(239,217,172,.035)'; terrainCtx.fillRect(px + 2, py + 2, l.cell - 4, l.cell - 4);
    terrainCtx.strokeStyle = 'rgba(149,203,184,.16)'; terrainCtx.lineWidth = 1; terrainCtx.strokeRect(px + .5, py + .5, l.cell - 1, l.cell - 1);
    if (ch === '#') {
      terrainCtx.fillStyle = '#173c40'; terrainCtx.fillRect(px + 1, py + 1, l.cell - 2, l.cell - 2); terrainCtx.fillStyle = '#245155'; terrainCtx.fillRect(px + 4, py + 5, l.cell - 8, l.cell - 10);
      terrainCtx.strokeStyle = '#47726c'; terrainCtx.strokeRect(px + 2.5, py + 2.5, l.cell - 5, l.cell - 5); terrainCtx.fillStyle = '#6f9182'; terrainCtx.fillRect(px + 3, py + 3, l.cell - 6, 2);
      terrainCtx.fillStyle = '#b18c57'; const s = Math.max(2, l.cell * .045); terrainCtx.fillRect(px + 6, py + 6, s, s); terrainCtx.fillRect(px + l.cell - 7 - s, py + l.cell - 7 - s, s, s);
    }
    if (ch === '.' || ch === '*' || ch === '+') {
      const cx = px + l.cell / 2, cy = py + l.cell / 2, r = l.cell * .27; terrainCtx.strokeStyle = '#79e4cf'; terrainCtx.lineWidth = Math.max(2, l.cell * .035);
      terrainCtx.beginPath(); terrainCtx.arc(cx, cy, r, 0, Math.PI * 2); terrainCtx.stroke(); terrainCtx.strokeStyle = 'rgba(121,228,207,.45)'; terrainCtx.lineWidth = 1;
      terrainCtx.beginPath(); terrainCtx.arc(cx, cy, r * .63, 0, Math.PI * 2); terrainCtx.stroke(); terrainCtx.beginPath(); terrainCtx.moveTo(cx - r - 5, cy); terrainCtx.lineTo(cx + r + 5, cy); terrainCtx.moveTo(cx, cy - r - 5); terrainCtx.lineTo(cx, cy + r + 5); terrainCtx.stroke();
    }
  }
  terrainCtx.fillStyle = '#91b0a5'; terrainCtx.font = '9px ui-monospace,monospace';
  for (let x = 0; x < l.cols; x++) terrainCtx.fillText(String(x + 1).padStart(2, '0'), l.x + x * l.cell + 3, l.y - 15);
  for (let y = 0; y < l.rows; y++) terrainCtx.fillText(String(y + 1).padStart(2, '0'), l.x - 26, l.y + y * l.cell + 13);
}
function cellCenter(index, l = boardLayout()) { return { x: l.x + (index % l.cols + .5) * l.cell, y: l.y + (Math.floor(index / l.cols) + .5) * l.cell }; }
function interpolatedCell(from, to, elapsed, duration, l) {
  const a = cellCenter(from, l), b = cellCenter(to, l), t = Math.max(0, Math.min(1, elapsed / Math.max(.001, duration))), e = 1 - Math.pow(1 - t, 3);
  return { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e };
}
function drawCrateAt(x, y, size, onGoal, dead = false) {
  const half = size * .36; ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#071c20aa'; ctx.beginPath(); ctx.ellipse(2, half * .85, half * .9, half * .35, 0, 0, Math.PI * 2); ctx.fill();
  if (onGoal) { ctx.strokeStyle = '#8df4df'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, half * 1.18, 0, Math.PI * 2); ctx.stroke(); }
  ctx.fillStyle = dead ? '#a5634b' : '#b97942'; ctx.fillRect(-half, -half, half * 2, half * 2); ctx.fillStyle = dead ? '#c78360' : '#d99e5d'; ctx.fillRect(-half + 3, -half + 3, half * 2 - 6, half * 2 - 6);
  ctx.strokeStyle = dead ? '#ef7d70' : '#f2c078'; ctx.lineWidth = Math.max(2, size * .035); ctx.strokeRect(-half, -half, half * 2, half * 2);
  ctx.strokeStyle = '#80502f'; ctx.lineWidth = Math.max(3, size * .065); ctx.beginPath(); ctx.moveTo(-half + 5, -half + 5); ctx.lineTo(half - 5, half - 5); ctx.moveTo(half - 5, -half + 5); ctx.lineTo(-half + 5, half - 5); ctx.stroke();
  ctx.fillStyle = '#f3d29a'; for (const sx of [-1, 1]) for (const sy of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * (half - 6), sy * (half - 6), Math.max(1.5, size * .025), 0, Math.PI * 2); ctx.fill(); } ctx.restore();
}
function drawPlayerAt(x, y, size, facing = 'R') {
  const s = size / 60; ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#071c2099'; ctx.beginPath(); ctx.ellipse(0, 20 * s, 17 * s, 6 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2d8f88'; ctx.fillRect(-13 * s, -2 * s, 26 * s, 25 * s); ctx.fillStyle = '#67d8c5'; ctx.fillRect(-10 * s, 0, 20 * s, 8 * s);
  ctx.fillStyle = '#e4bb8b'; ctx.beginPath(); ctx.arc(0, -10 * s, 12 * s, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#f2c078'; ctx.beginPath(); ctx.arc(0, -14 * s, 14 * s, Math.PI, Math.PI * 2); ctx.fill(); ctx.fillRect(-16 * s, -14 * s, 32 * s, 4 * s);
  const dx = facing === 'L' ? -5 : facing === 'R' ? 5 : 0, dy = facing === 'U' ? -13 : facing === 'D' ? -6 : -9; ctx.fillStyle = '#15363a'; ctx.fillRect((dx - 2) * s, (dy - 2) * s, 4 * s, 4 * s);
  ctx.fillStyle = '#163b40'; ctx.fillRect(-12 * s, 21 * s, 8 * s, 5 * s); ctx.fillRect(4 * s, 21 * s, 8 * s, 5 * s); ctx.restore();
}
function render() {
  const level = mode === 'editor' ? editor.level : currentLevel; if (!level) return; rebuildTerrain(level); const l = boardLayout(level); ctx.save();
  const sx = shake ? Math.sin(visualFrame * 2.17) * Math.min(8, shake) : 0, sy = shake ? Math.cos(visualFrame * 1.71) * Math.min(6, shake * .6) : 0; ctx.translate(sx, sy); ctx.drawImage(background, -8, -8); ctx.drawImage(terrain, 0, 0);
  if (mode === 'play' && world) {
    for (const crate of world.crates) {
      let p = cellCenter(crate, l);
      if (transition && transition.pushed && transition.crateTo === crate && transition.elapsed < transition.duration) p = interpolatedCell(transition.crateFrom, transition.crateTo, transition.elapsed, transition.duration, l);
      drawCrateAt(p.x, p.y, l.cell, modelFor(currentLevel).goals.has(crate), world.deadlockCrates.includes(crate));
    }
    let p = cellCenter(world.player, l); if (transition && transition.elapsed < transition.duration) p = interpolatedCell(transition.from, transition.to, transition.elapsed, transition.duration, l);
    drawPlayerAt(p.x, p.y, l.cell, lastDirection);
    if (hintDirection && hintFrames > 0) {
      const d = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] }[hintDirection], c = cellCenter(world.player, l); ctx.strokeStyle = '#f2c078'; ctx.fillStyle = '#f2c078'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(c.x + d[0] * l.cell * .55, c.y + d[1] * l.cell * .55); ctx.stroke(); ctx.beginPath(); ctx.arc(c.x + d[0] * l.cell * .6, c.y + d[1] * l.cell * .6, 5, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    for (let y = 0; y < l.rows; y++) for (let x = 0; x < l.cols; x++) {
      const ch = level.rows[y][x], c = cellCenter(y * l.cols + x, l);
      if (ch === '$' || ch === '*') drawCrateAt(c.x, c.y, l.cell, ch === '*'); else if (ch === '@' || ch === '+') drawPlayerAt(c.x, c.y, l.cell);
    }
  }
  for (const p of particles) if (p.alive) { ctx.globalAlpha = Math.max(0, p.life / p.max); ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, p.size, p.size); } ctx.globalAlpha = 1;
  if (mode === 'editor') {
    if (editor.selected) { ctx.strokeStyle = '#f2c078'; ctx.lineWidth = 2; ctx.strokeRect(l.x + editor.selected.x * l.cell + 2, l.y + editor.selected.y * l.cell + 2, l.cell - 4, l.cell - 4); }
    if (editor.hover) { ctx.strokeStyle = 'rgba(103,216,197,.85)'; ctx.lineWidth = 1; ctx.strokeRect(l.x + editor.hover.x * l.cell + .5, l.y + editor.hover.y * l.cell + .5, l.cell - 1, l.cell - 1); }
  }
  ctx.restore();
  if (paused && mode === 'play') { ctx.fillStyle = 'rgba(6,25,29,.74)'; ctx.fillRect(0, 0, WIDTH, HEIGHT); ctx.textAlign = 'center'; ctx.fillStyle = '#f1e8d5'; ctx.font = 'bold 28px "Microsoft YaHei",sans-serif'; ctx.fillText('蓝图已暂停', WIDTH / 2, HEIGHT / 2 - 8); ctx.fillStyle = '#9bb5ae'; ctx.font = '13px "Microsoft YaHei",sans-serif'; ctx.fillText('按 P 或点击右上角继续', WIDTH / 2, HEIGHT / 2 + 24); ctx.textAlign = 'left'; }
}
function frame(now) {
  requestAnimationFrame(frame); const delta = Math.min(.1, Math.max(0, (now - lastTime) / 1000)); lastTime = now;
  if (noAuto || document.hidden) { accumulator = 0; return; } accumulator += delta; let steps = 0;
  while (accumulator >= DT && steps < 6) { update(DT); accumulator -= DT; steps++; } if (steps === 6) accumulator = 0; render();
}
document.addEventListener('visibilitychange', () => { accumulator = 0; lastTime = performance.now(); clearInputs(); });

function saveSlot(index, level = editor.level, name = level?.name) {
  if (![0, 1, 2].includes(index)) throw new Error('存档槽编号须为 0、1、2'); const checked = validateLevel(level), slots = readSlots();
  slots[index] = { name: String(name || checked.name).slice(0, 24), updated: new Date().toISOString(), level: cloneLevel(checked) };
  if (!writeSlots(slots)) throw new Error('浏览器拒绝了本地存储写入'); audio.play('save'); return slots[index];
}
function renameSlot(index, name) {
  const clean = String(name || '').replace(/[\u0000-\u001f]/g, '').slice(0, 24); if (!clean) throw new Error('存档名称不能为空'); const slots = readSlots(); if (!slots[index]) throw new Error('这个存档槽还是空的');
  slots[index].name = clean; slots[index].level.name = clean; if (!writeSlots(slots)) throw new Error('浏览器拒绝了本地存储写入'); return slots[index];
}
function deleteSlot(index) { const slots = readSlots(); if (!slots[index]) return false; slots[index] = null; if (!writeSlots(slots)) throw new Error('浏览器拒绝了本地存储写入'); return true; }
function openSlots() {
  const slots = readSlots(); showModal('本地存档槽', `<p class="modal-note">三个独立槽位，仅存于当前浏览器。键名前缀 <b>cfw</b>；保存和载入都会检查完整关卡结构。</p><div class="slot-list">${slots.map((slot, i) => slot ? `<div class="slot"><div><h3>${i + 1}. ${escapeHTML(slot.name)}</h3><p>${escapeHTML(slot.updated)} · ${slot.level.rows[0].length}×${slot.level.rows.length} · par ${slot.level.par}</p></div><div class="slot-buttons"><button class="small primary" data-slot="load" data-index="${i}">载入</button><button class="small" data-slot="save" data-index="${i}">覆盖</button><button class="small" data-slot="rename" data-index="${i}">重命名</button><button class="small danger" data-slot="delete" data-index="${i}">删除</button></div></div>` : `<div class="slot empty"><span>${i + 1}. 空槽位</span><button class="small primary" data-slot="save" data-index="${i}">保存当前蓝图</button></div>`).join('')}</div>`);
  $('modal-content').querySelectorAll('[data-slot]').forEach(button => button.addEventListener('click', () => {
    const index = Number(button.dataset.index), action = button.dataset.slot;
    try {
      if (action === 'save') { saveSlot(index); toast(`已保存到槽位 ${index + 1}`); openSlots(); }
      if (action === 'load') { const slot = readSlots()[index]; if (slot) { closeModal(); enterEditor(slot.level); toast(`已载入“${slot.name}”`); } }
      if (action === 'delete') { deleteSlot(index); toast(`槽位 ${index + 1} 已清空`); openSlots(); }
      if (action === 'rename') openRenameSlot(index);
    } catch (error) { toast(error.message, true); }
  }));
}
function openRenameSlot(index) {
  const slot = readSlots()[index]; if (!slot) return openSlots();
  showModal(`重命名槽位 ${index + 1}`, `<div class="field"><label for="slot-rename">蓝图名称（最多 24 字）</label><input class="inline-input" id="slot-rename" maxlength="24" value="${escapeHTML(slot.name)}"></div><div class="modal-actions"><button class="primary" id="slot-rename-ok">确认重命名</button></div>`);
  $('slot-rename-ok').addEventListener('click', () => { try { renameSlot(index, $('slot-rename').value); toast('存档已重命名'); openSlots(); } catch (error) { toast(error.message, true); } });
}
function exportBlueprint(level = editor.level) {
  try {
    const checked = validateLevel(level), code = encodeLevel(checked); showModal('导出 / 分享蓝图', `<p class="modal-note">严格格式：<b>LGW1-cratecraft-载荷-4位校验</b>。完整保留标准字符棋盘、名称、提示、par、求解和动画参数。</p><textarea class="code-area" id="export-code" readonly>${code}</textarea><div class="modal-actions"><button class="primary" id="copy-code">复制分享码</button></div>`);
    $('copy-code').addEventListener('click', async () => { const area = $('export-code'); area.select(); try { if (navigator.clipboard) await navigator.clipboard.writeText(code); else document.execCommand('copy'); toast('分享码已复制'); } catch { toast('复制被浏览器拦截，请手动复制文本', true); } });
    return code;
  } catch (error) { toast(error.message, true); return ''; }
}
function importBlueprint() {
  showModal('导入蓝图', `<p class="modal-note">粘贴完整分享码。命名空间、载荷、校验和、UTF-8 与规范 JSON 都会严格检查。</p><textarea class="code-area" id="import-code" placeholder="LGW1-cratecraft-..."></textarea><div class="validation-box hidden" id="import-error"></div><div class="modal-actions"><button class="primary" id="import-confirm">解码并载入工坊</button></div>`);
  $('import-confirm').addEventListener('click', () => { try { const level = decodeLevel($('import-code').value); closeModal(); enterEditor(level); toast(`已导入“${level.name}”`); } catch (error) { const el = $('import-error'); el.textContent = error.message; el.classList.remove('hidden'); el.classList.add('bad'); } });
}

function bindClick(id, fn) { $(id).addEventListener('click', event => { if (event.isTrusted) audio.unlock(); audio.play('click'); fn(event); }); }
bindClick('brand-home', showTitle); bindClick('nav-title', showTitle); bindClick('nav-levels', openLevels); bindClick('open-levels', openLevels); bindClick('close-levels', showTitle);
bindClick('quick-start', () => loadLevel(OFFICIAL_LEVELS[0], { officialIndex: 0 })); bindClick('daily-start', () => startDaily()); bindClick('platform-share', () => { if (typeof window.dp_share === 'function') window.dp_share(getBest()); else toast('当前浏览器不支持平台分享', true); });
bindClick('open-editor', () => enterEditor(createEmptyLevel())); bindClick('nav-editor', () => { if (mode === 'play') { if (testing) enterEditor(); else enterEditor(currentLevel); } else enterEditor(); });
bindClick('pause-btn', () => togglePause()); bindClick('mute-btn', () => updateMuteButton(audio.toggleMute())); bindClick('test-btn', testBlueprint); bindClick('side-test-btn', testBlueprint);
bindClick('restart-btn', restart); bindClick('result-restart', restart); bindClick('play-undo-btn', undoPlay); bindClick('result-undo', undoPlay); bindClick('play-redo-btn', redoPlay);
bindClick('back-editor-btn', () => enterEditor()); bindClick('result-editor', () => { if (testing) enterEditor(); else enterEditor(currentLevel); }); bindClick('result-title-btn', showTitle);
bindClick('result-next', () => { if (!activeDaily && currentOfficial >= 0 && currentOfficial < 23) loadLevel(OFFICIAL_LEVELS[currentOfficial + 1], { officialIndex: currentOfficial + 1 }); });
bindClick('hint-btn', hint); bindClick('solve-btn', () => applySolution()); bindClick('play-share-btn', () => exportBlueprint(currentLevel)); bindClick('undo-btn', () => editor.undo()); bindClick('redo-btn', () => editor.redo());
bindClick('validate-btn', () => { $('validation-text').textContent = '正在按推动状态搜索，并重建完整步行路线…'; const result = editor.validate(); validationMessage(result); toast(result.message, !result.ok); });
bindClick('save-btn', openSlots); bindClick('export-btn', () => exportBlueprint()); bindClick('import-btn', importBlueprint); bindClick('new-btn', () => { enterEditor(createEmptyLevel()); toast('已创建空白蓝图：一只箱子与一个目标已就位'); });
bindClick('modal-close', closeModal); $('modal-backdrop').addEventListener('pointerdown', event => { if (event.target === $('modal-backdrop')) closeModal(); });
bindClick('delete-selected-btn', () => { const e = editor.selectedEntity(); if (e) { editor.deleteAt(e.x, e.y); editor.selected = null; syncSelection(); } });
$('tools').querySelectorAll('[data-tool]').forEach(button => bindClick(button.id || (button.id = `tool-${button.dataset.tool}`), () => { editor.setTool(button.dataset.tool); $('tools').querySelectorAll('[data-tool]').forEach(el => el.classList.toggle('active', el === button)); }));
for (let n = MIN_COLS; n <= MAX_COLS; n++) $('cols-input').add(new Option(String(n), String(n))); for (let n = MIN_ROWS; n <= MAX_ROWS; n++) $('rows-input').add(new Option(String(n), String(n)));
$('cols-input').addEventListener('change', () => editor.resize($('cols-input').value, editor.level.rows.length)); $('rows-input').addEventListener('change', () => editor.resize(editor.level.rows[0].length, $('rows-input').value));
$('level-name').addEventListener('change', () => editor.rename($('level-name').value)); $('level-hint').addEventListener('change', () => editor.setHint($('level-hint').value)); $('par-input').addEventListener('change', () => editor.setPar($('par-input').value));
$('nodecap-input').addEventListener('input', () => $('nodecap-value').textContent = $('nodecap-input').value); $('nodecap-input').addEventListener('change', () => editor.setSettings({ nodeCap: $('nodecap-input').value, animMs: $('anim-input').value }));
$('anim-input').addEventListener('input', () => $('anim-value').textContent = `${$('anim-input').value} ms`); $('anim-input').addEventListener('change', () => editor.setSettings({ nodeCap: $('nodecap-input').value, animMs: $('anim-input').value }));

window.addEventListener('keydown', event => {
  const dir = normalizeCode(event.code); if (dir && mode === 'play') { event.preventDefault(); if (!event.repeat) press(dir); }
  if (!event.repeat) {
    if (event.code === 'KeyP') togglePause(); if (event.code === 'KeyM') updateMuteButton(audio.toggleMute()); if (event.code === 'KeyR' && mode === 'play') restart();
    if (event.code === 'KeyZ' && mode === 'play' && !event.ctrlKey && !event.metaKey) { event.preventDefault(); undoPlay(); }
    if (event.code === 'KeyY' && mode === 'play' && !event.ctrlKey && !event.metaKey) { event.preventDefault(); redoPlay(); }
    if (event.code === 'Escape') { if (!$('modal-backdrop').classList.contains('hidden')) closeModal(); else if (mode === 'play' && testing) enterEditor(); else if (mode !== 'title') showTitle(); }
    if (mode === 'editor' && (event.ctrlKey || event.metaKey) && event.code === 'KeyZ') { event.preventDefault(); event.shiftKey ? editor.redo() : editor.undo(); }
    if (mode === 'editor' && (event.ctrlKey || event.metaKey) && event.code === 'KeyY') { event.preventDefault(); editor.redo(); }
  }
  if (event.isTrusted) audio.unlock();
});
window.addEventListener('blur', clearInputs);
for (const button of document.querySelectorAll('.touch-key')) {
  button.addEventListener('pointerdown', event => {
    event.preventDefault(); if (event.isTrusted) audio.unlock(); touchPointers.set(event.pointerId, button); button.classList.add('active');
    if (button.dataset.dir) press(button.dataset.dir); else if (button.dataset.action === 'undo') undoPlay(); else if (button.dataset.action === 'restart') restart();
    try { button.setPointerCapture(event.pointerId); } catch { /* Optional. */ }
  });
  const release = event => { const held = touchPointers.get(event.pointerId); if (!held) return; touchPointers.delete(event.pointerId); held.classList.remove('active'); };
  button.addEventListener('pointerup', release); button.addEventListener('pointercancel', release); button.addEventListener('lostpointercapture', release);
}

const G = {
  err: window.__BOOTERR,
  step: (n = 60, dt = DT) => { for (let i = 0; i < n; i++) { update(DT); render(); } },
  upd: (n = 30, dt = DT) => { for (let i = 0; i < n; i++) update(DT); },
  press,
  setNoAuto: value => { noAuto = !!value; accumulator = 0; lastTime = performance.now(); audio.setNoAuto(noAuto); document.body.classList.toggle('no-auto', noAuto); if (noAuto) clearInputs(); },
  setReportTarget: fn => { reportTarget = typeof fn === 'function' ? fn : null; }, report, reports,
  state: () => ({
    mode, paused, noAuto, testing, currentOfficial, level: cloneLevel(currentLevel), status: world?.status || 'none',
    player: world ? { index: world.player, x: world.player % currentLevel.rows[0].length, y: Math.floor(world.player / currentLevel.rows[0].length) } : null,
    crates: world ? [...world.crates] : [], moves: world?.moves || 0, pushes: world?.pushes || 0, goals: world ? goalsFilled(currentLevel, world.crates) : 0,
    deadlocked: !!world?.deadlocked, deadlockCrates: world ? [...world.deadlockCrates] : [], score: dailyScore(), baseScore: baseScore(), stars: world ? starsFor(currentLevel, world) : 0,
    frame: visualFrame, queued: moveQueue.length, demonstrating, undo: playUndo.length, redo: playRedo.length, hitstop, shake, audio: audio.state(), best: activeDaily ? (dailyBestMap[activeDaily.date]?.score || 0) : getBest(),
    daily: copyVariant(activeDaily), dailyStreak: calculateStreak(dailyProgress.dates, utcToday())
  }),
  load: (levelOrIndex = 0, options = {}) => loadLevel(typeof levelOrIndex === 'number' ? OFFICIAL_LEVELS[levelOrIndex] : levelOrIndex, { ...options, officialIndex: typeof levelOrIndex === 'number' ? levelOrIndex : (options.officialIndex ?? -1) }),
  move: direction => performMove(normalizeDirection(direction)), undo: undoPlay, redo: redoPlay, reset: restart, restart,
  solve: (level = currentLevel, options = {}) => solveLevel(level, { ...options, ...(options.initial || level !== currentLevel || !world ? {} : { initial: world }) }),
  applySolution, hint, replay: replayMoves, validateOfficial: validateOfficialLevels,
  test: testBlueprint, showTitle, openLevels, openEditor: enterEditor, togglePause, editor,
  daily: {
    seedFromDate, getVariant, getDailyLevel, prng: dailyPRNG, start: startDaily, today: utcToday,
    addUTCDate, recentDates, calculateStreak, isValidUTCDate,
    state: () => ({ active: copyVariant(activeDaily), dates: [...dailyProgress.dates], best: JSON.parse(JSON.stringify(dailyBestMap)), streak: calculateStreak(dailyProgress.dates, utcToday()) }),
    calendar: (date = utcToday()) => recentDates(date, 7).map(day => ({ date: day, complete: dailyProgress.dates.includes(day) })),
    reload: () => { dailyProgress = loadDailyProgress(); dailyBestMap = loadDailyBest(); renderDailyPanel(); updateDailySession(); }
  },
  share: { encode: encodeLevel, decode: decodeLevel, export: exportBlueprint, import: importBlueprint },
  storage: {
    getBest, getRecord, setBest, loadBest: () => { bestMap = loadBestMap(); updateBestLabels(); return cloneBest(bestMap); },
    reloadAll: () => { bestMap = loadBestMap(); completed = loadCompleted(); dailyProgress = loadDailyProgress(); dailyBestMap = loadDailyBest(); try { audio.muted = localStorage.getItem('cfw.mute') === '1'; } catch { audio.muted = false; } updateMuteButton(); updateBestLabels(); renderDailyPanel(); updateDailySession(); },
    readSlots, saveSlot, renameSlot, deleteSlot
  },
  audio, clearInputs, touchBound: true, boardLayout: () => ({ ...boardLayout() }),
  logic: { createEmptyLevel, createState, reduceMove, replayMoves, solveLevel, scoreFor, starsFor, goalsFilled, cloneState },
  bridge: { share: score => window.dp_share?.(score), home: () => window.clickMore?.(), names: () => ({ clickMore: typeof window.clickMore, dp_share: typeof window.dp_share, play68_share: typeof window.play68_share, handleGlobalShare: typeof window.parent?.handleGlobalShare }) },
  version: '1.0.0'
};
function cloneBest(map) { return Object.fromEntries(Object.entries(map).map(([id, r]) => [id, { ...r }])); }
window.G = G;
updateMuteButton(); updateBestLabels(); syncInspector(); showTitle(); render(); report('ready', { game: 'cratecraft-workshop' }); requestAnimationFrame(frame);

const params = new URLSearchParams(location.search);
try {
  if (params.get('code')) enterEditor(decodeLevel(params.get('code')));
  if (params.has('daily')) startDaily(params.get('daily'));
  if (params.get('shot') === 'editor') { enterEditor(OFFICIAL_LEVELS[14]); editor.setTool('select'); }
  if (params.get('shot') === 'play') { loadLevel(OFFICIAL_LEVELS[14], { officialIndex: 14 }); const path = solveLevel(OFFICIAL_LEVELS[14]).moves; for (const dir of path.slice(0, 5)) performMove(dir); }
  if (params.get('autotest') === '1') queueMicrotask(() => runAutotest(G));
} catch (error) { window.__BOOTERR.push(String(error.message || error)); showTitle(); toast(error.message, true); }
