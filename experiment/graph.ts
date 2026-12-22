interface Vertex {
  id: string;
  label: string;
}
export interface Item extends Vertex {
  key: string;
}
export type Link = [string, string];
export type Position = [string, number, number];
export interface Graph {
  view: string;
  items: Item[];
  links: Link[];
}

// The catalog supplies display semantics only. Renderer-specific syntax never enters the data.
export function fixture(view: string, n: number): Graph {
  if (!Number.isInteger(n) || n < 1 || n > 500) throw new RangeError('1..500 nodes');
  const nodes = Array.from({length: n}, (_, i) => ({id: 'id-' + i, label: '点' + i}));
  const edges: Link[] = [];
  if (view === 'tree' || view === 'graph') {
    for (let i = 1; i < n; i++) edges.push([nodes[(i - 1) >> 1]!.id, nodes[i]!.id]);
    if (view === 'graph') edges.push([nodes[n - 1]!.id, nodes[0]!.id]);
  }
  return project({view, direction: 'top-down'}, nodes, edges);
}

export function project(
  {view, direction}: {view: string; direction: string},
  nodes: Vertex[],
  edges: Link[]
): Graph {
  if (!['tree', 'graph', 'array', 'table'].includes(view) || direction !== 'top-down')
    throw new TypeError('unsupported display');
  if (!nodes.length || nodes.length > 500 || edges.length > 1000) throw new RangeError('size');
  const index = new Map<string, string>();
  const items = nodes.map(({id, label}, i) => {
    if (
      typeof id !== 'string' ||
      !id ||
      id.length > 128 ||
      index.has(id) ||
      typeof label !== 'string' ||
      label.length > 64
    )
      throw new TypeError('invalid node');
    const key = 'n' + i;
    index.set(id, key);
    return {id, key, label};
  });
  const links = edges.map(([a, b]): Link => {
    if (!index.has(a) || !index.has(b)) throw new TypeError('missing endpoint');
    return [index.get(a)!, index.get(b)!];
  });
  return {view, items, links};
}

// Render only plain text. Escape even Mermaid entity delimiters and Markdown fence characters.
// Preserve the original ID and label separately in the export manifest and accessible table.
export const literal = (label: string) =>
  label.replace(
    /[^\p{L}\p{N} _.-]/gu,
    (s) => 'U+' + s.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0') + ' '
  );
export function mermaidSource({items, links}: Graph) {
  return [
    'flowchart TD',
    ...items.map((n) => n.key + '["' + literal(n.label) + '"]'),
    ...links.map(([a, b]) => a + ' --> ' + b)
  ].join('\n');
}
export function dotSource({items, links}: Graph) {
  return (
    'digraph G {node [shape=box,width=1,height=0.45,fixedsize=true];' +
    items.map((n) => n.key + ' [label=""];').join('') +
    links.map(([a, b]) => a + ' -> ' + b + ';').join('') +
    '}'
  );
}
