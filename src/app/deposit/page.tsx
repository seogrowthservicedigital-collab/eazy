'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { CreditCard, CheckCircle2, Copy, ArrowRight } from 'lucide-react';

const PAYMENT_METHODS = [
  'UPI (GPay / PhonePe)',
  'Paytm',
  'Razorpay',
  'PayPal',
  'Credit / Debit Card',
  'Apple Pay',
  'iDEAL',
  'Bank Transfer',
];

const CASH_TIERS = [
  { amount: 5, bonus: 5 },
  { amount: 10, bonus: 10 },
  { amount: 20, bonus: 20 },
  { amount: 30, bonus: 30, popular: true },
];

const COIN_PACKS = [
  { coins: 600, price: 1.99 },
  { coins: 3500, price: 4.99 },
  { coins: 20000, price: 19.99 },
];

export default function DepositPage() {
  const { user, setUser } = useApp();
  const [method, setMethod] = useState('iDEAL');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleDeposit = async (amount: number) => {
    setLoading(true);
    setMsg('');
    const res = await fetch('/api/wallet', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'deposit', amount, method }),
    });
    const data = await res.json();
    setLoading(false);
    if (res.ok && data.user) {
      setUser(data.user);
      setMsg(`Deposited €${amount} + €${data.bonus} Bonus Cash via ${method}!`);
    } else {
      setMsg(data.error || 'Deposit failed');
    }
  };

  const handleBuyCoins = async (coins: number, price: number) => {
    setLoading(true);
    setMsg('');
    const res = await fetch('/api/wallet', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'buyCoins', coins, price, method }),
    });
    const data = await res.json();
    setLoading(false);
    if (res.ok && data.user) {
      setUser(data.user);
      setMsg(`Added ${coins.toLocaleString()} EazeCoins!`);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-3 py-5 space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black">Add Money</h1>
        <Link
          href="/withdraw"
          className="text-xs font-bold bg-white/10 hover:bg-white/20 px-3.5 py-2 rounded-full flex items-center gap-1"
        >
          <span>Withdraw</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {msg && (
        <div className="bg-emerald-500/20 border border-emerald-400 text-emerald-200 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{msg}</span>
        </div>
      )}

      {/* Cash Welcome Bonus Tiers */}
      <section className="bg-[#2B5D8C] border border-white/15 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-black text-[#FFD400]">100% Welcome Bonus Cash</h2>
            <p className="text-xs text-sky-200">Deposit up to €30 and get double playing balance</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {CASH_TIERS.map((t) => (
            <button
              key={t.amount}
              disabled={loading}
              onClick={() => handleDeposit(t.amount)}
              className={`relative rounded-2xl p-4 text-center border transition hover:scale-105 ${
                t.popular
                  ? 'bg-gradient-to-b from-[#FF7A00] to-orange-600 border-yellow-300 shadow-lg'
                  : 'bg-[#1E476D] border-white/15 hover:bg-[#235380]'
              }`}
            >
              {t.popular && (
                <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-[#FFD400] text-[#1A365D] text-[10px] font-black px-2 py-0.5 rounded-full">
                  BEST VALUE
                </span>
              )}
              <div className="text-2xl font-black">€{t.amount}</div>
              <div className="text-xs font-bold text-[#FFD400] mt-1">+ €{t.bonus} Bonus</div>
            </button>
          ))}
        </div>
      </section>

      {/* EazeCoins Packs */}
      <section className="bg-[#2B5D8C] border border-white/15 rounded-2xl p-5 space-y-3">
        <h2 className="text-base font-extrabold">EazeCoins Packs</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {COIN_PACKS.map((p) => (
            <button
              key={p.coins}
              disabled={loading}
              onClick={() => handleBuyCoins(p.coins, p.price)}
              className="bg-[#1E476D] hover:bg-[#235380] border border-white/15 rounded-xl p-4 flex items-center justify-between"
            >
              <div className="text-left">
                <div className="font-black text-[#FFD400]">{p.coins.toLocaleString()} G</div>
                <div className="text-xs text-sky-200">EazeCoins</div>
              </div>
              <span className="bg-[#FFD400] text-[#1A365D] font-black text-xs px-3 py-1.5 rounded-full">
                €{p.price}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Payment Methods */}
      <section className="bg-[#2B5D8C] border border-white/15 rounded-2xl p-5 space-y-3">
        <h2 className="text-sm font-bold flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-[#FFD400]" />
          <span>Select Payment Method</span>
        </h2>
        <div className="flex flex-wrap gap-2">
          {PAYMENT_METHODS.map((pm) => (
            <button
              key={pm}
              onClick={() => setMethod(pm)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                method === pm
                  ? 'bg-[#FFD400] text-[#1A365D] border-white'
                  : 'bg-[#1E476D] text-white/80 border-white/10 hover:bg-white/10'
              }`}
            >
              {pm}
            </button>
          ))}
        </div>
      </section>

      {/* Referral Code */}
      <section className="bg-[#1E476D] border border-white/15 rounded-2xl p-4 flex items-center justify-between">
        <div>
          <div className="text-xs text-sky-200">Your Referral Code</div>
          <div className="font-black text-base text-[#FFD400]">{user?.referralCode || 'GUEST8570'}</div>
        </div>
        <button
          onClick={() => {
            navigator.clipboard?.writeText(user?.referralCode || '');
            setMsg('Referral code copied!');
          }}
          className="flex items-center gap-1.5 bg-white/10 hover:bg-white/20 px-3 py-2 rounded-lg text-xs font-bold"
        >
          <Copy className="w-3.5 h-3.5" /> Copy
        </button>
      </section>
    </div>
  );
}
