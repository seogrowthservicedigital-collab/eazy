import { NextRequest, NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/db';

const OPPONENTS = ['LucasVD', 'ElenaK', 'MaxPower99', 'SophieNL', 'Jordi_ES', 'LiamUK', 'Anna_DE'];

export async function GET(req: NextRequest) {
  const db = readDb();
  const userId = req.cookies.get('eaze_uid')?.value;
  const { searchParams } = new URL(req.url);
  const scope = searchParams.get('scope') || 'all';

  let matches = db.matches;
  if (scope === 'mine' && userId) {
    matches = matches.filter((m) => m.userId === userId);
  }
  return NextResponse.json({
    matches: matches.slice(0, 50),
    transactions: userId ? db.transactions.filter((t) => t.userId === userId).slice(0, 50) : [],
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { gameSlug, gameName, mode, tierName, entryType, entryAmount, prizeCash, prizeCoins, score } = body;

  const db = readDb();
  const userId = req.cookies.get('eaze_uid')?.value || 'guest-default';
  const user = db.users.find((u) => u.id === userId);

  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  // Deduct entry fee
  if (entryType === 'coins') {
    if (user.eazeCoins < entryAmount) {
      return NextResponse.json({ error: 'Not enough EazeCoins' }, { status: 400 });
    }
    user.eazeCoins -= entryAmount;
  } else {
    const totalAvailable = user.cashBalance + user.bonusCash;
    if (totalAvailable < entryAmount) {
      return NextResponse.json({ error: 'Insufficient cash balance. Please deposit.' }, { status: 400 });
    }
    if (user.bonusCash >= entryAmount) {
      user.bonusCash = Number((user.bonusCash - entryAmount).toFixed(2));
    } else {
      const rem = entryAmount - user.bonusCash;
      user.bonusCash = 0;
      user.cashBalance = Number((user.cashBalance - rem).toFixed(2));
    }
  }

  // Simulate skill-matched opponent score around player's score
  const playerScore = Number(score) || 0;
  const variance = Math.max(150, Math.floor(playerScore * 0.25));
  const opponentScore = Math.max(50, playerScore + Math.floor((Math.random() - 0.55) * variance));
  const won = playerScore >= opponentScore;
  const opponentName = OPPONENTS[Math.floor(Math.random() * OPPONENTS.length)];

  user.gamesPlayed += 1;
  user.xp += won ? 120 : 40;
  user.level = Math.max(1, Math.floor(user.xp / 500) + 1);

  if (won) {
    user.gamesWon += 1;
    if (prizeCash > 0) {
      user.cashBalance = Number((user.cashBalance + prizeCash).toFixed(2));
      user.totalWonEur = Number((user.totalWonEur + prizeCash).toFixed(2));
      db.settings.totalPrizesAwardedEur += prizeCash;
    }
    if (prizeCoins > 0) {
      user.eazeCoins += prizeCoins;
    }
    db.transactions.unshift({
      id: `tx-${Date.now()}`,
      userId: user.id,
      username: user.username,
      type: 'prize_win',
      amount: prizeCash > 0 ? prizeCash : prizeCoins,
      currency: prizeCash > 0 ? 'EUR' : 'COINS',
      status: 'completed',
      description: `Won ${gameName} (${tierName})`,
      createdAt: new Date().toISOString(),
    });
  }

  const match = {
    id: `m-${Date.now()}`,
    userId: user.id,
    username: user.username,
    gameSlug,
    gameName,
    mode: mode || 'Regular',
    tierName,
    entryType,
    entryAmount,
    score: playerScore,
    opponentScore,
    opponentName,
    status: 'completed' as const,
    won,
    prizeCash: won ? prizeCash : 0,
    prizeCoins: won ? prizeCoins : 0,
    createdAt: new Date().toISOString(),
  };

  db.matches.unshift(match);
  writeDb(db);

  return NextResponse.json({ match, user });
}
