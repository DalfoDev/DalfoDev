import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { fetchGithub } from './lib/github.mjs';
import { mockGithub } from './lib/mock.mjs';

import header from './modules/header.mjs';
import links from './modules/links.mjs';
import stats from './modules/stats.mjs';
import city from './modules/city.mjs';
import koi from './modules/koi.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const config = JSON.parse(await readFile(path.join(root, 'config.json'), 'utf8'));
const mock = process.argv.includes('--mock');
const out = path.join(root, mock ? 'assets-preview' : 'assets');
await mkdir(out, { recursive: true });

// data sources are fetched lazily, once, and only if an enabled module asks for them
const loaders = {
  github: () => (mock ? mockGithub() : fetchGithub(config.github.login, process.env.GH_TOKEN)),
};
const cache = {};
const ctx = { config, get: (k) => (cache[k] ??= loaders[k]()) };

let failed = 0;
for (const m of [header, links, stats, city, koi]) {
  if (config.modules[m.name] === false) continue;
  try {
    const files = await m.render(ctx);
    for (const [name, content] of Object.entries(files)) await writeFile(path.join(out, name), content);
    console.log(`✓ ${m.name}: ${Object.keys(files).join(', ')}`);
  } catch (e) {
    failed++;
    // a failing module keeps its previous SVG; everything else still updates
    console.log(`::warning::module "${m.name}" skipped: ${e.message}`);
  }
}
if (failed) console.log(`${failed} module(s) skipped`);
