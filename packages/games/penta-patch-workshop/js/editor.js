// Independent mask editor: paint, erase, select/drag cells, resize, parameters and history.
import { PIECE_ORDER, LIMITS, cloneLevel, createEmptyLevel, validateSchema } from './core.js';
import { solvePuzzle } from './solver.js';
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export class PatchEditor {
  constructor(canvas,callbacks={}){this.canvas=canvas;this.callbacks=callbacks;this.level=createEmptyLevel();this.tool='select';this.selected=null;this.hover=null;this.active=false;this.undoStack=[];this.redoStack=[];this.drag=null;this.immediate=false;this.bindPointer();}
  bindPointer(){
    this.canvas.addEventListener('pointerdown',e=>this.onPointerDown(e));this.canvas.addEventListener('pointermove',e=>this.onPointerMove(e));this.canvas.addEventListener('pointerup',e=>this.onPointerUp(e));this.canvas.addEventListener('pointercancel',e=>this.onPointerUp(e));
    window.addEventListener('pointerup',e=>this.onPointerUp(e));window.addEventListener('pointercancel',e=>this.onPointerUp(e));window.addEventListener('blur',()=>{this.drag=null;this.hover=null;});this.canvas.addEventListener('pointerleave',()=>{if(!this.drag)this.hover=null;});this.canvas.addEventListener('contextmenu',e=>{if(this.active)e.preventDefault();});
  }
  setActive(value){this.active=!!value;if(!this.active){this.drag=null;this.hover=null;}}
  setTool(tool){if(!['select','paint','erase'].includes(tool))return false;this.tool=tool;if(tool!=='select'){this.selected=null;this.callbacks.onSelect?.(null);}return true;}
  setImmediateTest(value){this.immediate=!!value;return this.immediate;}
  load(level=createEmptyLevel()){this.level=cloneLevel(level);this.undoStack=[];this.redoStack=[];this.selected=null;this.drag=null;this.changed('载入锦谱',false);return this.level;}
  snapshot(){return cloneLevel(this.level);}
  pushUndo(){this.undoStack.push(this.snapshot());if(this.undoStack.length>60)this.undoStack.shift();this.redoStack=[];}
  changed(label='',validate=true){this.callbacks.onChange?.(this.level,label);if(validate&&this.immediate&&!['拖动格点','绘制纹样'].includes(label))this.callbacks.onValidate?.();}
  undo(){if(!this.undoStack.length)return false;this.redoStack.push(this.snapshot());this.level=this.undoStack.pop();this.selected=null;this.drag=null;this.changed('撤销');return true;}
  redo(){if(!this.redoStack.length)return false;this.undoStack.push(this.snapshot());this.level=this.redoStack.pop();this.selected=null;this.drag=null;this.changed('重做');return true;}
  clearSolution(){this.level.solution=null;}
  inside(x,y){return Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<this.level.cols&&y<this.level.rows;}
  isFilled(x,y){return this.inside(x,y)&&this.level.mask[y][x]==='#';}
  paint(x,y,filled=true,record=true){
    if(!this.inside(x,y))return false;const row=this.level.mask[y],next=filled?'#':'.';if(row[x]===next)return false;if(record)this.pushUndo();this.level.mask[y]=row.slice(0,x)+next+row.slice(x+1);this.clearSolution();this.changed(filled?'绘制纹样':'擦除纹样');return true;
  }
  toggle(x,y){return this.paint(x,y,!this.isFilled(x,y));}
  moveCell(from,to,record=true){
    if(!from||!to||!this.isFilled(from.x,from.y)||!this.inside(to.x,to.y)||this.isFilled(to.x,to.y)||(from.x===to.x&&from.y===to.y))return false;
    if(record)this.pushUndo();const rows=[...this.level.mask];rows[from.y]=rows[from.y].slice(0,from.x)+'.'+rows[from.y].slice(from.x+1);rows[to.y]=rows[to.y].slice(0,to.x)+'#'+rows[to.y].slice(to.x+1);this.level.mask=rows;this.clearSolution();this.selected={x:to.x,y:to.y};this.changed('拖动格点');this.callbacks.onSelect?.(this.selected);return true;
  }
  moveSelected(x,y){return this.selected?this.moveCell(this.selected,{x:Number(x),y:Number(y)}):false;}
  resize(rows,cols){
    rows=Number(rows);cols=Number(cols);if(!Number.isInteger(rows)||!Number.isInteger(cols)||rows<1||rows>LIMITS.maxRows||cols<1||cols>LIMITS.maxCols||(rows===this.level.rows&&cols===this.level.cols))return false;
    this.pushUndo();const old=this.level.mask;this.level.mask=Array.from({length:rows},(_,y)=>Array.from({length:cols},(_,x)=>old[y]?.[x]==='#'?'#':'.').join(''));this.level.rows=rows;this.level.cols=cols;this.clearSolution();this.selected=null;this.changed('调整纹样尺寸');this.callbacks.onSelect?.(null);return true;
  }
  setPieces(ids){if(!Array.isArray(ids)||ids.some(p=>!PIECE_ORDER.includes(p))||new Set(ids).size!==ids.length||ids.length>12)return false;const pieces=[...ids].sort((a,b)=>PIECE_ORDER.indexOf(a)-PIECE_ORDER.indexOf(b));if(equal(pieces,this.level.pieces))return false;this.pushUndo();this.level.pieces=pieces;this.clearSolution();this.changed('调整可用锦片');return true;}
  togglePiece(piece,enabled=!this.level.pieces.includes(piece)){if(!PIECE_ORDER.includes(piece))return false;const set=new Set(this.level.pieces);if(enabled)set.add(piece);else set.delete(piece);return this.setPieces([...set]);}
  setSettings(props={}){
    const next={unique:props.unique===undefined?this.level.unique:!!props.unique,maxNodes:props.maxNodes===undefined?this.level.maxNodes:Number(props.maxNodes),parTime:props.parTime===undefined?this.level.parTime:Number(props.parTime)};
    if(!Number.isInteger(next.maxNodes)||next.maxNodes<1000||next.maxNodes>LIMITS.maxNodes||!Number.isInteger(next.parTime)||next.parTime<10||next.parTime>1800)return false;
    if(next.unique===this.level.unique&&next.maxNodes===this.level.maxNodes&&next.parTime===this.level.parTime)return false;this.pushUndo();Object.assign(this.level,next);this.changed('调整求解参数');return true;
  }
  rename(name){const clean=String(name||'').replace(/[\u0000-\u001f\u007f]/g,'').slice(0,LIMITS.maxName);if(!clean.trim()||clean===this.level.name)return false;this.pushUndo();this.level.name=clean;this.changed('重命名锦谱');return true;}
  setHint(hint){const clean=String(hint||'').replace(/[\u0000-\u001f\u007f]/g,'').slice(0,LIMITS.maxHint);if(clean===this.level.hint)return false;this.pushUndo();this.level.hint=clean;this.changed('修改提示');return true;}
  validate(options={}){
    try{
      const level=validateSchema(this.level);if(options.solve===false)return{ok:true,status:'valid',level,message:'面积、边界、锦片数量与参数均合法；尚未运行求解。'};
      const solver=solvePuzzle(level,{maxSolutions:2,maxNodes:options.maxNodes??level.maxNodes});
      if(!solver.count)return{ok:false,status:solver.status,level,solver,message:solver.nodeCapped?'在节点上限内未找到解；这不是不可解证明，可提高上限后重试。':'当前纹样由真实求解器证明无解，请修改 mask 或锦片。'};
      if(level.unique&&(solver.count!==1||!solver.exhausted))return{ok:false,status:'not-unique',level,solver,message:`已找到至少 ${solver.count} 个解，不能标记为唯一解。`};
      return{ok:true,status:'solved',level,solver,message:level.unique?`真实求解通过：恰好 1 个解，${solver.nodes} 节点。`:`真实求解通过：找到 ${solver.count} 个解（最多枚举 2 个），${solver.nodes} 节点。`};
    }catch(error){return{ok:false,status:'invalid',message:error.message,error};}
  }
  eventPoint(event,metrics){const rect=this.canvas.getBoundingClientRect(),w=metrics?.width||this.canvas.width,h=metrics?.height||this.canvas.height,px=(event.clientX-rect.left)*this.canvas.width/Math.max(1,rect.width),py=(event.clientY-rect.top)*this.canvas.height/Math.max(1,rect.height);return{x:Math.floor(px/w*this.level.cols),y:Math.floor(py/h*this.level.rows),px,py,inside:px>=0&&py>=0&&px<=this.canvas.width&&py<=this.canvas.height};}
  onPointerDown(event){
    if(!this.active||(event.button!==0&&event.button!==2))return;const p=this.eventPoint(event);if(!this.inside(p.x,p.y))return;event.preventDefault();try{this.canvas.setPointerCapture(event.pointerId);}catch{}
    const tool=event.button===2?'erase':this.tool;
    if(tool==='select'){if(this.isFilled(p.x,p.y)){this.selected={x:p.x,y:p.y};this.callbacks.onSelect?.(this.selected);this.drag={type:'cell',pointerId:event.pointerId,from:{x:p.x,y:p.y},to:{x:p.x,y:p.y}};}else{this.selected=null;this.callbacks.onSelect?.(null);}return;}
    this.drag={type:'paint',pointerId:event.pointerId,value:tool==='paint',recorded:false,last:null};this.strokePaint(p.x,p.y);
  }
  strokePaint(x,y){const d=this.drag;if(!d||d.type!=='paint'||!this.inside(x,y)||(d.last&&d.last.x===x&&d.last.y===y))return;const row=this.level.mask[y],next=d.value?'#':'.';if(row[x]!==next){if(!d.recorded){this.pushUndo();d.recorded=true;}this.level.mask[y]=row.slice(0,x)+next+row.slice(x+1);this.clearSolution();this.changed('绘制纹样',false);}d.last={x,y};}
  onPointerMove(event){if(!this.active)return;const p=this.eventPoint(event);this.hover=this.inside(p.x,p.y)?{x:p.x,y:p.y}:null;if(!this.drag||event.pointerId!==this.drag.pointerId)return;if(event.buttons===0){this.onPointerUp(event);return;}if(this.drag.type==='paint')this.strokePaint(p.x,p.y);else this.drag.to=this.hover?{...this.hover}:null;}
  onPointerUp(event){
    const d=this.drag;if(!d||event.pointerId!==d.pointerId)return;this.drag=null;if(d.type==='cell'&&event.type!=='pointercancel'){const p=this.eventPoint(event);if(p.inside&&this.inside(p.x,p.y))this.moveCell(d.from,{x:p.x,y:p.y});}try{this.canvas.releasePointerCapture(event.pointerId);}catch{}
  }
}
