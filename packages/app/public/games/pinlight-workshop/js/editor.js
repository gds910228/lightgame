// Independent blueprint editor state and bounded same-engine validation.
import { WIDTH, HEIGHT, COMPONENT_TYPES, TYPE_NAMES, cloneTable, validateSchema, validateTable } from './physics.js';
const TOOLS = new Set(['select', 'erase', ...COMPONENT_TYPES]);
const PREFIX = { flipper: 'F', launcher: 'L', kicker: 'K', ring: 'R', gate: 'G', bumper: 'B', target: 'T', wall: 'W', drain: 'D' };
const CAPS = { flipper: 4, launcher: 2, kicker: 12, ring: 12, gate: 12, bumper: 20, target: 16, wall: 48, drain: 4 };
const clamp = (v, a, b, fallback) => Number.isFinite(Number(v)) ? Math.max(a, Math.min(b, Number(v))) : fallback;
const int = (v, a, b, fallback) => Math.round(clamp(v, a, b, fallback));
const snap = v => Math.round(v / 5) * 5;
function ends(c, angle = c.angle) {
  const a = angle * Math.PI / 180;
  if (c.type === 'flipper') return [c.x, c.y, c.x + Math.cos(a) * c.length, c.y + Math.sin(a) * c.length];
  const dx = Math.cos(a) * c.length / 2, dy = Math.sin(a) * c.length / 2;
  return [c.x - dx, c.y - dy, c.x + dx, c.y + dy];
}
function segmentDistance(x, y, c) {
  const [ax, ay, bx, by] = ends(c), dx = bx - ax, dy = by - ay;
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / Math.max(1e-9, dx * dx + dy * dy)));
  return Math.hypot(x - (ax + dx * t), y - (ay + dy * t));
}

export class PinlightEditor {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas; this.callbacks = callbacks; this.level = null; this.tool = 'select'; this.selected = -1;
    this.hover = null; this.active = false; this.undoStack = []; this.redoStack = []; this.drag = null; this.immediate = false;
    this.bindPointer();
  }
  bindPointer() {
    this.canvas.addEventListener('pointerdown', e => this.onPointerDown(e));
    this.canvas.addEventListener('pointermove', e => this.onPointerMove(e));
    this.canvas.addEventListener('pointerup', e => this.onPointerUp(e));
    this.canvas.addEventListener('pointercancel', e => this.onPointerUp(e));
    window.addEventListener('pointerup', e => this.onPointerUp(e));
    window.addEventListener('pointercancel', e => this.onPointerUp(e));
    window.addEventListener('blur', () => { this.drag = null; this.hover = null; });
    this.canvas.addEventListener('pointerleave', () => { if (!this.drag) this.hover = null; });
    this.canvas.addEventListener('contextmenu', e => { if (this.active) e.preventDefault(); });
  }
  setActive(value) { this.active = !!value; if (!this.active) { this.drag = null; this.hover = null; } }
  setTool(tool) { if (!TOOLS.has(tool)) return false; this.tool = tool; if (tool !== 'select') { this.selected = -1; this.callbacks.onSelect?.(null); } return true; }
  setImmediateTest(value) { this.immediate = !!value; return this.immediate; }
  load(level) { this.level = validateSchema(cloneTable(level)); this.undoStack = []; this.redoStack = []; this.selected = -1; this.drag = null; this.changed('载入弹台', false); return this.level; }
  snapshot() { return cloneTable(this.level); }
  selectedComponent() { return this.level?.components[this.selected] || null; }
  pushUndo() { this.undoStack.push(this.snapshot()); if (this.undoStack.length > 60) this.undoStack.shift(); this.redoStack = []; }
  changed(label = '', validate = true) { this.callbacks.onChange?.(this.level, label); if (validate && this.immediate && label !== '拖动构件') this.callbacks.onValidate?.(); }
  undo() { if (!this.undoStack.length) return false; this.redoStack.push(this.snapshot()); this.level = this.undoStack.pop(); this.selected = -1; this.changed('撤销'); return true; }
  redo() { if (!this.redoStack.length) return false; this.undoStack.push(this.snapshot()); this.level = this.redoStack.pop(); this.selected = -1; this.changed('重做'); return true; }
  uniqueId(type) { const p = PREFIX[type]; let n = 1; while (this.level.components.some(c => c.id === `${p}${n}`)) n++; return `${p}${n}`; }
  defaults(type, x, y) {
    const base = { id: this.uniqueId(type), type, x: snap(x), y: snap(y) };
    if (type === 'flipper') return { ...base, side: x < WIDTH / 2 ? 'left' : 'right', length: 110, rest: x < WIDTH / 2 ? 20 : 160, active: x < WIDTH / 2 ? -27 : 207, spring: 18, power: 180 };
    if (type === 'launcher') return { ...base, angle: -90, power: 900 };
    if (type === 'kicker') return { ...base, length: 95, angle: -25, mode: 'slingshot', power: 360, score: 80 };
    if (type === 'ring') return { ...base, r: 26, angle: -90, score: 250 };
    if (type === 'gate') return { ...base, length: 70, angle: 0, dir: 1 };
    if (type === 'bumper') return { ...base, r: 28, power: 340, score: 100 };
    if (type === 'target') return { ...base, r: 24, score: 250 };
    if (type === 'wall') return { ...base, length: 140, angle: 0, thickness: 8 };
    return { ...base, length: 120, angle: 0 };
  }
  count(type) { return this.level.components.filter(c => c.type === type).length; }
  insideBounds(c) {
    if (['flipper', 'kicker', 'gate', 'wall', 'drain'].includes(c.type)) {
      const angles = [];
      if (c.type === 'flipper') { const steps = Math.max(1, Math.ceil(Math.abs(c.active - c.rest) / 4)); for (let i = 0; i <= steps; i++) angles.push(c.rest + (c.active - c.rest) * i / steps); }
      else angles.push(c.angle);
      for (const angle of angles) { const [ax, ay, bx, by] = ends(c, angle); if (Math.min(ax, bx) < -2 || Math.max(ax, bx) > WIDTH + 2 || Math.min(ay, by) < -2 || Math.max(ay, by) > HEIGHT + 2) return false; }
      return true;
    }
    const r = c.r || 14; return c.x - r >= -2 && c.x + r <= WIDTH + 2 && c.y - r >= -2 && c.y + r <= HEIGHT + 2;
  }
  place(type, x, y, record = true) {
    if (!this.level || !COMPONENT_TYPES.includes(type) || !Number.isFinite(x) || !Number.isFinite(y) || x < 0 || x > WIDTH || y < 0 || y > HEIGHT) return false;
    if (this.level.components.length >= 100 || this.count(type) >= CAPS[type]) return false;
    const c = this.defaults(type, x, y); if (!this.insideBounds(c)) return false;
    if (record) this.pushUndo(); this.level.components.push(c); this.selected = this.level.components.length - 1; this.changed(`放置${TYPE_NAMES[type]}`); this.callbacks.onSelect?.(c); return true;
  }
  hitTest(x, y) {
    if (!this.level) return -1;
    for (let i = this.level.components.length - 1; i >= 0; i--) {
      const c = this.level.components[i];
      const hit = ['flipper', 'kicker', 'gate', 'wall', 'drain'].includes(c.type) ? segmentDistance(x, y, c) < 14 : Math.hypot(x - c.x, y - c.y) < (c.r || 15) + 10;
      if (hit) return i;
    }
    return -1;
  }
  deleteAt(x, y, record = true) { const i = this.hitTest(x, y); return i < 0 ? false : this.delete(i, record); }
  delete(index, record = true) {
    const c = this.level?.components[index]; if (!c) return false;
    if (record) this.pushUndo(); this.level.components.splice(index, 1); this.selected = -1; this.changed(`删除${TYPE_NAMES[c.type]}`); this.callbacks.onSelect?.(null); return true;
  }
  move(index, x, y, record = true) {
    const c = this.level?.components[index]; if (!c || !Number.isFinite(x) || !Number.isFinite(y)) return false;
    const next = { ...c, x: snap(x), y: snap(y) }; if (!this.insideBounds(next) || (next.x === c.x && next.y === c.y)) return false;
    if (record) this.pushUndo(); this.level.components[index] = next; this.selected = index; this.changed('拖动构件'); return true;
  }
  rotateSelected(delta = 15) {
    const c = this.selectedComponent(); if (!c || c.type === 'bumper' || c.type === 'target') return false;
    if (c.type === 'flipper') {
      const rest = clamp(c.rest + delta, -210, 210, c.rest), active = clamp(c.active + delta, -210, 210, c.active);
      return this.updateSelected({ rest, active });
    }
    const limit = c.type === 'launcher' ? 175 : 180, next = clamp(c.angle + delta, -limit, limit, c.angle);
    return this.updateSelected({ angle: c.type === 'launcher' ? Math.min(-5, next) : next });
  }
  updateSelected(props) {
    const c = this.selectedComponent(); if (!c || !props || typeof props !== 'object') return false;
    const next = { ...c }, num = (key, a, b, integer = false) => { if (props[key] !== undefined) next[key] = integer ? int(props[key], a, b, c[key]) : clamp(props[key], a, b, c[key]); };
    if (props.x !== undefined) next.x = snap(Number(props.x)); if (props.y !== undefined) next.y = snap(Number(props.y));
    if (c.type === 'flipper') { if (props.side !== undefined) next.side = props.side === 'right' ? 'right' : 'left'; num('length', 60, 170); num('rest', -210, 210); num('active', -210, 210); num('spring', 4, 32); num('power', 0, 500); }
    if (c.type === 'launcher') { num('angle', -175, -5); num('power', 250, 1200); }
    if (c.type === 'kicker') { num('length', 35, 220); num('angle', -180, 180); if (props.mode !== undefined) next.mode = props.mode === 'kicker' ? 'kicker' : 'slingshot'; num('power', 50, 800); num('score', 0, 5000, true); }
    if (c.type === 'ring') { num('r', 14, 48); num('angle', -180, 180); num('score', 1, 5000, true); }
    if (c.type === 'gate') { num('length', 30, 220); num('angle', -180, 180); if (props.dir !== undefined) next.dir = Number(props.dir) < 0 ? -1 : 1; }
    if (c.type === 'bumper') { num('r', 14, 48); num('power', 50, 800); num('score', 1, 5000, true); }
    if (c.type === 'target') { num('r', 12, 42); num('score', 1, 5000, true); }
    if (c.type === 'wall') { num('length', 25, 850); num('angle', -180, 180); num('thickness', 2, 20); }
    if (c.type === 'drain') { num('length', 30, 300); num('angle', -180, 180); }
    if (!this.insideBounds(next) || JSON.stringify(next) === JSON.stringify(c)) return false;
    this.pushUndo(); this.level.components[this.selected] = next; this.changed('调整构件参数'); return true;
  }
  setSettings(props) {
    if (!this.level) return false; const old = this.level.settings;
    const next = {
      gravity: int(props.gravity, 200, 1400, old.gravity), balls: int(props.balls, 1, 6, old.balls),
      goalScore: int(props.goalScore, 0, 200000, old.goalScore), goalRings: int(props.goalRings, 0, 12, old.goalRings), goalTargets: int(props.goalTargets, 0, 16, old.goalTargets),
      comboWindow: int(props.comboWindow, 30, 360, old.comboWindow), comboCap: int(props.comboCap, 1, 8, old.comboCap), maxFrames: int(props.maxFrames, 120, 3600, old.maxFrames)
    };
    if (JSON.stringify(next) === JSON.stringify(old)) return false; this.pushUndo(); this.level.settings = next; this.changed('调整全局参数'); return true;
  }
  rename(name) { const clean = String(name || '').replace(/[\u0000-\u001f]/g, '').slice(0, 24); if (!clean.trim() || clean === this.level.name) return false; this.pushUndo(); this.level.name = clean; this.changed('重命名弹台'); return true; }
  setHint(hint) { const clean = String(hint || '').replace(/[\u0000-\u001f]/g, '').slice(0, 100); if (clean === this.level.hint) return false; this.pushUndo(); this.level.hint = clean; this.changed('修改提示'); return true; }
  validate(options = {}) {
    const result = validateTable(this.level, { maxSamples: options.maxSamples ?? 12, maxFrames: options.maxFrames ?? 700, schemaOnly: options.simulate === false });
    if (result.ok && result.status === 'valid') result.message = '结构、边界、id 与目标设置均合法；尚未运行物理采样。';
    return result;
  }
  eventPoint(event) { const rect = this.canvas.getBoundingClientRect(), x = (event.clientX - rect.left) * this.canvas.width / rect.width, y = (event.clientY - rect.top) * this.canvas.height / rect.height; return { x, y, inside: x >= 0 && x <= this.canvas.width && y >= 0 && y <= this.canvas.height }; }
  onPointerDown(event) {
    if (!this.active || !this.level || (event.button !== 0 && event.button !== 2)) return;
    const p = this.eventPoint(event); if (!p.inside) return; event.preventDefault();
    try { this.canvas.setPointerCapture(event.pointerId); } catch {}
    const tool = event.button === 2 ? 'erase' : this.tool;
    if (tool === 'select') {
      const index = this.hitTest(p.x, p.y); this.selected = index; this.callbacks.onSelect?.(this.selectedComponent());
      if (index >= 0) { const c = this.level.components[index]; this.drag = { index, pointerId: event.pointerId, dx: p.x - c.x, dy: p.y - c.y, original: this.snapshot(), moved: false }; }
      return;
    }
    if (tool === 'erase') this.deleteAt(p.x, p.y); else this.place(tool, p.x, p.y);
  }
  onPointerMove(event) {
    if (!this.active || !this.level) return; const p = this.eventPoint(event); this.hover = p.inside ? { x: snap(p.x), y: snap(p.y) } : null;
    if (!this.drag || event.pointerId !== this.drag.pointerId) return;
    if (event.buttons === 0) { this.onPointerUp(event); return; } if (!p.inside) return;
    const d = this.drag, c = this.level.components[d.index]; if (!c) return;
    const next = { ...c, x: snap(p.x - d.dx), y: snap(p.y - d.dy) }; if (!this.insideBounds(next) || (next.x === c.x && next.y === c.y)) return;
    if (!d.moved) { this.undoStack.push(d.original); if (this.undoStack.length > 60) this.undoStack.shift(); this.redoStack = []; d.moved = true; }
    this.level.components[d.index] = next; this.changed('拖动构件', false);
  }
  onPointerUp(event) {
    if (this.drag && event.pointerId === this.drag.pointerId) { this.drag = null; this.callbacks.onSelect?.(this.selectedComponent()); if (this.immediate) this.callbacks.onValidate?.(); }
    try { this.canvas.releasePointerCapture(event.pointerId); } catch {}
  }
}
