import Lenis from 'lenis';
import { useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router';
import { Footer, SponsorBand } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { useContent } from '@/lib/content';

/** Weighted scrolling with a mouse wheel; touch keeps its own feel. */
function useSmoothScroll() {
  useEffect(() => {
    if (!matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return;
    const l = new Lenis({ lerp: 0.12, autoRaf: true }); return () => l.destroy();
  }, []);
}
/** Links to every page made in the admin that belongs to this one. */
function MorePages({ path }: { path: string }) {
  const mine = useContent().pages.filter((p) => p.parent === path);
  if (!mine.length) return null;
  return <nav aria-label="More pages" className="wrap section"><ul className="border-t border-line">{mine.map((p) => <li key={p.id} className="border-b border-line"><Link to={`/${p.slug}`} className="grid gap-x-12 gap-y-1 py-6 hover:text-accent nav:grid-cols-[1fr_1.4fr]"><h3 className="text-2xl font-light">{p.title}</h3><p className="text-muted">{p.intro}</p></Link></li>)}</ul></nav>;
}
export default function SiteLayout() {
  useSmoothScroll();
  const path = useLocation().pathname.replace(/(.)\/$/, '$1'), ask = path !== '/partner';
  return <><Header /><main id="main"><Outlet /><MorePages path={path} />{ask && <SponsorBand />}</main><Footer joined={ask} /></>;
}
