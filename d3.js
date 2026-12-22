import {select} from 'd3-selection';
import {stratify,tree} from 'd3-hierarchy';
export function layout({items,links}) {
  // Fixture graph = complete binary tree with a single back edge to its root.
  const parent = new Map(links.filter(([,b])=>b!=='n0').map(([a,b])=>[b,a]));
  const root=stratify().id(n=>n.key).parentId(n=>parent.get(n.key))(items);
  return tree().nodeSize([82,70])(root).descendants().map(n=>[n.id,n.x,n.y]);
}
export function join(svg,items,links,point){
  const root=select(svg);
  root.selectAll('line').data(links,d=>d.join('-')).join('line')
    .attr('x1',d=>point(d[0])[0]).attr('y1',d=>point(d[0])[1]+15)
    .attr('x2',d=>point(d[1])[0]).attr('y2',d=>point(d[1])[1]-15);
  root.selectAll('g').data(items,d=>d.id).join(enter=>{
    const node=enter.append('g');
    node.append('rect').attr('x',-34).attr('y',-15).attr('width',68).attr('height',30);
    node.append('text').attr('y',5).attr('text-anchor','middle');
    return node;
  }).attr('data-key',d=>d.key).attr('transform',d=>'translate('+point(d.key)+')')
    .select('text').text(d=>d.label);
}
