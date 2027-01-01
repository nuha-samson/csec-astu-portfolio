import { index, layout, route, type RouteConfig } from '@react-router/dev/routes';

/**
 * The admin and its login only exist while working on a laptop (`npm run dev`).
 * The online website is built without them, so /admin and /login show "This page doesn't exist".
 * Put them back in the online website only when sign-in is connected.
 */
const adminRoutes = [
  route('login', 'login/page.tsx'),
  route('admin', 'admin/layout.tsx', [
    index('admin/page.tsx'),
    route('messages', 'admin/messages/page.tsx'),
    route('events', 'admin/events/page.tsx'),
    route('work', 'admin/work/page.tsx'),
    route('people', 'admin/people/page.tsx'),
    route('divisions', 'admin/divisions/page.tsx'),
    route('pages', 'admin/pages/page.tsx'),
    route('edit/:list/:id', 'admin/edit/[list]/[id]/page.tsx'),
  ]),
];

/** Folders are named like Next.js. This file says which address opens which folder. */
export default [
  layout('layout.tsx', [
    index('page.tsx'),
    route('journey', 'journey/page.tsx'),
    route('divisions', 'divisions/page.tsx'),
    route('divisions/:id', 'divisions/[id]/page.tsx'),
    route('work', 'work/page.tsx'),
    route('community', 'community/page.tsx'),
    route('community/life', 'community/life/page.tsx'),
    route('community/stories', 'community/stories/page.tsx'),
    route('community/alumni', 'community/alumni/page.tsx'),
    route('community/gallery', 'community/gallery/page.tsx'),
    route('events', 'events/page.tsx'),
    route('partner', 'partner/page.tsx'),
    route('*', '[...slug]/page.tsx'),
  ]),
  ...(process.env.NODE_ENV === 'development' ? adminRoutes : []),
] satisfies RouteConfig;
