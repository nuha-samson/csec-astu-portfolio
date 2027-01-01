import { useState, type CSSProperties, type KeyboardEvent } from 'react';
import { LuChevronLeft, LuChevronRight, LuImages } from 'react-icons/lu';
import { Section } from '@/components/shared/Section';
import { Picture } from '@/components/ui';
import { useContent } from '@/lib/content';
import { offset, useSwipe } from '@/lib/hooks';
import { PhotoViewer } from './PhotoViewer';

/** Albums to slide through, in front of their own photo. Every photo of the album in front is listed underneath. */
export function Albums() {
  const albums = useContent().albums.filter((a) => a.photos.length), [at, setAt] = useState(0), [open, setOpen] = useState(-1);
  const n = albums.length, now = Math.min(at, n - 1), a = albums[now], go = (by: number) => setAt((now + by + n) % n), { dx, bind } = useSwipe(go);
  if (!a) return <p className="wrap section lede">Photos will appear here soon.</p>;
  const key = (e: KeyboardEvent) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); };
  const arrow = 'absolute top-1/2 z-20 grid size-12 -translate-y-1/2 place-items-center text-night hover:text-night-accent focus-visible:outline-night nav:size-16';
  return (
    <>
      <div role="group" aria-roledescription="carousel" aria-label="Albums" onKeyDown={key} className="relative isolate mt-12 overflow-hidden bg-ground text-night nav:mt-16">
        <Picture key={a.id} name={a.photos[0].image} alt="" className="arrive absolute inset-0 -z-10 size-full scale-115 blur-2xl" /><div className="absolute inset-0 -z-10 bg-[#050b1e]/55" />
        <div {...bind} data-pulled={dx !== 0 || undefined} style={{ '--dx': `${dx}px` } as CSSProperties} className="stage relative touch-pan-y cursor-grab select-none active:cursor-grabbing">
          {albums.map((b, i) => { const o = offset(i, now, n), front = o === 0, near = Math.abs(o) <= 1; return (
            <article key={b.id} data-now={front || undefined} data-near={near || undefined} aria-hidden={!front} style={{ '--o': o, zIndex: 10 - Math.abs(o) } as CSSProperties} className="stage-card">
              <Picture name={b.photos[0].image} alt={front ? b.photos[0].alt : ''} className="absolute inset-0 size-full" />
              <div className={`absolute inset-0 transition-colors duration-500 ${front ? 'bg-linear-to-t from-[#050b1e]/90 via-[#050b1e]/35 via-50% to-transparent' : 'bg-[#050b1e]/50'}`} />
              <button type="button" tabIndex={front ? 0 : -1} aria-label={front ? `Open the photos of ${b.title}` : `Show ${b.title}`} onClick={() => (front ? setOpen(0) : go(o))} className="absolute inset-0 size-full focus-visible:outline-night" />
              {front && <div className="arrive pointer-events-none absolute bottom-[9%] -left-2 max-w-[108%] nav:-left-5"><h2 className="text-[clamp(1.9rem,3.4vw,3rem)] font-normal">{b.title}</h2><span className="mt-4 block h-0.5 w-16 bg-night" />{b.date && <p className="mt-4 text-lg">{b.date}</p>}<p className="mt-1.5 flex items-center gap-2 text-night-muted"><LuImages aria-hidden />Open {b.photos.length} photos</p></div>}
            </article>
          ); })}
        </div>
        {n > 1 && <><button type="button" aria-label="Previous album" onClick={() => go(-1)} className={`${arrow} left-0 nav:left-6`}><LuChevronLeft aria-hidden className="size-9" /></button><button type="button" aria-label="Next album" onClick={() => go(1)} className={`${arrow} right-0 nav:right-6`}><LuChevronRight aria-hidden className="size-9" /></button><p role="status" className="sr-only">{a.title}, album {now + 1} of {n}</p></>}
      </div>
      <Section title={a.title} note="Select a photo to see it large.">
        <ul key={a.id} className="arrive columns-2 gap-4 nav:columns-3 nav:gap-6">{a.photos.map((p, i) => <li key={p.image + i} className="mb-4 break-inside-avoid nav:mb-6"><button type="button" onClick={() => setOpen(i)} className="group block w-full overflow-hidden"><Picture name={p.image} alt={p.alt} className="w-full transition duration-700 group-hover:scale-104" /></button></li>)}</ul>
      </Section>
      <PhotoViewer title={a.title} photos={a.photos} at={open} onChange={setOpen} />
    </>
  );
}
