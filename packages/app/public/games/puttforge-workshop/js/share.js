// LGW1-puttforge codec: canonical UTF-8 JSON + base64url + FNV-1a low-24 checksum.
import { validateLevel } from './physics.js';

const PREFIX = 'LGW1';
const NAMESPACE = 'puttforge';
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const REV = new Map([...ALPHABET].map((character, index) => [character, index]));
const LEVEL_ORDER = ['v', 'id', 'name', 'hint', 'terrain', 'items', 'par', 'maxStrokes', 'physics', 'ref'];
const ITEM_ORDER = ['type', 'x', 'y', 'w', 'h', 'r', 'angle', 'strength'];

export class ShareError extends Error {
  constructor(code, message) { super(message); this.name = 'ShareError'; this.code = code; }
}
const fail = (code, message) => { throw new ShareError(code, message); };

function orderedLevel(level) {
  const checked = validateLevel(level), out = {};
  for (const key of LEVEL_ORDER) {
    if (checked[key] === undefined) continue;
    if (key === 'physics') out.physics = { frictionScale: checked.physics.frictionScale, maxShot: checked.physics.maxShot, cupSpeed: checked.physics.cupSpeed };
    else if (key === 'items') out.items = checked.items.map(item => {
      const ordered = {};
      for (const field of ITEM_ORDER) if (item[field] !== undefined) ordered[field] = item[field];
      return ordered;
    });
    else out[key] = checked[key];
  }
  return out;
}
export function bytesToBase64Url(bytes) {
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i], b = i + 1 < bytes.length ? bytes[i + 1] : 0, c = i + 2 < bytes.length ? bytes[i + 2] : 0;
    const value = (a << 16) | (b << 8) | c;
    out += ALPHABET[(value >>> 18) & 63] + ALPHABET[(value >>> 12) & 63];
    if (i + 1 < bytes.length) out += ALPHABET[(value >>> 6) & 63];
    if (i + 2 < bytes.length) out += ALPHABET[value & 63];
  }
  return out;
}
export function base64UrlToBytes(text) {
  if (!/^[A-Za-z0-9_-]+$/.test(text) || text.length % 4 === 1) fail('PAYLOAD', '载荷不是规范的 base64url 字符串');
  const out = [];
  let bits = 0, value = 0;
  for (const character of text) {
    value = (value << 6) | REV.get(character); bits += 6;
    if (bits >= 8) { bits -= 8; out.push((value >>> bits) & 255); }
  }
  if (bits && (value & ((1 << bits) - 1)) !== 0) fail('PAYLOAD', '载荷末尾含非零填充位，不是规范编码');
  return new Uint8Array(out);
}
export function fnv1a(text) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code > 255) fail('CHECKSUM', '校验输入必须为 ASCII 载荷');
    hash ^= code;
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}
/** Four base64url characters encode low24(FNV-1a-32(payload)) in big-endian order. */
export function checksum(payload) {
  const value = fnv1a(payload) & 0xffffff;
  return ALPHABET[(value >>> 18) & 63] + ALPHABET[(value >>> 12) & 63] + ALPHABET[(value >>> 6) & 63] + ALPHABET[value & 63];
}
export function encodeLevel(level) {
  const canonical = { n: NAMESPACE, v: 1, level: orderedLevel(level) };
  const json = JSON.stringify(canonical);
  const payload = bytesToBase64Url(new TextEncoder().encode(json));
  const code = `${PREFIX}-${NAMESPACE}-${payload}-${checksum(payload)}`;
  if (code.length > 60000) fail('BOUND', '分享码超过 60000 字符上限');
  return code;
}
export function decodeLevel(code) {
  if (typeof code !== 'string') fail('FORMAT', '分享码必须是字符串');
  const text = code.trim();
  if (!text) fail('FORMAT', '分享码不能为空');
  if (text !== code) fail('CANONICAL', '分享码前后不能带空白字符');
  if (text.length > 60000) fail('BOUND', '分享码超过 60000 字符上限');
  const match = /^LGW1-([A-Za-z0-9]+)-([A-Za-z0-9_-]+)-([A-Za-z0-9_-]{4})$/.exec(text);
  if (!match) fail('FORMAT', '格式错误：应为 LGW1-puttforge-<base64url载荷>-<4位校验>');
  const [, namespace, payload, sum] = match;
  if (namespace !== NAMESPACE) fail('NAMESPACE', `命名空间错误：仅支持 ${NAMESPACE}，收到 ${namespace}`);
  const expected = checksum(payload);
  if (sum !== expected) fail('CHECKSUM', `校验和不匹配：应为 ${expected}，载荷可能已被篡改`);
  let json;
  try { json = new TextDecoder('utf-8', { fatal: true }).decode(base64UrlToBytes(payload)); }
  catch (error) { if (error instanceof ShareError) throw error; fail('PAYLOAD', '载荷不是有效的 UTF-8 文本'); }
  let envelope;
  try { envelope = JSON.parse(json); } catch { fail('PAYLOAD', '载荷不是有效 JSON'); }
  if (!envelope || Object.getPrototypeOf(envelope) !== Object.prototype || Array.isArray(envelope)) fail('PAYLOAD', '载荷根节点必须是对象');
  const keys = Object.keys(envelope);
  if (keys.length !== 3 || !keys.includes('n') || !keys.includes('v') || !keys.includes('level')) fail('PAYLOAD', '载荷必须且只能包含 n、v、level 三个字段');
  if (envelope.n !== NAMESPACE) fail('NAMESPACE', `载荷内部命名空间必须为 ${NAMESPACE}`);
  if (envelope.v !== 1) fail('PAYLOAD', '载荷版本 v 必须为 1');
  let level;
  try { level = orderedLevel(envelope.level); } catch (error) { fail('PAYLOAD', error.message); }
  const canonicalCode = encodeLevel(level);
  if (canonicalCode !== text) fail('CANONICAL', '分享码不是唯一规范编码（字段顺序、空白或数值写法不一致）');
  return level;
}
