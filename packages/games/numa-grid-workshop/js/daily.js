// Pure deterministic UTC daily derivation for Node and the browser.
import { LEVELS } from './levels.js';

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const HASH_PREFIX = 'numa-grid-workshop/daily/v1:';
const SCORES = [
  { id: 'standard', name: '标准计分', scoreMultiplier: 1 },
  { id: 'focused', name: '精工 1.25 倍分', scoreMultiplier: 1.25 },
  { id: 'master', name: '大师 1.5 倍分', scoreMultiplier: 1.5 }
];
const PACES = [
  { id: 'official', name: '官办目标时间', scale: 1 },
  { id: 'brisk', name: '从容目标 1.25×', scale: 1.25 },
  { id: 'study', name: '研究目标 1.5×', scale: 1.5 }
];
const THEMES = [
  { id: 'jade', name: '翡翠晨课', accent: '#62a891' },
  { id: 'amber', name: '琥珀夜航', accent: '#d69b3c' },
  { id: 'indigo', name: '墨靛星图', accent: '#718bb5' }
];

export function isValidUTCDate(dateStr) {
  if (typeof dateStr !== 'string') return false;
  const match = DATE_PATTERN.exec(dateStr);
  if (!match) return false;
  const year = Number(match[1]), month = Number(match[2]), day = Number(match[3]);
  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(year, month - 1, day);
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}
function requireDate(dateStr) {
  if (!isValidUTCDate(dateStr)) {
    const error = new Error('每日挑战日期必须是有效的 YYYY-MM-DD UTC 日期');
    error.code = 'DAILY_DATE';
    throw error;
  }
  return dateStr;
}
function dateObject(dateStr) {
  requireDate(dateStr);
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(year, month - 1, day);
  return date;
}
export function addUTCDate(dateStr, offset) {
  if (!Number.isInteger(offset)) throw new Error('UTC 日期偏移必须是整数');
  const date = dateObject(dateStr);
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}
export function utcToday(now = new Date()) {
  if (!(now instanceof Date) || !Number.isFinite(now.getTime())) throw new Error('当前时间无效');
  return now.toISOString().slice(0, 10);
}
export function seedFromDate(dateStr) {
  requireDate(dateStr);
  const text = HASH_PREFIX + dateStr;
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}
/** Explicit uint32 PRNG stream; no ambient state or Math.random. */
export function dailyPRNG(seed) {
  let state = seed >>> 0;
  return function nextUint32() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return (value ^ (value >>> 14)) >>> 0;
  };
}
function basePar(level) {
  return level.par || level.size ** 2 * (level.difficulty === 'expert' ? 18 : level.difficulty === 'hard' ? 15 : 10);
}
function digitPermutation(n, next) {
  const permutation = Array.from({ length: n }, (_, index) => index + 1);
  for (let i = n - 1; i > 0; i--) {
    const j = next() % (i + 1);
    [permutation[i], permutation[j]] = [permutation[j], permutation[i]];
  }
  // Identity is mathematically safe but needlessly makes the relabel modifier invisible.
  if (permutation.every((value, index) => value === index + 1)) {
    [permutation[0], permutation[1]] = [permutation[1], permutation[0]];
  }
  return permutation;
}
export function getVariant(dateStr, catalogue = LEVELS) {
  requireDate(dateStr);
  if (!Array.isArray(catalogue) || catalogue.length < 1) throw new Error('每日挑战需要至少一道官办谜盘');
  const seed = seedFromDate(dateStr), next = dailyPRNG(seed);
  const levelIndex = next() % catalogue.length, level = catalogue[levelIndex];
  // digitMap[oldDigit - 1] is the new digit. Regions and cell positions never change.
  const digitMap = digitPermutation(level.size, next);
  const score = SCORES[next() % SCORES.length];
  const pace = PACES[next() % PACES.length];
  const theme = THEMES[next() % THEMES.length];
  const targetPar = Math.ceil(basePar(level) * pace.scale);
  return {
    version: 1,
    date: dateStr,
    seed,
    seedHex: seed.toString(16).padStart(8, '0'),
    levelIndex,
    levelNumber: levelIndex + 1,
    levelId: level.id,
    levelName: level.settings?.name || `官办 ${level.id} · ${level.size}×${level.size} ${level.variant === 'jigsaw' ? '异形谜盘' : '标准谜盘'}`,
    modifier: {
      id: `digits-${digitMap.join('')}-${score.id}-${pace.id}-${theme.id}`,
      name: '确定性数字重标',
      label: `数字重标 ${digitMap.join('')} · ${score.name} · ${pace.name} · ${theme.name}`,
      digitMap,
      scoreMultiplier: score.scoreMultiplier,
      parScale: pace.scale,
      targetPar,
      theme: theme.id,
      accent: theme.accent
    }
  };
}
/** Relabel givens and solution with the same bijection; preserve all official source data. */
export function getDailyLevel(dateStr, catalogue = LEVELS) {
  const variant = getVariant(dateStr, catalogue), level = catalogue[variant.levelIndex];
  const map = value => value ? variant.modifier.digitMap[value - 1] : 0;
  const daily = JSON.parse(JSON.stringify(level));
  daily.regions = [...level.regions];
  daily.givens = level.givens.map(map);
  daily.solution = level.solution.map(map);
  daily.par = variant.modifier.targetPar;
  return daily;
}
export function recentDates(dateStr, count = 7) {
  requireDate(dateStr);
  if (!Number.isInteger(count) || count < 1 || count > 31) throw new Error('日历长度须为 1–31 天');
  return Array.from({ length: count }, (_, index) => addUTCDate(dateStr, index - count + 1));
}
/** Current streak ends today, or remains anchored yesterday while today is unfinished. */
export function calculateStreak(completionDates, dateStr) {
  requireDate(dateStr);
  if (!Array.isArray(completionDates)) return 0;
  const dates = new Set(completionDates.filter(isValidUTCDate));
  let cursor = dates.has(dateStr) ? dateStr : addUTCDate(dateStr, -1);
  if (!dates.has(cursor)) return 0;
  let streak = 0;
  while (dates.has(cursor)) { streak++; cursor = addUTCDate(cursor, -1); }
  return streak;
}
