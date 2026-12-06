// Leapforge Workshop — declarative blueprint builder shared by the level table and the authoring scripts.
// Pure data helpers only: no DOM, no solver. Waypoint routes are author-time metadata and never enter a share code.
import { COLS, ROWS, DEFAULT_PHYSICS, validateLevel } from './physics.js';

export const SLOPE_UP = '/';
export const SLOPE_DOWN = String.fromCharCode(92);

export class Blueprint {
  constructor(index, name, hint, physics = {}) {
    this.index = index; this.name = name; this.hint = hint;
    this.physics = { ...DEFAULT_PHYSICS, ...physics };
    this.tiles = Array.from({ length: ROWS }, () => Array(COLS).fill('.'));
    this.entities = [];
  }
  set(x, y, ch) { this.tiles[y][x] = ch; return this; }
  fill(x0, y0, x1, y1, ch) {
    for (let y = Math.max(0, y0); y <= Math.min(ROWS - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(COLS - 1, x1); x++) this.tiles[y][x] = ch;
    return this;
  }
  clear(x0, y0, x1, y1) { return this.fill(x0, y0, x1, y1, '.'); }
  /** Solid floor across the whole width with its walkable surface at row `top` (default: the classic two-row ground). */
  ground(top = 20, ch = '#') { return this.fill(0, top, COLS - 1, ROWS - 1, ch); }
  /** Bottomless pit: removes every tile from row `top` down between x0..x1. */
  pit(x0, x1, top = 19) { return this.clear(x0, top, x1, ROWS - 1); }
  /** One-tile-thick solid ledge whose walkable surface is row `y`. */
  ledge(x0, x1, y, ch = '#') { return this.fill(x0, y, x1, y, ch); }
  /** Solid block from (x0,y0) to (x1,y1) inclusive. */
  block(x0, y0, x1, y1, ch = '#') { return this.fill(x0, y0, x1, y1, ch); }
  /** Wall column standing on the ground with its top surface `h` cells above ground level. */
  column(x, h, ch = '#') { return this.fill(x, 20 - h, x, 19, ch); }
  /** Full-height wall from the top of the grid down to the ground. */
  fullWall(x, ch = '#') { return this.fill(x, 0, x, 19, ch); }
  /** One-way platform at row `y`. */
  oneway(x0, x1, y) { return this.fill(x0, y, x1, y, '='); }
  /** A hill made of two slopes with a flat plateau; walkable surface rises by one cell. */
  hill(x, width = 4) {
    this.set(x, 19, SLOPE_UP); this.fill(x + 1, 19, x + width, 19, '#'); this.set(x + width + 1, 19, SLOPE_DOWN);
    return this;
  }
  /** Successive wall columns of the given heights. */
  stairs(x, heights, ch = '#') { heights.forEach((h, i) => this.column(x + i, h, ch)); return this; }
  ent(type, x, y, extra = {}) { this.entities.push({ type, x, y, ...extra }); return this; }
  /** Put a unique entity type (spawn, goal, portalA/B) at a new spot, replacing the previous one. */
  place(type, x, y, extra = {}) { this.entities = this.entities.filter(e => e.type !== type); return this.ent(type, x, y, extra); }
  spawn(x, y) { return this.ent('spawn', x, y); }
  goal(x, y) { return this.ent('goal', x, y); }
  spikes(x0, x1, y) { for (let x = x0; x <= x1; x++) this.ent('spike', x, y); return this; }
  spring(x, y, power = 680) { return this.ent('spring', x, y, { power }); }
  enemy(x, y, dir = 1, range = 2) { return this.ent('enemy', x, y, { dir, range }); }
  portals(ax, ay, bx, by) { this.ent('portalA', ax, ay); return this.ent('portalB', bx, by); }
  build() {
    return validateLevel({
      v: 1, id: `official-${String(this.index).padStart(2, '0')}`, name: this.name, hint: this.hint,
      tiles: this.tiles.map(row => row.join('')), entities: this.entities, physics: this.physics
    });
  }
}

export function blueprint(index, name, hint, physics) { return new Blueprint(index, name, hint, physics); }

// ---- Waypoint sugar. A waypoint is a cell rect the route must pass in order; "standing" waypoints also
// require the player to be grounded inside it, so an accidental fly-over never counts as progress. ----
/** Standing anywhere on the surface of a ledge whose top row is `y` (so the player's body is in row y-1). */
export const stand = (x0, y, w = 1) => ({ x: x0, y: y - 1, w, h: 1, grounded: true });
/** Standing inside the given cell rect. */
export const at = (x, y, w = 1, h = 1) => ({ x, y, w, h, grounded: true });
/** Passing through the rect, airborne or not (springs, portals, mid-air targets). */
export const air = (x, y, w = 1, h = 1) => ({ x, y, w, h, grounded: false });
/** Just after bouncing off the spring that sits in cell (x,y): satisfied the moment a spring bounce fires, so a plain
 * jump past the spring never counts as "used the lift". Author-time metadata only (the solver reads `bounce`). */
export const overSpring = (x, y) => ({ x: x - 1, y: y - 4, w: 4, h: 1, grounded: false, bounce: true });
/** Where the player appears after a portal teleport: centred on the exit cell, feet on the floor below it. */
export const exitPortal = (x, y) => air(x, y, 1, 2);

// ---- Floor kit. A floor is a list of solid spans [x0, x1]; on the ground floor the gaps between the spans are pits. ----
/** Spans from alternating zone/gap widths: spans(0, [9, 3, 4, 3, 20]) = solid 0–8, gap 9–11, solid 12–15, gap 16–18, solid 19–38. */
export const spans = (start, seq) => {
  const out = []; let x = start;
  seq.forEach((n, i) => { if (i % 2 === 0) out.push([x, x + n - 1]); x += n; });
  return out;
};
const width = s => s[1] - s[0] + 1;
const byX = list => list.slice().sort((a, c) => a[0] - c[0]);
/** Ground-floor pits in the gaps between the spans, and between the last span and the right edge. */
export function pits(b, list) {
  let prev = 0;
  for (const s of byX(list)) { if (s[0] > prev) b.pit(prev, s[0] - 1); prev = s[1] + 1; }
  if (prev < COLS) b.pit(prev, COLS - 1);
}
/** A one-tile ledge for every span, walkable surface at row `y`. */
export function ledges(b, list, y) { for (const s of list) b.ledge(s[0], s[1], y); }
/** Spikes along `row` across every [x0, x1] strip. */
export function spikeStrips(b, row, strips) { for (const [x0, x1] of strips) b.spikes(x0, x1, row); }
/** Standing on every cell of every span after the first: the hops of a floor walked left to right. The whole span
 * is the landing zone, so the waypoint never constrains the player tighter than the terrain does. */
export const ltr = (list, row) => byX(list).slice(1).map(s => at(s[0], row, width(s)));
/** The same floor walked right to left; the rightmost span is the landing, so it is not a hop. */
export const rtl = (list, row) => byX(list).slice(0, -1).reverse().map(s => at(s[0], row, width(s)));
/**
 * Two-storey shell plus its route: the ground floor is walked left→right, a spring at (36,19) lifts to the upper
 * floor (one-tile ledges, surface row 14), which is walked right→left to a goal at its left end behind a wall
 * block, so the last gap cannot be jumped over.
 */
export function twoStorey(b, lower, upper) {
  pits(b, lower); b.spring(36, 19, 760); ledges(b, upper, 14);
  b.block(0, 12, 0, 13); b.place('goal', 1, 13);
  const last = byX(upper).slice(-1)[0];
  return [...ltr(lower, 19), at(34, 19, 2), overSpring(36, 19), at(last[0], 13, width(last)), ...rtl(upper, 13)];
}
