// Pure UTC daily derivation; the same stable uint32 stream runs in Node and browsers.
import { OFFICIAL_LEVELS } from './levels.js';
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const HASH_PREFIX = 'tiltmaze-workshop/daily/v1:';
const SCORE = [
  { id: 'standard', name: '标准铸分', scoreMultiplier: 1 },
  { id: 'precision', name: '精密 1.25 倍分', scoreMultiplier: 1.25 },
  { id: 'master', name: '大师 1.5 倍分', scoreMultiplier: 1.5 }
];
const PACE = [
  { id: 'steady', name: '从容目标', scale: 1.35 },
  { id: 'brisk', name: '紧凑目标', scale: 1.15 },
  { id: 'reference', name: '参考节拍', scale: 1 }
];
const THEMES = [
  { id: 'cyan', name: '青色冷轧', accent: '#55e6ef' },
  { id: 'amber', name: '琥珀夜班', accent: '#ffbd59' },
  { id: 'ice', name: '冰蓝检修', accent: '#a9c8ff' }
];
export function isValidUTCDate(dateStr) {
  if (typeof dateStr !== 'string') return false;
  const match = DATE_PATTERN.exec(dateStr); if (!match) return false;
  const year = Number(match[1]), month = Number(match[2]), day = Number(match[3]), date = new Date(0);
  date.setUTCHours(0, 0, 0, 0); date.setUTCFullYear(year, month - 1, day);
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}
function requireDate(dateStr) {
  if (!isValidUTCDate(dateStr)) { const error = new Error('每日挑战日期必须是有效的 YYYY-MM-DD UTC 日期'); error.code = 'DAILY_DATE'; throw error; }
  return dateStr;
}
function dateObject(dateStr) {
  requireDate(dateStr); const [year, month, day] = dateStr.split('-').map(Number), date = new Date(0);
  date.setUTCHours(0, 0, 0, 0); date.setUTCFullYear(year, month - 1, day); return date;
}
export function addUTCDate(dateStr, offset) {
  if (!Number.isInteger(offset)) throw new Error('UTC 日期偏移必须是整数');
  const date = dateObject(dateStr); date.setUTCDate(date.getUTCDate() + offset); return date.toISOString().slice(0, 10);
}
export function utcToday(now = new Date()) {
  if (!(now instanceof Date) || !Number.isFinite(now.getTime())) throw new Error('当前时间无效');
  return now.toISOString().slice(0, 10);
}
/** FNV-1a over a fixed ASCII namespace and a strict real UTC calendar date. */
export function seedFromDate(dateStr) {
  const value = HASH_PREFIX + requireDate(dateStr); let hash = 0x811c9dc5;
  for (let i = 0; i < value.length; i++) { hash ^= value.charCodeAt(i); hash = Math.imul(hash, 0x01000193) >>> 0; }
  return hash >>> 0;
}
/** Explicit Mulberry-style uint32 PRNG; no Math.random, locale, clock or ambient state. */
export function dailyPRNG(seed) {
  let state = seed >>> 0;
  return function nextUint32() {
    state = (state + 0x6d2b79f5) >>> 0; let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return (value ^ (value >>> 14)) >>> 0;
  };
}
function referenceFrames(level) { return Math.max(60, (level.ref || [[0, 900]]).reduce((sum, run) => sum + run[1], 0)); }
/** Select an official and safe targets only: physics, geometry, timeLimit and ref stay byte-for-byte intact. */
export function getVariant(dateStr, catalogue = OFFICIAL_LEVELS) {
  requireDate(dateStr);
  if (!Array.isArray(catalogue) || catalogue.length < 1) throw new Error('每日挑战需要至少一张官方蓝图');
  const seed = seedFromDate(dateStr), next = dailyPRNG(seed), levelIndex = next() % catalogue.length, level = catalogue[levelIndex];
  const score = SCORE[next() % SCORE.length], pace = PACE[next() % PACE.length], theme = THEMES[next() % THEMES.length];
  const parShift = [-2, 0, 2][next() % 3], targetPar = Math.max(5, Math.min(level.physics.timeLimit, level.par + parShift));
  const targetSeconds = Math.max(2, Number((referenceFrames(level) / 60 * pace.scale).toFixed(2)));
  return {
    version: 1, date: dateStr, seed, seedHex: seed.toString(16).padStart(8, '0'), levelIndex, levelNumber: levelIndex + 1,
    levelId: level.id, levelName: level.name,
    modifier: {
      id: `${score.id}-${pace.id}-${theme.id}-${parShift}`, name: score.name,
      label: `${score.name} · ${pace.name} · ${theme.name} · Par ${targetPar}`,
      scoreMultiplier: score.scoreMultiplier, targetPar, targetSeconds, pace: pace.id, theme: theme.id, accent: theme.accent
    }
  };
}
export function recentDates(dateStr, count = 7) {
  requireDate(dateStr);
  if (!Number.isInteger(count) || count < 1 || count > 31) throw new Error('日历长度须为 1–31 天');
  return Array.from({ length: count }, (_, index) => addUTCDate(dateStr, index - count + 1));
}
/** Streak ends today, or remains active from yesterday until today is genuinely completed. */
export function calculateStreak(completionDates, dateStr) {
  requireDate(dateStr); if (!Array.isArray(completionDates)) return 0;
  const dates = new Set(completionDates.filter(isValidUTCDate));
  let cursor = dates.has(dateStr) ? dateStr : addUTCDate(dateStr, -1), streak = 0;
  if (!dates.has(cursor)) return 0;
  while (dates.has(cursor)) { streak++; cursor = addUTCDate(cursor, -1); }
  return streak;
}
