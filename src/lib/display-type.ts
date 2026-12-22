import { readFileSync } from 'node:fs';
import * as fontkit from 'fontkit';

const font = fontkit.create(readFileSync('node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2')) as fontkit.Font;

/** Width of a line of display type, in ems. */
export const widthOf = (line: string) => font.layout(line.toUpperCase()).advanceWidth / font.unitsPerEm;

/** Outlines for display type, for images where web fonts cannot load. */
export function outline(line: string, x: number, baseline: number, size: number) {
  const scale = size / font.unitsPerEm;
  const run = font.layout(line.toUpperCase());
  let pen = x;
  return run.glyphs
    .map((glyph, i) => {
      const path = `<path transform="translate(${pen.toFixed(1)} ${baseline}) scale(${scale} ${-scale})" d="${glyph.path.toSVG()}"/>`;
      pen += run.positions[i]!.xAdvance * scale;
      return path;
    })
    .join('');
}

/** Group short items into lines of similar width, keeping their order. */
export function packLines(items: string[], separator: string) {
  const ideal = 7.5;
  const cost = (line: string[]) => Math.log(widthOf(line.join(separator)) / ideal) ** 2;
  const best: { cost: number; lines: string[][] }[] = [{ cost: 0, lines: [] }];
  for (let end = 1; end <= items.length; end++) {
    for (let start = Math.max(0, end - 5); start < end; start++) {
      const line = items.slice(start, end);
      const total = best[start]!.cost + cost(line);
      if (!best[end] || total < best[end]!.cost) best[end] = { cost: total, lines: [...best[start]!.lines, line] };
    }
  }
  return best[items.length]!.lines;
}
