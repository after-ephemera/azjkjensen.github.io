import type { APIContext } from 'astro';
import sharp from 'sharp';
import { defaultTheme, tokens } from '../../design/themes';
import { coverFile } from '../../lib/covers';
import { outline, widthOf } from '../../lib/display-type';
import { getPosts } from '../../lib/posts';

const WIDTH = 1200;
const HEIGHT = 630;
const ART = 600;
const MARGIN = 48;
const color = tokens(defaultTheme, 'light');

export async function getStaticPaths() {
  const posts = (await getPosts()).map(({ id, title }) => ({ params: { id }, props: { title } }));
  return [{ params: { id: 'site' }, props: { title: 'not kidding' } }, ...posts];
}

const flat = (width: number, height: number, background: string) => sharp({ create: { width, height, channels: 4, background } });

async function portrait() {
  const layer = async (file: string, fill: string) =>
    flat(ART, HEIGHT, fill)
      .composite([{ input: await sharp(`src/assets/portrait/${file}.webp`).resize(ART, HEIGHT, { fit: 'cover', position: 'top' }).toBuffer(), blend: 'dest-in' }])
      .png()
      .toBuffer();
  return flat(ART, HEIGHT, color.paper)
    .composite([{ input: await layer('bust-plate', color.stock) }, { input: await layer('bust-dots', color.dot) }])
    .png()
    .toBuffer();
}

const cover = async (id: string) =>
  sharp(await sharp(await coverFile(id)).resize(ART, HEIGHT, { fit: 'cover' }).toColourspace('srgb').png().toBuffer())
    .composite([
      { input: await flat(ART, HEIGHT, color.stock).png().toBuffer(), blend: 'multiply' },
      { input: await flat(ART, HEIGHT, color.dot).png().toBuffer(), blend: 'lighten' },
    ])
    .png()
    .toBuffer();

function wrap(title: string, size: number) {
  const lines: string[] = [];
  for (const word of title.split(' ')) {
    const longer = `${lines.at(-1) ?? ''} ${word}`.trim();
    if (lines.length && widthOf(longer) * size <= WIDTH - ART - 2 * MARGIN) lines[lines.length - 1] = longer;
    else lines.push(word);
  }
  return lines;
}

/** The largest size at which the title fits its half of the card. */
function setTitle(title: string) {
  for (let size = 190; ; size -= 4) {
    const lines = wrap(title, size);
    const fits = lines.every((line) => widthOf(line) * size <= WIDTH - ART - 2 * MARGIN);
    if (fits && lines.length * size * 1.08 <= HEIGHT - 2 * MARGIN) {
      return lines.map((line, i) => outline(line, MARGIN, MARGIN + size * (0.9 + 1.08 * i), size)).join('');
    }
  }
}

export async function GET({ params, props }: APIContext<{ title: string }>) {
  const id = params['id']!;
  const type = `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}"><g fill="${color.ink}">${setTitle(props.title)}</g></svg>`;
  const png = await flat(WIDTH, HEIGHT, color.paper)
    .composite([{ input: id === 'site' ? await portrait() : await cover(id), left: WIDTH - ART, top: 0 }, { input: Buffer.from(type) }])
    .png({ palette: true, colours: 32 })
    .toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'content-type': 'image/png' } });
}
