import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';

const browser = await chromium.launch(process.env.CHROME ? {executablePath: process.env.CHROME} : {});
try {
  const page = await browser.newPage();
  const source = await readFile(new URL('../lib-module/playback.js', import.meta.url));
  await page.setContent('<div id="panel"></div>');
  await page.evaluate(async url => {
    const {mountPlayback} = await import(url) as typeof import('../src/playback.ts');
    const host = document.getElementById('panel')!;
    const view = mountPlayback(host, true, {
      select() {}, start() {}, stop() {}, clear() {}, close() {view.dispose();},
      highlight(id) {host.dataset.block = id ?? ''; return !!id;}
    });
    view.configure([{id:'s', label:'stage'}],'s',['a']);
    const frames = ['<img src=x>',2,3].map((item,i) => ({
      event:{sequence:i+1, op:'read', threadId:'t', blockId:'block'+i, path:'$[0]'},
      counts:{read:i+1}, elapsed:i, value:[item]
    }));
    view.update({history:{frames, counts:{read:3}, dropped:2}, available:true, active:false, elapsed:2});
  }, 'data:text/javascript;base64,' + source.toString('base64'));
  assert.equal(await page.locator('#step').textContent(),'3 / 3');
  await page.locator('#prev').click();
  assert.equal(await page.locator('#stats').textContent(),'読取2');
  assert.equal(await page.locator('#panel').getAttribute('data-block'),'block1');
  await page.locator('#events').selectOption('0');
  assert.equal(await page.locator('.cell').getAttribute('title'),'"<img src=x>"');
  assert.equal(await page.locator('img').count(),0);
  await page.locator('#speed').selectOption('4×');
  await page.locator('#play').click();
  await page.getByText('3 / 3', {exact:true}).waitFor({timeout:3000});
  assert.equal(await page.locator('#panel').getAttribute('data-block'),'block2');
  await page.locator('#close').click();
  assert.equal(await page.locator('#panel').count(),0);
  await page.setViewportSize({width:320,height:550});
  await page.setContent('<div id="panel"></div>');
  await page.evaluate(async url => {
    const {mountPlayback} = await import(url) as typeof import('../src/playback.ts');
    const view = mountPlayback(document.getElementById('panel')!, false, {
      hosted:true, select() {}, start() {}, stop() {}, clear() {}, close() {}, highlight() {return false;}
    });
    view.configure([{id:'s', label:'stage'}],'s',['a']);
    view.update({history:{frames:[], counts:{read:7}, dropped:0}, available:false, active:false, elapsed:2});
  }, 'data:text/javascript;base64,' + source.toString('base64'));
  assert.equal(await page.locator('#side,#close').count(),0);
  assert.equal(await page.getByRole('tab').count(),3);
  await page.getByRole('tab',{name:'History'}).click();
  assert.ok(await page.locator('#events').isVisible());
  await page.keyboard.press('ArrowRight');
  assert.ok(await page.locator('#stats').isVisible());
  assert.equal(await page.locator('#stats').textContent(),'read7');
  // The window layout replaces a separate projection mode: the text grows with the panel.
  assert.equal(await page.locator('#project').count(),0);
  const size=()=>page.locator('nav button').first().evaluate(node=>parseFloat(getComputedStyle(node).fontSize));
  assert.equal(await size(),14);
  await page.setViewportSize({width:1400,height:900});
  assert.ok(await size()>=24);
  assert.equal(await page.locator('#record').isVisible(),true);
  await page.setViewportSize({width:320,height:550});
  assert.equal(await page.locator('#record').isDisabled(),true);
  assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth));
  // The target list shows the picture of each sprite, and works from the keyboard like a native one.
  await page.setContent('<div id="panel"></div>');
  await page.evaluate(async url => {
    const {mountPlayback} = await import(url) as typeof import('../src/playback.ts');
    const chosen:string[]=[];
    let color='red', closes=0;
    const picture=(fill:string)=>'data:image/svg+xml,'+encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="80"><rect width="40" height="80" fill="${fill}"/></svg>`);
    const view = mountPlayback(document.getElementById('panel')!, true, {
      hosted:true, select(id) {chosen.push(id);}, start() {}, stop() {}, clear() {}, close() {closes++;}, highlight() {return false;}
    });
    view.configure([{id:'stage', label:'ステージ', icon:()=>picture('blue')},{id:'pura', label:'Pura', icon:()=>picture(color)},
      {id:'moko', label:'<b>Moko</b>', icon:()=>undefined}],'pura',['a']);
    view.update({history:{frames:[], counts:{}, dropped:0}, available:true, active:false, elapsed:0});
    Object.assign(window,{chosen,closes:()=>closes,recolor:()=>{color='green';}});
  }, 'data:text/javascript;base64,' + source.toString('base64'));
  const target=page.getByRole('combobox',{name:'対象（スプライト・ステージ） Pura'});
  const options=page.locator('#targets').getByRole('option');
  assert.equal(await target.locator('img').count(),1);
  await page.evaluate(()=>(window as unknown as {recolor():void}).recolor());
  await target.click();
  assert.deepEqual(await options.locator('.caption').allTextContents(),['ステージ','Pura','<b>Moko</b>']);
  assert.equal(await page.locator('#targets img').count(),2);
  assert.ok(await page.locator('#targets img').evaluateAll(images=>images.every(image=>{
    const picture=image.getBoundingClientRect(), row=image.closest('[role=option]')!.getBoundingClientRect();
    return picture.width===24&&picture.top>=row.top&&picture.bottom<=row.bottom;
  })));
  assert.match((await target.locator('img').getAttribute('src'))!,/green/);
  assert.equal(await page.locator('#targets [aria-selected=true]').textContent(),'Pura');
  await page.keyboard.press('Escape');
  assert.equal(await options.count(),0);
  assert.equal(await page.evaluate(()=>(window as unknown as {closes():number}).closes()),0);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('#target-caption').textContent(),'<b>Moko</b>');
  await page.locator('#target').click();
  await options.first().click();
  await page.keyboard.press('p');
  await page.keyboard.press('Enter');
  assert.deepEqual(await page.evaluate(()=>(window as unknown as {chosen:string[]}).chosen),['moko','stage','pura']);
  // The two fields share the row at the width of a split tab; the name suggestions take no room.
  await page.setViewportSize({width:440,height:700});
  const [field,name,row]=await Promise.all(['#target','#name','.selection'].map(id=>page.locator(id).boundingBox()));
  assert.ok(field!.x+field!.width<=name!.x);
  assert.ok(Math.abs(field!.width-name!.width)<1);
  assert.ok(Math.abs(name!.x+name!.width-row!.x-row!.width)<1);
  assert.equal(await page.locator('#names').isVisible(),false);
  await page.locator('#target').click();
  await page.locator('#name').click();
  assert.equal(await options.count(),0);
  assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth));
} finally {
  await browser.close();
}
