import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import process from 'node:process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function readRepoFile(relPath) {
  return readFileSync(resolve(rootDir, relPath), 'utf8');
}

test('/es defineMessage snippet and prose match @omnibuf/core FieldSpec', () => {
  const esPage = readRepoFile('src/pages/es.astro');
  assert.doesNotMatch(esPage, /repeated:\s*true/);
  assert.match(esPage, /prefixes:\s*\{\s*fieldNum:\s*4,\s*type:\s*'uint32\[\]'\s*\}/);
  assert.match(esPage, /1\.\.536,870,911/);
  assert.match(esPage, /<code>submsg<\/code>/);
  assert.doesNotMatch(esPage, /<code>message<\/code>/);
});

test('schema-less omnibuf -c and DecodeBlind examples use field_<N> keys', () => {
  for (const file of ['src/pages/tooling/cli.astro', 'src/components/WireLens.astro']) {
    const src = readRepoFile(file);
    assert.match(src, /"field_1"/);
    assert.match(src, /"field_2"/);
    assert.match(src, /"field_3"/);
    assert.match(src, /"field_4"/);
    assert.doesNotMatch(src, />"1"</);
  }
  const caps = readRepoFile('src/components/Capabilities.astro');
  assert.match(caps, /"field_3":/);
  assert.match(caps, /"field_9":/);
  assert.doesNotMatch(caps, />"3":</);

  for (const langFile of [
    'src/pages/go.astro',
    'src/pages/es.astro',
    'src/pages/rs.astro',
    'src/pages/py.astro',
    'src/pages/cpp.astro',
    'src/pages/java.astro',
    'src/pages/kt.astro',
    'src/pages/cs.astro',
    'src/pages/swift.astro',
    'src/pages/dart.astro',
    'src/pages/php.astro',
    'src/pages/elixir.astro',
    'src/pages/rb.astro',
    'src/pages/zig.astro',
    'src/pages/blood.astro',
    'src/pages/unity.astro',
    'src/pages/godot.astro',
    'src/pages/luau.astro',
    'src/pages/gamemaker.astro',
    'src/pages/unreal.astro',
  ]) {
    const page = readRepoFile(langFile);
    assert.match(page, /field_1/);
    assert.doesNotMatch(page, /—|&mdash;/);
    assert.doesNotMatch(page, /paying for|paying the price|pay the cost/i);
  }
  const pyPage = readRepoFile('src/pages/py.astro');
  assert.match(pyPage, /protobuf-py/);
  assert.match(pyPage, /buf generate/);
});

test('Hero and Comparisons scope benchmark widgets, ARIA tab linkage, and clean copy', () => {
  const hero = readRepoFile('src/components/Hero.astro');
  const motivation = readRepoFile('src/components/Motivation.astro');
  const comparisons = readRepoFile('src/components/Comparisons.astro');
  const benchmarksData = readRepoFile('src/data/benchmarks.ts');

  assert.match(motivation, /<WireLens\s*\/>[\s\S]*<BenchmarkLapTrack\s*\/>/);
  assert.doesNotMatch(motivation, /data-home-bench/);
  assert.doesNotMatch(motivation, /data-autorotate=/);
  assert.doesNotMatch(motivation, /CYCLE_MS/);
  assert.match(hero, /OMNIBUF/);
  assert.match(hero, /\/how-it-works/);
  assert.match(hero, /\/spec\/v1/);
  assert.match(hero, /\/benchmarks/);
  assert.doesNotMatch(motivation, /ns \/ op/);
  assert.doesNotMatch(hero, /Encode and decode benchmarks/);
  assert.doesNotMatch(hero, /bg-\[#E5E0D5\]|text-\[#FF4F18\]/);
  assert.doesNotMatch(motivation, /bg-\[#E5E0D5\]|text-\[#FF4F18\]/);

  for (const homeFile of [hero, motivation]) {
    assert.doesNotMatch(homeFile, /—|&mdash;/);
    assert.doesNotMatch(homeFile, /paying for|paying the price|pay the cost/i);
  }

  assert.doesNotMatch(benchmarksData, /canonical 11-field/);
  const summaryMatches = [...benchmarksData.matchAll(/heroSummaryHtml:\s*'([^']+)'/g)];
  assert.equal(summaryMatches.length, 21);
  for (const [, html] of summaryMatches) {
    assert.doesNotMatch(html, /[0-9]+\.[0-9]+x/);
    assert.doesNotMatch(html, /encoded_len/);
  }
  const rowBlocks = [...benchmarksData.matchAll(/rows:\s*\[([\s\S]*?)\n\s*\],/g)];
  assert.ok(rowBlocks.length >= 60);
  for (const [, block] of rowBlocks) {
    assert.match(block, /highlight:\s*true/);
    assert.match(block, /baseline:\s*true/);
  }

  const lapTrack = readRepoFile('src/components/BenchmarkLapTrack.astro');
  assert.match(comparisons, /<BenchmarkLapTrack\b/);
  assert.match(lapTrack, /data-lap-track/);
  assert.match(lapTrack, /data-lap-prev/);
  assert.match(lapTrack, /data-lap-next/);
});

test('public/install.sh enforces checksum presence and creates custom BIN_DIR', () => {
  const workDir = mkdtempSync(join(tmpdir(), 'omnibuf-install-test-'));
  try {
    const fakeBin = join(workDir, 'fakebin');
    const payloadDir = join(workDir, 'payload');
    mkdirSync(fakeBin, { recursive: true });
    mkdirSync(payloadDir, { recursive: true });

    const dummyOmnibuf = join(payloadDir, 'omnibuf');
    writeFileSync(dummyOmnibuf, '#!/bin/sh\necho ok\n');
    chmodSync(dummyOmnibuf, 0o755);

    const archivePath = join(workDir, 'archive.tar.gz');
    const tarRes = spawnSync('tar', ['-czf', archivePath, '-C', payloadDir, 'omnibuf']);
    assert.equal(tarRes.status, 0);

    const emptyChecksums = join(workDir, 'empty_checksums.txt');
    writeFileSync(emptyChecksums, 'deadbeef  unrelated.tar.gz\n');

    const stubCurl = join(fakeBin, 'curl');
    writeFileSync(
      stubCurl,
      `#!/bin/sh
out=""
url=""
while [ $# -gt 0 ]; do
  case "$1" in
    -o) out="$2"; shift 2 ;;
    -*) shift ;;
    *) url="$1"; shift ;;
  esac
done
case "$url" in
  *checksums.txt) cp "${emptyChecksums}" "$out" ;;
  *.tar.gz) cp "${archivePath}" "$out" ;;
esac
`,
    );
    chmodSync(stubCurl, 0o755);

    const installScript = resolve(rootDir, 'public/install.sh');
    const missingShaBinDir = join(workDir, 'out-missing-sha');
    mkdirSync(missingShaBinDir, { recursive: true });
    const missingShaRes = spawnSync('/bin/sh', [installScript], {
      env: {
        ...process.env,
        PATH: `${fakeBin}:${process.env.PATH}`,
        VERSION: 'v0.1.0',
        BIN_DIR: missingShaBinDir,
      },
      encoding: 'utf8',
    });
    assert.notEqual(
      missingShaRes.status,
      0,
      'install.sh must fail when archive checksum is missing from checksums.txt',
    );
    assert.equal(existsSync(join(missingShaBinDir, 'omnibuf')), false);

    // Ensure literal filename match (dots in .tar.gz must not match arbitrary chars)
    const osName = process.platform === 'darwin' ? 'darwin' : 'linux';
    const archName = process.arch === 'arm64' ? 'arm64' : 'amd64';
    const shaRes = spawnSync('shasum', ['-a', '256', archivePath], { encoding: 'utf8' });
    const realSha = shaRes.stdout.trim().split(/\s+/)[0];
    writeFileSync(emptyChecksums, `${realSha}  omnibuf-${osName}-${archName}_tar_gz\n`);
    const wildcardBypassDir = join(workDir, 'out-wildcard-bypass');
    mkdirSync(wildcardBypassDir, { recursive: true });
    const wildcardRes = spawnSync('/bin/sh', [installScript], {
      env: {
        ...process.env,
        PATH: `${fakeBin}:${process.env.PATH}`,
        VERSION: 'v0.1.0',
        BIN_DIR: wildcardBypassDir,
      },
      encoding: 'utf8',
    });
    assert.notEqual(wildcardRes.status, 0, 'install.sh must match archive filename literally');
    assert.equal(existsSync(join(wildcardBypassDir, 'omnibuf')), false);

    // Verify valid checksum and automatic creation of non-existent nested BIN_DIR
    writeFileSync(emptyChecksums, `${realSha}  omnibuf-${osName}-${archName}.tar.gz\n`);

    const nestedBinDir = join(workDir, 'nested', 'custom', 'bin');
    const okRes = spawnSync('/bin/sh', [installScript], {
      env: {
        ...process.env,
        PATH: `${fakeBin}:${process.env.PATH}`,
        VERSION: 'v0.1.0',
        BIN_DIR: nestedBinDir,
      },
      encoding: 'utf8',
    });
    assert.equal(okRes.status, 0, `install.sh failed on valid checksum: ${okRes.stderr}`);
    assert.equal(existsSync(join(nestedBinDir, 'omnibuf')), true);
  } finally {
    rmSync(workDir, { recursive: true, force: true });
  }
});

test('search-index.json decodes HTML entities and Navbar listbox options manage aria-selected', () => {
  const searchIndexPath = resolve(rootDir, 'dist/search-index.json');
  assert.equal(existsSync(searchIndexPath), true, 'dist/search-index.json must exist after build');
  const entries = JSON.parse(readFileSync(searchIndexPath, 'utf8'));
  assert.ok(Array.isArray(entries) && entries.length > 0);

  const entityRe = /&(?:#\d+|#x[0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]+);/;
  for (const entry of entries) {
    for (const field of ['page', 'section', 'title', 'text']) {
      assert.doesNotMatch(
        String(entry[field] ?? ''),
        entityRe,
        `undecoded HTML entity in ${entry.url} (${field})`,
      );
    }
  }

  const navbar = readRepoFile('src/components/Navbar.astro');
  assert.match(navbar, /role="listbox"/);
  const searchItemAttrs = navbar.match(/^\s+data-search-item$/gm) || [];
  const optionRoleAttrs = navbar.match(/role="option"/g) || [];
  assert.equal(
    optionRoleAttrs.length,
    searchItemAttrs.length,
    'every static and dynamic [data-search-item] anchor must carry role="option"',
  );
  assert.match(navbar, /setAttribute\('aria-selected',\s*isSelected\s*\?\s*'true'\s*:\s*'false'\)/);
  assert.match(navbar, /id="docs-nav-menu"[^>]*>\s*<a\s+href="\/"/);
  assert.match(navbar, /id="lang-nav-menu"[^>]*>\s*<a\s+href=\{languagesNavPage\.href\}/);
  assert.match(navbar, /id="tooling-nav-menu"[^>]*>\s*<a\s+href=\{cliNavPage\.href\}/);
  assert.match(navbar, /data-dropdown-toggle/);
  assert.doesNotMatch(navbar, /menu\.addEventListener\('focusin'/);

  for (const entry of entries) {
    assert.doesNotMatch(
      entry.url,
      /^\/benchmarks#(?:lang-panel|bench-panel)-/,
      `benchmark search entry must link to canonical query URL, got ${entry.url}`,
    );
  }
});

test('CSS, 404 routes, FAQ deterministic wording, HowItWorks KiB units, and PRODUCT.md paths stay consistent', () => {
  const globalCss = readRepoFile('src/styles/global.css');
  const darkGreenSelectorMatches = globalCss.match(/html\.dark svg text\[fill='#00805A'\]/g) || [];
  assert.equal(
    darkGreenSelectorMatches.length,
    1,
    'global.css must not contain duplicate dark-mode #00805A SVG text rules',
  );
  const builtCss = readdirSync(resolve(rootDir, 'dist/_astro'))
    .filter((name) => name.endsWith('.css'))
    .map((name) => readFileSync(resolve(rootDir, 'dist/_astro', name), 'utf8'))
    .join('\n');
  assert.match(builtCss, /hover\\:text-accent/);
  assert.match(builtCss, /group-hover\\:text-accent/);

  const notFoundPage = readFileSync(resolve(rootDir, 'dist/404.html'), 'utf8');
  for (const route of [
    '/',
    '/how-it-works',
    '/compare',
    '/benchmarks',
    '/spec/v1',
    '/runtimes',
    '/go',
    '/es',
    '/rs',
    '/py',
    '/cpp',
    '/nano',
    '/java',
    '/kt',
    '/cs',
    '/swift',
    '/dart',
    '/php',
    '/elixir',
    '/rb',
    '/zig',
    '/blood',
    '/unity',
    '/godot',
    '/luau',
    '/gamemaker',
    '/unreal',
    '/sqlite',
    '/duckdb',
    '/postgres',
    '/tooling',
    '/tooling/cli',
    '/tooling/editors',
    '/tooling/devtools',
    '/tooling/traffic',
  ]) {
    assert.match(notFoundPage, new RegExp(`href="${route}"`));
  }

  const faq = readRepoFile('src/components/FAQ.astro');
  assert.doesNotMatch(faq, /sorts fields and map keys/);
  assert.match(faq, /MarshalDeterministic[\s\S]*?sorts map keys/);

  const howItWorks = readRepoFile('src/components/HowItWorks.astro');
  assert.doesNotMatch(howItWorks, /16 KB/);
  assert.match(howItWorks, /16 KiB/);

  const productMd = readRepoFile('PRODUCT.md');
  assert.doesNotMatch(productMd, /web\/src\//);
  assert.match(productMd, /\/cli/);
});

test('Breadcrumbs and BreadcrumbList JSON-LD render everywhere except the root page', () => {
  const rootHtml = readFileSync(resolve(rootDir, 'dist/index.html'), 'utf8');
  assert.doesNotMatch(rootHtml, /aria-label="Breadcrumb"/);
  assert.doesNotMatch(rootHtml, /"BreadcrumbList"/);

  const subPages = [
    ['dist/how-it-works.html', ['Home', 'How It Works']],
    ['dist/compare.html', ['Home', 'Compare']],
    ['dist/benchmarks.html', ['Home', 'Benchmarks']],
    ['dist/spec/v1.html', ['Home', 'Wire Specification']],
    ['dist/runtimes.html', ['Home', 'Runtimes']],
    ['dist/go.html', ['Home', 'Runtimes', 'Go']],
    ['dist/kt.html', ['Home', 'Runtimes', 'Kotlin']],
    ['dist/sqlite.html', ['Home', 'Runtimes', 'SQLite']],
    ['dist/duckdb.html', ['Home', 'Runtimes', 'DuckDB']],
    ['dist/postgres.html', ['Home', 'Runtimes', 'PostgreSQL']],
    ['dist/tooling.html', ['Home', 'Tooling']],
    ['dist/tooling/cli.html', ['Home', 'Tooling', 'CLI']],
    ['dist/tooling/editors.html', ['Home', 'Tooling', 'Editor Plugins']],
    ['dist/tooling/devtools.html', ['Home', 'Tooling', 'DevTools']],
    ['dist/tooling/traffic.html', ['Home', 'Tooling', 'Traffic Inspection']],
  ];

  for (const [relPath, expectedNames] of subPages) {
    const html = readFileSync(resolve(rootDir, relPath), 'utf8');
    assert.match(html, /aria-label="Breadcrumb"/, `${relPath} must render breadcrumb nav`);
    const match = html.match(
      /<script type="application\/ld\+json">(\{"@context":"https:\/\/schema\.org","@type":"BreadcrumbList"[^<]+)<\/script>/,
    );
    assert.ok(match, `${relPath} must embed BreadcrumbList JSON-LD`);
    const jsonLd = JSON.parse(match[1]);
    assert.deepEqual(
      jsonLd.itemListElement.map((e) => e.name),
      expectedNames,
      `${relPath} BreadcrumbList names must match expected hierarchy`,
    );
  }
});

test('SEO metadata, canonical URLs, JSON-LD, and sitemap stay valid across all pages', () => {
  const indexableRoutes = [
    ['/', 'dist/index.html'],
    ['/how-it-works', 'dist/how-it-works.html'],
    ['/compare', 'dist/compare.html'],
    ['/benchmarks', 'dist/benchmarks.html'],
    ['/spec/v1', 'dist/spec/v1.html'],
    ['/runtimes', 'dist/runtimes.html'],
    ['/go', 'dist/go.html'],
    ['/es', 'dist/es.html'],
    ['/rs', 'dist/rs.html'],
    ['/py', 'dist/py.html'],
    ['/cpp', 'dist/cpp.html'],
    ['/nano', 'dist/nano.html'],
    ['/java', 'dist/java.html'],
    ['/kt', 'dist/kt.html'],
    ['/cs', 'dist/cs.html'],
    ['/swift', 'dist/swift.html'],
    ['/dart', 'dist/dart.html'],
    ['/php', 'dist/php.html'],
    ['/elixir', 'dist/elixir.html'],
    ['/rb', 'dist/rb.html'],
    ['/zig', 'dist/zig.html'],
    ['/blood', 'dist/blood.html'],
    ['/unity', 'dist/unity.html'],
    ['/godot', 'dist/godot.html'],
    ['/luau', 'dist/luau.html'],
    ['/gamemaker', 'dist/gamemaker.html'],
    ['/unreal', 'dist/unreal.html'],
    ['/sqlite', 'dist/sqlite.html'],
    ['/duckdb', 'dist/duckdb.html'],
    ['/postgres', 'dist/postgres.html'],
    ['/tooling', 'dist/tooling.html'],
    ['/tooling/cli', 'dist/tooling/cli.html'],
    ['/tooling/editors', 'dist/tooling/editors.html'],
    ['/tooling/devtools', 'dist/tooling/devtools.html'],
    ['/tooling/traffic', 'dist/tooling/traffic.html'],
  ];

  const seenTitles = new Set();
  const seenDescriptions = new Set();

  for (const [route, relPath] of indexableRoutes) {
    const html = readFileSync(resolve(rootDir, relPath), 'utf8');
    const expectedCanonical = `https://omnibuf.com${route}`;

    const titleMatch = html.match(/<title>([^<]+)<\/title>/);
    assert.ok(titleMatch, `${relPath} must have a <title>`);
    const title = titleMatch[1].replace(/&amp;/g, '&');
    assert.ok(
      title.length >= 25 && title.length <= 65,
      `${relPath} title length (${title.length}) out of 25-65 range: "${title}"`,
    );
    assert.equal(seenTitles.has(title), false, `duplicate title on ${relPath}: "${title}"`);
    seenTitles.add(title);

    const descMatch = html.match(/<meta name="description" content="([^"]+)"/);
    assert.ok(descMatch, `${relPath} must have a meta description`);
    const desc = descMatch[1].replace(/&amp;/g, '&');
    assert.ok(
      desc.length >= 110 && desc.length <= 160,
      `${relPath} description length (${desc.length}) out of 110-160 range: "${desc}"`,
    );
    assert.equal(seenDescriptions.has(desc), false, `duplicate description on ${relPath}`);
    seenDescriptions.add(desc);

    assert.match(html, /<meta name="keywords" content="[^"]+"/);
    assert.match(html, /<meta name="robots" content="index, follow/);
    assert.match(html, new RegExp(`<link rel="canonical" href="${expectedCanonical}"`));
    assert.match(html, new RegExp(`<meta property="og:url" content="${expectedCanonical}"`));
    assert.match(html, /<meta property="og:locale" content="en_US"/);
    assert.match(html, /<meta property="og:image:type" content="image\/jpeg"/);
    assert.match(html, /<meta name="twitter:card" content="summary_large_image"/);
    assert.match(html, /<link rel="manifest" href="\/site\.webmanifest"/);

    const ldMatches = [...html.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g)];
    assert.ok(ldMatches.length > 0, `${relPath} must embed JSON-LD structured data`);
    for (const [, raw] of ldMatches) {
      let parsed;
      assert.doesNotThrow(() => {
        parsed = JSON.parse(raw);
      }, `${relPath} contains invalid JSON-LD`);
      const nodes = Array.isArray(parsed['@graph']) ? parsed['@graph'] : [parsed];
      for (const node of nodes) {
        if (node?.['@type'] === 'SoftwareApplication') {
          assert.ok(
            node.aggregateRating || node.review,
            `${relPath} SoftwareApplication JSON-LD requires aggregateRating or review for Google rich results`,
          );
        }
      }
    }
  }

  // Article pages must emit Article JSON-LD (not only TechArticle) with core fields
  for (const [route, relPath] of [
    ['/how-it-works', 'dist/how-it-works.html'],
    ['/compare', 'dist/compare.html'],
    ['/benchmarks', 'dist/benchmarks.html'],
    ['/spec/v1', 'dist/spec/v1.html'],
  ]) {
    const html = readFileSync(resolve(rootDir, relPath), 'utf8');
    const ldScripts = [
      ...html.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g),
    ].map((m) => JSON.parse(m[1]));
    const articleLd = ldScripts.find((item) => item['@type'] === 'Article');
    assert.ok(articleLd, `${route} must embed Article JSON-LD`);
    assert.equal(articleLd.mainEntityOfPage?.['@id'], `https://omnibuf.com${route}`);
    assert.equal(articleLd.image, 'https://omnibuf.com/og-image.jpg');
  }

  // Redirect and 404 pages must not be indexed
  const cliRedirectHtml = readFileSync(resolve(rootDir, 'dist/cli.html'), 'utf8');
  assert.match(cliRedirectHtml, /<meta name="robots" content="noindex, follow"/);
  const specRedirectHtml = readFileSync(resolve(rootDir, 'dist/spec.html'), 'utf8');
  assert.match(specRedirectHtml, /<meta name="robots" content="noindex, follow"/);
  assert.match(specRedirectHtml, /<link rel="canonical" href="https:\/\/omnibuf\.com\/spec\/v1"/);
  const languagesRedirectHtml = readFileSync(resolve(rootDir, 'dist/languages.html'), 'utf8');
  assert.match(languagesRedirectHtml, /<meta name="robots" content="noindex, follow"/);
  assert.match(
    languagesRedirectHtml,
    /<link rel="canonical" href="https:\/\/omnibuf\.com\/runtimes"/,
  );
  const databasesRedirectHtml = readFileSync(
    resolve(rootDir, 'dist/tooling/databases.html'),
    'utf8',
  );
  assert.match(databasesRedirectHtml, /<meta name="robots" content="noindex, follow"/);
  const notFoundHtml = readFileSync(resolve(rootDir, 'dist/404.html'), 'utf8');
  assert.match(notFoundHtml, /<meta name="robots" content="noindex, nofollow"/);
  assert.doesNotMatch(notFoundHtml, /<link rel="canonical"/);

  // Serve a single sitemap chain (sitemap-index.xml -> sitemap-0.xml) with no duplicate sitemap.xml
  assert.equal(
    existsSync(resolve(rootDir, 'dist/sitemap.xml')),
    false,
    'dist/sitemap.xml must not duplicate dist/sitemap-0.xml',
  );
  const sitemapIndexXml = readFileSync(resolve(rootDir, 'dist/sitemap-index.xml'), 'utf8');
  assert.match(sitemapIndexXml, /<loc>https:\/\/omnibuf\.com\/sitemap-0\.xml<\/loc>/);

  const xml = readFileSync(resolve(rootDir, 'dist/sitemap-0.xml'), 'utf8');
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.equal(
    locs.includes('https://omnibuf.com/cli') || locs.includes('https://omnibuf.com/cli/'),
    false,
    'dist/sitemap-0.xml must exclude /cli redirect',
  );
  assert.equal(
    locs.includes('https://omnibuf.com/spec') || locs.includes('https://omnibuf.com/spec/'),
    false,
    'dist/sitemap-0.xml must exclude /spec redirect',
  );
  assert.deepEqual(
    locs.sort(),
    indexableRoutes.map(([route]) => `https://omnibuf.com${route}`).sort(),
    'dist/sitemap-0.xml must list exact indexable canonical URLs',
  );
});

test('/compare renders format comparison headings and FAQPage JSON-LD', () => {
  const compareHtml = readFileSync(resolve(rootDir, 'dist/compare.html'), 'utf8');

  assert.match(compareHtml, /id="comparisons"/, '/compare must render the comparisons section');
  assert.match(compareHtml, /id="compare-protobuf"/, '/compare must render comparison cards');

  const expectedHeadings = [
    'Protobuf vs OmniBuf',
    'FlatBuffers vs OmniBuf',
    "Cap'n Proto vs OmniBuf",
    'Apache Avro vs OmniBuf',
    'Apache Parquet vs OmniBuf',
    'MessagePack vs OmniBuf',
    'JSON vs OmniBuf',
  ];

  const h2Texts = [...compareHtml.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)].map((m) =>
    m[1]
      .replace(/<[^>]+>/g, '')
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, ' ')
      .trim(),
  );
  for (const heading of expectedHeadings) {
    assert.ok(h2Texts.includes(heading), `/compare must render an h2 heading "${heading}"`);
  }

  const ldScripts = [
    ...compareHtml.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g),
  ].map((m) => JSON.parse(m[1]));
  const faqLd = ldScripts.find((item) => item['@type'] === 'FAQPage');
  assert.ok(faqLd, '/compare must embed FAQPage JSON-LD metadata');
  assert.ok(
    Array.isArray(faqLd.mainEntity) && faqLd.mainEntity.length >= expectedHeadings.length,
    '/compare FAQPage JSON-LD must include an entry for each comparison',
  );
  for (const entry of faqLd.mainEntity) {
    assert.equal(entry['@type'], 'Question');
    assert.ok(typeof entry.name === 'string' && entry.name.length > 0);
    assert.equal(entry.acceptedAnswer?.['@type'], 'Answer');
    assert.ok(
      typeof entry.acceptedAnswer?.text === 'string' && entry.acceptedAnswer.text.length > 0,
    );
  }
});

test('multi-option install sections split each option into its own copyable block', () => {
  const cases = [
    [
      'dist/nano.html',
      [
        'brew install omnibuf/tap/protoc-gen-omnibuf-nano',
        'mise use -g github:omnibuf/omnibuf-nano',
        'go install github.com/omnibuf/omnibuf-nano/cmd/protoc-gen-omnibuf-nano@latest',
      ],
    ],
    [
      'dist/rs.html',
      [
        'cargo add omnibuf',
        /^omnibuf = "\d+\.\d+\.\d+"$/,
        /^omnibuf = \{ version = "\d+\.\d+\.\d+", default-features = false, features = \["derive", "buffa"\] \}$/,
        /^omnibuf = \{ version = "\d+\.\d+\.\d+", default-features = false \}$/,
      ],
    ],
    ['dist/es.html', ['pnpm add @omnibuf/core', 'pnpm add @omnibuf/web', 'pnpm add @omnibuf/node']],
    [
      'dist/tooling/cli.html',
      [
        'brew install omnibuf/tap/omnibuf',
        'mise use -g github:omnibuf/omnibuf-cli',
        'curl -fsSL https://omnibuf.com/install.sh | sh',
        'go install github.com/omnibuf/omnibuf-cli/cmd/omnibuf@latest',
      ],
    ],
  ];

  const decodeAttr = (value) =>
    value
      .replace(/&quot;/g, '"')
      .replace(/&#34;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>');

  for (const [relPath, expectedCommands] of cases) {
    const html = readFileSync(resolve(rootDir, relPath), 'utf8');
    const copyValues = [...html.matchAll(/data-copy="([^"]+)"/g)].map((m) => decodeAttr(m[1]));
    for (const cmd of expectedCommands) {
      const matched =
        cmd instanceof RegExp ? copyValues.some((v) => cmd.test(v)) : copyValues.includes(cmd);
      assert.ok(matched, `${relPath} must have a dedicated Copy button for "${cmd}"`);
    }
  }
});

test('llms.txt and published Agent Skill files exist, stay in sync, and have valid links', () => {
  const llmsPath = resolve(rootDir, 'dist/llms.txt');
  assert.equal(existsSync(llmsPath), true, 'dist/llms.txt must exist after build');
  const llmsTxt = readFileSync(llmsPath, 'utf8');
  assert.match(llmsTxt, /^# OmniBuf\n/);
  assert.match(llmsTxt, /https:\/\/omnibuf\.com\/skills\/omnibuf\/SKILL\.md/);
  assert.match(llmsTxt, /https:\/\/omnibuf\.com\/skills\/omnibuf\/references\/wire-v1\.md/);
  assert.match(llmsTxt, /https:\/\/omnibuf\.com\/skills\/omnibuf\/references\/runtimes\.md/);
  assert.doesNotMatch(llmsTxt, /—|&mdash;/);
  assert.doesNotMatch(llmsTxt, /paying for|paying the price|pay the cost/i);

  // Every same-origin URL in llms.txt must resolve to a real HTML page or static asset in dist/
  const sameOriginUrls = [...llmsTxt.matchAll(/https:\/\/omnibuf\.com([^\s)]*)/g)].map((m) => m[1]);
  assert.ok(
    sameOriginUrls.length >= 30,
    'llms.txt should link to core docs, skill, tooling, and all 21 runtimes',
  );

  const languagesHtml = readFileSync(resolve(rootDir, 'dist/runtimes.html'), 'utf8');
  assert.match(languagesHtml, /id="dependency-tree"/);
  assert.match(languagesHtml, /omnibuf-postgres/);
  assert.match(languagesHtml, /omnibuf-duckdb/);
  assert.match(languagesHtml, /omnibuf-sqlite/);
  assert.match(languagesHtml, /omnibuf-jetbrains/);
  for (const pathname of sameOriginUrls) {
    const clean = pathname || '/';
    const candidates =
      clean === '/'
        ? [resolve(rootDir, 'dist/index.html')]
        : [
            resolve(rootDir, 'dist', clean.slice(1)),
            resolve(rootDir, 'dist', `${clean.slice(1)}.html`),
          ];
    assert.ok(
      candidates.some((p) => existsSync(p)),
      `llms.txt target "https://omnibuf.com${clean}" must exist in dist/`,
    );
  }

  const skillRelFiles = [
    'skills/omnibuf/SKILL.md',
    'skills/omnibuf/references/wire-v1.md',
    'skills/omnibuf/references/runtimes.md',
  ];
  for (const rel of skillRelFiles) {
    const srcContent = readRepoFile(rel);
    const distPath = resolve(rootDir, 'dist', rel);
    assert.equal(existsSync(distPath), true, `dist/${rel} must be published during build`);
    const distContent = readFileSync(distPath, 'utf8');
    assert.equal(distContent, srcContent, `dist/${rel} must match canonical ${rel}`);
    assert.doesNotMatch(srcContent, /—|&mdash;/, `${rel} must not contain em-dashes`);
    assert.doesNotMatch(
      srcContent,
      /paying for|paying the price|pay the cost/i,
      `${rel} must not contain banned copy phrases`,
    );
  }

  const skillMd = readRepoFile('skills/omnibuf/SKILL.md');
  assert.match(skillMd, /^---\nname: omnibuf\ndescription:/);
  assert.match(skillMd, /\[references\/wire-v1\.md\]\(references\/wire-v1\.md\)/);
  assert.match(skillMd, /\[references\/runtimes\.md\]\(references\/runtimes\.md\)/);
});
