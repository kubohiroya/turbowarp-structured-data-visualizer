/**
 * A d3-based chart library that renders JSON data to self-contained SVG text.
 *
 * It uses only d3's DOM-free modules (array, scale, shape, hierarchy, format, scale-chromatic), so
 * it runs unchanged in TurboWarp's sandboxed extension worker, in Node.js and in browsers.
 *
 * ```ts
 * import {render} from '@kubohiroya/turbowarp-structured-data-visualizer/viz';
 * const svg = render({type: 'bar', data: {a: 3, b: 5}, options: {title: 'Votes', labels: true}});
 * ```
 */
import {areaChart, barChart, histogramChart, lineChart, scatterChart} from './charts/cartesian.js';
import {heatmapChart} from './charts/heatmap.js';
import {packChart, sunburstChart, treeChart, treemapChart} from './charts/hierarchy.js';
import {pieChart} from './charts/pie.js';
import {parseJson, type Json} from './data.js';
import {resolveOptions, VizError, type ChartOptions} from './options.js';

export {parseJson, toCategoryData, toHierarchy, toMatrix, toNumbers, toPoints} from './data.js';
export type {CategoryData, Json, MatrixData, Point, Series, TreeDatum} from './data.js';
export {
  CATEGORICAL_SCHEMES, DEFAULT_OPTIONS, LIMITS, SEQUENTIAL_SCHEMES, VizError, isSafeColor, resolveOptions
} from './options.js';
export type {CategoricalScheme, ChartOptions, Curve, Orientation, SequentialScheme, VizErrorCode} from './options.js';
export {escape, svgDataUri} from './svg.js';
export {STATISTICS, outline, sparkline, statistic} from './text.js';
export type {Statistic} from './text.js';

type Renderer = (data: Json, options: ChartOptions) => string;

const CHARTS = {
  bar: {render: barChart, defaults: {}},
  line: {render: lineChart, defaults: {}},
  area: {render: areaChart, defaults: {points: false}},
  scatter: {render: scatterChart, defaults: {radius: 4}},
  histogram: {render: histogramChart, defaults: {}},
  pie: {render: pieChart, defaults: {height: 320}},
  donut: {render: pieChart, defaults: {height: 320, innerRadius: 0.55}},
  heatmap: {render: heatmapChart, defaults: {}},
  tree: {render: treeChart, defaults: {radius: 4}},
  treemap: {render: treemapChart, defaults: {}},
  pack: {render: packChart, defaults: {height: 480}},
  sunburst: {render: sunburstChart, defaults: {height: 480, labels: true}}
} satisfies Record<string, {render: Renderer; defaults: Partial<ChartOptions>}>;

export type ChartType = keyof typeof CHARTS;
export const CHART_TYPES = Object.freeze(Object.keys(CHARTS) as ChartType[]);

export interface ChartSpec {
  type: ChartType;
  /** A JSON value or its text. */
  data: unknown;
  /** Partial options, as an object or JSON text. */
  options?: Partial<ChartOptions> | string;
}

export function isChartType(type: string): type is ChartType {
  return Object.hasOwn(CHARTS, type);
}

/** Render a chart to SVG text. Throws `VizError` for unusable data or options. */
export function render(spec: ChartSpec): string {
  if (!isChartType(spec.type)) throw new VizError('UNKNOWN_CHART', `unknown chart type ${String(spec.type)}`);
  const chart = CHARTS[spec.type];
  const options = resolveOptions(spec.options, chart.defaults);
  return chart.render(parseJson(spec.data), options);
}

/** Like `render`, but returns an empty string instead of throwing, as Scratch reporters expect. */
export function tryRender(spec: ChartSpec): string {
  try {
    return render(spec);
  } catch (error) {
    if (error instanceof VizError) return '';
    throw error;
  }
}

const chart = (type: ChartType) => (data: unknown, options?: Partial<ChartOptions> | string) =>
  render({type, data, ...(options === undefined ? {} : {options})});

export const bar = chart('bar');
export const line = chart('line');
export const area = chart('area');
export const scatter = chart('scatter');
export const histogram = chart('histogram');
export const pie = chart('pie');
export const donut = chart('donut');
export const heatmap = chart('heatmap');
export const tree = chart('tree');
export const treemap = chart('treemap');
export const pack = chart('pack');
export const sunburst = chart('sunburst');
