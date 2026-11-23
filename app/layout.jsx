import '@/app/tailwind.css';

const desc = 'Learn chip-level smartphone repair from working technicians in Mavelikara, Alappuzha. Diploma, Advanced and Master Diploma in Smart Phone Engg, plus a professional mobile service centre.';

export const metadata = {
  metadataBase: new URL('https://www.militiainstitute.com'),
  title: 'Militia Smartphone Institute | Best Mobile Technician Course in Kerala',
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

export const viewport = { themeColor: '#0B1F3A' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&display=swap" />
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body id="top">
        {children}
      </body>
    </html>
  );
}
