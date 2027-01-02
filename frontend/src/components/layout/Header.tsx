import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { LuChevronDown } from 'react-icons/lu';
import { Button } from '@/components/ui';
import { useContent } from '@/lib/content';
import { navigation, type NavItem } from '@/lib/nav';
import { Logo } from './Logo';
import { ThemeButton } from './ThemeButton';

const here = (n: NavItem, path: string) => n.href === path || n.items.some(([, h]) => h === path);

function DesktopItem({ item, path }: { item: NavItem; path: string }) {
  const [open, setOpen] = useState(false), [shut, setShut] = useState(false), box = useRef<HTMLLIElement>(null), current = here(item, path);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); box.current?.querySelector<HTMLElement>('button, a')?.focus(); } };
    addEventListener('pointerdown', away); addEventListener('keydown', key);
    return () => { removeEventListener('pointerdown', away); removeEventListener('keydown', key); };
  }, [open]);
  // With a mouse, a list goes away by itself when the pointer leaves it or something in it is clicked.
  const leave = (e: { pointerType: string }) => { if (e.pointerType === 'mouse') { setOpen(false); setShut(false); } }, done = () => { setOpen(false); setShut(true); };
  const look = `flex items-center gap-1.5 px-3 py-3.5 text-[.95rem] hover:text-accent xl:px-4 ${current ? 'text-accent' : ''}`;
  const list = item.items.length > 0 && <ul className="min-w-60 border-t border-accent bg-bg py-2 shadow-[0_24px_50px_rgb(0_10_40/.12)]">{item.items.map(([l, h]) => <li key={h}><Link to={h} onClick={done} aria-current={h === path ? 'page' : undefined} className="block px-4 py-2 hover:text-accent aria-[current=page]:text-accent">{l}</Link></li>)}</ul>;
  // A page opens on click and shows its parts on hover. Divisions and Community only open their list.
  if (item.href) return <li className="group relative" onPointerLeave={leave} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setShut(false); }}><Link to={item.href} onClick={done} aria-current={item.href === path ? 'page' : undefined} className={look}>{item.label}</Link>{list && <div className={`invisible absolute top-full left-0 opacity-0 transition-opacity ${shut ? '' : 'group-hover:visible group-hover:opacity-100 group-has-[:focus-visible]:visible group-has-[:focus-visible]:opacity-100'}`}>{list}</div>}</li>;
  return <li ref={box} className="relative" onPointerLeave={leave}><button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={look}>{item.label}<LuChevronDown aria-hidden className={`transition-transform ${open ? 'rotate-180' : ''}`} /></button>{open && <div className="absolute top-full left-0">{list}</div>}</li>;
}

export function Header() {
  const c = useContent(), items = navigation(c), { pathname, hash } = useLocation(), path = pathname.replace(/(.)\/$/, '$1');
  const [scrolled, setScrolled] = useState(false), [away, setAway] = useState(false), [menu, setMenu] = useState(false);
  // The menu leaves while someone scrolls down, and comes back when they scroll up a little.
  useEffect(() => { let last = scrollY; const s = () => { const y = scrollY; setScrolled(y > 24); if (y < 80) setAway(false); else if (Math.abs(y - last) > 8) setAway(y > last); else return; last = y; }; s(); addEventListener('scroll', s, { passive: true }); return () => removeEventListener('scroll', s); }, []);
  useEffect(() => setMenu(false), [path, hash]);
  useEffect(() => {
    document.body.style.overflow = menu ? 'hidden' : '';
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenu(false); };
    addEventListener('keydown', key); return () => { removeEventListener('keydown', key); document.body.style.overflow = ''; };
  }, [menu]);
  return (
    <header className={`sticky top-0 z-30 transition-[translate,background-color] duration-300 has-[:focus-visible]:translate-y-0 ${away && !menu ? '-translate-y-full' : ''} ${menu ? 'bg-bg' : scrolled ? 'bg-(--glass) backdrop-blur-lg' : ''}`}>
      <a href="#main" className="absolute -left-full z-50 bg-btn px-4 py-3 text-btn-ink focus:top-4 focus:left-4">Skip to the content</a>
      <div className="wrap grid h-19 grid-cols-[1fr_auto] items-center nav:grid-cols-[1fr_auto_1fr]">
        <Link to="/" className="w-fit" aria-label="CSEC ASTU, home"><Logo className="w-12" /></Link>
        <nav aria-label="Main" className="hidden nav:block"><ul className="flex">{items.map((n) => <DesktopItem key={n.label} item={n} path={path} />)}</ul></nav>
        <div className="flex items-center justify-end gap-3"><ThemeButton /><Button href="/partner" className="hidden px-4.5 py-3 text-base whitespace-nowrap nav:inline-block">Partner with us</Button>
          <button type="button" aria-expanded={menu} aria-controls="menu" onClick={() => setMenu(!menu)} className="min-h-11 pl-2 font-medium nav:hidden">{menu ? 'Close' : 'Menu'}</button></div>
      </div>
      {menu && <nav id="menu" aria-label="Main" className="wrap absolute inset-x-0 top-full h-[calc(100dvh-4.75rem)] overflow-y-auto bg-bg pt-4 pb-10 nav:hidden">
        <ul>{items.map((n) => <li key={n.label} className="border-b border-line">{n.href
          ? <Link to={n.href} onClick={() => setMenu(false)} className="block py-4 text-[1.7rem] leading-tight font-light tracking-tight">{n.label}</Link>
          : <details><summary className="flex list-none items-center justify-between py-4 text-[1.7rem] leading-tight font-light tracking-tight [&::-webkit-details-marker]:hidden">{n.label}<LuChevronDown aria-hidden className="size-6" /></summary><ul className="pb-4">{n.items.map(([l, h]) => <li key={h}><Link to={h} onClick={() => setMenu(false)} className="block py-2.5 text-lg text-muted">{l}</Link></li>)}</ul></details>}</li>)}</ul>
        <Button href="/partner" className="mt-8 w-full">Partner with us</Button>
      </nav>}
    </header>
  );
}
