import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
export function serve(port = 0, wasm = true) {
  const server = createServer(async (req, res) => {
    const path = req.url === '/' ? '/index.html' : (req.url ?? '');
    if (!/^\/[A-Za-z0-9_.-]+\.(js|html)$/.test(path)) return res.writeHead(404).end();
    try {
      const bytes = await readFile('dist' + path);
      res
        .writeHead(200, {
          'Content-Type': (path.endsWith('.html') ? 'text/html' : 'text/javascript') + '; charset=utf-8',
          'Content-Security-Policy':
            "default-src 'none'; script-src 'self' " +
            (wasm ? "'wasm-unsafe-eval'" : '') +
            "; worker-src 'self'; style-src 'unsafe-inline'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"
        })
        .end(bytes);
    } catch {
      res.writeHead(404).end();
    }
  });
  return new Promise<{port: number; close: () => void}>((resolve, reject) => {
    server.on('error', reject);
    server.listen(port, '127.0.0.1', () => {
      const address = server.address();
      if (address && typeof address !== 'string') resolve({port: address.port, close: () => server.close()});
      else reject(Error('No TCP port'));
    });
  });
}
if (import.meta.url === pathToFileURL(process.argv[1]!).href) {
  await serve(4173);
  console.log('http://127.0.0.1:4173');
}
