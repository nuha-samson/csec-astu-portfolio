/** Every page a new page can belong to. */
export const parents = (c: { divisions: { id: string; name: string }[] }): [string, string][] => [['/', 'Home'], ['/journey', 'Our Journey'], ['/work', 'Our Work'], ['/community', 'Community'], ['/events', 'Events'], ['/partner', 'Partner with us'], ...c.divisions.map((d): [string, string] => [`/divisions/${d.id}`, d.name])];
