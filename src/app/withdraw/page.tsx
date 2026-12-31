'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Landmark, CheckCircle2 } from 'lucide-react';

export default function WithdrawPage() {
  const { user, setUser } = useApp();
  const [amount, setAmount] = useState('20');
  const [iban, setIban] = useState('');
  const [holder, setHolder] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const numAmount = Number(amount) || 0;
  const fee = Number((numAmount * 0.01).toFixed(2));
  const receivable = Math.max(0, Number((numAmount - fee).toFixed(2)));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    const res = await fetch('/api/wallet', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'withdraw',
        amount: numAmount,
        iban,
        accountHolder: holder || user?.username,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      if (data.user) setUser(data.user);
      setMsg(`Withdrawal request for €${numAmount.toFixed(2)} submitted for admin approval.`);
      setIban('');
    } else {
      setErr(data.error || 'Withdrawal failed');
    }
  };

  return (
    <div className="max-w-xl mx-auto px-3 py-5 space-y-5">
      <h1 className="text-2xl font-black flex items-center gap-2">
        <Landmark className="w-6 h-6 text-[#FFD400]" />
        <span>Withdraw Money</span>
      </h1>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-[#2B5D8C] border border-white/15 rounded-xl p-4">
          <div className="text-xs text-sky-200">Withdrawable Cash</div>
          <div className="text-2xl font-black text-emerald-300">€{(user?.cashBalance ?? 0).toFixed(2)}</div>
        </div>
        <div className="bg-[#2B5D8C] border border-white/15 rounded-xl p-4">
          <div className="text-xs text-sky-200">Non-withdrawable Bonus</div>
          <div className="text-2xl font-black text-[#FFD400]">€{(user?.bonusCash ?? 0).toFixed(2)}</div>
        </div>
      </div>

      {msg && (
        <div className="bg-emerald-500/20 border border-emerald-400 text-emerald-200 p-3 rounded-xl text-sm flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{msg}</span>
        </div>
      )}
      {err && <div className="bg-rose-500/20 border border-rose-400 text-rose-200 p-3 rounded-xl text-sm">{err}</div>}

      <form onSubmit={handleSubmit} className="bg-[#2B5D8C] border border-white/15 rounded-2xl p-5 space-y-4">
        <div>
          <label className="block text-xs font-bold text-sky-200 mb-1">Account Holder Name</label>
          <input
            type="text"
            value={holder}
            onChange={(e) => setHolder(e.target.value)}
            placeholder={user?.username || 'Full Name'}
            className="w-full bg-[#1E476D] border border-white/15 rounded-xl px-3 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-sky-200 mb-1">Bank IBAN</label>
          <input
            type="text"
            required
            value={iban}
            onChange={(e) => setIban(e.target.value)}
            placeholder="NL91 ABNA 0417 1643 00"
            className="w-full bg-[#1E476D] border border-white/15 rounded-xl px-3 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-sky-200 mb-1">Amount (€10 min)</label>
          <input
            type="number"
            min={10}
            step="0.01"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full bg-[#1E476D] border border-white/15 rounded-xl px-3 py-2.5 text-sm"
          />
        </div>

        <div className="bg-[#1E476D] rounded-xl p-3 text-xs space-y-1">
          <div className="flex justify-between">
            <span className="text-sky-200">Transaction Fee (1%)</span>
            <span>€{fee.toFixed(2)}</span>
          </div>
          <div className="flex justify-between font-black text-sm text-[#FFD400]">
            <span>Receivable Amount</span>
            <span>€{receivable.toFixed(2)}</span>
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-[#FFD400] hover:bg-yellow-300 text-[#1A365D] font-black py-3 rounded-full shadow-lg"
        >
          Withdraw Money
        </button>
      </form>
    </div>
  );
}
