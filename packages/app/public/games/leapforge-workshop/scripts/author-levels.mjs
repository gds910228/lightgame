#!/usr/bin/env node
// Author-time pipeline for the 60 officials: solve each level's intended route, lay the coins along it and write
// js/references.js. Everything is simulated with the production PlatformWorld.
//   node scripts/author-levels.mjs         verify: every stored reference replays, collects every coin, nothing is buried
//   node scripts/author-levels.mjs --generate [--only=13,40]   solve and (re)write js/references.js
//   node scripts/author-levels.mjs --check rebuild from LEVEL_DEFS and compare with the stored file
import { writeFile } from 'node:fs/promises';
import { LEVEL_DEFS, OFFICIAL_LEVELS, officialLevelsFrom } from '../js/levels.js';
import { REFERENCES } from '../js/references.js';
import { findBuriedEntities, replayReference } from '../js/physics.js';
import { buildLevel } from './kit.mjs';
import { ACTS } from './difficulty.mjs';

const outputURL = new URL('../js/references.js', import.meta.url);
const storedCoins = level => level.entities.filter(e => e.type === 'coin').map(c => [c.x, c.y]);
const coinCount = level => level.entities.filter(e => e.type === 'coin').length;

/** Replay every level; PASS requires completion, every coin collected and no entity buried in the terrain. */
function verify(levels) {
  return levels.map((level, i) => {
    const coins = coinCount(level), replay = replayReference(level), buried = replay.ok ? findBuriedEntities(level) : [];
    let reason = replay.ok ? '' : replay.reason;
    if (replay.ok && replay.world.coinCount !== coins) reason = `金币未全收 ${replay.world.coinCount}/${coins}`;
    else if (buried.length) reason = `嵌入实体 ${buried.map(b => `${b.entity.type}(${b.entity.x},${b.entity.y})`).join(' ')}`;
    return { index: i + 1, level, ok: !reason, frames: replay.frames, coins: replay.ok ? replay.world.coinCount : 0, reason };
  });
}
function report(results) {
  for (const r of results) {
    console.log(`${String(r.index).padStart(2, '0')} ${r.level.name.padEnd(9, '　')} ${r.ok ? 'PASS' : 'FAIL'} frames=${String(r.frames).padStart(4)} coins=${String(r.coins).padStart(2)}/${String(coinCount(r.level)).padEnd(2)}${r.reason ? ` ${r.reason}` : ''}`);
  }
  return results.filter(r => !r.ok).length;
}
const finish = (failed, total) => {
  if (failed || total !== LEVEL_DEFS.length) {
    console.error(`Verification failed: ${failed} bad levels; ${total} of ${LEVEL_DEFS.length} levels.`);
    process.exitCode = 1;
  } else console.log(`VERIFIED ${total}/${LEVEL_DEFS.length} official references: all complete, all coins collected, nothing buried.`);
};

if (process.argv.includes('--check')) {
  const stale = [];
  for (let index = 1; index <= LEVEL_DEFS.length; index++) {
    const def = LEVEL_DEFS[index - 1], built = buildLevel(index, def, { coins: ACTS[Math.floor((index - 1) / 10)].coins });
    const stored = REFERENCES[index - 1], level = OFFICIAL_LEVELS[index - 1];
    const same = built.ok && stored && JSON.stringify(built.ref) === JSON.stringify(stored.ref) &&
      JSON.stringify(built.coins.map(({ x, y }) => [x, y])) === JSON.stringify(stored.coins) && JSON.stringify(stored.coins) === JSON.stringify(storedCoins(level));
    console.log(`${String(index).padStart(2, '0')} ${def.name.padEnd(9, '　')} ${same ? 'same' : 'DRIFT'}${built.ok ? '' : ` ${built.reason}`}`);
    if (!same) stale.push(index);
  }
  console.log(stale.length ? `CHECK FAIL: references.js is out of date for levels ${stale.join(', ')}; run --generate` : `CHECK PASS: references.js reproduces from LEVEL_DEFS (${LEVEL_DEFS.length} levels).`);
  process.exitCode = stale.length ? 1 : 0;
} else if (process.argv.includes('--generate')) {
  const only = (process.argv.find(a => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean).map(Number);
  const entries = REFERENCES.length === LEVEL_DEFS.length ? REFERENCES.slice() : [];
  for (let index = 1; index <= LEVEL_DEFS.length; index++) {
    if (only.length && !only.includes(index)) {
      if (!entries[index - 1]) throw new Error(`--only 不能用于尚无参考路线的第 ${index} 关`);
      continue;
    }
    const def = LEVEL_DEFS[index - 1], built = buildLevel(index, def, { coins: ACTS[Math.floor((index - 1) / 10)].coins });
    if (!built.ok) throw new Error(`官方 ${index}「${def.name}」未找到可重放路线：${built.reason}`);
    entries[index - 1] = { ref: built.ref, coins: built.coins.map(({ x, y }) => [x, y]) };
    console.log(`SOLVE ${String(index).padStart(2, '0')} ${def.name.padEnd(9, '　')} ${built.how.padEnd(9)} frames=${built.frames} coins=${built.coins.length}`);
  }
  const body = entries.map(e => `  { ref: ${JSON.stringify(e.ref)}, coins: ${JSON.stringify(e.coins)} },`).join('\n');
  await writeFile(outputURL, `// Author-time data for the 60 official levels, written by scripts/author-levels.mjs --generate. Do not edit by hand:
// change LEVEL_DEFS in levels.js and regenerate.
// Per level: \`ref\` = the golden input as RLE runs [button mask, frames] (bits: left=1, right=2, jump=4, down=8);
// \`coins\` = [x, y] cells of the coins laid along that input, so the reference collects every one of them.
export const REFERENCES = [
${body}
];
`, 'utf8');
  console.log(`Wrote ${entries.length} references.`);
  // Verify what was actually written: reload the file (bypassing the module cache) and replay every level.
  const fresh = await import('../js/references.js?verify=' + Date.now());
  const levels = officialLevelsFrom(fresh.REFERENCES);
  finish(report(verify(levels)), levels.length);
} else {
  const results = verify(OFFICIAL_LEVELS);
  finish(report(results), results.length);
}
