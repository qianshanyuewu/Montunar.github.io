import { access, readFile, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { load } from 'cheerio';
import { site } from './site.mjs';

const assets = 'dist/_astro';
const $ = load(await readFile('dist/about/index.html', 'utf8'));
const modules = $('script[type="module"][src]')
  .map((_, script) => $(script).attr('src'))
  .get();

// Cached Pages and preview HTML can still use older module URLs.
for (const [component, hashes] of [
  ['Base', ['CBCfftZi', 'CoC6AqVE', 'CcmrGv-a', 'DWmBzEqv']],
  ['SectionRouter', ['BF_GsXzy', 'Ces7WOlP', 'CBnQ3owV', 'BdrikKgr']],
]) {
  const entry = `${component}.astro_astro_type_script_index_0_lang.`;
  const prefix = `${site.base}/_astro/${entry}`;
  const module = modules.find((src) => src.startsWith(prefix) && src.endsWith('.js'));
  if (!module) throw new Error(`Cannot find the generated ${component} module on the About page`);
  const current = basename(module);
  await access(join(assets, current));

  for (const hash of hashes) {
    const legacy = `${entry}${hash}.js`;
    if (legacy === current) continue;
    await writeFile(join(assets, legacy), `import ${JSON.stringify(`./${current}`)};\n`);
  }
}
