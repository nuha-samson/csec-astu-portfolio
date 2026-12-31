import { longDate } from './dates';
import type { Content } from '@shared/types/content';

export type Item = { id: string; hidden?: boolean; sample?: boolean; [k: string]: unknown };
export type Field = { k: string; label: string; type: 'text' | 'area' | 'long' | 'date' | 'number' | 'link' | 'check' | 'photo' | 'photos' | 'lines' | 'division' | 'parent' | 'blocks' | 'slug'; need?: boolean; hint?: string; more?: boolean };
export type ListInfo = { name: string; one: string; title: string; sub: (x: any) => string; fields: Field[]; page: (x: any) => string; fresh?: () => Record<string, unknown>; fixed?: boolean; byDate?: boolean };

const day = (plus: number) => new Date(Date.now() + plus * 864e5).toISOString().slice(0, 10);
const title: Field = { k: 'title', label: 'Title', type: 'text', need: true };
const photo: Field = { k: 'image', label: 'Photo', type: 'photo' };
const alt: Field = { k: 'alt', label: 'What is in the photo?', type: 'text', hint: 'Read aloud to people who cannot see it.' };
const sample: Field = { k: 'sample', label: 'This is only an example, not real yet', type: 'check', more: true };
const link = (label: string): Field => ({ k: 'href', label, type: 'link', hint: 'Starts with https://, or / for a page on this site.', more: true });
const linkText: Field = { k: 'linkText', label: 'Words on the link', type: 'text', more: true };

export const LISTS: Record<string, ListInfo> = {
  events: { name: 'Events', one: 'event', title: 'title', byDate: true, sub: (x) => x.dateText || longDate(x.start), page: (x) => (x ? `/events#${x.id}` : '/events'), fresh: () => ({ start: day(7), place: 'ASTU, Adama', text: '', time: '', dateText: '', image: '', alt: '', photos: [] }),
    fields: [title, { k: 'start', label: 'Date', type: 'date', need: true, hint: 'It moves to Past events by itself.' }, { k: 'time', label: 'Time', type: 'text', hint: 'Such as 2:00 pm.' }, { k: 'place', label: 'Place', type: 'text' }, { k: 'text', label: 'What happens?', type: 'area' }, photo, alt, { k: 'photos', label: 'More photos, for after the event', type: 'photos', more: true }, { k: 'dateText', label: 'Show the date as', type: 'text', hint: 'For events longer than one day, such as October 9–10, 2026.', more: true }, sample] },
  albums: { name: 'Albums', one: 'album', title: 'title', sub: (x) => `${x.photos.length} photos`, page: () => '/community#gallery', fresh: () => ({ date: '', photos: [] }), fields: [title, { k: 'date', label: 'When', type: 'text' }, { k: 'photos', label: 'Photos', type: 'photos' }] },
  moments: { name: 'Behind the scenes', one: 'photo', title: 'title', sub: (x) => x.note, page: () => '/journey#behind', fresh: () => ({ note: '', image: '', alt: '' }), fields: [photo, title, { k: 'note', label: 'What was happening?', type: 'area', hint: 'One or two sentences, the way you would tell a friend.' }, alt] },
  achievements: { name: 'Achievements', one: 'achievement', title: 'title', sub: (x) => [x.result, x.year].filter(Boolean).join(', '), page: () => '/work#achievements', fresh: () => ({ result: '', year: String(new Date().getFullYear()), who: '', detail: '', image: '', alt: '', href: '', linkText: '' }),
    fields: [{ ...title, label: 'Contest or award' }, { k: 'result', label: 'Result', type: 'text', need: true, hint: 'Keep it short: 1st, Winner, Finalist.' }, { k: 'year', label: 'Year', type: 'text' }, { k: 'detail', label: 'One line about it', type: 'area' }, photo, alt, { k: 'who', label: 'Who won it', type: 'text', more: true }, link('Where should a click go?'), linkText, sample] },
  projects: { name: 'Projects', one: 'project', title: 'title', sub: (x) => x.by, page: () => '/work#projects', fresh: () => ({ line: '', by: '', href: '', linkText: 'Visit the project', image: '', alt: '' }), fields: [{ ...title, label: 'Name of the project' }, { k: 'line', label: 'What does it do?', type: 'area' }, { k: 'by', label: 'Built by', type: 'text' }, { ...link('Link to the project'), more: false }, photo, alt, linkText, sample] },
  divisionWork: { name: 'Division work', one: 'piece of work', title: 'title', sub: (x) => x.date, page: (x) => `/divisions/${x?.division ?? 'development'}#work`, fresh: () => ({ division: 'development', date: '', text: '', image: '', alt: '' }), fields: [{ k: 'division', label: 'Division', type: 'division', need: true }, title, { k: 'date', label: 'When', type: 'text', hint: 'Such as December 2026.' }, { k: 'text', label: 'What happened?', type: 'area' }, photo, alt] },
  leader: { name: 'Leaders', one: 'leader', title: 'name', sub: (x) => x.role, page: () => '/journey#team', fresh: () => ({ role: '', image: '' }), fields: [{ k: 'name', label: 'Name', type: 'text', need: true }, { k: 'role', label: 'Role', type: 'text', need: true, hint: 'Such as Club President.' }, photo] },
  alumni: { name: 'Alumni', one: 'person', title: 'name', sub: (x) => x.role, page: () => '/community#alumni', fresh: () => ({ role: '', place: '', year: '', quote: '', href: '', image: '', alt: '' }), fields: [{ k: 'name', label: 'Name', type: 'text', need: true, hint: 'Only add people who have said yes. The first two also show on the home page.' }, { k: 'role', label: 'What do they do now?', type: 'text' }, { k: 'place', label: 'Company and city', type: 'text' }, photo, { k: 'year', label: 'Class', type: 'text', hint: 'Such as Class of 2021.', more: true }, { k: 'quote', label: 'In their own words', type: 'area', more: true }, link('Their LinkedIn'), sample] },
  stories: { name: 'Impact stories', one: 'story', title: 'title', sub: (x) => x.who, page: () => '/community#stories', fresh: () => ({ who: '', text: '', image: '', alt: '' }), fields: [{ ...title, label: 'Headline' }, { k: 'who', label: 'Who is it about?', type: 'text' }, { k: 'text', label: 'What happened?', type: 'area' }, photo, alt, sample] },
  divisions: { name: 'Divisions', one: 'division', title: 'name', fixed: true, sub: (x) => x.line, page: (x) => `/divisions/${x?.id ?? 'development'}`, fields: [{ k: 'name', label: 'Name', type: 'text', need: true }, { k: 'logo', label: 'Logo', type: 'photo', hint: 'A square picture works best.' }, { k: 'line', label: 'What it does, in one sentence', type: 'area' }, { k: 'about', label: 'Longer introduction', type: 'long' }, { k: 'lead', label: 'Led by', type: 'text' }, { k: 'join', label: 'How to join', type: 'area' }, photo, alt, { k: 'topics', label: 'What members learn, one on each line', type: 'lines', more: true }, { k: 'fun', label: 'Words for "Which division fits you?"', type: 'text', more: true }] },
  timeline: { name: 'Our history', one: 'year', title: 'title', sub: (x) => x.year, page: () => '/journey#history', fresh: () => ({ year: '', text: '' }), fields: [{ k: 'year', label: 'Year', type: 'text', need: true }, { ...title, label: 'What happened?' }, { k: 'text', label: 'One sentence about it', type: 'area' }, sample] },
  stats: { name: 'Numbers', one: 'number', title: 'label', sub: (x) => `${x.value}${x.suffix}`, page: () => '/', fresh: () => ({ value: 0, suffix: '+' }), fields: [{ k: 'value', label: 'Number', type: 'number', need: true }, { k: 'suffix', label: 'After the number', type: 'text', hint: 'Such as + or th.' }, { k: 'label', label: 'What it counts', type: 'text', need: true }] },
  life: { name: 'Life at the club', one: 'part', title: 'title', sub: (x) => x.text, page: () => '/community#life', fresh: () => ({ text: '' }), fields: [title, { k: 'text', label: 'One sentence about it', type: 'area' }] },
  pages: { name: 'Your own pages', one: 'page', title: 'title', sub: (x) => (x.parent ? `/${x.slug}` : 'Not connected to a page yet'), page: (x) => (x ? `/${x.slug}` : '/'), fresh: () => ({ intro: '', slug: `page-${Date.now().toString(36)}`, parent: '', blocks: [] }), fields: [title, { k: 'parent', label: 'Which page does it belong to?', type: 'parent', need: true, hint: 'Your page appears in that page\u2019s menu and as a link on it.' }, { k: 'intro', label: 'Introduction', type: 'area' }, { k: 'blocks', label: 'What is on the page?', type: 'blocks' }, { k: 'slug', label: 'Address', type: 'slug', more: true, hint: 'Small letters, numbers and dashes.' }] },
};
export const SINGLES: Record<string, { name: string; about: string; page: string; fields: Field[] }> = {
  letter: { name: "President's letter", about: 'Change it when a new president starts', page: '/journey#letter', fields: [{ k: 'name', label: "President's name", type: 'text', need: true }, { k: 'role', label: 'Role', type: 'text' }, { k: 'image', label: 'Photo', type: 'photo' }, { k: 'lead', label: 'First sentences, shown larger', type: 'area' }, { k: 'body', label: 'The rest of the letter', type: 'long', hint: 'Leave an empty line between paragraphs.' }, { k: 'title', label: 'Heading', type: 'text', need: true, more: true }, { k: 'sample', label: 'Still a draft, not approved by the president', type: 'check' }] },
  hero: { name: 'Top of the home page', about: 'The first words visitors read', page: '/', fields: [{ ...title, label: 'Headline' }, { k: 'text', label: 'Short introduction', type: 'area' }] },
  etcpc: { name: 'ETCPC section', about: 'The contest you hosted, on the home page', page: '/#etcpc', fields: [{ ...title, label: 'Headline' }, { k: 'text', label: 'About it', type: 'area' }, { k: 'dateText', label: 'Date', type: 'text' }, photo, alt, { ...link('Where should the button go?') }, { ...linkText, label: 'Words on the button' }] },
  people: { name: 'The people in the club', about: 'The group photo on the home page', page: '/', fields: [{ ...title, label: 'Heading' }, photo, alt, { k: 'caption', label: 'Words beside the photo', type: 'area' }] },
  settings: { name: 'Contact and links', about: 'Email, social links, location, calendar', page: '/partner', fields: [{ k: 'email', label: 'Club email', type: 'text', need: true }, { k: 'telegram', label: 'Telegram', type: 'link' }, { k: 'linkedin', label: 'LinkedIn', type: 'link' }, { k: 'github', label: 'GitHub', type: 'link' }, { k: 'location', label: 'Location', type: 'text' }, { k: 'mapUrl', label: 'Map link', type: 'link' }, { k: 'calendarUrl', label: 'Google Calendar link', type: 'link', hint: 'In Google Calendar, open your club calendar\u2019s settings and copy its public link. Visitors can then follow it.' }, { k: 'partnerIntro', label: 'Words above the message form', type: 'area' }] },
};
/** "leader:y-2026" is the list of people inside one year; every other key is a list by itself. */
export function listOf(c: Content, key: string): Item[] {
  const [k, year] = key.split(':');
  if (k === 'leader') return (c.leaders.find((y) => y.id === year)?.members ?? []) as Item[];
  return ((c as unknown as Record<string, Item[]>)[k] ?? []);
}
export const infoOf = (key: string) => LISTS[key.split(':')[0]];
export const newId = () => `n-${crypto.randomUUID().slice(0, 13)}`;

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
export const stateOf = (live: Item[], x: Item) => { const was = live.find((y) => y.id === x.id); return x.hidden ? 'Hidden' : !was ? 'New' : same(was, x) ? '' : 'Changed'; };
/** What is different from the website, one plain sentence each. */
export function changes(live: Content, draft: Content): string[] {
  const out: string[] = [], count = (n: number, one: string) => `${n} ${n === 1 ? one : one.endsWith('person') ? one.replace('person', 'people') : one === 'piece of work' ? 'pieces of work' : `${one.replace(/y$/, 'ie')}s`}`;
  const compare = (key: string, a: Item[], b: Item[], where = infoOf(key).name) => {
    const one = infoOf(key).one, added = b.filter((x) => !a.some((y) => y.id === x.id)), gone = a.filter((x) => !b.some((y) => y.id === x.id)), changed = b.filter((x) => { const y = a.find((z) => z.id === x.id); return y && !same(x, y); });
    if (added.length) out.push(`${where}: ${count(added.length, one)} added`); if (changed.length) out.push(`${where}: ${count(changed.length, one)} changed`); if (gone.length) out.push(`${where}: ${count(gone.length, one)} deleted`);
    const order = (p: Item[], q: Item[]) => p.filter((x) => q.some((y) => y.id === x.id)).map((x) => x.id).join(); if (order(a, b) !== order(b, a)) out.push(`${where}: new order`);
  };
  for (const key of Object.keys(LISTS)) if (key !== 'leader') compare(key, listOf(live, key), listOf(draft, key));
  for (const y of draft.leaders) { const was = live.leaders.find((z) => z.id === y.id); if (!was) out.push(`Leaders: new year ${y.year}`); compare(`leader:${y.id}`, (was?.members ?? []) as Item[], y.members as Item[], `Leaders ${y.year}`); if (was && was.year !== y.year) out.push(`Leaders: ${was.year} renamed to ${y.year}`); }
  for (const y of live.leaders) if (!draft.leaders.some((z) => z.id === y.id)) out.push(`Leaders: ${y.year} deleted`);
  for (const [k, s] of Object.entries(SINGLES)) if (!same((live as any)[k], (draft as any)[k])) out.push(`${s.name}: changed`);
  if (live.belief !== draft.belief) out.push('What we believe: changed');
  return out;
}
