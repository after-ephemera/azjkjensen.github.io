import { getPosts } from '../../lib/posts';
import { feed, postItem } from '../../lib/rss';
import { site } from '../../site';

export const GET = async () => feed(`Posts on ${site.name}`, '/posts/', (await getPosts()).map(postItem));
