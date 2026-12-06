// Difficulty metrics for official blueprints. Every number comes from the production PlatformWorld;
// nothing here is a hand-written estimate.
//
//   mash      — success rate of 15 brainless bots that only hold a direction and pulse jump periodically
//               (they turn around when blocked for 24 frames). High = the level can be cleared by mashing.
//   jitter    — closed-loop success rate of the reference route when every takeoff is fired from a noisy
//               position trigger (see jitterRate). Reported at the reference noise JITTER_AMP.
//   tolerance — the largest takeoff noise (px) at which jitter is still ≥ 0.5: the level's forgiveness
//               radius. Wide takeoff windows → large, tight chains → small. This is the difficulty scalar
//               the act bands are defined on because it is continuous and independent of route encoding.
import { PlatformWorld, maskInput, expandReference } from '../js/physics.js';

export const JITTER_AMP = 24; // ≈ eight running frames: a casual player's takeoff error
export const POLISH_SAMPLES = 24;

// Per-act design bands on `tolerance` (px). Every level must sit in its act's band and act averages must fall strictly.
export const ACTS = Object.freeze([
  { act: 1, from: 1, to: 10, theme: '入门', tolerance: [40, 160], coins: 5 },
  { act: 2, from: 11, to: 20, theme: '基础组合', tolerance: [30, 65], coins: 6 },
  { act: 3, from: 21, to: 30, theme: '立体平台', tolerance: [22, 48], coins: 8 },
  { act: 4, from: 31, to: 40, theme: '精密跳跃', tolerance: [14, 30], coins: 9 },
  { act: 5, from: 41, to: 50, theme: '高压机关', tolerance: [8, 20], coins: 10 },
  { act: 6, from: 51, to: 60, theme: '大师验收', tolerance: [3, 12], coins: 12 }
]);
export const actOf = index => ACTS[Math.min(ACTS.length - 1, Math.max(0, Math.floor(index / 10)))];

/** Run a per-frame script; the final action stays held for `tail` frames so a delayed arrival still reaches the goal. */
export function completes(level, frames, tail = 240) {
  const last = frames[frames.length - 1] ?? 0, world = new PlatformWorld(level);
  const total = frames.length + tail;
  for (let i = 0; i < total; i++) {
    world.step(maskInput(i < frames.length ? frames[i] : last));
    if (world.status !== 'playing') break;
  }
  return world.status === 'complete';
}
export function mashRate(level) {
  const periods = [15, 18, 21, 24, 27, 30, 34, 38, 42, 48, 54, 60, 72, 84, 100];
  let ok = 0;
  for (const period of periods) {
    const world = new PlatformWorld(level);
    let dir = 1, lastX = -1, stall = 0;
    for (let f = 0; f < 2400 && world.status === 'playing'; f++) {
      const x = world.player.x;
      if (Math.abs(x - lastX) < 0.01) stall++; else { stall = 0; lastX = x; }
      if (stall > 24) { dir = -dir; stall = 0; }
      world.step(maskInput((dir > 0 ? 2 : 1) | (f % period < 6 ? 4 : 0)));
    }
    if (world.status === 'complete') ok++;
  }
  return ok / periods.length;
}
function rng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/**
 * Takeoff precision is a property of the terrain, so the noisy replays run on a copy without patrol bots.
 * A person re-syncs on a moving bot by eye; a position-triggered replay cannot, so bot timing would only add
 * noise to the metric (measured: a single pixel of takeoff noise killed every sample of a bot level).
 * Bots still count for `mash`, which plays the real level.
 */
const bare = level => ({ ...level, entities: level.entities.filter(e => e.type !== 'enemy') });
/**
 * Closed-loop jitter. A player does not replay a timer — they jump when they *see* they have reached the
 * takeoff spot. So every jump press in the reference is re-fired from a position trigger: the player's x at the
 * nominal press, perturbed by uniform noise of ±`amp` pixels. Each jump gets its own noise; the rest of the
 * route then continues from wherever that jump left the player, exactly like a human who mistimed one jump and
 * re-synced on the next. Errors therefore do not accumulate along a long level, and the score grades how tight
 * each takeoff window is and how many of them the route chains. Standing jumps (no horizontal motion) are
 * triggered by time instead of position.
 */
export function jitterRate(level, amp = JITTER_AMP, samples = 80, seed = 20261205) {
  if (!Array.isArray(level.ref) || !level.ref.length) return 0;
  const frames = expandReference(level.ref), jumps = [];
  for (let i = 0; i < frames.length; i++) {
    if (!(frames[i] & 4) || (i && frames[i - 1] & 4)) continue;
    let end = i; while (end < frames.length && frames[end] & 4) end++;
    jumps.push({ start: i, end }); i = end;
  }
  // Nominal trigger of every jump: where the player is (and which way it moves) at the press frame.
  const nominal = new PlatformWorld(bare(level)), triggers = [];
  for (let i = 0, k = 0; i < frames.length && nominal.status === 'playing'; i++) {
    if (k < jumps.length && i === jumps[k].start) {
      const p = nominal.player;
      triggers.push({ x: p.x, dir: Math.abs(p.vx) > 20 ? Math.sign(p.vx) : 0 }); k++;
    }
    nominal.step(maskInput(frames[i]));
  }
  const LOOKBACK = 48, MAX_WAIT = 90, random = rng(seed + level.id.length * 7919);
  let ok = 0;
  for (let s = 0; s < samples; s++) {
    const world = new PlatformWorld(bare(level)), budget = frames.length + 720, drawn = new Uint8Array(jumps.length);
    let k = 0, i = 0, waited = 0, offset = 0, tail = 0;
    // "At the takeoff spot" = supported, moving the same way as the nominal press, and past the noisy position.
    // Support is the ground or the six coyote frames after it, whichever side of the edge the nominal press was on:
    // a reference that takes off in coyote time must still be allowed to jump earlier from the ground, otherwise
    // every early draw collapses onto the nominal press and half the samples pass at any noise (T = cap).
    const armed = jump => {
      const t = triggers[k], p = world.player;
      if (t.dir === 0) return i >= jump.start + Math.round(offset / 3.1);
      if (!(p.grounded || world.coyote > 0)) return false;
      if (Math.abs(p.vx) <= 20 || Math.sign(p.vx) !== t.dir) return false;
      return t.dir > 0 ? p.x >= t.x + offset : p.x <= t.x + offset;
    };
    while (world.status === 'playing' && world.frame < budget) {
      if (k < jumps.length && i >= jumps[k].start - LOOKBACK && i < frames.length) {
        const jump = jumps[k];
        if (!drawn[k]) { drawn[k] = 1; offset = (random() * 2 - 1) * amp; waited = 0; } // one draw per jump
        if (!armed(jump) && i >= jump.start && ++waited <= MAX_WAIT) {
          // This sample's trigger is late: move in the jump's own direction (a player who stopped short walks up to
          // the spot, then jumps) and fire once there.
          world.step(maskInput((frames[jump.start] & 3) || frames[jump.start - 1] || frames[jump.start])); continue;
        }
        if (armed(jump) || waited > MAX_WAIT) {
          for (let n = jump.start; n < jump.end && world.status === 'playing'; n++) world.step(maskInput(frames[n]));
          i = jump.end; k++;
          continue;
        }
      }
      if (i >= frames.length) {
        // Input exhausted: hold the last action for a bounded while so a slightly late arrival still counts.
        if (tail++ >= 240) break;
        world.step(maskInput(frames[frames.length - 1])); continue;
      }
      world.step(maskInput(frames[i])); i++;
    }
    if (world.status === 'complete') ok++;
  }
  return ok / samples;
}
/** Forgiveness radius in pixels (capped at 160: beyond that the level asks for no takeoff precision at all). */
export function tolerance(level, { samples = 40, seed = 20261205, target = 0.5, cap = 160 } = {}) {
  if (!Array.isArray(level.ref) || !level.ref.length) return 0;
  const at = amp => jitterRate(level, amp, samples, seed);
  let lo = 1, hi = cap;
  if (at(lo) < target) return 0;
  if (at(hi) >= target) return cap;
  for (let i = 0; i < 7; i++) { const mid = Math.round((lo + hi) / 2); if (at(mid) >= target) lo = mid; else hi = mid; }
  return lo;
}
/** Smallest row the route ever stands on (lower = climbed higher). 22 when it never stands. */
export function highestStand(level) {
  const world = new PlatformWorld(level);
  let row = 22;
  for (const mask of expandReference(level.ref)) {
    world.step(maskInput(mask));
    if (world.player.grounded) row = Math.min(row, Math.floor((world.player.y + world.player.h / 2) / 24));
    if (world.status !== 'playing') break;
  }
  return row;
}
export function measure(level) {
  return { mash: mashRate(level), jitter: jitterRate(level), tolerance: tolerance(level), minStandRow: highestStand(level) };
}
