import type { Metadata } from 'next';
import YonoPillarView from '@/components/YonoPillarView';
import { getPillarBySlug } from '@/lib/yono-pillars';

const page = getPillarBySlug('yono-games-download')!;

export const metadata: Metadata = {
  title: page.title,
  description: page.description,
  keywords: [page.primaryKeyword, ...page.secondaryKeywords],
  alternates: { canonical: `https://eazy-omega.vercel.app/${page.slug}` },
  openGraph: { title: page.title, description: page.description, url: `https://eazy-omega.vercel.app/${page.slug}` },
  twitter: { card: 'summary_large_image', title: page.title, description: page.description },
};

export default function Page() {
  return <YonoPillarView page={page} />;
}
