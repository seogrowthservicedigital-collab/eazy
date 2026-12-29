import { NextRequest, NextResponse } from 'next/server';
import { readDb } from '@/lib/db';

export async function GET(req: NextRequest) {
  const db = readDb();
  const { searchParams } = new URL(req.url);
  const currency = searchParams.get('currency') === 'COINS' ? 'COINS' : 'EUR';
  const userId = req.cookies.get('eaze_uid')?.value || 'guest-default';

  const sorted = [...db.users]
    .filter((u) => !u.banned)
    .sort((a, b) =>
      currency === 'EUR' ? b.totalWonEur - a.totalWonEur : b.eazeCoins - a.eazeCoins
    );

  const currentUserIndex = sorted.findIndex((u) => u.id === userId);
  const currentUser = sorted[currentUserIndex] || db.users.find((u) => u.id === 'guest-default');

  return NextResponse.json({
    leaders: sorted.slice(0, 20).map((u, idx) => ({
      rank: idx + 1,
      id: u.id,
      username: u.username,
      totalWonEur: u.totalWonEur,
      eazeCoins: u.eazeCoins,
      level: u.level,
    })),
    currentUserRank: {
      rank: currentUserIndex >= 0 ? currentUserIndex + 1 : 106629,
      username: currentUser?.username || 'Guest8570kyhz',
      totalWonEur: currentUser?.totalWonEur || 0,
      eazeCoins: currentUser?.eazeCoins || 100,
      level: currentUser?.level || 1,
    },
  });
}
