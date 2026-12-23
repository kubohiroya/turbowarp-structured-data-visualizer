import {sum} from 'd3-array';
import {arc as d3arc, pie as d3pie, type PieArcDatum} from 'd3-shape';
import {toCategoryData, type Json} from '../data.js';
import {heading, legend, valueFormat} from '../frame.js';
import {categoricalColors, VizError, type ChartOptions} from '../options.js';
import {el, svgDocument, textEl, title, translate} from '../svg.js';

interface Slice {
  name: string;
  value: number;
  index: number;
}

export function pieChart(input: Json, options: ChartOptions): string {
  const data = toCategoryData(input);
  const series = data.series[0]!;
  const slices: Slice[] = data.labels.map((name, index) => ({name, value: series.values[index]!, index}))
    .filter((s) => Number.isFinite(s.value));
  if (slices.some((s) => s.value < 0)) throw new VizError('INVALID_DATA', 'pie values must not be negative');
  const total = sum(slices, (s) => s.value);
  const colors = categoricalColors(options);
  const fmt = valueFormat(options);
  const percent = valueFormat({...options, format: '.1%'});

  const top = options.title ? options.fontSize * 2.4 : options.fontSize * 0.6;
  const key = legend(options, slices.map((s) => ({name: s.name, color: colors[s.index % colors.length]!})), top);
  const plotTop = top + key.height + options.fontSize * 0.5;
  const radius = Math.max(4, Math.min(options.width, options.height - plotTop) / 2 - options.fontSize);
  const cx = options.width / 2;
  const cy = plotTop + (options.height - plotTop) / 2;

  const layout = d3pie<Slice>().value((s) => s.value).padAngle(slices.length > 1 ? 0.005 : 0);
  if (options.sort === 'none') layout.sort(null);
  else layout.sort((a: Slice, b: Slice) => (options.sort === 'ascending' ? a.value - b.value : b.value - a.value));
  const arcs = layout(slices);
  const inner = radius * options.innerRadius;
  const shape = d3arc<PieArcDatum<Slice>>().innerRadius(inner).outerRadius(radius).cornerRadius(slices.length > 1 ? 1 : 0);
  const labelArc = d3arc<PieArcDatum<Slice>>().innerRadius(inner ? (inner + radius) / 2 : radius * 0.62).outerRadius(inner ? (inner + radius) / 2 : radius * 0.62);

  const paths = arcs.map((a) => el('path', {d: shape(a) ?? '', fill: colors[a.data.index % colors.length]!, stroke: options.background ?? '#ffffff', 'stroke-width': 1, 'data-index': a.data.index},
    title(`${a.data.name}: ${fmt(a.data.value)} (${total ? percent(a.data.value / total) : '0%'})`)));
  const labels = options.labels
    ? arcs.filter((a) => a.endAngle - a.startAngle > 0.25).map((a) => {
      const [lx, ly] = labelArc.centroid(a);
      return textEl('text', {x: lx, y: ly, dy: '0.32em', 'text-anchor': 'middle', fill: '#ffffff', 'font-weight': 'bold'},
        options.format ? fmt(a.data.value) : percent(total ? a.data.value / total : 0));
    })
    : [];
  const center = inner > options.fontSize * 3
    ? textEl('text', {'text-anchor': 'middle', dy: '0.32em', 'font-size': options.fontSize * 1.4, 'font-weight': 'bold', class: 'total'}, fmt(total))
    : '';
  return svgDocument(options, heading(options), key.markup, el('g', {class: 'marks', transform: translate(cx, cy)}, ...paths, ...labels, center));
}
