import { Events } from '@/components/shared/Events';
import { PageHead } from '@/components/shared/PageHead';
import { Section } from '@/components/shared/Section';
import { seo } from '@/lib/seo';

export const meta = () => seo('Events', 'Contests, talks and practice sessions at CSEC ASTU. Add the next one to your calendar.');
export default function EventsPage() { return <><PageHead title="Events" text="Contests, talks and practice sessions at ASTU." shape="events" /><Section><Events /></Section></>; }
