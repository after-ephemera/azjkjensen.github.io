# Halftone

The design system for jkjensen.me. It looks like a two-ink print. One loud paper color, one ink, one very heavy typeface, and pictures made only of dots.

Run `npm run dev` and open `/design/` to see every part live. That page is not linked or indexed.

## The rules

1. **Two inks.** A page uses one theme, and a theme is two colors per mode. Every other color is worked out from those two. Never write a hex value outside `src/design/themes.ts`.
2. **Everything is type or dots.** No shadows, gradients or rounded corners. The one icon is on the copy button for code, from Phosphor bold, and it keeps a hidden label for screen readers. Circles are for halftone dots, theme swatches and small list bullets.
3. **Loud, then quiet.** Titles, lists and covers sit on `paper`. Long reading sits on `page`.
4. **Pictures get printed.** No photo appears in full color as a cover or portrait. Screenshots and diagrams inside a post stay as they are, because people need to read them.
5. **Motion answers the reader.** Something moves when the reader points, presses or picks a color. Nothing moves on scroll or on a loop.

## Where things live

| Part | File |
| --- | --- |
| Themes and color tokens | `src/design/themes.ts` |
| Sizes, spacing, shared type classes | `src/design/base.css` |
| Markdown output | `src/design/prose.css` |
| Theme and mode switching | `src/design/theme-switch.ts` |
| Copy buttons on code blocks | `src/design/copy-code.ts` |
| Live portrait | `src/design/halftone-print.ts` |
| Dot printing for covers | `src/lib/halftone.js` |
| Components | `src/components/` |
| Site name, links, post groups | `src/site.ts` |

## Color

| Token | Job |
| --- | --- |
| `--paper` | Loud background |
| `--ink` | Type, rules and buttons on paper |
| `--page` | Quiet background for reading |
| `--text` | Type on page |
| `--stock` | The surface behind halftone dots |
| `--dot` | The dots. Always the darker ink, so faces never print as negatives |
| `--bright` | The lighter ink, for type printed over dark dots |

The build stops if `paper` and `ink` fall under 5.5:1, or `page` and `text` fall under 7:1.

**To add a theme,** add one line to `themes` in `src/design/themes.ts` with a light pair and a dark pair. The pickers, the saved choice and `/design/` pick it up. The phone picker in `ThemePicker.astro` has ten columns, so change that number too.

The first visit is Pink, in the reader's system mode. Their choice of color and mode is saved in the browser.

## Type

- **Anton** for display, through the `.display` class. Always uppercase from CSS, never typed in capitals. It has one weight, so never make it bold.
- **Instrument Sans** for everything else.
- System monospace for code only.

| Class or variable | Use |
| --- | --- |
| `.display.title` | Section titles |
| `--size-headline` | Items in a headline list |
| `.lead` | One or two sentences under a title |
| `.meta` | Dates and reading times |
| `.prose` | Anything that came from markdown |

Do not put small labels above headings. The heading is enough.

## Layout

- Sizes use `cqw`, measured against `.site`. Use `@container (max-width: 760px)` for the phone layout.
- `.wrap` centers content at 1600px with the shared gutter. Reading text stops at `--measure`.
- A page is a stack of `Panel`s. Change tone from one panel to the next.
- Rules are `--rule` between items and `--rule-heavy` between parts of a page.

## Components

| Component | What it does |
| --- | --- |
| `Panel` | A full-width band. `tone` is `paper`, `page` or `ink`, and it sets the button colors inside |
| `Button` | Solid or `outline`. A link when it has an `href` |
| `Hero` | The portrait, a short title and the color strip. Home and 404. Never taller than the screen, so the title always shows |
| `PageTitle` | Title for list pages. Sizes itself so the longest word fits a phone. The slot sits beside it |
| `Halftone` | The live portrait. `print` is `bust` or `face`, and fewer `dots` is rougher |
| `Cover` | A post cover, recolored in CSS |
| `PostCard`, `PostGrid` | Cards for posts. The grid keeps every row full |
| `FitLines` | Short items set so each line fills the width |
| `HeadlineList` | Short names or links in display type |
| `RuledList` | Sentences, each under a rule |
| `DraftLabel` | Marks drafts in dev, on cards and as a `bar` on the post. Drafts are never built |
| `ThemePicker` | The color swatches, as a `row` or a `strip` |

## Covers

A post finds its cover by name at `src/assets/covers/<post id>.webp`. The post id is the markdown filename without `.md`. A post with no cover gets a drawing of spheres made from its id, so covers are optional.

To print one from a photo:

```sh
npm run cover -- ~/photo.jpg 2026-01-01-my-post --crop 0,200,1200,900
```

| Option | Effect |
| --- | --- |
| `--crop x,y,width,height` | Use part of the photo. 4:3 fits exactly |
| `--contrast` | Default 1.25. Raise it for flat photos |
| `--gamma` | Default 0.6. Lower is lighter |
| `--cell` | Dot size, default 7. Raise it for simple shapes |
| `--invert` | For light drawings on a dark background |

Crop tight. One clear subject reads, and small text does not. Cover files are black dots on white, and CSS blending gives them the theme colors, so one file works in all ten themes.

## Motion

- `--fast` for presses and swatches, `--slow` for covers, both with `--ease`.
- Animate `transform` only.
- Under reduced motion the portrait stays still and transitions are off.

## Access

- Text meets 4.5:1 in every theme and mode.
- Controls people tap are at least 44px tall. Links inside text are exempt.
- Without JavaScript the site still reads in Pink and light. Mark a control that needs JavaScript with `.needs-js` to hide it.
- Each page has one `h1`, and headings never skip a level. Markdown headings are shifted to fit at build time.

## Adding a page

1. Add a file in `src/pages/`.
2. Wrap it in `Base` with a `title` and `description`.
3. Start with `PageTitle` or `Hero`, then stack `Panel`s.
4. Add it to `links` in `Nav.astro` if it belongs in the menu, and to `src/pages/sitemap.xml.ts`.
