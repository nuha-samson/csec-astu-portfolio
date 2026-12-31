import { Link, useParams } from 'react-router';
import { Blocks } from '@/components/shared/Blocks';
import NotFound from '@/components/shared/NotFound';
import { Rise } from '@/components/shared/PageHead';
import { savedCopy, useContent } from '@/lib/content';
import { parents } from '@/lib/nav';
import { seo } from '@/lib/seo';

const clean = (s?: string) => (s ?? '').replace(/\/$/, '');
export const meta = ({ params }: { params: { '*'?: string } }) => { const p = savedCopy.pages.find((x) => x.slug === clean(params['*'])); return seo(p?.title ?? 'Page not found', p?.intro ?? ''); };

/** A page made in the admin. */
export default function OwnPage() {
  const slug = clean(useParams()['*']), c = useContent(), p = c.pages.find((x) => x.slug === slug);
  if (!p) return <NotFound />;
  const parent = parents(c).find(([h]) => h === p.parent);
  return <article key={p.id}><header className="wrap pt-12 nav:pt-20">{parent && <Link to={parent[0]} className="link">{parent[1]}</Link>}<h1 className="rise mt-5 max-w-[18em]"><Rise text={p.title} /></h1>{p.intro && <p className="lede mt-6 max-w-[42rem]">{p.intro}</p>}</header><Blocks blocks={p.blocks} title={p.title} /></article>;
}
