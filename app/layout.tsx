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
  icons: { icon: { url: '/assets/favicon.svg', type: 'image/svg+xml' } },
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

export const viewport: Viewport = { themeColor: '#0B1F3A' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={outfit.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body id="top">
        {process.env.ANALYTICS_ENABLED === 'true' && <Analytics />}
        <OverlaysProvider>{children}</OverlaysProvider>
      </body>
    </html>
  );
}
