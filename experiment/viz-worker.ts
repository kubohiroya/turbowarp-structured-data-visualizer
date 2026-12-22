import {instance} from '@viz-js/viz';
const engine = instance();
self.onmessage = async ({data: source}) => {
  try {
    const result = (await engine).renderJSON(source) as {objects: {name: string; pos: string}[]};
    self.postMessage(
      result.objects.map(({name, pos}) => {
        const [x, y] = pos.split(',').map(Number);
        if (!Number.isFinite(x) || !Number.isFinite(y)) throw Error('Invalid coordinates');
        return [name, x, -y!];
      })
    );
  } catch (e) {
    self.postMessage(String(e));
  }
};
