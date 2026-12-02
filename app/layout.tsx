import type { Metadata, Viewport } from 'next';
import { Inter, Sora } from 'next/font/google';
import type { ReactNode } from 'react';
import { BRAND, common, site } from '@/data/site';
import './globals.css';
import './entry-gate.css';

const sora = Sora({ subsets: ['latin'], variable: '--font-sora', display: 'swap' });
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#022f71' };

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: '%s | ' + BRAND },
  description: site.description,
  openGraph: { type: 'website', siteName: BRAND, locale: 'en_IN', title: site.title, description: site.description },
  twitter: { card: 'summary_large_image', site: '@EasyRecruitz', title: site.title, description: site.description, images: ['/opengraph-image'] },
  appleWebApp: { title: BRAND, capable: true },
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/icon.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon.ico', sizes: 'any' },
    ],
    apple: [
      { url: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  manifest: '/manifest.webmanifest',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en-IN" className={sora.variable + ' ' + inter.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
    <body id="top">
      <a href="#main-content" className="skip-link">{common.skip}</a>
      {children}
    </body>
  </html>;
}
