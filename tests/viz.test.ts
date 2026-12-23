import {describe, expect, it} from 'vitest';
import {
  CHART_TYPES, LIMITS, VizError, bar, escape, isSafeColor, outline, render, resolveOptions, sparkline, statistic, svgDataUri,
  toCategoryData, toHierarchy, toMatrix, toPoints, tryRender, type ChartType
} from '../src/viz/index.js';

/** A small well-formedness check: every element closes in order and no raw `<` or `&` leaks into text. */
function assertWellFormed(svg: string) {
  expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"')).toBe(true);
  const stack: string[] = [];
  const tag = /<(\/?)([a-zA-Z][\w-]*)((?:\s+[\w:-]+="[^"<]*")*)\s*(\/?)>/gy;
  let index = 0;
  while (index < svg.length) {
    const next = svg.indexOf('<', index);
    const text = svg.slice(index, next === -1 ? svg.length : next);
    expect(text).not.toMatch(/&(?!(?:amp|lt|gt|quot|#39);)/u);
    if (next === -1) break;
    tag.lastIndex = next;
    const match = tag.exec(svg);
    if (!match) throw new Error('Malformed markup near: ' + svg.slice(next, next + 60));
    const [, closing, name, , selfClosing] = match;
    if (closing) expect(stack.pop()).toBe(name);
    else if (!selfClosing) stack.push(name!);
    index = tag.lastIndex;
  }
  expect(stack).toEqual([]);
  expect(svg).not.toMatch(/NaN|Infinity|undefined/u);
}

const samples: Record<ChartType, unknown> = {
  bar: [{month: 'Jan', apples: 3, pears: 5}, {month: 'Feb', apples: -2, pears: 4}],
  line: [3, 1, 4, null, 5, 9],
  area: {a: 1, b: 3, c: 2},
  scatter: [[1, 2], [3, 4, 5], [5, 1]],
  histogram: [1, 2, 2, 3, 3, 3, 4, 4, 5, 9],
  pie: {apples: 3, pears: 5},
  donut: [['a', 1], ['b', 2], ['c', 3]],
  heatmap: [[1, 2], [3, null]],
  tree: {name: 'Ada', langs: ['en', 'fr']},
  treemap: {name: 'root', children: [{name: 'a', value: 3}, {name: 'b', value: 1}]},
  pack: {a: {x: 1, y: 2}, b: 3},
  sunburst: {a: {x: 1, y: 2}, b: 3}
};

describe('render', () => {
  it.each(CHART_TYPES)('renders a well-formed, labelled %s chart from JSON text', (type) => {
    const svg = render({type, data: JSON.stringify(samples[type]), options: {title: 'T & <b>', labels: true}});
    assertWellFormed(svg);
    expect(svg).toContain('<title>T &amp; &lt;b&gt;</title>');
    expect(svg).toContain('aria-label="T &amp; &lt;b&gt;"');
    expect(svg).toMatch(/<title>[^<]+<\/title>/u);
    // Deterministic output, so results can be compared or cached by a project.
    expect(render({type, data: samples[type], options: {title: 'T & <b>', labels: true}})).toBe(svg);
  });

  it.each(CHART_TYPES)('escapes hostile labels in a %s chart', (type) => {
    const evil = '"><script>alert(1)</script>';
    const data: Record<ChartType, unknown> = {
      ...samples,
      bar: {[evil]: 1}, line: {[evil]: 1, b: 2}, area: {[evil]: 1, b: 2}, pie: {[evil]: 1}, donut: {[evil]: 1},
      scatter: [{x: 1, y: 2, label: evil, group: evil}], heatmap: {rows: [evil], columns: [evil], values: [[1]]},
      histogram: [1, 2], tree: {[evil]: evil}, treemap: {[evil]: 5}, pack: {[evil]: 5}, sunburst: {[evil]: 5}
    };
    const svg = render({type, data: data[type], options: {labels: true, xLabel: evil}});
    assertWellFormed(svg);
    expect(svg).not.toContain('<script');
  });

  it('sizes the document from the options', () => {
    const svg = bar([1, 2], {width: 200, height: 100});
    expect(svg).toContain('viewBox="0 0 200 100"');
    expect(svg).toContain('width="200" height="100"');
  });

  it('draws one rect per bar with proportional heights from a d3 linear scale', () => {
    const svg = bar([2, 4], {axes: false, grid: false, title: '', padding: 0, height: 100, width: 100});
    const heights = [...svg.matchAll(/<rect [^>]*height="([\d.]+)"[^>]*data-index/gu)].map((m) => Number(m[1]));
    expect(heights).toHaveLength(2);
    expect(heights[1]! / heights[0]!).toBeCloseTo(2, 1);
  });

  it('groups, stacks and orients multi-series bars', () => {
    const data = [{k: 'a', x: 1, y: 2}, {k: 'b', x: 3, y: 4}];
    const grouped = bar(data);
    expect(grouped.match(/class="series"/gu)).toHaveLength(2);
    expect(grouped).toContain('class="legend"');
    const stacked = bar(data, {stacked: true, orientation: 'horizontal'});
    assertWellFormed(stacked);
    expect(stacked).toContain('<title>b · y: 4</title>');
  });

  it('uses numeric x for point data in line charts and sorts by x', () => {
    const svg = render({type: 'line', data: [[3, 1], [1, 5], [2, 2]]});
    const titles = [...svg.matchAll(/<circle[^>]*><title>([^<]+)<\/title>/gu)].map((m) => m[1]);
    expect(titles).toEqual(['1: 5', '2: 2', '3: 1']);
  });

  it('skips null values instead of drawing them at zero', () => {
    const svg = render({type: 'line', data: [1, null, 3]});
    expect(svg.match(/<circle/gu)).toHaveLength(2);
    expect(svg).toMatch(/d="M[^"]+M/u);
  });

  it('applies d3-format specifiers', () => {
    expect(render({type: 'pie', data: {a: 1, b: 3}, options: {format: '.0%', labels: true}})).toContain('<title>b: 300% (75.0%)</title>');
    expect(bar([1234.5], {format: ',.1f'})).toContain('<title>0: 1,234.5</title>');
  });

  it('bins histogram values with d3.bin', () => {
    const svg = render({type: 'histogram', data: [0, 1, 1, 2, 2, 2], options: {bins: 2}});
    const counts = [...svg.matchAll(/<title>\[[\d., -]+[\])]: (\d+)<\/title>/gu)].map((m) => Number(m[1]));
    expect(counts.reduce((a, b) => a + b, 0)).toBe(6);
  });

  it('colours heatmap cells from a sequential scheme and marks missing cells', () => {
    const svg = render({type: 'heatmap', data: [[0, 10], [null, 5]], options: {scheme: 'viridis'}});
    expect(svg).toContain('<title>1 × 0: null</title>');
    expect(svg).toContain('linearGradient');
    expect(svg).toContain('fill="#440154"');
  });

  it('lays out hierarchies with d3-hierarchy', () => {
    const tree = render({type: 'tree', data: {a: [1, 2], b: 'x'}});
    expect(tree.match(/class="node leaf"/gu)).toHaveLength(3);
    expect(tree).toContain('<title>root / a / [1]: 2 (2)</title>');
    const treemap = render({type: 'treemap', data: {name: 'r', children: [{name: 'a', value: 3}, {name: 'b', value: 1}]}});
    const areas = [...treemap.matchAll(/<rect width="([\d.]+)" height="([\d.]+)"[^>]*><title>r \/ (\w)/gu)]
      .map((m) => ({name: m[3], area: Number(m[1]) * Number(m[2])}));
    expect(areas.find((a) => a.name === 'a')!.area / areas.find((a) => a.name === 'b')!.area).toBeCloseTo(3, 0);
  });

  it('rejects bad data and options with a coded VizError', () => {
    const code = (fn: () => unknown) => {
      try {
        fn();
      } catch (error) {
        expect(error).toBeInstanceOf(VizError);
        return (error as VizError).code;
      }
      return 'none';
    };
    expect(code(() => render({type: 'bar', data: '[1,'}))).toBe('INVALID_JSON');
    expect(code(() => render({type: 'bar', data: '[]'}))).toBe('INVALID_DATA');
    expect(code(() => render({type: 'bar', data: '["a"]'}))).toBe('INVALID_DATA');
    expect(code(() => render({type: 'pie', data: '[1,-1]'}))).toBe('INVALID_DATA');
    expect(code(() => render({type: 'bar', data: ' '.repeat(LIMITS.inputLength + 1)}))).toBe('INPUT_TOO_LARGE');
    expect(code(() => render({type: 'bar', data: Array(LIMITS.points + 1).fill(1)}))).toBe('TOO_MANY_ITEMS');
    expect(code(() => render({type: 'tree', data: Array(LIMITS.hierarchyNodes).fill(1)}))).toBe('TOO_MANY_ITEMS');
    expect(code(() => render({type: 'bar', data: [1], options: {colour: 'red'} as never}))).toBe('INVALID_OPTIONS');
    expect(code(() => render({type: 'bar', data: [1], options: '{"width": 5}'}))).toBe('INVALID_OPTIONS');
    expect(code(() => render({type: 'bar', data: [1], options: {color: 'red" onload="x'}}))).toBe('INVALID_OPTIONS');
    expect(code(() => render({type: 'bar', data: [1], options: {min: 5, max: 1}}))).toBe('INVALID_OPTIONS');
    expect(code(() => render({type: 'nope' as ChartType, data: [1]}))).toBe('UNKNOWN_CHART');
    expect(tryRender({type: 'bar', data: '[1,'})).toBe('');
  });

  it('accepts only colours that cannot escape an attribute', () => {
    expect(['#abc', '#A1B2C3', 'rgb(1, 2, 3)', 'hsla(10, 50%, 50%, 0.5)', 'SteelBlue'].every(isSafeColor)).toBe(true);
    expect(['url(#x)', 'red;', 'javascript:1', '#12', 'expression(1)'].some(isSafeColor)).toBe(false);
  });

  it('reads string options from Scratch and keeps defaults per chart', () => {
    expect(resolveOptions('{"labels":"true","width":"320"}')).toMatchObject({labels: true, width: 320, height: 300});
    expect(resolveOptions('', {innerRadius: 0.5}).innerRadius).toBe(0.5);
  });
});

describe('data shapes', () => {
  it('normalizes category data', () => {
    expect(toCategoryData([1, 2])).toEqual({labels: ['0', '1'], series: [{name: 'value', values: [1, 2]}]});
    expect(toCategoryData({a: 1})).toEqual({labels: ['a'], series: [{name: 'value', values: [1]}]});
    expect(toCategoryData([['a', 1, 2]]).series).toHaveLength(2);
    expect(toCategoryData([{name: 'a', value: 1}]).labels).toEqual(['a']);
    expect(toCategoryData([{m: 'a', x: 1, y: 2}]).series.map((s) => s.name)).toEqual(['x', 'y']);
    expect(toCategoryData({labels: ['a'], series: [{name: 's', values: [1]}]}).series[0]!.name).toBe('s');
    expect(toCategoryData(['1', '2']).series[0]!.values).toEqual([1, 2]);
    expect(toCategoryData([{x: 1, y: 2}])).toEqual({labels: ['1'], series: [{name: 'y', values: [2]}]});
  });

  it('normalizes points, matrices and hierarchies', () => {
    expect(toPoints([{x: 1, y: 2, group: 'g'}])[0]).toMatchObject({x: 1, y: 2, group: 'g'});
    expect(toMatrix({a: {x: 1}, b: {y: 2}}).columns).toEqual(['x', 'y']);
    expect(toMatrix([{n: 'r', c: 1}])).toEqual({rows: ['r'], columns: ['c'], values: [[1]]});
    expect(toHierarchy([1, 'a'])).toEqual({name: 'root', value: undefined, children: [
      {name: '[0]: 1', value: 1, children: undefined}, {name: '[1]: a', value: 1, children: undefined}]});
  });
});

describe('text output', () => {
  it('draws sparklines that include negative values', () => {
    expect(sparkline([0, 4, 8])).toBe('▁▄█');
    expect(sparkline([-1, 1])).toBe('▁█');
    expect(sparkline([5, 5])).toBe('██');
  });

  it('outlines JSON structure', () => {
    expect(outline({a: [1, {b: null}], c: 'x'})).toBe('$\n├─ a\n│  ├─ [0]: 1\n│  └─ [1]\n│     └─ b: null\n└─ c: x');
  });

  it('computes summary statistics with d3-array', () => {
    expect(statistic([2, 6, 4, 8], 'mean')).toBe(5);
    expect(statistic([2, 6, 4, 8], 'median')).toBe(5);
    expect(statistic([2, 6, 4, 8], 'variance')).toBeCloseTo(6.667, 3);
    expect(statistic([2, 6, 4, 8], 'q1')).toBe(3.5);
    expect(statistic([2, null, 8], 'count')).toBe(2);
    expect(statistic([7], 'deviation')).toBe(0);
  });

  it('encodes SVG as a UTF-8 base64 data URI', () => {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg"><title>点 ✓</title></svg>';
    const uri = svgDataUri(svg);
    expect(uri.startsWith('data:image/svg+xml;base64,')).toBe(true);
    expect(Buffer.from(uri.split(',')[1]!, 'base64').toString('utf8')).toBe(svg);
    expect(svgDataUri('')).toBe('');
    expect(escape('a\u0000<')).toBe('a&lt;');
  });
});
