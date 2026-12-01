import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Outfit } from 'next/font/google';
import '@/app/tailwind.css';
import Analytics from '@/app/components/Analytics';
import { OverlaysProvider } from '@/app/components/Overlays';

const outfit = Outfit({ subsets: ['latin'], weight: ['400', '500', '600', '700'], display: 'swap', variable: '--font-outfit' });

const desc = 'Learn chip-level smartphone repair from working technicians in Mavelikara, Alappuzha. Diploma, Advanced and Master Diploma in Smart Phone Engg, plus a professional mobile service centre.';

export const metadata: Metadata = {
  metadataBase: new URL('https://www.militiainstitute.com'),
  title: { default: 'Militia Smartphone Institute | Best Mobile Technician Course in Kerala', template: '%s | Militia Smartphone Institute' },
  description: desc,
  icons: { icon: { url: '/assets/icon.png', type: 'image/png' }, apple: '/assets/apple-icon.png' },
  openGraph: {
    type: 'website',
    siteName: 'Militia Smartphone Institute',
    title: 'Best Mobile Technician Course in Kerala | Militia',
    description: 'Mobile technician training and smartphone service centre in Mavelikara, Alappuzha.',
    url: '/',
    images: ['/assets/hero-institution.webp'],
  },
  twitter: { card: 'summary_large_image' },
};

// Boot splash stays until window load (eager images done) and at least 2s since navigation start; capped at 8s so a stuck image can't trap the page.
const BOOT = "var d=document.documentElement;d.classList.add('js');var f=function(){d.classList.add('loaded')};addEventListener('load',function(){setTimeout(f,2000-performance.now())});setTimeout(f,8000)";

export const viewport: Viewport = { themeColor: '#0C2630' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={outfit.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      </head>
      <body id="top">
        <div className="splash splash--boot" aria-hidden="true">
          <object data="/assets/loader.svg" type="image/svg+xml" className="splash__mark" aria-hidden="true" tabIndex={-1} />
        </div>
        {process.env.ANALYTICS_ENABLED === 'true' && <Analytics />}
        <OverlaysProvider>{children}</OverlaysProvider>
      </body>
    </html>
  );
}
