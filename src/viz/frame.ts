import {format as d3format} from 'd3-format';
import type {ScaleBand, ScaleLinear, ScalePoint} from 'd3-scale';
import type {ChartOptions} from './options.js';
import {VizError} from './options.js';
import {el, num, textEl, translate} from './svg.js';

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

export const AXIS_COLOR = '#888888';
export const GRID_COLOR = '#e3e3e3';

export function frame(options: ChartOptions, extra: Partial<Record<'left' | 'right' | 'top' | 'bottom', number>> = {}): Frame {
  const f = options.fontSize;
  const top = (options.title ? f * 2.2 : f) + (extra.top ?? 0);
  const bottom = (options.axes ? f * 2.2 : f * 0.5) + (options.xLabel ? f * 1.6 : 0) + (extra.bottom ?? 0);
  const left = (options.axes ? f * 4 : f * 0.5) + (options.yLabel ? f * 1.6 : 0) + (extra.left ?? 0);
  const right = f + (extra.right ?? 0);
  const width = options.width - left - right;
  const height = options.height - top - bottom;
  if (width < 8 || height < 8) throw new VizError('INVALID_OPTIONS', 'the chart is too small for its margins');
  return {left, top, width, height};
}

export function heading(options: ChartOptions): string {
  return options.title
    ? textEl('text', {x: options.width / 2, y: options.fontSize * 1.5, 'text-anchor': 'middle', 'font-size': options.fontSize * 1.3, 'font-weight': 'bold', class: 'chart-title'}, options.title)
    : '';
}

/** A number formatter honouring `options.format`, falling back to the scale's own tick format. */
export function valueFormat(options: ChartOptions, fallback?: (n: number) => string): (n: number) => string {
  if (options.format) {
    try {
      return d3format(options.format);
    } catch {
      throw new VizError('INVALID_OPTIONS', 'format is not a d3-format specifier');
    }
  }
  return fallback ?? d3format('~g');
}

type Continuous = ScaleLinear<number, number>;
type Discrete = ScaleBand<string> | ScalePoint<string>;

function isDiscrete(scale: Continuous | Discrete): scale is Discrete {
  return 'bandwidth' in scale;
}

/** Thin out category labels so they do not overlap. */
function discreteTicks(scale: Discrete, length: number, fontSize: number): string[] {
  const domain = scale.domain();
  const longest = Math.max(1, ...domain.map((d) => d.length));
  const room = Math.max(1, Math.floor(length / Math.max(fontSize * 1.2, longest * fontSize * 0.6 + 4)));
  const step = Math.ceil(domain.length / room);
  return domain.filter((_, i) => i % step === 0);
}

function position(scale: Continuous | Discrete, tick: number | string): number {
  if (isDiscrete(scale)) return (scale(tick as string) ?? 0) + scale.bandwidth() / 2;
  return scale(tick as number);
}

export interface AxisOptions {
  /** Axis drawn along the bottom (x) or left (y) edge of the frame. */
  side: 'bottom' | 'left';
  scale: Continuous | Discrete;
  format?: ((n: number) => string) | undefined;
  grid?: boolean | undefined;
  label?: string | undefined;
}

export function axis(f: Frame, options: ChartOptions, a: AxisOptions): string {
  if (!options.axes) return '';
  const size = options.fontSize;
  const horizontal = a.side === 'bottom';
  const length = horizontal ? f.width : f.height;
  const ticks: (string | number)[] = isDiscrete(a.scale)
    ? discreteTicks(a.scale, length, size)
    : a.scale.ticks(Math.max(2, Math.floor(length / (horizontal ? size * 7 : size * 3))));
  const fmt = isDiscrete(a.scale) ? (t: string | number) => String(t) :
    (t: string | number) => (a.format ?? (a.scale as Continuous).tickFormat(10))(t as number);
  const parts: string[] = [];
  for (const tick of ticks) {
    const p = position(a.scale, tick);
    if (horizontal) {
      parts.push(el('g', {class: 'tick', transform: translate(p, 0)},
        a.grid ? el('line', {y2: -f.height, stroke: GRID_COLOR}) : '',
        el('line', {y2: 4, stroke: AXIS_COLOR}),
        textEl('text', {y: size + 4, 'text-anchor': 'middle'}, fmt(tick))));
    } else {
      parts.push(el('g', {class: 'tick', transform: translate(0, p)},
        a.grid ? el('line', {x2: f.width, stroke: GRID_COLOR}) : '',
        el('line', {x2: -4, stroke: AXIS_COLOR}),
        textEl('text', {x: -6, dy: '0.32em', 'text-anchor': 'end'}, fmt(tick))));
    }
  }
  const domainLine = horizontal
    ? el('line', {x2: f.width, stroke: AXIS_COLOR})
    : el('line', {y2: f.height, stroke: AXIS_COLOR});
  let caption = '';
  if (a.label) {
    caption = horizontal
      ? textEl('text', {x: f.width / 2, y: size * 3.4, 'text-anchor': 'middle', class: 'axis-label'}, a.label)
      : textEl('text', {transform: `rotate(-90) translate(${num(-f.height / 2)},${num(-size * 4.2)})`, 'text-anchor': 'middle', class: 'axis-label'}, a.label);
  }
  return el('g', {class: `axis axis-${horizontal ? 'x' : 'y'}`, transform: horizontal ? translate(f.left, f.top + f.height) : translate(f.left, f.top)},
    domainLine, ...parts, caption);
}

/** A horizontal legend along the top of the plot, wrapping onto more rows when needed. */
export function legend(options: ChartOptions, entries: {name: string; color: string}[], y: number): {markup: string; height: number} {
  if (!options.legend || entries.length < 2) return {markup: '', height: 0};
  const size = options.fontSize;
  const items: string[] = [];
  let x = size;
  let row = 0;
  for (const {name, color} of entries) {
    const width = size * 1.6 + name.length * size * 0.6 + size;
    if (x + width > options.width - size && x > size) {
      x = size;
      row++;
    }
    items.push(el('g', {transform: translate(x, y + row * size * 1.5)},
      el('rect', {width: size, height: size, rx: 2, fill: color}),
      textEl('text', {x: size * 1.4, y: size * 0.85}, name)));
    x += width;
  }
  return {markup: el('g', {class: 'legend'}, ...items), height: (row + 1) * size * 1.5};
}
