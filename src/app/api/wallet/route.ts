import { NextRequest, NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/db';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { action } = body;
  const db = readDb();
  const userId = req.cookies.get('eaze_uid')?.value || 'guest-default';
  const user = db.users.find((u) => u.id === userId);

  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  if (action === 'deposit') {
    const amount = Number(body.amount);
    const method = String(body.method || 'iDEAL');
    if (isNaN(amount) || amount < 5) {
      return NextResponse.json({ error: 'Minimum deposit is €5' }, { status: 400 });
    }
    const bonus = Math.min(amount, db.settings.welcomeBonusMaxEur);
    user.cashBalance = Number((user.cashBalance + amount).toFixed(2));
    user.bonusCash = Number((user.bonusCash + bonus).toFixed(2));

    db.transactions.unshift({
      id: `tx-${Date.now()}`,
      userId: user.id,
      username: user.username,
      type: 'deposit',
      amount,
      currency: 'EUR',
      status: 'completed',
      method,
      description: `Deposit €${amount} + €${bonus} Bonus Cash (${method})`,
      createdAt: new Date().toISOString(),
    });
    writeDb(db);
    return NextResponse.json({ user, bonus });
  }

  if (action === 'buyCoins') {
    const coins = Number(body.coins);
    const price = Number(body.price);
    user.eazeCoins += coins;
    db.transactions.unshift({
      id: `tx-${Date.now()}`,
      userId: user.id,
      username: user.username,
      type: 'coin_pack',
      amount: coins,
      currency: 'COINS',
      status: 'completed',
      method: String(body.method || 'Card'),
      description: `Purchased ${coins.toLocaleString()} EazeCoins (€${price})`,
      createdAt: new Date().toISOString(),
    });
    writeDb(db);
    return NextResponse.json({ user });
  }

  if (action === 'withdraw') {
    const amount = Number(body.amount);
    const iban = String(body.iban || '').trim();
    const accountHolder = String(body.accountHolder || user.username).trim();
    if (isNaN(amount) || amount < 10) {
      return NextResponse.json({ error: 'Minimum withdrawal is €10' }, { status: 400 });
    }
    if (amount > user.cashBalance) {
      return NextResponse.json({ error: 'Insufficient withdrawable cash balance' }, { status: 400 });
    }
    if (!iban) {
      return NextResponse.json({ error: 'IBAN is required' }, { status: 400 });
    }
    const fee = Number((amount * 0.01).toFixed(2));
    const netAmount = Number((amount - fee).toFixed(2));
    user.cashBalance = Number((user.cashBalance - amount).toFixed(2));

    db.withdrawals.unshift({
      id: `wd-${Date.now()}`,
      userId: user.id,
      username: user.username,
      amount,
      fee,
      netAmount,
      iban,
      accountHolder,
      status: 'pending',
      createdAt: new Date().toISOString(),
    });

    db.transactions.unshift({
      id: `tx-${Date.now()}`,
      userId: user.id,
      username: user.username,
      type: 'withdrawal',
      amount,
      currency: 'EUR',
      status: 'pending',
      method: 'SEPA Bank Transfer',
      description: `Withdrawal request €${amount} to ${iban.slice(0, 8)}...`,
      createdAt: new Date().toISOString(),
    });

    writeDb(db);
    return NextResponse.json({ user });
  }

  return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
}
