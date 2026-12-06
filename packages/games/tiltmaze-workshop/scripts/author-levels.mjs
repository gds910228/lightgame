#!/usr/bin/env node
// Generate official macro-tilt RLE at author time, then independently replay every final reference.
import { writeFile } from 'node:fs/promises';
import { buildOfficialLevels, OFFICIAL_LEVELS } from '../js/levels.js';
import { findPath, replayPath } from '../js/physics.js';
import { REFERENCES } from '../js/references.js';

const outputURL = new URL('../js/references.js', import.meta.url);
const generate = process.argv.includes('--generate');
const force = process.argv.includes('--force');
let authoredRefs = null;
async function save(refs) {
  const body = refs.map(ref => `  ${JSON.stringify(ref)}`).join(',\n');
  await writeFile(outputURL, `// Author-time deterministic 8-direction + neutral macro-tilt RLE.\n// Generated with: node scripts/author-levels.mjs --generate\n// Every route is replayed through the exact production MazeEngine before saving.\nexport const REFERENCES = [\n${body}\n];\n`, 'utf8');
}
function print(results) {
  for (const result of results) {
    console.log(`${String(result.index + 1).padStart(2, '0')} ${result.id} ${result.ok ? 'PASS' : 'FAIL'} frames=${result.frames} sec=${(result.frames / 60).toFixed(2)} tilts=${result.world?.tiltCount ?? 0} events=${JSON.stringify(result.eventCounts || {})}${result.reason && !result.ok ? ` ${result.reason}` : ''}`);
  }
}
if (generate) {
  const raw = buildOfficialLevels(), refs = [];
  for (let index = 0; index < raw.length; index++) {
    const existing = REFERENCES[index];
    if (!force && existing && replayPath(raw[index], existing).ok) {
      refs.push(existing); console.log(`REUSE ${index + 1} ${raw[index].name}`); continue;
    }
    let found = null;
    for (const options of [
      { maxNodes: 3000, quantum: 10 }, { maxNodes: 6000, quantum: 6 }, { maxNodes: 9000, quantum: 4 }
    ]) {
      const started = Date.now();
      process.stdout.write(`SOLVE ${String(index + 1).padStart(2, '0')} ${raw[index].name} q=${options.quantum} ... `);
      const result = findPath(raw[index], { ...options, useReference: false });
      console.log(`${result.ok ? 'ok' : 'not found'} nodes=${result.searched} ms=${Date.now() - started}`);
      if (result.ok && replayPath(raw[index], result.path).ok) { found = result.path; break; }
    }
    if (!found) throw new Error(`官方 ${index + 1}「${raw[index].name}」未找到真实可重放路线，请调整布局或作者路径`);
    refs.push(found); await save(refs);
  }
  await save(refs); authoredRefs = refs;
  console.log(`Wrote ${refs.length} author-time references.`);
}

// Use the just-written in-memory refs in the same process; normal startup uses the embedded catalogue.
const verificationLevels = authoredRefs
  ? buildOfficialLevels().map((level, index) => ({ ...level, ref: authoredRefs[index] }))
  : OFFICIAL_LEVELS;
const results = verificationLevels.map((level, index) => ({ index, id: level.id, name: level.name, ...replayPath(level, level.ref || []) }));
print(results);
const failed = results.filter(result => !result.ok);
if (verificationLevels.length !== 20 || failed.length || verificationLevels.some(level => !Array.isArray(level.ref))) {
  console.error(`Verification failed: ${failed.length} replay failures; ${verificationLevels.length} levels.`);
  process.exitCode = 1;
} else {
  console.log(`VERIFIED ${results.length}/20 official paths through MazeEngine.`);
}
