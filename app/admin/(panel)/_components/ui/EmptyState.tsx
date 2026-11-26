import type { ReactNode } from 'react';
import { CARD } from '@/app/admin/(panel)/_components/ui/styles';

export default function EmptyState({ title, hint, action }: { title: string; hint: string; action?: ReactNode }) {
  return (
    <div className={`${CARD} flex flex-col items-center gap-3 px-6 py-12 text-center`}>
      <p className="text-base font-semibold text-ink">{title}</p>
      <p className="max-w-sm text-sm text-body">{hint}</p>
      {action}
    </div>
  );
}
