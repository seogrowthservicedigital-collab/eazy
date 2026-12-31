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
  title: 'Win Real Money Playing Skill Games Online | India & Worldwide | EazyEarning',
  description:
    'Play 11 skill-based games online on EazyEarning (eazyearning.com) in India & Worldwide. Win real cash prizes in Solitaire, Rummy, Pool, Bingo, Bubble Shooter & more with instant UPI, Paytm, PayPal & Bank payouts.',
  keywords: [
    'eazyearning',
    'eazyearning.com',
    'skill games',
    'win real money online India',
    'play games earn money UPI',
    'online rummy cash',
    'solitaire cash tournament',
    'worldwide skill gaming',
  ],
  alternates: {
    canonical: 'https://eazyearning.com',
  },
  openGraph: {
    type: 'website',
    url: 'https://eazyearning.com',
    siteName: 'EazyEarning',
    title: 'Win Real Money Playing Skill Games Online | EazyEarning',
    description:
      'Compete in 11 skill games on eazyearning.com and win real cash prizes in India & Worldwide.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Win Real Money Playing Skill Games Online | EazyEarning',
    description:
      'Play 11 skill-based games on eazyearning.com with instant UPI, Paytm, PayPal & Bank payouts.',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={roboto.variable}>
      <body className="font-sans antialiased bg-[#22527D] text-white">
        <AppProvider>
          <Suspense fallback={null}>
            <AppShell>{children}</AppShell>
          </Suspense>
        </AppProvider>
      </body>
    </html>
  );
}
