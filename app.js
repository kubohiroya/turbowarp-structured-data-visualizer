import {fixture,mermaidSource,dotSource} from './graph.js';
const $=id=>document.getElementById(id), chart=$('chart');
const svg=(tag,attrs={})=>{
  const e=document.createElementNS('http://www.w3.org/2000/svg',tag);
  Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v));
  return e;
};
let worker, rejectPending, token=0, current, active, renderer;
function cancel(){
  token++;
  worker?.terminate();
  worker=null;
  rejectPending?.(Error('cancelled'));
}
function positions(data) {
  worker ||= new Worker('./viz-worker.js',{type:'module'});
  return new Promise((resolve,reject)=>{
    rejectPending=reject;
    worker.onmessage=e=>typeof e.data==='string'?reject(Error(e.data)):resolve(e.data);
    worker.onerror=e=>reject(Error(e.message));
    worker.postMessage(dotSource(data));
  });
}
function table(data){
  const el=document.createElement('table');
  const row=el.insertRow();
  for(const title of ['図のID','番号','ID','値','接続先ID']){
    const th=document.createElement('th');th.textContent=title;row.append(th);
  }
  const adjacent=new Map(data.items.map(n=>[n.key,[]]));
  for(const [a,b] of data.links) adjacent.get(a).push(data.items[+b.slice(1)].id);
  data.items.forEach((n,i)=>{
    const r=el.insertRow();r.dataset.key=n.key;
    for(const v of [n.key,i,n.id,n.label,adjacent.get(n.key).join(', ')]) r.insertCell().textContent=v;
  });
  return el;
}
function arrows(root){
  const marker=svg('marker',{id:'tip',viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:7,markerHeight:7,orient:'auto'});
  marker.append(svg('path',{d:'M0 0L10 5L0 10Z'}));root.append(marker);
}
async function diagram(data,id){
  const {default:m}=await import('mermaid');
  m.initialize({startOnLoad:false,securityLevel:'strict',htmlLabels:false,maxEdges:1000,
    maxTextSize:300000,flowchart:{htmlLabels:false,useMaxWidth:false}});
  const rendered=await m.render('diagram'+id,mermaidSource(data));
  const doc=new DOMParser().parseFromString(rendered.svg,'image/svg+xml');
  // Rebuild geometry. Never attach generated HTML, URLs, CSS, listeners or foreignObject.
  const allowed=['svg','g','path','rect','text','tspan','circle','polygon'];
  function copy(src){
    const dest=svg(src.localName);
    for(const a of src.attributes) if(['x','y','dx','dy','width','height','d','points','viewBox','transform','text-anchor','rx','ry'].includes(a.name))
      dest.setAttribute(a.name,a.value);
    const key=src.id.match(/^flowchart-(n\d+)-\d+$/)?.[1];
    if(key)dest.dataset.key=key;
    for(const c of src.childNodes){
      if(c.nodeType===3) dest.append(c.textContent);
      else if(allowed.includes(c.localName)&&!c.classList.contains('labelBkg')) dest.append(copy(c));
    }
    return dest;
  }
  const root=copy(doc.documentElement);
  if(root.querySelectorAll('[data-key]').length!==data.items.length)throw Error('Mermaid node mismatch');
  arrows(root);return root;
}
function boxes(data,coords,join){
  const root=join&&renderer==='d3'&&chart.firstElementChild?.localName==='svg'?chart.firstElementChild:svg('svg');
  if(!root.querySelector('marker'))arrows(root);
  const byID=new Map(coords.map(([id,x,y])=>[id,[x,y]]));
  const p=id=>byID.get(id);
  const xs=coords.map(c=>c[1]),ys=coords.map(c=>c[2]);
  const x=Math.min(...xs)-46,y=Math.min(...ys)-25;
  const w=Math.max(...xs)-x+46,h=Math.max(...ys)-y+25;
  root.setAttribute('viewBox',[x,y,w,h].join(' '));
  root.setAttribute('width',w);root.setAttribute('height',h);
  // Separate the one teaching back edge from the spanning tree. Keep its arrow visible.
  const links=data.links.filter(([,to])=>to!=='n0');
  const back=data.links.find(([,to])=>to==='n0');
  root.querySelector('path[data-back]')?.remove();
  if(back){
    const [ax,ay]=p(back[0]),[bx,by]=p(back[1]);
    root.append(svg('path',{'data-back':'',d:'M'+(ax+34)+' '+ay+' H'+(x+w-4)+' V'+by+' H'+(bx+34)}));
  }
  if(join)join(root,data.items,links,p);
  else{
    for(const [a,b] of links)root.append(svg('line',{x1:p(a)[0],y1:p(a)[1]+15,x2:p(b)[0],y2:p(b)[1]-15}));
    for(const n of data.items){
      const g=svg('g',{'data-key':n.key,transform:'translate('+p(n.key)+')'});
      const label=svg('text',{y:5,'text-anchor':'middle'});label.textContent=n.label;
      g.append(svg('rect',{x:-34,y:-15,width:68,height:30}),label);root.append(g);
    }
  }
  return root;
}
async function draw(mode,view,n){
  const id=++token,data=fixture(view,n);
  let el;
  if(view==='table')el=table(data);
  else if(view==='array')el=boxes(data,data.items.map(({key},i)=>[key,80*i,0]));
  else if(mode==='mermaid')el=await diagram(data,id);
  else if(mode==='d3'){
    const d=await import('./d3.js');
    if(id!==token)return;
    el=boxes(data,d.layout(data),d.join);
  }else el=boxes(data,await positions(data));
  if(id!==token)return;
  current=data; renderer=view==='table'||view==='array'?view:mode;
  if(chart.firstChild!==el)chart.replaceChildren(el);
  $('legend').replaceChildren(table(data));
  $('export').hidden=!data.links.length;
  document.querySelector('textarea').value=['```mermaid',mermaidSource(data),'```'].join('\n');
  mark(0);
}
function mark(i){
  active?.classList.remove('active');
  active=chart.querySelector('[data-key="n'+i+'"]');
  active.classList.add('active');
  $('status').textContent=renderer+'　'+current.items.length+' 個　選択中 '+current.items[i].label;
}
let cursor=0,removed=false,busy=false;
async function refresh(){
  const v=$('view').value;
  $('mode').disabled=v==='array'||v==='table';
  cursor=0;
  if (busy) cancel();
  busy=true;
  const id=token+1;
  try{await draw($('mode').value,v,+$('size').value-Number(removed))}
  catch(e){
    if(id===token){
      cancel();
      current=fixture(v,+$('size').value-Number(removed));
      renderer='table';
      chart.replaceChildren(table(current));$('legend').replaceChildren();
      $('export').hidden=true;
      $('status').textContent='表に切替 '+e.message;
      busy=false;
    }
  }finally{if(id===token)busy=false}
}
for(const select of document.querySelectorAll('select'))select.onchange=()=>{removed=false;refresh()};
$('edit').onclick=()=>{removed=!removed;refresh()};
$('next').onclick=()=>{if(current)mark(++cursor%current.items.length)};
$('stop').onclick=()=>{cancel();busy=false;$('status').textContent='更新を中止しました'};
if(location.hash==='#bench')window.lab={draw,mark,cancel};else refresh();
