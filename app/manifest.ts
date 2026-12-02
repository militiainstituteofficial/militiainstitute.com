import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Militia Smartphone Institute',
    short_name: 'Militia',
    description: 'Mobile technician training and phone repair service centre in Mavelikara, Alappuzha, Kerala.',
    start_url: '/',
    display: 'standalone',
    theme_color: '#0C2630',
    background_color: '#FFFFFF',
    icons: [
      { src: '/assets/icon.png', sizes: '512x512', type: 'image/png' },
      { src: '/assets/apple-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  };
}
