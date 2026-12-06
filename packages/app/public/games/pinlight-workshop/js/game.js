// Pinlight Pinball Workshop — application, rendering, input, reports and debug hooks.
import {
  WIDTH, HEIGHT, DT, Pinball, createEmptyTable, cloneTable, validateSchema,
  sampleTable, validateTable, validateOfficialTable, endpoints
} from './physics.js';
import { OFFICIAL_TABLES, getOfficial } from './levels.js';
import { PinlightEditor } from './editor.js';
import { encodeTable, decodeTable } from './share.js';
import { PinlightAudio } from './audio.js';
import {
  seedFromDate, getVariant, dailyPRNG, utcToday, addUTCDate,
  recentDates, calculateStreak, isValidUTCDate
} from './daily.js';

const $ = id => document.getElementById(id);
const canvas = $('game'), ctx = canvas.getContext('2d');
const audio = new PinlightAudio();
const params = new URLSearchParams(location.search);
const keys = new Set(), reports = [];
const particles = Array.from({ length: 200 }, () => ({ alive: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, max: 1, color: '#43e7ed', size: 2 }));
let particleCursor = 0, mode = 'title', world = null, currentTable = getOfficial(0), currentOfficial = 0;
let testing = false, paused = false, noAuto = false, reportTarget = null, resultShown = false, progressReported = false, activeDaily = null;
let hitstop = 0, shake = 0, visualFrame = 0, accumulator = 0, lastTime = performance.now(), toastFrames = 0;
let replay = null, lastValidation = null;
const trails = new Map();
const BEST_KEY = 'plw.best', SLOTS_KEY = 'plw.slots', COMPLETE_KEY = 'plw.completed';
const DAILY_KEY = 'plw.daily', DAILY_BEST_KEY = 'plw.dailyBest';
let bestMap = loadBest(), completed = loadCompleted();
let dailyProgress = loadDailyProgress(), dailyBestMap = loadDailyBest();

function safeParse(text, fallback) { try { return JSON.parse(text); } catch { return fallback; } }
function loadBest() {
  try {
    const raw = safeParse(localStorage.getItem(BEST_KEY) || '{}', {}), out = {};
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    for (const [id, value] of Object.entries(raw)) if (/^[A-Za-z0-9_-]{1,40}$/.test(id) && value && Number.isInteger(value.score) && value.score >= 0 && value.score <= 999999999) out[id] = { score: value.score, frames: Math.max(0, Math.floor(value.frames || 0)), balls: Math.max(0, Math.floor(value.balls || 0)) };
    return out;
  } catch { return {}; }
}
function loadCompleted() { try { const raw = safeParse(localStorage.getItem(COMPLETE_KEY) || '{}', {}); return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}; } catch { return {}; } }
function persistBest() { try { localStorage.setItem(BEST_KEY, JSON.stringify(bestMap)); } catch {} }
function getBest(id = currentTable?.id || 'custom') { return bestMap[id]?.score || 0; }
function setBest(id, score, frames = 0, balls = 0) {
  const clean = Math.max(0, Math.min(999999999, Math.floor(Number(score) || 0)));
  if (!/^[A-Za-z0-9_-]{1,40}$/.test(id)) return false;
  const old = bestMap[id];
  if (!old || clean > old.score || (clean === old.score && frames > 0 && (old.frames === 0 || frames < old.frames))) {
    bestMap[id] = { score: clean, frames: Math.max(0, Math.floor(frames)), balls: Math.max(0, Math.floor(balls)) }; persistBest(); updateBestLabels(); return true;
  }
  return false;
}
function updateBestLabels() {
  text('title-best', Object.values(bestMap).reduce((m, v) => Math.max(m, v.score || 0), 0));
  text('title-completed', `${OFFICIAL_TABLES.filter(t => completed[t.id]).length} / 20`);
}
function readSlots() {
  try {
    const raw = safeParse(localStorage.getItem(SLOTS_KEY) || '[]', []); if (!Array.isArray(raw)) return [null, null, null];
    return [0, 1, 2].map(i => {
      const slot = raw[i]; if (!slot || typeof slot.name !== 'string' || !slot.table) return null;
      try { return { name: slot.name.slice(0, 24), updated: String(slot.updated || ''), table: validateSchema(slot.table) }; } catch { return null; }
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
      if (![entry.score, entry.frames, entry.balls].every(Number.isInteger) || entry.score < 0 || entry.frames < 1 || entry.balls < 1) continue;
      out[date] = {
        score: entry.score, frames: entry.frames, balls: entry.balls,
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
function baseScore() { return world?.score || 0; }
function dailyScore() { return Math.round(baseScore() * (activeDaily?.modifier.scoreMultiplier || 1)); }
function markDailyComplete(variant, score) {
  // Called only by the genuine complete result path for the unchanged selected official table.
  if (!variant || world?.status !== 'complete' || currentOfficial !== variant.levelIndex || currentTable.id !== variant.levelId) return false;
  if (!dailyProgress.dates.includes(variant.date)) dailyProgress.dates = [...dailyProgress.dates, variant.date].sort();
  const previous = dailyBestMap[variant.date];
  if (!previous || score > previous.score || (score === previous.score && world.frame < previous.frames)) {
    dailyBestMap[variant.date] = {
      score, frames: world.frame, balls: world.ballsUsed,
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
  text('daily-par', `挑战目标 ${variant.modifier.targetSeconds.toFixed(1)} 秒 · 参考物理不变`);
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
  panel.textContent = `每日挑战 · ${activeDaily.date} UTC · SEED ${activeDaily.seedHex} · 第 ${activeDaily.levelNumber} 弹台「${activeDaily.levelName}」 · ${activeDaily.modifier.label} · 目标 ${activeDaily.modifier.targetSeconds.toFixed(1)} 秒 · 每日最佳 ${best ? `${best.score} 分` : '—'}`;
}
function startDaily(dateStr = utcToday()) {
  const variant = getVariant(dateStr);
  loadTable(variant.levelIndex, { officialIndex: variant.levelIndex, daily: variant });
  toast(`每日挑战 ${variant.date}：${variant.modifier.label}`);
  return copyVariant(variant);
}
function saveSlot(index, table = editor.level, name = '') {
  if (![0, 1, 2].includes(index)) return false;
  try {
    const clean = validateSchema(cloneTable(table)), slots = readSlots(), slotName = String(name || clean.name || slots[index]?.name || `弹台槽 ${index + 1}`).slice(0, 24);
    clean.name = slotName; clean.reference = null;
    slots[index] = { name: slotName, updated: new Date().toISOString(), table: clean }; return writeSlots(slots);
  } catch { return false; }
}

function report(kind, payload = {}) {
  const frame = { kind, ...payload }; if (frame.score !== undefined) frame.score = Math.max(0, Math.floor(frame.score));
  reports.push(frame); if (reports.length > 300) reports.shift();
  try {
    if (reportTarget) reportTarget(frame);
    else if (window.parent !== window) window.parent.postMessage({ source: 'lightgame', type: 'lightgame:report', payload: frame }, '*');
  } catch {}
}
function goalProgress() {
  if (!world) return 0; const s = currentTable.settings, parts = [];
  if (s.goalScore > 0) parts.push(Math.min(1, world.score / s.goalScore));
  if (s.goalRings > 0) parts.push(Math.min(1, world.rings.size / s.goalRings));
  if (s.goalTargets > 0) parts.push(Math.min(1, world.targets.size / s.goalTargets));
  return Math.round(100 * parts.reduce((a, b) => a + b, 0) / Math.max(1, parts.length));
}
function reportProgress() {
  if (!world) return; report('progress', { score: dailyScore(), progress: goalProgress(), rings: world.rings.size, targets: world.targets.size, balls: world.ballsUsed }); progressReported = true;
}
function text(id, value) { const el = $(id); if (el) { const s = String(value); if (el.textContent !== s) el.textContent = s; } }
function toast(message, error = false) { const el = $('toast'); el.textContent = message; el.classList.toggle('error', !!error); el.classList.add('show'); toastFrames = 150; }
function escapeHTML(value) { return String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch])); }
function closeModal() { $('modal-backdrop').classList.add('hidden'); }
function showModal(title, html) { $('modal-title').textContent = title; $('modal-content').innerHTML = html; $('modal-backdrop').classList.remove('hidden'); }

const editor = new PinlightEditor(canvas, {
  onChange: (level, label) => { syncInspector(level); updateHistoryButtons(); if (label === '拖动构件') syncSelection(); },
  onSelect: () => syncSelection(), onValidate: () => validationMessage(runValidation())
});
editor.load(createEmptyTable());

function syncInspector(level = editor.level) {
  if (!level) return; $('level-name').value = level.name; $('level-hint').value = level.hint || '';
  const s = level.settings;
  $('gravity-input').value = s.gravity; text('gravity-value', s.gravity);
  for (const [id, value] of Object.entries({ 'balls-input': s.balls, 'goalscore-input': s.goalScore, 'goalrings-input': s.goalRings, 'goaltargets-input': s.goalTargets, 'combowindow-input': s.comboWindow, 'combocap-input': s.comboCap, 'maxframes-input': s.maxFrames })) $(id).value = value;
  text('hud-level', level.name); text('hud-hint', level.hint || '空格发射，Z/X 控制挡板');
}
function updateHistoryButtons() { $('undo-btn').disabled = !editor.undoStack.length; $('redo-btn').disabled = !editor.redoStack.length; }
const FIELD_DEFS = {
  flipper: [['side', '挡板方向', 'select', ['left', 'right']], ['length', '长度', 60, 170, 5], ['rest', '静止角', -210, 210, 1], ['active', '抬起角', -210, 210, 1], ['spring', '弹簧响应', 4, 32, 1], ['power', '力度', 0, 500, 10]],
  launcher: [['angle', '发射角', -175, -5, 1], ['power', '发射力度', 250, 1200, 10]],
  kicker: [['mode', '弹射模式', 'select', ['slingshot', 'kicker']], ['length', '长度', 35, 220, 5], ['angle', '角度', -180, 180, 5], ['power', '弹射力度', 50, 800, 10], ['score', '得分', 0, 5000, 10]],
  ring: [['r', '半径', 14, 48, 1], ['angle', '角度', -180, 180, 5], ['score', '得分', 1, 5000, 10]],
  gate: [['length', '长度', 30, 220, 5], ['angle', '角度', -180, 180, 5], ['dir', '允许方向', 'select', [1, -1]]],
  bumper: [['r', '半径', 14, 48, 1], ['power', '弹射力度', 50, 800, 10], ['score', '得分', 1, 5000, 10]],
  target: [['r', '半径', 12, 42, 1], ['score', '得分', 1, 5000, 10]],
  wall: [['length', '长度', 25, 850, 5], ['angle', '角度', -180, 180, 5], ['thickness', '厚度', 2, 20, 1]],
  drain: [['length', '长度', 30, 300, 5], ['angle', '角度', -180, 180, 5]]
};
function syncSelection() {
  const c = editor.selectedComponent(); $('selection-empty').classList.toggle('hidden', !!c); $('selection-controls').classList.toggle('hidden', !c);
  $('rotate-left').disabled = !c || ['bumper', 'target'].includes(c.type); $('rotate-right').disabled = $('rotate-left').disabled;
  if (!c) { $('selected-fields').textContent = ''; return; }
  $('selected-label').value = `${c.type} · ${c.id} · (${c.x}, ${c.y})`;
  $('selected-fields').innerHTML = FIELD_DEFS[c.type].map(([key, label, a, b, step]) => {
    if (a === 'select') return `<div class="field"><label>${label}</label><select data-prop="${key}">${b.map(v => `<option value="${v}" ${String(c[key]) === String(v) ? 'selected' : ''}>${key === 'side' ? (v === 'left' ? '左挡板' : '右挡板') : key === 'mode' ? (v === 'slingshot' ? '弹弓 slingshot' : '踢脚 kicker') : v}</option>`).join('')}</select></div>`;
    return `<div class="field"><label>${key} · ${label}</label><input type="number" data-prop="${key}" value="${c[key]}" min="${a}" max="${b}" step="${step}"></div>`;
  }).join('');
  for (const input of $('selected-fields').querySelectorAll('[data-prop]')) input.addEventListener('change', () => {
    const key = input.dataset.prop, def = FIELD_DEFS[c.type].find(v => v[0] === key), value = def[2] === 'select' ? (['dir'].includes(key) ? Number(input.value) : input.value) : Number(input.value);
    if (!editor.updateSelected({ [key]: value })) toast('参数未改变或超出边界', true); syncSelection();
  });
}
function validationMessage(result) { lastValidation = result; const el = $('validation-text'); el.textContent = result.message; el.classList.toggle('ok', !!result.ok); el.classList.toggle('bad', !result.ok); return result; }
function runValidation() { const result = editor.validate(); validationMessage(result); return result; }

function setMode(next) {
  mode = next; document.body.classList.remove('title-mode', 'level-mode', 'editor-mode', 'play-mode'); document.body.classList.add(`${next === 'levels' ? 'level' : next}-mode`);
  $('title-screen').classList.toggle('hidden', next !== 'title'); $('level-screen').classList.toggle('hidden', next !== 'levels');
  if (next !== 'play') $('result-screen').classList.add('hidden');
  $('editor-actions').classList.toggle('hidden', next !== 'editor'); $('play-actions').classList.toggle('hidden', next !== 'play');
  editor.setActive(next === 'editor');
  for (const [id, active] of [['nav-title', next === 'title'], ['nav-levels', next === 'levels'], ['nav-editor', next === 'editor']]) $(id).classList.toggle('active', active);
  $('pause-btn').disabled = next !== 'play'; $('back-editor-btn').classList.toggle('hidden', !testing);
  $('reference-btn').classList.toggle('hidden', !currentTable?.reference);
  text('mode-label', next === 'editor' ? 'BLUEPRINT / EDIT' : next === 'play' ? (testing ? 'WORKSHOP / TEST' : activeDaily ? `DAILY / ${activeDaily.date}` : `ARCHIVE / ${String(currentOfficial + 1).padStart(2, '0')}`) : next === 'levels' ? 'ARCHIVE / 20' : 'PINLIGHT / 01');
  text('hud-state', next === 'editor' ? '编辑中' : next === 'play' ? (paused ? '已暂停' : world?.status === 'ready' ? '待发射' : '运行中') : '待机');
  audio.setMode(next === 'play' ? 'play' : next === 'editor' ? 'editor' : 'title');
}
function clearInputs() { keys.clear(); if (world) { world.setFlipper('left', false); world.setFlipper('right', false); } document.querySelectorAll('.touch-key').forEach(b => b.classList.remove('active')); }
function clearParticles() { for (const p of particles) p.alive = false; trails.clear(); }
function showTitle() { testing = false; paused = false; replay = null; activeDaily = null; clearInputs(); closeModal(); $('stage-wrap').removeAttribute('data-daily-theme'); updateDailySession(); setMode('title'); updateBestLabels(); renderDailyPanel(); toastFrames = 0; $('toast').classList.remove('show'); }
function buildLevelGrid() {
  const grid = $('level-grid'); grid.textContent = '';
  OFFICIAL_TABLES.forEach((table, index) => {
    const button = document.createElement('button'), best = getBest(table.id); button.className = 'level-item';
    button.innerHTML = `<span class="num">${String(index + 1).padStart(2, '0')} / 20</span>${completed[table.id] ? '<span class="medal">已完成</span>' : best ? '<span class="medal">★</span>' : ''}<strong>${escapeHTML(table.name)}</strong><small>目标 ${table.settings.goalScore} 分 · 双环光轨</small>`;
    button.addEventListener('click', () => { audio.play('click'); loadTable(index); }); grid.appendChild(button);
  });
}
function openLevels() { buildLevelGrid(); setMode('levels'); }
function openEditor(table = null) {
  if (table) editor.load(table); currentTable = cloneTable(editor.level); currentOfficial = -1; activeDaily = null; testing = false; paused = false; world = null; replay = null; resultShown = false;
  $('stage-wrap').removeAttribute('data-daily-theme'); updateDailySession();
  syncInspector(); syncSelection(); setMode('editor'); clearParticles(); updateHUD(); return editor.level;
}
function loadTable(tableOrIndex = 0, options = {}) {
  const table = typeof tableOrIndex === 'number' ? OFFICIAL_TABLES[tableOrIndex] : tableOrIndex;
  const checked = validateSchema(table); currentTable = cloneTable(checked);
  currentOfficial = Number.isInteger(options.officialIndex) ? options.officialIndex : typeof tableOrIndex === 'number' ? tableOrIndex : -1;
  testing = !!options.test; activeDaily = options.daily ? getVariant(options.daily.date) : null; world = new Pinball(currentTable); paused = false; replay = null; resultShown = false; progressReported = false;
  hitstop = 0; shake = 0; clearInputs(); clearParticles();
  if (activeDaily) $('stage-wrap').dataset.dailyTheme = activeDaily.modifier.theme; else $('stage-wrap').removeAttribute('data-daily-theme');
  updateDailySession(); $('result-screen').classList.add('hidden'); setMode('play'); syncInspector(currentTable); updateHUD();
  report('ready', { game: 'pinlight-workshop', level: currentTable.id, ...(activeDaily ? { daily: { date: activeDaily.date, seed: activeDaily.seed, modifier: activeDaily.modifier.id } } : {}) }); return world;
}
function restart() { return currentTable ? loadTable(currentTable, { officialIndex: currentOfficial, test: testing, daily: activeDaily }) : null; }
function testBlueprint() {
  const result = editor.validate({ simulate: false }); validationMessage(result);
  if (!result.ok) { toast(result.message, true); return false; }
  loadTable(editor.level, { test: true }); toast('测试开始：空格发射，Z/X 或方向键控制挡板'); return true;
}
function launch(power = null, aim = 0) {
  if (mode !== 'play' || !world || paused || ['complete', 'gameOver'].includes(world.status)) return false;
  const ball = world.launch(power, aim); if (!ball) return false;
  trails.set(ball.id, []); audio.play('launch'); handleEvents(world.frameEvents, false); world.frameEvents = []; reportProgress(); updateHUD(); return ball;
}
function setFlipper(side, pressed) {
  if (!world || mode !== 'play' || paused || ['complete', 'gameOver'].includes(world.status)) return false;
  const changed = world.setFlipper(side, pressed); if (changed && pressed) audio.play('flipper'); return changed;
}
function togglePause(value = !paused) { if (mode !== 'play' || !world || ['complete', 'gameOver'].includes(world.status)) return false; paused = !!value; text('hud-state', paused ? '已暂停' : world.status === 'ready' ? '待发射' : '运行中'); $('pause-btn').textContent = paused ? '▶' : 'Ⅱ'; return paused; }
function referenceStates(reference, frame) { let l = 0, r = 0; for (const item of reference.script) { if (item.f > frame) break; l = item.l; r = item.r; } return { l, r }; }
function startReference() { if (mode !== 'play' || !currentTable.reference) { toast('这张蓝图没有参考输入', true); return false; } replay = currentTable.reference; paused = false; toast('正在播放真实发射与挡板参考输入'); return true; }

function spawnParticles(x, y, color, count = 10, force = 130) {
  for (let i = 0; i < count; i++) {
    const p = particles[particleCursor++ % particles.length], angle = i / Math.max(1, count) * Math.PI * 2 + visualFrame * .17;
    p.alive = true; p.x = x; p.y = y; p.vx = Math.cos(angle) * force * (.45 + i % 3 * .22); p.vy = Math.sin(angle) * force - 40;
    p.life = p.max = .32 + i % 4 * .065; p.color = color; p.size = 2 + i % 2;
  }
}
const EVENT_LABELS = { launch: '发射', flipperHit: '挡板击球', slingshot: '弹弓加速', kicker: '踢脚弹射', ring: '穿环计分', gatePass: '顺向过门', gateBlock: '逆向挡回', bumper: '缓冲柱', target: '靶标命中', wallHit: '墙体反射', drain: '弹球丢失', complete: '目标完成' };
function componentById(id) { return currentTable.components.find(c => c.id === id); }
function handleEvents(events, allowResult = true) {
  for (const event of events) {
    if (!EVENT_LABELS[event.type]) continue;
    if (event.type !== 'wallHit' || visualFrame % 3 === 0) addChainEvent(event);
    const c = componentById(event.component), ball = world?.balls.find(b => b.id === event.ball), x = c?.x ?? ball?.x ?? WIDTH / 2, y = c?.y ?? ball?.y ?? HEIGHT / 2;
    if (['ring', 'bumper', 'target', 'slingshot', 'kicker', 'flipperHit'].includes(event.type)) {
      const color = event.type === 'ring' ? '#43e7ed' : event.type === 'target' ? '#ff786d' : '#d8ae65'; spawnParticles(x, y, color, event.type === 'target' ? 18 : 10, event.type === 'flipperHit' ? 180 : 130);
      hitstop = Math.max(hitstop, event.type === 'target' ? 5 : 4); shake = Math.min(7, shake + (event.type === 'target' ? 4 : 2));
    }
    if (event.type === 'gatePass') { spawnParticles(x, y, '#43e7ed', 7, 90); audio.play('gate'); }
    if (['ring', 'target', 'bumper', 'slingshot', 'kicker'].includes(event.type)) { audio.play(event.type); reportProgress(); }
    if (event.type === 'flipperHit') audio.play('flipper');
    if (event.type === 'drain') { audio.play('drain'); shake = Math.min(7, shake + 3); trails.delete(event.ball); }
  }
  if (allowResult && world && !resultShown && ['complete', 'gameOver'].includes(world.status)) showResult(world.status === 'complete');
  updateHUD();
}
function addChainEvent(event) {
  const chain = $('event-chain'); chain.querySelector('.chain-empty')?.remove();
  const el = document.createElement('span'); el.className = `chain-event ${event.type === 'complete' || event.type === 'target' ? 'goal' : event.type === 'drain' ? 'fail' : ''}`;
  el.textContent = `${EVENT_LABELS[event.type]}${event.component ? ' · ' + event.component : ''}${event.points ? ` +${event.points}` : ''}`; chain.appendChild(el);
  while (chain.children.length > 6) chain.firstElementChild.remove();
}
function showResult(won) {
  if (!world || resultShown) return; resultShown = true; replay = null;
  if (activeDaily) { if (won) markDailyComplete(activeDaily, dailyScore()); }
  else {
    setBest(currentTable.id, world.score, world.frame, world.ballsUsed);
    if (won && currentOfficial >= 0) { completed[currentTable.id] = world.score; try { localStorage.setItem(COMPLETE_KEY, JSON.stringify(completed)); } catch {} }
  }
  $('result-symbol').textContent = won ? '⚑' : '×'; $('result-title').textContent = won ? '光轨目标完成' : '本局弹球耗尽';
  $('result-message').textContent = won ? `“${currentTable.name}”的得分、弹环和靶标目标均由真实碰撞完成。` : `${world.terminalReason || '目标尚未完成'}。调整发射与抬板时机，再试一次。`;
  text('result-score', dailyScore()); text('result-goals', `${goalProgress()}%`); text('result-time', `${(world.frame / 60).toFixed(1)}s`); text('result-balls', `${world.ballsUsed}/${currentTable.settings.balls}`);
  $('result-next').classList.toggle('hidden', !won || !!activeDaily || currentOfficial < 0 || currentOfficial >= 19); $('result-editor').classList.toggle('hidden', !testing && currentOfficial >= 0);
  $('result-screen').classList.remove('hidden'); text('hud-state', won ? '已完成' : '已失败'); audio.setMode('result'); audio.play(won ? 'complete' : 'drain');
  report(won ? 'complete' : 'gameOver', { score: dailyScore(), progress: goalProgress(), rings: world.rings.size, targets: world.targets.size, ...(won ? (activeDaily ? { daily: { date: activeDaily.date, seed: activeDaily.seed, streak: calculateStreak(dailyProgress.dates, activeDaily.date) } } : {}) : { reason: world.terminalReason.includes('帧上限') ? 'timeout' : 'drained' }) });
}
function updateFx(dt) {
  for (const p of particles) if (p.alive) { p.life -= dt; if (p.life <= 0) p.alive = false; else { p.vy += 170 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .985; } }
  shake = Math.max(0, shake - dt * 24); if (toastFrames > 0 && --toastFrames === 0) $('toast').classList.remove('show');
}
function update(dt = DT) {
  visualFrame++; updateFx(dt); audio.update(dt);
  if (mode !== 'play' || !world || paused || resultShown) return;
  if (hitstop > 0) { hitstop--; return; }
  if (replay) {
    if (world.status === 'ready') launch(replay.power, replay.aim);
    const state = referenceStates(replay, world.frame); world.setFlipper('left', !!state.l); world.setFlipper('right', !!state.r);
  }
  const events = world.step();
  for (const b of world.balls) if (b.alive) { if (!trails.has(b.id)) trails.set(b.id, []); const trail = trails.get(b.id); trail.push({ x: b.x, y: b.y }); if (trail.length > 13) trail.shift(); }
  handleEvents(events);
}
function updateHUD() {
  const table = mode === 'editor' ? editor.level : currentTable; text('hud-level', table?.name || '自由弹台');
  text('hud-score', String(dailyScore()).padStart(6, '0')); text('hud-balls', `${world?.ballsUsed || 0}/${table?.settings.balls || 3}`);
  text('hud-combo', `×${world?.multiplier || 1}${world?.combo > 1 ? ' · ' + world.combo : ''}`);
  if (world) { const s = currentTable.settings; text('hud-goals', `${world.rings.size}/${s.goalRings}环 · ${world.targets.size}/${s.goalTargets}靶`); text('hud-time', (world.frame / 60).toFixed(2).padStart(5, '0')); }
  else { text('hud-goals', `${table?.settings.goalRings || 0}环 · ${table?.settings.goalTargets || 0}靶`); text('hud-time', '00.00'); }
  if (mode === 'play' && world && !resultShown) text('hud-state', paused ? '已暂停' : world.status === 'ready' ? '待发射' : '运行中');
}

function lineFor(c, angle = c.angle) {
  if (c.type === 'flipper') { const a = angle * Math.PI / 180; return { ax: c.x, ay: c.y, bx: c.x + Math.cos(a) * c.length, by: c.y + Math.sin(a) * c.length }; }
  const e = endpoints({ ...c, angle }); return e;
}
function strokeLine(c, color, width, angle = null) {
  const l = lineFor(c, angle ?? c.angle); ctx.beginPath(); ctx.moveTo(l.ax, l.ay); ctx.lineTo(l.bx, l.by); ctx.lineWidth = width; ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.stroke(); return l;
}
function drawBackground(table) {
  const bg = ctx.createLinearGradient(0, 0, 0, HEIGHT); bg.addColorStop(0, '#0b1733'); bg.addColorStop(.55, '#071229'); bg.addColorStop(1, '#090d20'); ctx.fillStyle = bg; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.strokeStyle = '#24446528'; ctx.lineWidth = 1;
  for (let x = 0; x <= WIDTH; x += 20) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, HEIGHT); ctx.stroke(); }
  for (let y = 0; y <= HEIGHT; y += 20) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(WIDTH, y); ctx.stroke(); }
  ctx.strokeStyle = '#43e7ed16'; for (let x = 0; x <= WIDTH; x += 100) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, HEIGHT); ctx.stroke(); }
  for (let y = 0; y <= HEIGHT; y += 100) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(WIDTH, y); ctx.stroke(); }
  ctx.fillStyle = '#6686a7'; ctx.font = '9px ui-monospace,monospace'; ctx.fillText(`PLW / ${table.id.toUpperCase()}`, 48, 62); ctx.fillText('FIXED STEP 180 HZ', 430, 795);
  ctx.strokeStyle = '#d8ae6533'; ctx.setLineDash([3, 6]); ctx.beginPath(); ctx.arc(300, 400, 245, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = '#43e7ed0a'; ctx.beginPath(); ctx.arc(300, 370, 215, 0, Math.PI * 2); ctx.fill();
}
function drawWall(c) { ctx.shadowBlur = 0; strokeLine(c, '#020817', c.thickness + 8); strokeLine(c, '#8f764d', c.thickness + 3); strokeLine(c, '#d8ae65', Math.max(1, c.thickness - 3)); ctx.shadowBlur = 0; }
function drawKicker(c) {
  ctx.shadowColor = '#ff786d'; ctx.shadowBlur = 8; strokeLine(c, '#491d32', 16); strokeLine(c, '#ff786d', 8); strokeLine(c, '#ffd0a3', 2); ctx.shadowBlur = 0;
  const l = lineFor(c), mx = (l.ax + l.bx) / 2, my = (l.ay + l.by) / 2; ctx.fillStyle = '#ff9a85'; ctx.font = '8px ui-monospace,monospace'; ctx.fillText(c.mode === 'kicker' ? 'KICK' : 'SLING', mx - 13, my - 12);
}
function drawRing(c) {
  ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.angle * Math.PI / 180); ctx.shadowColor = '#43e7ed'; ctx.shadowBlur = 12;
  ctx.strokeStyle = '#43e7ed'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 0, c.r, c.r * .42, 0, .15, Math.PI * 1.55); ctx.stroke();
  ctx.strokeStyle = '#d8ae65'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, c.r + 5, c.r * .5, 0, Math.PI * 1.12, Math.PI * 1.9); ctx.stroke();
  ctx.shadowBlur = 0; ctx.fillStyle = '#87f7f2'; ctx.font = '8px ui-monospace,monospace'; ctx.textAlign = 'center'; ctx.fillText(c.score, 0, 3); ctx.restore();
}
function drawGate(c) {
  const l = lineFor(c); ctx.setLineDash([7, 5]); strokeLine(c, '#43e7ed', 3); ctx.setLineDash([]);
  const a = c.angle * Math.PI / 180, nx = -Math.sin(a) * c.dir, ny = Math.cos(a) * c.dir;
  ctx.strokeStyle = '#43e7ed'; ctx.fillStyle = '#43e7ed'; ctx.lineWidth = 2;
  for (const t of [-.25, .25]) { const x = c.x + Math.cos(a) * c.length * t, y = c.y + Math.sin(a) * c.length * t; ctx.beginPath(); ctx.moveTo(x - nx * 8, y - ny * 8); ctx.lineTo(x + nx * 6, y + ny * 6); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + nx * 10, y + ny * 10); ctx.lineTo(x + nx * 2 - ny * 5, y + ny * 2 + nx * 5); ctx.lineTo(x + nx * 2 + ny * 5, y + ny * 2 - nx * 5); ctx.closePath(); ctx.fill(); }
}
function drawBumper(c) {
  ctx.save(); ctx.translate(c.x, c.y); ctx.shadowColor = '#43e7ed'; ctx.shadowBlur = 12; ctx.fillStyle = '#0c2944'; ctx.beginPath(); ctx.arc(0, 0, c.r + 4, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0; ctx.strokeStyle = '#d8ae65'; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = '#123e55'; ctx.beginPath(); ctx.arc(0, 0, c.r - 5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#43e7ed'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, c.r - 10, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = '#d8f9f5'; ctx.font = 'bold 10px ui-monospace,monospace'; ctx.textAlign = 'center'; ctx.fillText(c.score, 0, 3); ctx.restore();
}
function drawTarget(c) {
  ctx.save(); ctx.translate(c.x, c.y); const hit = world?.targets.has(c.id); ctx.shadowColor = '#ff786d'; ctx.shadowBlur = hit ? 15 : 7; ctx.fillStyle = hit ? '#d8ae65' : '#401d38'; ctx.beginPath(); ctx.arc(0, 0, c.r, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0; ctx.strokeStyle = '#ff786d'; ctx.lineWidth = 3; ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, c.r * .55, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-c.r - 6, 0); ctx.lineTo(c.r + 6, 0); ctx.moveTo(0, -c.r - 6); ctx.lineTo(0, c.r + 6); ctx.stroke(); ctx.restore();
}
function drawLauncher(c) {
  ctx.save(); ctx.translate(c.x, c.y); ctx.rotate((c.angle + 90) * Math.PI / 180); ctx.fillStyle = '#101e38'; ctx.strokeStyle = '#d8ae65'; ctx.lineWidth = 2; ctx.fillRect(-16, -12, 32, 48); ctx.strokeRect(-16, -12, 32, 48);
  ctx.strokeStyle = '#43e7ed'; ctx.beginPath(); for (let y = -5; y < 28; y += 6) { ctx.moveTo(-11, y); ctx.lineTo(11, y + 4); } ctx.stroke();
  ctx.fillStyle = '#ff786d'; ctx.beginPath(); ctx.moveTo(0, -25); ctx.lineTo(-9, -10); ctx.lineTo(9, -10); ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.fillStyle = '#8299b6'; ctx.font = '8px ui-monospace,monospace'; ctx.fillText(`${c.power} PWR`, c.x - 57, c.y + 22);
}
function drawDrain(c) {
  strokeLine(c, '#02050e', 22); ctx.setLineDash([5, 7]); strokeLine(c, '#ff786d', 3); ctx.setLineDash([]); ctx.fillStyle = '#ff786d'; ctx.font = '9px ui-monospace,monospace'; ctx.textAlign = 'center'; ctx.fillText('DRAIN / 失球', c.x, c.y + 29); ctx.textAlign = 'start';
}
function drawFlipper(c) {
  const f = world && mode === 'play' ? world.flippers.get(c.id) : null, angle = f?.angle ?? c.rest;
  ctx.shadowColor = c.side === 'left' ? '#43e7ed' : '#ff786d'; ctx.shadowBlur = f?.pressed ? 15 : 6;
  strokeLine(c, '#030a18', 22, angle); strokeLine(c, c.side === 'left' ? '#43e7ed' : '#ff786d', 14, angle); strokeLine(c, '#e7f8ee', 3, angle); ctx.shadowBlur = 0;
  ctx.fillStyle = '#d8ae65'; ctx.beginPath(); ctx.arc(c.x, c.y, 10, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#13203b'; ctx.beginPath(); ctx.arc(c.x, c.y, 5, 0, Math.PI * 2); ctx.fill();
}
function drawSelection(c) {
  ctx.save(); ctx.strokeStyle = '#fff2a8'; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]);
  if (['flipper', 'kicker', 'gate', 'wall', 'drain'].includes(c.type)) { const l = lineFor(c); ctx.beginPath(); ctx.moveTo(l.ax, l.ay); ctx.lineTo(l.bx, l.by); ctx.lineWidth = 24; ctx.globalAlpha = .25; ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(c.x, c.y, (c.r || 18) + 8, 0, Math.PI * 2); ctx.stroke(); }
  ctx.restore();
}
function drawBalls() {
  if (!world || mode !== 'play') return;
  for (const b of world.balls) {
    if (!b.alive) continue; const trail = trails.get(b.id) || [];
    for (let i = 0; i < trail.length; i++) { const p = trail[i]; ctx.globalAlpha = (i + 1) / trail.length * .22; ctx.fillStyle = '#43e7ed'; ctx.beginPath(); ctx.arc(p.x, p.y, b.r * (i + 1) / trail.length, 0, Math.PI * 2); ctx.fill(); }
    ctx.globalAlpha = 1; const g = ctx.createRadialGradient(b.x - 3, b.y - 4, 1, b.x, b.y, b.r); g.addColorStop(0, '#ffffff'); g.addColorStop(.35, '#b9fbf4'); g.addColorStop(.75, '#6aa5b6'); g.addColorStop(1, '#14223c');
    ctx.shadowColor = '#43e7ed'; ctx.shadowBlur = 13; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
  }
}
function render() {
  visualFrame++; const table = mode === 'editor' ? editor.level : currentTable; if (!table) return;
  ctx.save(); const sx = shake ? Math.sin(visualFrame * 2.17) * shake : 0, sy = shake ? Math.cos(visualFrame * 1.71) * shake * .6 : 0; ctx.translate(sx, sy);
  drawBackground(table);
  for (const c of table.components) if (c.type === 'wall') drawWall(c);
  for (const c of table.components) if (c.type === 'drain') drawDrain(c);
  for (const c of table.components) if (c.type === 'gate') drawGate(c);
  for (const c of table.components) if (c.type === 'ring') drawRing(c);
  for (const c of table.components) if (c.type === 'kicker') drawKicker(c);
  for (const c of table.components) if (c.type === 'bumper') drawBumper(c);
  for (const c of table.components) if (c.type === 'target') drawTarget(c);
  for (const c of table.components) if (c.type === 'launcher') drawLauncher(c);
  for (const c of table.components) if (c.type === 'flipper') drawFlipper(c);
  drawBalls();
  for (const p of particles) if (p.alive) { ctx.globalAlpha = Math.max(0, p.life / p.max); ctx.fillStyle = p.color; ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size); } ctx.globalAlpha = 1;
  if (mode === 'editor') { const selected = editor.selectedComponent(); if (selected) drawSelection(selected); if (editor.hover) { ctx.strokeStyle = '#43e7ed88'; ctx.beginPath(); ctx.moveTo(editor.hover.x - 8, editor.hover.y); ctx.lineTo(editor.hover.x + 8, editor.hover.y); ctx.moveTo(editor.hover.x, editor.hover.y - 8); ctx.lineTo(editor.hover.x, editor.hover.y + 8); ctx.stroke(); } }
  ctx.restore(); updateHUD();
}

function exportShare() {
  try { const code = encodeTable(mode === 'editor' ? editor.level : currentTable); showModal('导出弹台分享码', `<p class="modal-note">格式：LGW1-pinlight-规范 UTF-8 JSON 的 base64url-4 位校验。包含全部构件、目标与参考输入。</p><textarea class="code-area" id="export-code" readonly>${code}</textarea><div class="modal-actions"><button id="copy-code">复制</button></div>`); $('copy-code').addEventListener('click', async () => { try { await navigator.clipboard?.writeText(code); $('export-code').select(); toast('分享码已复制或选中'); } catch { $('export-code').select(); toast('已选中，请手动复制'); } }); return code; }
  catch (error) { toast(error.message, true); return null; }
}
function importShare() {
  showModal('导入弹台分享码', '<p class="modal-note">粘贴完整 LGW1-pinlight 分享码。命名空间、校验和、schema 或规范编码损坏都会明确拒绝。</p><textarea class="code-area" id="import-code"></textarea><p class="modal-note danger" id="import-error"></p><div class="modal-actions"><button class="primary" id="import-confirm">验证并导入</button></div>');
  $('import-confirm').addEventListener('click', () => { try { const table = decodeTable($('import-code').value); openEditor(table); closeModal(); audio.play('save'); toast('分享码完整往返，已载入工坊'); } catch (error) { $('import-error').textContent = error.message; toast(error.message, true); } }); return true;
}
function openSlots() {
  const slots = readSlots(); showModal('本地弹台槽位', `<p class="modal-note">三个槽位均只保存在本机 localStorage，键名前缀为 plw。保存会清空参考输入，之后可用同一有界采样器重新验证。</p><div class="slot-list">${slots.map((slot, i) => `<div class="slot ${slot ? '' : 'empty'}"><div><h3>${i + 1}. ${slot ? escapeHTML(slot.name) : '空槽位'}</h3><p>${slot ? `${slot.table.components.length} 构件 · ${escapeHTML(slot.updated)}` : '将当前工坊蓝图保存到这里'}</p><input class="inline-input" id="slot-name-${i}" maxlength="24" value="${slot ? escapeHTML(slot.name) : `我的弹台 ${i + 1}`}" aria-label="槽位名称"></div><div class="slot-buttons"><button data-slot="save" data-index="${i}">${slot ? '覆盖' : '保存'}</button>${slot ? `<button data-slot="load" data-index="${i}">载入</button><button data-slot="rename" data-index="${i}">重命名</button><button class="danger" data-slot="delete" data-index="${i}">删除</button>` : ''}</div></div>`).join('')}</div>`);
  for (const button of $('modal-content').querySelectorAll('[data-slot]')) button.addEventListener('click', () => {
    const i = Number(button.dataset.index), action = button.dataset.slot, slotsNow = readSlots(), name = $(`slot-name-${i}`).value.trim();
    if (action === 'save') { if (!saveSlot(i, editor.level, name)) toast('蓝图无效，无法保存', true); else { audio.play('save'); toast(`已${slotsNow[i] ? '覆盖' : '保存'}槽位 ${i + 1}`); } }
    if (action === 'load' && slotsNow[i]) { openEditor(slotsNow[i].table); closeModal(); toast(`已载入“${slotsNow[i].name}”`); return; }
    if (action === 'rename' && slotsNow[i]) { if (!name) toast('槽位名称不能为空', true); else { slotsNow[i].name = name.slice(0, 24); slotsNow[i].table.name = slotsNow[i].name; writeSlots(slotsNow[i] ? slotsNow : slots); } }
    if (action === 'delete') { slotsNow[i] = null; writeSlots(slotsNow); toast(`已删除槽位 ${i + 1}`); }
    if ($('modal-backdrop').classList.contains('hidden')) return; openSlots();
  }); return true;
}

function press(...codes) {
  let accepted = false;
  for (const raw of codes) {
    const code = String(raw); keys.add(code);
    if (['ArrowLeft', 'KeyZ', 'z', 'Z'].includes(code)) accepted = setFlipper('left', true) || accepted;
    else if (['ArrowRight', 'KeyX', 'x', 'X'].includes(code)) accepted = setFlipper('right', true) || accepted;
    else if (['Space', ' ', 'Spacebar'].includes(code)) accepted = !!launch() || accepted;
    else if (['KeyP', 'p', 'P'].includes(code)) { togglePause(); accepted = true; }
    else if (['KeyR', 'r', 'R'].includes(code)) { restart(); accepted = true; }
    else if (['KeyM', 'm', 'M'].includes(code)) { audio.toggleMute(); updateMute(); accepted = true; }
  }
  return accepted;
}
function keyup(code) { keys.delete(code); if (['ArrowLeft', 'KeyZ', 'z', 'Z'].includes(code)) setFlipper('left', false); if (['ArrowRight', 'KeyX', 'x', 'X'].includes(code)) setFlipper('right', false); }
function updateMute() { $('mute-btn').textContent = audio.muted ? '×' : '♪'; $('mute-btn').setAttribute('aria-label', audio.muted ? '取消静音' : '静音'); }
window.addEventListener('keydown', event => {
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(event.target.tagName)) return;
  if (mode === 'editor' && (event.ctrlKey || event.metaKey) && ['KeyZ', 'KeyY'].includes(event.code)) { event.preventDefault(); if (event.code === 'KeyZ' && !event.shiftKey) editor.undo(); else editor.redo(); return; }
  if (mode === 'editor' && ['KeyQ', 'KeyE'].includes(event.code)) { event.preventDefault(); editor.rotateSelected(event.code === 'KeyQ' ? -15 : 15); return; }
  if (mode === 'editor' && ['Delete', 'Backspace'].includes(event.code) && editor.selected >= 0) { event.preventDefault(); editor.delete(editor.selected); return; }
  if (!['ArrowLeft', 'ArrowRight', 'KeyZ', 'KeyX', 'Space', 'KeyP', 'KeyR', 'KeyM'].includes(event.code)) return;
  if (mode === 'play') event.preventDefault(); if (event.repeat && !['ArrowLeft', 'ArrowRight', 'KeyZ', 'KeyX'].includes(event.code)) return;
  audio.unlock(); press(event.code);
});
window.addEventListener('keyup', event => keyup(event.code)); window.addEventListener('blur', () => clearInputs());
document.addEventListener('visibilitychange', () => { accumulator = 0; lastTime = performance.now(); if (document.hidden && mode === 'play') togglePause(true); });
canvas.addEventListener('pointerdown', () => { if (mode !== 'editor') audio.unlock(); });
document.querySelectorAll('button').forEach(button => button.addEventListener('pointerdown', () => audio.unlock(), { passive: true }));

for (const button of document.querySelectorAll('[data-tool]')) button.addEventListener('click', () => { editor.setTool(button.dataset.tool); document.querySelectorAll('[data-tool]').forEach(b => b.classList.toggle('active', b === button)); });
$('undo-btn').addEventListener('click', () => { editor.undo(); updateHistoryButtons(); syncSelection(); }); $('redo-btn').addEventListener('click', () => { editor.redo(); updateHistoryButtons(); syncSelection(); });
$('level-name').addEventListener('change', () => editor.rename($('level-name').value)); $('level-hint').addEventListener('change', () => editor.setHint($('level-hint').value));
$('gravity-input').addEventListener('input', () => { editor.setSettings({ gravity: Number($('gravity-input').value) }); text('gravity-value', editor.level.settings.gravity); });
for (const [id, key] of Object.entries({ 'balls-input': 'balls', 'goalscore-input': 'goalScore', 'goalrings-input': 'goalRings', 'goaltargets-input': 'goalTargets', 'combowindow-input': 'comboWindow', 'combocap-input': 'comboCap', 'maxframes-input': 'maxFrames' })) $(id).addEventListener('change', () => editor.setSettings({ [key]: Number($(id).value) }));
$('rotate-left').addEventListener('click', () => { editor.rotateSelected(-15); syncSelection(); }); $('rotate-right').addEventListener('click', () => { editor.rotateSelected(15); syncSelection(); }); $('delete-selected-btn').addEventListener('click', () => { editor.delete(editor.selected); syncSelection(); });
$('immediate-check').addEventListener('change', () => { editor.setImmediateTest($('immediate-check').checked); if (editor.immediate) validationMessage(runValidation()); });
$('test-btn').addEventListener('click', testBlueprint); $('side-test-btn').addEventListener('click', testBlueprint); $('validate-btn').addEventListener('click', () => { const result = runValidation(); toast(result.message, !result.ok); });
$('save-btn').addEventListener('click', openSlots); $('export-btn').addEventListener('click', exportShare); $('import-btn').addEventListener('click', importShare); $('new-btn').addEventListener('click', () => openEditor(createEmptyTable()));
$('brand-home').addEventListener('click', showTitle); $('nav-title').addEventListener('click', showTitle); $('nav-levels').addEventListener('click', openLevels); $('nav-editor').addEventListener('click', () => openEditor());
$('quick-start').addEventListener('click', () => loadTable(0)); $('daily-start').addEventListener('click', () => startDaily()); $('open-editor').addEventListener('click', () => openEditor(createEmptyTable())); $('open-levels').addEventListener('click', openLevels); $('close-levels').addEventListener('click', showTitle);
$('platform-share').addEventListener('click', () => window.dp_share?.(getBest())); $('play-share-btn').addEventListener('click', () => window.dp_share?.(world?.score || 0));
$('launch-btn').addEventListener('click', () => launch()); $('reference-btn').addEventListener('click', startReference); $('restart-btn').addEventListener('click', restart); $('back-editor-btn').addEventListener('click', () => openEditor());
$('pause-btn').addEventListener('click', () => togglePause()); $('mute-btn').addEventListener('click', () => { audio.toggleMute(); updateMute(); });
$('result-restart').addEventListener('click', restart); $('result-next').addEventListener('click', () => { if (!activeDaily && currentOfficial >= 0 && currentOfficial < 19) loadTable(currentOfficial + 1); }); $('result-editor').addEventListener('click', () => openEditor()); $('result-title-btn').addEventListener('click', showTitle);
$('modal-close').addEventListener('click', closeModal); $('modal-backdrop').addEventListener('pointerdown', event => { if (event.target === $('modal-backdrop')) closeModal(); });
let touchBound = true;
for (const button of document.querySelectorAll('[data-action]')) {
  const action = button.dataset.action;
  button.addEventListener('pointerdown', event => { event.preventDefault(); audio.unlock(); button.classList.add('active'); try { button.setPointerCapture(event.pointerId); } catch {} if (action === 'launch') launch(); else setFlipper(action, true); });
  const release = event => { event.preventDefault(); button.classList.remove('active'); if (action !== 'launch') setFlipper(action, false); };
  button.addEventListener('pointerup', release); button.addEventListener('pointercancel', release); button.addEventListener('lostpointercapture', () => { button.classList.remove('active'); if (action !== 'launch') setFlipper(action, false); });
}

function state() {
  const s = currentTable?.settings || {};
  return {
    mode, status: world?.status || 'none', frame: world?.frame || 0, score: dailyScore(), baseScore: baseScore(),
    ballsUsed: world?.ballsUsed || 0, ballsLeft: world ? Math.max(0, s.balls - world.ballsUsed) : s.balls || 0,
    balls: world ? world.balls.map(b => ({ ...b })) : [], flippers: world ? world.flipperState() : { left: false, right: false, angles: {} },
    combo: world?.combo || 0, multiplier: world?.multiplier || 1, ringCount: world?.rings.size || 0, targetCount: world?.targets.size || 0,
    goals: { score: s.goalScore || 0, rings: s.goalRings || 0, targets: s.goalTargets || 0, progress: goalProgress() },
    events: world?.events || [], running: mode === 'play' && !!world && !paused && !resultShown, paused, testing, officialIndex: currentOfficial,
    noAuto, referenceActive: !!replay, resultVisible: !$('result-screen').classList.contains('hidden'), level: currentTable, table: currentTable,
    daily: copyVariant(activeDaily), dailyStreak: calculateStreak(dailyProgress.dates, utcToday()), best: activeDaily ? (dailyBestMap[activeDaily.date]?.score || 0) : getBest()
  };
}
const G = {
  err: window.__BOOTERR, step: (n = 60, dt = DT) => { for (let i = 0; i < n; i++) { update(dt); render(); } return state(); },
  upd: (n = 30, dt = DT) => { for (let i = 0; i < n; i++) update(dt); return state(); }, press, setNoAuto(value) { noAuto = !!value; audio.setNoAuto(noAuto); document.body.classList.toggle('no-auto', noAuto); accumulator = 0; return noAuto; },
  setReportTarget(fn) { reportTarget = typeof fn === 'function' ? fn : null; }, state,
  load: loadTable, launch, setFlipper, restart, sample: sampleTable, validate: validateTable, validateOfficial: validateOfficialTable, Pinball,
  openEditor, test: testBlueprint, showTitle, togglePause, startReference,
  daily: {
    seedFromDate, getVariant, prng: dailyPRNG, start: startDaily, today: utcToday,
    addUTCDate, recentDates, calculateStreak, isValidUTCDate,
    state: () => ({ active: copyVariant(activeDaily), dates: [...dailyProgress.dates], best: JSON.parse(JSON.stringify(dailyBestMap)), streak: calculateStreak(dailyProgress.dates, utcToday()) }),
    calendar: (date = utcToday()) => recentDates(date, 7).map(day => ({ date: day, complete: dailyProgress.dates.includes(day) })),
    reload: () => { dailyProgress = loadDailyProgress(); dailyBestMap = loadDailyBest(); renderDailyPanel(); updateDailySession(); }
  },
  editor, share: { encode: encodeTable, decode: decodeTable, export: exportShare, import: importShare },
  storage: { loadBest: () => cloneTable(bestMap), getBest, setBest, readSlots, saveSlot,
    loadSlot(i) { const slot = readSlots()[i]; return slot ? cloneTable(slot.table) : null; },
    renameSlot(i, name) { const slots = readSlots(); if (!slots[i] || !String(name).trim()) return false; slots[i].name = String(name).slice(0, 24); slots[i].table.name = slots[i].name; return writeSlots(slots); },
    deleteSlot(i) { const slots = readSlots(); if (![0, 1, 2].includes(i)) return false; slots[i] = null; return writeSlots(slots); },
    reloadAll() { bestMap = loadBest(); completed = loadCompleted(); dailyProgress = loadDailyProgress(); dailyBestMap = loadDailyBest(); audio.muted = (() => { try { return localStorage.getItem('plw.mute') === '1'; } catch { return false; } })(); updateBestLabels(); updateMute(); renderDailyPanel(); updateDailySession(); } },
  audio, bridge: { callShare: score => window.dp_share?.(score), names: () => ({ clickMore: typeof window.clickMore, dp_share: typeof window.dp_share, play68_share: typeof window.play68_share, goHome: typeof window.goHome, handleGlobalShare: (() => { try { return typeof window.parent.handleGlobalShare; } catch { return 'cross-origin'; } })() }) },
  tables: OFFICIAL_TABLES, reports, get touchBound() { return touchBound; }
};
window.G = G;

function frame(now) {
  const delta = Math.min(.1, Math.max(0, (now - lastTime) / 1000)); lastTime = now;
  if (!noAuto) { accumulator += delta; let steps = 0; while (accumulator >= DT && steps < 6) { update(DT); accumulator -= DT; steps++; } }
  render(); requestAnimationFrame(frame);
}

setMode('title'); updateBestLabels(); renderDailyPanel(); updateMute(); syncInspector(); updateHistoryButtons(); render(); requestAnimationFrame(frame);
if (params.has('daily')) {
  try { startDaily(params.get('daily')); } catch (error) { window.__BOOTERR.push(String(error?.message || error)); showTitle(); toast(error.message, true); }
}
if (params.get('shot') === 'editor') { openEditor(getOfficial(18)); editor.selected = editor.level.components.findIndex(c => c.type === 'ring'); syncSelection(); }
if (params.get('shot') === 'play') {
  loadTable(19); startReference(); let guard = 0; while (world.frame < 330 && guard++ < 500 && !resultShown) update(DT); render(); G.setNoAuto(true);
}
if (params.get('autotest') === '1') import('./autotest.js').then(module => module.runAutotest(G)).catch(error => { window.__BOOTERR.push(String(error?.message || error)); });
