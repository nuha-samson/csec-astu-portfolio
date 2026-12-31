import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { LuBuilding2, LuCalendarDays, LuEllipsis, LuFileText, LuHouse, LuMail, LuTrophy, LuUsers } from 'react-icons/lu';
import { PublishButton } from '@/components/admin/PublishButton';
import { Logo } from '@/components/layout/Logo';
import { ThemeButton } from '@/components/layout/ThemeButton';
import { AdminProvider, useAdmin } from '@/lib/admin';

export const meta = () => [{ title: 'Admin | CSEC ASTU' }, { name: 'robots', content: 'noindex' }];
const MENU = [['/admin', 'Home', LuHouse], ['/admin/messages', 'Messages', LuMail], ['/admin/events', 'Events and photos', LuCalendarDays], ['/admin/work', 'Our work', LuTrophy], ['/admin/people', 'People', LuUsers], ['/admin/divisions', 'Divisions', LuBuilding2], ['/admin/pages', 'Pages', LuFileText]] as const;

/** On a phone the menu sits at the bottom, within reach of the thumb. */
function PhoneMenu() {
  const [more, setMore] = useState(false), { pathname, search } = useLocation(), rest = MENU.slice(4), item = 'flex min-h-16 w-full flex-col items-center justify-center gap-1 text-[.8rem] aria-[current=page]:text-accent';
  useEffect(() => setMore(false), [pathname, search]);
  return (
    <nav aria-label="Admin" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg pb-[env(safe-area-inset-bottom)] nav:hidden">
      {more && <ul className="border-b border-line">{rest.map(([h, t, Icon]) => <li key={h}><NavLink to={h} className="flex min-h-14 items-center gap-4 px-6 aria-[current=page]:text-accent"><Icon aria-hidden className="size-5" />{t}</NavLink></li>)}<li><a href="/" target="_blank" className="flex min-h-14 items-center gap-4 px-6"><LuHouse aria-hidden className="size-5" />Open the website</a></li></ul>}
      <ul className="grid grid-cols-5">{MENU.slice(0, 4).map(([h, t, Icon]) => <li key={h}><NavLink to={h} end={h === '/admin'} className={item}><Icon aria-hidden className="size-6" />{t.split(' ')[0] === 'Our' ? 'Work' : t.split(' ')[0]}</NavLink></li>)}<li><button type="button" aria-expanded={more} onClick={() => setMore(!more)} className={`${item} ${more || rest.some(([h]) => pathname.startsWith(h)) ? 'text-accent' : ''}`}><LuEllipsis aria-hidden className="size-6" />More</button></li></ul>
    </nav>
  );
}
function Frame() {
  const { mode, status, bad } = useAdmin();
  return (
    <div className="grid min-h-svh grid-rows-[auto_1fr] nav:grid-cols-[15rem_1fr]">
      <header className="sticky top-0 z-20 flex min-h-19 items-center gap-x-4 border-b border-line bg-bg px-4 nav:col-span-2 nav:px-7"><Link to="/admin" aria-label="Admin home" className="nav:w-48"><Logo className="w-11" /></Link><p role="status" className={`mr-auto text-[.95rem] ${bad ? 'text-bad' : 'text-muted'}`}>{status}</p><a href="/" target="_blank" className="link hidden sm:block">Open the website</a><ThemeButton /><PublishButton /></header>
      <nav aria-label="Admin" className="sticky top-19 hidden h-[calc(100svh-4.75rem)] border-r border-line py-4 nav:block"><ul>{MENU.map(([h, t, Icon]) => <li key={h}><NavLink to={h} end={h === '/admin'} className="flex min-h-12 items-center gap-3 px-7 whitespace-nowrap hover:text-accent aria-[current=page]:bg-btn aria-[current=page]:text-btn-ink"><Icon aria-hidden className="size-5 shrink-0" />{t}</NavLink></li>)}</ul></nav>
      <main className="min-w-0 px-4 pt-8 pb-32 nav:px-10 nav:pb-20">{mode === 'demo' && <p className="mb-8 border-l-2 border-accent pl-4">This is a demo. Try anything you like: your changes stay in this browser, and the website does not change.</p>}{mode === 'loading' ? <p className="text-muted">Opening…</p> : <Outlet />}</main><PhoneMenu />
    </div>
  );
}
export default function AdminLayout() { return <AdminProvider><Frame /></AdminProvider>; }
