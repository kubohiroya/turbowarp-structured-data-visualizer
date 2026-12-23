import { type Json } from '../data.js';
import { type ChartOptions } from '../options.js';
/** Node-link tree (Reingold–Tilford tidy tree). Any JSON value can be drawn as its structure. */
export declare function treeChart(input: Json, options: ChartOptions): string;
export declare function treemapChart(input: Json, options: ChartOptions): string;
export declare function packChart(input: Json, options: ChartOptions): string;
export declare function sunburstChart(input: Json, options: ChartOptions): string;
