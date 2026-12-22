import { site } from '../site';
import { summary, type Post } from './posts';

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** `path` is the page the feed belongs to. The feed itself is at `${path}index.xml`. */
export function feed(title: string, path: string, posts: Post[]) {
  const url = (p: string) => new URL(p, site.url).href;
  const items = posts.map(
    (post) =>
      `<item><title>${escape(post.title)}</title><link>${url(post.href)}</link><pubDate>${post.date.toUTCString()}</pubDate><guid>${url(post.href)}</guid><description>${escape(summary(post, 70))}</description></item>`,
  );
  const built = posts[0] ? `<lastBuildDate>${posts[0].date.toUTCString()}</lastBuildDate>` : '';
  const xml = `<?xml version="1.0" encoding="utf-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${escape(title)}</title><link>${url(path)}</link><description>${escape(site.description)}</description><language>en-us</language>${built}<atom:link href="${url(`${path}index.xml`)}" rel="self" type="application/rss+xml"/>${items.join('')}</channel></rss>`;
  return new Response(xml, { headers: { 'content-type': 'application/rss+xml; charset=utf-8' } });
}
