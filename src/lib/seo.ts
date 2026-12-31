import { SITE_URL } from './env';
export const seo = (title: string, description: string) => [
  { title: title === 'CSEC ASTU' ? 'CSEC ASTU | Computer Science and Engineering Club, Adama' : `${title} | CSEC ASTU` },
  { name: 'description', content: description }, { property: 'og:title', content: title }, { property: 'og:description', content: description }, { property: 'og:type', content: 'website' },
  { property: 'og:image', content: `${SITE_URL}/og.jpg` }, { name: 'twitter:card', content: 'summary_large_image' },
];
