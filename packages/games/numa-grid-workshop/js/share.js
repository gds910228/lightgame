import { DIFFICULTIES, SIZES, validateGrid, blockRegions, defaultBlocks } from './solver.js';

export const SHARE_PREFIX = 'LGW1-numagrid-';
export const MAX_SHARE_LENGTH = 24000;
const encoder = new TextEncoder();
const decoder = new TextDecoder('utf-8', { fatal: true });
const SETTING_KEYS = ['name', 'variant', 'difficulty', 'mistakeLimit', 'notes'];
const ROOT_KEYS = ['n', 'v', 'size', 'regions', 'givens', 'solution', 'settings', 'blockRows', 'blockCols'];

function bytesToBase64Url(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  const base64 = typeof btoa === 'function' ? btoa(binary) : Buffer.from(bytes).toString('base64');
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}
function base64UrlToBytes(text) {
  if (!/^[A-Za-z0-9_-]+$/.test(text) || text.length % 4 === 1) throw new Error('分享数据不是有效的 Base64URL');
  const base64 = text.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - text.length % 4) % 4);
  try {
    if (typeof atob === 'function') {
      const binary = atob(base64);
      return Uint8Array.from(binary, (char) => char.charCodeAt(0));
    }
    return Uint8Array.from(Buffer.from(base64, 'base64'));
  } catch { throw new Error('分享数据不是有效的 Base64URL'); }
}
export function canonicalJson(value) {
  if (value === null || typeof value === 'boolean' || typeof value === 'string') return JSON.stringify(value);
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) throw new Error('分享数据包含非有限数字');
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) if (!Object.hasOwn(value, i)) throw new Error('分享数组不能包含稀疏空槽');
    return `[${value.map(canonicalJson).join(',')}]`;
  }
  if (typeof value === 'object') {
    return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonicalJson(value[key])}`).join(',')}}`;
  }
  throw new Error('分享数据包含不支持的类型');
}

/** FNV-1a over the ASCII base64url payload; low 24 bits as three big-endian bytes. */
export function checksum(payload) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < payload.length; i++) {
    const code = payload.charCodeAt(i);
    if (code > 127) throw new Error('校验输入必须是 ASCII 载荷');
    hash ^= code;
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  const low = hash & 0xffffff;
  return bytesToBase64Url(Uint8Array.of((low >>> 16) & 255, (low >>> 8) & 255, low & 255));
}
export function sealPayload(payload) {
  if (typeof payload !== 'string' || !/^[A-Za-z0-9_-]+$/.test(payload)) throw new Error('载荷格式无效');
  return `${SHARE_PREFIX}${payload}-${checksum(payload)}`;
}

export function defaultSettings(size = 9) {
  return { name: `我的 ${size}×${size} 谜盘`, variant: 'block', difficulty: 'custom', mistakeLimit: 3, notes: true };
}
function cleanSettings(settings, size, strict) {
  if (!settings || typeof settings !== 'object' || Array.isArray(settings)) throw new Error('分享数据缺少设置对象');
  if (strict && (Object.keys(settings).length !== SETTING_KEYS.length || SETTING_KEYS.some((key) => !Object.hasOwn(settings, key)))) {
    throw new Error('分享设置的字段不完整或包含未知字段');
  }
  const result = {
    name: settings.name ?? `我的 ${size}×${size} 谜盘`,
    variant: settings.variant ?? 'block',
    difficulty: settings.difficulty ?? 'custom',
    mistakeLimit: settings.mistakeLimit ?? 3,
    notes: settings.notes ?? true,
  };
  if (typeof result.name !== 'string' || !result.name.trim() || [...result.name].length > 32) throw new Error('题目名称须为 1 到 32 个字符');
  if (!['block', 'jigsaw'].includes(result.variant)) throw new Error('区域类型必须是 block 或 jigsaw');
  if (![...DIFFICULTIES, 'custom'].includes(result.difficulty)) throw new Error('难度字段无效');
  if (!Number.isInteger(result.mistakeLimit) || result.mistakeLimit < 1 || result.mistakeLimit > 9) throw new Error('容错次数须为 1 到 9 的整数');
  if (typeof result.notes !== 'boolean') throw new Error('笔记设置必须是布尔值');
  result.name = result.name.trim();
  return result;
}

export function encodeShare(level) {
  if (!level || typeof level !== 'object') throw new Error('没有可导出的题目');
  const n = Number(level.size);
  if (!SIZES.includes(n)) throw new Error('尺寸必须是 4、6 或 9');
  const inferred = { ...defaultSettings(n), variant: level.variant || level.settings?.variant || 'block', difficulty: level.difficulty || level.settings?.difficulty || 'custom' };
  const settings = cleanSettings({ ...inferred, ...(level.settings || {}) }, n, false);
  const [defaultBr, defaultBc] = defaultBlocks(n);
  const blockRows = level.blockRows ?? defaultBr, blockCols = level.blockCols ?? defaultBc;
  if (!Number.isInteger(blockRows) || !Number.isInteger(blockCols) || blockRows * blockCols !== n) throw new Error('标准宫行列参数无效');
  if (settings.variant === 'block' && blockRegions(n, blockRows, blockCols).some((id, i) => id !== level.regions?.[i])) throw new Error('标准宫区域与宫行列参数不一致');
  const payload = {
    n: 'numagrid', v: 1, size: n, blockRows, blockCols,
    regions: level.regions?.slice(),
    givens: level.givens?.slice(),
    solution: Array.isArray(level.solution) ? level.solution.slice() : null,
    settings,
  };
  const valid = validateGrid(payload, { connected: true });
  if (!valid.ok) throw new Error(valid.error);
  const encoded = bytesToBase64Url(encoder.encode(canonicalJson(payload)));
  const code = sealPayload(encoded);
  if (code.length > MAX_SHARE_LENGTH) throw new Error('分享码超出长度上限');
  return code;
}

export function decodeShare(code) {
  try {
    if (typeof code !== 'string' || code.length > MAX_SHARE_LENGTH) throw new Error('分享码为空或超出长度上限');
    const match = /^(LGW1-numagrid-)([A-Za-z0-9_-]{8,18000})-([A-Za-z0-9_-]{4})$/.exec(code);
    if (!match) throw new Error('分享码命名空间或结构无效');
    const payload = match[2], supplied = match[3];
    if (checksum(payload) !== supplied) throw new Error('校验和不匹配，分享码已被篡改');
    let parsed;
    try { parsed = JSON.parse(decoder.decode(base64UrlToBytes(payload))); }
    catch { throw new Error('分享载荷不是有效的 UTF-8 JSON'); }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('分享载荷根节点必须是对象');
    if (Object.keys(parsed).length !== ROOT_KEYS.length || ROOT_KEYS.some((key) => !Object.hasOwn(parsed, key))) {
      throw new Error('分享载荷字段不完整或包含未知字段');
    }
    if (parsed.n !== 'numagrid') throw new Error('分享载荷内部命名空间必须为 numagrid');
    if (parsed.v !== 1) throw new Error('分享载荷版本不受支持');
    if (!SIZES.includes(parsed.size)) throw new Error('分享载荷尺寸无效');
    if (!Number.isInteger(parsed.blockRows) || !Number.isInteger(parsed.blockCols) || parsed.blockRows * parsed.blockCols !== parsed.size) throw new Error('分享载荷标准宫参数无效');
    parsed.settings = cleanSettings(parsed.settings, parsed.size, true);
    if (parsed.solution !== null && !Array.isArray(parsed.solution)) throw new Error('解答字段必须是数组或 null');
    const valid = validateGrid(parsed, { connected: true });
    if (!valid.ok) throw new Error(valid.error);
    if (parsed.settings.variant === 'block' && blockRegions(parsed.size, parsed.blockRows, parsed.blockCols).some((id, i) => id !== parsed.regions[i])) throw new Error('标准宫区域与宫行列参数不一致');
    if (bytesToBase64Url(encoder.encode(canonicalJson(parsed))) !== payload) throw new Error('分享载荷不是规范 JSON，拒绝导入');
    return {
      size: parsed.size, regions: parsed.regions.slice(), givens: parsed.givens.slice(),
      solution: parsed.solution ? parsed.solution.slice() : null,
      blockRows: parsed.blockRows, blockCols: parsed.blockCols,
      settings: { ...parsed.settings },
    };
  } catch (error) {
    if (error instanceof Error && /[㐀-鿿]/.test(error.message)) throw error;
    throw new Error(`无法导入分享码：${error.message}`);
  }
}
