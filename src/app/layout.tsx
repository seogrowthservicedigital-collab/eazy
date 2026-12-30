import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Roboto } from 'next/font/google';
import './globals.css';
import { AppProvider } from '@/context/AppContext';
import AppShell from '@/components/AppShell';

const roboto = Roboto({
  subsets: ['latin'],
  weight: ['300', '400', '500', '700', '900'],
  variable: '--font-roboto',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://eazyearning.com'),
  title: 'YONO Games, YONO Rummy & Skill Games | EazyEarning',
  description:
    'Play YONO Rummy, Teen Patti Master, All YONO Games & skill tournaments on EazyEarning. Instant UPI, Paytm & PayPal payouts in India & Worldwide.',
  robots: {
    index: true,
    follow: true,
  },
  keywords: [
    'eazyearning',
    'eazyearning.com',
    'YONO Games',
    'YONO Rummy',
    'All YONO Games',
    'Teen Patti Master',
    'skill games India',
  ],
  alternates: {
    canonical: 'https://eazyearning.com/',
  },
  openGraph: {
    type: 'website',
    url: 'https://eazyearning.com/',
    siteName: 'EazyEarning',
    title: 'YONO Games, YONO Rummy & Skill Games | EazyEarning',
    description:
      'Play YONO Rummy, Teen Patti Master, All YONO Games & skill tournaments on EazyEarning.',
    images: [{ url: 'https://eazyearning.com/favicon.ico', width: 512, height: 512, alt: 'EazyEarning Logo' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'YONO Games, YONO Rummy & Skill Games | EazyEarning',
    description:
      'Play YONO Rummy, Teen Patti Master, All YONO Games & skill tournaments on EazyEarning.',
    images: ['https://eazyearning.com/favicon.ico'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const siteSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        name: 'EazyEarning',
        url: 'https://eazyearning.com/',
      },
      {
        '@type': 'WebSite',
        name: 'EazyEarning',
        url: 'https://eazyearning.com/',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://eazyearning.com/' },
          { '@type': 'ListItem', position: 2, name: 'All YONO Games', item: 'https://eazyearning.com/yono-games' },
        ],
      },
    ],
  };

  return (
    <html lang="en" className={roboto.variable}>
      <body className="font-sans antialiased bg-[#22527D] text-white">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteSchema) }} />
        <AppProvider>
          <Suspense fallback={null}>
            <AppShell>{children}</AppShell>
          </Suspense>
        </AppProvider>
      </body>
    </html>
  );
}
