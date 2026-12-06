// Tiltmaze Workshop — application, Canvas art, input, UI, storage, reports and debug hooks.
import {
  COLS, ROWS, TILE, WIDTH, HEIGHT, DT, BALL_RADIUS, GOAL_RADIUS, PORTAL_RADIUS, MAX_SPEED,
  MazeEngine, createEmptyLevel, cloneLevel, validateLevel, moverPose, tiltVector, TILT_NAMES,
  findPath, samplePath, replayPath, expandPath, calculateScore, gridAt
} from './physics.js';
import { OFFICIAL_LEVELS, validateOfficialLevels } from './levels.js';
import { BlueprintEditor } from './editor.js';
import { encodeLevel, decodeLevel } from './share.js';
import { ForgeAudio } from './audio.js';
import { runAutotest } from './autotest.js';
import { seedFromDate, getVariant, dailyPRNG, utcToday, addUTCDate, recentDates, calculateStreak, isValidUTCDate } from './daily.js';

const $ = id => document.getElementById(id), canvas = $('game'), ctx = canvas.getContext('2d'), audio = new ForgeAudio();
const keys = new Set(), touchPointers = new Map(), virtualPulses = [], reports = [];
const particles = Array.from({ length: 180 }, () => ({ alive: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, max: 1, color: '#55e6ef', size: 2 }));
let particleCursor = 0, mode = 'title', world = null, currentLevel = cloneLevel(OFFICIAL_LEVELS[0]);
let currentOfficial = 0, testing = false, paused = false, noAuto = false, reportTarget = null, progressReported = false;
let hitstop = 0, shake = 0, visualFrame = 0, accumulator = 0, lastTime = performance.now(), toastFrames = 0;
let replayFrames = null, replayCursor = 0, neutralFrames = 0, lastValidationPath = null, activeDaily = null;
let trail = [], lastWallSound = -100, sessionEventCounts = {};
const KEY = 'tmw.best', SLOTS_KEY = 'tmw.slots', COMPLETE_KEY = 'tmw.completed', DAILY_KEY = 'tmw.daily', DAILY_BEST_KEY = 'tmw.dailyBest';
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const copy = value => value == null ? value : JSON.parse(JSON.stringify(value));
function safeParse(text, fallback) { try { return JSON.parse(text); } catch { return fallback; } }
function text(id, value) { const element = $(id), next = String(value); if (element.textContent !== next) element.textContent = next; }
function toast(message, error = false) { const element = $('toast'); element.textContent = message; element.classList.toggle('error', !!error); element.classList.add('show'); toastFrames = 150; }
function closeModal() { $('modal-backdrop').classList.add('hidden'); }
function showModal(title, html) { $('modal-title').textContent = title; $('modal-content').innerHTML = html; $('modal-backdrop').classList.remove('hidden'); }
function escapeHTML(value) { return String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character])); }

function loadBestMap() {
  try {
    const value = safeParse(localStorage.getItem(KEY) || '{}', {}), out = {};
    if (!value || typeof value !== 'object' || Array.isArray(value)) return out;
    for (const [id, entry] of Object.entries(value)) {
      if (!/^[A-Za-z0-9_-]{1,40}$/.test(id)) continue;
      if (Number.isInteger(entry) && entry >= 0) out[id] = { score: entry, frames: 0, tilts: 0 };
      else if (entry && Number.isInteger(entry.score) && entry.score >= 0 && entry.score <= 999999999) out[id] = { score: entry.score, frames: Math.max(0, entry.frames | 0), tilts: Math.max(0, entry.tilts | 0) };
    }
    return out;
  } catch { return {}; }
}
function loadCompleted() { try { const value = safeParse(localStorage.getItem(COMPLETE_KEY) || '{}', {}); return value && typeof value === 'object' && !Array.isArray(value) ? value : {}; } catch { return {}; } }
let bestMap = loadBestMap(), completed = loadCompleted();
function persistBest() { try { localStorage.setItem(KEY, JSON.stringify(bestMap)); } catch { /* Keep in-memory record. */ } }
function getBestEntry(id = currentLevel?.id || 'custom') { return bestMap[id] || { score: 0, frames: 0, tilts: 0 }; }
function getBest(id) { return getBestEntry(id).score; }
function setBest(id, score, frames = 0, tilts = 0) {
  const clean = clamp(Math.floor(Number(score) || 0), 0, 999999999);
  if (!/^[A-Za-z0-9_-]{1,40}$/.test(id)) return false;
  const previous = bestMap[id];
  if (!previous || clean > previous.score || clean === previous.score && frames > 0 && (!previous.frames || frames < previous.frames)) {
    bestMap[id] = { score: Math.max(clean, previous?.score || 0), frames: frames || previous?.frames || 0, tilts: tilts || previous?.tilts || 0 };
    persistBest(); updateBestLabels(); return true;
  }
  return false;
}
function updateBestLabels() { text('title-best', Object.values(bestMap).reduce((best, entry) => Math.max(best, entry.score || 0), 0)); }
function readSlots() {
  try {
    const data = safeParse(localStorage.getItem(SLOTS_KEY) || '[]', []); if (!Array.isArray(data)) return [null, null, null];
    return [0, 1, 2].map(index => {
      const slot = data[index]; if (!slot || typeof slot.name !== 'string' || !slot.level) return null;
      try { return { name: slot.name.slice(0, 24), updated: String(slot.updated || ''), level: validateLevel(slot.level, { allowRef: false }) }; } catch { return null; }
    });
  } catch { return [null, null, null]; }
}
function writeSlots(slots) { try { localStorage.setItem(SLOTS_KEY, JSON.stringify(slots)); return true; } catch { return false; } }
function loadDailyProgress() {
  try { const value = safeParse(localStorage.getItem(DAILY_KEY) || '{}', {}), dates = Array.isArray(value.dates) ? value.dates.filter(isValidUTCDate) : []; return { dates: [...new Set(dates)].sort() }; }
  catch { return { dates: [] }; }
}
function loadDailyBest() {
  try {
    const value = safeParse(localStorage.getItem(DAILY_BEST_KEY) || '{}', {}), out = {};
    if (!value || typeof value !== 'object' || Array.isArray(value)) return out;
    for (const [date, entry] of Object.entries(value)) {
      if (!isValidUTCDate(date) || !entry || !Number.isInteger(entry.score) || entry.score < 0 || !Number.isInteger(entry.frames) || entry.frames < 1 || !Number.isInteger(entry.tilts) || entry.tilts < 0) continue;
      out[date] = { score: entry.score, frames: entry.frames, tilts: entry.tilts, levelIndex: Number.isInteger(entry.levelIndex) ? entry.levelIndex : 0, seed: Number.isInteger(entry.seed) ? entry.seed >>> 0 : 0, modifierId: typeof entry.modifierId === 'string' ? entry.modifierId.slice(0, 80) : '', completedAt: typeof entry.completedAt === 'string' ? entry.completedAt.slice(0, 30) : '' };
    }
    return out;
  } catch { return {}; }
}
let dailyProgress = loadDailyProgress(), dailyBestMap = loadDailyBest();
function persistDaily() {
  try { localStorage.setItem(DAILY_KEY, JSON.stringify({ version: 1, dates: dailyProgress.dates })); localStorage.setItem(DAILY_BEST_KEY, JSON.stringify(dailyBestMap)); return true; } catch { return false; }
}
function targetPar() { return activeDaily?.modifier.targetPar || currentLevel?.par || 0; }
function baseScore() { return world ? calculateScore(currentLevel, world.frame, world.tiltCount, targetPar()) : 0; }
function dailyScore() { return Math.round(baseScore() * (activeDaily?.modifier.scoreMultiplier || 1)); }
function markDailyComplete(variant, score, frames, tilts) {
  // This write path is reachable only from the engine's real complete event for the selected official.
  if (!variant || world?.status !== 'complete' || currentOfficial !== variant.levelIndex || currentLevel.id !== variant.levelId) return false;
  if (!dailyProgress.dates.includes(variant.date)) dailyProgress.dates = [...dailyProgress.dates, variant.date].sort();
  const previous = dailyBestMap[variant.date];
  dailyBestMap[variant.date] = {
    score: Math.max(previous?.score || 0, score), frames: previous ? Math.min(previous.frames, frames) : frames,
    tilts: previous ? Math.min(previous.tilts, tilts) : tilts, levelIndex: variant.levelIndex, seed: variant.seed,
    modifierId: variant.modifier.id, completedAt: new Date().toISOString()
  };
  persistDaily(); renderDailyPanel(); return true;
}
function renderDailyPanel() {
  const today = utcToday(), variant = getVariant(today);
  text('daily-date', `${today} · UTC`); text('daily-seed', `SEED ${variant.seedHex}`); text('daily-level', `${String(variant.levelNumber).padStart(2, '0')} · ${variant.levelName}`);
  text('daily-modifier', variant.modifier.label); text('daily-par', `Par ${variant.modifier.targetPar}s · 参考节拍 ${variant.modifier.targetSeconds}s · 时限/物理不变`);
  text('daily-streak', calculateStreak(dailyProgress.dates, today)); text('daily-total', dailyProgress.dates.length);
  const best = dailyBestMap[today]; text('daily-best', best ? `${best.score} 分 / ${(best.frames / 60).toFixed(2)}s` : '—');
  $('daily-start').textContent = dailyProgress.dates.includes(today) ? '重温今日挑战' : '开始今日挑战';
  const calendar = $('daily-calendar'); calendar.textContent = ''; const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
  for (const date of recentDates(today, 7)) {
    const cell = document.createElement('div'), done = dailyProgress.dates.includes(date); cell.className = `daily-day${done ? ' done' : ''}${date === today ? ' today' : ''}`;
    cell.dataset.date = date; cell.setAttribute('aria-label', `${date}${done ? ' 已完成' : ' 未完成'}`); const weekday = new Date(`${date}T00:00:00.000Z`).getUTCDay();
    cell.innerHTML = `<span>周${weekdays[weekday]}</span><b>${date.slice(8)}</b><small>${done ? '✓' : '·'}</small>`; calendar.appendChild(cell);
  }
}
function updateDailySession() {
  const panel = $('daily-session'); panel.classList.toggle('hidden', !activeDaily);
  panel.textContent = activeDaily ? `每日挑战 · ${activeDaily.date} UTC · SEED ${activeDaily.seedHex} · 第 ${activeDaily.levelNumber} 关「${activeDaily.levelName}」 · ${activeDaily.modifier.label} · 目标 ${activeDaily.modifier.targetSeconds}s · 原时限 ${currentLevel.physics.timeLimit}s` : '';
}
function startDaily(dateStr = utcToday()) { const variant = getVariant(dateStr); loadLevel(OFFICIAL_LEVELS[variant.levelIndex], { officialIndex: variant.levelIndex, daily: variant }); toast(`每日挑战 ${variant.date}：${variant.modifier.label}`); return copy(variant); }

function report(kind, payload = {}) {
  const frame = { kind, ...payload }; if (frame.score !== undefined) frame.score = Math.max(0, Math.floor(frame.score));
  reports.push(frame); if (reports.length > 400) reports.shift();
  try { if (reportTarget) reportTarget(frame); else if (window.parent !== window) window.parent.postMessage({ source: 'lightgame', type: 'lightgame:report', payload: frame }, '*'); } catch { /* Never interrupt play. */ }
}
function progressValue() {
  if (!world) return 0;
  const initial = Math.max(1, Math.hypot(currentLevel.items.find(item => item.type === 'start').x - world.goal.x, currentLevel.items.find(item => item.type === 'start').y - world.goal.y));
  return Math.round(clamp(1 - Math.hypot(world.ball.x - world.goal.x, world.ball.y - world.goal.y) / initial, 0, 0.99) * 100);
}
function reportProgress() {
  if (!world) return;
  report('progress', { score: dailyScore(), progress: progressValue(), time: Number((world.frame / 60).toFixed(2)), tilts: world.tiltCount, par: targetPar() }); progressReported = true;
}

const editor = new BlueprintEditor(canvas, {
  onChange: (level, label) => { if (!['撤销', '重做'].includes(label)) lastValidationPath = null; syncInspector(level); updateHistoryButtons(); syncSelection(); },
  onSelect: () => syncSelection()
});
editor.load(createEmptyLevel());
function syncInspector(level = editor.level) {
  if (!level) return;
  $('level-name').value = level.name; $('level-hint').value = level.hint; $('par-input').value = level.par; text('par-value', `${level.par}s`);
  for (const key of ['tilt', 'friction', 'timeLimit']) {
    const id = key === 'timeLimit' ? 'time-limit' : key; $(`${id}-input`).value = level.physics[key];
    text(`${id}-value`, key === 'friction' ? Number(level.physics[key]).toFixed(2) : `${level.physics[key]}${key === 'timeLimit' ? 's' : ''}`);
  }
  text('hud-level', level.name);
}
function updateHistoryButtons() { $('undo-btn').disabled = !editor.undoStack.length; $('redo-btn').disabled = !editor.redoStack.length; }
function syncSelection() {
  const item = editor.selectedItem(); $('selection-empty').classList.toggle('hidden', !!item); $('selection-controls').classList.toggle('hidden', !item); if (!item) return;
  const position = item.type === 'mover' ? `A(${Math.round(item.ax)},${Math.round(item.ay)})` : `(${Math.round(item.x)},${Math.round(item.y)})`;
  $('selected-label').value = `${item.type}${item.id ? ` · ${item.id}` : ''} · ${position}`;
  $('gate-options').classList.toggle('hidden', item.type !== 'gate'); $('portal-options').classList.toggle('hidden', item.type !== 'portal');
  $('mover-options').classList.toggle('hidden', item.type !== 'mover'); $('size-options').classList.toggle('hidden', item.type !== 'gate' && item.type !== 'mover');
  if (item.type === 'gate') $('gate-dir').value = item.dir;
  if (item.type === 'portal') {
    const select = $('portal-pair'); select.textContent = '';
    for (const candidate of editor.level.items.filter(other => other.type === 'portal' && other.id !== item.id)) {
      const option = document.createElement('option'); option.value = candidate.id; option.textContent = candidate.id; option.selected = candidate.id === item.pair; select.appendChild(option);
    }
  }
  if (item.type === 'gate' || item.type === 'mover') {
    $('item-w').min = item.type === 'mover' ? 16 : 8; $('item-h').min = item.type === 'mover' ? 16 : 8; $('item-w').max = item.type === 'mover' ? 160 : 192; $('item-h').max = item.type === 'mover' ? 160 : 192;
    $('item-w').value = item.w; $('item-h').value = item.h;
  }
  if (item.type === 'mover') {
    $('mover-bx').value = item.bx; $('mover-by').value = item.by; $('mover-speed').value = item.speed; $('mover-phase').value = item.phase;
    text('mover-speed-value', item.speed); text('mover-phase-value', Number(item.phase).toFixed(2));
  }
}
function validationMessage(result) { const element = $('validation-text'); element.textContent = result.message; element.classList.toggle('ok', result.ok); element.classList.toggle('bad', !result.ok); }

function setMode(next) {
  mode = next; document.body.classList.remove('title-mode', 'level-mode', 'editor-mode', 'play-mode'); document.body.classList.add(`${next === 'levels' ? 'level' : next}-mode`);
  $('title-screen').classList.toggle('hidden', next !== 'title'); $('level-screen').classList.toggle('hidden', next !== 'levels'); if (next !== 'play') $('result-screen').classList.add('hidden');
  $('editor-actions').classList.toggle('hidden', next !== 'editor'); $('play-actions').classList.toggle('hidden', next !== 'play'); $('inspector-panel').classList.toggle('hidden', next === 'play'); editor.setActive(next === 'editor');
  for (const [id, active] of [['nav-title', next === 'title'], ['nav-levels', next === 'levels'], ['nav-editor', next === 'editor']]) $(id).classList.toggle('active', active);
  $('pause-btn').disabled = next !== 'play'; text('mode-label', next === 'editor' ? 'SLATE / EDIT' : next === 'play' ? (testing ? 'WORKSHOP / TEST' : activeDaily ? `DAILY / ${activeDaily.date}` : `MAZE / ${String(currentOfficial + 1).padStart(2, '0')}`) : next === 'levels' ? 'ARCHIVE / 20' : 'SLATE / BLUEPRINT');
  $('back-editor-btn').classList.toggle('hidden', !testing); $('replay-btn').classList.toggle('hidden', !currentLevel.ref); audio.setMode(next === 'play' ? 'play' : next === 'editor' ? 'editor' : 'title'); updateHUD();
}
function clearInputs() { keys.clear(); virtualPulses.length = 0; touchPointers.clear(); neutralFrames = 0; document.querySelectorAll('.touch-key.active').forEach(element => element.classList.remove('active')); }
function showTitle() {
  testing = false; paused = false; replayFrames = null; activeDaily = null; clearInputs(); closeModal(); $('stage-wrap').removeAttribute('data-daily-theme'); updateDailySession(); setMode('title'); updateBestLabels(); renderDailyPanel();
  toastFrames = 0; $('toast').classList.remove('show'); text('hud-state', '待机');
}
function openLevels() { buildLevelGrid(); setMode('levels'); }
function enterEditor(level = null) {
  if (level) editor.load(level);
  activeDaily = null; $('stage-wrap').removeAttribute('data-daily-theme'); updateDailySession(); currentLevel = cloneLevel(editor.level); currentOfficial = -1; testing = false; paused = false; world = null; replayFrames = null; trail = [];
  syncInspector(); setMode('editor'); $('result-screen').classList.add('hidden'); text('hud-time', `0.00 / ${currentLevel.physics.timeLimit}s`); text('hud-par', `${currentLevel.par}s`); text('hud-tilts', 0);
}
function loadLevel(level, options = {}) {
  const checked = validateLevel(level); currentLevel = cloneLevel(checked); currentOfficial = Number.isInteger(options.officialIndex) ? options.officialIndex : -1;
  activeDaily = options.daily ? getVariant(options.daily.date) : null;
  if (activeDaily && (currentOfficial !== activeDaily.levelIndex || currentLevel.id !== activeDaily.levelId)) throw new Error('每日挑战迷宫与日期变体不匹配');
  testing = !!options.test; world = new MazeEngine(currentLevel); paused = false; hitstop = 0; shake = 0; replayFrames = null; replayCursor = 0; trail = []; sessionEventCounts = {};
  $('pause-btn').textContent = 'Ⅱ'; $('pause-btn').setAttribute('aria-label', '暂停');
  if (activeDaily) $('stage-wrap').dataset.dailyTheme = activeDaily.modifier.theme; else $('stage-wrap').removeAttribute('data-daily-theme');
  updateDailySession(); progressReported = false; clearInputs(); clearParticles(); $('result-screen').classList.add('hidden'); setMode('play'); syncInspector(currentLevel); updateHUD();
  if (!options.suppressReady) report('ready', { game: 'tiltmaze-workshop', level: currentLevel.id, ...(activeDaily ? { daily: { date: activeDaily.date, seed: activeDaily.seed, modifier: activeDaily.modifier.id } } : {}) });
  return world;
}
function restart() { return currentLevel ? loadLevel(currentLevel, { officialIndex: currentOfficial, test: testing, daily: activeDaily }) : null; }
function testBlueprint() {
  const valid = editor.validate({ search: false }); if (!valid.ok) { validationMessage(valid); toast(valid.message, true); return false; }
  currentLevel = cloneLevel(editor.level); if (lastValidationPath) currentLevel.ref = lastValidationPath.map(run => [...run]);
  loadLevel(currentLevel, { test: true }); toast('测试开始：只有真实终点捕获才完成'); return true;
}
function startReplay() {
  if (!currentLevel.ref) { toast('当前迷宫还没有参考路径', true); return false; }
  const ref = currentLevel.ref.map(run => [...run]), level = cloneLevel(currentLevel), official = currentOfficial, test = testing, daily = activeDaily;
  loadLevel(level, { officialIndex: official, test, daily, suppressReady: true }); replayFrames = expandPath(ref); replayCursor = 0; toast('正在通过生产物理逐帧播放参考路径'); return true;
}
function buildLevelGrid() {
  const grid = $('level-grid'); grid.textContent = '';
  OFFICIAL_LEVELS.forEach((level, index) => {
    const button = document.createElement('button'), best = getBestEntry(level.id); button.className = 'level-item';
    button.innerHTML = `<span class="num">${String(index + 1).padStart(2, '0')} / 20 · PAR ${level.par}s</span>${completed[level.id] ? '<span class="medal">已完成</span>' : best.score ? '<span class="medal">★</span>' : ''}<strong>${escapeHTML(level.name)}</strong><small>${escapeHTML(level.hint)}</small>`;
    button.addEventListener('click', () => { audio.play('click'); loadLevel(level, { officialIndex: index }); }); grid.appendChild(button);
  });
}
function showResult(won) {
  $('result-symbol').textContent = won ? '◉' : '×'; $('result-title').textContent = won ? (activeDaily ? '每日挑战完成' : '终点已真实捕获！') : '本轮迷宫锁定';
  $('result-message').textContent = won ? activeDaily ? `${activeDaily.date} UTC · SEED ${activeDaily.seedHex}。${activeDaily.modifier.label}，今日已真实打卡。` : currentOfficial >= 0 ? `“${currentLevel.name}”已完成，用时 ${(world.frame / 60).toFixed(2)} 秒，倾斜 ${world.tiltCount} 次。` : '这条自定义路径已经通过真实物理验证。' : `${world.failureReason || '小球尚未抵达终点'}。调整倾斜节拍，立即再试一次。`;
  text('result-time', `${(world.frame / 60).toFixed(2)}s`); text('result-tilts', world.tiltCount); text('result-par', `${targetPar()}s`); text('result-score', dailyScore());
  $('result-next').classList.toggle('hidden', !won || !!activeDaily || currentOfficial < 0 || currentOfficial >= 19); $('result-editor').classList.toggle('hidden', !testing && currentOfficial >= 0);
  $('result-screen').classList.remove('hidden'); text('hud-state', won ? '已完成' : '已失败'); audio.setMode('result');
}

function spawnParticles(x, y, color, count = 10, force = 110) {
  for (let index = 0; index < count; index++) {
    const particle = particles[particleCursor++ % particles.length], angle = index / Math.max(1, count) * Math.PI * 2 + visualFrame * 0.17;
    Object.assign(particle, { alive: true, x, y, vx: Math.cos(angle) * force * (0.45 + index % 3 * 0.22), vy: Math.sin(angle) * force - 30, life: 0.35 + index % 4 * 0.07, max: 0.35 + index % 4 * 0.07, color, size: 2 + index % 2 });
  }
}
function clearParticles() { for (const particle of particles) particle.alive = false; }
function updateFX(dt) {
  for (const particle of particles) if (particle.alive) { particle.life -= dt; if (particle.life <= 0) { particle.alive = false; continue; } particle.x += particle.vx * dt; particle.y += particle.vy * dt; particle.vy += 280 * dt; particle.vx *= 0.985; }
  for (const point of trail) point.life -= dt; trail = trail.filter(point => point.life > 0); shake = Math.max(0, shake - 22 * dt);
  if (toastFrames > 0 && --toastFrames === 0) $('toast').classList.remove('show');
}
function handleEvents(events) {
  for (const event of events) {
    sessionEventCounts[event.type] = (sessionEventCounts[event.type] || 0) + 1; const ball = world.ball;
    if (event.type === 'tilt') audio.play('tilt');
    if (event.type === 'wall') { shake = Math.max(shake, 1.2); if (visualFrame - lastWallSound > 5) { audio.play('wall'); lastWallSound = visualFrame; } }
    if (event.type === 'mover') { audio.play('mover'); hitstop = Math.max(hitstop, 3); shake = Math.max(shake, 4); spawnParticles(ball.x, ball.y, '#ffbd59', 9, 105); }
    if (event.type === 'portal') { audio.play('portal'); hitstop = Math.max(hitstop, 4); shake = Math.max(shake, 4); spawnParticles(event.x, event.y, '#55e6ef', 18, 145); spawnParticles(ball.x, ball.y, '#ffbd59', 18, 145); }
    if (event.type === 'gateAllow') audio.play('gate');
    if (event.type === 'gateBlock') { audio.play('wall'); shake = Math.max(shake, 2); }
    if (['hazard', 'outOfBounds', 'timeout'].includes(event.type)) { audio.play('hazard'); hitstop = Math.max(hitstop, 5); shake = Math.max(shake, 7); spawnParticles(event.x ?? ball.x, event.y ?? ball.y, '#ff6f78', 22, 155); }
    if (event.type === 'fail') {
      audio.play('fail'); if (!progressReported) reportProgress(); report('gameOver', { score: dailyScore(), progress: progressValue(), time: Number((world.frame / 60).toFixed(2)), tilts: world.tiltCount, reason: event.reason }); showResult(false);
    }
    if (event.type === 'complete') {
      audio.play('goal'); hitstop = Math.max(hitstop, 4); shake = Math.max(shake, 5); spawnParticles(ball.x, ball.y, '#ffbd59', 34, 180);
      if (activeDaily) markDailyComplete(activeDaily, dailyScore(), world.frame, world.tiltCount);
      else { setBest(currentLevel.id, dailyScore(), world.frame, world.tiltCount); if (currentOfficial >= 0) { completed[currentLevel.id] = true; try { localStorage.setItem(COMPLETE_KEY, JSON.stringify(completed)); } catch { /* Optional. */ } } }
      if (!progressReported) reportProgress(); report('complete', { score: dailyScore(), progress: 100, time: Number((world.frame / 60).toFixed(2)), tilts: world.tiltCount, par: targetPar(), ...(activeDaily ? { daily: { date: activeDaily.date, seed: activeDaily.seed, streak: calculateStreak(dailyProgress.dates, activeDaily.date) } } : {}) }); showResult(true);
    }
  }
}
const KEY_DIRECTIONS = { ArrowLeft: 'left', KeyA: 'left', a: 'left', left: 'left', ArrowRight: 'right', KeyD: 'right', d: 'right', right: 'right', ArrowUp: 'up', KeyW: 'up', w: 'up', up: 'up', ArrowDown: 'down', KeyS: 'down', s: 'down', down: 'down' };
function directionFromAxes() {
  const dx = (keys.has('right') ? 1 : 0) - (keys.has('left') ? 1 : 0), dy = (keys.has('down') ? 1 : 0) - (keys.has('up') ? 1 : 0);
  return ({ '0,0': 0, '1,0': 1, '1,1': 2, '0,1': 3, '-1,1': 4, '-1,0': 5, '-1,-1': 6, '0,-1': 7, '1,-1': 8 })[`${dx},${dy}`];
}
function currentDirection() {
  if (neutralFrames > 0) return 0;
  if (virtualPulses.length) return virtualPulses[virtualPulses.length - 1].direction;
  if (touchPointers.size) return [...touchPointers.values()].at(-1).direction;
  return directionFromAxes();
}
function neutral() { keys.clear(); virtualPulses.length = 0; touchPointers.clear(); document.querySelectorAll('.touch-key.active').forEach(element => element.classList.remove('active')); neutralFrames = 2; return true; }
function tilt(direction, frames = 12) {
  if (!Number.isInteger(direction) || direction < 0 || direction > 8) return false;
  if (direction === 0) return neutral(); virtualPulses.push({ direction, frames: Math.max(1, Math.min(600, frames | 0)) }); neutralFrames = 0; return true;
}
function press(...codes) {
  let accepted = false;
  for (const code of codes.flat()) {
    const axis = KEY_DIRECTIONS[code];
    if (axis) { const vectors = { left: 5, right: 1, up: 7, down: 3 }; tilt(vectors[axis], 10); accepted = true; }
    else if (code === 'Space' || code === ' ' || code === 'KeyX' || code === 'neutral') { neutral(); accepted = true; }
    else if (code === 'KeyP' || code === 'p') { togglePause(); accepted = true; }
    else if (code === 'KeyR' || code === 'r') { restart(); accepted = true; }
    else if (code === 'KeyM' || code === 'm') { updateMuteButton(audio.toggleMute()); accepted = true; }
  }
  return accepted;
}
function update(dt) {
  visualFrame++;
  if (mode === 'play' && world && !paused) {
    if (hitstop > 0) { hitstop--; updateFX(dt); updateHUD(); return; }
    let direction = currentDirection();
    if (replayFrames) { direction = replayCursor < replayFrames.length ? replayFrames[replayCursor++] : 0; }
    const events = world.step(direction); handleEvents(events);
    if (world.status === 'playing' && world.frame % 30 === 0) reportProgress();
    if (world.status === 'playing' && world.frame % 2 === 0) trail.push({ x: world.ball.x, y: world.ball.y, life: 0.34 });
    for (let index = virtualPulses.length - 1; index >= 0; index--) if (--virtualPulses[index].frames <= 0) virtualPulses.splice(index, 1);
    if (neutralFrames > 0) neutralFrames--;
    updateFX(dt); audio.update(dt); updateHUD();
  } else updateFX(dt);
}
function updateHUD() {
  if (!world) { text('hud-state', mode === 'editor' ? '编辑中' : '待机'); return; }
  text('hud-level', currentLevel.name); text('hud-time', `${(world.frame / 60).toFixed(2)} / ${currentLevel.physics.timeLimit}s`); text('hud-par', `${targetPar()}s`); text('hud-tilts', world.tiltCount); text('hud-score', dailyScore());
  text('hud-tilt', TILT_NAMES[world.lastTilt]); $('speed-fill').style.width = `${Math.min(100, Math.hypot(world.ball.vx, world.ball.vy) / MAX_SPEED * 100)}%`;
  text('hud-state', paused ? '已暂停' : world.status === 'complete' ? '已完成' : world.status === 'failed' ? '已失败' : replayFrames ? '参考回放' : world.portalCooldown > 0 ? `滚动中 · 门冷却 ${world.portalCooldown}` : '滚动中');
}
function togglePause(force) {
  if (mode !== 'play' || !world || world.status === 'complete' || world.status === 'failed') return false;
  paused = force === undefined ? !paused : !!force; clearInputs(); updateHUD(); $('pause-btn').textContent = paused ? '▶' : 'Ⅱ'; $('pause-btn').setAttribute('aria-label', paused ? '继续' : '暂停'); return paused;
}
function updateMuteButton(muted = audio.muted) { $('mute-btn').textContent = muted ? '×' : '♪'; $('mute-btn').title = muted ? '取消静音（M）' : '静音（M）'; $('mute-btn').setAttribute('aria-label', muted ? '取消静音' : '静音'); }

// Pre-rendered slate grid and terrain; dynamic mechanisms remain separate and deterministic.
const background = document.createElement('canvas'); background.width = WIDTH + 16; background.height = HEIGHT + 16; const bg = background.getContext('2d');
bg.fillStyle = '#07111b'; bg.fillRect(0, 0, WIDTH + 16, HEIGHT + 16); bg.strokeStyle = 'rgba(85,230,239,.055)'; bg.lineWidth = 1;
for (let x = 0; x <= WIDTH; x += TILE) { bg.beginPath(); bg.moveTo(x + 8.5, 8); bg.lineTo(x + 8.5, HEIGHT + 8); bg.stroke(); }
for (let y = 0; y <= HEIGHT; y += TILE) { bg.beginPath(); bg.moveTo(8, y + 8.5); bg.lineTo(WIDTH + 8, y + 8.5); bg.stroke(); }
const terrainCanvas = document.createElement('canvas'); terrainCanvas.width = WIDTH; terrainCanvas.height = HEIGHT; const terrainCtx = terrainCanvas.getContext('2d'); let terrainKey = '';
function rebuildTerrain(level) {
  const key = level.grid.join('|'); if (key === terrainKey) return; terrainKey = key;
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const code = level.grid[y][x], px = x * TILE, py = y * TILE;
    if (code === 'f') {
      terrainCtx.fillStyle = (x + y) % 2 ? '#182b39' : '#1a2e3d'; terrainCtx.fillRect(px, py, TILE, TILE);
      terrainCtx.strokeStyle = 'rgba(143,200,222,.08)'; terrainCtx.strokeRect(px + .5, py + .5, TILE - 1, TILE - 1);
      terrainCtx.fillStyle = 'rgba(179,222,237,.18)'; for (const [sx, sy] of [[4, 4], [27, 27]]) { terrainCtx.beginPath(); terrainCtx.arc(px + sx, py + sy, 0.75, 0, Math.PI * 2); terrainCtx.fill(); }
      terrainCtx.strokeStyle = 'rgba(93,139,160,.055)'; terrainCtx.beginPath(); terrainCtx.moveTo(px + 7, py + 25); terrainCtx.lineTo(px + 25, py + 7); terrainCtx.stroke();
    } else if (code === 'w') {
      terrainCtx.fillStyle = '#0b151e'; terrainCtx.fillRect(px, py + 4, TILE, TILE); terrainCtx.fillStyle = '#344b5c'; terrainCtx.fillRect(px, py, TILE, TILE - 4);
      terrainCtx.fillStyle = '#496577'; terrainCtx.fillRect(px + 2, py + 2, TILE - 4, 5); terrainCtx.strokeStyle = '#638393'; terrainCtx.strokeRect(px + 1.5, py + 1.5, TILE - 3, TILE - 7);
      terrainCtx.strokeStyle = 'rgba(7,18,27,.5)'; terrainCtx.beginPath(); terrainCtx.moveTo(px, py + 17); terrainCtx.lineTo(px + TILE, py + 17); terrainCtx.moveTo(px + 16, py); terrainCtx.lineTo(px + 16, py + 28); terrainCtx.stroke();
      terrainCtx.fillStyle = '#a3bcc7'; for (const [sx, sy] of [[5, 5], [27, 5], [5, 24], [27, 24]]) { terrainCtx.beginPath(); terrainCtx.arc(px + sx, py + sy, 1.1, 0, Math.PI * 2); terrainCtx.fill(); }
    } else if (code === 'h') {
      terrainCtx.fillStyle = '#492e25'; terrainCtx.fillRect(px, py, TILE, TILE); terrainCtx.fillStyle = '#2b2020';
      for (let i = 0; i < 4; i++) { terrainCtx.beginPath(); terrainCtx.moveTo(px + i * 8, py + 28); terrainCtx.lineTo(px + i * 8 + 6, py + 4); terrainCtx.lineTo(px + i * 8 + 10, py + 28); terrainCtx.closePath(); terrainCtx.fill(); }
      terrainCtx.strokeStyle = '#ff9c5a'; terrainCtx.lineWidth = 1.2; terrainCtx.beginPath(); terrainCtx.moveTo(px + 2, py + 27); terrainCtx.lineTo(px + 28, py + 5); terrainCtx.stroke();
    } else {
      terrainCtx.fillStyle = '#050b12'; terrainCtx.fillRect(px, py, TILE, TILE); terrainCtx.strokeStyle = 'rgba(52,112,143,.17)'; terrainCtx.beginPath(); terrainCtx.moveTo(px + 5, py + 5); terrainCtx.lineTo(px + 27, py + 27); terrainCtx.moveTo(px + 27, py + 5); terrainCtx.lineTo(px + 5, py + 27); terrainCtx.stroke();
    }
  }
}
function drawArrow(x, y, direction, color, scale = 1) {
  const vector = tiltVector(direction); ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(vector.y, vector.x)); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 2 * scale;
  ctx.beginPath(); ctx.moveTo(-10 * scale, 0); ctx.lineTo(10 * scale, 0); ctx.stroke(); ctx.beginPath(); ctx.moveTo(12 * scale, 0); ctx.lineTo(4 * scale, -5 * scale); ctx.lineTo(4 * scale, 5 * scale); ctx.closePath(); ctx.fill(); ctx.restore();
}
function drawGate(gate) {
  ctx.save(); ctx.fillStyle = '#142c3b'; ctx.fillRect(gate.x, gate.y, gate.w, gate.h); ctx.strokeStyle = '#55e6ef'; ctx.lineWidth = 2; ctx.setLineDash([5, 3]); ctx.strokeRect(gate.x + 1, gate.y + 1, gate.w - 2, gate.h - 2); ctx.setLineDash([]);
  const direction = [1, 3, 5, 7][gate.dir]; if (gate.w < gate.h) for (let y = gate.y + 16; y < gate.y + gate.h; y += 24) drawArrow(gate.x + gate.w / 2, y, direction, '#ffbd59', .65); else for (let x = gate.x + 16; x < gate.x + gate.w; x += 24) drawArrow(x, gate.y + gate.h / 2, direction, '#ffbd59', .65); ctx.restore();
}
function drawPortal(portal, index) {
  const color = index % 2 ? '#ffbd59' : '#55e6ef'; ctx.save(); ctx.translate(portal.x, portal.y); ctx.shadowColor = color; ctx.shadowBlur = 9;
  ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, PORTAL_RADIUS, 0, Math.PI * 2); ctx.stroke(); ctx.shadowBlur = 0; ctx.globalAlpha = .55; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, 0, 10 + Math.sin(visualFrame * .07 + index) * 2, 0, Math.PI * 2); ctx.stroke();
  ctx.globalAlpha = 1; ctx.fillStyle = '#07131d'; ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = color; ctx.font = '8px ui-monospace,monospace'; ctx.textAlign = 'center'; ctx.fillText(portal.id.toUpperCase(), 0, 3); ctx.restore();
}
function drawMover(mover, time) {
  const pose = moverPose(mover, time), rect = pose.rect; ctx.save(); ctx.fillStyle = '#101b24'; ctx.fillRect(rect.x + 3, rect.y + 5, rect.w, rect.h);
  const gradient = ctx.createLinearGradient(rect.x, rect.y, rect.x + rect.w, rect.y + rect.h); gradient.addColorStop(0, '#7d6842'); gradient.addColorStop(.45, '#c39951'); gradient.addColorStop(1, '#625338'); ctx.fillStyle = gradient; ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  ctx.strokeStyle = '#ffcf79'; ctx.lineWidth = 1.5; ctx.strokeRect(rect.x + 1, rect.y + 1, rect.w - 2, rect.h - 2); ctx.fillStyle = '#2b3540';
  for (let y = rect.y + 7; y < rect.y + rect.h - 4; y += 12) ctx.fillRect(rect.x + 4, y, rect.w - 8, 2);
  ctx.fillStyle = '#fff0ba'; for (const [x, y] of [[rect.x + 5, rect.y + 5], [rect.x + rect.w - 5, rect.y + 5], [rect.x + 5, rect.y + rect.h - 5], [rect.x + rect.w - 5, rect.y + rect.h - 5]]) { ctx.beginPath(); ctx.arc(x, y, 1.3, 0, Math.PI * 2); ctx.fill(); } ctx.restore();
}
function drawStartGoal(level) {
  const start = level.items.find(item => item.type === 'start'), goal = level.items.find(item => item.type === 'goal');
  ctx.save(); ctx.strokeStyle = '#9deff4'; ctx.lineWidth = 2; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(start.x, start.y, 18, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = '#9deff4'; ctx.font = '8px ui-monospace,monospace'; ctx.textAlign = 'center'; ctx.fillText('START', start.x, start.y + 30);
  ctx.shadowColor = '#ffbd59'; ctx.shadowBlur = 10; ctx.fillStyle = '#081018'; ctx.beginPath(); ctx.arc(goal.x, goal.y, GOAL_RADIUS, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0; ctx.strokeStyle = '#ffbd59'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(goal.x, goal.y, GOAL_RADIUS + 3, 0, Math.PI * 2); ctx.stroke(); ctx.strokeStyle = '#fff0b0'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(goal.x, goal.y, 6, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = '#ffbd59'; ctx.fillText('GOAL', goal.x, goal.y + 31); ctx.restore();
}
function drawBall(ball) {
  ctx.save(); ctx.translate(ball.x, ball.y); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(3, 5, BALL_RADIUS + 2, BALL_RADIUS - 1, 0, 0, Math.PI * 2); ctx.fill();
  const gradient = ctx.createRadialGradient(-3, -4, 1, 0, 0, BALL_RADIUS + 1); gradient.addColorStop(0, '#ffffff'); gradient.addColorStop(.55, '#dbeaf1'); gradient.addColorStop(1, '#718c9d'); ctx.fillStyle = gradient; ctx.beginPath(); ctx.arc(0, 0, BALL_RADIUS, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#f3fbff'; ctx.lineWidth = .8; ctx.stroke();
  ctx.fillStyle = '#66808f'; for (const [x, y] of [[-2, -1], [2, 1], [0, 4]]) { ctx.beginPath(); ctx.arc(x, y, .75, 0, Math.PI * 2); ctx.fill(); } ctx.restore();
}
function render() {
  const level = mode === 'editor' ? editor.level : currentLevel; if (!level) return; rebuildTerrain(level); ctx.save();
  const sx = shake ? Math.sin(visualFrame * 2.17) * Math.min(7, shake) : 0, sy = shake ? Math.cos(visualFrame * 1.71) * Math.min(5, shake * .6) : 0; ctx.translate(sx, sy); ctx.drawImage(background, -8, -8); ctx.drawImage(terrainCanvas, 0, 0);
  const time = mode === 'play' && world ? world.frame * DT : 0;
  for (const item of level.items) if (item.type === 'mover') {
    ctx.save(); ctx.strokeStyle = 'rgba(255,189,89,.45)'; ctx.lineWidth = 2; ctx.setLineDash([5, 6]); ctx.beginPath(); ctx.moveTo(item.ax, item.ay); ctx.lineTo(item.bx, item.by); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = '#ffbd59'; ctx.beginPath(); ctx.arc(item.ax, item.ay, 3, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(item.bx, item.by, 4, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  drawStartGoal(level); let portalIndex = 0; for (const item of level.items) { if (item.type === 'portal') drawPortal(item, portalIndex++); else if (item.type === 'gate') drawGate(item); else if (item.type === 'mover') drawMover(item, time); }
  if (activeDaily && mode === 'play') { ctx.fillStyle = activeDaily.modifier.theme === 'amber' ? 'rgba(255,189,89,.035)' : activeDaily.modifier.theme === 'ice' ? 'rgba(169,200,255,.035)' : 'rgba(85,230,239,.025)'; ctx.fillRect(0, 0, WIDTH, HEIGHT); }
  if (mode === 'editor') {
    ctx.strokeStyle = 'rgba(180,224,239,.12)'; ctx.lineWidth = 1; for (let x = 0; x <= COLS; x++) { ctx.beginPath(); ctx.moveTo(x * TILE + .5, 0); ctx.lineTo(x * TILE + .5, HEIGHT); ctx.stroke(); } for (let y = 0; y <= ROWS; y++) { ctx.beginPath(); ctx.moveTo(0, y * TILE + .5); ctx.lineTo(WIDTH, y * TILE + .5); ctx.stroke(); }
  }
  if (mode === 'play' && world) {
    for (const point of trail) { ctx.globalAlpha = clamp(point.life / .34, 0, 1) * .32; ctx.fillStyle = '#dff8ff'; ctx.beginPath(); ctx.arc(point.x, point.y, 3, 0, Math.PI * 2); ctx.fill(); } ctx.globalAlpha = 1;
    if (world.lastTilt && world.status === 'playing') drawArrow(world.ball.x, world.ball.y - 24, world.lastTilt, '#55e6ef', .7); drawBall(world.ball);
  } else { const start = level.items.find(item => item.type === 'start'); if (start) drawBall({ x: start.x, y: start.y }); }
  for (const particle of particles) if (particle.alive) { ctx.globalAlpha = clamp(particle.life / particle.max, 0, 1); ctx.fillStyle = particle.color; ctx.fillRect(particle.x, particle.y, particle.size, particle.size); } ctx.globalAlpha = 1;
  if (mode === 'editor') {
    const selected = editor.selectedItem(); if (selected) {
      ctx.strokeStyle = '#ffbd59'; ctx.lineWidth = 2; ctx.setLineDash([5, 3]);
      if (selected.type === 'gate') ctx.strokeRect(selected.x - 3, selected.y - 3, selected.w + 6, selected.h + 6);
      else if (selected.type === 'mover') { ctx.strokeRect(selected.ax - selected.w / 2 - 4, selected.ay - selected.h / 2 - 4, selected.w + 8, selected.h + 8); ctx.beginPath(); ctx.arc(selected.bx, selected.by, 10, 0, Math.PI * 2); ctx.stroke(); }
      else { ctx.beginPath(); ctx.arc(selected.x, selected.y, 25, 0, Math.PI * 2); ctx.stroke(); } ctx.setLineDash([]);
    }
    if (editor.hover) { ctx.strokeStyle = 'rgba(85,230,239,.85)'; ctx.lineWidth = 1; ctx.strokeRect(editor.hover.x * TILE + .5, editor.hover.y * TILE + .5, TILE - 1, TILE - 1); }
  }
  ctx.restore();
  if (paused && mode === 'play') { ctx.fillStyle = 'rgba(4,12,19,.75)'; ctx.fillRect(0, 0, WIDTH, HEIGHT); ctx.textAlign = 'center'; ctx.fillStyle = '#edf8ff'; ctx.font = 'bold 28px "Microsoft YaHei",sans-serif'; ctx.fillText('重力场已暂停', WIDTH / 2, HEIGHT / 2 - 8); ctx.fillStyle = '#8da8b9'; ctx.font = '13px "Microsoft YaHei",sans-serif'; ctx.fillText('按 P 或点击右上角继续', WIDTH / 2, HEIGHT / 2 + 24); ctx.textAlign = 'left'; }
}
function frame(now) {
  requestAnimationFrame(frame); const delta = Math.min(.1, Math.max(0, (now - lastTime) / 1000)); lastTime = now;
  if (noAuto || document.hidden) { accumulator = 0; return; } accumulator += delta; let steps = 0;
  while (accumulator >= DT && steps < 6) { update(DT); accumulator -= DT; steps++; } if (steps === 6) accumulator = 0; render();
}
document.addEventListener('visibilitychange', () => { accumulator = 0; lastTime = performance.now(); clearInputs(); });

function saveSlot(index, level = editor.level, name = level?.name) {
  if (![0, 1, 2].includes(index)) throw new Error('存档槽编号须为 0、1、2');
  const checked = validateLevel(level, { allowRef: false }), slots = readSlots(); slots[index] = { name: String(name || checked.name).slice(0, 24), updated: new Date().toISOString(), level: cloneLevel(checked) };
  if (!writeSlots(slots)) throw new Error('浏览器拒绝了本地存储写入'); audio.play('save'); return slots[index];
}
function renameSlot(index, name) {
  const clean = String(name || '').replace(/[\u0000-\u001f\u007f]/g, '').slice(0, 24); if (!clean) throw new Error('存档名称不能为空');
  const slots = readSlots(); if (!slots[index]) throw new Error('这个存档槽还是空的'); slots[index].name = clean; slots[index].level.name = clean; if (!writeSlots(slots)) throw new Error('无法写入存档槽'); return slots[index];
}
function deleteSlot(index) { const slots = readSlots(); if (!slots[index]) return false; slots[index] = null; if (!writeSlots(slots)) throw new Error('无法写入存档槽'); return true; }
function openSlots() {
  const slots = readSlots(); showModal('本地存档槽', `<p class="modal-note">三个独立槽位，仅存于当前浏览器。统一键名前缀 <b>tmw</b>；保存前严格检查边界、引用和数量上限。</p><div class="slot-list">${slots.map((slot, index) => slot ? `<div class="slot"><div><h3>${index + 1}. ${escapeHTML(slot.name)}</h3><p>${escapeHTML(slot.updated || '')} · Par ${slot.level.par}s · ${slot.level.items.length} 个构件</p></div><div class="slot-buttons"><button class="small primary" data-slot="load" data-index="${index}">载入</button><button class="small" data-slot="save" data-index="${index}">覆盖</button><button class="small" data-slot="rename" data-index="${index}">重命名</button><button class="small danger" data-slot="delete" data-index="${index}">删除</button></div></div>` : `<div class="slot empty"><span>${index + 1}. 空槽位</span><button class="small primary" data-slot="save" data-index="${index}">保存当前迷宫</button></div>`).join('')}</div>`);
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
  const slot = readSlots()[index]; if (!slot) return openSlots(); showModal(`重命名槽位 ${index + 1}`, `<div class="field"><label for="slot-rename">迷宫名称（最多 24 字）</label><input class="inline-input" id="slot-rename" maxlength="24" value="${escapeHTML(slot.name)}"></div><div class="modal-actions"><button class="primary" id="slot-rename-ok">确认重命名</button></div>`);
  $('slot-rename-ok').addEventListener('click', () => { try { renameSlot(index, $('slot-rename').value); toast('存档已重命名'); openSlots(); } catch (error) { toast(error.message, true); } });
}
function exportBlueprint() {
  try {
    const level = validateLevel(editor.level, { allowRef: false }), code = encodeLevel(level); showModal('导出 / 分享迷宫', `<p class="modal-note">严格格式：<b>LGW1-tiltmaze-载荷-4位校验</b>。包含地形、配对、方向、平台路径与全局物理；不包含存档或最佳分。</p><textarea class="code-area" id="export-code" readonly>${code}</textarea><div class="modal-actions"><button class="primary" id="copy-code">复制分享码</button></div>`);
    $('copy-code').addEventListener('click', async () => { const area = $('export-code'); area.select(); try { if (navigator.clipboard) await navigator.clipboard.writeText(code); else document.execCommand('copy'); toast('分享码已复制'); } catch { toast('复制被浏览器拦截，请手动复制文本', true); } });
  } catch (error) { toast(error.message, true); }
}
function importBlueprint() {
  showModal('导入迷宫', `<p class="modal-note">粘贴完整分享码。命名空间、载荷、校验和、UTF-8 与规范 JSON 都会严格检查。</p><textarea class="code-area" id="import-code" placeholder="LGW1-tiltmaze-..."></textarea><div class="validation-box hidden" id="import-error"></div><div class="modal-actions"><button class="primary" id="import-confirm">解码并载入工坊</button></div>`);
  $('import-confirm').addEventListener('click', () => { try { const level = decodeLevel($('import-code').value); closeModal(); enterEditor(level); toast(`已导入“${level.name}”`); } catch (error) { const element = $('import-error'); element.textContent = error.message; element.classList.remove('hidden'); element.classList.add('bad'); } });
}

function bindClick(id, fn) { $(id).addEventListener('click', event => { if (event.isTrusted) audio.unlock(); audio.play('click'); fn(event); }); }
bindClick('brand-home', showTitle); bindClick('nav-title', showTitle); bindClick('nav-levels', openLevels); bindClick('open-levels', openLevels); bindClick('close-levels', showTitle);
bindClick('quick-start', () => loadLevel(OFFICIAL_LEVELS[0], { officialIndex: 0 })); bindClick('daily-start', () => startDaily()); bindClick('platform-share', () => { if (typeof window.dp_share === 'function') window.dp_share(getBest()); else toast('当前浏览器不支持平台分享', true); });
bindClick('open-editor', () => enterEditor(createEmptyLevel())); bindClick('nav-editor', () => enterEditor(mode === 'play' ? currentLevel : editor.level || createEmptyLevel()));
bindClick('pause-btn', () => togglePause()); bindClick('mute-btn', () => updateMuteButton(audio.toggleMute())); bindClick('test-btn', testBlueprint); bindClick('side-test-btn', testBlueprint);
bindClick('restart-btn', restart); bindClick('result-restart', restart); bindClick('replay-btn', startReplay); bindClick('back-editor-btn', () => enterEditor()); bindClick('result-editor', () => enterEditor()); bindClick('result-title-btn', showTitle); bindClick('neutral-btn', neutral);
bindClick('result-next', () => { if (!activeDaily && currentOfficial >= 0 && currentOfficial < 19) loadLevel(OFFICIAL_LEVELS[currentOfficial + 1], { officialIndex: currentOfficial + 1 }); });
bindClick('undo-btn', () => editor.undo()); bindClick('redo-btn', () => editor.redo());
bindClick('validate-btn', () => { $('validation-text').textContent = '正在用生产物理搜索九方向宏输入…'; const result = editor.validate({ maxNodes: 2200 }); lastValidationPath = result.ok ? result.path : null; validationMessage(result); toast(result.message, !result.ok); });
bindClick('save-btn', openSlots); bindClick('export-btn', exportBlueprint); bindClick('import-btn', importBlueprint); bindClick('new-btn', () => { lastValidationPath = null; enterEditor(createEmptyLevel()); toast('已创建空白迷宫，起点与终点已就位'); });
bindClick('modal-close', closeModal); $('modal-backdrop').addEventListener('pointerdown', event => { if (event.target === $('modal-backdrop')) closeModal(); });
$('tools').querySelectorAll('[data-tool]').forEach(button => button.addEventListener('click', event => { if (event.isTrusted) audio.unlock(); audio.play('click'); editor.setTool(button.dataset.tool); $('tools').querySelectorAll('[data-tool]').forEach(element => element.classList.toggle('active', element === button)); }));
$('par-input').addEventListener('input', () => text('par-value', `${$('par-input').value}s`)); $('par-input').addEventListener('change', () => { editor.setRules({ par: $('par-input').value }); syncInspector(); });
for (const key of ['tilt', 'friction', 'timeLimit']) {
  const id = key === 'timeLimit' ? 'time-limit' : key;
  $(`${id}-input`).addEventListener('input', () => text(`${id}-value`, key === 'friction' ? Number($(`${id}-input`).value).toFixed(2) : `${$(`${id}-input`).value}${key === 'timeLimit' ? 's' : ''}`));
  $(`${id}-input`).addEventListener('change', () => { editor.setPhysics({ [key]: $(`${id}-input`).value }); syncInspector(); });
}
$('level-name').addEventListener('change', () => editor.rename($('level-name').value)); $('level-hint').addEventListener('change', () => editor.setHint($('level-hint').value));
$('gate-dir').addEventListener('change', () => editor.updateSelected({ dir: $('gate-dir').value })); $('portal-pair').addEventListener('change', () => editor.updateSelected({ pair: $('portal-pair').value }));
for (const key of ['w', 'h']) $(`item-${key}`).addEventListener('change', () => editor.updateSelected({ [key]: $(`item-${key}`).value }));
for (const key of ['bx', 'by']) $(`mover-${key}`).addEventListener('change', () => editor.updateSelected({ [key]: $(`mover-${key}`).value }));
for (const key of ['speed', 'phase']) { $(`mover-${key}`).addEventListener('input', () => text(`mover-${key}-value`, key === 'phase' ? Number($(`mover-${key}`).value).toFixed(2) : $(`mover-${key}`).value)); $(`mover-${key}`).addEventListener('change', () => editor.updateSelected({ [key]: $(`mover-${key}`).value })); }

window.addEventListener('keydown', event => {
  const axis = KEY_DIRECTIONS[event.code]; if (axis && mode === 'play') { event.preventDefault(); keys.add(axis); neutralFrames = 0; }
  if (event.code === 'Space' && mode === 'play') { event.preventDefault(); if (!event.repeat) neutral(); }
  if (!event.repeat) {
    if (event.code === 'KeyP') togglePause(); if (event.code === 'KeyM') updateMuteButton(audio.toggleMute()); if (event.code === 'KeyR' && mode === 'play') restart();
    if (event.code === 'Escape') { if (!$('modal-backdrop').classList.contains('hidden')) closeModal(); else if (mode === 'play' && testing) enterEditor(); else if (mode !== 'title') showTitle(); }
    if (mode === 'editor' && (event.ctrlKey || event.metaKey) && event.code === 'KeyZ') { event.preventDefault(); if (event.shiftKey) editor.redo(); else editor.undo(); }
    if (mode === 'editor' && (event.ctrlKey || event.metaKey) && event.code === 'KeyY') { event.preventDefault(); editor.redo(); }
  }
  if (event.isTrusted) audio.unlock();
});
window.addEventListener('keyup', event => { const axis = KEY_DIRECTIONS[event.code]; if (axis) keys.delete(axis); }); window.addEventListener('blur', clearInputs);
for (const button of document.querySelectorAll('.touch-key')) {
  button.addEventListener('pointerdown', event => {
    event.preventDefault(); if (event.isTrusted) audio.unlock(); const direction = Number(button.dataset.dir);
    if (direction === 0) { neutral(); return; }
    touchPointers.set(event.pointerId, { direction, button }); button.classList.add('active'); neutralFrames = 0; try { button.setPointerCapture(event.pointerId); } catch { /* Optional. */ }
  });
  const release = event => { const held = touchPointers.get(event.pointerId); if (!held) return; touchPointers.delete(event.pointerId); held.button.classList.remove('active'); };
  button.addEventListener('pointerup', release); button.addEventListener('pointercancel', release); button.addEventListener('lostpointercapture', release);
}

const G = {
  err: window.__BOOTERR,
  step: (n = 60, dt = DT) => { for (let index = 0; index < n; index++) { update(DT); render(); } },
  upd: (n = 30, dt = DT) => { for (let index = 0; index < n; index++) update(DT); },
  press, tilt, neutral,
  setNoAuto: value => { noAuto = !!value; accumulator = 0; lastTime = performance.now(); audio.setNoAuto(noAuto); document.body.classList.toggle('no-auto', noAuto); if (noAuto) clearInputs(); },
  setReportTarget: fn => { reportTarget = typeof fn === 'function' ? fn : null; }, report, reports,
  state: () => ({
    mode, paused, noAuto, testing, currentOfficial, level: cloneLevel(currentLevel), status: world?.status || 'none', failureReason: world?.failureReason || '',
    ball: world ? { ...world.ball } : null, acceleration: world ? { ...world.acceleration } : { x: 0, y: 0 }, frame: world?.frame || 0, time: (world?.frame || 0) / 60,
    tilts: world?.tiltCount || 0, par: targetPar(), score: dailyScore(), baseScore: baseScore(), portalCooldown: world?.portalCooldown || 0,
    lastTilt: world?.lastTilt || 0, movers: world?.moverStates() || [], replaying: !!replayFrames, replayCursor, eventCounts: { ...sessionEventCounts },
    hitstop, shake, audio: audio.state(), best: activeDaily ? (dailyBestMap[activeDaily.date]?.score || 0) : getBest(), daily: copy(activeDaily), dailyStreak: calculateStreak(dailyProgress.dates, utcToday())
  }),
  load: (levelOrIndex = 0, options = {}) => loadLevel(typeof levelOrIndex === 'number' ? OFFICIAL_LEVELS[levelOrIndex] : levelOrIndex, { ...options, officialIndex: typeof levelOrIndex === 'number' ? levelOrIndex : (options.officialIndex ?? -1) }),
  restart, test: testBlueprint, startReplay, showTitle, openLevels, openEditor: enterEditor, togglePause,
  replay: (level, path) => replayPath(level, path), findPath, samplePath, editor, share: { encode: encodeLevel, decode: decodeLevel },
  daily: {
    seedFromDate, getVariant, prng: dailyPRNG, start: startDaily, today: utcToday, addUTCDate, recentDates, calculateStreak,
    state: () => ({ active: copy(activeDaily), dates: [...dailyProgress.dates], best: copy(dailyBestMap), streak: calculateStreak(dailyProgress.dates, utcToday()) }),
    calendar: (date = utcToday()) => recentDates(date, 7).map(day => ({ date: day, complete: dailyProgress.dates.includes(day) })),
    reload: () => { dailyProgress = loadDailyProgress(); dailyBestMap = loadDailyBest(); renderDailyPanel(); }
  },
  storage: {
    getBest, getBestEntry, setBest, loadBest: () => { bestMap = loadBestMap(); updateBestLabels(); return copy(bestMap); },
    reloadAll: () => {
      bestMap = loadBestMap(); completed = loadCompleted(); dailyProgress = loadDailyProgress(); dailyBestMap = loadDailyBest();
      try { audio.muted = localStorage.getItem('tmw.mute') === '1'; } catch { audio.muted = false; } updateMuteButton(); updateBestLabels(); renderDailyPanel();
    },
    readSlots, saveSlot, renameSlot, deleteSlot
  },
  audio, validateOfficial: validateOfficialLevels, clearInputs, touchBound: true,
  bridge: { share: score => window.dp_share?.(score), home: () => window.clickMore?.(), names: () => ({ clickMore: typeof window.clickMore, dp_share: typeof window.dp_share, play68_share: typeof window.play68_share }) },
  version: '1.0.0'
};
window.G = G;
updateMuteButton(); updateBestLabels(); syncInspector(); showTitle(); render(); report('ready', { game: 'tiltmaze-workshop' }); requestAnimationFrame(frame);
const params = new URLSearchParams(location.search);
try {
  if (params.get('code')) enterEditor(decodeLevel(params.get('code')));
  if (params.has('daily')) startDaily(params.get('daily'));
  if (params.get('shot') === 'editor') { enterEditor(OFFICIAL_LEVELS[19]); editor.setTool('select'); render(); }
  if (params.get('shot') === 'play') { loadLevel(OFFICIAL_LEVELS[18], { officialIndex: 18 }); G.setNoAuto(true); startReplay(); G.upd(72); render(); }
  if (params.get('autotest') === '1') queueMicrotask(() => runAutotest(G));
} catch (error) { toast(error.message, true); showTitle(); }
