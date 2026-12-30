import console from 'node:console';
import { existsSync } from 'node:fs';
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { clearTimeout, setTimeout } from 'node:timers';
import { fileURLToPath, URL } from 'node:url';

const SITE_ORIGIN = 'https://omnibuf.com';
const DEFAULT_CONCURRENCY = 8;
const DEFAULT_TIMEOUT_MS = 15_000;
const MAX_RETRIES = 2;
const RETRYABLE_STATUSES = new Set([429, 502, 503, 504]);
const REQUEST_HEADERS = {
  'user-agent':
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'accept-language': 'en-US,en;q=0.9',
};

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

function htmlRelPathToRoute(relPath) {
  if (relPath === '/index.html') return '/';
  return relPath.replace(/\/index\.html$/, '').replace(/\.html$/, '');
}

async function isStaticFile(distDir, pathname) {
  if (!pathname.startsWith('/') || pathname === '/') return false;
  const rel = pathname.replace(/^\/+/, '');
  const fullPath = path.resolve(distDir, rel);
  const resolvedDist = path.resolve(distDir);
  if (!fullPath.startsWith(resolvedDist + path.sep)) return false;
  try {
    const info = await stat(fullPath);
    return info.isFile();
  } catch {
    return false;
  }
}

async function parseRedirectsFile(distDir) {
  const redirectsPath = path.join(distDir, '_redirects');
  const redirects = new Map();
  if (!existsSync(redirectsPath)) return redirects;

  const content = await readFile(redirectsPath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const parts = line.split(/\s+/);
    if (parts.length < 2) continue;
    const [source, target, status = '301'] = parts;
    redirects.set(source, { target, status });
  }
  return redirects;
}

function extractAttrValues(html, regex) {
  const values = [];
  for (const match of html.matchAll(regex)) {
    const val = match[1] ?? match[2];
    if (val !== undefined) values.push(val);
  }
  return values;
}

function hasMetaRefresh(html) {
  return /<meta\b[^>]*\bhttp-equiv=(?:"refresh"|'refresh')/i.test(html);
}

/**
 * Checks all internal links, anchors, redirects, assets, sitemaps, and search index
 * entries in a built `dist` directory.
 */
export async function checkInternalLinks(distDir, options = {}) {
  const siteOrigin = options.siteOrigin ?? SITE_ORIGIN;
  const siteHost = new URL(siteOrigin).hostname;
  const htmlFiles = await collectHtmlFiles(distDir);
  const redirects = await parseRedirectsFile(distDir);

  const pageIds = new Map();
  const pageHtml = new Map();
  const metaRefreshRoutes = new Set();
  const errors = [];

  for (const file of htmlFiles) {
    const relPath = '/' + path.relative(distDir, file).split(path.sep).join('/');
    if (relPath !== '/index.html' && relPath.endsWith('/index.html')) {
      errors.push(
        `${relPath}: nested index.html causes Cloudflare Pages to 308-redirect "${htmlRelPathToRoute(relPath)}" to a trailing slash (use build.format: "file" and flat page files)`,
      );
    }
    const route = htmlRelPathToRoute(relPath);
    const html = await readFile(file, 'utf8');
    pageHtml.set(route, html);

    const ids = new Set(extractAttrValues(html, /\bid=(?:"([^"]+)"|'([^']+)')/g));
    pageIds.set(route, ids);

    if (hasMetaRefresh(html)) {
      metaRefreshRoutes.add(route);
    }
  }

  let checkedInternalLinks = 0;
  let checkedAssets = 0;

  async function validateInternalTarget(
    sourceLabel,
    rawHref,
    { allowFile = true, allow404 = false } = {},
  ) {
    const [rawPath, hash = ''] = rawHref.split('#');
    const [pathname] = rawPath.split('?');

    if (!pathname.startsWith('/')) {
      errors.push(`${sourceLabel}: relative internal link "${rawHref}" must start with "/"`);
      return;
    }

    if (pathname.length > 1 && pathname.endsWith('/')) {
      errors.push(
        `${sourceLabel}: trailing slash on "${rawHref}" causes a redirect (use "${pathname.replace(/\/+$/, '')}")`,
      );
      return;
    }

    if (/(?:\/index\.html|\.html)$/i.test(pathname)) {
      errors.push(`${sourceLabel}: "${rawHref}" uses an .html suffix that causes a redirect`);
      return;
    }

    if (redirects.has(pathname)) {
      const rule = redirects.get(pathname);
      errors.push(
        `${sourceLabel}: "${rawHref}" hits _redirects rule (${rule.status} -> ${rule.target})`,
      );
      return;
    }

    if (metaRefreshRoutes.has(pathname)) {
      errors.push(`${sourceLabel}: "${rawHref}" points to a meta-refresh redirect page`);
      return;
    }

    if (pathname === '/404' && !allow404) {
      errors.push(`${sourceLabel}: "${rawHref}" links directly to the 404 error page`);
      return;
    }

    const targetIds = pageIds.get(pathname);
    if (targetIds) {
      if (hash && !targetIds.has(hash)) {
        errors.push(
          `${sourceLabel}: broken anchor "${rawHref}" (#${hash} not found on ${pathname})`,
        );
      }
      return;
    }

    if (allowFile && (await isStaticFile(distDir, pathname))) {
      if (hash) {
        errors.push(`${sourceLabel}: unexpected fragment "#${hash}" on static file "${rawHref}"`);
      }
      return;
    }

    errors.push(`${sourceLabel}: broken internal link "${rawHref}" (404, missing ${pathname})`);
  }

  // Validate all HTML pages
  for (const [sourceRoute, html] of pageHtml.entries()) {
    const anchorHrefs = extractAttrValues(html, /<a\b[^>]*?\bhref=(?:"([^"]+)"|'([^']+)')/gi);

    for (const href of anchorHrefs) {
      if (!href || href.startsWith('mailto:') || href.startsWith('tel:')) continue;

      if (href.startsWith('http://') || href.startsWith('https://')) {
        let parsed;
        try {
          parsed = new URL(href);
        } catch {
          errors.push(`${sourceRoute}: invalid URL "${href}"`);
          continue;
        }
        if (parsed.hostname === siteHost || parsed.hostname === `www.${siteHost}`) {
          checkedInternalLinks++;
          if (parsed.protocol !== 'https:' || parsed.hostname !== siteHost) {
            errors.push(
              `${sourceRoute}: same-origin link "${href}" redirects to ${siteOrigin} (use a root-relative path)`,
            );
            continue;
          }
          const pathWithQueryHash = `${parsed.pathname}${parsed.search}${parsed.hash}`;
          await validateInternalTarget(sourceRoute, pathWithQueryHash);
        }
        continue;
      }

      checkedInternalLinks++;

      if (href.startsWith('#')) {
        const id = href.slice(1);
        if (!pageIds.get(sourceRoute)?.has(id)) {
          errors.push(
            `${sourceRoute}: broken anchor "${href}" (#${id} not found on ${sourceRoute})`,
          );
        }
        continue;
      }

      await validateInternalTarget(sourceRoute, href);
    }

    // Validate internal assets (<img src>, <script src>, <source src>, <link href>)
    const assetRefs = extractAttrValues(
      html,
      /<(?:img|script|source|link)\b[^>]*?\b(?:src|href)=(?:"([^"]+)"|'([^']+)')/gi,
    );

    for (const ref of assetRefs) {
      if (!ref || ref.startsWith('data:')) continue;
      if (ref.startsWith('http://') || ref.startsWith('https://')) {
        let parsed;
        try {
          parsed = new URL(ref);
        } catch {
          errors.push(`${sourceRoute}: invalid resource URL "${ref}"`);
          continue;
        }
        if (parsed.hostname === siteHost || parsed.hostname === `www.${siteHost}`) {
          checkedAssets++;
          if (parsed.protocol !== 'https:' || parsed.hostname !== siteHost) {
            errors.push(`${sourceRoute}: same-origin resource "${ref}" redirects to ${siteOrigin}`);
            continue;
          }
          await validateInternalTarget(
            sourceRoute,
            `${parsed.pathname}${parsed.search}${parsed.hash}`,
          );
        }
        continue;
      }

      checkedAssets++;
      const [pathname] = ref.split('#')[0].split('?');
      if (!(await isStaticFile(distDir, pathname))) {
        errors.push(`${sourceRoute}: missing internal asset "${ref}" (404)`);
      }
    }

    // Validate og:url, og:image, twitter:image pointing at siteOrigin (attribute-order independent)
    for (const metaTag of html.matchAll(/<meta\b[^>]*>/gi)) {
      const tag = metaTag[0];
      const keyMatch = tag.match(/\b(?:property|name)=(?:"([^"]+)"|'([^']+)')/i);
      const key = (keyMatch?.[1] ?? keyMatch?.[2] ?? '').toLowerCase();
      if (key !== 'og:url' && key !== 'og:image' && key !== 'twitter:image') continue;
      const contentMatch = tag.match(/\bcontent=(?:"([^"]+)"|'([^']+)')/i);
      const metaUrl = contentMatch?.[1] ?? contentMatch?.[2];
      if (!metaUrl || (!metaUrl.startsWith('http://') && !metaUrl.startsWith('https://'))) continue;
      let parsed;
      try {
        parsed = new URL(metaUrl);
      } catch {
        errors.push(`${sourceRoute}: invalid meta URL "${metaUrl}"`);
        continue;
      }
      if (parsed.hostname === siteHost || parsed.hostname === `www.${siteHost}`) {
        checkedAssets++;
        if (parsed.protocol !== 'https:' || parsed.hostname !== siteHost) {
          errors.push(`${sourceRoute}: meta URL "${metaUrl}" redirects to ${siteOrigin}`);
          continue;
        }
        await validateInternalTarget(
          sourceRoute,
          `${parsed.pathname}${parsed.search}${parsed.hash}`,
          {
            allow404: key === 'og:url' && sourceRoute === '/404',
          },
        );
      }
    }
  }

  // Validate _redirects targets do not 404 or chain into another redirect
  for (const [source, rule] of redirects.entries()) {
    if (rule.target.startsWith('http://') || rule.target.startsWith('https://')) continue;
    checkedInternalLinks++;
    await validateInternalTarget(`_redirects (${source})`, rule.target);
  }

  // Validate search-index.json entries if present
  const searchIndexPath = path.join(distDir, 'search-index.json');
  if (existsSync(searchIndexPath)) {
    const entries = JSON.parse(await readFile(searchIndexPath, 'utf8'));
    for (const entry of entries) {
      checkedInternalLinks++;
      await validateInternalTarget('search-index.json', entry.url, { allowFile: false });
    }
  }

  // Guard against duplicate sitemap files (causes "Page in multiple sitemaps" in crawlers)
  if (
    existsSync(path.join(distDir, 'sitemap.xml')) &&
    existsSync(path.join(distDir, 'sitemap-0.xml'))
  ) {
    errors.push(
      'sitemap.xml: duplicates sitemap-0.xml (serve only sitemap-index.xml -> sitemap-0.xml)',
    );
  }

  // Validate sitemap.xml and sitemap-0.xml <loc> URLs if present
  for (const sitemapName of ['sitemap.xml', 'sitemap-0.xml']) {
    const sitemapPath = path.join(distDir, sitemapName);
    if (!existsSync(sitemapPath)) continue;
    const xml = await readFile(sitemapPath, 'utf8');
    for (const match of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
      const loc = match[1].trim();
      let parsed;
      try {
        parsed = new URL(loc);
      } catch {
        errors.push(`${sitemapName}: invalid <loc> URL "${loc}"`);
        continue;
      }
      checkedInternalLinks++;
      if (parsed.origin !== siteOrigin) {
        errors.push(`${sitemapName}: <loc> "${loc}" origin does not match ${siteOrigin}`);
        continue;
      }
      await validateInternalTarget(sitemapName, parsed.pathname, { allowFile: false });
    }
  }

  // Validate site.webmanifest paths if present
  const manifestPath = path.join(distDir, 'site.webmanifest');
  if (existsSync(manifestPath)) {
    const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
    if (typeof manifest.start_url === 'string') {
      checkedInternalLinks++;
      await validateInternalTarget('site.webmanifest (start_url)', manifest.start_url);
    }
    if (Array.isArray(manifest.icons)) {
      for (const icon of manifest.icons) {
        if (typeof icon?.src === 'string') {
          checkedAssets++;
          if (!(await isStaticFile(distDir, icon.src))) {
            errors.push(`site.webmanifest: missing icon "${icon.src}" (404)`);
          }
        }
      }
    }
  }

  return {
    pagesChecked: htmlFiles.length,
    checkedInternalLinks,
    checkedAssets,
    errors,
  };
}

/**
 * Collects unique external <a href="http(s)://..."> URLs from built HTML pages.
 * Returns Map<urlWithoutHash, Set<sourceRoute>>.
 */
export async function collectExternalLinks(distDir, options = {}) {
  const siteOrigin = options.siteOrigin ?? SITE_ORIGIN;
  const siteHost = new URL(siteOrigin).hostname;
  const htmlFiles = await collectHtmlFiles(distDir);
  const urls = new Map();

  for (const file of htmlFiles) {
    const relPath = '/' + path.relative(distDir, file).split(path.sep).join('/');
    const route = htmlRelPathToRoute(relPath);
    const html = await readFile(file, 'utf8');
    const hrefs = extractAttrValues(html, /<a\b[^>]*?\bhref=(?:"([^"]+)"|'([^']+)')/gi);

    for (const href of hrefs) {
      if (!href.startsWith('http://') && !href.startsWith('https://')) continue;
      let parsed;
      try {
        parsed = new URL(href);
      } catch {
        continue;
      }
      // Same-origin links are handled by checkInternalLinks
      if (parsed.hostname === siteHost || parsed.hostname === `www.${siteHost}`) continue;

      parsed.hash = '';
      const normalized = parsed.toString();
      if (!urls.has(normalized)) urls.set(normalized, new Set());
      urls.get(normalized).add(route);
    }
  }

  return urls;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isGoogleConsentInterstitial(requestUrl, locationHeader) {
  if (!locationHeader) return false;
  try {
    const req = new URL(requestUrl);
    const loc = new URL(locationHeader, requestUrl);
    if (loc.hostname !== 'consent.google.com') return false;
    const continueParam = loc.searchParams.get('continue');
    if (!continueParam) return false;
    return new URL(continueParam).toString() === req.toString();
  } catch {
    return false;
  }
}

async function fetchOnce(url, method, timeoutMs, fetchImpl) {
  const controller = new globalThis.AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetchImpl(url, {
      method,
      redirect: 'manual',
      headers: REQUEST_HEADERS,
      signal: controller.signal,
    });
    res.body?.cancel().catch(() => {});
    return {
      status: res.status,
      location: res.headers.get('location'),
      retryAfter: res.headers.get('retry-after'),
    };
  } finally {
    clearTimeout(timer);
  }
}

async function checkSingleExternalUrl(url, options) {
  const { timeoutMs = DEFAULT_TIMEOUT_MS, fetchImpl = globalThis.fetch } = options;

  let lastResult = null;
  let lastError = null;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    if (attempt > 0) {
      const retryAfterSec = Number.parseInt(lastResult?.retryAfter ?? '', 10);
      const delayMs = Number.isFinite(retryAfterSec)
        ? Math.min(retryAfterSec * 1000, 10_000)
        : 500 * 2 ** (attempt - 1);
      await sleep(delayMs);
    }

    lastError = null;
    try {
      let res = await fetchOnce(url, 'HEAD', timeoutMs, fetchImpl);
      if (res.status >= 400) {
        // Many hosts (e.g. NuGet, VS Code Marketplace) return 404/405/403 on HEAD but 200 on GET.
        res = await fetchOnce(url, 'GET', timeoutMs, fetchImpl);
      }
      lastResult = res;

      if (RETRYABLE_STATUSES.has(res.status) && attempt < MAX_RETRIES) {
        continue;
      }
      break;
    } catch {
      try {
        const res = await fetchOnce(url, 'GET', timeoutMs, fetchImpl);
        lastResult = res;
        lastError = null;
        if (RETRYABLE_STATUSES.has(res.status) && attempt < MAX_RETRIES) {
          continue;
        }
        break;
      } catch (getErr) {
        lastError = getErr;
      }
    }
  }

  if (lastError) {
    return {
      url,
      ok: false,
      status: 'ERR',
      message: `${lastError.name === 'AbortError' ? 'Timeout' : lastError.message}`,
    };
  }

  const { status, location } = lastResult;

  if (status === 200) {
    return { url, ok: true, status };
  }

  // Regional EU/EEA Google cookie consent interstitial on Chrome Web Store links
  if (status >= 300 && status < 400 && isGoogleConsentInterstitial(url, location)) {
    return {
      url,
      ok: true,
      warning: true,
      status,
      message: `EU consent gate (consent.google.com preserves exact URL)`,
    };
  }

  // npmjs.com returns Cloudflare 403 to non-browser clients; verify via the official registry API
  if (status === 403) {
    const parsed = new URL(url);
    if (parsed.hostname === 'www.npmjs.com' && parsed.pathname.startsWith('/package/')) {
      const pkg = parsed.pathname.slice('/package/'.length).replace(/\/+$/, '');
      if (pkg) {
        const registryUrl = `https://registry.npmjs.org/${encodeURIComponent(pkg)}`;
        try {
          const regRes = await fetchOnce(registryUrl, 'GET', timeoutMs, fetchImpl);
          if (regRes.status === 200) {
            return {
              url,
              ok: true,
              warning: true,
              status: 200,
              message: `www.npmjs.com returned 403; verified 200 via ${registryUrl}`,
            };
          }
          return {
            url,
            ok: false,
            status: regRes.status,
            message: `npm registry verification (${registryUrl}) returned HTTP ${regRes.status}`,
          };
        } catch (err) {
          return {
            url,
            ok: false,
            status: 'ERR',
            message: `npm registry verification failed: ${err.message}`,
          };
        }
      }
    }
    if (parsed.hostname === 'wiki.wireshark.org') {
      const slug = parsed.pathname.replace(/^\/+|\/+$/g, '');
      if (slug) {
        const apiUrl = `https://gitlab.com/api/v4/projects/wireshark%2Fwireshark/wikis/${encodeURIComponent(slug)}`;
        try {
          const apiRes = await fetchOnce(apiUrl, 'GET', timeoutMs, fetchImpl);
          if (apiRes.status === 200) {
            return {
              url,
              ok: true,
              warning: true,
              status: 200,
              message: `wiki.wireshark.org returned 403; verified 200 via ${apiUrl}`,
            };
          }
          return {
            url,
            ok: false,
            status: apiRes.status,
            message: `Wireshark GitLab wiki verification (${apiUrl}) returned HTTP ${apiRes.status}`,
          };
        } catch (err) {
          return {
            url,
            ok: false,
            status: 'ERR',
            message: `Wireshark GitLab wiki verification failed: ${err.message}`,
          };
        }
      }
    }
  }

  // central.sonatype.com rate-limits CI runners (429/403); verify artifact via repo1.maven.org metadata
  if (status === 429 || status === 403) {
    const parsed = new URL(url);
    const match =
      parsed.hostname === 'central.sonatype.com'
        ? parsed.pathname.match(/^\/artifact\/([^/]+)\/([^/]+)\/?$/)
        : null;
    if (match) {
      const [, groupId, artifactId] = match;
      const groupPath = groupId.split('.').map(encodeURIComponent).join('/');
      const metadataUrl = `https://repo1.maven.org/maven2/${groupPath}/${encodeURIComponent(artifactId)}/maven-metadata.xml`;
      try {
        const regRes = await fetchOnce(metadataUrl, 'HEAD', timeoutMs, fetchImpl);
        const finalRes =
          regRes.status >= 400 ? await fetchOnce(metadataUrl, 'GET', timeoutMs, fetchImpl) : regRes;
        if (finalRes.status === 200) {
          return {
            url,
            ok: true,
            warning: true,
            status: 200,
            message: `central.sonatype.com returned ${status}; verified 200 via ${metadataUrl}`,
          };
        }
        return {
          url,
          ok: false,
          status: finalRes.status,
          message: `Maven Central verification (${metadataUrl}) returned HTTP ${finalRes.status}`,
        };
      } catch (err) {
        return {
          url,
          ok: false,
          status: 'ERR',
          message: `Maven Central verification failed: ${err.message}`,
        };
      }
    }
  }

  if (status >= 300 && status < 400) {
    const resolvedLocation = location
      ? new URL(location, url).toString()
      : '(missing Location header)';
    return {
      url,
      ok: false,
      status,
      location: resolvedLocation,
      message: `HTTP ${status} redirect -> ${resolvedLocation}`,
    };
  }

  return {
    url,
    ok: false,
    status,
    message: `HTTP ${status}`,
  };
}

/**
 * Checks all unique external links in `distDir` and ensures none redirect (3xx) or fail (4xx/5xx).
 */
export async function checkExternalLinks(distDir, options = {}) {
  const concurrency = options.concurrency ?? DEFAULT_CONCURRENCY;
  const urlMap = await collectExternalLinks(distDir, options);
  const urls = [...urlMap.keys()].sort();
  const results = [];

  let cursor = 0;
  async function worker() {
    while (cursor < urls.length) {
      const url = urls[cursor++];
      const result = await checkSingleExternalUrl(url, options);
      results.push({
        ...result,
        pages: [...urlMap.get(url)].sort(),
      });
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(concurrency, Math.max(urls.length, 1)) }, worker),
  );
  results.sort((a, b) => a.url.localeCompare(b.url));

  const errors = results
    .filter((r) => !r.ok)
    .map((r) => `[${r.status}] ${r.url}: ${r.message} (linked from: ${r.pages.join(', ')})`);
  const warnings = results
    .filter((r) => r.ok && r.warning)
    .map((r) => `[WARN] ${r.url}: ${r.message}`);

  return {
    checkedExternalUrls: results.length,
    results,
    warnings,
    errors,
  };
}

function parseArgs(argv) {
  const opts = {
    distDir: path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist'),
    internalOnly: false,
    externalOnly: false,
    concurrency: DEFAULT_CONCURRENCY,
    timeoutMs: DEFAULT_TIMEOUT_MS,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--internal-only') {
      opts.internalOnly = true;
    } else if (arg === '--external-only') {
      opts.externalOnly = true;
    } else if (arg === '--dist' && argv[i + 1]) {
      opts.distDir = path.resolve(argv[++i]);
    } else if (arg === '--concurrency' && argv[i + 1]) {
      opts.concurrency = Number.parseInt(argv[++i], 10) || DEFAULT_CONCURRENCY;
    } else if (arg === '--timeout' && argv[i + 1]) {
      opts.timeoutMs = Number.parseInt(argv[++i], 10) || DEFAULT_TIMEOUT_MS;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return opts;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (!existsSync(opts.distDir)) {
    console.error(`Error: dist directory not found at ${opts.distDir}. Run "just build" first.`);
    process.exit(1);
  }

  let hasErrors = false;

  if (!opts.externalOnly) {
    const internal = await checkInternalLinks(opts.distDir);
    console.log(
      `Internal check: ${internal.pagesChecked} pages, ${internal.checkedInternalLinks} links, ${internal.checkedAssets} assets.`,
    );
    if (internal.errors.length > 0) {
      hasErrors = true;
      console.error(`\nFound ${internal.errors.length} internal link/redirect error(s):`);
      for (const err of internal.errors) {
        console.error(`  - ${err}`);
      }
    }
  }

  if (!opts.internalOnly) {
    const external = await checkExternalLinks(opts.distDir, {
      concurrency: opts.concurrency,
      timeoutMs: opts.timeoutMs,
    });
    console.log(`External check: ${external.checkedExternalUrls} unique URLs.`);
    for (const warn of external.warnings) {
      console.warn(`  ${warn}`);
    }
    if (external.errors.length > 0) {
      hasErrors = true;
      console.error(`\nFound ${external.errors.length} external link/redirect error(s):`);
      for (const err of external.errors) {
        console.error(`  - ${err}`);
      }
    }
  }

  if (hasErrors) {
    process.exit(1);
  }
  console.log('All link checks passed (0 redirects, 0 broken links).');
}

const isMain =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isMain) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
