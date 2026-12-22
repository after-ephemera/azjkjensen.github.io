/** A theme is two ink colors per mode. Every other color on the site is derived here. */
type Hex = `#${string}`;
interface Pair {
  paper: Hex;
  ink: Hex;
}
export type Mode = 'light' | 'dark';
interface Theme {
  id: string;
  name: string;
  light: Pair;
  dark: Pair;
}

export const themes = [
  { id: 'pink', name: 'Pink', light: { paper: '#ff9dbd', ink: '#1c0611' }, dark: { paper: '#1c0611', ink: '#ff9dbd' } },
  { id: 'orange', name: 'Orange', light: { paper: '#ff7a50', ink: '#1f0803' }, dark: { paper: '#1f0803', ink: '#ff855f' } },
  { id: 'yellow', name: 'Yellow', light: { paper: '#ffd33d', ink: '#1c1502' }, dark: { paper: '#1c1502', ink: '#ffd33d' } },
  { id: 'lime', name: 'Lime', light: { paper: '#c2ee45', ink: '#121a03' }, dark: { paper: '#121a03', ink: '#c2ee45' } },
  { id: 'mint', name: 'Mint', light: { paper: '#83e6be', ink: '#04190f' }, dark: { paper: '#04190f', ink: '#83e6be' } },
  { id: 'sky', name: 'Sky', light: { paper: '#92d0ff', ink: '#051421' }, dark: { paper: '#051421', ink: '#92d0ff' } },
  { id: 'cobalt', name: 'Cobalt', light: { paper: '#2f49f0', ink: '#f3f1ff' }, dark: { paper: '#0a0e33', ink: '#a3b2ff' } },
  { id: 'lilac', name: 'Lilac', light: { paper: '#caabff', ink: '#14071f' }, dark: { paper: '#14071f', ink: '#caabff' } },
  { id: 'xerox', name: 'Xerox', light: { paper: '#e7e8e6', ink: '#131313' }, dark: { paper: '#131313', ink: '#e7e8e6' } },
  { id: 'riso', name: 'Riso', light: { paper: '#ffb8cf', ink: '#1f2fc0' }, dark: { paper: '#141b66', ink: '#ffb8cf' } },
] as const satisfies readonly Theme[];

export const defaultTheme = themes[0];

const channels = (hex: Hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

function mix(a: Hex, b: Hex, shareOfA: number): Hex {
  const other = channels(b);
  const mixed = channels(a).map((v, i) => Math.round(v * shareOfA + other[i]! * (1 - shareOfA)));
  return `#${mixed.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

function luminance(hex: Hex) {
  const [r, g, b] = channels(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

export function contrast(a: Hex, b: Hex) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

export interface Tokens {
  /** Loud background. */
  paper: Hex;
  /** Type, rules and buttons on paper. */
  ink: Hex;
  /** Quiet background for long reading. */
  page: Hex;
  /** Type on page. */
  text: Hex;
  /** Dots in a halftone print. */
  dot: Hex;
  /** Stock behind the dots. */
  stock: Hex;
  /** The lighter of paper and ink, for type printed over dark dots. */
  bright: Hex;
}

export function tokens(theme: Theme, mode: Mode): Tokens {
  const { paper, ink } = theme[mode];
  const [dot, bright] = [paper, ink].sort((a, b) => luminance(a) - luminance(b)) as [Hex, Hex];
  const light = mode === 'light';
  const out: Tokens = {
    paper,
    ink,
    page: light ? mix(paper, '#ffffff', 0.09) : mix(paper, '#000000', 0.68),
    text: light ? (luminance(ink) < 0.2 ? ink : '#10132e') : mix(ink, '#ffffff', 0.22),
    dot,
    stock: light ? mix(bright, '#ffffff', 0.16) : bright,
    bright,
  };
  if (contrast(paper, ink) < 5.5) throw new Error(`${theme.id} ${mode}: paper and ink need 5.5:1`);
  if (contrast(out.page, out.text) < 7) throw new Error(`${theme.id} ${mode}: page and text need 7:1`);
  return out;
}

/** Custom properties for the page (`data-theme`) and for swatches that preview another theme (`data-swatch`). */
export const themeCss = themes
  .flatMap((theme) =>
    (['light', 'dark'] as const).map((mode) => {
      const vars = Object.entries(tokens(theme, mode)).map(([name, value]) => `--${name}:${value}`);
      const root = `:root[data-mode=${mode}]`;
      return `${root}[data-theme=${theme.id}],${root} [data-swatch=${theme.id}]{${vars.join(';')}}`;
    }),
  )
  .join('');
