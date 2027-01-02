import { z } from 'zod';

/** The one content format. The site, the admin and the server all check against it. */
const id = z.string().regex(/^[a-z0-9-]{1,80}$/);
const photoName = z.string().regex(/^[a-z0-9-]*$/, 'Not a valid photo name');
const link = z.string().refine((v) => v === '' || /^(https:\/\/|\/(?!\/))/.test(v), 'The link must start with https://');
const text = z.string().max(6000).default('');
const base = { id, hidden: z.boolean().optional(), sample: z.boolean().optional() };
const picture = { image: photoName.default(''), alt: text };

export const Photo = z.object({ image: photoName, alt: text, caption: text });
export const Stat = z.object({ ...base, value: z.number(), suffix: text, label: z.string().min(1) });
export const Division = z.object({
  ...base, name: z.string().min(1), kind: z.enum(['division', 'team']), logo: photoName.default(''), line: text, fun: text, about: text, lead: text, join: text,
  topics: z.array(z.string()), ...picture,
});
export const DivisionWork = z.object({ ...base, division: id, date: text, title: z.string().min(1), text, ...picture });
export const Achievement = z.object({ ...base, title: z.string().min(1), result: z.string().min(1), year: text, who: text, detail: text, href: link.default(''), linkText: text, ...picture });
export const Project = z.object({ ...base, title: z.string().min(1), line: text, by: text, href: link.default(''), linkText: text, ...picture });
export const Story = z.object({ ...base, title: z.string().min(1), who: text, text, ...picture });
export const Alum = z.object({ ...base, name: z.string().min(1), role: text, place: text, year: text, quote: text, href: link.default(''), ...picture });
export const Leader = z.object({ ...base, name: z.string().min(1), role: z.string().min(1), /** Their LinkedIn page. */ href: link.default(''), image: photoName.default('') });
export const LeaderYear = z.object({ ...base, year: z.string().min(1), members: z.array(Leader) });
export const Milestone = z.object({ ...base, year: z.string().min(1), title: z.string().min(1), text });
export const Moment = z.object({ ...base, title: z.string().min(1), note: text, ...picture });
export const Life = z.object({ ...base, title: z.string().min(1), text });
export const Album = z.object({ ...base, title: z.string().min(1), date: text, photos: z.array(Photo) });
export const ClubEvent = z.object({ ...base, title: z.string().min(1), text, place: text, start: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), time: text, dateText: text, photos: z.array(Photo).default([]), ...picture });

export const Block = z.discriminatedUnion('type', [
  z.object({ id, type: z.literal('text'), heading: text, text }),
  z.object({ id, type: z.literal('photo'), image: photoName, alt: text, caption: text }),
  z.object({ id, type: z.literal('gallery'), photos: z.array(Photo) }),
  z.object({ id, type: z.literal('button'), label: text, href: link }),
]);
export const RESERVED = ['journey', 'divisions', 'work', 'community', 'events', 'partner', 'admin', 'login', 'photos', 'logos', 'api', 'assets'];
export const Page = z.object({
  ...base, title: z.string().min(1), intro: text, blocks: z.array(Block),
  slug: id.refine((s) => !RESERVED.includes(s), 'This address is already used by the site'),
  /** The page this one belongs to. It is required, so no page is ever left unconnected. */
  parent: z.string().regex(/^\/([a-z0-9-]+(\/[a-z0-9-]+)?)?$/, 'Choose a page from the list'),
});

export const Content = z.object({
  version: z.number().int().nonnegative(),
  settings: z.object({ email: z.email(), telegram: link, linkedin: link, github: link, location: text, mapUrl: link, calendarUrl: link, topAchievement: text, partnerIntro: text }),
  hero: z.object({ title: z.string().min(1), text }),
  etcpc: z.object({ title: z.string().min(1), text, dateText: text, linkText: text, href: link, ...picture }),
  people: z.object({ title: text, caption: text, ...picture }),
  letter: z.object({ title: z.string().min(1), lead: text, body: text, name: text, role: text, image: photoName.default(''), sample: z.boolean().optional() }),
  belief: text,
  stats: z.array(Stat), divisions: z.array(Division), divisionWork: z.array(DivisionWork), achievements: z.array(Achievement), projects: z.array(Project),
  stories: z.array(Story), alumni: z.array(Alum), leaders: z.array(LeaderYear), timeline: z.array(Milestone), moments: z.array(Moment),
  life: z.array(Life), albums: z.array(Album), events: z.array(ClubEvent), pages: z.array(Page),
});

export type Content = z.infer<typeof Content>;
export type Photo = z.infer<typeof Photo>;
export type Division = z.infer<typeof Division>;
export type Achievement = z.infer<typeof Achievement>;
export type Project = z.infer<typeof Project>;
export type Alum = z.infer<typeof Alum>;
export type Story = z.infer<typeof Story>;
export type ClubEvent = z.infer<typeof ClubEvent>;
export type Page = z.infer<typeof Page>;
export type Block = z.infer<typeof Block>;
export type Message = { id: string; at: string; name: string; email: string; message: string; state: 'new' | 'replied' | 'done' };
