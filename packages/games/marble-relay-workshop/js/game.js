// Marble Relay Workshop — Canvas shell, UI, input, storage, reports and debug API.
import { WIDTH, HEIGHT, DT, GOAL_TYPES, Machine, createEmptyLevel, cloneLevel, validateLevel, simulateMachine } from './physics.js';
import { OFFICIAL_LEVELS, validateOfficialLevels } from './levels.js';
import { MarbleEditor } from './editor.js';
import { encodeLevel, decodeLevel } from './share.js';
import { MarbleAudio } from './audio.js';
import { runAutotest } from './autotest.js';
import {
  seedFromDate, getVariant, dailyPRNG, utcToday, addUTCDate,
  recentDates, calculateStreak, isValidUTCDate
} from './daily.js';

const $ = id => document.getElementById(id), canvas = $('game'), ctx = canvas.getContext('2d');
const audio = new MarbleAudio(), reports = [], particles = Array.from({ length: 200 }, () => ({ alive: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, max: 1, color: '#43d7c6', size: 2 }));
let particleCursor = 0, visualFrame = 0, mode = 'title', machine = null, currentLevel = cloneLevel(OFFICIAL_LEVELS[0]);
let currentOfficial = -1, testing = false, running = false, paused = false, noAuto = false, reportTarget = null, progressReported = false, activeDaily = null;
let hitstop = 0, shake = 0, accumulator = 0, lastTime = performance.now(), toastFrames = 0, terminalHandled = false;
let chainEvents = [], modalAction = null;
const BEST_KEY = 'mrw.best', SLOTS_KEY = 'mrw.slots', COMPLETE_KEY = 'mrw.completed';
const DAILY_KEY = 'mrw.daily', DAILY_BEST_KEY = 'mrw.dailyBest';
let bestMap = loadBestMap(), completed = loadCompleted();
let dailyProgress = loadDailyProgress(), dailyBestMap = loadDailyBest();

function safeParse(text, fallback) { try { return JSON.parse(text); } catch { return fallback; } }
function cleanRecord(value) {
  if (Number.isInteger(value) && value >= 0) return { score: value, frames: 0, marbles: 0 };
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const score = value.score, frames = value.frames, marbles = value.marbles;
  if (![score, frames, marbles].every(Number.isInteger) || score < 0 || score > 999999999 || frames < 0 || marbles < 0) return null;
  return { score, frames, marbles };
}
function loadBestMap() {
  try {
    const raw = safeParse(localStorage.getItem(BEST_KEY) || '{}', {}), out = {}; if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    for (const [id, value] of Object.entries(raw)) if (/^[A-Za-z0-9_-]{1,40}$/.test(id)) { const record = cleanRecord(value); if (record) out[id] = record; }
    return out;
  } catch { return {}; }
}
function loadCompleted() { try { const value = safeParse(localStorage.getItem(COMPLETE_KEY) || '{}', {}); return value && typeof value === 'object' && !Array.isArray(value) ? value : {}; } catch { return {}; } }
function persistBest() { try { localStorage.setItem(BEST_KEY, JSON.stringify(bestMap)); } catch { /* Keep the in-memory record. */ } }
function getRecord(id = currentLevel?.id || 'custom') { return bestMap[id] || { score: 0, frames: 0, marbles: 0 }; }
function getBest(id) { return getRecord(id).score; }
function setBest(id, value, frames = 0, marbles = 0) {
  if (!/^[A-Za-z0-9_-]{1,40}$/.test(id)) return false;
  const next = cleanRecord(typeof value === 'object' ? value : { score: Math.floor(Number(value) || 0), frames, marbles }); if (!next) return false;
  const old = getRecord(id), improved = next.score > old.score || (next.score === old.score && next.score > 0 && (!old.frames || (next.frames > 0 && next.frames < old.frames)));
  if (!improved) return false; bestMap[id] = next; persistBest(); updateBestLabels(); return true;
}
function cloneBest(map) { return Object.fromEntries(Object.entries(map).map(([id, r]) => [id, { ...r }])); }
function updateBestLabels() {
  $('title-best').textContent = String(Object.values(bestMap).reduce((m, r) => Math.max(m, r.score), 0));
  $('title-completed').textContent = `${OFFICIAL_LEVELS.filter(l => completed[l.id]).length} / 20`;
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
      if (![entry.score, entry.frames, entry.marbles].every(Number.isInteger) || entry.score < 0 || entry.frames < 1 || entry.marbles < 1) continue;
      out[date] = {
        score: entry.score, frames: entry.frames, marbles: entry.marbles,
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
function baseScore() { return machine?.score() || 0; }
function dailyScore() { return Math.round(baseScore() * (activeDaily?.modifier.scoreMultiplier || 1)); }
function markDailyComplete(variant, score) {
  // Only Machine's real all-goals won state for the selected official may write daily records.
  if (!variant || machine?.status !== 'won' || currentOfficial !== variant.levelIndex || currentLevel.id !== variant.levelId) return false;
  if (!dailyProgress.dates.includes(variant.date)) dailyProgress.dates = [...dailyProgress.dates, variant.date].sort();
  const previous = dailyBestMap[variant.date];
  if (!previous || score > previous.score || (score === previous.score && machine.frame < previous.frames)) {
    dailyBestMap[variant.date] = {
      score, frames: machine.frame, marbles: machine.released,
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
  text('daily-par', `挑战目标 ${variant.modifier.targetSeconds.toFixed(1)} 秒 · 物理与必需事件不变`);
  text('daily-streak', calculateStreak(dailyProgress.dates, today)); text('daily-total', dailyProgress.dates.length);
  const best = dailyBestMap[today]; text('daily-best', best ? `${best.score} 分 / ${(best.frames / 60).toFixed(1)} 秒` : '—');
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
  panel.textContent = `每日挑战 · ${activeDaily.date} UTC · SEED ${activeDaily.seedHex} · 第 ${activeDaily.levelNumber} 机关「${activeDaily.levelName}」 · ${activeDaily.modifier.label} · 目标 ${activeDaily.modifier.targetSeconds.toFixed(1)} 秒 · 每日最佳 ${best ? `${best.score} 分` : '—'}`;
}
function startDaily(dateStr = utcToday()) {
  const variant = getVariant(dateStr);
  loadLevel(OFFICIAL_LEVELS[variant.levelIndex], { officialIndex: variant.levelIndex, daily: variant });
  startRun(); toast(`每日挑战 ${variant.date}：${variant.modifier.label}`);
  return copyVariant(variant);
}

function report(kind, payload = {}) {
  const frame = { kind, ...payload }; if (frame.score !== undefined) frame.score = Math.max(0, Math.floor(frame.score));
  reports.push(frame); if (reports.length > 400) reports.shift();
  try {
    if (reportTarget) reportTarget(frame);
    else if (window.parent !== window) window.parent.postMessage({ source: 'lightgame', type: 'lightgame:report', payload: frame }, '*');
  } catch { /* Reporting never interrupts mechanics. */ }
}
function progressValue() { return machine ? Math.round(machine.goalCount() / machine.goals.size * 100) : 0; }
function reportProgress() {
  if (!machine) return; report('progress', { score: dailyScore(), progress: progressValue(), goals: machine.goalCount(), frame: machine.frame }); progressReported = true;
}
function text(id, value) { const el = $(id), s = String(value); if (el.textContent !== s) el.textContent = s; }
function toast(message, error = false) { const el = $('toast'); el.textContent = message; el.classList.toggle('error', !!error); el.classList.add('show'); toastFrames = 180; }
function closeModal() { $('modal-backdrop').classList.add('hidden'); modalAction = null; }
function showModal(title, html) { $('modal-title').textContent = title; $('modal-content').innerHTML = html; $('modal-backdrop').classList.remove('hidden'); }
function escapeHTML(value) { return String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch])); }

const editor = new MarbleEditor(canvas, {
  onChange: level => { syncInspector(level); updateHistoryButtons(); },
  onSelect: () => syncSelection(),
  onValidate: () => validateEditor()
});
editor.load(createEmptyLevel());
function syncInspector(level = editor.level) {
  if (!level) return; $('level-name').value = level.name; $('level-hint').value = level.hint;
  $('gravity-input').value = level.settings.gravity; $('gravity-value').textContent = level.settings.gravity;
  $('speed-input').value = level.settings.speed; $('speed-value').textContent = `${Number(level.settings.speed).toFixed(2)}×`;
  $('maxframes-input').value = level.settings.maxFrames; $('marblelimit-input').value = level.settings.marbleLimit;
  text('hud-level', level.name); text('hud-hint', level.hint || '空格 / G 释放弹珠');
}
function updateHistoryButtons() { $('undo-btn').disabled = !editor.undoStack.length; $('redo-btn').disabled = !editor.redoStack.length; }
function inputField(label, prop, value, options = {}) {
  const type = options.type || 'number', attrs = `${options.step ? ` step="${options.step}"` : ''}${options.min !== undefined ? ` min="${options.min}"` : ''}${options.max !== undefined ? ` max="${options.max}"` : ''}`;
  return `<div class="field"><label>${label}</label><input type="${type}" data-prop="${prop}" ${type === 'number' ? 'data-number="1"' : ''} value="${escapeHTML(value)}"${attrs}></div>`;
}
function selectField(label, prop, value, options) {
  return `<div class="field"><label>${label}</label><select data-prop="${prop}">${options.map(([v, name]) => `<option value="${escapeHTML(v)}"${String(v) === String(value) ? ' selected' : ''}>${escapeHTML(name)}</option>`).join('')}</select></div>`;
}
function syncSelection() {
  const c = editor.selectedComponent(); $('selection-empty').classList.toggle('hidden', !!c); $('selection-controls').classList.toggle('hidden', !c); if (!c) return;
  const names = { source: '弹珠源', ramp: '斜坡', gear: '齿轮', belt: '传送带', trigger: '触发器', light: '点灯目标', target: '靶心目标', bin: '运输箱', gate: '频道闸门' };
  $('selected-label').value = `${names[c.type]} · ${c.id} · (${c.x}, ${c.y})`;
  let html = `<div class="field-row">${inputField('X 坐标', 'x', c.x)}${inputField('Y 坐标', 'y', c.y)}</div>`;
  if (c.type === 'source') html += `<div class="field-row">${inputField('初速 vx', 'vx', c.vx)}${inputField('初速 vy', 'vy', c.vy)}</div>`;
  if (c.type === 'ramp') html += inputField('线段长度', 'length', c.length, { min: 24, max: 420 }) + inputField('角度（°）', 'angle', c.angle, { min: -75, max: 75 });
  if (c.type === 'gear') {
    html += `<div class="field-row">${inputField('半径', 'r', c.r, { min: 12, max: 48 })}${inputField('转速 rad/s', 'speed', c.speed, { min: .2, max: 8, step: .1 })}</div>`;
    html += selectField('旋转方向', 'dir', c.dir, [[1, '顺时针 / 1'], [-1, '逆时针 / -1']]) + inputField('初始角度（°）', 'angle', c.angle, { min: -180, max: 180 });
    html += selectField('驱动皮带 link', 'link', c.link, [['', '不联接'], ...editor.level.components.filter(x => x.type === 'belt').map(x => [x.id, x.id])]);
  }
  if (c.type === 'belt') {
    html += `<div class="field-row">${inputField('长度', 'length', c.length, { min: 40, max: 420 })}${inputField('带速 px/s', 'speed', c.speed, { min: 10, max: 240 })}</div>`;
    html += inputField('角度（°）', 'angle', c.angle, { min: -35, max: 35 }) + selectField('输送方向', 'dir', c.dir, [[1, '沿线正方向'], [-1, '沿线反方向']]) + inputField('启动频道（空为常开）', 'channel', c.channel, { type: 'text' });
  }
  if (c.type === 'trigger') {
    html += inputField('感应半径', 'r', c.r, { min: 8, max: 30 }) + inputField('命名频道', 'channel', c.channel, { type: 'text' });
    html += selectField('主要执行器 link', 'link', c.link, [['', '请选择执行器'], ...editor.level.components.filter(x => ['light', 'belt', 'gate'].includes(x.type)).map(x => [x.id, `${x.id} / ${x.channel}`])]);
  }
  if (c.type === 'light') html += inputField('灯罩半径', 'r', c.r, { min: 10, max: 32 }) + inputField('接收频道', 'channel', c.channel, { type: 'text' });
  if (c.type === 'target') html += inputField('靶心半径', 'r', c.r, { min: 12, max: 42 });
  if (c.type === 'bin') html += `<div class="field-row">${inputField('宽度', 'w', c.w, { min: 42, max: 150 })}${inputField('高度', 'h', c.h, { min: 36, max: 120 })}</div>` + inputField('连续保持帧数', 'hold', c.hold, { min: 6, max: 180 });
  if (c.type === 'gate') html += inputField('闸门长度', 'length', c.length, { min: 30, max: 220 }) + inputField('角度（°）', 'angle', c.angle, { min: -180, max: 180 }) + inputField('开启频道', 'channel', c.channel, { type: 'text' });
  $('selected-fields').innerHTML = html;
  $('selected-fields').querySelectorAll('[data-prop]').forEach(input => input.addEventListener('change', () => {
    const value = input.dataset.number ? Number(input.value) : input.value; editor.updateSelected({ [input.dataset.prop]: value }); syncSelection();
  }));
  const rotatable = ['ramp', 'gear', 'belt'].includes(c.type); $('rotate-left').disabled = !rotatable; $('rotate-right').disabled = !rotatable;
}
function validationMessage(result) { const el = $('validation-text'); el.textContent = result.message; el.classList.toggle('ok', result.ok); el.classList.toggle('bad', !result.ok); }
function validateEditor() { const result = editor.validate(); validationMessage(result); return result; }

function setMode(next) {
  mode = next; document.body.classList.remove('title-mode', 'level-mode', 'editor-mode', 'play-mode'); document.body.classList.add(`${next === 'levels' ? 'level' : next}-mode`);
  $('title-screen').classList.toggle('hidden', next !== 'title'); $('level-screen').classList.toggle('hidden', next !== 'levels'); if (next !== 'play') $('result-screen').classList.add('hidden');
  $('editor-actions').classList.toggle('hidden', next !== 'editor'); $('play-actions').classList.toggle('hidden', next !== 'play'); $('inspector-panel').classList.toggle('hidden', next === 'play'); editor.setActive(next === 'editor');
  for (const [id, active] of [['nav-title', next === 'title'], ['nav-levels', next === 'levels'], ['nav-editor', next === 'editor']]) $(id).classList.toggle('active', active);
  $('pause-btn').disabled = next !== 'play'; $('back-editor-btn').classList.toggle('hidden', !testing);
  text('mode-label', next === 'editor' ? 'BLUEPRINT / EDIT' : next === 'play' ? (testing ? 'WORKSHOP / TEST' : activeDaily ? `DAILY / ${activeDaily.date}` : `ARCHIVE / ${String(currentOfficial + 1).padStart(2, '0')}`) : next === 'levels' ? 'ARCHIVE / 20' : 'MECHANICAL / 01');
  audio.setMode(next === 'play' ? 'play' : next === 'editor' ? 'editor' : 'title'); updateHUD();
}
function showTitle() {
  running = false; paused = false; testing = false; activeDaily = null; closeModal(); $('stage-wrap').removeAttribute('data-daily-theme'); updateDailySession(); setMode('title'); updateBestLabels(); renderDailyPanel(); toastFrames = 0; $('toast').classList.remove('show'); $('pause-btn').textContent = 'Ⅱ';
}
function openLevels() { buildLevelGrid(); setMode('levels'); }
function enterEditor(level = null) {
  if (level) editor.load(level); currentLevel = cloneLevel(editor.level); machine = null; currentOfficial = -1; activeDaily = null; testing = false; running = false; paused = false; terminalHandled = false;
  $('stage-wrap').removeAttribute('data-daily-theme'); updateDailySession();
  syncInspector(); syncSelection(); setMode('editor'); $('result-screen').classList.add('hidden'); text('hud-score', '000000'); text('hud-goals', `0/${editor.level.components.filter(c => GOAL_TYPES.includes(c.type)).length}`); text('hud-time', '00.00'); text('hud-marbles', `0/${editor.level.settings.marbleLimit}`);
}
function loadLevel(level, options = {}) {
  const checked = validateLevel(level); currentLevel = cloneLevel(checked); currentOfficial = Number.isInteger(options.officialIndex) ? options.officialIndex : -1; testing = !!options.test; activeDaily = options.daily ? getVariant(options.daily.date) : null;
  machine = new Machine(currentLevel); running = false; paused = false; hitstop = 0; shake = 0; terminalHandled = false; progressReported = false; chainEvents = []; clearParticles();
  if (activeDaily) $('stage-wrap').dataset.dailyTheme = activeDaily.modifier.theme; else $('stage-wrap').removeAttribute('data-daily-theme');
  updateDailySession(); $('result-screen').classList.add('hidden'); $('pause-btn').textContent = 'Ⅱ'; setMode('play'); syncInspector(currentLevel); renderChain(); updateHUD();
  report('ready', { game: 'marble-relay-workshop', level: currentLevel.id, ...(activeDaily ? { daily: { date: activeDaily.date, seed: activeDaily.seed, modifier: activeDaily.modifier.id } } : {}) }); return machine;
}
function restart() { return currentLevel ? loadLevel(currentLevel, { officialIndex: currentOfficial, test: testing, daily: activeDaily }) : null; }
function testBlueprint() {
  const valid = editor.validate({ simulate: false }); if (!valid.ok) { validationMessage(valid); toast(valid.message, true); return false; }
  loadLevel(editor.level, { test: true }); startRun(); toast('真实物理测试已启动；返回工坊不会丢失编辑状态'); return true;
}
function startRun() {
  if (mode !== 'play' || !machine || ['won', 'lost', 'timeout'].includes(machine.status)) return false;
  running = true; paused = false; $('pause-btn').textContent = 'Ⅱ';
  if (machine.released === 0) { const made = machine.releaseAll(); if (made.length) audio.play('release'); }
  updateHUD(); return true;
}
function stopRun() { if (!machine) return false; running = false; paused = false; $('pause-btn').textContent = 'Ⅱ'; updateHUD(); return true; }
function releaseMarble(sourceId = '') {
  if (mode !== 'play' || !machine || ['won', 'timeout'].includes(machine.status) || machine.released >= currentLevel.settings.marbleLimit) {
    if (machine?.released >= currentLevel.settings.marbleLimit) toast('已达到本机关弹珠数量上限', true); return false;
  }
  const resumeAfterLoss = machine.status === 'lost';
  if (resumeAfterLoss) {
    terminalHandled = false; progressReported = false; $('result-screen').classList.add('hidden'); audio.setMode('play');
    report('ready', { game: 'marble-relay-workshop', level: currentLevel.id, resumed: true });
  }
  running = true; paused = false; let made;
  if (!sourceId && machine.released === 0) made = machine.releaseAll()[0] || false; else made = machine.release(sourceId);
  if (made) { audio.play('release'); addChain({ type: 'release', component: made.source, frame: machine.frame }); }
  updateHUD(); return !!made;
}
function buildLevelGrid() {
  const grid = $('level-grid'); grid.textContent = '';
  OFFICIAL_LEVELS.forEach((level, index) => {
    const button = document.createElement('button'); button.className = 'level-item'; const record = getRecord(level.id);
    button.innerHTML = `<span class="num">${String(index + 1).padStart(2, '0')} / 20</span>${completed[level.id] ? '<span class="medal">已完成</span>' : record.score ? '<span class="medal">★</span>' : ''}<strong>${escapeHTML(level.name)}</strong><small>${level.components.filter(c => GOAL_TYPES.includes(c.type)).length} 个目标 · ${escapeHTML(level.hint)}</small>`;
    button.addEventListener('click', () => { audio.play('click'); loadLevel(level, { officialIndex: index }); startRun(); }); grid.appendChild(button);
  });
}
function finishTerminal() {
  if (!machine || terminalHandled || !['won', 'lost', 'timeout'].includes(machine.status)) return;
  terminalHandled = true; running = false; const won = machine.status === 'won', score = dailyScore();
  if (won) {
    audio.play('win'); shake = 6;
    if (activeDaily) markDailyComplete(activeDaily, score);
    else {
      setBest(currentLevel.id, { score, frames: machine.frame, marbles: machine.released });
      if (currentOfficial >= 0) { completed[currentLevel.id] = true; try { localStorage.setItem(COMPLETE_KEY, JSON.stringify(completed)); } catch {} }
    }
    if (!progressReported) reportProgress(); report('complete', { score, progress: 100, frame: machine.frame, marbles: machine.released, ...(activeDaily ? { daily: { date: activeDaily.date, seed: activeDaily.seed, streak: calculateStreak(dailyProgress.dates, activeDaily.date) } } : {}) });
  } else {
    audio.play('fail'); hitstop = 5; shake = 8; if (!activeDaily) setBest(currentLevel.id, { score, frames: machine.frame, marbles: machine.released });
    if (!progressReported) reportProgress(); report('gameOver', { score, progress: progressValue(), reason: machine.status, frame: machine.frame });
  }
  showResult(won); updateBestLabels();
}
function showResult(won) {
  $('result-symbol').textContent = won ? '⚙' : '×'; $('result-title').textContent = won ? '珠链接力完成' : machine.status === 'timeout' ? '机关运行超时' : '弹珠链中断';
  $('result-message').textContent = won ? (currentOfficial >= 0 ? `“${currentLevel.name}”的全部目标已由真实接触完成。用更少弹珠和更短时间可刷新纪录。` : '自定义机关通过完整物理流程。返回工坊继续打磨，或导出分享码。') : `${machine.reason}。可以立即重置；若需调整布局，返回工坊后运行同一模拟器验证。`;
  $('result-score').textContent = dailyScore(); $('result-goals').textContent = `${machine.goalCount()}/${machine.goals.size}`; $('result-time').textContent = `${(machine.frame / 60).toFixed(1)}s`; $('result-marbles').textContent = machine.released;
  $('result-next').classList.toggle('hidden', !won || !!activeDaily || currentOfficial < 0 || currentOfficial >= 19); $('result-editor').textContent = testing ? '返回工坊' : '编辑此关'; $('result-screen').classList.remove('hidden'); audio.setMode('result');
}

function spawnParticles(x, y, color, count = 10, force = 120) {
  for (let i = 0; i < count; i++) {
    const p = particles[particleCursor++ % particles.length], angle = i / Math.max(1, count) * Math.PI * 2 + visualFrame * .17;
    p.alive = true; p.x = x; p.y = y; p.vx = Math.cos(angle) * force * (.45 + i % 3 * .2); p.vy = Math.sin(angle) * force - 40; p.life = p.max = .35 + i % 4 * .06; p.color = color; p.size = 2 + i % 2;
  }
}
function clearParticles() { for (const p of particles) p.alive = false; }
function updateFX(dt) {
  for (const p of particles) if (p.alive) { p.life -= dt; if (p.life <= 0) { p.alive = false; continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 360 * dt; p.vx *= .985; }
  shake = Math.max(0, shake - 22 * dt); if (toastFrames > 0 && --toastFrames === 0) $('toast').classList.remove('show');
}
const CHAIN_NAMES = { release: '释放', rampHit: '斜坡接触', gearHit: '齿轮冲量', beltContact: '皮带传动', trigger: '触发', light: '点灯', beltOn: '皮带启动', gateOpen: '闸门开启', targetHit: '靶心撞击', binEnter: '入箱保持', goal: '目标完成', marbleLost: '弹珠丢失' };
function addChain(event) {
  const last = chainEvents[chainEvents.length - 1]; if (last && last.type === event.type && last.component === event.component && event.frame - last.frame < 12) return;
  chainEvents.push({ ...event }); if (chainEvents.length > 7) chainEvents.shift(); renderChain();
}
function renderChain() {
  const el = $('event-chain'); el.textContent = '';
  if (!chainEvents.length) { const span = document.createElement('span'); span.className = 'chain-empty'; span.textContent = '等待接触事件…'; el.appendChild(span); return; }
  chainEvents.forEach((event, i) => {
    if (i) { const arrow = document.createElement('span'); arrow.textContent = '›'; arrow.style.color = '#607d76'; el.appendChild(arrow); }
    const chip = document.createElement('span'); chip.className = `chain-event ${event.type === 'goal' ? 'goal' : event.type === 'marbleLost' ? 'fail' : ''}`;
    chip.textContent = `${CHAIN_NAMES[event.type] || event.type} · ${event.component}${event.channel ? ` / ${event.channel}` : ''}`; el.appendChild(chip);
  });
}
function eventPosition(event) {
  const c = currentLevel.components.find(c => c.id === event.component), m = machine?.marbles.find(m => m.id === event.marble);
  return c ? { x: c.x, y: c.y } : m ? { x: m.x, y: m.y } : { x: WIDTH / 2, y: HEIGHT / 2 };
}
function handleEvents(events) {
  for (const event of events) {
    if (CHAIN_NAMES[event.type]) addChain(event); const p = eventPosition(event);
    if (event.type === 'gearHit' && event.impact > 45) { audio.play('gear'); hitstop = Math.max(hitstop, 4); shake = Math.max(shake, 3.5); spawnParticles(p.x, p.y, '#d6a95f', 8, 90); }
    if (event.type === 'trigger') { audio.play('trigger'); spawnParticles(p.x, p.y, '#43d7c6', 10, 80); }
    if (event.type === 'light') spawnParticles(p.x, p.y, '#43d7c6', 16, 125);
    if (event.type === 'gateOpen') { audio.play('gate'); shake = Math.max(shake, 2); }
    if (event.type === 'targetHit') { audio.play('target'); hitstop = Math.max(hitstop, 5); shake = Math.max(shake, 7); spawnParticles(p.x, p.y, '#d6a95f', 24, 180); }
    if (event.type === 'binEnter') { audio.play('bin'); spawnParticles(p.x, p.y, '#43d7c6', 12, 90); }
    if (event.type === 'goal') reportProgress();
    if (event.type === 'marbleLost') spawnParticles(p.x, Math.min(HEIGHT - 10, p.y), '#ef776d', 16, 130);
  }
}
function update(dt) {
  visualFrame++;
  if (mode === 'play' && machine && running && !paused && !terminalHandled) {
    if (hitstop > 0) hitstop--; else { const events = machine.step(); handleEvents(events); if (['won', 'lost', 'timeout'].includes(machine.status)) finishTerminal(); }
    audio.update(dt);
  }
  updateFX(dt); updateHUD();
}
function updateHUD() {
  if (machine && currentLevel) {
    text('hud-level', currentLevel.name); text('hud-score', String(dailyScore()).padStart(6, '0')); text('hud-goals', `${machine.goalCount()}/${machine.goals.size}`);
    text('hud-time', (machine.frame / 60).toFixed(2).padStart(5, '0')); text('hud-marbles', `${machine.released}/${currentLevel.settings.marbleLimit}`); text('hud-hint', currentLevel.hint || '空格 / G 释放弹珠');
    text('hud-state', machine.status === 'won' ? '已完成' : machine.status === 'lost' ? '弹珠丢失' : machine.status === 'timeout' ? '已超时' : paused ? '已暂停' : running ? '运行中' : machine.frame ? '已停止' : '待释放');
    $('run-btn').disabled = running || ['won', 'lost', 'timeout'].includes(machine.status); $('stop-btn').disabled = !running && !paused; $('release-btn').disabled = ['won', 'timeout'].includes(machine.status) || machine.released >= currentLevel.settings.marbleLimit;
  } else text('hud-state', mode === 'editor' ? '编辑中' : '待机');
}
function togglePause(force) {
  if (mode !== 'play' || !machine || ['won', 'lost', 'timeout'].includes(machine.status)) return false;
  paused = force === undefined ? !paused : !!force; $('pause-btn').textContent = paused ? '▶' : 'Ⅱ'; $('pause-btn').setAttribute('aria-label', paused ? '继续' : '暂停'); updateHUD(); return paused;
}

// Cached engineering-paper background.
const background = document.createElement('canvas'); background.width = WIDTH; background.height = HEIGHT; const bg = background.getContext('2d');
bg.fillStyle = '#081418'; bg.fillRect(0, 0, WIDTH, HEIGHT); bg.lineWidth = 1;
for (let x = 0; x <= WIDTH; x += 30) { bg.strokeStyle = x % 150 === 0 ? 'rgba(67,215,198,.105)' : 'rgba(67,215,198,.045)'; bg.beginPath(); bg.moveTo(x + .5, 0); bg.lineTo(x + .5, HEIGHT); bg.stroke(); }
for (let y = 0; y <= HEIGHT; y += 30) { bg.strokeStyle = y % 150 === 0 ? 'rgba(214,169,95,.09)' : 'rgba(67,215,198,.04)'; bg.beginPath(); bg.moveTo(0, y + .5); bg.lineTo(WIDTH, y + .5); bg.stroke(); }
bg.strokeStyle = '#49605a'; bg.strokeRect(18.5, 18.5, WIDTH - 37, HEIGHT - 37); bg.fillStyle = '#64827b'; bg.font = '9px ui-monospace,monospace';
for (let x = 30; x < WIDTH; x += 150) bg.fillText(String(x).padStart(3, '0'), x + 3, 13);
bg.fillText('MRW / MECHANICAL BLUEPRINT', 30, HEIGHT - 10); bg.fillText('120 Hz SUBSTEPS · CONTACT BUS', WIDTH - 225, HEIGHT - 10);
function ends(c) { const a = c.angle * Math.PI / 180, dx = Math.cos(a) * c.length / 2, dy = Math.sin(a) * c.length / 2; return [c.x - dx, c.y - dy, c.x + dx, c.y + dy]; }
function drawRamp(c) {
  const [ax, ay, bx, by] = ends(c); ctx.lineCap = 'round'; ctx.strokeStyle = '#071013'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(ax, ay + 3); ctx.lineTo(bx, by + 3); ctx.stroke();
  ctx.strokeStyle = '#735c38'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); ctx.strokeStyle = '#d6a95f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ax, ay - 2); ctx.lineTo(bx, by - 2); ctx.stroke();
  ctx.strokeStyle = '#38504d'; ctx.lineWidth = 2; for (const t of [.12, .5, .88]) { const x = ax + (bx - ax) * t, y = ay + (by - ay) * t; ctx.beginPath(); ctx.moveTo(x, y + 5); ctx.lineTo(x - 8, y + 25); ctx.lineTo(x + 9, y + 25); ctx.closePath(); ctx.stroke(); }
  ctx.fillStyle = '#e4c17e'; for (const [x, y] of [[ax, ay], [bx, by]]) { ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill(); }
}
function drawGear(c) {
  const angle = machine && mode === 'play' ? machine.gearAngles.get(c.id) : c.angle * Math.PI / 180;
  ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(angle); const teeth = 16, r = c.r;
  ctx.beginPath(); for (let i = 0; i < teeth * 2; i++) { const a = i / (teeth * 2) * Math.PI * 2, rr = i % 2 ? r - 1 : r + 5, x = Math.cos(a) * rr, y = Math.sin(a) * rr; if (!i) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.closePath();
  ctx.fillStyle = '#71452e'; ctx.fill(); ctx.strokeStyle = '#c68a53'; ctx.lineWidth = 2; ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, r * .72, 0, Math.PI * 2); ctx.fillStyle = '#142428'; ctx.fill(); ctx.strokeStyle = '#9c6b43'; ctx.stroke();
  ctx.strokeStyle = '#bd7048'; ctx.lineWidth = 5; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * .22, Math.sin(a) * r * .22); ctx.lineTo(Math.cos(a) * r * .68, Math.sin(a) * r * .68); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0, 0, r * .2, 0, Math.PI * 2); ctx.fillStyle = '#43d7c6'; ctx.fill(); ctx.strokeStyle = '#b3fff1'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
  ctx.fillStyle = '#8da29f'; ctx.font = '9px ui-monospace,monospace'; ctx.fillText(`${c.id} ω${(c.speed * c.dir).toFixed(1)}`, c.x - r, c.y + r + 17);
}
function drawBelt(c) {
  const velocity = machine && mode === 'play' ? machine.beltVelocity(c) : c.speed * c.dir, active = !c.channel || machine?.channels.has(c.channel) || mode === 'editor';
  ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.angle * Math.PI / 180); const l = c.length;
  ctx.fillStyle = '#101c20'; ctx.fillRect(-l / 2, -9, l, 20); ctx.strokeStyle = active ? '#387d75' : '#4b5553'; ctx.lineWidth = 2; ctx.strokeRect(-l / 2, -9, l, 20);
  for (const x of [-l / 2 + 10, l / 2 - 10]) { ctx.beginPath(); ctx.arc(x, 1, 8, 0, Math.PI * 2); ctx.fillStyle = '#805638'; ctx.fill(); ctx.strokeStyle = '#d6a95f'; ctx.stroke(); ctx.beginPath(); ctx.arc(x, 1, 2.5, 0, Math.PI * 2); ctx.fillStyle = '#17272a'; ctx.fill(); }
  const offset = machine && mode === 'play' ? (machine.frame * velocity / 60) % 22 : 0;
  ctx.strokeStyle = active ? '#43d7c6' : '#52645f'; ctx.lineWidth = 2; for (let x = -l / 2 + 16 - 22 + offset; x < l / 2 - 12; x += 22) { ctx.beginPath(); ctx.moveTo(x, -7); ctx.lineTo(x + 8, -7); ctx.stroke(); }
  ctx.strokeStyle = active ? '#76e9db' : '#66736f'; ctx.beginPath(); ctx.moveTo(-l / 2 + 9, -10); ctx.lineTo(l / 2 - 9, -10); ctx.stroke(); ctx.restore();
  ctx.fillStyle = '#78938c'; ctx.font = '9px ui-monospace,monospace'; ctx.fillText(`${c.id} ${Math.round(velocity)}px/s${c.channel ? ` [${c.channel}]` : ''}`, c.x - l / 2, c.y + 26);
}
function drawSource(c) {
  ctx.save(); ctx.translate(c.x, c.y); ctx.fillStyle = '#183137'; ctx.strokeStyle = '#43d7c6'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-18, -22); ctx.lineTo(18, -22); ctx.lineTo(10, -6); ctx.lineTo(6, -3); ctx.lineTo(6, 10); ctx.lineTo(-6, 10); ctx.lineTo(-6, -3); ctx.lineTo(-10, -6); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -13, 6, 0, Math.PI * 2); ctx.fillStyle = '#d9eee7'; ctx.fill(); ctx.fillStyle = '#43d7c6'; ctx.font = '9px ui-monospace,monospace'; ctx.fillText(c.id, -10, 25); ctx.restore();
}
function drawTrigger(c) {
  const active = machine?.channels.has(c.channel); ctx.save(); ctx.translate(c.x, c.y); if (active) { ctx.shadowColor = '#43d7c6'; ctx.shadowBlur = 12; }
  ctx.fillStyle = active ? '#43d7c644' : '#bd704818'; ctx.strokeStyle = active ? '#43d7c6' : '#bd7048'; ctx.lineWidth = 2; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.arc(0, 0, c.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
  ctx.beginPath(); ctx.moveTo(-c.r - 5, 0); ctx.lineTo(-c.r + 3, 0); ctx.moveTo(c.r - 3, 0); ctx.lineTo(c.r + 5, 0); ctx.stroke(); ctx.shadowBlur = 0; ctx.fillStyle = active ? '#9affef' : '#db9a73'; ctx.font = 'bold 9px ui-monospace,monospace'; ctx.textAlign = 'center'; ctx.fillText(c.channel, 0, 3); ctx.textAlign = 'left'; ctx.restore();
}
function drawLight(c) {
  const goal = machine?.goals.get(c.id), lit = goal?.complete; ctx.save(); ctx.translate(c.x, c.y);
  if (lit) { const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, c.r * 2.4); glow.addColorStop(0, 'rgba(130,255,224,.75)'); glow.addColorStop(1, 'rgba(67,215,198,0)'); ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 0, c.r * 2.4, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = lit ? '#a2f4d7' : '#243c3b'; ctx.strokeStyle = lit ? '#43d7c6' : '#8c7249'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, c.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = lit ? '#e4fff2' : '#536d65'; ctx.beginPath(); ctx.moveTo(-c.r * .5, 0); ctx.lineTo(c.r * .5, 0); ctx.moveTo(0, -c.r * .5); ctx.lineTo(0, c.r * .5); ctx.stroke(); ctx.fillStyle = '#9a7546'; ctx.fillRect(-c.r * .55, c.r, c.r * 1.1, 6); ctx.fillStyle = lit ? '#43d7c6' : '#8da29f'; ctx.font = '9px ui-monospace,monospace'; ctx.textAlign = 'center'; ctx.fillText(`${c.id} / ${c.channel}`, 0, c.r + 19); ctx.textAlign = 'left'; ctx.restore();
}
function drawTarget(c) {
  const complete = machine?.goals.get(c.id)?.complete; ctx.save(); ctx.translate(c.x, c.y); if (complete) { ctx.shadowColor = '#d6a95f'; ctx.shadowBlur = 12; }
  for (const [ratio, color] of [[1, '#6e432e'], [.73, '#d6a95f'], [.43, '#173b3c'], [.18, complete ? '#43d7c6' : '#e8d9b4']]) { ctx.beginPath(); ctx.arc(0, 0, c.r * ratio, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill(); }
  ctx.shadowBlur = 0; ctx.strokeStyle = '#e0b971'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, c.r, 0, Math.PI * 2); ctx.stroke(); ctx.strokeStyle = '#6d5135'; ctx.beginPath(); ctx.moveTo(0, c.r); ctx.lineTo(0, c.r + 22); ctx.moveTo(-13, c.r + 22); ctx.lineTo(13, c.r + 22); ctx.stroke(); ctx.fillStyle = '#d6a95f'; ctx.font = '9px ui-monospace,monospace'; ctx.fillText(c.id, -c.r, -c.r - 7); ctx.restore();
}
function drawBin(c) {
  const state = machine?.goals.get(c.id), progress = state ? Math.min(1, state.hold / c.hold) : 0, l = c.x - c.w / 2, r = c.x + c.w / 2, t = c.y - c.h / 2, b = c.y + c.h / 2;
  ctx.fillStyle = state?.complete ? 'rgba(67,215,198,.2)' : 'rgba(35,74,72,.28)'; ctx.fillRect(l, t, c.w, c.h); ctx.fillStyle = '#43d7c622'; ctx.fillRect(l + 3, b - 4 - (c.h - 8) * progress, c.w - 6, (c.h - 8) * progress);
  ctx.strokeStyle = state?.complete ? '#43d7c6' : '#b07a4e'; ctx.lineWidth = 7; ctx.lineCap = 'square'; ctx.beginPath(); ctx.moveTo(r, t); ctx.lineTo(r, b); ctx.lineTo(l, b); ctx.stroke(); ctx.strokeStyle = '#d6a95f'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(r - 2, t); ctx.lineTo(r - 2, b - 2); ctx.lineTo(l, b - 2); ctx.stroke();
  ctx.strokeStyle = '#43d7c6'; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.strokeRect(l + 3, t + 3, c.w - 7, c.h - 7); ctx.setLineDash([]); ctx.fillStyle = '#8da29f'; ctx.font = '9px ui-monospace,monospace'; ctx.fillText(`${c.id} HOLD ${state?.hold || 0}/${c.hold}`, l, t - 7);
}
function drawGate(c) {
  const open = machine?.channels.has(c.channel); ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.angle * Math.PI / 180); if (open) ctx.globalAlpha = .24;
  ctx.fillStyle = '#6d5034'; ctx.fillRect(-c.length / 2, -5, c.length, 10); ctx.strokeStyle = open ? '#43d7c6' : '#d6a95f'; ctx.lineWidth = 2; ctx.strokeRect(-c.length / 2, -5, c.length, 10);
  for (let x = -c.length / 2 + 7; x < c.length / 2; x += 14) { ctx.beginPath(); ctx.moveTo(x, -5); ctx.lineTo(x + 6, 5); ctx.stroke(); } ctx.restore();
  ctx.fillStyle = open ? '#43d7c6' : '#a38656'; ctx.font = '9px ui-monospace,monospace'; ctx.fillText(`${c.id} [${c.channel}] ${open ? 'OPEN' : 'LOCK'}`, c.x - 25, c.y - c.length / 2 - 8);
}
function drawLinks(level) {
  ctx.save(); ctx.setLineDash([4, 6]); ctx.lineWidth = 1;
  for (const t of level.components.filter(c => c.type === 'trigger')) {
    const linked = level.components.find(c => c.id === t.link); if (!linked) continue; ctx.strokeStyle = machine?.channels.has(t.channel) ? 'rgba(67,215,198,.6)' : 'rgba(189,112,72,.23)';
    ctx.beginPath(); ctx.moveTo(t.x, t.y); const mx = (t.x + linked.x) / 2; ctx.bezierCurveTo(mx, t.y - 35, mx, linked.y + 35, linked.x, linked.y); ctx.stroke();
  }
  for (const g of level.components.filter(c => c.type === 'gear' && c.link)) {
    const b = level.components.find(c => c.id === g.link); if (!b) continue; ctx.strokeStyle = 'rgba(214,169,95,.2)'; ctx.beginPath(); ctx.moveTo(g.x, g.y); ctx.lineTo(b.x - b.length / 2, b.y); ctx.stroke();
  }
  ctx.restore();
}
function drawMarble(m) {
  ctx.save(); ctx.translate(m.x, m.y); ctx.globalAlpha = m.alive ? 1 : .15; ctx.fillStyle = '#0006'; ctx.beginPath(); ctx.ellipse(2, 5, m.r + 2, m.r * .65, 0, 0, Math.PI * 2); ctx.fill();
  const g = ctx.createRadialGradient(-2.5, -3, .5, 0, 0, m.r + 1); g.addColorStop(0, '#ffffff'); g.addColorStop(.28, '#d6f4e9'); g.addColorStop(.7, '#7db4aa'); g.addColorStop(1, '#23443f'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, m.r, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#e4c17e'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
}
function render() {
  const level = mode === 'editor' ? editor.level : currentLevel; if (!level) return; ctx.save();
  const sx = shake ? Math.sin(visualFrame * 2.17) * Math.min(8, shake) : 0, sy = shake ? Math.cos(visualFrame * 1.71) * Math.min(5, shake * .6) : 0; ctx.translate(sx, sy); ctx.drawImage(background, -8, -8);
  drawLinks(level);
  for (const c of level.components) {
    if (c.type === 'ramp') drawRamp(c); else if (c.type === 'belt') drawBelt(c); else if (c.type === 'bin') drawBin(c); else if (c.type === 'gate') drawGate(c);
  }
  for (const c of level.components) {
    if (c.type === 'gear') drawGear(c); else if (c.type === 'source') drawSource(c); else if (c.type === 'trigger') drawTrigger(c); else if (c.type === 'light') drawLight(c); else if (c.type === 'target') drawTarget(c);
  }
  if (mode === 'play' && machine) for (const m of machine.marbles) if (m.alive) drawMarble(m);
  if (mode === 'editor') for (const c of level.components.filter(c => c.type === 'source')) drawMarble({ x: c.x, y: c.y + 17, r: 7, alive: true });
  for (const p of particles) if (p.alive) { ctx.globalAlpha = Math.max(0, p.life / p.max); ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, p.size, p.size); } ctx.globalAlpha = 1;
  if (mode === 'editor') {
    const c = editor.selectedComponent(); if (c) { ctx.strokeStyle = '#f0c679'; ctx.lineWidth = 1.5; ctx.setLineDash([5, 3]);
      if (['ramp', 'belt', 'gate'].includes(c.type)) { const [ax, ay, bx, by] = ends(c); ctx.strokeRect(Math.min(ax, bx) - 8, Math.min(ay, by) - 12, Math.abs(bx - ax) + 16, Math.abs(by - ay) + 24); }
      else { const r = c.type === 'bin' ? c.w / 2 : (c.r || 12) + 7; ctx.strokeRect(c.x - r - 5, c.y - (c.type === 'bin' ? c.h / 2 : r) - 5, r * 2 + 10, (c.type === 'bin' ? c.h : r * 2) + 10); } ctx.setLineDash([]); }
    if (editor.hover) { ctx.strokeStyle = '#43d7c688'; ctx.beginPath(); ctx.moveTo(editor.hover.x - 8, editor.hover.y); ctx.lineTo(editor.hover.x + 8, editor.hover.y); ctx.moveTo(editor.hover.x, editor.hover.y - 8); ctx.lineTo(editor.hover.x, editor.hover.y + 8); ctx.stroke(); }
  }
  ctx.fillStyle = '#66817a'; ctx.font = '9px ui-monospace,monospace'; ctx.fillText(`G=${level.settings.gravity}  SPEED=${level.settings.speed.toFixed(2)}  LIMIT=${level.settings.maxFrames}`, 30, 38);
  ctx.restore();
  if (mode === 'play' && machine && (paused || (!running && !terminalHandled))) {
    ctx.fillStyle = 'rgba(4,13,16,.58)'; ctx.fillRect(0, 0, WIDTH, HEIGHT); ctx.textAlign = 'center'; ctx.fillStyle = '#e8f0e9'; ctx.font = 'bold 25px "Microsoft YaHei",sans-serif'; ctx.fillText(paused ? '机械已暂停' : machine.frame ? '机械已停止' : '机关待释放', WIDTH / 2, HEIGHT / 2 - 5);
    ctx.fillStyle = '#9fb5ad'; ctx.font = '13px "Microsoft YaHei",sans-serif'; ctx.fillText(paused ? '按 P 或右上角按钮继续' : '空格 / G 或“运行”开始 · 也可点击弹珠源', WIDTH / 2, HEIGHT / 2 + 25); ctx.textAlign = 'left';
  }
}
function frame(now) {
  requestAnimationFrame(frame); const delta = Math.min(.1, Math.max(0, (now - lastTime) / 1000)); lastTime = now;
  if (noAuto || document.hidden) { accumulator = 0; return; } accumulator += delta; let steps = 0;
  while (accumulator >= DT && steps < 6) { update(DT); accumulator -= DT; steps++; } if (steps === 6) accumulator = 0; render();
}
document.addEventListener('visibilitychange', () => { accumulator = 0; lastTime = performance.now(); });

function saveSlot(index, level = editor.level, name = level?.name) {
  if (![0, 1, 2].includes(index)) throw new Error('存档槽编号须为 0、1、2'); const checked = validateLevel(level), slots = readSlots();
  slots[index] = { name: String(name || checked.name).slice(0, 24), updated: new Date().toISOString(), level: cloneLevel(checked) };
  if (!writeSlots(slots)) throw new Error('浏览器拒绝了本地存储写入'); audio.play('save'); return slots[index];
}
function renameSlot(index, name) {
  const clean = String(name || '').replace(/[\u0000-\u001f]/g, '').slice(0, 24); if (!clean.trim()) throw new Error('存档名称不能为空'); const slots = readSlots(); if (!slots[index]) throw new Error('这个存档槽还是空的');
  slots[index].name = clean; slots[index].level.name = clean; if (!writeSlots(slots)) throw new Error('浏览器拒绝了本地存储写入'); return slots[index];
}
function deleteSlot(index) { const slots = readSlots(); if (!slots[index]) return false; slots[index] = null; if (!writeSlots(slots)) throw new Error('浏览器拒绝了本地存储写入'); return true; }
function openSlots() {
  const slots = readSlots(); showModal('本地机械存档槽', `<p class="modal-note">三个独立槽位，仅保存在当前浏览器。所有键使用 <b>mrw</b> 前缀；载入前会重新检查构件、边界和引用。</p><div class="slot-list">${slots.map((slot, i) => slot ? `<div class="slot"><div><h3>${i + 1}. ${escapeHTML(slot.name)}</h3><p>${escapeHTML(slot.updated)} · ${slot.level.components.length} 个构件</p></div><div class="slot-buttons"><button class="small primary" data-slot="load" data-index="${i}">载入</button><button class="small" data-slot="save" data-index="${i}">覆盖</button><button class="small" data-slot="rename" data-index="${i}">重命名</button><button class="small danger" data-slot="delete" data-index="${i}">删除</button></div></div>` : `<div class="slot empty"><span>${i + 1}. 空槽位</span><button class="small primary" data-slot="save" data-index="${i}">保存当前机械</button></div>`).join('')}</div>`);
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
  const slot = readSlots()[index]; if (!slot) return openSlots(); showModal(`重命名槽位 ${index + 1}`, `<div class="field"><label for="slot-rename">机械名称（最多 24 字）</label><input class="inline-input" id="slot-rename" maxlength="24" value="${escapeHTML(slot.name)}"></div><div class="modal-actions"><button class="primary" id="slot-rename-ok">确认重命名</button></div>`);
  $('slot-rename-ok').addEventListener('click', () => { try { renameSlot(index, $('slot-rename').value); toast('存档已重命名'); openSlots(); } catch (error) { toast(error.message, true); } });
}
function exportBlueprint(level = mode === 'play' ? currentLevel : editor.level) {
  try {
    const checked = validateLevel(level), code = encodeLevel(checked); showModal('导出 / 分享机械', `<p class="modal-note">严格格式：<b>LGW1-marblerelay-载荷-4位校验</b>。完整保留构件、参数、引用与必需事件，不包含最佳分或本地存档。</p><textarea class="code-area" id="export-code" readonly>${code}</textarea><div class="modal-actions"><button class="primary" id="copy-code">复制分享码</button></div>`);
    $('copy-code').addEventListener('click', async () => { const area = $('export-code'); area.select(); try { if (navigator.clipboard) await navigator.clipboard.writeText(code); else document.execCommand('copy'); toast('分享码已复制'); } catch { toast('复制被浏览器拦截，请手动复制文本', true); } }); return code;
  } catch (error) { toast(error.message, true); return ''; }
}
function importBlueprint() {
  showModal('导入机械', `<p class="modal-note">粘贴完整分享码。命名空间、校验和、UTF-8、canonical JSON、schema 和引用都会严格检查。</p><textarea class="code-area" id="import-code" placeholder="LGW1-marblerelay-..."></textarea><div class="validation-box hidden" id="import-error"></div><div class="modal-actions"><button class="primary" id="import-confirm">解码并载入工坊</button></div>`);
  $('import-confirm').addEventListener('click', () => { try { const level = decodeLevel($('import-code').value); closeModal(); enterEditor(level); toast(`已导入“${level.name}”`); } catch (error) { const el = $('import-error'); el.textContent = error.message; el.classList.remove('hidden'); el.classList.add('bad'); } });
}
function bindClick(id, fn) { $(id).addEventListener('click', event => { if (event.isTrusted) audio.unlock(); audio.play('click'); fn(event); }); }
bindClick('brand-home', showTitle); bindClick('nav-title', showTitle); bindClick('nav-levels', openLevels); bindClick('open-levels', openLevels); bindClick('close-levels', showTitle);
bindClick('quick-start', () => { loadLevel(OFFICIAL_LEVELS[0], { officialIndex: 0 }); startRun(); }); bindClick('daily-start', () => startDaily()); bindClick('platform-share', () => { if (typeof window.dp_share === 'function') window.dp_share(getBest()); else toast('当前浏览器不支持平台分享', true); });
bindClick('open-editor', () => enterEditor(createEmptyLevel())); bindClick('nav-editor', () => enterEditor(mode === 'play' ? currentLevel : editor.level || createEmptyLevel()));
bindClick('pause-btn', () => togglePause()); bindClick('mute-btn', () => updateMuteButton(audio.toggleMute())); bindClick('run-btn', startRun); bindClick('release-btn', () => releaseMarble()); bindClick('stop-btn', stopRun);
bindClick('test-btn', testBlueprint); bindClick('side-test-btn', testBlueprint); bindClick('restart-btn', restart); bindClick('result-restart', () => { restart(); startRun(); });
bindClick('back-editor-btn', () => enterEditor()); bindClick('result-editor', () => enterEditor(testing ? null : currentLevel)); bindClick('result-title-btn', showTitle);
bindClick('result-next', () => { if (!activeDaily && currentOfficial >= 0 && currentOfficial < 19) { loadLevel(OFFICIAL_LEVELS[currentOfficial + 1], { officialIndex: currentOfficial + 1 }); startRun(); } });
bindClick('validate-btn', () => { const result = validateEditor(); toast(result.message, !result.ok); }); bindClick('save-btn', openSlots); bindClick('export-btn', () => exportBlueprint()); bindClick('play-share-btn', () => exportBlueprint(currentLevel)); bindClick('import-btn', importBlueprint);
bindClick('new-btn', () => { enterEditor(createEmptyLevel()); toast('已创建一套可运行的基础机械，可自由增删构件'); }); bindClick('undo-btn', () => editor.undo()); bindClick('redo-btn', () => editor.redo());
bindClick('rotate-left', () => editor.rotateSelected(-15)); bindClick('rotate-right', () => editor.rotateSelected(15)); bindClick('delete-selected-btn', () => editor.delete(editor.selected));
bindClick('modal-close', closeModal); $('modal-backdrop').addEventListener('pointerdown', event => { if (event.target === $('modal-backdrop')) closeModal(); });
$('immediate-check').addEventListener('change', () => { editor.setImmediateTest($('immediate-check').checked); if (editor.immediate) validateEditor(); });
$('tools').querySelectorAll('[data-tool]').forEach(button => bindClick(button.id || (button.id = `tool-${button.dataset.tool}`), () => { editor.setTool(button.dataset.tool); $('tools').querySelectorAll('[data-tool]').forEach(el => el.classList.toggle('active', el === button)); }));
for (const key of ['gravity', 'speed']) $(`${key}-input`).addEventListener('input', () => { $(`${key}-value`).textContent = key === 'speed' ? `${Number($('speed-input').value).toFixed(2)}×` : $('gravity-input').value; });
function applySettings() { editor.setSettings({ gravity: $('gravity-input').value, speed: $('speed-input').value, maxFrames: $('maxframes-input').value, marbleLimit: $('marblelimit-input').value }); }
for (const id of ['gravity-input', 'speed-input', 'maxframes-input', 'marblelimit-input']) $(id).addEventListener('change', applySettings);
$('level-name').addEventListener('change', () => editor.rename($('level-name').value)); $('level-hint').addEventListener('change', () => editor.setHint($('level-hint').value));
canvas.addEventListener('pointerdown', event => {
  if (mode !== 'play' || !machine || event.button !== 0) return; const rect = canvas.getBoundingClientRect(), x = (event.clientX - rect.left) * WIDTH / rect.width, y = (event.clientY - rect.top) * HEIGHT / rect.height;
  const source = currentLevel.components.find(c => c.type === 'source' && Math.hypot(x - c.x, y - c.y) <= 30); if (source) { event.preventDefault(); if (event.isTrusted) audio.unlock(); releaseMarble(source.id); }
});
function press(...codes) {
  let accepted = false;
  for (const raw of codes.flat()) {
    const code = raw === ' ' ? 'Space' : raw;
    if ((code === 'Space' || code === 'KeyG' || code === 'g' || code === 'release') && mode === 'play') { releaseMarble(); accepted = true; }
    else if (code === 'Enter' && mode === 'play') { startRun(); accepted = true; }
    else if (code === 'KeyP' || code === 'p') { togglePause(); accepted = true; }
    else if (code === 'KeyR' || code === 'r' || code === 'reset') { if (mode === 'play') restart(); accepted = true; }
    else if (code === 'KeyM' || code === 'm') { updateMuteButton(audio.toggleMute()); accepted = true; }
    else if (mode === 'editor' && (code === 'KeyQ' || code === 'q')) { editor.rotateSelected(-15); accepted = true; }
    else if (mode === 'editor' && (code === 'KeyE' || code === 'e')) { editor.rotateSelected(15); accepted = true; }
  }
  return accepted;
}
function updateMuteButton(muted = audio.muted) { $('mute-btn').textContent = muted ? '×' : '♪'; $('mute-btn').title = muted ? '取消静音（M）' : '静音（M）'; $('mute-btn').setAttribute('aria-label', muted ? '取消静音' : '静音'); }
window.addEventListener('keydown', event => {
  if (!event.repeat && ['Space', 'KeyG', 'KeyP', 'KeyR', 'KeyM', 'Enter'].includes(event.code)) { if (mode === 'play' || event.code === 'KeyM') { event.preventDefault(); press(event.code); } }
  if (!event.repeat && mode === 'editor' && ['KeyQ', 'KeyE'].includes(event.code)) { event.preventDefault(); press(event.code); }
  if (!event.repeat && mode === 'editor' && (event.ctrlKey || event.metaKey) && event.code === 'KeyZ') { event.preventDefault(); event.shiftKey ? editor.redo() : editor.undo(); }
  if (!event.repeat && mode === 'editor' && (event.ctrlKey || event.metaKey) && event.code === 'KeyY') { event.preventDefault(); editor.redo(); }
  if (!event.repeat && event.code === 'Escape') { if (!$('modal-backdrop').classList.contains('hidden')) closeModal(); else if (mode === 'play' && testing) enterEditor(); else if (mode !== 'title') showTitle(); }
  if (event.isTrusted) audio.unlock();
});
const touchPointers = new Map();
for (const button of document.querySelectorAll('.touch-key')) {
  button.addEventListener('pointerdown', event => {
    event.preventDefault(); if (event.isTrusted) audio.unlock(); touchPointers.set(event.pointerId, button); button.classList.add('active');
    if (button.dataset.action === 'run') startRun(); else if (button.dataset.action === 'release') releaseMarble(); else if (button.dataset.action === 'reset') restart();
    try { button.setPointerCapture(event.pointerId); } catch {}
  });
  const release = event => { const held = touchPointers.get(event.pointerId); if (!held) return; touchPointers.delete(event.pointerId); held.classList.remove('active'); };
  button.addEventListener('pointerup', release); button.addEventListener('pointercancel', release); button.addEventListener('lostpointercapture', release);
}

const G = {
  err: window.__BOOTERR,
  step: (n = 60, dt = DT) => { for (let i = 0; i < n; i++) { update(DT); render(); } },
  upd: (n = 30, dt = DT) => { for (let i = 0; i < n; i++) update(DT); },
  press,
  setNoAuto: value => { noAuto = !!value; accumulator = 0; lastTime = performance.now(); audio.setNoAuto(noAuto); document.body.classList.toggle('no-auto', noAuto); },
  setReportTarget: fn => { reportTarget = typeof fn === 'function' ? fn : null; }, report, reports,
  state: () => ({
    mode, paused, noAuto, testing, running, currentOfficial, level: cloneLevel(currentLevel), status: machine?.status || 'none', frame: machine?.frame || 0,
    score: dailyScore(), baseScore: baseScore(), goals: machine?.goalCount() || 0, totalGoals: machine?.goals.size || 0, released: machine?.released || 0, lost: machine?.lost || 0,
    marbles: machine ? machine.marbles.map(m => ({ ...m })) : [], goalStates: machine ? Object.fromEntries([...machine.goals].map(([id, g]) => [id, { ...g }])) : {},
    channels: machine ? [...machine.channels] : [], events: machine ? machine.events.slice(-200).map(e => ({ ...e })) : [], hitstop, shake, audio: audio.state(), best: activeDaily ? (dailyBestMap[activeDaily.date]?.score || 0) : getBest(),
    daily: copyVariant(activeDaily), dailyStreak: calculateStreak(dailyProgress.dates, utcToday())
  }),
  load: (levelOrIndex = 0, options = {}) => loadLevel(typeof levelOrIndex === 'number' ? OFFICIAL_LEVELS[levelOrIndex] : levelOrIndex, { ...options, officialIndex: typeof levelOrIndex === 'number' ? levelOrIndex : (options.officialIndex ?? -1) }),
  start: startRun, run: startRun, stop: stopRun, reset: restart, restart, release: releaseMarble, simulate: simulateMachine,
  showTitle, openLevels, openEditor: enterEditor, test: testBlueprint, togglePause, validateEditor,
  editor, levels: OFFICIAL_LEVELS, validateOfficial: validateOfficialLevels,
  daily: {
    seedFromDate, getVariant, prng: dailyPRNG, start: startDaily, today: utcToday,
    addUTCDate, recentDates, calculateStreak, isValidUTCDate,
    state: () => ({ active: copyVariant(activeDaily), dates: [...dailyProgress.dates], best: JSON.parse(JSON.stringify(dailyBestMap)), streak: calculateStreak(dailyProgress.dates, utcToday()) }),
    calendar: (date = utcToday()) => recentDates(date, 7).map(day => ({ date: day, complete: dailyProgress.dates.includes(day) })),
    reload: () => { dailyProgress = loadDailyProgress(); dailyBestMap = loadDailyBest(); renderDailyPanel(); updateDailySession(); }
  },
  physics: { Machine, createEmptyLevel, cloneLevel, validateLevel, simulateMachine },
  share: { encode: encodeLevel, decode: decodeLevel, export: exportBlueprint, import: importBlueprint },
  storage: {
    getBest, getRecord, setBest, loadBest: () => { bestMap = loadBestMap(); updateBestLabels(); return cloneBest(bestMap); },
    reloadAll: () => { bestMap = loadBestMap(); completed = loadCompleted(); dailyProgress = loadDailyProgress(); dailyBestMap = loadDailyBest(); try { audio.muted = localStorage.getItem('mrw.mute') === '1'; } catch { audio.muted = false; } updateMuteButton(); updateBestLabels(); renderDailyPanel(); updateDailySession(); },
    readSlots, saveSlot, renameSlot, deleteSlot
  },
  audio, touchBound: true, render,
  bridge: { share: score => window.dp_share?.(score), home: () => window.clickMore?.(), names: () => ({ clickMore: typeof window.clickMore, dp_share: typeof window.dp_share, play68_share: typeof window.play68_share, handleGlobalShare: typeof window.parent?.handleGlobalShare }) },
  version: '1.0.0'
};
window.G = G;
updateMuteButton(); updateBestLabels(); syncInspector(); showTitle(); render(); report('ready', { game: 'marble-relay-workshop' }); requestAnimationFrame(frame);
const params = new URLSearchParams(location.search);
try {
  if (params.get('code')) enterEditor(decodeLevel(params.get('code')));
  if (params.has('daily')) startDaily(params.get('daily'));
  if (params.get('shot') === 'editor') { enterEditor(OFFICIAL_LEVELS[15]); editor.setTool('select'); editor.selected = editor.level.components.findIndex(c => c.type === 'gear'); syncSelection(); G.setNoAuto(true); render(); }
  if (params.get('shot') === 'play') {
    loadLevel(OFFICIAL_LEVELS[18], { officialIndex: 18 }); G.setNoAuto(true); startRun(); for (let i = 0; i < 285; i++) update(DT); render();
  }
  if (params.get('autotest') === '1') queueMicrotask(() => runAutotest(G));
} catch (error) { window.__BOOTERR.push(String(error.message || error)); showTitle(); toast(error.message, true); }
