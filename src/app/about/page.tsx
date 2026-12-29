import React from 'react';

export default function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">
      <h1 className="text-2xl font-black">About EazeGames</h1>
      <div className="bg-[#2B5D8C] border border-white/15 rounded-2xl p-5 space-y-3 text-sm text-sky-100 leading-relaxed">
        <p>
          EazeGames is a leading real-money skill gaming platform serving players across India and Worldwide with over
          4,000,000 registered accounts.
        </p>
        <p>
          Cash competitions and instant payouts (UPI, Paytm, Bank Transfer, PayPal &amp; Cards) are available for
          eligible players in India, Europe, and worldwide, while free EazeCoins practice is open globally.
        </p>
      </div>
    </div>
  );
}
