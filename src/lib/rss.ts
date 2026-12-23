import { site } from '../site';
import { summary, type Post } from './posts';

interface Item {
  title: string;
  href: string;
  date: Date;
  description?: string;
}

export const postItem = (post: Post): Item => ({ title: post.title, href: post.href, date: post.date, description: summary(post, 70) });

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** `path` is the page the feed belongs to. The feed itself is at `${path}index.xml`. */
export function feed(title: string, path: string, items: Item[]) {
  const url = (p: string) => new URL(p, site.url).href;
  const entries = items.map(
    ({ title, href, date, description }) =>
      `<item><title>${escape(title)}</title><link>${url(href)}</link><pubDate>${date.toUTCString()}</pubDate><guid>${url(href)}</guid>${description ? `<description>${escape(description)}</description>` : ''}</item>`,
  );
  const built = items[0] ? `<lastBuildDate>${items[0].date.toUTCString()}</lastBuildDate>` : '';
  const xml = `<?xml version="1.0" encoding="utf-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${escape(title)}</title><link>${url(path)}</link><description>${escape(site.description)}</description><language>en-us</language>${built}<atom:link href="${url(`${path}index.xml`)}" rel="self" type="application/rss+xml"/>${entries.join('')}</channel></rss>`;
  return new Response(xml, { headers: { 'content-type': 'application/rss+xml; charset=utf-8' } });
}
