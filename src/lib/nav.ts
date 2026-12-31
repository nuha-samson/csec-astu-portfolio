import type { SiteContent } from './content';

export type NavItem = { label: string; href?: string; items: [label: string, href: string][] };
/** The menu. Pages made in the admin appear under the page they belong to. */
export function navigation(c: SiteContent): NavItem[] {
  const own = (parent: string) => c.pages.filter((p) => p.parent === parent).map((p): [string, string] => [p.title, `/${p.slug}`]);
  return [
    { label: 'Home', href: '/', items: own('/') },
    { label: 'Our Journey', href: '/journey', items: [["President's letter", '/journey#letter'], ['Our history', '/journey#history'], ['Behind the scenes', '/journey#behind'], ['Who runs the club', '/journey#team'], ...own('/journey')] },
    { label: 'Divisions', items: [...c.divisions, ...c.teams].map((d) => [d.name, `/divisions/${d.id}`]) },
    { label: 'Our Work', href: '/work', items: [['Achievements', '/work#achievements'], ['Projects', '/work#projects'], ...own('/work')] },
    { label: 'Community', href: '/community', items: [['Impact stories', '/community#stories'], ['Alumni', '/community#alumni'], ['Life at the club', '/community#life'], ['Gallery', '/community#gallery'], ...own('/community')] },
    { label: 'Events', href: '/events', items: [['Upcoming', '/events#upcoming'], ['Past events', '/events#past'], ...own('/events')] },
  ];
}
/** Every page a new page can belong to. */
export const parents = (c: { divisions: { id: string; name: string }[] }): [string, string][] => [['/', 'Home'], ['/journey', 'Our Journey'], ['/work', 'Our Work'], ['/community', 'Community'], ['/events', 'Events'], ['/partner', 'Partner with us'], ...c.divisions.map((d): [string, string] => [`/divisions/${d.id}`, d.name])];
