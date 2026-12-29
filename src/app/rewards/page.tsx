'use client';

import React, { useState } from 'react';
import { Gift, Star, Sparkles, Users, Target, Gamepad2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';

const REWARD_TILES = [
  { title: 'Invite a Friend', desc: 'Earn €5 Bonus', icon: Users, color: 'from-sky-500 to-blue-600' },
  { title: 'Start Goals', desc: '3/5 Completed', icon: Target, color: 'from-emerald-500 to-teal-600' },
  { title: 'Daily Goals', desc: 'Play 3 Matches', icon: Star, color: 'from-violet-500 to-purple-600' },
  { title: 'Mini Game', desc: 'Spin & Win', icon: Gamepad2, color: 'from-orange-500 to-red-500' },
  { title: 'Claim Bonus', desc: 'Daily Streak', icon: Gift, color: 'from-amber-400 to-yellow-500' },
];

const ALBUMS = [
  { name: 'Star Spotters', prize: '€4', progress: 4, total: 9 },
  { name: 'Sky Sailors', prize: '€10', progress: 6, total: 9 },
  { name: 'Orbit Outpost', prize: '€26', progress: 2, total: 9 },
  { name: 'Cosmic Crown', prize: '€60', progress: 1, total: 9 },
  { name: 'Winter Wonders (Limited)', prize: '€14', progress: 5, total: 9 },
];

export default function RewardsPage() {
  const { setShowDailyBonus } = useApp();
  const [toast, setToast] = useState('');

  return (
    <div className="max-w-3xl mx-auto px-3 py-5 space-y-6">
      <h1 className="text-2xl font-black flex items-center gap-2">
        <Gift className="w-6 h-6 text-[#FFD400]" />
        <span>Rewards</span>
      </h1>

      {toast && (
        <div className="bg-emerald-500/20 border border-emerald-400 text-emerald-200 px-4 py-2.5 rounded-xl text-xs font-bold">
          {toast}
        </div>
      )}

      {/* 5 Reward Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        {REWARD_TILES.map((tile) => {
          const Icon = tile.icon;
          return (
            <button
              key={tile.title}
              onClick={() =>
                tile.title === 'Claim Bonus'
                  ? setShowDailyBonus(true)
                  : setToast(`${tile.title}: ${tile.desc} — Keep playing to unlock!`)
              }
              className={`bg-gradient-to-br ${tile.color} rounded-2xl p-3.5 text-left shadow-md hover:scale-105 transition`}
            >
              <Icon className="w-6 h-6 text-white mb-2" />
              <div className="font-black text-xs text-white">{tile.title}</div>
              <div className="text-[10px] text-white/90">{tile.desc}</div>
            </button>
          );
        })}
      </div>

      {/* Puzzle Pursuit */}
      <section className="bg-[#2B5D8C] border border-white/15 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs font-bold text-[#FFD400] flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> PUZZLE PURSUIT • INTO THE STARS
            </div>
            <h2 className="text-lg font-black">Collect Stickers & Win €100 in Prizes</h2>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {ALBUMS.map((a) => (
            <div key={a.name} className="bg-[#1E476D] border border-white/10 rounded-xl p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm">{a.name}</span>
                <span className="bg-[#FFD400] text-[#1A365D] font-black text-xs px-2.5 py-0.5 rounded-full">
                  {a.prize}
                </span>
              </div>
              <div className="w-full bg-black/30 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-[#FFD400] h-full rounded-full"
                  style={{ width: `${(a.progress / a.total) * 100}%` }}
                />
              </div>
              <div className="text-[11px] text-sky-200">
                {a.progress} / {a.total} stickers collected
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
