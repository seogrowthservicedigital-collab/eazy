'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, HelpCircle, Users, Zap, Trophy, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { DEFAULT_TIERS, INITIAL_GAMES } from '@/lib/games-data';
import { CompetitionTier } from '@/lib/types';
import SkillGameArena from '@/components/SkillGameArena';
import { useApp } from '@/context/AppContext';

export default function GameLobbyPage() {
  const { user } = useApp();
  const params = useParams();
  const router = useRouter();
  const slug = String(params?.game || '');
  const game = INITIAL_GAMES.find((g) => g.slug === slug);

  const [mode, setMode] = useState<'Regular' | 'Blitz'>('Regular');
  const [activeTier, setActiveTier] = useState<CompetitionTier | null>(null);
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);

  if (!game) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center space-y-4">
        <h1 className="text-2xl font-black">Game not found</h1>
        <Link href="/" className="inline-block bg-[#FFD400] text-[#1A365D] font-bold px-5 py-2 rounded-full">
          Back to Games
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-3 py-4 space-y-5">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => (activeTier ? setActiveTier(null) : router.push('/'))}
          className="flex items-center gap-1.5 text-sm font-bold text-sky-100 hover:text-white bg-white/10 px-3 py-1.5 rounded-full"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <button
          onClick={() => {
            setSlideIdx(0);
            setShowHowToPlay(true);
          }}
          className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-xs px-3.5 py-1.5 rounded-full shadow"
        >
          <HelpCircle className="w-4 h-4" />
          <span>How to play</span>
        </button>
      </div>

      {/* Game Header Card */}
      <div className={`rounded-2xl bg-gradient-to-r ${game.gradient} p-5 shadow-xl flex items-center justify-between`}>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-white">{game.name}</h1>
            {game.hasTrophy && <Trophy className="w-5 h-5 text-[#FFD400]" />}
          </div>
          <p className="text-xs text-white/90 max-w-md">{game.description}</p>
          <div className="flex items-center gap-3 pt-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-white/90">
              <Users className="w-3.5 h-3.5" />
              <span>{game.activePlayers.toLocaleString()} players online</span>
            </div>
            <Link
              href={`/deposit?ref=${user?.referralCode || 'EAZY2026'}&game=${game.slug}`}
              className="bg-emerald-500 hover:bg-emerald-400 text-white font-black text-xs px-4 py-1.5 rounded-full shadow"
            >
              Download ({user?.referralCode || 'EAZY2026'})
            </Link>
          </div>
        </div>
        <div className="text-6xl drop-shadow-lg hidden sm:block">{game.emoji}</div>
      </div>

      {/* Regular / Blitz Switcher */}
      {game.hasBlitz && !activeTier && (
        <div className="flex justify-center">
          <div className="inline-flex bg-[#1B4266] p-1 rounded-full border border-white/15">
            {(['Regular', 'Blitz'] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`px-5 py-1.5 rounded-full text-xs font-black flex items-center gap-1 transition ${
                  mode === m ? 'bg-[#FFD400] text-[#1A365D]' : 'text-white/80 hover:text-white'
                }`}
              >
                {m === 'Blitz' && <Zap className="w-3.5 h-3.5" />}
                <span>{m}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Active Match or Competition Tiers */}
      {activeTier ? (
        <SkillGameArena game={game} tier={activeTier} mode={mode} onExit={() => setActiveTier(null)} />
      ) : (
        <div className="space-y-3">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-sky-200">
            Select Competition ({mode})
          </h2>
          {DEFAULT_TIERS.map((tier) => (
            <div
              key={tier.id}
              className={`rounded-2xl p-4 border shadow-md flex items-center justify-between gap-3 transition ${
                tier.isGold
                  ? 'bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 text-[#1A365D] border-yellow-200'
                  : 'bg-[#2B5D8C] border-white/15 text-white hover:bg-[#336B9E]'
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-black text-base">{tier.name}</span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      tier.isGold ? 'bg-[#1A365D]/15 text-[#1A365D]' : 'bg-white/10 text-sky-100'
                    }`}
                  >
                    {tier.playersCount} Players
                  </span>
                </div>
                <div className={`text-xs mt-1 font-semibold ${tier.isGold ? 'text-[#1A365D]/90' : 'text-sky-200'}`}>
                  Prize:{' '}
                  <strong className={tier.isGold ? 'text-[#1A365D]' : 'text-[#FFD400]'}>
                    {tier.prizeCash > 0 ? `€${tier.prizeCash}` : ''}
                    {tier.prizeCash > 0 && tier.prizeCoins > 0 ? ' + ' : ''}
                    {tier.prizeCoins > 0 ? `${tier.prizeCoins} EazeCoins` : ''}
                  </strong>
                </div>
              </div>

              <button
                onClick={() => setActiveTier(tier)}
                className={`px-5 py-2.5 rounded-full font-black text-xs shadow transition transform hover:scale-105 ${
                  tier.isGold
                    ? 'bg-[#1A365D] text-[#FFD400] hover:bg-slate-900'
                    : 'bg-[#FFD400] text-[#1A365D] hover:bg-yellow-300'
                }`}
              >
                {tier.entryType === 'coins' ? `Play (${tier.entryAmount} G)` : `Play (€${tier.entryAmount.toFixed(2)})`}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Strategy Tips */}
      <div className="bg-[#2B5D8C] border border-white/15 rounded-2xl p-4 space-y-2">
        <h3 className="font-bold text-sm text-[#FFD400]">Pro Strategy Tips</h3>
        <ul className="list-disc list-inside text-xs text-sky-100 space-y-1">
          {game.strategyTips.map((tip, i) => (
            <li key={i}>{tip}</li>
          ))}
        </ul>
      </div>

      {/* Full SEO Content, Rules, Safety & FAQ */}
      <article className="bg-[#2B5D8C] border border-white/15 rounded-2xl p-5 space-y-4 text-sm text-sky-100 leading-relaxed">
        <h2 className="text-lg font-black text-[#FFD400]">
          {game.name} | {game.name} APK &amp; Online Skill Guide ({game.subtitle})
        </h2>
        <p>
          <strong>{game.name}</strong> ({game.subtitle}) is one of the most popular skill-based games on{' '}
          <Link href="/" className="text-[#FFD400] underline font-bold">
            EazyEarning (eazyearning.com)
          </Link>
          . Players across India and Worldwide can practice {game.name} for free using EazeCoins or enter fair
          head-to-head and 6-player Gold Gala competitions with instant UPI, Paytm, PayPal, and Bank payouts.
        </p>
        <h3 className="font-bold text-white">How to Play {game.name} &amp; Win</h3>
        <p>
          Every match on EazyEarning gives both players identical starting conditions. Focus on speed, accuracy, and
          smart combinations. You can start with Practice (3 EazeCoins) and move up to Starter, Rookie Royal, Cash
          Clash, or Gold Gala.
        </p>
        <h3 className="font-bold text-white">Safety Tips &amp; Disclaimer</h3>
        <ul className="list-disc list-inside text-xs space-y-1">
          <li>Always verify APK source and app permissions before installing any third-party file.</li>
          <li>Never share your OTP, password, or bank PIN with anyone.</li>
          <li>This content is for informational and skill-gaming purposes (18+ only).</li>
        </ul>
      </article>

      {/* How To Play Modal */}
      {showHowToPlay && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="bg-[#1E476D] border-2 border-[#FFD400] rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-lg">How to Play {game.name}</h3>
              <button onClick={() => setShowHowToPlay(false)} className="p-1 rounded-lg hover:bg-white/10">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-[#2B5D8C] rounded-xl p-5 text-center space-y-2 min-h-[140px] flex flex-col justify-center">
              <div className="text-xs font-bold text-[#FFD400] uppercase">
                Step {slideIdx + 1} of {game.howToPlaySlides.length}
              </div>
              <h4 className="font-black text-base">{game.howToPlaySlides[slideIdx].title}</h4>
              <p className="text-xs text-sky-100">{game.howToPlaySlides[slideIdx].body}</p>
            </div>

            <div className="flex items-center justify-between">
              <button
                onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
                disabled={slideIdx === 0}
                className="p-2 rounded-full bg-white/10 disabled:opacity-30"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="flex gap-1.5">
                {game.howToPlaySlides.map((_, i) => (
                  <span
                    key={i}
                    className={`w-2 h-2 rounded-full ${i === slideIdx ? 'bg-[#FFD400]' : 'bg-white/30'}`}
                  />
                ))}
              </div>
              <button
                onClick={() => setSlideIdx((i) => Math.min(game.howToPlaySlides.length - 1, i + 1))}
                disabled={slideIdx === game.howToPlaySlides.length - 1}
                className="p-2 rounded-full bg-white/10 disabled:opacity-30"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
