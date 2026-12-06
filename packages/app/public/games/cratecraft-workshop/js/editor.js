// Canvas Sokoban editor with a history separate from play undo.
import { MIN_COLS, MAX_COLS, MIN_ROWS, MAX_ROWS, cloneLevel, validateLevel, solveLevel, replayMoves } from './logic.js';

export const EDITOR_TOOLS = ['select', 'erase', 'wall', 'floor', 'crate', 'goal', 'player'];
const ENTITY_CHARS = new Set(['$', '*', '@', '+']);
const isGoal = ch => ch === '.' || ch === '*' || ch === '+';
const under = ch => ch === '*' || ch === '+' ? '.' : ' ';
const clampInt = (v, a, b, fallback) => Number.isFinite(Number(v)) ? Math.max(a, Math.min(b, Math.round(Number(v)))) : fallback;

export class CrateEditor {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas; this.callbacks = callbacks; this.level = null; this.tool = 'select'; this.selected = null; this.hover = null;
    this.active = false; this.undoStack = []; this.redoStack = []; this.stroke = null; this.drag = null; this.pointerBound = true; this.bindPointer();
  }
  bindPointer() {
    this.canvas.addEventListener('pointerdown', e => this.onPointerDown(e)); this.canvas.addEventListener('pointermove', e => this.onPointerMove(e));
    this.canvas.addEventListener('pointerup', e => this.onPointerUp(e)); this.canvas.addEventListener('pointercancel', e => this.onPointerUp(e));
    window.addEventListener('pointerup', e => this.onPointerUp(e)); window.addEventListener('pointercancel', e => this.onPointerUp(e));
    window.addEventListener('blur', () => this.cancelPointer()); this.canvas.addEventListener('pointerleave', () => { if (!this.stroke && !this.drag) this.hover = null; });
    this.canvas.addEventListener('contextmenu', e => { if (this.active) e.preventDefault(); });
  }
  setActive(active) { this.active = !!active; if (!active) { this.stroke = null; this.drag = null; this.hover = null; } }
  setTool(tool) { if (!EDITOR_TOOLS.includes(tool)) return false; this.tool = tool; if (tool !== 'select') this.selected = null; this.callbacks.onSelect?.(this.selectedEntity()); return true; }
  load(level) {
    this.level = validateLevel(level); this.undoStack = []; this.redoStack = []; this.selected = null; this.stroke = null; this.drag = null; this.changed('载入蓝图'); return this.level;
  }
  snapshot() { return cloneLevel(this.level); }
  rowsCopy() { return this.level.rows.map(row => row.split('')); }
  charAt(x, y) { return this.level?.rows[y]?.[x] || ''; }
  selectedEntity() {
    if (!this.selected || !this.level) return null;
    const ch = this.charAt(this.selected.x, this.selected.y); if (!ENTITY_CHARS.has(ch)) return null;
    return { type: ch === '$' || ch === '*' ? 'crate' : 'player', ch, x: this.selected.x, y: this.selected.y };
  }
  changed(label = '') { this.callbacks.onChange?.(this.level, label); }
  pushUndo() { if (!this.level) return; this.undoStack.push(this.snapshot()); if (this.undoStack.length > 60) this.undoStack.shift(); this.redoStack = []; }
  undo() { if (!this.undoStack.length || !this.level) return false; this.redoStack.push(this.snapshot()); this.level = this.undoStack.pop(); this.selected = null; this.changed('撤销'); return true; }
  redo() { if (!this.redoStack.length || !this.level) return false; this.undoStack.push(this.snapshot()); this.level = this.redoStack.pop(); this.selected = null; this.changed('重做'); return true; }
  inBounds(x, y) { return !!this.level && Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && y < this.level.rows.length && x < this.level.rows[0].length; }

  paint(x, y, tool, record = true) {
    if (!this.inBounds(x, y) || !['wall', 'floor', 'crate', 'goal', 'player', 'erase'].includes(tool)) return false;
    const grid = this.rowsCopy(), old = grid[y][x];
    if (tool === 'player' && (old === '$' || old === '*')) return false;
    let next = old;
    if (tool === 'wall') next = '#';
    if (tool === 'floor') next = ' ';
    if (tool === 'erase') next = old === '*' || old === '+' ? '.' : ' ';
    if (tool === 'crate') next = isGoal(old) ? '*' : '$';
    if (tool === 'goal') next = old === '$' || old === '*' ? '*' : old === '@' || old === '+' ? '+' : '.';
    if (tool === 'player') {
      if (old === '@' || old === '+') return false;
      next = isGoal(old) ? '+' : '@';
      for (let yy = 0; yy < grid.length; yy++) for (let xx = 0; xx < grid[0].length; xx++) if (grid[yy][xx] === '@' || grid[yy][xx] === '+') grid[yy][xx] = under(grid[yy][xx]);
    }
    if (next === old && tool !== 'player') return false;
    if (record) this.pushUndo(); grid[y][x] = next; this.level.rows = grid.map(row => row.join(''));
    if (tool === 'player') this.selected = { x, y }; this.changed('绘制棋盘'); return true;
  }
  setTile(x, y, ch, record = true) {
    const map = { '#': 'wall', ' ': 'floor', $: 'crate', '.': 'goal', '@': 'player' };
    return this.paint(x, y, map[ch] || ch, record);
  }
  deleteAt(x, y, record = true) { return this.paint(x, y, 'erase', record); }
  entityAt(x, y) { return ENTITY_CHARS.has(this.charAt(x, y)); }
  placeEntity(type, x, y, record = true) { return this.paint(x, y, type === 'spawn' ? 'player' : type, record); }
  moveEntity(fromX, fromY, toX, toY, record = true) {
    if (!this.inBounds(fromX, fromY) || !this.inBounds(toX, toY) || (fromX === toX && fromY === toY)) return false;
    const ch = this.charAt(fromX, fromY), target = this.charAt(toX, toY);
    if (!ENTITY_CHARS.has(ch) || target === '#' || ENTITY_CHARS.has(target)) return false;
    if (record) this.pushUndo(); const grid = this.rowsCopy(); grid[fromY][fromX] = under(ch);
    grid[toY][toX] = ch === '$' || ch === '*' ? (isGoal(target) ? '*' : '$') : (isGoal(target) ? '+' : '@');
    this.level.rows = grid.map(row => row.join('')); this.selected = { x: toX, y: toY }; this.changed('拖动实体'); return true;
  }
  resize(cols, rows) {
    if (!this.level) return false;
    cols = clampInt(cols, MIN_COLS, MAX_COLS, this.level.rows[0].length); rows = clampInt(rows, MIN_ROWS, MAX_ROWS, this.level.rows.length);
    if (cols === this.level.rows[0].length && rows === this.level.rows.length) return false;
    this.pushUndo(); const old = this.rowsCopy();
    this.level.rows = Array.from({ length: rows }, (_, y) => Array.from({ length: cols }, (_, x) => old[y]?.[x] || ' ').join(''));
    this.selected = null; this.changed('调整棋盘尺寸'); return true;
  }
  rename(name) {
    const clean = String(name || '').replace(/[\u0000-\u001f]/g, '').slice(0, 24); if (!clean || clean === this.level.name) return false;
    this.pushUndo(); this.level.name = clean; this.changed('重命名蓝图'); return true;
  }
  setHint(hint) {
    const clean = String(hint || '').replace(/[\u0000-\u001f]/g, '').slice(0, 100); if (clean === this.level.hint) return false;
    this.pushUndo(); this.level.hint = clean; this.changed('修改提示'); return true;
  }
  setPar(par) {
    const value = clampInt(par, 1, 9999, this.level.par); if (value === this.level.par) return false;
    this.pushUndo(); this.level.par = value; this.changed('调整标准推动数'); return true;
  }
  setSettings(props) {
    const p = this.level.settings, next = { nodeCap: clampInt(props.nodeCap, 100, 200000, p.nodeCap), animMs: clampInt(props.animMs, 60, 240, p.animMs) };
    if (next.nodeCap === p.nodeCap && next.animMs === p.animMs) return false;
    this.pushUndo(); this.level.settings = next; this.changed('调整求解与动画参数'); return true;
  }
  // Compatibility helper: selecting a crate/player has no extra numeric entity parameters.
  updateSelected() { return false; }
  validate({ search = true, maxNodes = this.level?.settings.nodeCap } = {}) {
    let checked; try { checked = validateLevel(this.level); } catch (error) { return { ok: false, kind: 'schema', message: error.message }; }
    if (!search) return { ok: true, kind: 'schema', message: '数据结构合法；可运行求解验证' };
    const result = solveLevel(checked, { maxNodes });
    if (result.ok) {
      const replay = replayMoves(checked, result.moves);
      return { ok: replay.ok, kind: 'route', message: `找到真实解法：${result.pushCount} 次推动、${result.moves.length} 步，检查 ${result.nodes} 个状态`, moves: result.moves, result };
    }
    return { ok: false, kind: 'cap', message: result.reason, result };
  }

  eventTile(event) {
    const layout = this.callbacks.getLayout?.(); if (!layout) return null;
    const rect = this.canvas.getBoundingClientRect(), px = (event.clientX - rect.left) * this.canvas.width / rect.width, py = (event.clientY - rect.top) * this.canvas.height / rect.height;
    const x = Math.floor((px - layout.x) / layout.cell), y = Math.floor((py - layout.y) / layout.cell);
    return x >= 0 && y >= 0 && x < layout.cols && y < layout.rows ? { x, y } : null;
  }
  onPointerDown(event) {
    if (!this.active || !this.level || (event.button !== 0 && event.button !== 2)) return;
    const tile = this.eventTile(event); if (!tile) return; event.preventDefault(); this.hover = tile;
    try { this.canvas.setPointerCapture(event.pointerId); } catch { /* Optional. */ }
    const tool = event.button === 2 ? 'erase' : this.tool;
    if (tool === 'select') {
      this.selected = this.entityAt(tile.x, tile.y) ? tile : null; this.callbacks.onSelect?.(this.selectedEntity());
      if (this.selected) this.drag = { start: tile, original: this.snapshot(), moved: false, pointerId: event.pointerId }; return;
    }
    this.stroke = { tool, last: tile, changed: false, before: this.snapshot(), pointerId: event.pointerId }; this.applyStroke(tile.x, tile.y);
  }
  applyTool(tool, x, y, record = false) { return this.paint(x, y, tool, record); }
  applyStroke(x, y) {
    const s = this.stroke; if (!s) return false; const changed = this.applyTool(s.tool, x, y, false);
    if (changed && !s.changed) { this.undoStack.push(s.before); if (this.undoStack.length > 60) this.undoStack.shift(); this.redoStack = []; s.changed = true; this.changed('完成首笔编辑'); }
    return changed;
  }
  onPointerMove(event) {
    if (!this.active || !this.level) return; const tile = this.eventTile(event); this.hover = tile;
    if ((this.drag || this.stroke) && event.buttons === 0) { this.onPointerUp(event); return; }
    if (!tile) return;
    if (this.drag && event.pointerId === this.drag.pointerId) {
      const d = this.drag;
      if (d.start.x !== tile.x || d.start.y !== tile.y) {
        const ch = this.charAt(d.start.x, d.start.y), target = this.charAt(tile.x, tile.y);
        const canMove = ENTITY_CHARS.has(ch) && target !== '#' && !ENTITY_CHARS.has(target);
        if (canMove) {
          if (!d.moved) { this.undoStack.push(d.original); if (this.undoStack.length > 60) this.undoStack.shift(); this.redoStack = []; }
          if (this.moveEntity(d.start.x, d.start.y, tile.x, tile.y, false)) { d.start = tile; d.moved = true; }
        }
      }
    } else if (this.stroke && event.pointerId === this.stroke.pointerId) {
      const s = this.stroke; if (tile.x !== s.last.x || tile.y !== s.last.y) { this.applyStroke(tile.x, tile.y); s.last = tile; }
    }
  }
  cancelPointer() { this.stroke = null; this.drag = null; this.hover = null; }
  onPointerUp(event) {
    if (this.stroke && event.pointerId === this.stroke.pointerId) this.stroke = null;
    if (this.drag && event.pointerId === this.drag.pointerId) {
      if (!this.drag.moved && this.undoStack[this.undoStack.length - 1] === this.drag.original) this.undoStack.pop();
      if (!this.drag.moved) this.changed('选择实体'); this.drag = null;
    }
    try { this.canvas.releasePointerCapture(event.pointerId); } catch { /* No capture. */ }
  }
}
