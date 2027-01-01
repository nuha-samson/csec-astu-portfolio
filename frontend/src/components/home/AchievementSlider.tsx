import { motion, useReducedMotion } from 'motion/react';
import { useState, type KeyboardEvent } from 'react';
import { LuArrowRight, LuChevronLeft, LuChevronRight } from 'react-icons/lu';
import { A, Picture } from '@/components/ui';
import { place as result } from '@/lib/words';
import type { Achievement } from '@shared/types/content';

/** The photo in the middle stands in front; its neighbours tilt back into the dark on either side. */
export function AchievementSlider({ items, details }: { items: Achievement[]; details?: boolean }) {
  const [at, setAt] = useState(0), still = useReducedMotion(), n = items.length;
  if (!n) return null;
  const now = Math.min(at, n - 1), go = (by: number) => setAt((now + by + n) % n);
  const place = (i: number) => { let o = i - now; if (n > 2) { if (o > n / 2) o -= n; if (o < -n / 2) o += n; } return o; };
  const key = (e: KeyboardEvent) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); };
  return (
    <div role="group" aria-roledescription="carousel" aria-label="Achievements" onKeyDown={key} className="mx-[calc(50%-50vw)] overflow-x-clip px-5 pb-1">
      <motion.div className="relative mx-auto aspect-[4/3.7] w-full max-w-[104rem] touch-pan-y [perspective:1500px] sm:aspect-[16/6.4] sm:max-h-[44rem]" onPanEnd={(_, p) => { if (Math.abs(p.offset.x) > 45 && Math.abs(p.offset.x) > Math.abs(p.offset.y)) go(p.offset.x < 0 ? 1 : -1); }}>
        {items.map((a, i) => {
          const o = place(i), front = o === 0, side = Math.abs(o) === 1;
          return (
            <motion.article key={a.id} aria-hidden={!front} initial={false} style={{ zIndex: 10 - Math.abs(o) }}
              animate={{ x: `${-50 + Math.max(-2, Math.min(2, o)) * 62}%`, z: front ? 0 : -220, rotateY: Math.max(-1, Math.min(1, o)) * -26, opacity: front || side ? 1 : 0, transitionEnd: { visibility: front || side ? 'visible' : 'hidden' } }}
              transition={still ? { duration: 0 } : { type: 'spring', stiffness: 150, damping: 24, opacity: { duration: 0.35 } }}
              className={`absolute top-0 left-1/2 h-full w-[92%] select-none sm:w-[66%] ${front || side ? '!visible' : 'pointer-events-none'}`}>
              <div className="relative h-full overflow-hidden bg-ground text-night outline outline-white/15 shadow-[0_30px_70px_rgb(5_12_35/.35)]">
                {a.image && <Picture name={a.image} alt={front ? a.alt : ''} className="absolute inset-0 size-full object-[50%_30%]" />}
                <div className="absolute inset-0 bg-linear-to-t from-[#050b1e] via-[#050b1e]/45 via-40% to-transparent to-75%" />
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7"><p className="text-[.95rem] text-night-accent">{result(a.result)}{a.year && !a.sample ? `, ${a.year}` : ''} {a.sample && <span className="text-night-muted">(sample)</span>}</p>
                  <h3 className="mt-1 text-[clamp(1.35rem,2.2vw,1.9rem)]">{a.title}</h3>
                  {front && a.href && <A href={a.href} className="mt-2.5 inline-flex min-h-9 items-center gap-2 text-night-muted hover:text-night focus-visible:outline-night">{a.linkText || 'See more'}<LuArrowRight aria-hidden /></A>}</div>
                <div className={`pointer-events-none absolute inset-0 bg-[#050b1e] transition-opacity duration-500 ${front ? 'opacity-0' : 'opacity-40'}`} />
                {side && <button type="button" tabIndex={-1} aria-label={`Show ${a.title}`} onClick={() => go(o)} className="absolute inset-0 size-full" />}
              </div>
            </motion.article>
          );
        })}
      </motion.div>
      {details && <div key={items[now].id} aria-live="polite" className="arrive mx-auto mt-7 min-h-24 max-w-[38rem] text-center"><p className="text-[1.1rem]">{items[now].detail}</p>{items[now].who && <p className="mt-1.5 text-muted">{items[now].who}</p>}</div>}
      <div className={`${details ? 'mt-3' : 'mt-7'} flex items-center justify-center gap-5`}>
        <button type="button" aria-label="Previous achievement" onClick={() => go(-1)} className="grid size-12 place-items-center hover:text-accent"><LuChevronLeft aria-hidden className="size-7" /></button>
        <p role="status" className="min-w-16 text-center text-muted">{now + 1} of {n}</p>
        <button type="button" aria-label="Next achievement" onClick={() => go(1)} className="grid size-12 place-items-center hover:text-accent"><LuChevronRight aria-hidden className="size-7" /></button>
      </div>
    </div>
  );
}
