import {bin, extent, group, max, min} from 'd3-array';
import {scaleBand, scaleLinear, scalePoint, scaleSqrt} from 'd3-scale';
import {
  area as d3area, curveBasis, curveCardinal, curveLinear, curveMonotoneX, curveNatural, curveStep, line as d3line,
  stack, stackOffsetDiverging, stackOffsetNone, type CurveFactory
} from 'd3-shape';
import {toCategoryData, toNumbers, toPoints, isPointData, type CategoryData, type Json} from '../data.js';
import {axis, frame, heading, legend, valueFormat, type Frame} from '../frame.js';
import {categoricalColors, VizError, type ChartOptions, type Curve} from '../options.js';
import {el, svgDocument, textEl, title, translate} from '../svg.js';

const CURVES: Record<Curve, CurveFactory> = {
  linear: curveLinear, monotone: curveMonotoneX, step: curveStep, natural: curveNatural, cardinal: curveCardinal, basis: curveBasis
};

function document(options: ChartOptions, ...children: string[]): string {
  return svgDocument(options, heading(options), ...children);
}

function legendFor(options: ChartOptions, names: string[], colors: readonly string[]) {
  const top = options.title ? options.fontSize * 2.4 : options.fontSize * 0.6;
  return legend(options, names.map((name, i) => ({name, color: colors[i % colors.length]!})), top);
}

/** Room under the legend so it never touches the top tick label. */
function legendGap(height: number, options: ChartOptions): number {
  return height ? height + options.fontSize * 0.6 : 0;
}

/** The value domain including zero, widened by explicit min/max and made "nice" by d3. */
function valueDomain(options: ChartOptions, lo: number, hi: number, includeZero = true): [number, number] {
  let a = includeZero ? Math.min(0, lo) : lo;
  let b = includeZero ? Math.max(0, hi) : hi;
  if (a === b) {
    a -= 1;
    b += 1;
  }
  const nice = scaleLinear().domain([a, b]).nice().domain() as [number, number];
  return [options.min ?? nice[0], options.max ?? nice[1]];
}

function sortCategories(data: CategoryData, order: ChartOptions['sort']): CategoryData {
  if (order === 'none') return data;
  const totals = data.labels.map((_, i) => data.series.reduce((sum, s) => sum + (Number.isNaN(s.values[i]!) ? 0 : s.values[i]!), 0));
  const index = data.labels.map((_, i) => i).sort((a, b) => (order === 'ascending' ? totals[a]! - totals[b]! : totals[b]! - totals[a]!));
  return {labels: index.map((i) => data.labels[i]!), series: data.series.map((s) => ({name: s.name, values: index.map((i) => s.values[i]!)}))};
}

export function barChart(input: Json, options: ChartOptions): string {
  const data = sortCategories(toCategoryData(input), options.sort);
  const colors = categoricalColors(options);
  const multi = data.series.length > 1;
  const key = legendFor(options, data.series.map((s) => s.name), colors);
  const horizontal = options.orientation === 'horizontal';
  const longest = Math.max(...data.labels.map((l) => l.length));
  const f = frame(options, {top: legendGap(key.height, options), right: horizontal && options.labels ? options.fontSize * 3 : 0,
    left: horizontal ? Math.max(0, Math.min(options.width / 3, longest * options.fontSize * 0.6) - options.fontSize * 2) : 0});
  const fmt = valueFormat(options);

  // d3.stack lays out both stacked and grouped bars; diverging offset keeps negatives below zero.
  const rows = data.labels.map((_, i) => data.series.map((s) => (Number.isNaN(s.values[i]!) ? 0 : s.values[i]!)));
  const layers = stack<number[], number>().keys(data.series.map((_, i) => i)).value((row, k) => row[k]!)
    .offset(options.stacked ? stackOffsetDiverging : stackOffsetNone)(rows);
  const all = options.stacked ? layers.flatMap((l) => l.flatMap((d) => [d[0], d[1]])) : rows.flat();
  const domain = valueDomain(options, min(all)!, max(all)!);

  const band = scaleBand<string>().domain(data.labels.map((_, i) => String(i))).range([0, horizontal ? f.height : f.width]).paddingInner(options.padding).paddingOuter(options.padding / 2);
  const inner = scaleBand<string>().domain(data.series.map((_, i) => String(i))).range([0, band.bandwidth()]).padding(multi && !options.stacked ? 0.05 : 0);
  const value = scaleLinear().domain(domain).range(horizontal ? [0, f.width] : [f.height, 0]).clamp(true);
  const categoryAxis = scaleBand<string>().domain(data.labels).range(band.range() as [number, number]).paddingInner(options.padding).paddingOuter(options.padding / 2);

  const marks: string[] = [];
  const labels: string[] = [];
  data.series.forEach((series, s) => {
    const color = multi ? colors[s % colors.length]! : options.color ?? colors[0]!;
    const rects = data.labels.map((name, i) => {
      const raw = series.values[i]!;
      if (Number.isNaN(raw)) return '';
      const [lo, hi] = options.stacked ? [layers[s]![i]![0], layers[s]![i]![1]] : [Math.min(0, raw), Math.max(0, raw)];
      const offset = band(String(i))! + (options.stacked ? 0 : inner(String(s))!);
      const thickness = options.stacked ? band.bandwidth() : inner.bandwidth();
      const a = value(lo);
      const b = value(hi);
      const tip = `${name}${multi ? ' · ' + series.name : ''}: ${fmt(raw)}`;
      const geometry = horizontal
        ? {x: Math.min(a, b), y: offset, width: Math.abs(b - a), height: thickness}
        : {x: offset, y: Math.min(a, b), width: thickness, height: Math.abs(b - a)};
      if (options.labels) {
        const text = fmt(raw);
        // Positive labels sit beyond the bar end; negative ones inside it, away from the category axis.
        const inside = raw < 0 || options.stacked;
        const fill = inside ? '#ffffff' : undefined;
        labels.push(horizontal
          ? textEl('text', {x: raw < 0 ? Math.min(a, b) + 3 : inside ? Math.max(a, b) - 3 : Math.max(a, b) + 3, y: offset + thickness / 2, dy: '0.32em',
            'text-anchor': raw < 0 ? 'start' : inside ? 'end' : 'start', fill}, text)
          : textEl('text', {x: offset + thickness / 2, y: raw < 0 ? Math.max(a, b) - 3 : inside ? Math.min(a, b) + options.fontSize : Math.min(a, b) - 3,
            'text-anchor': 'middle', fill}, text));
      }
      return el('rect', {...geometry, fill: color, 'data-index': i}, title(tip));
    });
    marks.push(el('g', {class: 'series', 'data-series': series.name}, ...rects));
  });

  const zero = value(0);
  const baseline = domain[0] < 0 && domain[1] > 0
    ? el('line', horizontal ? {x1: zero, x2: zero, y2: f.height, stroke: '#666666'} : {x2: f.width, y1: zero, y2: zero, stroke: '#666666'}) : '';
  const axes = horizontal
    ? [axis(f, options, {side: 'bottom', scale: value, format: options.format ? fmt : undefined, grid: options.grid, label: options.yLabel}),
      axis(f, options, {side: 'left', scale: categoryAxis, label: options.xLabel})]
    : [axis(f, options, {side: 'bottom', scale: categoryAxis, label: options.xLabel}),
      axis(f, options, {side: 'left', scale: value, format: options.format ? fmt : undefined, grid: options.grid, label: options.yLabel})];
  return document(options, key.markup, ...axes,
    el('g', {class: 'marks', transform: translate(f.left, f.top)}, ...marks, baseline, el('g', {class: 'labels'}, ...labels)));
}

interface XYSeries {
  name: string;
  points: [number, number][];
}

/** Line and area charts take either numeric points or categories. */
function xySeries(input: Json): {series: XYSeries[]; categories: string[] | undefined} {
  if (isPointData(input)) {
    const points = toPoints(input);
    const groups = group(points, (p) => p.group ?? 'value');
    return {
      categories: undefined,
      series: [...groups].map(([name, pts]) => ({name, points: pts.map((p): [number, number] => [p.x, p.y]).sort((a, b) => a[0] - b[0])}))
    };
  }
  const data = toCategoryData(input);
  return {categories: data.labels, series: data.series.map((s) => ({name: s.name, points: s.values.map((v, i): [number, number] => [i, v])}))};
}

function lineOrArea(input: Json, options: ChartOptions, filled: boolean): string {
  const {series, categories} = xySeries(input);
  const colors = categoricalColors(options);
  const key = legendFor(options, series.map((s) => s.name), colors);
  const f = frame(options, {top: legendGap(key.height, options)});
  const fmt = valueFormat(options);
  const stacked = filled && options.stacked && series.length > 1;

  let tops = series.map((s) => s.points.map(([, y]) => y));
  let bottoms = series.map((s) => s.points.map(() => 0));
  if (stacked) {
    if (categories === undefined) throw new VizError('INVALID_DATA', 'stacked areas need categories');
    const rows = categories.map((_, i) => series.map((s) => (Number.isNaN(s.points[i]![1]) ? 0 : s.points[i]![1])));
    const layers = stack<number[], number>().keys(series.map((_, i) => i)).value((row, k) => row[k]!).offset(stackOffsetDiverging)(rows);
    tops = layers.map((l) => l.map((d) => d[1]));
    bottoms = layers.map((l) => l.map((d) => d[0]));
  }
  const ys = [...tops.flat(), ...(filled ? bottoms.flat() : [])].filter(Number.isFinite);
  const domain = valueDomain(options, min(ys)!, max(ys)!, filled);
  const y = scaleLinear().domain(domain).range([f.height, 0]).clamp(true);

  let xAxisScale;
  let x: (v: number) => number;
  if (categories) {
    const point = scalePoint<string>().domain(categories.map((_, i) => String(i))).range([0, f.width]).padding(0.3);
    xAxisScale = scalePoint<string>().domain(categories).range([0, f.width]).padding(0.3);
    x = (i) => point(String(i)) ?? 0;
  } else {
    const xs = series.flatMap((s) => s.points.map(([px]) => px));
    const linear = scaleLinear().domain(extent(xs) as [number, number]).range([0, f.width]);
    if (linear.domain()[0] === linear.domain()[1]) linear.domain([linear.domain()[0]! - 1, linear.domain()[1]! + 1]);
    xAxisScale = linear.nice();
    x = linear;
  }
  // A point scale has no bandwidth; position() handles it as a band of zero width.
  const curve = CURVES[options.curve];
  const marks = series.map((s, si) => {
    const color = series.length > 1 ? colors[si % colors.length]! : options.color ?? colors[0]!;
    const defined = (_: unknown, i: number) => Number.isFinite(s.points[i]![1]) && Number.isFinite(s.points[i]![0]);
    const pts = s.points.map((p, i): [number, number, number] => [p[0], tops[si]![i]!, bottoms[si]![i]!]);
    const path = d3line<[number, number, number]>().defined(defined).curve(curve).x((d) => x(d[0])).y((d) => y(d[1]))(pts) ?? '';
    const fill = filled
      ? el('path', {d: d3area<[number, number, number]>().defined(defined).curve(curve).x((d) => x(d[0])).y0((d) => y(d[2])).y1((d) => y(d[1]))(pts) ?? '',
        fill: color, 'fill-opacity': stacked ? 0.85 : 0.3})
      : '';
    const markers = options.points && options.radius > 0
      ? s.points.map((p, i) => (defined(p, i)
        ? el('circle', {cx: x(p[0]), cy: y(tops[si]![i]!), r: options.radius, fill: color},
          title(`${categories ? categories[p[0]] : fmt(p[0])}${series.length > 1 ? ' · ' + s.name : ''}: ${fmt(p[1])}`))
        : ''))
      : [];
    const labels = options.labels
      ? s.points.map((p, i) => (defined(p, i) ? textEl('text', {x: x(p[0]), y: y(tops[si]![i]!) - options.radius - 3, 'text-anchor': 'middle'}, fmt(p[1])) : ''))
      : [];
    return el('g', {class: 'series', 'data-series': s.name}, fill, el('path', {d: path, fill: 'none', stroke: color, 'stroke-width': 2, 'stroke-linejoin': 'round'}), ...markers, ...labels);
  });
  return document(options, key.markup,
    axis(f, options, {side: 'bottom', scale: xAxisScale, label: options.xLabel}),
    axis(f, options, {side: 'left', scale: y, format: options.format ? fmt : undefined, grid: options.grid, label: options.yLabel}),
    el('g', {class: 'marks', transform: translate(f.left, f.top)}, ...marks));
}

export const lineChart = (input: Json, options: ChartOptions) => lineOrArea(input, options, false);
export const areaChart = (input: Json, options: ChartOptions) => lineOrArea(input, options, true);

export function scatterChart(input: Json, options: ChartOptions): string {
  const points = toPoints(input).filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
  const colors = categoricalColors(options);
  const groups = [...new Set(points.map((p) => p.group ?? ''))];
  const key = legendFor(options, groups.filter((g) => g !== ''), colors);
  const f = frame(options, {top: legendGap(key.height, options)});
  const fmt = valueFormat(options);
  const xd = extent(points, (p) => p.x) as [number, number];
  const yd = extent(points, (p) => p.y) as [number, number];
  const sizes = points.map((p) => p.size).filter((s): s is number => s !== undefined && Number.isFinite(s));
  const r = scaleSqrt().domain([0, max(sizes) ?? 1]).range([Math.max(1, options.radius / 2), Math.max(2, options.radius * 4)]);
  // Inset the ranges by the largest radius so points at the extremes stay inside the plot.
  const inset = Math.min(f.width / 4, f.height / 4, sizes.length ? r.range()[1]! : options.radius) + 1;
  const x = scaleLinear().domain(xd[0] === xd[1] ? [xd[0] - 1, xd[1] + 1] : xd).nice().range([inset, f.width - inset]);
  const y = scaleLinear().domain(valueDomain(options, yd[0], yd[1], false)).range([f.height - inset, inset]).clamp(true);
  const dots = points.map((p, i) => {
    const color = p.group ? colors[groups.filter((g) => g !== '').indexOf(p.group) % colors.length]! : options.color ?? colors[0]!;
    return el('circle', {cx: x(p.x), cy: y(p.y), r: p.size === undefined || !Number.isFinite(p.size) ? options.radius : r(Math.max(0, p.size)),
      fill: color, 'fill-opacity': 0.75, 'data-index': i},
    title(`${p.label ? p.label + ' ' : ''}(${fmt(p.x)}, ${fmt(p.y)})${p.size === undefined ? '' : ' size ' + fmt(p.size)}${p.group ? ' · ' + p.group : ''}`));
  });
  const labels = options.labels
    ? points.map((p) => (p.label ? textEl('text', {x: x(p.x) + options.radius + 2, y: y(p.y), dy: '0.32em'}, p.label) : ''))
    : [];
  return document(options, key.markup,
    axis(f, options, {side: 'bottom', scale: x, format: options.format ? fmt : undefined, grid: false, label: options.xLabel}),
    axis(f, options, {side: 'left', scale: y, format: options.format ? fmt : undefined, grid: options.grid, label: options.yLabel}),
    el('g', {class: 'marks', transform: translate(f.left, f.top)}, ...dots, ...labels));
}

export function histogramChart(input: Json, options: ChartOptions): string {
  const values = toNumbers(input);
  const f: Frame = frame(options);
  const fmt = valueFormat(options);
  const [lo, hi] = extent(values) as [number, number];
  const x = scaleLinear().domain(lo === hi ? [lo - 0.5, hi + 0.5] : [options.min ?? lo, options.max ?? hi]).nice(options.bins).range([0, f.width]);
  const bins = bin().domain(x.domain() as [number, number]).thresholds(x.ticks(options.bins))(values);
  const y = scaleLinear().domain([0, max(bins, (b) => b.length) ?? 1]).nice().range([f.height, 0]);
  const color = options.color ?? categoricalColors(options)[0]!;
  const rects = bins.map((b, i) => {
    const x0 = x(b.x0!);
    const x1 = x(b.x1!);
    const last = i === bins.length - 1;
    return el('rect', {x: x0 + 0.5, y: y(b.length), width: Math.max(0, x1 - x0 - 1), height: f.height - y(b.length), fill: color, 'data-index': i},
      title(`[${fmt(b.x0!)}, ${fmt(b.x1!)}${last ? ']' : ')'}: ${b.length}`));
  });
  const labels = options.labels
    ? bins.map((b) => (b.length ? textEl('text', {x: (x(b.x0!) + x(b.x1!)) / 2, y: y(b.length) - 3, 'text-anchor': 'middle'}, String(b.length)) : ''))
    : [];
  return document(options,
    axis(f, options, {side: 'bottom', scale: x, format: options.format ? fmt : undefined, label: options.xLabel}),
    axis(f, options, {side: 'left', scale: y, grid: options.grid, label: options.yLabel || ''}),
    el('g', {class: 'marks', transform: translate(f.left, f.top)}, ...rects, ...labels));
}
