import { LuArrowRight } from 'react-icons/lu';
import { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { PageHead } from '@/components/shared/PageHead';
import { Picture } from '@/components/ui';
import { seo } from '@/lib/seo';

export const meta = () => seo('Community', 'Stories from CSEC ASTU members and alumni, life at the club, and photos.');
const PARTS = [
  ['stories', 'Impact stories', 'What members won and built, and what the people around them say.', 'dev-winners'],
  ['alumni', 'Alumni', 'Where our members went after ASTU.', 'group'],
  ['gallery', 'Gallery', 'Photos from contests, sessions and labs.', 'session'],
  ['life', 'Life at the club', 'Game nights, seminars and sessions.', 'chain-pizza'],
] as const;

export default function Community() {
  const { hash } = useLocation(), go = useNavigate(), part = PARTS.find(([id]) => `#${id}` === hash);
  // These used to be parts of this page, so older links still arrive in the right place.
  useEffect(() => { if (part) go(`/community/${part[0]}`, { replace: true }); }, [part, go]);
  return (
    <>
      <PageHead title="Our members and alumni" text="What they did at the club, and where they work now." />
      <ul className="wrap mt-14 grid gap-x-8 gap-y-12 sm:grid-cols-2 nav:mt-20 nav:grid-cols-4">{PARTS.map(([id, title, text, image]) => <li key={id}><Link to={`/community/${id}`} className="group block"><span className="block overflow-hidden"><Picture name={image} alt="" className="aspect-[4/3] w-full transition duration-700 group-hover:scale-104" /></span><h2 className="mt-5 flex items-center gap-3 text-[1.5rem] group-hover:text-accent">{title}<LuArrowRight aria-hidden className="size-5 transition-transform group-hover:translate-x-1" /></h2><p className="mt-2 max-w-sm text-muted">{text}</p></Link></li>)}</ul>
    </>
  );
}
