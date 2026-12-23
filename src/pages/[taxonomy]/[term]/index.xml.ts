import type { APIContext } from 'astro';
import { getPosts, taxonomies, terms, type Post } from '../../../lib/posts';
import { feed, postItem } from '../../../lib/rss';
import { site } from '../../../site';

export async function getStaticPaths() {
  const all = await getPosts();
  return taxonomies.flatMap((taxonomy) => terms(all, taxonomy).map(([term, posts]) => ({ params: { taxonomy, term }, props: { posts } })));
}

export const GET = ({ params, props }: APIContext<{ posts: Post[] }>) =>
  feed(`${params['term']} on ${site.name}`, `/${params['taxonomy']}/${params['term']}/`, props.posts.map(postItem));
