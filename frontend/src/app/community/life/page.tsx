import { Life } from '@/components/shared/Life';
import { PageHead } from '@/components/shared/PageHead';
import { useContent } from '@/lib/content';
import { seo } from '@/lib/seo';

export const meta = () => seo('Life at the club', 'Game nights, seminars and sessions at CSEC ASTU.');
export default function LifePage() {
  const { settings } = useContent();
  return (
    <>
      <PageHead title="Life at the club" text="Building a community of engineers, one project at a time." />
      <Life bare image="chain-pizza" alt="Members together on a terrace under string lights in the evening" />
      <p className="wrap lede mt-16">Want to hear about the next evening? <a href={settings.telegram} target="_blank" rel="noopener" className="link">Follow us on Telegram</a></p>
    </>
  );
}
