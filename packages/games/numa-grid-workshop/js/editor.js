import { blockRegions, defaultBlocks } from './solver.js';
import { defaultSettings } from './share.js';

const clone = (value) => JSON.parse(JSON.stringify(value));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export class NumaEditor {
  constructor(size = 9, onChange = () => {}) {
    this.onChange = onChange;
    this.past = [];
    this.future = [];
    this.selected = 0;
    this.tool = 'clue';
    this.activeRegion = 0;
    this.drag = null;
    this.stroke = null;
    this.draft = this.blank(size);
  }
  blank(size = this.draft?.size ?? 9) {
    const [br, bc] = defaultBlocks(size);
    return {
      size, regions: blockRegions(size, br, bc), givens: Array(size * size).fill(0), solution: null,
      blockRows: br, blockCols: bc,
      settings: defaultSettings(size),
    };
  }
  normalize() {
    if (!this.draft) return;
    const n = this.draft.size, cells = n * n, [br, bc] = defaultBlocks(n);
    this.selected = Number.isInteger(this.selected) ? Math.max(0, Math.min(cells - 1, this.selected)) : 0;
    this.activeRegion = Number.isInteger(this.activeRegion) ? Math.max(0, Math.min(n - 1, this.activeRegion)) : 0;
    if (!Number.isInteger(this.draft.blockRows) || !Number.isInteger(this.draft.blockCols) || this.draft.blockRows * this.draft.blockCols !== n) {
      this.draft.blockRows = br; this.draft.blockCols = bc;
    }
  }
  snapshot() { return clone(this.draft); }
  changed() { this.onChange(this.snapshot()); }
  commit(label, mutation) {
    const before = this.snapshot();
    try { mutation(this.draft); }
    catch (error) { this.draft = before; throw error; }
    this.normalize();
    if (same(before, this.draft)) return false;
    this.past.push({ label, state: before });
    if (this.past.length > 60) this.past.shift();
    this.future.length = 0;
    this.draft.solution = null;
    this.changed();
    return true;
  }
  load(level, { resetHistory = true } = {}) {
    this.draft = clone(level);
    this.draft.solution = Array.isArray(level.solution) ? level.solution.slice() : null;
    this.draft.settings = { ...defaultSettings(level.size), ...(level.settings || {}) };
    this.selected = Number.isInteger(this.selected) ? this.selected : 0;
    this.normalize();
    this.drag = null; this.stroke = null;
    if (resetHistory) { this.past = []; this.future = []; }
    this.changed();
  }
  select(index) {
    if (!Number.isInteger(index) || index < 0 || index >= this.draft.givens.length) return false;
    this.selected = index; this.changed(); return true;
  }
  setTool(tool) {
    if (!['clue', 'region', 'erase'].includes(tool)) throw new Error('编辑工具无效');
    this.tool = tool; this.drag = null; this.stroke = null; this.changed();
  }
  setActiveRegion(id) {
    if (!Number.isInteger(id) || id < 0 || id >= this.draft.size) throw new Error('笔刷区域编号无效');
    this.activeRegion = id; this.changed();
  }
  setClue(index, value) {
    const n = this.draft.size;
    if (!Number.isInteger(index) || index < 0 || index >= n * n) throw new Error('线索格坐标越界');
    if (!Number.isInteger(value) || value < 0 || value > n) throw new Error(`线索必须是 0 到 ${n} 的整数`);
    return this.commit(value ? '放置线索' : '删除线索', (draft) => { draft.givens[index] = value; });
  }
  moveClue(from, to) {
    const cells = this.draft.size ** 2;
    if (![from, to].every((i) => Number.isInteger(i) && i >= 0 && i < cells)) return false;
    if (from === to || !this.draft.givens[from] || this.draft.givens[to]) return false;
    return this.commit('拖移线索', (draft) => { draft.givens[to] = draft.givens[from]; draft.givens[from] = 0; });
  }
  paintCell(index, region = this.activeRegion) {
    const n = this.draft.size;
    if (!Number.isInteger(index) || index < 0 || index >= n * n) return false;
    if (!Number.isInteger(region) || region < 0 || region >= n) throw new Error('区域编号无效');
    return this.commit('绘制区域', (draft) => { if (draft.regions[index] !== region) { draft.regions[index] = region; draft.settings.variant = 'jigsaw'; } });
  }
  configure({ size, blockRows, blockCols, variant } = {}) {
    const nextSize = size ?? this.draft.size;
    if (![4, 6, 9].includes(nextSize)) throw new Error('尺寸必须是 4、6 或 9');
    if (variant && !['block', 'jigsaw'].includes(variant)) throw new Error('区域类型无效');
    if (nextSize !== this.draft.size) {
      return this.commit('调整盘面尺寸', (draft) => {
        const fresh = this.blank(nextSize);
        Object.assign(draft, fresh);
      });
    }
    if (blockRows != null || blockCols != null) {
      const br = blockRows ?? this.draft.blockRows ?? defaultBlocks(nextSize)[0];
      const bc = blockCols ?? this.draft.blockCols ?? defaultBlocks(nextSize)[1];
      if (br * bc !== nextSize || ![4, 6, 9].includes(nextSize)) throw new Error('标准宫的行数×列数必须等于盘面尺寸');
      return this.commit('调整标准宫', (draft) => {
        draft.blockRows = br; draft.blockCols = bc; draft.regions = blockRegions(nextSize, br, bc);
      });
    }
    if (variant) return this.commit('切换区域编辑模式', (draft) => {
      draft.settings.variant = variant;
      if (variant === 'block') draft.regions = blockRegions(nextSize, draft.blockRows, draft.blockCols);
    });
    return false;
  }
  setSettings(patch) {
    return this.commit('调整题目参数', (draft) => {
      if (Object.hasOwn(patch, 'name')) {
        if (typeof patch.name !== 'string' || !patch.name.trim() || [...patch.name].length > 32) throw new Error('题目名称须为 1 到 32 个字符');
        draft.settings.name = patch.name.trim();
      }
      if (Object.hasOwn(patch, 'difficulty')) {
        if (!['tutorial', 'easy', 'medium', 'hard', 'expert', 'custom'].includes(patch.difficulty)) throw new Error('难度参数无效');
        draft.settings.difficulty = patch.difficulty;
      }
      if (Object.hasOwn(patch, 'mistakeLimit')) {
        const value = Number(patch.mistakeLimit);
        if (!Number.isInteger(value) || value < 1 || value > 9) throw new Error('容错次数须为 1 到 9');
        draft.settings.mistakeLimit = value;
      }
      if (Object.hasOwn(patch, 'notes')) {
        if (typeof patch.notes !== 'boolean') throw new Error('笔记开关必须是布尔值');
        draft.settings.notes = patch.notes;
      }
    });
  }
  undo() {
    if (!this.past.length) return false;
    this.future.push({ label: this.past[this.past.length - 1].label, state: this.snapshot() });
    this.draft = this.past.pop().state;
    this.normalize();
    this.drag = null; this.stroke = null; this.changed(); return true;
  }
  redo() {
    if (!this.future.length) return false;
    this.past.push({ label: this.future[this.future.length - 1].label, state: this.snapshot() });
    this.draft = this.future.pop().state;
    this.normalize();
    this.drag = null; this.stroke = null; this.changed(); return true;
  }
  pointerDown(index) {
    this.normalize();
    this.select(index);
    if (this.tool === 'clue' && this.draft.givens[index]) this.drag = { from: index, to: index, active: false };
    else if (this.tool === 'region') {
      this.stroke = { before: this.snapshot(), changed: false };
      if (this.draft.regions[index] !== this.activeRegion) {
        this.draft.regions[index] = this.activeRegion; this.draft.settings.variant = 'jigsaw'; this.draft.solution = null; this.stroke.changed = true; this.changed();
      }
    } else if (this.tool === 'erase') this.setClue(index, 0);
  }
  pointerMove(index) {
    if (this.drag && Number.isInteger(index) && index >= 0 && index < this.draft.givens.length) {
      if (index !== this.drag.from) this.drag.active = true;
      this.drag.to = index; this.selected = index; this.changed();
    }
    if (this.stroke && Number.isInteger(index) && index >= 0 && index < this.draft.givens.length && this.draft.regions[index] !== this.activeRegion) {
      this.draft.regions[index] = this.activeRegion; this.draft.settings.variant = 'jigsaw'; this.draft.solution = null; this.stroke.changed = true; this.selected = index; this.changed();
    }
  }
  pointerUp(index) {
    if (this.drag) {
      const drag = this.drag; this.drag = null;
      if ((drag.active || index !== drag.from) && Number.isInteger(index) && index >= 0 && index < this.draft.givens.length) this.moveClue(drag.from, index);
      else this.changed();
    }
    if (this.stroke) {
      const stroke = this.stroke; this.stroke = null;
      if (stroke.changed) {
        this.past.push({ label: '区域笔刷', state: stroke.before });
        if (this.past.length > 60) this.past.shift();
        this.future.length = 0; this.changed();
      }
    }
  }
  pointerCancel() {
    if (this.stroke) { this.draft = this.stroke.before; this.stroke = null; this.changed(); }
    this.drag = null;
  }
  state() {
    return {
      draft: this.snapshot(), selected: this.selected, tool: this.tool, activeRegion: this.activeRegion,
      past: this.past.length, future: this.future.length,
      dragging: this.drag ? { ...this.drag } : null, painting: !!this.stroke,
    };
  }
}
