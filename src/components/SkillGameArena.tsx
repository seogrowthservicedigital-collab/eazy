'use client';

import React, { useEffect, useState } from 'react';
import { CompetitionTier, GameConfig, MatchRecord } from '@/lib/types';
import { useApp } from '@/context/AppContext';
import { Trophy, Clock, RotateCcw, Sparkles } from 'lucide-react';

interface Props {
  game: GameConfig;
  tier: CompetitionTier;
  mode: 'Regular' | 'Blitz';
  onExit: () => void;
}

export default function SkillGameArena({ game, tier, mode, onExit }: Props) {
  const { setUser } = useApp();
  const [timeLeft, setTimeLeft] = useState(mode === 'Blitz' ? 30 : 45);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<MatchRecord | null>(null);
  const [error, setError] = useState('');

  // Interactive target state for arcade/puzzle/card actions
  const [targetPos, setTargetPos] = useState({ x: 50, y: 50 });
  const [dice, setDice] = useState<number[]>([1, 3, 5, 2, 6]);
  const [held, setHeld] = useState<boolean[]>([false, false, false, false, false]);
  const [cards, setCards] = useState<number[]>([7, 4, 10]);

  useEffect(() => {
    if (result || timeLeft <= 0) return;
    const t = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(t);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [result, timeLeft]);

  const finishMatch = async (finalScore: number) => {
    if (submitting || result) return;
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/matches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameSlug: game.slug,
          gameName: game.name,
          mode,
          tierName: tier.name,
          entryType: tier.entryType,
          entryAmount: tier.entryAmount,
          prizeCash: tier.prizeCash,
          prizeCoins: tier.prizeCoins,
          score: finalScore,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to submit match');
      } else {
        setResult(data.match);
        if (data.user) setUser(data.user);
      }
    } catch {
      setError('Network error submitting match');
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (timeLeft === 0 && !result && !submitting) {
      finishMatch(score);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft]);

  const handleTargetClick = () => {
    const pts = 120 * combo;
    setScore((s) => s + pts);
    setCombo((c) => Math.min(8, c + 1));
    setTargetPos({
      x: 15 + Math.floor(Math.random() * 70),
      y: 15 + Math.floor(Math.random() * 70),
    });
  };

  const rollDice = () => {
    const next = dice.map((d, i) => (held[i] ? d : 1 + Math.floor(Math.random() * 6)));
    setDice(next);
    const sum = next.reduce((a, b) => a + b, 0);
    setScore((s) => s + sum * 25);
  };

  const drawCard = () => {
    const nextVal = 1 + Math.floor(Math.random() * 11);
    const updated = [...cards, nextVal];
    const total = updated.reduce((a, b) => a + b, 0);
    if (total === 21) {
      setScore((s) => s + 800);
      setCards([1 + Math.floor(Math.random() * 9)]);
    } else if (total > 21) {
      setCombo(1);
      setCards([1 + Math.floor(Math.random() * 9)]);
    } else {
      setScore((s) => s + nextVal * 35);
      setCards(updated);
    }
  };

  if (result) {
    return (
      <div className="bg-[#1E476D] border-2 border-[#FFD400] rounded-2xl p-6 text-center space-y-4 shadow-2xl">
        <div className="text-5xl">{result.won ? '🏆' : '🎮'}</div>
        <h2 className="text-2xl font-black text-[#FFD400]">
          {result.won ? 'You Won!' : 'Match Complete'}
        </h2>
        <p className="text-sm text-sky-100">
          {game.name} • {tier.name} ({mode})
        </p>

        <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
          <div className="bg-[#2B5D8C] p-3 rounded-xl border border-white/15">
            <div className="text-xs text-sky-200">Your Score</div>
            <div className="text-xl font-black text-white">{result.score.toLocaleString()}</div>
          </div>
          <div className="bg-[#2B5D8C] p-3 rounded-xl border border-white/15">
            <div className="text-xs text-sky-200">{result.opponentName}</div>
            <div className="text-xl font-black text-sky-100">{result.opponentScore.toLocaleString()}</div>
          </div>
        </div>

        {result.won && (
          <div className="inline-flex items-center gap-2 bg-emerald-500/20 border border-emerald-400 text-emerald-300 px-4 py-2 rounded-full text-sm font-bold">
            <Sparkles className="w-4 h-4" />
            <span>
              Won {result.prizeCash > 0 ? `€${result.prizeCash}` : ''}{' '}
              {result.prizeCoins > 0 ? `+ ${result.prizeCoins} EazeCoins` : ''}
            </span>
          </div>
        )}

        <div className="flex justify-center gap-3 pt-2">
          <button
            onClick={onExit}
            className="bg-[#FFD400] hover:bg-yellow-300 text-[#1A365D] font-black px-6 py-2.5 rounded-full"
          >
            Back to Lobby
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#1E476D] border border-white/20 rounded-2xl p-4 sm:p-6 space-y-4 shadow-2xl">
      {/* HUD */}
      <div className="flex items-center justify-between bg-[#2B5D8C] px-4 py-2.5 rounded-xl border border-white/10">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{game.emoji}</span>
          <div>
            <div className="font-bold text-sm">{game.name}</div>
            <div className="text-[11px] text-[#FFD400] font-semibold">
              {tier.name} • {mode}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-center">
            <div className="text-[10px] text-sky-200 uppercase">Score</div>
            <div className="font-black text-lg text-[#FFD400]">{score.toLocaleString()}</div>
          </div>
          <div className="flex items-center gap-1 bg-black/30 px-3 py-1.5 rounded-full text-sm font-bold">
            <Clock className="w-4 h-4 text-sky-300" />
            <span>{timeLeft}s</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-rose-500/20 border border-rose-400 text-rose-200 text-xs p-3 rounded-xl">
          {error}
        </div>
      )}

      {/* Interactive Game Board */}
      {game.slug === 'skill-dice' ? (
        <div className="py-8 text-center space-y-5 bg-[#153554] rounded-xl border border-white/10 p-4">
          <p className="text-xs text-sky-200">Tap dice to hold, then Roll to score!</p>
          <div className="flex justify-center gap-3">
            {dice.map((d, i) => (
              <button
                key={i}
                onClick={() => setHeld((h) => h.map((v, idx) => (idx === i ? !v : v)))}
                className={`w-12 h-12 rounded-xl font-black text-xl flex items-center justify-center border-2 transition ${
                  held[i]
                    ? 'bg-[#FFD400] text-[#1A365D] border-white scale-105'
                    : 'bg-white text-slate-900 border-sky-300'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
          <button
            onClick={rollDice}
            className="bg-[#FFD400] hover:bg-yellow-300 text-[#1A365D] font-black px-8 py-3 rounded-full shadow-lg"
          >
            Roll Dice
          </button>
        </div>
      ) : game.slug === '21' || game.slug === 'solitaire' ? (
        <div className="py-8 text-center space-y-5 bg-[#153554] rounded-xl border border-white/10 p-4">
          <p className="text-xs text-sky-200">
            Hit 21 or build high card sequences! Current Sum:{' '}
            <strong className="text-[#FFD400]">{cards.reduce((a, b) => a + b, 0)}</strong>
          </p>
          <div className="flex justify-center gap-2 flex-wrap">
            {cards.map((c, i) => (
              <div
                key={i}
                className="w-14 h-20 rounded-xl bg-white text-slate-900 font-black text-xl flex items-center justify-center shadow-md border-2 border-sky-200"
              >
                {c}
              </div>
            ))}
          </div>
          <button
            onClick={drawCard}
            className="bg-emerald-500 hover:bg-emerald-400 text-white font-black px-8 py-3 rounded-full shadow-lg"
          >
            Draw & Place Card
          </button>
        </div>
      ) : (
        <div className="relative h-64 bg-[#153554] rounded-xl border border-white/10 overflow-hidden select-none">
          <div className="absolute top-2 left-3 text-xs text-sky-200">
            Combo: <strong className="text-[#FFD400]">x{combo}</strong> • Tap targets fast!
          </div>
          <button
            onClick={handleTargetClick}
            style={{ left: `${targetPos.x}%`, top: `${targetPos.y}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-gradient-to-br from-[#FFD400] to-orange-500 text-[#1A365D] font-black text-2xl shadow-xl border-2 border-white flex items-center justify-center active:scale-90 transition-transform"
          >
            {game.emoji}
          </button>
        </div>
      )}

      <div className="flex items-center justify-between pt-1">
        <button
          onClick={onExit}
          className="text-xs text-sky-200 hover:text-white flex items-center gap-1"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Forfeit & Exit
        </button>
        <button
          onClick={() => finishMatch(score)}
          disabled={submitting}
          className="bg-[#FFD400] hover:bg-yellow-300 text-[#1A365D] font-black text-xs px-5 py-2 rounded-full flex items-center gap-1.5"
        >
          <Trophy className="w-3.5 h-3.5" />
          <span>{submitting ? 'Submitting...' : 'Finish & Submit Score'}</span>
        </button>
      </div>
    </div>
  );
}
