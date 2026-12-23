import {defineConfig} from 'vite';
import {readFile} from 'node:fs/promises';
import {thirdPartyNotice} from './scripts/third-party-notices.ts';

/**
 * The ES module entries published under lib-module/.
 *
 * The package declares no runtime dependencies, so the d3 modules the chart library uses are
 * bundled here rather than imported by name. `tsc -p tsconfig.module.json` then adds the
 * declaration files next to these entries.
 */
export default defineConfig({
  build: {
    outDir: 'lib-module',
    emptyOutDir: true,
    minify: false,
    sourcemap: false,
    target: 'es2020',
    lib: {
      formats: ['es'],
      entry: {
        'bundle-module': 'src/bundle-module.ts',
        playback: 'src/playback.ts',
        'viz/index': 'src/viz/index.ts'
      }
    },
    rollupOptions: {
      output: {
        chunkFileNames: 'chunks/[name]-[hash].js',
        // Only the chunk that contains d3 needs the notice.
        footer: (chunk) => (chunk.moduleIds.some((id) => id.includes('/node_modules/')) ? thirdPartyNotice() : '')
      }
    }
  },
  plugins: [
    {
      name: 'lib-module-extension-config',
      async generateBundle() {
        // Hosts read the extension settings next to the module without executing it.
        const settings = JSON.parse(await readFile(new URL('src/extension-config.json', import.meta.url), 'utf8'));
        this.emitFile({type: 'asset', fileName: 'extension-config.json', source: JSON.stringify(settings, null, 2) + '\n'});
      }
    }
  ]
});
