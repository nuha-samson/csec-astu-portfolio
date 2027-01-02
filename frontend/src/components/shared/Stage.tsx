import { useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { LuChevronLeft, LuChevronRight } from 'react-icons/lu';
import { Picture } from '@/components/ui';
import { offset, useSwipe } from '@/lib/hooks';

export type Slide = { id: string; image: string; alt: string; title: string; words: ReactNode };
/**
 * The site's photo slider: one photo in front, its neighbours turned away, over a blur of the same photo.
 * Slide, drag, press a neighbour, or use the arrow keys. Pressing the photo in front opens it.
 */
export function Stage({ label, slides, at, onChange, onOpen }: { label: string; slides: Slide[]; at: number; onChange: (i: number) => void; onOpen: () => void }) {
  const n = slides.length, now = Math.min(at, n - 1), s = slides[now], go = (by: number) => onChange((now + by + n) % n), { dx, bind } = useSwipe(go);
  if (!s) return null;
  const key = (e: KeyboardEvent) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); };
  const arrow = 'absolute top-1/2 z-20 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-[#050b1e]/65 text-night hover:bg-[#050b1e] hover:text-night-accent focus-visible:outline-night nav:size-13';
  return (
    <div role="group" aria-roledescription="carousel" aria-label={label} onKeyDown={key} className="relative isolate overflow-hidden bg-ground text-night">
      <Picture key={s.id} name={s.image} alt="" className="arrive absolute inset-0 -z-10 size-full scale-115 blur-2xl" /><div className="absolute inset-0 -z-10 bg-[#050b1e]/55" />
      <div {...bind} data-pulled={dx !== 0 || undefined} style={{ '--dx': `${dx}px` } as CSSProperties} className="stage relative touch-pan-y cursor-grab select-none active:cursor-grabbing">
        {slides.map((b, i) => { const o = offset(i, now, n), front = o === 0, near = Math.abs(o) <= 1; return (
          <article key={b.id} data-now={front || undefined} data-near={near || undefined} aria-hidden={!front} style={{ '--o': Math.max(-2, Math.min(2, o)), zIndex: 10 - Math.abs(o) } as CSSProperties} className="stage-card">
            <Picture name={b.image} alt={front ? b.alt : ''} className="absolute inset-0 size-full" />
            <div className={`absolute inset-0 transition-colors duration-500 ${front ? 'bg-linear-to-t from-[#050b1e]/90 via-[#050b1e]/35 via-50% to-transparent' : 'bg-[#050b1e]/50'}`} />
            <button type="button" tabIndex={front ? 0 : -1} aria-label={front ? `Open ${b.title}` : `Show ${b.title}`} onClick={() => (front ? onOpen() : go(o))} className="absolute inset-0 size-full focus-visible:outline-night" />
            {front && <div className="arrive pointer-events-none absolute inset-x-5 bottom-[7%] nav:inset-x-8"><h3 className="text-[clamp(1.8rem,3.2vw,2.8rem)]">{b.title}</h3><span className="my-4 block h-0.5 w-16 bg-night" />{b.words}</div>}
          </article>
        ); })}
      </div>
      {n > 1 && <><button type="button" aria-label="Previous" onClick={() => go(-1)} className={`${arrow} left-2 nav:left-8`}><LuChevronLeft aria-hidden className="size-7" /></button><button type="button" aria-label="Next" onClick={() => go(1)} className={`${arrow} right-2 nav:right-8`}><LuChevronRight aria-hidden className="size-7" /></button><p role="status" className="sr-only">{s.title}, {now + 1} of {n}</p></>}
    </div>
  );
}
