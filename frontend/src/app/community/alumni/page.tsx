import { PageHead } from '@/components/shared/PageHead';
import { AlumniList } from '@/components/shared/People';
import { Section } from '@/components/shared/Section';
import { useContent } from '@/lib/content';
import { seo } from '@/lib/seo';

export const meta = () => seo('Alumni', 'Where CSEC ASTU members work after they graduate.');
export default function AlumniPage() {
  const { alumni, settings } = useContent();
  return (
    <>
      <PageHead title="Alumni" text="Where our members went after ASTU. We list people only with their permission." />
      <Section><AlumniList items={alumni} /><p className="lede mt-14">Did you study here? <a href={`mailto:${settings.email}?subject=CSEC%20ASTU%20alumni`} className="link">Tell us where you work now</a></p></Section>
    </>
  );
}
