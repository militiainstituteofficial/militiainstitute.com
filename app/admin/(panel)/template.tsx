import type { ReactNode } from 'react';
import PageIntro from '@/app/admin/(panel)/_components/PageIntro';

// Remounts per route so the enter animation (opacity + 8px rise, 0.3s) replays on navigation.
export default function PanelTemplate({ children }: { children: ReactNode }) {
  return (
    <div className="motion-safe:animate-rise">
      <PageIntro />
      {children}
    </div>
  );
}
