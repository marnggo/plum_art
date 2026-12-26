import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';

// GitHub Pages serves the site from a folder named after the repository. The deploy sets this; at home it stays empty.
const base = process.env.BASE_PATH ?? '';

/* Lists the pages, styles, scripts and fonts for the offline copy once the build knows their names.
   Pictures are kept as they are seen, except the event-day portraits, which the page asks for itself. */
const offline = {
  name: 'plum-offline',
  hooks: {
    'astro:build:done': async ({ dir }: { dir: URL }) => {
      const root = fileURLToPath(dir);
      const files = (await readdir(root, { recursive: true, withFileTypes: true }))
        .filter((f) => f.isFile() && /\.(html|css|js|svg|ics|webmanifest)$|(latin|latin-ext|symbols)-(wght|400)-normal[^/]*\.woff2$/.test(f.name) && f.name !== 'sw.js')
        .map((f) => `${f.parentPath}/${f.name}`.replaceAll('\\', '/').slice(root.replaceAll('\\', '/').length).replace(/^\/?/, '/').replace(/index\.html$/, ''))
        .sort();
      const hash = createHash('sha256');
      for (const f of files) hash.update(await readFile(new URL(`.${f.endsWith('/') ? `${f}index.html` : f}`, dir)));
      const worker = await readFile(new URL('./src/sw.js', import.meta.url), 'utf8');
      await writeFile(new URL('sw.js', dir), worker.replace('__VERSION__', hash.digest('hex').slice(0, 12)).replace('__BASE__', base).replace('[/* files */]', JSON.stringify(files.map((f) => base + f))));
    },
  },
};

export default defineConfig({ site: process.env.SITE_URL, base: base || '/', integrations: [offline], build: { inlineStylesheets: 'never' } });
