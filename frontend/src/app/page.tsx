import { Link } from 'react-router';
import { AchievementSlider } from '@/components/home/AchievementSlider';
import { Divisions } from '@/components/home/Divisions';
import { Etcpc } from '@/components/home/Etcpc';
import { Hero } from '@/components/home/Hero';
import { Events } from '@/components/shared/Events';
import { AlumniList } from '@/components/shared/People';
import { Life } from '@/components/shared/Life';
import { Section } from '@/components/shared/Section';
import { useContent } from '@/lib/content';
import { seo } from '@/lib/seo';

export const meta = () => seo('CSEC ASTU', 'Student engineers at Adama Science and Technology University, Ethiopia. See their projects and contest results, and sponsor or partner with the club.');

export default function Home() {
  const c = useContent();
  return (
    <>
      <Hero />
      <Etcpc />
      <Section id="work" title="What our members have won" note={<Link to="/work" className="link text-ink">See all our work</Link>}><AchievementSlider items={c.achievements} /></Section>
      <Divisions />
      <Life image={c.people.image} alt={c.people.alt} />
      <Section title="Where our members go next" note={<Link to="/community/alumni" className="link text-ink">See all alumni</Link>}><AlumniList items={c.alumni.slice(0, 2)} /></Section>
      <Section title="Events" note={<Link to="/events" className="link text-ink">See all events</Link>}><Events limit={3} /></Section>
    </>
  );
}
