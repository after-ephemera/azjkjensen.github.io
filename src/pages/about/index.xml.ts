import { feed } from '../../lib/rss';
import { site } from '../../site';

// Hugo made a feed for every section. This one has always been empty, and stays so its address keeps working.
export const GET = () => feed(`about me on ${site.name}`, '/about/', []);
