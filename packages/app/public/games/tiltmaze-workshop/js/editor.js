// Canvas editor: terrain painting, paired portals, directional gates, mover endpoints and transactional history.
import {
  COLS, ROWS, TILE, WIDTH, HEIGHT, GRID_CODES, ITEM_TYPES, LIMITS, DEFAULT_PHYSICS,
  cloneLevel, validateLevel, findPath
} from './physics.js';
const TOOLS = new Set(['select', 'erase', ...GRID_CODES, ...ITEM_TYPES]);
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const snap = value => Math.round(value / 8) * 8;
const numeric = (value, fallback) => Number.isFinite(Number(value)) ? Number(value) : fallback;

export class BlueprintEditor {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas; this.callbacks = callbacks; this.level = null; this.tool = 'select'; this.selected = -1;
    this.hover = null; this.active = false; this.undoStack = []; this.redoStack = []; this.stroke = null; this.drag = null;
    this.pointerBound = true; this.bindPointer();
  }
  bindPointer() {
    this.canvas.addEventListener('pointerdown', event => this.onPointerDown(event));
    this.canvas.addEventListener('pointermove', event => this.onPointerMove(event));
    this.canvas.addEventListener('pointerup', event => this.onPointerUp(event));
    this.canvas.addEventListener('pointercancel', event => this.onPointerUp(event));
    window.addEventListener('pointerup', event => this.onPointerUp(event));
    window.addEventListener('pointercancel', event => this.onPointerUp(event));
    window.addEventListener('blur', () => this.cancelPointer());
    this.canvas.addEventListener('pointerleave', () => { if (!this.stroke && !this.drag) this.hover = null; });
    this.canvas.addEventListener('contextmenu', event => { if (this.active) event.preventDefault(); });
  }
  setActive(active) { this.active = !!active; if (!active) { this.stroke = null; this.drag = null; this.hover = null; } }
  setTool(tool) {
    if (!TOOLS.has(tool)) return false;
    this.tool = tool; if (tool !== 'select') this.selected = -1; this.callbacks.onSelect?.(this.selectedItem()); return true;
  }
  load(level) {
    const next = cloneLevel(level); delete next.ref;
    this.level = validateLevel(next, { allowRef: false }); this.undoStack = []; this.redoStack = [];
    this.selected = -1; this.stroke = null; this.drag = null; this.changed('载入蓝图'); return this.level;
  }
  snapshot() { return cloneLevel(this.level); }
  selectedItem() { return this.level?.items[this.selected] || null; }
  changed(label = '') { this.callbacks.onChange?.(this.level, label); }
  touch(label) { delete this.level.ref; this.changed(label); }
  pushUndo() {
    if (!this.level) return;
    this.undoStack.push(this.snapshot()); if (this.undoStack.length > 60) this.undoStack.shift(); this.redoStack = [];
  }
  undo() {
    if (!this.undoStack.length || !this.level) return false;
    this.redoStack.push(this.snapshot()); this.level = this.undoStack.pop(); this.selected = -1; this.changed('撤销'); return true;
  }
  redo() {
    if (!this.redoStack.length || !this.level) return false;
    this.undoStack.push(this.snapshot()); this.level = this.redoStack.pop(); this.selected = -1; this.changed('重做'); return true;
  }
  setTile(x, y, code, record = true) {
    if (!this.level || !GRID_CODES.includes(code) || x < 0 || x >= COLS || y < 0 || y >= ROWS) return false;
    if (this.level.grid[y][x] === code) return false;
    if (record) this.pushUndo();
    const source = this.level.grid[y]; this.level.grid[y] = source.slice(0, x) + code + source.slice(x + 1);
    this.touch('绘制地形'); return true;
  }
  itemAt(x, y) {
    if (!this.level) return -1;
    for (let index = this.level.items.length - 1; index >= 0; index--) {
      const item = this.level.items[index];
      if (item.type === 'mover') {
        if (Math.hypot(x - item.bx, y - item.by) <= 15) return index;
        if (x >= item.ax - item.w / 2 - 5 && x <= item.ax + item.w / 2 + 5 && y >= item.ay - item.h / 2 - 5 && y <= item.ay + item.h / 2 + 5) return index;
      } else if (item.type === 'gate') {
        if (x >= item.x - 4 && x <= item.x + item.w + 4 && y >= item.y - 4 && y <= item.y + item.h + 4) return index;
      } else if (Math.hypot(x - item.x, y - item.y) <= (item.type === 'portal' ? 25 : 22)) return index;
    }
    return -1;
  }
  nextId(type) {
    const prefix = { portal: 'p', gate: 'g', mover: 'm' }[type] || 'i'; let index = 1;
    while (this.level.items.some(item => item.id === `${prefix}${index}`)) index++;
    return `${prefix}${index}`;
  }
  defaultItem(type, x, y, extra = {}) {
    if (type === 'start' || type === 'goal') return { type, x: clamp(snap(x), 8, WIDTH - 8), y: clamp(snap(y), 8, HEIGHT - 8) };
    if (type === 'portal') return { type, id: extra.id || this.nextId(type), pair: extra.pair || '', x: clamp(snap(x), 17, WIDTH - 17), y: clamp(snap(y), 17, HEIGHT - 17) };
    if (type === 'gate') {
      const w = clamp(Math.round(numeric(extra.w, 12)), 8, 192), h = clamp(Math.round(numeric(extra.h, 64)), 8, 192);
      return { type, id: extra.id || this.nextId(type), x: clamp(snap(x - w / 2), 0, WIDTH - w), y: clamp(snap(y - h / 2), 0, HEIGHT - h), w, h, dir: clamp(Math.round(numeric(extra.dir, 0)), 0, 3) };
    }
    const w = clamp(Math.round(numeric(extra.w, 32)), 16, 160), h = clamp(Math.round(numeric(extra.h, 64)), 16, 160);
    const ax = clamp(snap(x), w / 2, WIDTH - w / 2), ay = clamp(snap(y), h / 2, HEIGHT - h / 2);
    const bx = clamp(snap(numeric(extra.bx, ax + 128)), w / 2, WIDTH - w / 2), by = clamp(snap(numeric(extra.by, ay)), h / 2, HEIGHT - h / 2);
    return { type, id: extra.id || this.nextId(type), ax, ay, bx: Math.abs(bx - ax) + Math.abs(by - ay) >= 32 ? bx : clamp(ax + 64, w / 2, WIDTH - w / 2), by, w, h, speed: clamp(numeric(extra.speed, 80), 20, 180), phase: clamp(numeric(extra.phase, 0), 0, 0.999) };
  }
  placeItem(type, x, y, extra = {}, record = true) {
    if (!this.level || !ITEM_TYPES.includes(type)) return false;
    const unique = type === 'start' || type === 'goal', existing = unique ? this.level.items.findIndex(item => item.type === type) : -1;
    if (existing < 0 && this.level.items.length >= LIMITS.items) return false;
    const count = kind => this.level.items.filter(item => item.type === kind).length;
    if (existing < 0 && ((type === 'portal' && count('portal') >= LIMITS.portals) || (type === 'gate' && count('gate') >= LIMITS.gates) || (type === 'mover' && count('mover') >= LIMITS.movers))) return false;
    const item = this.defaultItem(type, x, y, extra);
    if (existing >= 0 && JSON.stringify(this.level.items[existing]) === JSON.stringify(item)) return false;
    if (record) this.pushUndo();
    if (type === 'portal' && !item.pair) {
      const unpaired = this.level.items.find(candidate => candidate.type === 'portal' && !candidate.pair);
      if (unpaired) { item.pair = unpaired.id; unpaired.pair = item.id; }
    }
    if (existing >= 0) { this.level.items[existing] = item; this.selected = existing; }
    else { this.level.items.push(item); this.selected = this.level.items.length - 1; }
    this.touch('放置构件'); this.callbacks.onSelect?.(this.selectedItem()); return true;
  }
  deleteAt(x, y, record = true) {
    const index = this.itemAt(x, y);
    if (index >= 0) {
      if (record) this.pushUndo();
      const [removed] = this.level.items.splice(index, 1);
      if (removed.type === 'portal') {
        const target = this.level.items.find(item => item.type === 'portal' && item.id === removed.pair);
        if (target) target.pair = '';
      }
      this.selected = -1; this.touch('删除构件'); return true;
    }
    const tile = this.pointTile({ x, y }); return this.setTile(tile.x, tile.y, '.', record);
  }
  moveItem(index, x, y, record = true) {
    const item = this.level?.items[index]; if (!item) return false;
    let next;
    if (item.type === 'gate') next = { x: clamp(snap(x), 0, WIDTH - item.w), y: clamp(snap(y), 0, HEIGHT - item.h) };
    else if (item.type === 'mover') {
      const ax = clamp(snap(x), item.w / 2, WIDTH - item.w / 2), ay = clamp(snap(y), item.h / 2, HEIGHT - item.h / 2);
      const dx = ax - item.ax, dy = ay - item.ay;
      next = { ax, ay, bx: clamp(item.bx + dx, item.w / 2, WIDTH - item.w / 2), by: clamp(item.by + dy, item.h / 2, HEIGHT - item.h / 2) };
    } else {
      const radius = item.type === 'portal' ? 17 : 8;
      next = { x: clamp(snap(x), radius, WIDTH - radius), y: clamp(snap(y), radius, HEIGHT - radius) };
    }
    if (Object.entries(next).every(([key, value]) => item[key] === value)) return false;
    if (record) this.pushUndo(); Object.assign(item, next); this.selected = index; this.touch('拖动构件'); return true;
  }
  moveMoverEndpoint(index, x, y, record = true) {
    const item = this.level?.items[index]; if (!item || item.type !== 'mover') return false;
    const bx = clamp(snap(x), item.w / 2, WIDTH - item.w / 2), by = clamp(snap(y), item.h / 2, HEIGHT - item.h / 2);
    if (bx === item.bx && by === item.by) return false;
    if (record) this.pushUndo(); item.bx = bx; item.by = by; this.selected = index; this.touch('调整平台路径'); return true;
  }
  updateSelected(props) {
    const item = this.selectedItem(); if (!item) return false;
    const next = { ...item };
    if (item.type === 'gate') {
      if (props.w !== undefined) next.w = clamp(Math.round(numeric(props.w, item.w)), 8, 192);
      if (props.h !== undefined) next.h = clamp(Math.round(numeric(props.h, item.h)), 8, 192);
      if (props.dir !== undefined) next.dir = clamp(Math.round(numeric(props.dir, item.dir)), 0, 3);
      next.x = clamp(next.x, 0, WIDTH - next.w); next.y = clamp(next.y, 0, HEIGHT - next.h);
    } else if (item.type === 'mover') {
      for (const key of ['w', 'h']) if (props[key] !== undefined) next[key] = clamp(Math.round(numeric(props[key], item[key])), 16, 160);
      for (const key of ['ax', 'ay', 'bx', 'by']) if (props[key] !== undefined) next[key] = numeric(props[key], item[key]);
      next.speed = clamp(numeric(props.speed, item.speed), 20, 180); next.phase = clamp(numeric(props.phase, item.phase), 0, 0.999);
      for (const key of ['ax', 'bx']) next[key] = clamp(next[key], next.w / 2, WIDTH - next.w / 2);
      for (const key of ['ay', 'by']) next[key] = clamp(next[key], next.h / 2, HEIGHT - next.h / 2);
      if (Math.hypot(next.bx - next.ax, next.by - next.ay) < 32) return false;
    } else if (item.type === 'portal' && props.pair !== undefined) {
      const target = this.level.items.find(candidate => candidate.type === 'portal' && candidate.id === props.pair && candidate.id !== item.id);
      if (!target) return false;
      this.pushUndo();
      const oldTarget = this.level.items.find(candidate => candidate.type === 'portal' && candidate.pair === item.id && candidate.id !== item.id);
      if (oldTarget && oldTarget !== target) oldTarget.pair = '';
      item.pair = target.id; target.pair = item.id; this.touch('调整传送门配对'); return true;
    }
    if (JSON.stringify(next) === JSON.stringify(item)) return false;
    this.pushUndo(); this.level.items[this.selected] = next; this.touch('调整构件参数'); return true;
  }
  setRules(props) {
    if (!this.level) return false;
    const par = clamp(Math.round(numeric(props.par, this.level.par)), 5, Math.min(150, this.level.physics.timeLimit));
    if (par === this.level.par) return false;
    this.pushUndo(); this.level.par = par; this.touch('调整标准时间'); return true;
  }
  setPhysics(props) {
    if (!this.level) return false;
    const current = this.level.physics, next = {
      tilt: clamp(numeric(props.tilt, current.tilt), 180, 520), friction: clamp(numeric(props.friction, current.friction), 0.4, 2.4),
      timeLimit: clamp(Math.round(numeric(props.timeLimit, current.timeLimit)), 15, 180)
    };
    if (JSON.stringify(next) === JSON.stringify(current)) return false;
    this.pushUndo(); this.level.physics = next; this.level.par = Math.min(this.level.par, next.timeLimit); this.touch('调整全局物理'); return true;
  }
  rename(name) {
    const clean = String(name || '').replace(/[\u0000-\u001f\u007f]/g, '').slice(0, 24);
    if (!clean || clean === this.level.name) return false;
    this.pushUndo(); this.level.name = clean; this.touch('重命名蓝图'); return true;
  }
  setHint(hint) {
    const clean = String(hint || '').replace(/[\u0000-\u001f\u007f]/g, '').slice(0, 90);
    if (clean === this.level.hint) return false;
    this.pushUndo(); this.level.hint = clean; this.touch('修改提示'); return true;
  }
  validate({ search = true, maxNodes = 1800, quantum = 8 } = {}) {
    let checked;
    try { checked = validateLevel(this.level, { allowRef: false }); }
    catch (error) { return { ok: false, kind: 'schema', message: error.message }; }
    if (!search) return { ok: true, kind: 'schema', message: '数据结构合法；尚未运行真实倾斜路径搜索' };
    const result = findPath(checked, { maxNodes, quantum, useReference: false });
    if (result.ok) return { ok: true, kind: 'route', message: `生产物理找到 ${result.frames} 帧路线，检查 ${result.searched} 个状态`, path: result.path, result };
    return { ok: false, kind: 'cap', message: result.reason, result };
  }
  eventPoint(event) {
    const rect = this.canvas.getBoundingClientRect();
    return { x: clamp((event.clientX - rect.left) * this.canvas.width / rect.width, 0, WIDTH), y: clamp((event.clientY - rect.top) * this.canvas.height / rect.height, 0, HEIGHT) };
  }
  pointTile(point) { return { x: clamp(Math.floor(point.x / TILE), 0, COLS - 1), y: clamp(Math.floor(point.y / TILE), 0, ROWS - 1) }; }
  onPointerDown(event) {
    if (!this.active || !this.level || (event.button !== 0 && event.button !== 2)) return;
    event.preventDefault(); const point = this.eventPoint(event); this.hover = this.pointTile(point);
    try { this.canvas.setPointerCapture(event.pointerId); } catch { /* Synthetic/legacy pointer. */ }
    const tool = event.button === 2 ? 'erase' : this.tool;
    if (tool === 'select') {
      const index = this.itemAt(point.x, point.y); this.selected = index; this.callbacks.onSelect?.(this.selectedItem());
      if (index >= 0) {
        const item = this.level.items[index], moverB = item.type === 'mover' && Math.hypot(point.x - item.bx, point.y - item.by) <= 15;
        this.drag = {
          index, endpoint: moverB ? 'b' : null, original: cloneLevel(this.level), moved: false, pointerId: event.pointerId,
          offsetX: point.x - (item.type === 'mover' ? (moverB ? item.bx : item.ax) : item.x),
          offsetY: point.y - (item.type === 'mover' ? (moverB ? item.by : item.ay) : item.y)
        };
      }
      return;
    }
    if (ITEM_TYPES.includes(tool)) { this.placeItem(tool, point.x, point.y); return; }
    this.stroke = { tool, last: this.pointTile(point), changed: false, before: this.snapshot(), pointerId: event.pointerId };
    this.applyStroke(this.hover.x, this.hover.y);
  }
  applyTool(tool, x, y, record = false) {
    if (tool === 'erase') return this.deleteAt((x + 0.5) * TILE, (y + 0.5) * TILE, record);
    if (GRID_CODES.includes(tool)) return this.setTile(x, y, tool, record);
    return false;
  }
  applyStroke(x, y) {
    const stroke = this.stroke; if (!stroke) return false;
    const changed = this.applyTool(stroke.tool, x, y, false);
    if (changed && !stroke.changed) {
      this.undoStack.push(stroke.before); if (this.undoStack.length > 60) this.undoStack.shift(); this.redoStack = [];
      stroke.changed = true; this.changed('完成首笔编辑');
    }
    return changed;
  }
  onPointerMove(event) {
    if (!this.active || !this.level) return;
    const point = this.eventPoint(event), tile = this.pointTile(point); this.hover = tile;
    if ((this.drag || this.stroke) && event.buttons === 0) { this.onPointerUp(event); return; }
    if (this.drag && event.pointerId === this.drag.pointerId) {
      const drag = this.drag, item = this.level.items[drag.index];
      const currentX = item.type === 'mover' ? (drag.endpoint ? item.bx : item.ax) : item.x, currentY = item.type === 'mover' ? (drag.endpoint ? item.by : item.ay) : item.y;
      const nx = snap(point.x - drag.offsetX), ny = snap(point.y - drag.offsetY);
      if (!drag.moved && (nx !== currentX || ny !== currentY)) { this.undoStack.push(drag.original); this.redoStack = []; drag.moved = true; }
      if (drag.moved) {
        if (drag.endpoint === 'b') this.moveMoverEndpoint(drag.index, point.x - drag.offsetX, point.y - drag.offsetY, false);
        else this.moveItem(drag.index, point.x - drag.offsetX, point.y - drag.offsetY, false);
      }
    } else if (this.stroke && event.pointerId === this.stroke.pointerId && (tile.x !== this.stroke.last.x || tile.y !== this.stroke.last.y)) {
      this.applyStroke(tile.x, tile.y); this.stroke.last = tile;
    }
  }
  cancelPointer() { this.stroke = null; this.drag = null; this.hover = null; }
  onPointerUp(event) {
    if (this.stroke && event.pointerId === this.stroke.pointerId) this.stroke = null;
    if (this.drag && event.pointerId === this.drag.pointerId) { if (!this.drag.moved) this.changed('选择构件'); this.drag = null; }
    try { this.canvas.releasePointerCapture(event.pointerId); } catch { /* No capture. */ }
  }
}
