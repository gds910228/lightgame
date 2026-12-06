// Leapforge Workshop — author-time toolkit: waypoint route solver, route clean-up and coin-trail placement.
// Node only. Everything is simulated with the production PlatformWorld; none of this runs in the page.
import { PlatformWorld, compressReference, maskInput, replayReference, expandReference, tileAt } from '../js/physics.js';
import { at, blueprint } from '../js/blueprint.js';

// Right, right+jump, left, left+jump, wait, jump, right+down, left+down, down. Bits: left=1, right=2, jump=4, down=8.
const ACTIONS = [2, 6, 1, 5, 0, 4, 10, 9, 8];
// [quantum frames, node budget, frame budget]: coarse first, finer only when the coarse pass fails.
const PLANS = [[4, 4000, 240], [3, 6000, 300], [2, 9000, 360], [1, 12000, 420]];
function keyOf(w) {
  const p = w.player; let enemies = '';
  for (const e of w.enemies) if (e.alive) enemies += `${Math.round(e.x / 8)},${e.dir};`;
  return `${Math.round(p.x / 4)},${Math.round(p.y / 4)},${Math.round(p.vx / 40)},${Math.round(p.vy / 50)},${p.grounded ? 1 : 0},${w.jumpBuffer > 0 ? 1 : 0},${w.portalCooldown > 0 ? 1 : 0},${enemies}`;
}
// Per-frame masks along root -> node, followed by `mask` repeated `count` times.
function expandPath(node, mask, count) {
  const runs = [];
  for (let cur = node; cur && cur.parent; cur = cur.parent) runs.push([cur.mask, cur.frames - cur.parent.frames]);
  runs.reverse(); runs.push([mask, count]);
  const frames = [];
  for (const [m, n] of runs) for (let i = 0; i < n; i++) frames.push(m);
  return frames;
}

/**
 * Solve one leg: starting from snapshot `snap`, reach `target` ({x,y,w,h,grounded}) alive.
 * Touching the goal door counts as a finished route (the level ends there), never as a dead branch.
 * Returns {ok, frames:[per-frame masks], snap, expanded, completed}.
 */
export function solveLeg(level, snap, target, options = {}) {
  const quantum = options.quantum || 4, maxNodes = options.maxNodes || 4000, maxFrames = options.maxFrames || 240;
  const scratch = new PlatformWorld(level);
  const needGround = target.grounded !== false;
  const reached = w => {
    if (target.bounce) return w.events.some(e => e.type === 'spring');
    const p = w.player, px = p.x + p.w / 2, py = p.y + p.h / 2;
    return px >= target.x * 24 && px < (target.x + (target.w || 1)) * 24 && py >= target.y * 24 && py < (target.y + (target.h || 1)) * 24 && (!needGround || p.grounded);
  };
  if (reached(scratch.restore(snap))) return { ok: true, frames: [], snap, expanded: 0, completed: false };
  const cx = (target.x + (target.w || 1) / 2) * 24, cy = (target.y + (target.h || 1) / 2) * 24;
  // A portal-exit waypoint is reached by walking into the *other* door, which may lie away from the exit.
  // Aim the heuristic at that entrance or the search fights the only path (e.g. exit above and behind).
  const doors = level.entities.filter(e => e.type === 'portalA' || e.type === 'portalB');
  const exitDoor = doors.find(e => Math.abs(e.x - target.x) <= 1 && Math.abs(e.y - target.y) <= 1);
  const entrance = exitDoor && doors.find(e => e !== exitDoor);
  const hx = entrance ? entrance.x * 24 + 12 : cx, hy = entrance ? entrance.y * 24 + 12 : cy;
  const heuristic = w => { const p = w.player; return Math.hypot(p.x + p.w / 2 - hx, p.y + p.h / 2 - hy) / (level.physics.speed / 60); };
  const open = [{ snap, parent: null, mask: 0, frames: 0, cost: 0, rank: heuristic(scratch) }];
  const seen = new Set([keyOf(scratch)]);
  let expanded = 0;
  while (open.length && expanded < maxNodes) {
    let best = 0;
    for (let i = 1; i < open.length; i++) if (open[i].rank < open[best].rank) best = i;
    const node = open.splice(best, 1)[0]; expanded++;
    for (const mask of ACTIONS) {
      scratch.restore(node.snap);
      const input = maskInput(mask);
      let n = 0, completed = false, done = false;
      for (; n < quantum && node.frames + n < maxFrames; n++) {
        scratch.step(input);
        if (scratch.status === 'complete') { n++; completed = true; break; }
        if (scratch.status !== 'playing') break;
        if (reached(scratch)) { n++; done = true; break; }
      }
      if (completed) return { ok: true, frames: expandPath(node, mask, n), snap: scratch.snapshot(), expanded, completed: true };
      if (scratch.status !== 'playing' || n === 0) continue;
      const key = keyOf(scratch);
      if (!done && seen.has(key)) continue;
      seen.add(key);
      const child = { snap: scratch.snapshot(), parent: node, mask, frames: node.frames + n, cost: node.frames + n, rank: 0 };
      if (done) return { ok: true, frames: expandPath(node, mask, n), snap: child.snap, expanded, completed: false };
      // Prefer the way a person plays: extra jump presses and direction flicks are what make a route
      // read badly in the replay and score needlessly low on the jitter metric.
      const newJump = (mask & 4) && !(node.mask & 4);
      child.rank = child.cost + heuristic(scratch) * 1.25 + (mask === 0 ? 3 : 0) + (newJump ? 8 : 0) + (node.parent && mask !== node.mask ? 0.5 : 0);
      open.push(child);
    }
    if (open.length > maxNodes * 4) { open.sort((a, b) => a.rank - b.rank); open.length = maxNodes * 2; }
  }
  return { ok: false, frames: [], snap: null, expanded, completed: false };
}

function toTarget(wp) {
  if (Array.isArray(wp)) return { x: wp[0], y: wp[1], w: wp[2] || 1, h: wp[3] || 1, grounded: true };
  return { x: wp.x, y: wp.y, w: wp.w || 1, h: wp.h || 1, grounded: wp.grounded !== false, bounce: !!wp.bounce };
}

/**
 * Full route through ordered waypoints. Every leg continues from the exact snapshot the previous leg ended on,
 * so enemy phases and momentum carry over; the composed input is re-verified by replayReference afterwards.
 * Returns {ok, ref, frames, legs, replay} or {ok:false, leg, target, legs}.
 */
export function solveRoute(level, waypoints, options = {}) {
  const world = new PlatformWorld(level);
  let snap = world.snapshot();
  const frames = [], legs = [];
  for (let i = 0; i < waypoints.length; i++) {
    const target = toTarget(waypoints[i]);
    let result = null;
    for (const [quantum, maxNodes, maxFrames] of options.plans || PLANS) {
      result = solveLeg(level, snap, target, { quantum, maxNodes, maxFrames });
      if (result.ok) break;
    }
    if (!result.ok) return { ok: false, leg: i, target, frames: frames.length, legs };
    for (const m of result.frames) frames.push(m);
    snap = result.snap;
    legs.push({ target, frames: result.frames.length, expanded: result.expanded });
    if (result.completed) break;
  }
  const ref = compressReference(frames);
  return { ok: true, ref, frames, legs, replay: replayReference(level, ref) };
}

const occupiedKey = (x, y) => `${x},${y}`;
const isEnemy = e => e.type === 'enemy';

/** Terrain and entities of table entry `def` built as official level `index`, plus its author waypoints (goal appended). */
export function shapeLevel(index, def) {
  const b = blueprint(index, def.name, def.hint);
  b.ground(); b.spawn(2, 19); b.goal(38, 19);
  const waypoints = def.make(b);
  const authored = b.build(), goal = authored.entities.find(e => e.type === 'goal');
  return { authored, waypoints: [...waypoints, at(goal.x, goal.y)] };
}

/**
 * Solve the waypoint route on `model`, then clean it: drop spare presses, delay buffered ones to the first
 * supported frame, and centre every press in its own validity window (twice: the first pass can move later
 * landings). The result is the input a careful player would use, and the route the difficulty metric grades.
 */
export function solvePolished(model, waypoints, options = {}) {
  const route = solveRoute(model, waypoints, options);
  if (!route.ok) return { ok: false, route };
  let frames = simplifyRoute(model, route.frames);
  frames = centerJumps(model, groundPresses(model, frames));
  frames = simplifyRoute(model, frames);
  frames = centerJumps(model, frames);
  frames = extendToCompletion(model, frames);
  if (!completesWith(model, frames)) return { ok: false, route, reason: 'cleaned route no longer completes' };
  return { ok: true, route, frames };
}

/**
 * The golden input and the coins of official level `index`. The route is solved on the terrain alone first, so
 * what the difficulty metric grades is the takeoff geometry and not a timing-specific dodge; the patrol bots are
 * then checked against it, and only when they are in the way is the route solved again with them present.
 */
export function buildLevel(index, def, { coins = 8 } = {}) {
  const { authored, waypoints } = shapeLevel(index, def);
  const terrain = { ...authored, entities: authored.entities.filter(e => !isEnemy(e)) };
  let solved = solvePolished(terrain, waypoints), how = 'terrain';
  if (solved.ok && terrain.entities.length !== authored.entities.length && !completesWith(authored, solved.frames)) {
    how = 'with-bots';
    solved = solvePolished(authored, waypoints);
  }
  if (!solved.ok) {
    const leg = solved.route.legs || [];
    return { ok: false, reason: solved.reason || `leg ${solved.route.leg + 1}/${waypoints.length} (${JSON.stringify(solved.route.target)}) has no route after ${leg.reduce((n, l) => n + l.expanded, 0)} nodes` };
  }
  const ref = compressReference(solved.frames), replay = replayReference(authored, ref);
  if (!replay.ok) return { ok: false, reason: `replay with patrol bots: ${replay.reason}` };
  return { ok: true, how, ref, frames: replay.frames, coins: coinTrail(authored, ref, { count: coins, anchors: def.coinAnchors || [] }) };
}

/**
 * Place coins along the route so they trace the intended line and are collected by construction:
 * whenever the player's centre is inside a cell its 16x22 body overlaps that cell's 12x12 coin, so a coin
 * dropped on a cell the centre actually entered is guaranteed to be picked up by the reference input.
 * `anchors` ([x, y] cells the page tests rely on) are placed first when the route passes through them; the rest
 * of `count` is spread along the path. Coins only go to empty cells, never share a cell with another entity, and
 * keep `minGap` cells apart. Returns [{type:'coin',x,y}] (possibly fewer than `count` on a short route).
 */
export function coinTrail(level, ref, { count = 8, minGap = 2, goalRadius = 2, anchors = [] } = {}) {
  const world = new PlatformWorld(level), frames = expandReference(ref), path = [];
  for (const mask of frames) {
    world.step(maskInput(mask));
    if (world.status !== 'playing') break;
    path.push({ px: world.player.x + world.player.w / 2, py: world.player.y + world.player.h / 2 });
  }
  if (path.length < 2) return [];
  let total = 0;
  for (let i = 1; i < path.length; i++) total += Math.hypot(path[i].px - path[i - 1].px, path[i].py - path[i - 1].py);
  const occupied = new Set(level.entities.map(e => occupiedKey(e.x, e.y)));
  const goal = level.entities.find(e => e.type === 'goal'), spawn = level.entities.find(e => e.type === 'spawn');
  const cheb = (a, b, x, y) => Math.max(Math.abs(a - x), Math.abs(b - y));
  const coins = [];
  const eligible = (x, y) => tileAt(level, x, y) === '.' && !occupied.has(occupiedKey(x, y)) &&
    cheb(goal.x, goal.y, x, y) >= goalRadius && cheb(spawn.x, spawn.y, x, y) >= 1 &&
    coins.every(c => cheb(c.x, c.y, x, y) >= minGap);
  for (const [x, y] of anchors) {
    if (!path.some(p => Math.floor(p.px / 24) === x && Math.floor(p.py / 24) === y)) throw new Error(`coin anchor (${x},${y}) is not on the route`);
    if (eligible(x, y)) coins.push({ type: 'coin', x, y });
  }
  const spacing = total / (count - coins.length + 1);
  let next = spacing, travelled = 0;
  for (let i = 1; i < path.length && coins.length < count; i++) {
    travelled += Math.hypot(path[i].px - path[i - 1].px, path[i].py - path[i - 1].py);
    if (travelled < next) continue;
    const x = Math.floor(path[i].px / 24), y = Math.floor(path[i].py / 24);
    if (eligible(x, y)) { coins.push({ type: 'coin', x, y }); next += spacing; }
    else if (travelled >= next + spacing * 0.9) next += spacing; // nothing usable around this spot: skip the slot
  }
  return coins;
}

/**
 * Remove every input the route does not need. Phase A tries to delete each jump press outright (a jump that
 * is held for a few frames and released is one "run"; replacing it by the neighbouring action removes the press).
 * Phase B folds tiny blips of at most `maxBlip` frames into a neighbour. Every change is kept only when the
 * route still finishes, so the result is the simplest input that still completes.
 */
export function simplifyRoute(level, frames, { maxBlip = 3, maxPasses = 60 } = {}) {
  const runs = [];
  for (const mask of frames) { const last = runs[runs.length - 1]; if (last && last[0] === mask) last[1]++; else runs.push([mask, 1]); }
  const expand = list => list.flatMap(([mask, count]) => Array(count).fill(mask));
  const mergeAll = list => { const merged = []; for (const r of list) { const last = merged[merged.length - 1]; if (last && last[0] === r[0]) last[1] += r[1]; else merged.push([r[0], r[1]]); } return merged; };
  const ok = list => completesWith(level, expand(list));
  // Phase A: delete unnecessary jump presses.
  for (let pass = 0; pass < maxPasses; pass++) {
    let changed = false;
    for (let i = 0; i < runs.length && !changed; i++) {
      if (!(runs[i][0] & 4)) continue;
      for (const donor of [runs[i - 1], runs[i + 1]]) {
        if (!donor || (donor[0] & 4)) continue;
        const trial = runs.map(r => [r[0], r[1]]); trial[i][0] = donor[0];
        const merged = mergeAll(trial);
        if (ok(merged)) { runs.length = 0; runs.push(...merged); changed = true; break; }
      }
    }
    if (!changed) break;
  }
  // Phase B: fold short blips.
  for (let pass = 0; pass < maxPasses; pass++) {
    let changed = false;
    for (let i = 1; i < runs.length - 1; i++) {
      if (runs[i][1] > maxBlip || runs[i][0] === runs[i - 1][0]) continue;
      for (const donor of [runs[i - 1], runs[i + 1]]) {
        const trial = runs.map(r => [r[0], r[1]]);
        trial[i][0] = donor[0];
        const merged = [];
        for (const r of trial) { const last = merged[merged.length - 1]; if (last && last[0] === r[0]) last[1] += r[1]; else merged.push([r[0], r[1]]); }
        if (ok(merged)) { runs.length = 0; runs.push(...merged); changed = true; break; }
      }
      if (changed) break;
    }
    if (!changed) break;
  }
  return expand(runs);
}
/**
 * Re-time every jump to the middle of its own validity window. The leg solver is content with *any* working
 * input and, chasing the fewest frames, takes off at the last coyote-frame before each edge — a habit that is
 * needlessly fragile. For each jump press the route is re-simulated with that press shifted earlier/later
 * (everything after it follows in time); the largest contiguous range of shifts that still finishes is the
 * jump's tolerance window, and the press is moved to its centre. The result is the reference a careful player
 * would use, and it is what the jitter metric should be measured on.
 */
export function centerJumps(level, frames, { early = 120, late = 40, passes = 3 } = {}) {
  let f = frames.slice();
  const shiftOK = (a, b, d) => {
    const run = f.slice(a, b), rest = f.slice(0, a).concat(f.slice(b)), at = a + d;
    return at >= 0 && at <= rest.length ? completesWith(level, rest.slice(0, at).concat(run, rest.slice(at))) : false;
  };
  for (let pass = 0; pass < passes; pass++) {
    let changed = false, i = 1;
    while (i < f.length) {
      if (!(f[i] & 4) || (f[i - 1] & 4)) { i++; continue; }
      let j = i; while (j < f.length && (f[j] & 4)) j++;
      let lo = 0, hi = 0;
      while (lo > -early && shiftOK(i, j, lo - 1)) lo--;
      while (hi < late && shiftOK(i, j, hi + 1)) hi++;
      const d = Math.round((lo + hi) / 2);
      if (d) {
        const run = f.slice(i, j), rest = f.slice(0, i).concat(f.slice(j)), at = i + d;
        f = rest.slice(0, at).concat(run, rest.slice(at)); changed = true;
      }
      i = i + d + (j - i);
    }
    if (!changed) break;
  }
  return f;
}

export function completesWith(level, frames) {
  const world = new PlatformWorld(level), last = frames[frames.length - 1] ?? 0;
  for (let i = 0; i < frames.length + 240 && world.status === 'playing'; i++) world.step(maskInput(i < frames.length ? frames[i] : last));
  return world.status === 'complete';
}

/** True when the press at frame `i` fires from support: the player is grounded there, or still inside coyote time. */
function pressSupported(level, f, i) {
  const world = new PlatformWorld(level);
  for (let k = 0; k < i; k++) world.step(maskInput(f[k]));
  return world.player.grounded || world.coyote > 0;
}
const shiftRun = (f, a, b, d) => { const run = f.slice(a, b), rest = f.slice(0, a).concat(f.slice(b)), at = a + d; return at >= 0 && at <= rest.length ? rest.slice(0, at).concat(run, rest.slice(at)) : null; };
/**
 * The leg solver is content to press jump a few frames before landing and let the jump buffer fire it. Such a press
 * depends on *when* the player lands, which is exactly what takeoff noise perturbs, so it would make the route look
 * far more fragile than the terrain is. Every buffered press is therefore delayed to the first supported frame.
 */
export function groundPresses(level, frames, { maxDelay = 16 } = {}) {
  let f = frames.slice(), i = 1;
  while (i < f.length) {
    if (!(f[i] & 4) || (f[i - 1] & 4)) { i++; continue; }
    let end = i; while (end < f.length && (f[end] & 4)) end++;
    if (!pressSupported(level, f, i)) {
      for (let d = 1; d <= maxDelay; d++) {
        const candidate = shiftRun(f, i, end, d);
        if (!candidate || !completesWith(level, candidate) || !pressSupported(level, candidate, i + d)) continue;
        f = candidate; end += d; break;
      }
    }
    i = end + 1;
  }
  return f;
}

/**
 * Keep applying the final action until the level ends, and return the per-frame input up to and including the
 * frame that reaches the goal. The embedded reference must end exactly on completion: the in-game replay and the
 * daily-challenge test both stop stepping when the input runs out.
 */
export function extendToCompletion(level, frames, limit = 720) {
  const world = new PlatformWorld(level), last = frames[frames.length - 1] ?? 0, out = frames.slice();
  for (const mask of frames) { if (world.status !== 'playing') break; world.step(maskInput(mask)); }
  for (let i = 0; i < limit && world.status === 'playing'; i++) { world.step(maskInput(last)); out.push(last); }
  return world.status === 'complete' ? out : frames;
}

/** Replay the reference and report what it proves: completion frame, coins collected, highest standing row. */
export function routeFacts(level) {
  const world = new PlatformWorld(level), frames = expandReference(level.ref);
  let minStandRow = 22;
  for (const mask of frames) {
    world.step(maskInput(mask));
    if (world.player.grounded) minStandRow = Math.min(minStandRow, Math.floor((world.player.y + world.player.h / 2) / 24));
    if (world.status !== 'playing') break;
  }
  return {
    status: world.status, frames: world.frame, coins: world.coinCount, coinTotal: world.coins.length,
    score: world.score, minStandRow, jumps: frames.filter((m, i) => (m & 4) && !(i && frames[i - 1] & 4)).length
  };
}
