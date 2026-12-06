import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import { PIECE_ORDER, PIECES, ORIENTATIONS, ORIENTATION_COUNTS, rotateOrientation, flipOrientation, exactCoverStatus, verifyAuthoredSolution, validateSchema } from './js/core.js';
import { solvePuzzle } from './js/solver.js';
import { OFFICIAL_LEVELS, OFFICIAL_MEASUREMENTS } from './js/levels.js';
import { getVariant, getDailyLevel, addUTCDate } from './js/daily.js';
import { encodeLevel, decodeLevel } from './js/share.js';

assert.equal(OFFICIAL_LEVELS.length,24,'必须恰好 24 官办关');
assert.equal(new Set(OFFICIAL_LEVELS.map(l=>l.id)).size,24,'官办 id 必须唯一');
assert.deepEqual(ORIENTATION_COUNTS,{F:8,I:2,L:8,P:8,N:8,T:4,U:4,V:4,W:4,X:1,Y:8,Z:4});
for(const piece of PIECE_ORDER){
 assert.equal(PIECES[piece].length,5);
 for(let i=0;i<ORIENTATIONS[piece].length;i++){
  let rotated=i;for(let turn=0;turn<4;turn++)rotated=rotateOrientation(piece,rotated);
  assert.equal(rotated,i,`${piece} 四次旋转必须闭合`);
  assert.equal(flipOrientation(piece,flipOrientation(piece,i)),i,`${piece} 两次翻面必须闭合`);
 }
}
const rows=[];let totalMs=0,totalNodes=0;
for(let i=0;i<OFFICIAL_LEVELS.length;i++){
 const level=validateSchema(OFFICIAL_LEVELS[i]);verifyAuthoredSolution(level);assert.ok(exactCoverStatus(level,level.solution).complete);
 assert.deepEqual(decodeLevel(encodeLevel(level)),level,`${level.id} 分享字段必须完整往返`);
 const start=performance.now(),result=solvePuzzle(level,{maxSolutions:2,maxNodes:level.maxNodes}),ms=performance.now()-start;totalMs+=ms;totalNodes+=result.nodes;
 assert.equal(result.status,'solved',`${level.id} 必须可解`);assert.equal(result.count,1,`${level.id} 必须恰好一个解`);assert.ok(result.exhausted&&!result.nodeCapped,`${level.id} 唯一性必须穷举完成`);
 assert.ok(result.solutions.every(s=>exactCoverStatus(level,s).complete));assert.equal(result.nodes,OFFICIAL_MEASUREMENTS[i].nodes,`${level.id} 节点数必须确定一致`);
 rows.push({level:i+1,id:level.id,pieces:level.pieces.length,grid:`${level.rows}×${level.cols}`,solutions:result.count,nodes:result.nodes,ms:Number(ms.toFixed(2)),unique:level.unique});
 console.log(`${String(i+1).padStart(2,'0')} ${level.id} ${level.pieces.length}片 ${level.rows}×${level.cols} 解=${result.count} 节点=${result.nodes} ${ms.toFixed(2)}ms unique=${level.unique}`);
}
const continuation=getContinuation();assert.equal(continuation.count,1);assert.ok(continuation.exhausted);assert.equal(continuation.solutions[0].length,12);
function getContinuation(){const level=OFFICIAL_LEVELS[23];return solvePuzzle(level,{initialPlacements:level.solution.slice(0,5),maxSolutions:2});}
let dailyVariants=0;
for(const official of OFFICIAL_LEVELS){
 let layouts=0;
 for(let offset=0;offset<80&&layouts!==3;offset++){
  const date=addUTCDate('2026-01-01',offset),variant=getVariant(date,[official]),bit=variant.modifier.mirrored?2:1;if(layouts&bit)continue;
  const daily=validateSchema(getDailyLevel(date,[official])),result=solvePuzzle(daily,{maxSolutions:2,maxNodes:daily.maxNodes});
  assert.equal(daily.solution,null,`${official.id} 每日必须清空未镜像 authored placements`);assert.equal(daily.parTime,variant.modifier.targetParTime);
  assert.deepEqual(daily.mask,official.mask.map(row=>variant.modifier.mirrored?[...row].reverse().join(''):row));
  assert.equal(result.count,1,`${official.id} 每日镜像必须唯一`);assert.ok(result.exhausted&&!result.nodeCapped);assert.ok(exactCoverStatus(daily,result.solutions[0]).complete);
  layouts|=bit;dailyVariants++;
 }
 assert.equal(layouts,3,`${official.id} 必须覆盖官方朝向与水平镜像`);
}
console.log(`每日变体 ${dailyVariants}/48（24 官办 × 官方/镜像）全部精确覆盖且穷举唯一`);
console.log(`全部24官办关全部可解；全部唯一；内置放置全部精确覆盖；总节点=${totalNodes}；总耗时=${totalMs.toFixed(2)}ms`);
console.log(JSON.stringify(rows,null,2));
