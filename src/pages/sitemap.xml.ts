import { getPosts, taxonomies, terms, type Post } from '../lib/posts';
import { site } from '../site';

export async function GET() {
  const posts = await getPosts();
  const newest = (list: Post[]) => new Date(Math.max(...list.map(({ date, updated }) => (updated ?? date).getTime())));
  const pages: [path: string, changed?: Date][] = [
    ['/', newest(posts)],
    ['/posts/', newest(posts)],
    ['/about/'],
    ...posts.map((post): [string, Date] => [post.href, newest([post])]),
    ...taxonomies.flatMap((taxonomy): [string, Date][] => [
      [`/${taxonomy}/`, newest(posts)],
      ...terms(posts, taxonomy).map(([term, list]): [string, Date] => [`/${taxonomy}/${term}/`, newest(list)]),
    ]),
  ];
  const urls = pages
    .map(([path, changed]) => `<url><loc>${new URL(path, site.url).href}</loc>${changed ? `<lastmod>${changed.toISOString()}</lastmod>` : ''}</url>`)
    .join('');
  return new Response(`<?xml version="1.0" encoding="utf-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`, {
    headers: { 'content-type': 'application/xml; charset=utf-8' },
  });
}
