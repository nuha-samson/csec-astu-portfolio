import { Albums } from '@/components/shared/Albums';
import { PageHead } from '@/components/shared/PageHead';
import { seo } from '@/lib/seo';

export const meta = () => seo('Gallery', 'Photos from CSEC ASTU contests, sessions and labs.');
export default function Gallery() { return <><PageHead title="Gallery" text="Slide through the albums, then open one to see its photos." /><Albums /></>; }
