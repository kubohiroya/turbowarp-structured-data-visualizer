import {instance} from '@viz-js/viz';
const engine = instance();
self.onmessage=async ({data:source})=>{
  try{
    const result=(await engine).renderJSON(source);
    self.postMessage(result.objects.map(({name,pos})=>{
      const [x,y]=pos.split(',').map(Number);
      return [name,x,-y];
    }));
  }catch(e){ self.postMessage(String(e)); }
};
