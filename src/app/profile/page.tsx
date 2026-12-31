'use client';

import React from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { User as UserIcon, Trophy, ShieldCheck, Gamepad2 } from 'lucide-react';

export default function ProfilePage() {
  const { user } = useApp();
  const winRate = user && user.gamesPlayed > 0 ? Math.round((user.gamesWon / user.gamesPlayed) * 100) : 0;

  return (
    <div className="max-w-2xl mx-auto px-3 py-5 space-y-5">
      <div className="bg-[#2B5D8C] border border-white/15 rounded-2xl p-6 flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-sky-300 to-blue-700 flex items-center justify-center text-2xl font-black border-2 border-[#FFD400]">
          {user?.username?.slice(0, 2).toUpperCase() || 'GU'}
        </div>
        <div className="flex-1">
          <h1 className="text-xl font-black">{user?.username || 'Guest8570kyhz'}</h1>
          <p className="text-xs text-sky-200">
            Level {user?.level ?? 1} • {user?.xp ?? 0} XP • {user?.country || 'Netherlands'}
          </p>
          <div className="mt-2 w-full bg-black/30 h-2 rounded-full overflow-hidden">
            <div className="bg-[#FFD400] h-full" style={{ width: `${((user?.xp ?? 0) % 500) / 5}%` }} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="bg-[#2B5D8C] border border-white/15 rounded-xl p-4 text-center">
          <Gamepad2 className="w-5 h-5 text-sky-300 mx-auto mb-1" />
          <div className="text-xl font-black">{user?.gamesPlayed ?? 0}</div>
          <div className="text-[11px] text-sky-200">Games Played</div>
        </div>
        <div className="bg-[#2B5D8C] border border-white/15 rounded-xl p-4 text-center">
          <Trophy className="w-5 h-5 text-[#FFD400] mx-auto mb-1" />
          <div className="text-xl font-black">{winRate}%</div>
          <div className="text-[11px] text-sky-200">Winning Ratio</div>
        </div>
        <div className="bg-[#2B5D8C] border border-white/15 rounded-xl p-4 text-center">
          <ShieldCheck className="w-5 h-5 text-emerald-400 mx-auto mb-1" />
          <div className="text-xl font-black">Tier {user?.kycTier ?? 0}</div>
          <div className="text-[11px] text-sky-200">KYC Status</div>
        </div>
      </div>

      <div className="bg-[#2B5D8C] border border-white/15 rounded-2xl p-5 flex items-center justify-between">
        <div>
          <h2 className="font-bold text-sm">Puzzle Pursuit Progress</h2>
          <p className="text-xs text-sky-200">Into the Stars Season • 18 / 45 Stickers</p>
        </div>
        <Link href="/rewards" className="bg-[#FFD400] text-[#1A365D] font-black text-xs px-4 py-2 rounded-full">
          View Rewards
        </Link>
      </div>
    </div>
  );
}
