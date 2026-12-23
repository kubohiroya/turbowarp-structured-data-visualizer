import {deviation, extent, mean, median, quantile, sum, variance} from 'd3-array';
import {hierarchy} from 'd3-hierarchy';
import {toHierarchy, toNumbers, type Json, type TreeDatum} from './data.js';
import {VizError} from './options.js';

/** Text renderings for variable monitors, which cannot show SVG. */

const LEVELS = '▁▂▃▄▅▆▇█';

/** A Unicode sparkline. Unlike the legacy bar text, negative values are allowed. */
export function sparkline(input: Json): string {
  const values = toNumbers(input);
  const [lo, hi] = extent(values) as [number, number];
  const base = Math.min(0, lo);
  const span = hi - base;
  return values.map((v) => (span === 0 ? LEVELS[0] : LEVELS[Math.min(7, Math.floor(((v - base) / span) * 7.999))])).join('');
}

/** An indented outline of any JSON value, using box-drawing characters. */
export function outline(input: Json, rootName = '$'): string {
  const root = hierarchy<TreeDatum>(toHierarchy(input, rootName), (d) => d.children);
  const lines: string[] = [];
  root.eachBefore((node) => {
    let prefix = '';
    const chain = node.ancestors().reverse().slice(1);
    chain.forEach((n, i) => {
      const last = n.parent!.children!.at(-1) === n;
      prefix += i === chain.length - 1 ? (last ? '└─ ' : '├─ ') : last ? '   ' : '│  ';
    });
    lines.push(prefix + node.data.name);
  });
  return lines.join('\n');
}

export const STATISTICS = ['count', 'sum', 'min', 'max', 'mean', 'median', 'variance', 'deviation', 'q1', 'q3', 'range'] as const;
export type Statistic = (typeof STATISTICS)[number];

/** Summary statistics from d3-array. `variance` and `deviation` are sample statistics (n − 1). */
export function statistic(input: Json, stat: Statistic): number {
  const values = toNumbers(input);
  switch (stat) {
    case 'count': return values.length;
    case 'sum': return sum(values);
    case 'min': return extent(values)[0]!;
    case 'max': return extent(values)[1]!;
    case 'mean': return mean(values)!;
    case 'median': return median(values)!;
    case 'variance': return variance(values) ?? 0;
    case 'deviation': return deviation(values) ?? 0;
    case 'q1': return quantile(values, 0.25)!;
    case 'q3': return quantile(values, 0.75)!;
    case 'range': return extent(values)[1]! - extent(values)[0]!;
    default: throw new VizError('INVALID_OPTIONS', 'unknown statistic');
  }
}
