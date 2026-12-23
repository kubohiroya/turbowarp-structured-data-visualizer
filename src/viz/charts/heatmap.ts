import {extent} from 'd3-array';
import {scaleBand, scaleSequential} from 'd3-scale';
import {toMatrix, type Json} from '../data.js';
import {axis, frame, heading, valueFormat} from '../frame.js';
import {sequentialInterpolator, type ChartOptions} from '../options.js';
import {el, svgDocument, textEl, title, translate} from '../svg.js';

/** Pick black or white text for legibility on a d3 colour string such as "rgb(1, 2, 3)". */
export function contrastText(color: string): string {
  const rgb = /rgb\((\d+),\s*(\d+),\s*(\d+)\)/u.exec(color);
  const hex = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/iu.exec(color);
  if (!rgb && !hex) return '#000000';
  const [r, g, b] = rgb ? rgb.slice(1, 4).map(Number) : hex!.slice(1, 4).map((v) => parseInt(v, 16));
  return 0.299 * r! + 0.587 * g! + 0.114 * b! > 150 ? '#000000' : '#ffffff';
}

export function heatmapChart(input: Json, options: ChartOptions): string {
  const m = toMatrix(input);
  const longest = Math.max(...m.rows.map((r) => r.length));
  const legendHeight = options.legend ? options.fontSize * 2.6 : 0;
  const f = frame(options, {left: Math.min(options.width / 3, longest * options.fontSize * 0.6) - options.fontSize * 2, bottom: legendHeight});
  const fmt = valueFormat(options);
  const values = m.values.flat().filter(Number.isFinite);
  const [lo, hi] = extent(values) as [number, number];
  const domain: [number, number] = [options.min ?? lo, options.max ?? (hi === lo ? lo + 1 : hi)];
  const color = scaleSequential(sequentialInterpolator(options)).domain(domain).clamp(true);
  const x = scaleBand<string>().domain(m.columns.map((_, i) => String(i))).range([0, f.width]).padding(0.04);
  const y = scaleBand<string>().domain(m.rows.map((_, i) => String(i))).range([0, f.height]).padding(0.04);
  const xAxis = scaleBand<string>().domain(m.columns).range([0, f.width]).padding(0.04);
  const yAxis = scaleBand<string>().domain(m.rows).range([0, f.height]).padding(0.04);
  const showLabels = options.labels && x.bandwidth() > options.fontSize * 2 && y.bandwidth() > options.fontSize * 1.2;

  const cells = m.values.flatMap((row, r) => row.map((v, c) => {
    if (c >= m.columns.length) return '';
    const fill = Number.isFinite(v) ? color(v) : '#f2f2f2';
    const rect = el('rect', {x: x(String(c)), y: y(String(r)), width: x.bandwidth(), height: y.bandwidth(), fill, 'data-row': r, 'data-column': c},
      title(`${m.rows[r]} × ${m.columns[c]}: ${Number.isFinite(v) ? fmt(v) : 'null'}`));
    const label = showLabels && Number.isFinite(v)
      ? textEl('text', {x: x(String(c))! + x.bandwidth() / 2, y: y(String(r))! + y.bandwidth() / 2, dy: '0.32em', 'text-anchor': 'middle', fill: contrastText(fill)}, fmt(v))
      : '';
    return rect + label;
  }));

  // Colour legend: a d3 interpolator sampled into a gradient. The id is derived from the content so
  // two different heatmaps inlined into one HTML page do not share a gradient by accident.
  let colorKey = '';
  if (options.legend) {
    const id = 'hm' + hash(JSON.stringify([domain, options.scheme, m.rows.length, m.columns.length, values.length]));
    const stops = Array.from({length: 11}, (_, i) => el('stop', {offset: `${i * 10}%`, 'stop-color': color(domain[0] + ((domain[1] - domain[0]) * i) / 10)}));
    const w = Math.min(f.width, 200);
    const top = options.height - options.fontSize * 2.4;
    colorKey = el('g', {class: 'color-legend', transform: translate(f.left, top)},
      el('defs', {}, el('linearGradient', {id}, ...stops)),
      el('rect', {width: w, height: options.fontSize * 0.8, fill: `url(#${id})`}),
      textEl('text', {y: options.fontSize * 1.9}, fmt(domain[0])),
      textEl('text', {x: w, y: options.fontSize * 1.9, 'text-anchor': 'end'}, fmt(domain[1])));
  }
  const topAxis = axis({...f}, {...options, grid: false}, {side: 'bottom', scale: xAxis, label: options.xLabel});
  return svgDocument(options, heading(options), topAxis,
    axis(f, {...options, grid: false}, {side: 'left', scale: yAxis, label: options.yLabel}),
    el('g', {class: 'marks', transform: translate(f.left, f.top)}, ...cells), colorKey);
}

/** FNV-1a, enough to separate gradient ids. */
function hash(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}
