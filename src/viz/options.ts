import * as chromatic from 'd3-scale-chromatic';

export type VizErrorCode = 'INPUT_TOO_LARGE' | 'INVALID_JSON' | 'INVALID_DATA' | 'TOO_MANY_ITEMS' | 'INVALID_OPTIONS' | 'UNKNOWN_CHART';

export class VizError extends Error {
  public constructor(public readonly code: VizErrorCode, message: string) {
    super(message);
    this.name = 'VizError';
  }
}

/** Hard limits keep a single reporter call cheap enough for a running project. */
export const LIMITS = Object.freeze({
  inputLength: 65536,
  points: 2000,
  hierarchyNodes: 1000,
  hierarchyDepth: 32,
  matrixCells: 10000,
  labelLength: 64,
  titleLength: 120,
  minSize: 32,
  maxSize: 4096
});

/** Typed without d3's own declarations, so the published .d.ts files need no d3 types. */
const schemes = <K extends string, V>(table: Record<K, V>): Readonly<Record<K, V>> => Object.freeze(table);

export const CATEGORICAL_SCHEMES = schemes<'tableau10' | 'category10' | 'set2' | 'dark2' | 'paired' | 'pastel1', readonly string[]>({
  tableau10: chromatic.schemeTableau10,
  category10: chromatic.schemeCategory10,
  set2: chromatic.schemeSet2,
  dark2: chromatic.schemeDark2,
  paired: chromatic.schemePaired,
  pastel1: chromatic.schemePastel1
});

export const SEQUENTIAL_SCHEMES = schemes<'blues' | 'greens' | 'oranges' | 'reds' | 'purples' | 'viridis' | 'magma' | 'inferno' | 'plasma' | 'cividis' | 'turbo' | 'rdylbu' | 'rdbu', (t: number) => string>({
  blues: chromatic.interpolateBlues,
  greens: chromatic.interpolateGreens,
  oranges: chromatic.interpolateOranges,
  reds: chromatic.interpolateReds,
  purples: chromatic.interpolatePurples,
  viridis: chromatic.interpolateViridis,
  magma: chromatic.interpolateMagma,
  inferno: chromatic.interpolateInferno,
  plasma: chromatic.interpolatePlasma,
  cividis: chromatic.interpolateCividis,
  turbo: chromatic.interpolateTurbo,
  rdylbu: chromatic.interpolateRdYlBu,
  rdbu: chromatic.interpolateRdBu
});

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

export const DEFAULT_OPTIONS: Readonly<ChartOptions> = Object.freeze({
  width: 480,
  height: 300,
  title: '',
  color: undefined,
  scheme: undefined,
  background: undefined,
  textColor: '#333333',
  fontFamily: 'system-ui, sans-serif',
  fontSize: 11,
  labels: false,
  grid: true,
  axes: true,
  legend: true,
  xLabel: '',
  yLabel: '',
  curve: 'linear',
  orientation: 'vertical',
  stacked: false,
  points: true,
  bins: 10,
  innerRadius: 0,
  min: undefined,
  max: undefined,
  format: undefined,
  direction: 'down',
  radius: 3,
  sort: 'none',
  padding: 0.2
});

const CURVES: readonly Curve[] = ['linear', 'monotone', 'step', 'natural', 'cardinal', 'basis'];
const NAMED_COLORS = new Set([
  'black', 'white', 'gray', 'grey', 'silver', 'red', 'maroon', 'orange', 'gold', 'yellow', 'olive', 'lime', 'green',
  'teal', 'aqua', 'cyan', 'blue', 'navy', 'purple', 'fuchsia', 'magenta', 'pink', 'brown', 'transparent', 'none',
  'steelblue', 'tomato', 'crimson', 'coral', 'salmon', 'indigo', 'violet', 'orchid', 'skyblue', 'royalblue',
  'seagreen', 'forestgreen', 'darkorange', 'slategray', 'lightgray', 'darkgray', 'whitesmoke'
]);

/** Only colours that cannot break out of an attribute or reference external resources. */
export function isSafeColor(value: string): boolean {
  return (
    /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/iu.test(value) ||
    /^(?:rgb|hsl)a?\(\s*[-\d.%]+\s*,\s*[-\d.%]+\s*,\s*[-\d.%]+\s*(?:,\s*[\d.%]+\s*)?\)$/iu.test(value) ||
    NAMED_COLORS.has(value.toLowerCase())
  );
}

function fail(message: string): never {
  throw new VizError('INVALID_OPTIONS', message);
}

function bool(value: unknown, key: string): boolean {
  if (typeof value === 'boolean') return value;
  if (value === 'true' || value === 1) return true;
  if (value === 'false' || value === 0) return false;
  return fail(`${key} must be a boolean`);
}

function number(value: unknown, key: string, min: number, max: number): number {
  const n = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  if (typeof n !== 'number' || !Number.isFinite(n) || n < min || n > max) fail(`${key} must be a number in ${min}..${max}`);
  return n;
}

function text(value: unknown, key: string, limit: number): string {
  if (typeof value !== 'string' && typeof value !== 'number') fail(`${key} must be text`);
  return String(value).slice(0, limit);
}

function color(value: unknown, key: string): string {
  if (typeof value !== 'string' || !isSafeColor(value.trim())) fail(`${key} must be a hex, rgb(), hsl() or basic named colour`);
  return value.trim();
}

function oneOf<T extends string>(value: unknown, key: string, allowed: readonly T[]): T {
  if (typeof value !== 'string' || !allowed.includes(value as T)) fail(`${key} must be one of ${allowed.join(', ')}`);
  return value as T;
}

const parsers: {[K in keyof ChartOptions]: (value: unknown) => ChartOptions[K]} = {
  width: (v) => number(v, 'width', LIMITS.minSize, LIMITS.maxSize),
  height: (v) => number(v, 'height', LIMITS.minSize, LIMITS.maxSize),
  title: (v) => text(v, 'title', LIMITS.titleLength),
  color: (v) => color(v, 'color'),
  scheme: (v) => oneOf(v, 'scheme', [...Object.keys(CATEGORICAL_SCHEMES), ...Object.keys(SEQUENTIAL_SCHEMES)] as (CategoricalScheme | SequentialScheme)[]),
  background: (v) => color(v, 'background'),
  textColor: (v) => color(v, 'textColor'),
  fontFamily: (v) => {
    const family = text(v, 'fontFamily', 80);
    if (!/^[\p{L}\p{N} ,'-]+$/u.test(family)) fail('fontFamily contains unsupported characters');
    return family;
  },
  fontSize: (v) => number(v, 'fontSize', 6, 48),
  labels: (v) => bool(v, 'labels'),
  grid: (v) => bool(v, 'grid'),
  axes: (v) => bool(v, 'axes'),
  legend: (v) => bool(v, 'legend'),
  xLabel: (v) => text(v, 'xLabel', LIMITS.labelLength),
  yLabel: (v) => text(v, 'yLabel', LIMITS.labelLength),
  curve: (v) => oneOf(v, 'curve', CURVES),
  orientation: (v) => oneOf(v, 'orientation', ['vertical', 'horizontal'] as const),
  stacked: (v) => bool(v, 'stacked'),
  points: (v) => bool(v, 'points'),
  bins: (v) => Math.round(number(v, 'bins', 1, 100)),
  innerRadius: (v) => number(v, 'innerRadius', 0, 0.95),
  min: (v) => number(v, 'min', -Number.MAX_VALUE, Number.MAX_VALUE),
  max: (v) => number(v, 'max', -Number.MAX_VALUE, Number.MAX_VALUE),
  format: (v) => {
    const spec = text(v, 'format', 32);
    // Validated again by d3-format when it is used.
    if (!/^[\s\S]?[<>=^]?[-+( ]?[$#]?0?\d*,?(?:\.\d+)?~?[%bcdeEfgGnosxX]?$/u.test(spec)) fail('format is not a d3-format specifier');
    return spec;
  },
  direction: (v) => oneOf(v, 'direction', ['down', 'right'] as const),
  radius: (v) => number(v, 'radius', 0, 40),
  sort: (v) => oneOf(v, 'sort', ['none', 'ascending', 'descending'] as const),
  padding: (v) => number(v, 'padding', 0, 0.9)
};

/** Merge user options over the defaults, rejecting unknown keys so typos are noticed. */
export function resolveOptions(input: unknown, defaults: Partial<ChartOptions> = {}): ChartOptions {
  const resolved: ChartOptions = {...DEFAULT_OPTIONS, ...defaults};
  if (input === undefined || input === null || input === '') return resolved;
  let source = input;
  if (typeof source === 'string') {
    if (source.length > 4096) fail('options are too long');
    try {
      source = JSON.parse(source);
    } catch {
      fail('options must be a JSON object');
    }
  }
  if (typeof source !== 'object' || source === null || Array.isArray(source)) fail('options must be a JSON object');
  for (const [key, value] of Object.entries(source)) {
    if (!Object.hasOwn(parsers, key)) fail(`unknown option ${key}`);
    if (value === null) continue;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (resolved as any)[key] = parsers[key as keyof ChartOptions](value);
  }
  if (resolved.min !== undefined && resolved.max !== undefined && resolved.min >= resolved.max) fail('min must be less than max');
  return resolved;
}

export function categoricalColors(options: ChartOptions): readonly string[] {
  const scheme = options.scheme && Object.hasOwn(CATEGORICAL_SCHEMES, options.scheme)
    ? CATEGORICAL_SCHEMES[options.scheme as CategoricalScheme] : CATEGORICAL_SCHEMES.tableau10;
  return options.color ? [options.color, ...scheme.filter((c) => c !== options.color)] : scheme;
}

export function sequentialInterpolator(options: ChartOptions, fallback: SequentialScheme = 'blues'): (t: number) => string {
  return options.scheme && Object.hasOwn(SEQUENTIAL_SCHEMES, options.scheme)
    ? SEQUENTIAL_SCHEMES[options.scheme as SequentialScheme] : SEQUENTIAL_SCHEMES[fallback];
}
