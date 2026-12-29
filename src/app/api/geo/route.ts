import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  // Check standard CDN/proxy country headers first
  const headerCountry =
    req.headers.get('x-vercel-ip-country') ||
    req.headers.get('cf-ipcountry') ||
    req.headers.get('x-country-code') ||
    '';

  const acceptLang = (req.headers.get('accept-language') || '').toLowerCase();
  const { searchParams } = new URL(req.url);
  const override = searchParams.get('country')?.toUpperCase();

  let country = override || headerCountry.toUpperCase();

  if (!country) {
    if (acceptLang.includes('hi') || acceptLang.includes('en-in')) {
      country = 'IN';
    } else if (acceptLang.startsWith('fr')) {
      country = 'FR';
    } else if (acceptLang.startsWith('es')) {
      country = 'ES';
    } else if (acceptLang.startsWith('nl')) {
      country = 'NL';
    } else if (acceptLang.startsWith('de')) {
      country = 'DE';
    } else {
      country = 'IN'; // Default to India/Global
    }
  }

  const isIndia = country === 'IN';
  const currency = isIndia ? 'INR' : country === 'US' ? 'USD' : 'EUR';
  const symbol = isIndia ? '₹' : country === 'US' ? '$' : '€';
  const rate = isIndia ? 90 : country === 'US' ? 1.1 : 1;

  const langMap: Record<string, string> = {
    IN: 'EN',
    FR: 'FR',
    ES: 'ES',
    NL: 'NL',
    DE: 'DE',
  };

  return NextResponse.json({
    country,
    currency,
    symbol,
    rate,
    suggestedLanguage: langMap[country] || 'EN',
  });
}
