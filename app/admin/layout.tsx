import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Toaster } from 'sileo';

export const metadata: Metadata = {
  title: { default: 'Admin', template: '%s · Admin' },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="admin-root contents">
      {/* Here, not in the panel layout, so a toast survives the move between panel and login (e.g. "Signed out").
          sileo names themes by page colour: "dark" = a white toast. It is painted in SVG, so tailwind.css gives it an outline shadow to stand off the light panel. */}
      <Toaster position="bottom-center" theme="dark" options={{ fill: '#FFFFFF' }} />
      {children}
    </div>
  );
}
