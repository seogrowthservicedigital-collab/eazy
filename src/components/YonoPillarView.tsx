import React from 'react';
import Link from 'next/link';
import { YonoPillarPage } from '@/lib/yono-pillars';
import { INITIAL_GAMES } from '@/lib/games-data';

export default function YonoPillarView({ page }: { page: YonoPillarPage }) {
  const url = `https://eazy-omega.vercel.app/${page.slug}`;

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: page.h1,
    description: page.description,
    mainEntityOfPage: url,
    author: { '@type': 'Organization', name: 'EazyEarning' },
    publisher: { '@type': 'Organization', name: 'EazyEarning' },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://eazy-omega.vercel.app/' },
      { '@type': 'ListItem', position: 2, name: page.primaryKeyword, item: url },
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: page.faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  return (
    <article className="max-w-3xl mx-auto px-4 py-6 space-y-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <nav className="text-xs text-sky-200 flex gap-2">
        <Link href="/" className="hover:text-[#FFD400]">Home</Link>
        <span>/</span>
        <span className="text-[#FFD400] font-bold">{page.primaryKeyword}</span>
      </nav>

      <header className="bg-[#2B5D8C] border border-white/15 rounded-2xl p-6 space-y-3">
        <div className="inline-block bg-[#FFD400] text-[#1A365D] text-[10px] font-black px-2.5 py-1 rounded-full uppercase">
          {page.primaryKeyword} • Official Information Guide
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-white">{page.h1}</h1>
        <p className="text-sm text-sky-100 leading-relaxed">{page.intro}</p>
        <div className="flex flex-wrap gap-2 pt-2">
          {page.relatedLinks.map((rl) => (
            <Link
              key={rl.href}
              href={rl.href}
              className="bg-[#1E476D] hover:bg-[#3C8AED] border border-white/15 text-xs font-bold px-3.5 py-1.5 rounded-full"
            >
              {rl.label}
            </Link>
          ))}
        </div>
      </header>

      <div className="bg-[#2B5D8C] border border-white/15 rounded-2xl p-6 space-y-6">
        {page.sections.map((sec, idx) => (
          <section key={idx} className="space-y-2.5">
            <h2 className="text-lg font-extrabold text-[#FFD400]">{sec.h2}</h2>
            {sec.body.map((p, pIdx) => (
              <p key={pIdx} className="text-sm text-sky-100 leading-relaxed">
                {p}
              </p>
            ))}
          </section>
        ))}

        {/* Quick Reference Table */}
        <section className="space-y-2">
          <h2 className="text-lg font-extrabold text-[#FFD400]">
            Platform &amp; Compatibility Overview ({page.primaryKeyword})
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border border-white/15 rounded-xl overflow-hidden">
              <thead className="bg-[#1E476D] text-[#FFD400] uppercase">
                <tr>
                  <th className="p-3">Category</th>
                  <th className="p-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                <tr>
                  <td className="p-3 font-bold">Primary Topic</td>
                  <td className="p-3">{page.primaryKeyword}</td>
                </tr>
                <tr>
                  <td className="p-3 font-bold">Related Searches</td>
                  <td className="p-3">{page.secondaryKeywords.join(', ')}</td>
                </tr>
                <tr>
                  <td className="p-3 font-bold">Supported Devices</td>
                  <td className="p-3">Android 8.0+, iOS Safari, Desktop Chrome/Edge</td>
                </tr>
                <tr>
                  <td className="p-3 font-bold">SBI Banking Affiliation</td>
                  <td className="p-3">None — Unrelated to YONO SBI or YONO Lite banking apps</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* FAQs */}
        <section className="space-y-3">
          <h2 className="text-lg font-extrabold text-[#FFD400]">Frequently Asked Questions</h2>
          <div className="space-y-2.5">
            {page.faqs.map((f, i) => (
              <div key={i} className="bg-[#1E476D] border border-white/10 rounded-xl p-4 space-y-1">
                <h3 className="font-bold text-sm text-white">{f.q}</h3>
                <p className="text-xs text-sky-100 leading-relaxed">{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Internal Links */}
        <section className="pt-4 border-t border-white/15 space-y-2">
          <h3 className="font-bold text-sm text-white">Explore All Skill Games on EazyEarning</h3>
          <div className="flex flex-wrap gap-2 text-xs">
            {INITIAL_GAMES.slice(0, 8).map((g) => (
              <Link key={g.slug} href={`/${g.slug}`} className="bg-white/10 hover:bg-white/20 px-3 py-1 rounded-full">
                {g.name}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </article>
  );
}
