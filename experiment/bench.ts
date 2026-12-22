import {chromium} from 'playwright-core';
import {gzipSync} from 'node:zlib';
import {readFileSync, writeFileSync} from 'node:fs';
import {serve} from './server.ts';
import assert from 'node:assert/strict';
const server = await serve(),
  addr = 'http://127.0.0.1:' + server.port;
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-precise-memory-info', '--disable-gpu']
});
const rows = [];
try {
  const cases: [string, string][] = [
    ['mermaid', 'tree'],
    ['mermaid', 'graph'],
    ['viz', 'tree'],
    ['viz', 'graph'],
    ['d3', 'tree'],
    ['d3', 'graph'],
    ['native', 'array'],
    ['native', 'table']
  ];
  const reps = process.argv.includes('--smoke') ? 2 : 20;
  for (const [mode, view] of cases)
    for (const size of reps === 2 ? [10] : [10, 100, 500]) {
      const page = await browser.newPage({viewport: {width: 1280, height: 720}});
      const paths = new Set<string>();
      page.on('request', (r) => paths.add(r.url()));
      page.on('pageerror', (e) => console.error(e.message));
      try {
        await page.goto(addr + '/#bench');
        const metrics = await page.evaluate(
          async ({mode, view, size, reps}) => {
            const measure = async (fn: () => void | Promise<void>) => {
              const t = performance.now();
              await fn();
              document.querySelector('#chart')!.getBoundingClientRect();
              return performance.now() - t;
            };
            const points = () =>
              Array.from(document.querySelectorAll('#chart [data-key]'), (node) => {
                const {x, y} = node.getBoundingClientRect();
                return [x, y];
              });
            const p95 = (xs: number[]) =>
              +xs.sort((a, b) => a - b)[Math.ceil(xs.length * 0.95) - 1]!.toFixed(2);
            const first = await measure(() => window.lab.draw(mode, view, size));
            const before = points(),
              highlight = [],
              edit = [];
            for (let i = 0; i < reps; i++) highlight.push(await measure(() => window.lab.mark(i % size)));
            const highlighted = points();
            for (let i = 0; i < reps; i++)
              edit.push(await measure(() => window.lab.draw(mode, view, size - (i % 2 === 0 ? 1 : 0))));
            await window.lab.draw(mode, view, size - 1);
            const delta = (ps: number[][]) =>
              Math.max(...ps.map(([x, y], i) => Math.hypot(x! - before[i]![0]!, y! - before[i]![1]!)));
            if (before.length !== size || !document.querySelector('#chart')!.textContent!.includes('点0'))
              throw Error('node or label mismatch');
            return {
              first: +first.toFixed(2),
              mark: p95(highlight),
              edit: p95(edit),
              markShift: delta(highlighted),
              editShift: +delta(points()).toFixed(1),
              heapMB: Math.round(
                (performance as Performance & {memory: {usedJSHeapSize: number}}).memory.usedJSHeapSize / 1e6
              )
            };
          },
          {mode, view, size, reps}
        );
        let gzip = 0;
        for (const url of paths) {
          assert.ok(url.startsWith(addr + '/'));
          const file = new URL(url).pathname;
          if (file.endsWith('.js')) gzip += gzipSync(readFileSync('dist' + file)).length;
        }
        const row = {mode, view, size, ...metrics, gzip};
        console.log(row);
        rows.push(row);
      } finally {
        await page.close();
      }
    }
  if (reps === 20)
    writeFileSync(
      'results.json',
      JSON.stringify({browser: browser.version(), node: process.version, reps, rows}, null, 2) + '\n'
    );
} finally {
  await browser.close();
  server.close();
}
