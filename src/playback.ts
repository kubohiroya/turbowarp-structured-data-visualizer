import {playbackStatus} from './playback-status.js';
import {stageView,type StageRenderer,type Bounds} from './stage.js';
export {stageView} from './stage.js';
// Presentation only. The host owns recording, selection and VM lifecycle.
interface Row {
  event: {sequence:number; op:string; path?:string; blockId?:string; threadId:string;
    error?:{code:string}; diff?:unknown; catalog?:{id:string; version:string; operationId:string}};
  value: unknown;
  counts: object;
  elapsed: number;
}
interface State {
  history: {frames:Row[]; counts:object; dropped:number};
  active:boolean;
  waiting?:boolean;
  available:boolean;
  elapsed:number;
}
interface TargetItem {
  id:string;
  label:string;
  /** The costume or backdrop on show now. Read again each time the list opens. */
  icon?():string|undefined;
}
interface Actions {
  renderer?:StageRenderer;
  bounds?(event:object):Bounds|undefined;
  hosted?:boolean;
  start(name:string, limit:number):void;
  stop():void;
  clear():void;
  close():void;
  names?():string[];
  select(id:string):void;
  highlight(id?:string):boolean;
}
const styles = `
:host{all:initial;position:fixed;right:14px;top:64px;z-index:9999;width:min(390px,96vw);color:#192b40;background:white;
box-shadow:0 10px 42px #0f254440;border:1px solid #aabed1;border-radius:14px;overflow:auto;max-height:calc(100vh - 76px);font:14px/1.45 system-ui,sans-serif}
*{box-sizing:border-box}header,footer,.line,.controls,.stats{display:flex;align-items:center;gap:6px}
header{padding:10px 14px;color:white;background:#18395a;position:sticky;top:0;z-index:1}
strong,.grow{flex:1;min-width:0}main{padding:12px;display:grid;gap:10px;grid-template-columns:minmax(0,1fr)}
button,select,input{color:inherit;background:white;border:1px solid #aec0d2;border-radius:7px;padding:6px;font:inherit;min-width:0;max-width:100%}
button{cursor:pointer;font-weight:600}button:hover:enabled{background:#d9f2fb;color:#12395b}
button:disabled,input:disabled,select:disabled{opacity:.52;cursor:default}
header button{background:transparent;border:none;padding:3px 7px}
#record{background:#006955;color:white;border-color:transparent;padding:7px 13px}
#record[data-on]{background:#b23334}
.selection{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:6px}.selection>:not(datalist){display:grid;grid-template-columns:minmax(0,1fr);gap:3px;align-content:start;min-width:0;font-weight:600;font-size:12px}.selection :is(#target,input){width:100%;min-height:35px;font-size:14px;font-weight:400}
.picker{position:relative;min-width:0}#target{display:flex;align-items:center;gap:7px;padding:4px 8px;text-align:start}
#target::after{content:'';flex:none;width:7px;height:7px;margin:-4px 3px 0 auto;border:solid;border-width:0 2px 2px 0;transform:rotate(45deg)}
.icon{flex:none;width:24px;height:24px}.icon img{display:block;width:24px;height:24px;object-fit:contain;background:white;border-radius:4px;box-shadow:0 0 0 1px #c3d0dd}
.caption{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#targets{position:absolute;top:calc(100% + 3px);left:0;z-index:3;min-width:100%;max-width:min(320px,80vw);max-height:280px;overflow:auto;padding:4px;
background:white;border:1px solid #aec0d2;border-radius:7px;box-shadow:0 6px 20px #0f254440;font-size:14px;font-weight:400}
#targets[hidden]{display:none}[role=option]{display:flex;align-items:center;gap:7px;padding:4px 6px;border-radius:5px;cursor:pointer}
[role=option][data-active]{background:#d9f2fb;color:#12395b}[role=option][aria-selected=true]{font-weight:600}
[role=option][aria-selected=true]::after{content:'✓';margin-inline-start:auto}
#status{font-weight:600;color:#006955}#op{font-weight:650;overflow-wrap:anywhere}
.stats{display:grid;grid-template-columns:repeat(4,1fr);font-size:12px}
.stats div{background:#eef4fa;color:#30475f;text-align:center;border-radius:6px;padding:5px}
.stats b{display:block;font-size:17px;color:#102c50;font-variant-numeric:tabular-nums}
#values[data-empty]{align-items:center;color:inherit}#values[data-empty] small{font-size:13px}
#values{display:flex;align-items:end;overflow:auto;gap:4px;min-height:48px;background:#f5f8fb;border-radius:7px;padding:9px}
.cell{min-width:38px;flex:1;text-align:center;padding:4px;border-radius:5px;background:#dfecf9;font-size:14px;white-space:pre}
.cell i{display:block;background:#3474ac;border-radius:3px;margin:2px 2px 4px}
.cell.active{background:#ffdf90;color:#472600;outline:2px solid #a96000}.active i{background:#a96000}
small,summary{color:#466078;font-size:12px}summary{cursor:pointer}
pre{white-space:pre-wrap;overflow-wrap:anywhere;max-height:128px;overflow:auto;margin:5px 0}
#events{width:100%;font:13px/1.5 system-ui;padding:2px}option{padding:4px 6px}
input[type=range]{padding:0;accent-color:#006955}#warning{color:#99420b}
:focus-visible{outline:3px solid #2986cf;outline-offset:1px}
`;
export function mountPlayback(host:HTMLElement, ja:boolean, actions:Actions) {
  const doc=host.ownerDocument;
  const root=host.attachShadow({mode:'open'});
  const t=(jp:string,en:string)=>ja?jp:en;
  const labels:Record<string,string>=ja ? {snapshot:'初期値',read:'読取',write:'書込',swap:'交換',compare:'明示比較',
    insert:'挿入',delete:'削除',failed:'失敗',step:'ステップ',mark:'目印'} : {compare:'explicit cmp'};
  const title=actions.hosted?t('データ構造の観察','Data Structure Inspector'):t('操作履歴','Operation history');
  host.setAttribute('role',actions.hosted?'region':'dialog');
  host.setAttribute('aria-label',title);
  // Only static translations are interpolated. All project text is inserted as textContent.
  root.innerHTML=`<style>${styles}</style><header><strong>${title}</strong>
    <button id="side" aria-label="${t('左右に移動','Switch side')}">↔</button>
    <button id="close" aria-label="${t('閉じて消去','Close and discard')}">✕</button></header>
    <main><div class="selection"><div><span id="target-label">${t('対象（スプライト・ステージ）','Target (sprite or stage)')}</span>
    <div class="picker"><button type="button" id="target" role="combobox" aria-haspopup="listbox" aria-expanded="false" aria-controls="targets" aria-labelledby="target-label target-caption"></button>
    <div id="targets" role="listbox" aria-labelledby="target-label" hidden></div></div></div>
    <label for="name">${t('データ名','Data name')}<input id="name" list="names" autocomplete="off" placeholder="${t('データ名','Data name')}"></label><datalist id="names"></datalist></div>
    <div class="line"><button id="record"></button><select class="grow" id="limit" aria-label="${t('履歴の上限','History limit')}">
    <option value="1000">${t('履歴 1,000件','1,000 events')}</option><option value="100">${t('履歴 100件','100 events')}</option>
    <option value="0">${t('集計のみ','Counts only')}</option></select><button id="clear">${t('消去','Clear')}</button></div>
    <small id="hint"></small><div class="line"><span id="status" role="status" aria-live="polite"></span><span class="grow"></span><small id="time"></small></div>
    <label id="stage-option" hidden><input id="stage" type="checkbox"> ${t('配列をステージにも表示','Show array on stage')}</label>
    <small id="stage-help" hidden>${t('実行画面が隠れるときは観察をタブで表示し、会話の「ステージ」を押します。','If the run view is hidden, dock the inspector in a tab and choose Stage in the guide.')}</small>
    <div id="stats" class="stats"></div><div id="op"></div><div id="values"></div>
    <div class="line"><input id="seek" class="grow" type="range" min="0" value="0" aria-label="${t('履歴の位置','Seek')}"><output id="step"></output></div>
    <div class="controls"><button id="prev" aria-label="${t('前の操作','Previous')}">◀</button>
    <button id="play" class="grow"></button><button id="next" aria-label="${t('次の操作','Next')}">▶</button>
    <select id="speed" aria-label="${t('再生速度','Playback speed')}"><option>0.5×</option><option selected>1×</option><option>2×</option><option>4×</option></select>
    <button id="end">${t('最新','Latest')}</button></div>
    <select id="events" size="5" aria-label="${title}"></select><small id="warning"></small>
    <details><summary>${t('値・実行ブロック・累計','Value, block and totals')}</summary><pre id="detail"></pre></details>
    <small>${t('比較は明示イベントのみ。再生は記録の閲覧です。次の実行・対象変更・閉じる操作で消去します。','Only explicit comparisons count. Replay never runs code. Next run, change of selection or close clears history.')}</small></main>`;
  if(actions.hosted){
    root.querySelector('header')?.remove();
    const css=doc.createElement('style');
    css.textContent=`
      :host{position:static;display:block;width:100%;flex:1;min-height:0;max-height:none;box-shadow:none;border:0;border-radius:0}
      [hidden]{display:none!important}.line,.controls{flex-wrap:wrap}.line .grow{flex:1 1 90px}
      nav{display:flex;gap:4px;border-bottom:1px solid #cad8e6}
      nav button{flex:1;border:none;border-radius:6px 6px 0 0}
      nav [aria-selected=true]{background:#e1effc;color:#14487c;box-shadow:inset 0 -3px #2567ab}
      .stats{grid-template-columns:repeat(auto-fit,minmax(80px,1fr))}
      #values{min-height:120px}
      /* A wide panel, such as a window opened on a projector, shows the data in larger text. */
      :host{container-type:inline-size}
      :is(.cell,#op,#events,nav button){font-size:clamp(14px,2cqi,32px)}
      .stats b{font-size:clamp(22px,2.4cqi,40px)}
      .cell.active::before{content:'◆ ';font-size:.7em}
      @media(prefers-color-scheme:dark){
        :host{background:#202834;color:#eff5fc}
        button,select,input,.stats div,#values,#targets{background:#303d4d;color:#eff5fc}
        [role=option][data-active]{background:#47607c;color:white}
        small,summary,.stats b{color:#dce8f7}#status{color:#7be5c9}#warning{color:#ffbf88}
        .cell{color:#18395a}
      }
    `;
    root.append(css);
    const tabs=doc.createElement('nav');
    tabs.setAttribute('role','tablist');
    tabs.setAttribute('aria-label',title);
    const panels=['values','events','stats'].map(id=>root.getElementById(id)!);
    const labels=[t('データ','Data'),t('履歴','History'),t('計測','Metrics')];
    const activate=(index:number)=>{
      panels.forEach((panel,i)=>{
        panel.hidden=i!==index;
        const tab=tabs.children[i] as HTMLButtonElement;
        tab.tabIndex=i===index?0:-1;
        tab.setAttribute('aria-selected',String(i===index));
      });
    };
    panels.forEach((panel,i)=>{
      const tab=doc.createElement('button');
      tab.id='tab-'+panel.id;
      tab.textContent=labels[i]!;
      tab.setAttribute('role','tab');
      tab.setAttribute('aria-controls',panel.id);
      panel.setAttribute('aria-labelledby',tab.id);
      tab.onclick=()=>activate(i);
      tab.onkeydown=e=>{
        if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;
        e.preventDefault();
        const next=e.key==='Home'?0:e.key==='End'?2:(i+(e.key==='ArrowRight'?1:2))%3;
        activate(next);(tabs.children[next] as HTMLElement).focus();
      };
      tabs.append(tab);
    });
    root.getElementById('op')!.before(tabs);
    tabs.after(...panels);
    activate(0);
    root.querySelector('main > small:last-child')!.textContent=t(
      '比較は明示イベントのみ。再生では作品は変わりません。次の実行・対象変更で履歴を消去します。',
      'Only explicit comparisons count. Replay leaves the project unchanged. A new run or selection clears history.');
  }
  const el=<T extends HTMLElement=HTMLButtonElement>(id:string)=>root.getElementById(id) as T;
  const input=el<HTMLInputElement>('name'),target=el('target'),targetList=el<HTMLElement>('targets'),list=el<HTMLSelectElement>('events');
  const slider=el<HTMLInputElement>('seek'),speed=el<HTMLSelectElement>('speed');
  const option=(text:string,value:string)=>{
    const item=doc.createElement('option');item.value=value;item.textContent=text;return item;
  };
  let targets:TargetItem[]=[], targetId='', activeTarget=-1, typed='', typedAt=0;
  const iconOf=(item?:TargetItem)=>{
    const box=doc.createElement('span');
    box.className='icon';
    const source=item?.icon?.();
    if(source){
      const image=doc.createElement('img');
      image.alt='';image.src=source;image.onerror=()=>image.remove();
      box.append(image);
    }
    return box;
  };
  const captionOf=(item?:TargetItem)=>{
    const text=doc.createElement('span');
    text.className='caption';text.textContent=item?.label??'';
    return text;
  };
  const showTarget=()=>{
    const item=targets.find(({id})=>id===targetId);
    const caption=captionOf(item);
    caption.id='target-caption';
    target.replaceChildren(...item?.icon?[iconOf(item)]:[],caption);
  };
  const activateTarget=(index:number)=>{
    activeTarget=Math.max(0,Math.min(index,targets.length-1));
    Array.from(targetList.children).forEach((node,i)=>node.toggleAttribute('data-active',i===activeTarget));
    const node=targetList.children[activeTarget];
    target.setAttribute('aria-activedescendant',node?.id??'');
    node?.scrollIntoView?.({block:'nearest'});
  };
  const closeTargets=()=>{
    targetList.hidden=true;
    targetList.replaceChildren();
    target.setAttribute('aria-expanded','false');
    target.removeAttribute('aria-activedescendant');
  };
  const chooseTarget=(index:number)=>{
    const item=targets[index];
    closeTargets();
    if(!item||item.id===targetId)return;
    targetId=item.id;
    showTarget();
    actions.select(item.id);
  };
  const openTargets=()=>{
    if(!targets.length)return;
    showTarget();
    const icons=targets.some(item=>item.icon);
    targetList.replaceChildren(...targets.map((item,i)=>{
      const node=doc.createElement('div');
      node.id='target-'+i;
      node.setAttribute('role','option');
      node.setAttribute('aria-selected',String(item.id===targetId));
      node.append(...icons?[iconOf(item)]:[],captionOf(item));
      node.onpointermove=()=>{if(activeTarget!==i)activateTarget(i)};
      node.onclick=()=>chooseTarget(i);
      return node;
    }));
    targetList.hidden=false;
    target.setAttribute('aria-expanded','true');
    activateTarget(targets.findIndex(({id})=>id===targetId));
  };
  // The button keeps the focus, so leaving it is what closes the list.
  targetList.onpointerdown=event=>event.preventDefault();
  target.onblur=closeTargets;
  target.onclick=()=>targetList.hidden?openTargets():closeTargets();
  target.onkeydown=event=>{
    const {key}=event;
    if(event.ctrlKey||event.metaKey||event.altKey)return;
    const isOpen=!targetList.hidden;
    if(key==='Tab')return;
    if(key==='Escape'){
      if(!isOpen)return;
      event.stopPropagation();closeTargets();
    }else if(['ArrowDown','ArrowUp','Home','End'].includes(key)){
      if(!isOpen)openTargets();
      else activateTarget(key==='Home'?0:key==='End'?targets.length-1:activeTarget+(key==='ArrowDown'?1:-1));
    }else if(isOpen&&(key==='Enter'||key===' '))chooseTarget(activeTarget);
    else if(key.length===1&&key!==' '){
      if(!isOpen)openTargets();
      typed=event.timeStamp-typedAt>700?key:typed+key;
      typedAt=event.timeStamp;
      const found=targets.findIndex(({label})=>label.toLowerCase().startsWith(typed.toLowerCase()));
      if(found>=0)activateTarget(found);
    }else return;
    event.preventDefault();
  };
  let state:State, selected:number|undefined, timer:ReturnType<typeof setInterval>|undefined;
  const mirror=actions.renderer?stageView(actions.renderer,doc,ja):undefined;
  const stage=el('stage') as HTMLInputElement;
  el('stage-option').hidden=!mirror;
  stage.onchange=()=>render();
  let shown:Row|undefined;
  let attempted=false, shownEmpty='';
  let mirrored:Row|undefined;
  function unmount(){mirror?.clear();mirrored=undefined}
  const stop=()=>{if(timer!==undefined)clearInterval(timer);timer=undefined};
  const label=(row:Row)=>{
    const e=row.event;
    const diff=e.diff as {indices?:number[];opcode?:string}|undefined;
    return [e.sequence,labels[e.op]||e.op,diff?.opcode,e.path,diff?.indices?.join(' ↔ '),e.error?.code].filter(Boolean).join('  ');
  };
  function showValue(row?:Row, empty='') {
    const container=el('values');container.replaceChildren();
    container.toggleAttribute('data-empty',!row||row.value===undefined);
    if(!row||row.value===undefined){
      const message=doc.createElement('small');
      message.textContent=row?t('この操作時点の値はありません。','No value at this operation.'):empty;
      container.append(message);return;
    }
    const value=row.value;
    if(!Array.isArray(value)||!value.length){
      const pre=doc.createElement('pre');pre.textContent=JSON.stringify(value,null,2).slice(0,3000);container.append(pre);return;
    }
    const focus=(row.event.diff as {indices?:number[]})?.indices??[];
    const index=/^\$\[(\d+)\]/.exec(row.event.path||'');
    const active=new Set(index?[Number(index[1])]:focus);
    const first=Math.min(Math.max(0,(Array.from(active)[0]??0)-3),Math.max(0,value.length-64));
    const part:unknown[]=value.slice(first,first+64);
    const max=Math.max(1,...part.map(n=>typeof n==='number'?Math.abs(n):0));
    part.forEach((item,i)=>{
      const cell=doc.createElement('div'),key=first+i;
      cell.className='cell'+(active.has(key)?' active':'');
      const text=JSON.stringify(item);cell.title=text;cell.textContent=text.slice(0,30);
      if(typeof item==='number'){const bar=doc.createElement('i');bar.style.height=Math.round(44*Math.abs(item)/max)+'px';cell.append(bar)}
      cell.append(doc.createTextNode('\n['+key+']'));container.append(cell);
    });
    const mark=container.querySelector<HTMLElement>('.active');
    container.scrollLeft=mark?mark.offsetLeft-container.offsetLeft-90:0;
    if(part.length<value.length)container.append(doc.createTextNode('… / '+value.length));
  }
  const render=()=>{
    const {frames,counts,dropped}=state.history;
    const last=frames.length-1;
    const cursor=!frames.length||selected===undefined?last:Math.max(0,frames.findIndex(r=>r.event.sequence===selected));
    const row=frames[cursor];
    if(!row)stop();
    el('record').textContent=state.active?t('記録終了','End recording'):t('記録開始','Record');
    el('record').toggleAttribute('data-on',state.active);
    el('record').disabled=!state.active&&(!state.available||!input.value.trim()||!targetId);
    input.disabled=el('limit').disabled=state.active;
    const feedback=playbackStatus({available:state.available,target:Boolean(targetId),
      name:Boolean(input.value.trim()),active:state.active,waiting:Boolean(state.waiting),
      attempted,frames:frames.length,counts,replaying:Boolean(timer),
      history:selected!==undefined},ja);
    if(el('hint').textContent!==feedback.hint)el('hint').textContent=feedback.hint;
    if(el('status').textContent!==feedback.status)el('status').textContent=feedback.status;

    el('time').textContent=t('経過 ','Elapsed ')+Math.round(row?.elapsed??state.elapsed)+' ms';
    const stats=el('stats');stats.replaceChildren();
    for(const [key,value] of Object.entries(row?.counts??counts)){
      const box=doc.createElement('div'),b=doc.createElement('b');
      b.textContent=String(value);box.append(labels[key]||key,b);stats.append(box);
    }
    el('op').textContent=row?label(row):'';
    if(row!==shown||(!row&&shownEmpty!==feedback.empty)){showValue(row,feedback.empty);shown=row;shownEmpty=feedback.empty}
    el('stage-help').hidden=!stage.checked;
    if(!stage.checked||!row)unmount();
    else if(mirror&&row!==mirrored){
      try{mirror.display(row,actions.bounds?.(row.event));mirrored=row}
      catch{unmount();stage.checked=false;el('stage-option').hidden=true}
    }
    const found=actions.highlight(row?.event.blockId);
    el('warning').textContent=[dropped?t('上限により除外 ','Discarded ')+dropped:'',
      row?.event.blockId&&!found?t('対象のコードを開いてください','Open the target code to see the block'):''].filter(Boolean).join(' · ');
    el('detail').textContent=JSON.stringify({block:row?.event.blockId,thread:row?.event.threadId,catalog:row?.event.catalog,totals:counts,value:row?.value},null,2).slice(0,12000);
    slider.max=String(Math.max(last,0));slider.value=String(Math.max(cursor,0));slider.disabled=last<1;
    el('step').textContent=frames.length?(cursor+1)+' / '+frames.length:t('履歴なし','No history');
    el('prev').disabled=cursor<1;el('next').disabled=cursor>=last;el('play').disabled=last<1;
    el('play').textContent=timer?t('一時停止','Pause'):t('再生','Play');
    const first=Math.max(0,Math.min(cursor-20,last-59));
    list.replaceChildren(...frames.slice(first,first+60).map((r,i)=>option(label(r),String(first+i))));
    list.selectedIndex=cursor-first;
  };
  const seek=(i:number)=>{stop();selected=state.history.frames[i]?.event.sequence;render()};
  slider.oninput=()=>seek(+slider.value);
  list.onchange=()=>seek(+list.value);
  el('prev').onclick=()=>seek(+slider.value-1);
  el('next').onclick=()=>seek(+slider.value+1);
  el('end').onclick=()=>seek(-1);
  const play=()=>{
    stop();
    if(+slider.value===state.history.frames.length-1)seek(0);
    timer=setInterval(()=>{
      const frames=state.history.frames;
      selected=frames[+slider.value+1]?.event.sequence;
      if(+slider.value+2>=frames.length)stop();
      render();
    },800/parseFloat(speed.value));render();
  };
  speed.onchange=()=>{if(timer)play()};
  el('play').onclick=()=>{if(timer){stop();render()}else play()};
  el('record').onclick=()=>state.active?actions.stop():actions.start(input.value.trim(),+el<HTMLSelectElement>('limit').value);
  // Refresh suggestions only. Reconfiguring here would overwrite a typed name.
  const setNames=(names:string[])=>el('names').replaceChildren(...names.map(name=>option(name,name)));
  const refreshNames=()=>{if(actions.names)setNames(actions.names())};
  input.onfocus=refreshNames;
  input.onpointerdown=()=>{if(root.activeElement===input)refreshNames()};
  input.oninput=()=>actions.clear();
  el('clear').onclick=()=>actions.clear();
  if(!actions.hosted)el('close').onclick=()=>actions.close();
  if(!actions.hosted)el('side').onclick=()=>{host.style.left=host.style.left?'':'12px';host.style.right=host.style.left?'auto':''};
  root.addEventListener('keydown',event=>{event.stopPropagation();if((event as KeyboardEvent).key==='Escape') actions.close()});
  root.addEventListener('keyup',event=>event.stopPropagation());
  return {
    configure(items:TargetItem[],id:string,names:string[]){
      closeTargets();targets=items;targetId=items.some(item=>item.id===id)?id:'';showTarget();
      setNames(names);input.value=names[0]??'';
    },
    update(next:State){if(state?.history!==next.history){stop();selected=undefined}if(state?.history!==next.history)attempted=next.active;else if(next.active)attempted=true;state=next;render()},
    suspend(){stop();unmount()},
    dispose(){stop();unmount();host.remove()}
  };
}
