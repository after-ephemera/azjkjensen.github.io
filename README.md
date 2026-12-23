# jkjensen.me

A personal site built with [Astro](https://astro.build). Pushing to `master` publishes it to GitHub Pages.

```sh
npm install
npm run dev      # local site, drafts included
npm run build    # writes dist/
npm run check    # types
```

Astro keeps rendered posts between runs. After changing `src/lib/markdown.ts`, add `-- --force` once, as in `npm run dev -- --force`.

- `content/posts/` holds the posts. The filename is the address, so `2024-01-10-2024-themes.md` is `/posts/2024-01-10-2024-themes/`.
- `content/drafts/` holds drafts that stay on your machine. Git ignores it, because this repo is public, so back it up yourself. Move a file to `content/posts/` to publish it.
- `content/about/_index.md` is the about page. New sections show up on their own.
- `content/gists/` holds code from gists that posts embed.
- [DESIGN.md](DESIGN.md) is the design system, including how to add a theme, a page or a cover.

## Writing a post

```md
---
title: my post
date: 2026-01-01T09:00:00-07:00
description: One sentence for search results and the home page.
categories: [engineering]
tags: [security]
draft: true
---
```

Take out `draft` to publish. Anyone can read a draft in `content/posts/` on GitHub, so keep private ones in `content/drafts/`. When you change a post later, add `updated: 2026-02-01` to show it and tell search engines. Posts in the `goals` or `reflection` categories show under "life", and the rest show under "work".

## Counting visits

Visits are counted by [PostHog](https://posthog.com) without cookies or session recording. Put the project key in `posthog` in `src/site.ts`, and turn on "Enable cookieless tracking" under Project > Web analytics in PostHog's settings, or PostHog drops the visits. Only visits to jkjensen.me are counted, so local runs and previews are not.
