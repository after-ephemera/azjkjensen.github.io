// Plain JavaScript because both the site build and scripts/cover.mjs import it.
import sharp from 'sharp';

export const COVER = { width: 800, height: 600 };

/**
 * Print a tone map as round dots on a 45 degree screen.
 * @param {(x: number, y: number) => number} tone 0 is solid ink, 1 is bare stock
 * @param {{ width: number, height: number, cell: number }} size
 * @returns {Promise<Buffer>} grayscale webp, black dots on white
 */
export async function print(tone, { width, height, cell }) {
  const dots = [];
  const reach = Math.ceil((width + height) / cell / 1.4) + 2;
  for (let u = -reach; u <= reach; u++) {
    for (let v = -reach; v <= reach; v++) {
      const x = (u - v) * Math.SQRT1_2 * cell + width / 2;
      const y = (u + v) * Math.SQRT1_2 * cell + height / 2;
      if (x < -cell || y < -cell || x > width + cell || y > height + cell) continue;
      const sampleX = Math.min(width - 1, Math.max(0, Math.floor(x)));
      const sampleY = Math.min(height - 1, Math.max(0, Math.floor(y)));
      const r = cell * 0.74 * Math.sqrt(1 - tone(sampleX, sampleY));
      if (r > 0.6) dots.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}"/>`);
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="#fff"/>${dots.join('')}</svg>`;
  return sharp(Buffer.from(svg)).toColourspace('b-w').webp({ lossless: true, effort: 6 }).toBuffer();
}

/** Seeded so a post keeps the same drawing on every build. */
function random(seed) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/** Overlapping shaded spheres, for a post that has no cover of its own. */
export function spheres(seed) {
  const next = random(seed);
  const { width, height } = COVER;
  const balls = Array.from({ length: 3 + Math.floor(next() * 3) }, () => {
    const r = 90 + next() * 120;
    return { r, x: r + next() * (width - 2 * r), y: r + next() * (height - 2 * r) };
  });
  return (x, y) =>
    balls.reduce((tone, b) => {
      if (Math.hypot(x - b.x, y - b.y) > b.r) return tone;
      const shade = Math.min(1, Math.hypot(x - b.x + 0.35 * b.r, y - b.y + 0.4 * b.r) / (1.5 * b.r));
      return tone * (1 - 0.92 * shade ** 1.3);
    }, 1);
}
