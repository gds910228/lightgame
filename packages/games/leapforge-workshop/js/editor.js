// Canvas blueprint editor: painting, entity placement/dragging, parameters and history.
import { COLS, ROWS, TILE_TYPES, ENTITY_TYPES, cloneLevel, validateLevel, findReachability, findBuriedEntities } from './physics.js';

const TOOL_TYPES = new Set([...TILE_TYPES, ...ENTITY_TYPES, 'select', 'erase']);
const DEFAULT_ENTITY = {
  enemy: { dir: 1, range: 2 }, spring: { power: 560 }
};
const clampInt = (v, a, b, fallback) => Number.isFinite(Number(v)) ? Math.max(a, Math.min(b, Math.round(Number(v)))) : fallback;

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
    this.canvas.addEventListener('pointerdown', e => this.onPointerDown(e));
    this.canvas.addEventListener('pointermove', e => this.onPointerMove(e));
    this.canvas.addEventListener('pointerup', e => this.onPointerUp(e));
    this.canvas.addEventListener('pointercancel', e => this.onPointerUp(e));
    // Capture can fail for synthetic/legacy pointers; window fallbacks prevent stuck strokes.
    window.addEventListener('pointerup', e => this.onPointerUp(e));
    window.addEventListener('pointercancel', e => this.onPointerUp(e));
    window.addEventListener('blur', () => this.cancelPointer());
    this.canvas.addEventListener('pointerleave', () => { if (!this.stroke && !this.drag) this.hover = null; });
    this.canvas.addEventListener('contextmenu', e => { if (this.active) e.preventDefault(); });
  }

  setActive(active) {
    this.active = !!active;
    if (!active) { this.stroke = null; this.drag = null; this.hover = null; }
  }
  setTool(tool) {
    if (!TOOL_TYPES.has(tool)) return false;
    this.tool = tool;
    if (tool !== 'select') this.selected = -1;
    this.callbacks.onSelect?.(this.selectedEntity());
    return true;
  }
  load(level) {
    const next = cloneLevel(level);
    delete next.ref;
    this.level = validateLevel(next);
    this.undoStack = []; this.redoStack = []; this.selected = -1; this.stroke = null; this.drag = null;
    this.changed('载入蓝图');
    return this.level;
  }
  snapshot() { return cloneLevel(this.level); }
  selectedEntity() { return this.level?.entities[this.selected] || null; }
  changed(label = '') { this.callbacks.onChange?.(this.level, label); }
  pushUndo() {
    if (!this.level) return;
    this.undoStack.push(this.snapshot());
    if (this.undoStack.length > 60) this.undoStack.shift();
    this.redoStack = [];
  }
  undo() {
    if (!this.undoStack.length || !this.level) return false;
    this.redoStack.push(this.snapshot());
    this.level = this.undoStack.pop();
    this.selected = -1; this.changed('撤销'); return true;
  }
  redo() {
    if (!this.redoStack.length || !this.level) return false;
    this.undoStack.push(this.snapshot());
    this.level = this.redoStack.pop();
    this.selected = -1; this.changed('重做'); return true;
  }
  setTile(x, y, ch, record = true) {
    if (!this.level || !TILE_TYPES.includes(ch) || x < 0 || x >= COLS || y < 0 || y >= ROWS) return false;
    const old = this.level.tiles[y][x];
    if (old === ch) return false;
    if (record) this.pushUndo();
    const row = this.level.tiles[y];
    this.level.tiles[y] = row.slice(0, x) + ch + row.slice(x + 1);
    delete this.level.ref;
    this.changed('绘制图块'); return true;
  }
  entityAt(x, y) {
    if (!this.level) return -1;
    for (let i = this.level.entities.length - 1; i >= 0; i--) {
      const e = this.level.entities[i];
      if (e.x === x && e.y === y) return i;
    }
    return -1;
  }
  placeEntity(type, x, y, extra = {}, record = true) {
    if (!this.level || !ENTITY_TYPES.includes(type) || x < 0 || x >= COLS || y < 0 || y >= ROWS || this.level.entities.length >= 140) return false;
    const unique = ['spawn', 'goal', 'portalA', 'portalB'].includes(type);
    const sameUnique = unique ? this.level.entities.findIndex(e => e.type === type) : -1;
    const duplicate = this.level.entities.findIndex(e => e.type === type && e.x === x && e.y === y);
    if (duplicate >= 0 && sameUnique < 0) return false;
    if (record) this.pushUndo();
    const entity = { type, x, y, ...(DEFAULT_ENTITY[type] || {}), ...extra };
    if (sameUnique >= 0) {
      this.level.entities[sameUnique] = entity; this.selected = sameUnique;
    } else {
      this.level.entities.push(entity); this.selected = this.level.entities.length - 1;
    }
    delete this.level.ref; this.changed('放置实体'); return true;
  }
  deleteAt(x, y, record = true) {
    const index = this.entityAt(x, y);
    if (index >= 0) {
      if (record) this.pushUndo();
      this.level.entities.splice(index, 1); this.selected = -1;
      delete this.level.ref; this.changed('删除实体'); return true;
    }
    return this.setTile(x, y, '.', record);
  }
  moveEntity(index, x, y, record = true) {
    const e = this.level?.entities[index];
    if (!e || x < 0 || x >= COLS || y < 0 || y >= ROWS) return false;
    if (this.level.entities.some((other, i) => i !== index && other.type === e.type && other.x === x && other.y === y)) return false;
    if (e.x === x && e.y === y) return false;
    if (record) this.pushUndo();
    e.x = x; e.y = y; this.selected = index;
    delete this.level.ref; this.changed('拖动实体'); return true;
  }
  updateSelected(props) {
    const e = this.selectedEntity();
    if (!e) return false;
    const next = { ...e };
    if (e.type === 'enemy') {
      if (props.dir !== undefined) next.dir = Number(props.dir) < 0 ? -1 : 1;
      if (props.range !== undefined) next.range = clampInt(props.range, 1, 8, e.range);
    } else if (e.type === 'spring' && props.power !== undefined) next.power = clampInt(props.power, 360, 850, e.power);
    else return false;
    this.pushUndo(); this.level.entities[this.selected] = next; this.changed('调整实体参数'); return true;
  }
  setPhysics(props) {
    if (!this.level) return false;
    const p = this.level.physics;
    const next = {
      gravity: clampInt(props.gravity, 700, 2200, p.gravity),
      jump: clampInt(props.jump, 280, 650, p.jump),
      speed: clampInt(props.speed, 90, 300, p.speed)
    };
    if (next.gravity === p.gravity && next.jump === p.jump && next.speed === p.speed) return false;
    this.pushUndo(); this.level.physics = next; delete this.level.ref; this.changed('调整物理参数'); return true;
  }
  rename(name) {
    const clean = String(name || '').replace(/[\u0000-\u001f]/g, '').slice(0, 24);
    if (!clean || clean === this.level.name) return false;
    this.pushUndo(); this.level.name = clean; this.changed('重命名蓝图'); return true;
  }
  setHint(hint) {
    const clean = String(hint || '').replace(/[\u0000-\u001f]/g, '').slice(0, 80);
    if (clean === this.level.hint) return false;
    this.pushUndo(); this.level.hint = clean; this.changed('修改提示'); return true;
  }
  validate({ search = true, maxNodes = 1800 } = {}) {
    let checked;
    try { checked = validateLevel(this.level, { allowRef: false }); }
    catch (error) { return { ok: false, kind: 'schema', message: error.message }; }
    // An entity painted into a tile (or stacked on another) can never be reached — the classic "coin hidden in a
    // brick". Fail validation before any search so the warning is impossible to test past.
    const buried = findBuriedEntities(checked);
    if (buried.length) {
      const shown = buried.slice(0, 3).map(b => `${b.entity.type}(${b.entity.x},${b.entity.y})`);
      return { ok: false, kind: 'buried', message: `${buried.length} 个实体嵌在砖/斜面里或与其他实体同格（如 ${shown.join('、')}${buried.length > 3 ? ' 等' : ''}），玩家永远碰不到；请挪到空格上` };
    }
    if (!search) return { ok: true, kind: 'schema', message: '数据结构合法；尚未进行路线搜索' };
    let result = findReachability(checked, { maxNodes, maxFrames: 1800, quantum: 6 });
    if (!result.ok) {
      const retry = findReachability(checked, { maxNodes: Math.min(6000, Math.max(4000, maxNodes * 2)), maxFrames: 2400, quantum: 2 });
      retry.searched += result.searched;
      if (retry.reason) retry.reason += '；已自动尝试 6 帧与 2 帧两种动作粒度';
      result = retry;
    }
    if (result.ok) return { ok: true, kind: 'route', message: `找到可达路线：${result.frames} 帧，检查 ${result.searched} 个状态`, ref: result.ref, result };
    return { ok: false, kind: 'cap', message: result.reason, result };
  }

  eventTile(event) {
    const rect = this.canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * this.canvas.width / rect.width;
    const y = (event.clientY - rect.top) * this.canvas.height / rect.height;
    return { x: Math.max(0, Math.min(COLS - 1, Math.floor(x / 24))), y: Math.max(0, Math.min(ROWS - 1, Math.floor(y / 24))) };
  }
  onPointerDown(event) {
    if (!this.active || !this.level || (event.button !== 0 && event.button !== 2)) return;
    event.preventDefault();
    const tile = this.eventTile(event); this.hover = tile;
    try { this.canvas.setPointerCapture(event.pointerId); } catch { /* Capture is optional on older touch browsers. */ }
    const tool = event.button === 2 ? 'erase' : this.tool;
    if (tool === 'select') {
      const index = this.entityAt(tile.x, tile.y);
      this.selected = index;
      this.callbacks.onSelect?.(this.selectedEntity());
      if (index >= 0) this.drag = { index, start: tile, original: cloneLevel(this.level), moved: false, pointerId: event.pointerId };
      return;
    }
    this.stroke = { tool, last: tile, changed: false, before: this.snapshot(), pointerId: event.pointerId };
    this.applyStroke(tile.x, tile.y);
  }
  applyTool(tool, x, y, record = false) {
    if (tool === 'erase') return this.deleteAt(x, y, record);
    if (TILE_TYPES.includes(tool)) return this.setTile(x, y, tool, record);
    if (ENTITY_TYPES.includes(tool)) return this.placeEntity(tool, x, y, {}, record);
    return false;
  }
  applyStroke(x, y) {
    const s = this.stroke;
    if (!s) return false;
    const changed = this.applyTool(s.tool, x, y, false);
    if (changed && !s.changed) {
      this.undoStack.push(s.before);
      if (this.undoStack.length > 60) this.undoStack.shift();
      this.redoStack = []; s.changed = true;
      this.changed('完成首笔编辑');
    }
    return changed;
  }
  onPointerMove(event) {
    if (!this.active || !this.level) return;
    const tile = this.eventTile(event); this.hover = tile;
    if ((this.drag || this.stroke) && event.buttons === 0) { this.onPointerUp(event); return; }
    if (this.drag && event.pointerId === this.drag.pointerId) {
      const d = this.drag;
      if (!d.moved && (tile.x !== d.start.x || tile.y !== d.start.y)) {
        this.undoStack.push(d.original); this.redoStack = []; d.moved = true;
      }
      if (d.moved) {
        const e = this.level.entities[d.index];
        if (e && !this.level.entities.some((other, i) => i !== d.index && other.type === e.type && other.x === tile.x && other.y === tile.y)) {
          e.x = tile.x; e.y = tile.y; delete this.level.ref; this.changed('拖动实体');
        }
      }
    } else if (this.stroke && event.pointerId === this.stroke.pointerId) {
      const s = this.stroke;
      if (tile.x !== s.last.x || tile.y !== s.last.y) {
        this.applyStroke(tile.x, tile.y); s.last = tile;
      }
    }
  }
  cancelPointer() { this.stroke = null; this.drag = null; this.hover = null; }
  onPointerUp(event) {
    if (this.stroke && event.pointerId === this.stroke.pointerId) this.stroke = null;
    if (this.drag && event.pointerId === this.drag.pointerId) {
      if (!this.drag.moved) this.changed('选择实体');
      this.drag = null;
    }
    try { this.canvas.releasePointerCapture(event.pointerId); } catch { /* No capture to release. */ }
  }
}
