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
  await page.locator('#project').click();
  assert.equal(await page.locator('#record').isVisible(),false);
  assert.equal(await page.locator('#stats').isVisible(),true);
  await page.locator('#project').click();
  assert.equal(await page.locator('#record').isVisible(),true);
  assert.equal(await page.locator('#record').isDisabled(),true);
  assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth));
} finally {
  await browser.close();
}
