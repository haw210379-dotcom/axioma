// Генератор статического сайта Бухгалтерской фирмы «Аксиома» (AXIOMA).
// Запуск: node build.mjs
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderSite } from './lib/render.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));
const load = async (name) => JSON.parse(await readFile(join(ROOT, 'data/content', `${name}.json`), 'utf8'));

const content = {};
for (const name of ['site', 'home', 'services', 'service_details', 'tariffs', 'glossary', 'clients', 'news']) {
  content[name] = await load(name);
}

const { pages, files } = renderSite(content);

for (const [file, html] of pages) {
  const out = join(ROOT, file);
  await mkdir(dirname(out), { recursive: true });
  await writeFile(out, html, 'utf8');
}
for (const [file, text] of Object.entries(files)) {
  const out = join(ROOT, file);
  await mkdir(dirname(out), { recursive: true });
  await writeFile(out, text, 'utf8');
}
await writeFile(join(ROOT, '.nojekyll'), '', 'utf8');

console.log(`AXIOMA: собрано ${pages.length} страниц (+ ${Object.keys(files).join(', ')}, .nojekyll)`);
