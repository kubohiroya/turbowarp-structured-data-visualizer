import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import japanese from '../src/ja.json' with {type: 'json'};
import config from '../src/extension-config.json' with {type: 'json'};
import definitions from '../src/block-definitions.json' with {type: 'json'};
import samples from '../samples/manifest.json' with {type: 'json'};

const en = await readFile('README.md', 'utf8');
await import('./generate-readme.ts');
assert.equal(
  await readFile('README.md', 'utf8'),
  en,
  'Run pnpm run docs and commit the generated block reference'
);
assert.equal(config.docsURI, samples.baseURL);
assert.equal(config.id, samples.extension.id);
assert.equal(config.unsandboxed, samples.extension.unsandboxed);
for (const lang of ['en', 'ja']) {
  const html = await readFile(lang === 'en' ? 'docs/index.html' : 'docs/ja/index.html', 'utf8');
  const readme = lang === 'en' ? en : await readFile('README.ja.md', 'utf8');
  for (const {opcode, text} of definitions.blocks) {
    assert.equal(
      html.split(`id="block-${opcode}"`).length,
      2,
      `Missing or duplicate ${lang} anchor for ${opcode}`
    );
    assert.ok(html.includes(`href="#block-${opcode}"`), `Missing contents link for ${opcode}`);
    assert.ok(html.includes(`<code>${opcode}</code>`));
    const local = japanese.blocks[opcode as keyof typeof japanese.blocks];
    assert.ok(html.includes(lang === 'en' ? text : local.text));
    if (lang === 'ja') assert.ok(html.includes(local.description));
  }
  for (const {name} of samples.samples) {
    const url = new URL(`samples/${name}.sb3`, config.docsURI).href;
    assert.ok(readme.includes('https://turbowarp.org/editor?project_url=' + encodeURIComponent(url)));
    assert.ok(html.includes(encodeURIComponent(url)));
  }
}
