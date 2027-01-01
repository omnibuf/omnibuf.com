import { cp, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import { checkInternalLinks } from './scripts/check-links.mjs';
import {
  benchmarksNavPage,
  cliNavPage,
  databaseRuntimes,
  languages,
  languagesNavPage,
  primaryNavPages,
  specNavPage,
  toolingPages,
} from './src/data/languages.ts';

const PAGE_LABELS = Object.fromEntries([
  ...primaryNavPages.map((p) => [p.href, p.label]),
  [benchmarksNavPage.href, benchmarksNavPage.label],
  [specNavPage.href, specNavPage.label],
  [languagesNavPage.href, languagesNavPage.label],
  ...languages.map((l) => [l.href, l.label]),
  ...databaseRuntimes.map((d) => [d.href, d.label]),
  [cliNavPage.href, cliNavPage.label],
  ...toolingPages.map((t) => [t.href, `Tooling: ${t.label}`]),
]);

const PAGE_ORDER = [
  ...primaryNavPages.map((p) => p.href),
  benchmarksNavPage.href,
  specNavPage.href,
  languagesNavPage.href,
  ...languages.map((l) => l.href),
  ...databaseRuntimes.map((d) => d.href),
  cliNavPage.href,
  ...toolingPages.map((t) => t.href),
];

const NAMED_HTML_ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  middot: '·',
  bull: '•',
  hellip: '…',
  rarr: '→',
  larr: '←',
  uarr: '↑',
  darr: '↓',
  harr: '↔',
  crarr: '↵',
  rsaquo: '›',
  lsaquo: '‹',
  rsquo: '’',
  lsquo: '‘',
  rdquo: '”',
  ldquo: '“',
  ndash: '–',
  times: '×',
  plusmn: '±',
  le: '≤',
  ge: '≥',
  ne: '≠',
};

function decodeEntities(str) {
  return str.replace(
    /&(?:#(\d+)|#x([0-9a-fA-F]+)|([a-zA-Z][a-zA-Z0-9]+));/g,
    (match, dec, hex, named) => {
      if (dec !== undefined) return String.fromCodePoint(Number.parseInt(dec, 10));
      if (hex !== undefined) return String.fromCodePoint(Number.parseInt(hex, 16));
      if (named !== undefined && Object.hasOwn(NAMED_HTML_ENTITIES, named)) {
        return NAMED_HTML_ENTITIES[named];
      }
      return match;
    },
  );
}

function cleanHtmlText(html) {
  return decodeEntities(
    html
      .replace(/<a\b[^>]*class="[^"]*spec-anchor[^"]*"[^>]*>[\s\S]*?<\/a>/gi, ' ')
      .replace(/<button\b[^>]*class="[^"]*copy-snippet-btn[^"]*"[^>]*>[\s\S]*?<\/button>/gi, ' ')
      .replace(/<[^>]+>/g, ' '),
  )
    .replace(/\s+/g, ' ')
    .trim();
}

function extractSearchEntries(route, html) {
  const page = PAGE_LABELS[route];
  if (!page) return [];
  const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  if (!mainMatch) return [];

  const mainHtml = mainMatch[1]
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, ' ');

  const headingRegex = /<(h[1-3])\b([^>]*)>([\s\S]*?)<\/\1>/gi;
  const matches = [...mainHtml.matchAll(headingRegex)];
  const entries = [];
  let currentH2Title = '';
  let currentH2Id = '';

  for (let i = 0; i < matches.length; i++) {
    const m = matches[i];
    const tag = m[1].toLowerCase();
    const attrs = m[2];
    const title = cleanHtmlText(m[3]).replace(/\.$/, '');

    let id = (attrs.match(/\bid="([^"]+)"/i) || [])[1] || '';
    if (!id && tag !== 'h1') {
      const prevStart = Math.max(0, m.index - 450);
      const beforeSlice = mainHtml.slice(prevStart, m.index);
      const containerIds = [
        ...beforeSlice.matchAll(/<(?:section|div|article)\b[^>]*?\bid="([^"]+)"/gi),
      ];
      if (containerIds.length > 0) {
        id = containerIds[containerIds.length - 1][1];
      } else if (tag === 'h3' && currentH2Id) {
        id = currentH2Id;
      }
    }

    if (tag === 'h2') {
      currentH2Title = title;
      currentH2Id = id;
    }

    const bodyStart = m.index + m[0].length;
    const bodyEnd = i + 1 < matches.length ? matches[i + 1].index : mainHtml.length;
    const text = cleanHtmlText(mainHtml.slice(bodyStart, bodyEnd));
    let url = id ? `${route === '/' ? '/' : route}#${id}` : route;
    if (route === '/benchmarks' && id.startsWith('lang-panel-')) {
      const langKey = id.slice('lang-panel-'.length);
      url = langKey === 'go' ? '/benchmarks' : `/benchmarks?lang=${langKey}`;
    } else if (route === '/benchmarks' && id.startsWith('bench-panel-')) {
      const benchSlug = id.slice('bench-panel-'.length);
      url =
        benchSlug === 'decode'
          ? '/benchmarks?view=compare'
          : `/benchmarks?view=compare&bench=${benchSlug}`;
    }

    entries.push({
      page,
      section: tag === 'h3' ? currentH2Title : '',
      title,
      url,
      text,
    });
  }

  return entries;
}

function checkInternalLinksAndAnchors() {
  return {
    name: 'check-internal-links-and-anchors',
    hooks: {
      'astro:server:setup': ({ server }) => {
        server.middlewares.use(async (req, res, next) => {
          const url = req.url?.split('?')[0];
          if (url === '/SKILL.md' || url === '/skill.md') {
            res.statusCode = 301;
            res.setHeader('Location', '/skills/omnibuf/SKILL.md');
            res.end();
            return;
          }
          if (url?.startsWith('/skills/')) {
            const skillsRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'skills');
            const relSkillPath = url.slice('/skills/'.length);
            const candidatePath = path.resolve(skillsRoot, relSkillPath);
            if (candidatePath.startsWith(skillsRoot + path.sep)) {
              try {
                const info = await stat(candidatePath);
                if (info.isFile()) {
                  const body = await readFile(candidatePath, 'utf8');
                  res.statusCode = 200;
                  res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
                  res.end(body);
                  return;
                }
              } catch {
                // Fall through to Astro 404
              }
            }
          }
          if (url === '/search-index.json') {
            try {
              const addr = server.httpServer?.address();
              const port = typeof addr === 'object' && addr && 'port' in addr ? addr.port : 4321;
              const origin = `http://127.0.0.1:${port}`;
              const entries = [];
              for (const route of PAGE_ORDER) {
                const resp = await globalThis.fetch(`${origin}${route}`, { redirect: 'manual' });
                if (resp.ok) {
                  const html = await resp.text();
                  entries.push(...extractSearchEntries(route, html));
                }
              }
              res.statusCode = 200;
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.end(JSON.stringify(entries));
              return;
            } catch (err) {
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.end(JSON.stringify({ error: String(err) }));
              return;
            }
          }
          if (url === '/sitemap-0.xml' || url === '/sitemap-index.xml') {
            const pagesDir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'src/pages');
            async function collectAstroRoutes(dirPath, prefix = '') {
              const dirEntries = await readdir(dirPath, { withFileTypes: true });
              const routes = [];
              for (const entry of dirEntries) {
                if (entry.isDirectory()) {
                  routes.push(
                    ...(await collectAstroRoutes(
                      path.join(dirPath, entry.name),
                      `${prefix}/${entry.name}`,
                    )),
                  );
                } else if (
                  entry.isFile() &&
                  entry.name.endsWith('.astro') &&
                  entry.name !== '404.astro' &&
                  !(prefix === '' && (entry.name === 'cli.astro' || entry.name === 'spec.astro'))
                ) {
                  if (entry.name === 'index.astro') {
                    routes.push(prefix || '/');
                  } else {
                    routes.push(`${prefix}/${entry.name.replace(/\.astro$/, '')}`);
                  }
                }
              }
              return routes;
            }
            const urls = (await collectAstroRoutes(pagesDir))
              .sort()
              .map((route) => `<url><loc>https://omnibuf.com${route}</loc></url>`)
              .join('');
            const xml =
              url === '/sitemap-index.xml'
                ? `<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>https://omnibuf.com/sitemap-0.xml</loc></sitemap></sitemapindex>`
                : `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">${urls}</urlset>`;
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/xml; charset=utf-8');
            res.end(xml);
            return;
          }
          next();
        });
      },
      'astro:build:done': async ({ dir, logger }) => {
        const distDir = fileURLToPath(dir);
        const skillsSrcDir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'skills');
        const skillsDestDir = path.join(distDir, 'skills');
        await cp(skillsSrcDir, skillsDestDir, { recursive: true });
        logger.info('Copied skills/ into dist/skills/.');

        async function collectHtmlFiles(currentDir) {
          const entries = await readdir(currentDir, { withFileTypes: true });
          const files = [];
          for (const entry of entries) {
            const fullPath = path.join(currentDir, entry.name);
            if (entry.isDirectory()) {
              files.push(...(await collectHtmlFiles(fullPath)));
            } else if (entry.isFile() && entry.name.endsWith('.html')) {
              files.push(fullPath);
            }
          }
          return files;
        }

        const htmlFiles = await collectHtmlFiles(distDir);
        const pageHtmlByRoute = new Map();

        const normalizeRoute = (routePath) => {
          const clean = routePath.replace(/\/index\.html$/, '').replace(/\.html$/, '');
          if (!clean || clean === '/') return '/';
          return clean.endsWith('/') ? clean.slice(0, -1) : clean;
        };

        for (const file of htmlFiles) {
          const relPath = '/' + path.relative(distDir, file).split(path.sep).join('/');
          const route = normalizeRoute(relPath);
          const html = await readFile(file, 'utf8');
          pageHtmlByRoute.set(route, html);
        }

        const searchEntries = [];
        for (const route of PAGE_ORDER) {
          const html = pageHtmlByRoute.get(route);
          if (html) {
            searchEntries.push(...extractSearchEntries(route, html));
          }
        }
        const searchIndexPath = path.join(distDir, 'search-index.json');
        await writeFile(searchIndexPath, JSON.stringify(searchEntries), 'utf8');
        logger.info(`Generated search-index.json with ${searchEntries.length} sections.`);

        const linkCheck = await checkInternalLinks(distDir);
        if (linkCheck.errors.length > 0) {
          for (const err of linkCheck.errors) {
            logger.error(err);
          }
          throw new Error(
            `Found ${linkCheck.errors.length} broken or redirecting internal link(s).`,
          );
        }

        logger.info(
          `Verified ${linkCheck.checkedInternalLinks} internal links and ${linkCheck.checkedAssets} assets across ${linkCheck.pagesChecked} HTML pages (0 redirects, 0 404s).`,
        );
      },
    },
  };
}

export default defineConfig({
  site: 'https://omnibuf.com',
  trailingSlash: 'never',
  build: {
    format: 'file',
  },
  integrations: [
    sitemap({
      filter: (page) => {
        const pathname = new URL(page).pathname.replace(/\.html$/, '').replace(/\/+$/, '');
        return (
          pathname !== '/cli' &&
          pathname !== '/spec' &&
          pathname !== '/languages' &&
          pathname !== '/tooling/databases'
        );
      },
      serialize: (item) => ({
        ...item,
        url: item.url.replace(/\/index\.html$/, '/').replace(/\.html$/, ''),
      }),
    }),
    checkInternalLinksAndAnchors(),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
