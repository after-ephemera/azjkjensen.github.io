import { getPosts } from '../lib/posts';
import { feed } from '../lib/rss';
import { site } from '../site';

export const GET = async () => feed(site.name, '/', await getPosts());
