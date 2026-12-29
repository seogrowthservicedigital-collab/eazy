'use client';

import React, { useEffect, useState } from 'react';
import { History } from 'lucide-react';
import { Transaction } from '@/lib/types';

export default function HistoryPage() {
  const [txs, setTxs] = useState<Transaction[]>([]);

  useEffect(() => {
    fetch('/api/matches?scope=mine')
      .then((r) => r.json())
      .then((d) => {
        if (d.transactions) setTxs(d.transactions);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-3 py-5 space-y-4">
      <h1 className="text-2xl font-black flex items-center gap-2">
        <History className="w-6 h-6 text-[#FFD400]" />
        <span>History</span>
      </h1>

      {txs.length === 0 ? (
        <div className="bg-[#2B5D8C] border border-white/15 rounded-2xl p-8 text-center text-sm text-sky-200">
          No transactions yet. Deposit or play a match to see your history!
        </div>
      ) : (
        <div className="space-y-2">
          {txs.map((t) => (
            <div
              key={t.id}
              className="bg-[#2B5D8C] border border-white/15 rounded-xl p-3.5 flex items-center justify-between"
            >
              <div>
                <div className="font-bold text-sm">{t.description}</div>
                <div className="text-[11px] text-sky-200">{new Date(t.createdAt).toLocaleString()}</div>
              </div>
              <div className="text-right">
                <div className="font-black text-sm text-[#FFD400]">
                  {t.currency === 'EUR' ? `€${t.amount.toFixed(2)}` : `${t.amount} G`}
                </div>
                <div className="text-[10px] uppercase text-emerald-300">{t.status}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
