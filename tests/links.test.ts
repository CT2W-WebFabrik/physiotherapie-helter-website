import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findBrokenLinks } from '../tools/rules/links.ts';

const site = { basePath: '/project/', addresses: ['https://example.test/', 'https://host.test/project/'] };
const files = new Set(['index.html', 'sub.html', 'css/a.css', 'img/a.png', 'img/b.png', 'f/a.woff2']);
const sub = '<h2 id="map">x</h2>';

const cases: [string, Record<string, string>, string[]][] = [
  ['existing targets', {
    'index.html': '<a href="sub.html#map">a</a><a href="#top"></a><i id="top"></i><a href="./">h</a>'
      + '<img src="img/a.png" srcset="img/a.png 1x, img/b.png 2x">'
      + '<source srcset="data:image/gif;base64,AA==">'
      + '<a href="tel:+49">t</a><a href="mailto:a@b.test?subject=x">m</a><a href="https://other.test/x">o</a>'
      + '<meta content="https://host.test/project/img/a.png"><link href="https://example.test/sub.html">',
    'css/a.css': '@font-face { src: url(../f/a.woff2) }',
  }, []],
  ['missing file', { 'index.html': '<img src="img/no.png">' }, ['index.html: img/no.png has no file']],
  ['missing srcset entry', { 'index.html': '<source srcset="img/a.png 1x, img/no.png 2x">' }, ['index.html: img/no.png has no file']],
  ['missing anchor', { 'index.html': '<a href="sub.html#no">a</a>' }, ['index.html: sub.html#no has no anchor']],
  ['missing own address', { 'index.html': '<meta content="https://host.test/project/no.jpg">' }, ['index.html: https://host.test/project/no.jpg has no file']],
  ['missing stylesheet url', { 'css/a.css': 'a { background: url("no.png") }' }, ['css/a.css: no.png has no file']],
  ['base path', { 'index.html': '<base href="/project/"><a href="sub.html">a</a><a href="./">h</a>' }, []],
  ['path above the site root', { 'index.html': '<a href="/sub.html">a</a>' }, ['index.html: /sub.html has no file']],
];

for (const [name, sources, expected] of cases) {
  test(name, () => {
    const all = new Map(Object.entries({ 'sub.html': sub, ...sources }));
    assert.deepEqual(findBrokenLinks(all, files, site), expected);
  });
}
