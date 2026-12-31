import { index, layout, route, type RouteConfig } from '@react-router/dev/routes';

/** Folders are named like Next.js. This file says which address opens which folder. */
export default [
  layout('layout.tsx', [
    index('page.tsx'),
    route('journey', 'journey/page.tsx'),
    route('divisions', 'divisions/page.tsx'),
    route('divisions/:id', 'divisions/[id]/page.tsx'),
    route('work', 'work/page.tsx'),
    route('community', 'community/page.tsx'),
    route('events', 'events/page.tsx'),
    route('partner', 'partner/page.tsx'),
    route('*', '[...slug]/page.tsx'),
  ]),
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
] satisfies RouteConfig;
