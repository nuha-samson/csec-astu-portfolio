import { Button } from '@/components/ui';
import { PageHead } from './PageHead';
export default function NotFound() { return <PageHead title="This page doesn't exist" text="The link may be old or mistyped. Use the menu above, or start from the home page." shape="divisions"><Button href="/">Go to the home page</Button></PageHead>; }
