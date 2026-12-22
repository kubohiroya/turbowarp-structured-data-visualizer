import {describe, expect, it, vi} from 'vitest';
import {bundleModuleMetadata, createExtension, type ScratchApi} from '../src/bundle-module.js';
import japanese from '../src/ja.json';
import settings from '../src/extension-config.json';
import definitions from '../src/block-definitions.json';
import manifest from '../samples/manifest.json';
import sample from '../samples/array-bars/project.json';

function host(language = 'en'): ScratchApi {
  let translations: Record<string, string> = {};
  const setup = vi.fn((table: Record<string, Record<string, string>>) => {
    translations = table[language] ?? {};
  });
  return {
    extensions: {unsandboxed: false, register: vi.fn()},
    BlockType: {COMMAND: 'command', REPORTER: 'reporter', BOOLEAN: 'Boolean', HAT: 'hat'},
    ArgumentType: {STRING: 'string', NUMBER: 'number', BOOLEAN: 'Boolean'},
    Cast: {toBoolean: Boolean, toNumber: Number, toString: String},
    translate: Object.assign((message: string | {id?: string; default: string}) =>
      typeof message === 'string' ? message : translations[message.id ?? ''] ?? message.default, {setup})
  };
}

describe('sandboxed chart reporters', () => {
  const extension = createExtension(host());
  it('uses the public metadata and translates the labels without changing opcodes', () => {
    const ja = host('ja');
    const translated = createExtension(ja);
    expect(ja.translate.setup).toHaveBeenCalledTimes(1);
    expect(Object.keys(japanese.blocks)).toEqual(definitions.blocks.map(({opcode}) => opcode));
    expect(ja.extensions.register).not.toHaveBeenCalled();
    expect(bundleModuleMetadata).toMatchObject({id: settings.id, unsandboxed: 'not-needed'});
    expect(extension.getInfo()).toMatchObject({
      id: settings.id, docsURI: settings.docsURI, blockIconURI: settings.blockIconURI,
      blocks: definitions.blocks.map(({opcode, text}) => ({opcode, text, blockType: 'reporter'}))
    });
    expect(translated.getInfo()).toMatchObject({
      name: '構造化データの可視化',
      blocks: Object.entries(japanese.blocks).map(([opcode, {text}]) => ({opcode, text}))
    });
  });

  it('runs the editable sample input and checks the documented monitor output', () => {
    const block = sample.targets[0]!.blocks.chart;
    expect(block.opcode).toBe(settings.id + '_arrayBars');
    const literal = block.inputs.VALUES[1];
    expect(literal).toEqual([10, '[2,6,4,8]']);
    if (!Array.isArray(literal)) throw Error('Missing text literal');
    expect(extension.arrayBars({VALUES: literal[1]})).toBe(manifest.samples[0]!.expected.bars);
  });

  it('emits a standalone SVG with stable indices and proportional bars', () => {
    const output = extension.arraySvg({VALUES: '[0,0.5,1]'});
    expect(output).toContain('viewBox="0 0 48 88"');
    expect(output).toContain('<title>[1] 0.5</title>');
    expect(output).toContain('height="40"');
    expect(output).toContain('height="80"');
    expect(output).toContain('height="0"');
    expect(extension.arraySvg({VALUES: '[0,0]'})).not.toMatch(/NaN|Infinity/);
    expect(extension.arrayBars({VALUES: '[0,0]'})).toBe('··');
    expect(extension.arrayBars({VALUES: JSON.stringify(Array(64).fill(1))})).toBe('█'.repeat(64));
  });

  it.each(['', '[]', '{}', '[false]', '[null]', '[1e400]', '[1,-1]', '["1"]', '[[1]]',
    '["<script>"]', ' '.repeat(4096) + '[1]', JSON.stringify(Array(65).fill(1))])(
    'returns an empty string for invalid input %#', VALUES => {
      expect(extension.arrayBars({VALUES})).toBe('');
      expect(extension.arraySvg({VALUES})).toBe('');
    }
  );
});
