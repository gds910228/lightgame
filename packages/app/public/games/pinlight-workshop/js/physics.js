// Pinlight Pinball Workshop — deterministic fixed-step circle/segment physics.
// This module has no DOM dependency and is used unchanged by play, sampling and validation.
export const WIDTH = 600;
export const HEIGHT = 820;
export const DT = 1 / 60;
export const SUBSTEPS = 3;
export const SUBSTEP_DT = DT / SUBSTEPS;
export const BALL_RADIUS = 9;
export const MAX_SPEED = 1350;
export const COMPONENT_TYPES = ['flipper', 'launcher', 'kicker', 'ring', 'gate', 'bumper', 'target', 'wall', 'drain'];
export const EVENT_TYPES = ['launch', 'flipperHit', 'slingshot', 'kicker', 'ring', 'gatePass', 'gateBlock', 'bumper', 'target', 'wallHit', 'drain', 'complete'];
export const TABLE_KEYS = ['v', 'id', 'name', 'hint', 'settings', 'components', 'requiredEvents', 'reference'];
export const SETTINGS_KEYS = ['gravity', 'balls', 'goalScore', 'goalRings', 'goalTargets', 'comboWindow', 'comboCap', 'maxFrames'];
export const FIELDS = {
  flipper: ['id', 'type', 'x', 'y', 'side', 'length', 'rest', 'active', 'spring', 'power'],
  launcher: ['id', 'type', 'x', 'y', 'angle', 'power'],
  kicker: ['id', 'type', 'x', 'y', 'length', 'angle', 'mode', 'power', 'score'],
  ring: ['id', 'type', 'x', 'y', 'r', 'angle', 'score'],
  gate: ['id', 'type', 'x', 'y', 'length', 'angle', 'dir'],
  bumper: ['id', 'type', 'x', 'y', 'r', 'power', 'score'],
  target: ['id', 'type', 'x', 'y', 'r', 'score'],
  wall: ['id', 'type', 'x', 'y', 'length', 'angle', 'thickness'],
  drain: ['id', 'type', 'x', 'y', 'length', 'angle']
};
export const TYPE_NAMES = { flipper: '挡板', launcher: '发射器', kicker: '弹射器', ring: '弹环', gate: '转向门', bumper: '缓冲柱', target: '靶标', wall: '墙体', drain: '排水口' };
const ID_RE = /^[A-Za-z][A-Za-z0-9_-]{0,23}$/;
const CAPS = { flipper: 4, launcher: 2, kicker: 12, ring: 12, gate: 12, bumper: 20, target: 16, wall: 48, drain: 4 };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rad = d => d * Math.PI / 180;
const dot = (ax, ay, bx, by) => ax * bx + ay * by;

export function cloneTable(table) { return table == null ? table : JSON.parse(JSON.stringify(table)); }
function object(value, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.getPrototypeOf(value) !== Object.prototype) throw new Error(`${label}必须是普通对象`);
}
function exact(value, keys, label) {
  object(value, label);
  for (const key of Object.keys(value)) if (!keys.includes(key)) throw new Error(`${label}含未知字段“${key}”`);
  for (const key of keys) if (!Object.prototype.hasOwnProperty.call(value, key)) throw new Error(`${label}缺少字段“${key}”`);
}
function finite(value, min, max, label) {
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new Error(`${label}必须是有限数值`);
  if (value < min || value > max) throw new Error(`${label}应在 ${min}–${max} 之间`);
  return value;
}
function integer(value, min, max, label) { if (!Number.isInteger(value)) throw new Error(`${label}必须是整数`); return finite(value, min, max, label); }
function text(value, max, label, empty = false) {
  if (typeof value !== 'string' || /[\u0000-\u001f]/.test(value)) throw new Error(`${label}必须是纯净文本`);
  if ((!empty && !value.trim()) || value.length > max) throw new Error(`${label}长度应为 ${empty ? 0 : 1}–${max} 字`);
  return value;
}
function id(value, label = '构件 id') {
  if (typeof value !== 'string' || !ID_RE.test(value)) throw new Error(`${label}须为字母开头的 1–24 位字母、数字、下划线或连字符`);
  return value;
}
export function endpoints(c) {
  const a = rad(c.angle || 0), dx = Math.cos(a) * c.length / 2, dy = Math.sin(a) * c.length / 2;
  return { ax: c.x - dx, ay: c.y - dy, bx: c.x + dx, by: c.y + dy };
}
function componentBounds(c) {
  if (['kicker', 'gate', 'wall', 'drain'].includes(c.type)) {
    const e = endpoints(c), pad = c.type === 'wall' ? c.thickness : 5;
    return { left: Math.min(e.ax, e.bx) - pad, right: Math.max(e.ax, e.bx) + pad, top: Math.min(e.ay, e.by) - pad, bottom: Math.max(e.ay, e.by) + pad };
  }
  if (c.type === 'flipper') {
    const steps = Math.max(1, Math.ceil(Math.abs(c.active - c.rest) / 4)), points = [];
    // A moving flipper sweeps every intermediate angle, not just its two endpoints.
    for (let i = 0; i <= steps; i++) { const angle = c.rest + (c.active - c.rest) * i / steps; points.push({ x: c.x + Math.cos(rad(angle)) * c.length, y: c.y + Math.sin(rad(angle)) * c.length }); }
    return { left: Math.min(c.x, ...points.map(p => p.x)) - 7, right: Math.max(c.x, ...points.map(p => p.x)) + 7, top: Math.min(c.y, ...points.map(p => p.y)) - 7, bottom: Math.max(c.y, ...points.map(p => p.y)) + 7 };
  }
  const r = c.r || 14;
  return { left: c.x - r, right: c.x + r, top: c.y - r, bottom: c.y + r };
}

/** Strict structural/schema validation. Runtime solvability is validateTable below. */
export function validateSchema(table) {
  exact(table, TABLE_KEYS, '弹台');
  if (table.v !== 1) throw new Error('弹台版本 v 必须为 1');
  id(table.id, '弹台 id'); text(table.name, 24, '弹台名称'); text(table.hint, 100, '引导提示', true);
  exact(table.settings, SETTINGS_KEYS, '全局参数');
  const s = table.settings;
  integer(s.gravity, 200, 1400, '重力'); integer(s.balls, 1, 6, '弹球命数');
  integer(s.goalScore, 0, 200000, '目标分数'); integer(s.goalRings, 0, 12, '目标弹环数'); integer(s.goalTargets, 0, 16, '目标靶标数');
  if (s.goalScore + s.goalRings + s.goalTargets <= 0) throw new Error('至少设置一个非零通关目标');
  integer(s.comboWindow, 30, 360, '连击窗口'); integer(s.comboCap, 1, 8, '倍率上限'); integer(s.maxFrames, 120, 3600, '模拟帧上限');
  if (!Array.isArray(table.components) || table.components.length < 4 || table.components.length > 100) throw new Error('构件数量应在 4–100 个之间');
  if (!Array.isArray(table.requiredEvents) || table.requiredEvents.length > 12) throw new Error('必需事件列表最多 12 项');
  for (const type of table.requiredEvents) if (!EVENT_TYPES.includes(type)) throw new Error(`未知必需事件“${type}”`);
  if (new Set(table.requiredEvents).size !== table.requiredEvents.length) throw new Error('必需事件列表不能重复');
  const out = { v: 1, id: table.id, name: table.name, hint: table.hint, settings: { ...s }, components: [], requiredEvents: [...table.requiredEvents], reference: null };
  const ids = new Set();
  for (const c of table.components) {
    if (!c || typeof c !== 'object' || !COMPONENT_TYPES.includes(c.type)) throw new Error(`不支持的构件类型“${c?.type || '空'}”`);
    exact(c, FIELDS[c.type], `${TYPE_NAMES[c.type]}构件`); id(c.id);
    if (ids.has(c.id)) throw new Error(`构件 id“${c.id}”重复`); ids.add(c.id);
    finite(c.x, 0, WIDTH, `${c.id} 的 x 坐标`); finite(c.y, 0, HEIGHT, `${c.id} 的 y 坐标`);
    if (c.type === 'flipper') {
      if (!['left', 'right'].includes(c.side)) throw new Error(`${c.id} 挡板 side 只能为 left 或 right`);
      finite(c.length, 60, 170, `${c.id} 长度`); finite(c.rest, -210, 210, `${c.id} 静止角`); finite(c.active, -210, 210, `${c.id} 抬起角`);
      finite(c.spring, 4, 32, `${c.id} 弹簧响应`); finite(c.power, 0, 500, `${c.id} 挡板力度`);
    } else if (c.type === 'launcher') {
      finite(c.angle, -175, -5, `${c.id} 发射角`); finite(c.power, 250, 1200, `${c.id} 发射力度`);
    } else if (c.type === 'kicker') {
      finite(c.length, 35, 220, `${c.id} 长度`); finite(c.angle, -180, 180, `${c.id} 角度`);
      if (!['slingshot', 'kicker'].includes(c.mode)) throw new Error(`${c.id} 模式只能为 slingshot 或 kicker`);
      finite(c.power, 50, 800, `${c.id} 弹射力度`); integer(c.score, 0, 5000, `${c.id} 分数`);
    } else if (c.type === 'ring') {
      finite(c.r, 14, 48, `${c.id} 半径`); finite(c.angle, -180, 180, `${c.id} 角度`); integer(c.score, 1, 5000, `${c.id} 分数`);
    } else if (c.type === 'gate') {
      finite(c.length, 30, 220, `${c.id} 长度`); finite(c.angle, -180, 180, `${c.id} 角度`);
      if (c.dir !== -1 && c.dir !== 1) throw new Error(`${c.id} 转向门 dir 只能为 -1 或 1`);
    } else if (c.type === 'bumper') {
      finite(c.r, 14, 48, `${c.id} 半径`); finite(c.power, 50, 800, `${c.id} 弹射力度`); integer(c.score, 1, 5000, `${c.id} 分数`);
    } else if (c.type === 'target') {
      finite(c.r, 12, 42, `${c.id} 半径`); integer(c.score, 1, 5000, `${c.id} 分数`);
    } else if (c.type === 'wall') {
      finite(c.length, 25, 850, `${c.id} 长度`); finite(c.angle, -180, 180, `${c.id} 角度`); finite(c.thickness, 2, 20, `${c.id} 厚度`);
    } else if (c.type === 'drain') {
      finite(c.length, 30, 300, `${c.id} 长度`); finite(c.angle, -180, 180, `${c.id} 角度`);
    }
    const b = componentBounds(c);
    if (b.left < -2 || b.right > WIDTH + 2 || b.top < -2 || b.bottom > HEIGHT + 2) throw new Error(`构件“${c.id}”超出弹台边界`);
    out.components.push({ ...c });
  }
  for (const type of COMPONENT_TYPES) if (out.components.filter(c => c.type === type).length > CAPS[type]) throw new Error(`${TYPE_NAMES[type]}最多 ${CAPS[type]} 个`);
  if (!out.components.some(c => c.type === 'launcher')) throw new Error('至少需要一个发射器');
  if (!out.components.some(c => c.type === 'drain')) throw new Error('至少需要一个排水口');
  if (s.goalRings > out.components.filter(c => c.type === 'ring').length) throw new Error('目标弹环数不能超过实际弹环数量');
  if (s.goalTargets > out.components.filter(c => c.type === 'target').length) throw new Error('目标靶标数不能超过实际靶标数量');
  if (table.reference !== null) {
    exact(table.reference, ['power', 'aim', 'script'], '参考输入');
    finite(table.reference.power, 250, 1200, '参考发射力度'); finite(table.reference.aim, -25, 25, '参考瞄准偏移');
    if (!Array.isArray(table.reference.script) || table.reference.script.length > 120) throw new Error('参考挡板脚本最多 120 项');
    let last = -1;
    for (const item of table.reference.script) {
      exact(item, ['f', 'l', 'r'], '参考输入帧'); integer(item.f, 0, s.maxFrames, '参考输入帧号');
      if (item.f <= last) throw new Error('参考输入脚本帧号必须严格递增'); last = item.f;
      if (![0, 1].includes(item.l) || ![0, 1].includes(item.r)) throw new Error('参考挡板状态只能为 0 或 1');
    }
    out.reference = { power: table.reference.power, aim: table.reference.aim, script: table.reference.script.map(v => ({ ...v })) };
  }
  return out;
}

export function createEmptyTable(name = '未命名弹台') {
  return validateSchema({
    v: 1, id: 'custom', name, hint: '空格发射，Z/X 或方向键控制挡板。让真实碰撞完成目标。',
    settings: { gravity: 760, balls: 3, goalScore: 1800, goalRings: 1, goalTargets: 1, comboWindow: 150, comboCap: 4, maxFrames: 1800 },
    requiredEvents: [], reference: null,
    components: [
      { id: 'L1', type: 'launcher', x: 535, y: 730, angle: -90, power: 850 },
      { id: 'F1', type: 'flipper', x: 145, y: 700, side: 'left', length: 125, rest: 20, active: -27, spring: 18, power: 180 },
      { id: 'F2', type: 'flipper', x: 455, y: 700, side: 'right', length: 125, rest: 160, active: 207, spring: 18, power: 180 },
      { id: 'K1', type: 'kicker', x: 150, y: 545, length: 105, angle: -25, mode: 'slingshot', power: 390, score: 80 },
      { id: 'R1', type: 'ring', x: 390, y: 190, r: 28, angle: -90, score: 300 },
      { id: 'G1', type: 'gate', x: 535, y: 260, length: 60, angle: 0, dir: -1 },
      { id: 'B1', type: 'bumper', x: 300, y: 230, r: 30, power: 360, score: 100 },
      { id: 'T1', type: 'target', x: 300, y: 470, r: 24, score: 250 },
      { id: 'W1', type: 'wall', x: 35, y: 400, length: 720, angle: 90, thickness: 10 },
      { id: 'W2', type: 'wall', x: 565, y: 400, length: 720, angle: 90, thickness: 10 },
      { id: 'W3', type: 'wall', x: 300, y: 35, length: 530, angle: 0, thickness: 10 },
      { id: 'D1', type: 'drain', x: 300, y: 790, length: 150, angle: 0 }
    ]
  });
}

function capBall(b) { const speed = Math.hypot(b.vx, b.vy); if (speed > MAX_SPEED) { b.vx *= MAX_SPEED / speed; b.vy *= MAX_SPEED / speed; } }
function segmentData(c, angleOverride = null) {
  const angle = angleOverride === null ? c.angle : angleOverride;
  const source = angleOverride === null ? c : { ...c, angle };
  const e = endpoints(source);
  if (c.type === 'flipper') { e.ax = c.x; e.ay = c.y; e.bx = c.x + Math.cos(rad(angle)) * c.length; e.by = c.y + Math.sin(rad(angle)) * c.length; }
  const dx = e.bx - e.ax, dy = e.by - e.ay, len2 = dx * dx + dy * dy, len = Math.sqrt(len2);
  return { ...e, dx, dy, len2, tx: dx / len, ty: dy / len };
}
function closestOnSegment(x, y, s) {
  const t = clamp(dot(x - s.ax, y - s.ay, s.dx, s.dy) / s.len2, 0, 1);
  return { x: s.ax + s.dx * t, y: s.ay + s.dy * t, t };
}
function lineCircleEnter(x0, y0, x1, y1, cx, cy, r) {
  const dx = x1 - x0, dy = y1 - y0, fx = x0 - cx, fy = y0 - cy;
  if (fx * fx + fy * fy <= r * r) return false;
  const a = dx * dx + dy * dy; if (a < 1e-12) return false;
  const b = 2 * (fx * dx + fy * dy), cc = fx * fx + fy * fy - r * r, disc = b * b - 4 * a * cc;
  if (disc < 0) return false;
  const t = (-b - Math.sqrt(disc)) / (2 * a);
  return t >= 0 && t <= 1 && (x1 - cx) ** 2 + (y1 - cy) ** 2 <= (r + 1) ** 2;
}

export class Pinball {
  constructor(table, options = {}) {
    this.table = validateSchema(cloneTable(table));
    this.frame = 0; this.status = 'ready'; this.score = 0; this.ballsUsed = 0; this.drained = 0;
    this.maxFrames = options.maxFrames ?? this.table.settings.maxFrames;
    if (!Number.isInteger(this.maxFrames) || this.maxFrames < 1 || this.maxFrames > 10000) throw new Error('模拟帧上限须为 1–10000 的整数');
    this.balls = []; this.serial = 0; this.events = []; this.frameEvents = []; this.contacts = new Map();
    this.flippers = new Map(this.table.components.filter(c => c.type === 'flipper').map(c => [c.id, { angle: c.rest, omega: 0, pressed: false }]));
    this.rings = new Set(); this.targets = new Set(); this.ringInside = new Set();
    this.combo = 0; this.multiplier = 1; this.lastScoreFrame = -10000; this.terminalReason = '';
  }
  emit(type, component = '', ball = '', extra = {}) {
    const event = { frame: this.frame, type, ...(component ? { component } : {}), ...(ball ? { ball } : {}), ...extra };
    this.frameEvents.push(event); this.events.push(event); if (this.events.length > 8192) this.events.shift(); return event;
  }
  cooldown(key, frames = 10) {
    const last = this.contacts.get(key) ?? -10000; if (this.frame - last < frames) return false; this.contacts.set(key, this.frame); return true;
  }
  launch(power = null, aim = 0) {
    if (!['ready', 'running'].includes(this.status) || this.balls.some(b => b.alive) || this.ballsUsed >= this.table.settings.balls) return false;
    const launchers = this.table.components.filter(c => c.type === 'launcher'); const c = launchers[this.ballsUsed % launchers.length];
    const p = clamp(power === null ? c.power : power, 250, 1200), a = rad(c.angle + clamp(aim, -25, 25));
    const ball = { id: `B${++this.serial}`, x: c.x, y: c.y, px: c.x, py: c.y, vx: Math.cos(a) * p, vy: Math.sin(a) * p, r: BALL_RADIUS, alive: true };
    capBall(ball); this.balls.push(ball); this.ballsUsed++; this.status = 'running';
    this.emit('launch', c.id, ball.id, { power: p, aim: clamp(aim, -25, 25), ballNumber: this.ballsUsed }); return ball;
  }
  setFlipper(side, pressed) {
    let changed = false;
    for (const c of this.table.components) if (c.type === 'flipper' && c.side === side) {
      const f = this.flippers.get(c.id), next = !!pressed; if (f.pressed !== next) changed = true; f.pressed = next;
    }
    return changed;
  }
  flipperState() {
    const out = { left: false, right: false, angles: {} };
    for (const c of this.table.components) if (c.type === 'flipper') { const f = this.flippers.get(c.id); out[c.side] ||= f.pressed; out.angles[c.id] = f.angle; }
    return out;
  }
  award(type, c, b, base) {
    if (this.status === 'complete' || this.status === 'gameOver' || !b.alive) return;
    this.combo = this.frame - this.lastScoreFrame <= this.table.settings.comboWindow ? this.combo + 1 : 1;
    this.lastScoreFrame = this.frame; this.multiplier = Math.min(this.table.settings.comboCap, 1 + Math.floor((this.combo - 1) / 3));
    const points = Math.max(0, Math.round(base * this.multiplier)); this.score += points;
    this.emit(type, c.id, b.id, { points, multiplier: this.multiplier, combo: this.combo, score: this.score });
  }
  collideCircle(b, c, kind) {
    let nx = b.x - c.x, ny = b.y - c.y, d = Math.hypot(nx, ny), min = b.r + c.r;
    if (d >= min) return false;
    if (d < 1e-8) { nx = 0; ny = -1; d = 0; } else { nx /= d; ny /= d; }
    b.x += nx * (min - d + .001); b.y += ny * (min - d + .001);
    const vn = dot(b.vx, b.vy, nx, ny), impact = -vn;
    if (vn < 0) { const e = kind === 'target' ? .68 : .82; b.vx -= nx * vn * (1 + e); b.vy -= ny * vn * (1 + e); }
    if (kind === 'bumper') {
      b.vx += nx * c.power; b.vy += ny * c.power;
      if (this.cooldown(`${b.id}:${c.id}`, 12)) this.award('bumper', c, b, c.score);
    } else if (impact > 4 && this.cooldown(`${b.id}:${c.id}`, 14)) {
      const first = !this.targets.has(c.id); this.targets.add(c.id); this.award('target', c, b, c.score);
      const event = this.frameEvents[this.frameEvents.length - 1]; if (event?.type === 'target') event.first = first;
    }
    return true;
  }
  collideSegment(b, c, kind, angleOverride = null, surface = null) {
    const s = segmentData(c, angleOverride), q = closestOnSegment(b.x, b.y, s);
    let nx = b.x - q.x, ny = b.y - q.y, d = Math.hypot(nx, ny);
    const thickness = kind === 'wall' ? c.thickness / 2 : kind === 'flipper' ? 6 : 4, min = b.r + thickness;
    if (d >= min) return false;
    if (d < 1e-8) { nx = -s.ty; ny = s.tx; if (dot(b.px - q.x, b.py - q.y, nx, ny) < 0) { nx = -nx; ny = -ny; } d = 0; }
    else { nx /= d; ny /= d; }
    b.x += nx * (min - d + .001); b.y += ny * (min - d + .001);
    const svx = surface ? -surface.omega * (q.y - c.y) : 0, svy = surface ? surface.omega * (q.x - c.x) : 0;
    const rvx = b.vx - svx, rvy = b.vy - svy, vn = dot(rvx, rvy, nx, ny), impact = -vn;
    if (vn < 0) {
      const restitution = kind === 'flipper' ? .58 : kind === 'kicker' ? .35 : .28;
      b.vx -= nx * vn * (1 + restitution); b.vy -= ny * vn * (1 + restitution);
    }
    if (kind === 'flipper') {
      if (surface.pressed && impact > -30) { b.vx += nx * c.power * .18; b.vy += ny * c.power * .18; }
      if (this.cooldown(`${b.id}:${c.id}`, 7)) this.emit('flipperHit', c.id, b.id, { impact: Math.round(Math.max(0, impact) * 100) / 100, side: c.side });
    } else if (kind === 'kicker') {
      if ((impact > 5 || c.mode === 'kicker') && this.cooldown(`${b.id}:${c.id}`, 13)) {
        b.vx += nx * c.power; b.vy += ny * c.power; this.award(c.mode === 'kicker' ? 'kicker' : 'slingshot', c, b, c.score);
      }
    } else if (kind === 'wall' && this.cooldown(`${b.id}:${c.id}`, 9)) this.emit('wallHit', c.id, b.id, { impact: Math.round(Math.max(0, impact) * 100) / 100 });
    return true;
  }
  collideGate(b, c) {
    const s = segmentData(c), nx = -s.ty * c.dir, ny = s.tx * c.dir;
    const signed = dot(b.x - c.x, b.y - c.y, nx, ny), previous = dot(b.px - c.x, b.py - c.y, nx, ny);
    const q = closestOnSegment(b.x, b.y, s), within = q.t > .001 && q.t < .999 || Math.hypot(b.x - q.x, b.y - q.y) < c.length / 2;
    if (previous < 0 && signed >= 0 && within) {
      const crossX = b.px + (b.x - b.px) * (-previous / Math.max(1e-9, signed - previous));
      const crossY = b.py + (b.y - b.py) * (-previous / Math.max(1e-9, signed - previous));
      const cq = closestOnSegment(crossX, crossY, s);
      if (Math.hypot(crossX - cq.x, crossY - cq.y) < 2 && this.cooldown(`${b.id}:${c.id}:pass`, 8)) this.emit('gatePass', c.id, b.id, { dir: c.dir });
      return false;
    }
    // Approaching against the arrow from the front is a real solid collision.
    const front = signed > -b.r - 4, approaching = dot(b.vx, b.vy, nx, ny) < 0;
    if (!front || !approaching) return false;
    const min = b.r + 4, distance = Math.hypot(b.x - q.x, b.y - q.y);
    if (Math.abs(signed) > min || distance > min + 1) return false;
    // Use the gate's outward normal even if a substep crossed the mathematical plane.
    b.x += nx * (min - signed + .001); b.y += ny * (min - signed + .001);
    const vn = dot(b.vx, b.vy, nx, ny), impact = -vn;
    if (vn < 0) { b.vx -= nx * vn * 1.28; b.vy -= ny * vn * 1.28; }
    if (this.cooldown(`${b.id}:${c.id}:block`, 10)) this.emit('gateBlock', c.id, b.id, { dir: c.dir, impact: Math.round(Math.max(0, impact) * 100) / 100 });
    return true;
  }
  updateFlippers(dt) {
    for (const c of this.table.components) if (c.type === 'flipper') {
      const f = this.flippers.get(c.id), target = f.pressed ? c.active : c.rest;
      const desired = (target - f.angle) * c.spring, delta = clamp(desired, -720, 720) * dt;
      f.angle += delta; f.omega = rad(delta / dt);
    }
  }
  sensors(b) {
    for (const c of this.table.components) {
      if (c.type === 'ring') {
        const key = `${b.id}:${c.id}`, distance = Math.hypot(b.x - c.x, b.y - c.y);
        if (distance > c.r + b.r + 5) this.ringInside.delete(key);
        if (!this.ringInside.has(key) && lineCircleEnter(b.px, b.py, b.x, b.y, c.x, c.y, c.r)) {
          this.ringInside.add(key); this.rings.add(c.id); this.award('ring', c, b, c.score);
        }
      } else if (c.type === 'drain' && b.alive) {
        const s = segmentData(c), nx = -s.ty, ny = s.tx;
        const before = dot(b.px - c.x, b.py - c.y, nx, ny), after = dot(b.x - c.x, b.y - c.y, nx, ny);
        if (before < 0 && after >= -b.r) {
          const t = clamp(-before / Math.max(1e-9, after - before), 0, 1), x = b.px + (b.x - b.px) * t, y = b.py + (b.y - b.py) * t, q = closestOnSegment(x, y, s);
          if (Math.hypot(x - q.x, y - q.y) <= b.r + 2) this.loseBall(b, c, '落入排水口');
        }
      }
    }
  }
  loseBall(b, c = null, reason = '离开弹台边界') {
    if (!b.alive) return; b.alive = false; this.drained++; this.combo = 0; this.multiplier = 1;
    this.emit('drain', c?.id || '', b.id, { reason, ballsLeft: Math.max(0, this.table.settings.balls - this.ballsUsed) });
  }
  goalMet() {
    const s = this.table.settings;
    return this.score >= s.goalScore && this.rings.size >= s.goalRings && this.targets.size >= s.goalTargets;
  }
  checkGoal() {
    if (this.status !== 'complete' && this.goalMet() && this.frameEvents.some(e => ['ring', 'target', 'bumper', 'slingshot', 'kicker'].includes(e.type))) {
      this.status = 'complete'; this.terminalReason = '目标已由真实碰撞与计分完成'; this.emit('complete', '', '', { score: this.score, rings: this.rings.size, targets: this.targets.size });
    }
  }
  substep(dt) {
    this.updateFlippers(dt);
    const components = this.table.components;
    for (const b of this.balls) {
      if (!b.alive) continue;
      b.px = b.x; b.py = b.y; b.vy += this.table.settings.gravity * dt; b.vx *= .9996; b.vy *= .9997; capBall(b);
      b.x += b.vx * dt; b.y += b.vy * dt;
      for (let pass = 0; pass < 2; pass++) for (const c of components) {
        if (c.type === 'wall') this.collideSegment(b, c, 'wall');
        else if (c.type === 'flipper') { const f = this.flippers.get(c.id); this.collideSegment(b, c, 'flipper', f.angle, f); }
        else if (c.type === 'kicker') this.collideSegment(b, c, 'kicker');
        else if (c.type === 'gate') this.collideGate(b, c);
        else if (c.type === 'bumper' || c.type === 'target') this.collideCircle(b, c, c.type);
      }
      capBall(b); this.sensors(b);
      if (![b.x, b.y, b.vx, b.vy].every(Number.isFinite)) this.loseBall(b, null, '数值保护');
      else if (b.alive && (b.x < -60 || b.x > WIDTH + 60 || b.y > HEIGHT + 60 || b.y < -80)) this.loseBall(b);
    }
  }
  step() {
    if (['complete', 'gameOver'].includes(this.status)) return [];
    this.frame++; this.frameEvents = [];
    for (let i = 0; i < SUBSTEPS; i++) this.substep(SUBSTEP_DT);
    this.checkGoal();
    if (this.status !== 'complete' && this.ballsUsed > 0 && !this.balls.some(b => b.alive)) {
      if (this.ballsUsed >= this.table.settings.balls) { this.status = 'gameOver'; this.terminalReason = '弹球命数耗尽'; }
      else this.status = 'ready';
    }
    if (this.status !== 'complete' && this.status !== 'gameOver' && this.frame >= this.maxFrames) { this.status = 'gameOver'; this.terminalReason = `达到 ${this.maxFrames} 帧上限`; }
    return this.frameEvents;
  }
}

function referenceStates(reference, frame) {
  let l = 0, r = 0;
  if (reference) for (const item of reference.script) { if (item.f > frame) break; l = item.l; r = item.r; }
  return { l, r };
}
function policyStates(world, policy) {
  const b = world.balls.find(v => v.alive);
  if (policy === 0) return { l: 0, r: 0 };
  if (policy === 1) return { l: 1, r: 1 };
  if (policy === 2) return { l: world.frame % 54 < 17, r: world.frame % 54 < 17 };
  if (policy === 3 && b) return { l: b.x < WIDTH / 2 && b.y > 500 && b.vy > -80, r: b.x >= WIDTH / 2 && b.y > 500 && b.vy > -80 };
  if (policy === 4) return { l: world.frame % 71 < 13, r: (world.frame + 29) % 71 < 13 };
  return { l: world.frame % 37 < 8, r: world.frame % 43 < 8 };
}
function runCandidate(table, candidate, maxFrames) {
  const world = new Pinball(table, { maxFrames });
  while (!['complete', 'gameOver'].includes(world.status)) {
    if (world.status === 'ready') world.launch(candidate.power, candidate.aim);
    const state = candidate.reference ? referenceStates(candidate.reference, world.frame) : policyStates(world, candidate.policy);
    world.setFlipper('left', !!state.l); world.setFlipper('right', !!state.r); world.step();
  }
  return world;
}

/**
 * Bounded deterministic input sampling. It only supplies launch parameters and flipper buttons;
 * scores and goals can change solely inside Pinball collision methods. No result flags are read.
 */
export function sampleTable(table, options = {}) {
  const checked = validateSchema(cloneTable(table));
  const maxSamples = options.maxSamples ?? (checked.reference ? 1 : 20), maxFrames = options.maxFrames ?? Math.min(checked.settings.maxFrames, 1200);
  if (!Number.isInteger(maxSamples) || maxSamples < 1 || maxSamples > 40 || !Number.isInteger(maxFrames) || maxFrames < 1 || maxFrames > 3600) throw new Error('采样上限须为 1–40 次、1–3600 帧');
  const candidates = [];
  if (checked.reference) candidates.push({ power: checked.reference.power, aim: checked.reference.aim, reference: checked.reference });
  const launcher = checked.components.find(c => c.type === 'launcher');
  const powers = [...new Set([launcher.power, Math.round(launcher.power * .82), Math.round(launcher.power * 1.12), 720, 920].map(v => clamp(Math.round(v), 250, 1200)))];
  outer: for (const policy of [3, 2, 4, 1, 0]) for (const power of powers) for (const aim of [0, -5, 5]) {
    if (candidates.length >= maxSamples) break outer;
    if (!candidates.some(c => c.power === power && c.aim === aim && c.reference)) candidates.push({ power, aim, policy });
  }
  let best = null;
  for (let i = 0; i < Math.min(maxSamples, candidates.length); i++) {
    const candidate = candidates[i], world = runCandidate(checked, candidate, maxFrames);
    const result = {
      status: world.status === 'complete' ? 'win' : world.status === 'gameOver' && world.terminalReason.includes('帧上限') ? 'timeout' : 'fail',
      reason: world.terminalReason, frames: world.frame, score: world.score, ballsUsed: world.ballsUsed,
      rings: world.rings.size, targets: world.targets.size, events: world.events, eventTypes: [...new Set(world.events.map(e => e.type))],
      requiredEventsSatisfied: checked.requiredEvents.every(type => world.events.some(e => e.type === type)),
      sample: { power: candidate.power, aim: candidate.aim, ...(candidate.reference ? { script: cloneTable(candidate.reference.script) } : { policy: candidate.policy }) }, samplesTried: i + 1
    };
    if (result.status === 'win' && result.requiredEventsSatisfied) return result;
    if (!best || result.score > best.score) best = result;
  }
  return best || { status: 'fail', reason: '没有可用采样', frames: 0, score: 0, events: [], eventTypes: [], requiredEventsSatisfied: false, samplesTried: 0 };
}

/** Honest bounded validation: no win means only “not found within this cap”. */
export function validateTable(table, options = {}) {
  try {
    const checked = validateSchema(table);
    if (options.schemaOnly) return { ok: true, status: 'valid', message: '结构、边界、id 与目标设置均合法；尚未运行物理采样。', table: checked };
    const result = sampleTable(checked, options);
    if (result.status === 'win' && result.requiredEventsSatisfied) return { ok: true, status: 'win', message: `真实物理采样通过：${result.frames} 帧、${result.score} 分完成目标。`, result };
    return { ok: false, status: result.status, message: `在 ${result.samplesTried} 组输入、每组最多 ${options.maxFrames ?? Math.min(checked.settings.maxFrames, 1200)} 帧的上限内未找到完整解；这不是不可解证明。`, result };
  } catch (error) { return { ok: false, status: 'invalid', message: `蓝图结构错误：${error.message}` }; }
}

export function validateOfficialTable(table, options = {}) {
  const checked = validateSchema(table);
  for (const type of ['flipper', 'launcher', 'kicker', 'ring', 'gate', 'bumper', 'target', 'wall', 'drain']) if (!checked.components.some(c => c.type === type)) throw new Error(`${checked.id} 缺少必要构件 ${type}`);
  const result = sampleTable(checked, { maxSamples: 1, ...options });
  if (result.status !== 'win') throw new Error(`${checked.id} 参考输入未通关：${result.status} / ${result.reason}`);
  if (!result.requiredEventsSatisfied) throw new Error(`${checked.id} 未产生全部必需物理事件：${checked.requiredEvents.filter(t => !result.eventTypes.includes(t)).join(',')}`);
  return result;
}

export const __test = { segmentData, closestOnSegment, lineCircleEnter, capBall, runCandidate, referenceStates };
