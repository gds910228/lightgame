// Puttforge Workshop — pure deterministic golf physics, schema, replay and bounded sampling.
// This module has no DOM, storage, clock or random dependency and is directly importable by Node.
export const COLS = 30;
export const ROWS = 18;
export const TILE = 32;
export const WIDTH = COLS * TILE;
export const HEIGHT = ROWS * TILE;
export const DT = 1 / 60;
export const SUBSTEPS = 2;
export const PHYSICS_DT = DT / SUBSTEPS;
export const BALL_RADIUS = 7;
export const CUP_RADIUS = 11;
export const TERRAIN_TYPES = ['fairway', 'rough', 'sand', 'ice', 'water'];
export const TERRAIN_CODES = { f: 'fairway', r: 'rough', s: 'sand', i: 'ice', w: 'water' };
export const TERRAIN_FRICTION = { fairway: 145, rough: 345, sand: 760, ice: 20, water: 0 };
export const ITEM_TYPES = ['tee', 'cup', 'wall', 'bumper', 'slope', 'wind'];
export const DEFAULT_PHYSICS = Object.freeze({ frictionScale: 1, maxShot: 720, cupSpeed: 92 });
export const LIMITS = Object.freeze({ items: 64, walls: 24, bumpers: 16, zones: 12, refs: 12, share: 60000 });
const ROOT_KEYS = ['v', 'id', 'name', 'hint', 'terrain', 'items', 'par', 'maxStrokes', 'physics', 'ref'];
const TERRAIN_PATTERN = /^[frsiw]+$/;
const ID_PATTERN = /^[A-Za-z0-9_-]{1,40}$/;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const round3 = value => Math.round(value * 1000) / 1000;
const finite = value => typeof value === 'number' && Number.isFinite(value);
const integer = value => Number.isInteger(value);

export class LevelError extends Error {
  constructor(code, message) { super(message); this.name = 'LevelError'; this.code = code; }
}
function fail(message, code = 'SCHEMA') { throw new LevelError(code, message); }
function exactKeys(object, allowed, label, required = allowed) {
  if (!object || typeof object !== 'object' || Array.isArray(object)) fail(`${label}必须是对象`);
  const keys = Object.keys(object);
  for (const key of keys) if (!allowed.includes(key)) fail(`${label}含未知字段 ${key}`);
  for (const key of required) if (!Object.prototype.hasOwnProperty.call(object, key)) fail(`${label}缺少字段 ${key}`);
}
function checkText(value, max, label, allowEmpty = true) {
  if (typeof value !== 'string') fail(`${label}必须是字符串`);
  if ((!allowEmpty && !value) || value.length > max) fail(`${label}长度须为 ${allowEmpty ? 0 : 1}–${max} 字`);
  if (/[\u0000-\u001f\u007f]/.test(value)) fail(`${label}不能包含控制字符`);
  return value;
}
function checkNumber(value, min, max, label, integerOnly = false) {
  if (!finite(value) || (integerOnly && !integer(value)) || value < min || value > max) {
    fail(`${label}必须是 ${min}–${max} 范围内的${integerOnly ? '整数' : '有限数值'}`);
  }
  return value;
}
function pointInside(x, y, radius = 0) {
  return finite(x) && finite(y) && x - radius >= 0 && x + radius <= WIDTH && y - radius >= 0 && y + radius <= HEIGHT;
}
function normalizeAngle(angle) {
  if (!finite(angle)) fail('击球角度必须是有限数值');
  return ((angle % 360) + 360) % 360;
}
export function cloneLevel(level) { return JSON.parse(JSON.stringify(level)); }

export function createEmptyLevel(name = '未命名球道') {
  return {
    v: 1,
    id: 'custom',
    name,
    hint: '向后拖动小球瞄准，松开击球；低速进入霓虹球洞',
    terrain: Array.from({ length: ROWS }, () => 'f'.repeat(COLS)),
    items: [{ type: 'tee', x: 96, y: 288 }, { type: 'cup', x: 864, y: 288 }],
    par: 2,
    maxStrokes: 6,
    physics: { ...DEFAULT_PHYSICS }
  };
}

function validateItem(item, index) {
  const label = `构件 ${index + 1}`;
  if (!item || typeof item !== 'object' || Array.isArray(item)) fail(`${label}必须是对象`);
  if (!ITEM_TYPES.includes(item.type)) fail(`${label}类型无效`);
  let out;
  if (item.type === 'tee' || item.type === 'cup') {
    exactKeys(item, ['type', 'x', 'y'], label);
    checkNumber(item.x, 16, WIDTH - 16, `${label} X 坐标`);
    checkNumber(item.y, 16, HEIGHT - 16, `${label} Y 坐标`);
    out = { type: item.type, x: item.x, y: item.y };
  } else if (item.type === 'wall') {
    exactKeys(item, ['type', 'x', 'y', 'w', 'h'], label);
    checkNumber(item.x, 0, WIDTH - 16, `${label} X 坐标`);
    checkNumber(item.y, 0, HEIGHT - 16, `${label} Y 坐标`);
    checkNumber(item.w, 16, WIDTH, `${label}宽度`, true);
    checkNumber(item.h, 16, HEIGHT, `${label}高度`, true);
    if (item.x + item.w > WIDTH || item.y + item.h > HEIGHT) fail(`${label}超出画布边界`);
    out = { type: 'wall', x: item.x, y: item.y, w: item.w, h: item.h };
  } else if (item.type === 'bumper') {
    exactKeys(item, ['type', 'x', 'y', 'r'], label);
    checkNumber(item.r, 8, 40, `${label}半径`, true);
    checkNumber(item.x, item.r, WIDTH - item.r, `${label} X 坐标`);
    checkNumber(item.y, item.r, HEIGHT - item.r, `${label} Y 坐标`);
    out = { type: 'bumper', x: item.x, y: item.y, r: item.r };
  } else {
    exactKeys(item, ['type', 'x', 'y', 'w', 'h', 'angle', 'strength'], label);
    checkNumber(item.x, 0, WIDTH - 32, `${label} X 坐标`);
    checkNumber(item.y, 0, HEIGHT - 32, `${label} Y 坐标`);
    checkNumber(item.w, 32, 384, `${label}宽度`, true);
    checkNumber(item.h, 32, 384, `${label}高度`, true);
    if (item.x + item.w > WIDTH || item.y + item.h > HEIGHT) fail(`${label}超出画布边界`);
    checkNumber(item.angle, 0, 359.999, `${label}方向角`);
    const maxStrength = item.type === 'slope' ? 180 : 140;
    checkNumber(item.strength, 0, maxStrength, `${label}强度`);
    out = { type: item.type, x: item.x, y: item.y, w: item.w, h: item.h, angle: item.angle, strength: item.strength };
  }
  return out;
}

export function validateLevel(level, { allowRef = true } = {}) {
  exactKeys(level, ROOT_KEYS, '蓝图', ROOT_KEYS.filter(key => key !== 'ref'));
  if (level.v !== 1) fail('蓝图版本 v 必须为 1');
  if (typeof level.id !== 'string' || !ID_PATTERN.test(level.id)) fail('蓝图 id 须为 1–40 位字母、数字、下划线或连字符');
  const out = {
    v: 1,
    id: level.id,
    name: checkText(level.name, 24, '蓝图名称', false),
    hint: checkText(level.hint, 80, '引导提示'),
    terrain: [],
    items: [],
    par: checkNumber(level.par, 1, 8, '标准杆', true),
    maxStrokes: checkNumber(level.maxStrokes, 1, 12, '最大杆数', true),
    physics: null
  };
  if (out.maxStrokes < out.par) fail('最大杆数不能小于标准杆');
  if (!Array.isArray(level.terrain) || level.terrain.length !== ROWS) fail(`地形必须严格为 ${ROWS} 行`);
  for (let y = 0; y < ROWS; y++) {
    const row = level.terrain[y];
    if (typeof row !== 'string' || row.length !== COLS || !TERRAIN_PATTERN.test(row)) fail(`地形第 ${y + 1} 行必须为 ${COLS} 个 f/r/s/i/w 字符`);
    out.terrain.push(row);
  }
  if (!Array.isArray(level.items) || level.items.length < 2 || level.items.length > LIMITS.items) fail(`构件总数须为 2–${LIMITS.items}`);
  out.items = level.items.map(validateItem);
  const count = type => out.items.filter(item => item.type === type).length;
  if (count('tee') !== 1 || count('cup') !== 1) fail('必须有且仅有一个发球台和一个球洞');
  if (count('wall') > LIMITS.walls || count('bumper') > LIMITS.bumpers || count('slope') + count('wind') > LIMITS.zones) fail('墙、弹垫或方向区域数量超过上限', 'BOUND');
  const tee = out.items.find(item => item.type === 'tee'), cup = out.items.find(item => item.type === 'cup');
  if (Math.hypot(tee.x - cup.x, tee.y - cup.y) < 48) fail('发球台与球洞至少相距 48 像素');
  exactKeys(level.physics, ['frictionScale', 'maxShot', 'cupSpeed'], '全局物理参数');
  out.physics = {
    frictionScale: checkNumber(level.physics.frictionScale, 0.5, 1.8, '摩擦倍率'),
    maxShot: checkNumber(level.physics.maxShot, 360, 900, '最大击球速度'),
    cupSpeed: checkNumber(level.physics.cupSpeed, 35, 150, '进洞速度上限')
  };
  if (level.ref !== undefined) {
    if (!allowRef) fail('当前操作不允许嵌入参考击球');
    if (!Array.isArray(level.ref) || level.ref.length < 1 || level.ref.length > Math.min(LIMITS.refs, out.maxStrokes)) fail(`参考击球须为 1–${Math.min(LIMITS.refs, out.maxStrokes)} 杆`);
    out.ref = level.ref.map((shot, index) => {
      if (!Array.isArray(shot) || shot.length !== 2) fail(`参考击球 ${index + 1} 必须是 [角度, 力度]`);
      checkNumber(shot[0], -3600, 3600, `参考击球 ${index + 1} 角度`);
      checkNumber(shot[1], 0.01, 1, `参考击球 ${index + 1} 力度`);
      return [shot[0], shot[1]];
    });
  }
  return out;
}

export function terrainAt(level, x, y) {
  if (!pointInside(x, y)) return 'water';
  const col = clamp(Math.floor(x / TILE), 0, COLS - 1), row = clamp(Math.floor(y / TILE), 0, ROWS - 1);
  return TERRAIN_CODES[level.terrain[row][col]];
}
export function itemCenter(item) {
  return item.type === 'wall' || item.type === 'slope' || item.type === 'wind'
    ? { x: item.x + item.w / 2, y: item.y + item.h / 2 }
    : { x: item.x, y: item.y };
}
export function relativeToPar(strokes, par) { return strokes - par; }
export function formatRelative(value) { return value === 0 ? 'E' : value > 0 ? `+${value}` : `${value}`; }
export function calculateScore(level, strokes, penalties = 0, frames = 0, parOverride = level.par) {
  const relative = strokes - parOverride;
  return Math.max(0, Math.round(5000 - relative * 850 - penalties * 250 - frames / 45));
}

function circleRectCollision(ball, rect) {
  const nearestX = clamp(ball.x, rect.x, rect.x + rect.w), nearestY = clamp(ball.y, rect.y, rect.y + rect.h);
  let dx = ball.x - nearestX, dy = ball.y - nearestY;
  let distance = Math.hypot(dx, dy), nx, ny, penetration;
  if (distance >= BALL_RADIUS) return false;
  if (distance > 1e-9) {
    nx = dx / distance; ny = dy / distance; penetration = BALL_RADIUS - distance;
  } else {
    // Center is inside the rectangle: exit through the nearest face deterministically.
    const faces = [
      { d: Math.abs(ball.x - rect.x), nx: -1, ny: 0 },
      { d: Math.abs(rect.x + rect.w - ball.x), nx: 1, ny: 0 },
      { d: Math.abs(ball.y - rect.y), nx: 0, ny: -1 },
      { d: Math.abs(rect.y + rect.h - ball.y), nx: 0, ny: 1 }
    ].sort((a, b) => a.d - b.d);
    nx = faces[0].nx; ny = faces[0].ny; penetration = BALL_RADIUS + faces[0].d;
  }
  ball.x += nx * penetration; ball.y += ny * penetration;
  const normalVelocity = ball.vx * nx + ball.vy * ny;
  if (normalVelocity < 0) {
    ball.vx -= (1 + 0.78) * normalVelocity * nx;
    ball.vy -= (1 + 0.78) * normalVelocity * ny;
  }
  return true;
}

export class GolfEngine {
  constructor(level) {
    this.level = validateLevel(level);
    this.tee = this.level.items.find(item => item.type === 'tee');
    this.cup = this.level.items.find(item => item.type === 'cup');
    this.walls = this.level.items.filter(item => item.type === 'wall');
    this.bumpers = this.level.items.filter(item => item.type === 'bumper');
    this.zones = this.level.items.filter(item => item.type === 'slope' || item.type === 'wind');
    this.ball = { x: this.tee.x, y: this.tee.y, vx: 0, vy: 0 };
    this.lie = { x: this.tee.x, y: this.tee.y };
    this.status = 'ready';
    this.strokes = 0;
    this.penalties = 0;
    this.frame = 0;
    this.movingFrames = 0;
    this.lastOutcome = 'tee';
    this.failureReason = '';
    this.shotHistory = [];
    this.events = [];
  }
  clone() {
    const copy = new GolfEngine(this.level);
    copy.ball = { ...this.ball }; copy.lie = { ...this.lie };
    copy.status = this.status; copy.strokes = this.strokes; copy.penalties = this.penalties;
    copy.frame = this.frame; copy.movingFrames = this.movingFrames;
    copy.lastOutcome = this.lastOutcome; copy.failureReason = this.failureReason;
    copy.shotHistory = this.shotHistory.map(shot => [...shot]); copy.events = this.events.map(event => ({ ...event }));
    return copy;
  }
  drainEvents() { const events = this.events; this.events = []; return events; }
  shoot(angle, power) {
    if (this.status !== 'ready' || this.strokes >= this.level.maxStrokes) return false;
    if (!finite(angle) || !finite(power)) return false;
    const direction = normalizeAngle(angle), strength = round3(clamp(power, 0.01, 1));
    const speed = this.level.physics.maxShot * (0.12 + 0.88 * strength);
    this.lie = { x: this.ball.x, y: this.ball.y };
    const radians = direction * Math.PI / 180;
    this.ball.vx = Math.cos(radians) * speed;
    this.ball.vy = Math.sin(radians) * speed;
    this.strokes++;
    this.status = 'moving';
    this.movingFrames = 0;
    this.lastOutcome = 'shot';
    this.shotHistory.push([direction, strength]);
    this.events.push({ type: 'shot', angle: direction, power: strength, strokes: this.strokes });
    return true;
  }
  zoneAcceleration() {
    let ax = 0, ay = 0;
    for (const zone of this.zones) {
      if (this.ball.x < zone.x || this.ball.x > zone.x + zone.w || this.ball.y < zone.y || this.ball.y > zone.y + zone.h) continue;
      const radians = zone.angle * Math.PI / 180;
      ax += Math.cos(radians) * zone.strength;
      ay += Math.sin(radians) * zone.strength;
    }
    return { ax, ay };
  }
  collideBounds() {
    const b = this.ball; let hit = false;
    if (b.x < BALL_RADIUS) { b.x = BALL_RADIUS; if (b.vx < 0) b.vx = -b.vx * 0.78; hit = true; }
    if (b.x > WIDTH - BALL_RADIUS) { b.x = WIDTH - BALL_RADIUS; if (b.vx > 0) b.vx = -b.vx * 0.78; hit = true; }
    if (b.y < BALL_RADIUS) { b.y = BALL_RADIUS; if (b.vy < 0) b.vy = -b.vy * 0.78; hit = true; }
    if (b.y > HEIGHT - BALL_RADIUS) { b.y = HEIGHT - BALL_RADIUS; if (b.vy > 0) b.vy = -b.vy * 0.78; hit = true; }
    return hit;
  }
  hazard() {
    const at = { x: this.ball.x, y: this.ball.y };
    this.penalties++;
    this.strokes++;
    this.events.push({ type: 'hazard', x: at.x, y: at.y, penalty: 1, strokes: this.strokes });
    this.lastOutcome = 'hazard';
    this.ball = { x: this.lie.x, y: this.lie.y, vx: 0, vy: 0 };
    if (this.strokes >= this.level.maxStrokes) {
      this.status = 'failed'; this.failureReason = '水域罚杆后达到最大杆数';
      this.events.push({ type: 'fail', reason: this.failureReason });
    } else {
      this.status = 'ready';
      this.events.push({ type: 'rest', outcome: 'hazard', strokes: this.strokes });
    }
  }
  settle() {
    this.ball.vx = 0; this.ball.vy = 0;
    this.lastOutcome = 'rest';
    if (this.strokes >= this.level.maxStrokes) {
      this.status = 'failed'; this.failureReason = `已达到 ${this.level.maxStrokes} 杆上限，球尚未进洞`;
      this.events.push({ type: 'fail', reason: this.failureReason });
    } else {
      this.status = 'ready';
      this.events.push({ type: 'rest', outcome: 'rest', strokes: this.strokes });
    }
  }
  physicsSubstep() {
    const b = this.ball, h = PHYSICS_DT;
    const { ax, ay } = this.zoneAcceleration();
    b.vx += ax * h; b.vy += ay * h;
    const terrain = terrainAt(this.level, b.x, b.y);
    let speed = Math.hypot(b.vx, b.vy);
    if (speed > 0) {
      const deceleration = TERRAIN_FRICTION[terrain] * this.level.physics.frictionScale;
      const nextSpeed = Math.max(0, speed - deceleration * h);
      b.vx *= nextSpeed / speed; b.vy *= nextSpeed / speed;
    }
    b.x += b.vx * h; b.y += b.vy * h;
    let wallHit = this.collideBounds();
    for (const wall of this.walls) if (circleRectCollision(b, wall)) wallHit = true;
    if (wallHit) this.events.push({ type: 'wall', x: b.x, y: b.y });
    for (const bumper of this.bumpers) {
      let dx = b.x - bumper.x, dy = b.y - bumper.y, distance = Math.hypot(dx, dy);
      const minimum = BALL_RADIUS + bumper.r;
      if (distance >= minimum) continue;
      if (distance < 1e-9) { dx = 1; dy = 0; distance = 1; }
      const nx = dx / distance, ny = dy / distance;
      b.x = bumper.x + nx * minimum; b.y = bumper.y + ny * minimum;
      const normalVelocity = b.vx * nx + b.vy * ny;
      if (normalVelocity < 0) {
        b.vx -= 2.12 * normalVelocity * nx; b.vy -= 2.12 * normalVelocity * ny;
        const boosted = Math.hypot(b.vx, b.vy);
        if (boosted > 900) { b.vx *= 900 / boosted; b.vy *= 900 / boosted; }
      }
      this.events.push({ type: 'bumper', x: b.x, y: b.y });
    }
    speed = Math.hypot(b.vx, b.vy);
    const cupDistance = Math.hypot(b.x - this.cup.x, b.y - this.cup.y);
    if (cupDistance <= CUP_RADIUS && speed <= this.level.physics.cupSpeed) {
      // Success is caused only by the integrated ball physically reaching the cup below the speed limit.
      this.status = 'complete'; this.lastOutcome = 'cup'; this.ball.vx = 0; this.ball.vy = 0;
      this.events.push({ type: 'complete', strokes: this.strokes, speed, x: b.x, y: b.y });
      return;
    }
    if (terrainAt(this.level, b.x, b.y) === 'water') { this.hazard(); return; }
    if (Math.hypot(b.vx, b.vy) <= 3) this.settle();
  }
  step() {
    if (this.status === 'complete' || this.status === 'failed') return this.drainEvents();
    this.frame++;
    if (this.status !== 'moving') return this.drainEvents();
    this.movingFrames++;
    for (let i = 0; i < SUBSTEPS && this.status === 'moving'; i++) this.physicsSubstep();
    if (this.status === 'moving' && this.movingFrames >= 3600) {
      this.status = 'failed'; this.failureReason = '单杆滚动超过 60 秒，击球已终止';
      this.events.push({ type: 'fail', reason: this.failureReason });
    }
    return this.drainEvents();
  }
  simulateShot(angle, power, { maxSteps = 3600 } = {}) {
    if (!this.shoot(angle, power)) return { outcome: 'rejected', steps: 0, events: [] };
    const events = [...this.drainEvents()];
    let steps = 0;
    while (this.status === 'moving' && steps < maxSteps) {
      events.push(...this.step()); steps++;
      if (events.some(event => event.type === 'hazard')) break;
    }
    let outcome = this.status === 'complete' ? 'cup' : this.status === 'failed' ? 'failed' : this.lastOutcome === 'hazard' ? 'hazard' : this.status === 'ready' ? 'rest' : 'timeout';
    return { outcome, steps, events, strokes: this.strokes, ball: { ...this.ball } };
  }
}

export function replayShots(level, shots, { maxStepsPerShot = 3600 } = {}) {
  const checked = validateLevel(level);
  if (!Array.isArray(shots) || shots.length < 1 || shots.length > checked.maxStrokes) return { ok: false, reason: '击球列表为空或超过最大杆数', engine: null, frames: 0 };
  const engine = new GolfEngine(checked);
  let frames = 0;
  for (let index = 0; index < shots.length; index++) {
    const shot = shots[index];
    if (!Array.isArray(shot) || shot.length !== 2 || !finite(shot[0]) || !finite(shot[1])) return { ok: false, reason: `第 ${index + 1} 杆格式无效`, engine, frames };
    if (engine.status !== 'ready') return { ok: false, reason: `第 ${index + 1} 杆击球时小球未静止`, engine, frames };
    const result = engine.simulateShot(shot[0], shot[1], { maxSteps: maxStepsPerShot });
    frames += result.steps;
    if (result.outcome === 'timeout') return { ok: false, reason: `第 ${index + 1} 杆模拟达到帧数上限`, engine, frames };
    if (engine.status === 'failed') return { ok: false, reason: engine.failureReason, engine, frames };
    if (engine.status === 'complete') {
      return { ok: true, reason: '小球以合法速度实际进入球洞', engine, world: engine, frames, shots: engine.shotHistory.map(entry => [...entry]) };
    }
  }
  return { ok: false, reason: `击球列表已结束，小球状态为 ${engine.status}，未进入球洞`, engine, world: engine, frames, shots: engine.shotHistory.map(entry => [...entry]) };
}

function candidateBank(engine, full = false) {
  const targetAngle = Math.atan2(engine.cup.y - engine.ball.y, engine.cup.x - engine.ball.x) * 180 / Math.PI;
  const offsets = full ? [0, -6, 6, -12, 12, -22, 22, -35, 35, -50, 50, -70, 70, -95, 95, -125, 125, 155, -155, 180] : [0, -8, 8, -18, 18, -32, 32, -55, 55, -90, 90, 180];
  const powers = full ? [0.12, 0.2, 0.3, 0.42, 0.54, 0.618, 0.66, 0.78, 0.9, 1] : [0.18, 0.3, 0.42, 0.54, 0.618, 0.66, 0.78, 0.9, 1];
  const bank = [];
  for (const offset of offsets) for (const power of powers) bank.push([normalizeAngle(targetAngle + offset), power]);
  if (full) for (let angle = 0; angle < 360; angle += 30) for (const power of [0.3, 0.55, 0.8, 1]) bank.push([angle, power]);
  return bank;
}

/**
 * Bounded best-first shot sampling. Every edge is one actual shoot-at-rest simulation.
 * No-result means the configured bank/budget was exhausted, never a proof of unsolvability.
 */
export function sampleHole(level, options = {}) {
  const checked = validateLevel(level);
  const maxNodes = clamp(integer(options.maxNodes) ? options.maxNodes : 900, 1, 20000);
  const maxShots = clamp(integer(options.maxShots) ? options.maxShots : Math.min(6, checked.maxStrokes), 1, Math.min(LIMITS.refs, checked.maxStrokes));
  const maxStepsPerShot = clamp(integer(options.maxStepsPerShot) ? options.maxStepsPerShot : 2400, 60, 3600);
  if (checked.ref && options.useReference !== false) {
    const replay = replayShots(checked, checked.ref, { maxStepsPerShot: 3600 });
    if (replay.ok) return { ok: true, source: 'reference', shots: checked.ref.map(shot => [...shot]), replay, nodes: checked.ref.length, expanded: 0, capped: false };
    return { ok: false, source: 'reference', shots: checked.ref.map(shot => [...shot]), replay, nodes: checked.ref.length, expanded: 0, capped: false, reason: `嵌入参考击球未通过生产物理重放：${replay.reason}` };
  }
  const root = new GolfEngine({ ...checked, ref: undefined });
  const queue = [{ engine: root, shots: [], priority: Math.hypot(root.ball.x - root.cup.x, root.ball.y - root.cup.y) }];
  const visited = new Set();
  let nodes = 0, expanded = 0, bestDistance = Infinity;
  while (queue.length && nodes < maxNodes) {
    queue.sort((a, b) => a.priority - b.priority || a.shots.length - b.shots.length);
    const node = queue.shift(); expanded++;
    const bank = candidateBank(node.engine, expanded > 2 || nodes > maxNodes / 2);
    for (const shot of bank) {
      if (nodes >= maxNodes) break;
      nodes++;
      const next = node.engine.clone();
      const result = next.simulateShot(shot[0], shot[1], { maxSteps: maxStepsPerShot });
      if (result.outcome === 'rejected' || result.outcome === 'timeout') continue;
      const shots = [...node.shots, [shot[0], shot[1]]];
      if (next.status === 'complete') {
        const replay = replayShots({ ...checked, ref: undefined }, shots, { maxStepsPerShot: 3600 });
        if (replay.ok) return { ok: true, source: 'search', shots: replay.shots, replay, nodes, expanded, capped: false };
      }
      if (next.status !== 'ready' || result.outcome === 'hazard' || shots.length >= maxShots) continue;
      const distance = Math.hypot(next.ball.x - next.cup.x, next.ball.y - next.cup.y);
      bestDistance = Math.min(bestDistance, distance);
      const key = `${Math.round(next.ball.x / 12)},${Math.round(next.ball.y / 12)},${next.strokes}`;
      if (visited.has(key)) continue;
      visited.add(key);
      queue.push({ engine: next, shots, priority: distance + shots.length * 42 - Math.min(40, result.steps * 0.01) });
      if (queue.length > Math.max(80, maxNodes * 2)) { queue.sort((a, b) => a.priority - b.priority); queue.length = Math.max(80, maxNodes); }
    }
  }
  return {
    ok: false, source: 'search', shots: [], nodes, expanded, capped: true, bestDistance,
    reason: `已检查 ${nodes} 个真实击球候选（最多 ${maxShots} 杆），未找到路线；达到有界搜索上限不代表关卡不可解。`
  };
}
