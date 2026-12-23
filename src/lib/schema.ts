import { author, site } from '../site';
import { summary, type Post } from './posts';

const url = (path: string) => new URL(path, site.url).href;
const websiteId = `${url('/')}#website`;
const personId = `${url('/')}#person`;

export const siteSchema = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': websiteId,
    url: url('/'),
    name: site.name,
    description: site.description,
    inLanguage: 'en-us',
    publisher: { '@id': personId },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': personId,
    name: author.name,
    url: url('/'),
    mainEntityOfPage: url('/about/'),
    jobTitle: author.jobTitle,
    description: author.bio,
    sameAs: author.sameAs,
  },
];

export const breadcrumbs = (...trail: [name: string, path: string][]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [['Home', '/'] as const, ...trail].map(([name, path], i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name,
    item: url(path),
  })),
});

export const postSchema = (post: Post) => ({
  '@context': 'https://schema.org',
  '@type': 'BlogPosting',
  mainEntityOfPage: { '@type': 'WebPage', '@id': url(post.href) },
  headline: post.title,
  description: summary(post),
  url: url(post.href),
  image: [url(`/og/${post.id}.png`)],
  datePublished: post.date.toISOString(),
  dateModified: (post.updated ?? post.date).toISOString(),
  inLanguage: 'en-us',
  articleSection: 'posts',
  keywords: post.tags,
  author: { '@id': personId },
  publisher: { '@id': personId },
  isPartOf: { '@id': websiteId },
});
