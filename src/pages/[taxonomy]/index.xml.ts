import type { APIContext } from 'astro';
import { getPosts, taxonomies, terms, type Taxonomy } from '../../lib/posts';
import { feed } from '../../lib/rss';
import { site } from '../../site';

export const getStaticPaths = () => taxonomies.map((taxonomy) => ({ params: { taxonomy } }));

/** Lists the tags or categories themselves, dated by their newest post. */
export async function GET({ params }: APIContext) {
  const taxonomy = params['taxonomy'] as Taxonomy;
  const items = terms(await getPosts(), taxonomy)
    .map(([term, posts]) => ({ title: term, href: `/${taxonomy}/${term}/`, date: posts[0]!.date }))
    .sort((a, b) => b.date.getTime() - a.date.getTime());
  return feed(`${taxonomy} on ${site.name}`, `/${taxonomy}/`, items);
}
