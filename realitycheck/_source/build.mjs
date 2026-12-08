import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { renderSite } from './render.mjs';

const { values } = parseArgs({
  options: {
    out: { type: 'string', default: 'dist' },
    content: { type: 'string' },
  },
});

const origin = new URL(process.env.RC_ORIGIN ?? 'https://kxros.io');
const mount = process.env.RC_MOUNT ?? '/realitycheck';

if (!['https:', 'http:'].includes(origin.protocol) || origin.href !== origin.origin + '/') {
  throw new Error('RC_ORIGIN must be an origin such as https://kxros.io.');
}

if (!/^(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*$/.test(mount)) {
  throw new Error('RC_MOUNT must be empty or a slash-prefixed path without a trailing slash.');
}

const source = fileURLToPath(new URL('..', import.meta.url));
const root = resolve(values.out, '.' + mount);
const sourceRoot = resolve(source);

if (
  root === sourceRoot || root.startsWith(sourceRoot + sep) ||
  sourceRoot.startsWith(root + sep)
) {
  throw new Error('Build to a separate output directory so the source checkout stays intact.');
}

const contentFile = values.content ?? new URL('content.json', import.meta.url);
const content = JSON.parse(await readFile(contentFile, 'utf8'));
const pages = renderSite(content, { origin: origin.origin, mount });

await mkdir(root, { recursive: true });
await cp(new URL('../assets/', import.meta.url), resolve(root, 'assets'), { recursive: true });

for (const [file, html] of Object.entries(pages)) {
  const target = resolve(root, file);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, html.replace(/[ \t]+$/gm, ''));
}

console.log(`Built Home and Shop at ${root}`);
