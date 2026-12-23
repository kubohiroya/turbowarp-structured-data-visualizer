export type VizErrorCode = 'INPUT_TOO_LARGE' | 'INVALID_JSON' | 'INVALID_DATA' | 'TOO_MANY_ITEMS' | 'INVALID_OPTIONS' | 'UNKNOWN_CHART';
export declare class VizError extends Error {
    readonly code: VizErrorCode;
    constructor(code: VizErrorCode, message: string);
}
/** Hard limits keep a single reporter call cheap enough for a running project. */
export declare const LIMITS: Readonly<{
    inputLength: 65536;
    points: 2000;
    hierarchyNodes: 1000;
    hierarchyDepth: 32;
    matrixCells: 10000;
    labelLength: 64;
    titleLength: 120;
    minSize: 32;
    maxSize: 4096;
}>;
export declare const CATEGORICAL_SCHEMES: Readonly<Record<"tableau10" | "category10" | "set2" | "dark2" | "paired" | "pastel1", readonly string[]>>;
export declare const SEQUENTIAL_SCHEMES: Readonly<Record<"blues" | "greens" | "oranges" | "reds" | "purples" | "viridis" | "magma" | "inferno" | "plasma" | "cividis" | "turbo" | "rdylbu" | "rdbu", (t: number) => string>>;
export type CategoricalScheme = keyof typeof CATEGORICAL_SCHEMES;
export type SequentialScheme = keyof typeof SEQUENTIAL_SCHEMES;
export type Curve = 'linear' | 'monotone' | 'step' | 'natural' | 'cardinal' | 'basis';
export type Orientation = 'vertical' | 'horizontal';
/** All options accepted by every chart; a chart ignores the ones that do not apply to it. */
export interface ChartOptions {
    width: number;
    height: number;
    title: string;
    /** Fill colour of a single-series mark. Defaults to the first colour of `scheme`. */
    color: string | undefined;
    /** Categorical scheme for series and slices, or sequential scheme for heatmaps and hierarchies. */
    scheme: CategoricalScheme | SequentialScheme | undefined;
    background: string | undefined;
    textColor: string;
    fontFamily: string;
    fontSize: number;
    /** Draw value labels on marks. */
    labels: boolean;
    /** Draw horizontal grid lines at each y tick. */
    grid: boolean;
    /** Draw axes and the legend. */
    axes: boolean;
    legend: boolean;
    xLabel: string;
    yLabel: string;
    curve: Curve;
    orientation: Orientation;
    /** Stack multi-series bars instead of grouping them side by side. */
    stacked: boolean;
    /** Draw point markers on line and area charts. */
    points: boolean;
    /** Approximate number of histogram bins (d3 picks "nice" thresholds). */
    bins: number;
    /** Donut hole as a fraction of the radius; 0 makes a pie. */
    innerRadius: number;
    /** Fix the value domain instead of deriving it from the data. */
    min: number | undefined;
    max: number | undefined;
    /** d3-format specifier for value labels and ticks, e.g. ",.2f", ".0%", "~s". */
    format: string | undefined;
    /** Tree layout direction. */
    direction: 'down' | 'right';
    /** Point radius for scatter and line markers. */
    radius: number;
    /** Sort categories by value in bar and pie charts. */
    sort: 'none' | 'ascending' | 'descending';
    padding: number;
}
export declare const DEFAULT_OPTIONS: Readonly<ChartOptions>;
/** Only colours that cannot break out of an attribute or reference external resources. */
export declare function isSafeColor(value: string): boolean;
/** Merge user options over the defaults, rejecting unknown keys so typos are noticed. */
export declare function resolveOptions(input: unknown, defaults?: Partial<ChartOptions>): ChartOptions;
export declare function categoricalColors(options: ChartOptions): readonly string[];
export declare function sequentialInterpolator(options: ChartOptions, fallback?: SequentialScheme): (t: number) => string;
