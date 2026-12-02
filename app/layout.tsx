import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Outfit } from 'next/font/google';
import '@/app/tailwind.css';
import Analytics from '@/app/components/Analytics';
import { OverlaysProvider } from '@/app/components/Overlays';
import { SITE, org } from '@/app/data';

const outfit = Outfit({ subsets: ['latin'], weight: ['400', '500', '600', '700'], display: 'swap', variable: '--font-outfit' });

const desc = 'Learn chip-level smartphone repair from working technicians in Mavelikara, Alappuzha. Diploma, Advanced and Master Diploma in Smart Phone Engg, plus a professional mobile service centre.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: `${org.name} | Best Mobile Technician Course in Kerala`, template: `%s | ${org.name}` },
  description: desc,
  icons: { icon: { url: '/assets/icon.png', type: 'image/png' }, apple: '/assets/apple-icon.png' },
  openGraph: {
    type: 'website',
    siteName: org.name,
    title: 'Best Mobile Technician Course in Kerala | Militia',
    description: 'Mobile technician training and smartphone service centre in Mavelikara, Alappuzha.',
    url: '/',
    images: ['/assets/hero-institution.webp'],
  },
  twitter: { card: 'summary_large_image' },
};

// Also marks <html> when the announcement bar was dismissed this session, so CSS hides it before first paint (no flash).
// Boot splash (skipped on /admin) stays until window load (eager images done) and at least 2s since navigation start; capped at 8s so a stuck image can't trap the page.
const BOOT = "var d=document.documentElement;d.classList.add('js');var f=function(){d.classList.add('loaded')};location.pathname.indexOf('/admin')==0&&f();addEventListener('load',function(){setTimeout(f,2000-performance.now())});setTimeout(f,8000);try{sessionStorage.getItem('militia-announce')=='1'&&d.classList.add('announce-off')}catch(e){}";

export const viewport: Viewport = { themeColor: '#0C2630' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={outfit.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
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
