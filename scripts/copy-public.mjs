import { cp, mkdir, readdir, rm } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const publish = resolve(root, 'dist');
const pages = (await readdir(root, { withFileTypes: true }))
  .filter(entry => entry.isFile() && entry.name.endsWith('.html'))
  .map(entry => entry.name);

await rm(publish, { recursive: true, force: true });
await mkdir(publish);
await Promise.all([...pages, 'assets', '_headers', 'robots.txt', 'sitemap.xml'].map(name =>
  cp(resolve(root, name), resolve(publish, name), { recursive: true })
));
