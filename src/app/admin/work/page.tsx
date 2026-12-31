import { ListEditor } from '@/components/admin/ListEditor';
import { Screen } from '@/components/admin/Screen';
import { box } from '@/components/admin/Fields';
import { useAdmin } from '@/lib/admin';
export default function WorkAdmin() {
  const { draft, change } = useAdmin();
  return <Screen title="Our work" tabs={[
    ['achievements', 'Achievements', <><label className="mb-8 block max-w-md font-medium">Which win shows first on the home page?<select value={draft.settings.topAchievement} onChange={(e) => change((d) => { d.settings.topAchievement = e.target.value; })} className={box}><option value="">None</option>{draft.achievements.map((a) => <option key={a.id} value={a.id}>{a.title || 'No name yet'}</option>)}</select></label><ListEditor list="achievements" /></>],
    ['projects', 'Projects', <ListEditor list="projects" />],
    ['divisionWork', 'Division work', <ListEditor list="divisionWork" note="Shows on each division's own page." />],
  ]} />;
}
