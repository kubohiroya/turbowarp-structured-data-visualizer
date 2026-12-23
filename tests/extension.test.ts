import {describe, expect, it, vi} from 'vitest';
import {bundleModuleMetadata, createExtension, type ScratchApi} from '../src/bundle-module.js';
import japanese from '../src/ja.json';
import settings from '../src/extension-config.json';
import definitions from '../src/block-definitions.json';
import manifest from '../samples/manifest.json';
import sample from '../samples/array-bars/project.json';
import gallery from '../samples/chart-gallery/project.json';
import {CHART_TYPES, STATISTICS} from '../src/viz/index.js';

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

  it('declares the chart and statistic menus that its arguments reference', () => {
    const info = extension.getInfo() as {menus: Record<string, {acceptReporters: boolean; items: string[]}>; blocks: {arguments: Record<string, {menu?: string}>}[]};
    expect(info.menus['chartTypes']!.items).toEqual(CHART_TYPES);
    expect(info.menus['statistics']!.items).toEqual(STATISTICS);
    const referenced = info.blocks.flatMap((b) => Object.values(b.arguments).flatMap((a) => (a.menu ? [a.menu] : [])));
    expect(new Set(referenced)).toEqual(new Set(Object.keys(info.menus)));
  });

  it('renders every chart type from the block defaults and from reporter text', () => {
    const block = definitions.blocks.find((b) => b.opcode === 'chartSvgWithOptions')!;
    for (const TYPE of CHART_TYPES) {
      const svg = extension.chartSvgWithOptions({TYPE, DATA: block.arguments.DATA!.defaultValue, OPTIONS: block.arguments.OPTIONS!.defaultValue});
      expect(svg, TYPE).toMatch(/^<svg [^>]*viewBox="0 0 320 200"/u);
      expect(svg).toContain('<title>Fruit</title>');
    }
    expect(extension.chartSvg({TYPE: ' Pie ', DATA: '{"a":1}'})).toContain('<title>a: 1 (100.0%)</title>');
  });

  it('returns an empty string instead of throwing from every new reporter', () => {
    expect(extension.chartSvg({TYPE: 'radar', DATA: '[1]'})).toBe('');
    expect(extension.chartSvg({TYPE: 'bar', DATA: '[1,'})).toBe('');
    expect(extension.chartSvgWithOptions({TYPE: 'bar', DATA: '[1]', OPTIONS: '{"width":1}'})).toBe('');
    expect(extension.sparkline({VALUES: 'x'})).toBe('');
    expect(extension.jsonOutline({DATA: '{'})).toBe('');
    expect(extension.arrayStatistic({STAT: 'mode', VALUES: '[1]'})).toBe('');
    expect(extension.arrayStatistic({STAT: 'mean', VALUES: '[]'})).toBe('');
    expect(extension.svgDataUri({SVG: '<html></html>'})).toBe('');
  });

  it('runs the text, statistic and image URI reporters', () => {
    expect(extension.sparkline({VALUES: '[0,4,8]'})).toBe('▁▄█');
    expect(extension.jsonOutline({DATA: '{"a":[1]}'})).toBe('$\n└─ a\n   └─ [0]: 1');
    expect(extension.arrayStatistic({STAT: 'Median', VALUES: '[2,6,4,8]'})).toBe(5);
    const svg = extension.chartSvg({TYPE: 'bar', DATA: '[1,2]'});
    const uri = extension.svgDataUri({SVG: svg});
    expect(Buffer.from(uri.slice('data:image/svg+xml;base64,'.length), 'base64').toString('utf8')).toBe(svg);
  });

  it('draws every chart in the chart-gallery sample the way its scripts do', () => {
    const expected = manifest.samples.find((s) => s.name === 'chart-gallery')!.expected as {trend: string; mean: number; types: string[]};
    const lists = gallery.targets[0]!.lists as Record<string, [string, string[]]>;
    const [, types] = lists['ltypes']!;
    const [, datasets] = lists['ldata']!;
    expect(types).toEqual(expected.types);
    expect(types).toEqual(CHART_TYPES);
    const blocks = gallery.targets[1]!.blocks as Record<string, {opcode: string; inputs: Record<string, [number, [number, string] | string]>}>;
    const prefix = (blocks['opts']!.inputs['STRING1']![1] as [number, string])[1];
    const suffix = (blocks['opts2']!.inputs['STRING2']![1] as [number, string])[1];
    types.forEach((TYPE, i) => {
      const svg = extension.chartSvgWithOptions({TYPE, DATA: datasets[i], OPTIONS: prefix + TYPE + suffix});
      expect(svg, TYPE).toMatch(/^<svg [^>]*viewBox="0 0 440 260"/u);
      expect(svg).toContain(`<title>${TYPE}</title>`);
    });
    const spark = blocks['spark']!.inputs['VALUES']![1] as [number, string];
    expect(extension.sparkline({VALUES: spark[1]})).toBe(expected.trend);
    expect(extension.arrayStatistic({STAT: 'mean', VALUES: spark[1]})).toBe(expected.mean);
  });
});
