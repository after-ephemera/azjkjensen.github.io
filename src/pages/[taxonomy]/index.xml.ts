import type { APIContext } from 'astro';
import { getPosts, taxonomies } from '../../lib/posts';
import { feed } from '../../lib/rss';
import { site } from '../../site';

export const getStaticPaths = () => taxonomies.map((taxonomy) => ({ params: { taxonomy } }));

export const GET = async ({ params }: APIContext) =>
  feed(`${params['taxonomy']} on ${site.name}`, `/${params['taxonomy']}/`, (await getPosts()).filter((p) => p.tags.length || p.categories.length));
