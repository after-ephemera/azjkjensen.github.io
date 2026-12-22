// Turn a photo into a halftone cover. Usage and options are in DESIGN.md.
import { writeFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import sharp from 'sharp';
import { COVER, print } from '../src/lib/halftone.js';

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    crop: { type: 'string' },
    contrast: { type: 'string', default: '1.25' },
    gamma: { type: 'string', default: '0.6' },
    cell: { type: 'string', default: '7' },
    invert: { type: 'boolean', default: false },
  },
});
const [photo, id] = positionals;
if (!photo || !id) {
  console.error('npm run cover -- <photo> <post id> [--crop x,y,width,height] [--contrast 1.25] [--gamma 0.6] [--cell 7] [--invert]');
  process.exit(1);
}

let image = sharp(photo).rotate().flatten({ background: '#fff' });
if (values.crop) {
  const [left, top, width, height] = values.crop.split(',').map(Number);
  image = image.extract({ left, top, width, height });
}
const { data } = await image
  .resize(COVER.width, COVER.height, { fit: 'cover' })
  .grayscale()
  .normalise({ lower: 2, upper: 98 })
  .raw()
  .toBuffer({ resolveWithObject: true });

const contrast = Number(values.contrast);
const gamma = Number(values.gamma);
const tone = (x, y) => {
  const v = data[y * COVER.width + x] / 255;
  const t = Math.min(1, Math.max(0, ((values.invert ? 1 - v : v) - 0.5) * contrast + 0.5));
  return t ** gamma;
};

const out = new URL(`../src/assets/covers/${id}.webp`, import.meta.url);
await writeFile(out, await print(tone, { ...COVER, cell: Number(values.cell) }));
console.log(`wrote src/assets/covers/${id}.webp`);
