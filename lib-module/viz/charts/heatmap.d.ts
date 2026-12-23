import { type Json } from '../data.js';
import { type ChartOptions } from '../options.js';
/** Pick black or white text for legibility on a d3 colour string such as "rgb(1, 2, 3)". */
export declare function contrastText(color: string): string;
export declare function heatmapChart(input: Json, options: ChartOptions): string;
