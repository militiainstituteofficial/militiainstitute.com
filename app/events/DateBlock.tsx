import { dayMonth } from '@/app/events/data';

// Day over month tile; shows [DD] / [Mon] until the event has a real startDate.
export default function DateBlock({ startDate }: { startDate: string | null }) {
  const { day, month } = dayMonth(startDate);
  return (
    <span className="grid h-16 w-16 flex-none place-content-center rounded-btn bg-mist text-center text-blue-deep tabular-nums" aria-hidden="true">
      <span className="text-xl leading-6 font-bold">{day}</span>
      <span className="text-sm leading-5 font-semibold">{month}</span>
    </span>
  );
}
