import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { COVER, print, spheres } from './halftone.js';

/** The post's own cover, or a drawing seeded by its id when it has none. */
export async function coverFile(id: string): Promise<Buffer> {
  const path = `src/assets/covers/${id}.webp`;
  return existsSync(path) ? readFile(path) : print(spheres(id), { ...COVER, cell: 10 });
}
