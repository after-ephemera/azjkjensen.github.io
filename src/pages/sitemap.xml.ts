import { getPosts, taxonomies, terms } from '../lib/posts';
import { site } from '../site';

export async function GET() {
  const posts = await getPosts();
  const paths = [
    '/',
    '/posts/',
    '/about/',
    ...posts.map((post) => post.href),
    ...taxonomies.flatMap((taxonomy) => [`/${taxonomy}/`, ...terms(posts, taxonomy).map(([term]) => `/${taxonomy}/${term}/`)]),
  ];
  const urls = paths.map((path) => `<url><loc>${new URL(path, site.url).href}</loc></url>`).join('');
  return new Response(`<?xml version="1.0" encoding="utf-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`, {
    headers: { 'content-type': 'application/xml; charset=utf-8' },
  });
}
