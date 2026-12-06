// Node verification of the exact production engine and canonical share codec.
import assert from 'node:assert/strict';
import { OFFICIAL_TABLES } from './js/levels.js';
import { sampleTable, validateOfficialTable } from './js/physics.js';
import { encodeTable, decodeTable } from './js/share.js';

assert.equal(OFFICIAL_TABLES.length, 20);
assert.equal(new Set(OFFICIAL_TABLES.map(t => t.id)).size, 20);
const results = [];
for (const table of OFFICIAL_TABLES) {
  const result = validateOfficialTable(table), again = sampleTable(table);
  assert.equal(result.status, 'win');
  assert.equal(result.requiredEventsSatisfied, true);
  assert.ok(result.score >= table.settings.goalScore);
  assert.ok(result.rings >= table.settings.goalRings && result.targets >= table.settings.goalTargets);
  assert.deepEqual([again.status, again.frames, again.score, again.ballsUsed, again.events], [result.status, result.frames, result.score, result.ballsUsed, result.events]);
  assert.deepEqual(decodeTable(encodeTable(table)), table);
  const scoring = result.events.filter(e => e.points > 0);
  assert.equal(scoring.reduce((sum, e) => sum + e.points, 0), result.score);
  results.push({ id: table.id, name: table.name, sample: { power: result.sample.power, aim: result.sample.aim, script: result.sample.script }, goal: table.settings.goalScore, frames: result.frames, score: result.score, ballsUsed: result.ballsUsed, rings: result.rings, targets: result.targets, requiredEventsSatisfied: result.requiredEventsSatisfied });
}
console.log(JSON.stringify({ officialCount: results.length, deterministic: true, shareRoundtrips: 20, results }, null, 2));
