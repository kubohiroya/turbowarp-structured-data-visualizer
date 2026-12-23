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
} finally {
  await browser.close();
}
