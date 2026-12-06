// Canvas editor: terrain brushes, item placement/deletion/dragging, inspectors and history.
import {
  COLS, ROWS, TILE, WIDTH, HEIGHT, TERRAIN_CODES, ITEM_TYPES, LIMITS,
  cloneLevel, validateLevel, sampleHole, replayShots
} from './physics.js';

const TOOLS = new Set(['select', 'erase', ...Object.keys(TERRAIN_CODES), ...ITEM_TYPES]);
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const snap = value => Math.round(value / 8) * 8;
const finiteNumber = (value, fallback) => Number.isFinite(Number(value)) ? Number(value) : fallback;

export class BlueprintEditor {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.callbacks = callbacks;
    this.level = null;
    this.tool = 'select';
    this.selected = -1;
    this.hover = null;
    this.active = false;
    this.undoStack = [];
    this.redoStack = [];
    this.stroke = null;
    this.drag = null;
    this.pointerBound = true;
    this.bindPointer();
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
  setActive(active) {
    this.active = !!active;
    if (!active) { this.stroke = null; this.drag = null; this.hover = null; }
  }
  setTool(tool) {
    if (!TOOLS.has(tool)) return false;
    this.tool = tool;
    if (tool !== 'select') this.selected = -1;
    this.callbacks.onSelect?.(this.selectedItem());
    return true;
  }
  load(level) {
    const next = cloneLevel(level); delete next.ref;
    this.level = validateLevel(next, { allowRef: false });
    this.undoStack = []; this.redoStack = []; this.selected = -1; this.stroke = null; this.drag = null;
    this.changed('载入蓝图');
    return this.level;
  }
  snapshot() { return cloneLevel(this.level); }
  selectedItem() { return this.level?.items[this.selected] || null; }
  changed(label = '') { this.callbacks.onChange?.(this.level, label); }
  touch(label) { delete this.level.ref; this.changed(label); }
  pushUndo() {
    if (!this.level) return;
    this.undoStack.push(this.snapshot());
    if (this.undoStack.length > 60) this.undoStack.shift();
    this.redoStack = [];
  }
  undo() {
    if (!this.undoStack.length || !this.level) return false;
    this.redoStack.push(this.snapshot()); this.level = this.undoStack.pop();
    this.selected = -1; this.changed('撤销'); return true;
  }
  redo() {
    if (!this.redoStack.length || !this.level) return false;
    this.undoStack.push(this.snapshot()); this.level = this.redoStack.pop();
    this.selected = -1; this.changed('重做'); return true;
  }
  setTerrain(x, y, code, record = true) {
    if (!this.level || !TERRAIN_CODES[code] || x < 0 || x >= COLS || y < 0 || y >= ROWS) return false;
    if (this.level.terrain[y][x] === code) return false;
    if (record) this.pushUndo();
    const source = this.level.terrain[y];
    this.level.terrain[y] = source.slice(0, x) + code + source.slice(x + 1);
    this.touch('绘制地形'); return true;
  }
  itemAt(x, y) {
    if (!this.level) return -1;
    for (let index = this.level.items.length - 1; index >= 0; index--) {
      const item = this.level.items[index];
      if (item.type === 'wall' || item.type === 'slope' || item.type === 'wind') {
        if (x >= item.x && x <= item.x + item.w && y >= item.y && y <= item.y + item.h) return index;
      } else {
        const radius = item.type === 'bumper' ? item.r + 7 : 22;
        if (Math.hypot(x - item.x, y - item.y) <= radius) return index;
      }
    }
    return -1;
  }
  defaultItem(type, x, y, extra = {}) {
    if (type === 'tee' || type === 'cup') return { type, x: clamp(snap(x), 16, WIDTH - 16), y: clamp(snap(y), 16, HEIGHT - 16) };
    if (type === 'bumper') {
      const r = clamp(Math.round(finiteNumber(extra.r, 22)), 8, 40);
      return { type, x: clamp(snap(x), r, WIDTH - r), y: clamp(snap(y), r, HEIGHT - r), r };
    }
    if (type === 'wall') {
      const w = clamp(Math.round(finiteNumber(extra.w, 64)), 16, WIDTH), h = clamp(Math.round(finiteNumber(extra.h, 32)), 16, HEIGHT);
      return { type, x: clamp(snap(x - w / 2), 0, WIDTH - w), y: clamp(snap(y - h / 2), 0, HEIGHT - h), w, h };
    }
    const w = clamp(Math.round(finiteNumber(extra.w, 128)), 32, 384), h = clamp(Math.round(finiteNumber(extra.h, 96)), 32, 384);
    return {
      type, x: clamp(snap(x - w / 2), 0, WIDTH - w), y: clamp(snap(y - h / 2), 0, HEIGHT - h), w, h,
      angle: clamp(finiteNumber(extra.angle, type === 'slope' ? 0 : 90), 0, 359.999),
      strength: clamp(finiteNumber(extra.strength, type === 'slope' ? 75 : 55), 0, type === 'slope' ? 180 : 140)
    };
  }
  placeItem(type, x, y, extra = {}, record = true) {
    if (!this.level || !ITEM_TYPES.includes(type)) return false;
    const unique = type === 'tee' || type === 'cup';
    const existing = unique ? this.level.items.findIndex(item => item.type === type) : -1;
    if (existing < 0 && this.level.items.length >= LIMITS.items) return false;
    const counts = this.level.items.reduce((map, item) => { map[item.type] = (map[item.type] || 0) + 1; return map; }, {});
    if (existing < 0 && ((type === 'wall' && counts.wall >= LIMITS.walls) || (type === 'bumper' && counts.bumper >= LIMITS.bumpers) || ((type === 'slope' || type === 'wind') && (counts.slope || 0) + (counts.wind || 0) >= LIMITS.zones))) return false;
    const item = this.defaultItem(type, x, y, extra);
    if (existing >= 0 && JSON.stringify(this.level.items[existing]) === JSON.stringify(item)) return false;
    if (record) this.pushUndo();
    if (existing >= 0) { this.level.items[existing] = item; this.selected = existing; }
    else { this.level.items.push(item); this.selected = this.level.items.length - 1; }
    this.touch('放置构件'); this.callbacks.onSelect?.(this.selectedItem()); return true;
  }
  deleteAt(x, y, record = true) {
    const index = this.itemAt(x, y);
    if (index >= 0) {
      if (record) this.pushUndo();
      this.level.items.splice(index, 1); this.selected = -1; this.touch('删除构件'); return true;
    }
    const tile = this.pointTile({ x, y });
    return this.setTerrain(tile.x, tile.y, 'r', record);
  }
  moveItem(index, x, y, record = true) {
    const item = this.level?.items[index];
    if (!item) return false;
    let next;
    if (item.type === 'wall' || item.type === 'slope' || item.type === 'wind') next = { x: clamp(snap(x), 0, WIDTH - item.w), y: clamp(snap(y), 0, HEIGHT - item.h) };
    else {
      const radius = item.type === 'bumper' ? item.r : 16;
      next = { x: clamp(snap(x), radius, WIDTH - radius), y: clamp(snap(y), radius, HEIGHT - radius) };
    }
    if (item.x === next.x && item.y === next.y) return false;
    if (record) this.pushUndo();
    Object.assign(item, next); this.selected = index; this.touch('拖动构件'); return true;
  }
  updateSelected(props) {
    const item = this.selectedItem();
    if (!item) return false;
    const next = { ...item };
    if (item.type === 'wall' || item.type === 'slope' || item.type === 'wind') {
      if (props.w !== undefined) next.w = clamp(Math.round(finiteNumber(props.w, item.w)), item.type === 'wall' ? 16 : 32, item.type === 'wall' ? WIDTH : 384);
      if (props.h !== undefined) next.h = clamp(Math.round(finiteNumber(props.h, item.h)), item.type === 'wall' ? 16 : 32, item.type === 'wall' ? HEIGHT : 384);
      next.x = clamp(next.x, 0, WIDTH - next.w); next.y = clamp(next.y, 0, HEIGHT - next.h);
    }
    if (item.type === 'bumper' && props.r !== undefined) {
      next.r = clamp(Math.round(finiteNumber(props.r, item.r)), 8, 40);
      next.x = clamp(next.x, next.r, WIDTH - next.r); next.y = clamp(next.y, next.r, HEIGHT - next.r);
    }
    if (item.type === 'slope' || item.type === 'wind') {
      if (props.angle !== undefined) next.angle = clamp(finiteNumber(props.angle, item.angle), 0, 359.999);
      if (props.strength !== undefined) next.strength = clamp(finiteNumber(props.strength, item.strength), 0, item.type === 'slope' ? 180 : 140);
    }
    if (JSON.stringify(next) === JSON.stringify(item)) return false;
    this.pushUndo(); this.level.items[this.selected] = next; this.touch('调整构件参数'); return true;
  }
  setRules(props) {
    if (!this.level) return false;
    const par = clamp(Math.round(finiteNumber(props.par, this.level.par)), 1, 8);
    const maxStrokes = clamp(Math.round(finiteNumber(props.maxStrokes, this.level.maxStrokes)), par, 12);
    if (par === this.level.par && maxStrokes === this.level.maxStrokes) return false;
    this.pushUndo(); this.level.par = par; this.level.maxStrokes = maxStrokes; this.touch('调整杆数规则'); return true;
  }
  setPhysics(props) {
    if (!this.level) return false;
    const current = this.level.physics;
    const next = {
      frictionScale: clamp(finiteNumber(props.frictionScale, current.frictionScale), 0.5, 1.8),
      maxShot: clamp(finiteNumber(props.maxShot, current.maxShot), 360, 900),
      cupSpeed: clamp(finiteNumber(props.cupSpeed, current.cupSpeed), 35, 150)
    };
    if (JSON.stringify(next) === JSON.stringify(current)) return false;
    this.pushUndo(); this.level.physics = next; this.touch('调整全局物理'); return true;
  }
  rename(name) {
    const clean = String(name || '').replace(/[\u0000-\u001f\u007f]/g, '').slice(0, 24);
    if (!clean || clean === this.level.name) return false;
    this.pushUndo(); this.level.name = clean; this.touch('重命名蓝图'); return true;
  }
  setHint(hint) {
    const clean = String(hint || '').replace(/[\u0000-\u001f\u007f]/g, '').slice(0, 80);
    if (clean === this.level.hint) return false;
    this.pushUndo(); this.level.hint = clean; this.touch('修改提示'); return true;
  }
  validate({ search = true, maxNodes = 900, maxShots = 6 } = {}) {
    let checked;
    try { checked = validateLevel(this.level, { allowRef: false }); }
    catch (error) { return { ok: false, kind: 'schema', message: error.message }; }
    if (!search) return { ok: true, kind: 'schema', message: '数据结构合法；尚未进行真实击球采样' };
    const result = sampleHole(checked, { maxNodes, maxShots: Math.min(maxShots, checked.maxStrokes), useReference: false });
    if (result.ok) return { ok: true, kind: 'route', message: `真实物理找到 ${result.shots.length} 杆路线，检查 ${result.nodes} 个候选`, shots: result.shots, result };
    return { ok: false, kind: 'cap', message: result.reason, result };
  }
  eventPoint(event) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: clamp((event.clientX - rect.left) * this.canvas.width / rect.width, 0, WIDTH),
      y: clamp((event.clientY - rect.top) * this.canvas.height / rect.height, 0, HEIGHT)
    };
  }
  pointTile(point) { return { x: clamp(Math.floor(point.x / TILE), 0, COLS - 1), y: clamp(Math.floor(point.y / TILE), 0, ROWS - 1) }; }
  onPointerDown(event) {
    if (!this.active || !this.level || (event.button !== 0 && event.button !== 2)) return;
    event.preventDefault();
    const point = this.eventPoint(event); this.hover = this.pointTile(point);
    try { this.canvas.setPointerCapture(event.pointerId); } catch { /* Optional on synthetic/legacy pointers. */ }
    const tool = event.button === 2 ? 'erase' : this.tool;
    if (tool === 'select') {
      const index = this.itemAt(point.x, point.y); this.selected = index;
      this.callbacks.onSelect?.(this.selectedItem());
      if (index >= 0) {
        const item = this.level.items[index];
        this.drag = { index, offsetX: point.x - item.x, offsetY: point.y - item.y, original: cloneLevel(this.level), moved: false, pointerId: event.pointerId };
      }
      return;
    }
    if (ITEM_TYPES.includes(tool)) { this.placeItem(tool, point.x, point.y); return; }
    this.stroke = { tool, last: this.pointTile(point), changed: false, before: this.snapshot(), pointerId: event.pointerId };
    this.applyStroke(this.hover.x, this.hover.y);
  }
  applyTool(tool, x, y, record = false) {
    if (tool === 'erase') {
      const point = { x: (x + 0.5) * TILE, y: (y + 0.5) * TILE };
      return this.deleteAt(point.x, point.y, record);
    }
    if (TERRAIN_CODES[tool]) return this.setTerrain(x, y, tool, record);
    return false;
  }
  applyStroke(x, y) {
    const stroke = this.stroke; if (!stroke) return false;
    const changed = this.applyTool(stroke.tool, x, y, false);
    if (changed && !stroke.changed) {
      this.undoStack.push(stroke.before);
      if (this.undoStack.length > 60) this.undoStack.shift();
      this.redoStack = []; stroke.changed = true; this.changed('完成首笔编辑');
    }
    return changed;
  }
  onPointerMove(event) {
    if (!this.active || !this.level) return;
    const point = this.eventPoint(event), tile = this.pointTile(point); this.hover = tile;
    if ((this.drag || this.stroke) && event.buttons === 0) { this.onPointerUp(event); return; }
    if (this.drag && event.pointerId === this.drag.pointerId) {
      const drag = this.drag;
      if (!drag.moved) {
        const item = this.level.items[drag.index];
        const nx = clamp(snap(point.x - drag.offsetX), 0, WIDTH), ny = clamp(snap(point.y - drag.offsetY), 0, HEIGHT);
        if (nx !== item.x || ny !== item.y) { this.undoStack.push(drag.original); this.redoStack = []; drag.moved = true; }
      }
      if (drag.moved) this.moveItem(drag.index, point.x - drag.offsetX, point.y - drag.offsetY, false);
    } else if (this.stroke && event.pointerId === this.stroke.pointerId && (tile.x !== this.stroke.last.x || tile.y !== this.stroke.last.y)) {
      this.applyStroke(tile.x, tile.y); this.stroke.last = tile;
    }
  }
  cancelPointer() { this.stroke = null; this.drag = null; this.hover = null; }
  onPointerUp(event) {
    if (this.stroke && event.pointerId === this.stroke.pointerId) this.stroke = null;
    if (this.drag && event.pointerId === this.drag.pointerId) { if (!this.drag.moved) this.changed('选择构件'); this.drag = null; }
    try { this.canvas.releasePointerCapture(event.pointerId); } catch { /* No capture to release. */ }
  }
}
