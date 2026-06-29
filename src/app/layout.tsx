import type { Metadata } from 'next';
import '@/styles/globals.css';
import ScrollToTop from '@/components/ScrollToTop';
import { localeProxy } from '@/lib/proxy';
import { Outfit } from 'next/font/google';

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-sans',
  display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
  const title = await localeProxy.translate('seo.title', 'Melting Host - Best Fast Web Hosting & Premium Site Builder (Trial Period)');
  const description = await localeProxy.translate('seo.description', 'Looking for the best web hosting with a free site builder? Melting Host offers ultra-fast cloud hosting plans, free website migration, premium WordPress themes, domain registration, and commercial SecureTrust SSL certificates.');
  const keywords = await localeProxy.translate('seo.keywords', 'fast web hosting, best hosting prices, trial hosting, free website builder, free website migration, wordpress hosting, securetrust ssl, domain registration, melting host');

  return {
    title,
    description,
    keywords,
    metadataBase: new URL('https://meltinghost.com'),
    alternates: {
      canonical: '/',
    },
    openGraph: {
      title,
      description,
      url: 'https://meltinghost.com',
      siteName: 'Melting Host',
      locale: 'en_US',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
    icons: {
      icon: [
        { url: '/favicon.png', type: 'image/png' },
        { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
        { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
        { url: '/favicon-48x48.png', sizes: '48x48', type: 'image/png' },
        { url: '/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
        { url: '/favicon-144x144.png', sizes: '144x144', type: 'image/png' },
        { url: '/favicon-192x192.png', sizes: '192x192', type: 'image/png' },
      ],
      shortcut: '/favicon.png',
      apple: [
        { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
      ],
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await localeProxy.getLocale();
  
  return (
    <html lang={locale} className={outfit.variable}>
      <body style={{ backgroundColor: '#07080d', color: '#f3f4f6', margin: 0, padding: 0 }}>
        {children}
        <ScrollToTop />
      </body>
    </html>
  );
}
