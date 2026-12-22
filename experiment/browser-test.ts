import {chromium} from 'playwright-core';
import {serve} from './server.ts';
import assert from 'node:assert/strict';
const browser = await chromium.launch({executablePath: process.env.CHROME || '/usr/bin/chromium'});
try {
  for (const wasm of [true, false]) {
    const server = await serve(0, wasm);
    try {
      const page = await browser.newPage();
      const addr = 'http://127.0.0.1:' + server.port;
      const outside: string[] = [];
      page.on('request', (req) => {
        if (!req.url().startsWith(addr + '/')) outside.push(req.url());
      });
      await page.goto(addr);
      await page.waitForSelector('#chart .active');
      await page.selectOption('#view', 'graph');
      await page.selectOption('#mode', 'viz');
      await page.waitForFunction(
        (prefix) => document.querySelector('#status')!.textContent!.startsWith(prefix),
        wasm ? 'viz' : '表に切替'
      );
      if (!wasm) assert.equal(await page.locator('#chart tr').count(), 11);
      await page.selectOption('#mode', 'mermaid');
      await page.waitForFunction(() => document.querySelector('#status')!.textContent!.startsWith('mermaid'));
      assert.equal(await page.locator('#chart [data-key]').count(), 10);
      assert.equal(
        await page.locator('#chart :is(a,script,style,foreignObject,image,[href],[onclick])').count(),
        0
      );
      assert.ok((await page.locator('#chart .active rect').count()) > 0);
      assert.match(await page.inputValue('textarea'), /n9 --> n0/);
      await page.click('#next');
      assert.match(await page.innerText('#status'), /点1/);
      if (process.env.SNAPSHOT) await page.screenshot({path: process.env.SNAPSHOT});
      await page.evaluate(() => {
        document.querySelector<HTMLButtonElement>('#edit')!.click();
        document.querySelector<HTMLButtonElement>('#stop')!.click();
      });
      await page.waitForTimeout(300);
      assert.match(await page.innerText('#status'), /中止/);
      assert.equal(await page.locator('#chart [data-key]').count(), 10);
      assert.deepEqual(outside, []);
      await page.close();
      console.log('PASS wasm=' + wasm);
    } finally {
      server.close();
    }
  }
} finally {
  await browser.close();
}
