import {test} from 'vitest';
import assert from 'node:assert/strict';
import {fixture, project, dotSource, mermaidSource} from './graph.ts';

test('all adapters use the same catalog projection and deterministic IDs', () => {
  const visual = {view: 'graph', direction: 'top-down', mapping: {nodes: '$.nodes', edges: '$.edges'}};
  const nodes = ['a', 'b', 'c'].map((id, i) => ({id, label: '点' + (i + 1)}));
  const data = project(visual, nodes, [
    ['a', 'b'],
    ['b', 'c'],
    ['c', 'a']
  ]);
  assert.deepEqual(
    data.items.map((n) => n.id),
    ['a', 'b', 'c']
  );
  assert.equal(
    mermaidSource(data),
    'flowchart TD\nn0["点1"]\nn1["点2"]\nn2["点3"]\nn0 --> n1\nn1 --> n2\nn2 --> n0'
  );
  assert.match(dotSource(data), /n2 -> n0/);
  assert.deepEqual(fixture('graph', 500).links.at(-1), ['n499', 'n0']);
  assert.equal(fixture('tree', 500).links.length, 499);
});
test('labels cannot introduce a line, directive, URL, HTML tag, entity or fence', () => {
  const id = '"]\nclick n0 "javascript:alert(1)"\n%%{init: {}}%%\n```';
  const label = '<a href="https://test">#60; #x3C; %%{x}%%\n```';
  const data = project({view: 'graph', direction: 'top-down'}, [{id, label}], [[id, id]]);
  const source = mermaidSource(data);
  assert.equal(source.split('\n').length, 3);
  assert.doesNotMatch(source, /click|:|#|;|%|`|</);
  assert.doesNotMatch(dotSource(data), /click|href/);
  assert.deepEqual(data.items, [{id, key: 'n0', label}]);
});
test('bounded data and consistent endpoints', () => {
  const config = {view: 'tree', direction: 'top-down'};
  const n = {id: 'a', label: '点'};
  for (const i of [0, 501, -1, NaN, 1.1]) assert.throws(() => fixture('tree', i));
  assert.throws(() => project(config, [n, n], []));
  assert.throws(() => project(config, [n], [['a', 'b']]));
  assert.throws(() => project(config, [n], Array(1001).fill(['a', 'a'])));
  assert.throws(() => project(config, [{...n, label: 'x'.repeat(65)}], []));
});
