import type { APIContext } from 'astro';
import { coverFile } from '../../lib/covers';
import { getPosts } from '../../lib/posts';

export const getStaticPaths = async () => (await getPosts()).map(({ id }) => ({ params: { id } }));

export const GET = async ({ params }: APIContext) =>
  new Response(new Uint8Array(await coverFile(params['id']!)), { headers: { 'content-type': 'image/webp' } });
