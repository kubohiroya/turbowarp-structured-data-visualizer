import { type Json } from './data.js';
/** A Unicode sparkline. Unlike the legacy bar text, negative values are allowed. */
export declare function sparkline(input: Json): string;
/** An indented outline of any JSON value, using box-drawing characters. */
export declare function outline(input: Json, rootName?: string): string;
export declare const STATISTICS: readonly ["count", "sum", "min", "max", "mean", "median", "variance", "deviation", "q1", "q3", "range"];
export type Statistic = (typeof STATISTICS)[number];
/** Summary statistics from d3-array. `variance` and `deviation` are sample statistics (n − 1). */
export declare function statistic(input: Json, stat: Statistic): number;
