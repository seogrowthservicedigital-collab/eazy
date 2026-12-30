'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Menu,
  X,
  Plus,
  ChevronDown,
  Home,
  History,
  User as UserIcon,
  Wallet,
  BookOpen,
  HelpCircle,
  Settings,
  ShieldCheck,
  LogIn,
  UserPlus,
  LogOut,
  Gamepad2,
  Gift,
  Trophy,
  Sparkles,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { ExtendedLanguage } from '@/lib/i18n';

const LANGUAGES: ExtendedLanguage[] = ['EN', 'HI', 'FR', 'ES', 'NL', 'DE'];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { user, language, setLanguage, geo, formatPrice, t, showDailyBonus, setShowDailyBonus, claimDailyBonus, refreshUser } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [ageVerified, setAgeVerified] = useState<boolean | null>(null);
  const pathname = usePathname();

  const isAdminRoute = pathname?.startsWith('/admin');

  const handleLogout = async () => {
    await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'logout' }),
    });
    await refreshUser();
    setUserMenuOpen(false);
    setDrawerOpen(false);
  };

  if (isAdminRoute) {
    return <div className="min-h-screen bg-slate-950 text-white">{children}</div>;
  }

  return (
    <div className="min-h-screen bg-[#22527D] text-white flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-[#3C8AED] shadow-md border-b border-white/15">
        <div className="max-w-5xl mx-auto px-3 h-14 flex items-center justify-between gap-2">
          {/* Left: Hamburger + Logo */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setDrawerOpen(true)}
              aria-label="Toggle aside menu"
              className="p-2 rounded-lg hover:bg-white/15 transition"
            >
              <Menu className="w-5 h-5 text-white" />
            </button>
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[#FFD400] text-[#1A365D] font-black text-lg flex items-center justify-center shadow">
                E
              </div>
              <span className="font-bold text-lg tracking-tight hidden sm:inline">EazeGames</span>
            </Link>
          </div>

          {/* Center-right: Cash, EazeCoins, Add money */}
          <div className="flex items-center gap-2">
            <Link
              href="/deposit"
              className="flex items-center gap-1.5 bg-[#22527D]/60 hover:bg-[#22527D]/80 px-2.5 py-1 rounded-full text-xs font-bold border border-white/15 transition"
            >
              <span className="w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[10px] font-black">
                {geo.symbol}
              </span>
              <span>{formatPrice((user?.cashBalance ?? 0) + (user?.bonusCash ?? 0))}</span>
            </Link>

            <Link
              href="/deposit"
              className="flex items-center gap-1.5 bg-[#22527D]/60 hover:bg-[#22527D]/80 px-2.5 py-1 rounded-full text-xs font-bold border border-white/15 transition"
            >
              <span className="w-4 h-4 rounded-full bg-[#FFD400] text-[#1A365D] flex items-center justify-center text-[10px] font-black">
                G
              </span>
              <span>{user?.eazeCoins ?? 100}</span>
            </Link>

            <Link
              href="/deposit"
              className="hidden sm:flex items-center gap-1 bg-[#FFD400] hover:bg-yellow-300 text-[#1A365D] font-extrabold text-xs px-3 py-1.5 rounded-full shadow transition"
            >
              <Plus className="w-3.5 h-3.5 stroke-[3]" />
              <span>Add money</span>
            </Link>

            {/* User Avatar & Dropdown */}
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen((v) => !v)}
                className="flex items-center gap-1.5 bg-white/10 hover:bg-white/20 px-2 py-1 rounded-full transition"
              >
                <div className="relative w-7 h-7 rounded-full bg-gradient-to-br from-sky-300 to-blue-700 flex items-center justify-center text-xs font-bold border border-white/40">
                  {user?.username?.slice(0, 2).toUpperCase() || 'GU'}
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#FFD400] text-[#1A365D] text-[9px] font-black flex items-center justify-center">
                    3
                  </span>
                </div>
                <span className="text-xs font-semibold max-w-[90px] truncate hidden md:inline">
                  {user?.username || 'Guest8570kyhz'}
                </span>
                <ChevronDown className="w-3.5 h-3.5 opacity-80" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-52 bg-[#1D4468] border border-white/15 rounded-xl shadow-2xl py-1.5 z-50 text-sm">
                  <div className="px-3 py-2 border-b border-white/10">
                    <p className="font-bold truncate">{user?.username}</p>
                    <p className="text-xs text-sky-200">
                      Level {user?.level ?? 1} • {user?.role === 'guest' ? 'Guest' : user?.role.toUpperCase()}
                    </p>
                  </div>
                  <Link
                    href="/profile"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 hover:bg-white/10"
                  >
                    <UserIcon className="w-4 h-4" /> Profile
                  </Link>
                  <Link
                    href="/settings"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 hover:bg-white/10"
                  >
                    <Settings className="w-4 h-4" /> Settings
                  </Link>
                  <Link
                    href="/admin"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 hover:bg-white/10 text-[#FFD400] font-semibold"
                  >
                    <ShieldCheck className="w-4 h-4" /> Admin Panel
                  </Link>
                  {user?.role === 'guest' ? (
                    <>
                      <Link
                        href="/login"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 hover:bg-white/10"
                      >
                        <LogIn className="w-4 h-4" /> Log In
                      </Link>
                      <Link
                        href="/signup"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 hover:bg-white/10"
                      >
                        <UserPlus className="w-4 h-4" /> Sign Up
                      </Link>
                    </>
                  ) : (
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-3 py-2 hover:bg-white/10 text-rose-300 text-left"
                    >
                      <LogOut className="w-4 h-4" /> Log Out
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Slide-out Aside Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setDrawerOpen(false)} />
          <aside className="relative w-72 max-w-[85vw] bg-[#1E476D] border-r-4 border-[#FFD400] h-full flex flex-col justify-between overflow-y-auto z-10 shadow-2xl">
            <div>
              <div className="p-4 flex items-center justify-between border-b border-white/10">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-[#FFD400] text-[#1A365D] font-black flex items-center justify-center">
                    E
                  </div>
                  <span className="font-bold text-lg">EazeGames</span>
                </div>
                <button onClick={() => setDrawerOpen(false)} className="p-1.5 rounded-lg hover:bg-white/10">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Language Selector */}
              <div className="px-4 py-3 border-b border-white/10">
                <p className="text-[11px] uppercase tracking-wider text-sky-200 mb-2 font-semibold">Language</p>
                <div className="flex gap-1.5">
                  {LANGUAGES.map((lang) => (
                    <button
                      key={lang}
                      onClick={() => setLanguage(lang)}
                      className={`px-2 py-1 rounded text-xs font-bold transition ${
                        language === lang
                          ? 'bg-[#FFD400] text-[#1A365D]'
                          : 'bg-white/10 text-white hover:bg-white/20'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>

              {/* Nav Links */}
              <nav className="p-2 space-y-0.5 text-sm">
                {[
                  { href: '/', label: 'Home', icon: Home },
                  { href: '/history', label: 'History', icon: History },
                  { href: '/profile', label: 'Profile', icon: UserIcon },
                  { href: '/deposit', label: 'Add money', icon: Wallet },
                  { href: '/blog', label: 'Blog', icon: BookOpen },
                  { href: '/settings', label: 'Settings', icon: Settings },
                  { href: '/user-verification', label: 'Verification (KYC)', icon: ShieldCheck },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setDrawerOpen(false)}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/10 transition"
                    >
                      <Icon className="w-4 h-4 text-sky-300" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
                <Link
                  href="/admin"
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-[#FFD400]/15 text-[#FFD400] font-bold hover:bg-[#FFD400]/25 transition"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Admin Panel (A-Z)</span>
                </Link>
                <a
                  href="#faq"
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/10 transition"
                >
                  <HelpCircle className="w-4 h-4 text-sky-300" />
                  <span>Help Centre</span>
                </a>
              </nav>

              <div className="px-4 py-2 flex gap-2">
                <Link
                  href="/login"
                  onClick={() => setDrawerOpen(false)}
                  className="flex-1 text-center py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold"
                >
                  Log In
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setDrawerOpen(false)}
                  className="flex-1 text-center py-2 rounded-lg bg-[#FFD400] text-[#1A365D] hover:bg-yellow-300 text-xs font-bold"
                >
                  Sign up
                </Link>
              </div>
            </div>

            {/* Drawer Footer */}
            <div className="p-4 border-t border-white/10 text-xs text-sky-200/80 space-y-2">
              <div className="flex flex-wrap gap-x-3 gap-y-1">
                <Link href="/about" onClick={() => setDrawerOpen(false)} className="hover:text-white">
                  About Us
                </Link>
                <Link href="/privacy-policy" onClick={() => setDrawerOpen(false)} className="hover:text-white">
                  Privacy Policy
                </Link>
                <Link href="/terms" onClick={() => setDrawerOpen(false)} className="hover:text-white">
                  Terms of Service
                </Link>
                <Link href="/cancellation" onClick={() => setDrawerOpen(false)} className="hover:text-white">
                  Cancellation Policy
                </Link>
              </div>
              <p className="text-[11px] opacity-75">© EazeGames BV, 2026 . All rights reserved .</p>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 pb-20">{children}</main>

      {/* Persistent Sticky Bottom Tab Bar */}
      <nav className="fixed bottom-0 inset-x-0 z-40 bg-[#3C8AED] border-t border-white/15 shadow-lg">
        <div className="max-w-5xl mx-auto grid grid-cols-4 h-16">
          {[
            { href: '/deposit', label: 'Add money', icon: Wallet },
            { href: '/', label: 'Games', icon: Gamepad2 },
            { href: '/rewards', label: 'Rewards', icon: Gift, badge: true },
            { href: '/results', label: 'Results', icon: Trophy },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = pathname === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`flex flex-col items-center justify-center gap-0.5 text-xs font-semibold transition relative ${
                  active ? 'text-[#FFD400]' : 'text-white/90 hover:text-white'
                }`}
              >
                <div className="relative">
                  <Icon className="w-5 h-5" />
                  {tab.badge && (
                    <span className="absolute -top-1 -right-2 w-2.5 h-2.5 rounded-full bg-[#FFD400] border border-[#3C8AED]" />
                  )}
                </div>
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Daily Login Bonus Modal */}
      {showDailyBonus && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#285B8B] border-2 border-[#FFD400] rounded-2xl max-w-md w-full p-5 shadow-2xl text-center">
            <div className="flex items-center justify-center gap-2 text-[#FFD400] font-black text-xl mb-1">
              <Sparkles className="w-6 h-6" />
              <span>Daily Login Bonus!</span>
            </div>
            <p className="text-xs text-sky-100 mb-4">
              Come back every day to build your streak and earn EazeCoins & Bonus Cash.
            </p>
            <div className="grid grid-cols-7 gap-1.5 mb-5">
              {[1, 2, 3, 4, 5, 6, 7].map((day) => {
                const current = ((user?.loginStreak ?? 0) % 7) + 1;
                const isToday = day === current;
                return (
                  <div
                    key={day}
                    className={`rounded-xl p-2 text-center border ${
                      isToday
                        ? 'bg-[#FFD400] text-[#1A365D] border-white font-black scale-105'
                        : 'bg-[#1E476D] border-white/15 text-white/80'
                    }`}
                  >
                    <div className="text-[10px]">Day {day}</div>
                    <div className="text-xs font-bold mt-1">{day === 7 ? '€0.20' : `+${day * 5}G`}</div>
                  </div>
                );
              })}
            </div>
            <div className="flex gap-2">
              <button
                onClick={claimDailyBonus}
                className="flex-1 bg-[#FFD400] hover:bg-yellow-300 text-[#1A365D] font-black py-2.5 rounded-full shadow-lg transition"
              >
                Claim Bonus
              </button>
              <button
                onClick={() => setShowDailyBonus(false)}
                className="px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-bold"
              >
                Later
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 18+ Age Verification Modal */}
      {ageVerified === null && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#1E476D] border-2 border-[#FFD400] rounded-2xl max-w-sm w-full p-6 shadow-2xl text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#FFD400] text-[#1A365D] font-black text-xl flex items-center justify-center mx-auto">
              18+
            </div>
            <h2 className="text-xl font-black text-white">Age Verification (18+)</h2>
            <p className="text-xs text-sky-100 leading-relaxed">
              You must be 18 years or older to access skill-gaming content on EazyEarning. Are you 18+?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setAgeVerified(true)}
                className="flex-1 bg-[#FFD400] hover:bg-yellow-300 text-[#1A365D] font-black py-2.5 rounded-full"
              >
                Yes, I am 18+
              </button>
              <button
                onClick={() => (window.location.href = 'https://www.google.com')}
                className="flex-1 bg-white/10 hover:bg-white/20 text-white font-bold py-2.5 rounded-full"
              >
                No
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
