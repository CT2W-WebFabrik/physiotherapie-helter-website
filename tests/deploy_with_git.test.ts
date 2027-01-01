import assert from 'node:assert/strict';
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { appendFileSync, chmodSync, copyFileSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, test } from 'node:test';
import { root } from '../tools/render.ts';

const published = ['404.html', 'apple-touch-icon.png', 'css', 'datenschutz.html', 'favicon.ico', 'fonts', 'images', 'impressum.html', 'index.html', 'js', 'robots.txt', 'sitemap.xml'];
const site = published.map((path) => (path.includes('.') ? path : `${path}/file.txt`)).sort();
const internal = ['.gitignore', '.htmlvalidate.json', '.nojekyll', 'README.md', 'astro.config.mjs', 'bin', 'package-lock.json', 'package.json', 'src', 'terraform', 'tests', 'tools', 'tsconfig.json'];

const base = mkdtempSync(join(tmpdir(), 'deploy-'));
after(() => rmSync(base, { recursive: true }));

function write(path: string, text: string, executable = false) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
  if (executable) chmodSync(path, 0o755);
}

/** A project whose origin is itself. Fake `aws` and `curl` treat `live` as the bucket; each sync leaves a copy of it in `phases`. */
function project(name: string) {
  const dir = join(base, name);
  const [fakes, live, phases, run] = ['fakes', 'live', 'phases', 'run'].map((kind) => join(base, `${name}-${kind}`));
  const git = (...args: string[]) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.org', ...args], { cwd: dir, stdio: 'pipe' });
  const commit = (files: Record<string, string>) => {
    for (const [path, text] of Object.entries(files)) write(join(dir, path), text);
    git('add', '-A');
    git('commit', '-q', '-m', 'site');
  };
  for (const folder of [live, phases, run]) mkdirSync(folder, { recursive: true });
  mkdirSync(join(dir, 'bin'), { recursive: true });
  copyFileSync(join(root, 'bin/deploy'), join(dir, 'bin/deploy'));
  git('init', '-q', '-b', 'master');
  commit({ 'README.md': 'internal', ...Object.fromEntries(site.map((path) => [path, `master ${path}`])) });
  git('remote', 'add', 'origin', dir);
  write(join(fakes, 'aws'), `#!/usr/bin/env bash
set -e
[[ $AWS_PROFILE == ct2w-helter ]]
phase=$(ls '${phases}' | wc -l)
case "$1 $2" in
  's3 sync')
    [[ $4 == s3://helter.orqista.de && " $* " == *' --no-follow-symlinks '* ]]
    [[ \${FAIL_PHASE:-} != "$phase" ]] || { cp "$3/404.html" '${live}'; exit 1; }
    if [[ " $* " == *' --delete '* ]]; then (cd '${live}' && find . -type f) | while read -r f; do [[ -e $3/$f ]] || rm "${live}/$f"; done; fi
    if [[ " $* " == *'--exclude *.html '* ]]; then (cd "$3" && find . -type f ! -name '*.html' -exec cp --parents {} '${live}' ';'); else cp -r "$3"/. '${live}'; fi
    cp -r '${live}' '${phases}'/$phase ;;
  'ssm get-parameter') echo DISTRIBUTION ;;
  'cloudfront create-invalidation') [[ -z \${STALE:-} ]] || echo old > '${live}/index.html'; echo INVALIDATION ;;
  'cloudfront wait') eval "\${DURING:-}" ;;
  *) exit 1 ;;
esac
`, true);
  write(join(fakes, 'curl'), `#!/usr/bin/env bash
url=\${!#}; file='${live}'/\${url#https://helter.orqista.de/}
if [[ " $* " == *' %{http_code} '* ]]; then [[ -f $file ]] && echo 200 || echo 404; else cat "$file"; fi
`, true);
  const env = { ...process.env, PATH: `${fakes}:${process.env.PATH}`, AWS_PROFILE: '', XDG_RUNTIME_DIR: run };
  const files = (folder: string) => execFileSync('find', ['.', '-type', 'f', '-printf', '%P\n'], { cwd: folder, encoding: 'utf8' }).trim().split('\n').filter(Boolean).sort();
  return {
    dir, live, commit, env, files,
    lock: join(run, 'helter-deploy.lock'),
    deploy: (extra = {}) => spawnSync('bin/deploy', { cwd: dir, encoding: 'utf8', timeout: 30_000, env: { ...env, ...extra } }),
    phases: () => readdirSync(phases).sort().map((phase) => files(join(phases, phase))),
  };
}

test('a deploy publishes master: assets, then pages, and clears old files last', () => {
  const { dir, live, files, deploy, phases } = project('publish');
  write(join(live, 'index.html'), 'old page');
  write(join(live, 'css/old.css'), 'old');
  writeFileSync(join(dir, 'index.html'), 'not committed');
  const result = deploy();
  assert.equal(result.status, 0, result.stderr);
  const assets = site.filter((path) => !path.endsWith('.html'));
  assert.deepEqual(phases(), [[...assets, 'css/old.css', 'index.html'].sort(), [...site, 'css/old.css'].sort(), site]);
  assert.deepEqual(files(live), site);
  assert.equal(readFileSync(join(live, 'index.html'), 'utf8'), 'master index.html');
  assert.match(result.stdout, /12 files are live at https:\/\/helter\.orqista\.de\/\n$/);
});

test('an upload that breaks off deletes nothing, and the next deploy completes it', () => {
  const { live, files, deploy } = project('failed');
  write(join(live, 'index.html'), 'old page');
  write(join(live, 'css/old.css'), 'old');
  assert.equal(deploy({ FAIL_PHASE: '1' }).status, 1);
  assert.equal(readFileSync(join(live, '404.html'), 'utf8'), 'master 404.html');
  assert.equal(readFileSync(join(live, 'index.html'), 'utf8'), 'old page');
  assert.ok(files(live).includes('css/old.css'));
  assert.equal(deploy().status, 0);
  assert.deepEqual(files(live), site);
});

test('a deploy fails and deletes nothing when the web answers with something else', () => {
  const { live, files, deploy } = project('stale');
  write(join(live, 'css/old.css'), 'old');
  const result = deploy({ STALE: '1' });
  assert.equal(result.status, 1);
  assert.equal(result.stderr, 'differs: index.html\n');
  assert.ok(files(live).includes('css/old.css'));
});

test('a symbolic link stops the deploy before anything reaches AWS', () => {
  const { dir, live, files, commit, deploy } = project('link');
  write(join(base, 'private.txt'), 'private');
  symlinkSync(join(base, 'private.txt'), join(dir, 'images/example.txt'));
  commit({});
  const result = deploy();
  assert.equal(result.status, 1);
  assert.equal(result.stderr, 'cannot be published: 120000 images/example.txt\n');
  assert.deepEqual(files(live), []);
});

test('a name that needs encoding in an address stops the deploy before anything reaches AWS', () => {
  const { live, files, commit, deploy } = project('names');
  commit({ 'images/Übung.jpg': '', 'images/a b.jpg': '' });
  const result = deploy();
  assert.equal(result.status, 1);
  assert.equal(result.stderr, 'cannot be published: 100644 images/a b.jpg\ncannot be published: 100644 "images/\\303\\234bung.jpg"\n');
  assert.deepEqual(files(live), []);
});

test('a deploy script that differs from the one of master refuses to publish', () => {
  const { dir, live, files, deploy } = project('outdated');
  appendFileSync(join(dir, 'bin/deploy'), '\n# older\n');
  const result = deploy();
  assert.equal(result.status, 1);
  assert.equal(result.stderr, 'bin/deploy differs from master; update this checkout first\n');
  assert.deepEqual(files(live), []);
});

test('a deploy that master overtook says so and deletes nothing', () => {
  const { live, files, deploy } = project('overtaken');
  write(join(live, 'css/old.css'), 'old');
  const result = deploy({ DURING: 'git -c user.name=t -c user.email=t@example.org commit -q --allow-empty -m newer' });
  assert.equal(result.status, 1);
  assert.equal(result.stderr, 'master has moved on meanwhile; run bin/deploy again\n');
  assert.deepEqual(files(live), [...site, 'css/old.css'].sort());
});

test('a deploy that cannot ask for the newest master fails and deletes nothing', () => {
  const { live, files, phases, deploy } = project('offline');
  write(join(live, 'css/old.css'), 'old');
  const result = deploy({ DURING: 'git remote set-url origin /missing' });
  assert.equal(result.status, 128);
  assert.equal(phases().length, 2);
  assert.deepEqual(files(live), [...site, 'css/old.css'].sort());
});

test('a second deploy waits for the first and then publishes the newest master', async () => {
  const { dir, live, env, files, lock, commit } = project('overlap');
  const clone = `${dir}-clone`;
  execFileSync('git', ['clone', '-q', dir, clone], { stdio: 'pipe' });
  const limits = { timeout: 20_000, killSignal: 'SIGKILL' } as const;
  const first = spawn('flock', [lock, 'cat'], { ...limits, stdio: ['pipe', 'pipe', 'inherit'] });
  first.stdin.write('held');
  await Promise.race([once(first.stdout, 'data'), once(first, 'close')]);
  const second = spawn('bin/deploy', { ...limits, cwd: clone, env, stdio: ['ignore', 'pipe', 'inherit'] });
  const closed = once(second, 'close');
  try {
    const [waiting] = await Promise.race([once(second.stdout, 'data'), closed]);
    assert.equal(String(waiting), 'Another deploy is running, waiting up to 15 minutes for it\n');
    assert.deepEqual(files(live), []);
    commit({ 'index.html': 'newer page', 'css/newer.css': 'newer asset' });
    second.stdout.resume();
    first.stdin.end();
    assert.deepEqual(await closed, [0, null]);
    assert.deepEqual(files(live), [...site, 'css/newer.css'].sort());
    assert.equal(readFileSync(join(live, 'index.html'), 'utf8'), 'newer page');
  } finally {
    first.kill('SIGKILL');
    second.kill('SIGKILL');
  }
});

test('every file of the repository is either published or known to stay inside', () => {
  const tracked = execFileSync('git', ['ls-files'], { cwd: root, encoding: 'utf8' }).trim().split('\n');
  const known = new Set([...published, ...internal]);
  assert.deepEqual([...new Set(tracked.map((path) => path.split('/')[0]))].filter((name) => !known.has(name)), []);
});
