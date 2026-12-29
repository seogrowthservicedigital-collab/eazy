import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ALL_SEO_GUIDES, buildGuideSections, getGuideBySlug } from '@/lib/seo-guides';
import { INITIAL_GAMES } from '@/lib/games-data';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) return { title: 'Guide Not Found | EazyEarning' };

  return {
    title: guide.title,
    description: `Complete 3,000+ word guide on ${guide.keyword} at EazyEarning (eazyearning.com). Learn rules, pro strategies, UPI & PayPal payouts, and win real cash playing ${guide.gameName}.`,
    keywords: [guide.keyword, guide.gameName, 'eazyearning.com', 'real money skill games', guide.region],
    alternates: {
      canonical: `https://eazyearning.com/guides/${guide.slug}`,
    },
  };
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) notFound();

  const sections = buildGuideSections(guide);
  const wordCount = sections
    .flatMap((s) => [s.heading, ...s.paragraphs])
    .join(' ')
    .split(/\s+/).length;

  const relatedGuides = ALL_SEO_GUIDES.filter((g) => g.slug !== guide.slug).slice(0, 12);

  return (
    <article className="max-w-3xl mx-auto px-4 py-6 space-y-6">
      <nav className="text-xs text-sky-200 flex flex-wrap gap-1.5">
        <Link href="/" className="hover:text-[#FFD400]">
          Home (eazyearning.com)
        </Link>
        <span>/</span>
        <Link href={`/${guide.gameSlug}`} className="hover:text-[#FFD400]">
          {guide.gameName}
        </Link>
        <span>/</span>
        <span className="text-[#FFD400] font-bold">{guide.keyword}</span>
      </nav>

      <header className="bg-[#2B5D8C] border border-white/15 rounded-2xl p-6 space-y-3">
        <div className="inline-block bg-[#FFD400] text-[#1A365D] text-[10px] font-black px-2.5 py-1 rounded-full uppercase">
          {guide.region} • {wordCount.toLocaleString()}+ Words • Official Guide
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-white leading-tight">{guide.title}</h1>
        <p className="text-sm text-sky-100">
          Master <strong>{guide.keyword}</strong> on{' '}
          <Link href="/" className="text-[#FFD400] underline font-bold">
            eazyearning.com
          </Link>
          . Play{' '}
          <Link href={`/${guide.gameSlug}`} className="text-[#FFD400] underline font-bold">
            {guide.gameName}
          </Link>{' '}
          for free with EazeCoins or enter cash tournaments with instant{' '}
          <Link href="/deposit" className="text-[#FFD400] underline font-bold">
            UPI &amp; PayPal deposits
          </Link>
          .
        </p>
        <div className="flex flex-wrap gap-2 pt-2">
          <Link
            href={`/${guide.gameSlug}`}
            className="bg-[#FFD400] text-[#1A365D] font-black text-xs px-5 py-2.5 rounded-full"
          >
            Play {guide.gameName} Now
          </Link>
          <Link
            href="/deposit"
            className="bg-[#FF7A00] text-white font-black text-xs px-5 py-2.5 rounded-full"
          >
            Claim €30 Bonus
          </Link>
        </div>
      </header>

      <div className="bg-[#2B5D8C] border border-white/15 rounded-2xl p-6 space-y-6">
        {sections.map((sec, idx) => (
          <section key={idx} className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[#FFD400]">{sec.heading}</h2>
            {sec.paragraphs.map((p, pIdx) => (
              <p key={pIdx} className="text-sm text-sky-100 leading-relaxed">
                {p}
              </p>
            ))}
          </section>
        ))}
      </div>

      {/* Internal Hyperlinks Box */}
      <section className="bg-[#1B4266] border border-white/15 rounded-2xl p-5 space-y-4">
        <h2 className="text-base font-black text-white">All Skill Games &amp; Quick Links on eazyearning.com</h2>
        <div className="flex flex-wrap gap-2 text-xs">
          {INITIAL_GAMES.map((g) => (
            <Link
              key={g.slug}
              href={`/${g.slug}`}
              className="bg-[#2B5D8C] hover:bg-[#3C8AED] px-3 py-1.5 rounded-full font-semibold"
            >
              {g.emoji} {g.name}
            </Link>
          ))}
        </div>
        <div className="flex flex-wrap gap-3 text-xs text-[#FFD400] font-bold pt-2 border-t border-white/10">
          <Link href="/deposit" className="hover:underline">Deposit (UPI / Paytm / PayPal)</Link>
          <Link href="/withdraw" className="hover:underline">Withdraw Winnings</Link>
          <Link href="/rewards" className="hover:underline">Rewards &amp; Puzzle Pursuit</Link>
          <Link href="/results" className="hover:underline">Live Results</Link>
          <Link href="/user-verification" className="hover:underline">KYC Verification</Link>
          <Link href="/sitemap.xml" className="hover:underline">XML Sitemap</Link>
        </div>
      </section>

      {/* Related Guides */}
      <section className="bg-[#2B5D8C] border border-white/15 rounded-2xl p-5 space-y-3">
        <h2 className="text-base font-black">Related Rummy &amp; Skill Gaming Guides</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          {relatedGuides.map((rg) => (
            <Link
              key={rg.slug}
              href={`/guides/${rg.slug}`}
              className="bg-[#1E476D] hover:bg-[#235380] p-3 rounded-xl text-sky-100 hover:text-[#FFD400] font-semibold transition"
            >
              {rg.title}
            </Link>
          ))}
        </div>
      </section>
    </article>
  );
}
