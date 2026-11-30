import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { checkExternalLinks, checkInternalLinks } from '../scripts/check-links.mjs';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function makeTempDist(files) {
  const dir = mkdtempSync(join(tmpdir(), 'omnibuf-links-test-'));
  for (const [relPath, content] of Object.entries(files)) {
    const fullPath = join(dir, relPath);
    mkdirSync(dirname(fullPath), { recursive: true });
    writeFileSync(fullPath, content, 'utf8');
  }
  return dir;
}

test('built dist/ passes internal link, redirect, anchor, and asset checks', async () => {
  const result = await checkInternalLinks(resolve(rootDir, 'dist'));
  assert.deepEqual(result.errors, []);
  assert.ok(result.pagesChecked >= 20);
  assert.ok(result.checkedInternalLinks > 100);
  assert.ok(result.checkedAssets > 20);
});

test('checkInternalLinks catches 404s, trailing slashes, .html links, _redirects, meta-refresh, and missing assets', async () => {
  const dir = makeTempDist({
    _redirects: '/old /target 301\n/chain /old 301\n/broken-redir /missing-dest 301\n',
    'index.html': `<!doctype html><html><body>
      <a href="/target">valid</a>
      <a href="/target/">trailing slash</a>
      <a href="/target/index.html">index suffix</a>
      <a href="/target.html">html suffix</a>
      <a href="/old">hits redirect</a>
      <a href="/meta-redir">hits meta refresh</a>
      <a href="/does-not-exist">404 page</a>
      <a href="/target#missing-id">broken anchor</a>
      <a href="http://omnibuf.com/target">insecure same-origin</a>
      <a href="/404">links to 404 page</a>
      <img src="/missing.png" alt="" />
    </body></html>`,
    'target.html': '<!doctype html><html><body><h1 id="ok">Target</h1></body></html>',
    'nested/index.html': '<!doctype html><html><body><h1>Nested</h1></body></html>',
    'meta-redir.html':
      '<!doctype html><html><head><meta http-equiv="refresh" content="0;url=/target" /></head></html>',
    'sitemap.xml': '<urlset><url><loc>https://omnibuf.com/</loc></url></urlset>',
    'sitemap-0.xml': '<urlset><url><loc>https://omnibuf.com/</loc></url></urlset>',
    '404.html':
      '<!doctype html><html><head><meta property="og:url" content="https://omnibuf.com/404" /></head><body>Not found</body></html>',
  });

  try {
    const result = await checkInternalLinks(dir);
    const joined = result.errors.join('\n');
    assert.match(joined, /nested index\.html causes Cloudflare Pages to 308-redirect/);
    assert.match(joined, /sitemap\.xml: duplicates sitemap-0\.xml/);
    assert.match(joined, /trailing slash on "\/target\/"/);
    assert.match(joined, /"\/target\/index\.html" uses an \.html suffix/);
    assert.match(joined, /"\/target\.html" uses an \.html suffix/);
    assert.match(joined, /"\/old" hits _redirects rule/);
    assert.match(joined, /"\/meta-redir" points to a meta-refresh redirect page/);
    assert.match(joined, /broken internal link "\/does-not-exist"/);
    assert.match(joined, /broken anchor "\/target#missing-id"/);
    assert.match(joined, /same-origin link "http:\/\/omnibuf\.com\/target" redirects/);
    assert.match(joined, /"\/404" links directly to the 404 error page/);
    assert.match(joined, /missing internal asset "\/missing\.png"/);
    assert.match(joined, /_redirects \(\/chain\): "\/old" hits _redirects rule/);
    assert.match(joined, /_redirects \(\/broken-redir\): broken internal link "\/missing-dest"/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('checkExternalLinks fails on 3xx redirects and 4xx/5xx responses, and falls back from HEAD to GET', async () => {
  const dir = makeTempDist({
    'index.html': `<!doctype html><html><body>
      <a href="https://example.test/ok">ok</a>
      <a href="https://example.test/head-404-get-200">head 404 get 200</a>
      <a href="https://example.test/redirect-301">redirect 301</a>
      <a href="https://example.test/redirect-302">redirect 302</a>
      <a href="https://example.test/missing-404">missing 404</a>
      <a href="https://example.test/head-405-get-301">head 405 get 301</a>
      <a href="https://www.npmjs.com/package/@omnibuf/core">npm package</a>
      <a href="https://central.sonatype.com/artifact/com.omnibuf/omnibuf-java">maven artifact</a>
      <a href="https://chromewebstore.google.com/detail/test/abc">cws</a>
    </body></html>`,
  });

  const makeResponse = (status, headers = {}) => ({
    status,
    headers: new globalThis.Headers(headers),
    body: null,
  });

  const mockFetch = async (url, init = {}) => {
    const method = init.method ?? 'GET';
    assert.equal(
      init.redirect,
      'manual',
      'external link checks must never silently follow redirects',
    );

    if (url === 'https://example.test/ok') return makeResponse(200);
    if (url === 'https://example.test/head-404-get-200') {
      return method === 'HEAD' ? makeResponse(404) : makeResponse(200);
    }
    if (url === 'https://example.test/redirect-301') {
      return makeResponse(301, { location: 'https://www.example.test/moved' });
    }
    if (url === 'https://example.test/redirect-302') {
      return makeResponse(302, { location: '/latest/page' });
    }
    if (url === 'https://example.test/missing-404') return makeResponse(404);
    if (url === 'https://example.test/head-405-get-301') {
      return method === 'HEAD'
        ? makeResponse(405)
        : makeResponse(301, { location: 'https://example.test/final' });
    }
    if (url === 'https://www.npmjs.com/package/@omnibuf/core') return makeResponse(403);
    if (url === 'https://registry.npmjs.org/%40omnibuf%2Fcore') return makeResponse(200);
    if (url === 'https://central.sonatype.com/artifact/com.omnibuf/omnibuf-java') {
      return makeResponse(429);
    }
    if (url === 'https://repo1.maven.org/maven2/com/omnibuf/omnibuf-java/maven-metadata.xml') {
      return makeResponse(200);
    }
    if (url === 'https://chromewebstore.google.com/detail/test/abc') {
      return makeResponse(302, {
        location:
          'https://consent.google.com/m?continue=https://chromewebstore.google.com/detail/test/abc&gl=DK',
      });
    }
    throw new Error(`Unexpected mockFetch URL: ${url}`);
  };

  try {
    const result = await checkExternalLinks(dir, { fetchImpl: mockFetch, concurrency: 4 });
    assert.equal(result.checkedExternalUrls, 9);
    assert.equal(result.errors.length, 4, `Expected 4 errors, got:\n${result.errors.join('\n')}`);
    const joined = result.errors.join('\n');
    assert.match(
      joined,
      /\[301\] https:\/\/example\.test\/redirect-301: HTTP 301 redirect -> https:\/\/www\.example\.test\/moved/,
    );
    assert.match(
      joined,
      /\[302\] https:\/\/example\.test\/redirect-302: HTTP 302 redirect -> https:\/\/example\.test\/latest\/page/,
    );
    assert.match(joined, /\[404\] https:\/\/example\.test\/missing-404: HTTP 404/);
    assert.match(
      joined,
      /\[301\] https:\/\/example\.test\/head-405-get-301: HTTP 301 redirect -> https:\/\/example\.test\/final/,
    );
    assert.equal(result.warnings.length, 3);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
