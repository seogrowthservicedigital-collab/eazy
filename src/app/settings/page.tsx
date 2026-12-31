'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { Settings, Volume2, ShieldCheck, Landmark, CheckCircle2 } from 'lucide-react';

export default function SettingsPage() {
  const { user, setUser } = useApp();
  const [username, setUsername] = useState(user?.username || '');
  const [msg, setMsg] = useState('');

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'updateProfile', username }),
    });
    const d = await res.json();
    if (d.user) {
      setUser(d.user);
      setMsg('Settings saved!');
    }
  };

  const toggleSound = async () => {
    const res = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'updateProfile', soundEnabled: !user?.soundEnabled }),
    });
    const d = await res.json();
    if (d.user) setUser(d.user);
  };

  return (
    <div className="max-w-xl mx-auto px-3 py-5 space-y-5">
      <h1 className="text-2xl font-black flex items-center gap-2">
        <Settings className="w-6 h-6 text-[#FFD400]" />
        <span>Settings</span>
      </h1>

      {msg && (
        <div className="bg-emerald-500/20 border border-emerald-400 text-emerald-200 p-3 rounded-xl text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{msg}</span>
        </div>
      )}

      <form onSubmit={save} className="bg-[#2B5D8C] border border-white/15 rounded-2xl p-5 space-y-3">
        <label className="block text-xs font-bold text-sky-200">Username</label>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder={user?.username}
          className="w-full bg-[#1E476D] border border-white/15 rounded-xl px-3 py-2 text-sm"
        />
        <button className="bg-[#FFD400] text-[#1A365D] font-black text-xs px-5 py-2.5 rounded-full">
          Save Username
        </button>
      </form>

      <div className="bg-[#2B5D8C] border border-white/15 rounded-2xl divide-y divide-white/10">
        <button onClick={toggleSound} className="w-full p-4 flex items-center justify-between text-sm font-bold">
          <span className="flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-sky-300" /> Sound Effects
          </span>
          <span className="text-xs text-[#FFD400]">{user?.soundEnabled ? 'ON' : 'OFF'}</span>
        </button>
        <Link href="/withdraw" className="p-4 flex items-center justify-between text-sm font-bold hover:bg-white/5">
          <span className="flex items-center gap-2">
            <Landmark className="w-4 h-4 text-sky-300" /> Withdraw & Payments
          </span>
          <span className="text-xs text-sky-200">→</span>
        </Link>
        <Link
          href="/user-verification"
          className="p-4 flex items-center justify-between text-sm font-bold hover:bg-white/5"
        >
          <span className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" /> Identity Verification (KYC)
          </span>
          <span className="text-xs text-[#FFD400]">Tier {user?.kycTier ?? 0}</span>
        </Link>
      </div>
    </div>
  );
}
