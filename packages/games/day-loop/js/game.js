// Story Arcade application shell: UI, input, save slots, rewind, gallery, reports and debug hooks.
import { STORY } from './data.js';
import { EN_PACK } from './lang-en.js';
import { normalizeLang, localizeStory, uiText, STORY_COLLECTION_CATALOG } from './i18n.js';
import {
  ENGINE_VERSION, cloneVars, freshVars, freshState, nodeKind, nodeEdges, enterNode, availableChoices, choose,
  advance, analyzeGraph, graphSnapshot, sanitizeSave, completionScore, progressPercent, chapterOf, checkCond, applyEffects,
  seedFromDate, utcToday, getDailyVariant
} from './engine.js';
import { createArt, drawPortraitCard, drawAchievementBadge } from './art.js';
import { StoryAudio } from './audio.js';
import { runAutotest } from './autotest.js';

const PREFIX = STORY.prefix;
const KEY_LANG = PREFIX + 'lang';
function readSavedLang() {
  try {
    const saved = localStorage.getItem(KEY_LANG);
    if (saved === 'en' || saved === 'zh') return saved;
  } catch { /* ignore */ }
  try {
    const urlLang = new URLSearchParams(location.search).get('lang');
    if (urlLang === 'en' || urlLang === 'zh') return urlLang;
  } catch { /* ignore */ }
  return 'zh';
}
let lang = readSavedLang();
let story = localizeStory(STORY, EN_PACK, lang);
const $ = id => document.getElementById(id);
const canvas = $('stage');
const art = createArt(canvas, story);
const audio = new StoryAudio(story.id, PREFIX);
const KEY_AUTO = PREFIX + 'auto';
const KEY_SLOTS = PREFIX + 'slots';
const KEY_COLLECT = PREFIX + 'collect';
const KEY_READ = PREFIX + 'read';
const KEY_BEST = PREFIX + 'best';
const KEY_CHARS = PREFIX + 'chars';
const KEY_CHAPTERS = PREFIX + 'chapters';
const KEY_TIMELINE = PREFIX + 'timeline';
const RANK_KEYS = { true: 'rankTrue', good: 'rankGood', normal: 'rankNormal', bad: 'rankBad', hidden: 'rankHidden' };
function ui(key, params) { return uiText(lang, key, params); }
function rankLabel(rank) { return ui(RANK_KEYS[rank] || 'endingFallback'); }

let mode = 'title';
let state = null;
let history = [];
let currentKind = null;
let currentChoices = [];
let currentScene = '';
let currentPortrait = '';
let currentExpression = 'calm';
let titleTimer = 0;
let frameCount = 0;
let accumulated = 0;
let lastTime = performance.now();
let visualTime = 0;
let noAuto = false;
let testing = false;
let reportTarget = null;
let reports = [];
let progressReportedChapter = 0;
let panelKind = null;
let typing = { full: '', chars: [], shown: 0, done: true, active: false };
let nodeWasRead = false;
let fastForward = false;
let autoAdvanceTimer = 0;
let chapterBannerTimer = 0;
let toastTimer = 0;
let collect = loadCollect();
let readSet = loadRead();
let charSet = loadChars();
let clearedChapters = loadChapters();
let lastTimeline = loadTimeline();
let slots = loadSlots();
let best = loadBest();
let dailyVariant = null;
let panelArg = null;

function safeGet(key) { try { return localStorage.getItem(key); } catch { return null; } }
function safeSet(key, value) { try { localStorage.setItem(key, value); return true; } catch { return false; } }
function safeRemove(key) { try { localStorage.removeItem(key); } catch { /* ignore */ } }
function safeParse(text, fallback) { try { return JSON.parse(text); } catch { return fallback; } }
function findEnding(id) { return (story.endings || []).find(end => end.id === id) || null; }
function findChapter(n) { return chapterOf(story, n); }
function chapterLabel(ch) {
  const c = findChapter(ch);
  return c ? (c.kicker || ui('chapterFallback', { n: ch })) : ui('chapterFallback', { n: ch });
}
function dayLabelFor(day) {
  if (day === null || day === undefined) return '';
  if (story.dayLabel) return String(story.dayLabel).replace('{d}', day);
  return ui('dayFallback', { d: day });
}
function nodeTagText(node, chapter) {
  const c = findChapter(node.ch || chapter || 1);
  const parts = [c ? (c.kicker || ui('chapterFallback', { n: chapter || 1 })) : ui('chapterFallback', { n: chapter || 1 })];
  if (node.day !== undefined && node.day !== null) parts.push(dayLabelFor(node.day));
  return parts.join(' · ');
}
function formatChapterDay(chapter, day) {
  let out = chapterLabel(chapter);
  if (day !== null && day !== undefined) out += ' · ' + dayLabelFor(day);
  return out;
}
function refreshDailyVariant() {
  if (!dailyVariant) return null;
  const mods = story.dailyMods || [];
  const mod = mods.find(m => m.id === dailyVariant.modifierId) || mods[dailyVariant.index];
  if (mod) {
    dailyVariant = { ...dailyVariant, label: mod.label, desc: mod.desc, effects: { ...(dailyVariant.effects || {}) } };
  } else if (lang === 'en' && /[\u4e00-\u9fff]/.test(String(dailyVariant.label || ''))) {
    dailyVariant = { ...dailyVariant, label: 'Daily Modifier', desc: '' };
  }
  return dailyVariant;
}
function syncHistoryTexts() {
  for (const item of history) {
    const node = story.nodes[item.nodeId];
    if (node) { item.text = String(node.t || ''); item.speaker = String(node.sp || ''); }
  }
}
function updateLangButtons() {
  for (const code of ['zh', 'en']) {
    const btn = $('title-lang-' + code);
    if (btn) {
      const active = lang === code;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    }
  }
  document.querySelectorAll('.menu-lang button[data-lang]').forEach(btn => {
    const active = lang === btn.getAttribute('data-lang');
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
  const sw = $('title-lang-switch');
  if (sw) sw.setAttribute('aria-label', ui('langLabel'));
  const menuGroup = document.querySelector('.menu-lang');
  if (menuGroup) menuGroup.setAttribute('aria-label', ui('langLabel'));
}
function applyStaticTexts() {
  document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (key) el.textContent = ui(key);
  });
  document.querySelectorAll('[data-i18n-title]').forEach(el => {
    const key = el.getAttribute('data-i18n-title');
    if (key) el.setAttribute('title', ui(key));
  });
  document.querySelectorAll('[data-i18n-aria]').forEach(el => {
    const key = el.getAttribute('data-i18n-aria');
    if (key) el.setAttribute('aria-label', ui(key));
  });
  updateLangButtons();
}
function syncBridgeText() {
  try {
    window.descContent = story.intro || story.subtitle || story.title;
    window.shareTitle = lang === 'en' ? `${story.title} — interactive story` : `${story.title}：${story.subtitle || ''}`;
    window.lineLink = location.href;
  } catch { /* ignore */ }
}

function loadCollect() {
  const raw = safeParse(safeGet(KEY_COLLECT) || '[]', []);
  const valid = new Set((story.endings || []).map(end => end.id));
  return Array.isArray(raw) ? [...new Set(raw.filter(id => valid.has(id)))] : [];
}
function persistCollect() { safeSet(KEY_COLLECT, JSON.stringify(collect)); }
function loadRead() {
  const raw = safeParse(safeGet(KEY_READ) || '[]', []);
  const valid = new Set(Object.keys(story.nodes || {}));
  return new Set(Array.isArray(raw) ? raw.filter(id => valid.has(id)).slice(-5000) : []);
}
function persistRead() { safeSet(KEY_READ, JSON.stringify([...readSet])); }
function loadChars() {
  const valid = new Set(Object.keys(STORY.characters || {}));
  const raw = safeParse(safeGet(KEY_CHARS) || 'null', null);
  if (Array.isArray(raw)) return new Set(raw.filter(id => typeof id === 'string' && valid.has(id)));
  const derived = new Set();
  for (const nodeId of readSet) {
    const node = STORY.nodes[nodeId];
    if (node && node.p && valid.has(node.p)) derived.add(node.p);
  }
  return derived;
}
function persistChars() { safeSet(KEY_CHARS, JSON.stringify([...charSet])); }
function markCharacter(node) {
  if (!node || !node.p) return false;
  if (!(STORY.characters || {})[node.p] || charSet.has(node.p)) return false;
  charSet.add(node.p);
  persistChars();
  return true;
}
function loadChapters() {
  const valid = new Set((STORY.chapters || []).map(c => Number(c.n)));
  const raw = safeParse(safeGet(KEY_CHAPTERS) || 'null', null);
  if (Array.isArray(raw)) return new Set(raw.map(Number).filter(n => Number.isFinite(n) && valid.has(n)));
  const derived = new Set();
  for (const nodeId of readSet) {
    const node = STORY.nodes[nodeId];
    if (!node) continue;
    const ch = Number(node.ch);
    if (!Number.isFinite(ch)) continue;
    for (let c = 1; c < ch; c++) if (valid.has(c)) derived.add(c);
    if (node.ending && valid.has(ch)) derived.add(ch);
  }
  return derived;
}
function persistChapters() { safeSet(KEY_CHAPTERS, JSON.stringify([...clearedChapters].sort((a, b) => a - b))); }
function markChapterProgress(node, kind) {
  const ch = Number(node && node.ch);
  if (!Number.isFinite(ch)) return false;
  const valid = new Set((STORY.chapters || []).map(c => Number(c.n)));
  let changed = false;
  for (let c = 1; c < ch; c++) {
    if (valid.has(c) && !clearedChapters.has(c)) { clearedChapters.add(c); changed = true; }
  }
  if ((kind === 'ending' || (node && node.ending)) && valid.has(ch) && !clearedChapters.has(ch)) {
    clearedChapters.add(ch); changed = true;
  }
  if (changed) persistChapters();
  return changed;
}
function loadTimeline() {
  const raw = safeParse(safeGet(KEY_TIMELINE) || 'null', null);
  if (!raw || !Array.isArray(raw.nodes)) return { nodes: [], endingId: null };
  const nodes = raw.nodes.filter(id => typeof id === 'string' && STORY.nodes[id]).slice(-600);
  return { nodes, endingId: typeof raw.endingId === 'string' ? raw.endingId : null };
}
function timelineNodeIds() {
  if (history.length) return history.map(item => item.nodeId).filter(id => !!STORY.nodes[id]);
  return (lastTimeline.nodes || []).filter(id => !!STORY.nodes[id]);
}
function persistTimeline(endingId) {
  const nodes = history.map(item => item.nodeId).filter(id => !!STORY.nodes[id]);
  const eid = endingId !== undefined ? endingId : (state && state.ended ? state.endingId : null);
  lastTimeline = { nodes, endingId: eid || null };
  safeSet(KEY_TIMELINE, JSON.stringify(lastTimeline));
  return lastTimeline;
}
function chapterEntryNode(chapterNum) {
  const n = Number(chapterNum);
  for (const id of Object.keys(STORY.nodes)) {
    if (Number(STORY.nodes[id].ch) === n) return id;
  }
  return null;
}
function characterChapters(key) {
  const nums = new Set();
  for (const node of Object.values(STORY.nodes)) {
    if (node && node.p === key && Number.isFinite(Number(node.ch))) nums.add(Number(node.ch));
  }
  return [...nums].sort((a, b) => a - b);
}
function loadBest() {
  const n = Number(safeGet(KEY_BEST) || 0);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
}
function persistBest() { safeSet(KEY_BEST, String(Math.max(0, Math.floor(best)))); }
function loadSlots() {
  const raw = safeParse(safeGet(KEY_SLOTS) || '[]', []);
  const arr = Array.isArray(raw) ? raw : [];
  return [0, 1, 2].map(i => (arr[i] ? sanitizeSave(story, arr[i]) : null));
}
function persistSlots() { safeSet(KEY_SLOTS, JSON.stringify(slots)); }
function readAuto() { return sanitizeSave(story, safeParse(safeGet(KEY_AUTO) || 'null', null)); }
function writeAuto() {
  if (!state) return false;
  return safeSet(KEY_AUTO, JSON.stringify(makeSave()));
}

function currentScore() {
  if (!state) return completionScore(story, collect, 1, false);
  return completionScore(story, collect, state.chapter || 1, !!state.ended);
}
function currentProgress() {
  if (!state) return progressPercent(story, collect, 1, false);
  return progressPercent(story, collect, state.chapter || 1, !!state.ended);
}

function report(kind, payload = {}) {
  const frame = { kind, ...payload };
  if (frame.score !== undefined) frame.score = Math.max(0, Math.floor(Number(frame.score) || 0));
  if (frame.progress !== undefined) frame.progress = Math.max(0, Math.min(100, Math.round(Number(frame.progress) || 0)));
  reports.push(frame);
  if (reports.length > 500) reports.shift();
  try {
    if (reportTarget) reportTarget(frame);
    else if (window.parent !== window) window.parent.postMessage({ source: 'lightgame', type: 'lightgame:report', payload: frame }, '*');
  } catch { /* Reporting must never interrupt play. */ }
}

function text(id, value) {
  const el = $(id);
  if (!el) return;
  const s = String(value);
  if (el.textContent !== s) el.textContent = s;
}
function showToast(message, error = false) {
  const el = $('toast');
  el.textContent = message;
  el.classList.toggle('error', !!error);
  el.classList.add('show');
  toastTimer = 2.2;
}
function maskName(name) { return name; }

function applyTheme() {
  const ui = (story.theme && story.theme.ui) || {};
  const root = document.documentElement;
  if (ui.accent) root.style.setProperty('--accent', ui.accent);
  if (ui.accent2) root.style.setProperty('--accent2', ui.accent2);
  if (ui.panel) root.style.setProperty('--panel', ui.panel);
  if (ui.ink) root.style.setProperty('--ink', ui.ink);
  document.title = story.title + ' · ' + (story.enTitle || 'Story Arcade');
}

function makeSave() {
  return {
    v: 1, game: story.id, nodeId: state.nodeId, vars: cloneVars(state.vars),
    depth: state.depth, chapter: state.chapter, day: state.day, ended: !!state.ended,
    endingId: state.endingId || null,
    history: history.map(item => ({ ...item, vars: cloneVars(item.vars) })),
    savedAt: new Date().toISOString(), score: currentScore(),
    daily: dailyVariant ? { ...dailyVariant, effects: { ...(dailyVariant.effects || {}) } } : null
  };
}

function pushHistory(node) {
  history.push({
    nodeId: state.nodeId,
    vars: cloneVars(state.vars),
    depth: state.depth,
    chapter: state.chapter,
    day: state.day ?? null,
    ended: !!state.ended,
    endingId: state.endingId || null,
    text: String(node.t || ''),
    speaker: String(node.sp || ''),
    scene: node.scene || null
  });
  if (history.length > 600) history.splice(0, history.length - 600);
  persistTimeline();
}

function finishTyping(silent = false) {
  if (!typing.active || typing.done) return false;
  typing.shown = typing.chars.length;
  typing.done = true;
  renderDialogueText();
  revealChoices();
  updateContinueHint();
  if (!silent) audio.playSfx('advance');
  return true;
}
function skipTyping() { return finishTyping(false); }
function renderDialogueText() {
  if (!typing.active) return;
  const shown = typing.chars.slice(0, Math.max(0, Math.min(typing.chars.length, Math.floor(typing.shown)))).join('');
  text('text', shown);
}
function revealChoices() {
  const box = $('choices');
  box.innerHTML = '';
  if (mode !== 'play' || currentKind !== 'choice' || !typing.done) {
    box.classList.add('hidden');
    return;
  }
  box.classList.remove('hidden');
  currentChoices.forEach((item, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'choice-btn';
    btn.dataset.index = String(idx);
    btn.setAttribute('aria-label', ui('choiceAria', { n: idx + 1 }));
    const num = document.createElement('span');
    num.className = 'choice-num';
    num.textContent = String(idx + 1);
    const label = document.createElement('span');
    label.className = 'choice-label';
    label.textContent = item.choice.t;
    btn.appendChild(num);
    btn.appendChild(label);
    btn.addEventListener('click', event => {
      event.stopPropagation();
      if (event.isTrusted) audio.unlock();
      audio.playSfx('click');
      chooseByIndex(idx, { viaDom: true });
    });
    box.appendChild(btn);
  });
}
function updateContinueHint() {
  const hint = $('continue-hint');
  if (mode !== 'play') { hint.classList.add('hidden'); return; }
  if (currentKind === 'story') {
    hint.classList.remove('hidden');
    hint.textContent = typing.done ? ui('continueReady') : ui('continueSkip');
  } else if (currentKind === 'choice') {
    hint.classList.remove('hidden');
    hint.textContent = typing.done ? ui('choiceReady') : ui('continueSkip');
  } else hint.classList.add('hidden');
}

function nodeExpression(node) {
  if (node && node.face) return node.face;
  const ch = node && node.p ? (story.characters || {})[node.p] : null;
  return (ch && ch.defaultFace) || 'calm';
}

function applySceneForNode(node) {
  const sceneDef = (story.scenes || {})[node.scene] || {};
  currentScene = node.scene || (story.theme && story.theme.titleScene) || '';
  currentPortrait = node.p || '';
  currentExpression = nodeExpression(node);
  const bgm = node.bgm || sceneDef.bgm || 'calm';
  audio.setBgm(bgm);
}

function showChapterBanner(ch) {
  const chapter = findChapter(ch);
  if (!chapter) return;
  const el = $('chapter-banner');
  el.innerHTML = '';
  const k = document.createElement('div');
  k.className = 'chapter-kicker';
  k.textContent = chapter.kicker || ui('chapterFallback', { n: ch });
  const t = document.createElement('div');
  t.className = 'chapter-title';
  t.textContent = chapter.title || '';
  const s = document.createElement('div');
  s.className = 'chapter-sub';
  s.textContent = chapter.sub || '';
  el.appendChild(k); el.appendChild(t); el.appendChild(s);
  el.classList.remove('hidden');
  el.classList.remove('animate');
  void el.offsetWidth;
  el.classList.add('animate');
  chapterBannerTimer = 2.1;
}

function updateHud() {
  const chapter = state ? findChapter(state.chapter) : null;
  let hudChapter = chapter ? (chapter.kicker || ui('chapterFallback', { n: state.chapter })) : '';
  if (chapter && chapter.title) hudChapter += ' · ' + chapter.title;
  text('hud-chapter', hudChapter);
  const dayEl = $('hud-day');
  if (state && state.day !== null && state.day !== undefined && story.dayLabel) {
    dayEl.textContent = dayLabelFor(state.day);
    dayEl.classList.remove('hidden');
  } else dayEl.classList.add('hidden');
  text('hud-progress', `${collect.length}/${(story.endings || []).length}`);
  const dailyEl = $('hud-daily');
  if (dailyEl) {
    if (dailyVariant) {
      dailyEl.textContent = ui('titleDailyLong', { date: dailyVariant.date, label: dailyVariant.label });
      dailyEl.classList.remove('hidden');
    } else dailyEl.classList.add('hidden');
  }
  const autoBtn = $('btn-auto');
  if (autoBtn) {
    autoBtn.classList.toggle('active', fastForward);
    autoBtn.setAttribute('aria-pressed', fastForward ? 'true' : 'false');
    autoBtn.textContent = ui(fastForward ? 'hudAutoOn' : 'hudAuto');
  }
  const muteBtn = $('btn-mute');
  if (muteBtn) muteBtn.textContent = ui(audio.muted ? 'hudMuteOff' : 'hudMute');
}

function afterEnter(entry, options = {}) {
  const node = entry.node;
  markCharacter(node);
  markChapterProgress(node, entry.kind);
  const prevChapter = progressReportedChapter;
  state.depth = state.depth || 0;
  currentKind = entry.kind;
  currentChoices = entry.kind === 'choice' ? availableChoices(story, node, state.vars) : [];
  const wasRead = readSet.has(state.nodeId);
  nodeWasRead = wasRead;
  if (!wasRead) { readSet.add(state.nodeId); persistRead(); }
  applySceneForNode(node);
  typing = {
    full: String(node.t || ''),
    chars: Array.from(String(node.t || '')),
    shown: 0,
    done: !(node.t && node.t.length),
    active: mode === 'play' && !!(node.t && node.t.length)
  };
  if (fastForward && wasRead) { typing.shown = typing.chars.length; typing.done = true; typing.active = false; }
  text('speaker', node.sp || '');
  text('node-tag', nodeTagText(node, state.chapter));
  $('speaker-row').classList.toggle('hidden', !node.sp && !node.t);
  renderDialogueText();
  revealChoices();
  updateContinueHint();
  updateHud();
  autoAdvanceTimer = 0;

  if (options.showBanner !== false && node.ch && node.ch !== prevChapter && !noAuto) {
    showChapterBanner(node.ch);
  }
  if (node.ch && node.ch !== progressReportedChapter) {
    progressReportedChapter = node.ch;
    reportProgressFrame(node.ch);
  }

  if (entry.kind === 'ending') {
    handleEnding(entry.node.ending, options);
  }
  if (!options.noAutoSave) writeAuto();
}

function storyProgressData(endingId) {
  const totalEndings = Math.max(1, (story.endings || []).length);
  const endings = collect.length;
  const collectionRate = Math.round((endings / totalEndings) * 100);
  return {
    game: story.id, ending: endingId || null, endings, totalEndings, collectionRate,
    storyCleared: endings > 0, storyAllEndings: endings >= totalEndings, allEndings: endings >= totalEndings,
    storyEndings: endings, storyTotalEndings: (story.endings || []).length,
    story: true, daily: dailyVariant ? { date: dailyVariant.date, modifierId: dailyVariant.modifierId } : null
  };
}
function reportProgressFrame(chapter, endingId) {
  const data = storyProgressData(endingId);
  const score = currentScore();
  const prog = currentProgress();
  report('progress', {
    score, progress: prog, chapter: chapter ?? (state ? state.chapter : 1),
    endings: collect.length, totalEndings: data.totalEndings, collectionRate: data.collectionRate,
    ending: endingId || undefined, data
  });
}
function handleEnding(endingId, options = {}) {
  const ending = findEnding(endingId);
  if (!ending) return;
  const wasEmpty = collect.length === 0;
  const isNew = !collect.includes(endingId);
  if (isNew) {
    collect.push(endingId);
    persistCollect();
    audio.playSfx('unlock');
  }
  persistTimeline(endingId);
  const totalEndings = (story.endings || []).length;
  const data = storyProgressData(endingId);
  const firstClear = wasEmpty && collect.length === 1;
  const allEndings = totalEndings > 0 && collect.length >= totalEndings;
  const eventBase = { game: story.id, ending: endingId, endings: collect.length, totalEndings, collectionRate: data.collectionRate };
  if (isNew) report('event', { tag: 'ending_unlocked', event: 'story:ending_unlocked', data: { ...data, ...eventBase } });
  else report('event', { tag: 'ending_replay', event: 'story:ending_replay', data: { ...data, ...eventBase } });
  if (firstClear) report('event', { tag: 'first_clear', event: 'story:first_clear', data: { ...data, ...eventBase, firstClear: true } });
  if (allEndings) {
    report('event', { tag: 'all_endings', event: 'story:all_endings', data: { ...data, ...eventBase, allEndings: true } });
    report('event', { tag: 'collection_100', event: 'story:collection_100', data: { ...data, ...eventBase, collectionRate: 100 } });
  }
  const score = currentScore();
  if (score > best) { best = score; persistBest(); }
  reportProgressFrame(state ? state.chapter : 1, endingId);
  report('gameOver', { score, progress: 100, ending: endingId, endings: collect.length, data });
  report('complete', { score, progress: 100, ending: endingId, endings: collect.length, data });
  updateHud();
  showEndingScreen(ending, isNew);
}

function renderEndingContent(ending, isNew) {
  text('end-rank', rankLabel(ending.rank));
  text('end-title', ending.title);
  text('end-sub', ending.subtitle || story.title);
  const node = state ? story.nodes[state.nodeId] : null;
  text('end-text', (node && node.t) ? node.t : (ending.desc || ''));
  text('end-desc', ending.desc || '');
  text('end-stats', ui('endingStats', {
    c: collect.length, t: (story.endings || []).length, score: currentScore(),
    status: ui(isNew ? 'endingNew' : 'endingReplay')
  }));
}
function showEndingScreen(ending, isNew) {
  mode = 'ending';
  $('title-screen').classList.add('hidden');
  $('dialogue').classList.add('hidden');
  $('hud').classList.add('hidden');
  $('panel-backdrop').classList.add('hidden');
  panelKind = null;
  const screen = $('ending-screen');
  screen.classList.remove('hidden');
  renderEndingContent(ending, isNew);
  audio.setBgm('ending');
  audio.playSfx('ending');
}

function hideOverlays() {
  $('title-screen').classList.add('hidden');
  $('ending-screen').classList.add('hidden');
  $('panel-backdrop').classList.add('hidden');
  panelKind = null;
}

function startNew(options = {}) {
  hideOverlays();
  dailyVariant = options.dailyVariant || null;
  state = freshState(story);
  if (dailyVariant && dailyVariant.effects) applyEffects(state.vars, dailyVariant.effects, story.vars);
  history = [];
  progressReportedChapter = 0;
  fastForward = false;
  autoAdvanceTimer = 0;
  mode = 'play';
  $('hud').classList.remove('hidden');
  $('dialogue').classList.remove('hidden');
  pushHistory(story.nodes[state.nodeId]);
  if (dailyVariant) {
    report('event', {
      tag: 'daily_start', event: 'story:daily_start',
      data: { game: story.id, date: dailyVariant.date, seed: dailyVariant.seed, modifierId: dailyVariant.modifierId, label: dailyVariant.label, ...storyProgressData(null) }
    });
  }
  afterEnter({ node: story.nodes[state.nodeId], nodeId: state.nodeId, kind: nodeKind(story.nodes[state.nodeId]), ended: state.ended, endingId: state.endingId }, { showBanner: true });
  audio.playSfx('click');
  return true;
}

function startDaily(dateStr = utcToday()) {
  const variant = getDailyVariant(story, dateStr);
  startNew({ dailyVariant: variant });
  showToast(ui('dailyToast', { date: variant.date, label: variant.label }));
  return variant;
}

function restoreFromSave(save, options = {}) {
  if (!save) return false;
  dailyVariant = save.daily ? { ...save.daily } : null;
  refreshDailyVariant();
  state = {
    nodeId: save.nodeId,
    vars: cloneVars(save.vars),
    depth: save.depth,
    chapter: save.chapter,
    day: save.day,
    ended: save.ended,
    endingId: save.endingId
  };
  history = (save.history || []).map(item => {
    const node = story.nodes[item.nodeId] || {};
    return {
      ...item, vars: cloneVars(item.vars),
      text: String(node.t || item.text || ''), speaker: String(node.sp || item.speaker || ''),
      scene: node.scene || item.scene || null
    };
  });
  if (!history.length || history[history.length - 1].nodeId !== save.nodeId) {
    const node = story.nodes[save.nodeId];
    history.push({
      nodeId: save.nodeId, vars: cloneVars(save.vars), depth: save.depth, chapter: save.chapter,
      day: save.day, ended: save.ended, endingId: save.endingId,
      text: String(node.t || ''), speaker: String(node.sp || ''), scene: node.scene || null
    });
  }
  mode = 'play';
  $('title-screen').classList.add('hidden');
  $('ending-screen').classList.add('hidden');
  $('panel-backdrop').classList.add('hidden');
  panelKind = null;
  $('hud').classList.remove('hidden');
  $('dialogue').classList.remove('hidden');
  const node = story.nodes[save.nodeId];
  const kind = nodeKind(node);
  markCharacter(node);
  markChapterProgress(node, kind);
  persistTimeline(save.endingId || null);
  currentKind = kind;
  currentChoices = kind === 'choice' ? availableChoices(story, node, state.vars) : [];
  applySceneForNode(node);
  typing = {
    full: String(node.t || ''), chars: Array.from(String(node.t || '')),
    shown: 0, done: !(node.t && node.t.length), active: !!(node.t && node.t.length)
  };
  nodeWasRead = readSet.has(save.nodeId);
  if (!readSet.has(save.nodeId)) { readSet.add(save.nodeId); persistRead(); }
  text('speaker', node.sp || '');
  text('node-tag', nodeTagText(node, state.chapter));
  renderDialogueText();
  revealChoices();
  updateContinueHint();
  updateHud();
  if (kind === 'ending' || state.ended) {
    const ending = findEnding(node.ending || state.endingId);
    if (ending) {
      // Loading an ending save never re-unlocks or re-reports; just show the screen.
      showEndingScreen(ending, false);
    }
  }
  if (!options.silent) audio.playSfx('save');
  return true;
}

function continueGame() {
  const auto = readAuto();
  if (!auto) { showToast(ui('noAutoSave'), true); return false; }
  const ok = restoreFromSave(auto, { silent: true });
  if (ok) showToast(ui('autoLoaded'));
  return ok;
}

function chooseByIndex(index, options = {}) {
  if (mode !== 'play' || currentKind !== 'choice') return false;
  if (!typing.done) skipTyping();
  const item = currentChoices[index];
  if (!item) return false;
  const res = choose(story, state, item.index);
  if (!res.ok) { showToast(ui('choiceLocked'), true); return false; }
  audio.playSfx('choice');
  pushHistory(res.entry.node);
  afterEnter(res.entry, { via: options.viaDom ? 'dom' : 'api' });
  return true;
}

function advanceStory() {
  if (mode !== 'play' || currentKind !== 'story') return false;
  if (!typing.done) return skipTyping();
  const res = advance(story, state);
  if (!res.ok) return false;
  audio.playSfx('advance');
  pushHistory(res.entry.node);
  afterEnter(res.entry, { via: 'advance' });
  return true;
}

function jumpTo(nodeId, options = {}) {
  if (!story.nodes[nodeId]) return false;
  if (!state || options.fresh || mode === 'title') {
    state = { nodeId: story.start, vars: freshVars(story), depth: 0, chapter: 1, day: null, ended: false, endingId: null };
    history = [];
    progressReportedChapter = 0;
    if (!options.keepDaily) dailyVariant = null;
  }
  hideOverlays();
  mode = 'play';
  $('hud').classList.remove('hidden');
  $('dialogue').classList.remove('hidden');
  const entry = enterNode(story, state, nodeId);
  pushHistory(entry.node);
  afterEnter(entry, { showBanner: false, noAutoSave: options.noAutoSave });
  return true;
}

function rollbackTo(target) {
  let idx = -1;
  if (typeof target === 'number') idx = target;
  else if (typeof target === 'string') {
    for (let i = history.length - 1; i >= 0; i--) if (history[i].nodeId === target) { idx = i; break; }
  }
  if (idx < 0 || idx >= history.length) return false;
  const snap = history[idx];
  const node = story.nodes[snap.nodeId];
  if (!node) return false;
  state = {
    nodeId: snap.nodeId,
    vars: cloneVars(snap.vars),
    depth: snap.depth,
    chapter: snap.chapter,
    day: snap.day,
    ended: !!snap.ended,
    endingId: snap.endingId || null
  };
  history = history.slice(0, idx + 1);
  mode = 'play';
  $('title-screen').classList.add('hidden');
  $('ending-screen').classList.add('hidden');
  $('panel-backdrop').classList.add('hidden');
  panelKind = null;
  $('hud').classList.remove('hidden');
  $('dialogue').classList.remove('hidden');
  const kind = nodeKind(node);
  markCharacter(node);
  markChapterProgress(node, kind);
  persistTimeline(state.ended ? state.endingId : null);
  currentKind = kind;
  currentChoices = kind === 'choice' ? availableChoices(story, node, state.vars) : [];
  applySceneForNode(node);
  typing = { full: String(node.t || ''), chars: Array.from(String(node.t || '')), shown: 0, done: !(node.t && node.t.length), active: !!(node.t && node.t.length) };
  nodeWasRead = true;
  text('speaker', node.sp || '');
  text('node-tag', nodeTagText(node, state.chapter));
  renderDialogueText();
  revealChoices();
  updateContinueHint();
  updateHud();
  audio.setBgm(node.bgm || ((story.scenes || {})[node.scene] || {}).bgm || 'calm');
  audio.playSfx('click');
  showToast(ui('rollbackDone'));
  return true;
}

function toggleFastForward(force) {
  fastForward = typeof force === 'boolean' ? force : !fastForward;
  if (fastForward && mode === 'play' && currentKind && nodeWasRead && typing.active) {
    typing.shown = typing.chars.length; typing.done = true; typing.active = false;
    renderDialogueText(); revealChoices(); updateContinueHint();
  }
  if (!noAuto) showToast(ui(fastForward ? 'ffToastOn' : 'ffToastOff'));
  updateHud();
  return fastForward;
}

function toggleMute() {
  const muted = audio.toggleMute();
  updateHud();
  const t = $('btn-mute-title');
  if (t) t.textContent = ui(muted ? 'hudMuteOff' : 'hudMute');
  return muted;
}

function setBest(value) {
  const n = Math.max(0, Math.min(999999999, Math.floor(Number(value) || 0)));
  best = n;
  persistBest();
  return best;
}
function saveSlot(index) {
  if (![0, 1, 2].includes(index)) return false;
  if (!state) { showToast(ui('noStory'), true); return false; }
  slots[index] = makeSave();
  persistSlots();
  audio.playSfx('save');
  showToast(ui('savedSlot', { n: index + 1 }));
  if (panelKind === 'save' || panelKind === 'load') renderPanel();
  return true;
}
function loadSlot(index) {
  if (![0, 1, 2].includes(index)) return false;
  slots = loadSlots();
  const save = slots[index];
  if (!save) { showToast(ui('emptySlot'), true); return false; }
  const ok = restoreFromSave(save);
  if (ok) showToast(ui('loadedSlot', { n: index + 1 }));
  return ok;
}
function deleteSlot(index) {
  if (![0, 1, 2].includes(index)) return false;
  slots[index] = null;
  persistSlots();
  if (panelKind) renderPanel();
  return true;
}

function renderGalleryPanel() {
  const body = $('panel-body');
  body.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.className = 'gallery-wrap';
  const summary = document.createElement('div');
  summary.className = 'gallery-summary';
  summary.textContent = ui('gallerySummary', { c: collect.length, t: (story.endings || []).length });
  wrap.appendChild(summary);
  const shareRow = document.createElement('div');
  shareRow.className = 'slot-actions';
  const shareBtn = document.createElement('button');
  shareBtn.type = 'button'; shareBtn.className = 'small'; shareBtn.id = 'gallery-share-card';
  shareBtn.textContent = ui('galleryShareCard');
  shareBtn.addEventListener('click', () => openPanel('share'));
  shareRow.appendChild(shareBtn);
  wrap.appendChild(shareRow);
  const grid = document.createElement('div');
  grid.className = 'gallery-grid';
  (story.endings || []).forEach((ending, i) => {
    const unlocked = collect.includes(ending.id);
    const card = document.createElement('div');
    card.className = 'ending-card' + (unlocked ? ' unlocked' : ' locked');
    const idx = document.createElement('div');
    idx.className = 'ending-index';
    idx.textContent = ui('endingIndex', { n: String(i + 1).padStart(2, '0'), rank: rankLabel(ending.rank) });
    const title = document.createElement('div');
    title.className = 'ending-name';
    title.textContent = unlocked ? ending.title : ui('endingLocked');
    const desc = document.createElement('div');
    desc.className = 'ending-desc';
    desc.textContent = unlocked ? (ending.desc || '') : ui('hintPrefix') + (ending.hint || ui('hintFallback'));
    card.appendChild(idx); card.appendChild(title); card.appendChild(desc);
    if (unlocked) {
      const badge = document.createElement('div');
      badge.className = 'ending-badge';
      badge.textContent = ui('endingCollected');
      card.appendChild(badge);
    }
    grid.appendChild(card);
  });
  wrap.appendChild(grid);
  body.appendChild(wrap);
}

function renderSlotsPanel(modeForPanel) {
  const body = $('panel-body');
  body.innerHTML = '';
  slots = loadSlots();
  const wrap = document.createElement('div');
  wrap.className = 'slots-wrap';
  const note = document.createElement('p');
  note.className = 'panel-note';
  note.textContent = ui('slotsNote');
  wrap.appendChild(note);
  slots.forEach((slot, i) => {
    const card = document.createElement('div');
    card.className = 'slot-card';
    const head = document.createElement('div');
    head.className = 'slot-head';
    head.textContent = ui('slotHead', { n: i + 1 });
    card.appendChild(head);
    const info = document.createElement('div');
    info.className = 'slot-info';
    if (slot) {
      const node = story.nodes[slot.nodeId];
      const meta = formatChapterDay(slot.chapter, slot.day);
      info.textContent = `${meta} · ${String((node && node.t) || '').slice(0, 34)}${slot.savedAt ? ` · ${slot.savedAt.slice(0, 16).replace('T', ' ')}` : ''}`;
    } else info.textContent = ui('slotEmpty');
    card.appendChild(info);
    const actions = document.createElement('div');
    actions.className = 'slot-actions';
    if (modeForPanel === 'save') {
      const saveBtn = document.createElement('button');
      saveBtn.textContent = ui(slot ? 'slotOverwrite' : 'slotSaveHere');
      saveBtn.className = 'primary small';
      saveBtn.addEventListener('click', () => saveSlot(i));
      actions.appendChild(saveBtn);
    }
    if (slot) {
      const loadBtn = document.createElement('button');
      loadBtn.textContent = ui('slotLoad');
      loadBtn.className = 'small';
      loadBtn.addEventListener('click', () => { if (loadSlot(i)) closePanel(); });
      actions.appendChild(loadBtn);
      const delBtn = document.createElement('button');
      delBtn.textContent = ui('slotDelete');
      delBtn.className = 'small ghost';
      delBtn.addEventListener('click', () => deleteSlot(i));
      actions.appendChild(delBtn);
    }
    card.appendChild(actions);
    wrap.appendChild(card);
  });
  body.appendChild(wrap);
}

function renderBacklogPanel() {
  const body = $('panel-body');
  body.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.className = 'backlog-wrap';
  const note = document.createElement('p');
  note.className = 'panel-note';
  note.textContent = ui('backlogNote');
  wrap.appendChild(note);
  if (!history.length) {
    const empty = document.createElement('div');
    empty.className = 'slot-info';
    empty.textContent = ui('backlogEmpty');
    wrap.appendChild(empty);
  }
  history.forEach((item, idx) => {
    const row = document.createElement('button');
    row.className = 'backlog-item';
    row.type = 'button';
    const liveNode = story.nodes[item.nodeId] || {};
    const meta = document.createElement('span');
    meta.className = 'backlog-meta';
    const liveSpeaker = String(liveNode.sp || item.speaker || '');
    meta.textContent = `${idx + 1}. ${formatChapterDay(item.chapter, item.day)}${liveSpeaker ? ` · ${liveSpeaker}` : ''}`;
    const snippet = document.createElement('span');
    snippet.className = 'backlog-text';
    const liveText = String(liveNode.t || item.text || '');
    snippet.textContent = liveText.slice(0, 52) + (liveText.length > 52 ? '…' : '');
    row.appendChild(meta); row.appendChild(snippet);
    row.addEventListener('click', () => { rollbackTo(idx); });
    wrap.appendChild(row);
  });
  body.appendChild(wrap);
}

function renderMenuPanel() {
  const body = $('panel-body');
  body.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.className = 'menu-wrap';
  const langRow = document.createElement('div');
  langRow.className = 'menu-lang';
  langRow.setAttribute('role', 'group');
  langRow.setAttribute('aria-label', ui('langLabel'));
  const langLab = document.createElement('span');
  langLab.className = 'lang-label';
  langLab.textContent = ui('langLabel');
  langRow.appendChild(langLab);
  [['zh', 'langZh'], ['en', 'langEn']].forEach(([code, key]) => {
    const lb = document.createElement('button');
    lb.type = 'button';
    lb.id = 'menu-lang-' + code;
    lb.dataset.lang = code;
    lb.className = 'lang-btn' + (lang === code ? ' active' : '');
    lb.setAttribute('aria-pressed', lang === code ? 'true' : 'false');
    lb.textContent = ui(key);
    lb.addEventListener('click', () => setLanguage(code));
    langRow.appendChild(lb);
  });
  wrap.appendChild(langRow);
  const buttons = [
    ['menuContinue', () => closePanel()],
    ['menuSave', () => openPanel('save')],
    ['menuLoad', () => openPanel('load')],
    ['menuBacklog', () => openPanel('backlog')],
    ['menuGallery', () => openPanel('gallery')],
    ['menuGraph', () => openPanel('graph')],
    ['menuNotes', () => openPanel('notes')],
    ['menuShare', () => openPanel('share')],
    ['menuCompare', () => openPanel('compare')],
    ['menuCharacters', () => openPanel('characters')],
    ['menuEndingReview', () => openPanel('endingsReview')],
    ['menuChapters', () => openPanel('chapters')],
    ['menuAchievements', () => openPanel('achievements')],
    ['menuShareProgress', () => doShare()],
    ['menuTitle', () => { closePanel(); showTitle(); }]
  ];
  buttons.forEach(([key, fn]) => {
    const b = document.createElement('button');
    b.textContent = ui(key);
    b.addEventListener('click', fn);
    wrap.appendChild(b);
  });
  body.appendChild(wrap);
}

function renderPanel() {
  if (!panelKind) return;
  const titleKeys = {
    gallery: 'panelGallery', save: 'panelSave', load: 'panelLoad', backlog: 'panelBacklog',
    menu: 'panelMenu', graph: 'panelGraph', notes: 'panelNotes', share: 'panelShare',
    compare: 'panelCompare', characters: 'panelCharacters', endingsReview: 'panelEndingReview',
    chapters: 'panelChapters', achievements: 'panelAchievements'
  };
  text('panel-title', ui(titleKeys[panelKind] || 'panelDefault'));
  if (panelKind === 'gallery') renderGalleryPanel();
  else if (panelKind === 'save') renderSlotsPanel('save');
  else if (panelKind === 'load') renderSlotsPanel('load');
  else if (panelKind === 'backlog') renderBacklogPanel();
  else if (panelKind === 'menu') renderMenuPanel();
  else if (panelKind === 'graph') renderGraphPanel();
  else if (panelKind === 'notes') renderNotesPanel();
  else if (panelKind === 'share') renderSharePanel(panelArg);
  else if (panelKind === 'compare') renderComparePanel();
  else if (panelKind === 'characters') renderCharactersPanel();
  else if (panelKind === 'endingsReview') renderEndingsReviewPanel();
  else if (panelKind === 'chapters') renderChaptersPanel();
  else if (panelKind === 'achievements') renderAchievementsPanel();
}

function openPanel(kind, arg) {
  panelKind = kind;
  panelArg = arg !== undefined ? arg : null;
  $('panel-backdrop').classList.remove('hidden');
  renderPanel();
  audio.playSfx('click');
}
function closePanel() {
  panelKind = null;
  panelArg = null;
  $('panel-backdrop').classList.add('hidden');
}

function showTitle() {
  mode = 'title';
  panelKind = null;
  dailyVariant = null;
  state = null;
  history = [];
  currentKind = null;
  currentChoices = [];
  typing = { full: '', chars: [], shown: 0, done: true, active: false };
  audio.setBgm((story.theme && story.theme.titleBgm) || 'title');
  $('hud').classList.add('hidden');
  $('dialogue').classList.add('hidden');
  $('ending-screen').classList.add('hidden');
  $('panel-backdrop').classList.add('hidden');
  $('chapter-banner').classList.add('hidden');
  $('title-screen').classList.remove('hidden');
  renderTitleContent();
  render();
}

function renderTitleContent() {
  const auto = readAuto();
  const cont = $('btn-continue');
  if (auto) {
    cont.classList.remove('hidden');
    cont.textContent = ui('continuePrefix', { chapter: formatChapterDay(auto.chapter, auto.day) });
  } else { cont.classList.add('hidden'); cont.textContent = ui('titleContinue'); }
  text('title-h', story.title);
  text('title-en', story.enTitle);
  text('title-sub', story.subtitle || '');
  text('title-intro', story.intro || '');
  text('title-stats', ui('titleStats', {
    chapters: (story.chapters || []).length,
    branches: analyzeGraph(story).branchCount,
    endings: (story.endings || []).length
  }));
  text('title-best', ui('titleBest', { score: currentScore(), c: collect.length, t: (story.endings || []).length }));
  text('btn-mute-title', ui(audio.muted ? 'hudMuteOff' : 'hudMute'));
  text('title-collect', ui('titleCollect', { c: collect.length, t: (story.endings || []).length }));
  try {
    const todayVariant = getDailyVariant(story, utcToday());
    text('title-daily', ui('titleDailyLong', { date: todayVariant.date, label: todayVariant.label }));
    text('btn-daily', ui('titleDailyShort', { date: todayVariant.date }));
  } catch {
    text('title-daily', ui('titleDailyFallback'));
    text('btn-daily', ui('titleDailyFallback'));
  }
  updateLangButtons();
}

function render() {
  let scene = currentScene;
  let portrait = currentPortrait;
  let expression = currentExpression;
  if (mode === 'title') {
    scene = (story.theme && story.theme.titleScene) || scene;
    portrait = (story.theme && story.theme.titlePortrait) || '';
    expression = 'calm';
  } else if (mode === 'ending') {
    scene = currentScene;
    portrait = '';
  }
  art.render({ scene, portrait, expression, time: visualTime });
}

function update(dt) {
  visualTime += dt;
  frameCount++;
  if (toastTimer > 0) {
    toastTimer -= dt;
    if (toastTimer <= 0) $('toast').classList.remove('show');
  }
  if (chapterBannerTimer > 0) {
    chapterBannerTimer -= dt;
    if (chapterBannerTimer <= 0) $('chapter-banner').classList.add('hidden');
  }
  if (mode === 'play' && typing.active && !typing.done) {
    const speed = (fastForward && nodeWasRead) ? 9999 : 34;
    typing.shown += dt * speed;
    if (typing.shown >= typing.chars.length) {
      typing.shown = typing.chars.length;
      typing.done = true;
      typing.active = false;
      renderDialogueText();
      revealChoices();
      updateContinueHint();
      updateHud();
      autoAdvanceTimer = 0;
    } else {
      const prev = $('text').textContent.length;
      renderDialogueText();
      if (prev !== $('text').textContent.length && typing.chars.length) {
        const c = typing.chars[Math.max(0, Math.floor(typing.shown) - 1)];
        if (c !== ' ' && c !== '\n') audio.playSfx('advance');
      }
    }
  } else if (mode === 'play' && fastForward && !noAuto && typing.done && currentKind === 'story' && nodeWasRead) {
    autoAdvanceTimer += dt;
    if (autoAdvanceTimer >= 0.32) {
      autoAdvanceTimer = 0;
      advanceStory();
    }
  }
  audio.update();
}

function renderLoop(now) {
  const dtRaw = (now - lastTime) / 1000;
  const dt = Math.min(0.1, Math.max(0, Number.isFinite(dtRaw) ? dtRaw : 0));
  lastTime = now;
  accumulated += dt;
  const step = 1 / 60;
  let guard = 0;
  while (accumulated >= step && guard++ < 6) {
    update(step);
    accumulated -= step;
  }
  if (guard > 0) render();
  requestAnimationFrame(renderLoop);
}

function handleKey(e) {
  const code = e && e.code;
  if (!code) return false;
  if (code === 'KeyM') { toggleMute(); return true; }
  if (code === 'KeyL') { setLanguage(lang === 'zh' ? 'en' : 'zh'); return true; }
  if (code === 'Escape') {
    if (panelKind) { closePanel(); return true; }
    if (mode === 'play') { openPanel('menu'); return true; }
    if (mode === 'ending') { showTitle(); return true; }
    return false;
  }
  if (panelKind) return false;
  if (mode === 'play') {
    if (code === 'Space' || code === 'Enter' || code === 'KeyZ') {
      if (e.preventDefault) e.preventDefault();
      if (!typing.done) { skipTyping(); return true; }
      if (currentKind === 'story') { advanceStory(); return true; }
      return true;
    }
    if (/^(Digit|Numpad)[0-9]$/.test(code)) {
      if (!typing.done) return false;
      if (currentKind === 'choice') {
        const digit = Number(code.slice(-1));
        const idx = digit === 0 ? 9 : digit - 1;
        chooseByIndex(idx, { simulated: !e.isTrusted });
        return true;
      }
      return false;
    }
    if (code === 'KeyF') { toggleFastForward(); return true; }
    if (code === 'KeyC') { openPanel('characters'); return true; }
    if (code === 'KeyR') { openPanel('endingsReview'); return true; }
    if (code === 'KeyJ') { openPanel('chapters'); return true; }
    if (code === 'KeyA') { openPanel('achievements'); return true; }
    if (code === 'KeyB') { openPanel('backlog'); return true; }
    if (code === 'KeyS') { openPanel('save'); return true; }
    if (code === 'KeyH') { openPanel('gallery'); return true; }
    if (code === 'KeyG') { openPanel('graph'); return true; }
    if (code === 'KeyN') { openPanel('notes'); return true; }
    return false;
  }
  if (mode === 'title') {
    if (code === 'Enter') { startNew(); return true; }
    if (code === 'KeyG') { openPanel('gallery'); return true; }
    if (code === 'KeyC') { openPanel('characters'); return true; }
    if (code === 'KeyR') { openPanel('endingsReview'); return true; }
    if (code === 'KeyJ') { openPanel('chapters'); return true; }
    if (code === 'KeyA') { openPanel('achievements'); return true; }
    return false;
  }
  if (mode === 'ending') {
    if (code === 'Enter') { showTitle(); return true; }
    return false;
  }
  return false;
}

function onStagePointerDown(event) {
  if (mode !== 'play' || panelKind) return;
  if (event.isTrusted !== false) audio.unlock();
  if (!typing.done) { skipTyping(); return; }
  if (currentKind === 'story') advanceStory();
}

function doShare() {
  const score = currentScore();
  try {
    if (typeof window.dp_share === 'function') window.dp_share(score);
    else if (typeof window.parent !== 'undefined' && window.parent !== window && typeof window.parent.handleGlobalShare === 'function') window.parent.handleGlobalShare(score);
    else showToast(ui('shareProgressToast', { score, c: collect.length, t: (story.endings || []).length }));
  } catch { showToast(ui('shareUnsupported'), true); }
}

function renderGraphPanel() {
  const body = $('panel-body');
  body.innerHTML = '';
  const ids = Object.keys(story.nodes);
  const unlockedCount = ids.filter(id => readSet.has(id)).length;
  const info = document.createElement('p');
  info.className = 'panel-note';
  info.textContent = ui('graphInfo', { total: ids.length, u: unlockedCount, l: ids.length - unlockedCount });
  const legend = document.createElement('div');
  legend.className = 'graph-legend';
  legend.innerHTML = `<span><i class="legend-dot unlocked"></i>${ui('graphLegendUnlocked')}</span><span><i class="legend-dot locked"></i>${ui('graphLegendLocked')}</span><span><i class="legend-dot ending"></i>${ui('graphLegendEnding')}</span><span><i class="legend-dot choice"></i>${ui('graphLegendChoice')}</span>`;
  const scroll = document.createElement('div');
  scroll.className = 'graph-scroll';
  const NS = 'http://www.w3.org/2000/svg';
  const chapterNums = (story.chapters || []).map(c => Number(c.n));
  for (const id of ids) {
    const ch = Number(story.nodes[id].ch || 1);
    if (!chapterNums.includes(ch)) chapterNums.push(ch);
  }
  chapterNums.sort((a, b) => a - b);
  const groups = new Map();
  for (const ch of chapterNums) groups.set(ch, []);
  for (const id of ids) {
    const ch = Number(story.nodes[id].ch || 1);
    if (!groups.has(ch)) groups.set(ch, []);
    groups.get(ch).push(id);
  }
  const colW = 200, rowH = 22, padX = 76, padY = 58;
  const maxRows = Math.max(1, ...Array.from(groups.values()).map(list => list.length));
  const width = Math.max(900, padX * 2 + Math.max(1, chapterNums.length - 1) * colW + 150);
  const height = Math.max(360, padY * 2 + maxRows * rowH);
  const positions = new Map();
  chapterNums.forEach((ch, ci) => {
    groups.get(ch).forEach((id, ri) => {
      positions.set(id, { x: padX + ci * colW, y: padY + ri * rowH, ch });
    });
  });
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'graph-svg');
  svg.setAttribute('width', width);
  svg.setAttribute('height', height);
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', ui('graphAria', { title: story.title }));
  chapterNums.forEach((ch, ci) => {
    const c = findChapter(ch);
    const label = document.createElementNS(NS, 'text');
    label.setAttribute('x', padX + ci * colW);
    label.setAttribute('y', 28);
    label.setAttribute('class', 'graph-chapter');
    label.textContent = c ? `${c.kicker || ui('chapterFallback', { n: ch })}` : ui('chapterFallback', { n: ch });
    svg.appendChild(label);
  });
  const edgesG = document.createElementNS(NS, 'g');
  edgesG.setAttribute('class', 'graph-edges');
  for (const id of ids) {
    const from = positions.get(id);
    if (!from) continue;
    const edges = nodeEdges(story.nodes[id]);
    for (const edge of edges) {
      const to = positions.get(edge.to);
      if (!to) continue;
      const line = document.createElementNS(NS, 'line');
      line.setAttribute('x1', from.x + 8); line.setAttribute('y1', from.y);
      line.setAttribute('x2', to.x - 8); line.setAttribute('y2', to.y);
      const bothUnlocked = readSet.has(id) && readSet.has(edge.to);
      line.setAttribute('class', 'graph-edge' + (bothUnlocked ? ' unlocked' : ''));
      edgesG.appendChild(line);
    }
  }
  svg.appendChild(edgesG);
  const nodesG = document.createElementNS(NS, 'g');
  nodesG.setAttribute('class', 'graph-nodes');
  const historySet = new Set(history.map(item => item.nodeId));
  for (const id of ids) {
    const pos = positions.get(id);
    if (!pos) continue;
    const node = story.nodes[id];
    const kind = nodeKind(node);
    const unlocked = readSet.has(id);
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('class', `graph-node ${unlocked ? 'unlocked' : 'locked'} type-${kind}${historySet.has(id) ? ' in-history' : ''}`);
    g.setAttribute('transform', `translate(${pos.x},${pos.y})`);
    g.setAttribute('data-node-id', id);
    g.setAttribute('data-unlocked', unlocked ? 'true' : 'false');
    const titleEl = document.createElementNS(NS, 'title');
    const endDef = kind === 'ending' ? findEnding(node.ending) : null;
    titleEl.textContent = unlocked
      ? `${id} · ${kind === 'ending' ? (endDef ? endDef.title : node.ending) : (node.sp ? node.sp + ': ' : '') + String(node.t || '').slice(0, 30)}`
      : ui('graphLocked');
    g.appendChild(titleEl);
    let shape;
    if (kind === 'ending') {
      shape = document.createElementNS(NS, 'polygon');
      shape.setAttribute('points', '0,-8 8,0 0,8 -8,0');
    } else if (kind === 'branch') {
      shape = document.createElementNS(NS, 'rect');
      shape.setAttribute('x', -5); shape.setAttribute('y', -5);
      shape.setAttribute('width', 10); shape.setAttribute('height', 10);
    } else if (kind === 'choice') {
      shape = document.createElementNS(NS, 'circle');
      shape.setAttribute('r', 6);
    } else {
      shape = document.createElementNS(NS, 'rect');
      shape.setAttribute('x', -5); shape.setAttribute('y', -4);
      shape.setAttribute('width', 10); shape.setAttribute('height', 8);
      shape.setAttribute('rx', 2);
    }
    shape.setAttribute('class', 'graph-shape');
    g.appendChild(shape);
    if (unlocked || kind === 'ending') {
      const label = document.createElementNS(NS, 'text');
      label.setAttribute('x', 12); label.setAttribute('y', 4);
      label.setAttribute('class', 'graph-label');
      label.textContent = kind === 'ending' ? ui('graphEndingLabel', { title: endDef ? endDef.title : node.ending }) : id.length > 14 ? id.slice(-14) : id;
      g.appendChild(label);
    }
    if (unlocked) {
      g.setAttribute('tabindex', '0');
      g.setAttribute('role', 'button');
      g.addEventListener('click', event => { event.stopPropagation(); graphJumpTo(id); });
      g.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); graphJumpTo(id); }
      });
    }
    nodesG.appendChild(g);
  }
  svg.appendChild(nodesG);
  scroll.appendChild(svg);
  wrapGraphAppend(body, info, legend, scroll);
}
function wrapGraphAppend(body, info, legend, scroll) {
  body.appendChild(info); body.appendChild(legend); body.appendChild(scroll);
}
function graphJumpTo(nodeId) {
  if (!story.nodes[nodeId]) return false;
  closePanel();
  if (mode === 'play' && history.some(item => item.nodeId === nodeId)) {
    const ok = rollbackTo(nodeId);
    if (ok) showToast(ui('graphJumpRollback', { id: nodeId }));
    return ok;
  }
  const fromTitle = mode === 'title';
  const ok = jumpTo(nodeId, { fresh: fromTitle, keepDaily: !fromTitle });
  if (ok) showToast(ui('graphJumpNode', { id: nodeId }));
  return ok;
}

function renderNotesPanel() {
  const body = $('panel-body');
  body.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.className = 'notes-wrap';
  const notes = story.authorNotes || {};
  const head = document.createElement('div');
  head.className = 'notes-head';
  head.textContent = notes.title || `${story.title} · ${ui('notesFallbackTitle')}`;
  wrap.appendChild(head);
  if (notes.intro) {
    const p = document.createElement('p');
    p.className = 'panel-note';
    p.textContent = notes.intro;
    wrap.appendChild(p);
  }
  const sections = Array.isArray(notes.sections) ? notes.sections : Object.entries(notes)
    .filter(([k]) => !['title', 'intro'].includes(k))
    .map(([k, v]) => ({ title: k, body: v }));
  if (!sections.length) {
    const p = document.createElement('p');
    p.className = 'panel-note';
    p.textContent = ui('notesEmpty');
    wrap.appendChild(p);
  }
  for (const section of sections) {
    if (!section) continue;
    const card = document.createElement('section');
    card.className = 'note-card';
    const h = document.createElement('h3');
    h.textContent = section.title || '';
    const p = document.createElement('p');
    p.textContent = String(section.body || section.text || '');
    card.appendChild(h); card.appendChild(p);
    wrap.appendChild(card);
  }
  body.appendChild(wrap);
}

function buildShareCardCanvas(endingId) {
  const endings = story.endings || [];
  const cols = 2;
  const rows = Math.max(1, Math.ceil(endings.length / cols));
  const W = 900;
  const H = Math.max(1000, 330 + rows * 104 + 120);
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#0a1118'); grad.addColorStop(1, '#1a2836');
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  const accent = ((story.theme && story.theme.ui && story.theme.ui.accent) || '#e8b45a');
  const accent2 = ((story.theme && story.theme.ui && story.theme.ui.accent2) || '#8fd9cf');
  g.strokeStyle = accent; g.globalAlpha = 0.35; g.lineWidth = 3; g.strokeRect(18, 18, W - 36, H - 36); g.globalAlpha = 1;
  g.fillStyle = accent; g.font = 'bold 18px ui-monospace, "Microsoft YaHei", sans-serif';
  g.fillText(ui('shareCardHeader'), 48, 66);
  g.fillStyle = '#fff7e8'; g.font = 'bold 56px "Noto Serif SC","Microsoft YaHei",sans-serif';
  g.fillText(story.title, 48, 138);
  g.fillStyle = accent2; g.font = '20px ui-monospace, "Microsoft YaHei", sans-serif';
  g.fillText(story.enTitle, 48, 174);
  const total = endings.length;
  const collected = collect.length;
  const pct = total ? Math.round((collected / total) * 100) : 0;
  g.fillStyle = '#e8e2d6'; g.font = '22px "Microsoft YaHei", sans-serif';
  g.fillText(ui('shareCardStats', { c: collected, t: total, pct, best }), 48, 220);
  const currentEnding = endingId ? findEnding(endingId) : null;
  if (currentEnding) {
    g.fillStyle = accent; g.font = 'bold 22px "Microsoft YaHei", sans-serif';
    g.fillText(ui('shareCardCurrent', { title: currentEnding.title, rank: rankLabel(currentEnding.rank) }), 48, 260);
  } else {
    g.fillStyle = '#9fb0be'; g.font = '18px "Microsoft YaHei", sans-serif';
    g.fillText(ui('shareCardNoCurrent'), 48, 258);
  }
  const startY = 290;
  const gap = 14;
  const cardW = (W - 96 - gap) / cols;
  const cardH = 90;
  endings.forEach((ending, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = 48 + col * (cardW + gap);
    const y = startY + row * (cardH + 10);
    const unlocked = collect.includes(ending.id);
    g.fillStyle = unlocked ? 'rgba(32,42,44,0.92)' : 'rgba(18,24,30,0.8)';
    g.strokeStyle = unlocked ? accent : 'rgba(255,255,255,0.14)';
    g.lineWidth = unlocked ? 2 : 1;
    g.beginPath();
    if (g.roundRect) g.roundRect(x, y, cardW, cardH, 10); else g.rect(x, y, cardW, cardH);
    g.fill(); g.stroke();
    g.fillStyle = unlocked ? accent : '#6c7884';
    g.font = '12px ui-monospace, "Microsoft YaHei", sans-serif';
    g.fillText(ui('shareCardEndingIndex', { n: String(i + 1).padStart(2, '0'), rank: rankLabel(ending.rank) }), x + 14, y + 24);
    g.fillStyle = unlocked ? '#fff7e8' : '#7a8792';
    g.font = 'bold 20px "Microsoft YaHei", sans-serif';
    g.fillText(unlocked ? ending.title : ui('shareCardLocked'), x + 14, y + 50);
    g.fillStyle = unlocked ? '#b9c4cb' : '#5f6b75';
    g.font = '12px "Microsoft YaHei", sans-serif';
    const line = (unlocked ? (ending.desc || '') : ui('shareCardHint', { hint: ending.hint || ui('shareCardHintFallback') })).slice(0, lang === 'en' ? 42 : 26);
    g.fillText(line, x + 14, y + 72);
  });
  g.fillStyle = '#72808c'; g.font = '15px ui-monospace, "Microsoft YaHei", sans-serif';
  g.fillText(ui('shareCardFooter', { title: story.title }), 48, H - 42);
  let colors = new Set();
  try {
    const img = g.getImageData(0, 0, W, H).data;
    for (let y = 0; y < H; y += Math.max(1, Math.floor(H / 40))) {
      for (let x = 0; x < W; x += Math.max(1, Math.floor(W / 40))) {
        const idx = (y * W + x) * 4;
        colors.add(`${img[idx]},${img[idx + 1]},${img[idx + 2]}`);
      }
    }
  } catch { colors = new Set(['ok']); }
  const dataUrl = cv.toDataURL('image/jpeg', 0.9);
  return { canvas: cv, width: W, height: H, dataUrl, colors: colors.size, language: lang };
}
function hashString(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(16);
}
function shareCard(endingId) {
  const card = buildShareCardCanvas(endingId || (state && state.ended ? state.endingId : null));
  return {
    width: card.width, height: card.height, colors: card.colors, language: card.language,
    dataUrlLength: card.dataUrl.length, dataUrlPrefix: card.dataUrl.slice(0, 24),
    signature: hashString(card.dataUrl), filename: `${story.id}-share-card.jpg`
  };
}
function downloadShareCard(endingId) {
  const card = buildShareCardCanvas(endingId || (state && state.ended ? state.endingId : null));
  try {
    const a = document.createElement('a');
    a.href = card.dataUrl;
    a.download = `${story.id}-share-card.jpg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  } catch { /* download may be blocked in sandboxed contexts */ }
  return { width: card.width, height: card.height, colors: card.colors, filename: `${story.id}-share-card.jpg` };
}
function renderSharePanel(endingId) {
  const body = $('panel-body');
  body.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.className = 'share-wrap';
  const note = document.createElement('p');
  note.className = 'panel-note';
  note.textContent = ui('sharePanelNote');
  const card = buildShareCardCanvas(endingId || (state && state.ended ? state.endingId : null));
  const frame = document.createElement('div');
  frame.className = 'share-canvas-frame';
  card.canvas.className = 'share-canvas';
  frame.appendChild(card.canvas);
  const actions = document.createElement('div');
  actions.className = 'slot-actions';
  const dl = document.createElement('button');
  dl.type = 'button'; dl.className = 'primary'; dl.id = 'share-download';
  dl.textContent = ui('shareDownload');
  dl.addEventListener('click', () => { downloadShareCard(endingId); showToast(ui('shareDownloaded')); });
  const closeBtn = document.createElement('button');
  closeBtn.type = 'button'; closeBtn.textContent = ui('shareBack');
  closeBtn.addEventListener('click', () => closePanel());
  actions.appendChild(dl); actions.appendChild(closeBtn);
  wrap.appendChild(note); wrap.appendChild(frame); wrap.appendChild(actions);
  body.appendChild(wrap);
}

function compareRows() {
  return (STORY.endings || []).map((ze, i) => {
    const ee = (EN_PACK.endings && EN_PACK.endings[ze.id]) || {};
    return {
      index: i + 1, id: ze.id, rank: ze.rank,
      zhTitle: ze.title || '', enTitle: ee.title || '',
      zhCondition: ze.hint || '', enCondition: ee.hint || ''
    };
  });
}
function renderComparePanel() {
  const body = $('panel-body');
  body.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.className = 'compare-wrap';
  const note = document.createElement('p');
  note.className = 'panel-note';
  note.textContent = ui('compareNote');
  wrap.appendChild(note);
  const rows = compareRows();
  if (!rows.length) {
    const empty = document.createElement('p');
    empty.className = 'panel-note';
    empty.textContent = ui('compareEmpty');
    wrap.appendChild(empty);
  } else {
    const scroll = document.createElement('div');
    scroll.className = 'compare-scroll';
    const table = document.createElement('table');
    table.className = 'compare-table';
    const thead = document.createElement('thead');
    const headRow = document.createElement('tr');
    ['compareColIndex', 'compareColZhName', 'compareColEnName', 'compareColZhCond', 'compareColEnCond'].forEach(key => {
      const th = document.createElement('th');
      th.scope = 'col';
      th.textContent = ui(key);
      headRow.appendChild(th);
    });
    thead.appendChild(headRow);
    table.appendChild(thead);
    const tbody = document.createElement('tbody');
    rows.forEach(row => {
      const tr = document.createElement('tr');
      tr.setAttribute('data-ending-id', row.id);
      const cells = [String(row.index), row.zhTitle, row.enTitle, row.zhCondition, row.enCondition];
      cells.forEach((value, i) => {
        const td = document.createElement('td');
        td.textContent = value;
        if (i === 1 || i === 3) td.className = 'compare-zh';
        if (i === 2 || i === 4) td.className = 'compare-en';
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    scroll.appendChild(table);
    wrap.appendChild(scroll);
  }
  body.appendChild(wrap);
}

function setLanguage(next, options = {}) {
  const normalized = normalizeLang(next);
  if (normalized === lang && !options.force) { updateLangButtons(); return lang; }
  lang = normalized;
  if (options.persist !== false) safeSet(KEY_LANG, lang);
  story = localizeStory(STORY, EN_PACK, lang);
  refreshDailyVariant();
  syncHistoryTexts();
  slots = loadSlots();
  applyTheme();
  applyStaticTexts();
  syncBridgeText();
  renderTitleContent();
  if (mode === 'title') {
    render();
  } else if (mode === 'play' && state) {
    const node = story.nodes[state.nodeId];
    if (node) {
      currentKind = nodeKind(node);
      currentChoices = currentKind === 'choice' ? availableChoices(story, node, state.vars) : [];
      applySceneForNode(node);
      const full = String(node.t || '');
      typing = { full, chars: Array.from(full), shown: Array.from(full).length, done: true, active: false };
      text('speaker', node.sp || '');
      text('node-tag', nodeTagText(node, state.chapter));
      text('text', full);
      revealChoices();
      updateContinueHint();
      updateHud();
    }
  } else if (mode === 'ending' && state) {
    const node = story.nodes[state.nodeId];
    const ending = findEnding(state.endingId || (node && node.ending));
    if (ending) renderEndingContent(ending, false);
  }
  if (panelKind) renderPanel(); else updateLangButtons();
  if (!options.silent) showToast(ui('langSwitched'));
  return lang;
}

function chaptersSorted() {
  return (story.chapters || []).slice().sort((a, b) => Number(a.n) - Number(b.n));
}
function charactersPageInfo() {
  const entries = Object.entries(story.characters || {});
  const rows = entries.map(([key, char]) => {
    const unlocked = charSet.has(key);
    const chs = characterChapters(key);
    return {
      key, unlocked,
      name: unlocked ? char.name : '', role: unlocked ? (char.role || '') : '',
      chapters: chs, chapterLabels: chs.map(n => chapterLabel(n))
    };
  });
  return {
    total: entries.length,
    unlocked: rows.filter(r => r.unlocked).length,
    rows,
    canvasCount: document.querySelectorAll('.char-card canvas.char-canvas').length
  };
}
function endingsReviewRows() {
  return (story.endings || []).map((ending, i) => {
    const unlocked = collect.includes(ending.id);
    return {
      index: i + 1, id: ending.id, rank: ending.rank, unlocked,
      title: unlocked ? ending.title : ui('endingLocked'),
      summary: unlocked ? (ending.desc || '') : ui('reviewLockedHint'),
      condition: ending.hint || ui('reviewConditionFallback')
    };
  });
}
function endingsReviewInfo() {
  const rows = endingsReviewRows();
  const timeline = timelineNodeIds();
  const endingId = history.length
    ? ((state && state.ended ? state.endingId : null) || null)
    : ((lastTimeline && lastTimeline.endingId) || null);
  return { rows, timeline, timelineCount: timeline.length, endingId };
}
function chapterSelectInfo() {
  const chapters = chaptersSorted();
  return {
    total: chapters.length,
    cleared: chapters.filter(c => clearedChapters.has(Number(c.n))).length,
    chapters: chapters.map(c => ({
      n: Number(c.n), kicker: c.kicker || '', title: c.title || '', sub: c.sub || '',
      unlocked: clearedChapters.has(Number(c.n)), entry: chapterEntryNode(c.n)
    }))
  };
}
function startChapter(chapterNum) {
  const n = Number(chapterNum);
  if (!clearedChapters.has(n)) return false;
  const entryId = chapterEntryNode(n);
  if (!entryId) return false;
  closePanel();
  const ok = jumpTo(entryId, { fresh: true });
  return ok;
}
function overallCollectionStats() {
  let collected = 0, total = 0;
  for (const entry of STORY_COLLECTION_CATALOG) {
    total += entry.endings;
    let raw = [];
    try { raw = JSON.parse(safeGet(entry.prefix + 'collect') || '[]'); } catch { raw = []; }
    if (Array.isArray(raw)) {
      const valid = new Set(raw.filter(id => typeof id === 'string' && id));
      collected += Math.min(entry.endings, valid.size);
    }
  }
  return { collected, total, rate: total > 0 ? Math.round((collected / total) * 100) : 0 };
}
function achievementWallBadges() {
  const totalEndings = (story.endings || []).length;
  const localCollected = collect.length;
  const overall = overallCollectionStats();
  return {
    overall, localCollected, totalEndings,
    badges: [
      { id: 'first_clear', unlocked: localCollected > 0, progress: localCollected > 0 ? 1 : 0, target: 1, titleKey: 'achFirstTitle', descKey: 'achFirstDesc' },
      { id: 'all_endings', unlocked: totalEndings > 0 && localCollected >= totalEndings, progress: Math.min(localCollected, totalEndings), target: totalEndings, titleKey: 'achAllTitle', descKey: 'achAllDesc' },
      { id: 'collection_100', unlocked: overall.total > 0 && overall.collected >= overall.total, progress: overall.collected, target: overall.total, titleKey: 'achCollectionTitle', descKey: 'achCollectionDesc' }
    ]
  };
}
function achievementWallInfo() {
  const base = achievementWallBadges();
  return {
    overall: base.overall, localCollected: base.localCollected, totalEndings: base.totalEndings,
    badges: base.badges.map(b => ({ ...b, title: ui(b.titleKey), desc: ui(b.descKey) })),
    canvases: document.querySelectorAll('.achievement-card canvas.achievement-badge-canvas').length
  };
}

function renderCharactersPanel() {
  const body = $('panel-body');
  body.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.className = 'char-wrap';
  const entries = Object.entries(story.characters || {});
  const unlockedCount = entries.filter(([key]) => charSet.has(key)).length;
  const summary = document.createElement('p');
  summary.className = 'panel-note';
  summary.textContent = ui('charSummary', { c: unlockedCount, t: entries.length });
  wrap.appendChild(summary);
  if (!entries.length) {
    const empty = document.createElement('p');
    empty.className = 'panel-note';
    empty.textContent = ui('charNoCharacters');
    wrap.appendChild(empty);
  } else {
    const grid = document.createElement('div');
    grid.className = 'char-grid';
    entries.forEach(([key, char]) => {
      const unlocked = charSet.has(key);
      const card = document.createElement('article');
      card.className = 'char-card ' + (unlocked ? 'unlocked' : 'locked');
      card.dataset.character = key;
      const canvas = document.createElement('canvas');
      canvas.className = 'char-canvas';
      canvas.setAttribute('role', 'img');
      canvas.setAttribute('aria-label', ui('charCanvasAria', { name: unlocked ? char.name : ui('charLockedName') }));
      drawPortraitCard(canvas, char, { locked: !unlocked, expression: char.defaultFace || 'calm' });
      card.appendChild(canvas);
      const info = document.createElement('div');
      info.className = 'char-info';
      const name = document.createElement('div');
      name.className = 'char-name';
      name.textContent = unlocked ? char.name : ui('charLockedName');
      const role = document.createElement('div');
      role.className = 'char-role';
      role.textContent = unlocked ? (char.role || '') : ui('charLockedHint');
      const chs = document.createElement('div');
      chs.className = 'char-chapters';
      chs.textContent = unlocked
        ? ui('charChapters', { chapters: characterChapters(key).map(n => chapterLabel(n)).join(lang === 'en' ? ', ' : '、') })
        : ui('charChapters', { chapters: ui('charLockedName') });
      const badge = document.createElement('span');
      badge.className = 'char-badge';
      badge.textContent = ui(unlocked ? 'charUnlocked' : 'charLocked');
      info.appendChild(name); info.appendChild(role); info.appendChild(chs); info.appendChild(badge);
      card.appendChild(info);
      grid.appendChild(card);
    });
    wrap.appendChild(grid);
  }
  body.appendChild(wrap);
}

function renderEndingsReviewPanel() {
  const body = $('panel-body');
  body.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.className = 'review-wrap';
  const info = endingsReviewInfo();
  const summary = document.createElement('p');
  summary.className = 'panel-note';
  summary.textContent = ui('reviewSummary', { c: collect.length, t: (story.endings || []).length });
  wrap.appendChild(summary);
  const timelineSection = document.createElement('section');
  timelineSection.className = 'review-section';
  const tlHead = document.createElement('div');
  tlHead.className = 'review-timeline-head';
  const tlTitle = document.createElement('span');
  tlTitle.className = 'review-timeline-title';
  tlTitle.textContent = ui('reviewTimelineTitle');
  const endingDef = info.endingId ? findEnding(info.endingId) : null;
  const tlMeta = document.createElement('span');
  tlMeta.className = 'review-timeline-meta';
  const endingSuffix = endingDef
    ? ui('reviewTimelineEnding', { title: endingDef.title })
    : (mode === 'play' ? ui('reviewTimelineOngoing') : '');
  tlMeta.textContent = ui('reviewTimelineMeta', { n: info.timelineCount, ending: endingSuffix });
  tlHead.appendChild(tlTitle); tlHead.appendChild(tlMeta);
  timelineSection.appendChild(tlHead);
  if (!info.timeline.length) {
    const empty = document.createElement('p');
    empty.className = 'panel-note';
    empty.textContent = ui('reviewTimelineEmpty');
    timelineSection.appendChild(empty);
  } else {
    const ol = document.createElement('ol');
    ol.className = 'review-timeline';
    info.timeline.forEach((nodeId, idx) => {
      const node = story.nodes[nodeId];
      const li = document.createElement('li');
      li.className = 'timeline-node';
      li.dataset.nodeId = nodeId;
      const iEl = document.createElement('span');
      iEl.className = 'timeline-index';
      iEl.textContent = ui('reviewNodeLabel', { n: idx + 1 });
      const meta = document.createElement('span');
      meta.className = 'timeline-meta';
      const chText = node ? chapterLabel(node.ch || 1) : '';
      meta.textContent = `${chText} · ${nodeId}`;
      const txt = document.createElement('span');
      txt.className = 'timeline-text';
      const bodyText = String((node && node.t) || '');
      const endingTitle = node && node.ending ? (() => { const e = findEnding(node.ending); return e ? ` · ${e.title}` : ''; })() : '';
      txt.textContent = bodyText.slice(0, lang === 'en' ? 72 : 42) + (bodyText.length > (lang === 'en' ? 72 : 42) ? '…' : '') + endingTitle;
      li.appendChild(iEl); li.appendChild(meta); li.appendChild(txt);
      ol.appendChild(li);
    });
    timelineSection.appendChild(ol);
  }
  wrap.appendChild(timelineSection);
  const grid = document.createElement('div');
  grid.className = 'review-grid';
  info.rows.forEach(row => {
    const card = document.createElement('article');
    card.className = 'review-card ' + (row.unlocked ? 'unlocked' : 'locked');
    card.dataset.endingId = row.id;
    const head = document.createElement('div');
    head.className = 'review-card-head';
    const idx = document.createElement('span');
    idx.className = 'review-card-index';
    idx.textContent = ui('endingIndex', { n: String(row.index).padStart(2, '0'), rank: rankLabel(row.rank) });
    const status = document.createElement('span');
    status.className = 'review-status';
    status.textContent = ui(row.unlocked ? 'reviewUnlocked' : 'reviewLocked');
    head.appendChild(idx); head.appendChild(status);
    const title = document.createElement('div');
    title.className = 'review-card-title';
    title.textContent = row.title;
    const summaryEl = document.createElement('div');
    summaryEl.className = 'review-card-summary';
    summaryEl.textContent = ui('reviewSummaryLabel') + row.summary;
    const cond = document.createElement('div');
    cond.className = 'review-card-condition';
    cond.textContent = ui('reviewConditionLabel') + row.condition;
    card.appendChild(head); card.appendChild(title); card.appendChild(summaryEl); card.appendChild(cond);
    grid.appendChild(card);
  });
  wrap.appendChild(grid);
  body.appendChild(wrap);
}

function renderChaptersPanel() {
  const body = $('panel-body');
  body.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.className = 'chapter-wrap';
  const info = chapterSelectInfo();
  const summary = document.createElement('p');
  summary.className = 'panel-note';
  summary.textContent = ui('chapterSummary', { c: info.cleared, t: info.total });
  wrap.appendChild(summary);
  if (!info.chapters.length) {
    const empty = document.createElement('p');
    empty.className = 'panel-note';
    empty.textContent = ui('chapterEmpty');
    wrap.appendChild(empty);
  } else {
    const list = document.createElement('div');
    list.className = 'chapter-list';
    info.chapters.forEach(ch => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chapter-card ' + (ch.unlocked ? 'unlocked' : 'locked');
      btn.dataset.chapter = String(ch.n);
      btn.disabled = !ch.unlocked;
      btn.setAttribute('aria-disabled', ch.unlocked ? 'false' : 'true');
      const fullTitle = `${ch.kicker} ${ch.title}`.trim();
      btn.setAttribute('aria-label', ch.unlocked ? ui('chapterStartAria', { title: fullTitle }) : ui('chapterLockedAria', { title: fullTitle }));
      const head = document.createElement('span');
      head.className = 'chapter-card-head';
      const kicker = document.createElement('span');
      kicker.className = 'chapter-kicker';
      kicker.textContent = ch.kicker;
      const badge = document.createElement('span');
      badge.className = 'chapter-badge';
      badge.textContent = ui(ch.unlocked ? 'chapterUnlocked' : 'chapterLocked');
      head.appendChild(kicker); head.appendChild(badge);
      const title = document.createElement('span');
      title.className = 'chapter-title';
      title.textContent = ch.title;
      const sub = document.createElement('span');
      sub.className = 'chapter-sub';
      sub.textContent = ch.sub;
      const hint = document.createElement('span');
      hint.className = 'chapter-hint';
      hint.textContent = ch.unlocked ? ui('chapterReplay') : ui('chapterLockedHint');
      btn.appendChild(head); btn.appendChild(title); btn.appendChild(sub); btn.appendChild(hint);
      if (ch.unlocked) {
        btn.addEventListener('click', () => { startChapter(ch.n); });
      }
      list.appendChild(btn);
    });
    wrap.appendChild(list);
  }
  body.appendChild(wrap);
}

function renderAchievementsPanel() {
  const body = $('panel-body');
  body.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.className = 'ach-wrap';
  const data = achievementWallBadges();
  const unlockedCount = data.badges.filter(b => b.unlocked).length;
  const summary = document.createElement('p');
  summary.className = 'panel-note';
  summary.textContent = ui('achievementSummary', { c: unlockedCount, t: data.badges.length });
  wrap.appendChild(summary);
  const grid = document.createElement('div');
  grid.className = 'ach-grid';
  data.badges.forEach(b => {
    const card = document.createElement('article');
    card.className = 'achievement-card ' + (b.unlocked ? 'unlocked' : 'locked');
    card.dataset.badge = b.id;
    const canvas = document.createElement('canvas');
    canvas.className = 'achievement-badge-canvas';
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', ui('achBadgeAria', { title: ui(b.titleKey) }));
    drawAchievementBadge(canvas, { id: b.id, unlocked: b.unlocked });
    card.appendChild(canvas);
    const title = document.createElement('h3');
    title.className = 'ach-title';
    title.textContent = ui(b.titleKey);
    const desc = document.createElement('p');
    desc.className = 'ach-desc';
    desc.textContent = ui(b.descKey);
    const prog = document.createElement('p');
    prog.className = 'ach-progress';
    prog.textContent = b.id === 'collection_100'
      ? ui('achProgressOverall', { c: data.overall.collected, t: data.overall.total, pct: data.overall.rate })
      : ui('achProgressLocal', { c: data.localCollected, t: data.totalEndings });
    const status = document.createElement('span');
    status.className = 'ach-status';
    status.textContent = ui(b.unlocked ? 'achUnlocked' : 'achLocked');
    card.appendChild(title); card.appendChild(desc); card.appendChild(prog); card.appendChild(status);
    grid.appendChild(card);
  });
  wrap.appendChild(grid);
  body.appendChild(wrap);
}


const G = {
  err: window.__BOOTERR,
  version: story.version,
  engineVersion: ENGINE_VERSION,
  step: (n = 60, dt = 1 / 60) => { for (let i = 0; i < n; i++) { update(dt); render(); } },
  upd: (n = 30, dt = 1 / 60) => { for (let i = 0; i < n; i++) update(dt); },
  press: code => handleKey({ code, key: code, repeat: false, preventDefault() {}, isTrusted: false }),
  setNoAuto: value => {
    noAuto = !!value;
    audio.setNoAuto(noAuto);
    document.body.classList.toggle('no-auto', noAuto);
    if (noAuto) autoAdvanceTimer = 0;
  },
  setReportTarget: fn => { reportTarget = typeof fn === 'function' ? fn : null; },
  report,
  reports,
  jumpTo: (nodeId, options = {}) => jumpTo(nodeId, options),
  language: () => lang,
  setLanguage: (next, options = {}) => setLanguage(next, options),
  toggleLanguage: () => setLanguage(lang === 'zh' ? 'en' : 'zh'),
  langInfo: () => ({
    language: lang, stored: safeGet(KEY_LANG) || null, initial: readSavedLang(),
    supported: ['zh', 'en'], htmlLang: document.documentElement.lang,
    title: story.title, hasPack: !!EN_PACK
  }),
  comparePageInfo: () => ({
    panelOpen: panelKind === 'compare',
    rows: compareRows(),
    rowCount: document.querySelectorAll('.compare-table tbody tr').length
  }),
  charactersPageInfo: () => charactersPageInfo(),
  endingsReviewInfo: () => endingsReviewInfo(),
  chapterSelectInfo: () => chapterSelectInfo(),
  startChapter: (chapterNum) => startChapter(chapterNum),
  achievementWallInfo: () => achievementWallInfo(),
  graph: () => graphSnapshot(story),
  startDaily: (dateStr) => startDaily(dateStr),
  dailyInfo: (dateStr) => {
    try { return getDailyVariant(story, dateStr || utcToday()); }
    catch (error) { return { error: String(error.message || error), code: error.code || 'DAILY_DATE' }; }
  },
  seedFromDate: (dateStr) => { try { return seedFromDate(dateStr); } catch (error) { return { error: String(error.message || error), code: error.code || 'DAILY_DATE' }; } },
  shareCard: (endingId) => shareCard(endingId),
  renderShareCard: (endingId) => shareCard(endingId),
  downloadShareCard: (endingId) => downloadShareCard(endingId),
  graphJumpTo: (nodeId) => graphJumpTo(nodeId),
  graphPageInfo: () => ({
    nodeCount: document.querySelectorAll('.graph-node').length,
    unlocked: document.querySelectorAll('.graph-node.unlocked').length,
    locked: document.querySelectorAll('.graph-node.locked').length
  }),
  notes: () => JSON.parse(JSON.stringify(story.authorNotes || {})),
  state: () => ({
    mode, noAuto, testing, game: story.id, language: lang,
    nodeId: state ? state.nodeId : null,
    kind: state ? nodeKind(story.nodes[state.nodeId]) : null,
    vars: state ? cloneVars(state.vars) : null,
    chapter: state ? state.chapter : null,
    day: state ? (state.day ?? null) : null,
    ended: !!(state && state.ended),
    endingId: state ? (state.endingId || null) : null,
    depth: state ? state.depth : 0,
    historyLength: history.length,
    collected: [...collect],
    characters: [...charSet],
    clearedChapters: [...clearedChapters].sort((a, b) => a - b),
    timeline: timelineNodeIds(),
    readCount: readSet.size,
    daily: dailyVariant ? { date: dailyVariant.date, seed: dailyVariant.seed, modifierId: dailyVariant.modifierId, label: dailyVariant.label, desc: dailyVariant.desc, effects: { ...(dailyVariant.effects || {}) } } : null,
    best,
    score: currentScore(),
    progress: currentProgress(),
    typing: { active: typing.active, done: typing.done, shown: Math.floor(typing.shown), length: typing.chars.length },
    fastForward,
    muted: audio.muted,
    audio: audio.state(),
    panel: panelKind,
    autoSave: !!readAuto(),
    saveSlots: slots.map(slot => slot ? { chapter: slot.chapter, savedAt: slot.savedAt, nodeId: slot.nodeId, day: slot.day ?? null } : null),
    touchBound: true,
    reports: reports.length
  }),
  choose: index => chooseByIndex(index, { simulated: true }),
  clickChoice: index => {
    const btn = document.querySelector(`#choices .choice-btn[data-index="${index}"]`);
    if (btn) { btn.click(); return true; }
    return false;
  },
  skip: () => skipTyping(),
  advance: () => advanceStory(),
  rollbackTo: target => rollbackTo(target),
  toggleFastForward,
  toggleMute,
  showTitle,
  startNew,
  continueGame,
  openPanel,
  closePanel,
  saveSlot,
  loadSlot,
  deleteSlot,
  share: doShare,
  storage: {
    prefix: story.prefix,
    getBest: () => best,
    setBest,
    loadBest: () => { best = loadBest(); return best; },
    listSlots: () => loadSlots(),
    saveSlot,
    loadSlot,
    deleteSlot,
    readAuto,
    clearAuto: () => { safeRemove(KEY_AUTO); },
    clearCollect: () => { collect = []; persistCollect(); updateHud(); return true; },
    clearRead: () => { readSet = new Set(); persistRead(); return true; },
    clearChars: () => { charSet = new Set(); persistChars(); if (panelKind === 'characters') renderPanel(); return true; },
    listChars: () => [...charSet],
    clearChapters: () => { clearedChapters = new Set(); persistChapters(); if (panelKind === 'chapters') renderPanel(); return true; },
    listChapters: () => [...clearedChapters].sort((a, b) => a - b),
    clearTimeline: () => { lastTimeline = { nodes: [], endingId: null }; safeRemove(KEY_TIMELINE); return true; },
    timeline: () => timelineNodeIds(),
    collect: () => [...collect],
    reloadAll: () => {
      collect = loadCollect(); readSet = loadRead(); charSet = loadChars(); clearedChapters = loadChapters(); lastTimeline = loadTimeline(); slots = loadSlots(); best = loadBest();
      updateHud(); return { collect: [...collect], characters: [...charSet], chapters: [...clearedChapters], best, slots: loadSlots().map(Boolean) };
    }
  },
  audio,
  engine: {
    analyzeGraph, graphSnapshot, nodeKind, checkCond, applyEffects, freshState,
    availableChoices: (nodeId, vars) => availableChoices(story, story.nodes[nodeId], vars || (state ? state.vars : freshVars(story))),
    sanitizeSave
  },
  bridge: {
    share: score => { if (typeof window.dp_share === 'function') window.dp_share(score); },
    home: () => { if (typeof window.clickMore === 'function') window.clickMore(); },
    names: () => ({ clickMore: typeof window.clickMore, dp_share: typeof window.dp_share, play68_share: typeof window.play68_share, handleGlobalShare: typeof window.handleGlobalShare })
  },
  spec: story.spec || {},
  testDom: () => ({
    titleHidden: $('title-screen').classList.contains('hidden'),
    gameHidden: $('dialogue').classList.contains('hidden'),
    endingHidden: $('ending-screen').classList.contains('hidden'),
    panelHidden: $('panel-backdrop').classList.contains('hidden'),
    choiceCount: document.querySelectorAll('#choices .choice-btn').length,
    stageText: $('text').textContent,
    speakerText: $('speaker').textContent
  })
};
window.G = G;

// Wire DOM events.
function bind(id, fn) {
  const el = $(id);
  if (!el) return;
  el.addEventListener('click', event => {
    if (event.isTrusted) audio.unlock();
    fn(event);
  });
}
bind('btn-start', () => { audio.unlock(); startNew(); });
bind('btn-daily', () => { audio.unlock(); startDaily(); });
bind('btn-continue', () => { audio.unlock(); continueGame(); });
bind('btn-load', () => { audio.unlock(); openPanel('load'); });
bind('btn-gallery', () => { audio.unlock(); openPanel('gallery'); });
bind('btn-graph-title', () => { audio.unlock(); openPanel('graph'); });
bind('btn-notes-title', () => { audio.unlock(); openPanel('notes'); });
bind('btn-compare-title', () => { audio.unlock(); openPanel('compare'); });
bind('btn-characters-title', () => { audio.unlock(); openPanel('characters'); });
bind('btn-review-title', () => { audio.unlock(); openPanel('endingsReview'); });
bind('btn-chapters-title', () => { audio.unlock(); openPanel('chapters'); });
bind('btn-achievements-title', () => { audio.unlock(); openPanel('achievements'); });
bind('title-lang-zh', () => { audio.unlock(); setLanguage('zh'); });
bind('title-lang-en', () => { audio.unlock(); setLanguage('en'); });
bind('btn-mute-title', () => { audio.unlock(); toggleMute(); });
bind('btn-share-title', () => { audio.unlock(); doShare(); });
bind('btn-home-title', () => { if (typeof window.clickMore === 'function') window.clickMore(); else if (typeof window.goHome === 'function') window.goHome(); });
bind('btn-backlog', () => { audio.unlock(); openPanel('backlog'); });
bind('btn-save', () => { audio.unlock(); openPanel('save'); });
bind('btn-load-hud', () => { audio.unlock(); openPanel('load'); });
bind('btn-gallery-hud', () => { audio.unlock(); openPanel('gallery'); });
bind('btn-graph', () => { audio.unlock(); openPanel('graph'); });
bind('btn-notes', () => { audio.unlock(); openPanel('notes'); });
bind('btn-auto', () => { audio.unlock(); toggleFastForward(); });
bind('btn-mute', () => { audio.unlock(); toggleMute(); });
bind('btn-menu', () => { audio.unlock(); openPanel('menu'); });
bind('panel-close', () => closePanel());
$('panel-backdrop').addEventListener('pointerdown', event => { if (event.target === $('panel-backdrop')) closePanel(); });
bind('end-gallery', () => openPanel('gallery'));
bind('end-review', () => openPanel('endingsReview'));
bind('end-share', () => openPanel('share'));
bind('end-backlog', () => openPanel('backlog'));
bind('end-title-btn', () => showTitle());
bind('end-restart', () => startNew());
canvas.addEventListener('pointerdown', onStagePointerDown);
$('dialogue').addEventListener('pointerdown', event => {
  if (event.target.closest('button')) return;
  onStagePointerDown(event);
});
window.addEventListener('keydown', event => {
  const handled = handleKey(event);
  if (handled && (event.code === 'Space' || event.code === 'Enter' || /^Digit[1-9]$/.test(event.code))) event.preventDefault();
  if (event.isTrusted) audio.unlock();
});
window.addEventListener('resize', () => { art.resize(); render(); });
window.addEventListener('blur', () => { autoAdvanceTimer = 0; });

applyTheme();
applyStaticTexts();
syncBridgeText();
window.addEventListener('error', () => { /* __BOOTERR trap in index.html */ });
renderLoop(performance.now());
showTitle();
updateHud();
report('ready', { game: story.id, title: story.title, version: story.version });

try {
  const params = new URLSearchParams(location.search);
  if (params.get('autotest') === '1') {
    testing = true;
    audio.setMuted(true, false);
    queueMicrotask(() => runAutotest(G));
  } else if (params.has('node')) {
    jumpTo(params.get('node'));
    if (params.get('skip') === '1') skipTyping();
  }
} catch (error) {
  window.__BOOTERR.push(String((error && error.message) || error));
  showTitle();
  showToast(String((error && error.message) || error), true);
}
