import { useState } from 'react';
import { Button, Picture } from '@/components/ui';
import type { Block, Photo } from '@shared/types/content';
import { PhotoViewer } from './PhotoViewer';

function Gallery({ photos, title }: { photos: Photo[]; title: string }) {
  const [at, setAt] = useState(-1);
  return <div><ul className="grid grid-cols-2 gap-3 nav:grid-cols-3">{photos.map((p, i) => <li key={i}><button type="button" aria-label={`Open photo ${i + 1}: ${p.alt}`} onClick={() => setAt(i)} className="block w-full"><Picture name={p.image} alt="" className="aspect-[4/3] w-full" /></button></li>)}</ul><PhotoViewer title={title} photos={photos} at={at} onChange={setAt} /></div>;
}
/** The parts a page made in the admin can be built from. */
export const Blocks = ({ blocks, title }: { blocks: Block[]; title: string }) => (
  <div className="wrap mt-14 grid gap-12">{blocks.map((b) => {
    if (b.type === 'text') return <section key={b.id} className="max-w-[44rem]">{b.heading && <h2 className="mb-4 text-3xl">{b.heading}</h2>}{b.text.split(/\n{2,}/).filter(Boolean).map((t, i) => <p key={i} className="mb-4 whitespace-pre-line">{t}</p>)}</section>;
    if (b.type === 'photo') return b.image ? <figure key={b.id} className="max-w-[56rem]"><Picture name={b.image} alt={b.alt} className="w-full" />{b.caption && <figcaption className="mt-3 text-muted">{b.caption}</figcaption>}</figure> : null;
    if (b.type === 'gallery') return <Gallery key={b.id} photos={b.photos.filter((p) => p.image)} title={title} />;
    return b.href && b.label ? <p key={b.id}><Button href={b.href}>{b.label}</Button></p> : null;
  })}</div>
);
