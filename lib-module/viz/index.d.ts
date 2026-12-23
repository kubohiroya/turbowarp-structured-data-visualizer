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
import { barChart, histogramChart, scatterChart } from './charts/cartesian.js';
import { heatmapChart } from './charts/heatmap.js';
import { packChart, sunburstChart, treeChart, treemapChart } from './charts/hierarchy.js';
import { pieChart } from './charts/pie.js';
import { type Json } from './data.js';
import { type ChartOptions } from './options.js';
export { parseJson, toCategoryData, toHierarchy, toMatrix, toNumbers, toPoints } from './data.js';
export type { CategoryData, Json, MatrixData, Point, Series, TreeDatum } from './data.js';
export { CATEGORICAL_SCHEMES, DEFAULT_OPTIONS, LIMITS, SEQUENTIAL_SCHEMES, VizError, isSafeColor, resolveOptions } from './options.js';
export type { CategoricalScheme, ChartOptions, Curve, Orientation, SequentialScheme, VizErrorCode } from './options.js';
export { escape, svgDataUri } from './svg.js';
export { STATISTICS, outline, sparkline, statistic } from './text.js';
export type { Statistic } from './text.js';
declare const CHARTS: {
    bar: {
        render: typeof barChart;
        defaults: {};
    };
    line: {
        render: (input: Json, options: ChartOptions) => string;
        defaults: {};
    };
    area: {
        render: (input: Json, options: ChartOptions) => string;
        defaults: {
            points: false;
        };
    };
    scatter: {
        render: typeof scatterChart;
        defaults: {
            radius: number;
        };
    };
    histogram: {
        render: typeof histogramChart;
        defaults: {};
    };
    pie: {
        render: typeof pieChart;
        defaults: {
            height: number;
        };
    };
    donut: {
        render: typeof pieChart;
        defaults: {
            height: number;
            innerRadius: number;
        };
    };
    heatmap: {
        render: typeof heatmapChart;
        defaults: {};
    };
    tree: {
        render: typeof treeChart;
        defaults: {
            radius: number;
        };
    };
    treemap: {
        render: typeof treemapChart;
        defaults: {};
    };
    pack: {
        render: typeof packChart;
        defaults: {
            height: number;
        };
    };
    sunburst: {
        render: typeof sunburstChart;
        defaults: {
            height: number;
            labels: true;
        };
    };
};
export type ChartType = keyof typeof CHARTS;
export declare const CHART_TYPES: readonly ("line" | "bar" | "area" | "scatter" | "histogram" | "pie" | "donut" | "heatmap" | "tree" | "treemap" | "pack" | "sunburst")[];
export interface ChartSpec {
    type: ChartType;
    /** A JSON value or its text. */
    data: unknown;
    /** Partial options, as an object or JSON text. */
    options?: Partial<ChartOptions> | string;
}
export declare function isChartType(type: string): type is ChartType;
/** Render a chart to SVG text. Throws `VizError` for unusable data or options. */
export declare function render(spec: ChartSpec): string;
/** Like `render`, but returns an empty string instead of throwing, as Scratch reporters expect. */
export declare function tryRender(spec: ChartSpec): string;
export declare const bar: (data: unknown, options?: Partial<ChartOptions> | string) => string;
export declare const line: (data: unknown, options?: Partial<ChartOptions> | string) => string;
export declare const area: (data: unknown, options?: Partial<ChartOptions> | string) => string;
export declare const scatter: (data: unknown, options?: Partial<ChartOptions> | string) => string;
export declare const histogram: (data: unknown, options?: Partial<ChartOptions> | string) => string;
export declare const pie: (data: unknown, options?: Partial<ChartOptions> | string) => string;
export declare const donut: (data: unknown, options?: Partial<ChartOptions> | string) => string;
export declare const heatmap: (data: unknown, options?: Partial<ChartOptions> | string) => string;
export declare const tree: (data: unknown, options?: Partial<ChartOptions> | string) => string;
export declare const treemap: (data: unknown, options?: Partial<ChartOptions> | string) => string;
export declare const pack: (data: unknown, options?: Partial<ChartOptions> | string) => string;
export declare const sunburst: (data: unknown, options?: Partial<ChartOptions> | string) => string;
