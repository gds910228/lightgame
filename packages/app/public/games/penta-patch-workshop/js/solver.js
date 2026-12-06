// Pure exact-cover solver: precomputed legal placements + dynamic MRV backtracking.
import { ORIENTATIONS, PIECE_ORDER, validateSchema, validatePlacement, clonePlacements, placementCells, LIMITS } from './core.js';

export function precomputePlacements(level,remainingPieces=level.pieces) {
  const index=new Map(), bitPosition=new Map(); let bit=0n;
  for (let y=0;y<level.rows;y++) for (let x=0;x<level.cols;x++) if (level.mask[y][x]==='#') { index.set(`${x},${y}`,1n<<BigInt(bit)); bitPosition.set(`${x},${y}`,bit++); }
  const fullMask=(1n<<BigInt(index.size))-1n, byCell=Array.from({length:index.size},() => new Map()), byPiece=new Map();
  for (const piece of remainingPieces) {
    const placements=[];
    for (let orientation=0;orientation<ORIENTATIONS[piece].length;orientation++) {
      const shape=ORIENTATIONS[piece][orientation], width=Math.max(...shape.map(c=>c[0]))+1, height=Math.max(...shape.map(c=>c[1]))+1;
      for (let y=0;y<=level.rows-height;y++) for (let x=0;x<=level.cols-width;x++) {
        const cells=shape.map(([dx,dy])=>[x+dx,y+dy]); let mask=0n,bits=[],legal=true;
        for (const [cx,cy] of cells) { const key=`${cx},${cy}`, b=index.get(key); if (b===undefined) { legal=false; break; } mask|=b; bits.push(bitPosition.get(key)); }
        if (!legal) continue;
        const candidate={piece,orientation,x,y,cells,mask,bits}; const id=placements.length; placements.push(candidate);
        for (const cell of bits) { if (!byCell[cell].has(piece)) byCell[cell].set(piece,[]); byCell[cell].get(piece).push(candidate); }
      }
    }
    byPiece.set(piece,placements);
  }
  return {index,fullMask,byCell,byPiece};
}

/**
 * Solve a level from any legal current play state.
 * Every returned solution contains the initial placements followed by newly reconstructed placements.
 * count is intentionally capped at maxSolutions (normally 2) so one call proves uniqueness.
 */
export function solvePuzzle(input,options={}) {
  const level=validateSchema(input), initialPlacements=options.initialPlacements ?? [];
  if (!Array.isArray(initialPlacements) || initialPlacements.length>level.pieces.length) throw new Error('初始放置必须是长度不超过锦片数的数组');
  const maxSolutions=Number.isInteger(options.maxSolutions) ? Math.max(1,Math.min(2,options.maxSolutions)) : 2;
  const requestedNodes=options.maxNodes ?? level.maxNodes ?? LIMITS.defaultMaxNodes;
  if (!Number.isInteger(requestedNodes) || requestedNodes<1 || requestedNodes>LIMITS.maxNodes) throw new Error(`maxNodes 必须是 1–${LIMITS.maxNodes} 的整数`);
  const used=new Set(); let occupied=0n;
  const geometry=precomputePlacements(level,level.pieces);
  for (const placement of initialPlacements) {
    if (used.has(placement?.piece) || !level.pieces.includes(placement?.piece)) throw new Error('初始放置重复或使用了未启用锦片');
    const cells=validatePlacement(level,placement); let mask=0n;
    for (const [x,y] of cells) { const bit=geometry.index.get(`${x},${y}`); if (bit===undefined || (occupied&bit)) throw new Error('初始放置存在重叠或越界'); occupied|=bit; mask|=bit; }
    used.add(placement.piece);
  }
  const remaining=level.pieces.filter(p=>!used.has(p));
  // All candidates for every still-available piece are computed before recursion.
  const byCell=Array.from({length:geometry.index.size},()=>new Map()), fullMask=geometry.fullMask;
  for (const piece of remaining) for (const candidate of geometry.byPiece.get(piece)) for (const cell of candidate.bits) {
    if (!byCell[cell].has(piece)) byCell[cell].set(piece,[]); byCell[cell].get(piece).push(candidate);
  }
  const solutions=[],prefix=clonePlacements(initialPlacements); let nodes=0,nodeCapped=false,solutionCapped=false;
  function search(covered,chosen,usedNow) {
    if (nodeCapped || solutionCapped) return;
    if (nodes>=requestedNodes) { nodeCapped=true; return; } nodes++;
    if (chosen.length===remaining.length) {
      if (covered===fullMask) { solutions.push([...prefix,...clonePlacements(chosen)]); if (solutions.length>=maxSolutions) solutionCapped=true; }
      return;
    }
    let best=null,bestCandidates=null,bestCount=Infinity;
    for (let cell=0;cell<byCell.length;cell++) {
      const bit=1n<<BigInt(cell); if (covered&bit) continue;
      const candidates=[];
      for (const piece of remaining) {
        if (usedNow.has(piece)) continue;
        for (const candidate of byCell[cell].get(piece)||[]) if (!(candidate.mask&covered)) candidates.push(candidate);
      }
      if (!candidates.length) return;
      if (candidates.length<bestCount) { best=cell; bestCandidates=candidates; bestCount=candidates.length; if (bestCount===1) break; }
    }
    if (best===null) return;
    for (const candidate of bestCandidates) {
      if (nodeCapped || solutionCapped) break;
      chosen.push(candidate); usedNow.add(candidate.piece); search(covered|candidate.mask,chosen,usedNow); usedNow.delete(candidate.piece); chosen.pop();
    }
  }
  search(occupied,[],new Set());
  const exhausted=!nodeCapped && !solutionCapped;
  return {solutions,count:solutions.length,nodes,maxNodes:requestedNodes,nodeCapped,solutionCapped,exhausted,status:solutions.length?'solved':nodeCapped?'unknown':'unsolvable',remainingPieces:remaining};
}

export function validateOfficialSolution(level,options={}) {
  const result=solvePuzzle(level,{maxSolutions:2,maxNodes:options.maxNodes??level.maxNodes});
  if (!result.count) throw new Error(`官办关 ${level.id} 求解失败（${result.status}，${result.nodes} 节点）`);
  if (level.unique && (result.count!==1 || !result.exhausted)) throw new Error(`官办关 ${level.id} 标记唯一，但实际解数/有界状态为 ${result.count}/${result.exhausted}`);
  for (const solution of result.solutions) {
    const used=new Set(),covered=new Set();
    for (const p of solution) { if (used.has(p.piece)) throw new Error('求解器重复用片'); used.add(p.piece); for (const [x,y] of placementCells(p)) { const key=`${x},${y}`; if (covered.has(key)) throw new Error('求解器结果重叠'); covered.add(key); } }
    if (covered.size!==level.pieces.length*5) throw new Error('求解器结果存在空格');
  }
  return result;
}
