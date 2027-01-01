import type { Config } from '@react-router/dev/config';
import content from './src/data/content.json';

/** Every public page is written to a ready-made file at build time, so it opens with no server running. */
export default {
  appDirectory: 'src/app',
  ssr: false,
  prerender: [
    '/', '/journey', '/work', '/community', '/community/stories', '/community/alumni', '/community/gallery', '/community/life', '/events', '/partner',
    ...content.divisions.map((d) => `/divisions/${d.id}`),
    ...(content.pages as { slug: string; hidden?: boolean }[]).filter((p) => !p.hidden).map((p) => `/${p.slug}`),
  ],
} satisfies Config;
