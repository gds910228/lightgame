// Independent editor state: placement, hit-testing, dragging, parameters and history.
import { WIDTH, HEIGHT, COMPONENT_TYPES, cloneLevel, validateLevel, simulateMachine } from './physics.js';

const TOOLS = new Set(['select', 'erase', ...COMPONENT_TYPES]);
const PREFIX = { source: 'S', ramp: 'R', gear: 'G', belt: 'B', trigger: 'T', light: 'L', target: 'X', bin: 'N', gate: 'D' };
const NAMES = { source: '弹珠源', ramp: '斜坡', gear: '齿轮', belt: '传送带', trigger: '触发器', light: '点灯目标', target: '靶心目标', bin: '运输箱目标', gate: '频道闸门' };
const clamp = (v, a, b, fallback) => Number.isFinite(Number(v)) ? Math.max(a, Math.min(b, Number(v))) : fallback;
const int = (v, a, b, fallback) => Math.round(clamp(v, a, b, fallback));
const snap = v => Math.round(v / 5) * 5;
function segmentEnds(c) {
  const a = c.angle * Math.PI / 180, dx = Math.cos(a) * c.length / 2, dy = Math.sin(a) * c.length / 2;
  return [c.x - dx, c.y - dy, c.x + dx, c.y + dy];
}
function pointSegmentDistance(x, y, c) {
  const [ax, ay, bx, by] = segmentEnds(c), dx = bx - ax, dy = by - ay;
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - (ax + dx * t), y - (ay + dy * t));
}

export class MarbleEditor {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas; this.callbacks = callbacks; this.level = null;
    this.tool = 'select'; this.selected = -1; this.hover = null; this.active = false;
    this.undoStack = []; this.redoStack = []; this.drag = null; this.pointerBound = true; this.immediate = false;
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
  setActive(active) { this.active = !!active; if (!active) { this.drag = null; this.hover = null; } }
  setTool(tool) { if (!TOOLS.has(tool)) return false; this.tool = tool; if (tool !== 'select') this.selected = -1; this.callbacks.onSelect?.(null); return true; }
  setImmediateTest(value) { this.immediate = !!value; return this.immediate; }
  load(level) {
    this.level = validateLevel(cloneLevel(level)); this.undoStack = []; this.redoStack = []; this.selected = -1; this.drag = null;
    this.changed('载入机关', false); return this.level;
  }
  snapshot() { return cloneLevel(this.level); }
  selectedComponent() { return this.level?.components[this.selected] || null; }
  pushUndo() {
    this.undoStack.push(this.snapshot()); if (this.undoStack.length > 60) this.undoStack.shift(); this.redoStack = [];
  }
  changed(label = '', requestValidation = true) {
    this.callbacks.onChange?.(this.level, label);
    if (requestValidation && this.immediate && label !== '拖动构件') this.callbacks.onValidate?.();
  }
  undo() {
    if (!this.undoStack.length) return false; this.redoStack.push(this.snapshot()); this.level = this.undoStack.pop(); this.selected = -1;
    this.changed('撤销'); return true;
  }
  redo() {
    if (!this.redoStack.length) return false; this.undoStack.push(this.snapshot()); this.level = this.redoStack.pop(); this.selected = -1;
    this.changed('重做'); return true;
  }
  uniqueId(type) {
    const p = PREFIX[type]; let n = 1;
    while (this.level.components.some(c => c.id === `${p}${n}`)) n++;
    return `${p}${n}`;
  }
  defaults(type, x, y) {
    const id = this.uniqueId(type), firstBelt = this.level.components.find(c => c.type === 'belt');
    const actuator = this.level.components.find(c => c.type === 'light' && c.channel === 'A') || this.level.components.find(c => ['light', 'belt', 'gate'].includes(c.type));
    const base = { id, type, x: snap(x), y: snap(y) };
    if (type === 'source') return { ...base, vx: 28, vy: 0 };
    if (type === 'ramp') return { ...base, length: 160, angle: 15 };
    if (type === 'gear') return { ...base, r: 28, speed: 2.4, dir: 1, angle: 0, link: firstBelt?.id || '' };
    if (type === 'belt') return { ...base, length: 180, angle: 0, speed: 100, dir: 1, channel: '' };
    if (type === 'trigger') return { ...base, r: 16, channel: actuator?.channel || 'A', link: actuator?.id || '' };
    if (type === 'light') return { ...base, r: 18, channel: 'A' };
    if (type === 'target') return { ...base, r: 26 };
    if (type === 'bin') return { ...base, w: 90, h: 80, hold: 20 };
    return { ...base, length: 90, angle: 90, channel: 'A' };
  }
  count(type) { return this.level.components.filter(c => c.type === type).length; }
  place(type, x, y, record = true) {
    if (!this.level || !COMPONENT_TYPES.includes(type) || !Number.isFinite(x) || !Number.isFinite(y)) return false;
    if (x < 0 || x > WIDTH || y < 0 || y > HEIGHT || this.level.components.length >= 120) return false;
    const caps = { source: 8, ramp: 40, gear: 20, belt: 20, trigger: 20, light: 12, target: 12, bin: 12, gate: 12 };
    if (this.count(type) >= caps[type]) return false;
    const component = this.defaults(type, x, y);
    if (!this.insideBounds(component)) return false;
    if (record) this.pushUndo(); this.level.components.push(component); this.selected = this.level.components.length - 1;
    this.changed(`放置${NAMES[type]}`); return true;
  }
  insideBounds(c) {
    if (['ramp', 'belt', 'gate'].includes(c.type)) {
      const [ax, ay, bx, by] = segmentEnds(c); return Math.min(ax, bx) >= -20 && Math.max(ax, bx) <= WIDTH + 20 && Math.min(ay, by) >= -20 && Math.max(ay, by) <= HEIGHT + 20;
    }
    const rx = c.type === 'bin' ? c.w / 2 : c.r || 10, ry = c.type === 'bin' ? c.h / 2 : c.r || 10;
    return c.x - rx >= -20 && c.x + rx <= WIDTH + 20 && c.y - ry >= -20 && c.y + ry <= HEIGHT + 20;
  }
  hitTest(x, y) {
    if (!this.level) return -1;
    for (let i = this.level.components.length - 1; i >= 0; i--) {
      const c = this.level.components[i]; let hit = false;
      if (['ramp', 'belt', 'gate'].includes(c.type)) hit = pointSegmentDistance(x, y, c) <= 13;
      else if (c.type === 'bin') hit = Math.abs(x - c.x) <= c.w / 2 + 7 && Math.abs(y - c.y) <= c.h / 2 + 7;
      else hit = Math.hypot(x - c.x, y - c.y) <= (c.r || 14) + 9;
      if (hit) return i;
    }
    return -1;
  }
  deleteAt(x, y, record = true) {
    const index = this.hitTest(x, y); if (index < 0) return false; return this.delete(index, record);
  }
  delete(index, record = true) {
    const c = this.level?.components[index]; if (!c) return false;
    if (record) this.pushUndo(); this.level.components.splice(index, 1); this.selected = -1;
    for (const other of this.level.components) {
      if ((other.type === 'gear' || other.type === 'trigger') && other.link === c.id) other.link = '';
    }
    this.changed(`删除${NAMES[c.type]}`); return true;
  }
  move(index, x, y, record = true) {
    const c = this.level?.components[index]; if (!c || !Number.isFinite(x) || !Number.isFinite(y)) return false;
    const next = { ...c, x: snap(x), y: snap(y) }; if (!this.insideBounds(next)) return false;
    if (c.x === next.x && c.y === next.y) return false;
    if (record) this.pushUndo(); this.level.components[index] = next; this.selected = index; this.changed('拖动构件'); return true;
  }
  rotateSelected(delta = 15) {
    const c = this.selectedComponent(); if (!c || !['ramp', 'gear', 'belt'].includes(c.type)) return false;
    const limit = c.type === 'ramp' ? 75 : c.type === 'belt' ? 35 : 180;
    const nextAngle = clamp(c.angle + delta, -limit, limit, c.angle); if (nextAngle === c.angle) return false;
    return this.updateSelected({ angle: nextAngle });
  }
  updateSelected(props) {
    const c = this.selectedComponent(); if (!c || !props || typeof props !== 'object') return false;
    const next = { ...c };
    const number = (key, a, b) => { if (props[key] !== undefined) next[key] = clamp(props[key], a, b, c[key]); };
    if (props.x !== undefined) next.x = snap(Number(props.x)); if (props.y !== undefined) next.y = snap(Number(props.y));
    if (c.type === 'source') { number('vx', -320, 320); number('vy', -240, 320); }
    if (c.type === 'ramp') { number('length', 24, 420); number('angle', -75, 75); }
    if (c.type === 'gear') { number('r', 12, 48); number('speed', .2, 8); number('angle', -180, 180); if (props.dir !== undefined) next.dir = Number(props.dir) < 0 ? -1 : 1; if (props.link !== undefined) next.link = String(props.link); }
    if (c.type === 'belt') { number('length', 40, 420); number('angle', -35, 35); number('speed', 10, 240); if (props.dir !== undefined) next.dir = Number(props.dir) < 0 ? -1 : 1; if (props.channel !== undefined) next.channel = String(props.channel).toUpperCase(); }
    if (c.type === 'trigger') { number('r', 8, 30); if (props.channel !== undefined) next.channel = String(props.channel).toUpperCase(); if (props.link !== undefined) next.link = String(props.link); }
    if (c.type === 'light') { number('r', 10, 32); if (props.channel !== undefined) next.channel = String(props.channel).toUpperCase(); }
    if (c.type === 'target') number('r', 12, 42);
    if (c.type === 'bin') { number('w', 42, 150); number('h', 36, 120); if (props.hold !== undefined) next.hold = int(props.hold, 6, 180, c.hold); }
    if (c.type === 'gate') { number('length', 30, 220); number('angle', -180, 180); if (props.channel !== undefined) next.channel = String(props.channel).toUpperCase(); }
    if (!this.insideBounds(next) || JSON.stringify(next) === JSON.stringify(c)) return false;
    this.pushUndo(); this.level.components[this.selected] = next; this.changed('调整构件参数'); return true;
  }
  setSettings(props) {
    if (!this.level) return false; const old = this.level.settings;
    const next = {
      gravity: int(props.gravity, 300, 1400, old.gravity), speed: clamp(props.speed, .5, 1.5, old.speed),
      maxFrames: int(props.maxFrames, 60, 3600, old.maxFrames), marbleLimit: int(props.marbleLimit, 1, 12, old.marbleLimit)
    };
    if (JSON.stringify(next) === JSON.stringify(old)) return false; this.pushUndo(); this.level.settings = next; this.changed('调整全局参数'); return true;
  }
  rename(name) {
    const clean = String(name || '').replace(/[\u0000-\u001f]/g, '').slice(0, 24); if (!clean.trim() || clean === this.level.name) return false;
    this.pushUndo(); this.level.name = clean; this.changed('重命名机关'); return true;
  }
  setHint(hint) {
    const clean = String(hint || '').replace(/[\u0000-\u001f]/g, '').slice(0, 90); if (clean === this.level.hint) return false;
    this.pushUndo(); this.level.hint = clean; this.changed('修改提示'); return true;
  }
  validate({ simulate = true, maxFrames } = {}) {
    let checked;
    try { checked = validateLevel(this.level); }
    catch (error) { return { ok: false, kind: 'schema', status: 'invalid', message: `蓝图结构错误：${error.message}` }; }
    if (!simulate) return { ok: true, kind: 'schema', status: 'valid', message: '结构、边界、id 与引用均合法；尚未运行物理验证。' };
    const result = simulateMachine(checked, maxFrames ? { maxFrames } : {});
    if (result.status === 'win' && result.requiredEventsSatisfied) return { ok: true, kind: 'simulation', status: 'win', message: `真实物理验证通过：${result.frames} 帧完成 ${Object.keys(result.goalFrames).length} 个目标，事件链完整。`, result };
    if (result.status === 'win') return { ok: false, kind: 'events', status: 'fail', message: '目标虽完成，但必需接触事件未全部出现；请检查构件是否只是装饰。', result };
    if (result.status === 'timeout') return { ok: false, kind: 'cap', status: 'timeout', message: `运行 ${result.frames} 帧后仍未完成。超时不等于数学上的不可解证明；可调整布局或提高帧上限再试。`, result };
    return { ok: false, kind: 'physics', status: 'fail', message: `物理验证失败：${result.reason}。请检查斜坡、齿轮、皮带与目标衔接。`, result };
  }
  eventPoint(event) {
    const rect = this.canvas.getBoundingClientRect(), x = (event.clientX - rect.left) * this.canvas.width / rect.width, y = (event.clientY - rect.top) * this.canvas.height / rect.height;
    return { x, y, inside: x >= 0 && x <= this.canvas.width && y >= 0 && y <= this.canvas.height };
  }
  onPointerDown(event) {
    if (!this.active || !this.level || (event.button !== 0 && event.button !== 2)) return;
    const p = this.eventPoint(event); if (!p.inside) return; event.preventDefault();
    try { this.canvas.setPointerCapture(event.pointerId); } catch { /* Optional on synthetic/legacy pointers. */ }
    const tool = event.button === 2 ? 'erase' : this.tool;
    if (tool === 'select') {
      const index = this.hitTest(p.x, p.y); this.selected = index; this.callbacks.onSelect?.(this.selectedComponent());
      if (index >= 0) {
        const c = this.level.components[index]; this.drag = { index, pointerId: event.pointerId, dx: p.x - c.x, dy: p.y - c.y, original: this.snapshot(), moved: false };
      }
      return;
    }
    if (tool === 'erase') this.deleteAt(p.x, p.y); else this.place(tool, p.x, p.y);
  }
  onPointerMove(event) {
    if (!this.active || !this.level) return; const p = this.eventPoint(event); this.hover = p.inside ? { x: snap(p.x), y: snap(p.y) } : null;
    if (!this.drag || event.pointerId !== this.drag.pointerId) return;
    if (event.buttons === 0) { this.onPointerUp(event); return; }
    if (!p.inside) return;
    const d = this.drag, c = this.level.components[d.index]; if (!c) return;
    const next = { ...c, x: snap(p.x - d.dx), y: snap(p.y - d.dy) }; if (!this.insideBounds(next)) return;
    if (next.x === c.x && next.y === c.y) return;
    if (!d.moved) { this.undoStack.push(d.original); if (this.undoStack.length > 60) this.undoStack.shift(); this.redoStack = []; d.moved = true; }
    this.level.components[d.index] = next; this.changed('拖动构件', false);
  }
  onPointerUp(event) {
    if (this.drag && event.pointerId === this.drag.pointerId) { this.drag = null; this.callbacks.onSelect?.(this.selectedComponent()); if (this.immediate) this.callbacks.onValidate?.(); }
    try { this.canvas.releasePointerCapture(event.pointerId); } catch { /* No capture to release. */ }
  }
}
