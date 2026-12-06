// Marble Relay Workshop — deterministic, DOM-free fixed-step circle mechanics.
// Every goal is caused by contact, containment, or a trigger/actuator chain.
export const WIDTH = 960;
export const HEIGHT = 540;
export const DT = 1 / 60;
export const SUBSTEP = 1 / 120;
export const MARBLE_RADIUS = 7;
export const MAX_SPEED = 980;
export const COMPONENT_TYPES = ['source', 'ramp', 'gear', 'belt', 'trigger', 'light', 'target', 'bin', 'gate'];
export const GOAL_TYPES = ['light', 'target', 'bin'];
export const EVENT_TYPES = ['release', 'rampHit', 'gearHit', 'beltContact', 'trigger', 'light', 'beltOn', 'gateOpen', 'targetHit', 'binEnter', 'goal', 'marbleLost'];
const ID_RE = /^[A-Za-z][A-Za-z0-9_-]{0,23}$/;
const CHANNEL_RE = /^[A-Z][A-Z0-9_]{0,15}$/;
const LEVEL_KEYS = ['v', 'id', 'name', 'hint', 'settings', 'components', 'requiredEvents'];
const SETTINGS_KEYS = ['gravity', 'speed', 'maxFrames', 'marbleLimit'];
const FIELDS = {
  source: ['id', 'type', 'x', 'y', 'vx', 'vy'],
  ramp: ['id', 'type', 'x', 'y', 'length', 'angle'],
  gear: ['id', 'type', 'x', 'y', 'r', 'speed', 'dir', 'angle', 'link'],
  belt: ['id', 'type', 'x', 'y', 'length', 'angle', 'speed', 'dir', 'channel'],
  trigger: ['id', 'type', 'x', 'y', 'r', 'channel', 'link'],
  light: ['id', 'type', 'x', 'y', 'r', 'channel'],
  target: ['id', 'type', 'x', 'y', 'r'],
  bin: ['id', 'type', 'x', 'y', 'w', 'h', 'hold'],
  gate: ['id', 'type', 'x', 'y', 'length', 'angle', 'channel']
};
const TYPE_NAMES = { source: '弹珠源', ramp: '斜坡', gear: '齿轮', belt: '传送带', trigger: '触发器', light: '点灯目标', target: '靶心目标', bin: '运输箱目标', gate: '闸门' };

export function cloneLevel(level) {
  return level == null ? level : JSON.parse(JSON.stringify(level));
}
function assertObject(value, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.getPrototypeOf(value) !== Object.prototype) throw new Error(`${label}必须是普通对象`);
}
function exactKeys(value, allowed, label) {
  assertObject(value, label);
  for (const key of Object.keys(value)) if (!allowed.includes(key)) throw new Error(`${label}含未知字段“${key}”`);
  for (const key of allowed) if (!Object.prototype.hasOwnProperty.call(value, key)) throw new Error(`${label}缺少字段“${key}”`);
}
function finite(value, min, max, label) {
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new Error(`${label}必须是有限数值`);
  if (value < min || value > max) throw new Error(`${label}应在 ${min}–${max} 之间`);
  return value;
}
function integer(value, min, max, label) {
  if (!Number.isInteger(value)) throw new Error(`${label}必须是整数`);
  return finite(value, min, max, label);
}
function text(value, max, label, allowEmpty = false) {
  if (typeof value !== 'string' || /[\u0000-\u001f]/.test(value)) throw new Error(`${label}必须是纯净文本`);
  if ((!allowEmpty && !value.trim()) || value.length > max) throw new Error(`${label}长度应为 ${allowEmpty ? 0 : 1}–${max} 字`);
  return value;
}
function id(value, label = '构件 id') {
  if (typeof value !== 'string' || !ID_RE.test(value)) throw new Error(`${label}须为字母开头的 1–24 位字母、数字、下划线或连字符`);
  return value;
}
function channel(value, allowEmpty = false) {
  if (allowEmpty && value === '') return value;
  if (typeof value !== 'string' || !CHANNEL_RE.test(value)) throw new Error('频道须为 A–Z 开头的大写字母、数字或下划线，最多 16 位');
  return value;
}
function point(c) {
  finite(c.x, -20, WIDTH + 20, `${c.id} 的 x 坐标`);
  finite(c.y, -20, HEIGHT + 20, `${c.id} 的 y 坐标`);
}
function endpoints(c) {
  const a = c.angle * Math.PI / 180, dx = Math.cos(a) * c.length / 2, dy = Math.sin(a) * c.length / 2;
  return { ax: c.x - dx, ay: c.y - dy, bx: c.x + dx, by: c.y + dy };
}
function bounds(c) {
  if (['ramp', 'belt', 'gate'].includes(c.type)) {
    const e = endpoints(c);
    return { left: Math.min(e.ax, e.bx), right: Math.max(e.ax, e.bx), top: Math.min(e.ay, e.by), bottom: Math.max(e.ay, e.by) };
  }
  if (c.type === 'bin') return { left: c.x - c.w / 2, right: c.x + c.w / 2, top: c.y - c.h / 2, bottom: c.y + c.h / 2 };
  const r = c.r || 12;
  return { left: c.x - r, right: c.x + r, top: c.y - r, bottom: c.y + r };
}

export function validateLevel(level) {
  exactKeys(level, LEVEL_KEYS, '机关');
  if (level.v !== 1) throw new Error('机关版本 v 必须为 1');
  id(level.id, '机关 id');
  text(level.name, 24, '机关名称');
  text(level.hint, 90, '引导提示', true);
  exactKeys(level.settings, SETTINGS_KEYS, '全局参数');
  integer(level.settings.gravity, 300, 1400, '重力');
  finite(level.settings.speed, 0.5, 1.5, '全局模拟速度');
  integer(level.settings.maxFrames, 60, 3600, '运行帧上限');
  integer(level.settings.marbleLimit, 1, 12, '弹珠数量上限');
  if (!Array.isArray(level.components) || level.components.length < 2 || level.components.length > 120) throw new Error('构件数量应在 2–120 个之间');
  if (!Array.isArray(level.requiredEvents) || level.requiredEvents.length > 16) throw new Error('必需事件列表最多 16 项');
  for (const event of level.requiredEvents) if (!EVENT_TYPES.includes(event)) throw new Error(`未知必需事件“${event}”`);
  if (new Set(level.requiredEvents).size !== level.requiredEvents.length) throw new Error('必需事件列表不能重复');
  const out = { v: 1, id: level.id, name: level.name, hint: level.hint, settings: { ...level.settings }, components: [], requiredEvents: [...level.requiredEvents] };
  const ids = new Set();
  for (const raw of level.components) {
    if (!raw || typeof raw !== 'object' || !COMPONENT_TYPES.includes(raw.type)) throw new Error(`不支持的构件类型“${raw?.type || '空'}”`);
    const c = raw;
    exactKeys(c, FIELDS[c.type], `${TYPE_NAMES[c.type]}构件`);
    id(c.id);
    if (ids.has(c.id)) throw new Error(`构件 id“${c.id}”重复`);
    ids.add(c.id);
    point(c);
    const clean = { ...c };
    if (c.type === 'source') {
      finite(c.vx, -320, 320, `${c.id} 初速度 vx`); finite(c.vy, -240, 320, `${c.id} 初速度 vy`);
    } else if (c.type === 'ramp') {
      finite(c.length, 24, 420, `${c.id} 长度`); finite(c.angle, -75, 75, `${c.id} 角度`);
    } else if (c.type === 'gear') {
      finite(c.r, 12, 48, `${c.id} 半径`); finite(c.speed, 0.2, 8, `${c.id} 转速`); integer(c.dir, -1, 1, `${c.id} 方向`);
      if (c.dir !== -1 && c.dir !== 1) throw new Error(`${c.id} 方向只能为 -1 或 1`);
      finite(c.angle, -180, 180, `${c.id} 初始角度`);
      if (c.link !== '') id(c.link, `${c.id} 的皮带引用`);
    } else if (c.type === 'belt') {
      finite(c.length, 40, 420, `${c.id} 长度`); finite(c.angle, -35, 35, `${c.id} 角度`); finite(c.speed, 10, 240, `${c.id} 带速`);
      integer(c.dir, -1, 1, `${c.id} 方向`); if (c.dir !== -1 && c.dir !== 1) throw new Error(`${c.id} 方向只能为 -1 或 1`); channel(c.channel, true);
    } else if (c.type === 'trigger') {
      finite(c.r, 8, 30, `${c.id} 半径`); channel(c.channel); id(c.link, `${c.id} 的执行器引用`);
    } else if (c.type === 'light') {
      finite(c.r, 10, 32, `${c.id} 灯罩半径`); channel(c.channel);
    } else if (c.type === 'target') finite(c.r, 12, 42, `${c.id} 靶心半径`);
    else if (c.type === 'bin') {
      finite(c.w, 42, 150, `${c.id} 宽度`); finite(c.h, 36, 120, `${c.id} 高度`); integer(c.hold, 6, 180, `${c.id} 保持帧数`);
    } else if (c.type === 'gate') {
      finite(c.length, 30, 220, `${c.id} 长度`); finite(c.angle, -180, 180, `${c.id} 角度`); channel(c.channel);
    }
    const b = bounds(c);
    if (b.left < -20 || b.right > WIDTH + 20 || b.top < -20 || b.bottom > HEIGHT + 20) throw new Error(`构件“${c.id}”超出机关边界`);
    out.components.push(clean);
  }
  const byId = new Map(out.components.map(c => [c.id, c]));
  const sources = out.components.filter(c => c.type === 'source');
  const goals = out.components.filter(c => GOAL_TYPES.includes(c.type));
  if (!sources.length) throw new Error('至少需要一个弹珠源（真实弹珠是通关的必要条件）');
  if (sources.length > 8) throw new Error('弹珠源最多 8 个');
  if (!goals.length) throw new Error('至少需要一个点灯、靶心或运输箱目标');
  if (goals.length > 12) throw new Error('目标最多 12 个');
  for (const type of COMPONENT_TYPES) {
    const cap = { source: 8, ramp: 40, gear: 20, belt: 20, trigger: 20, light: 12, target: 12, bin: 12, gate: 12 }[type];
    if (out.components.filter(c => c.type === type).length > cap) throw new Error(`${TYPE_NAMES[type]}最多 ${cap} 个`);
  }
  for (const c of out.components) {
    if (c.type === 'gear' && c.link) {
      const linked = byId.get(c.link); if (!linked || linked.type !== 'belt') throw new Error(`齿轮“${c.id}”的 link 必须引用已有传送带`);
    }
    if (c.type === 'trigger') {
      const linked = byId.get(c.link);
      if (!linked || !['light', 'belt', 'gate'].includes(linked.type)) throw new Error(`触发器“${c.id}”的 link 必须引用电灯、传送带或闸门`);
      if (linked.channel !== c.channel) throw new Error(`触发器“${c.id}”与“${c.link}”的频道不一致`);
    }
  }
  return out;
}

export function createEmptyLevel(name = '未命名机关') {
  return validateLevel({
    v: 1, id: 'custom', name, hint: '释放弹珠，让真实接触依次驱动机关并完成目标。',
    settings: { gravity: 760, speed: 1, maxFrames: 1800, marbleLimit: 4 }, requiredEvents: [],
    components: [
      { id: 'S1', type: 'source', x: 70, y: 65, vx: 18, vy: 0 },
      { id: 'R1', type: 'ramp', x: 185, y: 175, length: 240, angle: 18 },
      { id: 'G1', type: 'gear', x: 335, y: 285, r: 30, speed: 2.4, dir: 1, angle: 0, link: 'B1' },
      { id: 'B1', type: 'belt', x: 535, y: 390, length: 360, angle: 0, speed: 100, dir: 1, channel: '' },
      { id: 'T1', type: 'trigger', x: 600, y: 378, r: 17, channel: 'A', link: 'L1' },
      { id: 'L1', type: 'light', x: 680, y: 330, r: 18, channel: 'A' }
    ]
  });
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dot = (ax, ay, bx, by) => ax * bx + ay * by;
function capVelocity(m) {
  const s = Math.hypot(m.vx, m.vy);
  if (s > MAX_SPEED) { m.vx *= MAX_SPEED / s; m.vy *= MAX_SPEED / s; }
}
function segment(c) {
  const e = endpoints(c), dx = e.bx - e.ax, dy = e.by - e.ay, len2 = dx * dx + dy * dy;
  return { ...e, dx, dy, len2, tx: dx / Math.sqrt(len2), ty: dy / Math.sqrt(len2) };
}

export class Machine {
  constructor(level, options = {}) {
    this.level = validateLevel(cloneLevel(level));
    this.frame = 0;
    this.status = 'ready';
    this.reason = '';
    this.maxFrames = options.maxFrames ?? this.level.settings.maxFrames;
    if (!Number.isInteger(this.maxFrames) || this.maxFrames < 1 || this.maxFrames > 10000) throw new Error('模拟帧上限须为 1–10000 的整数');
    this.marbles = [];
    this.released = 0;
    this.releaseCursor = 0;
    this.events = [];
    this.frameEvents = [];
    this.channels = new Set();
    this.gearAngles = new Map(this.level.components.filter(c => c.type === 'gear').map(c => [c.id, c.angle * Math.PI / 180]));
    this.goals = new Map(this.level.components.filter(c => GOAL_TYPES.includes(c.type)).map(c => [c.id, { complete: false, frame: -1, hold: 0, marble: '' }]));
    this.triggerInside = new Set();
    this.contacts = new Map();
    this.lost = 0;
  }
  emit(type, component, marble = '', extra = {}) {
    const event = { frame: this.frame, type, component, ...(marble ? { marble } : {}), ...extra };
    this.frameEvents.push(event); this.events.push(event);
    if (this.events.length > 4096) this.events.shift();
    return event;
  }
  release(sourceId = '') {
    // A live player may spend another marble after a loss; simulateMachine still returns fail at that loss.
    if (['won', 'timeout'].includes(this.status) || this.released >= this.level.settings.marbleLimit) return false;
    if (this.status === 'lost') { this.status = 'running'; this.reason = ''; }
    const sources = this.level.components.filter(c => c.type === 'source');
    const source = sourceId ? sources.find(c => c.id === sourceId) : sources[this.releaseCursor++ % sources.length];
    if (!source) return false;
    const marble = { id: `M${++this.released}`, x: source.x, y: source.y, px: source.x, py: source.y, vx: source.vx, vy: source.vy, r: MARBLE_RADIUS, alive: true, source: source.id };
    this.marbles.push(marble); this.status = 'running'; this.emit('release', source.id, marble.id); return marble;
  }
  releaseAll() {
    const made = [];
    for (const source of this.level.components.filter(c => c.type === 'source')) {
      if (this.released >= this.level.settings.marbleLimit) break;
      const m = this.release(source.id); if (m) made.push(m);
    }
    return made;
  }
  goalFrames() { return Object.fromEntries([...this.goals].map(([id, g]) => [id, g.frame])); }
  goalCount() { let n = 0; for (const g of this.goals.values()) if (g.complete) n++; return n; }
  score() {
    const goals = this.goalCount(), timeBonus = Math.max(0, 2400 - Math.floor(this.frame / 3));
    const extra = Math.max(0, this.released - this.level.components.filter(c => c.type === 'source').length);
    return Math.max(0, goals * 1000 + (this.status === 'won' ? timeBonus + Math.max(0, 600 - extra * 180) : 0));
  }
  completeGoal(c, cause, marble = '') {
    const g = this.goals.get(c.id); if (!g || g.complete) return false;
    g.complete = true; g.frame = this.frame;
    this.emit('goal', c.id, marble, { kind: c.type, cause });
    if ([...this.goals.values()].every(v => v.complete)) { this.status = 'won'; this.reason = '全部目标由真实物理事件完成'; }
    return true;
  }
  contact(key, type, component, marble, impact = 0) {
    const last = this.contacts.get(key) ?? -100;
    if (this.frame - last < 6) return;
    this.contacts.set(key, this.frame);
    this.emit(type, component.id, marble.id, { impact: Math.round(Math.max(0, impact) * 100) / 100 });
  }
  collideSegment(m, c, kind, surfaceVelocity = 0) {
    const s = segment(c), t = clamp(dot(m.x - s.ax, m.y - s.ay, s.dx, s.dy) / s.len2, 0, 1);
    const qx = s.ax + s.dx * t, qy = s.ay + s.dy * t;
    let nx = m.x - qx, ny = m.y - qy, dist = Math.hypot(nx, ny);
    const thickness = kind === 'belt' ? 3 : kind === 'gate' ? 4 : 2.5, minDist = m.r + thickness;
    if (dist >= minDist) return false;
    if (dist < 1e-8) {
      nx = -s.ty; ny = s.tx;
      if (dot(m.px - qx, m.py - qy, nx, ny) < 0) { nx = -nx; ny = -ny; }
      dist = 0;
    } else { nx /= dist; ny /= dist; }
    m.x += nx * (minDist - dist + 0.001); m.y += ny * (minDist - dist + 0.001);
    const tx = -ny, ty = nx, svx = s.tx * surfaceVelocity, svy = s.ty * surfaceVelocity;
    const rvx = m.vx - svx, rvy = m.vy - svy, vn = dot(rvx, rvy, nx, ny), impact = -vn;
    if (vn < 0) {
      const restitution = kind === 'ramp' ? 0.16 : 0.1;
      m.vx -= nx * vn * (1 + restitution); m.vy -= ny * vn * (1 + restitution);
    }
    const vt = dot(m.vx - svx, m.vy - svy, tx, ty), grip = kind === 'belt' ? 0.24 : kind === 'gate' ? 0.04 : 0.018;
    m.vx -= tx * vt * grip; m.vy -= ty * vt * grip;
    if (kind === 'ramp') this.contact(`${m.id}:${c.id}`, 'rampHit', c, m, impact);
    if (kind === 'belt') this.contact(`${m.id}:${c.id}`, 'beltContact', c, m, impact);
    return true;
  }
  collideGear(m, c) {
    let nx = m.x - c.x, ny = m.y - c.y, dist = Math.hypot(nx, ny), minDist = m.r + c.r;
    if (dist >= minDist) return false;
    if (dist < 1e-8) { nx = 1; ny = 0; dist = 0; } else { nx /= dist; ny /= dist; }
    m.x += nx * (minDist - dist + 0.001); m.y += ny * (minDist - dist + 0.001);
    const omega = c.speed * c.dir, tx = -ny, ty = nx, svx = tx * c.r * omega, svy = ty * c.r * omega;
    const vn = dot(m.vx - svx, m.vy - svy, nx, ny), impact = -vn;
    if (vn < 0) { m.vx -= nx * vn * 1.28; m.vy -= ny * vn * 1.28; }
    const vt = dot(m.vx - svx, m.vy - svy, tx, ty);
    m.vx -= tx * vt * 0.22; m.vy -= ty * vt * 0.22;
    this.contact(`${m.id}:${c.id}`, 'gearHit', c, m, impact);
    return true;
  }
  collideTarget(m, c) {
    let nx = m.x - c.x, ny = m.y - c.y, dist = Math.hypot(nx, ny), minDist = m.r + c.r;
    if (dist >= minDist) return false;
    if (dist < 1e-8) { nx = 1; ny = 0; dist = 0; } else { nx /= dist; ny /= dist; }
    m.x += nx * (minDist - dist + 0.001); m.y += ny * (minDist - dist + 0.001);
    const vn = dot(m.vx, m.vy, nx, ny), impact = -vn;
    if (vn < 0) { m.vx -= nx * vn * 1.58; m.vy -= ny * vn * 1.58; }
    if (impact > 4) {
      this.contact(`${m.id}:${c.id}`, 'targetHit', c, m, impact);
      this.completeGoal(c, 'marble-impact', m.id);
    }
    return true;
  }
  binSegments(c) {
    const r = c.x + c.w / 2, t = c.y - c.h / 2, b = c.y + c.h / 2;
    // Open loading mouth on the left; the floor and back wall physically contain the marble.
    return [
      { id: `${c.id}:bottom`, type: 'ramp', x: c.x, y: b, length: c.w, angle: 0 },
      { id: `${c.id}:right`, type: 'ramp', x: r, y: (t + b) / 2, length: c.h, angle: 90 }
    ];
  }
  beltVelocity(c) {
    if (c.channel && !this.channels.has(c.channel)) return 0;
    let drive = 1;
    for (const g of this.level.components) if (g.type === 'gear' && g.link === c.id) drive *= clamp(Math.abs(g.speed) / 2.4, .35, 1.8);
    return c.speed * c.dir * drive;
  }
  activate(trigger, marble) {
    this.emit('trigger', trigger.id, marble.id, { channel: trigger.channel, link: trigger.link });
    const first = !this.channels.has(trigger.channel); this.channels.add(trigger.channel);
    for (const c of this.level.components) {
      if (c.channel !== trigger.channel) continue;
      if (c.type === 'light') { this.emit('light', c.id, marble.id, { channel: c.channel, from: trigger.id }); this.completeGoal(c, `trigger:${trigger.id}`, marble.id); }
      else if (c.type === 'belt' && first) this.emit('beltOn', c.id, marble.id, { channel: c.channel, from: trigger.id });
      else if (c.type === 'gate' && first) this.emit('gateOpen', c.id, marble.id, { channel: c.channel, from: trigger.id });
    }
  }
  sensors() {
    for (const t of this.level.components.filter(c => c.type === 'trigger')) {
      for (const m of this.marbles) {
        if (!m.alive) continue;
        const key = `${t.id}:${m.id}`, inside = Math.hypot(m.x - t.x, m.y - t.y) <= t.r + m.r;
        if (inside && !this.triggerInside.has(key)) { this.triggerInside.add(key); this.activate(t, m); }
        else if (!inside) this.triggerInside.delete(key);
      }
    }
  }
  processBins() {
    for (const c of this.level.components.filter(c => c.type === 'bin')) {
      const state = this.goals.get(c.id); if (state.complete) continue;
      const inside = this.marbles.filter(m => m.alive && Math.abs(m.x - c.x) <= c.w / 2 - 2 && Math.abs(m.y - c.y) <= c.h / 2 - 2).sort((a, b) => a.id.localeCompare(b.id))[0];
      if (!inside) { state.hold = 0; state.marble = ''; continue; }
      if (state.marble !== inside.id) {
        state.marble = inside.id; state.hold = 0; this.emit('binEnter', c.id, inside.id, { hold: c.hold });
      }
      state.hold++;
      if (state.hold >= c.hold) this.completeGoal(c, `contained:${inside.id}`, inside.id);
    }
  }
  collideMarbles() {
    const live = this.marbles.filter(m => m.alive);
    for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
      const a = live[i], b = live[j]; let nx = b.x - a.x, ny = b.y - a.y, d = Math.hypot(nx, ny), min = a.r + b.r;
      if (d >= min) continue;
      if (d < 1e-8) { nx = 1; ny = 0; d = 0; } else { nx /= d; ny /= d; }
      const push = (min - d + .001) / 2; a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push;
      const rel = dot(b.vx - a.vx, b.vy - a.vy, nx, ny);
      if (rel < 0) { const impulse = -rel * .675; a.vx -= nx * impulse; a.vy -= ny * impulse; b.vx += nx * impulse; b.vy += ny * impulse; }
    }
  }
  substep(dt) {
    const components = this.level.components;
    for (const g of components.filter(c => c.type === 'gear')) this.gearAngles.set(g.id, this.gearAngles.get(g.id) + g.speed * g.dir * dt);
    for (const m of this.marbles) {
      if (!m.alive) continue;
      m.px = m.x; m.py = m.y; m.vy += this.level.settings.gravity * dt; m.vx *= .9998; m.vy *= .9999; capVelocity(m);
      m.x += m.vx * dt; m.y += m.vy * dt;
      for (let pass = 0; pass < 2; pass++) {
        for (const c of components) {
          if (c.type === 'ramp') this.collideSegment(m, c, 'ramp');
          else if (c.type === 'belt') this.collideSegment(m, c, 'belt', this.beltVelocity(c));
          else if (c.type === 'gear') this.collideGear(m, c);
          else if (c.type === 'target') this.collideTarget(m, c);
          else if (c.type === 'gate' && !this.channels.has(c.channel)) this.collideSegment(m, c, 'gate');
          else if (c.type === 'bin') for (const wall of this.binSegments(c)) this.collideSegment(m, wall, 'ramp');
        }
      }
      capVelocity(m);
      if (![m.x, m.y, m.vx, m.vy].every(Number.isFinite)) {
        m.alive = false; this.lost++; this.emit('marbleLost', m.source, m.id, { reason: '数值保护' });
      } else if (m.y > HEIGHT + 80 || m.x < -80 || m.x > WIDTH + 80 || m.y < -100) {
        m.alive = false; this.lost++; this.emit('marbleLost', m.source, m.id, { reason: '离开机关边界' });
      }
    }
    this.collideMarbles(); this.sensors();
  }
  step() {
    if (['won', 'lost', 'timeout'].includes(this.status)) return [];
    if (this.status === 'ready') this.status = 'running';
    this.frame++; this.frameEvents = [];
    const speed = this.level.settings.speed, steps = Math.max(1, Math.ceil(2 * speed)), dt = speed / (60 * steps);
    for (let i = 0; i < steps; i++) this.substep(dt);
    this.processBins();
    if (this.status !== 'won' && this.released > 0 && !this.marbles.some(m => m.alive)) {
      this.status = 'lost'; this.reason = '所有弹珠都已离开机关，仍有目标未完成';
    }
    if (this.status !== 'won' && this.status !== 'lost' && this.frame >= this.maxFrames) { this.status = 'timeout'; this.reason = `达到 ${this.maxFrames} 帧运行上限`; }
    return this.frameEvents;
  }
}

/** Runs the exact production Machine. It releases one marble per source, then only advances physics. */
export function simulateMachine(level, { maxFrames } = {}) {
  const machine = new Machine(level, maxFrames === undefined ? {} : { maxFrames });
  machine.releaseAll();
  while (!['won', 'lost', 'timeout'].includes(machine.status)) machine.step();
  const status = machine.status === 'won' ? 'win' : machine.status === 'lost' ? 'fail' : 'timeout';
  return {
    status, reason: machine.reason, frames: machine.frame, goalFrames: machine.goalFrames(), events: machine.events,
    eventTypes: [...new Set(machine.events.map(e => e.type))], score: machine.score(), marblesReleased: machine.released,
    requiredEventsSatisfied: machine.level.requiredEvents.every(type => machine.events.some(e => e.type === type))
  };
}

export function validateOfficialMachine(level) {
  const checked = validateLevel(level);
  for (const type of ['source', 'ramp', 'gear', 'belt', 'trigger']) if (!checked.components.some(c => c.type === type)) throw new Error(`${checked.id} 缺少必要构件 ${type}`);
  const result = simulateMachine(checked);
  if (result.status !== 'win') throw new Error(`${checked.id} 模拟未通关：${result.status} / ${result.reason}`);
  if (!result.requiredEventsSatisfied) throw new Error(`${checked.id} 未产生全部必需接触事件`);
  return result;
}

export const __test = { segment, endpoints, capVelocity };
