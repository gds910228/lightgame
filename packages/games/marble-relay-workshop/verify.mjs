// Reproducible Node verification: node verify.mjs
import assert from 'node:assert/strict';
import { OFFICIAL_LEVELS, validateOfficialLevels } from './js/levels.js';
import { simulateMachine } from './js/physics.js';
import { encodeLevel, decodeLevel } from './js/share.js';

assert.equal(OFFICIAL_LEVELS.length, 20);
const first = validateOfficialLevels();
const table = [];
for (let i = 0; i < OFFICIAL_LEVELS.length; i++) {
  const level = OFFICIAL_LEVELS[i], again = simulateMachine(level), a = first[i];
  assert.equal(a.status, 'win', level.id);
  assert.equal(a.requiredEventsSatisfied, true, level.id);
  assert.deepEqual({ status: again.status, frames: again.frames, goalFrames: again.goalFrames, events: again.events, score: again.score },
    { status: a.status, frames: a.frames, goalFrames: a.goalFrames, events: a.events, score: a.score }, `${level.id} determinism`);
  assert.deepEqual(decodeLevel(encodeLevel(level)), level, `${level.id} share roundtrip`);
  const chain = a.events.filter(e => ['trigger', 'light', 'beltOn', 'gateOpen', 'targetHit', 'binEnter', 'goal'].includes(e.type))
    .map(e => `${e.frame}:${e.type}@${e.component}${e.channel ? `[${e.channel}]` : ''}`);
  table.push({ id: level.id, name: level.name, frames: a.frames, goals: a.goalFrames, score: a.score, chain });
}
console.log(JSON.stringify({ official: '20/20', deterministic: true, shareRoundtrips: 20, table }, null, 2));
