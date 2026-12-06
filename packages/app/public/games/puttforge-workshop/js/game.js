// Puttforge Workshop — application, Canvas art, input, UI, storage, reports and debug hooks.
import {
  COLS, ROWS, TILE, WIDTH, HEIGHT, DT, BALL_RADIUS, CUP_RADIUS,
  GolfEngine, createEmptyLevel, cloneLevel, validateLevel, terrainAt, itemCenter,
  sampleHole, replayShots, calculateScore, relativeToPar, formatRelative
} from './physics.js';
import { OFFICIAL_LEVELS, validateOfficialLevels } from './levels.js';
import { BlueprintEditor } from './editor.js';
import { encodeLevel, decodeLevel } from './share.js';
import { ForgeAudio } from './audio.js';
import { runAutotest } from './autotest.js';
import { seedFromDate, getVariant, dailyPRNG, utcToday, addUTCDate, recentDates, calculateStreak, isValidUTCDate } from './daily.js';

const $ = id => document.getElementById(id);
const canvas = $('game'), ctx = canvas.getContext('2d');
const audio = new ForgeAudio();
const keys = new Set(), touchPointers = new Map(), virtualPulses = [], reports = [];
const particles = Array.from({ length: 180 }, () => ({ alive: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, max: 1, color: '#65fbd2', size: 2 }));
let particleCursor = 0, mode = 'title', world = null, currentLevel = cloneLevel(OFFICIAL_LEVELS[0]);
let currentOfficial = 0, testing = false, paused = false, noAuto = false, reportTarget = null;
let progressReported = false, hitstop = 0, shake = 0, visualFrame = 0, accumulator = 0;
let lastTime = performance.now(), toastFrames = 0, replayQueue = null, replayDelay = 0;
let aimAngle = 0, aimPower = 0.58, aimDrag = null, lastValidationShots = null, activeDaily = null;
let trail = [], lastWallSound = -100;
const KEY = 'pfw.best', SLOTS_KEY = 'pfw.slots', COMPLETE_KEY = 'pfw.completed';
const DAILY_KEY = 'pfw.daily', DAILY_BEST_KEY = 'pfw.dailyBest';
const TERRAIN_NAMES = { fairway: '翡翠球道', rough: '长草', sand: '琥珀沙地', ice: '冰面', water: '水域' };
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function safeParse(text, fallback) { try { return JSON.parse(text); } catch { return fallback; } }
function loadBestMap() {
  try {
    const value = safeParse(localStorage.getItem(KEY) || '{}', {}), out = {};
    if (!value || typeof value !== 'object' || Array.isArray(value)) return out;
    for (const [key, score] of Object.entries(value)) if (/^[A-Za-z0-9_-]{1,40}$/.test(key) && Number.isInteger(score) && score >= 0 && score <= 999999999) out[key] = score;
    return out;
  } catch { return {}; }
}
function loadCompleted() {
  try { const value = safeParse(localStorage.getItem(COMPLETE_KEY) || '{}', {}); return value && typeof value === 'object' && !Array.isArray(value) ? value : {}; }
  catch { return {}; }
}
function persistBest() { try { localStorage.setItem(KEY, JSON.stringify(bestMap)); } catch { /* Keep the in-memory record. */ } }
let bestMap = loadBestMap(), completed = loadCompleted();
function getBest(id = currentLevel?.id || 'custom') { return bestMap[id] || 0; }
function setBest(id, score) {
  const clean = clamp(Math.floor(Number(score) || 0), 0, 999999999);
  if (!/^[A-Za-z0-9_-]{1,40}$/.test(id)) return false;
  if (clean > (bestMap[id] || 0)) { bestMap[id] = clean; persistBest(); updateBestLabels(); return true; }
  return false;
}
function updateBestLabels() { $('title-best').textContent = String(Object.values(bestMap).reduce((best, score) => Math.max(best, score), 0)); }
function readSlots() {
  try {
    const data = safeParse(localStorage.getItem(SLOTS_KEY) || '[]', []);
    if (!Array.isArray(data)) return [null, null, null];
    return [0, 1, 2].map(index => {
      const slot = data[index];
      if (!slot || typeof slot.name !== 'string' || !slot.level) return null;
      try { return { name: slot.name.slice(0, 24), updated: String(slot.updated || ''), level: validateLevel(slot.level, { allowRef: false }) }; }
      catch { return null; }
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
      if (!isValidUTCDate(date) || !entry || typeof entry !== 'object' || !Number.isInteger(entry.score) || entry.score < 0 || !Number.isInteger(entry.strokes) || entry.strokes < 1 || !Number.isInteger(entry.frames) || entry.frames < 1) continue;
      out[date] = {
        score: entry.score, strokes: entry.strokes, frames: entry.frames,
        levelIndex: Number.isInteger(entry.levelIndex) ? entry.levelIndex : 0,
        seed: Number.isInteger(entry.seed) ? entry.seed >>> 0 : 0,
        modifierId: typeof entry.modifierId === 'string' ? entry.modifierId.slice(0, 70) : '',
        completedAt: typeof entry.completedAt === 'string' ? entry.completedAt.slice(0, 30) : ''
      };
    }
    return out;
  } catch { return {}; }
}
let dailyProgress = loadDailyProgress(), dailyBestMap = loadDailyBest();
function persistDaily() {
  try {
    localStorage.setItem(DAILY_KEY, JSON.stringify({ version: 1, dates: dailyProgress.dates }));
    localStorage.setItem(DAILY_BEST_KEY, JSON.stringify(dailyBestMap)); return true;
  } catch { return false; }
}
function copyVariant(variant) { return variant ? JSON.parse(JSON.stringify(variant)) : null; }
function targetPar() { return activeDaily?.modifier.targetPar || currentLevel?.par || 0; }
function baseScore() { return world ? calculateScore(currentLevel, world.strokes, world.penalties, world.movingFrames, targetPar()) : 0; }
function dailyScore() { return Math.round(baseScore() * (activeDaily?.modifier.scoreMultiplier || 1)); }
function markDailyComplete(variant, score, strokes, frames) {
  // Only the real complete event for the selected official hole may reach this write path.
  if (!variant || world?.status !== 'complete' || currentOfficial !== variant.levelIndex || currentLevel.id !== variant.levelId) return false;
  if (!dailyProgress.dates.includes(variant.date)) dailyProgress.dates = [...dailyProgress.dates, variant.date].sort();
  const previous = dailyBestMap[variant.date];
  dailyBestMap[variant.date] = {
    score: Math.max(previous?.score || 0, score), strokes: previous ? Math.min(previous.strokes, strokes) : strokes,
    frames: previous ? Math.min(previous.frames, frames) : frames,
    levelIndex: variant.levelIndex, seed: variant.seed, modifierId: variant.modifier.id, completedAt: new Date().toISOString()
  };
  persistDaily(); renderDailyPanel(); return true;
}
function renderDailyPanel() {
  const today = utcToday(), variant = getVariant(today);
  text('daily-date', `${today} · UTC`); text('daily-seed', `SEED ${variant.seedHex}`);
  text('daily-level', `${String(variant.levelNumber).padStart(2, '0')} · ${variant.levelName}`);
  text('daily-modifier', variant.modifier.label);
  text('daily-par', `目标 Par ${variant.modifier.targetPar} · 物理与参考路线不变`);
  text('daily-streak', calculateStreak(dailyProgress.dates, today)); text('daily-total', dailyProgress.dates.length);
  const todayBest = dailyBestMap[today]; text('daily-best', todayBest ? `${todayBest.score} 分 / ${todayBest.strokes} 杆` : '—');
  $('daily-start').textContent = dailyProgress.dates.includes(today) ? '重温今日挑战' : '开始今日挑战';
  const calendar = $('daily-calendar'); calendar.textContent = '';
  const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
  for (const date of recentDates(today, 7)) {
    const cell = document.createElement('div'), done = dailyProgress.dates.includes(date);
    cell.className = `daily-day${done ? ' done' : ''}${date === today ? ' today' : ''}`; cell.dataset.date = date;
    cell.setAttribute('aria-label', `${date}${done ? ' 已完成' : ' 未完成'}`);
    const weekday = new Date(`${date}T00:00:00.000Z`).getUTCDay();
    cell.innerHTML = `<span>周${weekdays[weekday]}</span><b>${date.slice(8)}</b><small>${done ? '✓' : '·'}</small>`;
    calendar.appendChild(cell);
  }
}
function updateDailySession() {
  const panel = $('daily-session'); panel.classList.toggle('hidden', !activeDaily);
  if (!activeDaily) { panel.textContent = ''; return; }
  panel.textContent = `每日挑战 · ${activeDaily.date} UTC · SEED ${activeDaily.seedHex} · 第 ${activeDaily.levelNumber} 洞「${activeDaily.levelName}」 · ${activeDaily.modifier.label} · 目标 Par ${activeDaily.modifier.targetPar}`;
}
function startDaily(dateStr = utcToday()) {
  const variant = getVariant(dateStr);
  loadLevel(OFFICIAL_LEVELS[variant.levelIndex], { officialIndex: variant.levelIndex, daily: variant });
  toast(`每日挑战 ${variant.date}：${variant.modifier.label}`); return copyVariant(variant);
}

function report(kind, payload = {}) {
  const frame = { kind, ...payload };
  if (frame.score !== undefined) frame.score = Math.max(0, Math.floor(frame.score));
  reports.push(frame); if (reports.length > 300) reports.shift();
  try {
    if (reportTarget) reportTarget(frame);
    else if (window.parent !== window) window.parent.postMessage({ source: 'lightgame', type: 'lightgame:report', payload: frame }, '*');
  } catch { /* Reporting never interrupts play. */ }
}
function progressValue() {
  if (!world) return 0;
  const tee = currentLevel.items.find(item => item.type === 'tee'), cup = world.cup;
  const initial = Math.max(1, Math.hypot(tee.x - cup.x, tee.y - cup.y));
  const current = Math.hypot(world.ball.x - cup.x, world.ball.y - cup.y);
  return Math.round(clamp(1 - current / initial, 0, 1) * 100);
}
function reportProgress() {
  if (!world) return;
  report('progress', { score: dailyScore(), progress: progressValue(), strokes: world.strokes, par: targetPar() }); progressReported = true;
}
function text(id, value) { const element = $(id), next = String(value); if (element.textContent !== next) element.textContent = next; }
function toast(message, error = false) {
  const element = $('toast'); element.textContent = message; element.classList.toggle('error', !!error); element.classList.add('show'); toastFrames = 150;
}
function closeModal() { $('modal-backdrop').classList.add('hidden'); }
function showModal(title, html) { $('modal-title').textContent = title; $('modal-content').innerHTML = html; $('modal-backdrop').classList.remove('hidden'); }
function escapeHTML(value) { return String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character])); }

const editor = new BlueprintEditor(canvas, {
  onChange: (level, label) => {
    if (!['撤销', '重做'].includes(label)) lastValidationShots = null;
    syncInspector(level); updateHistoryButtons(); syncSelection();
  },
  onSelect: () => syncSelection()
});
editor.load(createEmptyLevel());
function syncInspector(level = editor.level) {
  if (!level) return;
  $('level-name').value = level.name; $('level-hint').value = level.hint;
  for (const key of ['par', 'maxStrokes', 'frictionScale', 'maxShot', 'cupSpeed']) {
    const value = key === 'par' ? level.par : key === 'maxStrokes' ? level.maxStrokes : level.physics[key];
    const id = key === 'maxStrokes' ? 'max-strokes' : key;
    $(`${id}-input`).value = value;
    $(`${id}-value`).textContent = key === 'frictionScale' ? Number(value).toFixed(2) : value;
  }
  text('hud-level', level.name);
}
function updateHistoryButtons() { $('undo-btn').disabled = !editor.undoStack.length; $('redo-btn').disabled = !editor.redoStack.length; }
function syncSelection() {
  const item = editor.selectedItem();
  $('selection-empty').classList.toggle('hidden', !!item); $('selection-controls').classList.toggle('hidden', !item);
  if (!item) return;
  $('selected-label').value = `${item.type} · (${Math.round(item.x)}, ${Math.round(item.y)})`;
  const rectangular = item.type === 'wall' || item.type === 'slope' || item.type === 'wind';
  $('size-options').classList.toggle('hidden', !rectangular);
  $('bumper-options').classList.toggle('hidden', item.type !== 'bumper');
  $('zone-options').classList.toggle('hidden', item.type !== 'slope' && item.type !== 'wind');
  if (rectangular) {
    for (const key of ['w', 'h']) { $(`item-${key}`).min = item.type === 'wall' ? 16 : 32; $(`item-${key}`).max = item.type === 'wall' ? (key === 'w' ? WIDTH : HEIGHT) : 384; $(`item-${key}`).value = item[key]; $(`item-${key}-value`).textContent = item[key]; }
  }
  if (item.type === 'bumper') { $('bumper-r').value = item.r; $('bumper-r-value').textContent = item.r; }
  if (item.type === 'slope' || item.type === 'wind') {
    $('zone-angle').value = item.angle; $('zone-angle-value').textContent = `${item.angle}°`;
    $('zone-strength').max = item.type === 'slope' ? 180 : 140; $('zone-strength').value = item.strength; $('zone-strength-value').textContent = `${item.strength} px/s²`;
  }
}
function validationMessage(result) { const element = $('validation-text'); element.textContent = result.message; element.classList.toggle('ok', result.ok); element.classList.toggle('bad', !result.ok); }

function setMode(next) {
  mode = next;
  document.body.classList.remove('title-mode', 'level-mode', 'editor-mode', 'play-mode');
  document.body.classList.add(`${next === 'levels' ? 'level' : next}-mode`);
  $('title-screen').classList.toggle('hidden', next !== 'title'); $('level-screen').classList.toggle('hidden', next !== 'levels');
  if (next !== 'play') $('result-screen').classList.add('hidden');
  $('editor-actions').classList.toggle('hidden', next !== 'editor'); $('play-actions').classList.toggle('hidden', next !== 'play');
  $('inspector-panel').classList.toggle('hidden', next === 'play'); editor.setActive(next === 'editor');
  for (const [id, active] of [['nav-title', next === 'title'], ['nav-levels', next === 'levels'], ['nav-editor', next === 'editor']]) $(id).classList.toggle('active', active);
  $('pause-btn').disabled = next !== 'play';
  text('mode-label', next === 'editor' ? 'GARDEN / EDIT' : next === 'play' ? (testing ? 'WORKSHOP / TEST' : activeDaily ? `DAILY / ${activeDaily.date}` : `HOLE / ${String(currentOfficial + 1).padStart(2, '0')}`) : next === 'levels' ? 'ARCHIVE / 24' : 'GARDEN / BLUEPRINT');
  $('back-editor-btn').classList.toggle('hidden', !testing); $('replay-btn').classList.toggle('hidden', !currentLevel.ref);
  audio.setMode(next === 'play' ? 'play' : next === 'editor' ? 'editor' : 'title'); updateHUD();
}
function clearInputs() {
  keys.clear(); virtualPulses.length = 0; touchPointers.clear(); aimDrag = null;
  document.querySelectorAll('.touch-key.active').forEach(element => element.classList.remove('active'));
}
function showTitle() {
  testing = false; paused = false; replayQueue = null; activeDaily = null; clearInputs(); closeModal();
  $('stage-wrap').removeAttribute('data-daily-theme'); updateDailySession(); setMode('title'); updateBestLabels(); renderDailyPanel();
  toastFrames = 0; $('toast').classList.remove('show'); text('hud-state', '待机');
}
function openLevels() { buildLevelGrid(); setMode('levels'); }
function enterEditor(level = null) {
  if (level) editor.load(level);
  activeDaily = null; $('stage-wrap').removeAttribute('data-daily-theme'); updateDailySession();
  currentLevel = cloneLevel(editor.level); currentOfficial = -1; testing = false; paused = false; world = null; replayQueue = null; trail = [];
  syncInspector(); setMode('editor'); $('result-screen').classList.add('hidden'); text('hud-strokes', `0/${currentLevel.maxStrokes}`); text('hud-par', currentLevel.par); text('hud-relative', 'E');
}
function loadLevel(level, options = {}) {
  const checked = validateLevel(level);
  currentLevel = cloneLevel(checked); currentOfficial = Number.isInteger(options.officialIndex) ? options.officialIndex : -1;
  activeDaily = options.daily ? getVariant(options.daily.date) : null;
  if (activeDaily && (currentOfficial !== activeDaily.levelIndex || currentLevel.id !== activeDaily.levelId)) throw new Error('每日挑战球洞与日期变体不匹配');
  testing = !!options.test; world = new GolfEngine(currentLevel); paused = false; hitstop = 0; shake = 0; replayQueue = null; replayDelay = 0; trail = [];
  $('pause-btn').textContent = 'Ⅱ'; $('pause-btn').setAttribute('aria-label', '暂停');
  const cup = world.cup; aimAngle = Math.atan2(cup.y - world.ball.y, cup.x - world.ball.x) * 180 / Math.PI; aimPower = 0.58;
  if (activeDaily) $('stage-wrap').dataset.dailyTheme = activeDaily.modifier.theme; else $('stage-wrap').removeAttribute('data-daily-theme');
  updateDailySession(); progressReported = false; clearInputs(); clearParticles(); $('result-screen').classList.add('hidden'); setMode('play'); syncInspector(currentLevel); updateHUD();
  if (!options.suppressReady) report('ready', { game: 'puttforge-workshop', level: currentLevel.id, ...(activeDaily ? { daily: { date: activeDaily.date, seed: activeDaily.seed, modifier: activeDaily.modifier.id } } : {}) });
  return world;
}
function restart() { return currentLevel ? loadLevel(currentLevel, { officialIndex: currentOfficial, test: testing, daily: activeDaily }) : null; }
function testBlueprint() {
  const valid = editor.validate({ search: false });
  if (!valid.ok) { validationMessage(valid); toast(valid.message, true); return false; }
  currentLevel = cloneLevel(editor.level);
  if (lastValidationShots) currentLevel.ref = lastValidationShots.map(shot => [...shot]);
  loadLevel(currentLevel, { test: true }); toast('测试开始：只有小球真实低速进洞才完成'); return true;
}
function startReplay() {
  if (!currentLevel.ref) { toast('当前球道还没有参考击球', true); return false; }
  const ref = currentLevel.ref.map(shot => [...shot]), level = cloneLevel(currentLevel), official = currentOfficial, test = testing, daily = activeDaily;
  loadLevel(level, { officialIndex: official, test, daily, suppressReady: true }); replayQueue = ref; replayDelay = 0; toast('正在逐杆播放生产物理参考路线'); return true;
}
function shoot(angle = aimAngle, power = aimPower) {
  if (mode !== 'play' || !world || paused || replayQueue && replayQueue.length === 0) return false;
  const accepted = world.shoot(angle, power);
  if (accepted) { aimAngle = ((angle % 360) + 360) % 360; aimPower = clamp(power, 0.01, 1); handleEvents(world.drainEvents()); updateHUD(); }
  return accepted;
}
function buildLevelGrid() {
  const grid = $('level-grid'); grid.textContent = '';
  OFFICIAL_LEVELS.forEach((level, index) => {
    const button = document.createElement('button'); button.className = 'level-item';
    const best = getBest(level.id);
    button.innerHTML = `<span class="num">${String(index + 1).padStart(2, '0')} / 24 · PAR ${level.par}</span>${completed[level.id] ? '<span class="medal">已完成</span>' : best ? '<span class="medal">★</span>' : ''}<strong>${escapeHTML(level.name)}</strong><small>${escapeHTML(level.hint)}</small>`;
    button.addEventListener('click', () => { audio.play('click'); loadLevel(level, { officialIndex: index }); }); grid.appendChild(button);
  });
}
function showResult(won) {
  const relative = relativeToPar(world.strokes, targetPar());
  $('result-symbol').textContent = won ? '⚑' : '×'; $('result-title').textContent = won ? (activeDaily ? '每日挑战完成' : '真实进洞！') : '本轮未完成';
  $('result-message').textContent = won
    ? activeDaily ? `${activeDaily.date} UTC · SEED ${activeDaily.seedHex}。${activeDaily.modifier.label}，今日已真实打卡。` : currentOfficial >= 0 ? `“${currentLevel.name}”已完成，成绩 ${formatRelative(relative)}。` : '这条自定义路线已经通过真实物理验证。'
    : `${world.failureReason || '小球尚未进洞'}。调整角度或力度，立即再试一次。`;
  $('result-strokes').textContent = world.strokes; $('result-par').textContent = targetPar(); $('result-relative').textContent = formatRelative(relative); $('result-score').textContent = dailyScore();
  $('result-next').classList.toggle('hidden', !won || !!activeDaily || currentOfficial < 0 || currentOfficial >= 23);
  $('result-editor').classList.toggle('hidden', !testing && currentOfficial >= 0);
  $('result-screen').classList.remove('hidden'); text('hud-state', won ? '已完成' : '已失败'); audio.setMode('result');
}

function spawnParticles(x, y, color, count = 10, force = 110) {
  for (let index = 0; index < count; index++) {
    const particle = particles[particleCursor++ % particles.length], angle = index / Math.max(1, count) * Math.PI * 2 + visualFrame * 0.17;
    Object.assign(particle, { alive: true, x, y, vx: Math.cos(angle) * force * (0.45 + index % 3 * 0.22), vy: Math.sin(angle) * force - 35, life: 0.35 + index % 4 * 0.07, max: 0.35 + index % 4 * 0.07, color, size: 2 + index % 2 });
  }
}
function clearParticles() { for (const particle of particles) particle.alive = false; }
function updateFX(dt) {
  for (const particle of particles) if (particle.alive) {
    particle.life -= dt; if (particle.life <= 0) { particle.alive = false; continue; }
    particle.x += particle.vx * dt; particle.y += particle.vy * dt; particle.vy += 320 * dt; particle.vx *= 0.985;
  }
  for (const point of trail) point.life -= dt;
  trail = trail.filter(point => point.life > 0);
  shake = Math.max(0, shake - 22 * dt);
  if (toastFrames > 0 && --toastFrames === 0) $('toast').classList.remove('show');
}
function handleEvents(events) {
  for (const event of events) {
    const ball = world.ball;
    if (event.type === 'shot') { audio.play('shot'); spawnParticles(ball.x, ball.y, '#effff9', 5, 45); }
    if (event.type === 'wall') { shake = Math.max(shake, 1.5); if (visualFrame - lastWallSound > 5) { audio.play('wall'); lastWallSound = visualFrame; } }
    if (event.type === 'bumper') { audio.play('bumper'); hitstop = Math.max(hitstop, 4); shake = Math.max(shake, 5); spawnParticles(ball.x, ball.y, '#ffd166', 12, 125); }
    if (event.type === 'hazard') {
      audio.play('hazard'); hitstop = Math.max(hitstop, 5); shake = Math.max(shake, 7); spawnParticles(event.x, event.y, '#66c9ef', 22, 155); reportProgress();
      toast(`水域罚 1 杆，回到上一落点 · 当前 ${world.strokes}/${currentLevel.maxStrokes} 杆`, true);
    }
    if (event.type === 'rest' && event.outcome !== 'hazard') { audio.play('rest'); reportProgress(); }
    if (event.type === 'fail') {
      audio.play('fail'); shake = Math.max(shake, 7); spawnParticles(ball.x, ball.y, '#ff8fa3', 20, 150);
      if (!progressReported) reportProgress();
      report('gameOver', { score: dailyScore(), progress: progressValue(), strokes: world.strokes }); showResult(false);
    }
    if (event.type === 'complete') {
      audio.play('cup'); hitstop = Math.max(hitstop, 4); shake = Math.max(shake, 5); spawnParticles(ball.x, ball.y, '#ffd166', 34, 180);
      if (activeDaily) markDailyComplete(activeDaily, dailyScore(), world.strokes, world.frame);
      else {
        setBest(currentLevel.id, dailyScore());
        if (currentOfficial >= 0) { completed[currentLevel.id] = true; try { localStorage.setItem(COMPLETE_KEY, JSON.stringify(completed)); } catch { /* Optional. */ } }
      }
      if (!progressReported) reportProgress();
      report('complete', { score: dailyScore(), progress: 100, strokes: world.strokes, par: targetPar(), ...(activeDaily ? { daily: { date: activeDaily.date, seed: activeDaily.seed, streak: calculateStreak(dailyProgress.dates, activeDaily.date) } } : {}) });
      showResult(true);
    }
  }
}
function normalizeCode(code) {
  const map = {
    ArrowLeft: 'left', KeyA: 'left', a: 'left', left: 'left', ArrowRight: 'right', KeyD: 'right', d: 'right', right: 'right',
    ArrowUp: 'up', KeyW: 'up', w: 'up', up: 'up', ArrowDown: 'down', KeyS: 'down', s: 'down', down: 'down',
    Space: 'shoot', ' ': 'shoot', Enter: 'shoot', shoot: 'shoot'
  };
  return map[code] || null;
}
function press(...codes) {
  let accepted = false;
  for (const code of codes.flat()) {
    const action = normalizeCode(code);
    if (action) { virtualPulses.push({ action, frames: action === 'shoot' ? 1 : 5 }); accepted = true; }
    else if (code === 'KeyP' || code === 'p') { togglePause(); accepted = true; }
    else if (code === 'KeyR' || code === 'r') { restart(); accepted = true; }
    else if (code === 'KeyM' || code === 'm') { updateMuteButton(audio.toggleMute()); accepted = true; }
  }
  return accepted;
}
function actionHeld(action) { return keys.has(action) || virtualPulses.some(pulse => pulse.action === action); }
function update(dt) {
  visualFrame++;
  if (mode === 'play' && world && !paused) {
    if (hitstop > 0) { hitstop--; updateFX(dt); updateHUD(); return; }
    if (world.status === 'ready' && !replayQueue) {
      const turn = (actionHeld('right') ? 1 : 0) - (actionHeld('left') ? 1 : 0);
      const power = (actionHeld('up') ? 1 : 0) - (actionHeld('down') ? 1 : 0);
      aimAngle = ((aimAngle + turn * 120 * dt) % 360 + 360) % 360; aimPower = clamp(aimPower + power * 0.75 * dt, 0.05, 1);
    }
    const shootPulse = virtualPulses.find(pulse => pulse.action === 'shoot');
    if (shootPulse) { virtualPulses.splice(virtualPulses.indexOf(shootPulse), 1); if (!replayQueue) shoot(); }
    if (world.status === 'ready' && replayQueue) {
      if (replayDelay > 0) replayDelay--;
      else { const next = replayQueue.shift(); world.shoot(next[0], next[1]); handleEvents(world.drainEvents()); replayDelay = 12; if (replayQueue.length === 0) replayQueue = null; }
    }
    const events = world.step(); handleEvents(events);
    if (world.status === 'moving' && world.frame % 2 === 0) trail.push({ x: world.ball.x, y: world.ball.y, life: 0.32 });
    for (let index = virtualPulses.length - 1; index >= 0; index--) if (--virtualPulses[index].frames <= 0) virtualPulses.splice(index, 1);
    updateFX(dt); audio.update(dt); updateHUD();
  } else updateFX(dt);
}
function updateHUD() {
  if (!world) { text('hud-state', mode === 'editor' ? '编辑中' : '待机'); return; }
  text('hud-level', currentLevel.name); text('hud-strokes', `${world.strokes}/${currentLevel.maxStrokes}`); text('hud-par', targetPar());
  text('hud-relative', formatRelative(relativeToPar(world.strokes, targetPar()))); text('hud-power', `${Math.round(aimPower * 100)}%`);
  $('power-fill').style.width = `${Math.round(aimPower * 100)}%`;
  text('hud-terrain', TERRAIN_NAMES[terrainAt(currentLevel, world.ball.x, world.ball.y)] || '球道');
  text('hud-state', paused ? '已暂停' : world.status === 'moving' ? '滚动中' : world.status === 'ready' ? (replayQueue ? '参考回放' : '可击球') : world.status === 'complete' ? '已完成' : '已失败');
}
function togglePause(force) {
  if (mode !== 'play' || !world || world.status === 'complete' || world.status === 'failed') return false;
  paused = force === undefined ? !paused : !!force; clearInputs(); updateHUD();
  $('pause-btn').textContent = paused ? '▶' : 'Ⅱ'; $('pause-btn').setAttribute('aria-label', paused ? '继续' : '暂停'); return paused;
}
function updateMuteButton(muted = audio.muted) { $('mute-btn').textContent = muted ? '×' : '♪'; $('mute-btn').title = muted ? '取消静音（M）' : '静音（M）'; $('mute-btn').setAttribute('aria-label', muted ? '取消静音' : '静音'); }

// Pre-rendered blueprint grid and terrain layer keep per-frame work bounded.
const background = document.createElement('canvas'); background.width = WIDTH + 16; background.height = HEIGHT + 16;
const bg = background.getContext('2d'); bg.fillStyle = '#061c17'; bg.fillRect(0, 0, WIDTH + 16, HEIGHT + 16);
bg.strokeStyle = 'rgba(101,251,210,.07)'; bg.lineWidth = 1;
for (let x = 0; x <= WIDTH; x += TILE) { bg.beginPath(); bg.moveTo(x + 8.5, 8); bg.lineTo(x + 8.5, HEIGHT + 8); bg.stroke(); }
for (let y = 0; y <= HEIGHT; y += TILE) { bg.beginPath(); bg.moveTo(8, y + 8.5); bg.lineTo(WIDTH + 8, y + 8.5); bg.stroke(); }
const terrainCanvas = document.createElement('canvas'); terrainCanvas.width = WIDTH; terrainCanvas.height = HEIGHT;
const terrainCtx = terrainCanvas.getContext('2d'); let terrainKey = '';
function rebuildTerrain(level) {
  const key = level.terrain.join('|'); if (key === terrainKey) return; terrainKey = key;
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const code = level.terrain[y][x], px = x * TILE, py = y * TILE;
    if (code === 'f') {
      terrainCtx.fillStyle = (x + y) % 2 ? '#17634c' : '#19694f'; terrainCtx.fillRect(px, py, TILE, TILE);
      terrainCtx.fillStyle = 'rgba(155,255,211,.035)'; terrainCtx.fillRect(px, py + (y % 2) * 16, TILE, 16);
      terrainCtx.strokeStyle = 'rgba(177,255,220,.09)'; terrainCtx.beginPath(); terrainCtx.moveTo(px + 5, py + 26); terrainCtx.lineTo(px + 26, py + 5); terrainCtx.stroke();
    } else if (code === 'r') {
      terrainCtx.fillStyle = '#254b38'; terrainCtx.fillRect(px, py, TILE, TILE); terrainCtx.strokeStyle = '#3c6a48'; terrainCtx.lineWidth = 1;
      for (let i = 0; i < 5; i++) { const gx = px + 4 + i * 6, gy = py + 8 + (i * 11 + x * 3 + y * 5) % 19; terrainCtx.beginPath(); terrainCtx.moveTo(gx, gy + 5); terrainCtx.lineTo(gx + 2, gy); terrainCtx.lineTo(gx + 4, gy + 5); terrainCtx.stroke(); }
    } else if (code === 's') {
      terrainCtx.fillStyle = '#a77b3e'; terrainCtx.fillRect(px, py, TILE, TILE); terrainCtx.fillStyle = '#c49a58'; terrainCtx.fillRect(px + 2, py + 2, TILE - 4, TILE - 4);
      terrainCtx.fillStyle = '#806035'; for (let i = 0; i < 7; i++) terrainCtx.fillRect(px + (i * 13 + x * 7) % 29 + 1, py + (i * 9 + y * 11) % 29 + 1, 1.5, 1.5);
    } else if (code === 'i') {
      terrainCtx.fillStyle = '#75b7c4'; terrainCtx.fillRect(px, py, TILE, TILE); terrainCtx.fillStyle = '#9bd5dc'; terrainCtx.fillRect(px + 2, py + 2, TILE - 4, TILE - 4);
      terrainCtx.strokeStyle = 'rgba(235,255,255,.55)'; terrainCtx.beginPath(); terrainCtx.moveTo(px + 4, py + 25); terrainCtx.lineTo(px + 24, py + 5); terrainCtx.moveTo(px + 13, py + 28); terrainCtx.lineTo(px + 29, py + 12); terrainCtx.stroke();
    } else {
      terrainCtx.fillStyle = '#166482'; terrainCtx.fillRect(px, py, TILE, TILE); terrainCtx.fillStyle = '#1b7796'; terrainCtx.fillRect(px + 2, py + 2, TILE - 4, TILE - 4);
      terrainCtx.strokeStyle = 'rgba(151,230,255,.5)'; terrainCtx.lineWidth = 1.3;
      for (let line = 0; line < 2; line++) { terrainCtx.beginPath(); for (let i = 0; i <= 16; i++) { const xx = px + i * 2, yy = py + 9 + line * 14 + Math.sin((i + x * 3 + y * 2) * 0.8) * 2; if (i === 0) terrainCtx.moveTo(xx, yy); else terrainCtx.lineTo(xx, yy); } terrainCtx.stroke(); }
    }
    terrainCtx.strokeStyle = 'rgba(4,35,28,.13)'; terrainCtx.lineWidth = 1; terrainCtx.strokeRect(px + 0.5, py + 0.5, TILE - 1, TILE - 1);
  }
}
function drawArrow(x, y, angle, color) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle * Math.PI / 180); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(10, 0); ctx.stroke(); ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(4, -5); ctx.lineTo(4, 5); ctx.closePath(); ctx.fill(); ctx.restore();
}
function drawItem(item) {
  ctx.save();
  if (item.type === 'slope' || item.type === 'wind') {
    const color = item.type === 'slope' ? '#8dff9e' : '#83dfff';
    ctx.fillStyle = item.type === 'slope' ? 'rgba(74,210,116,.13)' : 'rgba(80,176,230,.13)'; ctx.fillRect(item.x, item.y, item.w, item.h);
    ctx.strokeStyle = color; ctx.globalAlpha = 0.65; ctx.setLineDash([7, 5]); ctx.strokeRect(item.x + 1, item.y + 1, item.w - 2, item.h - 2); ctx.setLineDash([]);
    ctx.beginPath(); ctx.rect(item.x, item.y, item.w, item.h); ctx.clip();
    for (let y = item.y + 24; y < item.y + item.h; y += 48) for (let x = item.x + 24; x < item.x + item.w; x += 48) drawArrow(x, y, item.angle, color);
    ctx.globalAlpha = 1;
  } else if (item.type === 'wall') {
    ctx.fillStyle = '#263f3a'; ctx.fillRect(item.x + 3, item.y + 5, item.w, item.h); ctx.fillStyle = '#4f6a5c'; ctx.fillRect(item.x, item.y, item.w, item.h);
    ctx.strokeStyle = '#91ad91'; ctx.lineWidth = 2; ctx.strokeRect(item.x + 1, item.y + 1, item.w - 2, item.h - 2);
    ctx.strokeStyle = 'rgba(18,46,38,.5)'; ctx.lineWidth = 1;
    for (let y = item.y + 16; y < item.y + item.h; y += 16) { ctx.beginPath(); ctx.moveTo(item.x, y); ctx.lineTo(item.x + item.w, y); ctx.stroke(); }
    for (let x = item.x + 16; x < item.x + item.w; x += 32) { ctx.beginPath(); ctx.moveTo(x, item.y); ctx.lineTo(x, item.y + item.h); ctx.stroke(); }
    ctx.fillStyle = '#c3d4ac'; for (const [x, y] of [[item.x + 5, item.y + 5], [item.x + item.w - 5, item.y + 5], [item.x + 5, item.y + item.h - 5], [item.x + item.w - 5, item.y + item.h - 5]]) { ctx.beginPath(); ctx.arc(x, y, 1.5, 0, Math.PI * 2); ctx.fill(); }
  } else if (item.type === 'bumper') {
    ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 10; ctx.fillStyle = '#614f2b'; ctx.beginPath(); ctx.arc(item.x, item.y, item.r, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0; ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(item.x, item.y, item.r - 3, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#ff8fa3'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(item.x, item.y, item.r * 0.55, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = '#fff0b8'; ctx.beginPath(); ctx.arc(item.x, item.y, 4, 0, Math.PI * 2); ctx.fill();
  } else if (item.type === 'tee') {
    ctx.strokeStyle = '#a4ffe0'; ctx.lineWidth = 2; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(item.x, item.y, 18, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#0a352a'; ctx.beginPath(); ctx.arc(item.x, item.y, 10, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#b9fbe4'; ctx.font = '8px ui-monospace,monospace'; ctx.textAlign = 'center'; ctx.fillText('TEE', item.x, item.y + 30);
  } else if (item.type === 'cup') {
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(item.x + 2, item.y + 4, 16, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#03110e'; ctx.beginPath(); ctx.arc(item.x, item.y, CUP_RADIUS, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#d4ffe9'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(item.x, item.y, CUP_RADIUS + 2, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#f5fff8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(item.x, item.y); ctx.lineTo(item.x, item.y - 48); ctx.stroke();
    ctx.shadowColor = '#ff8fa3'; ctx.shadowBlur = 12; ctx.fillStyle = '#ff8fa3'; ctx.beginPath(); ctx.moveTo(item.x + 1, item.y - 47); ctx.lineTo(item.x + 31, item.y - 38); ctx.lineTo(item.x + 1, item.y - 28); ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
  }
  ctx.restore();
}
function drawBall(ball) {
  ctx.save(); ctx.translate(ball.x, ball.y);
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(3, 5, BALL_RADIUS + 2, BALL_RADIUS - 1, 0, 0, Math.PI * 2); ctx.fill();
  const gradient = ctx.createRadialGradient(-3, -4, 1, 0, 0, BALL_RADIUS + 1); gradient.addColorStop(0, '#ffffff'); gradient.addColorStop(0.65, '#eefcf6'); gradient.addColorStop(1, '#9bc9b8');
  ctx.fillStyle = gradient; ctx.beginPath(); ctx.arc(0, 0, BALL_RADIUS, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#b5d4c6';
  for (const [x, y] of [[-2, -1], [2, 1], [0, 4]]) { ctx.beginPath(); ctx.arc(x, y, 0.8, 0, Math.PI * 2); ctx.fill(); } ctx.restore();
}
function drawAim() {
  if (mode !== 'play' || !world || world.status !== 'ready' || replayQueue) return;
  const ball = world.ball, radians = aimAngle * Math.PI / 180, dx = Math.cos(radians), dy = Math.sin(radians), length = 48 + aimPower * 125;
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.62)'; ctx.lineWidth = 1.5; ctx.setLineDash([3, 8]); ctx.beginPath(); ctx.moveTo(ball.x + dx * 15, ball.y + dy * 15); ctx.lineTo(ball.x + dx * length, ball.y + dy * length); ctx.stroke(); ctx.setLineDash([]);
  drawArrow(ball.x + dx * length, ball.y + dy * length, aimAngle, '#ffd166');
  if (aimDrag) { ctx.strokeStyle = '#ff8fa3'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ball.x, ball.y); ctx.lineTo(aimDrag.x, aimDrag.y); ctx.stroke(); }
  ctx.restore();
}
function render() {
  const level = mode === 'editor' ? editor.level : currentLevel; if (!level) return;
  rebuildTerrain(level); ctx.save();
  const sx = shake ? Math.sin(visualFrame * 2.17) * Math.min(7, shake) : 0, sy = shake ? Math.cos(visualFrame * 1.71) * Math.min(5, shake * 0.6) : 0;
  ctx.translate(sx, sy); ctx.drawImage(background, -8, -8); ctx.drawImage(terrainCanvas, 0, 0);
  for (const item of level.items) if (item.type === 'slope' || item.type === 'wind') drawItem(item);
  for (const item of level.items) if (item.type !== 'slope' && item.type !== 'wind') drawItem(item);
  if (activeDaily && mode === 'play') {
    ctx.fillStyle = activeDaily.modifier.theme === 'sun' ? 'rgba(255,209,102,.045)' : activeDaily.modifier.theme === 'dusk' ? 'rgba(255,100,140,.055)' : 'rgba(101,251,210,.025)'; ctx.fillRect(0, 0, WIDTH, HEIGHT);
    if (activeDaily.modifier.theme === 'dew') {
      ctx.strokeStyle = 'rgba(190,245,255,.17)'; ctx.lineWidth = 1;
      for (let index = 0; index < 38; index++) { const x = (index * 83 + visualFrame * 0.7) % WIDTH, y = (index * 47 + visualFrame * 1.2) % HEIGHT; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 10); ctx.stroke(); }
    }
    ctx.strokeStyle = activeDaily.modifier.accent; ctx.lineWidth = 3; ctx.strokeRect(1.5, 1.5, WIDTH - 3, HEIGHT - 3);
  }
  if (mode === 'editor') {
    ctx.strokeStyle = 'rgba(210,255,235,.13)'; ctx.lineWidth = 1;
    for (let x = 0; x <= COLS; x++) { ctx.beginPath(); ctx.moveTo(x * TILE + 0.5, 0); ctx.lineTo(x * TILE + 0.5, HEIGHT); ctx.stroke(); }
    for (let y = 0; y <= ROWS; y++) { ctx.beginPath(); ctx.moveTo(0, y * TILE + 0.5); ctx.lineTo(WIDTH, y * TILE + 0.5); ctx.stroke(); }
  }
  if (mode === 'play' && world) {
    for (const point of trail) { ctx.globalAlpha = clamp(point.life / 0.32, 0, 1) * 0.35; ctx.fillStyle = '#effff9'; ctx.beginPath(); ctx.arc(point.x, point.y, 3, 0, Math.PI * 2); ctx.fill(); }
    ctx.globalAlpha = 1; drawAim(); drawBall(world.ball);
  } else {
    const tee = level.items.find(item => item.type === 'tee'); if (tee) drawBall({ x: tee.x, y: tee.y });
  }
  for (const particle of particles) if (particle.alive) { ctx.globalAlpha = clamp(particle.life / particle.max, 0, 1); ctx.fillStyle = particle.color; ctx.fillRect(particle.x, particle.y, particle.size, particle.size); }
  ctx.globalAlpha = 1;
  if (mode === 'editor') {
    const selected = editor.selectedItem();
    if (selected) {
      const center = itemCenter(selected); ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.setLineDash([5, 3]);
      if (selected.type === 'wall' || selected.type === 'slope' || selected.type === 'wind') ctx.strokeRect(selected.x - 3, selected.y - 3, selected.w + 6, selected.h + 6);
      else { ctx.beginPath(); ctx.arc(center.x, center.y, (selected.r || 16) + 7, 0, Math.PI * 2); ctx.stroke(); } ctx.setLineDash([]);
    }
    if (editor.hover) { ctx.strokeStyle = 'rgba(101,251,210,.85)'; ctx.lineWidth = 1; ctx.strokeRect(editor.hover.x * TILE + 0.5, editor.hover.y * TILE + 0.5, TILE - 1, TILE - 1); }
  }
  ctx.restore();
  if (paused && mode === 'play') {
    ctx.fillStyle = 'rgba(3,20,16,.7)'; ctx.fillRect(0, 0, WIDTH, HEIGHT); ctx.textAlign = 'center'; ctx.fillStyle = '#effff9'; ctx.font = 'bold 28px "Microsoft YaHei",sans-serif'; ctx.fillText('球道已暂停', WIDTH / 2, HEIGHT / 2 - 8);
    ctx.fillStyle = '#9dc4b4'; ctx.font = '13px "Microsoft YaHei",sans-serif'; ctx.fillText('按 P 或点击右上角继续', WIDTH / 2, HEIGHT / 2 + 24); ctx.textAlign = 'left';
  }
}
function frame(now) {
  requestAnimationFrame(frame);
  const delta = Math.min(0.1, Math.max(0, (now - lastTime) / 1000)); lastTime = now;
  if (noAuto || document.hidden) { accumulator = 0; return; }
  accumulator += delta; let steps = 0;
  while (accumulator >= DT && steps < 6) { update(DT); accumulator -= DT; steps++; }
  if (steps === 6) accumulator = 0; render();
}
document.addEventListener('visibilitychange', () => { accumulator = 0; lastTime = performance.now(); clearInputs(); });

function saveSlot(index, level = editor.level, name = level?.name) {
  if (![0, 1, 2].includes(index)) throw new Error('存档槽编号须为 0、1、2');
  const checked = validateLevel(level, { allowRef: false }), slots = readSlots();
  slots[index] = { name: String(name || checked.name).slice(0, 24), updated: new Date().toISOString(), level: cloneLevel(checked) };
  if (!writeSlots(slots)) throw new Error('浏览器拒绝了本地存储写入'); audio.play('save'); return slots[index];
}
function renameSlot(index, name) {
  const clean = String(name || '').replace(/[\u0000-\u001f\u007f]/g, '').slice(0, 24); if (!clean) throw new Error('存档名称不能为空');
  const slots = readSlots(); if (!slots[index]) throw new Error('这个存档槽还是空的');
  slots[index].name = clean; slots[index].level.name = clean; if (!writeSlots(slots)) throw new Error('无法写入存档槽'); return slots[index];
}
function deleteSlot(index) { const slots = readSlots(); if (!slots[index]) return false; slots[index] = null; if (!writeSlots(slots)) throw new Error('无法写入存档槽'); return true; }
function openSlots() {
  const slots = readSlots();
  showModal('本地存档槽', `<p class="modal-note">三个独立槽位，仅存于当前浏览器。统一键名前缀 <b>pfw</b>；保存前严格检查数据结构。</p><div class="slot-list">${slots.map((slot, index) => slot ? `<div class="slot"><div><h3>${index + 1}. ${escapeHTML(slot.name)}</h3><p>${escapeHTML(slot.updated || '')} · Par ${slot.level.par} · ${slot.level.items.length} 个构件</p></div><div class="slot-buttons"><button class="small primary" data-slot="load" data-index="${index}">载入</button><button class="small" data-slot="save" data-index="${index}">覆盖</button><button class="small" data-slot="rename" data-index="${index}">重命名</button><button class="small danger" data-slot="delete" data-index="${index}">删除</button></div></div>` : `<div class="slot empty"><span>${index + 1}. 空槽位</span><button class="small primary" data-slot="save" data-index="${index}">保存当前球道</button></div>`).join('')}</div>`);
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
  showModal(`重命名槽位 ${index + 1}`, `<div class="field"><label for="slot-rename">球道名称（最多 24 字）</label><input class="inline-input" id="slot-rename" maxlength="24" value="${escapeHTML(slot.name)}"></div><div class="modal-actions"><button class="primary" id="slot-rename-ok">确认重命名</button></div>`);
  $('slot-rename-ok').addEventListener('click', () => { try { renameSlot(index, $('slot-rename').value); toast('存档已重命名'); openSlots(); } catch (error) { toast(error.message, true); } });
}
function exportBlueprint() {
  try {
    const level = validateLevel(editor.level, { allowRef: false }), code = encodeLevel(level);
    showModal('导出 / 分享球道', `<p class="modal-note">严格格式：<b>LGW1-puttforge-载荷-4位校验</b>。包含地形、构件、杆数和全局物理；不包含存档或最佳分。</p><textarea class="code-area" id="export-code" readonly>${code}</textarea><div class="modal-actions"><button class="primary" id="copy-code">复制分享码</button></div>`);
    $('copy-code').addEventListener('click', async () => {
      const area = $('export-code'); area.select();
      try { if (navigator.clipboard) await navigator.clipboard.writeText(code); else document.execCommand('copy'); toast('分享码已复制'); }
      catch { toast('复制被浏览器拦截，请手动复制文本', true); }
    });
  } catch (error) { toast(error.message, true); }
}
function importBlueprint() {
  showModal('导入球道', `<p class="modal-note">粘贴完整分享码。命名空间、载荷、校验和、UTF-8 与规范 JSON 都会严格检查。</p><textarea class="code-area" id="import-code" placeholder="LGW1-puttforge-..."></textarea><div class="validation-box hidden" id="import-error"></div><div class="modal-actions"><button class="primary" id="import-confirm">解码并载入工坊</button></div>`);
  $('import-confirm').addEventListener('click', () => {
    try { const level = decodeLevel($('import-code').value); closeModal(); enterEditor(level); toast(`已导入“${level.name}”`); }
    catch (error) { const element = $('import-error'); element.textContent = error.message; element.classList.remove('hidden'); element.classList.add('bad'); }
  });
}

function bindClick(id, fn) { $(id).addEventListener('click', event => { if (event.isTrusted) audio.unlock(); audio.play('click'); fn(event); }); }
bindClick('brand-home', showTitle); bindClick('nav-title', showTitle); bindClick('nav-levels', openLevels); bindClick('open-levels', openLevels); bindClick('close-levels', showTitle);
bindClick('quick-start', () => loadLevel(OFFICIAL_LEVELS[0], { officialIndex: 0 })); bindClick('daily-start', () => startDaily());
bindClick('platform-share', () => { if (typeof window.dp_share === 'function') window.dp_share(getBest()); else toast('当前浏览器不支持平台分享', true); });
bindClick('open-editor', () => enterEditor(createEmptyLevel())); bindClick('nav-editor', () => enterEditor(mode === 'play' ? currentLevel : editor.level || createEmptyLevel()));
bindClick('pause-btn', () => togglePause()); bindClick('mute-btn', () => updateMuteButton(audio.toggleMute()));
bindClick('test-btn', testBlueprint); bindClick('side-test-btn', testBlueprint); bindClick('restart-btn', restart); bindClick('result-restart', restart); bindClick('replay-btn', startReplay);
bindClick('back-editor-btn', () => enterEditor()); bindClick('result-editor', () => enterEditor()); bindClick('result-title-btn', showTitle);
bindClick('result-next', () => { if (!activeDaily && currentOfficial >= 0 && currentOfficial < 23) loadLevel(OFFICIAL_LEVELS[currentOfficial + 1], { officialIndex: currentOfficial + 1 }); });
bindClick('undo-btn', () => editor.undo()); bindClick('redo-btn', () => editor.redo());
bindClick('validate-btn', () => {
  $('validation-text').textContent = '正在用生产物理采样真实击球…'; const result = editor.validate({ maxNodes: 1200 });
  lastValidationShots = result.ok ? result.shots : null; validationMessage(result); toast(result.message, !result.ok);
});
bindClick('save-btn', openSlots); bindClick('export-btn', exportBlueprint); bindClick('import-btn', importBlueprint);
bindClick('new-btn', () => { lastValidationShots = null; enterEditor(createEmptyLevel()); toast('已创建空白球道，发球台与球洞已就位'); });
bindClick('modal-close', closeModal); $('modal-backdrop').addEventListener('pointerdown', event => { if (event.target === $('modal-backdrop')) closeModal(); });
$('tools').querySelectorAll('[data-tool]').forEach(button => button.addEventListener('click', event => {
  if (event.isTrusted) audio.unlock(); audio.play('click'); editor.setTool(button.dataset.tool);
  $('tools').querySelectorAll('[data-tool]').forEach(element => element.classList.toggle('active', element === button));
}));
for (const key of ['par', 'maxStrokes', 'frictionScale', 'maxShot', 'cupSpeed']) {
  const id = key === 'maxStrokes' ? 'max-strokes' : key;
  $(`${id}-input`).addEventListener('input', () => { $(`${id}-value`).textContent = key === 'frictionScale' ? Number($(`${id}-input`).value).toFixed(2) : $(`${id}-input`).value; });
  $(`${id}-input`).addEventListener('change', () => {
    if (key === 'par' || key === 'maxStrokes') editor.setRules({ par: $('par-input').value, maxStrokes: $('max-strokes-input').value });
    else editor.setPhysics({ [key]: $(`${id}-input`).value }); syncInspector();
  });
}
$('level-name').addEventListener('change', () => editor.rename($('level-name').value)); $('level-hint').addEventListener('change', () => editor.setHint($('level-hint').value));
for (const key of ['w', 'h']) {
  $(`item-${key}`).addEventListener('input', () => { $(`item-${key}-value`).textContent = $(`item-${key}`).value; });
  $(`item-${key}`).addEventListener('change', () => editor.updateSelected({ [key]: $(`item-${key}`).value }));
}
$('bumper-r').addEventListener('input', () => { $('bumper-r-value').textContent = $('bumper-r').value; }); $('bumper-r').addEventListener('change', () => editor.updateSelected({ r: $('bumper-r').value }));
$('zone-angle').addEventListener('input', () => { $('zone-angle-value').textContent = `${$('zone-angle').value}°`; }); $('zone-angle').addEventListener('change', () => editor.updateSelected({ angle: $('zone-angle').value }));
$('zone-strength').addEventListener('input', () => { $('zone-strength-value').textContent = `${$('zone-strength').value} px/s²`; }); $('zone-strength').addEventListener('change', () => editor.updateSelected({ strength: $('zone-strength').value }));

window.addEventListener('keydown', event => {
  const action = normalizeCode(event.code);
  if (action && mode === 'play') {
    event.preventDefault();
    if (action === 'shoot') { if (!event.repeat) virtualPulses.push({ action, frames: 1 }); }
    else keys.add(action);
  }
  if (!event.repeat) {
    if (event.code === 'KeyP') togglePause(); if (event.code === 'KeyM') updateMuteButton(audio.toggleMute()); if (event.code === 'KeyR' && mode === 'play') restart();
    if (event.code === 'Escape') { if (!$('modal-backdrop').classList.contains('hidden')) closeModal(); else if (mode === 'play' && testing) enterEditor(); else if (mode !== 'title') showTitle(); }
    if (mode === 'editor' && (event.ctrlKey || event.metaKey) && event.code === 'KeyZ') { event.preventDefault(); if (event.shiftKey) editor.redo(); else editor.undo(); }
    if (mode === 'editor' && (event.ctrlKey || event.metaKey) && event.code === 'KeyY') { event.preventDefault(); editor.redo(); }
  }
  if (event.isTrusted) audio.unlock();
});
window.addEventListener('keyup', event => { const action = normalizeCode(event.code); if (action) keys.delete(action); }); window.addEventListener('blur', clearInputs);
for (const button of document.querySelectorAll('.touch-key')) {
  button.addEventListener('pointerdown', event => {
    event.preventDefault(); if (event.isTrusted) audio.unlock(); const action = button.dataset.key;
    touchPointers.set(event.pointerId, { action, button }); button.classList.add('active');
    if (action === 'shoot') virtualPulses.push({ action, frames: 1 }); else keys.add(action);
    try { button.setPointerCapture(event.pointerId); } catch { /* Optional. */ }
  });
  const release = event => {
    const held = touchPointers.get(event.pointerId); if (!held) return; touchPointers.delete(event.pointerId); held.button.classList.remove('active');
    if (![...touchPointers.values()].some(value => value.action === held.action)) keys.delete(held.action);
  };
  button.addEventListener('pointerup', release); button.addEventListener('pointercancel', release); button.addEventListener('lostpointercapture', release);
}
function updateAimDrag(event) {
  if (!aimDrag || !world) return;
  const point = editor.eventPoint(event), ball = world.ball, dx = ball.x - point.x, dy = ball.y - point.y, distance = Math.hypot(dx, dy);
  aimDrag.x = point.x; aimDrag.y = point.y; aimDrag.distance = distance;
  if (distance > 3) { aimAngle = Math.atan2(dy, dx) * 180 / Math.PI; aimPower = clamp(distance / 170, 0.05, 1); }
  updateHUD();
}
canvas.addEventListener('pointerdown', event => {
  if (mode !== 'play' || !world || world.status !== 'ready' || paused || replayQueue || event.button !== 0) return;
  event.preventDefault(); if (event.isTrusted) audio.unlock(); aimDrag = { pointerId: event.pointerId, x: world.ball.x, y: world.ball.y, distance: 0 };
  try { canvas.setPointerCapture(event.pointerId); } catch { /* Optional. */ } updateAimDrag(event);
});
canvas.addEventListener('pointermove', event => { if (aimDrag && event.pointerId === aimDrag.pointerId) updateAimDrag(event); });
function releaseAim(event) {
  if (!aimDrag || event.pointerId !== aimDrag.pointerId) return;
  updateAimDrag(event); const distance = aimDrag.distance; aimDrag = null;
  if (distance >= 12) shoot(); try { canvas.releasePointerCapture(event.pointerId); } catch { /* No capture. */ }
}
canvas.addEventListener('pointerup', releaseAim); canvas.addEventListener('pointercancel', event => { if (aimDrag?.pointerId === event.pointerId) aimDrag = null; }); window.addEventListener('pointerup', releaseAim);

const G = {
  err: window.__BOOTERR,
  step: (n = 60, dt = DT) => { for (let index = 0; index < n; index++) { update(DT); render(); } },
  upd: (n = 30, dt = DT) => { for (let index = 0; index < n; index++) update(DT); },
  press,
  setNoAuto: value => { noAuto = !!value; accumulator = 0; lastTime = performance.now(); audio.setNoAuto(noAuto); document.body.classList.toggle('no-auto', noAuto); if (noAuto) clearInputs(); },
  setReportTarget: fn => { reportTarget = typeof fn === 'function' ? fn : null; }, report, reports,
  state: () => ({
    mode, paused, noAuto, testing, currentOfficial, level: cloneLevel(currentLevel), status: world?.status || 'none',
    ball: world ? { ...world.ball } : null, strokes: world?.strokes || 0, penalties: world?.penalties || 0,
    par: targetPar(), relative: world ? relativeToPar(world.strokes, targetPar()) : 0,
    score: dailyScore(), baseScore: baseScore(), frame: world?.frame || 0, movingFrames: world?.movingFrames || 0,
    aim: { angle: aimAngle, power: aimPower }, terrain: world ? terrainAt(currentLevel, world.ball.x, world.ball.y) : null,
    hitstop, shake, replaying: !!replayQueue, audio: audio.state(), best: activeDaily ? (dailyBestMap[activeDaily.date]?.score || 0) : getBest(),
    daily: copyVariant(activeDaily), dailyStreak: calculateStreak(dailyProgress.dates, utcToday())
  }),
  load: (levelOrIndex = 0, options = {}) => loadLevel(typeof levelOrIndex === 'number' ? OFFICIAL_LEVELS[levelOrIndex] : levelOrIndex, { ...options, officialIndex: typeof levelOrIndex === 'number' ? levelOrIndex : (options.officialIndex ?? -1) }),
  shoot, restart, test: testBlueprint, startReplay, showTitle, openLevels, openEditor: enterEditor, togglePause,
  simulate: (level, angle, power, options = {}) => { const engine = new GolfEngine(level); const result = engine.simulateShot(angle, power, options); return { result, engine }; },
  sample: (level, options) => sampleHole(level, options), replay: (level, shots) => replayShots(level, shots),
  editor, share: { encode: encodeLevel, decode: decodeLevel },
  daily: {
    seedFromDate, getVariant, prng: dailyPRNG, start: startDaily, today: utcToday, addUTCDate, recentDates, calculateStreak,
    state: () => ({ active: copyVariant(activeDaily), dates: [...dailyProgress.dates], best: JSON.parse(JSON.stringify(dailyBestMap)), streak: calculateStreak(dailyProgress.dates, utcToday()) }),
    calendar: (date = utcToday()) => recentDates(date, 7).map(day => ({ date: day, complete: dailyProgress.dates.includes(day) })),
    reload: () => { dailyProgress = loadDailyProgress(); dailyBestMap = loadDailyBest(); renderDailyPanel(); }
  },
  storage: {
    getBest, setBest, loadBest: () => { bestMap = loadBestMap(); updateBestLabels(); return { ...bestMap }; },
    reloadAll: () => {
      bestMap = loadBestMap(); completed = loadCompleted(); dailyProgress = loadDailyProgress(); dailyBestMap = loadDailyBest();
      try { audio.muted = localStorage.getItem('pfw.mute') === '1'; } catch { audio.muted = false; }
      updateMuteButton(); updateBestLabels(); renderDailyPanel();
    },
    readSlots, saveSlot, renameSlot, deleteSlot
  },
  audio, validateOfficial: validateOfficialLevels, clearInputs, touchBound: true,
  bridge: { share: score => window.dp_share?.(score), home: () => window.clickMore?.(), names: () => ({ clickMore: typeof window.clickMore, dp_share: typeof window.dp_share, play68_share: typeof window.play68_share }) },
  version: '1.0.0'
};
window.G = G;
updateMuteButton(); updateBestLabels(); syncInspector(); showTitle(); render(); report('ready', { game: 'puttforge-workshop' }); requestAnimationFrame(frame);
const params = new URLSearchParams(location.search);
try {
  if (params.get('code')) enterEditor(decodeLevel(params.get('code')));
  if (params.has('daily')) startDaily(params.get('daily'));
  if (params.get('shot') === 'editor') { enterEditor(OFFICIAL_LEVELS[20]); editor.setTool('select'); render(); }
  if (params.get('shot') === 'play') {
    loadLevel(OFFICIAL_LEVELS[8], { officialIndex: 8 }); G.setNoAuto(true); startReplay(); G.upd(36); render();
  }
  if (params.get('autotest') === '1') queueMicrotask(() => runAutotest(G));
} catch (error) { toast(error.message, true); showTitle(); }
