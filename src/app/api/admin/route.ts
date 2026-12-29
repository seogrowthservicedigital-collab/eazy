import { NextRequest, NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/db';

export async function GET() {
  const db = readDb();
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
      totalPrizesAwardedEur: db.settings.totalPrizesAwardedEur,
    },
    users: db.users,
    games: db.games,
    matches: db.matches.slice(0, 50),
    transactions: db.transactions.slice(0, 50),
    withdrawals: db.withdrawals,
    kycSubmissions: db.kycSubmissions,
    settings: db.settings,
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
    const game = db.games.find((g) => g.slug === body.slug);
    if (game) {
      game.enabled = !game.enabled;
      writeDb(db);
    }
    return NextResponse.json({ ok: true });
  }

  if (action === 'updateSettings') {
    db.settings = { ...db.settings, ...body.settings };
    writeDb(db);
    return NextResponse.json({ ok: true, settings: db.settings });
  }

  return NextResponse.json({ error: 'Unknown admin action' }, { status: 400 });
}
