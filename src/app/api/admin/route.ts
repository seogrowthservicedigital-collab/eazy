import { NextRequest, NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/db';
import { getSupabaseAdmin } from '@/lib/supabase';
import { INITIAL_GAMES } from '@/lib/games-data';
import { GameConfig, PlatformSettings } from '@/lib/types';

const CMS_BUCKET = 'cms-data';

async function ensureCmsBucket() {
  const supabase = getSupabaseAdmin();
  await supabase.storage.createBucket(CMS_BUCKET, { public: false }).catch(() => {});
}

async function readCmsJson<T>(fileName: string, fallback: T): Promise<T> {
  try {
    await ensureCmsBucket();
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.storage.from(CMS_BUCKET).download(fileName);
    if (error || !data) return fallback;
    return JSON.parse(await data.text()) as T;
  } catch {
    return fallback;
  }
}

async function writeCmsJson<T>(fileName: string, value: T): Promise<void> {
  await ensureCmsBucket();
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.storage
    .from(CMS_BUCKET)
    .upload(fileName, JSON.stringify(value), {
      contentType: 'application/json',
      upsert: true,
    });
  if (error) {
    throw new Error(error.message);
  }
}

export async function GET() {
  const db = readDb();
  const games = await readCmsJson<GameConfig[]>('games.json', INITIAL_GAMES);
  const settings = await readCmsJson<PlatformSettings>('settings.json', db.settings);
  const totalUsers = db.users.length;
  const totalCashBalance = db.users.reduce((acc, u) => acc + u.cashBalance, 0);
  const pendingWithdrawals = db.withdrawals.filter((w) => w.status === 'pending').length;
  const pendingKyc = db.kycSubmissions.filter((k) => k.status === 'pending').length;

  return NextResponse.json({
    stats: {
      totalUsers,
      totalMatches: db.matches.length,
      totalCashBalance: Number(totalCashBalance.toFixed(2)),
      pendingWithdrawals,
      pendingKyc,
      totalPrizesAwardedEur: settings.totalPrizesAwardedEur,
    },
    users: db.users,
    games,
    matches: db.matches.slice(0, 50),
    transactions: db.transactions.slice(0, 50),
    withdrawals: db.withdrawals,
    kycSubmissions: db.kycSubmissions,
    settings,
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { action } = body;
  const db = readDb();

  if (action === 'toggleBan') {
    const user = db.users.find((u) => u.id === body.userId);
    if (user) {
      user.banned = !user.banned;
      writeDb(db);
    }
    return NextResponse.json({ ok: true });
  }

  if (action === 'adjustBalance') {
    const user = db.users.find((u) => u.id === body.userId);
    if (user) {
      if (typeof body.cashDelta === 'number') {
        user.cashBalance = Math.max(0, Number((user.cashBalance + body.cashDelta).toFixed(2)));
      }
      if (typeof body.coinsDelta === 'number') {
        user.eazeCoins = Math.max(0, user.eazeCoins + body.coinsDelta);
      }
      db.transactions.unshift({
        id: `tx-${Date.now()}`,
        userId: user.id,
        username: user.username,
        type: 'bonus',
        amount: body.cashDelta || body.coinsDelta || 0,
        currency: body.cashDelta ? 'EUR' : 'COINS',
        status: 'completed',
        description: `Admin balance adjustment`,
        createdAt: new Date().toISOString(),
      });
      writeDb(db);
    }
    return NextResponse.json({ ok: true });
  }

  if (action === 'withdrawalDecision') {
    const wd = db.withdrawals.find((w) => w.id === body.withdrawalId);
    if (wd && wd.status === 'pending') {
      wd.status = body.decision; // 'approved' | 'rejected'
      if (body.decision === 'rejected') {
        const user = db.users.find((u) => u.id === wd.userId);
        if (user) user.cashBalance = Number((user.cashBalance + wd.amount).toFixed(2));
      }
      writeDb(db);
    }
    return NextResponse.json({ ok: true });
  }

  if (action === 'kycDecision') {
    const kyc = db.kycSubmissions.find((k) => k.id === body.kycId);
    if (kyc && kyc.status === 'pending') {
      kyc.status = body.decision;
      const user = db.users.find((u) => u.id === kyc.userId);
      if (user) {
        user.kycStatus = body.decision;
        if (body.decision === 'approved') {
          user.kycTier = kyc.tier;
        }
      }
      writeDb(db);
    }
    return NextResponse.json({ ok: true });
  }

  if (action === 'toggleGame') {
    const games = await readCmsJson<GameConfig[]>('games.json', INITIAL_GAMES);
    const game = games.find((g) => g.slug === body.slug);
    if (game) {
      game.enabled = !game.enabled;
      await writeCmsJson('games.json', games);
    }
    return NextResponse.json({ ok: true });
  }

  if (action === 'addGame') {
    const games = await readCmsJson<GameConfig[]>('games.json', INITIAL_GAMES);
    const slug = String(body.slug || '')
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '-');
    if (!slug || games.some((g) => g.slug === slug)) {
      return NextResponse.json({ error: 'Invalid or duplicate slug' }, { status: 400 });
    }
    games.unshift({
      slug,
      name: String(body.name || slug),
      subtitle: String(body.subtitle || 'Skill Game'),
      activePlayers: Number(body.activePlayers) || 1200,
      category: body.category || 'Cards',
      gradient: 'from-amber-400 via-orange-500 to-rose-600',
      accentColor: '#F59E0B',
      emoji: String(body.emoji || '🎮'),
      description: String(body.description || 'Compete in fair skill-based matches.'),
      howToPlaySlides: [
        { title: 'Join Match', body: 'Select a Practice or Cash tier.' },
        { title: 'Score High', body: 'Outscore your opponent to win.' },
      ],
      strategyTips: ['Practice with EazeCoins first.'],
      enabled: true,
    });
    await writeCmsJson('games.json', games);
    return NextResponse.json({ ok: true });
  }

  if (action === 'editGame') {
    const games = await readCmsJson<GameConfig[]>('games.json', INITIAL_GAMES);
    const game = games.find((g) => g.slug === body.slug);
    if (!game) {
      return NextResponse.json({ error: 'App not found' }, { status: 404 });
    }
    if (body.name) game.name = String(body.name).trim();
    if (body.category) game.category = body.category;
    if (body.subtitle !== undefined) game.subtitle = String(body.subtitle);
    await writeCmsJson('games.json', games);
    return NextResponse.json({ ok: true });
  }

  if (action === 'deleteGame') {
    const games = await readCmsJson<GameConfig[]>('games.json', INITIAL_GAMES);
    const filtered = games.filter((g) => g.slug !== body.slug);
    await writeCmsJson('games.json', filtered);
    return NextResponse.json({ ok: true });
  }

  if (action === 'updateSettings') {
    const current = await readCmsJson<PlatformSettings>('settings.json', db.settings);
    const updated = { ...current, ...(body.settings || {}) };
    await writeCmsJson('settings.json', updated);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: 'Unknown admin action' }, { status: 400 });
}
