import type { ScaleBand, ScaleLinear, ScalePoint } from 'd3-scale';
import type { ChartOptions } from './options.js';
/**
 * Plot frame shared by cartesian charts: margins, axes, grid and legend. d3-axis needs a DOM, so
 * ticks are drawn here from the scales' own `ticks()` and `tickFormat()`.
 */
export interface Frame {
    left: number;
    top: number;
    width: number;
    height: number;
}
export declare const AXIS_COLOR = "#888888";
export declare const GRID_COLOR = "#e3e3e3";
export declare function frame(options: ChartOptions, extra?: Partial<Record<'left' | 'right' | 'top' | 'bottom', number>>): Frame;
export declare function heading(options: ChartOptions): string;
/** A number formatter honouring `options.format`, falling back to the scale's own tick format. */
export declare function valueFormat(options: ChartOptions, fallback?: (n: number) => string): (n: number) => string;
type Continuous = ScaleLinear<number, number>;
type Discrete = ScaleBand<string> | ScalePoint<string>;
export interface AxisOptions {
    /** Axis drawn along the bottom (x) or left (y) edge of the frame. */
    side: 'bottom' | 'left';
    scale: Continuous | Discrete;
    format?: ((n: number) => string) | undefined;
    grid?: boolean | undefined;
    label?: string | undefined;
}
export declare function axis(f: Frame, options: ChartOptions, a: AxisOptions): string;
/** A horizontal legend along the top of the plot, wrapping onto more rows when needed. */
export declare function legend(options: ChartOptions, entries: {
    name: string;
    color: string;
}[], y: number): {
    markup: string;
    height: number;
};
export {};
