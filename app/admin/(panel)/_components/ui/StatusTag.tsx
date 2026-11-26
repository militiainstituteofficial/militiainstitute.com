import type { ReactNode } from 'react';

type Tone = 'neutral' | 'accent' | 'attention';

const TONES: Record<Tone, string> = {
  neutral: 'bg-lab text-ink border border-line',
  accent: 'bg-mist text-blue-deep',
  attention: 'bg-white text-ink border border-ink/30',
};

export default function StatusTag({
  tone,
  icon,
  children,
}: {
  tone: Tone;
  icon?: boolean;
  children: ReactNode;
}) {
  const showIcon = icon ?? tone === 'attention';
  return (
    <span className={`inline-flex items-center gap-1 rounded-chip px-2 py-0.5 text-xs font-semibold ${TONES[tone]}`}>
      {showIcon && (
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
          <path d="M6 1.5 11 10.5H1L6 1.5Z" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" />
          <path d="M6 5v2.5M6 9v.01" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
        </svg>
      )}
      {children}
    </span>
  );
}
