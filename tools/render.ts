import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'astro';

export const root = fileURLToPath(new URL('..', import.meta.url));

export async function renderPages(): Promise<Map<string, string>> {
  const out = await mkdtemp(join(root, '.render-'));
  try {
    await build({ root, outDir: out, logLevel: 'error' });
    const pages = (await readdir(out)).filter((name) => name.endsWith('.html')).sort();
    return new Map(await Promise.all(pages.map(async (name) => [name, await readFile(join(out, name), 'utf8')] as const)));
  } finally {
    await rm(out, { recursive: true, force: true });
  }
}
