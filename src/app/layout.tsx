import type {Metadata, Viewport} from 'next';
import './globals.css';
import { FirebaseClientProvider } from '@/firebase';
import { Toaster } from '@/components/ui/toaster';
import { PWAInstallPrompt } from '@/components/pwa-install-prompt';
import Script from 'next/script';

export const metadata: Metadata = {
  title: 'జ్ఞాన బోధ - హీడెల్‌బర్గ్ కాటెకిజమ్',
  description: 'హీడెల్‌బర్గ్ కాటెకిజమ్ (Heidelberg Catechism) తెలుగు అనువాదం. జీవితంలోను, మరణంలోను మనకు ఉన్న ఏకైక ఆదరణ.',
  keywords: ['Heidelberg Catechism', 'Telugu', 'Christian', 'Reformed', 'Bible', 'జ్ఞాన బోధ'],
  authors: [{ name: 'Gnaana Bodha Team' }],
  openGraph: {
    title: 'జ్ఞాన బోధ - హీడెల్‌బర్గ్ కాటెకిజమ్',
    description: 'హీడెల్‌బర్గ్ కాటెకిజమ్ తెలుగు అనువాదం',
    type: 'website',
    locale: 'te_IN',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'జ్ఞాన బోధ',
  },
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: '#36587d',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="te">
      <head>
        <meta charSet="utf-8" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Gidugu&family=Mandali&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body antialiased selection:bg-accent selection:text-accent-foreground bg-background">
        <FirebaseClientProvider>
          {children}
          <Toaster />
          <PWAInstallPrompt />
        </FirebaseClientProvider>
        
        <Script id="register-sw" strategy="afterInteractive">
          {`
            if ('serviceWorker' in navigator) {
              window.addEventListener('load', function() {
                navigator.serviceWorker.register('/sw.js').then(
                  function(registration) {
                    console.log('Service Worker registered');
                  },
                  function(err) {
                    console.log('Service Worker failed', err);
                  }
                );
              });
            }
          `}
        </Script>
      </body>
    </html>
  );
}