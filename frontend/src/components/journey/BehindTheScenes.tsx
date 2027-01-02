import { useState } from 'react';
import { PhotoViewer } from '@/components/shared/PhotoViewer';
import { Stage } from '@/components/shared/Stage';
import { useContent } from '@/lib/content';

/** Photos from sessions and contests, each with its story, in the same slider as the gallery. */
export function BehindTheScenes() {
  const { moments } = useContent(), [at, setAt] = useState(0), [open, setOpen] = useState(-1), n = moments.length;
  if (!n) return null;
  return (
    <section id="behind" className="section">
      <div className="wrap mb-10 grid items-end gap-x-12 gap-y-3 nav:mb-14 nav:grid-cols-[1.7fr_1fr]"><h2>Behind the scenes</h2><p className="text-muted nav:justify-self-end">{n} photos from our sessions and contests.</p></div>
      <Stage label="Behind the scenes" at={at} onChange={setAt} onOpen={() => setOpen(Math.min(at, n - 1))} slides={moments.map((m, i) => ({ id: m.id, image: m.image, alt: m.alt, title: m.title, words: <><p className="max-w-[24rem]">{m.note}</p><p className="mt-2 text-night-muted">{i + 1} of {n}</p></> }))} />
      <PhotoViewer title="Behind the scenes" photos={moments.map((m) => ({ image: m.image, alt: m.alt, caption: m.note }))} at={open} onChange={(i) => { setOpen(i); if (i >= 0) setAt(i); }} />
    </section>
  );
}
