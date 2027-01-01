import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { HtmlValidate } from 'html-validate';
import { basePath, canonicalUrl, pagesUrl } from '../src/content/site.ts';
import { renderPages, root } from '../tools/render.ts';
import { findBrokenLinks } from '../tools/rules/links.ts';

const pages = ['404.html', 'datenschutz.html', 'impressum.html', 'index.html'];
const textFiles = [...pages, 'css/base.css', 'css/home.css', 'css/legal.css', 'fonts/fonts.css'];

const read = (path: string) => readFile(join(root, path), 'utf8');

test('committed pages are the build of the sources', async () => {
  const built = await renderPages();
  assert.deepEqual([...built.keys()], pages);
  for (const [name, html] of built) assert.ok(await read(name) === html, `${name} differs, run npm run build`);
});

test('pages are valid HTML', async () => {
  const validator = new HtmlValidate(JSON.parse(await read('.htmlvalidate.json')));
  for (const name of pages) {
    const report = await validator.validateString(await read(name), name);
    assert.deepEqual(report.results.flatMap((result) => result.messages.map((m) => `${name}:${m.line} ${m.ruleId} ${m.message}`)), []);
  }
});

test('local links, anchors and assets resolve', async () => {
  const sources = new Map(await Promise.all(textFiles.filter((path) => /\.(html|css)$/.test(path)).map(async (path) => [path, await read(path)] as const)));
  const files = new Set((await readdir(root, { recursive: true, withFileTypes: true }))
    .filter((entry) => entry.isFile() && !entry.parentPath.includes('node_modules'))
    .map((entry) => join(entry.parentPath, entry.name).slice(root.length).replace(/^\//, '')));
  assert.deepEqual(findBrokenLinks(sources, files, { basePath, addresses: [canonicalUrl, pagesUrl] }), []);
});

test('the preview excludes every page from indexing and discovery', async () => {
  for (const name of pages) {
    const html = await read(name);
    assert.deepEqual([...html.matchAll(/<meta name="robots" content="([^"]+)"/g)].map(match => match[1]), ['noindex, nofollow'], name);
    assert.equal(html.includes('rel="canonical"'), false, name);
  }
  assert.equal(await read('robots.txt'), 'User-agent: *\nDisallow: /\n');
  assert.equal(await read('sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"/>\n');
});

test('sources and tools type-check', () => {
  execFileSync(join(root, 'node_modules/.bin/astro'), ['check'], { cwd: root, stdio: 'pipe', env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' } });
});

test('nested missing paths load the preview from the host root', async () => {
  const page = await read('404.html');
  const base = new URL(page.match(/<base href="([^"]+)"/)?.[1] ?? '', 'https://preview.test/a/b');
  assert.equal(base.href, 'https://preview.test/');
  assert.equal(new URL('css/base.css', base).pathname, '/css/base.css');
  assert.equal(new URL('./', base).pathname, '/');
});

test('the footer lists every section of the main menu', async () => {
  const html = await read('index.html');
  const links = (from: string) => [...html.slice(html.indexOf(from)).split('</ul>')[0].matchAll(/href="(#[^"]+)">([^<]+)/g)].map(([, href, name]) => [href, name]);
  assert.equal(links('id="navigation"').length, 8);
  assert.deepEqual(links('<footer'), links('id="navigation"'));
});

test('contact number and footer links stay below the headings on large screens', async () => {
  const largest = (css: string, rule: RegExp) => Math.max(...[...(css.match(rule)?.[1] ?? '').matchAll(/([\d.]+)rem/g)].map(([, size]) => Number(size)));
  const base = await read('css/base.css');
  const huge = largest(base, /--huge: ([^;]+);/);
  const large = largest(base, /--large: ([^;]+);/);
  assert.ok(largest(await read('css/home.css'), /^\.number \{[^}]*font-size: ([^;]+);/m) < huge);
  assert.ok(largest(base, /^\.footer \.big \{[^}]*font-size: ([^;]+);/m) < large);
});

test('stylesheets declare no scroll-driven animation', async () => {
  for (const path of textFiles.filter((name) => name.endsWith('.css'))) assert.doesNotMatch(await read(path), /\b(?:animation|scroll|view)-timeline/i, path);
});

test('the header ends with the phone number and then the menu as a named icon', async () => {
  for (const name of pages) {
    const bar = (await read(name)).split('<nav class="bar"')[1].split('<div id="navigation"')[0];
    const [, button] = bar.split('class="call"')[1].match(/<button([^>]*)>\s*<svg.*<\/svg>\s*<\/button>\s*<\/div>/) ?? [];
    assert.match(button ?? '', /aria-label="Menü"/, name);
  }
});

test('the site stays light on devices set to dark', async () => {
  for (const path of [...textFiles, 'images/bewegung.svg', 'images/logo.svg']) assert.equal((await read(path)).includes('prefers-color-scheme'), false, path);
  assert.match(await read('css/base.css'), /^:root \{[^}]*color-scheme: only light;/m);
});
