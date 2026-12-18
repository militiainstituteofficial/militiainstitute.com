import type { ReactNode } from 'react';
import { CARD } from '@/app/admin/(panel)/_components/ui/styles';

export default function SectionCard({
  id,
  title,
  description,
  action,
  children,
  className = '',
}: {
  id: string;
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section aria-labelledby={id} className={`${CARD} p-5 sm:p-6 ${className}`}>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h2 id={id} className="text-base font-semibold text-ink">{title}</h2>
          {description && <p className="mt-1 text-sm text-body">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
