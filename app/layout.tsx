import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Outfit } from 'next/font/google';
import '@/app/tailwind.css';
import Analytics from '@/app/components/Analytics';
import { OverlaysProvider } from '@/app/components/Overlays';
import { SITE, org, seoKeywords } from '@/app/data';

const outfit = Outfit({ subsets: ['latin'], weight: ['400', '500', '600', '700'], display: 'swap', variable: '--font-outfit' });

const desc = 'Best smartphone engineering institute in Kerala: chip-level training institute for mobile hardware and software in Mavelikara, Alappuzha. Diploma to Master level.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: `${org.name} | Best Smartphone Engineering Institute in Kerala`, template: '%s | Militia' },
  description: desc,
  keywords: seoKeywords,
  applicationName: org.name,
  icons: { icon: { url: '/assets/icon.png', type: 'image/png' }, apple: '/assets/apple-icon.png' },
  openGraph: {
    type: 'website',
    siteName: org.name,
    title: 'Best Smartphone Engineering Institute in Kerala | Militia',
    description: 'Mobile repairing course in Kerala and smartphone service centre in Mavelikara, Alappuzha.',
    url: '/',
    locale: 'en_IN',
    images: [{ url: '/assets/og.jpg', width: 1200, height: 630, alt: 'Militia institute reception with the illuminated Militia logo' }],
  },
  twitter: { card: 'summary_large_image' },
  // Keeps Search Console ownership carried over from the old site.
  verification: { google: 'GQ6ZY01p3UElK7jpkaKPnEVsTOf2YOTqaSzup4AaubM' },
};

// Also marks <html> when the announcement bar was dismissed this session, so CSS hides it before first paint (no flash).
// Boot splash (skipped on /admin) hides ~300ms after navigation start and never waits for window load, so it can't delay LCP.
const BOOT = "var d=document.documentElement;d.classList.add('js');var f=function(){d.classList.add('loaded')};location.pathname.indexOf('/admin')==0&&f();setTimeout(f,Math.max(0,300-performance.now()));try{sessionStorage.getItem('militia-announce')=='1'&&d.classList.add('announce-off')}catch(e){}";

export const viewport: Viewport = { themeColor: '#0C2630' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={outfit.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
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
