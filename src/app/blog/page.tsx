import React from 'react';
import Link from 'next/link';
import { BookOpen } from 'lucide-react';

const POSTS = [
  { title: 'EazeGames – Europe’s #1 Real Money Skill Gaming Platform', tag: 'Platform' },
  { title: 'How to Win More in Solitaire & Solitaire Blitz', tag: 'Strategy' },
  { title: 'Skill Rummy: Mastering Tile Restructures & Multipliers', tag: 'Guide' },
  { title: '8 Ball Pool: Cue Control & Spin Fundamentals', tag: 'Strategy' },
  { title: 'One Tap: Improving Reaction Time & Bullseye Precision', tag: 'Tips' },
];

export default function BlogPage() {
  return (
    <div className="max-w-3xl mx-auto px-3 py-5 space-y-5">
      <h1 className="text-2xl font-black flex items-center gap-2">
        <BookOpen className="w-6 h-6 text-[#FFD400]" />
        <span>EazeGames Blog</span>
      </h1>
      <div className="space-y-3">
        {POSTS.map((p) => (
          <div key={p.title} className="bg-[#2B5D8C] border border-white/15 rounded-2xl p-4 space-y-1">
            <span className="text-[10px] font-black uppercase bg-[#FFD400] text-[#1A365D] px-2 py-0.5 rounded-full">
              {p.tag}
            </span>
            <h2 className="font-bold text-base pt-1">{p.title}</h2>
            <Link href="/" className="text-xs text-[#FFD400] hover:underline inline-block pt-1">
              Play now →
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
