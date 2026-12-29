'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { ShieldCheck, CheckCircle2 } from 'lucide-react';

export default function VerificationPage() {
  const { user, setUser } = useApp();
  const [fullName, setFullName] = useState('');
  const [country, setCountry] = useState(user?.country || 'Netherlands');
  const [address, setAddress] = useState('');
  const [dob, setDob] = useState('');
  const [documentType, setDocumentType] = useState('Passport');
  const [msg, setMsg] = useState('');

  const submitKyc = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/kyc', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tier: Math.min(3, (user?.kycTier ?? 0) + 1),
        fullName,
        country,
        address,
        dob,
        documentType,
      }),
    });
    const d = await res.json();
    if (d.user) {
      setUser(d.user);
      setMsg('KYC verification submitted! An admin will review it shortly.');
    }
  };

  return (
    <div className="max-w-xl mx-auto px-3 py-5 space-y-5">
      <h1 className="text-2xl font-black flex items-center gap-2">
        <ShieldCheck className="w-6 h-6 text-emerald-400" />
        <span>User Verification (KYC)</span>
      </h1>

      <div className="grid grid-cols-4 gap-2 text-center text-xs">
        {[
          { t: 0, label: 'Email' },
          { t: 1, label: 'Name & Country' },
          { t: 2, label: 'Address & DOB' },
          { t: 3, label: 'ID / Passport' },
        ].map((item) => (
          <div
            key={item.t}
            className={`p-2.5 rounded-xl border ${
              (user?.kycTier ?? 0) >= item.t
                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 font-bold'
                : 'bg-[#2B5D8C] border-white/10 text-sky-200'
            }`}
          >
            <div>Tier {item.t}</div>
            <div className="text-[10px]">{item.label}</div>
          </div>
        ))}
      </div>

      {msg && (
        <div className="bg-emerald-500/20 border border-emerald-400 text-emerald-200 p-3 rounded-xl text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{msg}</span>
        </div>
      )}

      <form onSubmit={submitKyc} className="bg-[#2B5D8C] border border-white/15 rounded-2xl p-5 space-y-3">
        <div>
          <label className="block text-xs font-bold text-sky-200 mb-1">Full Legal Name</label>
          <input
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full bg-[#1E476D] border border-white/15 rounded-xl px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-sky-200 mb-1">Country</label>
          <input
            required
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="w-full bg-[#1E476D] border border-white/15 rounded-xl px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-sky-200 mb-1">Address</label>
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full bg-[#1E476D] border border-white/15 rounded-xl px-3 py-2 text-sm"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-sky-200 mb-1">Date of Birth</label>
            <input
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="w-full bg-[#1E476D] border border-white/15 rounded-xl px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-sky-200 mb-1">ID Document</label>
            <select
              value={documentType}
              onChange={(e) => setDocumentType(e.target.value)}
              className="w-full bg-[#1E476D] border border-white/15 rounded-xl px-3 py-2 text-sm"
            >
              <option>Passport</option>
              <option>National ID</option>
              <option>Driver License</option>
            </select>
          </div>
        </div>
        <button className="w-full bg-[#FFD400] text-[#1A365D] font-black py-3 rounded-full">
          Submit Verification
        </button>
      </form>
    </div>
  );
}
