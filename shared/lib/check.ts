import { Content } from '../types/content';
import { parents } from './parents';

export type Problem = { list: string; id?: string; text: string };
const NAMES: Record<string, string> = { events: 'Events', achievements: 'Achievements', projects: 'Projects', stories: 'Impact stories', alumni: 'Alumni', leaders: 'Leaders', divisions: 'Divisions', divisionWork: 'Division work', timeline: 'Our history', moments: 'Behind the scenes', albums: 'Albums', life: 'Life at the club', stats: 'Numbers', pages: 'Your own pages', letter: "President's letter", settings: 'Contact and links', hero: 'Top of the home page', etcpc: 'ETCPC section' };
const FIELDS: Record<string, string> = { title: 'Title', name: 'Name', role: 'Role', result: 'Result', start: 'Date', year: 'Year', label: 'What it counts', value: 'Number', href: 'Link', slug: 'Page address', parent: 'Which page does it belong to?', email: 'Email', telegram: 'Telegram', linkedin: 'LinkedIn', github: 'GitHub', mapUrl: 'Map link', calendarUrl: 'Calendar link' };

/** Everything that must be fixed before the content can go on the website, in plain words. */
export function problems(c: Content): Problem[] {
  const out: Problem[] = [], r = Content.safeParse(c);
  if (!r.success) for (const i of r.error.issues) {
    const [list, at, ...rest] = i.path, value = (c as unknown as Record<string, unknown>)[String(list)], item = Array.isArray(value) ? value[Number(at)] as { id?: string; title?: string; name?: string } : undefined;
    const field = [...(item ? rest : [at, ...rest])].reverse().find((k) => typeof k === 'string' && FIELDS[k]) as string | undefined;
    out.push({ list: String(list), id: item?.id, text: `${NAMES[String(list)] ?? String(list)}${item ? `, "${item.title || item.name || 'no name yet'}"` : ''}: ${field ? `"${FIELDS[field]}" ${/https|address|Choose/.test(i.message) ? `needs a change. ${i.message}.` : 'is missing or not right.'}` : i.message}` });
  }
  for (const [list, items] of Object.entries(c)) if (Array.isArray(items)) { const seen = new Set<string>(); for (const x of items as { id: string }[]) { if (seen.has(x.id)) out.push({ list, id: x.id, text: `${NAMES[list] ?? list}: two items share the same id.` }); seen.add(x.id); } }
  const known = new Set(parents(c).map(([h]) => h)), slugs = new Set<string>();
  for (const p of c.pages) {
    if (p.parent && !known.has(p.parent)) out.push({ list: 'pages', id: p.id, text: `Your own pages, "${p.title}": the page it belongs to no longer exists. Choose another one.` });
    if (slugs.has(p.slug)) out.push({ list: 'pages', id: p.id, text: `Your own pages, "${p.title}": another page already uses this address.` });
    slugs.add(p.slug);
  }
  return out;
}
