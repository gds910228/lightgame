// Leapforge Workshop — deterministic, renderer-independent platform physics.
// This module deliberately has no DOM dependency so references can be regenerated in Node.
export const COLS = 40;
export const ROWS = 22;
export const TILE = 24;
export const WIDTH = COLS * TILE;
export const HEIGHT = ROWS * TILE;
export const DT = 1 / 60;
export const STORAGE_PREFIX = 'lfw';
export const TILE_TYPES = Object.freeze(['.', '#', '/', '\\', '=', 'C']);
export const ENTITY_TYPES = Object.freeze(['spawn', 'goal', 'spike', 'coin', 'enemy', 'spring', 'portalA', 'portalB']);
export const DEFAULT_PHYSICS = Object.freeze({ gravity: 1500, jump: 470, speed: 185 });
export const MAX_REF_FRAMES = 7200;

const LEVEL_KEYS = new Set(['v', 'id', 'name', 'hint', 'tiles', 'entities', 'physics', 'ref']);
const PHYS_KEYS = new Set(['gravity', 'jump', 'speed']);
const ENTITY_KEYS = {
  spawn: new Set(['type', 'x', 'y']), goal: new Set(['type', 'x', 'y']),
  spike: new Set(['type', 'x', 'y']), coin: new Set(['type', 'x', 'y']),
  portalA: new Set(['type', 'x', 'y']), portalB: new Set(['type', 'x', 'y']),
  enemy: new Set(['type', 'x', 'y', 'dir', 'range']),
  spring: new Set(['type', 'x', 'y', 'power'])
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const approach = (v, target, amount) => v < target ? Math.min(target, v + amount) : Math.max(target, v - amount);
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const isObject = v => !!v && typeof v === 'object' && !Array.isArray(v) && Object.getPrototypeOf(v) === Object.prototype;
const finiteInt = v => Number.isInteger(v) && Number.isFinite(v) && !Object.is(v, -0);

export function cloneLevel(level) {
  return JSON.parse(JSON.stringify(level));
}

export function createEmptyLevel(name = '未命名蓝图') {
  const tiles = Array.from({ length: ROWS }, (_, y) => y >= 20 ? '#'.repeat(COLS) : '.'.repeat(COLS));
  return {
    v: 1, id: 'custom', name, hint: '抵达右侧的琥珀色终点门',
    tiles,
    entities: [
      { type: 'spawn', x: 2, y: 19 },
      { type: 'goal', x: 36, y: 19 },
      { type: 'coin', x: 7, y: 19 }
    ],
    physics: { ...DEFAULT_PHYSICS }
  };
}

function schemaError(message) {
  const err = new Error(`关卡数据错误：${message}`);
  err.code = 'LEVEL_SCHEMA';
  return err;
}

/** Strict, bounded schema validation. The returned clone retains every supported field. */
export function validateLevel(input, { allowRef = true } = {}) {
  if (!isObject(input)) throw schemaError('根节点必须是对象');
  for (const key of Object.keys(input)) if (!LEVEL_KEYS.has(key)) throw schemaError(`不支持字段 ${key}`);
  if (input.v !== 1) throw schemaError('v 必须为 1');
  if (input.id !== undefined && (typeof input.id !== 'string' || !/^[A-Za-z0-9_-]{1,40}$/.test(input.id))) {
    throw schemaError('id 需为 1–40 位字母、数字、下划线或连字符');
  }
  if (typeof input.name !== 'string' || input.name.length < 1 || input.name.length > 24 || /[\u0000-\u001f]/.test(input.name)) {
    throw schemaError('name 需为 1–24 个可见字符');
  }
  if (input.hint !== undefined && (typeof input.hint !== 'string' || input.hint.length > 80 || /[\u0000-\u001f]/.test(input.hint))) {
    throw schemaError('hint 最长 80 个字符且不能包含控制符');
  }
  if (!Array.isArray(input.tiles) || input.tiles.length !== ROWS) throw schemaError(`tiles 必须恰好 ${ROWS} 行`);
  for (let y = 0; y < ROWS; y++) {
    const row = input.tiles[y];
    if (typeof row !== 'string' || row.length !== COLS) throw schemaError(`tiles 第 ${y + 1} 行必须恰好 ${COLS} 格`);
    for (const ch of row) if (!TILE_TYPES.includes(ch)) throw schemaError(`tiles 含未知图块 ${JSON.stringify(ch)}`);
  }
  if (!Array.isArray(input.entities) || input.entities.length < 2 || input.entities.length > 140) {
    throw schemaError('entities 数量须为 2–140');
  }
  const counts = Object.fromEntries(ENTITY_TYPES.map(t => [t, 0]));
  const occupied = new Set();
  for (let i = 0; i < input.entities.length; i++) {
    const e = input.entities[i];
    if (!isObject(e) || !ENTITY_TYPES.includes(e.type)) throw schemaError(`实体 ${i + 1} 类型无效`);
    for (const key of Object.keys(e)) if (!ENTITY_KEYS[e.type].has(key)) throw schemaError(`${e.type} 不支持字段 ${key}`);
    if (!finiteInt(e.x) || e.x < 0 || e.x >= COLS || !finiteInt(e.y) || e.y < 0 || e.y >= ROWS) {
      throw schemaError(`${e.type} 坐标越界或不是整数`);
    }
    const key = `${e.type}:${e.x}:${e.y}`;
    if (occupied.has(key)) throw schemaError(`同一格存在重复 ${e.type}`);
    occupied.add(key);
    counts[e.type]++;
    if (e.type === 'enemy') {
      if (![-1, 1].includes(e.dir)) throw schemaError('enemy.dir 只能为 -1 或 1');
      if (!finiteInt(e.range) || e.range < 1 || e.range > 8) throw schemaError('enemy.range 须为 1–8 的整数');
    }
    if (e.type === 'spring' && (!finiteInt(e.power) || e.power < 360 || e.power > 850)) {
      throw schemaError('spring.power 须为 360–850 的整数');
    }
  }
  if (counts.spawn !== 1 || counts.goal !== 1) throw schemaError('必须且只能有一个出生点和一个终点');
  if (counts.portalA > 1 || counts.portalB > 1 || counts.portalA !== counts.portalB) {
    throw schemaError('传送门 A/B 必须成对且各最多一个');
  }
  if (counts.coin > 80 || counts.enemy > 24 || counts.spike > 80 || counts.spring > 16) throw schemaError('某类实体数量超过上限');
  if (!isObject(input.physics)) throw schemaError('physics 必须为对象');
  for (const key of Object.keys(input.physics)) if (!PHYS_KEYS.has(key)) throw schemaError(`physics 不支持字段 ${key}`);
  const p = input.physics;
  if (!finiteInt(p.gravity) || p.gravity < 700 || p.gravity > 2200) throw schemaError('gravity 须为 700–2200 的整数');
  if (!finiteInt(p.jump) || p.jump < 280 || p.jump > 650) throw schemaError('jump 须为 280–650 的整数');
  if (!finiteInt(p.speed) || p.speed < 90 || p.speed > 300) throw schemaError('speed 须为 90–300 的整数');
  if (input.ref !== undefined) {
    if (!allowRef) throw schemaError('此处不允许携带 ref');
    if (!Array.isArray(input.ref) || input.ref.length < 1 || input.ref.length > 512) throw schemaError('ref 须含 1–512 段输入');
    let frames = 0;
    for (const run of input.ref) {
      if (!Array.isArray(run) || run.length !== 2 || !finiteInt(run[0]) || run[0] < 0 || run[0] > 15 || !finiteInt(run[1]) || run[1] < 1 || run[1] > 120) {
        throw schemaError('ref 每段必须是 [0–15 的按键位掩码, 1–120 的帧数]');
      }
      frames += run[1];
    }
    if (frames > MAX_REF_FRAMES) throw schemaError(`ref 总帧数不能超过 ${MAX_REF_FRAMES}`);
  }
  return cloneLevel(input);
}

export function tileAt(level, tx, ty) {
  if (tx < 0 || tx >= COLS || ty < 0 || ty >= ROWS) return '#';
  return level.tiles[ty][tx];
}
export const isSolidTile = ch => ch === '#' || ch === 'C';

function tilesIn(level, x, y, w, h) {
  const out = [];
  const x0 = clamp(Math.floor(x / TILE), 0, COLS - 1);
  const x1 = clamp(Math.floor((x + w - 0.0001) / TILE), 0, COLS - 1);
  const y0 = clamp(Math.floor(y / TILE), 0, ROWS - 1);
  const y1 = clamp(Math.floor((y + h - 0.0001) / TILE), 0, ROWS - 1);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) out.push({ tx, ty, ch: tileAt(level, tx, ty) });
  return out;
}

function entityRect(e) {
  const x = e.x * TILE, y = e.y * TILE;
  switch (e.type) {
    case 'goal': return { x: x + 3, y: y + TILE - 44, w: 18, h: 44 };
    case 'coin': return { x: x + 6, y: y + 6, w: 12, h: 12 };
    case 'spike': return { x: x + 2, y: y + TILE - 10, w: 20, h: 10 };
    case 'spring': return { x: x + 1, y: y + TILE - 8, w: 22, h: 8 };
    case 'portalA': case 'portalB': return { x: x + 3, y: y + TILE - 38, w: 18, h: 38 };
    default: return { x, y, w: TILE, h: TILE };
  }
}

/**
 * Entities a player can never interact with: the entity's collision box overlaps a tile that is not empty space
 * (a coin inside a brick, a door whose top half is walled in, a spike set into a one-way platform), or two entities
 * sit in the same cell. Pure; the editor, the page self-test and the authoring audit all use this one definition.
 * Returns [{ index, entity, reason: 'tile'|'shared', x?, y?, tile?, with? }] in entity order.
 */
export function findBuriedEntities(level) {
  const out = [], seen = new Map();
  level.entities.forEach((e, index) => {
    const rect = e.type === 'spawn' ? { x: e.x * TILE, y: e.y * TILE, w: TILE, h: TILE } : entityRect(e);
    for (const t of tilesIn(level, rect.x, rect.y, rect.w, rect.h)) {
      if (t.ch !== '.') { out.push({ index, entity: e, reason: 'tile', x: t.tx, y: t.ty, tile: t.ch }); break; }
    }
    const key = `${e.x},${e.y}`;
    if (seen.has(key)) out.push({ index, entity: e, reason: 'shared', with: seen.get(key) });
    else seen.set(key, index);
  });
  return out;
}

export function inputMask(input) {
  return (input.left ? 1 : 0) | (input.right ? 2 : 0) | (input.jump ? 4 : 0) | (input.down ? 8 : 0);
}
export function maskInput(mask) {
  return { left: !!(mask & 1), right: !!(mask & 2), jump: !!(mask & 4), down: !!(mask & 8) };
}
export function expandReference(ref) {
  const out = [];
  for (const [mask, count] of ref || []) for (let i = 0; i < count; i++) out.push(mask);
  return out;
}
export function compressReference(frames) {
  const out = [];
  for (const mask of frames) {
    const last = out[out.length - 1];
    if (last && last[0] === mask && last[1] < 120) last[1]++;
    else out.push([mask, 1]);
  }
  return out;
}

export class PlatformWorld {
  constructor(level) {
    this.level = validateLevel(level);
    const spawn = this.level.entities.find(e => e.type === 'spawn');
    this.player = {
      x: spawn.x * TILE + 4, y: (spawn.y + 1) * TILE - 22,
      w: 16, h: 22, vx: 0, vy: 0, grounded: false, facing: 1
    };
    this.enemies = this.level.entities.filter(e => e.type === 'enemy').map((e, i) => ({
      id: i, x: e.x * TILE + 2, y: (e.y + 1) * TILE - 18, w: 20, h: 18,
      originX: e.x * TILE + 2, dir: e.dir, range: e.range, alive: true
    }));
    this.coins = this.level.entities.filter(e => e.type === 'coin').map((e, i) => ({ id: i, ...entityRect(e), alive: true }));
    this.spikes = this.level.entities.filter(e => e.type === 'spike').map(entityRect);
    this.springs = this.level.entities.filter(e => e.type === 'spring').map(e => ({ ...entityRect(e), power: e.power }));
    const a = this.level.entities.find(e => e.type === 'portalA');
    const b = this.level.entities.find(e => e.type === 'portalB');
    this.portals = a && b ? [{ ...entityRect(a), target: entityRect(b) }, { ...entityRect(b), target: entityRect(a) }] : [];
    this.goal = entityRect(this.level.entities.find(e => e.type === 'goal'));
    this.status = 'playing';
    this.deathReason = '';
    this.frame = 0;
    this.score = 0;
    this.coinCount = 0;
    this.stomps = 0;
    this.jumpBuffer = 0;
    this.coyote = 0;
    this.portalCooldown = 0;
    this.prevInput = { left: false, right: false, jump: false, down: false };
    this.events = [];
  }

  snapshot() {
    return {
      player: { ...this.player }, enemies: this.enemies.map(e => ({ ...e })), coins: this.coins.map(c => ({ ...c })),
      status: this.status, deathReason: this.deathReason, frame: this.frame, score: this.score,
      coinCount: this.coinCount, stomps: this.stomps, jumpBuffer: this.jumpBuffer, coyote: this.coyote,
      portalCooldown: this.portalCooldown, prevInput: { ...this.prevInput }
    };
  }

  restore(s) {
    this.player = { ...s.player };
    this.enemies = s.enemies.map(e => ({ ...e }));
    this.coins = s.coins.map(c => ({ ...c }));
    this.status = s.status; this.deathReason = s.deathReason; this.frame = s.frame;
    this.score = s.score; this.coinCount = s.coinCount; this.stomps = s.stomps;
    this.jumpBuffer = s.jumpBuffer; this.coyote = s.coyote; this.portalCooldown = s.portalCooldown;
    this.prevInput = { ...s.prevInput }; this.events = [];
    return this;
  }

  fail(reason) {
    if (this.status !== 'playing') return;
    this.status = 'dead'; this.deathReason = reason;
    this.events.push({ type: 'fail', reason });
  }

  updateEnemies() {
    for (const e of this.enemies) {
      if (!e.alive) continue;
      const speed = 44;
      let nx = e.x + e.dir * speed * DT;
      const minX = e.originX - e.range * TILE;
      const maxX = e.originX + e.range * TILE;
      if (nx < minX || nx > maxX) {
        e.dir *= -1; nx = clamp(nx, minX, maxX);
      }
      const sideX = e.dir > 0 ? nx + e.w : nx;
      const tx = Math.floor(sideX / TILE);
      const midTy = Math.floor((e.y + e.h * 0.5) / TILE);
      const footTx = Math.floor((sideX + e.dir * 3) / TILE);
      const footTy = Math.floor((e.y + e.h + 3) / TILE);
      if (isSolidTile(tileAt(this.level, tx, midTy)) || (!isSolidTile(tileAt(this.level, footTx, footTy)) && tileAt(this.level, footTx, footTy) !== '=' && !['/', '\\'].includes(tileAt(this.level, footTx, footTy)))) {
        e.dir *= -1;
      } else e.x = nx;
    }
  }

  movePlayer(input) {
    const p = this.player, level = this.level;
    const oldX = p.x;
    let oldY = p.y, oldBottom = oldY + p.h;
    const wasGrounded = p.grounded;
    p.x += p.vx * DT;
    if (p.x < 0) { p.x = 0; p.vx = 0; }
    if (p.x + p.w > WIDTH) { p.x = WIDTH - p.w; p.vx = 0; }
    if (p.vx > 0) {
      let limit = p.x, stepTop = Infinity;
      for (const t of tilesIn(level, p.x, p.y + 1, p.w, p.h - 2)) {
        if (!isSolidTile(t.ch) || oldX + p.w > t.tx * TILE + 1) continue;
        const top = t.ty * TILE;
        // A slope contact probe is at the centre, so the leading edge meets the adjacent
        // plateau a few pixels early. Permit only this small grounded slope step-up.
        if (wasGrounded && top < oldBottom && top >= oldBottom - 12) { stepTop = Math.min(stepTop, top); continue; }
        limit = Math.min(limit, t.tx * TILE - p.w);
      }
      if (limit === p.x && stepTop < Infinity) { p.y = stepTop - p.h; oldY = p.y; oldBottom = stepTop; }
      if (limit !== p.x) { p.x = limit; p.vx = 0; }
    } else if (p.vx < 0) {
      let limit = p.x, stepTop = Infinity;
      for (const t of tilesIn(level, p.x, p.y + 1, p.w, p.h - 2)) {
        if (!isSolidTile(t.ch) || oldX < (t.tx + 1) * TILE - 1) continue;
        const top = t.ty * TILE;
        if (wasGrounded && top < oldBottom && top >= oldBottom - 12) { stepTop = Math.min(stepTop, top); continue; }
        limit = Math.max(limit, (t.tx + 1) * TILE);
      }
      if (limit === p.x && stepTop < Infinity) { p.y = stepTop - p.h; oldY = p.y; oldBottom = stepTop; }
      if (limit !== p.x) { p.x = limit; p.vx = 0; }
    }

    p.vy = Math.min(900, p.vy + level.physics.gravity * DT);
    p.y += p.vy * DT;
    p.grounded = false;
    if (p.vy >= 0) {
      let floor = Infinity;
      for (const t of tilesIn(level, p.x, oldY, p.w, p.y - oldY + p.h)) {
        const top = t.ty * TILE;
        if (isSolidTile(t.ch) && oldBottom <= top + 1 && p.y + p.h >= top) floor = Math.min(floor, top);
        if (t.ch === '=' && !input.down && oldBottom <= top + 2 && p.y + p.h >= top) floor = Math.min(floor, top);
      }
      if (floor < Infinity) {
        p.y = floor - p.h; p.vy = 0; p.grounded = true;
      }
      // Slopes use the player's centre as the contact probe. '/' rises to the right, '\\' falls.
      const centerX = p.x + p.w * 0.5;
      const tx = Math.floor(centerX / TILE);
      const y0 = Math.floor((Math.min(oldBottom, p.y + p.h) - TILE) / TILE);
      const y1 = Math.floor((p.y + p.h + 2) / TILE);
      for (let ty = Math.max(0, y0); ty <= Math.min(ROWS - 1, y1); ty++) {
        const ch = tileAt(level, tx, ty);
        if (ch !== '/' && ch !== '\\') continue;
        const local = clamp(centerX - tx * TILE, 0, TILE);
        const surface = ch === '/' ? (ty + 1) * TILE - local : ty * TILE + local;
        const bottom = p.y + p.h;
        const canAttach = oldBottom <= surface + 9 || (wasGrounded && oldBottom <= surface + TILE + 2);
        if (p.vy >= 0 && bottom >= surface && bottom <= (ty + 1) * TILE + 10 && canAttach) {
          p.y = surface - p.h; p.vy = 0; p.grounded = true;
        }
      }
    } else {
      let ceiling = -Infinity;
      for (const t of tilesIn(level, p.x, p.y, p.w, oldY - p.y + 1)) {
        const bottom = (t.ty + 1) * TILE;
        if (isSolidTile(t.ch) && oldY >= bottom - 1 && p.y <= bottom) ceiling = Math.max(ceiling, bottom);
      }
      if (ceiling > -Infinity) { p.y = ceiling; p.vy = 0; }
    }
  }

  step(rawInput = {}) {
    this.events = [];
    if (this.status !== 'playing') return this.events;
    const input = {
      left: !!rawInput.left, right: !!rawInput.right,
      jump: !!rawInput.jump, down: !!rawInput.down
    };
    this.frame++;
    if (this.portalCooldown > 0) this.portalCooldown--;
    this.updateEnemies();
    const p = this.player;
    if (input.jump && !this.prevInput.jump) this.jumpBuffer = 7;
    else this.jumpBuffer = Math.max(0, this.jumpBuffer - 1);
    this.coyote = p.grounded ? 6 : Math.max(0, this.coyote - 1);
    const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (dir) {
      p.facing = dir;
      p.vx = approach(p.vx, dir * this.level.physics.speed, (p.grounded ? 2300 : 1450) * DT);
    } else p.vx = approach(p.vx, 0, (p.grounded ? 2800 : 420) * DT);
    if (this.jumpBuffer > 0 && this.coyote > 0) {
      p.vy = -this.level.physics.jump; p.grounded = false;
      this.jumpBuffer = 0; this.coyote = 0;
      this.events.push({ type: 'jump' });
    }
    const oldBottom = p.y + p.h;
    this.movePlayer(input);

    for (const spring of this.springs) {
      if (overlap(p, spring) && p.vy >= 0 && oldBottom <= spring.y + 10) {
        p.y = spring.y - p.h; p.vy = -spring.power; p.grounded = false;
        this.jumpBuffer = 0; this.coyote = 0;
        this.events.push({ type: 'spring', power: spring.power });
        break;
      }
    }
    if (this.portalCooldown === 0) {
      for (const portal of this.portals) {
        if (overlap(p, portal)) {
          const target = portal.target;
          p.x = clamp(target.x + target.w * 0.5 - p.w * 0.5, 0, WIDTH - p.w);
          p.y = target.y + target.h - p.h;
          this.portalCooldown = 32;
          this.events.push({ type: 'portal' });
          break;
        }
      }
    }
    for (const coin of this.coins) {
      if (coin.alive && overlap(p, coin)) {
        coin.alive = false; this.coinCount++; this.score += 100;
        this.events.push({ type: 'coin', score: this.score });
      }
    }
    for (const spike of this.spikes) if (overlap(p, spike)) { this.fail('撞上尖刺'); break; }
    if (this.status === 'playing') {
      for (const enemy of this.enemies) {
        if (!enemy.alive || !overlap(p, enemy)) continue;
        if (p.vy >= 0 && oldBottom <= enemy.y + 8) {
          enemy.alive = false; p.y = enemy.y - p.h; p.vy = -this.level.physics.jump * 0.58;
          p.grounded = false; this.stomps++; this.score += 200;
          this.events.push({ type: 'stomp', score: this.score });
        } else this.fail('被巡逻机碰到');
        break;
      }
    }
    if (p.y > HEIGHT + 64) this.fail('跌出蓝图边界');
    if (this.status === 'playing' && overlap(p, this.goal)) {
      this.status = 'complete';
      this.score += Math.max(500, 1500 - Math.floor(this.frame / 6));
      this.events.push({ type: 'complete', score: this.score });
    }
    this.prevInput = input;
    return this.events;
  }
}

export function replayReference(level, ref = level.ref) {
  const checked = validateLevel(level);
  if (!Array.isArray(ref)) return { ok: false, reason: '缺少参考输入', frames: 0, world: null };
  const world = new PlatformWorld(checked);
  let frames = 0;
  outer: for (const [mask, count] of ref) {
    const input = maskInput(mask);
    for (let i = 0; i < count; i++) {
      world.step(input); frames++;
      if (world.status === 'complete') return { ok: true, frames, world, reason: '' };
      if (world.status === 'dead') break outer;
    }
  }
  return {
    ok: false, frames, world,
    reason: world.status === 'dead' ? `参考输入在第 ${frames} 帧失败：${world.deathReason}` : `参考输入结束仍未抵达终点（${frames} 帧）`
  };
}

function searchKey(w) {
  const p = w.player;
  let enemyBits = 0, coinBits = 0;
  for (const e of w.enemies) if (e.alive) enemyBits |= (1 << (e.id % 24));
  for (const c of w.coins) if (c.alive && c.id < 30) coinBits |= (1 << c.id);
  const enemies = w.enemies.map(e => `${Math.round(e.x / 12)},${e.dir},${e.alive ? 1 : 0}`).join(';');
  return `${Math.round(p.x / 5)},${Math.round(p.y / 5)},${Math.round(p.vx / 45)},${Math.round(p.vy / 55)},${p.grounded ? 1 : 0},${w.jumpBuffer > 0 ? 1 : 0},${Math.floor(w.portalCooldown / 8)},${enemyBits},${coinBits},${enemies}`;
}

/**
 * Bounded coarse action search. It is intentionally a finder, not an unsolvability proof.
 * Six-frame action quanta keep branching manageable; every candidate is simulated by PlatformWorld.
 */
export function findReachability(level, options = {}) {
  const checked = validateLevel(level);
  if (checked.ref && options.useRef !== false) {
    const replay = replayReference(checked);
    if (replay.ok) return { ...replay, ref: checked.ref, searched: 0, capped: false };
  }
  const maxNodes = clamp(options.maxNodes || 2200, 50, 6000);
  const maxFrames = clamp(options.maxFrames || 2400, 120, MAX_REF_FRAMES);
  const quantum = clamp(options.quantum || 6, 2, 12);
  const actions = options.actions || [2, 6, 2, 0, 1, 5, 4, 10, 9, 8];
  const initial = new PlatformWorld(checked);
  const goal = initial.goal;
  const heuristic = w => {
    const p = w.player;
    const gx = goal.x + goal.w / 2, gy = goal.y + goal.h / 2;
    return Math.hypot(p.x + p.w / 2 - gx, p.y + p.h / 2 - gy) / Math.max(90, checked.physics.speed) / DT / quantum;
  };
  const open = [{ snap: initial.snapshot(), parent: null, action: 0, depth: 0, frames: 0, priority: heuristic(initial) }];
  const seen = new Set([searchKey(initial)]);
  const scratch = new PlatformWorld(checked);
  let searched = 0, best = open[0];
  while (open.length && searched < maxNodes) {
    open.sort((a, b) => a.priority - b.priority || a.frames - b.frames);
    const node = open.shift();
    searched++;
    if (heuristic(scratch.restore(node.snap)) < heuristic(scratch.restore(best.snap))) best = node;
    if (node.frames >= maxFrames) continue;
    for (const mask of actions) {
      scratch.restore(node.snap);
      const count = Math.min(quantum, maxFrames - node.frames);
      const input = maskInput(mask);
      for (let i = 0; i < count && scratch.status === 'playing'; i++) scratch.step(input);
      if (scratch.status === 'dead') continue;
      const child = {
        snap: scratch.snapshot(), parent: node, action: mask, depth: node.depth + 1,
        frames: node.frames + count, steps: count, priority: 0
      };
      if (scratch.status === 'complete') {
        const path = [];
        for (let cur = child; cur && cur.parent; cur = cur.parent) for (let i = 0; i < cur.steps; i++) path.push(cur.action);
        path.reverse();
        const ref = compressReference(path);
        const replay = replayReference(checked, ref);
        if (replay.ok) return { ...replay, ref, searched, capped: false };
      }
      const key = searchKey(scratch);
      if (seen.has(key)) continue;
      seen.add(key);
      child.priority = child.depth * 0.34 + heuristic(scratch) * 1.45 + (mask === 0 ? 1.5 : 0);
      open.push(child);
    }
    if (open.length > maxNodes * 3) {
      open.sort((a, b) => a.priority - b.priority);
      open.length = Math.floor(maxNodes * 1.5);
    }
  }
  return {
    ok: false, searched, capped: searched >= maxNodes, world: scratch.restore(best.snap),
    reason: `已检查 ${searched} 个状态，未在 ${maxFrames} 帧上限内找到路线；这不代表关卡不可通`
  };
}
