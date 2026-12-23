import { getPosts } from '../lib/posts';
import { feed, postItem } from '../lib/rss';
import { site } from '../site';

export const GET = async () => feed(site.name, '/', (await getPosts()).map(postItem));
