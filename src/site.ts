export const site = {
  url: 'https://jkjensen.me',
  name: 'jk jensen',
  description:
    'Jk Jensen builds infrastructure systems at the intersection of emerging technology, security, and reliability. Long-form notes on trusted execution environments, privacy infrastructure, AI-era engineering, and the future of computing.',
  disqus: 'jkjensen',
  /** The project key is public. Visits are not counted while it is empty. EU projects use https://eu.i.posthog.com. */
  posthog: { key: 'phc_r5d2PDCdoQVXALdUHu6KeWcJjpkCVyR8urFtHTgeVYrv', host: 'https://us.i.posthog.com' },
};

export const author = {
  name: 'Jk Jensen',
  jobTitle: 'Software Engineer',
  bio: 'Jk Jensen builds infrastructure systems with a focus on scalability, reliability, security, and engineering velocity. Previously at Mysten Labs (zklogin, incident response on Sui) and Meta (privacy infrastructure, AR/VR).',
  sameAs: ['https://github.com/after-ephemera'],
};

export const socials = [
  { name: 'github', href: 'https://github.com/after-ephemera' },
  { name: 'twitter', href: 'https://x.com/after_ephemera' },
  { name: 'telegram', href: 'https://t.me/after_ephemera' },
];

/** Posts in these categories show under "life". Everything else is "work". */
export const lifeCategories = ['goals', 'reflection'];

/** Old addresses that posts or visitors may still use. */
export const movedPages: Record<string, string> = {
  '/about/about': '/about/',
  '/android-security-pt-1': '/posts/2019-01-14-android-security-pt-1/',
  '/android-security-pt-2': '/posts/2019-01-23-android-security-pt-2/',
  '/android-security-pt-3': '/posts/2019-02-05-android-security-pt-3/',
  '/android-security-pt-4': '/posts/2019-02-21-android-security-pt-4/',
  '/android-security-pt-5': '/posts/2019-03-05-android-security-pt-5/',
};
