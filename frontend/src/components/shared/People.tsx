import { Face, Picture, Sample } from '@/components/ui';
import type { Alum, Story } from '@shared/types/content';

export const AlumniList = ({ items }: { items: Alum[] }) => (
  <ul className="grid gap-x-14 gap-y-12 nav:grid-cols-2">{items.map((a) => <li key={a.id} className="flex items-center gap-6 sm:gap-8"><Face name={a.image} alt={a.alt} className="size-28 shrink-0 sm:size-36" />
    <div><h3 className="text-[1.6rem] font-light">{a.name}</h3><p className="mt-1.5">{a.role}</p><p className="text-muted">{[a.place, a.year].filter(Boolean).join(', ')} {a.sample && <Sample />}</p>{a.quote && !a.sample && <p className="mt-3 max-w-md text-muted">{a.quote}</p>}{a.href && <a href={a.href} className="link mt-2 inline-block">See their LinkedIn</a>}</div></li>)}</ul>
);
export const StoryList = ({ items }: { items: Story[] }) => (
  <ul className="grid gap-x-10 gap-y-12 sm:grid-cols-2 nav:grid-cols-3">{items.map((s) => <li key={s.id}>{s.image && <Picture name={s.image} alt={s.alt} className="aspect-[3/2] w-full object-[50%_30%]" />}<h3 className="mt-5">{s.title}</h3><p className="mt-2 text-muted">{s.text}</p><p className="mt-2">{s.who} {s.sample && <Sample />}</p></li>)}</ul>
);
