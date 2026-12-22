import type {Graph, Position} from './graph.ts';

declare global {
  interface Window {
    lab: {draw: typeof draw; mark: typeof mark; cancel: typeof cancel};
  }
}

import {fixture, mermaidSource, dotSource} from './graph.ts';
const $ = (id: string) => document.getElementById(id)!;
const chart = $('chart');
const choice = (id: string) => document.querySelector<HTMLSelectElement>('#' + id)!;
const svg = (tag: string, attrs: Record<string, string | number> = {}) => {
  const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
  Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, String(v)));
  return e;
};
let worker: Worker | null = null;
let rejectPending: ((reason: Error) => void) | undefined;
let token = 0;
let current: Graph;
let active: Element | null = null;
let renderer: string;
function cancel() {
  token++;
  worker?.terminate();
  worker = null;
  rejectPending?.(Error('cancelled'));
}
function positions(data: Graph): Promise<Position[]> {
  const activeWorker = (worker ||= new Worker('./viz-worker.js', {type: 'module'}));
  return new Promise((resolve, reject) => {
    rejectPending = reject;
    activeWorker.onmessage = (e) => (typeof e.data === 'string' ? reject(Error(e.data)) : resolve(e.data));
    activeWorker.onerror = (e) => reject(Error(e.message));
    activeWorker.postMessage(dotSource(data));
  });
}
function table(data: Graph) {
  const el = document.createElement('table');
  const row = el.insertRow();
  for (const title of ['図のID', '番号', 'ID', '値', '接続先ID']) {
    const th = document.createElement('th');
    th.textContent = title;
    row.append(th);
  }
  const adjacent = new Map<string, string[]>(data.items.map((n) => [n.key, []]));
  for (const [a, b] of data.links) adjacent.get(a)!.push(data.items[+b.slice(1)]!.id);
  data.items.forEach((n, i) => {
    const r = el.insertRow();
    r.dataset.key = n.key;
    for (const v of [n.key, i, n.id, n.label, adjacent.get(n.key)!.join(', ')])
      r.insertCell().textContent = String(v);
  });
  return el;
}
function arrows(root: SVGElement) {
  const marker = svg('marker', {
    id: 'tip',
    viewBox: '0 0 10 10',
    refX: 9,
    refY: 5,
    markerWidth: 7,
    markerHeight: 7,
    orient: 'auto'
  });
  marker.append(svg('path', {d: 'M0 0L10 5L0 10Z'}));
  root.append(marker);
}
async function diagram(data: Graph, id: number) {
  const {default: m} = await import('mermaid');
  m.initialize({
    startOnLoad: false,
    securityLevel: 'strict',
    htmlLabels: false,
    maxEdges: 1000,
    maxTextSize: 300000,
    flowchart: {htmlLabels: false, useMaxWidth: false}
  });
  const rendered = await m.render('diagram' + id, mermaidSource(data));
  const doc = new DOMParser().parseFromString(rendered.svg, 'image/svg+xml');
  // Rebuild geometry. Never attach generated HTML, URLs, CSS, listeners or foreignObject.
  const allowed = ['svg', 'g', 'path', 'rect', 'text', 'tspan', 'circle', 'polygon'];
  function copy(src: Element): SVGElement {
    const dest = svg(src.localName);
    for (const a of src.attributes)
      if (
        [
          'x',
          'y',
          'dx',
          'dy',
          'width',
          'height',
          'd',
          'points',
          'viewBox',
          'transform',
          'text-anchor',
          'rx',
          'ry'
        ].includes(a.name)
      )
        dest.setAttribute(a.name, a.value);
    const key = src.id.match(/^flowchart-(n\d+)-\d+$/)?.[1];
    if (key) dest.dataset.key = key;
    for (const c of src.childNodes) {
      if (c.nodeType === 3) dest.append(c.textContent ?? '');
      else if (c instanceof Element && allowed.includes(c.localName) && !c.classList.contains('labelBkg'))
        dest.append(copy(c));
    }
    return dest;
  }
  const root = copy(doc.documentElement);
  if (root.querySelectorAll('[data-key]').length !== data.items.length) throw Error('Mermaid node mismatch');
  arrows(root);
  return root;
}
function boxes(data: Graph, coords: Position[], join?: typeof import('./d3.ts').join) {
  const root =
    join && renderer === 'd3' && chart.firstElementChild instanceof SVGSVGElement
      ? chart.firstElementChild
      : svg('svg');
  if (!root.querySelector('marker')) arrows(root);
  const byID = new Map<string, [number, number]>(coords.map(([id, x, y]) => [id, [x, y]]));
  const p = (id: string) => byID.get(id)!;
  const xs = coords.map((c) => c[1]),
    ys = coords.map((c) => c[2]);
  const x = Math.min(...xs) - 46,
    y = Math.min(...ys) - 25;
  const w = Math.max(...xs) - x + 46,
    h = Math.max(...ys) - y + 25;
  root.setAttribute('viewBox', [x, y, w, h].join(' '));
  root.setAttribute('width', String(w));
  root.setAttribute('height', String(h));
  // Separate the one teaching back edge from the spanning tree. Keep its arrow visible.
  const links = data.links.filter(([, to]) => to !== 'n0');
  const back = data.links.find(([, to]) => to === 'n0');
  root.querySelector('path[data-back]')?.remove();
  if (back) {
    const [ax, ay] = p(back[0]),
      [bx, by] = p(back[1]);
    root.append(
      svg('path', {
        'data-back': '',
        d: 'M' + (ax + 34) + ' ' + ay + ' H' + (x + w - 4) + ' V' + by + ' H' + (bx + 34)
      })
    );
  }
  if (join) join(root, data.items, links, p);
  else {
    for (const [a, b] of links)
      root.append(svg('line', {x1: p(a)[0], y1: p(a)[1] + 15, x2: p(b)[0], y2: p(b)[1] - 15}));
    for (const n of data.items) {
      const g = svg('g', {'data-key': n.key, transform: 'translate(' + p(n.key) + ')'});
      const label = svg('text', {y: 5, 'text-anchor': 'middle'});
      label.textContent = n.label;
      g.append(svg('rect', {x: -34, y: -15, width: 68, height: 30}), label);
      root.append(g);
    }
  }
  return root;
}
async function draw(mode: string, view: string, n: number) {
  const id = ++token,
    data = fixture(view, n);
  let el;
  if (view === 'table') el = table(data);
  else if (view === 'array')
    el = boxes(
      data,
      data.items.map(({key}, i) => [key, 80 * i, 0])
    );
  else if (mode === 'mermaid') el = await diagram(data, id);
  else if (mode === 'd3') {
    const d = await import('./d3.ts');
    if (id !== token) return;
    el = boxes(data, d.layout(data), d.join);
  } else el = boxes(data, await positions(data));
  if (id !== token) return;
  current = data;
  renderer = view === 'table' || view === 'array' ? view : mode;
  if (chart.firstChild !== el) chart.replaceChildren(el);
  $('legend').replaceChildren(table(data));
  $('export').hidden = !data.links.length;
  document.querySelector('textarea')!.value = ['```mermaid', mermaidSource(data), '```'].join('\n');
  mark(0);
}
function mark(i: number) {
  active?.classList.remove('active');
  active = chart.querySelector('[data-key="n' + i + '"]');
  active!.classList.add('active');
  $('status').textContent = renderer + '　' + current.items.length + ' 個　選択中 ' + current.items[i]!.label;
}
let cursor = 0,
  removed = false,
  busy = false;
async function refresh() {
  const v = choice('view').value;
  choice('mode').disabled = v === 'array' || v === 'table';
  cursor = 0;
  if (busy) cancel();
  busy = true;
  const id = token + 1;
  try {
    await draw(choice('mode').value, v, +choice('size').value - Number(removed));
  } catch (e) {
    if (id === token) {
      cancel();
      current = fixture(v, +choice('size').value - Number(removed));
      renderer = 'table';
      chart.replaceChildren(table(current));
      $('legend').replaceChildren();
      $('export').hidden = true;
      $('status').textContent = '表に切替 ' + String(e);
      busy = false;
    }
  } finally {
    if (id === token) busy = false;
  }
}
for (const select of document.querySelectorAll('select'))
  select.onchange = () => {
    removed = false;
    refresh();
  };
$('edit').onclick = () => {
  removed = !removed;
  refresh();
};
$('next').onclick = () => {
  if (current) mark(++cursor % current.items.length);
};
$('stop').onclick = () => {
  cancel();
  busy = false;
  $('status').textContent = '更新を中止しました';
};
if (location.hash === '#bench') window.lab = {draw, mark, cancel};
else refresh();
