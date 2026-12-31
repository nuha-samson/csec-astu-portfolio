import { ListEditor } from '@/components/admin/ListEditor';
import { Screen } from '@/components/admin/Screen';
export default function DivisionsAdmin() { return <Screen title="Divisions" tabs={[['divisions', 'Divisions', <ListEditor list="divisions" note="Open a division to change its logo, words or photo." />]]} />; }
