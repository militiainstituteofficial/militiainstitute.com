import type { ReactNode } from 'react';
import { CARD } from '@/app/admin/(panel)/_components/ui/styles';
import { Spot, type SpotName } from '@/app/admin/(panel)/_components/ui/Illustrations';

export default function EmptyState({ title, hint, action, art = 'inbox' }: { title: string; hint: string; action?: ReactNode; art?: SpotName }) {
  return (
    <div className={`${CARD} flex flex-col items-center gap-3 px-6 py-10 text-center sm:py-12`}>
      <Spot name={art} className="mb-1 w-36 sm:w-40" />
      <p className="text-base font-semibold text-ink">{title}</p>
      <p className="max-w-sm text-sm text-body">{hint}</p>
      {action}
    </div>
  );
}
