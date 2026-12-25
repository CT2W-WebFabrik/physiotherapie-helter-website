import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { renderPages, root } from './render.ts';

for (const [name, html] of await renderPages()) await writeFile(join(root, name), html);
