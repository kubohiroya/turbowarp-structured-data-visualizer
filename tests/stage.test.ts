import {expect, test} from 'vitest';
import {stageWindow} from '../src/stage.js';

test('access, excluded interval and sorted suffix belong to the selected frame',()=>{
  const row={value:[1,3,5,7,9,11,13,15],event:{sequence:4,op:'read',path:'$[4]'},counts:{}};
  expect(stageWindow(row,{low:4,mid:4,high:4}).map(c=>c.state)).toEqual(
    row.value.map((_,i)=>i===4?'active':'excluded'));
  const swap={...row,value:[1,3,2,3],event:{sequence:9,op:'swap',diff:{indices:[1,2]}}};
  expect(stageWindow(swap,{end:2}).map(c=>c.state)).toEqual(['candidate','active','active','fixed']);
  expect(stageWindow({...row,value:null})).toEqual([]);
  expect(stageWindow({...row,value:Array(100).fill(0),event:{...row.event,path:'$[99]'}}).at(-1)?.i).toBe(99);
});

test('a paused view follows native size changes without a new trace event',async()=>{
  const {stageView}=await import('../src/stage.js');
  const element=()=>({style:{cssText:''},dataset:{},append(){},replaceChildren(){}});
  const doc={createElement:element,createTextNode:String} as unknown as Document;
  const nodes=new Set<HTMLElement>();
  const view=stageView({addOverlay:node=>nodes.add(node),removeOverlay:node=>nodes.delete(node)},doc,true);
  view.display({value:[1,2],event:{sequence:1,op:'read'},counts:{}});
  const css=[...nodes][0]!.style.cssText;
  expect(css).toContain('top:calc(-31% + 2px)');
  expect(css).toContain('width:calc(100% - 16px)');
  expect(css).toContain('pointer-events:none');
  view.clear();
  expect(nodes.size).toBe(0);
});
