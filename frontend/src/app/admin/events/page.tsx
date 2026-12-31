import { ListEditor } from '@/components/admin/ListEditor';
import { Screen } from '@/components/admin/Screen';
import { Link } from 'react-router';
export default function EventsAdmin() {
  return <Screen title="Events and photos" tabs={[
    ['events', 'Events', <><ListEditor list="events" note="Past events move to the Past list by themselves." /><p className="mt-6 text-muted">Does the club have a Google Calendar? <Link to="/admin/edit/settings/text" className="link text-ink">Add its link</Link></p></>],
    ['albums', 'Albums', <ListEditor list="albums" note="Albums show in the Gallery on the Community page." />],
    ['moments', 'Behind the scenes', <ListEditor list="moments" note="Photos with a short story, on Our Journey." />],
  ]} />;
}
