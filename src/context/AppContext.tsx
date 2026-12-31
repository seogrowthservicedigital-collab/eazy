'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { PlatformSettings, User } from '@/lib/types';
import { ExtendedLanguage, TRANSLATIONS } from '@/lib/i18n';

interface GeoInfo {
  country: string;
  currency: 'INR' | 'EUR' | 'USD';
  symbol: string;
  rate: number;
}

interface AppContextType {
  user: User | null;
  settings: PlatformSettings | null;
  language: ExtendedLanguage;
  setLanguage: (lang: ExtendedLanguage) => void;
  geo: GeoInfo;
  formatPrice: (eurAmount: number) => string;
  t: (typeof TRANSLATIONS)['EN'];
  refreshUser: () => Promise<void>;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  showDailyBonus: boolean;
  setShowDailyBonus: (v: boolean) => void;
  claimDailyBonus: () => Promise<void>;
}

const DEFAULT_GEO: GeoInfo = { country: 'IN', currency: 'INR', symbol: '₹', rate: 90 };

const AppContext = createContext<AppContextType>({
  user: null,
  settings: null,
  language: 'EN',
  setLanguage: () => {},
  geo: DEFAULT_GEO,
  formatPrice: (v) => `₹${Math.round(v * 90)}`,
  t: TRANSLATIONS.EN,
  refreshUser: async () => {},
  setUser: () => {},
  showDailyBonus: false,
  setShowDailyBonus: () => {},
  claimDailyBonus: async () => {},
});

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [settings, setSettings] = useState<PlatformSettings | null>(null);
  const [language, setLanguage] = useState<ExtendedLanguage>('EN');
  const [geo, setGeo] = useState<GeoInfo>(DEFAULT_GEO);
  const [showDailyBonus, setShowDailyBonus] = useState(false);

  const refreshUser = async () => {
    try {
      const res = await fetch('/api/auth', { cache: 'no-store' });
      const data = await res.json();
      if (data.user) {
        setUser(data.user);
        const today = new Date().toISOString().slice(0, 10);
        if (data.user.lastLoginBonusDate !== today) {
          setShowDailyBonus(true);
        }
      }
      if (data.settings) setSettings(data.settings);
    } catch (e) {
      console.error('Failed to load user', e);
    }
  };

  useEffect(() => {
    refreshUser();
    fetch('/api/geo')
      .then((r) => r.json())
      .then((g) => {
        if (g.country) {
          setGeo({
            country: g.country,
            currency: g.currency,
            symbol: g.symbol,
            rate: g.rate,
          });
          if (g.suggestedLanguage && TRANSLATIONS[g.suggestedLanguage as ExtendedLanguage]) {
            setLanguage(g.suggestedLanguage as ExtendedLanguage);
          }
        }
      })
      .catch(() => {});
  }, []);

  const formatPrice = (eurAmount: number) => {
    const converted = eurAmount * geo.rate;
    if (geo.currency === 'INR') {
      return `₹${Math.round(converted).toLocaleString('en-IN')}`;
    }
    return `${geo.symbol}${converted.toFixed(2)}`;
  };

  const claimDailyBonus = async () => {
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'claimDailyBonus' }),
      });
      const data = await res.json();
      if (data.user) setUser(data.user);
      setShowDailyBonus(false);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <AppContext.Provider
      value={{
        user,
        settings,
        language,
        setLanguage,
        geo,
        formatPrice,
        t: TRANSLATIONS[language] || TRANSLATIONS.EN,
        refreshUser,
        setUser,
        showDailyBonus,
        setShowDailyBonus,
        claimDailyBonus,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
