import { Dialog } from 'radix-ui';
import { LuChevronLeft, LuChevronRight, LuX } from 'react-icons/lu';
import { Picture } from '@/components/ui';
import type { Photo } from '@shared/types/content';

/** Opens photos large, one at a time. `at` is -1 while it is closed. */
export function PhotoViewer({ title, photos, at, onChange }: { title: string; photos: Photo[]; at: number; onChange: (i: number) => void }) {
  const n = photos.length, p = photos[at], go = (by: number) => onChange((at + by + n) % n);
  let x = 0;
  return (
    <Dialog.Root open={!!p} onOpenChange={(o) => { if (!o) onChange(-1); }}>
      <Dialog.Portal><Dialog.Overlay className="fixed inset-0 z-40 bg-[#050a18]/95" />
        <Dialog.Content data-lenis-prevent aria-describedby={undefined} onKeyDown={(e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); }} className="fixed inset-0 z-50 grid grid-rows-[auto_1fr_auto] p-4 text-night outline-none sm:p-6">
          <div className="flex items-center justify-between gap-4"><Dialog.Title className="text-lg">{title}</Dialog.Title><Dialog.Close aria-label="Close" className="grid size-12 place-items-center hover:text-night-accent focus-visible:outline-night"><LuX className="size-7" /></Dialog.Close></div>
          {p && <div className="grid min-h-0 touch-pan-y place-items-center" onPointerDown={(e) => { x = e.clientX; }} onPointerUp={(e) => { if (Math.abs(e.clientX - x) > 45) go(e.clientX < x ? 1 : -1); }}><Picture key={p.image} name={p.image} alt={p.alt} eager className="max-h-full min-h-0 w-auto max-w-full !bg-transparent !object-contain" /></div>}
          <div className="flex items-center justify-between gap-4 pt-4"><p className="text-night-muted">{p?.caption || p?.alt}</p>{n > 1 && <div className="flex items-center gap-2"><button type="button" aria-label="Previous photo" onClick={() => go(-1)} className="grid size-12 place-items-center hover:text-night-accent"><LuChevronLeft className="size-7" /></button><p role="status" className="whitespace-nowrap">{at + 1} of {n}</p><button type="button" aria-label="Next photo" onClick={() => go(1)} className="grid size-12 place-items-center hover:text-night-accent"><LuChevronRight className="size-7" /></button></div>}</div>
        </Dialog.Content></Dialog.Portal>
    </Dialog.Root>
  );
}
