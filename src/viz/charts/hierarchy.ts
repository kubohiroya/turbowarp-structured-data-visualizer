import {hierarchy, pack, partition, tree, treemap, treemapSquarify, type HierarchyNode, type HierarchyRectangularNode} from 'd3-hierarchy';
import {scaleOrdinal, scaleSequential} from 'd3-scale';
import {arc as d3arc, linkHorizontal, linkVertical} from 'd3-shape';
import {toHierarchy, type Json, type TreeDatum} from '../data.js';
import {heading, valueFormat} from '../frame.js';
import {categoricalColors, sequentialInterpolator, type ChartOptions} from '../options.js';
import {el, svgDocument, textEl, title, translate} from '../svg.js';
import {contrastText} from './heatmap.js';

function root(input: Json): HierarchyNode<TreeDatum> {
  return hierarchy(toHierarchy(input), (d) => d.children);
}

function path(node: HierarchyNode<TreeDatum>): string {
  return node.ancestors().reverse().map((n) => n.data.name).join(' / ');
}

function plotArea(options: ChartOptions) {
  const top = options.title ? options.fontSize * 2.4 : options.fontSize * 0.5;
  const pad = options.fontSize * 0.5;
  return {left: pad, top, width: options.width - pad * 2, height: options.height - top - pad};
}

/** Sized hierarchies: leaves carry their number, or 1 when they are not numeric. */
function sized(input: Json): HierarchyNode<TreeDatum> {
  return root(input).sum((d) => (d.children ? 0 : d.value ?? 1)).sort((a, b) => (b.value ?? 0) - (a.value ?? 0));
}

/** Colour each node by its top-level branch so the structure reads at a glance. */
function branchColors(r: HierarchyNode<TreeDatum>, options: ChartOptions) {
  const color = scaleOrdinal<string, string>().domain((r.children ?? [r]).map((c) => c.data.name + c.depth)).range(categoricalColors(options));
  return (n: HierarchyNode<TreeDatum>) => {
    const branch = n.depth === 0 ? n : n.ancestors().find((a) => a.depth === 1)!;
    return color(branch.data.name + branch.depth);
  };
}

/** Node-link tree (Reingold–Tilford tidy tree). Any JSON value can be drawn as its structure. */
export function treeChart(input: Json, options: ChartOptions): string {
  const r = root(input);
  const area = plotArea(options);
  const right = options.direction === 'right';
  const longestLeaf = Math.max(0, ...r.leaves().map((n) => n.data.name.length));
  const labelRoom = Math.min(options.width / 3, Math.max(options.fontSize * 4, longestLeaf * options.fontSize * 0.6 + options.radius + 6));
  const breadth = right ? area.height : area.width;
  const rootRoom = Math.min(options.width / 4, r.data.name.length * options.fontSize * 0.6 + options.radius + 6);
  const depth = right ? area.width - labelRoom - rootRoom : area.height - options.fontSize * 3;
  const laid = tree<TreeDatum>().size([breadth, Math.max(1, depth)])(r);
  const pos = (n: HierarchyNode<TreeDatum> & {x: number; y: number}): [number, number] => (right ? [n.y + rootRoom, n.x] : [n.x, n.y + options.fontSize]);
  const color = options.color ?? categoricalColors(options)[0]!;
  const link = right
    ? linkHorizontal<{source: [number, number]; target: [number, number]}, [number, number]>()
    : linkVertical<{source: [number, number]; target: [number, number]}, [number, number]>();
  const links = laid.links().map((l) => el('path', {d: link({source: pos(l.source), target: pos(l.target)}) ?? '', fill: 'none', stroke: '#b5b5b5', 'stroke-width': 1.2}));
  const fmt = valueFormat(options);
  const nodes = laid.descendants().map((n) => {
    const [x, y] = pos(n);
    const leaf = !n.children;
    const labelAttrs = right
      ? {x: leaf ? options.radius + 3 : -options.radius - 3, dy: '0.32em', 'text-anchor': leaf ? 'start' : 'end'}
      : {y: leaf ? options.radius + options.fontSize : -options.radius - 3, 'text-anchor': 'middle'};
    return el('g', {class: leaf ? 'node leaf' : 'node', transform: translate(x, y), 'data-depth': n.depth},
      el('circle', {r: Math.max(1.5, options.radius), fill: leaf ? '#ffffff' : color, stroke: color, 'stroke-width': 1.5},
        title(path(n) + (n.data.value !== undefined && !n.children ? ` (${fmt(n.data.value)})` : ''))),
      options.labels || laid.descendants().length <= 60 ? textEl('text', labelAttrs, n.data.name) : '');
  });
  return svgDocument(options, heading(options), el('g', {class: 'marks', transform: translate(area.left, area.top)}, ...links, ...nodes));
}

export function treemapChart(input: Json, options: ChartOptions): string {
  const area = plotArea(options);
  const r = sized(input);
  const laid = treemap<TreeDatum>().tile(treemapSquarify).size([area.width, area.height]).paddingInner(1).paddingOuter(2)
    .paddingTop((n) => (n.depth > 0 && n.children ? options.fontSize * 1.3 : 2)).round(true)(r);
  const color = branchColors(laid, options);
  const fmt = valueFormat(options);
  const cells = laid.descendants().filter((n) => n.depth > 0).map((n) => {
    const w = n.x1 - n.x0;
    const h = n.y1 - n.y0;
    const fill = color(n);
    const showLabel = w > options.fontSize * 2.5 && h > options.fontSize * 1.2;
    const text = n.children ? n.data.name : `${n.data.name}${options.labels ? ' ' + fmt(n.value ?? 0) : ''}`;
    return el('g', {class: n.children ? 'group' : 'leaf', transform: translate(n.x0, n.y0), 'data-depth': n.depth},
      el('rect', {width: w, height: h, fill, 'fill-opacity': n.children ? 0.35 : 0.9}, title(`${path(n)}: ${fmt(n.value ?? 0)}`)),
      showLabel ? textEl('text', {x: 3, y: options.fontSize * 1.05, fill: n.children ? '#222222' : contrastText(fill)}, clip(text, w, options.fontSize)) : '');
  });
  return svgDocument(options, heading(options), el('g', {class: 'marks', transform: translate(area.left, area.top)}, ...cells));
}

export function packChart(input: Json, options: ChartOptions): string {
  const area = plotArea(options);
  const size = Math.min(area.width, area.height);
  const laid = pack<TreeDatum>().size([size, size]).padding(3)(sized(input));
  const shade = scaleSequential(sequentialInterpolator(options, 'blues')).domain([-1, Math.max(1, laid.height) + 1]);
  const fmt = valueFormat(options);
  const circles = laid.descendants().map((n) => {
    const fill = n.children ? shade(n.depth) : options.color ?? '#ffffff';
    return el('g', {class: n.children ? 'group' : 'leaf', transform: translate(n.x, n.y), 'data-depth': n.depth},
      el('circle', {r: n.r, fill, stroke: shade(n.depth + 1), 'stroke-width': 1}, title(`${path(n)}: ${fmt(n.value ?? 0)}`)),
      !n.children && n.r > options.fontSize * 1.5 ? textEl('text', {'text-anchor': 'middle', dy: '0.32em'}, clip(n.data.name, n.r * 2, options.fontSize)) : '');
  });
  return svgDocument(options, heading(options),
    el('g', {class: 'marks', transform: translate(area.left + (area.width - size) / 2, area.top + (area.height - size) / 2)}, ...circles));
}

export function sunburstChart(input: Json, options: ChartOptions): string {
  const area = plotArea(options);
  const radius = Math.min(area.width, area.height) / 2;
  const laid = partition<TreeDatum>().size([2 * Math.PI, radius])(sized(input)) as HierarchyRectangularNode<TreeDatum>;
  const color = branchColors(laid, options);
  const fmt = valueFormat(options);
  const shape = d3arc<HierarchyRectangularNode<TreeDatum>>().startAngle((d) => d.x0).endAngle((d) => d.x1)
    .padAngle((d) => Math.min((d.x1 - d.x0) / 2, 0.005)).innerRadius((d) => d.y0).outerRadius((d) => d.y1 - 1);
  const arcs = laid.descendants().filter((n) => n.depth > 0).map((n) => {
    const fill = color(n);
    const mid = (n.x0 + n.x1) / 2;
    const r = (n.y0 + n.y1) / 2;
    const fits = (n.x1 - n.x0) * r > options.fontSize * 1.2 && n.y1 - n.y0 > options.fontSize * 2;
    const angle = (mid * 180) / Math.PI - 90;
    const flip = angle > 90 ? 180 : 0;
    return el('g', {class: n.children ? 'group' : 'leaf', 'data-depth': n.depth},
      el('path', {d: shape(n) ?? '', fill, 'fill-opacity': 1 - n.depth * 0.12}, title(`${path(n)}: ${fmt(n.value ?? 0)}`)),
      options.labels && fits
        ? textEl('text', {transform: `rotate(${angle}) translate(${r},0) rotate(${flip})`, 'text-anchor': 'middle', dy: '0.32em', fill: contrastText(fill)},
          clip(n.data.name, n.y1 - n.y0, options.fontSize))
        : '');
  });
  return svgDocument(options, heading(options),
    el('g', {class: 'marks', transform: translate(area.left + area.width / 2, area.top + area.height / 2)}, ...arcs,
      textEl('text', {'text-anchor': 'middle', dy: '0.32em', 'font-weight': 'bold'}, clip(laid.data.name, laid.children?.[0]?.y0 ?? radius, options.fontSize))));
}

/** Shorten a label to roughly fit `width` pixels at `fontSize`. */
function clip(text: string, width: number, fontSize: number): string {
  const max = Math.floor((width - 4) / (fontSize * 0.6));
  if (max <= 1) return '';
  return text.length > max ? text.slice(0, max - 1) + '…' : text;
}
