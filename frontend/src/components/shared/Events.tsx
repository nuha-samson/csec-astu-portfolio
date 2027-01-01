import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { LuCalendarPlus, LuChevronDown } from 'react-icons/lu';
import { PhotoViewer } from '@/components/shared/PhotoViewer';
import { Picture, Sample, Tabs } from '@/components/ui';
import { useContent } from '@/lib/content';
import { calendarLink, longDate, part, split, useToday } from '@/lib/dates';
import type { ClubEvent } from '@shared/types/content';

/** The first paragraph is always shown. The others, written after an empty line, open with "See more". */
function Row({ e, soon, short, first }: { e: ClubEvent; soon: boolean; short: boolean; first: boolean }) {
  const [open, setOpen] = useState(-1), [more, setMore] = useState(first), [lead = '', ...rest] = e.text.split(/\n{2,}/).filter(Boolean), photos = e.photos.length && e.image ? [{ image: e.image, alt: e.alt, caption: '' }, ...e.photos] : e.photos;
  return (
    <li id={e.id} className="grid scroll-mt-28 grid-cols-[6.5rem_1fr] gap-x-5 gap-y-4 border-b border-line py-6 sm:grid-cols-[13rem_1fr] sm:gap-x-9 nav:grid-cols-[13rem_1fr_auto]">
      {e.image ? <Picture name={e.image} alt={e.alt} className="aspect-square w-full sm:aspect-[3/2]" /> : <span className="grid aspect-square place-items-center bg-raise text-4xl font-light sm:aspect-[3/2]">{part(e.start, { day: 'numeric' })}</span>}
      <div className="self-center"><p className="text-accent">{e.dateText || longDate(e.start)}{e.time && `, ${e.time}`}</p><h3 className="mt-1 text-[clamp(1.25rem,1.8vw,1.6rem)]">{short ? <Link to={`/events#${e.id}`} className="hover:text-accent">{e.title}</Link> : e.title} {e.sample && <Sample />}</h3><p className="mt-1.5 max-w-xl leading-normal text-muted">{lead}</p>{e.place && <p className="mt-1 text-muted">{e.place}</p>}
        {!short && rest.length > 0 && <><button type="button" aria-expanded={more} aria-controls={`${e.id}-more`} onClick={() => setMore(!more)} className="link mt-1 inline-flex min-h-11 items-center gap-2">{more ? 'See less' : 'See more'}<LuChevronDown aria-hidden className={`transition-transform ${more ? 'rotate-180' : ''}`} /></button><div id={`${e.id}-more`} hidden={!more} className="max-w-xl">{rest.map((p, i) => <p key={i} className="mt-2 mb-3">{p}</p>)}</div></>}</div>
      <div className="col-span-2 nav:col-span-1 nav:self-center">
        {soon && <a href={calendarLink(e)} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-2.5 border border-line px-4 hover:border-ink"><LuCalendarPlus aria-hidden className="size-5" />Add to Google Calendar</a>}
        {!soon && !short && photos.length > 1 && <button type="button" onClick={() => setOpen(0)} className="link min-h-11">See {photos.length} photos</button>}
      </div>
      <PhotoViewer title={e.title} photos={photos} at={open} onChange={setOpen} />
    </li>
  );
}
export function Events({ limit }: { limit?: number }) {
  const { events, settings } = useContent(), { upcoming, past } = split(events, useToday()), { hash } = useLocation(), [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');
  useEffect(() => { const id = hash.slice(1); if (limit || !id) return; const old = id === 'past' || past.some((e) => e.id === id); setTab(old ? 'past' : 'upcoming'); setTimeout(() => document.getElementById(id)?.scrollIntoView(), 60); }, [hash, events.length]);
  const list = (tab === 'upcoming' ? upcoming : past).slice(0, limit);
  return (
    <div id={limit ? undefined : tab}>
      <div className="flex flex-wrap items-start justify-between gap-x-8"><Tabs label="Which events" tabs={[['upcoming', 'Upcoming'], ['past', 'Past']] as const} value={tab} onChange={setTab} />{settings.calendarUrl && <a href={settings.calendarUrl} className="link mb-8">Follow our calendar</a>}</div>
      {list.length ? <ul className="border-t border-line">{list.map((e) => <Row key={`${e.id}${hash === `#${e.id}`}`} e={e} soon={tab === 'upcoming'} short={!!limit} first={hash === `#${e.id}`} />)}</ul> : <p className="lede">{tab === 'past' ? 'Past events will appear here.' : <>No events are planned yet. <a className="link" href={settings.telegram}>Follow us on Telegram</a> to hear about the next one.</>}</p>}
    </div>
  );
}
