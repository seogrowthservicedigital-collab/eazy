'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Trophy, Users, ChevronDown, ChevronUp, Sparkles, ShieldCheck, Zap } from 'lucide-react';
import { INITIAL_GAMES } from '@/lib/games-data';
import { useApp } from '@/context/AppContext';

interface LeaderRow {
  rank: number;
  id: string;
  username: string;
  totalWonEur: number;
  eazeCoins: number;
  level: number;
}

const TICKER_ITEMS = [
  'Neon13 wins €40 Solitaire',
  'Samtheman30 wins €14 Bubble Shooter',
  'DianaIonela15 wins €10 Skill Rummy',
  'Nowi2922 wins €14 Bingo',
  'MaxPower99 wins €10 8 Ball Pool',
];

const FAQS = [
  {
    q: 'Can you really win real money playing games on EazeGames?',
    a: 'Yes! Players in eligible countries compete in skill-based competitions for real Euro cash prizes. Winnings can be withdrawn directly to your bank account.',
  },
  {
    q: 'Which 11 games can I play for cash?',
    a: 'You can play Bubble Shooter, Solitaire, Bingo, Block Puzzle, Skill Dice, Skill Rummy, 8 Ball Pool, Match 3, Mahjong, 21 Skill, and One Tap.',
  },
  {
    q: 'How do skill competitions work?',
    a: 'Both players receive the exact same conditions—identical card decks, dice rolls, bingo balls, or puzzle pieces—plus advance visibility of upcoming items so skill decides the winner.',
  },
  {
    q: 'Can I practice for free before depositing?',
    a: 'Yes! Every game has a Practice tier using free EazeCoins. You receive 100 EazeCoins as a guest and earn more daily via Login Bonuses.',
  },
  {
    q: 'Do I need an account to play?',
    a: 'You can practice as a Guest right away. To enter cash competitions, deposit, or withdraw winnings, you will need to create a free account and verify your identity.',
  },
  {
    q: 'Is EazeGames fair and legal?',
    a: 'Yes. EazeGames games are 100% skill-based—no luck or house edge determines outcomes. Cash competitions are available in 11 European countries.',
  },
  {
    q: 'How can I improve my scores?',
    a: 'Check each game’s How-to-Play guide and strategy tips inside the game lobby, and practice in EazeCoins matches before entering Cash Clash or Gold Gala.',
  },
];

export default function HomePage() {
  const { user, settings, t, formatPrice, geo } = useApp();
  const [tickerIdx, setTickerIdx] = useState(0);
  const [currency, setCurrency] = useState<'EUR' | 'COINS'>('EUR');
  const [leaders, setLeaders] = useState<LeaderRow[]>([]);
  const [currentUserRank, setCurrentUserRank] = useState<LeaderRow | null>(null);
  const [showMoreRanks, setShowMoreRanks] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [games, setGames] = useState(INITIAL_GAMES);

  useEffect(() => {
    fetch('/api/admin', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.games) && d.games.length > 0) {
          setGames(d.games);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const t = setInterval(() => {
      setTickerIdx((i) => (i + 1) % TICKER_ITEMS.length);
    }, 3200);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    fetch(`/api/leaderboard?currency=${currency}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.leaders) setLeaders(d.leaders);
        if (d.currentUserRank) setCurrentUserRank(d.currentUserRank);
      })
      .catch(() => {});
  }, [currency]);

  const displayedLeaders = showMoreRanks ? leaders.slice(0, 8) : leaders.slice(0, 4);

  return (
    <div className="max-w-4xl mx-auto px-3 py-4 space-y-6">
      {/* 1. Live Winner / Prize Ticker Bar */}
      <div className="bg-[#1B4266] border border-white/10 rounded-xl px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs shadow">
        <div className="flex items-center gap-2 font-bold text-[#FFD400]">
          <span>{settings?.announcementText || '€36M awarded in prizes 🏆'}</span>
        </div>
        <div className="flex items-center gap-2 text-sky-100 font-medium">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>{TICKER_ITEMS[tickerIdx]}</span>
        </div>
      </div>

      {/* 2. Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#2D75D8] via-[#3C8AED] to-[#1E56A0] p-6 sm:p-8 shadow-xl border border-white/15">
        <div className="relative z-10 max-w-lg space-y-3">
          <div className="inline-flex items-center gap-1.5 bg-white/15 px-3 py-1 rounded-full text-xs font-bold text-[#FFD400]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>India &amp; Worldwide&apos;s #1 Skill Gaming Platform</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
            {t.winCashPrizes}
          </h1>
          <p className="text-sm sm:text-base text-sky-100">
            Compete in 11 classic skill games against real players across India &amp; Worldwide. Fair matchmaking, identical boards, instant UPI, PayPal &amp; Bank rewards.
          </p>
          <div className="pt-1 flex flex-wrap gap-3">
            <Link
              href="/deposit"
              className="inline-flex items-center gap-2 bg-[#FF7A00] hover:bg-orange-500 text-white font-black text-sm px-6 py-3 rounded-full shadow-lg transition transform hover:scale-105"
            >
              GET {formatPrice(30)} BONUS
            </Link>
            <Link
              href="/solitaire"
              className="inline-flex items-center gap-2 bg-[#FFD400] hover:bg-yellow-300 text-[#1A365D] font-black text-sm px-5 py-3 rounded-full shadow transition"
            >
              {t.playFreeNow}
            </Link>
          </div>
        </div>
        <div className="hidden sm:flex absolute right-6 bottom-4 text-7xl opacity-90 select-none pointer-events-none gap-2">
          <span>🃏</span>
          <span>🏆</span>
          <span>🎱</span>
        </div>
      </section>

      {/* 3. Games Grid (11 Skill Games) */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-extrabold tracking-tight">Skill Games</h2>
          <span className="text-xs text-sky-200">{INITIAL_GAMES.length} Games Live</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {games.filter((g) => g.enabled).map((game) => (
            <Link
              key={game.slug}
              href={`/${game.slug}`}
              className="group relative rounded-2xl overflow-hidden bg-[#366EA2] border border-white/15 shadow-md hover:shadow-xl hover:-translate-y-0.5 transition flex flex-col"
            >
              <div className={`h-24 bg-gradient-to-br ${game.gradient} flex items-center justify-center relative`}>
                <span className="text-5xl drop-shadow group-hover:scale-110 transition">{game.emoji}</span>
                {game.hasTrophy && (
                  <span className="absolute top-2 right-2 bg-[#FFD400] text-[#1A365D] p-1 rounded-full shadow">
                    <Trophy className="w-3.5 h-3.5" />
                  </span>
                )}
                {game.hasBlitz && (
                  <span className="absolute top-2 left-2 bg-black/40 text-[#FFD400] text-[10px] font-black px-2 py-0.5 rounded-full flex items-center gap-0.5">
                    <Zap className="w-2.5 h-2.5" /> BLITZ
                  </span>
                )}
              </div>
              <div className="p-3 flex-1 flex flex-col justify-between bg-[#2B5D8C]">
                <div>
                  <h3 className="font-bold text-sm text-white group-hover:text-[#FFD400] transition">
                    {game.name}
                  </h3>
                  <p className="text-[11px] text-sky-200 truncate">{game.subtitle}</p>
                </div>
                <div className="mt-2 flex items-center justify-between gap-1 text-[11px] text-sky-100">
                  <span className="flex items-center gap-1">
                    <Users className="w-3 h-3 text-emerald-400" />
                    {game.activePlayers.toLocaleString()}
                  </span>
                  <div className="flex items-center gap-1">
                    <span
                      onClick={(e) => {
                        e.preventDefault();
                        window.location.href = `/deposit?ref=${user?.referralCode || 'EAZY2026'}&game=${game.slug}`;
                      }}
                      className="bg-emerald-500 hover:bg-emerald-400 text-white font-black px-2 py-0.5 rounded-full text-[10px] cursor-pointer"
                    >
                      Download
                    </span>
                    <span className="bg-[#FFD400] text-[#1A365D] font-black px-2 py-0.5 rounded-full text-[10px]">
                      Play
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Rank List (Leaderboard) */}
      <section className="bg-[#2B5D8C] border border-white/15 rounded-2xl p-4 shadow-lg">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-extrabold flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#FFD400]" />
            <span>Rank List</span>
          </h2>
            <div className="flex bg-[#1D4468] rounded-full p-0.5 border border-white/10">
            <button
              onClick={() => setCurrency('EUR')}
              className={`px-3 py-1 rounded-full text-xs font-bold transition ${
                currency === 'EUR' ? 'bg-[#FFD400] text-[#1A365D]' : 'text-white/80'
              }`}
            >
              {geo.symbol} Cash
            </button>
            <button
              onClick={() => setCurrency('COINS')}
              className={`px-3 py-1 rounded-full text-xs font-bold transition ${
                currency === 'COINS' ? 'bg-[#FFD400] text-[#1A365D]' : 'text-white/80'
              }`}
            >
              G EazeCoins
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-[11px] uppercase text-sky-200 border-b border-white/10">
              <tr>
                <th className="py-2 px-2">Rank</th>
                <th className="py-2 px-2">Player</th>
                <th className="py-2 px-2">Level</th>
                <th className="py-2 px-2 text-right">Won</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {displayedLeaders.map((row) => (
                <tr key={row.id} className="hover:bg-white/5">
                  <td className="py-2.5 px-2 font-black text-[#FFD400]">#{row.rank}</td>
                  <td className="py-2.5 px-2 font-semibold">{row.username}</td>
                  <td className="py-2.5 px-2 text-sky-200">Lvl {row.level}</td>
                  <td className="py-2.5 px-2 text-right font-bold text-emerald-300">
                    {currency === 'EUR'
                      ? `€${row.totalWonEur.toLocaleString(undefined, { minimumFractionDigits: 2 })}`
                      : `${row.eazeCoins.toLocaleString()} G`}
                  </td>
                </tr>
              ))}
              {currentUserRank && (
                <tr className="bg-[#3C8AED]/30 font-bold">
                  <td className="py-2.5 px-2 text-[#FFD400]">#{currentUserRank.rank}</td>
                  <td className="py-2.5 px-2">{currentUserRank.username} (You)</td>
                  <td className="py-2.5 px-2">Lvl {currentUserRank.level}</td>
                  <td className="py-2.5 px-2 text-right">
                    {currency === 'EUR'
                      ? `€${currentUserRank.totalWonEur.toFixed(2)}`
                      : `${currentUserRank.eazeCoins} G`}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-3 text-center">
          <button
            onClick={() => setShowMoreRanks((v) => !v)}
            className="text-xs font-black text-[#FFD400] hover:underline uppercase tracking-wider"
          >
            {showMoreRanks ? 'SHOW LESS' : 'SHOW MORE'}
          </button>
        </div>
      </section>

      {/* 5. How It Works & Skill Sections */}
      <section className="bg-[#2B5D8C] border border-white/15 rounded-2xl p-5 space-y-4">
        <h2 className="text-lg font-extrabold">How to earn cash playing games on EazeGames</h2>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          {[
            { step: '1', title: 'Choose a game', desc: 'Pick from 11 classic skill games.' },
            { step: '2', title: 'Practice for free', desc: 'Use EazeCoins to warm up.' },
            { step: '3', title: 'Enter a competition', desc: 'Compete 1v1 or in 6-player Gold Gala.' },
            { step: '4', title: 'Collect winnings', desc: 'Withdraw cash prizes to your bank.' },
          ].map((s) => (
            <div key={s.step} className="bg-[#1E476D] rounded-xl p-3.5 border border-white/10">
              <div className="w-7 h-7 rounded-full bg-[#FFD400] text-[#1A365D] font-black text-sm flex items-center justify-center mb-2">
                {s.step}
              </div>
              <h3 className="font-bold text-sm">{s.title}</h3>
              <p className="text-xs text-sky-200 mt-1">{s.desc}</p>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2 text-xs text-sky-100 bg-[#1E476D] p-3 rounded-xl border border-white/10">
          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>
            <strong>Why skill, not luck?</strong> Every player gets identical decks, dice rolls, and tiles—so strategy and speed decide the winner.
          </span>
        </div>
      </section>

      {/* 6. FAQ Accordion */}
      <section id="faq" className="bg-[#2B5D8C] border border-white/15 rounded-2xl p-5 space-y-3">
        <h2 className="text-lg font-extrabold">Frequently Asked Questions</h2>
        <div className="space-y-2">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={idx} className="bg-[#1E476D] rounded-xl border border-white/10 overflow-hidden">
                <button
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-4 py-3 text-left flex items-center justify-between gap-2 text-sm font-bold"
                >
                  <span>{item.q}</span>
                  {isOpen ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
                </button>
                {isOpen && <div className="px-4 pb-3 text-xs text-sky-100 leading-relaxed">{item.a}</div>}
              </div>
            );
          })}
        </div>
      </section>

      {/* 6.5 Teen Patti Master | All Yono Games & Rummy Guide (Homepage SEO Section) */}
      <section className="bg-[#2B5D8C] border border-white/15 rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="space-y-2">
          <h2 className="text-xl font-black text-[#FFD400]">
            Teen Patti Master | Teen Patti Master APK | All Yono Games &amp; Teen Patti Master Game
          </h2>
          <div className="flex flex-wrap gap-2 text-xs">
            {[
              { name: 'Game Rummy', slug: 'game-rummy' },
              { name: 'Gold Rummy', slug: 'gold-rummy' },
              { name: '1Win game', slug: '1win-game' },
              { name: 'Spin Crush', slug: 'spin-crush' },
              { name: 'Yono Slots', slug: 'yono-slots' },
              { name: 'Rummy 888', slug: 'rummy-888' },
              { name: 'Rummy 91', slug: 'rummy-91' },
              { name: 'Yono VIP', slug: 'yono-vip' },
              { name: 'Rummy Ludo', slug: 'rummy-ludo' },
              { name: 'Ind Rummy', slug: 'ind-rummy' },
              { name: 'Joy Rummy', slug: 'joy-rummy' },
              { name: 'GOGO Rummy', slug: 'gogo-rummy' },
              { name: 'Teen Patti Master', slug: 'teen-patti-master' },
              { name: 'Teen Patti Gold', slug: 'teen-patti-gold' },
              { name: 'Club INR', slug: 'club-inr' },
            ].map((kw) => (
              <Link
                key={kw.slug}
                href={`/${kw.slug}`}
                className="bg-[#1E476D] hover:bg-[#3C8AED] border border-white/10 px-3 py-1 rounded-full font-bold text-sky-100 hover:text-white transition"
              >
                {kw.name}
              </Link>
            ))}
          </div>
        </div>

        <div className="space-y-3 text-sm text-sky-100 leading-relaxed">
          <p>
            <strong>Teen Patti Master</strong> एक लोकप्रिय कार्ड-गेम नाम है, जिसे मोबाइल पर Teen Patti के डिजिटल अनुभव के लिए खोजा जाता है। अगर आप{' '}
            <strong>Teen Patti Master APK</strong>, <strong>Teen Patti Master Download</strong>, <strong>Teen Patti Master Game</strong> या{' '}
            <strong>Teen Patti Master 2026</strong> के बारे में जानकारी ढूंढ रहे हैं, तो इस गाइड में आपको इन सभी से जुड़ी जरूरी जानकारी एक जगह मिलेगी।
          </p>
          <p>
            किसी भी APK को डाउनलोड करने से पहले उसके स्रोत, version और permissions की जांच करना जरूरी है। खासकर{' '}
            <strong>Teen Patti Master APK Download</strong> करते समय किसी अनजान वेबसाइट से मिलने वाली फाइल को बिना जांचे इंस्टॉल नहीं करना चाहिए।
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-sky-100">
          {[
            { name: 'Spin Crush', desc: 'Online game-related search; current version और features संबंधित platform पर verify करें।' },
            { name: 'Joy Rummy', desc: 'Rummy category keyword जहाँ cards को arrange करके valid combinations बनाए जाते हैं।' },
            { name: 'Yono Slots', desc: 'Slots-related gaming term; authenticity, terms और rules जरूर check करें।' },
            { name: 'Rummy 888', desc: 'Rummy category search term; available game modes और version independently check करें।' },
            { name: 'Teen Patti Gold', desc: 'Teen Patti category का अलग gaming name; इसका interface और gameplay अलग हो सकता है।' },
            { name: 'GOGO Rummy & Rummy 91', desc: 'Popular Rummy search keywords; उपलब्ध modes particular version पर निर्भर करते हैं।' },
            { name: 'Yono VIP & Ind Rummy', desc: 'Online gaming keywords; security information और platform details verify करें।' },
            { name: 'Game Rummy & Rummy Ludo', desc: 'Rummy और Ludo categories के popular gaming keywords।' },
          ].map((item) => (
            <div key={item.name} className="bg-[#1E476D] border border-white/10 rounded-xl p-3.5 space-y-1">
              <h3 className="font-bold text-[#FFD400]">{item.name}</h3>
              <p className="text-sky-100/90">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="bg-[#1E476D] border border-white/10 rounded-xl p-4 space-y-2 text-xs text-sky-100">
          <h3 className="font-bold text-sm text-[#FFD400]">Safety Tips &amp; Disclaimer</h3>
          <ul className="list-disc list-inside space-y-1">
            <li>Unknown APK files से बचें और permissions जरूर पढ़ें।</li>
            <li>OTP और password कभी किसी के साथ share न करें।</li>
            <li>
              <strong>Disclaimer:</strong> यह content केवल informational और educational purpose के लिए है। Real-money features उपलब्ध होने पर applicable laws और 18+ age requirements का पालन करें।
            </li>
          </ul>
        </div>
      </section>

      {/* 7. Internal Linking & SEO Directory */}
      <section className="bg-[#1B4266] border border-white/10 rounded-2xl p-5 space-y-3 text-xs text-sky-200">
        <h2 className="text-sm font-extrabold text-white">Explore EazyEarning (eazyearning.com)</h2>
        <div className="flex flex-wrap gap-2">
          {games.filter((g) => g.enabled).map((g) => (
            <Link key={g.slug} href={`/${g.slug}`} className="bg-white/10 hover:bg-white/20 px-2.5 py-1 rounded-full">
              {g.name}
            </Link>
          ))}
        </div>
        <div className="flex flex-wrap gap-3 pt-2 border-t border-white/10">
          <a href="https://eazyearning.com/" className="hover:text-[#FFD400] font-bold">eazyearning.com</a>
          <Link href="/yono-games" className="hover:text-[#FFD400]">All YONO Games</Link>
          <Link href="/yono-rummy" className="hover:text-[#FFD400]">YONO Rummy</Link>
          <Link href="/yono-vip-games" className="hover:text-[#FFD400]">YONO VIP Games</Link>
          <Link href="/yono-games-download" className="hover:text-[#FFD400]">YONO Games Download</Link>
          <Link href="/yono-rummy-app" className="hover:text-[#FFD400]">YONO Rummy App</Link>
          <Link href="/yono-rummy-store" className="hover:text-[#FFD400]">YONO Rummy Store</Link>
          <Link href="/yono-india" className="hover:text-[#FFD400]">YONO India</Link>
          <Link href="/deposit" className="hover:text-[#FFD400]">Add Money (UPI &amp; PayPal)</Link>
          <Link href="/withdraw" className="hover:text-[#FFD400]">Withdraw</Link>
          <Link href="/rewards" className="hover:text-[#FFD400]">Rewards</Link>
          <Link href="/results" className="hover:text-[#FFD400]">Results</Link>
          <Link href="/blog" className="hover:text-[#FFD400]">Blog &amp; Guides</Link>
          <Link href="/about" className="hover:text-[#FFD400]">About Us</Link>
          <Link href="/user-verification" className="hover:text-[#FFD400]">KYC Verification</Link>
          <Link href="/guides/play-rummy-online-real-money-india" className="hover:text-[#FFD400]">Rummy India Guide</Link>
          <Link href="/guides/play-rummy-online-real-money-worldwide" className="hover:text-[#FFD400]">Rummy Worldwide Guide</Link>
          <Link href="/sitemap.xml" className="hover:text-[#FFD400]">Sitemap</Link>
        </div>
      </section>
    </div>
  );
}
