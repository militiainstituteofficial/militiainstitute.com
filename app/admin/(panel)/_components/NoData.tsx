import EmptyState from '@/app/admin/(panel)/_components/ui/EmptyState';
import { fmtDay } from '@/app/admin/(panel)/_data/range';
import { getFirstEventDate } from '@/app/admin/(panel)/_data/queries';

export default async function NoData() {
  const first = await getFirstEventDate();
  return (
    <EmptyState
      art="chart"
      title="No visits recorded yet for this period"
      hint={first ? `Tracking started on ${fmtDay(first)}.` : 'Tracking starts once the site gets visits.'}
    />
  );
}
