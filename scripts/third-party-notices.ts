import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import path from 'node:path';

/**
 * Third-party packages compiled into dist/ and lib-module/.
 *
 * Their licenses (ISC for d3, plus the Apache-2.0 ColorBrewer notice in d3-scale-chromatic) require
 * the copyright and permission notices to travel with every copy. The bundler drops the packages'
 * header comments, so the builds append this notice as a footer. `pnpm check:dist` fails when a
 * bundle contains a package missing from this list.
 */
export const BUNDLED_PACKAGES = Object.freeze([
  'd3-array', 'd3-color', 'd3-format', 'd3-hierarchy', 'd3-interpolate', 'd3-path', 'd3-scale', 'd3-scale-chromatic', 'd3-shape'
]);

const root = new URL('../package.json', import.meta.url);

/** The directory of an installed package, found from its entry file since d3 does not export package.json. */
function resolveDirectory(name: string, from: string): string {
  let directory = path.dirname(createRequire(from).resolve(name));
  while (path.basename(directory) !== name) {
    const parent = path.dirname(directory);
    if (parent === directory) throw new Error(`Cannot find the directory of ${name}`);
    directory = parent;
  }
  return directory;
}

/** pnpm only links direct dependencies at the top, so transitive ones resolve through a dependent. */
function packageDirectory(name: string): string {
  const dependents = ['d3-scale', 'd3-shape'].map((p) => path.join(resolveDirectory(p, root.pathname), 'package.json'));
  for (const from of [root.pathname, ...dependents]) {
    try {
      return resolveDirectory(name, from);
    } catch {
      // Try the next dependent.
    }
  }
  throw new Error(`Cannot resolve bundled package ${name}`);
}

export function thirdPartyNotice(): string {
  const byText = new Map<string, string[]>();
  for (const name of BUNDLED_PACKAGES) {
    const directory = packageDirectory(name);
    const {version} = JSON.parse(readFileSync(path.join(directory, 'package.json'), 'utf8')) as {version: string};
    const text = readFileSync(path.join(directory, 'LICENSE'), 'utf8').trim();
    byText.set(text, [...(byText.get(text) ?? []), `${name}@${version}`]);
  }
  const sections = [...byText].map(([text, names]) => `${names.join(', ')}\n\n${text}`);
  const body = ['This file includes the following third-party software.', ...sections].join('\n\n');
  if (body.includes('*/')) throw new Error('A license text would end the comment early');
  return `\n/*!\n${body.split('\n').map((line) => (line ? ' * ' + line : ' *')).join('\n')}\n */\n`;
}

/** Package names whose sources the bundler compiled into `code`, from its region comments. */
export function bundledPackageNames(code: string): string[] {
  return [...new Set([...code.matchAll(/node_modules\/\.pnpm\/[^/\s]+\/node_modules\/((?:@[^/\s]+\/)?[^/\s]+)\//gu)].map((m) => m[1]!))].sort();
}
