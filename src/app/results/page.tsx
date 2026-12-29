'use client';

import React, { useEffect, useState } from 'react';
import { Trophy } from 'lucide-react';
import { MatchRecord } from '@/lib/types';

export default function ResultsPage() {
  const [matches, setMatches] = useState<MatchRecord[]>([]);
  const [tab, setTab] = useState<'completed' | 'current'>('completed');

  useEffect(() => {
    fetch('/api/matches?scope=all')
      .then((r) => r.json())
      .then((d) => {
        if (d.matches) setMatches(d.matches);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-3 py-5 space-y-5">
      <h1 className="text-2xl font-black flex items-center gap-2">
        <Trophy className="w-6 h-6 text-[#FFD400]" />
        <span>Results</span>
      </h1>

      <div className="flex bg-[#1B4266] p-1 rounded-full w-fit border border-white/10">
        <button
          onClick={() => setTab('current')}
          className={`px-4 py-1.5 rounded-full text-xs font-bold ${
            tab === 'current' ? 'bg-[#FFD400] text-[#1A365D]' : 'text-white/80'
          }`}
        >
          Current Competitions
        </button>
        <button
          onClick={() => setTab('completed')}
          className={`px-4 py-1.5 rounded-full text-xs font-bold ${
            tab === 'completed' ? 'bg-[#FFD400] text-[#1A365D]' : 'text-white/80'
          }`}
        >
          Completed Competitions
        </button>
      </div>

      {tab === 'current' ? (
        <div className="bg-[#2B5D8C] border border-white/15 rounded-2xl p-8 text-center text-sm text-sky-200">
          No active competitions in progress. Join any game from the lobby to start!
        </div>
      ) : (
        <div className="space-y-2.5">
          {matches.map((m) => (
            <div
              key={m.id}
              className="bg-[#2B5D8C] border border-white/15 rounded-xl p-4 flex items-center justify-between gap-3"
            >
              <div>
                <div className="font-bold text-sm">
                  {m.gameName} • <span className="text-[#FFD400]">{m.tierName}</span>
                </div>
                <div className="text-xs text-sky-200">
                  {m.username} ({m.score.toLocaleString()}) vs {m.opponentName} ({m.opponentScore.toLocaleString()})
                </div>
              </div>
              <div className="text-right">
                <span
                  className={`text-xs font-black px-2.5 py-1 rounded-full ${
                    m.won ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/10 text-sky-200'
                  }`}
                >
                  {m.won
                    ? m.prizeCash > 0
                      ? `Won €${m.prizeCash}`
                      : `Won ${m.prizeCoins} G`
                    : 'Completed'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
