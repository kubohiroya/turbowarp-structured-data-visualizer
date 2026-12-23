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
