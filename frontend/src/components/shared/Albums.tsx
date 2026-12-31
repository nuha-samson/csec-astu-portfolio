import { useState } from 'react';
import { LuImages } from 'react-icons/lu';
import { Picture } from '@/components/ui';
import { useContent } from '@/lib/content';
import { PhotoViewer } from './PhotoViewer';

export function Albums() {
  const { albums } = useContent(), [open, setOpen] = useState({ album: '', at: -1 }), shown = albums.find((a) => a.id === open.album);
  return (
    <>
      <ul className="grid gap-x-8 gap-y-11 sm:grid-cols-2 nav:grid-cols-3">{albums.filter((a) => a.photos.length).map((a) => <li key={a.id}><button type="button" onClick={() => setOpen({ album: a.id, at: 0 })} className="group block w-full text-left"><span className="block overflow-hidden"><Picture name={a.photos[0].image} alt="" className="aspect-[4/3] w-full transition duration-700 group-hover:scale-104" /></span><span className="mt-4 block text-[1.35rem] tracking-tight group-hover:text-accent">{a.title}</span><span className="mt-1 flex items-center gap-2 text-muted"><LuImages aria-hidden />Open {a.photos.length} photos{a.date && `, ${a.date}`}</span></button></li>)}</ul>
      <PhotoViewer title={shown?.title ?? ''} photos={shown?.photos ?? []} at={open.at} onChange={(at) => setOpen({ ...open, at })} />
    </>
  );
}
