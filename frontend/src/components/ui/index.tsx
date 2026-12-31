import { useState, type ComponentProps, type PointerEvent, type ReactNode } from 'react';
import { Link } from 'react-router';
import { API, PHOTO_BACKUP } from '@/lib/env';

const inside = (href: string) => href.startsWith('/') && !href.startsWith('//');
/** A link inside the site changes the page without a reload; any other link opens normally. */
export function A({ href, ...p }: ComponentProps<'a'> & { href: string }) { return inside(href) ? <Link to={href} {...p} /> : <a href={href} {...p} />; }

const glow = (e: PointerEvent<HTMLElement>) => { const b = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--x', `${e.clientX - b.left}px`); e.currentTarget.style.setProperty('--y', `${e.clientY - b.top}px`); };
export function Button({ href, className = '', ...p }: { href?: string; className?: string; children: ReactNode } & Omit<ComponentProps<'button'>, 'ref'>) {
  if (href) return <A href={href} className={`btn ${className}`} onPointerMove={glow}>{p.children}</A>;
  return <button type="button" {...p} className={`btn ${className}`} onPointerMove={glow} />;
}
export const Sample = () => <span className="text-[.9rem] tracking-normal text-muted">(sample)</span>;

/** A photo by name. If this copy of the site does not hold it yet, it is fetched from where it was uploaded. */
export function Picture({ name, alt, className = '', eager }: { name: string; alt: string; className?: string; eager?: boolean }) {
  const places = [`/photos/${name}.jpg`, API !== null && `${API}/api/photos/${name}.jpg`, PHOTO_BACKUP && `${PHOTO_BACKUP}/${name}.jpg`].filter(Boolean) as string[];
  const [failed, setFailed] = useState({ name, n: 0 }), n = failed.name === name ? failed.n : 0;
  return <img key={places[n]} src={places[n]} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" draggable={false} className={`bg-raise object-cover ${className}`} onError={() => { if (n < places.length - 1) setFailed({ name, n: n + 1 }); }} />;
}
/** A round portrait, or a plain figure until there is a photo. */
export function Face({ name, alt = '', className = '' }: { name: string; alt?: string; className?: string }) {
  if (name) return <Picture name={name} alt={alt} className={`aspect-square rounded-full ${className}`} />;
  return <svg viewBox="0 0 80 80" aria-hidden="true" className={`rounded-full bg-raise fill-muted/55 ${className}`}><circle cx="40" cy="32" r="13" /><path d="M10 84c2-22 14-33 30-33s28 11 30 33Z" /></svg>;
}
export function Tabs<T extends string>({ label, tabs, value, onChange }: { label: string; tabs: readonly (readonly [T, string])[]; value: T; onChange: (v: T) => void }) {
  return <div role="group" aria-label={label} className="mb-8 flex gap-7">{tabs.map(([k, t]) => <button key={k} type="button" aria-pressed={k === value} onClick={() => onChange(k)} className="min-h-11 min-w-11 border-b-2 border-transparent py-1.5 text-xl whitespace-nowrap text-muted hover:text-ink aria-pressed:border-ink aria-pressed:text-ink">{t}</button>)}</div>;
}
