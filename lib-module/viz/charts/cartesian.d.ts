import { type Json } from '../data.js';
import { type ChartOptions } from '../options.js';
export declare function barChart(input: Json, options: ChartOptions): string;
export declare const lineChart: (input: Json, options: ChartOptions) => string;
export declare const areaChart: (input: Json, options: ChartOptions) => string;
export declare function scatterChart(input: Json, options: ChartOptions): string;
export declare function histogramChart(input: Json, options: ChartOptions): string;
