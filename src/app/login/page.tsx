'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';

export default function LoginPage() {
  const { setUser } = useApp();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    const res = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'login', email, password }),
    });
    const d = await res.json();
    if (res.ok && d.user) {
      setUser(d.user);
      router.push(d.user.role === 'admin' ? '/admin' : '/');
    } else {
      setErr(d.error || 'Login failed');
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-10">
      <div className="bg-[#2B5D8C] border border-white/15 rounded-2xl p-6 space-y-4 shadow-xl">
        <h1 className="text-2xl font-black text-center">Log In</h1>
        {err && <div className="bg-rose-500/20 border border-rose-400 text-rose-200 text-xs p-3 rounded-xl">{err}</div>}
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-sky-200 mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#1E476D] border border-white/15 rounded-xl px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-sky-200 mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#1E476D] border border-white/15 rounded-xl px-3 py-2.5 text-sm"
            />
          </div>
          <button className="w-full bg-[#FFD400] hover:bg-yellow-300 text-[#1A365D] font-black py-3 rounded-full">
            Log In
          </button>
        </form>
        <div className="text-center text-xs text-sky-200 space-y-1">
          <p>
            Don&apos;t have an account?{' '}
            <Link href="/signup" className="text-[#FFD400] font-bold hover:underline">
              Sign up.
            </Link>
          </p>
          <p className="text-[11px] opacity-75 pt-2">
            Admin demo: <code>admin@eazegames.com</code> / <code>admin123</code>
          </p>
        </div>
      </div>
    </div>
  );
}
