'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  Users,
  Landmark,
  Gamepad2,
  Activity,
  Settings,
  ArrowLeft,
  Check,
  X,
  Ban,
} from 'lucide-react';
import {
  GameConfig,
  KycSubmission,
  MatchRecord,
  PlatformSettings,
  Transaction,
  User,
  WithdrawalRequest,
} from '@/lib/types';

type Tab = 'users' | 'withdrawals' | 'kyc' | 'games' | 'audit' | 'settings';

export default function AdminPanelPage() {
  const [tab, setTab] = useState<Tab>('users');
  const [stats, setStats] = useState<Record<string, number>>({});
  const [users, setUsers] = useState<User[]>([]);
  const [games, setGames] = useState<GameConfig[]>([]);
  const [matches, setMatches] = useState<MatchRecord[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);
  const [kycList, setKycList] = useState<KycSubmission[]>([]);
  const [settings, setSettings] = useState<PlatformSettings | null>(null);
  const [search, setSearch] = useState('');

  const loadData = async () => {
    const res = await fetch('/api/admin', { cache: 'no-store' });
    const d = await res.json();
    if (d.stats) setStats(d.stats);
    if (d.users) setUsers(d.users);
    if (d.games) setGames(d.games);
    if (d.matches) setMatches(d.matches);
    if (d.transactions) setTransactions(d.transactions);
    if (d.withdrawals) setWithdrawals(d.withdrawals);
    if (d.kycSubmissions) setKycList(d.kycSubmissions);
    if (d.settings) setSettings(d.settings);
  };

  useEffect(() => {
    loadData();
  }, []);

  const postAdmin = async (payload: Record<string, unknown>) => {
    await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    await loadData();
  };

  const filteredUsers = users.filter(
    (u) =>
      u.username.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <ShieldCheck className="w-6 h-6 text-[#FFD400]" />
          <h1 className="font-black text-lg">EazeGames Admin Panel (A–Z)</h1>
        </div>
        <Link
          href="/"
          className="flex items-center gap-1.5 text-xs font-bold bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-full"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Site
        </Link>
      </header>

      <div className="max-w-6xl mx-auto p-4 space-y-6">
        {/* KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'Total Users', val: stats.totalUsers ?? 0 },
            { label: 'Matches', val: stats.totalMatches ?? 0 },
            { label: 'User Balances', val: `€${(stats.totalCashBalance ?? 0).toFixed(2)}` },
            { label: 'Pending Withdraws', val: stats.pendingWithdrawals ?? 0 },
            { label: 'Pending KYC', val: stats.pendingKyc ?? 0 },
            { label: 'Prizes Awarded', val: `€${(stats.totalPrizesAwardedEur ?? 0).toLocaleString()}` },
          ].map((k) => (
            <div key={k.label} className="bg-slate-900 border border-slate-800 rounded-xl p-3.5">
              <div className="text-[11px] text-slate-400">{k.label}</div>
              <div className="text-lg font-black text-[#FFD400] mt-0.5">{k.val}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
          {[
            { id: 'users', label: 'Users', icon: Users },
            { id: 'withdrawals', label: 'Withdrawals', icon: Landmark },
            { id: 'kyc', label: 'KYC Queue', icon: ShieldCheck },
            { id: 'games', label: 'Games (11)', icon: Gamepad2 },
            { id: 'audit', label: 'Matches & Tx', icon: Activity },
            { id: 'settings', label: 'Settings', icon: Settings },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id as Tab)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition ${
                  tab === t.id ? 'bg-[#FFD400] text-slate-950' : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        {tab === 'users' && (
          <div className="space-y-3">
            <input
              placeholder="Search users by username or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-sm"
            />
            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-800/60 text-slate-400 uppercase">
                  <tr>
                    <th className="p-3">User</th>
                    <th className="p-3">Role / KYC</th>
                    <th className="p-3">Cash</th>
                    <th className="p-3">Coins</th>
                    <th className="p-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {filteredUsers.map((u) => (
                    <tr key={u.id}>
                      <td className="p-3">
                        <div className="font-bold">{u.username}</div>
                        <div className="text-slate-400">{u.email}</div>
                      </td>
                      <td className="p-3">
                        <span className="uppercase font-bold">{u.role}</span> • Tier {u.kycTier}
                        {u.banned && <span className="ml-2 text-rose-400 font-bold">(BANNED)</span>}
                      </td>
                      <td className="p-3 font-bold text-emerald-400">€{u.cashBalance.toFixed(2)}</td>
                      <td className="p-3 font-bold text-[#FFD400]">{u.eazeCoins} G</td>
                      <td className="p-3 flex flex-wrap gap-1.5">
                        <button
                          onClick={() => postAdmin({ action: 'adjustBalance', userId: u.id, cashDelta: 10 })}
                          className="bg-emerald-600/20 text-emerald-300 px-2 py-1 rounded font-bold"
                        >
                          +€10
                        </button>
                        <button
                          onClick={() => postAdmin({ action: 'adjustBalance', userId: u.id, coinsDelta: 100 })}
                          className="bg-amber-600/20 text-amber-300 px-2 py-1 rounded font-bold"
                        >
                          +100G
                        </button>
                        <button
                          onClick={() => postAdmin({ action: 'toggleBan', userId: u.id })}
                          className="bg-rose-600/20 text-rose-300 px-2 py-1 rounded font-bold flex items-center gap-1"
                        >
                          <Ban className="w-3 h-3" /> {u.banned ? 'Unban' : 'Ban'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'withdrawals' && (
          <div className="space-y-2">
            {withdrawals.map((w) => (
              <div
                key={w.id}
                className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="font-bold text-sm">
                    {w.username} — €{w.amount.toFixed(2)} (Net €{w.netAmount.toFixed(2)})
                  </div>
                  <div className="text-xs text-slate-400">
                    IBAN: {w.iban} • {w.accountHolder}
                  </div>
                </div>
                {w.status === 'pending' ? (
                  <div className="flex gap-2">
                    <button
                      onClick={() =>
                        postAdmin({ action: 'withdrawalDecision', withdrawalId: w.id, decision: 'approved' })
                      }
                      className="bg-emerald-600 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1"
                    >
                      <Check className="w-3.5 h-3.5" /> Approve
                    </button>
                    <button
                      onClick={() =>
                        postAdmin({ action: 'withdrawalDecision', withdrawalId: w.id, decision: 'rejected' })
                      }
                      className="bg-rose-600 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1"
                    >
                      <X className="w-3.5 h-3.5" /> Reject
                    </button>
                  </div>
                ) : (
                  <span className="text-xs uppercase font-bold text-slate-400">{w.status}</span>
                )}
              </div>
            ))}
          </div>
        )}

        {tab === 'kyc' && (
          <div className="space-y-2">
            {kycList.map((k) => (
              <div
                key={k.id}
                className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="font-bold text-sm">
                    {k.username} — Tier {k.tier} ({k.fullName})
                  </div>
                  <div className="text-xs text-slate-400">
                    {k.country} • {k.documentType || 'ID'}
                  </div>
                </div>
                {k.status === 'pending' ? (
                  <div className="flex gap-2">
                    <button
                      onClick={() => postAdmin({ action: 'kycDecision', kycId: k.id, decision: 'approved' })}
                      className="bg-emerald-600 px-3 py-1.5 rounded-lg text-xs font-bold"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => postAdmin({ action: 'kycDecision', kycId: k.id, decision: 'rejected' })}
                      className="bg-rose-600 px-3 py-1.5 rounded-lg text-xs font-bold"
                    >
                      Reject
                    </button>
                  </div>
                ) : (
                  <span className="text-xs uppercase font-bold text-slate-400">{k.status}</span>
                )}
              </div>
            ))}
          </div>
        )}

        {tab === 'games' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {games.map((g) => (
              <div
                key={g.slug}
                className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl">{g.emoji}</span>
                  <div>
                    <div className="font-bold text-sm">{g.name}</div>
                    <div className="text-xs text-slate-400">{g.activePlayers.toLocaleString()} players</div>
                  </div>
                </div>
                <button
                  onClick={() => postAdmin({ action: 'toggleGame', slug: g.slug })}
                  className={`px-3 py-1 rounded-full text-xs font-bold ${
                    g.enabled ? 'bg-emerald-600/20 text-emerald-300' : 'bg-rose-600/20 text-rose-300'
                  }`}
                >
                  {g.enabled ? 'Enabled' : 'Disabled'}
                </button>
              </div>
            ))}
          </div>
        )}

        {tab === 'audit' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
              <h3 className="font-bold text-sm text-[#FFD400]">Recent Matches</h3>
              {matches.slice(0, 10).map((m) => (
                <div key={m.id} className="text-xs border-b border-slate-800 pb-2 flex justify-between">
                  <span>
                    {m.username} • {m.gameName} ({m.tierName})
                  </span>
                  <span className="font-bold">{m.won ? 'WON' : 'LOST'}</span>
                </div>
              ))}
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
              <h3 className="font-bold text-sm text-[#FFD400]">Recent Transactions</h3>
              {transactions.slice(0, 10).map((t) => (
                <div key={t.id} className="text-xs border-b border-slate-800 pb-2 flex justify-between">
                  <span>
                    {t.username} — {t.description}
                  </span>
                  <span className="font-bold">
                    {t.currency === 'EUR' ? `€${t.amount}` : `${t.amount} G`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'settings' && settings && (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 max-w-lg space-y-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Announcement Ticker</label>
              <input
                value={settings.announcementText}
                onChange={(e) => setSettings({ ...settings, announcementText: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Max Welcome Bonus (€)</label>
              <input
                type="number"
                value={settings.welcomeBonusMaxEur}
                onChange={(e) => setSettings({ ...settings, welcomeBonusMaxEur: Number(e.target.value) })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <button
              onClick={() => postAdmin({ action: 'updateSettings', settings })}
              className="bg-[#FFD400] text-slate-950 font-black text-xs px-5 py-2.5 rounded-full"
            >
              Save Platform Settings
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
