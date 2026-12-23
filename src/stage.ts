// Each consumer owns one overlay. Never touch the canvas or sprite order.
export interface StageRenderer {
  addOverlay(element:HTMLElement,mode:'scale-centered'):unknown;
  removeOverlay(element:HTMLElement):void;
  getNativeSize?():number[];
}
export type Bounds = {low:number;mid:number;high:number} | {end:number};
export interface StageFrame {
  value:unknown;
  event:{sequence:number;op:string;path?:string;diff?:unknown};
  counts:object;
}

export function stageWindow(row:StageFrame, bounds?:Bounds) {
  if (!Array.isArray(row.value) || !row.value.length) return [];
  const values:unknown[]=row.value;
  const path=/^\$\[(\d+)\]/.exec(row.event.path??'');
  const indices=(row.event.diff as {indices?:number[]})?.indices;
  const focus=(path?[Number(path[1])]:Array.isArray(indices)?indices:[])
    .filter(i=>Number.isInteger(i)&&i>=0&&i<values.length);
  const first=Math.min(Math.max(0,(focus[0]??0)-4),Math.max(0,values.length-10));
  return values.slice(first,first+10).map((value,n)=>{
    const i=n+first;
    const fixed=bounds && 'end' in bounds && i>bounds.end;
    const excluded=bounds && 'low' in bounds && (i<bounds.low || i>bounds.high);
    const state=focus.includes(i)?'active':fixed?'fixed':excluded?'excluded':'candidate';
    return {i,state,text:typeof value==='string'?value:JSON.stringify(value)??'—'};
  });
}

export function stageView(renderer:StageRenderer,doc:Document,ja:boolean,region?:{x:number;y:number;width:number}) {
  const box=doc.createElement('div');
  box.dataset.twInspector='array';
  let mounted=false;
  function clear() {
    if(mounted)renderer.removeOverlay(box);
    mounted=false;
    box.replaceChildren();
  }
  function display(row:StageFrame,bounds?:Bounds) {
    const cells=stageWindow(row,bounds);
    if(!cells.length){clear();return}
    const [w=480,h=360]=renderer.getNativeSize?.()??[];
    const width=region?.width??Math.min(w-16,464);
    box.style.cssText=`position:absolute;left:${region?.x??-width/2}px;top:${-(region?.y??h/2-8)}px;width:${width}px;
      pointer-events:none;box-sizing:border-box;padding:7px;border-radius:9px;background:#132f4cf5;color:white;
      font:600 12px/1.4 system-ui,sans-serif;overflow:hidden;text-align:left`;
    const counts=row.counts as Record<string,number>;
    const range=!bounds?'':'low' in bounds?`low ${bounds.low} · mid ${bounds.mid} · high ${bounds.high}`:
      (ja?'確定 ':'Fixed ')+Math.max(0,(row.value as unknown[]).length-bounds.end-1);
    const head=doc.createElement('div');
    head.textContent=`#${row.event.sequence}   ${range}    ${ja?'読取':'Reads'} ${counts.read??0}   ${ja?'交換':'Swaps'} ${counts.swap??0}`;
    const strip=doc.createElement('div');
    strip.style.cssText='display:flex;gap:3px;margin-top:4px;text-align:center';
    for(const cell of cells){
      const node=doc.createElement('div');
      node.dataset.state=cell.state;
      const bg={active:'#ffd369',fixed:'#77e0c5',excluded:'#bcc9d7',candidate:'#fff'}[cell.state];
      node.style.cssText=`flex:1;min-width:0;color:#12304c;background:${bg};border-radius:5px;padding:3px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis`;
      const index=doc.createElement('small');
      index.textContent='['+cell.i+']'+(cell.state==='fixed'?' ✓':cell.state==='excluded'?' ×':'');
      node.append(index,doc.createElement('br'),doc.createTextNode(cell.text.slice(0,32)));
      strip.append(node);
    }
    box.replaceChildren(head,strip);
    if(!mounted){renderer.addOverlay(box,'scale-centered');mounted=true}
  }
  return {display,clear};
}
