import type { ReactNode } from 'react';
/** One part of a page, with its heading and an optional line beside it. */
export function Section({ id, title, note, children, className = '' }: { id?: string; title?: string; note?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={`wrap section ${className}`}>
      {title && <div className="mb-10 grid items-end gap-x-12 gap-y-3 nav:mb-14 nav:grid-cols-[1.7fr_1fr]"><h2>{title}</h2>{note && <p className="max-w-96 text-muted nav:justify-self-end">{note}</p>}</div>}
      {children}
    </section>
  );
}
