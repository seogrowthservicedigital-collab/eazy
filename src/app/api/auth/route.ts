import { NextRequest, NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/db';
import { User } from '@/lib/types';

export async function GET(req: NextRequest) {
  const db = readDb();
  const userId = req.cookies.get('eaze_uid')?.value || 'guest-default';
  let user = db.users.find((u) => u.id === userId);
  if (!user) {
    user = db.users.find((u) => u.id === 'guest-default')!;
  }
  return NextResponse.json({ user, settings: db.settings });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { action } = body;
  const db = readDb();

  if (action === 'login') {
    const { email, password } = body;
    const user = db.users.find(
      (u) => u.email.toLowerCase() === String(email).toLowerCase() && u.passwordHash === password
    );
    if (!user) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    }
    if (user.banned) {
      return NextResponse.json({ error: 'Account is suspended' }, { status: 403 });
    }
    const res = NextResponse.json({ user });
    res.cookies.set('eaze_uid', user.id, { path: '/', maxAge: 60 * 60 * 24 * 30 });
    return res;
  }

  if (action === 'signup') {
    const { username, email, password } = body;
    if (!username || !email || !password) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }
    if (db.users.some((u) => u.email.toLowerCase() === String(email).toLowerCase())) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 409 });
    }
    const newUser: User = {
      id: `user-${Date.now()}`,
      username: String(username).trim(),
      email: String(email).trim().toLowerCase(),
      passwordHash: String(password),
      role: 'user',
      cashBalance: 0,
      bonusCash: 5, // €5 starter bonus
      eazeCoins: 150,
      level: 1,
      xp: 0,
      gamesPlayed: 0,
      gamesWon: 0,
      totalWonEur: 0,
      kycTier: 0,
      kycStatus: 'none',
      country: 'Netherlands',
      referralCode: String(username).toUpperCase().slice(0, 6) + Math.floor(100 + Math.random() * 900),
      loginStreak: 1,
      lastLoginBonusDate: new Date().toISOString().slice(0, 10),
      soundEnabled: true,
      banned: false,
      createdAt: new Date().toISOString(),
    };
    db.users.push(newUser);
    writeDb(db);
    const res = NextResponse.json({ user: newUser });
    res.cookies.set('eaze_uid', newUser.id, { path: '/', maxAge: 60 * 60 * 24 * 30 });
    return res;
  }

  if (action === 'logout') {
    const guest = db.users.find((u) => u.id === 'guest-default')!;
    const res = NextResponse.json({ user: guest });
    res.cookies.set('eaze_uid', 'guest-default', { path: '/', maxAge: 60 * 60 * 24 * 30 });
    return res;
  }

  if (action === 'claimDailyBonus') {
    const userId = req.cookies.get('eaze_uid')?.value || 'guest-default';
    const user = db.users.find((u) => u.id === userId);
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });
    const today = new Date().toISOString().slice(0, 10);
    if (user.lastLoginBonusDate === today) {
      return NextResponse.json({ user, alreadyClaimed: true });
    }
    user.loginStreak = (user.loginStreak % 7) + 1;
    user.lastLoginBonusDate = today;
    const coinReward = user.loginStreak * 5;
    user.eazeCoins += coinReward;
    if (user.loginStreak === 7) {
      user.bonusCash += 0.2;
    }
    writeDb(db);
    return NextResponse.json({ user, coinReward });
  }

  if (action === 'updateProfile') {
    const userId = req.cookies.get('eaze_uid')?.value || 'guest-default';
    const user = db.users.find((u) => u.id === userId);
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });
    if (body.username) user.username = String(body.username).trim();
    if (typeof body.soundEnabled === 'boolean') user.soundEnabled = body.soundEnabled;
    if (body.country) user.country = String(body.country);
    writeDb(db);
    return NextResponse.json({ user });
  }

  return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
}
