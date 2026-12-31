import { AlertDialog } from 'radix-ui';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui';

/** Asks before anything that is hard to take back. */
export function Ask({ trigger, title, text, yes, onYes }: { trigger: ReactNode; title: string; text: string; yes: string; onYes: () => void }) {
  return (
    <AlertDialog.Root><AlertDialog.Trigger asChild>{trigger}</AlertDialog.Trigger>
      <AlertDialog.Portal><AlertDialog.Overlay className="fixed inset-0 z-40 bg-[#050a18]/70" />
        <AlertDialog.Content className="fixed top-1/2 left-1/2 z-50 w-[min(30rem,calc(100vw-2rem))] -translate-1/2 bg-bg p-7 text-ink"><AlertDialog.Title className="text-2xl font-light">{title}</AlertDialog.Title><AlertDialog.Description className="mt-3 text-muted">{text}</AlertDialog.Description>
          <div className="mt-7 flex flex-wrap justify-end gap-3"><AlertDialog.Cancel className="min-h-12 px-4 font-medium hover:text-accent">Cancel</AlertDialog.Cancel><AlertDialog.Action asChild><Button onClick={onYes}>{yes}</Button></AlertDialog.Action></div></AlertDialog.Content></AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
