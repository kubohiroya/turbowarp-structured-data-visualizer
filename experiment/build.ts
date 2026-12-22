import {build} from 'esbuild';
import {copyFile, rm, writeFile} from 'node:fs/promises';
await rm('dist', {recursive: true, force: true});
const result = await build({
  entryPoints: ['app.ts', 'viz-worker.ts'],
  outdir: 'dist',
  format: 'esm',
  bundle: true,
  splitting: true,
  minify: true,
  metafile: true,
  legalComments: 'external'
});
await copyFile('index.html', 'dist/index.html');
await writeFile('dist/meta.json', JSON.stringify(result.metafile));
