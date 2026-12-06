// Pure pentomino mathematics and strict level schema. No DOM dependencies.
export const PIECE_ORDER = Object.freeze(['F','I','L','P','N','T','U','V','W','X','Y','Z']);
export const PIECES = Object.freeze({
  F: [[1,0],[2,0],[0,1],[1,1],[1,2]],
  I: [[0,0],[1,0],[2,0],[3,0],[4,0]],
  L: [[0,0],[0,1],[0,2],[0,3],[1,3]],
  P: [[0,0],[1,0],[0,1],[1,1],[0,2]],
  N: [[0,0],[1,0],[1,1],[2,1],[3,1]],
  T: [[0,0],[1,0],[2,0],[1,1],[1,2]],
  U: [[0,0],[2,0],[0,1],[1,1],[2,1]],
  V: [[0,0],[0,1],[0,2],[1,2],[2,2]],
  W: [[0,0],[0,1],[1,1],[1,2],[2,2]],
  X: [[1,0],[0,1],[1,1],[2,1],[1,2]],
  Y: [[1,0],[0,1],[1,1],[1,2],[1,3]],
  Z: [[0,0],[1,0],[1,1],[1,2],[2,2]]
});
export const PIECE_NAMES = Object.freeze({F:'折花',I:'长绫',L:'青笠',P:'团扇',N:'回纹',T:'宝盖',U:'绣墩',V:'角锦',W:'云阶',X:'同心',Y:'玉簪',Z:'盘扣'});
export const PIECE_COLORS = Object.freeze({F:'#e88772',I:'#d9ae67',L:'#6fa58d',P:'#e7b696',N:'#749bb4',T:'#d77b77',U:'#8cae91',V:'#c39a67',W:'#8a9fc0',X:'#e9c97c',Y:'#69a99b',Z:'#bc8292'});
export const LIMITS = Object.freeze({minRows:1,maxRows:10,minCols:1,maxCols:12,maxCells:60,maxName:24,maxHint:100,maxCode:60000,defaultMaxNodes:500000,maxNodes:5000000});
export const LEVEL_KEYS = Object.freeze(['v','id','name','hint','rows','cols','mask','pieces','unique','maxNodes','parTime','solution']);
const PLACEMENT_KEYS = Object.freeze(['piece','orientation','x','y']);
const own = (object,key) => Object.prototype.hasOwnProperty.call(object,key);
const plain = value => value && typeof value === 'object' && !Array.isArray(value) && (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
const integer = (value,min,max,label) => { if (!Number.isInteger(value) || value < min || value > max) throw new Error(`${label}必须是 ${min}–${max} 的整数`); return value; };
const text = (value,max,label,allowEmpty=true) => { if (typeof value !== 'string' || value.length > max || /[\u0000-\u001f\u007f]/.test(value) || (!allowEmpty && !value.trim())) throw new Error(`${label}格式错误或超过 ${max} 字`); return value; };
export function normalizeCells(cells) {
  const minX = Math.min(...cells.map(c => c[0])), minY = Math.min(...cells.map(c => c[1]));
  return cells.map(([x,y]) => [x-minX,y-minY]).sort((a,b) => a[1]-b[1] || a[0]-b[0]);
}
export const cellKey = cells => normalizeCells(cells).map(c => c.join(',')).join(';');
export function rotateCells(cells) { return normalizeCells(cells.map(([x,y]) => [-y,x])); }
export function reflectCells(cells) { return normalizeCells(cells.map(([x,y]) => [-x,y])); }
function makeOrientations(cells) {
  const seen = new Set(), output = [];
  for (let reflection=0; reflection<2; reflection++) {
    let shape = reflection ? reflectCells(cells) : normalizeCells(cells);
    for (let turn=0; turn<4; turn++) {
      const key = cellKey(shape); if (!seen.has(key)) { seen.add(key); output.push(normalizeCells(shape)); }
      shape = rotateCells(shape);
    }
  }
  return output;
}
export const ORIENTATIONS = Object.freeze(Object.fromEntries(PIECE_ORDER.map(id => [id,Object.freeze(makeOrientations(PIECES[id]))])));
export const ORIENTATION_COUNTS = Object.freeze(Object.fromEntries(PIECE_ORDER.map(id => [id,ORIENTATIONS[id].length])));
export function orientationIndex(piece,cells) { const key=cellKey(cells); return ORIENTATIONS[piece]?.findIndex(shape => cellKey(shape) === key) ?? -1; }
export function rotateOrientation(piece,index,direction=1) {
  const shapes=ORIENTATIONS[piece]; if (!shapes || !Number.isInteger(index) || !shapes[index]) return -1;
  let cells=shapes[index]; if (direction < 0) { cells=reflectCells(rotateCells(reflectCells(cells))); } else cells=rotateCells(cells);
  return orientationIndex(piece,cells);
}
export function flipOrientation(piece,index) { const shape=ORIENTATIONS[piece]?.[index]; return shape ? orientationIndex(piece,reflectCells(shape)) : -1; }
export function placementCells(placement) {
  const shape=ORIENTATIONS[placement.piece]?.[placement.orientation]; if (!shape) return [];
  return shape.map(([x,y]) => [x+placement.x,y+placement.y]);
}
export function cloneLevel(level) { return JSON.parse(JSON.stringify(level)); }
export function clonePlacements(placements) { return placements.map(p => ({piece:p.piece,orientation:p.orientation,x:p.x,y:p.y})); }
export function maskCells(level) {
  const cells=[]; for (let y=0;y<level.rows;y++) for (let x=0;x<level.cols;x++) if (level.mask[y][x]==='#') cells.push([x,y]); return cells;
}
export function createEmptyLevel(name='未命名锦谱') {
  return {v:1,id:'custom',name,hint:'用每片五格锦片恰好铺满纹样。',rows:5,cols:5,mask:Array(5).fill('.....'),pieces:[],unique:false,maxNodes:500000,parTime:180,solution:null};
}
export function validatePlacement(level,placement) {
  if (!plain(placement) || Object.keys(placement).length !== 4 || PLACEMENT_KEYS.some(k => !own(placement,k))) throw new Error('锦片放置必须且只能包含 piece、orientation、x、y');
  if (!PIECE_ORDER.includes(placement.piece)) throw new Error('放置包含未知五格锦片');
  if (!level.pieces.includes(placement.piece)) throw new Error(`${placement.piece} 未在当前锦谱启用`);
  integer(placement.orientation,0,ORIENTATIONS[placement.piece].length-1,`${placement.piece} 方向`);
  integer(placement.x,-level.cols,level.cols,'放置 x'); integer(placement.y,-level.rows,level.rows,'放置 y');
  const cells=placementCells(placement); if (cells.length !== 5) throw new Error('每片锦片必须恰好五格');
  for (const [x,y] of cells) if (x<0 || y<0 || x>=level.cols || y>=level.rows || level.mask[y][x] !== '#') throw new Error(`${placement.piece} 放置越过纹样边界或落在空白处`);
  return cells;
}
export function verifyAuthoredSolution(level,solution=level.solution) {
  if (solution === null) return {ok:true,count:0};
  if (!Array.isArray(solution) || solution.length !== level.pieces.length) throw new Error('内置解法必须包含每片可用锦片各一次');
  const used=new Set(), covered=new Set();
  for (const p of solution) {
    if (used.has(p?.piece)) throw new Error('内置解法重复使用锦片'); used.add(p?.piece);
    if (!level.pieces.includes(p?.piece)) throw new Error('内置解法使用未启用的锦片');
    for (const [x,y] of validatePlacement(level,p)) { const key=`${x},${y}`; if (covered.has(key)) throw new Error('内置解法存在重叠'); covered.add(key); }
  }
  if (used.size !== level.pieces.length || covered.size !== level.pieces.length*5) throw new Error('内置解法面积或锦片数不匹配');
  for (const [x,y] of maskCells(level)) if (!covered.has(`${x},${y}`)) throw new Error('内置解法存在空格');
  return {ok:true,count:solution.length};
}
/** Strict supported-field validation. Returns a canonical detached level or throws Chinese errors. */
export function validateSchema(input) {
  if (!plain(input)) throw new Error('锦谱根节点必须是对象');
  const keys=Object.keys(input); if (keys.length !== LEVEL_KEYS.length || LEVEL_KEYS.some(k => !own(input,k)) || keys.some(k => !LEVEL_KEYS.includes(k))) throw new Error(`锦谱必须且只能包含 ${LEVEL_KEYS.join('、')} 字段，拒绝未知字段`);
  if (input.v !== 1) throw new Error('锦谱版本 v 必须为 1');
  if (typeof input.id !== 'string' || !/^[A-Za-z0-9_-]{1,40}$/.test(input.id)) throw new Error('锦谱 id 仅允许 1–40 位字母、数字、下划线或连字符');
  const name=text(input.name,LIMITS.maxName,'锦谱名称',false), hint=text(input.hint,LIMITS.maxHint,'引导提示');
  const rows=integer(input.rows,LIMITS.minRows,LIMITS.maxRows,'行数'), cols=integer(input.cols,LIMITS.minCols,LIMITS.maxCols,'列数');
  if (!Array.isArray(input.mask) || input.mask.length !== rows || input.mask.some(row => typeof row !== 'string' || row.length !== cols || /[^#.]/.test(row))) throw new Error('纹样 mask 行列不匹配，且只能包含 # 与 .');
  const area=input.mask.reduce((n,row) => n+[...row].filter(c => c==='#').length,0);
  if (area<5 || area>LIMITS.maxCells || area%5) throw new Error(`有效纹样面积必须为 5 的倍数，范围 5–${LIMITS.maxCells}；当前 ${area} 格`);
  if (!Array.isArray(input.pieces) || input.pieces.length !== area/5 || input.pieces.some(p => !PIECE_ORDER.includes(p)) || new Set(input.pieces).size !== input.pieces.length) throw new Error(`启用锦片必须是不重复的标准 id，且数量 ${area/5} 与面积/5 完全一致`);
  const pieces=[...input.pieces].sort((a,b) => PIECE_ORDER.indexOf(a)-PIECE_ORDER.indexOf(b));
  if (typeof input.unique !== 'boolean') throw new Error('unique 必须是布尔值');
  const maxNodes=integer(input.maxNodes,1000,LIMITS.maxNodes,'求解节点上限'), parTime=integer(input.parTime,10,1800,'目标秒数');
  const output={v:1,id:input.id,name,hint,rows,cols,mask:[...input.mask],pieces,unique:input.unique,maxNodes,parTime,solution:null};
  if (input.solution !== null) { verifyAuthoredSolution(output,input.solution); output.solution=clonePlacements(input.solution).sort((a,b) => PIECE_ORDER.indexOf(a.piece)-PIECE_ORDER.indexOf(b.piece)); }
  return output;
}
export function exactCoverStatus(level,placements) {
  const covered=new Set(), used=new Set(); let overlaps=0,outside=0;
  for (const p of placements) {
    if (used.has(p.piece)) overlaps++; used.add(p.piece);
    try { for (const [x,y] of validatePlacement(level,p)) { const k=`${x},${y}`; if (covered.has(k)) overlaps++; covered.add(k); } } catch { outside++; }
  }
  const area=level.pieces.length*5;
  const membership=used.size===level.pieces.length && [...used].every(piece=>level.pieces.includes(piece));
  return {complete:membership&&overlaps===0 && outside===0 && covered.size===area && placements.length===level.pieces.length,overlaps,outside,covered:covered.size,area,used:used.size,membership};
}
