// Pure UTC daily-challenge derivation shared by Node and the browser.
import { OFFICIAL_LEVELS } from './levels.js';

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const HASH_PREFIX = 'puttforge-workshop/daily/v1:';
const SCORE_MODIFIERS = [
  { id: 'standard', name: '标准计分', scoreMultiplier: 1 },
  { id: 'focused', name: '精工 1.25 倍分', scoreMultiplier: 1.25 },
  { id: 'master', name: '大师 1.5 倍分', scoreMultiplier: 1.5 }
];
const PAR_MODIFIERS = [
  { id: 'relaxed', name: '宽松目标 +1 杆', parDelta: 1 },
  { id: 'official', name: '官方标准杆', parDelta: 0 },
  { id: 'precision', name: '精密目标 -1 杆', parDelta: -1 }
];
const THEMES = [
  { id: 'dew', name: '晨露天气', accent: '#65fbd2' },
  { id: 'sun', name: '晴光天气', accent: '#ffd166' },
  { id: 'dusk', name: '晚霞天气', accent: '#ff8fa3' }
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
/** FNV-1a over a fixed ASCII namespace and a strictly validated UTC date. */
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
/** Mulberry-style explicit uint32 stream; never consults ambient randomness or state. */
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
/** Only the official hole, scoring/par target and weather presentation vary; physics is untouched. */
export function getVariant(dateStr, catalogue = OFFICIAL_LEVELS) {
  requireDate(dateStr);
  if (!Array.isArray(catalogue) || catalogue.length < 1) throw new Error('每日挑战需要至少一个官方球洞');
  const seed = seedFromDate(dateStr), next = dailyPRNG(seed);
  const levelIndex = next() % catalogue.length, level = catalogue[levelIndex];
  const score = SCORE_MODIFIERS[next() % SCORE_MODIFIERS.length];
  const par = PAR_MODIFIERS[next() % PAR_MODIFIERS.length];
  const theme = THEMES[next() % THEMES.length];
  return {
    version: 1,
    date: dateStr,
    seed,
    seedHex: seed.toString(16).padStart(8, '0'),
    levelIndex,
    levelNumber: levelIndex + 1,
    levelId: level.id,
    levelName: level.name,
    modifier: {
      id: `${score.id}-${par.id}-${theme.id}`,
      name: score.name,
      label: `${score.name} · ${par.name} · ${theme.name}`,
      scoreMultiplier: score.scoreMultiplier,
      parDelta: par.parDelta,
      targetPar: Math.max(1, level.par + par.parDelta),
      theme: theme.id,
      accent: theme.accent
    }
  };
}
export function recentDates(dateStr, count = 7) {
  requireDate(dateStr);
  if (!Number.isInteger(count) || count < 1 || count > 31) throw new Error('日历长度须为 1–31 天');
  return Array.from({ length: count }, (_, index) => addUTCDate(dateStr, index - count + 1));
}
/** Streak ends today; an unfinished today keeps a streak anchored yesterday active. */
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
