import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'జ్ఞాన బోధ - హీడెల్‌బర్గ్ కాటెకిజమ్',
    short_name: 'జ్ఞాన బోధ',
    description: 'హీడెల్‌బర్గ్ కాటెకిజమ్ (Heidelberg Catechism) - తెలుగు అనువాదం',
    start_url: '/',
    display: 'standalone',
    background_color: '#f8fafc',
    theme_color: '#36587d',
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  }
}
