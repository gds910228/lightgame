// Leapforge Workshop — application, rendering, input, UI, reports and debug hooks.
import {
  COLS, ROWS, TILE, WIDTH, HEIGHT, DT, PlatformWorld, createEmptyLevel, cloneLevel,
  validateLevel, replayReference, findReachability, expandReference, maskInput
} from './physics.js';
import { OFFICIAL_LEVELS, validateOfficialLevels } from './levels.js';
import { BlueprintEditor } from './editor.js';
import { encodeLevel, decodeLevel } from './share.js';
import { ForgeAudio } from './audio.js';
import { runAutotest } from './autotest.js';
import {
  seedFromDate, getVariant, dailyPRNG, utcToday, addUTCDate, recentDates, calculateStreak, isValidUTCDate
} from './daily.js';

const $ = id => document.getElementById(id);
const canvas = $('game');
const ctx = canvas.getContext('2d');
const audio = new ForgeAudio();
const keys = new Set();
const touchPointers = new Map();
const virtualPulses = [];
const reports = [];
const particles = Array.from({ length: 180 }, () => ({ alive: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, max: 1, color: '#4de8e1', size: 2 }));
let particleCursor = 0;
let mode = 'title', world = null, currentLevel = cloneLevel(OFFICIAL_LEVELS[0]);
let currentOfficial = 0, testing = false, paused = false, noAuto = false;
let reportTarget = null, progressReported = false, hitstop = 0, shake = 0, visualFrame = 0;
let accumulator = 0, lastTime = performance.now(), toastFrames = 0, replayFrames = null, replayIndex = 0;
let lastValidationRef = null, modalAction = null, activeDaily = null;
const KEY = 'lfw.best', SLOTS_KEY = 'lfw.slots', COMPLETE_KEY = 'lfw.completed';
const DAILY_KEY = 'lfw.daily', DAILY_BEST_KEY = 'lfw.dailyBest';
let bestMap = loadBestMap(), completed = loadCompleted();
let dailyProgress = loadDailyProgress(), dailyBestMap = loadDailyBest();

function safeParse(text, fallback) { try { return JSON.parse(text); } catch { return fallback; } }
function loadBestMap() {
  try {
    const value = safeParse(localStorage.getItem(KEY) || '{}', {});
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
    const out = {};
    for (const [k, v] of Object.entries(value)) if (/^[A-Za-z0-9_-]{1,40}$/.test(k) && Number.isInteger(v) && v >= 0 && v <= 999999999) out[k] = v;
    return out;
  } catch { return {}; }
}
function loadCompleted() {
  try {
    const value = safeParse(localStorage.getItem(COMPLETE_KEY) || '{}', {});
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  } catch { return {}; }
}
function persistBest() { try { localStorage.setItem(KEY, JSON.stringify(bestMap)); } catch { /* Private mode: keep the in-memory record. */ } }
function getBest(id = currentLevel?.id || 'custom') { return bestMap[id] || 0; }
function setBest(id, score) {
  const clean = Math.max(0, Math.min(999999999, Math.floor(Number(score) || 0)));
  if (!/^[A-Za-z0-9_-]{1,40}$/.test(id)) return false;
  if (clean > (bestMap[id] || 0)) { bestMap[id] = clean; persistBest(); updateBestLabels(); return true; }
  return false;
}
function updateBestLabels() {
  const total = Object.values(bestMap).reduce((m, v) => Math.max(m, v), 0);
  $('title-best').textContent = String(total);
}
function readSlots() {
  try {
    const data = safeParse(localStorage.getItem(SLOTS_KEY) || '[]', []);
    if (!Array.isArray(data)) return [null, null, null];
    return [0, 1, 2].map(i => {
      const slot = data[i];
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
    const value = safeParse(localStorage.getItem(DAILY_BEST_KEY) || '{}', {});
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
    const out = {};
    for (const [date, entry] of Object.entries(value)) {
      if (!isValidUTCDate(date) || !entry || typeof entry !== 'object') continue;
      if (!Number.isInteger(entry.score) || entry.score < 0 || !Number.isInteger(entry.frames) || entry.frames < 1) continue;
      out[date] = {
        score: entry.score, frames: entry.frames,
        levelIndex: Number.isInteger(entry.levelIndex) ? entry.levelIndex : 0,
        seed: Number.isInteger(entry.seed) ? entry.seed >>> 0 : 0,
        modifierId: typeof entry.modifierId === 'string' ? entry.modifierId.slice(0, 60) : '',
        completedAt: typeof entry.completedAt === 'string' ? entry.completedAt.slice(0, 30) : ''
      };
    }
    return out;
  } catch { return {}; }
}
function persistDaily() {
  try {
    localStorage.setItem(DAILY_KEY, JSON.stringify({ version: 1, dates: dailyProgress.dates }));
    localStorage.setItem(DAILY_BEST_KEY, JSON.stringify(dailyBestMap));
    return true;
  } catch { return false; }
}
function copyVariant(variant) { return variant ? JSON.parse(JSON.stringify(variant)) : null; }
function dailyScore() { return world ? Math.round(world.score * (activeDaily?.modifier.scoreMultiplier || 1)) : 0; }
function markDailyComplete(variant, score, frames) {
  // This path is reached only from PlatformWorld's real complete event for the selected official.
  if (!variant || world?.status !== 'complete' || currentOfficial !== variant.levelIndex || currentLevel.id !== variant.levelId) return false;
  if (!dailyProgress.dates.includes(variant.date)) {
    dailyProgress.dates = [...dailyProgress.dates, variant.date].sort();
  }
  const previous = dailyBestMap[variant.date];
  dailyBestMap[variant.date] = {
    score: Math.max(previous?.score || 0, score),
    frames: previous ? Math.min(previous.frames, frames) : frames,
    levelIndex: variant.levelIndex, seed: variant.seed, modifierId: variant.modifier.id,
    completedAt: new Date().toISOString()
  };
  persistDaily(); renderDailyPanel(); return true;
}
function renderDailyPanel() {
  const today = utcToday(), variant = getVariant(today);
  text('daily-date', `${today} · UTC`); text('daily-seed', `SEED ${variant.seedHex}`);
  text('daily-level', `${String(variant.levelNumber).padStart(2, '0')} · ${variant.levelName}`);
  text('daily-modifier', variant.modifier.label);
  text('daily-par', `目标 ${variant.modifier.parSeconds.toFixed(1)} 秒 · 不改变关卡物理`);
  text('daily-streak', calculateStreak(dailyProgress.dates, today));
  text('daily-total', dailyProgress.dates.length);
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
  panel.textContent = `每日挑战 · ${activeDaily.date} UTC · SEED ${activeDaily.seedHex} · 第 ${activeDaily.levelNumber} 关「${activeDaily.levelName}」 · ${activeDaily.modifier.label} · 目标 ${activeDaily.modifier.parSeconds.toFixed(1)} 秒`;
}
function startDaily(dateStr = utcToday()) {
  const variant = getVariant(dateStr);
  loadLevel(OFFICIAL_LEVELS[variant.levelIndex], { officialIndex: variant.levelIndex, daily: variant });
  toast(`每日挑战 ${variant.date}：${variant.modifier.label}`);
  return copyVariant(variant);
}

function report(kind, payload = {}) {
  const frame = { kind, ...payload };
  if (frame.score !== undefined) frame.score = Math.max(0, Math.floor(frame.score));
  reports.push(frame);
  if (reports.length > 300) reports.shift();
  try {
    if (reportTarget) reportTarget(frame);
    else if (window.parent !== window) window.parent.postMessage({ source: 'lightgame', type: 'lightgame:report', payload: frame }, '*');
  } catch { /* Reporting never interrupts play. */ }
}
function progressValue() {
  if (!world) return 0;
  const spawn = currentLevel.entities.find(e => e.type === 'spawn');
  const start = spawn.x * TILE, end = world.goal.x;
  return Math.round(Math.max(0, Math.min(1, (world.player.x - start) / Math.max(1, end - start))) * 100);
}
function reportProgress() {
  if (!world) return;
  report('progress', { score: dailyScore(), progress: progressValue(), coins: world.coinCount });
  progressReported = true;
}

function text(id, value) { const el = $(id); const s = String(value); if (el.textContent !== s) el.textContent = s; }
function toast(message, error = false) {
  const el = $('toast'); el.textContent = message; el.classList.toggle('error', !!error); el.classList.add('show'); toastFrames = 150;
}
function closeModal() { $('modal-backdrop').classList.add('hidden'); modalAction = null; }
function showModal(title, html) {
  $('modal-title').textContent = title; $('modal-content').innerHTML = html;
  $('modal-backdrop').classList.remove('hidden');
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

const editor = new BlueprintEditor(canvas, {
  onChange: (level, label) => { syncInspector(level); updateHistoryButtons(); if (label === '拖动实体') syncSelection(); },
  onSelect: () => syncSelection()
});
editor.load(createEmptyLevel());

function syncInspector(level = editor.level) {
  if (!level) return;
  $('level-name').value = level.name; $('level-hint').value = level.hint || '';
  for (const key of ['gravity', 'jump', 'speed']) {
    $(`${key}-input`).value = level.physics[key]; $(`${key}-value`).textContent = level.physics[key];
  }
  text('hud-level', level.name); text('hud-hint', level.hint || '抵达终点门');
}
function updateHistoryButtons() { $('undo-btn').disabled = !editor.undoStack.length; $('redo-btn').disabled = !editor.redoStack.length; }
function syncSelection() {
  const e = editor.selectedEntity();
  $('selection-empty').classList.toggle('hidden', !!e); $('selection-controls').classList.toggle('hidden', !e);
  if (!e) return;
  $('selected-label').value = `${e.type} · (${e.x}, ${e.y})`;
  const enemy = e.type === 'enemy', spring = e.type === 'spring';
  $('enemy-options').classList.toggle('hidden', !enemy); $('enemy-range-field').classList.toggle('hidden', !enemy);
  $('spring-options').classList.toggle('hidden', !spring);
  if (enemy) { $('enemy-dir').value = e.dir; $('enemy-range').value = e.range; $('enemy-range-value').textContent = `${e.range} 格`; }
  if (spring) { $('spring-power').value = e.power; $('spring-power-value').textContent = e.power; }
}
function validationMessage(result) {
  const el = $('validation-text'); el.textContent = result.message; el.classList.toggle('ok', result.ok); el.classList.toggle('bad', !result.ok);
}

function setMode(next) {
  mode = next;
  document.body.classList.remove('title-mode', 'level-mode', 'editor-mode', 'play-mode');
  document.body.classList.add(`${next === 'levels' ? 'level' : next}-mode`);
  $('title-screen').classList.toggle('hidden', next !== 'title');
  $('level-screen').classList.toggle('hidden', next !== 'levels');
  if (next !== 'play') $('result-screen').classList.add('hidden');
  $('editor-actions').classList.toggle('hidden', next !== 'editor');
  $('play-actions').classList.toggle('hidden', next !== 'play');
  $('inspector-panel').classList.toggle('hidden', next === 'play');
  editor.setActive(next === 'editor');
  for (const [id, value] of [['nav-title', next === 'title'], ['nav-levels', next === 'levels'], ['nav-editor', next === 'editor']]) $(id).classList.toggle('active', value);
  $('pause-btn').disabled = next !== 'play';
  text('mode-label', next === 'editor' ? 'BLUEPRINT / EDIT' : next === 'play' ? (testing ? 'WORKSHOP / TEST' : activeDaily ? `DAILY / ${activeDaily.date}` : `ARCHIVE / ${String(currentOfficial + 1).padStart(2, '0')}`) : next === 'levels' ? 'ARCHIVE / 60' : 'BLUEPRINT / 01');
  $('back-editor-btn').classList.toggle('hidden', !testing);
  $('replay-btn').classList.toggle('hidden', !currentLevel.ref);
  text('hud-state', next === 'editor' ? '编辑中' : next === 'play' ? (paused ? '已暂停' : '运行中') : '待机');
  audio.setMode(next === 'play' ? 'play' : next === 'editor' ? 'editor' : 'title');
}
function showTitle() {
  testing = false; paused = false; replayFrames = null; activeDaily = null; clearInputs(); closeModal();
  $('stage-wrap').removeAttribute('data-daily-theme'); updateDailySession(); setMode('title'); updateBestLabels(); renderDailyPanel();
  toastFrames = 0; $('toast').classList.remove('show');
  text('hud-state', '待机');
}
function openLevels() {
  buildLevelGrid(); setMode('levels');
}
function enterEditor(level = null) {
  if (level) editor.load(level);
  activeDaily = null; $('stage-wrap').removeAttribute('data-daily-theme'); updateDailySession();
  currentLevel = cloneLevel(editor.level); currentOfficial = -1; testing = false; paused = false; world = null; replayFrames = null;
  syncInspector(); setMode('editor'); $('result-screen').classList.add('hidden');
  text('hud-score', '000000'); text('hud-coins', `0/${currentLevel.entities.filter(e => e.type === 'coin').length}`); text('hud-time', '00.00');
}
function loadLevel(level, options = {}) {
  const checked = validateLevel(level);
  currentLevel = cloneLevel(checked); currentOfficial = Number.isInteger(options.officialIndex) ? options.officialIndex : -1;
  activeDaily = options.daily ? getVariant(options.daily.date) : null;
  if (activeDaily && (currentOfficial !== activeDaily.levelIndex || currentLevel.id !== activeDaily.levelId)) throw new Error('每日挑战蓝图与日期变体不匹配');
  testing = !!options.test; world = new PlatformWorld(currentLevel); paused = false; hitstop = 0; shake = 0; replayFrames = null; replayIndex = 0;
  if (activeDaily) $('stage-wrap').dataset.dailyTheme = activeDaily.modifier.theme;
  else $('stage-wrap').removeAttribute('data-daily-theme');
  updateDailySession();
  progressReported = false; clearInputs(); clearParticles(); $('result-screen').classList.add('hidden'); setMode('play');
  syncInspector(currentLevel); updateHUD();
  report('ready', { game: 'leapforge-workshop', level: currentLevel.id || 'custom', ...(activeDaily ? { daily: { date: activeDaily.date, seed: activeDaily.seed, modifier: activeDaily.modifier.id } } : {}) });
  return world;
}
function restart() { if (currentLevel) return loadLevel(currentLevel, { officialIndex: currentOfficial, test: testing, daily: activeDaily }); return null; }
function testBlueprint() {
  const valid = editor.validate({ search: false });
  if (!valid.ok) { validationMessage(valid); toast(valid.message, true); return false; }
  if (lastValidationRef) currentLevel = { ...editor.level, ref: lastValidationRef };
  else currentLevel = cloneLevel(editor.level);
  loadLevel(currentLevel, { test: true }); toast('测试开始：抵达终点或按 R 重试'); return true;
}
function startReplay() {
  if (!currentLevel.ref) { toast('当前蓝图还没有参考路线', true); return false; }
  const ref = currentLevel.ref, level = cloneLevel(currentLevel), official = currentOfficial, test = testing, daily = activeDaily;
  loadLevel(level, { officialIndex: official, test, daily }); replayFrames = expandReference(ref); replayIndex = 0; toast('正在播放确定性参考输入'); return true;
}

function buildLevelGrid() {
  const grid = $('level-grid'); grid.textContent = '';
  OFFICIAL_LEVELS.forEach((level, index) => {
    const button = document.createElement('button'); button.className = 'level-item';
    const best = getBest(level.id);
    button.innerHTML = `<span class="num">${String(index + 1).padStart(2, '0')} / ${OFFICIAL_LEVELS.length}</span>${completed[level.id] ? '<span class="medal">已完成</span>' : best ? '<span class="medal">★</span>' : ''}<strong>${escapeHTML(level.name)}</strong><small>${escapeHTML(level.hint)}</small>`;
    button.addEventListener('click', () => { audio.play('click'); loadLevel(level, { officialIndex: index }); }); grid.appendChild(button);
  });
}
function showResult(won) {
  const score = dailyScore();
  $('result-symbol').textContent = won ? '⚑' : '×';
  $('result-title').textContent = won ? (activeDaily ? '每日挑战完成' : '蓝图验证完成') : '路线中断';
  $('result-message').textContent = won
    ? activeDaily
      ? `${activeDaily.date} UTC · SEED ${activeDaily.seedHex} · 第 ${activeDaily.levelNumber} 关。${activeDaily.modifier.label}，${world.frame <= activeDaily.modifier.targetFrames ? '已达成' : '未达成'} ${activeDaily.modifier.parSeconds.toFixed(1)} 秒目标；今日已真实打卡。`
      : currentOfficial >= 0 ? `“${currentLevel.name}”已完成，下一张蓝图已解锁。` : '这条路线可以抵达终点。继续打磨，或导出分享码。'
    : `${world.deathReason || '这次没能抵达终点'}。调整节奏，立即再试一次。`;
  $('result-score').textContent = score; $('result-coins').textContent = world.coinCount; $('result-time').textContent = `${(world.frame / 60).toFixed(1)}s`;
  $('result-next').classList.toggle('hidden', !won || !!activeDaily || currentOfficial < 0 || currentOfficial >= OFFICIAL_LEVELS.length - 1);
  $('result-editor').classList.toggle('hidden', !testing && currentOfficial >= 0);
  $('result-screen').classList.remove('hidden'); text('hud-state', won ? '已完成' : '已失败'); audio.setMode('result');
}

function spawnParticles(x, y, color, count = 10, force = 120) {
  for (let i = 0; i < count; i++) {
    const p = particles[particleCursor++ % particles.length];
    const angle = (i / Math.max(1, count)) * Math.PI * 2 + visualFrame * 0.17;
    p.alive = true; p.x = x; p.y = y; p.vx = Math.cos(angle) * force * (0.45 + (i % 3) * 0.22);
    p.vy = Math.sin(angle) * force - 45; p.life = p.max = 0.35 + (i % 4) * 0.07;
    p.color = color; p.size = 2 + (i % 2);
  }
}
function clearParticles() { for (const p of particles) p.alive = false; }
function updateFX(dt) {
  for (const p of particles) if (p.alive) {
    p.life -= dt; if (p.life <= 0) { p.alive = false; continue; }
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; p.vx *= 0.985;
  }
  shake = Math.max(0, shake - 22 * dt);
  if (toastFrames > 0 && --toastFrames === 0) $('toast').classList.remove('show');
}
function handleEvents(events) {
  for (const event of events) {
    const p = world.player, cx = p.x + p.w / 2, cy = p.y + p.h / 2;
    if (event.type === 'jump') { audio.play('jump'); spawnParticles(cx, p.y + p.h, '#4de8e1', 4, 45); }
    if (event.type === 'coin') { audio.play('coin'); spawnParticles(cx, cy, '#ffbd59', 12, 105); reportProgress(); }
    if (event.type === 'spring') { audio.play('spring'); shake = Math.max(shake, 4); spawnParticles(cx, p.y + p.h, '#ffbd59', 12, 130); }
    if (event.type === 'portal') { audio.play('portal'); spawnParticles(cx, cy, '#66aaff', 18, 160); }
    if (event.type === 'stomp') { audio.play('stomp'); hitstop = 4; shake = 7; spawnParticles(cx, cy, '#ffbd59', 16, 150); reportProgress(); }
    if (event.type === 'fail') {
      audio.play('hurt'); hitstop = 5; shake = 9; spawnParticles(cx, cy, '#ff6474', 24, 180);
      if (!activeDaily) setBest(currentLevel.id || 'custom', world.score);
      report('gameOver', { score: dailyScore(), progress: progressValue() }); showResult(false);
    }
    if (event.type === 'complete') {
      audio.play('win'); shake = 5; spawnParticles(cx, cy, '#ffbd59', 32, 190);
      if (activeDaily) markDailyComplete(activeDaily, dailyScore(), world.frame);
      else {
        setBest(currentLevel.id || 'custom', world.score);
        if (currentOfficial >= 0) { completed[currentLevel.id] = true; try { localStorage.setItem(COMPLETE_KEY, JSON.stringify(completed)); } catch { /* Optional. */ } }
      }
      if (!progressReported) reportProgress();
      report('complete', { score: dailyScore(), progress: 100, ...(activeDaily ? { daily: { date: activeDaily.date, seed: activeDaily.seed, streak: calculateStreak(dailyProgress.dates, activeDaily.date) } } : {}) }); showResult(true);
    }
  }
}
function currentInput() {
  if (replayFrames) {
    if (replayIndex >= replayFrames.length) { replayFrames = null; toast('参考输入已播放完毕'); }
    else return maskInput(replayFrames[replayIndex++]);
  }
  const input = { left: keys.has('left'), right: keys.has('right'), down: keys.has('down'), jump: keys.has('jump') };
  for (const pulse of virtualPulses) if (pulse.frames > 0) input[pulse.action] = true;
  return input;
}
function update(dt) {
  visualFrame++;
  if (mode === 'play' && world && !paused) {
    if (hitstop > 0) { hitstop--; updateFX(dt); updateHUD(); return; }
    const events = world.step(currentInput());
    for (let i = virtualPulses.length - 1; i >= 0; i--) if (--virtualPulses[i].frames <= 0) virtualPulses.splice(i, 1);
    handleEvents(events); updateFX(dt); audio.update(dt); updateHUD();
  } else updateFX(dt);
}
function updateHUD() {
  if (!world) return;
  text('hud-level', currentLevel.name); text('hud-score', String(dailyScore()).padStart(6, '0'));
  text('hud-coins', `${world.coinCount}/${world.coins.length}`); text('hud-time', (world.frame / 60).toFixed(2).padStart(5, '0'));
  text('hud-hint', currentLevel.hint || '抵达终点门'); text('hud-state', paused ? '已暂停' : world.status === 'playing' ? (replayFrames ? '参考回放' : '运行中') : world.status === 'complete' ? '已完成' : '已失败');
}

function togglePause(force) {
  if (mode !== 'play' || !world || world.status !== 'playing') return false;
  paused = force === undefined ? !paused : !!force; clearInputs(); text('hud-state', paused ? '已暂停' : '运行中');
  $('pause-btn').textContent = paused ? '▶' : 'Ⅱ'; $('pause-btn').setAttribute('aria-label', paused ? '继续' : '暂停'); return paused;
}
function clearInputs() { keys.clear(); virtualPulses.length = 0; touchPointers.clear(); document.querySelectorAll('.touch-key.active').forEach(el => el.classList.remove('active')); }
function normalizeCode(code) {
  const map = {
    ArrowLeft: 'left', KeyA: 'left', a: 'left', left: 'left', ArrowRight: 'right', KeyD: 'right', d: 'right', right: 'right',
    ArrowDown: 'down', KeyS: 'down', s: 'down', down: 'down', ArrowUp: 'jump', KeyW: 'jump', w: 'jump', Space: 'jump', ' ': 'jump', jump: 'jump'
  };
  return map[code] || null;
}
function press(...codes) {
  let accepted = false;
  for (const code of codes.flat()) {
    const action = normalizeCode(code);
    if (action) { virtualPulses.push({ action, frames: 12 }); accepted = true; }
    else if (code === 'KeyP' || code === 'p') { togglePause(); accepted = true; }
    else if (code === 'KeyR' || code === 'r') { restart(); accepted = true; }
    else if (code === 'KeyM' || code === 'm') { updateMuteButton(audio.toggleMute()); accepted = true; }
  }
  return accepted;
}
function updateMuteButton(muted = audio.muted) { $('mute-btn').textContent = muted ? '×' : '♪'; $('mute-btn').title = muted ? '取消静音（M）' : '静音（M）'; $('mute-btn').setAttribute('aria-label', muted ? '取消静音' : '静音'); }

// Static blueprint grid and terrain layers are pre-rendered offscreen.
const background = document.createElement('canvas'); background.width = WIDTH; background.height = HEIGHT;
const bg = background.getContext('2d');
bg.fillStyle = '#06151d'; bg.fillRect(0, 0, WIDTH, HEIGHT);
bg.strokeStyle = 'rgba(65,145,157,.105)'; bg.lineWidth = 1;
for (let x = 0; x <= WIDTH; x += TILE) { bg.beginPath(); bg.moveTo(x + .5, 0); bg.lineTo(x + .5, HEIGHT); bg.stroke(); }
for (let y = 0; y <= HEIGHT; y += TILE) { bg.beginPath(); bg.moveTo(0, y + .5); bg.lineTo(WIDTH, y + .5); bg.stroke(); }
bg.strokeStyle = 'rgba(77,232,225,.08)';
for (let x = 0; x <= WIDTH; x += TILE * 5) { bg.beginPath(); bg.moveTo(x + .5, 0); bg.lineTo(x + .5, HEIGHT); bg.stroke(); }
for (let y = 0; y <= HEIGHT; y += TILE * 5) { bg.beginPath(); bg.moveTo(0, y + .5); bg.lineTo(WIDTH, y + .5); bg.stroke(); }
bg.fillStyle = 'rgba(77,232,225,.22)'; bg.font = '9px ui-monospace,monospace';
for (let x = 0; x < COLS; x += 5) bg.fillText(String(x).padStart(2, '0'), x * TILE + 3, 11);
const terrain = document.createElement('canvas'); terrain.width = WIDTH; terrain.height = HEIGHT;
const terrainCtx = terrain.getContext('2d'); let terrainKey = '';
function rebuildTerrain(level) {
  const key = level.tiles.join('|'); if (key === terrainKey) return; terrainKey = key; terrainCtx.clearRect(0, 0, WIDTH, HEIGHT);
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const ch = level.tiles[y][x], px = x * TILE, py = y * TILE;
    if (ch === '#' || ch === 'C') {
      terrainCtx.fillStyle = ch === 'C' ? '#102b37' : '#173b48'; terrainCtx.fillRect(px, py, TILE, TILE);
      terrainCtx.fillStyle = ch === 'C' ? '#183542' : '#20515d'; terrainCtx.fillRect(px + 2, py + 3, TILE - 4, TILE - 5);
      terrainCtx.strokeStyle = ch === 'C' ? '#35505a' : '#2c5a65'; terrainCtx.strokeRect(px + .5, py + .5, TILE - 1, TILE - 1);
      if (y === 0 || !['#', 'C'].includes(level.tiles[y - 1][x])) { terrainCtx.fillStyle = ch === 'C' ? '#70909a' : '#4b8d97'; terrainCtx.fillRect(px, py, TILE, 2); }
      terrainCtx.fillStyle = '#0a2029'; terrainCtx.fillRect(px + 5, py + 7, 2, 2); terrainCtx.fillRect(px + TILE - 7, py + TILE - 7, 2, 2);
    } else if (ch === '/' || ch === '\\') {
      terrainCtx.beginPath();
      if (ch === '/') { terrainCtx.moveTo(px, py + TILE); terrainCtx.lineTo(px + TILE, py); terrainCtx.lineTo(px + TILE, py + TILE); }
      else { terrainCtx.moveTo(px, py); terrainCtx.lineTo(px, py + TILE); terrainCtx.lineTo(px + TILE, py + TILE); }
      terrainCtx.closePath(); terrainCtx.fillStyle = '#173b48'; terrainCtx.fill(); terrainCtx.strokeStyle = '#4b8d97'; terrainCtx.lineWidth = 2;
      terrainCtx.beginPath(); if (ch === '/') { terrainCtx.moveTo(px, py + TILE); terrainCtx.lineTo(px + TILE, py); } else { terrainCtx.moveTo(px, py); terrainCtx.lineTo(px + TILE, py + TILE); } terrainCtx.stroke();
    } else if (ch === '=') {
      terrainCtx.fillStyle = '#174d57'; terrainCtx.fillRect(px, py + 4, TILE, 5); terrainCtx.fillStyle = '#4de8e1'; terrainCtx.fillRect(px, py + 3, TILE, 2);
      terrainCtx.strokeStyle = '#26727a'; terrainCtx.beginPath(); terrainCtx.moveTo(px + 6, py + 11); terrainCtx.lineTo(px + 12, py + 15); terrainCtx.lineTo(px + 18, py + 11); terrainCtx.stroke();
    }
  }
}
function drawEntity(e, alive = true) {
  if (!alive) return;
  const x = e.x * TILE, y = e.y * TILE;
  ctx.save();
  if (e.type === 'spawn') {
    ctx.strokeStyle = '#4de8e1'; ctx.setLineDash([3, 3]); ctx.strokeRect(x + 3.5, y + 2.5, 17, 21); ctx.setLineDash([]);
    ctx.fillStyle = '#4de8e1'; ctx.font = '9px ui-monospace,monospace'; ctx.fillText('S', x + 9, y + 15);
  } else if (e.type === 'goal') {
    const glow = 0.55 + Math.sin(visualFrame * .06) * .15;
    ctx.fillStyle = `rgba(255,189,89,${glow})`; ctx.fillRect(x + 4, y - 19, 16, 43);
    ctx.fillStyle = '#13242a'; ctx.fillRect(x + 7, y - 15, 10, 39); ctx.strokeStyle = '#ffbd59'; ctx.strokeRect(x + 3.5, y - 20.5, 17, 45);
    ctx.fillStyle = '#ffbd59'; ctx.beginPath(); ctx.moveTo(x + 9, y - 12); ctx.lineTo(x + 16, y - 8); ctx.lineTo(x + 9, y - 4); ctx.fill();
  } else if (e.type === 'coin') {
    const squish = .35 + Math.abs(Math.sin(visualFrame * .07 + e.x)) * .65;
    ctx.translate(x + 12, y + 12); ctx.scale(squish, 1); ctx.fillStyle = '#ffbd59'; ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffe2a5'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.stroke();
  } else if (e.type === 'spike') {
    ctx.fillStyle = '#ff6474'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x + i * 8, y + TILE); ctx.lineTo(x + i * 8 + 4, y + 8); ctx.lineTo(x + i * 8 + 8, y + TILE); ctx.fill(); }
    ctx.fillStyle = '#792e3c'; ctx.fillRect(x, y + TILE - 3, TILE, 3);
  } else if (e.type === 'spring') {
    ctx.strokeStyle = '#ffbd59'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 4, y + TILE); ctx.lineTo(x + 18, y + 18); ctx.lineTo(x + 5, y + 13); ctx.lineTo(x + 18, y + 8); ctx.stroke();
    ctx.fillStyle = '#ffbd59'; ctx.fillRect(x + 2, y + 5, 20, 4); ctx.fillStyle = '#7c5830'; ctx.fillRect(x + 2, y + 22, 20, 2);
  } else if (e.type === 'enemy') {
    ctx.fillStyle = '#b84d76'; ctx.fillRect(x + 2, y + 7, 20, 15); ctx.fillStyle = '#e7789b'; ctx.fillRect(x + 4, y + 4, 16, 12);
    ctx.fillStyle = '#101b24'; ctx.fillRect(x + (e.dir > 0 ? 13 : 6), y + 8, 4, 4); ctx.strokeStyle = '#e7789b'; ctx.beginPath(); ctx.moveTo(x + 12, y + 4); ctx.lineTo(x + 12, y); ctx.stroke();
  } else if (e.type === 'portalA' || e.type === 'portalB') {
    const color = e.type === 'portalA' ? '#55aaff' : '#ffbd59';
    ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x + 12, y + 5, 8, 18, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = .25; ctx.fillStyle = color; ctx.fill(); ctx.globalAlpha = 1; ctx.fillStyle = color; ctx.font = 'bold 10px ui-monospace,monospace'; ctx.fillText(e.type === 'portalA' ? 'A' : 'B', x + 9, y + 9);
  }
  ctx.restore();
}
function drawPlayer(p) {
  ctx.save(); ctx.translate(Math.round(p.x + p.w / 2), Math.round(p.y + p.h / 2)); ctx.scale(p.facing || 1, 1);
  const airborne = !p.grounded; ctx.fillStyle = '#4de8e1'; ctx.fillRect(-7, -9, 14, 14); ctx.fillStyle = '#a4fff8'; ctx.fillRect(-5, -7, 10, 5);
  ctx.fillStyle = '#09222a'; ctx.fillRect(1, -6, 3, 3); ctx.fillStyle = '#ffbd59'; ctx.fillRect(-9, -2, 4, 7);
  ctx.fillStyle = '#238e96'; if (airborne) { ctx.fillRect(-7, 5, 5, 5); ctx.fillRect(2, 4, 5, 7); } else { ctx.fillRect(-7, 5, 5, 6); ctx.fillRect(2, 5, 5, 6); }
  ctx.restore();
}
function render() {
  const level = mode === 'editor' ? editor.level : currentLevel; if (!level) return;
  rebuildTerrain(level); ctx.save();
  const sx = shake ? Math.sin(visualFrame * 2.17) * Math.min(8, shake) : 0, sy = shake ? Math.cos(visualFrame * 1.71) * Math.min(6, shake * .6) : 0;
  ctx.translate(sx, sy); ctx.drawImage(background, -8, -8); ctx.drawImage(terrain, 0, 0);
  if (mode === 'play' && activeDaily) {
    const tint = activeDaily.modifier.theme === 'amber' ? 'rgba(255,189,89,.035)' : activeDaily.modifier.theme === 'violet' ? 'rgba(199,160,255,.05)' : 'rgba(77,232,225,.025)';
    ctx.fillStyle = tint; ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.strokeStyle = activeDaily.modifier.accent; ctx.lineWidth = 3; ctx.strokeRect(1.5, 1.5, WIDTH - 3, HEIGHT - 3);
  }
  if (mode === 'editor') {
    ctx.strokeStyle = 'rgba(77,232,225,.11)'; ctx.lineWidth = 1;
    for (let x = 0; x <= COLS; x++) { ctx.beginPath(); ctx.moveTo(x * TILE + .5, 0); ctx.lineTo(x * TILE + .5, HEIGHT); ctx.stroke(); }
    for (let y = 0; y <= ROWS; y++) { ctx.beginPath(); ctx.moveTo(0, y * TILE + .5); ctx.lineTo(WIDTH, y * TILE + .5); ctx.stroke(); }
  }
  const playingWorld = mode === 'play' && world;
  for (const e of level.entities) {
    let alive = true;
    if (playingWorld && e.type === 'coin') {
      const index = level.entities.filter(other => other.type === 'coin').indexOf(e); alive = !!world.coins[index]?.alive;
    }
    if (playingWorld && e.type === 'enemy') {
      const index = level.entities.filter(other => other.type === 'enemy').indexOf(e); alive = !!world.enemies[index]?.alive;
    }
    if (e.type !== 'enemy' || !playingWorld) drawEntity(e, alive);
  }
  if (playingWorld) for (const enemy of world.enemies) if (enemy.alive) {
    const source = { type: 'enemy', x: enemy.x / TILE - 2 / TILE, y: (enemy.y + 18) / TILE - 1, dir: enemy.dir };
    drawEntity(source, true);
  }
  if (playingWorld) drawPlayer(world.player);
  else if (mode === 'editor') {
    const spawn = level.entities.find(e => e.type === 'spawn');
    if (spawn) drawPlayer({ x: spawn.x * TILE + 4, y: (spawn.y + 1) * TILE - 22, grounded: true, facing: 1 });
  }
  for (const p of particles) if (p.alive) { ctx.globalAlpha = Math.max(0, p.life / p.max); ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, p.size, p.size); }
  ctx.globalAlpha = 1;
  if (mode === 'editor') {
    const selected = editor.selectedEntity();
    if (selected) { ctx.strokeStyle = '#ffbd59'; ctx.lineWidth = 2; ctx.strokeRect(selected.x * TILE + 1, selected.y * TILE + 1, TILE - 2, TILE - 2); }
    if (editor.hover) { ctx.strokeStyle = 'rgba(77,232,225,.8)'; ctx.lineWidth = 1; ctx.strokeRect(editor.hover.x * TILE + .5, editor.hover.y * TILE + .5, TILE - 1, TILE - 1); }
  }
  ctx.restore();
  if (paused && mode === 'play') {
    ctx.fillStyle = 'rgba(3,12,18,.68)'; ctx.fillRect(0, 0, WIDTH, HEIGHT); ctx.textAlign = 'center'; ctx.fillStyle = '#e8f6f4'; ctx.font = 'bold 28px "Microsoft YaHei",sans-serif'; ctx.fillText('蓝图已暂停', WIDTH / 2, HEIGHT / 2 - 8);
    ctx.fillStyle = '#83a6ad'; ctx.font = '13px "Microsoft YaHei",sans-serif'; ctx.fillText('按 P 或点击右上角继续', WIDTH / 2, HEIGHT / 2 + 24); ctx.textAlign = 'left';
  }
}

function frame(now) {
  requestAnimationFrame(frame);
  const delta = Math.min(0.1, Math.max(0, (now - lastTime) / 1000)); lastTime = now;
  if (noAuto || document.hidden) { accumulator = 0; return; }
  accumulator += delta; let steps = 0;
  while (accumulator >= DT && steps < 6) { update(DT); accumulator -= DT; steps++; }
  if (steps === 6) accumulator = 0;
  render();
}
document.addEventListener('visibilitychange', () => { accumulator = 0; lastTime = performance.now(); clearInputs(); });

function saveSlot(index, level = editor.level, name = level?.name) {
  if (![0, 1, 2].includes(index)) throw new Error('存档槽编号须为 0、1、2');
  const checked = validateLevel(level, { allowRef: false }); const slots = readSlots();
  slots[index] = { name: String(name || checked.name).slice(0, 24), updated: new Date().toISOString(), level: cloneLevel(checked) };
  if (!writeSlots(slots)) throw new Error('浏览器拒绝了本地存储写入'); audio.play('save'); return slots[index];
}
function renameSlot(index, name) {
  const clean = String(name || '').replace(/[\u0000-\u001f]/g, '').slice(0, 24); if (!clean) throw new Error('存档名称不能为空');
  const slots = readSlots(); if (!slots[index]) throw new Error('这个存档槽还是空的');
  slots[index].name = clean; slots[index].level.name = clean; writeSlots(slots); return slots[index];
}
function deleteSlot(index) { const slots = readSlots(); if (!slots[index]) return false; slots[index] = null; writeSlots(slots); return true; }
function openSlots() {
  const slots = readSlots();
  showModal('本地存档槽', `<p class="modal-note">三个独立槽位，仅存于当前浏览器。键名前缀为 <b>lfw</b>；保存前会检查数据结构。</p><div class="slot-list">${slots.map((slot, i) => slot ? `<div class="slot"><div><h3>${i + 1}. ${escapeHTML(slot.name)}</h3><p>${escapeHTML(slot.updated || '')} · ${slot.level.entities.length} 个实体</p></div><div class="slot-buttons"><button class="small primary" data-slot="load" data-index="${i}">载入</button><button class="small" data-slot="save" data-index="${i}">覆盖</button><button class="small" data-slot="rename" data-index="${i}">重命名</button><button class="small danger" data-slot="delete" data-index="${i}">删除</button></div></div>` : `<div class="slot empty"><span>${i + 1}. 空槽位</span><button class="small primary" data-slot="save" data-index="${i}">保存当前蓝图</button></div>`).join('')}</div>`);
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
function exportBlueprint() {
  try {
    const level = validateLevel(editor.level, { allowRef: false }), code = encodeLevel(level);
    showModal('导出 / 分享蓝图', `<p class="modal-note">严格格式：<b>LGW1-leapforge-载荷-4位校验</b>。包含完整地形、实体与物理参数；不包含存档或最佳分。</p><textarea class="code-area" id="export-code" readonly>${code}</textarea><div class="modal-actions"><button class="primary" id="copy-code">复制分享码</button></div>`);
    $('copy-code').addEventListener('click', async () => {
      const area = $('export-code'); area.select();
      try { if (navigator.clipboard) await navigator.clipboard.writeText(code); else document.execCommand('copy'); toast('分享码已复制'); }
      catch { toast('复制被浏览器拦截，请手动复制文本', true); }
    });
  } catch (error) { toast(error.message, true); }
}
function importBlueprint() {
  showModal('导入蓝图', `<p class="modal-note">粘贴完整分享码。命名空间、载荷、校验和、UTF-8 与规范 JSON 都会严格检查。</p><textarea class="code-area" id="import-code" placeholder="LGW1-leapforge-..."></textarea><div class="validation-box hidden" id="import-error"></div><div class="modal-actions"><button class="primary" id="import-confirm">解码并载入工坊</button></div>`);
  $('import-confirm').addEventListener('click', () => {
    try { const level = decodeLevel($('import-code').value); closeModal(); enterEditor(level); toast(`已导入“${level.name}”`); }
    catch (error) { const el = $('import-error'); el.textContent = error.message; el.classList.remove('hidden'); el.classList.add('bad'); }
  });
}

function bindClick(id, fn) { $(id).addEventListener('click', event => { if (event.isTrusted) audio.unlock(); audio.play('click'); fn(event); }); }
bindClick('brand-home', showTitle); bindClick('nav-title', showTitle); bindClick('nav-levels', openLevels); bindClick('open-levels', openLevels); bindClick('close-levels', showTitle);
bindClick('quick-start', () => loadLevel(OFFICIAL_LEVELS[0], { officialIndex: 0 }));
bindClick('daily-start', () => startDaily());
bindClick('platform-share', () => { if (typeof window.dp_share === 'function') window.dp_share(getBest()); else toast('当前浏览器不支持平台分享', true); });
bindClick('open-editor', () => enterEditor(createEmptyLevel())); bindClick('nav-editor', () => enterEditor(mode === 'play' ? currentLevel : editor.level || createEmptyLevel()));
bindClick('pause-btn', () => togglePause()); bindClick('mute-btn', () => updateMuteButton(audio.toggleMute()));
bindClick('test-btn', testBlueprint); bindClick('side-test-btn', testBlueprint); bindClick('restart-btn', restart); bindClick('result-restart', restart); bindClick('replay-btn', startReplay);
bindClick('back-editor-btn', () => enterEditor()); bindClick('result-editor', () => enterEditor());
bindClick('result-title-btn', showTitle); bindClick('result-next', () => { if (!activeDaily && currentOfficial >= 0 && currentOfficial < OFFICIAL_LEVELS.length - 1) loadLevel(OFFICIAL_LEVELS[currentOfficial + 1], { officialIndex: currentOfficial + 1 }); });
bindClick('undo-btn', () => editor.undo()); bindClick('redo-btn', () => editor.redo());
bindClick('validate-btn', () => { $('validation-text').textContent = '正在用真实物理搜索粗粒度路线…'; const result = editor.validate(); lastValidationRef = result.ok && result.ref ? result.ref : null; validationMessage(result); toast(result.message, !result.ok); });
bindClick('save-btn', openSlots); bindClick('export-btn', exportBlueprint); bindClick('import-btn', importBlueprint);
bindClick('new-btn', () => { lastValidationRef = null; enterEditor(createEmptyLevel()); toast('已创建空白蓝图，地面与起终点已就位'); });
bindClick('modal-close', closeModal); $('modal-backdrop').addEventListener('pointerdown', event => { if (event.target === $('modal-backdrop')) closeModal(); });
$('tools').querySelectorAll('[data-tool]').forEach(button => bindClick(button.id || (button.id = `tool-${button.dataset.tool.replace(/[^a-z0-9]/gi, m => m.charCodeAt(0))}`), () => {
  editor.setTool(button.dataset.tool); $('tools').querySelectorAll('[data-tool]').forEach(el => el.classList.toggle('active', el === button));
}));
for (const key of ['gravity', 'jump', 'speed']) {
  $(`${key}-input`).addEventListener('input', () => { $(`${key}-value`).textContent = $(`${key}-input`).value; });
  $(`${key}-input`).addEventListener('change', () => editor.setPhysics({ gravity: $('gravity-input').value, jump: $('jump-input').value, speed: $('speed-input').value }));
}
$('level-name').addEventListener('change', () => editor.rename($('level-name').value)); $('level-hint').addEventListener('change', () => editor.setHint($('level-hint').value));
$('enemy-dir').addEventListener('change', () => editor.updateSelected({ dir: $('enemy-dir').value }));
$('enemy-range').addEventListener('input', () => $('enemy-range-value').textContent = `${$('enemy-range').value} 格`); $('enemy-range').addEventListener('change', () => editor.updateSelected({ range: $('enemy-range').value }));
$('spring-power').addEventListener('input', () => $('spring-power-value').textContent = $('spring-power').value); $('spring-power').addEventListener('change', () => editor.updateSelected({ power: $('spring-power').value }));

window.addEventListener('keydown', event => {
  const action = normalizeCode(event.code);
  if (action && (mode === 'play' || mode === 'editor')) { event.preventDefault(); if (mode === 'play') keys.add(action); }
  if (!event.repeat) {
    if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') { if (mode === 'play') keys.add('jump'); }
    if (event.code === 'KeyP') togglePause(); if (event.code === 'KeyM') updateMuteButton(audio.toggleMute()); if (event.code === 'KeyR' && mode === 'play') restart();
    if (event.code === 'Escape') { if (!$('modal-backdrop').classList.contains('hidden')) closeModal(); else if (mode === 'play' && testing) enterEditor(); else if (mode !== 'title') showTitle(); }
    if (mode === 'editor' && (event.ctrlKey || event.metaKey) && event.code === 'KeyZ') { event.preventDefault(); if (event.shiftKey) editor.redo(); else editor.undo(); }
    if (mode === 'editor' && (event.ctrlKey || event.metaKey) && event.code === 'KeyY') { event.preventDefault(); editor.redo(); }
  }
  if (event.isTrusted) audio.unlock();
});
window.addEventListener('keyup', event => { const action = normalizeCode(event.code); if (action) keys.delete(action); });
window.addEventListener('blur', clearInputs);
for (const button of document.querySelectorAll('.touch-key')) {
  button.addEventListener('pointerdown', event => {
    event.preventDefault(); if (event.isTrusted) audio.unlock(); const action = button.dataset.key;
    touchPointers.set(event.pointerId, { action, button }); keys.add(action); button.classList.add('active');
    try { button.setPointerCapture(event.pointerId); } catch { /* Optional. */ }
  });
  const release = event => {
    const held = touchPointers.get(event.pointerId); if (!held) return; touchPointers.delete(event.pointerId); held.button.classList.remove('active');
    if (![...touchPointers.values()].some(v => v.action === held.action)) keys.delete(held.action);
  };
  button.addEventListener('pointerup', release); button.addEventListener('pointercancel', release); button.addEventListener('lostpointercapture', release);
}

const G = {
  err: window.__BOOTERR,
  step: (n = 60, dt = DT) => { for (let i = 0; i < n; i++) { update(DT); render(); } },
  upd: (n = 30, dt = DT) => { for (let i = 0; i < n; i++) update(DT); },
  press,
  setNoAuto: value => { noAuto = !!value; accumulator = 0; lastTime = performance.now(); audio.setNoAuto(noAuto); document.body.classList.toggle('no-auto', noAuto); if (noAuto) clearInputs(); },
  setReportTarget: fn => { reportTarget = typeof fn === 'function' ? fn : null; },
  report,
  reports,
  state: () => ({
    mode, paused, noAuto, testing, currentOfficial, level: cloneLevel(currentLevel),
    score: dailyScore(), baseScore: world?.score || 0, coins: world?.coinCount || 0, frame: world?.frame || 0,
    status: world?.status || 'none', player: world ? { ...world.player } : null,
    hitstop, shake, replaying: !!replayFrames, audio: audio.state(), best: activeDaily ? (dailyBestMap[activeDaily.date]?.score || 0) : getBest(),
    daily: copyVariant(activeDaily), dailyStreak: calculateStreak(dailyProgress.dates, utcToday())
  }),
  load: (levelOrIndex = 0, options = {}) => loadLevel(typeof levelOrIndex === 'number' ? OFFICIAL_LEVELS[levelOrIndex] : levelOrIndex, { ...options, officialIndex: typeof levelOrIndex === 'number' ? levelOrIndex : (options.officialIndex ?? -1) }),
  restart, test: testBlueprint, showTitle, openLevels, openEditor: enterEditor, togglePause,
  editor,
  share: { encode: encodeLevel, decode: decodeLevel },
  daily: {
    seedFromDate, getVariant, prng: dailyPRNG, start: startDaily, today: utcToday,
    addUTCDate, recentDates, calculateStreak,
    state: () => ({ active: copyVariant(activeDaily), dates: [...dailyProgress.dates], best: JSON.parse(JSON.stringify(dailyBestMap)), streak: calculateStreak(dailyProgress.dates, utcToday()) }),
    calendar: (date = utcToday()) => recentDates(date, 7).map(day => ({ date: day, complete: dailyProgress.dates.includes(day) })),
    reload: () => { dailyProgress = loadDailyProgress(); dailyBestMap = loadDailyBest(); renderDailyPanel(); }
  },
  storage: { getBest, setBest, loadBest: () => { bestMap = loadBestMap(); updateBestLabels(); return { ...bestMap }; }, reloadAll: () => { bestMap = loadBestMap(); completed = loadCompleted(); dailyProgress = loadDailyProgress(); dailyBestMap = loadDailyBest(); try { audio.muted = localStorage.getItem('lfw.mute') === '1'; } catch { audio.muted = false; } updateMuteButton(); updateBestLabels(); renderDailyPanel(); }, readSlots, saveSlot, renameSlot, deleteSlot },
  audio,
  validateOfficial: validateOfficialLevels,
  reachability: (level, options) => findReachability(level, options),
  replay: (level, ref) => replayReference(level, ref),
  setPlayer: (x, y, extra = {}) => { if (!world) return false; Object.assign(world.player, { x, y }, extra); return true; },
  forceWin: () => { if (!world || world.status !== 'playing') return false; world.player.x = world.goal.x; world.player.y = world.goal.y + world.goal.h - world.player.h; update(DT); render(); return world.status === 'complete'; },
  forceFail: () => { if (!world || world.status !== 'playing') return false; world.events = []; world.fail('调试触发失败'); handleEvents(world.events); render(); return true; },
  clearInputs,
  touchBound: true,
  bridge: { share: score => window.dp_share?.(score), home: () => window.clickMore?.(), names: () => ({ clickMore: typeof window.clickMore, dp_share: typeof window.dp_share, play68_share: typeof window.play68_share }) },
  version: '1.1.0'
};
window.G = G;
updateMuteButton(); updateBestLabels(); syncInspector(); showTitle(); render();
report('ready', { game: 'leapforge-workshop' });
requestAnimationFrame(frame);

const params = new URLSearchParams(location.search);
try {
  if (params.get('code')) enterEditor(decodeLevel(params.get('code')));
  if (params.has('daily')) startDaily(params.get('daily'));
  if (params.get('shot') === 'editor') { enterEditor(OFFICIAL_LEVELS[9]); editor.setTool('select'); }
  if (params.get('shot') === 'play') loadLevel(OFFICIAL_LEVELS[9], { officialIndex: 9 });
  if (params.get('autotest') === '1') queueMicrotask(() => runAutotest(G));
} catch (error) { window.__BOOTERR.push(String(error.message || error)); showTitle(); toast(error.message, true); }
