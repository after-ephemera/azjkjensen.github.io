import { unified } from '@astrojs/markdown-remark';
import { defineConfig } from 'astro/config';
import { addCopyButtons, inlineGists, stripKramdownAttributes, tidyHeadings, tidyLinks } from './src/lib/markdown';
import { movedPages, site } from './src/site';

export default defineConfig({
  site: site.url,
  trailingSlash: 'always',
  redirects: movedPages,
  devToolbar: { enabled: false },
  markdown: {
    shikiConfig: { theme: 'css-variables' },
    processor: unified({
      remarkPlugins: [inlineGists, stripKramdownAttributes],
      rehypePlugins: [tidyHeadings, tidyLinks, addCopyButtons],
      // Hugo turned "--" into an en dash. Keep reading the same source the same way.
      smartypants: { dashes: 'oldschool' },
    }),
  },
});
