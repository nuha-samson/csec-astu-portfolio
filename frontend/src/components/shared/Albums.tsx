import { useState } from 'react';
import { LuImages } from 'react-icons/lu';
import { Section } from '@/components/shared/Section';
import { Picture } from '@/components/ui';
import { useContent } from '@/lib/content';
import { PhotoViewer } from './PhotoViewer';
import { Stage } from './Stage';

/** Albums to slide through. Every photo of the album in front is listed underneath. */
export function Albums() {
  const albums = useContent().albums.filter((a) => a.photos.length), [at, setAt] = useState(0), [open, setOpen] = useState(-1), a = albums[Math.min(at, albums.length - 1)];
  if (!a) return <p className="wrap section lede">Photos will appear here soon.</p>;
  return (
    <>
      <div className="mt-12 nav:mt-16"><Stage label="Albums" at={at} onChange={setAt} onOpen={() => setOpen(0)} slides={albums.map((b) => ({ id: b.id, image: b.photos[0].image, alt: b.photos[0].alt, title: b.title, words: <>{b.date && <p className="text-lg">{b.date}</p>}<p className="mt-1.5 flex items-center gap-2 text-night-muted"><LuImages aria-hidden />Open {b.photos.length} photos</p></> }))} /></div>
      <Section title={a.title} note="Select a photo to see it large.">
        <ul key={a.id} className="arrive columns-2 gap-4 nav:columns-3 nav:gap-6">{a.photos.map((p, i) => <li key={p.image + i} className="mb-4 break-inside-avoid nav:mb-6"><button type="button" onClick={() => setOpen(i)} className="group block w-full overflow-hidden"><Picture name={p.image} alt={p.alt} className="w-full transition duration-700 group-hover:scale-104" /></button></li>)}</ul>
      </Section>
      <PhotoViewer title={a.title} photos={a.photos} at={open} onChange={setOpen} />
    </>
  );
}
