// Tiltmaze Workshop — pure deterministic tilt physics, schema, replay and bounded planning.
// No DOM, storage, clock or random dependency: Node imports the exact browser production engine.
export const COLS = 30;
export const ROWS = 18;
export const TILE = 32;
export const WIDTH = COLS * TILE;
export const HEIGHT = ROWS * TILE;
export const DT = 1 / 60;
export const SUBSTEPS = 2;
export const PHYSICS_DT = DT / SUBSTEPS;
export const BALL_RADIUS = 8;
export const GOAL_RADIUS = 14;
export const GOAL_SPEED = 175;
export const PORTAL_RADIUS = 17;
export const PORTAL_COOLDOWN = 42;
export const MAX_SPEED = 440;
export const ROLLING_RESISTANCE = 18;
export const GRID_CODES = ['.', 'f', 'w', 'h'];
export const ITEM_TYPES = ['start', 'goal', 'portal', 'gate', 'mover'];
export const DEFAULT_PHYSICS = Object.freeze({ tilt: 350, friction: 1.15, timeLimit: 75 });
export const LIMITS = Object.freeze({ items: 80, portals: 8, gates: 12, movers: 10, refRuns: 256, refFrames: 10800, share: 60000 });
export const TILT_VECTORS = Object.freeze([
  [0, 0], [1, 0], [Math.SQRT1_2, Math.SQRT1_2], [0, 1], [-Math.SQRT1_2, Math.SQRT1_2],
  [-1, 0], [-Math.SQRT1_2, -Math.SQRT1_2], [0, -1], [Math.SQRT1_2, -Math.SQRT1_2]
]);
export const TILT_NAMES = Object.freeze(['中立', '东', '东南', '南', '西南', '西', '西北', '北', '东北']);
const ROOT_KEYS = ['v', 'id', 'name', 'hint', 'grid', 'items', 'par', 'physics', 'ref'];
const ID_PATTERN = /^[A-Za-z0-9_-]{1,40}$/;
const ITEM_ID_PATTERN = /^[A-Za-z][A-Za-z0-9_-]{0,15}$/;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const finite = value => typeof value === 'number' && Number.isFinite(value);
const integer = value => Number.isInteger(value);
const isObject = value => !!value && typeof value === 'object' && !Array.isArray(value) && Object.getPrototypeOf(value) === Object.prototype;

export class LevelError extends Error {
  constructor(code, message) { super(message); this.name = 'LevelError'; this.code = code; }
}
function fail(message, code = 'SCHEMA') { throw new LevelError(code, message); }
function exactKeys(object, allowed, label, required = allowed) {
  if (!isObject(object)) fail(`${label}必须是普通对象`);
  for (const key of Object.keys(object)) if (!allowed.includes(key)) fail(`${label}含未知字段 ${key}`);
  for (const key of required) if (!Object.prototype.hasOwnProperty.call(object, key)) fail(`${label}缺少字段 ${key}`);
}
function text(value, max, label, allowEmpty = true) {
  if (typeof value !== 'string' || (!allowEmpty && !value) || value.length > max || /[\u0000-\u001f\u007f]/.test(value)) {
    fail(`${label}须为 ${allowEmpty ? 0 : 1}–${max} 字且不能含控制字符`);
  }
  return value;
}
function number(value, min, max, label, integerOnly = false) {
  if (!finite(value) || (integerOnly && !integer(value)) || Object.is(value, -0) || value < min || value > max) {
    fail(`${label}必须是 ${min}–${max} 范围内的${integerOnly ? '整数' : '有限数值'}`);
  }
  return value;
}
export function cloneLevel(level) { return JSON.parse(JSON.stringify(level)); }
export function tileAt(level, x, y) {
  const tx = Math.floor(x / TILE), ty = Math.floor(y / TILE);
  if (tx < 0 || tx >= COLS || ty < 0 || ty >= ROWS) return '.';
  return level.grid[ty][tx];
}
export function gridAt(level, tx, ty) {
  if (tx < 0 || tx >= COLS || ty < 0 || ty >= ROWS) return '.';
  return level.grid[ty][tx];
}
function floorPoint(level, x, y, label) {
  if (tileAt(level, x, y) !== 'f') fail(`${label}必须位于地板格，不能在墙、危险区或虚空上`);
}
function checkItemId(id, label) {
  if (typeof id !== 'string' || !ITEM_ID_PATTERN.test(id)) fail(`${label} id 须为字母开头的 1–16 位安全字符`);
}

function validateItem(item, index) {
  const label = `构件 ${index + 1}`;
  if (!isObject(item) || !ITEM_TYPES.includes(item.type)) fail(`${label}类型无效`);
  if (item.type === 'start' || item.type === 'goal') {
    exactKeys(item, ['type', 'x', 'y'], label);
    return {
      type: item.type,
      x: number(item.x, BALL_RADIUS, WIDTH - BALL_RADIUS, `${label} X 坐标`),
      y: number(item.y, BALL_RADIUS, HEIGHT - BALL_RADIUS, `${label} Y 坐标`)
    };
  }
  if (item.type === 'portal') {
    exactKeys(item, ['type', 'id', 'pair', 'x', 'y'], label);
    checkItemId(item.id, label);
    if (typeof item.pair !== 'string' || !ITEM_ID_PATTERN.test(item.pair) || item.pair === item.id) fail(`${label}配对引用必须指向另一个合法传送门 id`);
    return {
      type: 'portal', id: item.id, pair: item.pair,
      x: number(item.x, PORTAL_RADIUS, WIDTH - PORTAL_RADIUS, `${label} X 坐标`),
      y: number(item.y, PORTAL_RADIUS, HEIGHT - PORTAL_RADIUS, `${label} Y 坐标`)
    };
  }
  if (item.type === 'gate') {
    exactKeys(item, ['type', 'id', 'x', 'y', 'w', 'h', 'dir'], label);
    checkItemId(item.id, label);
    const out = {
      type: 'gate', id: item.id,
      x: number(item.x, 0, WIDTH - 8, `${label} X 坐标`),
      y: number(item.y, 0, HEIGHT - 8, `${label} Y 坐标`),
      w: number(item.w, 8, 192, `${label}宽度`, true),
      h: number(item.h, 8, 192, `${label}高度`, true),
      dir: number(item.dir, 0, 3, `${label}方向`, true)
    };
    if (out.x + out.w > WIDTH || out.y + out.h > HEIGHT) fail(`${label}超出画布边界`);
    return out;
  }
  exactKeys(item, ['type', 'id', 'ax', 'ay', 'bx', 'by', 'w', 'h', 'speed', 'phase'], label);
  checkItemId(item.id, label);
  const out = {
    type: 'mover', id: item.id,
    ax: number(item.ax, 0, WIDTH, `${label} A 点 X`), ay: number(item.ay, 0, HEIGHT, `${label} A 点 Y`),
    bx: number(item.bx, 0, WIDTH, `${label} B 点 X`), by: number(item.by, 0, HEIGHT, `${label} B 点 Y`),
    w: number(item.w, 16, 160, `${label}宽度`, true), h: number(item.h, 16, 160, `${label}高度`, true),
    speed: number(item.speed, 20, 180, `${label}速度`), phase: number(item.phase, 0, 0.999999, `${label}相位`)
  };
  for (const [x, y, endpoint] of [[out.ax, out.ay, 'A'], [out.bx, out.by, 'B']]) {
    if (x - out.w / 2 < 0 || x + out.w / 2 > WIDTH || y - out.h / 2 < 0 || y + out.h / 2 > HEIGHT) fail(`${label} ${endpoint} 点使平台超出边界`);
  }
  if (Math.hypot(out.bx - out.ax, out.by - out.ay) < 32) fail(`${label}路径端点至少相距 32 像素`);
  return out;
}

export function validateLevel(level, { allowRef = true } = {}) {
  exactKeys(level, ROOT_KEYS, '蓝图', ROOT_KEYS.filter(key => key !== 'ref'));
  if (level.v !== 1) fail('蓝图版本 v 必须为 1');
  if (typeof level.id !== 'string' || !ID_PATTERN.test(level.id)) fail('蓝图 id 须为 1–40 位字母、数字、下划线或连字符');
  const out = {
    v: 1, id: level.id, name: text(level.name, 24, '蓝图名称', false), hint: text(level.hint, 90, '引导提示'),
    grid: [], items: [], par: number(level.par, 5, 150, '标准时间', true), physics: null
  };
  if (!Array.isArray(level.grid) || level.grid.length !== ROWS) fail(`网格必须严格为 ${ROWS} 行`);
  for (let y = 0; y < ROWS; y++) {
    const row = level.grid[y];
    if (typeof row !== 'string' || row.length !== COLS || !/^[.fwh]+$/.test(row)) fail(`网格第 ${y + 1} 行必须为 ${COLS} 个 . / f / w / h 字符`);
    out.grid.push(row);
  }
  if (!Array.isArray(level.items) || level.items.length < 2 || level.items.length > LIMITS.items) fail(`构件总数须为 2–${LIMITS.items}`);
  out.items = level.items.map(validateItem);
  const count = type => out.items.filter(item => item.type === type).length;
  if (count('start') !== 1 || count('goal') !== 1) fail('必须有且仅有一个起点和一个终点');
  if (count('portal') > LIMITS.portals || count('portal') % 2) fail(`传送门必须成对且总数不超过 ${LIMITS.portals}`, 'BOUND');
  if (count('gate') > LIMITS.gates || count('mover') > LIMITS.movers) fail('单向门或移动平台数量超过上限', 'BOUND');
  const ids = new Set();
  for (const item of out.items) {
    if (!item.id) continue;
    if (ids.has(item.id)) fail(`构件 id ${item.id} 重复`);
    ids.add(item.id);
  }
  const portals = out.items.filter(item => item.type === 'portal');
  for (const portal of portals) {
    const target = portals.find(item => item.id === portal.pair);
    if (!target || target.pair !== portal.id) fail(`传送门 ${portal.id} 的配对引用无效或不是双向配对`);
    floorPoint(out, portal.x, portal.y, `传送门 ${portal.id}`);
  }
  const start = out.items.find(item => item.type === 'start'), goal = out.items.find(item => item.type === 'goal');
  floorPoint(out, start.x, start.y, '起点'); floorPoint(out, goal.x, goal.y, '终点');
  if (Math.hypot(start.x - goal.x, start.y - goal.y) < 64) fail('起点与终点至少相距 64 像素');
  exactKeys(level.physics, ['tilt', 'friction', 'timeLimit'], '全局物理参数');
  out.physics = {
    tilt: number(level.physics.tilt, 180, 520, '倾斜加速度'),
    friction: number(level.physics.friction, 0.4, 2.4, '摩擦系数'),
    timeLimit: number(level.physics.timeLimit, 15, 180, '时限', true)
  };
  if (out.par > out.physics.timeLimit) fail('标准时间不能超过关卡时限');
  if (level.ref !== undefined) {
    if (!allowRef) fail('当前操作不允许嵌入参考路径');
    if (!Array.isArray(level.ref) || level.ref.length < 1 || level.ref.length > LIMITS.refRuns) fail(`参考路径须为 1–${LIMITS.refRuns} 段 RLE`);
    let frames = 0;
    out.ref = level.ref.map((run, index) => {
      if (!Array.isArray(run) || run.length !== 2) fail(`参考路径第 ${index + 1} 段须为 [方向0–8, 帧数]`);
      number(run[0], 0, 8, `参考路径第 ${index + 1} 段方向`, true);
      number(run[1], 1, 600, `参考路径第 ${index + 1} 段帧数`, true);
      frames += run[1];
      return [run[0], run[1]];
    });
    if (frames > LIMITS.refFrames || frames > out.physics.timeLimit * 60) fail('参考路径总帧数超过时限或全局上限', 'BOUND');
  }
  return out;
}

export function createEmptyLevel(name = '未命名迷宫') {
  const grid = Array.from({ length: ROWS }, (_, y) => y === 0 || y === ROWS - 1
    ? 'w'.repeat(COLS)
    : `w${'f'.repeat(COLS - 2)}w`);
  return {
    v: 1, id: 'custom', name, hint: '方向键或 WASD 倾斜迷宫；松键回中立，滚入琥珀色终点', grid,
    items: [{ type: 'start', x: 80, y: 288 }, { type: 'goal', x: 880, y: 288 }],
    par: 18, physics: { ...DEFAULT_PHYSICS }
  };
}

/** Position and velocity are functions of simulation time only; phase is a fraction of a full A→B→A cycle. */
export function moverPose(mover, timeSeconds) {
  const dx = mover.bx - mover.ax, dy = mover.by - mover.ay;
  const length = Math.hypot(dx, dy);
  const cycle = length * 2 / mover.speed;
  let distance = ((mover.phase * length * 2 + timeSeconds * mover.speed) % (length * 2) + length * 2) % (length * 2);
  const forward = distance <= length;
  if (!forward) distance = length * 2 - distance;
  const u = distance / length, sign = forward ? 1 : -1;
  return {
    x: mover.ax + dx * u, y: mover.ay + dy * u,
    vx: dx / length * mover.speed * sign, vy: dy / length * mover.speed * sign,
    w: mover.w, h: mover.h, cycle,
    rect: { x: mover.ax + dx * u - mover.w / 2, y: mover.ay + dy * u - mover.h / 2, w: mover.w, h: mover.h }
  };
}
export function tiltVector(code) {
  const vector = TILT_VECTORS[code] || TILT_VECTORS[0];
  return { x: vector[0], y: vector[1] };
}
export function expandPath(ref) {
  const frames = [];
  for (const [direction, count] of ref || []) for (let i = 0; i < count; i++) frames.push(direction);
  return frames;
}
export function compressPath(frames) {
  const out = [];
  for (const direction of frames) {
    const last = out[out.length - 1];
    if (last && last[0] === direction && last[1] < 600) last[1]++;
    else out.push([direction, 1]);
  }
  return out;
}
export function calculateScore(level, frames, tiltCount, parOverride = level.par) {
  const seconds = frames / 60;
  return Math.max(0, Math.round(6000 - seconds * 20 - Math.max(0, seconds - parOverride) * 65 + Math.max(0, parOverride - seconds) * 18 - tiltCount * 12));
}

function circleRectCollision(ball, rect, restitution = 0.32, rectVelocity = { vx: 0, vy: 0 }) {
  const nearestX = clamp(ball.x, rect.x, rect.x + rect.w), nearestY = clamp(ball.y, rect.y, rect.y + rect.h);
  let dx = ball.x - nearestX, dy = ball.y - nearestY, distance = Math.hypot(dx, dy), nx, ny, penetration;
  if (distance >= BALL_RADIUS) return null;
  if (distance > 1e-9) { nx = dx / distance; ny = dy / distance; penetration = BALL_RADIUS - distance; }
  else {
    const faces = [
      { d: Math.abs(ball.x - rect.x), nx: -1, ny: 0 }, { d: Math.abs(rect.x + rect.w - ball.x), nx: 1, ny: 0 },
      { d: Math.abs(ball.y - rect.y), nx: 0, ny: -1 }, { d: Math.abs(rect.y + rect.h - ball.y), nx: 0, ny: 1 }
    ].sort((a, b) => a.d - b.d);
    nx = faces[0].nx; ny = faces[0].ny; penetration = BALL_RADIUS + faces[0].d;
  }
  ball.x += nx * (penetration + 0.0001); ball.y += ny * (penetration + 0.0001);
  const rvx = ball.vx - rectVelocity.vx, rvy = ball.vy - rectVelocity.vy;
  const normalVelocity = rvx * nx + rvy * ny;
  if (normalVelocity < 0) {
    ball.vx -= (1 + restitution) * normalVelocity * nx;
    ball.vy -= (1 + restitution) * normalVelocity * ny;
  }
  return { nx, ny };
}

const GATE_VECTORS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
function gatePermits(gate, old, ball) {
  const [dx, dy] = GATE_VECTORS[gate.dir];
  const forwardSpeed = ball.vx * dx + ball.vy * dy;
  if (forwardSpeed <= 0) return false;
  const centerX = gate.x + gate.w / 2, centerY = gate.y + gate.h / 2;
  const oldSide = (old.x - centerX) * dx + (old.y - centerY) * dy;
  // Allowed travel approaches from the upstream side. While inside, continued forward motion remains allowed.
  return oldSide <= Math.max(gate.w, gate.h) * 0.25 || ((ball.x - centerX) * dx + (ball.y - centerY) * dy) >= oldSide;
}

export class MazeEngine {
  constructor(level) {
    this.level = validateLevel(level);
    this.start = this.level.items.find(item => item.type === 'start');
    this.goal = this.level.items.find(item => item.type === 'goal');
    this.portals = this.level.items.filter(item => item.type === 'portal');
    this.gates = this.level.items.filter(item => item.type === 'gate');
    this.movers = this.level.items.filter(item => item.type === 'mover');
    this.ball = { x: this.start.x, y: this.start.y, vx: 0, vy: 0 };
    this.status = 'playing';
    this.failureReason = '';
    this.frame = 0;
    this.portalCooldown = 0;
    this.tiltCount = 0;
    this.prevTilt = 0;
    this.lastTilt = 0;
    this.acceleration = { x: 0, y: 0 };
    this.events = [];
  }
  snapshot() {
    return {
      ball: { ...this.ball }, status: this.status, failureReason: this.failureReason, frame: this.frame,
      portalCooldown: this.portalCooldown, tiltCount: this.tiltCount, prevTilt: this.prevTilt, lastTilt: this.lastTilt,
      acceleration: { ...this.acceleration }
    };
  }
  restore(snapshot) {
    this.ball = { ...snapshot.ball }; this.status = snapshot.status; this.failureReason = snapshot.failureReason;
    this.frame = snapshot.frame; this.portalCooldown = snapshot.portalCooldown; this.tiltCount = snapshot.tiltCount;
    this.prevTilt = snapshot.prevTilt; this.lastTilt = snapshot.lastTilt; this.acceleration = { ...snapshot.acceleration };
    this.events = []; return this;
  }
  clone() { return new MazeEngine(this.level).restore(this.snapshot()); }
  drainEvents() { const events = this.events; this.events = []; return events; }
  fail(reason, type = 'fail') {
    if (this.status !== 'playing') return;
    this.status = 'failed'; this.failureReason = reason; this.ball.vx = 0; this.ball.vy = 0;
    this.events.push({ type, reason, frame: this.frame, x: this.ball.x, y: this.ball.y });
    this.events.push({ type: 'fail', reason, frame: this.frame });
  }
  nearbyWalls() {
    const walls = [], b = this.ball;
    const x0 = Math.floor((b.x - BALL_RADIUS - 2) / TILE), x1 = Math.floor((b.x + BALL_RADIUS + 2) / TILE);
    const y0 = Math.floor((b.y - BALL_RADIUS - 2) / TILE), y1 = Math.floor((b.y + BALL_RADIUS + 2) / TILE);
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      if (gridAt(this.level, tx, ty) === 'w') walls.push({ x: tx * TILE, y: ty * TILE, w: TILE, h: TILE, tx, ty });
    }
    return walls;
  }
  physicsSubstep(direction, substep) {
    const b = this.ball, h = PHYSICS_DT, vector = TILT_VECTORS[direction];
    const ax = vector[0] * this.level.physics.tilt, ay = vector[1] * this.level.physics.tilt;
    this.acceleration = { x: ax, y: ay };
    b.vx += ax * h; b.vy += ay * h;
    const damping = Math.max(0, 1 - this.level.physics.friction * h);
    b.vx *= damping; b.vy *= damping;
    let speed = Math.hypot(b.vx, b.vy);
    if (speed > 0) {
      const next = Math.max(0, speed - ROLLING_RESISTANCE * h);
      b.vx *= next / speed; b.vy *= next / speed; speed = next;
    }
    if (speed > MAX_SPEED) { b.vx *= MAX_SPEED / speed; b.vy *= MAX_SPEED / speed; }
    const old = { x: b.x, y: b.y };
    b.x += b.vx * h; b.y += b.vy * h;

    let wallHit = false;
    for (let pass = 0; pass < 2; pass++) {
      const walls = this.nearbyWalls();
      let passHit = false;
      for (const wall of walls) if (circleRectCollision(b, wall, 0.28)) { passHit = true; wallHit = true; }
      if (!passHit) break;
    }
    if (wallHit) this.events.push({ type: 'wall', frame: this.frame, x: b.x, y: b.y });

    for (const gate of this.gates) {
      const rect = { x: gate.x, y: gate.y, w: gate.w, h: gate.h };
      const nearestX = clamp(b.x, rect.x, rect.x + rect.w), nearestY = clamp(b.y, rect.y, rect.y + rect.h);
      if (Math.hypot(b.x - nearestX, b.y - nearestY) >= BALL_RADIUS) continue;
      if (gatePermits(gate, old, b)) {
        if (!this._gateInside?.has(gate.id)) this.events.push({ type: 'gateAllow', id: gate.id, dir: gate.dir, frame: this.frame });
        if (this._gateInside) this._gateInside.add(gate.id);
      } else {
        const normal = circleRectCollision(b, rect, 0.18);
        if (normal) this.events.push({ type: 'gateBlock', id: gate.id, dir: gate.dir, frame: this.frame, nx: normal.nx, ny: normal.ny });
      }
    }

    const time = (this.frame - 1 + (substep + 1) / SUBSTEPS) * DT;
    for (const mover of this.movers) {
      const pose = moverPose(mover, time), collision = circleRectCollision(b, pose.rect, 0.22, pose);
      if (collision) {
        this.events.push({ type: 'mover', id: mover.id, frame: this.frame, time, x: b.x, y: b.y, nx: collision.nx, ny: collision.ny });
      }
    }

    if (this.portalCooldown === 0) {
      for (const portal of this.portals) {
        if (Math.hypot(b.x - portal.x, b.y - portal.y) > PORTAL_RADIUS + BALL_RADIUS * 0.45) continue;
        const target = this.portals.find(item => item.id === portal.pair);
        if (!target) continue;
        const from = { x: b.x, y: b.y };
        b.x = target.x; b.y = target.y; this.portalCooldown = PORTAL_COOLDOWN;
        this.events.push({ type: 'portal', from: portal.id, to: target.id, cooldown: PORTAL_COOLDOWN, frame: this.frame, x: from.x, y: from.y });
        break;
      }
    }

    const tile = tileAt(this.level, b.x, b.y);
    if (b.x < 0 || b.x > WIDTH || b.y < 0 || b.y > HEIGHT || tile === '.') {
      this.fail('小球滚出地板边界', 'outOfBounds'); return;
    }
    if (tile === 'h') { this.fail('小球触碰危险齿区', 'hazard'); return; }
    speed = Math.hypot(b.vx, b.vy);
    if (Math.hypot(b.x - this.goal.x, b.y - this.goal.y) <= GOAL_RADIUS && speed <= GOAL_SPEED) {
      this.status = 'complete'; this.ball.vx = 0; this.ball.vy = 0;
      this.events.push({ type: 'complete', frame: this.frame, x: b.x, y: b.y, speed, tilts: this.tiltCount });
    }
  }
  step(rawDirection = 0) {
    if (this.status !== 'playing') return this.drainEvents();
    const direction = typeof rawDirection === 'object' ? rawDirection.direction : rawDirection;
    const code = integer(direction) && direction >= 0 && direction <= 8 ? direction : 0;
    this.frame++;
    if (this.portalCooldown > 0) this.portalCooldown--;
    if (code !== this.prevTilt) {
      if (code !== 0) { this.tiltCount++; this.events.push({ type: 'tilt', direction: code, count: this.tiltCount, frame: this.frame }); }
      this.prevTilt = code;
    }
    this.lastTilt = code;
    this._gateInside = new Set();
    for (let substep = 0; substep < SUBSTEPS && this.status === 'playing'; substep++) this.physicsSubstep(code, substep);
    if (this.status === 'playing' && this.frame >= this.level.physics.timeLimit * 60) this.fail('超过关卡时限，迷宫已锁定', 'timeout');
    return this.drainEvents();
  }
  moverStates() { return this.movers.map(mover => ({ id: mover.id, ...moverPose(mover, this.frame * DT) })); }
}

function summarizeEvents(events) {
  const counts = {};
  for (const event of events) counts[event.type] = (counts[event.type] || 0) + 1;
  return counts;
}
export function replayPath(level, path = level.ref) {
  const checked = validateLevel(level);
  if (!Array.isArray(path) || !path.length) return { ok: false, reason: '缺少参考路径', world: null, frames: 0, events: [], eventCounts: {} };
  // Validate the supplied path as strictly as an embedded path, without requiring it to equal level.ref.
  validateLevel({ ...checked, ref: path });
  const world = new MazeEngine({ ...checked, ref: undefined }), events = [];
  let frames = 0;
  outer: for (const [direction, count] of path) {
    for (let i = 0; i < count; i++) {
      events.push(...world.step(direction)); frames++;
      if (world.status === 'complete') return { ok: true, reason: '生产物理真实捕获终点', world, frames, path, events, eventCounts: summarizeEvents(events) };
      if (world.status === 'failed') break outer;
    }
  }
  return {
    ok: false, world, frames, path, events, eventCounts: summarizeEvents(events),
    reason: world.status === 'failed' ? `参考路径第 ${frames} 帧失败：${world.failureReason}` : `参考路径结束仍未抵达终点（${frames} 帧）`
  };
}

/** Quantization deliberately includes exact time, every mover pose/phase, and portal cooldown. */
export function plannerKey(world) {
  const b = world.ball;
  const movers = world.movers.map(mover => {
    const pose = moverPose(mover, world.frame * DT);
    return `${mover.id}:${Math.round(pose.x / 4)},${Math.round(pose.y / 4)},${Math.sign(pose.vx)},${Math.sign(pose.vy)}`;
  }).join(';');
  return [Math.round(b.x / 7), Math.round(b.y / 7), Math.round(b.vx / 22), Math.round(b.vy / 22), world.frame, world.portalCooldown, movers].join('|');
}

/** Static floor-distance guidance includes portal edges, but is never used as a gameplay result. */
function navigationField(level) {
  const distance = Array.from({ length: ROWS }, () => Array(COLS).fill(Infinity));
  const goal = level.items.find(item => item.type === 'goal');
  const tx = Math.floor(goal.x / TILE), ty = Math.floor(goal.y / TILE), queue = [[tx, ty]];
  distance[ty][tx] = 0;
  for (let head = 0; head < queue.length; head++) {
    const [x, y] = queue[head], nextDistance = distance[y][x] + 1;
    const neighbors = [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]];
    for (const portal of level.items.filter(item => item.type === 'portal' && Math.floor(item.x / TILE) === x && Math.floor(item.y / TILE) === y)) {
      const pair = level.items.find(item => item.type === 'portal' && item.id === portal.pair);
      if (pair) neighbors.push([Math.floor(pair.x / TILE), Math.floor(pair.y / TILE)]);
    }
    for (const [nx, ny] of neighbors) {
      if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS || gridAt(level, nx, ny) !== 'f' || distance[ny][nx] <= nextDistance) continue;
      distance[ny][nx] = nextDistance; queue.push([nx, ny]);
    }
  }
  return distance;
}

/**
 * Bounded A* over nine macro tilts. Every edge is simulated by MazeEngine; no coordinate teleporting.
 * Exhausting the budget is only "not found", never an unsolvability proof.
 */
export function findPath(level, options = {}) {
  const checked = validateLevel(level);
  const maxNodes = clamp(integer(options.maxNodes) ? options.maxNodes : 1800, 1, 12000);
  const quantum = clamp(integer(options.quantum) ? options.quantum : 8, 2, 20);
  const maxFrames = clamp(integer(options.maxFrames) ? options.maxFrames : checked.physics.timeLimit * 60, quantum, Math.min(LIMITS.refFrames, checked.physics.timeLimit * 60));
  if (checked.ref && options.useReference !== false) {
    const replay = replayPath(checked);
    if (replay.ok) return { ok: true, source: 'reference', path: checked.ref.map(run => [...run]), ref: checked.ref.map(run => [...run]), replay, frames: replay.frames, searched: 0, capped: false };
    return { ok: false, source: 'reference', path: [], replay, searched: 0, capped: false, reason: `嵌入参考路径未通过生产物理：${replay.reason}` };
  }
  const bare = { ...checked, ref: undefined };
  delete bare.ref;
  const initial = new MazeEngine(bare), goal = initial.goal, navigation = navigationField(bare);
  const heuristic = world => {
    const tx = clamp(Math.floor(world.ball.x / TILE), 0, COLS - 1), ty = clamp(Math.floor(world.ball.y / TILE), 0, ROWS - 1);
    const gridDistance = navigation[ty][tx];
    const euclidean = Math.hypot(world.ball.x - goal.x, world.ball.y - goal.y) / 80;
    return Number.isFinite(gridDistance) ? gridDistance * 0.4 + euclidean * 0.08 : euclidean;
  };
  const open = [{ snap: initial.snapshot(), parent: null, action: 0, steps: 0, frames: 0, depth: 0, priority: heuristic(initial) }];
  const seen = new Set([plannerKey(initial)]), scratch = new MazeEngine(bare), actions = options.actions || [1, 2, 3, 4, 5, 6, 7, 8, 0];
  let searched = 0, best = open[0], bestHeuristic = heuristic(initial);
  function reconstruct(node) {
    const frames = [];
    for (let current = node; current && current.parent; current = current.parent) for (let i = 0; i < current.steps; i++) frames.push(current.action);
    return compressPath(frames.reverse());
  }
  while (open.length && searched < maxNodes) {
    open.sort((a, b) => a.priority - b.priority || a.frames - b.frames || a.depth - b.depth);
    const node = open.shift(); searched++;
    const nodeHeuristic = heuristic(scratch.restore(node.snap));
    if (nodeHeuristic < bestHeuristic) { best = node; bestHeuristic = nodeHeuristic; }
    if (node.frames >= maxFrames) continue;
    for (const action of actions) {
      if (!integer(action) || action < 0 || action > 8) continue;
      scratch.restore(node.snap);
      const count = Math.min(quantum, maxFrames - node.frames);
      for (let i = 0; i < count && scratch.status === 'playing'; i++) scratch.step(action);
      if (scratch.status === 'failed') continue;
      const child = { snap: scratch.snapshot(), parent: node, action, steps: count, frames: node.frames + count, depth: node.depth + 1, priority: 0 };
      if (scratch.status === 'complete') {
        const path = reconstruct(child), replay = replayPath(bare, path);
        if (replay.ok) return { ok: true, source: 'search', path, ref: path, replay, frames: replay.frames, searched, capped: false };
      }
      const key = plannerKey(scratch);
      if (seen.has(key)) continue;
      seen.add(key);
      child.priority = child.depth * 0.16 + heuristic(scratch) * 1.5 + (action === 0 ? 0.2 : 0);
      open.push(child);
    }
    if (open.length > maxNodes * 3) { open.sort((a, b) => a.priority - b.priority); open.length = Math.floor(maxNodes * 1.5); }
  }
  return {
    ok: false, source: 'search', path: [], searched, capped: true, world: scratch.restore(best.snap), bestDistance: bestHeuristic * 80,
    reason: `已检查 ${searched} 个量化状态，未在 ${maxFrames} 帧与 ${maxNodes} 节点预算内找到路线；达到有界搜索上限不代表关卡不可解。`
  };
}
export const samplePath = findPath;
